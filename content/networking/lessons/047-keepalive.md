---
n: 47
slug: keepalive
title: "Keepalive, idle timeout va NAT/LB ulanishni jim uzishi"
summary: "Soatlab jim turgan TCP ulanish nega bir kun ishlamay qoladi: NAT, firewall va load balancer har oqim uchun holat saqlaydi va idle timeout'dan keyin uni hech kimga aytmasdan o'chiradi, ikki chekka host esa ulanishni ESTABLISHED deb hisoblashda davom etadi. Darsda RFC 1122 va RFC 5382 talablari, Linux keepalive sozlamalari (tcp_keepalive_time, intvl, probes), Node.js'da setKeepAlive va http.Agent farqi ko'riladi. Real Linux NAT'da (conntrack timeout 10 s) keepalive'siz va keepalive bilan ulanish ushlanadi, o'lik peer aniqlash vaqti o'lchanadi, simulyatorda sim.nat timeout'i va keepalive opsiyasi bilan idle + interval * count formulasi tekshiriladi."
duration: 50
sources:
  - id: rfc1122
    note: "4.2.3.6 (TCP Keep-Alives): keep-alive ixtiyoriy (MAY), ilova uni har ulanishda yoqib-o'chira olishi va default off bo'lishi MUST, interval sozlanadigan va default 2 soatdan kam emas, probe SEG.SEQ = SND.NXT-1, bitta probe javobsizligi ulanish o'lik degani emas"
  - id: man-tcp7
    note: "SO_KEEPALIVE, TCP_KEEPIDLE, TCP_KEEPINTVL, TCP_KEEPCNT, TCP_USER_TIMEOUT; tcp_keepalive_time/intvl/probes default'lari (7200, 75, 9) va 'connection tracking va ilova timeout'lari ancha qisqa bo'lishi mumkin' izohi"
  - id: rfc5382
    note: "REQ-5: NAT'ning established TCP ulanish idle timeout'i kamida 2 soat 4 daqiqa, transitory ulanish uchun kamida 4 daqiqa bo'lishi MUST (sozlanishi mumkin); 2 soat keepalive default interval'iga mos"
quiz:
  - q: "Tajribada NAT idle timeout'i 10 s edi. Mijoz bilan server 15 s jim turdi, server ma'lumot yubordi: mijoz 20 s kutib timeout oldi, server esa darhol ECONNRESET oldi. Nima bo'ldi?"
    options:
      - "Server ilovasi jim turgan ulanishni o'z timeout'i bilan yopgan, mijoz FIN'ni ko'rmagan"
      - "Mijoz kernel'i ma'lumotni qabul qildi, lekin jim turgan ilovaga uni yetkazib bermadi"
      - "NAT yozuvi idle timeout bilan o'chgan; server paketiga NAT qurilmasi RST qaytargan"
      - "Mijozning TCP keepalive probe'lari javobsiz qolib, ulanish mijoz tomonidan uzilgan"
    answer: 2
    explain: "Ichkaridan chiqqan oqim NAT'da yozuv yaratadi; yozuv idle timeout'dan keyin jimgina o'chadi, ikkala chekkaga FIN yoki RST ketmaydi. Keyin tashqaridan kelgan paket NAT'ning ommaviy manziliga tushadi va mos yozuv topilmaydi (bu laboratoriyada NAT qurilmasi o'zi RST yubordi). Mijoz esa bu paketni ko'rmagani uchun ESTABLISHED qolaveradi."
  - q: "Linux default'lari (tcp_keepalive_time 7200, tcp_keepalive_intvl 75, tcp_keepalive_probes 9) bilan SO_KEEPALIVE yoqilgan ulanishda peer yo'qolsa, kernel ulanishni qancha vaqtda o'lik deb hisoblaydi?"
    options:
      - "75 soniyada: birinchi javobsiz intervaldan keyin yopiladi"
      - "7875 soniyada: 7200 + 75 * 9, ya'ni taxminan 2 soat 11 daqiqada"
      - "675 soniyada: 9 * 75, chunki idle vaqti probe'lar bilan parallel sanaladi"
      - "Hech qachon: keepalive NAT'ni yangilaydi, o'likni aniqlamaydi"
    answer: 1
    explain: "Birinchi probe 7200 s jimlikdan keyin ketadi, keyingi 8 tasi har 75 s da, to'qqizinchi javobsiz qolgach 75 s o'tib ulanish yopiladi (idle + interval * count). tcp.7 ham 11 daqiqa atrofida qo'shimcha deydi. Real NAT timeout'lari odatda 2 soatdan ancha qisqa, shuning uchun default'lar NAT'ni tirik saqlay olmaydi."
  - q: "NAT yozuvining idle timeout'i 60 s deb bilasiz va ulanish tirik qolishi kerak. Qaysi sozlama to'g'ri?"
    options:
      - "tcp_keepalive_time = 7200: RFC 5382 NAT timeout 2 soat 4 daqiqadan kam bo'lmasligini talab qiladi"
      - "tcp_keepalive_intvl = 30, boshqa sozlamalar default"
      - "tcp_keepalive_probes = 3"
      - "TCP_KEEPIDLE = 30 s (NAT timeout'idan kichik), interval va count o'lik peer aniqlash vaqtiga qarab"
    answer: 3
    explain: "Probe'lar NAT yozuvini faqat jimlik idle'dan oshgandagina yuboriladi; shuning uchun idle NAT timeout'idan kichik bo'lishi shart. Interval va count NAT'ni tirik saqlashda emas, o'lik peer aniqlashda ishlaydi (probe javobsiz qolganda). RFC 5382 faqat NAT uchun minimum talab, real qurilmalar uni sozlab qisqartiradi: tcp.7 ham bu haqda ogohlantiradi."
  - q: "Ushlashda TCP_KEEPIDLE = 4 s, TCP_KEEPINTVL = 2 s bo'lgan ulanishda probe'lar har ~4 s da ketdi (2 s da emas). Nega?"
    options:
      - "Kernel 2 soniyalik intervalni e'tiborga olmadi, chunki u idle'dan kichik"
      - "Har probe'ga ACK keldi va idle qayta sanaldi; interval javobsizlar uchun"
      - "NAT har bir probe'ni 2 soniya ushlab turdi, shuning uchun oraliq 4 s bo'ldi"
      - "tcpdump faqat javob olgan probe'larni, ya'ni har ikkinchisini ko'rsatdi"
    answer: 1
    explain: "Javob kelgach kernel ulanishni yana faol deb hisoblaydi va keyingi probe uchun to'liq idle kutadi. Interval faqat javob kelmagan probe'lar orasidagi masofa. Natijada tirik peer bilan trafik idle davrida bitta probe va bitta ACK."
  - q: "Kodda `new http.Agent({ keepAlive: true })` yozilgan. Bu TCP keepalive probe'lari yoqildi degani emasmi?"
    options:
      - "Ha, ikkalasi bir narsa: `keepAlive: true` faqat TCP probe'larini yoqadi"
      - "Yo'q, Agent'ning keepAlive sozlamasi faqat server tomonida ishlaydi"
      - "Yo'q, bu pool'da qayta ishlatish; probe alohida, Agent uni ham yoqadi"
      - "Ha, lekin faqat HTTPS'da: TLS ulanishni probe'lar tirik saqlaydi"
    answer: 2
    explain: "HTTP keep-alive (ulanishni qayta ishlatish) va TCP keepalive (idle ulanishni tekshiruvchi probe) turli qatlamlar. Node.js hujjati Agent'ning keepAliveMsecs'i TCP Keep-Alive uchun boshlang'ich kechikish ekanini aytadi, ya'ni Agent ikkalasini birga o'rnatadi, lekin ular baribir ikki xil narsa. Agent keepAlive server tomonda emas, so'rov yuboruvchi tomonida."
  - q: "Simulyatorda NAT timeout'i 30 s, server 60 s jim turgandan keyin push yuboradi. Mijoz har 20 s da 1 baytlik heartbeat yozganda push yetib keldi, heartbeat'siz yetmadi. Sabab?"
    options:
      - "Heartbeat NAT yozuvini yangilab turdi: 20 s < 30 s"
      - "Heartbeat mijozning qabul oynasini kattalashtirib turdi"
      - "Heartbeat serverdagi delayed ACK'ni o'chirib qo'ydi"
      - "Heartbeat eskirgan TCP sequence raqamlarini yangiladi"
    answer: 0
    explain: "NAT idle timeout'i oxirgi paketdan boshlab sanaladi; har paket (ma'lumot yoki ACK) yozuvni yangilaydi. Heartbeat intervali NAT timeout'idan kichik bo'lsa yozuv hech qachon eskirmaydi. Window, delayed ACK va sequence raqamlari bu holatga aloqasiz."
task:
  title: "Keepalive sozlamasini tanlash"
  prompt: |
    `pickKeepalive(natTimeout, maxDetect)` funksiyasini yozing: ikkala qiymat millisekundlarda. U `{ idle, interval, count }` obyektini qaytaradi (hammasi ms, `count` - probe soni).

    Talablar:
    - `idle` NAT idle timeout'idan (`natTimeout`) qat'iy kichik bo'lsin: probe NAT yozuvi eskirishidan oldin ketsin.
    - Peer yo'qolsa ulanish `maxDetect` ms ichida yopilsin: modelda yopilish vaqti `idle + interval * count`.
    - `count` kamida 3 (bitta yo'qolgan probe ulanishni uzmasin).
    - `idle` va `interval` butun soniyalar (kernel sozlamalari soniyalarda, Node.js ularni 1000 ga bo'lib tashlab yuboradi).

    Testlar natijani modelda yurgizadi: server tomondagi link uzilganda mijoz ulanishi `maxDetect` ichida `ETIMEDOUT` bilan yopilishi kerak.
  lang: ts
  starter: |
    type Keepalive = { idle: number; interval: number; count: number };

    // Linux default'lari: kernel hujjatidagi qiymatlar (ms).
    function pickKeepalive(natTimeout: number, maxDetect: number): Keepalive {
      // TODO: idle < natTimeout, idle + interval * count <= maxDetect, count >= 3, butun soniyalar.
      return { idle: 7_200_000, interval: 75_000, count: 9 };
    }

    console.log(pickKeepalive(30_000, 60_000));
    console.log(pickKeepalive(10_000, 20_000));
  solution: |
    type Keepalive = { idle: number; interval: number; count: number };

    // NAT timeout'idan ikki baravar kichik idle; qolgan vaqtni 3 probe'ga bo'lamiz.
    function pickKeepalive(natTimeout: number, maxDetect: number): Keepalive {
      const idle = Math.max(1000, Math.floor(natTimeout / 2 / 1000) * 1000);
      const count = 3;
      const interval = Math.max(1000, Math.floor((maxDetect - idle) / count / 1000) * 1000);
      return { idle, interval, count };
    }

    console.log(pickKeepalive(30_000, 60_000));
    console.log(pickKeepalive(10_000, 20_000));
  solutionNotes: |
    - NAT yozuvi har paketda yangilanadi, probe esa faqat `idle` jimlikdan keyin ketadi. Yozuv eskirmasligi uchun `idle` timeout'dan kichik bo'lishi kerak; yarmini olish marja beradi (probe yo'qolsa ham keyingisi ulgurishi mumkin).
    - O'lik peer aniqlash vaqti `idle + interval * count`. `idle` tanlangach qolgan byudjet `maxDetect - idle` ni `count` ga bo'lib `interval` topiladi.
    - `count = 3` darsdagi "bitta probe yo'qolsa ulanish uzilmasin" talabini beradi (RFC 1122: bitta probe javobsizligi o'lik degani emas).
    - Butun soniyalarga yaxlitlash pastga qarab qilinadi, shuning uchun detect vaqti byudjetdan oshmaydi. `Math.max(1000, ...)` Node.js'ning `setKeepAlive` da 1000 ms dan kichik qiymat 0 soniyaga aylanishidan saqlaydi.
  checklist:
    - "`idle` NAT timeout'idan kichik"
    - "`idle + interval * count` `maxDetect` dan oshmaydi"
    - "`count` kamida 3"
    - "`idle` va `interval` butun soniyalar"
---

## Muammo

Mijoz ilovangiz serverga WebSocket-ga o'xshash uzoq yashovchi TCP ulanish ochgan: server yangi buyurtmalarni shu ulanish orqali "push" qiladi. Kunduzi hamma narsa ishlaydi. Kechasi trafik yo'q, ertalab esa push'lar kelmayapti: ilova ulanishni `ESTABLISHED` deb ko'rsatadi, `ss` ham shunday ko'rsatadi, hech qanday xato log'da yo'q. Server esa buyurtma yuborganda `ECONNRESET` oladi. Yoki aksincha: mijoz so'rov yuboradi va javobni 15 daqiqa kutib `ETIMEDOUT` oladi.

Hech kim ulanishni uzmagan, hech qaysi chekka FIN yoki RST yubormagan. Ulanish yo'lidagi oraliq qurilma (NAT, firewall, load balancer) uni jimgina unutgan. TCP'ning o'zida bunday holatni aniqlaydigan mexanizm yo'q, chunki ulanish jim turganda TCP hech narsa yubormaydi. Bu dars shu "jim uzilish"ni, uning sabablarini va undan himoyalanish usullarini ko'rsatadi.

## Asosiy g'oya

### TCP jim turganda hech narsa tekshirmaydi

TCP holati faqat ikki chekka hostda (kernel'da) saqlanadi. Ulanish ochiq va ikkala tomon ma'lumot yubormasa, tarmoqda bitta paket ham yurmaydi: bir oy ham, bir yil ham. Bu loyihaviy qaror, chunki jim ulanish tarmoq resursi sarflamaydi. Narxi: ulanishning ikkinchi uchi o'chib qolgan (reboot, kabel uzilishi) yoki yo'ldagi qurilma holatni yo'qotgan bo'lsa, ikkinchi chekka buni faqat ma'lumot yuborishga urinib ko'rgandagina biladi. Ya'ni "yarim ochiq" (half-open) ulanish: bir tomon hali ulanish borligini hisoblaydi, ikkinchi tomonda esa u yo'q.

### Holatli oraliq qurilmalar va idle timeout

Hozirgi tarmoqlarda mijoz va server orasida odatda holat saqlaydigan qurilmalar bor: NAT (23-dars), stateful firewall va conntrack (95-dars), load balancer (92-dars). Ularning har biri har oqim (5-tuple, 36-dars) uchun xotirada yozuv saqlaydi: NAT'da ichki va tashqi manzil-port juftligi, firewall'da ruxsat etilgan oqim. Xotira cheklangan, shuning uchun har yozuvga **idle timeout** beriladi: shu vaqt davomida oqimda bitta paket ham o'tmasa, yozuv o'chiriladi. O'chirish paytida qurilma ikkala chekkaga hech narsa yubormaydi (ko'p implementatsiyalarda), chunki bu qo'shimcha ish va ko'pincha xavfsizlik ham.

RFC 5382 (NAT uchun TCP talablari, REQ-5) established ulanish uchun idle timeout kamida 2 soat 4 daqiqa bo'lishini talab qiladi (sozlanishi mumkin), transitory (hali to'liq ochilmagan yoki yopilayotgan) ulanish uchun kamida 4 daqiqa. 2 soat 4 daqiqa keepalive'ning default intervali (2 soat) va yo'ldagi kechikish uchun 4 daqiqa zaxira. Lekin bu talab: real qurilmalar uni sozlab qisqartiradi (resurs tejash uchun), shuning uchun production'dagi NAT yoki cloud load balancer'ning timeout'i daqiqalar bilan o'lchanishi mumkin. `tcp.7` ham connection tracking va ilova timeout'lari ancha qisqa bo'lishi mumkinligini aytib o'tadi.

### Keepalive: probe va uning ikki vazifasi

RFC 1122 (4.2.3.6) **keepalive**'ni ixtiyoriy (MAY) mexanizm qiladi: agar implementatsiya uni qo'llasa, ilova uni har ulanishda yoqib-o'chira olishi va default off bo'lishi MUST; jimlik intervali sozlanadigan va default kamida 2 soat bo'lishi MUST. Probe odatda ma'lumotsiz ACK segment bo'lib, sequence raqami `SND.NXT - 1` (ya'ni oynadan tashqarida): qabul qiluvchi bunday segmentga ACK bilan javob berishi kerak. Peer ulanishni yo'qotgan bo'lsa u RST yuboradi. RFC yana bir muhim narsani aytadi: bitta probe javobsiz qolishi ulanish o'lik degani emas, chunki ma'lumotsiz ACK ishonchli yetkazilmaydi. Shuning uchun bir nechta probe yuboriladi.

Probe'ning ikki foydali ta'siri bor, ularni ajrating:

1. **O'lik peer aniqlash.** Javob kelmasa (yoki RST kelsa) kernel ulanishni yopadi, ilova `ETIMEDOUT` yoki `ECONNRESET` oladi.
2. **Oraliq qurilma yozuvini yangilash.** Probe ham oddiy paket: NAT va firewall uni oqimdagi faollik deb hisoblaydi va idle timeout'ni qaytadan boshlaydi. Bu RFC'ning asl maqsadi emas, lekin amalda keepalive'ning eng ko'p ishlatiladigan sababi.

## Chuqurroq: parametrlar va nozik joylar

### Linux parametrlari

| Sozlama | Per-socket | Default | Ma'nosi |
|---|---|---|---|
| `net.ipv4.tcp_keepalive_time` | `TCP_KEEPIDLE` | 7200 s | oxirgi paketdan keyin birinchi probe'gacha jimlik |
| `net.ipv4.tcp_keepalive_intvl` | `TCP_KEEPINTVL` | 75 s | javobsiz probe'lar orasidagi masofa |
| `net.ipv4.tcp_keepalive_probes` | `TCP_KEEPCNT` | 9 | ulanish yopilishidan oldin javobsiz probe soni |
| (yo'q) | `SO_KEEPALIVE` | o'chiq | probe'larni yoqish; ilova yoqmasa kernel probe yubormaydi |

Default'lar `ip-sysctl` hujjati va `tcp.7` dan, shu muhitda `sysctl` ham aynan shularni ko'rsatdi (7200, 75, 9). O'lik peer aniqlash vaqti: `idle + interval * count`. Default'larda 7200 + 75 * 9 = 7875 s (2 soat 11 daqiqadan sal ko'p). Bu default'lar NAT yozuvini tirik saqlash uchun yaroqsiz: probe'ning birinchisi 2 soat jimlikdan keyin ketadi, NAT esa undan ancha oldin yozuvni o'chirgan bo'ladi.

Probe javob olgach kernel ulanishni faol deb hisoblaydi va keyingi probe uchun yana to'liq `idle` kutadi: `interval` faqat javobsiz probe'lar orasida ishlaydi. Shuningdek `tcp.7` bo'yicha `TCP_USER_TIMEOUT` keepalive bilan birga ishlatilganda keepalive xatosi bo'yicha ulanishni yopish vaqtini o'zi belgilaydi (probe yuborish vaqtiga ta'sir qilmaydi).

### Boshqa "keepalive"lar va timeout'lar

Bu atama bir nechta narsaga aytiladi, ularni adashtirmang:

- **TCP keepalive** (shu dars): kernel'ning ma'lumotsiz probe'lari.
- **HTTP keep-alive** (`Connection: keep-alive`, `http.Agent({ keepAlive: true })`): ulanishni keyingi so'rov uchun ochiq ushlab turish (75-dars). Uning asosiy vazifasi pool'da ulanishni saqlash; TCP probe'lar alohida mexanizm, lekin Node.js Agent'i pool'dagi socket'larda ularni ham yoqadi (`keepAliveMsecs`). Server tomonda `server.keepAliveTimeout` shu bo'sh ulanishni qancha ushlashini belgilaydi (qiymati Node.js versiyasiga qarab o'zgargan, o'z versiyangiz hujjatidan tekshiring).
- **`socket.setTimeout(ms)`**: Node.js ilovasining idle taymeri; ms davomida socket'da faollik bo'lmasa `'timeout'` hodisasi chiqadi, lekin ulanish o'zi uzilmaydi (`end()` yoki `destroy()` ni o'zingiz chaqirasiz). Tarmoqqa hech narsa yubormaydi.
- **Ilova heartbeat**: protokol darajasida ping/pong (WebSocket ping, gRPC keepalive, o'z `PING` xabaringiz). Bu oddiy ma'lumot, shuning uchun uni hamma oraliq qurilma (proxy, L7 load balancer) ko'radi.

TCP keepalive faqat chekka kernel'lar o'rtasida ishlaydi va L7 proxy orqasidagi haqiqiy serverni emas, proxy'ning o'zini tekshiradi. Proxy orqali ulanishlarda ilova heartbeat ishonchliroq.

### Node.js

`socket.setKeepAlive(enable, initialDelay)` `SO_KEEPALIVE` ni yoqadi va `initialDelay` (millisekund) ni `TCP_KEEPIDLE` ga beradi. Hujjat ta'kidlaydi: qiymat soniyalarda o'rnatiladi, ya'ni 1000 ga bo'linib pastga yaxlitlanadi (400 ms bo'lsa 0 soniya, bu "o'zgartirma" degani). Yangi Node.js versiyalarida `interval` va `count` ham beriladi (defaultlari 1000 ms va 10). Bu dars muhitida (Node.js v22.23.5) `setKeepAlive(true, 5000)` quyidagi sozlamalarni o'rnatdi (`strace -e trace=setsockopt`):

```text
setsockopt(22, SOL_SOCKET, SO_KEEPALIVE, [1], 4) = 0
setsockopt(22, SOL_TCP, TCP_KEEPIDLE, [5], 4) = 0
setsockopt(22, SOL_TCP, TCP_KEEPINTVL, [1], 4) = 0
setsockopt(22, SOL_TCP, TCP_KEEPCNT, [10], 4) = 0
```

Ya'ni `interval` va `count` kernel default'lari (75 s, 9) bilan emas, Node.js'ning o'zi tanlagan 1 s va 10 bilan o'rnatiladi. Xuddi shu muhitda `http.get` (global agent) socket'ida `SO_KEEPALIVE`, `TCP_KEEPIDLE=1`, `TCP_KEEPINTVL=1`, `TCP_KEEPCNT=10` kuzatildi: Agent'ning `keepAliveMsecs` default'i 1000 ms ekani hujjatda yozilgan.

```ts
import net from "node:net";

const socket = net.connect({ host: "203.0.113.20", port: 9047 });
socket.setKeepAlive(true, 30_000);   // NAT timeout'idan (masalan 60 s) kichik idle
socket.setTimeout(120_000);          // ilova darajasida: 2 daqiqa jim bo'lsa o'zimiz yopamiz
socket.on("timeout", () => socket.destroy());
```

## Misol: jim uzilishni ko'rish

### Haqiqiy Linux NAT'da

Uchta network namespace: `l47c` (mijoz, `10.47.0.2`), `l47r` (NAT, ichki `10.47.0.1`, tashqi `192.0.2.1`) va `l47s` (server, `192.0.2.20`). NAT'da masquerade yoqilgan va conntrack'ning established timeout'i 10 s ga tushirilgan (default 432000 s, ya'ni 5 sutka):

```bash
ip netns exec l47r sysctl -w net.ipv4.ip_forward=1
ip netns exec l47r sysctl -w net.netfilter.nf_conntrack_tcp_timeout_established=10
ip netns exec l47r nft -f - <<'EOF'
table ip nat47 {
  chain post {
    type nat hook postrouting priority srcnat;
    oifname "v47rs" masquerade
  }
}
EOF
```

Mijoz serverga ulanadi va javob kutadi. Server ulanishdan 15 s keyin 4 baytlik "push" yuboradi (va keyin javobni 8 s kutadi). Birinchi tajriba keepalive'siz. Kuzatuv: conntrack yozuvi va NAT'ning tashqi tomonidagi paketlar.

```bash
ip netns exec l47r cat /proc/net/nf_conntrack | grep -a -E "ESTABLISHED.*dport=9047" | cut -c1-100   # t=3 s va t=12 s da
ip netns exec l47c python3 l047-cli.py 0       # keepalive yo'q; 20 s kutadi
tcpdump -nn -ttt -r l47-nokeep.pcap 'port 33256' | sed -n 4,5p   # NAT'ning tashqi interfeysi
```

```text
t=3 s:
ipv4     2 tcp      6 7 ESTABLISHED src=10.47.0.2 dst=192.0.2.20 sport=33256 dport=9047 src=192.0.2.
t=12 s:
client: xato TimeoutError('timed out') (t=20s)
server: push yuborildi (t=15s) peer=192.0.2.1:33256
server: xato ConnectionResetError(104, 'Connection reset by peer')
 00:00:15.000350 IP 192.0.2.20.9047 > 192.0.2.1.33256: Flags [P.], seq 1:5, ack 1, win 64, options [nop,nop,TS val 1361613186 ecr 813803004], length 4
 00:00:00.000177 IP 192.0.2.1.33256 > 192.0.2.20.9047: Flags [R], seq 3771636241, win 0, length 0
```

3 soniyada conntrack yozuvida `7` bor: bu timeout'dan qolgan soniyalar (10 - 3). 12 soniyada yozuv yo'q: NAT uni jimgina o'chirdi, hech kimga xabar bermadi. Serverning push paketi (15 s) NAT'ning ommaviy manziliga (`192.0.2.1:33256`) keldi, mos yozuv yo'q, va NAT qurilmasining o'zi RST qaytardi: server `ECONNRESET` oldi. Mijoz esa hech narsa ko'rmadi va `ESTABLISHED` holatida 20 soniya kutib o'z timeout'iga yetdi. Bu bir tomonlama uzilish: server biladi, mijoz bilmaydi.

Endi xuddi shu stsenariy mijozda keepalive yoqilgan holda: `SO_KEEPALIVE`, `TCP_KEEPIDLE=4`, `TCP_KEEPINTVL=2`, `TCP_KEEPCNT=3` (mijoz kodida `setsockopt` chaqiriqlari). NAT timeout'i 10 s, idle 4 s < 10 s.

```bash
ip netns exec l47c python3 l047-cli.py 1       # keepalive: idle 4, intvl 2, cnt 3
tcpdump -nn -ttt -r l47-keep.pcap 'port 57916' | sed -n 4,9p     # NAT'ning ichki interfeysi
```

```text
t=3 s:
ipv4     2 tcp      6 7 ESTABLISHED src=10.47.0.2 dst=192.0.2.20 sport=57916 dport=9047 src=192.0.2.
t=12 s:
ipv4     2 tcp      6 6 ESTABLISHED src=10.47.0.2 dst=192.0.2.20 sport=57916 dport=9047 src=192.0.2.
client: b'push' keldi (t=15s)
server: push yuborildi (t=15s) peer=192.0.2.1:57916
server: javob b'ack'
 00:00:04.047103 IP 10.47.0.2.57916 > 192.0.2.20.9047: Flags [.], ack 1, win 63, options [nop,nop,TS val 2045234105 ecr 1266721698], length 0
 00:00:00.000040 IP 192.0.2.20.9047 > 10.47.0.2.57916: Flags [.], ack 1, win 64, options [nop,nop,TS val 1266725745 ecr 2045230058], length 0
 00:00:04.031884 IP 10.47.0.2.57916 > 192.0.2.20.9047: Flags [.], ack 1, win 63, options [nop,nop,TS val 2045238137 ecr 1266725745], length 0
 00:00:00.000033 IP 192.0.2.20.9047 > 10.47.0.2.57916: Flags [.], ack 1, win 64, options [nop,nop,TS val 1266729777 ecr 2045230058], length 0
 00:00:04.035992 IP 10.47.0.2.57916 > 192.0.2.20.9047: Flags [.], ack 1, win 63, options [nop,nop,TS val 2045242173 ecr 1266729777], length 0
 00:00:00.000183 IP 192.0.2.20.9047 > 10.47.0.2.57916: Flags [.], ack 1, win 64, options [nop,nop,TS val 1266733813 ecr 2045230058], length 0
```

Push yetib keldi. Probe'lar nol uzunlikli ACK paketlar (`length 0`), ularning `ecr`/`TS val` maydonlari odatdagi ACK'lardan farq qilmaydi; probe'ni ajratib turuvchi narsa sequence raqami (Wireshark `tcp.analysis.keep_alive` deb belgilaydi, tcpdump esa nisbiy raqamda shunchaki `ack 1` ko'rsatadi). Har probe'ga server darhol (40 mikrosekund ichida) ACK bilan javob berdi. Probe'lar orasi 4 s, `TCP_KEEPINTVL=2` emas: javob kelgach idle qayta boshlanadi, interval faqat javobsiz probe'lar uchun. conntrack'da 12 s dagi `6` shuni ko'rsatadi: yozuv oxirgi probe (8 s atrofida) bilan yangilangan va hali 6 s qolgan, ya'ni probe NAT yozuvini yangilab turdi.

### O'lik peer aniqlash

Xuddi shu mijoz (idle 2 s, interval 1 s, count 3) serverdan ma'lumot kutadi, server esa jim. `ss -o` keepalive taymerini ko'rsatadi (`timer:(keepalive,<qolgan vaqt>,<retrans>)`; bu `ss` versiyasida qolgan vaqt yonida `ms` yozuvi chiqadi, qiymat esa soniyaga to'g'ri keladi). Keyin server tomondagi interfeys o'chiriladi (kabel uzildi):

```bash
ip netns exec l47c ss -tno state established '( dport = :9048 )'
ip netns exec l47s ip link set v47s down
```

```text
Recv-Q Send-Q Local Address:Port  Peer Address:PortProcess
0      0          10.47.0.2:43182   192.0.2.20:9048 timer:(keepalive,1.572ms,0)
client: TimeoutError(110, 'Connection timed out') (t=5.1s)
```

`recv()` 5.1 soniyadan keyin `ETIMEDOUT` (110) bilan qaytdi: idle 2 s + 3 probe * 1 s = 5 s. Formula `idle + interval * count` real Linux'da ham to'g'ri chiqdi.

### Simulyatorda: sim.nat va keepalive

Endi shu mexanizmni laboratoriyada ko'ramiz. Mijoz NAT orqasida, server ommaviy tarmoqda. `sim.nat` ning idle timeout'i `nat.timeoutMs` (default 30 s) bilan o'zgartiriladi. Server 60 s jim turgandan keyin 200 bayt yuboradi, yoki mijoz yozadi. Uchinchi variantda mijoz har 20 s da 1 baytlik heartbeat yozadi.

```net run
type Who = "server" | "client";
type Ka = false | { idle: number; interval: number; count: number };
function run(label: string, who: Who, heartbeat: number | false, ka: Ka = false) {
  const sim = new net.Sim({ seed: 1 });
  const cli = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const nat = sim.nat("nat1", { publicIp: "203.0.113.1" });
  const srv = sim.host("server", { ip: "203.0.113.10/24", gateway: "203.0.113.1" });
  sim.connect(cli, nat, { delay: 5 }, { b: "10.0.0.1/24" });
  sim.connect(nat, srv, { delay: 20 }, { a: "203.0.113.1/24" });
  nat.timeoutMs = 30_000;
  let srvConn: any, delivered = -1, srvGot = -1;
  srv.tcp.listen(9000, (c) => { srvConn = c; c.on("data", () => { if (srvGot < 0) srvGot = sim.now; }); });
  const c = cli.tcp.connect("203.0.113.10", 9000, { keepalive: ka });
  c.on("data", () => { if (delivered < 0) delivered = sim.now; });
  if (heartbeat) for (let t = heartbeat; t < 60_000; t += heartbeat) sim.at(t, () => c.write(1));
  sim.at(60_000, () => (who === "server" ? srvConn.write(200) : c.write(200)));
  sim.run({ until: 100_000 });
  const reached = who === "server" ? delivered : srvGot;
  return { variant: label, yetib_keldi: reached > 0 ? "ha" : "yo'q", client: c.state, server: srvConn.state, nat_drop: nat.dropped.length };
}
net.table([run("server push, jim", "server", false), run("client yozadi, jim", "client", false), run("server push, heartbeat 20 s", "server", 20_000),
  run("server push, keepalive idle 20 s", "server", false, { idle: 20_000, interval: 5_000, count: 3 }),
  run("server push, keepalive idle 40 s", "server", false, { idle: 40_000, interval: 5_000, count: 3 })]);
```

```text
 variant                          | yetib_keldi | client      | server      | nat_drop
----------------------------------+-------------+-------------+-------------+----------
 server push, jim                 | yo'q        | ESTABLISHED | ESTABLISHED | 6
 client yozadi, jim               | yo'q        | CLOSED      | ESTABLISHED | 0
 server push, heartbeat 20 s      | ha          | ESTABLISHED | ESTABLISHED | 0
 server push, keepalive idle 20 s | ha          | ESTABLISHED | ESTABLISHED | 0
 server push, keepalive idle 40 s | yo'q        | CLOSED      | ESTABLISHED | 6
```

Birinchi qator real tajribaning modeli: NAT yozuvi 30 s dan keyin eskirdi, serverning push'i `no NAT mapping` sababli tashlandi (`nat_drop`: 6 ta paket, qayta yuborishlar bilan birga), ikkala chekka `ESTABLISHED` qoldi va hech kim bilmaydi. Ikkinchi qatorda mijoz yozganda NAT yangi yozuv (boshqa tashqi port) yaratdi, server esa bu manzildan ulanish yo'qligi uchun RST qaytardi: mijoz `CLOSED`, serverning ulanishi esa `ESTABLISHED` qolib ketdi (yarim ochiq). Uchinchi qatorda ilova heartbeat'i har 20 s da yozuvni yangiladi (20 < 30), push yetib keldi. To'rtinchi qatorda xuddi shuni kernel keepalive qildi: `idle` 20 s < 30 s, probe'lar yozuvni yangilab turdi va peer ularga ACK bilan javob berdi, shuning uchun ulanish yopilmadi. Beshinchi qatorda `idle` 40 s NAT timeout'idan katta: birinchi probe ketishidan oldin yozuv eskirdi va ulanish baribir uzildi. Bu `idle` NAT timeout'idan kichik bo'lishi shart degan qoidaning isboti. Modelda NAT RST'ni real Linux tajribasidagidan boshqacha yaratadi, shuning uchun aniq tafsilotlarni modelga emas, yuqoridagi real ushlashga tayaning.

Endi keepalive'ning ikkinchi vazifasi, o'lik peer aniqlash. Server tomonda link uziladi (FIN va RST yuborilmaydi), mijoz esa serverdan ma'lumot kutadi.

```net run
function dead(label: string, ka: false | { idle: number; interval: number; count: number }) {
  const sim = new net.Sim({ seed: 1 });
  const cli = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const srv = sim.host("server", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const r = sim.router("r1");
  sim.connect(cli, r, { delay: 5 }, { b: "10.0.0.1/24" });
  const { link } = sim.connect(r, srv, { delay: 20 }, { a: "10.0.1.1/24" });
  srv.tcp.listen(9000);
  const c = cli.tcp.connect("10.0.1.2", 9000, { keepalive: ka });
  let closedAt = -1;
  c.on("state", (s) => { if (s === "CLOSED" && closedAt < 0) closedAt = sim.now; });
  sim.at(1000, () => { link.up = false; });      // server tomondagi kabel uzildi, FIN/RST yuborilmadi
  sim.run({ until: 300_000 });
  return { variant: label, holat: c.state, xato: c.error ?? "-", yopildi_s: closedAt < 0 ? "hech qachon" : (closedAt / 1000).toFixed(1) };
}
net.table([
  dead("keepalive yo'q", false),
  dead("idle 10 s, interval 2 s, count 3", { idle: 10_000, interval: 2_000, count: 3 }),
  dead("idle 60 s, interval 10 s, count 5", { idle: 60_000, interval: 10_000, count: 5 }),
]);
```

```text
 variant                           | holat       | xato      | yopildi_s
-----------------------------------+-------------+-----------+-------------
 keepalive yo'q                    | ESTABLISHED | -         | hech qachon
 idle 10 s, interval 2 s, count 3  | CLOSED      | ETIMEDOUT | 16.1
 idle 60 s, interval 10 s, count 5 | CLOSED      | ETIMEDOUT | 110.0
```

Keepalive'siz ulanish 300 s simulyatsiyada ham `ESTABLISHED` qoldi: o'lik peerni kim ham bilsin. Ikkinchi qatorda 10 + 3 * 2 = 16 s (jimlik oxirgi qabul qilingan paketdan, ya'ni handshake'dan sanaladi, shuning uchun 16.1), uchinchisida 60 + 5 * 10 = 110 s. Ikkalasida xato `ETIMEDOUT`.

### Mashq: keepalive sozlamasini tanlash

Funksiya NAT timeout'i va maksimal ruxsat etilgan aniqlash vaqtidan `{ idle, interval, count }` qaytarsin. Starter Linux default'larini qaytaradi: NAT'ni tirik saqlay olmaydi va o'lik peerni juda kech aniqlaydi.

```net run
type Keepalive = { idle: number; interval: number; count: number };

// Linux default'lari: kernel hujjatidagi qiymatlar (ms).
function pickKeepalive(natTimeout: number, maxDetect: number): Keepalive {
  // TODO: idle < natTimeout, idle + interval * count <= maxDetect, count >= 3, butun soniyalar.
  return { idle: 7_200_000, interval: 75_000, count: 9 };
}

console.log(pickKeepalive(30_000, 60_000));
console.log(pickKeepalive(10_000, 20_000));
```

```net test
function closeTime(k: Keepalive): number {
  const sim = new net.Sim({ seed: 1 });
  const cli = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const srv = sim.host("server", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const r = sim.router("r1");
  sim.connect(cli, r, { delay: 5 }, { b: "10.0.0.1/24" });
  const { link } = sim.connect(r, srv, { delay: 20 }, { a: "10.0.1.1/24" });
  srv.tcp.listen(9000);
  const c = cli.tcp.connect("10.0.1.2", 9000, { keepalive: k });
  let closedAt = Infinity;
  c.on("state", (s) => { if (s === "CLOSED" && closedAt === Infinity) closedAt = sim.now; });
  sim.at(1000, () => { link.up = false; });
  sim.run({ until: 1000 + k.idle + k.interval * k.count + 60_000 });
  return c.error === "ETIMEDOUT" ? closedAt - 1000 : Infinity;
}
const ok = (nat: number, max: number) => {
  const k = pickKeepalive(nat, max);
  return k.idle < nat && k.count >= 3 && k.idle % 1000 === 0 && k.interval % 1000 === 0 && k.interval >= 1000 && closeTime(k) <= max;
};
check("NAT 30 s, aniqlash 60 s ichida", () => ok(30_000, 60_000));
check("NAT 10 s, aniqlash 20 s ichida", () => ok(10_000, 20_000));
check("NAT 60 s, aniqlash 90 s ichida", () => ok(60_000, 90_000));
check("juda qisqa byudjet: NAT 4 s, aniqlash 5 s", () => ok(4_000, 5_000));
check("idle NAT timeout'idan qat'iy kichik", () => { const k = pickKeepalive(120_000, 300_000); return k.idle < 120_000 && k.idle > 0; });
```

Starter `idle` ni 7200 s qaytaradi: ikkala testda ham (NAT timeout'idan katta, aniqlash vaqti ham byudjetdan oshadi) yiqiladi. Aniqlash vaqti `idle + interval * count` ekanini va probe'lar NAT yozuvi eskirishidan oldin chiqishi kerakligini hisobga oling.

## Qachon qo'llamaslik kerak

- **Keepalive'ni hamma ulanishda qisqa idle bilan yoqish.** Har probe va ACK paket, 100 ming ulanishda 10 s idle sekundiga o'n minglab paket demak. Mobil qurilmada probe radio modulini uyg'otadi va batareyani yeydi. Idle'ni NAT timeout'idan bir oz kichik tanlang, ortiqcha emas.
- **"Keepalive ilova darajasidagi muammoni topadi" degan tasavvur.** Probe'ga javobni peer'ning kernel'i beradi, ilova emas. Ilovasi osilib qolgan (deadlock) serverda ham keepalive ishlayveradi. Ilova tirikligini faqat ilova heartbeat'i yoki so'rov timeout'i ko'rsatadi.
- **Proxy orqasida faqat TCP keepalive'ga tayanish.** L7 proxy va load balancer'da mijoz ulanishi va upstream ulanishi ikki alohida TCP ulanish: probe faqat bitta segmentni tekshiradi. Uchdan-uchgacha tekshiruv uchun ilova heartbeat kerak.
- **Default'larni o'zgartirmasdan SO_KEEPALIVE yoqish.** 2 soatlik default NAT timeout'idan ancha katta, shuning uchun bu foyda bermaydi (faqat o'lik peerni 2 soat 11 daqiqada topadi). Idle'ni NAT timeout'idan kichik qiling.
- **Keepalive o'rniga `socket.setTimeout` ishlatish.** U ilovaga idle haqida xabar beradi, lekin tarmoqda hech narsa yubormaydi va NAT yozuvini yangilamaydi.
- **Bitta probe javobsizligini xato deb hisoblash.** RFC 1122 buni taqiqlaydi; count kamida 3 qiling, interval'ni yo'l RTT'idan ancha katta qiling.

## Production'da

- **Belgilar:** ulanish uzoq jimlikdan keyin birinchi so'rovda `ECONNRESET` yoki `ETIMEDOUT` bilan uziladi; muammo vaqti ko'pincha aniq daqiqa soni bilan bog'liq (350 s, 60 s, 15 daqiqa) va ulanish yoshiga emas, jimlik davomiyligiga bog'liq. Shu sonni toping: u yo'ldagi qurilmaning idle timeout'i.
- **Timeout'ni o'lchash:** ikki host orasida jim ulanish oching va turli vaqt oralig'ida server tomondan push yuboring; qaysi jimlikdan keyin push yetmay qolishi timeout'dir. Load balancer va NAT'ning hujjatidagi qiymatni ham tekshiring.
- **Mijoz va server ikkalasida ham:** `ss -tno state established` bilan `timer:(keepalive,...)` ni ko'ring (ulanishda keepalive yoqilganini bildiradi). NAT'da `conntrack` yozuvlarini `/proc/net/nf_conntrack` dan o'qish mumkin: keyingi ustun timeout'dan qolgan soniyalar.
- **Sozlash:** ilova darajasida `socket.setKeepAlive(true, idleMs)`; idle NAT/LB timeout'idan kichik (taxminiy tavsiya: yarmi). Tizim darajasida `net.ipv4.tcp_keepalive_time` va hamkasblari. Sozlama o'zgarmasa va dastur kodiga tegolmasangiz (masalan, kutubxona), sysctl barcha `SO_KEEPALIVE` yoqilgan socket'larga ta'sir qiladi. `TCP_USER_TIMEOUT` bilan o'lik peer aniqlashni qisqartirish mumkin.
- **Heartbeat:** uzoq yashovchi oqimli protokollarda (WebSocket, gRPC) protokol heartbeat'ini idle timeout'idan kichik interval bilan yoqing: u proxy'lar orqali ham o'tadi.
- **Qayta ulanish:** keepalive ulanishni "o'lmaydigan" qilmaydi, faqat uzilishni tez aniqlaydi. Mijoz kodida baribir qayta ulanish va idempotent qayta yuborish bo'lishi kerak (60-dars).

## Xulosa

- TCP jim ulanishda hech narsa yubormaydi: peer yo'qolgan yoki oraliq qurilma yozuvni unutgan bo'lsa, ikkala chekka buni sezmaydi.
- NAT, firewall va load balancer har oqim uchun idle timeout bilan holat saqlaydi; eskirgan yozuv jimgina o'chadi. RFC 5382 NAT uchun kamida 2 soat 4 daqiqa talab qiladi, lekin real qurilmalar buni qisqartiradi.
- TCP keepalive (RFC 1122 4.2.3.6): default off, ma'lumotsiz probe (`SND.NXT-1`), Linux default'lari 7200 s / 75 s / 9. O'lik peer aniqlash vaqti `idle + interval * count`.
- NAT'ni tirik saqlash uchun idle NAT timeout'idan kichik bo'lishi shart; probe javob olgach idle qayta boshlanadi. Node.js: `socket.setKeepAlive(true, ms)`, `http.Agent` keepAlive esa boshqa narsa (ulanishni qayta ishlatish).
- Proxy'li yo'llarda va ilova osilishini aniqlash uchun ilova heartbeat va so'rov timeout'lari kerak; TCP keepalive ularning o'rnini bosmaydi.
- Diagnostika: `ss -tno` (`timer:(keepalive,...)`), `/proc/net/nf_conntrack` (timeout'dan qolgan vaqt), `tcpdump` da probe va ACK juftliklari.
