---
n: 78
slug: hunting-metodologiyasi
title: "Threat hunting metodologiyasi: gipoteza, doira va natija"
summary: "Alert kutmasdan qidirish: PEAK'ning uch ov turi va uch bosqichi, ABLE bilan gipoteza, doira va rad etish sharti, Sqrrl yetuklik modeli va MITRE'ning TTP asosidagi usuli. Laboratoriyada Linux persistence gipotezasi rejadan yakungacha yuritiladi va \"topilmadi\" bilan \"ko'rib bo'lmadi\" farqi host qamrovi orqali ajratiladi."
duration: 50
sources:
  - id: peak-framework
    note: "PEAK: Prepare, Execute, Act bosqichlari; gipoteza, baseline va model asosidagi ov turlari; ABLE va hunt hujjatlashtirish (Splunk'ning PEAK maqolalari)"
  - id: sqrrl-hunting
    note: "Hunting ta'rifi, HM0-HM4 yetuklik darajalari va to'rt qadamli hunting loop"
  - id: mitre-ttp-hunting
    note: "TTP asosidagi ov: zararli faoliyatni tavsiflash, doirani toraytirish, yig'ish bo'shliqlarini aniqlash, analytic yozish va sinash, ov, hisobot"
quiz:
  - q: "Qaysi gipoteza tekshirishga yaroqli?"
    options:
      - "Tarmog'imizda hozir hujumchi bor va u allaqachon serverlarga kirib olgan bo'lishi mumkin"
      - "Linux serverlarimiz xavfsiz emas, shuning uchun ularning barcha loglarini varaqlash kerak"
      - "Uch kunda Linux serverda yangi cron yoki SSH kalit yozilgan; auditd ko'rsatadi yoki rad etadi"
      - "Antivirus barcha zararli dasturni ushlagani uchun serverlarda persistence bo'lishi mumkin emas"
    answer: 2
    explain: "Yaroqli gipoteza xatti-harakat, joy, vaqt va dalil manbasini aytadi, shuning uchun uni rad etish mumkin. Qolganlari yo umumiy, yo o'lchab bo'lmaydi."
  - q: "Ov oxirida hech narsa topilmadi, lekin doiradagi olti serverdan uchtasi auditd yozuvini yubormagan. Hisobotga nima yoziladi?"
    options:
      - "Ko'ringan uchtasida rad etildi, qolgan uchtasida xulosa yo'q: bo'shliq alohida vazifa"
      - "Gipoteza oltalasida rad etildi, chunki ko'rilgan uch server qolganlari uchun ham namuna"
      - "Ov muvaffaqiyatsiz: topilma ham, to'liq ma'lumot ham bo'lmagani uchun hisobot yozilmaydi"
      - "Yozuv yubormagan uch server buzib kirilgan, chunki auditd jimligi log o'chirilganini bildiradi"
    answer: 0
    explain: "Yo'qlik dalili faqat ko'ra olgan joyda ishlaydi. Qolgan hostlar haqida \"yo'q\" deyish asossiz, \"bor\" deyish ham asossiz."
  - q: "PEAK'ning baseline (EDA) turi gipoteza asosidagi ovdan nima bilan farq qiladi?"
    options:
      - "Tashqaridan olingan IOC ro'yxatini tarixiy loglardan qidiradi"
      - "Avval normal holat o'lchanadi, keyin undan chetlanishlar tekshiriladi"
      - "O'qitilgan algoritm ovga yo'llanmalarni o'zi topib beradi"
      - "Incident tasdiqlangach, buzilgan hostni normal holatga qaytaradi"
    answer: 1
    explain: "Baseline ovida oldindan aniq xatti-harakat taxmini shart emas: ma'lumot manbasining odatiy taqsimoti o'rganiladi va g'ayrioddiy qiymatlar tekshiriladi."
  - q: "Ov davomida tahlilchi doiradan tashqaridagi boshqa shubhali narsani ko'rdi (masalan, eski servis akkauntidagi g'alati kirish). Nima qiladi?"
    options:
      - "Gipotezani shu tomonga o'zgartirib davom etadi, chunki yangi iz har doim eskisidan muhim"
      - "Doiradan tashqarida bo'lgani uchun uni yozmaydi va e'tiborini joriy gipotezada saqlaydi"
      - "Joriy ovni darhol to'xtatib, o'sha akkaunt bo'yicha yangi gipoteza bilan yangi ov boshlaydi"
      - "Dalil kuchli bo'lsa eskalatsiya qiladi, aks holda navbatga yozib, joriy doirada qoladi"
    answer: 3
    explain: "Faol hodisa alomati kutmaydi. Qolgan g'oyalar backlog'ga: doira yo'qolsa, ov tugamaydi va natijani solishtirib bo'lmaydi."
  - q: "Sqrrl modelida HM1 darajasidagi tashkilot nima qiladi?"
    options:
      - "Faqat avtomatik alertlarga tayanadi va ov qilmaydi"
      - "Ma'lumot yig'adi va unda ma'lum indikatorlarni qidiradi"
      - "Boshqalar yozgan tahlil protseduralarini muntazam qo'llaydi"
      - "O'z protseduralarini yaratib, ularni detection'ga aylantiradi"
    answer: 1
    explain: "HM0 - deyarli yig'ish yo'q, HM1 - yig'ilgan ma'lumotda indikator qidirish, HM2 - boshqalar yozgan protseduralar, HM3 - o'z protseduralari, HM4 - muvaffaqiyatli ovlarni avtomatlashtirish."
  - q: "auditd yozuvi kelib turgan serverda `key=persist` yozuvi yo'q. Bu nimani isbotlaydi?"
    options:
      - "Persistence yo'qligini: auditd yozayotgan serverda har qanday yangi fayl persist kalitini oladi"
      - "Server buzib kirilmaganini, chunki persistence qoldirmagan hujumchi hostda ishlay olmaydi"
      - "Kuzatilgan yo'llarda yozuv ko'rinmaganini; qoida yuklanganini alohida tekshirish kerak"
      - "Hech narsani, chunki root yozuvlarni o'chira olgani uchun auditd'dan xulosa chiqarilmaydi"
    answer: 2
    explain: "Dalil qoidalar qamragan yo'l va syscall'lar bilan chegaralangan. Qoidalar yuklanmagan yoki joy kuzatilmagan bo'lsa, jimlik tasodifiy bo'ladi."
task:
  title: "Ov natijasi: rad etildimi yoki ko'rib bo'lmadimi"
  prompt: |
    `verdict(hits, events, hosts)` funksiyasini yozing.

    - `hits` - gipotezaga mos yozuvlar ro'yxati;
    - `events` - ov doirasida yig'ilgan hodisalar (har birida `host` va `source`);
    - `hosts` - ov qamrashi kerak bo'lgan hostlar.

    Natija `{ outcome, blind }`: `blind` - `auditd` yozuvi umuman bo'lmagan hostlar (alifbo tartibida). `outcome`: topilma bor bo'lsa `"tasdiqlandi"`; topilma yo'q va `blind` bo'sh bo'lmasa `"aniqlab bo'lmadi"`; aks holda `"rad etildi"`.
  lang: ts
  starter: |
    type Ev = { host?: string; source: string };

    function verdict(hits: unknown[], events: Ev[], hosts: string[]): { outcome: string; blind: string[] } {
      // TODO: qaysi hostdan auditd yozuvi kelmaganini hisobga oling
      return { outcome: hits.length > 0 ? "tasdiqlandi" : "rad etildi", blind: [] };
    }

    const d = soc.day({ date: "2026-03-02", days: 3, seed: 7 });
    console.log(verdict([], d.of("auditd"), ["app01", "db01", "api"]));
  solution: |
    type Ev = { host?: string; source: string };

    function verdict(hits: unknown[], events: Ev[], hosts: string[]): { outcome: string; blind: string[] } {
      const seen = new Set(events.filter((e) => e.source === "auditd").map((e) => e.host));
      const blind = hosts.filter((h) => !seen.has(h)).sort();
      const outcome = hits.length > 0 ? "tasdiqlandi" : blind.length > 0 ? "aniqlab bo'lmadi" : "rad etildi";
      return { outcome, blind };
    }

    const d = soc.day({ date: "2026-03-02", days: 3, seed: 7 });
    console.log(verdict([], d.of("auditd"), ["app01", "db01", "api"]));
  solutionNotes: |
    - "Ko'rindi" to'plami faqat `auditd` yozuvlaridan tuziladi: boshqa manba shu savolga javob bermaydi.
    - Topilma bo'lsa natija "tasdiqlandi", lekin `blind` saqlanadi: tarqalish shu hostlarda ham bo'lishi mumkin.
    - Yozuvning kelishi qoidalar to'g'ri yuklanganini isbotlamaydi; bu modelning soddalashtirishi, amalda hostda qoidalarni tekshirasiz.
  checklist:
    - "blind faqat auditd yozuvlari bo'yicha hisoblanadi"
    - "blind alifbo tartibida"
    - "topilma bo'lsa tasdiqlandi"
    - "topilma yo'q va blind bor bo'lsa rad etilmaydi"
---

## Muammo

Avtopark MChJ'da SOC navbati toza: 40 kundan beri jiddiy alert yo'q. Rahbar xursand, tahlilchi D. Rahimov esa xavotirda. Alert faqat kimdir oldindan qoida yozgan xatti-harakat uchun chiqadi. Qoidasi yo'q hujum navbatda ko'rinmaydi, va "tinch" holat ikki narsadan biri bo'lishi mumkin: hujum yo'q yoki uni ko'radigan narsa yo'q.

Ikkinchi xato teskari tomonda. Yosh tahlilchiga "borib loglardan g'alati narsa qidir" deyiladi. U uch kun davomida proxy va autentifikatsiya loglarini varaqlaydi, bir nechta g'alati domen topadi, hech birini oxirigacha tekshirmaydi va "hammasi normal ko'rinadi" deb yozadi. Qayerni qaragani, nimani qaramagani va nima topganda ham xulosa o'zgarishi mumkinligi noma'lum. Keyingi oy boshqa odam xuddi shu ishni noldan boshlaydi.

Threat hunting shu ikki holat orasidagi tartibli ish: aniq savol, aniq doira, aniq natija va yozib qo'yilgan xulosa.

## Asosiy g'oya

### Hunting nima

Sqrrl'ning hunting haqidagi hujjati uni mavjud himoya vositalaridan o'tib ketgan tahdidlarni topish va ajratib olish uchun tarmoqlarni faol va takrorlanuvchi tarzda qidirish deb ta'riflaydi. Uch so'z muhim: **faol** (signal kutilmaydi), **takrorlanuvchi** (bir marta emas, sikl bilan) va **o'tib ketgan** (alert bergan narsani qayta qidirish ov emas, triage).

| Ish | Boshlanishi | Savol |
|---|---|---|
| Alert triage | Qoida signal berdi | Bu signal haqiqiymi (84-dars) |
| Incident response | Tasdiqlangan holat | Ko'lami qancha va qanday to'xtatamiz (82-dars) |
| Threat hunting | Gipoteza yoki ma'lumot | Qoidalarimiz ko'rmagan narsa bormi |

Ov natijasida incident topilsa, u IR jarayoniga o'tadi. Ov jarayonini IR'ga aylantirib yubormaslik kerak: ov hisoboti va hodisa timeline'i boshqa hujjatlar.

### PEAK: uch tur va uch bosqich

Splunk'ning SURGe jamoasi e'lon qilgan PEAK (Prepare, Execute, and Act with Knowledge) freymvorki ovni uch turga ajratadi:

- **Gipoteza asosidagi ov**: tahdid haqida taxmin qilinadi va ma'lumot bilan tasdiqlanadi yoki rad etiladi. Bu dars shu tur haqida.
- **Baseline ovi** (exploratory data analysis): avval normal holat o'lchanadi, keyin chetlanishlar tekshiriladi (79-dars).
- **Model yordamidagi ov** (model-assisted, M-ATH): ma'lum yaxshi yoki yomon xulqni o'rgangan algoritmlar ov uchun yo'llanma topadi.

Har uchala tur uch bosqichdan o'tadi. **Prepare**: mavzu tanlash, o'rganish, gipoteza, doira va reja. **Execute**: ma'lumot yig'ish, tozalash va normallashtirish, tahlil, gipotezani aniqlashtirish va jiddiy topilmani eskalatsiya qilish. **Act**: ovni saqlash, topilmalarni hujjatlash, detection yaratish, mavzuni navbatga qaytarish va natijani xabar qilish. **Knowledge** esa har bosqichga kiradi: tashkilot bilimi, threat intelligence, tajriba va joriy ovdagi topilmalar.

```mermaid
flowchart LR
  P["Prepare: mavzu, gipoteza, doira"] --> E["Execute: yig'ish, tahlil, aniqlashtirish"]
  E --> A["Act: hujjat, detection, bo'shliq, xabar"]
  A -->|"yangi savollar"| P
  K["Knowledge: aktivlar, TI, tajriba"] --> P
  K --> E
```

### ABLE bilan gipoteza

PEAK'ning gipoteza asosidagi ov bo'yicha maqolasi gipotezani **ABLE** bilan yozishni taklif qiladi:

| Harf | Savol | Avtopark misoli |
|---|---|---|
| Actor | Kim (ixtiyoriy) | aniq guruhga bog'lanmaydi |
| Behavior | Qaysi xatti-harakat | cron, systemd unit yoki SSH kalit yozish |
| Location | Qayerda | Linux serverlar |
| Evidence | Qaysi ma'lumot va u qanday ko'rinadi | `auditd` yozuvida kuzatilgan yo'lga yozish |

Ko'p ov bitta aniq guruhga bog'lanmaydi, shuning uchun Actor ixtiyoriy. Xatti-harakatni bir yoki ikkitagacha toraytirish kerak: "persistence va lateral movement va exfiltration" bitta ov emas.

Yaxshi gipotezaning yana ikki xossasi bor. U **rad etiladigan**: qanday natija "noto'g'ri edim" degani oldindan yozilgan. Va u **doiraga ega**: qaysi tizimlar, qaysi ma'lumot, qaysi vaqt oralig'i, hamda ovga necha kun beriladi. Doirasiz ov tugamaydi.

## Chuqurroq: MITRE usuli va yetuklik

### TTP asosidagi ov

MITRE'ning "TTP-Based Hunting" hisoboti (2019) hujumchining vosita nomi yoki hash'iga emas, xulqiga tayanadi: bu darajada vosita o'zgarsa ham iz o'zgarmasligi mumkin (IOC va Pyramid of Pain 74-darsda). Usulning tartibi:

1. Zararli faoliyatni tavsiflash: umumiy xulq, undan aniqlash gipotezasi va kerakli ma'lumot. Ustuvorlik mezonlari: hujumchilar qancha ishlatadi, ma'lumot bormi, oddiy foydalanuvchi buni kam qiladimi.
2. Doirani toraytirish: vaqt, tizimlar, ma'lumot turi va xulq.
3. Yig'ish bo'shliqlarini aniqlash va yopish: ma'lumot haqiqatan borligini va butunligini tekshirish (masalan host bo'yicha hodisa sonini sanash).
4. Analytic yozish va sinash.
5. Ov: shovqinni kamaytirish, zararsiz sabablarni chiqarib tashlash, tasdiqlanganini yozish, atrofdagi vaqtni va boshqa hostlarni tekshirish.
6. Hisobot.

Uchinchi qadam eng ko'p tashlab ketiladi. Ma'lumot bor-yo'qligi tekshirilmasa, "topilmadi" hech narsa demaydi.

### Yetuklik

Sqrrl yetuklikni besh darajaga bo'ladi:

| Daraja | Tavsifi |
|---|---|
| HM0 | Asosan avtomatik alert, ma'lumot kam yig'iladi, ov qilinmaydi |
| HM1 | Alert asosida, lekin ma'lumot yig'iladi va unda indikator qidiriladi |
| HM2 | Boshqalar yozgan ov protseduralari qo'llanadi |
| HM3 | O'z protseduralarini yaratadi va e'lon qiladi |
| HM4 | Muvaffaqiyatli ovlar avtomatik detection'ga aylanadi |

O'sha hujjatdagi hunting loop to'rt qadam: gipoteza yaratish, vosita va texnikalar bilan tekshirish, yangi naqsh va TTP'larni aniqlash, tahlilni avtomatlashtirish. Oxirgi qadam 81-darsning mavzusi.

Maqsad "HM4 bo'lish" emas. Ma'lumot yig'ilmayotgan joyda HM3 darajadagi ov haqida gapirish bo'sh. Avval log manbalarining qamrovi (21 va 30-darslar), keyin takrorlanadigan ov.

### Ov rejasi: bir sahifa

Ov boshlanishidan oldin yoziladigan sahifa keyingi bahslarni yopadi. Avtopark uchun persistence ovining rejasi:

```yaml
ov: Linux serverlarda yangi kirish nuqtasi
gipoteza: kimdir cron, systemd yoki SSH kalit orqali kirish nuqtasi yozgan
technique: [T1053.003, T1098.004, T1543.002]
doira:
  hostlar: barcha Linux serverlar
  davr: 2026-03-02 - 2026-03-04
  manba: auditd (watch qoidalari, key=persist)
rad_etish: barcha hostlar ko'rinsa va kuzatilgan joylarda yangi fayl bo'lmasa
vaqt_limiti: 2 ish kuni
eskalatsiya: faol kirish alomati topilsa, navbatchi IR egasi
```

Uch qator alohida e'tiborga loyiq. `rad_etish` qamrov shartini o'z ichiga oladi: ko'rinmagan host bo'lsa, rad etish mumkin emas. `vaqt_limiti` ovni cheksiz tadqiqotga aylanishdan saqlaydi. `eskalatsiya` esa ov o'rtasida topilgan faol hodisa hisobot yozilguncha kutib qolmasligini ta'minlaydi.

### Ovni qanday baholash

Faqat "nechta hujum topildi" bilan o'lchash zararli: yaxshi himoyalangan muhitda ko'p ov hech narsa topmaydi, va jamoa topilma "yasashga" moyil bo'lib qoladi. PEAK hunt natijalari sifatida incident bilan birga hujjat, yangi yoki yaxshilangan detection, aniqlangan bo'shliq va xavflar, keyingi ov g'oyalari va manfaatdor tomonlarga hisobotni sanaydi. Amaliy o'lchovlar shundan chiqadi: nechta ov rejalandi va yakunlandi, ulardan nechtasi detection yoki log talabi berdi, nechta bo'shliq yopildi. Qiymatni son emas, qaror o'zgargani ko'rsatadi.

## Misol: persistence gipotezasi

> **Ta'lim maqsadida.** Linux persistence bu yerda faqat sintetik audit yozuvi sifatida berilgan; uni ruxsatsiz qoldirish Jinoyat kodeksining 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Audit yozuvidagi akkaunt ma'lumotini faqat berilgan vakolat doirasida ko'ring. Batafsil: 2-dars.

### Gipotezani tekshirish

`soc.intel.hunt.plan` gipoteza obyektini tekshiradi: matn, ATT&CK id, manbalar, rad etish sharti va vaqt oralig'i. Bu modelning shakl nazorati, gipoteza aqlli ekanini u bilmaydi.

```soc run
const d = soc.day({ date: "2026-03-02", days: 3, seed: 7, scenarios: ["linux-persistence"] });
const weak = { statement: "Serverlarda hujumchi bor", technique: "persistence", sources: [] as "auditd"[], refute: "", method: "gipoteza" as const };
for (const p of soc.intel.hunt.plan(weak, d).problems) console.log("-", p);
```

```text
- gipoteza juda qisqa: kim, nima, qayerda ekanini yozing
- technique ATT&CK ID bo'lishi kerak
- kerakli log manbalari ko'rsatilmagan
- gipotezani nima rad etishi yozilmagan
- vaqt doirasi (from, to) ko'rsatilmagan
```

Endi to'liq gipoteza va ov. `T1053.003` - cron bilan rejalashtirilgan vazifa; SSH kalit va systemd unit uchun `T1098.004` va `T1543.002` bor, lekin laboratoriya gipotezasi bitta id oladi.

```soc run
const d = soc.day({ date: "2026-03-02", days: 3, seed: 7, scenarios: ["linux-persistence"] });
const h = { statement: "Kimdir Linux serverlarda cron, systemd yoki SSH kalit orqali yangi kirish nuqtasi yozgan", technique: "T1053.003", sources: ["auditd" as const], refute: "uch kunda kuzatilgan joylarda yangi yoki o'zgargan fayl yo'q", method: "gipoteza" as const, from: "2026-03-02T00:00:00Z", to: "2026-03-05T00:00:00Z" };
const p = soc.intel.hunt.plan(h, d);
console.log(`muammo ${p.problems.length}, yo'q manba ${p.missing.length}, doiradagi hodisa ${p.events.length}`);
const rows = p.events.map((e) => ({ vaqt: e.time.slice(0, 16), host: e.host, user: e.user, exe: e.data.exe, name: e.data.name, key: e.data.key }));
const hits = soc.q(rows, "search key=persist | fields vaqt, host, user, exe, name");
soc.table(hits);
const r = soc.intel.hunt.conclude(h, { found: hits.length });
console.log(r.outcome);
for (const step of r.next) console.log("-", step);
```

```text
muammo 0, yo'q manba 0, doiradagi hodisa 16
 vaqt             | host  | user   | exe          | name
------------------+-------+--------+--------------+----------------------------------------
 2026-03-03T21:00 | app01 | deploy | /usr/bin/tee | /etc/cron.d/sys-check
 2026-03-03T21:00 | app01 | deploy | /usr/bin/tee | /home/deploy/.ssh/authorized_keys
 2026-03-03T21:01 | app01 | deploy | /usr/bin/tee | /etc/systemd/system/net-helper.service
tasdiqlandi
- incident ochib triage'ga bering
- T1053.003 uchun detection qoidasi yozing va sinang
- hisobot: gipoteza, doira, so'rovlar, natija va cheklovlarni yozib qo'ying
```

O'n olti hodisadan uchtasi kuzatilgan joyga yozish. Uchalasi ikki daqiqa ichida, bitta hostda, `deploy` akkaunti va `tee` orqali. Bu topilma darhol eskalatsiya qilinadi: ov davom etadi, lekin javob kutmaydi. Qonuniy deploy ham shunday fayllar yozishi mumkin, shuning uchun hukmni o'zgarish tizimidan (ticket, pipeline tarixi) tekshirish hal qiladi.

### Qamrov: kim ko'rinmaydi

`plan` manba doirada bor-yo'qligini tekshiradi, lekin har host bo'yicha emas. Bitta server `auditd` yuborsa ham "yo'q manba 0" chiqadi.

```soc run
const d = soc.day({ date: "2026-03-02", days: 3, seed: 7, scenarios: ["linux-persistence"] });
const servers = soc.assets.filter((a) => a.os.startsWith("Ubuntu") || a.os.startsWith("Debian")).map((a) => a.name);
const has = new Set(d.of("auditd").map((e) => e.host));
console.log(`Linux serverlar: ${servers.length}`);
console.log("auditd yuborgan:", [...has].sort().join(", "));
console.log("ko'rinmaydi:", servers.filter((s) => !has.has(s)).join(", "));
```

```text
Linux serverlar: 9
auditd yuborgan: app01, db01, www
ko'rinmaydi: api, mail, dev-panel, ns1, cache01, mon01
```

Diqqat: gipoteza "Linux serverlar" haqida edi, lekin to'qqiz serverdan oltitasi yozuv yubormagan bo'lsa, ular haqida xulosa yo'q. To'g'ri yakun: "app01 da tasdiqlandi; qolgan ko'rinmas hostlar bo'yicha aniqlab bo'lmadi". Qamrov bo'shlig'i alohida vazifa bo'lib chiqadi.

Yozuv kelayotgani ham to'liq kafolat emas. Hostda qoidalar yuklanganini tekshiring (13-dars):

```bash
auditctl -l
auditctl -s
ausearch -k persist --start today -i
```

Model va real tizim farqi: laboratoriyada `key=persist` yozuvi generator tomonidan qo'yilgan. Real tizimda u siz yuklagan `auditd` watch qoidasiga bog'liq. Qoida yozilmagan yo'l (masalan boshqa foydalanuvchi crontab'i) ko'rinmaydi, shuning uchun ov doirasida kuzatilgan yo'llar ro'yxati hisobotda keltiriladi.

### Bu ov nimani o'tkazib yuboradi

Natijani o'qishda uch narsani alohida yozing. **False positive**: paket o'rnatish, konfiguratsiya boshqaruvi va deploy pipeline ham `/etc/cron.d/` yoki `/etc/systemd/system/` ga yozadi; ularni ajratish uchun yozuvni o'zgarish oynasi va buyruqni ishga tushirgan asl foydalanuvchi (`auid`) bilan solishtiring. **False negative**: ov oynasidan oldin qoldirilgan fayl hech qanday yangi yozuv bermaydi. Uni hodisa oqimi emas, holat tekshiruvi topadi: joylardagi fayllar ro'yxatini baseline bilan solishtirish (54-dars). **Ko'r nuqta**: kuzatuvga kiritilmagan yo'llar. Ularni yopish uchun watch ro'yxati kengaytiriladi va davriy inventar qo'shiladi.

Demak bitta gipotezani odatda ikki xil dalil bilan tekshirish foydali: o'zgarish hodisalari (nima yozildi) va joriy holat (hozir nima turibdi).

### Mashq: rad etildimi yoki ko'rib bo'lmadimi

`plan` qila olmaydigan host bo'yicha qamrov tekshiruvini o'zingiz yozing.

```soc run
type Ev = { host?: string; source: string };

function verdict(hits: unknown[], events: Ev[], hosts: string[]): { outcome: string; blind: string[] } {
  // TODO: qaysi hostdan auditd yozuvi kelmaganini hisobga oling
  return { outcome: hits.length > 0 ? "tasdiqlandi" : "rad etildi", blind: [] };
}

const d = soc.day({ date: "2026-03-02", days: 3, seed: 7 });
console.log(verdict([], d.of("auditd"), ["app01", "db01", "api"]));
```

```soc test
const ev = (host: string, source: string) => ({ host, source });
check("auditd yubormagan host blind va xulosa yo'q", () => { const r = verdict([], d.of("auditd"), ["db01", "api"]); return r.outcome === "aniqlab bo'lmadi" && r.blind.join() === "api"; });
check("hamma host ko'rinsa rad etildi", () => { const r = verdict([], [ev("a", "auditd"), ev("b", "auditd")], ["a", "b"]); return r.outcome === "rad etildi" && r.blind.length === 0; });
check("boshqa manba auditd o'rnini bosmaydi", () => verdict([], [ev("a", "linux")], ["a"]).blind.join() === "a");
check("topilma bo'lsa tasdiqlandi, blind baribir qaytadi", () => { const r = verdict([1], [ev("a", "auditd")], ["a", "z", "b"]); return r.outcome === "tasdiqlandi" && r.blind.join() === "b,z"; });
check("hodisa umuman yo'q", () => verdict([], [], ["x"]).outcome === "aniqlab bo'lmadi");
```

## Qachon qo'llamaslik kerak

**Ma'lumot bo'lmasa, ov boshlanmaydi.** Loglar saqlanmaydigan yoki faqat ikki kunlik saqlanadigan joyda avval yig'ish va retention tuzatiladi (20 va 21-darslar).

**Navbat yonayotganda ov ortiqcha yuk.** Kritik alertlar ko'rilmay yotsa, ovga vaqt ajratish noto'g'ri ustuvorlik. Ov uchun alohida vaqt oldindan ajratiladi.

**"Topilmadi" bilan "xavfsiz" bir narsa emas.** Ov bitta xulqni, bitta doirada, bor ma'lumot bilan tekshiradi. Hisobotda shu chegara yozilmasa, rahbariyat butun tizim tozaligi haqida xulosa chiqaradi.

**Gipotezani natijaga moslashtirish.** Topilma chiqmagach doirani asta toraytirib, keyin "tasdiqlanmadi" deyish yoki topilgan narsaga gipotezani keyin yozish - natijani solishtirib bo'lmaydigan qiladi. Doira o'zgarsa, sababi yoziladi (8-darsdagi confirmation bias).

**Ov kuzatuv chegarasini kengaytirmaydi.** "Ov qilyapman" degan sabab xodimlarning shaxsiy yozishmalari yoki fayllarini ochishga ruxsat bermaydi. Ma'lumot e'lon qilingan maqsad doirasida ko'riladi (2-dars).

## Amalda nima qilish kerak

- Ov navbatini (backlog) tuting: har mavzu uchun xulq, joy, kerakli manba va nega hozir.
- Har ovni boshlashdan oldin bir sahifaga yozing: gipoteza, rad etish sharti, doira, vaqt limiti, kimga eskalatsiya.
- Ov boshida host va kunlar bo'yicha hodisa sonini chiqaring; bo'shliqni alohida vazifa qiling.
- Topilma chiqsa darhol triage'ga bering; ovni kutmang.
- Natijani uch holatdan biri bilan yozing: tasdiqlandi, rad etildi (qaysi doirada), aniqlab bo'lmadi (nima yetishmadi).
- So'rovlarni saqlang: keyingi ov va detection shulardan boshlanadi (81-dars).

## Xulosa

- Hunting qoidalar ko'rmagan narsani aniq savol va doira bilan qidirish; alert triage emas.
- PEAK uch tur (gipoteza, baseline, model) va uch bosqich (Prepare, Execute, Act) beradi; ABLE gipotezani aniqlashtiradi.
- Gipoteza rad etiladigan bo'lsin; MITRE usulida yig'ish bo'shliqlari ov oldidan tekshiriladi.
- Topilmaslik faqat ko'ra olgan hostlarda ma'no beradi; qolgani "aniqlab bo'lmadi".
- Keyingi dars: stack counting, ya'ni gipoteza yo'q yoki keng bo'lganda noyob qiymatlardan boshlash.
