---
n: 108
slug: alerting
title: "Alerting: Alertmanager, routing, grouping va alert fatigue"
summary: "Prometheus qoidalari alert'ni hisoblaydi (inactive, pending, firing, `for` va `keep_firing_for`), Alertmanager esa ularni deduplicate qiladi, guruhlaydi, route'laydi, inhibit va silence qiladi hamda receiver'ga yuboradi. Route daraxti va uning default'lari (`group_wait` 30s, `group_interval` 5m, `repeat_interval` 4h, manba kodi bo'yicha), `group_by` xabarlar sonini qanday o'zgartirishi, inhibition'da `equal` va alert kelish tartibi, silence va maintenance. Alert fatigue sabablari va 'har page'da qiladigan ish bor' tamoyili. Laboratoriyada 24 alert'lik bo'ron, vaqt chizig'i, flapping alert va inhibit modellashtiriladi; real Alertmanager 0.30.0 va amtool bilan route daraxti va API ko'riladi."
duration: 60
sources:
  - id: alertmanager
    note: "Grouping, inhibition, silences, high availability: Prometheus'ni barcha Alertmanager'larga yuborishga sozlash"
  - id: alertmanager-config
    note: "route, group_by, group_wait, group_interval, repeat_interval, matchers, continue, inhibit_rules, receivers, time interval'lar"
  - id: prom-alerting-rules
    note: "alert qoidasi: expr, for, keep_firing_for, labels, annotations; pending va firing holatlari"
  - id: prom-alerting-practices
    note: "Simptomga alert, kam sonli alert, page faqat harakat kerak bo'lganda, metamonitoring"
  - id: sre-monitoring
    note: "6-bob: page faqat odam darhol harakat qilishi kerak bo'lganda; simptom va sabab; alert'larni tahlil qilish"
quiz:
  - q: "PostgreSQL replikasi yiqilganda 4 daqiqada 38 ta alert (har pod va har route uchun alohida) keldi va navbatchi telefoniga 38 ta bildirishnoma tushdi. `group_by: ['...']` o'rnatilgan. Nima o'zgartirilishi kerak?"
    options:
      - "`repeat_interval` ni 24 soatga oshirish: 38 ta alert bitta eslatmaga yig'iladi"
      - "`group_wait` ni 0 ga tushirish: alert'lar kutmasdan bir paketda ketadi"
      - "Prometheus'da `for: 1h` qo'yish: shunda alert'lar soni keskin kamayadi"
      - "`group_by` ni `[alertname, cluster]` kabi cheklangan ro'yxatga o'zgartirish"
    answer: 3
    explain: "`group_by: ['...']` hamma label'lar bo'yicha guruhlaydi, ya'ni har noyob label to'plami alohida guruh va alohida xabar. Chegaralangan `group_by` bir muammoning ko'p alert'ini bitta xabarga yig'adi. `repeat_interval` faqat o'zgarmagan guruhning qayta xabari uchun, `group_wait` ni 0 qilish xabarlarni ko'paytiradi, `for: 1h` esa hodisani kechiktiradi, soniga ta'sir qilmaydi."
  - q: "Route: `group_wait: 30s`, `group_interval: 5m`, `repeat_interval: 4h`. 00:00 da birinchi alert keldi, 00:01:40 da shu guruhga ikkinchisi qo'shildi. Birinchi xabar qachon va ikkinchi alert haqida xabar qachon ketadi?"
    options:
      - "00:00:30 da birinchi, keyin 00:05:30 da ikkinchi"
      - "Ikkalasi ham 00:00:30 da, bitta xabarda birga ketadi"
      - "00:00:30 da birinchisi, ikkinchisi 00:01:40 da darhol"
      - "00:05:00 da ikkala alert bilan, bitta umumiy xabarda"
    answer: 0
    explain: "Yangi guruh `group_wait` (30s) kutadi, keyin birinchi flush. Keyingi flush'lar `group_interval` (5 daqiqa) oralig'ida: ikkinchi alert shu flush'da 00:05:30 da yuboriladi (yangi alert bo'lgani uchun). `repeat_interval` faqat guruh o'zgarmasa va qayta eslatish kerak bo'lganda ishlaydi."
  - q: "`ingest_queue_depth > 1000` alert'i `for: 2m` bilan. Navbat 5 daqiqa baland, 1 daqiqa pasayadi, yana 7 daqiqa baland. Har yuqorilashda 'firing', har pasayishda 'resolved' xabar keladi, 4 ta xabar. Qaysi sozlama buni bitta hodisaga aylantiradi?"
    options:
      - "`group_interval` ni qisqartirib, o'zgarishlarni tez birlashtirish"
      - "`keep_firing_for: 3m`: qisqa pasayishda alert firing'da qoladi"
      - "`for` ni olib tashlab, alert'ni darhol va uzluksiz yondirish"
      - "`repeat_interval` ni qisqartirib, resolved xabarini bostirish"
    answer: 1
    explain: "`for` alert yonishini kechiktiradi, resolved'ni emas. `keep_firing_for` shart yo'qolgandan keyin ham alert'ni belgilangan vaqt firing holatida ushlab turadi, shuning uchun qisqa tanaffus uni yopmaydi. `for` ni olib tashlash blip'larni ko'paytiradi. `group_interval` va `repeat_interval` flush va eslatma ritmini o'zgartiradi, alert holatini emas."
  - q: "`NodeDown` (node-1) `PodNotReady` alert'larini inhibit qiladi (`equal: [node]`). Navbatchiga tungi 02:00 da 3 ta `PodNotReady` (node-1) xabari keldi va 20 soniyadan keyin `NodeDown`. Nega inhibit birinchi xabarlarda ishlamadi?"
    options:
      - "`equal: [node]` noto'g'ri: `PodNotReady` da `node` label'i bo'lsa ham u `instance` bo'lishi shart"
      - "Inhibit manba va target bir xil severity'ga ega bo'lgandagina ishlaydi, bu yerda ular farq qiladi"
      - "`PodNotReady` birinchi flush'i paytida manba `NodeDown` alert'i hali Alertmanager'ga kelmagan edi"
      - "Inhibit qoidasi faqat silence bilan birga yoqiladi, shuning uchun o'zi xabarni to'xtatmaydi"
    answer: 2
    explain: "Alertmanager flush paytida joriy manba alert'larga qaraydi. Manba hali yo'q bo'lsa, target'lar yuboriladi. `group_wait` ni oshirish bu holatni kamaytiradi (manba kelishiga ulgurish uchun), lekin birinchi xabarni kechiktiradi. Severity va silence'ning inhibit'ga aloqasi yo'q."
  - q: "Rejali migratsiya: 02:00 dan 03:00 gacha `worker` navbat alert'lari kutiladi. Qaysi vosita to'g'ri?"
    options:
      - "`worker` alert'larini bostiradigan inhibit rule, chunki u vaqtga bog'lanadi"
      - "Alert qoidasini Prometheus'dan o'chirib, migratsiyadan keyin qaytarish"
      - "Silence: mos matcher bilan 1 soatga, comment va author yozib"
      - "`repeat_interval` ni 1 soat qilish: shunda oraliqda xabar kelmaydi"
    answer: 2
    explain: "Silence vaqtinchalik, aniq oraliqli va comment/author bilan yozilgan, tugagach o'zi bekor bo'ladi. Qoidani o'chirish qayta yoqishni unutish xavfini tug'diradi. Inhibit boshqa alert'ning mavjudligiga bog'liq, vaqtga emas. `repeat_interval` xabarlarni to'xtatmaydi, faqat eslatma chastotasini o'zgartiradi."
  - q: "Jamoa 'node CPU > 85%' alert'ini page qildi. Kecha 3 marta uyg'otdi, foydalanuvchilar hech narsa sezmadi. Prometheus alerting amaliyotiga ko'ra nima qilish kerak?"
    options:
      - "Chegarani 95% ga ko'tarib, page'ni faqat haqiqiy to'yinishga qoldirish"
      - "Foydalanuvchi sezadigan simptomga alert qilish, CPU'ni dashboard'da qoldirish"
      - "Page'ni saqlab, qo'shimcha ravishda Slack'ga ham yuborib, tarixini yig'ish"
      - "CPU alert'iga `for: 30m` qo'yib, qisqa sakrashlarni page'dan chiqarib tashlash"
    answer: 1
    explain: "Prometheus hujjati simptomga alert qilishni va faqat harakat kerak bo'lganda page berishni tavsiya qiladi. CPU 85% sababga o'xshaydi va foydalanuvchiga ta'sir qilmasligi mumkin. Chegara yoki `for` ni cho'zish muammoni yashiradi, Slack'ga yuborish ham agar harakat kerak bo'lmasa shovqin."
  - q: "Prometheus'ni yuqori mavjudlik uchun ikkita Alertmanager (klaster) bilan ishlatmoqchisiz. To'g'ri sozlash qaysi?"
    options:
      - "Ikkala Alertmanager oldiga load balancer qo'yib, Prometheus'ga bitta manzil berish"
      - "Alert'larni faqat birinchisiga yuborish, ikkinchisi holatni replika qilib zaxirada tursin"
      - "Har Prometheus'ga ikkala Alertmanager'ni ham alohida target qilib berish"
      - "Har Alertmanager'ga o'z Prometheus'ini biriktirib, klaster aloqasini o'chirib qo'yish"
    answer: 2
    explain: "Alertmanager hujjati Prometheus'ni barcha Alertmanager nusxalariga yo'naltirishni, load balancer bilan tarqatmaslikni tavsiya qiladi: har nusxa alert'ni mustaqil oladi, klaster esa xabar yuborish holatini va silence'larni replika qilib, takroriy xabarni oldini oladi. Load balancer ba'zi nusxalar alert'ni umuman olmasligiga olib keladi."
task:
  title: "Guruh kaliti, xabarlar soni va inhibit"
  prompt: |
    Uchta funksiya yozing:

    - `groupKey(labels, groupBy)` - guruh kaliti: `groupBy` label'lari bo'yicha `{k="v", k2="v2"}` (kalitlar alifbo tartibida). `groupBy` ichida `"..."` bo'lsa hamma label'lar olinadi. Alert'da yo'q label kalitga kirmaydi.
    - `countNotifications(alerts, groupBy)` - hamma alert'lar `group_wait` ichida kelsa, nechta xabar ketadi: har noyob guruhga bitta.
    - `isInhibited(target, active, rule)` - `target` rule'ning `target` matcher'lariga mos bo'lsa va `active` ichida (o'zi emas) rule'ning `source` matcher'lariga mos alert bo'lib, `equal` ro'yxatidagi har label qiymati ikkalasida bir xil bo'lsa `true` (yo'q label bo'sh satr hisoblanadi).

    Starter kalitni JSON qilib qaytaradi, har alert'ni alohida guruh deb sanaydi va inhibit'ni hisoblamaydi. Testlar `ops.alertmanager.simulate` bilan solishtiradi.
  lang: ts
  starter: |
    type Labels = Record<string, string>;
    type Rule = { source: Labels; target: Labels; equal: string[] }; // source/target: label -> aniq qiymat

    // Guruh kaliti: group_by label'lari bo'yicha {k="v", ...}, kalitlar alifbo tartibida.
    // groupBy = ["..."] bo'lsa hamma label'lar ishlatiladi.
    function groupKey(labels: Labels, groupBy: string[]): string {
      // TODO
      return JSON.stringify(labels);
    }

    // Hamma alert'lar group_wait ichida kelsa, nechta xabar ketadi (har guruhga bitta).
    function countNotifications(alerts: Labels[], groupBy: string[]): number {
      // TODO
      return alerts.length;
    }

    // target alert inhibit qilinganmi: target matcher'lariga mos VA source matcher'lariga mos
    // boshqa alert bor VA equal label'lari ikkalasida bir xil (yo'q label = bo'sh satr).
    function isInhibited(target: Labels, active: Labels[], rule: Rule): boolean {
      // TODO
      return false;
    }

    const alerts: Labels[] = [
      { alertname: "PodNotReady", node: "node-1", pod: "api-1" },
      { alertname: "PodNotReady", node: "node-1", pod: "api-2" },
      { alertname: "PodNotReady", node: "node-2", pod: "api-3" },
    ];
    console.log(groupKey(alerts[0], ["alertname", "node"]));
    console.log("xabarlar:", countNotifications(alerts, ["alertname", "node"]));
    const rule: Rule = { source: { alertname: "NodeDown" }, target: { alertname: "PodNotReady" }, equal: ["node"] };
    console.log("inhibit:", isInhibited(alerts[0], [{ alertname: "NodeDown", node: "node-1" }], rule));
  solution: |
    type Labels = Record<string, string>;
    type Rule = { source: Labels; target: Labels; equal: string[] }; // source/target: label -> aniq qiymat

    // Guruh kaliti: group_by label'lari bo'yicha {k="v", ...}, kalitlar alifbo tartibida.
    // groupBy = ["..."] bo'lsa hamma label'lar ishlatiladi.
    function groupKey(labels: Labels, groupBy: string[]): string {
      const keys = groupBy.includes("...") ? Object.keys(labels) : groupBy.filter((k) => k in labels);
      return "{" + keys.sort().map((k) => `${k}="${labels[k]}"`).join(", ") + "}";
    }

    // Hamma alert'lar group_wait ichida kelsa, nechta xabar ketadi (har guruhga bitta).
    function countNotifications(alerts: Labels[], groupBy: string[]): number {
      return new Set(alerts.map((a) => groupKey(a, groupBy))).size;
    }

    // target alert inhibit qilinganmi: target matcher'lariga mos VA source matcher'lariga mos
    // boshqa alert bor VA equal label'lari ikkalasida bir xil (yo'q label = bo'sh satr).
    function isInhibited(target: Labels, active: Labels[], rule: Rule): boolean {
      const matches = (l: Labels, m: Labels) => Object.entries(m).every(([k, v]) => l[k] === v);
      if (!matches(target, rule.target)) return false;
      return active.some((s) => s !== target && matches(s, rule.source) && rule.equal.every((k) => (s[k] ?? "") === (target[k] ?? "")));
    }

    const alerts: Labels[] = [
      { alertname: "PodNotReady", node: "node-1", pod: "api-1" },
      { alertname: "PodNotReady", node: "node-1", pod: "api-2" },
      { alertname: "PodNotReady", node: "node-2", pod: "api-3" },
    ];
    console.log(groupKey(alerts[0], ["alertname", "node"]));
    console.log("xabarlar:", countNotifications(alerts, ["alertname", "node"]));
    const rule: Rule = { source: { alertname: "NodeDown" }, target: { alertname: "PodNotReady" }, equal: ["node"] };
    console.log("inhibit:", isInhibited(alerts[0], [{ alertname: "NodeDown", node: "node-1" }], rule));
  solutionNotes: |
    - Guruh kaliti Alertmanager'dagi kabi group_by label'lari qiymatlaridan tuziladi; boshqa label'lar (pod, instance) guruhni bo'lmaydi, shuning uchun bir muammoning ko'p alert'i bitta xabarga tushadi.
    - `"..."` (group_by all) grouping'ni amalda o'chiradi: har noyob label to'plami alohida guruh.
    - `new Set(...).size` noyob kalitlar sonini beradi; bu `group_wait` ichida hamma alert kelgan holat uchun to'g'ri. Keyinroq kelgan alert guruhni `group_interval` da yangilaydi, yangi xabar bo'ladi.
    - Inhibit'da manba alert o'z o'zini inhibit qila olmaydi (alert ham source, ham target bo'lsa, manba sifatida o'zi hisobga olinmaydi): `s !== target`. Yo'q label bo'sh satr deb solishtiriladi.
  checklist:
    - "Kalit group_by bo'yicha, alifbo tartibida, yo'q label kirmaydi"
    - "'...' hamma label'lar demak"
    - "Xabarlar soni noyob guruh kalitlari soniga teng"
    - "Inhibit: target mosligi, source mosligi, equal label'lar, alert o'zini inhibit qilmaydi"
---

## Muammo

Dushanba kechasi soat 02:10 da `ingest-api` bazasi ishlamay qoldi. 4 daqiqada navbatchining telefoniga 38 ta bildirishnoma tushdi: `HighErrorRate` har pod uchun, `HighLatency` har route uchun, `PodNotReady`, `QueueBacklog`, yana `NodeDown`. Hammasi bitta sababdan. Navbatchi birinchi xabarni 02:11 da ko'rdi, qolgan 37 tasini ochmadi: qaysi biri muhim ekanini ajratib bo'lmasdi. Ertasi kuni jamoa "alert'lar shovqinli" deb bir qismini o'chirib qo'ydi. Bir hafta o'tib haqiqiy muammo (alohida, sekin oqish) o'chirilgan alert'lar orasida yo'qolib ketdi.

Bu **alert fatigue**: ko'p, takrorlanuvchi va harakat talab qilmaydigan alert'lar tufayli odam alert'larga ishonmay qo'yadi. U ikki joyda hal qilinadi. Birinchisi, **nima** alert bo'lishi: 107-darsda biz alert'ni SLO budjetining yonish tezligiga bog'ladik. Ikkinchisi, alert **qanday** yetkaziladi: bir sabab bitta xabar, bog'liq alert'lar jim, rejali ishlar paytida tinch. Buni Prometheus'ning o'zi emas, alohida komponent **Alertmanager** bajaradi.

## Asosiy g'oya

### Ish bo'linishi: Prometheus hisoblaydi, Alertmanager yetkazadi

Prometheus alert qoidasini har `evaluation_interval` da (default 1 daqiqa, `config.go`) hisoblaydi. Natija bo'lgan har vektor elementi alert. Alertmanager esa Prometheus yuborgan alert'larni qabul qilib, ularga yo'l beradi: bir xil alert'ni bir marta hisoblaydi (deduplication), guruhlaydi, route daraxti bo'yicha receiver tanlaydi, inhibit va silence qo'llaydi, xabar yuboradi.

```mermaid
sequenceDiagram
    participant P as Prometheus
    participant A as Alertmanager
    participant R as Receiver
    P->>P: qoida hisoblanadi, for o'tadi, alert firing bo'ladi
    P->>A: POST /api/v2/alerts (har resend-delay, default 1m)
    A->>A: route, group_by, inhibit, silence
    Note over A: yangi guruh group_wait kutadi
    A->>R: bitta xabar, guruhdagi hamma alert bilan
    P->>A: alert endi yo'q, endsAt bilan resolved
    A->>R: resolved (send_resolved bo'lsa)
```

### Alert holatlari: pending, firing, keep_firing_for

Alert qoidasida `expr`, `for`, `keep_firing_for`, `labels` va `annotations` bor. Ifoda natija bersa alert **pending** bo'ladi. Natija `for` davomida uzluksiz saqlansa alert **firing** bo'ladi. Muhim: manba kodiga ko'ra (`rules/alerting.go`, `needsSending`) pending holatdagi alert Alertmanager'ga **yuborilmaydi**, faqat firing yuboriladi. `for` blip'larni filtrlaydi, lekin shart bir lahza buzilsa taymer nolga qaytadi.

`keep_firing_for` teskari tomonni hal qiladi: shart yo'qolgandan keyin ham alert shuncha vaqt firing holatida turadi. Flapping (oshib-tushib turadigan) signalda bitta hodisa bitta xabar bo'lib qoladi, "firing, resolved, firing, resolved" qatori emas.

```mermaid
stateDiagram-v2
    [*] --> inactive
    inactive --> pending: expr natija beradi
    pending --> inactive: expr to'xtadi (for tugamasdan)
    pending --> firing: for muddati o'tdi
    firing --> firing: expr hali natija beradi
    firing --> inactive: expr to'xtadi (keep_firing_for yo'q yoki tugagan)
```

### Route daraxti

Alertmanager konfiguratsiyasidagi `route` daraxt: ildiz hamma alert'ni qabul qiladi, bolalar `matchers` bo'yicha tanlanadi. Alert birinchi mos bolada to'xtaydi, agar `continue: true` bo'lmasa (u keyingi mos bolani ham tekshiradi). Ildizda `receiver`, `group_by` va vaqt parametrlari belgilanadi, bolalar ularni meros qilib oladi va o'zgartiradi. `amtool config routes show` daraxtni chop etadi.

### Grouping va vaqtlar

Alert'lar route'ga tushgach `group_by` label'lari bo'yicha guruhlanadi: bir xil qiymatli alert'lar bitta guruh, bitta xabar. Uch vaqt parametri bor, defaultlari manba kodidan (`dispatch/route.go`, `DefaultRouteOpts`, Alertmanager 0.30.0):

| Parametr | Default | Ma'nosi |
|---|---|---|
| `group_wait` | 30s | yangi guruh birinchi xabargacha shuncha kutadi: shu vaqtda kelgan alert'lar birga yuboriladi |
| `group_interval` | 5m | guruhga yangi alert qo'shilsa yoki resolved bo'lsa, keyingi xabar shuncha oraliq bilan |
| `repeat_interval` | 4h | guruh o'zgarmagan bo'lsa ham, firing alert haqida shuncha vaqtdan keyin qayta eslatadi |

`group_by: ['...']` maxsus qiymat: hamma label'lar bo'yicha guruhlash, ya'ni grouping amalda yo'q. Boshqa qiymatlarda alert'da bo'lmagan label guruh kalitiga kirmaydi.

### Inhibition va silence

**Inhibition** boshqa alert yonib turganda ma'lum alert'larning xabarini bostiradi. `inhibit_rules` da `source_matchers` (bostiruvchi), `target_matchers` (bostiriladigan) va `equal` (ikkalasida bir xil bo'lishi kerak label'lar) bor. Misol: `NodeDown` node'dagi `PodNotReady` larni jim qiladi (`equal: [node]`), chunki sabab bitta. Alert ham source, ham target'ga mos bo'lsa, manba kodida (`inhibit.go`, `hasEqual`) u o'zini inhibit qila olmaydi.

**Silence** vaqt oralig'i va matcher'lar bilan alert'larni jim qiladi: rejali ishlar uchun. U Alertmanager API yoki `amtool silence add` bilan yaratiladi, comment va author yoziladi, muddati tugagach o'zi bekor bo'ladi. Inhibit boshqa alert mavjudligiga, silence vaqtga bog'liq.

## Chuqurroq: yetkazish tafsilotlari

**Alert identifikatsiyasi.** Alert o'z label to'plami bilan aniqlanadi: label o'zgarsa boshqa alert. Shuning uchun `labels` ichiga o'zgaruvchan qiymat (`{{ $value }}`) qo'ymang: har tebranishda yangi alert paydo bo'ladi. O'zgaruvchan ma'lumot `annotations` ga.

**Resend va yaroqlilik.** Prometheus firing alert'ni har `--rules.alert.resend-delay` da (default 1m) qayta yuboradi, resolved bo'lgani zahoti darhol. Yuborishda tugash vaqti (`endsAt`) `4 x max(evaluation_interval, resend-delay)` ga qo'yiladi (`alerting.go`), ya'ni ikkita evaluation yoki yuborish xatosiga bardosh beradi. Prometheus o'chib qolsa, Alertmanager alert'ni shu muddatdan keyin resolved deb hisoblaydi. `resolve_timeout` (default 5m, `config.go`) esa `endsAt` bermaydigan klientlar uchun.

**startsAt va group_wait.** Prometheus 3.8.1 Alertmanager'ga alert'ning `startsAt` maydoniga `FiredAt` (alert firing bo'lgan lahza) ni yozadi (`rules/manager.go`), pending boshlangan vaqtni emas. Alertmanager yangi guruh ochganda `startsAt + group_wait` allaqachon o'tib ketgan bo'lsa guruhni darhol flush qiladi (`dispatch.go`). Prometheus'dan kelgan alert'da `startsAt` hozirgi vaqtga yaqin, shuning uchun `group_wait` kutiladi. Boshqa manbadan (masalan eski `startsAt` bilan qo'lda yuborilgan alert) kelgan alert darhol yuborilishi mumkin.

**Inhibit va kelish tartibi.** Inhibit flush paytida manba alert'lar ro'yxatiga qaraydi. Manba hali Alertmanager'ga yetmagan bo'lsa, target'lar yuboriladi. `group_wait` ni biroz oshirish buni kamaytiradi, lekin barcha xabarlarni kechiktiradi. Qoida: manba (sabab) alert'ining o'zi tez yonishi kerak, target (oqibat) esa sekinroq (`for` bilan).

**Receiver va resolved.** `send_resolved` default'i integratsiyaga bog'liq: PagerDuty va webhook uchun yoqilgan, Slack va email uchun o'chirilgan. Resolved xabarlar PagerDuty'da incident'ni avtomatik yopadi.

**Time interval'lar.** `mute_time_intervals` va `active_time_intervals` route'ni haftalik va kunlik jadval bo'yicha o'chiradi yoki yoqadi. Masalan ticket route'i faqat ish kunlarida xabar yuboradi, page route'i doim.

**Yuqori mavjudlik.** Alertmanager `--cluster-*` flaglari bilan klaster bo'lib ishlaydi: har nusxa alert'ni mustaqil oladi, xabar yuborish holati va silence'lar replika qilinadi. Prometheus'ga hamma Alertmanager'larning ro'yxatini bering, load balancer orqali bitta manzil emas.

**Alert yozish tamoyillari.** Prometheus hujjati: simptomga alert qiling (foydalanuvchi sezadigan xato va latency), sababga emas; harakat kerak bo'lmasa page bermang; alert soni iloji boricha kam bo'lsin; bitta qatlamda latency'ga page bering; Prometheus va Alertmanager'ning o'zini ham kuzating (metamonitoring). SRE kitobi ham shu g'oyani qo'llaydi: page odam darhol harakat qilishi kerak bo'lgan holat uchun, qolgani ticket yoki dashboard.

## Misol: bo'ron, vaqt chizig'i, flapping va inhibit

Birinchi tajriba: 24 alert (3 alertname x 8 instance) 24 soniya ichida keldi. `group_by` ni to'rt xil qilib xabarlar sonini sanaymiz.

```ops run
// Bitta PostgreSQL replika yiqildi: 3 xil alert x 8 instance = 24 ta alert 24 soniya ichida keladi
const names = ["PodNotReady", "HighErrorRate", "HighLatency"];
const alerts: any[] = [];
let k = 0;
for (const alertname of names)
  for (let i = 1; i <= 8; i++)
    alerts.push({ at: k++, labels: { alertname, instance: `ingest-api-${i}`, job: "ingest-api", cluster: "prod", severity: "page" } });
const cfg = (groupBy: string) => ops.alertmanager.load(`
route:
  receiver: oncall
  group_by: ${groupBy}
receivers:
  - name: oncall
    pagerduty_configs: [{ routing_key: x }]
`);
const rows = [["'...'", "['...']"], ["[alertname, instance]", "[alertname, instance]"], ["[alertname, cluster]", "[alertname, cluster]"], ["[cluster]", "[cluster]"]]
  .map(([nom, v]) => {
    const sim = ops.alertmanager.simulate(cfg(v), alerts, { until: 600 });
    return { group_by: nom, xabarlar: sim.notifications.length, "birinchi xabarda alert": sim.notifications[0].alerts.length };
  });
ops.table(rows);
ops.alertmanager.simulate(cfg("[alertname, cluster]"), alerts, { until: 600 }).print({ alerts: false });
```

```text
 group_by              | xabarlar | birinchi xabarda alert
-----------------------+----------+------------------------
 '...'                 | 24       | 1
 [alertname, instance] | 24       | 1
 [alertname, cluster]  | 3        | 8
 [cluster]             | 1        | 24
00:00:30  oncall/pagerduty  [FIRING:8] {alertname="PodNotReady", cluster="prod"}
00:00:38  oncall/pagerduty  [FIRING:8] {alertname="HighErrorRate", cluster="prod"}
00:00:46  oncall/pagerduty  [FIRING:8] {alertname="HighLatency", cluster="prod"}
```

`'...'` da 24 xabar: har alert alohida guruh, ya'ni grouping yo'q. `[alertname, instance]` ham 24 beradi, chunki bu alert'larda alertname va instance birga noyob. `[alertname, cluster]` 3 xabar beradi: har biri o'z alertname'ining 8 alert'i bilan. `[cluster]` hammasini bitta xabarga yig'adi. Qaysi kalitlar to'g'ri ekani muammoga bog'liq: bitta xabarda ko'p alertname bo'lsa, navbatchi sabab tanlashi qiyinlashadi, `[alertname, cluster]` ko'pincha yaxshi o'rta yo'l. Pastki uch qator birinchi xabarlar vaqtini ko'rsatadi: guruh ochilgandan (00:00:00, 00:00:08, 00:00:16 da) 30 soniya o'tgach har guruh o'z xabarini yuboradi.

Ikkinchi tajriba vaqt parametrlari: bitta guruhga alert'lar 0, 100 va 400 soniyada keladi, hammasi 1000 soniyada resolved bo'ladi.

```ops run
const cfg = ops.alertmanager.load(`
route:
  receiver: team
  group_by: [alertname, cluster]
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 4h
receivers:
  - name: team
    webhook_configs: [{ url: "http://hook" }]
`);
const lab = (instance: string) => ({ alertname: "HighErrorRate", cluster: "prod", instance });
const alerts = [
  { at: 0, labels: lab("api-1") },
  { at: 100, labels: lab("api-2") },
  { at: 400, labels: lab("api-3") },
  ...["api-1", "api-2", "api-3"].map((i) => ({ at: 1000, labels: lab(i), state: "resolved" as const })),
];
ops.alertmanager.simulate(cfg, alerts, { until: 4 * 3600 + 1200 }).print({ alerts: false });
```

```text
00:00:30  team/webhook  [FIRING:1] {alertname="HighErrorRate", cluster="prod"}
00:05:30  team/webhook  [FIRING:2] {alertname="HighErrorRate", cluster="prod"}
00:10:30  team/webhook  [FIRING:3] {alertname="HighErrorRate", cluster="prod"}
00:20:30  team/webhook  [RESOLVED:3] {alertname="HighErrorRate", cluster="prod"}
```

Birinchi xabar 00:00:30 da (`group_wait`), faqat o'sha vaqtgacha kelgan bitta alert bilan. `api-2` 100-soniyada kelgan, ammo `group_interval` tufayli xabar 00:05:30 da ketdi, 5 daqiqalik ritm shu paytdan hisoblanadi. `api-3` 00:10:30 da. Hamma alert resolved bo'lgan 00:16:40 da darhol xabar ketmaydi, keyingi flush 00:20:30 da [RESOLVED:3]. Hammasi uchun `repeat_interval` (4h) ishlamadi, chunki guruh avval yopildi. Real Alertmanager shu ritmni takrorlaydi: alert tez-tez o'zgarsa ham xabarlar `group_interval` dan tez-tez kelmaydi.

Uchinchi tajriba: flapping signal. Navbat chuqurligi 600 dan 1000 soniyagacha va 1060 dan 1500 soniyagacha baland, orasida 60 soniya pasayish. Ikkita qoida: `for: 2m` va `for: 2m` + `keep_firing_for: 3m`. Alert ketma-ketligi Prometheus qoida modelida, xabarlar soni Alertmanager modelida hisoblanadi.

```ops run
const db = new ops.prom.TSDB();
db.add("ingest_queue_depth", { job: "worker" }, ops.prom.gen.gauge((t: number) => ((t >= 600 && t < 1000) || (t >= 1060 && t < 1500) ? 5000 : 100), { start: 0, end: 3600, step: 15 }));
const rules = (extra: string) => `
groups:
  - name: queue
    interval: 15s
    rules:
      - alert: IngestQueueBacklog
        expr: ingest_queue_depth > 1000
        for: 2m
${extra}        labels:
          severity: ticket
`;
const am = ops.alertmanager.load(`
route:
  receiver: team
  group_by: [alertname]
  group_interval: 1m
receivers:
  - name: team
    webhook_configs: [{ url: "http://hook" }]
`);
const rows = ["", "        keep_firing_for: 3m\n"].map((extra) => {
  const res = ops.prom.evaluateRules(db, ops.prom.rules(rules(extra)), { start: 0, end: 3600, step: 15 });
  const times = res.timeline.filter((e: any) => e.state !== "pending").map((e: any) => `${ops.dur(e.at)} ${e.state}`).join(", ");
  const notes = ops.alertmanager.simulate(am, res, { until: 3600 }).notifications;
  return { qoida: extra ? "for 2m + keep_firing_for 3m" : "for 2m", "firing/resolved": times, xabarlar: notes.length };
});
ops.table(rows);
```

```text
 qoida                       | firing/resolved                                          | xabarlar
-----------------------------+----------------------------------------------------------+----------
 for 2m                      | 12m firing, 16m45s resolved, 19m45s firing, 25m resolved | 4
 for 2m + keep_firing_for 3m | 12m firing, 28m resolved                                 | 2
```

Oddiy `for: 2m` bilan alert ikki marta yondi va ikki marta resolved bo'ldi: 4 xabar. `keep_firing_for: 3m` bilan 60 soniyalik pasayish alert'ni yopmadi: bitta firing davr (12 daqiqadan 28 daqiqagacha) va 2 xabar. Bu yerda faqat xabarlar sonini solishtiramiz, xabar soniyalarini emas: model alert'ning `startsAt` ini Prometheus 3.8.1 yuboradigan `FiredAt` dan boshqacha oladi, shuning uchun birinchi xabar vaqti real tizimdan farq qilishi mumkin.

To'rtinchi tajriba inhibit va silence: `NodeDown` node-1 dagi `PodNotReady` larni bostiradi, `node-2` ning alert'i esa o'tadi. So'ng manba alert kech kelsa nima bo'lishini, keyin silence'ni ko'ramiz.

```ops run
const cfg = ops.alertmanager.load(`
route:
  receiver: team
  group_by: [alertname, node]
  group_wait: 10s
receivers:
  - name: team
    webhook_configs: [{ url: "http://hook" }]
inhibit_rules:
  - source_matchers: [alertname="NodeDown"]
    target_matchers: [alertname="PodNotReady"]
    equal: [node]
`);
const L = (alertname: string, node: string, pod: string) => ({ alertname, node, pod, severity: "page" });
const down = [
  { at: 0, labels: L("NodeDown", "node-1", "") },
  { at: 5, labels: L("PodNotReady", "node-1", "ingest-api-1") },
  { at: 6, labels: L("PodNotReady", "node-1", "worker-1") },
  { at: 7, labels: L("PodNotReady", "node-2", "worker-2") },
];
console.log("[NodeDown avval keldi]");
ops.alertmanager.simulate(cfg, down, { until: 300 }).print({ alerts: false });
console.log("[PodNotReady avval, NodeDown 20 s da]");
ops.alertmanager.simulate(cfg, [down[1], down[2], down[3], { ...down[0], at: 20 }], { until: 300 }).print({ alerts: false });
console.log("[silence: node-2 rejali ish]");
ops.alertmanager.simulate(cfg, down, { until: 300, silences: [{ matchers: ['node="node-2"'], start: 0, end: 3600 }] }).print({ alerts: false });
```

```text
[NodeDown avval keldi]
00:00:10  team/webhook  [FIRING:1] {alertname="NodeDown", node="node-1"}
00:00:17  team/webhook  [FIRING:1] {alertname="PodNotReady", node="node-2"}
[PodNotReady avval, NodeDown 20 s da]
00:00:15  team/webhook  [FIRING:2] {alertname="PodNotReady", node="node-1"}
00:00:17  team/webhook  [FIRING:1] {alertname="PodNotReady", node="node-2"}
00:00:30  team/webhook  [FIRING:1] {alertname="NodeDown", node="node-1"}
[silence: node-2 rejali ish]
00:00:10  team/webhook  [FIRING:1] {alertname="NodeDown", node="node-1"}
```

Birinchi holat: `NodeDown` xabari va node-2 ning alohida `PodNotReady`si ketdi, node-1 dagi ikkita `PodNotReady` jim. Ikkinchi holat: manba 20-soniyada kelgani uchun node-1 dagi ikkita `PodNotReady` 15-soniyada o'z xabari bilan ketib bo'lgan, `NodeDown` xabari esa keyin, 30-soniyada. Aynan shu sababdan navbatchi ba'zan "inhibit ishlamadi" deb o'ylaydi. Uchinchi holat: node-2 uchun silence node-2 alert'ini yo'qotdi, `NodeDown` va node-1 dagi inhibit holati o'zgarmadi (u bo'yicha faqat `NodeDown` xabari ketdi).

### Real Alertmanager 0.30.0 va amtool

Quyidagi `alertmanager.yml` shu darsning route daraxtini aks ettiradi. U `/tmp/l108/am/` katalogiga saqlanadi.

```yaml
route:
  receiver: team-slack
  group_by: [alertname, cluster]
  group_wait: 30s
  group_interval: 5m
  repeat_interval: 4h
  routes:
    - matchers: [severity="page"]
      receiver: oncall-pager
    - matchers: [team="data"]
      receiver: data-slack
receivers:
  - name: team-slack
    webhook_configs: [{ url: "http://127.0.0.1:9/slack" }]
  - name: oncall-pager
    webhook_configs: [{ url: "http://127.0.0.1:9/pager" }]
  - name: data-slack
    webhook_configs: [{ url: "http://127.0.0.1:9/data" }]
inhibit_rules:
  - source_matchers: [alertname="NodeDown"]
    target_matchers: [severity="page"]
    equal: [node]
```

Receiver URL'lari ataylab yetib bo'lmaydigan (`127.0.0.1:9`): maqsad xabar yuborish emas, grouping va inhibit holatini ko'rish. Avval konfiguratsiyani va route daraxtini `amtool` bilan tekshiramiz.

```bash
AMTOOL="docker run --rm -v /tmp/l108/am:/etc/am --entrypoint amtool mirror.gcr.io/prom/alertmanager:v0.30.0"
$AMTOOL check-config /etc/am/alertmanager.yml
$AMTOOL config routes show --config.file=/etc/am/alertmanager.yml
$AMTOOL config routes test --config.file=/etc/am/alertmanager.yml severity=page alertname=HighErrorRate
$AMTOOL config routes test --config.file=/etc/am/alertmanager.yml team=data severity=ticket
$AMTOOL config routes test --config.file=/etc/am/alertmanager.yml severity=ticket
```

```text
Checking '/etc/am/alertmanager.yml'  SUCCESS
Found:
 - global config
 - route
 - 1 inhibit rules
 - 3 receivers
 - 0 templates

Routing tree:
.
└── default-route  receiver: team-slack
    ├── {severity="page"}  receiver: oncall-pager
    └── {team="data"}  receiver: data-slack

oncall-pager
data-slack
team-slack
```

`check-config` sintaksisni va receiver'larni tekshiradi, lekin route mantig'ini emas. `routes show` daraxtni chop etadi, `routes test` esa label to'plami qaysi receiver'ga tushishini ko'rsatadi: `severity=page` pager'ga, `team=data` data kanaliga, qolgani ildiz receiver'ga. Bu tekshiruvlarni CI'da konfiguratsiya o'zgarganda ishga tushiring. Endi daemon'ni ishga tushirib, API orqali alert yuboramiz.

```bash
docker run -d --name l108-am -p 127.0.0.1:19093:9093 -v /tmp/l108/am:/etc/alertmanager \
  mirror.gcr.io/prom/alertmanager:v0.30.0 --config.file=/etc/alertmanager/alertmanager.yml --cluster.listen-address= > /dev/null
sleep 3
AM=http://127.0.0.1:19093
curl -s -XPOST $AM/api/v2/alerts -H 'Content-Type: application/json' -d '[
  {"labels":{"alertname":"HighErrorRate","cluster":"prod","severity":"page","instance":"api-1","node":"node-1"}},
  {"labels":{"alertname":"HighErrorRate","cluster":"prod","severity":"page","instance":"api-2","node":"node-1"}},
  {"labels":{"alertname":"HighErrorRate","cluster":"prod","severity":"page","instance":"api-3","node":"node-2"}},
  {"labels":{"alertname":"QueueBacklog","cluster":"prod","severity":"ticket","instance":"worker-1"}}]'
sleep 1
echo "# guruhlar"
curl -s $AM/api/v2/alerts/groups | jq -r '.[] | "\(.receiver.name)  \(.labels | to_entries | map("\(.key)=\(.value)") | join(","))  alert=\(.alerts | length)"' | sort
echo "# NodeDown node-1 keldi"
curl -s -XPOST $AM/api/v2/alerts -H 'Content-Type: application/json' -d '[{"labels":{"alertname":"NodeDown","cluster":"prod","severity":"page","node":"node-1"}}]'
sleep 1
curl -s $AM/api/v2/alerts | jq -r '.[] | "\(.labels.alertname)  \(.labels.instance // "-")  \(.status.state)  inhibitedBy=\(.status.inhibitedBy | length)"' | sort
echo "# silence QueueBacklog"
docker exec l108-am amtool --alertmanager.url=http://localhost:9093 silence add 'alertname="QueueBacklog"' --comment="rejali ishlar" --duration=2h --author=oncall > /dev/null
curl -s $AM/api/v2/alerts | jq -r '.[] | select(.labels.alertname=="QueueBacklog") | "\(.labels.alertname)  \(.status.state)  silencedBy=\(.status.silencedBy | length)"'
docker rm -f l108-am > /dev/null
```

```text
# guruhlar
oncall-pager  alertname=HighErrorRate,cluster=prod  alert=3
team-slack  alertname=QueueBacklog,cluster=prod  alert=1
# NodeDown node-1 keldi
HighErrorRate  api-1  suppressed  inhibitedBy=1
HighErrorRate  api-2  suppressed  inhibitedBy=1
HighErrorRate  api-3  active  inhibitedBy=0
NodeDown  -  active  inhibitedBy=0
QueueBacklog  worker-1  active  inhibitedBy=0
# silence QueueBacklog
QueueBacklog  suppressed  silencedBy=1
```

Birinchi qism: to'rtta alert ikkita guruhga tushdi. Uchta `HighErrorRate` (severity page) bitta `oncall-pager` guruhida, `QueueBacklog` ticket sifatida ildiz receiver'ga. Instance label'i guruhni bo'lmadi, chunki `group_by` da yo'q. `NodeDown` kelgach node-1 dagi ikkita `HighErrorRate` `suppressed` holatiga o'tdi (`inhibitedBy=1`), node-2 dagisi `active` qoldi, `NodeDown` o'zi ham `active`: manba o'zini bostirmaydi. Oxirida silence `QueueBacklog` ni `suppressed` qildi (`silencedBy=1`). Qiymatlar Alertmanager API'dan, bu real xatti-harakat.

### Mashq: guruh kaliti, xabarlar soni va inhibit

Alertmanager mantiqining uch asosiy qismini o'zingiz yozing. Starter kalitni JSON sifatida beradi, har alert'ni alohida guruh deb sanaydi va inhibit'ni hisoblamaydi.

```ops run
type Labels = Record<string, string>;
type Rule = { source: Labels; target: Labels; equal: string[] }; // source/target: label -> aniq qiymat

// Guruh kaliti: group_by label'lari bo'yicha {k="v", ...}, kalitlar alifbo tartibida.
// groupBy = ["..."] bo'lsa hamma label'lar ishlatiladi.
function groupKey(labels: Labels, groupBy: string[]): string {
  // TODO
  return JSON.stringify(labels);
}

// Hamma alert'lar group_wait ichida kelsa, nechta xabar ketadi (har guruhga bitta).
function countNotifications(alerts: Labels[], groupBy: string[]): number {
  // TODO
  return alerts.length;
}

// target alert inhibit qilinganmi: target matcher'lariga mos VA source matcher'lariga mos
// boshqa alert bor VA equal label'lari ikkalasida bir xil (yo'q label = bo'sh satr).
function isInhibited(target: Labels, active: Labels[], rule: Rule): boolean {
  // TODO
  return false;
}

const alerts: Labels[] = [
  { alertname: "PodNotReady", node: "node-1", pod: "api-1" },
  { alertname: "PodNotReady", node: "node-1", pod: "api-2" },
  { alertname: "PodNotReady", node: "node-2", pod: "api-3" },
];
console.log(groupKey(alerts[0], ["alertname", "node"]));
console.log("xabarlar:", countNotifications(alerts, ["alertname", "node"]));
const rule: Rule = { source: { alertname: "NodeDown" }, target: { alertname: "PodNotReady" }, equal: ["node"] };
console.log("inhibit:", isInhibited(alerts[0], [{ alertname: "NodeDown", node: "node-1" }], rule));
```

```ops test
const mk = (alertname: string, node: string, pod: string, cluster = "prod"): Labels => ({ alertname, node, pod, cluster });
const data: Labels[] = [mk("PodNotReady", "n1", "a"), mk("PodNotReady", "n1", "b"), mk("PodNotReady", "n2", "c"), mk("HighLatency", "n1", "a"), mk("HighLatency", "n2", "c", "stage")];
const amCount = (groupBy: string) => ops.alertmanager.simulate(ops.alertmanager.load(`
route: { receiver: r, group_by: ${groupBy} }
receivers: [{ name: r }]`), data.map((labels, i) => ({ at: i, labels })), { until: 120 }).notifications.length;
check("kalit label'lar alifbo tartibida", () => groupKey({ node: "n1", alertname: "X", pod: "p" }, ["node", "alertname"]) === '{alertname="X", node="n1"}');
check("group_by ['...'] hamma label'ni oladi", () => groupKey({ b: "2", a: "1" }, ["..."]) === '{a="1", b="2"}');
check("yo'q label kalitga kirmaydi", () => groupKey({ a: "1" }, ["a", "zone"]) === '{a="1"}');
check("[alertname] bo'yicha 2 xabar (ops.alertmanager bilan bir xil)", () => countNotifications(data, ["alertname"]) === 2 && amCount("[alertname]") === 2);
check("[alertname, cluster] va ['...'] ham modelga mos", () => countNotifications(data, ["alertname", "cluster"]) === amCount("[alertname, cluster]") && countNotifications(data, ["..."]) === amCount("['...']"));
const podRule: Rule = { source: { alertname: "NodeDown" }, target: { alertname: "PodNotReady" }, equal: ["node"] };
const nd = { alertname: "NodeDown", node: "n1" };
check("bir xil node: inhibit", () => isInhibited(data[0], [nd, data[0]], podRule) === true);
check("boshqa node yoki boshqa alertname: inhibit emas", () => isInhibited(data[2], [nd], podRule) === false && isInhibited(data[3], [nd], podRule) === false);
```

## Qachon qo'llamaslik kerak

- **Hamma alert'ni page qilmang.** Page faqat odam darhol harakat qilishi kerak bo'lgan holat uchun. Qolganini ticket, dashboard yoki kunlik hisobotga yo'naltiring. Ticket route'ini faqat ish vaqtida faol qiling (`active_time_intervals`).
- **Inhibit murakkab zanjir qurmang.** Besh darajali inhibit qoidalari tekshirib bo'lmaydigan bo'lib qoladi va kelish tartibi tufayli ishonchsiz. Bitta-ikkita aniq sabab-oqibat juftligi (NodeDown va PodNotReady) yetarli.
- **Silence'ni doimiy yechim qilmang.** Har safar shovqinli alert uchun cheksiz silence qo'yish alert'ni o'chirishdan farq qilmaydi. Silence tez-tez qo'yilsa, qoidani tuzating yoki olib tashlang.
- **`group_wait` ni nolga tushirmang.** Xabarlar soni ko'payadi, birinchi xabarda kam alert bo'ladi. Navbatchi bo'ron boshida to'liq ma'lumot ola olmaydi.
- **`repeat_interval` ni juda qisqa qilmang.** Hal bo'lmagan alert har soatda eslatilsa, odam uni "fon" deb qabul qiladi. Ko'proq e'tibor kerak bo'lsa, eskalatsiya (109-dars) kerak, tez-tez takrorlash emas.
- **Alertmanager'ni yagona yetkazish yo'li qilmang.** Metamonitoring kerak: Prometheus yoki Alertmanager o'zi ishlamay qolsa, tashqi blackbox tekshiruv (yoki "Watchdog" alert'i) buni ushlashi kerak.

## Production'da

- Page alert'larini SLO burn rate'ga bog'lang (107-dars). Sabab alert'lari (CPU, disk, pod restart) ticket yoki dashboard'da qolsin.
- Har page'ni tahlil qiling: harakat kerak bo'ldimi, runbook yetarlimi, alert qaytarilmadimi. Haftada bir marta eng ko'p yongan alert'larni ko'rib chiqing. SRE kitobi sog'lom nisbat sifatida alert va incident soni yaqin bo'lishini tilga oladi (har alert bitta haqiqiy muammo).
- `group_by` ni alertname va muhit (cluster, namespace) bo'yicha boshlang, pod va instance'ni guruhdan chiqaring. Xabar matnida (annotations) pod ro'yxati ko'rinsin.
- Alertmanager konfiguratsiyasini CI'da `amtool check-config` va `amtool config routes test` bilan tekshiring. Muhim label to'plamlari uchun kutilgan receiver'ni test qiling.
- Prometheus'ga hamma Alertmanager nusxasini bering va nusxalarni `--cluster-*` bilan ulang. Kamida ikkita nusxa, har biri alohida node'da.
- Alertmanager va Prometheus'ni kuzating: `up` va xabar yuborish xatolari (`alertmanager_notifications_failed_total`), qoidalar baholash vaqti. Tashqaridan har kuni "Watchdog" (doim yonuvchi) alert'ining yetib kelishini tekshiring.
- Silence'larga comment, author va qisqa muddat qo'ying; muddati tugagan silence'lar ro'yxatini muntazam ko'ring.
- Alert annotation'iga runbook havolasi va dashboard havolasini qo'shing: navbatchi uyg'ongan zahoti nima qilishni bilishi kerak (109-dars).

## Xulosa

- Prometheus qoidani hisoblaydi (inactive, pending, firing; `for` blip'larni, `keep_firing_for` flapping'ni yengillashtiradi), Alertmanager yetkazadi: deduplicate, guruhlash, route, inhibit, silence.
- Route default'lari manba kodidan: `group_wait` 30s, `group_interval` 5m, `repeat_interval` 4h. `group_by` xabarlar sonini belgilaydi: `['...']` grouping'ni o'chiradi, `[alertname, cluster]` odatda yaxshi boshlanish.
- Inhibit faqat manba alert Alertmanager'da bo'lganda ishlaydi; kelish tartibi natijaga ta'sir qiladi. Silence vaqtga bog'liq, rejali ishlar uchun.
- Alert fatigue ko'p, takrorlanuvchi, harakatsiz alert'lardan: simptomga alert qiling, har page'da bajariladigan ish bo'lsin.
- Konfiguratsiyani `amtool check-config` va `routes test` bilan CI'da tekshiring; Prometheus'ni hamma Alertmanager nusxasiga ulang.
