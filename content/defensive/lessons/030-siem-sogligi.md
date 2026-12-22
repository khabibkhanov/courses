---
n: 30
slug: siem-sogligi
title: "SIEM sog'lig'i: jim qolgan manba, kechikish va dashboard"
summary: "Alert yo'qligi xavf yo'qligini anglatmaydi: manba jim qolishi, loglar kechikishi yoki parser buzilishi qoidalarni sezdirmay o'chiradi. Heartbeat, ingest lag, parse foizi, qamrov va sog'liq dashboard'i. Laboratoriyada tungi ransomware izi loglar kechikkani uchun nega ko'rinmagani o'lchanadi va manbalar holati tekshiriladi."
duration: 45
sources:
  - id: cisa-siem
    note: "Practitioner guidance: log yo'qligi ham tashvish belgisi, to'xtagan manbalarni aniqlash tartibi; vaqt sinxronligi va parsing; alert mexanizmini muntazam sinash"
  - id: nist-800-92
    note: "Barcha log manbalarining logging holatini kuzatish administrator vazifasi; 2.3: soat noaniqligi va hajm chegarasi sabab yozishning to'xtashi"
  - id: sre-monitoring
    note: "Simptom va sabab, to'rt oltin signal, alert harakat talab qilishi kerakligi, o'rtacha o'rniga taqsimot, ishlatilmaydigan signallarni olib tashlash"
  - id: attack
    note: "T1685.001 Disable or Modify Windows Event Log, Defense Impairment taktikasi"
  - id: ecs
    note: "event.created va event.ingested: agent o'qigan vaqt va markaziy omborga kelgan vaqt, @timestamp'dan farqi"
quiz:
  - q: "Tunda 01:00-03:00 da SIEM'da birorta ham alert yo'q. Qaysi xulosa asosli?"
    options:
      - "Hujum bo'lmagan, chunki yoqilgan qoidalar bu oraliqda birorta ham moslik topmagan"
      - "Sukut o'zi hech narsani isbotlamaydi: avval log kelishi va kechikishi tekshiriladi"
      - "SIEM yaxshi sozlangan: tungi soatda yolg'on alert bermagani shuni ko'rsatadi"
      - "Qoidalar buzilgan: sog'lom SIEM ikki soat ichida kamida bitta alert chiqaradi"
    answer: 1
    explain: "Alert faqat yetib kelgan va parse qilingan hodisadan chiqadi. Ma'lumot kelmasa, sukut qoidaning emas, quvurning holatini bildiradi."
  - q: "`windows` manbasidan oxirgi hodisa 3 soniya oldin keldi, lekin yetkazish kechikishi p95 = 2 soat. Manba holati qanday?"
    options:
      - "Sog'lom, chunki oxirgi kelishdan beri 3 soniya o'tgan va bu `maxSilence` dan ancha kam"
      - "Jim, chunki so'nggi 2 soatda sodir bo'lgan hodisalar hali to'liq yetib kelmagan"
      - "Kechikayotgan: kelish yangi, mazmun eski, real vaqt qoidasi kech ishlaydi"
      - "Parse-broken, chunki bunday katta kechikish maydonlar ajratilmayotganini bildiradi"
    answer: 2
    explain: "\"Oxirgi kelgan vaqt\" yangi bo'lishi buferdan eski yozuvlar oqayotgani bilan bir xil ko'rinadi. Shuning uchun kechikish alohida o'lchanadi."
  - q: "Kichik ofisda tunda Windows Security loglari bir necha soat yo'q. Nega faqat hodisa soniga qarab \"manba jim\" alerti yomon?"
    options:
      - "Tunda hodisa bo'lmasligi ham mumkin, heartbeat buni agent nosozligidan ajratadi"
      - "Windows Security log tunda yozishni to'xtatib turadi, shuning uchun son doim nol bo'ladi"
      - "Hodisa soni faqat parse qilingach hisoblanadi, tunda esa parser ishga tushirilmaydi"
      - "SIEM jimlikni faqat kunlik hisobotda ko'radi, soatlik chegara qo'yib bo'lmaydi"
    answer: 0
    explain: "Hajmga asoslangan chegara sokin soatlarda yolg'on beradi yoki chegarani juda kengaytirishga majbur qiladi. Agent muntazam yuboradigan signal esa sukunatning sababini ajratadi."
  - q: "Yangilanishdan keyin parse foizi 100% dan 62% ga tushdi, hodisalar soni o'zgarmadi. Nima sodir bo'lgan?"
    options:
      - "Hech narsa: hodisa soni o'zgarmagani uchun qoidalar avvalgidek hammasini ko'radi"
      - "Disk to'lgani uchun yozuvlarning 38 foizi omborga yetib kelmay tashlab yuborilgan"
      - "Hujumchi loglarning 38 foizini o'chirib, o'rniga bo'sh yozuvlar qoldirib ketgan"
      - "Format o'zgargan: hodisalarning bir qismida maydonlar ajralmayapti va qoida ularni ko'rmaydi"
    answer: 3
    explain: "Hajm o'zgarmasa ham mazmun ko'rinmas bo'lishi mumkin. Parse xatolari ulushi hajmdan alohida kuzatiladi (23-dars)."
  - q: "Sog'liq dashboard'ida 14 ta grafik bor va hech kim qaramaydi. Eng yaxshi qadam?"
    options:
      - "14 grafikning har biriga alert qo'yish, shunda jamoa ularga qarashga majbur bo'ladi"
      - "Dashboard'ni har kuni PDF qilib butun jamoaga yuborib, o'qilishini kutish"
      - "Egasi va aniq harakati bor oz sonli ko'rsatkichni qoldirib, qolganini olib tashlash"
      - "Har manba va har host uchun yana grafik qo'shib, ko'rinishni to'liqroq qilish"
    answer: 2
    explain: "Signal harakatga olib kelishi kerak. Hech kim ishlatmaydigan ko'rsatkich e'tiborni suyultiradi."
  - q: "Kritik manba uchun `health` holati `ok`. Qaysi muhim savol hali ochiq qoladi?"
    options:
      - "Kutilgan har host yuboryaptimi va kerakli Event ID yozilyaptimi"
      - "Manbadan hodisalar umuman kelyaptimi va oxirgi hodisa qachon yetib kelgan"
      - "Manbaning p95 kechikishi o'lchanganmi va u belgilangan `maxLag` dan kichikmi"
      - "Manba SIEM'da to'g'ri nomlanganmi va dashboard'dagi qatori yashil rangdami"
    answer: 0
    explain: "Manba darajasidagi `ok` bitta host jim qolganini yoki audit policy o'zgarib muhim hodisa turi yozilmay qolganini yashiradi. Qamrov host va hodisa turi bo'yicha tekshiriladi."
task:
  title: "Manba holatini baholash"
  prompt: |
    `sourceStatus(records, now, cfg)` funksiyasini yozing. `records` - bitta manbaning yozuvlari `{ t, ingested, ok }` (`ok` - parse muvaffaqiyatli). `cfg` - `{ maxSilence, maxBad, maxLag }`.

    Faqat `ingested <= now` yozuvlar ko'rinadi. Javob tartib bilan:

    1. ko'rinadigan yozuv yo'q bo'lsa `"missing"`;
    2. oxirgi kelishdan beri `maxSilence` dan ko'p vaqt o'tgan bo'lsa `"silent"`;
    3. parse qilinmaganlar ulushi `maxBad` dan katta bo'lsa `"parse-broken"`;
    4. kechikishlarning (`ingested - t`) 95-percentili `maxLag` dan katta bo'lsa `"lagging"`;
    5. aks holda `"ok"`.

    Percentil uchun `soc.siem.percentile` dan foydalaning.
  lang: ts
  starter: |
    type Rec = { t: number; ingested: number; ok: boolean };
    type Cfg = { maxSilence: number; maxBad: number; maxLag: number };

    function sourceStatus(records: Rec[], now: number, cfg: Cfg): string {
      // TODO: faqat ko'rinadigan yozuvlar, jimlik, parse ulushi va kechikish
      return records.length === 0 ? "missing" : "ok";
    }

    const cfg = { maxSilence: 600, maxBad: 0.05, maxLag: 300 };
    console.log(sourceStatus([{ t: 0, ingested: 2, ok: true }], 5000, cfg));
  solution: |
    type Rec = { t: number; ingested: number; ok: boolean };
    type Cfg = { maxSilence: number; maxBad: number; maxLag: number };

    function sourceStatus(records: Rec[], now: number, cfg: Cfg): string {
      const seen = records.filter((r) => r.ingested <= now);
      if (!seen.length) return "missing";
      const last = seen.reduce((a, r) => Math.max(a, r.ingested), -Infinity);
      if (now - last > cfg.maxSilence) return "silent";
      if (seen.filter((r) => !r.ok).length / seen.length > cfg.maxBad) return "parse-broken";
      if (soc.siem.percentile(seen.map((r) => r.ingested - r.t), 95)! > cfg.maxLag) return "lagging";
      return "ok";
    }

    const cfg = { maxSilence: 600, maxBad: 0.05, maxLag: 300 };
    console.log(sourceStatus([{ t: 0, ingested: 2, ok: true }], 5000, cfg));
  solutionNotes: |
    - Kelajakda yetib keladigan yozuv hozir mavjud emas: aks holda holat orqadan ko'rilgandek chiqadi.
    - Jimlik eng avval tekshiriladi: kelmayotgan manbaning eski parse foizi ma'noga ega emas.
    - Jimlik oxirgi kelish vaqti bo'yicha o'lchanadi, hodisa vaqti bo'yicha emas.
    - Chegaralar manbaga xos: tungi sokin manbaga bitta `maxSilence` yolg'on beradi, heartbeat shuni hal qiladi.
  checklist:
    - "now dan keyin kelgan yozuv hisobga olinmaydi"
    - "jimlik ingested bo'yicha o'lchanadi"
    - "parse ulushi chegaradan katta bo'lsa parse-broken"
    - "kechikish 95-percentil bilan baholanadi"
    - "tekshirish tartibi shartdagidek"
---

## Muammo

Ertalab fayl serveridagi hujjatlar ochilmayapti. Tergovchi SIEM'ni ochadi: tunda birorta alert yo'q. Keyin ma'lum bo'ladiki, Windows yig'uvchisi 00:50 da to'xtagan va to'plangan loglarni soat 03:00 da bir yo'la yuborgan. Qoidalar to'g'ri yozilgan, ular shunchaki o'qiydigan narsasi bo'lmagan.

SOC'ning eng xavfli holati - ko'rmayotganini bilmaslik. Navbat bo'sh turganda ikki sabab bo'lishi mumkin: hech narsa bo'lmayapti yoki hech narsa yetib kelmayapti. Ularni ajratish SIEM'ning o'zini kuzatish bilan qilinadi.

## Asosiy g'oya

NIST SP 800-92 barcha log manbalarining logging holatini kuzatishni administrator vazifalaridan biri deb sanaydi. ASD ACSC, CISA va hamkorlarining SIEM bo'yicha amaliy qo'llanmasi ham log yo'qligi tashvish belgisi ekanini va log yozmay qo'ygan tizimlarni aniqlaydigan jarayon kerakligini aytadi. Ya'ni SIEM ma'lumot quvuri sifatida o'z monitoringiga muhtoj.

To'rt holatni ajrating:

| Holat | Belgisi | Nimani buzadi |
|---|---|---|
| Missing | kutilgan manbadan umuman yozuv yo'q | shu manbaga tayangan barcha qoidalar |
| Silent | ilgari kelgan, hozir `maxSilence` dan uzoq jim | real vaqt aniqlash |
| Lagging | yozuv kelyapti, lekin kech | oynali qoidalar, tezkor javob |
| Parse-broken | yozuv kelyapti, maydonlar ajratilmayapti | maydonga tayangan qoidalar |

Ikkinchi qatlam - qamrov: kutilgan hostlarning qanchasi yuboryapti va qoidaga kerak hodisa turi haqiqatan yozilyaptimi. Manba umumiy holda yashil bo'lib, bitta server jim qolishi mumkin.

### Heartbeat

Sukunat ikki xil ma'noga ega. Tunda ofisda hech kim kirmasa, Windows logi haqiqatan bo'sh. Buni buzilishdan ajratish uchun agent muntazam, masalan har daqiqada, "men tirikman" signalini yuboradi. Heartbeat kelib, hodisa kelmasa - sokin payt. Heartbeat ham kelmasa - tekshiriladi. Heartbeat agentning tirikligini ko'rsatadi, to'g'ri kanal o'qilayotganini esa emas. Shuning uchun nazoratli sinov hodisasi (canary yozuv) yanada kuchli dalil: u manbada yoziladi va SIEM'da belgilangan vaqtda paydo bo'lishi shart.

### Uzilish qayerda bo'lishi mumkin

Hodisa manbadan alertgacha bir necha bo'g'indan o'tadi va har biri o'ziga xos tarzda buziladi. Manbada audit sozlamasi o'zgarib, kerak hodisa turi umuman yozilmay qoladi. Agent yoki yig'uvchi to'xtaydi, sertifikat muddati tugaydi, firewall qoidasi portni yopadi. Bufer to'ladi. Parser yangi versiya formatini tanimaydi. Indekslash navbati o'sadi. Rejali qoidaning o'zi xato bilan tugaydi yoki vaqt limitiga urilib, natija bermaydi.

Bu nosozliklarning ko'pi tashqaridan bir xil ko'rinadi: alert yo'q. Shuning uchun sog'liq tekshiruvi har bo'g'inga alohida savol beradi. Manba yozyaptimi? Agent o'qiyaptimi? Markazga yetib keldimi? Maydonlar ajratildimi? Qoida o'z vaqtida ishladimi? Qaysi savolga "yo'q" javobi chiqsa, o'sha bo'g'in egasi chaqiriladi.

Egalik masalasi texnik masaladan kam emas. Manba serveri IT yoki platforma jamoasiniki, yig'uvchi esa SOC muhandisiniki bo'lishi mumkin. Har kritik manbaning yonida kim tuzatishi yozilmasa, uzilish "kimdir ko'rgandir" degan taxmin bilan kunlab turadi (6-darsdagi eskalatsiya).

## Chuqurroq: kechikish, parse va dashboard

### Ingest lag

ECS uch vaqtni ajratadi: `@timestamp` hodisa vaqti, `event.created` agent yoki quvur uni birinchi o'qigan vaqt, `event.ingested` markaziy omborga kelgan vaqt. `ingested - @timestamp` butun yo'l kechikishi, `created - @timestamp` manba va agent orasidagi qismi. Qaysi bo'lak o'sganini bilsangiz, nimani tuzatishni ham bilasiz.

Kechikishni o'rtacha bilan emas, taqsimot bilan o'lchang. Google'ning SRE kitobi latency uchun shuni ko'rsatadi: o'rtacha yaxshi bo'lsa ham bir qism so'rovlar juda sekin bo'lishi mumkin. Log quvurida ham p50 va p95 alohida ko'riladi. Manba soati oldinda yoki orqada bo'lsa, lag manfiy yoki ulkan chiqadi: bu ham signal (10-dars).

### Sog'liq ko'rsatkichlari

SRE kitobining to'rt oltin signali (latency, traffic, errors, saturation) foydalanuvchiga xizmat ko'rsatadigan tizim uchun yozilgan. SIEM quvuriga moslashtirsak (kurs tavsiyasi):

| SRE signali | SIEM'dagi ko'rsatkich |
|---|---|
| Latency | ingest lag p50 va p95; qoida natijasigacha vaqt |
| Traffic | manba va host bo'yicha hodisa soni |
| Errors | parse xatosi ulushi, rad etilgan yozuvlar, bajarilmagan qoida |
| Saturation | navbat va bufer to'lishi, disk, litsenziya yoki kunlik hajm limiti |

Hajm limiti va bufer alohida: to'lgan bufer eng eski yoki eng yangi yozuvni tashlaydi (19-dars), disk yoki hajm chegarasi esa yozishni to'xtatishi mumkin.

```mermaid
flowchart LR
  S["Manba"] --> AG["Agent: heartbeat"]
  AG --> Q["Bufer: to'lish"]
  Q --> P["Parser: xato ulushi"]
  P --> I["Ombor: ingest lag"]
  I --> R["Qoidalar: oxirgi muvaffaqiyatli ishlash"]
  R --> H["Sinov hodisasi alert berdimi"]
```

Zanjirning oxiri eng muhim va eng kam kuzatiladigan joyi: qoida rejadagi vaqtda ishlaganmi va natija berishga qodirmi. Qo'llanma alert mexanizmlarini muntazam sinab, sozlab turishni tavsiya qiladi: ma'lum zararsiz sinov hodisasi yuboring va alert kutilgan vaqtda chiqishini tekshiring (35 va 106-darslar).

### Dashboard va alert

Sog'liq dashboard'i - SIEM holatining qisqa ko'rinishi, SOC ishining hisoboti emas. SRE kitobidagi ikki fikr shu yerda ham ishlaydi: alert odamdan harakat talab qilsin, hech kim ishlatmaydigan ko'rsatkich esa olib tashlashga nomzod. Amaliy tuzilma:

- yuqorida bitta jadval: kritik manbalar, holati, oxirgi kelgan vaqt, p95 lag, parse foizi;
- har qizil qatorning egasi va birinchi qadami (runbook havolasi);
- pastda tendensiya: 7 va 30 kunlik hajm, sekin pasayishni ko'rish uchun.

Simptom va sababni ajrating: "`windows` jim" simptom, "agent xizmati to'xtagan", "sertifikat muddati tugagan", "audit policy o'zgargan" sabablar. Alert simptomga qo'yiladi, sabablar diagnostika ro'yxatida turadi.

Alohida e'tibor: logning **ataylab** to'xtatilishi ham mumkin (joriy ATT&CK'da bu Defense Impairment taktikasi ostidagi `T1685.001` Disable or Modify Windows Event Log kabi texnikalar). Shuning uchun to'satdan jim qolgan kritik manba faqat IT nosozligi emas, xavfsizlik tekshiruvi mavzusi ham. Avval sabab aniqlanadi, xulosa keyin.

### Ko'r davrni qayta ishlash

Uzilish tuzatilgach ish tugamaydi. Kechikib kelgan loglar omborga tushadi, ammo real vaqt qoidalari ularning davrini allaqachon tekshirib bo'lgan (27-darsdagi kechikkan hodisa). Shu davr uchun tegishli qoidalar qayta ishga tushiriladi va natijasi alohida ko'riladi. Log butunlay yo'qolgan bo'lsa (bufer to'lgan, manbada ustidan yozilgan), ko'r davr sana va vaqt bilan hujjatlanadi: keyingi tergovda "bu oraliqda hech narsa bo'lmagan" deb xulosa chiqarilmasligi kerak. Boshqa manbalar (EDR, flow, DNS) shu davrni qisman to'ldirishi mumkin, qaysi savollarga javob bera olmasligi ham yozib qo'yiladi.

## Misol: tunda ko'rinmagan zanjir

> **Ta'lim maqsadida.** Tarmoq ichida tarqalish va ransomware izi bu yerda faqat sintetik log sifatida ko'rsatiladi. Ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish), shifrlash esa 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Kechikkan yig'uvchi

Ssenariy: tunda bir necha hostga servis o'rnatiladi (`EventID 4697`). Windows yig'uvchisi 00:50 dan 03:00 gacha (Toshkent) yubormaydi, keyin to'planganini beradi. Qoida ataylab sodda: 4697 bo'lsa alert.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["lateral-ransomware"] });
const at = (s: string) => soc.time.parse(`2026-03-10T${s}:00+05:00`);
const slow = soc.siem.delay(day.events, { seed: 3, mean: 4, outage: [{ source: "windows", from: at("00:50"), to: at("03:00") }] });
for (const now of ["01:30", "03:10"]) {
  const seen = slow.filter((e) => Number(e.data.ingested) <= at(now));
  const hits = soc.q(seen, "source=windows EventID=4697").length;
  const truth = soc.q(day.events, "source=windows EventID=4697").filter((e) => soc.time.parse(String(e.time)) <= at(now)).length;
  console.log(`${now}: qoida ${hits} ta ko'rdi, haqiqatda ${truth} ta sodir bo'lgan`);
  const report = soc.siem.health(slow, { now: at(now), expected: ["windows", "sysmon", "flow", "dns"], maxSilence: 900, maxLag: 60 });
  soc.siem.print(report.filter((r) => ["windows", "sysmon", "flow", "dns"].includes(r.source)).map((r) => ({ source: r.source, events: r.events, jim_s: r.silent_for && Math.round(r.silent_for), lag_p95_s: r.lag_p95 && Math.round(r.lag_p95), status: r.status })));
}
```

```text
01:30: qoida 0 ta ko'rdi, haqiqatda 5 ta sodir bo'lgan
 source  | events | jim_s | lag_p95_s | status
---------+--------+-------+-----------+---------
 dns     | 0      |       |           | missing
 flow    | 5      | 1418  | 11        | silent
 sysmon  | 302    | 806   | 12        | ok
 windows | 0      |       |           | missing
03:10: qoida 5 ta ko'rdi, haqiqatda 5 ta sodir bo'lgan
 source  | events | jim_s | lag_p95_s | status
---------+--------+-------+-----------+---------
 dns     | 0      |       |           | missing
 flow    | 5      | 7418  | 11        | silent
 sysmon  | 302    | 6806  | 12        | silent
 windows | 10     | 599   | 7198      | lagging
```

01:30 da besh servis o'rnatilgan, qoida esa birortasini ko'rmagan. Holat jadvali muammoni ko'rsatadi: `windows` `missing`. 03:10 da qoida beshtasini ham topadi, lekin ikki soat kech, va `lagging` holati shuni tushuntiradi.

Jadvalda yolg'on signallar ham bor. `dns` `missing` deb chiqdi, holbuki u buzilmagan: modelda kechasi DNS so'rovi yo'q. `flow` jimligi va 03:10 dagi `sysmon` jimligi ham sokin soat bo'lishi mumkin. Faqat hodisa hajmiga qaraydigan sog'liq tekshiruvi tunda shovqin beradi va navbatchi haqiqiy `windows` muammosini ham o'sha shovqinga qo'shib yuboradi.

### Heartbeat va parse foizi

Uch agent har daqiqada heartbeat yuboradi. Biri 01:10 da to'xtaydi. Alohida, parser yangi formatni tanimay qolgan holat.

```soc run
const at = (s: string) => soc.time.parse(`2026-03-10T${s}:00+05:00`);
const beats: { host: string; t: number }[] = [];
for (const host of ["dc01", "fs01", "ws-103"])
  for (let t = at("00:00"); t <= at("01:30"); t += 60)
    if (!(host === "fs01" && t > at("01:10"))) beats.push({ host, t });
for (const [host, list] of soc.groupBy(beats, "host")) {
  const silent = at("01:30") - list.at(-1)!.t;
  console.log(`${host}: oxirgi heartbeat ${silent} s oldin -> ${silent > 180 ? "jim" : "ok"}`);
}
const parser = soc.siem.kvParser("kv", ["user", "result"]);
const lines = [
  "user=a.karimov result=success",
  "user=m.ergasheva result=failure",
  "User: b.aliyev | Result: failure",
  "user=n.yusupova result=failure",
  "User: s.toirova | Result: success",
];
const r = soc.siem.parseLines(lines, [parser]);
console.log(`parse: ${r.parsed}/${r.total} (${r.rate})`);
console.log("result=failure:", r.records.filter((x) => (x as { result?: string }).result === "failure").length, "ta (xom qatorlarda 3 ta)");
```

```text
dc01: oxirgi heartbeat 0 s oldin -> ok
fs01: oxirgi heartbeat 1200 s oldin -> jim
ws-103: oxirgi heartbeat 0 s oldin -> ok
parse: 3/5 (0.6)
result=failure: 2 ta (xom qatorlarda 3 ta)
```

Heartbeat `fs01` ni darhol ajratdi: hodisa bo'lmasa ham agent jimligi ko'rinadi. Parser esa beshdan ikki qatorni tanimadi va bitta muvaffaqiyatsiz login qoidadan tushib qoldi. Hodisalar soni o'zgarmagani uchun hajm grafigida hech narsa ko'rinmas edi.

### Mashq: manba holati

```soc run
type Rec = { t: number; ingested: number; ok: boolean };
type Cfg = { maxSilence: number; maxBad: number; maxLag: number };

function sourceStatus(records: Rec[], now: number, cfg: Cfg): string {
  // TODO: faqat ko'rinadigan yozuvlar, jimlik, parse ulushi va kechikish
  return records.length === 0 ? "missing" : "ok";
}

const cfg = { maxSilence: 600, maxBad: 0.05, maxLag: 300 };
console.log(sourceStatus([{ t: 0, ingested: 2, ok: true }], 5000, cfg));
```

```soc test
const c = { maxSilence: 600, maxBad: 0.05, maxLag: 300 };
const many = (n: number, f: (i: number) => { t: number; ingested: number; ok: boolean }) => Array.from({ length: n }, (_, i) => f(i));
const good = many(40, (i) => ({ t: i * 10, ingested: i * 10 + 3, ok: true }));
check("sog'lom manba ok", () => sourceStatus(good, 400, c) === "ok");
check("hali kelmagan yozuvlar ko'rinmaydi", () => sourceStatus([{ t: 0, ingested: 900, ok: true }], 100, c) === "missing");
check("uzoq jimlik silent", () => sourceStatus(good, 5000, c) === "silent");
check("parse ulushi katta", () => sourceStatus(good.map((r, i) => ({ ...r, ok: i % 4 !== 0 })), 400, c) === "parse-broken");
check("eski hodisalar kech kelsa lagging", () => sourceStatus(many(20, (i) => ({ t: i, ingested: 4000 + i, ok: true })), 4100, c) === "lagging");
check("kechikkan yangi kelish jim emas", () => sourceStatus([{ t: 0, ingested: 5000, ok: true }], 5100, c) === "lagging");
```

### Sog'liq alertiga javob tartibi

Sog'liq alerti ham runbook talab qiladi. Birinchi qadam - ko'lamni aniqlash: bitta host, bitta manba yoki hamma manba. Bitta host jim bo'lsa, sabab odatda o'sha mashinada; hamma manba birdan kechiksa, markaziy bufer yoki indekslash tomonida. Ikkinchi qadam - jimlik boshlangan vaqtni topish va shu paytdagi o'zgarishlarni ko'rish: deploy, sertifikat almashtirish, tarmoq qoidasi, konfiguratsiya. Uchinchi qadam - manbaning o'zida yozuv bor-yo'qligini tekshirish: serverda log yozilayotgan, ammo yetib kelmayotgan bo'lsa, muammo yo'lda, serverda ham yo'q bo'lsa, manbada. To'rtinchi qadam - ko'r davrni yozib qo'yish va kim uni qayta tekshirishini belgilash. Tiket manba holati yashil bo'lganda emas, ko'r davr ko'rib chiqilgandan keyin yopiladi.

## Qachon qo'llamaslik kerak

**Har manbaga bir xil chegara qo'ymang.** Kuniga bir necha hodisa beradigan manba va sekundiga mingta beradigani uchun 15 daqiqalik jimlik turli ma'noda.

**Faqat hajmga qarab hukm chiqarmang.** Sokin tun, dam olish kuni va migratsiya hajmni pasaytiradi. Heartbeat yoki sinov hodisasi bilan birga ko'ring (29-dars baseline ham yordam beradi).

**Har ogohlantirishni tungi qo'ng'iroqqa aylantirmang.** Past ustuvorlikli manba kunduzi ko'rib chiqiladigan tiket bo'lsin, aks holda navbatchi sog'liq alertlarini o'chirib qo'yadi.

**Yashil dashboard'ni qamrov isboti demang.** U kelayotgan narsani o'lchaydi, ulanmagan server va yoqilmagan audit kategoriyasi unda umuman yo'q (21-dars).

**Sinov hodisasini real akkaunt yoki real zararli amal bilan qilmang.** Zararsiz, belgilangan va egasi xabardor marker ishlating.

## Amalda nima qilish kerak

- Kritik manbalar ro'yxati: egasi, `maxSilence`, `maxLag`, kutilgan hostlar.
- Agentlarda heartbeat va haftalik yoki kunlik sinov hodisasi.
- Har manba uchun p50/p95 lag va parse xatosi ulushi; chegaradan o'tsa tiket.
- Qoidalarning oxirgi muvaffaqiyatli ishga tushgan vaqtini kuzating.
- Uzilish bo'lsa, ko'r davrni yozib qo'ying va shu davrni keyin qayta qidiring; tergov hisobotida ham ko'rsating.
- Kritik manba kutilmaganda jim qolsa, sababi aniqlanmaguncha xavfsizlik tekshiruvi sifatida eskalatsiya qiling.
- Sog'liq chegaralarini manba egasi bilan kelishib, o'tgan haftalar ma'lumotida sinang: dam olish kuni va tungi soatlarda nechta yolg'on signal chiqishini oldindan biling, aks holda birinchi shovqinli haftadan keyin tekshiruvni hech kim o'qimaydi.
- Rejali texnik ishlar uchun muddatli jimlik oynasi belgilang va u tugaganda avtomatik bekor bo'lsin.

## Xulosa

- Alert yo'qligi xavfsizlik isboti emas: avval ma'lumot kelayotganini tekshiring.
- Missing, silent, lagging va parse-broken turli nosozlik va turli tuzatish.
- Modelda kechikkan yig'uvchi 5 ta muhim hodisani ikki soat yashirdi.
- Heartbeat sokin soatni buzilishdan ajratadi; sinov hodisasi butun zanjirni tekshiradi.
- Dashboard kichik, egali va harakatga bog'langan bo'lsin.
- Keyingi dars: qoidaning o'zi hayot sikliga ega mahsulot sifatida.
