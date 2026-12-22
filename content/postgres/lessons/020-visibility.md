---
n: 20
slug: visibility
title: "Ko'rinish (visibility) qoidalari: tuple qachon ko'rinadi"
summary: "Tuple ko'rinadimi degan savolga HeapTupleSatisfiesMVCC ikki bosqichda javob beradi: xmin tomoni (qator yaratilganmi) va xmax tomoni (o'chirilmaganmi). Har tomon uchun avval snapshot, keyin pg_xact. Bir tranzaksiya ichida cmin/cmax va command id qatorni buyruq darajasida ajratadi, combo CID ikkalasini bitta maydonga sig'diradi. Rollback qilingan DELETE, lock-only xmax, HOT zanjir, boshqa Satisfies variantlari (Update, Dirty, Vacuum) va indekslarda ko'rinish ma'lumoti yo'qligi. pageinspect bilan laboratoriyada ko'riladi."
duration: 75
sources:
  - id: src-heapam-visibility
    note: "heapam_visibility.c: HeapTupleSatisfiesMVCC tartibi (xmin hint, o'z tranzaksiyasi uchun cmin/cmax va curcid, XidInMVCCSnapshot, TransactionIdDidCommit, keyin xmax tomoni), HeapTupleSatisfiesUpdate/Dirty/Vacuum/NonVacuumable/HistoricMVCC va REL_19 dagi MVCCBatch varianti"
  - id: src-htup
    note: "htup_details.h: t_infomask bit'lari (HEAP_XMIN_COMMITTED, HEAP_XMAX_INVALID, HEAP_XMAX_LOCK_ONLY, HEAP_COMBOCID, HEAP_HOT_UPDATED, HEAP_ONLY_TUPLE), cmin va cmax bitta t_cid maydonini bo'lishishi, HEAP_MOVED pre-9.0 bit'lari"
  - id: suzuki
    note: "Concurrency Control bobi (5-bob): tuple ko'rinishi qoidalari snapshot bilan birga tushuntirilishi; bu darsdagi har bir fakt 19 manba kodi va laboratoriya natijasi bilan qayta tekshirilgan"
  - id: rogov
    note: "Kitobning tuple versiyalari, xmin/xmax va ko'rinish qismi (PostgreSQL 14 bo'yicha) fon sifatida; darsdagi har bir fakt 19 manba kodi va laboratoriya bilan qayta tekshirilgan"
quiz:
  - q: "Tuple'ning xmin'i commit bo'lgan va snapshot'dan oldin tugagan. xmax'i esa commit bo'lgan, lekin snapshot olinganda shu xid hali ishlayotgan edi (xip'da). Tuple shu snapshot uchun ko'rinadimi?"
    options:
      - "Javob tuple'dagi hint bit'larga bog'liq: hint qo'yilgan bo'lsa, snapshot qaralmaydi"
      - "Yo'q: xmax commit bo'lgan, demak tuple istalgan snapshot uchun o'chirilgan"
      - "Ha: xmax snapshot uchun tugamagan, o'chirish sanalmaydi"
      - "Yo'q: xmax nol bo'lmagan tuple snapshot'ga qaramasdan ko'rinmaydi"
    answer: 2
    explain: "HeapTupleSatisfiesMVCC xmax tomonida ham avval XidInMVCCSnapshot'ni tekshiradi: xmax snapshot uchun tugamagan bo'lsa tuple 'hali o'chirilmagan' hisoblanadi va ko'rinadi. pg_xact'dagi haqiqiy natija (committed) bu yerda hal qiluvchi emas. Hatto HEAP_XMAX_COMMITTED hint qo'yilgan bo'lsa ham, kod xmax snapshot'da ekanini alohida tekshiradi."
  - q: "Bir tranzaksiyada kursor ochildi (DECLARE c CURSOR), keyin shu jadvaldagi qator UPDATE qilindi. FETCH kursordan qaysi versiyani qaytaradi va bu qaysi mexanizm bilan hal bo'ladi?"
    options:
      - "Eski versiyani: command id kursor snapshot'idan keyingi o'zgarishni yashiradi"
      - "Yangi versiyani: o'z tranzaksiyasining o'zgarishi kursorga darhol ko'rinadi"
      - "Ikkala versiyani: eskisi ham, yangisi ham shu bitta tranzaksiya xid'iga tegishli"
      - "Xato qaytaradi: kursor ochiq turgan jadval qatorini UPDATE qilish ruxsat etilmaydi"
    answer: 0
    explain: "O'z tranzaksiyasi tuple'lari uchun xid bo'yicha snapshot yetmaydi (hammasi bir xid), shuning uchun HeapTupleSatisfiesMVCC cmin va cmax'ni snapshot->curcid bilan solishtiradi. Yangi versiyaning cmin'i kursor curcid'idan katta yoki teng, ya'ni 'scan boshlangandan keyin yaratilgan' va ko'rinmaydi. Eskisining cmax'i ham katta yoki teng, ya'ni 'o'chirish scan'dan keyin' va eski versiya ko'rinadi."
  - q: "Tranzaksiya qatorni DELETE qilib ROLLBACK qildi. Tuple'ning xmax'i diskda o'sha xid bo'lib qoladi. Boshqa sessiya nega baribir qatorni ko'radi va xmax bilan nima bo'ladi?"
    options:
      - "ROLLBACK tuple'ga qaytib borib xmax'ni 0 qiladi, shuning uchun qator oddiy ko'rinadi"
      - "Qator keyingi VACUUM xmax'ni tozalamaguncha boshqa sessiyalarga ko'rinmay turadi"
      - "ROLLBACK paytida server o'zgargan sahifalarni WAL'dan eski holatiga qaytarib yozadi"
      - "O'quvchi pg_xact'da xid commit bo'lmaganini ko'rib, HEAP_XMAX_INVALID hint'ini qo'yadi"
    answer: 3
    explain: "Rollback tuple'larga tegmaydi (aks holda uzoq tranzaksiya rollback'i qimmat bo'lar edi): faqat pg_xact'da aborted belgilanadi. Ko'rinish tekshiruvi xmax'ni baholaydi: current emas, snapshot'da emas, TransactionIdDidCommit false, shunda SetHintBits bilan HEAP_XMAX_INVALID qo'yiladi. Laboratoriyada bu aynan ko'rsatilgan: xmax raqami qoldi, bayroq o'zgardi."
  - q: "Bir tranzaksiya ichida qator avval INSERT, keyin DELETE qilindi (xmin = xmax = shu xid). cmin va cmax ikkalasi ham kerak. Tuple sarlavhasida ular qanday saqlanadi?"
    options:
      - "Sarlavhada cmin va cmax uchun ikkita alohida maydon bor, har biri o'z qiymatini saqlaydi"
      - "`t_cid` maydoniga combo CID yoziladi, juftlik esa backend'ning lokal xotirasidan tiklanadi"
      - "Ikkalasi ham WAL yozuvlarida saqlanadi, chunki ular crash recovery paytida tuple'dan o'qiladi"
      - "Sarlavhada faqat cmin saqlanadi, cmax esa tuple'ning xmax qiymatidan hisoblab topiladi"
    answer: 1
    explain: "cmin va cmax bitta t_cid maydonini bo'lishadi, chunki ko'p tuple'lar uchun faqat bittasi kerak (INSERT'da cmin, o'chirishda cmax). Ikkalasi bir tranzaksiyada kerak bo'lsa combo CID yaratiladi va backend'ning lokal massivida (cmin, cmax) juftligiga ishora qiladi. Laboratoriyada HEAP_COMBOCID aynan ikki marta UPDATE qilingan tuple'da ko'rinadi."
  - q: "SELECT ... FOR UPDATE tuple'ga xmax = joriy xid yozadi. Boshqa sessiyalar uchun bu tuple 'o'chirilgan' ko'rinadimi?"
    options:
      - "Faqat lock olgan tranzaksiya commit bo'lgandan keyin ko'rinadi, ungacha yashirin turadi"
      - "Ha: xmax'ida tugamagan yoki commit bo'lgan xid turgan har qanday tuple o'chirilgan hisoblanadi"
      - "Faqat Read Committed'da ko'rinadi, chunki u xmax'ni har buyruqda qaytadan baholaydi"
      - "Yo'q: xmax `HEAP_XMAX_LOCK_ONLY` bilan belgilangan, u o'chiruvchi hisoblanmaydi"
    answer: 3
    explain: "Ko'rinish kodi xmax'ni baholashdan avval HEAP_XMAX_IS_LOCKED_ONLY'ni tekshiradi va true qaytaradi: lock o'chirish emas. Lekin HeapTupleSatisfiesUpdate (UPDATE/DELETE/lock olish) xmax'dagi tranzaksiya hali ishlayotganini ko'rib TM_BeingModified qaytaradi va chaqiruvchi kutadi. O'qish va yozish shu bilan farqlanadi."
  - q: "Nega indeks yozuvi (B-tree'dagi kalit va TID) o'zi tuple ko'rinadimi degan savolga javob bera olmaydi?"
    options:
      - "Indeks faqat kalit qiymatini saqlaydi, shuning uchun qatorning qaysi versiyasi ekanini bilmaydi"
      - "Indeks yozuvlaridagi ko'rinish belgisi faqat commit paytida yangilanadi, shuning uchun kechikadi"
      - "Indeks yozuvida xmin/xmax yo'q: ko'rinishni heap tuple sarlavhasi va snapshot hal qiladi"
      - "Indeks ko'rinishni `pg_xact` orqali o'zi tekshiradi, lekin natijani snapshot bilan solishtirmaydi"
    answer: 2
    explain: "Indeks yozuvi kalit va TID dan iborat. Bir kalitga bir necha tuple versiyasi mos kelishi mumkin va ularning ko'rinishi har snapshot uchun boshqacha, shuning uchun hal qilish uchun heap sahifasidagi xmin/xmax kerak. Index-only scan faqat visibility map aytgan 'sahifadagi hamma tuple hamma uchun ko'rinadi' holatida heap'ga bormaydi."
  - q: "VACUUM tuple'ni o'chirish mumkinmi degan savolga ko'rinish funksiyasi HeapTupleSatisfiesMVCC emas, HeapTupleSatisfiesVacuum bilan javob beradi. Asosiy farq nima?"
    options:
      - "MVCC bitta snapshot uchun, Vacuum esa OldestXmin gorizonti bo'yicha hamma uchun javob beradi"
      - "Vacuum o'zi olgan bitta snapshot bo'yicha javob beradi, MVCC esa snapshot'siz `pg_xact`'ga qaraydi"
      - "Vacuum faqat xmin'ga qaraydi: eski xmin'li tuple'ni xmax holatidan qat'i nazar o'chiradi"
      - "Farq yo'q: ikkalasi bir xil qoida, faqat Vacuum uni sahifadagi hamma tuple'ga qo'llaydi"
    answer: 0
    explain: "HeapTupleSatisfiesVacuum natijasi HEAPTUPLE_DEAD, RECENTLY_DEAD, LIVE, INSERT_IN_PROGRESS yoki DELETE_IN_PROGRESS. Tuple faqat xmax commit bo'lgan va u OldestXmin'dan oldin bo'lsagina dead. Aks holda biror eski snapshot uni hali ko'rishi mumkin (RECENTLY_DEAD) va VACUUM uni qoldiradi. Shuning uchun uzoq ochiq tranzaksiya bloat yaratadi."
task:
  title: "Tuple ko'rinishini SQL bilan yozish"
  prompt: |
    `versions` jadvalida 12 ta tuple versiyasi (`created_by` shu versiyani yaratgan xid, `deleted_by` o'chirgan xid), `xact_log` da xid'larning yakuniy natijasi (`committed`), `snap` da bitta snapshot (`102:110:102,105,108`) turibdi. Xid 99, 103 va 107 rollback qilingan, qolganlari commit bo'lgan. `deleted_by` NULL bo'lsa tuple o'chirilmagan.

    `visible_versions` view'si snapshot uchun ko'rinadigan `id` larni qaytarishi kerak:

    - tuple ko'rinadi, agar `xmin` tomoni "tugagan va commit bo'lgan", `xmax` tomoni esa "yo'q yoki tugamagan yoki rollback" bo'lsa;
    - xid "tugagan" bo'lishi uchun u snapshot olinganda tugagan bo'lishi kerak: snapshot'dan keyin commit bo'lgan xid ham ko'rinmaydi.

    Boshlang'ich `committed_before` funksiyasi faqat `xact_log` ga qaraydi va snapshot'ni unutgan. Uni snapshot bilan to'ldiring (`pg_visible_in_snapshot` dan foydalaning).
  lang: sql
  starter: |
    create table snap as select '102:110:102,105,108'::pg_snapshot as s;
    create table xact_log (xid xid8 primary key, committed boolean not null);
    insert into xact_log
    select x::text::xid8, x not in (99, 103, 107)
    from generate_series(95, 112) as x;

    create table versions (id int primary key, created_by xid8 not null, deleted_by xid8);
    insert into versions values
      (1, '96', null), (2, '96', '98'), (3, '96', '99'), (4, '96', '105'),
      (5, '102', null), (6, '103', null), (7, '104', null), (8, '104', '111'),
      (9, '111', null), (10, '100', '107'), (11, '99', null), (12, '101', '109');

    create function committed_before(x xid8) returns boolean language sql stable as $$
      select l.committed from xact_log l where l.xid = x
    $$;

    create view visible_versions as
    select v.id
    from versions v
    where committed_before(v.created_by)
      and (v.deleted_by is null or not committed_before(v.deleted_by));

    select array_agg(id order by id) as visible_ids from visible_versions;
  solution: |
    create table snap as select '102:110:102,105,108'::pg_snapshot as s;
    create table xact_log (xid xid8 primary key, committed boolean not null);
    insert into xact_log
    select x::text::xid8, x not in (99, 103, 107)
    from generate_series(95, 112) as x;

    create table versions (id int primary key, created_by xid8 not null, deleted_by xid8);
    insert into versions values
      (1, '96', null), (2, '96', '98'), (3, '96', '99'), (4, '96', '105'),
      (5, '102', null), (6, '103', null), (7, '104', null), (8, '104', '111'),
      (9, '111', null), (10, '100', '107'), (11, '99', null), (12, '101', '109');

    create function committed_before(x xid8) returns boolean language sql stable as $$
      select pg_visible_in_snapshot(x, (select s from snap))
         and (select l.committed from xact_log l where l.xid = x)
    $$;

    create view visible_versions as
    select v.id
    from versions v
    where committed_before(v.created_by)
      and (v.deleted_by is null or not committed_before(v.deleted_by));

    select array_agg(id order by id) as visible_ids from visible_versions;
  solutionNotes: |
    - `committed_before(x)` "xid snapshot uchun commit bo'lgan" degan ikki shartning kesishmasi: `pg_visible_in_snapshot` (snapshot olinganda tugagan) va `xact_log.committed` (pg_xact'dagi natija). Snapshot'siz funksiya 102, 105, 108 ni commit bo'lgan deb hisoblaydi, ular esa snapshot uchun hali ishlayotgan edi.
    - Shartning ikki tomoni: xmin tomoni "yaratuvchi ko'rinadi", xmax tomoni "o'chiruvchi ko'rinmaydi". 4-qatorni 105 o'chirgan va commit bo'lgan, lekin snapshot uchun 105 hali ishlayotgan: qator ko'rinadi. 3 va 10 uchun o'chiruvchi rollback qilingan: qator ko'rinadi.
    - Ko'rinmaydigan qatorlar: 2 va 12 (o'chiruvchi snapshot uchun tugagan va commit), 5 (yaratuvchi 102 xip'da), 6 va 11 (yaratuvchi rollback), 9 (yaratuvchi 111 xmax'dan keyin). Ko'rinadiganlari 1, 3, 4, 7, 8 va 10.
    - Bu `HeapTupleSatisfiesMVCC` ning o'z tranzaksiyasi tarmog'isiz sodda varianti: u ham avval `XidInMVCCSnapshot`, keyin `TransactionIdDidCommit`ni, har ikki tomon uchun alohida tekshiradi.
  checklist:
    - "snapshot uchun hali ishlayotgan yaratuvchi (102) qatorni ko'rinmas qiladi"
    - "snapshot uchun hali ishlayotgan o'chiruvchi (105) qatorni ko'rinadigan qoldiradi"
    - "rollback qilingan o'chiruvchi (99, 107) qatorga ta'sir qilmaydi"
    - "xmax'dan keyingi yaratuvchi (111) va xmax'dan keyingi o'chiruvchi (111) to'g'ri hal qilinadi"
---

## Muammo

Ikki sessiya. A tranzaksiyasi `UPDATE acc SET bal = 90 WHERE id = 1` qildi, hali commit qilmadi. B shu paytda `SELECT bal FROM acc WHERE id = 1` yuboradi va eski qiymatni (100) oladi, kutmaydi. A commit qilgach B yangi so'rovda 90 ni ko'radi. Diskda esa bir qator uchun ikkita fizik tuple turibdi va ikkalasi ham sahifada. Server qaysi birini qaytarishni nimaga qarab hal qiladi?

Teskari savol ham bor. Tranzaksiya `DELETE` qilib `ROLLBACK` bo'ldi. Tuple'ning `xmax` maydonida o'sha tranzaksiyaning raqami qolgan, hech kim sahifani tozalamagan. Nega qator baribir ko'rinadi? Yoki: bir tranzaksiyada `UPDATE` ikki marta bajarildi, oraliq versiya ham shu tranzaksiyaniki. U kimga ko'rinadi?

Bu dars 17-19-darslardagi tushunchalarni (xid, pg_xact, snapshot) bitta qoidaga yig'adi: `HeapTupleSatisfiesMVCC`. Qoida katta emas, lekin uning har tarmog'i real hodisaga mos keladi.

## Asosiy g'oya

Tuple sarlavhasida ko'rinish uchun to'rt narsa bor: `xmin` (yaratgan tranzaksiya), `xmax` (o'chirgan yoki bloklagan tranzaksiya, yo'q bo'lsa 0), `t_cid` (buyruq tartib raqami) va `t_infomask` bit'lari (hint'lar: 18-dars). Qaror ikki tomondan quriladi: tuple yaratilganmi va tuple o'chirilmaganmi. Tuple ko'rinadi, agar birinchi savolga ha, ikkinchisiga yo'q deb javob berilsa.

Har tomon uchun "bu tranzaksiya hisobga olinadimi" savoli ikki bosqichli (19-darsdagi tartib):

1. **Snapshot**: xid snapshot olinganda tugaganmi? `xmax` dan katta yoki teng bo'lsa yoki `xip` ro'yxatida bo'lsa, tugamagan va hisobga olinmaydi.
2. **pg_xact**: tugagan bo'lsa, commit bo'lganmi yoki rollbackmi? Bu bosqichga hint bit orqali ham kelish mumkin (HEAP_XMIN_COMMITTED, HEAP_XMAX_INVALID).

Tartib shart: avval snapshot, keyin pg_xact. Sababi 18-darsda: commit avval pg_xact'da belgilanadi, keyin ProcArray'dan chiqariladi, oraliqda tranzaksiya snapshot uchun hali ishlayapti, pg_xact esa allaqachon committed deydi.

```mermaid
flowchart TD
    S["tuple"] --> X1{"xmin hisobga olinadimi?"}
    X1 -- "o'z tranzaksiyam" --> C1{"cmin < curcid?"}
    X1 -- "boshqa tranzaksiya" --> X2{"snapshot uchun tugaganmi va commit bo'lganmi?"}
    C1 -- "yo'q" --> N["ko'rinmaydi"]
    C1 -- "ha" --> M["xmax tomoni"]
    X2 -- "yo'q" --> N
    X2 -- "ha" --> M
    M --> Y1{"xmax bormi va lock-only emasmi?"}
    Y1 -- "yo'q" --> V["ko'rinadi"]
    Y1 -- "ha" --> Y2{"o'chiruvchi hisobga olinadimi?"}
    Y2 -- "ha: commit va snapshot uchun tugagan yoki o'z buyrug'im" --> N
    Y2 -- "yo'q: ishlayapti, rollback yoki keyingi buyruq" --> V
```

Natija jadvali (boshqa tranzaksiyalar uchun):

| xmin tomoni | xmax tomoni | Tuple |
|---|---|---|
| tugamagan yoki rollback | har qanday | ko'rinmaydi |
| tugagan va commit | yo'q | ko'rinadi |
| tugagan va commit | lock-only | ko'rinadi |
| tugagan va commit | tugamagan | ko'rinadi (o'chirish hali yo'q) |
| tugagan va commit | rollback | ko'rinadi |
| tugagan va commit | tugagan va commit | ko'rinmaydi |

Ikki katta xulosa bor. Birinchisi: rollback hech narsani tozalamaydi. Aborted tranzaksiyaning tuple'lari xmin'i bilan ham, xmax'i bilan ham sahifada qoladi va ko'rinish qoidasi ularni shunchaki hisobga olmaydi. Rollback shuning uchun tez, iflos qoldiq esa keyinroq VACUUM'ga qoladi. Ikkinchisi: tuple "o'chirilgan" holati bitta bit emas, `xmax` ning snapshot bilan munosabati. Bir tuple bir sessiyaga ko'rinadi, boshqasiga yo'q, ikkalasi ham to'g'ri.

## Chuqurroq: HeapTupleSatisfiesMVCC va unga yondosh funksiyalar

### O'z tranzaksiyasi: cmin, cmax va curcid

Agar `xmin` joriy tranzaksiyaniki bo'lsa, xid bo'yicha snapshot yetmaydi: hammasi bir xid, ammo bir buyruq yaratganini keyingi buyruq ko'rishi kerak, bir buyruqning o'zi esa o'zi yaratganini ko'rmasligi kerak (aks holda `INSERT INTO q SELECT ... FROM q` cheksiz aylanardi). Buning uchun tranzaksiyadagi har buyruq tartib raqami (command id) oladi, snapshot esa o'zi olingan paytdagi raqamni `curcid` sifatida eslab qoladi. Tuple'da `cmin` (uni yaratgan buyruq) va `cmax` (o'chirgan yoki bloklagan buyruq) saqlanadi. Qoida:

- `cmin >= curcid` bo'lsa tuple "scan boshlangandan keyin yaratilgan" va ko'rinmaydi;
- o'chirgan `xmax` joriy tranzaksiyaniki bo'lsa, `cmax >= curcid` bo'lganda "scan'dan keyin o'chirilgan", tuple hali ko'rinadi; `cmax < curcid` bo'lsa o'chirish allaqachon ko'rinadi, tuple yo'q.

Shu qoida kursor misolini ham tushuntiradi: `DECLARE c CURSOR` snapshot'ini kursor ochilgan command id bilan oladi, undan keyingi `UPDATE` ning yangi versiyasi `cmin >= curcid` va kursorga ko'rinmaydi, eskisi esa ko'rinadi. Laboratoriyada ko'rasiz.

### Combo CID

`cmin` va `cmax` sarlavhada alohida emas, bitta `t_cid` maydonini bo'lishadi, chunki ko'p tuple'lar uchun faqat bittasi kerak: oddiy qatorda faqat `cmin`, boshqa tranzaksiya o'chirgan qatorda esa `cmin` unutiladi (uni faqat yaratuvchi tranzaksiyaning o'zi ishlatadi) va `cmax` yoziladi. Faqat bitta holatda ikkalasi ham kerak: o'sha tranzaksiya o'zi yaratgan qatorni o'zi o'chirsa yoki yangilasa. Shunda `t_cid` ga combo command id yoziladi va `HEAP_COMBOCID` bayrog'i qo'yiladi. Combo id backend ichidagi massivda (cmin, cmax) juftligiga ishora qiladi, massiv tranzaksiya oxirida o'chadi. Manba sharhidagi eng yomon holat hisobi: har buyruq oldingi har buyruq yaratgan tuple'ni o'chirsa, N buyruq uchun N(N+1)/2 ta combo id kerak; 32 bitda bu 92682 buyruqqa yetadi. Amalda xotira avval tugaydi.

### Lock-only xmax

`SELECT ... FOR UPDATE` (va `FOR SHARE`, `FOR NO KEY UPDATE`, `FOR KEY SHARE`) tuple'ni o'zgartirmaydi, faqat uning `xmax` maydoniga bloklovchi xid'ni yozadi va `t_infomask` ga bloklash turini bildiruvchi bit'lar qo'yadi. `HEAP_XMAX_LOCK_ONLY` bu xmax'ning o'chiruvchi emasligini bildiradi. Ko'rinish kodi xmax tomonini baholashdan oldin shuni tekshiradi: lock-only bo'lsa, tuple ko'rinadi, o'qish hech narsa kutmaydi. Faqat yozuvchi (UPDATE, DELETE, boshqa lock) xmax'dagi tranzaksiya tugashini kutadi: 22-darsda ko'ramiz. Bir tuple'ni bir nechta tranzaksiya bloklasa, xmax o'rniga MultiXact turadi (`HEAP_XMAX_IS_MULTI`): bu alohida mavzu.

### HOT zanjir va indekslar

`UPDATE` yangi tuple versiyasini yaratadi va eskisining `t_ctid` ini yangisiga yo'naltiradi: yangilanishlar zanjiri hosil bo'ladi, oxirgi versiyaning `t_ctid` i o'ziga qaraydi. Agar yangi versiya o'sha sahifaga sig'sa va indekslangan ustun o'zgarmasa, bu HOT yangilanish: eski tuple'da `HEAP_HOT_UPDATED`, yangisida `HEAP_ONLY_TUPLE` bayrog'i turadi va indeksga yangi yozuv qo'shilmaydi (indeks eski tuple'ga ishora qiladi, zanjir bo'ylab yangisiga boriladi). Indeks yozuvida esa ko'rinish ma'lumoti umuman yo'q: unda faqat kalit va TID. Shu sababli indeks orqali topilgan har TID uchun heap sahifasidagi tuple sarlavhasi tekshiriladi. Istisno: index-only scan, u visibility map'ga tayanadi va "sahifadagi hamma tuple hamma uchun ko'rinadi" belgilangan sahifalarda heap'ga bormaydi (VACUUM bobida).

### Boshqa ko'rinish funksiyalari

`HeapTupleSatisfiesMVCC` eng ko'p chaqiriladigani, lekin yagonasi emas. `HeapTupleSatisfiesVisibility` snapshot turiga qarab mos funksiyani tanlaydi:

| Snapshot turi | Funksiya | Nimaga |
|---|---|---|
| MVCC (oddiy) | HeapTupleSatisfiesMVCC | oddiy SELECT, UPDATE ichidagi qidiruv |
| Self | HeapTupleSatisfiesSelf | joriy tranzaksiyaning barcha o'zgarishi (buyruq tartibisiz) |
| Any | HeapTupleSatisfiesAny | hamma tuple, hatto o'chirilganlar ham: indeks qurish kabi joylar |
| Toast | HeapTupleSatisfiesToast | TOAST jadvallari |
| Dirty | HeapTupleSatisfiesDirty | boshqa tranzaksiyaning tugamagan o'zgarishini ham ko'radi: unique cheklovni tekshirish |
| NonVacuumable | HeapTupleSatisfiesNonVacuumable | VACUUM o'chira olmaydigan hamma tuple (planner'ning min/max chegarasini baholashi) |
| HistoricMVCC | HeapTupleSatisfiesHistoricMVCC | logical decoding: o'tmishdagi katalog holati |

Ularning yonida ikki alohida funksiya bor: `HeapTupleSatisfiesUpdate` snapshot olmaydi, `curcid` oladi va ko'rinish o'rniga `TM_Result` qaytaradi (TM_Ok, TM_SelfModified, TM_Updated, TM_Deleted, TM_BeingModified). U UPDATE, DELETE va qator bloklashda ishlatiladi va 22-darsning markazida turadi. `HeapTupleSatisfiesVacuum` esa snapshot'siz `OldestXmin` bilan javob beradi: tuple hech bir ishlayotgan tranzaksiya uchun ko'rinmaydigan bo'lsagina dead (VACUUM bobida). REL_19 da yana `HeapTupleSatisfiesMVCCBatch` bor: bir sahifaning tuple'larini bitta chaqiruvda tekshiradi va hint bit'larni birgalikda yozadi, natija esa oddiy `HeapTupleSatisfiesMVCC` bilan bir xil. Manbada hali eski (9.0 dan oldingi) `HEAP_MOVED` bit'lari uchun kod ham qolgan: yangi klasterlarda uchramaydi va biz uni o'tkazib yuboramiz.

## Misol: sahifadagi tuple'larni ko'rish

Laboratoriya `pageinspect` bilan sahifadagi tuple'larni ko'rsatadi. Xid'lar bazaga bog'liq bo'lgani uchun `rel()` funksiyasi ularni "birinchi INSERT'dan beri" nisbiy raqamga aylantiradi: 1 shu blokning birinchi yozuvchi tranzaksiyasi. `v` view'si `t_xmin`, `t_xmax`, `t_cid` ni (`t_field3` nomi bilan), `t_ctid` ning satr raqamini va `t_infomask` bayroqlarini ko'rsatadi. Har blok o'z bo'sh bazasida ishlaydi, shuning uchun ikkalasi bir xil tayyorgarlikdan boshlanadi.

```pg run
create extension pageinspect;
create table acc (id int primary key, bal int) with (autovacuum_enabled = off);
create table base (b bigint);
create function rel(x xid) returns bigint language sql as $$
  select case when x::text::bigint = 0 then 0 else x::text::bigint - (select b from base) end
$$;
create view v as
select h.lp, rel(h.t_xmin) as xmin_, rel(h.t_xmax) as xmax_, h.t_field3 as cid,
       (h.t_ctid::text::point)[1]::int as next_lp,
       (select string_agg(replace(replace(replace(x, 'HEAP_', ''), 'XMIN_', 'XMIN '), 'XMAX_', 'XMAX '), ' ' order by x)
        from unnest(f.raw_flags) x where x <> 'HEAP_HASNULL') as flags
from heap_page_items(get_raw_page('acc', 0)) h,
     lateral heap_tuple_infomask_flags(h.t_infomask, h.t_infomask2) f
where h.t_xmin is not null;
insert into base select pg_current_xact_id()::text::bigint;
insert into acc values (1, 100);
select * from v;
update acc set bal = 90 where id = 1;
select * from v;
select * from acc;
select * from v;
begin;
delete from acc where id = 1;
rollback;
select * from v;
select * from acc;
select * from v;
```

```text
 lp | xmin_ | xmax_ | cid | next_lp | flags
----+-------+-------+-----+---------+--------------
 1  | 1     | 0     | 0   | 1       | XMAX INVALID
(1 row)

 lp | xmin_ | xmax_ | cid | next_lp | flags
----+-------+-------+-----+---------+---------------------------------
 1  | 1     | 2     | 0   | 2       | HOT_UPDATED XMIN COMMITTED
 2  | 2     | 0     | 0   | 2       | ONLY_TUPLE UPDATED XMAX INVALID
(2 rows)

 id | bal
----+-----
 1  | 90
(1 row)

 lp | xmin_ | xmax_ | cid | next_lp | flags
----+-------+-------+-----+---------+------------------------------------------------
 1  | 1     | 2     | 0   | 2       | HOT_UPDATED XMAX COMMITTED XMIN COMMITTED
 2  | 2     | 0     | 0   | 2       | ONLY_TUPLE UPDATED XMAX INVALID XMIN COMMITTED
(2 rows)

 lp | xmin_ | xmax_ | cid | next_lp | flags
----+-------+-------+-----+---------+------------------------------------------------
 1  | 1     | 2     | 0   | 2       | HOT_UPDATED XMAX COMMITTED XMIN COMMITTED
 2  | 2     | 3     | 0   | 2       | KEYS_UPDATED ONLY_TUPLE UPDATED XMIN COMMITTED
(2 rows)

 id | bal
----+-----
 1  | 90
(1 row)

 lp | xmin_ | xmax_ | cid | next_lp | flags
----+-------+-------+-----+---------+-------------------------------------------------------------
 1  | 1     | 2     | 0   | 2       | HOT_UPDATED XMAX COMMITTED XMIN COMMITTED
 2  | 2     | 3     | 0   | 2       | KEYS_UPDATED ONLY_TUPLE UPDATED XMAX INVALID XMIN COMMITTED
(2 rows)
```

Birinchi `v`: bitta tuple, `xmin_` 1, `xmax_` 0 va `XMAX INVALID` bayrog'i (xmax yo'q ekanini bildiradi). `XMIN COMMITTED` hint'i hali yo'q: hech kim uni o'qimagan. `UPDATE` dan keyin ikki tuple. Birinchisining `xmax_` i 2 ga o'zgardi, `next_lp` 2 ga ishora qiladi va `HOT_UPDATED` bayrog'i turibdi, `XMIN COMMITTED` ham paydo bo'ldi: `UPDATE` qatorni qidirganda eski tuple'ni o'qidi va uning hint'ini qo'ydi. Ikkinchi tuple yangi versiya: `ONLY_TUPLE` va `UPDATED` bayroqlari, `xmax_` 0 va `next_lp` o'ziga qaraydi, ya'ni zanjirning oxiri. Uni hali hech kim o'qimagan, shuning uchun `XMIN COMMITTED` yo'q. Oddiy `SELECT` dan keyin ikkala tuple ham to'ladi: birinchisiga `XMAX COMMITTED` (o'chiruvchi 2 commit bo'lgan), ikkinchisiga `XMIN COMMITTED`.

Blokning ikkinchi yarmi rollback qilingan o'chirishni ko'rsatadi. `DELETE` yangi tuple'ning `xmax_` ini 3 ga o'rnatdi va `XMAX INVALID` ni olib tashladi, `KEYS_UPDATED` bayrog'ini qo'ydi. `ROLLBACK` dan keyingi `v` da xmax hamon 3, `XMAX INVALID` esa yo'q: ROLLBACK sahifaga tegmadi. `SELECT * FROM acc` qatorni oddiy qaytardi (qator 90 bilan ko'rinadi) va shundan keyingi `v` da `XMAX INVALID` yana paydo bo'ldi: o'quvchi xmax 3 ni pg_xact'da tekshirdi (commit bo'lmagan) va natijani tuple'ga yozdi. Raqam qolgan, ammo bayroq uni "yo'q" qilgan. Bu 18-darsdagi hint bit mexanizmining xmax tomoni.

```pg run
create extension pageinspect;
create table acc (id int primary key, bal int) with (autovacuum_enabled = off);
create table base (b bigint);
create function rel(x xid) returns bigint language sql as $$
  select case when x::text::bigint = 0 then 0 else x::text::bigint - (select b from base) end
$$;
create view v as
select h.lp, rel(h.t_xmin) as xmin_, rel(h.t_xmax) as xmax_, h.t_field3 as cid,
       (h.t_ctid::text::point)[1]::int as next_lp,
       (select string_agg(replace(replace(replace(x, 'HEAP_', ''), 'XMIN_', 'XMIN '), 'XMAX_', 'XMAX '), ' ' order by x)
        from unnest(f.raw_flags) x where x <> 'HEAP_HASNULL') as flags
from heap_page_items(get_raw_page('acc', 0)) h,
     lateral heap_tuple_infomask_flags(h.t_infomask, h.t_infomask2) f
where h.t_xmin is not null;
insert into base select pg_current_xact_id()::text::bigint;
insert into acc values (1, 100);
begin;
update acc set bal = 80 where id = 1;
update acc set bal = 70 where id = 1;
select pg_current_xact_id()::text::bigint - (select b from base) as my_xid;
commit;
select * from v;
begin;
select * from acc where id = 1 for update;
select * from v where lp = 3;
rollback;
begin;
declare c cursor for select * from acc;
update acc set bal = 1 where id = 1;
fetch all from c;
select * from acc;
commit;
```

```text
 my_xid
--------
 2
(1 row)

 lp | xmin_ | xmax_ | cid | next_lp | flags
----+-------+-------+-----+---------+-----------------------------------------
 1  | 1     | 2     | 0   | 2       | HOT_UPDATED XMIN COMMITTED
 2  | 2     | 2     | 0   | 3       | COMBOCID HOT_UPDATED ONLY_TUPLE UPDATED
 3  | 2     | 0     | 1   | 3       | ONLY_TUPLE UPDATED XMAX INVALID
(3 rows)

 id | bal
----+-----
 1  | 70
(1 row)

 lp | xmin_ | xmax_ | cid | next_lp | flags
----+-------+-------+-----+---------+------------------------------------------------------------------------------
 3  | 2     | 3     | 1   | 3       | KEYS_UPDATED ONLY_TUPLE UPDATED XMAX EXCL_LOCK XMAX LOCK_ONLY XMIN COMMITTED
(1 row)

 id | bal
----+-----
 1  | 70
(1 row)

 id | bal
----+-----
 1  | 1
(1 row)
```

Ikkinchi blokda birinchi tranzaksiya (xid 2) bitta qatorni ikki marta yangiladi. Uch tuple chiqdi. Ikkinchisi muhim: uning `xmin_` va `xmax_` ikkalasi ham 2, chunki tranzaksiya uni birinchi `UPDATE` bilan yaratdi va ikkinchi `UPDATE` bilan o'zi o'chirdi. Shu sababli unda `COMBOCID` bayrog'i bor va `cid` ustunidagi 0 haqiqiy command id emas, combo id: backend ichidagi massivning birinchi elementi, u (cmin 0, cmax 1) juftligiga ishora qiladi. Uchinchi tuple'da, ya'ni tranzaksiyaning oxirgi versiyasida, oddiy `cid` 1 turibdi: bu tranzaksiyaning ikkinchi buyrug'i (command id 0 dan boshlanadi).

Keyingi `FOR UPDATE` tranzaksiyasi (xid 3) oxirgi tuple'ga `xmax_` 3 yozdi va bayroqlarda `XMAX EXCL_LOCK` bilan `XMAX LOCK_ONLY` turibdi: bu o'chirish emas, bloklash. Shu sababli tuple ko'rinishda qoladi, `acc` ni boshqa sessiya ham o'qiy oladi. `KEYS_UPDATED` bayrog'i `FOR UPDATE` kalitni ham o'zgartira oladigan eng kuchli bloklash darajasi ekanini bildiradi. Oxirgi tranzaksiyada kursor ochildi, keyin `UPDATE bal = 1` bajarildi va `FETCH` hamon eski qiymat 70 ni qaytardi, oddiy `SELECT` esa yangisini (1) ko'rsatdi. Bu aynan `cmin >= curcid` qoidasi: kursor snapshot'i `UPDATE` dan oldingi command id bilan olingan.

### Mashq: tuple ko'rinishini SQL bilan yozish

Starter `committed_before` funksiyasi faqat `xact_log` ga qaraydi. Natijada snapshot olingandan keyin commit bo'lgan 102, 105 va 108 "tugagan" deb hisoblanadi va ba'zi qatorlar noto'g'ri hal qilinadi (5, 8, 9 va 4 ning natijasi teskari).

```pg run
create table snap as select '102:110:102,105,108'::pg_snapshot as s;
create table xact_log (xid xid8 primary key, committed boolean not null);
insert into xact_log
select x::text::xid8, x not in (99, 103, 107)
from generate_series(95, 112) as x;

create table versions (id int primary key, created_by xid8 not null, deleted_by xid8);
insert into versions values
  (1, '96', null), (2, '96', '98'), (3, '96', '99'), (4, '96', '105'),
  (5, '102', null), (6, '103', null), (7, '104', null), (8, '104', '111'),
  (9, '111', null), (10, '100', '107'), (11, '99', null), (12, '101', '109');

create function committed_before(x xid8) returns boolean language sql stable as $$
  select l.committed from xact_log l where l.xid = x
$$;

create view visible_versions as
select v.id
from versions v
where committed_before(v.created_by)
  and (v.deleted_by is null or not committed_before(v.deleted_by));

select array_agg(id order by id) as visible_ids from visible_versions;
```

```pg test
select 'view faqat id ustunini qaytaradi va 12 dan kam qator' as test,
       (select count(*) from visible_versions) < 12 as ok;
select 'yaratuvchi 102 xip da: 5-qator ko''rinmaydi' as test,
       not exists (select 1 from visible_versions where id = 5) as ok;
select 'o''chiruvchi 105 xip da: 4-qator ko''rinadi' as test,
       exists (select 1 from visible_versions where id = 4) as ok;
select 'yaratuvchi 111 xmax dan keyin: 9-qator ko''rinmaydi' as test,
       not exists (select 1 from visible_versions where id = 9) as ok;
select 'o''chiruvchi 111 xmax dan keyin: 8-qator ko''rinadi' as test,
       exists (select 1 from visible_versions where id = 8) as ok;
select 'rollback qilingan o''chiruvchilar: 3 va 10 ko''rinadi' as test,
       (select count(*) from visible_versions where id in (3, 10)) = 2 as ok;
select 'ko''rinadigan qatorlar aynan 1, 3, 4, 7, 8, 10' as test,
       (select array_agg(id order by id) from visible_versions) = array[1, 3, 4, 7, 8, 10] as ok;
```

## Qachon qo'llamaslik kerak

- **"Qator o'chirildi" deb xmax'ga qarab xulosa chiqarmang.** Nolga teng bo'lmagan xmax o'chirilgan, rollback qilingan, bloklangan yoki MultiXact bo'lishi mumkin. `pageinspect` bilan ishlaganda `t_infomask` bayroqlarini ham o'qing (`heap_tuple_infomask_flags`).
- **Hint bit'larga ishonib "tranzaksiya commit bo'ldi" demang.** Hint yo'q bo'lsa ham tranzaksiya commit bo'lgan bo'lishi mumkin: hint faqat kesh. Haqiqat pg_xact'da va (kerak bo'lsa) snapshot'da.
- **Ko'rinishni o'zingiz hal qilmang.** `xmin`/`xmax` ustunlarini ilova mantig'ida ("xmin < X bo'lsa ko'rinadi") ishlatish noto'g'ri: xid'lar aylanib o'tadi, ko'rinish esa snapshot'ga bog'liq. Kerak bo'lsa `pg_visible_in_snapshot` va `xid8` ishlating, `pg_xact_status` bilan natijani tekshiring.
- **Lock-only xmax'ni o'chirish deb tushunmang.** Ayniqsa monitoring so'rovlarida: `xmax <> 0` ni "o'lik tuple" deb sanamang.

## Production'da

- Tuple'ning ichki holatini faqat diagnostika uchun ko'ring: `pageinspect` (`heap_page_items`, `heap_tuple_infomask_flags`) superuser huquqini talab qiladi va ishlab turgan jadvalda ehtiyotkorlik bilan ishlatiladi.
- Ko'p `UPDATE` bo'ladigan jadvalda eski versiyalar sahifada to'planadi. HOT yangilanishlarni oshirish uchun `fillfactor` ni kamaytirish va keraksiz indekslarni olib tashlash sahifada joy va "indeks ustuni o'zgarmaydi" sharti ehtimolini oshiradi (jadval va indeks bobida).
- Uzoq tranzaksiya ko'rinish qoidasiga ko'ra VACUUM'ga eski versiyalarni o'chirishga ruxsat bermaydi: `HeapTupleSatisfiesVacuum` ularni `RECENTLY_DEAD` hisoblaydi. `pg_stat_activity.backend_xmin` ni kuzating (19-dars).
- `SELECT ... FOR UPDATE` tuple'ga yozadi (xmax), sahifani iflos qiladi va WAL yozadi. Faqat o'qish uchun bu kerak emas: oddiy `SELECT` yetarli.
- Katta jadvalga birinchi `SELECT` hint bit'larni yozadi va sahifalarni iflos qiladi (18-dars). Ommaviy yuklashdan keyin `VACUUM` bilan buni oldindan bajarib qo'yish mumkin.

## Xulosa

- Tuple ko'rinishi ikki savol: yaratuvchi (`xmin`) hisobga olinadimi va o'chiruvchi (`xmax`) hisobga olinmaydimi. Har bir savol ikki bosqichli: avval snapshot, keyin pg_xact (yoki uning keshi, hint bit).
- Rollback qilingan tranzaksiyaning tuple'lari sahifada qoladi: yaratuvchisi aborted bo'lsa ko'rinmaydi, o'chiruvchisi aborted bo'lsa ko'rinadi. Tozalashni VACUUM qiladi, o'quvchi esa natijani hint bit sifatida yozib qo'yadi.
- O'z tranzaksiyasi tuple'lari uchun xid yetmaydi: `cmin`/`cmax` va snapshot'dagi `curcid` buyruqlarni ajratadi. Shu sababli bir buyruq o'z natijasini, kursor esa keyingi `UPDATE` ni ko'rmaydi. Ikkalasi kerak bo'lsa combo CID (HEAP_COMBOCID).
- `HEAP_XMAX_LOCK_ONLY` xmax'ni o'chirish emas, bloklash deb belgilaydi: o'qish uni ko'radi va kutmaydi, yozuvchi esa kutadi.
- Indeks yozuvida ko'rinish ma'lumoti yo'q: har TID heap'da tekshiriladi. HOT zanjir `t_ctid` orqali yangi versiyaga olib boradi.
- Boshqa ko'rinish funksiyalari boshqa savollarga javob beradi: Update (TM_Result, 22-dars), Dirty (unique tekshiruv), Vacuum (OldestXmin bo'yicha dead), HistoricMVCC (logical decoding).
