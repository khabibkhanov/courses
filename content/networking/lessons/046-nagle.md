---
n: 46
slug: nagle
title: "Nagle va delayed ACK; TCP_NODELAY"
summary: "Nega ikkita kichik write() ketma-ket bajarilganda javob 40 ms ga kechikadi: Nagle algoritmi (RFC 896) yuboruvchi tomonda kichik segmentni oldingi ma'lumot tasdiqlanguncha ushlab turadi, delayed ACK (RFC 1122) qabul qiluvchi tomonda tasdiqni kechiktiradi, ikkalasi birikib o'lik vaqt hosil qiladi. Darsda haqiqiy ushlangan paketlarda 40 ms oraliq ko'rsatiladi, simulyatorda nagle va delayedAck opsiyalari bilan klassik holat qayta yaratiladi, kechikish formulasi chiqariladi. Node.js'da socket.setNoDelay, http moduli default'i, TCP_CORK va bitta write'ga birlashtirish, TCP_NODELAY'ning narxi (ko'p mayda paket) ko'riladi."
duration: 50
sources:
  - id: rfc896
    note: "'The solution to the small-packet problem' qismi: yangi ma'lumot kelganda oldin yuborilgan ma'lumot tasdiqlanmagan bo'lsa, yangi segment yuborilmaydi, ma'lumot to'planadi; ulanish bo'sh bo'lsa darhol yuboriladi"
  - id: rfc1122
    note: "4.2.3.2 (delayed ACK: kechikish 0.5 soniyadan kam bo'lishi MUST, to'liq o'lchamli segmentlar oqimida kamida har ikkinchisiga ACK) va 4.2.3.4 (Nagle SHOULD, ilova uni har ulanishda o'chira olishi MUST)"
  - id: man-tcp7
    note: "TCP_NODELAY (Nagle'ni o'chiradi), TCP_CORK (to'liq bo'lmagan frame'larni ushlab turadi, 200 ms chegarasi) va TCP_QUICKACK (ACK'ni kechiktirmaslik rejimi, doimiy emas) tavsifi"
quiz:
  - q: "Ikki tomonda tcpdump qilindi: mijoz 20 baytlik header yubordi, 40 ms hech narsa bo'lmadi, keyin server bo'sh ACK yubordi va shu zahoti mijoz 100 baytlik body'ni yubordi. Bu 40 ms nimadan?"
    options:
      - "Server ilovasi header'ni 40 ms qayta ishladi va ACK'ni shundan keyin yubordi"
      - "Mijozda Nagle body'ni ushlab turdi, serverda delayed ACK tasdiqni kechiktirdi"
      - "Router header paketini navbatda 40 ms ushlab turib, keyin serverga o'tkazdi"
      - "Mijoz RTO tugashini kutdi va yo'qolgan header'ni 40 ms dan keyin qayta yubordi"
    answer: 1
    explain: "Body kichik segment, header esa hali tasdiqlanmagan, shuning uchun Nagle uni yubormaydi. Server esa bitta kichik segment uchun ACK'ni kechiktiradi va ACK taymer tugagach ketadi. Ikki mexanizm bir-birini kutadi. Ilova qayta ishlashi ACK'ga ta'sir qilmaydi (ACK kernel'da), router bo'lsa body hali yuborilmagan edi, qayta yuborish esa segment yo'qolganda bo'ladi, bu yerda yo'qolish yo'q."
  - q: "Kod `socket.write(header); socket.write(body);` ko'rinishida va har so'rovda 40 ms yo'qotilmoqda. Nagle yoqilgan holda ham muammoni yo'qotadigan eng ishonchli o'zgartirish qaysi?"
    options:
      - "Serverda TCP_NODELAY o'rnatish, chunki kechikayotgan ACK'ni aynan server yuboradi"
      - "Mijozda `setKeepAlive(true)` chaqirib, ushlanib qolgan bo'lakni turtib yuborish"
      - "Body'ni header'dan 1 ms keyin yozib, ikkalasini alohida segmentlarga ajratish"
      - "Header va body'ni bitta buferga birlashtirib, bitta write qilish"
    answer: 3
    explain: "Bitta write bitta (yoki to'liq) segment bo'lib chiqadi: Nagle ushlab turadigan kichik ikkinchi bo'lak umuman bo'lmaydi. Server tomondagi TCP_NODELAY mijozning Nagle qoidasiga ta'sir qilmaydi, keepalive esa boshqa mexanizm. Kechiktirish muammoni yo'qotmaydi, faqat vaqtni almashtiradi."
  - q: "Simulyatorda treker 2 ms oralig'ida 50 ta 40 baytlik nuqta yozdi: Nagle bilan 3 segment va oxirgi bayt 214 ms da, TCP_NODELAY bilan 50 segment va 158 ms da yetdi. Bu natijadan qaysi xulosa to'g'ri?"
    options:
      - "Nagle kam segment yuboradi, lekin latency oshadi: throughput va latency almashinuvi"
      - "Nagle har doim tezroq, chunki kam segment header xarajatini va kechikishni kamaytiradi"
      - "TCP_NODELAY ma'lumotni siqib yuboradi, shuning uchun oxirgi bayt tezroq yetib boradi"
      - "Bu farq faqat modelda bor: real Linux'da Nagle mayda yozuvlarni umuman to'plamaydi"
    answer: 0
    explain: "Nagle mayda yozuvlarni bitta segmentga yig'adi (paket va header xarajati kam), lekin har yig'ilgan bo'lak oldingi ACK'ni kutadi, shuning uchun latency oshadi. Siqish yo'q. Real Linux'da ham kichik write'lar tasdiqlanmagan ma'lumot bor paytda to'planadi (darsdagi real ushlash buni 40 ms bilan ko'rsatdi)."
  - q: "Real ushlashda ulanishning birinchi so'rovi 0.5 ms da, ikkinchi va uchinchisi 40 ms atrofida tugadi, kod esa har safar bir xil. Eng yaxshi izoh qaysi?"
    options:
      - "Birinchi so'rovda DNS javobi keshda edi, keyingilarida esa qayta so'raldi"
      - "Ikkinchi so'rovdan boshlab router navbati to'lib, paketlar kutib qoldi"
      - "Boshida kernel ACK'ni darhol yuborgan, keyin kechiktira boshlagan"
      - "Nagle algoritmi ulanishda faqat ikkinchi so'rovdan boshlab yoqiladi, xolos"
    answer: 2
    explain: "tcp.7 TCP_QUICKACK tavsifida kernel ichki holatga qarab quickack rejimiga kirib-chiqishi aytilgan; ushlashda ham ulanish boshidagi ACK'lar darhol ketgan. Bu hodisa so'rovlar soni kam testlarda muammoni yashirib qo'yadi: faqat uzoq yashovchi ulanishda ko'rinadi. DNS bu yerda umuman ishtirok etmaydi, loopback-darajadagi veth'da navbat bo'sh, Nagle esa har segment uchun tekshiriladi."
  - q: "Jamoadagi bir dasturchi 'TCP_NODELAY delayed ACK'ni ham o'chiradi' deb yozdi. Bu fikrga javob qaysi?"
    options:
      - "To'g'ri: ikkalasi bitta sozlama, biri o'chsa ikkinchisi ham avtomatik o'chadi"
      - "Noto'g'ri: TCP_NODELAY faqat yuboruvchidagi Nagle'ni o'chiradi, delayed ACK qoladi"
      - "To'g'ri, lekin faqat Linux'da: kernel bu bayroq bilan ACK'ni ham darhol yuboradi"
      - "Noto'g'ri: delayed ACK'ni ilova emas, faqat yo'ldagi router o'chirishi mumkin"
    answer: 1
    explain: "Ikki qoida turli tomonda: Nagle yuboruvchida (RFC 896, RFC 1122 4.2.3.4), delayed ACK qabul qiluvchida (RFC 1122 4.2.3.2). Ular birga 'o'lik vaqt' hosil qiladi, lekin sozlamalari alohida. TCP_QUICKACK doimiy emas: tcp.7 ga ko'ra kernel keyinchalik rejimni o'zi o'zgartiradi."
  - q: "Mijoz va server orasida bir tomonga 10 ms (RTT 20 ms). Mijoz Nagle yoqilgan holda header yozdi, 1 ms keyin body yozdi, server ikkalasi kelgach javob beradi. Serverda delayed ACK 40 ms. Mijozning javobni olish vaqti (header yozilgandan boshlab) qancha?"
    options:
      - "21 ms"
      - "41 ms"
      - "61 ms"
      - "80 ms"
    answer: 3
    explain: "Header 10 ms da yetadi, server ACK'ni 40 ms kechiktiradi va ACK mijozga yana 10 ms da keladi: 60 ms da body chiqadi. Body 10 ms da yetadi, javob yana 10 ms: jami 80 ms. Formula: max(gap, RTT + delayedAck) + RTT = max(1, 20 + 40) + 20. Nagle o'chirilgan bo'lsa 1 + 20 = 21 ms bo'lardi."
  - q: "Treker xizmati sekundiga minglab 30 baytlik yozuvni alohida write bilan yuboradi va TCP_NODELAY yoqilgan. Tarmoq provayderi paket soni (pps) bo'yicha cheklayapti. Muammo qayerda va nima qilish kerak?"
    options:
      - "TCP_NODELAY paket sonini oshirmaydi: provayder limitini boshqa joydan izlash kerak"
      - "Delayed ACK paketlarni ko'paytiryapti: Nagle'ni qaytarib, ACK'ni o'chirish kerak"
      - "Har write alohida paket bo'lyapti: yozuvlarni ilovada batch qilish kerak"
      - "Window kichik bo'lgani uchun yozuvlar maydalanyapti: window scaling'ni yoqish kerak"
    answer: 2
    explain: "TCP_NODELAY segmentni darhol yuboradi, ya'ni har mayda write alohida paket. Header (TCP/IP uchun odatda 40-52 bayt) foydali yukdan katta bo'ladi. To'g'ri yechim ilovada batch qilish yoki qisqa vaqt oynasida yig'ib yuborish. Nagle'ni qaytarish va ACK'ni o'chirish latency muammosini qayta yaratadi, window scaling esa bu masalaga aloqasiz."
task:
  title: "Nagle va delayed ACK: javob kechikishini oldindan hisoblash"
  prompt: |
    `replyLatency(cfg)` funksiyasini yozing. Mijoz ulanish o'rnatilgach zahoti 20 baytlik header yozadi, `gap` ms keyin 100 baytlik body yozadi. Server body'dan keyin javob yuboradi (ikkala bo'lak kelgandan so'ng). Funksiya header yozilgan paytdan mijoz javobning birinchi baytini olguncha o'tgan vaqtni (ms) qaytarsin.

    - `oneWay` - mijozdan serverga bir tomonlama kechikish (ms), qaytish yo'li ham shuncha. Bandwidth cheksiz, transmission vaqti nol.
    - `nagle` - mijozda Nagle yoqilganmi (`false` bo'lsa TCP_NODELAY).
    - `delack` - serverdagi delayed ACK kechikishi (ms) yoki `false` (ACK darhol). Qiymat 150 ms dan oshmaydi.
    - Server ACK'ni faqat delayed ACK qoidasi bo'yicha yuboradi: bitta kichik segment kelsa, taymer tugaguncha kutadi.

    Testlar natijangizni xuddi shu sozlamada `net.Sim` da o'lchangan vaqt bilan solishtiradi.
  lang: ts
  starter: |
    type Cfg = { nagle: boolean; delack: number | false; oneWay: number; gap: number };

    // Header yozilgandan mijoz javobni olguncha o'tgan vaqt (ms).
    function replyLatency(c: Cfg): number {
      // TODO: Nagle yoqilgan bo'lsa, body header'ning ACK'ini kutadi.
      return c.gap + 2 * c.oneWay;
    }

    console.log(replyLatency({ nagle: false, delack: 40, oneWay: 10, gap: 1 }));
    console.log(replyLatency({ nagle: true, delack: 40, oneWay: 10, gap: 1 }));
  solution: |
    type Cfg = { nagle: boolean; delack: number | false; oneWay: number; gap: number };

    // Header yozilgandan mijoz javobni olguncha o'tgan vaqt (ms).
    function replyLatency(c: Cfg): number {
      const rtt = 2 * c.oneWay;
      // Nagle o'chiq: body yozilgan zahoti ketadi, serverga yetgach javob qaytadi.
      if (!c.nagle) return c.gap + rtt;
      // Nagle yoqiq: body header ACK'i mijozga qaytguncha kutadi.
      // ACK serverga yetgandan (oneWay) keyin delack kutadi, mijozga yana oneWay da keladi.
      const ackBack = rtt + (c.delack === false ? 0 : c.delack);
      // ACK body yozilishidan oldin kelgan bo'lsa (gap katta), body kutmaydi.
      return Math.max(c.gap, ackBack) + rtt;
    }

    console.log(replyLatency({ nagle: false, delack: 40, oneWay: 10, gap: 1 }));
    console.log(replyLatency({ nagle: true, delack: 40, oneWay: 10, gap: 1 }));
  solutionNotes: |
    - Nagle o'chiq bo'lsa body yozilgan zahoti yuboriladi: `gap + RTT` (body bir tomonga, javob qaytishga).
    - Nagle yoqiq bo'lsa body header ACK'ini kutadi. ACK vaqti: header serverga `oneWay` da yetadi, server `delack` kutadi (yoki darhol), ACK mijozga `oneWay` da keladi: `RTT + delack`.
    - Body `max(gap, RTT + delack)` paytda chiqadi: agar ACK mijoz yozishidan oldin kelib bo'lgan bo'lsa (gap katta), Nagle hech narsa ushlamagan bo'ladi.
    - Body chiqqandan keyin yana `RTT` (bir tomonga body, bir tomonga javob). Delayed ACK ham bu yerda bo'lmaydi: server javob yuborganda ACK uni ichiga qo'shiladi.
    - Nozik joy: `delack` 150 ms dan kichik bo'lishi shart. Modelda RTO 200 ms atrofida, kattaroq delack mijozning spurious retransmission'iga olib keladi va formula buziladi.
  checklist:
    - "Nagle o'chiq holat `gap + RTT` ga teng"
    - "Nagle yoqiq holatda delayed ACK vaqti RTT ga qo'shiladi"
    - "ACK body yozilishidan oldin kelgan holat (`gap` katta) to'g'ri hisoblanadi"
    - "`delack: false` (ACK darhol) holati to'g'ri"
---

## Muammo

Backend servisingiz to'lov provayderining HTTP API'siga oddiy `net` socket orqali so'rov yuboradi. Kod shunday: avval header'lar `socket.write(headers)`, keyin body `socket.write(body)`. Tarmoq tez, provayder javobni 2 ms da tayyorlaydi, lekin latency grafigida har so'rovda aynan 40 ms qo'shilgan. p50 45 ms, p99 ham 45 ms: tebranish yo'q, yo'qolgan paket yo'q, CPU bo'sh. Doimiy 40 ms - bu tarmoqning "tabiiy" kechikishi emas, bu qaysidir taymerning ovozi.

Mexanizmni bilmasdan buni hal qilib bo'lmaydi: server kodini optimallashtirish, tarmoqni almashtirish, connection pool kattalashtirish foyda bermaydi. Aybdor ikkita to'g'ri ishlayotgan TCP qoidasi, ular alohida-alohida foydali, lekin ma'lum yozish tartibida bir-birini kutib qoladi.

## Asosiy g'oya

### Small-packet problem va Nagle algoritmi

Telnet kabi interaktiv ilovada har bosilgan harf 1 baytlik ma'lumot. Uni alohida paketga solsak, 1 bayt yuk uchun 40 bayt TCP/IP header ketadi: samaradorlik 2.5%. RFC 896 shu holatni "small-packet problem" deb atagan va yechim taklif qilgan, bu yechim **Nagle algoritmi** deyiladi. Qoida sodda: agar oldin yuborilgan ma'lumotdan hali tasdiqlanmagani (unacknowledged) bo'lsa, yangi kichik ma'lumot yuborilmaydi, TCP uni buferda to'playdi. ACK kelganda (yoki to'liq segment yig'ilganda) yig'ilgan hammasi bitta segmentda ketadi. Ulanish bo'sh bo'lsa (hamma narsa tasdiqlangan) ma'lumot darhol yuboriladi, shuning uchun bitta yolg'iz write hech qachon kechikmaydi.

Bu o'z-o'zini sozlaydigan usul: tarmoq tez bo'lsa ACK tez keladi va ma'lumot deyarli kechikmaydi; tarmoq sekin bo'lsa yozuvlar ko'proq to'planadi va paketlar kam chiqadi. RFC 1122 (4.2.3.4) Nagle'ni SHOULD qiladi, lekin ilova uni har ulanishda o'chira olishi MUST, chunki ba'zi ilovalar (masalan, real vaqtli ekran yangilanishi) mayda segmentlarni kechiktirishsiz yuborishi kerak.

### Delayed ACK

Qabul qiluvchi tomonda teskari optimizatsiya bor. Har segmentga alohida ACK yuborish ortiqcha: ACK ko'pincha ilovaning javobi bilan birga ketishi mumkin. Shuning uchun TCP ACK'ni qisqa vaqtga kechiktirishi mumkin. RFC 1122 4.2.3.2: delayed ACK SHOULD, lekin kechikish 0.5 soniyadan kam bo'lishi MUST, va to'liq o'lchamli segmentlar oqimida kamida har ikkinchi segmentga ACK bo'lishi kerak. Ya'ni bitta kichik segment kelsa, qabul qiluvchi taymer tugaguncha kutadi; ikkinchi segment kelsa darhol ACK beradi.

### Ikkalasi birikkanda

Endi bu ikki qoidani ketma-ket qo'ying. Mijoz 20 baytlik header yozadi: ulanish bo'sh, darhol ketadi. Mijoz 100 baytlik body yozadi: header hali tasdiqlanmagan va body kichik, Nagle uni ushlaydi. Server esa bitta kichik segment oldi va ilovasi hali javob bermagan (u body'ni kutyapti), shuning uchun ACK'ni kechiktiradi. Mijoz ACK'ni, server body'ni kutadi. Taymer tugaguncha hech narsa bo'lmaydi.

```mermaid
sequenceDiagram
    participant C as "mijoz (Nagle yoqilgan)"
    participant S as "server (delayed ACK)"
    C->>S: header, 20 bayt
    Note over C: body tayyor, lekin header tasdiqlanmagan: ushlab turiladi
    Note over S: ACK'ni kechiktirish taymeri boshlandi
    S-->>C: ACK (taymer tugadi, 40 ms)
    C->>S: body, 100 bayt
    S->>C: javob
```

## Chuqurroq: qoidaning ichki tafsilotlari

### Nagle aynan nimani ushlaydi

Nagle faqat **to'liq o'lchamli bo'lmagan** (MSS'dan kichik) segmentga ta'sir qiladi va faqat ulanishda tasdiqlanmagan ma'lumot bor bo'lsa. Katta write (masalan 64 KB) to'liq segmentlarga bo'linadi va to'liq segmentlar kechikmaydi; faqat oxirgi to'liq bo'lmagan bo'lak ushlanishi mumkin. Shuning uchun muammo kichik so'rovlarda ko'rinadi, katta yuklashda ko'rinmaydi.

Muammoli naqsh **write-write-read**: ilova ketma-ket ikki kichik write qiladi va keyin javobni o'qiydi. Birinchi write bo'sh ulanishda darhol ketadi, ikkinchisi Nagle tufayli ACK'ni kutadi. Server esa ikkinchi bo'lak kelmaguncha javob berolmaydi, ya'ni ACK'ni javob bilan birga yuborish imkoni yo'q: delayed ACK taymeri to'liq tugaydi. Naqshdagi yozuvlar soni ikkitadan ko'p bo'lsa ham xuddi shunday.

### Linux'da kuzatiladigan tafsilotlar

Bu dars yozilgan muhitda (Linux, veth juftligi) uch so'rovli test ulanishning birinchi so'rovini 1 ms dan kam vaqtda, keyingilarini 40 ms atrofida ko'rsatdi. Birinchi so'rov tez bo'lishining sababi: ulanish boshida kernel ACK'larni kechiktirmaydi. `tcp.7` ham `TCP_QUICKACK` tavsifida kernel ichki holatga qarab quickack rejimiga kirib-chiqishini aytadi. Bu shuni anglatadi: bir-ikki so'rovli test muammoni ko'rsatmaydi, u faqat ulanish "isingandan" keyin (yoki production'da uzoq yashovchi ulanishda) paydo bo'ladi. 40 ms qiymati ham kuzatuv: `ss -ti` qabul qiluvchi socketda `ato:40` ni ko'rsatadi, `ss` man sahifasida `ato` "delay ack mode uchun ACK timeout" deb tushuntirilgan. Bu qiymatni RFC emas, implementatsiya tanlaydi (RFC faqat 0.5 soniyadan kam bo'lishini talab qiladi).

### Sozlamalar

| Sozlama | Kim uchun | Nima qiladi |
|---|---|---|
| `TCP_NODELAY` | yuboruvchi | Nagle'ni o'chiradi: kichik segment darhol ketadi |
| `TCP_CORK` | yuboruvchi | to'liq bo'lmagan frame'larni ushlab turadi, 200 ms chegarasi bor (`tcp.7`); ilova `cork` ni bo'shatganda hammasi ketadi |
| `TCP_QUICKACK` | qabul qiluvchi | ACK'ni kechiktirmaslik rejimi; doimiy emas, kernel keyinchalik rejimni o'zgartiradi |
| `net.ipv4.tcp_autocorking` | yuboruvchi (kernel) | qo'shni mayda write'larni, oldingi paket hali qdisc yoki qurilma navbatida bo'lsa, birlashtiradi (`ip-sysctl`) |

`TCP_NODELAY` va `TCP_CORK` ikkalasi ham "kichik segmentni nima qilish" masalasida, lekin teskari: biri darhol yuboradi, ikkinchisi ataylab ushlaydi. `tcp.7` ga ko'ra `TCP_CORK` `TCP_NODELAY` ni bosib turadi, `TCP_NODELAY` o'rnatish esa kutayotgan chiqishni majburan yuboradi.

### Node.js'da

`net.Socket` yaratilganda Nagle yoqilgan. `socket.setNoDelay()` (argumentsiz yoki `true`) uni o'chiradi, `setNoDelay(false)` qaytaradi. `net.Socket` konstruktori va `net.createServer` da ham `noDelay` opsiyasi bor (default `false`). Node.js'ning `http` moduli esa o'zi ulanishlarda `TCP_NODELAY` ni yoqadi: bu dars yozilgan muhitda (Node.js v22.23.5) `strace -e trace=setsockopt` bilan tekshirildi. Shuning uchun yuqoridagi muammo odatda `fetch` yoki `http.request` da emas, to'g'ridan-to'g'ri `net` yoki `tls` socket ustiga yozilgan protokollarda (Redis, PostgreSQL, o'z binary protokolingiz) uchraydi.

```ts
import net from "node:net";

const socket = net.connect({ host: "203.0.113.20", port: 9046 });
socket.setNoDelay(true);        // yoki: net.connect({ ..., noDelay: true })

// Yaxshiroq: ikki write o'rniga bitta
socket.write(Buffer.concat([header, body]));
```

## Misol: 40 ms ni ko'rish

### Haqiqiy ushlash

Ikki network namespace orasidagi veth'da (`192.0.2.10` mijoz, `192.0.2.20` server) Python mijoz uch marta `send(20 bayt)`, `send(100 bayt)`, `recv()` qiladi, server ikkala bo'lak kelgach 10 bayt javob beradi. Mijoz kodining asosiy qismi:

```python
s.send(b"H" * 20)     # header
s.send(b"B" * 100)    # body
s.recv(100)           # javob; shu orada vaqt o'lchanadi
```

```bash
ip netns exec l46c tcpdump -i v46c -nn -w l46-nagle.pcap 'tcp port 9046' &
ip netns exec l46c python3 l046-cli.py 0     # 0: Nagle yoqilgan, 1: TCP_NODELAY
```

```text
request 1: 0.5 ms
request 2: 40.7 ms
request 3: 43.9 ms
```

Ikkinchi so'rovning paketlari (`-ttt`: har qatorda oldingi paketdan o'tgan vaqt):

```bash
tcpdump -nn -ttt -r l46-nagle.pcap | sed -n '10,13p'
```

```text
 00:00:00.000189 IP 192.0.2.10.45252 > 192.0.2.20.9046: Flags [P.], seq 121:141, ack 11, win 63, options [nop,nop,TS val 2065940932 ecr 817346395], length 20
 00:00:00.040248 IP 192.0.2.20.9046 > 192.0.2.10.45252: Flags [.], ack 141, win 64, options [nop,nop,TS val 817346436 ecr 2065940932], length 0
 00:00:00.000019 IP 192.0.2.10.45252 > 192.0.2.20.9046: Flags [P.], seq 141:241, ack 11, win 63, options [nop,nop,TS val 2065940973 ecr 817346436], length 100
 00:00:00.000025 IP 192.0.2.20.9046 > 192.0.2.10.45252: Flags [.], ack 241, win 64, options [nop,nop,TS val 817346436 ecr 2065940973], length 0
```

Birinchi qator 20 baytlik header. Keyingi qatorda 40.248 ms o'tib server bo'sh ACK yubordi (`length 0`). Mijozning 100 baytlik body'si ACK'dan 19 mikrosekund keyin chiqdi: u ACK'ni kutib turgan edi. Ya'ni body 40 ms davomida mijozning kernel buferida yotgan, tarmoqda hech narsa kechikmagan. Xuddi shu skript `TCP_NODELAY` bilan:

```text
request 1: 0.3 ms
request 2: 0.1 ms
request 3: 0.1 ms
```

```bash
tcpdump -nn -ttt -r l46-nodelay.pcap | sed -n '10,12p'
```

```text
 00:00:00.000088 IP 192.0.2.10.45268 > 192.0.2.20.9046: Flags [P.], seq 121:141, ack 11, win 63, options [nop,nop,TS val 4213305977 ecr 1031691522], length 20
 00:00:00.000017 IP 192.0.2.10.45268 > 192.0.2.20.9046: Flags [P.], seq 141:241, ack 11, win 63, options [nop,nop,TS val 4213305977 ecr 1031691522], length 100
 00:00:00.000035 IP 192.0.2.20.9046 > 192.0.2.10.45268: Flags [.], ack 241, win 64, options [nop,nop,TS val 1031691522 ecr 4213305977], length 0
```

Endi header va body 17 mikrosekund farq bilan ketdi, ACK ikkalasini birga tasdiqladi. Server tomonda `ss -ti` kechiktirilgan ACK taymerini ko'rsatadi (so'rovlar orasida olingan, faqat bog'liq maydonlar):

```bash
ip netns exec l46s ss -ti state established '( sport = :9046 )' | grep -o "ato:[0-9]*"
```

```text
ato:40
```

### Simulyator: klassik 40 ms

Laboratoriya modelida shu holatni qayta yaratamiz. Mijoz ulanish o'rnatilgach 20 bayt yozadi, 1 ms keyin 100 bayt; server 120 baytni olgach 10 bayt javob beradi. Har yo'nalishda ikki link (jami 2 ms), `trace: true` paketlarni ko'rsatadi. Modelda mijoz ham, server ham Nagle va 40 ms delayed ACK bilan boshlaydi (`nagle` va `delayedAck` opsiyalari).

```net run
const sim = new net.Sim({ seed: 1, trace: true });
const a = sim.host("client", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
const r = sim.router("r1");
const b = sim.host("server", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
sim.connect(a, r, { delay: 1 }, { b: "10.0.1.1/24" });
sim.connect(r, b, { delay: 1 }, { a: "10.0.2.1/24" });
let got = 0;
b.tcp.listen(9000, (c) => c.on("data", (n) => { got += n; if (got === 120) c.write(10); }));
const c = a.tcp.connect("10.0.2.2", 9000);
c.on("state", (s) => { if (s === "ESTABLISHED") { c.write(20); sim.after(1, () => c.write(100)); } });
sim.run({ until: 1000 });
```

```text
    0.000 ms  client:49152 CLOSED -> SYN-SENT
    0.000 ms  client: IP 10.0.1.2.49152 > 10.0.2.2.9000: Flags [S], seq 0, win 65535, options [mss 1460,wscale 0,sackOK], length 0
    2.000 ms  server:9000 CLOSED -> SYN-RECEIVED
    2.000 ms  server: IP 10.0.2.2.9000 > 10.0.1.2.49152: Flags [S.], seq 0, ack 1, win 65535, options [mss 1460,wscale 0,sackOK], length 0
    4.000 ms  client:49152 SYN-SENT -> ESTABLISHED
    4.000 ms  client: IP 10.0.1.2.49152 > 10.0.2.2.9000: Flags [.], seq 1, ack 1, win 65535, length 0
    4.000 ms  client: IP 10.0.1.2.49152 > 10.0.2.2.9000: Flags [P.], seq 1:21, ack 1, win 65535, length 20
    6.000 ms  server:9000 SYN-RECEIVED -> ESTABLISHED
   46.000 ms  server: IP 10.0.2.2.9000 > 10.0.1.2.49152: Flags [.], seq 1, ack 21, win 65535, length 0
   48.000 ms  client: IP 10.0.1.2.49152 > 10.0.2.2.9000: Flags [P.], seq 21:121, ack 1, win 65535, length 100
   50.000 ms  server: IP 10.0.2.2.9000 > 10.0.1.2.49152: Flags [P.], seq 1:11, ack 121, win 65535, length 10
   92.000 ms  client: IP 10.0.1.2.49152 > 10.0.2.2.9000: Flags [.], seq 121, ack 11, win 65535, length 0
```

Mijoz 4 ms da header (`seq 1:21`) yubordi. Server uni 6 ms da oldi va ACK'ni 46 ms gacha ushladi (6 + 40). Body (`seq 21:121`) mijozdan aynan ACK kelgan 48 ms da chiqdi, javob 50 ms da ketdi. Bu haqiqiy ushlashdagi manzaraning o'zi: header, 40 ms jimlik, ACK, body. Endi uchta variantni yonma-yon qo'yamiz va javob vaqtini o'lchaymiz:

```net run
function rpc(label: string, clientOpts: object, serverOpts: object) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const r = sim.router("r1");
  const b = sim.host("server", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
  sim.connect(a, r, { delay: 1 }, { b: "10.0.1.1/24" });
  sim.connect(r, b, { delay: 1 }, { a: "10.0.2.1/24" });
  let got = 0, t0 = -1, reply = -1;
  b.tcp.listen(9000, (c) => c.on("data", (n) => { got += n; if (got === 120) c.write(10); }), serverOpts);
  const c = a.tcp.connect("10.0.2.2", 9000, clientOpts);
  c.on("data", () => { if (reply < 0) reply = sim.now; });
  c.on("state", (s) => {
    if (s !== "ESTABLISHED") return;
    t0 = sim.now;
    c.write(20);
    sim.after(1, () => c.write(100));
  });
  sim.run({ until: 1000 });
  return { variant: label, javob_ms: +(reply - t0).toFixed(1) };
}
net.table([
  rpc("Nagle yoqilgan, delayed ACK 40 ms", {}, {}),
  rpc("mijozda TCP_NODELAY (nagle: false)", { nagle: false }, {}),
  rpc("serverda delayedAck: false", {}, { delayedAck: false }),
]);
```

```text
 variant                            | javob_ms
------------------------------------+----------
 Nagle yoqilgan, delayed ACK 40 ms  | 48
 mijozda TCP_NODELAY (nagle: false) | 5
 serverda delayedAck: false         | 8
```

Birinchi variantda 48 ms: 40 ms o'lik vaqt va yo'lning o'zi (8 ms). `nagle: false` bilan 5 ms: body yozilgan zahoti ketadi (1 ms kutish + 4 ms RTT). Serverda `delayedAck: false` bilan 8 ms: Nagle hali body'ni ushlaydi, lekin ACK darhol keladi, shuning uchun faqat bir RTT (4 ms) kutiladi. Ikkala tomondagi sozlama bir-biridan mustaqil, ikkalasi ham o'lik vaqtni yo'qotadi, lekin birinchisi (yuboruvchida) tarmoqda ortiqcha trafik qo'shmaydi.

Ushbu modelning yozuvlari orasidagi bog'lanish yopiq formulaga keladi: `Nagle yoqilgan bo'lsa max(gap, RTT + delack) + RTT, o'chirilgan bo'lsa gap + RTT`. Mashqda aynan shuni yozasiz. Modelda bitta nozik joy bor: ikki `write` aynan bir simulyatsiya vaqtida chaqirilsa, ular kernel buferida birlashib bitta segment bo'ladi (xuddi Linux'dagi kabi), shuning uchun darsdagi misollarda yozuvlar orasida 1 ms bor.

### Nagle'ning haqiqiy foydasi

Endi Nagle'ning foydali tomoni. Treker 2 ms oralig'ida 40 baytlik 50 ta nuqta yozadi (alohida `write`), RTT 40 ms:

```net run
function telemetry(nagle: boolean) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("treker", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const r = sim.router("r1");
  const b = sim.host("server", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
  sim.connect(a, r, { delay: 10 }, { b: "10.0.1.1/24" });
  sim.connect(r, b, { delay: 10 }, { a: "10.0.2.1/24" });
  let got = 0, last = 0;
  b.tcp.listen(9000, (s) => s.on("data", (n) => { got += n; last = sim.now; }));
  const c = a.tcp.connect("10.0.2.2", 9000, { nagle });
  c.on("state", (s) => {
    if (s !== "ESTABLISHED") return;
    for (let i = 0; i < 50; i++) sim.after(i * 2, () => c.write(40));
  });
  sim.run({ until: 5000 });
  return { nagle, nuqtalar: 50, segmentlar: c.stats.segmentsSent - 2, baytlar: got, oxirgi_bayt_ms: +last.toFixed(1) };
}
net.table([telemetry(true), telemetry(false)]);
```

```text
 nagle | nuqtalar | segmentlar | baytlar | oxirgi_bayt_ms
-------+----------+------------+---------+----------------
 true  | 50       | 3          | 2000    | 214
 false | 50       | 50         | 2000    | 158
```

(`segmentsSent - 2` handshake'dagi SYN va ACK'ni ayiradi.) Nagle bilan 50 ta yozuv atigi 3 segmentga yig'ildi, `TCP_NODELAY` bilan 50 segment ketdi. Narxi: Nagle bilan oxirgi bayt 56 ms kech yetdi (214 va 158 ms), chunki yig'ilgan bo'laklar ACK'ni kutdi. Bu trade-off: paket va header xarajati yoki latency.

### Mashq: javob kechikishini hisoblash

`replyLatency` funksiyasini yozing. Starter Nagle'ni hisobga olmaydi va faqat `TCP_NODELAY` holatini to'g'ri hisoblaydi.

```net run
type Cfg = { nagle: boolean; delack: number | false; oneWay: number; gap: number };

// Header yozilgandan mijoz javobni olguncha o'tgan vaqt (ms).
function replyLatency(c: Cfg): number {
  // TODO: Nagle yoqilgan bo'lsa, body header'ning ACK'ini kutadi.
  return c.gap + 2 * c.oneWay;
}

console.log(replyLatency({ nagle: false, delack: 40, oneWay: 10, gap: 1 }));
console.log(replyLatency({ nagle: true, delack: 40, oneWay: 10, gap: 1 }));
```

```net test
function simulate(c: Cfg): number {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const r = sim.router("r1");
  const b = sim.host("server", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
  sim.connect(a, r, { delay: c.oneWay / 2 }, { b: "10.0.1.1/24" });
  sim.connect(r, b, { delay: c.oneWay / 2 }, { a: "10.0.2.1/24" });
  let got = 0, t0 = -1, reply = -1;
  b.tcp.listen(9000, (s) => s.on("data", (n) => { got += n; if (got === 120) s.write(10); }), { delayedAck: c.delack });
  const cl = a.tcp.connect("10.0.2.2", 9000, { nagle: c.nagle });
  cl.on("data", () => { if (reply < 0) reply = sim.now; });
  cl.on("state", (s) => { if (s === "ESTABLISHED") { t0 = sim.now; cl.write(20); sim.after(c.gap, () => cl.write(100)); } });
  sim.run({ until: 2000 });
  return reply - t0;
}
const same = (c: Cfg) => Math.abs(replyLatency(c) - simulate(c)) < 1e-6;
check("Nagle o'chiq: gap + RTT", () => same({ nagle: false, delack: 40, oneWay: 10, gap: 1 }));
check("Nagle yoqiq, delayed ACK 40 ms", () => same({ nagle: true, delack: 40, oneWay: 10, gap: 1 }));
check("Nagle yoqiq, ACK darhol (delack: false)", () => same({ nagle: true, delack: false, oneWay: 30, gap: 5 }));
check("Nagle yoqiq, delayed ACK 100 ms, uzoq yo'l", () => same({ nagle: true, delack: 100, oneWay: 2, gap: 0.5 }));
check("body ACK'dan keyin yoziladi (gap katta): Nagle ushlamaydi", () => same({ nagle: true, delack: 40, oneWay: 1, gap: 300 }));
```

Starter birinchi satrda to'g'ri (21), ikkinchisida noto'g'ri javob beradi (21 o'rniga 80 bo'lishi kerak): Nagle yoqilgan holda body ACK'ni kutadi. Bu ACK qachon kelishini oldin hisoblang, keyin body chiqish paytini toping.

## Qachon qo'llamaslik kerak

- **`TCP_NODELAY` ni ko'r-ko'rona hamma joyga yoqish.** U kichik segmentlarni darhol yuboradi. Agar ilova mayda `write` larni ko'p qilsa (yuqoridagi treker misoli), har biri alohida paket bo'ladi va 40-52 baytlik header foydali yukdan katta bo'lib qoladi. Paket soni (pps) bo'yicha cheklangan yoki ko'p ulanishli joyda bu zarar. To'g'ri yechim: ilovada yozuvlarni yig'ish (bitta `write` yoki `writev`), keyin `TCP_NODELAY`.
- **"TCP_NODELAY delayed ACK'ni ham o'chiradi" degan tasavvur.** Yo'q: u faqat yuboruvchining Nagle qoidasini o'chiradi. Serverdagi 40 ms taymer joyida. Muammoni shu ikkalasining kombinatsiyasi hosil qiladi, shuning uchun yechimlardan biri kifoya (Nagle'ni o'chirish yoki write'larni birlashtirish).
- **`TCP_QUICKACK` ni "doimiy yechim" deb bilish.** `tcp.7` ga ko'ra u doimiy emas, kernel keyinchalik rejimni qayta o'zgartiradi. Ilova uni har `recv` dan keyin qayta o'rnatishga majbur bo'ladi, bu mo'rt va portable emas.
- **Katta oqimlarga ta'sir qilmaydi.** Nagle faqat to'liq bo'lmagan segmentlarga tegishli. Fayl yoki katta javob yuklashda `TCP_NODELAY` throughput'ni oshirmaydi, bu holda muammo boshqa joyda (window, congestion, 54-dars).
- **Kichik yozuvlar soni oz bo'lsa sezmaslik.** Bir yoki ikki so'rovli test dasturida muammo ko'rinmaydi (ulanish boshidagi tez ACK rejimi). Production'dagi uzoq yashovchi ulanishda chiqadi: shuning uchun yuklama testida ulanishni qayta ishlatib o'lchang.

## Production'da

- **Belgi:** latency taqsimotida doimiy "zinapoya" (aynan 40 ms, ba'zan 200 ms ham) va CPU, DB, tarmoq o'lchovlari tinch. Yuk ortgan sari yo'qolishi ham tipik: ko'p so'rovda ACK'lar boshqa trafik bilan birga ketadi.
- **Paketda ko'rish:** `tcpdump -nn -ttt -r fayl.pcap` bilan har qatorda oldingi paketdan o'tgan vaqt chiqadi. Bo'sh ACK (`length 0`) ichidagi 40 ms bo'shliq va undan keyin kichik ma'lumot segmenti - aynan shu holat.
- **ss:** qabul qiluvchi socketda `ss -ti` dagi `ato:` maydoni kechiktirilgan ACK rejimi uchun ACK timeout'ni ko'rsatadi (`ss -ti` ni o'qish 55-darsda).
- **Nima qilish:** avval write'larni birlashtiring (bitta `write` yoki `cork()`/`uncork()`), kerak bo'lsa `socket.setNoDelay(true)`. `http` moduli o'zi `TCP_NODELAY` yoqadi (Node.js v22.23.5 da tekshirildi), shuning uchun `fetch`/`http` da bu muammo kam, `net` va `tls` ustidagi protokollarda ko'p.
- **Server va klient ikkalasi sizniki bo'lsa:** server tomonda ham `TCP_NODELAY` qo'ying: server javobini bir necha `write` bilan yuborsa, xuddi shu o'lik vaqt teskari yo'nalishda ham paydo bo'ladi.

## Xulosa

- Nagle (yuboruvchi): oldingi ma'lumot tasdiqlanmagan bo'lsa, kichik segment yuborilmaydi, yig'iladi. Delayed ACK (qabul qiluvchi): bitta kichik segmentga ACK'ni qisqa vaqtga kechiktiradi. Ikkalasi alohida foydali.
- Write-write-read naqshida ular bir-birini kutadi: ikkinchi write birinchi ACK'ni, ACK esa taymerni kutadi. Natija doimiy 40 ms (bu dars muhitida kuzatilgan qiymat).
- `TCP_NODELAY` (Node.js: `socket.setNoDelay(true)`) faqat Nagle'ni o'chiradi, delayed ACK'ni emas. Eng ishonchli yechim - ikki write o'rniga bitta write.
- Nagle'ning foydasi: mayda yozuvlarni kam paketga yig'adi (modelda 50 o'rniga 3 segment); narxi: latency. `TCP_NODELAY` ni ilovada batch qilgandan keyin yoqing.
- Kechikish formulasi: Nagle yoqilgan bo'lsa `max(gap, RTT + delack) + RTT`, o'chirilgan bo'lsa `gap + RTT`.
- Diagnostika: `tcpdump -ttt` da bo'sh ACK oldidagi ~40 ms jimlik, `ss -ti` da `ato:`.
