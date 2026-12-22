---
n: 83
slug: grpc
title: "gRPC: HTTP/2 ustida, deadline va status"
summary: "gRPC servislararo chaqiruvlar uchun protokol: har chaqiruv bitta HTTP/2 stream'i, so'rov POST /Servis/Metod, xabarlar 5 baytli prefiks bilan (Length-Prefixed-Message) DATA frame'larida, natija esa HTTP status'ida emas, javob oxiridagi trailers'dagi grpc-status va grpc-message'da. Darsda haqiqiy grpcio chaqiruvlari ushlanadi: HEADERS va DATA baytlari, Trailers-Only xatosi, grpc-timeout va deadline tarqalishi, RST_STREAM bilan bekor qilish. Production masalalari: L4 balanslashda bitta ulanishga yopishib qolish, GOAWAY, retry va idempotentlik. Mashqda DATA bo'laklaridan xabarlarni ajratuvchi parser yoziladi."
duration: 60
sources:
  - id: grpc-http2
    note: "Requests (Call-Definition, grpc-timeout birliklari, content-type, te: trailers), Responses (Trailers-Only, Status, Status-Message), Length-Prefixed-Message (Compressed-Flag, 4 baytli uzunlik), Idempotency and Retries, HTTP2 Transport Mapping (Data Frames, Errors, GOAWAY, PING, Connection failure)"
  - id: grpc-status
    note: "status kodlari jadvali (0-16) va kutubxona qaysi holatda qaysi kodni hosil qilishi jadvali (deadline, uzilgan ulanish, xabar o'lchami, keepalive)"
  - id: rfc9113
    note: "5.1.2 (stream concurrency), 6.5.2 (SETTINGS_MAX_CONCURRENT_STREAMS), 6.8 (GOAWAY), 8.1 (HTTP xabar framing va trailers), 9.1 (ulanishni boshqarish: bitta host uchun bitta ulanish)"
quiz:
  - q: "Muvaffaqiyatli unary gRPC chaqiruvida `grpc-status: 0` qayerda keladi?"
    options:
      - "Birinchi HEADERS frame'ida, `:status 200` bilan birga, xabardan oldin"
      - "Oxirgi DATA frame'ining ichida, protobuf xabaridan keyingi baytlarda"
      - "Javob oxiridagi trailers HEADERS frame'ida keladi (END_STREAM bayrog'i bilan)"
      - "Stream oxirida server yuboradigan alohida RST_STREAM frame'ining kodida"
    answer: 2
    explain: "Javob: HEADERS (`:status 200`, `content-type`), DATA (xabar), so'ng trailers HEADERS frame'i END_STREAM bilan, unda `grpc-status`. Status OK bo'lganda ham trailers'da yuboriladi. Birinchi HEADERS'da status yo'q, chunki server natijani ishlov tugagach biladi; RST_STREAM esa framing buzilganda yoki bekor qilishda ishlatiladi."
  - q: "Serverda `GetPosition` qurilma topilmadi (NOT_FOUND). nginx access log'ida va oddiy HTTP monitoringda bu so'rov qanday ko'rinadi?"
    options:
      - "HTTP 404, chunki NOT_FOUND kodi HTTP'da aynan shunga moslab yuboriladi"
      - "HTTP 200, xatoning o'zi esa trailers'dagi `grpc-status: 5` da turadi"
      - "HTTP 500, chunki handler xato qaytardi va bu server xatosi sanaladi"
      - "Hech qanday status yozilmaydi, chunki xatoda stream RST_STREAM bilan uziladi"
    answer: 1
    explain: "gRPC xatosi HTTP/2 darajasida muvaffaqiyatli javob: `:status 200`, haqiqiy natija `grpc-status`da. Shu sababli HTTP status bo'yicha xato foizi gRPC trafigida deyarli doim 0 ko'rinadi; `grpc-status` bo'yicha taqsimotni alohida o'lchash kerak (proxy yoki servis metrikalarida)."
  - q: "DATA frame'dagi baytlar `00 00 00 01 2c ...` bilan boshlanadi. Bu nima?"
    options:
      - "Siqilmagan xabar, uzunligi 300 bayt (`00 00 01 2c`)"
      - "Siqilgan xabar, uzunligi 1 bayt, `2c` esa xabarning o'zi"
      - "HTTP/2 frame header'i: uzunligi 1 bayt, turi `2c` bo'lgan frame"
      - "`grpc-status` 0 va undan keyin 300 baytli xato tafsiloti"
    answer: 0
    explain: "Birinchi bayt Compressed-Flag (0: siqilmagan), keyingi to'rt bayt big-endian uzunlik: 0x0000012c = 300, undan keyin 300 bayt xabar. DATA frame'larining o'z header'i (9 bayt) bundan oldin, alohida keladi. Xabar bir necha DATA frame'iga bo'linishi yoki bitta frame'da bir nechta xabar bo'lishi mumkin."
  - q: "Mijoz `grpc-timeout: 250m` yubordi. Bu nimani anglatadi va server ichki servisga chaqirganda nima qilishi kerak?"
    options:
      - "Mutlaq vaqt chegarasi: ichki servisga o'sha qiymatni o'zgartirmay uzatadi"
      - "250 mikrosekund muddat: ichki servisga ham to'liq 250 mikrosekund beradi"
      - "250 minut muddat: bu faqat shu hop'ga tegishli, ichki chaqiruvga o'tmaydi"
      - "Nisbiy 250 ms: ichki chaqiruvga sarflanganini ayirib, qolganini beradi"
    answer: 3
    explain: "Birliklar: H soat, M minut, S soniya, m millisekund, u mikrosekund, n nanosekund; qiymat 8 raqamgacha. `grpc-timeout` nisbiy muddat, shuning uchun har hop o'z sarfini ayirib qolganini uzatadi (deadline tarqalishi), aks holda ichki chaqiruv zanjirning umumiy muddatidan uzoq ishlab ketadi."
  - q: "10 ta gRPC mijoz pod'i 3 ta server pod'iga L4 (TCP) load balancer orqali ulanadi. Bir server pod'i ortiqcha yuklanib qoladi. Eng ehtimolli sabab?"
    options:
      - "Har mijozning hamma chaqiruvlari bitta ulanishda o'sha bitta serverga ketadi"
      - "L4 balanslagich har gRPC chaqiruvini alohida ko'rib, tasodifiy pod'ga yuboradi"
      - "gRPC mijozi L4 balanslagich ortida ro'yxatdagi birinchi pod'gagina ulana oladi"
      - "protobuf xabarlarining hajmi turlicha, L4 esa ularni hajmiga qarab taqsimlaydi"
    answer: 0
    explain: "L4 balanslagich TCP ulanishini taqsimlaydi, ichidagi HTTP/2 stream'larni ko'rmaydi. RFC 9113 mijoz bitta host uchun bitta ulanish ochishini kutadi, gRPC esa barcha chaqiruvlarni shu ulanishda multiplekslaydi, shuning uchun ulanish tanlangan serverga 'yopishadi'. Yechim: L7 (HTTP/2 tushunadigan) balanslagich yoki mijoz tomonida balanslash."
  - q: "`DEADLINE_EXCEEDED` olgan mijoz to'lovni yaratuvchi chaqiruvni avtomatik qayta yuboradi. Nima uchun bu xavfli?"
    options:
      - "Xavfli emas: gRPC stream ID bo'yicha takroriy chaqiruvlarni serverda o'zi bostiradi"
      - "Chaqiruv serverda bajarilgan bo'lishi mumkin, gRPC esa dublikatlarni bostirmaydi"
      - "Muddat tugadi degani server hech narsa olmagan, xavf faqat ortiqcha trafikda"
      - "Qayta yuborish yangi ulanish talab qiladi, eski ulanishdagi to'lov esa yo'qoladi"
    answer: 1
    explain: "Status kodlari hujjati: holatni o'zgartiruvchi operatsiyada serverdan muvaffaqiyatli javob kechikib, muddat tugagandan keyin kelsa ham DEADLINE_EXCEEDED qaytishi mumkin. Protokol hujjati chaqiruvlar aniq belgilanmasa idempotent emas deydi va dublikat bostirish mexanizmi yo'q. Retry faqat idempotent chaqiruvlar yoki idempotency kaliti bilan."
task:
  title: "Length-Prefixed-Message ajratuvchi"
  prompt: |
    `splitMessages(buf)` funksiyasini yozing. U DATA frame'lardan yig'ilgan baytlardan to'liq kelgan gRPC xabarlarini ajratadi va `{ messages, rest }` qaytaradi.

    - Har xabar: 1 bayt Compressed-Flag (0 yoki 1), 4 bayt uzunlik (big-endian), keyin shuncha bayt xabar.
    - `messages` ichida `{ compressed: boolean, data: Uint8Array }`, baytlar kelish tartibida.
    - Oxirgi xabar to'liq kelmagan bo'lsa (header yoki tanasi yetmasa) u `messages`ga kirmaydi, uning baytlari boshidan `rest`da qoladi. Chaqiruvchi `rest`ni keyingi DATA frame baytlari oldiga qo'shadi.
    - DATA frame chegaralari xabar chegaralariga bog'liq emas: bir buferda bir necha xabar yoki xabarning bir bo'lagi bo'lishi mumkin.
    - Uzunligi 0 bo'lgan xabar to'g'ri xabar (5 baytli prefiks va bo'sh tana). Siqishni ochish va protobuf tahlili kerak emas.
  lang: ts
  starter: |
    type Msg = { compressed: boolean; data: Uint8Array };

    // DATA frame'lardan kelgan baytlarni Length-Prefixed-Message'larga ajrating:
    // 1 bayt siqish bayrog'i + 4 bayt uzunlik (big-endian) + xabar.
    // Faqat TO'LIQ kelgan xabarlarni qaytaring; oxiridagi yetib kelmagan baytlar `rest` da qoladi
    // (ular keyingi DATA frame'ning boshiga qo'shiladi).
    function splitMessages(buf: Uint8Array): { messages: Msg[]; rest: Uint8Array } {
      // TODO: Reader bilan bayrog'ni va uzunlikni o'qing; xabar to'liq bo'lmasa shu joydan boshlab hammasini rest qiling.
      return { messages: [], rest: buf };
    }

    const first = net.hex("00 00 00 00 06 0a 04 74 2d 31 37");
    const r = splitMessages(first);
    console.log(r.messages.length, "xabar,", r.messages[0] && net.toHex(r.messages[0].data, " "), "| rest:", r.rest.length);
  solution: |
    type Msg = { compressed: boolean; data: Uint8Array };

    // DATA frame'lardan kelgan baytlarni Length-Prefixed-Message'larga ajrating:
    // 1 bayt siqish bayrog'i + 4 bayt uzunlik (big-endian) + xabar.
    // Faqat TO'LIQ kelgan xabarlarni qaytaring; oxiridagi yetib kelmagan baytlar `rest` da qoladi
    // (ular keyingi DATA frame'ning boshiga qo'shiladi).
    function splitMessages(buf: Uint8Array): { messages: Msg[]; rest: Uint8Array } {
      const messages: Msg[] = [];
      const r = new net.Reader(buf);
      let start = 0;
      while (r.remaining >= 5) {
        const compressed = r.u8() === 1, len = r.u32();
        if (r.remaining < len) break; // xabar hali to'liq kelmagan
        messages.push({ compressed, data: r.take(len) });
        start = r.offset;
      }
      return { messages, rest: buf.slice(start) };
    }

    const first = net.hex("00 00 00 00 06 0a 04 74 2d 31 37");
    const r = splitMessages(first);
    console.log(r.messages.length, "xabar,", r.messages[0] && net.toHex(r.messages[0].data, " "), "| rest:", r.rest.length);
  solutionNotes: |
    - `net.Reader` bilan bayroq (`u8`) va uzunlik (`u32`, big-endian) o'qiladi; `remaining` yordamida header (5 bayt) va tana yetib kelganini tekshiramiz.
    - Yetmasa sikl to'xtaydi va oxirgi to'liq xabar tugagan joydan (`start`) boshlab hammasi `rest` bo'ladi: header yarim kelgan bo'lsa ham u tashlanmaydi, keyingi bo'lak bilan qayta o'qiladi.
    - Bu xuddi TCP oqimini xabarlarga ajratish: oqim chegarani saqlamaydi, shuning uchun "to'liq emas" holati normal va `rest` bilan hal qilinadi. Bayt-ma-bayt berilganda ham natija bir xil bo'ladi (oxirgi test).
    - Haqiqiy implementatsiya yana ikki narsani qiladi: uzunlikni maksimal xabar o'lchamiga solishtiradi (katta bo'lsa RESOURCE_EXHAUSTED, bufer to'ldirib yubormaslik uchun) va `compressed = 1` bo'lsa `grpc-encoding` bilan ochadi.
  checklist:
    - "Compressed-Flag va 4 baytli uzunlik Reader bilan o'qiladi"
    - "Bir buferdagi bir necha xabar ketma-ket ajratiladi"
    - "To'liq kelmagan xabar messages'ga kirmaydi va boshidan rest'da qoladi"
    - "Uzunligi 0 bo'lgan xabar to'g'ri qayta ishlanadi"
---

## Muammo

Telemetriya servisi ichki servislar bilan JSON ustida HTTP orqali gaplashadi. Gateway `GET /positions/t-17` ni chaqiradi, javobda JSON. Servislar ko'paydi va uchta og'riq paydo bo'ldi. Birinchisi: har servis o'z JSON sxemasini qo'lda yozadi va versiyalar mos kelmay qoladi. Ikkinchisi: sekin servis zanjirda qotib qolganda gateway hamon javob kutadi, chunki muddat (timeout) har hopda alohida va hech kim umumiy chegarani bilmaydi. Uchinchisi: xatolar HTTP status kodlariga (404, 409, 500) majburan sig'diriladi va ularning ma'nosi servisdan servisga farq qiladi.

**gRPC** shu uch masalani bitta protokolda hal qiladi: sxema `.proto` faylida, chaqiruv muddati (deadline) protokolning o'zida va xato kodlari standart. Lekin uni production'ga chiqargach yangi savollar chiqadi. Nega nginx log'ida hamma gRPC so'rovlari `200`, hatto xatolari ham? Nega 3 ta server pod'idan bittasi yuklanib, qolgani bekor turibdi? `DEADLINE_EXCEEDED` ni qayta yuborish nega xavfli? Bu dars HTTP/2 baytlariga qarab shularga javob beradi. HTTP/2 framing'ni oldingi darslardan bilasiz (77-darsda batafsil); bu yerda uning ustiga gRPC nima qo'shishiga e'tibor beramiz.

## Asosiy g'oya

gRPC yangi transport yaratmaydi: u HTTP/2 ustidagi qoidalar to'plami. Har chaqiruv bitta HTTP/2 stream'i, shuning uchun bitta TCP ulanishda yuzlab chaqiruv bir vaqtda ketadi (stream multiplekslash, 77-dars). Chaqiruv shunday ko'rinadi:

```mermaid
sequenceDiagram
    participant C as Mijoz
    participant S as Server
    C->>S: HEADERS :method POST, :path /telemetry.Tracker/GetPosition, te trailers, grpc-timeout
    C->>S: DATA (Length-Prefixed-Message) + END_STREAM
    S->>C: HEADERS :status 200, content-type application/grpc
    S->>C: DATA (Length-Prefixed-Message)
    S->>C: HEADERS trailers: grpc-status 0 + END_STREAM
```

Qoidalar qisqacha:

- **So'rov.** `:method` doim `POST`, `:path` = `/<servis>/<metod>` (masalan `/telemetry.Tracker/GetPosition`, registrga sezgir), `content-type: application/grpc` (yoki `+proto`), `te: trailers`. `te: trailers` oraliq proxy trailers'ni qo'llab-quvvatlamasa uni aniqlash uchun kerak.
- **Xabarlar.** Har xabar **Length-Prefixed-Message**: 1 bayt Compressed-Flag, 4 bayt uzunlik (big-endian), keyin xabar baytlari. Ular DATA frame'larida yuboriladi. DATA frame chegaralari xabar chegarasi bilan bog'liq emas: protokol hujjati ularning mos kelishiga tayanmaslikni aytadi.
- **Natija.** Javob HEADERS (`:status 200`), nol yoki undan ko'p xabar va oxirida **trailers** (HEADERS frame'i END_STREAM bilan) dan iborat. Natija HTTP status'ida emas, trailers'dagi `grpc-status` (raqam) va ixtiyoriy `grpc-message` (sabab matni) da. Status OK bo'lganda ham trailers'da yuboriladi.
- **Tezkor xato.** Chaqiruv darhol xato bo'lsa (masalan qurilma topilmadi), server alohida trailers yubormay, bitta HEADERS frame'ida `:status`, `content-type` va `grpc-status`ni birga yuboradi: bu **Trailers-Only** javob.
- **Muddat.** Mijoz `grpc-timeout` header'ini yuboradi: 8 raqamgacha son va birlik (`H`, `M`, `S`, `m`, `u`, `n`). Header yo'q bo'lsa server cheksiz muddat deb hisoblaydi.

Bu "unary" (bitta so'rov, bitta javob) chaqiruv. Grammatikaga ko'ra har yo'nalishda nol yoki undan ko'p xabar bo'lishi mumkin, shuning uchun server streaming, client streaming va ikki tomonlama streaming'lar ham xuddi shu HTTP/2 stream'ida ketadi, faqat xabarlar soni boshqa. Kutilgan xabarlar sonini buzish (masalan unary metodga ikkita xabar kelishi) UNIMPLEMENTED xatosiga olib keladi (status kodlari hujjati).

## Chuqurroq: status, deadline, ulanish hayoti

### Status kodlari

`grpc-status` 0 dan 16 gacha ASCII raqam (yetakchi nolsiz). Eng ko'p uchraydiganlari:

| Kod | Nomi | Qachon |
|---|---|---|
| 0 | OK | muvaffaqiyat |
| 1 | CANCELLED | mijoz chaqiruvni bekor qildi |
| 3 | INVALID_ARGUMENT | argument holatdan qat'i nazar noto'g'ri |
| 4 | DEADLINE_EXCEEDED | muddat tugadi (operatsiya bajarilgan bo'lishi ham mumkin) |
| 5 | NOT_FOUND | so'ralgan narsa yo'q |
| 7 | PERMISSION_DENIED | huquq yo'q |
| 8 | RESOURCE_EXHAUSTED | limit yoki xotira tugadi (masalan xabar sozlangan o'lchamdan katta) |
| 9 | FAILED_PRECONDITION | tizim holati operatsiyaga mos emas |
| 12 | UNIMPLEMENTED | metod yo'q yoki qo'llab-quvvatlanmaydi |
| 13 | INTERNAL | ichki xato (masalan proto'ni o'qib bo'lmadi) |
| 14 | UNAVAILABLE | servis hozir yo'q, vaqtinchalik holat, backoff bilan qayta urinish mumkin |
| 16 | UNAUTHENTICATED | autentifikatsiya ma'lumoti noto'g'ri |

To'liq ro'yxat 17 ta kod (0-16). Hujjat ba'zi kodlarni kutubxona hech qachon o'zi hosil qilmasligini ta'kidlaydi (INVALID_ARGUMENT, NOT_FOUND, FAILED_PRECONDITION va boshqalar): ularni faqat ilova qaytaradi. `grpc-message` UTF-8 matn bo'lib, foiz-kodlash (`%XX`) bilan yoziladi, shuning uchun uni o'qiganda dekodlash kerak. Xato tafsilotlari uchun `grpc-status-details-bin` (base64 bilan kodlangan proto) bor; u faqat status OK bo'lmaganda keladi.

Hujjat yana bir narsani aytadi: HTTP/2 bilan gaplashmaydigan yoki buzuq proxy'lar `200` bo'lmagan status yoki gRPC bo'lmagan `content-type` bilan javob berishi mumkin va `grpc-status` umuman bo'lmasligi mumkin. Mijoz kutubxonasi bunday holatda o'zi status hosil qilishi shart. Server esa `content-type` `application/grpc` bilan boshlanmasa 415 qaytarishi kerak, aks holda oddiy HTTP/2 mijozi gRPC xatosining `200` javobini muvaffaqiyat deb tushunib qoladi.

### Deadline va uning tarqalishi

`grpc-timeout` mutlaq vaqt emas, nisbiy muddat. Zanjirda A servisi B ni, B esa C ni chaqirsa, har hop o'ziga kelgan muddatdan sarflagan vaqtini ayirib, qolganini keyingi chaqiruvga yangi `grpc-timeout` qilib berishi kerak (deadline propagation, ko'p kutubxonalar buni kontekst orqali o'zi qiladi). Aks holda mijoz allaqachon voz kechgan ish orqa servislarda davom etadi. Status kodlari hujjati ikki holatni ajratadi: muddat tugashidan oldin javob kelmasa `DEADLINE_EXCEEDED` hosil bo'ladi (mijoz ham, server ham qo'yishi mumkin) va holatni o'zgartiruvchi operatsiyada u operatsiya aslida bajarilgan bo'lsa ham qaytishi mumkin.

### Bekor qilish, GOAWAY, PING va qayta urinish

Chaqiruvni bekor qilish yoki framing buzilishi `RST_STREAM` bilan bildiriladi: hujjatdagi moslik jadvalida `CANCEL` mijozdan kelsa chaqiruv bekor qilindi deb, serverdan kelsa `CANCELLED` deb talqin qilinadi; `REFUSED_STREAM` esa `UNAVAILABLE`ga mos: ish umuman boshlanmagan va boshqa joyga qayta yuborish mumkin.

`GOAWAY` (RFC 9113 6.8) server ulanishni yopishdan oldin yuboradi: unda oxirgi qabul qilingan stream ID bor. Mijoz undan keyingi stream'larni `UNAVAILABLE` deb hisoblab, boshqa ulanishda qayta yuborishi mumkin, qabul qilinganlarini esa tugatishga ruxsat bor. Rolling deploy'da server shu orqali chaqiruvlarni yo'qotmay o'chadi. `PING` frame'lari tirikligini tekshirish va kechikishni baholash uchun: server yuborgan PING javobsiz qolsa, serverdagi ochiq chaqiruvlar `CANCELLED`, mijoz yuborgani javobsiz qolsa mijozdagilar `UNAVAILABLE` bilan yopiladi. Aniqlanadigan ulanish uzilishida ham shunday: mijozda `UNAVAILABLE`, serverda `CANCELLED`.

Qayta urinish haqida protokol aniq: chaqiruvlar aniq belgilanmasa idempotent deb hisoblanmaydi, boshlanganini isbotlab bo'lmaydigan chaqiruv qayta yuboriladi, dublikatni bostirish mexanizmi yo'q. Status kodlari hujjati "qaysi kodda retry qilish" uchun yagona ro'yxat yo'qligini aytadi: `UNAVAILABLE` odatda backoff bilan qayta uriniladi, lekin idempotent bo'lmagan operatsiyada bu xavfsiz emas.

## Misol: haqiqiy gRPC chaqiruvlari baytlar darajasida

Hamma ushlashlar shu mashinada loopback'da (`127.0.0.1:8085`): server va mijoz Python `grpcio` (versiya 1.86.1), trafik `tcpdump -i lo` bilan yozildi. Servis `telemetry.Tracker`, metod `GetPosition`; xabarlar qo'lda yig'ilgan protobuf baytlari (maydon 1: qurilma nomi, maydon 2: raqam). Mijoz uchta chaqiruv qildi: `t-17` (muvaffaqiyatli), `t-99` (server NOT_FOUND bilan abort qiladi) va `slow` (server 1 soniya uxlaydi, mijoz `timeout=0.2`).

```bash
python3 g_cli.py
```

```text
t-17 OK 0a04742d3137102a
t-99 StatusCode.NOT_FOUND device t-99 not found
slow StatusCode.DEADLINE_EXCEEDED Deadline Exceeded
```

Birinchi qator muvaffaqiyatli javob baytlari: `0a 04 "t-17"` va `10 2a`. Uchinchi chaqiruv mijozda `DEADLINE_EXCEEDED` bilan tugadi. Endi shu ushlash tshark'da (`-d tcp.port==8085,http2` portni HTTP/2 deb o'qishni aytadi):

```bash
tshark -r grpc.pcap -d tcp.port==8085,http2 -Y http2 -o gui.column.format:"No.,%m,Time,%t,Src,%uS,Info,%i"
```

```text
    4   0.000407 8085 SETTINGS[0], WINDOW_UPDATE[0]
    5   0.000408 39910 Magic, SETTINGS[0], WINDOW_UPDATE[0]
    8   0.000527 39910 SETTINGS[0]
   10   0.000548 8085 SETTINGS[0]
   11   0.000887 39910 HEADERS[1]: POST /telemetry.Tracker/GetPosition, WINDOW_UPDATE[1], DATA[1] (GRPC) (PROTOBUF), WINDOW_UPDATE[0]
   12   0.004199 8085 PING[0]
   13   0.004336 39910 PING[0]
   14   0.005155 8085 HEADERS[1]: 200 OK, DATA[1] (GRPC) (PROTOBUF), HEADERS[1], WINDOW_UPDATE[0]
   15   0.005500 39910 PING[0]
   16   0.005626 8085 PING[0]
   17   0.005969 39910 HEADERS[3]: POST /telemetry.Tracker/GetPosition, WINDOW_UPDATE[3], DATA[3] (GRPC) (PROTOBUF), WINDOW_UPDATE[0]
   18   0.006737 8085 HEADERS[3]: 200 OK, WINDOW_UPDATE[0]
   19   0.007206 39910 HEADERS[5]: POST /telemetry.Tracker/GetPosition, WINDOW_UPDATE[5], DATA[5] (GRPC) (PROTOBUF)
   21   0.105889 8085 PING[0]
   22   0.106022 39910 PING[0]
   24   0.209587 39910 RST_STREAM[5]
```

Bitta TCP ulanish (mijoz porti 39910), ustida uchta stream: 1, 3 va 5 (mijoz ochgan stream'lar toq raqamli). Ketma-ketlik: SETTINGS almashinuvi, keyin stream 1: so'rov HEADERS + DATA (bitta TCP segmentda), javob HEADERS + DATA + trailers HEADERS. Stream 3 da server faqat bitta HEADERS yubordi (`200 OK`), xato shu frame'ning ichida, DATA yo'q. Stream 5 (slow) ning javobi yo'q: so'rovdan 202 ms o'tgach mijoz `RST_STREAM[5]` yubordi. PING frame'larni gRPC runtime'ning o'zi yuboradi (hujjatga ko'ra tirikligini tekshirish va kechikishni baholash uchun). tshark HEADERS ichidagi baytlarni HPACK bilan ochib ko'rsatadi; laboratoriyada esa xuddi shu baytlarni qo'lda o'qiymiz.

### So'rov: HEADERS va xabar

Quyidagi bayt oqimi shu ushlashning stream 1 so'rovi (mijozdan serverga, tcp.payload). HPACK'ning to'liq mexanizmi 78-darsda; bu yerda faqat indekslangan qator va Huffman'siz literal qismini o'qiymiz, chunki gRPC sarlavhalari shu shaklda keldi.

```net run
// Haqiqiy so'rov (mijoz -> server, tcpdump): HEADERS + WINDOW_UPDATE + DATA + WINDOW_UPDATE
const wire = net.hex("0000eb01040000000140053a706174681e2f74656c656d657472792e547261636b65722f476574506f736974696f6e400a3a617574686f726974790e3132372e302e302e313a383038358386400c636f6e74656e742d74797065106170706c69636174696f6e2f677270634002746508747261696c6572734014677270632d6163636570742d656e636f64696e67176964656e746974792c206465666c6174652c20677a6970400c677270632d74696d656f7574023253400a757365722d6167656e7430677270632d707974686f6e2f312e38362e3120677270632d632f35392e302e3020286c696e75783b20636874747032290000040800000000010000000500000b00010000000100000000060a04742d313700000408000000000000000005");

// HPACK'ning bu darsga kerak qismi (HPACK to'liq: 78-dars): indekslangan qator va Huffman'siz literal.
const STATIC: Record<number, string> = { 3: ":method = POST", 6: ":scheme = http", 8: ":status = 200" };
const dyn: string[] = [];
function headers(block: Uint8Array): string[] {
  const r = new net.Reader(block), out: string[] = [];
  const str = () => {
    const n = r.u8();
    if (n & 0x80) throw new Error("Huffman bu yerda yo'q");
    return net.ascii(r.take(n));
  };
  while (!r.eof) {
    const b = r.u8();
    if (b & 0x80) out.push((b & 0x7f) >= 62 ? dyn[(b & 0x7f) - 62] : STATIC[b & 0x7f]);
    else {
      const line = str() + " = " + str();
      if (b === 0x40) dyn.unshift(line); // dinamik jadvalga qo'shiladi
      out.push(line);
    }
  }
  return out;
}

for (const f of net.http2.frames(wire)) {
  console.log(`${f.typeName} stream=${f.stream} flags=0x${f.flags.toString(16)} uzunlik=${f.length}`);
  if (f.typeName === "HEADERS") for (const h of headers(f.payload)) console.log("   " + h);
  if (f.typeName === "DATA") {
    // Length-Prefixed-Message: 1 bayt siqish bayrog'i + 4 bayt uzunlik (big-endian) + xabar
    const r = new net.Reader(f.payload);
    const compressed = r.u8(), len = r.u32(), msg = r.take(len);
    console.log(`   siqilgan=${compressed} uzunlik=${len} xabar=${net.toHex(msg, " ")}`);
  }
}
```

```text
HEADERS stream=1 flags=0x4 uzunlik=235
   :path = /telemetry.Tracker/GetPosition
   :authority = 127.0.0.1:8085
   :method = POST
   :scheme = http
   content-type = application/grpc
   te = trailers
   grpc-accept-encoding = identity, deflate, gzip
   grpc-timeout = 2S
   user-agent = grpc-python/1.86.1 grpc-c/59.0.0 (linux; chttp2)
WINDOW_UPDATE stream=1 flags=0x0 uzunlik=4
DATA stream=1 flags=0x1 uzunlik=11
   siqilgan=0 uzunlik=6 xabar=0a 04 74 2d 31 37
WINDOW_UPDATE stream=0 flags=0x0 uzunlik=4
```

`:method = POST` va `:scheme = http` jadvaldan indeks bilan (`83`, `86`) keldi, qolganlari literal. Ko'rinib turibdiki: yo'l `/telemetry.Tracker/GetPosition`, `te = trailers`, `content-type = application/grpc`, `grpc-timeout = 2S` (mijoz `timeout=2.0` bergan). DATA frame'i 11 bayt: 5 baytli prefiks (`00` siqilmagan, `00 00 00 06` uzunlik) va 6 baytli protobuf xabar `0a 04 t-17`. HEADERS frame'ida END_STREAM yo'q (bayroq `0x4` = END_HEADERS), DATA frame'ida END_STREAM bor (`0x1`): so'rov shu bilan tugadi. WINDOW_UPDATE frame'lari oqim boshqaruvi (78-dars).

### Javob: trailers va Trailers-Only

Endi serverdan kelgan ikki javob: `t-17` ga javob (stream 1) va `t-99` ga (stream 3). Ikkalasi bitta ulanishda, shuning uchun HPACK dinamik jadvali umumiy: stream 3 dagi `c0` baytining ma'nosi stream 1 da qo'shilgan `content-type` qatori.

```net run
// Haqiqiy javoblar (server -> mijoz), ikki chaqiruv ketma-ket: avval t-17 (OK), keyin t-99 (NOT_FOUND).
const call1 = net.hex("00004e01040000000188400c636f6e74656e742d74797065106170706c69636174696f6e2f677270634014677270632d6163636570742d656e636f64696e67176964656e746974792c206465666c6174652c20677a697000000d00000000000100000000080a04742d3137102a00001e010500000001400b677270632d7374617475730130000c677270632d6d657373616765000000040800000000000000000b");
const call2 = net.hex("00003501050000000388c0400b677270632d7374617475730135000c677270632d6d6573736167651564657669636520742d3939206e6f7420666f756e640000040800000000000000000b");

// HPACK'ning bu darsga kerak qismi (HPACK to'liq: 78-dars): indekslangan qator va Huffman'siz literal.
const STATIC: Record<number, string> = { 3: ":method = POST", 6: ":scheme = http", 8: ":status = 200" };
const dyn: string[] = [];
function headers(block: Uint8Array): string[] {
  const r = new net.Reader(block), out: string[] = [];
  const str = () => {
    const n = r.u8();
    if (n & 0x80) throw new Error("Huffman bu yerda yo'q");
    return net.ascii(r.take(n));
  };
  while (!r.eof) {
    const b = r.u8();
    if (b & 0x80) out.push((b & 0x7f) >= 62 ? dyn[(b & 0x7f) - 62] : STATIC[b & 0x7f]);
    else {
      const line = str() + " = " + str();
      if (b === 0x40) dyn.unshift(line); // dinamik jadvalga qo'shiladi
      out.push(line);
    }
  }
  return out;
}

const FLAGS = (f: number) => [f & 1 ? "END_STREAM" : "", f & 4 ? "END_HEADERS" : ""].filter(Boolean).join("|");
// Ikkala javob bitta TCP ulanishda: dinamik jadval umumiy, shuning uchun c0 (indeks 64) ikkinchi javobda ham ishlaydi.
for (const wire of [call1, call2]) {
  for (const f of net.http2.frames(wire)) {
    if (f.typeName === "WINDOW_UPDATE") continue;
    console.log(`${f.typeName} stream=${f.stream} ${FLAGS(f.flags)}`);
    if (f.typeName === "HEADERS") for (const h of headers(f.payload)) console.log("   " + h);
    if (f.typeName === "DATA") {
      const r = new net.Reader(f.payload);
      const compressed = r.u8(), len = r.u32(), msg = r.take(len);
      console.log(`   siqilgan=${compressed} uzunlik=${len} xabar=${net.toHex(msg, " ")}`);
    }
  }
}
```

```text
HEADERS stream=1 END_HEADERS
   :status = 200
   content-type = application/grpc
   grpc-accept-encoding = identity, deflate, gzip
DATA stream=1 
   siqilgan=0 uzunlik=8 xabar=0a 04 74 2d 31 37 10 2a
HEADERS stream=1 END_STREAM|END_HEADERS
   grpc-status = 0
   grpc-message = 
HEADERS stream=3 END_STREAM|END_HEADERS
   :status = 200
   content-type = application/grpc
   grpc-status = 5
   grpc-message = device t-99 not found
```

Stream 1: HEADERS (`:status = 200`, `content-type`), DATA (xabar 8 bayt), so'ng HEADERS END_STREAM bilan: `grpc-status = 0` va bo'sh `grpc-message`. Stream 3: bitta HEADERS frame'i END_STREAM va END_HEADERS bilan, unda `:status = 200` va `grpc-status = 5`, `grpc-message = device t-99 not found`: Trailers-Only. HTTP darajasida bu `200`. Stream 1 da `content-type` indekslangan literal (`40`), stream 3 da esa bir baytlik havola, shuning uchun xatoli javob juda kichik.

### Deadline hisobi va status nomlari

`grpc-timeout` qiymatini o'qish va zanjirda qolgan muddatni hisoblash:

```net run
// grpc-timeout: 1-8 raqam + birlik (H, M, S, m, u, n). Bu NISBIY muddat, aniq vaqt emas.
const UNIT_MS: Record<string, number> = { H: 3_600_000, M: 60_000, S: 1000, m: 1, u: 0.001, n: 0.000001 };
function parseTimeout(v: string): number | null {
  const m = /^(\d{1,8})([HMSmun])$/.exec(v);
  return m ? Number(m[1]) * UNIT_MS[m[2]] : null;
}
for (const v of ["2S", "2010m", "201m", "100000000m", "5s", "1H"]) console.log(v.padEnd(11), "->", parseTimeout(v), "ms");

// Deadline propagation: har hop qolgan vaqtni keyingi chaqiruvga o'zi hisoblab beradi.
const total = 2000;
const hops = [{ name: "gateway", spent: 40 }, { name: "tracker", spent: 350 }, { name: "billing", spent: 1700 }];
let left = total;
for (const h of hops) {
  left -= h.spent;
  console.log(`${h.name.padEnd(8)} ${h.spent} ms sarfladi, keyingisiga grpc-timeout: ${left > 0 ? left + "m" : "yo'q: DEADLINE_EXCEEDED"}`);
}

// Status kodlari (grpc-status) - kuzatilgan qiymatlar
const NAMES = ["OK", "CANCELLED", "UNKNOWN", "INVALID_ARGUMENT", "DEADLINE_EXCEEDED", "NOT_FOUND", "ALREADY_EXISTS", "PERMISSION_DENIED", "RESOURCE_EXHAUSTED", "FAILED_PRECONDITION", "ABORTED", "OUT_OF_RANGE", "UNIMPLEMENTED", "INTERNAL", "UNAVAILABLE", "DATA_LOSS", "UNAUTHENTICATED"];
for (const s of [0, 5, 4]) console.log(`grpc-status ${s} = ${NAMES[s]}`);
```

```text
2S          -> 2000 ms
2010m       -> 2010 ms
201m        -> 201 ms
100000000m  -> null ms
5s          -> null ms
1H          -> 3600000 ms
gateway  40 ms sarfladi, keyingisiga grpc-timeout: 1960m
tracker  350 ms sarfladi, keyingisiga grpc-timeout: 1610m
billing  1700 ms sarfladi, keyingisiga grpc-timeout: yo'q: DEADLINE_EXCEEDED
grpc-status 0 = OK
grpc-status 5 = NOT_FOUND
grpc-status 4 = DEADLINE_EXCEEDED
```

`2S` va `201m` (mijoz `timeout=0.2` bergan, kutubxona uni `201m` qilib yubordi: aniq yozilish kutubxonaga bog'liq) oddiy millisekundlarga aylandi. 9 raqamli qiymat va kichik harfli `s` birligi noto'g'ri: hujjat 8 raqam va `H M S m u n` birliklarini belgilaydi. Zanjirda 2000 ms dan tracker 350 ms, billing esa 1700 ms sarflaganda muddat tugaydi: shu nuqtada ichki chaqiruvga uzatishga hech narsa qolmaydi va chaqiruv `DEADLINE_EXCEEDED` bilan tugashi kerak. Ushlashdagi `slow` chaqiruv shunday tugadi: mijoz muddat tugagach `RST_STREAM` yubordi, ya'ni server ishni tugatishini kutmadi.

### Mashq: xabarlarni ajratish

DATA frame chegaralari xabar chegarasiga mos kelmaydi, shuning uchun gRPC kutubxonasi kelgan baytlarni yig'adi va to'liq xabarlarni ajratadi. Shu qismni yozing. Starter bo'sh natija qaytaradi, shuning uchun ko'p testlar yiqiladi.

```net run
type Msg = { compressed: boolean; data: Uint8Array };

// DATA frame'lardan kelgan baytlarni Length-Prefixed-Message'larga ajrating:
// 1 bayt siqish bayrog'i + 4 bayt uzunlik (big-endian) + xabar.
// Faqat TO'LIQ kelgan xabarlarni qaytaring; oxiridagi yetib kelmagan baytlar `rest` da qoladi
// (ular keyingi DATA frame'ning boshiga qo'shiladi).
function splitMessages(buf: Uint8Array): { messages: Msg[]; rest: Uint8Array } {
  // TODO: Reader bilan bayrog'ni va uzunlikni o'qing; xabar to'liq bo'lmasa shu joydan boshlab hammasini rest qiling.
  return { messages: [], rest: buf };
}

const first = net.hex("00 00 00 00 06 0a 04 74 2d 31 37");
const r = splitMessages(first);
console.log(r.messages.length, "xabar,", r.messages[0] && net.toHex(r.messages[0].data, " "), "| rest:", r.rest.length);
```

```net test
const real = net.hex("00 00 00 00 06 0a 04 74 2d 31 37");
const resp = net.hex("00 00 00 00 08 0a 04 74 2d 31 37 10 2a");
const hex = (b: Uint8Array) => net.toHex(b, "");
check("haqiqiy so'rov: bitta xabar, 6 bayt, rest bo'sh", () => {
  const r = splitMessages(real);
  return r.messages.length === 1 && !r.messages[0].compressed && hex(r.messages[0].data) === "0a04742d3137" && r.rest.length === 0;
});
check("bir buferda ikki xabar (so'rov + javob)", () => {
  const r = splitMessages(net.concat(real, resp));
  return r.messages.length === 2 && hex(r.messages[1].data) === "0a04742d3137102a" && r.rest.length === 0;
});
check("siqish bayrog'i 1 va bo'sh xabar (uzunlik 0)", () => {
  const r = splitMessages(net.concat(net.hex("01 00 00 00 02 aa bb"), net.hex("00 00 00 00 00")));
  return r.messages.length === 2 && r.messages[0].compressed && r.messages[0].data.length === 2 && !r.messages[1].compressed && r.messages[1].data.length === 0;
});
check("to'liq kelmagan xabar: 3 bayt header, keyin 9 bayt xabar", () => {
  const a = splitMessages(real.slice(0, 3));
  const b = splitMessages(real.slice(0, 9));
  return a.messages.length === 0 && a.rest.length === 3 && b.messages.length === 0 && b.rest.length === 9;
});
check("bitta xabar va keyingisining boshi: rest keyingi frame bilan birlashadi", () => {
  const stream = net.concat(real, resp);
  const a = splitMessages(stream.slice(0, 15)); // 11 + 4 bayt
  const b = splitMessages(net.concat(a.rest, stream.slice(15)));
  return a.messages.length === 1 && a.rest.length === 4 && b.messages.length === 1 && hex(b.messages[0].data) === "0a04742d3137102a" && b.rest.length === 0;
});
check("bayt-ma-bayt kelganda ham ikkala xabar tiklanadi", () => {
  const stream = net.concat(real, resp);
  let rest: Uint8Array = new Uint8Array(0), got = 0;
  for (const x of stream) {
    const r = splitMessages(net.concat(rest, Uint8Array.of(x)));
    got += r.messages.length;
    rest = r.rest;
  }
  return got === 2 && rest.length === 0;
});
```

Testlar yuqoridagi haqiqiy so'rov va javob baytlarini, bir buferdagi ikki xabarni, siqilgan va bo'sh xabarni, yarim kelgan header va tanani hamda baytma-bayt oqimni sinaydi.

## Qachon qo'llamaslik kerak

- **Tashqi, ommaviy API.** `curl` bilan chaqirib, brauzer DevTools'da ko'rib, HTTP kesh va CDN bilan ishlatadigan API uchun oddiy HTTP va JSON qulay. gRPC'da xabar binary, `Content-Type` `application/grpc`, trailers talab qilinadi: buni bilmaydigan proxy yoki vosita bilan ishlamaydi (shu sababli `te: trailers` header'i bor).
- **L4 balanslagichni yetarli deb o'ylash.** gRPC bitta uzoq yashovchi HTTP/2 ulanishida ko'p chaqiruvni multiplekslaydi, L4 esa ulanishni bir marta taqsimlaydi. Natijada yangi chaqiruvlar emas, ulanishlar taqsimlanadi va bitta server yuklanib qolishi mumkin (92-darsda batafsil).
- **Muddatsiz chaqiruv.** `grpc-timeout` bo'lmasa server cheksiz muddat deb hisoblaydi. Har chaqiruvga aniq deadline qo'ymaslik, qotgan chaqiruvlar to'planib stream'lar va xotira tugashiga olib keladi.
- **Har xatoni qayta urinish.** `DEADLINE_EXCEEDED` yoki ulanish uzilishidan keyin idempotent bo'lmagan chaqiruvni (to'lov, buyurtma yaratish) avtomatik qayta yuborish dublikat hosil qiladi.
- **"HTTP 200 = hammasi yaxshi".** gRPC'da xato ham `200` bilan keladi. HTTP status bo'yicha monitoring xatolarni ko'rmaydi.
- **Katta fayllarni bitta xabarda yuborish.** Xabar o'lchamiga sozlangan chegara bor, oshsa `RESOURCE_EXHAUSTED`. Katta ma'lumotni oqim (stream) shaklida bo'laklab yuborish kerak.

## Production'da

- **Metrikalar `grpc-status` bo'yicha.** Har servis va metod uchun status kodlari taqsimoti, `DEADLINE_EXCEEDED` va `UNAVAILABLE` ulushi. nginx yoki HAProxy access log'ida status `200` bo'ladi: log'ga `grpc-status` trailers'ini qo'shadigan sozlama yoki servis metrikasi kerak. HAProxy hujjatida gRPC so'rov tanasidan protobuf maydonini oladigan `ungrpc` sample fetch'i ham bor.
- **Har chaqiruvga deadline.** Mijoz default timeout qo'ysin va zanjirda tarqatsin. Qiymatni zanjirdagi eng sekin to'g'ri javob vaqtidan emas, foydalanuvchi kutishi mumkin bo'lgan umumiy chegaradan boshlab belgilang.
- **Retry siyosati.** Faqat idempotent chaqiruvlar yoki idempotency kaliti bor chaqiruvlar uchun, `UNAVAILABLE` da backoff va jitter bilan, umumiy deadline ichida. Yuqorida aytilganidek, kodlar ro'yxati ilovaga bog'liq.
- **Balanslash.** `ss -tn state established '( dport = :8085 )'` bilan mijoz pod'idan serverga nechta TCP ulanish borligini ko'ring: bitta ulanish va ko'p chaqiruv L4 balanslagich orqasida muammo belgisi. Yechim: HTTP/2 stream'larini taqsimlaydigan L7 proxy (93-dars) yoki mijoz tomonida balanslash.
- **Rolling deploy.** Server o'chishdan oldin GOAWAY yuborsin va ochiq chaqiruvlarni tugatsin; mijoz `UNAVAILABLE` ni yangi ulanishda qayta uriniladigan holat deb ko'rsin. Ulanish uzilganda va keepalive PING javobsiz qolganda ham `UNAVAILABLE` chiqadi.
- **Nosozlikni topish.** `tshark -r fayl.pcap -d tcp.port==PORT,http2 -Y http2` stream'lar, RST_STREAM va GOAWAY ni ko'rsatadi; TLS bo'lsa kalit log fayli kerak (99-dars). Sarlavha hajmi uchun hujjat 8 KiB default'ni tavsiya qiladi: katta metadata (token, trace) shu chegaradan oshmasin.

## Xulosa

- gRPC HTTP/2 ustidagi qoidalar to'plami: chaqiruv = bitta stream, `POST /Servis/Metod`, `content-type: application/grpc`, `te: trailers`.
- Xabar Length-Prefixed-Message: 1 bayt Compressed-Flag, 4 bayt uzunlik, xabar. DATA frame chegaralari xabar chegarasiga mos kelmaydi: parser bayt yig'ib, to'liq xabarlarni ajratadi.
- Natija trailers'dagi `grpc-status` va `grpc-message` da; HTTP status deyarli doim `200`. Tezkor xato Trailers-Only javob bilan keladi. Monitoringni `grpc-status` bo'yicha qiling.
- `grpc-timeout` nisbiy muddat: har hop sarfini ayirib qolganini uzatadi. Har chaqiruvga deadline qo'ying, aks holda server cheksiz kutadi.
- `DEADLINE_EXCEEDED` va `UNAVAILABLE` da chaqiruv bajarilgan bo'lishi mumkin; chaqiruvlar idempotent deb hisoblanmaydi, retry'ni ongli sozlang.
- Uzoq yashovchi bitta ulanish tufayli L4 balanslagich noteng taqsimlashi mumkin; L7 balanslash, GOAWAY bilan graceful o'chirish va ulanishlar sonini kuzatish kerak.
