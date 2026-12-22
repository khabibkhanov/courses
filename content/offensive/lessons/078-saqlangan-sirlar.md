---
n: 78
slug: saqlangan-sirlar
title: "Saqlangan sirlar: konfiguratsiya fayllari, tarix va muhit o'zgaruvchilari"
summary: "Hostda parol va tokenlar qayerda qolib ketadi: unattend fayllari, shell va PowerShell tarixi, avtomatik kirish registry qiymatlari, servis muhit o'zgaruvchilari va Group Policy Preferences. Qiymatni ishlatmasdan niqoblangan dalil yozish, avval almashtirish keyin o'chirish, va sirlarsiz konfiguratsiya."
duration: 50
sources:
  - id: attack-t1552
    note: "Unsecured Credentials va sub-texnikalari: .001 fayllar, .002 registry, .003 shell tarixi, .006 Group Policy Preferences"
  - id: cwe-798
    note: "Use of Hard-coded Credentials"
  - id: cwe-256
    note: "Plaintext Storage of a Password"
  - id: ms-gpp-passwords
    note: "MS14-025 (CVE-2014-1812): GPP orqali tarqatilgan parolni autentifikatsiyalangan foydalanuvchi ochishi mumkin edi; yangilanish eski GPO'larni o'chirmaydi"
quiz:
  - q: "Auditda `.env` faylida ma'lumotlar bazasi parolini topdingiz. Keyingi to'g'ri qadam qaysi?"
    options:
      - "Parol bilan bazaga kirib, topilma haqiqiyligini tasdiqlab, natijani dalil qilasiz"
      - "Niqoblangan qiymat, yo'l va ruxsatlarni yozib, almashtirishni tavsiya qilasiz"
      - "Parolni hisobotga to'liq ko'chirasiz, mijoz qaysi sir ekanini aniq taniy olishi uchun"
      - "Sir boshqalarga tushmasligi uchun `.env` faylini o'zingiz o'chirib, keyin xabar berasiz"
    answer: 1
    explain: "Topilgan sir bilan boshqa tizimga kirish alohida amal va alohida ruxsat talab qiladi. Dalil uchun joylashuv, ruxsat va niqoblangan qiymat yetarli. Faylni o'chirish ilovani buzadi."
  - q: "PowerShell tarixida parolli buyruq topildi. Tuzatish tartibi qanday?"
    options:
      - "Avval parolni almashtirish, keyin tarixni tozalab, usulni o'zgartirish"
      - "Tarix faylini o'chirish: parol boshqa joyda saqlanmaydi"
      - "PSReadLine modulini o'chirib, tarix yozilishini to'xtatish"
      - "Tarix fayli ruxsatini egasiga toraytirib, parolni qoldirish"
    answer: 0
    explain: "Sir oshkor bo'lgan deb hisoblanadi: nusxasi zaxira, EDR yoki boshqa joyda qolgan bo'lishi mumkin. Almashtirmasdan o'chirish xavfni yopmaydi."
  - q: "`C:\\Windows\\Panther\\unattend.xml` da parol `Hide Sensitive Data` bilan yashirilgan. Nima to'g'ri?"
    options:
      - "Parol kuchli shifrlangan, shuning uchun uni topilma sifatida yozish shart emas"
      - "Yashirish domen parollarida ishlaydi, lokal parol esa faylda ochiq matnda qolaveradi"
      - "Fayl o'rnatish tugashi bilan har doim o'zi o'chadi, shuning uchun amalda xavf yo'q"
      - "Microsoft'ga ko'ra bu yashirish shifrlash bermaydi: faylni maxfiy deb qarash kerak"
    answer: 3
    explain: "Hujjat buni ochiq aytadi: yashirish himoya emas, va boshqa maxfiy ma'lumot ochiq qolishi mumkin. Qolib ketgan fayl tekshiriladi va o'chiriladi."
  - q: "Winlogon kalitida `AutoAdminLogon=1` va `DefaultPassword` bor. Nega xavfli?"
    options:
      - "Avtomatik kirish yuklanishni sekinlashtiradi va sessiya cheksiz ochiq qoladi"
      - "Qiymat LocalSystem'ga ko'rinadi, oddiy akkauntlar esa uni o'qiy olmaydi"
      - "Parol registry'da ochiq matnda turadi va hostga kirgan akkauntlar uni o'qiy oladi"
      - "Bu sozlama yoqilganda UAC o'chadi va barcha jarayonlar to'liq token oladi"
    answer: 2
    explain: "Microsoft hujjati parol ochiq matnda saqlanishini va kalitni autentifikatsiyalangan foydalanuvchilar masofadan ham o'qiy olishi mumkinligini ogohlantiradi."
  - q: "MS14-025 o'rnatilgan domenda `SYSVOL` ichida eski `cpassword` maydonli XML topildi. Xulosa?"
    options:
      - "Yangilanish o'rnatilgani uchun eski `cpassword` qiymatlarini endi ishlatib bo'lmaydi"
      - "Mavjud fayllar qolaveradi: ularni qo'lda o'chirib, parolni ham almashtirish kerak"
      - "Xavf past: `SYSVOL` ichidagi siyosat fayllarini faqat Domain Admins o'qiy oladi"
      - "Qiymat AES bilan shifrlangani uchun uni tiklab bo'lmaydi, fayl arxiv bo'lib qolaveradi"
    answer: 1
    explain: "Byulletenda yangilanish oldindan yaratilgan GPO'larni o'chirmasligi yozilgan. SYSVOL domen foydalanuvchilariga o'qiladi, shuning uchun qoldiq fayl xavfi saqlanadi."
  - q: "Sirni muhit o'zgaruvchisi sifatida unit fayliga `Environment=` bilan yozish haqida nima to'g'ri?"
    options:
      - "Unit fayli ko'pincha hammaga o'qiladi: `LoadCredential=` yoki root fayli kerak"
      - "Muhit o'zgaruvchisi diskka yozilmaydi, shuning uchun bu usul xavfsiz"
      - "Bu Windows'ga xos muammo, systemd muhitni shifrlab saqlaydi"
      - "Unit faylini shu servis akkaunti o'qiy oladi, boshqalarga yopiq"
    answer: 0
    explain: "Unit fayli diskdagi oddiy matn va odatda 644. Muhit o'zgaruvchisi jarayon xotirasida ham turadi va log yoki crash dump'ga tushishi mumkin."
task:
  title: "Niqoblovchi sir qidiruvchi"
  prompt: |
    `scan(lines)` funksiyasini yozing. Har satrdan quyidagi shakllarni qidiradi va `{ line, kind, shown }` obyektlarini qaytaradi (`line` 1 dan boshlanadi):

    - `env`: nomi `PASSWORD`, `SECRET` yoki `TOKEN` so'zini o'z ichiga olgan `NOM=qiymat` (katta-kichik harf farqsiz);
    - `arg`: `/pass:qiymat` yoki `-Password qiymat`.

    `shown` qiymatning faqat birinchi 2 belgisi va `****` bo'ladi. To'liq qiymat natijada hech qayerda bo'lmasligi kerak. Qiymati `${...}` yoki `$NOM` ko'rinishidagi havola topilma emas.
  lang: ts
  starter: |
    type Hit = { line: number; kind: string; shown: string };

    function scan(lines: string[]): Hit[] {
      // TODO: env va arg shakllari, niqoblash, havolalarni o'tkazib yuborish
      return lines.map((l, i) => ({ line: i + 1, kind: "env", shown: l })).filter((h) => h.shown.includes("PASSWORD"));
    }

    console.log(JSON.stringify(scan(["DB_PASSWORD=LabOnly-Demo-1", "PORT=8080"])));
  solution: |
    type Hit = { line: number; kind: string; shown: string };

    function scan(lines: string[]): Hit[] {
      const out: Hit[] = [];
      const rules: [string, RegExp][] = [
        ["env", /\w*(?:PASSWORD|SECRET|TOKEN)\w*=(\S+)/i],
        ["arg", /(?:\/pass:|-Password\s+)(\S+)/i],
      ];
      lines.forEach((l, i) => {
        for (const [kind, re] of rules) {
          const v = re.exec(l)?.[1];
          if (v && !v.startsWith("$")) out.push({ line: i + 1, kind, shown: v.slice(0, 2) + "****" });
        }
      });
      return out;
    }

    console.log(JSON.stringify(scan(["DB_PASSWORD=LabOnly-Demo-1", "PORT=8080"])));
  solutionNotes: |
    - Natijaga satrning o'zi emas, faqat niqoblangan bo'lak qo'shiladi: skaner hisoboti yangi sizish manbasi bo'lmasligi kerak.
    - `$` bilan boshlangan qiymat sirga havola, sirning o'zi emas; bu yolg'on topilmani kamaytiradi.
    - Regex to'liq emas: haqiqiy ishda entropiya va ma'lum token formatlari ham tekshiriladi (14-dars).
  checklist:
    - "env va arg shakllari topiladi"
    - "to'liq qiymat natijada yo'q"
    - "$ bilan boshlangan havola o'tkazib yuboriladi"
    - "satr raqami 1 dan boshlanadi"
---

## Muammo

`ws-103` da bir xodimning PowerShell tarixida fayl serveri uchun hisob ma'lumotini saqlaydigan `cmdkey` buyrug'i turibdi, parol ham shu satrda. `C:\Windows\Panther` katalogida o'rnatishdan qolgan javob fayli. Kiosk akkaunti uchun avtomatik kirish yoqilgan. `app01` serverida `.env` faylini boshqa akkauntlar o'qiy oladi va servis unit faylida API token yozilgan. Bu joylarning birortasida murakkab zaiflik yo'q: sir shunchaki ochiq yotibdi.

Pentester uchun bu topilmalar muhim, chunki bitta saqlangan parol ko'pincha boshqa host yoki xizmatga yo'l ochadi (lateral movement, 81-darsda). Shu bilan birga bu eng nozik dalil turi: parolni hisobotga ko'chirsangiz, siz yangi sizish manbasini yaratasiz. 14-darsda kod repozitoriylaridagi sirlarni ko'rdik, bu darsda ishlab turgan hostdagi sirlar.

## Asosiy g'oya

Saqlangan sir (unsecured credential) - autentifikatsiya ma'lumoti uni ishlatishi kerak bo'lmagan odam yoki jarayon o'qiy oladigan joyda ochiq yoki oson tiklanadigan holda turishi. ATT&CK buni T1552 Unsecured Credentials deb ataydi, CWE'da CWE-798 (kodga yoki konfiguratsiyaga qattiq yozilgan hisob ma'lumoti) va CWE-256 (parolni ochiq matnda saqlash).

Audit har topilma uchun to'rt savolga javob beradi:

1. **Qayerda** turibdi va qanday paydo bo'lgan (o'rnatish, qo'lda buyruq, dastur sozlamasi)?
2. **Kim o'qiy oladi** (fayl ACL'i, registry kaliti ruxsati, unit fayl rejimi)?
3. **Nimaga yo'l ochadi** (qaysi akkaunt, qaysi tizim), buni ishlatib ko'rmasdan hujjat va egasidan aniqlash?
4. **Qanday almashtiriladi** va keyin qayerda saqlanadi?

### Qidiriladigan joylar

| Joy | Misol | ATT&CK |
|---|---|---|
| Konfiguratsiya fayllari | `.env`, `web.config`, `unattend.xml`, zaxira nusxalar | T1552.001 |
| Registry | Winlogon avtomatik kirish qiymatlari | T1552.002 |
| Shell tarixi | `ConsoleHost_history.txt`, `.bash_history` | T1552.003 |
| Group Policy Preferences | `SYSVOL` dagi XML | T1552.006 |
| Muhit o'zgaruvchilari | servis sozlamasi, unit `Environment=`, konteyner manifesti | T1552 |

Zaxira nusxalari, o'rnatish qoldiqlari va log fayllari alohida e'tiborga loyiq: asosiy fayl himoyalangan bo'lsa ham, nusxasi ko'pincha kengroq ruxsat bilan yotadi.

## Chuqurroq: har joyning o'ziga xosligi

### Javob fayllari

Windows o'rnatishni avtomatlashtiradigan `unattend.xml` ichida lokal administrator paroli bo'lishi mumkin. Windows SIM'dagi `Hide Sensitive Data` opsiyasi parolni faylda ko'rinmas qiladi, lekin Microsoft hujjati ochiq aytadi: bu shifrlash yoki boshqa himoya bermaydi, faqat lokal akkaunt parollarini yashiradi va javob fayllari maxfiy ma'lumot deb qaralishi kerak. O'rnatishdan keyin qolgan nusxalar (masalan `Panther` katalogida) tekshiriladi va o'chiriladi.

### Shell tarixi

PowerShell'da tarixni PSReadLine moduli yozadi: Windows'da `%APPDATA%\Microsoft\Windows\PowerShell\PSReadLine` ichida, `ConsoleHost_history.txt` nomi bilan. Yangi versiyalar `password`, `asplaintext`, `token`, `apikey`, `secret` so'zlari bor satrlarni faylga yozmaydi. Bu filtr yordamchi chora: boshqa nomdagi parametr yoki boshqa shakldagi parol undan o'tib ketadi. Eski versiyalarda va boshqa shell'larda filtr bo'lmasligi mumkin. Asosiy qoida: parol buyruq satriga yozilmaydi.

### Avtomatik kirish

Kiosk kabi qurilmalar uchun `AutoAdminLogon` va `DefaultPassword` registry qiymatlari ishlatiladi. Microsoft hujjati parol ochiq matnda saqlanishini va shu kalitni autentifikatsiyalangan foydalanuvchilar masofadan o'qiy olishi mumkinligini ogohlantiradi. Sysinternals `Autologon` vositasi parolni Winlogon kaliti o'rniga LSA secret'da saqlaydi: bu ochiq matnli registry qiymatidan yaxshiroq, lekin host administratori uchun himoya emas. Eng to'g'risi: avtomatik kirish akkaunti minimal huquqli, boshqa hech qayerda ishlatilmaydigan parolli va domen resurslariga kirishsiz bo'lsin.

### Group Policy Preferences

Eski domenlarda administratorlar GPP orqali lokal admin parolini yoki ulanish parolini tarqatgan. Parol `SYSVOL` dagi XML ichida `cpassword` maydonida saqlangan, `SYSVOL` esa domen foydalanuvchilariga o'qiladi, shifrlash kaliti ham ommaga ma'lum bo'lgan. 2014-yil may oyidagi MS14-025 (CVE-2014-1812) yangilanishi bunday parol kiritishni taqiqladi, ammo mavjud GPO'larni o'chirmaydi. Shuning uchun audit hozir ham `SYSVOL` ni qoldiq fayllar uchun tekshiradi. Lokal administrator paroli uchun to'g'ri almashtirish Windows LAPS (53-dars). Laboratoriyada GPP modeli yo'q, bu qism tushuncha darajasida.

### Muhit o'zgaruvchilari

Muhit o'zgaruvchisi "faylda emas" degan tasavvur beradi, lekin qiymat qayerdandir keladi: unit fayli, servis registry'si, konteyner manifesti, CI sozlamasi. Ishlayotgan jarayonning muhiti xotirada turadi, xatolik hisobotlari, debug sahifalari va loglarga tushishi mumkin, bola jarayonlarga meros bo'ladi. Afzalroq variantlar: faqat servis akkaunti o'qiydigan fayl, systemd'da `LoadCredential=`, Windows'da gMSA yoki credential manager, cloud muhitida rol va vaqtinchalik kalitlar (67-dars).

### Sirning ta'sirini baholash

Topilgan har bir qiymatning darajasi uni qayerda topganingizga emas, nimani ochishiga bog'liq. Buni sinab ko'rmasdan aniqlash mumkin. Akkaunt nomi, fayl atrofidagi kontekst, AD'dagi guruh a'zoligi (mijoz bergan eksportdan), egasining javobi va servis hujjati yetarli. Baholashda quyidagi savollar yordam beradi:

| Savol | Daraja oshadi, agar |
|---|---|
| Akkaunt turi | domen, service yoki cloud akkaunti |
| Qamrov | bir xil parol boshqa hostlarda ham ishlatiladi |
| O'qiy oladiganlar | oddiy foydalanuvchilar yoki servis akkaunti |
| Yoshi | uzoq vaqt almashtirilmagan |
| Himoya | shu akkauntda MFA yoki logon cheklovi yo'q |

Masalan `ws-103` dagi tarix satri bitta faylda, lekin `svc_backup` akkaunti zaxira tizimiga tegishli. Zaxira akkaunti odatda ko'p serverdagi ma'lumotni o'qiy oladi, shuning uchun uning paroli kiosk parolidan jiddiyroq. Bunday xulosani "taxmin" sifatida emas, tekshiriladigan savol sifatida yozing: mijozdan akkaunt qaysi serverlarda huquqli ekanini so'rang va javobni topilmaga qo'shing.

Dalilni saqlash ham qoidaga muhtoj. Skrinshotda parol ko'rinmasin, terminal tarixingizga va eslatmalaringizga to'liq qiymat tushmasin, shifrlangan engagement papkasidan tashqariga nusxa chiqmasin. Vosita to'liq qiymatni chiqaradigan bo'lsa, natijani diskka yozishdan oldin niqoblang. Ikki topilmadagi qiymat bir xilligini ko'rsatish kerak bo'lsa, qiymatning o'zini emas, "ikkala joyda bir xil" degan xulosani yozing.

## Misol: ikki hostda saqlangan sirlar

> **Ta'lim maqsadida.** Hostdagi fayl, tarix va registry qiymatlarini sir uchun tekshirish faqat o'ylab topilgan laboratoriyada ko'rsatilgan; real tizimda egasining yozma ruxsati va scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini); shaxsiy ma'lumot bo'yicha 2 va 8-darslarga qarang.

Laboratoriyadagi barcha qiymatlar o'quv uchun to'qilgan. Model ularni chiqishda o'zi niqoblaydi; haqiqiy vositada buni siz sozlaysiz.

```pt run
const lab = pt.lab();
const win = lab.audit.windows("ws-103");
for (const f of win.run({ categories: ["secrets"] }).findings) {
  console.log(`[${f.severity}] ${f.title} (${(f.attack ?? []).join(",")})`);
  for (const line of f.evidence) console.log("   " + line);
}
```

```text
[high] faylda ochiq parol: unattend.xml (T1552.001)
   C:\Windows\Panther\unattend.xml
   <Value>La****</Value>
   NT AUTHORITY\SYSTEM:(OI)(CI)(F)
   BUILTIN\Administrators:(OI)(CI)(F)
   BUILTIN\Users:(OI)(CI)(RX)
[high] faylda ochiq parol: ConsoleHost_history.txt (T1552.003)
   C:\Users\a.karimov\AppData\Roaming\Microsoft\Windows\PowerShell\PSReadLine\ConsoleHost_history.txt
   cmdkey /add:fs01.corp.avtopark.test /user:CORP\svc_backup /pass:La****
   NT AUTHORITY\SYSTEM:(F)
   BUILTIN\Administrators:(F)
   CORP\a.karimov:(F)
[high] avtomatik kirish paroli registry'da ochiq (T1552.002)
   HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon: AutoAdminLogon=1, DefaultUserName=kiosk, DefaultPassword=La****
```

Uchala topilmada dalil qiymatning birinchi ikki belgisidan nariga o'tmaydi. ACL qatorlari esa ta'sirni ko'rsatadi: `unattend.xml` ni `BUILTIN\Users` o'qiy oladi, tarix faylini esa faqat egasi, administratorlar va tizim. Ikkinchisi torroq ko'rinadi, lekin fayldagi parol foydalanuvchining o'ziniki emas, `svc_backup` service akkauntiniki: tarix egasi buzilsa, ta'sir domen akkauntiga o'tadi.

```pt run
const lab = pt.lab();
const rep = lab.audit.linux("app01").run({ categories: ["secrets", "systemd"] });
for (const f of rep.findings.filter((x) => /sir/.test(x.title))) {
  console.log(`[${f.severity}] ${f.title}`);
  for (const line of f.evidence) console.log("   " + line);
}
```

```text
[high] boshqa akkauntlar o'qiy oladigan faylda sir: /opt/ingest/.env
   -rw-r--r-- ingest     ingest     /opt/ingest/.env
   DB_PASSWORD=La****
[medium] unit faylida ochiq sir: ingest.service
   /etc/systemd/system/ingest.service: Environment=API_TOKEN=la****
```

Linux'da manzara o'xshash: `.env` faylini boshqa akkauntlar o'qiy oladi (`-rw-r--r--`, yo'ldagi kataloglar ham ochiq), unit faylida ochiq token bor. Qiziq jihati, `/home/deploy/.bash_history` ham `-rw-r--r--` va ichida `PGPASSWORD=...` satri bor, lekin skaner uni topilma qilmadi. Sababi ota katalog: `/home/deploy` ning ruxsati `750`, ya'ni begona akkaunt unga kira olmaydi va fayl bitlari yolg'iz hal qilmaydi. Shuning uchun "fayl `644`" degan dalil yetarli emas, yo'ldagi har katalogning ruxsati ham tekshiriladi. Bu sir baribir hisobotga kiradi, faqat pastroq jiddiylikda: `deploy` akkaunti buzilsa, u ma'lumotlar bazasiga yo'l ko'rsatadi. Biz u yerga ulanib ko'rmaymiz: bu boshqa tizim va alohida ruxsat masalasi.

### Himoyachi izi va tuzatish

```pt run
const lab = pt.lab();
const win = lab.audit.windows("ws-103");
win.type("C:\\Windows\\Panther\\unattend.xml");
win.reg("HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon");
for (const e of lab.eng.events({ source: "edr" })) console.log(e.time, e.kind, "|", e.data.detail);
win.removeFile("C:\\Windows\\Panther\\unattend.xml")
  .removeFile("C:\\Users\\a.karimov\\AppData\\Roaming\\Microsoft\\Windows\\PowerShell\\PSReadLine\\ConsoleHost_history.txt")
  .setReg("HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Winlogon", "DefaultPassword", null);
console.log("retest:", win.run({ categories: ["secrets"] }).findings.length);
```

```text
2026-03-02 09:01 file-read | type C:\Windows\Panther\unattend.xml
2026-03-02 09:02 registry-read | reg query HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon
retest: 0
```

Retest nol topilma beradi, lekin ish tugamagan. Model faylni o'chirdi, parol esa o'zgarmadi. Real tartib teskari yo'nalishda boshlanadi: **avval almashtirish**, keyin eski akkaunt sessiyalarini bekor qilish, loglarda begona ishlatishni qidirish, so'ng qoldiqlarni o'chirish va manbani tuzatish (o'rnatish shabloni, skript). Aks holda keyingi o'rnatilgan hostda o'sha fayl qayta paydo bo'ladi.

### Mashq: niqoblovchi qidiruvchi

Himoyachi uchun kichik skaner yozing: sirni topadi, lekin o'zi oshkor qilmaydi.

```pt run
type Hit = { line: number; kind: string; shown: string };

function scan(lines: string[]): Hit[] {
  // TODO: env va arg shakllari, niqoblash, havolalarni o'tkazib yuborish
  return lines.map((l, i) => ({ line: i + 1, kind: "env", shown: l })).filter((h) => h.shown.includes("PASSWORD"));
}

console.log(JSON.stringify(scan(["DB_PASSWORD=LabOnly-Demo-1", "PORT=8080"])));
```

```pt test
const hits = scan(["# izoh", "api_token=LabOnly-Tok-9", "cmdkey /add:fs /user:u /pass:LabOnly-Zz", "setup.exe -Password Qx-LabOnly-7", "DB_PASSWORD=${VAULT_DB}", "PORT=8080"]);
check("uchta topilma, to'g'ri satrlar", () => hits.map((h) => h.line).join() === "2,3,4");
check("turlar ajratilgan", () => hits.map((h) => h.kind).join() === "env,arg,arg");
check("to'liq qiymat natijada yo'q", () => hits.length > 0 && !JSON.stringify(hits).includes("LabOnly-"));
check("niqob ikki belgi va yulduzcha", () => hits[0]?.shown === "La****" && hits[2]?.shown === "Qx****");
check("havola topilma emas", () => scan(["SECRET_KEY=$FROM_VAULT"]).length === 0);
```

### Manbani topish

Har sir qandaydir odat natijasi. `unattend.xml` qolgan bo'lsa, o'rnatish jarayonida tozalash qadami yo'q. Tarixdagi parol shuni ko'rsatadiki, xodimda ulanishning parolsiz yo'li yo'q: kerakli ulashga domen akkaunti huquqi berilmagan va u service akkaunt parolini qo'lda teryapti. Kiosk paroli qurilmani tayyorlash yo'riqnomasidan keladi. Tavsiya shu sababga yo'naltirilsa, topilma qaytmaydi: foydalanuvchiga o'z akkaunti bilan huquq berish, service akkauntga interaktiv va tarmoq logonini cheklash, tayyorlash shablonini yangilash.

Shuningdek oshkor bo'lgan sirning ishlatilganini tekshiring. `svc_backup` uchun oxirgi haftalardagi logon hodisalarida (`4624`) manba hostlar ro'yxatini chiqaring: zaxira serveridan boshqa joydan kirish bo'lsa, bu endi konfiguratsiya topilmasi emas, ehtimoliy incident. Bunday holatda auditni davom ettirishdan oldin mijozning aloqa shaxsiga xabar bering.

## Qachon qo'llamaslik kerak

**Topilgan parolni sinab ko'rish.** Kirish boshqa tizimga, ko'pincha boshqa egaga tegishli. RoE buni alohida ruxsat etmagan bo'lsa, faqat topilmani xabar qiling va egasidan tasdiq so'rang.

**Butun diskni va foydalanuvchi hujjatlarini ko'r-ko'rona qidirish.** Shaxsiy yozishmalar va ma'lumot auditga kirmaydi. Qidiruv joylari va fayl turlari oldindan kelishiladi, natija minimal saqlanadi.

**Skaner natijasini filtrsiz topshirish.** Namuna qiymatlar, test kalitlari va `$` havolalar yolg'on topilma beradi. Har birini kontekstdan tekshiring.

**"Base64 qilingan, demak himoyalangan" deyish.** Kodlash shifrlash emas. Teskari ishlay oladigan har kim qiymatni oladi.

**Sirni o'chirib, almashtirmaslik.** Zaxira, snapshot, EDR jurnali va boshqa nusxalar qolgan bo'lishi mumkin.

## Himoyachi nuqtai nazaridan

Aniqlash: maxfiy fayllar va kalitlarga SACL qo'yilsa, o'qishlar `4663` hodisasida ko'rinadi (fayl tizimi va registry auditi subkategoriyalari); Linux'da `auditd` kuzatuv qoidalari. Eng arzon signal canary: hech qaysi jarayonga kerak bo'lmagan, faqat tuzoq sifatida qo'yilgan hisob ma'lumoti; u bilan kirishga urinish darhol alert beradi (51-darsdagi canary akkaunt g'oyasi). Service akkauntning odatdagidan boshqa hostdan logon qilishi ham sizgan parol belgisi.

Oldini olish: sirlar secret manager, gMSA, LAPS va vaqtinchalik kalitlarda; repozitoriy va host skanlari muntazam; o'rnatish shablonlarida parol yo'q; skriptlar parolni argument sifatida qabul qilmaydi; zaxira nusxalar asl fayl ruxsatlarini saqlaydi.

Hisobotga yoziladi: yo'l yoki kalit, o'qiy oladiganlar, niqoblangan qiymat, qaysi akkaunt va tizimga tegishli ekani, sinab ko'rilgan-ko'rilmagani, tuzatish tartibi. Kritik holatda (domen yoki production akkaunti) hisobot kutilmaydi, mijozga darhol kelishilgan kanal orqali xabar beriladi (92-dars).

## Xulosa

- Sir fayl, registry, shell tarixi, GPP qoldig'i va muhit sozlamalarida qoladi; nusxalar asl fayldan ochiqroq bo'lishi mumkin.
- Dalil niqoblanadi, topilgan sir alohida ruxsatsiz ishlatilmaydi.
- Yashirish, kodlash va tarix filtri shifrlash o'rnini bosmaydi.
- Tuzatish tartibi: almashtirish, sessiyalarni bekor qilish, loglarni ko'rish, qoldiqni o'chirish, manbani tuzatish.
- Uzoq muddatli yechim: sirni saqlamaydigan yoki vaqtinchalik qiladigan mexanizm.
