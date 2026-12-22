---
n: 99
slug: red-use
title: "RED, USE va golden signals; Node.js metrikalari"
summary: "Qaysi metrikalarni yig'ish kerak degan savolga uchta tayyor javob: RED (Rate, Errors, Duration) so'rov qabul qiladigan servislar uchun, USE (Utilization, Saturation, Errors) resurslar uchun va Google SRE'ning to'rt golden signal'i. Node.js'da asosiy resurs bitta event loop: prom-client'ning default metrikalari, event loop lag va event loop utilization. Real Fastify ilovasi va Prometheus 3.17.0 bilan o'lchanadi: 80 ms CPU ishi boshqa route'ning o'tkazuvchanligini 1633 dan 36 so'rov/s'ga tushiradi, bunda hech qanday xato yo'q. Laboratoriyada RED so'rovlari, saturation alert va mashqda counter reset'ni hisobga olgan holda RED hisobi."
duration: 60
sources:
  - id: red-method
    note: "Tom Wilkie: RED metodi, request-driven servislar uchun rate, errors, duration va nega har servisga bir xil uchta metrika"
  - id: use-method
    note: "Brendan Gregg: USE metodi, har resurs uchun utilization, saturation va errors; resurs ro'yxatini tuzish"
  - id: sre-monitoring
    note: "Google SRE kitobi, Monitoring Distributed Systems: to'rt golden signal (latency, traffic, errors, saturation), xato so'rovlar latency'si, saturation'ning 100% dan oldin boshlanishi"
  - id: node-perf-hooks
    note: "Node.js perf_hooks: monitorEventLoopDelay va performance.eventLoopUtilization"
  - id: prom-client
    note: "prom-client: collectDefaultMetrics, Histogram, Gauge collect() va event loop metrikalari"
quiz:
  - q: "Jamoa ikki narsani kuzatmoqchi: (1) `ingest-api` ning HTTP endpoint'lari, (2) `ingest-api` ishlatadigan PostgreSQL connection pool. Qaysi metod qayerga mos?"
    options:
      - "Ikkalasiga RED: endpoint ham, pool ham so'rovlarga xizmat qiladi, shuning uchun rate, errors, duration yetarli"
      - "Ikkalasiga USE: endpoint ham, pool ham CPU sarflaydigan resurs, demak utilization, saturation, errors o'lchanadi"
      - "Endpoint'larga RED (rate, errors, duration), pool'ga esa USE (utilization, saturation, errors), chunki pool resurs"
      - "Endpoint'larga USE (utilization, saturation, errors), pool'ga RED (rate, errors, duration), chunki pool so'rov oladi"
    answer: 2
    explain: "RED servis tashqaridan qanday ko'rinishini (foydalanuvchi tajribasi) o'lchaydi, USE esa resursning ichki holatini (nima cheklayapti). Pool - resurs: uning saturation'i navbatdagi kutish bilan o'lchanadi. Ikkala metod bir-birini to'ldiradi: RED 'foydalanuvchi og'riyaptimi', USE 'sabab qayerda'."
  - q: "Servis xatolarining ko'p qismi bazaga ulanolmasdan darhol 500 qaytaradi (2 ms). Xatolar ulushi 2% dan 40% ga o'sdi, lekin dashboard'dagi o'rtacha latency kamaydi. Nega va nima qilish kerak?"
    options:
      - "Tez xatolar o'rtachani tushiradi; latency'ni status bo'yicha ajratib, xato ulushini alohida kuzatish kerak"
      - "Bu normal holat: o'rtacha latency kamaygani servis tezlashganini bildiradi, xato ulushini esa baza jamoasi alohida kuzatishi kerak"
      - "Prometheus histogram xato bilan tugagan so'rovlarni o'lchamaydi, shuning uchun 500'lar uchun alohida summary metrika qo'shish kerak"
      - "Latency faqat 2xx so'rovlar uchun ma'noga ega: xato so'rovlar latency'sini yig'ishni to'xtatib, faqat ularning sonini sanash kerak"
    answer: 0
    explain: "SRE kitobi xato so'rovlar latency'sini alohida kuzatishni tavsiya qiladi: tez 500 muvaffaqiyatli so'rovlar sekinlashganini yashirishi mumkin. Shuning uchun histogram'da `status` label'i bor va p99 uchun `status!~\"5..\"` ajratiladi. Xatolar ulushi esa o'z navbatida errors signali: ikkalasiga alohida qarang."
  - q: "`POST /devices/:id/points` handler'i 10 ms kutadi, kodi o'zgarmagan. Lekin bir soatdan beri uning p50'si 15 ms dan 63 ms ga, o'tkazuvchanligi 1633 dan 36 so'rov/s'ga tushdi, xatolar yo'q. Eng ehtimol sabab va uni tasdiqlaydigan metrika?"
    options:
      - "Baza sekinlashib, so'rovlar ulanish kutyapti; `pg_stat_activity` dagi faol so'rovlar bilan tasdiqlanadi"
      - "Pod'lar yetmay, CPU limit'ga urilyapti; HPA'ni oshirish bilan boshqa tekshiruvsiz hal bo'ladi"
      - "Tarmoqda paketlar yo'qolib, qayta yuborilyapti; `node_network_receive_drop_total` bilan tasdiqlanadi"
      - "Boshqa kod event loop'ni band qilyapti; event loop utilization va lag metrikalari o'sgani buni tasdiqlaydi"
    answer: 3
    explain: "Node.js'da JavaScript bitta oqimda bajariladi. Biror route 80 ms davomida CPU ishi qilsa, loop shu vaqtda boshqa so'rovlarni qabul qila olmaydi: ularning latency'si o'sadi, o'tkazuvchanlik tushadi, xato esa bo'lmaydi. Aynan shu laboratoriya natijasi. Pod qo'shish yengillashtiradi, lekin sababni (bloklovchi kod) tuzatmaydi."
  - q: "Pod 1 CPU limit bilan ishlayapti. `rate(process_cpu_seconds_total[5m])` 0.9 ni ko'rsatadi, node'da 4 yadro bor. Bu qanday o'qiladi?"
    options:
      - "Node'ning 4 yadrosidan taxminan 22% band, demak pod'da hali katta zaxira bor"
      - "Limit'ning taxminan 90% i ishlatilyapti, throttling'ni ham tekshirish kerak"
      - "Qiymat 1 dan kichik, demak limit'ga yetilmagan va CPU bo'yicha tekshiradigan narsa yo'q"
      - "Jarayonda sekundiga o'rtacha 0.9 ta so'rov CPU navbatida kutyapti, bu past yuklama"
    answer: 1
    explain: "`process_cpu_seconds_total` jarayon sarflagan CPU-soniyalar counter'i; uning rate'i jarayon o'rtacha nechta yadro ishlatayotganini beradi (0.9 yadro). Pod limit'iga nisbat 90% (56-darsda limit va throttling). Node'ning umumiy yadrolariga nisbat bu pod uchun ahamiyatsiz, chunki limit uni 1 yadro bilan cheklaydi."
  - q: "Ilovada `http_requests_total` counter'i va `http_request_duration_seconds` histogram'i bor, ikkalasi bir xil label'lar bilan. RED'ning Rate va Errors uchun alohida counter kerakmi?"
    options:
      - "Ha, chunki histogram faqat davomiyliklar taqsimotini saqlaydi, so'rovlar sonini emas"
      - "Yo'q: histogram'ning `_count` qatori so'rovlar sonini status bo'yicha ham beradi"
      - "Yo'q, lekin buning uchun histogram o'rniga summary ishlatish kerak, chunki `_count` faqat unda bor"
      - "Ha, chunki histogram'ning `_count` qatori faqat xatosiz tugagan so'rovlarni sanaydi"
    answer: 1
    explain: "Histogram har kuzatuvda `_count` ni bittaga oshiradi, `status` label'i bo'lsa xato ulushi ham shundan hisoblanadi. Alohida counter ortiqcha qatorlar va ikki joyda yangilash xatosi manbai. Cheklov: bucket'lar soni qatorlarni ko'paytiradi (98-dars), shuning uchun label'larni (route, method, status) kam tuting."
  - q: "Servis CPU'si 70% da, lekin p99 latency allaqachon SLO'dan oshgan. SRE kitobining saturation haqidagi fikriga ko'ra buni qanday tushuntirish mumkin?"
    options:
      - "Prometheus CPU'ni kech o'lchaydi, shuning uchun haqiqiy ishlatilish aslida 100% ga yetgan bo'ladi"
      - "70% ishlatilish latency'ga ta'sir qilolmaydi, demak latency metrikasining o'zi noto'g'ri yig'ilgan"
      - "Tizimlar 100% ga yetmasdan sekinlashadi: navbat hosil bo'ladi, shuning uchun saturation o'lchanadi"
      - "CPU'da navbat faqat 100% dan keyin paydo bo'ladi, demak sabab albatta tashqi servisda"
    answer: 2
    explain: "Navbat nazariyasi: ishlatilish oshgan sari kutish vaqti chiziqli emas, keskin o'sadi. SRE kitobi ham ko'p tizim to'liq yuklanishdan oldin degradatsiya qilishini ta'kidlaydi. Saturation signali (event loop lag, navbat uzunligi, in-flight so'rovlar) utilization'dan oldin ogohlantiradi."
  - q: "`nodejs_eventloop_lag_p99_seconds` o'lchanayotgan ilovada minimal lag doim 0.0096 s atrofida, loop bo'sh paytda ham. Bu nimani anglatadi?"
    options:
      - "Ilovada doimiy ravishda taxminan 10 ms bloklaydigan kod bor va uni topib olib tashlash kerak"
      - "Prometheus har scrape'da loop'ni taxminan 10 ms to'xtatib turadi, shu vaqt metrikaga tushadi"
      - "Node.js GC pauzalari doim kamida 10 ms davom etadi, shuning uchun p99 undan pastga tushmaydi"
      - "Bu o'lchash resolution'i (10 ms): bo'sh loop ham shu qiymatni ko'rsatadi, muammo emas"
    answer: 3
    explain: "prom-client event loop kechikishini perf_hooks.monitorEventLoopDelay bilan oladi, resolution default 10 ms (`eventLoopMonitoringPrecision`). Namuna taymeri 10 ms ga qo'yilgani uchun bo'sh loopda ham shu qiymat atrofida chiqadi. Real signal: p99 ning 100-300 ms ga o'sishi, bu laboratoriyada 0.3 s gacha ko'rindi."
task:
  title: "RED va CPU utilization'ni counter'lardan hisoblash"
  prompt: |
    Ikkita funksiya yozing, ikkalasi ham ikki scrape orasidagi counter'lardan ishlaydi:

    - `red(prev, cur, dt)` - `Snap = { total, errors, sumSeconds }` (so'rovlar soni, 5xx soni, javob vaqtlari yig'indisi) ikki namunadan `{ rate, errorRatio, avgSeconds }` qaytaradi. `rate` - so'rov/s, `errorRatio` - 5xx ulushi (0..1), `avgSeconds` - bitta so'rovning o'rtacha vaqti. Counter qiymati kamaysa (jarayon qayta ishga tushgan) o'sish `cur` ning o'zi deb olinadi, Prometheus `rate()` ham shunday qiladi. So'rov bo'lmasa `errorRatio` va `avgSeconds` 0 (NaN emas).
    - `cpuUtilization(prevCpu, curCpu, dt, cores)` - `process_cpu_seconds_total` ning ikki qiymatidan CPU limitining ishlatilgan ulushi (reset hisobga olinadi).

    Starter oddiy ayirmadan foydalanadi: reset'da manfiy natija va nolga bo'lishda NaN beradi.
  lang: ts
  starter: |
    type Snap = { total: number; errors: number; sumSeconds: number };

    // Counter o'sishi. Reset bo'lsa (cur < prev) o'sish cur'ning o'zi.
    function increase(prev: number, cur: number): number {
      // TODO: reset'ni hisobga oling
      return cur - prev;
    }

    function red(prev: Snap, cur: Snap, dt: number) {
      const total = increase(prev.total, cur.total);
      const errors = increase(prev.errors, cur.errors);
      const sum = increase(prev.sumSeconds, cur.sumSeconds);
      // TODO: nolga bo'lishdan saqlaning
      return { rate: total / dt, errorRatio: errors / total, avgSeconds: sum / total };
    }

    function cpuUtilization(prevCpu: number, curCpu: number, dt: number, cores: number): number {
      // TODO
      return 0;
    }

    const a = { total: 6000, errors: 60, sumSeconds: 90 }, b = { total: 6600, errors: 90, sumSeconds: 105 };
    console.log(red(a, b, 60), cpuUtilization(100, 154, 60, 1));
  solution: |
    type Snap = { total: number; errors: number; sumSeconds: number };

    // Counter o'sishi. Reset bo'lsa (cur < prev) o'sish cur'ning o'zi.
    function increase(prev: number, cur: number): number {
      return cur >= prev ? cur - prev : cur;
    }

    function red(prev: Snap, cur: Snap, dt: number) {
      const total = increase(prev.total, cur.total);
      const errors = increase(prev.errors, cur.errors);
      const sum = increase(prev.sumSeconds, cur.sumSeconds);
      return { rate: total / dt, errorRatio: total ? errors / total : 0, avgSeconds: total ? sum / total : 0 };
    }

    function cpuUtilization(prevCpu: number, curCpu: number, dt: number, cores: number): number {
      return increase(prevCpu, curCpu) / dt / cores;
    }

    const a = { total: 6000, errors: 60, sumSeconds: 90 }, b = { total: 6600, errors: 90, sumSeconds: 105 };
    console.log(red(a, b, 60), cpuUtilization(100, 154, 60, 1));
  solutionNotes: |
    - Counter faqat o'sadi; jarayon qayta ishga tushsa nolga qaytadi. `cur < prev` bo'lsa, reset'dan keyingi o'sish `cur` ning o'zi (nolidan `cur` gacha). Bu `rate()` ning reset bilan ishlash qoidasi; ayirma esa manfiy rate va yolg'on "yaxshilanish" beradi.
    - Rate = o'sish / oraliq soniyalari. Xatolar ulushi va o'rtacha vaqt maxraji bu oraliqdagi so'rovlar soni (`total` o'sishi), shuning uchun trafik bo'lmaganda 0 ga bo'lish NaN beradi: dashboard va alert'larda NaN yolg'on signal bo'ladi.
    - CPU utilization = (CPU-soniyalar o'sishi / oraliq) / yadrolar soni (limit). 100 dan 154 gacha 60 soniyada 0.9 yadro, 1 yadro limitda 90%.
    - O'rtacha vaqt (`sum / count`) tez-tez noto'g'ri tasavvur beradi: p99 uchun histogram bucket'lari kerak (97-dars). Bu mashq faqat Rate, Errors va o'rtacha Duration'ni hisoblaydi.
  checklist:
    - "Reset bo'lganda o'sish cur'ning o'zi, manfiy qiymat chiqmaydi"
    - "Rate, errorRatio va avgSeconds bir xil oraliqdagi o'sishdan hisoblanadi"
    - "So'rov bo'lmaganda errorRatio va avgSeconds 0, NaN emas"
    - "CPU utilization yadrolar soniga (limitga) bo'linadi"
---

## Muammo

`ingest-api` production'da. Jamoada "monitoring bor": Prometheus scrape qiladi, Grafana'da o'nlab grafik. Lekin bir kuni ertalab qo'llab-quvvatlash xizmati "qurilmalar ma'lumot yubora olmayapti" deydi. Dashboard'ga qaraysiz: CPU 60%, xotira normal, xato yo'q. Hamma yashil, foydalanuvchilar esa shikoyat qilyapti.

Muammo asboblarda emas, tanlovda. Node.js jarayoni yuzlab metrika chiqaradi (heap bo'shliqlari, active handles, GC turlari) va dashboard'ga ularning birinchi uchi tushgan. Qaysi metrikalar **foydalanuvchi og'rig'ini** ko'rsatishini, qaysilari **sababni** topishga yordam berishini oldindan hal qilish kerak. Aks holda dashboard faqat tizim "ishlayapti" deydi va nega sekinlashganini aytmaydi. Bu darsda shu tanlovning uchta tayyor ramkasi (RED, USE, golden signals) va ularning Node.js'dagi o'ziga xos qismi, event loop, ko'riladi.

## Asosiy g'oya

### Uchta ramka

Bir-biriga o'xshash, lekin maqsadi har xil uchta ro'yxat bor.

**RED** (Tom Wilkie, Grafana) - so'rov qabul qiladigan servislar uchun:

- **Rate**: sekundiga so'rovlar soni.
- **Errors**: muvaffaqiyatsiz so'rovlar soni yoki ulushi.
- **Duration**: so'rovlar davomiyligi taqsimoti (o'rtacha emas, persentil).

**USE** (Brendan Gregg) - resurslar uchun (CPU, xotira, disk, tarmoq, connection pool). Har resurs uchun uch narsa tekshiriladi:

- **Utilization**: resurs ishlagan vaqt ulushi.
- **Saturation**: resurs xizmat ko'rsata olmay turgan ish miqdori (navbat).
- **Errors**: xato hodisalari soni.

**Golden signals** (Google SRE kitobi) - to'rtta signal: latency, traffic, errors va saturation. Kitob xato so'rovlar latency'sini alohida kuzatishni tavsiya qiladi: tez qaytgan 500 o'rtacha latency'ni tushirib, muvaffaqiyatli so'rovlar sekinlashganini yashirishi mumkin. Saturation haqida esa ko'p tizim 100% to'lishdan oldin sekinlashishini ta'kidlaydi.

| Signal | RED | USE | Golden signals |
|---|---|---|---|
| So'rovlar tezligi | Rate | | Traffic |
| Xatolar | Errors | Errors | Errors |
| Javob vaqti | Duration | | Latency |
| Resurs band | | Utilization | Saturation (qisman) |
| Navbat, kutish | | Saturation | Saturation |

RED va golden signals deyarli bir narsa: RED'da saturation yo'q, golden signals'da bor. USE esa boshqa nuqtai nazar: u **servisga emas, resursga** qaraydi.

### Ular qanday birga ishlaydi

RED savol beradi: **foydalanuvchi og'riyaptimi?** USE savol beradi: **nima cheklayapti?** Alert'lar odatda RED asosida (foydalanuvchi ta'sir ko'radigan alomatlar, SLO bilan, 107-darsda), diagnostika esa USE asosida: RED qizil bo'lganda har resurs bo'yicha USE tekshiriladi va qaysi birida saturation borligi topiladi. Ikkalasini aralashtirish xato: CPU 85% ekanligi uchun odamni uyg'otmang, agar foydalanuvchi buni sezmasa.

### Node.js: bitta asosiy resurs

Dasturlash tilidan qat'i nazar RED bir xil. USE esa resurslarni tanlashni talab qiladi. Node.js'da JavaScript bitta oqimda (event loop) bajariladi, shuning uchun asosiy resurslar:

- **Event loop**: utilization (loop bandligi) va saturation (lag: loop'ga tushgan ish qancha kechikib bajariladi).
- **CPU va xotira** (jarayon darajasida): `process_cpu_seconds_total`, `process_resident_memory_bytes`, heap.
- **File descriptor'lar**: `process_open_fds` va `process_max_fds`.
- **GC**: `nodejs_gc_duration_seconds`.
- **Tashqi pool'lar**: baza ulanishlari, HTTP agent socket'lari (kod darajasida o'zingiz o'lchaysiz).

Event loop eng muhimi: bitta sinxron 80 ms ishlaydigan funksiya shu vaqtda hech bir boshqa so'rovni qabul qila olmaydi.

## Chuqurroq: prom-client va event loop

### Default metrikalar

`prom-client` ning `collectDefaultMetrics()` 15.1.3 versiyasida 31 ta metrikani qo'shadi (shu muhitdagi real `/metrics` chiqishi). Nomlari: `process_cpu_user_seconds_total`, `process_cpu_system_seconds_total`, `process_cpu_seconds_total`, `process_resident_memory_bytes`, `process_open_fds`, `process_max_fds`, `nodejs_eventloop_lag_*_seconds` (min, max, mean, stddev, p50, p90, p99), `nodejs_active_handles`, `nodejs_active_requests`, `nodejs_heap_size_total_bytes`, `nodejs_heap_size_used_bytes`, `nodejs_external_memory_bytes`, `nodejs_heap_space_size_*`, `nodejs_gc_duration_seconds` (histogram, `kind` label'i: minor, major), `nodejs_version_info`. Mos USE ro'yxati: CPU (`rate(process_cpu_seconds_total)` yadro soniga bo'linadi), xotira (RSS limitga nisbati; OOM uchun 56-dars), fd (`process_open_fds / process_max_fds`), event loop (`nodejs_eventloop_lag_p99_seconds`).

### Event loop lag va utilization

Ikkita turli o'lchov bor, ikkalasi ham Node.js `perf_hooks` modulidan.

**Lag** (`monitorEventLoopDelay`): loop'ga qo'yilgan taymer qancha kechikib ishlaydi. Bu saturation: lag yuqori bo'lsa so'rovlar kutib turibdi. Lag histogram sifatida namunalanadi va `prom-client` uni p50, p90, p99 gauge'lari sifatida beradi. Namunalash resolution'i default 10 ms (`eventLoopMonitoringPrecision`), shuning uchun bo'sh loop ham 10 ms atrofida ko'rsatadi: ahamiyatli signal bundan ancha yuqori.

**Utilization** (`performance.eventLoopUtilization()`): loop'ning band vaqti ulushi, 0 dan 1 gacha. Bu "utilization". `prom-client` bu metrikani default qo'shmaydi, uni qo'lda gauge bilan yozish mumkin. U Node.js'ning `eventLoopUtilization(a, b)` ayirmasi bilan ikki scrape orasidagi oynani o'lchaydi:

```ts
import { performance } from "node:perf_hooks";
import client from "prom-client";

let last = performance.eventLoopUtilization();
new client.Gauge({
  name: "nodejs_eventloop_utilization",
  help: "ELU, oxirgi scrape'dan beri",
  registers: [registry],
  collect() {
    const cur = performance.eventLoopUtilization();
    this.set(performance.eventLoopUtilization(cur, last).utilization);
    last = cur;
  },
});
```

Bir nechta scraper bo'lsa `last` ni bo'lishib ishlatish noto'g'ri natija beradi: bunday holda har scrape alohida oynani o'lchaydi. Ikkita Prometheus bitta pod'ni scrape qilsa, ikkalasi qisqa oynalar ko'radi. Bu cheklovni bilib qo'ying.

### Histogram bilan RED

Alohida counter shart emas. Histogram'ning `_count` qatori so'rovlar sonini, `status` label'i bilan esa xato ulushini beradi, `_bucket` qatorlari Duration'ni. Shu histogram'ni Fastify hook'ida to'ldirish:

```ts
app.addHook("onRequest", async (req) => { req.t0 = process.hrtime.bigint(); inflight.inc(); });
app.addHook("onResponse", async (req, reply) => {
  inflight.dec();
  const route = req.routeOptions.url || "__unmatched__"; // shablon, xom URL emas (98-dars)
  dur.observe({ method: req.method, route, status: String(reply.statusCode) },
    Number(process.hrtime.bigint() - req.t0) / 1e9);
});
```

Uch nuqta muhim. Route label'i shablon bo'lishi shart (98-dars): xom URL cardinality'ni portlatadi. `status` label'i alohida qiymat bilan (200, 500) saqlanadi, 5xx ulushi PromQL'da `status=~"5.."` bilan olinadi. `/metrics` va `/health` kabi servis route'lari RED natijasini buzadi: foydalanuvchi so'rovi emas, ularni so'rovlarda `route!="/metrics"` bilan chiqarib tashlang yoki hook'da o'tkazib yuboring.

## Misol: RED va USE

### Laboratoriya: RED so'rovlari

Model: `ingest-api` ning uch route'i, 25-45 daqiqada `/devices/:id/points` da 12% xato va sekinlashish. `t = 2400` s (hodisa o'rtasi) da uchta RED so'rovi:

```ops run
const { prom } = ops;
const db = new prom.TSDB();
const END = 3600, inc = (t: number) => t >= 1500 && t < 2700;
let seed = 1;
const routes: Record<string, number> = { "/devices/:id/points": 30, "/devices/:id": 8, "/health": 1 };
for (const [route, rps] of Object.entries(routes)) {
  const errFrac = (t: number) => (route === "/devices/:id/points" && inc(t) ? 0.12 : 0.004);
  db.add("http_requests_total", { job: "ingest-api", route, status: "200" }, prom.gen.counter({ start: 0, end: END, step: 15, seed: seed++, rate: (t) => rps * (1 - errFrac(t)) }));
  db.add("http_requests_total", { job: "ingest-api", route, status: "500" }, prom.gen.counter({ start: 0, end: END, step: 15, seed: seed++, rate: (t) => rps * errFrac(t) }));
  db.add(prom.gen.histogram({ name: "http_request_duration_seconds", labels: { job: "ingest-api", route }, start: 0, end: END, step: 15, seed: seed++, rps,
    latency: { p50: (t) => (inc(t) && route === "/devices/:id/points" ? 0.25 : 0.02), p99: (t) => (inc(t) && route === "/devices/:id/points" ? 2.5 : 0.15) } }));
}
const at = 2400;
const show = (title: string, expr: string) => { console.log("# " + title); prom.print(prom.query(db, expr, at), { digits: 3 }); };
show("Rate (so'rov/s)", 'sum by (route) (rate(http_requests_total[5m]))');
show("Errors (ulush)", 'sum by (route) (rate(http_requests_total{status=~"5.."}[5m])) / sum by (route) (rate(http_requests_total[5m]))');
show("Duration (p99, s)", "histogram_quantile(0.99, sum by (le, route) (rate(http_request_duration_seconds_bucket[5m])))");
```

```text
# Rate (so'rov/s)
{route="/devices/:id"}         8.179
{route="/devices/:id/points"}  29.765
{route="/health"}              1.014
# Errors (ulush)
{route="/devices/:id"}         0.004
{route="/devices/:id/points"}  0.122
{route="/health"}              0.003
# Duration (p99, s)
{route="/devices/:id"}         0.208
{route="/devices/:id/points"}  2.498
{route="/health"}              0.215
```

Uch so'rov uch savolga javob beradi. Trafik odatdagidek (29.8 so'rov/s), xato ulushi 12.2% va p99 2.5 s: muammo `/devices/:id/points` da, qolgan route'lar sog'lom (0.4% xato, p99 0.2 s). RED shu yerda to'xtaydi: nima buzilganini va qayerdaligini ko'rsatadi, sababini emas. `sum by (route)` aggregatsiyasi 96-darsda, `histogram_quantile` esa 97-darsda o'rganilgan.

### Laboratoriya: saturation ogohlantiradi

Ikkinchi model: 25-45 daqiqada ilovada CPU'ni band qiluvchi vazifa (masalan, hisobot generatsiyasi) ishlaydi. USE signali event loop utilization, RED signali p99. `EventLoopSaturated` qoidasi utilization 0.9 dan yuqori 5 daqiqa tursa firing bo'ladi.

```ops run
const { prom } = ops;
const db = new prom.TSDB();
const END = 3600, busy = (t: number) => t >= 1500 && t < 2700; // 1500-2700 s: CPU'ni band qiluvchi vazifa
const inst = { job: "ingest-api", instance: "api-1" };
db.add("nodejs_eventloop_utilization", inst, prom.gen.gauge((t, r) => (busy(t) ? 0.93 : 0.35) + r() * 0.05, { start: 0, end: END, step: 15, seed: 1 }));
db.add(prom.gen.histogram({ name: "http_request_duration_seconds", labels: { ...inst, route: "/devices/:id/points" }, start: 0, end: END, step: 15, seed: 3, rps: 30,
  latency: { p50: (t) => (busy(t) ? 0.2 : 0.012), p99: (t) => (busy(t) ? 0.9 : 0.05) } }));
prom.plot(prom.queryRange(db, "nodejs_eventloop_utilization", { start: 0, end: END, step: 60 }), { title: "Event loop utilization (USE: utilization)", height: 8 });
prom.plot(prom.queryRange(db, "histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket[2m])))", { start: 120, end: END, step: 60 }), { title: "p99 latency, s (RED: duration)", height: 8 });
const alert = prom.rules(`
groups:
  - name: use
    interval: 15s
    rules:
      - alert: EventLoopSaturated
        expr: nodejs_eventloop_utilization > 0.9
        for: 5m
        labels: { severity: ticket }
`);
prom.evaluateRules(db, alert, { start: 0, end: END }).printTimeline();
```

```text
Event loop utilization (USE: utilization)
0.98 |                         *******************
     |
     |
     |
     |*************************                   ****************
     |
     |
   0 |
     +------------------------------------------------------------
      0                                                         60  min
p99 latency, s (RED: duration)
0.98 |                        ***** ***************
     |                                             *
     |
     |                       *
     |
     |
     |
   0 |***********************                       **************
     +------------------------------------------------------------
      2                                                         60  min
VAQT       ALERT                HOLAT      QIYMAT   LABELS
00:25:00   EventLoopSaturated   pending    0.9626   {instance="api-1", job="ingest-api", severity="ticket"}
00:30:00   EventLoopSaturated   firing     0.9698   {instance="api-1", job="ingest-api", severity="ticket"}
00:45:00   EventLoopSaturated   resolved   0.9707   {instance="api-1", job="ingest-api", severity="ticket"}
```

Ikkala grafikda bir vaqtda sakrash: utilization 0.35 dan 0.95 ga, p99 esa 50 ms dan 900 ms ga. Alert 25-daqiqada pending, 30-daqiqada firing: `for: 5m` bilan. Bu qoida `severity: ticket`, ya'ni odamni uyg'otmaydi: foydalanuvchi ta'siri RED alert'ida (p99 yoki xato ulushi SLO'ni buzganda) bo'lishi kerak. USE alert'i "sabab ehtimol bu" deb ish vaqtida ko'rib chiqiladigan ogohlantirish.

### Real: Fastify, prom-client va Prometheus 3.17.0

Endi real o'lchov. Fastify 5.12.10 ilovasi (`prom-client` 15.1.3, Node.js 22) uchta route bilan: `POST /devices/:id/points` (10 ms kutadi, ishning o'zi CPU olmaydi), `GET /report` (80 ms davomida CPU'ni band qiladi) va `GET /flaky` (20% ehtimol bilan 500 qaytaradi). Prometheus 3.17.0 uni 5 soniyada scrape qiladi. Avval faqat `POST` yuklamasi (20 parallel klient, 25 soniya), keyin xuddi shu yuklama `/report` ga 4 parallel klient bilan birga:

```bash
R='{job="l99-app",route="/devices/:id/points"}'
Q() { curl -s --data-urlencode "query=$1" localhost:19098/api/v1/query | jq -r '.data.result[]|(.value[1]|tonumber*1000|round/1000|tostring)'; }
for m in 0 1; do
  MIXED=$m node load2.js > /dev/null & sleep 24
  echo "MIXED=$m rate=$(Q "sum(rate(http_request_duration_seconds_count$R[20s]))") p50=$(Q "histogram_quantile(0.5, sum by (le) (rate(http_request_duration_seconds_bucket$R[20s])))") p99=$(Q "histogram_quantile(0.99, sum by (le) (rate(http_request_duration_seconds_bucket$R[20s])))") avg=$(Q "sum(rate(http_request_duration_seconds_sum$R[20s]))/sum(rate(http_request_duration_seconds_count$R[20s]))") elu=$(Q 'nodejs_eventloop_utilization{job="l99-app"}') lag99=$(Q 'nodejs_eventloop_lag_p99_seconds{job="l99-app"}')"
  wait; sleep 25
done
```

```text
MIXED=0 rate=1633.4 p50=0.015 p99=0.025 avg=0.011 elu=0.105 lag99=0.014
MIXED=1 rate=36.333 p50=0.063 p99=0.591 avg=0.087 elu=1 lag99=0.339
```

Bu darsning asosiy natijasi. `POST /devices/:id/points` kodi bir xil, lekin yonida 80 ms CPU ishi qiladigan route paydo bo'lishi bilan uning o'tkazuvchanligi 1633 dan 36 so'rov/s ga tushdi (45 marta), p50 15 ms dan 63 ms ga, p99 25 ms dan 591 ms ga o'sdi. Xato yo'q: hamma so'rovlar 200 bilan tugadi. RED'da faqat Rate va Duration yomonlashdi, Errors toza qoldi. Sabab USE'da: event loop utilization 0.105 dan 1 ga, p99 lag 14 ms dan 339 ms ga. Muammo "baza sekin" yoki "tarmoq" emas, bitta jarayon ichidagi bloklovchi kod. Pod qo'shish bunda yengillashtiradi (ishni bo'ladi), lekin sababni yo'qotmaydi: uzoq CPU ishini `worker_threads` yoki alohida worker servisiga ko'chirish kerak.

Aralash yuklamada barcha RED so'rovlari (30 soniyalik oyna, route bo'yicha, real natija):

```text
# rate (so'rov/s)           # error ratio       # p99, s
/report              12.36   /flaky      0.205   /report              0.099
/flaky               10.32                       /flaky               0.005
/devices/:id/points  34.28                       /devices/:id/points  0.843
```

`/flaky` ning xato ulushi 20.5%: dasturlangan 20% ehtimolga mos. Boshqa route'larda 5xx bo'lmagani uchun ular ro'yxatda yo'q (nolga bo'lingan natija chiqmaydi). `/devices/:id/points` p99 si 0.843 s: bu 1 s bucket chegarasiga yaqin: histogram bucket interpolatsiyasi (97-dars). Ayni vaqtda `process_cpu_seconds_total` rate'i 0.908 yadro, ya'ni jarayon bitta yadroni deyarli to'liq ishlatayapti: Node.js JavaScript uchun shu chegara. Bu utilization yadro darajasidagi alomat, event loop utilization esa aynan uning ma'nosini beradi.

### Mashq: RED hisobi counter'lardan

Ikki scrape orasidagi counter'lardan RED va CPU utilization'ni qo'lda hisoblang. Counter reset'ni hisobga olish kerak: Prometheus `rate()` shunday qiladi (96-dars).

```ops run
type Snap = { total: number; errors: number; sumSeconds: number };

// Counter o'sishi. Reset bo'lsa (cur < prev) o'sish cur'ning o'zi.
function increase(prev: number, cur: number): number {
  // TODO: reset'ni hisobga oling
  return cur - prev;
}

function red(prev: Snap, cur: Snap, dt: number) {
  const total = increase(prev.total, cur.total);
  const errors = increase(prev.errors, cur.errors);
  const sum = increase(prev.sumSeconds, cur.sumSeconds);
  // TODO: nolga bo'lishdan saqlaning
  return { rate: total / dt, errorRatio: errors / total, avgSeconds: sum / total };
}

function cpuUtilization(prevCpu: number, curCpu: number, dt: number, cores: number): number {
  // TODO
  return 0;
}

const a = { total: 6000, errors: 60, sumSeconds: 90 }, b = { total: 6600, errors: 90, sumSeconds: 105 };
console.log(red(a, b, 60), cpuUtilization(100, 154, 60, 1));
```

```ops test
const near = (x: number, y: number) => Math.abs(x - y) < 1e-9;
const s1 = { total: 6000, errors: 60, sumSeconds: 90 }, s2 = { total: 6600, errors: 90, sumSeconds: 105 };
check("rate: 600 so'rov / 60 s = 10", () => near(red(s1, s2, 60).rate, 10));
check("errorRatio: 30/600 = 0.05", () => near(red(s1, s2, 60).errorRatio, 0.05));
check("avgSeconds: 15 s / 600 = 0.025", () => near(red(s1, s2, 60).avgSeconds, 0.025));
check("trafik bo'lmasa errorRatio va avgSeconds 0 (NaN emas)", () => {
  const r = red(s2, s2, 60);
  return r.rate === 0 && r.errorRatio === 0 && r.avgSeconds === 0;
});
check("reset: counter 1000 dan 30 ga tushdi, o'sish 30", () => {
  const r = red({ total: 1000, errors: 50, sumSeconds: 100 }, { total: 30, errors: 3, sumSeconds: 3 }, 15);
  return near(r.rate, 2) && near(r.errorRatio, 0.1) && near(r.avgSeconds, 0.1);
});
check("CPU: 100 dan 154 gacha 60 s, 1 yadro = 0.9", () => near(cpuUtilization(100, 154, 60, 1), 0.9));
check("CPU: 2 yadroli limitda yarmi, reset bilan", () => near(cpuUtilization(500, 12, 10, 2), 0.6));
```

## Qachon qo'llamaslik kerak

- **RED hamma narsaga mos emas.** Batch vazifalar, navbat konsumerlari va cron'lar so'rov-javob emas: ularda "oxirgi muvaffaqiyatli ishga tushish vaqti", navbat uzunligi va ish davomiyligi (USE va golden signals saturation) muhimroq. Worker uchun RED'ni majburan qo'llash, "rate 0" ni muammo deb ko'rsatadi.
- **Hamma default metrikani dashboard'ga qo'ymang.** 31 default metrika dashboard'ga to'ldirilsa, signal shovqinda yo'qoladi. Har resurs uchun bitta utilization, bitta saturation va bitta error ko'rsatkichini tanlang.
- **Utilization'ga alert qo'ymang.** CPU yoki ELU 85% foydalanuvchiga ta'sir qilmasa, odamni uyg'otish uchun sabab emas. Alert alomatga (RED, SLO) qo'yiladi, USE esa diagnostika va ticket'ga.
- **O'rtacha latency'ga ishonmang.** Yuqoridagi aralash yuklamada o'rtacha 87 ms, p99 esa 591 ms edi. Yuklama notekis bo'lsa o'rtacha eng yomon so'rovlarni yashiradi (97-dars).
- **Event loop lag'ni sinxron kod uchun yagona dalil deb bilmang.** GC pauzalari, juda ko'p mikrotasklar va jarayon CPU throttling'i ham lag beradi (56-dars). Lag yuqori bo'lsa profiling bilan tasdiqlang (105-dars).
- **Alohida histogram har endpoint uchun shart emas.** Bitta histogram `route` label bilan yetadi, lekin bucket'lar hamma route'ga bir xil bo'ladi: 5 ms va 5 s endpoint'larni bir bucket to'plami qamrab olmasa, ularni ajrating.

## Production'da

- **Har servis uchun standart to'plam.** Histogram `http_request_duration_seconds{method, route, status}` (Rate, Errors, Duration), gauge `http_requests_in_flight`, `collectDefaultMetrics()` va event loop utilization. Hamma servisda bir xil nomlar dashboard va alert'larni qayta ishlatish imkonini beradi.
- **RED panel'lari.** Rate (`sum by (route) (rate(..._count[$__rate_interval]))`), error ratio (5xx ulushi) va p99. `/metrics` va health route'larini chiqarib tashlang (100-darsda dashboard dizayni).
- **USE panel'lari.** ELU va lag p99, `rate(process_cpu_seconds_total)` limitga nisbati, RSS limitga nisbati, `process_open_fds / process_max_fds`, GC davomiyligi, pool saturation (kutayotgan ulanishlar).
- **Signallar.** ELU 1 ga yaqin va lag p99 > 100 ms bo'lsa, RED alert'i qizarishidan oldin ham ticket oching. Event loop lag'ni tekshirishning aniq chegarasi ilovaga bog'liq: o'zingizning bazaviy qiymatingizni o'lchang.
- **Sozlash.** CPU ishlarini `worker_threads` yoki alohida worker'ga ko'chiring, so'rov handler'ida sinxron og'ir hisoblash (katta JSON parse, regex, kripto) bo'lmasin. Bir nechta yadroli pod'larda Node.js bitta oqim ishlatadi: yadrolar soni o'tkazuvchanlikni oshirmaydi, pod soni oshiradi.
- **Checklist.** Servis uchun: (1) RED histogram bor, (2) route shabloni label, (3) default metrikalar yoqilgan, (4) ELU va lag ko'rinadi, (5) RED alert'i SLO'ga bog'langan, (6) har pool uchun saturation metrikasi.

## Xulosa

- RED (Rate, Errors, Duration) servis foydalanuvchiga qanday ko'rinishini, USE (Utilization, Saturation, Errors) har resursda nima cheklayotganini o'lchaydi; golden signals ikkalasini to'rtta signalga birlashtiradi.
- Alert alomatga (RED, SLO), diagnostika sababga (USE) qo'yiladi. Xato latency'sini alohida kuzating: tez xatolar o'rtachani yashiradi.
- Bitta histogram `_count` bilan Rate va Errors'ni, `_bucket` bilan Duration'ni beradi; route label'i shablon bo'lishi shart.
- Node.js'da asosiy resurs event loop: lag saturation'ni, `eventLoopUtilization` utilization'ni ko'rsatadi. Real o'lchovda 80 ms CPU ishi boshqa route'ning o'tkazuvchanligini 1633 dan 36 so'rov/s ga tushirdi, xato bo'lmasdan.
- Saturation utilization 100% ga yetmasdan oldin ko'rinadi; shuning uchun navbat, lag va in-flight o'lchanadi.
- Counter reset'ni hisobga olmasdan qo'lda hisoblangan rate manfiy bo'ladi; nolga bo'lishdan NaN chiqmasligi kerak.
