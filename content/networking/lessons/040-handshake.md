---
n: 40
slug: handshake
title: "3-way handshake, ISN va SYN cookies"
summary: "TCP ulanishi qanday o'rnatiladi: SYN, SYN-ACK, ACK uch qadami, har tomonning boshlang'ich sequence raqami (ISN) va nega u tasodifiy bo'lishi kerak, SYN va SYN-ACK ichida kelishiladigan options. Haqiqiy ushlangan handshake bayt-bayt o'qiladi, SYN yo'qolganda 1, 2, 4 soniyalik qayta yuborishlar real o'lchanadi, yopiq port RST bilan rad etiladi. SYN flood hujumi va SYN cookies (server holat saqlamasdan SYN-ACK yuboradi), ularning narxi (options yo'qolishi) va Linux'dagi sozlamalari real ushlash bilan ko'rsatiladi. Simulyatorda handshake holatlari, SYN yo'qolishi va to'lgan backlog modellanadi."
duration: 55
sources:
  - id: rfc9293
    note: "3.3.2 (holatlar ro'yxati), 3.4.1 (ISN tanlash), 3.5 (three-way handshake, simultaneous open), 3.5.2-3.5.3 (reset qoidalari)"
  - id: rfc6528
    note: "3 (ISN algoritmi: M + F(manzillar, portlar, maxfiy kalit)) va ilova A (blind spoofing hujumi)"
  - id: rfc4987
    note: "2 (SYN flood), 3.5-3.7 (SYN cache, SYN cookies, aralash usul) va ilovadagi cookie kamchiliklari (window scaling, SACK yo'qolishi)"
quiz:
  - q: "Darsdagi ushlashda mijozning SYN'i `seq 3625256214`, serverning SYN-ACK'i `seq 1864938550`. SYN-ACK'dagi `ack` maydoni nimaga teng va nega?"
    options:
      - "1864938551: server o'z ISN'iga 1 qo'shadi, chunki SYN-ACK ham raqam sarflaydi"
      - "3625256214: server mijozning raqamini o'zgartirmay qaytarib tasdiqlaydi"
      - "3625256215: SYN bitta raqam egallaydi, `ack` esa keyingi kutilgan raqam"
      - "1: handshake paytida paket ichiga nisbiy raqamlar yoziladi, ISN emas"
    answer: 2
    explain: "SYN va FIN flag'lari ma'lumot bo'lmasa ham bittadan sequence raqami sarflaydi, shuning uchun server keyingi kutilayotgan bayt sifatida mijoz ISN + 1 ni tasdiqlaydi. 1864938551 esa uchinchi ACK'dagi `ack` qiymati, ya'ni server ISN + 1. `ack 1` tcpdump'ning nisbiy raqamlash ko'rinishi, paketning o'zida absolyut qiymat turadi."
  - q: "API'ga so'rovlarning ko'pi 3 ms da bajariladi, lekin ba'zilari aynan 1.0 s dan keyin tugaydi, boshqalari 3.0 s dan keyin. Server CPU'si bo'sh. Eng ehtimolli sabab?"
    options:
      - "SYN yoki SYN-ACK yo'qolib, TCP uni RTO bilan qayta yuborgan"
      - "Ma'lumotlar bazasiga ulanish pool'i sekin javob berayotgan"
      - "DNS keshi har 1 soniyada eskirib, so'rov qayta yuborilayotgan"
      - "TCP har nechanchidir ulanishni ataylab 1 soniya ushlab turadi"
    answer: 0
    explain: "Birinchi SYN yo'qolsa, mijoz 1 s kutadi, ikkinchisi ham yo'qolsa keyingi qayta yuborish 1+2 = 3 s da bo'ladi. Shu sabab kechikish gistogrammasida 1 s, 3 s, 7 s chuqurliklari ko'rinadi. Ma'lumotlar bazasi va DNS bu butun sonli soniyalarni bermaydi, TCP esa hech qachon ataylab kutmaydi."
  - q: "Nega ISN har ulanishda 0 dan boshlanmaydi?"
    options:
      - "Sequence maydoni 0 qiymatini saqlay olmaydi, u bo'sh maydon deb hisoblanadi"
      - "0 dan boshlash xavfsizroq bo'lardi, lekin eski router'lar uchun u taqiqlangan"
      - "Router'lar 0 sequence raqamli segmentlarni buzuq deb hisoblab, tashlab yuboradi"
      - "Eski segmentlar aralashmasligi va raqam taxmin qilinmasligi uchun"
    answer: 3
    explain: "ISN soat va maxfiy kalitli hash'dan olinadi (RFC 9293 3.4.1, RFC 6528). Shunda eski ulanishning ushlanib qolgan segmenti yangi ulanish oynasiga tushmaydi, tashqaridan kuzatuvchi esa raqamni oldindan taxmin qila olmaydi (blind spoofing). 0 qiymati maydonda mumkin, router'lar esa TCP sequence raqamiga qarab paket tashlamaydi."
  - q: "Server `net.ipv4.tcp_syncookies=2` da. Mijoz timestamps o'chirilgan. Ushlashda SYN-ACK'da faqat `mss 1460` bor, `wscale` va `sackOK` yo'q. Bu ulanish uchun nima o'zgaradi?"
    options:
      - "Hech narsa: options cookie ichida saqlanib, baribir to'liq kelishiladi"
      - "Cookie'ga faqat MSS sig'adi: window scaling va SACK ikkalasi ham o'chadi"
      - "Ulanish rad etiladi: cookie rejimi timestamps'siz mijozni qabul qilmaydi"
      - "Faqat handshake sekinlashadi, ma'lumot uzatish tezligi o'zgarmaydi"
    answer: 1
    explain: "Cookie rejimida server SYN options'ni saqlamaydi: faqat bir necha bitga MSS kodlanadi, timestamps bo'lsa qolgan options uning maydonida yashirinadi. Timestamps bo'lmasa wscale va sackOK yo'qoladi. Window scaling bo'lmasa oyna 65535 bayt bilan cheklanadi va yuqori RTT'da throughput keskin tushadi."
  - q: "Mijoz bir serverga ulanadi. Birinchi holatda `connect` 2 ms da `ECONNREFUSED` bilan, ikkinchi holatda 2 daqiqadan keyin `ETIMEDOUT` bilan tugadi. Ikkala holat haqida to'g'ri xulosa?"
    options:
      - "Ikkalasi ham server o'chiqligini bildiradi, farq faqat timeout sozlamasida"
      - "Birinchisi tarmoq yo'qolishi, ikkinchisi esa server juda bandligini bildiradi"
      - "Birinchisida RST qaytgan, ikkinchisida SYN'ga hech narsa qaytmagan"
      - "Ikkalasi ham DNS xatosi: nom noto'g'ri yoki eskirgan IP'ga o'girilgan"
    answer: 2
    explain: "Yopiq portga kelgan SYN'ga yadro RST yuboradi, mijoz darhol `ECONNREFUSED` oladi. Firewall `DROP` qilsa yoki yo'l uzilgan bo'lsa javob umuman kelmaydi va mijoz SYN'ni qayta yuborib, oxiri `ETIMEDOUT` oladi. Shuning uchun xato nomi qayerdan qidirishni ko'rsatadi."
  - q: "Mikroservis har chaqiruvda yangi TCP ulanish ochib, 1 ta kichik so'rov yuboradi va yopadi. Servislar orasida RTT 40 ms. Handshake'ning faqat o'zi har chaqiruvga qancha qo'shadi va nima qilish kerak?"
    options:
      - "Taxminan 40 ms (1 RTT); ulanishlarni keep-alive bilan qayta ishlatish kerak"
      - "Taxminan 20 ms (yarim RTT); ulanishni server o'zi ochadigan qilish kerak"
      - "Taxminan 120 ms (3 RTT); pool yordam bermaydi, RTT'ni kamaytirish kerak"
      - "Deyarli 0 ms; handshake lokal yadroda tugaydi, hech narsa qilmasa bo'ladi"
    answer: 0
    explain: "Mijoz SYN yuboradi, SYN-ACK 1 RTT dan keyin keladi va mijoz ACK bilan birga ma'lumotni yuboradi, ya'ni ilova ma'lumot yuborishdan oldin 1 RTT kutadi (TLS bo'lsa yana ko'proq). Uchinchi paket kutish qo'shmaydi. Ulanishni qayta ishlatish bu xarajatni butunlay olib tashlaydi (60, 75-darslar)."
task:
  title: "Handshake'ni tekshiruvchi"
  prompt: |
    `checkHandshake(syn, synack, ack)` funksiyasini yozing. Argumentlar - ushlangan uch paketning TCP segment baytlari (IP header'siz). Funksiya handshake qoidalariga mos kelishini tekshiradi va `Result` qaytaradi.

    Tekshiruvlar shu tartibda bajariladi, birinchi topilgan xato `problem` ga yoziladi:

    1. `flags`: birinchi paketda faqat SYN, ikkinchisida SYN va ACK, uchinchisida faqat ACK bo'lishi kerak.
    2. `ports`: SYN-ACK portlari SYN'ning teskarisi, uchinchi paket portlari SYN bilan bir xil.
    3. `synack-ack`: SYN-ACK'dagi `ack` mijoz ISN + 1 ga teng.
    4. `ack-seq`: uchinchi paketdagi `seq` mijoz ISN + 1 ga teng.
    5. `ack-ack`: uchinchi paketdagi `ack` server ISN + 1 ga teng.

    Hammasi to'g'ri bo'lsa `ok: true`, `isnClient`, `isnServer` va `mss` (ikkala SYN'dagi MSS option'larining kichigi, ikkalasida ham yo'q bo'lsa `undefined`) qaytadi. Sequence raqamlari 32 bitli: ISN 4294967295 bo'lsa keyingi raqam 0 bo'ladi, `>>> 0` ishlating.
  lang: ts
  starter: |
    // Faqat TCP segment baytlari (IP header'siz).
    type Result = { ok: boolean; problem?: string; isnClient?: number; isnServer?: number; mss?: number };

    function checkHandshake(syn: Uint8Array, synack: Uint8Array, ack: Uint8Array): Result {
      const a = net.tcp.decode(syn), b = net.tcp.decode(synack), c = net.tcp.decode(ack);
      // TODO: tartib bo'yicha tekshiring: flags, ports, synack-ack, ack-seq, ack-ack.
      // Raqamlar 32 bitdan oshsa nolga qaytadi (>>> 0).
      if (a.flagString !== "S" || b.flagString !== "AS" || c.flagString !== "A") return { ok: false, problem: "flags" };
      return { ok: true, isnClient: a.seq, isnServer: b.seq };
    }

    const syn = net.tcp.encode({ srcPort: 50000, dstPort: 8080, seq: 1000, flags: "S", options: { mss: 1460 } });
    const synack = net.tcp.encode({ srcPort: 8080, dstPort: 50000, seq: 9000, ack: 1001, flags: "SA", options: { mss: 1400 } });
    const ack = net.tcp.encode({ srcPort: 50000, dstPort: 8080, seq: 1001, ack: 9001, flags: "A" });
    console.log(checkHandshake(syn, synack, ack));
  solution: |
    // Faqat TCP segment baytlari (IP header'siz).
    type Result = { ok: boolean; problem?: string; isnClient?: number; isnServer?: number; mss?: number };

    function checkHandshake(syn: Uint8Array, synack: Uint8Array, ack: Uint8Array): Result {
      const a = net.tcp.decode(syn), b = net.tcp.decode(synack), c = net.tcp.decode(ack);
      if (a.flagString !== "S" || b.flagString !== "AS" || c.flagString !== "A") return { ok: false, problem: "flags" };
      const portsOk = b.srcPort === a.dstPort && b.dstPort === a.srcPort && c.srcPort === a.srcPort && c.dstPort === a.dstPort;
      if (!portsOk) return { ok: false, problem: "ports" };
      const next = (a.seq + 1) >>> 0; // SYN bitta sequence raqamini egallaydi
      if (b.ack !== next) return { ok: false, problem: "synack-ack" };
      if (c.seq !== next) return { ok: false, problem: "ack-seq" };
      if (c.ack !== ((b.seq + 1) >>> 0)) return { ok: false, problem: "ack-ack" };
      const mss = [a.options.mss, b.options.mss].filter((x): x is number => x !== undefined);
      return { ok: true, isnClient: a.seq, isnServer: b.seq, mss: mss.length ? Math.min(...mss) : undefined };
    }

    const syn = net.tcp.encode({ srcPort: 50000, dstPort: 8080, seq: 1000, flags: "S", options: { mss: 1460 } });
    const synack = net.tcp.encode({ srcPort: 8080, dstPort: 50000, seq: 9000, ack: 1001, flags: "SA", options: { mss: 1400 } });
    const ack = net.tcp.encode({ srcPort: 50000, dstPort: 8080, seq: 1001, ack: 9001, flags: "A" });
    console.log(checkHandshake(syn, synack, ack));
  solutionNotes: |
    - SYN ma'lumot bo'lmasa ham bitta sequence raqamini egallaydi, shuning uchun ikkala tomon ham keyingi raqamni `ISN + 1` deb kutadi. Uchinchi paketning `seq` qiymati ham, SYN-ACK'ning `ack` qiymati ham shu `ISN + 1`.
    - Tekshiruv tartibi muhim: flags xato bo'lsa, qolgan maydonlarning ma'nosi yo'q. Testlar birinchi topilgan xatoni kutadi.
    - 32 bitli qo'shuv: JavaScript'da `4294967295 + 1` 4294967296 beradi, sequence maydoni esa 0 bo'lishi kerak. `>>> 0` natijani 32 bitga keltiradi.
    - Effektiv MSS ikki tomon e'lon qilganning kichigi: har tomon qarshi tomonning e'lon qilganidan katta segment yubormaydi. Option yo'q bo'lsa qiymat berilmaydi.
  checklist:
    - "Flag'lar aniq tengligi tekshiriladi (`AS` bilan `A` ni adashtirmang)"
    - "ACK raqami `ISN + 1` bilan solishtiriladi, SYN bitta raqam sarflaydi"
    - "ISN 4294967295 bo'lganda `+ 1` nolga o'raladi (`>>> 0`)"
    - "Xatolar tavsiflangan tartibda tekshiriladi va aniq `problem` qiymati qaytadi"
    - "`mss` ikkala SYN option'larining kichigi"
---

## Muammo

Mikroservisingiz boshqa servisga HTTP chaqiruv qiladi. Aksariyat so'rovlar 3 ms da tugaydi, lekin latency gistogrammasida g'alati "pog'ona"lar bor: ba'zi so'rovlar aynan 1 soniya, ba'zilari 3 soniya, yana ba'zilari 7 soniya oladi. Server CPU'si bo'sh, kod esa bir xil. Boshqa kuni deploy paytida mijozlar `connect ETIMEDOUT` ola boshlaydi, serverning o'zi esa tirik va boshqa mashinadan `curl` ishlaydi. Uchinchi holat: hujum paytida server CPU'si 5% da, lekin yangi mijozlar ulana olmaydi.

Uchala holat ham ulanish o'rnatilish bosqichida, ilova birorta bayt yuborguncha sodir bo'ladi. Pog'onalarning butun soniyalar bo'lishi tasodif emas: TCP handshake'dagi paket yo'qolsa, qayta yuborish taymerlari ishga tushadi. Bu darsda handshake'ning har bir paketini, uning ichidagi raqamlarni va unga qarshi hujumni (SYN flood) hamda uning himoyasini (SYN cookies) ko'ramiz.

## Asosiy g'oya

### Nega uch qadam

TCP ishonchli oqim beradi: har bayt raqamlanadi, qabul qiluvchi nimani olganini `ACK` bilan tasdiqlaydi. Buning uchun ikkala tomon bir-birining boshlang'ich raqamini bilishi kerak. Har yo'nalishning o'z sequence raqami bor: mijozdan serverga yo'nalish bir raqamdan, serverdan mijozga ikkinchisidan boshlanadi. Boshlang'ich raqam **ISN** (initial sequence number) deyiladi. Handshake shu ikki ISN'ni kelishib, ikkala tomon ham "men yubordim va u oldi" ekanini bilgandan keyingina ma'lumot almashishni boshlaydi.

Uch qadam shunday:

```mermaid
sequenceDiagram
    participant C as "mijoz"
    participant S as "server"
    Note over S: LISTEN
    C->>S: "SYN, seq = x"
    Note over C: SYN-SENT
    S->>C: "SYN-ACK, seq = y, ack = x + 1"
    Note over S: SYN-RECEIVED
    C->>S: "ACK, seq = x + 1, ack = y + 1"
    Note over C: ESTABLISHED
    Note over S: ESTABLISHED
```

1. Mijoz `SYN` yuboradi: "mening yo'nalishim `x` dan boshlanadi". Mijoz `SYN-SENT` holatiga o'tadi.
2. Server `SYN` va `ACK` flag'larini birga yuboradi: o'z ISN'ini (`y`) e'lon qiladi va mijozning `x` ni qabul qilganini tasdiqlaydi (`ack = x + 1`). Server `SYN-RECEIVED` holatida.
3. Mijoz `ACK` yuboradi (`ack = y + 1`). Endi ikkala tomon `ESTABLISHED`.

`SYN` ma'lumot tashimasa ham bitta sequence raqamini sarflaydi, shuning uchun tasdiq `x + 1`. Xuddi shunday `FIN` ham bitta raqam oladi (41-dars). Server SYN va ACK'ni alohida paketlarga ajratmaydi: ikkinchi qadam bitta paket, shuning uchun jami uchta paket va 1 RTT (round-trip time, paket borib qaytish vaqti) ketadi. Mijoz uchinchi paketga darhol birinchi ma'lumotni qo'shib yuborishi mumkin, shu sababli ilova nuqtai nazaridan handshake narxi aynan bir RTT.

Nega ikki qadam yetmaydi? Mijoz SYN yuborib, javobsiz kutgan paytda serverga ushlanib qolgan eski SYN nusxasi yetib kelishi mumkin. Server uni yangi so'rov deb o'ylab ulanish ochmasligi uchun mijoz uchinchi qadamda "ha, bu men so'ragan ulanish" deb tasdiqlaydi (RFC 9293, 3.5). Mijoz o'zi so'ramagan SYN-ACK'ga RST yuboradi va server yarim ochiq ulanishni bekor qiladi (RFC 9293, 3.5, "Recovery from Old Duplicate SYN" diagrammasi).

### Options kelishuvi

SYN va SYN-ACK faqat raqam emas, **options** ham tashiydi: `MSS` (qabul qila oladigan eng katta segment), `wscale` (oyna masshtabi), `sackOK` (selective ACK), `TS` (timestamps). Option faqat har ikki tomon ham SYN'da e'lon qilsa yoqiladi. Bularni 45-darsda batafsil ko'ramiz; bu yerda muhimi shundaki: options faqat handshake'da kelishiladi, ulanish o'rtasida qo'shib bo'lmaydi. Shuning uchun handshake'ni buzadigan vosita (firewall, SYN cookies) options'ni yo'qotsa, ulanish butun umri davomida sekin bo'lib qoladi.

### Yopiq port va holatlar

Mijoz SYN yuborgan portda hech kim tinglamasa, yadro `RST` bilan javob beradi (RFC 9293, 3.5.2). Mijoz darhol `ECONNREFUSED` oladi. Agar SYN'ga umuman javob kelmasa (firewall tashladi, yo'l yo'q), mijoz SYN'ni qayta yuboradi va oxirida `ETIMEDOUT` oladi. Bu ikki xato Node.js'da boshqa-boshqa muammoni bildiradi: birinchisida host yetib borildi, ikkinchisida paket yo'lda yo'qoldi.

## Chuqurroq: ISN, qayta yuborish va SYN flood

### ISN nega tasodifiy

Soddaligi uchun ISN har safar 0 bo'lishi mumkin edi, lekin bu ikki muammo tug'diradi. Birinchisi, bir 4-tuple (mijoz IP, mijoz port, server IP, server port) bilan ulanish tez-tez ochilib yopilsa, oldingi ulanishdan tarmoqda ushlanib qolgan segment yangi ulanishning oynasiga tushib, ma'lumotni buzishi mumkin. RFC 9293 (3.4.1) ISN'ni 32 bitli "soat"dan oladi: u har 4 mikrosekund atrofida bittaga oshadi va 4.55 soat atrofida aylanib chiqadi. Ikkinchisi xavfsizlik: tashqaridagi kuzatuvchi (off-path attacker) ISN'ni topa olsa, javobni ko'rmasdan ham mijoz nomidan soxta paket qo'shishi mumkin (RFC 6528, ilova A, "blind spoofing").

RFC 6528 formulasi: `ISN = M + F(localip, localport, remoteip, remoteport, secretkey)`. Bu yerda `M` - 4 mikrosekundlik taymer, `F` - 4-tuple va maxfiy kalitdan olingan psevdotasodifiy funksiya (hash). Natija: har 4-tuple uchun ISN vaqt bo'yicha monoton o'sadi, lekin turli 4-tuple'larda bir-biriga o'xshamaydi. Pastdagi real ushlashda ikki ketma-ket ulanish ISN'lari tamoman boshqa-boshqa chiqadi.

ISN maxfiy ma'lumot emas va autentifikatsiya vositasi ham emas: u ulanishni noto'g'ri paketlardan himoya qiladi, lekin bosqinchi trafikni ko'ra olsa (bir tarmoqda yoki yo'lda), uni bilib oladi. Shifrlash va autentifikatsiya uchun TLS kerak (84-90-darslar).

### Yo'qolgan SYN: qayta yuborish jadvali

Handshake paketlari ham IP orqali, best-effort yuradi. Mijoz SYN yuborib, javob olmasa, taymer tugaganda uni qayta yuboradi. Boshlang'ich taymer 1 soniya (RFC 6298 tavsiyasi; Linux'ning `ip-sysctl` hujjati ham "initial RTO of 1 second" deydi). Keyin interval ko'payadi. Linux'da `tcp_syn_retries` (default 6) qayta yuborishlar sonini cheklaydi, `tcp_syn_linear_timeouts` (default 4) esa dastlabki qayta yuborishlar chiziqli bo'lishini bildiradi; hujjat bu holda SYN RTO'lar `1, 1, 1, 1, 1, 2, 4, ...` bo'lishini yozadi va faol ulanishning yakuniy timeout'i 131 soniya ekanini aytadi. Biz buni quyida o'lchaymiz. Mijoz tomonidan ko'rinishi: Node.js'da `connect` shuncha vaqt "osilib" turadi va undan keyingina `ETIMEDOUT` beradi. Shuning uchun ilovada alohida `connect timeout` (masalan 2-3 soniya) qo'yish va `fetch` kabi chaqiruvlarga `AbortSignal.timeout` berish kerak: default'ga tayansangiz, ikki daqiqa kutasiz.

SYN-SENT'dagi mijoz singari, server ham SYN-RECEIVED holatida SYN-ACK'ni qayta yuboradi (Linux'da `tcp_synack_retries`, default 5; hujjatga ko'ra yakuniy timeout 63 soniya). Bu muddat davomida yarim ochiq ulanish (half-open) serverda xotira egallaydi. Shu yerda hujum paydo bo'ladi.

### SYN flood

Server har kelgan SYN uchun holat saqlaydi: qaysi mijozga qanday ISN va options bilan SYN-ACK yuborilgan. Hujumchi ko'p SYN yuboradi, manba manzillarini soxtalashtiradi (yoki javob bermaydi) va uchinchi ACK hech qachon kelmaydi. **SYN flood** shunday ishlaydi: yarim ochiq ulanishlar navbati (Linux'da tcp_max_syn_backlog bilan cheklangan, hujjatga ko'ra har bir SYN_RECV yozuvi 304 bayt atrofida xotira oladi) to'ladi va haqiqiy mijozlarning SYN'lari tashlanadi. Hujum tarmoq kengligini emas, server resursini nishonga oladi, shuning uchun hujumchiga katta trafik kerak emas (RFC 4987, 2-bo'lim).

RFC 4987 himoyalarni sanaydi: manba manzillarini filtrlash (3.1), backlog'ni oshirish (3.2), SYN-RECEIVED taymerini qisqartirish (3.3), eng eski yozuvni qayta ishlatish (3.4), SYN cache (3.5), SYN cookies (3.6) va ularning aralashmasi (3.7). Eng chuqur g'oya - **SYN cookies**.

### SYN cookies

Savol: agar SYN-ACK'ni yuborganda hech narsa saqlamasak-chi? Serverga uchinchi ACK kelganda u o'sha ulanishning ma'lumotini ACK'ning o'zidan tiklay olsa, saqlash kerak bo'lmaydi. Server buning uchun SYN-ACK'ning `seq` maydoniga (ya'ni o'z ISN'iga) holatni kodlaydi: 4-tuple, vaqt va maxfiy kalitdan hash, hamda mijoz SYN'ida e'lon qilingan MSS'ning kichik indeksi. Mijoz bunday ISN'ga `ack = ISN + 1` bilan javob beradi, server esa `ack - 1` dan cookie'ni tekshiradi va yo'qdan ulanishni tiklaydi. Soxta manzildan SYN yuborgan hujumchi SYN-ACK'ni ko'rmaydi va to'g'ri ACK yubora olmaydi.

Narxi bor (RFC 4987): cookie'ga bir necha bit sig'adi, shuning uchun SYN'dagi boshqa options'ni saqlab bo'lmaydi. Eng og'iri window scaling: u yo'qolsa, oyna 65535 bayt bilan cheklanadi va katta RTT'li yo'llarda throughput keskin pasayadi. SACK ham xuddi shunday. Yana, agar uchinchi ACK yo'qolsa, server ulanishni bilmaydi, lekin mijoz uni o'rnatilgan deb hisoblaydi; serverdan birinchi gapiradigan protokollar (SMTP salomi kabi) bunda qotadi. Linux timestamps maydonidan foydalanib, mijoz timestamps yuborgan bo'lsa wscale va SACK'ni cookie'ga qayta qo'shadi; quyidagi ushlash buni ko'rsatadi.

Linux'da `net.ipv4.tcp_syncookies`: 1 (default) SYN navbati to'lganda cookie yuboradi, 2 doim yuboradi (hujjat bu qiymatni sinov uchun deydi), 0 o'chiq. Hujjat cookie'larni TCP buzilishi deb ataydi va haqiqiy yuklamani ular bilan o'tkazishni tavsiya etmaydi.

## Misol: real handshake va simulyator

### Haqiqiy ushlangan uchta paket

Ikki network namespace orasidagi veth'da (`l40c` va `l40s`) Python serveriga ulanib, `tcpdump` bilan handshake'ni ushladik (interfeysda checksum offload o'chirilgan, shuning uchun checksum to'g'ri ko'rinadi):

```bash
ip netns exec l40c tcpdump -i v40c -nn -XX -c 3 'tcp port 8040'
```

```text
IP 192.0.2.10.46874 > 192.0.2.20.8040: Flags [S], seq 3625256214, win 64240, options [mss 1460,sackOK,TS val 3877078146 ecr 0,nop,wscale 10], length 0
IP 192.0.2.20.8040 > 192.0.2.10.46874: Flags [S.], seq 1864938550, ack 3625256215, win 65160, options [mss 1460,sackOK,TS val 2124590475 ecr 3877078146,nop,wscale 10], length 0
IP 192.0.2.10.46874 > 192.0.2.20.8040: Flags [.], ack 1, win 63, options [nop,nop,TS val 3877078146 ecr 2124590475], length 0
```

(Vaqt ustuni va hex qismi bu yerda tushirilgan.) E'tibor bering: SYN'da `seq 3625256214`, SYN-ACK'da `ack 3625256215`, ya'ni aynan `x + 1`. Uchinchi paketda esa tcpdump `ack 1` yozgan: tcpdump birinchi ikki paketdan keyin raqamlarni nisbiy (ISN'ga nisbatan) ko'rsatadi, paketning o'zida `ack 1864938551` turadi. Shu uchta paketning hex'ini laboratoriyaga olib, har maydonni tekshiramiz:

```net run
const frames = {
  SYN: net.hex(`
    0x0000:  2e7b 59a1 f4bf e2ea 2546 00ba 0800 4500
    0x0010:  003c 201c 4000 4006 9681 c000 020a c000
    0x0020:  0214 b71a 1f68 d815 0516 0000 0000 a002
    0x0030:  faf0 a9a4 0000 0204 05b4 0402 080a e717
    0x0040:  8482 0000 0000 0103 030a`),
  SYNACK: net.hex(`
    0x0000:  e2ea 2546 00ba 2e7b 59a1 f4bf 0800 4500
    0x0010:  003c 0000 4000 4006 b69d c000 0214 c000
    0x0020:  020a 1f68 b71a 6f28 b436 d815 0517 a012
    0x0030:  fe88 566e 0000 0204 05b4 0402 080a 7ea2
    0x0040:  ad8b e717 8482 0103 030a`),
  ACK: net.hex(`
    0x0000:  2e7b 59a1 f4bf e2ea 2546 00ba 0800 4500
    0x0010:  0034 201d 4000 4006 9688 c000 020a c000
    0x0020:  0214 b71a 1f68 d815 0517 6f28 b437 8010
    0x0030:  003f 8387 0000 0101 080a e717 8482 7ea2
    0x0040:  ad8b`),
};
const seg = (f: Uint8Array) => {
  const ip = net.ipv4.decode(net.ethernet.decode(f).payload);
  return net.tcp.decode(ip.payload, ip);
};
const [syn, synack, ack] = [frames.SYN, frames.SYNACK, frames.ACK].map(seg);
net.table([syn, synack, ack].map((s, i) => ({
  paket: ["SYN", "SYN-ACK", "ACK"][i], flags: s.flagString, seq: s.seq, ack: s.ack, window: s.window,
  mss: s.options.mss ?? "-", wscale: s.options.wscale ?? "-", sackOk: s.options.sackOk ? "ha" : "-", checksum: s.checksumOk ? "to'g'ri" : "xato",
})));
console.log("SYN-ACK.ack == SYN.seq + 1:", synack.ack === syn.seq + 1);
console.log("ACK.ack == SYN-ACK.seq + 1:", ack.ack === synack.seq + 1);
console.log("ACK.seq == SYN.seq + 1:", ack.seq === syn.seq + 1);
```

```text
 paket   | flags | seq        | ack        | window | mss  | wscale | sackOk | checksum
---------+-------+------------+------------+--------+------+--------+--------+----------
 SYN     | S     | 3625256214 | 0          | 64240  | 1460 | 10     | ha     | to'g'ri
 SYN-ACK | AS    | 1864938550 | 3625256215 | 65160  | 1460 | 10     | ha     | to'g'ri
 ACK     | A     | 3625256215 | 1864938551 | 63     | -    | -      | -      | to'g'ri
SYN-ACK.ack == SYN.seq + 1: true
ACK.ack == SYN-ACK.seq + 1: true
ACK.seq == SYN.seq + 1: true
```

Jadvalda flag'lar `S`, `AS` (SYN va ACK) va `A`. Uchala tenglik `true`: har tomon ikkinchisining raqamidan bittaga katta qiymatni tasdiqladi. Options faqat SYN va SYN-ACK'da: ikkala tomon `mss 1460`, `wscale 10` va `sackOk` e'lon qildi, shuning uchun bu ulanishda oyna masshtabi va SACK yoqiladi. Uchinchi paketda options yo'q (faqat timestamps) va `window` 63: haqiqiy oyna 63 * 2^10 = 64512 bayt, chunki masshtab SYN'dan keyingi paketlarga qo'llanadi (oyna masshtabi 45-darsda).

Ikkinchi ulanishda (ushlangan boshqa run) mijoz SYN'ining `seq` qiymati `3313964802` edi, keyingisiniki `3319396463`: ikki ketma-ket ulanishning ISN'lari bir-biriga yaqin emas.

### Simulyatorda handshake holatlari

Endi simulyatorda xuddi shu uch qadamni holatlari bilan ko'ramiz. `trace: true` har paket va har holat o'tishini loglaydi, `c.on("state", ...)` ilova tomonidan kuzatish uchun. ISN'larni `isn` opsiyasi bilan beramiz (mijoz 1000, server 7000):

```net run
const sim = new net.Sim({ seed: 1, trace: true });
const a = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
const b = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
sim.connect(a, b, { delay: 5 });
b.tcp.listen(8080, () => {}, { isn: 7000 } as any);
const c = a.tcp.connect("10.0.0.3", 8080, { isn: 1000 });
c.on("state", (s) => console.log(`  [mijoz ilovasi] ${s}`));
sim.run({ until: 100 });
```

```text
    0.000 ms  client:49152 CLOSED -> SYN-SENT
    0.000 ms  client: IP 10.0.0.2.49152 > 10.0.0.3.8080: Flags [S], seq 1000, win 65535, options [mss 1460,wscale 0,sackOK], length 0
    5.000 ms  server:8080 CLOSED -> SYN-RECEIVED
    5.000 ms  server: IP 10.0.0.3.8080 > 10.0.0.2.49152: Flags [S.], seq 7000, ack 1001, win 65535, options [mss 1460,wscale 0,sackOK], length 0
   10.000 ms  client:49152 SYN-SENT -> ESTABLISHED
  [mijoz ilovasi] ESTABLISHED
   10.000 ms  client: IP 10.0.0.2.49152 > 10.0.0.3.8080: Flags [.], seq 1001, ack 7001, win 65535, length 0
   15.000 ms  server:8080 SYN-RECEIVED -> ESTABLISHED
```

Vaqt o'qiladi: 0 ms da mijoz `SYN-SENT`ga o'tib SYN yuboradi, 5 ms da server `SYN-RECEIVED` holatida SYN-ACK yuboradi (`seq 7000, ack 1001`), 10 ms da (1 RTT) mijoz `ESTABLISHED` bo'lib, ACK yuboradi, 15 ms da server ham `ESTABLISHED`. Ilova nuqtai nazaridan ulanish 10 ms (1 RTT) da tayyor, server esa yana yarim RTT keyin biladi. Modelda har ulanish `CLOSED` dan boshlanadi (LISTEN alohida tinglovchi sifatida saqlanadi), shuning uchun logda `CLOSED -> SYN-RECEIVED` ko'rinadi, RFC diagrammasidagi `LISTEN -> SYN-RECEIVED` emas.

### Yo'qolgan SYN: soniyalik pog'onalar

Birinchi `n` ta SYN'ni link yo'qotadigan qilib (`drop`), `ESTABLISHED` qachon bo'lishini o'lchaymiz. Oxirgi qator yopiq portga ulanishni ko'rsatadi:

```net run
function connectTime(lostSyns: number | "closed") {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const b = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
  sim.connect(a, b, { delay: 5, drop: (_p, n, dir) => typeof lostSyns === "number" && dir === 0 && n <= lostSyns });
  if (lostSyns !== "closed") b.tcp.listen(8080);
  const c = a.tcp.connect("10.0.0.3", 8080);
  let at = -1;
  c.on("state", (s) => { if (at < 0 && (s === "ESTABLISHED" || s === "CLOSED")) at = sim.now; });
  sim.run({ until: 20000 });
  return { holat: lostSyns === "closed" ? "port yopiq" : `${lostSyns} ta SYN yo'qoldi`, ulanish_ms: at, natija: c.state, xato: c.error ?? "-" };
}
net.table([connectTime(0), connectTime(1), connectTime(2), connectTime(3), connectTime("closed")]);
```

```text
 holat             | ulanish_ms | natija      | xato
-------------------+------------+-------------+--------------
 0 ta SYN yo'qoldi | 10         | ESTABLISHED | -
 1 ta SYN yo'qoldi | 1010       | ESTABLISHED | -
 2 ta SYN yo'qoldi | 3010       | ESTABLISHED | -
 3 ta SYN yo'qoldi | 7010       | ESTABLISHED | -
 port yopiq        | 10         | CLOSED      | ECONNREFUSED
```

Pog'onalar oddiy yig'indi: 0 ta yo'qolsa 10 ms (1 RTT), 1 ta yo'qolsa 1000 + 10, 2 ta yo'qolsa 1000 + 2000 + 10 = 3010 ms, 3 ta yo'qolsa 7010 ms. Modelda taymer har safar ikki barobar ortadi; real Linux'da jadval yuqorida aytilganidek dastlab chiziqli, lekin boshlang'ich 1 soniya va yig'indi yondashuvi bir xil. Muammo bo'limidagi 1, 3, 7 soniyalik pog'onalar aynan shu. Yopiq portda esa RST darhol keladi: `ECONNREFUSED` 10 ms da. Qatordagi `natija` ustuni ulanish `ESTABLISHED` bo'lgan yoki `CLOSED` bilan tugagani, `xato` ustuni sababi.

### Real Linux'da SYN qayta yuborishlari

Xuddi shuni real mashinada ko'ramiz: serverning input zanjirida `nft` bilan SYN'larni tashlab, mijoz SYN'ining vaqtlarini o'lchaymiz:

```bash
ip netns exec l40s nft add rule inet t40 in tcp dport 8040 drop
ip netns exec l40c tcpdump -i v40c -nn -tt 'tcp port 8040'
# vaqtlar: birinchi paketdan boshlab, soniya
```

```text
SYN yuborilgan vaqtlar (s): 0.00 1.04 2.06 3.08 4.10 5.13 7.14 11.18 19.37 35.50 69.29
```

Interval 1 soniyadan boshlanib, besh marta bir xil (1.0, 1.0, 1.0, 1.0, 1.0), keyin 2, 4, 8, 16 va 32 soniyaga ko'payadi, ya'ni `ip-sysctl` hujjatidagi `1, 1, 1, 1, 1, 2, 4, ...` ketma-ketligi aynan shu. Ushlashni 69-soniyadan keyin to'xtatdik: hujjatga ko'ra keyingi qayta yuborishdan keyin yakuniy timeout 131 soniyada, ya'ni `connect` shuncha vaqt osilib turishi mumkin (bu yadroda `tcp_syn_retries = 6`, `tcp_syn_linear_timeouts = 4`; biz oxirigacha kutmadik). Real chiqishdagi raqamlar bu muhitning o'lchovi: Linux versiyasi va sozlamaga qarab boshqa bo'lishi mumkin.

### Yarim ochiq navbat to'lganda

Modelda SYN flood'ning mohiyatini ko'ramiz. Server `backlog: 3` bilan tinglaydi. To'rtta "hujumchi" SYN yuboradi, lekin ularning uchinchi ACK'lari link'da yo'qoladi (manzil soxta bo'lgan holat). Keyin haqiqiy mijoz ulanmoqchi bo'ladi:

```net run
const sim = new net.Sim({ seed: 1 });
const srv = sim.host("server", { ip: "10.0.9.2/24", gateway: "10.0.9.1" });
const r = sim.router("r1");
sim.connect(r, srv, { delay: 1 }, { a: "10.0.9.1/24" });
const l = srv.tcp.listen(8080, () => {}, { backlog: 3 });
for (let i = 1; i <= 4; i++) {
  const h = sim.host("bad" + i, { ip: `10.0.${i}.2/24`, gateway: `10.0.${i}.1` });
  sim.connect(h, r, { delay: 1, drop: (p: any) => p.proto === "tcp" && p.data.flags === "A" }, { b: `10.0.${i}.1/24` });
  h.tcp.connect("10.0.9.2", 8080);
}
const good = sim.host("good", { ip: "10.0.7.2/24", gateway: "10.0.7.1" });
sim.connect(good, r, { delay: 1 }, { b: "10.0.7.1/24" });
let c: any;
sim.at(100, () => { c = good.tcp.connect("10.0.9.2", 8080); });
const show = (t: number) => { const s: any = l.stats(); console.log(`t=${t} ms: yarim ochiq=${s.pending}/${s.backlog}, tashlangan SYN=${s.synDrops}, haqiqiy mijoz: ${c ? c.state : "-"}`); };
for (const t of [50, 150, 1500, 3500]) sim.at(t, () => show(t));
sim.run({ until: 3600 });
```

```text
t=50 ms: yarim ochiq=3/3, tashlangan SYN=1, haqiqiy mijoz: -
t=150 ms: yarim ochiq=3/3, tashlangan SYN=2, haqiqiy mijoz: SYN-SENT
t=1500 ms: yarim ochiq=3/3, tashlangan SYN=4, haqiqiy mijoz: SYN-SENT
t=3500 ms: yarim ochiq=3/3, tashlangan SYN=6, haqiqiy mijoz: SYN-SENT
```

Navbat 3 ta yarim ochiq ulanish bilan to'ldi (to'rtinchi hujumchining SYN'i allaqachon tashlangan), haqiqiy mijozning SYN'i `synDrops` ga qo'shildi va u `SYN-SENT`da qoldi: qayta yuborishlar ham tashlanadi. Server hech qanday xato xabari yubormaydi, mijoz faqat timeout oladi. Cookie bo'lsa, server bu SYN'larga javob berardi va holat saqlamasdi. Modelda SYN cookies yo'q: bu o'quv modeli, shuning uchun cookie'ni keyingi bo'limda real Linux'da ko'ramiz. Eslatma: modelda yarim ochiq yozuvlar hech qachon eskirmaydi; real Linux'da `tcp_synack_retries` dan keyin ular o'chadi.

### Real SYN cookies

Server namespace'ida cookie'ni majburan yoqamiz (`tcp_syncookies=2`, ya'ni doim) va ikki ulanish ushlaymiz: birinchisida mijozda timestamps yoqilgan (default), ikkinchisida o'chirilgan:

```bash
ip netns exec l40s sysctl -w net.ipv4.tcp_syncookies=2
ip netns exec l40c sysctl -w net.ipv4.tcp_timestamps=0     # ikkinchi ulanishdan oldin
ip netns exec l40c tcpdump -i v40c -nn -S 'tcp port 8040'
ip netns exec l40s nstat -az | grep -i -E "syncookie|ReqQFull"
```

```text
IP 192.0.2.10.59008 > 192.0.2.20.8040: Flags [S], seq 2103980156, win 64240, options [mss 1460,sackOK,TS val 1502673377 ecr 0,nop,wscale 10], length 0
IP 192.0.2.20.8040 > 192.0.2.10.59008: Flags [S.], seq 336175309, ack 2103980157, win 65160, options [mss 1460,sackOK,TS val 1081426334 ecr 1502673377,nop,wscale 10], length 0
IP 192.0.2.10.59014 > 192.0.2.20.8040: Flags [S], seq 1420464191, win 64240, options [mss 1460,nop,nop,sackOK,nop,wscale 10], length 0
IP 192.0.2.20.8040 > 192.0.2.10.59014: Flags [S.], seq 2260687028, ack 1420464192, win 64240, options [mss 1460], length 0
TcpExtSyncookiesSent            2                  0.0
TcpExtSyncookiesRecv            2                  0.0
TcpExtSyncookiesFailed          0                  0.0
TcpExtTCPReqQFullDoCookies      2                  0.0
```

Birinchi SYN-ACK'ning `seq 336175309` tasodifiy ko'rinadi: bu ISN'ning o'zi cookie. Timestamps bor ulanishda SYN-ACK'da `wscale 10` va `sackOK` saqlangan (Linux ularni timestamps maydonida tashiydi). Ikkinchi ulanishda mijoz timestamps yubormadi, SYN-ACK esa faqat `mss 1460` bilan qaytdi va oyna `win 64240`: window scaling va SACK yo'q. Serverdagi hisoblagichlar ikkala cookie yuborilgani (`SyncookiesSent 2`) va ikkala uchinchi ACK cookie sifatida qabul qilingani (`SyncookiesRecv 2`, `SyncookiesFailed 0`) ni ko'rsatadi. Shuning uchun cookie rejimida ishlayotgan serverga timestamps'siz mijoz ulansa, uning ulanishi 64 KB oyna bilan cheklanadi.

### Mashq: handshake'ni tekshiruvchi

`checkHandshake` funksiyasini yozing: ushlangan uch segmentni oladi va handshake qoidalariga mosligini tekshiradi. Starter faqat flag'larni tekshiradi, shuning uchun raqamlar xato bo'lsa ham `ok: true` qaytaradi.

```net run
// Faqat TCP segment baytlari (IP header'siz).
type Result = { ok: boolean; problem?: string; isnClient?: number; isnServer?: number; mss?: number };

function checkHandshake(syn: Uint8Array, synack: Uint8Array, ack: Uint8Array): Result {
  const a = net.tcp.decode(syn), b = net.tcp.decode(synack), c = net.tcp.decode(ack);
  // TODO: tartib bo'yicha tekshiring: flags, ports, synack-ack, ack-seq, ack-ack.
  // Raqamlar 32 bitdan oshsa nolga qaytadi (>>> 0).
  if (a.flagString !== "S" || b.flagString !== "AS" || c.flagString !== "A") return { ok: false, problem: "flags" };
  return { ok: true, isnClient: a.seq, isnServer: b.seq };
}

const syn = net.tcp.encode({ srcPort: 50000, dstPort: 8080, seq: 1000, flags: "S", options: { mss: 1460 } });
const synack = net.tcp.encode({ srcPort: 8080, dstPort: 50000, seq: 9000, ack: 1001, flags: "SA", options: { mss: 1400 } });
const ack = net.tcp.encode({ srcPort: 50000, dstPort: 8080, seq: 1001, ack: 9001, flags: "A" });
console.log(checkHandshake(syn, synack, ack));
```

```net test
const mk = (o: { s: number; a?: number; f: string; sp: number; dp: number; mss?: number }) =>
  net.tcp.encode({ srcPort: o.sp, dstPort: o.dp, seq: o.s, ack: o.a ?? 0, flags: o.f, options: o.mss ? { mss: o.mss } : {} });
const hs = (isnC: number, isnS: number, mut: { synackAck?: number; ackSeq?: number; ackAck?: number; ackPort?: number; mssS?: number } = {}) => [
  mk({ s: isnC, f: "S", sp: 50000, dp: 8080, mss: 1460 }),
  mk({ s: isnS, a: mut.synackAck ?? ((isnC + 1) >>> 0), f: "SA", sp: 8080, dp: 50000, mss: mut.mssS ?? 1460 }),
  mk({ s: mut.ackSeq ?? ((isnC + 1) >>> 0), a: mut.ackAck ?? ((isnS + 1) >>> 0), f: "A", sp: mut.ackPort ?? 50000, dp: 8080 }),
] as const;
check("to'g'ri handshake: ok va ikkala ISN qaytadi", () => {
  const r = checkHandshake(...hs(1000, 9000));
  return r.ok === true && r.isnClient === 1000 && r.isnServer === 9000;
});
check("SYN-ACK noto'g'ri ack: 'synack-ack'", () => checkHandshake(...hs(1000, 9000, { synackAck: 1000 })).problem === "synack-ack");
check("uchinchi paketda seq noto'g'ri: 'ack-seq'", () => checkHandshake(...hs(1000, 9000, { ackSeq: 1000 })).problem === "ack-seq");
check("uchinchi paketda ack noto'g'ri: 'ack-ack'", () => checkHandshake(...hs(1000, 9000, { ackAck: 9000 })).problem === "ack-ack");
check("ISN 4294967295: keyingi raqam 0 ga o'raladi", () => {
  const r = checkHandshake(...hs(0xffffffff, 0xfffffffe));
  return r.ok === true && r.isnClient === 0xffffffff && r.isnServer === 0xfffffffe;
});
check("effektiv MSS ikki tomonning kichigi; port mos kelmasa 'ports'", () =>
  checkHandshake(...hs(5, 6, { mssS: 1400 })).mss === 1400 && checkHandshake(...hs(5, 6, { ackPort: 50001 })).problem === "ports");
```

Starter ikkala sequence raqamini ham qabul qilib yuboradi. Tuzatish uchun avval portlarni, keyin `ISN + 1` tengliklarini qo'shing va 32 bitli o'rashni (`>>> 0`) unutmang: `4294967295 + 1` sequence maydonida `0` bo'ladi.

## Qachon qo'llamaslik kerak

- **SYN cookies'ni sig'im yechimi sifatida ishlatmang.** Hujjat ularni hujum uchun oxirgi chora deydi: cookie'li ulanish options'siz qoladi (window scaling, SACK). Agar `TcpExtSyncookiesSent` oddiy ish kunida o'ssa, bu hujum emas, balki ilova `accept` qilishga ulgurmayotgani yoki backlog kichikligi belgisi: avval `net.core.somaxconn`, `tcp_max_syn_backlog` va ilovaning `listen` backlog'ini ko'ring (57-dars). `tcp_syncookies=2` faqat sinov uchun.
- **`tcp_syncookies=0` qilmang.** Bu SYN flood'ga qarshi eng arzon himoyani o'chiradi; default `1` faqat navbat to'lganda ishlaydi va oddiy yuklamaga tegmaydi.
- **ISN'ni tasodifiy deb xavfsizlik chorasi hisoblamang.** U faqat ko'r (off-path) hujumni qiyinlashtiradi. Trafikni ko'ra oladigan bosqinchiga qarshi TLS va aloqa darajasidagi autentifikatsiya kerak.
- **Handshake'ni tez-tez takrorlamang.** Har yangi ulanish kamida 1 RTT (TLS bo'lsa ko'proq). Ichki chaqiruvlarda ulanishlar puli (keep-alive Agent) handshake narxini olib tashlaydi (60 va 75-darslar).
- **"Ulanish ochildi" degani "server ishlayapti" degani emas.** Handshake yadroda tugaydi: ilova hali `accept` qilmagan bo'lsa ham mijoz `ESTABLISHED` ko'radi va so'rovni yuboradi. Sekin ilova va to'lgan accept navbati mijozda handshake'dan keyin kutish bo'lib ko'rinadi.

## Production'da

- **Ulanish xatosi turini ajrating.** `ECONNREFUSED` (RST keldi): host yetib bordi, port yopiq, jarayon tushib ketgan yoki noto'g'ri port. `ETIMEDOUT`: SYN'ga javob yo'q, firewall `DROP`, xavfsizlik guruhi yoki noto'g'ri yo'l. Buni `tcpdump -nn 'host <ip> and tcp[tcpflags] & (tcp-syn|tcp-ack) == tcp-syn'` bilan tekshiring: SYN qayta-qayta ketayotgan, javobsiz bo'lsa, javob yo'q.
- **Node.js'da connect timeout qo'ying.** Default'da OS'ning ~131 soniyalik chegarasi ishlaydi. `net.connect({ timeout })` hujjatga ko'ra `socket.setTimeout` ni ulanish boshlanishidan oldin chaqiradi: bu idle timeout, shuning uchun `'timeout'` hodisasida socket'ni o'zingiz `destroy()` qilishingiz kerak. `fetch` uchun `AbortSignal.timeout` ishlating (59-dars).
- **Server tomonida:** `ss -ltn` listening socket'larda `Recv-Q` (accept navbatidagi ulanishlar) va `Send-Q` (backlog chegarasi) ni ko'rsatadi; `nstat -az` dan `TcpExtSyncookiesSent`, `TcpExtSyncookiesRecv`, `TcpExtSyncookiesFailed`, `TcpExtListenOverflows`, `TcpExtListenDrops`, `TcpExtTCPReqQFullDoCookies` hisoblagichlarini kuzating. `SyncookiesSent` o'sishi navbat to'lganini bildiradi, `SyncookiesFailed` o'sishi esa soxta yoki eskirgan ACK'lar bor.
- **Qayta yuborish soni:** mijozda `nstat` dan `TcpExtTCPSynRetrans` va `TcpAttemptFails` o'sishini kuzating: SYN'lar yo'qolayotgan yoki server javob bermayotgan belgisi.
- **Sozlash:** `net.ipv4.tcp_syn_retries` kamaytirilsa, `connect` tezroq xato beradi, lekin yomon tarmoqda ulanishlar ham ko'proq uziladi; avval ilova timeout'ini to'g'rilang.

## Xulosa

- Handshake uch paket: `SYN` (mijoz ISN), `SYN-ACK` (server ISN va `ack = x + 1`), `ACK` (`ack = y + 1`). `SYN` bitta sequence raqamini sarflaydi. Ilova uchun narx - 1 RTT.
- ISN har ulanishda 0 emas: soat va maxfiy kalitli hash (`RFC 6528`) eski ulanish segmentlarini va ko'r spoofing hujumini oldini oladi. Lekin ISN autentifikatsiya emas.
- Options (`MSS`, `wscale`, `sackOK`, timestamps) faqat handshake'da kelishiladi. Yo'qolgan SYN 1 soniyadan qayta yuboriladi (real Linux'da 1, 1, 1, 1, 1, 2, 4, ...), shu sabab latency'da butun soniyali pog'onalar paydo bo'ladi. Yopiq port RST bilan `ECONNREFUSED`, javobsiz SYN esa `ETIMEDOUT` beradi.
- SYN flood yarim ochiq ulanishlar navbatini to'ldiradi. SYN cookies holatni SYN-ACK'ning ISN'iga kodlaydi va serverdan saqlashni olib tashlaydi, lekin options (ayniqsa window scaling) yo'qolishi mumkin.
- Linux'da `tcp_syncookies=1` navbat to'lganda yoqiladi; uni sig'im yechimi sifatida emas, signal sifatida qarang: `nstat` da `SyncookiesSent` o'sishini kuzating.
