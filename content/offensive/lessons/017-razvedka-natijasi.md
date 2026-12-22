---
n: 17
slug: razvedka-natijasi
title: "Razvedka natijasini tartiblash: aktivlar ro'yxati va gipotezalar"
summary: "Razvedka ma'lumotini ishga aylantirish: kuzatuv, gipoteza va tasdiqlangan topilmani ajratish, gipotezaga dalil, tekshiruv usuli va ruxsat biriktirish, navbatni ustuvorlik bo'yicha tuzish, ATT&CK Reconnaissance bilan qamrovni tekshirish va keyingi bosqichga topshirish. 2-modul yakuni."
duration: 55
sources:
  - id: ptes-intel
    note: "Uch daraja (Level 1-3) chuqurligi va passiv, yarim-passiv, aktiv razvedka ta'riflari"
  - id: nist-800-115
    note: "5.2-bo'lim: discovery bosqichi natijasi attack bosqichiga kiradi, yangi ma'lumot discovery'ga qaytaradi"
  - id: attack-recon
    note: "TA0043 Reconnaissance taktikasi va texnikalari (T1595, T1592, T1589, T1590, T1591, T1593, T1596 va boshqalar)"
quiz:
  - q: "\"`dev-panel` banneri `FleetPanel/2.3.1`\" va \"FleetPanel 2.3.1 zaif, demak panel buzilishi mumkin\". Bu ikki jumla qanday tasniflanadi?"
    options:
      - "Birinchisi kuzatuv, ikkinchisi tasdiqlanishi kerak bo'lgan gipoteza"
      - "Ikkalasi ham fakt, chunki versiya banner'da ko'rsatilgan"
      - "Ikkalasi ham topilma va hisobotga zaiflik sifatida kiradi"
      - "Birinchisi gipoteza, ikkinchisi undan kelib chiqqan fakt"
    answer: 0
    explain: "Javobdagi satr kuzatilgan narsa. Undan zaiflik haqida xulosa versiya haqiqiyligi, paket reviziyasi va shartlarga bog'liq, shuning uchun gipoteza."
  - q: "Gipoteza kuchli, lekin nishon uchinchi tomon SaaS'ida. Navbatda qayerga qo'yiladi?"
    options:
      - "Birinchi o'ringa qo'yiladi, chunki dalil kuchli va ta'sir ehtimoli katta"
      - "Navbatda qoladi, lekin provayderga sezilmasligi uchun kechasi tekshiriladi"
      - "Faol tekshiruvdan chiqarilib, ruxsat masalasi sifatida mijozga yoziladi"
      - "Scope'dan tashqarida bo'lgani uchun gipoteza ro'yxatdan butunlay o'chiriladi"
    answer: 2
    explain: "Ustuvorlik ruxsatdan keyin hisoblanadi. Scope'dan tashqaridagi band o'chirilmaydi: xavf mavjud, uni egasi va provayder hal qiladi."
  - q: "Qaysi gipoteza yaxshi yozilgan?"
    options:
      - "Server juda eskirgan ko'rinadi, demak u xavfli va buzilishi ham mumkin"
      - "Hamma subdomain'larni barcha portlar bo'yicha to'liq skanerlab chiqish kerak"
      - "VPN'da keng tarqalgan parollarni navbat bilan taxmin qilib, kirib ko'ramiz"
      - "`promo` CNAME'i yo'q nomga: egallash xavfi, egallamay tekshiriladi"
    answer: 3
    explain: "Yaxshi gipoteza dalil, da'vo va uni inkor etishi mumkin bo'lgan xavfsiz tekshiruvni beradi. Qolgan variantlar da'vo emas yoki ruxsat va oqibatni hisobga olmagan amal."
  - q: "NIST SP 800-115 bo'yicha pentest davomida yangi host nomi topildi. Nima qilinadi?"
    options:
      - "Discovery tugagan, yangi ma'lumot e'tiborsiz qoldiriladi"
      - "Discovery'ga qaytadi: scope tekshirilib, inventar yangilanadi"
      - "Attack bosqichida bo'lgani uchun darhol ekspluatatsiya qilinadi"
      - "Reja buzilgani uchun engagement to'liq to'xtatiladi"
    answer: 1
    explain: "Attack bosqichidan discovery'ga qaytish jarayonning odatiy qismi. Har yangi nishon avval scope'dan o'tadi."
  - q: "ATT&CK Reconnaissance ro'yxati hisobot yozishda nimaga yordam beradi?"
    options:
      - "Qaysi manba turlari tekshirilganini va qolganini ko'rsatadi"
      - "Har bir topilgan zaiflikning og'irlik darajasini avtomatik beradi"
      - "Undagi texnikalarni bajarish uchun alohida ruxsatnoma o'rnini bosadi"
      - "Ro'yxatdagi har bir texnikani engagement'da bajarishni majburiy qiladi"
    answer: 0
    explain: "Taktika va texnikalar lug'ati qamrovni ko'rsatish uchun. Masalan phishing orqali ma'lumot yig'ish (T1598) ko'p engagement'da taqiqlangan, buni ochiq yozish kerak."
  - q: "Razvedka natijasi mijozga qanday topshiriladi?"
    options:
      - "Vositalarning xom chiqishi to'liq ko'chirilib, tahlilsiz ilova qilinadi"
      - "Faqat tasdiqlangan kritik topilmalar beriladi, inventar kerak emas"
      - "Inventar, kuzatuv va gipotezalar holati, manbasi hamda vaqti bilan"
      - "Xodimlar haqida topilgan barcha ochiq ma'lumot to'liq ilova qilinadi"
    answer: 2
    explain: "Inventar mijozning o'zi uchun qimmatli natija va keyingi bosqich asosi. Xom chiqish o'qilmaydi, ortiqcha shaxsiy ma'lumot esa yangi xavf."
task:
  title: "Tekshiruv navbatini tuzish"
  prompt: |
    `queue(items)` funksiyasini yozing. Har band: `{ id, allowed, impact (1-3), confidence (0-1), cost (1-3) }`.
    - `allowed` false bo'lsa, band navbatga kirmaydi va `blocked` ro'yxatiga (kirish tartibida) tushadi.
    - Qolganlarining bahosi: `impact * confidence / cost`. Navbat baho kamayishi bo'yicha; teng bo'lsa `impact` katta bo'lgani oldin, u ham teng bo'lsa `id` alifbo bo'yicha.
    Natija: `{ order: string[], blocked: string[] }`.
  lang: ts
  starter: |
    type Item = { id: string; allowed: boolean; impact: number; confidence: number; cost: number };

    function queue(items: Item[]): { order: string[]; blocked: string[] } {
      // TODO: ruxsat berilmaganlarni ajrating va bahoni hisobga oling
      const order = [...items].sort((a, b) => b.impact - a.impact).map((i) => i.id);
      return { order, blocked: [] };
    }

    console.log(queue([
      { id: "a", allowed: true, impact: 3, confidence: 0.2, cost: 3 },
      { id: "b", allowed: true, impact: 2, confidence: 0.9, cost: 1 },
    ]));
  solution: |
    type Item = { id: string; allowed: boolean; impact: number; confidence: number; cost: number };

    function queue(items: Item[]): { order: string[]; blocked: string[] } {
      const score = (i: Item) => (i.impact * i.confidence) / i.cost;
      const order = items
        .filter((i) => i.allowed)
        .sort((a, b) => score(b) - score(a) || b.impact - a.impact || a.id.localeCompare(b.id))
        .map((i) => i.id);
      return { order, blocked: items.filter((i) => !i.allowed).map((i) => i.id) };
    }

    console.log(queue([
      { id: "a", allowed: true, impact: 3, confidence: 0.2, cost: 3 },
      { id: "b", allowed: true, impact: 2, confidence: 0.9, cost: 1 },
    ]));
  solutionNotes: |
    - Ruxsat filtri saralashdan oldin: baho qanchalik yuqori bo'lmasin, ruxsatsiz band navbatga kirmaydi.
    - `||` zanjiri teng holatlarni ketma-ket hal qiladi: baho farqi 0 bo'lsagina keyingi mezon ishlaydi.
    - Formula kursning modeli, standart emas. U muhokama uchun boshlang'ich tartib beradi, qarorni odam qabul qiladi.
    - Bloklangan bandlar yo'qolmaydi: ular mijozga savol sifatida boradi.
  checklist:
    - "allowed false bandlar order'ga kirmaydi"
    - "baho impact * confidence / cost"
    - "tenglikda impact, keyin id"
    - "blocked kirish tartibida"
---

## Muammo

2-modul oxirida qo'lingizda ko'p narsa bor: DNS javoblari, CT yozuvlari, IP bloklar, xodimlar va email formati, repo'dagi sizgan kalit, banner'lar. Test oynasi esa cheklangan: Avtopark engagement'i besh ish kuni. Hammasini bir xil chuqurlikda tekshirib bo'lmaydi.

Ikki xil yomon natija bor. Birinchisi: vositalarning xom chiqishi bitta katta faylga to'planadi, keyin nima muhimligini hech kim bilmaydi. Ikkinchisi: pentester eng qiziq ko'ringan banner ortidan ketib, butun kunni unga sarflaydi, holbuki ochiq repo'dagi kalit bir soatda xabar qilinishi kerak edi. Razvedka natijasi tartiblanmasa, u keyingi bosqichni boshqarmaydi.

## Asosiy g'oya

### Uch daraja: kuzatuv, gipoteza, topilma

| Daraja | Ta'rif | Misol |
|---|---|---|
| Kuzatuv | manba va vaqt bilan ko'rilgan narsa | `Server: FleetPanel/2.3.1` |
| Gipoteza | kuzatuvdan chiqqan, tekshirilishi mumkin bo'lgan da'vo | panel versiyasi ma'lum zaiflikka tushadi |
| Topilma | tasdiqlangan, ta'siri va tavsiyasi bor | 28-36 darslar natijasi |

Razvedka asosan kuzatuv va gipoteza beradi. Ba'zi narsalar darhol topilma bo'ladi, chunki dalilning o'zi muammo: ochiq repo tarixidagi kalit, cheklanmagan zona transferi, egasiz qolgan CNAME.

### Yaxshi gipoteza

Har razvedka gipotezasiga besh maydon yoziladi:

1. **da'vo** bitta jumla bilan;
2. **dalil**: qaysi kuzatuv, qaysi manbadan, qachon;
3. **tekshiruv**: da'voni tasdiqlaydigan yoki rad etadigan eng xavfsiz qadam;
4. **amal turi va ruxsat**: passiv, DNS, scan, web; nishon scope'dami;
5. **holat**: ochiq, tasdiqlandi, rad etildi, bloklandi.

Rad etilgan gipoteza ham natija. U qayta tekshirilmaydi va mijozga qamrovni ko'rsatadi.

### Ma'lumotni birlashtirish

Tartiblashdan oldin takrorlar va ziddiyatlar hal qilinadi. Bitta aktiv CT, DNS va HTTP'dan uch marta kelsa, u bitta qator va uchta manba. Ikki manba zid bo'lsa (CT'da nom bor, DNS'da yo'q), birini o'chirmang: ikkalasini vaqti bilan yozing va holatni "tekshirilmagan" yoki "tarixiy" deb belgilang. Har bandda uni qaysi amal bergani ko'rinib turishi kerak, shunda hisobotdagi jumla dalilga qaytadi va mijoz uni o'zi takrorlab ko'ra oladi.

Gipotezalar ham guruhlanadi. "Panel internetda ochiq", "panel versiyasini e'lon qiladi" va "panel cookie'sida `Secure` yo'q" bitta aktivning uch kuzatuvi: ularni bitta ish paketiga qo'ying, egasi bir xil va tekshiruv bitta sessiyada bajariladi. Turli egali bandlarni esa aralashtirmang.

### Chuqurlik darajasi

PTES Intelligence Gathering uch darajani ajratadi: Level 1 talabga moslik uchun, asosan avtomatlashtirilgan; Level 2 yaxshi amaliyot, qo'lda tahlil bilan; Level 3 ilg'or, ko'p qo'l mehnati talab qiladigan chuqur tahlil. Daraja RoE va byudjetda kelishiladi. Level 1 uchun buyurtma bergan mijozga xodimlarning ijtimoiy tarmoqlarini chuqur o'rganish kerak emas va ko'pincha ruxsat ham yo'q.

## Chuqurroq: navbat, qamrov va topshirish

### Ustuvorlik

Uch savol tartibni beradi:

- **Ta'sir**: gipoteza to'g'ri bo'lsa, biznesga nima bo'ladi?
- **Ishonch**: dalil qanchalik mustahkam (16-dars)?
- **Narx**: tekshirish qancha vaqt va xavf talab qiladi?

Kursdagi oddiy model `ta'sir * ishonch / narx`. Bu standart emas, muhokama uchun boshlang'ich tartib. Ikki narsa formuladan tashqarida turadi. Birinchisi ruxsat: ruxsatsiz band baholanmaydi. Ikkinchisi shoshilinchlik: faol bo'lishi mumkin bo'lgan sir navbatni kutmaydi, favqulodda aloqa orqali darhol xabar qilinadi (14-dars).

### Misol: bitta gipoteza yozuvi

Sizgan kalitdan boshqa eng aniq nomzod `promo` yozuvi. To'liq yozilganda u quyidagicha ko'rinadi:

```yaml
id: G-PROMO
davo: "promo subdomenini provayderda boshqa mijoz egallashi mumkin"
dalil:
  - "DNS 2026-03-02: promo.avtopark.test CNAME avtopark-promo.pageship.test"
  - "DNS 2026-03-02: avtopark-promo.pageship.test NXDOMAIN"
  - "TXT: pageship-domain-verification yozuvi zonada bor"
tekshiruv: "DNS egasidan xizmat yopilganini va provayder nomni qanday himoyalashini so'rash"
amal: "savol va hujjat ko'rib chiqish; provayderda nom ro'yxatdan o'tkazilmaydi"
holat: "ochiq"
egasi: "Aziz Karimov (IT)"
```

Uchinchi dalil qatori da'voni zaiflashtirishi mumkin: provayder domen egaligini TXT yozuvi bilan tekshirsa, begona mijoz nomni ulay olmasligi ehtimoli bor. Buni taxmin qilib o'tmang va sinab ham ko'rmang, provayder hujjati yoki javobi bilan aniqlang. Javob qanday bo'lmasin, keraksiz CNAME'ni o'chirish tavsiyasi o'z kuchida qoladi.

### Sikl, chiziq emas

NIST SP 800-115 pentest bosqichlarida discovery attack bosqichini ta'minlaydi va attack davomida topilgan yangi ma'lumot discovery'ga qaytaradi. Demak inventar va gipotezalar ro'yxati engagement oxirigacha tirik: yangi nom chiqsa, avval scope tekshiriladi, keyin ro'yxatga qo'shiladi.

### Qamrov: ATT&CK bilan tekshirish

ATT&CK Reconnaissance (TA0043) taktikasi manba turlarini eslatib turadigan ro'yxat sifatida foydali:

| Texnika | Modulda qayerda |
|---|---|
| T1590 Gather Victim Network Information | DNS, IP va ASN (10, 12) |
| T1596 Search Open Technical Databases | CT, WHOIS (11, 12) |
| T1589 va T1591 (identity va tashkilot) | 13 |
| T1593 Search Open Websites/Domains | repo'lar (14) |
| T1592 Gather Victim Host Information | fingerprint (16) |
| T1595 Active Scanning | 18-23 darslar |
| T1598 Phishing for Information | bu kursda bajarilmaydi |

Ro'yxat hamma bandni bajarishni talab qilmaydi. U "biz nimaga qaramadik" degan savolga javob berdiradi.

### Topshirish paketi

Razvedka bosqichi quyidagilar bilan yopiladi: inventar (manba, holat, egalik, scope), gipotezalar navbati, darhol xabar qilingan topilmalar, bloklangan bandlar va ularni kim hal qilishi, qaralmagan manbalar. Shaxsga doir ma'lumot minimal qoldiriladi: odamlar ro'yxati emas, email formati va tashkiliy xulosa (2, 8 va 13-darslar).

## Misol: Avtopark natijasini tartiblash

> **Ta'lim maqsadida.** DNS tekshiruvi, zona transferiga urinish va HTTP fingerprint bilan ma'lumot yig'ish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Avval modulning asosiy manbalarini bitta sessiyada ishga tushiramiz va dalilga asoslangan topilmalarni olamiz. `corp` zonasi ichki DNS'dan so'raladi: default engagement ichki tarmoqni ham qamraydi.

```pt run
const lab = pt.lab();
for (const n of lab.osint.ctNames("avtopark.test").filter((x: string) => !x.startsWith("*."))) lab.dns.resolve(n);
lab.dns.resolve("_dmarc.avtopark.test", "TXT");
lab.dns.axfr("dc01.corp.avtopark.test", "corp.avtopark.test");
lab.osint.repos();
for (const f of lab.osint.findings()) console.log(f.severity.padEnd(7), f.id.padEnd(22), f.asset);
```

```text
medium  OSINT-DANGLING-PROMO   promo.avtopark.test
medium  OSINT-AXFR             dc01.corp.avtopark.test
high    OSINT-SECRET           code.test/avtopark/fleet-tools
low     OSINT-DMARC            avtopark.test
info    OSINT-CT-INTERNAL      avtopark.test
```

`findings()` faqat shu sessiyada kuzatilgan dalildan xulosa chiqaradi: kuzatilmagan narsa ro'yxatda yo'q, bu uning yo'qligini bildirmaydi. `OSINT-SECRET` high va darhol xabar qilinadi.

### Gipotezalar va ruxsat

Endi keyingi bosqich uchun gipotezalar yozamiz va har birining tekshiruv amaliga ruxsat bor-yo'qligini engagement'dan so'raymiz. RoE faqat razvedka va skanerlashga ruxsat beradigan holatni olamiz.

```pt run
const lab = pt.lab({ engagement: {
  scope: { include: ["avtopark.test", "*.avtopark.test"] },
  allow: ["osint", "dns", "discovery", "scan"],
} });
const hypotheses = [
  { id: "G1 panel internetda ochiq", action: "scan", target: "dev-panel.avtopark.test" },
  { id: "G2 panel versiyasi zaif", action: "web", target: "dev-panel.avtopark.test" },
  { id: "G3 VPN portali eskirgan", action: "scan", target: "vpn.avtopark.test" },
  { id: "G4 status sahifasi zaif", action: "scan", target: "status.avtopark.test" },
  { id: "G5 eski staging tirik", action: "dns", target: "old-staging.avtopark.test" },
];
for (const h of hypotheses) {
  const r = lab.eng.tryAuthorize(h.action as "scan", h.target);
  console.log(h.id.padEnd(30), h.action.padEnd(5), r.ok ? "navbatda" : "BLOKLANDI");
}
```

```text
G1 panel internetda ochiq      scan  navbatda
G2 panel versiyasi zaif        web   BLOKLANDI
G3 VPN portali eskirgan        scan  navbatda
G4 status sahifasi zaif        scan  BLOKLANDI
G5 eski staging tirik          dns   navbatda
```

`G2` nishon scope'da bo'lsa ham bloklandi: bu engagement'da web sinovi ruxsat etilmagan, u mijoz bilan RoE'ni kengaytirish savoliga aylanadi. `G4` uchinchi tomon. Qolgan uchtasi navbatga kiradi va ta'sir, ishonch, narx bo'yicha tartiblanadi.

### Himoyachi ko'rgan butun manzara

```pt run
const lab = pt.lab();
for (const n of lab.osint.ctNames("avtopark.test").filter((x: string) => !x.startsWith("*."))) lab.dns.resolve(n);
lab.osint.repos();
lab.dns.axfr("dc01.corp.avtopark.test", "corp.avtopark.test");
lab.osint.fingerprint("https://dev-panel.avtopark.test:8443");
const counts: Record<string, number> = {};
for (const e of lab.eng.telemetry) counts[e.source + "/" + e.kind] = (counts[e.source + "/" + e.kind] ?? 0) + 1;
pt.table(Object.entries(counts).map(([manba, soni]) => ({ manba, soni })));
```

```text
 manba       | soni
-------------+------
 dns/query   | 13
 dns/axfr    | 1
 web/request | 1
```

CT va repo qidiruvi bu jadvalda umuman yo'q. DNS so'rovlari, bitta AXFR va bitta web so'rovi ko'rinadi. AXFR himoyachi uchun eng aniq signal: ikkilamchi DNS server bo'lmagan manbadan zona transferi oddiy ish jarayonida kutilmaydi. Pentester o'z logbook'ida shu amallarning vaqtini saqlaydi, shunda mijoz alert'ni test bilan solishtira oladi (7-dars).

### Mashq: navbat tuzish

`queue(items)` ruxsat berilmagan bandlarni ajratib, qolganlarini baho bo'yicha tartiblasin. Starter faqat ta'sirga qaraydi.

```pt run
type Item = { id: string; allowed: boolean; impact: number; confidence: number; cost: number };

function queue(items: Item[]): { order: string[]; blocked: string[] } {
  // TODO: ruxsat berilmaganlarni ajrating va bahoni hisobga oling
  const order = [...items].sort((a, b) => b.impact - a.impact).map((i) => i.id);
  return { order, blocked: [] };
}

console.log(queue([
  { id: "a", allowed: true, impact: 3, confidence: 0.2, cost: 3 },
  { id: "b", allowed: true, impact: 2, confidence: 0.9, cost: 1 },
]));
```

```pt test
const it = (id: string, impact: number, confidence: number, cost: number, allowed = true) => ({ id, allowed, impact, confidence, cost });
check("baho impactdan ustun", () => queue([it("a", 3, 0.2, 3), it("b", 2, 0.9, 1)]).order.join() === "b,a");
check("ruxsatsiz band bloklanadi", () => {
  const r = queue([it("x", 3, 1, 1, false), it("y", 1, 0.5, 2), it("z", 3, 1, 1, false)]);
  return r.order.join() === "y" && r.blocked.join() === "x,z";
});
check("narx bahoni pasaytiradi", () => queue([it("qimmat", 3, 0.9, 3), it("arzon", 2, 0.9, 1)]).order[0] === "arzon");
check("teng bahoda impact katta oldin", () => queue([it("k", 1, 1, 1), it("m", 2, 1, 2)]).order.join() === "m,k");
check("to'liq tenglikda id bo'yicha", () => queue([it("q", 2, 0.5, 1), it("p", 2, 0.5, 1)]).order.join() === "p,q");
```

## Qachon qo'llamaslik kerak

**Baho formulasini qaror o'rniga qo'ymang.** Raqamlar taxminiy baholardan tuziladi. Mijozning biznes konteksti (masalan dispetcherlik tizimi to'xtasa yuk mashinalari qoladi) tartibni o'zgartiradi.

**Razvedkani cheksiz cho'zmang.** Yangi manba navbatni o'zgartirmay qo'ysa, keyingi bosqichga o'ting.

**Gipotezani hisobotga topilma sifatida yozmang.** "Bo'lishi mumkin" jumlasi tasdiqlanmagan bo'lsa, ochiq savollar bo'limiga tushadi.

**Ruxsat rad etilgan bandni yashirmang va aylanib o'tmang.** Uni sababi bilan mijozga yozing: u RoE'ni kengaytirishi yoki o'zi tekshirishi mumkin.

**Odamlar ma'lumotini "ehtiyot shart" saqlamang.** Maqsadga kerak bo'lmagan shaxsga doir ma'lumot o'chiriladi.

## Himoyachi nuqtai nazaridan

Mijoz razvedka paketini o'zining vazifalar ro'yxatiga aylantira oladi. Darhol bajariladiganlar: sizgan kalitni bekor qilish, zona transferini cheklash, egasiz CNAME'ni o'chirish. Rejaga kiradiganlar: `p=none` rejimidagi DMARC'ni bosqichma-bosqich kuchaytirish, ichki nomlar uchun ichki CA, test panelini yopish.

Telemetriya tomonida razvedkaning faol qismi ko'rinadi: ko'p NXDOMAIN, kutilmagan AXFR, sirtqi manbadan ketma-ket web so'rovlari. Passiv qismi ko'rinmaydi, shuning uchun uni faqat manbada kamaytirish mumkin. Purple team mashqida shu farq ochiq ko'rsatiladi: nimaga alert yozish mumkin va nimaga faqat oldini olish (85-86 darslar).

O'lchovlar: darhol topilmani xabar qilishgacha o'tgan vaqt, egasi aniqlangan aktivlar ulushi, keyingi retest'da yopilgan bandlar.

## Xulosa

- Kuzatuv, gipoteza va topilma alohida darajalar; hisobotda aralashtirilmaydi.
- Gipotezaga da'vo, dalil, xavfsiz tekshiruv, ruxsat va holat yoziladi.
- Navbat ta'sir, ishonch va narx bo'yicha; ruxsat va shoshilinch sir formuladan tashqarida.
- Razvedka sikl: yangi ma'lumot avval scope'dan, keyin inventardan o'tadi.
- 2-modul natijasi inventar va navbat; 3-modulda port holatlaridan boshlab faol skanerlashga o'tamiz.
