---
n: 23
slug: repeatable-read
title: "Repeatable Read: snapshot isolation va serialization failure"
summary: "Repeatable Read PostgreSQL'da snapshot isolation: snapshot tranzaksiyaning birinchi so'rovida olinadi va oxirigacha o'zgarmaydi, shuning uchun phantom ham ko'rinmaydi. Ammo tranzaksiya snapshot'dan keyin boshqa tranzaksiya commit qilgan qatorni o'zgartirmoqchi bo'lsa, 'could not serialize access due to concurrent update' (SQLSTATE 40001) xatosi chiqadi: birinchi yozuvchi yutadi. Write skew bu darajada baribir ro'y beradi. Retry qoidasi: butun tranzaksiyani qayta bajarish, 40001 va 40P01, 23505 ehtiyotkorlik bilan."
duration: 55
sources:
  - id: pg-isolation
    note: "Repeatable Read bo'limi: snapshot birinchi tranzaksiya-boshqaruvsiz buyruqning boshida olinadi; UPDATE, DELETE, SELECT FOR UPDATE va SELECT FOR SHARE ham snapshot bo'yicha qator qidiradi; birinchi o'zgartiruvchi commit qilsa 'could not serialize access due to concurrent update'; faqat yozuvchi tranzaksiyalar qayta urinishi kerak; bu daraja snapshot isolation texnikasi bilan amalga oshirilgan"
  - id: pg-serialization
    note: "Serialization Failure Handling bo'limi: 40001 (serialization_failure), 40P01 (deadlock_detected), ba'zan 23505 va 23P01; butun tranzaksiyani, qaror mantig'i bilan birga, qayta bajarish kerak; PostgreSQL avtomatik retry taklif qilmaydi"
  - id: berenson
    note: "Snapshot isolation darajasi ANSI SQL darajalaridan farq qilishi va write skew anomaliyasi bu maqolada rasmiylashtirilgan; hujjat to'liq tahlil uchun shu maqolaga yuboradi. Darsda faqat hujjat va kod bilan tasdiqlangan xulosalar ishlatilgan"
quiz:
  - q: "Tranzaksiya BEGIN ISOLATION LEVEL REPEATABLE READ bilan ochildi. Uning snapshot'i qachon olinadi va qachongacha amal qiladi?"
    options:
      - "BEGIN buyrug'i bajarilganda olinadi va COMMIT gacha amal qiladi"
      - "Tranzaksiyaning birinchi so'rovida (tranzaksiyani boshqarish buyruqlaridan tashqari birinchi SELECT, INSERT, UPDATE, DELETE yoki MERGE) olinadi va tranzaksiya oxirigacha o'zgarmaydi"
      - "Har bir buyruq oldidan yangi snapshot olinadi, shuning uchun Read Committed bilan farqi yo'q"
      - "COMMIT paytida olinadi: shunda tranzaksiya eng yangi holatni ko'radi"
    answer: 1
    explain: "Hujjatga ko'ra snapshot birinchi tranzaksiya-boshqaruvsiz buyruq boshida olinadi, shuning uchun BEGIN dan keyin so'rovsiz o'tgan vaqt snapshot'ga kirmaydi. Laboratoriyadagi SET TRANSACTION ISOLATION LEVEL xatosi ham shundan: birinchi so'rovdan keyin darajani o'zgartirib bo'lmaydi. Har buyruqqa yangi snapshot olish Read Committed xususiyati (22-darsda)."
  - q: "Ikkala tranzaksiya Repeatable Read'da. A qator 1 ni yangiladi (hali commit yo'q). B shu qatorni yangilamoqchi. Keyin A commit qiladi. B'da nima bo'ladi?"
    options:
      - "B A'ning qiymatini ko'rib, uni asos qilib yangilashni davom ettiradi (EvalPlanQual), xuddi Read Committed'dagidek"
      - "B kutmaydi: darhol 40001 xatosi chiqadi, chunki qator band"
      - "B A'ning o'zgarishini jimgina ustidan yozadi: lost update"
      - "B avval A tugashini kutadi; A commit qilgach B 'could not serialize access due to concurrent update' xatosi bilan tugaydi"
    answer: 3
    explain: "Birinchi o'zgartiruvchi hali ishlayotgan bo'lsa, ikkinchisi kutadi. Birinchisi rollback qilsa, ikkinchi davom etadi. Birinchisi commit qilsa, ikkinchining snapshot'i uni ko'rmaydi va qatorni o'zgartirish uchun 'yangi versiyani asos qilish' mumkin emas: xato. EvalPlanQual Read Committed'da ishlaydi, Repeatable Read'da emas. Darhol xato faqat kutish kerak bo'lmagan holat, ya'ni A allaqachon commit qilgan bo'lsa."
  - q: "Quyidagilardan qaysi biri Repeatable Read'da 40001 xatosi bilan tugashi mumkin?"
    options:
      - "O'z snapshot'idan keyin boshqa tranzaksiya commit qilgan qatorni UPDATE qiluvchi tranzaksiya"
      - "Faqat SELECT'lardan iborat READ ONLY tranzaksiya: uzoq ishlasa, snapshot eskirib qoladi"
      - "Boshqa jadvalga yangi qator INSERT qiluvchi tranzaksiya"
      - "Boshqa tranzaksiya o'qiyotgan qatorni SELECT qiluvchi tranzaksiya"
    answer: 0
    explain: "Hujjat: faqat o'qiydigan tranzaksiyalar Repeatable Read'da serialization conflict olmaydi. Xato snapshot'dan keyin commit qilingan, ya'ni tranzaksiya ko'rmaydigan versiyasi bor qatorni o'zgartirishga (yoki qulflashga) urinishda chiqadi. Boshqa jadvalga INSERT yoki oddiy SELECT bunga olib kelmaydi."
  - q: "Ikki shifokor Repeatable Read'da bir vaqtda tekshirdi: navbatchilar soni 2, demak o'zimni olib tashlasam bo'ladi. Har biri o'z qatorini on_call = false qildi, ikkalasi commit qildi, navbatchi qolmadi. Nega xato chiqmadi?"
    options:
      - "PostgreSQL'ning xatosi: Repeatable Read bunday holatda 40001 berishi kerak edi"
      - "Repeatable Read'da phantom bor: yangi qator paydo bo'lib, hisobni buzgan"
      - "Ular turli qatorlarni yangiladi, shuning uchun yozuv-yozuv to'qnashuvi yo'q; ikkalasi ham eski snapshot'ga tayanib qaror qildi. Bu write skew, Repeatable Read uni ushlamaydi"
      - "Chunki tranzaksiyalar READ ONLY emas edi"
    answer: 2
    explain: "Birinchi o'zgartiruvchi yutadi qoidasi faqat bir xil qatorni o'zgartirish bo'lganda ishlaydi. Bu yerda qatorlar har xil, o'qilgan ma'lumot (hisob) esa ikkala tranzaksiyada ham eski snapshot'dan. Bu snapshot isolation'ning klassik anomaliyasi. Phantom bu yerda sabab emas: Repeatable Read'da phantom ko'rinmaydi. Yechim: Serializable (24-dars) yoki umumiy qatorni FOR UPDATE bilan qulflash."
  - q: "Repeatable Read tranzaksiyada UPDATE 40001 bilan yiqildi. Dasturchi SAVEPOINT qo'ygan edi va ROLLBACK TO SAVEPOINT qilib, faqat o'sha UPDATE'ni qaytadan yuboradi. Nima bo'ladi?"
    options:
      - "Muvaffaqiyatli bo'ladi: savepoint'ga qaytish yangi snapshot oladi"
      - "Yana xuddi shu xato chiqadi: snapshot tranzaksiya bo'yicha bitta, savepoint uni yangilamaydi, shuning uchun qator hamon 'snapshot'dan keyin o'zgargan' bo'lib qoladi"
      - "Qator avtomatik qulflanadi va UPDATE kutadi"
      - "Tranzaksiya Read Committed'ga tushadi"
    answer: 1
    explain: "Snapshot butun tranzaksiya uchun bitta. ROLLBACK TO SAVEPOINT faqat savepoint'dan keyingi o'zgarishlarni bekor qiladi, snapshot qolaveradi, demak o'sha qator hamon ko'rinmaydigan versiyaga ega. Qayta urinish faqat tranzaksiyani boshidan boshlash orqali ishlaydi: yangi snapshot yangi versiyani ko'radi."
  - q: "Servis 40001 xatosini ushlab, faqat oxirgi INSERT'ni qayta yuboradi, oldingi SELECT natijalarini saqlab qoladi. Nima uchun bu noto'g'ri?"
    options:
      - "INSERT qayta yuborilmaydi, chunki unique indeks xato beradi"
      - "PostgreSQL xato qaytargan tranzaksiyani qayta ochish uchun maxsus buyruq (RETRY) beradi, undan foydalanish kerak"
      - "Xato 40001 bo'lsa retry umuman kerak emas, ilova foydalanuvchiga xato ko'rsatishi shart"
      - "Hujjat tavsiyasiga ko'ra butun tranzaksiya, qaror qabul qiluvchi mantiq bilan birga, boshidan bajarilishi kerak: eski o'qishlar eski snapshot'ga tegishli va endi yaroqsiz bo'lishi mumkin"
    answer: 3
    explain: "Xato tranzaksiya qarorlari eskirganini bildiradi: SELECT natijalari eski snapshot'dan. Shuning uchun qayta urinish SQL'ni, qiymat tanlovini va shartlarni ham boshidan bajarishi kerak. PostgreSQL avtomatik retry yoki RETRY buyrug'ini taklif qilmaydi, chunki to'g'riligini kafolatlay olmaydi."
  - q: "Hisobot job'i bir necha jadvaldan ketma-ket yig'adi va natijalar bir-biriga mos kelishi kerak. Faqat o'qiydi, hech narsa yozmaydi. Qaysi daraja mantiqli?"
    options:
      - "Repeatable Read (kerak bo'lsa READ ONLY bilan): hamma so'rov bitta snapshot'ni ko'radi va yozmagani uchun serialization failure olmaydi"
      - "Serializable, chunki faqat u izchil ko'rinish beradi"
      - "Read Committed: har so'rov eng yangi ma'lumotni ko'radi, bu eng to'g'ri"
      - "Daraja farq qilmaydi: bitta so'rovlar ketma-ketligi har doim izchil"
    answer: 0
    explain: "Bu Repeatable Read'ning asosiy foydali holati: bitta qotirilgan ko'rinish, yozuv yo'qligi uchun 40001 xavfi yo'q. Read Committed'da ikkinchi so'rov birinchisidan keyin commit bo'lgan o'zgarishlarni ham ko'rishi mumkin va yig'indilar mos kelmay qoladi. Serializable ham ishlaydi, lekin bu holatda ortiqcha."
task:
  title: "40001 uchun retry sikli"
  prompt: |
    Hisoblar jadvali va `do_transfer(p_attempt, p_from, p_to, p_amount)` funksiyasi tayyor. `do_transfer` Repeatable Read'dagi to'qnashuvni taqlid qiladi: `p_attempt` 3 dan kichik bo'lsa `serialization_failure` (SQLSTATE 40001) ko'taradi, 3 va undan katta bo'lsa pulni o'tkazadi.

    Starter'dagi `transfer(p_from, p_to, p_amount, p_max)` funksiyasi `do_transfer` ni bir marta chaqiradi, xato bo'lsa yiqiladi. Uni retry sikli bilan to'g'rilang:

    - har urinishda `do_transfer` ni urinish raqami bilan chaqiring;
    - faqat `serialization_failure` ni ushlang (`when others` yozmang);
    - urinishlar `p_max` ga yetsa, xatoni o'zgartirmasdan qaytaring (`raise`);
    - muvaffaqiyatli bo'lsa, nechanchi urinishda o'tganini qaytaring.

    Tekshiruv `transfer(1, 2, 30)` ni chaqiradi: u 3 qaytarishi, 1-hisob 70, 2-hisob 130 bo'lishi va jami balans 200 qolishi kerak.
  lang: sql
  starter: |
    create table acc (id int primary key, bal int not null);
    insert into acc values (1, 100), (2, 100);

    create function do_transfer(p_attempt int, p_from int, p_to int, p_amount int)
    returns void language plpgsql as $$
    begin
      if p_attempt < 3 then
        raise exception 'could not serialize access due to concurrent update'
          using errcode = '40001';
      end if;
      update acc set bal = bal - p_amount where id = p_from;
      update acc set bal = bal + p_amount where id = p_to;
    end $$;

    create function transfer(p_from int, p_to int, p_amount int, p_max int default 5)
    returns int language plpgsql as $$
    begin
      perform do_transfer(1, p_from, p_to, p_amount);
      return 1;
    end $$;
  solution: |
    create table acc (id int primary key, bal int not null);
    insert into acc values (1, 100), (2, 100);

    create function do_transfer(p_attempt int, p_from int, p_to int, p_amount int)
    returns void language plpgsql as $$
    begin
      if p_attempt < 3 then
        raise exception 'could not serialize access due to concurrent update'
          using errcode = '40001';
      end if;
      update acc set bal = bal - p_amount where id = p_from;
      update acc set bal = bal + p_amount where id = p_to;
    end $$;

    create function transfer(p_from int, p_to int, p_amount int, p_max int default 5)
    returns int language plpgsql as $$
    declare
      v_attempt int := 0;
    begin
      loop
        v_attempt := v_attempt + 1;
        begin
          perform do_transfer(v_attempt, p_from, p_to, p_amount);
          return v_attempt;
        exception when serialization_failure then
          if v_attempt >= p_max then
            raise;
          end if;
        end;
      end loop;
    end $$;
  solutionNotes: |
    - Retry sikli xatoni ushlagan `BEGIN ... EXCEPTION` bloki ichida bo'ladi. Blok ichida xato bo'lsa, shu blokning o'zgarishlari (ichki subtransaction) bekor qilinadi, shuning uchun muvaffaqiyatsiz urinish hech narsa qoldirmaydi. Bu mexanizm 25-darsda.
    - `when serialization_failure` faqat SQLSTATE 40001 ni ushlaydi. `when others` ni yozish xato: u mantiq xatosi, constraint buzilishi va uzilishni ham yutib, ularni abadiy takrorlatadi.
    - `raise` (argumentsiz) joriy xatoni o'zgartirmasdan qayta ko'taradi: chaqiruvchi asl SQLSTATE va matnni oladi.
    - Haqiqiy ilovada sikl funksiya ichida emas, tranzaksiyani boshqaruvchi kodda (masalan Node.js'da) yoziladi, chunki Repeatable Read tranzaksiyasi butunlay qayta ochilishi kerak. Bu yerda `do_transfer` urinish raqamini parametr sifatida oladi, shunda to'qnashuvni deterministik taqlid qilish mumkin.
    - Urinishlar orasida qisqa tasodifiy kutish (jitter) qo'shish bahsni kamaytiradi; bu mashqda kerak emas.
  checklist:
    - "transfer funksiyasi urinish sonini qaytaradi (3)"
    - "Faqat serialization_failure ushlanadi, when others yo'q"
    - "Limitga yetganda xato raise bilan o'zgartirilmay qaytariladi"
    - "Balans bir marta o'tkaziladi: 70 va 130, jami 200"
---

## Muammo

Hisob-kitob servisida yangi "hisobotlar" job'i Repeatable Read'da ishlaydi: u bir necha jadvaldan ketma-ket yig'adi va natijalar bir-biriga mos chiqadi. Keyin jamoa xuddi shu darajani to'lov servisiga ham yoqadi: "izolyatsiya qanchalik yuqori bo'lsa, shunchalik xavfsiz". Birinchi haftada loglarda `ERROR: could not serialize access due to concurrent update` paydo bo'ladi. ORM uni 500 xatosiga aylantirib, foydalanuvchiga qaytaradi. Ikkinchi haftada boshqa muammo: ikki navbatchi shifokor tizimdan bir vaqtda "o'zimni navbatchilikdan chiqaraman" tugmasini bosdi, har bir so'rov "kamida bitta navbatchi qolishi kerak" qoidasini tekshirdi va o'tdi. Navbatchi qolmadi, hech qanday xato yo'q.

Ikkala hodisa bitta mexanizmdan: PostgreSQL'ning Repeatable Read darajasi snapshot isolation. U SQL standartining talabidan kuchli (phantom'ni ham to'sadi), lekin Serializable emas. Bu darsda snapshot qachon olinishini, nega yozuvchi tranzaksiya xato olishini, nega write skew o'tib ketishini va 40001 xatosini qanday to'g'ri qayta urinishni o'rganasiz. Read Committed ichki ishi 22-darsda, Serializable esa 24-darsda.

## Asosiy g'oya

### Snapshot birinchi so'rovda olinadi va qotadi

Read Committed'da har bir buyruq o'z snapshot'ini oladi (snapshot nima ekani 19-darsda batafsil). Repeatable Read'da bitta snapshot butun tranzaksiya uchun: u birinchi tranzaksiya-boshqaruvsiz buyruqning boshida olinadi, ya'ni `BEGIN` da emas, birinchi `SELECT`, `INSERT`, `UPDATE`, `DELETE` yoki `MERGE` da. Shundan keyin tranzaksiya faqat shu snapshot paytigacha commit bo'lgan o'zgarishlarni, shuningdek o'zining oldingi buyruqlari yozganlarini ko'radi. Boshqa tranzaksiyalar keyin nima commit qilsa ham, ko'rinish o'zgarmaydi. Natija: bir tranzaksiya ichidagi ketma-ket `SELECT`'lar bir xil ma'lumot beradi, phantom ham paydo bo'lmaydi (yangi qatorlar ko'rinmaydi).

Bu qotirilgan ko'rinishning narxi bor: snapshot eskirgan sari tranzaksiya "o'tmishda" yashaydi. Qator o'zgartirilganda bu ziddiyat keskinlashadi.

### Birinchi o'zgartiruvchi yutadi

`UPDATE`, `DELETE`, `MERGE`, `SELECT FOR UPDATE` va `SELECT FOR SHARE` ham nishon qatorlarni o'z snapshot'i bo'yicha qidiradi: faqat snapshot paytida commit bo'lgan versiyalarni topadi. Lekin topilgan qatorni shu orada boshqa tranzaksiya o'zgartirib ulgurgan bo'lishi mumkin. Qoida uch holatdan iborat:

| Holat | Repeatable Read'dagi natija |
|---|---|
| Qatorni o'zgartirgan tranzaksiya hali ishlayapti | Ikkinchisi uning tugashini kutadi |
| Birinchisi rollback qildi | Ikkinchisi davom etadi va qatorning asl versiyasini yangilaydi |
| Birinchisi commit qildi (qatorni haqiqatan o'zgartirgan yoki o'chirgan, faqat qulflamagan) | Ikkinchisi `ERROR: could not serialize access due to concurrent update` oladi |

Oxirgi holatda xato nega kerak? Ikkinchi tranzaksiya snapshot'i bo'yicha qatorning eski versiyasini ko'radi, yangi versiya esa uning uchun "kelajakda". Eski versiyani yangilab, birinchining ishini bosib yozish lost update bo'lardi; yangi versiyani asos qilib davom etish esa tranzaksiya o'z ko'rinishini buzishi bo'lardi. Read Committed'da bu muammo EvalPlanQual bilan hal qilinadi: ikkinchi yangi versiyani qayta o'qib, shartni qayta tekshiradi (22-darsda). Repeatable Read'da bunday yo'l yopiq, qolgan variant faqat xato.

```mermaid
sequenceDiagram
    participant A as Sessiya A (RR)
    participant B as Sessiya B (RR)
    A->>A: snapshot S_A
    B->>B: snapshot S_B
    A->>A: UPDATE acc SET bal = 70 WHERE id = 1
    B->>B: UPDATE acc SET bal = 60 WHERE id = 1 (kutadi)
    A->>A: COMMIT
    B--xB: ERROR 40001: could not serialize access
```

Xato faqat yozuvchi tranzaksiyalarga tegishli. Hujjat aniq aytadi: faqat o'qiydigan tranzaksiya Repeatable Read'da serialization conflict olmaydi. Shuning uchun uzoq hisobotlar uchun bu daraja qulay: bitta izchil ko'rinish bor, retry kerak emas.

### Write skew: Repeatable Read'da ruxsat etilgan anomaliya

Birinchi o'zgartiruvchi yutadi qoidasi faqat bir xil qatorni o'zgartirganda ishlaydi. Tranzaksiyalar turli qatorlarni o'zgartirsa va bir-birining o'qigan ma'lumotini buzsa, hech qanday to'qnashuv sezilmaydi. Misol: `doctors(name, on_call)` jadvalida ikki navbatchi, qoida "kamida bittasi navbatchi qolsin".

| Vaqt | Sessiya A (Anya) | Sessiya B (Boris) |
|---|---|---|
| 1 | `BEGIN ISOLATION LEVEL REPEATABLE READ` | `BEGIN ISOLATION LEVEL REPEATABLE READ` |
| 2 | `SELECT count(*) FROM doctors WHERE on_call` (2) | `SELECT count(*) FROM doctors WHERE on_call` (2) |
| 3 | "2 ta, o'zimni chiqarsam bo'ladi" | "2 ta, o'zimni chiqarsam bo'ladi" |
| 4 | `UPDATE doctors SET on_call = false WHERE name = 'Anya'` | `UPDATE doctors SET on_call = false WHERE name = 'Boris'` |
| 5 | `COMMIT` (muvaffaqiyatli) | `COMMIT` (muvaffaqiyatli) |

Yozuv-yozuv to'qnashuvi yo'q: turli qatorlar. Har ikkalasi qarorni eski snapshot'dagi hisobga tayanib qildi. Natija: navbatchi yo'q. Bu snapshot isolation'ning klassik anomaliyasi, write skew (21-darsda batafsil). Repeatable Read uni ushlamaydi; uni Serializable ushlaydi (24-dars), yoki ikkala tranzaksiya ham umumiy qatorni (masalan `SELECT ... FOR UPDATE` bilan butun navbatchilar ro'yxatini yoki yagona "smena" qatorini) qulflaydi (66-darsda).

### Qayta urinish qoidalari

Repeatable Read va Serializable'da ilova serialization failure'ga tayyor bo'lishi shart. Hujjatdagi qoidalar:

- Xato SQLSTATE `40001` (`serialization_failure`). Matn holatga qarab o'zgaradi, kod doim bir xil.
- Deadlock (`40P01`, `deadlock_detected`) ham odatda retry qilinadi.
- Unique (`23505`) va exclusion (`23P01`) xatolarini qayta urinish ba'zan to'g'ri: masalan ilova kalitni mavjud kalitlarni ko'rib tanlasa, parallel tranzaksiya xuddi shu kalitni tanlagan bo'lishi mumkin. Bu aslida serialization failure, lekin server uni shunday ko'rmaydi. Bu kodlar doimiy xatoni ham bildirishi mumkin, shuning uchun ularni cheksiz takrorlamang.
- Qayta urinish butun tranzaksiyani boshidan boshlaydi, qaror qabul qiluvchi mantiq va qiymat tanlovi bilan birga. Faqat yiqilgan buyruqni takrorlash ishlamaydi. PostgreSQL avtomatik retry taklif qilmaydi: u buni to'g'riligiga kafolat bilan qila olmaydi.
- Qayta urinish ham muvaffaqiyatni kafolatlamaydi: yuqori bahsda bir necha urinish kerak bo'lishi mumkin. Shuning uchun urinishlar soni chegaralanadi va urinishlar orasiga tasodifiy kutish qo'yiladi.

```ts
import { Pool } from "pg";

const pool = new Pool();
const RETRYABLE = new Set(["40001", "40P01"]);

export async function withRetry<T>(
  work: (tx: import("pg").PoolClient) => Promise<T>,
  maxAttempts = 5,
): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const tx = await pool.connect();
    try {
      await tx.query("BEGIN ISOLATION LEVEL REPEATABLE READ");
      const result = await work(tx); // o'qish, qaror va yozish shu yerda
      await tx.query("COMMIT");
      return result;
    } catch (err: any) {
      await tx.query("ROLLBACK").catch(() => {});
      if (!RETRYABLE.has(err.code) || attempt >= maxAttempts) throw err;
      await new Promise((r) => setTimeout(r, Math.random() * 20 * attempt));
    } finally {
      tx.release();
    }
  }
}
```

Muhim nuqta: `work` ichida tashqi dunyoga ta'sir qiluvchi narsa (email, to'lov API'si) bo'lmasligi kerak, aks holda retry uni ikki marta bajaradi.

## Chuqurroq: xato qayerda va qanday ko'tariladi

Xato PostgreSQL'ning heap qatlamida emas, executor'da tug'iladi. `UPDATE` qatorni o'zgartirishga urinadi, heap qatlami esa "qator allaqachon boshqa tranzaksiya tomonidan yangilangan" (`TM_Updated`) yoki "o'chirilgan" (`TM_Deleted`) deb javob beradi. Executor (manba kodida `nodeModifyTable.c`) shu paytda tranzaksiya izolyatsiyasiga qaraydi. Agar tranzaksiya snapshot'ni butun tranzaksiya uchun ishlatsa (`IsolationUsesXactSnapshot()`, ya'ni Repeatable Read va Serializable), u 40001 xatosini ko'taradi. Read Committed'da esa xuddi shu javob EvalPlanQual yo'liga o'tadi. Xabar matni ikki xil: qator o'zgargan bo'lsa `concurrent update`, o'chirilgan bo'lsa `concurrent delete`. `SELECT FOR UPDATE` va `SELECT FOR SHARE` uchun alohida joyda (`nodeLockRows.c`) xuddi shunday tekshiruv bor, shuning uchun qator qulflash ham, hujjatda aytilganidek, snapshot'dan keyin o'zgargan qatorda yiqiladi.

Yana bir nozik joy: `INSERT ... ON CONFLICT`. Agar to'qnashgan qator snapshot'ingizga ko'rinmasa (uni boshqa tranzaksiya yaqinda commit qilgan), `DO NOTHING` yoki `DO UPDATE` yo'lini tanlash snapshot'dan tashqaridagi qatorga tayanish bo'lardi. Shuning uchun executor Repeatable Read va Serializable'da bunday holatda ham 40001 ko'taradi (`ExecCheckTupleVisible`). Istisno: to'qnashgan qator sizning o'z tranzaksiyangiz yozgani bo'lsa, xato chiqmaydi, masalan bitta buyruqda ikki marta bir xil kalit taklif qilinganda. Oddiy `INSERT` esa unique indeks bilan to'qnashsa, snapshot'ga qaramaydi: boshqa tranzaksiya kalitni commit qilgan bo'lsa, snapshot'ingiz uni ko'rmasa ham, `INSERT` unique buzilishi (`23505`) bilan yiqiladi. Shuning uchun "oldin SELECT bilan tekshirdim" yetarli emas.

Savepoint snapshot'ga ta'sir qilmaydi. `SAVEPOINT` va `ROLLBACK TO SAVEPOINT` subtransaction yaratadi va bekor qiladi (25-darsda), lekin snapshot butun tranzaksiyaniki. Shuning uchun 40001 dan keyin `ROLLBACK TO SAVEPOINT` qilib, o'sha `UPDATE` ni qayta yuborish yordam bermaydi: qator hamon snapshot'dan keyin o'zgargan. Yagona yo'l tranzaksiyani rollback qilib, yangi snapshot bilan boshidan boshlash.

Izolyatsiya darajasini o'zgartirish ham shu qoidaga bo'ysunadi: `SET TRANSACTION ISOLATION LEVEL` birinchi so'rovdan oldin bajarilishi shart. Darajani `BEGIN ISOLATION LEVEL ...` bilan, ma'lum tranzaksiya uchun `SET TRANSACTION` bilan yoki sessiya yoki rol uchun `default_transaction_isolation` bilan belgilash mumkin. Default'i `read committed`.

## Misol: snapshot qotganini laboratoriyada ko'rish

Laboratoriyada bitta sessiya bor, shuning uchun to'qnashuvning o'zini ko'rsata olmaymiz (u yuqoridagi jadvallarda). Lekin tranzaksiya darajasi, qotgan snapshot va "faqat o'qish" qoidasini ko'rish mumkin. Birinchi blok: tranzaksiya Repeatable Read'da, o'zining yozuvi ko'rinadi, snapshot ikki so'rov orasida o'zgarmaydi, daraja esa birinchi so'rovdan keyin o'zgarmaydi.

```pg run
create table acc (id int primary key, bal int not null);
insert into acc values (1, 100), (2, 100);

select current_setting('default_transaction_isolation') as dflt,
       current_setting('transaction_isolation') as joriy;

begin isolation level repeatable read;
select current_setting('transaction_isolation') as daraja,
       pg_current_snapshot() as snapshot_1;
update acc set bal = bal - 30 where id = 1;
select id, bal from acc order by id;
select pg_current_snapshot() as snapshot_2;
set transaction isolation level serializable;
rollback;
```

```text
 dflt           | joriy
----------------+----------------
 read committed | read committed
(1 row)

 daraja          | snapshot_1
-----------------+------------
 repeatable read | 664:664:
(1 row)

 id | bal
----+-----
 1  | 70
 2  | 100
(2 rows)

 snapshot_2
------------
 664:664:
(1 row)

ERROR: SET TRANSACTION ISOLATION LEVEL must be called before any query
```

`pg_current_snapshot()` `xmin:xmax:xip_list` ko'rinishida (19-darsda batafsil): ikki chaqiruvda ham bir xil. Tranzaksiya o'z `UPDATE` natijasini (70) ko'radi, lekin snapshot'ga o'zining xid'i kirmaydi. Oxirgi `SET TRANSACTION` xato beradi: birinchi so'rov snapshot'ni qotirib bo'lgan, endi darajani o'zgartirib bo'lmaydi. Xatodan keyin tranzaksiya buzilgan holatda, `rollback` uni yopadi.

Endi `READ ONLY` Repeatable Read va darajani `SET TRANSACTION` bilan so'rovdan oldin o'rnatish.

```pg run
create table acc (id int primary key, bal int not null);
insert into acc values (1, 100), (2, 100);

begin isolation level repeatable read read only;
select count(*) from acc;
update acc set bal = 0;
rollback;

begin;
set transaction isolation level repeatable read;
select pg_current_xact_id_if_assigned() as xid;
show transaction_isolation;
commit;

set default_transaction_isolation = 'repeatable read';
begin;
show transaction_isolation;
commit;
reset default_transaction_isolation;
```

```text
 count
-------
 2
(1 row)

ERROR: cannot execute UPDATE in a read-only transaction

 xid
------
 NULL
(1 row)

 transaction_isolation
-----------------------
 repeatable read
(1 row)

 transaction_isolation
-----------------------
 repeatable read
(1 row)
```

`READ ONLY` tranzaksiyada `UPDATE` rad etiladi. `BEGIN` dan keyin, birinchi so'rovdan oldin `SET TRANSACTION` ishlaydi. `pg_current_xact_id_if_assigned()` NULL: faqat o'qiydigan tranzaksiya xid olmaydi (18-darsda batafsil), shuning uchun `READ ONLY` tranzaksiyalar arzon. `default_transaction_isolation` sessiyaning keyingi tranzaksiyalariga ta'sir qiladi; rol yoki baza darajasida ham o'rnatiladi.

Serialization failure'ni ushlash PL/pgSQL'da `EXCEPTION WHEN serialization_failure` bilan yoziladi. Quyidagi mashqda aynan shu sikl.

### Mashq: 40001 uchun retry sikli

Starter hisoblar jadvali va to'qnashuvni taqlid qiluvchi `do_transfer` ni yaratadi. `transfer` esa uni bir marta chaqiradi va yiqiladi. Uni retry sikli bilan to'g'rilang.

```pg run
create table acc (id int primary key, bal int not null);
insert into acc values (1, 100), (2, 100);

create function do_transfer(p_attempt int, p_from int, p_to int, p_amount int)
returns void language plpgsql as $$
begin
  if p_attempt < 3 then
    raise exception 'could not serialize access due to concurrent update'
      using errcode = '40001';
  end if;
  update acc set bal = bal - p_amount where id = p_from;
  update acc set bal = bal + p_amount where id = p_to;
end $$;

create function transfer(p_from int, p_to int, p_amount int, p_max int default 5)
returns int language plpgsql as $$
begin
  perform do_transfer(1, p_from, p_to, p_amount);
  return 1;
end $$;
```

```pg test
select 'transfer funksiyasi mavjud' as test,
       exists (select 1 from pg_proc where proname = 'transfer') as ok;
select 'faqat serialization_failure ushlanadi, when others yo''q' as test,
       exists (select 1 from pg_proc where proname = 'transfer'
               and prosrc ~* 'serialization_failure|40001'
               and prosrc !~* 'when others') as ok;
select 'transfer 3-urinishda muvaffaqiyatli bo''ladi' as test,
       transfer(1, 2, 30) = 3 as ok;
select '1-hisob balansi 70' as test,
       (select bal from acc where id = 1) = 70 as ok;
select '2-hisob balansi 130' as test,
       (select bal from acc where id = 2) = 130 as ok;
select 'jami balans 200 qoldi' as test,
       (select sum(bal) from acc) = 200 as ok;
```

## Qachon qo'llamaslik kerak

- Repeatable Read'ni "Serializable'ning arzon versiyasi" deb o'ylamang. U write skew'ni, ya'ni "o'qidim, qaror qildim, boshqa qatorni yozdim" naqshini to'sa olmaydi. Biznes qoidasi bir necha qatorga tayansa, Serializable (24-dars) yoki umumiy qatorni qulflash kerak.
- Retry kodisiz Repeatable Read'ni yozuvchi yo'llarda yoqmang. Har 40001 foydalanuvchiga 500 bo'lib ko'rinadi. Daraja ORM yoki pool darajasida global yoqilsa, hamma yozuv yo'llari retry'ga o'tishi kerak.
- Qaynoq qatorlarda (hisoblagich, balans, zaxira) read-modify-write uchun Repeatable Read yomon tanlov: har parallel to'qnashuv xatoga aylanadi. Bunday joyda atomik `UPDATE ... SET qty = qty - 1`, `SELECT FOR UPDATE` yoki optimistic versiya ustuni ishlatiladi (72-darsda).
- Uzoq Repeatable Read tranzaksiyalardan ehtiyot bo'ling. Snapshot tranzaksiya oxirigacha ushlab turiladi, shuning uchun VACUUM undan keyingi o'chirilgan versiyalarni tozalay olmaydi (28-darsda). Hisobot job'i bu narxni to'laydi, lekin uni qisqa va `READ ONLY` qiling.
- Side effect'li kodni retry ichiga qo'ymang. Tranzaksiya ichida email yoki tashqi API chaqirilsa, har qayta urinish uni takrorlaydi.
- Xatoni `when others` yoki "hamma xatoni retry" bilan yutmang. Faqat 40001 va 40P01 xavfsiz; mantiq xatosini cheksiz takrorlash ishni yomonlashtiradi.

## Production'da

- Log'da `40001` xatolarini sanang: u `ERROR:  could not serialize access due to concurrent update` yoki Serializable'da `... due to read/write dependencies among transactions` bo'lib ko'rinadi. `pg_stat_database` da serialization failure uchun alohida hisoblagich yo'q (hujjatdagi ustunlarda yo'q), shuning uchun asosiy signal log va ilova metrikasi.
- Ilovada retry sonini o'lchang: bir tranzaksiya uchun o'rtacha urinish va limitga yetib tashlab yuborilganlar. O'sish bahs oshganini bildiradi: qaynoq qator, uzun tranzaksiya yoki noto'g'ri daraja.
- Tranzaksiya uzunligini qisqartiring: to'qnashuv ehtimoli snapshot yoshiga bog'liq. Tranzaksiyaning ichida tashqi chaqiruvlar va foydalanuvchi kutishi bo'lmasin.
- `default_transaction_isolation` ni rol yoki baza darajasida qo'ying va pooler (masalan tranzaksiya rejimidagi PgBouncer) tranzaksiya boshida darajani to'g'ri o'rnatayotganini tekshiring.
- Hisobot va eksport job'larini `BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY` bilan ishlating: izchil ko'rinish bor, retry kerak emas.

## Xulosa

- Repeatable Read PostgreSQL'da snapshot isolation: snapshot birinchi so'rovda olinadi va tranzaksiya oxirigacha qotadi, phantom ham ko'rinmaydi.
- Birinchi o'zgartiruvchi yutadi: snapshot'dan keyin boshqa tranzaksiya commit qilgan qatorni o'zgartirishga urinish `40001` (`could not serialize access due to concurrent update`) bilan tugaydi. Faqat o'qiydigan tranzaksiyalar bunday xato olmaydi.
- Write skew (turli qatorlarni yangilab, umumiy qoidani buzish) Repeatable Read'da ro'y beradi; uni Serializable yoki qulflash to'sadi.
- Retry butun tranzaksiyani qayta bajarishdir. Savepoint'ga qaytish snapshot'ni yangilamaydi, shuning uchun yordam bermaydi. Faqat 40001 va 40P01 (ehtiyot bilan 23505) takrorlanadi, urinishlar soni chegaralanadi.
- Repeatable Read hisobot va eksport uchun ideal, qaynoq qatorlarda read-modify-write uchun yomon.
- Keyingi dars: Serializable va SSI: serialization anomaliyalarini rw-conflict va predicate lock bilan qanday ushlaydi.
