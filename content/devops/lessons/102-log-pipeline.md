---
n: 102
slug: log-pipeline
title: "Log pipeline: yig'ish, Fluent Bit va Vector, Loki va Elasticsearch"
summary: "Pod o'chganda `kubectl logs` bilan birga loglar ham yo'qoladi, 40 ta pod'ni birma-bir `grep` qilib bo'lmaydi. Log pipeline: konteyner stdout'i node'dagi CRI faylga yoziladi (`/var/log/pods`), DaemonSet agent (Fluent Bit yoki Vector) uni tail qiladi, parse qiladi, Kubernetes metadata bilan boyitadi, buffer'lab backend'ga yuboradi. Partial qatorlar (P va F bayroqlari), kubelet rotatsiyasi, backpressure va at-least-once yetkazish. Loki (faqat label indeks, brute-force qidiruv) va Elasticsearch (full-text indeks) arxitektura va narx farqi, label cardinality va stream soni. Real Fluent Bit 5.2 va Vector 0.64 ishga tushiriladi, laboratoriyada LogQL va saqlash narxi hisoblanadi, mashqda CRI partial qatorlari birlashtiriladi."
duration: 60
sources:
  - id: fluent-bit
    note: "tail input (`multiline.parser: cri`, `db`, `mem_buf_limit`), parser filter, buffering va retry"
  - id: vector
    note: "file source, remap transform (VRL), sink buffer va `when_full`, end-to-end acknowledgements"
  - id: loki
    note: "arxitektura: label indeks va siqilgan chunk'lar, stream tushunchasi, cardinality tavsiyalari"
  - id: logql
    note: "log stream selector, line filter, `| json`, metrik so'rovlar (`count_over_time`, `rate`)"
  - id: elasticsearch
    note: "full-text qidiruv va inverted index asoslari, indeks hajmi va shard'lar"
quiz:
  - q: "Developer `kubectl logs ingest-api-7d9f8c-q8m1z` ni ishga tushiradi va `Error from server (NotFound)` oladi: pod kecha rollout paytida almashtirilgan. Kechagi xatoni qayerdan topish mumkin?"
    options:
      - "`kubectl logs --previous` bilan, chunki u o'chgan pod'lar loglarini ham saqlaydi"
      - "`kubectl get events` bilan, chunki konteyner loglari etcd'da event sifatida turadi"
      - "Agent pod o'chmasdan oldin yuborgan bo'lsa, tashqi log backend'dan topiladi"
      - "Docker image ichidagi `/var/log` dan, chunki yangi pod shu image'dan ochilgan"
    answer: 2
    explain: "Log fayl node'da pod hayoti bilan bog'liq, pod o'chgach kubelet katalogni ham tozalaydi. `--previous` faqat shu pod ichidagi oldingi (qayta ishga tushgan) konteynerning logini beradi, o'chgan pod'ni emas. etcd'da log yo'q, event'lar esa qisqa va boshqa narsa. Shuning uchun log pipeline kerak: agent faylni pod o'chmasdan oldin markaziy joyga olib chiqadi."
  - q: "Fluent Bit chiqishida bir JSON qator ikkiga bo'linib, `log` maydonida `{\"msg\":\"...` boshi va keyingi qatorda qolgan qismi ko'rindi. Eng ehtimoliy sabab?"
    options:
      - "Dastur bitta xabarni ikki marta `write` qilgan, agent buni ikki yozuv deb oladi"
      - "Qator runtime chegarasidan (16 KiB) uzun, agent bo'laklarni birlashtirmagan"
      - "Loki uzun qatorni ingest paytida ikkiga bo'lib, ikki alohida yozuv qilib saqlagan"
      - "kubelet log rotatsiyasi faylni qator o'rtasidan kesib, ikki faylga bo'lgan"
    answer: 1
    explain: "CRI formatida `P` qator davom etishini, `F` esa oxiri ekanini bildiradi. `multiline.parser: cri` (yoki o'zingiz yozgan parser) P bo'laklarini F gacha birlashtiradi. Rotatsiya fayl chegarasida bo'ladi, yangi qator o'rtasida emas. Loki agent yuborgan narsani saqlaydi, bo'lmaydi."
  - q: "Jamoa Loki'da `reqId` va `userId` ni label qildi, chunki \"filtr tez ishlasin\". Bir kundan keyin ingester `maximum active stream limit exceeded` qaytara boshladi. Nima bo'ldi?"
    options:
      - "Har noyob label to'plami alohida stream: `reqId` stream sonini limitdan oshirdi"
      - "Ingester diski to'lgan: chunk siqishni yoqsa, stream limiti xatosi yo'qoladi"
      - "Label qiymatlari juda uzun: `reqId` ni qisqartirsa, stream'lar soni kamayadi"
      - "Agent har qatorni ikki marta yuborib, stream'lar sonini ikki baravar qilgan"
    answer: 0
    explain: "Loki indekslaydigan narsa faqat label'lar, stream esa label to'plamining har bir noyob kombinatsiyasi. Yuqori cardinality label chunk'larni mayda qiladi, indeksni shishiradi va limitga uradi. `reqId` ni label emas, log satri ichida qoldiring va `| json | reqId=\"...\"` bilan filtrlang. Prometheus'dagi cardinality bilan bir xil mantiq (98-dars)."
  - q: "Ikki variant: (A) Loki, (B) Elasticsearch. Log hajmi kuniga 50 GB, qidiruvlar asosan \"shu servis, oxirgi 1 soat, `timeout` so'zi bor\" ko'rinishida. Qaysi xulosa to'g'ri?"
    options:
      - "Elasticsearch arzonroq: har so'z indekslangani uchun qidiruv kam CPU va kam disk talab qiladi"
      - "Ikkalasi bir xil narxda: farq faqat so'rov sintaksisida, chunki ikkalasi ham loglarni siqadi"
      - "Loki ham arzon, ham tezroq: u barcha matnni siqilgan indeksda saqlab, undan qidiradi"
      - "Loki saqlashda arzon va bunday tor qidiruvga yetadi; Elasticsearch tezroq, lekin qimmat"
    answer: 3
    explain: "Full-text indeks log hajmidan ancha katta bo'lishi mumkin (laboratoriya modelida x1.1 va replika hisobga olingan). Loki'da label selector avval stream'larni toraytiradi, so'ng faqat shu chunk'lar o'qiladi. Tasodifiy so'zni butun arxivdan qidirish esa Elasticsearch'da tez, Loki'da sekin."
  - q: "Fluent Bit chiqishi backend yetib bo'lmagani uchun `failed to flush chunk ... retry in 10 seconds` yozmoqda. Pod'lar yozishda davom etsa, nima bo'ladi?"
    options:
      - "Agent yuborilmagan chunk'larni darhol tashlaydi, shuning uchun xotira o'smaydi"
      - "Kubelet agent'dagi backpressure'ni sezib, pod'larning stdout'ga yozishini to'xtatadi"
      - "Chunk'lar buffer'da to'planadi; limit va log rotatsiyasidan oshsa, loglar yo'qoladi"
      - "Backend tiklanganda hamma log albatta qayta yuboriladi, yo'qotish bo'lmaydi"
    answer: 2
    explain: "Agent bilan ilova orasida bog'lanish yo'q: ilova stdout'ga yozadi, agent fayldan o'qiydi. Backend uzoq o'chiq tursa, ikki chegara bor: agent buffer'i va diskdagi rotatsiya (10Mi x 5 fayl, default). Qaysi biri avval to'lsa, yo'qotish shu yerda boshlanadi. Yetkazib berish at-least-once, lekin chegaralar ichida."
  - q: "`{app=\"api\"} |= \"timeout\" | json | status >= 500` so'rovida `|= \"timeout\"` nega `| json` dan oldin turadi?"
    options:
      - "Loki `|= \"timeout\"` ni indeksdan topadi, `| json` esa indeksni butunlay o'chirib qo'yadi"
      - "Matn filtri arzon: u qatorlarni kamaytiradi, qimmat parse kamroq qatorda ishlaydi"
      - "`| json` dan keyin qatorning asl matni yo'qoladi, filtr hech narsa topa olmaydi"
      - "Loki sintaksisi shuni talab qiladi: aks holda so'rov xato bilan rad etiladi"
    answer: 1
    explain: "Line filter (`|=`) JSON parse qilishdan arzon, shuning uchun qatorlarni avval u kamaytirgani ma'qul. Loki oddiy holatda line filter'ni parse'dan oldinga o'zi ham chiqaradi, lekin qatorni o'zgartiradigan bosqichdan (masalan, `line_format`) keyingi filtrni surmaydi, shuning uchun tartibni o'zingiz to'g'ri yozing. Selector eng muhim: stream'larni indeks bo'yicha u tanlaydi."
task:
  title: "CRI log qatorlarini birlashtirish"
  prompt: |
    containerd konteyner stdout va stderr'ini `<vaqt> <stream> <F|P> <matn>` formatida yozadi. Qator `max_container_log_line_size` dan uzun bo'lsa, u `P` (partial) bayroqli bo'laklarga bo'linadi va oxirgi bo'lak `F` bilan tugaydi.

    `parseCri(lines)` funksiyasini yozing: bo'laklarni **stream bo'yicha alohida** birlashtirib, tugallangan yozuvlar ro'yxatini qaytarsin (`{ time, stream, text }`):

    - `P` bo'laklari shu stream'ning keyingi `F` bo'lagigacha `text` ga ketma-ket qo'shiladi.
    - `time` birlashgan yozuvning birinchi bo'lagi vaqti.
    - stdout va stderr bo'laklari bir-biri orasiga aralashib kelishi mumkin: ular bir-birining qatorini buzmasligi kerak.
    - Natija tartibi: yozuv qaysi `F` bilan tugagan bo'lsa, shu qator tartibida.
    - `F` bilan tugamagan (hali kutilayotgan) bo'laklar natijaga kirmaydi.

    Starter har qatorni alohida yozuv sifatida qaytaradi. Testlar qo'lda tuzilgan ro'yxatlar bilan tekshiradi.
  lang: ts
  starter: |
    type Rec = { time: string; stream: string; text: string };

    // CRI log qatori: "<vaqt> <stream> <F|P> <matn>".
    // F - qator oxiri, P - qator bo'lagi (davomi keyingi qatorlarda).
    function parseCri(lines: string[]): Rec[] {
      const out: Rec[] = [];
      for (const line of lines) {
        const m = /^(\S+) (stdout|stderr) ([FP]) ?(.*)$/.exec(line);
        if (!m) continue;
        // TODO: P bo'laklarini shu stream'ning keyingi F bo'lagigacha birlashtiring
        out.push({ time: m[1], stream: m[2], text: m[4] });
      }
      return out;
    }

    const sample = [
      "2026-12-16T04:00:00.000000001Z stdout P {\"msg\":\"juda uzun",
      "2026-12-16T04:00:00.000000002Z stdout F  qator\"}",
      "2026-12-16T04:00:01.000000000Z stderr F oddiy qator",
    ];
    for (const r of parseCri(sample)) console.log(r.stream, JSON.stringify(r.text));
  solution: |
    type Rec = { time: string; stream: string; text: string };

    // CRI log qatori: "<vaqt> <stream> <F|P> <matn>".
    // F - qator oxiri, P - qator bo'lagi (davomi keyingi qatorlarda).
    function parseCri(lines: string[]): Rec[] {
      const out: Rec[] = [];
      const pending: Record<string, Rec> = {};
      for (const line of lines) {
        const m = /^(\S+) (stdout|stderr) ([FP]) ?(.*)$/.exec(line);
        if (!m) continue;
        const [, time, stream, flag, text] = m;
        const cur = pending[stream] ?? { time, stream, text: "" };
        cur.text += text;
        if (flag === "F") {
          out.push(cur);
          delete pending[stream];
        } else {
          pending[stream] = cur;
        }
      }
      return out;
    }

    const sample = [
      "2026-12-16T04:00:00.000000001Z stdout P {\"msg\":\"juda uzun",
      "2026-12-16T04:00:00.000000002Z stdout F  qator\"}",
      "2026-12-16T04:00:01.000000000Z stderr F oddiy qator",
    ];
    for (const r of parseCri(sample)) console.log(r.stream, JSON.stringify(r.text));
  solutionNotes: |
    - Har stream uchun alohida "kutayotgan yozuv" saqlanadi (`pending[stream]`): containerd stdout va stderr'ni alohida goroutine'lar bilan yozadi, shuning uchun bo'laklar fayl ichida aralashishi mumkin.
    - `time` yozuv yaratilganda (birinchi bo'lakda) o'rnatiladi va keyingi bo'laklar uni o'zgartirmaydi.
    - Faqat `F` yozuvni yopadi va `pending` dan o'chiradi. Oxirigacha `F` kelmagan bo'laklar natijaga tushmaydi: haqiqiy agent ularni keyingi o'qishda davom ettiradi.
    - Regex'dagi `?` ikki joyda emas, faqat bayroqdan keyingi bitta ajratuvchi bo'shliqda: matn o'zi bo'shliq bilan boshlansa, u saqlanib qoladi.
  checklist:
    - "P bo'laklari F gacha bitta yozuvga birlashadi"
    - "stdout va stderr alohida buferlanadi"
    - "Yozuv vaqti birinchi bo'lak vaqti"
    - "Tugamagan P bo'laklari natijaga kirmaydi"
---

## Muammo

Kechasi `ingest-api` 503 qaytara boshladi. Ertalab dasturchi sababni topmoqchi: `kubectl logs ingest-api-7d9f8c-q8m1z` javob beradi `NotFound`, chunki pod rollout paytida almashtirilgan. Yangi pod'larning loglarida xato yo'q. Kechagi pod bilan birga uning loglari ham ketgan. Boshqa holat: deployment'da 40 ta pod bor va xato qaysi birida ekanini bilmaysiz. 40 ta terminalda `kubectl logs` ishlatish yoki `stern` bilan hammasini bir ekranga yig'ish faqat hozirgi paytni ko'rsatadi, "kecha soat 03:10 dan 03:25 gacha, `/telemetry` marshrutida, status 503" degan so'rovga javob bermaydi.

Bu darsda loglarning pod'dan tashqarida saqlanadigan yo'li quriladi: log faylni kim o'qiydi, qayerda parse qilinadi, qayerga yuboriladi va nega backend tanlovi (Loki yoki Elasticsearch) narxni o'nlab marta o'zgartiradi. Loglarni ilovada qanday yozish kerakligi (JSON, daraja, korrelyatsiya ID) 101-darsda bo'lgan, bu yerda esa ular yozilgandan keyingi yo'l.

## Asosiy g'oya

### Log fayl qayerda turadi

Konteyner stdout va stderr'ga yozadi. Kubernetes'da bu oqimni container runtime (containerd yoki CRI-O) ushlab, node'dagi faylga yozadi. Format CRI deb ataladi, har qator to'rt maydon: vaqt, stream (`stdout` yoki `stderr`), bayroq va matn. Fayl yo'li `/var/log/pods/<namespace>_<pod>_<uid>/<container>/<restart>.log`, `/var/log/containers/` ichida esa tanish nomli symlink'lar turadi. `kubectl logs` shu faylni kubelet orqali o'qiydi. Pod o'chirilganda kubelet katalogni ham o'chiradi (bu muhitda namespace o'chirilgandan keyin `/var/log/containers` symlink'i darhol, `/var/log/pods` katalogi bir daqiqa ichida yo'qoldi), shuning uchun fayl pod'dan uzoq yashamaydi.

Kubelet fayl hajmini ham chegaralaydi: `containerLogMaxSize` default 10Mi, `containerLogMaxFiles` default 5 (kubelet konfiguratsiyasidagi default'lar, manba kodida). Konteyner bir qancha fayl yozadi, eng eskisi o'chadi. Ya'ni node'da bitta konteynerning logi chegaralangan va tez aylanuvchi oyna. Agar agent shu oynadan tezroq o'qimasa, yo'qotish bo'ladi.

### Node agent

Markaziy yig'ish uchun har node'da bitta agent ishlaydi: DaemonSet (60-dars), `/var/log` ni `hostPath` bilan o'qish uchun ulaydi. Agent vazifalari bir xil, asbobdan qat'i nazar:

1. **Tail:** fayllarni kuzatadi (inotify yoki polling), qayerda to'xtaganini diskda saqlaydi (offset). Agent qayta ishga tushsa, boshidan emas, qolgan joydan davom etadi.
2. **Parse:** CRI qatordan vaqt, stream va matnni ajratadi, matn JSON bo'lsa maydonlarga yoyadi.
3. **Boyitish:** pod nomi, namespace, label'lar, node. Fayl nomining o'zida namespace va pod bor, to'liq label'lar uchun agent Kubernetes API'dan so'raydi.
4. **Buffer:** yuborishdan oldin chunk'larga yig'adi (xotirada yoki diskda).
5. **Yuborish:** backend'ga batch bilan, xato bo'lsa kechikish bilan qayta urinadi.

Ikki keng tarqalgan agent: **Fluent Bit** (C, CNCF graduated Fluent loyihasi, kichik xotira) va **Vector** (Rust, VRL tilida transform). Ikkalasi ham yuqoridagi besh qadamni bajaradi, farq konfiguratsiya tilida va transformlar ifodasida.

```mermaid
flowchart LR
    A["ingest-api pod (stdout)"] --> B["containerd: /var/log/pods/.../0.log"]
    C["worker pod (stdout)"] --> B
    B --> D["DaemonSet agent: tail, parse, enrich"]
    D --> E["buffer (xotira yoki disk)"]
    E --> F["Loki"]
    E --> G["Elasticsearch"]
```

### Backend: label indeks yoki to'liq indeks

Loki g'oyasi: matnni indekslama, faqat **label**'larni indeksla. Log qatorlari stream bo'yicha guruhlanadi (stream = bir xil label to'plamiga ega qatorlar ketma-ketligi) va siqilgan chunk'larda saqlanadi. So'rov avval label selector bilan kerakli stream'larni topadi (indeks orqali), so'ng faqat shu chunk'lar ichida matnni brute-force o'qib filtrlaydi. Natija: yozish va saqlash arzon, label bo'yicha tor so'rovlar tez, butun arxivdan tasodifiy so'z qidirish sekin.

Elasticsearch teskari yo'nalishda: har qator ichidagi so'zlar indekslanadi (inverted index), shuning uchun istalgan so'zni butun arxivda tez topadi. Evaziga indeks hajmi xom log hajmiga yaqin yoki undan katta bo'ladi va shard'lar, xotira hamda replika boshqaruvi talab qilinadi.

## Chuqurroq: partial qatorlar, backpressure va cardinality

**Partial qatorlar.** Runtime juda uzun qatorni bo'lib yozadi: containerd'da `max_container_log_line_size` default 16 KiB (manba kodida `16 * 1024`). Birinchi bo'laklar `P`, oxirgisi `F` bayrog'i bilan keladi. Bu bayroqni e'tiborsiz qoldirgan agent uzun JSON'ni ikkiga bo'lib yuboradi va ikkalasi ham JSON sifatida parse bo'lmaydi. Fluent Bit'da `multiline.parser: cri` shu ishni qiladi. Bu ayniqsa stack trace va katta so'rov tanalari yoziladigan servislarda uchraydi. Dars oxiridagi mashq aynan shu birlashtirish.

**Backpressure.** Agent bilan ilova orasida to'g'ridan-to'g'ri aloqa yo'q: ilova faylga yozadi, agent keyin o'qiydi. Backend sekinlashsa yoki o'chib qolsa, agent chunk'larni to'playdi. Fluent Bit'da input uchun `mem_buf_limit` (default 0, ya'ni o'chirilgan) bor: limitga yetganda input pauza qilinadi va fayl o'qilmay qoladi. Pauza vaqtida kubelet rotatsiyasi faylni o'chirsa, o'qilmagan qismi yo'qoladi. Vector'da sink buffer'ining `when_full` parametri default `block`: buffer to'lganda yuqoriga bosim beradi, ma'lumot yo'qolmaydi, lekin kechikadi (alternativa `drop_newest`). Ishonchlilik uchun ikkalasida ham diskli buffer bor (Fluent Bit'da `storage.type: filesystem`, Vector'da `buffer.type: disk`).

**At-least-once.** Chunk yuborilgach javob kelmasa, agent uni qayta yuboradi. Backend ikki marta olishi mumkin, shuning uchun log tizimlari odatda dublikatga chidamli yoki qabul qiladi. Yo'qotishsiz, lekin dublikatli yetkazib berish loglar uchun odatiy tanlov.

**Stream va cardinality.** Loki'da har noyob label kombinatsiyasi alohida stream. `{app, namespace, pod}` kabi barqaror label'lar o'nlab-yuzlab stream beradi. `reqId` yoki `userId` label qilinsa, har qator o'z stream'ini yaratadi: chunk'lar bir qatorlik bo'lib qoladi, indeks shishadi. Loki'ning `max_global_streams_per_user` default'i 5000 (manba kodida), undan oshsa yozish rad etiladi. Bu Prometheus'dagi label portlashi (98-dars) bilan bir xil mexanizm. Qoida: label ga kam qiymatli va qidiruvni toraytiradigan narsa (`app`, `namespace`, `level`), qolganini qator ichida qoldiring va `| json` bilan filtrlang.

## Misol: node'dagi log fayldan agent chiqishigacha

Avval haqiqiy k3s klasterda oddiy pod ishga tushiramiz: u ikkita JSON qator stdout'ga va bitta oddiy matn qatorini stderr'ga yozadi.

```bash
kubectl create namespace l102
kubectl -n l102 run ingest-api --image=busybox:1.37 --restart=Never -- sh -c '
  echo "{\"level\":30,\"msg\":\"request completed\",\"route\":\"/telemetry\",\"status\":202,\"reqId\":\"req-1\"}"
  echo "{\"level\":50,\"msg\":\"queue timeout\",\"route\":\"/telemetry\",\"status\":503,\"reqId\":\"req-2\"}"
  echo "plain text line" >&2
  sleep 3600'
cat /var/log/pods/l102_ingest-api_*/ingest-api/0.log
ls -l /var/log/containers | grep l102
```

```text
2026-12-16T04:13:05.385293656Z stdout F {"level":30,"msg":"request completed","route":"/telemetry","status":202,"reqId":"req-1"}
2026-12-16T04:13:05.385308058Z stdout F {"level":50,"msg":"queue timeout","route":"/telemetry","status":503,"reqId":"req-2"}
2026-12-16T04:13:05.385399367Z stderr F plain text line
lrwxrwxrwx 1 root root  83 Dec 16 04:13 ingest-api_l102_ingest-api-<container-id>.log -> /var/log/pods/l102_ingest-api_<uid>/ingest-api/0.log
```

Mana CRI format: vaqt nanosekund aniqligida, keyin `stdout` yoki `stderr`, bayroq `F` (full) va matn. `/var/log/containers` dagi symlink nomida pod, namespace va container nomi bor, agent shu nomdan metadata oladi.

### Fluent Bit

Endi shu fayllarni Fluent Bit v5.2.2 bilan o'qiymiz. Haqiqiy DaemonSet'da `/var/log` `hostPath` bo'ladi, bu yerda `docker run -v` bilan ulaymiz. Konfiguratsiya: CRI multiline parser, `log` maydonini JSON sifatida ochish va bitta statik maydon qo'shish.

```yaml
service:
  flush: 1
  parsers_file: parsers.conf
pipeline:
  inputs:
    - name: tail
      path: /var/log/containers/*_l102_*.log
      tag: kube.*
      read_from_head: true
      multiline.parser: cri
      db: /tmp/flb_kube.db
  filters:
    - name: parser
      match: kube.*
      key_name: log
      parser: json
      reserve_data: true
    - name: modify
      match: kube.*
      add: cluster dev
  outputs:
    - name: stdout
      match: "*"
      format: json_lines
```

```bash
docker run -d --name l102-fb -v /tmp/l102/fb:/fb:ro \
  -v /var/log/pods:/var/log/pods:ro -v /var/log/containers:/var/log/containers:ro \
  fluent/fluent-bit /fluent-bit/bin/fluent-bit -c /fb/fluent-bit.yaml
docker logs l102-fb | grep '^{'
```

```text
{"date":1797394385.3852937,"level":30,"msg":"request completed","route":"/telemetry","status":202,"reqId":"req-1","time":"2026-12-16T04:13:05.385293656Z","stream":"stdout","_p":"F","cluster":"dev"}
{"date":1797394385.385308,"level":50,"msg":"queue timeout","route":"/telemetry","status":503,"reqId":"req-2","time":"2026-12-16T04:13:05.385308058Z","stream":"stdout","_p":"F","cluster":"dev"}
{"date":1797394385.3853993,"time":"2026-12-16T04:13:05.385399367Z","stream":"stderr","_p":"F","log":"plain text line","cluster":"dev"}
```

CRI parser vaqt, stream va bayroqni (`_p`) ajratdi, JSON qatorlar maydonlarga yoyildi. Oddiy matn qatori JSON emas, shuning uchun `log` maydonida o'zi qoldi: parse muvaffaqiyatsiz bo'lsa agent qatorni tashlamaydi. Shuni tekshirish production'da muhim: aralash formatli loglar bor.

### Vector

Xuddi shu vazifa Vector 0.64 bilan. Bu yerda CRI qatorni VRL regex bilan ajratamiz, keyin JSON'ni birlashtiramiz. `parse_regex!` va `parse_json` VRL funksiyalari, `!` xato bo'lsa transformni to'xtatishini bildiradi.

```yaml
data_dir: /var/lib/vector
sources:
  pods:
    type: file
    include: ["/var/log/containers/*_l102_*.log"]
    read_from: beginning
transforms:
  parse:
    type: remap
    inputs: [pods]
    source: |
      parts = parse_regex!(.message, r'^(?P<time>\S+) (?P<stream>stdout|stderr) (?P<flag>[FP]) (?P<log>.*)$')
      .stream = parts.stream
      .time = parts.time
      .message = parts.log
      parsed, err = parse_json(parts.log)
      if err == null { . = merge!(., parsed) }
      .cluster = "dev"
      del(.source_type)
      del(.file)
      del(.host)
sinks:
  out:
    type: console
    inputs: [parse]
    encoding: { codec: json }
```

```bash
docker run -d --name l102-vec -v /tmp/l102/vec:/etc/vector:ro -v /tmp/l102/vec-data:/var/lib/vector \
  -v /var/log/pods:/var/log/pods:ro -v /var/log/containers:/var/log/containers:ro \
  timberio/vector:latest-alpine --config /etc/vector/vector.yaml
docker logs l102-vec | grep '^{'
```

```text
{"cluster":"dev","level":30,"message":"{\"level\":30,\"msg\":\"request completed\",\"route\":\"/telemetry\",\"status\":202,\"reqId\":\"req-1\"}","msg":"request completed","reqId":"req-1","route":"/telemetry","status":202,"stream":"stdout","time":"2026-12-16T04:13:05.385293656Z","timestamp":"2026-12-16T04:14:46.097458407Z"}
{"cluster":"dev","level":50,"message":"{\"level\":50,\"msg\":\"queue timeout\",\"route\":\"/telemetry\",\"status\":503,\"reqId\":\"req-2\"}","msg":"queue timeout","reqId":"req-2","route":"/telemetry","status":503,"stream":"stdout","time":"2026-12-16T04:13:05.385308058Z","timestamp":"2026-12-16T04:14:46.097481528Z"}
{"cluster":"dev","message":"plain text line","stream":"stderr","time":"2026-12-16T04:13:05.385399367Z","timestamp":"2026-12-16T04:14:46.097486757Z"}
```

Natija mazmunan bir xil. Vector `timestamp` (agent o'qigan vaqt) ni o'zi qo'shadi, `time` esa runtime yozgan asl vaqt: ikkalasini ajrata bilish kerak, chunki backend'da qaysi birini "log vaqti" qilish sizning tanlovingiz. `message` ichida xom qator qoldi, uni JSON parse'dan keyin `del(.message)` bilan olib tashlash mumkin edi: xom va ochilgan nusxani ikkalasini saqlash hajmni ikki baravar qiladi.

### Backend yetib bo'lmasa

Fluent Bit'ning chiqishini mavjud bo'lmagan manzilga (`127.0.0.1:9`, `http` output) yo'naltirib, retry xatti-harakatini ko'ramiz. Pod'larning yozishi to'xtamaydi, agent esa chunk'ni ushlab turadi.

```bash
docker run -d --name l102-fb2 -v /tmp/l102/fb:/fb:ro \
  -v /var/log/pods:/var/log/pods:ro -v /var/log/containers:/var/log/containers:ro \
  fluent/fluent-bit /fluent-bit/bin/fluent-bit -c /fb/fb2.yaml
sleep 25; docker logs l102-fb2 | grep -E 'error|warn'
```

```text
[2026/12/16 04:13:41.830] [error] [output:http:http.0] no upstream connections available to 127.0.0.1:9
[2026/12/16 04:13:41.830] [ warn] [engine] failed to flush chunk '1-1797394421.265625071.flb', retry in 10 seconds: task_id=0, input=tail.0 > output=http.0 (out_id=0)
[2026/12/16 04:13:51.818] [error] [output:http:http.0] no upstream connections available to 127.0.0.1:9
[2026/12/16 04:13:51.818] [ warn] [engine] failed to flush chunk '1-1797394421.265625071.flb', retry in 17 seconds: task_id=0, input=tail.0 > output=http.0 (out_id=0)
```

Retry oralig'i oshib bormoqda (10 s, keyin 17 s): agent backoff bilan qayta urinadi va chunk xotirada (`storage_strategy='memory'`) qoladi. Bu chunk node'ning diskidagi emas, agent jarayonining xotirasidagi nusxasi. Agent shu paytda qayta ishga tushsa, `db` fayl offset'ni saqlagani uchun fayldan davom etadi, lekin hali yuborilmagan xotiradagi chunk yo'qolishi mumkin.

### Laboratoriyada: stream soni, LogQL va narx

Endi Loki tomonini modelda ko'ramiz. `ops.logs.generate` ikki servisning (`api`, `checkout`) 10 daqiqalik JSON loglarini yaratadi. Avval bir xil loglarni turli label tanlovlari bilan stream'larga ajratamiz. Bu LogQL'ning **modeli** (Loki emas): sintaksis haqiqiyga yaqin, lekin ba'zi funksiyalar yo'q.

```ops run
const L = ops.logs.generate({ duration: 600, rps: 10, seed: 7 });
const j = L.map((e: any) => ({ labels: e.labels, ...JSON.parse(e.line) }));
const streams = (key: (e: any) => string) => new Set(j.map(key)).size;
console.log("qatorlar:", L.length);
console.log("{app}:", streams((e) => e.labels.app));
console.log("{app,namespace,pod}:", streams((e) => JSON.stringify(e.labels)));
console.log("{app,route,status}:", streams((e) => [e.labels.app, e.route, e.status].join("|")));
console.log("{app,reqId}:", streams((e) => e.labels.app + "|" + e.reqId));
ops.logs.cost({ linesPerSec: 2000, bytesPerLine: 300, retentionDays: 30, indexLabels: { app: 50, namespace: 5, pod: 40 } }).print();
```

```text
qatorlar: 6005
{app}: 2
{app,namespace,pod}: 4
{app,route,status}: 32
{app,reqId}: 6005
                                        | kuniga | 30 kun
----------------------------------------+--------+---------
 xom log                                | 51.8GB | 1.6TB
 Loki (siqish ~10x, faqat label indeks) | 5.2GB  | 155.5GB
 full-text indeks (x1.1, 1 replika)     | 114GB  | 3.4TB
aktiv stream'lar (label kombinatsiyalari): 10000
ogohlantirish: 10000 stream: Loki default max_global_streams_per_user=5000 dan ko'p - yuqori kardinallikli label (pod, user_id, reqId) ni label qilmang
Eslatma: koeffitsientlar model parametrlari (compression, fullTextOverhead); Loki'da qidiruv brute-force (chunk'larni o'qiydi), full-text'da tez lekin qimmat.
```

Label sifatida `{app}` bo'lsa 2 stream, `{app,namespace,pod}` bo'lsa 4 (har servisda ikki pod), `{app,route,status}` bo'lsa 32. `reqId` qo'shilganda stream soni qatorlar soniga (6005) teng bo'ldi: har qator o'z stream'i. Narx jadvali **model** koeffitsientlari bilan hisoblangan (Loki'da siqish 10x atrofida, full-text indeksda x1.1 va bitta replika), real tizimda ular ma'lumotga bog'liq. Tartib o'zi muhim: 2000 qator/s (300 bayt) kuniga 51.8 GB xom log beradi; modelda Loki o'ndan bir qismi atrofini, full-text indeks esa xom hajmdan ikki baravar ko'pini egallaydi. Alohida diqqat: `app` (50), `namespace` (5) va `pod` (40) qiymatli label'lar birga 10000 stream beradi va Loki'ning default limitidan (5000) oshadi.

Endi LogQL so'rovlari: stream tanlash, line filter, `| json` va metrik so'rov.

```ops run
const L = ops.logs.generate({ duration: 600, rps: 10, seed: 7 });
ops.logs.query(L, '{app="checkout"} |= "refused" | json | status >= 500 | line_format "{{.route}} {{.msg}}"', { limit: 2 }).print();
ops.logs.query(L, 'sum by (status) (count_over_time({app="api"} | json [10m]))').print();
ops.logs.query(L, 'sum by (route) (rate({app="api"} | json | status >= 500 [5m]))').print();
```

```text
2023-11-14T22:23:18.766Z {app="checkout", duration_ms="22", hostname="checkout-7d9f8c-q8m1z", level="50", msg="db connection refused", namespace="prod", pid="1", pod="checkout-7d9f8c-q8m1z", reqId="req-5993", route="/health", status="500", time="1700000598766"} /health db connection refused
2023-11-14T22:23:07.784Z {app="checkout", duration_ms="31", hostname="checkout-7d9f8c-x2k4p", level="50", msg="db connection refused", namespace="prod", pid="1", pod="checkout-7d9f8c-x2k4p", reqId="req-5885", route="/cart", status="500", time="1700000587784"} /cart db connection refused
 series         | value
----------------+-------
 {status="200"} | 2817
 {status="500"} | 49
 {status="404"} | 157
 {status="503"} | 45
 series               | value
----------------------+-------
 {route="/users/:id"} | 0.051
 {route="/orders"}    | 0.024
 {route="/health"}    | 0.039
 {route="/cart"}      | 0.039
```

Birinchi so'rov faqat `checkout` stream'ini oladi, `refused` so'zi bor qatorlarni qoldiradi, JSON'ni ochadi va `status >= 500` bo'yicha filtrlaydi. Ikkinchisi 10 daqiqadagi qatorlar sonini status bo'yicha sanaydi: `status` bu yerda label emas, so'rov vaqtida parse qilingan maydon, `sum by (status)` esa agregatsiyani shu maydon bo'yicha qiladi. Uchinchisi xatolar chastotasini (qator/s) marshrut bo'yicha beradi: shu so'rov alert qoidasi yoki dashboard paneli uchun asos (100-dars).

### Mashq: CRI qatorlarini birlashtirish

Starter har qatorni alohida yozuv qiladi. Uzun qator bo'laklarini birlashtiring.

```ops run
type Rec = { time: string; stream: string; text: string };

// CRI log qatori: "<vaqt> <stream> <F|P> <matn>".
// F - qator oxiri, P - qator bo'lagi (davomi keyingi qatorlarda).
function parseCri(lines: string[]): Rec[] {
  const out: Rec[] = [];
  for (const line of lines) {
    const m = /^(\S+) (stdout|stderr) ([FP]) ?(.*)$/.exec(line);
    if (!m) continue;
    // TODO: P bo'laklarini shu stream'ning keyingi F bo'lagigacha birlashtiring
    out.push({ time: m[1], stream: m[2], text: m[4] });
  }
  return out;
}

const sample = [
  "2026-12-16T04:00:00.000000001Z stdout P {\"msg\":\"juda uzun",
  "2026-12-16T04:00:00.000000002Z stdout F  qator\"}",
  "2026-12-16T04:00:01.000000000Z stderr F oddiy qator",
];
for (const r of parseCri(sample)) console.log(r.stream, JSON.stringify(r.text));
```

```ops test
const t = (s: string, f: string, m: string, time = "2026-12-16T04:00:00Z") => `${time} ${s} ${f} ${m}`;
check("oddiy F qatorlar o'zgarmaydi", () => {
  const r = parseCri([t("stdout", "F", "a"), t("stderr", "F", "b")]);
  return r.length === 2 && r[0].text === "a" && r[1].stream === "stderr";
});
check("P, P, F bitta yozuvga birlashadi", () => {
  const r = parseCri([t("stdout", "P", "uzun "), t("stdout", "P", "qator "), t("stdout", "F", "tamom")]);
  return r.length === 1 && r[0].text === "uzun qator tamom";
});
check("birlashgan yozuv vaqti birinchi bo'lak vaqti", () => {
  const r = parseCri([t("stdout", "P", "a", "T1"), t("stdout", "F", "b", "T2")]);
  return r[0].time === "T1";
});
check("stdout va stderr bo'laklari aralashsa ham buzilmaydi", () => {
  const r = parseCri([t("stdout", "P", "x1-"), t("stderr", "P", "y1-"), t("stdout", "F", "x2"), t("stderr", "F", "y2")]);
  return r.length === 2 && r[0].stream === "stdout" && r[0].text === "x1-x2" && r[1].text === "y1-y2";
});
check("matndagi bosh va ichki bo'shliqlar saqlanadi", () => {
  const r = parseCri([t("stdout", "P", "a"), t("stdout", "F", "  b c")]);
  return r[0].text === "a  b c";
});
check("tugamagan P bo'laklari natijaga kirmaydi", () => {
  const r = parseCri([t("stdout", "F", "bitta"), t("stdout", "P", "yarim")]);
  return r.length === 1 && r[0].text === "bitta";
});
```

## Qachon qo'llamaslik kerak

- **Hamma narsani Loki label'iga solmang.** Loki "log uchun Elasticsearch emas": u har qanday maydon bo'yicha tez, murakkab agregatsiya qilish uchun yaratilmagan. Agar savol "oxirgi soatda har foydalanuvchi bo'yicha p99" kabi bo'lsa, bu metrika (Prometheus) vazifasi, loglardan hisoblash qimmat va sekin.
- **Elasticsearch qimmat bo'lsa ham, ba'zan to'g'ri.** Qidiruv butun arxiv bo'ylab, ixtiyoriy so'z bo'yicha tez bo'lishi talab qilinsa (audit, xavfsizlik tahlili), full-text indeks narxini oqlaydi. Tanlov arxitektura emas, qidiruv ko'rinishiga bog'liq.
- **Agent qayta ishlash ishini ko'p qilmasin.** Murakkab regex va ko'p filtr har node'da CPU yeydi. Og'ir qayta ishlash uchun markaziy qatlam (Vector aggregator, Kafka) ko'pincha to'g'ri joy, agent esa yengil qolsin.
- **Loglar o'rniga metrika yoki trace.** Har so'rov uchun qator yozish xarajatli: 2000 qator/s ham katta narx. "Nechta so'rov, qaysi status" savollariga javob metrika, "bu so'rov qayerda sekinladi" savoliga trace (103-dars) javob beradi. Log esa "nima sodir bo'ldi" tafsiloti uchun.
- **Sirlar log'da bo'lmasin.** Agent hamma narsani yuboradi. Token, parol, shaxsiy ma'lumot ilova darajasida yashirilishi kerak (101-dars), agentning `modify`/VRL bilan tozalashi oxirgi himoya, asosiy emas.

## Production'da

- **Agent holati:** Fluent Bit va Vector o'z metrikalarini beradi (Prometheus formatida). Kuzating: yuborilgan va tashlangan yozuvlar soni, retry'lar, buffer hajmi. Retry soni o'sib borishi backend muammosining birinchi belgisi.
- **Rotatsiya bilan poyga:** agent kechikishi 10Mi x 5 fayl oynasidan kam bo'lsin. Pik yuklamada log hajmi (qator/s x qator hajmi) shu oynani necha soniyada to'ldirishini hisoblab qo'ying.
- **Buffer:** muhim loglar uchun diskli buffer va chegara qo'ying, aks holda uzun backend uzilishida xotira yoki disk to'ladi. Chegara to'lganda nima bo'lishini (block yoki drop) ongli tanlang.
- **Label siyosati:** yozib qo'ying: ruxsat etilgan label'lar (`app`, `namespace`, `level`, `cluster`), taqiqlangan (`pod`, `reqId`, `userId`, `url`). Stream sonini backend metrikalari bilan kuzating.
- **Saqlash muddati:** hot (tez qidiriladigan) 7-14 kun, arxiv ancha arzon obyekt saqlashda. Muddatni `cost` hisobi bilan asoslang, "hammasini 90 kun" demang.
- **Formatni birlashtiring:** hamma servis bir xil JSON sxemada (101-dars) yozsa, agent'dagi parse'lar oddiy va `| json` ishonchli.

## Xulosa

- Log fayl node'da pod hayoti bilan bog'liq va kubelet rotatsiyasi bilan chegaralangan (default 10Mi x 5 fayl); pod o'chsa, log ham ketadi.
- Log pipeline: DaemonSet agent faylni tail qiladi, CRI qatorni parse qiladi (P bo'laklarini birlashtirib), boyitadi, buffer'laydi va backend'ga at-least-once yuboradi.
- Backpressure real: backend yo'q bo'lganda buffer va rotatsiya oynasi qancha chidashini bilish kerak; diskli buffer va `when_full` siyosatini ongli tanlang.
- Loki faqat label'larni indekslaydi: stream soni kam bo'lishi shart, `reqId` kabi yuqori cardinality qiymat qator ichida qoladi.
- Elasticsearch to'liq indeks beradi: tez qidiruv, lekin ancha qimmat hajm. Tanlovni qidiruv ko'rinishi va narx hisobi belgilaydi.
- LogQL tartibi: selector, keyin arzon line filter, keyin parse va maydon filtri.
