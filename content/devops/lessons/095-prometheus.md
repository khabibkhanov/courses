---
n: 95
slug: prometheus
title: "Prometheus: scrape, pull modeli, service discovery va TSDB"
summary: "Prometheus arxitekturasi va pull modeli: nega server ilovadan metrikani o'zi oladi, bitta scrape qadamlari (service discovery, relabeling, so'rov, parse, TSDB'ga yozish, up va scrape_* qatorlari), default'lar (scrape_interval 1m, scrape_timeout 10s, lookback 5m, retention 15d). Real Prometheus 3.17 konteyneri Node.js ilovasi va k3s'dagi CoreDNS'ni (kubernetes_sd) scrape qiladi; target o'lganda staleness marker va up ko'rinadi. TSDB: head, WAL, 2 soatlik bloklar, compaction, retention va disk formulasi, bayt/namuna o'lchovi. Laboratoriyada scrape, up, staleness va rate oynasi va scrape interval nisbati; mashqda relabeling qoidalari yoziladi."
duration: 65
sources:
  - id: prom-overview
    note: "Arxitektura: server, exporter'lar, Pushgateway, service discovery, Alertmanager; qachon mos va qachon emas"
  - id: prom-data-model
    note: "Metrika nomi va label'lar, job va instance label'lari, namuna (float64 va vaqt belgisi)"
  - id: prom-config
    note: "global, scrape_configs, relabel_configs va metric_relabel_configs, kubernetes_sd_configs, file_sd_configs, default qiymatlar"
  - id: prom-storage
    note: "Lokal TSDB: 2 soatlik bloklar, WAL, 1-2 bayt/namuna, retention flag'lari, disk formulasi, klaster va NFS cheklovlari"
quiz:
  - q: "Targets sahifasida ingest-api DOWN, xato: context deadline exceeded. Scrape_interval 15s, scrape_timeout default. Nima bo'lgan?"
    options:
      - "Prometheus target'ga ulana olmayapti, chunki firewall yopiq; bu xato faqat shuni anglatadi"
      - "Metrikalar formati noto'g'ri, parse xatosi chiqqan"
      - "Prometheus xotirasi to'lgan"
      - "Scrape so'rovi scrape_timeout ichida tugamadi (target sekin javob beryapti yoki endpoint juda katta); timeout interval'dan oshmasligi kerak, shuning uchun uni ko'tarish o'rniga endpoint'ni tezlashtirish yoki qatorlarni kamaytirish kerak"
    answer: 3
    explain: "Context deadline exceeded - HTTP so'rov belgilangan muddatda javob olmagan. Ulanish rad etilsa xato 'connection refused' bo'ladi, parse xatosida esa format haqidagi xabar. Timeout interval'dan katta bo'la olmaydi (konfiguratsiya xatosi), shuning uchun asosiy chora endpoint'ni yengillashtirish."
  - q: "Scrape interval 60s. Dashboard'dagi rate(ingest_points_total[1m]) bo'sh qaytadi, [2m] esa ishlaydi. Nega?"
    options:
      - "Oyna ichida kamida ikki namuna bo'lishi kerak; 60s interval'da 1 daqiqalik chap-ochiq oyna (t-60s, t] odatda bitta namuna oladi. Oyna kamida interval'dan 2 baravar, tavsiya: 4 baravar katta bo'lsin"
      - "[1m] sintaksisi noto'g'ri, daqiqa 'min' deb yoziladi"
      - "rate() faqat 2 daqiqa va undan katta oynalarni qabul qiladi"
      - "Prometheus 1m oynada ma'lumotlarni saqlamaydi"
    answer: 0
    explain: "rate hisoblash uchun oyna ichida kamida ikki namuna kerak. 60s interval'da (t-60s, t] oyna odatda faqat bitta namunani oladi, shuning uchun natija bo'sh. Sintaksis to'g'ri (1m), cheklov 2 daqiqadan emas, namunalar sonidan. Prometheus oynadan qisqa muddatni ham saqlaydi."
  - q: "Kubernetes'da ingest-api pod'lari har deploy'da yangi IP oladi. Static_configs'dagi IP ro'yxatini kim yangilaydi?"
    options:
      - "Har deploy'dan keyin prometheus.yml'ni qo'lda o'zgartirib reload qilish"
      - "Pod'larga doimiy IP berish"
      - "kubernetes_sd_configs: Prometheus Kubernetes API'dan pod'larni topadi, relabel_configs esa qaysilarini scrape qilishni va qanday label berishni belgilaydi"
      - "Pushgateway'ga o'tish: pod'lar o'zi yuboradi"
    answer: 2
    explain: "Service discovery target ro'yxatini avtomatik yangilaydi: o'zgarishlar API'dan olinadi. Qo'lda yangilash ishonchsiz va sekin. Pod IP'sini qotirib bo'lmaydi (pod abstraksiyasi). Pushgateway uzoq ishlaydigan servislar uchun mo'ljallanmagan: up va staleness'ni yo'qotadi."
  - q: "Kechasi ishlaydigan va 20 soniyada tugaydigan cron vazifasi (scrape interval 1m) o'z metrikasini ko'rsatmoqchi. Pull modelida muammo nima va rasmiy chora qaysi?"
    options:
      - "Muammo yo'q: Prometheus jarayon tugagandan keyin ham scrape qiladi"
      - "Jarayon scrape'dan oldin tugab qolishi mumkin; tugashdan oldin natijani Pushgateway'ga yuborish (push) va Prometheus uni scrape qiladi. Pushgateway serverdan kelgan qatorlarni o'zi o'chirmaydi, shuning uchun ishlatilmagan guruhlar tozalanishi kerak"
      - "scrape_interval'ni 1 soniyaga tushirish"
      - "Cron vazifalarni metrika bilan o'lchab bo'lmaydi"
    answer: 1
    explain: "Qisqa jarayon scrape'ga ulgurmaydi. Pushgateway aynan service-level batch job'lar uchun: job natijasini yuboradi, Prometheus Pushgateway'dan scrape qiladi. Uning nozik joyi: qiymat o'chirilmaguncha qoladi, shuning uchun eski guruhlarni tozalash va timestamp metrikasini (oxirgi muvaffaqiyat vaqti) yuborish kerak. 1s interval hamma target'ni og'irlashtiradi va baribir kafolat bermaydi."
  - q: "ingest-api pod'i to'xtatildi. 13 soniyadan keyin (scrape_interval 5s) up{job=\"ingest-api\"} 0, http_requests_total esa instant so'rovda bo'sh. last_over_time(http_requests_total[5m]) esa eski qiymatni qaytaradi. Nega?"
    options:
      - "Prometheus 5 daqiqa kutib, keyin qatorlarni o'chiradi"
      - "Ma'lumot disk'dan o'chib ketgan, last_over_time esa keshdan o'qiydi"
      - "Muvaffaqiyatsiz scrape'da Prometheus shu target'ning oldingi qatorlariga staleness marker yozadi: instant so'rovda ular darhol ko'rinmay qoladi (5 daqiqalik lookback kutilmaydi), lekin namunalar TSDB'da turibdi va range funksiyalar ularni ko'radi"
      - "Bu xato (bug): up=0 bo'lsa hamma narsa o'chishi kerak"
    answer: 2
    explain: "Staleness marker maxsus qiymat: shu qator shu vaqtdan boshlab yo'q deb belgilaydi. Instant selector oxirgi namunani lookback ichida qidiradi, lekin marker topilsa qator chiqarib tashlanadi. Eski namunalar saqlanadi, last_over_time ularni oynada topadi (96-dars)."
  - q: "30 pod, har birida 150 qator, scrape_interval 15s, retention 15d. Hujjatdagi formula (1-2 bayt/namuna) bo'yicha disk hajmi nechaga yaqin?"
    options:
      - "80 MB atrofida"
      - "0.4-0.8 GB (4500 qator / 15 s = 300 namuna/s; 15 kun x 86400 x 300 = 389 mln namuna; x 1-2 bayt)"
      - "8 GB atrofida"
      - "80 GB atrofida"
    answer: 1
    explain: "Hujjat formulasi: retention_soniya x namuna/soniya x bayt/namuna. 4500/15 = 300 namuna/s; 15 x 86400 x 300 = 388.8 mln namuna; 1-2 baytda 0.39-0.78 GB. Ushbu darsda shovqinli sintetik ma'lumotda 2.3 bayt/namuna o'lchandi (indeks bilan), ya'ni 0.9 GB. Boshqa variantlar 10 yoki 100 baravar xato."
task:
  title: "Relabeling qoidalari: keep, drop va replace"
  prompt: |
    `relabel(labels, rules)` funksiyasini yozing: Prometheus `relabel_configs` ning uch amalini (`replace`, `keep`, `drop`) bajaradi. Qoida maydonlari: `action` (default `replace`), `source_labels`, `separator` (default `;`), `regex` (default `(.*)`), `target_label`, `replacement` (default `$1`).

    - Qiymat = `source_labels` label qiymatlari (yo'q label bo'sh satr) `separator` bilan birlashtirilgani.
    - Regex qiymatga **to'liq** mos kelishi kerak (`^(?:regex)$`): `kube` qiymati `kube-dns` ga mos kelmaydi.
    - `keep`: regex mos kelmasa target tashlanadi (`null`). `drop`: mos kelsa tashlanadi.
    - `replace`: regex mos kelsa `replacement` dagi `$1`, `$2` guruhlar bilan to'ldirilib `target_label` ga yoziladi; mos kelmasa hech narsa o'zgarmaydi. Natija bo'sh satr bo'lsa, `target_label` o'chiriladi.

    `target(labels, rules)` tayyor: relabeling'dan keyin `instance` yo'q bo'lsa `__address__` dan oladi va `__` bilan boshlanadigan label'larni olib tashlaydi, xuddi Prometheus kabi. Starter har doim `replace` qiladi va regex'ni tekshirmaydi.
  lang: ts
  starter: |
    type Labels = Record<string, string>;
    type Rule = { action?: "replace" | "keep" | "drop"; source_labels?: string[]; separator?: string; regex?: string; target_label?: string; replacement?: string };

    // Natija: o'zgargan label'lar yoki null (target tashlandi).
    function relabel(labels: Labels, rules: Rule[]): Labels | null {
      const cur: Labels = { ...labels };
      for (const r of rules) {
        const value = (r.source_labels ?? []).map((l) => cur[l] ?? "").join(r.separator ?? ";");
        const re = new RegExp("^(?:" + (r.regex ?? "(.*)") + ")$");
        const m = re.exec(value);
        // TODO: keep va drop; replace faqat regex mos kelganda; bo'sh natija label'ni o'chiradi
        const rep = (r.replacement ?? "$1").replace(/\$(\d+)/g, (_, n) => (m ? m[Number(n)] ?? "" : ""));
        if (r.target_label) cur[r.target_label] = rep;
      }
      return cur;
    }

    // Tayyor: Prometheus targetga o'xshab yakuniy label'lar.
    function target(labels: Labels, rules: Rule[]): Labels | null {
      const out = relabel(labels, rules);
      if (!out) return null;
      if (!out.instance && out.__address__) out.instance = out.__address__;
      return Object.fromEntries(Object.entries(out).filter(([k]) => !k.startsWith("__")));
    }

    const discovered: Labels = {
      __address__: "10.42.0.66:9153",
      job: "kube-dns",
      __meta_kubernetes_namespace: "kube-system",
      __meta_kubernetes_pod_name: "coredns-b665f9f77-88j5v",
      __meta_kubernetes_pod_container_port_number: "9153",
    };
    const rules: Rule[] = [
      { action: "keep", source_labels: ["__meta_kubernetes_pod_container_port_number"], regex: "9153" },
      { source_labels: ["__meta_kubernetes_namespace"], target_label: "namespace" },
      { source_labels: ["__meta_kubernetes_pod_name"], target_label: "pod" },
    ];
    console.log(JSON.stringify(target(discovered, rules)));
  solution: |
    type Labels = Record<string, string>;
    type Rule = { action?: "replace" | "keep" | "drop"; source_labels?: string[]; separator?: string; regex?: string; target_label?: string; replacement?: string };

    // Natija: o'zgargan label'lar yoki null (target tashlandi).
    function relabel(labels: Labels, rules: Rule[]): Labels | null {
      const cur: Labels = { ...labels };
      for (const r of rules) {
        const value = (r.source_labels ?? []).map((l) => cur[l] ?? "").join(r.separator ?? ";");
        const re = new RegExp("^(?:" + (r.regex ?? "(.*)") + ")$");
        const m = re.exec(value);
        const action = r.action ?? "replace";
        if (action === "keep") {
          if (!m) return null;
          continue;
        }
        if (action === "drop") {
          if (m) return null;
          continue;
        }
        if (!m || !r.target_label) continue;
        const rep = (r.replacement ?? "$1").replace(/\$(\d+)/g, (_, n) => m[Number(n)] ?? "");
        if (rep === "") delete cur[r.target_label];
        else cur[r.target_label] = rep;
      }
      return cur;
    }

    // Tayyor: Prometheus targetga o'xshab yakuniy label'lar.
    function target(labels: Labels, rules: Rule[]): Labels | null {
      const out = relabel(labels, rules);
      if (!out) return null;
      if (!out.instance && out.__address__) out.instance = out.__address__;
      return Object.fromEntries(Object.entries(out).filter(([k]) => !k.startsWith("__")));
    }

    const discovered: Labels = {
      __address__: "10.42.0.66:9153",
      job: "kube-dns",
      __meta_kubernetes_namespace: "kube-system",
      __meta_kubernetes_pod_name: "coredns-b665f9f77-88j5v",
      __meta_kubernetes_pod_container_port_number: "9153",
    };
    const rules: Rule[] = [
      { action: "keep", source_labels: ["__meta_kubernetes_pod_container_port_number"], regex: "9153" },
      { source_labels: ["__meta_kubernetes_namespace"], target_label: "namespace" },
      { source_labels: ["__meta_kubernetes_pod_name"], target_label: "pod" },
    ];
    console.log(JSON.stringify(target(discovered, rules)));
  solutionNotes: |
    - Regex hamma joyda to'liq mos kelish bilan ishlaydi: Prometheus uni `^(?:...)$` ga o'raydi. `kube` regex'i `kube-dns` qiymatiga mos kelmaydi; qisman moslik kerak bo'lsa `kube.*` yozing.
    - `keep` va `drop` target'ni butunlay tashlaydi (scrape qilinmaydi). Pod'lar ro'yxati SD'dan kelganda `keep` bilan kerakli port va label'lini tanlaymiz: shu sababli CoreDNS pod'ining 53-portidagi targetlari 'dropped' ro'yxatiga tushadi.
    - `replace` faqat mos kelganda ishlaydi. Mos kelmasa label o'zgarmaydi: qoidalar ketma-ket bajariladi, har biri oldingisining natijasini ko'radi.
    - Bo'sh natija label'ni o'chiradi: shu usul bilan label'ni olib tashlash mumkin (`replacement: ""`).
    - `source_labels` bir nechta bo'lsa `separator` bilan birlashtiriladi (default `;`). Host va portni qayta yig'ishdagi klassik qoida shunga tayanadi.
  checklist:
    - "Regex qiymatga to'liq mos keladi (qisman emas)"
    - "keep mos kelmasa, drop mos kelsa target tashlanadi"
    - "replace faqat mos kelganda ishlaydi va $1, $2 guruhlarni to'ldiradi"
    - "Bo'sh natija target_label'ni o'chiradi; bir nechta source_labels separator bilan birlashtiriladi"
---

## Muammo

`ingest-api` Prometheus bilan o'lchanadi, lekin to'rt xil shikoyat bor. Dashboard'da `ingest-api` grafigi yo'q, targets sahifasida esa `DOWN` va `context deadline exceeded`. Deploy'dan keyin pod IP'lari o'zgardi, eski IP'larga scrape xato beradi, yangilari ro'yxatda yo'q. Kechasi ishlaydigan 20 soniyalik cron vazifasi hech qachon ko'rinmaydi. Va oxirgisi: Prometheus diski bir oyda 60 GB bo'ldi, hech kim nega ekanini bilmaydi.

Hammasi bitta savolga olib keladi: Prometheus metrikani qanday oladi, qayerga yozadi va qancha joy egallaydi? 94-darsda metrika ilovada qanday ko'rinishini ko'rdik (`/metrics` matni). Bu darsda ikkinchi yarmi: server ilovani qanday topadi, qanday o'qiydi, nima qiladi va o'lgan target bilan nima bo'ladi.

## Asosiy g'oya

### Arxitektura

Prometheus bitta server jarayoni. Ichida: scrape qiladigan qism (retrieval), vaqt qatorlari bazasi (TSDB), PromQL dvigateli bilan HTTP API, qoidalarni hisoblaydigan qism (96, 108-darslar) va Alertmanager'ga alert yuboradigan qism. Atrofida: o'lchanadigan ilovalar va exporter'lar (ilova o'zi metrika bermaganda uchinchi tomon jarayoni: `node_exporter`, `postgres_exporter`), service discovery manbalari (Kubernetes API, fayl, DNS), Pushgateway (qisqa job'lar uchun), Alertmanager va Grafana (HTTP API orqali o'qiydi).

```mermaid
flowchart LR
  SD["Service discovery (Kubernetes API, file, static)"] --> R
  subgraph P["Prometheus server"]
    R["Retrieval: relabel, scrape"] --> T["TSDB: head, WAL, bloklar"]
    T --> Q["PromQL dvigateli + HTTP API"]
    T --> RU["Rule manager"]
  end
  A1["ingest-api /metrics"] -->|"HTTP GET"| R
  A2["node_exporter"] -->|"HTTP GET"| R
  PG["Pushgateway"] -->|"HTTP GET"| R
  Q --> G["Grafana"]
  RU --> AM["Alertmanager"]
```

### Nega pull

Ilova metrikani o'zi yubormaydi: Prometheus har `scrape_interval` da `GET /metrics` qiladi. Bu modelning afzalliklari amaliy:

- **`up` bepul.** Scrape muvaffaqiyatli bo'lsa `up=1`, aks holda `up=0`. Push modelida "jim qolgan" ilova bilan "hech narsa yubormagan" ilovani ajratib bo'lmaydi.
- **Markaziy nazorat.** Interval, timeout va qaysi target'lar scrape qilinishi Prometheus konfiguratsiyasida. Ilova faqat o'zining holatini beradi.
- **Qo'lda sinash.** Target'ning `curl localhost:3000/metrics` chiqishi aynan Prometheus ko'radigan narsa.
- **Backpressure yo'q.** Prometheus sekin bo'lsa, ilova buferlash yoki bloklash bilan shug'ullanmaydi.

Kamchiliklari: qisqa jarayon scrape'ga ulgurmaydi (Pushgateway, pastda), firewall orqasidagi target'ga Prometheus yetib bormaydi (u holda `remote_write` yoki Agent rejimi), va ilova scrape orasidagi o'zgarishni ko'rmaydi (gauge spike'lari, 94-dars).

### Bitta scrape qadamlari

1. Service discovery target'larni topadi va ularga xom label'lar beradi: `__address__` (host:port), `__scheme__`, `__metrics_path__`, `job` va SD'ga xos `__meta_*` label'lar.
2. `relabel_configs` qoidalari bu label'larni o'zgartiradi: target'ni tashlaydi (`keep`/`drop`), yakuniy label'lar (`namespace`, `pod`) beradi. `__` bilan boshlanadigan label'lar scrape'dan keyin saqlanmaydi; `instance` belgilanmagan bo'lsa `__address__` dan olinadi.
3. Prometheus HTTP GET yuboradi (`scrape_timeout` ichida). Javobda format `Content-Type` bo'yicha aniqlanadi.
4. Matn parse qilinadi. `job` va `instance` label'lari qo'shiladi; ilovaning o'z label'i bilan to'qnashsa (`honor_labels: false`, default) ilova qiymati `exported_` prefiksiga o'tadi.
5. `metric_relabel_configs` har namunaga qo'llanadi: nomli metrikani tashlash yoki label olib tashlash mumkin.
6. Namunalar TSDB'ga **scrape vaqti** bilan yoziladi (ilova vaqt belgisi qo'ymagan bo'lsa).
7. Prometheus o'zi qatorlar qo'shadi: `up`, `scrape_duration_seconds`, `scrape_samples_scraped`, `scrape_samples_post_metric_relabeling`, `scrape_series_added`.

## Chuqurroq: konfiguratsiya, SD, staleness va TSDB

### Default'lar

Eng kichik konfiguratsiya: faqat bitta `scrape_configs`. Real Prometheus 3.17 uni qanday to'ldirishi (`/api/v1/status/config`):

```yaml
# p.yml: faqat bitta job, global bo'limi yo'q
scrape_configs:
  - job_name: ingest-api
    static_configs:
      - targets: ["127.0.0.1:3194"]
```

```bash
curl -s 127.0.0.1:9197/api/v1/status/config | jq -r .data.yaml | sed -n '1,5p;/metrics_path/p'
curl -s 127.0.0.1:9197/api/v1/status/flags | jq -r '.data | to_entries[] | select(.key|test("retention.time|lookback|min-block|max-block")) | "\(.key)=\(.value)"'
```

```text
global:
  scrape_interval: 1m
  scrape_timeout: 10s
  evaluation_interval: 1m
  metric_name_validation_scheme: utf8
  metrics_path: /metrics
query.lookback-delta=5m
storage.tsdb.max-block-chunk-segment-size=0B
storage.tsdb.max-block-duration=1d12h
storage.tsdb.min-block-duration=2h
storage.tsdb.retention.time=15d
```

`scrape_interval` 1 daqiqa, `scrape_timeout` 10 soniya, `evaluation_interval` (qoidalarni hisoblash) 1 daqiqa. Timeout interval'dan katta bo'lolmaydi: darsdagi lab serverda interval 5s bo'lgani uchun timeout ham 5s ga tushdi. `query.lookback-delta` 5 daqiqa, retention 15 kun. `max-block-duration` 1 kun 12 soat: retention'ning o'ndan biri (15 kunning 10% i). `scrape_native_histograms` default'da `false` (97-dars).

### Service discovery va relabeling

`static_configs` kichik va barqaror ro'yxat uchun. Dinamik muhitda SD ishlatiladi: `file_sd_configs` (JSON yoki YAML fayl, tashqi skript yangilaydi), `dns_sd_configs`, bulut SD'lari va `kubernetes_sd_configs`. Kubernetes SD `role` bo'yicha ishlaydi: `node`, `pod`, `service`, `endpoints`, `endpointslice`, `ingress`. Har rol o'z `__meta_kubernetes_*` label'larini beradi.

Real misol: k3s klasterida CoreDNS pod'i 9153 portda metrikalarni beradi. Prometheus konteyneri `kubeconfig_file` bilan Kubernetes API'ga ulanadi (faqat `kube-system` namespace'i, pod roli) va ikki qoida bilan nomzodlarni tanlaydi:

```yaml
# prom-sd.yml
scrape_configs:
  - job_name: kube-dns
    kubernetes_sd_configs:
      - role: pod
        kubeconfig_file: /kube/config
        namespaces:
          names: [kube-system]
    relabel_configs:
      - source_labels: [__meta_kubernetes_pod_label_k8s_app]
        regex: kube-dns
        action: keep
      - source_labels: [__meta_kubernetes_pod_container_port_number]
        regex: "9153"
        action: keep
      - source_labels: [__meta_kubernetes_namespace]
        target_label: namespace
      - source_labels: [__meta_kubernetes_pod_name]
        target_label: pod
```

```bash
curl -s 127.0.0.1:9196/api/v1/targets | jq -c '.data.activeTargets[] | {labels, health, scrapeUrl}'
curl -s 127.0.0.1:9196/api/v1/targets | jq -S '.data.activeTargets[0].discoveredLabels | with_entries(select(.key | IN("__address__","__metrics_path__","__scheme__","__scrape_interval__","__meta_kubernetes_namespace","__meta_kubernetes_pod_name","__meta_kubernetes_pod_container_port_name","__meta_kubernetes_pod_container_port_number","__meta_kubernetes_pod_label_k8s_app","__meta_kubernetes_pod_ip","__meta_kubernetes_pod_node_name","__meta_kubernetes_pod_phase","job")))'
curl -s 127.0.0.1:9196/api/v1/targets | jq '.data.droppedTargets | length'
```

```text
{"labels":{"instance":"10.42.0.66:9153","job":"kube-dns","namespace":"kube-system","pod":"coredns-b665f9f77-88j5v"},"health":"up","scrapeUrl":"http://10.42.0.66:9153/metrics"}
{
  "__address__": "10.42.0.66:9153",
  "__meta_kubernetes_namespace": "kube-system",
  "__meta_kubernetes_pod_container_port_name": "metrics",
  "__meta_kubernetes_pod_container_port_number": "9153",
  "__meta_kubernetes_pod_ip": "10.42.0.66",
  "__meta_kubernetes_pod_label_k8s_app": "kube-dns",
  "__meta_kubernetes_pod_name": "coredns-b665f9f77-88j5v",
  "__meta_kubernetes_pod_node_name": "vm",
  "__meta_kubernetes_pod_phase": "Running",
  "__metrics_path__": "/metrics",
  "__scheme__": "http",
  "__scrape_interval__": "15s",
  "job": "kube-dns"
}
5
```

SD har pod uchun 30 ta xom label berdi (yuqorida faqat kerakli qismi); qoidalardan keyin to'rtta yakuniy label qoldi: `instance` (`__address__` dan), `job`, `namespace`, `pod`. Beshta nomzod `droppedTargets` da: CoreDNS'ning 53-portli konteyner nomzodlari (port qoidasi bilan) va CoreDNS bo'lmagan pod'lar (`metrics-server`, `local-path-provisioner`, `svclb`; `k8s_app` qoidasi bilan). Mashqda shu qoidalarning o'zini yozasiz.

Ikkita relabeling bosqichini adashtirmang. `relabel_configs` scrape'dan oldin, target darajasida (target'ni tashlash, label berish). `metric_relabel_configs` scrape'dan keyin, har namuna darajasida (qimmat metrikani tashlash, label'ni olib tashlash). Birinchi qoidaga nom bo'yicha metrika tanlab bo'lmaydi (u hali yo'q), ikkinchisi target'ni tashlay olmaydi. Qoidalar ketma-ket bajariladi va regex to'liq mos kelishi kerak.

### Auto-qatorlar va up

Har scrape'dan keyin Prometheus ilova bermagan qatorlarni qo'shadi. Real server:

```bash
curl -s --data-urlencode 'query={__name__=~"up|scrape_.*", job="ingest-api"}' 127.0.0.1:9195/api/v1/query | jq -r '.data.result[] | "\(.metric.__name__) \(.value[1])"' | sort
```

```text
scrape_duration_seconds 0.001685055
scrape_samples_post_metric_relabeling 144
scrape_samples_scraped 144
scrape_series_added 0
up 1
```

`up` 1, `scrape_samples_scraped` 145 (shu scrape'da ilova bergan qatorlar soni), `scrape_duration_seconds` 2 ms. Bu uchtasi eng foydali: `up == 0` - target o'lgan; `scrape_duration_seconds` timeout'ga yaqinlashsa, target sekinlashayotgan; `scrape_samples_scraped` keskin oshsa, kimdir label portlatgan (98-dars). `sample_limit` scrape bo'yicha cheklov qo'yadi: oshsa, butun scrape muvaffaqiyatsiz hisoblanadi.

### Scrape interval va rate oynasi

`rate()` oyna ichidagi kamida ikki namunaga muhtoj. Oyna Prometheus 3'da chap tomondan ochiq: `(t - oyna, t]`. Shuning uchun interval'ga teng yoki undan qisqa oynada odatda bitta namuna bo'ladi va natija bo'sh qaytadi. Real serverda (interval 5s):

```bash
for r in 5s 10s; do curl -s --data-urlencode "query=rate(http_requests_total{route=\"/v1/points\"}[$r])" 127.0.0.1:9195/api/v1/query | jq -c --arg r $r '{range:$r, result: [.data.result[] | .value[1]]}'; done
```

```text
{"range":"5s","result":[]}
{"range":"10s","result":["2"]}
```

`[5s]` bo'sh, `[10s]` esa 2 so'rov/soniya beradi (yuklama generatori sekundiga ikkita POST yuborgan). Amaliy qoida: oyna kamida 4 ta scrape interval'iga teng bo'lsin (15s interval uchun `[1m]`), chunki bitta scrape o'tkazib yuborilganda ham oynada kamida ikki namuna qolsin. Laboratoriyada shu nisbatni ko'ramiz.

### Staleness

Target o'lganda yoki qator javobdan yo'qolganda Prometheus shu qatorga **staleness marker** yozadi (maxsus NaN qiymat). Instant so'rov oxirgi namunani 5 daqiqalik lookback ichida qidiradi, lekin oxirgisi marker bo'lsa, qator natijadan chiqarib tashlanadi. Shu sababli o'lgan target qatorlari 5 daqiqa osilib turmaydi. Marker yozilmasa (masalan, ilova o'zi vaqt belgisi bilan qiymat bergan bo'lsa), lookback qoidasi ishlaydi: oxirgi namuna 5 daqiqagacha "tirik" ko'rinadi. Tafsilotlar 96-darsda. Pastdagi real tajriba: ilova `pkill` bilan to'xtatildi, 13 soniyadan keyin so'rovlar.

### TSDB: head, WAL, bloklar

Prometheus lokal diskda o'z vaqt qatorlari bazasini yuritadi. Hujjat bo'yicha namunalar ikki soatlik bloklarga guruhlanadi. Joriy blok (head) xotirada turadi va qulashdan WAL (write-ahead log, `wal` katalogi, 128 MB segmentlar) bilan himoyalanadi: restart'da WAL qayta o'ynaladi. Head qamrab olgan vaqt blok davomiyligining 1.5 baravaridan (ikki soatlik blokda 3 soatdan) oshganda (manba kodida `Head.compactable`), eng eski ikki soatlik qismi blok sifatida diskka yoziladi. Bloklar keyinroq kattaroq bloklarga birlashtiriladi (compaction), ularning davomiyligi `max-block-duration` bilan cheklanadi.

Har blok katalog: `chunks/` (siqilgan namunalar), `index` (label'dan qatorga indeks), `meta.json` (vaqt oralig'i, statistika), `tombstones` (o'chirilgan qatorlar). Prometheus retention default'i 15 kun (`--storage.tsdb.retention.time`), yoki `--storage.tsdb.retention.size` bilan hajm bo'yicha; ikkalasi berilsa, qaysi biri oldin ishlasa. Blok to'liq retention'dan chiqqandan keyingina o'chiriladi va bu orqa fonda bir necha soat vaqt olishi mumkin.

Hujjat bo'yicha o'rtacha 1-2 bayt/namuna, formula: `needed_disk_space = retention_time_seconds * ingested_samples_per_second * bytes_per_sample`. Buni shu muhitda o'lchadik: 200 qator (100 ta counter va 100 ta gauge), 15 soniyada bir namuna, 2 soat (shovqinli sintetik ma'lumot) `promtool tsdb create-blocks-from openmetrics` bilan blokka aylantirildi:

```bash
docker run --rm --user 0 --entrypoint promtool -v /tmp/l95/blk:/w prom/prometheus tsdb create-blocks-from openmetrics /w/data.om /w/out
ls out/$(ls out | head -1)
cat out/*/meta.json | jq -c .stats
du -sb out/*/chunks out/*/index
```

```text
BLOCK ULID                  MIN TIME       MAX TIME       DURATION     NUM SAMPLES  NUM CHUNKS   NUM SERIES   SIZE
01M9YHJC2X1ZGVW0VAF74RAE64  1760000000000  1760003990001  1h6m30.001s  53400        600          200          122369
01M9YHJC5V3JF80JKPK6VR7VSP  1760004005000  1760007185001  53m0.001s    42600        400          200          95692
--- ls
chunks
index
meta.json
tombstones
--- stats
{"numSamples":53400,"numFloatSamples":53400,"numSeries":200,"numChunks":600}
{"numSamples":42600,"numFloatSamples":42600,"numSeries":200,"numChunks":400}
--- du
107144	out/01M9YHJC2X1ZGVW0VAF74RAE64/chunks
83659	out/01M9YHJC5V3JF80JKPK6VR7VSP/chunks
14914	out/01M9YHJC2X1ZGVW0VAF74RAE64/index
11722	out/01M9YHJC5V3JF80JKPK6VR7VSP/index
```

Blok katalogida to'rtta narsa: `chunks`, `index`, `meta.json`, `tombstones`. Ikki soatlik ma'lumot promtool tomonidan ikki soatlik chegaralar (epoch bo'yicha) bo'yicha ikki blokka bo'lindi (1 soat 6 daqiqa va 53 daqiqa). Ikki blokda jami 96 000 namuna: chunk'lar 190 803 bayt (1.99 bayt/namuna), indeks bilan 218 mingga yaqin (2.27 bayt/namuna). Gauge'ning tasodifiy qiymatlari yaxshi siqilmaydi; real counter'lar odatda hujjatdagi 1-2 baytga yaqin. Bu o'lchovni boshlang'ich baho sifatida oling, real server uchun `prometheus_tsdb_*` metrikalariga qarang.

Lokal storage klasterlanmaydi va replikatsiya qilinmaydi: disk yo'qolsa ma'lumot ketadi. NFS qo'llab-quvvatlanmaydi. Chidamlilik uchun odatda ikkita bir xil Prometheus (HA juftlik) va uzoq saqlash uchun `remote_write` bilan tashqi storage ishlatiladi.

## Misol: scrape, up va staleness laboratoriyada

### Pull va o'lgan target

Laboratoriyada `ops.prom.scrape` ilova o'rniga uning `/metrics` matnini beradigan funksiyani oladi (Prometheus aynan matnni o'qiydi). Ikkita pod, 15 soniyalik interval; ikkinchisi 600-750 soniya oralig'ida javob bermaydi.

```ops run
const { prom } = ops;
// Pull modeli: ilova o'z holatini matn sifatida beradi, Prometheus har 15 soniyada o'qiydi.
function makeApp() {
  const reg = prom.registry();
  const pts = new prom.Counter({ name: "ingest_points_total", help: "Qabul qilingan nuqtalar", labelNames: ["route"], registers: [reg] });
  const depth = new prom.Gauge({ name: "ingest_queue_depth", help: "Navbat uzunligi", registers: [reg] });
  let last = 0;
  return (t: number) => {            // scrape paytida chaqiriladi, /metrics javobi
    pts.inc({ route: "/v1/points" }, Math.round((t - last) * 40));
    last = t;
    depth.set(120);
    return reg.metrics();
  };
}
const db = prom.scrape({
  targets: [{ job: "ingest-api", instance: "10.42.0.11:3000", app: makeApp() }, { job: "ingest-api", instance: "10.42.0.12:3000", app: makeApp() }],
  interval: 15, end: 900,
  up: (tg, t) => !(tg.instance === "10.42.0.12:3000" && t >= 600 && t < 750), // n2 600-750 oralig'ida javob bermaydi
});
const val = (e: string, t: number) => { const r = (prom.query(db, e, t) as any).result; return r.length ? r[0].value[1] : "-"; };
const n2 = '{instance="10.42.0.12:3000"}';
ops.table([585, 600, 615, 735, 750, 765].map((t) => ({
  t,
  up: val("up" + n2, t),
  "ingest_queue_depth": val("ingest_queue_depth" + n2, t),
  "scrape_samples_scraped": val("scrape_samples_scraped" + n2, t),
  "last_over_time[5m]": val("last_over_time(ingest_queue_depth" + n2 + "[5m])", t),
})));
console.log("qatorlar:", db.size, "namunalar:", db.samples);
```

```text
 t   | up | ingest_queue_depth | scrape_samples_scraped | last_over_time[5m]
-----+----+--------------------+------------------------+--------------------
 585 | 1  | 120                | 2                      | 120
 600 | 0  | -                  | 0                      | 120
 615 | 0  | -                  | 0                      | 120
 735 | 0  | -                  | 0                      | 120
 750 | 1  | 120                | 2                      | 120
 765 | 1  | 120                | 2                      | 120
qatorlar: 8 namunalar: 468
```

585 soniyada hammasi normal. 600 da scrape muvaffaqiyatsiz: `up` 0, `scrape_samples_scraped` 0 va `ingest_queue_depth` instant so'rovda **darhol** yo'qoldi (5 daqiqa kutilmadi): model muvaffaqiyatsiz scrape'da oldingi qatorlarga staleness marker yozgan. Shu bilan birga `last_over_time(...[5m])` hali 120 ni topadi: namunalar TSDB'da turibdi, marker faqat instant selector'ga ta'sir qiladi. 750 da target qaytdi: qator yana paydo bo'ldi. Laboratoriyada qatorlar (8) va namunalar (468) soni ham ko'rinadi: har scrape'da ikkala target uchun `up` va `scrape_samples_scraped` qo'shilgan.

Real Prometheus 3.17 bilan shu tajriba. Ilova (5 soniyalik scrape) to'xtatildi (`pkill -f "node app.js"`) va 13 soniyadan keyin so'raldi:

```bash
q() { curl -s --data-urlencode "query=$1" 127.0.0.1:9195/api/v1/query | jq -c '[.data.result[] | [(.metric | del(.__name__,.env,.instance,.method,.status_code)), .value[1]]]'; }
echo "--- oldin"; q 'up{job="ingest-api"}'; q 'count(http_requests_total{job="ingest-api"})'; q 'http_requests_total{route="/v1/points"}'
pkill -f "node app.js"; sleep 13
echo "--- keyin"; q 'up{job="ingest-api"}'; q 'count(http_requests_total{job="ingest-api"})'; q 'last_over_time(http_requests_total{route="/v1/points"}[5m])'; q 'count_over_time(up{job="ingest-api"}[5m])'
```

```text
--- oldin
[[{"job":"ingest-api"},"1"]]
[[{},"5"]]
[[{"job":"ingest-api","route":"/v1/points"},"692"]]
--- keyin
[[{"job":"ingest-api"},"0"]]
[]
[[{"job":"ingest-api","route":"/v1/points"},"692"]]
[[{"job":"ingest-api"},"60"]]
```

Natija laboratoriya modeli bilan bir xil: `up` 0, `count(http_requests_total)` bo'sh (marker), `last_over_time` esa 692 ni topdi. Ilova qayta ishga tushirilgach counter 0 dan boshlanadi: bu counter reset (96-darsda real ma'lumot bilan).

### Scrape interval va rate oynasi

Laboratoriya bir xil counter'ni ikki xil interval bilan scrape qiladi va turli oynalar uchun `rate` so'raydi.

```ops run
const { prom } = ops;
// Bir xil counter, ikki xil scrape interval. Savol: rate(...[oyna]) nima qaytaradi?
function rateAt(interval: number, range: string, t = 300) {
  const db = prom.scrape({ targets: [{ job: "j", instance: "i", app: (s: number) => ({ "ingest_points_total": Math.floor(s * 40) }) }], interval, end: 600 });
  const r = (prom.query(db, `rate(ingest_points_total[${range}])`, t) as any).result;
  return r.length ? r[0].value[1].toFixed(2) : "natija yo'q";
}
ops.table([
  { interval: "15s", "[15s]": rateAt(15, "15s"), "[30s]": rateAt(15, "30s"), "[1m]": rateAt(15, "1m"), "[5m]": rateAt(15, "5m") },
  { interval: "60s", "[15s]": rateAt(60, "15s"), "[30s]": rateAt(60, "30s"), "[1m]": rateAt(60, "1m"), "[5m]": rateAt(60, "5m") },
]);
```

```text
 interval | [15s]       | [30s]       | [1m]        | [5m]
----------+-------------+-------------+-------------+-------
 15s      | natija yo'q | 40.00       | 40.00       | 40.00
 60s      | natija yo'q | natija yo'q | natija yo'q | 40.00
```

15 soniyalik interval'da `[15s]` oyna bitta namuna oladi va bo'sh, `[30s]` dan boshlab 40 so'rov/soniya (generator shuncha beradi). 60 soniyalik interval'da esa `[1m]` ham bo'sh: chap-ochiq oyna `(240, 300]` faqat 300 dagi namunani oladi. Natija faqat `[5m]` da paydo bo'ladi: unda 5 ta namuna bor. Real serverdagi `[5s]` bo'sh, `[10s]` ishlaydi tajribasi aynan shu holat.

### Disk kalkulyatori

Hujjat formulasini kodga solamiz: 30 pod, har birida 150 qator (real o'lchov: `count({job="ingest-api"})` 150 chiqdi, Node.js default metrikalari bilan), turli interval va retention.

```ops run
// Disk: needed = retention_seconds * samples_per_second * bytes_per_sample (Prometheus storage hujjati)
const pods = 30, seriesPerPod = 150;                 // real o'lchov: bitta ingest-api'da 150 qator
const series = pods * seriesPerPod;
const rows = [15, 30, 60].flatMap((interval) => [15, 30].map((days) => {
  const perSec = series / interval;
  const need = days * 86400 * perSec * 2.3;           // 2.3 bayt/namuna: ushbu darsda o'lchangan (shovqinli sintetik ma'lumot)
  return { interval: interval + "s", retention: days + "d", "namuna/s": perSec, "disk": ops.bytesHuman(need) };
}));
ops.table(rows);
```

```text
 interval | retention | namuna/s | disk
----------+-----------+----------+---------
 15s      | 15d       | 300      | 852.8Mi
 15s      | 30d       | 300      | 1.7Gi
 30s      | 15d       | 150      | 426.4Mi
 30s      | 30d       | 150      | 852.8Mi
 60s      | 15d       | 75       | 213.2Mi
 60s      | 30d       | 75       | 426.4Mi
```

Interval'ni 15 dan 60 soniyaga oshirish diskni 4 baravar kamaytiradi: namunalar soni interval'ga teskari proporsional. Retention'ni 15 dan 30 kunga oshirish diskni ikki baravar oshiradi. Bu hisob faqat namunalar uchun; query paytida xotira (head'dagi qatorlar soni) alohida cheklov. Interval o'zgarishi aniqlikka ham ta'sir qiladi: `rate` oynasi, alert'ning sezgirligi (108-dars) va spike'larni ko'rish scrape interval'iga bog'liq.

### Mashq: relabeling

CoreDNS misolidagi qoidalarni o'zingiz yozasiz: `keep`, `drop` va `replace`.

```ops run
type Labels = Record<string, string>;
type Rule = { action?: "replace" | "keep" | "drop"; source_labels?: string[]; separator?: string; regex?: string; target_label?: string; replacement?: string };

// Natija: o'zgargan label'lar yoki null (target tashlandi).
function relabel(labels: Labels, rules: Rule[]): Labels | null {
  const cur: Labels = { ...labels };
  for (const r of rules) {
    const value = (r.source_labels ?? []).map((l) => cur[l] ?? "").join(r.separator ?? ";");
    const re = new RegExp("^(?:" + (r.regex ?? "(.*)") + ")$");
    const m = re.exec(value);
    // TODO: keep va drop; replace faqat regex mos kelganda; bo'sh natija label'ni o'chiradi
    const rep = (r.replacement ?? "$1").replace(/\$(\d+)/g, (_, n) => (m ? m[Number(n)] ?? "" : ""));
    if (r.target_label) cur[r.target_label] = rep;
  }
  return cur;
}

// Tayyor: Prometheus targetga o'xshab yakuniy label'lar.
function target(labels: Labels, rules: Rule[]): Labels | null {
  const out = relabel(labels, rules);
  if (!out) return null;
  if (!out.instance && out.__address__) out.instance = out.__address__;
  return Object.fromEntries(Object.entries(out).filter(([k]) => !k.startsWith("__")));
}

const discovered: Labels = {
  __address__: "10.42.0.66:9153",
  job: "kube-dns",
  __meta_kubernetes_namespace: "kube-system",
  __meta_kubernetes_pod_name: "coredns-b665f9f77-88j5v",
  __meta_kubernetes_pod_container_port_number: "9153",
};
const rules: Rule[] = [
  { action: "keep", source_labels: ["__meta_kubernetes_pod_container_port_number"], regex: "9153" },
  { source_labels: ["__meta_kubernetes_namespace"], target_label: "namespace" },
  { source_labels: ["__meta_kubernetes_pod_name"], target_label: "pod" },
];
console.log(JSON.stringify(target(discovered, rules)));
```

```ops test
const base: Labels = { __address__: "10.0.0.5:8080", job: "api", __meta_port: "8080", __meta_team: "ingest", __meta_name: "ingest-api-7d9f8c-x2k4p" };
check("keep: regex mos kelmasa target tashlanadi", () => relabel(base, [{ action: "keep", source_labels: ["__meta_port"], regex: "9100" }]) === null && relabel(base, [{ action: "keep", source_labels: ["__meta_port"], regex: "8080" }]) !== null);
check("drop: regex mos kelsa target tashlanadi", () => relabel(base, [{ action: "drop", source_labels: ["__meta_team"], regex: "ingest" }]) === null && relabel(base, [{ action: "drop", source_labels: ["__meta_team"], regex: "billing" }]) !== null);
check("regex to'liq mos kelishi kerak (qisman emas)", () => {
  const r = relabel({ a: "kube-dns" }, [{ source_labels: ["a"], regex: "kube", target_label: "b", replacement: "x" }]);
  return r !== null && r.b === undefined && relabel({ a: "kube-dns" }, [{ source_labels: ["a"], regex: "kube.*", target_label: "b", replacement: "x" }])!.b === "x";
});
check("replace guruhlar bilan: pod nomidan ilova nomi", () => relabel(base, [{ source_labels: ["__meta_name"], regex: "(.+)-[a-z0-9]+-[a-z0-9]+", target_label: "app" }])!.app === "ingest-api");
check("bir nechta source_labels separator bilan: host:port qayta yig'iladi", () => {
  const r = relabel(base, [{ source_labels: ["__address__", "__meta_port"], regex: "([^:]+)(?::\\d+)?;(\\d+)", replacement: "$1:$2", target_label: "endpoint" }]);
  return r!.endpoint === "10.0.0.5:8080";
});
check("mos kelmagan replace hech narsani o'zgartirmaydi, bo'sh natija label'ni o'chiradi", () => {
  const r1 = relabel(base, [{ source_labels: ["job"], regex: "web", target_label: "job", replacement: "x" }])!;
  const r2 = relabel(base, [{ source_labels: ["job"], regex: "api", target_label: "job", replacement: "" }])!;
  return r1.job === "api" && r2.job === undefined;
});
check("target(): __ label'lar tushadi, instance __address__ dan", () => {
  const t = target(base, [{ source_labels: ["__meta_team"], target_label: "team" }])!;
  return t.job === "api" && t.team === "ingest" && t.instance === "10.0.0.5:8080" && Object.keys(t).length === 3;
});
```

## Qachon qo'llamaslik kerak

- **Pushgateway uzoq ishlaydigan servis uchun.** Servis metrikasini Pushgateway'ga yuborish `up` va staleness'ni yo'qotadi: servis o'lsa ham Pushgateway oxirgi qiymatni beraveradi. Pushgateway faqat service-level batch job natijalari uchun. Qiymatlar o'chirilmaguncha qoladi, shuning uchun eski guruhlarni o'chirish va oxirgi muvaffaqiyat vaqtini alohida metrika sifatida yuborish kerak.
- **Juda qisqa scrape interval.** 1 soniyalik interval hamma target'ni og'irlashtiradi, namunalar sonini 15 baravar oshiradi (15s ga nisbatan) va ilovaga yuk beradi. Ko'pchilik servislar uchun 15-30 soniya yetarli; qisqa spike'larni gauge emas, counter va histogram ushlaydi (94-dars).
- **Katta endpoint'ni tez-tez scrape qilish.** Bu klasterning API serveri 7.9 MB va 55 mingdan ortiq qator beradi (93-dars). Uni 5 soniyada bir scrape qilish ortiqcha: kerakli metrikalarni `metric_relabel_configs` bilan filtrlang yoki intervalni oshiring.
- **Prometheus'ni yagona uzoq muddatli arxiv sifatida.** Lokal storage klasterlanmaydi va replikatsiya qilinmaydi. Moliyaviy hisob kabi aniq (lossless) hisob uchun mos emas: scrape oralig'idagi hodisalar yo'qolmaydi (counter), lekin namunalar yo'qolishi mumkin (target o'lgan, Prometheus restart bo'lgan).
- **Hodisalar va log'lar uchun.** Prometheus raqamli vaqt qatorlari uchun. Har hodisani, user_id'ni yoki matnni saqlash uchun log va trace (101-104 darslar).
- **Qo'lda IP ro'yxati dinamik muhitda.** Kubernetes'da `static_configs` pod IP'lari bilan ishlamaydi; SD kerak.

## Production'da

Nimani o'lchash:

- `up == 0` (target o'lgan yoki scrape muvaffaqiyatsiz) va `count(up == 0) by (job)`: har job uchun alert. Target `DOWN` bo'lsa, `/targets` sahifasida `lastError` ko'ring.
- `scrape_duration_seconds` timeout'ga yaqin bo'lsa, `scrape_samples_scraped` keskin oshsa (kardinallik), target'ni qayta ko'rib chiqing.
- Server tomonida: `prometheus_tsdb_head_series` (head'dagi qatorlar soni, xotirani belgilaydi), `rate(prometheus_tsdb_head_samples_appended_total[5m])` (namuna/soniya, disk formulasiga kirish), `/api/v1/status/tsdb` (qatorlar soni bo'yicha eng katta metrikalar). Lab serverda head 1007 qator: `/api/v1/status/tsdb` ning `seriesCountByMetricName` ro'yxatida Prometheus'ning o'z histogram bucket'lari birinchi.
- `--storage.tsdb.retention.size` ni ajratilgan disk hajmining 80-85% iga qo'ying: compaction paytida eski va yangi bloklar vaqtincha ikkalasi turadi.

Sozlash va checklist:

- Hamma target'da `job` va `instance` ma'noli bo'lsin; SD bilan `namespace`, `pod`, `app` label'larini relabel orqali bering, lekin xom `__meta_*` ni saqlamang.
- Scrape interval'ni jamoa bo'yicha bitta tanlang (15-30s), `rate` oynalarini unga mos (kamida 4x) yozing.
- `sample_limit` va `label_limit` bilan bitta xato target butun server'ni portlatmasin.
- Prometheus'ning o'ziga PVC (persistent disk) bering; konteyner restart'ida head ma'lumoti WAL'dan tiklanadi, lekin disk yo'qolsa hammasi ketadi. HA uchun ikkita bir xil nusxa va `remote_write`.
- Konfiguratsiyani `promtool check config` bilan CI'da tekshiring; qayta yuklash uchun `--web.enable-lifecycle` va `POST /-/reload`, yoki Kubernetes operatorlari (kube-prometheus-stack, Prometheus Operator) `ServiceMonitor` va `PodMonitor` resurslari bilan target'larni deklarativ boshqaradi.

## Xulosa

- Prometheus pull modelida ishlaydi: server har `scrape_interval` da `/metrics` ni o'qiydi. Natijada `up`, markaziy konfiguratsiya va qo'lda tekshirish imkoni bor; qisqa jarayonlar uchun Pushgateway.
- Scrape: SD -> `relabel_configs` -> HTTP GET -> parse -> `metric_relabel_configs` -> TSDB; Prometheus `up`, `scrape_duration_seconds`, `scrape_samples_scraped` kabi qatorlarni o'zi qo'shadi. Default'lar: interval 1m, timeout 10s (interval'dan oshmaydi), lookback 5m, retention 15d.
- Kubernetes'da `kubernetes_sd_configs` pod'larni topadi, relabel qoidalari (`keep`, `drop`, `replace`, to'liq regex) nimani scrape qilish va qanday label berishni belgilaydi.
- Target o'lganda Prometheus qatorlarga staleness marker yozadi: instant so'rovda ular darhol yo'qoladi, namunalar TSDB'da qoladi. `rate` oynasida kamida ikki namuna bo'lishi kerak: oyna kamida 4 interval bo'lsin.
- TSDB: head (xotira) + WAL, ikki soatlik bloklar (`chunks`, `index`, `meta.json`, `tombstones`), compaction, retention. Disk = retention x namuna/s x bayt/namuna (hujjatda 1-2, shu muhitda shovqinli ma'lumotda 2.3 o'lchandi). Lokal storage klasterlanmaydi: HA juftlik va `remote_write` kerak.
