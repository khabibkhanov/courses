---
n: 7
slug: diagnostika
title: "Diagnostika asboblari xaritasi: ping, traceroute, mtr, ss, ip, dig, curl"
summary: "Tarmoq muammosida qaysi asbob qaysi savolga javob berishi xaritasi: ip (interfeys, manzil, route, neighbor), ping va traceroute/mtr (yetib borish va yo'l), dig (nom resolve), ss (socket holati), curl (bosqichma-bosqich HTTP vaqti) va tcpdump. Hamma chiqish shu mashinada lokal network namespace'larda olingan: ping va traceroute paketlari bayt-bayt ochiladi, traceroute TTL mexanizmi simulyatorda takrorlanadi, jim tashlanayotgan TCP port (ping ishlaydi, curl timeout) va refused, NXDOMAIN, NODATA farqlari ko'rsatiladi. Mashqda curl vaqt o'zgaruvchilari DNS, TCP, TLS, kutish va yuklab olish bosqichlariga ajratiladi."
duration: 45
sources:
  - id: man-ping
    note: "Tavsif: ICMP ECHO_REQUEST bilan mezbondan javob olish; -c, -W, -t opsiyalari; 'TTL DETAILS' bo'limi (ping javobdagi TTL ni chop etadi, javob TTL'i uzoq tizimning boshlang'ich qiymatiga bog'liq)"
  - id: man-ss
    note: "Opsiyalar -t -u -l -n -a -p -i -e -s -o -m, state va sport/dport filtrlari; -i chiqishidagi maydonlar (rto, rtt, cwnd, ssthresh, mss, bytes_acked, lastsnd va boshqalar)"
  - id: man-ip
    note: "ip obyektlari (address, route, neighbour, link), -br va -s opsiyalari; ip route get va ip neigh bilan yo'l va ARP holatini ko'rish"
  - id: dig-man
    note: "dig qaysi nameserver'ga so'rov yuborishi (@server yoki /etc/resolv.conf), javob bo'limlari va status; +short"
  - id: curl-man
    note: "-w/--write-out vaqt o'zgaruvchilari, --resolve, --noproxy, --connect-timeout; curl chiqish kodlari (6, 7, 28) shu darsda real xatolar bilan ko'rsatiladi"
quiz:
  - q: "Mijozda `curl --connect-timeout 3 http://198.51.100.20:8080/` 3002 ms dan keyin `Timeout was reached` (exit 28) bilan tugadi. Shu vaqtda `ss -tan state syn-sent` bitta ulanishni ko'rsatadi, `ping` esa 0% yo'qolish bilan ishlayapti. Eng to'g'ri xulosa qaysi?"
    options:
      - "Server 8080 portda tinglamayapti: kernel RST yuborgan va bu odatdagi connection refused holati"
      - "Server butunlay o'chiq: ulanish timeout bo'ldi va `ping` javoblarini yo'ldagi router qaytaryapti"
      - "Host ping'ga javob beryapti, lekin 8080 ga SYN javobsiz: filtr bo'lishi mumkin"
      - "DNS xatosi: curl nomni 3 soniya ichida resolve qila olmadi va so'rovni yubormasdan to'xtadi"
    answer: 2
    explain: "SYN-SENT ulanish bir javobsiz SYN yuborganini bildiradi. Refused holatida RST darhol qaytardi va exit 7 bo'lardi, DNS xatosida exit 6. Ping ICMP yo'lining ishlashini tasdiqlaydi, TCP port haqida esa hech narsa demaydi: filtrlar protokol va portga qarab ishlaydi. Shuning uchun keyingi qadam TCP probe (`traceroute -T -p 8080`) yoki ikki uchda tcpdump."
  - q: "`curl http://198.51.100.20:9/` 'Failed to connect ... after 0 ms: Couldn't connect to server' (exit 7) bilan tugadi, 8080 portga so'rov esa 3 soniyadan keyin exit 28. Ikki natija farqi nimani bildiradi?"
    options:
      - "Exit 7 tez javob (RST), ya'ni port yopiq; exit 28 esa SYN javobsiz qolgani"
      - "Bir xil muammo: ikki portda ham tinglovchi yo'q, kutish har xil"
      - "Exit 7 nom resolve bo'lmaganini, exit 28 esa TCP ulanish RST bilan rad etilganini bildiradi"
      - "Exit 7 tarmoq butunlay uzilganini, exit 28 esa server ulanib bo'lgach sekin javob berganini bildiradi"
    answer: 0
    explain: "Refused tez keladi, chunki host o'zi RST yuboradi: ulanish tarmoq darajasida yetdi, port esa tinglanmayapti. Timeout javobning yo'qligi: paket tashlangan yoki yo'l uzilgan. DNS xatosining kodi 6 (`Could not resolve host`)."
  - q: "`mtr` hisobotida 3-hop'da 40% loss, lekin 4-hop va oxirgi hop'da 0% loss. Qaysi xulosa mantiqiy?"
    options:
      - "Yo'lda paketlarning 40% i yo'qolmoqda va ilova trafigi ham aynan shuncha yo'qotishga uchraydi"
      - "3-hop router'i o'chiq, keyingi hop'larga esa paketlar uni aylanib boshqa yo'ldan yetib boryapti"
      - "Oxirgi hop statistikani noto'g'ri hisoblagan: 40% yo'qotish unda ham ko'rinishi shart edi"
      - "3-hop o'z ICMP javoblarini cheklayapti; u orqali o'tuvchi trafik yo'qolmayapti"
    answer: 3
    explain: "Probe paketlari 3-hop'dan o'tib 4-hop va oxirgisiga yetgan: demak trafik yo'qolmagan. 3-hop'ning probe'ga o'zi javob berishi (control plane) esa uning ish tartibi. Haqiqiy yo'qolish o'sha hop'dan boshlab keyingi hamma hop'larda ko'rinadi."
  - q: "`dig api.example.com AAAA` javobida `status: NOERROR`, `ANSWER: 0`. `dig nope.example.com` da esa `status: NXDOMAIN`. Farqi nima?"
    options:
      - "Ikkalasi ham nom mavjud emasligini bildiradi, farq faqat so'ralgan yozuv turida"
      - "NOERROR: nom bor, lekin AAAA yozuvi yo'q (NODATA); NXDOMAIN: so'ralgan nomning o'zi mavjud emas"
      - "NOERROR bo'sh javob server ichki xatosi, NXDOMAIN esa nom to'g'ri topilganini bildiradi"
      - "NXDOMAIN resolver DNS serverga tarmoq orqali umuman yeta olmaganida qaytariladi"
    answer: 1
    explain: "NODATA (NOERROR va bo'sh javob) nom mavjudligini, faqat shu turdagi record yo'qligini bildiradi: IPv4 manzili bor, IPv6 yo'q. NXDOMAIN nomning o'zi yo'qligi. Resolver ikkalasini ham keshlaydi, lekin farqi ilova xatti-harakatiga ta'sir qiladi (masalan A bor, AAAA yo'q bo'lsa ulanish IPv4 bilan o'tadi)."
  - q: "HTTPS so'rov uchun `curl -w` natijasi: namelookup 0.0008 s, connect 0.0009 s, appconnect 0.0046 s, pretransfer 0.0047 s, starttransfer 0.3061 s, total 0.3062 s. Sekinlik qayerda?"
    options:
      - "DNS'da: namelookup birinchi o'lchangan bosqich, shuning uchun qolgan hamma vaqt unga bog'liq"
      - "TLS handshake'da: appconnect TCP ulanishdan 5 baravar katta, demak asosiy vaqt TLS'ga ketgan"
      - "Server javobni tayyorlashida: starttransfer bilan pretransfer orasi 301 ms atrofida, ya'ni deyarli butun vaqt"
      - "Javobni yuklab olishda: total 0.3062 s eng katta qiymat, demak vaqt body'ni ko'chirishga ketgan"
    answer: 2
    explain: "Vaqt o'zgaruvchilari kumulyativ: bosqich davomiyligi ikki qo'shni qiymat farqi. DNS 0.8 ms, TCP 0.1 ms, TLS 3.7 ms, yuklab olish 0.08 ms, lekin so'rov yuborilgandan birinchi bayt kelgunicha 301 ms o'tgan. Bu server tomonidagi ish (yoki uning ostidagi servislar), tarmoq emas. Kumulyativ qiymatlarni o'zini bosqich deb o'qish (DNS yoki TLS'ni ayblash) tipik xato."
  - q: "`ip route get 198.51.100.20` natijasi: `198.51.100.20 via 192.0.2.1 dev v7ca src 192.0.2.10`. Bu nimani ko'rsatadi?"
    options:
      - "Birinchi hop 192.0.2.1 router, interfeys v7ca, manba IP esa 192.0.2.10"
      - "198.51.100.20 shu link'da bevosita ulangan, `via` dagi manzil esa uning o'z MAC manzili o'rnida"
      - "198.51.100.20 ga `ping` ishlashi tasdiqlandi: route topilgan bo'lsa, host albatta javob beradi"
      - "192.0.2.1 yakuniy manzil, 198.51.100.20 esa interfeys nomi"
    answer: 0
    explain: "`via` birinchi hop (gateway), `dev` chiqish interfeysi, `src` tanlangan manba manzili. Bevosita ulangan manzilda `via` bo'lmaydi. Route bo'lishi ping ishlashini kafolatlamaydi: u faqat kernel qaror qabul qilganini ko'rsatadi."
task:
  title: "curl vaqtlarini bosqichlarga ajratish"
  prompt: |
    `curl -w` bergan vaqt o'zgaruvchilari kumulyativ (so'rov boshidan hisoblanadi). `stages(t)` funksiyasini yozing: u har bosqichning o'z davomiyligini millisekundda qaytaradi.

    - `dns` - `namelookup`; `tcp` - `connect - namelookup`; `tls` - `appconnect - connect` (oddiy HTTP'da `appconnect` 0 va `tls` ham 0); `request` - `pretransfer` dan handshake tugagan vaqtni (`connect` yoki `appconnect`, qaysisi katta) ayirgani; `wait` - `starttransfer - pretransfer` (server javobini kutish); `download` - `total - starttransfer`.
    - Bosqichlar yig'indisi `total * 1000` ga teng bo'lishi kerak.
    - `slowest(stages)` eng uzun bosqich nomini qaytaradi (starterda tayyor).

    Testlar HTTPS va oddiy HTTP vaqtlari hamda DNS, kutish va yuklab olish sekin bo'lgan holatlarni tekshiradi.
  lang: ts
  starter: |
    // curl -w ning vaqt o'zgaruvchilari (sekund): har biri so'rov boshidan hisoblangan KUMULYATIV qiymat.
    type Timers = { namelookup: number; connect: number; appconnect: number; pretransfer: number; starttransfer: number; total: number };
    type Stages = { dns: number; tcp: number; tls: number; request: number; wait: number; download: number };

    // Shu muhitda olingan haqiqiy HTTPS so'rov (curl -k https://api.example.com:8443/slow).
    const real: Timers = { namelookup: 0.000802, connect: 0.000913, appconnect: 0.00464, pretransfer: 0.004693, starttransfer: 0.306101, total: 0.306176 };

    // Bosqichlar davomiyligini millisekundda qaytaring.
    function stages(t: Timers): Stages {
      // TODO: kumulyativ qiymatlardan har bosqichning o'z davomiyligini ajrating.
      return {
        dns: t.namelookup * 1000,
        tcp: t.connect * 1000,
        tls: t.appconnect * 1000,
        request: t.pretransfer * 1000,
        wait: t.starttransfer * 1000,
        download: t.total * 1000,
      };
    }

    // Eng uzun bosqich nomi.
    function slowest(s: Stages): keyof Stages {
      return (Object.keys(s) as (keyof Stages)[]).reduce((a, b) => (s[b] > s[a] ? b : a));
    }

    const s = stages(real);
    net.table([Object.fromEntries(Object.entries(s).map(([k, v]) => [k + "_ms", v.toFixed(3)]))]);
    console.log("eng uzun bosqich:", slowest(s));
  solution: |
    // curl -w ning vaqt o'zgaruvchilari (sekund): har biri so'rov boshidan hisoblangan KUMULYATIV qiymat.
    type Timers = { namelookup: number; connect: number; appconnect: number; pretransfer: number; starttransfer: number; total: number };
    type Stages = { dns: number; tcp: number; tls: number; request: number; wait: number; download: number };

    // Shu muhitda olingan haqiqiy HTTPS so'rov (curl -k https://api.example.com:8443/slow).
    const real: Timers = { namelookup: 0.000802, connect: 0.000913, appconnect: 0.00464, pretransfer: 0.004693, starttransfer: 0.306101, total: 0.306176 };

    // Bosqichlar davomiyligini millisekundda qaytaring.
    function stages(t: Timers): Stages {
      // Oddiy HTTP'da appconnect 0: TLS bosqichi yo'q, so'rov yuborish TCP tugaganidan boshlanadi.
      const handshakeEnd = Math.max(t.connect, t.appconnect);
      return {
        dns: t.namelookup * 1000,
        tcp: (t.connect - t.namelookup) * 1000,
        tls: t.appconnect > 0 ? (t.appconnect - t.connect) * 1000 : 0,
        request: (t.pretransfer - handshakeEnd) * 1000,
        wait: (t.starttransfer - t.pretransfer) * 1000,
        download: (t.total - t.starttransfer) * 1000,
      };
    }

    // Eng uzun bosqich nomi.
    function slowest(s: Stages): keyof Stages {
      return (Object.keys(s) as (keyof Stages)[]).reduce((a, b) => (s[b] > s[a] ? b : a));
    }

    const s = stages(real);
    net.table([Object.fromEntries(Object.entries(s).map(([k, v]) => [k + "_ms", v.toFixed(3)]))]);
    console.log("eng uzun bosqich:", slowest(s));
  solutionNotes: |
    - `curl -w` o'zgaruvchilarining hammasi so'rov boshidan o'lchangan kumulyativ vaqt: `time_connect` ichida DNS vaqti ham bor. Bosqich davomiyligi ikki qo'shni qiymat farqi.
    - Oddiy HTTP'da TLS yo'q, `time_appconnect` 0 chiqadi. Shuning uchun `tls` uchun shart bor va `request` hisoblashda `Math.max(connect, appconnect)` ishlatiladi.
    - `wait` (`starttransfer - pretransfer`) serverning birinchi baytni qaytarish vaqti: sekin API'larda odatda shu eng katta. Tarmoq bosqichlari (dns, tcp, tls) alohida kichik bo'lsa, muammo ilovada yoki uning orqasida.
    - Yig'indi tekshiruvi (`dns + tcp + tls + request + wait + download = total`) formulalar xato bo'lsa darhol sezdiradi: shu ayniyatni o'z kodingizda ham test qilib qo'ying.
  checklist:
    - "Kumulyativ qiymatlar ayirmaga aylantirilgan, har bosqich uchun to'g'ri ikki maydon"
    - "Oddiy HTTP (`appconnect` 0) da `tls` 0 va `request` `connect` dan hisoblanadi"
    - "Bosqichlar yig'indisi `total` ga millisekund aniqligida teng"
    - "Natija sekundlardan millisekundlarga o'tkazilgan"
---

## Muammo

Dushanba ertalab API sekinlashdi. Kimdir "ping qilib ko'ring" deydi, `ping` esa 0.2 ms bilan javob beryapti. Boshqasi `curl` qiladi va u uch soniya osilib qoladi. Uchinchisi "DNS'dir" deydi. Har kim o'ziga tanish asbobni ishlatadi va har asbob boshqa narsani o'lchaydi, shuning uchun natijalar bir-biriga zid ko'rinadi. `ping` ishlayapti, demak tarmoq yaxshimi? Yo'q: ping faqat ICMP echo yo'lini tekshiradi, sizning so'rovingiz esa DNS, TCP handshake, TLS va HTTP'dan o'tadi, va bu qatlamlarning har birida alohida narsa uzilishi mumkin.

Bu darsning vazifasi xarita: har asbob qaysi savolga javob beradi, nimani ko'rsatadi va nimani ko'rsata olmaydi. Keyin real chiqishlarni o'qishni mashq qilamiz. Darsdagi hamma buyruqlar shu mashinada, uchta network namespace'da (mijoz, router, server) ishga tushirilgan, shuning uchun chiqishlar haqiqiy. Chuqur tahlil (har asbobning ichi) keyingi darslarda: ICMP 21-darsda, traceroute 22-darsda, `ss` va TCP holatlari 42 va 55-darslarda, DNS 64-71-darslarda. Bu yerda ularning umumiy manzarasi.

## Asosiy g'oya

### Zinapoya: pastdan yuqoriga

Tarmoq muammosini qatlam bo'yicha pastdan yuqoriga tekshirish eng ishonchli usul: har qadam navbatdagisi uchun zamin. Har qadam uchun asbob bor:

```mermaid
flowchart TD
    A["Interfeys va manzil to'g'rimi?<br/>ip -br addr"] --> B["Qaysi yo'l tanlanadi?<br/>ip route get"]
    B --> C["Router/qo'shni ko'rinadimi?<br/>ip neigh"]
    C --> D["IP darajasida yetib boradimi?<br/>ping, traceroute, mtr"]
    D --> E["Nom IP'ga aylanadimi?<br/>dig"]
    E --> F["TCP port ochilyaptimi?<br/>ss, curl"]
    F --> G["TLS va HTTP ishlayaptimi?<br/>curl -w, curl -v"]
    G --> H["Hammasi ko'ringan, lekin sekin yoki uziladi<br/>tcpdump"]
```

Asboblar xaritasi:

| Savol | Asbob | Nimani tekshiradi | Nimani ko'rsatmaydi |
|---|---|---|---|
| Interfeys ko'tarilganmi, IP bormi, xato hisoblagichlari? | `ip -br addr`, `ip -s link` | Mahalliy sozlama, interfeys hisoblagichlari | Narigi tomon holati |
| Paket qaysi yo'ldan chiqadi? | `ip route get <ip>` | Kernel qarori: gateway, interfeys, manba IP | Yo'l ishlayotganini |
| Qo'shni (gateway) bilan L2 aloqa bormi? | `ip neigh` | ARP/NDP holati | IP darajasidagi yo'lni |
| Host IP darajasida yetib boriladimi, RTT va yo'qolish? | `ping` | ICMP echo aylanish vaqti | TCP/UDP portlar holatini |
| Yo'lda qaysi hop'gacha boradi? | `traceroute`, `mtr` | Har hop'ning ICMP javobi | Hop'dan o'tuvchi trafikning haqiqiy sifatini |
| Nom nimaga resolve bo'ladi, javob kodi? | `dig` | Aniq nameserver'ga so'rov va javob | Ilovangiz ishlatadigan resolver zanjirini to'liq |
| Port tinglanyaptimi, ulanish qaysi holatda, bufer to'lganmi? | `ss` | Kernel socket jadvali | Tarmoqdagi paketlarni |
| HTTP so'rov qaysi bosqichda sekin yoki uziladi? | `curl -w`, `curl -v` | DNS, TCP, TLS, kutish, yuklab olish vaqtlari, xato kodi | Paket darajasidagi sabab |
| Paketlarda aslida nima bo'ldi? | `tcpdump` (6-dars) | Interfeysdagi har bir frame | Ilova mantig'i |

Eng ko'p uchraydigan xato: bitta asbob natijasini hamma narsa uchun umumlashtirish. `ping` yaxshi bo'lsa TCP yaxshi, `dig` yaxshi bo'lsa ilovaning resolve'i ham yaxshi, deb o'ylash. Quyida har biri uchun real misol bor.

## Chuqurroq: har asbob nimani va qanday ko'rsatadi

### ip: mahalliy holat

```bash
ip netns exec l7c ip -br addr
ip netns exec l7c ip route get 198.51.100.20
```

```text
lo               UNKNOWN        127.0.0.1/8 
v7ca@if102       UP             192.0.2.10/24 
198.51.100.20 via 192.0.2.1 dev v7ca src 192.0.2.10 uid 0 
    cache 
```

`-br` qisqa jadval beradi. `ip route get` kernel qaysi yo'lni tanlashini aytadi: `via` birinchi hop (gateway), `dev` chiqish interfeysi, `src` paketga yoziladigan manba manzil. Bevosita ulangan manzilda `via` bo'lmaydi. Ko'p interfeysli serverlarda (Kubernetes node, VPN) noto'g'ri `src` yoki noto'g'ri `dev` eng ko'p uchraydigan sabab. `ip neigh` gateway'ning L2 holatini ko'rsatadi (`REACHABLE`, `STALE`, `FAILED`: 10-dars), `ip -s link` esa interfeysdagi xato va tashlangan paketlar sonini (`errors`, `dropped`).

### ping: ICMP echo

```bash
ip netns exec l7c ping -c 3 198.51.100.20
```

```text
PING 198.51.100.20 (198.51.100.20) 56(84) bytes of data.
64 bytes from 198.51.100.20: icmp_seq=1 ttl=63 time=0.045 ms
64 bytes from 198.51.100.20: icmp_seq=2 ttl=63 time=0.055 ms
64 bytes from 198.51.100.20: icmp_seq=3 ttl=63 time=0.059 ms

--- 198.51.100.20 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2057ms
rtt min/avg/max/mdev = 0.045/0.053/0.059/0.005 ms
```

`time` echo so'rovi chiqqanidan javob kelguncha o'tgan vaqt, `icmp_seq` ketma-ketlik raqami (yo'qolgan paket uzilishni ko'rsatadi). `ttl=63` javobdagi TTL: server 64 bilan yuborgan, yo'ldagi bitta router uni 1 ga kamaytirdi, shuning uchun mijoz 63 ko'radi. Ping'ning man sahifasi ham aytadi: javobdagi TTL qiymati uzoq tizim qanday boshlang'ich TTL qo'yishiga bog'liq, shuning uchun uni hop soni deb o'qish noaniq usul. Ping'ning chegaralari: ICMP'ni ko'p tarmoq cheklaydi yoki ustuvorligini pasaytiradi; ping ishlasa ham TCP port yopiq bo'lishi mumkin, ping ishlamasa ham ilova ishlashi mumkin. Buni quyida real misolda ko'ramiz.

### traceroute va mtr: yo'l

```bash
ip netns exec l7c traceroute -n -q1 198.51.100.20
ip netns exec l7c mtr -n -r -c 5 198.51.100.20
```

```text
traceroute to 198.51.100.20 (198.51.100.20), 30 hops max, 60 byte packets
 1  192.0.2.1  0.068 ms
 2  198.51.100.20  0.014 ms
Start: 2026-12-15T15:57:16+0000
HOST: vm                          Loss%   Snt   Last   Avg  Best  Wrst StDev
  1.|-- 192.0.2.1                  0.0%     5    0.1   0.1   0.1   0.1   0.0
  2.|-- 198.51.100.20              0.0%     5    0.1   0.1   0.1   0.2   0.1
```

Traceroute TTL'ni 1 dan boshlab oshiradi: TTL nolga tushgan router paketni tashlaydi va ICMP `time exceeded` yuboradi, shu orqali har hop manzili ma'lum bo'ladi. `traceroute` odatda UDP probe'larni 33434 dan boshlanuvchi portlarga yuboradi, oxirgi hop esa `port unreachable` bilan javob beradi (22-darsda batafsil). `mtr` shu mantiqni doimiy takrorlaydi va har hop uchun yo'qolish va kechikish statistikasini yig'adi. `*` hop javob bermadi degani: router ICMP'ni yubormaydi, filtr tashlaydi yoki javob qaytishda yo'qoldi. Bu hop'ning o'zi o'lik degani emas. Mtr o'qishda asosiy qoida: yo'qolish faqat oxirgi hop'larda ham ko'rinsa haqiqiy; faqat oraliq hop'da bor, keyingilarida yo'q bo'lsa, u router'ning o'z javoblarini cheklashi.

### ss: socket holati

```bash
ip netns exec l7s ss -ltn
ip netns exec l7c ss -tin state established dst 198.51.100.20
```

```text
State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
LISTEN 0      5      198.51.100.20:8443      0.0.0.0:*          
LISTEN 0      5      198.51.100.20:8080      0.0.0.0:*          
Recv-Q Send-Q Local Address:Port   Peer Address:PortProcess
157    0         192.0.2.10:60402 198.51.100.20:8080
	 bbr wscale:10,10 rto:204 rtt:0.029/0.016 ato:40 mss:1448 pmtu:1500 rcvmss:536 advmss:1448 cwnd:11 bytes_sent:31 bytes_acked:32 bytes_received:157 segs_out:5 segs_in:4 data_segs_out:1 data_segs_in:2 bbr:(bw:965333096bps,mrtt:0.012,pacing_gain:2.88672,cwnd_gain:2.88672) send 4393931034bps lastsnd:1184 lastrcv:884 lastack:884 pacing_rate 10345422656bps delivery_rate 965333328bps delivered:2 app_limited rcv_space:14480 rcv_ssthresh:64088 minrtt:0.012 snd_wnd:65536
```

Asosiy opsiyalar: `-t` TCP, `-u` UDP, `-l` faqat tinglovchilar, `-n` nomlarsiz raqamlar, `-p` jarayon, `-i` ichki TCP ma'lumotlari (`rtt`, `rto`, `cwnd`, `bytes_acked` va boshqalar), `-o` taymerlar, `-m` xotira, `-s` umumiy statistika. Filtr: `state established`, `dport = :8080`, `dst 198.51.100.20`. Navbat ustunlari bu laboratoriyada shunday ko'rindi: tinglovchi socket'da `Send-Q` 5 (bu Python serverning `listen` navbat uzunligi), ulangan socket'da `Recv-Q 157` mijoz hali o'qimagan 157 bayt javob, `bytes_received:157` ga mos. `Recv-Q` doim noldan katta tursa, ilova o'qimayapti. Katta `Send-Q` esa peer bayt tasdiqlamayotganini bildiradi. Ichki maydonlar 55-darsda.

### dig: nom

```bash
ip netns exec l7c dig api.example.com AAAA +noall +comments
ip netns exec l7c dig nope.example.com +noall +comments
ip netns exec l7c dig +short api.example.com
```

```text
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 39420
;; flags: qr aa rd ra; QUERY: 1, ANSWER: 0, AUTHORITY: 0, ADDITIONAL: 0

;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NXDOMAIN, id: 25593
;; flags: qr aa rd ra; QUERY: 1, ANSWER: 0, AUTHORITY: 0, ADDITIONAL: 0
198.51.100.20
```

`dig` so'rovni ko'rsatilgan nameserver'ga (`@server`), bo'lmasa `/etc/resolv.conf` dagi serverlarga yuboradi (dig hujjatida shunday yozilgan). Shu muhitda nameserver Python'da yozilgan kichik UDP server: `api.example.com` uchun A record'i bor. `status: NOERROR` va `ANSWER: 0` AAAA so'rovida: nom mavjud, lekin shu turdagi yozuv yo'q (NODATA). `nope.example.com` uchun `NXDOMAIN`: nomning o'zi yo'q. Ikkalasi turli oqibat beradi: birinchisida IPv4 bilan ishlash davom etadi, ikkinchisida ulanish umuman bo'lmaydi. Eslatma: `dig` o'z so'rovini yuboradi, ilovangiz esa tizim resolver'idan (`getaddrinfo`, `/etc/hosts`, `search` domenlar) o'tadi: `dig` ishlasa ham ilovada resolve xatosi bo'lishi mumkin (71-dars).

### curl: HTTP bosqichlari

```bash
curl --noproxy '*' -s -o /dev/null -w 'dns=%{time_namelookup} tcp=%{time_connect} tls=%{time_appconnect} pre=%{time_pretransfer} ttfb=%{time_starttransfer} total=%{time_total}\n' http://api.example.com:8080/slow
curl --noproxy '*' -s -o /dev/null -w '...' -k https://api.example.com:8443/slow
```

```text
dns=0.004021 tcp=0.004096 tls=0.000000 pre=0.004119 ttfb=0.308124 total=0.308201
dns=0.000802 tcp=0.000913 tls=0.004640 pre=0.004693 ttfb=0.306101 total=0.306176
```

Birinchi qator oddiy HTTP, ikkinchisi HTTPS (o'z-o'zidan imzolangan sertifikat uchun `-k`). Lokal server `/slow` yo'lida javob berishdan oldin 300 ms kutadi. Hamma qiymat kumulyativ: so'rov boshidan sekundda. `tcp` ichida DNS vaqti ham bor, shuning uchun TCP handshake davomiyligi `connect - namelookup`. HTTP'da `tls` 0: TLS yo'q. `ttfb` (time to first byte) va `pre` farqi serverning javobni tayyorlash vaqti: ikkala qatorda ham 300 ms atrofida, tarmoq bosqichlari esa millisekundlar. Aynan shu hisobni mashqda kodga aylantiramiz. Qo'shimcha: `--resolve host:port:ip` nomni qo'lda bog'laydi (DNS'ni chetlab o'tish), `-v` TLS va header'larni ko'rsatadi, `-w '%{json}'` hamma o'zgaruvchini JSON qiladi. `--noproxy '*'` muhitdagi `HTTPS_PROXY` kabi o'zgaruvchilarni o'chiradi: bu sandboxda ular lokal manzillarga ulanishni buzgani uchun kerak bo'ldi, production'da esa `curl -v` birinchi qatorlarida proksi ishlatilayotganini ko'rsatadi va bu kutilmagan kechikish sababi bo'lishi mumkin.

## Misol: asboblar va paketlar

### ping va traceroute paketlari

Har asbob oxir-oqibat paket yuboradi. Quyida ping so'rovi, uning javobi va traceroute'ning birinchi probe'iga router yuborgan `time exceeded` paketi (`tcpdump -w` bilan ushlangan) laboratoriyada ochiladi:

```net run
// ping va traceroute paketlari, `tcpdump -w` bilan ushlangan (192.0.2.10 mijoz, 192.0.2.1 router, 198.51.100.20 server).
const frames: Record<string, Uint8Array> = {
  "ping so'rovi": net.hex(`
  0x0000:  02af 1f7f d34e 9afc 32ab 7b5d 0800 4500
  0x0010:  0054 bc67 4000 4001 91ef c000 020a c633
  0x0020:  6414 0800 4f22 30ff 0001 9663 216b 0000
  0x0030:  0000 f43b 0d00 0000 0000 1011 1213 1415
  0x0040:  1617 1819 1a1b 1c1d 1e1f 2021 2223 2425
  0x0050:  2627 2829 2a2b 2c2d 2e2f 3031 3233 3435
  0x0060:  3637`),
  "ping javobi": net.hex(`
  0x0000:  9afc 32ab 7b5d 02af 1f7f d34e 0800 4500
  0x0010:  0054 1630 0000 3f01 7927 c633 6414 c000
  0x0020:  020a 0000 5722 30ff 0001 9663 216b 0000
  0x0030:  0000 f43b 0d00 0000 0000 1011 1213 1415
  0x0040:  1617 1819 1a1b 1c1d 1e1f 2021 2223 2425
  0x0050:  2627 2829 2a2b 2c2d 2e2f 3031 3233 3435
  0x0060:  3637`),
  "traceroute, 1-hop": net.hex(`
  0x0000:  9afc 32ab 7b5d 02af 1f7f d34e 0800 45c0
  0x0010:  0058 e18e 0000 4001 144b c000 0201 c000
  0x0020:  020a 0b00 b460 0000 0000 4500 003c d744
  0x0030:  0000 0111 f61a c000 020a c633 6414 dc4b
  0x0040:  829a 0028 ec8b 4041 4243 4445 4647 4849
  0x0050:  4a4b 4c4d 4e4f 5051 5253 5455 5657 5859
  0x0060:  5a5b 5c5d 5e5f`),
};
const rows = [];
for (const [nom, f] of Object.entries(frames)) {
  const ip = net.ipv4.decode(net.ethernet.decode(f).payload);
  const m = net.icmp.decode(ip.payload);
  let tafsilot = `id=${m.id} seq=${m.seq}`;
  if (m.type === 11) {
    const inner = net.ipv4.decode(m.payload); // ICMP xato xabari asl paketning boshini qaytaradi
    const u = net.udp.decode(inner.payload);
    tafsilot = `asl paket: UDP ${inner.src}:${u.srcPort} > ${inner.dst}:${u.dstPort}, TTL=${inner.ttl}`;
  }
  rows.push({ paket: nom, kimdan: ip.src, ttl: ip.ttl, icmp: `${m.typeName} (${m.type}/${m.code})`, tafsilot });
}
net.table(rows);
```

```text
 paket             | kimdan        | ttl | icmp                 | tafsilot
-------------------+---------------+-----+----------------------+--------------------------------------------------------------
 ping so'rovi      | 192.0.2.10    | 64  | echo request (8/0)   | id=12543 seq=1
 ping javobi       | 198.51.100.20 | 63  | echo reply (0/0)     | id=12543 seq=1
 traceroute, 1-hop | 192.0.2.1     | 64  | time exceeded (11/0) | asl paket: UDP 192.0.2.10:56395 > 198.51.100.20:33434, TTL=1
```

Ping so'rovi va javobi bir `id` va `seq` ga ega: shu bilan ping javobni so'rovga moslaydi. Javobdagi `ttl` 63 (64 dan bitta router ayirdi). Uchinchi paket router `192.0.2.1` dan keldi va ICMP xato xabari asl paketning boshini qaytaradi: bu yerda mijozning UDP probe'i (`TTL=1`, manzil porti 33434). Traceroute javobni ana shu qaytarilgan paket bo'yicha probe'ga moslaydi.

### traceroute mexanizmi simulyatorda

Endi mexanizmni o'zimiz takrorlaymiz: mijoz-router-router-server zanjirida TTL 1, 2, 3... bilan ping yuboramiz. Ikkinchi stsenariyda router'lar orasidagi link uziladi.

```net run
// traceroute mexanizmi: TTL=1,2,3... bilan probe yuboriladi, har router TTL tugaganda "time exceeded" qaytaradi.
function traceroute(brokenAfterR1: boolean) {
  const sim = new net.Sim({ seed: 1 });
  const c = sim.host("client", { ip: "192.0.2.10/24", gateway: "192.0.2.1" });
  const r1 = sim.router("r1");
  const r2 = sim.router("r2");
  const s = sim.host("server", { ip: "198.51.100.20/24", gateway: "198.51.100.1" });
  sim.connect(c, r1, { delay: 1 }, { b: "192.0.2.1/24" });
  const mid = sim.connect(r1, r2, { delay: 8 }, { a: "203.0.113.1/30", b: "203.0.113.2/30" });
  sim.connect(r2, s, { delay: 3 }, { a: "198.51.100.1/24" });
  r1.route("198.51.100.0/24", "203.0.113.2");
  r2.route("192.0.2.0/24", "203.0.113.1");
  if (brokenAfterR1) mid.link.up = false;
  const hops: Record<number, string> = {};
  for (let ttl = 1; ttl <= 5; ttl++) {
    hops[ttl] = "*";
    sim.after(ttl * 200, () => c.ping("198.51.100.20", { ttl }, (r) => (hops[ttl] = `${r.from}  ${r.rtt.toFixed(1)} ms  (${r.type})`)));
  }
  sim.run({ until: 1500 });
  const rows = Object.entries(hops).map(([ttl, javob]) => ({ ttl: Number(ttl), javob }));
  const last = rows.findIndex((r) => r.javob.includes("echo-reply")); // traceroute manzilga yetganda to'xtaydi
  return last < 0 ? rows : rows.slice(0, last + 1);
}
console.log("sog'lom yo'l:");
net.table(traceroute(false));
console.log("r1-r2 link uzilgan:");
net.table(traceroute(true));
```

```text
sog'lom yo'l:
 ttl | javob
-----+---------------------------------------
 1   | 192.0.2.1  2.0 ms  (time-exceeded)
 2   | 203.0.113.2  18.0 ms  (time-exceeded)
 3   | 198.51.100.20  24.0 ms  (echo-reply)
r1-r2 link uzilgan:
 ttl | javob
-----+------------------------------------
 1   | 192.0.2.1  2.0 ms  (time-exceeded)
 2   | *
 3   | *
 4   | *
 5   | *
```

Sog'lom yo'lda har TTL yangi hop'ni ochadi: avval `r1`, keyin `r2` (RTT 18 ms) va TTL 3 da server o'zi `echo-reply` beradi. Real traceroute shu yerda to'xtaydi. Link uzilganda birinchi hop hali javob beradi, qolganlari jim: `*` ketma-ketligi "oxirgi javob bergan hop'dan keyin biror joyda yo'l uzilgan" ma'nosi. Bu simulyator (model): millisekundlar real o'lchov emas.

### Ping ishlaydi, curl osilib qoladi

Endi real muammo. Router namespace'ida `nft` bilan 8080 TCP portga ketayotgan paketlarni jim tashlaydigan qoida qo'shdik (`tcp dport 8080 drop`). Mijozdan:

```bash
ip netns exec l7c curl --noproxy '*' -sS -o /dev/null --connect-timeout 3 http://198.51.100.20:8080/
ip netns exec l7c ss -tan state syn-sent     # curl osilib turgan paytda
ip netns exec l7c ping -c 2 198.51.100.20
ip netns exec l7c traceroute -n -T -p 8080 -q 1 -w 1 -m 4 198.51.100.20
```

```text
Recv-Q Send-Q Local Address:Port   Peer Address:PortProcess
0      1         192.0.2.10:49082 198.51.100.20:8080       
curl: (28) Failed to connect to 198.51.100.20 port 8080 after 3002 ms: Timeout was reached
exit=28
--- 198.51.100.20 ping statistics ---
2 packets transmitted, 2 received, 0% packet loss, time 1010ms
rtt min/avg/max/mdev = 0.043/0.064/0.085/0.021 ms
traceroute to 198.51.100.20 (198.51.100.20), 4 hops max, 60 byte packets
 1  192.0.2.1  0.044 ms
 2  *
 3  *
 4  *
```

Hamma belgilar bir tomonga ishora qiladi: `ss` ulanishni `SYN-SENT` da ko'rsatadi (Send-Q 1), curl aniq 3002 ms dan keyin timeout beradi (exit 28), ping esa ishlaydi, chunki ICMP boshqa yo'ldan o'tadi. TCP probe'li traceroute (`-T -p 8080`) hop 1 gacha boradi va undan keyin jim: tashlayotgan router'dan keyin yoki shu router'ning o'zida. Taqqoslash uchun port 9 (hech kim tinglamaydi) boshqacha natija berdi: tez rad etish.

```text
curl: (7) Failed to connect to 198.51.100.20 port 9 after 0 ms: Couldn't connect to server
exit=7
curl: (6) Could not resolve host: nope.example.com
exit=6
```

Uchta chiqish kodi uchta turli joyni ko'rsatadi: 6 nom resolve bo'lmadi (DNS), 7 ulanish tez rad etildi (host javob berdi, port yopiq) va 28 vaqt tugadi (javob umuman yo'q). Teskari holat ham bor: ICMP echo'ni tashlaydigan qoida qo'shilganda `ping` `100% packet loss` ko'rsatdi, lekin `curl https://api.example.com:8443/` HTTP `200` qaytardi. Ping ishlamasa ham xizmat ishlashi mumkin.

### Mashq: curl vaqtlarini bosqichlarga ajrating

`stages(t)` funksiyasini yozing: kumulyativ `curl -w` qiymatlaridan DNS, TCP, TLS, so'rov, kutish va yuklab olish davomiyligini millisekundda hisoblasin. Starter qiymatlarni to'g'ridan-to'g'ri ko'chiradi, shuning uchun hamma bosqich noto'g'ri chiqadi (`dns` dan boshqa).

```net run
// curl -w ning vaqt o'zgaruvchilari (sekund): har biri so'rov boshidan hisoblangan KUMULYATIV qiymat.
type Timers = { namelookup: number; connect: number; appconnect: number; pretransfer: number; starttransfer: number; total: number };
type Stages = { dns: number; tcp: number; tls: number; request: number; wait: number; download: number };

// Shu muhitda olingan haqiqiy HTTPS so'rov (curl -k https://api.example.com:8443/slow).
const real: Timers = { namelookup: 0.000802, connect: 0.000913, appconnect: 0.00464, pretransfer: 0.004693, starttransfer: 0.306101, total: 0.306176 };

// Bosqichlar davomiyligini millisekundda qaytaring.
function stages(t: Timers): Stages {
  // TODO: kumulyativ qiymatlardan har bosqichning o'z davomiyligini ajrating.
  return {
    dns: t.namelookup * 1000,
    tcp: t.connect * 1000,
    tls: t.appconnect * 1000,
    request: t.pretransfer * 1000,
    wait: t.starttransfer * 1000,
    download: t.total * 1000,
  };
}

// Eng uzun bosqich nomi.
function slowest(s: Stages): keyof Stages {
  return (Object.keys(s) as (keyof Stages)[]).reduce((a, b) => (s[b] > s[a] ? b : a));
}

const s = stages(real);
net.table([Object.fromEntries(Object.entries(s).map(([k, v]) => [k + "_ms", v.toFixed(3)]))]);
console.log("eng uzun bosqich:", slowest(s));
```

```net test
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const sum = (s: Stages) => s.dns + s.tcp + s.tls + s.request + s.wait + s.download;
check("HTTPS: tls = appconnect - connect, wait = starttransfer - pretransfer", () => {
  const s = stages(real);
  return near(s.tls, 3.727) && near(s.wait, 301.408) && near(s.tcp, 0.111);
});
check("bosqichlar yig'indisi total'ga teng (HTTPS)", () => near(sum(stages(real)), real.total * 1000));
const plain: Timers = { namelookup: 0.004021, connect: 0.004096, appconnect: 0, pretransfer: 0.004119, starttransfer: 0.308124, total: 0.308201 };
check("oddiy HTTP: tls 0, request connect'dan hisoblanadi", () => {
  const s = stages(plain);
  return s.tls === 0 && near(s.request, 0.023) && near(sum(s), plain.total * 1000);
});
check("sekin DNS: eng uzun bosqich dns", () => slowest(stages({ namelookup: 1.2, connect: 1.2004, appconnect: 1.2051, pretransfer: 1.2052, starttransfer: 1.2301, total: 1.2305 })) === "dns");
check("sekin yuklab olish: eng uzun bosqich download", () => {
  const s = stages({ namelookup: 0.001, connect: 0.003, appconnect: 0.012, pretransfer: 0.0121, starttransfer: 0.05, total: 2.5 });
  return slowest(s) === "download" && near(s.download, 2450);
});
check("sekin server: eng uzun bosqich wait", () => slowest(stages({ namelookup: 0.0005, connect: 0.0006, appconnect: 0.005, pretransfer: 0.0051, starttransfer: 0.9, total: 0.9004 })) === "wait");
```

Starterda `wait` va `download` kumulyativ qiymatning o'zi bo'lgani uchun yig'indi `total` dan ancha katta chiqadi: shu tekshiruv xatoni darhol ko'rsatadi.

## Qachon qo'llamaslik kerak

- **Ping natijasini xizmat sog'lig'i deb o'qish.** Ping ICMP'ni tekshiradi, sizning xizmatingiz TCP portda. Healthcheck sifatida to'liq so'rov (curl yoki HTTP probe) ishlating.
- **traceroute/mtr'ni qat'iy dalil deb olish.** Oraliq hop'ning javobsizligi yoki yuqori RTT'si ko'pincha router o'z javoblariga ustuvorlik bermasligining oqibati. Dalil faqat oxirgi hop'larda ham takrorlansa. Probe turi ham muhim: UDP, ICMP va TCP probe'lar turli filtrlardan o'tadi (`traceroute -I` va `-T`).
- **dig bilan ilova resolve'ini isbotlash.** dig tizim resolver zanjiridan o'tmaydi. Ilovadagi resolve muammosini ilova tomonidan (`getent hosts`, Node.js `dns.lookup`) tekshiring.
- **curl vaqtlarini bitta o'lchovdan baholash.** Bitta so'rov tasodifiy: kesh, DNS keshi, ulanish puli natijani o'zgartiradi. Bir necha marta takrorlang, taqsimotni ko'ring.
- **ss'ni "tarmoq asbobi" deb o'ylash.** ss kernel socket jadvalini ko'rsatadi, tarmoqda nima bo'lganini emas. Paket yo'qolishi bo'lsa, `tcpdump` kerak.
- **Namespace va Kubernetes ichida host asboblari.** Asbobni ishlatayotgan network namespace'ingiz tekshirmoqchi bo'lgan namespace bilan bir xil bo'lishi shart: `ip`, `ss`, `ping` faqat o'z namespace'ini ko'radi. Bu darsdagi `ip netns exec` shuning uchun.

## Production'da

- Tartib: `curl -w` bilan qaysi bosqich sekinligini aniqlang, so'ng shu bosqichning asbobiga o'ting: DNS bo'lsa `dig`, ulanish bo'lsa `ss` va `traceroute -T`, kutish bo'lsa server loglari va metrikalar.
- Exit kodlarini monitoringda ajrating: 6 (resolve), 7 (refused) va 28 (timeout) turli tashkilotlarga yo'naltiriladi: DNS jamoasi, deploy/port, tarmoq/firewall.
- Ilova va monitoring uchun vaqtlarni bo'laklab yig'ing (DNS, TCP, TLS, TTFB), umumiy so'rov vaqti yetarli emas. `curl -w '%{json}'` skriptlar uchun qulay.
- `mtr` ni ikki yo'nalishda ishlating (mijozdan serverga va teskarisi): yo'l asimmetrik bo'lishi mumkin va faqat bir tomonlama ko'rinish chalg'itadi.
- `ss -s` va `ss -tan state syn-sent` bilan SYN javobsiz qolgan ulanishlarni ushlang; `-o` bilan retransmission taymerlarini ko'ring.
- Natijalarni yozib boring: hodisa paytida chiqishni vaqt bilan saqlang, keyin tcpdump faylini (6-dars) o'sha daqiqaga solishtiring.
- Muammo hech qaysi asbobda aniq bo'lmasa, paketni ko'ring: 99-darsda qatlam bo'yicha qidirish metodologiyasi.

## Xulosa

- Har asbob bitta savolga javob beradi: `ip` mahalliy sozlama va yo'l, `ping` ICMP yetib borishi, `traceroute` va `mtr` hop'lar, `dig` nom, `ss` socket holati, `curl` HTTP bosqichlari, `tcpdump` paketlar.
- Muammoni pastdan yuqoriga qidiring: interfeys va route, yetib borish, DNS, TCP, TLS, HTTP. Bitta asbob natijasini boshqa qatlamga umumlashtirmang: ping yaxshi bo'lsa ham TCP port yopiq yoki jim tashlanayotgan bo'lishi mumkin.
- curl chiqish kodi qatlamni ko'rsatadi: 6 resolve, 7 refused (tez, RST), 28 timeout (sukut). `ss` da `SYN-SENT` javobsiz SYN belgisi.
- `curl -w` vaqtlari kumulyativ; bosqich davomiyligi ikki qo'shni qiymat farqi. Sekin API'da odatda eng katta qism `starttransfer` va `pretransfer` farqi, ya'ni server javobi.
- Traceroute TTL'ni oshirib, har router'ning ICMP `time exceeded` javobi orqali yo'lni ochadi; `*` va oraliq hop'dagi yo'qolish o'z-o'zidan nosozlik emas.
