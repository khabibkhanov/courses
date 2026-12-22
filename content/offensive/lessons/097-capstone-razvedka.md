---
n: 97
slug: capstone-razvedka
title: "Capstone: razvedka va skanerlash"
summary: "Avtopark engagement'ining ikkinchi bosqichi: passiv manbalar, DNS, tashqi va ichki port skani. Har qadamdan keyin mijoz tomonidagi iz o'qiladi, aktivlar ro'yxati egalik va scope bo'yicha tartiblanadi, sizgan kalit darhol xabar qilinadi va qamrov jadvali \"nima sinalmadi\" savoliga javob beradi."
duration: 55
sources:
  - id: ptes-intel
    note: "Intelligence gathering: OSINT, tashqi va ichki footprinting, RoE cheklovlarini hisobga olish"
  - id: nmap-book
    note: "Host discovery, port holatlari, versiya aniqlash va skan tezligi tushunchalari"
  - id: nist-800-115
    note: "Target identification and analysis texnikalari va discovery bosqichi"
quiz:
  - q: "Passiv razvedkadan keyin `old-staging.avtopark.test` nomi CT logida bor, lekin DNS'da yozuvi yo'q. Uni aktivlar ro'yxatida qanday yozasiz?"
    options:
      - "DNS'da yozuvi yo'q nom mavjud emas, shuning uchun uni ro'yxatdan butunlay o'chirasiz"
      - "Nom CT logida va mijoz domenida, demak scope'da deb hisoblab, portlarini skanlaysiz"
      - "Alohida holat bilan: tarixda bor, hozir yechilmaydi, egasi mijozdan so'raladi"
      - "Hozir yechilmayotgan nom bo'lgani uchun uni uchinchi tomon xizmati deb belgilaysiz"
    answer: 2
    explain: "CT logi sertifikat berilgan paytni ko'rsatadi, hozirgi holatni emas. Nom unutilgan tizim yoki o'chirilgan muhit belgisi bo'lishi mumkin. Skanlash uchun manzil yo'q, uchinchi tomon ekaniga dalil ham yo'q."
  - q: "Tashqi skan paytida `dev-panel` host discovery'da javob bermadi, lekin mijoz ro'yxatida bor. Nima qilasiz?"
    options:
      - "Ro'yxatdagi nishonlarni discovery'siz skan qilib, discovery cheklovini hisobotga yozasiz"
      - "Discovery'ga javob bermagani uchun `dev-panel` ni o'chiq host deb belgilab, ro'yxatda qoldirasiz"
      - "Javob olish uchun skan tezligini RoE'da kelishilgan chegaradan vaqtincha oshirasiz"
      - "Butun /24 tarmog'ini eng agressiv rejimda va barcha portlar bilan qaytadan skanlaysiz"
    answer: 0
    explain: "Discovery javob bermasligi host yo'qligini isbotlamaydi (21-dars). Ma'lum ro'yxat bo'yicha skan false negative'ni yopadi. Tezlikni oshirish RoE'ni buzadi va muammoni hal qilmaydi."
  - q: "Ochiq repo tarixida cloud access key topildi. Capstone RoE'siga ko'ra to'g'ri harakat qaysi?"
    options:
      - "Ta'sirni ko'rsatish uchun kalit bilan akkauntga kirib, undagi resurslarni o'rganish"
      - "Kalitni ishlatmasdan, shu kuni niqoblangan dalil bilan xabar berib, bekor qildirish"
      - "Kalit haqida alohida xabar bermasdan, uni yakuniy hisobot topshirilgunicha saqlash"
      - "Repo egasi tez ko'rishi uchun kalit joylashuvini ko'rsatib, ochiq issue yaratish"
    answer: 1
    explain: "Kalit topilishi topilma, uni ishlatish esa alohida ruxsat talab qiladigan yangi amal. RoE audit uchun o'qish huquqidagi identifikatsiya beradi. Ochiq issue sirni yanada tarqatadi."
  - q: "Ichki skan natijasida `cache01` da 6379 port ochiq, `db01` da 5432 filtered. To'g'ri talqin qaysi?"
    options:
      - "`db01` da PostgreSQL o'rnatilmagan, `cache01` da esa Redis internetga ochib qo'yilgan"
      - "`cache01` dagi 6379 ham, `db01` dagi 5432 ham internetdan istalgan kishiga ochiq turibdi"
      - "`filtered` va `closed` bir xil ma'noda: `db01` shu portda ulanishni faol rad etgan"
      - "Holat shu pozitsiyaga xos: `filtered` javob yo'qligi, xizmat yo'qligining isboti emas"
    answer: 3
    explain: "Port holati skan pozitsiyasiga nisbiy (18-dars). Filtered javob yo'qligini bildiradi, xizmat bor-yo'qligini emas. Ichki skan internet haqida hech narsa demaydi."
  - q: "Aziz Karimov so'raydi: \"10:00 da 203.0.113.50 dan kelgan port skan sizmisiz?\" Javobni nima bilan tasdiqlaysiz?"
    options:
      - "Logbook'dagi vaqt, nishon va amal yozuvi hamda RoE'dagi manba ro'yxati bilan"
      - "Jamoa a'zolarining o'sha paytda nima qilganini eslab aytgan so'zlari bilan"
      - "Manzil RoE ro'yxatida borligi bilan, vaqt va nishonni solishtirmasdan"
      - "Xuddi shu skanni qayta ishga tushirib, SOC yana alert olishini ko'rsatib"
    answer: 0
    explain: "Manzil to'g'ri bo'lishi yetarli emas: vaqt va nishon ham logbook bilan mos kelishi kerak. Qayta skan dalil emas va ortiqcha trafik yaratadi."
  - q: "Qamrov jadvalida \"sinalmadi\" qatori nega majburiy?"
    options:
      - "Hisobot hajmini oshirib, bajarilgan ish ko'lami kattaroq ko'rinishini ta'minlash uchun"
      - "Bu qator faqat tashqi auditor alohida talab qilgan engagement'lardagina kerak bo'ladi"
      - "Mijoz topilma yo'qligini xavfsizlik deb o'qimasligi va qolgan riskni bilishi uchun"
      - "Skaner xato qilgan yoki javob olmagan aktivlarni topilmalar ro'yxatidan chetlatish uchun"
    answer: 2
    explain: "Sinalmagan aktivda topilma yo'qligi hech narsani isbotlamaydi. Sabab (scope tashqari, egasi noma'lum, vaqt yetmadi) yozilsa, mijoz keyingi qadamni tanlay oladi."
task:
  title: "Aktivlarni uch qutiga ajratish"
  prompt: |
    `triage(assets)` funksiyasini yozing. Har aktiv uchun holat aniqlanadi, **shu tartibda**:

    1. `owner` `"third-party"` bo'lsa: `"tegmaslik"`.
    2. `inScope` false bo'lsa: `"tegmaslik"`.
    3. `owner` `"noma'lum"` yoki `resolves` false bo'lsa: `"so'rash"`.
    4. Aks holda: `"sinash"`.

    Natija `{ sinash: [...], so'rash: [...], tegmaslik: [...] }` obyekti, har massivda nomlar alifbo tartibida. Starter egalikni e'tiborsiz qoldiradi.
  lang: ts
  starter: |
    type Asset = { name: string; owner: "avtopark" | "third-party" | "noma'lum"; inScope: boolean; resolves: boolean };
    type Boxes = { sinash: string[]; "so'rash": string[]; tegmaslik: string[] };

    function triage(assets: Asset[]): Boxes {
      const out: Boxes = { sinash: [], "so'rash": [], tegmaslik: [] };
      for (const a of assets) {
        // TODO: egalik va DNS holati
        if (a.inScope) out.sinash.push(a.name);
        else out.tegmaslik.push(a.name);
      }
      return out;
    }

    console.log(JSON.stringify(triage([
      { name: "www.avtopark.test", owner: "avtopark", inScope: true, resolves: true },
      { name: "staging.avtopark.test", owner: "noma'lum", inScope: true, resolves: false },
    ])));
  solution: |
    type Asset = { name: string; owner: "avtopark" | "third-party" | "noma'lum"; inScope: boolean; resolves: boolean };
    type Boxes = { sinash: string[]; "so'rash": string[]; tegmaslik: string[] };

    function triage(assets: Asset[]): Boxes {
      const out: Boxes = { sinash: [], "so'rash": [], tegmaslik: [] };
      for (const a of assets) {
        if (a.owner === "third-party" || !a.inScope) out.tegmaslik.push(a.name);
        else if (a.owner === "noma'lum" || !a.resolves) out["so'rash"].push(a.name);
        else out.sinash.push(a.name);
      }
      out.sinash.sort();
      out["so'rash"].sort();
      out.tegmaslik.sort();
      return out;
    }

    console.log(JSON.stringify(triage([
      { name: "www.avtopark.test", owner: "avtopark", inScope: true, resolves: true },
      { name: "staging.avtopark.test", owner: "noma'lum", inScope: true, resolves: false },
    ])));
  solutionNotes: |
    - Uchinchi tomon birinchi tekshiriladi: wildcard scope nomni qamrasa ham server begona.
    - Scope'dan tashqari aktiv haqida savol berish mumkin, lekin unga amal bajarilmaydi.
    - "so'rash" qutisi ish ro'yxati: har nom mijozga bitta savol bo'lib yuboriladi.
    - Saralash natijani solishtiriladigan qiladi: ertangi ro'yxat bilan farqni ko'rish oson.
  checklist:
    - "Uchinchi tomon aktivi inScope true bo'lsa ham tegmaslik"
    - "Noma'lum egalik yoki yechilmaydigan nom so'rash qutisiga"
    - "Har massiv alifbo tartibida"
    - "Bo'sh ro'yxatda uchta bo'sh massiv"
---

## Muammo

RoE imzolandi, oyna 2026-03-02 09:00 da ochildi. Endi vasvasa katta: `198.51.100.0/24` ni barcha portlar bilan skanlab, qaytgan natija ustida ishlash. Bu yo'l uchta narsani yo'qotadi. Birinchisi: CT loglari va DNS ko'rsatadigan, lekin blokda yo'q nomlar (SaaS'ga ishora qiladigan CNAME'lar, unutilgan muhitlar). Ikkinchisi: mijoz bilmagan sizgan sir, chunki port skan repo tarixini o'qimaydi. Uchinchisi: ichki tarmoq, u internetdan umuman ko'rinmaydi.

Real loyihalarda razvedka bosqichi eng ko'p "nima sinalmadi" savolini tug'diradi. Mijoz hisobotni o'qib "bizning mobil API'mizni ham ko'rdingizmi?" deb so'raydi. Agar ro'yxatingiz faqat ochiq portlardan iborat bo'lsa, javob yo'q.

## Asosiy g'oya

Bosqich to'rt qadamdan iborat va har biri keyingisiga kirish beradi:

1. **Passiv manbalar** (CT, ochiq repo, RDAP): mijoz tizimiga paket yo'q, natija nomzodlar ro'yxati (9, 11, 14-darslar).
2. **DNS**: nomlarni tasdiqlash va yangilarini topish. So'rovlar mijozning authoritative serveriga boradi, ya'ni iz qoldiradi (10-dars).
3. **Tashqi port skan va versiya**: faqat egaligi tasdiqlangan va scope'dagi manzillar (18-23-darslar).
4. **Ichki discovery va skan**: assumed breach nuqtasidan (21 va 25-darslar).

Har qadam natijasi bitta aktivlar ro'yxatiga qo'shiladi. Ro'yxatning har qatorida manba (qayerdan bildik), egalik, scope holati va sinov holati turadi. PTES intelligence gathering bo'limi RoE cheklovlarini va sinov muddatini hisobga olishni ta'kidlaydi: ma'lumot yig'ish cheksiz emas.

## Chuqurroq: ro'yxatni ishonchli qiladigan qoidalar

### Manba va ishonch

Har yozuvning manbasi ko'rsatiladi. CT: "sertifikat shu nom uchun berilgan", DNS: "nom hozir shu manzilga yechiladi", skan: "shu manzilda shu vaqtda port javob berdi". Uchalasi turli da'vo. `old-staging` faqat CT'da bo'lsa, u aktiv emas, savol.

### Versiya bu gipoteza

Skan banneridagi versiya keyingi dars uchun gipoteza. Distributiv backport qilgan bo'lishi mumkin (32 va 75-darslar). Ro'yxatga versiyani yozing, "zaif" so'zini emas.

### Scope chegarasi razvedka paytida

Razvedka scope'dan tashqaridagi narsalarni albatta ko'rsatadi: provayder nom serveri, pochta xizmati, CDN. Ularni ro'yxatga yozish mumkin va kerak, chunki mijoz o'z bog'liqliklarini bilishi lozim. Ularga so'rov yuborish esa mumkin emas. Farqni jadvalda alohida ustun bilan ko'rsating: "kuzatildi" va "sinaldi". Laboratoriyadagi engagement shu chegarani kodda ushlaydi, real ishda uni vositaning nishon ro'yxati va sizning tekshiruvingiz ushlaydi. Avtomatik vositalar topilgan nomni o'zi keyingi bosqichga uzatadigan rejimda ishlatilmaydi: har yangi nishon avval scope tekshiruvidan o'tadi.

### Shoshilinch topilma

Razvedkada topilgan ayrim narsalar hisobotni kutmaydi: ochiq repo'dagi kalit, internetga chiqib qolgan boshqaruv paneli, egasiz CNAME. Har shoshilinch topilma RoE'dagi kritik topilma tartibi bo'yicha shu kuni xabar qilinadi (92-dars).

### Tezlik va oyna

RoE'dagi 10 so'rov/s chegarasi skanni sekinlashtiradi, bu xato emas. Ish vaqti soat 09:00-18:00 bo'lgani uchun katta skan kunga bo'linadi va logbook'da qayta boshlangan joyi ko'rinadi.

### Rejani oldindan yozish

Har qadamdan oldin logbook'ga bir necha qator yoziladi: nima qilinadi, qaysi manbadan, qaysi nishonlarga, qanday tezlikda, nima kutiladi va qachon to'xtaladi. Bu uch narsani beradi. Kutilmagan natija darhol ko'rinadi: `ns1` da faqat 53-port kutilgan bo'lsa, boshqa ochiq port savol tug'diradi. Mijoz shikoyat qilsa, amalni daqiqagacha topasiz. Va ertasi kuni ishni boshqa mutaxassis davom ettira oladi.

Avtopark uchun reja qisqa:

| Qadam | Manba | Nishon | Cheklov | To'xtash sharti |
|---|---|---|---|---|
| Passiv | Tester kompyuteri | CT, ochiq repo | Faqat ochiq ma'lumot | Shaxsiy ma'lumot chiqsa yig'ilmaydi |
| DNS | Tester | `avtopark.test` | Kichik lug'at | Server javobi sekinlashsa |
| Tashqi skan | 203.0.113.50 | Ro'yxatdagi 5 nom | 10 paket/s, 100 port | Xizmat javob bermay qolsa |
| Ichki skan | 10.20.10.200 | 4 server | Ma'lum portlar | Aziz Karimov so'rasa |

Port to'plamini tanlash ham qaror. Eng ko'p uchraydigan 100 port tez va kam shovqinli, lekin nostandart portdagi xizmatni o'tkazib yuborishi mumkin. To'liq oraliq skani soatlab davom etadi. Capstone'da tashqi nishonlar uchun 100 port olinadi va bu cheklov hisobotga yoziladi. Vaqt qolsa, tashqi beshta host to'liq oraliqda kechki emas, kelishilgan sokin soatda qayta tekshiriladi.

### Qayta solishtirish

Razvedka bir marta bajarilib unutilmaydi. Test davomida DNS yozuvi o'zgarishi, yangi sertifikat paydo bo'lishi yoki xizmat o'chirilishi mumkin. Har ish kuni boshida exclude manzillari va nishonlar ro'yxati qayta solishtiriladi. Farq bo'lsa, faol ish davom etishidan oldin mijozga yoziladi: kecha mijozga tegishli bo'lgan manzil bugun boshqa xizmatga berilgan bo'lishi mumkin, ayniqsa cloud hostingda.

Ikki skan natijasi farq qilsa, sababini taxmin qilmang. Firewall qoidasi o'zgargan, xizmat qayta ishga tushgan yoki IDPS manbani bloklagan bo'lishi mumkin. Uchinchi holatda keyingi barcha natijalar `filtered` ko'rinadi va ular false negative beradi. Buni nazorat nishoni bilan tekshiring: ochiqligi aniq ma'lum port (masalan `www` ning 443) hali javob beryaptimi.

## Misol: to'rt qadam

> **Ta'lim maqsadida.** DNS bruteforce, host discovery va port skan faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda ularni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz skan Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish), agressiv skan 278-5-moddasi (Kompyuter sabotaji) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Har blok o'z engagement'ini 96-darsdagi RoE bilan yaratadi.

### 1-qadam: passiv manbalar va DNS

```pt run
const lab = pt.lab({ engagement: {
  scope: { include: ["avtopark.test", "*.avtopark.test", "198.51.100.0/24"], exclude: ["mail.avtopark.test", "198.51.100.20"] },
  rateLimit: 10,
} });
const names = lab.osint.ctNames("avtopark.test");
lab.osint.repos();
for (const f of lab.osint.findings()) console.log(f.severity, f.title);
console.log("CT nomlari:", names.length, "| mijoz logida hodisa:", lab.eng.telemetry.length);
const bf = lab.dns.bruteforce("avtopark.test");
console.log("so'rov:", bf.queries, "| topildi:", bf.found.map((r: { name: string }) => r.name.split(".")[0]).join(", "));
console.log("dns hodisalari:", lab.eng.events({ source: "dns" }).length);
```

```text
high Ochiq repo tarixida cloud access key
info Ichki nomlar CT logida ko'rinadi
CT nomlari: 14 | mijoz logida hodisa: 0
so'rov: 40 | topildi: www, api, vpn, ns1, dev-panel, status, cdn, promo
dns hodisalari: 40
```

Passiv qism mijoz logida nol hodisa qoldirdi. Ochiq repo tarixida cloud kaliti bor: uni ishlatmaymiz, qiymatini niqoblab yozamiz va shu kuni Aziz Karimovga xabar beramiz, chunki bekor qilish soatlar ichida bo'lishi kerak. DNS bosqichida esa 40 ta so'rov nom serveri logida qoldi. Natijada `status`, `cdn` va `promo` ham chiqdi: uchalasi boshqa provayderga ishora qiladi, tegilmaydi.

### 2-qadam: tashqi skan

Nishonlar ro'yxat bilan beriladi, chunki /24 pochta manzilini qamraydi. Discovery o'tkazib yuboriladi: mijoz ro'yxatidagi host javob bermasa ham tekshiriladi.

```pt run
const lab = pt.lab({ engagement: {
  scope: { include: ["*.avtopark.test", "198.51.100.0/24"], exclude: ["mail.avtopark.test", "198.51.100.20"] },
  rateLimit: 10,
} });
const targets = ["www", "api", "vpn", "ns1", "dev-panel"].map((n) => n + ".avtopark.test");
const scan = lab.net.scan(targets, { ports: "top100", versions: true, skipDiscovery: true });
for (const r of scan.rows) if (r.state === "open")
  console.log(r.host.split(".")[0].padEnd(10), String(r.port).padEnd(5), r.product ?? r.service, r.version ?? "");
const alerts = lab.net.noise().alerts;
console.log("IDS alert:", alerts.length, "| fw hodisasi:", lab.eng.events({ source: "fw" }).length);
```

```text
www        80    nginx 1.24.0
www        443   nginx 1.24.0
api        443   nginx 1.26.2
vpn        443   TunnelGate SSL VPN 7.2.4
ns1        53    ISC BIND 9.18.28
dev-panel  22    OpenSSH 8.9p1
dev-panel  8443  FleetPanel 2.3.1
IDS alert: 10 | fw hodisasi: 505
```

Yettita ochiq port: ikkita veb, VPN, DNS, va eng muhimi unutilgan `dev-panel` da SSH va 8443 dagi FleetPanel. Mijoz tomonida bu yuzlab firewall yozuvi va IDS alerti bo'lib ko'rinadi. Agar Aziz Karimov hozir qo'ng'iroq qilsa, javob logbook'dan: manba `203.0.113.50`, vaqt va nishonlar.

### 3-qadam: ichki skan

Ichki pozitsiyadan server segmentini tekshiramiz, faqat shu segmentdagi ma'lum portlar bilan.

```pt run
const lab = pt.lab({ engagement: {
  scope: { include: ["*.avtopark.test", "10.20.0.0/16"] }, rateLimit: 10,
} });
const corp = lab.net.from("corp");
const hosts = ["app01", "db01", "cache01", "mon01"].map((n) => n + ".srv.avtopark.test");
const scan = corp.scan(hosts, { ports: "22,3000,5432,6379,9090", versions: true });
for (const r of scan.rows) if (r.state !== "closed")
  console.log(r.host.split(".")[0].padEnd(8), String(r.port).padEnd(5), r.state.padEnd(9), r.product ?? "");
const bySource: Record<string, number> = {};
for (const e of lab.eng.telemetry) bySource[e.source] = (bySource[e.source] ?? 0) + 1;
console.log(Object.entries(bySource).map(([s, n]) => s + "=" + n).join(" "));
```

```text
app01    22    open      OpenSSH
app01    3000  open      Node.js (Fastify)
app01    5432  filtered  
db01     22    open      OpenSSH
db01     5432  filtered  
cache01  5432  filtered  
cache01  6379  open      Redis
mon01    22    open      OpenSSH
mon01    5432  filtered  
mon01    9090  open      Prometheus
fw=24 auth=4 web=2
```

`cache01` da Redis ochiq, `mon01` da Prometheus, `app01` da telemetriya ilovasi. PostgreSQL porti bu pozitsiyadan `filtered`: xizmat yo'q degani emas, tahlil bosqichida ruxsat etilgan pozitsiyadan tekshiriladi. Telemetriyada `fw` bilan birga `auth` yozuvlari ham bor: versiya aniqlash SSH'ga haqiqiy ulanish ochadi va host o'z logiga yozadi.

### Aktivlar ro'yxati va qamrov

Qamrov jadvali har aktivning holatini va sinalmagan bo'lsa sababini ko'rsatadi. Natijani mijozga shu shaklda bering:

| Aktiv | Manba | Egalik | Holat |
|---|---|---|---|
| www, api, vpn, ns1, dev-panel | CT, DNS, skan | Avtopark | Sinaladi |
| status, cdn, promo | DNS | Uchinchi tomon | Tegilmaydi, promo topilma |
| staging, old-staging, api-staging | CT | Noma'lum | Mijozdan so'raladi |
| mail | CT | Avtopark | Exclude, sinalmaydi |
| app01, db01, cache01, mon01 | Ichki skan | Avtopark | Sinaladi |

Jadvalning har qatori keyingi darsda ish beradi. `dev-panel` uchun gipoteza: unutilgan boshqaruv paneli, ehtimol eski versiya va zaif autentifikatsiya rejimi. `vpn` uchun: versiyasi banner va portal fayllaridan ko'ringan, vendor advisory'si bilan solishtiriladi. `app01` dagi 3000-port: ingest ilovasi ichki tarmoqda kimlarga ochiq. `cache01`: Redis autentifikatsiya talab qiladimi. Gipoteza tasdiqlanmaguncha topilma emas, lekin tartib beradi: internetdan ochiq va boshqaruvga oid narsalar birinchi tekshiriladi (17-dars).

### Mashq: uch quti

Ro'yxatning oxirgi ustunini qoida bilan to'ldiring.

```pt run
type Asset = { name: string; owner: "avtopark" | "third-party" | "noma'lum"; inScope: boolean; resolves: boolean };
type Boxes = { sinash: string[]; "so'rash": string[]; tegmaslik: string[] };

function triage(assets: Asset[]): Boxes {
  const out: Boxes = { sinash: [], "so'rash": [], tegmaslik: [] };
  for (const a of assets) {
    // TODO: egalik va DNS holati
    if (a.inScope) out.sinash.push(a.name);
    else out.tegmaslik.push(a.name);
  }
  return out;
}

console.log(JSON.stringify(triage([
  { name: "www.avtopark.test", owner: "avtopark", inScope: true, resolves: true },
  { name: "staging.avtopark.test", owner: "noma'lum", inScope: true, resolves: false },
])));
```

```pt test
const A = (name: string, owner: "avtopark" | "third-party" | "noma'lum", inScope: boolean, resolves: boolean) => ({ name, owner, inScope, resolves });
const r = () => triage([
  A("www", "avtopark", true, true),
  A("api", "avtopark", true, true),
  A("cdn", "third-party", true, true),
  A("mail", "avtopark", false, true),
  A("old-staging", "avtopark", true, false),
  A("lab", "noma'lum", true, true),
]);
check("sinash alifbo tartibida", () => r().sinash.join() === "api,www");
check("uchinchi tomon scope'da bo'lsa ham tegilmaydi", () => r().tegmaslik.join() === "cdn,mail");
check("noma'lum egalik va yechilmaydigan nom so'raladi", () => r()["so'rash"].join() === "lab,old-staging");
check("bo'sh ro'yxat", () => { const e = triage([]); return e.sinash.length + e["so'rash"].length + e.tegmaslik.length === 0; });
```

### Oraliq xulosa mijozga

Razvedka tugagach, tahlilni boshlashdan oldin qisqa uchrashuv foydali. Aziz Karimov jadvalni ko'radi va uch narsani tasdiqlaydi: `staging` nomlari kimniki, `dev-panel` kerakmi, ichki serverlar ro'yxati to'liqmi. Javoblar scope'ni o'zgartirsa, yozma qo'shimcha rasmiylashtiriladi. Bu yarim soatlik suhbat tahlil bosqichida notanish tizimga kunlab vaqt sarflashdan saqlaydi.

## Qachon qo'llamaslik kerak

**Mo'rt yoki noma'lum qurilmani skanlamang.** Ombor o'lchov uskunasi yoki GPS shlyuzi kabi qurilma port skanga noto'g'ri javob berishi mumkin. Avval egasidan vazifasini so'rang va sekin rejimni kelishing.

**Bruteforce'ni kerak bo'lmasa bajarmang.** Mijoz zona ro'yxatini bersa, DNS so'rovlari bilan taxmin qilish vaqt va log shovqini xolos. Kichik lug'at bilan "egasi bilmagan nom bormi" tekshiruvi yetadi.

**Skan natijasini zaiflik deb yozmang.** Ochiq port va eski banner hali topilma emas. Boshqaruv paneli internetdan ochiqligi konfiguratsiya topilmasi, undagi zaiflik esa tasdiq talab qiladi.

**Passiv degani hamma narsa ruxsat degani emas.** Xodimlarning shaxsiy ma'lumoti va shaxsiy akkauntlari ochiq bo'lsa ham maqsadga kerak bo'lmasa yig'ilmaydi (13-dars).

## Himoyachi nuqtai nazaridan

Capstone'ning bu bosqichi mijozga bepul sinov beradi: skan kuni SOC nimani ko'rdi? Uch savolni yozib boring.

Firewall loglari SIEM'ga keladimi va bir manbadan ko'p port sharti bo'yicha alert bormi? DNS server so'rov loglari yig'iladimi? Versiya aniqlash qoldirgan ilova logi kimga ko'rinadi?

Laboratoriyadagi javob 99-darsda to'liq jadvalga aylanadi. Tuzatish tomonida razvedka natijasi darhol qiymat beradi: egasiz CNAME o'chiriladi, `dev-panel` internetdan olinadi yoki VPN ortiga o'tkaziladi, repo'dagi kalit bekor qilinib, sir boshqaruvi o'rnatiladi, aktivlar inventari esa shu ro'yxat bilan yangilanadi (15-dars).

Hisobotning razvedka bo'limiga to'rt narsa yoziladi. Birinchisi: aktivlar jadvali va har yozuvning manbasi. Ikkinchisi: ishlatilgan usul va cheklov (lug'at hajmi, port to'plami, skan pozitsiyalari, tezlik). Uchinchisi: sinalmagan aktivlar va sababi. To'rtinchisi: kutmasdan xabar qilingan topilmalar, qachon va kimga. Mijoz uchun bu ko'pincha birinchi marta ko'rilgan o'z aktivlari ro'yxati bo'ladi, shuning uchun uni topilmalardan alohida, ishlatsa bo'ladigan jadval ko'rinishida bering.

## Xulosa

- To'rt qadam: passiv, DNS, tashqi skan, ichki skan; har yozuvda manba, egalik va holat.
- Passiv qism mijoz logida iz qoldirmaydi, DNS va skan esa qoldiradi; logbook deconfliction uchun.
- Uchinchi tomon tegilmaydi, noma'lum egalik so'raladi, sizgan kalit ishlatilmaydi va darhol xabar qilinadi.
- Versiya va `filtered` holati xulosa emas, keyingi tekshiruv uchun gipoteza.
- Keyingi dars shu ro'yxat ustida zaiflik, identity va konfiguratsiya tahlilini bajaradi.
