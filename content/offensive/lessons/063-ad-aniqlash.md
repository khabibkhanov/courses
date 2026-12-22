---
n: 63
slug: ad-aniqlash
title: "AD hujumlarini aniqlash: hodisa ID'lari va telemetriya"
summary: "Active Directory'da himoyachi nimani ko'radi: audit siyosati subkategoriyalari, `4768`, `4769`, `4771`, `4776`, `4624`, `4672`, `4662`, `4724`, `4728`, `4732`, `4756`, `4738`, `5136` hodisalari, SACL talabi va ko'rinmaydigan joylar. Laboratoriyada kundalik shovqin ichidan qoidalar bilan belgilarni ajratish, false positive sababini tushunish va guruh o'zgarishi izini ko'rish."
duration: 60
sources:
  - id: ms-audit-policy
    note: "Advanced security audit policy subkategoriyalari: Kerberos Authentication Service, Service Ticket Operations, Security Group Management, User Account Management, Directory Service Access va Changes, Special Logon"
  - id: ms-event-4768
    note: "TGT so'rovi, Pre-Authentication Type qiymatlari va kuzatish tavsiyalari"
  - id: ms-event-4769
    note: "Service ticket so'rovi, Ticket Encryption Type va Transmitted Services maydonlari"
  - id: ms-event-4624
    note: "Muvaffaqiyatli logon va logon turlari"
  - id: ms-event-4662
    note: "AD obyektida amal; faqat obyektda mos SACL bo'lsa yoziladi"
  - id: ms-event-4771
    note: "Kerberos pre-authentication muvaffaqiyatsiz; 0x18 noto'g'ri parol"
  - id: ms-appendix-l
    note: "Kuzatiladigan AD hodisalari ro'yxati va tavsiya etilgan ustuvorlik"
  - id: ms-event-4672
    note: "4672 hodisasi: maydonlari va qachon yoziladi"
  - id: ms-event-4724
    note: "4724 hodisasi: maydonlari va qachon yoziladi"
quiz:
  - q: "SOC `4662` ni kutgan edi, lekin DCSync sinovidan keyin hech narsa yo'q. Eng ehtimolli sabab?"
    options:
      - "`4662` yozilishi uchun mos SACL va Directory Service Access auditi kerak"
      - "DC replikatsiyaga oid katalog amallarini hodisa sifatida yozmaydi"
      - "`4662` muvaffaqiyatsiz amallarga yoziladi, sinov esa o'tib ketgan"
      - "DCSync Kerberos'siz ishlagani uchun DC'da audit hodisasi bo'lmaydi"
    answer: 0
    explain: "Microsoft hujjati `4662` uchun obyektdagi SACL va amal unga mos kelishi kerakligini aytadi. Audit yoqilmagan yoki SACL yo'q bo'lsa, hodisa yo'q."
  - q: "`4771` da `Status` = `0x18` 2 daqiqada bitta `IpAddress` dan 20 xil akkauntda. Bu nimaga o'xshaydi?"
    options:
      - "Bitta foydalanuvchi parolini unutib, ketma-ket qayta urinyapti"
      - "Password spraying: bitta manba, ko'p akkaunt, parol xato"
      - "Yigirma akkaunt shu manzildan muvaffaqiyatli login qilgan"
      - "Shu manzildan 20 akkauntning delegatsiyasi o'zgartirilgan"
    answer: 1
    explain: "`0x18` noto'g'ri parol. Ko'p akkaunt va bitta manba spraying shakli (51-dars); bitta akkauntda ko'p xato esa boshqa naqsh."
  - q: "`Domain Admins` guruhiga a'zo qo'shildi. Qaysi hodisa?"
    options:
      - "`4732` (domain local guruhga a'zo qo'shildi)"
      - "`4756` (universal guruhga a'zo)"
      - "`4728` (xavfsizlik global guruhiga a'zo)"
      - "`4720` (yangi akkaunt yaratildi)"
    answer: 2
    explain: "`Domain Admins` global guruh: `4728`. `4732` domain local (masalan `Administrators`), `4756` universal (masalan `Enterprise Admins`)."
  - q: "`4769` RC4 qoidasi kompyuter akkauntlarini (`$`) chiqarib tashlaydi. Nega bu qoida hali ham yetarli emas?"
    options:
      - "Hujumchi AES ticket so'rashi mumkin: qoida jim qoladi, boshqa naqsh ham kerak"
      - "RC4 ticket so'rovlari DC'da yozilmaydi, shuning uchun qoida deyarli ishga tushmaydi"
      - "Kompyuter akkauntlari ham zaif parolli foydalanuvchidek, ularni chiqarish xato"
      - "`4769` mijoz kompyuterida yoziladi, DC'dagi qoida uni umuman ko'rmay qoladi"
    answer: 0
    explain: "Bitta signal hamisha aylanib o'tiladi yoki ko'r joyga ega. Qoida qatlamlari: shifr turi, hajm, odat va canary akkaunt."
  - q: "`PreAuthType` 0 alerti `b.aliyev` uchun har ertalab keladi. To'g'ri ish qaysi?"
    options:
      - "Shovqin bo'lgani uchun `PreAuthType` 0 qoidasini butunlay o'chirib qo'yish"
      - "Pre-authentication'ni yoqib, parolni almashtirish va alert qoidasini qoldirish"
      - "`b.aliyev` ni Domain Admins'ga qo'shib, uning logonini ishonchli deb belgilash"
      - "Domenda Kerberos'ni o'chirib, bu akkauntni NTLM autentifikatsiyaga o'tkazish"
    answer: 1
    explain: "Alert to'g'ri ishlayapti, u konfiguratsiya xavfini ko'rsatadi. Sababini tuzatsangiz shovqin yo'qoladi va haqiqiy hodisa ajralib qoladi."
  - q: "`4672` qachon foydali signal?"
    options:
      - "Parol xato kiritilganda, ayniqsa bitta manbadan ketma-ket takrorlanganda"
      - "Sezgir imtiyozli yangi logon, ayniqsa kutilmagan mashinada"
      - "Imtiyozli akkaunt fayl o'chirganda, ayniqsa fayl serveridagi umumiy papkada"
      - "Kompyuter shubhali DNS so'rovi yuborganda, ayniqsa noma'lum tashqi domenga"
    answer: 1
    explain: "`4672` yangi logonga `SeDebugPrivilege`, `SeBackupPrivilege` kabi sezgir imtiyozlar tayinlanganini yozadi; imtiyozli logonlarni ajratib olishda ishlatiladi."
task:
  title: "DC hodisalari uchun aniqlash qoidalari"
  prompt: |
    `alerts(events)` funksiyasini yozing. Har hodisa `{ id, user, service?, etype?, preauth?, status?, ip?, group? }`. Qoidalar:

    - `4769`, `etype` `"0x17"`, `service` `$` bilan tugamaydi va `"krbtgt"` emas: `"kerberoast-rc4:" + user`
    - `4768`, `preauth` `"0"`: `"asrep:" + user`
    - `4728`, `4732` yoki `4756` va `group` `"Domain Admins"`, `"Enterprise Admins"`, `"Administrators"` yoki `"Backup Operators"`: `"tier0-group:" + user`
    - `4771`, `status` `"0x18"`: bitta `ip` dan 5-**xil** akkaunt paydo bo'lganda bir marta `"spray:" + ip`

    Natija alertlar satrlari ro'yxati, hodisalar tartibida.
  lang: ts
  starter: |
    type E = { id: number; user: string; service?: string; etype?: string; preauth?: string; status?: string; ip?: string; group?: string };

    function alerts(events: E[]): string[] {
      // TODO: to'rt qoidani yozing
      return events.filter((e) => e.id === 4769 && e.etype === "0x17").map((e) => "kerberoast-rc4:" + e.user);
    }

    console.log(alerts([{ id: 4769, user: "m.ergasheva", service: "svc_sql", etype: "0x17" }, { id: 4768, user: "b.aliyev", preauth: "0" }]).join(", "));
  solution: |
    type E = { id: number; user: string; service?: string; etype?: string; preauth?: string; status?: string; ip?: string; group?: string };

    function alerts(events: E[]): string[] {
      const tier0 = ["Domain Admins", "Enterprise Admins", "Administrators", "Backup Operators"];
      const fails = new Map<string, Set<string>>();
      const out: string[] = [];
      for (const e of events) {
        if (e.id === 4769 && e.etype === "0x17" && !e.service!.endsWith("$") && e.service !== "krbtgt") out.push("kerberoast-rc4:" + e.user);
        if (e.id === 4768 && e.preauth === "0") out.push("asrep:" + e.user);
        if ([4728, 4732, 4756].includes(e.id) && tier0.includes(e.group!)) out.push("tier0-group:" + e.user);
        if (e.id === 4771 && e.status === "0x18") {
          const set = fails.get(e.ip!) ?? new Set<string>();
          fails.set(e.ip!, set);
          const before = set.size;
          set.add(e.user);
          if (before === 4 && set.size === 5) out.push("spray:" + e.ip);
        }
      }
      return out;
    }

    console.log(alerts([{ id: 4769, user: "m.ergasheva", service: "svc_sql", etype: "0x17" }, { id: 4768, user: "b.aliyev", preauth: "0" }]).join(", "));
  solutionNotes: |
    - `Set` bir akkauntdagi takroriy xatolarni bitta sanaydi: bu spraying'ni brute force'dan ajratadi.
    - `before === 4` sharti chegaraga yetgan paytda faqat bir marta alert beradi.
    - `$` va `krbtgt` chiqarib tashlanmasa, RC4 ishlatadigan eski mashinalar shovqin beradi.
    - Real qoidada vaqt oynasi ham bo'ladi (masalan 10 daqiqa); bu mashqda soddalashtirilgan.
  checklist:
    - "kompyuter va krbtgt ticket'lari kerberoast alertini bermaydi"
    - "spray faqat 5-xil akkauntda va bir marta"
    - "tier0 guruh o'zgarishi uchala hodisa ID'sida"
    - "oddiy guruhga a'zo qo'shish alert emas"
---

## Muammo

Pentest hisoboti mijozga yuborildi va SOC rahbari savol beradi: "Siz bularning hammasini qildingiz, biz nega hech narsa ko'rmadik?" Javob odatda uch xil: audit yoqilmagan, log markazga kelmaydi yoki qoida yo'q. Ba'zan to'rtinchisi: qoida shovqin berardi va uni o'chirib qo'yishgan.

Pentester faqat "zaiflik bor" deyish bilan cheklansa, ishning yarmi qoladi. Har topilmaga "bu harakatning izi qayerda, uni ko'rish uchun nima yoqilishi kerak" degan javob qo'shilsa, mijoz tuzatishni kutmay turib ham himoyasini kuchaytiradi. Bu dars 7-modulning aniqlash xaritasi.

## Asosiy g'oya

### Audit siyosati: hodisa o'z-o'zidan paydo bo'lmaydi

Windows Security logi **advanced audit policy** subkategoriyalari bilan boshqariladi. Kerakli subkategoriya yoqilmagan bo'lsa, hodisa yozilmaydi. AD baholashida asosiylari:

| Subkategoriya | Asosiy hodisalar |
|---|---|
| Kerberos Authentication Service | `4768`, `4771` |
| Kerberos Service Ticket Operations | `4769` |
| Security Group Management | `4728`, `4732`, `4756` |
| User Account Management | `4724`, `4738`, `4740` |
| Computer Account Management | `4742` |
| Directory Service Access | `4662` |
| Directory Service Changes | `5136` |
| Logon / Special Logon | `4624`, `4625` / `4672` |

Qaysi mashinada yozilishi ham muhim: Kerberos va katalog hodisalari DC'da, logon hodisalari nishon kompyuterida. Faqat DC logini yig'adigan SIEM server va ish stollaridagi `4624` ni ko'rmaydi. `4776` esa NTLM tekshiruvini ko'rsatadi (57-dars).

### Hodisalar va maydonlar

| ID | Ma'nosi | Kalit maydonlar |
|---|---|---|
| `4768` | TGT so'raldi | `TargetUserName`, `PreAuthType`, `IpAddress` |
| `4769` | Service ticket so'raldi | `ServiceName`, `TicketEncryptionType`, `TransmittedServices` |
| `4771` | Pre-authentication muvaffaqiyatsiz | `Status` (`0x18` noto'g'ri parol) |
| `4624` | Muvaffaqiyatli logon | `LogonType`, `AuthenticationPackageName`, `IpAddress` |
| `4672` | Yangi logonga sezgir imtiyozlar | `SubjectUserName`, `PrivilegeList` |
| `4662` | AD obyektida amal | `ObjectName`, `Properties`, `AccessMask` |
| `4724` | Parolni reset qilishga urinish | `SubjectUserName`, `TargetUserName` |
| `4728`, `4732`, `4756` | Global, local va universal guruhga a'zo qo'shildi | `MemberName`, `TargetUserName`, `SubjectUserName` |
| `4738`, `4742` | Foydalanuvchi yoki kompyuter akkaunti o'zgardi | `AllowedToDelegateTo`, `userAccountControl` |
| `5136` | Katalog atributi o'zgardi | `ObjectDN`, `AttributeLDAPDisplayName` |

`4724` nomidagi "urinish" so'zi e'tiborli: muvaffaqiyatsiz reset ham yoziladi (yangi parol siyosatga mos kelmasa).

### Uch qatlam: yozish, yetkazish, javob

Aniqlash zanjiri uch joyda uziladi. **Yozish**: audit yoki SACL yo'q, hodisa umuman paydo bo'lmaydi. **Yetkazish**: hodisa mahalliy logda bor, lekin markazga bormaydi yoki hajm tufayli ustidan yozilib ketadi. **Javob**: alert keladi, lekin uni kim va qancha vaqtda ko'rishi belgilanmagan. Baholashda har sinov amali uchun shu uch savol alohida tekshiriladi, chunki chora ham har xil: birinchisini GPO, ikkinchisini log arxitekturasi, uchinchisini jarayon tuzatadi.

## Chuqurroq: qoida qurish va ko'r joylar

### SACL talabi

`4662` va `5136` uchun obyektda mos **SACL** (audit yozuvi ACE'lari) bo'lishi shart. "Directory Service auditini yoqdik, lekin DCSync ko'rinmadi" holatining ko'p sababi shu. Replikatsiya huquqi ishlatilishini aniqlash uchun domen obyektida SACL kerak va `4662` dagi `Properties` ichida replikatsiya extended right GUID'i qidiriladi; DC kompyuter akkauntlari chiqarib tashlanadi, chunki ular qonuniy replikatsiya qiladi.

### Signal va shovqin

Yaxshi qoida uch qismdan iborat: **hodisa sharti** (ID va maydon), **kontekst** (kim, qayerdan, qachon, odatiymi) va **istisno** (tasdiqlangan xizmatlar). Misollar:

- `4769` RC4: foydalanuvchi xizmatiga `0x17`; `$` va `krbtgt` chiqariladi.
- `4768` `PreAuthType` 0: konfiguratsiya xavfi, manbaga qarab hujum ehtimoli.
- `4771` `0x18`: bitta manbadan ko'p akkaunt (spraying).
- `4728`/`4732`/`4756`: Tier 0 guruhiga har o'zgarish, o'zgarish so'rovi (change ticket) bilan solishtiriladi.

`4769` ni hammasiga alert qilish mumkin emas: domenda u juda ko'p. Qoida kamroq uchraydigan kombinatsiyani oladi.

### Ko'r joylar

- LDAP o'qish so'rovlari standart holda Security logida yo'q. Katalog razvedkasi uchun diagnostika yozuvi (DC'dagi `1644`), tarmoq sensori yoki EDR kerak.
- Oflayn taxmin (Kerberoasting, AS-REP roasting) DC'da hech narsa qoldirmaydi: iz faqat ticket so'rovida.
- Konfiguratsiya xatosi (ortiqcha ACL, sessiya) hodisa emas: uni davriy audit topadi, log emas.
- Log saqlash qisqa bo'lsa, voqea haftalar o'tib topilganda dalil yo'q. `1102` (log tozalandi) har doim alert.

### Testni rejalashtirish

Aniqlashni sinash ham engagement: qaysi amallar, qachon, qaysi akkaunt bilan, SOC xabardormi (purple team, 85-86 darslar). Har qoida uchun ikki natija yoziladi: hodisa **yozildimi** va alert **keldimi**. Bu ikkisi turli muammo.

### Bir texnika, bir nechta manba

Bitta harakat ko'pincha bir necha joyda iz qoldiradi va ularni bog'lash qoidani kuchaytiradi. Masalan imtiyozli guruhga a'zo qo'shilishi: DC'da `4728`, katalog atributi uchun `5136`, undan oldin o'zgartirgan akkauntning `4624` va `4672` yozuvlari. Faqat birinchisiga qarasangiz, "kim" degan savolga javob bor, "qayerdan" degan savolga yo'q. `4624` dagi manba manzil esa admin o'z PAW'idan ishlaganmi yoki kutilmagan ish stolidanmi, ko'rsatadi (62-dars).

Korrelyatsiya kaliti odatda akkaunt, manba IP va vaqt oynasi. Katalog o'zgarishlarida `5136` dagi Correlation ID bir amalga tegishli bir nechta yozuvni birlashtiradi. Hamma serverlarda vaqt sinxron bo'lmasa, bu bog'lash buziladi: NTP ham aniqlashning bir qismi.

### Chegara qiymatlari

Spraying qoidasidagi "5 akkaunt" kursning o'quv chegarasi, standart emas. Haqiqiy chegara muhitdan olinadi: bir necha hafta davomida bitta manbadan odatda nechta xil akkauntda xato bo'lishini o'lchang. Terminal server, VPN shlyuzi yoki proxy orqasidan ko'p foydalanuvchi chiqadi va past chegara doimiy shovqin beradi. Bunday manbalar alohida qoidaga yoki yuqoriroq chegaraga o'tkaziladi, butunlay istisno qilinmaydi.

## Misol: shovqin ichidan belgilarni ajratish

> **Ta'lim maqsadida.** Login urinishlari, ticket so'rovi modeli va sinov guruh o'zgarishi faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda egasining yozma ruxsati va scope doirasida bajaring. Ruxsatsiz urinish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish), o'zgartirish 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriyada oddiy kunlik faoliyat (`baseline`) ustiga bir necha shubhali amal qo'shamiz: RC4 ticket so'rovi modeli, pre-authentication'siz logon, bir manbadan besh akkauntda noto'g'ri parol va `DCSync` qirrasining ta'sirsiz tasdiqlanishi.

```pt run
const lab = pt.lab();
lab.ad.baseline(10);
lab.ad.roastCheck("svc_sql");
lab.ad.kerberos({ user: "b.aliyev", service: "cifs/fs01.corp.avtopark.test" });
for (const u of ["d.rahimov", "n.yusupova", "a.karimov", "s.tursunov", "m.ergasheva"])
  lab.ad.logon({ user: u, computer: "dc01", from: "ws-101", ok: false });
lab.ad.verifyEdge({ from: "svc_sql", rel: "DCSync", to: "corp.avtopark.test" });
const ids: Record<string, number> = {};
for (const e of lab.eng.events({ source: "dc" })) ids[e.data.eventId ?? "boshqa"] = (ids[e.data.eventId ?? "boshqa"] ?? 0) + 1;
console.log(Object.entries(ids).map(([k, n]) => k + ":" + n).join("  "));
for (const a of lab.ad.detect()) console.log(a.rule.padEnd(20), a.attack.padEnd(10), a.subject);
```

```text
4625:5  4662:1  4768:12  4769:12  4771:5
asrep-no-preauth     T1558.004  b.aliyev
asrep-no-preauth     T1558.004  b.aliyev
asrep-no-preauth     T1558.004  b.aliyev
asrep-no-preauth     T1558.004  b.aliyev
kerberoast-rc4       T1558.003  m.ergasheva@CORP.AVTOPARK.TEST
asrep-no-preauth     T1558.004  b.aliyev
password-spray       T1110.003  ::ffff:10.20.10.101
dcsync               T1003.006  svc_sql
```

Sakkizta alertdan beshtasi `asrep-no-preauth`: to'rttasi `b.aliyev` ning oddiy kunlik faoliyatidan (`baseline`), bittasi bizning sinovdan. Qoida ularni ajratmaydi, buning uchun manba va vaqtni qo'lda solishtirish kerak. Bu haqiqiy SOC muammosi, yechimi qoidani kuchaytirish emas, sozlamani tuzatish. `4771` beshta hodisa bitta spraying alertiga aylandi; `4625` esa nishon kompyuterida yozildi.

Endi imtiyozli guruhga o'zgarishning izi. Laboratoriya faqat model ichida a'zo qo'shadi va `undo()` bilan qaytaradi.

```pt run
const lab = pt.lab();
const change = lab.ad.simulateChange({ actor: "a.karimov", group: "Domain Admins", member: "s.tursunov" });
for (const e of change.events)
  console.log(e.data.eventId, "|", e.data.TargetUserName ?? e.data.ObjectDN, "|", e.data.MemberName ? "a'zo: " + e.data.MemberName.split(",")[0] : e.data.AttributeLDAPDisplayName, "| kim:", e.data.SubjectUserName);
console.log(lab.ad.detect().map((a: any) => a.rule + " " + a.subject).join("; "));
change.undo();
console.log("qaytarildi, Tier 0 ro'yxatida s.tursunov:", lab.ad.tiering().tier0.includes("s.tursunov"));
```

```text
4728 | Domain Admins | a'zo: CN=s.tursunov | kim: a.karimov
5136 | CN=Domain Admins,CN=Users,DC=corp,DC=avtopark,DC=test | member | kim: a.karimov
tier0-group-change a.karimov
qaytarildi, Tier 0 ro'yxatida s.tursunov: false
```

Bitta o'zgarish ikki hodisa berdi: `4728` (global guruhga a'zo) va `5136` (`member` atributi). Real DC'da `5136` uchun SACL kerak, `4728` uchun Security Group Management auditi. Alertdagi subyekt o'zgartirgan akkaunt, shuning uchun uni change ticket bilan solishtiring. Sinovdan keyin o'zgarishni albatta qaytaring va hisobotda aytib o'ting (87-dars).

### Mashq: DC hodisalari uchun qoidalar

Lab'ning `detect()` funksiyasiga o'xshash to'rt qoidani o'zingiz yozing. Starter faqat RC4 ticket'ni ko'radi va kompyuter xizmatlarini ham qo'shib yuboradi.

```pt run
type E = { id: number; user: string; service?: string; etype?: string; preauth?: string; status?: string; ip?: string; group?: string };

function alerts(events: E[]): string[] {
  // TODO: to'rt qoidani yozing
  return events.filter((e) => e.id === 4769 && e.etype === "0x17").map((e) => "kerberoast-rc4:" + e.user);
}

console.log(alerts([{ id: 4769, user: "m.ergasheva", service: "svc_sql", etype: "0x17" }, { id: 4768, user: "b.aliyev", preauth: "0" }]).join(", "));
```

```pt test
const t = (user: string, service: string, etype: string) => ({ id: 4769, user, service, etype });
check("foydalanuvchi xizmati RC4", () => alerts([t("u1", "svc_x", "0x17")]).join() === "kerberoast-rc4:u1");
check("kompyuter, krbtgt va AES jim", () => alerts([t("u1", "FS01$", "0x17"), t("u1", "krbtgt", "0x17"), t("u1", "svc_x", "0x12")]).length === 0);
check("preauth'siz TGT", () => alerts([{ id: 4768, user: "u2", preauth: "0" }, { id: 4768, user: "u3", preauth: "2" }]).join() === "asrep:u2");
check("tier0 guruh o'zgarishi", () => alerts([{ id: 4756, user: "adm", group: "Enterprise Admins" }, { id: 4728, user: "adm", group: "Dispatchers" }]).join() === "tier0-group:adm");
check("spray 5 xil akkauntda bir marta", () => {
  const f = (user: string) => ({ id: 4771, user, status: "0x18", ip: "10.0.0.9" });
  const rows = ["a", "a", "b", "c", "d"].map(f);
  return alerts(rows).length === 0 && alerts([...rows, f("e"), f("f")]).join() === "spray:10.0.0.9";
});
```

### Natijani o'qish: model va real muhit

Laboratoriya qoidalari vaqt oynasisiz va toza ma'lumot ustida ishlaydi. Real SIEM'da maydon nomlari konnektorga qarab o'zgaradi, hodisalar kechikib keladi, `TargetUserName` ba'zi hodisalarda `user@REALM` ko'rinishida bo'ladi (modelda `4769` alerti ham shunday chiqdi) va bitta qoida ikki formatni bir odam deb tushunishi uchun normallashtirish kerak. Qoidani topshirishdan oldin mijozning o'z loglaridagi namunaviy hodisada sinang.

## Qachon qo'llamaslik kerak

**Hamma auditni yoqib yuborish.** "Success and failure" ni barcha subkategoriyada yoqish DC logini to'ldiradi, saqlash muddati qisqaradi va muhim voqea yo'qoladi. Tahdid modeliga (5-dars) qarab tanlang.

**Production'da SACL'ni sinovsiz kengaytirish.** Keng SACL katta hajmda `4662` beradi. Avval kichik obyektlar (domen ildizi, admin guruhlari, delegatsiya atributlari) bilan boshlang.

**Model alertini isbot deb ko'rsatish.** Alert gipoteza: akkaunt egasi, o'zgarish so'rovi va manba bilan tasdiqlanadi.

**Sinov o'zgarishlarini production guruhida qilish.** Aniqlashni tekshirish uchun maxsus test guruh va test akkaunt kelishiladi; `Domain Admins` ga haqiqiy a'zo qo'shish mashq emas, o'zgarish.

**Yo'qlik ma'nosi.** Alert kelmagani "hujum bo'lmadi" degani emas: hodisa yozilmagan bo'lishi mumkin.

## Himoyachi nuqtai nazaridan

Amaliy tartib:

1. Advanced audit policy'ni GPO bilan joriy qiling va natijani `auditpol` bilan tekshiring:

```bash
auditpol /get /category:*
```

2. DC va serverlardagi Security logini markazga yuboring, saqlash muddatini kelishing.
3. Tier 0 obyektlariga SACL qo'ying.
4. Qoidalarni yozgandan keyin har birini test akkaunt bilan sinang va alert yetib kelganini tasdiqlang (86-dars).
5. Har alertga egasi va javob tartibi: kim qaraydi, qaysi ma'lumot kerak, qachon eskalatsiya.

Hisobotda jadval beriladi: texnika, ATT&CK ID, hodisa ID, yozildimi, alert keldimi, tavsiya. Bu jadval mijoz uchun tuzatish rejasiga qo'shimcha, mustaqil qiymat.

### Aniqlash qamrovini yozib borish

Mijoz uchun qamrov jadvali to'rt ustundan boshlanadi: texnika, kerakli audit sozlamasi, hodisa ID va qoida holati. "Qoida holati" uch qiymatdan biri bo'lsin: sinalgan, yozilgan lekin sinalmagan, yo'q. Ikkinchisi ko'pincha eng katta toifa: qoida SIEM'da turadi, lekin hech kim uni haqiqiy hodisa bilan tekshirmagan va maydon nomi o'zgargani uchun u hech qachon ishlamaydi. Har chorakda bitta test akkaunt bilan kelishilgan sinov bu bo'shliqni ochadi. ATT&CK ID (`T1558.003`, `T1558.004`, `T1110.003`, `T1003.006`, `T1098`) jadvalni mijozning boshqa hisobotlari bilan bog'laydi.

## Xulosa

- Hodisa audit subkategoriyasi yoqilgan joyda yoziladi; `4662` va `5136` SACL ham talab qiladi.
- Ticket hodisalari DC'da, logon hodisalari nishon mashinada: ikkalasini yig'ing.
- Qoida hodisa sharti, kontekst va istisnodan iborat; bitta ID hech qachon yetarli emas.
- Alert isbot emas, gipoteza; sozlama xavfi bo'lsa, qoidani o'chirmay sababni tuzating.
- Keyingi dars topilmalarni tartibli tuzatish rejasiga aylantiradi.
