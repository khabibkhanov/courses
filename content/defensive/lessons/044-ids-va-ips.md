---
n: 44
slug: ids-va-ips
title: "IDS va IPS: Suricata qoidalari, joylashtirish va cheklovlar"
summary: "IDS va IPS farqi, sensorni qayerga qo'yish va inline rejimining xavfi. Suricata qoidasining tuzilishi: action, yo'nalish, flow, content, sticky buffer, threshold, sid va rev. Laboratoriyada bo'lingan matn uchun oqim yig'ish, IPS tashlab yuborishi va chegaralash turlari sinab ko'riladi."
duration: 60
sources:
  - id: nist-800-94
    note: "Aniqlash usullari (signature, anomaly, stateful protocol analysis), passiv va inline sensor, tuning va FP/FN"
  - id: suricata-rules
    note: "Qoida kalit so'zlari: flow, content, within, threshold, sid, rev, action turlari"
  - id: suricata-docs
    note: "Action-order: standart tartib pass, drop, reject, alert; IPS rejimi"
quiz:
  - q: "`content:\"MAXFIY-BELGI\";` qoidasi paket darajasida tekshirilsa, matn ikki segmentga bo'linganda nima bo'ladi?"
    options:
      - "Baribir topadi: paket tekshiruvi segmentlarni o'zi ulab o'qiydi"
      - "Ikki alohida alert beradi: har segmentda matnning qismi bor"
      - "Butun matn hech bir segmentda yo'q, shuning uchun moslik topilmaydi"
      - "Qoida ikkinchi segment kelganda qayta yuklanib, sintaksis xatosi beradi"
    answer: 2
    explain: "Paket chegarasi ilova matni chegarasi emas. Sensor TCP oqimini yig'ib tekshirishi kerak, aks holda bo'lingan matn o'tib ketadi."
  - q: "IPS rejimida `drop` qoidasi mosligi oqimdagi ikkinchi segmentda tugaydi. Birinchi segment haqida nima deyish mumkin?"
    options:
      - "U o'tib bo'lgan bo'lishi mumkin: bloklash faqat moslikdan boshlanadi"
      - "IPS uni moslikdan keyin qabul qiluvchi buferidan qaytarib oladi"
      - "IPS butun faylni yig'ib tekshirmaguncha bir bayt ham o'tkazmaydi"
      - "U ham tashlanadi: `drop` qarori butun oqimga orqaga qo'llanadi"
    answer: 0
    explain: "Sensor moslikni ko'rguncha oldingi baytlar o'tib ketishi mumkin. Shuning uchun IPS'ni ma'lumot sizib chiqishidan to'liq himoya deb bo'lmaydi. Real mahsulotlarda bufer va stream sozlamalari bu xulqni o'zgartiradi."
  - q: "Yangi qoidani to'g'ridan-to'g'ri `drop` bilan yoqish nega xavfli?"
    options:
      - "`drop` alert yozmaydi, shuning uchun nima to'silgani hech qayerda ko'rinmaydi"
      - "`drop` paketni to'liq nusxalab ushlab turadi va `alert` dan ancha sekin"
      - "Mijoz darhol aniq rad xabarini oladi va SOC'ga shikoyatlar ko'payib ketadi"
      - "Yolg'on moslik qonuniy ulanishni uzadi: avval alert rejimida o'lchang"
    answer: 3
    explain: "`drop` paketni jimgina tashlaydi, mijozda esa vaqt tugashi (timeout) ko'rinadi. Avval passiv yoki alert rejimida haqiqiy trafikda FP o'lchanadi."
  - q: "`threshold: type limit, track by_src, count 1, seconds 300` nima qiladi?"
    options:
      - "Manbadan 300 soniyada kamida 2 voqea bo'lsa alert yozadi"
      - "Har manbaga 300 soniyada ko'pi bilan 1 alert yozadi"
      - "Birinchi alertdan keyin manbani 300 soniyaga bloklaydi"
      - "300 soniyadan keyin qoidani o'chirib, hisobni to'xtatadi"
    answer: 1
    explain: "`limit` alert sonini cheklaydi. Trafik o'zgarmaydi: bloklash `drop` yoki boshqa qurilma ishi. `threshold` turi esa aksincha, chegaraga yetgandagina alert beradi."
  - q: "SPAN portdagi passiv IDS shifrlangan HTTPS ichidagi aniq matnni qidirayotgan qoidani ishga tushirmadi. Sababi?"
    options:
      - "Qoidada 80 porti yozilgan, 443 qo'shilsa, mos kelar edi"
      - "Passiv sensor SPAN portdan faqat sarlavhalarni oladi, payload'ni emas"
      - "Sensor TLS ichidagi payload'ni ko'rmaydi: shifr ochilmagan"
      - "`tls.sni` buferi qo'shilmagan, u bo'lsa shifrlangan tana ham ochilardi"
    answer: 2
    explain: "Shifrlangan trafikda metadata (SNI, sertifikat, hajm, vaqt) qoladi. Tarkibni ko'rish uchun TLS termination nuqtasida yoki host'da qarash kerak."
  - q: "Qoida mazmuni o'zgartirildi, `sid` bir xil. Yana nima qilish kerak?"
    options:
      - "`rev` ni oshirib, yangi versiyani eskisidan ajratish"
      - "Yangi `sid` olib, eski qoidani yoqilgancha qoldirish"
      - "Hech narsa: `sid` mazmunni to'liq aniqlaydi"
      - "`msg` ga sana qo'shib, `rev` ni qoldirish"
    answer: 0
    explain: "`sid` qoidani, `rev` uning versiyasini bildiradi. Tergovda eski alert qaysi mantiqdan chiqqanini bilish uchun kerak."
task:
  title: "Ikki IDS qoidasi: telnet urinishi va ochiq HTTP login"
  prompt: |
    `qoidalar()` ikkita Suricata qoidasi satrini qaytarsin (bu darsdagi kichik qism qo'llanadi):

    1. `sid:1000001` - ichki (`$HOME_NET`) hostdan 23-portga `SYN` urinishlari: bir manbadan 60 soniyada 5 ta bo'lsa **bitta** alert (`threshold: type both`);
    2. `sid:1000002` - ochiq HTTP orqali login: `POST` so'rovi, URI `/login` bilan boshlanadi (registrga bog'liq emas), ulanish o'rnatilgan, mijozdan serverga.

    Starter faqat bitta juda keng qoida beradi.
  lang: ts
  starter: |
    function qoidalar(): string[] {
      // TODO: ikki aniq qoida yozing
      return ['alert tcp any any -> any any (msg:"hamma narsa"; sid:1;)'];
    }

    console.log(soc.net.suricata.run(qoidalar(), soc.net.sample()).alerts.length);
  solution: |
    function qoidalar(): string[] {
      return [
        'alert tcp $HOME_NET any -> any 23 (msg:"ichki hostdan telnet urinishlari"; flags:S; flow:stateless; threshold: type both, track by_src, count 5, seconds 60; sid:1000001; rev:1;)',
        'alert http any any -> any any (msg:"ochiq HTTP orqali login"; flow:established,to_server; http.method; content:"POST"; http.uri; content:"/login"; startswith; nocase; sid:1000002; rev:1;)',
      ];
    }

    console.log(soc.net.suricata.run(qoidalar(), soc.net.sample()).alerts.length);
  solutionNotes: |
    - `flags:S` faqat boshlanish urinishini sanaydi; `flow:stateless` javobsiz yoki rad etilgan ulanishda ham ishlaydi.
    - `type both`: chegaraga yetganda bir oynada bitta alert. `threshold` turi har 5-tasida, `limit` esa birinchi 5 tasida yozardi.
    - HTTP qoidasi `http.uri` va `http.method` sticky buffer'laridan foydalanadi, shuning uchun User-Agent yoki tanadagi "login" so'zi mos kelmaydi.
    - HTTPS'dagi login bu qoidaga umuman ko'rinmaydi va ko'rinmasligi kerak: muammo aynan ochiq HTTP.
  checklist:
    - "telnet urinishlari to'plami bitta alert beradi"
    - "4 ta urinish alert bermaydi"
    - "boshqa portlardagi urinishlar sanalmaydi"
    - "GET yoki boshqa URI mos kelmaydi"
    - "tashqaridan kelgan telnet $HOME_NET qoidasiga tushmaydi"
---

## Muammo

Kechasi IDS navbatida 4000 ta bir xil alert: "ichki hostdan tashqi portga ulanish". Tahlilchi ularni ko'z bilan o'tkaza olmaydi. Ertalab rahbar talab qiladi: "IPS yoqinglar, o'zi to'xtatsin". Bir hafta o'tib mijozlar API'sidagi qonuniy so'rov drop bo'lib, dispetcherlar GPS'ni ko'rolmay qoladi va hech kim sababini topolmaydi: xato tarmoq nosozligiga o'xshaydi.

IDS va IPS'ni bilmasdan sozlash ikki xato beradi: shovqin ichida yo'qolgan haqiqiy signal va bitta noto'g'ri qoida tufayli to'xtagan ish. Bu dars qoidani to'g'ri yozish va uni qayerga qo'yish haqida.

## Asosiy g'oya

### IDS va IPS

**IDS** (intrusion detection system) trafikning nusxasini ko'radi va alert beradi. **IPS** (intrusion prevention system) trafik yo'lida turib, uni to'xtata oladi. NIST SP 800-94 passiv sensor va inline sensorni shu tarzda ajratadi: passiv sensor switch'ning SPAN porti yoki network tap orqali nusxa oladi, inline sensor esa trafik o'tadigan chegaraga qo'yiladi.

| | Passiv (IDS) | Inline (IPS) |
|---|---|---|
| Trafikka ta'sir | yo'q | bor |
| Sensor yiqilsa | ko'rish yo'qoladi | trafik to'xtashi yoki tekshirilmay o'tishi (fail-closed yoki fail-open) |
| FP narxi | tahlilchi vaqti | uzilgan ish |
| Bloklash | tashqi qurilma orqali, kech | darhol, lekin moslikdan keyingi qismdan |

Fail-open va fail-closed tanlovi qurilmadan emas, biznesdan kelib chiqadi: qaysi biri yomonroq, tekshirilmagan trafikmi yoki to'xtagan xizmatmi?

### Aniqlash usullari

800-94 uch yondashuvni ajratadi: **signature** (ma'lum naqsh bilan solishtirish), **anomaly** (odatdagidan sezilarli chetlanish) va **stateful protocol analysis** (protokolning har holatida kutilgan xatti-harakatdan chetlanish). Har uchala usulda false positive va false negative bor. Hujjat shuni ham aytadi: ko'p tashkilot false negative'ni kamaytirib, false positive'ni ko'paytirishga sozlaydi, va bu qo'shimcha tahlil resursi talab qiladi.

### Suricata qoidasi

Qoida: `action proto manba port yo'nalish maqsad port (opsiyalar;)`. Masalan:

```text
alert http $HOME_NET any -> $EXTERNAL_NET any (msg:"o'quv: tarif fayli"; flow:established,to_server; http.uri; content:"/tarif"; nocase; sid:1000001; rev:1;)
```

- **action**: `alert` (yozadi), `drop` (IPS'da tashlaydi), `reject` (rad javobi bilan), `pass` (tekshiruvni to'xtatadi). Standart ustunlik tartibi: pass, drop, reject, alert.
- **flow**: `established`, `to_server`, `to_client`, `stateless`.
- **content**: qidiriladigan baytlar. `nocase`, `startswith`, `offset`, `depth`, `distance`, `within` uning joyini aniqlaydi.
- **sticky buffer**: `http.uri`, `http.method`, `dns.query`, `tls.sni` kabi kalit so'zdan keyingi `content` shu maydonda qidiriladi.
- **sid** va **rev**: qoida raqami va versiyasi.
- **threshold**: alert tezligini boshqarish.

## Chuqurroq: aniqlik va ko'r nuqta

### Paket emas, oqim

TCP ilova matnini ixtiyoriy joyda bo'ladi. Sensor segmentlarni yig'ib, keyin qidirishi kerak (stream reassembly), aks holda bo'lingan naqsh o'tib ketadi. Yig'ish esa xotira va vaqt chegarasiga ega: haddan tashqari katta yoki juda sekin oqimda sensor tekshirishni to'xtatishi mumkin. Sensorning "drop" va "stream" statistikasi shuning uchun aniqlash sifati ko'rsatkichi.

### Qaysi joyni qidirish

`content:"login"` butun payload'da qidirilsa, User-Agent, cookie yoki sahifa matni ham mos keladi. Sticky buffer qidirishni bitta maydonga toraytiradi: shovqin kamayadi va tezlik oshadi. Naqsh qisqa va umumiy bo'lsa, qo'shimcha shart (yo'nalish, port, URI boshlanishi) qo'shing.

### Joyni aniqlash: offset, depth, distance, within

`content` ning o'zi "shu baytlar qayerdadir bor" deydi. `offset` qidirish qaysi baytdan boshlanishini, `depth` qancha bayt ichida bo'lishini belgilaydi. Ikkinchi `content` uchun `distance` oldingi moslikdan keyingi oraliqni, `within` esa shu oraliq ichidagi masofani beradi. Masalan "so'rov satri `POST` bilan boshlanadi va 20 bayt ichida `/login` keladi" sharti shu to'rt so'z bilan yoziladi, lekin sticky buffer bor joyda u odatda soddaroq va ishonchliroq. `pcre` regex'i kuchliroq, lekin qimmatroq: avval oddiy `content` bilan nomzodni toraytiring, keyin regex qo'ying. Regex uchun uzun va sekin kirishlar ham xavfli (23-darsdagi ReDoS).

Real dvigatel tezlik uchun qoidadagi bitta `content` ni tezkor filtr (`fast_pattern`) sifatida tanlaydi: aniq va uzun naqsh bor qoida arzonroq ishlaydi.

### Threshold turlari

| Tur | Xulqi |
|---|---|
| `threshold` | har C-nchi moslikda alert (belgilangan oyna ichida) |
| `limit` | oyna ichida ko'pi bilan C ta alert |
| `both` | oyna ichida C ga yetganda bitta alert |

`track` hisobni kim bo'yicha yuritishni aytadi: `by_src`, `by_dst`, `by_rule`, `by_both`. Threshold alertni jimitadi, trafikni emas. Uni noto'g'ri qo'yish bitta manbaning keyingi hujumini yashirishi mumkin, shuning uchun jimitilgan alert sonini kuzatib boring.

### Ko'r nuqtalar

- **Shifrlash.** TLS ichidagi payload qoidaga ko'rinmaydi. SNI va sertifikat qoladi (47-dars); tarkib kerak bo'lsa, TLS termination nuqtasi yoki host'da aniqlang.
- **Joylashuv.** Sensor faqat o'zidan o'tgan trafikni ko'radi. Stansiyalar orasidagi (east-west) trafik chegaradan o'tmaydi (42-dars).
- **Unumdorlik.** Yuk ostida tashlangan paket tekshirilmagan paketdir.
- **Qoida yoshi.** Signature ma'lum narsani topadi; yangi usul uchun xatti-harakat qoidalari (beaconing, 48-dars) kerak.

### Sensorni qayerga qo'yish

Avtopark uchun savol "qaysi trafikni ko'rmasam, eng katta zarar ko'raman" dan boshlanadi:

| Joy | Ko'radi | Ko'rmaydi |
|---|---|---|
| Internet chegarasi | kirish urinishlari, tashqi boshqaruv kanali, chiqayotgan hajm | ofis va serverlar orasidagi harakat |
| Ofis va server segmentlari orasi | admin portlari, baza ulanishlari | bir segment ichidagi trafik |
| DMZ oldida | `api` va sayt so'rovlari (shifr ochilgan joyda to'liq) | TLS ichidagi tarkib, agar termination keyinroqda bo'lsa |
| Bulut (trafik nusxasi yoki flow loglari) | instanslar orasidagi yo'l | flow logida ilova ma'lumoti bo'lmaydi |

Sensor nusxa oladigan SPAN port yuk ostida paket tashlashi mumkin, tap esa barcha trafik nusxasini beradi, lekin o'rnatish uchun uzilish talab qiladi (800-94). NAT'dan tashqaridagi sensor ichki manzilni ko'rmaydi: alertdagi manba faqat NAT jurnali bilan aniqlanadi (43-dars). Sensorni bir marta qo'yib unutish ham xavfli: tarmoq o'zgarsa, yangi segment sensor yonidan o'tib ketadi.

### Alertni o'qish

IDS alerti hukm emas, ko'rsatma. Uni ko'rgan tahlilchi tartib bilan tekshiradi:

1. **Qoida nima deydi?** `msg` emas, qoida matnini oching: qaysi maydon, qaysi yo'nalish, qanday shart.
2. **Kim va kimga?** Manba aktivning roli va egasi, maqsad ichki yoki tashqi.
3. **Natija nima?** Javob kodi, ulanish holati, hajm. So'rov rad etilgan bo'lsa, urinish bor, muvaffaqiyat yo'q.
4. **Yana nima bo'lgan?** Shu vaqtda shu hostdan DNS, proxy va process yozuvlari.
5. **Qaror.** TP, FP yoki benign TP (haqiqatan sodir bo'lgan, lekin ruxsat etilgan ish). Sababini yozing.

Benign TP keng tarqalgan: zaiflik skaneri, zaxira xizmati, monitoring zondlari qoidani to'g'ri ishlatadi. Ularni manba bo'yicha istisnoga qo'shganda istisno manzil, port va vaqt bo'yicha tor bo'lsin (36-dars), aks holda o'sha manba buzilganda u ham ko'rinmaydi.

### Qoidani ishlab chiqarishga kiritish

Yangi qoida uchun kichik yo'l: maqsadini bir jumla bilan yozing; namuna trafik bilan "topishi shart" va "topmasligi shart" holatlarini sinang (pastdagi mashq aynan shu); passiv yoki alert rejimida bir necha kun o'lchang; faqat shundan keyin, zarur bo'lsa, `drop` ga o'tkazing va qaytarish rejasini yozing. Qoida to'plami yangilanganda ham shu sinovlar qayta ishlasin (35-dars).

## Misol: qoidalarni capture ustida sinash

> **Ta'lim maqsadida.** IDS qoidalari bu yerda zararsiz sintetik trafikda sinaladi. Real sensor xodim va mijoz trafigini o'qiydi: uni faqat tizim egasi bergan vakolat va e'lon qilingan maqsad doirasida yoqing (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

Laboratoriyaning `soc.net.suricata` i Suricata'ning kichik **modeli**: faqat darsdagi kalit so'zlarni biladi, noma'lum so'zga xato beradi va bir naqsh uchun har oqim yo'nalishida ko'pi bilan bir marta alert yozadi. Haqiqiy dvigatelda natija sozlamalarga bog'liq.

```soc run
const N = soc.net;
const qoidalar = [
  'alert http $HOME_NET any -> $EXTERNAL_NET any (msg:"tarif fayli so\'raldi"; flow:established,to_server; http.uri; content:"/TARIF"; nocase; sid:1000001; rev:1;)',
  'alert dns $HOME_NET any -> any 53 (msg:"example.org so\'rovi"; dns.query; content:"example.org"; sid:1000002;)',
  'alert tls any any -> any 443 (msg:"api SNI"; tls.sni; content:"api.avtopark.test"; sid:1000003;)',
  'alert tcp $HOME_NET any -> any [23,3389] (msg:"telnet yoki RDP urinishi"; flags:S; flow:stateless; sid:1000004;)',
];
const r = N.suricata.run(qoidalar, N.sample());
soc.table(r.alerts, ["sid", "msg", "src", "dst", "dport"]);
```

```text
 sid     | msg                      | src          | dst          | dport
---------+--------------------------+--------------+--------------+-------
 1000001 | tarif fayli so'raldi     | 10.20.10.101 | 203.0.113.80 | 80
 1000003 | api SNI                  | 10.20.10.101 | 203.0.113.90 | 443
 1000002 | example.org so'rovi      | 10.20.10.101 | 10.20.10.10  | 53
 1000004 | telnet yoki RDP urinishi | 10.20.10.101 | 10.20.20.11  | 23
 1000004 | telnet yoki RDP urinishi | 10.20.10.101 | 10.20.20.12  | 3389
```

Besh alert, to'rt xil qoida: HTTP URI, TLS SNI, DNS so'rovi va rad etilgan yoki javobsiz ulanish urinishlari. `uid` maydoni (jadvalda ko'rsatilmadi) ayni suhbatni Zeek uslubidagi loglardan topishga yordam beradi (45-dars).

### Oqim yig'ish va IPS

Endi belgi matni ikki segmentga bo'linadi (`mss: 4`):

```soc run
const N = soc.net;
const T = soc.time.parse("2026-03-03T06:00:00Z");
const bolak = N.packet.conversation({ t: T, src: "10.20.10.101", dst: "203.0.113.80", sport: 3, dport: 9000, mss: 4, messages: [{ from: "c", data: "xxMAXFIY-BELGIyy" }] });
const qoida = (action: string) => `${action} tcp any any -> any any (msg:"maxfiy belgi"; content:"MAXFIY-BELGI"; sid:1;)`;
for (const stream of [true, false]) console.log(`oqim yig'ish ${stream}: ${N.suricata.run([qoida("alert")], bolak, { stream }).alerts.length} alert`);
for (const mode of ["ids", "ips"] as const) {
  const r = N.suricata.run([qoida("drop")], bolak, { mode });
  const otgan = soc.ascii(N.streams(r.forwarded)[0].c2s.data);
  console.log(`${mode}: ${r.alerts.length} alert, ${r.dropped} paket tashlandi, o'tgan matn "${otgan}"`);
}
```

```text
oqim yig'ish true: 1 alert
oqim yig'ish false: 0 alert
ids: 1 alert, 0 paket tashlandi, o'tgan matn "xxMAXFIY-BELGIyy"
ips: 1 alert, 5 paket tashlandi, o'tgan matn "xxMAXFIY-BEL"
```

Oqim yig'ilmasa, qoida hech narsa topmaydi. IDS rejimida `drop` faqat alert beradi, matn to'liq o'tadi. IPS rejimida ulanish tashlanadi, lekin belgining katta qismi (`MAXFIY-BEL`) allaqachon o'tib ketgan: moslik faqat oxirgi bayt kelganda yakunlanadi va o'sha segmentdan boshlab tashlanadi. Bu model xulqi, lekin saboq umumiy: IPS "hech narsa chiqmaydi" degan kafolat emas. Maxfiy ma'lumotni chiqishdan saqlash uchun manbada kirish nazorati va DLP ham kerak (49-dars).

### Threshold bilan shovqinni boshqarish

12 ta rad etilgan urinishli to'plamda uch turni solishtiramiz:

```soc run
const N = soc.net;
const T = soc.time.parse("2026-03-03T06:00:00Z");
const urinishlar = Array.from({ length: 12 }, (_, i) =>
  N.packet.conversation({ t: T + i, src: "10.20.10.101", dst: "10.20.20.11", sport: 41000 + i, dport: 23, answer: "reject" })).flat();
const asos = 'alert tcp $HOME_NET any -> any 23 (msg:"telnet"; flags:S; flow:stateless;';
console.log("thresholdsiz:", N.suricata.run([`${asos} sid:1;)`], urinishlar).alerts.length);
for (const turi of ["threshold", "limit", "both"]) {
  const r = N.suricata.run([`${asos} threshold: type ${turi}, track by_src, count 5, seconds 60; sid:2;)`], urinishlar);
  console.log(`${turi}: ${r.alerts.length} alert, birinchisi +${Math.round(r.alerts[0].t - T)}s`);
}
```

```text
thresholdsiz: 12
threshold: 2 alert, birinchisi +4s
limit: 5 alert, birinchisi +0s
both: 1 alert, birinchisi +4s
```

12 ta moslik `threshold` da 2 ta, `limit` da 5 ta, `both` da 1 ta alertga aylanadi. `limit` birinchisini darhol beradi, `both` esa beshinchi urinishgacha kutadi: tez xabar bilan kam shovqin o'rtasida tanlov. Alert soni kamayishi hodisa yo'qolgani emas: kontekst (nechta urinish, qaysi portlar) flow logidan olinadi.

### Mashq: telnet va ochiq HTTP login

```soc run
function qoidalar(): string[] {
  // TODO: ikki aniq qoida yozing
  return ['alert tcp any any -> any any (msg:"hamma narsa"; sid:1;)'];
}

console.log(soc.net.suricata.run(qoidalar(), soc.net.sample()).alerts.length);
```

```soc test
const N = soc.net;
const T = soc.time.parse("2026-03-03T07:00:00Z");
const tel = (n: number, src: string, port = 23, gap = 1) => Array.from({ length: n }, (_, i) =>
  N.packet.conversation({ t: T + i * gap, src, dst: src.startsWith("10.") ? "10.20.20.11" : "10.20.1.10", sport: 42000 + i, dport: port, answer: "reject" })).flat();
const web = (line: string, body = "u=a&p=b", sport = 5000) => N.packet.conversation({ t: T, src: "10.20.10.105", dst: "203.0.113.80", sport, dport: 80, messages: [{ from: "c", data: N.http.build(line, { Host: "files.example.net" }, body) }] });
const sids = (pk: Parameters<typeof N.suricata.run>[1]) => N.suricata.run(qoidalar(), pk).alerts.map((a) => a.sid);
check("8 ta telnet urinishi bitta alert", () => sids(tel(8, "10.20.10.120")).join() === "1000001");
check("4 ta urinish alert bermaydi", () => sids(tel(4, "10.20.10.120")).length === 0);
check("boshqa port va tashqi manba sanalmaydi", () => sids(tel(8, "10.20.10.120", 22)).length === 0 && sids(tel(8, "203.0.113.9")).length === 0);
check("ochiq HTTP POST login aniqlanadi", () => sids(web("POST /Login HTTP/1.1")).join() === "1000002");
check("GET va boshqa URI mos kelmaydi", () => sids(web("GET /login HTTP/1.1", "")).length === 0 && sids(web("POST /api/login HTTP/1.1")).length === 0);
check("sample capture'da yolg'on alert yo'q", () => sids(N.sample()).length === 0);
```

## Amaliy misol: 4000 alertni saralash

Muammodagi tungi navbatni ko'rib chiqaylik. Avval alertlar qoida bo'yicha guruhlanadi: bitta `sid` 3900 ta bo'lsa, muammo odatda qoidada yoki bitta manbada. Keyin manba bo'yicha: hamma alert bitta zaxira serveridan bo'lsa, bu ko'proq konfiguratsiya masalasi; o'ttizta stansiyadan bo'lsa, yo qoida juda keng, yo haqiqatan tarqalgan hodisa. Uchinchi qadam natija: ulanishlar rad etilganmi yoki o'rnatilgan (`conn_state`, 45-dars). Shundan keyingina qoida sozlanadi: `threshold` bilan jimitish, manba va port bo'yicha tor istisno yoki qoidani toraytirish. Qaysi birini tanlaganingiz va nega, navbat jurnaliga yoziladi, aks holda keyingi smena o'sha 4000 ni qayta ko'radi.

## Qoidalar umri

Qoida yozilgan kunidan boshlab eskiradi: server ko'chadi, port o'zgaradi, ilova yangi sarlavha yuboradi. Har qoidani chorakda bir ko'ring: oxirgi 90 kunda nechta alert, nechta TP, oxirgi sinov qachon o'tgan. Hech qachon ishlamagan qoida yo keraksiz, yo trafik unga yetib bormayapti; ikkinchisini sinov trafigi bilan tekshiring.

## Qachon qo'llamaslik kerak

**IPS'ni sinovsiz `drop` bilan yoqmang.** Yangi qoidani avval `alert` rejimida real trafikda o'lchang, FP sababini tuzating, keyin bloklang.

**Sensor bilan segmentatsiya o'rnini bosmang.** Ruxsat etilmagan yo'lni firewall to'sadi; IDS unga kuzatuv qo'shadi.

**Qoida soni sifat emas.** Minglab yoqilgan umumiy qoida tahlilchini ko'r qiladi. Muhit uchun ahamiyatsiz protokol va zaiflik qoidalarini o'chiring.

**Shifrlangan trafikda payload qoidasiga ishonmang.** Ko'rinmaydigan narsani "toza" deb hisoblamang.

## Amalda nima qilish kerak

- Sensor joylashuvini chizing: qaysi yo'l undan o'tadi, qaysi biri yo'q.
- Har lokal qoidaga `sid`, `rev`, egasi, maqsadi va sinov trafigini bog'lang (35-dars).
- Har hafta eng shovqinli beshta qoidani ko'ring: tuzatish, chegaralash yoki o'chirish (36-37 darslar).
- IPS uchun fail-open yoki fail-closed qarorini yozib qo'ying, sensor yiqilishini sinab ko'ring.
- Paket tashlash (drop) va yig'ish statistikasini monitoringga qo'shing.

## Xulosa

- IDS nusxani ko'radi, IPS yo'lda turib to'xtatadi; inline xatosi ishni uzadi.
- Oqim yig'ilmasa, bo'lingan naqsh ko'rinmaydi; sticky buffer qidiruvni toraytiradi va shovqinni kamaytiradi.
- IPS moslikkacha bo'lgan baytlarni to'xtatmasligi mumkin.
- Threshold alertni jimitadi, trafikni emas.
- Shifrlash, sensor joylashuvi va yuk IDS'ning asosiy ko'r nuqtalari.
