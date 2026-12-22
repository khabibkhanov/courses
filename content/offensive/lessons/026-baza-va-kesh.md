---
n: 26
slug: baza-va-kesh
title: "Ma'lumotlar bazasi va kesh xizmatlari internetda: PostgreSQL, Redis va Elasticsearch"
summary: "Baza va kesh uchun asosiy savol: kim ulana oladi va autentifikatsiya talab qilinadimi. PostgreSQL pg_hba.conf birinchi mos kelgan qator qoidasi, trust va scram-sha-256, Redis protected mode va ACL, Elasticsearch security va IP cheklovi, CWE-306. Laboratoriyada bazaga ofis, DMZ va IPv6 orqali yetib borish taqqoslanadi va pg_hba tahlili yoziladi."
duration: 55
sources:
  - id: pg-hba
    note: "pg_hba.conf: yozuv turlari, birinchi mos kelgan qator, trust, reject, scram-sha-256, md5 eskirgani, 0.0.0.0/0 va ::0/0"
  - id: redis-security
    note: "Ishonchli mijozlar modeli, protected mode (3.2.0 dan), bind, ACL va requirepass, TLS"
  - id: es-security
    note: "Elasticsearch xavfsizlik imkoniyatlari: autentifikatsiya, avtorizatsiya, TLS va IP filtrlash"
  - id: cwe-306
    note: "CWE-306: kritik funksionallik uchun autentifikatsiya yo'qligi va mitigatsiyalar"
quiz:
  - q: "pg_hba.conf da birinchi qator `host all all 10.20.0.0/16 trust`, ikkinchisi `host all all 10.20.10.0/24 reject`. `10.20.10.5` dan ulanish nima bo'ladi?"
    options:
      - "Rad etiladi, chunki torroq /24 qoida kengroq /16 dan ustun"
      - "Parol so'raladi, chunki ikki qoida zid bo'lsa default ishlaydi"
      - "Parolsiz qabul qilinadi: birinchi mos kelgan qator ishlaydi"
      - "Ikkala qator birga baholanib, `reject` sabab ulanish rad etiladi"
    answer: 2
    explain: "PostgreSQL qatorlarni tartib bilan tekshiradi va birinchi mos kelganini qo'llaydi, keyingisiga tushmaydi. Aniqlik ustunligi yo'q, tartib hal qiladi."
  - q: "Redis parolsiz, barcha interfeyslarga bog'langan va default konfiguratsiyada. Protected mode nima qiladi va nega bunga tayanib bo'lmaydi?"
    options:
      - "Faqat loopback'ka javob beradi, lekin uni o'chirib qo'yish mumkin"
      - "Tasodifiy parol yaratadi, lekin u konfiguratsiya faylida ochiq turadi"
      - "Tarmoq trafigini shifrlaydi, lekin mijoz sertifikatini tekshirmaydi"
      - "Barcha buyruqlarni bloklaydi, lekin restart'dan keyin o'chib qoladi"
    answer: 0
    explain: "Redis hujjatiga ko'ra protected mode default sozlama va parolsiz holatda faqat loopback mijozlariga javob beradi. Bu xavfsizlik tarmog'i, lekin o'chirilishi mumkin: asosiy himoya tarmoq cheklovi va autentifikatsiya."
  - q: "Laboratoriyada `db01:5432` ofisdan `filtered`, DMZ'dan `open`. Bu nimani bildiradi?"
    options:
      - "Skaner xato qilgan: bitta port ikki joydan bir xil ko'rinishi shart"
      - "Baza ofisdan so'rov kelganda o'chib, DMZ'dan so'rov kelganda yonadi"
      - "Ofisdan `filtered` bo'lgani uchun baza har qanday manbadan himoyalangan"
      - "Yo'l manbaga bog'liq: DMZ'dan kirish kerakli host'largami, tekshiriladi"
    answer: 3
    explain: "Skan natijasi doim qaysi joylashuvdan qilinganiga bog'liq. DMZ internetga eng yaqin zona, undan bazaga kirish juda muhim yo'l."
  - q: "PostgreSQL'ga internetdan `open` va TLS majburiy (`hostssl`, `scram-sha-256`). Eng to'g'ri baho?"
    options:
      - "Muammo yo'q: TLS va `scram-sha-256` bor, internetga ochiqlik zararsiz"
      - "Baribir topilma: bazani internetga ochishga asos kam, hujum yuzasi bor"
      - "Critical: baza internetdan parolsiz va shifrlanmagan ulanishni qabul qiladi"
      - "Topilma emas, chunki 5432 PostgreSQL uchun ajratilgan standart port"
    answer: 1
    explain: "Autentifikatsiya va TLS ta'sirni kamaytiradi, ekspozitsiyani olib tashlamaydi. Tavsiya: tarmoq darajasida yopish. Og'irlik autentifikatsiyasiz holatdan pastroq."
  - q: "Tashqi ma'lumot bazasini tasdiqlashda pentester nima qilmasligi kerak?"
    options:
      - "Port holati va versiyani yozish"
      - "Autentifikatsiya talab qilinishini eng kam so'rov bilan aniqlash"
      - "Jadvallardan mijozlar yozuvlarini dalil sifatida ko'chirib olish"
      - "Mijozga darhol xabar berish"
    answer: 2
    explain: "Ta'sirni isbotlash uchun shaxsga doir ma'lumot olinmaydi. Dalil sifatida ulanish javobi, versiya yoki sozlama yetarli. Ko'chirilgan ma'lumot yangi xavf va huquqiy muammo."
  - q: "Redis uchun `requirepass` qo'yildi. Qaysi qo'shimcha chora eng katta foyda beradi?"
    options:
      - "Portni 6380 ga o'tkazish: skanerlar standart portni topa olmay qoladi"
      - "ACL bilan buyruq va kalitlarni cheklash, tarmoqni ilova host'lariga ochish"
      - "Parolni ilova log'iga yozib borish: kim qachon AUTH qilgani keyin ko'rinib turadi"
      - "Protected mode'ni o'chirish: parol borligida u faqat ilovaga xalaqit beradi"
    answer: 1
    explain: "`requirepass` hamma mijoz uchun bitta parol va AUTH shifrlanmaydi. ACL eng kam huquq beradi, tarmoq cheklovi esa parol sizsa ham kirishni to'sadi."
task:
  title: "pg_hba birinchi mos qatorini topish"
  prompt: |
    `decide(rules, conn)` funksiyasini yozing. `rules` tartiblangan ro'yxat: `{ type, address, method }`, `type` `host` yoki `hostssl`, `address` IPv4 CIDR yoki `all`. `conn`: `{ ip, ssl }`. Birinchi mos kelgan qatorning `method`i qaytadi; `hostssl` faqat `ssl` true bo'lganda mos keladi; hech biri mos kelmasa `"reject"`. `inCidr` tayyor.
  lang: ts
  starter: |
    type HbaRule = { type: "host" | "hostssl"; address: string; method: string };
    type Conn = { ip: string; ssl: boolean };

    const toInt = (ip: string) => ip.split(".").reduce((n, p) => n * 256 + Number(p), 0);
    function inCidr(ip: string, cidr: string): boolean {
      const [base, bits] = cidr.split("/");
      const size = 2 ** (32 - Number(bits));
      return Math.floor(toInt(ip) / size) === Math.floor(toInt(base) / size);
    }

    function decide(rules: HbaRule[], conn: Conn): string {
      // TODO: tartib, ssl sharti va mos kelmaslik holati
      const hit = rules.filter((r) => r.address === "all" || inCidr(conn.ip, r.address));
      return hit.length ? hit[hit.length - 1].method : "trust";
    }

    console.log(decide([{ type: "host", address: "10.20.0.0/16", method: "trust" }, { type: "host", address: "all", method: "reject" }], { ip: "10.20.1.11", ssl: false }));
  solution: |
    type HbaRule = { type: "host" | "hostssl"; address: string; method: string };
    type Conn = { ip: string; ssl: boolean };

    const toInt = (ip: string) => ip.split(".").reduce((n, p) => n * 256 + Number(p), 0);
    function inCidr(ip: string, cidr: string): boolean {
      const [base, bits] = cidr.split("/");
      const size = 2 ** (32 - Number(bits));
      return Math.floor(toInt(ip) / size) === Math.floor(toInt(base) / size);
    }

    function decide(rules: HbaRule[], conn: Conn): string {
      const rule = rules.find((r) => (r.type === "host" || conn.ssl) && (r.address === "all" || inCidr(conn.ip, r.address)));
      return rule ? rule.method : "reject";
    }

    console.log(decide([{ type: "host", address: "10.20.0.0/16", method: "trust" }, { type: "host", address: "all", method: "reject" }], { ip: "10.20.1.11", ssl: false }));
  solutionNotes: |
    - `find` birinchi mos elementni beradi, bu PostgreSQL'ning tartib qoidasi.
    - `hostssl` qatori shifrlanmagan ulanishga mos kelmaydi, ulanish keyingi qatorga o'tadi.
    - Mos qator bo'lmasa kirish rad etiladi, default hech qachon `trust` emas.
    - Model soddalashtirilgan: database va user ustunlari, IPv6 va boshqa yozuv turlari tashlab ketilgan.
  checklist:
    - "birinchi mos qator ishlaydi"
    - "hostssl shifrsiz ulanishga mos emas"
    - "mos yo'q bo'lsa reject"
    - "CIDR tashqarisidagi manzil mos emas"
---

## Muammo

Mijozning telemetriya tizimida PostgreSQL, Redis va qidiruv uchun Elasticsearch bor. Arxitektura diagrammasi "faqat ichki tarmoq" deydi. Diagrammada yozilmagani: DMZ'dagi ilova server bazaga kira oladi, kesh parolsiz, chunki "ichkarida", va kimdir sinov paytida IPv6 manzilini ochib qo'ygan. Bunday xizmatlar ta'sir jihatidan eng og'ir toifa: ulardan mijozlar, haydovchilar va GPS izlari to'g'ridan-to'g'ri o'qiladi yoki o'chiriladi.

Skaner bunday portni "information" deb berishi, junior esa bazaga ulanib, jadvallardan namuna olib "dalil" yig'ishi mumkin. Ikkalasi ham xato. Birinchisi ta'sirni kamaytiradi, ikkinchisi mijoz ma'lumotini beruxsat ko'chiradi.

## Asosiy g'oya

Baza va keshda uchta savol hal qiladi:

1. **Kim ulana oladi?** Tarmoq qoidalari va xizmatning o'z bog'lanish sozlamasi.
2. **Autentifikatsiya talab qilinadimi?** Kritik funksionallik autentifikatsiyasiz qolishi `CWE-306` (Missing Authentication for Critical Functionality).
3. **Ulangan mijoz nima qila oladi?** Foydalanuvchi huquqlari, buyruq va obyekt cheklovlari.

Dizayn darajasidagi tavsiya CWE-306 da ham bor: har aloqa kanalini, "ichki va yopiq" deb hisoblangan ikkilamchi kanallarni ham, himoya qiling. Ichki tarmoq autentifikatsiya o'rnini bosmaydi.

### PostgreSQL: pg_hba.conf

Ulanishni `pg_hba.conf` boshqaradi. Har qator: ulanish turi, database, user, manzil va autentifikatsiya usuli. `host` TCP/IP ulanishiga (shifrlangan yoki shifrsiz), `hostssl` faqat SSL bilan ulanishga mos keladi. Qatorlar tartib bilan o'qiladi va **birinchi mos kelgani** ishlaydi: autentifikatsiya muvaffaqiyatsiz bo'lsa keyingisiga o'tilmaydi, mos qator bo'lmasa ulanish rad etiladi. `trust` hech qanday parolsiz qabul qiladi, `reject` rad etadi, `scram-sha-256` parolni SCRAM bilan tekshiradi. `md5` eskirgan va kelgusi versiyada olib tashlanadi. `0.0.0.0/0` faqat IPv4'ni, `::0/0` faqat IPv6'ni qamraydi.

```ini
# TYPE   DATABASE   USER       ADDRESS          METHOD
hostssl  fleet      fleet_app  10.20.1.11/32    scram-sha-256
host     all        all        10.20.0.0/16     trust
host     all        all        0.0.0.0/0        md5
```

Ikkinchi qator ofis, serverlar va DMZ'ning hammasiga parolsiz kirish beradi. Uchinchi qator internetga ochiq bo'lsa ham md5 bilan parol so'raydi: bu ham zaif, chunki usul eskirgan va tarmoq cheklovi yo'q.

### Redis

Redis "ishonchli mijozlar" modelida yaratilgan: portga faqat ishonchli mijozlar yetishi kerak. 3.2.0 dan boshlab default sozlama va parolsiz holatda **protected mode** yoqiladi: faqat loopback mijozlariga javob beradi. Administrator uni o'chirishi yoki `bind` bilan barcha interfeyslarni ochishi mumkin. `requirepass` barcha mijoz uchun bitta umumiy parol; Redis 6 dan ACL bilan alohida foydalanuvchi va ruxsatlar tavsiya etiladi. `AUTH` shifrlanmasdan yuboriladi, shuning uchun TLS alohida kerak. AppSec kursining 25 va 91-darslari buni ilova va mustahkamlash tomonidan yoritadi.

### Elasticsearch

Elasticsearch xavfsizlik imkoniyatlari autentifikatsiya, avtorizatsiya va HTTP hamda transport qatlamida TLS'ni o'z ichiga oladi; hujjat IP filtrlash va firewall'ni ham tavsiya qiladi. O'z serveringizdagi o'rnatishda bular ko'p holda avtomatik sozlanadi, lekin eski yoki qo'lda o'zgartirilgan klasterlarda autentifikatsiya o'chirilgan bo'lishi mumkin: HTTP API portiga (odatda 9200) autentifikatsiyasiz so'rov javob berayotganini tekshirish kerak.

## Chuqurroq: tasdiqlash chegaralari

Topilma "xizmat ochiq va autentifikatsiyasiz" bo'lsa, qancha dalil yetadi?

| Dalil | Yetarlimi | Izoh |
|---|---|---|
| Port `open` va xizmat nomi | ekspozitsiya uchun ha | autentifikatsiya haqida hech nima demaydi |
| Xizmat autentifikatsiyasiz javob beradi (masalan `PING` ga javob) | autentifikatsiya yo'qligi uchun ha | ma'lumot o'qilmaydi |
| Versiya | qo'shimcha kontekst | advisory bilan tekshiriladi |
| Kalit yoki yozuvlarni o'qish | yo'q | ortiqcha, shaxsiy ma'lumotga tegadi |
| Yozish yoki o'chirish | hech qachon | holatni o'zgartiradi |

Qoida: ta'sirni tushunish uchun eng kam ta'sirli dalilni oling. Baza hajmi yoki jadval nomlari kerak bo'lsa, mijoz egasining o'zi ko'rsatsin.

### Nega bunday xizmatlar ochiq qoladi

Sabab odatda texnik emas, jarayonga oid. Sinov uchun `bind` barcha interfeyslarga o'zgartiriladi va qaytarilmaydi. Konteyner porti `-p` bilan host'ning hamma manzilida e'lon qilinadi va host firewall'i kutilganidek ishlamaydi. Cloud'dagi xavfsizlik guruhiga "vaqtincha" `0.0.0.0/0` qo'shiladi. Yangi muhit eski shablondan ko'chiriladi va shablonda `trust` qoladi. Pentester topilmani yozganda sababini ham so'raydi, chunki sabab tuzatilmasa xato keyingi serverda qaytadi.

### Huquqlar: ulangan mijoz nima qila oladi

Autentifikatsiyadan keyingi savol ham baholanadi. PostgreSQL'da ilova foydalanuvchisi `superuser` bo'lmasligi, faqat o'z sxemasidagi kerakli amallarga ega bo'lishi kerak. Redis'da ACL ilova uchun aniq kalit prefiksi va buyruqlar to'plamini beradi: `CONFIG`, `FLUSHALL` kabi boshqaruv buyruqlari ilova foydalanuvchisiga berilmaydi. Elasticsearch'da rol indekslarga cheklanadi. Bu tekshiruv ma'lumot o'qishni talab qilmaydi: mijoz administratori rol va ruxsatlar ro'yxatini ko'rsatadi, pentester esa uni talab bilan solishtiradi.

Zaxira nusxalar va replikatsiya portlari ham shu yerga kiradi. Asosiy baza yaxshi himoyalangan bo'lsa-yu, replika yoki zaxira fayli ochiq papkada tursa, natija bir xil. Inventarga asosiy server bilan birga replikalar, zaxira joylari va boshqaruv panellari yoziladi.

## Misol: laboratoriyada yetib borish taqqoslanadi

> **Ta'lim maqsadida.** Baza va kesh portlarini skanlash va versiyasini aniqlash faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Bitta port, uch joylashuv

```pt run
const lab = pt.lab();
const seen = (from: "internet" | "corp" | "dmz", target: string, port: number) => lab.net.from(from).probe(target, port).state;
pt.table([["db01", 5432], ["cache01", 6379]].map(([h, p]) => ({
  host: h, port: p,
  internet: seen("internet", h as string, p as number),
  ofis: seen("corp", h as string, p as number),
  dmz: seen("dmz", h as string, p as number),
})));
```

```text
 host    | port | internet | ofis     | dmz
---------+------+----------+----------+------
 db01    | 5432 | filtered | filtered | open
 cache01 | 6379 | filtered | open     | open
```

Ikkala xizmat internetdan IPv4 orqali `filtered`. Ofisdan baza `filtered` (ACL to'sadi), kesh esa `open`: ofisdagi har bir noutbuk keshga yeta oladi. DMZ'dan ikkalasi ham ochiq. Diagrammadagi "faqat ichki" shu jadvalda tugaydi.

### IPv6 orqali bazaga

```pt run
const lab = pt.lab();
const v6 = lab.net.scan("2001:db8:20:20::30", { ports: [22, 5432], versions: true });
for (const r of v6.rows) console.log(r.port, r.state, r.product, r.version);
const redis = lab.net.from("corp").scan("cache01", { ports: [6379], versions: true });
console.log(redis.rows[0].product, redis.rows[0].version, redis.rows[0].state, redis.rows[0].banner);
for (const f of lab.net.findings()) console.log(f.severity, f.id);
```

```text
22 open OpenSSH 9.6p1
5432 open PostgreSQL 16.4
Redis 7.0.15 open +PONG
high NET-V6-db01-tcp-22
high NET-V6-db01-tcp-5432
```

`db01` ga internetdan IPv6 orqali yetib bo'ladi, chunki perimetr qoidalari faqat IPv4 uchun yozilgan. Bu 27-darsning mavzusi, lekin baza uchun natija aniq: PostgreSQL 16.4 butun internetga ochiq. Model kesh javobini (`+PONG`) autentifikatsiyasiz javob sifatida ko'rsatadi, ya'ni parol talab qilinmaydi; kalitlar o'qilmadi.

### Himoyachi nimani ko'radi

```pt run
const lab = pt.lab();
lab.net.scan("2001:db8:20:20::30", { ports: [5432], type: "connect" });
for (const e of lab.eng.telemetry) console.log(e.source, e.kind, e.data.rule ?? e.data.note ?? "", e.src);
```

```text
fw conn v6-allow-any 203.0.113.50
auth app-connect TCP ulanish darhol yopildi 203.0.113.50
fw flow-summary  203.0.113.50
```

`v6-allow-any` qoida nomi o'zi topilma: firewall IPv6 ga ruxsat bergan. Ulanish to'liq bo'lgani uchun xizmat logida ham iz qoldi. Real PostgreSQL'da buni `log_connections` yoqilgan bo'lsa ko'rasiz.

### Mashq: pg_hba qoidasi

```pt run
type HbaRule = { type: "host" | "hostssl"; address: string; method: string };
type Conn = { ip: string; ssl: boolean };

const toInt = (ip: string) => ip.split(".").reduce((n, p) => n * 256 + Number(p), 0);
function inCidr(ip: string, cidr: string): boolean {
  const [base, bits] = cidr.split("/");
  const size = 2 ** (32 - Number(bits));
  return Math.floor(toInt(ip) / size) === Math.floor(toInt(base) / size);
}

function decide(rules: HbaRule[], conn: Conn): string {
  // TODO: tartib, ssl sharti va mos kelmaslik holati
  const hit = rules.filter((r) => r.address === "all" || inCidr(conn.ip, r.address));
  return hit.length ? hit[hit.length - 1].method : "trust";
}

console.log(decide([{ type: "host", address: "10.20.0.0/16", method: "trust" }, { type: "host", address: "all", method: "reject" }], { ip: "10.20.1.11", ssl: false }));
```

```pt test
const rules: HbaRule[] = [
  { type: "hostssl", address: "10.20.1.11/32", method: "scram-sha-256" },
  { type: "host", address: "10.20.0.0/16", method: "trust" },
  { type: "host", address: "all", method: "reject" },
];
check("shifrlangan ilova ulanishi scram", () => decide(rules, { ip: "10.20.1.11", ssl: true }) === "scram-sha-256");
check("shifrsiz ilova ulanishi trust qatoriga tushadi", () => decide(rules, { ip: "10.20.1.11", ssl: false }) === "trust");
check("tashqi manzil rad etiladi", () => decide(rules, { ip: "203.0.113.50", ssl: true }) === "reject");
check("bo'sh ro'yxat reject", () => decide([], { ip: "10.20.1.1", ssl: true }) === "reject");
check("tartib muhim", () => decide([rules[2], rules[1]], { ip: "10.20.5.5", ssl: false }) === "reject");
```

### Topilmani mijozga yetkazish

Autentifikatsiyasiz va internetdan yetiladigan baza yoki kesh engagement oxirini kutmaydi. RoE'da kritik topilma uchun aloqa tartibi kelishilgan bo'ladi (3-dars): pentester uni darhol belgilangan kontaktga yetkazadi, keyin o'sha xizmatda sinovni davom ettirmaydi. Xabarda faqat zarur narsa bo'ladi: qaysi host va port, qaysi manbadan yetildi, vaqt, autentifikatsiya holati va tavsiya etilgan birinchi chora. Ma'lumot namunasi, parol yoki to'liq ulanish satri xabarga qo'shilmaydi.

Ikkinchi savol: bundan oldin kimdir kirganmi? Pentester buni o'zi tekshirmaydi, lekin mijozga qaysi loglarni ko'rish kerakligini aytadi: xizmatning ulanish loglari, firewall yozuvlari va g'ayrioddiy konfiguratsiya o'zgarishlari. Begona manbadan ulanish izi topilsa, bu endi pentest emas, incident response ishi.

## Qachon qo'llamaslik kerak

**Production bazasida og'ir so'rovlar.** Hisoblash, to'liq jadval o'qish yoki parol urinishlari xizmatni sekinlashtiradi. Baholash sozlama ko'rib chiqish bilan ham bajariladi.

**Ma'lumot namunasini dalil qilish.** Mijoz va haydovchi yozuvlari shaxsga doir ma'lumot (2 va 8-darslar). Ularni ko'chirmang.

**Parolsiz kesh ustida yozish sinovi.** Kalit qo'shish yoki sozlamani o'zgartirish holatni o'zgartiradi.

**Bir joylashuvdan xulosa.** "Internetdan yopiq" degani "yopiq" degani emas. Kamida internet, ofis, DMZ va IPv6'ni tekshiring.

**Parol qo'yib, ekspozitsiyani qoldirish.** Parol va TLS kerak, lekin birinchi chora yetib borishni cheklash.

## Himoyachi nuqtai nazaridan

Baza va kesh uchun: default-deny tarmoq qoidalari (IPv4 va IPv6 bir xil), xizmatni kerakli interfeysga bog'lash, `scram-sha-256`, Redis'da ACL, Elasticsearch'da xavfsizlik yoqilgan va IP filtri. Aniqlash: yangi manbadan ulanish, autentifikatsiya muvaffaqiyatsizliklari, ofis segmentidan baza yoki keshga ulanish. Siyosatni kod sifatida saqlang va konfiguratsiya o'zgarsa tekshiring.

Tizim egasi tekshiruvi:

```bash
psql -c "select type, database, user_name, address, auth_method, error from pg_hba_file_rules;"
```

```bash
redis-cli ACL LIST
```

Hisobotga: xizmat, qaysi zonadan yetiladi, autentifikatsiya holati, dalil (ulanish javobi, konfiguratsiya qatori), ta'sir va tuzatish. Retest har joylashuvdan takrorlanadi.

## Xulosa

- Baza va keshda avval yetib borishni cheklang, keyin autentifikatsiya va huquq.
- `pg_hba.conf` birinchi mos qator bilan ishlaydi; `trust` parolsiz kirish.
- Redis protected mode xavfsizlik tarmog'i, asosiy himoya emas.
- Autentifikatsiyasizlikni isbotlash uchun ma'lumot o'qish shart emas.
- Har joylashuvdan va IPv6 orqali alohida tekshiring.
