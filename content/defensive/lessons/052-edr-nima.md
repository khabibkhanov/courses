---
n: 52
slug: edr-nima
title: "EDR nima: telemetriya, aniqlash, javob va cheklovlar"
summary: "Antivirus, EDR va XDR farqi, endpoint agenti qanday ma'lumot yig'adi va nima qila oladi. Qamrov aktivlar ro'yxatiga qarab o'lchanadi: agent yo'q, jim, o'chirilgan, eski yoki faqat kuzatuv rejimidagi hostlar. Modelda 42 ta aktivdan qaysilari ko'r ekanini va bu web shell tergoviga qanday ta'sir qilishini ko'rasiz."
duration: 45
sources:
  - id: nist-gloss-edr
    note: "Glossariy yozuvi: EDR qisqartmasi; sahifada alohida ta'rif matni ko'rsatilmagan"
  - id: sysmon
    note: "Endpoint telemetriyasi namunasi: hodisa turlari, ProcessGuid, himoyalangan process sifatida ishlashi, hodisalarni o'zi tahlil qilmasligi"
  - id: mitre-attack-evals
    note: "ATT&CK Evaluations natijalari mahsulot reytingi emasligi va g'olib e'lon qilinmasligi"
  - id: cis-controls
    note: "CIS Control 1 (aktivlar inventari), 8 (audit log), 10 (zararli dasturdan himoya)"
quiz:
  - q: "Konsol \"agentlar o'rnatilgan: 93%\" deb ko'rsatadi. Bu son qamrov haqida nimani isbotlamaydi?"
    options:
      - "Shu agentlar ishlayotgani va yangiligini: jim, o'chirilgan yoki eskisi ham sanaladi"
      - "Maxrajdagi ayrim hostlarga agent o'rnatilmaganini, ya'ni qolgan 7% borligini"
      - "Maxrajdagi hostlarning ko'pchiligida agent bir paytlar o'rnatib chiqilganini"
      - "Agenti o'rnatilgan hostlar soni maxrajdagi hostlar sonidan oshib ketmaganini"
    answer: 0
    explain: "O'rnatilganlik eng yumshoq o'lchov. Modelda installed 0.929, sog'lom ulush esa 0.81. Qolgan uch narsa esa aynan shu sondan kelib chiqadi, ya'ni u ularni ko'rsatadi."
  - q: "Qamrov foizini hisoblashda maxraj nima bo'lishi kerak?"
    options:
      - "EDR konsolida ro'yxatdan o'tgan agentlar soni, chunki holatni faqat o'shalar beradi"
      - "Oxirgi sutkada log yuborgan hostlar soni, chunki faqat tirik hostlar himoyaga muhtoj"
      - "Aktivlar ro'yxati (CMDB): agentsiz host konsolda umuman ko'rinmaydi"
      - "Shu oyda kamida bitta alert bergan hostlar soni, chunki xavf aynan o'shalarda"
    answer: 2
    explain: "Konsol faqat o'zi biladigan agentlarni sanaydi, shuning uchun agentsiz server maxrajga tushmaydi va foiz o'z-o'zidan yuqori chiqadi. Alert bergan hostlar esa qamrov emas, natija."
  - q: "`app01` agenti sog'lom, lekin `detect` rejimida. Bu nimani anglatadi?"
    options:
      - "Host amalda himoyasiz: detect rejimida telemetriya yozilmaydi va alert ham chiqmaydi"
      - "Alert bor, lekin agent harakatni o'zi to'xtatmaydi: javob odamga qoladi"
      - "Agent versiyasi eskirgan, shuning uchun yangilanmaguncha faqat aniqlash ishlab turadi"
      - "Agent bloklaydi, ammo har blokni tahlilchi konsolda tasdiqlagandan keyingina bajaradi"
    answer: 1
    explain: "Detect rejimida ko'rish saqlanadi, avtomatik bloklash yo'q. Bu ataylab qilingan qaror bo'lishi mumkin, lekin yozilgan bo'lishi va tungi javob rejasida hisobga olinishi kerak."
  - q: "`dev-panel` da EDR yo'q, `auditd` esa buyruqlarni yozgan. Tahlilchi nima deb yozishi to'g'ri?"
    options:
      - "Hodisa tasdiqlanmadi: EDR alert bermagan, `auditd` yozuvlari esa dalil sanalmaydi"
      - "EDR bo'lmagani uchun hostdagi buyruqlarni ham, ularning vaqtini ham bilib bo'lmaydi"
      - "`auditd` buyruqlarni yozgani uchun EDR yo'qligi bu tergovga hech ta'sir qilmaydi"
      - "Buyruqlar ko'rinadi, lekin fayl mazmuni va tarmoq ulanishlari noma'lum deb yoziladi"
    answer: 3
    explain: "Boshqa manbalar bor, lekin qamrovi torroq. \"EDR jim\" degani \"tinch\" degani emas, va bitta manbaning borligi hamma savolga javob bermaydi."
  - q: "Vendor ATT&CK Evaluations natijasini \"biz birinchi o'rindamiz\" deb keltirdi. To'g'ri munosabat qaysi?"
    options:
      - "Qabul qilish: MITRE mahsulotlarni ball bo'yicha tartiblaydi va o'rin beradi"
      - "MITRE reyting bermaydi; natijani o'z tahdid modeli va muhitingizda sinash kerak"
      - "Rad etish: sinovlar laboratoriyada o'tgani uchun ulardan hech qanday foydali ma'lumot chiqmaydi"
      - "Hamma qadamni ko'rgan vendorni olish: u sizning muhitda ham xuddi shunday ko'radi"
    answer: 1
    explain: "MITRE sahifasi natijalar reyting emasligini aytadi. Ma'lumot foydali, lekin u sizning konfiguratsiyangiz, shovqiningiz va javob jarayoningizni o'lchamaydi."
  - q: "Agent `lastSeen` 9 kun oldin, host esa yoqilgan. Birinchi qadam qaysi?"
    options:
      - "Shu hostning alertlarini o'chirib, agent qaytishini kutish"
      - "Hostni darhol qayta o'rnatish: jim agent buzilish belgisi"
      - "Hostni faol aktivlar ro'yxatidan chiqarib, qamrov foizi to'g'ri hisoblanishini ta'minlash"
      - "Egasidan so'rab, agent xizmati, tarmoq yo'li va boshqa loglarni tekshirish"
    answer: 3
    explain: "Jimlik nosozlik ham, ataylab o'chirilganlik ham bo'lishi mumkin. Avval sabab va shu davrdagi boshqa manbalar tekshiriladi; ro'yxatdan o'chirish ko'r joyni yashiradi."
task:
  title: "Kritik hostlarda himoya bo'shlig'i"
  prompt: |
    `actionList(assets, list, now)` funksiyasini yozing. Kirish: aktivlar (`name`, `criticality`), agentlar (`host`, `lastSeen`, `sensor`, `version`, `mode`) va hozirgi vaqt (soniyada).

    Qaytaradi: kritikligi `critical` yoki `high` bo'lgan, lekin **to'liq himoyalanmagan** hostlar nomlari, alifbo tartibida. Host to'liq himoyalangan deyiladi, agar unda agent bor, `lastSeen` 24 soatdan eski emas, `sensor` qiymati `ok`, versiya `7.2.0` dan past emas va `mode` qiymati `block`.

    Starter faqat agenti yo'q hostlarni topadi.
  lang: ts
  starter: |
    type AssetRow = { name: string; criticality: string };
    type AgentRow = { host: string; version: string; lastSeen: number; sensor: string; mode: string };

    function actionList(assets: AssetRow[], list: AgentRow[], now: number): string[] {
      // TODO: jim, o'chirilgan, buzilgan, eski va detect rejimidagilarni ham hisobga oling
      const have = new Set(list.map((a) => a.host));
      return assets.filter((a) => !have.has(a.name)).map((a) => a.name).sort();
    }

    const now = soc.time.parse("2026-03-03T12:00:00Z");
    console.log(actionList(soc.assets, soc.host.agents(), now));
  solution: |
    type AssetRow = { name: string; criticality: string };
    type AgentRow = { host: string; version: string; lastSeen: number; sensor: string; mode: string };

    function actionList(assets: AssetRow[], list: AgentRow[], now: number): string[] {
      const byHost = new Map(list.map((a) => [a.host, a]));
      const older = (v: string) => v.localeCompare("7.2.0", "en", { numeric: true }) < 0;
      return assets
        .filter((a) => a.criticality === "critical" || a.criticality === "high")
        .filter((a) => {
          const g = byHost.get(a.name);
          return !g || now - g.lastSeen > 24 * 3600 || g.sensor !== "ok" || older(g.version) || g.mode !== "block";
        })
        .map((a) => a.name)
        .sort();
    }

    const now = soc.time.parse("2026-03-03T12:00:00Z");
    console.log(actionList(soc.assets, soc.host.agents(), now));
  solutionNotes: |
    - Maxraj aktivlar ro'yxati: agentlar ro'yxatidan yurilsa, agentsiz host umuman ko'rinmaydi.
    - Versiya matn sifatida emas, raqamli tartibda solishtiriladi: `7.10.0` `7.2.0` dan katta.
    - `detect` rejimi ham ro'yxatga kiradi, chunki topshiriq "to'liq himoya"ni so'raydi; tashkilotda bu tasdiqlangan istisno bo'lishi mumkin.
    - 24 soat va `7.2.0` kursning o'quv qiymatlari, standart emas.
  checklist:
    - "faqat critical va high aktivlar chiqadi"
    - "agentsiz, jim, o'chirilgan, buzilgan, eski va detect rejimidagi hostlar kiradi"
    - "natija alifbo tartibida"
    - "ro'yxatda yo'q agent natijaga ta'sir qilmaydi"
---

## Muammo

Avtopark MChJ rahbariyati oylik hisobotda "endpoint himoyasi 93 foiz" degan satrni ko'radi va xotirjam bo'ladi. Ikki hafta o'tib, unutilgan test paneli `dev-panel` orqali server ostidan buyruqlar ishlagani ma'lum bo'ladi. EDR konsolida o'sha hostdan bitta ham alert yo'q. Sababi oddiy: unga agent hech qachon o'rnatilmagan, konsol esa mavjud emas narsani "xavfli" deb ko'rsata olmaydi.

Ikkinchi vaziyat teskari. `db01` da agent bor, konsolda yashil belgi, lekin agentning sensori ishlamay qolgan va bir haftadan beri telemetriyaning bir qismi kelmayapti. "O'rnatilgan" degani "ko'ryapti" degani emas.

Bu darsda endpoint vositasi aslida nima berishini, nima bermasligini va uning ishlayotganini qanday o'lchashni ko'ramiz. Keyingi to'qqiz darsda o'sha telemetriyaning o'zi bilan ishlaymiz.

## Asosiy g'oya

### Antivirus, EDR, XDR

**Endpoint** deganda foydalanuvchi qurilmasi yoki server tushuniladi: ish stansiyasi, fayl serveri, web server. **Endpoint himoya vositasi** shu yerda ishlaydigan dastur, uni agent deyiladi.

| Vosita | Asosiy savoli | Odatdagi ish |
|---|---|---|
| Antivirus (AV) | Bu fayl ma'lum zararli narsami | Fayl va jarayonni imzo va boshqa belgilar bilan tekshirib bloklash |
| EDR (endpoint detection and response) | Hostda nima sodir bo'ldi va uni qanday to'xtataman | Faoliyat telemetriyasini yozish, xulq bo'yicha aniqlash, masofadan javob |
| XDR | Endpoint, pochta, identity, tarmoq signallari bir voqeaga tegishlimi | Bir nechta manbani bitta tergov oynasida bog'lash |

NIST glossariysi EDR qisqartmasini qayd etadi. Chegara esa mahsulotlar orasida qat'iy emas: zamonaviy antivirus xulqni ham kuzatadi, EDR esa odatda antivirusni ham o'z ichiga oladi. XDR atamasi ayniqsa marketingda keng ishlatiladi, shuning uchun nomga emas, **qaysi ma'lumot yig'iladi, qancha saqlanadi va nima qila oladi** degan uch savolga qarang.

CIS Controls bu narsalarni alohida nazoratlar sifatida ko'radi: aktivlar inventari (Control 1), audit loglarini boshqarish (Control 8) va zararli dasturdan himoya (Control 10). EDR uchalasiga tegadi, lekin birortasining o'rnini bosmaydi.

### Agent nimani yozadi

EDR qanday ma'lumot yig'ishini tushunishning eng ochiq namunasi Microsoft'ning Sysmon vositasi. U Windows'da batafsil hodisalar yozadi:

| Sysmon Event ID | Nima |
|---|---|
| 1 | Process yaratildi (to'liq buyruq satri, hash, `ProcessGuid`) |
| 3 | Tarmoq ulanishi (standart holatda o'chiq) |
| 5 | Process tugadi |
| 11 | Fayl yaratildi yoki ustidan yozildi |
| 12-14 | Registry kaliti va qiymati o'zgarishi |
| 19-21 | WMI filtr, consumer va bog'lanish ro'yxatdan o'tishi |

Sysmon EDR emas. Uning hujjati ikki narsani ochiq aytadi: u yozgan hodisalarni o'zi tahlil qilmaydi va hujumchidan yashirinishga urinmaydi. Alertni SIEM yoki qoida chiqaradi. Hozirgi Sysmon Windows 11 va Windows Server 2019 va undan yuqorida ishlaydi, yangi Windows versiyalarida esa ixtiyoriy komponent sifatida ham o'rnatiladi. Linux tomonida shunga yaqin rolni `auditd` (Linux kursi), tijorat EDR agentlari va eBPF asosidagi vositalar o'ynaydi.

Telemetriya tarkibi process, fayl, registry, tarmoq va login hodisalaridan iborat. Shulardan process va ular orasidagi ota-bola bog'lanishi tergovning umurtqasi (53-dars).

### Aniqlash va javob

EDR ikki xil ishlaydi. Birinchisi **aniqlash**: qoida yoki model telemetriyadan shubhali xulqni topadi ("ofis dasturi skript interpretatorini ishga tushirdi"). Ikkinchisi **javob**: hostni tarmoqdan ajratish, processni to'xtatish, faylni karantinga olish, hostdan qo'shimcha ma'lumot yig'ish.

Javob kuchli va xavfli. Hostni ajratish hujumni to'xtatadi, lekin ishlab chiqarishdagi `app01` ni ajratsangiz mijozlar API'si ham to'xtaydi. Shuning uchun har javob amalining egasi va qaytarish yo'li yozib qo'yiladi (containment qarorlari 9-modulda).

```mermaid
flowchart LR
  A["Host: process, fayl, tarmoq"] --> B["Agent yozadi"]
  B --> C["Markaziy xizmat: aniqlash"]
  C -->|"alert"| D["Tahlilchi: triage"]
  D -->|"javob buyrug'i"| B
  B -.->|"agent yo'q yoki jim"| E["Ko'r joy"]
```

## Chuqurroq: agent qamrovi va sog'lig'i

### Qamrov: maxraj nimadan olinadi

**Agent qamrovi** himoyalanishi kerak bo'lgan hostlarning qancha qismida ishlayotgan agent borligi. Eng ko'p uchraydigan xato: maxraj sifatida EDR konsolidagi agentlar olinadi. Konsol agentsiz hostni bilmaydi, demak foiz o'z-o'zidan yuqori chiqadi. To'g'ri maxraj aktivlar ro'yxati (4-dars). Teskari tomoni ham bor: konsolda agent bor, ro'yxatda esa yo'q host. Bu inventar bo'shlig'i, ya'ni kimdir himoyalanmagan yoki egasiz mashina yaratgan.

### Sog'liq holatlari

Kursda har aktiv bitta holatga tushadi, ustuvorlik tartibi shunday:

| Holat | Ma'nosi | Keng tarqalgan sabab |
|---|---|---|
| missing | Agent yo'q | Yangi server, eski OS, o'rnatish skripti o'tmagan |
| stale | Uzoq vaqt aloqa yo'q | Host o'chiq, tarmoq to'silgan, agent xizmati to'xtagan |
| disabled | Sensor o'chirilgan | Nosozlik izlash paytida o'chirilgan va yoqilmagan |
| degraded | Sensor qisman ishlaydi | Resurs cheklovi, kernel versiyasi mos emas |
| outdated | Versiya eski | Yangilash siyosati bormagan |
| healthy | Hammasi joyida | |

Bundan tashqari **rejim** bor: `block` rejimida agent harakatni o'zi to'xtata oladi, detect rejimida faqat xabar beradi. Sog'lom, lekin `detect` rejimidagi host alert beradi, ammo tunda hech kim qaramasa zarar davom etadi.

### Cheklovlar

EDR cheklovlarini himoyachi qoplash uchun biladi:

- **Qamralmaydigan qurilmalar.** Tarmoq uskunasi, printer, ba'zi appliance va eski tizimlarga agent o'rnatib bo'lmaydi. Ular uchun tarmoq va syslog telemetriyasi qoladi (42-51 darslar).
- **Agent ham dastur.** U to'xtatilishi yoki sozlamasi buzilishi mumkin. Shuning uchun agentning jim qolishi ham signal, heartbeat markazda kuzatiladi (30-dars). Sysmon o'zini himoyalangan process sifatida ishga tushiradi, lekin buni to'liq kafolat deb bo'lmaydi.
- **Filtr va istisnolar.** Shovqin va unumdorlik uchun qo'yilgan har istisno ko'rilmaydigan yo'lak. Istisnolar ro'yxati egasi va muddati bilan yuritiladi.
- **Xulqni ko'radi, niyatni emas.** Administratorning vositasi va hujumchining xuddi shu vositasi bir xil ko'rinishi mumkin. Kontekst tahlilchidan keladi.
- **Saqlash muddati.** Xom telemetriya cheklangan muddat saqlanadi. Uch oydan keyin topilgan hodisada kerakli kun allaqachon o'chgan bo'lishi mumkin (retention, 9-21 darslar).

### Alert kelganda uch savol

Endpoint alerti ko'rinishidan tayyor javobdek: host, process, qoida nomi. Tahlilchi shu yozuvga ishonishdan oldin uchta narsani tekshiradi.

1. **Ma'lumot to'liqmi.** Hostning agent holati shu vaqt oralig'ida sog'lom bo'lganmi, hodisalar orasida uzilish yo'qmi. Uzilish bo'lsa, ko'rilgan zanjir qisman bo'lishi mumkin.
2. **Vosita nima qildi.** Alert "bloklandi" deydimi yoki "aniqlandi". Bloklangan bo'lsa ham, undan oldingi qadamlar bajarilgan bo'lishi mumkin: fayl diskka yozilgan, hisob ma'lumoti o'qilgan.
3. **Boshqa hostlarda ham bormi.** Xuddi shu hash, buyruq yoki servis nomi boshqa joyda ko'rinsa, masala bitta mashina emas. Shu savolga faqat qamrovdagi hostlar javob bera oladi, shuning uchun javobga "tekshirilgan hostlar soni" ham yoziladi.

Amalda bu uch javob alert izohiga qisqa yoziladi: holat, harakat, qamrov. Keyingi smena aynan shularni qayta tekshirishga majbur bo'lmaydi.

### Vendor tanlashda dalil

MITRE ATT&CK Evaluations tijorat mahsulotlarini real tahdid xulqiga taqlid qiluvchi ssenariylarda sinab, natijani ochiq e'lon qiladi. MITRE buni reyting emas deb aytadi va g'olib e'lon qilmaydi. Natijadan "bizning muhitimizda qaysi texnikani ko'radi" degan gipoteza oling va uni o'z hostlaringizda nazoratli sinov bilan tekshiring (106-dars).

## Misol: qamrovni o'lchash

> **Ta'lim maqsadida.** Web shell izi va agent telemetriyasi bu yerda faqat sintetik log sifatida berilgan. Ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasiga (Kompyuter axborotidan ruxsatsiz foydalanish) tushishi mumkin (kurs talqini); telemetriyani faqat vakolat va zarur hajm doirasida yig'ing (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

`soc.host.agents()` o'quv agent ro'yxatini beradi, `coverage` esa uni aktivlar ro'yxatiga solishtiradi. Vaqt ataylab qotirilgan.

```soc run
const c = soc.host.coverage(soc.host.agents());
console.log(`aktivlar ${c.total}, o'rnatilgan ${c.installed}, sog'lom ${c.healthy}, kritik va yuqorida sog'lom ${c.criticalHealthy}`);
console.log(c.byStatus);
soc.table(c.rows.filter((r) => r.status !== "healthy" || r.mode === "detect"), ["host", "criticality", "status", "mode", "hoursSilent"]);
console.log("Ro'yxatda yo'q agent:", c.unknownAgents.join(", "));
```

```text
aktivlar 42, o'rnatilgan 0.929, sog'lom 0.81, kritik va yuqorida sog'lom 0.778
{
  "healthy": 34,
  "missing": 3,
  "degraded": 1,
  "outdated": 1,
  "disabled": 1,
  "stale": 2
}
 host      | criticality | status   | mode   | hoursSilent
-----------+-------------+----------+--------+-------------
 dev-panel | low         | missing  | -      |
 ns1       | medium      | missing  | -      |
 app01     | high        | healthy  | detect | 0.245
 db01      | critical    | degraded | block  | 0.283
 ws-103    | high        | outdated | block  | 0.473
 ws-109    | low         | disabled | block  | 0.202
 ws-117    | low         | stale    | block  | 216
 ws-124    | low         | stale    | block  | 30
 ws-128    | medium      | missing  | -      |
Ro'yxatda yo'q agent: test-vm-7
```

Uchta son uch xil gap aytadi. `installed` 0.929 hisobotga chiroyli ko'rinadi. `healthy` 0.81, ya'ni har beshinchi aktivda ishonchli telemetriya yo'q. Kritik va yuqori muhimlikdagi aktivlarda ulush 0.778, o'rtachadan ham past. Jadval sababni ko'rsatadi: `db01` (critical) sensori buzilgan, `ws-103` eski versiyada, `dev-panel` da agent umuman yo'q. `app01` sog'lom, lekin faqat kuzatadi. `test-vm-7` esa aktivlar ro'yxatida yo'q.

### Bo'shliq tergovga qanday ta'sir qiladi

Endi web shell ssenariysidagi hostni tekshiramiz. Savol: bu hodisada EDR dan nima kutish mumkin edi?

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["web-shell"] });
const c = soc.host.coverage(soc.host.agents());
const bad = day.events.filter((ev) => day.malicious(ev));
for (const [host, group] of soc.groupBy(bad, "host")) {
  const row = c.rows.find((r) => r.host === host);
  const sources = [...new Set(group.map((ev) => ev.source))].join(", ");
  console.log(`${host}: ${group.length} hodisa, agent holati ${row?.status}, manbalar: ${sources}`);
}
const cmds = soc.host.procs(bad).map((p) => p.cmd);
console.log("auditd ko'rsatgan buyruqlar:", cmds.join(" | "));
```

```text
dev-panel: 49 hodisa, agent holati missing, manbalar: web, auditd
auditd ko'rsatgan buyruqlar: id | uname | cat /etc/passwd | ps
```

Hodisa bor, agent yo'q. Bizni web server logi va `auditd` qutqardi: ular buyruqlarni ko'rsatadi. Lekin bu manbalar fayl mazmuni, tarmoq ulanishlari yoki yozilgan faylning hash'ini bermaydi. Xulosada yozilishi kerak bo'lgan gap: "EDR jim edi, chunki hostda agent yo'q. Tahlil web va auditd loglariga tayangan." Keyingi qadam: `dev-panel` ni inventarda egasi bilan bog'lash, agent o'rnatish yoki o'chirish qarorini qabul qilish.

Model haqida: bu yerda agent ro'yxati va bo'shliqlar qo'lda tuzilgan. Real tizimda holat konsol API'sidan, aktivlar CMDB yoki cloud inventardan olinadi, va ikkalasining nomlash farqi (FQDN, qisqa nom, qayta yaratilgan virtual mashina) solishtirishni qiyinlashtiradi.

### Mashq: kritik hostlarda himoya bo'shlig'i

Qamrov hisoboti "nima qilish kerak" ro'yxatiga aylanmasa, foiz bo'lib qoladi. Muhim hostlardan to'liq himoyalanmaganlarini qaytaring.

```soc run
type AssetRow = { name: string; criticality: string };
type AgentRow = { host: string; version: string; lastSeen: number; sensor: string; mode: string };

function actionList(assets: AssetRow[], list: AgentRow[], now: number): string[] {
  // TODO: jim, o'chirilgan, buzilgan, eski va detect rejimidagilarni ham hisobga oling
  const have = new Set(list.map((a) => a.host));
  return assets.filter((a) => !have.has(a.name)).map((a) => a.name).sort();
}

const now = soc.time.parse("2026-03-03T12:00:00Z");
console.log(actionList(soc.assets, soc.host.agents(), now));
```

```soc test
const t = soc.time.parse("2026-03-03T12:00:00Z");
const good = (host: string, o: Record<string, unknown> = {}) => ({ host, version: "7.2.1", lastSeen: t - 60, sensor: "ok", mode: "block", ...o });
const assets = ["a1", "a2", "a3", "a4", "a5", "a6"].map((name) => ({ name, criticality: "high" }));
check("laboratoriya holati: app01, db01, ws-103", () => actionList(soc.assets, soc.host.agents(), t).join() === "app01,db01,ws-103");
check("jim va o'chirilgan sensor topiladi", () => actionList(assets, [good("a1"), good("a2", { lastSeen: t - 25 * 3600 }), good("a3", { sensor: "disabled" }), good("a4"), good("a5"), good("a6")], t).join() === "a2,a3");
check("23 soat jimlik hali chegarada", () => actionList(assets.slice(0, 1), [good("a1", { lastSeen: t - 23 * 3600 })], t).length === 0);
check("versiya raqam sifatida solishtiriladi", () => actionList(assets.slice(0, 2), [good("a1", { version: "7.10.0" }), good("a2", { version: "7.0.3" })], t).join() === "a2");
check("past muhimlikdagi agentsiz host chiqmaydi", () => actionList([{ name: "z", criticality: "low" }, { name: "y", criticality: "critical" }], [], t).join() === "y");
```

## Qachon qo'llamaslik kerak

**EDR hisoboti xavfsizlik isboti emas.** Alert yo'qligi faqat "qoidalar ishlamagan" yoki "ko'rilmagan" degani. Ikkalasini ajratish uchun qamrov va sog'liq alohida o'lchanadi.

**Avtomatik bloklashni hamma joyda yoqish xavfli.** Ishlab chiqarish serverida noto'g'ri bloklash hodisaning o'zidan qimmat bo'lishi mumkin. Avval `detect` rejimida shovqinni o'lchang, istisnolarni egasi bilan yozing, keyin yoqing. Aksincha, `detect` rejimi "vaqtincha" deb yillab qolsa, u ham xato.

**Telemetriyani cheksiz yig'mang.** Buyruq satri, fayl nomi va brauzer manzillari shaxsga doir ma'lumot bo'lishi mumkin. Yig'ish maqsadi, saqlash muddati va kimga ko'rinishi yozilgan bo'lsin. Xodim qurilmasida bu ayniqsa muhim.

**Agentsiz muhitni unutmang.** Serverless funksiya, qisqa yashovchi konteyner yoki boshqariladigan baza uchun klassik agent mos kelmaydi. U yerda cloud va Kubernetes audit loglari asosiy manba (62-72 darslar).

**Qo'shimcha agent qo'shish har doim yaxshi emas.** Ikki agent bir-biriga xalaqit berishi va unumdorlikni yemirishi mumkin. Qamrovni oshirish, mahsulot sonini emas.

## Amalda nima qilish kerak

- Aktivlar ro'yxatini maxraj qilib, qamrovni haftada bir marta hisoblang: `missing`, `stale`, `disabled`, `degraded`, `outdated` alohida.
- Kritik va yuqori hostlar uchun alohida ulush va egasi bor ro'yxat yuriting.
- Agent jim qolsa alert chiqaradigan qoida yozing; chegarani host turiga qarab tanlang (noutbuk va server boshqacha).
- `detect` rejimidagi va istisnoli hostlarni muddat bilan qayd qiling.
- Har yangi server yoki ish stansiyasi topshirilayotganda agentni tekshiradigan qadam qo'shing.
- Alert kelganda avval hostning shu vaqtdagi agent holatini ko'ring: ma'lumot to'liqmi.
- Tergov xulosasida qaysi manba bo'lmaganini yozing.

## Xulosa

- AV faylni, EDR hostdagi faoliyatni va javobni, XDR bir nechta manbani bog'lashni maqsad qiladi; nom emas, yig'iladigan ma'lumot va amal muhim.
- Qamrov maxraji aktivlar ro'yxati; "o'rnatilgan", "sog'lom" va "bloklaydi" uch xil o'lchov.
- Modelda o'rnatilganlik 0.929, sog'lom ulush 0.81, kritik va yuqorida 0.778.
- Agentsiz yoki jim hostdagi sukut hodisa yo'qligini isbotlamaydi.
- Telemetriyaning o'zi aniqlash emas: tahlil, istisnolar tartibi va javob egasi kerak. Keyingi darsda process daraxti bilan ishlaymiz.
