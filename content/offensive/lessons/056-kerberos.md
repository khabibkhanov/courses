---
n: 56
slug: kerberos
title: "Kerberos asoslari: AS, TGS, ticket va kalitlar"
summary: "Kerberos'ning uch almashinuvi (AS, TGS, AP), kim qaysi kalit bilan nimani shifrlashi, pre-authentication, encryption type'lar va 2026 yildagi RC4 standart o'zgarishi. Laboratoriyada ramziy xabarlar, DC'dagi 4768, 4769, 4771 hodisalari va ulardan zaiflik belgilarini ajratadigan funksiya."
duration: 60
sources:
  - id: rfc-4120
    note: "AS, TGS va AP almashinuvlari (3-bo'lim), pre-authentication, ticket maydonlari, key usage raqamlari (7.5.1)"
  - id: ms-kerberos
    note: "Windows'da Kerberos: KDC domain controller'da, mutual authentication va ticket asosidagi kirish"
  - id: ms-kile
    note: "Microsoft kengaytmalari: ticket ichidagi PAC va msDS-SupportedEncryptionTypes bitlari"
  - id: ms-event-4768
    note: "TGT so'rovi hodisasi: PreAuthType va TicketEncryptionType qiymatlari, natija kodlari, yangi etype maydonlari"
  - id: ms-event-4769
    note: "Service ticket so'rovi hodisasi: ServiceName, TicketEncryptionType, Failure Code, TransmittedServices"
  - id: ms-kb-rc4-2026
    note: "KDC'da RC4 standart holatining 2026-yildagi o'zgarishi va 201-209 hodisalari"
quiz:
  - q: "TGS-REP ichidagi service ticket qaysi kalit bilan shifrlanadi va bu nimani anglatadi?"
    options:
      - "Mijoz paroli kaliti bilan, shuning uchun mijoz ticket'ni ochib, mazmunini o'qiydi"
      - "krbtgt kaliti bilan, shuning uchun xizmat uni ocha olmaydi va DC'dan tekshirtiradi"
      - "Xizmat akkaunti kaliti bilan, shuning uchun zaif parol oflayn taxmin xavfini beradi"
      - "DC'ning TLS sertifikati bilan, shuning uchun sertifikatsiz oflayn taxmin mumkin emas"
    answer: 2
    explain: "Service ticket xizmat o'zi ochishi kerak, shuning uchun u xizmat akkaunti kaliti bilan shifrlanadi. krbtgt kaliti TGT uchun ishlatiladi. Kalit paroldan olingani uchun kuchsiz parol xavfi aynan shu yerda (60-dars)."
  - q: "4768 hodisasida `PreAuthType` 0. Eng to'g'ri talqin qaysi?"
    options:
      - "Hujum aniq isbotlandi: bu qiymat ticket o'g'irlanganini ko'rsatadi, akkaunt o'chiriladi"
      - "Pre-authentication'siz TGT so'ralgan: DONT_REQ_PREAUTH va manba tekshiriladi"
      - "Foydalanuvchi parolni noto'g'ri kiritgan: akkauntdagi ketma-ket xato urinishlar sanaladi"
      - "Logon smart card bilan bajarilgan: sertifikat ishlatilganda parolga oid pre-authentication yo'q"
    answer: 1
    explain: "PreAuthType 0 pre-authentication'siz logon degani. Bayroq yoqilgan eski akkauntning oddiy logon'i ham shunday ko'rinadi, ya'ni alert belgi, isbot emas. Noto'g'ri parol 4771 da (0x18), smart card esa 15-17 turlarida ko'rinadi."
  - q: "Kerberos hodisalarida vaqt farqi va ticket muddati bo'yicha qaysi standart qiymatlar to'g'ri (Default Domain Policy)?"
    options:
      - "Clock skew 5 daqiqa, user ticket muddati 10 soat"
      - "Clock skew 1 soat, user ticket muddati 24 soat"
      - "Clock skew 30 soniya, user ticket muddati 7 kun"
      - "Clock skew cheklanmagan, user ticket muddati 10 soat"
    answer: 0
    explain: "Microsoft Learn bo'yicha standart clock skew chegarasi 5 daqiqa, user ticket uchun 10 soat. Vaqt farqi katta bo'lsa autentifikatsiya rad etiladi, shuning uchun NTP ham xavfsizlikka aloqador."
  - q: "4769 da `TicketEncryptionType` `0x17`, `ServiceName` esa `FS01$`. Bu xavf darajasi haqida nima deyiladi?"
    options:
      - "Kritik: RC4 bo'lgani uchun kompyuter akkaunti paroli oflayn taxminda albatta tez topiladi"
      - "Signal emas: `$` bilan tugaydigan xizmatlar uchun shifr turining umuman ahamiyati yo'q"
      - "Hammasi joyida: `0x17` bu AES256 belgisi, kompyuter akkauntida aynan shunday bo'lishi kerak"
      - "RC4 sababi tekshiriladi, lekin uzun tasodifiy parol tufayli oflayn taxmin xavfi kichik"
    answer: 3
    explain: "0x17 RC4-HMAC, AES256 esa 0x12. `$` bilan tugaydigan akkauntlarning paroli tizim tomonidan uzun va tasodifiy yaratiladi, shuning uchun xavf foydalanuvchi turidagi xizmat akkauntinikidan past. Baribir RC4 sababini topib o'chirish kerak."
  - q: "2026 yil aprel yangilanishlaridan keyin `msDS-SupportedEncryptionTypes` sozlanmagan akkaunt uchun KDC standarti qanday?"
    options:
      - "DES (0x3) qoladi: AES va RC4 ni administrator har akkauntda o'zi yoqishi kerak"
      - "Standart AES-SHA1 (0x18) bo'ldi; RC4 kerak bo'lsa, u akkauntda aniq sozlanadi"
      - "RC4 va AES birga (0x1c): eski klientlar uchun RC4 standartda ochiq qoladi"
      - "Standart o'zgarmagan: sozlanmagan akkauntga KDC hamon RC4 ticket beradi"
    answer: 1
    explain: "Microsoft'ning CVE-2026-20833 bo'yicha qo'llanmasiga ko'ra standart `DefaultDomainSupportedEncTypes` AES-SHA1 ga o'tdi; administrator aniq qo'ygan sozlama saqlanadi va ogohlantirish hodisalari yoziladi. Shu sabab audit akkauntdagi aniq RC4 ruxsatini izlaydi."
  - q: "Nega mijoz xizmatga ulanganda parolni qayta yubormaydi?"
    options:
      - "Parol ticket ichiga yozilgan bo'ladi va xizmat uni o'zi o'qib tekshiradi"
      - "DC foydalanuvchi parolini xizmatga shifrlangan kanal orqali o'zi yuboradi"
      - "Xizmat birinchi ulanishda parolni keshlab, keyingi safar o'shani solishtiradi"
      - "Ticket va session key yetarli: keyingi so'rovlar shular bilan isbotlanadi"
    answer: 3
    explain: "Parol (undan olingan kalit) faqat AS almashinuvida ishlatiladi. Keyin TGT va TGT session key, so'ng service ticket va service session key qo'llanadi. Parol ticket ichiga yozilmaydi."
task:
  title: "Kerberos hodisasidagi belgilarni ajratish"
  prompt: |
    `signals(e)` funksiyasini yozing. `e` - DC hodisasi (`eventId`, `ServiceName`, `TicketEncryptionType`, `PreAuthType`, `Status`). U belgilar ro'yxatini **alifbo tartibida** qaytaradi:

    - `rc4-user-service`: 4769, `Status` `0x0`, etype `0x17`, `ServiceName` `$` bilan tugamaydi va `krbtgt` emas.
    - `no-preauth`: 4768, `Status` `0x0`, `PreAuthType` `"0"`.
    - `bad-password`: 4771, `Status` `0x18`.
    - `ticket-failed`: 4769 va `Status` `0x0` emas.
  lang: ts
  starter: |
    type Ev = { eventId: number; ServiceName?: string; TicketEncryptionType?: string; PreAuthType?: string; Status?: string };

    function signals(e: Ev): string[] {
      // TODO: faqat RC4 ni tekshirish yetmaydi
      return e.TicketEncryptionType === "0x17" ? ["rc4-user-service"] : [];
    }

    console.log(signals({ eventId: 4769, ServiceName: "FS01$", TicketEncryptionType: "0x17", Status: "0x0" }));
  solution: |
    type Ev = { eventId: number; ServiceName?: string; TicketEncryptionType?: string; PreAuthType?: string; Status?: string };

    function signals(e: Ev): string[] {
      const out: string[] = [];
      const svc = e.ServiceName ?? "";
      if (e.eventId === 4769 && e.Status === "0x0" && e.TicketEncryptionType === "0x17" && !svc.endsWith("$") && svc !== "krbtgt") out.push("rc4-user-service");
      if (e.eventId === 4768 && e.Status === "0x0" && e.PreAuthType === "0") out.push("no-preauth");
      if (e.eventId === 4771 && e.Status === "0x18") out.push("bad-password");
      if (e.eventId === 4769 && e.Status !== "0x0") out.push("ticket-failed");
      return out.sort();
    }

    console.log(signals({ eventId: 4769, ServiceName: "FS01$", TicketEncryptionType: "0x17", Status: "0x0" }));
  solutionNotes: |
    - Har belgi avval `eventId` bilan boshlanadi: bitta maydon nomi turli hodisalarda turlicha ma'no beradi.
    - `$` va `krbtgt` istisnolari shovqinni kamaytiradi; ular xavfsiz degani emas, faqat boshqa toifa.
    - Muvaffaqiyatsiz hodisalarda etype `0xFFFFFFFF` bo'ladi, shuning uchun RC4 qoidasi `Status` ni tekshiradi.
  checklist:
    - "`krbtgt` va `$` xizmatlar RC4 belgisini bermaydi"
    - "4771 da faqat `0x18` noto'g'ri parol deb hisoblanadi"
    - "muvaffaqiyatsiz 4769 `ticket-failed` beradi"
    - "noma'lum hodisa bo'sh ro'yxat qaytaradi"
---

## Muammo

Avtopark MChJ administratori so'raydi: "Parol bir marta kiritiladi, keyin fayl serveri, ichki portal va baza o'zi ochiladi. Bu qanday ishlaydi va qayerda zaif?" Javobsiz AD auditi mumkin emas. Keyingi mavzular (service account, delegatsiya, DC hodisalari) Kerberos xabarlari va kalitlari tilida gapiradi.

Tipik xato: tester `4769` dagi RC4 qiymatini ko'rib "Kerberoasting bo'ldi" deb yozadi yoki har `PreAuthType 0` ni hujum deb e'lon qiladi. Ikkalasi ham asosli bo'lishi mumkin, lekin dalil emas. Protokol qanday ishlashini bilsangiz, hodisa nimani isbotlaydi va nimani isbotlamasligini ayta olasiz. Bu darsda hech qanday ticket yoki hash ishlatilmaydi: hammasi maydon nomlari va ramziy belgilar darajasida.

## Asosiy g'oya

Kerberos (RFC 4120) ishonchli uchinchi tomon - **Key Distribution Center (KDC)** ga tayanadi. AD da KDC har domain controller'da ishlaydi. KDC ikki xizmatga ega: **Authentication Service (AS)** va **Ticket-Granting Service (TGS)**. Ishtirokchilar:

- **mijoz** (foydalanuvchi), paroldan olingan uzoq muddatli kalitga ega;
- **xizmat**, o'z akkaunti kalitiga ega (masalan `cifs/fs01...` uchun `FS01$`);
- **KDC**, hamma akkaunt kalitlarini biladi, jumladan maxsus `krbtgt` akkauntinikini.

Parol tarmoq bo'ylab yuborilmaydi. Uning o'rniga vaqtincha **session key**'lar va **ticket**'lar ishlatiladi. Ticket - shifrlangan "guvohnoma": kim uchun, qaysi muddatga, qanday flag'lar bilan berilgani va session key yozilgan.

```mermaid
sequenceDiagram
  participant C as Mijoz
  participant K as "KDC (DC)"
  participant S as Xizmat
  C->>K: AS-REQ (pre-auth bilan)
  K-->>C: AS-REP (TGT)
  C->>K: TGS-REQ (TGT va authenticator, SPN)
  K-->>C: TGS-REP (service ticket)
  C->>S: AP-REQ (service ticket va authenticator)
  S-->>C: AP-REP (mutual bo'lsa)
```

### AS almashinuvi

Mijoz `AS-REQ` yuboradi. Odatda unda **pre-authentication** ma'lumoti bor: joriy vaqt mijoz kaliti bilan shifrlanadi, KDC ochib tekshiradi va parolni bilishini tasdiqlaydi. Javob `AS-REP`: **TGT** (Ticket-Granting Ticket) va TGT session key. TGT'ning ichini faqat KDC o'qiy oladi, chunki u `krbtgt` kaliti bilan shifrlangan; session key nusxasi esa mijoz kaliti bilan shifrlangan.

Akkauntda `DONT_REQ_PREAUTH` yoqilgan bo'lsa, KDC so'rovchi parolni bilishini tekshirmaydi. Javobdagi mijoz kaliti bilan shifrlangan qism olingan odam parolni oflayn taxmin qilishga urinishi mumkin. Bu AS-REP roasting xavfi (ATT&CK T1558.004). Tuzatish: pre-authentication'ni yoqish va parolni almashtirish.

### TGS va AP almashinuvlari

Mijoz TGT'ni va **authenticator**'ni (ism va vaqt, TGT session key bilan shifrlangan) yuborib, kerakli xizmatning **SPN** (Service Principal Name, masalan `MSSQLSvc/fs01...:1433`) uchun ticket so'raydi. KDC shu yerda xizmatga kirish huquqini tekshirmaydi: huquqni xizmatning o'zi hal qiladi. Javob `TGS-REP`: **service ticket** xizmat akkaunti kaliti bilan shifrlanadi.

`AP-REQ` da mijoz service ticket va yangi authenticator beradi. Xizmat ticket'ni o'z kaliti bilan ochadi, ichidan session key oladi va authenticator'ni tekshiradi. U buning uchun har safar DC'ga murojaat qilishi shart emas. `AP-REP` qaytsa, mijoz ham xizmatning haqiqiyligini tekshiradi (mutual authentication).

### SPN nima uchun kerak

KDC xizmatni nomi bo'yicha topadi. **SPN** xizmat sinfi va kompyuter nomidan iborat (`cifs/fs01.corp.avtopark.test`), ba'zan port bilan. U katalogda aynan bitta akkauntga bog'langan bo'lishi kerak: takrorlangan SPN autentifikatsiyani buzadi. Kompyuter akkaunti `HOST/` SPN'lari orqali odatiy xizmatlarni qoplaydi, qo'lda qo'shilgan SPN'lar esa ko'pincha foydalanuvchi turidagi xizmat akkauntlarida turadi. Mijoz SPN'ni topa olmasa yoki IP manzil bilan ulansa, odatda Kerberos o'rniga NTLM ishlatiladi: keyingi darsning mavzusi shu bilan bog'liq.

### Nima qayerda qoladi

Olingan TGT va service ticket'lar kompyuterda xotirada keshlanadi, shuning uchun foydalanuvchi parolni qayta kiritmaydi. Bu qulaylikning narxi: kompyuter ustidan administrator nazoratiga ega bo'lgan kishi shu yerdagi sessiyalar uchun xavf tug'diradi. Shuning uchun imtiyozli akkaunt quyi darajadagi kompyuterda ishlamasligi kerak (62-dars). Akkauntni o'chirish yoki parolni almashtirish ham berilgan ticket'larni o'sha zahoti yo'q qilmaydi: hodisaga javob rejasida ticket muddati va faol sessiyalarni uzish hisobga olinadi.

### Xato kodlarini o'qish

Muvaffaqiyatsiz hodisadagi kod sababni aytadi: `0x6` foydalanuvchi topilmadi, `0x7` xizmat (SPN) topilmadi, `0x12` akkaunt o'chirilgan, muddati o'tgan yoki bloklangan, `0x18` pre-authentication muvaffaqiyatsiz (`4771` da), `0x25` vaqt farqi katta. Ko'p `0x6` - mavjud bo'lmagan nomlarni sanab chiqish belgisi bo'lishi mumkin, ko'p `0x7` esa noto'g'ri sozlangan dastur yoki SPN'larni qidirish. Kodni o'qimasdan "hujum" deyish xato.

## Chuqurroq: kalitlar, PAC, etype va muddatlar

### Kalit xaritasi

| Nima | Qaysi kalit bilan | Kim ocha oladi |
|---|---|---|
| AS-REQ pre-auth timestamp | mijoz kaliti | KDC |
| TGT ichi | `krbtgt` kaliti | faqat KDC |
| AS-REP ichidagi session key | mijoz kaliti | mijoz |
| Service ticket ichi | xizmat akkaunti kaliti | xizmat va KDC |
| Authenticator | session key | qarshi tomon |

Har shifrlashda **key usage** raqami ishlatiladi (RFC 4120 7.5.1), shunda bir kontekstdagi shifrlangan qismni boshqasida qayta ishlatib bo'lmaydi.

Bundan muhim xulosa: `krbtgt` kaliti oshkor bo'lsa, KDC ishonadigan ticket'larni soxtalashtirish xavfi paydo bo'ladi (Golden Ticket deb ataladi). Domen buzilganidan keyingi tiklashda `krbtgt` paroli ikki marta almashtiriladi, chunki akkaunt oxirgi ikki parolni saqlaydi. Ikki almashtirish orasida replikatsiya va mavjud ticket'lar muddati hisobga olinishi kerak; rejasiz qilingan almashtirish o'zi uzilish beradi.

### Domenlar aro: referral

Foydalanuvchi boshqa domendagi xizmatga kirsa, o'z domenining KDC'si service ticket bermaydi, balki qo'shni domen KDC'siga yo'naltiradigan (referral) ticket beradi. Qaysi yo'l mavjudligini trust'lar belgilaydi. Bitta forest ichida trust'lar avtomatik va tranzitiv, shuning uchun bir domendagi zaif akkaunt boshqa domen resurslariga ham aloqador bo'lishi mumkin (55-darsdagi chegara masalasi). Scope'da faqat bitta domen bo'lsa, referral orqali ko'rinadigan boshqa domen xizmatlariga so'rov yuborilmaydi.

### PAC

Microsoft kengaytmasi (MS-KILE) ticket ichiga **PAC** (Privilege Attribute Certificate) qo'shadi: foydalanuvchining SID'i va guruhlari. Xizmat guruhlar asosida ruxsat beradi. Amaliy oqibat: guruhga yangi qo'shilgan foydalanuvchida eski ticket yangi guruhni ko'rsatmaydi, chiqarilgan foydalanuvchida esa eski ticket muddati tugaguncha huquq qoladi.

### Encryption type

| Etype | Nomi | Hodisadagi qiymat |
|---|---|---|
| 17 | aes128-cts-hmac-sha1-96 | `0x11` |
| 18 | aes256-cts-hmac-sha1-96 | `0x12` |
| 23 | rc4-hmac | `0x17` |

RC4 kaliti NT hash'ning o'zi (48-darsda): tuzsiz va takroriy hisoblashsiz, AES kaliti esa tuz va ko'p iteratsiya bilan chiqariladi. Shuning uchun RC4'da oflayn taxmin ancha arzon. 2026 yil aprel yangilanishlaridan boshlab Microsoft KDC standarti `msDS-SupportedEncryptionTypes` sozlanmagan akkauntlar uchun faqat AES-SHA1 ga o'tdi (CVE-2026-20833 bo'yicha qo'llanma). Administrator aniq RC4 qo'ygan akkauntlar esa saqlanadi va System logida KDCSVC ogohlantirishlari (201-209 oralig'i) yoziladi. Demak audit endi "RC4 standartmi" emas, "kim uni aniq ruxsat etgan" degan savolga javob izlaydi.

### Muddat va vaqt

Default Domain Policy'da user ticket maksimal muddati 10 soat, kompyuterlar vaqtidagi ruxsat etilgan farq (clock skew) 5 daqiqa. Vaqt farqi katta bo'lsa autentifikatsiya rad etiladi, shuning uchun NTP sozlamasi ham audit ro'yxatida.

### Auditda nimani tekshiramiz

Protokolning har bosqichiga bitta savol mos keladi. AS: qaysi akkauntlarda pre-authentication o'chirilgan va nega? TGS: qaysi SPN'lar foydalanuvchi turidagi akkauntda, ularning paroli qachon almashgan va qaysi etype ruxsat etilgan? AP: xizmat PAC'dagi guruhlarga qanday tayanadi? Muhit: DC'lar qaysi etype'larni ishlatadi, `krbtgt` paroli oxirgi marta qachon almashgan, vaqt manbasi bitta-mi? Bu savollarning hech biri uchun ticket kerak emas: javob katalog atributlari, GPO va DC hodisalarida.

## Misol: xabarlar va DC hodisalari

> **Ta'lim maqsadida.** Kerberos so'rovlari bo'yicha AD bilan ishlash faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda buni egasining yozma ruxsati va kelishilgan scope doirasida, test akkauntlari bilan bajaring. Ruxsatsiz bajarish 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

`pt.kerberos.flow` xabarlarning ramziy modelini beradi: maydon nomlari standartdan, qiymatlarda bayt, kalit yoki ticket yo'q.

```pt run
const flow = pt.kerberos.flow({ user: "m.ergasheva", service: "cifs/fs01.corp.avtopark.test" });
for (const s of flow.steps) console.log(s.msg.padEnd(8), s.encrypted.map((e: any) => `${e.part.split(" ")[0]} [ku ${e.keyUsage}]`).join(", ") || "-");
const weak = pt.kerberos.flow({ user: "b.aliyev", service: "cifs/fs01.corp.avtopark.test", preauth: false });
console.log("pre-auth yoqilgan AS-REQ shifrlangan qismlar:", flow.steps[0].encrypted.length);
console.log("pre-auth o'chiq AS-REQ shifrlangan qismlar:", weak.steps[0].encrypted.length);
```

```text
AS-REQ   padata-value [ku 1]
AS-REP   ticket.enc-part [ku 2], enc-part [ku 3]
TGS-REQ  authenticator [ku 7]
TGS-REP  ticket.enc-part [ku 2], enc-part [ku 8]
AP-REQ   authenticator [ku 11]
AP-REP   enc-part [ku 12]
pre-auth yoqilgan AS-REQ shifrlangan qismlar: 1
pre-auth o'chiq AS-REQ shifrlangan qismlar: 0
```

Endi laboratoriyada Kerberos kirish DC logida qanday ko'rinishini ko'ramiz: bitta oddiy, bitta pre-authentication o'chirilgan akkaunt, keyin SPN'li `svc_sql` xizmati.

```pt run
const lab = pt.lab();
lab.ad.kerberos({ user: "m.ergasheva", service: "cifs/fs01.corp.avtopark.test" });
lab.ad.kerberos({ user: "b.aliyev", service: "cifs/fs01.corp.avtopark.test" });
lab.ad.kerberos({ user: "m.ergasheva", service: "MSSQLSvc/fs01.corp.avtopark.test:1433" });
pt.table(lab.eng.events({ source: "dc" }).map((e: any) => ({
  id: e.data.eventId, kim: String(e.data.TargetUserName).split("@")[0], xizmat: e.data.ServiceName,
  etype: e.data.TicketEncryptionType, preauth: e.data.PreAuthType ?? "-",
})));
```

```text
 id   | kim         | xizmat  | etype | preauth
------+-------------+---------+-------+---------
 4768 | m.ergasheva | krbtgt  | 0x12  | 2
 4769 | m.ergasheva | FS01$   | 0x12  | -
 4768 | b.aliyev    | krbtgt  | 0x12  | 0
 4769 | b.aliyev    | FS01$   | 0x12  | -
 4768 | m.ergasheva | krbtgt  | 0x12  | 2
 4769 | m.ergasheva | svc_sql | 0x12  | -
```

Har kirishda ikki hodisa bor: `4768` (TGT) va `4769` (service ticket). `b.aliyev` qatorida `preauth` 0: akkauntdagi bayroq natijasi, bu oddiy kunlik kirishda ham shunday ko'rinadi. `4769` dagi `ServiceName` SPN emas, xizmat akkaunti nomi: `cifs/fs01` uchun `FS01$`, SQL uchun `svc_sql`. Model `svc_sql` akkauntida AES ham ruxsat etilgani uchun AES256 (`0x12`) beradi. Bu RC4 ruxsati yo'q degani emas: atributda RC4 bit'i ham bor va 60-darsda shu sozlama topilma bo'ladi.

Noto'g'ri parol esa `4771` (pre-authentication failed) bilan ko'rinadi. Model uni `logon` orqali yozadi.

```pt run
const lab = pt.lab();
lab.ad.logon({ user: "m.ergasheva", computer: "fs01", ok: false, from: "ws-101" });
for (const e of lab.eng.events({ source: "dc" }))
  console.log(e.data.eventId, e.host.split(".")[0], e.data.TargetUserName, e.data.Status ?? e.data.SubStatus);
```

```text
4771 dc01 m.ergasheva 0x18
4625 fs01 m.ergasheva 0xc000006d
```

DC `4771` yozadi (`0x18` - noto'g'ri parol), urinish qilingan server esa `4625`. Model ikkalasini ham yozadi; real muhitda Kerberos'da parol xato bo'lsa, so'rov serverga yetmasligi mumkin va `4625` kirish urinilgan mashinada paydo bo'ladi. 51-darsda aytilganidek, faqat DC logini yig'ish manzarani to'liq bermaydi.

### Mashq: hodisadagi belgi

DC hodisasidan zaiflik va anomaliya belgilarini ajrating. Starter faqat RC4 ni tekshiradi va ko'p shovqin beradi.

```pt run
type Ev = { eventId: number; ServiceName?: string; TicketEncryptionType?: string; PreAuthType?: string; Status?: string };

function signals(e: Ev): string[] {
  // TODO: faqat RC4 ni tekshirish yetmaydi
  return e.TicketEncryptionType === "0x17" ? ["rc4-user-service"] : [];
}

console.log(signals({ eventId: 4769, ServiceName: "FS01$", TicketEncryptionType: "0x17", Status: "0x0" }));
```

```pt test
check("foydalanuvchi turidagi xizmatda RC4", () => signals({ eventId: 4769, ServiceName: "svc_old", TicketEncryptionType: "0x17", Status: "0x0" }).join() === "rc4-user-service");
check("kompyuter akkaunti va krbtgt chiqarib tashlanadi", () => signals({ eventId: 4769, ServiceName: "FS01$", TicketEncryptionType: "0x17", Status: "0x0" }).length === 0 && signals({ eventId: 4769, ServiceName: "krbtgt", TicketEncryptionType: "0x17", Status: "0x0" }).length === 0);
check("pre-auth'siz TGT", () => signals({ eventId: 4768, PreAuthType: "0", Status: "0x0" }).join() === "no-preauth");
check("noto'g'ri parol faqat 0x18", () => signals({ eventId: 4771, Status: "0x18" }).join() === "bad-password" && signals({ eventId: 4771, Status: "0x17" }).length === 0);
check("muvaffaqiyatsiz service ticket", () => signals({ eventId: 4769, ServiceName: "svc_old", TicketEncryptionType: "0xffffffff", Status: "0x7" }).join() === "ticket-failed");
check("AES va boshqa hodisa bo'sh", () => signals({ eventId: 4769, ServiceName: "svc_old", TicketEncryptionType: "0x12", Status: "0x0" }).length === 0 && signals({ eventId: 4624 }).length === 0);
```

### Natijani hisobotga aylantirish

Laboratoriyadagi `b.aliyev` holati shunday yoziladi. Topilma: akkauntda Kerberos pre-authentication talab qilinmaydi. Dalil: `userAccountControl` dagi 0x400000 bayrog'i va `4768` da `PreAuthType` 0. Ta'sir: akkaunt nomini bilgan kishi parolni oflayn taxmin qilishga urinishi mumkin, natija parol kuchiga bog'liq; bu test parolni sinamagan. Tavsiya: bayroqni olib tashlash, parolni almashtirish, bayroq nega qo'yilganini (eski buxgalteriya dasturi) aniqlash va dasturni yangilash. Retest: atribut o'zgargan va keyingi kirishda `PreAuthType` 2.

E'tibor bering: ta'sir shartli yozildi va o'lchanmagan narsa o'lchanmagan deb aytildi.

## Qachon qo'llamaslik kerak

**Hodisani isbot deb yozmang.** RC4 ticket eski qurilma yoki dasturdan kelishi mumkin, `PreAuthType 0` esa bayrog'i yoqilgan akkauntning oddiy kirishi. Xulosa uchun manba kompyuter, vaqt, hajm va akkaunt egasining tasdig'i kerak.

**RC4'ni ko'rib-ko'rmay o'chirmang.** Eski integratsiyalar to'xtab qolishi mumkin. Avval kim RC4 ishlatayotganini hodisalar bo'yicha yig'ing, akkaunt parolini almashtirib AES kalitlarini yarating, keyin cheklang.

**Production'da `krbtgt` almashtirish sinov emas.** Bu alohida reja, muloqot va orqaga qaytish yo'lini talab qiladigan operatsiya; uni pentest davomida qilmang.

**Model chegarasi.** Laboratoriyada bayt va kriptografiya yo'q, RC4 standart o'zgarishi soddalashtirilgan: model KDC ticket turini akkaunt atributiga qarab tanlaydi.

## Himoyachi nuqtai nazaridan

DC'da Account Logon audit'i yoqilgan bo'lsin: `4768`, `4769`, `4771`. Asosiy filtrlar: RC4 (`0x17`) service ticket'lari, `PreAuthType 0`, bir manbadan ko'p akkaunt uchun `4771`, qisqa vaqtda bir akkauntdan ko'p turli xizmatga `4769`. Yangilangan DC'larda `4768` hodisasiga akkaunt, xizmat va DC qo'llab-quvvatlaydigan etype maydonlari qo'shilgan, RC4 ishlatuvchilarni topishda ular foydali.

Sozlash tomonda: pre-authentication hamma akkauntda, xizmat akkauntlarida AES va uzun tasodifiy parol yoki gMSA, imtiyozli akkauntlar Protected Users guruhida (62-darsda), DC va klientlarda bir xil vaqt manbasi.

## Xulosa

- AS parolni isbotlaydi va TGT beradi, TGS xizmat uchun ticket beradi, AP xizmatga ko'rsatadi.
- TGT `krbtgt` kaliti, service ticket xizmat akkaunti kaliti bilan shifrlanadi: zaif xizmat paroli va `krbtgt` kaliti eng nozik joylar.
- Pre-authentication o'chiq akkaunt va aniq RC4 ruxsati audit topilmasi.
- `4768`, `4769`, `4771` asosiy iz; har biri belgi, isbot emas.
- Keyingi dars - Kerberos ishlamaganda hamon paydo bo'ladigan NTLM.
