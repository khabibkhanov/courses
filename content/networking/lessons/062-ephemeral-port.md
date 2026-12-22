---
n: 62
slug: ephemeral-port
title: "Ephemeral port tugashi va TIME_WAIT"
summary: "Klient har chiqish ulanishida mahalliy (ephemeral) port oladi va Linux uni ip_local_port_range (default 32768-60999) ichidan tanlaydi. Ulanishni birinchi yopgan tomonda 60 soniya TIME_WAIT qoladi va port shu muddat band. Nega 'connect EADDRNOTAVAIL' chiqadi, nega bu faqat bitta manzilga (dst IP va port) ko'p ulanishda sodir bo'ladi: ulanish 4-tuple bilan aniqlanadi. Hisob: port soni bo'lingan TIME_WAIT muddatiga teng chegara (bitta manzilga 470 ulanish/s atrofida). Real Linux'da toraytirilgan range bilan EADDRNOTAVAIL, boshqa dst portda esa o'sha local port qayta ishlatilishi, tcp_tw_reuse, Node.js'da agent: false va keepAlive taqqoslash. Modelda ulanish tezligi va xatolar."
duration: 50
sources:
  - id: ip-sysctl
    note: "ip_local_port_range (default 32768 va 60999), ip_local_reserved_ports, tcp_tw_reuse (0, 1, 2; default 2: faqat loopback) va tcp_tw_reuse_delay (default 1000 ms), tcp_fin_timeout (orphan FIN_WAIT_2 uchun, TIME_WAIT uchun emas), tcp_max_tw_buckets, ip_autobind_reuse"
  - id: rfc6056
    note: "2.1: IANA dynamic range 49152-65535; 2.2: ephemeral port tanlash natijasi unikal ulanish identifikatori bo'lishi kerak; 3.2: algoritmlar 1024-65535 ni ishlatishi, xizmat portlari ro'yxatdan chiqarilishi tavsiyasi"
  - id: rfc1337
    note: "TIME-WAIT assassination xavfi (TIME-WAIT holatida kelgan RST holatni yo'q qilishi) va tavsiya F1: TIME-WAIT'dagi RST'ni e'tiborsiz qoldirish; Linux'da shu uchun tcp_rfc1337 sozlamasi bor"
quiz:
  - q: "Node.js servisi bitta ichki API'ga (10.0.0.50:8080) har soniyada 800 ta so'rov yuboradi, har so'rov uchun yangi ulanish ochadi va birinchi yopadi (keepAlive yo'q). Bir necha soniyadan keyin 'connect EADDRNOTAVAIL 10.0.0.50:8080' chiqadi. ss'da shu manzilga 28 ming TIME-WAIT. Eng to'g'ri tuzatish qaysi?"
    options:
      - "tcp_fin_timeout ni 10 ga tushirish"
      - "Ulanishlarni qayta ishlatish (keepAlive Agent), bu ulanish tezligini keskin kamaytiradi"
      - "ip_local_port_range ni 1024 65535 ga kengaytirib, boshqa hech narsani o'zgartirmaslik"
      - "Server tomonda SO_REUSEADDR ni yoqish"
    answer: 1
    explain: "Chegara = port soni / 60 s: 28232 / 60 = 470 ulanish/s bitta dst uchun, 800 undan oshadi. Asosiy yechim ulanish tezligini kamaytirish (pool). Range'ni kengaytirish (64512 / 60 = 1075/s) kamdan-kam yordam beradi va faqat vaqtincha; tcp_fin_timeout orphan FIN_WAIT_2 uchun, TIME_WAIT 60 s qoladi; SO_REUSEADDR bind qoidasini o'zgartiradi, klientning port tanlashiga tegmaydi."
  - q: "Narrow range (40000-40009) bilan 10 ta ulanishdan keyin 192.0.2.2:8080 ga 11-ulanish EADDRNOTAVAIL berdi. Shu klient 192.0.2.2:8081 ga ulanganda esa ish o'tdi va local port 40002 ishlatildi (u ham 8080 ga TIME-WAIT'da). Nega?"
    options:
      - "8081 porti Linux'da maxsus hisoblanib, unga TIME-WAIT cheklovi qo'llanmaydi"
      - "Kernel har bir remote port uchun alohida ephemeral range ajratib qo'yadi"
      - "Ulanish 4-tuple bilan aniqlanadi: boshqa remote portga port yana yaraydi"
      - "40002 porti 11-ulanish paytigacha 8080 bo'yicha TIME-WAIT'dan chiqib ketgan"
    answer: 2
    explain: "TIME-WAIT yozuvi shu 4-tuple'ni band qiladi, boshqa tuple'ni emas. Shu sababli ephemeral port 'tugashi' dst manzil bo'yicha hisoblanadi: ko'p backend IP yoki port bo'lsa sig'im ko'payadi. ss'da 40002 ikki yozuvda, 8080 va 8081 bilan turibdi."
  - q: "Ephemeral range 32768-60999. Klient bitta backend'ga (bitta IP:port) ulanishni har so'rovda ochib birinchi yopadi, TIME_WAIT 60 s. Backend'lar ikkitaga ko'paytirildi (yuk teng bo'linadi). Tuzatishdan keyin chegara nechaga o'zgaradi?"
    options:
      - "470 dan 235 ulanish/s ga kamayadi: portlar backend'lar orasida bo'linadi"
      - "O'zgarmaydi, 470 ulanish/s: port soni va TIME_WAIT muddati o'sha-o'sha"
      - "470 dan 28232 ulanish/s ga oshadi: TIME_WAIT endi portni band qilmaydi"
      - "470 dan 941 ulanish/s ga oshadi: har bir dst uchun 28232 port alohida sanaladi"
    answer: 3
    explain: "Har (local IP, remote IP, remote port) uchun mahalliy port sig'imi alohida: 28232 / 60 = 470.5/s. Ikki backend ikki baravar 4-tuple maydoni beradi, shuning uchun jami 941/s. Bu hisob modelda ham ko'rsatildi: 60 ulanish/s, 30 portli range, bitta dst da xato, ikkita dst da deyarli yo'q."
  - q: "tcp_tw_reuse default qiymati (Linux, ip-sysctl hujjati) 2. Pod bir node'dagi boshqa pod'ga (boshqa IP) TIME_WAIT ko'p ulanish ochmoqda. Bu sozlama yordam beradimi?"
    options:
      - "Ha: 2 qiymati barcha chiqish ulanishlarida TIME_WAIT portini qayta ishlatadi"
      - "Yo'q: 2 faqat loopback uchun, boshqa IP'ga 1 qiymati kerak"
      - "Yo'q: tcp_tw_reuse faqat serverga kirib kelgan ulanishlarga ta'sir qiladi"
      - "Ha, lekin faqat tcp_max_tw_buckets qiymati ham nolga o'rnatilgan bo'lsa"
    answer: 1
    explain: "ip-sysctl: 0 o'chiq, 1 global, 2 faqat loopback, default 2. Reuse faqat chiqish (connect) tomoniga tegishli va tcp_tw_reuse_delay (default 1000 ms) dan keyin ruxsat beriladi; protokol uchun xavfsizlik timestamp'larga bog'liq (45-dars). tcp_max_tw_buckets ni nolga o'rnatish TIME_WAIT'ni darhol yo'q qiladi va xavfsizlikni buzadi, hujjat buni qilmaslikni aytadi."
  - q: "HTTP/1.1 klient va server keep-alive'siz ishlaganda, ephemeral port tugashi qaysi tomonda sodir bo'ladi?"
    options:
      - "Har doim serverda: u tinglaydi va har ulanishga yangi ephemeral port sarflaydi"
      - "Klientda, agar u birinchi yopsa; server yopsa port tugamaydi"
      - "Hech qaysi tomonda: keep-alive'siz yopilgan ulanish TIME_WAIT qoldirmaydi"
      - "Ikkala tomonda teng: har ulanish ikkalasidan bittadan ephemeral port oladi"
    answer: 1
    explain: "Ephemeral port'ni klient (connect qiluvchi) sarflaydi. TIME_WAIT yozuvi birinchi yopgan tomonda: serverda u server portini ushlaydi, lekin 4-tuple har xil bo'lgani uchun muammo emas (xotira va conntrack bundan mustasno). Laboratoriyada Connection: close bilan 200 so'rovdan 42 TIME_WAIT klientda, 158 serverda qoldi."
  - q: "Qaysi buyruq 'bu host port tugashiga yaqinmi?' savoliga eng to'g'ridan-to'g'ri javob beradi?"
    options:
      - "Bitta dst IP:port'ga TIME-WAIT sonini port range kengligi bilan solishtirish"
      - "`ss -tln` bilan tinglayotgan portlarni sanab, port range bilan solishtirish"
      - "`netstat -i` bilan interfeysdagi drop va xato hisoblagichlarini kuzatib borish"
      - "`ip route get <dst>` bilan chiquvchi interfeys va manba IP'ni tekshirib ko'rish"
    answer: 0
    explain: "Chegara dst bo'yicha hisoblanadi: shu manzilga TIME-WAIT yozuvlari soni range kengligiga (28232 default) yaqinlashsa, yangi connect EADDRNOTAVAIL beradi. ss -tln faqat tinglovchilarni ko'rsatadi, netstat -i interfeys hisoblagichlari, ip route get yo'nalishni."
task:
  title: "ss'dan har manzil bo'yicha qolgan portlarni hisoblash"
  prompt: |
    Ikkita funksiya yozing.

    `perDestination(ss, low, high)` - `ss -tan` chiqishi (matn, birinchi qator sarlavha) va ephemeral range `[low, high]` bo'yicha har masofaviy manzil (peer `ip:port`) uchun `{ dst, used, free }` ro'yxatini qaytaradi. `used` - shu manzilga `TIME-WAIT` holatidagi va mahalliy porti `[low, high]` ichidagi yozuvlar soni, `free = (high - low + 1) - used`. Ro'yxat `used` bo'yicha kamayish tartibida (teng bo'lsa `dst` bo'yicha alifbo). `TIME-WAIT` bo'lmagan qatorlar va range'dan tashqari mahalliy portlar hisobga olinmaydi.

    `maxNewConnPerSec(low, high, twSeconds)` - bitta manzilga doimiy ushlab turish mumkin bo'lgan eng ko'p yangi ulanish tezligi (butun songa pastga yaxlitlab): `floor((high - low + 1) / twSeconds)`.

    Mahalliy manzil - to'rtinchi ustun, peer - beshinchi. Port - manzilning oxirgi `:` dan keyingi qismi.
  lang: ts
  starter: |
    const ss = `State     Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
    TIME-WAIT 0      0          192.0.2.1:40000    192.0.2.2:8080
    TIME-WAIT 0      0          192.0.2.1:40001    192.0.2.2:8080
    TIME-WAIT 0      0          192.0.2.1:40002    192.0.2.2:8080
    TIME-WAIT 0      0          192.0.2.1:40002    192.0.2.2:8081
    TIME-WAIT 0      0          192.0.2.1:40006    192.0.2.2:8081
    ESTAB     0      0          192.0.2.1:40007    192.0.2.2:8080`;

    type Row = { dst: string; used: number; free: number };

    function perDestination(ss: string, low: number, high: number): Row[] {
      // TODO: TIME-WAIT qatorlarini peer bo'yicha sanang
      return [];
    }

    function maxNewConnPerSec(low: number, high: number, twSeconds: number): number {
      // TODO
      return 0;
    }

    console.log(perDestination(ss, 40000, 40009));
    console.log(maxNewConnPerSec(32768, 60999, 60));
  solution: |
    const ss = `State     Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
    TIME-WAIT 0      0          192.0.2.1:40000    192.0.2.2:8080
    TIME-WAIT 0      0          192.0.2.1:40001    192.0.2.2:8080
    TIME-WAIT 0      0          192.0.2.1:40002    192.0.2.2:8080
    TIME-WAIT 0      0          192.0.2.1:40002    192.0.2.2:8081
    TIME-WAIT 0      0          192.0.2.1:40006    192.0.2.2:8081
    ESTAB     0      0          192.0.2.1:40007    192.0.2.2:8080`;

    type Row = { dst: string; used: number; free: number };

    function perDestination(ss: string, low: number, high: number): Row[] {
      const used = new Map<string, number>();
      for (const line of ss.split("\n").slice(1)) {
        const f = line.trim().split(/\s+/);
        if (f.length < 5 || f[0] !== "TIME-WAIT") continue;
        const port = Number(f[3].slice(f[3].lastIndexOf(":") + 1));
        if (port < low || port > high) continue;
        used.set(f[4], (used.get(f[4]) ?? 0) + 1);
      }
      const size = high - low + 1;
      return [...used.entries()]
        .map(([dst, u]) => ({ dst, used: u, free: size - u }))
        .sort((a, b) => b.used - a.used || (a.dst < b.dst ? -1 : 1));
    }

    function maxNewConnPerSec(low: number, high: number, twSeconds: number): number {
      return Math.floor((high - low + 1) / twSeconds);
    }

    console.log(perDestination(ss, 40000, 40009));
    console.log(maxNewConnPerSec(32768, 60999, 60));
  solutionNotes: |
    - Ustunlar bo'shliq bilan ajratilgan: `trim().split(/\s+/)`. Holat `f[0]`, mahalliy manzil `f[3]`, peer `f[4]`. Port - oxirgi `:` dan keyingi qism (IPv6 manzillarda ham to'g'ri).
    - Guruhlash kaliti peer manzil (IP va port birgalikda), chunki 4-tuple'ning o'zgaruvchi qismi shu (mahalliy IP bir xil). `192.0.2.2:8080` va `192.0.2.2:8081` alohida hisoblanadi: biri to'lib ketishi ikkinchisiga ta'sir qilmaydi.
    - `free` range kengligidan hisoblanadi: `high - low + 1`, chunki ikkala chegara ham ichkarida. Default range uchun 60999 - 32768 + 1 = 28232.
    - Chegara tezligi `portlar / TIME_WAIT`: 28232 / 60 = 470.5, pastga yaxlitlansa 470. Bu bitta dst uchun tuple ustida barqaror ushlab turish mumkin bo'lgan tezlik: qisqa portlash (burst) bo'sh portlar hisobiga undan yuqori bo'lishi mumkin.
  checklist:
    - "Faqat TIME-WAIT qatorlari sanaladi (ESTAB va boshqalar emas)"
    - "Range'dan tashqaridagi mahalliy portlar tashlab yuboriladi"
    - "Peer ip va port birgalikda kalit bo'ladi"
    - "Tartib: used kamayishi, teng bo'lsa dst alifbo bo'yicha"
    - "Range kengligi chegaralarni qo'shib hisoblanadi (high - low + 1)"
---

## Muammo

Ichki servis hisobot mikroservisiga har soniyada yuzlab HTTP so'rov yuboradi. Dasturchi `fetch` o'rniga `http.get(url, { agent: false })` ishlatgan, chunki "pool muammo chiqarayotgandi". Kunduzi hammasi yaxshi. Yuk oshganda logda `Error: connect EADDRNOTAVAIL 10.0.0.50:8080 - Local (0.0.0.0:0)` paydo bo'ladi. Server tirik, CPU bo'sh, ulanish tarmoq tomonidan rad etilmagan: SYN hatto yuborilmaydi. Xato kodi nomi ham chalg'itadi, chunki "manzil mavjud emas" deydi, aslida bo'sh mahalliy port qolmagan.

Bu xatoning sababi kernel'dagi hisob: har chiqish ulanish mahalliy port talab qiladi, ulanish yopilgandan keyin port bir muddat band turadi va bitta manzilga ulanish tezligi ma'lum chegaradan oshsa, band bo'lmagan port topilmaydi. Quyida chegarani hisoblaymiz va uni laboratoriyada ushlaymiz.

## Asosiy g'oya

### Ephemeral port

Klient `connect()` chaqirganda mahalliy portni ko'rsatmaydi: kernel uni **ephemeral port** diapazonidan tanlaydi (qisqa yashovchi, vaqtinchalik port). Linux'da diapazon `net.ipv4.ip_local_port_range` bilan beriladi, default `32768 60999` (ip-sysctl hujjati), ya'ni 28232 ta port. IANA'ning dynamic range'i `49152-65535`, RFC 6056 esa tanlash algoritmlari butun `1024-65535` ni ishlatishi mumkinligini va mahalliy xizmatlar ishlatadigan portlarni ro'yxatdan chiqarishni tavsiya qiladi. Linux'da buning mexanizmi `ip_local_reserved_ports`: bu portlar avtomatik tanlashda berilmaydi, lekin aniq `bind()` bilan olinadi.

### 4-tuple: port nima uchun noyob bo'lishi kerak

TCP ulanishini to'rt qiymat aniqlaydi: (mahalliy IP, mahalliy port, masofaviy IP, masofaviy port), ya'ni 4-tuple (36-darsda 5-tuple, protokol bilan birga). RFC 6056 2.2 aytadi: ephemeral port tanlash natijasi noyob ulanish identifikatorini berishi kerak. Muhim natija: **port faqat shu masofaviy manzil uchun noyob bo'lishi kerak**. Bitta mahalliy port bir vaqtning o'zida turli masofaviy manzillarga ulanishda ishlatilishi mumkin. Shu sababli chegara manzil bo'yicha hisoblanadi: ko'p backend IP yoki port bo'lsa sig'im oshadi.

### TIME_WAIT portni ushlab turadi

Ulanishni birinchi yopgan tomon TIME_WAIT holatiga o'tadi (41-darsda batafsil): shu 4-tuple 60 soniya band, kech kelgan eski paketlar yangi ulanishga aralashmasligi uchun. RFC 9293 bu kutish 2xMSL ekanini aytadi, Linux'da u 60 soniya (laboratoriyada `ss -o` `timer:(timewait,58sec,0)` ko'rsatdi, ya'ni 60 soniyaning boshi). Demak klient ulanishni birinchi yopsa, mahalliy port shu manzil uchun 60 soniya band.

Bu yerda keng tarqalgan noto'g'ri tasavvur: `tcp_fin_timeout` TIME_WAIT'ni qisqartiradi. Hujjatga ko'ra u orphan (hech bir dastur ushlamagan) ulanishning FIN_WAIT_2 holatida turish muddatini cheklaydi. TIME_WAIT'ga tegmaydi.

## Chuqurroq: hisob, tuzatishlar va xavflar

### Chegara formulasi

Bitta (mahalliy IP, masofaviy IP, masofaviy port) uchun tezlik chegarasi:

`ulanish/s = portlar soni / TIME_WAIT sekund`

Default range uchun `28232 / 60 = 470.5` ulanish/s. Qisqa portlash bo'sh portlar hisobiga bundan yuqori bo'lishi mumkin, lekin 60 soniya davomida davom etsa, ustiga chiqadi. Manzillar soni bilan ko'payadi: ikki backend IP 941/s, mahalliy IP'lar soni ham (bir nechta interfeys yoki alias).

Muammo sinfi tipik: bitta ichki servis (ma'lumotlar bazasi proxy, ichki API, Redis) ga ko'p qisqa ulanish. Bitta IP:port'ga qaratilgan ommaviy trafik shu chegaraga eng oldin yetadi.

### Qanday tuzatish

1. **Ulanishlarni qayta ishlating.** Eng samarali va boshqa narsaga zarar qilmaydigan yo'l: keep-alive pool (60-dars) yoki ma'lumotlar bazasi uchun connection pool. Ulanish tezligi bir necha daraja kamayadi.
2. **Sig'imni oshiring.** `ip_local_port_range` ni kengaytirish (masalan, `1024 65535` ga), ko'p backend IP yoki mahalliy IP qo'shish, bir nechta masofaviy port ishlatish. Hisoblagich: yangi chegara `(high - low + 1) / 60`.
3. **TIME_WAIT'ni qayta ishlatish.** `net.ipv4.tcp_tw_reuse`: 0 o'chiq, 1 global, 2 faqat loopback, default 2 (hujjat). Qiymat 1 bo'lsa kernel chiqish ulanishi uchun TIME_WAIT'dagi 4-tuple'ni `tcp_tw_reuse_delay` (default 1000 ms) dan keyin qayta ishlatishi mumkin. Hujjat "mutaxassis maslahatisiz o'zgartirmang" deydi. Xavfsizlik TCP timestamp'larga tayanadi (45-dars): ular o'chiq bo'lsa yoki peer soati juda sekin bo'lsa PAWS to'g'ri ishlamasligi mumkin.
4. **Yopish tomonini almashtirish.** Server birinchi yopsa, TIME_WAIT serverda qoladi va klient portlarini band qilmaydi. HTTP'da bunga `Connection: close` va server tomondagi yopish olib keladi, lekin serverda TIME_WAIT ko'payadi (xotira va conntrack).
5. **`IP_BIND_ADDRESS_NO_PORT`.** Klient `bind()` bilan manba IP'ni tanlasa, port 0 bilan bind darhol port band qiladi. ip(7) bo'yicha bu parametr (Linux 4.2 dan) portni `connect()` paytida tanlash va 4-tuple noyob bo'lsa manba portini ulashish imkonini beradi.

### TIME_WAIT va xavfsizlik

TIME_WAIT'ni qisqartirish yoki o'tkazib yuborish xavfsizlik uchun joyi bor. RFC 1337 "TIME-WAIT assassination"ni tasvirlaydi: TIME-WAIT holatida kelgan RST holatni muddatidan oldin yo'q qilishi va eski ulanishning segmentlari yangisiga aralashishi mumkin. Tavsiya: TIME-WAIT'dagi RST'ni e'tiborsiz qoldirish. Linux'da `tcp_rfc1337` shu uchun, default 0 (hujjat: "RFC'ga mos kelmaydi, lekin TIME_WAIT assassination'ning oldini oladi").

`tcp_max_tw_buckets` (shu mashinada 65536) tizimdagi TIME_WAIT yozuvlari sonini cheklaydi. Hujjat: limit oshsa, yozuv darhol yo'q qilinadi va ogohlantirish chop etiladi; uni sun'iy kamaytirmaslik kerak.

## Misol: laboratoriya

### Real Linux'da EADDRNOTAVAIL

Ikki namespace veth bilan ulangan: klient `l62c` (`192.0.2.1`), server `l62s` (`192.0.2.2`, ikkita tinglovchi: 8080 va 8081; ulanishni klient yopgandan keyin yopadi). Klient namespace'ida range 10 portga toraytirilgan:

```bash
ip netns exec l62c sysctl -w net.ipv4.ip_local_port_range="40000 40009"
ip netns exec l62c node l062-cli.mjs 8080 12   # ketma-ket 12 ulanish, klient birinchi yopadi
```

```text
 1 ok  local port 40000
 2 ok  local port 40002
 3 ok  local port 40006
 4 ok  local port 40004
 5 ok  local port 40008
 6 ok  local port 40005
 7 ok  local port 40003
 8 ok  local port 40007
 9 ok  local port 40009
10 ok  local port 40001
11 EADDRNOTAVAIL | connect EADDRNOTAVAIL 192.0.2.2:8080 - Local (0.0.0.0:0)
12 EADDRNOTAVAIL | connect EADDRNOTAVAIL 192.0.2.2:8080 - Local (0.0.0.0:0)
```

Kernel portlarni ketma-ket emas, aralash tartibda berdi, lekin hammasi 10 tadan iborat range ichida va birinchi 10 ulanishdan keyin bo'sh port qolmadi. Xato matnidagi `Local (0.0.0.0:0)` mahalliy manzil tanlanmaganini bildiradi. Holat `ss`'da:

```bash
ip netns exec l62c ss -tan
```

```text
State     Recv-Q Send-Q Local Address:Port  Peer Address:PortProcess
TIME-WAIT 0      0          192.0.2.1:40000    192.0.2.2:8080
TIME-WAIT 0      0          192.0.2.1:40001    192.0.2.2:8080
TIME-WAIT 0      0          192.0.2.1:40002    192.0.2.2:8080
TIME-WAIT 0      0          192.0.2.1:40002    192.0.2.2:8081
TIME-WAIT 0      0          192.0.2.1:40003    192.0.2.2:8080
TIME-WAIT 0      0          192.0.2.1:40004    192.0.2.2:8080
TIME-WAIT 0      0          192.0.2.1:40005    192.0.2.2:8080
TIME-WAIT 0      0          192.0.2.1:40006    192.0.2.2:8080
TIME-WAIT 0      0          192.0.2.1:40006    192.0.2.2:8081
TIME-WAIT 0      0          192.0.2.1:40007    192.0.2.2:8080
TIME-WAIT 0      0          192.0.2.1:40008    192.0.2.2:8080
TIME-WAIT 0      0          192.0.2.1:40008    192.0.2.2:8081
TIME-WAIT 0      0          192.0.2.1:40009    192.0.2.2:8080
```

(Chiqish `sort` bilan tartiblangan.) Bu dump 10 ta ulanishdan keyin boshqa portga (8081) 3 ta ulanish ochilgandan keyin olingan. 40002, 40006 va 40008 portlari ikki marta uchraydi: bir marta `:8080` bilan, bir marta `:8081` bilan. Bu 4-tuple'ning amaldagi ma'nosi: TIME_WAIT 8080 uchun band qilgan portni 8081 uchun kernel berdi. Boshqa manzilga ulanish xatosiz o'tdi, aynan shu manzilga esa xato.

TIME_WAIT sonini umumiy ko'rish uchun:

```bash
ip netns exec l62c cat /proc/net/sockstat
```

```text
sockets: used 0
TCP: inuse 0 orphan 0 tw 10 alloc 120 mem 33
UDP: inuse 0 mem 0
```

Bu `/proc/net/sockstat` faqat 8080'ga 10 ta ulanish ochilgan alohida ishga tushirishdan olingan: `tw 10`, ya'ni o'nta TIME_WAIT yozuvi. Hisoblagich `nstat -az TcpExtTW` ham TIME_WAIT'ga o'tgan ulanishlar sonini beradi (shu tajribada 10).

`tcp_tw_reuse` ni yoqib 1.3 soniya kutilgandan keyin (`tcp_tw_reuse_delay` 1000 ms) shu manzilga to'rtta ulanish xatosiz o'tdi:

```text
 1 ok  local port 40006
 2 ok  local port 40008
 3 ok  local port 40004
 4 ok  local port 40000
```

Muhim: hujjatga ko'ra reuse `tcp_tw_reuse_delay` dan keyingina mumkin, shuning uchun chegara `portlar / 1 s` darajasiga ko'tariladi, cheksiz bo'lmaydi.

### Node.js: agent: false va keepAlive

Endi real HTTP: server `192.0.2.2:8090`, klient 200 ketma-ket so'rov yuboradi. `agent: false` (har so'rovga yangi ulanish va `Connection: close`) bilan va `keepAlive: true` bilan. Har ishga tushirishdan oldin namespace qayta yaratildi. Natija:

```bash
ip netns exec l62c node l062-http-cli.mjs no-agent      # keyin keepalive
ss -tan state time-wait | wc -l    # klient va server namespace'larida
```

```text
no-agent 200 so'rov yuborildi
klient TIME_WAIT: 42
server TIME_WAIT: 158
keepalive 200 so'rov yuborildi
klient TIME_WAIT: 1
server TIME_WAIT: 0
```

`agent: false` da 200 ta ulanishning har biri TIME_WAIT qoldirdi: 200 ta, ikki tomon o'rtasida bo'lingan. Kim birinchi yopsa TIME_WAIT o'sha tomonda: `Connection: close` da ikkala tomon deyarli bir vaqtda yopadi, shuning uchun bo'linish tasodifiy (42 va 158). Har ishga tushirishda taqsimot o'zgaradi, yig'indi 200. Keep-alive pool bilan esa ketma-ket so'rovlar bitta ulanishni qayta ishlatdi: faqat oxirgi `agent.destroy()` bitta TIME_WAIT qoldirdi. Ochilgan ulanishlar soni 200 dan 1 taga tushdi.

### Modelda: tezlik va EADDRNOTAVAIL

Modelda 30 portli range (real Linux'da 28232) va TIME-WAIT 1 soniya (real 60 s) qilib, bir xil sig'imni ko'rsatamiz: 30 / 1 s = 30 ulanish/s. Klient ulanishni birinchi yopadi (TIME-WAIT klientda). Model ulanish uchun bo'sh port qidiradi: `(local port, dst)` juftligi TIME-WAIT'da turgan bo'lsa o'tkazib yuboradi, bo'sh yo'q bo'lsa `EADDRNOTAVAIL` deb hisoblaydi. 4 soniyalik sinov:

```net run
// Klient har so'rovdan keyin ulanishni o'zi yopadi (TIME-WAIT klientda qoladi). Ephemeral range: 30 port.
// Real Linux'da TIME_WAIT 60 s; modelda tezroq ko'rinishi uchun 1 s. Sig'im = port soni / TIME-WAIT = 30 ulanish/s.
const PORTS = 30, TW = 1000;

function run(ratePerSec: number, dstCount: number) {
  const sim = new net.Sim({ seed: 1 });
  const cl = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const sw = sim.switch("sw");
  sim.connect(cl, sw, { delay: 1 });
  const dsts: string[] = [];
  for (let i = 0; i < dstCount; i++) {
    const ip = `10.0.0.${10 + i}`;
    const sv = sim.host("srv" + i, { ip: ip + "/24", gateway: "10.0.0.1" });
    sim.connect(sv, sw, { delay: 1 });
    sv.tcp.listen(80, (c) => { c.on("state", (s) => { if (s === "CLOSE-WAIT") c.end(); }); }, { timeWait: TW });
    dsts.push(ip);
  }
  let ok = 0, fail = 0, next = 0, n = 0;
  const gap = 1000 / ratePerSec;
  for (let t = 100; t < 4100; t += gap) {
    sim.at(t, () => {
      const dst = dsts[n++ % dstCount];
      // bo'sh port qidirish: (local port, dst) juftligi conns'da (TIME-WAIT ham) bo'lmasligi kerak
      for (let k = 0; k < PORTS; k++) {
        const port = 40000 + ((next + k) % PORTS);
        if (cl.tcp.conns.has(`10.0.0.2:${port}|${dst}:80`)) continue;
        next = (next + k + 1) % PORTS;
        const c = cl.tcp.connect(dst, 80, { srcPort: port, timeWait: TW });
        c.on("state", (s) => { if (s === "ESTABLISHED") { ok++; c.end(); } });
        return;
      }
      fail++; // EADDRNOTAVAIL
    });
  }
  sim.run({ until: 5000 });
  return { "ulanish/s": ratePerSec, "manzil (dst) soni": dstCount, muvaffaqiyatli: ok, EADDRNOTAVAIL: fail };
}
net.table([10, 20, 30, 40, 60].map((r) => run(r, 1)).concat([run(60, 2)]));
```

```text
 ulanish/s | manzil (dst) soni | muvaffaqiyatli | EADDRNOTAVAIL
-----------+-------------------+----------------+---------------
 10        | 1                 | 40             | 0
 20        | 1                 | 80             | 0
 30        | 1                 | 117            | 3
 40        | 1                 | 120            | 40
 60        | 1                 | 120            | 121
 60        | 2                 | 235            | 6
```

10 va 20 ulanish/s da xato yo'q. Chegara tezligida (30/s) 120 urinishdan 3 tasi xato bo'ldi: yuk tekis emas, port bo'shashi bilan yangi urinish orasidagi tebranish yetarli. 40/s da 120 ulanish o'tdi (4 soniya x 30), 40 tasi xato, 60/s da 121 xato: sig'imdan ortiq har ulanish rad etiladi. Oxirgi qatorda tezlik 60/s, lekin ulanishlar ikki manzilga bo'lingan: har manzil uchun 30 port alohida hisoblanadi va xato 6 taga tushdi. Bu 4-tuple'ning amaliy xulosasi.

Hisob jadvali real qiymatlar bilan (chiqish: `floor(portlar / 60)`):

```net run
const rows = [
  { range: "32768-60999 (default)", portlar: 60999 - 32768 + 1 },
  { range: "1024-65535", portlar: 65535 - 1024 + 1 },
  { range: "49152-65535 (IANA)", portlar: 65535 - 49152 + 1 },
].map((r) => ({ ...r, "1 manzil, ulanish/s": Math.floor(r.portlar / 60), "2 manzil, ulanish/s": Math.floor((2 * r.portlar) / 60) }));
net.table(rows);
```

```text
 range                 | portlar | 1 manzil, ulanish/s | 2 manzil, ulanish/s
-----------------------+---------+---------------------+---------------------
 32768-60999 (default) | 28232   | 470                 | 941
 1024-65535            | 64512   | 1075                | 2150
 49152-65535 (IANA)    | 16384   | 273                 | 546
```

Range'ni `1024-65535` gacha kengaytirish chegarani 470 dan 1075 ulanish/s ga (2.3 baravar) ko'taradi, lekin 1000 ulanish/s dan yuqori tezlikda baribir tugaydi. Hal qiluvchisi ulanishni qayta ishlatish.

### Mashq: ss'dan qolgan portlar

Funksiyalar yozing: `perDestination` har manzil uchun band va bo'sh portlarni hisoblaydi, `maxNewConnPerSec` chegara tezligini.

```net run
const ss = `State     Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
TIME-WAIT 0      0          192.0.2.1:40000    192.0.2.2:8080
TIME-WAIT 0      0          192.0.2.1:40001    192.0.2.2:8080
TIME-WAIT 0      0          192.0.2.1:40002    192.0.2.2:8080
TIME-WAIT 0      0          192.0.2.1:40002    192.0.2.2:8081
TIME-WAIT 0      0          192.0.2.1:40006    192.0.2.2:8081
ESTAB     0      0          192.0.2.1:40007    192.0.2.2:8080`;

type Row = { dst: string; used: number; free: number };

function perDestination(ss: string, low: number, high: number): Row[] {
  // TODO: TIME-WAIT qatorlarini peer bo'yicha sanang
  return [];
}

function maxNewConnPerSec(low: number, high: number, twSeconds: number): number {
  // TODO
  return 0;
}

console.log(perDestination(ss, 40000, 40009));
console.log(maxNewConnPerSec(32768, 60999, 60));
```

```net test
const ss3 = `State     Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
TIME-WAIT 0      0          10.1.1.5:50001     10.1.1.9:5432
TIME-WAIT 0      0          10.1.1.5:50002     10.1.1.9:5432
TIME-WAIT 0      0          10.1.1.5:50003     10.1.1.9:5432
TIME-WAIT 0      0          10.1.1.5:50002     10.1.1.8:5432
TIME-WAIT 0      0          10.1.1.5:22        10.1.1.9:5432
TIME-WAIT 0      0          10.1.1.5:50900     10.1.1.9:5432
LISTEN    0      128        10.1.1.5:5432      0.0.0.0:*`;
check("sarlavha va ESTAB qatorlari hisobga olinmaydi (starter ss)", () => { const r = perDestination(ss, 40000, 40009); return r.length === 2 && r.reduce((a, x) => a + x.used, 0) === 5; });
check("eng band manzil birinchi: 192.0.2.2:8080, used 3, free 7", () => { const r = perDestination(ss, 40000, 40009)[0]; return r.dst === "192.0.2.2:8080" && r.used === 3 && r.free === 7; });
check("boshqa ss: range'dan tashqari portlar tashlanadi", () => { const r = perDestination(ss3, 50000, 50099); return r.length === 2 && r[0].dst === "10.1.1.9:5432" && r[0].used === 3 && r[0].free === 97 && r[1].dst === "10.1.1.8:5432" && r[1].used === 1; });
check("teng used bo'lsa dst alifbo bo'yicha", () => { const r = perDestination(ss, 40000, 40009).slice(1); return r[0].dst === "192.0.2.2:8081" && r[0].used === 2; });
check("default range, 60 s: 470 ulanish/s", () => maxNewConnPerSec(32768, 60999, 60) === 470);
check("1024-65535 va 30 s: 2150 ulanish/s", () => maxNewConnPerSec(1024, 65535, 30) === 2150);
```

## Qachon qo'llamaslik kerak

**`tcp_tw_reuse = 1` ni birinchi chora qilmang.** Hujjat o'zgartirmaslikni tavsiya qiladi. U timestamp'lar yoqilgan va peer soati bilan kelishgan bo'lsagina xavfsiz. Ko'pincha ulanishlarni qayta ishlatish ancha to'g'ri yo'l.

**`tcp_max_tw_buckets` ni kamaytirmang** va **TIME_WAIT'ni "o'chirish"ga urinmang.** `SO_LINGER` (1, 0) bilan TIME_WAIT'siz yopish (61-dars) ma'lumot yo'qotishi va xato peer'ga RST berishi mumkin. Bu ephemeral port muammosini bartaraf etmaydi, balki xavfli tarzda yashiradi.

**Range'ni kengaytirish ikkinchi darajali.** Chegara bir necha baravar oshadi, ulanish tezligi esa yuk oshganda yana tezlikdan oshadi. Bunday tuzatishlar muammoni 2-3 baravar ortga suradi, qayta ishlatish esa 100 baravar.

**Range ichidagi xizmat portlari.** Mahalliy tinglovchi (masalan, 32800) range ichida bo'lsa, kernel avtomatik tanlashda uni ishlatmaydi, lekin ba'zi dasturlar `bind()` paytida to'qnashadi. `ip_local_reserved_ports` shu uchun.

**Faqat klientni ayblamang.** Server yoki load balancer ulanishni birinchi yopsa, TIME_WAIT o'sha yerda yig'iladi (xotira, conntrack jadvali). Muammo ba'zan oraliq qurilmada: NAT va load balancer ham o'z port diapazonlariga ega, ularda ham xuddi shu hisob ishlaydi (23-dars).

## Production'da

- **Hisoblash.** `ss -tan state time-wait | wc -l` jami; muammo manzil bo'yicha: `ss -tan state time-wait | awk 'NR>1{print $4}' | sort | uniq -c | sort -rn | head` (peer ustuni sarlavhasiga qarab o'zgartiring). Shu manzilga TIME-WAIT soni `ip_local_port_range` kengligiga yaqinlashsa, xavf yaqin.
- **Sozlamalar.** `sysctl net.ipv4.ip_local_port_range net.ipv4.tcp_tw_reuse net.ipv4.tcp_max_tw_buckets`. Container'da bu sozlamalar network namespace'ga tegishli (Kubernetes'da pod darajasida `sysctls` bilan, ba'zilari ruxsat talab qiladi).
- **Kuzatish.** `/proc/net/sockstat` dagi `tw` (jami TIME_WAIT), `nstat -az TcpExtTW`. Metrikaga chiqaring va ulanish ochish tezligi (`TcpActiveOpens` o'sishi) bilan solishtiring.
- **Ilova xatosi.** `EADDRNOTAVAIL` (Node: `connect EADDRNOTAVAIL ip:port - Local (0.0.0.0:0)`) alertda alohida kuzating: u DNS yoki tarmoq muammosi emas, lokal resurs tugashi.
- **Oldini olish.** HTTP uchun keepAlive Agent, ma'lumotlar bazasi uchun pool, webhook jo'natish uchun cheklangan parallelizm. Test: qisqa range (`40000 40009`) bilan o'z servisingiz xatoni qanday ko'rsatishini oldindan ko'ring.

## Xulosa

- Chiqish ulanishi ephemeral port oladi: Linux'da `ip_local_port_range`, default `32768 60999` (28232 port).
- Ulanish 4-tuple bilan aniqlanadi, shuning uchun port faqat shu masofaviy manzil uchun noyob bo'lishi kerak. Chegara manzil bo'yicha hisoblanadi, xato `connect EADDRNOTAVAIL`.
- Birinchi yopgan tomonda TIME_WAIT 60 soniya turadi: tezlik chegarasi `portlar / 60` (default range uchun 470 ulanish/s bitta manzilga). `tcp_fin_timeout` TIME_WAIT'ni o'zgartirmaydi.
- Eng yaxshi tuzatish ulanishlarni qayta ishlatish (keepAlive Agent, pool). Qo'shimcha: range'ni kengaytirish, ko'p backend IP, ehtiyotkorlik bilan `tcp_tw_reuse`.
- Diagnostika: `ss -tan state time-wait`, manzil bo'yicha sanash, `/proc/net/sockstat`, `nstat TcpExtTW`.
