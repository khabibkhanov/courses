---
n: 57
slug: backlog
title: "Backlog: SYN queue va accept queue"
summary: "Server ilovasi accept() chaqirguncha kernel ulanishlarni ikki navbatda ushlaydi: SYN queue (handshake tugamagan) va accept queue (tayyor, lekin olinmagan). listen(backlog), net.core.somaxconn va tcp_max_syn_backlog navbat uzunligini qanday belgilaydi, navbat to'lganda SYN'lar nega jim tashlanadi va mijoz connect'i nega aynan 1, 2, 3 soniyada qayta uriniladi. Real ss -lnt (Recv-Q va Send-Q), nstat hisoblagichlari, tcpdump'dagi SYN qayta yuborishlari, simulyatorda listen backlog va synDrops, ss chiqishini tahlil qilish mashqi."
duration: 45
sources:
  - id: man-listen2
    note: "listen(2): backlog - to'liq o'rnatilgan, accept qilinmagan ulanishlar navbati uzunligi (Linux 2.2 dan); navbat to'lsa mijoz ECONNREFUSED olishi yoki so'rov e'tiborsiz qoldirilib keyingi urinish muvaffaqiyatli bo'lishi mumkin; backlog net.core.somaxconn bilan jim cheklanadi (standart 4096, Linux 5.4 dan oldin 128)"
  - id: ip-sysctl
    note: "tcp_max_syn_backlog (SYN_RECV holatidagi so'rovlar chegarasi, har listener uchun), somaxconn, tcp_syncookies, tcp_abort_on_overflow, tcp_syn_retries va tcp_syn_linear_timeouts (SYN qayta yuborish jadvali 1, 1, 1, 1, 1, 2, 4 soniya)"
  - id: man-tcp7
    note: "tcp(7): tcp_abort_on_overflow (standart o'chiq: portlash natijasidagi to'lib ketishdan ulanish tiklanadi), tcp_max_syn_backlog, tcp_syncookies"
quiz:
  - q: "`ss -lnt 'sport = :8080'` chiqishida `LISTEN 129 128 0.0.0.0:8080` ko'rinadi. Bu nimani bildiradi?"
    options:
      - "128 ta ulanish ilovada ochiq turibdi, 129-si esa RST bilan rad etilgan"
      - "Ilova hozir 129 ta ulanishga xizmat qilyapti, ruxsat etilgan chegara 128 ta"
      - "Accept queue to'lgan: 129 ta tayyor ulanish accept() ni kutib turibdi"
      - "SYN queue'da 129 ta yarim ochiq ulanish bor, uning chegarasi esa 128"
    answer: 2
    explain: "LISTEN socket'da Recv-Q - accept queue'dagi ulanishlar soni, Send-Q - navbat chegarasi (backlog). Linux navbatni backlog+1 gacha to'ldiradi, shuning uchun 129 va 128 to'lgan navbat belgisi. SYN queue bu ustunlarda ko'rinmaydi, ESTAB ulanishlar soni esa alohida hisoblanadi."
  - q: "Deploy paytida API'ga ulanish vaqtlari 1.0 s, 2.0 s va 3.0 s atrofida to'planib qoldi. Server CPU'si bo'sh, so'rovlarning o'zi tez. Eng ehtimoliy sabab?"
    options:
      - "DNS cache'dagi TTL tugab, har so'rov resolver javobini soniyalab kutyapti"
      - "TLS handshake sekin: sertifikat zanjirini tekshirish soniyalab vaqt olyapti"
      - "Load balancer round-robin bilan so'rovlarni sekin instance'larga yuboryapti"
      - "Accept queue to'lgan: SYN'lar tashlanib, mijoz ularni qayta yuboryapti"
    answer: 3
    explain: "Aniq 1 soniyaga karrali kechikish SYN qayta yuborish taymerining belgisi: Linux'da birinchi qayta yuborishlar 1 soniya oralig'ida (tcp_syn_linear_timeouts). DNS, TLS yoki balans kechikishlari bunday kvantlangan taqsimot bermaydi. Tasdiqlash: serverda `nstat` da ListenOverflows va ListenDrops o'sishi."
  - q: "Node.js serveri `server.listen(8080)` bilan ishga tushdi (standart backlog 511), `net.core.somaxconn` 128. Accept queue chegarasi qancha?"
    options:
      - "128: backlog somaxconn bilan jim cheklanadi"
      - "511: ilova bergan backlog somaxconn'dan ustun"
      - "639: kernel ikkala qiymatni qo'shib hisoblaydi"
      - "Chegarani tcp_max_syn_backlog qiymati belgilaydi"
    answer: 0
    explain: "listen(2) hujjatiga ko'ra backlog somaxconn'dan katta bo'lsa jim ravishda shu qiymatga tushiriladi. Xato yoki ogohlantirish yo'q, shuning uchun `ss -lnt` dagi Send-Q ni tekshirish kerak. tcp_max_syn_backlog boshqa navbatga (SYN_RECV) tegishli."
  - q: "Accept queue to'lib ketgan server uchun backlog'ni 65535 qildik (somaxconn ham oshirilgan), lekin ilova accept'ni sekin bajaryapti. Nima o'zgaradi?"
    options:
      - "Muammo hal bo'ladi: navbat endi to'lmaydi, shuning uchun ulanishlar tezroq qabul qilinadi"
      - "SYN'lar kamroq tashlanadi, lekin navbatda kutish oshadi, accept tezligi o'zgarmaydi"
      - "Server tezroq accept qila boshlaydi, chunki kernel uzun navbatni yuqori ustuvorlikda ko'radi"
      - "Hech narsa o'zgarmaydi: kernel 4096 dan katta backlog qiymatini umuman e'tiborga olmaydi"
    answer: 1
    explain: "Backlog burst'ni yutadi, lekin accept tezligini oshirmaydi. Navbat doimiy o'ssa, ulanish accept bo'lguncha kutadi, mijoz esa o'z timeout'ini allaqachon o'tkazib yuborgan bo'lishi mumkin (ilova eskirgan ulanishni qabul qilib, foydasiz ish qiladi). Sabab ilovada (event loop band, worker yetmaydi): shuni tuzatish kerak."
  - q: "`tcp_abort_on_overflow=1` qo'yildi. Accept queue to'lganda mijozlar nimani ko'radi?"
    options:
      - "Avvalgidek: SYN jim tashlanadi, mijoz uni qayta yuborib keyinroq ulanadi"
      - "Hech narsa sezmaydi: kernel backlog'ni avtomatik ravishda kattalashtiradi"
      - "Ulanish reset qilinadi: mijoz xato oladi, qayta yuborish bilan tiklanmaydi"
      - "Server navbatdagi eng eski ulanishni yopib, o'rniga yangisini qabul qiladi"
    answer: 2
    explain: "Standart (0) holatda to'lib ketish portlash natijasi bo'lsa, ulanish qayta urinishlar bilan tiklanadi. 1 bo'lganda kernel ulanishni reset qiladi: burst'larda mijozlar darhol xato oladi. Bu fail-fast kerak bo'lgan tizimlarda ma'noli, lekin odatda load balancer retry siyosati bilan birga o'ylab qo'llanadi."
  - q: "Simulyatorda 20 ta mijoz bir vaqtda `listen(8080, onConn, { backlog: 8 })` ga ulanmoqda: 12 tasi birinchi urinishda sig'madi, lekin `synDrops` 16 chiqdi. Nega 12 emas?"
    options:
      - "Simulyator xatosi: synDrops aslida rad etilgan mijozlar sonini sanashi kerak edi"
      - "synDrops har tashlangan SYN'ni sanaydi: qayta yuborishda yana 4 tasi sig'madi"
      - "Har tashlangan mijozda SYN ham, unga mos SYN-ACK ham sanaladi, 4 tasi yo'lda qolgan"
      - "Yo'ldagi router ham 4 ta SYN'ni tashlagan va ular umumiy hisobga qo'shib yuborilgan"
    answer: 1
    explain: "Birinchi to'lqinda 8 ta mijoz o'tadi, 12 tasi tashlanadi. 1 soniyadan keyin 12 ta SYN qayta keladi: navbat bo'shagani uchun yana 8 tasi o'tadi, 4 tasi yana tashlanadi (12+4=16). Qolgan 4 tasi 3 soniyada ulanadi. Hisoblagich paketlarni sanaydi, shuning uchun u mijozlar sonidan katta bo'lishi mumkin, xuddi Linux'dagi ListenDrops kabi."
task:
  title: "ss -lnt chiqishida to'lgan navbatlarni topish"
  prompt: |
    `fullQueues(output)` funksiyasini yozing. U `ss -tan` (yoki `ss -ltn`) chiqishi matnini oladi va accept queue to'lgan LISTEN socket'larning lokal manzillarini (`Local Address:Port` ustuni) kiritilgan tartibda massiv qilib qaytaradi.

    - Qator `LISTEN` bilan boshlansa, 2-ustun Recv-Q (accept queue'dagi ulanishlar), 3-ustun Send-Q (backlog), 4-ustun lokal manzil.
    - Navbat to'lgan hisoblanadi, agar Recv-Q qat'iy ravishda Send-Q dan katta bo'lsa (Linux navbatni backlog+1 gacha to'ldiradi).
    - Boshqa holatdagi (`ESTAB`, `TIME-WAIT` va h.k.) qatorlarni e'tiborsiz qoldiring: ularda Recv-Q va Send-Q bayt hisoblagichi, ma'nosi boshqa.
    - Sarlavha qatori va bo'sh qatorlar o'tkazib yuboriladi.

    Testlar shu mashinada olingan real chiqish va undan yasalgan variantlar ustida ishlaydi.
  lang: ts
  starter: |
    const sample = `State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
    LISTEN 5      4          127.0.0.1:9057       0.0.0.0:*           
    LISTEN 0      128        127.0.0.2:9058       0.0.0.0:*           
    ESTAB  0      0          127.0.0.1:9057     127.0.0.1:36658       
    ESTAB  6      0          127.0.0.2:9058     127.0.0.1:53494       
    ESTAB  0      0          127.0.0.1:53494    127.0.0.2:9058`;

    // accept queue to'lgan LISTEN socket'larning lokal manzillari
    function fullQueues(output: string): string[] {
      const full: string[] = [];
      for (const line of output.split("\n")) {
        const col = line.trim().split(/\s+/);
        if (col[0] !== "LISTEN") continue;
        // TODO: Recv-Q (col[1]) va Send-Q (col[2]) ni solishtiring
        full.push(col[3]);
      }
      return full;
    }

    console.log(fullQueues(sample));
  solution: |
    const sample = `State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
    LISTEN 5      4          127.0.0.1:9057       0.0.0.0:*           
    LISTEN 0      128        127.0.0.2:9058       0.0.0.0:*           
    ESTAB  0      0          127.0.0.1:9057     127.0.0.1:36658       
    ESTAB  6      0          127.0.0.2:9058     127.0.0.1:53494       
    ESTAB  0      0          127.0.0.1:53494    127.0.0.2:9058`;

    // accept queue to'lgan LISTEN socket'larning lokal manzillari
    function fullQueues(output: string): string[] {
      const full: string[] = [];
      for (const line of output.split("\n")) {
        const col = line.trim().split(/\s+/);
        if (col[0] !== "LISTEN") continue;
        if (Number(col[1]) > Number(col[2])) full.push(col[3]);
      }
      return full;
    }

    console.log(fullQueues(sample));
  solutionNotes: |
    - Ustunlarni bo'sh joy bo'yicha bo'lamiz: `ss` ustun kengliklarini tekislaydi, lekin ustun orasi har doim kamida bitta bo'shliq. Birinchi so'z holat, 2 va 3-ustun Recv-Q va Send-Q, 4-ustun lokal manzil.
    - Faqat `LISTEN` qatorlari tekshiriladi. ESTAB qatorida Recv-Q > Send-Q oddiy hol (ilova hali o'qimagan baytlar), shuning uchun holatni tekshirmasak noto'g'ri signal chiqadi.
    - Taqqoslash `>` bilan, `>=` bilan emas: backlog 4 bo'lganda Recv-Q 4 ga yetganda navbat hali yana bir ulanishni qabul qiladi, 5 bo'lganda esa to'lgan.
    - IPv6 manzillar (`[::]:8080`) bir token, shuning uchun bo'sh joy bo'yicha bo'lish ularga ham ishlaydi. Raqamlarni `Number(...)` bilan solishtiring, satr sifatida emas (`"9" > "10"` yolg'on bo'lib chiqadi).
  checklist:
    - "Faqat LISTEN qatorlari tekshiriladi, ESTAB qatorlari e'tiborsiz"
    - "Recv-Q va Send-Q son sifatida solishtiriladi"
    - "Shart `Recv-Q > Send-Q` (teng bo'lsa navbat hali to'lmagan)"
    - "Natija lokal manzillar massivi, kiritish tartibida"
---

## Muammo

Kechqurun deploy paytida 40 ta pod bir vaqtda qayta ishga tushadi va ularga yuzlab mijoz bir lahzada ulanadi. Monitoringda ko'rinadi: ba'zi ulanishlar aynan 1 soniyada, ba'zilari 3 soniyada o'rnatildi, bir qismi esa `ETIMEDOUT` bilan tugadi. Server CPU'si bo'sh, ilova loglarida xato yo'q, chunki bu so'rovlar ilovaga umuman yetmagan. Tarmoq paketlarni yo'qotmayapti ham: paketni tashlagan serverning o'zi, ilova ishga tushguncha kernel darajasida.

Savol: ilova `accept()` chaqirmagan paytda ulanish qayerda turadi va u joy to'lib qolsa nima bo'ladi? Javob ikki navbatda va ularning chegaralarida.

## Asosiy g'oya

### Ikki navbat

56-darsda ko'rdik: handshake'ni kernel bajaradi, `accept()` esa tayyor ulanishni olib beradi. Demak ulanish handshake tugagandan keyin ham ilova uni olguncha kernel xotirasida turishi kerak. Linux listening socket uchun ikkita navbat yuritadi:

1. **SYN queue** (yarim ochiq ulanishlar). Server SYN oldi va SYN-ACK yubordi, mijozning oxirgi ACK'i hali kelmagan. Bu ulanishlar `SYN_RECV` holatida. Navbat uzunligini `net.ipv4.tcp_max_syn_backlog` cheklaydi (kernel hujjatiga ko'ra bu har listener uchun chegara va u xotira hajmiga qarab o'sadi). SYN-ACK ga javob kelmasa, kernel uni `tcp_synack_retries` marta qayta yuboradi (standart 5).
2. **Accept queue** (to'liq o'rnatilgan, lekin hali `accept()` qilinmagan ulanishlar). Oxirgi ACK kelgach ulanish SYN queue'dan shu navbatga o'tadi va `accept()` uni birinchi bo'lib oladi. Navbat uzunligi: `listen(fd, backlog)` dagi `backlog` va `net.core.somaxconn` dan kichigi.

```mermaid
flowchart LR
    C["Mijoz"] -->|"SYN"| SQ["SYN queue (SYN_RECV)"]
    SQ -->|"ACK keldi"| AQ["Accept queue (ESTABLISHED)"]
    AQ -->|"accept()"| APP["Ilova"]
    SQ -.->|"to'lsa: SYN tashlanadi yoki syncookie"| X1["tcp_max_syn_backlog"]
    AQ -.->|"to'lsa: yangi SYN tashlanadi"| X2["min(backlog, somaxconn)"]
```

`listen(2)` hujjati backlog'ni aynan accept queue uzunligi deb ta'riflaydi (Linux 2.2 dan): bu to'liq o'rnatilgan, qabul qilinmagan ulanishlar soni, yarim ochiq so'rovlarniki emas. Yarim ochiqlar chegarasi alohida sysctl'da.

### Navbat to'lganda nima bo'ladi

`listen(2)` hujjati aytadi: navbat to'lganda mijoz `ECONNREFUSED` olishi mumkin yoki, agar protokol qayta yuborishni qo'llasa, so'rov e'tiborsiz qoldirilib, keyingi urinish muvaffaqiyatli bo'lishi mumkin. TCP uchun Linux ikkinchisini tanlaydi: SYN jim tashlanadi (RST yo'q), mijoz kernel'i esa SYN'ni qayta yuboradi. Mijoz ilovasi hech narsa sezmaydi, faqat `connect()` uzoqroq davom etadi. Bu xatti-harakatni `tcp_abort_on_overflow` boshqaradi: standart qiymat 0 (o'chiq), ya'ni ulanish tiklanishi mumkin. 1 bo'lsa kernel ulanishni reset qiladi, mijoz darhol xato oladi. Hujjat buni faqat to'liq ishonch bo'lganda yoqishni tavsiya qiladi.

### Nega aynan 1, 2, 3 soniya

Mijozning SYN'i javobsiz qolsa, kernel uni qayta yuboradi. Boshlang'ich timeout 1 soniya. Kernel hujjatiga ko'ra `tcp_syn_linear_timeouts` (standart 4) birinchi qayta yuborishlarni chiziqli qiladi: kutish vaqtlari 1, 1, 1, 1, 1, so'ngra 2, 4 soniya va hokazo. Shuning uchun SYN yo'qolgan ulanish 1, 2, 3 soniyada qayta uriniladi va muvaffaqiyatli bo'lsa, `connect()` shu soniyalardan biriga yaqin vaqtda qaytadi. Kechikishning "kvantlanishi" (1.0, 2.0, 3.0 s atrofida to'planish) SYN yo'qolishining deyarli aniq belgisi. `tcp_syn_retries` (standart 6) bilan birgalikda mijozning umumiy kutishi 131 soniyagacha cho'ziladi (56-dars), shundan keyin `ETIMEDOUT`.

## Chuqurroq: chegaralar va hisoblagichlar

### Navbat uzunligi kim bilan belgilanadi

| Parametr | Nimani cheklaydi | Qayerda belgilanadi |
|---|---|---|
| `listen(fd, backlog)` | accept queue | ilova (Node.js standarti 511) |
| `net.core.somaxconn` | accept queue yuqori chegarasi | sysctl (standart 4096, Linux 5.4 dan oldin 128) |
| `net.ipv4.tcp_max_syn_backlog` | SYN queue (SYN_RECV) | sysctl (xotiraga qarab, past chegara 128) |
| `net.ipv4.tcp_syncookies` | SYN queue to'lganda syncookie | sysctl (standart 1) |

Node.js hujjati ta'kidlaydi: haqiqiy uzunlikni OS belgilaydi (`tcp_max_syn_backlog` va `somaxconn` kabi sysctl orqali), `backlog` standarti 511 (512 emas). Ilova katta qiymat so'rasa va `somaxconn` kichik bo'lsa, kernel xato bermasdan kichikni oladi. Bu mashinada `listen(10000)` qilingan socket `ss -lnt` da `Send-Q 4096` ko'rsatdi (`somaxconn` 4096), `somaxconn` ni vaqtincha 128 ga tushirganda esa xuddi shu kod `Send-Q 128` berdi. SYN queue to'lganda `tcp_syncookies` yoqilgan bo'lsa, kernel syncookie yuboradi (40-darsda batafsil). Hujjatga ko'ra syncookie'lar yoqilganda SYN queue uchun mantiqiy chegara yo'q va `tcp_max_syn_backlog` e'tiborga olinmaydi (listen(2)), shuning uchun mijozni kutdiradigan asosiy joy accept queue.

### Navbat backlog+1 gacha to'ladi

`listen(4)` bilan ochilgan va hech qachon `accept()` chaqirmaydigan server bir vaqtda beshta ulanishni ushlab turdi (quyidagi real ishga tushirishda). Shuning uchun `ss -lnt` da "to'lgan" belgisi `Recv-Q == Send-Q` emas, `Recv-Q > Send-Q`. Bu bu mashinadagi kuzatuv: navbat to'lganini aniqlash uchun `Recv-Q > Send-Q` shartini ishlating.

### ss va hisoblagichlar

LISTEN holatidagi socket uchun `ss` ustunlari boshqacha ma'noga ega: Recv-Q - hozir accept queue'dagi ulanishlar, Send-Q - navbat chegarasi. Boshqa holatlarda bular bayt hisoblagichlari (o'qilmagan va yuborilgan, lekin tasdiqlanmagan baytlar). Kernel yig'indi hisoblagichlari `nstat` da (`/proc/net/netstat` dan): `TcpExtListenOverflows` (accept queue to'lgani uchun rad etilgan ulanish urinishlari) va `TcpExtListenDrops` (listener tomonidan tashlangan so'rovlar). Ikkalasi ham kumulativ, ahamiyati ularning **o'sishida**: bir daqiqada o'sgan bo'lsa, shu daqiqada mijozlar ulana olmagan.

## Misol: real navbat va simulyator

### Real Linux: accept qilmaydigan server

`srv.py` `listen(4)` qiladi va 6 soniya `accept()` chaqirmasdan uxlaydi. `cli.py` 10 ta non-blocking `connect` ochadi:

```python
import socket, time
s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
s.bind(("127.0.0.1", 9057)); s.listen(4)
time.sleep(6)   # accept() chaqirmaydi
```

```bash
nstat -az TcpExtListenOverflows TcpExtListenDrops      # boshida ikkalasi 0
python3 srv.py 4 6 &
python3 cli.py 10 3 &                                   # 10 ta non-blocking connect
sleep 1.5; ss -lnt 'sport = :9057'; nstat -az TcpExtListenOverflows TcpExtListenDrops
```

```text
State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
LISTEN 5      4          127.0.0.1:9057      0.0.0.0:*          
#kernel
TcpExtListenOverflows           10                 0.0
TcpExtListenDrops               10                 0.0
```

`Send-Q 4` - bizning `listen(4)`, `Recv-Q 5` - navbatda kutayotgan ulanishlar: 10 ta urinishdan 5 tasi o'tdi (`ss -tn` mijoz tomonda 5 ta `ESTAB` va 5 ta `SYN-SENT` ko'rsatdi), qolgan 5 tasi hali SYN-SENT'da. Hisoblagichlar 1.5 soniyada 10 ga chiqdi: 5 ta SYN ikki marta (birinchi urinish va 1 soniyadagi qayta yuborish) tashlandi. Qolgan mijozlar `SYN-SENT` holatida kutyapti. Ilova (server jarayoni) nima bo'layotganidan butunlay bexabar.

Endi server 2.5 soniyadan keyin `accept()` ni ishga tushiradi va navbatni bo'shatadi (`srv2.py`: `listen(4)`, `time.sleep(2.5)`, so'ngra `accept()` sikli), mijoz esa har `connect` qancha vaqtda tugaganini o'lchaydi. Bir vaqtda `tcpdump -i lo -nn -tt 'tcp port 9057 and tcp[tcpflags] & tcp-syn != 0'` SYN paketlarini yozadi:

```text
client 0: connect 0 ms
client 1: connect 0 ms
client 2: connect 0 ms
client 3: connect 0 ms
client 4: connect 0 ms
client 5: connect 3073 ms
client 6: connect 3073 ms
client 7: connect 3073 ms
client 8: connect 3073 ms
client 9: connect 3073 ms
```

Beshta mijoz darhol ulandi, qolgan beshtasi 3 soniyadan keyin. tcpdump'dan olingan SYN vaqtlari (soniya, birinchi SYN dan boshlab) tashlangan mijozlardan biri uchun, hammasida bir xil: `[0.0, 1.02, 2.05, 3.07]`. SYN 0, 1, 2 soniyada tashlandi (navbat hali to'la), server 2.5 soniyada navbatni bo'shatdi va 3 soniyadagi SYN o'tdi. Bu aynan kernel hujjatidagi chiziqli jadval: 1 soniya oraliq. Mijoz ilovasi uchun bu "connect 3 soniya oldi". Server tomonidagi sekin accept (2.5 soniya) mijozga to'liq 3 soniya bo'lib yetdi, ya'ni kechikish SYN qayta yuborish qadamiga qadar yaxlitlandi.

### Simulyator: SYN queue to'lishi

Simulyatorda `listen(port, onConn, { backlog })` va `synDrops` hisoblagichi bor. Model accept queue'ni alohida ushlamaydi: ulanish `ESTABLISHED` bo'lishi bilan `onConn` darhol chaqiriladi, `backlog` esa **handshake'i tugamagan** ulanishlar sonini cheklaydi (shuning uchun u real Linux'ning SYN queue'siga o'xshaydi, real accept queue to'lishini yuqoridagi real tajriba ko'rsatdi). Mijozlar serverdan 20 ms (ikki link, har biri 10 ms) uzoqlikda, shuning uchun handshake davomida ulanish navbatda turadi:

```net run
function burst(backlog: number, clients: number) {
  const sim = new net.Sim({ seed: 1 });
  const sw = sim.switch("sw");
  const srv = sim.host("server", { ip: "10.0.0.10/24" });
  sim.connect(srv, sw, { delay: 10 });
  const l = srv.tcp.listen(8080, () => {}, { backlog });
  const done: number[] = [];
  for (let i = 0; i < clients; i++) {
    const h = sim.host("c" + i, { ip: `10.0.0.${i + 20}/24` });
    sim.connect(h, sw, { delay: 10 });
    const c = h.tcp.connect("10.0.0.10", 8080);
    c.on("state", (s) => { if (s === "ESTABLISHED") done.push(sim.now); });
  }
  sim.run({ until: 10000 });
  done.sort((x, y) => x - y);
  const st = l.stats()!;
  return {
    backlog, clientlar: clients, synDrops: st.synDrops,
    "tez ulanganlar": done.filter((t) => t < 200).length,
    "oxirgi ulandi, ms": done[done.length - 1].toFixed(0),
  };
}
net.table([burst(128, 20), burst(8, 20), burst(2, 20)]);
```

```text
 backlog | clientlar | synDrops | tez ulanganlar | oxirgi ulandi, ms
---------+-----------+----------+----------------+-------------------
 128     | 20        | 0        | 20             | 80
 8       | 20        | 16       | 8              | 3040
 2       | 20        | 60       | 2              | 7040
```

Backlog 128 bo'lganda 20 mijozning hammasi bir zumda (80 ms ichida, bu ARP va handshake) ulandi, `synDrops` 0. Backlog 8 da faqat 8 tasi tez ulandi, qolganlari qayta yuborishlar bilan, oxirgisi 3 soniyadan keyin. Backlog 2 da oxirgi mijoz 7 soniyada ulandi. Model SYN'ni qayta yuborishni 1, 3, 7 soniyada qiladi (har gal kutish ikki baravar oshadi), real Linux'da esa kernel hujjatidagi jadval 1, 1, 1, 1, 1, 2, 4 soniya (yuqoridagi tcpdump'da dastlabki uchta qayta yuborish 1, 2, 3 soniyada). Modelda bu soddalashtirilgan: faqat kvantlanish va qayta urinish g'oyasini ko'rsatadi, aniq soniyalarni emas. Endi 20 mijozdan qanchasi qaysi to'lqinda ulanganini ko'ramiz:

```net run
// 20 mijoz bir vaqtda ulanadi, backlog = 8: ulanish vaqtlari taqsimoti
const sim = new net.Sim({ seed: 1 });
const sw = sim.switch("sw");
const srv = sim.host("server", { ip: "10.0.0.10/24" });
sim.connect(srv, sw, { delay: 10 });
const l = srv.tcp.listen(8080, () => {}, { backlog: 8 });
const times: number[] = [];
for (let i = 0; i < 20; i++) {
  const h = sim.host("c" + i, { ip: `10.0.0.${i + 20}/24` });
  sim.connect(h, sw, { delay: 10 });
  h.tcp.connect("10.0.0.10", 8080).on("state", (s) => {
    if (s === "ESTABLISHED") times.push(sim.now);
  });
}
sim.run({ until: 10000 });
const bucket = (t: number) => (t < 200 ? "0-200 ms" : t < 1500 ? "1.0-1.5 s" : t < 4000 ? "3.0-3.5 s" : "7 s");
const counts = new Map<string, number>();
for (const t of times) counts.set(bucket(t), (counts.get(bucket(t)) ?? 0) + 1);
net.table([...counts].map(([ulandi, mijozlar]) => ({ ulandi, mijozlar })));
console.log("synDrops:", l.stats()!.synDrops);
```

```text
 ulandi    | mijozlar
-----------+----------
 0-200 ms  | 8
 1.0-1.5 s | 8
 3.0-3.5 s | 4
synDrops: 16
```

8 + 8 + 4 = 20: har to'lqinda navbat sig'diradigan miqdor o'tadi, qolganlari keyingi qayta yuborishga qoladi. `synDrops` 16: 12 ta birinchi SYN (20 dan 8 ni ayirsak) va 1 soniyadagi qayta yuborishda yana 4 ta. Hisoblagich tashlangan **paketlarni** sanaydi, mijozlarni emas, shuning uchun u mijozlar sonidan katta bo'lishi mumkin: Linux'dagi `ListenDrops` ham shunday ishlaydi (real tajribada 5 ta mijoz ikki marta sanaldi: 10).

### Mashq: ss chiqishidan to'lgan navbatlarni topish

Monitoring skriptida `ss` chiqishidan "qaysi listener'ning accept queue'si to'lgan" degan savolga javob kerak. `fullQueues` funksiyasini yozing. Quyida shu mashinada olingan real chiqish: ikkita listener (biri `listen(4)` va to'lgan, ikkinchisi `listen(128)` va bo'sh), shuningdek `ESTAB` qatorlar, ulardan birida Recv-Q > Send-Q (ilova 6 bayt ma'lumotni hali o'qimagan).

```net run
const sample = `State  Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
LISTEN 5      4          127.0.0.1:9057       0.0.0.0:*           
LISTEN 0      128        127.0.0.2:9058       0.0.0.0:*           
ESTAB  0      0          127.0.0.1:9057     127.0.0.1:36658       
ESTAB  6      0          127.0.0.2:9058     127.0.0.1:53494       
ESTAB  0      0          127.0.0.1:53494    127.0.0.2:9058`;

// accept queue to'lgan LISTEN socket'larning lokal manzillari
function fullQueues(output: string): string[] {
  const full: string[] = [];
  for (const line of output.split("\n")) {
    const col = line.trim().split(/\s+/);
    if (col[0] !== "LISTEN") continue;
    // TODO: Recv-Q (col[1]) va Send-Q (col[2]) ni solishtiring
    full.push(col[3]);
  }
  return full;
}

console.log(fullQueues(sample));
```

```net test
check("real chiqishda faqat 9057 to'lgan", () => {
  const r = fullQueues(sample);
  return r.length === 1 && r[0] === "127.0.0.1:9057";
});
check("ESTAB qatoridagi Recv-Q > Send-Q e'tiborga olinmaydi", () => {
  const s = `State Recv-Q Send-Q Local Address:Port Peer Address:Port
ESTAB 9000 0 10.0.0.5:8080 10.0.0.9:51000
LISTEN 0 511 0.0.0.0:8080 0.0.0.0:*`;
  return fullQueues(s).length === 0;
});
check("teng bo'lsa (4 va 4) navbat hali to'lmagan", () => {
  const s = `State Recv-Q Send-Q Local Address:Port Peer Address:Port
LISTEN 4 4 127.0.0.1:9057 0.0.0.0:*`;
  return fullQueues(s).length === 0;
});
check("sonlar son sifatida solishtiriladi: 129 > 128 va 9 < 10", () => {
  const s = `State Recv-Q Send-Q Local Address:Port Peer Address:Port
LISTEN 129 128 0.0.0.0:8080 0.0.0.0:*
LISTEN 9 10 0.0.0.0:3000 0.0.0.0:*`;
  const r = fullQueues(s);
  return r.length === 1 && r[0] === "0.0.0.0:8080";
});
check("bir nechta to'lgan listener va IPv6 manzil, tartib saqlanadi", () => {
  const s = `State Recv-Q Send-Q Local Address:Port Peer Address:Port Process
LISTEN 1 0 [::]:443 [::]:*
LISTEN 0 4096 [::]:80 [::]:*
LISTEN 512 511 0.0.0.0:3000 0.0.0.0:*`;
  const r = fullQueues(s);
  return r.length === 2 && r[0] === "[::]:443" && r[1] === "0.0.0.0:3000";
});
```

Starter hamma LISTEN qatorlarini qaytaradi, shuning uchun bo'sh `127.0.0.2:9058` ham ro'yxatga tushadi. Shart qo'shing va bu real chiqishda to'g'ri ishlashiga ishonch hosil qiling.

## Qachon qo'llamaslik kerak

- **Backlog'ni katta qilish sekin accept'ni davolamaydi.** Navbat burst'ni yutadi, lekin ilovaning ulanishlarni olish tezligi o'zgarmaydi. Doimiy to'lib turgan navbat ilovada muammo borligini bildiradi: event loop band (59-dars), worker'lar yetmaydi, thread pool to'lgan. Backlog'ni oshirish kechikishni yashiradi va mijozlar eskirgan ulanishlarda ish qilib qoladi.
- **`tcp_abort_on_overflow=1` ni ko'r-ko'rona yoqmang.** U bir nechta soniyalik portlashni xatolarga aylantiradi. Hujjat ham uni faqat ishonchli bo'lganda yoqishni tavsiya qiladi. Fail-fast kerak bo'lsa (load balancer boshqa instance'ga o'tadigan holat), uni retry siyosati bilan birga ko'rib chiqing.
- **`somaxconn`ni faqat sysctl bilan oshirib, ilovada `listen(backlog)` ni unutmang.** Chegara ikkalasining kichigi. Node.js'da standart 511, boshqa runtime'larda boshqacha, shuning uchun `ss -lnt` da Send-Q ni tekshirib ko'ring.
- **Hamma "ulanish sekin" muammosi backlog emas.** 1 soniyalik kvantlanish SYN yo'qolishining belgisi, lekin yo'qolish yo'lda ham bo'lishi mumkin (firewall, to'lib ketgan router navbati, conntrack jadvali). Faqat serverdagi ListenDrops o'sishi sababni server tomonida ekanini isbotlaydi.
- **SYN queue to'lishi va syncookie'ni navbat muammosi deb o'ylamang.** Syncookie yoqilgan bo'lsa SYN queue to'lishi ulanishni uzmaydi. Muammo odatda accept queue'da.

## Production'da

- **Navbat holati:** `ss -lnt` (yoki `ss -ltn 'sport = :8080'`). Recv-Q > Send-Q to'lgan navbat. Recv-Q 0 ga yaqin bo'lsa ilova ulanishlarni yetarlicha tez olyapti. Send-Q ni kutilgan backlog bilan solishtiring (`somaxconn` bilan kesilganmi?).
- **Hisoblagichlar:** `nstat -az TcpExtListenOverflows TcpExtListenDrops` ularning o'sish tezligini kuzating, mutlaq qiymatni emas.
- **Paket darajasida:** `tcpdump -nn 'tcp[tcpflags] & tcp-syn != 0 and dst port 8080'` da bir xil manba port'dan keluvchi takroriy SYN'lar (1 soniya oraliqda) tashlanayotganini ko'rsatadi, SYN-ACK'siz.
- **Sozlash tartibi:** (1) ilova nega sekin accept qilayotganini tuzating, (2) `listen(backlog)` va `somaxconn` ni kutilgan burst'ga (deploy paytidagi bir lahzalik ulanishlar soni) moslang, (3) load balancer'da ulanish retry va health check siyosatini ko'rib chiqing. Burst hajmini kutilgan mijozlar soni va ularning bir vaqtda ulanish ehtimolidan baholang.
- **Kubernetes:** pod ishga tushgandan so'ng ilova tinglashni boshlamaguncha readiness'ni "tayyor" qilmang, aks holda trafik yo'q portga boradi (`ECONNREFUSED`), tinglash boshlangan, ammo ilova hali accept qilmayotgan paytda esa navbat to'ladi.

## Xulosa

- Ulanish `accept()` dan oldin kernel'da turadi: yarim ochiq so'rovlar SYN queue'da (`tcp_max_syn_backlog`), tayyor ulanishlar accept queue'da (`min(backlog, somaxconn)`).
- Accept queue to'lganda Linux yangi SYN'ni jim tashlaydi (standart `tcp_abort_on_overflow=0`), mijoz kernel'i SYN'ni qayta yuboradi: `connect()` kechikadi, ilova hech narsa sezmaydi. Bu kechikish 1 soniyaga karrali.
- Backlog ilova qiymati va `somaxconn` ning kichigi, jim cheklanadi. Haqiqiy chegarani `ss -lnt` dagi Send-Q ko'rsatadi.
- LISTEN uchun Recv-Q - navbatdagi ulanishlar, Send-Q - chegara. `Recv-Q > Send-Q` to'lgan navbat belgisi. Kumulativ hisoblagichlar `ListenOverflows` va `ListenDrops` ning o'sishi muammoning isboti.
- Kattaroq backlog faqat burst'ni yutadi. Doimiy to'lish sekin accept'ning belgisi va davolash ilovada.
- Simulyatordagi `backlog` handshake tugamagan ulanishlarni cheklaydi, real accept queue'ni emas: modelda `synDrops` ni ko'ring, real Linux'da `ss` va `nstat` ni.
