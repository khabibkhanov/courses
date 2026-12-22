---
n: 42
slug: tcp-holatlar
title: "TCP state machine"
summary: "TCP ulanishining 11 holati (LISTEN, SYN-SENT, SYN-RECEIVED, ESTABLISHED, FIN-WAIT-1, FIN-WAIT-2, CLOSE-WAIT, CLOSING, LAST-ACK, TIME-WAIT, CLOSED), ularni o'zgartiruvchi hodisalar (ilova chaqiruvlari, kelgan segmentlar, taymerlar) va RFC 9293 diagrammasi. Har holat kim va nima uchun ushlab turishi, uzoq turib qolsa nimani bildirishi. Haqiqiy ss va /proc/net/tcp chiqishida bir vaqtning o'zida yetti holat ushlanadi, simulyatorda c.on(\"state\") bilan oltita yopish va ochish stsenariysining holat yo'llari ko'rsatiladi. ss filtrlari va production'da holatlar bo'yicha diagnostika."
duration: 50
sources:
  - id: rfc9293
    note: "3.3.2 (holatlar ro'yxati, ma'nolari va Figure 5 diagrammasi, 3 ta izoh: SYN-RECEIVED'dan LISTEN'ga, FIN-WAIT-1'dan TIME-WAIT'ga yo'l va RST), 3.5-3.6 (ochish va yopish ketma-ketliklari)"
  - id: stevens
    note: "TCP ulanishni boshqarish bobi: holat o'tishlari diagrammasi va uni tcpdump/netstat bilan kuzatish (fon sifatida)"
  - id: man-ss
    note: "ss(8): holat filtrlari (state, exclude, all, connected, synchronized, bucket), -o bilan timer:(nom,muddat,qayta yuborish) ustuni"
quiz:
  - q: "Serverda `ss -tan state syn-recv | wc -l` 7 000 chiqdi, CPU bo'sh, ilova normal. Mijozlar esa ulana olmayapti deb shikoyat qilmoqda. Eng ehtimolli tushuntirish?"
    options:
      - "Ilova `accept()` ni sekin chaqiryapti, shuning uchun tayyor ulanishlar SYN-RECV'da to'planyapti"
      - "Mijozlar eski ulanishlarni yopishni unutgan, ular serverda SYN-RECV bo'lib qolib ketgan"
      - "Server TIME_WAIT yozuvlarini tozalay olmayapti, ular SYN-RECV navbatini band qilib turibdi"
      - "SYN-ACK'ga uchinchi ACK kelmayapti: SYN flood yoki mijozlardan serverga qaytish yo'li buzilgan"
    answer: 3
    explain: "SYN-RECV (SYN_RECEIVED) holatida ulanish faqat uchinchi ACK'ni kutadi. Ilova accept qilolmay qolsa, ulanishlar ESTABLISHED'ga o'tib accept navbatida turadi, SYN-RECV'da emas. TIME_WAIT va yopilmagan ulanish bu holatga aloqasiz."
  - q: "Mijoz `shutdown(SHUT_WR)` qilib javob kutmoqda, `ss` esa uning socket'ini FIN-WAIT-2 da ko'rsatmoqda va u soatlab shunday turibdi. Linux uni `tcp_fin_timeout` (60 s) dan keyin uzadimi?"
    options:
      - "Ha: FIN-WAIT-2 hamma socket uchun 60 soniya davom etadi, keyin kernel uni yopadi"
      - "Yo'q: `tcp_fin_timeout` faqat orphan socket'ga tegishli, bu orphan emas"
      - "Ha, lekin 2 daqiqadan keyin: kernel `tcp_fin_timeout` o'rniga 2*MSL ni kutadi"
      - "Yo'q: FIN-WAIT-2 holatini faqat server tomoni RST yuborib uzishi mumkin, xolos"
    answer: 1
    explain: "Hujjat `tcp_fin_timeout` ni orphan ulanish uchun beradi: aks holda narigi tomon yopishini abadiy kutardi. Un-orphaned ulanishda FIN-WAIT-2 'faqat qabul qilish' uchun qonuniy holat. Darsdagi ss ushlashidagi FIN-WAIT-2 yozuvida `timewait` taymeri ko'rinsa, bu orphan socket (ilova yopgan)."
  - q: "Ikki tomon aynan bir vaqtda `close()` chaqirdi: har biri FIN yubordi, ikkinchisining FIN'ini ACK'ni olishdan oldin oldi. Holatlar ketma-ketligi qanday?"
    options:
      - "FIN-WAIT-1, CLOSING, TIME-WAIT, CLOSED (ikkala tomonda)"
      - "FIN-WAIT-1, FIN-WAIT-2, TIME-WAIT, CLOSED, ikkalasida ham"
      - "FIN-WAIT-1, CLOSE-WAIT, LAST-ACK, CLOSED"
      - "Faqat bittasi TIME-WAIT'ga tushadi, ikkinchisi darhol CLOSED bo'ladi"
    answer: 0
    explain: "FIN-WAIT-1'da o'z FIN'ining ACK'idan oldin narigi tomonning FIN'ini olgan tomon ACK yuboradi va CLOSING'ga o'tadi; o'z FIN'i tasdiqlangach TIME-WAIT. Ikkalasi ham faol yopuvchi, shuning uchun ikkalasi TIME-WAIT'da turadi. Simulyatorda aynan shu yo'l ko'rinadi."
  - q: "Klient mashinada `ss -tan state syn-sent` bitta serverga 300 ta yozuv ko'rsatmoqda va ular soniyalar davomida turibdi. Bu nimani bildiradi?"
    options:
      - "Server portida hech kim tinglamayapti va mijoz har safar ECONNREFUSED olyapti"
      - "Server ilovasi sekin: handshake tugagan, mijoz javob kelishini SYN-SENT'da kutyapti"
      - "SYN'larga javob kelmayapti: SYN yoki SYN-ACK yo'lda yo'qolyapti"
      - "Mijoz ulanishlarni yopmayapti, eski socket'lar SYN-SENT holatida yig'ilib qolgan"
    answer: 2
    explain: "Yopiq port RST bilan darhol rad etiladi va SYN-SENT'da qolmaydi. SYN-SENT'da turib qolish SYN yoki SYN-ACK yo'qolayotganini ko'rsatadi: Linux'da qayta yuborishlar 1, 1, 1, 1, 1, 2, 4, ... soniya oralig'ida davom etib, yakuniy timeout hujjatga ko'ra 131 soniya."
  - q: "Serverda ko'p LAST-ACK yozuvlari `timer:(on,...,5)` bilan turibdi (qayta yuborish soni oshib bormoqda). Nima bo'layotgan bo'lishi mumkin?"
    options:
      - "Ilova socket'larni yopmayapti, shuning uchun ular LAST-ACK'da taymer bilan turibdi"
      - "Bu oddiy TIME_WAIT: 2*MSL kutilyapti, taymer esa qolgan soniyalarni ko'rsatadi"
      - "Mijozlar yangi ulanish ochishga ulgurmayapti, server SYN-ACK'ni qayta yuboryapti"
      - "Server yuborgan FIN'ga ACK kelmayapti va u FIN'ni qayta yuboryapti"
    answer: 3
    explain: "LAST-ACK passiv tomonning ilova yopgandan keyingi holati: FIN yuborilgan, ACK kutiladi. `on` taymeri qayta yuborish taymeri, oxirgi raqam qayta yuborishlar soni. Ilova yopmaganda socket CLOSE-WAIT'da turardi, LAST-ACK'ga o'tmasdi."
  - q: "RFC 9293 diagrammasida CLOSED holati bor, lekin `ss -tan` uni hech qachon ko'rsatmaydi. Nega?"
    options:
      - "CLOSED fiktiv holat: TCB yo'q, demak ko'rsatadigan ulanishning o'zi ham yo'q"
      - "ss yopilgan ulanishlarni filtr bilan yashiradi, ular `ss -a` da ko'rinadi"
      - "CLOSED faqat UDP socket'lari uchun, TCP ulanishlar bu holatga o'tmaydi"
      - "Yadro CLOSED ulanishlarni 60 soniya davomida TIME_WAIT nomi bilan ko'rsatadi"
    answer: 0
    explain: "RFC 9293 CLOSED'ni 'fiktiv' deydi: TCB yo'q. Yozuvi yo'q ulanishni ss ko'rsata olmaydi. `ss -a` TCP'da faqat LISTEN'dagilarni qo'shadi, TIME_WAIT esa alohida, haqiqiy holat."
task:
  title: "TCP holatlar jadvali"
  prompt: |
    `T` jadvalini to'ldiring: u `holat -> hodisa -> yangi holat` o'tishlarini beradi va `walk(events)` funksiyasi CLOSED'dan boshlab hodisalarni qo'llab, o'tilgan holatlar ketma-ketligini qaytaradi (jadvalda yo'q hodisa holatni o'zgartirmaydi).

    Starter faqat ochishning boshlanishini biladi. Qo'shing:

    - ESTABLISHED'dan: FIN kelsa CLOSE-WAIT.
    - FIN-WAIT-1: FIN'ning ACK'i kelsa FIN-WAIT-2; ACK'siz FIN kelsa CLOSING; ACK bilan birga FIN kelsa (`rcv-fin-ack`) to'g'ridan-to'g'ri TIME-WAIT.
    - FIN-WAIT-2: FIN kelsa TIME-WAIT. CLOSING: ACK kelsa TIME-WAIT.
    - CLOSE-WAIT: ilova yopsa LAST-ACK. LAST-ACK: ACK kelsa CLOSED. TIME-WAIT: `timeout` bilan CLOSED.
    - `rcv-rst`: SYN-SENT va hamma sinxronlangan holatdan CLOSED'ga (LISTEN'da va TIME-WAIT'da jadvalga qo'shmang).

    Testlar `walk` natijasini simulyatorda yurgizilgan ulanishlarning haqiqiy holat yo'llari bilan solishtiradi.
  lang: ts
  starter: |
    type Ev = "passive-open" | "active-open" | "rcv-syn" | "rcv-syn-ack" | "rcv-ack" | "app-close" | "rcv-fin" | "rcv-fin-ack" | "timeout" | "rcv-rst";

    // holat -> hodisa -> yangi holat. Jadvalda yo'q hodisa holatni o'zgartirmaydi.
    const T: Record<string, Partial<Record<Ev, string>>> = {
      "CLOSED": { "active-open": "SYN-SENT", "passive-open": "LISTEN" },
      "LISTEN": { "rcv-syn": "SYN-RECEIVED" },
      "SYN-SENT": { "rcv-syn-ack": "ESTABLISHED" },
      "SYN-RECEIVED": { "rcv-ack": "ESTABLISHED" },
      "ESTABLISHED": { "app-close": "FIN-WAIT-1" },
      // TODO: FIN-WAIT-1, FIN-WAIT-2, CLOSING, CLOSE-WAIT, LAST-ACK, TIME-WAIT holatlari
      // va rcv-rst (SYN-SENT va sinxronlangan holatlardan CLOSED'ga) hamda ESTABLISHED'da rcv-fin.
    };

    // CLOSED'dan boshlab hodisalarni qo'llaydi va o'tilgan holatlar ketma-ketligini qaytaradi.
    function walk(events: Ev[]): string[] {
      let state = "CLOSED";
      const path = [state];
      for (const e of events) {
        const next = T[state]?.[e] ?? state;
        if (next !== state) path.push(next);
        state = next;
      }
      return path;
    }

    console.log(walk(["active-open", "rcv-syn-ack", "app-close"]).join(" > "));
    console.log(walk(["passive-open", "rcv-syn", "rcv-ack", "rcv-fin", "app-close", "rcv-ack"]).join(" > "));
  solution: |
    type Ev = "passive-open" | "active-open" | "rcv-syn" | "rcv-syn-ack" | "rcv-ack" | "app-close" | "rcv-fin" | "rcv-fin-ack" | "timeout" | "rcv-rst";

    // holat -> hodisa -> yangi holat. Jadvalda yo'q hodisa holatni o'zgartirmaydi.
    const T: Record<string, Partial<Record<Ev, string>>> = {
      "CLOSED": { "active-open": "SYN-SENT", "passive-open": "LISTEN" },
      "LISTEN": { "rcv-syn": "SYN-RECEIVED" },
      "SYN-SENT": { "rcv-syn-ack": "ESTABLISHED", "rcv-rst": "CLOSED" },
      "SYN-RECEIVED": { "rcv-ack": "ESTABLISHED", "rcv-rst": "CLOSED" },
      "ESTABLISHED": { "app-close": "FIN-WAIT-1", "rcv-fin": "CLOSE-WAIT", "rcv-rst": "CLOSED" },
      "FIN-WAIT-1": { "rcv-ack": "FIN-WAIT-2", "rcv-fin": "CLOSING", "rcv-fin-ack": "TIME-WAIT", "rcv-rst": "CLOSED" },
      "FIN-WAIT-2": { "rcv-fin": "TIME-WAIT", "rcv-rst": "CLOSED" },
      "CLOSING": { "rcv-ack": "TIME-WAIT", "rcv-rst": "CLOSED" },
      "CLOSE-WAIT": { "app-close": "LAST-ACK", "rcv-rst": "CLOSED" },
      "LAST-ACK": { "rcv-ack": "CLOSED", "rcv-rst": "CLOSED" },
      "TIME-WAIT": { "timeout": "CLOSED" },
    };

    // CLOSED'dan boshlab hodisalarni qo'llaydi va o'tilgan holatlar ketma-ketligini qaytaradi.
    function walk(events: Ev[]): string[] {
      let state = "CLOSED";
      const path = [state];
      for (const e of events) {
        const next = T[state]?.[e] ?? state;
        if (next !== state) path.push(next);
        state = next;
      }
      return path;
    }

    console.log(walk(["active-open", "rcv-syn-ack", "app-close"]).join(" > "));
    console.log(walk(["passive-open", "rcv-syn", "rcv-ack", "rcv-fin", "app-close", "rcv-ack"]).join(" > "));
  solutionNotes: |
    - Jadval RFC 9293 Figure 5 ga mos: har holat uchun qaysi hodisa qaysi holatga olib borishi. Diagrammada ko'rsatilmagan ikki narsani izohlar to'ldiradi: FIN-WAIT-1'dan TIME-WAIT'ga to'g'ridan-to'g'ri yo'l (FIN ACK bilan birga kelganda) va RST'ning har holatdan CLOSED'ga olib borishi.
    - `rcv-rst` bilan faqat sinxronlangan holatlar va SYN-SENT yopiladi. TIME-WAIT'da RST'ni e'tiborsiz qoldirish RFC 1337 tavsiyasiga mos (41-dars), LISTEN'da RST hech narsani o'zgartirmaydi.
    - `walk` o'zgarmagan holatni yo'lga qo'shmaydi: shu sababli e'tiborga olinmagan hodisalar (masalan, LISTEN'dagi FIN) yo'lni buzmaydi.
    - Passiv tomonning yo'li LISTEN'dan boshlanadi: simulyatorda har qabul qilingan ulanish ESTABLISHED holatda ilovaga beriladi, shuning uchun testda server yo'lining boshi qo'shib berilgan.
  checklist:
    - "Faol yopish: ESTABLISHED, FIN-WAIT-1, FIN-WAIT-2, TIME-WAIT, CLOSED"
    - "Passiv yopish: ESTABLISHED, CLOSE-WAIT, LAST-ACK, CLOSED"
    - "Bir vaqtda yopish CLOSING orqali o'tadi"
    - "RST SYN-SENT va sinxronlangan holatlarni CLOSED qiladi"
    - "Jadvalda yo'q hodisa holatni o'zgartirmaydi"
---

## Muammo

Production serverda `ss -tan` ni ishga tushirasiz va bir necha ming qator ko'rasiz: `ESTAB`, `TIME-WAIT`, `CLOSE-WAIT`, `SYN-RECV`, `FIN-WAIT-2`. Jamoa "ulanishlar qotib qoldi" deydi, lekin qaysilari? Ba'zi holatlar normal (`ESTAB`, qisqa `TIME-WAIT`), boshqalarida uzoq turib qolish aniq bir tomondagi nosozlikni ko'rsatadi: ilova socket'ni yopmagan, mijozdan ACK kelmayapti, firewall SYN'ni tashlayapti, narigi mashina yo'qolgan.

Bu darsgacha biz handshake (40-dars) va yopish (41-dars) paketlarini ko'rdik. Endi ularni bitta modelga yig'amiz: TCP ulanishi chekli avtomat, har paket va har ilova chaqiruvi uni bir holatdan boshqasiga o'tkazadi. Holatlarni bilish `ss` chiqishini o'qishni "ulanishlar ko'p" degandan "bu aniq nosozlik" gacha aniqlashtiradi.

## Asosiy g'oya

### Holatlar, hodisalar va o'tishlar

TCP ulanishining holati (TCB, transmission control block ichida) quyidagilardan biri. RFC 9293 (3.3.2) 11 holatni sanaydi, shundan `CLOSED` fiktiv: u ulanish bloki yo'q degani.

| Holat | Ma'nosi | Odatda kim va qancha turadi |
|---|---|---|
| `LISTEN` | ulanish so'rovini kutadi | server socket'i, doim |
| `SYN-SENT` | SYN yuborildi, SYN-ACK kutiladi | mijoz, handshake davomida (qayta yuborishlar bilan 131 s gacha) |
| `SYN-RECEIVED` | SYN keldi va SYN-ACK yuborildi, uchinchi ACK kutiladi | server, handshake davomida (qayta yuborishlar bilan 63 s gacha) |
| `ESTABLISHED` | ulanish ochiq, ma'lumot almashinadi | ikkala tomon, ulanish umri |
| `FIN-WAIT-1` | FIN yuborildi, ACK yoki narigi FIN kutiladi | faol yopuvchi, qisqa |
| `FIN-WAIT-2` | FIN tasdiqlandi, narigi FIN kutiladi | faol yopuvchi, narigi ilova yopguncha |
| `CLOSE-WAIT` | FIN keldi, ilovaning `close()` i kutiladi | passiv tomon, ilova yopguncha |
| `CLOSING` | ikkala FIN bir vaqtda, o'z FIN'ning ACK'i kutiladi | bir vaqtda yopishda, qisqa |
| `LAST-ACK` | passiv tomon FIN yubordi, ACK kutiladi | passiv tomon, qisqa |
| `TIME-WAIT` | 2*MSL kutish | faol yopuvchi (Linux'da 60 s) |
| `CLOSED` | ulanish yo'q | - |

Hodisalar uch xil: ilova chaqiruvlari (`OPEN` passiv yoki faol, `SEND`, `RECEIVE`, `CLOSE`, `ABORT`), kelgan segmentlar (`SYN`, `ACK`, `FIN`, `RST` flag'lari) va taymerlar (qayta yuborish, TIME-WAIT). Diagramma (RFC 9293, Figure 5):

```mermaid
stateDiagram-v2
    state "CLOSED" as CLOSED
    state "LISTEN" as LISTEN
    state "SYN-SENT" as SYN_SENT
    state "SYN-RECEIVED" as SYN_RCVD
    state "ESTABLISHED" as ESTAB
    state "FIN-WAIT-1" as FW1
    state "FIN-WAIT-2" as FW2
    state "CLOSING" as CLOSING
    state "TIME-WAIT" as TW
    state "CLOSE-WAIT" as CW
    state "LAST-ACK" as LA
    CLOSED --> LISTEN: passiv OPEN
    CLOSED --> SYN_SENT: faol OPEN, SYN yuboradi
    LISTEN --> SYN_RCVD: SYN keldi, SYN-ACK yuboradi
    SYN_SENT --> SYN_RCVD: SYN keldi (bir vaqtda ochish)
    SYN_SENT --> ESTAB: SYN-ACK keldi, ACK yuboradi
    SYN_RCVD --> ESTAB: SYN'ning ACK'i keldi
    ESTAB --> FW1: CLOSE, FIN yuboradi
    ESTAB --> CW: FIN keldi, ACK yuboradi
    FW1 --> FW2: FIN'ning ACK'i keldi
    FW1 --> CLOSING: FIN keldi, ACK yuboradi
    FW1 --> TW: FIN va ACK birga keldi
    FW2 --> TW: FIN keldi, ACK yuboradi
    CLOSING --> TW: FIN'ning ACK'i keldi
    CW --> LA: CLOSE, FIN yuboradi
    LA --> CLOSED: FIN'ning ACK'i keldi
    TW --> CLOSED: 2*MSL taymeri
```

Diagramma faqat yig'ma: RFC o'zi uni to'liq spetsifikatsiya emas deydi. Uch izoh muhim. Birinchisi, passiv ochishdan kelgan `SYN-RECEIVED` RST olsa `LISTEN` ga qaytadi. Ikkinchisi, FIN-WAIT-1'dan TIME-WAIT'ga yo'l diagrammada ko'rsatilmagan: FIN kelganda o'z FIN'imizning ACK'i ham shu segmentda bo'lsa, ikki qadam bittaga qisqaradi. Uchinchisi, RST har qanday holatdan `CLOSED` yoki `LISTEN` ga olib boradi va bu o'tishlar diagrammada ko'rsatilmagan.

### Ikki yo'l: ochish va yopish

Aksariyat ulanish ikki yo'lni bosadi. Mijoz: `CLOSED` - `SYN-SENT` - `ESTABLISHED` - (faol yopsa) `FIN-WAIT-1` - `FIN-WAIT-2` - `TIME-WAIT` - `CLOSED`. Server: `LISTEN` - `SYN-RECEIVED` - `ESTABLISHED` - `CLOSE-WAIT` - `LAST-ACK` - `CLOSED`. Rollar almashishi mumkin: server yopsa uning yo'li mijozniki kabi bo'ladi. `CLOSING` faqat ikkala tomon bir vaqtda yopganda ko'rinadi, `SYN-SENT` dan `SYN-RECEIVED` ga o'tish (bir vaqtda ochish, simultaneous open) esa deyarli hech qachon uchramaydi.

## Chuqurroq: holatlar va muammolar

### Har holat muammo belgisi bo'lganda

Qaysi holat uzoq turib qolishi qaysi tomonda nima buzilganini ko'rsatadi:

- **`SYN-SENT` ko'p va uzoq.** SYN'larga javob kelmayapti: yo'lda tashlanyapti (firewall `DROP`), manzil yo'q yoki server javobi qaytmayapti. Yopiq port bu holatni hosil qilmaydi: u RST bilan darhol rad etadi (`ECONNREFUSED`).
- **`SYN-RECV` ko'p.** Server SYN-ACK yubordi, uchinchi ACK kelmayapti: SYN flood, yoki mijozdan serverga yo'l ishlamayapti (asimmetrik routing, firewall). Ilova `accept()` qilolmaganda ulanish `SYN-RECV` da emas, `ESTABLISHED` da accept navbatida turadi (57-dars).
- **`FIN-WAIT-1` uzoq.** Biz FIN yubordik, ACK kelmayapti: narigi mashina yo'qolgan yoki yo'l uzilgan; FIN qayta yuboriladi.
- **`FIN-WAIT-2` uzoq.** Biz yopdik, narigi ilova hali yopmagan. Socket orphan (ilova to'liq yopgan) bo'lsa Linux uni `tcp_fin_timeout` (60 s) dan keyin uzadi. Ilova `shutdown(SHUT_WR)` qilgan va socket'ni ushlab turgan bo'lsa, bu to'g'ri "faqat qabul qilish" holati va cheksiz turishi mumkin.
- **`CLOSE-WAIT` uzoq va ko'p.** Narigi tomon yopdi, bizning ilova yopmadi: ilovadagi socket sizishi (41-dars).
- **`LAST-ACK` ko'p.** Biz FIN yubordik, narigi tomonning ACK'i kelmayapti: mijoz yo'qolgan yoki ACK yo'lda yo'qolmoqda.
- **`TIME-WAIT` ko'p.** Yopuvchi tomon ko'p ulanishni yopmoqda; ulanishlarni qayta ishlatish kerak (41-dars).

Bu ro'yxatdagi har bir "qayta yuboriladi" yozuvi `ss -o` da `timer:(on,...)` bo'lib ko'rinadi: `on` qayta yuborish (retransmission) taymeri, uchinchi raqam qayta yuborishlar soni. `FIN-WAIT-2` yoki `TIME-WAIT` da esa `timewait` taymeri qolgan vaqtni ko'rsatadi.

### Ikki tomon, ikki holat

Bitta ulanishning ikki uchida holatlar bir xil vaqtda har xil bo'ladi va juftlari bor: `FIN-WAIT-2` (u) va `CLOSE-WAIT` (narigi), `FIN-WAIT-1` (u) va `ESTAB` yoki `CLOSE-WAIT` (narigi, FIN yetgan-yetmaganiga qarab), `TIME-WAIT` (u) va `CLOSED` (narigi). Diagnostikada ikkala tomonni solishtirish eng tezkor usul: bir tomonda `CLOSE-WAIT` bor bo'lsa, narigi tomonda `FIN-WAIT-2` yoki `TIME-WAIT` bo'lishi kerak. Agar narigi tomonda yozuv umuman yo'q bo'lsa (u tomon ulanishni allaqachon unutgan), bu yoki RST yo'qolgan yoki o'sha mashina qayta ishga tushgan.

### Linux nomlari va asboblari

`ss` holat nomlarini defis bilan yozadi: `ESTAB` (ESTABLISHED), `SYN-SENT`, `SYN-RECV` (RFC'da SYN-RECEIVED), `FIN-WAIT-1`, `FIN-WAIT-2`, `TIME-WAIT`, `CLOSE-WAIT`, `LAST-ACK`, `CLOSING`, `LISTEN`. Yadro manba kodida ular `TCP_SYN_RECV`, `TCP_FIN_WAIT2`, `TCP_TIME_WAIT` kabi, `netstat` esa `SYN_RECV`, `FIN_WAIT2`, `TIME_WAIT` yozadi: nomlar bir xil holatlar. `ss(8)` filtrlari: `state <nom>` (masalan `state syn-recv`), `exclude`, hamda guruhlar: `connected` (LISTEN va CLOSED'dan tashqari hammasi), `synchronized` (connected dan SYN-SENT'siz) va `bucket` (`ss(8)` hujjatiga ko'ra TIME-WAIT va SYN-RECV, ya'ni yadroda yengil "minisocket" sifatida saqlanadiganlar). `/proc/net/tcp` esa holatni o'n oltilik kod bilan beradi: bu mashinada o'lchaganimiz `01` ESTABLISHED, `03` SYN_RECV, `06` TIME_WAIT, `08` CLOSE_WAIT, `09` LAST_ACK va `0A` LISTEN.

## Misol: holatlarni ko'rish

### Bir vaqtda yetti holat: real ss

Ikki network namespace orasidagi veth'da (`l42c` mijoz, `l42s` server) Python skriptlari bilan har holatni ataylab yaratdik. ESTABLISHED oddiy ulanish. CLOSE-WAIT va FIN-WAIT-2: mijoz yopdi, server yopmadi. TIME-WAIT: server yopdi, mijoz ham yopdi. SYN-SENT: serverda `nft` bilan 8046 portga kelgan paketlar tashlanadi. SYN-RECV: serverda uchinchi ACK'lar tashlanadi (8047). LAST-ACK: mijoz yopgandan keyin uning ACK'lari serverga yetmaydi (8048). FIN-WAIT-1: serverning javoblari tashlanadi (8050). Natija server va mijoz tomonidan ko'rinishi:

```bash
ip netns exec l42s ss -tano | grep -v LISTEN
ip netns exec l42c ss -tano
```

```text
# server
State      Recv-Q Send-Q Local Address:Port Peer Address:Port Process
TIME-WAIT  0      0         192.0.2.20:8051   192.0.2.10:59404 timer:(timewait,47sec,0)
ESTAB      0      0         192.0.2.20:8045   192.0.2.10:34718
CLOSE-WAIT 1      0         192.0.2.20:8050   192.0.2.10:53916
SYN-RECV   0      0         192.0.2.20:8047   192.0.2.10:48872 timer:(on,2.820ms,3)
LAST-ACK   1      1         192.0.2.20:8048   192.0.2.10:46840 timer:(on,2.756ms,5)
CLOSE-WAIT 1      0         192.0.2.20:8045   192.0.2.10:34730
# client
State      Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
TIME-WAIT  0      0         192.0.2.10:46840   192.0.2.20:8048 timer:(timewait,56sec,0)
ESTAB      0      0         192.0.2.10:34718   192.0.2.20:8045
FIN-WAIT-2 0      0         192.0.2.10:34730   192.0.2.20:8045 timer:(timewait,47sec,0)
ESTAB      0      0         192.0.2.10:48872   192.0.2.20:8047
FIN-WAIT-1 0      1         192.0.2.10:53916   192.0.2.20:8050 timer:(on,960ms,5)
SYN-SENT   0      1         192.0.2.10:53580   192.0.2.20:8046 timer:(on,6.912ms,7)
```

(LISTEN qatorlari tushirilgan.) Juftliklar ko'rinib turibdi. `8045`: mijozda `FIN-WAIT-2`, serverda `CLOSE-WAIT` (34730 porti). `8050`: mijozda `FIN-WAIT-1` (FIN ketdi, ACK yo'q), serverda esa `CLOSE-WAIT`: server FIN'ni oldi, lekin uning ACK'i tashlangani uchun mijoz hali bilmaydi. `8047`: server `SYN-RECV`, mijoz esa `ESTAB`: mijoz handshake'ni tugatdi, uchinchi ACK serverga yetmadi, shuning uchun server SYN-ACK'ni qayta yuboryapti (qayta yuborishlar soni `3`). `8048`: mijoz `TIME-WAIT`, server `LAST-ACK` (FIN qayta yuborilmoqda, soni `5`). `8046`: faqat mijozda `SYN-SENT` bor (qayta yuborishlar `7`), serverda yozuv umuman yo'q. Server `8051` da `TIME-WAIT` (faol yopuvchi), mijozda yozuv yo'q. `Send-Q 1` qatorlar SYN-SENT, FIN-WAIT-1 va LAST-ACK: tasdiqlanmagan bitta SYN yoki FIN raqami ko'rinadi (`ss(8)` bu ustunni batafsil izohlamaydi, shuning uchun uni kuzatuv deb qabul qiling). Taymer muddatlari ustunidagi qiymatlarning birligini `ss` shunday chop etadi, biz ularni tushuntirmaymiz: faqat taymer nomi va qayta yuborishlar soni muhim.

Xuddi shu serverning `/proc/net/tcp` fayli (LISTEN'siz) holatni kod bilan beradi: oxirgi ustun `st`.

```text
140200C0:1F73 0A0200C0:E80C 06
140200C0:1F6D 0A0200C0:879E 01
140200C0:1F72 0A0200C0:D29C 08
140200C0:1F6F 0A0200C0:BEE8 03
140200C0:1F70 0A0200C0:B6F8 09
140200C0:1F6D 0A0200C0:87AA 08
```

Ustunlar: mahalliy `manzil:port`, narigi `manzil:port` (o'n oltilik, manzil bayt tartibi teskari: `140200C0` ya'ni `C0.00.02.14` = `192.0.2.20`) va holat. `1F73` = 8051, `06` = TIME_WAIT. Bu `ss` bilan bir xil ma'lumot, faqat xom ko'rinishda.

### Simulyatorda holat yo'llari

Simulyatorda `c.on("state", ...)` har o'tishni beradi. Olti stsenariyni yurgizib har tomonning yo'lini chiqaramiz (server yo'li `LISTEN` dan boshlanadi: modelda ilovaga ulanish `ESTABLISHED` holatida beriladi, `LISTEN` va `SYN-RECEIVED` esa biz qo'shib ko'rsatganimiz):

```net run
type Plan = { clientEnd?: number; serverEnd?: number; serverReset?: number; autoClose?: boolean; port?: number };
function run(name: string, plan: Plan) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const b = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
  sim.connect(a, b, { delay: 10 });
  const cp = ["CLOSED", "SYN-SENT"], sp: string[] = [];
  let srv: any;
  b.tcp.listen(80, (c) => {
    srv = c;
    sp.push("LISTEN", "SYN-RECEIVED", "ESTABLISHED");
    c.on("state", (s) => { sp.push(s); if (s === "CLOSE-WAIT" && plan.autoClose) c.end(); });
  }, { timeWait: 1000 });
  const c = a.tcp.connect("10.0.0.3", plan.port ?? 80, { timeWait: 1000 });
  c.on("state", (s) => cp.push(s));
  if (plan.clientEnd !== undefined) sim.at(plan.clientEnd, () => c.end());
  if (plan.serverEnd !== undefined) sim.at(plan.serverEnd, () => srv.end());
  if (plan.serverReset !== undefined) sim.at(plan.serverReset, () => srv.reset());
  sim.run({ until: 5000 });
  console.log(`${name}\n  mijoz:  ${cp.join(" > ")}\n  server: ${sp.length ? sp.join(" > ") : "(ulanish yo'q)"}`);
}
run("1. mijoz yopadi, server FIN'dan keyin yopadi", { clientEnd: 100, autoClose: true });
run("2. server yopadi, mijoz yopmaydi", { serverEnd: 100 });
run("3. ikkalasi bir vaqtda yopadi", { clientEnd: 100, serverEnd: 100 });
run("4. mijoz yopadi, server yopmaydi", { clientEnd: 100 });
run("5. server RST yuboradi", { serverReset: 100 });
run("6. yopiq port", { port: 9999 });
```

```text
1. mijoz yopadi, server FIN'dan keyin yopadi
  mijoz:  CLOSED > SYN-SENT > ESTABLISHED > FIN-WAIT-1 > FIN-WAIT-2 > TIME-WAIT > CLOSED
  server: LISTEN > SYN-RECEIVED > ESTABLISHED > CLOSE-WAIT > LAST-ACK > CLOSED
2. server yopadi, mijoz yopmaydi
  mijoz:  CLOSED > SYN-SENT > ESTABLISHED > CLOSE-WAIT
  server: LISTEN > SYN-RECEIVED > ESTABLISHED > FIN-WAIT-1 > FIN-WAIT-2
3. ikkalasi bir vaqtda yopadi
  mijoz:  CLOSED > SYN-SENT > ESTABLISHED > FIN-WAIT-1 > CLOSING > TIME-WAIT > CLOSED
  server: LISTEN > SYN-RECEIVED > ESTABLISHED > FIN-WAIT-1 > CLOSING > TIME-WAIT > CLOSED
4. mijoz yopadi, server yopmaydi
  mijoz:  CLOSED > SYN-SENT > ESTABLISHED > FIN-WAIT-1 > FIN-WAIT-2
  server: LISTEN > SYN-RECEIVED > ESTABLISHED > CLOSE-WAIT
5. server RST yuboradi
  mijoz:  CLOSED > SYN-SENT > ESTABLISHED > CLOSED
  server: LISTEN > SYN-RECEIVED > ESTABLISHED > CLOSED
6. yopiq port
  mijoz:  CLOSED > SYN-SENT > CLOSED
  server: (ulanish yo'q)
```

Birinchi stsenariy "ikki yo'l"ning o'zi. Ikkinchisida rollar almashgan: faol yopuvchi server `FIN-WAIT-2` da, mijoz esa `CLOSE-WAIT` da qoldi (model `FIN-WAIT-2` uchun taymer qo'ymaydi). Uchinchisida ikkala tomon `CLOSING` orqali o'tadi va `TIME-WAIT`ga tushadi. To'rtinchi stsenariy real ssdagi `8045` juftligini takrorlaydi (mijozda `FIN-WAIT-2`, serverda `CLOSE-WAIT`). Beshinchida RST ikkala tomonni darhol `CLOSED` qiladi, `TIME-WAIT` yo'q. Oltinchida yopiq portga SYN RST bilan rad etiladi: mijoz `SYN-SENT` dan `CLOSED`ga o'tadi, serverda ulanish hosil bo'lmaydi.

### Qotib qolgan holatlar: simulyatorda

Real ss'dagi yetti holatni link darajasida paketlarni tashlab modelda takrorlaymiz. `drop` funksiyasi `nft` qoidalari o'rnini bosadi: 8046 portga hamma paket, 8047 ga faqat toza ACK'lar, 8048 ga FIN'dan keyingi ACK'lar va 8050 portdan javoblar tashlanadi. Jadval har ikki tomonning `tcp.conns` jadvalidan olinadi:

```net run
const sim = new net.Sim({ seed: 1 });
const a = sim.host("client", { ip: "192.0.2.10/24" });
const b = sim.host("server", { ip: "192.0.2.20/24" });
const seg = (p: any) => (p.proto === "tcp" ? p.data : null);
sim.connect(a, b, {
  delay: 1,
  drop: (p) => {
    const s = seg(p);
    if (!s) return false;
    if (s.dstPort === 8046) return true;                                        // SYN hech qachon yetmaydi
    if (s.dstPort === 8047 && s.flags === "A") return true;                    // oxirgi ACK yo'qoladi
    if (s.dstPort === 8048 && s.flags === "A" && sim.now > 150) return true;    // FIN'ga ACK yo'qoladi
    if (s.srcPort === 8050 && sim.now >= 300) return true;                     // server javoblari yo'qoladi
    return false;
  },
});
// 8045: server hech narsa yopmaydi. 8051: server avval yopadi. 8048: server CLOSE-WAIT'da yopadi.
for (const port of [8045, 8046, 8047, 8048, 8050, 8051]) {
  b.tcp.listen(port, (c) => {
    if (port === 8051) c.end();
    c.on("state", (s) => { if (s === "CLOSE-WAIT" && port !== 8045 && port !== 8050) c.end(); });
  });
}
const cs: Record<string, any> = {};
cs.estab = a.tcp.connect("192.0.2.20", 8045, { srcPort: 40001 });
cs.closeWait = a.tcp.connect("192.0.2.20", 8045, { srcPort: 40002 });
cs.synSent = a.tcp.connect("192.0.2.20", 8046, { srcPort: 40003 });
cs.synRecv = a.tcp.connect("192.0.2.20", 8047, { srcPort: 40004 });
cs.lastAck = a.tcp.connect("192.0.2.20", 8048, { srcPort: 40005 });
cs.finWait1 = a.tcp.connect("192.0.2.20", 8050, { srcPort: 40006 });
cs.timeWait = a.tcp.connect("192.0.2.20", 8051, { srcPort: 40007 });
cs.timeWait.on("state", (s: string) => { if (s === "CLOSE-WAIT") cs.timeWait.end(); });
sim.at(100, () => cs.closeWait.end());
sim.at(200, () => cs.lastAck.end());
sim.at(400, () => cs.finWait1.end());
sim.at(1000, () => {
  const rows: any[] = [];
  for (const [side, h] of [["server", b], ["client", a]] as const)
    for (const c of h.tcp.conns.values()) rows.push({ host: side, state: c.state, local: `${c.localIp}:${c.localPort}`, peer: `${c.remoteIp}:${c.remotePort}` });
  net.table(rows);
});
sim.run({ until: 1000 });
```

```text
 host   | state        | local            | peer
--------+--------------+------------------+------------------
 server | ESTABLISHED  | 192.0.2.20:8045  | 192.0.2.10:40001
 server | CLOSE-WAIT   | 192.0.2.20:8045  | 192.0.2.10:40002
 server | SYN-RECEIVED | 192.0.2.20:8047  | 192.0.2.10:40004
 server | LAST-ACK     | 192.0.2.20:8048  | 192.0.2.10:40005
 server | CLOSE-WAIT   | 192.0.2.20:8050  | 192.0.2.10:40006
 server | TIME-WAIT    | 192.0.2.20:8051  | 192.0.2.10:40007
 client | ESTABLISHED  | 192.0.2.10:40001 | 192.0.2.20:8045
 client | FIN-WAIT-2   | 192.0.2.10:40002 | 192.0.2.20:8045
 client | SYN-SENT     | 192.0.2.10:40003 | 192.0.2.20:8046
 client | ESTABLISHED  | 192.0.2.10:40004 | 192.0.2.20:8047
 client | TIME-WAIT    | 192.0.2.10:40005 | 192.0.2.20:8048
 client | FIN-WAIT-1   | 192.0.2.10:40006 | 192.0.2.20:8050
```

Model real ss bilan bir xil juftliklarni beradi: `8045` da `ESTABLISHED` va `CLOSE-WAIT`/`FIN-WAIT-2`, `8047` da serverda `SYN-RECEIVED` va mijozda `ESTABLISHED`, `8048` da serverda `LAST-ACK` va mijozda `TIME-WAIT`, `8050` da mijozda `FIN-WAIT-1`, `8046` da mijozda `SYN-SENT`, `8051` da serverda `TIME-WAIT`. Farq: real mashinada FIN-WAIT-2 yozuvi orphan socket bo'lib `timewait` taymeri bilan turadi, modelda esa bunday taymer yo'q. Yana bir farq: modelda SYN-SENT 6 ta qayta yuborishdan keyin 123 soniyada ETIMEDOUT beradi, real Linux'da hujjatga ko'ra oxirgi timeout 131 soniya.

### Mashq: holatlar jadvali

`T` jadvalini to'ldiring. Testlar `walk` natijasini yuqoridagi stsenariylardagi haqiqiy simulyator yo'llari bilan solishtiradi. Starter faqat ochishning boshini va ESTABLISHED'dan chiqishni biladi.

```net run
type Ev = "passive-open" | "active-open" | "rcv-syn" | "rcv-syn-ack" | "rcv-ack" | "app-close" | "rcv-fin" | "rcv-fin-ack" | "timeout" | "rcv-rst";

// holat -> hodisa -> yangi holat. Jadvalda yo'q hodisa holatni o'zgartirmaydi.
const T: Record<string, Partial<Record<Ev, string>>> = {
  "CLOSED": { "active-open": "SYN-SENT", "passive-open": "LISTEN" },
  "LISTEN": { "rcv-syn": "SYN-RECEIVED" },
  "SYN-SENT": { "rcv-syn-ack": "ESTABLISHED" },
  "SYN-RECEIVED": { "rcv-ack": "ESTABLISHED" },
  "ESTABLISHED": { "app-close": "FIN-WAIT-1" },
  // TODO: FIN-WAIT-1, FIN-WAIT-2, CLOSING, CLOSE-WAIT, LAST-ACK, TIME-WAIT holatlari
  // va rcv-rst (SYN-SENT va sinxronlangan holatlardan CLOSED'ga) hamda ESTABLISHED'da rcv-fin.
};

// CLOSED'dan boshlab hodisalarni qo'llaydi va o'tilgan holatlar ketma-ketligini qaytaradi.
function walk(events: Ev[]): string[] {
  let state = "CLOSED";
  const path = [state];
  for (const e of events) {
    const next = T[state]?.[e] ?? state;
    if (next !== state) path.push(next);
    state = next;
  }
  return path;
}

console.log(walk(["active-open", "rcv-syn-ack", "app-close"]).join(" > "));
console.log(walk(["passive-open", "rcv-syn", "rcv-ack", "rcv-fin", "app-close", "rcv-ack"]).join(" > "));
```

```net test
type Plan = { clientEnd?: number; serverEnd?: number; serverReset?: number; autoClose?: boolean; port?: number };
function observed(plan: Plan) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const b = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
  sim.connect(a, b, { delay: 10 });
  const cp = ["CLOSED", "SYN-SENT"], sp: string[] = [];
  let srv: any;
  b.tcp.listen(80, (c) => {
    srv = c;
    sp.push("LISTEN", "SYN-RECEIVED", "ESTABLISHED");
    c.on("state", (s) => { sp.push(s); if (s === "CLOSE-WAIT" && plan.autoClose) c.end(); });
  }, { timeWait: 1000 });
  const c = a.tcp.connect("10.0.0.3", plan.port ?? 80, { timeWait: 1000 });
  c.on("state", (s) => cp.push(s));
  if (plan.clientEnd !== undefined) sim.at(plan.clientEnd, () => c.end());
  if (plan.serverEnd !== undefined) sim.at(plan.serverEnd, () => srv.end());
  if (plan.serverReset !== undefined) sim.at(plan.serverReset, () => srv.reset());
  sim.run({ until: 5000 });
  return { cp, sp };
}
const eq = (a: string[], b: string[]) => a.join() === b.join();
check("faol ochish va faol yopish: mijoz yo'li simulyatordagidek", () =>
  eq(walk(["active-open", "rcv-syn-ack", "app-close", "rcv-ack", "rcv-fin", "timeout"]), observed({ clientEnd: 100, autoClose: true }).cp));
check("passiv ochish va passiv yopish: server yo'li simulyatordagidek", () =>
  eq(walk(["passive-open", "rcv-syn", "rcv-ack", "rcv-fin", "app-close", "rcv-ack"]).slice(1), observed({ clientEnd: 100, autoClose: true }).sp));
check("bir vaqtda yopish: CLOSING orqali TIME-WAIT", () =>
  eq(walk(["active-open", "rcv-syn-ack", "app-close", "rcv-fin", "rcv-ack", "timeout"]), observed({ clientEnd: 100, serverEnd: 100 }).cp));
check("server birinchi yopadi: server FIN-WAIT-2'da, mijoz CLOSE-WAIT'da", () => {
  const o = observed({ serverEnd: 100 });
  return eq(walk(["passive-open", "rcv-syn", "rcv-ack", "app-close", "rcv-ack"]).slice(1), o.sp) &&
    eq(walk(["active-open", "rcv-syn-ack", "rcv-fin"]), o.cp);
});
check("RST: sinxronlangan holatda ham, SYN-SENT'da ham CLOSED", () =>
  eq(walk(["active-open", "rcv-syn-ack", "rcv-rst"]), observed({ serverReset: 100 }).cp) &&
  eq(walk(["active-open", "rcv-rst"]), ["CLOSED", "SYN-SENT", "CLOSED"]));
check("FIN-WAIT-1 + FIN bilan birga ACK: to'g'ridan-to'g'ri TIME-WAIT; LISTEN'da FIN e'tiborsiz", () =>
  eq(walk(["active-open", "rcv-syn-ack", "app-close", "rcv-fin-ack"]), ["CLOSED", "SYN-SENT", "ESTABLISHED", "FIN-WAIT-1", "TIME-WAIT"]) &&
  eq(walk(["passive-open", "rcv-fin"]), ["CLOSED", "LISTEN"]));
```

Har holat uchun diagrammani qarab chiqing: qaysi hodisa shu holatdan chiqaradi. `FIN-WAIT-1` uchta chiqishga ega, `CLOSING` va `LAST-ACK` bittadan. `rcv-rst` uchun alohida qoida: u sinxronlangan holatlardan va `SYN-SENT` dan `CLOSED` ga olib boradi.

## Qachon qo'llamaslik kerak

- **Holat nomiga qarab "muammo bor" demang.** `TIME-WAIT` va `ESTAB` ko'p bo'lishi normal yuklamada odatiy. Gap holatning *uzoq* turishi va uning *juftligida* (narigi tomonda) nima borligida.
- **`ss -a` va `netstat` ni mutlaq haqiqat deb olmang.** `CLOSED` ko'rinmaydi (TCB yo'q), `TIME-WAIT` va `SYN-RECV` yengil minisocket sifatida saqlanadi va ba'zi filtrlarda (`big` va `bucket`) alohida guruhlanadi. Ulanishlarni sanashda shu farqni bilib turing.
- **Holat mashinasini ilova mantiqiga aylantirmang.** Ilova holatni so'ramaydi, u socket hodisalarini (`connect`, `data`, `end`, `close`, `error`) oladi. Holatni bilish diagnostika uchun kerak, Node.js kodida `socket.readyState` va hodisalar yetarli (59-dars).
- **RFC diagrammasi to'liq spetsifikatsiya emas.** U RST, qayta yuborish va xato holatlarini ko'rsatmaydi. Real implementatsiyalar (Linux, modelimiz) bu yerda farq qiladi: modelda `LISTEN` ulanishga tegishli holat emas, `FIN-WAIT-2` taymeri yo'q, bir vaqtda ochish qo'llanmaydi.
- **TIME-WAIT yoki `CLOSE-WAIT` ni "tozalash" uchun sozlamalarni o'zgartirmang.** Sabab odatda ilovada yoki ulanishlarni qayta ishlatmaslikda (41-dars).

## Production'da

- Umumiy ko'rinish: `ss -s` (holat bo'yicha soni), `ss -tan state <holat>` bilan kerakli holatni filtrlash: masalan `ss -tan state syn-recv`, `ss -tan state close-wait`, `ss -tano state fin-wait-2`. Guruhlar: `state connected`, `state synchronized`. `-p` bilan jarayonni (`ss -tanp state close-wait`) ko'ring.
- Taymerlar uchun `ss -o`: `timer:(on,...,N)` da `N` qayta yuborishlar soni va u o'sib borayotgan holatlar (`SYN-SENT`, `SYN-RECV`, `FIN-WAIT-1`, `LAST-ACK`) narigi tomon javob bermayotganini bildiradi. `timer:(timewait,...)` TIME-WAIT yoki orphan FIN-WAIT-2 uchun qolgan vaqt.
- Holatlarni vaqt bo'yicha kuzating: `ss -tan | awk 'NR>1{c[$1]++} END{for(s in c) print s, c[s]}'` kabi sodda hisoblagich metrika sifatida eksport qilinadi. Normal bazadan chetga chiqish (ayniqsa `CLOSE-WAIT`, `SYN-RECV`, `SYN-SENT` o'sishi) signal.
- Narigi tomonni ham ko'ring: bir tomonda `CLOSE-WAIT` bo'lsa narigi tomonda `FIN-WAIT-2` yoki `TIME-WAIT`; yozuv umuman yo'q bo'lsa, tomon ulanishni unutgan (RST yo'qolgan yoki qayta ishga tushgan).
- `tcpdump -nn 'host <ip> and tcp[tcpflags] & (tcp-syn|tcp-fin|tcp-rst) != 0'` faqat holat o'zgartiruvchi paketlarni ko'rsatadi: handshake, yopish va RST. Ulanish aynan qaysi paketdan keyin qotib qolganini shu bilan topasiz.

## Xulosa

- TCP ulanishi chekli avtomat: 11 holat, hodisalar uch xil (ilova chaqiruvlari, kelgan flag'li segmentlar, taymerlar). `CLOSED` fiktiv holat: TCB yo'q.
- Ikki odatiy yo'l: mijoz `SYN-SENT`, `ESTABLISHED`, faol yopsa `FIN-WAIT-1`, `FIN-WAIT-2`, `TIME-WAIT`, `CLOSED`; server `LISTEN`, `SYN-RECEIVED`, `ESTABLISHED`, `CLOSE-WAIT`, `LAST-ACK`, `CLOSED`. Bir vaqtda yopish `CLOSING` orqali o'tadi, RST har holatdan ulanishni uzadi.
- Uzoq turgan holat nosozlik joyini ko'rsatadi: `SYN-SENT` (SYN javobsiz), `SYN-RECV` (uchinchi ACK yo'q), `CLOSE-WAIT` (ilova yopmagan), `LAST-ACK` va `FIN-WAIT-1` (ACK kelmayapti), `FIN-WAIT-2` (narigi ilova yopmagan), `TIME-WAIT` (ko'p yopish).
- Diagnostikada ikkala tomonni solishtiring: holatlar juft bo'lib keladi. `ss -tano state <holat>`, `ss -s` va `timer:(...)` ustuni asosiy asboblar.
- Simulyator va real ss bir xil juftliklarni beradi, lekin model soddalashtirilgan: `LISTEN` ulanish holati emas, `FIN-WAIT-2` taymeri va bir vaqtda ochish yo'q.
