---
n: 55
slug: windows-persistence
title: "Windows'da persistence joylarini tekshirish: servislar, vazifalar, Run kalitlari va WMI"
summary: "Windows'da avtomatik ishga tushadigan joylarni himoyachi ko'rigi: servislar (4697), rejalashtirilgan vazifalar (4698), Run va RunOnce kalitlari, Startup papkasi va WMI obunalari. Imzo va yo'l nimani isbotlaydi, qaysi audit yoqiladi, Autoruns va baseline farqi. Laboratoriyada ws-115 inventari va beshta hostga o'rnatilgan bir xil servis."
duration: 55
sources:
  - id: attack-ta0003
    note: "Persistence taktikasi ta'rifi va texnikalar ro'yxati"
  - id: attack-t1547-001
    note: "Run va RunOnce kalitlari, Startup papkasi: foydalanuvchi login qilganda dastur ishga tushadi"
  - id: autoruns
    note: "Avtomatik ishga tushish joylarini ko'rsatish, imzo tekshirish (-s), hash (-h), Microsoft yozuvlarini yashirish (-m)"
  - id: ms-event-4697
    note: "Servis o'rnatilganda yoziladigan hodisa, maydonlar, ishga tushish turi qiymatlari, Audit Security System Extension"
  - id: ms-event-4698
    note: "Vazifa yaratilganda yoziladigan hodisa, Task Content XML, Audit Other Object Access Events"
  - id: ms-run-keys
    note: "Run va RunOnce qachon ishlashi, undov belgisi, 260 belgi chegarasi"
quiz:
  - q: "4697 hodisasida `ServiceStartType` qiymati 3. Bu nimani anglatadi?"
    options:
      - "Servis har yuklanishda o'zi boshlanadi, ya'ni bu aniq persistence yozuvidir"
      - "Servis o'chirilgan holatda ro'yxatga olingan va uni endi ishga tushirib bo'lmaydi"
      - "Qo'lda ishga tushadi: persistence emas, bir martalik bajarish izi bo'lishi ham mumkin"
      - "Servis kernel drayveri sifatida yuklanadi va oddiy process ro'yxatida ko'rinmaydi"
    answer: 2
    explain: "Jadvalda 2 avtomatik, 3 qo'lda, 4 o'chirilgan. Qo'lda ishga tushadigan servis qayta yuklanishda o'zi boshlanmaydi, lekin o'rnatilish fakti baribir tushuntirilishi kerak."
  - q: "Yozuv imzolangan dasturni ko'rsatadi, fayl esa `AppData` ostida. Xulosa?"
    options:
      - "Imzo bor, demak xavfsiz: imzolangan dastur zararli ish qila olmaydi"
      - "`AppData` ostidagi har qanday ishga tushish yozuvi zararli, imzo buni o'zgartirmaydi"
      - "Noshir taniqli bo'lsa, yo'l tekshirilmaydi va yozuv baseline'ga kiradi"
      - "Imzo noshirni ko'rsatadi, niyatni emas; yo'l va noshir kutilganligi tekshiriladi"
    answer: 3
    explain: "Ba'zi qonuniy dasturlar AppData'da turadi, imzolangan vosita ham suiiste'mol qilinishi mumkin. Ikkala belgi birga kontekst bilan o'qiladi."
  - q: "Security logida 4698 umuman yo'q. Tahlilchi nima deb yozishi mumkin emas?"
    options:
      - "\"Bu hostda vazifa yaratilmagani tasdiqlandi\""
      - "\"4698 yozilishi audit siyosatiga bog'liq\""
      - "\"Vazifalar ro'yxati hostning o'zidan tekshirildi\""
      - "\"Audit Other Object Access Events holati aniqlanmadi\""
    answer: 0
    explain: "Audit yoqilmagan bo'lsa hodisa yozilmaydi. Yozuv yo'qligi vazifa yo'qligini isbotlamaydi; hostdagi ro'yxat va fayllar tekshiriladi."
  - q: "Besh hostda bir soat ichida bir xil nomli yangi servis paydo bo'ldi. Eng to'g'ri talqin?"
    options:
      - "Ko'p hostda bir vaqtda chiqqani uchun rasmiy yangilanish, alohida tekshirish shart emas"
      - "Yoyilish bo'lishi mumkin: tiket, o'rnatgan akkaunt, manba va boshqa hostlar tekshiriladi"
      - "Har host alohida alert sifatida yopiladi, chunki 4697 hostlar orasida bog'lanish bermaydi"
      - "Servis nomi bir xil bo'lgani uchun bitta hostni tekshirib, xulosani qolganlariga ko'chirish"
    answer: 1
    explain: "Ommaviylik ikki tomonlama: rasmiy deploy ham, tarqalish ham shunday ko'rinadi. Farqni tiket, akkaunt, yo'l va imzo beradi."
  - q: "Run kaliti `HKCU` ostida. `HKLM` dan farqi nima?"
    options:
      - "`HKCU` yozuvi faqat tizim yuklanganda, hali hech kim login qilmasdan oldin bajariladi"
      - "`HKCU` yozuvi cheklangan huquqda ishlagani uchun persistence vositasi bo'la olmaydi"
      - "Shu foydalanuvchi login qilganda ishlaydi; yozish uchun odatda admin huquqi kerak emas"
      - "Farq faqat saqlanish joyida: ikkalasi ham istalgan foydalanuvchi login qilganda ishlaydi"
    answer: 2
    explain: "Foydalanuvchi o'z daraxtiga yozadi, shuning uchun bu joy oddiy huquq bilan ham ishlatiladi. Tekshiruv barcha foydalanuvchi profillari bo'yicha bo'lishi kerak, faqat joriy sessiya emas."
task:
  title: "Autostart yozuviga ustuvorlik berish"
  prompt: |
    `level(x, changed)` funksiyasini yozing. `x` - yozuv (`kind`, `target`, `signer`), `changed` - baseline'dagi yozuv o'zgarganmi.

    - `"yuqori"`: imzo yo'q va `target` foydalanuvchi yoza oladigan papkada (`Temp`, `AppData`, `ProgramData`, `Users\Public`);
    - `"o'rta"`: yuqoriga tushmaydigan, lekin quyidagilardan kamida bittasi to'g'ri: imzosi yo'q, fayl skript (`.vbs`, `.js`, `.ps1`, `.bat`, `.cmd`, `.hta`) yoki `kind` qiymati `wmi`;
    - `"tekshir"`: qolganlardan o'zgargan yozuv;
    - `"past"`: boshqa hammasi.
  lang: ts
  starter: |
    type Entry = { kind: string; target: string; signer: string | null };

    function level(x: Entry, changed: boolean): string {
      // TODO: yo'l, skript kengaytmasi, WMI va o'zgarishni ham hisobga oling
      return x.signer ? "past" : "yuqori";
    }

    const inv = soc.host.inventory("windows");
    const diff = soc.host.inventoryDiff(inv.baseline, inv.current);
    for (const x of diff.added) console.log(x.name, level(x, false));
    for (const c of diff.changed) console.log(c.after.name, level(c.after, true));
  solution: |
    type Entry = { kind: string; target: string; signer: string | null };

    function level(x: Entry, changed: boolean): string {
      const writable = /\\(temp|appdata|programdata|users\\public)\\/i.test(x.target);
      if (!x.signer && writable) return "yuqori";
      if (!x.signer || /\.(vbs|js|ps1|bat|cmd|hta)$/i.test(x.target) || x.kind === "wmi") return "o'rta";
      return changed ? "tekshir" : "past";
    }

    const inv = soc.host.inventory("windows");
    const diff = soc.host.inventoryDiff(inv.baseline, inv.current);
    for (const x of diff.added) console.log(x.name, level(x, false));
    for (const c of diff.changed) console.log(c.after.name, level(c.after, true));
  solutionNotes: |
    - Tartib muhim: avval eng kuchli birikma, keyin yakka belgilar, oxirida o'zgarish.
    - Yo'l taqqoslashda katta-kichik harf farqlanmaydi.
    - `past` "toza" degani emas: imzolangan yozuv ham egasiz bo'lsa tushuntirilishi kerak.
    - Ustuvorlik faqat tartib beradi; hukm tahlil qiluvchida.
  checklist:
    - "imzosiz va yozsa bo'ladigan papka yuqori"
    - "imzolangan, lekin skript yoki WMI o'rta"
    - "o'zgargan imzolangan yozuv tekshir"
    - "o'zgarmagan imzolangan yozuv past"
---

## Muammo

`ws-115` da antivirus bitta faylni karantinga oldi. Ertasi kuni fayl yana paydo bo'ldi: uni har login'da boshqa bir yozuv qayta yuklab qo'yardi. Faylni o'chirish bilan ish bitmaydi, uni **nima ishga tushirayotganini** topish kerak.

Windows'da bunday joylar ko'p: servis, rejalashtirilgan vazifa, registry kaliti, Startup papkasi, WMI obunasi va yana o'nlab kengaytma nuqtalari. Har birini alohida oynada qo'lda ko'rib chiqish ishonchsiz. Bu darsda himoyachi qaysi joylarni, qaysi hodisalar bilan va qaysi vositada tekshirishini ko'ramiz.

## Asosiy g'oya

54-darsdagi usul o'zgarmaydi: **inventar, baseline, farq va tushuntirish**. Windows'da farqi ikkita. Birinchidan, joylar registry, fayl tizimi, Service Control Manager va WMI omboriga tarqalgan. Ikkinchidan, har yozuv ko'rsatgan binar fayl **raqamli imzo** bilan tekshirilishi mumkin, bu kuchli signal beradi.

| Joy | Qachon ishlaydi | Kim nomidan | Tekshirish hodisasi | ATT&CK |
|---|---|---|---|---|
| Servis | Yuklanishda yoki so'rov bo'yicha | Ko'pincha tizim akkaunti | 4697 (Security) | T1543.003 |
| Rejalashtirilgan vazifa | Jadval yoki hodisa bo'yicha | Vazifada ko'rsatilgan | 4698 | T1053.005 |
| Run va RunOnce, Startup | Foydalanuvchi login qilganda | Foydalanuvchi | Sysmon 12-14, 11 | T1547.001 |
| WMI obunasi | Filtr shartlari bajarilganda | `WmiPrvSe.exe` orqali, yuqori huquq bilan | Sysmon 19-21 | T1546.003 |

Huquq darajasi ham tekshiruv tartibini belgilaydi. Tizim akkaunti bilan ishlaydigan servis yoki yuqori huquqli vazifa yozilishi uchun odatda administrator huquqi kerak, demak bunday begona yozuv faylning o'zidan tashqari ikkinchi muammoni ko'rsatadi: kimdir shu huquqqa ega bo'lgan. Unda savol "faylni qanday o'chiramiz" emas, "qaysi akkaunt ishlatilgan va u yana qayerda amal qiladi" bo'ladi. Foydalanuvchi darajasidagi Run yozuvi esa bitta profil bilan cheklangan bo'lishi mumkin, lekin buni ham taxmin qilmasdan tekshirish kerak.

## Chuqurroq: har joy qanday o'qiladi

### Servislar

Servis `HKLM\SYSTEM\CurrentControlSet\Services` ostida ro'yxatdan o'tadi. Audit Security System Extension yoqilgan bo'lsa, o'rnatilganda Security logida **4697** yoziladi:

| Maydon | Ma'nosi |
|---|---|
| `ServiceName` | Servis nomi |
| `ServiceFileName` | Ishga tushiriladigan fayl to'liq yo'li, parametrlari bilan |
| `ServiceType` | `0x10` - o'z processida ishlaydigan Win32 servis va h.k. |
| `ServiceStartType` | 2 avtomatik, 3 qo'lda, 4 o'chirilgan (0 va 1 drayver uchun) |
| `ServiceAccount` | Qaysi akkaunt ostida ishlaydi |
| `SubjectUserName` | Kim o'rnatgan |

Hodisaning ikki cheklovi bor. U o'rnatish paytidagi holatni yozadi: keyin fayl yo'li yoki akkaunt o'zgartirilsa, yangi 4697 chiqmaydi, buni process va registry telemetriyasi bilan ko'rasiz. Va qo'lda ishga tushadigan (3) servis qayta yuklanishda o'zi boshlanmaydi, ya'ni u persistence emas, bir martalik bajarish bo'lishi mumkin.

### Rejalashtirilgan vazifalar

**4698** (Audit Other Object Access Events) yaratilgan vazifaning nomini va `Task Content` maydonida to'liq XML tavsifini beradi. Eng foydali qismlar: `Actions` (`Exec` ichidagi `Command` va `Arguments`), `Principals` (`UserId`, `RunLevel`), `Triggers` (qachon). Nom tizim vazifasiga o'xshashi hech narsani isbotlamaydi, XML'ni o'qing.

```powershell
Get-ScheduledTask | Where-Object State -ne Disabled
schtasks /query /fo LIST /v
```

### Run kalitlari va Startup papkasi

Foydalanuvchi login qilganda `HKLM` va `HKCU` dagi `...\CurrentVersion\Run` va `RunOnce` qiymatlari bajariladi. `HKCU` yozuvi faqat o'sha foydalanuvchiga tegishli va odatda administrator huquqisiz yoziladi, `HKLM` yozuvi hamma uchun. `RunOnce` bir marta ishlab o'chiriladi (nom boshida undov belgisi bo'lsa, buyruq tugagandan keyin o'chiriladi), shuning uchun u keyingi tekshiruvda ko'rinmasligi mumkin. Har qiymat buyrug'i 260 belgidan oshmaydi. Startup papkasi (foydalanuvchi va umumiy) xuddi shunday ishlaydi.

Tekshiruv **barcha profillar** bo'yicha bo'lishi kerak: tahlilchi o'z sessiyasida `HKCU` ni ko'rsa, faqat o'zini ko'radi. Logda boshqa foydalanuvchining yozuvi `HKU\<SID>\...` ko'rinishida chiqadi.

```powershell
Get-ItemProperty 'HKLM:\Software\Microsoft\Windows\CurrentVersion\Run'
Get-ChildItem "$env:ProgramData\Microsoft\Windows\Start Menu\Programs\StartUp"
```

### WMI obunalari

Uch obyektdan iborat: **filtr** (qaysi hodisa), **consumer** (nima qilinadi) va ularni bog'laydigan **binding**. Ular WMI omborida turadi va ish stansiyasida odatiy inventarda oson o'tib ketadi. Sysmon 19, 20, 21 aynan shu uchtasining ro'yxatdan o'tishini yozadi. Boshqaruv dasturlari ham obuna ishlatishi mumkin, shuning uchun har birini nomi va egasi bilan baseline'ga kiriting.

```powershell
Get-CimInstance -Namespace root\subscription -ClassName __EventFilter
Get-CimInstance -Namespace root\subscription -ClassName __EventConsumer
Get-CimInstance -Namespace root\subscription -ClassName __FilterToConsumerBinding
```

### Autoruns

Sysinternals **Autoruns** ushbu joylarning ko'pini bitta ro'yxatda ko'rsatadi va Microsoft imzosidagi yozuvlarni yashirib, begonalarni ajratishga yordam beradi. Buyruq satri varianti:

```powershell
autorunsc -a * -s -h -c > inventar.csv
```

`-a *` hamma toifalar, `-s` imzoni tekshiradi, `-h` hash qo'shadi, `-c` CSV beradi. `-m` Microsoft yozuvlarini yashiradi. `-v` esa fayl hash'ini VirusTotal'da tekshiradi: bu tashqi xizmatga ma'lumot berish, tashkilot siyosati ruxsat bermasa yoqmang. CSV'ni toza hostdan olingan bilan solishtirib, baseline yuritiladi.

### Imzo va yo'l nimani isbotlaydi

Imzo **kim chiqarganini** va fayl imzolangandan beri o'zgarmaganini tekshiradi. U dastur zararsizligini isbotlamaydi: o'g'irlangan sertifikat, qonuniy boshqaruv vositasini suiiste'mol qilish yoki imzolangan dasturga boshqa argument berish mumkin. Aksincha, imzosiz ichki skript qonuniy bo'lishi mumkin. Shuning uchun uch narsa birga baholanadi: imzo, yo'l (foydalanuvchi yoza oladimi) va egasi.

### Yangi yozuv alertini tekshirish tartibi

"Yangi servis o'rnatildi" alerti katta domenda kuniga bir necha marta chiqadi: yangilanishlar, agentlar, drayverlar. Shuning uchun tartib bo'lsin.

1. **Kim va qachon.** `SubjectUserName` va vaqtni o'sha akkauntning login hodisalari (4624) bilan solishtiring: interaktivmi, tarmoq orqalimi, qaysi manbadan.
2. **Nima.** Fayl yo'li, imzo, hash, fayl yaratilgan vaqt. Servis nomi tizimnikiga o'xshashi ishonch bermaydi.
3. **Tushuntirish.** O'zgarish tiketi yoki deploy jurnali bormi. Administratorning o'zidan so'rash mumkin, lekin javobni yozma oling.
4. **Ishladimi.** Servis ishga tushganmi (buni process telemetriyasidan ko'ring), u nima chaqirgan.
5. **Tarqalish.** Shu nom, yo'l va hash boshqa hostlarda bormi.

Birinchi uch savol tushuntirilsa, alert yopiladi va istisno yoziladi: noshir, yo'l va o'rnatuvchi akkaunt bo'yicha, faqat servis nomi bo'yicha emas. Aks holda hujumchi o'sha nomni ishlatganda qoida jim qoladi.

### Baseline qayerdan olinadi

Toza o'rnatilgan namunaviy mashinadan Autoruns CSV'si, konfiguratsiya boshqaruvi (guruh siyosati, dastur tarqatish tizimi) ro'yxati yoki bir xil roldagi hostlar parkidan stack counting. Har uchalasi ham eskiradi: oylik yangilanishdan keyin hash'lar o'zgaradi. Shu sababli taqqoslashda avval noshir va yo'lni, keyin hash'ni ko'ring. Noshiri o'sha, hash'i o'zgargan tizim fayli navbatga past ustuvorlikda tushadi, noshirsiz yangi yozuv esa birinchi.

Baseline faylining o'zi ham himoyalanadi: tekshirilayotgan hostda saqlanmaydi, o'zgartirish huquqi cheklanadi. Aks holda yozuv qo'shgan odam uni "tasdiqlangan" ro'yxatga ham qo'shadi.

### Olib tashlash va tasdiqlash

Tartib 54-darsdagidek: avval dalil (vazifa XML'i, registry eksporti, fayl nusxasi va hash), keyin hamma topilgan yozuvni birga olib tashlash. Servisda avval to'xtatib, keyin ro'yxatdan o'chirish; vazifada ko'rsatgan faylni ham; WMI'da uchala obyektni. Faqat binding o'chirilsa, filtr va consumer qoladi va qayta bog'lanishi mumkin. Qayta yuklash va yangi login'dan keyin inventarni takror oling: Run yozuvi va vazifa faqat shunda ishga tushishga urinadi.

## Misol: ws-115 va domen bo'ylab servis

> **Ta'lim maqsadida.** Ransomware oldi tarqalish va phishing izlari bu yerda faqat sintetik hodisalar sifatida berilgan. Ruxsatsiz yozuv qo'yish Jinoyat kodeksining 278-4, zararli dastur ishlatish 278-6-moddasiga tushishi mumkin (kurs talqini); foydalanuvchi profillarini vakolat doirasida ko'ring (O'RQ-547, 10-modda, kurs talqini). Batafsil: 2-dars.

```soc run
const h = soc.host;
const inv = h.inventory("windows");
const diff = h.inventoryDiff(inv.baseline, inv.current);
const scored = h.assess(inv.current);
console.log(`${inv.host}: qo'shilgan ${diff.added.length}, o'zgargan ${diff.changed.length}`);
for (const x of diff.added) {
  const a = scored.find((s) => s.name === x.name)!;
  console.log(`+ ${x.kind.padEnd(8)} ${x.name.padEnd(13)} ball ${a.score}: ${a.reasons.join("; ")}`);
}
for (const c of diff.changed) console.log(`~ ${c.after.kind} ${c.after.name}: ${c.fields.join(",")} o'zgargan, noshir ${c.after.signer}`);
```

```text
ws-115: qo'shilgan 4, o'zgargan 1
+ service  WinHelpSvc    ball 2: imzo yo'q; foydalanuvchi yoza oladigan papka
+ run-key  Yangilovchi   ball 2: imzo yo'q; foydalanuvchi yoza oladigan papka
+ task     OneDriveSync  ball 3: imzo yo'q; foydalanuvchi yoza oladigan papka; skript fayl
+ wmi      SysFilter     ball 3: imzo yo'q; foydalanuvchi yoza oladigan papka; WMI obunasi: kam uchraydi
~ task GoogleUpdater: hash o'zgargan, noshir Google LLC
```

To'rt yangi yozuv to'rtta joyda: servis, Run kaliti, vazifa va WMI. Hammasi imzosiz va foydalanuvchi yoza oladigan papkaga ishora qiladi. `GoogleUpdater` noshiri o'zgarmagan, faqat hash o'zgargan, bu yangilanishga o'xshaydi, lekin imzoni diskdagi faylda qayta tekshirish kerak. Bu model `signer` ni tayyor maydon qilib beradi; real tizimda uni `Get-AuthenticodeSignature` yoki Autoruns tekshiradi.

### Park bo'ylab ko'rinish

Endi bitta kunlik logdagi persistence izlarini yig'amiz.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["lateral-ransomware", "phishing-endpoint"] });
const found = soc.host.persistenceEvents(day.events);
for (const e of found) console.log(soc.time.local(e.t), e.host.padEnd(7), e.kind.padEnd(8), e.path.replace(/^HKU\\S-[\d-]+/, "HKU\\<SID>"));
const svc = day.of("windows").filter((e) => e.data.EventID === 4697);
for (const [name, group] of soc.groupBy(svc, (e) => String(e.data.ServiceName))) {
  console.log(`${name}: ${group.length} host, StartType ${group[0].data.ServiceStartType}, kim: ${group[0].data.SubjectUserName}`);
}
```

```text
2026-03-10 01:00:06 ws-101  service  C:\Windows\Temp\whsvc.exe
2026-03-10 01:01:41 ws-102  service  C:\Windows\Temp\whsvc.exe
2026-03-10 01:03:16 ws-110  service  C:\Windows\Temp\whsvc.exe
2026-03-10 01:04:51 ws-115  service  C:\Windows\Temp\whsvc.exe
2026-03-10 01:06:26 fs01    service  C:\Windows\Temp\whsvc.exe
2026-03-10 10:16:20 ws-117  run-key  HKU\<SID>\Software\Microsoft\Windows\CurrentVersion\Run\Yangilovchi
WinHelpSvc: 5 host, StartType 3, kim: a.karimov
```

`WinHelpSvc` besh hostda, olti daqiqadan sal ko'proq oraliqda, bitta `a.karimov` akkaunti bilan o'rnatilgan. Fayl `C:\Windows\Temp` ichida. `StartType` 3, ya'ni qo'lda ishga tushadigan: bu yerda servis birinchi navbatda masofadan bajarish vositasi bo'lib ko'rinadi, lekin u hostlarda qoladi va olib tashlanishi kerak. Run kaliti esa boshqa hodisa, `ws-117` dagi phishingdan keyingi yozuv. Ikkalasini birlashtirib yubormang: host, vaqt va akkaunt har xil.

Modeldagi servis tarqalishi uchun yozma xulosa (o'quv misoli):

```text
Hodisa: WinHelpSvc servisi 5 hostga o'rnatilgan (ws-101, ws-102, ws-110, ws-115, fs01), 01:00-01:06 (Toshkent)
Akkaunt: a.karimov, har hostda 4697 bilan
Fayl: C:\Windows\Temp\whsvc.exe, imzo holati hostda tekshirilmagan
Tushuntirish: tungi deploy tiketi topilmadi
Qaror: eskalatsiya; akkaunt va manba host bo'yicha containment so'raladi
Noma'lum: boshqa hostlarga urinish bo'lganmi, servis nima qilgan
```

Xulosada "persistence" deb yozilmaydi: hozircha dalil masofadan o'rnatish va qo'lda ishga tushadigan servisni ko'rsatadi. Keyingi process va fayl hodisalari uning vazifasini ochadi (61-darsda ransomware signallari).

Model bu kunda 4698 bermaydi. Real tizimda u audit sozlamasiga qarab keladi.

### Mashq: autostart yozuviga ustuvorlik berish

```soc run
type Entry = { kind: string; target: string; signer: string | null };

function level(x: Entry, changed: boolean): string {
  // TODO: yo'l, skript kengaytmasi, WMI va o'zgarishni ham hisobga oling
  return x.signer ? "past" : "yuqori";
}

const inv = soc.host.inventory("windows");
const diff = soc.host.inventoryDiff(inv.baseline, inv.current);
for (const x of diff.added) console.log(x.name, level(x, false));
for (const c of diff.changed) console.log(c.after.name, level(c.after, true));
```

```soc test
const e = (target: string, signer: string | null = "Avtopark MChJ", kind = "service") => ({ kind, target, signer });
const win = soc.host.inventory("windows");
const added = soc.host.inventoryDiff(win.baseline, win.current).added;
check("laboratoriyadagi to'rt yangi yozuv yuqori", () => added.every((x) => level(x, false) === "yuqori"));
check("imzosiz, lekin Program Files ichida: o'rta", () => level(e("C:\\Program Files\\x\\a.exe", null), false) === "o'rta");
check("imzolangan skript va WMI o'rta", () => level(e("C:\\Program Files\\x\\a.PS1"), false) === "o'rta" && level(e("C:\\Program Files\\x\\a.exe", "X", "wmi"), false) === "o'rta");
check("imzolangan, AppData ichida: past", () => level(e("C:\\Users\\u\\AppData\\Local\\a.exe"), false) === "past");
check("o'zgargan imzolangan yozuv tekshir", () => level(e("C:\\Program Files\\x\\a.exe"), true) === "tekshir");
check("imzosiz ProgramData yuqori, o'zgarsa ham", () => level(e("C:\\ProgramData\\a.exe", null), true) === "yuqori");
```

## Qachon qo'llamaslik kerak

**Bitta joyni tekshirib "toza" demang.** Run kalitlari bo'sh bo'lsa ham vazifa yoki WMI yozuvi qolishi mumkin. Aksincha, hamma joyni ko'rsatadigan vosita ham ilova ichidagi yoki yangi kengaytma nuqtasini bilmasligi mumkin.

**Imzosizlikni hukm qilmang.** Ichki skriptlar va eski dasturlar imzosiz. Ularni imzolash yoki hash bilan ro'yxatga olish to'g'riroq (58-dars).

**Faqat hodisa oqimiga tayanmang.** Audit yoqilmaganda yozilgan yozuv logda yo'q. Davriy inventar hodisalarni to'ldiradi.

**Server rolini hisobga olmasdan bitta qoidani hamma joyga qo'llamang.** Domain Controller yoki baza serverida yangi servis oyda bir marta paydo bo'lsa, dasturchi ish stansiyasida esa har kuni bo'lishi mumkin. Birinchisida har o'rnatilish tekshiriladi, ikkinchisida ustuvorlik yo'l va imzoga qarab beriladi. Bir xil chegara bilan ishlansa, yo serverdagi signal shovqin ichida qoladi, yo dasturchi stansiyasi navbatni to'ldiradi. Rol aktivlar ro'yxatidan olinadi (4-dars).

**O'chirishdan oldin dalilni oling.** Servis yoki vazifani darhol o'chirsangiz, XML, buyruq satri va vaqt belgilari yo'qoladi.

**Ommaviy tozalashni ko'r-ko'rona avtomatlashtirmang.** Bir xil nomli qonuniy servis ham o'chib ketishi mumkin; nom emas, yo'l va hash bo'yicha filtrlang.

## Amalda nima qilish kerak

- Audit Security System Extension va Audit Other Object Access Events siyosatini yoqing va hodisalar markazga yetayotganini sinov servisi bilan tekshiring.
- Sysmon yoki EDR'da registry autostart va WMI hodisalarini yig'ing.
- Har rol uchun Autoruns baseline'i: oyda bir va hodisa paytida solishtiring.
- Yangi servis yoki vazifa yozilganda o'zgarish tiketini so'raydigan qoida yozing: `Temp`, `AppData`, `ProgramData` yo'llari ustuvor.
- Topilgan yozuvni butun parkda qidiring va olib tashlashni bir vaqtda rejalang.
- Yozuv qaytadan paydo bo'lsa, uni yaratayotgan processni 53-darsdagi usul bilan toping.

## Xulosa

- Windows persistence: servis, vazifa, Run va Startup, WMI; har birining o'z hodisasi va tekshirish buyrug'i bor.
- 4697 va 4698 audit siyosatiga bog'liq; yozuv yo'qligi hodisa yo'qligi emas.
- `ServiceStartType` 3 qo'lda ishga tushish: persistence bilan bajarishni ajrating.
- Imzo noshirni ko'rsatadi, niyatni emas; yo'l va egasi bilan birga o'qiladi.
- Modelda besh hostdagi bir xil servis bitta hodisaga bog'landi. Keyingi darsda buyruq satrining o'zini tahlil qilamiz.
