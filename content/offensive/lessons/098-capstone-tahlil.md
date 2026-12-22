---
n: 98
slug: capstone-tahlil
title: "Capstone: zaifliklar, identity va konfiguratsiya tahlili"
summary: "Avtopark engagement'ining tahlil bosqichi: zaiflik skani va ta'sirsiz tasdiqlash, tenantlar orasidagi authorization tekshiruvi, AD imtiyoz yo'li, parol auditi, cloud va host konfiguratsiya auditi. Har qadamning himoyachi tomonidagi izi o'qiladi va natijalar dalilli, takrorsiz, prioritetlangan topilmalar reestriga yig'iladi."
duration: 60
sources:
  - id: cvss4
    note: "CVSS 4.0 ball zaiflikning texnik jiddiyligini ifodalaydi, risk emasligi"
  - id: epss
    note: "EPSS ekspluatatsiya ehtimoli bahosi"
  - id: kev
    note: "Faol ekspluatatsiya qilingani ma'lum CVE'lar katalogi"
  - id: ms-privileged-access
    note: "Enterprise access model: identity va boshqaruv tekisliklarini ajratish"
  - id: cis-benchmarks
    note: "Host konfiguratsiyasi uchun bazaviy holat"
quiz:
  - q: "Zaiflik skani `CVE-2024-6387` ni banner bo'yicha ikki serverda ko'rsatdi, autentifikatsiyali tekshiruv esa paket versiyasi tuzatilganini aytdi. Reestrga nima yoziladi?"
    options:
      - "Ikkala topilma high bo'lib qoladi, chunki skaner natijasi qo'lda tekshiruvdan ustun"
      - "CVE reestr va ilovalardan butunlay o'chiriladi, go'yo u hech qachon ko'rinmagandek"
      - "Info darajasiga tushirilib, mijozdan paketni baribir zudlik bilan yangilash talab qilinadi"
      - "Topilma emas: tekshirilgan va ta'sir qilmaydi deb, dalili bilan alohida qayd qilinadi"
    answer: 3
    explain: "Tasdiqlanmagan (backport tuzatgan) holat topilma emas. Lekin mijozning o'z skaneri ham uni ko'rsatadi, shuning uchun nima tekshirilgani va natijasi ilovada saqlanadi."
  - q: "`beta` tenanti fakturasini `alfa` dispetcheri o'qiy oldi. Ta'sirni isbotlash uchun eng to'g'ri dalil qaysi?"
    options:
      - "`beta` tenantining barcha fakturalarini id bo'yicha ketma-ket yuklab olingan arxivi"
      - "Sinov tenantlari orasidagi bitta so'rov va javobning minimal kerakli qismi"
      - "Real mijozga tegishli fakturaning barcha maydonlari ko'rinib turgan to'liq skrinshoti"
      - "So'rov va javob ilova qilinmagan, \"IDOR bor\" degan pentester tasdig'ining o'zi"
    answer: 1
    explain: "Bitta juftlik authorization tekshiruvi yo'qligini isbotlaydi. Ommaviy yuklash ruxsat doirasidan chiqadi va shaxsga doir ma'lumotni ko'paytiradi, real mijoz ma'lumoti sinov akkaunti bor joyda kerak emas."
  - q: "AD grafida dispetcher akkauntidan Domain Admins gacha sakkiz bo'g'inli yo'l bor. Hisobotda eng foydali tavsiya qaysi?"
    options:
      - "Yo'lni bitta topilma qilib ko'rsatib, eng arzon uziladigan bo'g'inlarni nomlash"
      - "Sakkiz bo'g'inning har birini alohida kritik topilma qilib ro'yxatga kiritish"
      - "Domendagi barcha foydalanuvchi va servis akkauntlari parolini almashtirish"
      - "Butun domenni noldan qayta o'rnatib, akkauntlarni yangidan yaratishni so'rash"
    answer: 0
    explain: "Yo'lning qiymati zanjirda: bitta to'g'ri bo'g'inni uzish butun yo'lni yopadi (59 va 62-darslar). Bo'g'inlar alohida ko'paytirilsa, ustuvorlik yo'qoladi."
  - q: "Cloud auditda mijoz `pentest-auditor` identifikatsiyasini berdi, ochiq repo'da esa `ci-deployer` kaliti topilgan. Sinovda qaysi biri ishlatiladi?"
    options:
      - "Sizgan `ci-deployer` kaliti: haqiqiy hujumchi ham aynan shu kalitni ishlatgan bo'lardi"
      - "Ikkalasi ham, chunki natija to'liqroq bo'ladi va kalit allaqachon ochiq"
      - "Audit identifikatsiyasi; sizgan kalit ta'siri uning policy'sidan baholanadi"
      - "Hech biri: kalit sizgani aniqlangach, cloud qismi sinovdan chiqariladi"
    answer: 2
    explain: "RoE audit identifikatsiyasini beradi. Kimdir sizdirgan kalit bilan ishlash egasining ruxsatisiz akkauntdan foydalanish bilan bir xil ko'rinadi va log'da ham shunday. Uning huquqlari policy'dan o'qiladi."
  - q: "Prioritet jadvalida `CVE-2025-32463` (ichki host, CVSS 9.3, KEV'da) va ichki Redis (autentifikatsiyasiz, CVE yo'q) bor. To'g'ri fikr qaysi?"
    options:
      - "CVE raqami yo'q Redis prioritet jadvaliga kirmaydi, chunki unga ball berib bo'lmaydi"
      - "Tartibni CVSS balli belgilaydi: ball yo'q topilma avtomatik eng past o'ringa tushadi"
      - "Ikkalasining ham EPSS qiymati ko'rsatilmagan, demak ular past prioritet sifatida yoziladi"
      - "KEV va versiya tasdiqlagan CVE ustun bo'lishi mumkin, Redis kontekstga qarab baholanadi"
    answer: 3
    explain: "CVSS jiddiylik, KEV ekspluatatsiya dalili, aktiv qiymati va yetib borish esa kontekst (31 va 36-darslar). Konfiguratsiya xatosi CVE'siz ham jiddiy bo'lishi mumkin."
  - q: "Linux hostda 20 ga yaqin konfiguratsiya topilmasi chiqdi. Mijozga qanday taqdim qilasiz?"
    options:
      - "Tizimli sabab bo'yicha guruhlab, har guruhga bitta tuzatish va dalillar ilovada"
      - "Yigirmatasini ham bir xil ahamiyatda, guruhlamasdan, skaner tartibida ro'yxatlab"
      - "Eng birinchi topilganini batafsil berib, qolganlarini hisobotga umuman kiritmasdan"
      - "Tafsilot va dalillarni bermay, \"host yetarlicha himoyalanmagan\" degan umumiy gap bilan"
    answer: 0
    explain: "Bir xil ildizdan chiqqan topilmalar bitta jarayon tuzatishi bilan yopiladi. Dalillar yo'qolmaydi, ular guruh ichida qoladi."
task:
  title: "Topilmalar reestri"
  prompt: |
    `register(raw)` funksiyasini yozing. Kirish: xom natijalar massivi `{ key, asset, severity, status }`, bunda `status` `"confirmed"`, `"not-affected"` yoki `"potential"`, `severity` `"critical" | "high" | "medium" | "low"`.

    1. Faqat `"confirmed"` yozuvlar reestrga kiradi.
    2. Bir xil `key` li yozuvlar bitta qatorga birlashadi: `assets` takrorsiz, alifbo tartibida; `severity` ular ichidagi eng yuqorisi.
    3. Natija `{ key, severity, assets }` massivi: avval jiddiylik bo'yicha (critical birinchi), teng bo'lsa `key` alifbo tartibida.

    Starter tasdiq holatini tekshirmaydi va birlashtirmaydi.
  lang: ts
  starter: |
    type Sev = "critical" | "high" | "medium" | "low";
    type Raw = { key: string; asset: string; severity: Sev; status: "confirmed" | "not-affected" | "potential" };
    type Row = { key: string; severity: Sev; assets: string[] };

    function register(raw: Raw[]): Row[] {
      // TODO: filtr, birlashtirish, tartib
      return raw.map((r) => ({ key: r.key, severity: r.severity, assets: [r.asset] }));
    }

    console.log(JSON.stringify(register([
      { key: "CVE-2024-6387", asset: "www", severity: "high", status: "not-affected" },
      { key: "REDIS-NOAUTH", asset: "cache01", severity: "high", status: "confirmed" },
    ])));
  solution: |
    type Sev = "critical" | "high" | "medium" | "low";
    type Raw = { key: string; asset: string; severity: Sev; status: "confirmed" | "not-affected" | "potential" };
    type Row = { key: string; severity: Sev; assets: string[] };

    function register(raw: Raw[]): Row[] {
      const order: Sev[] = ["critical", "high", "medium", "low"];
      const rows: Row[] = [];
      for (const r of raw) {
        if (r.status !== "confirmed") continue;
        let row = rows.find((x) => x.key === r.key);
        if (!row) {
          row = { key: r.key, severity: r.severity, assets: [] };
          rows.push(row);
        }
        if (order.indexOf(r.severity) < order.indexOf(row.severity)) row.severity = r.severity;
        if (!row.assets.includes(r.asset)) row.assets.push(r.asset);
      }
      for (const row of rows) row.assets.sort();
      return rows.sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity) || a.key.localeCompare(b.key));
    }

    console.log(JSON.stringify(register([
      { key: "CVE-2024-6387", asset: "www", severity: "high", status: "not-affected" },
      { key: "REDIS-NOAUTH", asset: "cache01", severity: "high", status: "confirmed" },
    ])));
  solutionNotes: |
    - `potential` ham reestrga kirmaydi: u tekshirilishi kerak bo'lgan ishlar ro'yxatida turadi.
    - Bir zaiflik bir necha hostda bo'lsa, bitta topilma va aktivlar ro'yxati mijozga aniqroq.
    - Eng yuqori jiddiylik saqlanadi: bir hostdagi yuqori ta'sir boshqasining past ta'sirida yo'qolmaydi.
    - Tartib barqaror: har ishga tushirishda bir xil hisobot chiqadi.
  checklist:
    - "not-affected va potential reestrda yo'q"
    - "Bir xil key bitta qator, aktivlar takrorsiz"
    - "Jiddiylik bo'yicha, keyin key bo'yicha tartib"
    - "Bo'sh kirishda bo'sh massiv"
---

## Muammo

Aktivlar ro'yxati tayyor. Endi eng ko'p uchraydigan xato boshlanadi: zaiflik skaneri, AD vositasi, cloud auditor va host skripti har biri o'z hisobotini chiqaradi va ular bitta PDF'ga yopishtiriladi. Mijoz 80 qator oladi: bir qismi backport bilan tuzatilgan versiyalar, bir qismi bitta sababning o'nta ko'rinishi, eng xavfli narsa (tenantlar orasida faktura o'qilishi) esa o'rtada, chunki skaner uni umuman ko'rmaydi.

Tahlil bosqichining vazifasi natija yig'ish emas, uni **tasdiqlash, bog'lash va tartiblash**. Zaiflikni ishlatib ko'rsatish shart emas: dalil ta'sirsiz tekshiruvdan olinadi (35-dars), konfiguratsiya esa o'qiladi.

## Asosiy g'oya

Tahlil to'rt yo'nalishda boradi va har biri boshqa modulga tayanadi:

| Yo'nalish | Nima qilinadi | Dalil turi |
|---|---|---|
| Zaiflik | Skan, keyin tasdiqlash (28-36) | Versiya, paket, vendor endpoint'i |
| Web | Rol va tenant solishtirish (37-46) | So'rov juftligi va status |
| Identity | AD grafi, parol auditi (47-64) | Munosabat zanjiri, niqoblangan natija |
| Konfiguratsiya | Cloud, host auditi (65-79) | Sozlama qiymati va tuzatish |

Har yo'nalishda uchta savol: bu haqiqatan bormi (tasdiq), u qayerga olib boradi (yo'l), kim uni ko'rdi (telemetriya). Uchinchi savol 99-darsning kirishi.

## Chuqurroq: jiddiylik, ehtimollik va zanjir

### Uch xil o'lchov

CVSS 4.0 zaiflikning texnik jiddiyligini beradi, EPSS keyingi davrda ekspluatatsiya qilinish ehtimolini baholaydi, KEV esa ekspluatatsiya allaqachon kuzatilganini aytadi (30-31-darslar). Hech biri sizning mijozingizdagi riskni to'liq bermaydi: aktiv internetdami, unda qanday ma'lumot bor, himoya qatlami bormi. Laboratoriyadagi `prioritize` bahosi shu omillarni birlashtiradigan kurs modeli, standart emas.

### Zanjir

Alohida past yoki o'rta topilmalar birga yuqori riskka aylanadi. Avtopark misolida: ochiq repo'dagi kalit, uning cloud huquqlari va ochiq bucket. Zanjirni hujjatda **munosabatlar** sifatida yozing ("A topilma B ga kirish beradi"), qadam-baqadam bajarish yo'riqnomasi sifatida emas. Har bo'g'inda uni uzadigan tuzatish ko'rsatiladi. NIST ham pentest ko'pincha birikmalarni qidirishini aytadi (1-dars).

### Tasdiq chegarasi

Zanjirni oxirigacha "isbotlash" uchun real imtiyoz olish shart emas. Grafdagi yo'l konfiguratsiya faktlaridan kelib chiqadi: a'zolik, lokal administratorlik, faol sessiya. Har fakt alohida tekshiriladi va mijoz uni o'z tomonida ko'ra oladi. Microsoft'ning enterprise access modeli boshqaruv imtiyozlarini quyi darajadagi qurilmalardan ajratishni talab qiladi, grafdagi yuqori tier sessiyasi aynan shu buzilish.

### Negativ natija ham natija

"Tekshirildi, ta'sir qilmaydi" yozuvi mijozning vaqtini tejaydi. "Tekshirilmadi" esa alohida: masalan, shart tekshirilmagan zaiflik reestrga emas, ochiq savollar ro'yxatiga kiradi.

### Ish tartibi

Yo'nalishlar parallel emas, bir-biriga kirish beradigan tartibda boradi. Avval internetdan ochiq xizmatlar: ularning topilmalari shoshilinch. Keyin web authorization: uni skaner ko'rmaydi va qo'lda rejalashtirish kerak. Keyin identity: dispetcher nuqtasidan yo'llar. Oxirida konfiguratsiya auditi: u keng, lekin topilmalarning ko'pi zanjirning ikkinchi yoki uchinchi bo'g'ini.

Har kun oxirida uch qatorli holat yoziladi: nima tekshirildi, nima tasdiqlandi, nima to'sib turibdi. Kritik topilma shu kuni yuboriladi: unda qisqa tavsif, ta'sir, vaqtinchalik chora va dalil qayerda saqlanayotgani bo'ladi. Ekspluatatsiya tafsiloti yoki parol xatda yuborilmaydi.

### Dalil kartasi

Har topilma uchun yig'iladigan minimum: id, aktiv, kuzatilgan vaqt, qaysi pozitsiyadan, so'rov yoki sozlama nomi, javobning kerakli qismi va kim tasdiqlay oladi. Masalan AVP-03 kartasi: `GET /api/v1/invoices/inv-2001`, `alfa` sinov dispetcheri, status 200, obyekt `beta` tenantiga tegishli. Fakturaning summasi va boshqa maydonlari kartaga kirmaydi, chunki isbot uchun kerak emas.

Karta retestning ham asosi: tuzatishdan keyin aynan shu shart takrorlanadi va 404 yoki 403 kutiladi.

## Misol: tahlil

> **Ta'lim maqsadida.** Zaiflik skani, tenantlar orasidagi so'rovlar, AD va cloud so'rovlari hamda host auditi faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda ularni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Zaiflik skani va tasdiqlash

Tashqi nishonlar internetdan, serverlar ichkaridan autentifikatsiyali skanlanadi, keyin har topilma tasdiqlanadi.

```pt run
const lab = pt.lab({ engagement: { scope: { include: ["*.avtopark.test", "198.51.100.0/24", "10.20.0.0/16"] } } });
const full = (list: string[], zone: string) => list.map((n) => n + zone);
const report = (r: { findings: { id: string; severity: string }[] }) => {
  for (const f of r.findings) console.log(f.id.padEnd(37), f.severity.padEnd(8), lab.vuln.verify(f.id).status);
};
report(lab.vuln.scan(full(["www", "api", "vpn", "dev-panel"], ".avtopark.test")));
const int = lab.vuln.scan(full(["app01", "db01", "cache01"], ".srv.avtopark.test"), { auth: true, from: "corp" });
report(int);
console.log("auth skan tozalagani:", int.cleared.length);
console.log("ids:", lab.eng.events({ source: "ids" }).length, "| auth:", lab.eng.events({ source: "auth" }).length);
```

```text
LAB-2026-0001@vpn:443                 critical confirmed
LAB-2026-0002@dev-panel:8443          critical confirmed
CVE-2024-6387@dev-panel:22            high     not-affected
CVE-2024-6387@www:22                  high     not-affected
LAB-2026-0003@dev-panel:8443          medium   confirmed
MISCONF-ADMIN-EXPOSED@dev-panel:8443  medium   confirmed
MISCONF-DIRLISTING@www:443            medium   confirmed
CVE-2025-32463@app01                  critical confirmed
CVE-2024-10979@db01:5432              high     confirmed
MISCONF-REDIS-NOAUTH@cache01:6379     high     confirmed
auth skan tozalagani: 4
ids: 7 | auth: 7
```

`CVE-2024-6387` tashqi banner bo'yicha chiqdi, lekin paket tekshiruvi uni rad etdi. Ichki autentifikatsiyali skan shu kabi holatlarni o'zi tozalaydi. Ikki kritik tashqi topilma (VPN va FleetPanel, o'quv advisory'lari) va ichki `sudo` va PostgreSQL paketlari tasdiqlandi. Himoyachi tomonda IDS zaiflik skani imzosini ko'radi, `auth` logida esa audit akkaunti `svc_vulnscan` ning kirishlari qoladi: bu akkauntni kim yaratgani, qachon o'chirilishi RoE'da yozilishi kerak (87-dars).

### Identity: web rollari va AD yo'li

```pt run
const lab = pt.lab();
const inv = { url: "https://api.avtopark.test/api/v1/invoices/inv-2001" };
for (const r of lab.web.compareAccess(inv, ["anon", "alfa-disp", "beta-disp"]).rows)
  console.log("faktura beta:", r.user.padEnd(10), r.status);
const g = lab.ad.graph();
const path = g.shortestPath("m.ergasheva", "Domain Admins");
console.log("yo'l:", path.map((e: { rel: string }) => e.rel).join(" > "));
const audit = lab.auth.audit({ store: "ad" });
console.log("parol auditi:", audit.stats.cracked, "/", audit.stats.total);
console.log("web:", lab.eng.events({ source: "web" }).length, "| dc:", lab.eng.events({ source: "dc" }).length);
```

```text
faktura beta: anon       401
faktura beta: alfa-disp  200
faktura beta: beta-disp  200
yo'l: MemberOf > AdminTo > HasSession > MemberOf > GenericAll > AdminTo > HasSession > MemberOf
parol auditi: 7 / 9
web: 5 | dc: 1
```

`inv-2001` `beta` tenantiga tegishli, `alfa` dispetcheri esa 200 oldi: object darajasidagi authorization yo'q (42-dars). Sinov tenantlari bilan bitta so'rov yetadi. Web logidagi yozuvlar oddiy trafik kabi ko'rinadi: 200 status hech qanday alert bermaydi, himoyachi buni faqat ilova darajasidagi "foydalanuvchi boshqa tenant obyektini o'qidi" hodisasi bilan ko'radi.

AD yo'li dispetcher akkauntidan Domain Admins gacha boradi. Parol auditi mijoz bergan o'quv hash'lari ustida: to'qqiz akkauntdan yettitasi lug'at va qoida bilan topildi. Parollarning o'zi hisobotga yozilmaydi. Audit offline, shuning uchun tarmoqda iz yo'q, hash eksportining o'zi esa logbook va mijoz tomonidagi o'zgarish yozuvida turishi kerak.

### Konfiguratsiya: cloud va host

```pt run
const lab = pt.lab();
const inv = lab.cloud.enumerate(lab.cloud.identity("pentest-auditor"));
const count = (list: { severity: string }[]) => list.reduce((m: Record<string, number>, f) => ((m[f.severity] = (m[f.severity] ?? 0) + 1), m), {});
console.log("cloud ruxsat etilgan so'rovlar:", inv.allowed.length);
console.log("cloud:", JSON.stringify(count(lab.cloud.findings())));
console.log("app01:", JSON.stringify(count(lab.audit.linux("app01").run().findings)));
console.log("ws-103:", JSON.stringify(count(lab.audit.windows("ws-103").run().findings)));
console.log("app01 benchmark bahosi:", lab.audit.benchmark("app01").score);
const src: Record<string, number> = {};
for (const e of lab.eng.telemetry) src[e.source] = (src[e.source] ?? 0) + 1;
console.log(JSON.stringify(src));
```

```text
cloud ruxsat etilgan so'rovlar: 7
cloud: {"high":6,"medium":3,"info":1,"critical":4,"low":1}
app01: {"critical":5,"high":8,"medium":4,"low":1,"info":1}
ws-103: {"critical":4,"high":8,"low":1}
app01 benchmark bahosi: 0
{"cloudtrail":11,"auth":16,"edr":7}
```

Baho 0: laboratoriyadagi `app01` to'qqizta bazaviy bandning hammasida yiqiladi. Bu raqamlarni mijozga shundayligicha bermang: `app01` topilmalarining katta qismi bitta sababdan, root ishga tushiradigan fayl va kataloglarni imtiyozsiz akkaunt o'zgartira olishidan. Bu tizimli sabab, va tavsiya shunday yoziladi: egalik va ruxsatlar konfiguratsiya kodida belgilanadi va avtomatik tekshiriladi (79-dars). Cloud audit so'rovlari CloudTrail'da audit identifikatsiyasi nomi bilan ko'rinadi (71-dars), host auditi esa `auth` va `edr` manbalarida.

### Reestr

Endi natijalar bitta shaklga keltiriladi: topilmalar reestri. Avtopark reestrining yuqori qismi:

| Id | Jiddiylik | Topilma | Zanjirdagi o'rni |
|---|---|---|---|
| AVP-01 | critical | VPN portali (o'quv advisory) | Tashqaridan kirish |
| AVP-02 | critical | FleetPanel legacy rejim | Tashqaridan kirish |
| AVP-03 | high | Tenantlar orasida faktura o'qish | Mijoz ma'lumoti |
| AVP-04 | critical | Dispetcherdan Domain Admins gacha yo'l | Domen nazorati |
| AVP-05 | high | Ochiq repo'dagi cloud kaliti | Cloud'ga kirish |
| AVP-06 | critical | Hamma uchun ochiq bucket | Mijoz ma'lumoti |
| AVP-07 | high | Autentifikatsiyasiz Redis | Ichki ma'lumot |

Jadvaldagi jiddiylik mutaxassis bahosi: masalan faktura o'qish skanerda CVSS'siz chiqadi, lekin mijoz uchun eng og'ir ta'sirlardan biri. Har farqni bir gap bilan asoslang.

### Mashq: reestr qurish

```pt run
type Sev = "critical" | "high" | "medium" | "low";
type Raw = { key: string; asset: string; severity: Sev; status: "confirmed" | "not-affected" | "potential" };
type Row = { key: string; severity: Sev; assets: string[] };

function register(raw: Raw[]): Row[] {
  // TODO: filtr, birlashtirish, tartib
  return raw.map((r) => ({ key: r.key, severity: r.severity, assets: [r.asset] }));
}

console.log(JSON.stringify(register([
  { key: "CVE-2024-6387", asset: "www", severity: "high", status: "not-affected" },
  { key: "REDIS-NOAUTH", asset: "cache01", severity: "high", status: "confirmed" },
])));
```

```pt test
const R = (key: string, asset: string, severity: "critical" | "high" | "medium" | "low", status: "confirmed" | "not-affected" | "potential" = "confirmed") => ({ key, asset, severity, status });
check("tasdiqlanmagan va ta'sir qilmaydigan chiqadi", () => register([R("a", "x", "high", "not-affected"), R("b", "y", "low", "potential")]).length === 0);
check("bir key birlashadi, aktiv takrorsiz", () => { const r = register([R("k", "db01", "low"), R("k", "app01", "low"), R("k", "db01", "low")]); return r.length === 1 && r[0].assets.join() === "app01,db01"; });
check("eng yuqori jiddiylik qoladi", () => register([R("k", "a", "medium"), R("k", "b", "critical"), R("k", "c", "low")])[0].severity === "critical");
check("tartib: jiddiylik, keyin key", () => register([R("z", "a", "high"), R("m", "a", "low"), R("b", "a", "high"), R("y", "a", "critical")]).map((r) => r.key).join() === "y,b,z,m");
check("bo'sh kirish", () => register([]).length === 0);
```

### Zanjirni hikoya qilish

Direktor 20 ta topilmani emas, bitta hikoyani tushunadi. Avtopark uchun ikki hikoya bor. Tashqi: internetdan ochiq ikki boshqaruv nuqtasi va ilovadagi tenant buzilishi mijoz ma'lumotini xavf ostiga qo'yadi, bularning har biri alohida yetarli. Ichki: bitta dispetcher akkaunti qo'lga tushsa, sakkiz bo'g'inli yo'l domen nazoratigacha olib boradi, va yo'ldagi bo'g'inlarning har biri odatdagi qulaylik uchun qilingan sozlama.

Hikoyada "bo'lishi mumkin" va "tasdiqlandi" aniq ajratiladi. Tenant buzilishi so'rov bilan tasdiqlangan. AD yo'li konfiguratsiyadan hisoblangan: hech bir bo'g'in bajarilmagan. Cloud kalitining ta'siri policy tahlilidan kelib chiqadi. Bu farqni yashirish keyin debrief'da ishonchni yo'qotadi.

### Ochiq savollar ro'yxati

Reestr yonida ikkinchi ro'yxat yuritiladi: tasdiqlanmagan gipotezalar (egasi noma'lum nomlar, banner darajasidagi topilma), tekshirib bo'lmagan shartlar va mijoz javobi kutilayotgan savollar. Har band yo topilmaga, yo negativ natijaga, yo hisobotning "sinalmadi" qatoriga aylanadi. Engagement oxirida bu ro'yxat bo'sh bo'lmasa, sababi yoziladi.

### Jiddiylik bahosini izchil qilish

Bir necha manba bir xil so'zni turlicha ishlatadi: skaner "high", cloud tekshiruvi "critical", host auditi "medium" deydi. Reestrda bitta shkala va bitta qoida bo'ladi. Har jiddiylik uchun qisqa mezon yozing: critical - tashqaridan yoki oddiy foydalanuvchidan mijoz ma'lumoti yoki boshqaruvga bevosita yo'l; high - bir qo'shimcha shart bilan shu natija; medium - yo'lning bir bo'g'ini yoki cheklangan ta'sir; low - himoya qatlami yetishmasligi. Vosita bahosidan farq qilgan har band yoniga sababi yoziladi. Bu mezon standart emas, engagement kelishuvi, va uni kick-off'da mijozga ko'rsatgan ma'qul.

## Qachon qo'llamaslik kerak

**Autentifikatsiyali skanni ruxsatsiz akkaunt bilan qilmang.** Qo'lga tushgan yoki taxmin qilingan parol bilan "chuqurroq ko'rish" audit emas. Kerakli huquqni mijoz beradi.

**Parol auditini kerak bo'lmasa kengaytirmang.** Hash eksporti eng nozik ma'lumotlardan biri. Mijoz siyosat auditi bilan kifoyalansa, eksport so'ramang; so'rasangiz saqlash va yo'q qilish qoidasini oldindan yozing.

**Skaner topilmasini tasdiqsiz reestrga qo'shmang.** Banner darajasidagi natija ishonch darajasi bilan alohida ro'yxatda turadi.

**Mo'rt xizmatda tasdiqlash so'rovini qaytaravermang.** Tasdiqlash yuklama yoki holat o'zgarishi keltirsa, to'xtab, egasi bilan kelishing.

**Graf to'liq emas.** Grafda yo'l yo'qligi xavf yo'qligi emas: yig'ilmagan sessiya yoki ACL ko'rinmaydi. Cheklovni yozing.

## Himoyachi nuqtai nazaridan

Tahlil bosqichi mijoz SOC'i uchun uch xil signal beradi: tarmoqdagi skan (IDS va firewall), identifikatsiya manbalaridagi o'qish (DC, CloudTrail) va host darajasidagi kirishlar (audit akkaunti). Har biri uchun "bu kim va nega" savoliga javob bera oladigan inventar kerak: audit akkaunti, uning ruxsati, o'chirish sanasi.

Web'dagi tenant buzilishi esa eng muhim saboq: tarmoq va endpoint himoyasi uni ko'rmaydi. Ilova darajasida obyekt egasi tekshiruvi va "rad etildi" hamda "boshqa tenant obyekti so'raldi" hodisalari yozilishi kerak (42-dars va AppSec kursi).

Tuzatish tartibini tizimli sabab bo'yicha taklif qiling: tashqi perimetrdagi ikki kirish nuqtasi, keyin authorization tekshiruvi, keyin AD yo'lidagi bo'g'inlar, keyin host va cloud bazaviy holati. Sizgan kalit 97-darsda shoshilinch xabar qilingan: reestrda uning bekor qilinganini tekshiring.

## Xulosa

- Tahlil: tasdiqlash, bog'lash, tartiblash. Skaner chiqishi reestr emas.
- To'rt yo'nalish har biri o'z dalil turiga ega; negativ va tekshirilmagan natijalar alohida yoziladi.
- Tenantlar orasidagi buzilish va AD yo'li CVE'siz ham eng og'ir topilmalar bo'lishi mumkin.
- Zanjir munosabatlar sifatida yoziladi, har bo'g'inda uzadigan tuzatish ko'rsatiladi.
- Keyingi dars shu faoliyatni mijoz monitoringi qanchalik ko'rganini purple team bilan o'lchaydi.
