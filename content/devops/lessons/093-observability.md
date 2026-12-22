---
n: 93
slug: observability
title: "Observability nima: metrics, logs, traces va profiles"
summary: "Monitoring va observability farqi: dashboard 'nima buzildi'ni ko'rsatadi, 'nega buzildi'ni topish uchun esa savolni oldindan bilmasdan so'rash imkoni kerak. To'rt signal (metrics, logs, traces, profiles), ularning har biri qaysi savolga javob berishi, narxi yuklamaga qanday bog'liqligi (metrika namunalari so'rovlar soniga bog'liq emas, log hajmi chiziqli o'sadi) va signallarni bir-biriga bog'lash (label, trace_id). Laboratoriyada bitta incident metrika, log va trace bilan ketma-ket tekshiriladi; real k3s API server /metrics endpoint'ining hajmi o'lchanadi."
duration: 55
sources:
  - id: o11y-book
    note: "Observability'ning ta'rifi, oldindan aytib bo'lmaydigan savollar va yuqori o'lchamli (wide) hodisalar g'oyasi"
  - id: otel-signals
    note: "OpenTelemetry signal'lari: traces, metrics, logs, baggage; profiles va events hali ishlab chiqilmoqda"
  - id: sre-monitoring
    note: "6-bob: white-box va black-box monitoring, simptom va sabab, to'rtta oltin signal, 'nima buzildi va nega' savoli"
quiz:
  - q: "02:10 da alert keldi: 'ingest-api p99 > 1s'. Dashboard'da faqat /v1/report route'i sekinlashgani ko'rinadi, CPU va xotira normal. Qaysi signal 'bu so'rov vaqtining qaysi qismi qaysi bog'liq servisda ketdi' savoliga to'g'ridan-to'g'ri javob beradi?"
    options:
      - "Yana bir metrika: har bir servis uchun o'rtacha javob vaqtining grafigi"
      - "Node'lar CPU va xotira sarfini route'lar bilan yonma-yon ko'rsatadigan grafik"
      - "Distributed trace: so'rov span'lari vaqt qayerda ketganini ko'rsatadi"
      - "Har servis log'idagi qatorlar sonining vaqt bo'yicha umumiy taqsimoti"
    answer: 2
    explain: "Metrika yig'indi (aggregate) beradi: route sekin, lekin so'rov ichida vaqt qayerga ketgani ko'rinmaydi. O'rtacha javob vaqti va CPU ham simptomni qayta aytadi. Trace har so'rovni span daraxti sifatida saqlaydi va kritik yo'lni ko'rsatadi. Log qatorlari soni vaqt taqsimotini bermaydi."
  - q: "Laboratoriya jadvalida yuklama 10 dan 1000 rps gacha oshganda metrika namunalari soni 20 da qoldi, log hajmi esa 96 KiB dan 9.7 MiB gacha o'sdi. Nega?"
    options:
      - "Namunalar soni series va scrape soniga bog'liq, log esa har so'rovga yoziladi"
      - "Metrika namunalari yaxshi siqiladi, shuning uchun ularning soni ham o'smay qoladi"
      - "Log'ga xatolar yoziladi, yuklama oshgani sari xatolar ulushi ham keskin ko'payadi"
      - "Prometheus 20 tadan ortiq namunani har scrape'da o'chirib, joyni bo'shatib turadi"
    answer: 0
    explain: "Counter qiymati har so'rovda faqat oshadi, yangi namuna yaratilmaydi. Namuna scrape paytida bir marta olinadi. Log esa hodisa oqimi: har so'rov - bitta qator. Siqish, faqat xatolarni yozish yoki o'chirish bu farqning sababi emas."
  - q: "Mijozlar faqat bitta qurilma modelidan (tracker-x7) yuborilgan so'rovlarda 502 olayotganini aytmoqda. Dashboard hamma joyda yashil. Nega standart dashboard buni ko'rsatmadi va nima kerak?"
    options:
      - "Dashboard juda kam yangilangan: refresh oralig'ini qisqartirsa, 502'lar ko'rinadi"
      - "Metrikalar o'rtacha qiymatnigina o'lchaydi: xatolar uchun alohida dashboard kerak"
      - "Prometheus 502 qaytgan so'rovlarni yig'maydi: ularni faqat node log'idan olish kerak"
      - "Agregatsiya model o'lchamini yo'qotgan: maydonli log yoki span atributlari kerak"
    answer: 3
    explain: "Oldindan tanlangan label'lar bilan yig'ilgan metrika faqat shu kesimlarda javob beradi. device_model ni metrika label'iga qo'shish seriyalar sonini ko'paytiradi (98-dars). Observability'ning g'oyasi: oldindan bilmagan savolni ham kod o'zgartirmasdan berish imkoni. Dashboard yangilanish tezligi yoki Prometheus imkoniyati bu yerda sabab emas."
  - q: "Jamoa 'node'ning CPU'si 85% dan oshsa page ber' alert'ini yozdi. Har kecha uyg'otadi, lekin foydalanuvchilar hech narsa sezmaydi. SRE kitobi tamoyiliga ko'ra nimani o'zgartirish kerak?"
    options:
      - "CPU chegarasini 95% ga ko'tarib, page yuboradigan shu alert'ni saqlab qolish"
      - "Page'ni foydalanuvchi sezadigan simptomga (xato, javob vaqti) bog'lash kerak"
      - "Alert'ni ham, CPU grafigini ham o'chirib, node'ni umuman kuzatmay qo'yish"
      - "Shu 85% chegarani metrikadan emas, log yozuvlaridan hisoblaydigan qilish"
    answer: 1
    explain: "SRE kitobi 'nima buzildi' (simptom) va 'nega' (sabab) savollarini ajratadi: page simptom uchun, sabab esa tekshiruv uchun. Chegarani surish muammoni yashiradi. CPU kuzatuvi diagnostika uchun kerak, uni butunlay tashlab bo'lmaydi. Log asosida qilish alertning mohiyatini (simptom) o'zgartirmaydi."
  - q: "Log qatorida trace_id maydoni bor. Bu nima beradi?"
    options:
      - "Log hajmini kamaytiradi: trace_id takroriy maydonlar o'rnini bosadi"
      - "Log qatorlarini avtomatik metrikaga aylantirib, dashboard'ga chiqaradi"
      - "Log qatoridan shu so'rovning trace'iga o'tish imkonini beradi"
      - "Trace'larni sampling'siz to'liq saqlashni ta'minlab, yo'qolishining oldini oladi"
    answer: 2
    explain: "Korrelyatsiya ID signallarni bir-biriga ulaydi: log'dagi xatodan trace'ga, trace'dagi span'dan shu so'rovning log'lariga o'tish mumkin. Log hajmini kamaytirmaydi (bir maydon qo'shiladi), metrikaga aylantirmaydi va sampling qarorini ham o'zgartirmaydi."
  - q: "Backend dasturchi incident paytida mijozni topish uchun http_requests_total counter'iga user_id label'ini qo'shdi. Faol foydalanuvchilar soni 200 000 ga yaqin. Nima bo'ladi?"
    options:
      - "Deyarli hech narsa: label qiymatlari metrika ichida bepul saqlanadigan maydon"
      - "Har user_id alohida series yaratadi: xotira o'sib, so'rovlar sekinlashadi"
      - "Metrika shunday label qo'shilgach, avtomatik log oqimiga aylanib ketadi"
      - "Prometheus default'da birinchi 1000 qiymatni saqlab, qolganini jim tashlaydi"
    answer: 1
    explain: "Metrikada har label kombinatsiyasi alohida seriya. Cheksiz yoki katta qiymatlar to'plami (user_id, reqId, email) cardinality portlashiga olib keladi (98-dars). Bunday yuqori o'lchamli maydonlar uchun hodisa signallari (log, trace) mos. Prometheus qiymatlarni jim tashlamaydi, agar sample_limit qo'yilmagan bo'lsa."
task:
  title: "Log qatorlaridan route bo'yicha statistika"
  prompt: |
    Har qator bitta so'rov haqidagi JSON log: `{"route":"/orders","status":503,"duration_ms":1500}`. Ikki funksiya yozing:

    - `nearestRank(sorted, q)` - tartiblangan ro'yxatdan nearest-rank usulida `q` kvantilni oladi: `ceil(q * n)`-o'rindagi qiymat (o'rin 1 dan boshlanadi).
    - `fromLogs(lines)` - route bo'yicha `{ requests, errors, errorRatio, p95 }` qaytaradi. Xato deb faqat 5xx status hisoblanadi (404 xato emas). JSON bo'lmagan yoki `route`, `status`, `duration_ms` maydonlaridan biri yo'q qatorlar jim o'tkazib yuboriladi (production loglarida har xil axlat bo'ladi).

    Starter 4xx ni ham xato hisoblaydi, buzuq qatorda yiqiladi va p95 ni noto'g'ri oladi. Testlar kichik qo'lda tuzilgan misollar va boshqa ma'lumot bilan tekshiradi.
  lang: ts
  starter: |
    type Stat = { requests: number; errors: number; errorRatio: number; p95: number };

    // Nearest-rank kvantil: sorted tartiblangan, q 0..1. O'rin = ceil(q * n), 1 dan boshlab.
    function nearestRank(sorted: number[], q: number): number {
      // TODO
      return sorted[0];
    }

    // Har qator - bitta so'rov haqida JSON log. Buzuq qatorlar o'tkazib yuboriladi.
    function fromLogs(lines: string[]): Record<string, Stat> {
      const acc: Record<string, { n: number; err: number; d: number[] }> = {};
      for (const line of lines) {
        const e = JSON.parse(line); // TODO: xato bersa qatorni o'tkazib yuboring; maydonlar yo'q bo'lsa ham
        const a = (acc[e.route] ??= { n: 0, err: 0, d: [] });
        a.n++;
        if (e.status >= 400) a.err++; // TODO: faqat 5xx
        a.d.push(e.duration_ms);
      }
      const out: Record<string, Stat> = {};
      for (const [route, a] of Object.entries(acc)) {
        const sorted = [...a.d].sort((x, y) => x - y);
        out[route] = { requests: a.n, errors: a.err, errorRatio: a.err / a.n, p95: nearestRank(sorted, 0.95) };
      }
      return out;
    }

    const sample = [
      '{"route":"/orders","status":200,"duration_ms":30}',
      '{"route":"/orders","status":503,"duration_ms":1500}',
      '{"route":"/cart","status":404,"duration_ms":12}',
      '{"route":"/cart","status":200,"duration_ms":18}',
    ];
    console.log(JSON.stringify(fromLogs(sample)));
  solution: |
    type Stat = { requests: number; errors: number; errorRatio: number; p95: number };

    // Nearest-rank kvantil: sorted tartiblangan, q 0..1. O'rin = ceil(q * n), 1 dan boshlab.
    function nearestRank(sorted: number[], q: number): number {
      const rank = Math.max(1, Math.ceil(q * sorted.length));
      return sorted[rank - 1];
    }

    // Har qator - bitta so'rov haqida JSON log. Buzuq qatorlar o'tkazib yuboriladi.
    function fromLogs(lines: string[]): Record<string, Stat> {
      const acc: Record<string, { n: number; err: number; d: number[] }> = {};
      for (const line of lines) {
        let e: any;
        try {
          e = JSON.parse(line);
        } catch {
          continue;
        }
        if (!e || typeof e.route !== "string" || typeof e.status !== "number" || typeof e.duration_ms !== "number") continue;
        const a = (acc[e.route] ??= { n: 0, err: 0, d: [] });
        a.n++;
        if (e.status >= 500) a.err++;
        a.d.push(e.duration_ms);
      }
      const out: Record<string, Stat> = {};
      for (const [route, a] of Object.entries(acc)) {
        const sorted = [...a.d].sort((x, y) => x - y);
        out[route] = { requests: a.n, errors: a.err, errorRatio: a.err / a.n, p95: nearestRank(sorted, 0.95) };
      }
      return out;
    }

    const sample = [
      '{"route":"/orders","status":200,"duration_ms":30}',
      '{"route":"/orders","status":503,"duration_ms":1500}',
      '{"route":"/cart","status":404,"duration_ms":12}',
      '{"route":"/cart","status":200,"duration_ms":18}',
    ];
    console.log(JSON.stringify(fromLogs(sample)));
  solutionNotes: |
    - Log har so'rov uchun xom hodisa: statistikani o'qish paytida hisoblaymiz. Metrikada esa aynan shu hisob yozish paytida counter bilan oldindan bajariladi. Shu sabab log bilan javob moslashuvchan, lekin qimmat.
    - `JSON.parse` xato bersa `try/catch` bilan qatorni tashlaymiz. Production loglarida stack trace bo'laklari, qisqargan qatorlar va boshqa formatlar uchraydi.
    - Maydonlar turini tekshiramiz (`typeof`), aks holda `undefined` route nomi `"undefined"` bo'lib statistikani buzadi.
    - Xato ulushi uchun faqat 5xx olinadi: 404 klient xatosi, servis buzilganini bildirmaydi.
    - Nearest-rank: `ceil(q * n)` o'rindagi qiymat, interpolatsiya yo'q. 20 ta qiymatda p95 - 19-o'rin. Prometheus'ning `histogram_quantile` esa bucket ichida interpolatsiya qiladi (97-dars).
  checklist:
    - "Buzuq JSON va maydonlari yo'q qatorlar o'tkazib yuboriladi"
    - "Faqat 5xx xato hisoblanadi"
    - "p95 nearest-rank bilan, tartiblangan nusxadan olinadi"
    - "errorRatio xatolar sonini shu route so'rovlari soniga bo'ladi"
---

## Muammo

02:10 da telefon jiringlaydi: `ingest-api p99 latency > 1s`. Dashboard ochiladi. Grafik aniq: faqat `/v1/report` route'i sekinlashgan, qolganlari normal. CPU va xotira ham normal, pod'lar `Running`, restart yo'q. Muammo bor, lekin sababi grafikda emas. Sekinlik `ingest-api` ichidami, PostgreSQL'dami, Redis'dami, yoki tashqi narx servisidami? Faqat bir qurilma modeli ta'sirlanganmi? Faqat bitta pod'dami? Dashboard bunga javob bermaydi, chunki uni quyidagi savollarni oldindan o'ylab chizgan edik: "umumiy so'rovlar soni", "xato ulushi", "p99". Hozirgi savol esa yangi.

Ikkinchi holat teskari. Jamoa hamma narsani log'ga yozadi, oyiga o'nlab terabayt, qidiruv sekin va qimmat, lekin incident paytida "shu so'rov uchun vaqt qayerda ketdi" degan savolga baribir qator-qator qo'lda o'qib javob topiladi. Uchinchi holat: o'rtacha javob vaqti 80 ms, hamma yashil, lekin foydalanuvchilarning yuzdan biri 5 soniya kutmoqda. O'rtacha buni yashiradi.

Bu uch holat bir asosdan kelib chiqadi: har signal (metrika, log, trace) boshqa savolga javob beradi, boshqacha narx bilan, boshqacha yo'qotishlar bilan. Qaysi signal qaysi savol uchun ekanini bilmay turib Prometheus yoki Grafana sozlash kerakli natija bermaydi. Bu dars 12-modul uchun xarita: keyingi darslarda (94-105) har signalni alohida ko'ramiz.

## Asosiy g'oya

### Monitoring va observability

Monitoring oldindan tanlangan ko'rsatkichlarni o'lchaydi va chegaradan chiqsa xabar beradi. Google SRE kitobi (6-bob) monitoring tizimi ikki savolga javob berishi kerak deydi: nima buzildi va nega. Birinchisi simptom (foydalanuvchi sezadigan narsa), ikkinchisi sabab. Alert simptom bo'yicha chaqirilishi, sababni topish esa tekshiruv ishi bo'lishi kerak. "Node CPU 85%" sabab yoki mayda holat bo'lishi mumkin, lekin o'zi simptom emas.

Observability tizim tashqi chiqishlaridan (telemetriya) ichki holatini baholash qobiliyati. Amaliy ma'noda "Observability Engineering" kitobi buni shunday qo'yadi: oldindan bilmagan savolni ham kodni qayta deploy qilmasdan berish imkoni. Dashboard "ma'lum noma'lumlar"ni (known unknowns) ushlaydi: nimani kuzatishni bilamiz. Observability "noma'lum noma'lumlar" (unknown unknowns) uchun: nima buzilganini ham, qaysi kesimda buzilganini ham oldindan bilmaymiz. Bu ikki tushuncha raqib emas: monitoring (alert va dashboard) observability'ning bir qismidan foydalanadi.

### To'rt signal

OpenTelemetry hujjati signal'larni quyidagicha sanaydi: traces, metrics, logs va baggage (signallar orasida uzatiladigan kontekst). Profiles (kod darajasida resurs ishlatilishi) va events (maxsus turdagi log) hali ishlab chiqilmoqda. Biz amaliy to'rttasini ko'ramiz:

| Signal | Nima | Javob beradigan savol | Narx qanday o'sadi | Zaif tomoni |
|---|---|---|---|---|
| Metrics | Vaqt bo'yicha raqamlar (counter, gauge, histogram), oldindan yig'ilgan | "Qancha? Qanchalik tez? Trend qanday?" | Seriyalar soni (label kombinatsiyalari) x scrape'lar | Kesim oldindan tanlanadi; bitta so'rovga tushib bo'lmaydi |
| Logs | Hodisalar yozuvi, har biri vaqt belgisi va matn yoki maydonlar bilan | "Aynan nima sodir bo'ldi? Xato matni nima?" | Hodisalar soni x qator hajmi | Hajm yuklamaga chiziqli; qidiruv qimmat |
| Traces | Bitta so'rovning servislar bo'ylab yo'li, span daraxti | "Vaqt qayerda ketdi? Qaysi bog'liq servis?" | So'rovlar x span'lar x sampling ulushi | Sampling'da noyob holat yo'qolishi mumkin; instrumentatsiya kerak |
| Profiles | Kod darajasida CPU, xotira ishlatilishi | "Qaysi funksiya CPU yeydi?" | Doimiy profiling uchun namunalar | Hali yangi, keng tarqalmagan |

### Qanday ishlatiladi: savoldan signalga

Odatiy tekshiruv tartibi (mermaid sxema):

```mermaid
flowchart LR
  A["Alert: simptom (p99, xato ulushi)"] --> B["Metrics: qaysi route, pod, vaqt?"]
  B --> C["Traces: so'rov vaqti qayerda ketdi?"]
  C --> D["Logs: shu span'ning xato matni"]
  C --> E["Profiles: shu funksiya nega CPU yeydi?"]
  D --> F["Tuzatish va yangi alert/dashboard"]
  E --> F
```

Metrika "qayerda va qachon" ni ko'rsatadi, trace "so'rov ichida qayerda" ni, log "aynan nima" ni, profil "kodning qaysi qatori" ni. Signallar bitta identifikator orqali bog'lanadi: metrika va trace'lar `service`, `route`, `pod` kabi umumiy label'larga, log va trace'lar `trace_id` ga ega bo'lsa, log qatoridan trace'ga o'tish mumkin. Bu 101-104 darslarda amalda ko'riladi.

## Chuqurroq: narx, o'lcham va bog'lanish

### Yuklamaga bog'liqlik

Metrika oldindan yig'ilgan. Counter har so'rovda faqat bitta sonni oshiradi, yangi yozuv yaratmaydi. Prometheus esa seriyani har scrape'da bir marta o'qiydi. Natijada metrika hajmi (seriyalar x scrape'lar) so'rovlar soniga deyarli bog'liq emas, label qiymatlari to'plamiga bog'liq. Log va trace esa hodisa oqimi: so'rovlar ikki barobar ko'p bo'lsa, qatorlar ham ikki barobar. Shuning uchun trace'lar odatda sampling qilinadi (104-dars), log'larni esa daraja va namuna bilan boshqaradilar. Pastdagi laboratoriya aynan shuni ko'rsatadi.

### Oldindan yig'ish nimani yo'qotadi

Metrika yozish paytida hisoblangan: "`/v1/report` uchun p99 = 2.3 s". Qaysi so'rov 2.3 s bo'lgani, uni kim yuborgani, qaysi bog'liq servis sekin bo'lgani yo'q. Bu yo'qotish evaziga metrika arzon va tez. Kesimni yangi o'lchamga (masalan, `device_model`) kengaytirish uchun label qo'shish kerak, bu esa seriyalar sonini ko'paytiradi (98-dars). Shu sababli yuqori kardinallikli maydonlar (`user_id`, `reqId`, `device_model`) hodisa signallarida (log, span atributlari) saqlanadi.

"Wide event" g'oyasi: har so'rov uchun bitta boy hodisa (ko'p maydonli: route, status, davomiylik, qurilma, versiya, feature flag, tenant). Shu hodisalardan har qanday kesim keyinroq so'rov bilan hisoblanadi. Bu moslashuvchan, lekin yozish va saqlash yuklamaga chiziqli.

### O'rtacha yolg'on gapiradi

O'rtacha javob vaqti 80 ms bo'lib, bir foiz so'rov 5 soniya olishi mumkin. Shu sababli javob vaqti taqsimot sifatida (histogram, 97-dars) va p95/p99 bilan ko'riladi, o'rtacha bilan emas. Metrika turi (94-dars) tanlovi shu bilan bog'liq.

### Simptom va sabab

Alert simptomga bog'lanadi: foydalanuvchi sezadigan xato ulushi yoki javob vaqti. CPU, disk, navbat uzunligi kabi sabab ko'rsatkichlari dashboard'da va tekshiruvda ishlatiladi. Amalda sabab alert'lari ko'payib ketadi, chunki ularni yozish oson, lekin ularning ko'pi foydalanuvchiga ta'sir qilmaydi va jamoani charchatadi (108-dars). SRE kitobi to'rtta "oltin signal"ni (latency, traffic, errors, saturation) ajratadi; ularni 99-darsda ko'ramiz.

## Misol: bitta incident, uchta signal

### Narx yuklamaga qanday bog'liq

Avval 60 soniyalik oyna: 15 soniyada bir scrape (metrika) va har so'rovga bitta JSON qator (log). Yuklama 10, 100, 1000 rps.

```ops run
const { prom, logs } = ops;
// 60 soniya, 15 soniyada bir scrape; yuklama 10, 100 va 1000 rps
function metricSamples(rps: number) {
  const db = new prom.TSDB();
  for (const route of ["/v1/points", "/v1/devices"])
    for (const code of ["200", "500"])
      db.add("http_requests_total", { job: "ingest-api", route, code }, prom.gen.counter({ rate: rps / 4, end: 60, step: 15, seed: 1 }));
  return db.samples;
}
ops.table([10, 100, 1000].map((rps) => {
  const L = logs.generate({ duration: 60, rps, seed: 1 });
  const bytes = L.reduce((a, e) => a + e.line.length + 1, 0);
  return { rps, "metrika namunalari": metricSamples(rps), "log qatorlari": L.length, "log hajmi": ops.bytesHuman(bytes) };
}));
```

```text
 rps  | metrika namunalari | log qatorlari | log hajmi
------+--------------------+---------------+-----------
 10   | 20                 | 592           | 96.3Ki
 100  | 20                 | 6060          | 992.3Ki
 1000 | 20                 | 60129         | 9.7Mi
```

To'rt seriya, to'rt scrape: 20 namuna, yuklamadan qat'i nazar. Log esa yuklamaga chiziqli: 1000 rps da bir daqiqada 60 mingdan ortiq qator, 10 MiB atrofida (har qator 160 bayt atrofida). Sutkada bu 14 GB atrofida, bitta servis uchun. Bu laboratoriya modeli (qator formati va davomiyligi ataylab tanlangan), lekin chiziqli o'sish qonuni real.

### Real klaster: bitta scrape qancha

Klasterning o'zi observability manbai. k3s'dagi API server `/metrics` endpoint'i Prometheus formatida javob beradi (95-darsda scrape qilamiz). Bir marta o'qib, turlar bo'yicha sanaymiz:

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
kubectl get --raw /metrics > /tmp/l93/m.txt
grep '^# TYPE' /tmp/l93/m.txt | awk '{print $4}' | sort | uniq -c
echo "namunalar: $(grep -vc '^#' /tmp/l93/m.txt)  hajm: $(wc -c < /tmp/l93/m.txt) bayt"
```

```text
    248 counter
    172 gauge
    123 histogram
      2 summary
namunalar: 55785  hajm: 7863281 bayt
```

Bitta scrape'da 55 mingdan ortiq namuna va 7.9 MB matn. 15 soniyalik interval bilan bu soniyasiga 3600 dan ortiq namuna, faqat API serverdan. Ko'p qismi 123 ta histogram'ning bucket qatorlari (`le` label'i bilan). Bu raqamlar metrika "arzon" ekanini bekor qilmaydi, lekin "label kombinatsiyalari soni" qanday tez o'sishini ko'rsatadi: 98-darsda shu mavzuga qaytamiz. `kubectl top` esa boshqa yo'l bilan olingan metrikalar (metrics-server), loglar esa `kubectl logs` bilan:

```bash
kubectl top nodes
kubectl -n kube-system logs deploy/coredns --tail=2
```

```text
NAME   CPU(cores)   CPU(%)   MEMORY(bytes)   MEMORY(%)   
vm     1993m        49%      8304Mi          51%         
[WARNING] No files matching import glob pattern: /etc/coredns/custom/*.override
[WARNING] No files matching import glob pattern: /etc/coredns/custom/*.server
```

Ikki xil signal ikki xil kanal bilan keldi: metrika raqam sifatida (CPU va xotira), log esa matn qatori sifatida. Trace'lar bu klasterda yo'q: ular ilova instrumentatsiyasi va collector talab qiladi (103-104 darslar).

### Incident: metrika, log, trace ketma-ket

Endi bitta incidentni uch signal bilan tekshiramiz. Ma'lumotlar o'quv uchun qo'lda tuzilgan (metrika, log va trace uchta alohida generator), maqsad har signal qaysi savolga javob berishini ko'rsatish. Voqea: 600-1200 soniya oralig'ida `/orders` ning 5xx ulushi oshadi.

```ops run
const { prom, logs, trace } = ops;
// 1) METRIKA: qaysi route, qachon? (counter'lar, 15 soniyalik scrape)
const db = new prom.TSDB();
const bad = (t: number) => t >= 600 && t < 1200;
let seed = 1;
for (const route of ["/orders", "/cart"]) {
  db.add("http_requests_total", { job: "api", route, status: "200" }, prom.gen.counter({ rate: (t) => (route === "/orders" && bad(t) ? 16 : 20), end: 1800, seed: seed++ }));
  db.add("http_requests_total", { job: "api", route, status: "503" }, prom.gen.counter({ rate: (t) => (route === "/orders" && bad(t) ? 4 : 0.1), end: 1800, seed: seed++ }));
}
console.log("1) xato ulushi, t=900:");
prom.print(prom.query(db, 'sum by (route) (rate(http_requests_total{status=~"5.."}[5m])) / sum by (route) (rate(http_requests_total[5m]))', 900), { digits: 3 });

// 2) LOG: aynan qanday xato? (har so'rov - JSON qator)
const rnd = ops.prng(11);
const L: any[] = [];
for (let i = 0; i < 400; i++) {
  const t = 1700000000 + i * 1.5;
  const orders = rnd() < 0.5, slow = orders && t > 1700000200 && rnd() < 0.8;
  L.push({ ts: t, labels: { app: "api", namespace: "prod", pod: "api-7d9f8c-x2k4p" }, line: logs.json({ level: slow ? "error" : "info", time: Math.round(t * 1000), route: orders ? "/orders" : "/cart", status: slow ? 503 : 200, duration_ms: slow ? 1500 : 30, msg: slow ? "pricing: timeout after 1500ms" : "request completed" }) });
}
console.log("2) 503 qatorlari matn bo'yicha:");
logs.query(L, 'sum by (msg) (count_over_time({app="api"} | json | status = 503 [10m]))', { time: 1700000600 }).print();

// 3) TRACE: bitta so'rovda vaqt qayerda ketdi?
const req = trace.simulateRequest({ service: "api", op: "GET /orders", dur: 4, children: [
  { service: "orders", op: "SELECT orders", db: "postgresql", dur: 25 },
  { service: "pricing", op: "GET /prices", dur: 1500, error: "timeout" }] }, { seed: 5 });
console.log("3) bitta so'rov trace'i:");
req.print();
```

```text
1) xato ulushi, t=900:
{route="/cart"}    0.005
{route="/orders"}  0.202
2) 503 qatorlari matn bo'yicha:
 series                                | value
---------------------------------------+-------
 {msg="pricing: timeout after 1500ms"} | 119
3) bitta so'rov trace'i:
Trace b0c5389f1597b875e73ac7bda903774c  (4 span, 3 servis, 1531ms)
api      GET /orders        |!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!| 1531ms
orders     → SELECT orders  |█                                       | 25ms
api        → GET /prices    | !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!| 1502ms
pricing      GET /prices    | !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!| 1500ms
```

Uch savol, uch javob. Metrika: `/orders` da xato ulushi 20% atrofida, `/cart` da deyarli nol: muammo bitta route'da va aniq vaqtda. Log: 503 qatorlarining matni `pricing: timeout after 1500ms`: demak xato `pricing` servisiga chaqiruvda. Trace: `api` so'rovi 1531 ms, shundan 1500 ms `pricing` ga qo'ng'iroqda, `SELECT orders` esa 25 ms: baza aybdor emas. Birorta signal yolg'iz buni to'liq aytmaydi. Real tizimda log qatoridagi `trace_id` aynan shu trace'ga olib boradi (101-darsda).

### Mashq: log'dan statistika

Log'dan metrikaga teskari yo'l: xom hodisalardan o'qish paytida yig'ish. Bu moslashuvchan (istalgan kesim), lekin yuklamaga chiziqli arzon emas. Pastdagi funksiyalarni to'ldiring.

```ops run
type Stat = { requests: number; errors: number; errorRatio: number; p95: number };

// Nearest-rank kvantil: sorted tartiblangan, q 0..1. O'rin = ceil(q * n), 1 dan boshlab.
function nearestRank(sorted: number[], q: number): number {
  // TODO
  return sorted[0];
}

// Har qator - bitta so'rov haqida JSON log. Buzuq qatorlar o'tkazib yuboriladi.
function fromLogs(lines: string[]): Record<string, Stat> {
  const acc: Record<string, { n: number; err: number; d: number[] }> = {};
  for (const line of lines) {
    const e = JSON.parse(line); // TODO: xato bersa qatorni o'tkazib yuboring; maydonlar yo'q bo'lsa ham
    const a = (acc[e.route] ??= { n: 0, err: 0, d: [] });
    a.n++;
    if (e.status >= 400) a.err++; // TODO: faqat 5xx
    a.d.push(e.duration_ms);
  }
  const out: Record<string, Stat> = {};
  for (const [route, a] of Object.entries(acc)) {
    const sorted = [...a.d].sort((x, y) => x - y);
    out[route] = { requests: a.n, errors: a.err, errorRatio: a.err / a.n, p95: nearestRank(sorted, 0.95) };
  }
  return out;
}

const sample = [
  '{"route":"/orders","status":200,"duration_ms":30}',
  '{"route":"/orders","status":503,"duration_ms":1500}',
  '{"route":"/cart","status":404,"duration_ms":12}',
  '{"route":"/cart","status":200,"duration_ms":18}',
];
console.log(JSON.stringify(fromLogs(sample)));
```

```ops test
const mk = (route: string, status: number, d: number) => JSON.stringify({ route, status, duration_ms: d });
check("404 xato emas, 503 xato", () => {
  const r = fromLogs([mk("/a", 404, 5), mk("/a", 200, 6), mk("/a", 503, 7), mk("/a", 500, 8)]);
  return r["/a"].requests === 4 && r["/a"].errors === 2 && r["/a"].errorRatio === 0.5;
});
check("buzuq qatorlar jim o'tkazib yuboriladi", () => {
  const r = fromLogs(["not json", '{"route":"/a","status":200}', "{", mk("/a", 200, 10), '{"status":500,"duration_ms":3}']);
  return Object.keys(r).length === 1 && r["/a"].requests === 1;
});
check("p95 nearest-rank: 1..20 da 19", () => {
  const lines = Array.from({ length: 20 }, (_, i) => mk("/a", 200, i + 1));
  return fromLogs(lines)["/a"].p95 === 19;
});
check("p95: tartiblanmagan 100 ta qiymatda 95", () => {
  const vals = Array.from({ length: 100 }, (_, i) => ((i * 37) % 100) + 1);
  return fromLogs(vals.map((v) => mk("/b", 200, v)))["/b"].p95 === 95;
});
check("route'lar alohida hisoblanadi", () => {
  const r = fromLogs([mk("/a", 500, 1), mk("/b", 200, 2), mk("/b", 200, 4)]);
  return r["/a"].errorRatio === 1 && r["/b"].errors === 0 && r["/b"].requests === 2;
});
check("nearestRank bitta elementda", () => nearestRank([42], 0.99) === 42 && nearestRank([1, 2, 3, 4], 0.5) === 2);
```

## Qachon qo'llamaslik kerak

- **Hamma signalni hamma servis uchun yoqish.** Har signalning narxi bor (saqlash, tarmoq, instrumentatsiya, kognitiv yuk). Ichki, kam trafikli cron vazifa uchun uch signalning to'liq to'plami ortiqcha: odatda `up`, xato soni va log yetarli.
- **Dashboard'ni maqsad qilish.** O'nlab grafikli devor tekshiruv tezligini oshirmaydi. Dashboard aniq savolga javob berishi kerak (100-dars), aks holda u dekor.
- **Hammasini log qilish.** `DEBUG` darajasi doimiy yoqilgan servis to'lov va qidiruv muammosini yaratadi. Log darajalari, sampling va saqlash muddati (retention) har signal uchun alohida tanlanadi.
- **Yuqori kardinallikli label'ni metrikaga qo'shish.** `user_id`, `email`, `reqId` metrika label'i emas. Bu hodisa signallarining ishi.
- **Observability = vositalar to'plami deb o'ylash.** Grafana, Loki va Tempo o'rnatilgan bo'lsa ham, servislar `trace_id`ni log'ga yozmasa, umumiy label nomlariga amal qilmasa, signallar bir-biri bilan bog'lanmaydi. Asosiy ish instrumentatsiya va kelishuvlarda.

## Production'da

Nimani o'lchash va tekshirish:

- Har servis uchun ikki simptom alert'i bo'lsin: xato ulushi va javob vaqti (SLO bilan, 106-107 darslar). Sabab ko'rsatkichlari alert emas, dashboard.
- Har signalning hajmi va narxini kuzating: Prometheus uchun seriyalar soni (`prometheus_tsdb_head_series`, 95-98 darslar), log uchun kunlik hajm va qator/soniya, trace uchun sampling ulushi.
- Log va trace'lar uchun kelishuv: `service`, `env`, `version`, `trace_id` maydonlari hamma servisda bir xil nomda.
- Incident paytida tartib: alert (simptom) -> metrikada kesim (route, pod, versiya, vaqt) -> trace'da kritik yo'l -> log'da aniq xato -> kerak bo'lsa profil. Har qadam keyingi signalga identifikator beradi.
- Checklist: servisning `/metrics` endpoint'i bor; JSON log `reqId` va `trace_id` bilan; trace'lar sampling bilan; dashboard va alert'lar servis README'sida bog'langan; har signal uchun retention yozilgan.

## Xulosa

- Monitoring ma'lum savollarga javob beradi (nima buzildi), observability esa oldindan bilmagan savolni ham berish imkonini beradi (nega buzildi, kimda, qaysi kesimda).
- Metrika arzon va tez, lekin oldindan yig'ilgan (kesim yo'qoladi); log har hodisani saqlaydi, lekin hajmi yuklamaga chiziqli; trace so'rov ichidagi vaqtni ko'rsatadi; profil kod darajasiga tushadi.
- Metrika namunalari soni seriyalar x scrape'lar; log va trace hajmi so'rovlar soniga bog'liq. Shu sabab yuqori kardinallikli maydonlar hodisa signallarida saqlanadi.
- Alert simptomga bog'lanadi, sabab ko'rsatkichlari tekshiruvga xizmat qiladi. O'rtacha qiymatlar emas, taqsimotlar (p95, p99) ko'riladi.
- Signallar `trace_id`, `service`, `route` kabi umumiy identifikatorlar orqali bog'lanadi; instrumentatsiya va nomlash kelishuvlari asbobdan muhimroq.
