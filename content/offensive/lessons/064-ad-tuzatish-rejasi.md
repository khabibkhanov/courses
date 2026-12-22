---
n: 64
slug: ad-tuzatish-rejasi
title: "AD baholash natijasi: tuzatish rejasi"
summary: "Yigirmalab AD topilmasini mijoz bajara oladigan rejaga aylantirish: hujum yo'lini kesadigan qirralarni tanlash, tezkor choralar va rejali o'zgarishlar, ishdan chiqarish xavfi, audit rejimi, rollback, egasi va retest mezoni. Laboratoriyada eng qisqa yo'llarni yopadigan reja, mustahkamlash va topilmalar sonining oldin va keyingi taqqoslanishi."
duration: 55
sources:
  - id: ms-privileged-access
    note: "Privileged access yo'llarini control plane'dan boshlab himoyalash tamoyili"
  - id: ms-protected-users
    note: "Protected Users ni sinovsiz admin guruhlariga qo'llamaslik va qulflanib qolish xavfi"
  - id: ms-laps
    note: "Windows LAPS lokal admin parolini avtomatik almashtirish va ACL bilan himoyalash"
  - id: ms-gmsa
    note: "gMSA parolni Windows boshqaradi; failover cluster cheklovi"
  - id: ms-event-4738
    note: "4738 hodisasi: maydonlari va qachon yoziladi"
  - id: ms-event-5136
    note: "5136 hodisasi: maydonlari va qachon yoziladi"
quiz:
  - q: "Mijozda 20 ta topilma bor. Birinchi to'lqinga nima kiradi?"
    options:
      - "Eng oson tuzatiladigan `low` topilmalar: yopilganlar soni mijozga natijani tez ko'rsatadi"
      - "Tier 0 ga yo'lni kesadigan va sindirish xavfi past o'zgarishlar"
      - "Eng oxirgi topilganlar: ular yangi bo'lgani uchun hujumchilar aynan shularni izlaydi"
      - "Hamma 20 ta topilma bitta tunda, shunda hujumchiga oraliq holat ko'rinmaydi"
    answer: 1
    explain: "Birinchi to'lqin risk ko'p kamayib, sinish ehtimoli kam bo'lgan joydan boshlanadi. Hujum yo'lining bir qirrasini kesish ko'pincha bir nechta topilmani zararsizlantiradi."
  - q: "`remediationPlan` yo'lda `IT Helpdesk -[ForceChangePassword]-> svc_backup` qirrasini taklif qildi. Nega `Backup Operators` a'zoligidan boshlamadi?"
    options:
      - "`Backup Operators` a'zoligini texnik jihatdan guruhdan olib tashlab bo'lmaydi"
      - "ACE'ni olish zaxirani to'xtatmaydi, a'zolikni olish esa uni sindirishi mumkin"
      - "Guruh orqali kelgan huquq xavfsiz hisoblanadi, ACE esa har qanday holda kritik"
      - "Funksiya qirralarni tasodifiy tanlaydi, keyingi ishga tushirishda boshqasi chiqadi"
    answer: 1
    explain: "Yo'lni istalgan bitta qirrani kesib yopish mumkin. Eng arzon va kam sindiradigani tanlanadi, qolgani keyingi to'lqinda ko'rib chiqiladi."
  - q: "Tuzatishdan keyin eng ishonchli retest qaysi?"
    options:
      - "Administratorning o'zgarish bajarilgani haqidagi yozma tasdig'i va skrinshoti"
      - "Tuzatish ticket'i yopilib, o'zgarishlar jurnaliga sana bilan kiritilgani"
      - "O'sha so'rov va tahlilni qayta bajarib, atribut, yo'l va holatni solishtirish"
      - "Server qayta yuklanib, xizmatlar va foydalanuvchi loginlari xatosiz ishlashi"
    answer: 2
    explain: "Retest dalil bilan: o'sha LDAP so'rov, o'sha graf savoli, o'sha mezon. Ticket holati texnik holatni isbotlamaydi (93-dars)."
  - q: "`dc01` da LDAP signing'ni majburiy qilishdan oldin nima qilish kerak?"
    options:
      - "Imzosiz LDAP ishlatayotgan klientlarni audit rejimida aniqlash kerak"
      - "Domenni qayta o'rnatib, barcha klientlarni boshqatdan domenga ulash"
      - "Hech narsa: majburiy imzo eski klientlarga ta'sir qilmaydi, darhol yoqiladi"
      - "Avval `dc01` da Kerberos'ni o'chirib, klientlarni NTLM'ga o'tkazish"
    answer: 0
    explain: "Eski printer, monitoring yoki ilova imzosiz bind qilishi mumkin. Kim buni ishlatayotganini bilmasdan majburlash uzilish beradi."
  - q: "Mijoz `svc_sql` ni gMSA'ga o'tkazolmaydi: dastur qo'llamaydi. To'g'ri javob?"
    options:
      - "Dastur qo'llamagani uchun topilmani yopiq deb belgilab, hisobotdan chiqarish"
      - "Kompensatsiya: uzun tasodifiy parol, faqat AES, kam huquq, qoldiq risk"
      - "Dastur yangilanguncha `svc_sql` akkauntini o'chirib qo'yish va xizmatni to'xtatish"
      - "Ishlayotgan dasturga tegmaslik uchun parolni bundan keyin almashtirmaslik"
    answer: 1
    explain: "Qoldiq risk ochiq yozilishi kerak. Kompensatsion nazorat (34-dars) asosiy tuzatish bo'lmasa xavfni kamaytiradi va qarorni mijoz qabul qiladi."
  - q: "Reja qatorida qaysi maydon bo'lmasa, u ko'pincha bajarilmaydi?"
    options:
      - "Rangli jiddiylik belgisi"
      - "Egasi, muddati va mezoni"
      - "Pentesterning ismi va sanasi"
      - "CVE raqami va CVSS balli"
    answer: 1
    explain: "Egasiz va mezonsiz tavsiya niyat bo'lib qoladi. CVE ko'p AD konfiguratsiya topilmalarida umuman yo'q."
task:
  title: "Tuzatishlarni to'lqinlarga ajratish"
  prompt: |
    `waves(items)` funksiyasini yozing. Har item `{ id, severity, onPath, breakRisk }` (`severity`: `"critical" | "high" | "medium" | "low"`, `onPath`: Tier 0 yo'lini kesadimi, `breakRisk`: `"low" | "high"`). Qoidalar, tartib bo'yicha:

    1. `onPath` yoki `severity` `critical`/`high` va `breakRisk` `low`: 1-to'lqin.
    2. `onPath` yoki `severity` `critical`/`high` va `breakRisk` `high`: 2-to'lqin (sinovdan keyin).
    3. qolgani: 3-to'lqin.

    Natija `[wave1, wave2, wave3]` id ro'yxatlari, har biri ichida `critical`, `high`, `medium`, `low` tartibida.
  lang: ts
  starter: |
    type Item = { id: string; severity: "critical" | "high" | "medium" | "low"; onPath: boolean; breakRisk: "low" | "high" };

    function waves(items: Item[]): string[][] {
      // TODO: onPath va breakRisk ni hisobga oling, har to'lqinni saralang
      return [items.filter((i) => i.severity === "critical").map((i) => i.id), [], items.filter((i) => i.severity !== "critical").map((i) => i.id)];
    }

    console.log(JSON.stringify(waves([{ id: "AD-001", severity: "critical", onPath: true, breakRisk: "high" }, { id: "AD-008", severity: "high", onPath: true, breakRisk: "low" }])));
  solution: |
    type Item = { id: string; severity: "critical" | "high" | "medium" | "low"; onPath: boolean; breakRisk: "low" | "high" };

    function waves(items: Item[]): string[][] {
      const rank = { critical: 0, high: 1, medium: 2, low: 3 };
      const out: Item[][] = [[], [], []];
      for (const i of items) {
        const urgent = i.onPath || i.severity === "critical" || i.severity === "high";
        out[urgent ? (i.breakRisk === "low" ? 0 : 1) : 2].push(i);
      }
      return out.map((w) => w.sort((a, b) => rank[a.severity] - rank[b.severity]).map((i) => i.id));
    }

    console.log(JSON.stringify(waves([{ id: "AD-001", severity: "critical", onPath: true, breakRisk: "high" }, { id: "AD-008", severity: "high", onPath: true, breakRisk: "low" }])));
  solutionNotes: |
    - `onPath` darajadan mustaqil: `medium` qirra ham yo'lni yopsa shoshilinch.
    - `breakRisk` ni to'lqinga aylantirish "muhim, lekin ehtiyot bilan" ishlarni ajratadi.
    - Saralash barqaror: bir xil daraja ichida kirish tartibi saqlanadi.
    - Bu kursning o'quv modeli, standart emas: haqiqiy rejada muddat va egasi ham qo'shiladi.
  checklist:
    - "yo'ldagi medium topilma 1 yoki 2-to'lqinda"
    - "breakRisk high hech qachon 1-to'lqinga tushmaydi"
    - "low va medium yo'ldan tashqari 3-to'lqin"
    - "to'lqin ichida daraja bo'yicha tartib"
---

## Muammo

Avtopark MChJ'ning AD baholashi tugadi: yigirmata topilma, uchtasi kritik. Mijozning uch kishilik IT bo'limi hisobotni o'qib, "Qaysi biridan boshlaymiz? Server ishlamay qolsa-chi?" deb so'raydi. Agar javob "hammasini tuzating" bo'lsa, amalda hech narsa tuzatilmaydi yoki birinchi shoshilinch o'zgarish zaxira yoki buxgalteriya dasturini to'xtatadi va keyin hech kim AD'ga tegishga jur'at qilmaydi.

Tuzatish rejasi hisobotning eng foydali qismi. U topilmalar ro'yxati emas: tartib, qaramlik, xavf, egasi va tekshirish mezoni. Yaxshi reja mijozga cheklangan resurs bilan eng ko'p riskni kamaytirishga imkon beradi.

## Asosiy g'oya

### Yo'llarni kesish, topilmalarni emas

59-darsdagi grafda bir nechta topilma bitta yo'lning qirralari. Yo'lni yopish uchun undagi **bitta** qirrani olib tashlash yetadi. Demak savol "qaysi topilma eng yuqori darajada" emas, balki "qaysi o'zgarish eng ko'p yo'lni yopadi, eng arzon va eng kam sindiradi". Bir nechta yo'ldan o'tadigan qirra (**chokepoint**) birinchi nomzod.

### Uch savol: ta'sir, narx, sinish xavfi

Har chora uchun:

- **Ta'sir**: qaysi yo'l yoki topilma yopiladi?
- **Narx**: qancha ish, kim bajaradi?
- **Sinish xavfi**: qaysi xizmat unga tayanadi, orqaga qaytarish mumkinmi?

Masalan `IT Helpdesk` guruhidan `svc_backup` parolini reset qilish huquqini olish arzon va deyarli hech narsani sindirmaydi. `Backup Operators` a'zoligini olib tashlash esa zaxira jarayonini to'xtatishi mumkin. Ikkalasi ham bitta yo'lni yopadi, tartib esa har xil.

### To'lqinlar

| To'lqin | Mazmun | Misol |
|---|---|---|
| 0 | Faol xavf bo'lsa darhol (kritik topilmani darhol xabar qilish, 92-dars) | Allaqachon ishlatilgan akkaunt |
| 1 | Tier 0 yo'lini kesadigan, sinish xavfi past | Ortiqcha ACE, pre-authentication, keraksiz replikatsiya huquqi |
| 2 | Muhim, lekin sinov talab qiladi | Delegatsiya, RC4, LDAP signing, gMSA |
| 3 | Tizimli mustahkamlash | Tiering, LAPS, lockout, quota, audit siyosati |

### Laboratoriya misolida tartiblash

20 topilmani ko'rib chiqaylik. Uchta kritik: `svc_sql` ning SPN va RC4 holati, uning replikatsiya huquqi va oddiy foydalanuvchidan Tier 0 gacha yo'l. Replikatsiya huquqini olib tashlash bir ACE, sinish xavfi past (bu akkaunt replikatsiya qiladigan xizmat emas, buni egasi bilan tasdiqlash kerak): birinchi to'lqin. Yo'l uchun ikki ACE ham birinchi to'lqin. RC4 va gMSA esa hisobot dasturini sinashni talab qiladi: ikkinchi to'lqin. Lockout o'chirilganligi `medium`, lekin uni noto'g'ri yoqish hammani qulflab qo'yishi mumkin: avval spraying aniqlash qoidasi, keyin chegara. Shu mulohaza darajaning o'zidan ko'rinmaydi va mijoz pentesterdan aynan shuni kutadi.

## Chuqurroq: xavfsiz bajarish

### Audit rejimi va bosqichli majburlash

Ko'p himoya sozlamasining "kuzat, keyin majburla" yo'li bor: avval kim eski xatti-harakatga tayanayotganini loglardan toping, egalari bilan kelishing, keyin majburlang. LDAP signing va channel binding, SMB signing (25 va 57-darslar), RC4 o'chirilishi, NTLM cheklovi shunday. Majburlashdan oldin test OU yoki bitta server, keyin kengaytirish.

### Rollback

Har o'zgarishning oldingi holati yozib olinadi: atribut qiymati, ACE, guruh a'zoligi, GPO versiyasi. **Rollback rejasi** "nima qilsak qaytadi va kim qaror qiladi" degan javob. AD'da noto'g'ri o'chirilgan ACE yoki a'zolikni qo'lda qaytarish mumkin, lekin buning uchun oldingi qiymat kerak.

### Qaramlik

Tartib muhim: gMSA'dan oldin KDS root key va xizmat qaysi serverlarda ekanini bilish kerak; Protected Users'dan oldin AES kalitlari va sinov akkaunt; tiering majburlashdan oldin PAW yoki muqobil boshqaruv yo'li, aks holda admin o'zini qulflab qo'yadi.

### Qoldiq risk

Ba'zi topilma darhol yopilmaydi. U yashirilmaydi: kompensatsion nazorat (34-dars), qabul qiluvchi rahbar va qayta ko'rib chiqish sanasi yoziladi.

### Reja qatori

```yaml
id: R-01
topilma: AD-003
ozgarish: "IT Helpdesk dan svc_backup ustidagi parol reset huquqini olish"
egasi: "IT rahbari"
tolqin: 1
sinish_xavfi: past
oldingi_holat: "ACE nusxasi ticket'da saqlangan"
rollback: "ACE ni qayta qo'shish"
retest: "m.ergasheva dan Tier 0 gacha yo'l yo'q"
muddat: "1 hafta"
```

Muddat va egasini pentester o'zi belgilamaydi: taklif qiladi, mijoz tasdiqlaydi.

### Keng tarqalgan choralar va ularning tuzoqlari

| Chora | Nima yopiladi | Oldin tekshiriladigan narsa |
|---|---|---|
| Ortiqcha ACE'ni olib tashlash | ACL orqali yo'llar | Kim shu huquq bilan ish qiladi (helpdesk jarayoni) |
| gMSA'ga o'tish | SPN'li akkaunt paroli xavfi | Dastur va server qo'llab-quvvatlashi |
| Delegatsiyani toraytirish | Boshqa nomidan kirish | Ilovaning haqiqiy chaqiruvlari |
| LDAP signing va channel binding | Relay yo'llari | Imzosiz ulanadigan mijozlar |
| Lockout siyosati | Online taxmin | Qulflash orqali xizmatni to'xtatish xavfi (51-dars) |
| Windows LAPS | Bir xil lokal admin paroli | Parolni o'qiy oladiganlar doirasi |
| Protected Users | Imtiyozli akkaunt sirlari | AES kaliti va sinov akkaunt |

Jadvalning uchinchi ustuni rejaning eng ko'p tushib qoladigan qismi. Tavsiya "yoqing" bilan tugasa, mijoz oqibatni o'zi topadi.

### Hisobotdagi ikki auditoriya

Rahbariyat uchun reja uch-to'rt jumla: qaysi eng og'ir yo'l bor, uni yopish qancha ish, qaysi qarorni rahbar qabul qilishi kerak (masalan eski dasturni almashtirish yoki riskni qabul qilish). Texnik jamoa uchun har qator alohida: obyekt nomi, atribut, oldingi va kutilgan qiymat, tekshirish so'rovi. Bir matnni ikkalasiga berish ikkalasiga ham yordam bermaydi (88-dars).

### Agar faol hujum belgisi topilsa

Baholash paytida sizniki bo'lmagan o'zgarish (noma'lum a'zo, yangi delegatsiya yozuvi, tushuntirilmaydigan replikatsiya huquqi) topilsa, u reja qatori emas. Ishni to'xtating, RoE'dagi aloqaga xabar bering va dalilni o'zgartirmang. Shoshilib tozalash hodisani tekshirishga zarar qiladi.

## Misol: reja, bajarish va qayta tekshirish

> **Ta'lim maqsadida.** Katalogni tahlil qilish va sozlamalarni o'zgartirish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda bu ishni tizim egasining yozma ruxsati va o'zgarish tartibi bilan bajaring. Ruxsatsiz o'qish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish), o'zgartirish 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Boshlang'ich holat va eng qisqa yo'llarni yopadigan taklif.

```pt run
const lab = pt.lab();
const sum = () => {
  const c: Record<string, number> = {};
  for (const f of lab.ad.findings()) c[f.severity] = (c[f.severity] ?? 0) + 1;
  return Object.entries(c).map(([k, n]) => k + "=" + n).join(" ");
};
console.log("topilmalar:", sum());
console.log(lab.ad.graph().format(lab.ad.graph().shortestPath("m.ergasheva", "tier0")));
for (const e of lab.ad.remediationPlan("m.ergasheva", "tier0")) console.log("KESISH:", e.from, "-[" + e.rel + "]->", e.to);
console.log("DC yozuvlari:", lab.eng.events({ source: "dc" }).length, "(katalog yig'ish so'rovi)");
```

```text
topilmalar: critical=3 high=7 medium=7 low=3
m.ergasheva -[MemberOf]-> Dispatchers -[AdminTo]-> WS-101$ -[HasSession]-> a.karimov -[MemberOf]-> IT Helpdesk -[ForceChangePassword]-> svc_backup -[MemberOf]-> Backup Operators -[BackupRights]-> DC01$
KESISH: IT Helpdesk -[ForceChangePassword]-> svc_backup
KESISH: IT Helpdesk -[GenericAll]-> Server Admins
DC yozuvlari: 1 (katalog yig'ish so'rovi)
```

Reja ikkita ACE taklif qildi: parolni reset qilish huquqi va `Server Admins` ustidagi `GenericAll`. Ikkinchisi ham kesilishi kerak, chunki birinchisi yopilgandan keyin yo'l boshqa tomondan qoladi. Model har topilgan eng qisqa yo'ldan eng arzon qirrani tanlaydi (ochko'z usul): bu optimal ekanining kafolati yo'q va real hayotda sinish xavfi ham hisobga olinadi.

Endi birinchi va ikkinchi to'lqin choralarini modelda qo'llaymiz va qayta tekshiramiz.

```pt run
const lab = pt.lab();
const count = () => lab.ad.findings().length;
const path = () => (lab.ad.graph().shortestPath("m.ergasheva", "tier0") ? "bor" : "yo'q");
console.log("boshida:", count(), "topilma, yo'l:", path());
for (const e of lab.ad.remediationPlan("m.ergasheva", "tier0")) lab.ad.fix(e);
lab.ad.fix({ from: "svc_sql", rel: "DCSync", to: "corp.avtopark.test" });
lab.ad.harden("b.aliyev", { requirePreauth: true, rotatePassword: true });
console.log("1-to'lqin:", count(), "topilma, yo'l:", path());
lab.ad.harden("svc_sql", { gmsa: true, aesOnly: true });
lab.ad.harden("FS01$", { noDelegation: true });
lab.ad.harden("svc_web", { noDelegation: true });
lab.ad.harden("WS-102$", { noDelegation: true });
lab.ad.hardenServer("dc01", { ldapSigningRequired: true, ldapChannelBinding: true });
console.log("2-to'lqin:", count(), "topilma, yo'l:", path());
for (const f of lab.ad.findings().filter((x: any) => x.severity !== "low")) console.log(" qoldi:", f.severity, f.asset, "|", f.category);
```

```text
boshida: 20 topilma, yo'l: bor
1-to'lqin: 17 topilma, yo'l: yo'q
2-to'lqin: 10 topilma, yo'l: yo'q
 qoldi: high FS01$ | ad-tiering
 qoldi: high WS-101$ | ad-hygiene
 qoldi: medium svc_web | ad-kerberos
 qoldi: medium fs01.corp.avtopark.test | ad-ntlm
 qoldi: medium ws-101.corp.avtopark.test | ad-ntlm
 qoldi: medium ws-102.corp.avtopark.test | ad-ntlm
 qoldi: medium ws-103.corp.avtopark.test | ad-ntlm
 qoldi: medium corp.avtopark.test | ad-policy
```

Yo'l birinchi to'lqindayoq yopildi, ya'ni topilmalar soni hali katta bo'lsa ham, eng og'ir oqibat yo'li kesildi. Qolganlari keyingi ish: tier sessiyasi, keng lokal admin, SMB signing, lockout, `svc_web` uchun gMSA yoki uzun parol va ro'yxatda chiqmagan `low` topilmalar (masalan machine account quota). Real muhitda o'zgarishlar `5136`, `4738` va guruhdan chiqarish hodisalari kabi izlar qoldiradi (63-dars) va ular o'zgarish so'rovi bilan solishtiriladi; model tuzatishni hodisasiz bajaradi.

### Mashq: tuzatishlarni to'lqinlarga ajratish

Starter faqat darajaga qaraydi: sinish xavfi va yo'ldagi o'rni yo'qolgan.

```pt run
type Item = { id: string; severity: "critical" | "high" | "medium" | "low"; onPath: boolean; breakRisk: "low" | "high" };

function waves(items: Item[]): string[][] {
  // TODO: onPath va breakRisk ni hisobga oling, har to'lqinni saralang
  return [items.filter((i) => i.severity === "critical").map((i) => i.id), [], items.filter((i) => i.severity !== "critical").map((i) => i.id)];
}

console.log(JSON.stringify(waves([{ id: "AD-001", severity: "critical", onPath: true, breakRisk: "high" }, { id: "AD-008", severity: "high", onPath: true, breakRisk: "low" }])));
```

```pt test
const item = (id: string, severity: any, onPath: boolean, breakRisk: any) => ({ id, severity, onPath, breakRisk });
const s = (list: any[]) => JSON.stringify(waves(list));
check("sinish xavfi past va kritik birinchi to'lqin", () => s([item("a", "critical", false, "low")]) === '[["a"],[],[]]');
check("sinish xavfi yuqori ikkinchi to'lqin", () => s([item("a", "critical", true, "high")]) === '[[],["a"],[]]');
check("yo'ldagi medium shoshilinch", () => s([item("m", "medium", true, "low")]) === '[["m"],[],[]]');
check("yo'ldan tashqari low va medium uchinchi", () => s([item("l", "low", false, "low"), item("m", "medium", false, "high")]) === '[[],[],["m","l"]]');
check("to'lqin ichida daraja tartibi", () => s([item("h", "high", false, "low"), item("c", "critical", false, "low")]) === '[["c","h"],[],[]]');
```

### Retestni qanday o'tkazish

Retestda uch xil natija bo'ladi. **Yopildi**: atribut kutilgan qiymatda va yo'l qayta topilmaydi. **Qisman**: masalan RC4 o'chirilgan, lekin parol almashtirilmagan va huquq qolgan. **Ochiq**: o'zgarish qilinmagan yoki boshqa qirra orqali yo'l tiklangan. Uchinchi holat ko'p uchraydi: helpdesk huquqi olib tashlanadi, lekin boshqa guruh orqali xuddi shu akkauntga huquq qoladi. Shuning uchun retest alohida ACE'ni emas, boshlang'ich savolni ("oddiy foydalanuvchidan Tier 0 gacha yo'l bormi") qayta so'raydi. Natija sana, so'rov va chiqish bilan yoziladi.

## Qachon qo'llamaslik kerak

**Pentester o'zi tuzatmaydi.** Engagement odatda o'qish va baholash ruxsatini beradi; o'zgarishni mijoz bajaradi. Sizdan tuzatish so'ralsa, bu alohida yozma topshiriq va o'zgarish tartibi.

**Avtomatik reja tayyor javob emas.** Model sinish xavfini va biznes qaramligini bilmaydi. Har qirra egasi bilan tasdiqlanadi.

**Bir kechada hammasini majburlash.** Uzilish bo'lsa, tashkilot keyingi choralardan voz kechadi.

**Faqat darajaga qarab tartiblash.** Kritik topilma sinov talab qilishi, `medium` esa yo'lni bir zumda yopishi mumkin.

**"Tuzatildi" bilan yopish.** Retest o'tkazilmagan topilma ochiq. Qoldiq risk yozilmagan bo'lsa, u keyingi auditda yangi hayratga aylanadi.

**Parol almashtirishni unutish.** Akkaunt xavf ostida bo'lgan bo'lsa, sozlamani tuzatish yetmaydi: pre-authentication yoqilgan, lekin eski zaif parol qolgan akkaunt hali ham taxminga ochiq. Sozlama va sir alohida ikki chora.

## Himoyachi nuqtai nazaridan

Rejani kuzatish uchun oddiy jadval yetadi: qator, egasi, holati (rejada, sinovda, bajarildi, retest o'tdi, qabul qilingan risk), dalil. Birinchi haftada Tier 0 guruh a'zoliklari va replikatsiya huquqiga o'zgarish alerti qo'ying: tuzatilgan narsa qayta paydo bo'lsa, darhol ko'rinsin.

Davriy tekshiruv: bir oy va chorak o'tgach o'sha so'rovlar va graf savollari takrorlanadi, chunki AD o'zgarib turadi: yangi xodim, yangi server, shoshilinch berilgan huquq. LAPS joriy etilganda o'qish huquqi ro'yxati, gMSA'da parolni olishi mumkin hostlar ro'yxati, Protected Users'da break glass jarayoni alohida ko'rib chiqiladi. Hisobot xulosasida rahbariyat uchun bitta jumla bo'lsin: qaysi eng og'ir yo'l yopildi, qaysi risk qoldi va kim qabul qildi.

### Mustahkamlikni o'lchash

Reja samarasini topilma soni bilan emas, savollar bilan o'lchang: oddiy foydalanuvchidan Tier 0 gacha yo'llar soni, Tier 0 akkauntlarning quyi tier'dagi logonlari, odam parol tanlagan SPN'li akkauntlar soni, delegatsiyaga ochiq imtiyozli akkauntlar soni. Bu to'rt ko'rsatkich chorakda bir hisoblansa, rahbariyat yo'nalishni ko'radi. Topilma soni esa audit chuqurligiga bog'liq va o'sishi ham mumkin, bu yomonlashish degani emas.

## Xulosa

- Reja topilmalarni emas, hujum yo'llarini kesishga qaratiladi; chokepoint qirra birinchi nomzod.
- Har chorada ta'sir, narx, sinish xavfi, egasi, rollback va retest mezoni bo'ladi.
- To'lqinlar: avval arzon va xavfsiz, keyin sinov talab qiladigan, so'ng tizimli mustahkamlash.
- Qoldiq risk yozib qo'yiladi; "tuzatildi" faqat retest bilan.
- 7-modul shu bilan yopiladi: keyingi modul bulut va konteyner muhitlarini baholaydi, qoidalar 65-darsda boshlanadi.
