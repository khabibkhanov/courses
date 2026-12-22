---
n: 63
slug: ad-hodisalari
title: "Active Directory hodisalari: Kerberos, guruh va obyekt o'zgarishlari"
summary: "Domen kontrolleri jurnalidan nimani o'qish kerak: 4768 va 4769 shifrlash turlari, bitta akkauntning ko'p servis ticket'i, replikatsiya huquqining kutilmagan ishlatilishi, guruh va obyekt o'zgarishlari. RC4'dan voz kechishning 2026-yilgi bosqichlari va qoidalarning ko'r joylari."
duration: 60
sources:
  - id: ms-event-4768
    note: "4768: maydonlar, PreAuthType jadvali (0 - pre-authentication'siz), shifrlash turi va natija kodlari"
  - id: ms-event-4769
    note: "4769: faqat domen kontrollerida, ServiceName va TicketEncryptionType maydonlari, shifrlash turlari jadvali (0x17 RC4-HMAC)"
  - id: ms-event-4662
    note: "4662: faqat mos SACL bo'lganda yoziladi, Properties va Access Mask maydonlari"
  - id: ms-event-5136
    note: "5136: obyekt o'zgarishi, SACL sharti, Value Deleted va Value Added juftligi"
  - id: attack-t1558-003
    note: "T1558.003 Kerberoasting: SPN'li servis akkauntlari, RC4 (etype 23) xavfi, AES va uzun parol tavsiyalari, aniqlashda 4769 va so'rovlar soni"
  - id: ms-kb-rc4-2026
    note: "KB5073381 (CVE-2026-20833): 2026-yil yanvar audit bosqichi, aprel va iyul enforcement bosqichlari, msds-SupportedEncryptionTypes"
  - id: ms-appendix-l
    note: "Kuzatiladigan hodisalar ro'yxati: guruh a'zoligi (4728, 4729, 4732, 4733, 4756, 4757) va Kerberos hodisalari ID'lari"
quiz:
  - q: "Bitta oddiy foydalanuvchi akkauntidan bir daqiqada oltita turli servis akkaunt uchun 4769, hammasida `TicketEncryptionType` = `0x17`. Bu nimani isbotlaydi?"
    options:
      - "Oltita servis akkauntning paroli allaqachon o'g'irlangan va hujumchi qo'lida turibdi"
      - "Domen kontrolleri buzilgan, chunki u RC4 bilan ticket berishga o'zi rozi bo'lgan"
      - "Shubhali so'rov naqshi: parol buzilganini isbotlamaydi, lekin tekshirish shart"
      - "Hech narsani: servis ticket so'rash Kerberos'ning oddiy ishi va `Status` `0x0` qaytgan"
    answer: 2
    explain: "Ticket so'rashning o'zi oddiy, lekin qisqa vaqtda ko'p akkaunt uchun va RC4 bilan so'rash Kerberoasting belgisi. Parol buzilgan yoki yo'qligi logdan ko'rinmaydi: u domen kontrolleridan tashqarida sodir bo'ladi."
  - q: "Qoida faqat `0x17` bo'yicha filtrlaydi. Xuddi shu naqsh AES (`0x12`) bilan kelsa nima bo'ladi va nima qilish kerak?"
    options:
      - "Qoida ishlayveradi: KDC AES so'rovini ham jurnalga `0x17` qiymati bilan yozadi"
      - "Qoida ko'rmaydi: etype'dan qat'i nazar turli SPN sanaydigan ikkinchi qoida qo'shiladi"
      - "Qoida jim qoladi va bu to'g'ri: AES bilan olingan ticket'dan parolni taxmin qilib bo'lmaydi"
      - "AES domenda o'chiriladi, shunda bu naqsh doim RC4 bilan kelib, mavjud qoidaga tushadi"
    answer: 1
    explain: "AES parol taxminini ancha qimmatlashtiradi, lekin zaif parolni himoya qilmaydi va so'rov naqshi o'zgarmaydi. Shuning uchun naqshni shifrlash turidan mustaqil sanash kerak; AES'ni o'chirish esa aksincha zarar."
  - q: "4662 da replikatsiya huquqlari GUID'i ko'rindi, `SubjectUserName` = `DC02$` (ikkinchi domen kontrolleri). To'g'ri qaror?"
    options:
      - "DC02'ni darhol o'chirish: replikatsiya huquqi DCSync dalili"
      - "Hodisani yopish: `$` bilan tugagan akkaunt kompyuter, demak replikatsiyasi doim qonuniy"
      - "Qoidadan barcha kompyuter akkauntlarini chiqarish, chunki ular odatda shovqin beradi"
      - "DC ro'yxatidan tekshirish: DC02 unda bo'lsa odatiy, bo'lmasa jiddiy signal"
    answer: 3
    explain: "Domen kontrollerlari bir-biri bilan replikatsiya qiladi. Istisno aniq ro'yxat bo'yicha beriladi, `$` belgisi bilan tugagan har qanday akkaunt bo'yicha emas, chunki boshqa kompyuter akkaunti ham buzilgan bo'lishi mumkin."
  - q: "Domain Admins guruhiga a'zo qo'shildi (4728). Qaysi birinchi qadam to'g'ri?"
    options:
      - "Tasdiqlangan so'rovga mosligi, ijrochi va uning sessiya kontekstini tekshirish"
      - "Alertni yopish: a'zoni IT xodimining akkaunti qo'shgan bo'lsa, bu vakolatli o'zgarish"
      - "Domen kontrollerlarini o'chirib, guruhni zaxira nusxadan qayta tiklash"
      - "Qo'shilgan a'zodan xat orqali so'rab, javobiga qarab alertni yopish"
    answer: 0
    explain: "IT xodimining akkaunti ham buzilgan bo'lishi mumkin. Tasdiq, ijrochi va sessiya konteksti birga tekshiriladi; tasdiqlanmasa a'zolik olib tashlanadi va incident ko'tariladi."
  - q: "Domen kontrollerida 4662 va 5136 hodisalari umuman yo'q. Eng ehtimoliy sabab?"
    options:
      - "Kuzatuv davrida domenda birorta obyekt yoki huquq o'zgartirilmagan"
      - "Bu ikki hodisani DC emas, o'zgarishni boshlagan ish stansiyasi yozadi"
      - "Audit subkategoriyasi yoki obyektdagi SACL sozlanmagan, shuning uchun yozilmaydi"
      - "Bu Event ID'lar eskirgan va o'rnini 4768 hamda 4769 egallagan"
    answer: 2
    explain: "Bu ikki hodisa faqat obyektda mos SACL (va audit subkategoriyasi) bo'lsa yoziladi. Yozuv yo'qligi harakat yo'qligini bildirmaydi: avval manba borligini tekshiring."
  - q: "`PreAuthType` = `0` bo'lgan muvaffaqiyatli 4768 nimani ko'rsatadi?"
    options:
      - "Parol noto'g'ri kiritilgan, lekin KDC baribir TGT berib, xatoni shu qiymat bilan belgilagan"
      - "Akkauntda pre-authentication o'chirilgan: akkaunt sozlamasini tekshirib tuzatish kerak"
      - "Akkaunt bloklangan, shuning uchun KDC pre-authentication'ni o'tkazib yuborgan"
      - "Ticket shifrlanmagan holda berilgan, domenda AES majburiy qilinishi kerak"
    answer: 1
    explain: "Microsoft jadvalida `0` pre-authentication'siz logon. Noto'g'ri parol esa 4771 va `0x18` bilan ko'rinadi. Pre-authentication o'chirilgan akkaunt oflayn parol taxminiga ochiq, shuning uchun sozlama tuzatiladi."
task:
  title: "Servis ticket to'plami: shifrlash turidan mustaqil"
  lang: ts
  prompt: |
    `spnBurst(events, window, min)` funksiyasini yozing. U 4769 hodisalaridan har `TargetUserName` uchun `window` soniya ichida (to'plamning birinchi hodisasidan boshlab) kamida `min` ta **turli** `ServiceName` so'ralgan holatlarni topadi va `{ account, services, rc4 }` ro'yxatini qaytaradi (`services` - turli SPN soni, `rc4` - shu to'plamdagi `0x17` hodisalar soni). `$` bilan tugaydigan servis nomlari va `krbtgt` hisobga olinmaydi. Har akkauntga ko'pi bilan bitta natija.
  starter: |
    type Ev = { t: number; data: Record<string, unknown> };

    function spnBurst(events: Ev[], window = 300, min = 4): { account: string; services: number; rc4: number }[] {
      // TODO: shifrlash turiga bog'lanmay, turli SPN sonini sanang
      return soc.identity.kerberoasting(events as never).map((k) => ({ account: k.account, services: k.services.length, rc4: k.services.length }));
    }

    const day = soc.day({ scenarios: ["kerberoasting"] });
    console.log(JSON.stringify(spnBurst(day.of("windows").filter((e) => e.data.EventID === 4769))));
  solution: |
    type Ev = { t: number; data: Record<string, unknown> };

    function spnBurst(events: Ev[], window = 300, min = 4): { account: string; services: number; rc4: number }[] {
      const by = new Map<string, Ev[]>();
      for (const e of [...events].sort((a, b) => a.t - b.t)) {
        const svc = String(e.data.ServiceName);
        if (e.data.EventID !== 4769 || svc.endsWith("$") || svc.toLowerCase() === "krbtgt") continue;
        const k = String(e.data.TargetUserName);
        by.set(k, [...(by.get(k) ?? []), e]);
      }
      const out: { account: string; services: number; rc4: number }[] = [];
      for (const [account, xs] of by) {
        for (let i = 0; i < xs.length; i++) {
          const win = xs.slice(i).filter((e) => e.t - xs[i].t <= window);
          const services = new Set(win.map((e) => String(e.data.ServiceName))).size;
          if (services >= min) {
            out.push({ account, services, rc4: win.filter((e) => e.data.TicketEncryptionType === "0x17").length });
            break;
          }
        }
      }
      return out;
    }

    const day = soc.day({ scenarios: ["kerberoasting"] });
    console.log(JSON.stringify(spnBurst(day.of("windows").filter((e) => e.data.EventID === 4769))));
  solutionNotes: |
    - Kalit - so'rov qilgan akkaunt, o'lchov esa turli SPN soni: bitta servisga takroriy so'rov oshirmaydi.
    - Kompyuter akkauntlari (`$`) va `krbtgt` chiqariladi, aks holda oddiy ish shovqin beradi.
    - Siljuvchi oyna har boshlang'ich hodisadan tekshiriladi; to'plam topilsa shu akkaunt uchun to'xtaydi.
    - `rc4` qiymati prioritet uchun: AES to'plami ham topiladi, RC4'lisi shoshilinchroq.
  checklist:
    - "4769 faqat domen kontrollerlaridan yig'ilishini tekshirdim"
    - "RC4 filtriga bog'liq bo'lmagan ikkinchi qoida yozdim"
    - "Replikatsiya huquqi istisnolari aniq DC ro'yxati bilan berilgan"
    - "4662 va 5136 uchun SACL va audit siyosatini tekshirdim"
    - "Imtiyozli guruhlar ro'yxati o'z muhitim uchun tuzilgan"
---

## Muammo

Seshanba kuni soat 15:00 da domen kontrolleridan olti hodisa: bitta moliya xodimi akkaunti bir necha soniya ichida olti xil servis akkauntiga ticket so'ragan. Hech biri xato bilan tugamagan, hammasi `Status 0x0`. Tahlilchi "muvaffaqiyatli, demak normal" deb o'tib ketishi mumkin. Aslida bu yerda aynan muvaffaqiyat xavfli: domen ticket berdi.

Active Directory (AD) korxonaning identifikatsiya markazi. Kim kirdi, qaysi servisga ticket oldi, kim qaysi guruhga qo'shildi, kim katalogni o'zgartirdi - hammasi domen kontrolleri (DC) jurnalida qolishi mumkin. "Mumkin", chunki bir qismi faqat audit sozlangan bo'lsa yoziladi. Bu darsda himoyachi shu jurnaldan nimani o'qishi va qayerda ko'r qolishi mumkinligi ko'riladi. Kerberos'ning ishlashi Offensive kursining 56-darsida, AD tuzilishi 55-darsida tushuntirilgan.

## Asosiy g'oya

Kerberos'da foydalanuvchi avval KDC'dan TGT (ticket-granting ticket) oladi, keyin har servis uchun TGT ko'rsatib servis ticket'i so'raydi. Domen kontrolleri ikkala qadamni yozadi:

| Hodisa | Ma'nosi | Kalit maydonlar |
|---|---|---|
| `4768` | TGT so'rovi (AS) | `TargetUserName`, `PreAuthType`, `TicketEncryptionType`, `Status`, `IpAddress` |
| `4769` | servis ticket so'rovi (TGS) | `TargetUserName`, `ServiceName`, `TicketEncryptionType`, `Status`, `IpAddress` |
| `4771` | pre-authentication xatosi | `TargetUserName`, `Failure Code`, `Client Address` |
| `4728`, `4732`, `4756` | guruhga a'zo qo'shildi (global, local, universal) | `TargetUserName` (guruh), `MemberName`, `SubjectUserName` |
| `4662` | AD obyekti ustida amal | `SubjectUserName`, `Properties`, `Access Mask` |
| `5136` | katalog obyekti o'zgartirildi | obyekt, atribut, eski va yangi qiymat |

`4769` faqat domen kontrollerlarida yoziladi, shuning uchun barcha DC'lardan yig'ilmasa, naqsh bo'linib ko'rinmay qoladi.

### Shifrlash turi

`TicketEncryptionType` maydoni ticket qaysi algoritm bilan shifrlanganini ko'rsatadi. Microsoft jadvalidan asosiylari: `0x11` AES128, `0x12` AES256, `0x17` RC4-HMAC, `0x1` va `0x3` DES. Zamonaviy domenda kutilgani AES. RC4 xavfli, chunki servis ticket'ining bir qismi servis akkaunt parolidan hosil bo'lgan kalit bilan shifrlanadi: ticket qo'lga tushsa, parolni domen kontrolleriga tegmasdan, oflayn taxmin qilish mumkin bo'ladi. RC4'da bu taxmin AES'ga nisbatan ancha arzon. ATT&CK buni `T1558.003` Kerberoasting deb ataydi.

Himoyachi uchun xulosa: naqsh ikki qismdan iborat - (1) bitta akkauntdan ko'p SPN (service principal name, servis nomi) uchun so'rov; (2) zaif shifrlash. Ikkalasini alohida ham, birga ham qarash kerak.

## Chuqurroq: 2026-yilda RC4 bilan nima bo'ldi

Microsoft `CVE-2026-20833` bo'yicha Kerberos KDC'ning servis ticket berishdagi xatti-harakatini bosqichma-bosqich o'zgartirdi (KB5073381):

- 2026-yil 13-yanvar va undan keyingi yangilanishlar: audit bosqichi, muammoli bog'lanishlar hodisa sifatida ko'rsatiladi;
- 2026-yil aprel yangilanishlaridan: enforcement rejimi yoqiladi, qo'lda Audit rejimiga qaytish imkoni qoladi; aniq sozlamasi yo'q akkauntlar uchun KDC faqat AES'ni nazarda tutadi;
- 2026-yil iyul yangilanishlaridan: enforcement yakuniy, Audit rejimi olib tashlanadi.

RC4 talab qiladigan eski servis bo'lsa, u akkauntning `msds-SupportedEncryptionTypes` atributida aniq ko'rsatiladi. SOC uchun bundan uch narsa chiqadi. Birinchisi: yangilangan muhitda `0x17` kamayadi va har bir `0x17` endi izohlashga arziydi. Ikkinchisi: RC4'ga atayin ruxsat berilgan servis akkauntlari ro'yxati yuritilishi kerak, ularning parollari ayniqsa uzun bo'lsin. Uchinchisi: faqat `0x17`ga qaragan qoida yagona himoya bo'lolmaydi.

### 4662 va replikatsiya huquqi

Domen kontrollerlari katalogni bir-biriga replikatsiya qiladi. Buning uchun maxsus kengaytirilgan huquqlar bor, masalan `DS-Replication-Get-Changes` (GUID `1131f6aa-9c07-11d1-f79f-00c04fc2dcd2`) va `DS-Replication-Get-Changes-All` (`1131f6ad-9c07-11d1-f79f-00c04fc2dcd2`). Ikkinchisi maxfiy domen ma'lumotlarini ham replikatsiya qilishga ruxsat beradi. Agar `4662` ning `Properties` maydonida shu GUID'lar domen kontrolleri bo'lmagan akkauntdan ko'rinsa, bu DCSync deb ataladigan holatning belgisi: kimdir o'zini DC kabi tutib sirlarni so'rayapti.

`4662` faqat domen obyektida mos SACL (audit ro'yxati) va audit subkategoriyasi bo'lsa yoziladi. Xuddi shunday `5136` ham obyektdagi SACL'ga bog'liq. O'zgarishda odatda ikkita `5136` keladi: `Value Deleted` (eski qiymat) va `Value Added` (yangi qiymat).

### Kuzatishga arziydigan obyekt o'zgarishlari

`5136` juda ko'p yozuv berishi mumkin, shuning uchun hammasiga emas, imtiyozga olib boradigan atributlarga alert qo'ying: akkauntga yangi SPN qo'shilishi (servis ticket so'rash mumkin bo'ladigan yangi nishon), pre-authentication o'chirilishi, delegatsiya sozlamalari, imtiyozli obyektlar ACL'i (Offensive kursining 58-darsi). Har o'zgarishda "kim, qayerdan, qaysi so'rov asosida" degan uch savol.

### Triage: ticket to'plamidan qarorgacha

Alert kelganda tahlilchi quyidagi tartibda yuradi, chunki har qadam keyingisining narxini belgilaydi.

1. **Kim so'radi.** `TargetUserName` foydalanuvchimi, servis akkauntimi, kompyutermi. Zaxira yoki monitoring tizimi ko'p SPN so'rashi mumkin va bu hujjatlashtirilgan bo'lishi kerak.
2. **Qayerdan.** `IpAddress` shu akkauntning odatiy ish stansiyasimi. Moliya xodimi akkaunti servis ticket'larini IT serveridan so'rasa, bu o'zi savol.
3. **Nima so'raldi.** So'ralgan servis akkauntlari ichida yuqori huquqlisi bormi (masalan zaxira xizmati ko'pincha serverlarga keng kirishga ega). Bor bo'lsa prioritet oshadi.
4. **Oldin va keyin nima bo'ldi.** So'rov akkauntining oxirgi soatlardagi `4624`, `4625`, ish stansiyasidagi process yozuvlari va keyin shu servis akkauntlari bilan yangi joydan kirishlar.

Xulosa uch xil bo'lishi mumkin: hujjatlashtirilgan tizim xatti-harakati (benign true positive), eski ilova sozlamasi (false positive, qoida yoki sozlama tuzatiladi) yoki tushuntirib bo'lmagan so'rov (incident). Uchinchisida servis parollarini almashtirish rejasi darhol boshlanadi: so'ralgan ticket allaqachon tashqariga chiqqan deb hisoblanadi, chunki uni qaytarib olib bo'lmaydi.

### Nima uchun yagona hodisa kam gapiradi

Alohida `4769` yoki `4768` oddiy ishning bir qismi: laboratoriyaning bir kunida yuz atrofida servis ticket yoziladi. Ma'no naqshda: bir akkaunt, qisqa vaqt, ko'p turli nishon, g'ayrioddiy shifrlash. Shuning uchun DC loglari SIEM'da akkaunt bo'yicha korrelyatsiya qilinadi (28-dars), bitta yozuv bo'yicha alert berilmaydi. Istisno - replikatsiya GUID'i va imtiyozli guruhga qo'shilish: ular kam uchraydi va har biri tasdiqni talab qiladi.

```mermaid
sequenceDiagram
  participant U as Foydalanuvchi
  participant D as "Domen kontrolleri"
  participant L as Security log
  U->>D: TGT so'rovi
  D->>L: "4768 yoki 4771"
  U->>D: servis ticket so'rovi
  D->>L: "4769 (ServiceName, etype)"
  Note over L: "Ko'p SPN + RC4 = tekshiruv"
```

## Misol: kerberoasting izi va katalog o'zgarishlari

> **Ta'lim maqsadida.** Kerberoasting va replikatsiya suiiste'moli bu yerda faqat domen kontrollerining sintetik logi sifatida berilgan. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). AD loglari shaxsga doir, faqat vakolat doirasida o'qing. Batafsil: 2-dars.

Laboratoriyada bir kunlik loglar ichida bitta akkaunt bir necha soniyada bir qancha servisga ticket so'raydi. `soc.identity.kerberoasting` shu naqshni RC4 bo'yicha topadi.

```soc run
const day = soc.day({ scenarios: ["kerberoasting"] });
const tgs = day.of("windows").filter((e) => e.data.EventID === 4769);
const count: Record<string, number> = {};
for (const e of tgs) { const k = String(soc.identity.explain(e).encryption); count[k] = (count[k] ?? 0) + 1; }
console.log("4769 shifrlash turlari:", JSON.stringify(count));
for (const k of soc.identity.kerberoasting(day.events)) {
  console.log(`akkaunt: ${k.account}\nmanba: ${k.source}, vaqt: ${soc.time.local(k.start).slice(11, 19)}`);
  console.log(`SPN egalari (${k.services.length}): ${k.services.join(", ")}`);
  const s = day.score(k.events);
  console.log(`tp=${s.tp} fp=${s.fp} fn=${s.fn}`);
}
console.log("oddiy kunda topilma:", soc.identity.kerberoasting(soc.day().events).length);
```

```text
4769 shifrlash turlari: {"AES256-CTS-HMAC-SHA1-96":90,"RC4-HMAC":6}
akkaunt: o.qodirov@CORP.AVTOPARK.TEST
manba: 10.20.10.110, vaqt: 15:00:00
SPN egalari (6): svc_backup, svc_sql, svc_web, svc_print, svc_scan, svc_report
tp=6 fp=0 fn=0
oddiy kunda topilma: 0
```

96 ta `4769` dan 90 tasi AES, oltitasi RC4 va oltitasi ham bir manbadan. Model toza, shuning uchun natija mukammal. Real muhitda eski printerlar, skanerlar va ilovalar RC4 so'rashi mumkin, va ular qoidaga tushib qoladi; har biri alohida ro'yxatga olinishi yoki AES'ga o'tkazilishi kerak.

Endi alohida sintetik yozuvlar: replikatsiya, guruh o'zgarishi va pre-authentication.

```soc run
const at = (hm: string) => soc.time.parse(`2026-03-03T${hm}:00Z`);
const win = (hm: string, EventID: number, data: Record<string, unknown>) => ({ d: soc.make.win(at(hm), "dc01", EventID, data) });
const repl = "%%7688 {1131f6aa-9c07-11d1-f79f-00c04fc2dcd2} {1131f6ad-9c07-11d1-f79f-00c04fc2dcd2}";
const ad = soc.dataset([
  win("06:10", 4662, { SubjectUserName: "DC01$", Properties: repl }),
  win("21:14", 4662, { SubjectUserName: "s.toirova", Properties: repl }),
  win("21:20", 4728, { TargetUserName: "Domain Admins", MemberName: "CN=s.toirova,OU=IT,DC=corp,DC=avtopark,DC=test", SubjectUserName: "s.toirova" }),
  win("21:22", 4732, { TargetUserName: "fs01-adminlar", MemberName: "CN=f.vohidov", SubjectUserName: "a.karimov" }),
  win("07:05", 4768, { TargetUserName: "svc_scan", PreAuthType: "0", Status: "0x0", TicketEncryptionType: "0x17" }),
  win("09:00", 4768, { TargetUserName: "o.qodirov", PreAuthType: "2", Status: "0x0", TicketEncryptionType: "0x12" }),
]);
for (const x of soc.identity.dcsync(ad.events)) console.log("replikatsiya:", x.account, x.rights.join(" + "));
for (const g of soc.identity.groupChanges(ad.events)) console.log(`guruh: ${g.group} ${g.action}, kim: ${g.by}, imtiyozli: ${g.privileged}`);
for (const e of soc.identity.noPreauth(ad.events)) console.log("pre-auth'siz TGT:", e.data.TargetUserName, soc.identity.explain(e).encryption);
```

```text
replikatsiya: s.toirova DS-Replication-Get-Changes + DS-Replication-Get-Changes-All
guruh: Domain Admins added, kim: s.toirova, imtiyozli: true
guruh: fs01-adminlar added, kim: a.karimov, imtiyozli: false
pre-auth'siz TGT: svc_scan RC4-HMAC
```

`DC01$` ning replikatsiyasi qoidaga tushmadi (u ruxsat etilgan ro'yxatda), `s.toirova` esa tushdi: oddiy foydalanuvchi replikatsiya huquqini ishlatishi mumkin emas. Uch belgi (replikatsiya, o'zini Domain Admins'ga qo'shish, tungi vaqt: 21:14 UTC, ya'ni Toshkentda 02:14) birga incidentni ko'rsatadi.

`fs01-adminlar` satriga e'tibor bering: model uni imtiyozli demadi, chunki modelning ro'yxatida faqat standart guruhlar bor. Aslida fayl serverining administratorlari ham imtiyozli. Guruhlar ro'yxati sizning muhitingizdan olinadi.

### Mashq: shifrlash turiga bog'lanmagan qoida

Laboratoriyadagi tayyor funksiya faqat RC4'ni sanaydi. Siz shifrlash turidan qat'i nazar turli SPN sonini sanaydigan qoida yozing.

```soc run
type Ev = { t: number; data: Record<string, unknown> };

function spnBurst(events: Ev[], window = 300, min = 4): { account: string; services: number; rc4: number }[] {
  // TODO: shifrlash turiga bog'lanmay, turli SPN sonini sanang
  return soc.identity.kerberoasting(events as never).map((k) => ({ account: k.account, services: k.services.length, rc4: k.services.length }));
}

const day = soc.day({ scenarios: ["kerberoasting"] });
console.log(JSON.stringify(spnBurst(day.of("windows").filter((e) => e.data.EventID === 4769))));
```

```soc test
const tg = (t: number, account: string, ServiceName: string, etype = "0x12") => ({ t, data: { EventID: 4769, TargetUserName: account, ServiceName, TicketEncryptionType: etype } });
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
check("ssenariy: 6 SPN, 6 RC4", () => eq(spnBurst(soc.day({ scenarios: ["kerberoasting"] }).of("windows").filter((e) => e.data.EventID === 4769)).map((x) => [x.services, x.rc4]), [[6, 6]]));
check("AES bilan kelgan to'plam ham topiladi", () => eq(spnBurst(["a", "b", "c", "d", "e"].map((s, i) => tg(i, "u1", `svc_${s}`))), [{ account: "u1", services: 5, rc4: 0 }]));
check("bitta servisga takroriy so'rov to'plam emas", () => spnBurst(Array.from({ length: 10 }, (_, i) => tg(i, "u2", "svc_sql", "0x17"))).length === 0);
check("kompyuter akkauntlari va krbtgt hisobga olinmaydi", () => spnBurst(["FS01$", "DC01$", "krbtgt", "svc_a", "svc_b", "svc_c"].map((s, i) => tg(i, "u3", s))).length === 0);
check("oynadan tashqariga yoyilgan so'rov", () => spnBurst(["a", "b", "c", "d"].map((s, i) => tg(i * 600, "u4", `svc_${s}`))).length === 0);
check("oyna va chegara parametrlari ishlaydi", () => spnBurst(["a", "b", "c", "d"].map((s, i) => tg(i * 600, "u5", `svc_${s}`)), 3600, 3).length === 1);
```

## Qachon qo'llamaslik kerak

**Har RC4 hodisasini incident deyish.** Eski ilova yoki qurilma RC4 so'rashi mumkin. Bu konfiguratsiya qarzi: ro'yxatga oling, AES'ga o'tkazish rejasini tuzing, servis parolini uzaytiring.

**AES bor deb xotirjam bo'lish.** AES parol taxminini qimmatlashtiradi, lekin qisqa yoki taniqli parolni himoya qilmaydi. Servis akkauntlari uchun ATT&CK uzun (25 va undan ortiq belgi) va murakkab parol yoki gMSA (guruh tomonidan boshqariladigan servis akkaunti) tavsiya qiladi.

**Sozlanmagan auditdan "toza" degan xulosa.** `4662` yoki `5136` yo'qligi hech narsa bo'lmaganini anglatmaydi. Avval subkategoriya va SACL yoqilganini sinov o'zgarishi bilan tasdiqlang.

**Keng istisno.** "`$` bilan tugagan hamma akkauntni o'tkazib yuborish" qulay, lekin buzilgan server akkauntini ko'rinmas qiladi. Istisno aniq nomlar bilan beriladi.

**Domen kontrolleriga shoshilinch zarba.** DC'ni o'chirish butun korxonani to'xtatadi. Containment rejasi (86-89 darslar) oldindan yozilgan bo'lsin.

## Amalda nima qilish kerak

### Qoidani sinovdan o'tkazish

Yangi AD qoidasi "jim" bo'lsa, ikki xil sabab bor: hujum yo'q yoki log yo'q. Ularni ajratishning yagona yo'li nazoratli sinov. Alohida sinov akkaunti bilan sinov guruhiga a'zo qo'shing, sinov obyektining atributini o'zgartiring va natijaning SIEM'ga necha daqiqada yetib kelganini o'lchang. `4732` kelib `5136` kelmasa, SACL yetishmaydi. Hammasi bitta DC'dan kelib, ikkinchisidan kelmasa, agent yoki audit siyosati barcha DC'larga tarqalmagan. Sinov sanasi va natijasini qoida kartasiga yozib qo'ying va domen o'zgarganda (yangi DC, yangi siyosat) qayta takrorlang.

### Tekshiruv ro'yxati

1. Barcha DC'larda Kerberos (authentication va service ticket), Security Group Management va Directory Service audit subkategoriyalarini yoqing; domen obyektiga replikatsiya huquqlari uchun SACL qo'ying.
2. Qoidalar: bitta akkauntdan qisqa vaqtda ko'p SPN (shifrlash turidan qat'i nazar); RC4 bilan servis ticket (ro'yxatda yo'q servis uchun); DC bo'lmagan akkauntdan replikatsiya GUID'i; imtiyozli guruhga qo'shilish; `PreAuthType 0`.
3. Ro'yxatlar: domen kontrollerlari, replikatsiyaga ruxsat berilgan sinxronlash akkauntlari, RC4'ga ruxsat berilgan servislar, imtiyozli guruhlar (maxsus nomlilar ham).
4. Servis akkauntlarni tekshiring: SPN'i bor akkauntlarning parol yoshi, shifrlash sozlamasi, ortiqcha huquqlari.
5. Alert kelsa: akkaunt egasi va uning ish stansiyasi (`IpAddress`), o'sha vaqtdagi login va process yozuvlari, so'ralgan servislar parollarini almashtirish kerakmi.

Har alertda hisobotga yozing: qaysi DC, qaysi akkaunt, qaysi SPN'lar, etype, qaysi manbadan va oxirgi 24 soatda shu akkauntda nima bo'lgan. Replikatsiya signali kuzatilsa, uni darhol eng yuqori darajada eskalatsiya qiling: u domen sirlariga tegadi.

## Xulosa

- DC jurnali: `4768` TGT, `4769` servis ticket, `4771` xato; guruh va obyekt o'zgarishlari alohida hodisalar.
- Kerberoasting izi - bitta akkauntdan ko'p SPN, ko'pincha RC4; RC4 filtriga tayanadigan qoida AES'li naqshni ko'rmaydi.
- 2026-yilda Microsoft RC4'ni bosqichma-bosqich siqib chiqardi; RC4'ga ruxsat endi aniq sozlamaga bog'liq va ro'yxat bilan yuritiladi.
- DCSync belgisi - DC bo'lmagan akkauntdan replikatsiya GUID'lari; u faqat SACL bo'lsa ko'rinadi.
- Jurnalda yo'qlik dalil emas: audit sozlamasi sinov bilan tekshiriladi. Keyingi dars imtiyozli akkauntlarni qayerdan va qanday ishlatilayotganini kuzatadi.
