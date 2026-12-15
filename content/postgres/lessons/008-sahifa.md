---
n: 8
slug: sahifa
title: "Sahifa (8 KB page) tuzilishi: header, line pointer, tuple"
summary: "Jadval va indeks diskda 8 KB'lik sahifalar massivi. Sahifaning besh qismi: PageHeaderData (24 bayt), line pointer massivi (har biri 4 bayt, yuqoridan pastga o'sadi), bo'sh joy, tuple'lar (sahifa oxiridan boshiga o'sadi) va special space. pd_lower va pd_upper bo'sh joyni chegaralaydi. Line pointer indirection tufayli ctid (sahifa, line pointer raqami) tuple sahifa ichida siljiganda ham o'zgarmaydi. lp_flags to'rt holati (unused, normal, redirect, dead), pd_flags bitlari, bir sahifaga nechta qator sig'ishi va nega DELETE faylni kichraytirmasligi pageinspect bilan isbotlanadi."
duration: 55
sources:
  - id: pg-page
    note: "Storage bo'limi 'Database Page Layout': sahifaning besh qismi (PageHeaderData 24 bayt, ItemIdData massivi, bo'sh joy, tuple'lar, special space), header maydonlari jadvali, item identifier'ning 4 baytligi va ctid sahifa raqami bilan line pointer indeksidan iboratligi"
  - id: src-bufpage
    note: "bufpage.h: PageHeaderData tuzilmasi, pd_flags bitlari (PD_HAS_FREE_LINES, PD_PAGE_FULL, PD_ALL_VISIBLE), SizeOfPageHeaderData; itemid.h da lp_off/lp_len 15 bitli va lp_flags to'rt qiymati (LP_UNUSED, LP_NORMAL, LP_REDIRECT, LP_DEAD); htup_details.h da MaxHeapTupleSize va MaxHeapTuplesPerPage formulalari"
  - id: pg-pageinspect
    note: "pageinspect hujjati: get_raw_page, page_header (lsn, checksum, flags, lower, upper, special, pagesize, version, prune_xid ustunlari) va heap_page_items; checksum maydoni data checksums o'chiq bo'lsa ma'nosiz ekani"
quiz:
  - q: "Jadvalda har tuple 40 bayt joy oladi (lp_len = 40), sahifa 8192 bayt, header 24 bayt, line pointer 4 bayt. Bitta sahifada eng ko'pi bilan nechta tuple turadi?"
    options:
      - "204: 8192 ni 40 ga bo'lamiz"
      - "186: 8192 ni 44 ga bo'lamiz"
      - "185: (8192 - 24) ni (40 + 4) ga bo'lib, butun qismini olamiz"
      - "291: bu MaxHeapTuplesPerPage, har sahifada shuncha tuple turadi"
    answer: 2
    explain: "Header 24 bayt joyni oldindan egallaydi, har tuple uchun esa 40 bayt tuple va 4 bayt line pointer ketadi: 8168 / 44 = 185,6, ya'ni 185 tuple. Birinchi variant header va line pointer'larni unutadi, ikkinchisi faqat line pointer'ni hisobga oladi, headerni emas. 291 esa nazariy yuqori chegara: u eng kichik, ustunsiz tuple (24 bayt header + 4 bayt line pointer) uchun hisoblangan."
  - q: "payments jadvalida 5 qator bor. Birinchi uchtasi o'chirildi va VACUUM ishladi. Sahifada lp 1, 2, 3 endi lp_flags = 0, lekin pd_lower avvalgidek 44. Nega pd_lower kamaymadi?"
    options:
      - "Line pointer massivi qisqarmaydi: bo'shagan line pointer'lar LP_UNUSED bo'lib qoladi va yangi INSERT'lar uchun qayta ishlatiladi"
      - "VACUUM pd_lower ni faqat bir marta, ikkinchi ishga tushishida yangilaydi"
      - "pd_lower hech qachon o'zgarmaydi, uni faqat sahifa yaratilganda yoziladi"
      - "O'chirilgan qatorlar hali diskda turibdi, shuning uchun massiv ularni ushlab turadi"
    answer: 0
    explain: "Line pointer raqami ctid ning bir qismi, indeks yozuvlari unga murojaat qiladi, shuning uchun massiv o'rtasidan element olib tashlanmaydi. Bo'sh uya LP_UNUSED holatiga o'tadi va keyingi INSERT shu uyani oladi. Massiv faqat oxiridagi unused uyalar uzilsa qisqaradi. pd_lower o'zgaradi (INSERT va tuple qo'shilganda oshadi), tuple'lar esa VACUUM dan keyin sahifada joy egallamaydi: pd_upper o'sadi."
  - q: "Line pointer indirection nima uchun kerak?"
    options:
      - "Sahifaga ko'proq tuple sig'ishi uchun, chunki line pointer tuple'dan kichik"
      - "Tuple'ni sahifa ichida siljitib bo'sh joyni tartiblash mumkin bo'lishi uchun: ctid (sahifa, line pointer raqami) o'zgarmaydi, shuning uchun indeks yozuvlarini yangilash shart emas"
      - "Tuple'ni boshqa sahifaga ko'chirganda ham ctid o'zgarmasligi uchun"
      - "O'qishni tezlatish uchun: line pointer tuple ma'lumotlarini keshlaydi"
    answer: 1
    explain: "Indeks yozuvi tuple'ning joylashuvini (sahifa raqami, line pointer raqami) saqlaydi. Tuple sahifa ichida siljisa faqat line pointer'dagi offset (lp_off) o'zgaradi, indeksga tegish kerak emas. Tuple boshqa sahifaga o'tsa, ctid baribir o'zgaradi (UPDATE shunday qiladi). Line pointer joy tejamaydi, aksincha har tuple uchun qo'shimcha 4 bayt oladi."
  - q: "heap_page_items natijasida lp_flags = 3, lp_off = 0, lp_len = 0 chiqdi. Bu holat nimani bildiradi?"
    options:
      - "Tuple sahifada hali bor, lekin uni hech kim ko'ra olmaydi"
      - "Line pointer hech qachon ishlatilmagan, sahifa yangi"
      - "Tuple'ning joyi bo'shatilgan, lekin line pointer uyasi hali band: indeks yozuvlari unga ishora qilishi mumkin, shuning uchun uni qayta ishlatib bo'lmaydi"
      - "Line pointer boshqa line pointer'ga yo'naltiradi (HOT redirect)"
    answer: 2
    explain: "lp_flags = 3 bu LP_DEAD: tuple ma'lumotlari tozalangan (lp_len = 0), lekin uya band qoladi, chunki indeks hali shu ctid'ga ishora qilishi mumkin. Indekslar tozalangandan keyingina VACUUM uni LP_UNUSED (0) ga o'tkazadi. Hech qachon ishlatilmagan uya ham 0 bo'ladi, shuning uchun 3 va 0 ni adashtirmang. Redirect esa lp_flags = 2."
  - q: "payments jadvalining 1000 qatori 6 sahifaga joylashgan. Birinchi 500 qator o'chirildi, so'ng oddiy VACUUM ishladi. pg_relation_size natijasi qanday bo'ladi?"
    options:
      - "O'zgarmaydi: bo'shagan joy sahifalar ichida qoladi va qayta ishlatiladi, VACUUM faqat fayl oxiridagi to'liq bo'sh sahifalarni uzishi mumkin"
      - "Yarmiga kamayadi, chunki o'chirilgan qatorlar joyi OS'ga qaytariladi"
      - "Nolga tushadi, chunki VACUUM butun jadvalni qayta yozadi"
      - "Ikki baravar oshadi, chunki VACUUM har sahifaga yangi header qo'shadi"
    answer: 0
    explain: "Oddiy VACUUM sahifalar ichidagi joyni bo'shatadi, lekin faylni qisqartira olmaydi: o'chirilganlar fayl boshida, oxirgi sahifalarda esa tirik qatorlar turibdi. Faqat fayl oxiridagi butunlay bo'sh sahifalar uzilishi mumkin (vacuum_truncate). Faylni haqiqatan kichraytirish uchun VACUUM FULL yoki pg_repack kerak (33-darsda)."
  - q: "page_header natijasida heap sahifasi uchun special = 8192, btree indeks sahifasi uchun special = 8176 chiqdi. Bu nimani bildiradi?"
    options:
      - "Indeks sahifasi 16 bayt kichik, shuning uchun unda kamroq element sig'adi"
      - "Heap sahifasida special space yo'q (pd_special sahifa hajmiga teng), B-tree sahifasi esa oxirida 16 baytni o'ziga xos ma'lumot (qo'shni sahifalarga havolalar va boshqalar) uchun ajratadi"
      - "Heap sahifasi 8192 bayt, indeks sahifasi esa 8176 bayt hajmli, ular boshqa BLCKSZ ishlatadi"
      - "Special space faqat checksum yoqilgan bazalarda bo'ladi"
    answer: 1
    explain: "Hujjatga ko'ra oddiy jadvalda special space ishlatilmaydi va pd_special sahifa hajmiga tenglanadi. B-tree esa unda chap va o'ng qo'shni sahifalarga havolalar va boshqa tuzilma ma'lumotlarini saqlaydi. Sahifa hajmi (pagesize) ikkala holatda ham 8192: BLCKSZ butun klaster uchun bitta."
  - q: "185 qator birinchi sahifani to'ldirdi: pd_upper - pd_lower = 28. 186-qator uchun 40 baytlik tuple va 4 baytlik line pointer kerak. Nima bo'ladi?"
    options:
      - "Tuple ikkiga bo'linib, 28 bayti birinchi sahifaga, qolgani ikkinchisiga yoziladi"
      - "Birinchi sahifadagi eng eski tuple siqib chiqariladi"
      - "INSERT 'page is full' xatosi bilan tugaydi"
      - "Tuple butunligicha boshqa sahifaga yoziladi: bo'sh joyi yetarli sahifa topiladi (12-darsda free space map) yoki fayl bir sahifaga uzaytiriladi"
    answer: 3
    explain: "Tuple hech qachon sahifalar orasida bo'linmaydi (katta qiymatlar uchun TOAST bor, 11-darsda). Yetarli joy yo'q bo'lsa PostgreSQL boshqa sahifa qidiradi yoki faylni uzaytiradi, laboratoriyada ham 186-qator ikkinchi sahifani yaratadi. Eski tuple'larni ko'chirib chiqarish yoki xato berish mexanizmi yo'q."
task:
  title: "Sahifa hajmi hisobi"
  prompt: |
    Starter `payments` jadvalini (1000 qator, uchta fixed-width ustun) yaratadi va `answer` view'sini quradi, lekin view'dagi uch ustun noto'g'ri. View bitta qator qaytarsin, ustunlari:

    - `pages` (integer): asosiy fork'dagi sahifalar soni (`pg_relation_size` va `block_size` bo'yicha; `pg_class.relpages` emas, u hali yangilanmagan);
    - `items_page0` (integer): 0-sahifadagi line pointer'lar soni;
    - `free_page0` (integer): 0-sahifadagi bo'sh joy baytlarda (`pd_upper` va `pd_lower` orasidagi masofa);
    - `max_items_per_page` (integer): jadvalning birorta sahifasida uchraydigan eng ko'p line pointer soni (hamma sahifani `heap_page_items` bilan sanab chiqing, formulaga tayanmang).

    Qiymatlar qo'lda yozilmasligi kerak. Tekshiruv view'ni katalog va pageinspect natijalari bilan solishtiradi.
  lang: sql
  starter: |
    create extension pageinspect;
    create table payments (id int primary key, user_id int, amount bigint);
    insert into payments select g, g % 50, g * 100 from generate_series(1, 1000) g;

    create view answer as
    select
      (select relpages from pg_class where relname = 'payments') as pages,
      (select count(*) from heap_page_items(get_raw_page('payments', 0)))::int as items_page0,
      (select special - lower from page_header(get_raw_page('payments', 0)))::int as free_page0,
      (8192 / 40) as max_items_per_page;

    select * from answer;
  solution: |
    create extension pageinspect;
    create table payments (id int primary key, user_id int, amount bigint);
    insert into payments select g, g % 50, g * 100 from generate_series(1, 1000) g;

    create view answer as
    select
      (pg_relation_size('payments') / current_setting('block_size')::int)::int as pages,
      (select count(*) from heap_page_items(get_raw_page('payments', 0)))::int as items_page0,
      (select upper - lower from page_header(get_raw_page('payments', 0)))::int as free_page0,
      (select max(c)::int from (
         select p, count(*) as c
         from generate_series(0, (pg_relation_size('payments') / current_setting('block_size')::int)::int - 1) as p,
              lateral heap_page_items(get_raw_page('payments', p))
         group by p
       ) s) as max_items_per_page;

    select * from answer;
  solutionNotes: |
    - `pg_class.relpages` faqat `VACUUM`, `ANALYZE` yoki `CREATE INDEX` dan keyin yangilanadi, yangi to'ldirilgan jadvalda 0 turadi. Haqiqiy hajm `pg_relation_size` dan olinadi, uni `block_size` ga bo'lsak sahifalar soni chiqadi (6).
    - Bo'sh joy `pd_upper - pd_lower`. Starter'dagi `special - lower` bo'sh joyni emas, tuple'lar egallagan qismni ham qo'shib hisoblaydi (heap sahifasida `pd_special` sahifa oxiriga teng).
    - `8192 / 40` xato formula: har tuple uchun 4 bayt line pointer ham kerak va header 24 bayt joy oladi. To'g'ri qiymat 185, uni formulasiz, sahifalarni `heap_page_items` bilan sanab olish ishonchli.
    - `generate_series` + `lateral heap_page_items(get_raw_page(...))` har sahifani alohida o'qiydi. `lateral` kerak: funksiya argumenti `p` ga bog'liq.
  checklist:
    - "answer view'i bitta qator qaytaradi"
    - "pages pg_relation_size va block_size dan hisoblangan (relpages emas)"
    - "free_page0 pd_upper - pd_lower"
    - "max_items_per_page har sahifani heap_page_items bilan sanab topilgan"
    - "Hech bir qiymat qattiq yozilmagan"
---

## Muammo

`payments` jadvalida millionlab qator bor, har qator atigi 40 bayt, siz esa jadval faylini qatorlar hajmining yig'indisidan kattaroq ko'rasiz. Keyin eski qatorlarning yarmini o'chirasiz va `VACUUM` ishlatasiz: fayl hajmi o'zgarmaydi. Disk monitoringi to'lib borayotganini aytadi, jadvaldagi qatorlar esa kamaygan. Yana bir hodisa: `SELECT ctid, * FROM payments` ba'zi qatorlarga `(0,1)`, `(0,2)` kabi g'alati juftliklar ko'rsatadi, `UPDATE` dan keyin bu juftlik o'zgaradi.

Bu uch hodisaning ildizi bitta: PostgreSQL qatorni "fayldagi bayt" sifatida emas, sahifa ichidagi uya sifatida saqlaydi. Sahifaning ichki tuzilishini bilmasdan jadval hajmini, bloat'ni (29-darsda), HOT update'ni (13-darsda) va indeks bilan jadval aloqasini tushunib bo'lmaydi. Bu dars sahifani baytma-bayt ochadi.

## Asosiy g'oya

Hujjatga ko'ra har jadval va indeks `page`lar (sahifalar) massivi sifatida saqlanadi. Sahifa hajmi kompilyatsiya vaqtida belgilanadi, odatda 8 KB (`block_size` = 8192, 1-darsda ko'rdingiz), serverni qayta yig'masdan o'zgartirib bo'lmaydi. Jadvalda barcha sahifalar teng huquqli: istalgan qator istalgan sahifaga tushishi mumkin. Disk bilan almashinuv ham shu birlikda: o'qish va yozish butun sahifa bilan bajariladi, shuning uchun "bitta qatorni o'qish" ham kamida 8 KB o'qishdir (buffer manager, 14-darsda).

### Sahifaning besh qismi

Sahifada besh qism bor. Boshida 24 baytlik `PageHeaderData`, undan keyin line pointer'lar massivi, o'rtada bo'sh joy, oxiriga yaqin tuple'lar (qatorlarning o'zi), eng oxirida special space.

```mermaid
flowchart TB
    H["PageHeaderData: 24 bayt (lsn, checksum, flags, lower, upper, special, ...)"]
    L["Line pointer massivi: lp1, lp2, lp3 ... har biri 4 bayt, pastga o'sadi"]
    F["Bo'sh joy: pd_lower dan pd_upper gacha"]
    T["Tuple'lar: ... t3, t2, t1  sahifa oxiridan yuqoriga o'sadi"]
    S["Special space: heap'da bo'sh, indeksda o'ziga xos ma'lumot"]
    H --> L --> F --> T --> S
```

Tuple (jadvaldagi qatorning bitta versiyasi) sahifaga oxiridan boshlab yoziladi, line pointer'lar esa boshidan. Ikkalasi bir-biriga qarab o'sadi va ularning orasidagi masofa bo'sh joy. Sahifa to'lgan hisoblanadi, qachonki yangi line pointer bilan tuple sig'adigan joy qolmasa. Bo'sh joyning chegarasi ikkita ko'rsatkich: `pd_lower` (line pointer'lar massivi tugagan joy) va `pd_upper` (eng so'nggi tuple boshlangan joy).

### Line pointer indirection

Nega tuple'ga to'g'ridan-to'g'ri offset bilan murojaat qilmaymiz, oraga line pointer qo'yamiz? Chunki tuple'lar sahifa ichida siljiydi: o'chirilgan tuple'lar o'rnida bo'shliqlar qoladi va sahifa bo'sh joyni birlashtirish uchun tuple'larni bir-biriga surib joylaydi. Line pointer (`ItemIdData`) har tuple uchun to'rt baytlik yozuv: offset (`lp_off`), uzunlik (`lp_len`) va holat (`lp_flags`). Hamma tashqi murojaat tuple'ning o'ziga emas, line pointer'ga qaratilgan: `ctid` (tuple identifier) sahifa raqami va line pointer indeksidan iborat. Tuple siljisa faqat line pointer'dagi `lp_off` yangilanadi, `ctid` o'zgarmaydi, shuning uchun uni saqlaydigan indeks yozuvlariga tegish shart emas. Hujjat shuni aytadi: line pointer uni bo'shatmagunimizcha joyidan siljimaydi, shuning uchun uning indeksini uzoq vaqt murojaat uchun ishlatish mumkin.

Narxi: har tuple uchun qo'shimcha 4 bayt va bitta qo'shimcha o'tish. Foydasi: sahifa ichidagi joy siqilishi indekslarga ta'sir qilmaydi, HOT chain (13-darsda) va line pointer redirect'i shu qatlam ustida quriladi.

### lp_flags: line pointer'ning to'rt holati

`lp_flags` ikki bit, to'rt qiymat:

| Qiymat | Nomi | Ma'nosi |
|---|---|---|
| 0 | `LP_UNUSED` | uya bo'sh, `lp_len` = 0, yangi tuple uchun ishlatiladi |
| 1 | `LP_NORMAL` | uyada tuple bor, `lp_len` > 0 |
| 2 | `LP_REDIRECT` | HOT redirect: `lp_off` boshqa line pointer'ning raqamini beradi (34-darsda) |
| 3 | `LP_DEAD` | tuple o'lgan, uya hali band, saqlash joyi bo'lishi ham, bo'lmasligi ham mumkin |

`LP_DEAD` ni tushunish muhim. Indeks yozuvi jadvaldagi `(sahifa, line pointer)` ga ishora qiladi. Tuple o'chirilganda uni bir zumda `LP_UNUSED` qilib bo'lmaydi: uya yangi tuple'ga berilsa, eski indeks yozuvi begona qatorga ishora qilib qoladi. Shuning uchun tozalash ikki bosqichda ketadi: tuple'ning o'zi olib tashlanadi (uya `LP_DEAD`, joy bo'shaydi), indekslar tozalangandan keyin uya `LP_UNUSED` bo'ladi. Bu ketma-ketlikni laboratoriyada ko'ramiz.

## Chuqurroq: header maydonlari va chegaralar

`PageHeaderData` 24 bayt va sakkiz maydondan iborat. `pageinspect` ning `page_header` funksiyasi ularni ustun sifatida beradi (`pd_pagesize_version` ikki ustunga bo'linadi):

| Ustun | Maydon | Ma'nosi |
|---|---|---|
| `lsn` | `pd_lsn` | shu sahifani oxirgi o'zgartirgan WAL yozuvidan keyingi bayt (73-darsda) |
| `checksum` | `pd_checksum` | sahifa checksum'i (81-darsda) |
| `flags` | `pd_flags` | bayroq bitlari |
| `lower` | `pd_lower` | bo'sh joy boshiga offset |
| `upper` | `pd_upper` | bo'sh joy oxiriga offset |
| `special` | `pd_special` | special space boshiga offset |
| `pagesize`, `version` | `pd_pagesize_version` | sahifa hajmi va tuzilma versiyasi (8.3 dan beri 4) |
| `prune_xid` | `pd_prune_xid` | sahifani tozalash foydali bo'lishini aytadigan ishora: eng eski tozalanmagan `xmax` (34-darsda) |

Bir nechta nozik joylar:

- Line pointer'lar soni alohida maydonda saqlanmaydi, uni `pd_lower` dan hisoblash mumkin: `(pd_lower - 24) / 4`. Bo'sh sahifada `pd_lower` = 24.
- `pd_flags` ning uchta biti: `PD_HAS_FREE_LINES` (1) sahifada `LP_UNUSED` uyalar bor degan ishora, yangi tuple uyani qidirishda shundan foydalanadi; `PD_PAGE_FULL` (2) `UPDATE` sahifada yangi versiya uchun joy topmaganini belgilaydi; `PD_ALL_VISIBLE` (4) sahifadagi hamma tuple hamma tranzaksiyaga ko'rinishini bildiradi (12-darsda visibility map bilan birga). Ikkita bit ishora (hint) xarakterida, aniq holat emas.
- `checksum` maydoni sahifa diskka yozilganda hisoblanadi. `get_raw_page` esa shared buffers'dagi nusxani qaytaradi va u hali yozilmagan bo'lishi mumkin: shuning uchun laboratoriyada bu ustun 0 ko'rinishi mumkin. Hujjat ham data checksums o'chiq bo'lsa maydon ma'nosiz ekanini yozadi.
- `lp_off` va `lp_len` 15 bitli, shuning uchun sahifa hajmi 32 KB dan ortiq bo'la olmaydi (`BLCKSZ` ning manba kodidagi izohi shuni aytadi). Hajmni o'zgartirish `initdb` va qayta kompilyatsiyani talab qiladi. Bu amaliyotda deyarli ishlatilmaydi: barcha hujjat va asboblar 8 KB ni nazarda tutadi.
- Bitta heap tuple'ning eng katta hajmi `MaxHeapTupleSize` = `BLCKSZ` minus (header va bitta line pointer, MAXALIGN bilan to'g'rilangan) = 8160 bayt. Undan katta qiymatlar TOAST'ga ketadi (11-darsda), tuple 2 KB chegarasidan oshsa siqish va tashqariga chiqarish boshlanadi.
- `MaxHeapTuplesPerPage` = (8192 - 24) / (24 + 4) = 291: bu eng kichik tuple (faqat 24 baytlik header, ma'lumotsiz) uchun yuqori chegara. Haqiqiy jadvalda tuple kattaroq, sahifaga kam sig'adi. Hisob oddiy: `(8192 - 24) / (tuple + 4)` ning butun qismi. 40 baytlik tuple uchun 185.
- Sahifa ichidagi joy "bo'sh" bo'lishi uchun tuple'larni siljitib birlashtirish kerak; buni sahifani tozalash (pruning, 34-darsda) va `VACUUM` bajaradi. Oddiy `DELETE` tuple'ni faqat belgilaydi (`xmax`, 9-darsda), joy bo'shamaydi.

Index sahifalari ham xuddi shu format bilan quriladi, lekin special space ishlatadi. Masalan B-tree sahifasida u 16 bayt (qo'shni sahifalarga havolalar va boshqa ma'lumot, 37-darsda). Indeksning birinchi sahifasi odatda metapage: unda tuple'lar emas, boshqaruv ma'lumoti turadi.

## Misol: sahifani ochib ko'ramiz

Birinchi tajriba: 1000 qatorli `payments` jadvali. Har qator uchta fixed-width ustundan iborat (`int`, `int`, `bigint`), shuning uchun hamma tuple bir xil hajmda va hisob toza chiqadi.

```pg run
create extension pageinspect;
create table payments (id int primary key, user_id int, amount bigint);
insert into payments select g, g % 50, g * 100 from generate_series(1, 1000) g;

select pg_relation_size('payments') / current_setting('block_size')::int as pages;

select count(*) as items, min(lp_len) as min_len, max(lp_len) as max_len
from heap_page_items(get_raw_page('payments', 0));

select lower, upper, special, (lower - 24) / 4 as line_pointers, upper - lower as free
from page_header(get_raw_page('payments', 0));

select lower, upper, special, (lower - 24) / 4 as line_pointers, upper - lower as free
from page_header(get_raw_page('payments', 5));

select lower, upper, special from page_header(get_raw_page('payments_pkey', 1));
```

```text
 pages
-------
 6
(1 row)

 items | min_len | max_len
-------+---------+---------
 185   | 40      | 40
(1 row)

 lower | upper | special | line_pointers | free
-------+-------+---------+---------------+------
 764   | 792   | 8192    | 185           | 28
(1 row)

 lower | upper | special | line_pointers | free
-------+-------+---------+---------------+------
 324   | 5192  | 8192    | 75            | 4868
(1 row)

 lower | upper | special
-------+-------+---------
 1492  | 2304  | 8176
(1 row)
```

Birinchi natija: 1000 qator 6 sahifaga joylashgan. 0-sahifada 185 ta tuple, hammasi 40 bayt (`lp_len`): 24 bayt header, 4 + 4 bayt ikkita `int` va 8 bayt `bigint` (nega 24 + 16 = 40 ekani 10-darsda). `lower` = 764: `24 + 185 * 4`. `upper` = 792: so'nggi tuple shu offsetda boshlanadi. Ikkalasining orasidagi 28 bayt bo'sh, ya'ni 186-tuple (40 + 4 = 44 bayt kerak) sig'maydi. Aniq shu hisobni formulaga solamiz: `(8192 - 24) / (40 + 4)` = 185,6, butun qismi 185. 5-sahifada (oxirgisi) 75 ta line pointer va 4868 bayt bo'sh joy: 5 * 185 + 75 = 1000. Heap sahifasida `special` = 8192, ya'ni special space yo'q. Indeks sahifasida (`payments_pkey` ning 1-sahifasi, B-tree barg sahifasi) `special` = 8176: oxirgi 16 bayt B-tree uchun ajratilgan.

Endi sahifa to'lganda nima bo'lishini ko'ramiz va header'ning haqiqatan oddiy baytlar ekanini isbotlaymiz.

```pg run
create extension pageinspect;
create table payments (id int primary key, user_id int, amount bigint);
insert into payments select g, g % 50, g * 100 from generate_series(1, 185) g;

select pg_relation_size('payments') / 8192 as pages;
select lower, upper, upper - lower as free from page_header(get_raw_page('payments', 0));

insert into payments values (186, 1, 1);
select pg_relation_size('payments') / 8192 as pages;
select ctid, id from payments where id in (185, 186);

select substring(get_raw_page('payments', 0) from 13 for 8) as lower_upper_special_version;
```

```text
 pages
-------
 1
(1 row)

 lower | upper | free
-------+-------+------
 764   | 792   | 28
(1 row)

 pages
-------
 2
(1 row)

 ctid    | id
---------+-----
 (0,185) | 185
 (1,1)   | 186
(2 rows)

 lower_upper_special_version
-----------------------------
 \xfc02180300200420
(1 row)
```

185 qator bitta sahifaga to'liq sig'di. 186-qator birinchi sahifaga sig'madi va PostgreSQL faylni bir sahifaga uzaytirdi: yangi qator `(1,1)`, ya'ni 1-sahifaning birinchi uyasida. Tuple sahifalar orasida bo'linmaydi. Oxirgi natija header'ning 13-baytidan boshlab sakkiz baytni ko'rsatadi: `pd_lower`, `pd_upper`, `pd_special` va `pd_pagesize_version`, har biri ikki bayt, little-endian tartibida. `fc02` = `0x02fc` = 764, `1803` = `0x0318` = 792, `0020` = `0x2000` = 8192, `0420` = `0x2004` = 8192 sahifa hajmi va 4 versiya. Ya'ni `page_header` o'ylab topilgan abstraksiya emas, shu baytlarning o'zi.

Uchinchi tajriba: o'chirilgan qator joyining taqdiri. `VACUUM (INDEX_CLEANUP OFF)` indekslarni tozalamaydi, shuning uchun uya `LP_DEAD` holatida to'xtab qoladi. Keyin oddiy `VACUUM` bosqichni tugatadi.

```pg run
create extension pageinspect;
create table payments (id int primary key, user_id int, amount bigint);
insert into payments select g, g % 50, g * 100 from generate_series(1, 5) g;
delete from payments where id <= 3;

vacuum (index_cleanup off) payments;
select lp, lp_flags, lp_off, lp_len from heap_page_items(get_raw_page('payments', 0));
select flags, lower, upper from page_header(get_raw_page('payments', 0));

vacuum payments;
select lp, lp_flags, lp_off, lp_len from heap_page_items(get_raw_page('payments', 0));
select flags, lower, upper from page_header(get_raw_page('payments', 0));

insert into payments values (10, 1, 1);
select lp, lp_flags, lp_off, lp_len from heap_page_items(get_raw_page('payments', 0));
select ctid, id from payments;
```

```text
 lp | lp_flags | lp_off | lp_len
----+----------+--------+--------
 1  | 3        | 0      | 0
 2  | 3        | 0      | 0
 3  | 3        | 0      | 0
 4  | 1        | 8152   | 40
 5  | 1        | 8112   | 40
(5 rows)

 flags | lower | upper
-------+-------+-------
 0     | 44    | 8112
(1 row)

 lp | lp_flags | lp_off | lp_len
----+----------+--------+--------
 1  | 0        | 0      | 0
 2  | 0        | 0      | 0
 3  | 0        | 0      | 0
 4  | 1        | 8152   | 40
 5  | 1        | 8112   | 40
(5 rows)

 flags | lower | upper
-------+-------+-------
 5     | 44    | 8112
(1 row)

 lp | lp_flags | lp_off | lp_len
----+----------+--------+--------
 1  | 1        | 8072   | 40
 2  | 0        | 0      | 0
 3  | 0        | 0      | 0
 4  | 1        | 8152   | 40
 5  | 1        | 8112   | 40
(5 rows)

 ctid  | id
-------+----
 (0,1) | 10
 (0,4) | 4
 (0,5) | 5
(3 rows)
```

Birinchi `VACUUM` dan keyin uchta o'chirilgan tuple `lp_flags` = 3 (`LP_DEAD`), `lp_off` = 0 va `lp_len` = 0: ma'lumotlar yo'q, lekin uyalar band. `upper` = 8112: sahifa tirik ikki tuple'ni (lp 4 va 5, ular 8152 va 8112 da) siqib joylagan, ularning ostidagi joy bo'shagan. Ikkinchi, oddiy `VACUUM` indeks yozuvlarini ham olib tashlaydi va uyalar `lp_flags` = 0 (`LP_UNUSED`) bo'ladi. `flags` = 5 ikki bitning yig'indisi: `PD_HAS_FREE_LINES` (1) va `PD_ALL_VISIBLE` (4). `lower` esa 44 bo'lib qoladi: line pointer massivi qisqarmaydi, chunki bo'shagan uyalar boshida, massiv oxirida emas. Oxirgi `INSERT` birinchi bo'sh uyani (lp 1) egalladi: yangi qator `(0,1)` da, `t_xmin` yangi tranzaksiyaniki. Shu tariqa eski ctid raqami boshqa qatorga berildi, bunga indeks yozuvlari avval tozalangani uchun yo'l qo'yildi.

Va nihoyat, nega hajm kichraymasligi.

```pg run
create table payments (id int primary key, user_id int, amount bigint);
insert into payments select g, g % 50, g * 100 from generate_series(1, 1000) g;
select pg_relation_size('payments') / 8192 as pages_before;

delete from payments where id <= 500;
vacuum payments;
select pg_relation_size('payments') / 8192 as pages_after_half;

delete from payments;
vacuum payments;
select pg_relation_size('payments') / 8192 as pages_after_all;
```

```text
 pages_before
--------------
 6
(1 row)

 pages_after_half
------------------
 6
(1 row)

 pages_after_all
-----------------
 0
(1 row)
```

500 ta qator o'chirilib `VACUUM` ishlagandan keyin ham 6 sahifa qoladi: bo'shagan joy birinchi sahifalarda, oxirgi sahifalarda esa tirik qatorlar bor. Faylni uzish faqat oxiridan, ketma-ket bo'sh sahifalarni olib tashlashga ruxsat beradi. Hamma qator o'chirilganda esa bo'sh sahifalarning hammasi fayl oxirida, va `VACUUM` ularni uzadi (`vacuum_truncate`, default `true`; uzish `ACCESS EXCLUSIVE` qulfini talab qiladi). Bo'shagan joy sahifalar ichida qayta ishlatiladi, jadval qayta o'smaydi: bu odatdagi holat va bloat tushunchasining boshi.

### Mashq: sahifa hajmi hisobi

Quyidagi starter `answer` view'sini yaratadi. Uchta ustun noto'g'ri: `pages` hali yangilanmagan `relpages` dan olingan, `free_page0` bo'sh joy emas, boshqa narsani hisoblaydi, `max_items_per_page` esa soddalashtirilgan formula. Ularni haqiqiy sahifa ma'lumotidan hisoblang.

```pg run
create extension pageinspect;
create table payments (id int primary key, user_id int, amount bigint);
insert into payments select g, g % 50, g * 100 from generate_series(1, 1000) g;

create view answer as
select
  (select relpages from pg_class where relname = 'payments') as pages,
  (select count(*) from heap_page_items(get_raw_page('payments', 0)))::int as items_page0,
  (select special - lower from page_header(get_raw_page('payments', 0)))::int as free_page0,
  (8192 / 40) as max_items_per_page;

select * from answer;
```

```pg test
select 'answer view bitta qator qaytaradi' as test,
       (select count(*) from answer) = 1 as ok;
select 'pages pg_relation_size bo''yicha' as test,
       (select pages from answer) = pg_relation_size('payments') / current_setting('block_size')::int as ok;
select 'items_page0 line pointer lar soniga teng' as test,
       (select items_page0 from answer) = (select (lower - 24) / 4 from page_header(get_raw_page('payments', 0))) as ok;
select 'free_page0 upper minus lower' as test,
       (select free_page0 from answer) = (select upper - lower from page_header(get_raw_page('payments', 0))) as ok;
select 'max_items_per_page haqiqiy maksimum' as test,
       (select max_items_per_page from answer) =
       (select max(c) from (select p, count(*) as c
                            from generate_series(0, (pg_relation_size('payments') / 8192)::int - 1) p,
                                 lateral heap_page_items(get_raw_page('payments', p)) group by p) s) as ok;
```

## Qachon qo'llamaslik kerak

Sahifa tuzilishini bilish kerak, lekin unga noto'g'ri xulosa qo'llash xavfli.

- `get_raw_page` va `pageinspect` ni production'da diagnostika uchun ishlating, ilova mantig'iga emas. `ctid` ni qator identifikatori sifatida saqlamang: `UPDATE`, `VACUUM FULL` yoki `CLUSTER` uni o'zgartiradi. Qatorni aniqlash uchun primary key bor. `ctid` faqat bitta so'rov ichida, masalan dublikatlarni topib o'chirishda ishonchli.
- "Jadval 8 KB ga karrali, shuning uchun har qator bir sahifada va tuple 8 KB dan kichik bo'lishi kerak" degan xulosa to'g'ri emas: katta qiymatlar TOAST orqali qator tashqarisida saqlanadi (11-darsda). Qator sahifa bo'ylab bo'linmaydi, lekin uning katta ustuni boshqa jadvalga chiqib ketadi.
- Sahifa hajmini (`BLCKSZ`) o'zgartirish yo'li bor, lekin uni tavsiya qilmaymiz. Boshqa hajmli klaster bilan standart asboblar, backup'lar va extension'lar bir-biriga mos bo'lmasligi mumkin, tanlov esa initdb'dan oldin qaytarib bo'lmaydi. Ko'p ish yukida standart 8 KB yetarli.
- "O'chirdim, demak joy bo'shadi" deb o'ylamang. `DELETE` joyni bo'shatmaydi, tuple'ni o'lik deb belgilaydi. Joy `VACUUM` dan keyin sahifa ichida bo'shaydi va jadvalning o'zida qayta ishlatiladi, OS'ga esa kamdan-kam qaytadi. Fayl hajmi kichrayishi kerak bo'lsa, `VACUUM FULL` (jadvalni to'liq bloklab qayta yozadi) yoki `pg_repack` kerak (33-darsda).
- Sahifa ichidagi bo'sh joyni qo'lda boshqarishga urinmang. Fillfactor (13-darsda) sahifaning bir qismini yangilanishlar uchun ataylab bo'sh qoldirish uchun mavjud: bu yagona qonuniy vosita.

## Production'da

Jadvalning jismoniy hajmi va ichki bo'shligini kuzating:

- `pg_relation_size('jadval')` faqat asosiy fork'ni, `pg_total_relation_size` indekslar va TOAST bilan birga o'lchaydi. Sahifalar soni `pg_relation_size / current_setting('block_size')`. Taxminiy `pg_class.relpages` va `reltuples` faqat `VACUUM`, `ANALYZE` dan keyin yangilanadi: ularni haqiqiy son deb o'ylamang.
- Qator hajmi va sahifaga sig'ish: `pg_column_size(jadval.*)` qator hajmini beradi. Bir qatorda yuzlab bayt ortiqcha ustun millionlab qatorda gigabaytlarga aylanadi. Hajm qatordagi ustunlar tartibiga ham bog'liq (10-darsda).
- Bo'shligi katta jadvallar: `pageinspect` bilan alohida sahifalarning `upper - lower` qiymati, `pgstattuple` (extension, real serverda, 33-darsda) yoki `pg_freespacemap` (12-darsda) butun jadval bo'yicha. Katta bo'shliq va hajm o'sishi bloat belgisi.
- `ctid` ni so'rovda ko'rish xavfsiz, lekin ishlab chiqarishda `pageinspect` extension'ini faqat superuser va ishonchli rollarga bering: u xom sahifa ma'lumotini ochadi, jumladan boshqa foydalanuvchi ma'lumotlarini ham.

## Xulosa

- Jadval va indeks 8 KB'lik sahifalar massivi, I/O ham shu birlikda: bitta qatorni o'qish butun sahifani o'qishni talab qiladi.
- Sahifa: 24 baytlik header, yuqoridan pastga o'sadigan line pointer'lar (har biri 4 bayt), o'rtada bo'sh joy (`pd_lower` va `pd_upper` orasi), pastdan yuqoriga o'sadigan tuple'lar va special space (heap'da yo'q, B-tree'da 16 bayt).
- Line pointer indirection tufayli `ctid` (sahifa, line pointer raqami) tuple sahifa ichida siljiganda o'zgarmaydi va indeks yozuvlarini yangilash shart emas.
- `lp_flags`: 0 unused, 1 normal, 2 redirect, 3 dead. Dead uya indeks tozalanmaguncha qayta ishlatilmaydi; line pointer massivi qisqarmaydi, bo'sh uyalar qayta ishlatiladi.
- Bir sahifaga sig'adigan tuple soni `(8192 - 24) / (tuple + 4)`; tuple sahifalar orasida bo'linmaydi, joy yetmasa boshqa sahifa yoki yangi sahifa ishlatiladi.
- `DELETE` va oddiy `VACUUM` fayl hajmini kamaytirmaydi: bo'shagan joy sahifalar ichida qoladi, faqat fayl oxiridagi bo'sh sahifalar uzilishi mumkin. Keyingi dars: tuple'ning o'z ichki tuzilishi (`xmin`, `xmax`, `ctid`, `infomask`).
