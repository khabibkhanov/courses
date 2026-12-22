---
n: 45
slug: zeek
title: "Zeek uslubidagi tahlil: conn, dns, http va ssl loglari"
summary: "Paket o'rniga tuzilgan protokol loglari: conn.log va conn_state, history harflari, dns, http, ssl va files loglari, uid bo'yicha bog'lash va turli uid'larni manzil va vaqt bilan ulash. Laboratoriyada bitta capture'dan beshta log chiqaramiz, muvaffaqiyatsiz ulanishlar to'plamini topamiz va ularning cheklovini ko'ramiz."
duration: 55
sources:
  - id: zeek-logs
    note: "Zeek loglari ro'yxati: conn, dns, http, ssl, files, weird, notice, capture_loss"
  - id: zeek-conn
    note: "conn.log maydonlari, conn_state qiymatlari va history harflari; misol ShADadFf"
  - id: zeek-conn-script
    note: "Skript izohlari: conn_state qiymatlari va history harflarining ta'rifi, UDP uchun holat"
  - id: zeek-docs
    note: "Zeek hujjatlari: log tizimi va skriptlar (fayl hash'lash skripti)"
quiz:
  - q: "conn.log da `conn_state: S0`, `history: S`. Bu nimani bildiradi?"
    options:
      - "Ulanish o'rnatilgan va normal yopilgan"
      - "Server ulanishni `RST` bilan rad etgan"
      - "`SYN` yuborilgan, javob esa ko'rinmagan"
      - "Ma'lumot uzatilgan, lekin ulanish yopilmagan"
    answer: 2
    explain: "`S0` - urinish ko'rildi, javob yo'q. Rad etish `REJ`, o'rnatilib yopilmagan `S1`. Javob sensorga yetib kelmagan bo'lishi ham mumkin."
  - q: "`history: ShADadFf` da katta va kichik harflar nimani ajratadi?"
    options:
      - "Katta harf boshlovchi tomonni, kichik harf javob beruvchini"
      - "Katta harf muvaffaqiyatli paketni, kichik harf buzuq paketni"
      - "Katta harf TCP bayrog'ini, kichik harf UDP datagrammasini"
      - "Katta harf hodisaning birinchisini, kichik harf takrorini"
    answer: 0
    explain: "Zeek har yo'nalishning hodisasini registr bilan belgilaydi: `S` boshlovchining `SYN` i, `h` javob beruvchining `SYN-ACK` i."
  - q: "`dns.log` va `http.log` yozuvlari turli `uid` ga ega. So'rov va yuklab olishni qanday bog'laysiz?"
    options:
      - "Bog'lab bo'lmaydi: turli `uid` yozuvlari o'zaro aloqasiz ekanini bildiradi"
      - "DNS javobidagi IP, mijoz manzili va vaqtni `conn.log` bilan solishtirib"
      - "`uid` larning umumiy boshlang'ich belgilarini solishtirib, bitta sessiyani topib"
      - "`dns.log` va `http.log` dagi manba portlarini tenglashtirib"
    answer: 1
    explain: "`uid` bitta ulanishni bildiradi. DNS va HTTP alohida ulanishlar, shuning uchun manzil, mijoz va vaqt ustidan korrelyatsiya kerak (28-dars)."
  - q: "`files.log` da `missing_bytes` noldan katta. Shu faylning hash'i bo'yicha nima qilasiz?"
    options:
      - "Reputatsiya bazasidan qidirib, topilmasa faylni toza deb yopish"
      - "Bayt yetishmagani uchun faylni darhol zararli deyish"
      - "Hash'ni e'tiborsiz qoldirib, faylni ish stansiyasida ochib ko'rish"
      - "Hash to'liq emasligini belgilab, faylni boshqa manbadan olish"
    answer: 3
    explain: "Yetishmayotgan baytli faylning hash'i asl faylniki emas. Sensor yo'qotishi yoki uzilgan ulanish sabab bo'lishi mumkin."
  - q: "Zeek `capture_loss.log` da katta yo'qotish ko'rsatyapti. Shu vaqt oralig'idagi \"hodisa yo'q\" xulosasi nima?"
    options:
      - "Ishonchli: so'rov bo'sh natija berdi, demak hodisa bo'lmagan"
      - "Ishonchsiz: sensor shu paytdagi trafikning bir qismini ko'rmagan"
      - "Faqat UDP uchun ishonchsiz: TCP yo'qotishni qayta yuborish qoplaydi"
      - "Loglar o'chirilib qayta yozdirilgach, ishonchli bo'ladi"
    answer: 1
    explain: "Yo'qlik dalili faqat manba sog'lom bo'lganda ma'noli (30-dars). Yo'qotish bo'lsa, \"ko'rmadik\" va \"bo'lmadi\" farqlanadi."
  - q: "Bitta ichki host 40 ta turli ichki manzilga `S0` va `REJ` holatida ulanishga urindi. Qaysi xulosa to'g'ri?"
    options:
      - "Tasdiqlangan hujum: hostni darhol uzib, akkauntni bloklash"
      - "Zararsiz: birorta ulanish o'rnatilmagan, ma'lumot o'tmagan"
      - "Skanerlashga o'xshaydi: hostning roli va egasi tekshiriladi"
      - "Firewall buzilgan: aks holda bunday urinish logga tushmaydi"
    answer: 2
    explain: "Ko'p manzilga muvaffaqiyatsiz urinish tekshirishga arziydi, lekin inventarizatsiya skaneri ham shunday ko'rinadi. Kontekst qaror qiladi."
task:
  title: "conn.log'dan muvaffaqiyatsiz urinishlar to'plami"
  prompt: |
    `tekshiruv(conn, chegara)` funksiyasi `conn.log` qatorlarini olib, **kamida `chegara` ta turli (manzil, port) juftligiga** muvaffaqiyatsiz urinish qilgan manbalar IP'larini alifbo tartibida qaytaradi.

    Muvaffaqiyatsiz holat: `S0`, `REJ`, `RSTOS0` yoki `SH`. Bir juftlikka qayta-qayta urinish bitta sanaladi. `SF`, `S1`, `RSTO`, `RSTR` sanalmaydi.

    Starter har qanday rad etilgan qatorni sanaydi.
  lang: ts
  starter: |
    type Conn = { "id.orig_h": string; "id.resp_h": string; "id.resp_p": number; conn_state: string };

    function tekshiruv(conn: Conn[], chegara: number): string[] {
      // TODO: muvaffaqiyatsiz holatlar, noyob juftliklar, manba bo'yicha
      return conn.filter((c) => c.conn_state === "REJ").map((c) => c["id.orig_h"]);
    }

    console.log(tekshiruv(soc.net.flows(soc.net.sample()), 2));
  solution: |
    type Conn = { "id.orig_h": string; "id.resp_h": string; "id.resp_p": number; conn_state: string };

    function tekshiruv(conn: Conn[], chegara: number): string[] {
      const juft = new Map<string, Set<string>>();
      for (const c of conn) {
        if (!["S0", "REJ", "RSTOS0", "SH"].includes(c.conn_state)) continue;
        const set = juft.get(c["id.orig_h"]) ?? new Set<string>();
        set.add(`${c["id.resp_h"]}:${c["id.resp_p"]}`);
        juft.set(c["id.orig_h"], set);
      }
      return [...juft].filter(([, s]) => s.size >= chegara).map(([ip]) => ip).sort();
    }

    console.log(tekshiruv(soc.net.flows(soc.net.sample()), 2));
  solutionNotes: |
    - `Set` bir xil juftlikka qayta urinishni bitta sanaydi: o'chiq serverga qayta ulanayotgan ilova skaner emas.
    - `SF` va o'rnatilgan holatlar sanalmaydi.
    - Natija nomzodlar ro'yxati. Zaiflik skaneri va monitoring ham shunday ko'rinadi, ular alohida tor istisno bilan boshqariladi.
    - Faqat bitta port bo'ylab ko'p manzil va bitta manzilda ko'p port ikkalasi ham shu sanoqqa tushadi.
  checklist:
    - "faqat muvaffaqiyatsiz holatlar sanaladi"
    - "takror urinish bir marta sanaladi"
    - "chegara `>=` bilan"
    - "natija tartiblangan va takrorsiz"
---

## Muammo

Tergovchida uch kunlik tarmoq trafigi bor: yuzlab gigabayt. Savol: "`ws-101` o'tgan seshanba kuni qaysi serverlar bilan gaplashgan va qaysi fayllarni olgan?" Paketlarni ko'rib chiqish mumkin emas, saqlash qimmat, shifrlangan qism esa baribir o'qilmaydi. Kerak bo'lgani **paketlardan olingan tuzilgan jurnal**: har ulanish bir qator, har DNS so'rov bir qator, har HTTP tranzaksiya bir qator. Zeek shu ishni qiladi. Lekin uning qatorlarini noto'g'ri o'qish (masalan `S0` ni "bloklangan" deb) xulosani butunlay o'zgartiradi.

## Asosiy g'oya

### Zeek nima

Zeek passiv tarmoq analizatori: trafikni kuzatib, protokollarni tahlil qiladi va turlicha loglar yozadi. Signature asosidagi IDS'dan (44-dars) farqi: u faqat "yomon" narsani emas, **ko'rgan hamma ulanishni** yozadi. Shuning uchun u tergov va hunting uchun ma'lumot manbai.

Asosiy loglar:

| Log | Nima beradi |
|---|---|
| `conn.log` | har ulanish: kim, kimga, holat, hajm, davomiylik |
| `dns.log` | so'rov, turi, javob kodi va javoblar |
| `http.log` | metod, host, URI, User-Agent, holat kodi, hajmlar (faqat ochiq HTTP) |
| `ssl.log` | TLS handshake metadata: versiya, `server_name` |
| `files.log` | tarmoqda ko'rilgan fayllar: turi, hajmi, yetishmagan baytlar |
| `weird.log`, `notice.log` | protokol g'ayritabiiyligi va skriptlar xabarlari |
| `capture_loss.log` | sensor yo'qotishini baholash |

Har yozuvda `uid` bor. Bitta TCP yoki UDP ulanishga tegishli barcha loglar bir xil `uid` bilan bog'lanadi.

## Chuqurroq: conn.log

### Asosiy maydonlar

`ts`, `uid`, `id.orig_h` / `id.orig_p` (ulanishni boshlagan tomon), `id.resp_h` / `id.resp_p` (javob beruvchi), `proto`, `service` (aniqlangan ilova protokoli), `duration`, `orig_bytes`, `resp_bytes`, `conn_state`, `history`, `orig_pkts`, `resp_pkts`, `missed_bytes`. `orig` va `resp` manba va maqsad emas, **boshlovchi va javob beruvchi**: serverdan qaytgan bayt ham `resp_bytes` ga yoziladi.

### conn_state

| Qiymat | Ma'nosi |
|---|---|
| `S0` | urinish ko'rildi, javob yo'q |
| `S1` | ulanish o'rnatildi, yopilmadi |
| `SF` | o'rnatildi va normal yopildi |
| `REJ` | urinish rad etildi |
| `S2`, `S3` | o'rnatilgan, bir tomon yopishga urindi, ikkinchisi javob bermadi (mos ravishda boshlovchi, javob beruvchi) |
| `RSTO`, `RSTR` | o'rnatilgan ulanishni boshlovchi yoki javob beruvchi `RST` bilan uzdi |
| `RSTOS0`, `RSTRH` | `SYN` dan keyin boshlovchi `RST`; javob beruvchining `SYN-ACK` idan keyin `RST`, `SYN` ko'rinmagan |
| `SH`, `SHR` | `SYN` yoki `SYN-ACK` dan keyin `FIN`, qarshi tomon ko'rinmagan |
| `OTH` | `SYN` ko'rilmagan, oraliqdan boshlangan trafik |

Qiymatni o'qishda sensor nimani ko'rganini esda tuting. Asimmetrik marshrutda javob boshqa yo'ldan ketsa, sog'lom ulanish `S0` yoki `SH` bo'lib ko'rinadi. `OTH` ko'pincha sensor ulanish o'rtasidan boshlaganini bildiradi.

### history

`history` harflar ketma-ketligi: `s` `SYN`, `h` `SYN-ACK`, `a` toza `ACK`, `d` ma'lumot, `f` `FIN`, `r` `RST`, `c` buzuq checksum, `g` bo'shliq (content gap), `t` qayta yuborilgan ma'lumot, `w` nol oyna. Katta harf boshlovchi, kichik harf javob beruvchi. `ShADadFf`: boshlovchi `SYN`, javob `SYN-ACK`, `ACK`, boshlovchi ma'lumot, javob `ACK` va ma'lumot, ikki tomon `FIN`.

### Protokol loglarining asosiy maydonlari

`dns.log` da `query`, `qtype_name`, `rcode_name`, `answers`, `rtt` (javob kechikishi) va `rejected` bor. Javobsiz so'rovda `rcode` maydonlari bo'sh qoladi: bu `NXDOMAIN` emas. `NXDOMAIN` "bunday nom yo'q" degan javob, javobsizlik esa hech narsa demaydi.

`http.log` da `method`, `host`, `uri`, `referrer`, `user_agent`, `status_code`, `request_body_len`, `response_body_len` va bitta ulanishdagi tranzaksiyalarni sanaydigan `trans_depth` bor. Bitta ulanishda o'nlab so'rov ketishi mumkin: `conn.log` da bitta qator, `http.log` da o'ntasi. `user_agent` va `host` mijoz yuborgan matn, ya'ni ishonchsiz kirish: ularni log injection nuqtai nazaridan ham ehtiyotkor ko'rsating (16-dars).

`files.log` da `fuid` (fayl identifikatori), `source`, `mime_type`, `filename`, `seen_bytes`, `total_bytes`, `missing_bytes` bor. `md5`, `sha1`, `sha256` maydonlari tegishli hash analizatori yoqilganda to'ladi; Zeek'ning `hash-all-files` siyosat skripti uchalasini yoqadi. `mime_type` kontent bo'yicha aniqlanadi, kengaytma bo'yicha emas, lekin u ham taxmin: `jpg` nomli bajariladigan fayl chiqishi mumkin, shuning uchun turi va nomi mos kelmasligini tekshiring.

### conn.log dan hajm o'qish

`orig_bytes` boshlovchi yuborgan ilova ma'lumoti. Ichki mijozdan tashqi manzilga `orig_bytes` katta, `resp_bytes` kichik bo'lsa, bu yuklash (upload), teskarisi yuklab olish. `duration` uzun va hajm kichik bo'lsa, uzoq ochiq kanal (keep-alive, VPN yoki boshqaruv kanali) bo'lishi mumkin. Bu belgilar 48-49 darslarda aniqlash qoidasiga aylanadi.

`missed_bytes` noldan katta bo'lsa, hisoblangan hajm ham, fayl ham to'liq emas. Kattaliklarni solishtirishdan oldin shu ustunga qarang.

### weird va notice

`weird.log` protokol qoidasiga zid yoki kutilmagan narsalarni yozadi (masalan noto'g'ri uzunlik yoki tartibsiz handshake). Bitta yozuv odatda shovqin, lekin yangi turdagi yoki bitta hostda keskin ko'paygan yozuvlar qarashga arziydi: sabab buzuq dastur, sozlash xatosi yoki yashirin kanal bo'lishi mumkin. `notice.log` esa skriptlar "odam ko'rsin" deb chiqargan xabarlar, ya'ni alertga eng yaqin qatlam. Ikkalasini ham SIEM'da alohida manba sifatida kuzating va eng ko'p takrorlanadigan turlarni bir marta ko'rib, keraksizini filtrlang.

### Zeek va boshqa manbalar

Zeek host ichini ko'rmaydi: qaysi jarayon ulanishni ochganini EDR yoki auditd aytadi (13 va 53-darslar). Proxy logi esa HTTPS'da to'liq URL'ni (agar TLS'ni ochsa) va foydalanuvchi nomini beradi, Zeek odatda faqat manzil va SNI'ni. Uchalasini vaqt va manzil bo'yicha ulaganda "kim, qaysi dastur, qayerga, qancha" savoliga to'liq javob chiqadi. Bitta manbaning yo'qligi javobda ochiq yozilishi kerak.

## Misol: bitta capture, beshta log

> **Ta'lim maqsadida.** Bu yerda tarmoq loglari sintetik trafikdan olinadi. Real DNS va HTTP loglari xodimning qaysi saytlarga kirganini ko'rsatadi: ularni faqat tizim egasi bergan vakolat, aniq maqsad va zarur hajm doirasida yig'ing va o'qing (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

`soc.net.zeek` Zeek'ning **kichik modeli**: maydon nomlari o'xshash, lekin hamma maydon yo'q, `uid` qiymatlari va holat mashinasi haqiqiy Zeek bilan bir xil deb tekshirilmagan.

```soc run
const z = soc.net.zeek(soc.net.sample());
soc.table(z.conn, ["id.resp_h", "id.resp_p", "service", "conn_state", "history", "resp_bytes"]);
soc.table(z.dns, ["query", "rcode_name", "answers"]);
soc.table(z.http, ["method", "host", "uri", "status_code", "response_body_len"]);
soc.table(z.ssl, ["server_name", "client_version", "offered_alpn", "ech"]);
soc.table(z.files, ["name", "mime", "size", "complete"]);
```

```text
 id.resp_h    | id.resp_p | service | conn_state | history  | resp_bytes
--------------+-----------+---------+------------+----------+------------
 10.20.10.10  | 53        | dns     | SF         | Dd       | 51
 203.0.113.80 | 80        | http    | SF         | ShADadFf | 3907
 203.0.113.90 | 443       | ssl     | RSTO       | ShADaR   | 0
 10.20.10.10  | 53        | dns     | SF         | Dd       | 40
 10.20.20.11  | 23        | -       | REJ        | Sr       | 0
 10.20.20.12  | 3389      | -       | S0         | S        | 0
 query                  | rcode_name | answers
------------------------+------------+------------------
 files.example.net      | NOERROR    | ["203.0.113.80"]
 yoq-bunday.example.org | NXDOMAIN   | []
 method | host              | uri        | status_code | response_body_len
--------+-------------------+------------+-------------+-------------------
 GET    | files.example.net | /tarif.txt | 200         | 3840
 server_name       | client_version | offered_alpn | ech
-------------------+----------------+--------------+-------
 api.avtopark.test | TLS 13         | h2,http/1.1  | false
 name      | mime       | size | complete
-----------+------------+------+----------
 tarif.txt | text/plain | 3840 | true
```

Olti ulanishdan to'rttasida xizmat tanildi (uch xil: `dns`, `http`, `ssl`), ikkitasida `-` (ma'lumot uzatilmagani uchun). `ssl.log` faqat handshake boshidagi `ClientHello` ko'rganini beradi; haqiqiy Zeek'da `version`, `cipher`, `established` kabi maydonlar ham bor, laboratoriyaning `client_version` va `offered_alpn` maydonlari esa o'z nomlashi.

### uid va uid'lararo bog'lanish

Bitta ulanishning hamma yozuvini `uid` beradi. DNS va undan keyingi HTTP esa turli ulanishlar:

```soc run
const N = soc.net;
const z = N.zeek(N.sample());
const h = z.http[0];
const b = N.byUid(z, h.uid);
console.log(`uid bo'yicha: conn=${b.conn.conn_state}, http=${b.http.length}, files=${b.files[0].name}, dns=${b.dns.length}`);
const nom = z.dns.find((d) => d.answers.includes(h["id.resp_h"]) && d["id.orig_h"] === h["id.orig_h"] && h.ts - d.ts >= 0 && h.ts - d.ts < 60);
console.log(`DNS bilan bog'lash: ${nom?.query} -> ${h["id.resp_h"]} -> ${h.method} ${h.uri}`);
console.log(`orada ${(h.ts - nom!.ts).toFixed(3)} s`);
```

```text
uid bo'yicha: conn=SF, http=1, files=tarif.txt, dns=0
DNS bilan bog'lash: files.example.net -> 203.0.113.80 -> GET /tarif.txt
orada 0.103 s
```

Zanjir: nom so'raldi, javob manzili olindi, 0.1 soniyada shu manzildan fayl so'raldi. Bog'lanish **mos keldi**, isbotlanmadi: bitta IP ortida ko'p nom bo'lishi mumkin. HTTPS'da `ssl.log` ning `server_name` i yordam beradi.

### Savolga javob: `ws-101` kimlar bilan gaplashdi

Muammodagi savol uch qadamda javoblanadi. Birinchi, `conn.log` da `id.orig_h` `ws-101` manzili bo'lgan qatorlar va kunlik oraliq: manzil, port, hajm, holat. Ikkinchi, `dns.log` va `ssl.log` dan har manzilga nom beriladi. Uchinchi, `files.log` dan shu ulanishlarga tegishli fayllar `uid` bilan olinadi. Javobda har manzil uchun "bildim" (nom va hajm bor), "taxmin" (nom vaqt bo'yicha bog'landi) va "bilmayman" (shifrlangan yoki DNS kesh orqali so'ralmagan) ajratiladi.

Kesh muhim: mijoz nomni bir marta so'rab, soatlab keshdan foydalanadi, shuning uchun ulanishga DNS so'rovi topilmasligi odatiy. IP'ga to'g'ridan-to'g'ri ulanish esa (DNS'siz yangi tashqi manzil) alohida qaraladigan belgi, lekin yakka o'zi hukm emas.

### Muvaffaqiyatsiz urinishlar to'plami

Skanerlashga o'xshash iz: bitta host ko'p manzilga ulanmoqchi bo'ladi va javob olmaydi yoki rad etiladi.

```soc run
const N = soc.net;
const T = soc.time.parse("2026-03-03T08:00:00Z");
const tekshir = (dst: string, port: number, i: number, answer: "none" | "reject" | "accept") =>
  N.packet.conversation({ t: T + i, src: "10.20.10.103", dst, sport: 45000 + i, dport: port, answer });
const pk = [
  ...["10.20.20.20", "10.20.20.30", "10.20.20.31", "10.20.20.40"].flatMap((d, i) => [22, 3389].flatMap((p, k) => tekshir(d, p, i * 2 + k, k ? "none" : "reject"))),
  ...tekshir("10.20.20.20", 443, 20, "accept"),
];
const holat: Record<string, number> = {};
for (const c of N.flows(pk)) holat[c.conn_state] = (holat[c.conn_state] ?? 0) + 1;
console.log(holat);
```

```text
{
  "REJ": 4,
  "S0": 4,
  "SF": 1
}
```

To'rtta `REJ`, to'rtta `S0`, bitta `SF`. Bu yerda muhim narsa bitta qator emas, **to'plam**: qisqa vaqtda turli manzil va portga muvaffaqiyatsiz urinish. `ws-103` IT administrator stansiyasi, u inventarizatsiya skanerini ishlatishi mumkin, shuning uchun to'plam hukm emas, savol.

### Mashq: muvaffaqiyatsiz juftliklar

```soc run
type Conn = { "id.orig_h": string; "id.resp_h": string; "id.resp_p": number; conn_state: string };

function tekshiruv(conn: Conn[], chegara: number): string[] {
  // TODO: muvaffaqiyatsiz holatlar, noyob juftliklar, manba bo'yicha
  return conn.filter((c) => c.conn_state === "REJ").map((c) => c["id.orig_h"]);
}

console.log(tekshiruv(soc.net.flows(soc.net.sample()), 2));
```

```soc test
const c = (src: string, dst: string, port: number, state: string) => ({ "id.orig_h": src, "id.resp_h": dst, "id.resp_p": port, conn_state: state });
const scan = [c("10.20.10.103", "10.20.20.20", 22, "REJ"), c("10.20.10.103", "10.20.20.30", 22, "S0"), c("10.20.10.103", "10.20.20.31", 22, "RSTOS0"), c("10.20.10.103", "10.20.20.40", 22, "SH")];
check("to'rt juftlikka urinish topiladi", () => tekshiruv(scan, 4).join() === "10.20.10.103");
check("chegaradan kam bo'lsa bo'sh", () => tekshiruv(scan, 5).length === 0);
check("bitta manzilga qayta urinish bir marta sanaladi", () => tekshiruv(Array.from({ length: 20 }, () => c("10.20.10.7", "10.20.20.20", 443, "S0")), 2).length === 0);
check("o'rnatilgan ulanishlar sanalmaydi", () => tekshiruv([1, 2, 3, 4].map((p) => c("10.20.10.8", "10.20.20.20", p, ["SF", "S1", "RSTO", "RSTR"][p - 1])), 1).length === 0);
check("ikki manba alifbo tartibida", () => tekshiruv([...scan, c("10.20.10.101", "10.20.20.11", 23, "REJ"), c("10.20.10.101", "10.20.20.12", 3389, "S0")], 2).join() === "10.20.10.101,10.20.10.103");
check("sample capture'da bitta manba", () => tekshiruv(soc.net.flows(soc.net.sample()), 2).join() === "10.20.10.101");
```

## Hunting savollari loglarga

conn.log ustida boshlang'ich savollar: qaysi ichki host eng ko'p noyob tashqi manzilga ulandi; qaysi ulanish eng uzoq davom etdi; `S0` va `REJ` ulushi kimda keskin oshdi; `service` `-` bo'lib, hajmi katta ulanishlar qaysilar (tanilmagan protokol). `dns.log` uchun 46-darsdagi savollar. Har savol avval odatdagi (baseline) javobi bilan solishtiriladi: bir kunlik katta qiymat o'zi anomaliya emas (29-dars).

## Sensor sog'lig'i

Zeek loglari sukut saqlasa, uch narsani tekshiring: sensor jarayoni ishlayaptimi, interfeysga trafik kelyaptimi (hajm odatdagidek) va `capture_loss.log` yo'qotish ko'rsatmayaptimi. Tarmoq o'zgarishidan keyin (yangi VLAN, yangi switch, bulutga ko'chirish) SPAN sozlamasini qayta tekshiring: sensor bir bo'lim uchun ko'r bo'lib qolgani faqat hodisadan keyin ma'lum bo'lishi mumkin. Yaxshi amaliyot har sensor uchun sinov ulanishi: ma'lum manzilga davriy so'rov va uning logda paydo bo'lishini tekshiradigan alert.

## Zeek'ni joriy etishda qarorlar

Uch qaror natijani belgilaydi. Sensor qayerda turishi: internet chegarasi tashqi aloqani, server segmenti oldidagi nuqta admin yo'llarini ko'radi (44-darsdagi joylashuv jadvali shu yerda ham amal qiladi). Qaysi loglar SIEM'ga borishi: `conn.log` hajmi eng katta, shuning uchun narx va foydani hisoblang (21-dars). Qancha saqlash: xulosa loglari uzoq, batafsil protokol loglari qisqaroq. Fayl ajratishni (file extraction) sukut bo'yicha yoqmang: ajratilgan fayllar nozik ma'lumot va zararli baytlar ombori bo'lib qoladi, kirish va tozalash qoidasisiz bu yangi xavf.

### Loglarni birga o'qish

Bitta log kam gapiradi. Odatiy yo'l: `conn.log` dan shubhali ulanishni toping, uning `uid` qiymati bo'yicha `http.log`, `ssl.log` yoki `files.log` dagi mos qatorni oching, keyin o'sha hostning shu vaqt atrofidagi `dns.log` so'rovlarini ko'ring. Mos qator yo'qligi ham ma'lumot: protokol tanilmagan, shifrlangan yoki sensor paket yo'qotgan bo'lishi mumkin. Qaysi biri ekanini tekshirmasdan "ilova trafigi bo'lmagan" deb yozmang.

## Qachon qo'llamaslik kerak

**Zeek'ni bloklash vositasi sifatida ko'rmang.** U passiv; to'xtatish firewall, IPS yoki host ishi.

**Shifrlangan trafikda tarkib kutmang.** `http.log` faqat ochiq (yoki sensor oldida shifri ochilgan) trafikni ko'radi.

**Loglar bo'sh bo'lsa "hodisa yo'q" demang.** Avval sensor yo'qotishi, joylashuvi va ishlayotganini tekshiring (30-dars).

**Hamma narsani cheksiz saqlamang.** DNS va HTTP loglari shaxsiy xatti-harakatni ko'rsatadi; saqlash muddati va kirish huquqini belgilang (20-21 darslar).

**`uid` ni tashqi identifikator sifatida ishlatmang.** U bitta Zeek o'rnatilishi ichidagi belgi; boshqa manba bilan `uid` bo'yicha bog'lab bo'lmaydi.

## Amalda nima qilish kerak

- Sensor qaysi segmentlarni ko'rishini yozib qo'ying va `capture_loss` ni monitoringga qo'shing.
- Loglarni JSON ko'rinishida SIEM'ga yuboring va maydon nomlarini normallashtiring (24-dars).
- Hunting uchun savollar: yangi tashqi manzil, noodatiy port, katta `orig_bytes`, uzoq `duration`, ko'p `S0`.
- `files.log` dagi hash uchun hash hisoblash skripti yoqilganini va `missing_bytes` qiymatini tekshiring.
- Tergovda DNS, conn va proxy'ni vaqt va manzil bo'yicha ulang va "mos keldi" bilan "isbotlandi" ni ajrating.

## Xulosa

- Zeek har ulanishni yozadi, shuning uchun u tergov ma'lumoti; signature alerti emas.
- `orig` va `resp` boshlovchi va javob beruvchi; `conn_state` va `history` sensor ko'rgan narsani aytadi.
- Bitta ulanish loglari `uid` bilan, turli ulanishlar manzil, mijoz va vaqt bilan bog'lanadi.
- Muvaffaqiyatsiz urinishlar to'plami savol beradi, javobni aktiv roli va egasi beradi.
- Sensor yo'qotishi bo'lsa, manfiy xulosa zaiflashadi.
