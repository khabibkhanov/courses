---
n: 42
slug: segmentatsiya
title: "Segmentatsiya va zero trust: tarmoqni himoya qilinadigan shaklga keltirish"
summary: "Tarmoqni zonalarga bo'lish, default deny, egress nazorati va ruxsat matritsasi: qoida tartibi, soyada qolgan qoida va zona ichidagi ko'r nuqta. NIST SP 800-41 va 800-207 tamoyillari, CISA yetuklik modeli. Laboratoriyada Avtopark uchun siyosat yoziladi va joriy etishdan oldin kechagi flow'lar ustida tekshiriladi."
duration: 55
sources:
  - id: nist-800-41
    note: "Firewall siyosati: deny by default tamoyili, ingress va egress filtering"
  - id: nist-800-207
    note: "Zero trust ta'rifi, asosiy tamoyillar, PDP va PEP"
  - id: cisa-ztmm
    note: "Yetuklik modeli 2.0: beshta ustun va uchta kesib o'tuvchi imkoniyat"
quiz:
  - q: "Yangi firewall siyosati `corp -> internet` uchun hech qanday qoida yozmagan va default `deny`. Joriy etishdan oldin kechagi flow loglarini siyosatdan o'tkazdingiz va 268 ta guruh rad etilishi ko'rindi. Eng to'g'ri qaror qaysi?"
    options:
      - "Siyosatni darhol yoqish: rad etilgan guruhlar shubhali, tekshirilsin"
      - "Rad etilganlarni egasi bilan saralab, tor qoida ochib, qayta audit qilish"
      - "Default'ni `allow` qilib, zararli yo'llarnigina `deny` bilan yopish"
      - "Rad etilgan hamma guruhga `any` portli `allow` qo'shib, keyin toraytirish"
    answer: 1
    explain: "Audit siyosat nimani uzishini ko'rsatadi, nima zararli ekanini emas. Kechagi oddiy veb trafigi ham shu ro'yxatda. Default'ni `allow` qilish esa default deny'ning butun ma'nosini yo'qotadi."
  - q: "Ikki ish stansiyasi bir xil VLAN va subnet'da. Zonalar orasidagi firewall'da `corp -> corp` deny qoidasi bor. Bu qoida ikkalasi orasidagi SMB ulanishini to'xtatadimi?"
    options:
      - "Ha, `deny` qoidasi zonadagi har bir paketga, qayerdan o'tsa ham, tegadi"
      - "Ha, agar bu qoida ro'yxatda har qanday `allow` qoidasidan oldin turgan bo'lsa"
      - "Yo'q, chunki SMB shifrlangan va firewall uning portini aniqlay olmaydi"
      - "Yo'q: bir segment ichidagi trafik zonalararo firewall'dan o'tmaydi"
    answer: 3
    explain: "Paket faqat marshrutlanadigan chegaradan o'tsa, chegaradagi qurilma uni ko'radi. Model hamma juftlikni tekshiradi, real tarmoqda esa L2 ichidagi trafik firewall'ga yetib bormaydi."
  - q: "Qoidalar tartibi: 1) `allow corp -> servers 443,445`; 2) `deny ws-101 -> db01`. Dispetcher stansiyasi `ws-101` db01 ga 445 bilan ulana oladimi?"
    options:
      - "Ha: birinchi mos kelgan `allow` qaror beradi, `deny`gacha yetmaydi"
      - "Yo'q: `deny` ro'yxatda qayerda tursa ham `allow` dan ustun keladi"
      - "Yo'q: manbasi aniq host bo'lgan qoida zona qoidasidan ustun"
      - "Faqat 443 bilan: 445 ikkinchi `deny` qoidasiga tushadi"
    answer: 0
    explain: "Bu darsdagi model va ko'p firewall tartibli ro'yxatni yuqoridan pastga o'qiydi. Aniq istisnoni umumiy ruxsatdan oldin yozish kerak. Ba'zi mahsulotlar boshqacha ustunlik ishlatadi, shuning uchun hujjatni tekshiring."
  - q: "Zero trust haqida qaysi gap NIST SP 800-207 ruhiga mos?"
    options:
      - "Ofis tarmog'idagi qurilma ishonchli, tashqaridagisi ishonchsiz"
      - "VPN orqali kirgan foydalanuvchini ichkarida qayta tekshirmaslik"
      - "Joylashuv ishonch bermaydi: har sessiyada kirish tekshiriladi"
      - "VLAN orasida firewall bo'lsa, identity tekshiruvi shart emas"
    answer: 2
    explain: "800-207 tarmoqdagi joylashuvga asoslangan yashirin ishonchni rad etadi. Segmentatsiya zero trust'ning bir qismi bo'lishi mumkin, lekin uni to'liq almashtirmaydi."
  - q: "Siyosatda oltinchi qoida bor: `allow ws-101 -> ws-102 445`. Undan yuqorida `deny corp -> corp` turibdi. Nima qilish kerak?"
    options:
      - "Hech narsa qilmaslik: ishlamaydigan qoida zararsiz"
      - "Egasidan sababini aniqlab, qoidani tuzatish yoki o'chirish"
      - "Ro'yxat oxiriga ko'chirib, kelajak uchun zaxirada saqlash"
      - "Ishlashi uchun `deny corp -> corp` qoidasini olib tashlash"
    answer: 1
    explain: "Kimdir bu ruxsatni kerak deb yozgan. Yoki ish haligacha buzilgan va u boshqa yo'l topgan, yoki ehtiyoj yo'qolgan. Ikkalasida ham qarash kerak."
  - q: "Segmentatsiyadan keyin buzilgan bitta dispetcher stansiyasidan ma'muriy portlar orqali yetib boriladigan aktivlar 41 tadan 4 taga tushdi. Bu nimani isbotlaydi?"
    options:
      - "Hujumchi qolgan yo'llar bilan hech narsaga erisha olmasligini"
      - "Qolgan 4 ta server endi himoyalangan va ularni alohida kuzatish shart emasligini"
      - "Lateral movement aniqlash qoidalari endi ortiqcha bo'lib, o'chirish mumkinligini"
      - "Modeldagi port yo'llari qisqardi; ochiqlari hali tekshirilishi kerak"
    answer: 3
    explain: "Model faqat tarmoq ruxsatini hisoblaydi. Ruxsat etilgan 443 yoki 445 orqali parol o'g'irlash, zaiflik yoki noto'g'ri huquq baribir ishlaydi."
task:
  title: "Audit toza, zonalar tor: Avtopark siyosati"
  prompt: |
    `siyosat()` funksiyasi firewall qoidalari ro'yxatini qaytaradi (tartib muhim, default `deny`). Qoida: `{ action, from, to, port? }`; `from`/`to` zona (`internet`, `dmz`, `corp`, `servers`), aktiv nomi yoki `any`.

    Talablar:
    1. internetdan DMZ'ga faqat 80 va 443;
    2. ofisdan internetga 80 va 443; serverlardan internetga hech narsa;
    3. ofis stansiyalari `fs01` ga 445 va `dc01` ga 88, 389, 445 bilan boradi;
    4. `ws-103` (IT administrator) `servers` va `mon01` ga 22 bilan kiradi, boshqa stansiyalar kirmaydi;
    5. ish stansiyalari bir-biriga 445 bilan ulanmaydi;
    6. `db01` ga 5432 bilan faqat `api` va `app01` ulanadi;
    7. ssenariysiz kundagi flow'lar uzilmasin.

    Starter "hammaga hamma narsa" qoidasidan boshlaydi va testlardan yiqiladi.
  lang: ts
  starter: |
    type Qoida = { action: "allow" | "deny"; from: string; to: string; port?: number | number[] };

    function siyosat(): Qoida[] {
      // TODO: tor ruxsatlar yozing, qolgani default deny
      return [{ action: "allow", from: "any", to: "any" }];
    }

    const fw = soc.net.firewall(siyosat());
    console.log(fw.reach("ws-101").length);
  solution: |
    type Qoida = { action: "allow" | "deny"; from: string; to: string; port?: number | number[] };

    function siyosat(): Qoida[] {
      return [
        { action: "allow", from: "internet", to: "dmz", port: [80, 443] },
        { action: "allow", from: "corp", to: "fs01", port: 445 },
        { action: "allow", from: "corp", to: "dc01", port: [88, 389, 445] },
        { action: "allow", from: "ws-103", to: "servers", port: 22 },
        { action: "allow", from: "fs01", to: "mon01", port: 22 },
        { action: "allow", from: "corp", to: "internet", port: [80, 443] },
        { action: "allow", from: "api", to: "db01", port: 5432 },
        { action: "allow", from: "app01", to: "db01", port: 5432 },
      ];
    }

    const fw = soc.net.firewall(siyosat());
    console.log(fw.reach("ws-101").length);
  solutionNotes: |
    - `corp -> corp` uchun alohida `allow` yo'q, shuning uchun stansiyalar o'zaro ulanishi default deny'ga tushadi.
    - `fs01` va `dc01` `corp` zonasida turadi: zona bo'yicha emas, aktiv bo'yicha ruxsat berildi.
    - `fs01 -> mon01:22` tungi zaxira: uni faqat audit ko'rsatadi.
    - `ws-103` uchun qoidalar tor manbadan yozilgan. Real tizimda bu yerga alohida boshqaruv tarmog'i va MFA qo'shiladi.
    - `db01` ga ruxsat DMZ'ning butun zonasiga emas, bitta `api` hostiga.
    - Modelda zona ichidagi trafik ham tekshiriladi; real tarmoqda `app01 -> db01` kabi yo'l host firewall yoki alohida segment talab qiladi.
  checklist:
    - "default deny ishlaydi: yozilmagan narsa ruxsat emas"
    - "ofisdan veb egress ochiq, serverlardan egress yopiq"
    - "stansiyalar o'zaro 445 bilan ulanmaydi"
    - "db01:5432 faqat ikki hostdan"
    - "ssenariysiz kun auditida rad etilgan guruh yo'q"
---

## Muammo

Tun yarmida SOC tahlilchisi Avtopark MChJ'ning bir buxgalteriya stansiyasida shubhali jarayon ko'radi. Birinchi savol "bu nima" emas, "bundan qayerga yetib borish mumkin". Agar tarmoq tekis bo'lsa, javob dahshatli: fayl serveri, ma'lumotlar bazasi, parolsiz Redis, boshqa o'nlab stansiya. Tahlilchi bu holatda faqat bitta narsa qila oladi: hamma narsani shoshilinch uzish. Segmentlangan tarmoqda esa javob tor ro'yxat bo'ladi va containment qarori ham tor.

Segmentatsiya ko'pincha "VLAN ochdik" bilan tugaydi: nomi bor, lekin VLAN'lar orasida hamma narsa ruxsat etilgan. Bu dars tarmoqni haqiqatan cheklaydigan ruxsat matritsasini qanday yozish, uni joriy etishdan oldin qanday tekshirish va qayerda ojiz ekanini ko'rsatadi.

## Asosiy g'oya

### Segmentatsiya nima beradi

Segmentatsiya tarmoqni zonalarga bo'lib, zonalar orasidagi trafikni siyosat bilan cheklash. Maqsad ikkita: buzilgan bitta hostdan **yetib borish mumkin bo'lgan joylarni** kamaytirish va chegaradan o'tgan urinishlarni **ko'rinadigan** qilish. Rad etilgan ulanish oddiy kunda bo'lmasligi kerak bo'lgan joyda yozilsa, u eng arzon signallardan biri: ish stansiyasi boshqa stansiyaga 445 bilan ulanmoqchi bo'lsa, odatda sababi yo'q.

### Default deny

NIST SP 800-41 r1 firewall siyosatining asosiy tamoyilini **deny by default** deb ataydi: tashkilotga kerak bo'lmagan hamma trafik to'siladi, ruxsat alohida yoziladi. Sabab oddiy: protokol, ilova va tarmoq tez o'zgaradi, taqiqlanganlar ro'yxati har doim orqada qoladi. 800-41 kiruvchi trafikni filtrlashni (ingress filtering) va chiquvchi trafikni filtrlashni (egress filtering) ham ajratadi.

Egress ko'pincha unutiladi. Buzilgan host tashqariga chiqa olmasa, boshqaruv kanali va ma'lumot chiqarish qiyinlashadi, urinishning o'zi esa logda qoladi. Server segmentidan internetga erkin chiqish deyarli hech qachon zarur emas: yangilanish va paketlar proxy yoki ichki mirror orqali o'tadi.

### Ruxsat matritsasi

Siyosatni qoidalar ro'yxatidan oldin jadval sifatida o'ylang: qatorda manba zonasi, ustunda maqsad zonasi, katakda ruxsat etilgan portlar. Bo'sh katak taqiqni bildiradi. Jadval ikki savolni ko'rsatadi: "bu katak nega to'la" va "bu yerda kim javobgar". Har to'la katak uchun egasi va sababi yoziladi.

### Zero trust

Segmentatsiya tarmoqdagi **joylashuvga** tayanadi: "ofis ichidasan, demak senga ko'proq ishonaman". NIST SP 800-207 zero trust'ni boshqacha ta'riflaydi: joylashuv yoki aktiv egaligi o'z-o'zidan ishonch bermaydi, autentifikatsiya va avtorizatsiya resursga sessiya ochilishidan oldin, subyekt va qurilma uchun alohida bajariladi. Tamoyillardan SOC uchun muhimlari: hamma ma'lumot manbalari va xizmatlar resurs hisoblanadi; aloqa tarmoq joylashuvidan qat'i nazar himoyalanadi; kirish har sessiya uchun beriladi; qaror dinamik siyosatga (identity, qurilma holati, muhit) tayanadi. Qaror nuqtasi **PDP** (policy decision point), uni ijro qiladigan joy **PEP** (policy enforcement point) deb ataladi. PEP identity-aware proxy, API gateway, service mesh yoki host agenti bo'lishi mumkin.

CISA'ning Zero Trust Maturity Model 2.0 hujjati buni beshta ustunga ajratadi (Identity, Devices, Networks, Applications and Workloads, Data) va uchta kesib o'tuvchi imkoniyatni qo'shadi: ko'rinish va tahlil, avtomatlashtirish, boshqaruv. Muhim xulosa: tarmoq beshtadan bittasi. Segmentatsiya zero trust emas, uning bir qatlami.

```mermaid
flowchart LR
  I["internet"] -->|"80, 443"| D["dmz: www, api, mail, vpn"]
  C["corp: ish stansiyalari, dc01, fs01"] -->|"80, 443"| I
  C -->|"ws-103, 22"| S["servers: app01, db01, cache01, mon01"]
  D -->|"api, 5432"| S
  C -.->|"rad etiladi: stansiyalar orasi 445"| C
```

## Chuqurroq: matritsani qoidaga aylantirish

### Tartib va soya

Ko'p firewall va bu kursning modeli tartibli ro'yxatni yuqoridan o'qiydi: birinchi mos kelgan qoida qaror beradi, hech biri mos kelmasa default ishlaydi. Undan ikki xato kelib chiqadi. Birinchisi: umumiy `allow` aniq `deny` dan yuqorida tursa, `deny` hech qachon ishlamaydi. Ikkinchisi: o'lik qoida yillar davomida qoladi va auditor uni "ruxsat bor" deb o'qiydi. Bunday qoidani **soyada qolgan qoida** (shadowed rule) deyiladi.

Har qoidada egasi, sababi va ko'rib chiqish sanasi bo'lsin. "Vaqtincha" yozilgan `any` qoidasi eng uzoq yashaydigan qoidadir.

### Zona yetarli emas

Zona katta birlik. `dc01` va `fs01` ofis zonasida turadi, chunki ular ofisga xizmat qiladi, lekin stansiyalar bir-biriga 445 bilan ulanishi kerak emas. Shuning uchun ruxsat **aktiv yoki rol** darajasida yoziladi: `corp -> fs01:445`, `corp -> corp` esa yo'q.

Bir segment ichidagi trafik marshrutlovchidan o'tmaydi, demak chegaradagi firewall uni na to'sadi, na yozadi. Buning uchun host firewall (Windows Defender Firewall, `nftables`, Linux kursining tarmoq darslari), switch'dagi izolyatsiya yoki bulutda har instansga qo'yiladigan security group kerak. Kubernetes'da shu vazifani NetworkPolicy bajaradi, lekin u faqat uni qo'llaydigan CNI plagini bilan ishlaydi.

### Stateful tekshiruv

Zamonaviy firewall ulanish holatini eslab qoladi (conntrack, Networking kursining 23 va 95-darslari). Qoida ulanishni **boshlagan** tomon uchun yoziladi, javob paketlari alohida ruxsat talab qilmaydi. Matritsa ham shunday o'qiladi: "`api` `db01` ga ulanadi", "`db01` `api` ga ulanadi" emas.

### Loglash

Rad etilgan ulanishni yozing, lekin tanlab. Internetdan keladigan rad etishlar cheksiz shovqin, ichki zonalar orasidagi rad etish esa siyrak va qimmatli. Ruxsat etilgan sezgir yo'llar (admin portlari, `db01`) ham yozilsin: keyinchalik "kim ulandi" savoliga javob shu yerda.

### Istisnolar va o'zgarishlar

Siyosat yozilgan kuni to'g'ri bo'ladi, keyin eskiradi: yangi servis, yangi integratsiya, "bir haftaga" ochilgan port. Shuning uchun istisnoning o'zi ham jarayon. Har so'rovda manba, maqsad, port, sabab, egasi va **tugash sanasi** yoziladi. Muddati o'tgan istisno avtomatik ravishda ko'rib chiqishga tushsin. Siyosat o'zgarishi kod kabi boshqarilsa (repo, review, test), "kim va nega ochgan" savoliga javob tayyor bo'ladi, mashqdagi testlar esa har o'zgarishda qayta ishlaydi.

SOC uchun foydali natija: matritsa aniqlash qoidasining manbasi ham. "Stansiya boshqa stansiyaga 445 bilan ulanmaydi" degan qator ayni vaqtda firewall qoidasi va alert: rad etilgan yoki (host firewall yo'q joyda) flow'da ko'ringan bunday ulanish tekshiriladi. Siyosatga yozilgan har taqiq sizga "bu yerda nima g'alati" degan ta'rifni bepul beradi.

### Nimani o'lchash

Segmentatsiyaning holatini raqam bilan kuzating: eng ko'p uchraydigan stansiya turidan yetib boriladigan muhim aktivlar soni; `any` bilan yozilgan qoidalar soni; egasi yoki sanasi yo'q qoidalar soni; oxirgi 90 kunda bironta ham moslik bo'lmagan qoidalar. Oxirgisi o'chirishga nomzod, lekin yillik ishlatiladigan yo'l (tiklash, audit) bo'lishi mumkin, shuning uchun egasidan so'raladi.

## Misol: tekis tarmoqdan segmentlangan tarmoqqa

> **Ta'lim maqsadida.** Quyida buzilgan stansiyadan tarmoq bo'ylab yoyilish yo'li sintetik model va flow yozuvlari bilan ko'rsatiladi. Ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Bitta host buzilsa nima ochiladi

`soc.net.firewall` tartibli qoidalarni oladi va `reach` bilan boshlang'ich hostdan admin portlari (22, 135, 139, 445, 3389, 5985, 5986) orqali bosqichma-bosqich yetib boriladigan aktivlarni hisoblaydi. Birinchi variant tekis tarmoq, ikkinchisi birinchi urinish bilan yozilgan siyosat.

```soc run
const tekis = soc.net.firewall([{ action: "allow", from: "any", to: "any" }]);
const v1 = soc.net.firewall([
  { action: "allow", from: "internet", to: "dmz", port: [80, 443] },
  { action: "allow", from: "corp", to: "servers", port: [443, 445] },
  { action: "allow", from: "ws-103", to: "servers", port: 22 },
  { action: "allow", from: "dmz", to: "db01", port: 5432 },
]);
for (const start of ["ws-101", "www"]) {
  console.log(`${start}: tekisda ${tekis.reach(start).length}, segmentda ${v1.reach(start).length} ta aktiv`);
}
soc.table(v1.reach("ws-101"));
soc.table(v1.matrix());
```

```text
ws-101: tekisda 41, segmentda 4 ta aktiv
www: tekisda 41, segmentda 0 ta aktiv
 host    | zone    | criticality | hops | path
---------+---------+-------------+------+-----------------------
 app01   | servers | high        | 1    | ws-101 -> app01:445
 db01    | servers | critical    | 1    | ws-101 -> db01:445
 cache01 | servers | medium      | 1    | ws-101 -> cache01:445
 mon01   | servers | medium      | 1    | ws-101 -> mon01:445
 from     | internet | dmz    | corp | servers
----------+----------+--------+------+--------------------
 internet | -        | 80,443 | -    | -
 dmz      | -        | -      | -    | 5432(qisman)
 corp     | -        | -      | -    | 22(qisman),443,445
 servers  | -        | -      | -    | -
```

Tekis tarmoqda ish stansiyasidan 41 ta aktivning hammasiga yo'l bor. Birinchi siyosat buni to'rttaga tushiradi. `www` esa admin portlari orqali hech qayerga chiqa olmaydi: DMZ'dagi buzilgan sayt server segmentiga sakrashi uchun boshqa yo'l kerak bo'ladi. Lekin `ws-101` hali ham to'rtta serverga 445 bilan boradi, shu jumladan `db01` ga: ma'lumotlar bazasiga SMB kerak emas. Matritsadagi `22(qisman)` katagi faqat bitta stansiyaga ruxsat berilganini, `5432(qisman)` esa faqat `db01` ga ekanini aytadi.

### Joriy etishdan oldin: kechagi trafik

Qog'ozda to'g'ri ko'ringan siyosat ishni uzib qo'yishi mumkin. `audit` kechagi flow hodisalarini siyosatdan o'tkazib, rad etilganlarini ko'rsatadi. Bu yerda ssenariysiz kun olinadi:

```soc run
const base = soc.day({ date: "2026-03-02", seed: 2 });
const v1 = soc.net.firewall([
  { action: "allow", from: "internet", to: "dmz", port: [80, 443] },
  { action: "allow", from: "corp", to: "servers", port: [443, 445] },
  { action: "allow", from: "ws-103", to: "servers", port: 22 },
  { action: "allow", from: "dmz", to: "db01", port: 5432 },
]);
const rad = v1.audit(base.events);
const soni: Record<string, number> = {};
for (const x of rad) {
  const zona = (ip: string) => soc.asset(ip)?.zone ?? "internet";
  const kalit = `${zona(x.src)} -> ${soc.asset(x.dst)?.name ?? "internet"}:${x.port}`;
  soni[kalit] = (soni[kalit] ?? 0) + x.flows;
}
console.log(`flow hodisalari: ${base.of("flow").length}, rad etilgan guruhlar: ${rad.length}`);
console.log(soni);
```

```text
flow hodisalari: 1104, rad etilgan guruhlar: 268
{
  "corp -> internet:443": 1013,
  "corp -> fs01:445": 90,
  "corp -> mon01:22": 1
}
```

Uch teshik ko'rindi: ofisdan internetga veb trafik (1013 ta flow), fayl serveriga SMB (90 ta) va `mon01` ga bitta SSH ulanishi. Bu oxirgisi oson o'tkazib yuboriladi: u soat 02:00 da `fs01` dan boshlanib, 40 daqiqada 38 GB yuboradi, ya'ni tungi zaxira nusxa. Siyosat shu holda yoqilsa, ertalab sayt ochilmaydi va fayl serveri ishlamaydi, zaxira esa jimgina to'xtaydi va buni tiklash kerak bo'lgan kuni bilishadi. Audit nima **zararli** ekanini aytmaydi, faqat nima **uzilishini** aytadi: rad etilgan ro'yxatdagi har yo'lni egasi bilan saralash kerak.

### Tuzatilgan siyosat va hujum izi

Endi siyosatni tuzatamiz va lateral movement ssenariysini (buzilgan `ws-103` stansiyalarga SMB bilan boradi) ustidan o'tkazamiz:

```soc run
const v2 = soc.net.firewall([
  { action: "allow", from: "internet", to: "dmz", port: [80, 443] },
  { action: "allow", from: "corp", to: "fs01", port: 445 },
  { action: "allow", from: "corp", to: "dc01", port: [88, 389, 445] },
  { action: "allow", from: "ws-103", to: "servers", port: 22 },
  { action: "allow", from: "ws-103", to: "mon01", port: 22 },
  { action: "allow", from: "corp", to: "internet", port: [80, 443] },
  { action: "allow", from: "api", to: "db01", port: 5432 },
  { action: "allow", from: "app01", to: "db01", port: 5432 },
  { action: "allow", from: "fs01", to: "mon01", port: 22, comment: "tungi zaxira" },
  { action: "allow", from: "ws-101", to: "ws-102", port: 445 },
]);
const base = soc.day({ date: "2026-03-02", seed: 2 });
console.log("audit:", v2.audit(base.events).length, "guruh rad etildi");
console.log("soyadagi qoidalar:", v2.shadowed());
const r = soc.day({ date: "2026-03-10", scenarios: ["lateral-ransomware"] });
for (const e of r.of("flow").filter((e) => r.malicious(e))) {
  const q = v2.check(e.src!, e.dst!, Number(e.data.id_resp_p));
  console.log(soc.time.local(e.t), e.src, "->", e.dst, e.data.id_resp_p, q.action, q.rule);
}
```

```text
audit: 0 guruh rad etildi
soyadagi qoidalar: [
  4
]
2026-03-10 01:00:00 10.20.10.103 -> 10.20.10.101 445 deny null
2026-03-10 01:01:35 10.20.10.103 -> 10.20.10.102 445 deny null
2026-03-10 01:03:10 10.20.10.103 -> 10.20.10.110 445 deny null
2026-03-10 01:04:45 10.20.10.103 -> 10.20.10.115 445 deny null
2026-03-10 01:06:20 10.20.10.103 -> 10.20.10.20 445 allow 1
```

Audit toza. `shadowed` 4-indeksli qoidani (0 dan sanalganda beshinchi: `ws-103 -> mon01:22`) topdi: `mon01` `servers` zonasida, shuning uchun undan yuqoridagi `ws-103 -> servers:22` uni to'liq qoplaydi. U zarar qilmaydi, lekin o'quvchini chalg'itadi, o'chiriladi.

Hujum flow'larining to'rttasi default deny'ga tushdi (`rule` `null`). Beshinchisi, `10.20.10.20` ya'ni `fs01` ga 445, **ruxsat etildi**, chunki har xodim fayl serveriga borishi kerak. Segmentatsiya qonuniy yo'ldan yuradigan hujumni to'xtatmaydi; u yerda aniqlash kerak (50-dars).

Yana bir teshik: oxirgi qoida (`ws-101` dan `ws-102` ga 445) ishlaydi va soyada emas, chunki undan yuqorida uni qoplaydigan qoida yo'q. Soyani tekshirish o'lik qoidani topadi, **ortiqcha** ruxsatni topmaydi. Uni odam ko'radi: nega dispetcher stansiyasi buxgalteriyaga fayl ulashadi?

Yana bir cheklov: stansiyalar bir segmentda, shuning uchun real tarmoqda ular orasidagi flow'lar chegaradagi firewall'ga yetib bormaydi. Model har juftlikni tekshiradi. Real Avtopark'da bu rad etishni Windows host firewall qoidasi (stansiyalarda kiruvchi 445 yopiq) amalga oshiradi.

### Mashq: audit toza, zonalar tor

`siyosat()` ni yozing: yetti talab topshiriq matnida. Starter hammasini ochadi va testlardan yiqiladi.

```soc run
type Qoida = { action: "allow" | "deny"; from: string; to: string; port?: number | number[] };

function siyosat(): Qoida[] {
  // TODO: tor ruxsatlar yozing, qolgani default deny
  return [{ action: "allow", from: "any", to: "any" }];
}

const fw = soc.net.firewall(siyosat());
console.log(fw.reach("ws-101").length);
```

```soc test
const f = soc.net.firewall(siyosat());
const ok = (a: string, b: string, p: number) => f.check(a, b, p).action === "allow";
const ext = "203.0.113.10";
check("internetdan DMZ'ga faqat veb portlar", () => ok(ext, "www", 443) && ok(ext, "api", 80) && !ok(ext, "www", 22) && !ok(ext, "db01", 5432) && !ok(ext, "ws-101", 445));
check("ofisdan veb egress bor, serverlardan yo'q", () => ok("ws-107", ext, 443) && !ok("db01", ext, 443) && !ok("app01", ext, 80) && !ok("ws-101", ext, 22));
check("fayl serveri va domain controller ishlaydi", () => ok("ws-110", "fs01", 445) && ok("ws-101", "dc01", 88) && ok("ws-101", "dc01", 389));
check("SSH faqat ws-103 dan", () => ok("ws-103", "db01", 22) && ok("ws-103", "mon01", 22) && !ok("ws-101", "db01", 22) && !ok("www", "app01", 22));
check("stansiyalar bir-biriga 445 bilan ulanmaydi", () => !ok("ws-101", "ws-102", 445) && !ok("ws-103", "ws-115", 445) && !ok("ws-120", "ws-104", 3389));
check("db01 ga faqat api va app01", () => ok("api", "db01", 5432) && ok("app01", "db01", 5432) && !ok("www", "db01", 5432) && !ok("ws-101", "db01", 5432));
check("tungi zaxira ishlaydi", () => ok("fs01", "mon01", 22) && !ok("fs01", "db01", 22));
check("boshqa kunning oddiy trafigi uzilmaydi", () => f.audit(soc.day({ date: "2026-03-04", seed: 11 }).events).length === 0);
```

## Qachon qo'llamaslik kerak

**Egasi va ma'lumotsiz joriy etmang.** Kechagi flow'lar bilan audit qilinmagan default deny ishni to'xtatadi va rahbariyat uni bir kunda `any` ga qaytaradi. Avval kuzatish rejimi (rad etish o'rniga yozish), keyin bosqichma-bosqich yoqish.

**Audit to'liq emas.** Oylik hisobot, yillik litsenziya tekshiruvi yoki favqulodda tiklash yo'li kechagi logda bo'lmaydi. Bir kunlik model faqat o'sha kunni biladi.

**Mayda segmentlar ko'paytirmang.** Har yangi zona yangi qoidalar, istisnolar va xatolar. Jamoa ularni qayta ko'ra olmasa, murakkablik himoyani kamaytiradi. Kichik tarmoqda eng katta foyda odatda uchta joyda: admin yo'li, ma'lumotlar bazasi va server egressi.

**Port ruxsati yetarli himoya emas.** `443` ochiq bo'lsa, ichidagi so'rov zararli bo'lishi mumkin. Identity tekshiruvi (MFA, xizmat akkauntlari), ilova himoyasi va aniqlash o'z o'rnida qoladi.

**"Zero trust sotib oldik" degan gapga ishonmang.** Mahsulot bitta PEP bo'lishi mumkin. Resurslar ro'yxati, identity sifati va qurilma holati bo'lmasa, siyosat hech narsaga tayanmaydi.

## Amalda nima qilish kerak

- Aktivlar ro'yxatidan (4-dars) zonalar va eng qimmat aktivlarni belgilang.
- Bir haftalik flow yoki firewall logidan haqiqiy yo'llarni chiqaring va har birining egasini yozing.
- Matritsa tuzing; `admin portlari`, `baza` va `server egress` kataklaridan boshlang.
- Siyosatni kechagi trafik ustida audit qiling, uzilishlarni hal qiling, keyin yoqing va eski qoidani olib tashlash sanasini yozing.
- Ichki zonalar orasidagi rad etishlarni SIEM'ga yuboring va haftada bir marta ko'ring.
- Choraklik ko'rib chiqishda soyadagi va egasiz qoidalarni o'chiring, `reach` ni qayta hisoblang.
- O'lchov: eng ko'p ishlatiladigan stansiyadan yetib boriladigan muhim aktivlar soni. Bu son oshsa, sababini toping.

## Xulosa

- Segmentatsiyaning maqsadi bitta host buzilganda yetib borishni kamaytirish va chegaradagi urinishni ko'rinadigan qilish.
- Default deny va egress nazorati asosiy tamoyillar; taqiqlanganlar ro'yxati har doim orqada qoladi.
- Zero trust tarmoqdagi joylashuvga ishonchni rad etadi; segmentatsiya uning bir qatlami.
- Siyosatni joriy etishdan oldin mavjud trafik ustida audit qiling, soyadagi va ortiqcha qoidalarni alohida qidiring.
- Zonalararo firewall bir segment ichidagi trafikni ko'rmaydi: u yerda host darajasida nazorat kerak.
