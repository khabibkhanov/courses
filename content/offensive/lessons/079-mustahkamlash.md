---
n: 79
slug: mustahkamlash
title: "Mustahkamlash: CIS Benchmarks va avtomatik tekshiruv"
summary: "Audit topilmalarini doimiy holatga aylantirish: CIS Benchmarks profillari, CIS Controls 4 va 7, bazaviy konfiguratsiya, istisno reestri va drift. `ws-103` va `app01` da avtomatik tekshiruv, tuzatish, retest va ball nega yolg'on xotirjamlik berishi mumkinligi."
duration: 45
sources:
  - id: cis-benchmarks
    note: "Konsensus asosida ishlab chiqiladigan konfiguratsiya tavsiyalari; CIS Benchmarks FAQ: Level 1, Level 2 va STIG profillari"
  - id: cis-controls
    note: "CIS Controls v8.1: Control 4 Secure Configuration of Enterprise Assets and Software, Control 7 Continuous Vulnerability Management"
  - id: nist-800-123
    note: "Serverni himoyalash: xavfsizlik nazoratlarini tanlash, joriy etish va saqlab turish"
quiz:
  - q: "Benchmark natijasi 90%. O'tmagan bitta band: oddiy foydalanuvchi yuqori huquqli vazifa skriptini o'zgartira oladi. Hisobotda nima yoziladi?"
    options:
      - "Host yaxshi holatda: 90% yuqori natija, bitta band umumiy bahoni o'zgartirmaydi"
      - "Ball bilan birga shu band ta'siri va darajasi ko'rsatilgan kritik topilma qilib beriladi"
      - "Ball 100% ga yetmaguncha hisobot berilmaydi, avval barcha bandlar tuzatiladi"
      - "Band ball hisobiga kirgani uchun uni alohida topilma qilib yozish shart emas"
    answer: 1
    explain: "Ball bandlarni teng sanaydi, xavf esa teng emas. Daraja va ta'sir alohida beriladi."
  - q: "CIS Benchmark Level 2 profili haqida nima to'g'ri?"
    options:
      - "Xavfsizlik ustuvor muhitlar uchun: sinovsiz qo'llansa ishga ta'sir qilishi mumkin"
      - "Barcha hostlar uchun majburiy boshlang'ich daraja: avval u, keyin Level 1 qo'llanadi"
      - "Level 1 o'rnini bosadigan yumshoqroq profil: eski ilovalari bor muhitlarga mo'ljallangan"
      - "Linux serverlari uchun profil: Windows hostlarida faqat Level 1 bandlari mavjud"
    answer: 0
    explain: "CIS FAQ'ga ko'ra Level 1 tez joriy etiladigan asosiy tavsiya, Level 2 esa defense in depth va nojo'ya ta'sirga ega bo'lishi mumkin."
  - q: "Bir band ilovani buzadi. To'g'ri yondashuv qaysi?"
    options:
      - "Bandni tekshiruv ro'yxatidan jimgina olib tashlab, ball toza chiqishini ta'minlash"
      - "Bandni majburan qo'llab, ilovani mos kelmaydigan dastur sifatida serverdan o'chirish"
      - "Istisnoni sababi, egasi, kompensatsiya va ko'rib chiqish sanasi bilan yozish"
      - "Natijani qo'lda pass deb belgilab, izohni administratorning shaxsiy qaydida qoldirish"
    answer: 2
    explain: "Istisno qaror: kim qabul qildi, qoldiq xavf nima, qachon qayta ko'riladi. Jimgina o'chirish auditni yolg'onga aylantiradi."
  - q: "Hostlar bir oy oldin to'liq mos edi, bugun uchtasida UAC so'rovi o'chiq. Bu nima va nima qilinadi?"
    options:
      - "Benchmark vositasining xatosi: qayta ishga tushirib, natija o'zgarishini kutish kerak"
      - "Yangi zaiflik (CVE): vendor yamog'i chiqquncha uch hostni tarmoqdan uzib qo'yiladi"
      - "Oy davomidagi normal o'zgarish: keyingi yillik auditda hisobga olinsa yetarli"
      - "Konfiguratsiya drifti: o'zgarish manbasini topib tuzatish va davriy tekshiruv qo'yish"
    answer: 3
    explain: "Bazaviy holatdan og'ish drift. Faqat registry'ni qaytarish yetmaydi, o'zgarish manbasi tuzatiladi."
  - q: "Avtomatik tekshiruv vositasi production serverda ishlatiladi. Oldindan nima kelishiladi?"
    options:
      - "Alohida kelishuv shart emas: vosita sozlamalarni o'qiydi va hech narsani o'zgartirmaydi"
      - "Ruxsat, scope, audit akkaunti huquqi, vaqt oynasi va natijalar saqlanishi"
      - "Vosita versiyasi va benchmark profili kelishilsa, qolgani administratorning ishi"
      - "Hisobot formati va topshirish sanasi, chunki tekshiruvning o'zi serverga ta'sir qilmaydi"
    answer: 1
    explain: "Tekshiruv ko'pincha yuqori huquq bilan ishlaydi va natijasi hostning zaif joylari xaritasi. Bu ma'lumot va akkaunt himoyalanishi kerak."
  - q: "Retest'da topilma yo'qoldi. Uni yopishdan oldin yana nima kerak?"
    options:
      - "Xizmat ishlashini va tuzatish doimiy manbaga kiritilganini tekshirish"
      - "Tizim administratorining tuzatish bajarilgani haqidagi og'zaki tasdig'ini olish"
      - "Hostni noldan qayta o'rnatib, topilma yana paydo bo'lishini bir oy davomida kutish"
      - "Boshqa hech narsa: topilma chiqmagani uni darhol yopish uchun yetarli dalildir"
    answer: 0
    explain: "Bir hostda qo'lda qilingan tuzatish keyingi o'rnatishda yo'qoladi; buzilgan xizmat esa tuzatishni orqaga qaytarishga majbur qiladi."
task:
  title: "Istisnolarni hisobga oladigan baho"
  prompt: |
    `assess(rows, exceptions, today)` funksiyasini yozing. `rows` - tekshiruv natijalari `{ id, result: "pass" | "fail", severity }`. `exceptions` - `{ id, owner, until }` (`until` `YYYY-MM-DD`). Qaytaring: `{ score, open }`.

    - Istisno faqat `owner` bo'sh bo'lmasa va `until >= today` bo'lsa amal qiladi.
    - Amaldagi istisnoli `fail` band baho hisobidan chiqariladi (na suratga, na maxrajga kiradi).
    - `score` = o'tgan bandlar / hisobdagi bandlar, foizda yaxlitlangan; hisobda band bo'lmasa 0.
    - `open` = istisnosiz `fail` bandlar id'lari, `severity` bo'yicha (`critical`, `high`, `medium`, `low`) tartiblangan.
  lang: ts
  starter: |
    type Row = { id: string; result: "pass" | "fail"; severity: "critical" | "high" | "medium" | "low" };
    type Exc = { id: string; owner: string; until: string };

    function assess(rows: Row[], exceptions: Exc[], today: string): { score: number; open: string[] } {
      // TODO: istisnoning amal qilishi, baho va tartib
      const passed = rows.filter((r) => r.result === "pass").length;
      return { score: Math.round((passed / rows.length) * 100), open: rows.filter((r) => r.result === "fail").map((r) => r.id) };
    }

    console.log(JSON.stringify(assess([{ id: "A", result: "pass", severity: "low" }, { id: "B", result: "fail", severity: "high" }], [], "2026-03-06")));
  solution: |
    type Row = { id: string; result: "pass" | "fail"; severity: "critical" | "high" | "medium" | "low" };
    type Exc = { id: string; owner: string; until: string };

    function assess(rows: Row[], exceptions: Exc[], today: string): { score: number; open: string[] } {
      const ORDER = ["critical", "high", "medium", "low"];
      const excused = (r: Row) => r.result === "fail" && exceptions.some((e) => e.id === r.id && e.owner !== "" && e.until >= today);
      const counted = rows.filter((r) => !excused(r));
      const passed = counted.filter((r) => r.result === "pass").length;
      return {
        score: counted.length ? Math.round((passed / counted.length) * 100) : 0,
        open: counted.filter((r) => r.result === "fail").sort((a, b) => ORDER.indexOf(a.severity) - ORDER.indexOf(b.severity)).map((r) => r.id),
      };
    }

    console.log(JSON.stringify(assess([{ id: "A", result: "pass", severity: "low" }, { id: "B", result: "fail", severity: "high" }], [], "2026-03-06")));
  solutionNotes: |
    - Muddati o'tgan yoki egasiz istisno yo'q hisoblanadi: band yana ochiq.
    - ISO sana satrlari leksik solishtirilsa to'g'ri tartib beradi.
    - Istisnoli band "pass" emas, hisobdan chiqadi; hisobotda ular alohida ro'yxat bo'lishi kerak.
  checklist:
    - "muddati o'tgan istisno ishlamaydi"
    - "egasiz istisno ishlamaydi"
    - "open daraja bo'yicha tartiblangan"
    - "hisobda band bo'lmasa score 0"
---

## Muammo

Audit tugadi: `ws-103` va `app01` bo'yicha o'nlab topilma, administratorlar ularni bir haftada tuzatdi, retest toza. Uch oydan keyin yangi o'rnatilgan stansiyada o'sha kamchiliklarning yarmi yana bor: o'rnatish shabloni o'zgarmagan, bir GPO eski qiymatni qaytaradi, kimdir nosozlikni tuzatayotib UAC so'rovini o'chirib, yoqishni unutgan. Bir martalik audit holatning rasmi, mustahkamlash esa jarayon.

72-78-darslarda alohida kamchiliklarni ko'rdik: sudoers va SUID, cron va servis ruxsatlari, patch, Windows servislari, token va siyosatlar, saqlangan sirlar. Bu darsda ularni bazaviy konfiguratsiyaga yig'amiz va avtomatik tekshiramiz. 33-darsdagi security misconfiguration va konfiguratsiya drifti tushunchalari shu yerda amaliy shaklga keladi.

## Asosiy g'oya

**Mustahkamlash (hardening)** - tizimning hujum yuzasini vazifasiga kerak darajagacha qisqartirish va sozlamalarini xavfsiz bazaviy holatda ushlab turish. Uch qism bor: nimani to'g'ri holat deb hisoblaymiz (bazaviy konfiguratsiya), unga mosligini qanday tekshiramiz (avtomatik tekshiruv), og'ishni kim va qancha muddatda tuzatadi (egalik).

### Bazaviy manbalar

**CIS Benchmarks** - konsensus asosida ishlab chiqiladigan, mahsulot va versiya bo'yicha aniq konfiguratsiya tavsiyalari. CIS FAQ uch profilni tushuntiradi:

| Profil | Mazmuni |
|---|---|
| Level 1 | asosiy tavsiyalar: nisbatan tez joriy etiladi va ishlashga katta ta'sir qilmasligi ko'zlangan |
| Level 2 | defense in depth: xavfsizlik ustuvor muhitlar uchun, sinovsiz qo'llansa nojo'ya ta'sir qilishi mumkin |
| STIG | STIG talablariga moslashtirilgan tavsiyalar to'plami |

**CIS Critical Security Controls** esa tashkilot darajasidagi nazoratlar ro'yxati (v8.1, 18 ta). Mustahkamlashga bevosita tegishlisi Control 4 (Secure Configuration of Enterprise Assets and Software), patch va zaiflik jarayoniga tegishlisi Control 7 (Continuous Vulnerability Management). Ishlab chiqaruvchi bazaviy to'plamlari (masalan Microsoft security baselines) va NIST SP 800-123 (serverlarni himoyalash bo'yicha qo'llanma, 2008) ham manba bo'ladi.

Benchmark nusxa olib qo'yiladigan haqiqat emas. Tashkilot undan o'z bazaviy konfiguratsiyasini tuzadi: qaysi profil, qaysi bandlar, qaysi istisnolar. Hisobotda aniq benchmark nomi, versiyasi va profili yoziladi, aks holda "CIS bo'yicha mos" gapi tekshirib bo'lmaydi.

## Chuqurroq: tekshiruvdan barqaror holatgacha

### Linux tomonidagi moslik

Xuddi shu yondashuv `app01` uchun ham ishlaydi. Bandlar boshqa (sudo qoidalari, SUID ro'yxati, capability, cron va unit fayllari, tizim `PATH` i, paket yangilanishlari), tekshirish usuli esa bir xil: joriy qiymatni o'qish, kutilgan bilan solishtirish, egasiga tiket. Farqi mexanizmda: Windows'da GPO qiymatni davriy qayta qo'llaydi, Linux'da buni konfiguratsiya boshqaruvi (masalan Ansible) jadval bo'yicha bajarishi kerak. Qo'lda o'zgartirilgan `sudoers` fayli keyingi tarqatishda qaytariladimi, yo'qmi, shuni ham sinab ko'ring. Sintaksis xatosi sudo'ni ishdan chiqarmasligi uchun o'zgarishdan oldin `visudo -c` bilan tekshirish bazaviy jarayonning bir qadami bo'ladi:

```bash
visudo -c
getcap -r /usr 2>/dev/null
find /usr -xdev -perm /6000 -type f
```

Oxirgi ikki buyruq natijasi ruxsat etilgan ro'yxat bilan solishtiriladi: ro'yxatda yo'q har bir yangi qator tekshiriladi.

### Avtomatik tekshiruv nimani qiladi

Vosita (CIS-CAT kabi rasmiy vosita, konfiguratsiya boshqaruv tizimi yoki o'z skriptingiz) har band uchun joriy qiymatni o'qiydi, kutilgan qiymat bilan solishtiradi va natija beradi. Uch cheklovni yodda tuting:

- **Qamrov.** Hamma band avtomatik tekshirilmaydi; ba'zilari odam qarorini talab qiladi.
- **Kontekst.** Vosita "bu guruhga huquq nega berilgan" degan savolga javob bermaydi.
- **Tekshirilmagan narsa.** Benchmarkda yo'q kamchilik (masalan ilovaning o'z katalogidagi keng ACL) 100% natijada ham qoladi.

Shuning uchun avtomatik natija pentest o'rnini bosmaydi va pentest ham benchmark tekshiruvining o'rnini bosmaydi: birinchisi keng va takrorlanadigan, ikkinchisi konkret yo'llar va birikmalarni ko'radi.

### Baho va daraja

"85% mos" degan raqam rahbarga qulay, lekin bandlarni teng sanaydi. Bitta o'tmagan band host egaligini yo'qotishga yetadi, o'ntasi esa kosmetik bo'lishi mumkin. Shuning uchun ikki ko'rsatkich birga yuritiladi: moslik bahosi (tendensiya uchun) va ochiq topilmalar darajasi (qaror uchun).

### Istisnolar

Ba'zi band biznes jarayoniga zid keladi. To'g'ri yo'l istisno reestri: band, sabab, egasi, kompensatsion nazorat, tugash sanasi. Muddatsiz istisno vaqt o'tishi bilan yashirin standartga aylanadi.

### Drift va joriy etish tartibi

Bazaviy holat kod sifatida saqlansa (GPO, DSC, Ansible, o'rnatish shabloni), og'ishni aniqlash va qaytarish mumkin. O'zgarish tartibi: test guruhida sinash, qaytarish (rollback) rejasi, bosqichma-bosqich tarqatish, keyin to'liq tekshiruv. Mustahkamlash xizmatni to'xtatishi mumkin bo'lgan o'zgarish, shuning uchun change boshqaruvisiz bajarilmaydi.

### Imtiyoz auditi bilan bog'lanish

Modul davomida ko'rgan topilmalar bazaviy bandlarga shunday tushadi:

| Darsdagi topilma | Bazaviy band (mazmuni) | Ushlab turuvchi mexanizm |
|---|---|---|
| 73: keng sudo, SUID | minimal sudo qoidalari, ruxsat etilgan SUID ro'yxati | konfiguratsiya boshqaruvi |
| 74: yoziladigan cron va unit fayllari | egasi root, keng yozish yo'q | o'rnatish shabloni, davriy tekshiruv |
| 75: eski paketlar | patch muddati va qamrovi | patch boshqaruvi |
| 76: servis ACL va yo'llar | yozish faqat administratorda, qo'shtirnoq | paketlash talabi, GPO |
| 77: UAC, installer, huquqlar | aniq registry va huquq qiymatlari | GPO |
| 78: saqlangan sirlar | sirsiz konfiguratsiya | secret manager, LAPS, skan |

### Bazaviy konfiguratsiyani yozib qo'yish

Bazaviy holat odam xotirasida emas, versiyalanadigan faylda turadi. Har band uchun kamida: nima tekshiriladi, kutilgan qiymat, manba, egasi va og'ish darajasi. Kichik misol:

```yaml
baseline: avtopark-windows-workstation
version: 3
source: "CIS Benchmark (OS versiyasi va profili shu yerga yoziladi)"
rules:
  - id: AVT-WIN-UAC
    check: ConsentPromptBehaviorAdmin
    expected: 2
    severity: high
    owner: it-operatsiya
  - id: AVT-WIN-MSI
    check: AlwaysInstallElevated
    expected: absent
    severity: critical
    owner: it-operatsiya
exceptions:
  - rule: AVT-WIN-UAC
    host: kiosk-01
    reason: "eski dispetcherlik dasturi"
    compensating: "alohida VLAN, internetga chiqish yo'q"
    owner: "A. Karimov"
    until: "2026-06-30"
```

Fayl Git'da saqlansa, har o'zgarish ko'rib chiqiladi: kim bandni yumshatgan va nega. Auditor uchun bu ham dalil. Istisnolar asosiy qoida bilan bir joyda turgani sababli tekshiruv vositasi ularni avtomatik ajratadi va muddati o'tganini qayta ochadi.

Bazaviy holat rolga qarab farq qiladi: xodim stansiyasi, kiosk, domain controller va Linux ilova serveri bitta ro'yxatga sig'maydi. Juda ko'p variant ham yomon, chunki hech kim ularni yangilab turmaydi. Amaliy yo'l: umumiy asos va rol bo'yicha kichik qo'shimchalar. Yangi OS versiyasi kelganda bazaviy fayl ham yangilanadi, aks holda tekshiruv eskirgan kalitlarni "mos" deb ko'rsatib turadi.

## Misol: tekshiruv, tuzatish, qayta tekshiruv

> **Ta'lim maqsadida.** Hostlarda avtomatik konfiguratsiya tekshiruvi va modelda mustahkamlash faqat o'ylab topilgan laboratoriyada ko'rsatilgan; real tizimda egasining yozma ruxsati, scope va change jarayoni doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriyadagi `LAB-WIN` va `LAB-LNX` band raqamlari o'ylab topilgan, CIS raqamlari emas. Real ishda CIS'ning aynan shu OS versiyasi uchun hujjati olinadi.

```pt run
const lab = pt.lab();
lab.audit.benchmark("ws-103").print();
```

```text
 band       | tekshiruv                             | natija | topilmalar
------------+---------------------------------------+--------+------------
 LAB-WIN-01 | UAC to'liq yoqilgan                   | fail   | 1
 LAB-WIN-02 | AlwaysInstallElevated o'chirilgan     | fail   | 1
 LAB-WIN-03 | xizmat yo'llari va ruxsatlari to'g'ri | fail   | 4
 LAB-WIN-04 | vazifa skriptlari himoyalangan        | fail   | 1
 LAB-WIN-05 | ochiq saqlangan parol yo'q            | fail   | 3
 LAB-WIN-06 | debug huquqi faqat Administrators'da  | fail   | 1
 LAB-WIN-07 | yangilanishlar va qo'llab-quvvatlash  | fail   | 2
Natija: 0/7 band o'tdi (band raqamlari o'quv uchun, CIS raqamlari emas)
```

Yettala bandning birortasi o'tmadi. Endi modul davomida ko'rgan tuzatishlarni birga qo'llaymiz va yana tekshiramiz, lekin ataylab bittasini qoldiramiz: rejalashtirilgan vazifa skripti.

```pt run
const lab = pt.lab();
const w = lab.audit.windows("ws-103");
const POL = "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System";
w.quoteService("FleetAgent").quoteService("BackupAgent")
  .setAcl("C:\\Program Files\\Fleet Tools", "BUILTIN\\Users", "RX")
  .setAcl("C:\\ProgramData\\ReportSync\\reportsync.exe", "BUILTIN\\Users", "RX")
  .restrictService("LabPrintHelper")
  .setReg("HKCU\\SOFTWARE\\Policies\\Microsoft\\Windows\\Installer", "AlwaysInstallElevated", null)
  .setReg("HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\Installer", "AlwaysInstallElevated", null)
  .setReg(POL, "ConsentPromptBehaviorAdmin", 2).setReg(POL, "PromptOnSecureDesktop", 1)
  .removeFile("C:\\Windows\\Panther\\unattend.xml")
  .removeFile("C:\\Users\\a.karimov\\AppData\\Roaming\\Microsoft\\Windows\\PowerShell\\PSReadLine\\ConsoleHost_history.txt")
  .setReg("HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon", "DefaultPassword", null)
  .setUserRight("SeDebugPrivilege", ["BUILTIN\\Administrators"]).upgrade({ esu: true });
const b = lab.audit.benchmark("ws-103");
console.log(`baho: ${b.score}% (${b.passed}/${b.passed + b.failed})`);
for (const f of lab.audit.findings()) console.log(f.severity, "-", f.title);
```

```text
baho: 86% (6/7)
critical - yuqori huquqli vazifa skriptini o'zgartirish mumkin: \Avtopark\Inventory
```

Baho 86%, ya'ni hisobot diagrammasida yaxshi ko'rinadi. Ochiq qolgan yagona topilma esa kritik: `Authenticated Users` o'zgartira oladigan skript `SYSTEM` huquqida har kuni ishlaydi. Baho tendensiyani ko'rsatadi, qarorni esa daraja beradi.

`upgrade({ esu: true })` haqida: Windows 10 qo'llab-quvvatlashi 2025-10-14 da tugagan. Extended Security Updates (ESU) vaqtinchalik ko'prik, doimiy yechim emas; hisobotda Windows 11 ga o'tish rejasi va muddati yoziladi.

```pt run
const lab = pt.lab();
const w = lab.audit.windows("ws-103");
w.setAcl("C:\\Scripts", "NT AUTHORITY\\Authenticated Users", null)
  .setAcl("C:\\Scripts\\inventory.ps1", "NT AUTHORITY\\Authenticated Users", null);
const t = w.run({ categories: ["tasks"] });
console.log("tasks topilmalari:", t.findings.length);
const lx = lab.audit.benchmark("app01");
console.log(`app01: ${lx.score}% (${lx.passed}/${lx.passed + lx.failed})`);
for (const e of lab.eng.events({ source: "edr" }).slice(0, 2)) console.log(e.time, e.kind, e.data.check);
```

```text
tasks topilmalari: 0
app01: 0% (0/9)
2026-03-02 09:02 config-audit TASK
```

Vazifa topilmasi yopildi. `app01` esa alohida ish: Linux bazaviy holati boshqa jamoa va boshqa muddat bilan yuritilishi mumkin. Tekshiruv ham telemetriya qoldiradi; avtomatik skan jadvalga qo'yilganda SOC uni kutilgan faoliyat sifatida bilishi kerak, aks holda yo shovqin paydo bo'ladi, yo shu nom ostida begona faoliyat e'tibordan qoladi.

### Mashq: istisnoli baho

Istisno reestrini hisobga oladigan baholash funksiyasini yozing.

```pt run
type Row = { id: string; result: "pass" | "fail"; severity: "critical" | "high" | "medium" | "low" };
type Exc = { id: string; owner: string; until: string };

function assess(rows: Row[], exceptions: Exc[], today: string): { score: number; open: string[] } {
  // TODO: istisnoning amal qilishi, baho va tartib
  const passed = rows.filter((r) => r.result === "pass").length;
  return { score: Math.round((passed / rows.length) * 100), open: rows.filter((r) => r.result === "fail").map((r) => r.id) };
}

console.log(JSON.stringify(assess([{ id: "A", result: "pass", severity: "low" }, { id: "B", result: "fail", severity: "high" }], [], "2026-03-06")));
```

```pt test
const rows = [
  { id: "A", result: "pass" as const, severity: "low" as const },
  { id: "B", result: "fail" as const, severity: "low" as const },
  { id: "C", result: "fail" as const, severity: "critical" as const },
  { id: "D", result: "pass" as const, severity: "high" as const },
];
check("istisnosiz: 50% va daraja tartibi", () => { const r = assess(rows, [], "2026-03-06"); return r.score === 50 && r.open.join() === "C,B"; });
check("amaldagi istisno hisobdan chiqaradi", () => { const r = assess(rows, [{ id: "B", owner: "A. Karimov", until: "2026-06-30" }], "2026-03-06"); return r.score === 67 && r.open.join() === "C"; });
check("muddati o'tgan istisno ishlamaydi", () => assess(rows, [{ id: "C", owner: "A. Karimov", until: "2026-03-05" }], "2026-03-06").open.includes("C"));
check("egasiz istisno ishlamaydi", () => assess(rows, [{ id: "C", owner: "", until: "2027-01-01" }], "2026-03-06").open.includes("C"));
check("bo'sh ro'yxat 0", () => assess([], [], "2026-03-06").score === 0);
```

### Rahbarga natijani tushuntirish

Mustahkamlash natijasi ikki auditoriyaga kerak. Administratorga band, qiymat va manba. Rahbarga esa uch narsa: hozir nima ochiq, u biznesga qanday ta'sir qiladi va qaror kimdan kutilyapti. Masalan: "Dispetcherlik ofisidagi stansiyalarda har qanday xodim tizim huquqini olishi mumkin bo'lgan bitta yo'l qoldi; tuzatish bir soatlik ish, egasi IT operatsiya, muddati juma". Foiz bunday gapning o'rnini bosmaydi.

Bir nechta tekshiruv natijasini solishtirganda bir xil bazaviy versiyadan foydalaning. Bandlar qo'shilsa, baho pasayishi mumkin, holat esa yomonlashmagan bo'ladi. Grafikda bazaviy versiya o'zgargan sanani belgilang, aks holda jamoa yangi bandlar qo'shishdan qochadi.

## Qachon qo'llamaslik kerak

**Benchmarkni sinovsiz production'ga qo'llash.** Level 2 bandlari eski protokol yoki ilovani to'xtatishi mumkin. Pilot, rollback va egasi shart.

**Bahoni maqsadga aylantirish.** Jamoa oson bandlarni yopib, qiyin va xavfli bandlarni istisnoga yozsa, raqam o'sadi, xavf qoladi.

**Boshqa versiya benchmarkini ishlatish.** Kalit va standart qiymatlar versiyalar orasida farq qiladi.

**Mustahkamlashni patch o'rniga qo'yish.** Sozlama ma'lum zaiflikni tuzatmaydi, faqat ta'sirini kamaytirishi mumkin (34 va 75-darslar).

**Tekshiruv vositasiga cheksiz huquq berish.** Markaziy akkaunt yoki agent o'zi yuqori qiymatli nishon; uning natija fayllari zaif joylar xaritasi. Huquq, saqlash muddati va kirish cheklanadi.

## Himoyachi nuqtai nazaridan

Ishlaydigan tsikl: bazaviy konfiguratsiya, avtomatik tekshiruv (kunlik yoki haftalik), og'ish uchun tiket va muddat, istisnolar reestri, davriy qayta ko'rib chiqish. O'zgarishlarni real vaqtda ko'rish uchun 76-78-darslardagi hodisalar (`4697`, `4657`, `4670`, `4704`) va fayl yaxlitligi kuzatuvi ishlatiladi: tekshiruv holatni, hodisa esa o'zgarish vaqti va muallifini ko'rsatadi.

O'lchanadigan ko'rsatkichlar: bazaviy holatga mos hostlar ulushi, ochiq kritik og'ishlar soni va o'rtacha yopilish vaqti, muddati o'tgan istisnolar soni, qamrovga kirmagan hostlar. Oxirgisi eng ko'p yashiriladi: tekshirilmagan host mos degani emas.

Hisobotga: qaysi benchmark, versiya va profil; qaysi hostlar tekshirilgan va qaysilari yo'q; baho va alohida kritik topilmalar; istisnolar; doimiy tuzatish joyi (GPO, shablon, kod); retest sanasi.

9-modul shu bilan tugaydi. 10-modul post-exploitation tushunchalariga o'tadi (80-87-darslar): kirishdan keyingi bosqich qayerda to'xtaydi va uni qanday aniqlash kerak.

## Xulosa

- Mustahkamlash bir martalik tuzatish emas: bazaviy holat, avtomatik tekshiruv, egalik va drift nazorati.
- CIS Benchmarks profillari (Level 1, Level 2, STIG) sinov va moslashtirish bilan qo'llanadi.
- Moslik bahosi va topilma darajasi alohida ko'rsatkich; kritik band baho ichida yo'qolmasin.
- Istisno egasi, sababi, kompensatsion nazorati va muddati bilan yoziladi.
- Tuzatish manbaga (GPO, shablon, kod) kiritilmaguncha yopilgan hisoblanmaydi.
