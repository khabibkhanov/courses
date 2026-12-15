---
n: 6
slug: ulanish-modeli
title: "Ulanish modeli: wire protocol, nega har ulanish alohida process, connection pooling g'oyasi"
summary: "Klient va server TCP yoki Unix socket ustida frontend/backend protokolida gaplashadi: startup, autentifikatsiya, oddiy (Query) va kengaytirilgan (Parse/Bind/Execute/Sync) so'rov, har siklni ReadyForQuery yopadi. Postmaster har ulanishga fork bilan alohida backend ochadi: bu sodda va izolyatsiyalangan, lekin har ulanish xotira, ProcArray o'rni va qulf joyiga tushadi, shuning uchun max_connections cheklangan. Sessiya holati (SET, prepared statement, temp jadval) backend'ga yopishgan, connection pooling esa ko'p klientni oz server ulanishiga yig'adi va shu holatni buzadi. Laboratoriyada ulanish limitlari, pg_stat_activity va sessiya holati."
duration: 55
sources:
  - id: pg-protocol
    note: "Frontend/Backend Protocol bobi: protokol versiyalari (3.2 hozirgi, libpq sukut bo'yicha 3.0), startup va autentifikatsiya oqimi, BackendKeyData va CancelRequest, oddiy va kengaytirilgan so'rov, ReadyForQuery holat belgisi (I, T, E), xabar formatlari"
  - id: pg-arch
    note: "Architectural Fundamentals: postmaster tinglaydi va har ulanish uchun yangi backend jarayon ochadi, jarayonlar shared memory orqali muloqot qiladi; max_connections va reserved_connections hamda superuser_reserved_connections kodi (postmaster.c, backend_startup.c, postinit.c) bilan tekshirilgan"
  - id: pgbouncer
    note: "PgBouncer hujjati: session, transaction va statement pooling rejimlari g'oyasi. Bu manba oflayn tekshirilmadi: rejimlarning umumiy ma'nosi keltirilgan, sozlama nomlari va sukut bo'yicha qiymatlari 93-darsda hujjatga qarab aniqlanadi"
quiz:
  - q: "Nega PostgreSQL har klient ulanishi uchun alohida OS jarayoni (backend) ochadi va buning asosiy narxi nima?"
    options:
      - "Sessiya holati diskda saqlanadi va har so'rovda yuklanadi; narxi: har so'rovdan keyin qo'shimcha disk o'qish"
      - "Postmaster har ulanishga fork bilan yangi backend ochadi: sessiya o'z xotira maydonida yashaydi, umumiy holat shared memory'da; narxi: har ulanish jarayon, lokal xotira va ProcArray hamda qulf jadvalidagi o'rinni egallaydi, shuning uchun max_connections cheklangan"
      - "Chunki backend har so'rovdan keyin yo'q bo'lib, keyingi so'rovga yangi jarayon ochiladi; narxi: har so'rovda fork"
      - "Postmaster so'rovlarni o'zi bajaradi, backend faqat natijani yuboradi; narxi: postmaster bitta yadroga bog'langan"
    answer: 1
    explain: "Backend sessiya davomida yashaydi: klient ulanishni yopmaguncha (yoki uzmaguncha) o'sha jarayon unga xizmat qiladi. Fork oddiy va mustaqil xotira beradi, lekin jarayon, lokal kesh'lar va shared memory'dagi o'rin (ProcArray, MaxBackends bo'yicha o'lchangan qulf jadvali) har ulanishga to'lanadi. Hujjat ham xotira tanqisligida max_connections ni kamaytirib, tashqi pooler ishlatishni tavsiya qiladi."
  - q: "Ilova transaction rejimidagi pooler orqali ishlaydi. Klient 1 `SET statement_timeout = '1s'` buyrug'ini autocommit'da bajardi, keyin klient 2 shu pooler orqali `SHOW statement_timeout` so'radi va `1s` ni ko'rdi. Nega?"
    options:
      - "PostgreSQL SET qiymatini barcha sessiyalarga tarqatadi"
      - "Klient 2 superuser bo'lgani uchun"
      - "Pooler PostgreSQL'ning statement_timeout parametrini global qiladi"
      - "SET sessiya (backend) holati: u server ulanishiga yopishadi. Transaction pooler bu ulanishni tranzaksiyalar orasida boshqa klientga beradi va uni tozalamasa, holat 'sizib o'tadi'"
    answer: 3
    explain: "SET faqat joriy backend'ga ta'sir qiladi. Transaction pooling'da klient va server ulanishi o'rtasida bog'lanish faqat tranzaksiya davomida bo'ladi, shuning uchun sessiya holatiga tayanish xavfli: bir klientning qiymati ikkinchisiga o'tishi yoki yo'qolishi mumkin. Xavfsiz yo'l: SET LOCAL bilan tranzaksiya ichida o'rnatish yoki qiymatni rolga yoki bazaga ALTER ROLE / ALTER DATABASE bilan berish (7-darsda)."
  - q: "Kengaytirilgan so'rov protokolida klient Parse, Bind, Execute yubordi va Sync bilan tugatdi. Server siklni qaysi xabar bilan yopadi va u klientga nimani bildiradi?"
    options:
      - "ReadyForQuery: server yangi so'rovga tayyor va xabar oxirida tranzaksiya holati (I, T yoki E) bor"
      - "CommandComplete: u so'nggi so'rovdan keyin yuboriladi va ulanish yopilishi mumkinligini bildiradi"
      - "ParameterStatus: u har so'rov oxirida parametrlarning joriy qiymatini yuboradi"
      - "BackendKeyData: u keyingi so'rov uchun yangi kalit beradi"
    answer: 0
    explain: "Hujjatga ko'ra ReadyForQuery backend yangi so'rov sikli uchun tayyor bo'lganda yuboriladi va bir bayt holat belgisini olib yuradi: I (bo'sh, tranzaksiya yo'q), T (tranzaksiya blokida), E (xatolik bo'lgan blokda). CommandComplete esa har bajarilgan buyruq uchun alohida keladi, BackendKeyData faqat ulanish boshida va bekor qilish (cancel) uchun, ParameterStatus esa parametr o'zgargandagina."
  - q: "`max_connections = 100`, `superuser_reserved_connections = 3`, `reserved_connections = 0`. Oddiy (superuser bo'lmagan va pg_use_reserved_connections roli yo'q) rollar bir vaqtda nechta ulanish ocha oladi?"
    options:
      - "100: zaxira slotlar oddiy rollarga ham ochiq"
      - "103: zaxira slotlar max_connections ustiga qo'shiladi"
      - "97: zaxira slotlar oddiy rollar uchun yopiladi, ular max_connections dan ajratib qo'yilgan"
      - "3: faqat zaxira slotlar oddiy rollar uchun"
    answer: 2
    explain: "Hujjatga ko'ra faol ulanishlar soni max_connections - superuser_reserved_connections ga yetganda yangi ulanishlar faqat superuser'larga ruxsat etiladi. reserved_connections ham xuddi shunday, lekin pg_use_reserved_connections roli uchun. Umumiy ulanishlar soni max_connections dan oshmaydi. Shuning uchun ilova ulanish byudjeti 97, 100 emas (autovacuum va fon worker'lar bu hisobga kirmaydi: ularga alohida slotlar ajratilgan)."
  - q: "`prepare q(int) as select $1 + 1`, keyin `discard all`, keyin `execute q(1)` xato berdi: prepared statement 'q' does not exist. Bu transaction pooling uchun qanday saboq beradi?"
    options:
      - "DISCARD ALL faqat tranzaksiya ichida ishlaydi va statement'ni o'chiradi, shuning uchun pooler hech narsaga ta'sir qilmaydi"
      - "Prepared statement sessiya (backend) ichida yashaydi va boshqa sessiyalarga ko'rinmaydi. Pooler klientni boshqa server ulanishiga o'tkazsa, u yerda statement yo'q; pooler uni qayta yaratmasa, ilova xato oladi"
      - "Prepared statement faqat bitta so'rovga yashaydi, shuning uchun u hech qachon ishlatilmaydi"
      - "Statement'ni PostgreSQL global keshda saqlaydi va faqat DISCARD ALL uni o'chiradi"
    answer: 1
    explain: "Hujjatga ko'ra prepared statement va portal faqat sessiya ichida mavjud, sessiyalar bo'yicha ulashilmaydi. DISCARD ALL sessiyani boshlang'ich holatga qaytaradi (DEALLOCATE ALL, RESET ALL, CLOSE ALL, UNLISTEN, advisory lock'larni bo'shatish, temp jadvallarni o'chirish). Pooler server ulanishini tozalagani yoki klientni boshqa ulanishga o'tkazgani prepared statement'larga tayangan ilovani buzadi; pooler yechimlari 93-darsda."
  - q: "Transaction rejimidagi pooler 20 ta server ulanishi bilan 500 ta klientga qanday xizmat qila oladi?"
    options:
      - "Server ulanishi klientga faqat tranzaksiya davomida beriladi; klientlar ko'p vaqt kutadi yoki ilova ichida ish qiladi, shuning uchun bir vaqtda faol tranzaksiyalar soni 500 dan ancha kam"
      - "Pooler so'rovlar natijasini keshlaydi va ma'lumotlar bazasiga murojaat qilmaydi"
      - "Pooler PostgreSQL ichida thread'lar ochadi va ular bitta backend'ga ulanadi"
      - "20 ta ulanish yetarli bo'lishi uchun pooler har klientning so'rovlarini bitta yirik so'rovga birlashtiradi"
    answer: 0
    explain: "Foydali ish faqat tranzaksiya ichida bajariladi. Ko'p klient so'rovlar orasida ilova kodida yoki tarmoqda bo'ladi, shu paytda server ulanishi bo'sh turishi o'rniga boshqa klientga beriladi. Natija: PostgreSQL'da oz backend va ProcArray'da oz o'rin. Cheklov: 'idle in transaction' klient server ulanishini band qiladi (28-darsda), shuning uchun tranzaksiyani qisqa ushlash zarur."
  - q: "Ulanish byudjetini hisoblashda qaysi xato eng ko'p uchraydi?"
    options:
      - "Faqat bitta ilova nusxasi (instance) pool hajmini hisoblash va nusxalar sonini unutish: 8 nusxa x 10 ulanish = 80, 10 emas"
      - "max_connections ni superuser_reserved_connections ga qo'shish"
      - "Pool hajmini max_connections ning o'ziga teng qilib qo'yish: ilovalar sonidan qat'i nazar xavfsiz"
      - "Autovacuum worker'lar sonini ham ilova ulanishlariga qo'shib, byudjetni ikki baravar kamaytirish"
    answer: 0
    explain: "Ilova ulanishlari instansiyalar soni x pool hajmi ko'rinishida ko'payadi; rolling deploy paytida eski va yangi nusxa bir vaqtda ishlaydi, shuning uchun byudjetda zaxira kerak. Darsdagi mashq aynan shu hisobni qiladi: foydalanish mumkin bo'lgan slotlar (max_connections minus zaxira slotlar) va so'ralgan ulanishlar (instance x pool_size)."
task:
  title: "Ulanish byudjeti: sig'adimi?"
  prompt: |
    Boshlang'ich kod `app_pools` jadvalini (ilova, nusxalar soni, har nusxaning pool hajmi) yaratadi va `answer` view'sini beradi. View bitta qator qaytarishi kerak: `usable_slots`, `requested`, `fits`. Hozirgi variant noto'g'ri hisoblaydi va ilovalar sig'adi deb xulosa qiladi.

    `answer` view'sini quyidagicha to'g'rilang:

    - `usable_slots`: oddiy rollar uchun ochiq slotlar, ya'ni `max_connections` minus `superuser_reserved_connections` minus `reserved_connections` (qiymatlar sozlamalardan olinsin, `int` ga o'tkazilsin);
    - `requested`: barcha ilovalarning ulanishlari yig'indisi, har ilova uchun `instances * pool_size` (natija `int`);
    - `fits`: `requested` `usable_slots` dan oshmasa rost.

    Qiymatlar qo'lda yozilmasin: sozlamalardan va `app_pools` jadvalidan hisoblansin. Tekshiruv view natijasini shu hisob bilan solishtiradi.
  lang: sql
  starter: |
    create table app_pools (
      app text primary key,
      instances int not null,
      pool_size int not null
    );
    insert into app_pools values ('api', 8, 10), ('worker', 4, 5), ('cron', 2, 3), ('admin', 1, 2);

    create view answer as
    select current_setting('max_connections')::int as usable_slots,
           (select sum(pool_size) from app_pools)::int as requested,
           (select sum(pool_size) from app_pools) <= current_setting('max_connections')::int as fits;

    select * from answer;
  solution: |
    create table app_pools (
      app text primary key,
      instances int not null,
      pool_size int not null
    );
    insert into app_pools values ('api', 8, 10), ('worker', 4, 5), ('cron', 2, 3), ('admin', 1, 2);

    create view answer as
    select current_setting('max_connections')::int
           - current_setting('superuser_reserved_connections')::int
           - current_setting('reserved_connections')::int as usable_slots,
           (select sum(instances * pool_size) from app_pools)::int as requested,
           (select sum(instances * pool_size) from app_pools)
             <= current_setting('max_connections')::int
                - current_setting('superuser_reserved_connections')::int
                - current_setting('reserved_connections')::int as fits;

    select * from answer;
  solutionNotes: |
    - `usable_slots` faqat `max_connections` emas: `superuser_reserved_connections` (3) va `reserved_connections` (0) ajratib qo'yilgan, shuning uchun oddiy rollarga 97 ta slot qoladi.
    - `requested` har ilova uchun `instances * pool_size` yig'indisi: 8 x 10 + 4 x 5 + 2 x 3 + 1 x 2 = 108. Starter faqat `pool_size` ni qo'shib 20 ni berardi va nusxalar sonini unutardi.
    - `fits` ikkala to'g'ri qiymatni solishtiradi: 108 > 97, ya'ni sig'maydi. Yechim: pool hajmini kamaytirish yoki ilova va PostgreSQL o'rtasiga pooler qo'yish (93-dars).
    - Hisob statik, lekin rolling deploy paytida eski va yangi nusxalar bir vaqtda ishlashini ham unutmang: amaliy byudjet bundan ham qattiqroq.
  checklist:
    - "`usable_slots` uch sozlamadan hisoblangan: max_connections minus superuser_reserved_connections minus reserved_connections"
    - "`requested` `instances * pool_size` yig'indisi (108), shunchaki `pool_size` yig'indisi emas"
    - "`fits` shu ikkala qiymatni solishtiradi va hozirgi ma'lumotda yolg'on"
    - "Hech bir qiymat qo'lda yozilmagan: hammasi `current_setting` va `app_pools` dan"
---

## Muammo

Node.js ilovangiz sakkizta nusxada ishlaydi, har birining pool'i 10 ta ulanish ochadi. Hammasi yaxshi, to'rtinchi worker, cron va admin panel qo'shilguncha. Bir kuni trafik oshganda loglarda `FATAL: sorry, too many clients already` paydo bo'ladi. Birinchi fikr: `max_connections` ni 1000 ga ko'taraman. Server qayta ishga tushadi, ammo endi u sekinlashadi va xotirasi tugaydi. Nega ulanishning o'zi qimmat, nega bu parametr cheklangan va nega buni oddiy "limitni oshirish" bilan hal qilib bo'lmaydi?

Bu darsda shu savolga ketma-ket javob beramiz: klient serverga qanday xabarlar yuboradi (wire protocol), server har ulanish uchun nima ochadi (jarayon modeli) va nega ko'p klient va oz server ulanishi orasiga alohida qatlam qo'yiladi (connection pooling). Pooling'ning amaliy tafsilotlari (rejimlar, prepared statement bilan muammo) 93-darsda, Node.js tomoni 94-darsda.

## Asosiy g'oya

### Postmaster va backend

Birinchi darsda ko'rdik: postmaster serverning asosiy jarayoni, u TCP port (sukut bo'yicha 5432) va Unix socket'ni tinglaydi. Yangi klient ulanganda postmaster `fork` bilan yangi jarayon ochadi: bu backend, u shu klientning butun sessiyasiga xizmat qiladi. Kodda bu `BackendStartup` (`postmaster.c`): u bo'sh child slot oladi va `postmaster_child_launch` bilan jarayonni ishga tushiradi. Klient uzilgach backend tugaydi.

Slot yo'q bo'lsa nima bo'ladi? Postmaster baribir "dead-end" deb ataluvchi qisqa umrli child ochadi: u klientga `FATAL: sorry, too many clients already` xabarini beradi va chiqib ketadi (`backend_startup.c`). Ya'ni xato ulanish bosqichida bo'ladi, so'rov bajarilmaydi.

Ulanish yo'li shunday: postmaster qabul qiladi, backend jarayoni startup paketini o'qiydi, autentifikatsiya qiladi (`pg_hba.conf` qatorlari yuqoridan pastga, birinchi mos kelgani ishlaydi, vaqt chegarasi `authentication_timeout`, sukut bo'yicha 1 daqiqa), so'ng so'rovlarni kutish siklida turadi. Keyingi darsda (7) ko'ramiz: `max_connections` ni o'zgartirish uchun serverni qayta ishga tushirish kerak (`postmaster` konteksti).

Limitlar bir-biriga bog'langan:

- `max_connections` (sukut bo'yicha 100): bir vaqtdagi ulanishlarning umumiy soni;
- `superuser_reserved_connections` (3): oxirgi slotlar faqat superuser'lar uchun, ya'ni favqulodda kirish uchun;
- `reserved_connections` (0): `pg_use_reserved_connections` roli uchun slotlar.

Demak oddiy rollar uchun 100 - 3 - 0 = 97 slot. Autovacuum va fon worker'lar bu hisobga kirmaydi: server jarayonlarining umumiy soni (`MaxBackends`) `max_connections` + `autovacuum_worker_slots` + `max_worker_processes` + `max_wal_senders` + maxsus worker'lar yig'indisi (`postinit.c`), shuning uchun bu jarayonlar o'z slotlariga ega.

### Wire protocol: klient serverga nima deydi

Klient va server frontend/backend protokolida gaplashadi. Hujjatga ko'ra hozirgi eng yangi versiya 3.2, lekin eski server va oraliq dasturlar bilan moslik uchun libpq sukut bo'yicha hamon 3.0 ishlatadi. Protokol xabarga yo'naltirilgan: odatda bir baytlik tur, to'rt baytlik uzunlik va ma'lumot. Startup paketi bundan farq qiladi: unda tur yo'q, u uzunlik, protokol versiyasi va `user`, `database` kabi nom-qiymat juftlaridan iborat.

Ulanish boshlanishi:

1. Klient `StartupMessage` yuboradi (foydalanuvchi, baza, qo'shimcha parametrlar).
2. Server autentifikatsiya so'raydi (`R` xabarlari) va klient parol yoki boshqa dalilni beradi.
3. Server `ParameterStatus` xabarlari bilan joriy parametrlarni bildiradi (masalan `client_encoding`, `DateStyle`, `TimeZone`, `server_version`).
4. Server `BackendKeyData` yuboradi: backend PID va maxfiy kalit. Keyinroq so'rovni bekor qilish uchun kerak.
5. `ReadyForQuery` (`Z`): endi buyruq berish mumkin.

Mana asosiy xabarlar:

| Yo'nalish | Tur | Nima |
|---|---|---|
| klient | `Q` Query | oddiy so'rov: butun SQL matni bitta xabarda |
| klient | `P` Parse | matndan prepared statement yaratish |
| klient | `B` Bind | parametr qiymatlari bilan portal yaratish |
| klient | `E` Execute | portalni bajarish (qatorlar sonini cheklash mumkin) |
| klient | `S` Sync | siklni tugatish, tranzaksiya chegarasi |
| klient | `X` Terminate | ulanishni yopish |
| server | `T` RowDescription, `D` DataRow | natija ustunlari va qatorlari |
| server | `C` CommandComplete | bitta buyruq tugadi |
| server | `Z` ReadyForQuery | server tayyor; holat belgisi `I`, `T` yoki `E` |

Oddiy protokolda server `Q` ga `T`, `D` ... `D`, `C` bilan javob beradi va oxirida `Z`. Matnda bir nechta buyruq bo'lishi mumkin: ular birgalikda implicit tranzaksiya bloki ichida bajariladi. Kengaytirilgan so'rov protokolida esa sikl bir necha qadamga bo'linadi: Parse prepared statement yaratadi, Bind parametrlar bilan portal yaratadi, Execute uni bajaradi, Sync siklni yopadi va `Z` qaytadi. Hujjat shuni ta'kidlaydi: prepared statement va portal faqat sessiya ichida mavjud va hech qachon sessiyalar o'rtasida ulashilmaydi; nomsiz (unnamed) statement va portal bor, ular "bir marta bajarib tashlash" uchun optimallashtirilgan.

`ReadyForQuery` ning oxirgi baytida tranzaksiya holati bor: `I` (bo'sh), `T` (tranzaksiya blokida), `E` (xatolik bo'lgan blokda: so'rovlar blok tugaguncha rad etiladi). Aynan shu belgidan pooler va drayverlar ulanish "toza"mi yoki tranzaksiya ichidami, bilib oladi. `pg_stat_activity.state` dagi `idle in transaction` ham xuddi shu holat (28-darsda).

Bekor qilish alohida ulanishda ketadi: `CancelRequest` yangi ulanish bilan yuboriladi va unda `BackendKeyData` dan olingan PID hamda maxfiy kalit bo'ladi. Aynan shu sababli ulanish orasida turuvchi pooler kalitlarni o'zi boshqarishi kerak. Protokol 3.2 maxfiy kalit uzunligini o'zgaruvchan qildi (avval doim 4 bayt edi) va hujjat oraliq dasturlarga bu uzunlikni hisobga olishni tavsiya qiladi.

### Nega har ulanish alohida jarayon

Bu tarixiy va muhandislik tanlovi. Jarayon modelining afzalliklari:

- sodda: `fork` qiladigan postmaster va mustaqil backend'lar, har biri o'z lokal xotirasi bilan; jarayonlar o'rtasida umumiy holat faqat shared memory'da (3-dars);
- izolyatsiya: bir backend'dagi lokal xato boshqa sessiyaning lokal xotirasini buzmaydi;
- fon jarayonlar va backend bir xil usulda boshqariladi (1-dars).

Narxi esa har ulanishga tushadi:

- jarayon va uning lokal xotirasi: `work_mem` har sort/hash tuguniga alohida (3-dars), lokal katalog va relation keshlari yangi ulanishda bo'sh va birinchi so'rovlarda to'ldiriladi (4-dars);
- shared memory'dagi o'rin: har backend uchun `PGPROC` va `ProcArray` yozuvi, qulf jadvali hajmi esa `MaxBackends` ga bog'liq (3-dars);
- har snapshot olishda server `ProcArray` bo'ylab yuradi (`procarray.c`), ya'ni faol jarayonlar ko'p bo'lsa ish ham ko'p;
- bir backend favqulodda tugasa, postmaster shared memory butunligiga ishonolmaydi va hamma sessiyalarni uzib, qayta tiklaydi: serverda `terminating connection because of crash of another server process` xabari shundan (`restart_after_crash` bilan boshqariladi, 76-dars).

Shu sababli hujjat `runtime.sgml` da aniq aytadi: xotira yetmasa, `max_connections` ni kamaytirib, tashqi connection-pooling dasturidan foydalanish yaxshiroq bo'lishi mumkin. Aniq "bir ulanish necha megabayt" degan son yo'q: u ishga bog'liq (sort, kesh, ochiq kursorlar), uni o'z serveringizda o'lchang.

### Connection pooling g'oyasi

Pooler ilova va PostgreSQL o'rtasida turadi. U ikkala tomonda ham protokolda gaplashadi: ilovaga u server kabi ko'rinadi, PostgreSQL'ga esa klient kabi. Maqsad: ko'p klient ulanishini oz server ulanishiga yig'ish. Asosiy rejimlar (PgBouncer terminologiyasi):

- session pooling: server ulanishi klientga butun sessiya uchun beriladi, klient uzilgach qaytadi. Holat saqlanadi, tejash kam;
- transaction pooling: ulanish klientga faqat tranzaksiya davomida beriladi. Eng ko'p tejaydi, lekin sessiya holatiga tayanib bo'lmaydi;
- statement pooling: har buyruqdan keyin qaytadi, ko'p buyruqli tranzaksiyalarni qo'llab-quvvatlamaydi.

Transaction rejimidagi xavfni ikki klient va bitta server ulanishi bilan ko'rsatamiz (laboratoriya buni ko'rsata olmaydi, chunki sessiya bitta):

| Vaqt | Sessiya A (klient 1) | Sessiya B (klient 2) | Server ulanishi |
|---|---|---|---|
| 1 | `SET statement_timeout = '1s'` (autocommit) | | S1 beriladi, qiymat `1s`, keyin pool'ga qaytadi |
| 2 | | `SHOW statement_timeout` | pooler bo'sh S1 ni beradi |
| 3 | | natija `1s`: B A ning sozlamasini ko'rdi | S1 hali ham `1s` |

Pooler server ulanishini tozalaydimi va qachon: bu rejim va sozlamaga bog'liq (93-darsda PgBouncer hujjati bilan aniqlanadi). Tozalanmasa, yuqoridagi ko'rinish aynan shunday bo'ladi. Shu sababli pooler ortidagi ilova sessiya holatiga tayanmaydi: `SET LOCAL`, rol yoki baza darajasidagi sozlamalar, tranzaksiya ichidagi advisory lock (68-dars) xavfsizroq.

## Chuqurroq: ulanish ichida nima bor

- `pg_stat_activity`: har backend uchun bitta qator (`pid`, `usename`, `application_name`, `state`, `wait_event`, `backend_xmin`, `state_change`), `backend_type` ustuni esa fon jarayonlarni ham ko'rsatadi: `client backend`, `autovacuum worker` va boshqalar (91-dars). `application_name` ni ilova o'zi qo'yadi, shu bilan ulanishni ilovaga bog'lash oson.
- Kutish holati: backend so'rovni kutayotganda `wait_event` `ClientRead` bo'ladi (69-dars). Ko'p `idle` ulanish xavfsiz, lekin ular xotira va slot egallaydi; ko'p `idle in transaction` esa xavfli: ular snapshot va qulflarni ushlab turadi (28-dars).
- Parollar: `scram-sha-256` hozirgi tavsiya; hujjat MD5 parollar eskirgan (deprecated) va keyingi versiyalarda olib tashlanishini ta'kidlaydi.
- Vaqt chegaralari: `idle_in_transaction_session_timeout` va `idle_session_timeout` (ikkalasi sukut bo'yicha 0, ya'ni o'chiq) bo'sh ulanishlarni serverning o'zi uzishga imkon beradi; ular `user` kontekstida (7-dars).
- Replikatsiya ham xuddi shu tinglovchi orqali ulanadi: backend dastlab oddiy deb ochiladi, keyin walsender'ga aylanishi mumkin (kodda "can change later to B_WAL_SENDER"), 82-darsda.
- Oddiy va kengaytirilgan protokolning farqi planning'ga ham tegadi: parametrli so'rovlar generic va custom plan'larga olib keladi (62-dars).

## Misol: ulanish limitlari va sessiya holati

Laboratoriya PGlite: u bitta jarayon, tarmoq protokoli yo'q, shuning uchun xabarlarni "ko'rib" bo'lmaydi. Lekin protokol ortidagi sessiya holatini va serverning ulanish limitlarini ko'rsatish mumkin. Birinchi blok: limitlar va ularning konteksti (7-darsda batafsil), hamda `pg_stat_activity`.

```pg run
select name, setting, unit, context
from pg_settings
where name in ('max_connections', 'superuser_reserved_connections', 'reserved_connections',
               'authentication_timeout', 'idle_session_timeout')
order by name;

select backend_type, state, pid = pg_backend_pid() as is_me
from pg_stat_activity
order by backend_type;
```

```text
 name                           | setting | unit | context
--------------------------------+---------+------+------------
 authentication_timeout         | 60      | s    | sighup
 idle_session_timeout           | 0       | ms   | user
 max_connections                | 100     | NULL | postmaster
 reserved_connections           | 0       | NULL | postmaster
 superuser_reserved_connections | 3       | NULL | postmaster
(5 rows)

 backend_type       | state  | is_me
--------------------+--------+-------
 standalone backend | active | t
(1 row)
```

`max_connections`, `superuser_reserved_connections` va `reserved_connections` kontekstlari `postmaster`: ularni o'zgartirish uchun server qayta ishga tushadi. `authentication_timeout` esa `sighup`, ya'ni konfiguratsiyani qayta o'qish yetadi. Laboratoriyada `pg_stat_activity` da bitta qator: `standalone backend` (bu o'zimiz). Haqiqiy serverda `client backend` qatorlari, `autovacuum launcher`, `checkpointer` va boshqa jarayonlar chiqadi.

Endi prepared statement: u sessiya ichida yashaydi va `DISCARD ALL` uni o'chiradi (pooler server ulanishini tozalaganda aynan shu bo'ladi).

```pg run
prepare by_id(int) as select $1 * 2 as doubled;
select name, parameter_types, from_sql from pg_prepared_statements;
execute by_id(21);
discard all;
select count(*) as left_after_discard from pg_prepared_statements;
execute by_id(21);
```

```text
 name  | parameter_types | from_sql
-------+-----------------+----------
 by_id | {integer}       | t
(1 row)

 doubled
---------
 42
(1 row)

 left_after_discard
--------------------
 0
(1 row)

ERROR: prepared statement "by_id" does not exist
```

`pg_prepared_statements` faqat joriy sessiyaning statement'larini ko'rsatadi. `DISCARD ALL` dan keyin ularning soni nol va `execute` xato beradi. Hujjatga ko'ra `DISCARD ALL` sessiyani boshlang'ich holatga qaytaradi: `CLOSE ALL`, `RESET ALL`, `DEALLOCATE ALL`, `UNLISTEN *`, `pg_advisory_unlock_all()` va vaqtinchalik jadvallarni o'chirish.

Uchinchi blok: sessiya holatining boshqa turlari (`SET`, `SET LOCAL`, temp jadval).

```pg run
set application_name = 'billing';
set statement_timeout = '5s';
create temp table cart (item text);
insert into cart values ('book');
select current_setting('application_name') as app,
       current_setting('statement_timeout') as timeout,
       (select count(*) from cart) as cart_rows;

begin;
set local statement_timeout = '1s';
select current_setting('statement_timeout') as inside_tx;
commit;
select current_setting('statement_timeout') as after_tx;

discard all;
select current_setting('application_name') as app,
       current_setting('statement_timeout') as timeout;
select count(*) from cart;
```

```text
 app     | timeout | cart_rows
---------+---------+-----------
 billing | 5s      | 1
(1 row)

 inside_tx
-----------
 1s
(1 row)

 after_tx
----------
 5s
(1 row)

 app | timeout
-----+---------
     | 0
(1 row)

ERROR: relation "cart" does not exist
```

`SET` sessiya oxirigacha qoladi, `SET LOCAL` esa faqat tranzaksiya ichida va `COMMIT` dan keyin avvalgi qiymat tiklanadi. Temp jadval ham sessiyaga tegishli. `DISCARD ALL` hammasini bekor qiladi: sozlamalar sukut qiymatiga qaytadi, temp jadval yo'qoladi. Transaction pooling'da klient o'zi o'rnatgan holatning shunday yo'qolishi yoki boshqa klientga o'tishi aynan shu mexanizmning natijasi.

### Mashq: ulanish byudjeti

Starter'dagi `answer` view'sida ikki xato: foydalanish mumkin bo'lgan slotlar `max_connections` ga teng deb olinadi (zaxira slotlar hisobga olinmaydi) va so'ralgan ulanishlar `instances` ni unutib faqat `pool_size` yig'indisi bilan hisoblanadi. Natijada ilovalar "sig'adi" deb chiqadi. To'g'rilang.

```pg run
create table app_pools (
  app text primary key,
  instances int not null,
  pool_size int not null
);
insert into app_pools values ('api', 8, 10), ('worker', 4, 5), ('cron', 2, 3), ('admin', 1, 2);

create view answer as
select current_setting('max_connections')::int as usable_slots,
       (select sum(pool_size) from app_pools)::int as requested,
       (select sum(pool_size) from app_pools) <= current_setting('max_connections')::int as fits;

select * from answer;
```

```pg test
select 'view bitta qator beradi' as test,
       (select count(*) from answer) = 1 as ok;
select 'usable_slots: max_connections minus ikkala zaxira' as test,
       (select usable_slots from answer)
         = current_setting('max_connections')::int
           - current_setting('superuser_reserved_connections')::int
           - current_setting('reserved_connections')::int as ok;
select 'requested: instances * pool_size yig''indisi' as test,
       (select requested from answer) = (select sum(instances * pool_size)::int from app_pools) as ok;
select 'requested hozirgi ma''lumotda 108' as test,
       (select requested from answer) = 108 as ok;
select 'fits requested <= usable_slots bilan mos' as test,
       (select fits from answer) = ((select requested from answer) <= (select usable_slots from answer)) as ok;
select 'ilovalar sig''maydi' as test,
       not (select fits from answer) as ok;
```

## Qachon qo'llamaslik kerak

- `max_connections` ni birinchi chora sifatida oshirmang. Har yangi ulanish xotira, ProcArray o'rni va snapshot ishini ko'paytiradi. Avval ilovalar pool hajmini va ulanishlar nega bo'sh turganini tekshiring (`idle` va `idle in transaction`).
- Transaction pooling'ni sessiya holatiga tayanadigan ilovada ko'r-ko'rona yoqmang: `SET` (SET LOCAL emas), temp jadval, sessiya darajasidagi advisory lock, `LISTEN` va (pooler qo'llamasa) prepared statement shu rejimda xavfli. Bunday ilova uchun session rejimi yoki ilovani o'zgartirish kerak.
- Statement pooling'ni ko'p buyruqli tranzaksiyalar uchun ishlatmang: u har buyruqdan keyin ulanishni qaytaradi va `BEGIN` ... `COMMIT` buziladi.
- Uzoq yashaydigan, doimiy ulanish talab qiladigan vazifalar (replikatsiya, `LISTEN/NOTIFY`, kursor bilan uzoq o'qish) pooler orqali emas, to'g'ridan-to'g'ri ulanishi kerak.
- Pooler hamma narsani hal qilmaydi: u PostgreSQL'ning o'zida sekin so'rovni tezlashtirmaydi va uzun tranzaksiyalar uning ichida ham server ulanishini egallab turadi.

## Production'da

- Ulanish byudjetini yozib qo'ying: oddiy rollar uchun `max_connections - superuser_reserved_connections - reserved_connections`, undan ilovalar `instances * pool_size` yig'indisi, deploy paytidagi qo'shimcha nusxalar, migratsiya va monitoring uchun zaxira. Mashqdagi hisob aynan shu.
- Holatni `pg_stat_activity` bilan kuzating: `select state, count(*) from pg_stat_activity where backend_type = 'client backend' group by state`. `idle in transaction` ning ko'pligi odatda ilovadagi xato (91-dars).
- Har ilova `application_name` ni o'rnatsin: ulanishlarni kimga tegishli ekanini bilish uchun.
- `idle_in_transaction_session_timeout` va `idle_session_timeout` ni ishonchli qiymatga qo'yishni ko'rib chiqing (7-dars). Pool'li ilovada ulanishni uzish pool tomonidan to'g'ri qayta yaratilishini tekshiring.
- Server tomonidagi pooler kerak bo'lsa, rejimni ilova xususiyatiga qarab tanlang va prepared statement hamda sessiya holatini sinang (93-dars). Ilova pool'ining sozlamalari uchun 94-darsga qarang.
- Superuser uchun zaxira slotlarni saqlang: ular `too many clients` bo'lganda ham ichkariga kirib, muammoni tuzatishga imkon beradi. Ularni ilova ulanishlariga bermang.

## Xulosa

- Klient serverga frontend/backend protokolida ulanadi: startup, autentifikatsiya, `BackendKeyData`, `ReadyForQuery`; so'rov oddiy (`Q`) yoki kengaytirilgan (Parse, Bind, Execute, Sync) bo'ladi va har sikl `ReadyForQuery` bilan tugaydi (holat belgisi I, T, E).
- Postmaster har ulanishga `fork` bilan alohida backend ochadi; backend butun sessiyaga xizmat qiladi. Slot qolmasa klient `sorry, too many clients already` oladi.
- Ulanish narxi: jarayon, lokal xotira, `ProcArray` va qulf jadvalidagi o'rin. Oddiy rollar uchun slotlar `max_connections` minus zaxira slotlar (sukut bo'yicha 97).
- Sessiya holati (`SET`, prepared statement, temp jadval, advisory lock) backend'ga yopishgan; `DISCARD ALL` uni boshlang'ich holatga qaytaradi.
- Connection pooling ko'p klientni oz server ulanishiga yig'adi; transaction rejimida sessiya holatiga tayanib bo'lmaydi, shuning uchun ilova va pooler rejimi birga tanlanadi.
- Keyingi dars: konfiguratsiya: `postgresql.conf`, kontekstlar (postmaster, sighup, user) va `pg_settings`.
