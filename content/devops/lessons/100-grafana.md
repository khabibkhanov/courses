---
n: 100
slug: grafana
title: "Grafana: dashboard dizayni"
summary: "Dashboard nima uchun kerak va nega ko'pchilik dashboard'lar ishlamaydi: panel to'plami emas, savollarga javob beruvchi hikoya. Dars RED va USE'ni dashboard tartibiga aylantiradi (tepada foydalanuvchi alomati, pastda resurs sababi), template variable'lar bilan dashboard sprawl'ni oldini oladi va `$__rate_interval` formulasini real Grafana 13.4.0 + Prometheus 3.17.0 da tekshiradi: data source'ning scrape interval sozlamasi rate oynasini 20 soniyadan 1 daqiqagacha o'zgartiradi. Provisioning orqali dashboard JSON'ni kodda saqlash, panel so'rovlari narxi va noto'g'ri oyna tanlash xavfi laboratoriyada ko'rsatiladi; mashqda `$__rate_interval` hisobi va panel so'rovi linter'i."
duration: 55
sources:
  - id: grafana-dashboards
    note: "Dashboard best practices: maturity modeli, RED va USE strategiyalari, variable'lar bilan sprawl'ni kamaytirish, version control, alert'dan dashboard'ga havola"
  - id: grafana-docs
    note: "Prometheus data source: template variables, $__rate_interval formulasi va scrape interval sozlamasi, provisioning, query variable"
quiz:
  - q: "Grafana'da panel kengligi tufayli `$__interval` 30 s, data source'ning Scrape interval sozlamasi 15 s. `$__rate_interval` qanchaga teng bo'ladi?"
    options:
      - "30 s, chunki `$__rate_interval` doim `$__interval` ga teng"
      - "45 s, chunki `$__interval` + scrape interval = 30 s + 15 s"
      - "60 s, chunki `max($__interval + scrape, 4 * scrape)` = 60 s"
      - "15 s, chunki rate oynasi data source scrape interval'iga teng olinadi"
    answer: 2
    explain: "Formula: max($__interval + scrape_interval, 4 * scrape_interval). Birinchi had 30 + 15 = 45 s, ikkinchisi 4 x 15 = 60 s, kattasi 60 s. Ikkinchi had oynada kamida to'rt namuna bo'lishini kafolatlaydi. 45 s faqat birinchi had, 15 s esa oynaga atigi bitta namuna sig'adi va rate() ishlamaydi."
  - q: "Prometheus har 60 s da scrape qiladi, lekin data source'ning Scrape interval sozlamasi default 15 s qolgan. Panel `rate(x[$__rate_interval])` ishlatadi. Kichik panelda grafik bo'sh, kattaroq oynada qiymat bor. Nega?"
    options:
      - "Grafana interval'ni 15 s deb oynani kichik tanlaydi va unga ikkita namuna sig'maydi"
      - "Prometheus 60 s oraliqdagi namunalarni eskirgan deb hisoblab, panelga yubormaydi"
      - "`$__rate_interval` faqat 15 s scrape bilan ishlaydi, boshqa qiymatda bo'sh qaytadi"
      - "Kichik panelda piksel kam, shuning uchun Grafana nuqtalarni chizmay tashlab ketadi"
    answer: 0
    explain: "Real tekshiruvda ikkita data source (5 s va default 15 s) bir so'rovga turli oyna berdi (20 s va 1 daqiqa). Haqiqiy interval sozlamadan katta bo'lsa oyna ikkita namunani ushlamaydi va rate() bo'sh qaytadi. Laboratoriyada 60 s scrape'da [30s] 0 qator, [2m] 1 qator berdi."
  - q: "Dashboard'dagi xato ulushi grafigi `[30m]` oynasi bilan yig'ilgan. Soat 10:30 da 90 soniya davom etgan 40% xato bo'ldi. Grafik nimani ko'rsatadi?"
    options:
      - "40% atrofidagi cho'qqi, chunki rate() har nuqtada o'sha lahzadagi tezlikni ko'rsatadi"
      - "Xato umuman ko'rinmaydi, chunki rate() oynadan juda qisqa hodisalarni hisobga olmaydi"
      - "40% li cho'qqi ko'rinadi, faqat u grafikda 30 daqiqaga cho'zilgan tekislik bo'lib turadi"
      - "Cho'qqi deyarli yo'qoladi: uzun oyna qisqa portlashni 30 daqiqaga yoyadi"
    answer: 3
    explain: "rate() oynadagi o'rtacha tezlikni beradi. 90 s portlash 30 daqiqalik oynada kichik ulush: lab natijasi 1 daqiqada 0.404, 5 daqiqada 0.077, 30 daqiqada 0.013. Shuning uchun alomat panellari `$__rate_interval` bilan ishlaydi (oyna zoom'ga moslashadi), qattiq `[30m]` esa faqat trend uchun."
  - q: "Yangi dashboard uchun eng yaxshi tartib qaysi?"
    options:
      - "Eng ko'p series'li panellarni tepaga qo'yish, chunki ular eng ko'p ma'lumot beradi"
      - "Tepada foydalanuvchi alomati (RED), pastda resurslar (USE), bir xil vaqt o'qi va birliklar bilan"
      - "Har resurs uchun alohida USE dashboard'i, RED panellari esa faqat alert'larda qoladi"
      - "Barcha servislarni 80 panelli bitta dashboard'ga yig'ish, shunda hech narsa qolib ketmaydi"
    answer: 1
    explain: "Grafana best practices: RED foydalanuvchi tajribasining proksisi, USE esa sabablarni ko'rsatadi; satrlar tartibi ma'lumot oqimiga mos bo'lishi kerak. Odam avval 'yomonmi?' ni ko'radi, keyin 'nega?' ga tushadi. Panellar ko'p bo'lsa hikoya yo'qoladi, alert'dan dashboard'ga havola esa uni darrov to'g'ri joyga olib boradi."
  - q: "Jamoa har yangi servis uchun eski dashboard'ni nusxalab, bir-ikki panelni o'zgartiradi. Ikki yildan keyin 140 dashboard bor. Grafana hujjati bunga qanday nom beradi va nima yordam beradi?"
    options:
      - "Dashboard drift deyiladi; Grafana'ni yangilab turish nusxalarni avtomatik birlashtiradi"
      - "Provisioning deyiladi; har servisga alohida JSON nusxasini git'da saqlash yordam beradi"
      - "Dashboard sprawl; query variable'lar, git'dagi JSON va tozalash yordam beradi"
      - "Cardinality portlashi; metrikalar sonini kamaytirish dashboard'larni ham kamaytiradi"
    answer: 2
    explain: "Dashboard sprawl - nazoratsiz o'sish: nusxalab bitta narsani o'zgartirish eng oddiy sababi. Variable'lar (`job`, `route`), version control'dagi JSON va davriy tozalash uni cheklaydi. Cardinality (98-dars) metrikalar haqida, dashboard sonini kamaytirmaydi."
  - q: "`$route` variable'i multi-value va Include All yoqilgan. Panelda `route=~\"$route\"`. Variable'da Custom all value `.+` berilgan. Bu nima uchun kerak?"
    options:
      - "All uzun regex bo'lib ketmasligi uchun: `.+` hammasini qisqa ifodalaydi"
      - "Route nomlari so'rovda ko'rinib qolmasligi uchun: `.+` ularni yashirib yuboradi"
      - "Prometheus indeksni chetlab o'tishi uchun: `.+` selektorni umuman o'chirib qo'yadi"
      - "Label'i bo'sh qatorlar ham All'ga kirishi uchun: `.+` bo'sh qiymatga ham mos keladi"
    answer: 0
    explain: "Default holatda All barcha qiymatlarni regex alternation sifatida kengaytiradi. Custom all value uni `.+` ga almashtiradi: so'rov qisqa, yangi qiymatlar avtomatik kiradi. Kamchilik: `.+` bo'sh label'li qatorlarni qamramaydi. Tezlik haqidagi fikr noto'g'ri, regex selektor baribir indeksdan o'tadi."
  - q: "Qaysi biriga PagerDuty alert'i qo'yish to'g'ri va dashboard unga qanday bog'lanadi?"
    options:
      - "Event loop utilization 0.8 dan oshishiga; dashboard havolasi shart emas, sabab alert'ning o'zida ko'rinadi"
      - "Barcha USE panellariga, chunki ular sababni ko'rsatadi; har alert o'z resurs panelining havolasini oladi"
      - "Hech biriga: alert Prometheus'da, dashboard Grafana'da turadi, shuning uchun ularni bir-biriga bog'lab bo'lmaydi"
      - "RED alomatiga (xato ulushi yoki p99 SLO buzilishi); alert annotation'ida servis dashboard'iga havola ham turadi"
    answer: 3
    explain: "Grafana qo'llanmasiga ko'ra alert alomatga qo'yiladi (RED), sabab (USE) esa diagnostika uchun. Ko'p dashboard alert bilan bog'lanishi kerak: shunda odam 'qaysi dashboard' deb qidirmaydi. Utilization'ga uyg'otuvchi alert foydalanuvchi sezmagan holatda ham uyg'otadi (alert fatigue, 108-dars)."
task:
  title: "$__rate_interval hisobi va panel so'rovi linter'i"
  prompt: |
    Ikkita funksiya yozing:

    - `rateInterval(intervalSec, scrapeSec)` - Grafana formulasi: `max(interval + scrape, 4 * scrape)`, soniyada.
    - `lintExpr(expr)` - PromQL panel so'rovi (satr) uchun topilgan muammolar kodlari ro'yxati (tartib: quyidagi tartibda):
      - `"fixed-range"`: `rate(` yoki `increase(` ichida qattiq oyna (`[5m]`, `[30s]`, `[1h]` kabi raqam + birlik) ishlatilgan. `[$__rate_interval]` va boshqa o'zgaruvchilar muammo emas.
      - `"missing-le"`: `histogram_quantile(` bor, lekin so'rovda `le` so'zi yo'q (bucket'lar `sum by (le, ...)` bilan yig'ilishi shart).
      - `"raw-counter"`: `_total` bilan tugaydigan metrika `rate(`, `irate(`, `increase(` yoki `sum(rate(` ichida emas, ya'ni so'rovda bu funksiyalardan hech biri yo'q.

    Natija: kodlar massivi, muammo bo'lmasa bo'sh massiv. Starter hamma narsani to'g'ri deb qaytaradi va formulada `4 * scrape` ni hisobga olmaydi.
  lang: ts
  starter: |
    // Grafana: $__rate_interval = max($__interval + scrape, 4 * scrape), soniyada.
    function rateInterval(intervalSec: number, scrapeSec: number): number {
      // TODO: ikkinchi had (4 * scrape) ni ham hisobga oling
      return intervalSec + scrapeSec;
    }

    // Panel so'rovidagi muammolar kodlari: "fixed-range", "missing-le", "raw-counter".
    function lintExpr(expr: string): string[] {
      const problems: string[] = [];
      // TODO
      return problems;
    }

    console.log(rateInterval(15, 15), rateInterval(60, 15));
    console.log(lintExpr("rate(http_requests_total[5m])"));
    console.log(lintExpr("histogram_quantile(0.99, rate(x_bucket[$__rate_interval]))"));
  solution: |
    // Grafana: $__rate_interval = max($__interval + scrape, 4 * scrape), soniyada.
    function rateInterval(intervalSec: number, scrapeSec: number): number {
      return Math.max(intervalSec + scrapeSec, 4 * scrapeSec);
    }

    // Panel so'rovidagi muammolar kodlari: "fixed-range", "missing-le", "raw-counter".
    function lintExpr(expr: string): string[] {
      const problems: string[] = [];
      if (/\b(rate|increase)\s*\([^()]*\[\d+(\.\d+)?(ms|s|m|h|d|w|y)\]/.test(expr)) problems.push("fixed-range");
      if (/histogram_quantile\s*\(/.test(expr) && !/\ble\b/.test(expr)) problems.push("missing-le");
      if (/_total\b/.test(expr) && !/\b(rate|irate|increase)\s*\(/.test(expr)) problems.push("raw-counter");
      return problems;
    }

    console.log(rateInterval(15, 15), rateInterval(60, 15));
    console.log(lintExpr("rate(http_requests_total[5m])"));
    console.log(lintExpr("histogram_quantile(0.99, rate(x_bucket[$__rate_interval]))"));
  solutionNotes: |
    - Formulaning ikkinchi hadi (`4 * scrape`) oynada kamida to'rt namuna bo'lishini kafolatlaydi. Panel katta bo'lganda `$__interval` kichik (masalan 5 s), lekin oyna baribir 4 scrape'dan kam bo'lmaydi. Ikkala qiymatning kattasi olinadi.
    - Qattiq oyna regexi `rate(` yoki `increase(` dan keyin `[`raqam birlik`]` ni qidiradi. `[$__rate_interval]` raqam bilan boshlanmagani uchun mos kelmaydi. `[^()]*` oraliqda ichki qavs bo'lmasligini ta'minlaydi (oddiy selektorlar uchun yetarli, murakkab ifodalar uchun to'liq PromQL parser kerak).
    - `histogram_quantile` uchun `le` label'i `\ble\b` bilan so'z chegarasida qidiriladi: `rate`, `sum by (route)` kabilar tasodifan mos kelmaydi. Aks holda bucket'lar yig'ilib ketadi va natija mazmunsiz.
    - `_total` metrikasini funksiyasiz chizish (counter'ning xom qiymati) har restartda tushadigan va doim o'sadigan grafik beradi. Linter faqat oddiy holatni tutadi, bu haqiqiy review o'rnini bosmaydi.
  checklist:
    - "`rateInterval` ikkala hadning kattasini qaytaradi"
    - "Qattiq oyna faqat rate() va increase() ichida aniqlanadi, `$__rate_interval` muammo emas"
    - "`histogram_quantile` uchun `le` yo'qligi tutiladi"
    - "Funksiyasiz `_total` metrikasi tutiladi, kodlar belgilangan tartibda qaytadi"
---

## Muammo

`ingest-api` jamoasida Grafana'ni hamma biladi: o'ttiztadan ortiq dashboard. "ingest-api (yangi)", "ingest-api (eski)", "ingest-api prod kopiya 2". Soat kechasi 3 da alert keladi, siz dashboard ochasiz va 40 ta panel ko'rasiz: ikkita grafik qizil, qolgani chiziqlar. Qaysi biri sabab, qaysi biri oqibat, noma'lum. Panel nomlari "requests", "requests2", "latency avg".

Yana bir holat: grafikda xato ulushi doim nolga yaqin, lekin mijozlar shikoyat qilgan 90 soniyalik portlash grafikda ko'rinmaydi, chunki panelda `rate(...[30m])` yozilgan. Yoki aksincha: panelni kichraytirsangiz grafik bo'shab qoladi, chunki rate oynasi ikkita namunani ushlamaydi.

Bular Grafana xatosi emas. Dashboard odam uchun ma'lumot taqdim etish vositasi va uning dizayni, rate oynasi kabi mayda qarorlar, o'qiladigan hikoya yoki shovqin hosil qiladi. Bu darsda dashboard tuzilishi (nimani tepaga qo'yish), oyna va variable qoidalari, hamda dashboard'ni kod sifatida saqlash ko'riladi.

## Asosiy g'oya

### Dashboard savolga javob beradi

Yaxshi dashboard bitta savolga javob beradi: "bu servis hozir yaxshimi, yomon bo'lsa nega?" Panellar tasodifiy to'plam emas, hikoya. Grafana'ning best practices hujjati dashboard'larni maturity bo'yicha ajratadi: eng quyi daraja "hamma narsa bir joyda, nomsiz", yuqorisi esa observability strategiyasiga (RED, USE) asoslangan, ierarxik, variable'li va version control'dagi dashboard'lar.

99-darsda o'rganilgan ikki strategiya shu yerda tartibga aylanadi. Hujjat bunday ifodalaydi: USE mashinalar qanchalik "baxtli" ekanini, RED esa foydalanuvchilar qanchalik baxtli ekanini aytadi; USE sabablarni, RED alomatlarni ko'rsatadi. Tartib shundan kelib chiqadi:

1. **Tepada RED** (foydalanuvchi alomati): rate, xato ulushi va p99. Stat panellar tepada, kattaligi bilan ko'zga tashlanadi, thresholds bilan rangli (yashil, to'q sariq, qizil).
2. **Keyin RED, route bo'yicha** (chap tomondan o'ngga: rate, errors, duration). Muammo qaysi route'da ekani darhol ko'rinadi.
3. **Pastda USE** (sabab): event loop utilization va lag, CPU, xotira, pool saturation.
4. **Bir xil vaqt o'qi** hamma panelda, birliklar to'g'ri (`s`, `percentunit`, `reqps`).

Hujjat yana bir qoidani beradi: bir turdagi narsalarni solishtiring ("compare like to like"). 5 so'rov/s va 5000 so'rov/s servis bitta grafikda bo'lmasin: kichigi chiziqqa aylanadi. Ranglar ma'noli bo'lsin (qizil faqat yomon holatda) va o'qlar normallashtirilgan (CPU yadro soniga bo'lingan foiz).

### Variable'lar va sprawl

Dashboard sprawl, ya'ni nazoratsiz ko'payish, har servis uchun alohida nusxa qilishdan boshlanadi. Davosi template variable'lar: `job` va `route` kabi **query variable** Prometheus'dan qiymatlarni oladi (`label_values(http_request_duration_seconds_count, job)`) va bitta dashboard hamma servis uchun ishlaydi. Variable tanlash yo'nalishli ko'rishni ham beradi: odam tasodifan emas, aniq servisga qaraydi. Alert'lar dashboard'ga havola beradi (annotation'dagi URL, `var-job=ingest-api` bilan), shuning uchun ko'p dashboard "ochiq qidirish" emas, "alertdan kelinadigan" bo'ladi.

Multi-value variable `$route` da "All" tanlansa, Grafana default bo'yicha barcha qiymatlarni `(a|b|c)` regex'iga ochadi. Qiymatlar ko'p yoki tez-tez o'zgarsa bu qulay emas: **Custom all value** sifatida `.+` berilsa so'rov qisqa qoladi va yangi qiymatlar avtomatik qamraladi.

## Chuqurroq: $__rate_interval, provisioning va so'rovlar narxi

### Nega `$__rate_interval`

`rate()` (96-dars) oynadagi namunalardan hisoblaydi va kamida ikkita namuna kerak. Grafana grafik uchun nuqtalar orasidagi qadamni (`$__interval`, panel kengligi va vaqt oralig'idan hisoblanadi) o'zi tanlaydi. Agar `rate(x[$__interval])` ishlatilsa va qadam scrape interval'dan kichik bo'lsa, oyna ikkita namunani ushlamaydi va natija bo'sh. `$__rate_interval` shu uchun bor:

```
$__rate_interval = max($__interval + scrape_interval, 4 * scrape_interval)
```

Bu Grafana hujjatidagi formula. Ikkinchi had oynada kamida to'rtta namuna bo'lishini ta'minlaydi (bitta scrape yo'qolsa ham rate hisoblanadi). `scrape_interval` sifatida avval so'rovdagi **Min step**, bo'lmasa data source'ning **Scrape interval** sozlamasi ishlatiladi. Hujjat ogohlantiradi: sozlama Prometheus'dagi haqiqiy interval bilan mos bo'lishi shart, aks holda oyna noto'g'ri bo'ladi. Qattiq oyna (`[5m]`) ham yaxshi emas: har zoom darajasida o'zgarmaydi, qisqa vaqt oralig'ida ortiqcha silliqlaydi, uzun oraliqda esa qadamdan kichik bo'lib qoladi. Recording rule va alert qoidalarida esa `$__rate_interval` ishlamaydi (panel yo'q): u yerda qattiq oyna ishlatiladi.

### Dashboard kod sifatida

Brauzerda qo'lda tuzilgan dashboard Grafana ma'lumotlar bazasida yashaydi: kim o'zgartirgani ko'rinmaydi, qayta tiklab bo'lmaydi. Yetuk jamoalar dashboard JSON'ni git'da saqlaydi va **provisioning** bilan yuklaydi: Grafana ishga tushganda katalogdagi YAML va JSON fayllarni o'qiydi. Data source ham shunday. Hujjat "brauzerda tahrirlamaslik, viewerlar variable bilan ko'rishni o'zgartiradi" yondashuvini yuqori darajaga qo'yadi. Dashboard'larni kod bilan generatsiya qilish uchun kutubxonalar bor (Grafana Foundation SDK, grafonnet, grafanalib): ular bir xil pattern va uslubni kafolatlaydi.

### Har panel bu so'rov

Dashboard ochilganda har panel Prometheus'ga so'rov yuboradi, `refresh: 10s` bo'lsa har 10 soniyada. 12 panel va 5 ochiq brauzer 6 so'rov/s beradi, 50 panel va 20 odam 100 so'rov/s: bularning har biri oynadagi barcha mos qatorlarni o'qiydi. Shuning uchun ikki qoida bor: cardinality (98-dars) nazorat ostida bo'lsin va og'ir aggregatsiyalar (`sum by (le, route)` ustidagi `histogram_quantile`) recording rule'ga olinsin. Dashboard'dagi so'rovlar qancha qatorga tegishini Prometheus'ning query log'i yoki `/api/v1/status/tsdb` ko'rsatadi.

## Misol: oyna tanlash va real Grafana

### Laboratoriya: oyna va portlash

Model: 15 soniyalik scrape, 30 daqiqada 90 soniya davom etgan portlash (shu vaqtda 40% xato). Xuddi shu so'rovning uchta oynasidagi cho'qqi qiymati:

```ops run
const { prom } = ops;
const db = new prom.TSDB();
// 15 s scrape, 1 soat; 1800-1890 s oralig'ida 90 s davom etgan xato portlashi
const spike = (t: number) => t >= 1800 && t < 1890;
db.add("http_requests_total", { job: "api", status: "500" }, prom.gen.counter({ start: 0, end: 3600, step: 15, seed: 1, rate: (t) => (spike(t) ? 8 : 0.1) }));
db.add("http_requests_total", { job: "api", status: "200" }, prom.gen.counter({ start: 0, end: 3600, step: 15, seed: 2, rate: (t) => (spike(t) ? 12 : 40) }));
const ratio = (w: string) => `sum(rate(http_requests_total{status="500"}[${w}])) / sum(rate(http_requests_total[${w}]))`;
const peak = (w: string) => {
  const r: any = prom.queryRange(db, ratio(w), { start: 1700, end: 2300, step: 15 });
  return Math.max(...r.result[0].values.map((p: any) => +p[1]));
};
ops.table([
  { oyna: "[1m]", "xato ulushi cho'qqisi": peak("1m").toFixed(3) },
  { oyna: "[5m]", "xato ulushi cho'qqisi": peak("5m").toFixed(3) },
  { oyna: "[30m]", "xato ulushi cho'qqisi": peak("30m").toFixed(3) },
]);
// scrape 60 s, lekin panel [30s] oynasidan foydalanadi: rate() ikki namuna topolmaydi
const slow = new prom.TSDB();
slow.add("x_total", {}, prom.gen.counter({ start: 0, end: 1800, step: 60, seed: 3, rate: 5 }));
const n = (w: string) => (prom.query(slow, `rate(x_total[${w}])`, 1500) as any).result.length;
console.log("scrape 60s: [30s] ->", n("30s"), "qator, [2m] ->", n("2m"), "qator, [4m] ->", n("4m"), "qator");
```

```text
 oyna  | xato ulushi cho'qqisi
-------+-----------------------
 [1m]  | 0.404
 [5m]  | 0.077
 [30m] | 0.013
scrape 60s: [30s] -> 0 qator, [2m] -> 1 qator, [4m] -> 1 qator
```

Bir xil ma'lumot, uch xil javob: 1 daqiqalik oyna 40.4% ni ko'rsatadi, 5 daqiqalik 7.7% ni, 30 daqiqalik 1.3% ni. Portlash yo'qolmagan, uni oyna yoyib yuborgan. Alert qoidasida oyna alert maqsadiga qarab tanlanadi, dashboard'da esa `$__rate_interval` zoom'ga moslashadi: 15 daqiqalik ko'rinishda qisqa oyna, 7 kunlik ko'rinishda uzun. Ikkinchi qator teskari holat: 60 soniyalik scrape'da 30 soniyalik oyna bitta namuna ham ikkitasini ushlamaydi va `rate()` 0 qator qaytaradi. Panel "No data" ko'rsatadi, garchi ma'lumot Prometheus'da bor.

### Real: Grafana 13.4.0 va Prometheus 3.17.0

Endi real tizim. Grafana 13.4.0 konteyneri `l100-grafana` (`mirror.gcr.io/grafana/grafana`, port 3101) Prometheus 3.17.0 ga ulangan. Ikkita data source provisioning bilan yaratilgan: `Prometheus` (scrape interval **5s**, bu Prometheus'dagi haqiqiy qiymat) va `Prometheus-default` (sozlama o'zgartirilmagan, Grafana OSS default'i 15 s). Konfiguratsiya:

```yaml
apiVersion: 1
datasources:
  - name: Prometheus
    uid: prom
    type: prometheus
    access: proxy
    url: http://localhost:19098
    isDefault: true
    jsonData:
      timeInterval: 5s
  - name: Prometheus-default
    uid: prom-default
    type: prometheus
    access: proxy
    url: http://localhost:19098
```

Dashboard JSON fayli `ingest.json` boshqa providerda (`type: file`) o'qiladi. Provisioning to'g'ri ishlaganini Grafana API tasdiqlaydi:

```bash
A="-s -u admin:l100pass"
curl $A localhost:3101/api/search | jq -c '.[]|{uid,title,type}'
curl $A localhost:3101/api/dashboards/uid/ingest-red-use | jq -c '{panels:(.dashboard.panels|length), vars:[.dashboard.templating.list[].name], provisioned:.meta.provisioned}'
curl -s -u admin:l100pass -G localhost:3101/api/datasources/uid/prom/resources/api/v1/label/route/values --data-urlencode 'match[]=http_request_duration_seconds_count{job="l99-app"}' | jq -c .
```

```text
{"uid":"ingest-red-use","title":"ingest-api: RED va USE","type":"dash-db"}
{"panels":12,"vars":["job","route"],"provisioned":true}
{"status":"success","data":["/devices/:id/points","/flaky","/metrics","/report"]}
```

Dashboard 12 panelli (ikki qator, bir nechta stat va timeseries), ikkita variable (`job`, `route`) bilan yuklandi va `provisioned: true`. Uchinchi so'rov `route` variable'i uchun Prometheus qiymatlar ro'yxatini qaytardi: ular `route` selektorida chiqadi. `/metrics` route'i ro'yxatda bor, shuning uchun panel so'rovlarida `route!="/metrics"` bor (99-dars). Panelning o'zi shunday: bitta stat panel, `p99` uchun:

```json
{
  "id": 4, "type": "stat", "title": "Duration, p99",
  "datasource": { "type": "prometheus", "uid": "prom" },
  "gridPos": { "x": 12, "y": 1, "w": 6, "h": 4 },
  "fieldConfig": { "defaults": { "unit": "s", "thresholds": { "mode": "absolute", "steps": [
    { "color": "green", "value": null }, { "color": "orange", "value": 0.3 }, { "color": "red", "value": 1 } ] } } },
  "targets": [ { "refId": "A", "expr": "histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket{job=\"$job\", route=~\"$route\", route!=\"/metrics\"}[$__rate_interval])))" } ]
}
```

Provisioned dashboard'ni API orqali saqlashga urinib ko'rsak (default sozlamada):

```bash
curl -s -u admin:l100pass -X POST localhost:3101/api/dashboards/db -H 'content-type: application/json' \
  -d "{\"dashboard\":$(jq '.version=1' dash/ingest.json),\"overwrite\":true}"
```

```text
{"message":"Cannot save provisioned dashboard"}
```

Grafana rad etdi: manba git'dagi fayl, brauzer yoki API emas. Bu cheklov foydali: dashboard'ning yagona haqiqati repository'da qoladi.

Endi `$__rate_interval` ning haqiqiy kengayishi. Grafana'ning `/api/ds/query` endpoint'iga bir xil so'rovni ikki data source uchun yuboramiz, `intervalMs` 15000 (panel qadami 15 s):

```bash
for ds in prom prom-default; do
  curl $A -X POST localhost:3101/api/ds/query -H 'content-type: application/json' \
    -d "{\"queries\":[{\"refId\":\"A\",\"datasource\":{\"type\":\"prometheus\",\"uid\":\"$ds\"},\"expr\":\"sum(rate(http_request_duration_seconds_count{job=\\\"l99-app\\\"}[\$__rate_interval]))\",\"range\":true,\"intervalMs\":15000,\"maxDataPoints\":300}],\"from\":\"$(( (NOW-900)*1000 ))\",\"to\":\"$((NOW*1000))\"}" \
  | jq -c --arg ds $ds '.results.A.frames[0] | {ds:$ds, exec:.schema.meta.executedQueryString}'
done
```

```text
{"ds":"prom","exec":"Expr: sum(rate(http_request_duration_seconds_count{job=\"l99-app\"}[20s]))\nStep: 15s"}
{"ds":"prom-default","exec":"Expr: sum(rate(http_request_duration_seconds_count{job=\"l99-app\"}[1m0s]))\nStep: 15s"}
```

Formula real tizimda isbotlandi. Birinchi data source: max(15 + 5, 4 x 5) = max(20, 20) = 20 s (`[20s]`). Ikkinchi data source (default scrape interval 15 s): max(15 + 15, 4 x 15) = max(30, 60) = 60 s (`[1m0s]`). Bir xil so'rov, bir xil Prometheus, lekin faqat Grafana'dagi **sozlama** farqi tufayli oyna uch barobar kengaydi. Haqiqiy scrape 5 s bo'lgani uchun ikkinchi variantda grafik ortiqcha silliq: qisqa portlashlar yoyiladi. Teskari holat (haqiqiy scrape 60 s, sozlama 15 s) esa oynani juda kichik qiladi va panel bo'shab qoladi. Shuning uchun data source'ning scrape interval sozlamasi Prometheus'dagi `scrape_interval` bilan mos bo'lishi kerak va provisioning'da kod bilan saqlanadi.

### Mashq: oyna va linter

Ikki funksiya yozing: `rateInterval` (Grafana formulasi) va `lintExpr` (panel so'rovlarida qattiq oyna, `le` yo'qligi va funksiyasiz counter'ni topadi). Linter soddalashtirilgan: haqiqiy tekshiruv uchun PromQL parser kerak, lekin ko'p xatolarni shu regex'lar tutadi.

```ops run
// Grafana: $__rate_interval = max($__interval + scrape, 4 * scrape), soniyada.
function rateInterval(intervalSec: number, scrapeSec: number): number {
  // TODO: ikkinchi had (4 * scrape) ni ham hisobga oling
  return intervalSec + scrapeSec;
}

// Panel so'rovidagi muammolar kodlari: "fixed-range", "missing-le", "raw-counter".
function lintExpr(expr: string): string[] {
  const problems: string[] = [];
  // TODO
  return problems;
}

console.log(rateInterval(15, 15), rateInterval(60, 15));
console.log(lintExpr("rate(http_requests_total[5m])"));
console.log(lintExpr("histogram_quantile(0.99, rate(x_bucket[$__rate_interval]))"));
```

```ops test
check("interval kichik: 4 * scrape ustun (5 s, scrape 15 s -> 60 s)", () => rateInterval(5, 15) === 60);
check("interval katta: interval + scrape ustun (120 s, scrape 15 s -> 135 s)", () => rateInterval(120, 15) === 135);
check("real o'lchov: 15 s qadam, scrape 5 s -> 20 s", () => rateInterval(15, 5) === 20);
check("qattiq oyna topiladi", () => lintExpr("sum(rate(http_requests_total[5m]))").join() === "fixed-range");
check("$__rate_interval muammo emas", () => lintExpr("sum(rate(http_requests_total[$__rate_interval]))").length === 0);
check("histogram_quantile le siz", () => lintExpr("histogram_quantile(0.99, sum by (route) (rate(x_bucket[$__rate_interval])))").join() === "missing-le");
check("funksiyasiz counter va qattiq oyna birga", () => {
  const r = lintExpr("http_requests_total{job=\"api\"}");
  const r2 = lintExpr("increase(jobs_total[1h]) + jobs_total");
  return r.join() === "raw-counter" && r2.join() === "fixed-range";
});
```

## Qachon qo'llamaslik kerak

- **Dashboard'ni alert o'rniga ishlatmang.** Odam grafikni doim kuzatmaydi. Dashboard tekshirish va diagnostika uchun, uyg'otish uchun emas (108-darsda alerting).
- **Hamma narsani bir dashboard'ga to'ldirmang.** 80 panelli "hammasi" dashboard'da hikoya yo'qoladi va yuklanishi sekin. Ierarxiya: umumiy ko'rinish, servis dashboard'i, ichki resurs dashboard'i, har biri havola bilan bog'langan.
- **Brauzerda tahrirlangan dashboard'ga tayanmang.** Provisioning bilan yuklangan dashboard git'dagi manbadan keladi va default sozlamada UI yoki API orqali saqlanmaydi (yuqoridagi real xato). Tajriba uchun alohida Grafana instance'ida ishlang.
- **`$__rate_interval` ni recording rule'da ishlatmang.** U Grafana'ning o'zgaruvchisi, Prometheus uni bilmaydi. Qoidalarda qattiq oyna.
- **Dashboard'ni "chiroyli" qilish uchun cheksiz ranglar bermang.** Qizil faqat yomon holat uchun bo'lsin. Threshold qiymatlari taxmin emas, SLO'dan kelsin (107-dars).
- **Ko'p panel va tez yangilanish narxsiz emas.** Har panel Prometheus'ga so'rov. 5 s yangilanish va 50 panel kichik Prometheus'ni yuklaydi; 10-30 s odatda yetarli.

## Production'da

- **Tartib.** Har servis dashboard'i: tepada RED (stat va route bo'yicha grafiklar), pastda USE (event loop, CPU, xotira, pool), tepada `job` va `route` variable'lari, hamma panelda bir xil vaqt o'qi.
- **Oyna.** Hamma `rate()` va `increase()` panellarida `$__rate_interval`. Data source'dagi Scrape interval Prometheus'dagi haqiqiy qiymatga teng (provisioning'da `timeInterval`). Har data source uchun tekshirish: query inspector'da kengaytirilgan so'rovni ko'ring.
- **Kod sifatida.** Dashboard JSON git'da, provisioning bilan yuklanadi, o'zgarish PR orqali. Bir xil panellar uchun generator (Foundation SDK, grafonnet, grafanalib) ishlatiladi.
- **Alert bilan bog'lash.** Har RED alert annotation'ida dashboard havolasi bor (`var-job=...` bilan). Alert'dan kelgan odam birinchi bo'lib RED panelini ko'radi, keyin USE'ga tushadi.
- **Sprawl nazorati.** Dashboard'lar uchun egasi va tag; vaqtinchalik dashboard `TEST:` bilan boshlanadi va o'chiriladi; yilda bir marta ishlatilmaganlari ko'rib chiqiladi.
- **Checklist.** (1) tepada RED, (2) variable'lar, (3) `$__rate_interval`, (4) threshold'lar SLO'ga bog'liq, (5) JSON git'da, (6) alert havolasi, (7) `/metrics` va health route'lari RED'dan chiqarilgan.

## Xulosa

- Dashboard hikoya: tepada foydalanuvchi alomati (RED), pastda sabab (USE), bir xil o'q va birliklar, ma'noli ranglar.
- Template variable'lar (`job`, `route`) bitta dashboard'ni ko'p servis uchun ishlatadi va sprawl'ni oldini oladi; All uchun `.+` kabi custom all value so'rovni qisqa saqlaydi.
- `$__rate_interval = max($__interval + scrape, 4 * scrape)`; real tekshiruvda data source'ning scrape sozlamasi oynani 20 s dan 1 daqiqagacha o'zgartirdi, shuning uchun u haqiqiy `scrape_interval` ga teng bo'lishi shart.
- Oyna cho'qqini yoyadi: 90 soniyalik 40% xato 1 daqiqalik oynada 0.404, 30 daqiqalikda 0.013 ko'rinadi.
- Dashboard JSON git'da saqlanadi va provisioning bilan yuklanadi; brauzerda qo'lda tahrir qilish yetuk jamoada istisno.
- Har panel Prometheus'ga so'rov: cardinality va og'ir aggregatsiyalarni nazorat qiling; alert RED alomatiga qo'yiladi va dashboard'ga havola beradi.
