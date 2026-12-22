---
n: 17
slug: tarmoq-telemetriyasi
title: "Tarmoq telemetriyasi: flow, DNS, proxy va firewall loglari"
summary: "Flow va to'liq paket yozuvi farqi, IPFIX, NetFlow va Zeek maydonlari, conn_state, DNS, proxy va firewall loglari nimani ko'rsatadi. NAT ortidagi haqiqiy manbani vaqt bilan topish va tashqariga ketgan hajmni yo'nalishga qarab hisoblash."
duration: 55
sources:
  - id: rfc-7011
    note: "IPFIX'da flow ta'rifi: kuzatish nuqtasidan vaqt oralig'ida o'tgan, umumiy xossali paketlar to'plami"
  - id: rfc-7012
    note: "IPFIX axborot modeli: manba va manzil, portlar, hajm hisoblagichlari kabi elementlar"
  - id: rfc-3954
    note: "NetFlow v9: flow tugashi shartlari (TCP FIN va RST, harakatsizlik, uzoq flow uchun davriy eksport, resurs cheklovi)"
  - id: zeek-logs
    note: "conn.log va dns.log maydonlari; conn_state qiymatlari va orig_bytes aniqligi Zeek skript hujjatida"
quiz:
  - q: "Flow yozuvida `10.20.10.118 -> 10.20.10.20:445`, `orig_bytes=400000`, `resp_bytes=6200000000`. Nima bo'lgan?"
    options:
      - "ws-118 fayl serverga 6,2 GB yuklagan, chunki yozuv ws-118 manzilidan boshlanadi"
      - "Fayl server ulanishni o'zi ochib, ws-118 ga 6,2 GB ma'lumot yuborgan"
      - "ws-118 ulanish ochib, serverdan 6,2 GB olgan: `resp` javob beruvchiniki"
      - "Yozuv xato: bitta TCP ulanishda `resp_bytes` `orig_bytes` dan bunchalik oshmaydi"
    answer: 2
    explain: "Flow yo'nalishi ulanishni kim ochganidan hisoblanadi. Ma'lumot oqimi esa javob tomondan kelishi mumkin. Yo'nalishni aralashtirish exfiltration bilan oddiy o'qishni almashtirib qo'yadi."
  - q: "Ulanishning `conn_state` qiymati `S0`. Nimani anglatadi?"
    options:
      - "Ulanish urinishi ko'rilgan, javob yo'q"
      - "Ulanish muvaffaqiyatli ochilib yopilgan"
      - "Server ulanishni rad etgan"
      - "Sensor paket yo'qotgan"
    answer: 0
    explain: "Zeek'da S0: urinish ko'rildi, javob yo'q. Rad etish REJ, normal ochilish va yopilish SF. Bitta manbadan ko'p manzilga S0 skanerga o'xshashi mumkin, lekin o'chiq server ham shunday ko'rinadi."
  - q: "Tashqi hamkor: `198.51.100.2` manzilining `41022` portidan 14:03 da shubhali so'rov keldi, deb yozdi. Bu ofis NAT manzili. Ichki manbani topish uchun nima kerak?"
    options:
      - "Faqat hamkor IP'si bo'yicha DNS logi"
      - "Proxy logida hamkor manzili bo'yicha qidiruv, port va vaqt bu yerda ahamiyatsiz"
      - "NAT jadvalida tashqi IP va port bo'yicha, vaqtga qaramay, birinchi mos yozuv"
      - "Tashqi IP, port va vaqti mos keladigan NAT yozuvi"
    answer: 3
    explain: "NAT portlari qayta ishlatiladi, shuning uchun vaqtsiz qidiruv boshqa hostni ko'rsatishi mumkin. Vaqt mintaqasi va soat og'ishini ham tekshiring (10-dars)."
  - q: "Proxy logida HTTPS uchun faqat `CONNECT fayl-bulut.example.net`. Nima ko'rinmaydi?"
    options:
      - "Manzil host nomi: faqat IP ko'rinadi"
      - "Fayl nomi, mazmuni va URL yo'li (TLS ochilmagan bo'lsa)"
      - "Yuborilgan va olingan baytlar soni"
      - "Proxy'da autentifikatsiya qilgan foydalanuvchi"
    answer: 1
    explain: "CONNECT tunnelida proxy manzil va hajmni ko'radi, ichidagi HTTP'ni ko'rmaydi. Yo'l va fayl uchun TLS inspeksiyasi (huquqiy va texnik narxi bor) yoki endpoint telemetriyasi kerak."
  - q: "Uzoq davom etgan yuklash flow logda oltita yozuv bo'lib chiqdi. Exfiltration qoidasi har yozuvni alohida 2 GB chegarasi bilan tekshiradi. Muammo?"
    options:
      - "Muammo yo'q: NetFlow eksporteri bitta ulanish uchun doim bitta yozuv chiqaradi"
      - "Alert olti marta takrorlanib, navbatni bir xil hodisa bilan to'ldirib yuboradi"
      - "Har bo'lak chegaradan past qolishi mumkin: oynada yig'ish kerak"
      - "Qoida noto'g'ri maydonni tekshiryapti, yuklash hajmi `duration` dan hisoblanadi"
    answer: 2
    explain: "Eksporter uzoq flow'ni davriy yoki harakatsizlikdan keyin bo'lib yuboradi, bir necha alohida ulanish ham bo'lishi mumkin. Yig'ish bo'lmasa qoida bo'lingan hajmni ko'rmaydi (27-dars)."
  - q: "Ichki sensor faqat internet chiqishidagi portda turibdi. Qaysi harakatni ko'rmaydi?"
    options:
      - "ws-103 dan fs01 ga bitta subnet ichidagi SMB"
      - "Ichki hostdan tashqi serverga HTTPS"
      - "Tashqi manzildan DMZ'ga kirish"
      - "Ichki resolver'ning tashqi DNS so'rovi"
    answer: 0
    explain: "Sensor faqat o'zidan o'tgan trafikni ko'radi. Ichkaridagi (east-west) harakat uchun ichki kuzatuv nuqtasi yoki host loglari kerak (50-dars)."
task:
  title: "Tashqariga ketgan hajmni manba bo'yicha yig'ish"
  prompt: |
    `uploaders(flows, minBytes)` funksiyasini yozing. `flows` - `soc` flow hodisalari (`src`, `dst`, `data.orig_bytes`). Natija `{ src, bytes }` ro'yxati:

    - faqat **tashqi** manzilga (`10.20.0.0/16` dan tashqari) ketgan `orig_bytes` hisoblanadi;
    - bitta manbaning barcha yozuvlari qo'shiladi;
    - jami `bytes >= minBytes` bo'lgan manbalar qoladi, katta hajm birinchi.

    Manzil ichki yoki tashqi ekanini `pt.ip.inCidr(ip, "10.20.0.0/16")` bilan tekshiring. Starter har yozuvni alohida va manzilga qaramay tekshiradi.
  lang: ts
  starter: |
    type F = { src?: string; dst?: string; data: Record<string, unknown> };

    function uploaders(flows: F[], minBytes: number): { src: string; bytes: number }[] {
      // TODO: ichki manzillarni chiqaring va manba bo'yicha yig'ing
      return flows
        .filter((f) => Number(f.data.orig_bytes) >= minBytes)
        .map((f) => ({ src: f.src!, bytes: Number(f.data.orig_bytes) }));
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["exfiltration"] });
    console.log(uploaders(day.of("flow"), 2e9));
  solution: |
    type F = { src?: string; dst?: string; data: Record<string, unknown> };

    function uploaders(flows: F[], minBytes: number): { src: string; bytes: number }[] {
      const total = new Map<string, number>();
      for (const f of flows) {
        if (!f.src || !f.dst || pt.ip.inCidr(f.dst, "10.20.0.0/16")) continue;
        total.set(f.src, (total.get(f.src) ?? 0) + Number(f.data.orig_bytes));
      }
      return [...total]
        .filter(([, bytes]) => bytes >= minBytes)
        .sort((a, b) => b[1] - a[1])
        .map(([src, bytes]) => ({ src, bytes }));
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["exfiltration"] });
    console.log(uploaders(day.of("flow"), 2e9));
  solutionNotes: |
    - Filtr `dst` bo'yicha: tungi backup (fs01 dan mon01 ga o'nlab GB) ichki bo'lgani uchun chiqib ketadi.
    - `orig_bytes` ulanishni ochgan tomon yuborgan hajm: tashqariga yuklash shu maydonda.
    - Yig'indi bo'lingan yuklashni ham ko'radi, lekin bu funksiyada vaqt oynasi yo'q: real qoidada oyna va manzil bo'yicha ham guruhlanadi.
    - Natija alert, hukm emas: ruxsat etilgan bulut xizmatlari ro'yxati va egasi tekshiriladi.
  checklist:
    - "ichki manzilga trafik hisobga olinmaydi"
    - "bitta manbaning yozuvlari qo'shiladi"
    - "natija hajm bo'yicha kamayish tartibida"
    - "chegaradan past manbalar chiqmaydi"
---

## Muammo

Hamkor kompaniyaning xavfsizlik xizmati xat yozadi: "Sizning IP'ingiz `198.51.100.2` dan soat 14:03 da bizga hujumga o'xshash so'rovlar keldi". Bu manzil butun Avtopark ofisining NAT manzili: orqasida o'nlab kompyuter bor. SOC bir necha daqiqada aytishi kerak bo'lgan narsa: qaysi host, qaysi foydalanuvchi, nima yubordi.

Yoki boshqa holat. Tunda bir kompyuterdan noma'lum bulut xizmatiga bir necha gigabayt ketgan. Endpoint agenti u hostda yo'q. Nima qolgan? Tarmoq telemetriyasi. U mazmunni ko'pincha ko'rsatmaydi, lekin kim, kimga, qachon va qancha degan savolga javob beradi, va hujumchi host loglarini o'chirsa ham, sensor va firewall'dagi yozuv joyida qoladi.

## Asosiy g'oya

### To'liq paket va flow

**To'liq paket yozuvi (pcap)** har baytni saqlaydi. Tergovda kuchli, lekin hajm juda katta, shifrlangan mazmun baribir o'qilmaydi va shaxsiy ma'lumot ko'p. Shuning uchun u odatda qisqa muddat yoki faqat kerakli segmentda ushlanadi (43-dars).

**Flow** esa ulanish haqidagi xulosa. IPFIX spetsifikatsiyasi (RFC 7011) uni kuzatish nuqtasidan ma'lum vaqt oralig'ida o'tgan va umumiy xossalarga ega paketlar to'plami deb ta'riflaydi. Odatda xossalar manba va manzil IP, portlar va protokoldan iborat; yozuvda vaqt, paket va bayt hisoblagichlari bor. IPFIX axborot modeli (RFC 7012) shu maydonlarga nom beradi, NetFlow v9 (RFC 3954) esa Cisco'ning shablonli eksport formati. Flow'da mazmun yo'q, lekin u oylab saqlanadigan darajada arzon.

| Savol | pcap | Flow |
|---|---|---|
| Kim kimga, qachon, qancha | Ha | Ha |
| So'rov mazmuni | Shifrlanmagan bo'lsa | Yo'q |
| Saqlash | Qimmat, qisqa | Arzon, uzoq |
| Tergovda o'rni | Aniq savolga chuqur javob | Keng qidiruv, pivot |

### Flow qachon yoziladi

Flow yozuvi ulanish tugaganda yoki eksporter qaroriga ko'ra chiqadi. NetFlow v9 to'rt holatni sanaydi: TCP'da FIN yoki RST ko'rildi; flow ma'lum vaqt harakatsiz turdi; uzoq davom etayotgan flow davriy eksport qilinadi; eksporterda resurs tugashi yoki hisoblagich to'lishi. Natija: **bitta uzun sessiya bir necha yozuv bo'lishi mumkin**, va yozuv vaqti hodisa vaqtidan kech keladi. Qoidalar hajmni yozuv bo'yicha emas, juftlik va oyna bo'yicha yig'adi.

### Zeek uslubidagi loglar

Zeek trafikni kuzatib, har protokol uchun alohida log yozadi. `conn.log` da `uid`, `id.orig_h`, `id.orig_p`, `id.resp_h`, `id.resp_p`, `proto`, `service`, `duration`, `orig_bytes`, `resp_bytes`, `conn_state` maydonlari bor. `uid` shu ulanishga tegishli boshqa loglarni (`dns.log`, `http.log`, `ssl.log`) bog'laydi. `orig` ulanishni boshlagan tomon, `resp` javob bergan tomon.

## Chuqurroq: holatlar, DNS, proxy, firewall va NAT

### conn_state

| Qiymat | Ma'nosi (Zeek) | Tahlilchi uchun |
|---|---|---|
| `SF` | Normal ochilgan va tugagan | Oddiy holat |
| `S0` | Urinish bor, javob yo'q | Skaner, o'chiq host yoki filtr |
| `REJ` | Urinish rad etilgan | Yopiq port |
| `S1` | Ochilgan, tugamagan | Uzoq sessiya |
| `RSTO`, `RSTR` | Ochilgach boshlovchi yoki javob beruvchi RST yubordi | Uzilish, ba'zan IPS |
| `OTH` | SYN ko'rilmagan, oqim o'rtasidan | Sensor kech boshlagan yoki yo'qotish |

`orig_bytes` TCP'da sequence raqamlaridan hisoblanadi va Zeek hujjatiga ko'ra noaniq bo'lishi mumkin (masalan juda katta ulanishlarda). `missed_bytes` noldan katta bo'lsa, sensor ma'lumot yo'qotgan va protokol tahlili to'liq emas.

### DNS logi

Ichki resolver yoki sensor logi: so'rovchi IP, so'ralgan nom, tur, javob kodi va javoblar. Bu eng arzon va foydali manbalardan biri: domen orqali hujumning infratuzilmasini ko'rsatadi. Uchta cheklov bor. Birinchisi, resolver logida so'rovchi ba'zan boshqa resolver yoki DHCP server bo'ladi: mijoz IP'si yo'qoladi. Ikkinchisi, kesh: mijoz keshidan javob olgan bo'lsa, yangi so'rov yo'q. Uchinchisi, mijoz tashqi resolver yoki shifrlangan DNS ishlatsa, ichki logda hech narsa bo'lmaydi. Himoya: tashqariga 53-portni va ma'lum shifrlangan DNS xizmatlarini cheklash hamda resolver'ni majburiy qilish (46-dars).

### Proxy va firewall

**Proxy** foydalanuvchi, manzil nomi, holat kodi va hajmni beradi. HTTPS uchun TLS ochilmasa faqat `CONNECT host` ko'rinadi: yo'l va fayl yo'q. TLS inspeksiyasi ko'proq ko'rsatadi, lekin u xodim trafigining mazmunini ochadi va alohida vakolat, e'lon va istisnolar (bank, tibbiy saytlar) talab qiladi.

**Firewall** qoida qaroriga oid yozuv beradi: allow yoki deny, qaysi qoida, manzil va port. Deny oqimi internetdan doimiy shovqin, undan ko'ra **ichkaridan tashqariga** rad etilgan urinish qimmatli: ichki host ruxsat etilmagan joyga chiqmoqchi. Faqat deny yozilsa, muvaffaqiyatli chiqish ko'rinmaydi.

### NAT ortidagi manzil

NAT ichki manzillarni bitta yoki bir necha tashqi manzilga almashtiradi va portni o'zgartiradi. Tashqi tomondan ko'rilgan `IP:port` ichki manbaga faqat NAT jadvali logi orqali qaytariladi, va **vaqt shart**: port keyinroq boshqa hostga beriladi. Flow sensor NAT'dan oldin (ichki manzillar) yoki keyin (tashqi manzil) turishini inventarda yozib qo'ying. Vaqt mintaqasi va soat og'ishi ham shu yerda o'z zararini beradi (10-dars).

```mermaid
flowchart LR
  A["ws-117 10.20.10.117"] --> N["NAT: 198.51.100.2:41022"]
  N --> E["tashqi server"]
  S["ichki sensor"] -.->|"ichki IP ko'radi"| A
  P["tashqi tomon"] -.->|"faqat NAT IP va portni ko'radi"| N
```

### Bir savol, to'rt manba

Har manba bitta bo'lakni beradi, hikoya ular birlashganda paydo bo'ladi. "ws-117 noma'lum domenga chiqdimi?" savolida:

| Manba | Nima beradi | Nima bermaydi |
|---|---|---|
| DNS | Nom qachon so'ralgan va qaysi IP qaytgan | Ulanish bo'lganmi |
| Flow | IP, port, davomiylik, baytlar | Domen nomi, mazmun |
| Proxy | Foydalanuvchi, host nomi, kategoriya, hajm | Proxy'ni chetlab o'tgan trafik |
| Firewall | Qoida qarori va manzil | Ko'pincha hajm va foydalanuvchi |

Ularni bog'laydigan kalitlar: ichki IP, DNS javobidagi IP, port va vaqt. Har birida xato manbai bor: bitta IP ortida minglab domen (CDN), DHCP sabab IP boshqa hostga o'tgan, soatlar og'gan. Shuning uchun bog'lash natijasi "shu IP, shu oynada" deb yoziladi, DHCP va NAT yozuvi bilan hostga aylantiriladi.

### Tarmoq logidagi boshlang'ich signallar

Qoida yozishni to'rtta oddiy savoldan boshlash mumkin. **Yangi manzil**: ichki host avval hech qachon bog'lanmagan tashqi manzil yoki domen. **Davriylik**: bir xil oraliq va deyarli bir xil hajm bilan takrorlanadigan ulanish (48-dars). **Nisbat**: yuborilgan hajm olinganidan ko'p marta katta, oddiy ko'rishda esa teskarisi. **Rad etilgan chiqish**: ichki host yopiq portlarga qayta-qayta urinmoqda.

Har birining zararsiz egizagi bor: yangi SaaS xizmati, yangilanish va telemetriya agentlari, fayl sinxronizatsiyasi, noto'g'ri sozlangan printer. Laboratoriyadagi oddiy kunda ham ayrim stansiyalar har besh daqiqada tashqi telemetriya manziliga ulanadi: davriylikning o'zi hukm emas. Shu sababli signalga aktiv egasi va ruxsat etilgan xizmatlar ro'yxati qo'shiladi (25-dars).

### Yig'ish joyi va shaxsiy ma'lumot

Sensorni qo'yishdan oldin uchta qaror yoziladi: qaysi segment ko'riladi, qaysi maydonlar saqlanadi va kim o'qiydi. DNS va proxy loglari xodim qaysi saytga kirganini ko'rsatadi, ya'ni ular texnik ma'lumot bo'lishi bilan birga shaxsiy xatti-harakat yozuvi hamdir. Xavfsizlik maqsadida yig'ilgan bu logni ish intizomini tekshirish kabi boshqa maqsadga ishlatish alohida asos talab qiladi (2-dars). Amalda yaxshi yondashuv: tahlilchi ma'lum alert yoki tergov bo'yicha so'raydi, erkin "kim nima ko'ryapti" sayri esa qilinmaydi va so'rovlarning o'zi ham loglanadi.

## Misol: yuklash hajmi va NAT

> **Ta'lim maqsadida.** Ma'lumot chiqarish (exfiltration) izi bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan; ruxsatsiz nusxalash Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Tarmoq trafigi loglari shaxsga doir ma'lumot saqlaydi: vakolat doirasida yig'ing. Batafsil: 2-dars.

### Kim ko'p yubordi

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["exfiltration"] });
const sum = new Map<string, number>();
for (const f of day.of("flow")) {
  const key = `${f.src} -> ${f.dst}`;
  sum.set(key, (sum.get(key) ?? 0) + Number(f.data.orig_bytes));
}
const top = [...sum].sort((a, b) => b[1] - a[1]).slice(0, 3);
for (const [pair, bytes] of top) {
  const [src, dst] = pair.split(" -> ");
  console.log(`${soc.asset(src)?.name} -> ${soc.asset(dst)?.name ?? dst}: ${(bytes / 1e9).toFixed(2)} GB`);
}
```

```text
fs01 -> mon01: 38.00 GB
ws-118 -> 203.0.113.67: 5.65 GB
ws-118 -> fs01: 0.00 GB
```

Birinchi qator eng katta, lekin u rejali tungi backup: `fs01` dan ichki `mon01` ga. Faqat "eng katta hajm" bo'yicha alert yozgan SOC har kecha backup'ni alert qiladi. Ikkinchi qator tashqi manzilga 5,65 GB, bir Texnik akkaunti stansiyasidan: bu kontekstga zid. Uni tekshiramiz.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["exfiltration"] });
const rows = day.of("flow", "proxy").filter((ev) => ev.src === "10.20.10.118" && day.malicious(ev));
const conn = soc.logs.parseZeek(soc.logs.zeek(rows, "conn"));
for (const c of conn.slice(0, 3)) console.log(soc.time.local(Number(c.ts)), c["id.resp_h"], c["id.resp_p"], `yubordi=${c.orig_bytes} oldi=${c.resp_bytes}`, c.conn_state);
const proxy = rows.filter((ev) => ev.source === "proxy");
console.log(`proxy yozuvi: ${proxy.length}, host: ${proxy[0].data.host}, kategoriya: ${proxy[0].data.category}`);
console.log(`DNS so'rovi: ${day.of("dns").filter((ev) => ev.data.query === proxy[0].data.host).length}`);
```

```text
2026-03-10 22:00:00 10.20.10.20 445 yubordi=400000 oldi=6200000000 SF
2026-03-10 22:20:00 203.0.113.67 443 yubordi=921376170 oldi=2000000 SF
2026-03-10 22:26:40 203.0.113.67 443 yubordi=946580843 oldi=2000000 SF
proxy yozuvi: 6, host: fayl-bulut.example.net, kategoriya: cloud-storage
DNS so'rovi: 0
```

Ketma-ketlik tushunarli: avval fayl serverdan SMB orqali 6,2 GB **olingan** (`resp`), keyin yigirma daqiqadan so'ng tashqi bulutga bo'lib-bo'lib yuborilgan (`orig`). Proxy manzil nomi va kategoriyani beradi, flow manzil va hajmni. DNS so'rovi soni nol: modelda bu ssenariyga DNS yozuvi qo'shilmagan. Haqiqiy tergovda shunday bo'shliqni ko'rsangiz, sababini qidiring: kesh, boshqa resolver yoki log yetib kelmagan. Qaysi fayllar chiqqanini esa bu manbalar aytmaydi; buning uchun fayl server auditi va endpoint kerak (49-dars).

### NAT'dan ichki manbaga

```soc run
const t = soc.time.parse("2026-03-10T09:03:00Z");
const nat = [
  { natIp: "198.51.100.2", natPort: 41022, ip: "10.20.10.101", from: t - 3600, to: t - 600 },
  { natIp: "198.51.100.2", natPort: 41022, ip: "10.20.10.117", from: t - 60, to: t + 300 },
];
const ports = nat.filter((n) => n.natIp === "198.51.100.2" && n.natPort === 41022);
console.log(`vaqtsiz qidiruv: ${ports.length} nomzod, birinchisi ${soc.asset(ports[0].ip)?.name}`);
const ip = soc.logs.natSource(nat, "198.51.100.2", 41022, t)!;
console.log(`vaqt bilan: ${soc.asset(ip)?.name}, ${soc.user(soc.asset(ip)!.user!)?.title}`);
console.log(`15 daqiqa oldin: ${soc.asset(soc.logs.natSource(nat, "198.51.100.2", 41022, t - 900)!)?.name}`);
```

```text
vaqtsiz qidiruv: 2 nomzod, birinchisi ws-101
vaqt bilan: ws-117, Backend dasturchi
15 daqiqa oldin: ws-101
```

Vaqtsiz qidiruv `ws-101` ni ko'rsatadi, aslida shu paytda port `ws-117` da edi. Xat muallifi yozgan vaqt mintaqasini ham so'rang: bir soatlik xato boshqa hostni ayblaydi.

### Mashq: tashqariga yuklovchilar

```soc run
type F = { src?: string; dst?: string; data: Record<string, unknown> };

function uploaders(flows: F[], minBytes: number): { src: string; bytes: number }[] {
  // TODO: ichki manzillarni chiqaring va manba bo'yicha yig'ing
  return flows
    .filter((f) => Number(f.data.orig_bytes) >= minBytes)
    .map((f) => ({ src: f.src!, bytes: Number(f.data.orig_bytes) }));
}

const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["exfiltration"] });
console.log(uploaders(day.of("flow"), 2e9));
```

```soc test
const mk = (src: string, dst: string, n: number) => ({ src, dst, data: { orig_bytes: n } });
const own = [mk("10.20.10.101", "203.0.113.70", 600), mk("10.20.10.101", "203.0.113.71", 500), mk("10.20.10.102", "10.20.20.40", 9000), mk("10.20.10.103", "203.0.113.72", 1200)];
check("laboratoriyada faqat ws-118 chiqadi", () => { const r = uploaders(day.of("flow"), 2e9); return r.length === 1 && r[0].src === "10.20.10.118" && r[0].bytes > 5e9; });
check("bo'lingan yozuvlar qo'shiladi", () => uploaders(own, 1100).some((x) => x.src === "10.20.10.101" && x.bytes === 1100));
check("ichki manzilga trafik sanalmaydi", () => !uploaders(own, 1).some((x) => x.src === "10.20.10.102"));
check("hajm bo'yicha kamayish tartibi", () => uploaders(own, 1).map((x) => x.src).join() === "10.20.10.103,10.20.10.101");
check("chegaradan past manba chiqmaydi", () => uploaders(own, 1150).length === 1);
```

## Qachon qo'llamaslik kerak

**Flow mazmunni isbotlamaydi.** "5 GB chiqdi" degani "5 GB mijoz ma'lumoti chiqdi" degani emas. Mazmun haqidagi xulosa boshqa dalil talab qiladi.

**Faqat perimetr sensori yetarli emas.** Bir segment ichidagi harakat undan o'tmaydi. "Tarmoqda hech narsa ko'rinmadi" deyishdan oldin sensor qayerda turganini tekshiring.

**Namunalangan (sampled) flow'da yo'qlik isbot emas.** Eksporter har N-paketni hisoblasa, kichik va qisqa ulanishlar umuman ko'rinmasligi mumkin. Sampling yoqilganmi, yozib qo'ying.

**To'liq paket va TLS inspeksiyasini sababsiz yoqmang.** Ular mazmunni, demak xodim va mijoz ma'lumotini saqlaydi. Maqsad, muddat va kirish huquqi oldindan belgilanadi.

**Katta hajm o'zi hodisa emas.** Backup, yangilanish, video qo'ng'iroq ham katta. Bazaviy naqsh va ruxsat etilgan manzillar ro'yxati kerak (29-dars).

## Amalda nima qilish kerak

- Har sensor, NAT, proxy, resolver va firewall uchun: qaysi segmentni ko'radi, ichki yoki tashqi manzil yozadi, vaqt mintaqasi.
- NAT va DHCP loglarini flow bilan bir xil muddat saqlang: ularsiz IP hostga bog'lanmaydi.
- Ichkaridan tashqariga deny va yangi manzillarni alohida ko'ring.
- Hajm qoidalarini yozuv bo'yicha emas, manba, manzil va oyna bo'yicha yig'ib yozing.
- Ichki resolver majburiy bo'lsin va uning logi mijoz IP'sini saqlasin.
- Har tergovda qaysi savolga tarmoq loglari javob bera olmaganini yozing: bu keyingi manba rejasi.

## Xulosa

- Flow kim, kimga, qachon va qancha degan savolga arzon javob beradi; mazmun uchun pcap yoki endpoint kerak.
- `orig` boshlovchi, `resp` javob beruvchi: yo'nalishni aralashtirish xulosani teskari qiladi.
- Uzun sessiya bir necha flow yozuvi bo'ladi, qoida yig'ib hisoblaydi.
- NAT'da manba IP, port va vaqt uchalasi bilan topiladi.
- Har manba ko'r joyga ega: sensor o'rni, DNS keshi, TLS, sampling.
