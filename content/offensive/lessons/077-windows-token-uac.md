---
n: 77
slug: windows-token-uac
title: "Windows: token, UAC va siyosatlar (tushuncha darajasida)"
summary: "Access token nima olib yuradi, integrity level va Admin Approval Mode qanday ishlaydi, nega UAC xavfsizlik chegarasi emas. `ws-103` da UAC registry qiymatlari, `AlwaysInstallElevated` va foydalanuvchi huquqlari auditi, tuzatish va `4672`, `4688`, `4704` bilan aniqlash."
duration: 50
sources:
  - id: ms-access-tokens
    note: "Access token tarkibi: foydalanuvchi va guruh SID'lari, privilege'lar, token turi (primary yoki impersonation)"
  - id: ms-uac
    note: "Admin Approval Mode, ikki token, integrity level'lar, secure desktop va ko'tarilish so'rovi"
  - id: ms-alwaysinstallelevated
    note: "HKLM va HKCU kalitlari ikkalasi 1 bo'lishi shart; Microsoft bu to'liq administrator huquqini berishga teng deb ogohlantiradi"
  - id: ms-user-rights
    note: "User Rights Assignment: SeDebugPrivilege, SeImpersonatePrivilege, SeBackupPrivilege va boshqa huquqlar"
  - id: ms-event-4672
    note: "4672 hodisasi: maydonlari va qachon yoziladi"
quiz:
  - q: "Lokal Administrators a'zosi UAC yoqilgan hostda Notepad ochdi. Jarayon qaysi token bilan ishlaydi?"
    options:
      - "Filtrlangan standart token: admin privilege'lari olib tashlangan"
      - "To'liq administrator tokeni, chunki akkaunt Administrators guruhiga a'zo"
      - "Token berilmaydi: Notepad'ning ruxsati ochilayotgan fayl ACL'idan hisoblanadi"
      - "LocalSystem tokeni, chunki lokal administrator jarayonlari tizim nomidan yuradi"
    answer: 0
    explain: "Admin Approval Mode'da administrator kirganda ikki token oladi. Oddiy dasturlar standart token bilan ishlaydi, administrator tokeni faqat ko'tarilish tasdiqlangandan keyin ishlatiladi."
  - q: "Mijoz \"UAC yoqilgan, shuning uchun administrator sifatida kundalik ishlash xavfsiz\" deydi. To'g'ri javob qaysi?"
    options:
      - "To'g'ri: UAC xavfsizlik chegarasi, u admin jarayonlarini to'liq ajratib turadi"
      - "To'g'ri, agar ko'tarilish so'rovi secure desktop'da chiqadigan qilib sozlangan bo'lsa"
      - "Noto'g'ri: UAC xavfsizlik chegarasi emas, kundalik ishga alohida oddiy akkaunt kerak"
      - "Noto'g'ri, chunki UAC o'rnatuvchilarni nazorat qiladi, boshqa dasturlarga tegmaydi"
    answer: 2
    explain: "Microsoft xizmat ko'rsatish mezonlarida UAC himoyani chuqurlashtiruvchi xususiyat, chegara emas. Asosiy himoya administrator huquqisiz ishlashdir."
  - q: "`HKLM` da `AlwaysInstallElevated=1`, `HKCU` da qiymat yo'q. Topilma qanday?"
    options:
      - "Kritik: `HKLM` qiymatining o'zi har qanday MSI paketini SYSTEM huquqida ishga tushiradi"
      - "Siyosat hozir kuchda emas, lekin qiymatni o'chirib, nega yoqilganini aniqlash kerak"
      - "Topilma yo'q: `HKLM` dagi qiymat o'rnatishlarga umuman ta'sir qilmaydigan qoldiq"
      - "Xavf domen administratorlariga tegishli, chunki MSI siyosati GPO orqali ishlaydi"
    answer: 1
    explain: "Microsoft hujjati ikkala kalitda ham 1 bo'lishi kerakligini aytadi. Yarim holat hozir ishlamaydi, ammo ikkinchi qiymat qo'shilsa ishlaydi, shuning uchun gigiena topilmasi."
  - q: "`4688` hodisasida `TokenElevationType` `%%1936` va subject oddiy xodim akkaunti. Bu nimadan darak beradi?"
    options:
      - "Jarayon filtrlangan cheklangan token bilan ishga tushgan, bu kutilgan oddiy holat"
      - "Jarayon secure desktop'da, ya'ni UAC so'rovi chiqqan alohida ish stolida ishga tushgan"
      - "Bu qiymat servis akkauntlariga xos belgi, shuning uchun xodim akkauntida ahamiyati yo'q"
      - "To'liq token: UAC o'chiq yoki o'rnatilgan Administrator bo'lishi mumkin, tekshirish kerak"
    answer: 3
    explain: "1-tur to'liq token. Microsoft real foydalanuvchida shu qiymatni kuzatishni tavsiya qiladi. Cheklangan token %%1938, Run as administrator bilan ko'tarilgani %%1937."
  - q: "`SeDebugPrivilege` `CORP\\IT Helpdesk` guruhiga berilgan. Nega bu jiddiy?"
    options:
      - "U boshqa akkauntlar va tizim jarayonlari xotirasiga kirish imkonini beradi"
      - "U dasturchilarga mo'ljallangan diagnostika huquqi, helpdesk uchun real ta'siri yo'q"
      - "U guruhga istalgan domen foydalanuvchisining parolini tiklash huquqini to'g'ridan-to'g'ri beradi"
      - "U xavfsizlik jurnalini o'qish va tozalash huquqi, jarayonlarga esa tegib bo'lmaydi"
    answer: 0
    explain: "Microsoft bu huquqni boshqa akkauntga tegishli jarayonni nosozlik uchun ko'rish va xotirasini o'zgartirish huquqi sifatida ta'riflaydi va faqat administratorlarda qoldirishni tavsiya qiladi."
  - q: "Auditda `SeImpersonatePrivilege` `LOCAL SERVICE` va `NETWORK SERVICE` da ko'rindi. Eng to'g'ri xulosa?"
    options:
      - "Kritik topilma: bu huquqni servis akkauntlaridan darhol olib tashlab, keyin qayta audit qilish kerak"
      - "Bu standart tayinlov: shu akkauntlardagi servislar va qo'shimcha a'zolar tekshiriladi"
      - "Ahamiyati yo'q: bu akkauntlar cheklangan, shuning uchun huquqni suiiste'mol qilib bo'lmaydi"
      - "Bu huquq domain controller'da xavfli, oddiy a'zo serverda esa ko'rib chiqilmaydi"
    answer: 1
    explain: "Servis akkauntlarida bu huquq kutilgan holat. Uni ko'r-ko'rona olib tashlash servislarni buzadi; ro'yxatdagi kutilmagan akkauntlar topilma bo'ladi."
task:
  title: "Siyosat qiymatlarini baholash"
  prompt: |
    `findings(cfg)` funksiyasini yozing. U siyosat qiymatlarini oladi va topilma kodlari massivini quyidagi tartibda qaytaradi:

    1. `"uac"`: `EnableLUA` 0 yoki `ConsentPromptBehaviorAdmin` 0 yoki `PromptOnSecureDesktop` 0 bo'lsa. Berilmagan qiymat standartga teng: `EnableLUA` 1, `ConsentPromptBehaviorAdmin` 5, `PromptOnSecureDesktop` 1.
    2. `"msi"`: `msiHKLM` va `msiHKCU` ikkalasi 1 bo'lsa. Faqat bittasi 1 bo'lsa `"msi-yarim"`.
    3. `"debug"`: `debugPrivilege` ichida `BUILTIN\Administrators` dan boshqa principal bo'lsa.
  lang: ts
  starter: |
    type Cfg = {
      EnableLUA?: number; ConsentPromptBehaviorAdmin?: number; PromptOnSecureDesktop?: number;
      msiHKLM?: number; msiHKCU?: number; debugPrivilege?: string[];
    };

    function findings(cfg: Cfg): string[] {
      // TODO: uchta qoida, standart qiymatlarni hisobga oling
      const out: string[] = [];
      if (cfg.msiHKLM === 1) out.push("msi");
      return out;
    }

    console.log(findings({ msiHKLM: 1 }).join(",") || "toza");
  solution: |
    type Cfg = {
      EnableLUA?: number; ConsentPromptBehaviorAdmin?: number; PromptOnSecureDesktop?: number;
      msiHKLM?: number; msiHKCU?: number; debugPrivilege?: string[];
    };

    function findings(cfg: Cfg): string[] {
      const out: string[] = [];
      if ((cfg.EnableLUA ?? 1) === 0 || (cfg.ConsentPromptBehaviorAdmin ?? 5) === 0 || (cfg.PromptOnSecureDesktop ?? 1) === 0) out.push("uac");
      if (cfg.msiHKLM === 1 && cfg.msiHKCU === 1) out.push("msi");
      else if (cfg.msiHKLM === 1 || cfg.msiHKCU === 1) out.push("msi-yarim");
      if ((cfg.debugPrivilege ?? []).some((p) => p !== "BUILTIN\\Administrators")) out.push("debug");
      return out;
    }

    console.log(findings({ msiHKLM: 1 }).join(",") || "toza");
  solutionNotes: |
    - Berilmagan registry qiymati "0" emas: Windows standart qiymatni qo'llaydi, `??` shuni ifodalaydi.
    - `AlwaysInstallElevated` faqat ikkala kalitda 1 bo'lganda kuchda; yarim holat alohida va pastroq.
    - Huquq ro'yxatida bitta begona principal ham topilma.
  checklist:
    - "bo'sh konfiguratsiya topilma bermaydi"
    - "msi va msi-yarim farqlanadi"
    - "uchala UAC qiymatining har biri uac beradi"
    - "natija tartibi: uac, msi, debug"
---

## Muammo

`ws-103` auditida xodim lokal Administrators guruhida. Administrator aytadi: "Muammo yo'q, UAC bor, dastur huquq so'rasa oyna chiqadi". Registry esa boshqa narsani ko'rsatadi: ko'tarilish so'rovi o'chirib qo'yilgan, chunki kimdir bir skript har safar oyna chiqarishidan charchagan. Ikkinchi topilma: Windows Installer siyosati har qanday paketni tizim huquqida o'rnatishga ruxsat beradi. Uchinchisi: helpdesk guruhiga jarayonlarni nosozlik uchun ko'rish huquqi berilgan.

Bu uchta sozlamaning hech biri dasturdagi xato emas. Hammasi "qulaylik uchun" qilingan qaror, va har biri oddiy akkauntdan yuqori huquqqa yo'lni qisqartiradi. Ularni tushunish uchun avval Windows kim nima qila olishini qanday hisoblashini bilish kerak: access token.

## Asosiy g'oya

### Access token

Foydalanuvchi tizimga kirganda Windows access token yaratadi. Token jarayonning xavfsizlik kontekstini olib yuradi: foydalanuvchi SID'i, guruh SID'lari, joriy logon sessiyasi SID'i, **privilege**'lar ro'yxati, standart DACL, token turi va boshqa ma'lumot. Jarayon obyektni (fayl, registry kaliti, servis, boshqa jarayon) ochmoqchi bo'lsa, tizim token ichidagi SID'larni obyekt DACL'i bilan solishtiradi.

Ikki xil token bor. **Primary token** har jarayonda bo'ladi. **Impersonation token** server oqimi mijoz nomidan ishlashi uchun: fayl serveri so'rovni mijozning huquqlari bilan bajaradi. Privilege esa obyekt ruxsatidan alohida: u tizim bo'yicha amal qilish huquqi (masalan zaxira uchun ACL'ga qaramay o'qish).

### Integrity level va Admin Approval Mode

Windows jarayonlarga ishonch darajasi (integrity level) beradi: past (masalan brauzer izolyatsiyasi), o'rta (oddiy dasturlar), yuqori (ko'tarilgan administrator dasturlari), va tizim. Pastroq darajadagi jarayon yuqoriroq jarayonni o'zgartira olmaydi.

UAC yoqilgan va Admin Approval Mode'da administrator kirganda ikki token oladi: administrativ SID va privilege'lari olib tashlangan standart token va to'liq administrator tokeni. `explorer.exe` va oddiy dasturlar standart token bilan ishlaydi. Administrativ amal kerak bo'lganda ko'tarilish so'rovi chiqadi va tasdiqdan keyin to'liq token ishlatiladi. Oddiy foydalanuvchida ikkinchi token yo'q, undan administrator parolini kiritish so'raladi.

**Secure desktop** so'rovni alohida ish stolida ko'rsatadi: foydalanuvchi jarayonlari unga kira olmaydi va oynani o'zi bosa olmaydi.

### UAC chegara emas

Eng ko'p uchraydigan xato tasavvur shu. Microsoft'ning xavfsizlik xizmat ko'rsatish mezonlarida UAC himoyani chuqurlashtiruvchi xususiyat sifatida yozilgan, xavfsizlik chegarasi sifatida emas. Ya'ni uni aylanib o'tadigan har bir usul zaiflik sifatida tuzatilishi va'da qilinmaydi. Amaliy xulosa: UAC foydali, lekin "administrator akkaunt bilan ishlayverish mumkin" degan xulosaga asos bo'lmaydi. Chegara alohida akkauntdir: kundalik ish oddiy akkauntda, administrativ ish alohida akkauntda (62-darsdagi tiering).

## Chuqurroq: sozlamalar, siyosat va huquqlar

### UAC registry qiymatlari

Siyosatlar `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System` kalitida ko'rinadi:

| Qiymat | Ma'nosi |
|---|---|
| `EnableLUA` | 1: Admin Approval Mode yoqilgan; 0: o'chirilgan |
| `ConsentPromptBehaviorAdmin` | 0: so'rovsiz ko'tarish; 1: secure desktop'da parol; 2: secure desktop'da tasdiq; 3: parol; 4: tasdiq; 5: Windows'ga tegishli bo'lmagan binarlar uchun tasdiq (standart) |
| `PromptOnSecureDesktop` | 1: so'rov secure desktop'da |

`0` qiymati eng xavfli: administrator sessiyasidagi har qanday jarayon foydalanuvchi ko'rmasdan yuqori huquq olishi mumkin. `FilterAdministratorToken` esa o'rnatilgan `Administrator` akkaunti uchun shu rejimni boshqaradi.

### `AlwaysInstallElevated`

Windows Installer paketlari odatda foydalanuvchining huquqida o'rnatiladi, administrator tasdiqlagan paketlar bundan mustasno. `AlwaysInstallElevated` siyosati har qanday paketni yuqori huquqda o'rnatadi. U kuchga kirishi uchun `HKLM` va `HKCU` ostidagi `...\Policies\Microsoft\Windows\Installer` kalitlarida ikkalasida ham `1` bo'lishi kerak. Microsoft hujjati buni to'liq administrator huquqini berishga teng deb ataydi va ishlatmaslikni qat'iy tavsiya qiladi. Audit ikkala kalitni o'qiydi: bittasi yoqilgan holat hozir ishlamaydi, ammo kimdir ikkinchisini qo'shsa ishlaydi.

### Foydalanuvchi huquqlari

Group Policy'dagi User Rights Assignment privilege'larni akkaunt va guruhlarga beradi. Auditda birinchi qaraladiganlari:

| Huquq | Nega muhim |
|---|---|
| `SeDebugPrivilege` | boshqa akkaunt jarayonlari va ularning xotirasiga kirish |
| `SeImpersonatePrivilege` | autentifikatsiyadan keyin mijoz nomidan ishlash |
| `SeBackupPrivilege`, `SeRestorePrivilege` | fayl ruxsatlarini chetlab o'qish va yozish (zaxira uchun) |
| `SeTakeOwnershipPrivilege` | obyekt egaligini olish |
| `SeLoadDriverPrivilege` | yadro drayveri yuklash |

Bularning har biri qonuniy vazifaga ega, muammo ortiqcha tayinlovda. `SeImpersonatePrivilege` servis akkauntlarida standart holatda bor: shuning uchun web server yoki ma'lumotlar bazasi servisi buzilsa, ta'sirni shu huquq kuchaytirishi mumkin. Buni olib tashlash emas, servislarni yaxshi himoyalash va akkauntlarni ajratish bilan boshqariladi. `SeBackupPrivilege` `Backup Operators` guruhida bo'ladi: guruhga kirish amalda juda katta huquq, uning a'zolari administratorlardek nazorat qilinishi kerak.

ATT&CK'da bu oilalar: T1134 Access Token Manipulation va T1548.002 Bypass User Account Control. Ikkinchisining usullari kursda yoritilmaydi: auditor uchun sozlama holati va aniqlash muhim.

### Sozlama qayerdan kelgan

Registry'da ko'ringan qiymat natija, sabab emas. U uch manbadan kelishi mumkin: domen GPO'si, lokal siyosat yoki skript va qo'lda tahrirlash. Tuzatish tavsiyasi shu manbaga qaratiladi, shuning uchun auditda qo'llangan siyosatlarni ham yig'ing. Host egasi uchun tekshirish buyruqlari:

```bash
# hostga va foydalanuvchiga qo'llangan GPO'lar hisoboti
gpresult /h gpo-report.html
# joriy foydalanuvchi tokenidagi privilege va guruhlar
whoami /priv
whoami /groups
# UAC qiymatlari
reg query "HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System"
```

`whoami /priv` chiqishidagi "Disabled" holati huquq yo'q degani emas: privilege tokenda bor, lekin hozir yoqilmagan, dastur uni kerak paytda yoqishi mumkin. Auditda ro'yxatda borligi muhim. Guruhlar chiqishida esa yuqori huquqli guruh "faqat rad etish uchun" (deny only) deb belgilangan bo'lsa, bu filtrlangan standart token ko'rinyapti, ya'ni Admin Approval Mode ishlayapti.

Siyosat auditida yana bir savol: kim lokal Administrators a'zosi va nega. UAC sozlamalari qanchalik to'g'ri bo'lmasin, har bir xodim lokal administrator bo'lsa, bitta zararli hujjat yoki dastur o'sha odam nomidan ko'tarilish so'rashi mumkin, va odam ko'pincha "Ha" tugmasini bosadi. Shuning uchun a'zolar ro'yxati, har biriga sabab va ko'rib chiqish sanasi topilmalar bilan bir qatorda hisobotga kiradi.

## Misol: `ws-103` siyosat auditi

> **Ta'lim maqsadida.** Hostdagi UAC, installer siyosati va foydalanuvchi huquqlarini o'qish hamda modelda tuzatish faqat o'ylab topilgan laboratoriyada ko'rsatilgan; real tizimda egasining yozma ruxsati va scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

```pt run
const lab = pt.lab();
const win = lab.audit.windows("ws-103");
const POL = "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System";
for (const line of lab.audit.uacExplain(win.reg(POL))) console.log(line);
for (const hive of ["HKLM", "HKCU"])
  console.log(hive, "AlwaysInstallElevated =", win.reg(hive + "\\SOFTWARE\\Policies\\Microsoft\\Windows\\Installer").AlwaysInstallElevated);
const rights = win.userRights();
for (const r of Object.keys(rights)) console.log(r, "->", rights[r].join("; "));
```

```text
EnableLUA=1: Admin Approval Mode yoqilgan
ConsentPromptBehaviorAdmin=0: so'rovsiz ko'tariladi (tasdiq ham, parol ham yo'q)
PromptOnSecureDesktop=0: so'rov oddiy ish stolida chiqadi
HKLM AlwaysInstallElevated = 1
HKCU AlwaysInstallElevated = 1
SeDebugPrivilege -> BUILTIN\Administrators; CORP\IT Helpdesk
SeBackupPrivilege -> BUILTIN\Administrators; BUILTIN\Backup Operators
SeImpersonatePrivilege -> BUILTIN\Administrators; NT AUTHORITY\SERVICE; NT AUTHORITY\LOCAL SERVICE; NT AUTHORITY\NETWORK SERVICE
```

`EnableLUA=1` bo'lgani uchun tashqaridan "UAC yoqilgan" ko'rinadi. Lekin `ConsentPromptBehaviorAdmin=0` so'rovni yo'qqa chiqaradi. Faqat birinchi qiymatni tekshiradigan inventar skripti bu hostni "yaxshi" deb belgilar edi. `AlwaysInstallElevated` ikkala kalitda ham 1. `SeDebugPrivilege` da `CORP\IT Helpdesk` bor, qolgan ikki ro'yxat kutilgan holatga o'xshaydi.

```pt run
const lab = pt.lab();
const win = lab.audit.windows("ws-103");
for (const f of win.run({ categories: ["uac", "policy", "rights"] }).findings)
  console.log(`${f.severity.padEnd(9)} ${f.title} [${(f.attack ?? []).join(",")}]`);
for (const e of lab.eng.events({ source: "edr" })) console.log(e.time, e.kind, e.data.check);
```

```text
critical  AlwaysInstallElevated yoqilgan [T1548.002]
high      UAC zaiflashtirilgan [T1548.002]
high      SeDebugPrivilege administrator bo'lmagan guruhga berilgan [T1134]
2026-03-02 09:02 config-audit MSI
2026-03-02 09:04 config-audit UAC
2026-03-02 09:06 config-audit PRIV
```

Uch topilma va uch EDR yozuvi. Real hostda registry o'qish odatda Security jurnalida ko'rinmaydi, shuning uchun auditorning o'zi nima o'qiganini yozib boradi. Endi tavsiyani modelda qo'llab, retest qilamiz.

```pt run
const lab = pt.lab();
const win = lab.audit.windows("ws-103");
const POL = "HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Policies\\System";
win.setReg(POL, "ConsentPromptBehaviorAdmin", 2).setReg(POL, "PromptOnSecureDesktop", 1)
  .setReg("HKCU\\SOFTWARE\\Policies\\Microsoft\\Windows\\Installer", "AlwaysInstallElevated", null)
  .setUserRight("SeDebugPrivilege", ["BUILTIN\\Administrators"]);
console.log("qolgan topilma:", win.run({ categories: ["uac", "policy", "rights"] }).findings.length);
console.log("HKLM qiymati:", win.reg("HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\Installer").AlwaysInstallElevated);
```

```text
qolgan topilma: 0
HKLM qiymati: 1
```

Retest nol ko'rsatdi, lekin `HKLM` qiymati hali 1. Model (va ko'p tekshiruvlar) "ikkalasi 1" shartiga qaraydi, shuning uchun topilma yopildi. Hisobotda esa ikkala kalitni ham o'chirishni yozing: aks holda bitta qiymat qaytsa, xavf qaytadi. Real muhitda sozlama Group Policy'dan kelsa, registry'ni qo'lda tahrirlash keyingi yangilanishda bekor bo'ladi: manba GPO'ni tuzatish kerak.

### Mashq: siyosat qiymatlarini baholash

Registry va huquq qiymatlaridan topilma kodlarini chiqaradigan funksiya yozing.

```pt run
type Cfg = {
  EnableLUA?: number; ConsentPromptBehaviorAdmin?: number; PromptOnSecureDesktop?: number;
  msiHKLM?: number; msiHKCU?: number; debugPrivilege?: string[];
};

function findings(cfg: Cfg): string[] {
  // TODO: uchta qoida, standart qiymatlarni hisobga oling
  const out: string[] = [];
  if (cfg.msiHKLM === 1) out.push("msi");
  return out;
}

console.log(findings({ msiHKLM: 1 }).join(",") || "toza");
```

```pt test
check("bo'sh konfiguratsiya toza: standart qiymatlar qo'llanadi", () => findings({}).length === 0);
check("faqat bitta kalit: msi-yarim", () => findings({ msiHKLM: 1 }).join() === "msi-yarim" && findings({ msiHKCU: 1 }).join() === "msi-yarim");
check("ikkala kalit: msi", () => findings({ msiHKLM: 1, msiHKCU: 1 }).join() === "msi");
check("uchala UAC qiymati alohida ishlaydi", () => [{ EnableLUA: 0 }, { ConsentPromptBehaviorAdmin: 0 }, { PromptOnSecureDesktop: 0 }].every((c) => findings(c).join() === "uac"));
check("begona debug huquqi va tartib", () => findings({ msiHKLM: 1, msiHKCU: 1, ConsentPromptBehaviorAdmin: 0, debugPrivilege: ["BUILTIN\\Administrators", "CORP\\Dev"] }).join() === "uac,msi,debug");
check("faqat Administrators topilma emas", () => findings({ debugPrivilege: ["BUILTIN\\Administrators"] }).length === 0);
```

### Topilmalarni birga o'qish

Uch topilma alohida ko'rinsa ham, ular bir-birini kuchaytiradi. So'rovsiz ko'tarish administrator sessiyasidagi to'siqni olib tashlaydi, `AlwaysInstallElevated` esa administrator bo'lmagan foydalanuvchiga ham yuqori huquqli o'rnatish beradi, ya'ni UAC sozlamasi qanday bo'lishidan qat'i nazar ishlaydi. Shu sababli ikkinchisi kritik, birinchisi yuqori. Helpdesk'dagi debug huquqi esa boshqa o'lchov: bitta helpdesk akkaunti buzilsa, u kiradigan har bir stansiyada boshqa foydalanuvchilar jarayonlariga yetadi.

Hisobotda bu bog'liqlikni bir xatboshi bilan yozing va tuzatish tartibini taklif qiling: avval `AlwaysInstallElevated` (eng arzon va eng ta'sirli), keyin UAC qiymatlari, so'ng huquq tayinlovi. Uchinchisi uchun avval helpdesk'dan so'rang: huquq qaysi ish uchun berilgan? Javob "masofadan yordam" bo'lsa, odatda boshqariladigan yordam vositasi va vaqtinchalik ko'tarish bilan almashtirish mumkin. Sababini so'ramasdan olib tashlash esa ish jarayonini to'xtatib, sozlamaning jimgina qaytishiga olib keladi.

## Qachon qo'llamaslik kerak

**UAC bypass'ni "isbot" qilish.** Mijoz uchun qiymat sozlama va akkaunt modelida. UAC chegara bo'lmagani sababli aylanib o'tishni ko'rsatish yangi xulosa bermaydi, host holatini esa o'zgartirishi mumkin.

**Huquqlarni inventarsiz olib tashlash.** `SeImpersonatePrivilege` ni servis akkauntlaridan olish web va baza servislarini buzadi. Zaxira dasturi `SeBackupPrivilege` siz ishlamaydi.

**Bitta host natijasini butun parkka tarqatish.** Siyosat OU bo'yicha farq qiladi. Tanlanma hajmini va qaysi GPO qo'llanganini hisobotga yozing.

**Qattiq so'rov rejimini sinovsiz yoqish.** `ConsentPromptBehaviorAdmin=1` hamma joyda parol so'raydi va ba'zi avtomatlashtirishni to'xtatadi. Avval pilot guruhda sinang.

## Himoyachi nuqtai nazaridan

| Hodisa | Subkategoriya | Nima uchun |
|---|---|---|
| `4672` | Audit Special Logon | yangi logonga sezgir privilege'lar berildi; `PrivilegeList` da `SeDebugPrivilege` kimda paydo bo'lganini kuzating |
| `4688` | Audit Process Creation | `TokenElevationType`: `%%1936` to'liq, `%%1937` ko'tarilgan, `%%1938` cheklangan token |
| `4704` | Audit Authorization Policy Change | foydalanuvchi huquqi tayinlandi |
| `4657` | Audit Registry (SACL shart) | UAC va Installer siyosati qiymatlari o'zgardi |

Oddiy xodim akkauntida `%%1936` yoki ish stansiyasida kutilmagan `%%1937` tekshirilishi kerak. `4672` servis akkauntlari va administratorlar uchun ko'p yoziladi, shuning uchun qoida "kim uchun kutilmagan" degan ro'yxatga tayanadi.

Mustahkamlash: xodimlar oddiy akkauntda; `ConsentPromptBehaviorAdmin` kamida 2, secure desktop yoqilgan; `AlwaysInstallElevated` ikkala kalitda ham o'chiq; dastur tarqatish boshqariladigan vosita orqali; huquqlar GPO bilan bir joydan beriladi va davriy solishtiriladi. Hisobotga: kalit va qiymat, qaysi GPO manba ekani, ta'sir, tuzatish, retest mezoni.

## Xulosa

- Token SID va privilege'larni olib yuradi; ruxsat token va obyekt DACL'i solishtirilib hisoblanadi.
- Admin Approval Mode administratorga ikki token beradi, lekin UAC xavfsizlik chegarasi emas.
- `EnableLUA=1` yetarli emas: uchala UAC qiymatini birga tekshiring.
- `AlwaysInstallElevated` ikkala kalitda 1 bo'lsa administrator huquqini berishga teng.
- Privilege'larda muammo ortiqcha tayinlov; standart tayinlovni inventarsiz olib tashlamang.
- `4672`, `4688`, `4704` va registry auditi sozlamaning ishlatilishi va o'zgarishini ko'rsatadi.
