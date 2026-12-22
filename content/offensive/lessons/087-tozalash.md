---
n: 87
slug: tozalash
title: "Engagement'ni tozalash: artefaktlar, akkauntlar va qaytarish"
summary: "Test tugagach mijoz muhitini kelishilgan holatga qaytarish: artefakt reestri yaratilayotgan paytda yuritiladi, akkaunt, guruh a'zoligi, access key va fayllar bog'liqlik tartibida olib tashlanadi, har biri dalil bilan tasdiqlanadi. Mijoz jurnallariga tegilmaydi. Laboratoriyada 4720, 4728, CreateAccessKey va ularning teskari hodisalarini reestr bilan solishtirish."
duration: 45
sources:
  - id: ptes-post
    note: "Post Exploitation bo'limining Cleanup qismi: test paytida ishlatilgan akkaunt va fayllarni olib tashlash, o'zgartirilgan sozlamalarni asl qiymatga qaytarish"
  - id: nist-800-115
    note: "5.2-bo'lim: pentestda tizimga zarar yetishi xavfini to'liq yo'q qilib bo'lmaydi; 5.2.1: testerlar sinov davomida qo'shimcha vosita o'rnatishi mumkin"
  - id: ptes-reporting
    note: "Yakuniy hisobot tuzilishi; tozalash natijasi unga ilova sifatida qo'shiladi"
  - id: ms-audit-policy
    note: "Akkaunt va guruh boshqaruvi audit subkategoriyalari: 4726 (foydalanuvchi o'chirildi), 4729 (global guruhdan chiqarildi)"
quiz:
  - q: "Artefakt reestrini qachon yuritish kerak?"
    options:
      - "Engagement tugagach, jamoa a'zolari eslab qolganlari bo'yicha ro'yxatni tiklaganda"
      - "Faqat kritik topilmaga olib kelgan o'zgarishlar uchun, qolganlari qaytarilmaydi"
      - "Har bir o'zgarishdan oldin yoki darhol keyin, egasi va teskari amali bilan"
      - "Mijoz tozalash hisobotini so'raganda, server loglaridan qayta yig'ib chiqqan holda"
    answer: 2
    explain: "Oxirida tiklashda artefaktlar unutiladi. Reestr o'zgarish paytida yozilsa, tozalash ro'yxat bo'yicha ish bo'ladi va uzilib qolgan engagement'da ham davom ettiriladi."
  - q: "Test akkaunti o'chirildi, lekin uning cloud access key'i haqida hech narsa yozilmagan. Eng to'g'ri harakat?"
    options:
      - "Akkaunt o'chirilgani uchun uning kalitlari ham yo'q deb hisoblab, bandni yopish"
      - "Egasi bilan kalitlar ro'yxatini tekshirib, testda yaratilganini o'chirib, dalil yozish"
      - "Kalit ishlatilgani ko'rinmasligi uchun tegishli CloudTrail yozuvlarini o'chirish"
      - "Kalitni hozircha qoldirib, uni keyingi engagement boshida birga tozalash"
    answer: 1
    explain: "Turli tizimdagi kirish vositalari alohida yashaydi. Har biri o'z egasi va tekshiruvi bilan yopiladi. Jurnallarni o'chirish esa hech qachon tozalash emas."
  - q: "Mijoz: \"Test paytidagi loglarni ham tozalab bering, SIEM toza tursin\" deydi. Pentester nima qiladi?"
    options:
      - "Bajaradi: mijoz tizim egasi bo'lgani uchun uning og'zaki so'rovi yetarli"
      - "Faqat o'z IP manziliga tegishli qatorlarni o'chirib, qolgan jurnalga tegmaydi"
      - "Jurnal xizmatini vaqtincha to'xtatib, keyingi test hodisalarini yozdirmaydi"
      - "Rad etadi: jurnal dalildir, test hodisalari o'chirilmay, belgilanadi"
    answer: 3
    explain: "Jurnalni o'chirish yoki yig'ishni to'xtatish izni yashirishdir va haqiqiy hodisani ham ko'mishi mumkin. Test hodisalari belgilanadi, o'chirilmaydi."
  - q: "`4726` hodisasi `pt-test-01` uchun yozildi. Bu tozalash tugaganini isbotlaydimi?"
    options:
      - "Yo'q: guruh, kalit, fayl va boshqa artefaktlar alohida tekshiriladi"
      - "Ha: akkaunt o'chirilgach, u yaratgan barcha fayl va kalitlar ham avtomatik yo'qoladi"
      - "Ha: hodisadan keyin alert chiqmagan bo'lsa, tozalash to'liq tugagan hisoblanadi"
      - "Yo'q: `4726` akkaunt bloklanganini bildiradi, o'chirilganini umuman tasdiqlamaydi"
    answer: 0
    explain: "Hodisa bitta amalni tasdiqlaydi. Reestrdagi har band o'z dalilini oladi."
  - q: "Test davomida tasodifan noma'lum fayl va noma'lum admin akkaunt topildi. Ular sizning reestringizda yo'q. To'g'ri harakat?"
    options:
      - "Tozalash paytida ularni ham o'chirib, muhitni toza holatda topshirish"
      - "Ularni yakuniy hisobot oxirida qayd qilib, ishni rejadagidek davom ettirish"
      - "Noma'lum akkaunt parolini o'zgartirib, faylni karantin papkasiga ko'chirish"
      - "Tegmasdan, favqulodda aloqa orqali darhol xabar berish kerak"
    answer: 3
    explain: "O'zingiz yaratmagan narsani o'chirish dalilni yo'qotadi. Bu incident response ishi va RoE'dagi aloqa zanjiri ishlaydi."
  - q: "Retest paytida tozalash ham tekshirilishi uchun hisobotga nima kiradi?"
    options:
      - "Artefaktlar ro'yxati, har birining holati, dalili, sanasi va ochiq qolganlari"
      - "Tozalash bajarilgani va barcha o'zgarishlar qaytarilgani haqidagi umumiy tasdiq jumlasi"
      - "Pentester kompyuteridagi buyruqlar tarixining to'liq, tartiblanmagan va izohsiz nusxasi"
      - "Hech narsa: tozalash pentest jamoasining ichki ishi bo'lib, mijozga hisobot qilinmaydi"
    answer: 0
    explain: "Mijoz o'zi tekshira olishi kerak. Ochiq qolgan band egasi va muddati bilan ko'rsatiladi."
task:
  title: "Yopilmagan artefaktlarni topish"
  prompt: |
    `openItems(register, events)` funksiyasini yozing. `register` - yaratilgan artefaktlar: `id`, `kind` (`"account"`, `"membership"`, `"key"`, `"file"`), `name`, `createdAt`. `events` - tozalash dalillari: `kind`, `name`, `t`, `verified`. Artefakt yopilgan hisoblanadi, agar unga mos (`kind` va `name` teng) dalil bo'lsa, `verified` true bo'lsa va dalil vaqti yaratilishdan keyin (`t > createdAt`) bo'lsa. Funksiya yopilmagan artefaktlarning `id` larini reestr tartibida qaytaradi.
  lang: ts
  starter: |
    type Artifact = { id: string; kind: string; name: string; createdAt: number };
    type Proof = { kind: string; name: string; t: number; verified: boolean };

    function openItems(register: Artifact[], events: Proof[]): string[] {
      // TODO: tur, nom, tasdiq va vaqtni tekshiring
      return register.filter((a) => !events.some((e) => e.name === a.name)).map((a) => a.id);
    }

    const reg = [{ id: "A1", kind: "account", name: "pt-test-01", createdAt: 100 }];
    console.log(openItems(reg, [{ kind: "account", name: "pt-test-01", t: 200, verified: false }]).join(", "));
  solution: |
    type Artifact = { id: string; kind: string; name: string; createdAt: number };
    type Proof = { kind: string; name: string; t: number; verified: boolean };

    function openItems(register: Artifact[], events: Proof[]): string[] {
      return register
        .filter((a) => !events.some((e) => e.kind === a.kind && e.name === a.name && e.verified && e.t > a.createdAt))
        .map((a) => a.id);
    }

    const reg = [{ id: "A1", kind: "account", name: "pt-test-01", createdAt: 100 }];
    console.log(openItems(reg, [{ kind: "account", name: "pt-test-01", t: 200, verified: false }]).join(", "));
  solutionNotes: |
    - Tur ham tekshiriladi: akkaunt bilan bir nomdagi fayl yoki a'zolik alohida artefakt.
    - `verified` bo'lmagan yozuv niyat yoki da'vo, dalil emas.
    - Yaratilishdan oldingi o'chirish hodisasi boshqa, eski obyektga tegishli bo'lishi mumkin.
    - Bitta artefakt uchun bir nechta yozuv bo'lsa, bittasi shartlarga mos kelsa yetarli.
  checklist:
    - "tur va nom birga solishtiriladi"
    - "tasdiqlanmagan yozuv yopmaydi"
    - "yaratilishdan oldingi yozuv hisobga olinmaydi"
    - "natija reestr tartibida"
---

## Muammo

Uch oy oldin tugagan pentestdan keyin Avtopark administratori `Domain Admins` guruhida `pt-test-01` degan akkauntni topadi. Uni kim yaratgani noma'lum, parolini kim bilishi ham. Pentest xavfsizlikni oshirishi kerak edi, endi esa o'zi yangi kirish nuqtasi qoldirgan. Ikkinchi uchraydigan holat: web ilovada test paytida yaratilgan yozuvlar mijoz hisobotlariga tushib ketadi yoki test access key'i hech qachon o'chirilmaydi.

Uchinchi holat teskari yo'nalishda: pentester "tozalik" uchun jurnallarni o'chiradi yoki yig'ishni to'xtatadi. Bu tozalash emas, izni yo'qotish: keyin haqiqiy hodisani test faoliyatidan ajratib bo'lmaydi.

## Asosiy g'oya

### Tozalash nimani anglatadi

PTES'ning Post Exploitation bo'limidagi Cleanup qismi uch yo'nalishni aytadi: test paytida ishlatilgan akkaunt va fayllarni olib tashlash, o'zgartirilgan sozlama va ilova parametrlarini asl qiymatga qaytarish va test davomida qo'shilgan kirish usullarini olib tashlash. NIST SP 800-115 pentest paytida tizimga zarar yetishi xavfini to'liq yo'q qilib bo'lmasligini va testerlar sinov davomida qo'shimcha vosita o'rnatishi mumkinligini aytadi. Shuning uchun har o'rnatilgan va yaratilgan narsa hisobga olinishi kerak.

Qoida oddiy: **tester o'zi yaratgan yoki o'zgartirgan narsani qaytaradi, mijozning dalilini o'zgartirmaydi.** Jurnallar, alertlar va SIEM yozuvlari o'z joyida qoladi. Ular test davomida ham, keyin ham auditning bir qismi.

### Artefakt reestri

Reestr tozalashning asosi va engagement boshidan yuritiladi:

| Maydon | Misol |
|---|---|
| Id | `A2` |
| Tur | guruh a'zoligi |
| Obyekt | `pt-test-01`, `Domain Admins` |
| Tizim | `corp.avtopark.test` |
| Yaratilgan vaqt va band | 2026-03-02, `T1098` |
| Teskari amal | a'zolikni olib tashlash |
| Egasi | `a.karimov` |
| Dalil | `4729` yoki ro'yxat tekshiruvi |

Reestrga parol, kalit sirlari yoki token yozilmaydi: identifikator yetarli (7 va 8-darslar).

### Qaysi artefaktlar unutiladi

Akkaunt va guruh odatda esda qoladi, chunki ular ro'yxatda ko'rinadi. Unutiladiganlari boshqalar: ilova ichida yaratilgan test buyurtmasi yoki foydalanuvchisi, yuklangan test fayli, qo'shilgan access key, vaqtincha ochilgan firewall qoidasi, pentester manzili uchun yozilgan istisno, mijoz bergan test akkauntining o'zi, o'zgartirilgan log darajasi, test uchun yuborilgan ma'lumot nusxasi. Oxirgisi alohida e'tibor talab qiladi: pentester kompyuterida saqlanayotgan dalil ham artefakt. U RoE'da kelishilgan muddatgacha shifrlangan holda saqlanadi, keyin yo'q qilinadi va bu tasdiqlanadi (NIST SP 800-115 da ham ma'lumotni yo'q qilish alohida band sifatida bor, 91-dars).

Shuning uchun reestrga faqat mijoz tizimidagi o'zgarishlar emas, engagement davomida paydo bo'lgan hamma narsa yoziladi va har biriga "qayerda, kim, qachongacha" savollari beriladi.

### Kick-off paytida kelishiladigan narsalar

Tozalash test boshida rejalashtiriladi: qaytarishni kim bajaradi (tester yoki mijoz administratori), qaysi huquq bilan, test akkauntlari qanday nomlanadi, qachongacha yopiladi va tasdiqni kim imzolaydi. Test huquqlariga muddat qo'yish (masalan akkaunt uchun amal qilish sanasi) foydali qo'shimcha himoya: tozalashda xato bo'lsa ham, kirish o'zi tugaydi. Lekin muddat o'chirish o'rnini bosmaydi, chunki muddati tugagan akkaunt ham katalogda qoladi.

## Chuqurroq: tartib va tasdiqlash

### Bog'liqlik tartibi

Artefaktlar bir-biriga bog'liq, shuning uchun tartib muhim. Odatda avval kirish beradigan narsa yopiladi: guruh a'zoligi va imtiyoz, keyin kalit va sessiyalar, keyin akkauntning o'zi, so'ng fayl va sozlamalar. Kalit uchun avval faolsizlantirish, ta'sir yo'qligini tekshirib, keyin o'chirish qulay. Akkauntni o'chirishdan oldin uning egaligidagi obyektlar (fayl, rejalashtirilgan vazifa) ro'yxati olinadi, aks holda ular egasiz qoladi.

Production'ga ta'sir qilishi mumkin bo'lgan qaytarish (masalan sozlamani asliga keltirish) mijozning change jarayoni bilan bajariladi. Asl qiymatni o'zgartirishdan **oldin** yozib oling: aks holda "asliga qaytarish" taxminga aylanadi.

### Nima bilan tasdiqlanadi

| Artefakt | Dalil |
|---|---|
| Domen akkaunti | `4726` hodisasi va katalogda yo'qligi |
| Global guruh a'zoligi | `4729` va guruh a'zolari ro'yxati |
| Lokal guruh a'zoligi | `4733` va ro'yxat |
| Cloud access key | `DeleteAccessKey` CloudTrail yozuvi va foydalanuvchi kalitlari ro'yxati |
| Fayl yoki vazifa | tizim egasi tekshiruvi, ro'yxatda yo'qligi |
| Ilova ma'lumoti | test yozuvlari so'rovi bo'sh |

Hodisa va holat tekshiruvi birga olinadi: hodisa amal bajarilganini, holat tekshiruvi natijani ko'rsatadi. Audit subkategoriyasi yoqilmagan bo'lsa (86-dars), `4726` va `4729` umuman yozilmaydi; unda holat tekshiruvi yagona dalil va bu hisobotda ko'rsatiladi.

### Uzilib qolgan engagement

Test favqulodda to'xtasa (haqiqiy hodisa, production ta'siri, ruxsat bekor qilinishi), tozalash rejasi bekor bo'lmaydi. Lekin hodisa tergovi boshlangan tizimda o'zgartirish qilishdan oldin incident response rahbari bilan kelishiladi: u ba'zi artefaktlarni dalil sifatida saqlashni so'rashi mumkin. Bunda reestr "ochiq, sababi va egasi" holatida topshiriladi.

### Tozalash hisobotining shakli

Tozalash natijasi bitta jadval va ikki jumla bilan beriladi. Jadvalda har artefakt uchun holat uch qiymatdan biri: "yopilgan" (dalil bilan), "ochiq" (sabab, egasi, muddat bilan) va "mijozga topshirilgan" (mijoz o'zi bajaradigan ishlar). Jumlalardan biri nechta artefakt yaratilgani va nechtasi yopilganini, ikkinchisi ochiq qolganlarning xavfini aytadi. "Barchasi tozalandi" degan yagona jumla tekshirib bo'lmaydigan da'vo.

Masalan: "`A3`, `ci-deployer` foydalanuvchisiga qo'shilgan access key: ochiq. Sabab: cloud administratori ta'tilda. Egasi: bo'lim rahbari. Muddat: 2026-03-09. Vaqtinchalik chora: kalit faolsizlantirilgan." Bunda o'quvchi xavfni ham, keyingi qadamni ham ko'radi.

### Reestrni jurnal bilan solishtirish

Reestr odam qo'lida yuritiladi, demak unda ham xato bo'ladi. Shuning uchun test oxirida teskari tekshiruv qilinadi: test akkauntlari va pentester manzillari bo'yicha audit jurnalidan barcha yaratish va o'zgartirish hodisalari olinadi va har biri reestr bandiga bog'lanadi. Bandsiz qolgan hodisa ikki narsadan biri: yozib qo'yish unutilgan artefakt yoki pentesterga tegishli bo'lmagan harakat. Birinchisi reestrga qo'shiladi va yopiladi, ikkinchisi darhol mijozga xabar qilinadi.

## Misol: yaratilgan va olib tashlanganni solishtirish

> **Ta'lim maqsadida.** Test akkaunti, guruh a'zoligi va access key yaratish faqat kursning o'ylab topilgan laboratoriyasida emulyatsiya qilinadi; real tizimda egasining yozma ruxsati kerak. Ruxsatsiz o'zgartirish Jinoyat kodeksining 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). 2-dars.

Laboratoriyada uchta holat o'zgartiruvchi band bajariladi. Model haqiqiy akkaunt yaratmaydi, faqat himoyachi ko'radigan hodisani yozadi. Keyin mijoz administratorining qaytarish amallarini hodisa sifatida qo'shamiz (model ularni o'zi bajarmaydi) va ikkala tomonni solishtiramiz. Bittasi ataylab unutiladi.

```pt run
const lab = pt.lab({ engagement: {
  scope: { include: ["*.avtopark.test", "ad:corp.avtopark.test", "cloud:111122223333"] }, allow: ["emulation"],
} });
const plan = lab.purple.plan(["T1136.002", "T1098", "T1098.001"]);
lab.purple.emulate(plan);
lab.eng.advance(60);
const dc = (eventId: number, data: object) =>
  lab.eng.emit({ source: "dc", kind: "security", host: "dc01.corp.avtopark.test", data: { eventId, ...data } });
dc(4729, { memberName: "CN=pt-test-01", targetUserName: "Domain Admins", subjectUserName: "a.karimov" });
dc(4726, { targetUserName: "pt-test-01", subjectUserName: "a.karimov" });
pt.table(lab.eng.telemetry.map((e: { time: string; source: string; data: Record<string, unknown> }) => ({
  vaqt: e.time, manba: e.source, hodisa: e.data.eventId ?? e.data.eventName,
  obyekt: e.data.memberName ?? e.data.targetUserName ?? "-",
})));
const seen = lab.eng.telemetry.map((e: { data: Record<string, unknown> }) => String(e.data.eventId ?? e.data.eventName));
const pairs = [["4720", "4726", "akkaunt"], ["4728", "4729", "a'zolik"], ["CreateAccessKey", "DeleteAccessKey", "access key"]];
for (const [made, undone, nom] of pairs)
  console.log(nom.padEnd(11), seen.includes(made) ? "yaratilgan" : "-", seen.includes(undone) ? "yopilgan" : "OCHIQ");
```

```text
 vaqt             | manba      | hodisa          | obyekt
------------------+------------+-----------------+---------------
 2026-03-02 09:05 | dc         | 4720            | pt-test-01
 2026-03-02 09:20 | dc         | 4728            | CN=pt-test-01
 2026-03-02 09:35 | cloudtrail | CreateAccessKey | -
 2026-03-02 10:45 | dc         | 4729            | CN=pt-test-01
 2026-03-02 10:45 | dc         | 4726            | pt-test-01
akkaunt     yaratilgan yopilgan
a'zolik     yaratilgan yopilgan
access key  yaratilgan OCHIQ
```

Akkaunt va a'zolik yopilgan, access key ochiq. Buni xotiradagi ro'yxatga tayanib emas, hodisalar va reestrni solishtirib topdik. Real ishda `DeleteAccessKey` yozuvi CloudTrail'dan olinadi va foydalanuvchining kalitlar ro'yxati bilan tasdiqlanadi. Jadvaldagi hodisalar o'chirilmaydi: ular hisobot ilovasi.

Holat o'zgarishlari alert ham berishi kerak. Test akkauntini yaratish va imtiyozli guruhga qo'shish himoyachida ko'rindimi?

```pt run
const lab = pt.lab({ engagement: {
  scope: { include: ["ad:corp.avtopark.test", "cloud:111122223333", "*.avtopark.test"] }, allow: ["emulation"],
} });
const plan = lab.purple.plan(["T1136.002", "T1098", "T1098.001"]);
lab.purple.emulate(plan);
pt.detect.printAlerts(pt.detect.run(pt.detect.library(), lab.eng.telemetry));
lab.eng.printLog();
```

```text
 vaqt             | daraja | qoida                                             | guruh | soni | attack
------------------+--------+---------------------------------------------------+-------+------+-----------
 2026-03-02 09:05 | medium | Yangi domen akkaunti (4720)                       |       | 1    | T1136.002
 2026-03-02 09:20 | high   | Imtiyozli guruhga a'zo qo'shildi (4728/4732/4756) |       | 1    | T1098
 2026-03-02 09:35 | high   | Cloud: tashqi IP'dan yangi access key             |       | 1    | T1098.001
 vaqt             | amal      | nishon                  | natija | izoh
------------------+-----------+-------------------------+--------+---------------
 2026-03-02 09:00 | emulation | dc01.corp.avtopark.test | ok     | P01 T1136.002
 2026-03-02 09:15 | emulation | dc01.corp.avtopark.test | ok     | P02 T1098
 2026-03-02 09:30 | emulation | cloud:111122223333      | ok     | P03 T1098.001
```

Uchala o'zgarish ham alert berdi. Tozalashdan keyin SOC bu alertlarni "test, reestr bandi tasdiqlangan" izohi bilan yopadi, o'chirmaydi. Logbook emulyatsiya vaqtlarini beradi, shuning uchun har alertni reja bandiga bog'lash mumkin.

### Mashq: yopilmagan artefaktlar

`openItems` funksiyasini to'ldiring. Faqat tasdiqlangan, yaratilishdan keyingi va turi hamda nomi mos dalil artefaktni yopadi.

```pt run
type Artifact = { id: string; kind: string; name: string; createdAt: number };
type Proof = { kind: string; name: string; t: number; verified: boolean };

function openItems(register: Artifact[], events: Proof[]): string[] {
  // TODO: tur, nom, tasdiq va vaqtni tekshiring
  return register.filter((a) => !events.some((e) => e.name === a.name)).map((a) => a.id);
}

const reg = [{ id: "A1", kind: "account", name: "pt-test-01", createdAt: 100 }];
console.log(openItems(reg, [{ kind: "account", name: "pt-test-01", t: 200, verified: false }]).join(", "));
```

```pt test
const items = [
  { id: "A1", kind: "account", name: "pt-test-01", createdAt: 100 },
  { id: "A2", kind: "membership", name: "pt-test-01", createdAt: 110 },
  { id: "A3", kind: "key", name: "ci-deploy-test", createdAt: 120 },
];
const proof = (kind: string, name: string, t = 200, verified = true) => ({ kind, name, t, verified });
const all = [proof("account", "pt-test-01"), proof("membership", "pt-test-01"), proof("key", "ci-deploy-test")];
check("hammasi yopilgan", () => openItems(items, all).length === 0);
check("tur ham solishtiriladi", () => openItems(items, [proof("account", "pt-test-01")]).join() === "A2,A3");
check("tasdiqlanmagan yozuv yopmaydi", () => openItems(items, [proof("account", "pt-test-01", 200, false), all[1], all[2]]).join() === "A1");
check("yaratilishdan oldingi yozuv hisobga olinmaydi", () => openItems(items, [all[0], all[1], proof("key", "ci-deploy-test", 90)]).join() === "A3");
check("bo'sh dalil ro'yxati", () => openItems(items, []).join() === "A1,A2,A3");
```

### Tez-tez uchraydigan xatolar

Birinchisi: test akkauntini o'chirish o'rniga faqat parolini almashtirish. Akkaunt, uning guruhlari va unga bog'langan kalitlar joyida qoladi. Ikkinchisi: nom bo'yicha o'chirish. `test` so'zi bor hamma obyektni ommaviy o'chirish mijozning o'z sinov muhitini buzishi mumkin. Uchinchisi: tozalashni hisobot topshirilgandan keyinga qoldirish. Bu orada kirish vositalari ochiq turadi va mas'ul odam boshqa ishga o'tib ketadi. To'rtinchisi: tasdiqni "o'chirdim" degan xabar bilan cheklash. Ikkinchi odam yoki avtomatik so'rov holatni ko'rmaguncha band ochiq hisoblanadi.

### Avtopark misolida tartib

Faraz qilaylik, engagement davomida to'rt narsa paydo bo'ldi: `pt-test-01` akkaunti, uning `Domain Admins` a'zoligi, `ci-deployer` uchun qo'shimcha kalit va web ilovadagi test buyurtmasi. Yopish tartibi: avval a'zolik olib tashlanadi, chunki u eng katta imtiyoz; keyin kalit faolsizlantiriladi va CI ishlayotgani tekshiriladi, so'ng o'chiriladi; keyin akkaunt o'chiriladi; oxirida ilova egasi test buyurtmasini hisob-kitobga tushmaganini tekshirib yopadi. Har qadamdan keyin dalil yoziladi. Agar ikkinchi qadamda CI to'xtab qolsa, demak o'chirilmoqchi bo'lgan kalit testga tegishli emas: faolsizlantirishni qaytarish mumkin, o'chirishni esa yo'q. Shuning uchun qaytarib bo'ladigan amal har doim qaytarib bo'lmaydiganidan oldin turadi.

## Qachon qo'llamaslik kerak

**O'zingiz yaratmagan narsani "tozalamang".** Noma'lum akkaunt, fayl yoki jarayon haqiqiy hujum izi bo'lishi mumkin. Darhol favqulodda aloqaga xabar bering (3-dars).

**Jurnallar, alertlar va audit sozlamalariga tegmang.** Ularni o'chirish, o'zgartirish yoki yig'ishni to'xtatish tozalash emas. Mijoz shuni so'rasa ham, tushuntirib rad eting; saqlash siyosati uning o'z jarayoni.

**Ruxsatsiz qaytarish ham o'zgartirish.** Test tugagach kirish huquqi ham tugaydi. Unutilgan artefakt topilsa, qo'ng'iroq qilib mijoz bilan birga, yozma ruxsat bilan yopiladi.

**Egasiz o'chirish xavfli.** Test akkaunti deb ko'ringan narsa mijozning o'z akkaunti bo'lishi mumkin. Belgi (`pt-` prefiksi) emas, reestr qaror qiladi.

## Himoyachi nuqtai nazaridan

Mijoz tozalashni o'zi tekshiradi: reestrdagi har band bo'yicha katalog, cloud IAM va host ro'yxatlari, hodisalar (`4726`, `4729`, `4733`, `DeleteAccessKey`) va ochiq qolgan bandlar. Test tugagandan keyin ham ma'lum bir muddat test belgilari bilan faollikni alert qiling: tozalangan akkaunt yoki kalit ishlatilsa, bu hodisa. Test davrida o'zgartirilgan istisnolar (masalan SIEM'dagi vaqtinchalik filtr) ham qaytarilsin: ular reestrning alohida bandi.

Yakuniy hisobotga tozalash ilovasi qo'shiladi: artefakt, holati (yopilgan, ochiq, mijozga topshirilgan), dalil, sana va egasi (88-dars). Ochiq band "qoldiq xavf" sifatida ochiq yoziladi va retest'da tekshiriladi (93-dars).

Mijoz uchun yana bir foydali savol: shu artefaktlarni kim va qancha vaqtda o'zi topardi? Imtiyozli guruhlar va access key'lar davriy ko'rib chiqilsa, unutilgan narsa uch oy emas, bir hafta ichida ochiladi. Shu sababli tavsiyalarga guruh a'zoligi va kalitlarni muntazam qayta ko'rish jarayoni ham qo'shiladi.

## Xulosa

- Tozalash reestrdan boshlanadi: har o'zgarish yaratilgan paytda teskari amali va egasi bilan yoziladi.
- Kirish beradigan artefaktlar birinchi yopiladi; asl qiymat o'zgarishdan oldin saqlanadi.
- Hodisa va holat tekshiruvi birga dalil; audit yoqilmagan bo'lsa, buni ochiq yozing.
- Mijoz jurnallari o'zgartirilmaydi va o'chirilmaydi.
- O'zingiz yaratmagan narsaga tegmang, xabar bering.
- Keyingi dars natijalarni hisobot tuzilishiga soladi.
