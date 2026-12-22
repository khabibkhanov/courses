---
n: 72
slug: privilege-escalation
title: "Privilege escalation nima: lokal va domen darajasi"
summary: "Privilege escalation ta'rifi (ATT&CK TA0004), vertikal va gorizontal turlari, lokal, domen va cloud darajalari, zaiflik va noto'g'ri konfiguratsiya farqi. Modul usuli: konfiguratsiya auditi, ya'ni yuqori huquqli jarayon past huquqli akkaunt boshqaradigan narsaga qayerda ishonishini topish. Laboratoriyada app01 va ws-103 auditi, topilma tuzilmasi va auditning o'zi qoldiradigan iz."
duration: 45
sources:
  - id: attack-ta0004
    note: "Privilege Escalation taktikasi ta'rifi: tizim yoki tarmoqda yuqoriroq ruxsat olishga urinish; zaiflik va noto'g'ri konfiguratsiyalardan foydalanish; persistence bilan kesishishi"
  - id: nist-800-115
    note: "2-3-bob (review texnikalari: konfiguratsiya, ruleset va loglarni ko'rib chiqish), 5.2-bo'lim (pentestning attack bosqichi: kirish olish, imtiyozni oshirish)"
  - id: cis-benchmarks
    note: "Operatsion tizimlar uchun konsensus asosidagi xavfsiz konfiguratsiya tavsiyalari"
quiz:
  - q: "Pentest'da `s.tursunov` akkaunti bilan boshqa oddiy xodim `deploy` akkauntining uy katalogidagi faylni o'qish mumkinligi aniqlandi. Bu qaysi turga kiradi?"
    options:
      - "Vertikal: ruxsat xatosi tufayli olingan har qanday kirish huquq oshirish hisoblanadi"
      - "Gorizontal: huquq darajasi oshmadi, lekin boshqa akkauntning resursiga kirildi"
      - "Domen darajasi: ikkala akkaunt ham xodimlarniki va bitta tashkilotga tegishli"
      - "Privilege escalation emas: root yoki administrator huquqi olinmagani uchun"
    answer: 1
    explain: "Vertikal oshirishda daraja ko'tariladi (oddiy foydalanuvchidan root yoki administratorga). Gorizontalda daraja o'sha, lekin boshqa subyektning ma'lumoti yoki huquqi qo'lga o'tadi. Root olinmagani uni ahamiyatsiz qilmaydi: o'sha faylda boshqa tizim paroli bo'lishi mumkin."
  - q: "app01 auditida ikki narsa topildi: eskirgan `sudo` paketi va `root` cron chaqiradigan, `developers` guruhi yozadigan skript. Ular orasidagi asosiy farq nima?"
    options:
      - "Birinchisi dasturdagi zaiflik (patch yopadi), ikkinchisi konfiguratsiya xatosi"
      - "Birinchisi haqiqiy topilma, ikkinchisi esa hisobotga kirmaydigan yaxshilash tavsiyasi"
      - "Ikkalasi ham dastur zaifligi: paketlarni to'liq yangilash ikkalasini ham yopib beradi"
      - "Birinchisi darhol topilma, ikkinchisi ekspluatatsiya qilingandan keyin topilma bo'ladi"
    answer: 0
    explain: "Zaiflikda kod noto'g'ri ishlaydi va tuzatish vendor patch'i. Konfiguratsiya xatosida hamma dastur hujjatdagidek ishlaydi, lekin ruxsatlar noto'g'ri berilgan; to'liq yangilangan serverda ham qoladi. Konfiguratsiya topilmasi dalil bilan o'zi topilma, ekspluatatsiya talab qilmaydi."
  - q: "Auditda root huquqidagi servis `ingest` akkaunti egasi bo'lgan skriptni ishga tushirishi ko'rindi. Hisobotda eng to'g'ri dalil qaysi?"
    options:
      - "Skriptni o'zgartirib, root nomidan buyruq ishga tushirilgani tasvirlangan skrinshot"
      - "Serverda fayl ruxsatlari noto'g'ri berilgani va ularni ko'rib chiqish kerakligi haqida xulosa"
      - "`ExecStart`, `User=` yo'qligi, skript egasi, mode'i va kim yoza olishi"
      - "Audit vositasi chiqargan jiddiylik bahosi va u taklif qilgan tuzatish matni"
    answer: 2
    explain: "Ishonch zanjirining har bo'g'ini hujjatlanadi: kim yuqori huquqda ishlaydi, nimani bajaradi, uni kim o'zgartira oladi. Skriptni o'zgartirish production'da holatni buzadi va odatda RoE tashqarisida. Vosita bahosi dalil emas."
  - q: "Kompaniyada lokal audit toza, lekin Domain Admin akkaunti oddiy ofis kompyuteriga kirib ishlaydi. Bu nega privilege escalation riski?"
    options:
      - "Risk emas: ofis kompyuteridagi lokal audit toza bo'lsa, unga kirgan akkaunt ham xavfsiz"
      - "Windows domen administratorining ish stansiyasiga kirishini taqiqlaydi, buzilsa xato chiqadi"
      - "Kompyuter eskirgan bo'lsagina risk: yangilangan hostda kirish ma'lumotini olib bo'lmaydi"
      - "Hostni nazorat qilgan subyekt yuqori kirish ma'lumotini olib, domen darajasiga ko'tarilishi mumkin"
    answer: 3
    explain: "Domen darajasidagi oshirish ko'pincha bitta hostdagi zaiflikdan emas, huquqlar va kirishlar munosabatidan chiqadi. Shu sababli tiering (62-dars) yuqori darajali akkauntlarni past darajali hostlardan ajratadi."
  - q: "Konfiguratsiya auditi uchun mijozdan autentifikatsiyali o'qish kirishini so'rash nimani beradi?"
    options:
      - "Yozma ruxsatsiz ham auditni davom ettirishni qonuniy qiladigan asosni beradi"
      - "sudoers, unit va ACL'larni to'liq ko'rishni, ya'ni taxmin o'rniga aniq dalilni"
      - "Topilgan har bir xatoni ekspluatatsiya qilib isbotlash majburiyatini beradi"
      - "Audit harakatlarini logga tushirmasdan, yashirin bajarish imkoniyatini beradi"
    answer: 1
    explain: "Tashqaridan sozlamalar ko'rinmaydi. O'qish huquqi bilan audit tezroq, xavfsizroq va to'liqroq. Ruxsat baribir yozma bo'lishi kerak, audit harakatlari ham logda qoladi."
  - q: "Audit harakatlari himoyachi tomonida qanday ko'rinishi kerak?"
    options:
      - "Loglarda umuman ko'rinmasligi kerak, aks holda audit sifatsiz o'tgan hisoblanadi"
      - "Topilma tasdiqlangandagina logga tushishi, boshqa harakatlar yozilmasligi kerak"
      - "Kelishilgan akkaunt va vaqtda loglarda ko'rinishi, SOC buni oldindan bilishi kerak"
      - "Firewall logida ko'rinishi yetarli, host loglari audit vaqtida o'chirib qo'yiladi"
    answer: 2
    explain: "Audit yashirin ish emas. Alohida akkaunt, oyna va logbook hodisalarni deconfliction qilishga (3-dars) va haqiqiy hujumni ajratishga imkon beradi."
task:
  title: "Imtiyoz oshirish turini aniqlash"
  prompt: |
    `escalation(from, to)` funksiyasini yozing. Subyektda `level` (0 oddiy foydalanuvchi, 1 lokal administrator yoki root, 2 domen yoki cloud administratori) va `account` bor. Qoidalar:

    - `to.level > from.level` va `to.level` 2 bo'lsa: `"domen"`
    - `to.level > from.level` (qolgan holatlar): `"lokal"`
    - daraja oshmasa, lekin `account` boshqa bo'lsa va `to.level === from.level`: `"gorizontal"`
    - qolgan holatlar (o'zi yoki pastroq daraja): `"oshirish emas"`

    Natijani `check` testlari tekshiradi.
  lang: ts
  starter: |
    type Subject = { account: string; level: 0 | 1 | 2 };

    function escalation(from: Subject, to: Subject): "lokal" | "domen" | "gorizontal" | "oshirish emas" {
      // TODO: daraja va akkauntni solishtiring
      return to.level === 2 ? "domen" : "lokal";
    }

    console.log(escalation({ account: "s.tursunov", level: 0 }, { account: "root", level: 1 }));
    console.log(escalation({ account: "s.tursunov", level: 0 }, { account: "deploy", level: 0 }));
  solution: |
    type Subject = { account: string; level: 0 | 1 | 2 };

    function escalation(from: Subject, to: Subject): "lokal" | "domen" | "gorizontal" | "oshirish emas" {
      if (to.level > from.level) return to.level === 2 ? "domen" : "lokal";
      if (to.level === from.level && to.account !== from.account) return "gorizontal";
      return "oshirish emas";
    }

    console.log(escalation({ account: "s.tursunov", level: 0 }, { account: "root", level: 1 }));
    console.log(escalation({ account: "s.tursunov", level: 0 }, { account: "deploy", level: 0 }));
  solutionNotes: |
    - Avval daraja oshgani tekshiriladi: faqat shunda natija lokal yoki domen bo'ladi.
    - Domen darajasidagi subyektning o'z darajasida qolishi "domen" oshirishi emas.
    - Gorizontal holatda akkaunt nomi boshqa bo'lishi shart.
    - Real hisobotda daraja bitta son emas: host, domen va cloud huquqlari alohida yoziladi.
  checklist:
    - "daraja oshmasa lokal yoki domen qaytmaydi"
    - "level 2 ga chiqish domen"
    - "bir xil daraja va boshqa akkaunt gorizontal"
    - "o'zi yoki pastroq daraja oshirish emas"
---

## Muammo

Mijoz so'raydi: "Tashqi perimetrni tekshirdingiz, yaxshi. Endi ayting: xodimning akkaunti fishing bilan ketsa yoki web ilovadagi xato orqali serverda oddiy foydalanuvchi huquqi olinsa, keyin nima bo'ladi?" Bu savolga port skani javob bermaydi. Javob serverning ichida: kim `sudo` ishlata oladi, qaysi skriptni `root` bajaradi, qaysi fayllarda parol yotibdi, qaysi paket yangilanmagan.

Bu yerda ikki xil xato uchraydi. Birinchisi: audit "server yangilangan, demak xavfsiz" deb yopiladi, holbuki muammo paketda emas, ruxsatlarda. Ikkinchisi: pentester isbot kerak deb production serverda imtiyozni haqiqatan oshirib ko'radi, faylni o'zgartiradi, servisni qayta ishga tushiradi va buni qaytarishni unutadi. Kursning 9-moduli ikkala xatodan qochadigan usulni o'rgatadi: **konfiguratsiya auditi**. Topilma, dalil, nega xavfli, qanday tuzatiladi va qanday aniqlanadi. Imtiyozni oshirish qadamlari kursda yo'q.

Modul 72-79 darslardan iborat: avval umumiy model, keyin Linux (73-75), Windows (76-77), saqlangan sirlar (78) va mustahkamlash (79). Oldingi modullarda cloud va Kubernetes huquqlarini tahlil qildingiz (66, 70 va 71-darslar); u yerdagi savol ham shu edi: kichik huquq qayergacha olib boradi.

## Asosiy g'oya

### Ta'rif va turlari

MITRE ATT&CK `TA0004` Privilege Escalation taktikasini raqib tizim yoki tarmoqda yuqoriroq ruxsat olishga urinishi deb ta'riflaydi. Keng tarqalgan yo'llar sifatida tizim zaifliklari, noto'g'ri konfiguratsiyalar va zaif joylar ko'rsatiladi. Taktika persistence bilan ko'p kesishadi: bitta mexanizm (masalan, servis fayli) ham saqlanib qolishga, ham yuqori huquqda ishlashga xizmat qilishi mumkin.

Ikki o'q bo'yicha ajratamiz.

**Daraja bo'yicha.** Vertikal oshirishda oddiy foydalanuvchi `root`, `SYSTEM` yoki administrator huquqiga chiqadi. Gorizontal oshirishda daraja o'zgarmaydi, lekin boshqa akkauntning resursi yoki huquqi qo'lga o'tadi. Web'dagi IDOR (42-dars) gorizontalning, oddiy foydalanuvchining admin funksiyasini chaqirishi esa vertikalning misoli.

**Qamrov bo'yicha.**

| Daraja | Maqsad | Huquq qayerda qaror qilinadi | Kurs darslari |
|---|---|---|---|
| Lokal Linux | `root` | fayl mode'i, egalik, capability, `sudoers`, systemd | 73-75 |
| Lokal Windows | `SYSTEM` yoki lokal administrator | ACL, servis huquqlari, token, UAC, siyosat | 76-77 |
| Domen | Domain Admin va unga teng huquqlar | AD ACL, guruhlar, delegatsiya, service account | 55-64 |
| Cloud va klaster | akkaunt administratori, `cluster-admin` | IAM policy, rol, RBAC | 66, 70 |

Darajalar bir-biriga ulanadi. Lokal administrator bo'lgan host'da domen akkauntining kirish ma'lumoti bo'lsa, lokal topilma domen riskiga aylanadi. Server roliga keng IAM ruxsati berilgan bo'lsa, serverdagi oddiy kod bajarilishi cloud riskiga aylanadi. Shu sababli hisobot topilmalarni zanjir sifatida ko'rsatadi (36-darsdagi hujum yo'li).

### Zaiflik va noto'g'ri konfiguratsiya

Ikki manba bor va ular har xil tuzatiladi:

- **Zaiflik**: dastur yoki kernel kodi noto'g'ri ishlaydi. ATT&CK buni `T1068` Exploitation for Privilege Escalation deb belgilaydi. Tuzatish: vendor patch'i (75-dars). Audit versiyani tekshiradi, ekspluatatsiya qilmaydi.
- **Noto'g'ri konfiguratsiya**: hamma dastur hujjatdagidek ishlaydi, lekin ruxsat ortiqcha berilgan. Tuzatish: ruxsatni toraytirish. To'liq yangilangan serverda ham qoladi.

Real engagement'larda ikkinchi guruh ko'p uchraydi va uni topish uchun exploit kerak emas: sozlamani o'qish yetadi.

## Chuqurroq: ishonch zanjiri va audit modeli

### Bitta savol

Deyarli har lokal topilma bir xil tuzilishga ega: **yuqori huquqli jarayon past huquqli subyekt boshqara oladigan narsaga ishonadi**. Audit shu zanjirni qidiradi:

```mermaid
flowchart LR
  A["Past huquqli akkaunt"] -->|o'zgartira oladi| B["Fayl, katalog, o'zgaruvchi yoki argument"]
  C["Yuqori huquqli jarayon"] -->|ishonadi| B
  C --> D["Natija: yuqori huquqda begona qaror"]
```

| Yuqori huquqli ishtirokchi | Nimaga ishonadi | Audit savoli | Dars |
|---|---|---|---|
| `sudo` qoidasi | buyruq, argument, muhit | qoida mo'ljaldan kengmi | 73 |
| SUID dastur, capability | o'zini chaqirgan foydalanuvchi | bu dasturga shu huquq kerakmi | 73 |
| `root` cron va systemd | skript, unit fayli, `PATH` | ularni kim yoza oladi | 74 |
| kernel va servis paketi | o'z kodi | tuzatilgan versiya o'rnatilganmi va ishlayaptimi | 75 |
| Windows servisi va vazifasi | binar yo'li, ACL | kim almashtira oladi | 76 |

Bu savol web darslaridagi "kirish ma'lumotiga ishonma" qoidasining operatsion tizimdagi ko'rinishi.

### Topilma nimalardan iborat

Har topilmada to'rt narsa bo'lishi kerak:

1. **Dalil**: qaysi fayl, qaysi qator, qanday mode va egalik, kim yoza oladi. Dalil boshqa odam qayta tekshira oladigan bo'lsin.
2. **Nega xavfli**: qaysi akkaunt egallansa, nima yo'qotiladi. "Xavfli" so'zi yetmaydi.
3. **Tuzatish**: aniq o'zgarish va uning egasi.
4. **Aniqlash**: tuzatilguncha va keyin qaysi log nimani ko'rsatadi.

Jiddiylik ikki narsaga tayanadi: kim bu holatdan foydalana oladi (har qanday lokal akkauntmi yoki faqat bitta servis akkauntimi) va natijada qaysi huquq ochiladi. `critical` deb belgilangan topilma ham faqat o'sha akkaunt egallangandan keyin ish beradi; hisobot shu shartni yozadi.

### Audit, tasdiqlash va ekspluatatsiya

Konfiguratsiya auditida tasdiqlash o'qish bilan bajariladi: sozlama ko'rsatiladi, ruxsat hisoblanadi. 35-darsdagi "ta'sirsiz isbot" tamoyili bu yerda ham amal qiladi. Holatni o'zgartiradigan sinov faqat RoE'da alohida yozilgan bo'lsa, test muhitida va qaytarish rejasi bilan bajariladi. Ko'p hollarda mijoz autentifikatsiyali o'qish akkaunti beradi: bu ham xavfsizroq, ham to'liqroq.

### Audit qanday o'tkaziladi

Engagement'da host auditi besh qadamdan iborat va har biri yozib boriladi:

1. **Kelishuv.** Qaysi hostlar, qaysi akkaunt bilan, qaysi oynada. Akkaunt vaqtinchalik, faqat shu ish uchun ochiladi va oxirida o'chiriladi (87-dars). O'qish uchun ko'tarilgan huquq kerak bo'lsa, qaysi buyruqlarga berilishi ham yoziladi.
2. **Nuqtai nazarlarni tanlash.** Oddiy foydalanuvchi huquqida ko'rinadigan holat "akkaunt egallansa nima ochiladi" degan savolga javob beradi. Administrator huquqida o'qish esa to'liq ro'yxat beradi, masalan `sudoers` fayllarini. Ikkalasi turli natija: hisobotda qaysi huquq bilan ko'rilgani aytiladi.
3. **Yig'ish.** Akkauntlar va guruhlar, huquqni kengaytiradigan sozlamalar, avtomatik vazifalar, servislar, versiyalar, sirlar. Qoida va ro'yxat oldindan belgilangan bo'lsa, ikki auditor bir xil natija oladi.
4. **Tahlil.** Har nomzod holat uchun zanjir tekshiriladi: kim boshqaradi, kim ishonadi, natija nima. Zanjir yopilmasa, bu topilma emas, kuzatuv.
5. **Hisobot va retest.** Tuzatishdan keyin o'sha tekshiruv qayta yurgiziladi.

CIS Benchmarks kabi konsensus hujjatlar "nimani tekshirish" ro'yxatini beradi (33-dars). Ular to'liq emas: benchmark tizim sozlamalarini biladi, lekin sizning deploy skriptingiz kimga yozishga ochiq ekanini bilmaydi. Shuning uchun ro'yxat bo'yicha tekshiruv va zanjir tahlili birga ishlatiladi. Mustahkamlashni 79-darsda ko'ramiz.

### Misol zanjir

Lokal topilma qanday kattalashishini ko'rsatadigan faraziy holat: dispetcherlik API'sida xato bor va u orqali `ingest` servis akkaunti huquqida kod bajarilishi mumkin. `ingest` o'z binarini o'zgartira oladi, servis esa `root` bo'lib ishlaydi (lokal topilma). `root` esa serverdagi barcha konfiguratsiya sirlarini o'qiydi, shu jumladan ma'lumotlar bazasi parolini. Uchala bo'g'in alohida "o'rta" ko'rinishi mumkin, birga esa mijoz ma'lumotlariga yo'l. Hisobot shu zanjirni va uni eng arzon uzadigan joyni ko'rsatadi: bu yerda bitta qator, `User=ingest`, zanjirning o'rtasini uzadi.

## Misol: ikki hostda audit

> **Ta'lim maqsadida.** Host konfiguratsiyasini auditdan o'tkazish (fayllar, ruxsatlar va siyosatlarni o'qish) faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz o'qish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriyada ikki o'quv host modeli bor: Linux server `app01` va Windows ish stantsiyasi `ws-103`. `lab.audit` faqat o'qiydi va hisoblaydi.

```pt run
const lab = pt.lab();
for (const rep of [lab.audit.linux("app01").run(), lab.audit.windows("ws-103").run()]) {
  const sev: Record<string, number> = {};
  for (const f of rep.findings) sev[f.severity] = (sev[f.severity] ?? 0) + 1;
  console.log(rep.host, "tekshiruv:", rep.checks, "topilma:", rep.findings.length);
  console.log(JSON.stringify(sev));
}
```

```text
app01.srv.avtopark.test tekshiruv: 8 topilma: 19
{"critical":5,"high":8,"medium":4,"low":1,"info":1}
ws-103.corp.avtopark.test tekshiruv: 7 topilma: 13
{"critical":4,"high":8,"low":1}
```

Bu sonlar modelniki, real serverdan kutiladigan me'yor emas. Muhimi tuzilma. Bitta topilmani to'liq o'qiymiz:

```pt run
const lab = pt.lab();
const rep = lab.audit.linux("app01").run({ categories: ["systemd"] });
const f = rep.findings[0];
console.log(f.id, f.severity, f.attack?.[0]);
console.log(f.title);
for (const e of f.evidence) console.log("  dalil:", e);
console.log("ta'sir:", f.impact);
console.log("tuzatish:", f.recommendation);
```

```text
HOST-APP01-UNIT-01 critical T1543.002
root servisi o'zgartirish mumkin bo'lgan faylni ishga tushiradi: ingest.service
  dalil: /etc/systemd/system/ingest.service: ExecStart=/opt/ingest/bin/start.sh (User= yo'q, ya'ni root)
  dalil: -rwxr-xr-x ingest     ingest     /opt/ingest/bin/start.sh
  dalil: yoza oladi: ingest
ta'sir: Servis akkaunti egallansa, keyingi qayta ishga tushishda kod root huquqida bajariladi.
tuzatish: User=ingest qo'ying yoki binar va uning katalogini root:root qiling.
```

Uch qator dalil zanjirning uch bo'g'ini: `root` ishga tushiradi, shu faylni, uni `ingest` o'zgartira oladi. Faylning o'ziga tegish shart emas. `ingest` - telemetriya servisi akkaunti, shuning uchun savol "bu akkauntga qanday yetiladi" bo'ladi: servisdagi xato yetarli.

Endi himoyachi tomoni. Audit o'zi nima qoldirdi?

```pt run
const lab = pt.lab();
lab.audit.linux("app01").run({ categories: ["sudo", "systemd"] });
for (const e of lab.eng.events({ source: "auth" })) console.log(e.time, e.kind, e.data.account, e.data.check);
console.log("logbook yozuvlari:", lab.eng.log.length);
```

```text
2026-03-02 09:02 config-audit audit SUDO
2026-03-02 09:04 config-audit audit UNIT
logbook yozuvlari: 1
```

Model har tekshiruvni `audit` akkaunti nomidan yozadi va engagement logbook'iga ruxsat tekshiruvini qayd qiladi. Real serverda iz SSH kirishi, `sudo` yozuvlari va sozlangan bo'lsa `auditd` hodisalaridan iborat bo'ladi. Fayl o'qish odatda o'z-o'zidan logga tushmaydi: buni kuzatish uchun alohida audit qoidasi kerak.

### Mashq: oshirish turini aniqlash

```pt run
type Subject = { account: string; level: 0 | 1 | 2 };

function escalation(from: Subject, to: Subject): "lokal" | "domen" | "gorizontal" | "oshirish emas" {
  // TODO: daraja va akkauntni solishtiring
  return to.level === 2 ? "domen" : "lokal";
}

console.log(escalation({ account: "s.tursunov", level: 0 }, { account: "root", level: 1 }));
console.log(escalation({ account: "s.tursunov", level: 0 }, { account: "deploy", level: 0 }));
```

```pt test
const u = { account: "s.tursunov", level: 0 as const };
check("root'ga chiqish lokal", () => escalation(u, { account: "root", level: 1 }) === "lokal");
check("domen administratori domen", () => escalation({ account: "dilshod", level: 1 }, { account: "da-admin", level: 2 }) === "domen");
check("boshqa oddiy akkaunt gorizontal", () => escalation(u, { account: "deploy", level: 0 }) === "gorizontal");
check("o'ziga o'tish oshirish emas", () => escalation(u, u) === "oshirish emas");
check("pastga tushish oshirish emas", () => escalation({ account: "root", level: 1 }, u) === "oshirish emas");
```

## Qachon qo'llamaslik kerak

- **Ruxsat va scope'siz.** Sizga login berilgani serverni auditdan o'tkazishga ruxsat degani emas. Shared hosting, hamkor kompaniya server'i yoki SaaS provayder infratuzilmasi alohida egaga tegishli.
- **Isbot uchun holatni o'zgartirish.** Production'da fayl yozish, servisni qayta ishga tushirish yoki akkaunt yaratish kelishuvsiz qilinmaydi. Dalil yetarli bo'lsa, qo'shimcha harakat faqat risk qo'shadi.
- **Audit natijasini "root olindi" deb yozish.** Konfiguratsiya topilmasi imkoniyatni ko'rsatadi. Sinalmagan narsani sinalgandek yozmang.
- **Vosita ro'yxatini o'ylamay ko'chirish.** Avtomatik skript ko'p shovqin beradi: paketdan kelgan odatiy SUID fayl topilma emas. Bazaviy holat bilan solishtiring.
- **Audit dalilida sir qoldirish.** Konfiguratsiyada parol uchrasa, hisobotga niqoblangan ko'rinishi tushadi (78 va 91-darslar).

## Himoyachi nuqtai nazaridan

Imtiyoz oshirishni faqat bitta signal bilan tutib bo'lmaydi, uch qatlam kerak:

1. **Holat nazorati.** `sudoers`, cron, unit fayllari, SUID ro'yxati va ACL'larning bazaviy nusxasini saqlang va farqni tekshiring (33-darsdagi konfiguratsiya drifti).
2. **Hodisa nazorati.** Linux'da `sudo` yozuvlari va `auditd` qoidalari, Windows'da imtiyozli kirish va servis o'zgarishi hodisalari, domenda 63-darsdagi Event ID'lar. "Servis akkaunti interaktiv shell ochdi" yoki "`root` jarayoni kutilmagan katalogdan dastur ishga tushirdi" kabi holatlar e'tiborga loyiq.
3. **Kamaytirish.** Servis akkauntlariga kam huquq, yuqori huquqli fayllar faqat `root` yozadigan joyda, patch muddati va tiering.

Auditdan oldin SOC bilan kelishing: qaysi akkaunt, qaysi manzil, qaysi vaqt. Shunda audit hodisalari intsident deb ochilmaydi, shu bilan birga boshqa manbadan kelgan o'xshash harakat e'tibordan qolmaydi.

### Hisobot yozuvi namunasi

Imtiyozga oid topilma rahbar uchun ham, administrator uchun ham o'qilishi kerak. Qisqa shakl: "Telemetriya servisi egallangan taqdirda, hujumchi serverning to'liq boshqaruviga ega bo'lishi mumkin. Sabab: servis `root` huquqida ishlaydi va o'z ishga tushirish faylini o'zi o'zgartira oladi. Tuzatish: servisni alohida akkauntda ishlatish va fayl egaligini almashtirish. Holat o'zgartirilmadi, xulosa ruxsatlarni o'qishga asoslangan." To'rt gapda shart, ta'sir, tuzatish va sinov chegarasi bor. Texnik ilovada esa fayl yo'llari, mode va egalik, unit qatorlari turadi.

## Xulosa

- Privilege escalation vertikal yoki gorizontal; lokal, domen va cloud darajalari bir-biriga ulanadi.
- Manba ikki xil: kod zaifligi (patch) va noto'g'ri konfiguratsiya (ruxsatni toraytirish).
- Audit savoli bitta: yuqori huquqli jarayon past huquqli akkaunt boshqaradigan nimaga ishonadi.
- Topilma dalil, ta'sir sharti, tuzatish va aniqlashdan iborat; ekspluatatsiya qadami emas.
- Audit o'zi ham iz qoldiradi va SOC bilan kelishiladi.
