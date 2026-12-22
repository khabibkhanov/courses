---
n: 41
slug: migratsiyalar
title: "Deploy paytida database migratsiyalar: expand va contract"
summary: "Kod va sxema deploy'da bir vaqtda almashmaydi: rolling update, canary va rollback paytida bir bazadan eski va yangi versiya birga foydalanadi. Shuning uchun buzuvchi o'zgarish (ustunni qayta nomlash, o'chirish) bir deploy'ga sig'maydi va parallel change naqshi bilan expand, migrate, contract bosqichlariga bo'linadi. Real PostgreSQL 18'da: `RENAME COLUMN` eski versiyani buzishi, expand va trigger bilan sinxronlash, bo'laklab backfill, contract, hamda `ALTER TABLE` navbati (oddiy SELECT 4 soniya kutdi, `lock_timeout` bilan 0,1 soniya). Laboratoriyada ikki rejaning qadamma-qadam xato jadvali, migratsiya job'i `needs` bilan deploy'dan oldin va xato bo'lsa deploy to'xtashi; mashqda rejadagi buzilishlarni topuvchi tekshiruvchi."
duration: 60
sources:
  - id: parallel-change
    note: "Expand, migrate, contract: interfeysni buzmasdan o'zgartirishning uch bosqichi, eski va yangi iste'molchilar birga ishlaydi"
  - id: evolutionary-db
    note: "Sxema o'zgarishlari kichik, versiyalangan migratsiyalar sifatida; ma'lumotlar bazasi o'zgarishi kod bilan birga CI va deploy pipeline'idan o'tadi"
  - id: cd-book
    note: "Ma'lumotlar bazasini boshqarish va deploy'ni avtomatlashtirish, ortga qaytish rejasi, kod va ma'lumotlar bazasi migratsiyalarini birga yetkazish"
quiz:
  - q: "Jamoa `RENAME COLUMN full_name TO name` migratsiyasini bajarib, keyin 4 pod'li Deployment'ni rolling update bilan yangi kodga o'tkazdi. Rollout davomida nima bo'ladi?"
    options:
      - "Hech narsa: PostgreSQL rename'dan keyin eski nomni ham alias sifatida qabul qiladi"
      - "Xato faqat migratsiya qulfi paytida bo'ladi, keyin eski pod'lar ham ishlayveradi"
      - "Eski pod'lar `full_name` ni so'rab, rollout tugaguncha `column does not exist` oladi"
      - "Readiness probe xatoni sezib, migratsiyani avtomatik ravishda orqaga qaytaradi"
    answer: 2
    explain: "Real PostgreSQL'da `SELECT full_name` rename'dan keyin `ERROR: column \"full_name\" does not exist` berdi. Rolling update davomida eski va yangi pod'lar birga ishlaydi, shuning uchun sxema ikkala kod bilan mos bo'lishi kerak. Modelda bu qadamlar bo'yicha xato jadvalida ko'rindi: 100 so'rov/s dan 50 gacha tushdi, keyin 0."
  - q: "Parallel change naqshida `expand` va `contract` bosqichlari nimani anglatadi?"
    options:
      - "Expand: yangisini eskisi yoniga qo'shish; contract: eskisini keyin olib tashlash"
      - "Expand: baza diskini va ustun hajmini kattalashtirish; contract: keyin ularni siqish"
      - "Expand: yangi kodni barcha pod'larga tarqatish; contract: eski pod'larni to'xtatish"
      - "Expand: eski ustunni yangi nomga rename qilish; contract: eski nom uchun view ochish"
    answer: 0
    explain: "Expand additive o'zgarish: yangi ustun, jadval yoki indeks, eski kod buzilmaydi. Contract esa buzuvchi qadam bo'lgani uchun faqat hamma iste'molchi (shu jumladan rollback nomzodi versiya) yangi tuzilmaga o'tgach bajariladi. Shu ajratish bir deploy'dagi buzuvchi o'zgarishni bir necha xavfsiz qadamga bo'ladi."
  - q: "Uzoq davom etayotgan tranzaksiya `users` jadvalini o'qiyapti. Siz `ALTER TABLE users ADD COLUMN ...` ishga tushirdingiz. Shu paytda oddiy `SELECT` so'rovlari nima bo'ladi?"
    options:
      - "O'qish davom etadi: `ADD COLUMN` yozishni to'sadi, SELECT'larga xalaqit bermaydi"
      - "SELECT'lar darhol `could not obtain lock` xatosi bilan tugaydi, ALTER esa davom etadi"
      - "ALTER eski tranzaksiyani bekor qiladi va SELECT'lar kutmasdan javob olaveradi"
      - "ALTER qulf kutadi, keyingi SELECT'lar ham uning ortida navbatda turadi"
    answer: 3
    explain: "Real tajribada uzoq tranzaksiya ketayotganda oddiy SELECT 4,2 soniya kutdi, `lock_timeout = 1s` bilan esa ALTER 1,1 soniyada bekor bo'ldi va SELECT 0,1 soniyada javob berdi. Shuning uchun migratsiya qisqa `lock_timeout` bilan va qayta urinish bilan ishga tushiriladi."
  - q: "Ustunni to'ldirish (backfill) uchun nega bitta `UPDATE users SET name = full_name` o'rniga id oralig'i bo'yicha bo'laklab ishlatiladi?"
    options:
      - "PostgreSQL bitta UPDATE'da o'zgaradigan qator soniga qat'iy limit qo'yadi"
      - "Katta UPDATE uzoq tranzaksiya: ko'p qator qulfi, WAL va replika kechikishi"
      - "Bo'laklab yozilganda o'lik qator umuman paydo bo'lmaydi va VACUUM kerakmas"
      - "Bitta UPDATE'da dual-write trigger'i ishlamaydi, u bo'laklarda ishga tushadi"
    answer: 1
    explain: "Backfill sxema migratsiyasidan alohida ishlaydi va qayta ishga tushirilganda xavfsiz (idempotent) bo'lishi kerak: `WHERE name IS NULL AND id BETWEEN ...` shartlari buni ta'minlaydi. Real tajribada ikki bo'lakdan keyin `name IS NULL` qatorlari soni 50000 dan 0 ga tushdi."
  - q: "Contract bosqichi (`DROP COLUMN full_name`) qachon xavfsiz?"
    options:
      - "V2 deploy boshlangan zahoti, chunki yangi kod eski ustunni o'qimaydi"
      - "Backfill job'i tugagan zahoti, chunki ma'lumot yangi ustunga ko'chgan"
      - "Eski ustunni ishlatadigan pod, job va rollback nomzodi qolmaganda"
      - "Hech qachon: production'da ustun o'chirish o'rniga u abadiy saqlanadi"
    answer: 2
    explain: "Contract qaytarib bo'lmaydigan qadam: ma'lumot yo'qoladi va eski kod ishlamaydi. Shuning uchun u rollback oynasi o'tgandan keyin, oldin zaxira nusxa bilan (113-dars) bajariladi. Real tajribada contract'dan keyin `SELECT full_name` xato berdi va `SELECT name` ishladi."
  - q: "Expand bosqichida eski ustun saqlangan va v2 (ikkala ustunga yozadi) deploy qilindi, keyin v2 buzildi va v1'ga qaytdingiz. Bu qanday ishlaydi?"
    options:
      - "Ishlamaydi: v1 ga qaytishdan oldin expand migratsiyasini bekor qilish shart"
      - "Ishlaydi, lekin avval bazani zaxiradan tiklab, v2 yozuvlarini qayta kiritish kerak"
      - "Recreate'da ishlaydi, rolling'da esa v1 yangi ustunli sxemada xato beradi"
      - "Ishlaydi: eski ustun joyida va v2 uni ham yozgani uchun ma'lumot to'liq turadi"
    answer: 3
    explain: "Parallel change'ning asosiy foydasi: har bir qadam o'zidan oldingi kod versiyasi bilan mos. Dual-write (ilova yoki trigger bilan) ma'lumotni eski ustunda ham saqlaydi, shuning uchun rollback sxemani yoki ma'lumotni tiklashni talab qilmaydi. Real tajribada trigger v1 yozuviga `name` ni, v2 yozuviga `full_name` ni to'ldirdi."
task:
  title: "Migratsiya rejasidagi buzilishlarni topish"
  prompt: |
    `findBreaks(steps, needs)` funksiyasini yozing. `needs` har ilova versiyasi talab qiladigan ustunlar ro'yxati (`{ v1: ["full_name"], v3: ["name"] }`). Har qadam `{ name, schema, running }`: o'sha paytdagi sxema ustunlari va ishlayotgan versiyalar.

    - Har qadam, undagi har ishlayotgan versiya va uning har talab qilingan ustuni uchun, agar ustun sxemada yo'q bo'lsa, `"<qadam nomi>: <versiya> uchun ustun yo'q: <ustun>"` qatorini qo'shing.
    - Tartib: qadamlar tartibida, keyin `running` tartibida, keyin `needs` ro'yxati tartibida.
    - `running` da `needs` ichida yo'q versiya bo'lsa `Error("noma'lum versiya: <nom>")` tashlang.
    - Hech qanday buzilish bo'lmasa bo'sh massiv qaytaring.

    Starter faqat oxirgi qadamni tekshiradi va versiya noma'lum bo'lsa xato tashlamaydi.
  lang: ts
  starter: |
    // Migratsiya rejasi: har qadamda sxema va ishlayotgan ilova versiyalari.
    // Maqsad: ishlayotgan biror versiyaga kerakli ustun sxemada yo'q bo'lgan har holatni topish.
    type Step = { name: string; schema: string[]; running: string[] };
    type Needs = Record<string, string[]>;

    function findBreaks(steps: Step[], needs: Needs): string[] {
      const out: string[] = [];
      // TODO: barcha qadamlarni, ishlayotgan versiyalarni va ularning ustunlarini tekshiring
      const last = steps[steps.length - 1];
      for (const v of last.running) {
        for (const col of needs[v] ?? []) {
          if (!last.schema.includes(col)) out.push(`${last.name}: ${v} uchun ustun yo'q: ${col}`);
        }
      }
      return out;
    }

    const needs: Needs = { v1: ["full_name"], v3: ["name"] };
    const naive: Step[] = [
      { name: "rename", schema: ["name"], running: ["v1"] },
      { name: "rolling", schema: ["name"], running: ["v1", "v3"] },
      { name: "tugadi", schema: ["name"], running: ["v3"] },
    ];
    console.log(findBreaks(naive, needs));
  solution: |
    // Migratsiya rejasi: har qadamda sxema va ishlayotgan ilova versiyalari.
    // Maqsad: ishlayotgan biror versiyaga kerakli ustun sxemada yo'q bo'lgan har holatni topish.
    type Step = { name: string; schema: string[]; running: string[] };
    type Needs = Record<string, string[]>;

    function findBreaks(steps: Step[], needs: Needs): string[] {
      const out: string[] = [];
      for (const step of steps) {
        for (const v of step.running) {
          if (!(v in needs)) throw new Error(`noma'lum versiya: ${v}`);
          for (const col of needs[v]) {
            if (!step.schema.includes(col)) out.push(`${step.name}: ${v} uchun ustun yo'q: ${col}`);
          }
        }
      }
      return out;
    }

    const needs: Needs = { v1: ["full_name"], v3: ["name"] };
    const naive: Step[] = [
      { name: "rename", schema: ["name"], running: ["v1"] },
      { name: "rolling", schema: ["name"], running: ["v1", "v3"] },
      { name: "tugadi", schema: ["name"], running: ["v3"] },
    ];
    console.log(findBreaks(naive, needs));
  solutionNotes: |
    - Uch ichma-ich sikl yetarli: qadam, versiya, ustun. Tartib kirish ma'lumotlari tartibini saqlaydi, shuning uchun natija barqaror va testlarda aniq solishtiriladi.
    - Noma'lum versiyani jimgina o'tkazib yubormaslik kerak: bunday reja tekshirilmagan bo'lib qoladi. Tekshiruvchi xato bilan to'xtab, rejadagi nomni aytadi.
    - Faqat oxirgi qadamni tekshirish eng keng tarqalgan xato: buzilish ko'pincha oraliq holatda (migratsiyadan keyin, rollout yarmida) bo'ladi va oxirida yo'qoladi.
    - Haqiqiy pipeline'da shu g'oya preview muhitda eski va yangi kodni bir sxemada ishga tushirib kontrakt testlari bilan tekshiriladi.
  checklist:
    - "Barcha qadamlar tekshiriladi, faqat oxirgisi emas"
    - "Qator formati va tartibi (qadam, versiya, ustun) saqlanadi"
    - "Noma'lum versiya xato tashlaydi"
    - "Xavfsiz rejada bo'sh massiv qaytadi"
---

## Muammo

`ingest-api` jamoasi `users.full_name` ustunini `name` ga o'zgartirmoqchi. Pull request tayyor: migratsiya `ALTER TABLE users RENAME COLUMN full_name TO name`, kod esa yangi nomdan foydalanadi. Pipeline avval migratsiyani, keyin 4 pod'li Deployment'ni rolling update bilan yangilaydi. Migratsiya bir soniyada tugaydi va shu soniyadan boshlab hali almashmagan v1 pod'lari `SELECT full_name` so'raydi va xato oladi. Rollout bir necha daqiqa davom etadi, so'rovlarning bir qismi shu vaqt davomida muvaffaqiyatsiz. Keyin v2 da boshqa xato topiladi va jamoa v1 ga qaytmoqchi: endi v1 hech qachon ishlay olmaydi, chunki bazada uning ustuni yo'q.

Ikkinchi holat: jamoa avval ehtiyotkorlik bilan faqat `ADD COLUMN` yozadi. Migratsiya bir joyda bir daqiqa "osilib" turadi va butun `users` jadvaliga kelgan so'rovlar uning ortida navbatga tushadi. Dastlabki muammo versiyalar mosligi, ikkinchisi qulf navbati. Ikkalasi ham bitta qoidadan kelib chiqadi: sxema va kod bir vaqtda almashmaydi.

## Asosiy g'oya

### Baza bir, versiyalar ko'p

Oldingi dars rolling, canary va blue-green strategiyalarida eski va yangi versiya bir vaqtda ishlashini ko'rsatdi (40-dars). Ularning hammasi odatda bitta bazaga ulangan. Rollback ham shunday: v1 ga qaytganda baza v2 davridagi holatda. Shuning uchun qoida: sxemaning har oraliq holati o'sha paytda ishlayotgan har versiya va rollback nomzodi bilan mos bo'lishi kerak. "Hamma narsa bir deploy'da almashadi" faqat Recreate'da to'g'ri (u downtime narxida).

### Parallel change: expand, migrate, contract

Danilo Sato maqolasida (martinfowler.com) tasvirlangan parallel change naqshi buzuvchi o'zgarishni uch bosqichga bo'ladi:

1. **Expand.** Yangi tuzilmani eskisining yoniga qo'shing. Eski kod ishlashda davom etadi.
2. **Migrate.** Iste'molchilarni (kod, ma'lumot) yangisiga o'tkazing: avval yozish, keyin o'qish, ma'lumotni to'ldirish.
3. **Contract.** Eskisidan hech kim foydalanmay qolgach, uni olib tashlang.

Evolutionary Database Design (Sadalage va Fowler) shu g'oyani bazaga qo'llaydi: sxema o'zgarishlari kichik, tartiblangan migratsiya fayllari, ular kod bilan bir repository'da va bir pipeline'dan o'tadi, dev, test va production'da bir xil usulda bajariladi. Continuous Delivery kitobi ham ma'lumotlar bazasi o'zgarishlarini deploy avtomatlashtirishning qismi sifatida ko'radi.

### Ustun nomini o'zgartirish: oltita qadam

| # | Qadam | Sxema | Kod | Qaytariladimi |
|---|---|---|---|---|
| 1 | Expand: `ADD COLUMN name` | `full_name`, `name` | v1 | Ha |
| 2 | Deploy v2: ikkala ustunga yozadi, `full_name` dan o'qiydi | ikkalasi | v1 va v2 | Ha |
| 3 | Backfill: eski qatorlarda `name` ni to'ldirish | ikkalasi | v2 | Ha |
| 4 | Deploy v3: `name` dan o'qiydi va yozadi | ikkalasi | v2 va v3 | Ha |
| 5 | v2 va hamma rollback nomzodi ketdi | ikkalasi | v3 | Ha |
| 6 | Contract: `DROP COLUMN full_name` | `name` | v3 | Yo'q (zaxira kerak) |

Qadamlarning hammasi oxirgisidan tashqari orqaga qaytariladi. Contract alohida release bo'lishi kerak va faqat rollback oynasi o'tgach bajariladi. Additive o'zgarishlar (yangi jadval, nullable ustun, indeks) xavfsiz tomonda; xavfli tomonda: qayta nomlash, o'chirish, tur o'zgartirish, `NOT NULL` ni mavjud ustunga bir qadamda qo'yish, ustun uzunligini kamaytirish.

## Chuqurroq: qulf navbati, backfill, dual-write va pipeline

### Qisqa DDL ham jadvalni to'xtatishi mumkin

`ALTER TABLE` jadvalda eksklyuziv qulf talab qiladi. Agar jadvalni biror uzoq tranzaksiya ishlatib turgan bo'lsa, ALTER kutadi. Muhimi: ALTER kutayotgan paytda undan keyin kelgan oddiy so'rovlar ham uning ortida navbatga turadi, chunki qulf navbati tartibli. Natijada tez bajarilishi mumkin bo'lgan migratsiya jadvalni amalda to'xtatadi. Davosi: migratsiya sessiyasida `lock_timeout` ni qisqa qo'yish (bir necha soniya), qulf olinmasa xato bilan to'xtash va keyinroq qayta urinish; shuningdek migratsiya tranzaksiyalarini qisqa tutish va `idle in transaction` sessiyalarni monitoring qilish. PostgreSQL hujjatiga ko'ra `CREATE INDEX CONCURRENTLY` jadvalni yozuvlardan to'smaydi, lekin uzoqroq ishlaydi va tranzaksiya ichida bajarilmaydi.

### Backfill: sxemadan alohida va bo'laklab

Ma'lumotni to'ldirish DDL emas, oddiy ma'lumot o'zgarishi. Uni migratsiya tranzaksiyasiga qo'shmang: id oralig'i bo'yicha bo'laklab (`WHERE name IS NULL AND id > $lo AND id <= $hi`) ishlating. Har bo'lak o'z tranzaksiyasida tugaydi, jarayon to'xtatilsa davom ettiriladi (idempotent) va replikaga yuk nazorat qilinadi. Bitta katta `UPDATE` uzoq tranzaksiya, ko'p qator qulfi va katta WAL hajmini yaratadi.

### Dual-write: ilovada yoki trigger bilan

Expand'dan keyin yangi va eski ustunni mos tutishning ikki yo'li bor. Ilovada: v2 ikkala ustunga yozadi (oddiy, lekin faqat v2 va undan yangilari). Trigger bilan: baza o'zi `name` va `full_name` ni sinxronlaydi, shuning uchun v1 yozuvlari ham to'g'ri keladi (quyidagi real tajriba). Trigger ish yuki va yashirin mantiq qo'shadi, shuning uchun contract bosqichida uni ham o'chirish kerak.

### Pipeline ichida migratsiya

- Migratsiya alohida job: `needs` bilan deploy'dan oldin, shu job muvaffaqiyatsiz bo'lsa deploy boshlanmaydi (laboratoriyada ko'rinadi).
- Bir vaqtda ikki migratsiya ketmasligi kerak: `concurrency` guruhi `cancel-in-progress: false` bilan (33-dars). Pod'lar ishga tushganda ularning har biri migratsiya qilishga urinishini ham oldini oling: ko'p nusxa bir vaqtda ishga tushadi.
- Production uchun environment tasdig'i (37-dars) va migratsiya vositasining qo'llangan migratsiyalar jadvali: takroriy ishga tushirish xavfsiz bo'ladi.
- Expand migratsiyalari deploy'dan oldin, contract keyingi release bilan: bir PR'ga ikkalasini ham solmang.
- Kubernetes'da migratsiyani Job yoki init konteyner sifatida ham bajarish mumkin (60-dars); asosiysi, migratsiya ilova pod'larining ishga tushishiga bog'liq bo'lmasligi.

## Misol: real PostgreSQL va laboratoriya

Real tajriba: bir martalik konteyner `l41-pg` (`postgres:18-alpine`, PostgreSQL 18.7), 100 000 qatorli `users` jadvali, tajribadan keyin konteyner va uning volume'i o'chirildi. Birinchi navbatda sodda yo'l: bir qadamda qayta nomlash va eski kod so'rovi.

```bash
docker run -d --name l41-pg -e POSTGRES_PASSWORD=pw -e POSTGRES_HOST_AUTH_METHOD=trust postgres:18-alpine
psql -c "CREATE TABLE users (id serial PRIMARY KEY, full_name text NOT NULL)"   # + 100 000 qator
psql -c "ALTER TABLE users RENAME COLUMN full_name TO name"
psql -c "SELECT full_name FROM users LIMIT 1"       # v1 kodi
```

```text
ERROR:  column "full_name" does not exist
LINE 1: SELECT full_name FROM users LIMIT 1;
               ^
```

Endi to'g'ri yo'l. Ustun nomi qaytarildi va uch bosqich bajarildi: expand, trigger va bo'laklab backfill, contract. Har qadamda v1 (`full_name` ni o'qiydi) va v2 (`name` ni o'qiydi) so'rovi sinab ko'rilgan.

```sql
-- 1. expand
ALTER TABLE users ADD COLUMN name text;
-- 2. sinxronlash triggeri va backfill
CREATE FUNCTION l41_sync() RETURNS trigger AS $$
BEGIN
  NEW.name := coalesce(NEW.name, NEW.full_name);
  NEW.full_name := coalesce(NEW.full_name, NEW.name);
  RETURN NEW;
END $$ LANGUAGE plpgsql;
CREATE TRIGGER l41_sync BEFORE INSERT OR UPDATE ON users FOR EACH ROW EXECUTE FUNCTION l41_sync();
UPDATE users SET name = full_name WHERE name IS NULL AND id > 0 AND id <= 50000;      -- 1-bo'lak
UPDATE users SET name = full_name WHERE name IS NULL AND id > 50000 AND id <= 100000; -- 2-bo'lak
-- 3. contract
DROP TRIGGER l41_sync ON users;  DROP FUNCTION l41_sync();
ALTER TABLE users DROP COLUMN full_name;
```

```text
== 1. expand
v1 SELECT full_name:              user 1
v2 SELECT name (backfill'dan oldin):NULL
== 2. sync trigger + backfill
v1 yozdi (faqat full_name):       full_name=Dilnoza name=Dilnoza
v2 yozdi (faqat name):            full_name=Jasur name=Jasur
batch      0.. 50000: qoldi NULL: 50000
batch  50000..100000: qoldi NULL: 0
== 3. contract
v1 SELECT full_name:              ERROR:  column "full_name" does not exist
v2 SELECT name:                   user 1
```

Expand'dan keyin v1 ham ishlayapti, v2 ham (`NULL` backfill'gacha), trigger har ikki yo'nalishda yozuvni to'ldirdi va backfill ikki bo'lakda `NULL` larni tugatdi. Contract'dan keyin v1 so'rovi xato beradi: shuning uchun u faqat v1 va rollback nomzodlari ketgach bajariladi. Ikkinchi tajriba qulf navbati. Bir sessiya 6 soniya tranzaksiya ichida `users` ni o'qiydi. 1 soniyadan keyin ikkinchi sessiya `ADD COLUMN` ni ishga tushiradi, yana 1 soniyadan keyin uchinchisi oddiy `SELECT 1 FROM users LIMIT 1`. Har buyruqning kutish vaqti o'lchandi (`A` oddiy, `B` `lock_timeout = 1s` bilan).

```text
A) ALTER bilan:
  ALTER kutdi: 5.2s
  oddiy SELECT kutdi: 4.2s
B) lock_timeout = 1s bilan:
  ALTER kutdi: 1.1s
  oddiy SELECT kutdi: 0.1s
ERROR:  canceling statement due to lock timeout
```

`pg_stat_activity` namunasida uch sessiya ko'rindi: birinchisi `Timeout` (uyquda), ALTER va SELECT ikkalasi ham `Lock` kutishida. Ya'ni oddiy SELECT o'zi hech qanday qulf bilan to'qnashmasa ham, ALTER ortida turdi: 4,2 soniya. `lock_timeout` bilan ALTER 1,1 soniyada bekor bo'ldi va SELECT bir lahzada javob berdi. Oxirgi raqamni aniq o'lchov emas, yo'nalish sifatida o'qing: SELECT ALTER bekor bo'lishi chegarasida yuborilgan edi. Endi laboratoriya. Birinchi blok o'sha ustun nomini o'zgartirish ikki rejasini qadamma-qadam hisoblaydi: har qadamda sxema va pod aralashmasi (v1: `full_name`, v2: ikkala ustun, v3: `name`), buzilgan versiyadagi pod ulushi 100 so'rov/s ga ko'paytiriladi. Bu o'zimiz yozgan kichik model: u real bazaning o'rnini bosmaydi, lekin mosligi qoidasini ko'rsatadi.

```ops run
const needs: Record<string, string[]> = { v1: ["full_name"], v2: ["full_name", "name"], v3: ["name"] };
type Step = { name: string; schema: string[]; mix: Record<string, number> };
const rps = 100;
function errorsPerSecond(s: Step): number {
  const total = Object.values(s.mix).reduce((a, b) => a + b, 0);
  let bad = 0;
  for (const [v, n] of Object.entries(s.mix)) if (needs[v].some((c) => !s.schema.includes(c))) bad += n;
  return total ? (rps * bad) / total : 0;
}
const both = ["full_name", "name"];
const naive: Step[] = [
  { name: "0 boshlang'ich", schema: ["full_name"], mix: { v1: 4 } },
  { name: "1 migratsiya: RENAME", schema: ["name"], mix: { v1: 4 } },
  { name: "2 rolling v3 (yarmi)", schema: ["name"], mix: { v1: 2, v3: 2 } },
  { name: "3 rolling tugadi", schema: ["name"], mix: { v3: 4 } },
];
const safe: Step[] = [
  { name: "0 boshlang'ich", schema: ["full_name"], mix: { v1: 4 } },
  { name: "1 expand: ADD COLUMN", schema: both, mix: { v1: 4 } },
  { name: "2 rolling v2 (yarmi)", schema: both, mix: { v1: 2, v2: 2 } },
  { name: "3 v2 tugadi, backfill", schema: both, mix: { v2: 4 } },
  { name: "4 rolling v3 (yarmi)", schema: both, mix: { v2: 2, v3: 2 } },
  { name: "5 v3 tugadi", schema: both, mix: { v3: 4 } },
  { name: "6 contract: DROP COLUMN", schema: ["name"], mix: { v3: 4 } },
];
for (const [title, plan] of [["RENAME bir qadamda", naive], ["expand va contract", safe]] as const) {
  console.log("# " + title);
  ops.table(plan.map((s) => ({ qadam: s.name, schema: s.schema.join("+"), podlar: Object.entries(s.mix).map(([v, n]) => `${v}x${n}`).join(" "), "xato/s": errorsPerSecond(s) })));
}
```

```text
# RENAME bir qadamda
 qadam                | schema    | podlar    | xato/s
----------------------+-----------+-----------+--------
 0 boshlang'ich       | full_name | v1x4      | 0
 1 migratsiya: RENAME | name      | v1x4      | 100
 2 rolling v3 (yarmi) | name      | v1x2 v3x2 | 50
 3 rolling tugadi     | name      | v3x4      | 0
# expand va contract
 qadam                   | schema         | podlar    | xato/s
-------------------------+----------------+-----------+--------
 0 boshlang'ich          | full_name      | v1x4      | 0
 1 expand: ADD COLUMN    | full_name+name | v1x4      | 0
 2 rolling v2 (yarmi)    | full_name+name | v1x2 v2x2 | 0
 3 v2 tugadi, backfill   | full_name+name | v2x4      | 0
 4 rolling v3 (yarmi)    | full_name+name | v2x2 v3x2 | 0
 5 v3 tugadi             | full_name+name | v3x4      | 0
 6 contract: DROP COLUMN | name           | v3x4      | 0
```

Birinchi rejada migratsiyadan keyingi har soniya 100 so'rovdan 100 tasi xato, rollout yarmida 50 ta, faqat oxirida 0 ga tushadi. Ikkinchi reja yetti qadamda ham nol xato beradi, chunki har qadamdagi sxema o'sha paytda ishlayotgan hamma versiyaga mos. Narxi: bitta o'zgarish uchun uchta deploy va bir migratsiya release'i. Ikkinchi blok migratsiyani pipeline ichiga qo'yadi: alohida `migrate` job, undan keyin `deploy`, undan keyin `smoke`. Ikkinchi ishga tushirishda expand migratsiyasi xato beradi (`exit: 1`): deploy hech qachon boshlanmaydi. Bu model, real runner emas; qadamlar davomiyligi va xato natijasi `steps` orqali berilgan.

```ops run
const wf = ops.ci.load(`
name: deploy
on: { push: { branches: [main] } }
permissions: { contents: read, id-token: write }
jobs:
  migrate:
    runs-on: ubuntu-latest
    environment: production
    concurrency: { group: db-migrate-production, cancel-in-progress: false }
    steps:
      - uses: actions/checkout@v5
      - run: ./migrate.sh expand --lock-timeout=3s
      - run: ./migrate.sh verify
  deploy:
    needs: migrate
    runs-on: ubuntu-latest
    environment: production
    steps:
      - run: kubectl rollout status deploy/ingest-api
  smoke:
    needs: deploy
    runs-on: ubuntu-latest
    steps:
      - run: ./smoke.sh
`);
const steps = { "/migrate\\.sh expand/": { duration: 20 }, "/migrate\\.sh verify/": { duration: 4 }, "/kubectl rollout/": { duration: 60 }, "/smoke/": { duration: 15 } } as any;
const common = { event: { name: "push", ref: "refs/heads/main" }, environments: { production: {} }, steps } as any;
const ok = ops.ci.run(wf, common);
ok.timeline();
console.log(ok.conclusion);
console.log("");
const bad = ops.ci.run(wf, { ...common, steps: { ...steps, "/migrate\\.sh expand/": { duration: 3, exit: 1 } } });
ops.table(bad.jobs.map((j: any) => ({ job: j.name, conclusion: j.conclusion })));
console.log(bad.job("migrate").steps.flatMap((s: any) => s.log).filter((l: string) => l.startsWith("./migrate") || l.startsWith("##[error]")).join("\n"));
```

```text
         0s                                            1m46s
migrate |█████████████                                     | success 27s
deploy  |             █████████████████████████████        | success 1m2s
smoke   |                                          ████████| success 17s
success

 job     | conclusion
---------+------------
 migrate | failure
 deploy  | skipped
 smoke   | skipped
./migrate.sh expand --lock-timeout=3s
##[error]Process completed with exit code 1.
```

Birinchi ishga tushirishda migratsiya (27 soniya), deploy va smoke ketma-ket bajarildi. Ikkinchida expand muvaffaqiyatsiz bo'ldi, `deploy` va `smoke` o'tkazib yuborildi (`skipped`): kod eski sxemada qoldi va hech narsa buzilmadi. Shuning uchun additive migratsiya bilan deploy tartibi: migratsiya, keyin kod. Contract esa teskari: avval kod, keyin migratsiya.

### Mashq: rejadagi buzilishlarni topish

Migratsiya rejasini tekshiradigan funksiyani yozing. Reja har qadamda sxema va ishlayotgan versiyalarni beradi, funksiya mos kelmaydigan holatlarni qaytaradi.

```ops run
// Migratsiya rejasi: har qadamda sxema va ishlayotgan ilova versiyalari.
// Maqsad: ishlayotgan biror versiyaga kerakli ustun sxemada yo'q bo'lgan har holatni topish.
type Step = { name: string; schema: string[]; running: string[] };
type Needs = Record<string, string[]>;

function findBreaks(steps: Step[], needs: Needs): string[] {
  const out: string[] = [];
  // TODO: barcha qadamlarni, ishlayotgan versiyalarni va ularning ustunlarini tekshiring
  const last = steps[steps.length - 1];
  for (const v of last.running) {
    for (const col of needs[v] ?? []) {
      if (!last.schema.includes(col)) out.push(`${last.name}: ${v} uchun ustun yo'q: ${col}`);
    }
  }
  return out;
}

const needs: Needs = { v1: ["full_name"], v3: ["name"] };
const naive: Step[] = [
  { name: "rename", schema: ["name"], running: ["v1"] },
  { name: "rolling", schema: ["name"], running: ["v1", "v3"] },
  { name: "tugadi", schema: ["name"], running: ["v3"] },
];
console.log(findBreaks(naive, needs));
```

```ops test
const NEEDS = { v1: ["full_name"], v2: ["full_name", "name"], v3: ["name"] };
const safePlan = [
  { name: "expand", schema: ["full_name", "name"], running: ["v1"] },
  { name: "rolling v2", schema: ["full_name", "name"], running: ["v1", "v2"] },
  { name: "rolling v3", schema: ["full_name", "name"], running: ["v2", "v3"] },
  { name: "contract", schema: ["name"], running: ["v3"] },
];
check("xavfsiz reja bo'sh massiv beradi", () => JSON.stringify(findBreaks(safePlan, NEEDS)) === "[]");
check("RENAME bir qadamda: oraliq qadamlardagi buzilishlar topiladi", () =>
  JSON.stringify(findBreaks([
    { name: "rename", schema: ["name"], running: ["v1"] },
    { name: "rolling", schema: ["name"], running: ["v1", "v3"] },
    { name: "tugadi", schema: ["name"], running: ["v3"] },
  ], NEEDS)) === JSON.stringify(["rename: v1 uchun ustun yo'q: full_name", "rolling: v1 uchun ustun yo'q: full_name"]));
check("erta contract: v2 hali ishlayotganda full_name o'chirilgan", () =>
  JSON.stringify(findBreaks([{ name: "contract", schema: ["name"], running: ["v2", "v3"] }], NEEDS)) === JSON.stringify(["contract: v2 uchun ustun yo'q: full_name"]));
check("bir versiyaning bir necha ustuni needs tartibida", () =>
  JSON.stringify(findBreaks([{ name: "bo'sh", schema: [], running: ["v2"] }], NEEDS)) === JSON.stringify(["bo'sh: v2 uchun ustun yo'q: full_name", "bo'sh: v2 uchun ustun yo'q: name"]));
check("noma'lum versiya xato tashlaydi", () => {
  try { findBreaks([{ name: "x", schema: ["name"], running: ["v9"] }], NEEDS); } catch (e) { return String(e).includes("noma'lum versiya: v9"); }
  return false;
});
check("ishlayotgan versiya yo'q bo'lsa buzilish yo'q", () => findBreaks([{ name: "bo'sh", schema: [], running: [] }], NEEDS).length === 0);
```

## Qachon qo'llamaslik kerak

- **Kichik, ichki va to'xtash mumkin bo'lgan servis.** Kechasi 5 daqiqalik texnik oyna va Recreate (40-dars) qabul qilinsa, expand va contract ortiqcha murakkablik. Qaror: downtime narxi va ikkala yo'lning ish hajmi.
- **Hali hech kim foydalanmayotgan tuzilma.** Yangi jadval yoki yangi ustunni eski kod bilmasa, expand va contract kerak emas: bu o'zi additive o'zgarish.
- **Katta sxema o'zgarishi tezda.** Yirik jadvalni qayta qurish (tur o'zgartirish, qayta bo'lish) ba'zan boshqa vosita (shadow jadval, onlayn sxema o'zgartirish vositasi) talab qiladi: oddiy expand yetarli emas.
- **Contract'ni "keyin qilamiz" deb abadiy qoldirish.** Eski ustun va trigger texnik qarzga aylanadi: kod egasi va muddat belgilang.
- **Rollback uchun "down" migratsiyalarga ishonish.** Ma'lumot o'zgargan bo'lsa orqaga yozilgan migratsiya uni tiklamaydi. Ishonchli rollback: sxema orqaga mos qoladi va kod qaytadi.

## Production'da

- Har migratsiyada `lock_timeout` (bir necha soniya) va `statement_timeout`; qulf olinmasa job xato bersin va qayta urinsin. `idle in transaction` sessiyalarni monitoring qiling.
- Migratsiya pipeline'da alohida job, `needs` bilan deploy'dan oldin, `concurrency` bilan yagona (33-dars), production uchun tasdiq bilan (37-dars). Muvaffaqiyatsiz migratsiya deploy'ni to'xtatsin.
- Expand bilan contract'ni alohida PR va alohida release qiling. Contract oldidan: eski ustunga hech qanday kod, hisobot va job murojaat qilmasligini loglar bilan tasdiqlang; zaxira nusxa oling (113-dars).
- Backfill: id oralig'i bo'yicha bo'laklar, tezlik cheklovi, replika kechikishini kuzatish, qayta ishga tushirsa xavfsiz (idempotent) so'rov.
- `NOT NULL` va tashqi kalit kabi cheklovlarni oxirgi bosqichda, ma'lumot to'ldirilgach qo'shing; yangi indeksni jadvalni to'smaydigan usul bilan yarating.
- Kodni eski va yangi sxema bilan sinang: preview muhitda v(N-1) kodni yangi sxemada va vN kodni eski sxemada ishga tushirish (kontrakt testlari). Migratsiya fayllari kod bilan birga review'dan o'tsin.
- Rolling, canary va rollback strategiyalaridan (40, 53, 82-darslar) oldin migratsiya rejasi qanday qadamlardan iboratligini ayting: PR tavsifida qadamlar jadvali bo'lsin.
- Migratsiya vaqtini va muvaffaqiyatini o'lchang va deploy tarixiga yozing (DORA, 1-dars).

## Xulosa

- Deploy paytida bir bazadan eski va yangi versiya birga foydalanadi (rolling, canary, rollback), shuning uchun sxemaning har oraliq holati ikkalasiga mos bo'lishi kerak. Real PostgreSQL'da bir qadamli `RENAME` eski so'rovni `column does not exist` bilan buzdi.
- Parallel change: expand (yonma-yon qo'shish), migrate (yozish, o'qish, backfill), contract (eskisini olib tashlash). Contract qaytarib bo'lmaydi va alohida release'da, rollback oynasidan keyin bajariladi.
- `ALTER TABLE` eksklyuziv qulf kutganda undan keyingi oddiy so'rovlar ham navbatda turadi (real tajribada 4,2 soniya): `lock_timeout` va qayta urinish ishlating.
- Backfill sxemadan alohida, id oralig'i bo'yicha bo'laklab va idempotent bo'lsin; dual-write ilovada yoki trigger bilan ta'minlanadi.
- Pipeline'da migratsiya alohida job: additive migratsiya deploy'dan oldin (`needs`), muvaffaqiyatsiz bo'lsa deploy boshlanmaydi; contract kod almashgandan keyin.
