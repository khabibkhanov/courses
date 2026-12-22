---
n: 55
slug: ad-tuzilishi
title: "Active Directory tuzilishi: domen, forest, OU va GPO"
summary: "Active Directory Domain Services obyektlari va chegaralari: forest, domen, OU, SID, guruhlar, userAccountControl bayroqlari va Group Policy qo'llanish tartibi. Laboratoriyada corp.avtopark.test katalogidan LDAP so'rovlari bilan inventar tuziladi, so'rovning domain controller logida odatda ko'rinmasligi va GPO ustuvorligini hisoblaydigan funksiya ko'rsatiladi."
duration: 55
sources:
  - id: ms-adds-overview
    note: "AD DS vazifasi: katalog, obyektlar haqidagi ma'lumotni saqlash va autentifikatsiya hamda ruxsat tekshiruvi"
  - id: ms-adts
    note: "Katalog modeli: naming context, obyekt sinflari va atributlari, LDAP orqali kirish, userAccountControl bayroqlari"
  - id: ms-gpo
    note: "Group Policy umumiy tavsifi: GPO, site, domen va OU'ga bog'lash"
  - id: ms-gpo-processing
    note: "Group Policy qo'llanish tartibi, Enforced, Block Inheritance va yangilanish oralig'i"
  - id: ms-appendix-l
    note: "Kuzatiladigan AD hodisalari ro'yxati"
  - id: ms-event-5136
    note: "5136 hodisasi: maydonlari va qachon yoziladi"
quiz:
  - q: "Mijoz ikki bo'limni alohida domenga ajratgan va \"endi ular bir-biridan to'liq izolyatsiyalangan\" deydi. Ikkala domen bitta forest'da. Qaysi javob to'g'ri?"
    options:
      - "Ha: Active Directory'da har bir domen alohida va mustaqil xavfsizlik chegarasi hisoblanadi"
      - "Ha, agar har domenda o'z Domain Admins guruhi bo'lsa va ular bir-biriga a'zo qilinmagan bo'lsa"
      - "Yo'q: xavfsizlik chegarasi forest, uning ichidagi domenlar to'liq izolyatsiya bermaydi"
      - "Domenning o'zi yetmaydi: har bo'lim alohida OU'larga ham ajratilsa, to'liq izolyatsiya bo'ladi"
    answer: 2
    explain: "Bitta forest schema, configuration va global catalog'ni ulashadi, domenlar o'zaro ikki tomonlama tranzitiv trust bilan bog'langan. Alohida Domain Admins guruhi boshqaruv chegarasi, xavfsizlik chegarasi emas. OU esa undan ham kichik boshqaruv birligi."
  - q: "OU'da Block Inheritance yoqilgan, domen darajasidagi GPO havolasi esa Enforced. OU'dagi kompyuterga domen GPO qo'llanadimi?"
    options:
      - "Ha, Enforced havola Block Inheritance'dan ustun"
      - "Yo'q, Block Inheritance hamma narsani to'sadi"
      - "Faqat foydalanuvchi sozlamalari qo'llanadi"
      - "Faqat GPO security filtering'siz bo'lsa qo'llanadi va Enforced ahamiyatsiz"
    answer: 0
    explain: "Microsoft Learn bo'yicha Block Inheritance yuqori konteynerlardagi oddiy havolalarni to'sadi, Enforced havolani esa to'smaydi. Security filtering alohida mexanizm va Enforced mantig'ini bekor qilmaydi."
  - q: "`userAccountControl` qiymati 4194816. Laboratoriyadagi `uacFlags` uni `NORMAL_ACCOUNT` va `DONT_REQ_PREAUTH` deb ajratadi. Auditor nima deb yozadi?"
    options:
      - "Akkaunt o'chirib qo'yilgan: unda u hozir tizimga kira olmaydi, past darajada qayd etiladi"
      - "Akkauntga parol talab qilinmaydi: bo'sh parol bilan kirish mumkin, darhol parol o'rnatiladi"
      - "Akkaunt domain controller'niki: yuqori huquqli obyekt sifatida alohida nazoratga olinadi"
      - "Kerberos pre-authentication talab qilinmaydi: alohida topilma, uni yoqish tavsiya qilinadi"
    answer: 3
    explain: "0x400000 bayrog'i DONT_REQ_PREAUTH, 0x200 esa NORMAL_ACCOUNT. O'chirilgan akkaunt 0x2, parolsizlikka ruxsat 0x20, DC esa 0x2000 bayrog'i bilan ko'rinadi. 56-darsda bu sozlamaning xavfi ochiladi."
  - q: "Pentester LDAP orqali butun katalogdagi kompyuterlarni so'radi, mijoz SOC esa DC xavfsizlik logida hech narsa ko'rmadi. Nega?"
    options:
      - "LDAP so'rovlari DC'ga yetib bormaydi: ular global catalog keshidan javob oladi"
      - "LDAP o'qishi odatiy sozlamada Security logga alohida hodisa yozmaydi"
      - "DC xavfsizlik logiga autentifikatsiyasiz (anonim) LDAP so'rovlarigina tushadi"
      - "So'rov Kerberos ticket bilan shifrlangani uchun DC uning mazmunini yoza olmaydi"
    answer: 1
    explain: "Oddiy o'qish AD da normal faoliyat va audit bo'yicha alohida yozilmaydi. Directory Service logidagi 1644 kabi diagnostika yozuvlari alohida yoqiladi. SOC bu bo'shliqni bilishi kerak: hisobotdagi kuzatuvlarning biri shu."
  - q: "Nega auditor akkauntlarni nom bilan emas, SID bilan solishtirishni tavsiya qiladi?"
    options:
      - "Nom o'zgarishi mumkin, o'rnatilgan obyektlarning RID qiymati esa o'zgarmaydi"
      - "SID nomdan qisqa va katalogda qidirish tezroq, hisobot jadvali ham ixcham bo'ladi"
      - "SID ichida parol hash'i ham bor, shuning uchun parolni almashtirishni tekshirsa bo'ladi"
      - "Akkaunt nomi mahalliylashtirilgan tizimlarda avtomatik tarjima qilinib, har kuni o'zgaradi"
    answer: 0
    explain: "`Administrator` akkaunti nomini o'zgartirish mumkin, lekin RID 500 qoladi; `krbtgt` 502, Domain Admins 512. SID parol saqlamaydi. Hisobot dalilida SID yozish nom o'zgarganda ham obyektni aniq ko'rsatadi."
task:
  title: "GPO ustuvorligini hisoblash"
  prompt: |
    `effective(links, blockAt)` funksiyasini yozing. Har `link` bitta sozlamaning GPO havolasi: `level` (`local`, `site`, `domain`, `ou`), `depth` (OU uchun 1 = yuqori OU, boshqalarda 0), `order` (bitta konteyner ichida havola tartibi, kichigi ustun), `enforced`, `value`. `blockAt` - Block Inheritance yoqilgan OU chuqurligi (0 = yo'q). Natija - kompyuterda amal qiladigan `value` yoki `"sozlanmagan"`.

    1. Block Inheritance `blockAt` dan yuqoridagi (site, domain va chuqurligi `blockAt` dan kichik OU) **enforced bo'lmagan** havolalarni o'chiradi. Local policy o'chirilmaydi.
    2. Enforced havolalar oddiylardan ustun; enforced'lar orasida iyerarxiyada yuqoridagisi yutadi.
    3. Oddiy havolalar orasida kompyuterga yaqinrog'i yutadi: local, site, domain, OU (ota OU, keyin bola OU).
    4. Bir xil darajada `order` kichigi yutadi.
  lang: ts
  starter: |
    type Link = { level: "local" | "site" | "domain" | "ou"; depth: number; order: number; enforced: boolean; value: string };

    function effective(links: Link[], blockAt: number): string {
      // TODO: enforced va Block Inheritance hali hisobga olinmagan
      const last = links[links.length - 1];
      return last ? last.value : "sozlanmagan";
    }

    console.log(effective([
      { level: "domain", depth: 0, order: 1, enforced: false, value: "SMB signing: majburiy" },
      { level: "ou", depth: 1, order: 1, enforced: false, value: "SMB signing: majburiy emas" },
    ], 0));
  solution: |
    type Link = { level: "local" | "site" | "domain" | "ou"; depth: number; order: number; enforced: boolean; value: string };

    function effective(links: Link[], blockAt: number): string {
      const rank = (l: Link) => (l.level === "local" ? 0 : l.level === "site" ? 1 : l.level === "domain" ? 2 : 2 + l.depth);
      const blocked = (l: Link) => blockAt > 0 && !l.enforced && l.level !== "local" && (l.level !== "ou" || l.depth < blockAt);
      const left = links.filter((l) => !blocked(l));
      const forced = left.filter((l) => l.enforced).sort((a, b) => rank(a) - rank(b) || a.order - b.order);
      const plain = left.filter((l) => !l.enforced).sort((a, b) => rank(b) - rank(a) || a.order - b.order);
      const win = forced[0] ?? plain[0];
      return win ? win.value : "sozlanmagan";
    }

    console.log(effective([
      { level: "domain", depth: 0, order: 1, enforced: false, value: "SMB signing: majburiy" },
      { level: "ou", depth: 1, order: 1, enforced: false, value: "SMB signing: majburiy emas" },
    ], 0));
  solutionNotes: |
    - Har konteynerga bitta son (rank) beriladi: local 0, site 1, domain 2, OU esa `2 + depth`.
    - Oddiy havolada katta rank yutadi, enforced havolada kichik rank: tartib teskari bo'ladi.
    - Block Inheritance filtri saralashdan oldin qo'llanadi va enforced havolani hech qachon o'chirmaydi.
    - Model bitta sozlamani ko'radi; real GPO'da security filtering va WMI filter ham qo'llanishni cheklaydi.
  checklist:
    - "massivdagi tartib natijaga ta'sir qilmaydi"
    - "enforced havola Block Inheritance bilan o'chmaydi"
    - "enforced'lar orasida yuqori konteyner yutadi"
    - "local policy Block Inheritance'ga bo'ysunmaydi"
---

## Muammo

Avtopark MChJ shartnomaning ikkinchi bosqichini boshlaydi: ichki tarmoqdan, bitta oddiy domen akkaunti bilan Active Directory'ni baholash. Mijoz administratori "bizda hammasi oddiy: bitta domen, bir nechta OU, GPO'lar sozlangan" deydi. Bir necha soatdan keyin esa savollar boshlanadi. Domain Admins'da kim bor? Ichma-ich guruhlar orqali kim yana domen administratoriga aylanadi? OU'ga qo'yilgan xavfsizlik GPO'si haqiqatan qo'llanadimi yoki boshqa havola uni bosib ketganmi? Eski akkauntlarda qanday bayroqlar qolgan?

Bu savollarga javob berish uchun katalog qanday tuzilganini bilish shart. Tuzilmani tushunmagan tester ikki xil xato qiladi: topilmani noto'g'ri chegaraga yozadi (masalan "boshqa domen bizdan ajratilgan") yoki GPO ekranidagi nomga ishonib, sozlama amalda qo'llanmayotganini sezmaydi. Ushbu dars 7-modulning asosi: keyingi darslardagi Kerberos, NTLM, ACL va graf tahlili shu obyektlar ustida ishlaydi.

## Asosiy g'oya

### AD DS nima

Active Directory Domain Services (AD DS) tarmoq obyektlari (foydalanuvchilar, kompyuterlar, guruhlar va boshqalar) haqidagi ma'lumotni saqlaydigan katalog va uni ishlatadigan xizmat. Uni domain controller (DC) lar yuritadi. DC ikki muhim ishni birlashtiradi: katalogga LDAP orqali javob beradi va Kerberos hamda NTLM orqali autentifikatsiya qiladi. Shuning uchun DC ustidan nazorat domen ustidan nazorat degani: kimning kimligini hal qiladigan baza va kalitlar shu yerda.

### Iyerarxiya va chegaralar

- **Forest** - bitta schema (obyekt sinflari va atributlari ta'rifi), bitta configuration (site va replikatsiya) va global catalog'ni ulashadigan domenlar to'plami. Forest ichidagi domenlar ikki tomonlama tranzitiv trust bilan bog'langan.
- **Domain** - forest ichidagi bo'lim: o'z obyektlari, o'z DC'lari va o'z siyosatlari. Laboratoriyada `corp.avtopark.test`.
- **Organizational unit (OU)** - domen ichida obyektlarni guruhlash uchun konteyner. OU'ga GPO bog'lanadi va boshqaruv huquqi delegatsiya qilinadi.

Eng ko'p uchraydigan noto'g'ri tasavvur: "har domen alohida xavfsizlik chegarasi". Microsoft'ning arxitektura hujjati aksini aytadi: oxirgi xavfsizlik chegarasi forest, domen emas. Domen boshqaruv va ayrim siyosatlar (masalan parol siyosati) chegarasi, lekin bitta forest ichidagi xizmat administratorlaridan to'liq izolyatsiya bermaydi. OU esa umuman xavfsizlik chegarasi emas, faqat boshqaruv birligi.

```mermaid
flowchart TD
  F["Forest: corp.avtopark.test"] --> D["Domain: corp.avtopark.test"]
  D --> OU1["OU=Domain Controllers"]
  D --> OU2["OU=Servers"]
  D --> OU3["OU=Workstations"]
  D --> OU4["OU=Tier0, OU=IT, OU=Users, OU=ServiceAccounts"]
  G["GPO: Workstation Baseline"] -. bog'langan .-> OU3
```

### Obyektlar, DN va SID

Har obyektning **distinguished name** (DN) i bor: `CN=FS01,OU=Servers,DC=corp,DC=avtopark,DC=test`. DN joylashuvni bildiradi, obyekt boshqa OU'ga ko'chirilsa o'zgaradi. Ruxsat tekshiruvida esa **SID** ishlatiladi: `S-1-5-21-...-RID`. O'rta qism domenni, oxirgi son (RID) obyektni bildiradi. Ayrim RID'lar oldindan belgilangan: 500 - o'rnatilgan `Administrator`, 502 - `krbtgt`, 512 - Domain Admins, 519 - Enterprise Admins. `S-1-5-32-544` kabi `S-1-5-32` bilan boshlanadiganlar o'rnatilgan (Builtin) guruhlar. Nom o'zgartirilishi mumkin, SID esa obyekt bilan qoladi.

### Guruhlar va ichma-ich a'zolik

Guruhlar huquqni to'plab beradi va boshqa guruhning a'zosi bo'la oladi. Guruh turi (scope) ham ahamiyatli: global, domain local va universal. Xavfli joy shundaki, a'zolik zanjiri ko'zdan yashirinadi: `IT Helpdesk` `Workstation Admins`ning a'zosi bo'lsa, helpdesk xodimi ish stollari administratori, garchi uning kartochkasida faqat helpdesk yozilgan bo'lsa ham. 59-darsda shu zanjirlarni graf sifatida ko'ramiz.

### userAccountControl

Akkaunt holati bitta son ichidagi bayroqlar bilan saqlanadi. Auditor uchun eng muhimlari:

| Bayroq | Qiymat | Ma'nosi |
|---|---|---|
| `ACCOUNTDISABLE` | 0x2 | Akkaunt o'chirilgan |
| `PASSWD_NOTREQD` | 0x20 | Parol talab qilinmasligi mumkin |
| `NORMAL_ACCOUNT` | 0x200 | Oddiy foydalanuvchi akkaunti |
| `SERVER_TRUST_ACCOUNT` | 0x2000 | Domain controller akkaunti |
| `DONT_EXPIRE_PASSWORD` | 0x10000 | Parol muddati tugamaydi |
| `TRUSTED_FOR_DELEGATION` | 0x80000 | Cheklanmagan delegatsiya (61-dars) |
| `DONT_REQ_PREAUTH` | 0x400000 | Kerberos pre-authentication talab qilinmaydi (56-dars) |

### Kim katalogni o'qiy oladi

AD baholashida tez-tez hayratga soladigan narsa: standart sozlamada autentifikatsiyadan o'tgan oddiy domen foydalanuvchisi katalogning katta qismini o'qiy oladi: foydalanuvchilar, guruhlar va a'zoliklar, kompyuterlar, OU'lar, SPN'lar va ko'p obyektlarning ruxsatlari. Bu nuqson emas, katalogning vazifasi: ilovalar va foydalanuvchilar bir-birini topishi kerak. Lekin oqibati aniq: bitta oddiy akkauntga ega bo'lgan kishi domen xaritasini chizishi mumkin. Shuning uchun AD himoyasi "xaritani yashirish" ga emas, xaritadagi yo'llarni yopishga tayanadi.

Ikkinchi oqibat: `description` yoki `title` kabi erkin matn maydonlariga yozilgan parol, server manzili yoki ichki izoh ham hammaga ko'rinadi. Audit paytida bunday topilma alohida yoziladi, lekin parolning o'zi hisobotga ko'chirilmaydi: atribut nomi va obyekt yetarli (54-darsdagi qoida).

### Kompyuter va xizmat akkauntlari

Domenga qo'shilgan har kompyuterning o'z akkaunti bor (`FS01$`), uning paroli tizim tomonidan yaratiladi va muntazam almashtiriladi. Xizmatlar esa ko'pincha oddiy foydalanuvchi akkaunti ostida ishlaydi (`svc_sql`, `svc_web`), parolini odam qo'ygan va yillab o'zgartirmagan. Laboratoriyadagi `svc_sql` shunday. Ikki turni inventarda ajrating: xavfi butunlay boshqacha (60-dars). Standart sozlamada oddiy foydalanuvchi ham domenga bir necha kompyuter akkaunti qo'sha oladi: bu `ms-DS-MachineAccountQuota` atributi, laboratoriyada 10. Uni 0 qilib, qo'shishni alohida guruhga berish tavsiya qilinadi.

## Chuqurroq: Group Policy qanday qo'llanadi

**Group Policy Object (GPO)** sozlamalar to'plami bo'lib, site, domen yoki OU'ga bog'lanadi. Kompyuter yoki foydalanuvchi ustiga bir nechta GPO tushsa, tartib muhim. Microsoft Learn'dagi ketma-ketlik: local policy, keyin site, keyin domen, keyin OU'lar (ota OU, so'ng bola OU). Keyin qo'llangani oldingisini bosadi, ya'ni ziddiyatda kompyuterga eng yaqin konteyner yutadi. Bitta konteynerga bir nechta GPO bog'langan bo'lsa, link order kichik bo'lgani ustun.

Ikki istisno ko'p chalkashtiradi:

- **Enforced** - havola xossasi. Quyiroqdagi konteynerlar uning sozlamasini bosa olmaydi.
- **Block Inheritance** - konteyner xossasi. Yuqoridagi site, domen va OU havolalarini to'sadi, lekin Enforced havolani to'smaydi.

Qo'llanishni yana **security filtering** (GPO qaysi foydalanuvchi, guruh yoki kompyuterga tegishli) va **WMI filter** cheklaydi. Klientlar sozlamani odatda 90 daqiqada bir (0-30 daqiqa tasodifiy qo'shimcha bilan) yangilaydi, DC'lar esa kompyuter siyosatini 5 daqiqada bir tekshiradi. Shuning uchun tuzatishdan keyin retest darhol qilinsa, "tuzalmagan" degan xulosa chiqishi mumkin.

Auditor uchun amaliy qoida: GPO nomi va ichidagi sozlama dalil emas. Dalil - nishon kompyuterda amalda qo'llangan natija (masalan Resultant Set of Policy hisoboti) va sozlamaning o'zi (ro'yxatdan o'tgan registry qiymati).

### GPO qayerda saqlanadi

GPO ikki qismdan iborat: katalogdagi `groupPolicyContainer` obyekti va DC'lardagi SYSVOL ulashmasidagi fayllar. Audit ikkalasini ham ko'radi. Obyektni tahrirlash huquqi kimda bo'lsa, o'sha GPO qo'llanadigan barcha kompyuterlarga sozlama va skript yetkaza oladi, ya'ni bu huquq amalda o'sha kompyuterlar ustidan boshqaruv. SYSVOL esa hamma domen foydalanuvchilariga o'qish uchun ochiq, shuning uchun unda qolgan konfiguratsiya sirlari jiddiy topilma bo'ladi (78-darsda Group Policy Preferences parollari).

### Domen baholashida nimani yig'ish kerak

Keyingi darslarga tayyorlanish uchun inventar ro'yxati:

| Nima | Nega kerak | Qayerda batafsil |
|---|---|---|
| Domen parametrlari va parol siyosati | lockout, uzunlik | 51-dars |
| Bayroqlari xavfli akkauntlar | pre-auth, delegatsiya | 56, 61-darslar |
| SPN'li akkauntlar | xizmat akkaunti xavfi | 60-dars |
| Imtiyozli guruhlarning barcha a'zolari | ta'sir doirasi | 62-dars |
| Obyekt ruxsatlari | kim kimni boshqaradi | 58-59-darslar |
| GPO'lar va ularni tahrirlovchilar | bilvosita nazorat | 58-dars |

Har qator uchun yig'ilgan sana va manbani yozing. Katalog har kuni o'zgaradi: uch hafta oldingi inventar bilan yozilgan topilma allaqachon eskirgan bo'lishi mumkin.

## Misol: corp.avtopark.test inventari

> **Ta'lim maqsadida.** AD katalogiga LDAP so'rovlari faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda ularni egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz katalogni o'qish 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriyada `lab.ad` domeni bor. Avval domen parametrlari va kompyuterlar ro'yxati: filtr sintaksisi RFC 4515 bo'yicha, `(objectClass=computer)` barcha kompyuter obyektlarini beradi.

```pt run
const lab = pt.lab();
const d = lab.ad.domain();
console.log(`${d.name} (${d.netbios}), SID ${d.sid}`);
console.log(`minPwdLength=${d.minPwdLength} lockoutThreshold=${d.lockoutThreshold} machineAccountQuota=${d.machineAccountQuota}`);
pt.table(lab.ad.ldap("(objectClass=computer)", ["sAMAccountName", "distinguishedName", "userAccountControl"]).map((c: any) => ({
  nom: c.sAMAccountName,
  ou: String(c.distinguishedName).split(",")[1],
  bayroqlar: lab.ad.uacFlags(c.userAccountControl).join(" "),
})));
```

```text
corp.avtopark.test (CORP), SID S-1-5-21-1111111111-2222222222-3333333333
minPwdLength=8 lockoutThreshold=0 machineAccountQuota=10
 nom     | ou                    | bayroqlar
---------+-----------------------+--------------------------------------------------
 DC01$   | OU=Domain Controllers | SERVER_TRUST_ACCOUNT TRUSTED_FOR_DELEGATION
 FS01$   | OU=Servers            | WORKSTATION_TRUST_ACCOUNT TRUSTED_FOR_DELEGATION
 WS-101$ | OU=Workstations       | WORKSTATION_TRUST_ACCOUNT
 WS-102$ | OU=Workstations       | WORKSTATION_TRUST_ACCOUNT
 WS-103$ | OU=Workstations       | WORKSTATION_TRUST_ACCOUNT
```

Jadvaldan uchta kuzatuv darhol chiqadi. `DC01$` `SERVER_TRUST_ACCOUNT` bilan DC ekani ko'rinadi va unda delegatsiya bayrog'i DC uchun odatiy. `FS01$` esa oddiy a'zo server bo'lib, `TRUSTED_FOR_DELEGATION` bayrog'iga ega: bu 61-darsdagi topilma. Domen parametrlarida lockout chegarasi 0 (51-darsdagi mavzu) va foydalanuvchilar domenga kompyuter qo'sha oladi (`machineAccountQuota` 10).

Endi imtiyozli akkauntlarni SID bilan inventarlaymiz. `adminCount` atributi himoyalangan akkaunt va guruhlarda ko'rinadi (58-darsda AdminSDHolder bilan bog'liq).

```pt run
const lab = pt.lab();
const rows = lab.ad.ldap("(&(adminCount=1)(objectSid=*))", ["sAMAccountName", "objectSid"]);
for (const r of rows) console.log(String(r.objectSid).split("-").pop().padStart(5), r.sAMAccountName);
console.log("Workstation Admins a'zolari (ichma-ich):");
const dn = "CN=Workstation Admins,OU=IT,DC=corp,DC=avtopark,DC=test";
console.log(lab.ad.ldap(`(memberOf:1.2.840.113556.1.4.1941:=${dn})`, ["sAMAccountName"]).map((r: any) => r.sAMAccountName).join(", "));
```

```text
  500 Administrator
  502 krbtgt
 1110 adm_karimov
 1111 svc_backup
  512 Domain Admins
  518 Schema Admins
  519 Enterprise Admins
  544 Administrators
  548 Account Operators
  549 Server Operators
  551 Backup Operators
Workstation Admins a'zolari (ichma-ich):
a.karimov, IT Helpdesk
```

Ikkinchi qismdagi g'alati raqam `1.2.840.113556.1.4.1941` AD'ning ichma-ich a'zolikni kuzatadigan matching rule'i. U `Workstation Admins` ro'yxatida to'g'ridan-to'g'ri yozilmagan `a.karimov`ni ham topadi: u `IT Helpdesk` orqali a'zo. Oddiy `(memberOf=...)` filtri buni ko'rmaydi.

Himoyachi bu so'rovlarni ko'radimi? DC telemetriyasida modelda qanday iz qolganini va faqat diagnostika yoqilganda paydo bo'ladigan yozuvni solishtiramiz.

```pt run
const lab = pt.lab();
lab.ad.ldap("(objectClass=computer)");
lab.ad.setAuditing({ ldap1644: true });
lab.ad.ldap("(objectClass=user)");
for (const e of lab.eng.events({ source: "dc", kind: "ldap-query" }))
  console.log(e.time, e.data.eventId ?? "Security logda hodisa yo'q", e.data.filter, "natija:", e.data.resultCount);
```

```text
2026-03-02 09:01 Security logda hodisa yo'q (objectClass=computer) natija: 5
2026-03-02 09:02 1644 (objectClass=user) natija: 17
```

Model ikkala so'rovni ham `ldap-query` deb yozadi, lekin real muhitda birinchisi odatda hech qanday hodisa bermaydi. Ikkinchisidagi 1644 Directory Service logidagi qidiruv diagnostikasi: u alohida yoqiladi va juda ko'p yozuv beradi. Ya'ni razvedka bosqichi log bilan emas, ko'pincha trafik tahlili yoki maxsus sensor bilan seziladi. Bu kuzatuv hisobotda alohida band bo'ladi.

### Mashq: GPO ustuvorligi

Bir sozlama uchun bir nechta GPO havolasi berilgan. Qaysi qiymat amalda ekanini hisoblang: enforced, Block Inheritance, konteyner iyerarxiyasi va link order qoidalarini yuqoridagi tartibda qo'llang.

```pt run
type Link = { level: "local" | "site" | "domain" | "ou"; depth: number; order: number; enforced: boolean; value: string };

function effective(links: Link[], blockAt: number): string {
  // TODO: enforced va Block Inheritance hali hisobga olinmagan
  const last = links[links.length - 1];
  return last ? last.value : "sozlanmagan";
}

console.log(effective([
  { level: "domain", depth: 0, order: 1, enforced: false, value: "SMB signing: majburiy" },
  { level: "ou", depth: 1, order: 1, enforced: false, value: "SMB signing: majburiy emas" },
], 0));
```

```pt test
const L = (level: any, depth: number, value: string, enforced = false, order = 1) => ({ level, depth, order, enforced, value });
check("OU domenni bosadi, tartibdan qat'i nazar", () => effective([L("ou", 1, "ou"), L("domain", 0, "domain")], 0) === "ou");
check("bola OU ota OU'dan ustun", () => effective([L("ou", 2, "bola"), L("ou", 1, "ota")], 0) === "bola");
check("enforced domen OU'dan ustun", () => effective([L("domain", 0, "domain", true), L("ou", 1, "ou")], 0) === "domain");
check("enforced'larda yuqoridagisi yutadi", () => effective([L("ou", 1, "ou", true), L("domain", 0, "domain", true)], 0) === "domain");
check("Block Inheritance enforced'siz domenni to'sadi", () => effective([L("local", 0, "local"), L("domain", 0, "domain")], 1) === "local");
check("Block Inheritance enforced'ni to'smaydi", () => effective([L("domain", 0, "domain", true)], 1) === "domain");
check("bir konteynerda kichik order yutadi", () => effective([L("ou", 1, "ikkinchi", false, 2), L("ou", 1, "birinchi", false, 1)], 0) === "birinchi");
check("havola yo'q", () => effective([], 0) === "sozlanmagan");
```

## Qachon qo'llamaslik kerak

**Domenni butunlay so'rab chiqish har doim kerak emas.** Katta katalogda cheklovsiz filtr DC'ga sezilarli yuk beradi va sensitive ma'lumot (telefon, lavozim, tavsif maydonidagi eski parollar) siz bilan qoladi. Faqat scope uchun kerakli atributlarni so'rang va natijani shifrlangan joyda saqlang.

**Scope'dan tashqari trust'ga o'tmang.** Domen boshqa forest yoki hamkor domeni bilan trust'da bo'lsa, u boshqa egaga tegishli bo'lishi mumkin. Trust borligi ruxsat bermaydi: avval yozma kelishuv kerak.

**GPO nomidan xulosa chiqarmang.** "Secure Baseline" degan GPO bo'sh, filtrlangan yoki bosib ketilgan bo'lishi mumkin. Aksincha, sozlanmagan qiymat har doim zaif degani ham emas: versiyaga qarab standart qiymat himoyali bo'lishi mumkin. Har ikkala holatda ham nishonda o'lchang.

**Model va real farqi.** Laboratoriya domeni kichik, ACL soddalashtirilgan, site va WMI filter yo'q. Real muhitda bir nechta domen, trust, RODC va Entra ID bilan gibrid holat tez-tez uchraydi.

## Himoyachi nuqtai nazaridan

Himoyachi uchun birinchi ish inventar: forest va domenlar, DC'lar, trust'lar, imtiyozli guruhlarning ichma-ich a'zolari, bayroqlari xavfli akkauntlar va OU'ga bog'langan GPO'lar. Bu ro'yxatsiz hech bir aniqlash qoidasi ma'noga ega emas. Katalogdagi o'zgarishlar `5136` (atribut yozildi), `5137` (obyekt yaratildi), imtiyozli guruhga a'zo qo'shish esa `4728`, `4732` va `4756` hodisalarida ko'rinadi. `5136` uchun Directory Service Changes audit'i va obyektda mos SACL kerak: audit yoqilmagan bo'lsa hodisa umuman yozilmaydi.

GPO'lar ham aktiv: ularni kim tahrirlay olishini tekshiring va SYSVOL o'zgarishlarini kuzating. Hisobotga tuzilma haqida qisqa sxema, imtiyozli akkauntlar soni, ichma-ich a'zolik orqali kutilmagan a'zolar va GPO qo'llanishidagi aniqlangan farqlar kiradi.

Aniqlashni rejalashtirishda bitta qoidani eslang: hodisa o'z-o'zidan paydo bo'lmaydi. Har manba uchun audit subkategoriyasi yoqilganmi, obyektda SACL bormi, loglar markaziy joyga yetib boradimi va qancha saqlanadi - to'rtalasini tekshiring. Pentest yakunida mijozga "bu amal qaysi logda ko'rindi" jadvali berilsa, SOC bo'shliqlarini o'zi ko'radi.

## Xulosa

- AD DS katalog va autentifikatsiya markazi; DC ustidan nazorat domen ustidan nazorat.
- Oxirgi xavfsizlik chegarasi forest; domen va OU boshqaruv birliklari.
- Obyektni nom emas, SID va DN bilan yozing; ichma-ich guruh a'zoligini alohida tekshiring.
- GPO tartibi: local, site, domen, OU; Enforced va Block Inheritance bu tartibni o'zgartiradi.
- LDAP o'qish odatda DC Security logida ko'rinmaydi: aniqlash uchun alohida manba kerak.
- Keyingi dars DC'ning ikkinchi ishi - Kerberos autentifikatsiyasi.
