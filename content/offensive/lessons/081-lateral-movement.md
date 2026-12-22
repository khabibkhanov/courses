---
n: 81
slug: lateral-movement
title: "Lateral movement: tushuncha, protokollar va izlar"
summary: "ATT&CK TA0008 va T1021 Remote Services: RDP, SMB, WinRM va SSH orqali siljish qanday ko'rinadi, `4624` logon type'lari, `4625`, `4648`, `4672` va ularni bog'lash, segmentatsiya, tiering va MFA bilan cheklash. Laboratoriyada odatdagi kirish bazasi va yangi manba-host juftligini topadigan qoida."
duration: 50
sources:
  - id: attack-ta0008
    note: "Lateral Movement taktikasi ta'rifi va texnikalari ro'yxati"
  - id: attack-t1021
    note: "Remote Services: Valid Accounts bilan masofaviy xizmatga kirish, sub-texnikalar va mitigation'lar"
  - id: ms-event-4624
    note: "4624 hodisasi kirilgan kompyuterda yoziladi; logon type jadvali va IpAddress, WorkstationName, AuthenticationPackageName maydonlari"
  - id: ms-event-4625
    note: "Muvaffaqiyatsiz logon hodisasi"
  - id: ms-event-4672
    note: "4672 hodisasi: maydonlari va qachon yoziladi"
  - id: ms-event-4648
    note: "4648 hodisasi: maydonlari va qachon yoziladi"
quiz:
  - q: "`4624` hodisasi qaysi kompyuterda yoziladi?"
    options:
      - "Har doim faqat domain controller'da"
      - "Kirgan foydalanuvchi o'tirgan manba kompyuterda"
      - "Kirilgan, ya'ni sessiya yaratilgan kompyuterda"
      - "Firewall'da"
    answer: 2
    explain: "Microsoft hujjati bo'yicha hodisa kirilgan kompyuterda, sessiya yaratilgan joyda hosil bo'ladi. Shuning uchun siljishni ko'rish uchun DC logi yetmaydi: serverlar va ish stansiyalaridan ham yig'ish kerak."
  - q: "`4624` da `LogonType` 10 nimani bildiradi?"
    options:
      - "Tarmoq orqali umumiy papka (SMB share) resursiga ulanish"
      - "RDP yoki Terminal Services orqali interaktiv kirish"
      - "Service Control Manager servisni ishga tushirgani"
      - "Foydalanuvchi qulflangan ekranni parol bilan ochgani"
    answer: 1
    explain: "Type 10 RemoteInteractive. Type 3 tarmoq logon'i, type 5 servis, type 7 unlock. Har turning odatdagi manbasi boshqacha, shu sababli qoida turni ham hisobga oladi."
  - q: "SOC `4624` type 3 ni `b.aliyev` uchun `ws-102` dan `fs01` ga ko'rdi. Bu hujummi?"
    options:
      - "Ha: type 3 tarmoq logon'i har doim lateral movement belgisi hisoblanadi"
      - "Yo'q: muvaffaqiyatli logon to'g'ri parolni bildiradi, demak muammo yo'q"
      - "Yo'q: hujum bo'lganida `4624` o'rniga xato parol haqidagi hodisa yozilar edi"
      - "O'zi yetmaydi: bu juftlik, vaqt va akkaunt rolini odatdagi holat bilan solishtirish kerak"
    answer: 3
    explain: "Lateral movement ko'pincha haqiqiy akkaunt va oddiy protokol bilan bajariladi. Farq kontekstda: yangi manba, yangi nishon, g'ayrioddiy vaqt yoki yuqori huquqli akkaunt."
  - q: "`4648` hodisasi qachon foydali va nimaga ehtiyot bo'lish kerak?"
    options:
      - "Aniq credential bilan kirishda; `runas` va vazifalarda ham odatiy"
      - "Hujumchi o'g'irlangan hash ishlatganda chiqadi, oddiy ishda uchramaydi"
      - "Akkaunt paroli o'zgartirilganda chiqadi, ko'p parol tiklashdan ehtiyot bo'lish kerak"
      - "Linux host domenga SSH bilan ulanganda chiqadi, Windows manbalarida esa yozilmaydi"
    answer: 0
    explain: "Microsoft bu hodisani oddiy ishda ham muntazam uchraydigan deb aytadi. Yakka alert shovqin beradi, boshqa hodisalar bilan bog'lanadi."
  - q: "Siljish doirasini eng ko'p qisqartiradigan chora qaysi?"
    options:
      - "Barcha hostlardagi loglarni markazlashtirib, saqlash muddatini uzaytirish"
      - "Tarmoq segmentatsiyasini joriy qilish va admin kirishlarini tier bo'yicha qat'iy ajratish"
      - "Barcha ish stansiyalarida antivirus bazasini tez-tez va avtomatik yangilash"
      - "Barcha foydalanuvchilarga parolni har hafta majburiy almashtirishni joriy qilish"
    answer: 1
    explain: "Segmentatsiya qaysi host qaysiga ulana olishini, tiering esa qaysi huquqli akkaunt qayerda paydo bo'lishini cheklaydi. Log siljishni ko'rsatadi, lekin to'xtatmaydi."
  - q: "Pentest'da test akkaunti bilan ikkinchi serverga SSH kirish kerak. RoE faqat birinchi serverni nomlaydi. Nima qilinadi?"
    options:
      - "Yozma scope'ga qo'shilguncha kirmaysiz, yo'lni konfiguratsiya dalili bilan yozasiz"
      - "Kirasiz, chunki berilgan test akkaunti shu serverga ham ruxsatga ega"
      - "Kirishni ish vaqtidan tashqariga qoldirib, tunda ehtiyotkorlik bilan bajarasiz"
      - "Kirib tekshirasiz, keyin ikkinchi serverdagi SSH loglarini o'chirasiz"
    answer: 0
    explain: "Akkaunt ruxsati nishon ruxsati emas. Log o'chirish taqiqlangan va mumkin bo'lgan yo'lni konfiguratsiyadan ko'rsatish yetarli dalil bo'ladi."
task:
  title: "Yangi manba-nishon juftligini topish"
  prompt: |
    `newPaths(baseline, events)` funksiyasini yozing. Har yozuv: `user`, `src` (manba kompyuter), `dst` (nishon), `logonType`. Faqat tarmoq (3) va RemoteInteractive (10) logon'lari hisoblanadi. Mashina akkauntlari (`$` bilan tugaydigan) tashlab yuboriladi. `user src dst` uchligi bazada yo'q bo'lsa, natijaga `"user src>dst"` qatorini qo'shing. Takrorlar bir marta, tartib hodisalar tartibida.
  lang: ts
  starter: |
    type Logon = { user: string; src: string; dst: string; logonType: number };

    function newPaths(baseline: Logon[], events: Logon[]): string[] {
      // TODO: tur va mashina akkauntini filtrlang, bazaga solishtiring
      return events.map((e) => `${e.user} ${e.src}>${e.dst}`);
    }

    const base: Logon[] = [{ user: "b.aliyev", src: "ws-102", dst: "fs01", logonType: 3 }];
    console.log(newPaths(base, [{ user: "b.aliyev", src: "ws-102", dst: "fs01", logonType: 3 }]));
  solution: |
    type Logon = { user: string; src: string; dst: string; logonType: number };

    function newPaths(baseline: Logon[], events: Logon[]): string[] {
      const key = (e: Logon) => `${e.user} ${e.src}>${e.dst}`;
      const remote = (e: Logon) => (e.logonType === 3 || e.logonType === 10) && !e.user.endsWith("$");
      const known = new Set(baseline.filter(remote).map(key));
      return [...new Set(events.filter(remote).map(key).filter((k) => !known.has(k)))];
    }

    const base: Logon[] = [{ user: "b.aliyev", src: "ws-102", dst: "fs01", logonType: 3 }];
    console.log(newPaths(base, [{ user: "b.aliyev", src: "ws-102", dst: "fs01", logonType: 3 }]));
  solutionNotes: |
    - Kalit uch qismdan iborat: bir xil akkauntning yangi nishoni ham, yangi manbasi ham yangi yo'l.
    - Interaktiv (2) va servis (5) logon'lari tarmoq bo'ylab siljishni ko'rsatmaydi.
    - Mashina akkauntlari juda ko'p hodisa beradi; alohida qoida bilan kuzatiladi.
    - "Yangi" degani "zararli" degani emas: bu tekshiriladigan signal.
  checklist:
    - "faqat 3 va 10 tur hisoblanadi"
    - "mashina akkauntlari tashlanadi"
    - "bazadagi juftlik chiqmaydi"
    - "takrorlar bir marta"
---

## Muammo

Avtopark SOC'iga savol beriladi: "Buxgalter kompyuteri egallansa, hujumchi domain controller'ga yetib borguncha buni ko'ramizmi?" Javob ko'pincha "firewall loglari bor" bo'ladi. Ichki tarmoqdagi ko'p harakat esa perimetr firewall'idan o'tmaydi: ish stansiyasi fayl serveriga ulanadi, administrator serverga Remote Desktop ochadi. Bu oddiy ish ham, hujum ham bir xil protokol va ko'pincha bir xil, haqiqiy akkaunt bilan bajariladi.

Pentest tomonida xato boshqa: kirish olgan tester "keyingi hostni ham tekshirib ko'ray" deb scope'da yo'q serverga ulanadi. Yoki siljishni hisobotga "admin bo'ldik" deb yozadi, qaysi yo'l orqali va qaysi nazorat buni to'xtatishi kerakligini ko'rsatmaydi.

Bu darsda siljish tushunchasi, protokollar va himoyachi izlari ko'riladi. Siljishni amalga oshirish qadamlari kursda yo'q.

## Asosiy g'oya

### Ta'rif

ATT&CK `TA0008` Lateral Movement - raqib muhitdagi masofaviy tizimlarga kirib, ularni boshqarishga urinishi. Maqsadga yetish odatda tarmoqni o'rganish va bir nechta tizim hamda akkaunt orqali o'tishni talab qiladi. ATT&CK ta'kidlaydiki, buning uchun raqib o'z vositasini o'rnatishi ham, haqiqiy hisob ma'lumoti bilan mahalliy vositalardan foydalanishi ham mumkin; ikkinchisi kamroq ko'zga tashlanadi.

Asosiy texnikalar:

| ATT&CK | Mazmuni | Himoya savoli |
|---|---|---|
| `T1021` Remote Services | haqiqiy akkaunt bilan masofaviy xizmatga kirish | kim qayerga kira oladi |
| `T1550` Use Alternate Authentication Material | parol o'rniga token, hash yoki ticket ishlatish (54-64-darslardagi obyektlar) | bunday material qayerda paydo bo'ladi |
| `T1210` Exploitation of Remote Services | ichki xizmatdagi zaiflik orqali kirish | ichki patch holati |
| `T1570` Lateral Tool Transfer | fayllarni hostlar orasida ko'chirish | kutilmagan uzatish ko'rinadimi |

`T1021` ning sub-texnikalari: `.001` Remote Desktop Protocol, `.002` SMB/Windows Admin Shares, `.003` DCOM, `.004` SSH, `.005` VNC, `.006` Windows Remote Management, `.007` Cloud Services, `.008` Direct Cloud VM Connections.

### Uch narsa kerak

Siljish uchun hujumchiga bir vaqtda uch narsa kerak: tarmoq yo'li (port ochiq), ishlaydigan hisob ma'lumoti yoki zaiflik, va nishonda shu akkauntga berilgan huquq. Himoya uchtasining har birini alohida uzishi mumkin. Hisobot har yo'l uchun uchalasini yozadi: shunda mijoz eng arzon uzish nuqtasini tanlaydi.

## Chuqurroq: protokollar, logon type va bog'lash

### Protokollar va odatiy izlar

| Protokol | Odatiy port | Nishondagi asosiy iz |
|---|---|---|
| RDP | TCP 3389 | `4624` `LogonType` 10 |
| SMB | TCP 445 | `4624` `LogonType` 3, share'ga kirish yozuvlari |
| WinRM | TCP 5985 va 5986 | `4624` `LogonType` 3, masofaviy jarayon |
| SSH | TCP 22 | Linux autentifikatsiya logi (`Accepted`, `Failed`) |
| Cloud console va API | TCP 443 | CloudTrail hodisalari (71-dars) |

Portlar standart sozlama bo'yicha; mijoz ularni o'zgartirgan bo'lishi mumkin, shu sababli qoida port bilan emas, hodisa bilan yoziladi.

### `4624` va logon type

Microsoft hujjati bo'yicha `4624` kirilgan kompyuterda yoziladi. Demak domain controller logi bilan cheklangan SOC ish stansiyasi va serverlar orasidagi harakatning katta qismini ko'rmaydi. Muhim turlar:

| `LogonType` | Nomi | Ma'nosi |
|---|---|---|
| 2 | Interactive | kompyuterning o'zida kirish |
| 3 | Network | tarmoq orqali kirish |
| 4 | Batch | vazifa tomonidan |
| 5 | Service | servis ishga tushishi |
| 7 | Unlock | ekran qulfini ochish |
| 9 | NewCredentials | joriy sessiya, chiquvchi ulanishlar uchun boshqa hisob |
| 10 | RemoteInteractive | Terminal Services yoki Remote Desktop |

Tahlil uchun maydonlar: `TargetUserName` (kim nomiga), `IpAddress` va `WorkstationName` (qayerdan), `AuthenticationPackageName` (Kerberos, NTLM yoki Negotiate), `LogonType`. Domen muhitida odatda Kerberos kutilsa, `NTLM` paydo bo'lishi ham tekshirishga sabab (57-dars).

### Boshqa hodisalar va bog'lash

- `4625` muvaffaqiyatsiz logon. Bir manbadan ko'p hostga ketma-ket xato - tarqalish urinishi belgisi bo'lishi mumkin.
- `4648` aniq hisob ma'lumoti bilan kirishga urinish. `runas` va rejalashtirilgan vazifalarda ham muntazam chiqadi.
- `4672` yangi logon'ga maxsus imtiyozlar berildi. Yuqori huquqli sessiyani belgilaydi.

Yakka hodisa kamdan-kam hal qiladi. Kuchli signal zanjir: yangi manbadan `4624` type 3, ketidan shu hostda `4672`, keyin yangi servis yoki vazifa yaratilishi (82-dars). Bog'lashda vaqt, akkaunt, logon sessiyasi identifikatori va host ishlatiladi. Shu sababli barcha hostlarda soat sinxron bo'lishi shart.

```mermaid
flowchart LR
  A["ws-102: oddiy foydalanuvchi"] -->|"SMB, 4624 type 3"| B["fs01: fayl serveri"]
  B -->|"yuqori huquqli sessiya qolgan bo'lsa"| C["dc01 (Domain Controller)"]
```

Diagrammadagi ikkinchi strelka tushuncha: serverda imtiyozli akkaunt sessiyasi qoldirilsa, server egallanishi domen xavfiga aylanadi. 62-darsdagi tiering aynan shuni uzadi.

### Siljishni cheklash

ATT&CK `T1021` uchun mitigation'lar: Audit, keraksiz funksiyani o'chirish, tarmoq orqali resursga kirishni cheklash, ko'p faktorli autentifikatsiya, parol siyosati va foydalanuvchi akkaunti boshqaruvi. Amalga tarjimasi:

- ish stansiyalari bir-biriga SMB va RDP bilan ulanmasin (host firewall);
- administrator kirishi faqat alohida boshqaruv hostidan, alohida akkaunt bilan;
- mahalliy administrator paroli har hostda boshqacha bo'lsin;
- kerak bo'lmagan hostda WinRM va RDP o'chirilsin;
- Linux'da SSH faqat kalit va bastion orqali.

Har chora yo'lning bir bo'g'inini uzadi, shuning uchun ularni birga qo'llash kerak.

### Yo'l matritsasi

Siljishni cheklashning amaliy boshlanishi - zonalar orasida nima nimaga ulanishi kerakligini yozish. Avtopark uchun namunaviy matritsa:

| Manba | Nishon | Ruxsat | Sabab |
|---|---|---|---|
| Ofis ish stansiyasi | fayl serveri | SMB | hujjatlar |
| Ofis ish stansiyasi | boshqa ish stansiyasi | yo'q | ish ehtiyoji yo'q |
| Boshqaruv hosti | serverlar | RDP, SSH | administratsiya |
| DMZ web server | domen kontrolleri | yo'q | web ilova domenga bog'lanmaydi |
| Server segmenti | ma'lumotlar bazasi | faqat baza porti | ilova ishlashi |

Matritsa firewall qoidalari bilan solishtiriladi: hujjatda "yo'q" deyilgan yo'l amalda ochiq bo'lsa, bu o'zi topilma. Matritsada bor, lekin hech qachon ishlatilmaydigan yo'l esa yopishga nomzod.

### NTLM va Kerberos farqi tahlilda

Domen ichida xizmatga nomi bilan murojaat qilinganda odatda Kerberos ishlatiladi. IP manzil bilan murojaat, eski dastur yoki sozlash xatosi NTLM'ga olib kelishi mumkin. Shuning uchun `AuthenticationPackageName` da `NTLM` ko'rinishi hukm emas: avval bu host uchun odatiymi, tekshiriladi. NTLM'ni kamaytirish rejasi avval auditdan boshlanadi: kim va qayerda ishlatayotganini bilmasdan o'chirish xizmatlarni to'xtatadi (57-dars).

### Alertni ko'rib chiqish tartibi

Yangi yo'l signali kelganda analitik tartib bilan savol beradi:

1. Akkaunt kimniki va u bu nishonga ish bo'yicha kirishi kerakmi?
2. Manba kompyuter o'sha odamnikimi, undan oldin u yerda nima bo'lgan?
3. Shu vaqt atrofida shu manbadan muvaffaqiyatsiz urinishlar bormi?
4. Nishonda keyin nima o'zgardi: yangi servis, vazifa, guruh a'zosi?
5. Kelishilgan o'zgarish yoki pentest oynasiga mos keladimi?

Javoblar yozib qo'yiladi. Zararsiz deb topilgan holat bazaga sababi bilan qo'shiladi, "shovqin" deb sababsiz bostirilmaydi.

### Siljish bo'lmasdan tasdiqlash

Engagement'da ko'p hollarda siljishni bajarmasdan ham topilmani isbotlash mumkin: konfiguratsiyada "guruh shu hostda lokal administrator" yoki "bu host ulana oladi" ko'rinsa, bu dalil (59-darsdagi graf). Haqiqiy kirish faqat ruxsat etilgan hostlar orasida, test akkaunti bilan va kelishilgan vaqtda bajariladi.

## Misol: odatdagi kirishlar va yangi yo'l

> **Ta'lim maqsadida.** Domen logon sinovi va SSH emulyatsiyasi faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Avval odatdagi ish kunini yozamiz, keyin test akkaunti bilan kelishilgan ikki kirishni qo'shamiz. `lab.ad.logon` real ulanish qilmaydi, faqat `4624` hodisasini yozadi:

```pt run
const lab = pt.lab({ engagement: { scope: { include: ["*.avtopark.test", "avtopark.test", "10.20.0.0/16", "ad:corp.avtopark.test"] }, allow: ["ad"] } });
const net = (user: string, computer: string, from: string) => lab.ad.logon({ user, computer, from, type: 3 });
net("b.aliyev", "fs01", "ws-102");
net("m.ergasheva", "fs01", "ws-101");
const known = new Set(lab.eng.telemetry.map((e: any) => `${e.data.TargetUserName} ${e.data.WorkstationName}>${e.host}`));
const start = lab.eng.telemetry.length;
lab.eng.advance(60);
net("b.aliyev", "fs01", "ws-102");
net("a.karimov", "fs01", "ws-102");
net("a.karimov", "ws-103", "ws-102");
for (const e of lab.eng.telemetry.slice(start)) {
  const key = `${e.data.TargetUserName} ${e.data.WorkstationName}>${e.host}`;
  console.log(e.data.eventId, e.data.LogonType, `${e.data.TargetUserName} ${e.data.WorkstationName} -> ${e.host.split(".")[0]}`, known.has(key) ? "odatiy" : "YANGI");
}
```

```text
4624 3 b.aliyev WS-102 -> fs01 odatiy
4624 3 a.karimov WS-102 -> fs01 YANGI
4624 3 a.karimov WS-102 -> ws-103 YANGI
```

`a.karimov` odatda ishlamaydigan `ws-102` dan ikki hostga ulandi. Bu hujum isboti emas: administrator yordam berayotgan bo'lishi mumkin. Lekin SOC buni ko'rib, egasidan so'rashi kerak. Real tizimda "odatiy" ro'yxati haftalar davomida yig'iladi va yangilanib turadi.

Linux tomonida SSH emulyatsiyasi `auth` manbasiga tushadi:

```pt run
const lab = pt.lab({ engagement: { scope: { include: ["*.avtopark.test", "avtopark.test", "10.20.0.0/16"] }, allow: ["emulation"] } });
const plan = lab.purple.plan(["T1021.004"]);
lab.purple.emulate(plan);
for (const e of lab.eng.telemetry) console.log(e.source, e.kind, e.host, e.src, e.data.user, e.data.result);
pt.detect.printAlerts(pt.detect.run(plan.rules, lab.eng.telemetry));
```

```text
auth sshd app01.srv.avtopark.test 203.0.113.250 pt-test Accepted password
 vaqt             | daraja | qoida                                       | guruh | soni | attack
------------------+--------+---------------------------------------------+-------+------+-----------------
 2026-03-02 09:05 | medium | SSH: tashqi manzildan muvaffaqiyatli kirish |       | 1    | T1021.004,T1078
```

Qoida tashqi manzildan muvaffaqiyatli SSH kirishni ushladi. Ichki hostdan ichki hostga siljishda bu qoida jim turadi: unga yangi juftlik qoidasi kerak. Bu qoidaning chegarasini hisobotda yozing.

### Mashq: yangi yo'llarni topish

Bazadagi odatiy kirishlar va yangi hodisalarni solishtiring.

```pt run
type Logon = { user: string; src: string; dst: string; logonType: number };

function newPaths(baseline: Logon[], events: Logon[]): string[] {
  // TODO: tur va mashina akkauntini filtrlang, bazaga solishtiring
  return events.map((e) => `${e.user} ${e.src}>${e.dst}`);
}

const base: Logon[] = [{ user: "b.aliyev", src: "ws-102", dst: "fs01", logonType: 3 }];
console.log(newPaths(base, [{ user: "b.aliyev", src: "ws-102", dst: "fs01", logonType: 3 }]));
```

```pt test
const b: Logon[] = [{ user: "b.aliyev", src: "ws-102", dst: "fs01", logonType: 3 }, { user: "a.karimov", src: "ws-103", dst: "dc01", logonType: 10 }];
const L = (user: string, src: string, dst: string, logonType = 3): Logon => ({ user, src, dst, logonType });
check("odatiy juftlik chiqmaydi", () => newPaths(b, [L("b.aliyev", "ws-102", "fs01")]).length === 0);
check("yangi nishon chiqadi", () => newPaths(b, [L("b.aliyev", "ws-102", "dc01")]).join() === "b.aliyev ws-102>dc01");
check("RDP (10) ham hisoblanadi", () => newPaths(b, [L("a.karimov", "ws-101", "dc01", 10)]).length === 1);
check("servis va interaktiv hisoblanmaydi", () => newPaths(b, [L("svc_sql", "fs01", "fs01", 5), L("b.aliyev", "ws-103", "ws-103", 2)]).length === 0);
check("mashina akkaunti tashlanadi", () => newPaths(b, [L("WS-103$", "ws-103", "fs01")]).length === 0);
check("takror bir marta", () => newPaths(b, [L("d.rahimov", "ws-101", "fs01"), L("d.rahimov", "ws-101", "fs01")]).length === 1);
```

## Qachon qo'llamaslik kerak

**Scope ro'yxatida bo'lmagan hostga.** Bir hostga kirishga ruxsat qo'shni hostga ruxsat emas. Uchinchi tomon boshqaradigan server bo'lsa, egasining alohida ruxsati kerak.

**Kritik va mo'rt tizimlarga.** Sanoat qurilmasi, eski dispetcherlik serveri yoki GPS qabul qiluvchi xizmatga oddiy ulanish ham muammo tug'dirishi mumkin.

**Imtiyozli akkauntni past tier hostga olib kirish.** "Sinov uchun Domain Admin bilan ish stansiyasiga kirib ko'ray" degan harakat o'zi yangi xavf yaratadi: hisob ma'lumoti o'sha hostda paydo bo'ladi.

**Noto'g'ri xulosalar.** "Siljib bo'lmadi, demak xavfsiz" - siz sinagan yo'llar va oynagina haqida xulosa. "Har type 3 shubhali" - fayl ulanishlari ham type 3, qoida shovqinga ko'miladi.

**Alternativa.** Konfiguratsiya tahlili va segmentatsiya matritsasi ko'pincha jonli kirishdan arzonroq va xavfsizroq: qaysi zona qaysi portga ulana olishi firewall qoidalaridan o'qiladi.

## Himoyachi nuqtai nazaridan

Aniqlash uchun minimal to'plam: server va ish stansiyalaridan `4624`, `4625`, `4648`, `4672` (audit siyosati yoqilganini tekshiring), Linux autentifikatsiya logi, cloud audit logi. Qoidalar:

- akkaunt, manba, nishon uchligi 30 kunlik bazada yo'q;
- oddiy foydalanuvchi akkaunti bir soatda bir nechta hostga type 3 yoki 10;
- imtiyozli akkauntning boshqaruv hostidan boshqa joydan kirishi;
- ish stansiyasidan ish stansiyasiga RDP yoki SMB.

Har qoidaga javob tartibi kerak: kim so'raydi, qancha vaqtda, qaysi holatda akkaunt bloklanadi. Hisobotda mijozga har topilgan yo'l uchun uzish nuqtasi, egasi va sinov natijasi beriladi.

### Qamrovni o'lchash

Mijozga "siljishni ko'ramiz" degan da'voni raqamga aylantiring: nechta server va ish stansiyasidan logon hodisalari markazga keladi, qancha vaqt saqlanadi, yangi yo'l signali necha daqiqada analitikka yetadi. Yig'ilmayotgan hostlar ro'yxati alohida yoziladi, chunki qoida qanchalik yaxshi bo'lmasin, u yerda ishlamaydi.

## Xulosa

- Lateral movement ko'pincha oddiy protokol va haqiqiy akkaunt bilan bajariladi, farq kontekstda.
- `4624` nishonda yoziladi; DC logi yetmaydi.
- `LogonType`, manba va akkauntni bazaga solishtirish yakka hodisadan kuchliroq.
- Tarmoq yo'li, hisob va huquqdan birini uzish siljishni to'xtatadi; segmentatsiya va tiering asosiy vosita.
- Keyingi dars kirishni saqlab qolish (persistence) turlari va ularni topishni ko'radi.
