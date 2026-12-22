---
n: 15
slug: sysmon-va-process
title: "Sysmon va process telemetriyasi"
summary: "Sysmon nima yozadi va nima yozmaydi: asosiy Event ID'lar, ProcessGuid bilan ajdodlar zanjiri, fayl hash'i, include va exclude filtrlari. 4688 bilan solishtirish, built-in Sysmon farqlari va laboratoriyada PID bo'yicha ulash qayerda xato berishini ko'rsatish."
duration: 55
sources:
  - id: sysmon
    note: "Sysmon imkoniyatlari, Event ID ro'yxati, ProcessGUID, default SHA1, tarmoq ulanishi default o'chiq, filtrlash mantig'i (include, exclude ustunligi, shartlar), Operational kanali va UTC vaqt"
  - id: ms-sysmon-native
    note: "Windows ichidagi ixtiyoriy Sysmon komponenti, alohida Sysmon bilan birga ishlamasligi, lokalizatsiya qilingan xabar va o'zgarmas XML"
  - id: ms-event-4688
    note: "4688 maydonlari (NewProcessName, ParentProcessName, hex PID) va command line uchun alohida group policy kerakligi"
quiz:
  - q: "Tergovda ws-117 da PID 4120 bo'lgan `powershell.exe` topildi. Ikki soat oldin ham PID 4120 boshqa process'ga tegishli bo'lgan. Ikki yozuvni to'g'ri ajratadigan maydon qaysi?"
    options:
      - "`ProcessId`: operatsion tizim har process'ga noyob va qaytarilmas raqam beradi"
      - "`Image`: fayl yo'li har process uchun bir marta yoziladi va takrorlanmaydi"
      - "`ProcessGuid`: PID qayta ishlatilsa ham har process'da alohida"
      - "`User` va `ProcessId` juftligi: bitta akkaunt bir PID'ni ikki marta olmaydi"
    answer: 2
    explain: "PID faqat shu paytda tirik process'lar orasida noyob, tugagan process'ning raqami keyin boshqasiga berilishi mumkin. ProcessGuid aynan shu chalkashlikni yopish uchun qo'shilgan. Image va User ko'p process'da bir xil bo'ladi."
  - q: "Konfiguratsiyada `ProcessCreate` uchun include va exclude qoidalari bor. Bitta process ikkalasiga ham mos keldi. Nima bo'ladi?"
    options:
      - "Exclude ustun: hodisa yozilmaydi"
      - "Include ustun: hodisa yoziladi"
      - "Ikki marta yoziladi"
      - "Sysmon xato berib, hamma filtrlashni to'xtatadi"
    answer: 0
    explain: "Microsoft hujjati exclude mosliklari ustun turishini aytadi. Shuning uchun keng exclude (masalan butun papka bo'yicha) include qilmoqchi bo'lgan narsangizni ham jimgina yutadi."
  - q: "Sysmon Event ID 1 da fayl hash'i bor. Bu hash nimani isbotlaydi?"
    options:
      - "Fayl Sysmon tekshiruvidan o'tgan, zararli emasligini"
      - "Ishga tushgan fayl aynan shu tarkibda ekanini, hukmni esa emas"
      - "Faylni kim yaratganini"
      - "Imzo ishonchli nashriyotniki ekanini"
    answer: 1
    explain: "Hash fayl tarkibining identifikatori. U boshqa hostlarda shu faylni qidirish va reputatsiya tekshirish imkonini beradi, lekin o'zi hukm emas. Bitta baytni o'zgartirish yangi hash beradi, shuning uchun yo'q hash ham xavfsizlik belgisi emas."
  - q: "Ws-117 da tashqi manzilga davriy ulanishlar flow logda bor, Sysmon'da esa Event ID 3 yo'q. Eng ehtimoliy sabab?"
    options:
      - "Flow eksporteri manzilni xato yozgan"
      - "Sysmon tarmoqni ko'rmaydi, u faqat process va fayl hodisalarini yozadi"
      - "Ulanish TLS bilan shifrlangani uchun Sysmon drayveri uni payqamaydi"
      - "Event ID 3 default o'chiq va konfiguratsiyada yoqilmagan"
    answer: 3
    explain: "Sysmon hujjati Event ID 3 default o'chiqligini aytadi. Shifrlash ulanish metama'lumotiga (manzil, port, process) xalaqit bermaydi. Flow log va Sysmon boshqa-boshqa narsani ko'radi."
  - q: "SOC ogohlantirishisiz Sysmon xizmati to'xtab qoldi va host jim bo'ldi. Qaysi nazorat buni birinchi bo'lib ko'rsatadi?"
    options:
      - "Event ID 1 lar sonining kunlik hisoboti"
      - "Har host oqimining jim qolishiga va Event ID 4, 16 ga alert"
      - "Xizmat to'xtaganda keladigan Event ID 255"
      - "Kompaniya bo'yicha hodisalar umumiy soni tushib ketishiga qo'yilgan alert"
    answer: 1
    explain: "Yo'q bo'lgan hodisa o'zi signal bermaydi, jim qolishni alohida o'lchash kerak (30-dars). Event ID 4 xizmat holati, 16 konfiguratsiya o'zgarishi. Umumiy son bitta hostning jimligini yashiradi."
  - q: "Windows'da faqat 4688 yoqilgan, `CommandLine` maydoni bo'sh. Nima qilish kerak?"
    options:
      - "Sysmon o'rnatish, chunki 4688 sxemasida buyruq satri maydoni umuman yo'q"
      - "4689 (process tugashi) auditini yoqish, buyruq satri o'sha hodisaga yoziladi"
      - "Command line policy'sini yoqish va sirlar xavfini hisobga olish"
      - "Audit Process Creation'da Failure'ni ham yoqish, maydon shunda to'ladi"
    answer: 2
    explain: "4688 hujjati bu maydon default bo'sh ekanini va alohida policy kerakligini aytadi. Yoqqandan keyin command line ichidagi parol va tokenlar ham logga tushadi, shuning uchun kirish huquqi va maskalash rejalashtiriladi."
task:
  title: "ProcessGuid bo'yicha ajdodlar zanjiri"
  prompt: |
    `chain(events, guid)` funksiyasini yozing. `events` - Sysmon Event ID 1 ko'rinishidagi yozuvlar (`data.ProcessGuid`, `data.ParentProcessGuid`, `data.Image`, `data.ProcessId`, `data.ParentProcessId`). Funksiya berilgan `guid` egasidan boshlab ajdodlarga qarab yuradi va fayl nomlarini (`Image` yo'lining oxirgi qismi, kichik harfda) massivda qaytaradi: avval process'ning o'zi, keyin parent, undan keyin uning parent'i.

    Qoidalar:

    - zanjir faqat `ParentProcessGuid` orqali ulanadi (PID qayta ishlatiladi);
    - parent yozuvi ro'yxatda yo'q bo'lsa, zanjir shu joyda tugaydi;
    - `guid` topilmasa bo'sh massiv;
    - buzilgan ma'lumotda halqa bo'lsa, funksiya cheksiz aylanmaydi (har process bir marta).

    Starter PID bo'yicha ulaydi va testlardan yiqiladi.
  lang: ts
  starter: |
    type P = { data: Record<string, unknown> };
    const base = (path: unknown) => String(path).split("\\").pop()!.toLowerCase();

    function chain(events: P[], guid: string): string[] {
      // TODO: parent'ni ProcessGuid orqali toping
      const out: string[] = [];
      let cur = events.find((e) => e.data.ProcessGuid === guid);
      while (cur && out.length < 10) {
        out.push(base(cur.data.Image));
        const pid = cur.data.ParentProcessId;
        cur = events.find((e) => e.data.ProcessId === pid);
      }
      return out;
    }

    const proc = (g: string, pg: string, pid: number, ppid: number, image: string): P => ({
      data: { ProcessGuid: g, ParentProcessGuid: pg, ProcessId: pid, ParentProcessId: ppid, Image: image },
    });
    const events = [
      proc("g-exp", "g-ui", 1200, 900, "C:\\Windows\\explorer.exe"),
      proc("g-upd", "g-svc", 2530, 700, "C:\\Program Files\\Vendor\\updater.exe"),
      proc("g-word", "g-exp", 2530, 1200, "C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE"),
      proc("g-ps", "g-word", 4120, 2530, "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe"),
    ];
    console.log(chain(events, "g-ps").join(" <- "));
  solution: |
    type P = { data: Record<string, unknown> };
    const base = (path: unknown) => String(path).split("\\").pop()!.toLowerCase();

    function chain(events: P[], guid: string): string[] {
      const byGuid = new Map(events.map((e) => [String(e.data.ProcessGuid), e] as [string, P]));
      const seen = new Set<string>();
      const out: string[] = [];
      let id = guid;
      while (byGuid.has(id) && !seen.has(id)) {
        seen.add(id);
        const cur = byGuid.get(id)!;
        out.push(base(cur.data.Image));
        id = String(cur.data.ParentProcessGuid);
      }
      return out;
    }

    const proc = (g: string, pg: string, pid: number, ppid: number, image: string): P => ({
      data: { ProcessGuid: g, ParentProcessGuid: pg, ProcessId: pid, ParentProcessId: ppid, Image: image },
    });
    const events = [
      proc("g-exp", "g-ui", 1200, 900, "C:\\Windows\\explorer.exe"),
      proc("g-upd", "g-svc", 2530, 700, "C:\\Program Files\\Vendor\\updater.exe"),
      proc("g-word", "g-exp", 2530, 1200, "C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE"),
      proc("g-ps", "g-word", 4120, 2530, "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe"),
    ];
    console.log(chain(events, "g-ps").join(" <- "));
  solutionNotes: |
    - `ProcessGuid` bo'yicha `Map` qidiruvni bir qadamda bajaradi va PID takroridan ta'sirlanmaydi.
    - Ro'yxatda yo'q parent zanjirni tugatadi: bu "parent yo'q" degani emas, "shu ma'lumotda ko'rinmaydi" degani (filtr, yo'qotish yoki process yig'ishdan oldin boshlangan).
    - `seen` to'plami buzilgan yoki soxta ma'lumotda cheksiz aylanishning oldini oladi.
    - Fayl nomi bo'yicha xulosa qilmang: nom istalgancha berilishi mumkin, to'liq yo'l va hash ham tekshiriladi.
  checklist:
    - "parent faqat ParentProcessGuid orqali topiladi"
    - "natija o'zidan boshlab ajdodlarga qarab tartiblangan"
    - "topilmagan guid uchun bo'sh massiv"
    - "halqali ma'lumotda funksiya to'xtaydi"
---

## Muammo

Seshanba kuni soat 10:16. `ws-117` da `powershell.exe` yashirin oynada ishga tushdi. Windows'ning oddiy audit logida esa faqat "yangi process yaratildi" degan yozuv bor va, agar qo'shimcha sozlama yoqilmagan bo'lsa, buyruq satri ham bo'sh. Tahlilchiga uchta javob kerak: kim ishga tushirdi (qaysi hujjat yoki dastur), aynan qanday argumentlar bilan va undan keyin nima qildi.

Bu savollarga hodisa bitta satr bo'lib javob bermaydi. Kerak bo'lgan narsa process telemetriyasi: har process qachon tug'ilgani, ota process'i, buyruq satri, fayl hash'i, keyin u ochgan ulanish, yozgan fayl va registry qiymati. Shu ma'lumotni Windows'da ko'pincha Sysmon yig'adi. Bilmasdan ishlaganda ikki xato takrorlanadi: PID bo'yicha zanjir tuzib noto'g'ri parent'ni ayblash yoki "Sysmon o'rnatilgan, demak hamma narsa ko'rinadi" deb hisoblash.

## Asosiy g'oya

### Sysmon nima

Sysmon (System Monitor) Windows xizmati va drayveri. O'rnatilgach, qayta yuklashlardan keyin ham ishlaydi va tizim faoliyatini Windows event log'ga yozadi. Hodisalar `Applications and Services Logs/Microsoft/Windows/Sysmon/Operational` kanaliga tushadi, vaqt belgisi UTC. Sysmon o'zi tahlil qilmaydi va alert bermaydi: u faqat yozadi. Aniqlash SIEM yoki EDR ishi.

Sysmon hozir ikki ko'rinishda keladi: Sysinternals'dan yuklab o'rnatiladigan alohida vosita va Windows 11 hamda Windows Server 2025 dagi ixtiyoriy komponent. Ikkalasi bir hostda birga ishlamaydi. Built-in variantda Event Viewer'da ko'rinadigan xabar matni qurilma tiliga tarjima qilinadi, XML esa o'zgarmaydi. Parser XML maydonlariga tayansin: aks holda rus yoki o'zbek tiliga sozlangan hostda qoidalaringiz jim qoladi.

### Asosiy Event ID'lar

| ID | Hodisa | SOC'da nima uchun kerak |
|---|---|---|
| 1 | Process yaratildi | Buyruq satri, parent, hash: asosiy manba |
| 3 | Tarmoq ulanishi | Ulanishni process'ga bog'laydi (default o'chiq) |
| 4 | Sysmon xizmati holati o'zgardi | Kuzatuv to'xtadimi |
| 5 | Process tugadi | Timeline'ni yopadi |
| 7 | Modul (DLL) yuklandi | Default o'chiq, juda ko'p yozadi |
| 8 | CreateRemoteThread | Boshqa process ichida thread ochilishi |
| 10 | Boshqa process'ga kirish | Xotira o'qilishiga shubha, filtrsiz shovqinli |
| 11 | Fayl yaratildi yoki ustiga yozildi | Yuklangan fayl va autostart papkalari |
| 12, 13, 14 | Registry obyekt, qiymat, nom o'zgarishi | Autostart kalitlari |
| 16 | Sysmon konfiguratsiyasi o'zgardi | Filtrni kimdir o'zgartirdimi |
| 22 | DNS so'rovi | So'rovni process'ga bog'laydi |
| 23, 26 | Fayl o'chirildi (arxiv bilan yoki arxivsiz) | Ransomware va tozalash izlari |
| 255 | Sysmon xatosi | Yuk ostida yoki nosozlikda hodisa yo'qolishi mumkin |

Ro'yxat to'liq emas (WMI, named pipe, clipboard va boshqalar ham bor). Raqamni yod olish shart emas, qoida yozishda hujjatdan tekshiring.

### 4688 bilan farqi

14-darsda Windows'ning o'z audit hodisasi `4688` bilan tanishdingiz. Ikkalasi ham process yaratilishini bildiradi, lekin:

| Savol | Security `4688` | Sysmon `1` |
|---|---|---|
| Command line | Alohida group policy yoqilsa | Yoziladi |
| Parent | `ParentProcessName` va hex PID | Parent yo'li, command line va GUID |
| Fayl hash'i | Yo'q | Konfiguratsiyaga qarab |
| Process identifikatori | PID (hex) | PID va `ProcessGuid` |
| O'rnatish | Audit policy | Xizmat va drayver |
| Filtrlash | Audit policy darajasida | XML qoidalar bilan maydon bo'yicha |

Command line yoqilsa, unga buyruqqa yozilgan parol va token ham tushadi. Bu 9-darsdagi sirlar masalasining aynan o'zi: log o'qiydiganlar doirasi cheklanadi va saqlash muddati belgilanadi.

## Chuqurroq: ProcessGuid, hash va filtrlar

### ProcessGuid va ajdodlar zanjiri

PID operatsion tizim process'ga beradigan raqam. U faqat shu paytda ishlayotgan process'lar orasida noyob: process tugagach, raqami keyinchalik boshqasiga berilishi mumkin. Ikki soatlik oynada "PID 2530" bitta process emas. Sysmon shu sababli har process'ga `ProcessGuid` beradi, hujjat uni domen bo'ylab noyob qiymat deb ta'riflaydi. Event ID 1 da parent uchun ham `ParentProcessGuid` bor, shuning uchun zanjir GUID bo'yicha tuziladi. Keyingi hodisalar (ulanish, fayl, DNS) ham shu GUID'ni ko'taradi.

```mermaid
flowchart LR
  A["explorer.exe"] --> B["WINWORD.EXE (varaqa.docm)"]
  B --> C["powershell.exe"]
  C -->|"Event ID 13"| D["Run kaliti qiymati"]
  C -->|"Event ID 3, 22"| E["tashqi manzil"]
```

Zanjir sifatli bo'lishi uchun ikki shart bor. Birinchisi, parent'ning o'zi ham yozilgan bo'lishi kerak: Sysmon o'rnatilishidan oldin boshlangan yoki filtr bilan chiqarib tashlangan parent yozuvi yo'q bo'ladi. Ikkinchisi, hodisalar yetib kelgan bo'lishi kerak (19-dars). Zanjir uzilgan joyda "shu yerda boshlangan" deb emas, "bundan narisi ko'rinmaydi" deb yoziladi. Process daraxtini tahlil qilish 53-darsda chuqurroq.

### Hash

Event ID 1 process fayli hash'ini yozadi. Default algoritm SHA1, konfiguratsiyadagi `HashAlgorithms` bilan MD5, SHA256 yoki IMPHASH tanlanadi yoki qo'shiladi, `*` hammasini. Hash ikki ishga yaraydi: shu faylni boshqa hostlardan qidirish va reputatsiya yoki inventar bilan solishtirish. Ikki chegarasi ham bor. Hash hukm emas: nomalum hash yangi yangilanish bo'lishi ham mumkin. Ro'yxatda yo'q hash xavfsiz degani ham emas, chunki faylning arzimas o'zgarishi yangi qiymat beradi (74-darsdagi Pyramid of Pain shu haqida).

### Konfiguratsiya filtri

Sysmon XML konfiguratsiya orqali nima yozilishini tanlaydi. Har hodisa turi uchun `onmatch="include"` (faqat mos kelganlar) yoki `onmatch="exclude"` (mos kelganlardan tashqari hammasi) bloki beriladi. Mantiq hujjatga ko'ra:

- turli maydonlar bo'yicha shartlar AND, bitta maydon bo'yicha bir nechta shart OR;
- bitta hodisa turida include va exclude birga bo'lsa, exclude ustun;
- shartlar (`is`, `contains`, `begin with`, `end with`, `image` va boshqalar) registrga sezgir emas;
- qoidaga `name` berilsa, qaysi qoida yozuvni keltirganini hodisada ko'rasiz.

```text
<ProcessCreate onmatch="exclude">
  <!-- tor istisno: aniq to'liq yo'l, izohi va egasi bilan -->
  <Image condition="is">C:\Program Files\Vendor\agent.exe</Image>
</ProcessCreate>
```

Sxema versiyasi (`schemaversion`) Sysmon binar versiyasidan alohida, `sysmon -s` joriy sxemani chiqaradi. Konfiguratsiya fayli kod kabi versiyalanadi, sinov hostida tekshiriladi va keyin tarqatiladi.

Filtrning asosiy xavfi: u ma'lumotni hostning o'zida tashlaydi, keyin uni hech kim qaytara olmaydi. Keng exclude (butun `Program Files` yoki "nomida `svchost` bor") shovqinni kamaytiradi va shu bilan birga ko'r joy ochadi. Istisno to'liq yo'l va imkon bo'lsa boshqa maydon bilan bog'lansin, har biriga sabab va qayta ko'rish sanasi yozilsin (36-darsda istisno xavfi).

## Misol: hujjatdan process zanjirigacha

> **Ta'lim maqsadida.** Phishing izi bu yerda faqat himoyachi ko'radigan sintetik log; uni ruxsatsiz bajarish Jinoyat kodeksining 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) va 278-6-moddasi (Zarar keltiruvchi dasturlar) doirasiga tushishi mumkin (kurs talqini). Real buyruq satrlarida shaxsga doir ma'lumot bo'lishi mumkin: faqat vakolat doirasida o'qing. Batafsil: 2-dars.

### Laboratoriyadagi iz

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["phishing-endpoint"] });
const hit = day.of("sysmon").filter((ev) => day.malicious(ev));
const base = (p: unknown) => String(p ?? "-").split("\\").pop();
for (const ev of hit) {
  const d = ev.data;
  console.log(`${soc.time.local(ev.t)} ${ev.host} id=${d.EventID} parent=${base(d.ParentImage)} image=${base(d.Image)}`);
  if (d.CommandLine) console.log("   cmd:", d.CommandLine);
  if (d.TargetObject) console.log("   qiymat:", base(d.TargetObject), "->", base(d.Details));
}
const all = day.of("sysmon").filter((ev) => ev.data.EventID === 1);
const office = all.filter((ev) => /winword\.exe$/i.test(String(ev.data.ParentImage)));
console.log(`process hodisalari: ${all.length}, WINWORD bolalari: ${office.length}`);
```

```text
2026-03-10 10:16:00 ws-117 id=1 parent=explorer.exe image=WINWORD.EXE
   cmd: "WINWORD.EXE" /n "C:\Users\s.toirova\Downloads\varaqa.docm"
2026-03-10 10:16:05 ws-117 id=1 parent=WINWORD.EXE image=powershell.exe
   cmd: powershell.exe -NoProfile -WindowStyle Hidden -EncodedCommand [namuna: olib tashlangan]
2026-03-10 10:16:20 ws-117 id=13 parent=- image=powershell.exe
   qiymat: Yangilovchi -> yangilovchi.exe
process hodisalari: 260, WINWORD bolalari: 1
```

260 ta process yozuvi orasida parent'i `WINWORD.EXE` bo'lgani bitta. Ofis dasturidan PowerShell chiqishi SOC'da keng tarqalgan tekshiriladigan naqsh: hujjat o'quvchi dasturga odatda buyruq qobig'i kerak emas. Bu "har doim zararli" degani emas, ba'zi ichki makro va plaginlar ham shunday qiladi, shuning uchun istisnolar ro'yxati real muhitni ko'rib tuziladi. Uchinchi yozuv (Event ID 13) esa o'sha PowerShell `Run` kalitiga qiymat yozganini ko'rsatadi: bu kirishda avtomatik ishga tushish, ya'ni persistence. Buyruq satridagi kodlangan qism laboratoriyada olib tashlangan; kodlangan matnni ochish 56-darsda.

Model haqida halol gap: laboratoriyadagi Sysmon yozuvlarida `ParentProcessGuid`, `Hashes` va `ParentCommandLine` yo'q, `ParentProcessId` esa tasodifiy va boshqa yozuvlarga ulanmaydi. Haqiqiy Sysmon Event ID 1 da bu maydonlar bor. Shuning uchun zanjirni keyingi blokda qo'lda yasalgan yozuvlarda ko'ramiz.

### PID va ProcessGuid farqi

```soc run
const rows = [
  { g: "g-exp", pg: "g-ui", pid: 1200, ppid: 900, image: "explorer.exe", t: "09:00" },
  { g: "g-upd", pg: "g-svc", pid: 2530, ppid: 700, image: "updater.exe", t: "09:05" },
  { g: "g-word", pg: "g-exp", pid: 2530, ppid: 1200, image: "WINWORD.EXE", t: "10:16" },
  { g: "g-ps", pg: "g-word", pid: 4120, ppid: 2530, image: "powershell.exe", t: "10:16" },
];
const ps = rows[3];
const byPid = rows.filter((r) => r.pid === ps.ppid);
console.log("PID 2530 egalari:", byPid.map((r) => `${r.image} (${r.t})`).join(", "));
console.log("PID bo'yicha birinchi mos:", byPid[0].image);
console.log("GUID bo'yicha:", rows.find((r) => r.g === ps.pg)!.image);
```

```text
PID 2530 egalari: updater.exe (09:05), WINWORD.EXE (10:16)
PID bo'yicha birinchi mos: updater.exe
GUID bo'yicha: WINWORD.EXE
```

PID bo'yicha qidiruv ikki nomzod topadi va birinchisi noto'g'ri: `updater.exe` ertalab tugagan, raqami keyin `WINWORD.EXE` ga berilgan. Tahlilchi "PowerShell'ni yangilash dasturi ishga tushirgan" deb yozsa, hodisa false positive bo'lib yopiladi. GUID bo'yicha javob bitta.

### Filtr nimani tashlaydi

Endi exclude qoidasining narxini o'lchaymiz. Uch xil filtr sinaladi: tor (aniq fayl), o'rta (bitta papka) va keng (butun `Program Files`).

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["phishing-endpoint"] });
const proc = day.of("sysmon").filter((ev) => ev.data.EventID === 1);
const img = (ev: (typeof proc)[number]) => String(ev.data.Image).toLowerCase();
const filters: [string, (s: string) => boolean][] = [
  ["tor: chrome.exe to'liq yo'li", (s) => s.endsWith("\\google\\chrome\\application\\chrome.exe")],
  ["o'rta: Microsoft Office papkasi", (s) => s.includes("\\microsoft office\\")],
  ["keng: Program Files", (s) => s.includes("\\program files\\")],
];
const bad = proc.filter((ev) => day.malicious(ev));
console.log(`filtrsiz: ${proc.length} yozuv, hujum process'lari: ${bad.length}`);
for (const [name, drop] of filters) {
  const kept = proc.filter((ev) => !drop(img(ev)));
  const seen = bad.filter((ev) => kept.includes(ev)).map((ev) => img(ev).split("\\").pop());
  console.log(`${name}: qoldi ${kept.length}, hujumdan ko'rinadi: ${seen.join(", ")}`);
}
```

```text
filtrsiz: 260 yozuv, hujum process'lari: 2
tor: chrome.exe to'liq yo'li: qoldi 231, hujumdan ko'rinadi: winword.exe, powershell.exe
o'rta: Microsoft Office papkasi: qoldi 160, hujumdan ko'rinadi: powershell.exe
keng: Program Files: qoldi 84, hujumdan ko'rinadi: powershell.exe
```

Tor istisno shovqinning bir qismini olib tashlaydi va zanjirni butun qoldiradi. O'rta va keng istisnolar esa `WINWORD.EXE` yozuvini yutadi: PowerShell yozuvi qoladi, lekin uning parent'i haqidagi yozuv yo'q. Parent yo'li Event ID 1 ichida hali ko'rinadi, biroq Word qaysi hujjatni ochgani (`varaqa.docm`) yo'qoladi, va aynan shu dalil phishing xatiga olib boradi. Filtrni tanlashda "necha foiz kamaydi" bilan birga "qaysi savolga javob beradigan yozuv yo'qoldi" so'raladi. Laboratoriyadagi nisbatlar model xususiyati, real hostdagi ulushlar boshqacha bo'ladi.

### Mashq: ajdodlar zanjiri

Sysmon yozuvlaridan bitta process'ning ajdodlarini GUID bo'yicha tiklang.

```soc run
type P = { data: Record<string, unknown> };
const base = (path: unknown) => String(path).split("\\").pop()!.toLowerCase();

function chain(events: P[], guid: string): string[] {
  // TODO: parent'ni ProcessGuid orqali toping
  const out: string[] = [];
  let cur = events.find((e) => e.data.ProcessGuid === guid);
  while (cur && out.length < 10) {
    out.push(base(cur.data.Image));
    const pid = cur.data.ParentProcessId;
    cur = events.find((e) => e.data.ProcessId === pid);
  }
  return out;
}

const proc = (g: string, pg: string, pid: number, ppid: number, image: string): P => ({
  data: { ProcessGuid: g, ParentProcessGuid: pg, ProcessId: pid, ParentProcessId: ppid, Image: image },
});
const events = [
  proc("g-exp", "g-ui", 1200, 900, "C:\\Windows\\explorer.exe"),
  proc("g-upd", "g-svc", 2530, 700, "C:\\Program Files\\Vendor\\updater.exe"),
  proc("g-word", "g-exp", 2530, 1200, "C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE"),
  proc("g-ps", "g-word", 4120, 2530, "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe"),
];
console.log(chain(events, "g-ps").join(" <- "));
```

```soc test
const p = (g: string, pg: string, pid: number, ppid: number, image: string) => ({ data: { ProcessGuid: g, ParentProcessGuid: pg, ProcessId: pid, ParentProcessId: ppid, Image: image } });
check("PID takrorlansa ham to'g'ri parent", () => chain(events, "g-ps").join() === "powershell.exe,winword.exe,explorer.exe");
const other = [p("a", "z", 10, 1, "C:\\x\\services.exe"), p("b", "a", 20, 10, "C:\\x\\Svchost.exe"), p("c", "b", 10, 20, "C:\\x\\cmd.exe")];
check("boshqa ma'lumotda ham ajdodlar tartibi", () => chain(other, "c").join() === "cmd.exe,svchost.exe,services.exe");
check("parent yozuvi yo'q bo'lsa zanjir tugaydi", () => chain([p("x", "yoq", 5, 4, "C:\\a\\b.exe")], "x").join() === "b.exe");
check("topilmagan guid bo'sh massiv", () => chain(events, "yoq-guid").length === 0);
check("halqali ma'lumot to'xtaydi", () => chain([p("m", "n", 1, 2, "C:\\m.exe"), p("n", "m", 2, 1, "C:\\n.exe")], "m").join() === "m.exe,n.exe");
```

## Qachon qo'llamaslik kerak

**Sysmon EDR emas.** U bloklamaydi (fayl bloklaydigan ayrim hodisa turlaridan tashqari), izolyatsiya qilmaydi va alert bermaydi. EDR bor joyda Sysmon'ni ikkinchi manba sifatida qo'shish bir xil ma'lumotni ikki marta saqlash va ikki agentni boqish bo'lishi mumkin: avval qaysi savolga EDR javob bera olmasligini yozing (52-dars).

**Hamma hodisa turini filtrsiz yoqish yaramaydi.** Modul yuklash va process access hodisalari juda ko'p yozadi. Disk, tarmoq va SIEM narxi oshadi, foydali signal ko'milib ketadi. Har hodisa turini qaysi aniqlash yoki tergov savoli uchun yoqayotganingizni yozing (21-dars).

**Tayyor konfiguratsiyani ko'r-ko'rona qo'llamang.** Ochiq konfiguratsiya to'plamlari boshlang'ich nuqta, lekin ularning istisnolari sizning dasturlaringiz uchun emas. Ayniqsa keng exclude'larni bittalab ko'rib chiqing.

**Process telemetriyasi shaxsiy ma'lumotdir.** Buyruq satri va fayl yo'llarida login, fayl nomi, ba'zan mijoz ma'lumoti bo'ladi. "Har ehtimolga hamma xodimning har buyrug'ini yillab saqlash" maqsad va hajm tamoyiliga zid bo'lishi mumkin. Muddatni va kirish huquqini belgilang.

**Sysmon yo'qligidan xulosa qilmang.** "Sysmon'da ko'rinmadi, demak bo'lmagan" xato: filtr, xizmat to'xtashi yoki yetkazish uzilishi ham shunday ko'rinadi. Boshqa manba bilan tekshiring (flow, DNS, proxy, 17-dars).

## Amalda nima qilish kerak

- Har Windows hostda qaysi process manbasi borligini yozing: `4688` (command line policy bilan), Sysmon yoki EDR.
- Sysmon konfiguratsiyasini git'da saqlang, har exclude uchun sabab, egasi va qayta ko'rish sanasi.
- Event ID 1 ni hash bilan, 11 va 13 ni autostart joylari uchun, 3 va 22 ni kamida server va yuqori xavfli stansiyalarda yoqing.
- Qoida va tergovda `ProcessGuid` ishlating, PID'ni faqat boshqa manba bilan moslashda va vaqt bilan birga.
- Event ID 4, 16 va 255 uchun alert, har host uchun jim qolish nazorati.
- Parser XML maydonlariga tayansin, matnli xabarga emas.

## Xulosa

- Sysmon process, fayl, registry, DNS va tarmoq hodisalarini Windows event log'ga yozadi, tahlil qilmaydi.
- Zanjir `ProcessGuid` va `ParentProcessGuid` bilan tuziladi. PID qayta ishlatiladi va noto'g'ri parent berishi mumkin.
- Hash fayl identifikatori, hukm emas. Command line 4688 da alohida policy talab qiladi.
- Exclude include'dan ustun: keng istisno dalilni hostning o'zida tashlab yuboradi va uni qaytarib bo'lmaydi.
- Kuzatuvning o'zini kuzating: xizmat holati, konfiguratsiya o'zgarishi va jim qolgan host.
