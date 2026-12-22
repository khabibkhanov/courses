---
n: 9
slug: tuple-header
title: "Tuple header: xmin, xmax, ctid, infomask va null bitmap"
summary: "Heap tuple'ning 23 baytlik header'i: t_xmin va t_xmax (qatorni yaratgan va o'chirgan yoki qulflagan tranzaksiya), t_cid (command ID), t_ctid (o'zi yoki yangi versiyaga ishora), t_infomask va t_infomask2 (ustunlar soni, null va varlena belgilari, hint bit'lar, HOT bayroqlari), t_hoff. UPDATE eski tuple'ga xmax qo'yib yangisini yozishi, ctid zanjiri, FOR UPDATE va rollback'dan keyin xmax nolga teng bo'lmagan tirik qator, null bitmap va t_hoff ning 24 dan 32 ga sakrashi pageinspect va heap_tuple_infomask_flags bilan ko'rsatiladi."
duration: 55
sources:
  - id: pg-page
    note: "Storage bo'limi 'Table Row Layout': HeapTupleHeaderData maydonlari jadvali (t_xmin, t_xmax, t_cid/t_xvac, t_ctid, t_infomask2, t_infomask, t_hoff), null bitmap faqat HEAP_HASNULL o'rnatilganda mavjud ekani (1 = null emas, 0 = null), ma'lumot t_hoff dan boshlanishi va t_hoff MAXALIGN'ga karrali"
  - id: src-htup
    note: "htup_details.h: header tuzilmasi va izohlari (t_ctid ma'nosi va zanjirni kuzatish qoidasi, Cmin/Cmax/Xvac bitta maydonni bo'lishishi, combo command ID), t_infomask va t_infomask2 bitlarining aniq qiymatlari (HEAP_HASNULL, HEAP_XMIN_COMMITTED, HEAP_XMAX_LOCK_ONLY, HEAP_HOT_UPDATED, HEAP_ONLY_TUPLE va boshqalar), HEAP_NATTS_MASK"
  - id: pg-pageinspect
    note: "pageinspect hujjati: heap_page_items ustunlari (t_xmin, t_xmax, t_field3, t_ctid, t_infomask2, t_infomask, t_hoff, t_bits, t_data) va heap_tuple_infomask_flags funksiyasi (raw_flags va combined_flags massivlari)"
quiz:
  - q: "orders jadvalida bitta qator bor: lp 1, t_xmin = 664. UPDATE bajarildi va yangi versiya lp 2 ga yozildi. Eski tuple (lp 1) endi qanday ko'rinadi?"
    options:
      - "t_xmax = 0, t_ctid = (0,1): eski tuple o'zgarmaydi, ko'rinishni faqat yangi tuple boshqaradi"
      - "Eski tuple joyida qayta yoziladi: lp 2 hech qachon yaratilmaydi"
      - "t_xmax UPDATE bajargan tranzaksiyaning raqami, t_ctid = (0,2): u yangi versiyaga ishora qiladi"
      - "Eski tuple darhol o'chiriladi va lp 1 bo'sh uyaga aylanadi"
    answer: 2
    explain: "UPDATE eski tuple'ni o'zgartirib yozmaydi: unga t_xmax qo'yadi va t_ctid ni yangi versiyaning manziliga yo'naltiradi, yangi tuple esa alohida uyaga (o'z t_xmin'i bilan) yoziladi. Eski tuple'ni keyin VACUUM yoki sahifani tozalash o'chiradi (29-darsda). t_xmax = 0 bo'lsa, bu tuple hali tirik ekanini bildirardi."
  - q: "Katta ma'lumot yuklagandan keyin birinchi SELECT count(*) sekin ishladi va diskka yozuv ham yaratdi, garchi so'rov hech narsani o'zgartirmaydi. Nega?"
    options:
      - "SELECT katta yuklamadan keyingi birinchi o'qishda jadval indekslarini qaytadan quradi"
      - "SELECT tuple'larga hint bit'larni o'rnatadi, shu sababli sahifalar iflos bo'lib yoziladi"
      - "SELECT xmin qiymatlarini muzlatib nolga tushiradi, shuning uchun har bir tuple qayta yoziladi"
      - "SELECT natijasi keyingi so'rovlar uchun jadval fayliga kesh sifatida yozib qo'yiladi"
    answer: 1
    explain: "Tuple'ning ko'rinishini aniqlash uchun xmin tranzaksiyasining commit holatini pg_xact dan so'rash kerak. Birinchi o'quvchi buni bajarib, natijani tuple header'idagi hint bit'ga yozadi, keyingilar so'ramaydi. Bu bit'lar o'rnatilgan sahifa iflos bo'ladi. Laboratoriyada SELECT dan oldin HEAP_XMIN_COMMITTED yo'q edi, keyin paydo bo'ldi."
  - q: "10 ustunli jadvalda bitta qatorda bitta ustun NULL, boshqasida hammasi to'ldirilgan. Ustunlar int. NULL'li qator (lp_len = 68) NULL'sizdan (lp_len = 64) kattaroq chiqdi. Nega?"
    options:
      - "Null bitmap t_hoff ni 24 dan 32 baytga oshiradi, tushib qolgan int esa atigi 4 baytni tejab qoladi"
      - "NULL qiymat ham int kabi 4 bayt joy oladi va uning ustiga null bitmap alohida qo'shib yoziladi"
      - "NULL'li qatorni PostgreSQL TOAST mexanizmiga yuboradi, pointer esa int'dan kattaroq joy oladi"
      - "NULL'li qator header'ida t_xmax maydoni ham saqlanadi, NULL'siz qator header'ida esa u bo'lmaydi"
    answer: 0
    explain: "NULL qiymat ma'lumot qismida joy olmaydi, uning izi faqat null bitmap'dagi bit. Lekin bitmap 8 dan ortiq ustun uchun 2 bayt bo'ladi: 23 + 2 = 25, MAXALIGN bilan 32. Header 8 baytga kengayadi, tushib qolgan int esa 4 bayt tejaydi: 64 - 4 + 8 = 68. 8 tagacha ustunli jadvalda NULL'li qator doim kichik bo'ladi."
  - q: "SELECT xmin, xmax FROM orders natijasida bitta tirik qator xmax = 665 qaytardi. Qator ko'rinib turibdi. Quyidagilardan qaysi biri bunga sabab bo'la OLMAYDI?"
    options:
      - "Qator SELECT ... FOR UPDATE bilan qulflangan edi (xmax qulflagan tranzaksiya, HEAP_XMAX_LOCK_ONLY)"
      - "Qatorni o'chirishga uringan tranzaksiya rollback bo'lgan"
      - "Qator o'chirilgan va o'chirgan tranzaksiya commit bo'lgan, lekin hozirgi snapshot hali buni ko'rmaydi"
      - "Qator allaqachon VACUUM tomonidan yo'q qilingan va xmax qoldiq"
    answer: 3
    explain: "VACUUM tuple'ni yo'q qilsa, qator mavjud emas va SELECT uni qaytarmaydi, shuning uchun bu sabab bo'la olmaydi. Qolgan uchtasi real: xmax qulflovchi bo'lishi mumkin (FOR UPDATE lock-only xmax qoldiradi), rollback bo'lgan o'chirish xmax'ni qoldiradi (bit bekor deb hisoblanadi), snapshot hali commit'ni ko'rmasa, o'chirilgan tuple hanuz ko'rinadi (19-darsda)."
  - q: "Tuple'ning t_ctid maydoni o'zining manziliga teng (masalan lp 3 da t_ctid = (0,3)) va t_xmax = 0. Bu nimani bildiradi?"
    options:
      - "Tuple buzilgan: sog'lom sahifada t_ctid boshqa versiyaga ishora qilishi shart"
      - "Bu qatorning eng yangi, hozirgi versiyasi: undan keyingi versiyasi yozilmagan"
      - "Tuple boshqa sahifaga ko'chirilgan, bu yerda uning eski manzili qolgan"
      - "Qator ikki marta INSERT qilingan va ikkinchi nusxa shu uyaga tushgan"
    answer: 1
    explain: "Yangi tuple yozilganda t_ctid o'z manziliga o'rnatiladi. UPDATE bo'lsa, eski tuple'ning t_ctid i yangisiga yo'naltiriladi, yangi tuple'niki esa o'zida qoladi. Demak t_ctid o'ziga teng va xmax = 0 bo'lsa, bu zanjirning oxiri. (t_ctid o'ziga teng va xmax nolga teng bo'lmasa, tuple o'chirilgan yoki qulflangan.) Zanjirni kuzatishda keyingi tuple'ning xmin'i oldingisining xmax'iga teng ekanini tekshirish kerak."
  - q: "50 ustunli jadvalda hech bir qatorda NULL yo'q. Har tuple'ning t_hoff qiymati qanday?"
    options:
      - "32: bitmap har ustunga bit ajratadi, 23 + 7 = 30 va MAXALIGN bilan 32"
      - "40: har ustun uchun belgi saqlanib, header 40 baytgacha kengayadi"
      - "24: NULL'siz tuple'da null bitmap yo'q, ustunlar soni ta'sir qilmaydi"
      - "23: header qat'iy o'lchamli va MAXALIGN bilan to'ldirilmaydi"
    answer: 2
    explain: "Null bitmap tuple'da faqat kamida bitta NULL bo'lsa mavjud (HEAP_HASNULL). NULL yo'q bo'lsa header 23 bayt, MAXALIGN bilan 24, ustunlar soniga bog'liq emas. Bitta NULL paydo bo'lishi bilan bitmap qo'shiladi va t_hoff 50 ustun uchun 32 bo'ladi (23 + 7 = 30 dan MAXALIGN). Header MAXALIGN'ga to'ldiriladi (t_hoff 8 ga karrali), shuning uchun 23 xato."
  - q: "Bir tranzaksiya ichida ikkita INSERT bajarilsa va SELECT cmin chiqarilsa, qiymatlar 0 va 1 bo'ladi. Bu qaysi maydon va nega kerak?"
    options:
      - "t_cid (command ID): u tranzaksiya ichidagi buyruqlar tartibini saqlaydi"
      - "t_hoff: tuple ichidagi offset, qaysi INSERT oldin yozilganini ajratish uchun"
      - "t_xvac: VACUUM har buyruqqa beradigan raqam, versiyalarni saralash uchun"
      - "t_ctid: tuple'ning sahifadagi raqami, u 0 dan boshlab buyruqlarni sanaydi"
    answer: 0
    explain: "Tranzaksiya o'z buyruqlarining natijasini ko'rishi kerak, lekin hali bajarilmagan keyingi buyruqniki emas (masalan kursor ochilgandan keyingi INSERT). Shu uchun har buyruqning tartib raqami (command ID) tuple'ga yoziladi. t_cid va t_xvac bitta maydonni bo'lishadi (t_xvac faqat eski VACUUM FULL uchun). Tranzaksiyada o'zi qo'shgan va o'chirgan qatorda combo command ID ishlatiladi."
task:
  title: "Versiyalar zanjirini kuzatish"
  prompt: |
    Starter `accounts` jadvalini yaratadi (`id = 1` qatori `note` ustunida NULL'ga ega), uchta `UPDATE` bilan `id = 1` qatorini va bitta `UPDATE` bilan `id = 2` qatorini o'zgartiradi, so'ng `answer` view'sini quradi. View'dagi uch ustun noto'g'ri. View bitta qator qaytarsin:

    - `tuples` (integer): 0-sahifadagi hamma tuple soni (starter'da to'g'ri);
    - `dead_versions` (integer): almashtirilgan (`t_xmax` nolga teng bo'lmagan) tuple'lar soni;
    - `live_lp` (integer): `id = 1` qatorining eng yangi versiyasi turgan line pointer raqami. Uni `lp = 1` dan boshlab `t_ctid` zanjiri bo'yicha oxirigacha (`t_ctid` o'ziga teng bo'lguncha) kuzatib toping, `accounts` ni so'rab emas;
    - `has_null_bitmap` (boolean): shu eng yangi versiyada null bitmap bormi (`t_infomask` ning `HEAP_HASNULL` biti).

    Tekshiruv natijani `accounts` jadvalining o'zi bilan solishtiradi.
  lang: sql
  starter: |
    create extension pageinspect;
    create table accounts (id int primary key, balance int, note text);
    insert into accounts values (1, 100, null), (2, 200, 'vip'), (3, 300, 'new');
    update accounts set balance = balance + 10 where id = 1;
    update accounts set balance = balance + 10 where id = 1;
    update accounts set balance = balance + 10 where id = 1;
    update accounts set balance = balance + 10 where id = 2;

    create view answer as
    select
      (select count(*) from heap_page_items(get_raw_page('accounts', 0)))::int as tuples,
      (select count(*) from heap_page_items(get_raw_page('accounts', 0)) where t_xmax = 0)::int as dead_versions,
      (select min(lp) from heap_page_items(get_raw_page('accounts', 0)))::int as live_lp,
      (select (t_infomask & 1) = 0 from heap_page_items(get_raw_page('accounts', 0)) where lp = 1) as has_null_bitmap;

    select * from answer;
  solution: |
    create extension pageinspect;
    create table accounts (id int primary key, balance int, note text);
    insert into accounts values (1, 100, null), (2, 200, 'vip'), (3, 300, 'new');
    update accounts set balance = balance + 10 where id = 1;
    update accounts set balance = balance + 10 where id = 1;
    update accounts set balance = balance + 10 where id = 1;
    update accounts set balance = balance + 10 where id = 2;

    create view answer as
    with recursive items as (
      select lp, t_xmax, t_ctid, t_infomask, (t_ctid::text::point)[1]::int as next_lp
      from heap_page_items(get_raw_page('accounts', 0))
    ), chain as (
      select lp, next_lp from items where lp = 1
      union all
      select i.lp, i.next_lp from chain c join items i on i.lp = c.next_lp where c.next_lp <> c.lp
    ), live as (
      select lp from chain where next_lp = lp
    )
    select
      (select count(*) from items)::int as tuples,
      (select count(*) from items where t_xmax <> 0)::int as dead_versions,
      (select lp from live) as live_lp,
      (select (t_infomask & 1) = 1 from items where lp = (select lp from live)) as has_null_bitmap;

    select * from answer;
  solutionNotes: |
    - Almashtirilgan versiyada `t_xmax` nolga teng emas (UPDATE uni qo'ygan), tirik versiyada esa 0. Starter shartni teskari yozgan: `t_xmax = 0` tirik tuple'larni sanaydi (3 ta), almashtirilganlar esa 4 ta.
    - `min(lp)` har doim 1: bu qatorning eng eski versiyasi. Eng yangisini topish uchun `t_ctid` ni kuzatib borish kerak: har eski versiyaning `t_ctid` i keyingisiga ishora qiladi, oxirgisiniki o'ziga. `t_ctid` ning `tid` turini `::text::point` orqali ajratib, ikkinchi koordinata (`[1]`) line pointer raqamini beradi.
    - Rekursiv CTE `lp = 1` dan boshlaydi va `next_lp <> lp` bo'lguncha davom etadi. Oxirgi qatorda `next_lp = lp`: u tirik versiya. Natija `accounts` dagi `ctid` bilan mos kelishi kerak.
    - `has_null_bitmap` `t_infomask & 1` (`HEAP_HASNULL`) ning tirik tuple'dagi qiymati. `note` ustuni NULL bo'lgani uchun bit o'rnatilgan, `lp = 1` ni so'rash esa tasodifan to'g'ri yoki noto'g'ri versiyani o'qiydi.
  checklist:
    - "answer view'i bitta qator qaytaradi"
    - "dead_versions t_xmax nolga teng bo'lmagan tuple'larni sanaydi"
    - "live_lp t_ctid zanjiri bo'yicha oxirigacha kuzatib topilgan (min(lp) emas)"
    - "has_null_bitmap tirik versiyaning HEAP_HASNULL bitidan olingan"
---

## Muammo

Mijoz buyurtma holatini `new` dan `paid` ga o'zgartiradi: bitta `UPDATE orders SET status = 'paid' WHERE id = 1`. Jadvalning qatorlari soni o'zgarmaydi, lekin fayl o'sadi: eski qator hali diskda. Ikkinchi hodisa: million qatorlik ma'lumot yuklab bo'lingandan keyin birinchi `SELECT count(*)` ajablanarli darajada sekin va diskka yozuv ham hosil qiladi, garchi so'rov hech narsani o'zgartirmaydi. Uchinchisi: `SELECT xmax FROM orders` bir qator uchun 0 emas qiymat qaytaradi, qator esa tirik va ko'rinib turibdi.

Bu hodisalarning hammasi bitta joydan: har tuple'ning boshidagi 23 baytlik header'dan. Unda qatorni kim yaratgani, kim o'chirgani, qaysi versiya yangiroq ekani va bu ma'lumotlar qanchalik tekshirilgani yozilgan. MVCC (3-modul, 17-darsdan boshlab) shu maydonlar ustida turadi. Bu dars header'ni maydonma-maydon o'qishni o'rgatadi.

## Asosiy g'oya

Oldingi darsda tuple sahifada line pointer orqali topilishini ko'rdik. Endi tuple'ning ichiga kiramiz. Heap tuple uch qismdan iborat: qat'iy tuzilmali header, ixtiyoriy null bitmap (va undan keyingi padding) va ustunlar ma'lumoti. Header 23 bayt (ko'p platformalarda), ma'lumot esa `t_hoff` offsetidan boshlanadi.

| Maydon | Hajmi | Vazifasi |
|---|---|---|
| `t_xmin` | 4 bayt | qatorni yaratgan (INSERT yoki UPDATE) tranzaksiya ID'si |
| `t_xmax` | 4 bayt | o'chirgan, almashtirgan yoki qulflagan tranzaksiya ID'si, yo'q bo'lsa 0 |
| `t_cid` / `t_xvac` | 4 bayt | tranzaksiya ichidagi buyruq raqami (command ID); `t_xvac` eski VACUUM FULL uchun, ikkalasi bitta maydon |
| `t_ctid` | 6 bayt | shu tuple'ning yoki uning yangi versiyasining manzili (sahifa, line pointer) |
| `t_infomask2` | 2 bayt | ustunlar soni (11 bit) va bayroqlar |
| `t_infomask` | 2 bayt | null, varlena, tranzaksiya holati va qulf bayroqlari |
| `t_hoff` | 1 bayt | ma'lumot boshlanadigan offset (8 ga karrali) |

Yig'indisi: 4 + 4 + 4 + 6 + 2 + 2 + 1 = 23 bayt. Bu har qator uchun majburiy to'lov: 24 bayt (`t_hoff` MAXALIGN'ga to'ldiriladi) plus sahifadagi 4 baytlik line pointer. Bir milliard qatorda faqat shu 28 baytning o'zi 28 GB.

### UPDATE = yangi versiya yozish

PostgreSQL qatorni joyida o'zgartirmaydi. `UPDATE` eski tuple'ga `t_xmax` ni (UPDATE bajargan tranzaksiya) qo'yadi, `t_ctid` ini yangi versiya manziliga yo'naltiradi va yangi versiyani yangi uyaga `t_xmin` bilan yozadi. `DELETE` esa faqat `t_xmax` ni qo'yadi. Tuple jismonan sahifada qoladi: uni boshqa tranzaksiyalar, hali eski snapshot'larda, o'qishi kerak bo'lishi mumkin. Qaysi tuple kimga ko'rinishini `xmin`, `xmax` va tranzaksiya holati hal qiladi (20-darsda).

```mermaid
flowchart LR
    A["lp 1<br/>xmin 664, xmax 665<br/>ctid (0,2)"] -->|"ctid"| B["lp 2<br/>xmin 665, xmax 666<br/>ctid (0,3)"]
    B -->|"ctid"| C["lp 3<br/>xmin 666, xmax 0<br/>ctid (0,3)"]
```

Zanjir shunday o'qiladi: eski versiyaning `t_ctid` i yangisiga ishora qiladi, eng yangisiniki o'ziga. Shu bilan qator "tirik versiya"si topiladi. Bu raqamlar laboratoriyadan olingan.

### t_infomask: tuple haqida tezkor ma'lumot

`t_infomask` bayroqlari ikki xil. Birinchisi tuple tuzilishi haqida: `HEAP_HASNULL` (null bor, null bitmap mavjud), `HEAP_HASVARWIDTH` (o'zgaruvchan uzunlikli ustun bor), `HEAP_HASEXTERNAL` (tashqarida, TOAST'da saqlangan ustun bor). Ikkinchisi tranzaksiya holati haqida: `HEAP_XMIN_COMMITTED`, `HEAP_XMIN_INVALID`, `HEAP_XMAX_COMMITTED`, `HEAP_XMAX_INVALID`. Bular hint bit'lar: `xmin` va `xmax` tranzaksiyalarining natijasini `pg_xact` dan (18-darsda) har safar so'ramaslik uchun tuple'ning o'ziga yozib qo'yilgan javob. Tuple'ga birinchi tegib, ko'rinishini tekshirgan har qanday sessiya (hatto oddiy `SELECT`) bu bitni o'rnatadi. Shu sababli "sof o'qish" sahifani iflos qilishi mumkin: katta yuklashdan keyingi birinchi `SELECT` ning yozuv trafigi shundan.

## Chuqurroq: bitlar, command ID va null bitmap

### t_infomask va t_infomask2 bitlari

Quyida eng kerakli bitlar, qiymatlari `htup_details.h` dan:

| `t_infomask` biti | Qiymat | Ma'nosi |
|---|---|---|
| `HEAP_HASNULL` | 0x0001 | tuple'da null bor, null bitmap mavjud |
| `HEAP_HASVARWIDTH` | 0x0002 | o'zgaruvchan uzunlikli ustun bor |
| `HEAP_HASEXTERNAL` | 0x0004 | tashqarida saqlangan (TOAST) ustun bor |
| `HEAP_XMAX_EXCL_LOCK` | 0x0040 | `xmax` eksklyuziv qulflovchi |
| `HEAP_XMAX_LOCK_ONLY` | 0x0080 | `xmax` faqat qulflovchi, o'chirgan emas |
| `HEAP_XMIN_COMMITTED` | 0x0100 | `xmin` commit bo'lgan |
| `HEAP_XMIN_INVALID` | 0x0200 | `xmin` bekor (abort) |
| `HEAP_XMAX_COMMITTED` | 0x0400 | `xmax` commit bo'lgan |
| `HEAP_XMAX_INVALID` | 0x0800 | `xmax` bekor yoki yo'q |
| `HEAP_XMAX_IS_MULTI` | 0x1000 | `xmax` MultiXactId (26-darsda) |
| `HEAP_UPDATED` | 0x2000 | bu UPDATE yaratgan versiya |

`HEAP_XMIN_COMMITTED` va `HEAP_XMIN_INVALID` ikkalasi birga o'rnatilsa, bu maxsus holat: tuple muzlatilgan (frozen, 32-darsda). `t_infomask2` ning pastki 11 biti (`HEAP_NATTS_MASK` = 0x07FF) tuple'dagi ustunlar sonini beradi, yuqori bitlari bayroqlar: `HEAP_KEYS_UPDATED` (0x2000, kalit ustun o'zgargan yoki tuple o'chirilgan), `HEAP_HOT_UPDATED` (0x4000) va `HEAP_ONLY_TUPLE` (0x8000). Oxirgi ikkitasi HOT update'ning belgilari (13-darsda). Masalan `t_infomask2` = 16387 bu 0x4003: uch ustun va `HEAP_HOT_UPDATED`.

Bitlarni qo'lda ochmaslik uchun `pageinspect` da `heap_tuple_infomask_flags(t_infomask, t_infomask2)` bor: u ikki massiv qaytaradi, `raw_flags` (alohida bitlar) va `combined_flags` (bir nechta bitning birikmasi, masalan `HEAP_XMIN_FROZEN`).

### Command ID

Bir tranzaksiya ichida bir necha buyruq bajariladi va har biri o'zidan oldingi buyruqlar natijasini ko'rishi, o'zidan keyingilarnikini ko'rmasligi kerak. Shu uchun tuple'ga yaratgan buyruqning tartib raqami yoziladi: `cmin` (qo'shgan buyruq) va `cmax` (o'chirgan buyruq). Ularni saqlash uchun alohida maydon ajratilmagan: ular `t_cid` ni bo'lishadi, chunki `cmin` faqat qo'shgan tranzaksiya ichida, `cmax` faqat o'chirgan tranzaksiya ichida kerak, boshqa tranzaksiyalarga ular befoyda. Bitta tranzaksiya o'zi qo'shgan qatorni o'zi o'chirsa, ikkala qiymat kerak bo'lib qoladi va `t_cid` da "combo command ID" saqlanadi (`HEAP_COMBOCID` bayrog'i), u haqiqiy `cmin`/`cmax` juftligiga faqat shu tranzaksiyani bajarayotgan backend'ning lokal xotirasida xaritalanadi. Ya'ni `cmin` va `cmax` faqat o'z tranzaksiyangizda mazmunli, boshqa tranzaksiyalar uchun ular ma'nosiz.

### t_ctid va xmax nozikliklari

`t_ctid` yangi tuple uchun o'z manzili, UPDATE'dan keyin esa yangi versiya manzili. Qoidalar:

- `t_xmax` = 0 yoki `t_ctid` o'ziga teng bo'lsa, bu qatorning eng yangi versiyasi. `t_ctid` o'ziga teng, lekin `t_xmax` nolga teng emas bo'lsa, tuple o'chirilgan yoki qulflangan.
- Zanjirni kuzatganda ehtiyot bo'ling: `VACUUM` yangi tuple'ni eski tuple'dan oldin tozalab, uyani boshqa qatorga berishi mumkin. Shuning uchun keyingi tuple'ning `xmin` i oldingisining `xmax` iga teng ekanini tekshirish shart, aks holda bu begona tuple.
- Qatorni boshqa partition'ga ko'chiruvchi UPDATE `t_ctid` ga maxsus qiymat yozadi (88-darsda). `INSERT ... ON CONFLICT` jarayonida `t_ctid` da vaqtinchalik "speculative token" turishi mumkin.
- `t_xmax` ning ma'nosi uch xil: o'chirgan, almashtirgan yoki qulflagan tranzaksiya. Qulflash (`FOR UPDATE`, `FOR SHARE` va boshqalar) qatorni o'zgartirmaydi, lekin `xmax` ga qulflovchi tranzaksiya ID'sini yozadi va `HEAP_XMAX_LOCK_ONLY` bayrog'ini qo'yadi. Bir necha qulflovchi bo'lsa, `xmax` da MultiXactId turadi (`HEAP_XMAX_IS_MULTI`, 26-darsda).
- `ROLLBACK` bo'lgan o'chirish `xmax` ni tozalamaydi: uni `HEAP_XMAX_INVALID` bayrog'i keyinroq bekor deb belgilaydi, ya'ni `xmax` <> 0 qatorning o'lik ekanini bildirmaydi.

### Null bitmap va t_hoff

Null bitmap faqat tuple'da kamida bitta NULL bo'lsa (`HEAP_HASNULL`) mavjud. U header'dan keyin boshlanadi va ustunlar soniga teng bit'dan iborat: 1 bit "null emas", 0 bit "null". NULL qiymatning o'zi ma'lumot qismida umuman joy olmaydi, uning izi faqat shu bit. Bitmap uzunligi `ceil(natts / 8)` bayt. Ma'lumot boshlanadigan `t_hoff` `23 + bitmap` ning MAXALIGN'ga (8 bayt) yaxlitlanganiga teng:

| Ustunlar soni | Bitmap bor bo'lsa `t_hoff` | Bitmap yo'q bo'lsa `t_hoff` |
|---|---|---|
| 1 - 8 | 24 | 24 |
| 9 - 72 | 32 | 24 |
| 73 - 136 | 40 | 24 |

Demak 8 tagacha ustunli jadvalda NULL qatorni kichraytiradi (ma'lumot qismi qisqaradi, header o'zgarmaydi). 9 va undan ortiq ustunda esa bitta NULL paydo bo'lishi header'ni 8 baytga kattalashtiradi va, agar tushib qolgan ustun kichik bo'lsa, qator hatto kattalashadi. Bu tuple hajmi bo'yicha eng ko'p kutilmagan natijalardan biri.

## Misol: header'ni o'qiymiz

Birinchi tajriba: qator qo'shamiz, header'ni ko'ramiz, so'ng oddiy `SELECT` ning tuple'ni o'zgartirishini isbotlaymiz. `raw_flags` ni qisqa ko'rsatish uchun `HEAP_` prefiksini olib tashlaymiz.

```pg run
create extension pageinspect;
create table orders (id int primary key, status text, total int);
insert into orders values (1, 'new', 100), (2, 'new', 200);

select lp, t_xmin, t_xmax, t_field3, t_ctid, t_infomask2 & 2047 as natts, t_hoff, t_bits
from heap_page_items(get_raw_page('orders', 0));

select lp, array_to_string(array(
         select replace(f, 'HEAP_', '')
         from unnest((heap_tuple_infomask_flags(t_infomask, t_infomask2)).raw_flags) f), ' ') as flags
from heap_page_items(get_raw_page('orders', 0));

select count(*) from orders;

select lp, array_to_string(array(
         select replace(f, 'HEAP_', '')
         from unnest((heap_tuple_infomask_flags(t_infomask, t_infomask2)).raw_flags) f), ' ') as flags
from heap_page_items(get_raw_page('orders', 0));
```

```text
 lp | t_xmin | t_xmax | t_field3 | t_ctid | natts | t_hoff | t_bits
----+--------+--------+----------+--------+-------+--------+--------
 1  | 664    | 0      | 0        | (0,1)  | 3     | 24     | NULL
 2  | 664    | 0      | 0        | (0,2)  | 3     | 24     | NULL
(2 rows)

 lp | flags
----+--------------------------
 1  | HASVARWIDTH XMAX_INVALID
 2  | HASVARWIDTH XMAX_INVALID
(2 rows)

 count
-------
 2
(1 row)

 lp | flags
----+-----------------------------------------
 1  | HASVARWIDTH XMIN_COMMITTED XMAX_INVALID
 2  | HASVARWIDTH XMIN_COMMITTED XMAX_INVALID
(2 rows)
```

Birinchi natijada ikki tuple: `t_xmin` = 664 (INSERT bajargan tranzaksiya, ikkalasi bitta buyruqda, shuning uchun bir xil), `t_xmax` = 0 (hech kim o'chirmagan), `t_ctid` har birida o'z manzili, `natts` = 3, `t_hoff` = 24 (23 bayt header va padding), `t_bits` NULL: null bitmap yo'q, chunki NULL qiymat yo'q. `t_field3` bu `t_cid` (command ID), 0. Birinchi bayroqlar: `HASVARWIDTH` (`status` text ustuni) va `XMAX_INVALID` (hali `xmax` yo'q). `XMIN_COMMITTED` yo'q: hech kim hali tuple'ning ko'rinishini tekshirmagan. `SELECT count(*)` shuni tekshirdi: xmin tranzaksiyasi commit bo'lganini aniqlab, `XMIN_COMMITTED` bitini o'rnatdi. Bu sahifani iflos qildi: xuddi shu sabab bilan katta yuklashdan keyingi birinchi `SELECT` yozuv hosil qiladi (hint bit'larni batafsil 18-darsda ko'ramiz).

Endi `UPDATE` zanjiri. Bir qatorni ikki marta yangilaymiz.

```pg run
create extension pageinspect;
create table orders (id int primary key, status text, total int);
insert into orders values (1, 'new', 100);

update orders set status = 'paid' where id = 1;
update orders set total = 150 where id = 1;

select lp, t_xmin, t_xmax, t_ctid, array_to_string(array(
         select replace(f, 'HEAP_', '')
         from unnest((heap_tuple_infomask_flags(t_infomask, t_infomask2)).raw_flags) f), ' ') as flags
from heap_page_items(get_raw_page('orders', 0));

select ctid, xmin, xmax, id, status, total from orders;

delete from orders where id = 1;

select lp, t_xmin, t_xmax, t_ctid, array_to_string(array(
         select replace(f, 'HEAP_', '')
         from unnest((heap_tuple_infomask_flags(t_infomask, t_infomask2)).raw_flags) f), ' ') as flags
from heap_page_items(get_raw_page('orders', 0));
```

```text
 lp | t_xmin | t_xmax | t_ctid | flags
----+--------+--------+--------+-----------------------------------------------------------
 1  | 664    | 665    | (0,2)  | HASVARWIDTH XMIN_COMMITTED XMAX_COMMITTED HOT_UPDATED
 2  | 665    | 666    | (0,3)  | HASVARWIDTH XMIN_COMMITTED UPDATED HOT_UPDATED ONLY_TUPLE
 3  | 666    | 0      | (0,3)  | HASVARWIDTH XMAX_INVALID UPDATED ONLY_TUPLE
(3 rows)

 ctid  | xmin | xmax | id | status | total
-------+------+------+----+--------+-------
 (0,3) | 666  | 0    | 1  | paid   | 150
(1 row)

 lp | t_xmin | t_xmax | t_ctid | flags
----+--------+--------+--------+--------------------------------------------------------------------------
 1  | 664    | 665    | (0,2)  | HASVARWIDTH XMIN_COMMITTED XMAX_COMMITTED HOT_UPDATED
 2  | 665    | 666    | (0,3)  | HASVARWIDTH XMIN_COMMITTED XMAX_COMMITTED UPDATED HOT_UPDATED ONLY_TUPLE
 3  | 666    | 667    | (0,3)  | HASVARWIDTH XMIN_COMMITTED UPDATED KEYS_UPDATED ONLY_TUPLE
(3 rows)
```

Sahifada uchta tuple turibdi. Birinchisi (lp 1) INSERT'ning o'zi: `t_xmin` = 664, `t_xmax` = 665 (birinchi `UPDATE` tranzaksiyasi), `t_ctid` = (0,2): keyingi versiyaga ishora. Ikkinchisi (lp 2) `xmin` = 665 va `xmax` = 666: u o'z navbatida ikkinchi `UPDATE` tomonidan almashtirilgan, `t_ctid` = (0,3). Uchinchisi (lp 3) tirik: `xmin` = 666, `xmax` = 0, `t_ctid` o'ziga teng. Ikkala UPDATE ham `status` va `total` ni o'zgartirgan, indekslangan `id` ga tegmagan, shu sababli `HOT_UPDATED` va `ONLY_TUPLE` bayroqlari paydo bo'lgan (13-darsda). Oddiy `SELECT` faqat uchinchi versiyani qaytaradi: `ctid` (0,3), `xmin` = 666, `xmax` = 0. Qolgan ikkitasi sahifada o'lik yuk bo'lib yotadi, ularni keyin `VACUUM` yoki sahifa tozalash olib tashlaydi. `DELETE` tirik tuple'ga faqat `xmax` = 667 qo'yadi (va `HEAP_KEYS_UPDATED` bayrog'ini): `t_ctid` o'zida qoladi.

Command ID ni ko'rish uchun bitta tranzaksiyada ikki marta `INSERT` qilamiz.

```pg run
create table orders (id int primary key, status text);

begin;
insert into orders values (1, 'new');
insert into orders values (2, 'new');
select xmin, cmin, xmax, cmax, id from orders order by id;
commit;
```

```text
 xmin | cmin | xmax | cmax | id
------+------+------+------+----
 663  | 0    | 0    | 0    | 1
 663  | 1    | 0    | 1    | 2
(2 rows)
```

Endi `xmax` nolga teng emas, lekin qator tirik bo'lgan ikki holat: rollback bo'lgan o'chirish va qulflash.

```pg run
create extension pageinspect;
create table orders (id int primary key, status text);
insert into orders values (1, 'new'), (2, 'new');

begin;
delete from orders where id = 1;
rollback;

select xmin, xmax, id from orders order by id;

select id from orders where id = 2 for update;

select lp, t_xmin, t_xmax, array_to_string(array(
         select replace(f, 'HEAP_', '')
         from unnest((heap_tuple_infomask_flags(t_infomask, t_infomask2)).raw_flags) f), ' ') as flags
from heap_page_items(get_raw_page('orders', 0));
```

```text
 xmin | xmax | id
------+------+----
 664  | 665  | 1
 664  | 0    | 2
(2 rows)

 id
----
 2
(1 row)

 lp | t_xmin | t_xmax | flags
----+--------+--------+-----------------------------------------------------------------------
 1  | 664    | 665    | HASVARWIDTH XMIN_COMMITTED XMAX_INVALID KEYS_UPDATED
 2  | 664    | 666    | HASVARWIDTH XMAX_EXCL_LOCK XMAX_LOCK_ONLY XMIN_COMMITTED KEYS_UPDATED
(2 rows)
```

Birinchi `SELECT` da `id = 1` qatorining `xmax` i 665: o'chirishga urinish bo'lgan, lekin rollback bo'lgan va `xmax` tuple'da qolgan. Qator ko'rinib turibdi, chunki 665-tranzaksiya commit bo'lmagan. Keyingi natijada lp 1 da `XMAX_INVALID` bayrog'i turibdi: sahifani o'qigan so'rov `xmax` tranzaksiyasi bekor bo'lganini aniqlab, hint bit o'rnatgan. `KEYS_UPDATED` esa o'chirish urinishidan qolgan iz: bayroq ham tozalanmagan. Ikkinchi qator uchun `FOR UPDATE` uni o'zgartirmaydi, lekin `xmax` ga qulflovchi tranzaksiyaning ID'sini (666) yozadi. `XMAX_EXCL_LOCK` va `XMAX_LOCK_ONLY` bayroqlari "bu o'chirish emas, qulf" deydi, `KEYS_UPDATED` esa `FOR UPDATE` kalit ustunlarni ham o'zgartira oladigan eng kuchli qulf ekanini ko'rsatadi. Ikkala qator tirik, ikkalasida `xmax` nolga teng emas.

Keyingi tajriba: null bitmap va `t_hoff`. 10 ustunli jadval (to'qqiz va undan ortiq ustun) va 3 ustunli jadval.

```pg run
create extension pageinspect;
create table wide (c1 int, c2 int, c3 int, c4 int, c5 int, c6 int, c7 int, c8 int, c9 int, c10 int);
insert into wide values (1,2,3,4,5,6,7,8,9,10);
insert into wide values (1,2,3,4,5,6,7,8,9,null);
insert into wide values (null,2,3,4,5,6,7,8,null,10);

select lp, lp_len, t_hoff, t_infomask & 1 as hasnull, t_bits, length(t_data) as data_len
from heap_page_items(get_raw_page('wide', 0));

create table small (c1 int, c2 int, c3 int);
insert into small values (1,2,3), (1,2,null);

select lp, lp_len, t_hoff, t_infomask & 1 as hasnull, t_bits, length(t_data) as data_len
from heap_page_items(get_raw_page('small', 0));
```

```text
 lp | lp_len | t_hoff | hasnull | t_bits           | data_len
----+--------+--------+---------+------------------+----------
 1  | 64     | 24     | 0       | NULL             | 40
 2  | 68     | 32     | 1       | 1111111110000000 | 36
 3  | 64     | 32     | 1       | 0111111101000000 | 32
(3 rows)

 lp | lp_len | t_hoff | hasnull | t_bits   | data_len
----+--------+--------+---------+----------+----------
 1  | 36     | 24     | 0       | NULL     | 12
 2  | 32     | 24     | 1       | 11000000 | 8
(2 rows)
```

`wide` jadvalida NULL'siz qator: `t_hoff` = 24, bitmap yo'q, ma'lumot 40 bayt, jami `lp_len` = 64. NULL'li ikkinchi qator: `t_hoff` = 32 (2 baytlik bitmap: 23 + 2 = 25, MAXALIGN bilan 32), ma'lumot 36 bayt (to'qqiz `int`), jami 68: NULL qatorni 4 baytga kattalashtirdi. Uchinchi qatorda ikki NULL: header 32, ma'lumot 32, jami 64, ya'ni NULL'siz qator bilan teng. `t_bits` ustunida bitmap ko'rinadi: `1111111110000000` birinchi to'qqiz ustun to'ldirilgan, o'ninchisi null (qolgan 6 bit bayt to'ldirish uchun). `small` jadvalida (3 ustun) NULL header'ni kengaytirmaydi: `t_hoff` ikkala qatorda 24, NULL'li qator 4 bayt kichik.

### Mashq: versiyalar zanjirini kuzatish

Starter `accounts` jadvalini yaratadi, `id = 1` qatorini uch marta, `id = 2` ni bir marta yangilaydi va `answer` view'sini quradi. View'da uch ustun noto'g'ri: `dead_versions` shartni teskari qo'yadi, `live_lp` eng yangi versiyani emas eng eskisini topadi, `has_null_bitmap` esa teskari natija beradi. Ularni to'g'rilang.

```pg run
create extension pageinspect;
create table accounts (id int primary key, balance int, note text);
insert into accounts values (1, 100, null), (2, 200, 'vip'), (3, 300, 'new');
update accounts set balance = balance + 10 where id = 1;
update accounts set balance = balance + 10 where id = 1;
update accounts set balance = balance + 10 where id = 1;
update accounts set balance = balance + 10 where id = 2;

create view answer as
select
  (select count(*) from heap_page_items(get_raw_page('accounts', 0)))::int as tuples,
  (select count(*) from heap_page_items(get_raw_page('accounts', 0)) where t_xmax = 0)::int as dead_versions,
  (select min(lp) from heap_page_items(get_raw_page('accounts', 0)))::int as live_lp,
  (select (t_infomask & 1) = 0 from heap_page_items(get_raw_page('accounts', 0)) where lp = 1) as has_null_bitmap;

select * from answer;
```

```pg test
select 'answer view bitta qator qaytaradi' as test,
       (select count(*) from answer) = 1 as ok;
select 'tuples sahifadagi hamma tuple soni' as test,
       (select tuples from answer) = (select count(*) from heap_page_items(get_raw_page('accounts', 0))) as ok;
select 'dead_versions tirik qatorlardan ortgani' as test,
       (select dead_versions from answer) = (select tuples from answer) - (select count(*) from accounts) as ok;
select 'live_lp id=1 ning ctid ga mos' as test,
       (select live_lp from answer) = (select (ctid::text::point)[1]::int from accounts where id = 1) as ok;
select 'has_null_bitmap tirik versiyada' as test,
       (select has_null_bitmap from answer) is not distinct from (select note is null from accounts where id = 1) as ok;
```

## Qachon qo'llamaslik kerak

Header'ni bilish kuchli vosita, lekin undan noto'g'ri xulosa chiqarish oson.

- `xmin`, `xmax`, `ctid` ni ilova mantig'ida ishlatmang. `xmin` 32 bitli, aylanib o'tadi (wraparound, 27-darsda), `ctid` `UPDATE`, `VACUUM FULL` va `CLUSTER` da o'zgaradi. Optimistic concurrency uchun versiya ustuni yoki `xmin` ni vaqtincha o'qib solishtirish mumkin (72-darsda), lekin uni saqlanuvchi identifikator qilmang.
- `xmax` nolga teng emas degani qator o'lik degani emas. Qulflash va rollback bo'lgan o'chirish ham `xmax` qoldiradi. Ko'rinishni faqat `xmin`/`xmax` qiymatlari emas, ularning tranzaksiya holati va joriy snapshot belgilaydi.
- `pageinspect` va `t_infomask` ni ko'rib "bu tuple o'lik" deb qo'lda xulosa qilmang: hint bit'lar hali o'rnatilmagan bo'lishi mumkin, aniq holat uchun `pg_xact` kerak. Tuple holatini aniqlash `pageinspect` ning vazifasi emas, u faqat xom ma'lumotni ko'rsatadi.
- NULL'ni "joy tejash" uchun ishlatmang. 8 tagacha ustunli jadvalda NULL qatorni kichraytiradi, lekin 9 va undan ortiq ustunli keng jadvalda bitta NULL header'ni 8 baytga kengaytirishi mumkin. Jadval dizaynini shu mayda tejamlar uchun emas, mantiq uchun belgilang.
- Header'ni o'zgartirishga urinmang: bu extension'lar (masalan `pg_surgery`) uchun, ular ham faqat korrupsiya holatida va zaxira nusxadan keyin ishlatiladi.

## Production'da

Header maydonlari bilan bog'liq kuzatiladigan narsalar:

- `age(xmin)` va `age(relfrozenxid)` (27-darsda) tranzaksiya ID'sining qarishini ko'rsatadi: eng eski `xmin` muzlatilmasa, wraparound xavfi.
- Katta yuklashdan keyin hint bit'lar yozuv hosil qiladi. Bu odatiy: yuklashdan so'ng `VACUUM` (yoki `VACUUM (ANALYZE)`) ni qo'lda ishga tushirish sahifalarni birdaniga tekshirib, yozuvni kutilgan vaqtga ko'chiradi, birinchi ish so'rovlariga qo'ymaydi.
- Qator hajmi: `pg_column_size(jadval.*)` va `lp_len` header'ni ham o'z ichiga oladi. 28 bayt majburiy to'lov juda tor jadvallar (masalan faqat bir `bigint` ustuni) uchun ma'lumotning o'zidan katta bo'lishi mumkin: bunday jadvallarni qatorlar o'rniga massivga yoki oldindan agregatsiyaga aylantirishni o'ylab ko'ring.
- `idle in transaction` tranzaksiyalar (28-darsda) va uzun tranzaksiyalar o'lik tuple'larning tozalanishini to'xtatadi: ularning `xmin` i eng eski hali kerak bo'lishi mumkin bo'lgan versiyani belgilaydi.

## Xulosa

- Har heap tuple 23 baytlik header (24 bayt padding bilan) va sahifada 4 baytlik line pointer bilan keladi: bu majburiy 28 bayt.
- `t_xmin` qatorni yaratgan, `t_xmax` o'chirgan, almashtirgan yoki qulflagan tranzaksiya; `t_cid` buyruq tartibi; `t_ctid` o'ziga yoki yangi versiyaga ishora qiladi.
- `UPDATE` eski tuple'ga `xmax` qo'yadi, `ctid` ni yangisiga yo'naltiradi va yangi versiyani yangi uyaga yozadi; zanjirning oxiri `t_ctid` o'ziga teng va `xmax` = 0 bo'lgan tuple.
- `t_infomask` ikki xil bayroqni saqlaydi: tuzilma (`HASNULL`, `HASVARWIDTH`) va hint bit'lar (`XMIN_COMMITTED`, `XMAX_INVALID` ...). Hint bit'ni o'rnatgan `SELECT` sahifani iflos qiladi.
- `xmax` nolga teng emasligi qator o'likligini bildirmaydi: `FOR UPDATE` lock-only `xmax` qoldiradi, rollback bo'lgan o'chirish ham.
- Null bitmap faqat NULL bo'lganda bor; 8 dan ortiq ustunda `t_hoff` 24 dan 32 ga sakraydi. Keyingi dars: ustunlar tartibi va alignment qator hajmiga qanday ta'sir qiladi.
