---
n: 60
slug: service-account-spn
title: "Service account va SPN: xavfli konfiguratsiyalar va ularni aniqlash"
summary: "Service account turlari, SPN nima uchun kerak va nega SPN'li oddiy foydalanuvchi akkaunti xavf tug'diradi. Kerberoasting va AS-REP roasting tushuncha, sharti, izi (`4769`, `4768`) va tuzatish darajasida: gMSA, uzun tasodifiy parol, AES, ortiqcha huquqlarni olib tashlash. Laboratoriyada SPN'li akkauntlarni LDAP bilan topish, RC4 va AES farqini DC logida ko'rish va mustahkamlashdan keyin qayta tekshirish."
duration: 55
sources:
  - id: ms-spn
    note: "SPN xizmat instansiyasining noyob identifikatori; u xizmat kiradigan akkauntga yoziladi va bitta SPN faqat bitta akkauntda bo'ladi"
  - id: ms-gmsa
    note: "gMSA parolini Windows va Key Distribution Service boshqaradi; bir nechta serverda bitta identifikator; AES sozlamasi va failover cluster cheklovi"
  - id: ms-event-4769
    note: "Audit Kerberos Service Ticket Operations; Ticket Encryption Type qiymatlari (0x11, 0x12, 0x17) va 0x11, 0x12 dan boshqasini kuzatish tavsiyasi"
  - id: ms-kile
    note: "msDS-SupportedEncryptionTypes bitlari: RC4 0x4, AES128 0x8, AES256 0x10"
  - id: attack-t1558-003
    note: "T1558.003 Kerberoasting: tavsif, 25+ belgili parol, gMSA va AES tavsiyalari, 4769 RC4 aniqlash strategiyasi"
  - id: ms-event-4768
    note: "Pre-Authentication Type 0 pre-authentication'siz TGT so'rovi; uni kuzatish tavsiyasi"
  - id: ms-kb-rc4-2026
    note: "Servis akkauntlari uchun RC4 standartining 2026-yildagi o'zgarishi"
quiz:
  - q: "Auditda `svc_sql` uchun uchta dalil bor: SPN mavjud, RC4 ruxsat etilgan, akkauntda domen replikatsiya huquqi bor. Nega bu kritik topilma?"
    options:
      - "SPN mavjudligining o'zi zaiflik: oddiy xizmat akkauntida SPN bo'lmasligi kerak"
      - "RC4 yoqilgani DC'ning butun domen uchun ticket berishini to'xtatib qo'yishi mumkin"
      - "Taxmin imkoniyati va yuqori huquq birlashgan: oqibati domenga tegadi"
      - "Replikatsiya huquqi bor akkauntga SPN yozilishi protokol darajasida taqiqlangan"
    answer: 2
    explain: "SPN o'z-o'zidan normal holat: xizmat Kerberos ishlatishi uchun kerak. Xavf uch narsaning birikmasidan: istalgan foydalanuvchi ticket so'ray oladi, RC4 oflayn taxminni arzonlashtiradi, akkauntning huquqi esa topilgan parolning narxini belgilaydi."
  - q: "`4769` hodisasida `ServiceName` = `fs01$`, `TicketEncryptionType` = `0x17`. Kerberoasting qoidasi nega bunga alert bermasligi mumkin?"
    options:
      - "Kompyuter paroli uzun va tasodifiy, taxmin amaliy emas; RC4 esa alohida tekshiriladi"
      - "Kompyuter akkauntlari uchun DC service ticket bermaydi, demak bu yozuv xato hisoblanadi"
      - "`0x17` AES256 ticket'ni bildiradi, qoida esa faqat RC4 so'rovlarini kuzatadi"
      - "`4769` faqat foydalanuvchi turidagi xizmatlarga yoziladi, `fs01$` qoidaga yetib bormaydi"
    answer: 0
    explain: "Kompyuter akkaunti parolini Windows o'zi yaratadi. Kerberoasting qoidalari shuning uchun nomi `$` bilan tugaydigan xizmatlarni ko'pincha chiqarib tashlaydi. RC4 esa baribir eskirgan sozlama belgisi."
  - q: "`b.aliyev` akkauntida pre-authentication o'chirilgan. Uning oddiy ertalabki logon'i ham `PreAuthType` 0 beradi. To'g'ri xulosa qaysi?"
    options:
      - "`PreAuthType` 0 hujum isboti: akkaunt har safar darhol bloklanishi kerak"
      - "Alert konfiguratsiya xavfi: hujum manba va vaqtdan tekshiriladi, sozlama tuzatiladi"
      - "Akkauntda bayroq yoqilgani uchun `PreAuthType` 0 normal, uni kuzatish kerak emas"
      - "Bu `4771` bilan bir xil hodisa: foydalanuvchi parolni noto'g'ri kiritganini bildiradi"
    answer: 1
    explain: "Microsoft `PreAuthType` 0 ni kuzatishni tavsiya qiladi, lekin o'chirilgan akkauntning o'z mijozi ham shunday so'rov yuboradi. Asosiy chora alertni o'qish emas, pre-authentication'ni yoqib parolni almashtirish."
  - q: "Xizmat jamoasi `svc_sql` parolini almashtirishdan qo'rqadi: ilova qayerda ishlatilishi noma'lum. Eng to'g'ri tavsiya?"
    options:
      - "Parolni hoziroq almashtirib, ishlamay qolgan ilovalarni keyin birma-bir tuzatish"
      - "SPN'ni darhol o'chirish: shunda parolni almashtirmasa ham akkaunt xavfsiz bo'ladi"
      - "Domain Admins'da qoldirib, parolga tegmay, faqat `4769` hodisalarini kuzatib turish"
      - "Ishlatilish joylarini inventarlab, huquqni toraytirib, gMSA'ga rejali ravishda o'tkazish"
    answer: 3
    explain: "Ko'r-ko'rona o'zgarish production'ni to'xtatishi mumkin. Huquqni toraytirish va inventar tez, gMSA esa rejali: bu risk va uzluksizlik orasidagi muvozanat."
  - q: "Akkauntda `msDS-SupportedEncryptionTypes` = `0x18`. Bu nimani anglatadi?"
    options:
      - "Faqat RC4 ruxsati"
      - "AES128 va AES256"
      - "DES va RC4 birga"
      - "RC4 va AES256"
    answer: 1
    explain: "Bitlar: RC4 `0x4`, AES128 `0x8`, AES256 `0x10`. `0x8 + 0x10 = 0x18`. `0x1c` esa RC4 ni ham qo'shadi."
  - q: "gMSA ga o'tkazish Kerberoasting xavfini nega keskin kamaytiradi?"
    options:
      - "gMSA akkauntida SPN bo'lmaydi, shuning uchun unga ticket so'rab bo'lmaydi"
      - "DC gMSA uchun service ticket'ni istalgan foydalanuvchiga bermay, rad etadi"
      - "gMSA parolini Windows uzun tasodifiy yaratadi va o'zi davriy almashtiradi"
      - "gMSA Kerberos o'rniga NTLM ishlatadi, shuning uchun oflayn taxmin yo'qoladi"
    answer: 2
    explain: "Xavf parol taxmin qilinishida. Uzun, tasodifiy va avtomatik almashtiriladigan parol oflayn taxminni amaliy bo'lmagan qiladi. SPN va ticket esa oddiy tartibda ishlayveradi."
task:
  title: "SPN'li akkaunt xavfini baholash"
  prompt: |
    `spnRisk(a)` funksiyasini yozing. Kirish: `{ spn, etypes, pwdYear, gmsa, disabled, privileged }` (`etypes` `msDS-SupportedEncryptionTypes` soni, `pwdYear` parol oxirgi almashgan yil, joriy yil 2026). Natija: `"tekshirilmaydi"`, `"past"`, `"orta"`, `"yuqori"` yoki `"kritik"`.

    Tartib: (1) SPN yo'q yoki akkaunt o'chirilgan bo'lsa `"tekshirilmaydi"`; (2) gMSA bo'lsa `"past"`; (3) RC4 biti (`0x4`) va `privileged` bo'lsa `"kritik"`; (4) RC4 bo'lsa `"yuqori"`; (5) parol 2 yil yoki undan eski bo'lsa `"orta"`; (6) aks holda `"past"`.
  lang: ts
  starter: |
    type Acc = { spn: string[]; etypes: number; pwdYear: number; gmsa?: boolean; disabled?: boolean; privileged?: boolean };

    function spnRisk(a: Acc): string {
      // TODO: avval qaysi akkaunt baholanmasligini, keyin gMSA, RC4 va parol yoshini tekshiring
      if (a.spn.length > 0) return "yuqori";
      return "past";
    }

    const svcSql = { spn: ["MSSQLSvc/fs01.corp.avtopark.test:1433"], etypes: 0x1c, pwdYear: 2021, privileged: true };
    console.log(spnRisk(svcSql));
  solution: |
    type Acc = { spn: string[]; etypes: number; pwdYear: number; gmsa?: boolean; disabled?: boolean; privileged?: boolean };

    function spnRisk(a: Acc): string {
      if (a.spn.length === 0 || a.disabled) return "tekshirilmaydi";
      if (a.gmsa) return "past";
      const rc4 = (a.etypes & 0x4) !== 0;
      if (rc4 && a.privileged) return "kritik";
      if (rc4) return "yuqori";
      if (2026 - a.pwdYear >= 2) return "orta";
      return "past";
    }

    const svcSql = { spn: ["MSSQLSvc/fs01.corp.avtopark.test:1433"], etypes: 0x1c, pwdYear: 2021, privileged: true };
    console.log(spnRisk(svcSql));
  solutionNotes: |
    - `krbtgt` SPN'ga ega, lekin o'chirilgan va uni bu qoida bilan baholash ma'nosiz: birinchi shart shuning uchun.
    - gMSA RC4'dan oldin tekshiriladi, chunki parol oflayn taxminga chidamli. RC4 ni baribir o'chirish kerak, lekin u alohida topilma.
    - `etypes & 0x4` bit tekshiruvi: `0x1c` RC4 ni o'z ichiga oladi, `0x18` olmaydi.
    - Huquq (`privileged`) ehtimollikni emas, ta'sirni oshiradi, shu uchun u faqat RC4 bilan birga darajani ko'taradi.
  checklist:
    - "SPN'siz va o'chirilgan akkaunt baholanmaydi"
    - "gMSA past daraja oladi"
    - "RC4 va yuqori huquq birga kritik"
    - "eski parol AES bilan ham e'tiborsiz qolmaydi"
---

## Muammo

Avtopark MChJ'da hisobot bazasi bir necha yildan beri ishlaydi. Uni ishga tushiruvchi `svc_sql` akkauntini o'sha paytdagi administrator ochgan, parolni qo'lda o'ylab topgan, "muddati tugamasin" belgisini qo'ygan va keyin boshqa ishga o'tib ketgan. Bugun hech kim parolni biladimi, u qayerda saqlangan, qaysi skriptlarda yozilgan, aniq javob yo'q. Ayni paytda akkauntda kimdir "replikatsiya uchun" deb domen darajasidagi huquq ham qo'shib qo'ygan.

Bu vaziyat mijozlarda ko'p uchraydi: xizmat akkauntlari odam emas, ularni hech kim kuzatmaydi, parollari o'zgarmaydi va huquqlari yig'ilib boradi. Kirish huquqi bor oddiy bir xodim (yoki uning buzilgan akkaunti) shu yerdan ancha yuqoriga chiqish imkoniyatini topishi mumkin. Pentesterning vazifasi parolni "ochib ko'rsatish" emas. Vazifa bu akkauntlarni topish, xavfni dalil bilan tushuntirish, himoyachi nimani ko'rishi kerakligini aytish va tuzatishning xavfsiz tartibini berish.

Ko'p xatolar ham shu yerda bo'ladi. "SPN bor, demak zaiflik bor" degan xulosa noto'g'ri. "Parol siyosati 8 belgi, demak hammasi joyida" degan xulosa ham noto'g'ri. Parolni "bir sinab ko'ray" deb laboratoriyadan tashqarida taxmin qilish esa engagement scope'idan chiqib ketishdir.

## Asosiy g'oya

### Service account turlari

**Service account** dastur yoki xizmat o'z nomidan ishlaydigan akkaunt. Windows muhitida uning bir necha turi bor:

| Turi | Parolni kim boshqaradi | Izoh |
|---|---|---|
| Oddiy foydalanuvchi akkaunti | Administrator, qo'lda | Parol siyosatiga bo'ysunadi, odatda muddatsiz qoldiriladi |
| sMSA | Windows | Bitta serverga bog'langan |
| gMSA | Windows | Bir nechta serverda bir identifikator |
| dMSA (Windows Server 2025) | Qurilma identifikatoriga bog'langan | Oddiy service account'dan o'tish uchun |
| Built-in (`LocalSystem`, `NetworkService`) | Windows | Kompyuter akkaunti nomidan tarmoqqa chiqadi |

Birinchi qator eng xavflisi: parolni odam tanlaydi va u yillab o'zgarmaydi. Qolganlarida parolni mashina yaratadi.

### SPN nima uchun kerak

**Service Principal Name** (SPN) xizmat instansiyasining noyob nomi, masalan `MSSQLSvc/fs01.corp.avtopark.test:1433`. Kerberos (56-darsda batafsil) mijoz xizmatga ulanishi uchun KDC'dan shu nom bo'yicha **service ticket** so'raydi. SPN xizmat kiradigan akkauntning `servicePrincipalName` atributida yoziladi va bitta SPN faqat bitta akkauntda bo'lishi mumkin. KDC ticket'ni aynan o'sha akkaunt kalitiga shifrlaydi. Xizmat ticket'ni o'z kaliti bilan ochadi va DC ga qayta murojaat qilmaydi.

Muhim nuqta: KDC service ticket berishda so'rovchining xizmatga kirish huquqini tekshirmaydi. Kirishni xizmatning o'zi hal qiladi. Demak domendagi istalgan autentifikatsiyadan o'tgan foydalanuvchi istalgan SPN uchun ticket so'ray oladi. Bu Kerberos'ning loyihaviy xususiyati, xato emas.

### Kerberoasting nima

Ticket xizmat akkaunti kaliti bilan shifrlanadi, foydalanuvchi akkauntining kaliti esa paroldan hosil qilinadi. Shunday ekan, ticket'ning shifrlangan qismi parol haqida oflayn tekshiriladigan ma'lumot beradi: taxmin to'g'ri bo'lsa, ochiladi. **Kerberoasting** (MITRE ATT&CK `T1558.003`) shu g'oyaning nomi. Sharti uchta:

1. akkaunt foydalanuvchi turida va SPN'ga ega;
2. parol odam tanlagan va taxmin qilinadigan darajada zaif;
3. so'rovchi domenga autentifikatsiya qila oladi.

Uchinchi shart deyarli har doim bajarilgan, shuning uchun himoya birinchi ikkisiga qaratiladi. Taxmin DC bilan aloqasiz bajariladi, demak lockout va noto'g'ri parol hodisalari ishlamaydi. Himoyachi ko'ra oladigan yagona iz ticket so'rovining o'zi. Bu kursda ticket, hash yoki taxmin jarayoni yo'q: faqat sharti, izi va tuzatish.

### AS-REP roasting nima

Kerberos odatda **pre-authentication** talab qiladi: mijoz TGT so'rayotganda parolni bilishini vaqt belgisini shifrlab isbotlaydi. Eski dasturlar uchun buni akkaunt darajasida o'chirish mumkin (`userAccountControl` ning `DONT_REQ_PREAUTH` biti, `0x400000`). Shunda KDC parolni bilishini tekshirmasdan javob qaytaradi va javobning bir qismi o'sha akkaunt kalitiga shifrlangan bo'ladi. Bu `T1558.004` AS-REP roasting. Farqi: bu yerda SPN ham, hatto boshqa akkauntga kirish ham shart emas, lekin ko'pincha bunday akkauntlar kam. Tuzatish oddiy: pre-authentication'ni yoqing va parolni almashtiring.

## Chuqurroq: shifr turi, huquq va 2026 yil o'zgarishi

### msDS-SupportedEncryptionTypes

Akkaunt qaysi shifr turlarini qabul qilishini shu atribut bitlari bildiradi: RC4 `0x4`, AES128 `0x8`, AES256 `0x10`. `0x18` faqat AES, `0x1c` esa RC4 ni ham o'z ichiga oladi. RC4 da kalit paroldan bitta tez hash amali bilan olinadi, shuning uchun oflayn taxmin ancha arzon. AES kaliti takroriy hisoblash bilan olinadi va sekinroq, lekin zaif parolni baribir qutqarmaydi.

Microsoft 2026 yilda domain controller'lardagi standart qiymatni o'zgartirdi: CVE-2026-20833 bilan bog'liq yangilanishlardan keyin (2026 yil aprel bosqichi) atributi bo'sh akkaunt uchun KDC faqat AES-SHA1 ni faraz qiladi. Atributda RC4 aniq yozilgan akkaunt esa RC4 oladi. Shuning uchun auditda "atribut bo'sh" va "atributda `0x4` bor" holatlari ajratiladi, shuningdek DC'ning yangilanish darajasi so'raladi. Laboratoriyadagi DC Windows Server 2022 va model RC4 ni faqat atributda aniq ruxsat etilgan akkauntda xavf deb baholaydi.

### Huquq ta'sirni belgilaydi

Kerberoasting ehtimolligini parol sifati, ta'sirini esa akkaunt huquqi belgilaydi. `svc_sql` misolida replikatsiya huquqi bor. Bu 58-59 darslardagi ACL va graf tahlili bilan bog'lanadi: parol topilsa, yo'l shu akkauntdan domenning barcha sirlariga boradi. Shu sababli topilma "SPN'li akkaunt" deb emas, "SPN'li, RC4 ruxsat etilgan va domen darajasidagi huquqqa ega akkaunt" deb yoziladi.

### Hodisalar

| Hodisa | Qachon | Nimaga qaraladi |
|---|---|---|
| `4769` | Service ticket so'rovi (Audit Kerberos Service Ticket Operations) | `ServiceName`, `TicketEncryptionType`, `TargetUserName`, `IpAddress` |
| `4768` | TGT so'rovi (Audit Kerberos Authentication Service) | `PreAuthType` 0, `IpAddress` |

`4769` domendagi eng ko'p yoziladigan hodisalardan biri. Shuning uchun "har RC4 ticket" emas, xizmat turi, so'rovchi odati va bir necha xil SPN'ning qisqa vaqt ichida so'ralishi birga qaraladi. Microsoft `4769` uchun `0x11` va `0x12` dan boshqa shifr turlarini kuzatishni tavsiya qiladi.

### Chegara holatlar

- `krbtgt` ham SPN'ga ega, lekin u o'chirilgan va uni Kerberoasting topilmasi deb yozmang.
- Kompyuter akkauntlarida (`$`) SPN ko'p, parol esa mashina yaratgan: oflayn taxmin amaliy emas.
- gMSA'da SPN bor, lekin parol tasodifiy. Ticket so'rovi normal hodisa.
- Atributi bo'sh akkauntda natija DC yangilanishiga bog'liq: taxmin qilmang, real `4769` dagi `TicketEncryptionType` ni ko'ring.

### Topilmani qanday ifodalash

Sarlavha akkaunt nomi va sababni birga aytsin: "`svc_sql`: SPN'li, RC4 ruxsat etilgan, domen replikatsiya huquqiga ega xizmat akkaunti". Ta'sir bo'limida nima ko'rsatilgani va nima ko'rsatilmagani ajratiladi: konfiguratsiya tasdiqlangan, parol kuchi sinalmagan. Bu halol chegara mijozning "parolni topdingizmi?" savoliga oldindan javob beradi va darajani asoslaydi.

## Misol: SPN'li akkauntlar va ularning izi

> **Ta'lim maqsadida.** SPN'li akkauntlarni LDAP bilan so'rash va ticket so'rovi modeli faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda buni egasining yozma ruxsati va scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Avval SPN'ga ega foydalanuvchi akkauntlarini katalogdan topamiz va so'rovning DC tomonida qanday ko'rinishini tekshiramiz.

```pt run
const lab = pt.lab();
const rows = lab.ad.ldap("(&(sAMAccountType=805306368)(servicePrincipalName=*))", ["sAMAccountName", "userAccountControl", "msDS-SupportedEncryptionTypes", "pwdLastSet"]);
for (const r of rows) {
  const enc = r["msDS-SupportedEncryptionTypes"];
  console.log(String(r.sAMAccountName).padEnd(8), "uac=" + r.userAccountControl, "enc=" + (enc === undefined ? "bo'sh" : "0x" + Number(enc).toString(16)), "pwdLastSet=" + r.pwdLastSet);
}
for (const e of lab.eng.events({ source: "dc" })) console.log(e.kind, "natijalar soni:", e.data.resultCount, "eventId:", e.data.eventId ?? "yo'q");
```

```text
krbtgt   uac=514 enc=bo'sh pwdLastSet=2021-04-01
svc_sql  uac=66048 enc=0x1c pwdLastSet=2021-05-20
svc_web  uac=16843264 enc=0x18 pwdLastSet=2024-02-01
ldap-query natijalar soni: 3 eventId: yo'q
```

Uchta natija, lekin `krbtgt` (`uac=514`, ya'ni o'chirilgan) baholanmaydi. Qolgani ikkita: `svc_sql` atributi `0x1c` (RC4 bor), paroli 2021 yildan beri o'zgarmagan; `svc_web` `0x18`, faqat AES. Oxirgi qator muhim dars: LDAP so'rovi DC telemetriyasida ko'rinadi, lekin Windows uni standart holda Security logiga yozmaydi (`eventId` yo'q). So'rovni ko'rish uchun alohida diagnostika yozuvi yoki tarmoq sensori kerak.

Endi ticket so'rovi modeli: laboratoriya ticket yoki hash qaytarmaydi, faqat shifr turini va DC yozadigan hodisalarni ko'rsatadi.

```pt run
const lab = pt.lab();
for (const acc of ["svc_sql", "svc_web"]) {
  const r = lab.ad.roastCheck(acc);
  console.log(r.account.padEnd(8), r.etypeName.padEnd(24), "xavf ostida:", r.atRisk);
}
for (const e of lab.eng.events({ source: "dc" }).filter((x: any) => x.data.eventId === 4769))
  console.log("4769", e.data.TargetUserName, "->", e.data.ServiceName, "etype", e.data.TicketEncryptionType, e.data.IpAddress);
```

```text
svc_sql  rc4-hmac                 xavf ostida: true
svc_web  aes256-cts-hmac-sha1-96  xavf ostida: false
4769 m.ergasheva@CORP.AVTOPARK.TEST -> svc_sql etype 0x17 ::ffff:10.20.10.101
4769 m.ergasheva@CORP.AVTOPARK.TEST -> svc_web etype 0x12 ::ffff:10.20.10.101
```

Ikkala so'rov ham `m.ergasheva` nomidan, ya'ni oddiy dispetcher akkauntidan ketdi va ikkalasi ham muvaffaqiyatli: KDC huquqni tekshirmaydi. Farq `TicketEncryptionType` da. `svc_sql` uchun `0x17` (RC4), `svc_web` uchun `0x12` (AES256). 56-darsdagi oddiy logon'da `svc_sql` uchun AES256 berilgan edi: bu yerda model RC4 ruxsati yo'l qo'yadigan eng yomon holatni ko'rsatadi. Himoyachi qoidasi aynan shu farqga tayanadi. Lekin diqqat: AES ticket xavfsiz degani emas, u faqat RC4 alertidan chiqib qoladi. Parol zaif bo'lsa, xavf qoladi.

Endi audit topilmasini, keyin mustahkamlashdan keyingi holatni ko'ramiz.

```pt run
const lab = pt.lab();
const show = () => lab.ad.findings().filter((f: any) => f.asset === "svc_sql").map((f: any) => f.severity + " | " + f.title);
console.log(show().join("\n"));
lab.ad.harden("svc_sql", { gmsa: true, aesOnly: true });
lab.ad.fix({ from: "svc_sql", rel: "DCSync", to: "corp.avtopark.test" });
console.log("== tuzatishdan keyin");
console.log(show().join("\n") || "svc_sql bo'yicha topilma yo'q");
console.log(lab.ad.roastCheck("svc_sql").note);
```

```text
critical | SPN'li foydalanuvchi akkaunti (Kerberoasting xavfi)
critical | Tier 0 bo'lmagan akkauntda replikatsiya (DCSync) huquqi
low | Xizmat akkaunti paroli uzoq vaqt almashtirilmagan
== tuzatishdan keyin
svc_sql bo'yicha topilma yo'q
gMSA: uzun tasodifiy parol, oflayn taxmin amaliy emas
```

Uchta topilma uch xil chora talab qiladi: parolni mashina boshqaruviga o'tkazish (gMSA), RC4 ni o'chirish va domen huquqini olib tashlash. Real tizimda bu bir buyruq bilan bo'lmaydi: gMSA uchun xizmat va serverlar gMSA'ni qo'llab-quvvatlashi, KDS root key yaratilgan bo'lishi va qaysi hostlar parolni olishi kelishilgan bo'lishi kerak.

### Mashq: SPN'li akkaunt xavfini baholash

Yuqoridagi mantiqni funksiyaga aylantiring. Tartib masala shartida berilgan. Starter SPN bo'lsa hammasini "yuqori" deb belgilaydi.

```pt run
type Acc = { spn: string[]; etypes: number; pwdYear: number; gmsa?: boolean; disabled?: boolean; privileged?: boolean };

function spnRisk(a: Acc): string {
  // TODO: avval qaysi akkaunt baholanmasligini, keyin gMSA, RC4 va parol yoshini tekshiring
  if (a.spn.length > 0) return "yuqori";
  return "past";
}

const svcSql = { spn: ["MSSQLSvc/fs01.corp.avtopark.test:1433"], etypes: 0x1c, pwdYear: 2021, privileged: true };
console.log(spnRisk(svcSql));
```

```pt test
const base = { spn: ["HTTP/x"], etypes: 0x18, pwdYear: 2025 };
check("o'chirilgan akkaunt baholanmaydi", () => spnRisk({ ...base, disabled: true }) === "tekshirilmaydi" && spnRisk({ ...base, spn: [] }) === "tekshirilmaydi");
check("RC4 va domen huquqi kritik", () => spnRisk({ ...base, etypes: 0x1c, privileged: true }) === "kritik");
check("RC4 huquqsiz yuqori", () => spnRisk({ ...base, etypes: 0x4 }) === "yuqori");
check("AES, lekin eski parol o'rta", () => spnRisk({ ...base, pwdYear: 2024 }) === "orta");
check("gMSA past", () => spnRisk({ ...base, etypes: 0x1c, gmsa: true, privileged: true }) === "past");
check("yangi parol va AES past", () => spnRisk(base) === "past" && spnRisk({ ...base, pwdYear: 2026 }) === "past");
```

## Qachon qo'llamaslik kerak

**Parolni taxmin qilish.** Mijoz alohida va yozma ruxsat bermasa, real service ticket'ni oflayn taxminga qo'ymang. Ko'pincha konfiguratsiya dalili (SPN, RC4, parol yoshi, huquq) tuzatishni talab qilish uchun yetadi. Parol ochilsa, hisobotda u hech qachon ko'rinmaydi.

**Katta hajmdagi ticket so'rovlari.** Domendagi barcha SPN'larga bir vaqtda ticket so'rash SOC'da aynan hujum kabi ko'rinadi va eski xizmatlarda muammo chiqarishi mumkin. RoE'da vaqt oynasi va tezlikni kelishing.

**SPN'ni tekshirmasdan o'chirish.** SPN olib tashlansa, xizmat Kerberos'dan chiqib qoladi yoki NTLM'ga tushadi. Avval kim ishlatayotganini aniqlang.

**RC4 ni bir zarbada o'chirish.** Eski ilova yoki qurilma AES'ni bilmasligi mumkin. Avval `4769` va DC'dagi Kdcsvc audit yozuvlari bilan kim RC4 ishlatayotganini toping, keyin o'chiring.

**"gMSA hamma joyda ishlaydi" degan faraz.** Microsoft hujjati failover cluster gMSA'ni qo'llamasligini aytadi, uchinchi tomon dasturlari ham cheklov qo'yishi mumkin. Bunday holda kompensatsiya: 25 va undan ortiq belgili tasodifiy parol, faqat AES va tor huquq.

## Himoyachi nuqtai nazaridan

Tayyorgarlik inventardan boshlanadi: SPN'li foydalanuvchi akkauntlari ro'yxati, har birining egasi, xizmati, parol yoshi va guruhlari. Egasiz akkaunt o'zi topilma.

Aniqlash uchun `4769` va `4768` yoqilgan va markazga yuborilayotgan bo'lsin. Foydali signallar:

- foydalanuvchi turidagi xizmatga `0x17` shifrli ticket;
- bitta manbadan qisqa vaqtda bir necha xil SPN so'ralishi;
- `PreAuthType` 0 bilan `4768`, ayniqsa odatiy bo'lmagan manbadan;
- hech kim ishlatmaydigan, SPN'i bor "canary" akkauntga har qanday ticket so'rovi. Bu soxta nishon: kimdir ro'yxatni aylanib chiqayotganini ko'rsatadi.

Mustahkamlash tartibi: (1) keraksiz huquqlarni olib tashlash, (2) pre-authentication'ni yoqish, (3) gMSA yoki dMSA'ga o'tish, (4) qolganlariga uzun tasodifiy parol va faqat AES, (5) ishlatilmayotgan akkauntni o'chirish. Hisobotga har akkaunt uchun dalil atributlari, ta'sir, tavsiya, egasi va retest mezoni yoziladi (masalan "`msDS-SupportedEncryptionTypes` = `0x18`, replikatsiya ACE'si yo'q").

## Xulosa

- Xizmat akkaunti xavfi uch narsadan yig'iladi: odam tanlagan parol, SPN va ortiqcha huquq.
- Domendagi istalgan foydalanuvchi SPN uchun ticket so'ray oladi; himoya so'rovni to'sishda emas, parol va huquqni to'g'rilashda.
- `4769` dagi `TicketEncryptionType` `0x17` va `4768` dagi `PreAuthType` `0` asosiy izlar, lekin ular alert, isbot emas.
- gMSA parol muammosini hal qiladi; u mumkin bo'lmasa, uzun tasodifiy parol va faqat AES.
- Keyingi dars xizmat boshqalar nomidan harakat qila oladigan holat, ya'ni delegatsiyani ko'radi.
