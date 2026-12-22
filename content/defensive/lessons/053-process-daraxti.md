---
n: 53
slug: process-daraxti
title: "Process daraxti: kim kimni ishga tushirdi"
summary: "Ota-bola bog'lanishi endpoint tergovining asosi: Sysmon 1, Windows 4688 va auditd yozuvlaridan daraxt yig'ish, PID qayta ishlatilishi sababli yuzaga keladigan xato ota, noodatiy juftliklar va noyoblik bo'yicha sanash. Laboratoriyada bir xil hodisalardan to'g'ri va noto'g'ri daraxtni solishtirasiz."
duration: 50
sources:
  - id: attack-t1059
    note: "Command and Scripting Interpreter: Execution taktikasi va sub-technique'lari (PowerShell, Unix shell va boshqalar)"
  - id: sysmon
    note: "Event ID 1 va 5, ProcessGuid domen bo'ylab noyob ekani va korrelyatsiyani osonlashtirishi"
  - id: ms-event-4688
    note: "New Process ID, Creator Process ID, Creator Process Name (2-versiya) va buyruq satri maydonlari; PID faol processni aniqlaydigan son ekani"
  - id: man-proc
    note: "/proc/PID tuzilmasi; stat maydonlarida ppid va starttime, pid_max tegishli man sahifalarida"
quiz:
  - q: "Loglarda `powershell.exe` ning ota PID'i 5120. Shu hostda 5120 PID'li ikki process bo'lgan: `notepad.exe` (tugagan) va `WINWORD.EXE` (ishlayotgan). Qaysi biri ota?"
    options:
      - "Loglarda birinchi uchragani, ya'ni notepad.exe, chunki u 5120 raqamini oldinroq olgan"
      - "PowerShell boshlanganda tirik turgani, ya'ni WINWORD.EXE (ProcessGuid yanada aniq)"
      - "Ikkalasi ham ota sanaladi: har biri uchun alohida daraxt chizib, ikkalasi tekshiriladi"
      - "Aniqlab bo'lmaydi: PID qayta berilgach, vaqt yordamida ham bog'lab bo'lmaydi"
    answer: 1
    explain: "PID faqat process tirik turganida noyob. Vaqt oralig'i yoki ProcessGuid bog'lanishni aniqlaydi; birinchi uchraganini olish xato ota beradi."
  - q: "`winword.exe > powershell.exe` juftligi alert berdi. Bu nimani isbotlaydi?"
    options:
      - "Host buzilganini isbotlaydi, chunki ofis dasturi hech qachon PowerShell chaqirmaydi"
      - "Hujjatda zararli makro borligini isbotlaydi, chunki boshqa yo'l bilan bunday bog'lanmaydi"
      - "Faqat noodatiy bog'lanishni: buyruq satri, hujjat manbasi va keyingi faoliyat tekshiriladi"
      - "Hech narsani, chunki ikkala dastur ham imzolangan va tizimga qonuniy o'rnatilgan"
    answer: 2
    explain: "Juftlik qoidasi signal. Ofis qo'shimchasi yoki ichki avtomatika ham shunday ko'rinishi mumkin. Imzolangan bo'lishi esa hech narsani oqlamaydi."
  - q: "Daraxtda ildiz tugun yonida \"yaratilish hodisasi yo'q\" yozuvi bor. Bu nimani bildiradi?"
    options:
      - "Ota process loglarda yo'q: oldin boshlangan, filtrlangan yoki yetib kelmagan"
      - "Ota process umuman bo'lmagan, ya'ni bu tugunni operatsion tizim yadrosi bevosita yaratgan"
      - "Ota ataylab yashirilgan, shuning uchun bu yozuv hujumning aniq belgisi hisoblanadi"
      - "Daraxt noto'g'ri yig'ilgan, shuning uchun undagi qolgan bog'lanishlar ham yaroqsiz"
    answer: 0
    explain: "Zanjirning yuqorisi ko'rinmasligi oddiy hol. Buni yozib qo'yish kerak, o'ylab to'ldirmaslik. Xizmat processlari ko'pincha loglashdan oldin boshlanadi."
  - q: "Stack counting'da `explorer.exe > powershell.exe` 6 hostda 18 marta, `php-fpm8.1 > id` bir hostda bir marta uchradi. Ikkinchisi nega birinchi tekshiriladi?"
    options:
      - "Chunki bir marta uchragan juftlikning hujum ekani statistik jihatdan isbotlangan bo'ladi"
      - "Chunki bir necha hostda takrorlangan PowerShell juftligi xavfsiz deb tasdiqlangan sanaladi"
      - "Chunki `id` Linux'da faqat huquq oshirishda ishlatiladi"
      - "Noyob va web server vazifasiga mos emas: bu ustuvorlik beradi, hukm emas"
    answer: 3
    explain: "Noyoblik ko'rib chiqish tartibini belgilaydi. Kontekst (web server nega `id` ishlatadi) qo'shimcha sabab. Noyob narsa zararsiz ham bo'lishi mumkin."
  - q: "Windows 4688 hodisasida `Process Command Line` bo'sh. Eng ehtimoliy sabab?"
    options:
      - "Argumentsiz ishga tushgan: 4688 argumentlarni doim yozadi"
      - "Buyruq satrini yozish alohida siyosat bilan yoqiladi va u standart holatda o'chiq"
      - "Maydon faqat process muvaffaqiyatsiz boshlanganda to'ldiriladi, boshqa hollarda bo'sh"
      - "Sysmon o'rnatilgan hostda Windows takrorlamaslik uchun bu maydonni bo'sh qoldiradi"
    answer: 1
    explain: "Audit Process Creation yoqilgan bo'lsa ham buyruq satri uchun alohida \"Include command line in process creation events\" siyosati kerak. Sysmon bunga ta'sir qilmaydi."
  - q: "Linux'da ota process tugagach, bola process PPID'i o'zgaradi. Tergovga ta'siri?"
    options:
      - "Ta'siri yo'q: yadro asl PPID'ni saqlaydi va `ps` doim haqiqiy yaratuvchini ko'rsatadi"
      - "Ota bilan birga bola ham tugaydi, shuning uchun tirik ro'yxatda yetim process uchramaydi"
      - "Tirik ro'yxat asl yaratuvchini ko'rsatmasligi mumkin; yaratilish logiga tayaniladi"
      - "Audit logdagi eski `ppid` ham yangilanadi, shuning uchun asl zanjirni tiklab bo'lmaydi"
    answer: 2
    explain: "Yetim process boshqa processga (odatda init) o'tkaziladi, shuning uchun hozirgi holat tarixni buzib ko'rsatadi. Yaratilish paytida yozilgan hodisa o'zgarmaydi."
task:
  title: "PID va vaqt bo'yicha otani topish"
  prompt: |
    Loglarda GUID bo'lmaganda ota process PID va vaqt bo'yicha topiladi. `parentOf(list, child)` funksiyasini yozing: `list` - bitta hostdagi processlar (`pid`, `ppid`, `t`, ixtiyoriy `end`, `image`), `child` shu ro'yxatdagi element.

    Ota bo'lishi uchun: `pid` qiymati `child.ppid` ga teng, o'zi `child` emas, `child` dan oldin yoki shu paytda boshlangan va `child.t` paytida hali tugamagan. Bir nechta mos kelsa, eng so'nggi boshlanganini oling. Natija otaning `image` qiymati, topilmasa `null`.
  lang: ts
  starter: |
    type P = { pid: number; ppid: number; t: number; end?: number; image: string };

    function parentOf(list: P[], child: P): string | null {
      // TODO: PID qayta ishlatilishi va vaqtni hisobga oling
      return list.find((p) => p.pid === child.ppid)?.image ?? null;
    }

    const list: P[] = soc.host.procs(soc.host.sampleProcesses());
    const ps = list.find((p) => p.image.endsWith("powershell.exe"))!;
    console.log(parentOf(list, ps));
  solution: |
    type P = { pid: number; ppid: number; t: number; end?: number; image: string };

    function parentOf(list: P[], child: P): string | null {
      let best: P | undefined;
      for (const p of list) {
        if (p === child || p.pid !== child.ppid || p.t > child.t) continue;
        if (p.end !== undefined && p.end < child.t) continue;
        if (!best || p.t > best.t) best = p;
      }
      return best?.image ?? null;
    }

    const list: P[] = soc.host.procs(soc.host.sampleProcesses());
    const ps = list.find((p) => p.image.endsWith("powershell.exe"))!;
    console.log(parentOf(list, ps));
  solutionNotes: |
    - `end` yo'qligi "hali tirik" deb olinadi; bu tugash hodisasi yo'qolgan holatda ham shunday, shuning uchun eng so'nggi boshlanganini tanlash muhim.
    - Vaqt tekshiruvi ikki tomonlama: keyin boshlangan process ota bo'la olmaydi, tugagani ham.
    - GUID bo'lsa undan foydalaning: PID va vaqt taxminiy tiklash usuli.
  checklist:
    - "PID mos va child'ning o'zi emas"
    - "child'dan keyin boshlangan process hisobga olinmaydi"
    - "child boshlanishidan oldin tugagan process hisobga olinmaydi"
    - "bir nechta nomzoddan eng so'nggisi"
    - "topilmasa null"
---

## Muammo

Tunda alert keldi: `ws-102` da `whoami.exe` ishga tushgan. O'zi hech narsa emas, administratorlar kuniga o'nlab marta yozadi. Alertni ma'noli qiladigan savol boshqa: uni **kim** ishga tushirdi, u kimni, va zanjirning boshida nima turibdi. Foydalanuvchi terminalni ochib yozganmi yoki Word hujjati ochilgandan 12 soniya keyin paydo bo'lganmi?

Shoshgan tahlilchi ota PID'ni olib, shu hostda bunday PID'li birinchi processni topadi: `notepad.exe`. "Notepad dan whoami? Tushunarsiz, ehtimol shovqin." Aslida o'sha PID Notepad tugagandan keyin Word'ga berilgan edi. Daraxtning bitta xato bog'lanishi butun xulosani teskarisiga aylantiradi.

## Asosiy g'oya

### Daraxt nima beradi

Operatsion tizimda deyarli har process boshqa process tomonidan yaratiladi. Bu bog'lanishlar daraxt hosil qiladi. Bitta hodisa izolyatsiyada kam narsa aytadi, zanjir esa sababni ko'rsatadi:

```mermaid
flowchart TD
  E["explorer.exe: foydalanuvchi qobig'i"] --> N["notepad.exe (tugagan, pid 5120)"]
  E --> W["WINWORD.EXE hisobot.docx (pid 5120, qayta berilgan)"]
  W --> P["powershell.exe, kodlangan buyruq"]
  P --> I["whoami.exe"]
```

Hujum nuqtayi nazaridan bu muhim, chunki ko'p texnika buyruq interpretatoriga tayanadi. ATT&CK'da bu T1059 (Command and Scripting Interpreter, Execution taktikasi): PowerShell, Windows buyruq qobig'i, Unix shell va boshqalar. Interpretator har yerda bor, shuning uchun uning o'zi belgi emas; kim chaqirgani va nima bergani muhim.

### Uchta manba

| Manba | Yaratilish hodisasi | Ota haqida | Nozik joyi |
|---|---|---|---|
| Sysmon | Event ID 1 (tugash: 5) | `ParentProcessGuid`, `ParentProcessId`, `ParentImage`, `ParentCommandLine` | `ProcessGuid` domen bo'ylab noyob |
| Windows Security | 4688 | `Creator Process ID`, `Creator Process Name` | Buyruq satri alohida siyosat bilan yoqiladi |
| Linux auditd | `execve` yozuvlari | `ppid` | Ota yo'li hamma yozuvda bo'lavermaydi |

4688 da maydon nomlariga e'tibor bering: `New Process ID` yangi processniki, `Creator Process ID` esa uni yaratganniki. `Creator Process Name` hodisaning 2-versiyasida (Windows 10) qo'shilgan. Buyruq satri `Process Command Line` maydoniga "Include command line in process creation events" siyosati yoqilgandagina tushadi, standart holatda u o'chiq.

### PID nima uchun ishonchsiz kalit

PID raqami faqat process tirik turganida uni aniqlaydi. Tugagan process raqami keyinroq boshqasiga beriladi. Linux'da PID'lar `pid_max` chegarasiga yetganda aylanib qayta boshlanadi (standart qiymat 32768, 64-bit tizimda kattaroq qilish mumkin). Demak "PID 5120" emas, **"host + PID + boshlanish vaqti"** processni aniqlaydi. Linux'da boshlanish vaqti `/proc/PID/stat` faylidagi `starttime` maydonida turadi.

Sysmon bu muammoni `ProcessGuid` bilan yechadi: har process uchun domen bo'ylab noyob qiymat. Zanjirni GUID bo'yicha bog'lasangiz, PID takrorlanishi ta'sir qilmaydi.

## Chuqurroq: daraxtni yig'ish va o'qish

### Bog'lash tartibi

1. `ParentProcessGuid` bor bo'lsa, shu bo'yicha.
2. Yo'q bo'lsa, shu hostda `PID == PPID` bo'lgan, boladan oldin boshlangan va bola boshlangan paytda hali tugamagan eng so'nggi process.
3. Ota hodisasi umuman bo'lmasa, "tashqi" tugun: nomi ma'lum, lekin o'zi loglarda yo'q.

Uchinchi holat oddiy. Xizmatlar, qobiq va `php-fpm` kabi demonlar loglash boshlanishidan oldin ishga tushgan bo'ladi. Xulosada "zanjir shu yerda uzilgan" deb yoziladi.

### Noodatiy juftliklar

Ko'p aniqlash qoidasi butun daraxtga emas, ota-bola juftligiga qaraydi:

| Juftlik | Nega qiziq | Qonuniy sabab bo'lishi mumkin |
|---|---|---|
| Ofis dasturi, keyin shell yoki skript xosti | Hujjat ochish buyruq talab qilmaydi | Ofis qo'shimchasi, ichki makro |
| Web server, keyin shell yoki `id`, `uname` | Web jarayoni odatda buyruq ochmaydi | Ilova tashqi dasturni chaqiradi (rasm o'lchami va h.k.) |
| `svchost.exe` ning otasi `services.exe` emas | Nom niqoblangan bo'lishi mumkin | Kam, har birini tekshiring |
| Vaqtinchalik papkadagi dastur, keyin tiklash vositasi | Zaxirani nishonga olish belgisi | O'rnatgich yoki zaxira agenti |

Jadvalning o'ng ustuni muhim: har qoidaning qonuniy holati bor va istisno aniq juftlik, host va sabab bilan yoziladi. "PowerShell ishlatadigan hamma narsani e'tiborsiz qoldirish" istisno emas, ko'r joy.

### Stack counting

Butun parkdagi juftliklarni sanab, eng kam uchraydiganlarini ko'rish **stack counting** deyiladi. G'oya: oddiy ish minglab marta takrorlanadi, g'ayritabiiy zanjir esa bir-ikki hostda. Bu qoida yozilmagan xulqni topishga yordam beradi (hunting, 78-81 darslar). Kamchiligi: hujum ko'p hostga tarqalsa, u "oddiy"ga aylanib qoladi, va yangi qonuniy dastur ham noyob ko'rinadi.

### Daraxtdan nima o'qiladi

Zanjir topilgach, har tugun uchun to'rt narsa yoziladi:

- **Vaqt.** Hujjat ochilishi va bola process orasidagi soniyalar avtomatik ishga tushishga ishora qiladi; bir necha daqiqa esa foydalanuvchi harakati ham bo'lishi mumkin. Bu dalil emas, gipoteza.
- **Foydalanuvchi.** Bola boshqa akkaunt ostida ishlasa (`SYSTEM`, xizmat akkaunti), huquq qanday o'zgarganini tekshiring.
- **Yo'l va buyruq satri.** Tizim nomli fayl `C:\Windows\System32` dan tashqarida bo'lsa, bu alohida belgi.
- **Keyingi faoliyat.** Shu processlar tarmoqqa ulangan yoki fayl yozganmi (Sysmon 3 va 11).

`whoami` kabi bolalar ko'pincha razvedka izi: kim sifatida ishlayotganini bilish. Lekin administrator skriptlarida ham aynan shunday.

### Yozma xulosa namunasi

Daraxtdan chiqqan natija keyingi odam qayta yig'masdan tushunadigan bo'lsin. Laboratoriyadagi `ws-102` zanjiri uchun (o'quv misoli):

```text
Host: ws-102, akkaunt: u.sobirov
Zanjir: explorer.exe > WINWORD.EXE (hisobot.docx) > powershell.exe > whoami.exe
Tasdiqlangan: to'rt bo'g'in ProcessGuid bo'yicha bog'langan
Belgilar: ofis dasturidan PowerShell, yashirin oyna, kodlangan argument
Noma'lum: hujjat qayerdan kelgan, PowerShell tarmoqqa ulanganmi
Keyingi qadam: pochta va brauzer loglari, shu hostning tarmoq hodisalari
```

"Buzilgan" degan so'z yo'q: zanjir shubhali xulqni tasdiqlaydi, oqibatni esa keyingi tekshiruv ko'rsatadi.

### Tirik hostda tekshirish

Log tarixni beradi, tirik hostdagi ro'yxat esa hozirgi holatni. Linux serverda ikkalasini solishtirish foydali:

```bash
ps -eo pid,ppid,user,lstart,cmd --forest
ls -l /proc/4242/exe
cat /proc/4242/stat
```

Birinchi buyruq daraxtni boshlanish vaqti bilan ko'rsatadi, ikkinchisi process qaysi fayldan ishlayotganini, uchinchisidagi `ppid` va `starttime` maydonlari esa bog'lanishni aniqlaydi (4242 o'rniga tekshirilayotgan PID). Ikki cheklov bor. Tugagan process bu yerda yo'q. Ota tugagan bo'lsa, yetim bola boshqa processga (odatda `init`) o'tkaziladi, shuning uchun hozirgi `ppid` asl yaratuvchini ko'rsatmasligi mumkin. Tergovda tirik holatni yozib oling, lekin zanjirni yaratilish paytidagi loglardan tiklang.

### Log to'liqligi

Daraxt faqat kelgan hodisalardan quriladi. Uchta bo'shliq tez-tez uchraydi:

- **Loglash keyin yoqilgan.** Uzoq ishlayotgan demonlarning yaratilish yozuvi yo'q.
- **Filtr.** Shovqinni kamaytirish uchun ba'zi dasturlar chiqarib tashlangan bo'lsa, ularning bolalari "yetim" ko'rinadi.
- **Yo'qolgan yozuv.** Yetkazishdagi uzilish yoki to'lib qolgan bufer. Sog'liq tekshiruvisiz buni sezmaysiz (30-dars).

Shuning uchun tergov yozuvida zanjirning qaysi qismi log bilan tasdiqlangan, qaysi qismi taxmin ekanini ajrating: "PowerShell otasi Word (GUID bo'yicha, tasdiqlangan); Word'ni kim ochgani: hodisa yo'q, pochta logidan tekshiriladi".

### Buyruq satri va ota bir-birini to'ldiradi

Juftlik qoidasi argumentlarsiz shovqinli, argument qoidasi esa otasiz ko'r. `powershell.exe -File C:\it\inventory.ps1` ko'p hostda `explorer.exe` yoki rejalashtiruvchidan boshlanishi normal; aynan shu dastur `WINWORD.EXE` ostidan kodlangan argument bilan boshlansa, ikki signal birlashadi. Buyruq satri tahlili alohida mavzu (56-dars).

## Misol: ikki xil daraxt

> **Ta'lim maqsadida.** Phishing, web shell va ransomware izlari bu yerda faqat sintetik loglar sifatida berilgan. Ruxsatsiz kirish Jinoyat kodeksining 278-2, shifrlash 278-4-moddasiga tushishi mumkin (kurs talqini); process loglarida shaxsga doir ma'lumot bor, ularni vakolat doirasida ko'ring (O'RQ-547, 10-modda, kurs talqini). Batafsil: 2-dars.

`soc.host.sampleProcesses()` da PID 5120 ataylab ikki marta ishlatilgan. Daraxtni chizib, `whoami.exe` ning ajdodlarini ikki usulda topamiz.

```soc run
const h = soc.host;
const events = h.sampleProcesses();
h.printTree(h.tree(events).roots);
const whoami = h.procs(events).find((p) => p.image.endsWith("whoami.exe"))!;
const chain = (list: typeof events, by: "auto" | "pid-naive") =>
  h.ancestors(list, whoami.id, { by }).map((n) => n.image.split("\\").pop()).join(" > ");
const noGuid = events.map((e) => {
  const data = { ...e.data };
  delete data.ProcessGuid;
  delete data.ParentProcessGuid;
  delete data.ParentImage;
  return { ...e, data };
});
console.log("GUID bilan:    ", chain(events, "auto"));
console.log("PID va vaqt:   ", chain(noGuid, "auto"));
console.log("faqat PID:     ", chain(noGuid, "pid-naive"));
```

```text
userinit.exe [ws-102 pid=900] (yaratilish hodisasi yo'q)
  explorer.exe [ws-102 pid=4000]  explorer.exe
    notepad.exe [ws-102 pid=5120]  notepad.exe
    WINWORD.EXE [ws-102 pid=5120]  "WINWORD.EXE" /n hisobot.docx
      powershell.exe [ws-102 pid=6010]  powershell.exe -NoProfile -WindowStyle Hidden -EncodedCommand RwBlAHQALQBEAGEAdA
        whoami.exe [ws-102 pid=6200]  whoami.exe
GUID bilan:     userinit.exe > explorer.exe > WINWORD.EXE > powershell.exe > whoami.exe
PID va vaqt:    explorer.exe > WINWORD.EXE > powershell.exe > whoami.exe
faqat PID:      explorer.exe > notepad.exe > powershell.exe > whoami.exe
```

Ikkinchi va uchinchi qatorda `userinit.exe` yo'q: ota nomi maydoni olib tashlangani uchun "tashqi" tugun yaratilmaydi. Uchinchi qator xato: zanjirga `notepad.exe` kirib qoldi va Word butunlay yo'qoldi, ya'ni hujjat bilan bog'liqlik ko'rinmaydi. Ikkinchi qator ota nomi va GUID'siz ham vaqt oralig'i yordamida to'g'ri javob berdi. Lekin bu tugash hodisasiga (Sysmon 5) bog'liq: u yo'qolsa, natija kafolatlanmaydi.

### Parkdagi juftliklar

Endi uchta ssenariy aralashgan bir kunlik logdan qoida topganlarini va noyob juftliklarni ko'ramiz.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["phishing-endpoint", "web-shell", "lateral-ransomware"] });
for (const s of soc.host.unusual(day.events)) console.log(`${s.rule.padEnd(13)} ${s.host.padEnd(9)} ${s.parent} > ${s.child}`);
console.log("");
soc.table(soc.host.pairs(day.events).filter((p) => p.hosts <= 6), ["pair", "count", "hosts"]);
```

```text
temp-shadow   fs01      whsvc.exe > vssadmin.exe
web-shell     dev-panel php-fpm8.1 > id
web-shell     dev-panel php-fpm8.1 > uname
web-shell     dev-panel php-fpm8.1 > cat
web-shell     dev-panel php-fpm8.1 > ps
office-shell  ws-117    WINWORD.EXE > powershell.exe

 pair                          | count | hosts
-------------------------------+-------+-------
 php-fpm8.1 > cat              | 1     | 1
 php-fpm8.1 > id               | 1     | 1
 php-fpm8.1 > ps               | 1     | 1
 php-fpm8.1 > uname            | 1     | 1
 whsvc.exe > vssadmin.exe      | 1     | 1
 winword.exe > powershell.exe  | 1     | 1
 ? > systemctl                 | 4     | 2
 explorer.exe > powershell.exe | 18    | 6
```

Qoidalar uch xil holatni ko'rsatdi: vaqtinchalik papkadagi dastur tiklash vositasini chaqirgan (`fs01`), web server ostidan to'rt buyruq (`dev-panel`) va Word'dan PowerShell (`ws-117`). Noyoblik jadvali ham aynan shularni bir hostli qatorlar sifatida ko'rsatadi. Bunga qo'shimcha `explorer.exe > powershell.exe` 6 hostda uchragan: bu administratorlar va oddiy ishlar, qoida uni ko'rsatmaydi.

Web shell qatorlarida daraxt tepasi "tashqi" bo'ladi: `auditd` faqat ota yo'lini (`php-fpm8.1`) beradi, `php-fpm` qachon boshlangani loglarda yo'q. Model soddalashtirilgan: real tizimda zanjirda `sh` yoki boshqa oraliq process ham bo'lishi mumkin.

### Mashq: PID va vaqt bo'yicha otani topish

Starter birinchi mos PID'ni oladi, shu sababli qayta ishlatilgan PID'da xato qiladi.

```soc run
type P = { pid: number; ppid: number; t: number; end?: number; image: string };

function parentOf(list: P[], child: P): string | null {
  // TODO: PID qayta ishlatilishi va vaqtni hisobga oling
  return list.find((p) => p.pid === child.ppid)?.image ?? null;
}

const list: P[] = soc.host.procs(soc.host.sampleProcesses());
const ps = list.find((p) => p.image.endsWith("powershell.exe"))!;
console.log(parentOf(list, ps));
```

```soc test
const p = (pid: number, ppid: number, t: number, image: string, end?: number) => ({ pid, ppid, t, image, end });
const real = soc.host.procs(soc.host.sampleProcesses());
const pw = real.find((x) => x.image.endsWith("powershell.exe"))!;
check("sample: PowerShell otasi Word", () => String(parentOf(real, pw)).endsWith("WINWORD.EXE"));
const a = p(10, 1, 100, "eski", 150), b = p(10, 1, 200, "yangi"), c = p(20, 10, 210, "bola");
check("tugagan eski process ota emas", () => parentOf([a, b, c], c) === "yangi");
check("keyin boshlangan process ota emas", () => parentOf([p(10, 1, 300, "kech"), a, c], c) === null);
check("tugash hodisasi yo'qolsa eng so'nggisi", () => parentOf([p(10, 1, 100, "birinchi"), p(10, 1, 200, "ikkinchi"), c], c) === "ikkinchi");
check("ota yo'q bo'lsa null", () => parentOf([c], c) === null);
```

## Qachon qo'llamaslik kerak

**Daraxt hamma narsani ko'rsatmaydi.** Bitta process ichida bajariladigan harakatlar (kutubxona yuklanishi, xotiradagi kod, PowerShell ichidagi funksiyalar) yangi process yaratmaydi. Daraxt jim bo'lsa ham faoliyat bo'lishi mumkin.

**Ota-bola bog'lanishi ishonchsiz bo'lishi mumkin.** Ba'zi holatlarda process boshqa xizmat orqali ishga tushadi: rejalashtirilgan vazifa, WMI yoki masofadan boshqaruv. U yerda ko'rinadigan ota haqiqiy buyruqchi emas, faqat ijrochi. Sababni topish uchun login va tarmoq hodisalarini qo'shing.

**Juftlik qoidasini yagona himoya qilmang.** Ro'yxatdagi dasturlar nomi o'zgarishi mumkin, qoida esa nom va yo'lga qaraydi. Uni hash, imzo va xulq belgilari bilan to'ldiring.

**Noyoblik hukm emas.** Yangi ichki skript birinchi kuni parkda yagona bo'ladi. Aksincha, keng tarqalgan hujum "oddiy" ko'rinadi.

**Vositaning chizgan daraxtiga ko'r-ko'rona ishonmang.** EDR konsoli ham, SIEM'dagi vizualizatsiya ham bir xil muammoga duch keladi: identifikator yo'q bo'lsa, ular ham taxmin qiladi, yetishmagan bo'g'inni esa ko'pincha ko'rsatmaydi. Muhim xulosa oldidan asosiy bog'lanishni xom hodisalarda tekshiring: identifikator, vaqt va host mos keladimi. Ayniqsa turli manbadan (Sysmon va 4688) yig'ilgan zanjirlarda bitta process ikki marta sanalishi mumkin, chunki bitta yaratilish ikkalasida ham yoziladi.

**Buyruq satrlarini keraksiz ko'paytirmang.** Ularda parol va token bo'lishi mumkin. Kirishni cheklang va maxfiy argument uzatadigan skriptlarni tuzating.

## Amalda nima qilish kerak

- Sysmon yoki EDR process hodisalari `ProcessGuid` kabi barqaror identifikator bilan kelishini tekshiring; 4688 ishlatsangiz buyruq satri siyosatini va uning maxfiylik oqibatini ko'rib chiqing.
- Process tugash hodisalarini ham yig'ing: ularsiz PID bo'yicha bog'lash xato beradi.
- Alert izohiga to'liq zanjirni, har tugunning vaqti va akkaunti bilan yozing; uzilgan joyni "noma'lum" deb belgilang.
- Juftlik qoidalarining har istisnosiga host, egasi va muddat qo'ying.
- Oyda bir marta parkdagi noyob juftliklarni ko'rib chiqing va natijani qoida yoki istisnoga aylantiring.
- Bolalar `SYSTEM` yoki `root` ostida, otasi foydalanuvchi dasturi bo'lsa, huquq o'zgarishini eskalatsiya qiling.

## Xulosa

- Bitta process alerti zanjirsiz kam ma'noli; ota-bola bog'lanishi sababni ko'rsatadi.
- PID qayta beriladi: bog'lashni `ProcessGuid` yoki PID va vaqt oralig'i bilan qiling.
- Modelda faqat PID bo'yicha bog'lash Word'ni zanjirdan yo'qotib, `notepad.exe` ni ota qilib ko'rsatdi.
- Juftlik qoidalari va stack counting signal beradi; qonuniy holat va istisno tartibi bilan ishlaydi.
- Daraxt process yaratmaydigan harakatni ko'rmaydi. Keyingi darslar qayta ishga tushishdan keyin qoladigan joylarni (persistence) tekshiradi.
