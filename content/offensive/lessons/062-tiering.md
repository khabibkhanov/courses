---
n: 62
slug: tiering
title: "Tiering modeli va privileged access"
summary: "Nega domen adminining oddiy kompyuterga login qilishi butun domenni xavfga qo'yadi. Klassik Tier 0/1/2 modeli va uning Microsoft enterprise access model (control, management, data/workload plane) ga evolyutsiyasi, admin akkauntlarni ajratish, Privileged Access Workstation, Protected Users va Windows LAPS. Laboratoriyada tier buzilishlarini sessiyalar va `4624` hodisalari bo'yicha topish va tuzatish."
duration: 55
sources:
  - id: ms-privileged-access
    note: "Enterprise access model: AD tier modelidan evolyutsiya, control, management va data/workload plane, yuqori plane'ni quyidan boshqarib bo'lmaslik tamoyili"
  - id: ms-protected-users
    note: "Protected Users a'zoligi: NTLM yo'q, delegatsiya yo'q, TGT 240 daqiqa, service va computer akkauntlarni qo'shmaslik, sinovsiz admin guruhlarini qo'shmaslik"
  - id: ms-laps
    note: "Windows LAPS lokal administrator parolini har qurilmada almashtiradi va AD yoki Microsoft Entra ID'da ACL va ixtiyoriy shifrlash bilan saqlaydi"
  - id: ms-event-4624
    note: "4624 logon turlari: 2 interaktiv, 3 tarmoq, 10 masofaviy interaktiv; qaysi akkaunt qayerga kirganini ko'rsatadi"
  - id: ms-event-4672
    note: "4672 hodisasi: maydonlari va qachon yoziladi"
quiz:
  - q: "Domain Admin akkaunti `FS01` ga RDP bilan kirib turibdi. Tiering nuqtai nazaridan asosiy muammo nima?"
    options:
      - "RDP protokoli domen serverlarida taqiqlangan, admin konsoldan kirishi shart"
      - "Server egallansa, unda turgan Domain Admin credential'i ham xavf ostida qoladi"
      - "Domain Admin akkaunti hech bir tizimga, jumladan DC'ga ham interaktiv kirmasligi kerak"
      - "Fayl serverida parol siyosati yo'q, shuning uchun admin paroli tez eskirib qoladi"
    answer: 1
    explain: "Tiering qoidasi nazorat yuqoridan pastga: yuqori tier sirlari quyi tier kompyuteriga tushmasin. Protokol emas, qaysi akkaunt qaysi mashinaga kirayotgani muammo."
  - q: "Microsoft enterprise access model'ida klassik Tier 0 nimaga aylanadi?"
    options:
      - "User access plane'ga: foydalanuvchi ish stollari va qurilmalarining nazoratiga"
      - "Data/workload plane'ga: biznes ma'lumotlari va ularni ishlaydigan serverlarga"
      - "Control plane'ga: identifikatsiya va kirish nazoratining barcha jihatlariga"
      - "U bekor qilingan: Zero Trust modelida alohida yuqori daraja umuman qolmagan"
    answer: 2
    explain: "Hujjatga ko'ra Tier 0 control plane'ga kengayadi, Tier 1 management va data/workload plane'ga bo'linadi, Tier 2 ham user va app access yo'nalishlariga bo'linadi."
  - q: "Windows LAPS qaysi muammoni hal qiladi?"
    options:
      - "Domen administratori parolini barcha DC'larda avtomatik almashtirib turishni"
      - "Barcha kompyuterda lokal administrator paroli bir xil bo'lib qolishi muammosini"
      - "Kerberos ticket'larini kuchliroq algoritm bilan shifrlab, o'g'irlanishdan himoyalashni"
      - "Kompyuterlar orasidagi gorizontal ulanishlarni firewall qoidalari bilan to'sishni"
    answer: 1
    explain: "LAPS har qurilmaning lokal admin parolini alohida va davriy almashtiradi. U tiering o'rnini bosmaydi, faqat gorizontal harakatni toraytiradi."
  - q: "`4624` da `TargetUserName` = `adm_karimov`, kompyuter ish stoli, `LogonType` = 10. Eng to'g'ri reaksiya?"
    options:
      - "Normal holat: admin akkaunti boshqaruv uchun istalgan kompyuterga kira oladi"
      - "Muvaffaqiyatsiz urinish: kirish bo'lmagani uchun hisobot darajasida qayd etish yetadi"
      - "Tier chegarasi buzilgan: sababi tekshiriladi va bunday logon GPO bilan to'siladi"
      - "Xulosa chiqmaydi: `4624` logon turini saqlamaydi, avval firewall logi kerak"
    answer: 2
    explain: "`4624` logon turini yozadi (10 masofaviy interaktiv). Imtiyozli akkauntning quyi tier mashinasidagi logoni alert berishi va texnik jihatdan to'silishi kerak."
  - q: "Admin kundalik pochta va brauzerni ham `adm_` akkaunti bilan ishlatadi. Nega bu yomon?"
    options:
      - "Pochta serveri imtiyozli akkauntni qabul qilmaydi va xatlar yo'qolib qoladi"
      - "Eng katta hujum yuzasi ochiladi: akkaunt buzilsa, darhol eng yuqori huquq qo'ldan ketadi"
      - "Brauzer Kerberos'ni qo'llamaydi, shuning uchun admin paroli ochiq holda yuboriladi"
      - "Bu asosan litsenziya va hisob-kitob muammosi: xavfsizlikka sezilarli ta'siri yo'q"
    answer: 1
    explain: "Ajratilgan akkaunt va ajratilgan qurilma (PAW) fishing yoki brauzer zaifligidan kelgan kompromissni admin huquqidan uzib qo'yadi."
  - q: "Tiering'ni qayerdan boshlash eng oqilona?"
    options:
      - "Barcha serverni bir kechada qayta o'rnatib, hamma cheklovni bir yo'la yoqish"
      - "Tier 0 aktivlari va kirishlarini ro'yxatlab, shu akkauntlar logonini cheklash"
      - "Avval barcha foydalanuvchilar uchun minimal parol uzunligini 30 ga ko'tarish"
      - "Eski tizimga tegmay, faqat yangi qo'shiladigan serverlarga qoida yozib borish"
    answer: 1
    explain: "Nimani himoyalash kerakligini bilmasdan cheklov qo'yib bo'lmaydi. Inventar, keyin logon cheklovlari, keyin qurilma va jarayonlar."
task:
  title: "Tier buzilishlarini topish"
  prompt: |
    `violations(sessions, tiers)` funksiyasini yozing. `sessions` `{ account, computer }` ro'yxati, `tiers` nom -> tier raqami (0 eng yuqori). Buzilish: akkaunt tier raqami kompyuter tier raqamidan **kichik** (yuqori imtiyozli akkaunt quyi tier mashinasida). Natija `"account@computer"` satrlari, avval akkaunt tier raqami kichigi, teng bo'lsa alifbo bo'yicha. `tiers` da yo'q nom tier 2 deb olinadi.
  lang: ts
  starter: |
    type S = { account: string; computer: string };

    function violations(sessions: S[], tiers: Record<string, number>): string[] {
      // TODO: taqqoslash yo'nalishi va saralashni to'g'rilang
      return sessions.filter((s) => tiers[s.account] > tiers[s.computer]).map((s) => s.account + "@" + s.computer);
    }

    const tiers = { adm_karimov: 0, "DC01$": 0, "FS01$": 1, "WS-101$": 2 };
    console.log(violations([{ account: "adm_karimov", computer: "FS01$" }, { account: "adm_karimov", computer: "DC01$" }], tiers).join(", "));
  solution: |
    type S = { account: string; computer: string };

    function violations(sessions: S[], tiers: Record<string, number>): string[] {
      const t = (n: string) => tiers[n] ?? 2;
      return sessions
        .filter((s) => t(s.account) < t(s.computer))
        .map((s) => ({ key: s.account + "@" + s.computer, tier: t(s.account) }))
        .sort((a, b) => a.tier - b.tier || a.key.localeCompare(b.key))
        .map((x) => x.key);
    }

    const tiers = { adm_karimov: 0, "DC01$": 0, "FS01$": 1, "WS-101$": 2 };
    console.log(violations([{ account: "adm_karimov", computer: "FS01$" }, { account: "adm_karimov", computer: "DC01$" }], tiers).join(", "));
  solutionNotes: |
    - Kichik raqam yuqori tier, shuning uchun shart `<`.
    - Quyi tier akkaunti yuqori tier mashinasiga kirishi bu qoida doirasida emas: u alohida (ruxsat) tekshiruvi.
    - `??` bilan standart 2: noma'lum mashina eng kam ishonchli deb olinadi.
    - Saralash hisobotda eng og'ir buzilish birinchi turishi uchun.
  checklist:
    - "DC'dagi Tier 0 sessiyasi buzilish emas"
    - "Tier 0 akkaunt Tier 1 va 2 da buzilish"
    - "quyi akkaunt yuqori mashinada bu qoidaga kirmaydi"
    - "natija akkaunt tier'i bo'yicha saralangan"
---

## Muammo

59-darsdagi graf tahlilida dispetcherning akkauntidan domain controller'gacha yo'l chiqadi va uning bir necha qirrasi bitta turdagi sababdan: yuqori huquqli akkaunt past ishonchli mashinada sessiya ochgan. Avtopark MChJ administratori A. Karimov o'zining admin akkaunti bilan fayl serveriga kirgan va sessiya yopilmagan. Fayl serverini oddiy guruh ham boshqaradi. Natijada serverni egallagan odam domen adminining hisob ma'lumotiga ham yaqinlashadi.

Bunday sessiyalarni bitta-bitta tozalash yordam bermaydi: ertaga yana paydo bo'ladi. Muammo tashkiliy: kim qaysi mashinaga qaysi akkaunt bilan kirishi mumkinligi haqida qoida yo'q. Bu qoida **tiering** deyiladi. Baholashda topiladigan "Tier 0 akkaunt Tier 1 serverda" kabi topilmaning mohiyatini mijozga tushuntira olish pentesterning eng qimmatli ko'nikmalaridan biri.

## Asosiy g'oya

### Asosiy qoida: nazorat yuqoridan pastga

Kompyuter ustidan nazoratga ega kishi shu mashinadagi sessiyalar, xizmat parollari va xotiradagi hisob ma'lumotiga ham yaqin. Demak imtiyozli akkaunt past ishonchli mashinaga kirsa, o'sha mashinani boshqaradigan har kim imtiyozga yaqinlashadi. Qoida oddiy: yuqori darajadagi hisob ma'lumoti quyi darajadagi mashinaga tushmaydi; yuqori aktivni quyidan boshqarib bo'lmaydi.

### Klassik tier modeli

| Tier | Nima | Kim boshqaradi |
|---|---|---|
| Tier 0 | Identifikatsiya tizimi: domain controller, AD, ularni boshqara oladigan akkaunt va tizimlar | Faqat Tier 0 adminlar |
| Tier 1 | Serverlar va ilovalar | Server adminlar |
| Tier 2 | Ish stollari va foydalanuvchilar | Helpdesk, qurilma adminlari |

Tier 0 ga faqat domain controller kirmaydi. Unga DC'ni nazorat qila oladigan hamma narsa kiradi: `Domain Admins`, `Enterprise Admins`, `Schema Admins`, `Administrators`, `Backup Operators`, `Account Operators`, `Server Operators` guruhlari, `krbtgt`, replikatsiya huquqiga ega akkauntlar, DC'ni boshqaradigan zaxira va virtualizatsiya tizimlari. Baholashda eng ko'p o'tkazib yuboriladigani aynan shu oxirgilar: zaxira xizmati DC nusxasini o'qiy olsa, u Tier 0.

### Enterprise access model

Microsoft'ning hozirgi hujjati klassik modelni **enterprise access model** ga kengaytiradi, chunki endi boshqaruv faqat on-premises AD emas, cloud ham. Unda control plane (identifikatsiya va kirish nazorati), management plane (korporativ IT boshqaruvi) va data/workload plane (biznes ma'lumot va ilovalar) ajratiladi, ustiga foydalanuvchi va ilova kirish yo'llari. Hujjatga ko'ra Tier 0 control plane'ga kengayadi, Tier 1 management va data/workload plane'ga bo'linadi. Tamoyil o'zgarmaydi: yuqori darajani quyidan boshqarish (hujum bilan ham, qonuniy jarayonni suiiste'mol qilib ham) imkoni to'silsin.

### Nega sessiya shunchalik muhim

Parolni almashtirish yoki guruhdan chiqarish darhol ko'rinadigan tuzatish, sessiya esa har kuni qayta paydo bo'ladigan holat. Admin bir marta shoshilib ulanadi, "tezda ko'rib chiqaman" deydi va seansni uzmaydi. Shu sababli tiering qoidasi odam intizomiga emas, tizim taqiqiga tayanadi: taqiqlangan joyga kirish urinishi muvaffaqiyatsiz bo'lsin va log yozilsin. Baholashda sessiya ma'lumoti vaqtning bitta nuqtasini ko'rsatadi: kecha kirgan admin bugungi yig'ishda ko'rinmasligi mumkin. Shuning uchun "buzilish topilmadi" degan xulosa uchun bir necha haftalik logon loglari ham ko'riladi.

Xizmat sessiyalari ham shu qoidaga kiradi. Laboratoriyada `FS01$` da `svc_sql` sessiyasi bor: xizmat akkaunti Tier 0 deb sanalmaydi, lekin unda replikatsiya huquqi bor. Ya'ni model tier raqami bilan haqiqiy ta'sir orasida farq bo'lishi mumkin va pentester ikkalasiga qaraydi.

## Chuqurroq: cheklov mexanizmlari

### Akkauntni ajratish

Har admin uchun kamida ikki akkaunt: kundalik ishga oddiy, boshqaruvga alohida (`adm_` kabi). Boshqaruv akkaunti pochta, brauzer va hujjat bilan ishlatilmaydi.

### Privileged Access Workstation

**Privileged Access Workstation** (PAW) faqat boshqaruv uchun ishlatiladigan, mustahkamlangan qurilma. Admin akkaunti faqat shu qurilmadan kiradi. Qoidani texnik majburlash kerak: GPO'dagi "Deny log on" huquqlari, autentifikatsiya siyosatlari va silo'lar, firewall. "Kirmaslikni so'rash" siyosati ishlamaydi.

### Protected Users

**Protected Users** guruhi a'zolari uchun DC NTLM autentifikatsiyasiga yo'l qo'ymaydi, delegatsiya qilmaydi, TGT 240 daqiqa (4 soat) va undan uzaytirilmaydi; mijoz tomonda ham ochiq parol va uzoq muddatli kalit keshlanmaydi. Talab: domen funksional darajasi Windows Server 2012 R2 yoki yuqori va AES kaliti. Microsoft ogohlantiradi: xizmat va kompyuter akkauntlarini qo'shmang, admin guruhlarini sinovsiz qo'shmang, aks holda kirishdan qulflanib qolish mumkin. Shuning uchun doim alohida, sinalgan "break glass" akkaunt jarayoni kelishiladi.

### Windows LAPS

Barcha ish stollarida lokal administrator paroli bir xil bo'lsa, bitta mashinadan olingan parol boshqalarini ochadi. **Windows LAPS** har qurilmaning parolini avtomatik almashtiradi va AD yoki Microsoft Entra ID'da saqlaydi, o'qish huquqi ACL bilan cheklanadi, AD'da shifrlash ham mumkin. LAPS'ni o'qiy oladigan guruh keng bo'lsa (laboratoriyada `Workstation Admins`), muammo boshqa joyga ko'chadi: huquq inventarga kiradi (58-dars).

### Bog'lanishlarni ko'rish

Tier buzilishi faqat sessiya emas. Yana: Tier 0 aktivga yozish huquqi bor quyi akkaunt (ACL), Tier 0 serverini boshqaradigan quyi tier GPO, DC nusxasini o'qiy oladigan zaxira akkaunti. Graf tahlili (59-dars) shu qirralarni ko'rsatadi, tiering esa ularning qaysilari qoidaga zid ekanini hukm qiladi.

### Bosqichma-bosqich joriy etish

Bir kunda hamma narsani qayta qurish shart emas va xavfli. Tartib: (1) Tier 0 inventari, (2) Tier 0 akkauntlarning quyi mashinalarga logonini avval audit rejimida kuzatish, (3) to'sish, (4) PAW, (5) keyingi tier'lar.

### Baholashda Tier 0 inventarini qanday tuzish kerak

Guruh ro'yxati boshlanish, xulosa emas. Har bir Tier 0 aktivi uchun "buni kim o'zgartira oladi yoki o'qiy oladi" deb orqaga yuring. Odatda quyidagilar chiqadi:

- DC'ni ishga tushiradigan virtualizatsiya platformasi va uning administratorlari;
- DC diskidan yoki katalog bazasidan nusxa oladigan zaxira tizimi va uning xizmat akkaunti;
- DC'ga agent o'rnatadigan monitoring, antivirus yoki dasturiy ta'minot tarqatish tizimi;
- Tier 0 akkauntlarning parolini reset qila oladigan helpdesk delegatsiyasi;
- identifikatsiyani cloud bilan sinxronlaydigan server.

Bularning har biri "server" ko'rinadi, lekin ta'siri domain controller bilan teng. Mijoz bilan suhbatda aynan shu ro'yxat eng ko'p bahs tug'diradi: tizim egasi uni Tier 1 deb biladi. Bahsni huquq dalili hal qiladi, pentester fikri emas.

### Ish jarayoniga ta'siri

Tiering odamlarning kundalik ishini o'zgartiradi. Server administratori endi helpdesk so'rovida ish stoliga admin akkaunti bilan ulana olmaydi, unga boshqa akkaunt va boshqa yo'l kerak. Zaxira agenti keng akkaunt o'rniga tor huquqli identifikator talab qiladi. Bu qulaylik yo'qotilishi ochiq aytilsin va har ish turi uchun muqobil yo'l ko'rsatilsin, aks holda qoida istisnolar ro'yxatiga aylanib ketadi. Istisno qilinsa, egasi, sababi va tugash sanasi yozilsin.

## Misol: tier buzilishlarini topish

> **Ta'lim maqsadida.** Sessiya va guruh ma'lumotini yig'ish hamda logon hodisalarini modellash faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda egasining yozma ruxsati va scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Avval Tier 0 ro'yxati va buzilishlar.

```pt run
const lab = pt.lab();
const t = lab.ad.tiering();
console.log("Tier 0:", t.tier0.join(", "));
console.log("fs01 tier:", t.tierOf("fs01"), "| ws-101 tier:", t.tierOf("ws-101"), "| Server Admins tier:", t.tierOf("Server Admins"));
for (const v of t.violations) console.log("BUZILISH:", v.account, "(Tier " + v.accountTier + ") ->", v.computer, "(Tier " + v.computerTier + ")");
console.log("DC yozuvi:", lab.eng.events({ source: "dc" }).map((e: any) => e.kind).join(", "));
```

```text
Tier 0: corp.avtopark.test, Administrator, krbtgt, adm_karimov, svc_backup, DC01$, Domain Admins, Schema Admins, Enterprise Admins, Administrators, Account Operators, Server Operators, Backup Operators
fs01 tier: 1 | ws-101 tier: 2 | Server Admins tier: 1
BUZILISH: adm_karimov (Tier 0) -> FS01$ (Tier 1)
DC yozuvi: ldap-query
```

Tier 0 ro'yxatida e'tibor bering: `svc_backup` `Backup Operators` a'zosi sifatida Tier 0. Kimdir uni "oddiy zaxira akkaunti" deb o'ylashi mumkin, lekin u DC ustidan huquqqa ega. Bitta buzilish: `adm_karimov` `FS01$` da. Yig'ish faoliyati telemetriyada bitta katalog so'rovi bo'lib turadi.

Endi buzilishni himoyachi qanday ko'radi: `4624` logon turi bilan. Laboratoriyada o'quv logon hodisalari yaratamiz.

```pt run
const lab = pt.lab();
const logons: [string, string, number][] = [["adm_karimov", "dc01", 10], ["adm_karimov", "fs01", 10], ["a.karimov", "ws-101", 2], ["adm_karimov", "ws-101", 3]];
for (const [user, computer, type] of logons) lab.ad.logon({ user, computer, type, from: "ws-101" });
const t = lab.ad.tiering();
for (const e of lab.eng.events({ source: "dc" }).filter((x: any) => x.data.eventId === 4624)) {
  const bad = t.tierOf(e.data.TargetUserName) < t.tierOf(e.host.split(".")[0]);
  console.log("4624", e.data.TargetUserName.padEnd(12), "type", e.data.LogonType, "->", e.host.split(".")[0].padEnd(7), bad ? "ALERT: tier buzildi" : "ok");
}
```

```text
4624 adm_karimov  type 10 -> dc01    ok
4624 adm_karimov  type 10 -> fs01    ALERT: tier buzildi
4624 a.karimov    type 2 -> ws-101  ok
4624 adm_karimov  type 3 -> ws-101  ALERT: tier buzildi
```

`adm_karimov` ning DC'ga logoni normal, `fs01` va `ws-101` ga kirishi alert. Qoida oddiy: akkaunt tier'i va kompyuter tier'ini solishtirish. Real muhitda `4624` mos kompyuterda yoziladi, shuning uchun Security loglari barcha serverlardan markazga kelishi kerak. Logon turi ham muhim: interaktiv (2) va masofaviy interaktiv (10) seanslar odatda hisob ma'lumotini mashinada ko'proq qoldiradi, tarmoq logoni (3) kamroq, lekin qoida baribir buzilgan.

Tuzatishni modelda ko'ramiz: sessiyani olib tashlash qirrani yopadi, lekin faqat logon cheklovi qoidani ushlab turadi.

```pt run
const lab = pt.lab();
console.log("oldin:", lab.ad.tiering().violations.length, "buzilish");
console.log(lab.ad.fix({ from: "FS01$", rel: "HasSession", to: "adm_karimov" }));
console.log("keyin:", lab.ad.tiering().violations.length, "buzilish");
const p = lab.ad.graph().shortestPath("m.ergasheva", "tier0");
console.log("Tier 0 gacha yo'l hali bormi:", p ? "ha, " + p.length + " qadam" : "yo'q");
```

```text
oldin: 1 buzilish
tuzatildi: FS01$ -[HasSession]-> adm_karimov
keyin: 0 buzilish
Tier 0 gacha yo'l hali bormi: ha, 7 qadam
```

Bu muhim xulosa: tier buzilishi yopildi, lekin Tier 0 gacha yo'l boshqa qirralar (parolni reset qilish huquqi va zaxira guruhi) orqali qoldi. Tiering bitta qirra turini hal qiladi, ACL va guruh a'zoligi alohida tuzatiladi.

### Mashq: tier buzilishlarini topish

Starter taqqoslashni teskari yozgan va saralashni unutgan.

```pt run
type S = { account: string; computer: string };

function violations(sessions: S[], tiers: Record<string, number>): string[] {
  // TODO: taqqoslash yo'nalishi va saralashni to'g'rilang
  return sessions.filter((s) => tiers[s.account] > tiers[s.computer]).map((s) => s.account + "@" + s.computer);
}

const tiers = { adm_karimov: 0, "DC01$": 0, "FS01$": 1, "WS-101$": 2 };
console.log(violations([{ account: "adm_karimov", computer: "FS01$" }, { account: "adm_karimov", computer: "DC01$" }], tiers).join(", "));
```

```pt test
const T: Record<string, number> = { adm: 0, svc: 1, user: 2, dc: 0, srv: 1, ws: 2 };
const run = (list: [string, string][]) => violations(list.map(([account, computer]) => ({ account, computer })), T).join(",");
check("Tier 0 akkaunt serverda buzilish", () => run([["adm", "srv"]]) === "adm@srv");
check("DC da buzilish yo'q", () => run([["adm", "dc"], ["svc", "srv"]]) === "");
check("quyi akkaunt yuqori mashinada bu qoidaga kirmaydi", () => run([["user", "dc"]]) === "");
check("eng og'iri birinchi", () => run([["svc", "ws"], ["adm", "ws"]]) === "adm@ws,svc@ws");
check("noma'lum mashina tier 2", () => run([["adm", "yangi"]]) === "adm@yangi");
```

## Qachon qo'llamaslik kerak

**Tiering'ni bir kechada majburlamang.** Xizmatlar va zaxira vazifalari yashirin ravishda keng akkauntlarga tayanadi. Avval audit rejimida kuzating, keyin to'sing va qaytarish rejasini yozing.

**Kichik tashkilotga katta korporatsiya sxemasini ko'chirmang.** 15 kishilik ofisda to'liq PAW infratuzilmasi amalga oshmasligi mumkin. Hech bo'lmasa alohida admin akkaunt, admin logonini cheklash va LAPS.

**Tiering zaif parol, ochiq xizmat yoki yamoqsiz serverni tuzatmaydi.** U faqat buzilgan bir mashinadan yuqoriga o'tishni qiyinlashtiradi.

**"Admin hisobi endi xavfsiz" degan xulosa.** PAW buzilsa, imtiyoz buziladi: uning o'zi Tier 0 darajasida himoyalanadi va boshqariladi.

**Sessiyani ko'rsatish uchun ulanmang.** Sessiya mavjudligi konfiguratsiya va log dalili bilan isbotlanadi; admin sessiyasidan foydalanish engagement doirasidan tashqari harakat.

## Himoyachi nuqtai nazaridan

Aniqlash: `4624` (kompyuterda, logon turi va manba bilan), `4672` (yangi logonga sezgir imtiyozlar berildi), `4625` va `4771` (rad etilgan urinishlar, logon cheklovi ishlayotganini ko'rsatadi). Qoidalar Tier 0 akkaunt ro'yxatiga bog'lanadi: ro'yxatdagi akkaunt ro'yxatdagi mashinalardan boshqa joyda ko'rinsa alert.

Hisobotda tiering topilmasi shunday yoziladi: aktiv (kompyuter), dalil (akkaunt va tier'i, qachon va qaysi logda ko'rilgan), ta'sir (mashina egallansa nimaga yo'l ochiladi), tavsiya (cheklov, PAW, LAPS), retest mezoni ("30 kun davomida Tier 0 akkauntning quyi tier'da `4624` si yo'q"). Mijoz uchun eng foydalisi bitta rasm: nazorat yo'nalishi va uni buzayotgan qirralar.

### Mijozga tushuntirish

Tiering'ni "admin qulayligini kamaytirish" deb emas, sug'urta deb tushuntiring: bitta ish stoli buzilishi butun domen hodisasiga aylanmasin. Rahbarga bitta savol foydali: "Dispetcherning kompyuteri buzilsa, hujumchi qaysi mashinagacha boradi?" Graf shu savolga aniq qadamlar bilan javob beradi, tiering esa bu zanjirni qayerda uzishni ko'rsatadi.

## Xulosa

- Yuqori tier hisob ma'lumoti quyi tier mashinasiga tushmasligi kerak; bu tiering'ning butun mohiyati.
- Tier 0 faqat DC emas: uni nazorat qila oladigan guruh, akkaunt va tizimlar ham.
- Zamonaviy Microsoft modeli control, management va data/workload plane deb ajratadi.
- PAW, alohida admin akkaunt, logon cheklovlari, Protected Users va LAPS birga ishlaydi.
- Keyingi dars bu buzilishlarni va boshqa hujum izlarini hodisa ID'lari bilan aniqlashni yig'adi.
