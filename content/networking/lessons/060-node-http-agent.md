---
n: 60
slug: node-http-agent
title: "Node.js HTTP klient: keep-alive Agent, pool, ECONNRESET va socket hang up"
summary: "Node.js http.Agent qanday ishlaydi: ulanishlar puli (sockets, freeSockets, requests), maxSockets navbati, lifo rejalashtirish va v22 dagi default qiymatlar. Server idle timeout'i klientnikidan qisqa bo'lgan klassik poyga holati: server FIN yuborgan paytda klient shu ulanishda yangi so'rov yozadi va RST oladi. Xato nega 'read ECONNRESET' yoki 'socket hang up' bo'lib chiqishi, req.reusedSocket, Node klienti va serveridagi himoyalar (Keep-Alive tavsiyasi, agentKeepAliveTimeoutBuffer, keepAliveTimeoutBuffer), poyga oynasi kengligi RTT ga tengligi, to'g'ri timeout juftligi va qayta urinish qoidalari. Real tcpdump bilan isbot, modelda poyga oynasini o'lchash."
duration: 55
sources:
  - id: node-http
    note: "http.Agent konstruktori (keepAlive, keepAliveMsecs, maxSockets, maxFreeSockets, scheduling, timeout), agent.getName, http.globalAgent (keep-alive va 5 soniya timeout, v19 dan), server.keepAliveTimeout (5000), keepAliveTimeoutBuffer (v22.19.0 dan, 1000), headersTimeout, requestTimeout; Node.js v22 hujjati va shu mashinadagi v22.23.5 bilan solishtirilgan"
  - id: node-errors
    note: "Umumiy tizim xatolari ro'yxati: ECONNRESET (peer ulanishni majburan yopdi, http va net da tez-tez uchraydi), EPIPE, ETIMEDOUT"
  - id: rfc9112
    note: "9.3.1 (ulanish istalgan vaqtda yopilishi mumkin, qayta urinish shartlari), 9.5 (server idle timeout, klient yangi so'rov yuborayotganda server ulanishni yopishi), 9.6 (Connection: close va TCP reset muammosi)"
quiz:
  - q: "Servisingiz har tunda 2-3 daqiqa tinch turgandan keyingi birinchi so'rovda ba'zan 'read ECONNRESET' oladi, req.reusedSocket true, qayta urinsa o'tadi. tcpdump'da klientning so'rov segmentiga serverdan RST qaytgani ko'rinadi. Eng ehtimolli sabab nima?"
    options:
      - "Server ortiqcha yuklangan va tinch davrdan keyin yangi ulanishlarni rad etyapti"
      - "Server bo'sh ulanishni yopgan, klient FIN kelmasdan unga so'rov yozgan"
      - "DNS javobi tunda eskirib qolgan va klient so'rovni noto'g'ri IP'ga yuboryapti"
      - "TCP keepalive probe'lari serverga yetmay, klient ulanishni o'zi reset qilyapti"
    answer: 1
    explain: "RST faqat yopilgan (yoki mavjud bo'lmagan) socket'ga ma'lumot kelganda qaytadi. reusedSocket true: so'rov pool'dan olingan eski ulanishda ketgan. Yangi ulanishlarni rad etish connect bosqichida ECONNREFUSED beradi, noto'g'ri IP esa umuman boshqa xato. Keepalive probe'lari bu holatda ishtirok etmaydi: ulanish idle'da bo'lgan va server uni ilova darajasida yopgan."
  - q: "Server Keep-Alive tavsiyasi yubormaydi va idle ulanishni 5000 ms dan keyin yopadi. Klient-server RTT 100 ms. Agent'ning timeout qiymati qaysi biri xavfsiz?"
    options:
      - "5000 ms: ikki tomonda timeout teng bo'lsa, poyga yuzaga kelmaydi"
      - "5100 ms: server timeout'iga bitta RTT qo'shib, kechikishni qoplash"
      - "6000 ms: klient serverdan keyinroq yopsa, FIN bemalol yetib keladi"
      - "4000 ms: server timeout'idan RTT va zaxira qadar qisqaroq"
    answer: 3
    explain: "Xavfli oyna server yopishidan RTT oldin boshlanib, FIN klientga yetguncha davom etadi. Klient ulanishni server yopishidan kamida RTT oldin o'zi yopishi kerak, shuning uchun C <= T - RTT va yana zaxira. 5000, 5100 va 6000 hammasi oyna ichiga yoki undan keyinga tushadi: klient server yopgandan keyin ham ulanishni pool'da saqlaydi."
  - q: "Server idle ulanishga FIN yubordi va FIN klientga yetib keldi. Shundan keyin klient Agent orqali yangi so'rov yubordi. Node.js v22.23.5 da nima bo'ladi?"
    options:
      - "ECONNRESET: Agent FIN kelganini bilmaydi va so'rovni shu socket'ga yozadi"
      - "So'rov shu socket'da o'tadi: half-close serverga javob qaytarishga ruxsat beradi"
      - "Agent bu socket'ni so'rovdan oldin pool'dan chiqarib, yangi ulanish ochadi"
      - "EPIPE: FIN kelgan socket'ga yozib bo'lmaydi va so'rov darhol xato oladi"
    answer: 2
    explain: "FIN kelgan socket'da o'qish tugaganligi (EOF) kutilayotgan o'qish sifatida ko'rinadi. Agent socket'ni berishdan oldin hasPendingRead tekshiradi va 'zaharlangan' socket'ni yo'q qiladi. Faqat FIN hali yo'lda bo'lgan oyna xavfli. ECONNRESET va EPIPE shu oynada yoki xato ulanishlarda chiqadi."
  - q: "new http.Agent({ keepAlive: true, maxSockets: 2 }) orqali bir vaqtda 6 ta so'rov yuborildi. Server har biriga 100 ms da javob beradi. Nima kuzatiladi?"
    options:
      - "6 ta TCP ulanish ochiladi, lekin bir vaqtda faqat 2 tasi ma'lumot uzatadi"
      - "2 ta ulanish ochiladi, 4 ta so'rov navbatda kutib, ularni qayta ishlatadi"
      - "2 ta so'rov bajariladi, qolgan 4 tasi esa darhol ECONNREFUSED bilan tugaydi"
      - "6 ta ulanish ochiladi, keyin ortiqchalari maxFreeSockets bo'yicha yopiladi"
    answer: 1
    explain: "maxSockets har origin uchun bir vaqtdagi socket sonini cheklaydi, ortiqcha so'rovlar agent.requests navbatida kutadi va bo'shagan socket'ga o'tadi. Xato bermaydi. Laboratoriyada shunday: 12 so'rov 2 ta ulanishda, umumiy vaqt 600 ms."
  - q: "To'lov provayderiga POST /charges yuborildi, 'socket hang up' (ECONNRESET), req.reusedSocket true. Servis avtomatik qayta yuborishi kerakmi?"
    options:
      - "Ha: reusedSocket true bo'lsa, so'rov serverga yetmagan va takrorlash xavfsiz"
      - "Yo'q: socket hang up so'rov bajarilganini bildiradi, Idempotency-Key ham yordamsiz"
      - "Faqat idempotent bo'lsa (Idempotency-Key): server so'rovni ko'rgan bo'lishi mumkin"
      - "Ha, lekin avval agent.destroy() qilib, so'rovni yangi ulanishda yuborish shart"
    answer: 2
    explain: "RFC 9112 9.3.1 qayta urinish shartlarini HTTP semantikasiga (idempotent metodlar) havola qiladi. Poyga holatida odatda server so'rovni ko'rmagan, lekin 'socket hang up' server so'rovni qabul qilib, javob berishdan oldin yopilganda ham chiqadi. POST uchun Idempotency-Key kabi mexanizmsiz qayta yuborish ikki marta to'lovga olib kelishi mumkin."
  - q: "Quyidagilardan qaysi biri to'g'ri? 'new http.Agent()' va 'http.globalAgent' (Node.js v22)"
    options:
      - "Ikkalasida ham keepAlive true va socket timeout bir xil, ya'ni 5000 ms"
      - "new Agent() da keepAlive false, globalAgent'da esa true va timeout 5000 ms"
      - "Ikkalasida ham keepAlive false: ulanishni faqat fetch() qayta ishlata oladi"
      - "new Agent() da keepAlive true, maxSockets 1; globalAgent'da keepAlive false"
    answer: 1
    explain: "Hujjatga ko'ra yangi Agent'da keepAlive default false, maxSockets Infinity. globalAgent esa v19 dan keep-alive yoqilgan va timeout 5 soniya. Shu sababli http.get() ni agent bermasdan chaqirsangiz ulanish qayta ishlatiladi, new http.Agent() ni sozlamasdan ishlatsangiz yo'q."
task:
  title: "Poyga oynasini hisoblash: xavfsiz klient timeout'i"
  prompt: |
    Server idle ulanishni oxirgi javobidan `T` ms keyin yopadi (FIN yuboradi) va Keep-Alive tavsiyasini yubormaydi. Bir tomonga kechikish `d` ms (RTT = 2d). Klient Agent'i bo'sh ulanishni pool'da `C` ms ushlaydi: ulanish javob kelganidan keyin `gap < C` bo'lsa qayta ishlatiladi, aks holda yopiladi.

    `maxSafeClientTimeout(T, d)` funksiyasini yozing: u eng katta butun `C` ni qaytaradi, shunda hech bir `gap < C` uchun so'rov poyga oynasiga tushmaydi (server yopgan, FIN esa klientga hali yetmagan).

    Oyna chegarasini modeldagi qoidadan o'zingiz topasiz: so'rov serverga javobdan `d` ms keyin yuborilgan bo'lsa ham u serverga `2d + gap` ms da yetadi. Testlar javobingizni `net.Sim` da to'liq tekshiradi: `C` da bitta ham xato yo'q, `C + 1` da kamida bitta xato bor.
  lang: ts
  starter: |
    // T - server idle timeout (ms), d - bir tomonga kechikish (ms).
    function maxSafeClientTimeout(T: number, d: number): number {
      // TODO: poyga oynasi gap ning qaysi qiymatlarida boshlanadi?
      return T;
    }

    console.log(maxSafeClientTimeout(200, 20));
    console.log(maxSafeClientTimeout(5000, 50));
  solution: |
    // T - server idle timeout (ms), d - bir tomonga kechikish (ms).
    function maxSafeClientTimeout(T: number, d: number): number {
      // gap da yuborilgan so'rov serverga javobdan 2d + gap ms keyin yetadi.
      // Server T da yopgan bo'lsa (2d + gap >= T), so'rov RST oladi: xavfli oyna gap >= T - 2d.
      // Klient gap < C bo'lgandagina ulanishni ishlatadi, demak C <= T - 2d xavfsiz.
      return T - 2 * d;
    }

    console.log(maxSafeClientTimeout(200, 20));
    console.log(maxSafeClientTimeout(5000, 50));
  solutionNotes: |
    - Javob serverdan `t0` da chiqadi, klientga `t0 + d` da yetadi, klient `gap` ms kutadi va so'rov yozadi. So'rov serverga `t0 + d + gap + d` da yetadi.
    - Server `t0 + T` da yopadi. So'rov shu paytga yoki undan keyin yetsa (`2d + gap >= T`), server kernel'i RST qaytaradi. Demak xavfli `gap` lar `T - 2d` dan boshlanadi.
    - Xavfli oyna `T - 2d <= gap <= T` oraliqda: yuqori chegarada FIN klientga yetib kelib, klient ulanishni pool'dan chiqaradi. Oyna kengligi `2d`, ya'ni RTT ga teng.
    - Klient ulanishni faqat `gap < C` uchun ishlatadi, shuning uchun `C = T - 2d` xavfsiz va `C + 1` birinchi xavfli `gap` ni ichiga oladi. Amalda zaxira ham qoldiring: kechikish o'zgaradi, server taymeri va klient taymeri bir xil soatda emas.
  checklist:
    - "Poyga oynasi serverning yopish vaqtidan RTT oldin boshlanishi hisobga olingan"
    - "Qaytarilgan C butun son, C+1 da xato paydo bo'ladi"
    - "Funksiya turli T va d qiymatlarida (masalan 300 va 50) ham to'g'ri"
    - "Javob T dan kichik va RTT ga bog'liq"
---

## Muammo

Mikroservis boshqa servisga `http.get()` orqali so'rov yuboradi. Kunduzi hammasi ishlaydi. Kechasi trafik daqiqasiga bir-ikki so'rovga tushganda logda ba'zan `Error: socket hang up` yoki `Error: read ECONNRESET` paydo bo'ladi. Odatda bu tinch turgandan keyingi birinchi so'rovda sodir bo'ladi, qayta urinsangiz o'tadi. Server logida hech qanday xato yo'q, so'rov unga umuman yetmagandek. Yuk oshganda xatolar yo'qoladi, yuk past bo'lganda ko'payadi, bu esa odatiy tasavvurga zid.

Bu xatoni `try/catch` va `retry` bilan yopib qo'yish oson, lekin sababi tushunilmasa, xuddi shu muammo boshqa joyda (to'lov so'rovi, webhook) qaytadi va u yerda qayta yuborish xavfli. Sabab ikki taymerning kelishmasligida: ulanish pulida saqlanayotgan bo'sh socket'ni server o'zi yopadi, klient esa buni hali bilmaydi.

## Asosiy g'oya

### Nega pool kerak

Yangi HTTP so'rov uchun yangi TCP ulanish ochish kamida bitta RTT ketadi (3-way handshake, 40-darsda batafsil), TLS bo'lsa yana bir-ikki RTT. Ulanishni qayta ishlatish bu narxni olib tashlaydi, shuningdek TCP'ning congestion window'i ham qizib qolgan bo'ladi. Node.js'da buni `http.Agent` qiladi. U har origin (`host:port:localAddress`, shuni `agent.getName()` qaytaradi) uchun uch narsani saqlaydi:

- `agent.sockets`: hozir so'rov bajarayotgan socket'lar;
- `agent.freeSockets`: so'rov tugagan, qayta ishlatishga tayyor ulanishlar (faqat `keepAlive: true` bo'lsa);
- `agent.requests`: socket kutayotgan so'rovlar navbati (`maxSockets` to'lganda).

Sozlamalar va shu mashinadagi Node.js v22.23.5 default qiymatlari (hujjat va `node -e` bilan tekshirilgan):

| Sozlama | Default | Ma'nosi |
|---|---|---|
| `keepAlive` (new Agent) | `false` | har so'rovdan keyin ulanish yopiladi |
| `http.globalAgent` | keepAlive `true`, timeout `5000` ms | v19 dan, `http.get()` agent'siz shuni ishlatadi |
| `maxSockets` | `Infinity` | origin uchun bir vaqtdagi socket soni |
| `maxFreeSockets` | `256` | pool'da saqlanadigan bo'sh socket soni |
| `scheduling` | `'lifo'` | bo'sh socket tanlashda eng oxirgi ishlatilgani |
| `keepAliveMsecs` | `1000` | TCP keepalive'ning boshlang'ich kechikishi |
| `timeout` | yo'q | socket idle timeout |

`lifo` ataylab tanlangan: past yukda doim bitta (eng yangi ishlatilgan) socket olinadi, qolganlari idle'da qolib yopiladi. Hujjat shuni aytadi: past tezlikda `lifo` serverning idle timeout'i bilan yopilgan socket'ni tanlash xavfini kamaytiradi.

### Uchta "keep-alive"

Bu so'z uch xil narsaga aytiladi. `Connection: keep-alive` HTTP header'i ulanish so'rovdan keyin ochiq qolishini bildiradi (HTTP/1.1'da default). `agent.keepAlive` Node'ning pul siyosati: ochiq ulanishni saqlaydimi yoki yopadimi. TCP keepalive (`SO_KEEPALIVE`, 47-darsda batafsil) esa ikkala tomon tirikligini tekshiradigan probe'lar. Agent pul'dagi socket'larga TCP keepalive'ni yoqadi, lekin probe'lar yuborilishi uchun uzoq idle kerak. Server ilova darajasida ulanishni o'zi yopsa, probe hech narsani o'zgartirmaydi.

### Poyga holati

HTTP'da serverga idle ulanishni yopish huquqi berilgan va talab qilinadigan timeout uzunligi yo'q (RFC 9112 9.5). Server oxirgi javobdan `T` ms keyin FIN yuboradi. FIN yo'lda ketayotgan vaqtda klient shu ulanishni pool'dan olib, so'rov yozishi mumkin:

```mermaid
sequenceDiagram
    participant C as Klient pool
    participant S as Server
    S->>C: javob (ulanish idle boshlandi)
    Note over S: T ms idle, server yopadi
    S->>C: FIN
    C->>S: so'rov (FIN hali yetib kelmagan)
    S-->>C: RST (socket yopilgan)
    Note over C: ECONNRESET, reusedSocket = true
```

Server kernel'i yopilgan socket'ga ma'lumot kelganini ko'rib RST qaytaradi. RFC 9112 aynan shu holatni 9.5 da tasvirlaydi: klient yangi so'rov boshlagan vaqtda server ulanishni "idle" deb yopadi. Bu xato emas, protokol ruxsat bergan hodisa, shuning uchun uni faqat timeout juftligini to'g'ri tanlab kamaytirish mumkin, to'liq yo'q qilib bo'lmaydi.

## Chuqurroq: timeout'lar juftligi va Node himoyalari

### Server tomoni

`server.keepAliveTimeout` Node v22 da default 5000 ms (v27 dan boshlab default 65000 ms ga o'zgartirilgan, shuning uchun o'z versiyangiz hujjatiga qarang). v22.19.0 dan `server.keepAliveTimeoutBuffer` (default 1000 ms) qo'shilgan: haqiqiy socket timeout'i `keepAliveTimeout + keepAliveTimeoutBuffer`, ya'ni 6000 ms. Hujjat sababini aytadi: ECONNRESET xatolarini kamaytirish. Javobda esa faqat tavsiya: `Keep-Alive: timeout=5` (millisekund 1000 ga bo'linib butun songa tushiriladi). Shu mashinada olingan javob header'lari: `connection: keep-alive`, `keep-alive: timeout=5`.

Bu tavsiya majburiyat emas. Ko'p load balancer va proxy uni yubormaydi (masalan, idle timeout'i faqat sozlamada yashaydi), shuning uchun klient timeout'ni hujjatdan yoki sinovdan bilishi kerak.

### Klient tomoni

Node klienti uch himoya qatlamiga ega (v22.23.5 manba kodi va hujjat bo'yicha):

1. **Tavsiyaga hurmat.** Javobda `Keep-Alive: timeout=N` bo'lsa, Agent bo'sh socket'ni `N * 1000 - agentKeepAliveTimeoutBuffer` ms dan keyin yopadi (buffer default 1000 ms). `timeout=5` uchun 4 soniya. Shu mashinada o'lchandi: 3.5 s da bo'sh socket pool'da bor edi, 4.2 s da yo'q. Tavsiya `timeout=1` bo'lsa, farq nolga tushadi va Agent ulanishni umuman saqlamaydi.
2. **Pending read tekshiruvi.** Pool'dan socket berishdan oldin Agent `hasPendingRead` bilan tekshiradi: FIN yoki ma'lumot kelib turgan bo'lsa, socket "zaharlangan" deb yopiladi. Natijada FIN klientga yetib kelgan bo'lsa, yangi so'rov yangi ulanishda ketadi.
3. **Free socket xatosi.** Pool'dagi socket'da kutilmagan xato bo'lsa, u pool'dan chiqariladi.

Demak ochiq qolgan oyna faqat FIN yo'lda bo'lgan vaqt: server yopgan paytdan FIN klientga yetguncha, ya'ni bir tomonlama kechikish `d`. Lekin so'rov ham serverga `d` da yetgani uchun poyga oynasi ikki tomonlama: klient yozgan so'rov server yopganidan keyin yetsa RST olinadi. Oyna kengligi RTT ga teng. Modelda buni quyida o'lchaymiz.

### Xato qanday ko'rinadi

Bir xil sababdan ikki xil xabar chiqishi mumkin, farq paket darajasida:

| Xabar | Nima bo'ldi | Paket |
|---|---|---|
| `socket hang up` (`code: ECONNRESET`) | ulanish javob kelmasdan FIN bilan yopildi | server FIN yubordi, javob yo'q |
| `read ECONNRESET` (`syscall: read`) | RST keldi | server RST yubordi |

Ikkalasida ham `err.code === 'ECONNRESET'`. `req.reusedSocket` so'rov pool'dagi eski ulanishda ketgani haqida xabar beradi: bu poyga gumonini tasdiqlaydigan eng arzon belgi. RFC 9112 9.3.1 ulanish istalgan vaqtda yopilishi mumkinligini va qayta urinish shartlarini HTTP semantikasi hujjatiga havola qilishini aytadi: idempotent metodlar (GET, PUT, DELETE) qayta yuborilishi mumkin, POST esa o'zi emas.

## Misol: poyga oynasi va real ushlash

### Modelda poyga oynasi

Bir tomonga kechikish 20 ms (RTT 40 ms), server idle ulanishni 200 ms dan keyin yopadi. Klient pool'dagi ulanishdan turli paytlarda foydalanadi. Modelda yopilgan socket'ga ma'lumot kelganda RST qaytishini qo'lda yozamiz (modelda orphan socket yo'q), qolgani TCP modelining o'zi:

```net run
// Server T ms jim turgan ulanishni yopadi (end -> FIN). Klient pool'dagi ulanishni t ms da qayta ishlatadi.
const T = 200, D = 20; // server idle timeout, bir tomonga link kechikishi (ms)

function trial(t: number) {
  const sim = new net.Sim({ seed: 1 });
  const cl = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const sv = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
  const sw = sim.switch("sw");
  sim.connect(cl, sw, { delay: D / 2 });
  sim.connect(sv, sw, { delay: D / 2 });
  let finAt = 0;
  sv.tcp.listen(80, (c) => {
    let closed = false, idle: number | undefined;
    const arm = () => { sim.cancel(idle); idle = sim.after(T, () => { closed = true; finAt = sim.now; c.end(); }); };
    c.on("data", () => {
      if (closed) return c.reset();   // yopilgan socket'ga ma'lumot kelsa kernel RST yuboradi (modelda qo'lda)
      c.write(100); arm();
    });
  }, { delayedAck: false });
  const c = cl.tcp.connect("10.0.0.3", 80, { delayedAck: false });
  let got = 0, result = "";
  c.on("data", (n) => { got += n; });
  c.on("state", (s) => { if (s === "ESTABLISHED") c.write(100); });
  sim.at(t, () => {
    if (c.state !== "ESTABLISHED") { result = "pool'da yo'q: yangi ulanish"; return; }
    got = 0; c.write(100);
  });
  sim.run({ until: t + 400 });
  return { finAt, result: result || (c.error ? "XATO " + c.error : got > 0 ? "javob keldi" : "?") };
}
const F = trial(1e9).finAt; // server FIN yuborgan vaqt
const rows = [];
for (let off = -60; off <= 60; off += 10) rows.push({ "t - FIN (ms)": off, "klient so'rov vaqti": F + off, natija: trial(F + off).result });
console.log("server FIN yubordi: t=" + F + " ms, bir tomonga kechikish " + D + " ms");
net.table(rows);
```

```text
server FIN yubordi: t=300 ms, bir tomonga kechikish 20 ms
 t - FIN (ms) | klient so'rov vaqti | natija
--------------+---------------------+-----------------------------
 -60          | 240                 | javob keldi
 -50          | 250                 | javob keldi
 -40          | 260                 | javob keldi
 -30          | 270                 | javob keldi
 -20          | 280                 | XATO ECONNRESET
 -10          | 290                 | XATO ECONNRESET
 0            | 300                 | XATO ECONNRESET
 10           | 310                 | XATO ECONNRESET
 20           | 320                 | XATO ECONNRESET
 30           | 330                 | pool'da yo'q: yangi ulanish
 40           | 340                 | pool'da yo'q: yangi ulanish
 50           | 350                 | pool'da yo'q: yangi ulanish
 60           | 360                 | pool'da yo'q: yangi ulanish
```

Jadvalni o'qing. Server FIN'ni 300 ms da yuboradi. 270 ms va undan oldin yuborilgan so'rov serverga FIN yuborilishidan oldin yetadi, server uni qayta ishlaydi (va taymerni yangilaydi). 280 ms dan 320 ms gacha so'rov serverga FIN'dan keyin yetadi yoki FIN klientga yetmasdan yuboriladi: RST va ECONNRESET. 330 ms dan boshlab FIN klientga yetib bo'lgan: klient ulanishning holati `CLOSE-WAIT` ekanini ko'radi va yangisini ochadi, xato yo'q. Xato oynasi 40 ms, ya'ni RTT ga teng.

### Klient timeout'i nechta bo'lishi kerak

Endi klient Agent'ini ham sozlaymiz: bo'sh ulanishni javob kelganidan `C` ms keyin o'zi yopadi. Har `C` uchun 100 dan 300 ms gacha barcha `gap` larni sinaymiz va nechtasida xato chiqishini sanaymiz:

```net run
// Klient pool'dagi bo'sh ulanishni C ms dan keyin o'zi yopadi; server T ms dan keyin. Qaysi C xavfsiz?
const T = 200, D = 20; // server idle timeout, bir tomonga kechikish (ms)

function fails(C: number, gap: number): boolean {
  const sim = new net.Sim({ seed: 1 });
  const cl = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const sv = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
  const sw = sim.switch("sw");
  sim.connect(cl, sw, { delay: D / 2 });
  sim.connect(sv, sw, { delay: D / 2 });
  sv.tcp.listen(80, (c) => {
    let closed = false, idle: number | undefined;
    c.on("data", () => {
      if (closed) return c.reset();
      c.write(100);
      sim.cancel(idle);
      idle = sim.after(T, () => { closed = true; c.end(); });
    });
  }, { delayedAck: false });
  const c = cl.tcp.connect("10.0.0.3", 80, { delayedAck: false });
  let responses = 0;
  c.on("state", (s) => { if (s === "ESTABLISHED") c.write(100); });
  c.on("data", () => {
    if (++responses > 1) return;
    // javob keldi: ulanish pool'ga qaytdi. Keyingi so'rov gap ms dan keyin, lekin C dan keyin socket yopiladi.
    sim.after(gap, () => { if (gap < C && c.state === "ESTABLISHED") c.write(100); });
  });
  sim.run({ until: 2000 });
  return c.error === "ECONNRESET";
}
const rows = [];
for (const C of [220, 200, 180, 170, 150]) {
  let bad = 0, n = 0;
  for (let gap = 100; gap <= 300; gap++) { n++; if (fails(C, gap)) bad++; }
  rows.push({ "klient C (ms)": C, "server T - C": T - C, "xato beradigan gap'lar": `${bad} / ${n}` });
}
net.table(rows);
```

```text
 klient C (ms) | server T - C | xato beradigan gap'lar
---------------+--------------+------------------------
 220           | -20          | 41 / 201
 200           | 0            | 40 / 201
 180           | 20           | 20 / 201
 170           | 30           | 10 / 201
 150           | 50           | 0 / 201
```

Klient `C` ni server `T = 200` dan katta yoki teng qilsa, `gap` ning 40 yoki 41 ta qiymatida xato chiqadi. `C = 180` va `170` da oyna qisqaradi, lekin yo'qolmaydi. Faqat `C = 150` da xato nolga tushadi. Shartni ayniqsa aniq ko'rsak: `C <= T - RTT = 200 - 40 = 160`. Shu sababli to'g'ri qoida "klient timeout'i server timeout'idan kamida RTT qadar qisqa bo'lsin va yana zaxira bo'lsin". Zaxira kerak, chunki ikki taymer ikki mashinada, RTT esa o'zgaradi.

### Real ushlash

Modelni haqiqiy Linux bilan solishtiramiz. Ikki network namespace veth bilan ulangan (`l60c`: `192.0.2.1`, `l60s`: `192.0.2.2`). Serverda `keepAliveTimeout = 200`, `keepAliveTimeoutBuffer = 0` va u Keep-Alive tavsiyasini yubormaydi (`Connection` header qo'lda berilgan). Klient `new http.Agent({ keepAlive: true })`, tavsiya yo'q, shuning uchun timeout ham yo'q. Server FIN'ni klientga yetkazmaydigan qilish uchun serverning chiqish yo'liga FIN bayrog'li paketlarni tashlaydigan `nft` qoidasi qo'yildi: bu "FIN hali yo'lda" holatini aniq takrorlaydi. Klient 400 ms kutib, ikkinchi so'rov yuboradi:

```bash
ip netns exec l60s nft add table ip l60
ip netns exec l60s nft add chain ip l60 out '{ type filter hook output priority 0; policy accept; }'
ip netns exec l60s nft add rule ip l60 out tcp flags \& fin == fin drop
ip netns exec l60c tcpdump -i v60c -nn -l -ttt 'tcp port 8060' &
ip netns exec l60c node race.mjs
```

```text
so'rov 1 status 200 reusedSocket false
so'rov 2 ERROR ECONNRESET "read ECONNRESET" syscall read reusedSocket true
so'rov 3 status 200 reusedSocket false
 00:00:00.000000 IP 192.0.2.1.55874 > 192.0.2.2.8060: Flags [S], seq 1924027945, length 0
 00:00:00.000016 IP 192.0.2.2.8060 > 192.0.2.1.55874: Flags [S.], seq 2918167730, ack 1924027946, length 0
 00:00:00.000010 IP 192.0.2.1.55874 > 192.0.2.2.8060: Flags [.], ack 1, length 0
 00:00:00.001410 IP 192.0.2.1.55874 > 192.0.2.2.8060: Flags [P.], seq 1:65, ack 1, length 64
 00:00:00.000015 IP 192.0.2.2.8060 > 192.0.2.1.55874: Flags [.], ack 65, length 0
 00:00:00.005947 IP 192.0.2.2.8060 > 192.0.2.1.55874: Flags [P.], seq 1:103, ack 65, length 102
 00:00:00.000016 IP 192.0.2.1.55874 > 192.0.2.2.8060: Flags [.], ack 103, length 0
 00:00:00.407028 IP 192.0.2.1.55874 > 192.0.2.2.8060: Flags [P.], seq 65:129, ack 103, length 64
 00:00:00.000040 IP 192.0.2.2.8060 > 192.0.2.1.55874: Flags [R], seq 2918167833, length 0
 00:00:00.001161 IP 192.0.2.1.55890 > 192.0.2.2.8060: Flags [S], seq 1589857920, length 0
```

Birinchi so'rov odatdagidek o'tadi. Server ulanishni 200 ms idle'dan keyin yopdi (server FIN'i `nft` tomonidan tashlangani uchun ushlashda ko'rinmaydi). Klient 407 ms dan keyin xuddi shu ulanishga ikkinchi so'rov (`seq 65:129`) yozdi va 40 mikrosekunddan keyin RST oldi. Node bu RST'ni `read ECONNRESET` deb, `reusedSocket: true` bilan beradi. Uchinchi so'rov yangi portdan (`55890`) yangi handshake bilan o'tdi. Xuddi shu skriptning `agent` ini `{ keepAlive: true, timeout: 150 }` bilan almashtirsak (150 ms < 200 ms - RTT), RST soni nolga tushadi: Agent bo'sh socket'ni 150 ms da o'zi yopadi.

Haqiqiy tarmoqda FIN tashlanmaydi, lekin u yo'lda `d` vaqt yuradi: bu oynada klientning so'rovi bilan serverning FIN'i bir-birini kesib o'tadi. Bu oyna mikrosekundlardan millisekundlargacha, ya'ni tarmoq RTT'iga teng.

### Pool'ning o'zi

Pool sozlamalari nimaga ta'sir qilishini o'lchaymiz. 6 ta bir vaqtdagi so'rovni ikki marta takrorlaymiz (jami 12), server har biriga 100 ms da javob beradi:

```bash
ip netns exec l60c node pool.mjs
```

```text
new Agent() (keepAlive: false)     so'rov: 12  TCP ulanish: 12  eng ko'p band socket: 6  eng uzun navbat: 0  pool'da bo'sh: 0  vaqt: 200 ms
new Agent({ keepAlive: true })     so'rov: 12  TCP ulanish:  6  eng ko'p band socket: 6  eng uzun navbat: 0  pool'da bo'sh: 6  vaqt: 200 ms
keepAlive, maxSockets: 2           so'rov: 12  TCP ulanish:  2  eng ko'p band socket: 2  eng uzun navbat: 4  pool'da bo'sh: 2  vaqt: 600 ms
```

`keepAlive: false` har so'rovga yangi ulanish ochadi. `keepAlive: true` ikkinchi raundda 6 ta bo'sh ulanishni qayta ishlatadi. `maxSockets: 2` ulanishlarni 2 tagacha tushiradi, lekin so'rovlar navbatda kutgani uchun umumiy vaqt 600 ms ga cho'zildi: har 100 ms da 2 ta so'rov. Bu `maxSockets` ning narxi: orqada qolgan so'rovlar `agent.requests` da turadi va ilova taymeri ketayotgan bo'lsa, ular so'rov ko'rinishidagi timeout bilan tugaydi.

Shuningdek serverning socket'ni yopish usuli ikki xil xato beradi: server so'rov kelganda `socket.destroy()` qilsa (FIN, javobsiz) klient `socket hang up` oladi, `socket.resetAndDestroy()` qilsa (RST) `read ECONNRESET`. Ikkalasida ham `code === 'ECONNRESET'`.

### Mashq: xavfsiz timeout'ni hisoblash

Mashqda yuqoridagi model bilan topilgan qonuniyatni formulaga aylantirasiz. Funksiya `T` va `d` bo'yicha klient Agent'ining eng katta xavfsiz timeout'ini qaytarishi kerak. Starter xavfli javob (`T`) qaytaradi.

```net run
// T - server idle timeout (ms), d - bir tomonga kechikish (ms).
function maxSafeClientTimeout(T: number, d: number): number {
  // TODO: poyga oynasi gap ning qaysi qiymatlarida boshlanadi?
  return T;
}

console.log(maxSafeClientTimeout(200, 20));
console.log(maxSafeClientTimeout(5000, 50));
```

```net test
// Etalon: modelda C ni sinash. gap < C bo'lgan so'rov serverga 2d + gap da yetadi.
function __fails(T: number, D: number, C: number, gap: number): boolean {
  const sim = new net.Sim({ seed: 1 });
  const cl = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const sv = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
  const sw = sim.switch("sw");
  sim.connect(cl, sw, { delay: D / 2 });
  sim.connect(sv, sw, { delay: D / 2 });
  sv.tcp.listen(80, (c) => {
    let closed = false, idle: number | undefined;
    c.on("data", () => {
      if (closed) return c.reset();
      c.write(100);
      sim.cancel(idle);
      idle = sim.after(T, () => { closed = true; c.end(); });
    });
  }, { delayedAck: false });
  const c = cl.tcp.connect("10.0.0.3", 80, { delayedAck: false });
  let responses = 0;
  c.on("state", (s) => { if (s === "ESTABLISHED") c.write(100); });
  c.on("data", () => {
    if (++responses > 1) return;
    sim.after(gap, () => { if (gap < C && c.state === "ESTABLISHED") c.write(100); });
  });
  sim.run({ until: T * 3 + 500 });
  return c.error === "ECONNRESET";
}
function __anyFail(T: number, D: number, C: number): boolean {
  for (let gap = Math.max(0, T - 2 * D - 6); gap < Math.min(C, T + 6); gap++) if (__fails(T, D, C, gap)) return true;
  return false;
}
const __cases: [number, number][] = [[200, 20], [300, 50], [120, 10]];
check("T=200, d=20 uchun javob 160", () => maxSafeClientTimeout(200, 20) === 160);
check("T=5000, d=50 uchun javob 4900", () => maxSafeClientTimeout(5000, 50) === 4900);
check("topilgan C da modelda xato yo'q (3 ta holat)", () => __cases.every(([T, d]) => !__anyFail(T, d, maxSafeClientTimeout(T, d))));
check("C + 1 da xato paydo bo'ladi (javob eng katta)", () => __cases.every(([T, d]) => __anyFail(T, d, maxSafeClientTimeout(T, d) + 1)));
check("kechikish oshsa xavfsiz timeout kamayadi", () => maxSafeClientTimeout(1000, 100) < maxSafeClientTimeout(1000, 10));
```

## Qachon qo'llamaslik kerak

**Pool'ni o'chirish yechim emas.** `agent: false` yoki `keepAlive: false` poygani yo'qotadi, lekin har so'rovga handshake (va TLS) qo'shadi, ephemeral port'larni TIME_WAIT bilan to'ldiradi (62-darsda batafsil). Tez-tez so'rovlar uchun pool juda foydali, shunchaki timeout juftligi to'g'ri bo'lishi kerak.

**Avtomatik retry'ni hammasiga qo'ymang.** `reusedSocket && ECONNRESET` bo'lganda GET'ni qayta yuborish ma'qul. POST'da esa serverning so'rovni qayta ishlab qo'ymaganiga kafolat yo'q: server so'rovni oldi, ishni bajardi, javob berishdan oldin ulanish uzildi. Idempotency-Key, yoki so'rov yuborilmaganini bilish (masalan, xato ulanish bosqichida) bo'lmasa, qayta yubormang.

**`maxSockets: Infinity` ni o'zgartirmaslik ham xavfli.** Yuk ko'tarilganda bir origin'ga minglab ulanish ochiladi: server `accept` navbati to'ladi (57-dars), ephemeral port'lar tugaydi. Pul'ni cheklasangiz, so'rovlar navbatda kutadi, bu yaxshiroq, lekin navbat uzunligini kuzatmasangiz kechikish yashirin o'sadi.

**Server timeout'ini oshirish ham, kamaytirish ham sehr emas.** Server tomonda `keepAliveTimeout` ni klientnikidan uzun qilish poygani oynasini kichraytiradi, lekin load balancer idle timeout'i (masalan, 60 soniya) o'rtada turgan bo'lsa, siz uning ustidan hukm qilmaysiz. Zanjirdagi har qatlamning idle timeout'ini ro'yxatga oling: klient < balancer < server tartibi kerak, ya'ni ulanishni birinchi bo'lib klient yopsin.

**`fetch` va `http.Agent` bir narsa emas.** Node'ning `fetch()` si undici'dan foydalanadi va u o'z ulanish pulini va timeout qoidalarini saqlaydi. Bu darsdagi sozlamalar `http`/`https` modullari uchun.

## Production'da

- **Poyga belgisi.** Xato `ECONNRESET`, `req.reusedSocket === true`, tinch vaqtda ko'proq. Logga `err.code`, `err.syscall` (`read` bo'lsa RST, `undefined` va "socket hang up" bo'lsa FIN) va `req.reusedSocket` ni yozing.
- **Timeout'larni ro'yxatga oling.** Server `keepAliveTimeout` (Node) yoki `keepalive_timeout` (nginx), balancer idle timeout'i, klient Agent `timeout`. Klientniki eng kichik bo'lsin, kamida RTT va zaxira qadar.
- **Klient Agent'i.** `new http.Agent({ keepAlive: true, timeout: <server T dan kichik>, maxSockets: <kerakli>, maxFreeSockets: <odatdagi parallelizm> })`. Server `Keep-Alive: timeout=N` yuborsa, Node uni hisobga oladi: server Node bo'lsa `keepAliveTimeout` ni aniq sozlang.
- **Ulanishlarni ko'rish.** `ss -tan state established '( dport = :443 )' | wc -l` bilan origin'ga ulanishlar soni, `ss -tno` bilan taymerlar. `agent.sockets`, `agent.freeSockets`, `agent.requests` uzunliklarini metrikaga chiqaring: `requests` o'sib borsa, `maxSockets` yetmayapti.
- **Qayta urinish.** Faqat idempotent so'rovlar va faqat `reusedSocket` bo'lganda bir marta, kichik jitter bilan. Qolganlari uchun Idempotency-Key.
- **Tarmoq darajasi.** `tcpdump -nn 'tcp[tcpflags] & tcp-rst != 0 and port 443'` RST manbasini ko'rsatadi: RST yuboruvchi IP shu yopayotgan tomon (server yoki oradagi balancer).

## Xulosa

- `http.Agent` har origin uchun `sockets`, `freeSockets` va `requests` saqlaydi. `new http.Agent()` da keepAlive o'chiq, `http.globalAgent` da yoqilgan va 5 soniya timeout.
- Idle ulanishni yopish huquqi serverda, klient buni FIN kelguncha bilmaydi: shu oynada yozilgan so'rov RST va `ECONNRESET` bilan tugaydi (`reusedSocket: true`).
- Oyna kengligi RTT ga teng, xavfsiz klient timeout'i `C <= T - RTT` va zaxira. Node serveri `Keep-Alive: timeout` yuboradi, klient esa undan `agentKeepAliveTimeoutBuffer` (1000 ms) ayirib ulanishni erta yopadi.
- `socket hang up` (FIN, javobsiz) va `read ECONNRESET` (RST) ikkalasi `ECONNRESET` kodi bilan keladi, farqini `tcpdump` ko'rsatadi.
- Qayta urinish faqat idempotent so'rovlar uchun xavfsiz. `maxSockets` navbat yaratadi: `agent.requests` uzunligi kuzatilishi kerak.
