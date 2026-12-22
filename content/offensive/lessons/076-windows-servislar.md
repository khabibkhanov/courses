---
n: 76
slug: windows-servislar
title: "Windows: servislar, ruxsatlar va noto'g'ri sozlangan yo'llar"
summary: "Windows servisi imtiyoz xavfiga qanday aylanadi: ishga tushirish akkaunti, servis obyektining DACL'i, binar va kataloglarning ACL'i, qo'shtirnoqsiz yo'l. `ws-103` laboratoriya hostida konfiguratsiya auditi: dalil, haqiqiy daraja, tuzatish, retest va himoyachi loglari (`4697`, `4657`, Sysmon)."
duration: 50
sources:
  - id: ms-service-security
    note: "Servis obyekti uchun kirish huquqlari: SERVICE_CHANGE_CONFIG bajariladigan faylni o'zgartirishga imkon beradi va faqat administratorlarga berilishi kerak; standart DACL"
  - id: ms-icacls
    note: "icacls belgilari: F, M, RX, R, W va meros bayroqlari (OI), (CI), (IO), (NP), (I)"
  - id: ms-createprocess
    note: "lpApplicationName NULL bo'lganda bo'sh joyli qo'shtirnoqsiz yo'l bir necha xil talqin qilinadi; tavsiya qo'shtirnoq"
  - id: attack-t1574
    note: "T1574.009 Path Interception by Unquoted Path, T1574.010 Services File Permissions Weakness, T1574.011 Services Registry Permissions Weakness"
  - id: ms-event-4697
    note: "4697 hodisasi: maydonlari va qachon yoziladi"
quiz:
  - q: "Servis `BinaryPathName` qo'shtirnoqsiz va bo'sh joyli, lekin yo'ldagi barcha kataloglarga faqat administratorlar yoza oladi. Hisobotda eng to'g'ri baho qaysi?"
    options:
      - "Past daraja: hozir amaliy yo'l yo'q, ruxsat o'zgarsa zaiflik; qo'shtirnoqqa olinadi"
      - "Kritik: qo'shtirnoqsiz va bo'sh joyli yo'lning o'zi imtiyoz oshirishni ta'minlaydi"
      - "Topilma emas: kataloglar himoyalangan bo'lsa, uni hisobotga kiritish kerak emas"
      - "Yuqori: servis `LocalSystem` da ishlasa, undagi har qanday kamchilik yuqori bo'ladi"
    answer: 0
    explain: "Qo'shtirnoqsiz yo'lning o'zi yetarli emas: xavf oraliq katalogga imtiyozsiz akkaunt yoza olganda paydo bo'ladi. Gigiena kamchiligi sifatida past daraja bilan yoziladi."
  - q: "Servis yo'li qo'shtirnoqda, binar faqat administratorlarga yoziladi, lekin servis DACL'ida `Authenticated Users` uchun `SERVICE_CHANGE_CONFIG` bor. Nega bu jiddiy?"
    options:
      - "Chunki har qanday foydalanuvchi shu huquq bilan servisni istalgan payt to'xtata oladi"
      - "Chunki servis Auto rejimida bo'lsa, DACL tekshirilmasdan har kimga ochiq bo'ladi"
      - "Chunki bu huquq servis ishga tushiradigan faylni va akkauntni o'zgartirishga imkon beradi"
      - "Chunki `Authenticated Users` domen administratorlarini ham o'z ichiga oladi, xolos"
    answer: 2
    explain: "Microsoft hujjatiga ko'ra bu huquq tizim ishga tushiradigan bajariladigan faylni o'zgartirishga imkon beradi, shuning uchun faqat administratorlarga berilishi kerak. To'xtatish huquqi alohida: SERVICE_STOP."
  - q: "`icacls` chiqishida `BUILTIN\\Users:(OI)(CI)(M)` ko'rindi. Bu nimani anglatadi?"
    options:
      - "Users katalog va ichidagilarni o'qiy hamda ishga tushira oladi, o'zgartira olmaydi"
      - "Users katalogda, ichidagi fayl va kataloglarda o'zgartirish huquqiga ega"
      - "Users to'liq egalik huquqiga ega: fayllarni o'zgartiradi va ACL'ni ham qayta yozadi"
      - "Huquq ichki fayl va kataloglarga meros bo'ladi, shu katalogning o'ziga esa tegishli emas"
    answer: 1
    explain: "M modify degani. (OI) fayllar, (CI) kataloglar merosini bildiradi. (IO) bo'lmagani uchun katalogning o'ziga ham qo'llanadi. To'liq huquq F bilan yoziladi."
  - q: "Kimdir mavjud servisning `ImagePath` qiymatini o'zgartirdi. Qaysi yozuv buni ko'rsatishi mumkin?"
    options:
      - "`4697`: u servis o'rnatilganda ham, mavjud sozlamasi o'zgarganda ham yoziladi"
      - "`4624`: registry qiymatini o'zgartirgan akkaunt logonida qiymat ham qayd etiladi"
      - "Hech qanday: Windows registry qiymati o'zgarishini hodisa sifatida yoza olmaydi"
      - "SACL qo'yilgan kalitda `4657`, yoki Sysmon'ning Event ID 13 yozuvi"
    answer: 3
    explain: "`4697` servis o'rnatilganda yoziladi. Mavjud servis sozlamasi registry'da, shuning uchun uni registry auditi (`4657`, SACL shart) yoki Sysmon'ning registry qiymati hodisasi ko'rsatadi."
  - q: "Servis akkaunti `LocalSystem` emas, `CORP\\svc_backup`. Binarga Users yoza olsa, baho qanday o'zgaradi?"
    options:
      - "Xavf yo'qoladi: akkaunt `LocalSystem` emas, demak imtiyoz oshirish mumkin emas"
      - "Xavf qoladi: kod shu domen akkaunti huquqida ishlaydi va boshqa hostlarga yetishi mumkin"
      - "Xavf servis to'xtatilganda paydo bo'ladi: ishlayotgan binarni keyin almashtirib bo'lmaydi"
      - "Bu yo'l qo'shtirnoqsiz bo'lsagina ahamiyatli, domen akkaunti bahoni o'zgartirmaydi"
    answer: 1
    explain: "Daraja ishga tushirish akkauntining huquqiga bog'liq. Domen service akkaunti host chegarasidan tashqariga chiqadi, shuning uchun uni alohida tekshirish kerak."
  - q: "Auditda xavfli ACL topdingiz. Uni \"isbotlash\" uchun nima qilasiz?"
    options:
      - "Binarni zararsiz fayl bilan almashtirib, servisni qayta ishga tushirib, skrinshot olasiz"
      - "Ruxsatni tasdiqlash uchun tizim katalogiga kichik test fayl yozib, keyin o'chirasiz"
      - "ACL va servis sozlamasini dalil qilib yozasiz; kuchliroq isbot mijoz bilan kelishiladi"
      - "Amalda sinalmagan ACL tasdiqlanmagan hisoblanadi, uni hisobotdan olib tashlaysiz"
    answer: 2
    explain: "Konfiguratsiya auditida ruxsat yozuvining o'zi dalil. Production hostda faylni almashtirish yoki servisni qayta ishga tushirish holatni o'zgartiradi va ishni buzishi mumkin."
task:
  title: "Servis topilmasiga daraja berish"
  prompt: |
    `rate(s)` funksiyasini yozing. U bitta servisning audit ma'lumotini oladi va `"critical"`, `"high"`, `"low"` yoki `"ok"` qaytaradi. Qoidalar shu tartibda:

    1. `changeConfig` ichida administrator bo'lmagan principal bo'lsa (ro'yxat `ADMINS` da): `"critical"`.
    2. `exeWritable` true bo'lsa: ishga tushirish akkaunti `LocalSystem` bo'lsa `"critical"`, aks holda `"high"`.
    3. Yo'l qo'shtirnoqsiz va bo'sh joyli bo'lsa: `writableDirs` bo'sh emas bo'lsa `"high"`, bo'sh bo'lsa `"low"`.
    4. Aks holda `"ok"`.

    Qo'shtirnoqsiz deganda yo'l `"` bilan boshlanmaydi va `.exe` gacha qismida bo'sh joy bor (argumentlardagi bo'sh joy hisoblanmaydi).
  lang: ts
  starter: |
    type Svc = { path: string; startName: string; changeConfig: string[]; exeWritable: boolean; writableDirs: string[] };
    const ADMINS = ["NT AUTHORITY\\SYSTEM", "BUILTIN\\Administrators"];

    function rate(s: Svc): string {
      // TODO: tartib bilan to'rtta qoida
      if (!s.path.startsWith('"') && s.path.includes(" ")) return "critical";
      return "ok";
    }

    console.log(rate({ path: "C:\\Windows\\System32\\spoolsv.exe", startName: "LocalSystem", changeConfig: ["BUILTIN\\Administrators"], exeWritable: false, writableDirs: [] }));
    console.log(rate({ path: "C:\\Program Files\\App\\a.exe", startName: "LocalSystem", changeConfig: [], exeWritable: false, writableDirs: [] }));
  solution: |
    type Svc = { path: string; startName: string; changeConfig: string[]; exeWritable: boolean; writableDirs: string[] };
    const ADMINS = ["NT AUTHORITY\\SYSTEM", "BUILTIN\\Administrators"];

    function rate(s: Svc): string {
      if (s.changeConfig.some((p) => !ADMINS.includes(p))) return "critical";
      if (s.exeWritable) return s.startName === "LocalSystem" ? "critical" : "high";
      const exe = /^(.*?\.exe)/i.exec(s.path)?.[1] ?? s.path;
      if (!s.path.startsWith('"') && exe.includes(" ")) return s.writableDirs.length ? "high" : "low";
      return "ok";
    }

    console.log(rate({ path: "C:\\Windows\\System32\\spoolsv.exe", startName: "LocalSystem", changeConfig: ["BUILTIN\\Administrators"], exeWritable: false, writableDirs: [] }));
    console.log(rate({ path: "C:\\Program Files\\App\\a.exe", startName: "LocalSystem", changeConfig: [], exeWritable: false, writableDirs: [] }));
  solutionNotes: |
    - Konfiguratsiyani o'zgartirish huquqi birinchi: u binar va yo'l holatidan qat'i nazar servisni boshqarishga teng.
    - `exeWritable` da daraja akkauntga bog'liq: LocalSystem butun hostni anglatadi.
    - Bo'sh joy faqat `.exe` gacha qismda tekshiriladi, aks holda `-run` kabi argument yolg'on topilma beradi.
    - Qo'shtirnoqsiz yo'l yozish huquqisiz past daraja: kamchilik bor, hozir yo'l yo'q.
  checklist:
    - "administrator bo'lmagan changeConfig har doim critical"
    - "yoziladigan binar akkauntga qarab critical yoki high"
    - "argumentdagi bo'sh joy qo'shtirnoqsiz yo'l hisoblanmaydi"
    - "qo'shtirnoqsiz yo'l yozish huquqisiz low"
---

## Muammo

Mijoz ofisidagi ish stansiyalaridan biri, `ws-103`, sizga konfiguratsiya auditiga berildi. Skaner hisobotida bir qator "Unquoted Service Path" topilmasi bor, hammasi "High". Tizim administratori ikkitasini ko'rib, "bular yillar davomida shunday turibdi, hech narsa bo'lmagan" deydi. Ikkalasi ham qisman xato. Qo'shtirnoqsiz yo'lning o'zi imtiyoz oshirish emas: kimdir oraliq katalogga yoza olishi kerak. Shu bilan birga, skaner ko'rmaydigan jiddiyroq kamchiliklar bo'lishi mumkin: servis binarini oddiy foydalanuvchi almashtira oladi yoki servisning o'z ruxsat ro'yxati uning sozlamasini o'zgartirishga yo'l qo'yadi.

72-darsda privilege escalation'ni ikki darajada (lokal va domen) ko'rdik, 73-75-darslarda Linux tomonini tekshirdik. Endi Windows tomoni, birinchi mavzu servislar. Sababi oddiy: servis odatda foydalanuvchi kirishidan oldin, ko'pincha `LocalSystem` huquqida ishga tushadi. Uni kim o'zgartira olsa, o'sha huquqni amalda boshqaradi. Bu darsda biz faqat tekshiramiz, dalil yozamiz va tuzatamiz. Topilmani ishlatish qadamlari kursda yo'q.

## Asosiy g'oya

Windows servisi haqida audit to'rt savol beradi:

1. Servis **qaysi akkauntda** ishlaydi? `LocalSystem`, `NT AUTHORITY\NetworkService`, virtual akkaunt yoki domen service akkaunti.
2. Servis obyektini **kim sozlay oladi**? Bu servisning xavfsizlik deskriptoridagi DACL.
3. Ishga tushadigan **fayl va uning kataloglarini kim o'zgartira oladi**? Bu NTFS ACL.
4. **Yo'l qanday yozilgan**? Bo'sh joyli va qo'shtirnoqsiz yo'l bir necha xil talqin qilinishi mumkin.

Har savolning dalili alohida manbadan olinadi, shuning uchun "servis zaif" degan bitta gap yetarli emas. Hisobotda qaysi shart bajarilgani ko'rsatiladi.

### Servis obyektining huquqlari

Fayl kabi servisning ham DACL'i bor. Microsoft hujjatidagi asosiy huquqlar:

| Huquq | Nima beradi |
|---|---|
| `SERVICE_QUERY_CONFIG` | sozlamani o'qish |
| `SERVICE_START`, `SERVICE_STOP` | ishga tushirish va to'xtatish |
| `SERVICE_CHANGE_CONFIG` | sozlamani, shu jumladan bajariladigan faylni o'zgartirish |
| `WRITE_DAC`, `WRITE_OWNER` | DACL yoki egani o'zgartirish |

Standart holatda lokal autentifikatsiyalangan foydalanuvchilar sozlama va holatni o'qiy oladi, lekin o'zgartira olmaydi. `SERVICE_CHANGE_CONFIG` haqida hujjat ochiq aytadi: u tizim ishga tushiradigan faylni almashtirishga imkon bergani uchun faqat administratorlarga berilishi kerak. `WRITE_DAC` va `WRITE_OWNER` bilvosita shunga teng, chunki ularning egasi o'ziga kerakli huquqni qo'shib olishi mumkin. Uchinchi tomon dasturlarining o'rnatuvchilari "xizmatni foydalanuvchi ham qayta ishga tushirsin" degan niyatda keng huquq berib qo'yadi, kerakli narsa esa ko'pi bilan `SERVICE_START` va `SERVICE_STOP` edi.

### Fayl ACL'i va `icacls`

`icacls` huquqlarni qisqa belgilar bilan ko'rsatadi: `F` to'liq, `M` o'zgartirish, `RX` o'qish va bajarish, `R` o'qish, `W` yozish. Qavsdagi bayroqlar merosni bildiradi: `(OI)` fayllarga, `(CI)` kichik kataloglarga o'tadi, `(IO)` yozuv faqat meros uchun (obyektning o'ziga qo'llanmaydi), `(I)` yozuv ota katalogdan meros bo'lib kelgan. Audit uchun savol bitta: administrator bo'lmagan principal (`BUILTIN\Users`, `Authenticated Users`, `Everyone`, keng domen guruhi) `F`, `M` yoki `W` huquqiga egami?

Servis fayllari odatda `C:\Program Files` ostida turadi, chunki u yerga standart holatda oddiy foydalanuvchi yoza olmaydi. Muammo ko'pincha `C:\ProgramData` yoki disk ildizida yaratilgan kataloglarga o'rnatilgan dasturlarda, yoki o'rnatuvchi "yangilanish ishlasin" deb Users'ga `M` bergan joylarda uchraydi.

## Chuqurroq: qo'shtirnoqsiz yo'l va uning sharti

`CreateProcess` hujjati `lpApplicationName` bo'sh bo'lganda va yo'l qo'shtirnoqsiz bo'sh joyga ega bo'lganda tizim qaysi qism dastur nomi ekanini taxmin qilishini tushuntiradi: chapdan boshlab har bo'sh joyda qisqaroq nomni avval sinaydi. Shu sababli `C:\Program Files\...` ko'rinishidagi qo'shtirnoqsiz servis yo'li ko'zlangan fayldan boshqa nomdagi faylga ham mos kelishi mumkin. Tuzatish hujjatda aytilgan: bajariladigan fayl yo'li qo'shtirnoqqa olinadi, argumentlar qo'shtirnoqdan tashqarida qoladi.

Xavf uchun shartlar birga bajarilishi kerak:

- yo'l qo'shtirnoqsiz va `.exe` gacha qismida bo'sh joy bor;
- oraliq kataloglardan biriga imtiyozsiz akkaunt yangi fayl yarata oladi;
- servis yuqoriroq huquqda ishlaydi va keyinroq ishga tushadi.

Ikkinchi shart yo'q bo'lsa, topilma past darajadagi gigiena kamchiligi. Buni hisobotda shunday yozish halol: "hozir amaliy yo'l yo'q, ACL o'zgarsa paydo bo'ladi". Hammasini "High" qilib bergan hisobot mijozning diqqatini haqiqiy muammodan uzoqlashtiradi.

ATT&CK'da bu oila Hijack Execution Flow (T1574) ostida: T1574.009 qo'shtirnoqsiz yo'l, T1574.010 servis fayli ruxsatlari, T1574.011 servis registry ruxsatlari. Oxirgisi alohida eslatmaga loyiq: servis sozlamasi `HKLM\SYSTEM\CurrentControlSet\Services\<nom>` kalitida saqlanadi. Kalitga keng yozish huquqi berilgan bo'lsa, servis DACL'i to'g'ri bo'lsa ham `ImagePath` o'zgartirilishi mumkin. Shuning uchun audit kalit ACL'ini ham ko'radi (laboratoriya modeli buni qamramaydi).

### Ishga tushirish akkaunti

Bir xil kamchilikning ta'siri akkauntga bog'liq. `LocalSystem` hostni to'liq boshqaradi. `NetworkService` yoki virtual akkaunt cheklanganroq, lekin ko'pincha `SeImpersonatePrivilege` kabi huquqlarga ega (77-darsda). Domen akkaunti bilan ishlaydigan servis esa lokal muammoni domen muammosiga aylantiradi: uning paroli hostda saqlanadi va akkaunt boshqa serverlarda ham huquqli bo'lishi mumkin (60 va 72-darslar). Tavsiya: kerakli eng past huquqli akkaunt, iloji bo'lsa gMSA yoki virtual akkaunt.

### Qo'lda tekshirish tartibi

Real hostda egasi yoki auditor quyidagi ma'lumotni faqat o'qib oladi. Buyruqlar himoyachi tomonining kundalik vositalari:

```bash
# servislar, ishga tushirish akkaunti va yo'li (PowerShell)
Get-CimInstance Win32_Service | Select-Object Name, StartName, StartMode, PathName
# katalog va faylning NTFS ruxsatlari
icacls "C:\Program Files\Fleet Tools"
# bitta servisning xavfsizlik deskriptori (SDDL ko'rinishida)
sc.exe sdshow FleetAgent
```

Birinchi buyruq butun ro'yxatni beradi. Uni filtrlab, avval `C:\Windows` dan tashqaridagi yo'llarni, keyin qolganini ko'ring. `sc.exe sdshow` natijasi SDDL satri: unda qaysi SID qaysi huquqqa ega ekani ikki harfli kodlar bilan yozilgan. Uni ko'z bilan o'qishda xato qilish oson, shuning uchun har bir ruxsat beruvchi yozuvdagi SID'ni nomga aylantirib, administrator bo'lmaganlarini alohida ro'yxat qiling. Natijalarni host nomi va sana bilan saqlang: retestda aynan shu ro'yxat bilan solishtirasiz.

Bitta hostdagi topilma ko'pincha shablon muammosi. Agar `FleetAgent` barcha ish stansiyalariga bir xil o'rnatuvchi bilan tarqatilgan bo'lsa, ruxsat ham hamma joyda bir xil bo'ladi. Shuning uchun audit natijasida ikki narsa aniqlanadi: nechta hostda shu servis bor va tuzatish qayerda qilinadi (o'rnatuvchi paket, tarqatish vazifasi yoki GPO). Bitta hostda qo'lda tuzatish qolgan yuztasini ochiq qoldiradi.

## Misol: `ws-103` servislarini tekshirish

> **Ta'lim maqsadida.** Windows hostidagi servis va ACL auditi hamda modeldagi sozlamani tuzatish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda egasining yozma ruxsati va scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

`lab.audit.windows("ws-103")` xotiradagi model: servislar ro'yxati, soddalashtirilgan ACL va registry. Real Windows'da ACE'larning deny yozuvlari va meros tartibi ham hisobga olinadi, model ularni hisoblamaydi. Avval faqat servis kategoriyasini yurgizamiz.

```pt run
const lab = pt.lab();
const win = lab.audit.windows("ws-103");
for (const s of win.services()) {
  const q = lab.audit.isUnquoted(s.binaryPathName) ? "QO'SHTIRNOQSIZ" : "ok";
  console.log(s.name.padEnd(15), s.startName.padEnd(16), q);
}
const rep = win.run({ categories: ["services"] });
for (const f of rep.findings) console.log(f.severity.padEnd(9), f.title);
```

```text
Spooler         LocalSystem      ok
FleetAgent      LocalSystem      QO'SHTIRNOQSIZ
ReportSync      LocalSystem      ok
LabPrintHelper  LocalSystem      ok
BackupAgent     CORP\svc_backup  QO'SHTIRNOQSIZ
critical  xizmat binarini oddiy foydalanuvchi o'zgartira oladi: ReportSync
critical  xizmat konfiguratsiyasini oddiy foydalanuvchi o'zgartira oladi: LabPrintHelper
high      qo'shtirnoqsiz xizmat yo'li: FleetAgent
low       qo'shtirnoqsiz xizmat yo'li: BackupAgent
```

Ikki qo'shtirnoqsiz yo'l bor, lekin darajasi har xil: `FleetAgent` yuqori, `BackupAgent` past. Eng jiddiy ikki topilma esa qo'shtirnoqqa olingan servislarda: `ReportSync` va `LabPrintHelper`. "Unquoted path" qidiradigan tekshiruv ularni umuman ko'rsatmas edi. Endi dalilni o'qiymiz.

```pt run
const lab = pt.lab();
const win = lab.audit.windows("ws-103");
console.log(win.icacls("C:\\Program Files\\Fleet Tools"));
console.log(win.icacls("C:\\ProgramData\\ReportSync\\reportsync.exe"));
const ph = win.services().find((s: { name: string }) => s.name === "LabPrintHelper");
console.log(`LabPrintHelper changeConfig: ${ph.changeConfig.join(", ")}`);
```

```text
C:\Program Files\Fleet Tools NT AUTHORITY\SYSTEM:(OI)(CI)(F)
                             BUILTIN\Administrators:(OI)(CI)(F)
                             BUILTIN\Users:(OI)(CI)(RX)
                             BUILTIN\Users:(OI)(CI)(M)
C:\ProgramData\ReportSync\reportsync.exe NT AUTHORITY\SYSTEM:(OI)(CI)(F)
                                         BUILTIN\Administrators:(OI)(CI)(F)
                                         BUILTIN\Users:(OI)(CI)(RX)
                                         BUILTIN\Users:(M)
LabPrintHelper changeConfig: BUILTIN\Administrators, NT AUTHORITY\Authenticated Users
```

`Fleet Tools` katalogida `BUILTIN\Users` uchun ikki yozuv bor: `RX` va `M`. Ruxsat beruvchi yozuvlar qo'shiladi, shuning uchun amalda `M`. Katalog `FleetAgent` yo'lining o'rtasida turadi, ya'ni qo'shtirnoqsiz yo'l sharti to'liq. `reportsync.exe` faylining o'zida Users uchun `M`: yo'l to'g'ri yozilgani yordam bermaydi. `LabPrintHelper` da esa fayl ham, katalog ham joyida, muammo servis DACL'ida.

### Himoyachi izi

Audit o'qishlari ham iz qoldiradi. Modelda har so'rov EDR hodisasi bo'ladi:

```pt run
const lab = pt.lab();
const win = lab.audit.windows("ws-103");
win.services();
win.icacls("C:\\Program Files\\Fleet Tools");
for (const e of lab.eng.events({ source: "edr" })) console.log(e.time, e.kind, "|", e.data.account, "|", e.data.detail);
```

```text
2026-03-02 09:01 service-query | CORP\audit | xizmatlar ro'yxati
2026-03-02 09:02 acl-read | CORP\audit | icacls C:\Program Files\Fleet Tools
```

Real muhitda o'qish amallarining ko'pi standart sozlamada Security jurnaliga tushmaydi; EDR jarayon ishga tushishini va buyruq satrini ko'radi. Shuning uchun audit akkaunti, vaqt oynasi va manba oldindan kelishiladi: SOC sizning faoliyatingizni begonanikidan ajrata olishi kerak.

### Tuzatish va retest

Tavsiyani modelda qo'llab, qayta tekshiramiz. Real ishda o'zgarishni mijoz jamoasi change jarayoni orqali qiladi, pentester esa retest qiladi.

```pt run
const lab = pt.lab();
const win = lab.audit.windows("ws-103");
console.log("oldin:", win.run({ categories: ["services"] }).findings.length);
win.quoteService("FleetAgent").quoteService("BackupAgent")
  .setAcl("C:\\Program Files\\Fleet Tools", "BUILTIN\\Users", "RX")
  .setAcl("C:\\ProgramData\\ReportSync\\reportsync.exe", "BUILTIN\\Users", "RX")
  .restrictService("LabPrintHelper");
console.log("keyin:", win.run({ categories: ["services"] }).findings.length);
```

```text
oldin: 4
keyin: 0
```

Retest faqat "topilma yo'qoldi" bilan tugamaydi: servislar ishlayaptimi ham tekshiriladi. Users'dan `M` olib tashlansa, o'zini o'zi yangilaydigan dastur buzilishi mumkin. Buni tavsiyada oldindan yozing va test hostda sinashni so'rang.

### Mashq: servisga daraja berish

Audit ma'lumotidan daraja chiqaradigan funksiya yozing. Qoidalar va tartib topshiriq matnida.

```pt run
type Svc = { path: string; startName: string; changeConfig: string[]; exeWritable: boolean; writableDirs: string[] };
const ADMINS = ["NT AUTHORITY\\SYSTEM", "BUILTIN\\Administrators"];

function rate(s: Svc): string {
  // TODO: tartib bilan to'rtta qoida
  if (!s.path.startsWith('"') && s.path.includes(" ")) return "critical";
  return "ok";
}

console.log(rate({ path: "C:\\Windows\\System32\\spoolsv.exe", startName: "LocalSystem", changeConfig: ["BUILTIN\\Administrators"], exeWritable: false, writableDirs: [] }));
console.log(rate({ path: "C:\\Program Files\\App\\a.exe", startName: "LocalSystem", changeConfig: [], exeWritable: false, writableDirs: [] }));
```

```pt test
const base = { path: '"C:\\Program Files\\X\\x.exe"', startName: "LocalSystem", changeConfig: ["BUILTIN\\Administrators"], exeWritable: false, writableDirs: [] as string[] };
check("to'g'ri sozlangan servis ok", () => rate(base) === "ok");
check("keng changeConfig critical", () => rate({ ...base, changeConfig: ["NT AUTHORITY\\Authenticated Users"] }) === "critical");
check("yoziladigan binar: tizim critical, domen akkaunti high", () => rate({ ...base, exeWritable: true }) === "critical" && rate({ ...base, exeWritable: true, startName: "CORP\\svc_backup" }) === "high");
check("qo'shtirnoqsiz yo'l: yozish huquqiga qarab high yoki low", () => {
  const u = { ...base, path: "D:\\Ombor Tizimi\\agent.exe -run" };
  return rate({ ...u, writableDirs: ["D:\\"] }) === "high" && rate(u) === "low";
});
check("argumentdagi bo'sh joy yo'l hisoblanmaydi", () => rate({ ...base, path: "C:\\Apps\\a.exe -mode fast", writableDirs: ["C:\\Apps"] }) === "ok");
```

### Topilmani hisobotga yozish

Yaxshi yozuv administratorga qo'shimcha savol qoldirmaydi. `FleetAgent` uchun matn aniq dalil bilan shunday tuziladi:

```text
Sarlavha:  FleetAgent servis yo'li qo'shtirnoqsiz va oraliq katalog yoziladi (ws-103)
Daraja:    high
Shart:     servis LocalSystem, Auto; C:\Program Files\Fleet Tools da BUILTIN\Users (M)
Dalil:     servis sozlamasi va icacls chiqishi (o'qilgan vaqt bilan)
Tasdiq:    faqat konfiguratsiya o'qildi, fayl yaratilmadi, servis to'xtatilmadi
Tuzatish:  yo'lni qo'shtirnoqqa olish; katalogda Users huquqini RX ga tushirish
Retest:    ikkala shart alohida tekshiriladi; servis ishga tushadi
```

"Tasdiq" qatori muhim: u nima qilinmaganini ham aytadi. Ikki alohida kamchilik (yo'l va katalog ACL'i) bitta topilmada turibdi, chunki xavf ularning birikmasidan. Tuzatishda esa ikkalasi ham so'raladi: faqat qo'shtirnoq qo'yilsa, katalog hamon yoziladi va o'sha katalogdagi boshqa fayllar (masalan kutubxonalar) xavf ostida qoladi.

## Qachon qo'llamaslik kerak

**Production serverda "isbot" uchun faylni almashtirish yoki servisni qayta ishga tushirish.** Konfiguratsiya auditida ACL va sozlamaning o'zi dalil. Qayta ishga tushirish dispetcherlik yoki telemetriya kabi jarayonni to'xtatishi mumkin.

**Ruxsatlarni ommaviy "tozalash".** `C:\ProgramData` ostidagi barcha yozish huquqini bir urinishda olib tashlash dasturlarni buzadi. Avval servis, fayl va zarur huquq ro'yxatini tuzing.

**Skaner chiqishini tekshirmasdan ko'chirish.** Qo'shtirnoqsiz yo'llar ro'yxati eng ko'p shovqin beradigan topilmalardan biri. Har biri uchun yozish huquqini tekshiring.

**Faqat standart servislarni tekshirmaslik yoki faqat ularni tekshirish.** Kamchilik ko'pincha uchinchi tomon agentlari, zaxira va monitoring dasturlarida. Shu bilan birga, ularning vendoriga xabar berish kerak bo'lishi mumkin: mijoz o'zi tuzatgan ACL keyingi yangilanishda qaytadi.

## Himoyachi nuqtai nazaridan

Aniqlash uchun manbalar:

- `4697` (Security, "Audit Security System Extension" subkategoriyasi): yangi servis o'rnatildi; `ServiceName`, `ServiceFileName`, `ServiceAccount` maydonlari. Kutilmagan yo'l yoki `ProgramData`, `Temp` ostidagi fayl tekshirilishi kerak.
- `4657` (registry qiymati o'zgardi): `Services` kalitiga `Set Value` SACL qo'yilgan bo'lsa, `ImagePath` o'zgarishi ko'rinadi.
- `4663` va `4670`: fayl yoki katalogga SACL qo'yilgan bo'lsa, yozish va ruxsat o'zgarishi.
- Sysmon: Event ID 11 (fayl yaratildi) servis kataloglarida, 13 (registry qiymati yozildi), 1 (jarayon yaratildi) servis binarining hash va ota jarayoni bilan.

Mustahkamlash: servislar eng past kerakli akkauntda; binar va kataloglarga yozish faqat administrator va o'rnatuvchi akkauntida; yo'llar qo'shtirnoqda; servis DACL'lari bazaviy holat bilan solishtiriladi; ruxsat etilgan dasturlar siyosati (WDAC yoki AppLocker) begona faylning ishga tushishini qiyinlashtiradi. Hisobotga har topilma uchun yozing: servis nomi, akkaunt, aniq ACL qatori yoki huquq, daraja sababi, tuzatish va retest mezoni.

## Xulosa

- Servis xavfi to'rt savoldan iborat: akkaunt, servis DACL'i, fayl va katalog ACL'i, yo'l yozilishi.
- `SERVICE_CHANGE_CONFIG`, `WRITE_DAC` va `WRITE_OWNER` faqat administratorlarda bo'lishi kerak.
- Qo'shtirnoqsiz yo'l yozish huquqi bilan birga xavfli; yolg'iz o'zi past darajadagi kamchilik.
- Dalil ACL va sozlama; fayl almashtirish yoki servisni qayta ishga tushirish shart emas.
- O'rnatilishni `4697`, o'zgarishni registry va fayl auditi yoki Sysmon ko'rsatadi, va bu audit sozlanmagan bo'lsa iz ham bo'lmaydi.
