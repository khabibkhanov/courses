---
n: 101
slug: loglar
title: "Strukturali loglar: JSON, darajalar va korrelyatsiya ID"
summary: "Matn log'ni `grep` bilan o'qiladi, JSON log'ni esa so'rov bilan: maydon bo'yicha filtrlash, sanash va bitta so'rovning hamma satrlarini topish. Dars pino formatini (son darajalar 10-60, `time` millisekundda), Fastify'ning `reqId` maydonini, `mixin` bilan `trace_id` qo'shishni, `redact` bilan sirlarni yashirishni real Fastify 5.12.10 va pino 10.4.0 chiqishida ko'rsatadi, so'ng Loki 3.7.11 ga yuborib `|=`, `| json` va `count_over_time` ni tekshiradi: `| json` hamma maydonni label qiladi, bir millisekunddagi satrlarning tartibi saqlanmaydi, `incoming request` satrida `trace_id` yo'q. Laboratoriyada LogQL, log narxi va stream cardinality; mashqda `redact` va daraja filtri."
duration: 60
sources:
  - id: pino
    note: "pino API: log darajalari va ularning sonlari, base, redact (paths, censor, remove), child logger, mixin, formatters, timestamp, transport va destination"
  - id: twelve-factor
    note: "XI faktor: ilova log'ni stdout'ga hodisalar oqimi sifatida yozadi, fayllarni o'zi boshqarmaydi va yo'naltirishni muhitga qoldiradi"
  - id: otel-semconv
    note: "Log'larni trace bilan bog'lash: trace ID va span ID maydonlari, severity; resurs atributlari (service.name)"
quiz:
  - q: "Servis `timeout for device dev-13 after 3000ms` kabi matn log yozadi. Bir soatdagi timeout'larni qurilma bo'yicha sanash kerak. Nega bu qiyin, JSON log bilan esa qanday osonlashadi?"
    options:
      - "Matn log'da vaqt tamg'asi bo'lmaydi; JSON log'da u `time` maydonida turgani uchun sanash mumkin"
      - "ID matn ichida, regex kerak; JSON'da u alohida maydon, so'rov unga yoziladi"
      - "Loki matn log qatorlarini qabul qilmaydi; JSON'ga o'tilgandan keyingina ularni sanash mumkin"
      - "Matn log'ni regex bilan ham ajratib bo'lmaydi; JSON'da esa har maydon avtomatik label bo'ladi"
    answer: 1
    explain: "Struktura yozish paytida beriladi, o'qish paytida regex bilan tiklanmaydi. Matn xabarining so'zlari o'zgarsa (`timed out` o'rniga `timeout`) hamma regex buziladi. JSON maydon nomlari esa shartnoma. Vaqt har ikki holda ham bor, Loki esa matnni ham o'qiydi, lekin maydon bo'yicha filtrlay olmaydi."
  - q: "pino log'ida `\"level\":50`. Jamoa `level >= 40` filtri bilan qidiryapti. Qaysi darajalar tushadi?"
    options:
      - "Faqat error (50), chunki filtr eng yaqin darajani oladi"
      - "info (30), warn (40) va error (50)"
      - "debug (20) dan boshlab barcha yuqori darajalar"
      - "warn (40), error (50) va fatal (60)"
    answer: 3
    explain: "pino darajalari: trace 10, debug 20, info 30, warn 40, error 50, fatal 60. Son bo'lgani uchun `>=` solishtirish ishlaydi. Matn darajalar (`\"warn\"` < `\"error\"` satr sifatida) bunday emas: alifbo tartibi daraja tartibi bilan mos kelmaydi. Shuning uchun pino son saqlaydi va label'ga kerak bo'lsa formatter bilan nomga aylantiriladi."
  - q: "Fastify logida `request completed` satrida `trace_id` bor, lekin shu so'rovning `incoming request` satrida yo'q. `trace_id` `mixin` va AsyncLocalStorage orqali qo'shiladi. Eng ehtimol sabab?"
    options:
      - "`incoming request` kontekst o'rnatilishidan oldin yoziladi, mixin bo'sh obyekt qaytaradi"
      - "pino har so'rovning birinchi log satriga mixin qo'llamaydi, chunki u hali child logger emas"
      - "`traceparent` sarlavhasi faqat javob bilan keladi, shuning uchun boshida trace_id yo'q"
      - "`incoming request` debug darajasida yoziladi, mixin esa info va undan yuqorida ishlaydi"
    answer: 0
    explain: "Real tekshiruvda aynan shu ko'rindi: 4 satrdan `incoming request` da trace_id yo'q, qolganlarida bor. mixin har log chaqiruvida ishlaydi, lekin ALS kontekst'i `onRequest` hook'ida o'rnatilgan; Fastify esa kiruvchi so'rov satrini undan oldin yozadi. Satr info darajasida edi (30), pino mixin'ni har satrga qo'llaydi."
  - q: "Jamoa Loki'da tez qidirish uchun `reqId` ni label qildi (har so'rovda yangi qiymat). Bir hafta o'tib ingest to'xtab qoldi. Nima bo'ldi va to'g'ri yo'l qaysi?"
    options:
      - "Label qidiruvni tezlashtirgan, to'xtashga esa tarmoq sabab: label'larni saqlab, agent'ni sozlash kerak"
      - "reqId juda uzun bo'lgani uchun indeks to'lgan: uni 8 belgiga qisqartirib, label sifatida qoldirish kerak"
      - "Har noyob label to'plami yangi stream ochadi; reqId ni log qatorida qoldirib, matndan qidirish kerak"
      - "Loki bitta stream'ga bitta label qo'llaydi: `app` ni olib tashlab, faqat reqId ni qoldirish kerak"
    answer: 2
    explain: "Loki indekslari faqat label'lar bo'yicha; label qiymatlari kardinalligi stream sonini belgilaydi (98-darsdagi mantiq, boshqa tizimda). Laboratoriyada 1 000 000 qiymatli label 10 000 000 000 stream beradi va limit ogohlantirishi chiqadi. Qidiruv label'siz, qator filtri bilan bajariladi: u chunk'larni o'qiydi, lekin vaqt va label bilan avval torayadi."
  - q: "Loki'dan bir so'rovning to'rt satri keldi: `db write failed` (error) `points accepted` dan oldin chiqdi. Kodda esa avval qabul qilinadi, keyin yoziladi. Nega tartib teskari ko'rindi va bundan qanday xulosa chiqariladi?"
    options:
      - "Kod teskari yozilgan: `db write failed` chiqqani yozish qabuldan oldin boshlanganini isbotlaydi"
      - "Loki satrlarni daraja bo'yicha saralaydi: error birinchi chiqadi, so'ng info; vaqt bunga ta'sir qilmaydi"
      - "Serverlar soatlari farq qiladi: bitta so'rov satrlari turli vaqt oladi, shuning uchun NTP'ni sozlash kerak"
      - "Satrlar vaqti bir xil millisekund, Loki esa ular orasidagi tartibni kafolatlamaydi"
    answer: 3
    explain: "Real tekshiruvda to'rt satrdan uchtasi bir xil nanosekunda (1797395556513000000) bilan keldi. Ms aniqlik yuqori tezlikdagi kodda yetmaydi. Daraja bo'yicha tartiblash Loki'da yo'q, bitta server soati ham o'zgarmaydi. Shuning uchun log tahlilida 'qaysi biri oldin' deb faqat timestamp'ga ishonmang."
  - q: "Servis `Authorization` sarlavhasini va `deviceToken` ni logga tasodifan yozadi. Eng ishonchli himoya qaysi?"
    options:
      - "Dasturchilar kelishuvi: sirlarni log qilmaslik, buni code review'da tekshirish"
      - "Logger'da `redact`: qiymat log'ga yozilishidan oldin `[REDACTED]` ga almashadi"
      - "Loki'da retention'ni qisqartirish, shunda sirli log'lar tez o'chib ketadi"
      - "Production'da log darajasini error qilish, shunda sirlar logga tushmaydi"
    answer: 1
    explain: "Inson e'tiboriga tayanish ishonchsiz. pino `redact` yo'llar bo'yicha qiymatni log chiqishidan oldin almashtiradi (real chiqishda `deviceToken` `[REDACTED]`). Faqat yo'llar ro'yxatiga kiritilganlar yashiriladi, shuning uchun yangi maydon ro'yxatdan chiqib qolishi mumkin: pipeline darajasida ham tekshiruv (102-dars) va sirlarni log'ga umuman bermaslik qoidasi kerak. Yo'llarni foydalanuvchi kiritishidan olmang."
task:
  title: "Log'da sirlarni yashirish va daraja bo'yicha filtrlash"
  prompt: |
    Ikkita funksiya yozing:

    - `redact(value, keys)` - obyekt yoki massivning **nusxasini** qaytaradi, unda nomi `keys` ro'yxatida bo'lgan har kalit qiymati (istalgan chuqurlikda, massiv elementlari ichida ham) `"[REDACTED]"` ga almashadi. Asl obyekt o'zgarmasligi shart. Kalit nomi aynan mos kelishi kerak (kichik-katta harf farqlanadi). Primitiv qiymatlar o'zgarishsiz qaytadi.
    - `atLeast(lines, min)` - JSON satrlar ro'yxatidan `level` maydoni `min` darajadan kam bo'lmaganlarini qoldiradi. Darajalar: trace 10, debug 20, info 30, warn 40, error 50, fatal 60. JSON bo'lmagan satrlar saqlanadi (ularning darajasini bilib bo'lmaydi). Tartib saqlanadi.

    Starter faqat birinchi darajadagi kalitlarni almashtiradi, asl obyektni o'zgartiradi va darajalarni satr sifatida solishtiradi.
  lang: ts
  starter: |
    const LEVELS: Record<string, number> = { trace: 10, debug: 20, info: 30, warn: 40, error: 50, fatal: 60 };

    // Nusxani qaytaring: keys'dagi kalit qiymatlari "[REDACTED]" ga almashsin, istalgan chuqurlikda.
    function redact(value: any, keys: string[]): any {
      // TODO: ichma-ich obyekt va massivlar; asl obyektni o'zgartirmang
      for (const k of keys) if (value && typeof value === "object" && k in value) value[k] = "[REDACTED]";
      return value;
    }

    // JSON satrlardan level >= min bo'lganlarini qoldiring; JSON bo'lmagan satrlar saqlanadi.
    function atLeast(lines: string[], min: string): string[] {
      // TODO
      return lines.filter((l) => String(JSON.parse(l).level) >= String(min));
    }

    const rec = { msg: "login", user: { name: "ali", password: "p1", tokens: [{ token: "t1" }] } };
    console.log(JSON.stringify(redact(rec, ["password", "token"])));
    console.log(atLeast(['{"level":30,"msg":"a"}', '{"level":50,"msg":"b"}'], "warn"));
  solution: |
    const LEVELS: Record<string, number> = { trace: 10, debug: 20, info: 30, warn: 40, error: 50, fatal: 60 };

    // Nusxani qaytaring: keys'dagi kalit qiymatlari "[REDACTED]" ga almashsin, istalgan chuqurlikda.
    function redact(value: any, keys: string[]): any {
      if (Array.isArray(value)) return value.map((v) => redact(v, keys));
      if (value && typeof value === "object") {
        const out: Record<string, any> = {};
        for (const [k, v] of Object.entries(value)) out[k] = keys.includes(k) ? "[REDACTED]" : redact(v, keys);
        return out;
      }
      return value;
    }

    // JSON satrlardan level >= min bo'lganlarini qoldiring; JSON bo'lmagan satrlar saqlanadi.
    function atLeast(lines: string[], min: string): string[] {
      const threshold = LEVELS[min];
      return lines.filter((l) => {
        let rec: any;
        try { rec = JSON.parse(l); } catch { return true; }
        return !(rec && typeof rec.level === "number") || rec.level >= threshold;
      });
    }

    const rec = { msg: "login", user: { name: "ali", password: "p1", tokens: [{ token: "t1" }] } };
    console.log(JSON.stringify(redact(rec, ["password", "token"])));
    console.log(atLeast(['{"level":30,"msg":"a"}', '{"level":50,"msg":"b"}'], "warn"));
  solutionNotes: |
    - `redact` rekursiv: massiv bo'lsa har elementga, obyekt bo'lsa har qiymatga o'zini qo'llaydi. Kalit ro'yxatda bo'lsa qiymatga tushilmaydi va darhol almashadi (ichidagi obyektni ham yashiradi). Yangi obyekt qurilgani uchun asl ma'lumot o'zgarmaydi: log funksiyasi chaqiruvchining obyektini buzmasligi shart.
    - pino `redact` yo'llar ro'yxati (`req.headers.authorization`) bilan ishlaydi va tezlik uchun oldindan kompilyatsiya qilinadi; bu mashq kalit nomi bo'yicha, ya'ni soddalashtirilgan variant. Ikkalasida ham muhimi: faqat ro'yxatdagi maydon yashiriladi.
    - Darajalar son bo'lgani uchun `>=` ishlaydi; satr sifatida solishtirish xato (`"50" >= "40"` ishlaydi, lekin `"100" < "40"` va `"debug" > "error"` kabi holatlarda tartib mos kelmaydi).
    - JSON bo'lmagan satr yoki `level` yo'q yozuv uchun qaror: bu yerda saqlanadi, chunki jimgina tashlab yuborish yo'qolgan xatoga olib keladi. Real tizimda bu siyosatni ongli tanlang.
  checklist:
    - "`redact` ichma-ich obyekt va massivlarda ishlaydi"
    - "Asl obyekt o'zgarmaydi, nusxa qaytadi"
    - "Daraja son bo'yicha solishtiriladi, `min` nomi songa aylantiriladi"
    - "JSON bo'lmagan satrlar tashlanmaydi, tartib saqlanadi"
---

## Muammo

Kechasi 03:10 da alert: `ingest-api` 503 qaytaryapti. Siz `kubectl logs` ochasiz va ko'rasiz:

```text
Error: connection refused
    at saveToDb (...)
timeout for device dev-13 after 3000ms
incoming request POST /devices/dev-7/points
```

To'rtta satr, to'rtta format, hech biri qaysi so'rovga tegishli ekanini aytmaydi. "Qaysi qurilma ko'proq xato oldi?" degan savol uchun `grep` va `awk` kerak, har bir yangi xabar matni uchun yangi regex. Ikkita pod'da bir vaqtda ishlayotgan yuzlab so'rovning satrlari aralashgan: `Error: connection refused` qaysi so'rovdan ekani noma'lum. Yana bir muammo: stack trace ko'p qatorli, shuning uchun log yig'ish tizimi uni to'rt alohida yozuvga bo'ladi.

Loglar odam uchun yozilgan, mashina uchun emas. Log'ning asosiy ishi tizimni production'da tushunish; buning uchun ular bir xil struktura, bitta so'rovning satrlarini birlashtiradigan identifikator va ruxsat etilmagan ma'lumotdan tozalik talab qiladi. Bu darsda strukturali (JSON) loglar, daraja tizimi, korrelyatsiya ID va xavfsizlik, keyin esa ularni Loki bilan so'rash ko'riladi. Loglarni yig'ish quvuri (Fluent Bit, Vector) 102-darsda.

## Asosiy g'oya

### Log hodisa, matn emas

Strukturali log har satrni bitta hodisa sifatida yozadi: kalit-qiymatlar to'plami, odatda bir qatorli JSON. `timeout for device dev-13 after 3000ms` o'rniga:

```json
{"level":50,"time":1797395556513,"service":"ingest-api","reqId":"req-9c01","deviceId":"dev-13","duration_ms":3000,"msg":"db write failed"}
```

Foydasi so'rov paytida ko'rinadi. `deviceId` va `duration_ms` alohida maydon: qurilma bo'yicha sanash, davomiylik bo'yicha filtrlash va guruhlash regex'siz bajariladi. Xabar matni o'zgarsa ham maydon nomlari qoladi, ya'ni ular log va qidiruv orasidagi shartnoma. Stack trace JSON ichidagi bitta maydon (`err.stack`), shuning uchun satr bo'linmaydi.

Twelve-Factor ilovasi (XI faktor) log'ni faylga emas, **stdout**'ga hodisalar oqimi sifatida yozadi va uni yo'naltirishni muhitga qoldiradi. Docker va Kubernetes'da stdout'ni konteyner runtime fayllarga yig'adi, yig'uvchi agent esa ularni markazga yuboradi (102-dars). Ilova log fayllarini aylantirmaydi, siqmaydi va yubormaydi.

### Daraja (level)

Daraja satrning jiddiyligi: u bir xil oqimda filtrlash va alert uchun. pino darajalari sonli: `trace` 10, `debug` 20, `info` 30, `warn` 40, `error` 50, `fatal` 60. Sonli bo'lgani uchun "kamida warn" filtri `level >= 40` bo'ladi. Default daraja `info`. Production'da `debug` o'chiq: Fastify namunasida bitta so'rov info'da 3-4 satr beradi, debug'da yana satr qo'shadi. Real o'lchov: ikkita so'rov info darajasida 7 satr, debug'da 9 satr yozdi. Haqiqiy tizimda har so'rov o'nlab debug satr yozsa, hajm bir necha barobar oshadi (narxi pastda).

Tavsiya qilinadigan ma'nolar: `error` - operatsiya muvaffaqiyatsiz bo'ldi va kimdir ko'rishi kerak; `warn` - noodatiy, lekin tizim bardosh berdi (retry, fallback); `info` - muhim biznes hodisalari (so'rov yakunlandi, deploy boshlandi); `debug` - ichki tafsilotlar, faqat tekshirish paytida yoqiladi. Xato darajasini toza saqlang: har 404 ni `error` qilsangiz, haqiqiy xatolar ichida yo'qoladi.

### Korrelyatsiya ID

Bitta so'rov bir nechta satr yozadi va bir nechta servisdan o'tadi. Ularni bog'laydigan identifikator **korrelyatsiya ID** (request ID). Fastify har so'rovga `reqId` beradi: `genReqId` funksiyasi bilan kiruvchi `x-request-id` sarlavhasidan olish yoki yangi yaratish mumkin. `req.log` shu `reqId` ni avtomatik har satrga qo'shadi. Qoida: bu ID ni chiquvchi so'rovlarda (baza emas, boshqa servislarga) sarlavhada uzating. Shunda `ingest-api`, `worker` va `dashboard` loglarida bitta `reqId` bir so'rovning butun yo'lini beradi.

Tracing (103-dars) bu g'oyani kengaytiradi: W3C `traceparent` sarlavhasi `trace_id` va `span_id` ni olib yuradi. Log'ga `trace_id` yozilsa, log satridan trace'ga va aksincha o'tish mumkin. OpenTelemetry log ma'lumot modelida ham TraceId va SpanId maydonlari bor; JSON log'da odatda `trace_id` va `span_id` nomlari ishlatiladi. Foydasi: "bu xato satri qaysi trace'ning qaysi qadamida" degan savolga bir bosish bilan javob.

## Chuqurroq: pino va Fastify

### Maydonlar va child logger

pino default yozadi: `level`, `time` (epoch millisekund), `pid`, `hostname`, `msg`. `base` opsiyasi `pid` va `hostname` o'rniga o'z maydonlaringizni beradi (`service`, `version`); metrikalar kabi, bu doimiy kontekstni har satrga qo'shadi, lekin Loki yoki yig'uvchi resurs atributlarini (pod, namespace) o'zi qo'shadi, shuning uchun `base`da faqat ilovaga xos narsa qoldiring. **Child logger** (`log.child({ reqId })`) doimiy maydonlarni bir marta bog'laydi: Fastify'da `req.log` aynan shunday child. `time` default `Date.now()` millisekundi, `timestamp: pino.stdTimeFunctions.isoTime` ISO satr beradi; son millisekund tejamliroq.

### mixin va kontekst

`mixin()` har log chaqiruvida ishlaydi va qaytargan maydonlarni qo'shadi. Uni `AsyncLocalStorage` bilan birlashtirib, `trace_id` kabi so'rov kontekstini kod bo'ylab uzatmasdan har satrga qo'shish mumkin:

```ts
const als = new AsyncLocalStorage<{ traceId?: string }>();
const app = Fastify({
  logger: {
    base: { service: "ingest-api", version: "1.8.2" },
    mixin() { const s = als.getStore(); return s ? { trace_id: s.traceId } : {}; },
    redact: { paths: ["deviceToken", "req.headers.authorization"], censor: "[REDACTED]" },
  },
  genReqId: (req) => String(req.headers["x-request-id"] ?? "req-" + randomUUID().slice(0, 8)),
});
app.addHook("onRequest", (req, reply, done) => {
  const tp = String(req.headers["traceparent"] ?? ""); // 00-<trace-id>-<span-id>-<flags>
  als.run({ traceId: tp.split("-")[1] }, done);
});
```

Qo'lda `traceparent` ni ajratish faqat namuna; real loyihada OpenTelemetry SDK context'ni o'zi boshqaradi va log'ga qo'shadi (104-dars).

### Sirlarni yashirish

`redact` opsiyasi yo'llar ro'yxati: bu yo'llardagi qiymatlar serializatsiya paytida almashtiriladi. Default `censor` qiymati `[Redacted]`, `remove: true` esa kalitni butunlay olib tashlaydi. Hujjat ogohlantiradi: yo'llarni hech qachon foydalanuvchi kiritishidan olmang. Muhim cheklov: faqat ro'yxatdagi yo'llar yashiriladi. Yangi maydon (`apiKey`) ro'yxatda bo'lmasa, sir chiqib ketadi. Shuning uchun uch qatlam: kodda sirlarni log'ga bermaslik, logger'da `redact`, va yig'ish quvurida ham maskalash (102-dars).

### Narx

Log hajmi to'g'ridan-to'g'ri pul va tezlik. Har satr serializatsiya (CPU), stdout'ga yozish, yig'ish, tarmoq va saqlash. pino bu yo'lni tez qilib quradi: `pino.destination` buferlab yozadi (`sync: false` default), og'ir transport'lar (masalan, chiroyli chop etish) esa alohida worker thread'da ishlaydi (`pino.transport`). Production'da pretty-print o'chiq bo'lsin: u faqat lokal ishlab chiqish uchun. Saqlash narxi laboratoriyada hisoblanadi.

## Misol: log'ni so'rash

### Laboratoriya: formatlar

`logs.parse` to'rt xil formatni taniydi. JSON va logfmt maydonlarga ajraladi, Nginx `combined` regex bilan, oddiy matn esa faqat `raw`:

```ops run
const { logs } = ops;
const lines = [
  logs.json({ level: "error", time: 1700000000000, msg: "db write failed", reqId: "req-9c01", deviceId: "dev-13", err_code: "ECONNREFUSED" }),
  'level=info msg="points accepted" dur=12ms reqId=req-8f3a',
  '10.0.0.7 - - [10/Oct/2026:13:55:36 +0000] "POST /devices/dev-7/points HTTP/1.1" 503 41 "-" "tracker/2.1"',
  "ERROR 2026-10-10 13:55:36 db write failed for device dev-13",
];
console.log(lines[0]);
ops.table(logs.parse(lines).map((r) => ({ format: r.format, level: r.level ?? "-", msg: r.msg!.slice(0, 28), maydonlar: Object.keys(r.fields).length })));
```

```text
{"level":50,"time":1700000000000,"pid":1,"hostname":"api-7d9f8c-x2k4p","reqId":"req-9c01","deviceId":"dev-13","err_code":"ECONNREFUSED","msg":"db write failed"}
 format   | level | msg                          | maydonlar
----------+-------+------------------------------+-----------
 json     | error | db write failed              | 8
 logfmt   | info  | points accepted              | 4
 combined | error | POST /devices/dev-7/points 5 | 10
 raw      | -     | ERROR 2026-10-10 13:55:36 db | 0
```

Birinchi satr pino ko'rinishida: `level` 50 (error), `time` millisekund, `msg` oxirida. Jadvalda JSON log 8 maydonga, logfmt 4 maydonga, Nginx 10 maydonga ajraldi. To'rtinchi satr matn: unda `ERROR` so'zi bor, lekin parser undan daraja, qurilma yoki vaqtni ajrata olmadi (`raw`, 0 maydon). Xuddi shu ma'lumot matn ko'rinishida qolganda uni o'qish uchun har bir xabar uchun alohida regex kerak.

### Laboratoriya: LogQL

Loki so'rovlar tili LogQL: avval stream selektor (`{app="api"}`, label'lar bo'yicha), keyin pipeline (`|= "matn"` qator filtri, `| json` parser, `| status >= 500` maydon filtri), va metrik funksiyalar (`count_over_time`, `rate`) `sum by (...)` bilan. Model 10 daqiqada 6025 qator (har so'rov pino JSON) hosil qiladi:

```ops run
const { logs } = ops;
const L = logs.generate({ duration: 600, rps: 10, seed: 3 });
console.log(L.length, "qator, 10 daqiqa");
console.log("xato matnlari bo'yicha (level=50):");
logs.query(L, 'sum by (msg) (count_over_time({namespace="prod"} | json | level="50" [10m]))').print();
console.log("5xx route bo'yicha:");
logs.query(L, 'sum by (route) (count_over_time({app="api"} | json | status >= 500 [10m]))').print();
const err = L.filter((e) => e.line.includes('"status":503')).pop()!;
const id = JSON.parse(err.line).reqId;
console.log("bitta so'rov:", id);
logs.query(L, `{namespace="prod"} |= "${id}" | json | line_format "{{.level}} {{.route}} {{.status}} {{.msg}}"`).print();
```

```text
6025 qator, 10 daqiqa
xato matnlari bo'yicha (level=50):
 series                        | value
-------------------------------+-------
 {msg="db connection refused"} | 85
 {msg="upstream timeout"}      | 103
5xx route bo'yicha:
 series               | value
----------------------+-------
 {route="/orders"}    | 27
 {route="/health"}    | 27
 {route="/users/:id"} | 16
 {route="/cart"}      | 25
bitta so'rov: req-6012
2023-11-14T22:23:18.150Z {app="api", duration_ms="52", hostname="api-7d9f8c-x2k4p", level="50", msg="upstream timeout", namespace="prod", pid="1", pod="api-7d9f8c-x2k4p", reqId="req-6012", route="/orders", status="503", time="1700000598150"} 50 /orders 503 upstream timeout
```

Birinchi ikki so'rov log'dan **metrika** yasadi: xato matni bo'yicha (85 ta `db connection refused`, 103 ta `upstream timeout`) va route bo'yicha. Bu "log orqali RED" usuli (99-dars): ilovada alohida metrika yo'q bo'lsa ham xatolar sonini olish mumkin, lekin metrikaga qaraganda qimmat (har so'rovda log o'qiladi). Oxirgi so'rov bitta `reqId` bo'yicha qator filtri. Chiqishda muhim narsa: `| json` **hamma maydonni label qilib qo'shadi** (`duration_ms`, `hostname`, `reqId`, `route`, `status` va boshqalar). Shuning uchun metrik so'rovda `sum by (...)` bilan faqat kerakli label'ni qoldirish shart, aks holda har noyob qiymat alohida natija qatori bo'ladi. Bu parse vaqtidagi label'lar, stream label'lari emas: ular indeksda saqlanmaydi.

### Laboratoriya: log narxi

Log hajmi 2000 satr/s, har satr 300 bayt, 30 kun saqlash. Loki faqat label'larni indekslaydi va chunk'larni siqadi, full-text tizim (Elasticsearch) esa matnni inverted index bilan saqlaydi. Stream'lar soni label qiymatlari ko'paytmasi. Ikkinchi variantda `req_id` (million qiymat) ham label qilingan:

```ops run
const { logs } = ops;
const base = { linesPerSec: 2000, bytesPerLine: 300, retentionDays: 30 };
const ok = logs.cost({ ...base, indexLabels: { app: 50, namespace: 5, pod: 40 } });
ok.print();
const bad = logs.cost({ ...base, indexLabels: { app: 50, namespace: 5, pod: 40, req_id: 1000000 } });
console.log("req_id label bilan:", bad.streams, "stream,", bad.warnings.length, "ogohlantirish");
```

```text
                                        | kuniga | 30 kun
----------------------------------------+--------+---------
 xom log                                | 51.8GB | 1.6TB
 Loki (siqish ~10x, faqat label indeks) | 5.2GB  | 155.5GB
 full-text indeks (x1.1, 1 replika)     | 114GB  | 3.4TB
aktiv stream'lar (label kombinatsiyalari): 10000
ogohlantirish: 10000 stream: Loki default max_global_streams_per_user=5000 dan ko'p - yuqori kardinallikli label (pod, user_id, reqId) ni label qilmang
Eslatma: koeffitsientlar model parametrlari (compression, fullTextOverhead); Loki'da qidiruv brute-force (chunk'larni o'qiydi), full-text'da tez lekin qimmat.
req_id label bilan: 10000000000 stream, 1 ogohlantirish
```

Xom log kuniga 51.8 GB, 30 kunda 1.6 TB. Modelda Loki siqish 10 barobar deb olingan, shuning uchun 155 GB; full-text indeks bilan ikki nusxada 3.4 TB. Bu modelning koeffitsientlari (siqish, indeks overhead), real raqam emas: aniq qiymat ma'lumot turiga bog'liq, o'zingizning log'ingizda o'lchang. Muhim xulosa boshqa: log hajmi satr soni x satr uzunligi x saqlash muddati, shuning uchun eng arzon log yozilmagan log. Ikkinchi variant `req_id` label bilan 10 milliard stream: bu Loki'da default stream limitidan (modelning ogohlantirishi) ancha yuqori. Loki'da ham cardinality muammosi bor, faqat metrikada emas, stream'lar sonida (98-dars).

### Real: Fastify 5.12.10 va pino 10.4.0

Endi real tizim. Kichik Fastify ilovasi (yuqoridagi konfiguratsiya) ikki so'rovni `app.inject` bilan qabul qiladi: `dev-7` muvaffaqiyatli, `dev-13` da baza ulanmaydi (`ECONNREFUSED`). Ikkala so'rovga `x-request-id` va `traceparent` sarlavhalari berilgan. Ikkinchi so'rovning hamma satrlari:

```bash
node app.js 2>/dev/null | jq -c 'select(.reqId=="req-9c01") | del(.time,.version)
  | if .err then .err.stack |= (split("\n")|.[0:2]|join(" | ")) else . end'
```

```text
{"level":30,"service":"ingest-api","reqId":"req-9c01","req":{"method":"POST","url":"/devices/dev-13/points","host":"localhost:80","remoteAddress":"127.0.0.1"},"msg":"incoming request"}
{"level":30,"service":"ingest-api","reqId":"req-9c01","trace_id":"4bf92f3577b34da6a3ce929d0e0e4736","deviceId":"dev-13","points":1,"deviceToken":"[REDACTED]","msg":"points accepted"}
{"level":50,"service":"ingest-api","reqId":"req-9c01","trace_id":"4bf92f3577b34da6a3ce929d0e0e4736","err":{"type":"Error","message":"connection refused","stack":"Error: connection refused |     at saveToDb (/tmp/l101/app.js:20:44)","code":"ECONNREFUSED"},"deviceId":"dev-13","msg":"db write failed"}
{"level":30,"service":"ingest-api","reqId":"req-9c01","trace_id":"4bf92f3577b34da6a3ce929d0e0e4736","res":{"statusCode":503},"responseTime":1.1444470000000138,"msg":"request completed"}
```

(`time` va `version` maydonlari `jq` bilan chiqarilgan, `stack` ikki qatorgacha qisqartirilgan.) To'rt satr: `reqId` hammasida bir xil. Bir nechta narsa e'tiborga loyiq. Birinchi, `deviceToken` `[REDACTED]` bilan almashgan (`redact` ishladi), kod esa `tok-secret-123` ni uzatgan edi. Ikkinchi, xato `err` obyektida: `type`, `message`, `code` va `stack` alohida maydon, ko'p qatorli stack bitta JSON qiymati. Uchinchi, `request completed` satri 503 holatda ham **info** (30) darajasida: Fastify javob kodiga qarab daraja o'zgartirmaydi, shuning uchun 5xx ni log darajasi bo'yicha emas, `res.statusCode` bo'yicha qidiring. To'rtinchi, `incoming request` satrida `trace_id` **yo'q**: Fastify bu satrni `onRequest` hook'laridan oldin yozadi va `AsyncLocalStorage` kontekst'i hali o'rnatilmagan. Bu real nuqson: `reqId` shu satrni hamma qolgan bilan bog'laydi, shuning uchun `reqId` asosiy bog'lovchi qoladi, `trace_id` esa qo'shimcha.

Bu satrlarni Loki 3.7.11 ga yuboramiz (konteyner `l101-loki`, port 3102, stream label'lari faqat `app` va `env`) va savollar beramiz:

```bash
# bitta so'rov: qator filtri bilan, keyin parser va format
{app="ingest-api"} |= "req-9c01" | json | line_format "{{.level}} {{.msg}} trace={{.trace_id}}"
# xato satrlari: parser va label filtri; har natijaning label soni
{app="ingest-api"} | json | level="50"
# log'dan metrika
sum by (msg) (count_over_time({app="ingest-api"} | json [1h]))
```

```text
50 db write failed trace=4bf92f3577b34da6a3ce929d0e0e4736
30 points accepted trace=4bf92f3577b34da6a3ce929d0e0e4736
30 incoming request trace=
30 request completed trace=4bf92f3577b34da6a3ce929d0e0e4736
{"labels":16,"reqId":"req-9c01","msg":"db write failed","lines":1}
db write failed	1
incoming request	2
points accepted	2
request completed	2
```

Birinchi so'rov (`|= "req-9c01"`) bitta so'rovning to'rt satrini qaytardi: korrelyatsiya ID bilan qidiruv indekssiz, qator filtri orqali ishladi. Ikkinchi so'rovda `| json | level="50"` natijasidagi bitta yozuvda **16 ta label** bor: Loki `err_stack`, `deviceId`, `reqId` va boshqa hamma maydonni label qildi (laboratoriya modelidagi qoida real Loki'da ham shunday). Bular so'rov vaqtidagi label'lar, saqlanadigan stream label'lari emas: stream label'lari `/loki/api/v1/labels` da faqat `app`, `env` va Loki o'zi qo'shgan `service_name`. Uchinchi so'rov log'dan sanash: `db write failed` 1, qolganlari 2 ta. Ikkita so'rov bor, shuning uchun `incoming request` ikki marta.

Birinchi chiqishda ikkita real kuzatuv bor. Qatorlar tartibi: `db write failed` birinchi turibdi. Sabab: uch satr bir xil millisekundda (`1797395556513`) yozilgan va Loki shu vaqtli satrlar orasida yozilgan tartibni kafolatlamaydi. pino `time` millisekund aniqlikda, yuqori tezlikdagi kodda bir necha satr bir ms'ga tushadi, shuning uchun xatolarni "qaysi biri oldin" deb faqat vaqtga qarab sharhlamang. Ikkinchi, `incoming request` satrida `trace=` bo'sh: bu yuqorida ko'rilgan hook tartibining natijasi.

### Mashq: redact va daraja filtri

Ikkita yordamchini o'zingiz yozing: ichma-ich obyektlarda sirlarni almashtiruvchi `redact` va son bo'yicha daraja filtri `atLeast`.

```ops run
const LEVELS: Record<string, number> = { trace: 10, debug: 20, info: 30, warn: 40, error: 50, fatal: 60 };

// Nusxani qaytaring: keys'dagi kalit qiymatlari "[REDACTED]" ga almashsin, istalgan chuqurlikda.
function redact(value: any, keys: string[]): any {
  // TODO: ichma-ich obyekt va massivlar; asl obyektni o'zgartirmang
  for (const k of keys) if (value && typeof value === "object" && k in value) value[k] = "[REDACTED]";
  return value;
}

// JSON satrlardan level >= min bo'lganlarini qoldiring; JSON bo'lmagan satrlar saqlanadi.
function atLeast(lines: string[], min: string): string[] {
  // TODO
  return lines.filter((l) => String(JSON.parse(l).level) >= String(min));
}

const rec = { msg: "login", user: { name: "ali", password: "p1", tokens: [{ token: "t1" }] } };
console.log(JSON.stringify(redact(rec, ["password", "token"])));
console.log(atLeast(['{"level":30,"msg":"a"}', '{"level":50,"msg":"b"}'], "warn"));
```

```ops test
check("birinchi darajadagi kalit almashadi", () => redact({ a: 1, password: "x" }, ["password"]).password === "[REDACTED]");
check("ichma-ich obyekt va massiv elementi", () => {
  const r = redact({ user: { tokens: [{ token: "t1", id: 1 }] } }, ["token"]);
  return r.user.tokens[0].token === "[REDACTED]" && r.user.tokens[0].id === 1;
});
check("asl obyekt o'zgarmaydi", () => {
  const src = { user: { password: "p" } };
  redact(src, ["password"]);
  return src.user.password === "p";
});
check("kalit nomi aynan mos (katta-kichik harf farqlanadi)", () => redact({ Password: "x" }, ["password"]).Password === "x");
check("primitiv qiymat va null o'zgarishsiz", () => redact("matn", ["a"]) === "matn" && redact(null, ["a"]) === null);
check("atLeast: warn va undan yuqori, JSON bo'lmagan satr saqlanadi", () => {
  const r = atLeast(['{"level":30,"msg":"a"}', '{"level":40,"msg":"w"}', '{"level":60,"msg":"f"}', "plain"], "warn");
  return r.length === 3 && r[0].includes('"w"') && r[2] === "plain";
});
check("atLeast: info bo'yicha 10 va 100 darajali satrlar", () => {
  const r = atLeast(['{"level":100,"msg":"x"}', '{"level":10,"msg":"t"}', '{"level":30,"msg":"i"}'], "info");
  return r.length === 2 && r[0].includes('"x"') && r[1].includes('"i"');
});
```

## Qachon qo'llamaslik kerak

- **Hamma narsani log qilmang.** Har satr pul va tezlik. Har so'rov uchun o'nlab `info` satr yozish o'rniga bitta yakuniy satr (`request completed`: route, status, davomiylik, `reqId`) yetarli. Hisoblagich kerak bo'lsa, u metrika (94-dars).
- **Log'ni metrika o'rniga ishlatmang.** Xato ulushi va p99 uchun metrika arzon va tez; log orqali sanash har so'rovda butun oynani o'qiydi. Log metrika bilan to'ldiriladi: metrika "nima buzildi", log "nega".
- **Sirlar va shaxsiy ma'lumotni log'ga yozmang.** `redact` oxirgi to'siq, birinchisi emas. Parol, token, karta raqami, to'liq email va telefon log'ga tushmasin. Log ko'p odam va tizimga ochiq va uzoq saqlanadi.
- **Label'ga so'rov ma'lumotini qo'ymang.** `reqId`, `user_id`, `deviceId` Loki label'i emas, log qatori maydoni. Label'lar kam va chegaralangan: `app`, `namespace`, `env`, ba'zan `level`.
- **Vaqtga sabab-oqibat uchun tayanmang.** ms aniqlik va soat farqlari tufayli bir xil vaqtli satrlar tartibi kafolatlanmaydi. Ketma-ketlik uchun tracing (103-dars).
- **Pretty-print'ni production'da yoqmang.** U faqat lokal ishlab chiqish uchun: JSON qayta formatlanadi, tezlik pasayadi va yig'uvchi agent uni o'qiy olmaydi.

## Production'da

- **Format.** Hamma servis bir xil JSON schema: `level` (son), `time`, `msg`, `service`, `reqId`, `trace_id`. Maydon nomlari kelishilgan va hujjatlangan bo'lsin; bir servisda `reqId`, boshqasida `request_id` bo'lsa korrelyatsiya buziladi.
- **ID uzatish.** Kiruvchi `x-request-id` va `traceparent` ni qabul qiling, chiquvchi so'rovlarga qo'shing. Navbat xabarlarida ham ID'ni uzating (`worker` uchun), aks holda zanjir `ingest-api` va `worker` orasida uziladi.
- **Daraja.** Production'da `info`, o'zgartirish deploy'siz (env o'zgaruvchi yoki runtime'da) bo'lsin: tekshirish paytida bitta pod'ni `debug` ga o'tkazish mumkin. Xato darajasi aniq: foydalanuvchi xatosi (4xx) `warn` yoki `info`, ilova xatosi `error`.
- **Sirlar.** `redact` yo'llarini kodda ro'yxatlang, yangi maydon qo'shilganda ro'yxatni ko'rib chiqing. Yig'ish quvurida ikkinchi maskalash qatlami.
- **Signal.** `error` darajali satrlar soni (`sum(count_over_time({app="ingest-api"} | json | level="50" [5m]))`) kutilmagan o'sishi, yoki log hajmi (`bytes_over_time`) kunlik o'sishi. Alert asosan metrikada, log orqali alert faqat metrika bo'lmaganda.
- **Stream'lar.** Loki'da stream soni (label kombinatsiyalari) va ingest limitlariga qarang; label'lar kam, qiymatlari chegaralangan.
- **Checklist.** (1) JSON, (2) sonli daraja, (3) `reqId` har satrda, (4) `trace_id` mavjud, (5) `redact`, (6) stdout'ga yozish, (7) label'larda so'rov ma'lumoti yo'q.

## Xulosa

- Strukturali (JSON) log har satrni hodisa sifatida yozadi: maydon bo'yicha filtrlash, sanash va guruhlash regex'siz ishlaydi; stdout'ga yoziladi, yig'ish muhitga qoldiriladi.
- pino darajalari sonli (trace 10 ... fatal 60), shuning uchun `level >= 40` filtri ishlaydi; production'da `info`, `debug` esa vaqtincha.
- Korrelyatsiya ID (`reqId`) bitta so'rovning hamma satrlarini bog'laydi va servislar orasida sarlavha bilan uzatiladi; `trace_id` logni tracing'ga bog'laydi. `mixin` va `AsyncLocalStorage` kontekstni qo'shadi, lekin hook tartibi tufayli ba'zi satrda (`incoming request`) bo'lmasligi mumkin.
- `redact` sirlarni logger darajasida yashiradi, lekin faqat ro'yxatdagi yo'llarni; uni kodda va yig'ish quvurida tekshirish bilan to'ldiring.
- Loki'da label'lar kam bo'lishi kerak; `reqId` ni `|=` yoki `| json` bilan qidiring. `| json` hamma maydonni label qiladi, metrik so'rovda `sum by` ishlating.
- Log narxi satrlar soni x hajm x saqlash muddati; bir xil millisekunddagi satrlarning tartibi kafolatlanmaydi.
