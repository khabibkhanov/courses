---
n: 38
slug: btree-operatsiyalar
title: "B-tree operatsiyalari: qidiruv, insert va page split"
summary: "B-tree qidiruvi: root'dan boshlab har internal sahifada ikkilik qidiruv bilan bitta downlink tanlanadi, kerak bo'lsa high key bo'yicha o'ngga o'tiladi, leaf'da birinchi mos element topilib, scan right-link/left-link bo'ylab davom etadi. Insert: leaf'ga tushish, unique tekshiruv, joy yetmasa avval o'chirish va deduplication, undan keyin page split (split nuqtasini tanlash, rightmost sahifada fillfactor, yangi high key, ota sahifaga downlink, root split va INCOMPLETE_SPLIT). Ketma-ket va tasodifiy kalitlarning indeks zichligidagi farqi, VACUUM bo'sh sahifalarni daraxtdan olib tashlashi va indeks fayli nega kichraymasligi laboratoriyada ko'rsatiladi."
duration: 65
sources:
  - id: src-nbtree
    note: "nbtree README: right-link orqali bir vaqtdagi split'dan tiklanish, split'ning ikki atomik WAL yozuvi va INCOMPLETE_SPLIT, fastpath insert, bo'sh sahifani o'chirish (half-dead va deleted bosqichlari), recycle'ni FSM orqali kechiktirish; nbtsplitloc.c va nbtinsert.c sharhlari split nuqtasi va fastpath uchun"
  - id: pg-btree
    note: "B-Tree Indexes hujjati, Implementation: page split va root split tavsifi, deduplication va bottom-up deletion split'dan oldin harakatlanishi"
  - id: pg-pageinspect
    note: "pageinspect hujjati: bt_metap, bt_page_stats, bt_multi_page_stats, bt_page_items ustunlari (type, live_items, free_size, btpo_prev, btpo_next, btpo_level, btpo_flags, htid)"
quiz:
  - q: "Indeksda id ustuni bo'yicha WHERE id BETWEEN 1000 AND 2000 so'rovi bajarilmoqda. Scan 1000 qiymatli leaf sahifada boshlandi, keyin nima ro'y beradi?"
    options:
      - "Har keyingi qiymat uchun qidiruv root'dan qaytadan boshlanadi"
      - "Scan leaf sahifadagi barcha mos TID'larni bir marta nusxalaydi va sahifa tugagach right-link bo'yicha keyingi leaf'ga o'tadi, yuqori darajalarga qaytmaydi"
      - "Scan butun leaf darajasini boshidan oxirigacha o'qiydi"
      - "Scan har safar ota sahifadan keyingi downlink'ni oladi"
    answer: 1
    explain: "Daraxtdan pastga tushish faqat boshlang'ich nuqtani topish uchun. Undan keyin scan faqat leaf darajasida, right-link zanjiri bo'ylab yuradi (orqaga scan uchun left-link). Har sahifada mos elementlar bir martada backend xotirasiga nusxalanadi va sahifa qulfi bo'shatiladi, shu tufayli qulf qisqa ushlanadi."
  - q: "Ketma-ket o'suvchi kalitli (identity, timestamp) indeks 90% zichlikda, tasodifiy kalitli (UUID v4, md5) ikkinchi indeks laboratoriyada 70% atrofida chiqdi. Nega?"
    options:
      - "Tasodifiy kalitlar uzunroq, shuning uchun har sahifaga kamroq sig'adi"
      - "Ketma-ket indeks VACUUM bilan avtomatik zichlanadi"
      - "UUID v4 indeksida fillfactor 70 qo'llanadi"
      - "Ketma-ket kalit doim eng o'ngdagi sahifa bo'linishiga olib keladi, PostgreSQL bunday bo'lishda chap sahifani fillfactor (90) gacha to'ldirib qoldiradi; tasodifiy kalit sahifalar o'rtasida bo'linadi va bo'lish teng bo'ladi"
    answer: 3
    explain: "Eng o'ngdagi sahifa split'ida chap yarmini fillfactor gacha to'ldirib qoldirish maxsus holat, shu tufayli o'suvchi kalitlar zich sahifalar beradi. Tasodifiy joyga tushgan insert sahifani bo'lganda yarmi bo'sh qoladi va keyingi insertlar uni to'ldirguncha yana bo'linadi. Laboratoriyada ikkala indeksda kalit uzunligi bir xil (32 belgi), shuning uchun tasodifiy kalitlar uzunroq degan javob rad etiladi. Fillfactor parametri ikkala indeksda default."
  - q: "20000 qatorli jadvalning 15000 tasi o'chirildi, VACUUM bajarildi. Indeks fayli hajmi o'zgarmadi, bt_multi_page_stats'da 40 ta 'd' sahifa. Nega fayl kichraymadi va bu sahifalar bilan nima bo'ladi?"
    options:
      - "Bo'sh leaf sahifalar daraxtdan olib tashlanadi (deleted), lekin fayl yangi sahifalar uchun joyni saqlaydi: ular free space map orqali keyinroq, boshqa tranzaksiyalar eski snapshotlardan o'tib bo'lgach, qayta ishlatiladi"
      - "VACUUM indeks fayliga tegmaydi, 'd' sahifalar shikastlangan"
      - "VACUUM sahifalarni birlashtiradi, shuning uchun hajm saqlanadi"
      - "Fayl faqat server qayta ishga tushirilganda kichrayadi"
    answer: 0
    explain: "VACUUM faqat butunlay bo'sh sahifani daraxtdan chiqaradi (half-dead, keyin deleted). Qisman to'lgan sahifalarni birlashtirmaydi. Deleted sahifa darhol ishlatilmaydi, chunki unga hali qidiruv yo'l olgan bo'lishi mumkin: u keyin FSM'ga o'tadi va split uchun qayta ishlatiladi. Fayl o'zi kichrayishi uchun REINDEX kerak. Laboratoriyada qayta insertdan keyin fayl 57 dan 58 sahifagacha o'sdi."
  - q: "Leaf sahifa to'lib, yangi element sig'madi. PostgreSQL 14 va undan keyingi btree'da split'dan oldin qaysi tartibda urinib ko'riladi?"
    options:
      - "Avval split, split'dan keyin o'chirish"
      - "Avval deduplication, keyin hech narsa"
      - "Avval LP_DEAD bilan belgilangan yozuvlarni o'chirish (simple deletion), yordam bermasa bottom-up deletion yoki deduplication, hammasi yordam bermasa page split"
      - "Avval VACUUM chaqiriladi, so'ng split"
    answer: 2
    explain: "README: har doim avval simple deletion ko'riladi, keyin (kontekstga qarab) bottom-up deletion yoki deduplication, va faqat ular joy ochmasa sahifa bo'linadi. VACUUM bu jarayonga qo'shilmaydi: u alohida, keyinroq ishlaydi. Tafsilotlar 39-darsda."
  - q: "Leaf sahifa bo'lindi, lekin server ota sahifaga downlink yozilishidan oldin qulab tushdi. Qayta ishga tushgandan keyin indeks haqida nima to'g'ri?"
    options:
      - "Yangi o'ng sahifa qidiruvlar uchun baribir topiladi (chap qo'shnisining right-link'i bo'yicha); chap sahifada INCOMPLETE_SPLIT bayrog'i qoladi va yetishmayotgan downlink keyingi insert paytida yaratiladi"
      - "Indeks yaroqsiz, uni REINDEX qilish shart"
      - "O'ng sahifadagi yozuvlar yo'qoladi, WAL ularni tiklamaydi"
      - "Server ishga tushmaydi, chunki split yarim qolgan"
    answer: 0
    explain: "Split ikki atomik WAL yozuvi: leaf darajasidagi o'zgarish va ota sahifadagi downlink. Ular orasidagi uzilishdan keyin indeks mantiqan to'g'ri qoladi: Lehman-Yao right-link yo'li sahifani topadi. Chap sahifadagi INCOMPLETE_SPLIT bayrog'i ishni tugatish kerakligini bildiradi; insert uni yo'lida topib tugatadi (qidiruvlar tegmaydi, standby'da yozib bo'lmaydi)."
  - q: "Katta jadvalda ketma-ket (identity) kalitli indeks bor va juda ko'p INSERT keladi. B-tree'ning 'fastpath' optimizatsiyasi bu indeksda nima qiladi?"
    options:
      - "Qidiruvlarni yo'naltiradigan keshni yangilaydi"
      - "Hamma sahifalarni bir martada bo'ladi"
      - "Backend oxirgi insert qilgan eng o'ngdagi leaf sahifaning blok raqamini eslab qoladi va keyingi insertda daraxtni root'dan yurmasdan to'g'ridan-to'g'ri shu sahifani sinab ko'radi; bu faqat daraxt yetarlicha baland (fast root darajasi kamida 2) bo'lganda yoqiladi"
      - "UNIQUE tekshiruvini o'tkazib yuboradi"
    answer: 2
    explain: "Fastpath (nbtinsert.c, BTREE_FASTPATH_MIN_LEVEL = 2) ketma-ket o'suvchi kalitlarda daraxtni root'dan yurishni tejaydi: backend eng o'ngdagi leaf'ni keshlab oladi va u hamon eng o'ngdagi hamda yangi kalit shu yerga tegishli bo'lsa to'g'ridan-to'g'ri qo'yadi. Kichik indekslarda yoqilmaydi. Planner bilan aloqasi yo'q: bu btree kodi ichidagi optimizatsiya."
  - q: "EXPLAIN'da `Index Scan Backward` ko'rindi (ORDER BY id DESC LIMIT 10). Bu qanday ishlaydi?"
    options:
      - "Indeks alohida teskari tartibda qurilgan bo'lishi kerak"
      - "Scan eng o'ngdagi leaf'dan boshlanadi va chap qo'shni (left-link) bo'ylab orqaga yuradi; btree har sahifada chap havolani saqlagani uchun bu qo'shimcha indeks talab qilmaydi"
      - "Executor natijani xotirada teskari aylantiradi"
      - "PostgreSQL har doim ORDER BY DESC uchun Seq Scan va Sort ishlatadi"
    answer: 1
    explain: "B-tree har darajani ikki tomonlama bog'langan ro'yxat sifatida saqlaydi, shuning uchun scan ikkala yo'nalishda ham ishlaydi (backward_scan xossasi). ORDER BY ... DESC LIMIT uchun alohida DESC indeks shart emas. Orqaga yurishda split'ga duch kelish murakkabroq (README: chap sahifa bo'linib ketgan bo'lishi mumkin), lekin buni indeks kodi hal qiladi."
task:
  title: "Ketma-ket va tasodifiy kalitli indekslarni solishtirish"
  prompt: |
    Boshlang'ich kod ikkita jadval va ikkita indeks yaratadi: `seq_idx` (kalitlar o'suvchi tartibda qo'shilgan) va `rnd_idx` (md5 kalitlar, tasodifiy tartibda). Keyin `answer` view'sini yaratadi, lekin uning ikki ustuni noto'g'ri.

    `answer` view'si ikki qator qaytarsin (`idx` = `seq_idx` va `rnd_idx`) va ustunlari:

    - `leaf_pages` (bigint): shu indeksdagi leaf sahifalar soni (`btpo_level = 0`);
    - `avg_leaf_fill_pct` (integer): leaf sahifalarning o'rtacha to'lish foizi, `round(100 * avg(1 - free_size::numeric / page_size))`.

    Qiymatlar `bt_multi_page_stats` dan olinadi. Tekshiruv ikkala indeks uchun qiymatlarni o'zi hisoblab solishtiradi, shuningdek ketma-ket indeks tasodifiydan zichroq ekanini tekshiradi.
  lang: sql
  starter: |
    create extension pageinspect;
    create table seq_t (k text);
    create index seq_idx on seq_t (k);
    create table rnd_t (k text);
    create index rnd_idx on rnd_t (k);
    insert into seq_t select lpad(g::text, 32, '0') from generate_series(1, 20000) g;
    insert into rnd_t select md5(g::text) from generate_series(1, 20000) g;

    create view answer as
    select 'seq_idx'::text as idx,
           pg_relation_size('seq_idx') / 8192 as leaf_pages,
           0 as avg_leaf_fill_pct
    union all
    select 'rnd_idx',
           pg_relation_size('rnd_idx') / 8192,
           0;

    select * from answer;
  solution: |
    create extension pageinspect;
    create table seq_t (k text);
    create index seq_idx on seq_t (k);
    create table rnd_t (k text);
    create index rnd_idx on rnd_t (k);
    insert into seq_t select lpad(g::text, 32, '0') from generate_series(1, 20000) g;
    insert into rnd_t select md5(g::text) from generate_series(1, 20000) g;

    create view answer as
    select 'seq_idx'::text as idx,
           count(*) as leaf_pages,
           round(100 * avg(1 - free_size::numeric / page_size))::int as avg_leaf_fill_pct
    from bt_multi_page_stats('seq_idx', 1, pg_relation_size('seq_idx') / 8192 - 1)
    where btpo_level = 0
    union all
    select 'rnd_idx',
           count(*),
           round(100 * avg(1 - free_size::numeric / page_size))::int
    from bt_multi_page_stats('rnd_idx', 1, pg_relation_size('rnd_idx') / 8192 - 1)
    where btpo_level = 0;

    select * from answer;
  solutionNotes: |
    - `pg_relation_size / 8192` meta sahifani, internal sahifalarni va root'ni ham o'z ichiga oladi. Leaf'ni faqat `btpo_level = 0` ajratadi (tasodifiy indeksda internal sahifalar ham bor, root alohida darajada).
    - Zichlik `free_size` va `page_size` dan olinadi: `1 - free_size / page_size` sahifaning band qismi. Ketma-ket indeksda eng o'ngdagi sahifa bo'linganda chap sahifa fillfactor (90) gacha to'ldirilib qoldiriladi, shuning uchun u zich (90% atrofida); tasodifiy kalitlar sahifalarni o'rtadan bo'ladi va 70% atrofida to'lib qoladi.
    - Ikkala jadvalga qatorlar indeks yaratilgandan KEYIN qo'shiladi. Agar indeks to'ldirilgan jadvalda `CREATE INDEX` bilan qurilsa, kalitlar avval saralanadi va ikkala indeks ham 90% zichlikda chiqadi: tartibsiz insert effekti faqat bevosita insertlarda ko'rinadi.
    - `bt_multi_page_stats(indeks, boshlang'ich blok, soni)`: 0-blok meta sahifa, shuning uchun 1 dan boshlanadi.
  checklist:
    - "view ikki qator (seq_idx va rnd_idx) qaytaradi"
    - "leaf_pages faqat btpo_level = 0 sahifalarni sanaydi"
    - "avg_leaf_fill_pct free_size va page_size dan hisoblangan, butun son"
    - "Ketma-ket indeks tasodifiydan zichroq chiqadi"
---

## Muammo

Ikkita jadval, bir xil ustunlar, bir xil qatorlar soni. Birining birlamchi kaliti `bigint generated always as identity`, ikkinchisiniki `uuid` (v4, tasodifiy). Bir yildan keyin ikkinchisining indeksi yarim baravar katta, `INSERT` ko'proq WAL yozadi va `shared_buffers` ga butun indeks kerak, birinchisiga esa faqat o'ng chetidagi bir necha sahifa. Sabab nima?

Ikkinchi holat: jadvaldan 75% qatorni o'chirdingiz, `VACUUM` ishladi, lekin `pg_relation_size` indeks uchun xuddi avvalgidek. Bo'sh joy qayerga ketdi?

Uchinchisi: `order by id desc limit 10` darhol ishlaydi, hamma qatorni saralamaydi. Va to'rtinchisi: sessiyalar bir vaqtda yozayotganda indeks sahifalari bo'linib turadi, qidiruvlar esa to'xtamaydi.

Hammasi bitta mexanizmning turli tomoni: B-tree'da qidiruv, insert va page split qanday ishlashi. 37-darsda tuzilmani ko'rdik (sahifalar, right-link, high key). Bu darsda shu tuzilma ustida harakatlarni ko'ramiz.

## Asosiy g'oya

### Qidiruv: root'dan leaf'gacha va zanjir bo'ylab

Indeks qidiruvi (`_bt_first` va `_bt_search`) fast root'dan boshlanadi. Har internal sahifada ikkilik qidiruv (binary search) kalitga mos downlink'ni topadi: kod bunda kalitdan kichik bo'lgan oxirgi pivot'ni tanlaydi (birinchi pivot minus infinity bo'lgani uchun tanlov doim topiladi). Keyin bola sahifaga tushiladi. Shu paytda bola sahifa bo'lingan bo'lishi mumkin: sahifaning high key'i qidirilayotgan kalitdan kichik bo'lsa, qidiruv right-link bo'yicha o'ngga o'tadi (37-darsdagi Lehman-Yao qoidasi). Leaf'ga yetgach, yana ikkilik qidiruv birinchi mos elementni (kalitdan kichik bo'lmagan birinchisini) topadi. Bu boshlang'ich nuqta.

Qolgan ish leaf darajasida. Backend leaf sahifaning hamma mos TID'larini bir marta ko'rib chiqib, o'z xotirasidagi massivga nusxalaydi va sahifa qulfini bo'shatadi. Executor TID'larni birma-bir olib, jadvaldan tuple'ni o'qiydi, indeks qulfi esa ushlanmaydi. Sahifa tugasa, scan o'ng sahifaga right-link orqali o'tadi va yuqoriga qaytmaydi. `ORDER BY ... DESC` bo'lsa, scan eng o'ngdagi mos nuqtadan boshlanadi va left-link bo'ylab chapga yuradi: shuning uchun `Index Scan Backward` uchun alohida indeks kerak emas. Scan `_bt_checkkeys` bilan har elementni so'rov shartlariga tekshiradi va shart buzilgan paytda to'xtaydi (masalan `<= 2000` dan o'tib ketganda).

README bir muhim tafsilotni ko'rsatadi: scan sahifalar "orasida" to'xtaydi. Shu sabab scan'ning o'rni bir vaqtdagi insert va split'larda yo'qolmaydi: elementlar mavjud sahifa chegarasidan o'tib ko'chmaydi, shuning uchun scan hech narsani o'tkazib yubormaydi va ikki marta qaytarmaydi. Index Only Scan'da qo'shimcha cheklov bor: u leaf sahifa pin'ini heap'ni tekshirish tugaguncha ushlab turadi (41-darsda).

### Insert: joyni topish va joy ochish

`INSERT` yangi tuple uchun har indeksga yozuv qo'shadi (`aminsert`). Btree buni quyidagicha bajaradi:

1. Yozuvdan insertion scankey tuziladi: kalit ustunlar va heap TID tiebreaker.
2. Daraxt bo'ylab leaf'ga tushiladi (qidiruvga o'xshash). Leaf'da yozuv uchun sahifa va uning ichidagi o'rin topiladi.
3. **UNIQUE** indeksda avval dublikat tekshiriladi. Shu kalitli mavjud yozuvlarning tuple'lari ko'riladi: agar ularning birortasi hali bajarilayotgan tranzaksiyaniki bo'lsa, insert uning tugashini kutadi, commit bo'lgan bo'lsa unique buzilishi xatosi chiqadi. Tekshirish paytida o'lik yozuvlar `LP_DEAD` deb belgilanadi (README).
4. Joy yetsa, yozuv qo'yiladi. Bu bitta sahifa va bitta WAL yozuvi.
5. Joy yetmasa, split'dan qochishga uriniladi: avval `LP_DEAD` yozuvlarni o'chirish (simple deletion), yetmasa bottom-up deletion yoki deduplication (39-darsda). Faqat shundan keyin sahifa bo'linadi.

Ketma-ket o'suvchi kalitlar uchun **fastpath** bor: backend oxirgi marta yozgan eng o'ngdagi leaf sahifani eslab qoladi. Keyingi insertda u hamon eng o'ngdagi sahifa va kalit shu yerga tegishli bo'lsa, daraxtni root'dan yurmasdan yozuv to'g'ridan-to'g'ri qo'yiladi. Kodda bu optimizatsiya faqat daraxt yetarlicha baland bo'lganda (`BTREE_FASTPATH_MIN_LEVEL` = 2) yoqiladi, kichik indekslarda esa qimmat emas.

### Page split

Leaf sahifaga yozuv sig'masa va joy ochishning iloji bo'lmasa, sahifa bo'linadi. Bosqichlar:

1. **Split nuqtasini tanlash** (`_bt_findsplitloc`). Asosiy maqsad: bo'lishdan keyin ikki sahifada bo'sh joy teng bo'lsin, yangi yozuv ham hisobga olinadi (aks holda u kerakli sahifaga sig'maydi). Bayt hisobida, element soni bo'yicha emas. Ikkinchi darajali maqsad: suffix truncation eng samarali bo'ladigan nuqtani tanlash (37-darsda). Mantiqiy dublikatlar bir sahifada qolishga harakat qilinadi.
2. **Maxsus holat: eng o'ngdagi sahifa.** Bunda chap sahifa fillfactor (leaf uchun default 90, internal uchun 70) gacha to'ldirib qoldiriladi, o'ngga ozgina yozuv o'tadi. Kodning sharhi sababni aytadi: ketma-ket o'suvchi kalitlar (sequence, timestamp) bo'lganda sahifalar teng bo'linganda 50% to'lardi, bu maxsus holat esa daraxtni `CREATE INDEX` qurgandek fillfactor darajasida zich qiladi.
3. **Yangi o'ng sahifa ajratiladi**: qayta ishlatish mumkin bo'lgan sahifa free space map'dan olinadi, bo'lmasa fayl kengaytiriladi. Yuqori yarim yangi sahifaga ko'chadi.
4. **Chap sahifaga yangi high key** yoziladi: u o'ng sahifaning birinchi yozuvidan (kerak bo'lsa truncation bilan) hosil bo'ladi. Qo'shnilarning havolalari yangilanadi: yangi sahifaning left-link'i chap sahifaga, eski o'ng qo'shnining left-link'i yangi sahifaga. Chap sahifa `INCOMPLETE_SPLIT` bayrog'i bilan belgilanadi. Bu birinchi atomik WAL yozuvi.
5. **Ota sahifaga downlink qo'shiladi**: yangi sahifaning high key'idan hosil bo'lgan pivot. Ota sahifada ham joy bo'lmasa u bo'linadi (rekursiya, yuqoriga). Downlink qo'shilganda `INCOMPLETE_SPLIT` bayrog'i shu atomik harakatda o'chadi. Bu ikkinchi WAL yozuvi.

Split root'da bo'lsa, yangi root yaratiladi: u ikkala yangi sahifaga downlink'lar saqlaydi va meta sahifadagi root ko'rsatgichi yangilanadi. Daraxt shunday bir daraja balandlashadi. Root yangi sahifada paydo bo'lgani uchun root odatda 1-blok emas.

Mana nega qidiruvlar split paytida to'xtamaydi: 4-qadamdan 5-qadamgacha ota sahifada hali yangi downlink yo'q, lekin qidiruv chap sahifaga tushib, high key'ni ko'radi va o'ngga o'tadi. Yarim qolgan split ham xavfsiz: server 4 va 5 orasida qulasa, o'ng sahifa baribir right-link orqali topiladi. Yetishmayotgan downlinkni keyingi insert o'z yo'lida topib yaratadi. Qidiruvlar buni qilmaydi: o'qish operatsiyasi sahifani yangilamasligi kerak (standby'da yozish mumkin ham emas). Faqat ichki sahifalarning yarim qolgan split'ini VACUUM ularning bola sahifalarini o'chirayotganda tugatadi.

```mermaid
flowchart TD
    A["INSERT: indeks yozuvi"] --> B["Root'dan leaf'ga tushish"]
    B --> C{"UNIQUE indeksmi?"}
    C -- "ha" --> D["Dublikat tekshiruvi"]
    C -- "yo'q" --> E
    D --> E{"Sahifada joy bormi?"}
    E -- "ha" --> F["Yozuvni qo'yish: 1 WAL yozuvi"]
    E -- "yo'q" --> G["LP_DEAD yozuvlarni o'chirish"]
    G --> H{"Joy ochildimi?"}
    H -- "ha" --> F
    H -- "yo'q" --> I["Bottom-up deletion yoki deduplication"]
    I --> J{"Joy ochildimi?"}
    J -- "ha" --> F
    J -- "yo'q" --> K["Page split + ota sahifaga downlink"]
```

## Chuqurroq: split nuqtasi, o'chirish va WAL

### Fillfactor va tasodifiy insert

`fillfactor` btree indeks uchun `CREATE INDEX ... WITH (fillfactor = N)` bilan beriladi (default 90, minimum 10). U `CREATE INDEX` (saralangan kirishdan sahifalarni to'ldirish) va eng o'ngdagi sahifa split'ida ishlaydi. Tasodifiy joyga insert qilganda esa u hal qiluvchi emas: bo'linayotgan sahifa o'rtadan bo'linadi, ikkala yarim yarmi bo'sh qoladi va keyingi insertlar shu bo'sh joyni asta to'ldiradi. Shu sabab tasodifiy kalitli indeks yangi qurilgan indeksdan kattaroq bo'ladi (laboratoriyada 70% atrofida to'lgan). Ketma-ket kalitlarda esa o'ng chet doim "issiq" va chap sahifalar zich qoladi, UUID v4 da esa har insert tasodifiy leaf'ni tegadi: ko'proq sahifa bufferda kerak va har biri ifloslanadi va WAL'ga full page image yozilishi mumkin (74-darsda).

### Ko'p dublikatli kalitlar

Split mantiqi ko'p dublikatlarni alohida ko'radi: bir kalitning ko'p nusxasi bo'lsa, ularni bir sahifada ushlashga harakat qilinadi (README: "trapping" dublikatlar deduplication'ni samaraliroq qiladi). Sahifa faqat bir kalitli yozuvlar bilan to'lsa, split chap sahifani deyarli to'liq qoldirib, o'ngini deyarli bo'sh qoldiradi: keyingi dublikatlar odatda TID o'sish tartibida keladi deb faraz qilinadi. Kodda bunga `SPLIT_MANY_DUPLICATES` va `SPLIT_SINGLE_VALUE` strategiyalari javob beradi.

### Bo'sh sahifani o'chirish va qayta ishlatish

B-tree sahifalarni birlashtirmaydi (qisman to'lgan sahifalarni qo'shnisiga qo'shish teskari yo'nalishdagi scan'ni buzishi mumkin). Sahifa faqat butunlay bo'shaganda, VACUUM ishlaganda daraxtdan olinadi. Eng o'ngdagi sahifa va root o'chirilmaydi, shuning uchun balandlik kamaymaydi. O'chirish ikki bosqichli: avval sahifa ota sahifadan ajratiladi (downlink olib tashlanadi, oraliq o'ng qo'shniga o'tadi) va half-dead deb belgilanadi; keyin qo'shnilari bilan bog'lanishi uziladi va sahifa deleted bo'ladi. Har bosqich alohida WAL yozuvi: o'rtada uzilish bo'lsa, keyingi VACUUM davom ettiradi.

Deleted sahifa darhol qayta ishlatilmaydi: uni hali qidiruv yoki scan eslab turgan bo'lishi mumkin va noto'g'ri sahifaga tushmasligi kerak. Sahifaga o'chirilgan paytdagi keyingi tranzaksiya ID belgisi qo'yiladi va u hamma snapshot'lar shu ID'dan o'tib ketgandan keyingina free space map'ga qo'yiladi va split uchun qayta ishlatiladi. PostgreSQL 14 dan boshlab VACUUM yangi o'chirilgan sahifalarni ham o'sha indeksni skanerlash oxirida ko'rib chiqadi (avval faqat oldingi VACUUM'lar o'chirgan sahifalar tekshirilardi, README). Natija: indeks fayli o'zi kichraymaydi, bo'shatilgan sahifalar keyingi insertlarga xizmat qiladi. Faylni kichraytirish kerak bo'lsa `REINDEX` (47-darsda).

### WAL va Hot Standby

Oddiy insert (split'siz) bitta atomik WAL yozuvi. Split: leaf darajasidagi yozuv (chap sahifa, yangi sahifa va o'ng qo'shnining left-link'i) va alohida ota darajadagi yozuv. Standby shu ikki bosqichni mustaqil qayta o'ynaydi, har qadam daraxtni o'quvchilar uchun izchil holatda qoldiradi, shuning uchun hot standby'da indeks bo'yicha qidiruvlar ishlaydi.

## Misol: qidiruv, split va VACUUM'ni laboratoriyada ko'ramiz

Avval 37-darsdagi indeksda qidiruv yo'lini o'zimiz SQL bilan bosib o'tamiz. `bt_descend` funksiyasi root'dan boshlab har internal sahifada kalitdan kichik oxirgi pivotni tanlaydi (high key'ni o'tkazib), leaf'ga yetguncha. Keyin leaf'dan elementni topib, uning `htid` ini jadvaldagi qatorning `ctid` bilan solishtiramiz.

```pg run
create extension pageinspect;
create table events (id int generated always as identity, token text not null);
insert into events (token) select md5(g::text) from generate_series(1, 50000) g;
create index events_token_idx on events (token);

create function bt_key(d text) returns text language sql immutable as
$$ select coalesce(regexp_replace(encode(substring(decode(replace(d, ' ', ''), 'hex') from 2), 'escape'), '(\\000)+$', ''), '') $$;

create function bt_descend(idx text, k text)
returns table (step int, blk bigint, lvl int, page_type text)
language plpgsql as $$
declare
  cur bigint := (select root from bt_metap(idx));
  s record;
  n int := 0;
begin
  loop
    select * into s from bt_page_stats(idx, cur);
    n := n + 1;
    step := n; blk := cur; lvl := s.btpo_level; page_type := s.type;
    return next;
    exit when s.btpo_level = 0;
    select (i.ctid::text::point)[0]::bigint into cur
    from bt_page_items(idx, cur) i
    where i.itemoffset > case when s.btpo_next <> 0 then 1 else 0 end
      and bt_key(i.data) < k
    order by i.itemoffset desc
    limit 1;
  end loop;
end $$;

select * from bt_descend('events_token_idx', md5('777'));

select i.itemoffset, i.htid,
       (select ctid from events where token = md5('777')) as heap_ctid
from bt_page_items('events_token_idx',
       (select blk from bt_descend('events_token_idx', md5('777')) where lvl = 0)) i
where bt_key(i.data) = md5('777');
```

```text
 step | blk | lvl | page_type
------+-----+-----+-----------
 1    | 116 | 2   | r
 2    | 338 | 1   | i
 3    | 343 | 0   | l
(3 rows)

 itemoffset | htid   | heap_ctid
------------+--------+-----------
 30         | (6,57) | (6,57)
(1 row)
```

Yo'l uch sahifadan iborat: root (daraja 2), bitta internal (daraja 1) va leaf (daraja 0). Leaf'dagi `htid` jadvaldagi qatorning `ctid` bilan bir xil: indeks aynan shu tuple'ga olib keldi. `EXPLAIN (BUFFERS)` ham xuddi shuncha buffer ko'rsatadi: uch indeks sahifasi va jadvalning bitta sahifasi (37-darsda `shared hit=4`). Diapazon va teskari tartib uchun:

```pg run
create table events (id int generated always as identity, token text not null);
insert into events (token) select md5(g::text) from generate_series(1, 50000) g;
create index events_token_idx on events (token);
vacuum analyze events;

explain (analyze, buffers, costs off, timing off, summary off)
select token from events where token >= 'ff0' order by token;

explain (analyze, buffers, costs off, timing off, summary off)
select token from events order by token desc limit 5;
```

```text
Index Only Scan using events_token_idx on events (actual rows=191.00 loops=1)
  Index Cond: (token >= 'ff0'::text)
  Heap Fetches: 0
  Index Searches: 1
  Buffers: shared hit=4 read=2
Planning:
  Buffers: shared hit=20 read=3

Limit (actual rows=5.00 loops=1)
  Buffers: shared hit=4
  ->  Index Only Scan Backward using events_token_idx on events (actual rows=5.00 loops=1)
        Heap Fetches: 0
        Index Searches: 1
        Buffers: shared hit=4
Planning:
  Buffers: shared hit=5
```

Birinchi so'rov `Index Only Scan`: leaf'ga tushib, o'ngga leaf zanjiri bo'ylab yuradi. 191 qator uchun jami 6 buffer o'qildi, jadvalga umuman tegilmadi (`Heap Fetches: 0`). Ikkinchisi `Index Only Scan Backward`: eng o'ngdagi leaf'dan chapga yuradi va `LIMIT 5` tufayli darhol to'xtaydi: jami 4 buffer, butun jadval saralanmaydi. Index-only scan haqida 41-darsda.

Endi birinchi page split'ni qo'lga olamiz. Butun sonli ustunli indeksda leaf sahifaga 407 ta yozuv sig'adi (bu ustun uchun hisoblangan ketma-ket insertda sahifa deyarli to'liq). 408-yozuv sahifani bo'ladi.

```pg run
create extension pageinspect;
create table ids (id int);
create index ids_idx on ids (id);
insert into ids select g from generate_series(1, 407) g;

select root, level from bt_metap('ids_idx');
select blkno, type, live_items, free_size, btpo_prev, btpo_next, btpo_level from bt_multi_page_stats('ids_idx', 1, 1);

insert into ids values (408);

select root, level from bt_metap('ids_idx');
select blkno, type, live_items, free_size, btpo_prev, btpo_next, btpo_level from bt_multi_page_stats('ids_idx', 1, 3);
select itemoffset, ctid, itemlen, data from bt_page_items('ids_idx', 3);
select itemoffset, ctid, htid, data from bt_page_items('ids_idx', 1) where itemoffset <= 2;
select itemoffset, ctid, htid, data from bt_page_items('ids_idx', 2) where itemoffset <= 2;
```

```text
 root | level
------+-------
 1    | 0
(1 row)

 blkno | type | live_items | free_size | btpo_prev | btpo_next | btpo_level
-------+------+------------+-----------+-----------+-----------+------------
 1     | l    | 407        | 8         | 0         | 0         | 0
(1 row)

 root | level
------+-------
 3    | 1
(1 row)

 blkno | type | live_items | free_size | btpo_prev | btpo_next | btpo_level
-------+------+------------+-----------+-----------+-----------+------------
 1     | l    | 367        | 808       | 0         | 2         | 0
 2     | l    | 42         | 7308      | 1         | 0         | 0
 3     | r    | 2          | 8116      | 0         | 0         | 1
(3 rows)

 itemoffset | ctid  | itemlen | data
------------+-------+---------+-------------------------
 1          | (1,0) | 8       |
 2          | (2,1) | 16      | 6f 01 00 00 00 00 00 00
(2 rows)

 itemoffset | ctid  | htid  | data
------------+-------+-------+-------------------------
 1          | (1,1) | NULL  | 6f 01 00 00 00 00 00 00
 2          | (0,1) | (0,1) | 01 00 00 00 00 00 00 00
(2 rows)

 itemoffset | ctid    | htid    | data
------------+---------+---------+-------------------------
 1          | (1,141) | (1,141) | 6f 01 00 00 00 00 00 00
 2          | (1,142) | (1,142) | 70 01 00 00 00 00 00 00
(2 rows)
```

Split'dan oldin hammasi bitta sahifada: 1-blok bir vaqtda root ham, leaf ham (`level = 0`), 407 element, bo'sh joy 8 bayt. 408-insertdan keyin daraxt ikki darajali: yangi root 3-blok (`level = 1`), uning ostida 1 va 2-leaf'lar. Eng o'ngdagi sahifa bo'linganda chap sahifa fillfactor gacha qoldi: 1-blokda 367 element (366 yozuv va high key) va 808 bayt bo'sh (90% atrofida to'la), yangi 2-blokda atigi 42 yozuv. Teng 50/50 bo'lmadi. Bu aynan ketma-ket insert uchun maxsus holat. Root'ning ikkinchi elementi `(2,1)` va kaliti `6f 01 00 00` (little-endian 0x016f = 367): 2-blokdagi eng kichik kalit. 1-blokning high key'i xuddi shu qiymat, `htid` bo'sh (TID truncation bilan olib tashlangan). 2-blokning birinchi yozuvi 367 va uning `htid` jadvalning `(1,141)` TID'iga ko'rsatadi. Root endi 1-blok emas, yangi 3-blok: root bo'linganda yangi root yangi sahifada paydo bo'ladi va meta sahifa unga ko'rsatadi.

Endi ketma-ket va tasodifiy kalitli indekslarni birga ko'ramiz. Ikkala jadvalga qatorlar indeks yaratilgandan keyin qo'shiladi, shuning uchun har yozuv split'larga olib keladi. Kalit uzunligi bir xil (32 belgi).

```pg run
create extension pageinspect;
create table seq_t (k text);
create index seq_idx on seq_t (k);
create table rnd_t (k text);
create index rnd_idx on rnd_t (k);
insert into seq_t select lpad(g::text, 32, '0') from generate_series(1, 20000) g;
insert into rnd_t select md5(g::text) from generate_series(1, 20000) g;

select 'sequential' as keys, btpo_level as level, type, count(*) as pages,
       round(100 * avg(1 - free_size::numeric / page_size)) as avg_fill_pct
from bt_multi_page_stats('seq_idx', 1, (pg_relation_size('seq_idx') / 8192) - 1)
group by btpo_level, type
union all
select 'random', btpo_level, type, count(*),
       round(100 * avg(1 - free_size::numeric / page_size))
from bt_multi_page_stats('rnd_idx', 1, (pg_relation_size('rnd_idx') / 8192) - 1)
group by btpo_level, type
order by 1, 2 desc;

select pg_size_pretty(pg_relation_size('seq_idx')) as seq_size,
       pg_size_pretty(pg_relation_size('rnd_idx')) as rnd_size;
```

```text
 keys       | level | type | pages | avg_fill_pct
------------+-------+------+-------+--------------
 random     | 2     | r    | 1     | 1
 random     | 1     | i    | 2     | 59
 random     | 0     | l    | 185   | 70
 sequential | 1     | r    | 1     | 91
 sequential | 0     | l    | 143   | 90
(5 rows)

 seq_size | rnd_size
----------+----------
 1160 kB  | 1512 kB
(1 row)
```

Ketma-ket indeks: 143 leaf, to'lish 90% (fillfactor): eng o'ngdagi sahifa split qoidasi ishladi, va ikki daraja. Tasodifiy: 185 leaf, to'lish 70% atrofida, va uch daraja. Qatorlar soni va kalit uzunligi bir xil, lekin indeks 1160 kB va 1512 kB. Qo'shimcha sahifalar ko'proq xotira, ko'proq I/O va ko'proq WAL demak. UUID v4 ni indeksga yozishning narxi shu. (UUID v7 kabi vaqt bo'yicha tartibli identifikatorlar bu muammoni kamaytiradi: ular ketma-ket kalit kabi o'ng chetga yoziladi.)

Va oxirgi hodisa: o'chirilgan sahifalar.

```pg run
create extension pageinspect;
create table big (id int primary key, payload text);
insert into big select g, 'x' from generate_series(1, 20000) g;
select pg_relation_size('big_pkey') / 8192 as pages_before;

delete from big where id <= 15000;
vacuum big;
select type, count(*) as pages from bt_multi_page_stats('big_pkey', 1, (pg_relation_size('big_pkey') / 8192) - 1) group by type order by type;
select pg_relation_size('big_pkey') / 8192 as pages_after_vacuum;

select pg_current_xact_id() is not null as xid_consumed;
vacuum big;

insert into big select g, 'y' from generate_series(20001, 35000) g;
select type, count(*) as pages from bt_multi_page_stats('big_pkey', 1, (pg_relation_size('big_pkey') / 8192) - 1) group by type order by type;
select pg_relation_size('big_pkey') / 8192 as pages_after_reinsert;
```

```text
 pages_before
--------------
 57
(1 row)

 type | pages
------+-------
 d    | 40
 l    | 15
 r    | 1
(3 rows)

 pages_after_vacuum
--------------------
 57
(1 row)

 xid_consumed
--------------
 t
(1 row)

 type | pages
------+-------
 l    | 56
 r    | 1
(2 rows)

 pages_after_reinsert
----------------------
 58
(1 row)
```

15000 qator o'chirilgach, `VACUUM` 40 ta sahifani daraxtdan chiqardi: ular `d` (deleted) turida, 15 ta leaf va root qoldi, lekin fayl hajmi 57 sahifa bo'lib turibdi. Ikkinchi `VACUUM` oldidan `pg_current_xact_id()` yangi tranzaksiya raqamini sarfladi: shundan keyin o'chirilgan sahifalarning belgisi hamma snapshot'lar uchun o'tmish bo'lib, ikkinchi `VACUUM` ularni FSM'ga topshirdi. 15000 yangi qator (ketma-ket kalitlar, o'ng chetga) shu sahifalarga yozildi va fayl atigi bir sahifaga o'sdi (57 dan 58 ga). Bu kutish shart ekanini alohida tajribada ham ko'rdim: ikkinchi `VACUUM` dan oldin tranzaksiya sarflanmasa, o'chirilgan sahifalar FSM'ga o'tmaydi va xuddi shu 15000 qator fayl hajmini 98 sahifagacha oshirdi.

### Mashq: ketma-ket va tasodifiy indekslarni solishtirish

Starter ikkita indeks yaratadi va `answer` view'sini beradi, lekin `leaf_pages` indeksning hamma sahifalarini sanaydi, `avg_leaf_fill_pct` esa nol. Ikkalasini `bt_multi_page_stats` dan hisoblang.

```pg run
create extension pageinspect;
create table seq_t (k text);
create index seq_idx on seq_t (k);
create table rnd_t (k text);
create index rnd_idx on rnd_t (k);
insert into seq_t select lpad(g::text, 32, '0') from generate_series(1, 20000) g;
insert into rnd_t select md5(g::text) from generate_series(1, 20000) g;

create view answer as
select 'seq_idx'::text as idx,
       pg_relation_size('seq_idx') / 8192 as leaf_pages,
       0 as avg_leaf_fill_pct
union all
select 'rnd_idx',
       pg_relation_size('rnd_idx') / 8192,
       0;

select * from answer;
```

```pg test
select 'answer view ikki qator qaytaradi' as test,
       (select count(*) from answer) = 2 as ok;
select 'seq_idx leaf sahifalari soni bt_multi_page_stats dagi btpo_level = 0 ga teng' as test,
       (select leaf_pages from answer where idx = 'seq_idx') =
       (select count(*) from bt_multi_page_stats('seq_idx', 1, pg_relation_size('seq_idx') / 8192 - 1) where btpo_level = 0) as ok;
select 'rnd_idx leaf sahifalari soni btpo_level = 0 ga teng' as test,
       (select leaf_pages from answer where idx = 'rnd_idx') =
       (select count(*) from bt_multi_page_stats('rnd_idx', 1, pg_relation_size('rnd_idx') / 8192 - 1) where btpo_level = 0) as ok;
select 'seq_idx o''rtacha to''lishi hisoblangan' as test,
       (select avg_leaf_fill_pct from answer where idx = 'seq_idx') =
       (select round(100 * avg(1 - free_size::numeric / page_size)) from bt_multi_page_stats('seq_idx', 1, pg_relation_size('seq_idx') / 8192 - 1) where btpo_level = 0) as ok;
select 'rnd_idx o''rtacha to''lishi hisoblangan' as test,
       (select avg_leaf_fill_pct from answer where idx = 'rnd_idx') =
       (select round(100 * avg(1 - free_size::numeric / page_size)) from bt_multi_page_stats('rnd_idx', 1, pg_relation_size('rnd_idx') / 8192 - 1) where btpo_level = 0) as ok;
select 'ketma-ket indeks tasodifiydan zichroq' as test,
       (select avg_leaf_fill_pct from answer where idx = 'seq_idx') >
       (select avg_leaf_fill_pct from answer where idx = 'rnd_idx') as ok;
```

## Qachon qo'llamaslik kerak

- Tasodifiy birlamchi kalit (UUID v4, tasodifiy hash) katta jadvalda har insertni indeksning tasodifiy joyiga yuboradi: yuqorida ko'rilgan 70% zichlik, ko'proq sahifa va ko'proq dirty buffer. Bu "ishlamaydi" degani emas, lekin yozuv oqimi yuqori bo'lsa, vaqt bo'yicha tartiblangan identifikatorni (bigint identity, UUID v7) ko'rib chiqing. Tashqi tizimlar uchun tasodifiy ID kerak bo'lsa, uni ichki birlamchi kalitdan alohida unique ustun qiling.
- `fillfactor` ni "ishonchlilik uchun" pasaytirmang. 90 dan pastroq qiymat faqat yangi qurilgan indeks va ketma-ket insertlarda joyni bekor sarflaydi. U faqat tasodifiy yangilanishlar ko'p bo'ladigan indekslarda split'larni kamaytirish uchun ma'noli bo'lishi mumkin va buni o'lchab ko'rib hal qiling.
- "VACUUM indeksni kichraytiradi" deb o'ylamang. U faqat butunlay bo'sh sahifalarni bo'shatadi va ular faylda qoladi. Keng tarqalgan xato: jadvaldan ko'p o'chirib, hajm kamayishini kutish. Kamaytirish uchun `REINDEX` (47-darsda) yoki `pg_repack` (33-darsda).
- `ORDER BY ... DESC` uchun alohida DESC indeks yaratmang: btree orqaga yuradi. DESC indeks faqat ko'p ustunli aralash tartib (`a ASC, b DESC`) kerak bo'lganda ma'noli (40-darsda).
- Split'ni "bepul" deb hisoblamang. Har split ikki WAL yozuvi, ikki-uch sahifani o'zgartiradi va qo'shimcha sahifa ajratadi. Bu o'z-o'zidan xato emas, lekin indeks yozuv oqimi yuqori jadvalda ularning soni asta-sekin indeks hajmida va WAL hajmida ko'rinadi.

## Production'da

- Indeks zichligi: `bt_multi_page_stats` dan (`free_size`, `page_size`) yoki real serverda `pgstattuple`'ning `pgstatindex()` funksiyasi (`avg_leaf_density`, `leaf_fragmentation`). O'rtacha zichlik doim past bo'lsa (50% atrofi), indeks bloat yoki tasodifiy insert oqibati bo'lishi mumkin.
- Indeks hajmini jadvalga nisbatan kuzating: `pg_relation_size`. O'chirishdan keyin kichraymagan indeks normal, bo'shatilgan sahifalar qayta ishlatiladi. Hajm ketma-ket o'sib borayotgan bo'lsa, `DELETE` va `VACUUM` ishlayaptimi, autovacuum o'z vaqtida ishlayaptimi (31-darsda) tekshiring.
- Uzoq tranzaksiya snapshot'i bo'shatilgan sahifalarni qayta ishlatishni kechiktiradi (deleted sahifa hamma snapshot ketguncha FSM'ga o'tmaydi): idle in transaction (28-darsda) indekslar hajmini ham oshiradi.
- Insert uchun kutish: unique indeksdagi dublikat tekshiruvi boshqa tranzaksiyaning tugashini kutadi. Bu `pg_stat_activity.wait_event` da `transactionid` sifatida ko'rinadi (65-darsda).
- Daraxt izchilligi shubhali bo'lsa, `amcheck` kengaytmasidagi `bt_index_check` va `bt_index_parent_check` (81-darsda) sahifalar tartibi, high key va ota-bola bog'lanishini tekshiradi.

## Xulosa

- B-tree qidiruvi root'dan leaf'gacha har sahifada bitta downlink tanlaydi, kerak bo'lsa high key bo'yicha o'ngga o'tadi; leaf'da birinchi mos element topilgach, scan faqat leaf zanjirida right-link yoki left-link bo'ylab yuradi. Shu tufayli `Index Scan Backward` va diapazon scan ishlaydi.
- Insert avval joy ochishga urinadi (LP_DEAD o'chirish, bottom-up deletion, deduplication) va faqat keyin sahifani bo'ladi. Split ikki atomik WAL yozuvi: leaf darajasi va ota sahifadagi downlink; orasida uzilish indeksni buzmaydi, INCOMPLETE_SPLIT keyingi insert paytida tuzatiladi.
- Eng o'ngdagi sahifa split'ida chap sahifa fillfactor gacha to'ldirilib qoladi: ketma-ket kalitlarda indeks zich (laboratoriyada 90%), tasodifiy kalitlarda sahifalar 70% atrofida to'ladi va indeks kattaroq.
- B-tree sahifalarni birlashtirmaydi. VACUUM faqat butunlay bo'sh sahifalarni daraxtdan chiqaradi va ular snapshot'lar o'tgach FSM orqali qayta ishlatiladi; fayl kichraymaydi, buning uchun REINDEX kerak.
- Fastpath ketma-ket kalitlarda eng o'ngdagi leaf'ni keshlab, daraxtni yurishni tejaydi (daraxt balandligi kamida 2 bo'lganda).
- Keyingi dars: deduplication va bottom-up deletion split'ning oldini qanday oladi.
