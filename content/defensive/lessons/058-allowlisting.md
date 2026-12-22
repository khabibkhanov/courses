---
n: 58
slug: allowlisting
title: "Application allowlisting va attack surface reduction"
summary: "Faqat ruxsat etilgan dasturlar ishlashi: path, hash va publisher qoidalari, ularning kuchi va zaif joyi, audit rejimidan enforce rejimiga o'tish, Windows'da App Control hodisalari va attack surface reduction qoidalari. Laboratoriyada audit natijasidan qoida rejasini tuzasiz va foydalanuvchi yozadigan papkani ochib yuboradigan qoidalarni topasiz."
duration: 50
sources:
  - id: nist-800-167
    note: "Fayl atributlari (path, hash, publisher va boshqalar), audit va enforcement rejimlari, bosqichma-bosqich joriy etish"
  - id: ms-appcontrol
    note: "App Control for Business: dastur va drayverlar ishga tushishini cheklash; qoida turlari, ustuvorlik tartibi va hodisa identifikatorlari (hujjat bo'limlari)"
  - id: ms-asr
    note: "Attack surface reduction qoidalari ro'yxati, jumladan ofis dasturlaridan child process yaratishni bloklash"
quiz:
  - q: "Audit rejimida kecha `3076` hodisalari ko'p chiqdi. Bu nimani anglatadi?"
    options:
      - "O'sha dasturlar bloklangan va foydalanuvchilar ularni ishga tushira olmagan"
      - "Dasturlar ishlagan, lekin enforce'da bloklanardi: egasi va sababi aniqlanadi"
      - "Bu fayllarning hammasi zararli, chunki ro'yxatda yo'q narsa zararli sanaladi"
      - "Siyosat noto'g'ri tuzilgan, shuning uchun hamma fayl allow ro'yxatiga qo'shiladi"
    answer: 1
    explain: "Audit rejimi hech narsani to'xtatmaydi, faqat yozadi. U qoidalarni sozlash uchun; natija tekshiruvsiz allow ro'yxatiga qo'shilmaydi."
  - q: "`C:\\Windows\\**` path qoidasi bor, `Temp` uchun alohida qoida yo'q. Asosiy xavf nima?"
    options:
      - "Xavf yo'q, chunki `C:\\Windows` ichidagi hamma papkaga faqat administrator yoza oladi"
      - "Qoida juda tor: `Temp` ga tushgan tizim yangilanishlari bloklanib, ishni to'xtatadi"
      - "Path qoidasi bor joyda hash va publisher qoidalari baholanmay, e'tiborsiz qoladi"
      - "Ayrim ichki papkaga oddiy foydalanuvchi yoza oladi, u yerdagi fayl ham qoidaga mos keladi"
    answer: 3
    explain: "Path qoidasi fayl kimligini emas, joyini tekshiradi. Yozish huquqi cheklanmagan har ichki papka ochiq eshik. App Control ish vaqtida yozuvchanlikni tekshiradi, lekin uni o'chirish yoki boshqa vosita ishlatish mumkin."
  - q: "Hash qoidasi bilan ruxsat berilgan eski hisobot dasturi yangilandi va ishlamay qoldi. Sabab?"
    options:
      - "Yangi faylning digesti boshqa, shuning uchun eski hash qoidasi unga mos kelmaydi"
      - "Hash qoidasi publisher'ni ham tekshiradi, yangilanishda esa imzo sertifikati almashgan"
      - "Hash qoidasi fayl yo'liga bog'langan, yangilanish esa dasturni boshqa papkaga ko'chirgan"
      - "Yangilangan fayl avtomatik deny ro'yxatiga tushib, administrator tasdig'ini kutib turadi"
    answer: 0
    explain: "Hash bitta aniq faylni bildiradi. Aniqligi kuchli tomoni, yangilanishda qo'lda ish esa narxi."
  - q: "Publisher qoidasi \"shu ishlab chiqaruvchining hamma fayli\" ga ruxsat beradi. Qaysi fikr to'g'ri?"
    options:
      - "Bu eng xavfsiz variant, chunki imzolangan vositani hujumchi hech qachon ishlata olmaydi"
      - "U imzosiz fayllarga ham o'tadi, agar ular noshir papkasida tursa"
      - "Qulay, lekin keng: o'sha imzo bilan chiqqan istalgan vositaga ham ruxsat beradi"
      - "Har yangilanishda buziladi, chunki yangi versiyaning imzosi boshqa noshirni ko'rsatadi"
    answer: 2
    explain: "Imzo kelib chiqishni bildiradi. Ishlab chiqaruvchining ko'p vositasi orasida suiiste'mol qilinishi mumkinlari bor (56-dars)."
  - q: "Ofis dasturidan child process yaratishni bloklaydigan ASR qoidasini yoqishdan oldin birinchi qadam?"
    options:
      - "Darhol block rejimida butun parkka tarqatib, shikoyat kelgan hostlarda qoidani o'chirish"
      - "Audit rejimida yoqib, qaysi qonuniy vazifalar bunga tayanishini hodisalardan aniqlash"
      - "Warn rejimini yakuniy himoya qilib, qarorni foydalanuvchiga qoldirish"
      - "Hamma ofis qo'shimchalarini istisnoga yozib, birdaniga block rejimini yoqish"
    answer: 1
    explain: "Audit rejimi ta'sirni ishga tegmasdan o'lchaydi. Keyin istisnolar egasi bilan yoziladi va bosqichma-bosqich block'ga o'tiladi."
  - q: "Siyosatda bir fayl uchun ham allow, ham deny qoidasi mos keldi. App Control qanday qaror qiladi?"
    options:
      - "Siyosatda birinchi yozilgan qoida yutadi, keyingi mos qoidalar umuman o'qilmaydi"
      - "Allow yutadi, chunki ruxsat ro'yxatidagi fayl ish jarayoniga kerak deb hisoblanadi"
      - "Aniqroq identifikator yutadi: hash qoidasi har doim path qoidasidan ustun turadi"
      - "Explicit deny qoidalari birinchi ko'riladi, shuning uchun fayl rad etiladi"
    answer: 3
    explain: "Microsoft hujjatidagi ustuvorlik tartibida avval barcha explicit deny, keyin explicit allow ko'riladi."
task:
  title: "Audit natijasidan qoida rejasi"
  prompt: |
    `plan(files, rules)` funksiyasini yozing. `files`: `path`, `sha256`, `publisher` (imzosiz bo'lsa `null`). `rules` allowlist qoidalari. Har fayl uchun (kirish tartibida) bitta so'z qaytaring:

    - qoidalar ruxsat bersa: `"bor"`;
    - deny qoidasi mos kelsa: `"taqiqlangan"`;
    - aks holda fayl foydalanuvchi yoza oladigan papkada (`Users`, `Temp`, `ProgramData`, `AppData`) bo'lsa: `"tergov"`;
    - aks holda imzolovchi bo'lsa `"publisher"`, bo'lmasa `"hash"`.

    Starter yozuvchi papkani tekshirmaydi va deny holatini ajratmaydi.
  lang: ts
  starter: |
    type F = { path: string; sha256: string; publisher: string | null };
    type R = { id: string; type: "publisher" | "hash" | "path"; value: string; action?: "allow" | "deny" };

    function plan(files: F[], rules: R[]): string[] {
      // TODO: deny, yozuvchi papka va imzoni hisobga oling
      const res = soc.host.allowlist(files, rules);
      return files.map((f, i) => (res[i].decision === "allowed" ? "bor" : f.publisher ? "publisher" : "hash"));
    }

    const apps = soc.host.sampleApps();
    console.log(plan(apps.files, apps.rules));
  solution: |
    type F = { path: string; sha256: string; publisher: string | null };
    type R = { id: string; type: "publisher" | "hash" | "path"; value: string; action?: "allow" | "deny" };

    function plan(files: F[], rules: R[]): string[] {
      const res = soc.host.allowlist(files, rules);
      return files.map((f, i) => {
        const r = res[i];
        if (r.decision === "allowed") return "bor";
        if (r.rule) return "taqiqlangan";
        if (/\\(users|temp|programdata|appdata)\\/i.test(f.path)) return "tergov";
        return f.publisher ? "publisher" : "hash";
      });
    }

    const apps = soc.host.sampleApps();
    console.log(plan(apps.files, apps.rules));
  solutionNotes: |
    - Modelda deny mos kelganda `rule` maydonida shu qoida turadi, hech narsa mos kelmasa `null`.
    - Yozuvchi papkadagi noma'lum faylga qoida yozilmaydi: avval u qayerdan kelgani aniqlanadi.
    - Papka ro'yxati o'quv soddalashtirishi; real baho papkaning haqiqiy ruxsatlariga qaraydi.
    - `publisher` taklifi ham avtomatik qabul emas: imzolovchi kimligi va fayl zarurligi tekshiriladi.
  checklist:
    - "ruxsatli va taqiqlangan fayllar ajratilgan"
    - "yozuvchi papkadagi fayl imzolangan bo'lsa ham tergovga ketadi"
    - "imzosiz va himoyalangan joydagi fayl hash"
    - "natija fayllar tartibida"
---

## Muammo

Avtopark MChJ dispetcherlik stansiyalarida hujjat ochilgandan keyin noma'lum `yangilovchi.exe` paydo bo'ldi. Antivirus jim: fayl yangi, hech kim uni "zararli" deb belgilamagan. 56-darsda ko'rganingizdek, hujumchi tizim vositalarini ham ishlatadi. Nima yomonligini ro'yxatlash (**denylist**) har doim orqada qoladi, chunki yomon narsalar cheksiz.

Teskari savol: bu stansiyada qaysi dasturlar ishlashi kerak? Javob odatda qisqa: ofis, brauzer, dispetcherlik ilovasi, tizim komponentlari. Qolganini ishga tushirmaslik mumkin. Lekin noto'g'ri qurilgan bunday ro'yxat ertalab yuz kishining ishini to'xtatadi.

## Asosiy g'oya

### Allowlisting

**Application allowlisting** (NIST hujjatlarida whitelisting): faqat oldindan ruxsat etilgan dasturlar bajarilishi, qolgani rad etilishi. NIST SP 800-167 uni ro'yxat asosidagi kirish nazorati deb tasvirlaydi: ro'yxatdagiga ruxsat, qarshi ro'yxatdagiga rad, hali aniqlanmaganlarga (graylist) qo'shimcha ma'lumot kerak.

Windows'da bu vazifani **App Control for Business** (ilgari WDAC) bajaradi: u foydalanuvchi ishga tushiradigan dasturlar va yadrodagi kodni cheklaydi. Linux'da ham shu g'oyadagi vositalar bor, lekin bu darsda ularning sozlamasiga kirmaymiz.

### Uch xil identifikator

NIST SP 800-167 fayl yoki papka atributlari sifatida path, fayl nomi va o'lchami, hash, raqamli imzo yoki publisher'ni sanaydi. Har biri boshqa savolga javob beradi:

| Qoida | Nimani tekshiradi | Kuchli tomoni | Zaif tomoni |
|---|---|---|---|
| Path | Fayl qayerda | Sodda, yangilanishga chidamli | Papkaga yoza oladigan har kim fayl qo'ya oladi |
| Hash | Aynan shu baytlar | Eng aniq | Har yangilanishda o'zgaradi |
| Publisher | Kim imzolagan | Yangilanishga chidamli | Keng: o'sha imzoli hamma narsa |

NIST path'ni yakka o'zida juda zaif atribut deydi: papkaga yozish qat'iy cheklanmagan bo'lsa, u yerga qo'yilgan zararli fayl ham ishlaydi. App Control hujjati ham shu xavfni hisobga oladi: standart holatda u path qoidasi uchun ish vaqtida papkaga faqat administratorlar yoza olishini tekshiradi (bu himoyani o'chirish imkoniyati ham bor, shuning uchun siyosat sozlamasini tekshiring).

### Audit va enforcement

NIST ikki rejimni ajratadi. **Audit rejimi**: hamma narsa ishlaydi, ro'yxatda yo'qlari yozib qolinadi. **Enforcement rejimi**: ruxsatsiz narsa bloklanadi. Audit rejimi hujumni to'xtatmaydi, uning vazifasi joriy etishdan oldin ro'yxatni sozlash. Microsoft ham yangi siyosatni avval `Enabled:Audit Mode` bilan sinashni tavsiya qiladi.

```mermaid
flowchart LR
  A["Inventar: qaysi dastur kerak"] --> B["Siyosat qoralamasi"]
  B --> C["Audit: 3076 yozuvlari"]
  C --> D{"Har yozuvning egasi bormi"}
  D -->|"ha, kerak"| B
  D -->|"noma'lum"| E["Tergov"]
  C -->|"shovqin kamaydi"| F["Kichik guruhda enforce: 3077"]
  F --> G["Kengaytirish va davriy ko'rik"]
```

NIST SP 800-167 joriy etishni bosqichlarga bo'lishni tavsiya qiladi: ehtiyojni aniqlash, loyihalash, keyin sinov va joriy etish. Sababi oddiy: xatoni butun parkda emas, o'nta stansiyada topgan yaxshi.

## Chuqurroq: ustuvorlik, hodisalar va attack surface reduction

### Qaysi qoida yutadi

App Control hujjatidagi tartib: avval barcha **explicit deny** qoidalari ko'riladi, keyin explicit allow qoidalari. Hech biri mos kelmasa, siyosat sozlamasiga qarab boshqa mexanizmlar (boshqariladigan o'rnatuvchi, reputatsiya) tekshiriladi. Laboratoriya modeli faqat deny ustunligi va sukut bo'yicha rad qoidasini takrorlaydi; to'liq ierarxiya emas.

Amaliy ahamiyati: keng allow (`C:\Windows\**`) yonida tor deny (`C:\Windows\Temp\**`) yozilsa, deny yutadi. Lekin deny ro'yxatiga tayangan siyosat yana denylist bo'lib qoladi: unutilgan bitta papka ochiq.

### Hodisalar

| Event ID | Ma'nosi |
|---|---|
| 3076 | Audit rejimidagi asosiy hodisa: enforce bo'lganda bloklanar edi |
| 3077 | Enforce rejimida bloklandi |
| 3089 | Bloklangan yoki audit qilingan faylning imzo ma'lumoti |

Bu yozuvlar Code Integrity loglaridan keladi va SIEM'ga yuborilishi kerak (21-darsdagi tanlash mantig'i). `3077` har biri alohida incident emas, lekin noyob fayl, yozuvchi papka yoki server ustidagi blok triage talab qiladi.

### Attack surface reduction

**Attack surface** hujumchi urinishi mumkin bo'lgan hamma kirish va bajarish yo'llari. Allowlisting ularning bir qismini yopadi. Microsoft Defender'dagi **ASR (attack surface reduction) qoidalari** esa ma'lum xulqlarni yopadi: masalan barcha ofis dasturlariga child process yaratishni bloklash yoki pochta mijozi va webmail'dan kelgan bajariladigan kontentni bloklash. Bu 56-darsdagi "ofis dasturidan interpretator" belgisining bloklovchi ko'rinishi.

Microsoft hujjatiga ko'ra qoidani block, audit yoki warn rejimida yoqish mumkin. Audit rejimi hech narsani bloklamaydi, faqat yozib qo'yadi. Warn rejimida blokni ogohlantirish oynasidan 24 soatga ochish mumkin (Defender platformasining 4.18.26060 versiyasidan boshlab buning uchun administrator tasdig'i kerak), shuning uchun uni to'liq himoya deb hisoblamang. Qoidalarni keng yoqishdan oldin audit rejimida sinash tavsiya qilinadi.

Undan tashqari attack surface kamaytirishning vositadan mustaqil yo'llari bor: keraksiz dastur va xizmatni o'chirish, foydalanuvchiga administrator huquqini bermaslik, skript interpretatorlarini faqat kerakli akkauntlarga qoldirish. Keyingi darsdagi hardening shu qatlam.

### Istisnolar

Allowlist ishga tushgan kundan istisno so'rovlari keladi. Har istisno uchun: kim so'radi, qaysi fayl va qaysi identifikator bilan, nega kerak, muddati, egasi. "Hamma narsaga ruxsat beruvchi" papka yoki "keyinroq tozalaymiz" degan qoida siyosatni bo'shatadi.

### Ro'yxat qayerdan olinadi

Boshlang'ich ro'yxatni ikki yo'l bilan tuzish mumkin: ishlab chiqaruvchi va jamoa bilgan dasturlardan qo'lda, yoki namuna mashinadagi mavjud fayllarni skanerlab. Ikkinchisi tez, lekin bitta xavfi bor: namuna mashina allaqachon zararlangan yoki ortiqcha dasturga to'la bo'lsa, o'sha narsa "ruxsatli" bo'lib qoladi. Shuning uchun namuna toza o'rnatishdan tayyorlanadi, natija ko'rib chiqiladi va har qoidaga egasi yoziladi.

Skriptlar alohida masala. Ro'yxat faqat `.exe` ni tekshirsa, interpretator orqali bajarilgan matn chetda qoladi. Kutubxona, drayver, skript va o'rnatgich qaysi birlari siyosat qamrovida ekanini aniq yozing va sinovda tekshiring. NIST SP 800-167 texnologiyalar bajariladigan fayl, kutubxona va skriptlarni turlicha qamrashini eslatadi; o'z vositangiz hujjatidan qamrov chegarasini o'qing.

### Server va ish stansiyasi

Allowlist eng kam og'riq bilan bir xil vazifali, kam o'zgaradigan mashinalarda ishlaydi: dispetcherlik stansiyasi, kassa, fayl serveri, domain controller. U yerda dastur ro'yxati qisqa va yangilanishlar rejalashtirilgan. Umumiy ofis noutbukida ro'yxat kattaroq va o'zgaruvchan, dasturchi mashinasida esa eng qiyin. Joriy etish navbatini shu tartibda tuzing: eng kam o'zgaradigan va eng muhim hostlardan boshlang. Web serverda bu g'oya yana bir foyda beradi: web akkaunti odatda ishga tushirmaydigan interpretator yoki yozilgan papkadagi binar bloklansa, web shell izi ancha erta ko'rinadi.

### Audit yozuvlarini o'qish tartibi

Audit birinchi kuni yuzlab yozuv beradi. Har yozuvni alohida emas, **fayl identifikatori bo'yicha guruhlab** ko'ring: digest, imzolovchi, yo'l, nechta host va necha marta. Keyin navbat shunday:

| Guruh | Qaror |
|---|---|
| Imzolangan, himoyalangan papkada, ko'p hostda | Egasini tasdiqlab publisher qoidasi |
| Imzosiz, ma'lum biznes ilovasi | Hash qoidasi va yangilash egasi |
| Foydalanuvchi profili yoki `Temp` dan, kam hostda | Tergov: manba, yuklab olish yo'li, ota process (53-dars) |
| Taqiqlangan ro'yxatdagi | Sababini yozib, hodisa sifatida ko'rish |

Ko'p hostda bo'lgani "xavfsiz" degani emas: zararli narsa ham tarqalgan bo'lishi mumkin. Bu faqat navbat tartibi.

Audit natijasidan qoidani avtomatik yaratib qo'shish eng xavfli qisqa yo'l. Unda audit davrida ishlagan har narsa, shu jumladan hujumchi fayli, ro'yxatga kiradi.

## Misol: audit natijasini o'qish

> **Ta'lim maqsadida.** Noma'lum dasturni ishga tushirish izi bu yerda faqat sintetik fayl ro'yxati sifatida berilgan. Zararli dasturni ishlatish Jinoyat kodeksining 278-6-moddasi (Zarar keltiruvchi dasturlar) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

`soc.host.sampleApps` bajarilgan beshta faylni va to'rt qoidani beradi. Standart rejim audit.

```soc run
const apps = soc.host.sampleApps();
const rows = soc.host.allowlist(apps.files, apps.rules);
const short = (p: string) => p.replace("C:\\Program Files", "PF").replace("C:\\Users\\s.toirova\\AppData", "AppData");
soc.table(rows.map((r) => ({ path: short(r.path), decision: r.decision, rule: r.rule ?? "-", eventId: r.eventId ?? "-" })), ["path", "decision", "rule", "eventId"]);
```

```text
 path                              | decision    | rule | eventId
-----------------------------------+-------------+------+---------
 C:\Windows\System32\notepad.exe   | allowed     | R1   | -
 PF\Avtopark\Dispatch\dispatch.exe | allowed     | R2   | -
 PF\Eski\eski-hisobot.exe          | audit-block | -    | 3076
 AppData\Roaming\yangilovchi.exe   | audit-block | -    | 3076
 C:\Windows\Temp\whsvc.exe         | audit-block | R4   | 3076
```

Uch xil yozuv uch xil qaror talab qiladi. `eski-hisobot.exe` imzosiz, lekin Program Files ostida: ehtimol eski biznes ilovasi, egasini toping. `yangilovchi.exe` foydalanuvchi profilida: avval qayerdan kelganini tekshiring. `whsvc.exe` esa deny qoidasiga (R4) tushgan: tizim papkasidagi nomga o'xshash fayl `Temp` da. Audit rejimida uchalasi ham **ishlagan**, buni tahlil yozuviga kiriting.

### Enforce, hash qoidasi va zaif qoidalar

```soc run
const apps = soc.host.sampleApps();
const eski = apps.files[2];
const withHash = [...apps.rules, { id: "H1", type: "hash" as const, value: eski.sha256 }];
for (const r of soc.host.allowlist(apps.files.slice(2, 4), withHash, { mode: "enforce" })) console.log(r.decision.padEnd(8), r.rule ?? "-", r.eventId ?? "-", r.path);
const updated = { ...eski, sha256: "yangilangan-versiya-digesti" };
console.log("yangilangandan keyin:", soc.host.allowlist([updated], withHash, { mode: "enforce" })[0].decision);
const risky = [...apps.rules, { id: "R5", type: "path" as const, value: "C:\\Users\\**" }, { id: "R6", type: "path" as const, value: "C:\\**" }];
for (const w of soc.host.weakRules(risky)) console.log(`${w.rule}: ${w.why}`);
console.log("R5 bilan yangilovchi.exe:", soc.host.allowlist(apps.files, risky, { mode: "enforce" })[3].decision);
const noDeny = apps.rules.filter((r) => r.id !== "R4");
console.log("R4 siz whsvc.exe:", soc.host.allowlist(apps.files, noDeny, { mode: "enforce" })[4].decision, "| weakRules topgani:", soc.host.weakRules(noDeny).length);
```

```text
allowed  H1 - C:\Program Files\Eski\eski-hisobot.exe
blocked  - 3077 C:\Users\s.toirova\AppData\Roaming\yangilovchi.exe
yangilangandan keyin: blocked
R5: foydalanuvchi yoza oladigan papka: har kim fayl qo'yib ishga tushira oladi
R6: butun disk ochiq
R5 bilan yangilovchi.exe: allowed
R4 siz whsvc.exe: allowed | weakRules topgani: 0
```

Hash qoidasi eski dasturni ochadi, birinchi yangilanishda yopib qo'yadi. `C:\Users\**` kabi qoida esa butun himoyani bekor qiladi: `yangilovchi.exe` ruxsatli bo'lib qoladi. Oxirgi qator eng foydali saboq: R4 olib tashlansa, `whsvc.exe` `C:\Windows\**` orqali ruxsat oladi, `weakRules` evristikasi esa hech narsa topmaydi. Qoida tekshiruvchisi faqat ko'rinadigan naqshlarni ushlaydi. Real App Control'da yozuvchanlik tekshiruvi bunday holatni yumshatadi, lekin boshqa vositada bunga tayanib bo'lmaydi.

### Mashq: audit natijasidan qoida rejasi

```soc run
type F = { path: string; sha256: string; publisher: string | null };
type R = { id: string; type: "publisher" | "hash" | "path"; value: string; action?: "allow" | "deny" };

function plan(files: F[], rules: R[]): string[] {
  // TODO: deny, yozuvchi papka va imzoni hisobga oling
  const res = soc.host.allowlist(files, rules);
  return files.map((f, i) => (res[i].decision === "allowed" ? "bor" : f.publisher ? "publisher" : "hash"));
}

const apps = soc.host.sampleApps();
console.log(plan(apps.files, apps.rules));
```

```soc test
const a = soc.host.sampleApps();
const f = (path: string, publisher: string | null) => ({ path, publisher, sha256: path });
check("laboratoriya to'plami", () => plan(a.files, a.rules).join() === "bor,bor,hash,tergov,taqiqlangan");
check("imzolangan yangi dastur publisher", () => plan([f("C:\\Program Files\\Yangi\\y.exe", "Yangi LLC")], a.rules)[0] === "publisher");
check("imzolangan, lekin profildagi fayl tergov", () => plan([f("C:\\Users\\a.karimov\\Downloads\\y.exe", "Yangi LLC")], a.rules)[0] === "tergov");
check("ProgramData'dagi imzosiz fayl tergov", () => plan([f("C:\\ProgramData\\x\\y.exe", null)], a.rules)[0] === "tergov");
check("boshqa deny qoidasi ham taqiqlangan", () => plan([f("D:\\tools\\y.exe", "Yangi LLC")], [{ id: "D", type: "publisher", value: "Yangi LLC", action: "deny" }])[0] === "taqiqlangan");
```

### Enforce rejimidan keyin

Enforce yoqilgach ish tugamaydi. Uch ko'rsatkichni kuzating: enforce qilingan hostlar ulushi (maxraj aktivlar ro'yxati, 52-dars), ochiq istisnolar soni va yoshi, `3077` yozuvlaridan qanchasi foydalanuvchi so'roviga aylangani. So'rov ko'p bo'lsa siyosat ish jarayoniga mos emas; hech qanday yozuv bo'lmasa ham tekshiring: log yetib kelmayotgan bo'lishi mumkin. Favqulodda holat uchun qaytarish yo'li oldindan sinalgan bo'lsin, chunki ishlamay qolgan ilova ustida shoshilib siyosatni butunlay o'chirish odati eng yomon natija.

## Qachon qo'llamaslik kerak

**Dasturchi mashinasida darhol enforce qilmang.** U yerda har kuni yangi binar yig'iladi. Audit, imzolash jarayoni yoki alohida siyosat kerak.

**Audit rejimini himoya deb hisoblamang.** U faqat yozadi. Yillar davomida audit'da qolgan siyosat hech narsani to'xtatmaydi.

**Inventarsiz boshlamang.** Qaysi dastur kerakligini bilmasangiz, birinchi haftada istisnolar oqimi siyosatni yo'qqa chiqaradi.

**Faqat path qoidasiga tayanmang,** ayniqsa papkaga yozish huquqi aniq cheklanmagan joyda.

**ASR yoki allowlist'ni yagona himoya deb ko'rmang.** Ruxsatli vosita ham suiiste'mol qilinadi. Telemetriya, hisob ma'lumotlarini himoyalash va imtiyozni cheklash baribir kerak.

## Amalda nima qilish kerak

- Avval bitta bir xil vazifali guruhni tanlang (dispetcherlik stansiyalari yoki serverlar) va dastur inventarini tuzing.
- Audit rejimida kamida to'liq ish siklini (oylik hisobot kunini ham) qamrang; `3076` yozuvlarini egasi bo'yicha ajrating.
- Publisher qoidalarini eng tor ishlatsa bo'ladigan darajada yozing, imzosiz biznes ilovalariga hash, path esa faqat yozishga yopiq papkaga.
- Yangilanish jarayoniga siyosat yangilashni qo'shing.
- Enforce'ni kichik guruhdan boshlang; qaytarish yo'li va navbatchi egasini yozing.
- `3077` yozuvlari uchun triage qoidasi: yozuvchi papka, noyob hash, server yoki imtiyozli akkaunt bo'lsa eskalatsiya.

## Xulosa

- Allowlist "nima ishlashi kerak" savoliga javob beradi va noma'lum narsani sukut bo'yicha rad etadi.
- Path, hash va publisher turli narx va turli zaif joyga ega; ko'pincha birga ishlatiladi.
- Audit sozlash uchun, himoya enforce'da; `3076` va `3077` farqi shu.
- Keng allow ichidagi yozuvchi papka butun siyosatni ochadi, avtomatik tekshiruv buni doim ham topmaydi.
- ASR ma'lum xavfli xulqlarni yopadi. Keyingi darsda tizimning o'zini mustahkamlaymiz va sozlamaning siljishini kuzatamiz.
