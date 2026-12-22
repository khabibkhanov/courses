---
n: 75
slug: stix-taxii
title: "STIX 2.1 va TAXII 2.1: tahdid ma'lumotini almashish formati"
summary: "STIX 2.1 obyektlari, relationship, indicator pattern va bundle, versiyalash va bekor qilish; TAXII 2.1 collection, envelope va sahifalash; laboratoriyada bundle tekshiruvi, pattern moslashtirish va sinxronlash."
duration: 55
sources:
  - id: stix-21
    note: "SDO, SRO va SCO turlari, umumiy xususiyatlar, indicator, relationship, versioning va revoked (3.6), patterning (9-bo'lim), bundle (8-bo'lim), Appendix A ishonch shkalalari"
  - id: taxii-21
    note: "API Root va Collection, envelope (more, next, objects), sahifalash, added_after, limit va match filtrlari, media type, X-TAXII-Date-Added sarlavhalari"
quiz:
  - q: "STIX bundle'ning ichidagi ikki obyekt haqida nimani aytish mumkin?"
    options:
      - "Bir bundle'da kelgani uchun ular bir-biriga bog'langan, relationship alohida shart emas"
      - "Ular bundle'ning TLP belgisini meros oladi, shuning uchun markirovka bir xil bo'ladi"
      - "Ular bitta kampaniyaga tegishli, chunki yaratuvchi bundle'ni mavzu bo'yicha yig'adi"
      - "Ular orasidagi bog'lanish faqat relationship obyekti yoki ref xususiyati orqali ifodalanadi"
    answer: 3
    explain: "STIX bundle semantik ma'no bermaydi. Bog'lanish kerak bo'lsa relationship obyekti yoki ref xususiyati yoziladi."
  - q: "Mijoz bir xil id'li indicator'ni ikki marta oldi: `modified` 1-mart va 5-mart. Qaysi biri amaldagi holat?"
    options:
      - "`modified` qiymati eng yangi bo'lgan versiya, qaysi tartibda kelganidan qat'i nazar"
      - "Mijozga birinchi kelgan nusxa: keyingisi takror deb tashlanadi va baza o'zgarmay qoladi"
      - "Ikkalasi alohida indikator, chunki `modified` farqi yangi obyekt yaratilganini bildiradi"
      - "Eng oxirgi qabul qilingan nusxa: kelish tartibi har doim versiya tartibiga mos keladi"
    answer: 0
    explain: "Versiya id va modified juftligi bilan aniqlanadi; eng yangi modified joriy holat. Kelish tartibiga tayanib bo'lmaydi."
  - q: "`revoked: true` bo'lgan indicator nimani anglatadi?"
    options:
      - "Indikator vaqtincha to'xtatilgan: yaratuvchi keyingi versiyada `revoked: false` qiladi"
      - "Obyekt validatsiyadan o'tmagan, yaratuvchi formatni tuzatib, o'sha id bilan qayta yuboradi"
      - "Yaratuvchi uni endi yaroqsiz deydi va bu doimiy: obyekt aniqlash ro'yxatidan olinadi"
      - "`valid_until` o'tgan indikatorga server avtomatik qo'yadigan belgi, tarixda amal qiladi"
    answer: 2
    explain: "Revoke doimiy: keyingi versiyalar yaratilmaydi. Iste'mol qiluvchi tizim qoidasini olib tashlashni o'zi amalga oshirishi kerak, standart buni belgilamaydi."
  - q: "TAXII javobida `more: true` va `next` bor. Mijoz nima qilishi kerak?"
    options:
      - "Birinchi sahifani to'liq natija deb olib, qolganini keyingi kunlik sinxronlashga qoldirish"
      - "`next` ni asl so'rov parametrlari bilan qaytarib, `more` false bo'lguncha davom etish"
      - "`next` raqamini o'zi bittaga oshirib, filtrlarsiz javob bo'sh bo'lguncha so'rash"
      - "`added_after` ga hozirgi vaqtni qo'yib, so'rovni `next` siz boshidan takrorlash"
    answer: 1
    explain: "`next` mijoz uchun opaque qiymat: uni talqin qilmaydi. Sahifalash asl filtrlar bilan davom etadi, aks holda ma'lumot tushib qoladi."
  - q: "Laboratoriyada `FOLLOWEDBY ... WITHIN 5 SECONDS` pattern mos kelmadi, 600 sekundda mos keldi. Bu nimani ko'rsatadi?"
    options:
      - "Pattern sintaksisi xato: `FOLLOWEDBY` faqat `WITHIN` 600 va undan katta bo'lsa ishlaydi"
      - "Domen noto'g'ri yozilgan: 600 soniyalik moslik boshqa hostdagi tasodifiy yozuvdan kelgan"
      - "STIX patterning vaqtni hisobga olmaydi, natija farqi validator xatosidan kelib chiqqan"
      - "Tor vaqt oynasi haqiqiy ketma-ketlikni o'tkazib yuborishi mumkin, oynani dalilga qarab tanlash kerak"
    answer: 3
    explain: "WITHIN kuzatuvlar orasidagi vaqtni cheklaydi. Oynani ma'lumot kelishidagi kechikish va haqiqiy bosqichlar tezligiga qarab tanlang."
  - q: "Validator bundle'da xato topmadi. Qaysi xulosa ortiqcha?"
    options:
      - "Demak ichidagi ma'lumot to'g'ri, hozir ham dolzarb va aynan bizga tegishli"
      - "Majburiy xususiyatlar va ref'lar validator tekshiradigan doirada joyida ekan"
      - "Indicator pattern'i sintaktik jihatdan tahlil qilinib, o'qiladigan shaklda ekan"
      - "Obyekt identifikatorlari va vaqt maydonlari standartdagi shaklda yozilgan ekan"
    answer: 0
    explain: "Format tekshiruvi mazmunni tasdiqlamaydi. To'g'ri yozilgan STIX ham eski yoki noto'g'ri indikator tashishi mumkin."
task:
  title: "Amaldagi indikatorlar ro'yxati"
  lang: ts
  prompt: |
    `current(objects)` funksiyasini yozing: TAXII'dan bir necha marta kelgan obyektlardan amaldagi indikatorlarning nomlarini qaytaring. Har id uchun `modified` eng yangi versiya olinadi; o'sha versiya `revoked` bo'lsa chiqarilmaydi. Natija alifbo tartibida.
  starter: |
    type Obj = { id: string; name: string; modified: string; revoked?: boolean };

    // Natija: amaldagi indikatorlarning nomlari, alifbo tartibida
    function current(objects: Obj[]): string[] {
      // TODO: hozir har nusxani alohida indikator deb sanaydi
      return objects.map((o) => o.name).sort();
    }

    console.log(current([
      { id: "indicator--a", name: "C2 IP", modified: "2026-03-01T00:00:00Z" },
      { id: "indicator--a", name: "C2 IP v2", modified: "2026-03-05T00:00:00Z" },
      { id: "indicator--b", name: "phishing domeni", modified: "2026-03-02T00:00:00Z" },
    ]));
  solution: |
    type Obj = { id: string; name: string; modified: string; revoked?: boolean };

    function current(objects: Obj[]): string[] {
      const latest = new Map<string, Obj>();
      for (const o of objects) {
        const prev = latest.get(o.id);
        if (!prev || Date.parse(o.modified) > Date.parse(prev.modified)) latest.set(o.id, o);
      }
      return [...latest.values()].filter((o) => !o.revoked).map((o) => o.name).sort();
    }

    console.log(current([
      { id: "indicator--a", name: "C2 IP", modified: "2026-03-01T00:00:00Z" },
      { id: "indicator--a", name: "C2 IP v2", modified: "2026-03-05T00:00:00Z" },
      { id: "indicator--b", name: "phishing domeni", modified: "2026-03-02T00:00:00Z" },
    ]));
  solutionNotes: |
    - Avval har id bo'yicha eng yangi `modified` tanlanadi, keyin `revoked` tekshiriladi. Teskari tartibda eski versiya bekor qilingan obyektni tiklab yuboradi.
    - Kelish tartibiga tayanmang: sinxronlashda eski nusxa keyin kelishi mumkin.
    - Vaqtni satr sifatida emas, `Date.parse` bilan solishtiring: kasr soniyali va butun soniyali yozuvlar satrda noto'g'ri tartiblanadi.
    - Bir xil id va modified, lekin mazmuni boshqa bo'lsa, spetsifikatsiya xulqni belgilamaydi: buni log qiling.
  checklist:
    - "Versiya id va modified bo'yicha tanlanadi"
    - "Revoked obyekt aktiv ro'yxatga tushmaydi"
    - "Kelish tartibi natijaga ta'sir qilmaydi"
    - "Sinxronlash belgisi (added_after) saqlanadi"
---

## Muammo

Hamkor CERT Avtopark MChJ'ga indikatorlarni har kuni CSV faylda yuboradi: `ip,domain,hash`. Bir kuni ustun tartibi o'zgardi va skript domenlarni IP maydoniga yozdi. Boshqa kuni hamkor noto'g'ri yuborgan manzilni "o'chiring" deb xat yozdi, lekin qaysi fayldagi qaysi qator ekanini hech kim topa olmadi. CSV qiymatni tashiydi, uning kimdan, qachon, nima bilan bog'liqligi va bekor qilinganini tashimaydi. Almashish uchun umumiy til va transport kerak.

## Asosiy g'oya

**STIX** (Structured Threat Information Expression) tahdid ma'lumotining OASIS standarti, JSON'da yoziladi. **TAXII** (Trusted Automated Exchange of Intelligence Information) shu ma'lumotni HTTPS orqali almashish protokoli. STIX mazmun, TAXII yetkazish; ularni alohida ishlatish mumkin.

STIX 2.1 obyektlari uch oilaga bo'linadi:

- **SDO** (STIX Domain Object): Attack Pattern, Campaign, Indicator, Malware, Tool, Threat Actor, Intrusion Set, Infrastructure, Observed Data, Report, Vulnerability, Identity, Course of Action va boshqalar;
- **SRO** (STIX Relationship Object): `relationship` va `sighting`;
- **SCO** (STIX Cyber-observable Object): fayl, IP, domen, process kabi kuzatiladigan narsalar.

```mermaid
flowchart LR
  I["indicator"] -- "indicates" --> M["malware"]
  I -- "indicates" --> C["campaign"]
  C -- "attributed-to" --> T["intrusion-set yoki threat-actor"]
  M -- "bog'lanish" --> A["attack-pattern"]
```

SDO va SRO uchun majburiy umumiy xususiyatlar: `type`, `spec_version` (`2.1`), `id` (`indicator--UUID` shaklida), `created`, `modified` (SCO'da `created` va `modified` yo'q). Ixtiyoriylar: `created_by_ref`, `revoked`, `labels`, `confidence`, `lang`, `external_references`, `object_marking_refs`. Indicator uchun qo'shimcha majburiy: `pattern`, `pattern_type`, `valid_from`; `valid_until`, `name`, `indicator_types`, `kill_chain_phases` ixtiyoriy. `valid_until` yozilmasa, spetsifikatsiya bo'yicha indikator yaroqliligiga yuqori vaqt chegarasi qo'yilmagan; bu "abadiy to'g'ri" degani emas, muddatni iste'molchi o'zi boshqaradi (74-dars).

**Relationship** obyekti `relationship_type`, `source_ref`, `target_ref` bilan bog'lanishni ifodalaydi. Indicator uchun `indicates` munosabati belgilangan: indikator attack-pattern, campaign, infrastructure, intrusion-set, malware, threat-actor yoki tool dalilini aniqlay oladi. Dalil bilvosita ham bo'lishi mumkin. Ro'yxatdan tashqari `related-to` yoki o'z nomingizni ishlatish mumkin, lekin boshqa tomon uni tushunmasligi mumkin.

**Bundle** obyektlarni bir joyga yig'adigan konteyner. Spetsifikatsiya alohida ta'kidlaydi: bir bundle'da bo'lish obyektlar bog'liqligini bildirmaydi va bundle vaqtinchalik. U STIX Object emas, shuning uchun `spec_version` yoki `created` yo'q.

## Chuqurroq: pattern, versiya va transport

### Indicator pattern

`pattern_type` `stix` bo'lsa, pattern STIX Patterning tilida (boshqa turlar ham mumkin, masalan Snort yoki YARA; 41-darsda YARA ko'rilgan). Kvadrat qavs bitta kuzatuv:

```text
[ipv4-addr:value = '203.0.113.45']
[domain-name:value = 'avtopark-hujjat.test'] OR [url:value LIKE '%/varaqa']
([domain-name:value = 'x.test'] FOLLOWEDBY [process:command_line LIKE '%Encoded%']) WITHIN 600 SECONDS
```

Ichki solishtirishlar `AND`, `OR`, `NOT` bilan birlashadi, kuzatuvlar orasida `AND`, `OR`, `FOLLOWEDBY` (vaqt tartibi) va `WITHIN x SECONDS` (vaqt oynasi). `WITHIN` oynadagi eng kech va eng erta kuzatuv farqini cheklaydi. Bitta pattern atom indikatorni ham, qisqa xulq zanjirini ham ifodalaydi, lekin u detection engine emas: uni qaysi tizim bajarishini va qaysi operatorlarni qo'llashini tekshirish kerak.

### Versiyalash va bekor qilish

Obyektning versiyasi `id` va `modified` juftligi bilan aniqlanadi; birinchi versiyada `created` va `modified` teng. Eng yangi `modified` joriy holat. Faqat obyekt yaratuvchisi yangi versiya chiqarishi mumkin. `revoked: true` obyekt yaratuvchi tomonidan endi yaroqli hisoblanmasligini bildiradi; bekor qilish doimiy va keyingi versiyalar yaratilmaydi. Muhim nuqta: spetsifikatsiya bekor qilingan ma'lumotni qanday qayta ishlashni belgilamaydi. Qoidani SIEM'dan olib tashlash sizning pipeline'ingiz vazifasi.

### TAXII 2.1

Server bir yoki bir nechta **API Root** beradi, har birida **Collection** lar (obyektlar guruhi) va ularga o'qish yoki yozish huquqi. Obyektlar `/{api-root}/collections/{id}/objects/` endpointidan olinadi. So'rov va javob media type'i `application/taxii+json;version=2.1`. Javob **envelope**: `objects` (bo'lmasligi mumkin), `more` (yo'q bo'lsa false) va `next`.

Sahifalash qoidalari: natijalar collection'ga qo'shilgan vaqt bo'yicha o'sish tartibida; server o'z chegarasi yoki `limit` bo'yicha qisqartirishi mumkin; yana bo'lsa `more` true bo'ladi va mijoz `next` ni asl so'rov parametrlari bilan birga qaytaradi. `next` mijoz uchun opaque qiymat. Filtrlar: `added_after`, `limit`, `next`, `match[id]`, `match[type]`, `match[version]`, `match[spec_version]`. `X-TAXII-Date-Added-Last` sarlavhasi keyingi sinxronlashni qayerdan boshlashni ko'rsatadi.

Ikki vaqtni adashtirmang: `added_after` obyekt serverga qo'shilgan vaqt bo'yicha ishlaydi, `modified` esa yaratuvchining versiya vaqti. `match[version]` berilmasa, server har obyektning faqat eng yangi versiyasini qaytaradi; eski versiyalar kerak bo'lsa `match[version]=all` so'raladi. Bir obyekt bir necha manbadan yoki fayldan kelganda eski versiya baribir uchraydi, shuning uchun mijoz versiyani o'zi ham tekshiradi.

```bash
curl -s -H "Accept: application/taxii+json;version=2.1" \
  --netrc-file ~/.config/taxii.netrc \
  "https://taxii.example.test/api1/collections/$COLL/objects/?added_after=2026-03-01T00:00:00Z&limit=100"
```

Bu himoyachi tomonidagi iste'mol so'rovi (manzil o'ylab topilgan). Parolni buyruq satrida yozmang, himoyalangan fayldan oling.

### Xavfsiz iste'mol

Kelgan STIX tashqi kirish: uni boshqa kirish kabi tekshiring. Hajm chegarasi, sxema tekshiruvi, pattern'ni bajarishdan oldin ruxsat etilgan operatorlar ro'yxati va o'z allowlist'ingiz bilan solishtirish kerak. Uzun yoki qimmat pattern qidiruvni sekinlashtirishi mumkin. Spetsifikatsiya TLP belgisi uchun `marking-definition` obyektlarini beradi, lekin 2.1 dagi ular TLP 1.0 nomlarida (`white`, `green`, `amber`, `red`); TLP 2.0 belgilari bilan moslashtirishni kelishib oling (76-dars).

### Boshqa obyektlar qachon kerak

Indicator "nimani qidirish" ni aytadi. Qolgan obyektlar "nega" ni tashiydi:

| Obyekt | Qachon ishlatiladi |
|---|---|
| `observed-data` | nima ko'rilganini baho qo'shmasdan yozish |
| `sighting` | boshqa tomon indikator yoki obyektni o'z muhitida ko'rganini bildirish |
| `report` | bir nechta obyektni hisobot sifatida yig'ish (`object_refs`) |
| `course-of-action` | aniqlash yoki to'xtatish chorasi |
| `identity` | manba yoki jabrlanuvchi sektori |

Spetsifikatsiya Observed Data haqida alohida aytadi: u razvedka xulosasi emas, kontekstsiz xom ma'lumot. "Shu IP'ga ulanish bo'ldi" observed data, "bu IP phishing kampaniyasining C2'i" esa indicator va relationship orqali ifodalanadi. Ikkisini aralashtirsangiz, iste'molchi har ko'rilgan narsani zararli deb bloklaydi.

`sighting` sharing'ni ikki tomonlama qiladi: hamkorga "sizning indikatoringizni biz ham ko'rdik" deb javob qaytarasiz. Javobga o'z tarmog'ingiz tafsilotlarini qo'shmang. Kerak bo'lsa faqat vaqt oralig'i va soni yetadi.

### Kelgan obyektni qabul qilish tartibi

Iste'mol pipeline'i bir necha bosqichdan iborat, har birida rad sababi log qilinadi:

1. transport: TLS sertifikati va autentifikatsiya, hajm chegarasi;
2. format: JSON, majburiy xususiyatlar, `id` va vaqt shakli;
3. semantika: ref'lar mavjudmi, pattern ruxsat etilgan operatorlardan iboratmi;
4. siyosat: allowlist, TLP, manba bahosi (76-dars);
5. joylashtirish: aktiv ro'yxatga qo'shish, muddat va egasini yozish;
6. o'chirish: `revoked` yoki `valid_until` o'tganda ro'yxatdan chiqarish.

Oltinchi bosqichni sinab ko'ring: bekor qilingan indikator SIEM qoidasidan haqiqatan ketadimi. Ko'p integratsiya faqat qo'shishni yozadi, shuning uchun ro'yxat faqat o'sadi va false positive ko'payadi. Sinov oddiy: test collection'ida indikator yuboring, keyin `revoked: true` versiyasini yuboring va qoidani tekshiring.

## Misol: bundle, pattern va sinxronlash

> **Ta'lim maqsadida.** Phishing kampaniyasi indikatorlari va `-EncodedCommand` izi bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-6 (Zarar keltiruvchi dasturlar) moddalari doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

`soc.intel.stix` standartning kichik qismini modellaydi: obyekt yasash, majburiy xususiyatlar, id va vaqt shakli, ref va pattern tekshiruvi. To'liq JSON sxema emas, UUID esa hash'dan olinadi (haqiqiy tizim tasodifiy qiymat ishlatadi). Avval to'g'ri bundle, keyin ikki xato.

```soc run
const I = soc.intel, S = I.stix;
const ind = S.indicator("Ish haqi phishing kampaniyasi: infratuzilma", S.toPattern([I.ioc("203.0.113.45"), I.ioc("avtopark-hujjat.test")]), "2026-03-03T00:00:00Z", { valid_until: "2026-04-03T00:00:00Z", confidence: 70 });
const mal = S.sdo("malware", { name: "o'quv-namuna", is_family: false });
const rel = S.relationship(ind, "indicates", mal);
const b = S.bundle([ind, mal, rel]);
console.log(ind.pattern);
console.log("obyektlar:", b.objects.map((o) => o.type).join(", "));
console.log("toza bundle xatolari:", S.validate(b).length);
const broken = { type: "indicator", id: "indicator--1", spec_version: "2.1", created: "kecha", modified: "2026-03-03T00:00:00Z", pattern: "[x", pattern_type: "stix" };
for (const e of S.validate(broken)) console.log("-", e.replace(/ \(belgi.*/, ""));
for (const e of S.validate(S.bundle([rel]))) console.log("-", e.replace(/(--[0-9a-f]{8})[0-9a-f-]+/g, "$1"));
```

```text
[ipv4-addr:value = '203.0.113.45'] OR [domain-name:value = 'avtopark-hujjat.test']
obyektlar: indicator, malware, relationship
toza bundle xatolari: 0
- indicator--1: majburiy xususiyat yo'q: valid_from
- indicator--1: id 'indicator--UUID' bo'lishi kerak
- indicator--1: created UTC vaqt bo'lishi kerak (YYYY-MM-DDTHH:MM:SSZ)
- indicator--1: soc.intel.pattern: obyekt yo'li kutilgan (masalan ipv4-addr:value)
- relationship--3091710b: source_ref bundle ichida yo'q: indicator--68f8349a
- relationship--3091710b: target_ref bundle ichida yo'q: malware--e691dade
```

Birinchi buzilgan obyektda to'rt xato: `valid_from` yo'q, id UUID emas, `created` vaqt emas, pattern yopilmagan. Ikkinchisi muhimroq: relationship obyektining o'zi to'g'ri, lekin u ko'rsatayotgan indicator va malware bundle ichida yo'q. Real iste'molda ular oldingi sinxronlashdan bazada bo'lishi mumkin, shuning uchun "bundle ichida yo'q" holati rad etish emas, qidirish sababi.

Endi pattern'ni log kuzatuvlariga qo'llaymiz. `observe` har hodisani STIX kuzatuviga aylantiradi.

```soc run
const S = soc.intel.stix;
const d = soc.day({ scenarios: ["phishing-endpoint"] });
const obs = d.events.map((e) => S.observe(e));
const atom = "[domain-name:value = 'avtopark-hujjat.test']";
const seq = "([domain-name:value = 'avtopark-hujjat.test'] FOLLOWEDBY [process:command_line LIKE '%EncodedCommand%']) WITHIN 600 SECONDS";
console.log("atom:", S.matchPattern(atom, obs).length > 0);
console.log("ketma-ketlik 600 s:", S.matchPattern(seq, obs).length > 0);
console.log("ketma-ketlik 5 s:", S.matchPattern(seq.replace("600", "5"), obs).length > 0);
console.log("boshqa domen:", S.matchPattern(seq.replace("avtopark-hujjat.test", "boshqa.test"), obs).length > 0);
```

```text
atom: true
ketma-ketlik 600 s: true
ketma-ketlik 5 s: false
boshqa domen: false
```

Atom pattern mos keldi. Ketma-ketlik (domen so'rovi, keyin kodlangan PowerShell) 600 soniya ichida mos keladi, 5 soniyada esa yo'q: bizning ssenariyda bosqichlar orasida bir daqiqadan ko'p vaqt bor. Boshqa domen bilan hech narsa topilmadi. Real tizimda log kechikishi va soat og'ishi (10-dars) oynaga ham ta'sir qiladi, shuning uchun oynani o'lchov bilan tanlang.

TAXII'ni tarmoqsiz model bilan ko'ramiz: server bir sahifada ikki obyekt beradi.

```soc run
const I = soc.intel, S = I.stix;
const entries = [1, 2, 3, 4, 5].map((i) => ({ added: "2026-03-0" + i + "T00:00:00Z", object: S.sdo("tool", { name: "vosita-" + i }) }));
const server = I.taxii(entries, 2);
const first = server.get({});
console.log("1-sahifa:", first.envelope.objects.length, "more:", first.envelope.more, "next:", first.envelope.next);
console.log("Date-Added-Last:", first.headers["X-TAXII-Date-Added-Last"]);
const all = I.taxiiAll(server);
console.log("hammasi:", all.objects.length, "so'rov:", all.requests);
const inc = I.taxiiAll(server, { added_after: all.addedLast });
console.log("keyingi sinxronlash:", inc.objects.length);
const later = I.taxiiAll(server, { added_after: "2026-03-03T00:00:00Z" });
console.log("03-mart belgisidan keyin:", later.objects.map((o) => o.name).join(", "));
```

```text
1-sahifa: 2 more: true next: 2
Date-Added-Last: 2026-03-02T00:00:00Z
hammasi: 5 so'rov: 3
keyingi sinxronlash: 0
03-mart belgisidan keyin: vosita-4, vosita-5
```

Uch so'rov bilan beshta obyekt olindi. Keyingi sinxronlash `added_after` sifatida oxirgi qo'shilgan vaqtni berdi va yangi narsa yo'q. Uchinchi mart belgisidan keyin faqat ikki obyekt keldi. Modelda `next` oddiy raqam, haqiqiy serverda unga tayanmang. Model faqat objects sahifalash va `type` filtrini qo'llaydi.

### Mashq: versiya va bekor qilish

```soc run
type Obj = { id: string; name: string; modified: string; revoked?: boolean };

// Natija: amaldagi indikatorlarning nomlari, alifbo tartibida
function current(objects: Obj[]): string[] {
  // TODO: hozir har nusxani alohida indikator deb sanaydi
  return objects.map((o) => o.name).sort();
}

console.log(current([
  { id: "indicator--a", name: "C2 IP", modified: "2026-03-01T00:00:00Z" },
  { id: "indicator--a", name: "C2 IP v2", modified: "2026-03-05T00:00:00Z" },
  { id: "indicator--b", name: "phishing domeni", modified: "2026-03-02T00:00:00Z" },
]));
```

```soc test
const o = (id: string, name: string, day: number, revoked?: boolean): any => ({ id, name, modified: `2026-03-0${day}T00:00:00Z`, revoked });
check("yangi versiya eskisining o'rnini oladi", () => current([o("a", "eski", 1), o("a", "yangi", 5)]).join() === "yangi");
check("kelish tartibi ahamiyatsiz", () => current([o("a", "yangi", 5), o("a", "eski", 1)]).join() === "yangi");
check("bekor qilingan obyekt chiqmaydi", () => current([o("a", "x", 1), o("a", "x", 2, true), o("b", "y", 1)]).join() === "y");
check("eski versiyani qayta olish bekor qilishni tiklamaydi", () => current([o("a", "x", 3, true), o("a", "x", 1)]).length === 0);
check("turli id alohida qoladi", () => current([o("b", "ikki", 1), o("a", "bir", 1)]).join() === "bir,ikki");
```

Starter bir indikatorning ikki versiyasini ikki qator deb qaytaradi va bekor qilinganni ham aktiv ro'yxatda qoldiradi.

### Natijani o'qish

Validator, pattern va sinxronlash uch xil kafolat beradi. Validator shakl to'g'riligini aytadi, ma'no to'g'riligini emas. Pattern moslashi kuzatuvlar orasida yozilgan shart bajarilganini aytadi, hujum bo'lganini emas: benign administrator skripti ham `-EncodedCommand` ishlatishi mumkin, shuning uchun moslik tergov boshlanishi. Sinxronlash natijasi "yangi obyekt yo'q" bo'lsa, bu server o'sha belgidan keyin hech narsa qo'shmaganini bildiradi, manba ishlayotganini emas. Feed bir haftada bironta obyekt bermasa, buni 30-darsdagi jim qolgan manba kabi kuzating: oxirgi muvaffaqiyatli so'rov vaqti va oxirgi yangi obyekt vaqtini alohida o'lchang.

Yana bir real farq: bizning modelda pattern bitta kuzatuv to'plamiga qo'llanadi va bitta kuzatuv ichidagi solishtirishlar bir obyekt nusxasiga bog'lanmaydi. To'liq STIX patterning'da shu bog'lanish qoidalari bor, `MATCHES`, `ISSUBSET`, `REPEATS` va `START/STOP` kabi operatorlar ham mavjud. O'z vositangiz qaysilarini qo'llashini hujjatidan tekshiring, qo'llanmaydigan pattern'ni jim tashlab yubormang, balki rad sababi bilan yozing.

## Qachon qo'llamaslik kerak

**Ikki kishilik almashinuvga STIX/TAXII server qurmang.** Oyda bir marta beshta qiymat bo'lsa, kontekstli xat yoki tekshirilgan jadval arzonroq. Format foydasi ko'p manba va avtomatlashtirishda ko'rinadi.

**Standart to'g'riligini mazmun to'g'riligi deb o'ylamang.** Validator xatosiz o'tgan obyekt ham eski IP tashishi mumkin.

**Kelgan pattern'ni ko'r-ko'rona qoidaga aylantirmang.** Avval tarixiy ma'lumotda sinang (35-dars) va FP narxini o'lchang.

**Ichki ma'lumotni tozalamasdan chiqarmang.** STIX'ning `description` va observed data maydonlarida foydalanuvchi nomi, ichki host va fayl yo'li ketib qolishi oson. Yuborishdan oldin maydonlarni ro'yxat bo'yicha tekshiring.

**Bundle'ni ma'lumotlar bazasi yozuvi deb saqlamang.** U vaqtinchalik konteyner, obyektlarni id va versiya bo'yicha saqlang.

## Amalda nima qilish kerak

- kelgan obyektlarni id va modified bo'yicha saqlang, revoked'ni aktiv qoidalardan avtomatik olib tashlang;
- collection bo'yicha oxirgi `X-TAXII-Date-Added-Last` qiymatini saqlang va xato bo'lsa shu nuqtadan qaytadan boshlang;
- `more` true bo'lsa sahifalashni tugating; yarim sinxronlashni muvaffaqiyat deb hisoblamang va alert bering;
- har manba uchun qabul qilinadigan obyekt turlari, pattern operatorlari va hajm chegarasini yozing;
- TAXII kalitlarini maxfiy xotirada saqlang, faqat o'qish huquqini bering;
- kunlik o'lchov: kelgan, qabul qilingan, rad etilgan va bekor qilingan obyektlar soni.

## Xulosa

- STIX mazmun formati, TAXII uni HTTPS orqali yetkazish protokoli.
- Obyekt id va modified bo'yicha versiyalanadi; revoked doimiy, ammo uni qo'llash sizning ishingiz.
- Bundle bog'lanish emas; bog'lanish relationship va ref orqali.
- Pattern atom qiymat va qisqa vaqt ketma-ketligini ifodalaydi; vaqt oynasi natijani o'zgartiradi.
- TAXII mijozi `more` va `next` bo'yicha oxirigacha sahifalaydi va sinxronlash nuqtasini saqlaydi.
- Keyingi dars kelgan ma'lumotga qancha ishonish va uni kimga berish mumkinligini ko'rsatadi.
