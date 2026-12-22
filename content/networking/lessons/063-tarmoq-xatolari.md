---
n: 63
slug: tarmoq-xatolari
title: "Tarmoq xatolarini o'qish: ECONNREFUSED, ETIMEDOUT, EPIPE, EHOSTUNREACH"
summary: "Node.js logidagi connect ECONNREFUSED, connect ETIMEDOUT, connect EHOSTUNREACH va write EPIPE xatolarining har biri aniq bir paket voqeasining natijasi. SYN'ga RST+ACK qaytsa ECONNREFUSED, SYN'ga javob yo'q va u bir xil seq bilan qayta yuborilsa ETIMEDOUT, router ICMP 'host unreachable' yuborsa EHOSTUNREACH, peer RST yuborgan ulanishga ikkinchi yozuv EPIPE beradi. Darsda har xato local namespace'da qaytariladi va tcpdump bilan shu paket ko'rsatiladi, xato qancha vaqtda chiqishi (0 soniya yoki 1-2-4 soniyalik SYN jadvali), ENETUNREACH paketsiz chiqishi, ARP javobi yo'q bo'lganda ham ETIMEDOUT chiqishi, nstat hisoblagichlari. Modelda uch xil connect xatosi va RST'dan keyingi yozuv; mashqda tcpdump chiqishini xato nomiga aylantirasiz."
duration: 55
sources:
  - id: man-errno
    note: "errno.3: ECONNREFUSED (Connection refused), ECONNRESET (Connection reset), EHOSTUNREACH (Host is unreachable), ENETUNREACH (Network unreachable), EPIPE (Broken pipe), ETIMEDOUT (Connection timed out) xabar matnlari; connect(2) va send(2) dagi shu kodlarning ma'nosi: connect'da ECONNREFUSED 'tinglovchi topilmadi', ETIMEDOUT 'ulanish urinishi vaqti tugadi', send'da EPIPE 'local end yopilgan' va SIGPIPE/MSG_NOSIGNAL"
  - id: node-errors
    note: "Umumiy tizim xatolari ro'yxati: ECONNREFUSED (xizmat faol emas, aktiv rad etish), ECONNRESET (peer ulanishni majburan yopdi), EPIPE (yozuv uchun o'quvchi qolmagan, narigi tomon yopilgan), ETIMEDOUT (connect yoki send javobsiz qoldi). Ro'yxatda EHOSTUNREACH yo'q: uning ma'nosi errno.3 dan olindi"
  - id: man-tcp7
    note: "tcp_retries2 (default 15, o'rnatilgan ulanishda qayta yuborishlar soni, 13 dan 30 minutgacha) va TCP_USER_TIMEOUT (yuborilgan ma'lumot tasdiqlanmasa ulanishni yopadi va ilovaga ETIMEDOUT qaytaradi). SYN qayta yuborish jadvali va tcp_syn_retries uchun ip-sysctl hujjati (default 6, tcp_syn_linear_timeouts) o'qildi, u shu darsning source'lari qatorida emas"
  - id: rfc9110
    note: "9.2.2 (idempotent so'rovlarni qayta yuborish)"
  - id: ip-sysctl
    note: "tcp_syn_retries, tcp_retries2, tcp_tw_reuse standart qiymatlari"
quiz:
  - q: "tcpdump'da klientning SYN'idan bir necha millisoniya keyin serverdan Flags [R.] paketi keldi va Node 'connect ECONNREFUSED' berdi. Nima bo'lgan?"
    options:
      - "Server SYN'ni oldi, lekin accept backlog to'lgani uchun uni jimgina tashladi"
      - "Yo'ldagi router host'ga marshrut topa olmadi va ICMP unreachable xabarini yubordi"
      - "Host javob berdi: portda hech kim tinglamayapti yoki firewall reset yubordi"
      - "Server ulanishni qabul qilgan edi, keyin ilova uni darhol uzib, reset yubordi"
    answer: 2
    explain: "ECONNREFUSED aktiv rad etish: javob keldi, javob 'yo'q' degan RST+ACK. Backlog to'lganda SYN odatda jim tashlanadi va klient ETIMEDOUT ko'radi (57-dars). ICMP bo'lsa EHOSTUNREACH/ENETUNREACH, o'rnatilgan ulanishni ilova uzsa ECONNRESET chiqadi. Laboratoriyada: SYN'dan keyin yagona paket [R.], ack = SYN seq + 1, xato 0.0 s da."
  - q: "connect() 7 soniyadan keyin ETIMEDOUT berdi (klientda tcp_syn_retries=2, tcp_syn_linear_timeouts=0). tcpdump klient tomonda 3 ta bir xil SYN (seq bir xil) ko'rsatdi, orasi 1, 2 soniya, javob hech. Qayerdan qidirasiz?"
    options:
      - "SYN yoki javob yo'lda yo'qolyapti: firewall DROP, marshrut yoki server filtri"
      - "Server ilovasi accept() chaqirmayapti, shuning uchun kernel SYN'ga javob bermayapti"
      - "Klientda ephemeral portlar tugagan, shu sababli SYN serverga yetib bormayapti"
      - "DNS noto'g'ri manzil qaytargan, buni connect() ETIMEDOUT orqali bildiradi"
    answer: 0
    explain: "Bir xil seq bilan qayta yuborilgan SYN va umuman javob yo'qligi paket yo'qolishining yoki jim DROP'ning belgisi. Ilova accept() chaqirmasa kernel handshake'ni o'zi tugatadi (backlog to'lmaguncha). Ephemeral port tugasa SYN umuman chiqmaydi (EADDRNOTAVAIL, 62-dars). DNS xatosi connect'dan oldin ENOTFOUND beradi."
  - q: "Server ulanishni qabul qilib darhol destroy() qildi. Klient (allowHalfOpen) 200 ms dan keyin yozdi: birinchi write callback xatosiz, ikkinchi yozuv EPIPE berdi. Nega birinchisi o'tdi?"
    options:
      - "Birinchi paket yo'lda yo'qolgan, kernel xatoni ikkinchi yozuvdagina sezdi"
      - "Node birinchi yozuvni ichki keshda ushlab qolgan va uni serverga umuman yubormaydi"
      - "EPIPE mexanizmi shunday: u yopilgan soketda har ikkinchi yozuvdagina chiqadi"
      - "write() faqat kernel buferiga topshiradi, RST esa birinchi yozuvdan keyin keldi"
    answer: 3
    explain: "Server FIN yuborgan edi, lekin klientning yarim ochiq yozish tomoni ochiq. Birinchi yozuv paket sifatida ketdi (P., 15 bayt), yopilgan soketdan javob RST bo'ldi. Ikkinchi yozuv endi o'lik soketga: paket yuborilmaydi, EPIPE. Xulosa: write callback'ning xatosizligi yetkazilganlikni anglatmaydi."
  - q: "Klient ilovasi connect() qildi va tcpdump'da bitta ham paket chiqmadi, xato 'connect ENETUNREACH' bo'ldi. Sabab?"
    options:
      - "Server o'chiq: SYN'lar javobsiz qoladi va kernel tarmoqni yetib bo'lmas deb topadi"
      - "Mahalliy jadvalda manzilga marshrut yo'q, kernel paket yubormay xato qaytardi"
      - "Yo'ldagi router SYN'ni olib, klientga ICMP net unreachable xabarini qaytarib yubordi"
      - "Mahalliy firewall chiqayotgan SYN'ni DROP qildi, kernel buni marshrut xatosi deb oldi"
    answer: 1
    explain: "ENETUNREACH (errno.3: Network unreachable) laboratoriyada klient namespace'dan default route olib tashlanganda chiqdi, 0.0 s va paketsiz. EHOSTUNREACH'da esa SYN ketadi va router ICMP host unreachable qaytaradi. Server o'chiq yoki DROP bo'lsa ETIMEDOUT chiqadi."
  - q: "Node servisi to'lov API'siga keep-alive ulanish orqali POST yubordi va 'read ECONNRESET' oldi. Server so'rovni qayta ishlaganmi, bilmaysiz. Eng xavfsiz qaror?"
    options:
      - "Faqat idempotent so'rov yoki idempotency key bilan qayta yuborish"
      - "POST'ni darhol qayta yuborish: RST kelgani server uni ishlamaganini isbotlaydi"
      - "Hech bir so'rovni, hatto GET'ni ham qayta yubormay, xatoni foydalanuvchiga berish"
      - "tcp_syn_retries qiymatini oshirish: kernel uzilgan so'rovni o'zi qayta yetkazadi"
    answer: 0
    explain: "RST so'rov serverga yetib, ishlanib bo'lganidan keyin ham kelishi mumkin: klient tomondan ko'rinishi bir xil. RFC 9112 9.3.1 qayta yuborish shartlarini RFC 9110 9.2.2 ga havola qiladi: idempotent bo'lmagan metodni avtomatik qayta yuborish SHOULD NOT, agar so'rov idempotent ekani yoki asl so'rov qo'llanmagani aniq bo'lmasa. tcp_syn_retries faqat handshake'ga tegishli."
  - q: "10.63.0.77 (shu subnetdagi mavjud bo'lmagan host) ga connect 3.1 s da ETIMEDOUT berdi. tcpdump'da faqat ARP who-has so'rovlari bor, SYN yo'q, ip neigh holati FAILED. Bu nimani bildiradi?"
    options:
      - "tcp_syn_retries 0 ga teng, shuning uchun kernel bitta ham SYN yubormagan"
      - "Server SYN'larni jimgina DROP qildi, ARP so'rovlari esa shunga javoban chiqdi"
      - "Xato nomi EHOSTUNREACH bo'lishi shart edi, Node uni noto'g'ri tarjima qilgan"
      - "Manzil uchun MAC topilmagan: ARP javobi yo'q, shu sabab SYN chiqmagan"
    answer: 3
    explain: "Bu mashinaning kernel'ida (6.18) aynan shu natija o'lchandi: ARP javobi yo'q bo'lsa ETIMEDOUT (3.1 s), EHOSTUNREACH emas. Xulosa: xato nomidan emas, paketdan (va ip neigh dan) sabab topiladi. Boshqa kernel'larda boshqacha bo'lishi mumkin: bu darsda tekshirilmagan."
task:
  title: "tcpdump chiqishidan connect xatosini aniqlash"
  prompt: |
    `diagnose(client, dump)` funksiyasini yozing. `client` - klient IP'si, `dump` - `tcpdump -nn` chiqishi (vaqt tamg'asiz, har qatorda bitta paket). Funksiya shu klient uchun natijani matn sifatida qaytaradi:

    - `ICMP host ... unreachable` qatori bor: `"EHOSTUNREACH"`; `ICMP net ... unreachable`: `"ENETUNREACH"`.
    - Serverdan (klient bo'lmagan manbadan) `S.` kelgan, shundan keyin `R` yoki `R.` kelsa: `"ECONNRESET"`. `S.` kelgan va RST kelmagan bo'lsa: `"OK"`.
    - `S.` kelmagan, serverdan `R.` (yoki `R`) kelsa: `"ECONNREFUSED"`.
    - Javob umuman yo'q, lekin klientning bir xil `seq` li `S` paketi kamida ikki marta ko'ringan: `"ETIMEDOUT"`.
    - Aks holda (masalan, bitta `S`, yoki har xil `seq` li `S`lar): `"PENDING"`.

    Qatorlar tcpdump formatida: `IP 10.63.0.2.55024 > 10.63.1.2.9100: Flags [S], seq 886912995, length 0`. Manba IP'ni ajratish uchun port oxirgi nuqtadan keyingi qism ekanini unutmang. ICMP qatori `Flags` ni o'z ichiga olmaydi.
  lang: ts
  starter: |
    const dump = `IP 10.63.0.2.33412 > 10.63.1.2.9999: Flags [S], seq 2881814207, length 0
    IP 10.63.1.2.9999 > 10.63.0.2.33412: Flags [R.], seq 0, ack 2881814208, length 0`;

    function diagnose(client: string, dump: string): string {
      // TODO: "OK", "PENDING", "ECONNREFUSED", "ETIMEDOUT", "EHOSTUNREACH", "ENETUNREACH" yoki "ECONNRESET"
      return "";
    }

    console.log(diagnose("10.63.0.2", dump));
  solution: |
    const dump = `IP 10.63.0.2.33412 > 10.63.1.2.9999: Flags [S], seq 2881814207, length 0
    IP 10.63.1.2.9999 > 10.63.0.2.33412: Flags [R.], seq 0, ack 2881814208, length 0`;

    function diagnose(client: string, dump: string): string {
      const synCount = new Map<string, number>();
      let established = false;
      for (const line of dump.trim().split("\n")) {
        const icmp = line.match(/ICMP (host|net) \S+ unreachable/);
        if (icmp) return icmp[1] === "host" ? "EHOSTUNREACH" : "ENETUNREACH";
        const m = line.match(/IP (\S+)\.\d+ > \S+\.\d+: Flags \[([^\]]+)\], seq (\d+)/);
        if (!m) continue;
        const [, src, flags, seq] = m;
        if (src === client) {
          if (flags === "S") synCount.set(seq, (synCount.get(seq) ?? 0) + 1);
        } else {
          if (flags === "S.") established = true;
          else if (flags.startsWith("R")) return established ? "ECONNRESET" : "ECONNREFUSED";
        }
      }
      if (established) return "OK";
      const retransmitted = [...synCount.values()].some((n) => n >= 2);
      return retransmitted ? "ETIMEDOUT" : "PENDING";
    }

    console.log(diagnose("10.63.0.2", dump));
  solutionNotes: |
    - Qatorlar ketma-ket o'qiladi, birinchi hal qiluvchi voqea natijani beradi: ICMP qatori darrov `EHOSTUNREACH` yoki `ENETUNREACH`, serverdan RST esa holatga qarab `ECONNREFUSED` (handshake'dan oldin) yoki `ECONNRESET` (o'rnatilgandan keyin).
    - Manba IP regex bilan olinadi: `(\S+)\.\d+ >` portni ajratib tashlaydi, chunki tcpdump manzilni `IP.port` ko'rinishida yozadi. Klient paketi va server paketi shu manba bo'yicha ajratiladi.
    - ETIMEDOUT `S` paketlari soni bilan emas, bir xil `seq` ning takrorlanishi bilan aniqlanadi: qayta yuborilgan SYN ISN'ni o'zgartirmaydi. Ikki alohida ulanish urinishi har xil `seq` beradi va retransmit hisoblanmaydi.
    - Faqat `S` (lekin `S.` emas) klient paketi sanaladi: `flags === "S"` tekshiruvi SYN-ACK'ni chiqarib tashlaydi.
    - `PENDING` - "hali xulosa qilish uchun dalil yetarli emas": bitta SYN qayta yuborishdan oldin ham, javobdan oldin ham shunday ko'rinadi.
  checklist:
    - "ICMP host va net unreachable qatorlari alohida kodlarga aylanadi"
    - "Server paketining manbasi klient IP'si bilan solishtirilib ajratiladi"
    - "RST handshake'dan oldin kelsa ECONNREFUSED, S. dan keyin kelsa ECONNRESET"
    - "ETIMEDOUT bir xil seq li SYN takrori bilan aniqlanadi, har xil seq bilan emas"
    - "Dalil yetarli bo'lmasa PENDING qaytariladi"
---

## Muammo

Ertalab alert keladi. Bitta servisning logida shu qatorlar: `connect ECONNREFUSED 10.63.1.2:9999`, yarim soat oldin `connect ETIMEDOUT 10.63.1.2:9100`, yana bir servisda `write EPIPE`, uchinchisida `connect EHOSTUNREACH`. Navbatchi muhandis ularni bir xil o'qiydi: "tarmoq muammosi". Natijada hamma narsa bitta usul bilan "tuzatiladi": retry qo'shiladi, timeout oshiriladi, pod qayta ishga tushiriladi.

Aslida bu to'rt nom to'rt xil voqeani bildiradi va har biri uchun tcpdump'da aniq bir paket turadi. `ECONNREFUSED` xost javob berdi, lekin "bu portda hech kim yo'q" dedi. `ETIMEDOUT` esa hech kim javob bermadi. Birinchisida muammo server ilovasida (u ishlamayapti yoki boshqa portda), ikkinchisida yo'lda (firewall, marshrut, o'chiq xost). Ularni ajratmaydigan retry siyosati bir holatda foydali, boshqasida zararli.

Bu darsda har bir xatoni shu mashinadagi local namespace'larda qaytaramiz, tcpdump bilan uni keltirib chiqargan paketni ko'ramiz va xato qancha vaqtdan keyin chiqishini o'lchaymiz. Shundan keyin log qatoriga qarab "qaysi paket kelgan edi" degan savolga javob berasiz.

## Asosiy g'oya

### Xato nomi kernel'dan keladi, paket uning sababi

`ECONNREFUSED`, `ETIMEDOUT` va boshqalar Node.js'ning o'ylab topgan nomlari emas. Bular Linux `errno` kodlari (errno.3 sahifasida ro'yxati bor: "Connection refused", "Connection timed out", "Host is unreachable", "Network unreachable", "Broken pipe", "Connection reset"). Kernel `connect()` yoki `write()` chaqiruvini shu kod bilan qaytaradi, Node esa uni xato obyektiga o'raydi. Xabar matni uch qismdan iborat: syscall nomi, kod va manzil. Masalan `connect ECONNREFUSED 10.63.1.2:9999` ni "connect chaqiruvi 10.63.1.2:9999 manzilida ECONNREFUSED oldi" deb o'qish kerak. Shu sababli bir xil nomli xato Node'dan, Python'dan, curl'dan ham aynan shunday chiqadi.

Kernel esa kodni hisoblash uchun tarmoqdan nima kelganiga qaraydi. Bu darsning asosiy jadvali shu:

- SYN yuborildi, javob **`[R.]`** (RST+ACK): `ECONNREFUSED`. Javob darhol keladi.
- SYN yuborildi, **javob umuman yo'q**, SYN bir xil `seq` bilan qayta yuboriladi, oxiri: `ETIMEDOUT`. Xato sekundlar yoki daqiqalardan keyin chiqadi.
- SYN yuborildi, o'rtadagi router **ICMP "host unreachable"** qaytardi: `EHOSTUNREACH`. Darhol.
- Kernel marshrut jadvalidan manzilga yo'l topolmadi: `ENETUNREACH`. Hech qanday paket yuborilmaydi.
- Ulanish o'rnatilgan, peer **RST** yubordi: ochiq o'qish yoki kutilayotgan amal `ECONNRESET` oladi, shundan keyingi yozuv `EPIPE` oladi.

Muhim nuqta: birinchi uchtasi `connect()` bosqichida, ya'ni handshake tugamasidan chiqadi, oxirgisi esa o'rnatilgan ulanishda. Shu sababli birinchi savol doim: ulanish o'rnatilganmi? `ECONNREFUSED`, `ETIMEDOUT`, `EHOSTUNREACH` bo'lsa, ilovadagi hech qanday ma'lumot hali yuborilmagan. Qayta urinish xavfsiz (so'rov serverga yetmagan). `ECONNRESET` va `EPIPE` bo'lsa, ma'lumot qisman yetgan bo'lishi mumkin va savol boshqacha (pastda).

### Javob bor va javob yo'q: asosiy farq

`ECONNREFUSED` va `EHOSTUNREACH` **javob** bor degani. Kimdir (maqsad xost yoki yo'ldagi router) paket yubordi va "bo'lmaydi" dedi. Bunday xato darhol, bir tarmoq aylanish vaqtida (RTT) chiqadi. `ETIMEDOUT` esa **javob yo'q**. Kernel SYN'ni qayta yuboradi va oxirida taslim bo'ladi. Shuning uchun `ETIMEDOUT` har doim sekundlar ketkazadi, `ECONNREFUSED` esa deyarli nolga yaqin vaqtda tugaydi. Xatoning chiqish vaqti diagnoz belgisi: logga faqat xato nomini emas, `connect` boshlanishidan beri o'tgan vaqtni ham yozing.

## Chuqurroq: har xatoning paket tarixi

### ECONNREFUSED: SYN va RST+ACK

Host IP'si to'g'ri, lekin shu portda tinglovchi yo'q. Kernel kelgan SYN'ga RST+ACK bilan javob beradi (`ack` = SYN'ning `seq + 1`). Klient kernel'i buni "aktiv rad etish" deb o'qiydi va `connect()` ni `ECONNREFUSED` bilan tugatadi. Node.js hujjatida shu xato "target machine actively refused it; usually results from trying to connect to a service that is inactive on the foreign host" deb ta'riflangan. Tipik sabablar: servis qulagan yoki hali ishga tushmagan (deploy paytida), noto'g'ri port, ilova faqat `127.0.0.1` da tinglayapti (`0.0.0.0` emas), konteyner boshqa portni ochgan. Klient RST'ni kim yuborganini bilmaydi: firewall RST yuborsa ham xato nomi bir xil bo'ladi. Shuning uchun `ECONNREFUSED` "server ishlamayapti" emas, "kimdir ulanishni rad etyapti" degani.

### ETIMEDOUT: jimlik va SYN jadvali

SYN yuborilgach javob kelmasa, kernel uni **bir xil `seq` bilan** qayta yuboradi (retransmit): ISN o'zgarmaydi, chunki bu bitta ulanish urinishi. Qayta yuborishlar soni `tcp_syn_retries` bilan, oraliqlar boshlang'ich RTO va `tcp_syn_linear_timeouts` bilan belgilanadi. ip-sysctl hujjati: `tcp_syn_retries` default 6, `tcp_syn_linear_timeouts` default 4 bilan oxirgi urinish 67 soniyada, yakuniy timeout esa 131 soniyadan keyin. Ya'ni standart sozlamada bitta o'lik manzilga `connect()` ikki daqiqadan ortiq osilib turadi.

Laboratoriyada jadvalni ko'rinadigan qilish uchun klient namespace'ida `tcp_syn_retries=2` va `tcp_syn_linear_timeouts=0` qo'yildi: SYN'lar 0, 1, 3 soniyada ketdi va xato 7.2 soniyada chiqdi. Chiqish vaqti SYN'lar orasidagi oraliqlar yig'indisiga (1 + 2 + 4) mos keladi. Qoidani eslab qoling: `ETIMEDOUT` oldidan paketlar zanjiri bir xil `seq` li SYN'lardan iborat bo'ladi va hech bir javobsiz tugaydi.

Sabablar: firewall'da `DROP` (jim tashlash), server qayta yuboriladigan paketlarga javob berolmaydigan holat (qaytish marshruti yo'q), xost o'chiq, backlog to'lgan (57-dars: SYN tashlanadi va klient 1 soniyalik oraliqlarda qayta yuboradi). Ulanish o'rnatilgan bo'lsa ham `ETIMEDOUT` chiqishi mumkin: yuborilgan ma'lumot tasdiqlanmasa kernel uni qayta yuboradi va `tcp_retries2` (default 15, tcp.7: 13 dan 30 minutgacha) tugagach ulanishni yopadi. `TCP_USER_TIMEOUT` soket parametri shu muddatni qisqartiradi: tcp.7 bo'yicha ma'lumot belgilangan millisoniyadan ortiq tasdiqlanmasa kernel ulanishni yopadi va ilovaga `ETIMEDOUT` qaytaradi. Bu "tez yiqilish" (fail fast) uchun asbob. Node.js hujjati ham `ETIMEDOUT` ga ishora qilib, "ko'pincha `socket.end()` to'g'ri chaqirilmaganining belgisi" deydi.

### EHOSTUNREACH va ENETUNREACH: yo'l haqida xabar

`EHOSTUNREACH` ("Host is unreachable") da SYN ketadi va yo'ldagi router ICMP "destination unreachable, host unreachable" xabarini qaytaradi. Klient kernel'i uni qabul qilib, ulanishni darhol tugatadi. `ENETUNREACH` ("Network is unreachable") da paket umuman yuborilmaydi: kernel manzil uchun marshrutni topolmaydi (default route yo'q yoki tarmoq ko'rsatilmagan). Ikkalasi ham "ulanishni rad etdi" emas, "yo'l yo'q" degani: muammo qabul qiluvchi ilovada emas, marshrutizatsiya yoki firewall qoidalarida. Eslatma: Node.js hujjatidagi umumiy xatolar ro'yxatida `EHOSTUNREACH` yo'q, shuning uchun ma'nosini errno.3 dan olamiz.

Bu yerda kutilmagan holat: shu subnetdagi **mavjud bo'lmagan** xostga ulanishda biz `EHOSTUNREACH` kutgandik, ammo bu mashinaning kernel'ida (6.18) `ETIMEDOUT` chiqdi. SYN umuman chiqmaydi: kernel avval MAC manzilni so'raydi (ARP) va javob kelmaydi. Pastda tcpdump'da 3 ta ARP so'rovi va `FAILED` holati ko'rinadi. Boshqa kernel versiyalarida natija boshqacha bo'lishi mumkin va biz uni tekshirmadik.

### ECONNRESET va EPIPE: o'rnatilgan ulanishda

O'rnatilgan ulanishda peer `RST` yuborsa, kernel ulanishni darhol yopadi (FIN almashuvisiz, buferdagi ma'lumot tashlanadi). Ilovaga bu ikki xil ko'rinadi:

1. Ilova **o'qiyotgan** yoki javob kutayotgan paytda RST kelsa: `ECONNRESET` ("Connection reset by peer"). 60-darsdagi `read ECONNRESET` aynan shu (keep-alive ulanish serverda yopilgan paytda so'rov yuborilgan).
2. RST allaqachon kelgan yoki ulanish yopiq bo'lgan paytda ilova **yozsa**: `EPIPE` ("Broken pipe"). send(2): `EPIPE` "local end yopilgan" holat, odatda jarayonga `SIGPIPE` signali ham yuboriladi (`MSG_NOSIGNAL` bo'lmasa). Laboratoriyada Node jarayoni o'lmadi, `error` hodisasida `write EPIPE` chiqdi.

Eng nozik joyi: **birinchi yozuv xato bermaydi**. `write()` ma'lumotni kernel buferiga topshiradi va qaytadi. Server RST'ni shu yozuv paketiga javoban yuboradi va u qaytib kelganda yozuv allaqachon "muvaffaqiyatli" tugagan bo'ladi. Xato ikkinchi yozuvda (yoki o'qishda) paydo bo'ladi. Shuning uchun write callback'ning xatosizligi yetkazilganlik degani emas. Bu holat 61-darsdagi `SO_LINGER` (1, 0) bilan RST yuborish bilan bir xil mexanizm: yopilgan soketga kelgan ma'lumotga kernel RST bilan javob beradi.

## Misol: laboratoriya

### Real Linux'da har xatoni qaytarish

Uchta namespace: klient `l63c` (`10.63.0.2`), router `l63r` (`10.63.0.1` va `10.63.1.1`, forwarding yoqilgan), server `l63s` (`10.63.1.2`). Klientda `tcp_syn_retries=2` va `tcp_syn_linear_timeouts=0` (jadval qisqa va o'qiladigan bo'lishi uchun). Kichik skript `connect` qiladi va xatoni chop etadi:

```bash
# l063-conn.mjs: net.connect(port, host), 'error' hodisasida e.code, e.message va o'tgan vaqtni chop etadi
ip netns exec l63c tcpdump -i v63c -nn -l tcp port 9999 &
ip netns exec l63c node l063-conn.mjs 10.63.1.2 9999
```

```text
xato: ECONNREFUSED | connect ECONNREFUSED 10.63.1.2:9999 | 0.0 s
IP 10.63.0.2.33412 > 10.63.1.2.9999: Flags [S], seq 2881814207, win 64240, options [mss 1460,sackOK,TS val 244500997 ecr 0,nop,wscale 10], length 0
IP 10.63.1.2.9999 > 10.63.0.2.33412: Flags [R.], seq 0, ack 2881814208, win 0, length 0
```

SYN'dan keyin yagona paket: `[R.]`, uning `ack` qiymati SYN `seq` ning keyingisi (2881814207 + 1). Server portida tinglovchi yo'q va xato 0.0 soniyada chiqdi.

`ETIMEDOUT` uchun serverda 9100-portga kiruvchi paketlar jim tashlanadi (`nft`: `tcp dport 9100 drop`). `-ttt` o'tgan vaqtni ko'rsatadi:

```bash
ip netns exec l63s nft add rule ip l63 in tcp dport 9100 drop     # jadval oldindan yaratilgan
ip netns exec l63c tcpdump -i v63c -nn -l -ttt tcp port 9100 &
ip netns exec l63c node l063-conn.mjs 10.63.1.2 9100
```

```text
xato: ETIMEDOUT | connect ETIMEDOUT 10.63.1.2:9100 | 7.2 s
 00:00:00.000000 IP 10.63.0.2.55024 > 10.63.1.2.9100: Flags [S], seq 886912995, length 0
 00:00:01.024475 IP 10.63.0.2.55024 > 10.63.1.2.9100: Flags [S], seq 886912995, length 0
 00:00:02.011962 IP 10.63.0.2.55024 > 10.63.1.2.9100: Flags [S], seq 886912995, length 0
```

Uchta SYN, `seq` hammasida bir xil (`886912995`), orasi 1 va 2 soniya, javob yo'q. Uchinchi SYN'dan keyin kernel yana kutadi va 7.2 soniyada `ETIMEDOUT` beradi. `ss` shu paytda ulanishni `SYN-SENT` holatida ko'rsatadi: `ip netns exec l63c ss -tan state syn-sent` chiqishi `0  1  10.63.0.2:58338  10.63.1.2:9100` (Send-Q 1: yuborilgan, tasdiqlanmagan SYN).

`EHOSTUNREACH` uchun router 9200-portga ketayotgan paketlarni ICMP bilan rad etadi (`reject with icmp host-unreachable`):

```bash
ip netns exec l63c tcpdump -i v63c -nn -l "tcp port 9200 or icmp" &
ip netns exec l63c node l063-conn.mjs 10.63.1.2 9200
```

```text
xato: EHOSTUNREACH | connect EHOSTUNREACH 10.63.1.2:9200 | 0.0 s
16:18:58.615366 IP 10.63.0.2.45344 > 10.63.1.2.9200: Flags [S], seq 2894648219, length 0
16:18:58.615405 IP 10.63.0.1 > 10.63.0.2: ICMP host 10.63.1.2 unreachable, length 68
```

Javob serverdan emas, router'dan (`10.63.0.1`) keldi va ICMP paketi. Xato yana 0.0 soniyada. `ENETUNREACH` uchun klient namespace'idan default route olib tashlandi (`ip route del default`) va xuddi shu manzilga ulanildi:

```text
xato: ENETUNREACH | connect ENETUNREACH 10.63.1.2:9100 - Local (0.0.0.0:0) | 0.0 s
```

tcpdump bu urinishda hech narsa ko'rsatmadi (paket yuborilmagan). Va nihoyat, shu subnetdagi bo'sh manzil `10.63.0.77` ga ulanish (ARP flush qilingandan keyin):

```bash
ip netns exec l63c tcpdump -i v63c -nn -l -ttt "arp or tcp port 9300" &
ip netns exec l63c node l063-conn.mjs 10.63.0.77 9300
ip netns exec l63c ip neigh show 10.63.0.77
```

```text
xato: ETIMEDOUT | connect ETIMEDOUT 10.63.0.77:9300 | 3.1 s
10.63.0.77 dev v63c FAILED
 00:00:00.000000 ARP, Request who-has 10.63.0.77 tell 10.63.0.2, length 28
 00:00:01.021120 ARP, Request who-has 10.63.0.77 tell 10.63.0.2, length 28
 00:00:01.023980 ARP, Request who-has 10.63.0.77 tell 10.63.0.2, length 28
```

Bir xil `ETIMEDOUT` yozuvi, lekin tcpdump'da SYN umuman yo'q: faqat uch ARP so'rovi va `ip neigh` da `FAILED`. Xato nomi bir xil, sabab esa 7 soniyalik SYN jadvalidan butunlay boshqa.

`EPIPE` uchun server har ulanishni qabul qilishi bilan `c.destroy()` qiladi, klient `allowHalfOpen: true` bilan ikki marta 200 ms oraliqda yozadi:

```bash
ip netns exec l63s node l063-srv.mjs &      # net.createServer((c) => c.destroy()).listen(9400)
ip netns exec l63c tcpdump -i v63c -nn -l "tcp port 9400" &
ip netns exec l63c node l063-epipe.mjs
```

```text
klient: server FIN yubordi (end)
1-write callback: xatosiz
2-write callback: EPIPE
error hodisasi: EPIPE | write EPIPE | syscall: write
IP 10.63.0.2.51146 > 10.63.1.2.9400: Flags [S], seq 2325036685, length 0
IP 10.63.1.2.9400 > 10.63.0.2.51146: Flags [S.], seq 4254090583, ack 2325036686, length 0
IP 10.63.0.2.51146 > 10.63.1.2.9400: Flags [.], ack 1, length 0
IP 10.63.1.2.9400 > 10.63.0.2.51146: Flags [F.], seq 1, ack 1, length 0
IP 10.63.0.2.51146 > 10.63.1.2.9400: Flags [.], ack 2, length 0
IP 10.63.0.2.51146 > 10.63.1.2.9400: Flags [P.], seq 1:16, ack 2, length 15
IP 10.63.1.2.9400 > 10.63.0.2.51146: Flags [R], seq 4254090585, length 0
```

Voqealar tartibi: server `FIN` yubordi (u ulanishni yopdi), klient `P.` bilan 15 bayt yozdi, server RST bilan javob berdi. Birinchi write callback xatosiz tugadi, chunki ma'lumot paket sifatida ketdi. Ikkinchi yozuvda soket allaqachon o'lik: paket umuman yuborilmadi (tcpdump'da ikkinchi `P.` yo'q) va `EPIPE` darhol chiqdi. Server `c.end()` bilan yopganda esa farq bor edi: u holatda ma'lumot oddiy ACK bilan qabul qilindi va RST bo'lmadi, ya'ni EPIPE sharti to'liq yopish va RST.

Har xatoning kernel hisoblagichlariga ta'siri (`nstat` delta, shu namespace'da bir ulanish urinishidan keyin):

| holat | hisoblagichlar o'zgarishi |
| --- | --- |
| ECONNREFUSED | `TcpAttemptFails` +1 |
| EHOSTUNREACH (ICMP) | `IcmpInDestUnreachs` +1 (`TcpAttemptFails` o'zgarmadi) |
| ETIMEDOUT (SYN drop) | `TcpAttemptFails` +1, `TcpExtTCPTimeouts` +3, `TcpExtTCPSynRetrans` +2 |
| EPIPE (RST olindi) | `TcpEstabResets` +1 |

Bu jadval faqat shu tajribada ko'ringan o'zgarishlarni ko'rsatadi: hisoblagichlarning to'liq ta'rifini bu darsda o'qimadik.

### Modelda: uch xil connect muvaffaqiyatsizligi

Endi bir xil topologiyada (klient, router, server) uch holat ketma-ket: port yopiq, router marshrutni topolmaydi, SYN jim tashlanadi (`link.up = false`). Birinchi ikkitasida `trace: true` tcpdump'ga o'xshash qatorlarni chop etadi. Modelning ETIMEDOUT muddati real Linux'dikidan farq qiladi: model qayta yuborish oralig'ini 60 soniyada to'xtatadi.

```net run
// Uch xil connect() muvaffaqiyatsizligi: klient nima yuboradi, nima oladi va xato qachon chiqadi (modelda).
function topo(trace: boolean) {
  const sim = new net.Sim({ seed: 1, trace });
  const a = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const r = sim.router("r1");
  const b = sim.host("server", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const l1 = sim.connect(a, r, { delay: 2 }, { b: "10.0.0.1/24" });
  const l2 = sim.connect(r, b, { delay: 2 }, { a: "10.0.1.1/24" });
  return { sim, a, l1, l2 };
}
const rows: object[] = [];
function attempt(name: string, sim: any, c: any, l1: any, until: number) {
  let t = 0;
  c.on("state", (s: string) => { if (s === "CLOSED") t = sim.now; });
  sim.run({ until });
  rows.push({ holat: name, xato: c.error ?? "-", "xato vaqti (ms)": t, "klient yuborgan SYN": l1.link.stats[0].sent });
}

console.log("1) Server tomonda port yopiq:");
{ const { sim, a, l1 } = topo(true); attempt("port yopiq", sim, a.tcp.connect("10.0.1.2", 9999), l1, 200); }

console.log("\n2) Router manzilga yo'l topa olmaydi:");
{ const { sim, a, l1 } = topo(true); attempt("router: yo'l yo'q", sim, a.tcp.connect("10.9.9.9", 80), l1, 200); }

{ // 3) SYN jim tashlanadi (firewall DROP): trace'siz, faqat hisob
  const { sim, a, l1, l2 } = topo(false);
  l2.link.up = false;
  attempt("SYN tashlanadi", sim, a.tcp.connect("10.0.1.2", 80), l1, 200_000);
}
console.log("\nXulosa:");
net.table(rows);
```

```text
1) Server tomonda port yopiq:
    0.000 ms  client:49152 CLOSED -> SYN-SENT
    0.000 ms  client: IP 10.0.0.2.49152 > 10.0.1.2.9999: Flags [S], seq 0, win 65535, options [mss 1460,wscale 0,sackOK], length 0
    4.000 ms  server: IP 10.0.1.2.9999 > 10.0.0.2.49152: Flags [R.], seq 0, ack 1, win 0, length 0
    8.000 ms  client:49152 SYN-SENT -> CLOSED

2) Router manzilga yo'l topa olmaydi:
    0.000 ms  client:49152 CLOSED -> SYN-SENT
    0.000 ms  client: IP 10.0.0.2.49152 > 10.9.9.9.80: Flags [S], seq 0, win 65535, options [mss 1460,wscale 0,sackOK], length 0
    2.000 ms  r1: drop (no route) IP 10.0.0.2.49152 > 10.9.9.9.80: Flags [S], seq 0, win 65535, options [mss 1460,wscale 0,sackOK], length 0
    2.000 ms  r1: IP 10.0.0.1 > 10.0.0.2: ICMP unreachable, ttl 64
    4.000 ms  client:49152 SYN-SENT -> CLOSED

Xulosa:
 holat             | xato         | xato vaqti (ms) | klient yuborgan SYN
-------------------+--------------+-----------------+---------------------
 port yopiq        | ECONNREFUSED | 8               | 1
 router: yo'l yo'q | EHOSTUNREACH | 4               | 1
 SYN tashlanadi    | ETIMEDOUT    | 123000          | 7
```

Modelda real laboratoriya bilan bir xil manzara: yopiq portda bitta SYN va javob RST (8 ms, ya'ni RTT); router yo'l topolmasa ICMP qaytadi (4 ms); jim tashlashda esa SYN 0, 1, 3, 7, 15, 31, 63 soniyalarda qayta yuboriladi (har safar kutish ikki baravar) va xato 123 soniyada chiqadi. Bu model: real Linux'da jadval sozlamalarga bog'liq (yuqorida ip-sysctl hujjatidagi 131 soniya), lekin tuzilma bir xil: javob yo'q, yetti SYN, ETIMEDOUT.

### Modelda: RST'dan keyingi yozuv

Server ilovasi birinchi ma'lumotni olgach ulanishni RST bilan uzadi (`reset()`), klient 50 va 100 ms da yozadi. Modelda yopilgan ulanishga `write` oddiy xato tashlaydi: biz uni Linux'dagi `EPIPE` ga tenglashtiramiz.

```net run
// Server ilovasi birinchi ma'lumotni olgach ulanishni RST bilan uzadi. Klient ikki marta yozadi.
const sim = new net.Sim({ seed: 1 });
const cl = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
const sv = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
const sw = sim.switch("sw");
sim.connect(cl, sw, { delay: 5 });
sim.connect(sv, sw, { delay: 5 });
sv.tcp.listen(80, (s) => {
  s.on("data", () => s.reset()); // ilova yiqildi: birinchi ma'lumotga RST
});
const c = cl.tcp.connect("10.0.0.3", 80);
const events: object[] = [];
c.on("state", (st: string) => events.push({ vaqt: sim.now, hodisa: `klient holati: ${st}`, xato: c.error ?? "-" }));
function tryWrite(label: string) {
  try { c.write(15); events.push({ vaqt: sim.now, hodisa: `${label}: yuborildi`, xato: c.error ?? "-" }); }
  catch (e) { events.push({ vaqt: sim.now, hodisa: `${label}: rad etildi (Linux'da EPIPE)`, xato: c.error ?? "-" }); }
}
sim.after(50, () => tryWrite("1-yozuv"));
sim.after(100, () => tryWrite("2-yozuv"));
sim.run({ until: 200 });
net.table(events);
```

```text
 vaqt | hodisa                               | xato
------+--------------------------------------+------------
 40   | klient holati: ESTABLISHED           | -
 50   | 1-yozuv: yuborildi                   | -
 70   | klient holati: CLOSED                | ECONNRESET
 100  | 2-yozuv: rad etildi (Linux'da EPIPE) | ECONNRESET
```

Birinchi yozuv (50 ms) "yuborildi": kernel ma'lumotni qabul qildi, RST hali yo'lda. 70 ms da RST klientga yetadi, ulanish `CLOSED` va `ECONNRESET` belgilanadi. 100 ms dagi ikkinchi yozuv rad etiladi: xuddi real laboratoriyadagi ikkinchi `write` kabi. Real Linux'da birinchi RST'dan keyingi kutilayotgan o'qish `ECONNRESET` oladi, keyingi yozuvlar `EPIPE`. Modelda ECONNRESET `c.error` da qoladi, rad etilgan yozuv esa istisno tashlaydi.

### Mashq: tcpdump chiqishidan xato nomini topish

Yuqoridagi jadvalni funksiyaga aylantiring: tcpdump qatorlarini o'qib, shu klient uchun `connect` yoki ulanish natijasini qaytaring.

```net run
const dump = `IP 10.63.0.2.33412 > 10.63.1.2.9999: Flags [S], seq 2881814207, length 0
IP 10.63.1.2.9999 > 10.63.0.2.33412: Flags [R.], seq 0, ack 2881814208, length 0`;

function diagnose(client: string, dump: string): string {
  // TODO: "OK", "PENDING", "ECONNREFUSED", "ETIMEDOUT", "EHOSTUNREACH", "ENETUNREACH" yoki "ECONNRESET"
  return "";
}

console.log(diagnose("10.63.0.2", dump));
```

```net test
const syn = (seq: number, c = "10.63.0.2") => `IP ${c}.55024 > 10.63.1.2.9100: Flags [S], seq ${seq}, length 0`;
const refusedDump = `${syn(100)}\nIP 10.63.1.2.9100 > 10.63.0.2.55024: Flags [R.], seq 0, ack 101, length 0`;
const timeoutDump = [syn(886912995), syn(886912995), syn(886912995)].join("\n");
const hostDump = `${syn(7)}\nIP 10.63.0.1 > 10.63.0.2: ICMP host 10.63.1.2 unreachable, length 68`;
const netDump = `${syn(7)}\nIP 10.63.0.1 > 10.63.0.2: ICMP net 10.63.1.2 unreachable, length 68`;
const resetDump = `${syn(5)}
IP 10.63.1.2.9100 > 10.63.0.2.55024: Flags [S.], seq 900, ack 6, length 0
IP 10.63.0.2.55024 > 10.63.1.2.9100: Flags [.], ack 1, length 0
IP 10.63.0.2.55024 > 10.63.1.2.9100: Flags [P.], seq 1:16, ack 1, length 15
IP 10.63.1.2.9100 > 10.63.0.2.55024: Flags [R], seq 901, length 0`;
const okDump = `${syn(5)}
IP 10.63.1.2.9100 > 10.63.0.2.55024: Flags [S.], seq 900, ack 6, length 0
IP 10.63.0.2.55024 > 10.63.1.2.9100: Flags [.], ack 1, length 0`;
check("starter dump: SYN'ga R. javob: ECONNREFUSED", () => diagnose("10.63.0.2", dump) === "ECONNREFUSED");
check("boshqa portda RST+ACK ham ECONNREFUSED", () => diagnose("10.63.0.2", refusedDump) === "ECONNREFUSED");
check("bir xil seq li uch SYN, javobsiz: ETIMEDOUT", () => diagnose("10.63.0.2", timeoutDump) === "ETIMEDOUT");
check("ICMP host unreachable: EHOSTUNREACH", () => diagnose("10.63.0.2", hostDump) === "EHOSTUNREACH");
check("ICMP net unreachable: ENETUNREACH", () => diagnose("10.63.0.2", netDump) === "ENETUNREACH");
check("S. dan keyin server RST: ECONNRESET (ECONNREFUSED emas)", () => diagnose("10.63.0.2", resetDump) === "ECONNRESET");
check("handshake tugagan, RST yo'q: OK", () => diagnose("10.63.0.2", okDump) === "OK");
check("bitta SYN: PENDING", () => diagnose("10.63.0.2", syn(1)) === "PENDING");
check("har xil seq li SYN'lar retransmit emas: PENDING", () => diagnose("10.63.0.2", [syn(1), syn(2)].join("\n")) === "PENDING");
check("klient IP'si bo'yicha ajratish: boshqa klientning SYN'lari hisobga olinmaydi", () => diagnose("10.63.0.9", [syn(1), syn(1)].join("\n")) === "PENDING");
```

## Qachon qo'llamaslik kerak

**Xato nomidan sababni to'g'ridan-to'g'ri o'qimang.** Bir xil `ETIMEDOUT` ostida kamida uch sabab bor: SYN jim tashlanyapti (firewall), qaytish marshruti yo'q yoki backlog to'lgan (57-dars), shuningdek mavjud bo'lmagan xostga ARP javobi kelmayapti (bu kernel'da shunday o'lchandi). Nomlar bilan emas, paket zanjiri bilan ish yuriting: `tcpdump`, `ss`, `ip neigh`.

**`ECONNRESET` har doim "server qulagan" degani emas.** RST'ni ilova, kernel, load balancer, NAT yoki firewall yuborishi mumkin. Jim uzilgan o'lik ulanish (NAT idle timeout, 47-dars) yoki keep-alive poygasi (60-dars) ham aynan shunday ko'rinadi. Kimdan kelganini aniqlash uchun paketdagi manba manzilga qarang, faqat log qatoriga emas.

**Bir tomonda olingan tcpdump faqat shu tomon ko'rgan narsani ko'rsatadi.** Klient tomondagi "javob yo'q" server tomonda "SYN kelgan, SYN-ACK qaytgan, yo'lda yo'qolgan" ma'nosini berishi mumkin. Shubha qolsa ikkala uchda ham yozib oling.

**`tcp_syn_retries` ni butun xost uchun kamaytirmang.** Bu klient namespace'ida jadvalni ko'rsatish uchun yaxshi, lekin production'da u har chiqish ulanishiga ta'sir qiladi. To'g'ri joy: ilova darajasidagi connect timeout (`AbortSignal.timeout`, `socket.setTimeout`) yoki soket uchun `TCP_USER_TIMEOUT`.

**O'rnatilgan ulanishdagi xatoda ma'lumot yetmagan deb o'ylab ketmang.** `ECONNRESET` va `EPIPE` da server so'rovni qabul qilgan va hatto bajargan bo'lishi mumkin. Idempotent bo'lmagan so'rovni (to'lov, buyurtma yaratish) avtomatik qayta yubormang. RFC 9112 9.3.1 shartlarni RFC 9110 9.2.2 ga havola qiladi: idempotent bo'lmagan metodni avtomatik qayta yuborish tavsiya etilmaydi, agar so'rov idempotent ekani yoki asl so'rov qo'llanmagani aniq bo'lmasa (idempotency key shu uchun).

## Production'da

- **Logga nima yoziladi.** `code`, `syscall`, manzil va port, hamda `connect` boshlanishidan o'tgan vaqt (ms). Vaqt asosiy ajratuvchi: nolga yaqin bo'lsa javob keldi (`ECONNREFUSED`, `EHOSTUNREACH`), 1000/3000/7000 ms kabi SYN jadvaliga mos bo'lsa jim tashlash, 3 soniya atrofida bo'lsa ARP holatini ham tekshiring.
- **Ulanish urinishi osilib turganda.** `ss -tan state syn-sent` har bir javobsiz SYN'ni ko'rsatadi. Ro'yxat ko'p va o'sayotgan bo'lsa, muammo yo'lda yoki serverda, ilovada emas.
- **tcpdump filtrlari.** Rad etish va uzilishlar: `tcpdump -nn 'tcp[tcpflags] & tcp-rst != 0'`. Marshrut xabarlari: `tcpdump -nn 'icmp[icmptype] == icmp-unreach'`. Retransmit'ni ko'rish uchun `-ttt` va bir manzilga SYN filtri: `tcpdump -nn -ttt 'tcp[tcpflags] == tcp-syn and dst host 10.63.1.2'`.
- **Hisoblagichlar.** `nstat -az | grep -E 'TcpAttemptFails|TcpEstabResets|TcpExtTCPSynRetrans|TcpExtTCPTimeouts|IcmpInDestUnreachs'`. Qiymatning o'zi emas, o'sish tezligi muhim; metrikaga chiqarib, xato kodi bo'yicha loglar bilan solishtiring.
- **Retry siyosati xato turiga qarab.** `ECONNREFUSED`: deploy paytida qisqa backoff bilan qayta urinish mantiqli (servis hozir ko'tarilmoqda). `ETIMEDOUT` va `EHOSTUNREACH`: qayta urinish yangi backend yoki replika tanlash bilan birga. `ECONNRESET` va `EPIPE`: faqat idempotent so'rov. 62-dars: `EADDRNOTAVAIL` esa umuman boshqa, lokal resurs xatosi.
- **Keep-alive ulanishda.** `EPIPE` va `ECONNRESET` dan oldin ulanish "yopilgan" ekani ko'rinmasligi mumkin: 60-darsdagi agent timeout'ini serverdan qisqa qiling va `req.reusedSocket` ni logga yozing.

## Xulosa

- Xato nomi kernel'ning `errno` kodi, uni hisoblashga paket sabab bo'ladi: SYN'ga `[R.]` bo'lsa `ECONNREFUSED`, javob yo'q va bir xil `seq` li SYN takrori bo'lsa `ETIMEDOUT`, router'ning ICMP host unreachable'i bo'lsa `EHOSTUNREACH`, paketsiz marshrut xatosi `ENETUNREACH`.
- Chiqish vaqti diagnoz: javob bor xatolar RTT ichida (0.0 s) chiqadi, `ETIMEDOUT` esa SYN jadvali bilan sekundlar (default sozlamada 131 soniya) davom etadi.
- `connect` bosqichidagi xatolarda ilova ma'lumoti yetmagan, qayta urinish xavfsiz. O'rnatilgan ulanishdagi `ECONNRESET` va `EPIPE` da yetgan-yetmaganligi noma'lum: qayta yuborish faqat idempotent so'rovlar uchun.
- Birinchi yozuv xato bermasligi mumkin: `write()` ma'lumotni kernel buferiga topshiradi, RST undan keyin keladi va xato ikkinchi yozuvda (`EPIPE`) yoki o'qishda (`ECONNRESET`) chiqadi.
- Xato nomi bir xil bo'lsa ham sabab har xil bo'lishi mumkin: shu mashinada mavjud bo'lmagan xostga ARP javobi yo'qligi `ETIMEDOUT` berdi. Paket zanjiri (tcpdump, `ss`, `ip neigh`, `nstat`) nomdan ishonchliroq.
