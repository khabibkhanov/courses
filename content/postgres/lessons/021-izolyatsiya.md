---
n: 21
slug: izolyatsiya
title: "Izolyatsiya darajalari va anomaliyalar: dirty read'dan write skew'gacha"
summary: "SQL standarti izolyatsiya darajalarini anomaliyalar (dirty read, nonrepeatable read, phantom) orqali belgilaydi, Berenson maqolasi esa bu ta'rif yetarli emasligini ko'rsatadi: lost update, read skew va write skew ham bor. PostgreSQL'da uchta haqiqiy daraja bor (Read Uncommitted Read Committed kabi ishlaydi). Har anomaliya ikki sessiya jadvalida ko'rsatiladi, daraja bo'yicha matritsa, 40001 va 40P01 xatolari bilan qayta urinish qoidasi, SET TRANSACTION qoidalari va READ ONLY DEFERRABLE. Laboratoriyada sozlamalar va xatolar, mashqda retry funksiyasi."
duration: 65
sources:
  - id: pg-isolation
    note: "Concurrency Control bobi 'Transaction Isolation': standart anomaliyalari jadvali, PostgreSQL'da Read Uncommitted = Read Committed, Repeatable Read'da phantom yo'q, Repeatable Read 'could not serialize access due to concurrent update', 'Serialization Failure Handling' (40001, 40P01, 23505, butun tranzaksiyani qayta bajarish), READ ONLY DEFERRABLE"
  - id: berenson
    note: "ANSI SQL-92 izolyatsiya ta'rifi anomaliyalar bo'yicha yetarli emasligi, yangi hodisalar (lost update, read skew, write skew) va Snapshot Isolation ta'rifi; faqat maqolaning umumiy xulosasi, tafsilotlar darslik kitoblariga qayta tekshirilmagan"
  - id: ddia
    note: "Kitobning tranzaksiyalar bobi: weak isolation (read committed, snapshot isolation), lost update, write skew va phantom'larning oddiy misollari; bu darsdagi fakt va natijalar 19 hujjati va laboratoriya bilan qayta tekshirilgan"
quiz:
  - q: "Ilova bir tranzaksiyada SELECT bal (100), keyin kodda +10 hisoblab UPDATE bal = 110 qiladi. Shu vaqtda boshqa sessiya ham shu qatorni o'qib 110 yozib commit qildi. Read Committed'da nima bo'ladi?"
    options:
      - "Ikkinchi UPDATE yangi versiyani ko'rib, 10 ni qayta qo'shadi va bal 120 bo'ladi"
      - "Ikkinchi tranzaksiya 40001 xatosini oladi, chunki qator u o'qigandan keyin o'zgargan"
      - "Ikkalasi ham 110 yozadi: bitta qo'shilgan 10 yo'qoladi (lost update)"
      - "Ikkinchi UPDATE deadlock bilan tugaydi, chunki ikkalasi bir-birining qulfini kutadi"
    answer: 2
    explain: "EvalPlanQual faqat UPDATE ichidagi ifodalarni (bal = bal + 10) va WHERE shartini yangi versiya bo'yicha qayta baholaydi. Ilovada oldindan hisoblangan 110 literal sifatida keladi, shuning uchun u 110 ni yozadi. Yechim: UPDATE acc SET bal = bal + 10, yoki SELECT ... FOR UPDATE, yoki Repeatable Read va qayta urinish."
  - q: "PostgreSQL'da BEGIN ISOLATION LEVEL READ UNCOMMITTED bilan ochilgan tranzaksiyada boshqa sessiyaning commit qilinmagan o'zgarishi ko'rinadimi?"
    options:
      - "Yo'q: bu yerda u Read Committed kabi ishlaydi"
      - "Ha, lekin faqat SELECT'da, UPDATE esa commit'ni kutadi"
      - "Ha, agar boshqa sessiya ham Read Uncommitted'da bo'lsa"
      - "Ha, lekin faqat o'sha o'zgarish hali diskka yozilmagan bo'lsa"
    answer: 0
    explain: "Hujjat jadvalida 'Allowed, but not in PG' deyiladi va matn Read Uncommitted rejimi Read Committed kabi ishlashini aytadi: MVCC arxitekturasida tugamagan tranzaksiya tuple'lari hech qachon snapshot'ga kirmaydi. SHOW transaction_isolation hamon 'read uncommitted' ko'rsatadi, xatti-harakat esa Read Committed."
  - q: "Ikki shifokor bir vaqtda 'navbatchi kamida bittasi qolishi kerak' degan tekshiruvdan o'tdi (har biri 2 ni ko'rdi), keyin har biri o'zining qatorini 'navbatchi emas' qildi va ikkalasi commit bo'ldi. Bu qaysi anomaliya va u qaysi darajada yo'qoladi?"
    options:
      - "Lost update: ikkinchi yozuv birinchisini bosib ketadi, Repeatable Read uni yo'q qiladi"
      - "Write skew: turli qatorlar yozilib to'qnashuv bo'lmaydi, uni faqat Serializable yo'q qiladi"
      - "Phantom read: tekshiruv natijasi o'zgarib qoladi, uni Repeatable Read yo'q qiladi"
      - "Dirty read: har biri boshqasining commit qilinmagan qiymatini o'qiydi, Read Committed yo'q qiladi"
    answer: 1
    explain: "Ikki tranzaksiya bir-birining yozganini o'qimagan, turli qatorlarni yangilagan, shuning uchun qator darajasidagi to'qnashuv (concurrent update) yo'q va Repeatable Read ularni to'xtatmaydi. Natija hech bir ketma-ket tartibga mos kelmaydi. Faqat Serializable rw-bog'liqliklarni kuzatib bittasini 40001 bilan to'xtatadi (24-dars)."
  - q: "Repeatable Read tranzaksiyasi o'zi snapshot olgandan keyin boshqa sessiya commit qilgan qatorni UPDATE qilmoqchi. Nima bo'ladi?"
    options:
      - "UPDATE qatorning yangi versiyasini topadi, shartni qayta tekshiradi va davom etadi"
      - "UPDATE 0 qator o'zgartiradi va xato bermaydi, chunki eski versiya endi o'lik hisoblanadi"
      - "Tranzaksiya ikkinchi sessiyaning qulfini kutib qoladi, garchi u allaqachon commit qilgan bo'lsa ham"
      - "`could not serialize access due to concurrent update` (40001) xatosi chiqadi"
    answer: 3
    explain: "Repeatable Read faqat o'z snapshot'idagi versiyalarni o'zgartira oladi. Birinchi o'zgartiruvchi commit bo'lsa, ikkinchisi serialization failure oladi. Ikkinchi urinishda commit bo'lgan o'zgarish snapshot'ning bir qismi bo'ladi va to'qnashuv yo'qoladi. Birinchi o'zgartiruvchi rollback qilsa, kutgan tranzaksiya davom etadi."
  - q: "Qaysi xato kodlari uchun ilova butun tranzaksiyani avtomatik qayta bajarishi (retry) odatda to'g'ri hisoblanadi?"
    options:
      - "40001 shartsiz, 40P01 ham tavsiya etiladi; 23505 va 23P01 esa ehtiyotkorlik bilan"
      - "Hamma xatolar, shu jumladan sintaksis xatosi: qayta urinish zarar qilmaydi"
      - "Faqat 23505, chunki unique buzilishi vaqtinchalik va qayta urinishda yo'qoladi"
      - "Hech qaysi biri: PostgreSQL bunday tranzaksiyani o'zi avtomatik qayta bajaradi"
    answer: 0
    explain: "Hujjat: serialization_failure'ni shartsiz qayta urinish tavsiya etiladi, deadlock'ni ham, unique va exclusion buzilishlarini esa ehtiyot bilan. PostgreSQL avtomatik qayta bajarishni taklif qilmaydi, chunki to'g'riligini kafolatlab bo'lmaydi: qaysi SQL va qiymatlar tanlanishini hal qiladigan mantiq ham qayta bajarilishi kerak."
  - q: "SET TRANSACTION ISOLATION LEVEL SERIALIZABLE tranzaksiya ichida SELECT dan keyin chaqirildi. Natija?"
    options:
      - "Daraja shu paytdan boshlab o'zgaradi va keyingi so'rov yangi qoida bilan ishlaydi"
      - "Xato chiqadi: daraja birinchi so'rovdan oldin tanlanishi kerak"
      - "Daraja joriy tranzaksiyada emas, keyingi tranzaksiyadan boshlab o'zgaradi"
      - "Buyruq e'tiborsiz qoldiriladi va tranzaksiya eski darajada xatosiz davom etadi"
    answer: 1
    explain: "Daraja tranzaksiyaning birinchi so'rovidan oldin tanlanishi kerak, chunki snapshot (Repeatable Read va Serializable uchun) birinchi so'rovda olinadi. Shuning uchun BEGIN ISOLATION LEVEL ... yoki BEGIN dan keyingi birinchi buyruq sifatida SET TRANSACTION ISOLATION LEVEL ishlatiladi. Laboratoriyada bu xato ko'rsatilgan."
  - q: "SERIALIZABLE READ ONLY DEFERRABLE tranzaksiya haqida qaysi gap to'g'ri?"
    options:
      - "U hech qachon kutmaydi, chunki faqat o'qiydi va predicate lock'lar hech kimni bloklamaydi"
      - "U yozishga ruxsat beradi, lekin yozuvlar commit paytigacha kechiktirib (deferred) bajariladi"
      - "U xavfsiz snapshot olinguncha boshida bloklanadi, keyin o'qiganlari darhol ishonchli bo'ladi"
      - "U Repeatable Read bilan bir xil ishlaydi: DEFERRABLE faqat constraint tekshiruvini kechiktiradi"
    answer: 2
    explain: "Hujjat: DEFERRABLE tranzaksiya serialization anomaliyasiga tushmaydigan snapshot topilguncha bloklanadi, shundan keyin predikat qulflarsiz ishlaydi va hech qachon 40001 bilan to'xtamaydi. Uzoq hisobotlar va dump kabi yuklar uchun mos."
task:
  title: "Qayta urinish (retry) funksiyasi"
  prompt: |
    `flaky(kind)` funksiyasi chaqiruvlar ketma-ketligida birinchi ikki marta xato beradi, uchinchisida `'ok'` qaytaradi. Xato turi `kind` bilan beriladi: `serialization` (SQLSTATE 40001), `deadlock` (40P01) yoki `unique` (23505).

    `run_with_retry(kind, max_tries)` funksiyasi `flaky` ni chaqiradi va natijani matn qilib qaytaradi:

    - muvaffaqiyatda `ok`;
    - qayta urinishga loyiq xatoda (40001 va 40P01) yana urinadi, lekin `max_tries` martadan keyin `gave_up` qaytaradi;
    - boshqa xatoda (masalan 23505) qayta urinmaydi va `error:` va SQLSTATE qaytaradi (masalan `error:23505`).

    Boshlang'ich funksiya faqat 40001 ni qayta urinadi, 40P01 esa "boshqa xato" deb hisoblaydi. Uni hujjatdagi tavsiyaga muvofiq to'g'rilang.
  lang: sql
  starter: |
    create sequence tries;

    create function flaky(kind text) returns text language plpgsql as $$
    declare n bigint := nextval('tries');
    begin
      if n <= 2 then
        if kind = 'serialization' then
          raise exception 'could not serialize access' using errcode = '40001';
        elsif kind = 'deadlock' then
          raise exception 'deadlock detected' using errcode = '40P01';
        elsif kind = 'unique' then
          raise exception 'duplicate key' using errcode = '23505';
        end if;
      end if;
      return 'ok';
    end $$;

    create function run_with_retry(kind text, max_tries int) returns text
    language plpgsql as $$
    declare attempt int := 0;
    begin
      perform setval('tries', 1, false);
      loop
        attempt := attempt + 1;
        begin
          return flaky(kind);
        exception
          when serialization_failure then
            if attempt >= max_tries then
              return 'gave_up';
            end if;
          when others then
            return 'error:' || sqlstate;
        end;
      end loop;
    end $$;

    select run_with_retry('serialization', 5) as result;
  solution: |
    create sequence tries;

    create function flaky(kind text) returns text language plpgsql as $$
    declare n bigint := nextval('tries');
    begin
      if n <= 2 then
        if kind = 'serialization' then
          raise exception 'could not serialize access' using errcode = '40001';
        elsif kind = 'deadlock' then
          raise exception 'deadlock detected' using errcode = '40P01';
        elsif kind = 'unique' then
          raise exception 'duplicate key' using errcode = '23505';
        end if;
      end if;
      return 'ok';
    end $$;

    create function run_with_retry(kind text, max_tries int) returns text
    language plpgsql as $$
    declare attempt int := 0;
    begin
      perform setval('tries', 1, false);
      loop
        attempt := attempt + 1;
        begin
          return flaky(kind);
        exception
          when serialization_failure or deadlock_detected then
            if attempt >= max_tries then
              return 'gave_up';
            end if;
          when others then
            return 'error:' || sqlstate;
        end;
      end loop;
    end $$;

    select run_with_retry('serialization', 5) as result;
  solutionNotes: |
    - Hujjat (`Serialization Failure Handling`) 40001 ni shartsiz, 40P01 ni ham qayta urinishga loyiq deb ataydi. Ikkalasi ham vaqtinchalik: ikkinchi urinishda boshqa tranzaksiyalar tugagan bo'lishi mumkin. PL/pgSQL'da `when serialization_failure or deadlock_detected` ikki shartni bitta tarmoqqa birlashtiradi.
    - 23505 (`unique_violation`) esa qayta urinishga mos kelmasligi mumkin: ba'zan u haqiqiy ma'lumot xatosi (doimiy). Shuning uchun u `when others` ga tushadi va ilovaga qaytariladi. Qayta urinish chegarasi (`max_tries`) cheksiz tsiklning oldini oladi.
    - Haqiqiy ilovada qayta urinish tranzaksiyani to'liq (BEGIN dan COMMIT gacha) va uni belgilaydigan mantiqni birga takrorlaydi. Funksiya ichidagi `BEGIN ... EXCEPTION` bloki esa subtransaction: u faqat blok ichidagi o'zgarishlarni qaytaradi va butun tranzaksiya (Repeatable Read uchun snapshot) o'zgarmaydi. Shu sababli bu funksiya real tranzaksiya qayta urinishining soddalashtirilgan namunasi, shablon emas.
    - Qayta urinishlar orasida kutish (backoff, tasodifiy jitter) qo'shing, aks holda bir xil ikki tranzaksiya yana to'qnashadi.
  checklist:
    - "40001 va 40P01 qayta uriniladi, max_tries dan keyin gave_up"
    - "23505 qayta urinilmaydi va error:23505 qaytaradi"
    - "muvaffaqiyatda ok qaytadi"
    - "ikki shart bitta exception tarmog'ida yoziladi"
---

## Muammo

Do'kon ilovasi ikki joyda bir xil mantiqni ishlatadi: o'qib, kodda hisoblab, yozadi. Yuk oshganda ikki muammo birdan chiqadi. Balans ba'zan faqat bitta to'lovni hisobga oladi, ikkinchisi "yo'qolgan". Navbatchilik jadvalida esa har doim kamida bitta shifokor qolishi shart, tekshiruv har bir tranzaksiyada bor, baribir bir kuni jadval bo'sh qolgan. Kod har bir tranzaksiyada to'g'ri, xato tranzaksiyalar orasidagi o'zaro ta'sirda.

Bu o'zaro ta'sirlar nomlangan: dirty read, lost update, write skew. Ularga qarshi vosita izolyatsiya darajasi. Lekin "Serializable qo'ying, tamom" degan javob ham to'liq emas: qimmat, qayta urinishni talab qiladi va darajalarning o'zi har bazada boshqa ma'noga ega. Bu darsda anomaliyalar katalogi, PostgreSQL'ning uchta darajasi va qaysi daraja qaysi anomaliyani yopishi. Mexanizmlarning o'zi keyingi darslarda: Read Committed ichida (22), Repeatable Read (23), Serializable (24).

## Asosiy g'oya

SQL standarti izolyatsiya darajalarini anomaliyalar (hodisalar) orqali belgilaydi: daraja qanday xulq-atvorni taqiqlashi bilan. Uchta hodisa nomlangan:

- **dirty read**: tranzaksiya boshqa, hali commit bo'lmagan tranzaksiya yozganini o'qiydi;
- **nonrepeatable read**: tranzaksiya o'zi o'qigan qatorni qayta o'qiydi va u orada commit bo'lgan boshqa tranzaksiya tomonidan o'zgartirilganini ko'radi;
- **phantom read**: tranzaksiya shartga mos qatorlar to'plamini qayta oladi va u orada commit bo'lgan boshqa tranzaksiya tufayli o'zgarganini ko'radi.

To'rtinchisi serialization anomaly: bir guruh tranzaksiyalarning commit natijasi ularni birma-bir (ketma-ket) bajarishning hech bir tartibiga mos kelmaydi. Serializable daraja aynan shuni taqiqlaydi.

Ammo bu ro'yxat to'liq emas. Berenson va hammualliflarning 1995-yilgi "A Critique of ANSI SQL Isolation Levels" maqolasi ANSI ta'rifi bir nechta mashhur darajani to'g'ri tavsiflamasligini, hodisalarning o'zi esa noaniq yozilganini ko'rsatadi, yangi hodisalar kiritadi (lost update, read skew, write skew va boshqalar) va Snapshot Isolation darajasini aniqlaydi. PostgreSQL'ning Repeatable Read'i aynan snapshot isolation. Shuning uchun amalda standart jadvaliga emas, hodisalarning to'liqroq ro'yxatiga qarash kerak. Lost update, read skew va write skew standartda yo'q, lekin ular real xatolarning manbai.

| Daraja | dirty read | nonrepeatable read | phantom read | serialization anomaly |
|---|---|---|---|---|
| Read Uncommitted | PostgreSQL'da yo'q | mumkin | mumkin | mumkin |
| Read Committed | yo'q | mumkin | mumkin | mumkin |
| Repeatable Read | yo'q | yo'q | PostgreSQL'da yo'q | mumkin |
| Serializable | yo'q | yo'q | yo'q | yo'q |

Bu hujjatdagi jadval. Ikki muhim izoh: PostgreSQL'da to'rt darajadan faqat uchtasi amalda mavjud, chunki Read Uncommitted Read Committed kabi ishlaydi (MVCC'da tugamagan tuple'lar snapshot'ga umuman kirmaydi, shuning uchun "ko'proq ko'ra oladigan" daraja yo'q). Va Repeatable Read standartdan kuchliroq: u phantom'ni ham taqiqlaydi, chunki butun tranzaksiya bitta snapshot bilan ishlaydi (19-dars).

### Anomaliyalar ikki sessiyada

Quyidagi jadvallarda A va B ikki sessiya, vaqt yuqoridan pastga yo'naladi. Hammasi `acc(id, bal)` jadvalida, boshida `id = 1` uchun `bal = 100`.

**Dirty read**. Hech qaysi darajada bo'lmaydi:

| Vaqt | Sessiya A | Sessiya B |
|---|---|---|
| 1 | `BEGIN; UPDATE acc SET bal = 0 WHERE id = 1;` | |
| 2 | | `SELECT bal FROM acc WHERE id = 1;` natija 100 |
| 3 | `ROLLBACK;` | |

**Nonrepeatable read**. B Read Committed'da ikki marta o'qiydi:

| Vaqt | Sessiya A | Sessiya B (Read Committed) |
|---|---|---|
| 1 | | `BEGIN; SELECT bal FROM acc WHERE id = 1;` natija 100 |
| 2 | `UPDATE acc SET bal = 90 WHERE id = 1;` (autocommit) | |
| 3 | | `SELECT bal FROM acc WHERE id = 1;` natija 90, `COMMIT;` |

B'ni `REPEATABLE READ` qilsangiz, 3-qadamda ham 100 chiqadi: B'ning snapshot'i o'zgarmaydi. Phantom ham xuddi shunday: A orada shartga mos yangi qator `INSERT` qilsa, Read Committed'dagi B ikkinchi `count(*)` da 4 ni, Repeatable Read'dagi B esa 3 ni ko'radi.

**Read skew**. O'zaro bog'liq ikki qiymatni ketma-ket ikki so'rovda o'qish. Faraz qiling `x = 50` va `y = 50`, jami har doim 100:

| Vaqt | Sessiya A | Sessiya B (Read Committed) |
|---|---|---|
| 1 | | `BEGIN; SELECT bal FROM acc WHERE id = 1;` natija 50 (x) |
| 2 | `BEGIN; UPDATE acc SET bal = bal - 25 WHERE id = 1; UPDATE acc SET bal = bal + 25 WHERE id = 2; COMMIT;` | |
| 3 | | `SELECT bal FROM acc WHERE id = 2;` natija 75 (y), jami 125 |

Yagona so'rovda (`SELECT sum(bal)`) bu bo'lmaydi: bitta buyruq bitta snapshot. Repeatable Read'da B ikkala qiymatni 50 va 50 deb ko'radi.

**Lost update**. Ilova qiymatni o'qib, kodda o'zgartirib yozadi:

| Vaqt | Sessiya A | Sessiya B |
|---|---|---|
| 1 | `SELECT bal FROM acc WHERE id = 1;` 100 | `SELECT bal FROM acc WHERE id = 1;` 100 |
| 2 | `UPDATE acc SET bal = 110 WHERE id = 1; COMMIT;` | |
| 3 | | `UPDATE acc SET bal = 110 WHERE id = 1; COMMIT;` |

Read Committed'da natija 110: ikkala +10 dan bittasi yo'qoldi. Repeatable Read'da B 3-qadamda `could not serialize access due to concurrent update` xatosini oladi. Agar B yozuv `bal = bal + 10` ko'rinishida bo'lsa, Read Committed'da ham yo'qotish yo'q: B kutadi, A commit qilgach yangi qiymat (110) ustiga hisoblaydi va 120 yozadi. Bu 22-darsning markaziy mavzusi.

**Write skew**. Ikki tranzaksiya bir xil qatorlarni o'qiydi, keyin turli qatorlarni yozadi. `doctors(name, on_call)` jadvalida Alice va Bob ikkalasi `on_call = true`, qoida: kamida bittasi qolsin:

| Vaqt | Sessiya A | Sessiya B |
|---|---|---|
| 1 | `BEGIN; SELECT count(*) FROM doctors WHERE on_call;` natija 2 | `BEGIN; SELECT count(*) FROM doctors WHERE on_call;` natija 2 |
| 2 | `UPDATE doctors SET on_call = false WHERE name = 'alice';` | `UPDATE doctors SET on_call = false WHERE name = 'bob';` |
| 3 | `COMMIT;` | `COMMIT;` |

Natijada hech kim navbatchi emas. Tranzaksiyalar turli qatorlarni yozgani uchun to'qnashuv yo'q: Read Committed ham, Repeatable Read ham bunga yo'l qo'yadi. Faqat Serializable'da PostgreSQL ikki tranzaksiyaning o'qish-yozish bog'liqliklarida (rw-conflict) halqa topadi va bittasini `40001` bilan to'xtatadi (24-dars).

### PostgreSQL darajalari: nima bilan farqlanadi

Daraja snapshot qachon olinishini belgilaydi (19-dars): **Read Committed**da har buyruq boshida yangi snapshot, **Repeatable Read**da tranzaksiyaning birinchi buyrug'ida bitta snapshot, **Serializable** Repeatable Read ustiga predikat qulflarini va rw-bog'liqliklarni kuzatishni qo'shadi. Natijada anomaliyalar quyidagicha taqsimlanadi (PostgreSQL uchun):

| Anomaliya | Read Committed | Repeatable Read | Serializable |
|---|---|---|---|
| dirty read | yo'q | yo'q | yo'q |
| nonrepeatable read | bor | yo'q | yo'q |
| phantom read | bor | yo'q | yo'q |
| read skew (bir necha buyruq) | bor | yo'q | yo'q |
| lost update (ilovada hisoblangan) | bor | xato (40001) | xato (40001) |
| write skew | bor | bor | xato (40001) |

Read Committed lost update'ni to'liq yopmaydi: faqat UPDATE ichidagi ifodalar qayta baholanadi. Repeatable Read va Serializable anomaliyani "xato bilan to'xtatish" orqali yopadi, ya'ni ilova qayta urinishga tayyor bo'lishi shart.

## Chuqurroq: darajani tanlash, qayta urinish va DEFERRABLE

### Qanday o'rnatiladi

Daraja tranzaksiya uchun `BEGIN ISOLATION LEVEL REPEATABLE READ` yoki tranzaksiyaning birinchi buyrug'i sifatida `SET TRANSACTION ISOLATION LEVEL ...` bilan tanlanadi. Birinchi so'rovdan keyin o'zgartirib bo'lmaydi: server `SET TRANSACTION ISOLATION LEVEL must be called before any query` xatosini beradi (laboratoriyada ko'rasiz). Standart qiymat `default_transaction_isolation` sozlamasi: sessiya, rol yoki bazaga `ALTER ROLE ... SET` / `ALTER DATABASE ... SET` bilan berish mumkin, fabrika qiymati `read committed`. `READ ONLY` va `DEFERRABLE` ham xuddi shunday sozlanadi. Faqat o'qiydigan tranzaksiyada yozish `cannot execute INSERT in a read-only transaction` xatosini beradi.

### Qayta urinish: butun tranzaksiya

Repeatable Read va Serializable xatolari xato emas, ish tartibining bir qismi. Hujjat: bu darajalarda ilova serialization xatolari uchun tranzaksiyani qayta bajarishga tayyor bo'lishi kerak, va "serialization failure" har doim `40001` SQLSTATE bilan keladi (xabar matni holatga qarab farqlanadi). Qoidalar:

- `40001` (serialization_failure) shartsiz qayta uriniladi. `40P01` (deadlock_detected) ham tavsiya etiladi.
- `23505` (unique_violation) va `23P01` (exclusion_violation) ba'zan ham shu sinfga kiradi (masalan ilova yangi kalitni mavjudlarini o'qib tanlagan bo'lsa), lekin ular doimiy xato ham bo'lishi mumkin: ehtiyot bilan.
- Qayta urinish BEGIN dan boshlab butun tranzaksiyani va qaysi SQL va qiymatlar tanlanishini hal qiladigan mantiqni qamrab olishi kerak. PostgreSQL avtomatik qayta bajarishni taklif qilmaydi, chunki to'g'riligini kafolatlay olmaydi.
- Qayta urinish tugashiga kafolat yo'q: juda kuchli to'qnashuvda ko'p urinish kerak bo'ladi. Urinishlar sonini cheklang va orasida tasodifiy kechikish qo'ying.
- Tranzaksiya ichida o'qilgan ma'lumotni commit bo'lguncha tashqariga (foydalanuvchiga, boshqa servisga) bermang: Serializable'da u hali "to'g'ri" deb hisoblanmaydi.

### READ ONLY DEFERRABLE

`SERIALIZABLE READ ONLY DEFERRABLE` tranzaksiya "xavfsiz snapshot" topilguncha boshida bloklanadi, keyin predikat qulflarisiz ishlaydi va serialization xatosi bilan to'xtamaydi. Hujjat: Serializable tranzaksiyalar blok bo'ladigan, Repeatable Read esa bo'lmaydigan yagona holat shu. Uzoq hisobotlar va dump uchun mos: boshida kutadi, keyin hech narsaga xalaqit bermaydi va uning o'qiganlari darhol to'g'ri hisoblanadi.

## Misol: sozlamalar va xatolar

Laboratoriya darajalar bilan ishlash qoidalarini ko'rsatadi: fabrika standarti, Read Uncommitted nomi, so'rovdan keyin darajani o'zgartirib bo'lmasligi, read-only va deferrable.

```pg run
show default_transaction_isolation;
begin isolation level read uncommitted;
show transaction_isolation;
commit;
begin isolation level repeatable read;
select 1 as q;
set transaction isolation level serializable;
rollback;
create table t (id int);
begin read only;
insert into t values (1);
rollback;
begin;
set transaction isolation level serializable read only deferrable;
show transaction_isolation;
show transaction_read_only;
show transaction_deferrable;
commit;
```

```text
 default_transaction_isolation
-------------------------------
 read committed
(1 row)

 transaction_isolation
-----------------------
 read uncommitted
(1 row)

 q
---
 1
(1 row)

ERROR: SET TRANSACTION ISOLATION LEVEL must be called before any query

ERROR: cannot execute INSERT in a read-only transaction

 transaction_isolation
-----------------------
 serializable
(1 row)

 transaction_read_only
-----------------------
 on
(1 row)

 transaction_deferrable
------------------------
 on
(1 row)
```

Standart `read committed`. `read uncommitted` so'raldi va `SHOW` aynan shuni ko'rsatadi, lekin xatti-harakat Read Committed. `SET TRANSACTION ISOLATION LEVEL` birinchi `SELECT` dan keyin xato berdi (shu sababli tranzaksiya `ROLLBACK` bilan tugatildi). `READ ONLY` tranzaksiyada `INSERT` rad etildi. Oxirgi tranzaksiya uchta xususiyatni birga o'rnatdi: `serializable`, `read only`, `deferrable`.

Ikkinchi blok darajani rol uchun standart qilib belgilashni ko'rsatadi.

```pg run
alter role current_user set default_transaction_isolation = 'repeatable read';
select setconfig from pg_db_role_setting;
select name, setting, context
from pg_settings
where name like 'default_transaction%' or name = 'transaction_isolation'
order by name;
```

```text
 setconfig
---------------------------------------------------
 {"default_transaction_isolation=repeatable read"}
(1 row)

 name                           | setting        | context
--------------------------------+----------------+---------
 default_transaction_deferrable | off            | user
 default_transaction_isolation  | read committed | user
 default_transaction_read_only  | off            | user
 transaction_isolation          | read committed | user
(4 rows)
```

`pg_db_role_setting` da rol uchun sozlama saqlandi. Joriy sessiyaga u darhol ta'sir qilmaydi: `pg_settings` hamon `read committed` ko'rsatadi, chunki sozlama keyingi ulanishdan boshlab qo'llanadi. `context` ustuni `user`: oddiy foydalanuvchi uni o'zgartira oladi. Shuning uchun darajani butun ilova uchun o'zgartirish ulanish sozlamasi orqali qilinadi va ilovaning qayta urinish kodi bilan birga joriy etiladi, aks holda 40001 xatolari kutilmagan paydo bo'ladi.

### Mashq: qayta urinish funksiyasi

Starter funksiyasi 40001 ni qayta urinadi, lekin 40P01 (deadlock) ni "boshqa xato" deb darhol qaytaradi.

```pg run
create sequence tries;

create function flaky(kind text) returns text language plpgsql as $$
declare n bigint := nextval('tries');
begin
  if n <= 2 then
    if kind = 'serialization' then
      raise exception 'could not serialize access' using errcode = '40001';
    elsif kind = 'deadlock' then
      raise exception 'deadlock detected' using errcode = '40P01';
    elsif kind = 'unique' then
      raise exception 'duplicate key' using errcode = '23505';
    end if;
  end if;
  return 'ok';
end $$;

create function run_with_retry(kind text, max_tries int) returns text
language plpgsql as $$
declare attempt int := 0;
begin
  perform setval('tries', 1, false);
  loop
    attempt := attempt + 1;
    begin
      return flaky(kind);
    exception
      when serialization_failure then
        if attempt >= max_tries then
          return 'gave_up';
        end if;
      when others then
        return 'error:' || sqlstate;
    end;
  end loop;
end $$;

select run_with_retry('serialization', 5) as result;
```

```pg test
select 'serialization 5 urinishda ok' as test,
       run_with_retry('serialization', 5) = 'ok' as ok;
select 'serialization 2 urinishda gave_up' as test,
       run_with_retry('serialization', 2) = 'gave_up' as ok;
select 'deadlock 5 urinishda ok' as test,
       run_with_retry('deadlock', 5) = 'ok' as ok;
select 'deadlock 2 urinishda gave_up' as test,
       run_with_retry('deadlock', 2) = 'gave_up' as ok;
select 'unique qayta urinilmaydi' as test,
       run_with_retry('unique', 5) = 'error:23505' as ok;
```

## Qachon qo'llamaslik kerak

- **Hamma joyda Serializable qo'ymang.** U qimmat: predikat qulflari xotira va CPU talab qiladi va ilova qayta urinishga tayyor bo'lishi kerak. Hisobot va yozuvlar orasida to'qnashuv kam bo'lgan tizimda Read Committed va aniq qulflar (`FOR UPDATE`, `UNIQUE` cheklov) yetarli.
- **Serializable'ga "avtomatik himoya" deb tayanmang.** U faqat barcha tranzaksiyalar Serializable ishlasa kafolat beradi. Bir tranzaksiya Read Committed bo'lsa, hujjat kafolatini yo'qotasiz.
- **Qayta urinishsiz Repeatable Read va Serializable ishlatmang.** 40001 ni oddiy xato kabi foydalanuvchiga qaytarish xato dizayn.
- **Read Uncommitted'dan nimadir kutmang.** U Read Committed bilan bir xil. Boshqa bazalarga ko'chirishda bu farq ahamiyatli.
- **`SET TRANSACTION` ni so'rovdan keyin chaqirmang.** Daraja birinchi buyruqdan oldin tanlanadi.

## Production'da

- `default_transaction_isolation` ni bazaga yoki rolga qo'yishdan oldin ilovaning har bir tranzaksiyasi qayta urinishga tayyorligini tekshiring. ORM'lar ko'pincha transaction ichida qayta urinishni qo'llab-quvvatlamaydi: butun `BEGIN...COMMIT` blokini o'rab oladigan darajada yozing.
- Qayta urinish tsikliga yuqori chegara va tasodifiy kechikish (backoff va jitter) qo'ying, har urinishni jurnalga yozing: 40001 ning o'sishi yuk yoki dizayn muammosi belgisi.
- Monitoringda `pg_stat_database.xact_rollback`, `deadlocks` va log'dagi `40001`, `40P01` xabarlarini kuzating (`log_min_error_statement` va `deadlock_timeout` sozlamalari bilan).
- Uzoq hisobotlar uchun `BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY` yoki Serializable ishlatilsa `READ ONLY DEFERRABLE`. Snapshot uzoq turishi VACUUM'ni to'xtatishini unutmang (19- va 28-darslar).
- Lost update xavfi bo'lgan joyda eng arzon yechim ko'pincha ifodani UPDATE ichiga ko'chirish (`bal = bal + 10`) yoki `SELECT ... FOR UPDATE`. Bu Serializable'dan yengil va 22-darsda tushuntiriladi.

## Xulosa

- Standart anomaliyalari (dirty read, nonrepeatable read, phantom) to'liq emas: lost update, read skew va write skew ham real xatolar manbai. Berenson maqolasi shuni ko'rsatdi va Snapshot Isolation'ni aniqladi.
- PostgreSQL'da uchta haqiqiy daraja: Read Uncommitted Read Committed kabi ishlaydi, dirty read hech qaysi darajada yo'q. Repeatable Read phantom'ni ham taqiqlaydi, lekin write skew unda mumkin.
- Read Committed har buyruqqa yangi snapshot beradi: bir necha so'rovdan iborat mantiq nonrepeatable read, read skew va lost update'ga uchraydi. Yagona UPDATE ichidagi `bal = bal + 10` esa xavfsiz.
- Repeatable Read va Serializable anomaliyani xato bilan to'xtatadi (40001): butun tranzaksiyani va uning mantiqini qayta bajarish ilovaning vazifasi. 40P01 ham qayta uriniladi, 23505 esa ehtiyot bilan.
- Daraja birinchi so'rovdan oldin tanlanadi (`BEGIN ISOLATION LEVEL`, `SET TRANSACTION`, `default_transaction_isolation`). `SERIALIZABLE READ ONLY DEFERRABLE` boshida xavfsiz snapshot uchun kutadi va keyin 40001 olmaydi.
- Keyingi dars: Read Committed ichida UPDATE qanday qilib kutadi va yangi versiyada WHERE shartini qayta tekshiradi (EvalPlanQual).
