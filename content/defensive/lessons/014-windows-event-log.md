---
n: 14
slug: windows-event-log
title: "Windows Event Log: kanallar, Event ID va audit policy"
summary: "Security kanalidagi asosiy Event ID'lar, logon turi, Subject va Target farqi, Status kodlari va audit policy yoqilmagan joyda paydo bo'ladigan ko'r nuqta."
duration: 55
sources:
  - id: ms-event-4624
    note: "logon turlari, Subject va New Logon, Logon ID"
  - id: ms-event-4625
    note: "muvaffaqiyatsiz logon, Status va SubStatus qiymatlari"
  - id: ms-event-4688
    note: "process yaratilishi, buyruq satri sozlamasi"
  - id: ms-event-4697
    note: "xizmat o'rnatilishi va uning subcategory'si"
  - id: ms-event-4672
    note: "maxsus imtiyozlar berilgan yangi logon"
  - id: ms-audit-policy
    note: "audit policy kategoriyalari va subcategory'lari"
  - id: ms-appendix-l
    note: "kuzatiladigan hodisalar va ularning ahamiyat darajasi"
quiz:
  - q: "4624 hodisasida `LogonType` 3 nimani bildiradi?"
    options:
      - "Tarmoq orqali logon"
      - "Klaviatura oldida interaktiv logon"
      - "Xizmat sifatida logon"
      - "Qulfdan chiqarish"
    answer: 0
    explain: "3 Network. 2 Interactive, 5 Service, 7 Unlock, 10 RemoteInteractive."
  - q: "4624 dagi `Subject` kim?"
    options:
      - "Kirgan foydalanuvchining o'zi"
      - "Ulanish boshlangan manba kompyuterning tarmoq nomi"
      - "Logon haqida xabar bergan akkaunt; kirgani `New Logon` da"
      - "Imtiyoz bergan domain administratori"
    answer: 2
    explain: "Subject logonni so'ragan yoki qayd qilgan tomon, New Logon esa sessiya ochilgan akkaunt. Qoida yozishda ikkisini aralashtirish tipik xato."
  - q: "`C:\\Windows\\Temp` dan xizmat o'rnatilgani gumon qilinyapti, ammo 4697 umuman yo'q. Birinchi tekshiriladigan narsa nima?"
    options:
      - "Hech narsa: 4697 yo'qligi xizmat o'rnatilmaganini to'liq isbotlaydi"
      - "`Security System Extension` auditi yoqilganmi va log yetib kelyaptimi"
      - "Antivirus bazasining versiyasi, chunki eski baza hodisa yozilishini to'sib qo'yadi"
      - "`Process Creation` subcategory'si, chunki 4697 ni aynan shu sozlama yozdiradi"
    answer: 1
    explain: "Hodisa yo'qligi policy o'chiqligini ham, yig'ish uzilganini ham bildirishi mumkin."
  - q: "4688 da `Process Command Line` bo'sh. Sababi eng ehtimol nima?"
    options:
      - "Process argumentsiz ishga tushgan bo'lishi shart"
      - "4688 buyruq satrini hech qachon yozmaydi"
      - "Hodisa soxta"
      - "Buyruq satrini qo'shish sozlamasi yoqilmagan"
    answer: 3
    explain: "Maydon standart holatda bo'sh; uni alohida group policy sozlamasi yoqadi."
  - q: "Kerberos TGT va service ticket hodisalarini (4768, 4769) qayerdan qidirasiz?"
    options:
      - "Foydalanuvchi ish stansiyasidan"
      - "Domain controller'dan"
      - "Faqat file serverdan"
      - "Tarmoq switch'idan"
    answer: 1
    explain: "Ticket'ni DC beradi, shuning uchun hodisa DC logida. Resurs serverida esa 4624 paydo bo'ladi."
  - q: "`1102` hodisasi nimani bildiradi?"
    options:
      - "Security audit logi tozalangan"
      - "Parol o'zgartirilgan"
      - "Yangi foydalanuvchi yaratilgan"
      - "Xizmat to'xtatilgan"
    answer: 0
    explain: "Log tozalanishi kamdan-kam qonuniy ish, shuning uchun har holat tushuntirilishi kerak."
task:
  title: "Windows hodisalaridan ko'rib chiqiladigan topilmalarni ajratish"
  prompt: |
    `review(xmls)` funksiyasini yozing. U hodisalarning XML matnlarini oladi (`soc.logs.parseXml` yordamida) va topilmalarni kirish tartibida qaytaradi:

    - `4624`, `LogonType` 3 va `AuthenticationPackageName` `NTLM`: `"ntlm:<computer>:<TargetUserName>:<IpAddress>"`.
    - `4697`: `"service:<computer>:<ServiceName>:<ServiceFileName>"`.
    - `1102` yoki `4719`: `"audit:<computer>:<EventID>"`.

    Qolgan hodisalar ro'yxatga kirmaydi.
  lang: ts
  starter: |
    function review(xmls: string[]): string[] {
      const out: string[] = [];
      for (const x of xmls) {
        const e = soc.logs.parseXml(x);
        // TODO: faqat NTLM tarmoq logoni, xizmat o'rnatilishi va audit o'zgarishini ajrating
        if (e.EventID === 4624) out.push("ntlm:" + e.computer + ":" + e.data.TargetUserName + ":" + e.data.IpAddress);
      }
      return out;
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, noise: 1, scenarios: ["lateral-ransomware"] });
    const xmls = day.of("windows").map((e) => soc.logs.render(e));
    console.log(review(xmls));
  solution: |
    function review(xmls: string[]): string[] {
      const out: string[] = [];
      for (const x of xmls) {
        const e = soc.logs.parseXml(x);
        if (e.EventID === 4624 && e.data.LogonType === 3 && e.data.AuthenticationPackageName === "NTLM") {
          out.push("ntlm:" + e.computer + ":" + e.data.TargetUserName + ":" + e.data.IpAddress);
        }
        if (e.EventID === 4697) out.push("service:" + e.computer + ":" + e.data.ServiceName + ":" + e.data.ServiceFileName);
        if (e.EventID === 1102 || e.EventID === 4719) out.push("audit:" + e.computer + ":" + e.EventID);
      }
      return out;
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, noise: 1, scenarios: ["lateral-ransomware"] });
    const xmls = day.of("windows").map((e) => soc.logs.render(e));
    console.log(review(xmls));
  solutionNotes: |
    - `parseXml` `EventID` va `LogonType` ni son qilib beradi, shuning uchun solishtirish sonlar bilan.
    - NTLM tarmoq logoni o'zi hujum emas: eski tizimlar va IP orqali ulanish ham NTLM ishlatadi. Bu ko'rib chiqiladigan signal.
    - Real muhitda 4697 ni ruxsat etilgan o'rnatuvchilar ro'yxati bilan solishtiring.
    - Audit hodisalari har doim alohida ko'rinishi kerak: ular qolgan dalillarga ishonchni o'zgartiradi.
  checklist:
    - "logon turi va autentifikatsiya paketi birga tekshiriladi"
    - "xizmat topilmasida fayl yo'li bor"
    - "1102 va 4719 ajratiladi"
    - "muvaffaqiyatsiz logon bu ro'yxatga tushmaydi"
---

## Muammo

Kechasi soat 01:00 da `ws-101`, keyin yana bir necha host va `fs01` da g'alati faollik bor. Savollar oddiy ko'rinadi: kim kirdi, qayerdan, qaysi usul bilan va kirgandan keyin nima o'rnatdi. Windows bu savollarga javob bera oladi, lekin faqat ikki shart bilan: kerakli audit yoqilgan bo'lsa va hodisa maydonlarini to'g'ri o'qisangiz. "4624 ko'rdim, demak hujumchi kirgan" degan xulosa har soatda yuzlab marta yolg'on chiqadi, chunki muvaffaqiyatli logon Windows'ning eng ko'p uchraydigan hodisalaridan.

## Asosiy g'oya

Windows hodisalari **kanal**larga yoziladi. Kundalik tergovda uchtasi bilan boshlanadi: `Security` (autentifikatsiya va audit), `System` (xizmatlar, drayverlar, tizim holati) va `Application` (dasturlar). Sysmon o'z kanaliga yozadi, u 15-darsning mavzusi. Har hodisada **provider**, **Event ID**, vaqt (UTC), `Computer`, `EventRecordID` va `EventData` ichidagi nomlangan maydonlar bor. Event ID faqat kanal va provider bilan birga ma'noga ega: bir xil raqam boshqa manbada boshqa narsani bildiradi.

```mermaid
flowchart LR
  P["audit policy: qaysi subcategory yoqilgan"] --> S["Security kanali"]
  A["logon, process, xizmat"] --> S
  S --> F["forwarder yoki WEF"]
  F --> M["SIEM"]
```

Boshlash uchun eng ko'p kerak bo'ladigan ID'lar:

| Event ID | Ma'nosi |
|---|---|
| 4624 / 4625 | Logon muvaffaqiyatli / muvaffaqiyatsiz |
| 4634 | Sessiya tugadi |
| 4648 | Ochiq ko'rsatilgan boshqa credential bilan logon urinishi |
| 4672 | Yangi logonga sezgir imtiyozlar berildi |
| 4688 | Yangi process yaratildi |
| 4697 | Tizimga xizmat o'rnatildi |
| 4719 | Audit policy o'zgardi |
| 4720 / 4740 | Foydalanuvchi yaratildi / akkaunt qulflandi |
| 4768 / 4769 / 4771 | Kerberos TGT / service ticket / pre-authentication xatosi |
| 4776 | Credential tekshiruvi (NTLM) |
| 1102 | Security audit logi tozalandi |

Microsoft'ning kuzatiladigan hodisalar ro'yxatida `4719` High, `1102` Medium dan High gacha, ko'pchilik logon hodisalari esa Low deb belgilangan. Low "kerak emas" degani emas: hodisa yakka o'zi signal emas, kontekst bilan ma'no oladi.

### Logon turi

4624 va 4625 dagi `LogonType` eng ko'p noto'g'ri o'qiladigan maydon.

| Tur | Nomi | Odatdagi sabab |
|---|---|---|
| 2 | Interactive | Klaviatura oldida kirish |
| 3 | Network | Tarmoq orqali, masalan ulashilgan papka |
| 4 | Batch | Rejalashtirilgan vazifa |
| 5 | Service | Xizmat ishga tushishi |
| 7 | Unlock | Ekran qulfini ochish |
| 8 | NetworkCleartext | Parol ochiq holda uzatilgan tarmoq logoni |
| 9 | NewCredentials | Tashqi ulanish uchun boshqa credential |
| 10 | RemoteInteractive | Remote Desktop |
| 11 | CachedInteractive | DC bilan aloqasiz, keshlangan credential |

Tur o'zgarsa savol ham o'zgaradi. Xizmat akkauntida tur 5 kutilgan, tur 10 esa darhol tekshiriladi. Oddiy xodim uchun aksincha.

### Subject va Target

4624 da **Subject** logon haqida xabar bergan akkaunt (ko'pincha tizimning o'zi), **New Logon** esa sessiya ochilgan akkaunt. 4688 da ham `Creator Subject` va `Target Subject` alohida. Qoida "kim" deganda qaysi maydonni olishini yozib qo'ymasa, natija kompyuter akkauntlari bilan to'ladi.

## Chuqurroq: kodlar, sessiya, DC va audit policy

### Muvaffaqiyatsiz logon

4625 logon urinishi qilingan kompyuterda yoziladi, ya'ni domen muhitida u ish stansiyasi, server yoki DC bo'lishi mumkin. `Status` umumiy sababni, `SubStatus` aniqroq sababni beradi. Ko'p uchraydiganlari:

| Kod | Sabab |
|---|---|
| `0xC0000064` | Bunday foydalanuvchi yo'q yoki nomda xato |
| `0xC000006A` | Parol noto'g'ri |
| `0xC0000072` | Akkaunt o'chirib qo'yilgan |
| `0xC000015B` | Bu logon turiga huquq berilmagan |
| `0xC0000234` | Akkaunt qulflangan |

SubStatus farqi muhim: mavjud bo'lmagan nomlarga ketma-ket urinish ro'yxat tekshiruviga o'xshaydi, bitta mavjud akkauntda ko'p noto'g'ri parol esa parol topishga yoki eski parol saqlangan dasturga.

### Logon ID bilan bog'lash

Har logon sessiyasiga `Logon ID` beriladi. Shu kompyuterda keyingi hodisalar (4672, 4688, 4634) shu qiymat bilan bog'lanadi. Administrator kirganda 4624 dan keyin 4672 ko'rinishi mumkin, u sessiyaga `SeDebugPrivilege` kabi sezgir imtiyozlar berilganini bildiradi. `Logon ID` faqat o'sha kompyuterda va o'sha yuklanish davrida ma'noli, hostlar orasida bog'lash uchun ishlamaydi.

### Account logon va logon

Domen autentifikatsiyasida ikki xil hodisa ikki xil joyda paydo bo'ladi. Credential'ni tekshirgan DC `4768`, `4769`, `4771` yoki `4776` yozadi. Resurs egasi (ish stansiyasi, file server) esa sessiya ochilganda `4624` yozadi. Faqat DC logini yig'sangiz, serverdagi sessiyalarni ko'rmaysiz; faqat serverlarni yig'sangiz, ticket so'rovlarini.

### Hodisa yaxshi o'qilishi uchun

Event Viewer'dagi tayyor matn odam uchun qulay, tahlil uchun esa XML yaxshiroq: maydon nomlari barqaror, matn esa til va versiyaga qarab o'zgaradi. SIEM'ga yuborishda ham maydonlarni nomi bilan ajratib saqlang (`TargetUserName`, `IpAddress`, `LogonType`) va xom hodisani ham qoldiring. Aks holda parser bitta maydonni yo'qotsa, buni keyin isbotlab bo'lmaydi. Vaqtni UTC da saqlang (10-darsdagi qoida): `TimeCreated` UTC beradi, Event Viewer esa mahalliy vaqtga aylantirib ko'rsatadi, shuning uchun skrinshotdagi soat bilan SIEM dagi soat besh soatga farq qilishi mumkin.

Uchta maydonga alohida ehtiyot bo'ling. `IpAddress` mahalliy logonda bo'sh yoki `127.0.0.1` va `::1` bo'lishi mumkin, bu manba yo'q degani, hujum emas. `$` bilan tugaydigan akkaunt nomi kompyuter akkaunti, u odam emas va juda ko'p logon beradi. `Computer` esa hodisa qayd etilgan host, hujum boshlangan host emas.

### Audit policy

Windows hamma narsani o'z-o'zidan yozmaydi. Advanced audit policy kategoriya va subcategory'larga bo'linadi va har birida Success va Failure alohida yoqiladi:

- Account Logon: Credential Validation, Kerberos Authentication Service, Kerberos Service Ticket Operations.
- Logon/Logoff: Logon, Logoff, Special Logon (4672), Account Lockout.
- Detailed Tracking: Process Creation (4688), Process Termination.
- System: Security System Extension (4697).

4719 esa sozlamadan qat'i nazar yoziladi, shuning uchun policy o'zgarishini kuzatish imkoni doim bor. Amaldagi holatni hostning o'zidan so'raladi:

```bash
auditpol /get /category:*
```

4688 uchun alohida tuzoq bor: `Process Command Line` standart holatda **bo'sh**. Uni "Include command line in process creation events" group policy sozlamasi yoqadi. Yoqsangiz, buyruq satridagi parol va token ham Security logiga tushadi, shuning uchun o'qish huquqini cheklang (9-darsdagi maskalash).

## Misol: tungi harakatni Security logidan o'qish

> **Ta'lim maqsadida.** Logon va xizmat o'rnatilishi hodisalari bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Avval fon, keyin hodisa

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, noise: 1, scenarios: ["lateral-ransomware"] });
const win = day.of("windows").map((e) => soc.logs.parseXml(soc.logs.render(e)));
const logons = win.filter((e) => e.EventID === 4624 || e.EventID === 4625);
const count: Record<string, number> = {};
for (const e of logons) {
  const key = `${e.EventID} tur ${e.data.LogonType} ${e.data.AuthenticationPackageName}`;
  count[key] = (count[key] ?? 0) + 1;
}
console.log(count);
const chain = win.filter((e) => e.computer === "ws-101" && (e.EventID === 4697 || e.data.AuthenticationPackageName === "NTLM"));
soc.table(chain.map((e) => ({
  vaqt: soc.time.local(e.t), id: e.EventID,
  kim: String(e.data.TargetUserName ?? e.data.SubjectUserName),
  tafsilot: String(e.data.IpAddress ?? e.data.ServiceFileName),
})));
```

```text
{
  "4624 tur 3 NTLM": 5,
  "4624 tur 2 Negotiate": 30,
  "4624 tur 3 Kerberos": 91,
  "4625 tur 2 Negotiate": 4
}
 vaqt                | id   | kim       | tafsilot
---------------------+------+-----------+---------------------------
 2026-03-10 01:00:00 | 4624 | a.karimov | 10.20.10.103
 2026-03-10 01:00:06 | 4697 | a.karimov | C:\Windows\Temp\whsvc.exe
```

Birinchi qism fonni ko'rsatadi: logonlarning katta qismi odatiy tur 2 va 3. NTLM bilan tur 3 esa kam, shuning uchun ajralib turadi. Ikkinchi qism `ws-101` dagi ketma-ketlik: `10.20.10.103` manzilidan `a.karimov` akkaunti bilan tarmoq logoni, olti soniyadan keyin `C:\Windows\Temp` ichidagi faylni ishga tushiradigan xizmat o'rnatilgan. Ikki hodisa birga yaxshi signal: xizmat uchun vaqtinchalik papka odatiy joy emas. Lekin tekshirmaguncha bu xulosa emas, farazdir: `10.20.10.103` kimning mashinasi, `a.karimov` o'sha paytda ishlayaptimi, o'zgarish tasdiqlanganmi.

Model real Windows'dan sodda: bu yerda 4624 da `Subject` maydonlari, `Logon ID` va ko'p boshqa maydonlar yo'q. Real XML'da ularning hammasi bor va sessiyani bog'lash uchun kerak bo'ladi.

### Audit yoqilmagan bo'lsa nima yo'qoladi

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, noise: 0, scenarios: ["lateral-ransomware"] });
const all = day.of("windows");
const bad = all.filter((e) => day.malicious(e));
for (const [label, off] of [["hammasi yoqilgan", []], ["Security System Extension o'chiq", [4697]], ["Logon o'chiq", [4624, 4625]]] as const) {
  const seen = all.filter((e) => !(off as readonly number[]).includes(e.data.EventID as number));
  const s = day.score(seen.filter((e) => day.malicious(e)), bad);
  console.log(`${label}: ${seen.filter((e) => day.malicious(e)).length}/${bad.length} iz ko'rinadi, recall ${s.recall}`);
}
```

```text
hammasi yoqilgan: 10/10 iz ko'rinadi, recall 1
Security System Extension o'chiq: 5/10 iz ko'rinadi, recall 0.5
Logon o'chiq: 5/10 iz ko'rinadi, recall 0.5
```

Bu model: policy o'chiqligi shunchaki hodisalarni olib tashlash bilan ko'rsatilgan. Xulosa real tizimda ham o'rinli: subcategory yoqilmagan bo'lsa, hodisa yaratilmaydi va uni keyin tiklab bo'lmaydi. Shuning uchun qamrovni hodisadan oldin tekshiring: har muhim host guruhi uchun `auditpol` natijasini saqlang va SIEM'da kutilgan Event ID umuman kelmayotgan hostlarni ro'yxatga oling.

### Mashq: topilmalarni ajratish

```soc run
function review(xmls: string[]): string[] {
  const out: string[] = [];
  for (const x of xmls) {
    const e = soc.logs.parseXml(x);
    // TODO: faqat NTLM tarmoq logoni, xizmat o'rnatilishi va audit o'zgarishini ajrating
    if (e.EventID === 4624) out.push("ntlm:" + e.computer + ":" + e.data.TargetUserName + ":" + e.data.IpAddress);
  }
  return out;
}

const day = soc.day({ date: "2026-03-10", seed: 7, noise: 1, scenarios: ["lateral-ransomware"] });
const xmls = day.of("windows").map((e) => soc.logs.render(e));
console.log(review(xmls));
```

```soc test
const ev = (id: number, data: Record<string, unknown>) =>
  soc.logs.render({ id: "t1", ...soc.make.win(soc.time.parse("2026-03-10T09:00:00Z"), "srv1", id, data, "u1") });
const net = (pkg: string, type: number) => ev(4624, { TargetUserName: "u1", LogonType: type, IpAddress: "10.0.0.9", AuthenticationPackageName: pkg });
check("ssenariyda beshta NTLM logoni va beshta xizmat", () => { const r = review(xmls); return r.filter((x) => x.startsWith("ntlm:")).length === 5 && r.filter((x) => x.startsWith("service:")).length === 5; });
check("NTLM tarmoq logoni topiladi", () => review([net("NTLM", 3)]).join() === "ntlm:srv1:u1:10.0.0.9");
check("Kerberos tarmoq logoni kirmaydi", () => review([net("Kerberos", 3)]).length === 0);
check("interaktiv NTLM kirmaydi", () => review([net("NTLM", 2)]).length === 0);
check("log tozalanishi va policy o'zgarishi", () => review([ev(1102, {}), ev(4719, {})]).join() === "audit:srv1:1102,audit:srv1:4719");
check("muvaffaqiyatsiz logon kirmaydi", () => review([ev(4625, { TargetUserName: "u1", LogonType: 3, AuthenticationPackageName: "NTLM" })]).length === 0);
```

### Real tergovda qanday so'raladi

Hostning o'zida tez tekshiruv uchun PowerShell'ning `Get-WinEvent` cmdlet'i filtr jadvali bilan ishlatiladi. Butun logni o'qib keyin saralashdan ko'ra, filtrni manbaga bering:

```text
Get-WinEvent -FilterHashtable @{ LogName='Security'; Id=4625; StartTime=(Get-Date).AddHours(-24) }
```

Bir host bilan cheklanmang: yuqoridagi zanjir beshta hostda takrorlangan, buni faqat markazlashtirilgan qidiruv ko'rsatadi. Hisobotga har topilmada host, Event ID, vaqt (UTC), akkaunt, manzil va `EventRecordID` ni yozing, shunda boshqa tahlilchi aynan o'sha yozuvni topadi.

### Soxta signal qayerdan keladi

IP manzil bilan ulanish, eski qurilma va ba'zi zaxira dasturlari ham NTLM tur 3 beradi. Dastur yangilanishi va boshqaruv vositalari qonuniy xizmat o'rnatadi. Eski parol saqlangan vazifa esa 4625 oqimini hosil qiladi. Ajratish uchun baseline kerak: shu akkaunt odatda qaysi hostga, qaysi tur va paket bilan kiradi (29-darsda).

### Muammodagi savollarga javob

Endi boshidagi to'rt savolga qaytamiz. Kim: `a.karimov` akkaunti (odamning o'zi ekanini log isbotlamaydi). Qayerdan: `10.20.10.103`. Qaysi usul: tarmoq logoni, NTLM bilan. Nima o'rnatdi: `WinHelpSvc` xizmati, fayli vaqtinchalik papkada. Fayl ichida nima borligi va xizmat ishga tushganmi, bu yozuvlarda yo'q, buni process va endpoint telemetriyasidan qidirasiz.

## Qachon qo'llamaslik kerak

**Har subcategory'ni hamma joyda yoqish.** DC da ba'zi subcategory juda katta hajm beradi. Qaysi savolga javob kerakligidan boshlang va hajmni o'lchang (18 va 21-darslardagi narx muammosi).

**Bitta Event ID bo'yicha alert.** Har 4624 yoki har 4688 uchun alert shovqindan boshqa narsa bermaydi.

**Event ID'ni kanalsiz qidirish.** Raqam providerga bog'liq.

**Mahalliy logga tayanish.** Log hajmi cheklangan, eski yozuvlar ustidan yoziladi va yetarli huquqli tomon uni tozalashi mumkin. Hodisalarni markazga yuboring.

**Buyruq satrini yoqib, kirishni ochiq qoldirish.** Maxfiy qiymatlar logga tushadi, shuning uchun kim o'qiy olishini va saqlash muddatini belgilang.

## Amalda nima qilish kerak

- Host guruhlari bo'yicha audit policy'ni yozma belgilang va `auditpol` natijasini muntazam solishtiring.
- Kamida: Logon (Success va Failure), Account Logon subcategory'lari DC da, Process Creation va buyruq satri, Security System Extension.
- `1102` va `4719` ni alohida yuqori ustuvor oqimga chiqaring.
- Tergovda `LogonType`, autentifikatsiya paketi va manbani birga o'qing, `Subject` bilan `New Logon` ni ajrating.
- Kutilgan Event ID kelmay qolgan hostlar uchun jim manba ogohlantirishi qo'ying.

## Xulosa

- Windows hodisasi kanal, provider va Event ID bilan birga ma'noga ega.
- Logon turi savolni belgilaydi: 2, 3, 5 va 10 butunlay boshqa hikoya.
- DC account logon'ni, resurs hosti sessiyani yozadi.
- Audit yoqilmagan joyda hodisa yo'q, keyin tiklab ham bo'lmaydi.
- 4688 buyruq satrisiz keladi, alohida sozlamasiz.
- Keyingi dars Sysmon: process darajasidagi boyroq telemetriya.
