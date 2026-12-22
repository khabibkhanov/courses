---
n: 82
slug: websocket-sse
title: "WebSocket va SSE: upgrade va framing"
summary: "Server mijozga o'zi ma'lumot yuborishi kerak bo'lganda HTTP'ning so'rov-javob modeli yetmaydi. WebSocket HTTP/1.1 Upgrade bilan ulanishni ikki tomonlama frame oqimiga aylantiradi: Sec-WebSocket-Key va Accept hisobi, frame tuzilishi (FIN, opcode, 7/16/64 bitli uzunlik), mijoz frame'larini majburiy maskalash, ping/pong va close kodlari, RFC 8441 bilan HTTP/2 ustida. SSE esa oddiy HTTP javobi bo'lib, text/event-stream formatida server'dan mijozga oqim yuboradi va Last-Event-ID bilan qayta ulanadi. Darsda haqiqiy handshake va frame baytlari ushlanadi, maska va SSE parseri yoziladi, mashqda WebSocket frame o'qiladi."
duration: 60
sources:
  - id: rfc6455
    note: "1.3 va 4.2.2 (opening handshake, Sec-WebSocket-Accept), 5.1 va 5.3 (mijoz maskalashi majburiy, server maskalamaydi), 5.2 (frame tuzilishi, uzunlik 126/127, minimal kodlash), 5.5 (control frame'lar, 125 bayt), 7.4.1 (close kodlari), 10.2 (Origin), 10.3 (maskalash sababi)"
  - id: whatwg-sse
    note: "9.2 (EventSource): text/event-stream, qatorlarni ajratish, field qoidalari (data, event, id, retry), izoh qatori, tugallanmagan voqea tashlanishi, Last-Event-ID bilan qayta ulanish, 204 qayta ulanishni to'xtatadi, ulanishlar soni cheklovi haqida eslatma"
  - id: rfc8441
    note: "3 va 4 (SETTINGS_ENABLE_CONNECT_PROTOCOL, :protocol bilan kengaytirilgan CONNECT), 5 (WebSocket'ni HTTP/2 stream'ida ishlatish)"
  - id: rfc9220
    note: "SETTINGS_ENABLE_CONNECT_PROTOCOL HTTP/3 da (3-bo'lim, qiymati 0x08)"
quiz:
  - q: "Mijoz serverga `81 85 70 62 65 36 18 07 09 5a 1f` yubordi. Bu nima?"
    options:
      - "Binary frame, payload 133 bayt: `85` baytining o'zi uzunlikni bildiradi"
      - "FIN=1 matn frame'i, MASK=1, uzunlik 5; maska ochilgach payload `hello` bo'ladi"
      - "Ping frame'i: keyingi to'rt bayt ping identifikatori, `18 07 09 5a 1f` esa payload"
      - "Continuation frame'i: fragmentlangan xabar 5 bo'lakdan iborat, bu ulardan biri"
    answer: 1
    explain: "Birinchi bayt 0x81: FIN=1, RSV=000, opcode 1 (text). Ikkinchi bayt 0x85: yuqori bit MASK=1, past 7 bit 5 (uzunlik). Keyingi 4 bayt mask kaliti, undan keyin 5 bayt maskalangan payload: `18 ^ 70 = 68 ('h')`, `07 ^ 62 = 65 ('e')` va hokazo. Binary opcode 2, ping 9, continuation 0 bo'lardi; 0x85 uzunlik emas, MASK bitini ham ichiga oladi."
  - q: "WebSocket serveri mijozdan maskalanmagan (MASK=0) frame oldi. RFC 6455 bo'yicha u nima qilishi kerak?"
    options:
      - "Frame'ni qabul qiladi: TLS ustida maskalash ixtiyoriy, chunki baytlar shifrlangan"
      - "Frame'ni e'tiborsiz tashlab, ulanishni ochiq qoldiradi va keyingisini kutadi"
      - "Mijozga 1003 kodli Ping yuborib, o'sha frame'ni maska bilan qayta so'raydi"
      - "Ulanishni yopadi, 1002 (protocol error) kodli Close yuborishi mumkin"
    answer: 3
    explain: "Mijoz barcha frame'larini maskalashi shart (TLS bo'lsa ham), server esa maskalanmagan frame olsa ulanishni yopishi kerak. Server o'z frame'larini maskalamaydi, mijoz maskalangan frame ko'rsa u ham ulanishni yopadi. Maska maxfiylik uchun emas: oraliq proxy'lar yuboruvchi tanlay oladigan baytlarni HTTP deb tushunib, kesh buzilishiga yo'l qo'ymaslik uchun."
  - q: "Server frame'i `82 7e 01 2c ...` bilan boshlanadi. Payload necha bayt va nega?"
    options:
      - "300 bayt: `7e` (126) uzunlik keyingi 2 baytda ekanini aytadi, ya'ni `01 2c`"
      - "126 bayt: `7e` uzunlikning o'zi, `01 2c` esa payload'ning dastlabki baytlari"
      - "32257 bayt: `7e 01` birgalikda 16 bitli uzunlik, `2c` payload boshlanishi"
      - "300 bayt, lekin `01 2c` dan keyin avval 4 baytli mask kaliti keladi"
    answer: 0
    explain: "7 bitli uzunlik 0-125 bo'lsa o'sha payload uzunligi. 126 qiymati 16 bitli uzunlik keyingi ikki baytda ekanini bildiradi (`01 2c` = 300), 127 esa 8 baytli uzunlikni. Minimal kodlash shart: 300 ni 127 bilan yozish mumkin emas. Mask kaliti faqat MASK=1 bo'lganda (mijozdan serverga) keladi, serverdan kelgan frame'da yo'q."
  - q: "SSE ulanishi uzildi. Brauzerning EventSource'i qayta ulanganda serverga nima yuboradi va qancha kutadi?"
    options:
      - "Hech narsa: server har bir mijozga qaysi voqeani yuborganini o'zi eslab turadi"
      - "`Range` header'ida olingan baytlar sonini; har doim 1 soniya kutib ulanadi"
      - "`Last-Event-ID` header'ida oxirgi `id:` ni; `retry:` yoki default vaqt kutadi"
      - "`Sec-WebSocket-Key` header'ini, chunki SSE ham upgrade qiladi; darhol ulanadi"
    answer: 2
    explain: "SSE'da holatni mijoz tomonida `id` saqlaydi: `id:` bilan kelgan oxirgi qiymat qayta ulanishda `Last-Event-ID` header'iga qo'yiladi, server undan keyingi voqealarni qayta yuboradi. `retry:` maydoni kutish vaqtini (faqat raqamlar, millisekund) belgilaydi. Server holat saqlamaydi, SSE esa upgrade qilmaydi: u oddiy HTTP javobi."
  - q: "Load balancer 60 soniya jim turgan ulanishni uzadi, WebSocket'ingiz esa vaqti-vaqti bilan uziladi. Eng to'g'ri yechim qaysi?"
    options:
      - "Hech narsani o'zgartirmaslik: mijoz har uzilganda qayta ulanishi yetarli bo'ladi"
      - "Server idle timeout'dan qisqaroq oraliqda Ping yuboradi, mijoz esa Pong qaytaradi"
      - "Data frame o'lchamini oshirish: katta frame ulanishni uzoqroq faol ushlab turadi"
      - "Mask kalitini har frame'da almashtirish: balanslagich buni yangi faollik deb biladi"
    answer: 1
    explain: "Idle timeout oraliq qurilma'ning sozlamasi: ulanishda trafik bo'lmasa u uziladi. Ping (opcode 9) va Pong (opcode 10, payload'ni aynan qaytaradi) heartbeat vazifasini bajaradi: trafik hosil qiladi va ikkinchi uchi tirikligini tekshiradi. Interval timeout'dan qisqa bo'lishi kerak. Frame o'lchami yoki mask kaliti idle timeout'ga ta'sir qilmaydi."
  - q: "Serverdan mijozga faqat telemetriya voqealari oqadi, mijoz hech narsa yubormaydi, qayta ulanish va yo'qolgan voqealarni tiklash kerak, trafik oddiy HTTP proxy'lardan o'tadi. Qaysi texnologiya mosroq?"
    options:
      - "Har soniyada polling: qayta ulanish muammosi yo'q, eski voqealar o'zi tiklanadi"
      - "gRPC server streaming: brauzerning o'zidan proxy'siz to'g'ridan-to'g'ri ishlaydi"
      - "WebSocket: uzilgan joydan tiklash va qayta ulanish protokolning o'ziga kiritilgan"
      - "SSE: oddiy HTTP javobi, avtomatik qayta ulanish va `Last-Event-ID` o'zida tayyor"
    answer: 3
    explain: "Bir tomonlama oqimda SSE soddaroq: upgrade yo'q, oddiy HTTP javobi, qayta ulanish va `Last-Event-ID` EventSource ichida. WebSocket ikki tomonlama kanal kerak bo'lganda (chat, o'yin, bir so'rovda ham, javobda ham oqim) mos, lekin qayta ulanish va tiklashni o'zingiz yozasiz. Polling samarasiz, gRPC (83-dars) brauzerdan to'g'ridan-to'g'ri ishlamaydi."
  - q: "Brauzer kiritilgan `Origin: https://evil.example.org` bilan `wss://api.example.com/telemetry` ga handshake yubordi. Serveringiz faqat `https://app.example.com` ga mo'ljallangan. Nima qilish kerak?"
    options:
      - "Cookie to'g'ri bo'lsa ruxsat berish: u foydalanuvchi niyatini isbotlaydi"
      - "Origin'ni e'tiborsiz qoldirish: WebSocket'ga same-origin policy o'zi qo'llanadi"
      - "Origin'ni tekshirib, kutilmagan bo'lsa handshake'ga 403 bilan javob berish"
      - "101 qaytarib, CORS header'lari orqali brauzerning o'zi bloklashini kutish"
    answer: 2
    explain: "RFC 6455 10.2: faqat ma'lum saytlar uchun mo'ljallangan server `Origin` ni tekshirishi va yoqmasa 403 qaytarishi kerak. Brauzer cookie'lari WebSocket handshake'iga ham ketadi, shuning uchun begona sayt JavaScript'i foydalanuvchi nomidan ulana oladi. `Origin` brauzerlarni himoya qiladi (JavaScript uni soxtalashtira olmaydi), bu boshqa mijozlarning ulanishini taqiqlamaydi."
task:
  title: "WebSocket frame parseri"
  prompt: |
    `parseFrame(b)` funksiyasini yozing. U baytlar boshidagi bitta WebSocket frame'ini o'qiydi va `{ fin, opcode, masked, payload, size }` qaytaradi.

    - 1-bayt: yuqori bit `FIN`, past 4 bit `opcode`. 2-bayt: yuqori bit `MASK`, past 7 bit uzunlik.
    - Uzunlik 126 bo'lsa haqiqiy uzunlik keyingi 2 baytda (big-endian), 127 bo'lsa keyingi 8 baytda.
    - `MASK = 1` bo'lsa uzunlikdan keyin 4 baytli mask kaliti keladi, payload'ning i-baytini `key[i % 4]` bilan XOR qiling. `payload` doim ochilgan (maskasiz) baytlar bo'lsin.
    - `size` - frame egallagan jami bayt (header, uzunlik, mask kaliti va payload). Baytlar frame uchun yetmasa `null` qaytaring.
    - Matn yoki UTF-8 tekshiruvi, fragmentlarni yig'ish va extension'lar (RSV) kerak emas.
  lang: ts
  starter: |
    type Frame = { fin: boolean; opcode: number; masked: boolean; payload: Uint8Array; size: number };

    // WebSocket frame'ini o'qing. Baytlar yetmasa null qaytaring (qolgani keyingi TCP segmentda keladi).
    // size - frame ishg'ol qilgan jami bayt (header + mask kaliti + payload): shu bilan oqimni keyingi frame'ga siljitamiz.
    function parseFrame(b: Uint8Array): Frame | null {
      // TODO: FIN va opcode (1-bayt), MASK bayrog'i va 7 bitli uzunlik (2-bayt), 126/127 bo'lsa kengaytirilgan
      // uzunlik, mask kaliti (4 bayt, faqat MASK=1 da) va payload'ni mask bilan XOR qilish.
      return null;
    }

    const hello = net.hex("8185706265361807095a1f");
    const f = parseFrame(hello);
    console.log(f && { fin: f.fin, opcode: f.opcode, masked: f.masked, text: net.ascii(f.payload), size: f.size });
  solution: |
    type Frame = { fin: boolean; opcode: number; masked: boolean; payload: Uint8Array; size: number };

    // WebSocket frame'ini o'qiydi. Baytlar yetmasa null qaytaradi (qolgani keyingi TCP segmentda keladi).
    // size - frame ishg'ol qilgan jami bayt, shu bilan oqimni keyingi frame'ga siljitish mumkin.
    function parseFrame(b: Uint8Array): Frame | null {
      if (b.length < 2) return null;
      const fin = !!(b[0] & 0x80), opcode = b[0] & 0x0f, masked = !!(b[1] & 0x80);
      let len = b[1] & 0x7f, pos = 2;
      if (len === 126) {
        if (b.length < 4) return null;
        len = (b[2] << 8) | b[3];
        pos = 4;
      } else if (len === 127) {
        if (b.length < 10) return null;
        len = Number(new net.Reader(b, 2).u64());
        pos = 10;
      }
      const key = masked ? b.slice(pos, pos + 4) : null;
      if (masked) pos += 4;
      if (b.length < pos + len) return null;
      let payload = b.slice(pos, pos + len);
      if (key) payload = payload.map((x, i) => x ^ key[i % 4]);
      return { fin, opcode, masked, payload, size: pos + len };
    }

    const hello = net.hex("8185706265361807095a1f");
    const f = parseFrame(hello);
    console.log(f && { fin: f.fin, opcode: f.opcode, masked: f.masked, text: net.ascii(f.payload), size: f.size });
  solutionNotes: |
    - Birinchi ikki bayt hamma narsani aytadi: `b[0] & 0x80` FIN, `b[0] & 0x0f` opcode, `b[1] & 0x80` MASK, `b[1] & 0x7f` uzunlik yoki 126/127 belgisi.
    - 126 va 127 uzunlik keyingi baytlarda: 2 va 8 bayt. `net.Reader.u64()` `bigint` qaytaradi, shuning uchun `Number(...)`; haqiqiy dasturda 2^53 dan katta uzunlikni rad etish kerak (1009 yoki ulanishni yopish).
    - Mask kaliti faqat `MASK = 1` da bor. Kalit uzunlikdan keyin turadi, payload undan keyin: `pos` ni shu tartibda siljitamiz. XOR operatsiyasi o'ziga teskari, shuning uchun bir xil funksiya maskalaydi ham, ochadi ham.
    - TCP bayt oqimi, frame chegaralarini saqlamaydi: baytlar yetmasa `null` va keyingi segmentni kutish kerak. `size` bilan oqimni siljitib, bir segmentdagi bir necha frame'ni ketma-ket o'qish mumkin.
    - Haqiqiy server ham xuddi shunday tekshiradi: yig'ilayotgan xabar uchun maksimal o'lcham chegarasi bo'lishi shart, aks holda bitta frame'dagi 127-uzunlik xotirani to'ldiradi.
  checklist:
    - "FIN, opcode, MASK va 7 bitli uzunlik birinchi ikki baytdan o'qiladi"
    - "126 va 127 uzunliklar 2 va 8 baytdan o'qiladi"
    - "Mask kaliti faqat MASK=1 bo'lganda o'qiladi va payload XOR bilan ochiladi"
    - "Baytlar yetmasa null qaytariladi, size jami baytga teng"
---

## Muammo

Telemetriya paneli GPS trekerlarning joylashuvini ko'rsatadi. Dastlab panel har soniyada `GET /positions` ni so'raydi (polling). Trekerlar 5000 ta bo'lganda bu soniyasiga minglab foydasiz so'rovlar: aksariyat javoblar "o'zgarish yo'q". Backend dasturchi sifatida siz buni teskari qilmoqchisiz: yangi pozitsiya paydo bo'lganda server o'zi yuborsin. HTTP'da server so'rovsiz javob yubora olmaydi, lekin ikki yo'l bor: javobni yopmay oqim sifatida davom ettirish (SSE) yoki ulanishni HTTP'dan boshqa protokolga o'tkazish (WebSocket).

Ikkalasi ham ishga tushgach, yangi savollar chiqadi. Load balancer'dan keyin ulanish har 60 soniyada uziladi. Mijoz uzilgandan keyin voqealarni qanday tiklaydi? Nega WebSocket'ni oddiy `curl` bilan o'qib bo'lmaydi va nega xuddi shu ulanishda mijoz frame'lari "tasodifiy" ko'rinadigan baytlar bilan keladi? Bu dars shu savollarga baytlar darajasida javob beradi.

## Asosiy g'oya

### WebSocket: Upgrade va frame oqimi

**WebSocket** (RFC 6455) HTTP/1.1 so'rovi bilan boshlanadi. Mijoz oddiy `GET` yuboradi va ulanishni boshqa protokolga o'tkazishni so'raydi (`Upgrade: websocket`, `Connection: Upgrade`). Server rozi bo'lsa `101 Switching Protocols` qaytaradi va shu TCP ulanishda HTTP tugaydi, ikki tomonlama WebSocket frame'lari boshlanadi. Handshake'ni HTTP qilishning sababi: u mavjud 80 va 443 portlar, proxy'lar, cookie va `Origin` bilan ishlaydi.

Handshake'da ikki maxsus header bor. Mijoz tasodifiy 16 baytli qiymatni base64 qilib `Sec-WebSocket-Key` ga qo'yadi. Server uni qat'iy GUID bilan (`258EAFA5-E914-47DA-95CA-C5AB0DC85B11`) birlashtiradi, SHA-1 hisoblaydi va base64 qilib `Sec-WebSocket-Accept` da qaytaradi (4.2.2). Maqsad kriptografik himoya emas, "bu server WebSocket'ni tushunadi" degan isbot: oddiy HTTP server yoki kesh tasodifan 101 qaytarib yuborolmaydi. `Sec-WebSocket-Version: 13` versiyani, `Sec-WebSocket-Extensions` esa ixtiyoriy kengaytmalarni (masalan `permessage-deflate` siqish) kelishadi.

```mermaid
sequenceDiagram
    participant C as Mijoz
    participant S as Server
    C->>S: GET /telemetry, Upgrade: websocket, Sec-WebSocket-Key
    S->>C: 101 Switching Protocols, Sec-WebSocket-Accept
    C->>S: Text frame (maskalangan)
    S->>C: Text frame
    S->>C: Ping
    C->>S: Pong (payload aynan qaytariladi)
    S->>C: Close 1000
    C->>S: Close
```

### SSE: HTTP javobi sifatida oqim

**Server-Sent Events** (SSE, WHATWG HTML 9.2) ancha oddiy: mijoz oddiy `GET` yuboradi, server `Content-Type: text/event-stream` bilan javob beradi va javobni yopmasdan matn yuborishda davom etadi. Brauzerda `EventSource` bu oqimni o'zi o'qiydi, voqealarga bo'ladi va uzilsa o'zi qayta ulanadi. Upgrade yo'q, maxsus protokol yo'q: oraliq qurilma'lar uni uzoq davom etayotgan oddiy HTTP javobi deb ko'radi. Cheklov: ma'lumot faqat serverdan mijozga ketadi va matn (UTF-8) shaklida.

### Qaysi birini tanlash

| Mezon | WebSocket | SSE |
|---|---|---|
| Yo'nalish | ikki tomonlama | server -> mijoz |
| Transport | HTTP/1.1 Upgrade, keyin o'z frame'lari | oddiy HTTP javobi |
| Ma'lumot | matn va binary | faqat matn (UTF-8) |
| Qayta ulanish | o'zingiz yozasiz | `EventSource`da tayyor, `Last-Event-ID` bilan |
| Proxy bilan | `Upgrade` ni o'tkazishi kerak | oddiy javob, lekin bufer o'chirilishi kerak |

## Chuqurroq: frame, close, SSE formati

### WebSocket frame

| Maydon | Hajm | Ma'no |
|---|---|---|
| FIN | 1 bit | xabarning oxirgi frame'i |
| RSV1-3 | 3 bit | extension kelishilmagan bo'lsa 0 bo'lishi shart |
| opcode | 4 bit | 0 continuation, 1 text, 2 binary, 8 close, 9 ping, 10 pong |
| MASK | 1 bit | mijozdan serverga doim 1 |
| payload uzunligi | 7 bit | 0-125 haqiqiy uzunlik, 126: keyingi 2 bayt, 127: keyingi 8 bayt |
| mask kaliti | 4 bayt | faqat MASK=1 da |
| payload | uzunlik bo'yicha | MASK=1 da `payload[i] ^ key[i % 4]` |

Uzunlik doim eng qisqa shaklda yoziladi (RFC 6455 5.2). Katta xabar bir necha frame'ga bo'linishi mumkin: birinchisi text yoki binary opcode bilan, keyingilari `continuation` (0), oxirgisi FIN=1 bilan. Control frame'lar (close, ping, pong) 125 baytdan oshmaydi va bo'linmaydi (5.5), shuning uchun ular katta xabar oralig'iga qo'shilib kela oladi.

**Maskalash.** Mijoz hamma frame'ini maskalaydi (TLS bo'lsa ham), server maskalamaydi. Server maskalanmagan frame ko'rsa ulanishni yopadi (1002 yuborishi mumkin), mijoz maskalangan frame ko'rsa ham yopadi (5.1). Mask kaliti har frame uchun kuchli tasodifiy manbadan olinadi. Bu shifrlash emas: kalit frame ichida ochiq. Maqsad 10.3-bo'limda: oraliq proxy'lar mijoz tanlay oladigan baytlarni HTTP deb tushunib, keshni buzishining oldini olish. Maxfiylik uchun TLS (`wss://`).

**Ping va pong.** Ping (opcode 9) javobga Pong (opcode 10) so'raydi, Pong Ping'ning payload'ini aynan qaytaradi. Ular heartbeat uchun ishlatiladi: ulanish tirik ekanini tekshiradi va idle timeout'ni oldini oladi.

**Close.** Close frame payload'i 2 baytli kod va ixtiyoriy UTF-8 sabab. Asosiy kodlar: 1000 normal yopilish, 1001 "ketyapman" (server o'chadi yoki sahifa yopildi), 1002 protokol xatosi, 1003 qabul qilinmaydigan ma'lumot turi, 1007 mos kelmaydigan ma'lumot (masalan text frame'da noto'g'ri UTF-8), 1008 siyosat buzilishi, 1009 xabar juda katta, 1010 kutilgan extension yo'q. 1005 va 1006 faqat ilovaga "kod yo'q" yoki "g'ayritabiiy yopilish" ni bildirish uchun ajratilgan: ularni Close frame'ida yuborib bo'lmaydi (7.4.1). Yopish ikki bosqichli: bir tomon Close yuboradi, ikkinchisi Close bilan javob beradi, keyin TCP yopiladi.

### HTTP/2 ustida WebSocket (RFC 8441)

HTTP/2 da ulanishni "upgrade" qilib bo'lmaydi (ulanish ko'p stream uchun umumiy). RFC 8441 bu muammoni hal qiladi: server `SETTINGS_ENABLE_CONNECT_PROTOCOL = 1` (identifikator 8) e'lon qiladi, mijoz esa **extended CONNECT** yuboradi: `:method CONNECT`, `:protocol websocket`, shuningdek `:scheme`, `:path` va `:authority`. Javob 2xx bo'lsa shu stream'ning o'zi WebSocket tunneliga aylanadi va frame'lar HTTP/2 DATA frame'lari ichida ketadi; boshqa stream'lar ta'sirlanmaydi. Bu HTTP/2 da bitta ulanish ichida ko'p WebSocket va oddiy so'rovlarni aralashtirish imkonini beradi. HTTP/3 uchun ham shunday sozlama bor (RFC 9220: 81-darsdagi real SETTINGS frame'ida ham 8-identifikator ko'rindi).

### SSE oqim formati

Oqim UTF-8 matn, qatorlar CRLF, LF yoki CR bilan tugaydi. Har qator `maydon: qiymat` (qiymat boshidagi bitta bo'shliq tashlanadi), ikki nuqta bilan boshlangan qator izoh (ko'pincha keepalive uchun), bo'sh qator esa voqeani yuboradi.

| Maydon | Vazifa |
|---|---|
| `data` | voqea tanasi; bir necha `data` qatori `\n` bilan birlashtiriladi |
| `event` | voqea turi, bo'lmasa `message` |
| `id` | oxirgi voqea ID'si (qayta ulanishda `Last-Event-ID` ga ketadi); NUL belgisi bo'lsa e'tiborsiz |
| `retry` | qayta ulanish kutish vaqti, millisekund, faqat raqamlar |

Bo'sh qator kelmasdan oqim uzilsa, tugallanmagan voqea yuborilmaydi va tashlanadi. Javob statusi 200 bo'lmasa yoki `Content-Type` `text/event-stream` bo'lmasa, qayta ulanish bo'lmaydi; 204 javobi mijozga qayta ulanishni to'xtatishni aytadi. HTTP/1.1 da brauzer bitta domenga ulanishlar sonini cheklaydi va har ochiq `EventSource` bittasini band qiladi (spetsifikatsiya buni authoring eslatmasida ogohlantiradi, aniq son bermaydi); HTTP/2 da ulanishlar bitta TCP'da multiplekslanadi (77-dars).

## Misol: handshake, frame'lar, SSE

Hamma ushlashlar shu mashinada loopback'da: server Python `websockets`, mijoz Node.js 22 ning global `WebSocket` klienti, trafik `tcpdump -i lo` bilan yozildi va `tshark` bilan ochildi.

### Opening handshake

```bash
tshark -r ws.pcap -d tcp.port==8082,http -Y 'frame.number==4 || frame.number==6' -T fields -e tcp.payload |
  python3 -c "import sys; [sys.stdout.write(bytes.fromhex(l.strip()).decode().replace('\r','')) for l in sys.stdin]"
```

```text
GET /telemetry HTTP/1.1
host: 127.0.0.1:8082
connection: upgrade
upgrade: websocket
sec-websocket-key: A2zUBkmTMIXYIBjaFTJLvw==
sec-websocket-version: 13
sec-websocket-extensions: permessage-deflate; client_max_window_bits
accept: */*
accept-language: *
sec-fetch-mode: websocket
user-agent: node
pragma: no-cache
cache-control: no-cache
accept-encoding: gzip, deflate

HTTP/1.1 101 Switching Protocols
Date: Tue, 15 Dec 2026 16:03:37 GMT
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: oVaAQfL5paKrHaGQJjY0qr1Z8j8=
Sec-WebSocket-Extensions: permessage-deflate; server_max_window_bits=12; client_max_window_bits=12
Server: Python/3.13 websockets/17.4
```

Mijoz `Sec-WebSocket-Key: A2zUBkmTMIXYIBjaFTJLvw==` va `Sec-WebSocket-Version: 13` yubordi, `permessage-deflate` kengaytmasini taklif qildi. Server `101` bilan `Upgrade: websocket`, `Connection: Upgrade` va `Sec-WebSocket-Accept` qaytardi, kengaytmani qabul qildi. Accept qiymatini mustaqil tekshiramiz: kalit + GUID, SHA-1, base64.

```bash
printf '%s' 'A2zUBkmTMIXYIBjaFTJLvw==258EAFA5-E914-47DA-95CA-C5AB0DC85B11' | openssl dgst -sha1 -binary | base64
```

```text
oVaAQfL5paKrHaGQJjY0qr1Z8j8=
```

Natija serverning `Sec-WebSocket-Accept` qiymati bilan bir xil.

### Frame'lar va maskalash

Handshake'dan keyin tshark oqimni shunday ko'rsatdi (frame raqami, yo'nalish, baytlar):

| # | Yo'nalish | Bayt (hex) | tshark |
|---|---|---|---|
| 8 | mijoz -> server | `8185706265361807095a1f` | Text [FIN] [MASKED] |
| 9 | server -> mijoz | `c10b4a4cceb6ca48cdc9c90700` | Text [FIN] |
| 10 | server -> mijoz | `8903686231` | Ping |
| 12 | mijoz -> server | `8a838b4cafc9e32e9e` | Pong [MASKED] |
| 13 | server -> mijoz | `880503e8627965` | Close |
| 14 | mijoz -> server | `8882c1ab998fc243` | Close [MASKED] |

Mijoz `ws.send('hello')` chaqirdi. Laboratoriyada shu frame'ni qo'lda yig'amiz va mask qanday ishlashini tekshiramiz.

```net run
// RFC 6455 5.3: payload'ning i-baytini mask kaliti bilan XOR qilamiz: key[i % 4]
const mask = (p: Uint8Array, key: Uint8Array) => p.map((b, i) => b ^ key[i % 4]);
function clientFrame(opcode: number, payload: Uint8Array, key: Uint8Array): Uint8Array {
  const w = new net.Writer().u8(0x80 | opcode); // FIN=1, RSV=000, opcode
  if (payload.length < 126) w.u8(0x80 | payload.length); // MASK=1 va 7 bitli uzunlik
  else w.u8(0x80 | 126).u16(payload.length);
  return w.bytes(key).bytes(mask(payload, key)).toBytes();
}
const key = net.hex("70626536");
const built = clientFrame(1, net.fromAscii("hello"), key);
console.log("yig'ilgan :", net.toHex(built, ""));
console.log("ushlangan :", "8185706265361807095a1f", net.toHex(built, "") === "8185706265361807095a1f" ? "(bir xil)" : "(farq)");

// Ushlangan Pong (mask 8b4cafc9) va mijozning Close frame'i (mask c1ab998f)
const pong = net.hex("8a838b4cafc9e32e9e");
console.log("pong payload:", net.ascii(mask(pong.slice(6), pong.slice(2, 6))), "(server Ping'i 'hb1' edi)");
const close = net.hex("8882c1ab998fc243");
const cb = mask(close.slice(6), close.slice(2, 6));
console.log("close kodi:", (cb[0] << 8) | cb[1]);
```

```text
yig'ilgan : 8185706265361807095a1f
ushlangan : 8185706265361807095a1f (bir xil)
pong payload: hb1 (server Ping'i 'hb1' edi)
close kodi: 1000
```

Yig'ilgan frame ushlangan baytlar bilan aynan bir xil: `81` (FIN + text), `85` (MASK + uzunlik 5), kalit `70626536`, keyin `hello` baytlari XOR bilan. XOR o'ziga teskari, shuning uchun bir funksiya maskalaydi va ochadi. Pong frame'i maskalangan, ochilganda `hb1`: server Ping'ining payload'i aynan qaytgan. Mijozning Close frame'i `03 e8` = 1000 olib yuribdi.

Serverdan kelgan javob frame'iga qarang: `c1 0b ...`: birinchi bayt `c1` = FIN + RSV1 + text. RSV1 yoqilgan, chunki handshake'da `permessage-deflate` kelishilgan: payload siqilgan (11 bayt, "ack:hello" 9 baytga ham sig'maydi), frame'ni ochish uchun avval inflate kerak. Kengaytma kelishilmagan ulanishda RSV bitlari 0. Server frame'larida MASK bayrog'i yo'q (`0b` = 11 uzunlik, yuqori bit 0). Server Close'i `03 e8 62 79 65`: kod 1000 va sabab `bye`.

### SSE oqimi

Lokal Node.js serveri `Content-Type: text/event-stream` bilan voqealar yuboradi. `curl -si -N` ning real chiqishi (`-N` buferlamaydi):

```bash
curl -si -N http://127.0.0.1:8083/
```

```text
HTTP/1.1 200 OK
Content-Type: text/event-stream
Cache-Control: no-cache
Date: Tue, 15 Dec 2026 16:04:02 GMT
Connection: keep-alive
Keep-Alive: timeout=5
Transfer-Encoding: chunked

retry: 3000

id: 1
event: position
data: {"device":"t-17","lat":41.31,"seq":1}

id: 2
event: position
data: {"device":"t-17","lat":41.31,"seq":2}

: keepalive

```

Javobda `Content-Length` yo'q, `Transfer-Encoding: chunked` (74-dars): server uzunlikni oldindan bilmaydi. Endi oqimni parserdan o'tkazamiz. TCP oqimni ixtiyoriy joyda kesishi mumkin, shuning uchun test 13 baytlik bo'laklar bilan beradi.

```net run
type Ev = { id: string; event: string; data: string };
class SseParser {
  private buf = ""; private data: string[] = []; private type = "";
  lastId = ""; retry: number | null = null; events: Ev[] = []; comments = 0;
  feed(chunk: string) {
    this.buf += chunk;
    for (;;) {
      const m = /\r\n|\n|\r/.exec(this.buf);
      if (!m || (m[0] === "\r" && m.index === this.buf.length - 1)) return; // "\r" oxirida: "\n" keyingi bo'lakda kelishi mumkin
      this.line(this.buf.slice(0, m.index));
      this.buf = this.buf.slice(m.index + m[0].length);
    }
  }
  private line(l: string) {
    if (l === "") { // bo'sh qator: voqeani yuboramiz
      if (this.data.length) this.events.push({ id: this.lastId, event: this.type || "message", data: this.data.join("\n") });
      this.data = []; this.type = "";
      return;
    }
    if (l[0] === ":") { this.comments++; return; }
    const i = l.indexOf(":");
    const field = i < 0 ? l : l.slice(0, i);
    let value = i < 0 ? "" : l.slice(i + 1);
    if (value[0] === " ") value = value.slice(1);
    if (field === "data") this.data.push(value);
    else if (field === "event") this.type = value;
    else if (field === "id") { if (!value.includes("\0")) this.lastId = value; }
    else if (field === "retry") { if (/^\d+$/.test(value)) this.retry = +value; }
  }
}
// Haqiqiy javob tanasi (curl -si -N) - bo'laklarga ixtiyoriy joydan bo'lib beramiz
const body = 'retry: 3000\n\nid: 1\nevent: position\ndata: {"device":"t-17","lat":41.31,"seq":1}\n\nid: 2\nevent: position\ndata: {"device":"t-17","lat":41.31,"seq":2}\n\n: keepalive\n\n';
const p = new SseParser();
for (let i = 0; i < body.length; i += 13) p.feed(body.slice(i, i + 13));
net.table(p.events);
console.log(`retry=${p.retry} ms, lastEventId=${p.lastId}, izoh qatorlari=${p.comments}`);
console.log("qayta ulanishda yuboriladigan header:", `Last-Event-ID: ${p.lastId}`);
const q = new SseParser();
q.feed("data: bir\ndata: ikki\n\ndata: tugallanmagan");
console.log(JSON.stringify(q.events), "(oxirgi voqea bo'sh qatorsiz yuborilmaydi)");
```

```text
 id | event    | data
----+----------+---------------------------------------
 1  | position | {"device":"t-17","lat":41.31,"seq":1}
 2  | position | {"device":"t-17","lat":41.31,"seq":2}
retry=3000 ms, lastEventId=2, izoh qatorlari=1
qayta ulanishda yuboriladigan header: Last-Event-ID: 2
[{"id":"","event":"message","data":"bir\nikki"}] (oxirgi voqea bo'sh qatorsiz yuborilmaydi)
```

`retry: 3000` kutish vaqtini o'rnatdi, `: keepalive` izoh sifatida o'tkazib yuborildi, `id` oxirgi voqeaga 2 bo'lib qoldi. Mijoz uzilsa `Last-Event-ID: 2` bilan qayta ulanadi: haqiqiy serverimiz shunday so'rovga `id: 3` va `id: 4` bilan javob berdi (`curl -H 'Last-Event-ID: 2'`). Oxirgi qator: bo'sh qator bilan tugamagan voqea yuborilmaydi, bir necha `data` qatori esa `\n` bilan birlashtiriladi.

### RFC 8441: SETTINGS

HTTP/2 da WebSocket uchun server avval `ENABLE_CONNECT_PROTOCOL` ni e'lon qilishi shart. Node.js `http2` serveri (`enableConnectProtocol: true`) bilan h2c ulanishdan ushlangan SETTINGS frame'i:

```net run
// RFC 8441: server SETTINGS frame'i (haqiqiy, h2c ulanishdan ushlangan)
const frames = net.http2.frames(net.hex("000006040000000000 000800000001"));
const st = frames[0].settings ?? {};
console.log(frames[0].typeName, "stream", frames[0].stream, st);
console.log("mijoz :protocol bilan CONNECT yubora oladimi?", st.ENABLE_CONNECT_PROTOCOL === 1);
```

```text
SETTINGS stream 0 {
  "ENABLE_CONNECT_PROTOCOL": 1
}
mijoz :protocol bilan CONNECT yubora oladimi? true
```

Mijoz shundan keyin `:method CONNECT` va `:protocol websocket` bilan so'rov yubordi (tshark: `HEADERS[1]: CONNECT /telemetry`) va `200` oldi. Faqat o'sha stream tunnelga aylandi.

### Mashq: WebSocket frame parseri

Yuqoridagi frame'larni kod bilan o'qing. Starter `null` qaytaradi, shuning uchun hamma testlar yiqiladi.

```net run
type Frame = { fin: boolean; opcode: number; masked: boolean; payload: Uint8Array; size: number };

// WebSocket frame'ini o'qing. Baytlar yetmasa null qaytaring (qolgani keyingi TCP segmentda keladi).
// size - frame ishg'ol qilgan jami bayt (header + mask kaliti + payload): shu bilan oqimni keyingi frame'ga siljitamiz.
function parseFrame(b: Uint8Array): Frame | null {
  // TODO: FIN va opcode (1-bayt), MASK bayrog'i va 7 bitli uzunlik (2-bayt), 126/127 bo'lsa kengaytirilgan
  // uzunlik, mask kaliti (4 bayt, faqat MASK=1 da) va payload'ni mask bilan XOR qilish.
  return null;
}

const hello = net.hex("8185706265361807095a1f");
const f = parseFrame(hello);
console.log(f && { fin: f.fin, opcode: f.opcode, masked: f.masked, text: net.ascii(f.payload), size: f.size });
```

```net test
const text = (f: Frame | null) => (f ? net.ascii(f.payload) : "yo'q");
const buildServer = (opcode: number, payload: Uint8Array) => {
  const w = new net.Writer().u8(0x80 | opcode);
  if (payload.length < 126) w.u8(payload.length);
  else if (payload.length < 65536) w.u8(126).u16(payload.length);
  else w.u8(127).u32(0).u32(payload.length);
  return w.bytes(payload).toBytes();
};
check("haqiqiy mijoz frame'i: maskalangan 'hello', jami 11 bayt", () => {
  const f = parseFrame(hello);
  return !!f && f.fin && f.opcode === 1 && f.masked && text(f) === "hello" && f.size === 11;
});
check("haqiqiy server Close: kod 1000 va sabab 'bye'", () => {
  const f = parseFrame(net.hex("880503e8627965"));
  return !!f && f.opcode === 8 && !f.masked && ((f.payload[0] << 8) | f.payload[1]) === 1000 && net.ascii(f.payload.slice(2)) === "bye";
});
check("126: 16 bitli uzunlik (300 bayt)", () => {
  const f = parseFrame(buildServer(2, new Uint8Array(300).fill(7)));
  return !!f && f.payload.length === 300 && f.size === 304 && f.payload[299] === 7;
});
check("127: 64 bitli uzunlik (70000 bayt)", () => {
  const f = parseFrame(buildServer(2, new Uint8Array(70000)));
  return !!f && f.payload.length === 70000 && f.size === 70010;
});
check("kengaytirilgan uzunlik va mask birga: 200 bayt maskalangan payload", () => {
  const key = [1, 2, 3, 4], plain = Uint8Array.from({ length: 200 }, (_, i) => i);
  const body = plain.map((x, i) => x ^ key[i % 4]);
  const frame = new net.Writer().u8(0x82).u8(0x80 | 126).u16(200).bytes(Uint8Array.from(key)).bytes(body).toBytes();
  const f = parseFrame(frame);
  return !!f && f.size === 208 && f.payload.every((x, i) => x === plain[i]);
});
check("to'liq kelmagan frame null, ketma-ket ikki frame size bilan ajratiladi", () => {
  const two = net.concat(hello, net.hex("8903686231"));
  const a = parseFrame(two), b = a && parseFrame(two.slice(a.size));
  return parseFrame(hello.slice(0, 10)) === null && parseFrame(net.hex("81")) === null && !!b && b.opcode === 9 && text(b) === "hb1";
});
```

Testlar haqiqiy mijoz va server frame'larini, 126 va 127 uzunliklarni, maska bilan uzunlik birga kelishini va to'liq kelmagan frame'ni sinaydi.

## Qachon qo'llamaslik kerak

- **Faqat server -> mijoz oqimi uchun WebSocket.** Telemetriya feed'i, bildirishnoma, jonli narxlar uchun SSE soddaroq: upgrade, frame, maska va heartbeat'ni o'zingiz yozmaysiz, qayta ulanish va tiklash `EventSource` ichida.
- **Oddiy so'rov-javob uchun.** Har CRUD amali uchun WebSocket ochish ulanish holatini boshqarish, kesh yo'qligi va load balancer yopishqoqligi muammolarini qo'shadi. HTTP so'rov oddiy ishni yaxshi bajaradi.
- **Ulanishlar soni cheklangan muhitda.** Har ochiq WebSocket yoki SSE ulanishi serverda xotira va file descriptor oladi. 100 ming ulanish uchun sozlangan server (event loop, `ulimit`, load balancer limitlari) kerak.
- **Mijoz brauzer bo'lmasa va sxema kerak bo'lsa.** WebSocket'da xabar turlari, versiyalash va xato kodlari ilova darajasida o'zingizning shartnomangiz. Servislararo qo'ng'iroqlar uchun gRPC (83-dars) strukturalangan oqim beradi.
- **"Maska shifrlaydi" tasavvuri.** Mask kaliti frame'da ochiq, ma'lumot maxfiyligi uchun `wss://` (TLS) kerak.
- **Origin'ni tekshirmaslik.** Brauzer cookie'larini WebSocket handshake'iga ham qo'shadi. `Origin` tekshirilmasa, boshqa sayt JavaScript'i foydalanuvchi nomidan ulana oladi (RFC 6455 10.2).

## Production'da

- **Idle timeout.** Oraliq qurilmalar jim ulanishni uzadi. nginx'da `proxy_read_timeout` default 60 soniya (manba kodida 60000 ms), HAProxy'da WebSocket kabi uzoq tunnellar uchun `timeout tunnel` `timeout client` va `timeout server` ni almashtiradi. Server har 20-30 soniyada Ping yuborsin (timeout'dan ancha qisqa), javob (Pong) kelmasa ulanishni uzib, mijoz qayta ulansin.
- **SSE va bufer.** nginx'da `proxy_buffering` default yoqilgan: javob buferlanib, voqealar bir paytda yetib keladi. Origin javobida `X-Accel-Buffering: no` yuborish yoki `proxy_buffering off` bilan o'chirish kerak. Muammo shunday ko'rinadi: `curl -N` serverga to'g'ridan-to'g'ri ishlaydi, proxy orqali esa voqealar to'planib keladi.
- **Qayta ulanish.** Mijoz uzilgandan keyin tasodifiy kechikish (jitter) bilan qayta ulansin: server qayta ishga tushganda minglab mijoz bir vaqtda ulanmasin. SSE'da server `retry:` bilan kutishni boshqaradi va voqealarga `id` beradi.
- **Hajm chegaralari.** Server bitta xabarning maksimal o'lchamini cheklasin (juda kattasi uchun 1009 bilan yopadi). Frame'dagi 127 uzunligi tekshirilmasa, mijoz bitta frame bilan xotirani to'ldira oladi.
- **Kuzatuv.** Ochiq ulanishlar soni, qayta ulanishlar tezligi, yopish kodlari taqsimoti (1000 va 1001 normal, 1006 ko'p bo'lsa tarmoq yoki timeout muammosi), Ping/Pong kechikishi. `ss -tn state established '( sport = :8082 )'` ochiq TCP ulanishlarini sanaydi.
- **Xavfsizlik.** `wss://`, `Origin` tekshiruvi, handshake'da autentifikatsiya (cookie yoki token), xabar sxemasini tekshirish.

## Xulosa

- WebSocket HTTP/1.1 `Upgrade` bilan boshlanadi: `Sec-WebSocket-Key` va `Accept` (kalit + GUID, SHA-1, base64) ulanish rostdan WebSocket serveriga ketganini tasdiqlaydi; keyin ikki tomonlama frame'lar.
- Frame: FIN, opcode, MASK va 7 bitli uzunlik (126 va 127 kengaytirilgan 2 va 8 baytli uzunlik), mijoz frame'lari majburan maskalanadi (4 baytli kalit bilan XOR). Maska infratuzilmani himoya qiladi, maxfiylikni emas.
- Ping/pong va close kodlari ulanish hayotini boshqaradi; idle timeout bo'lgan joyda heartbeat shart. HTTP/2 va HTTP/3 da WebSocket extended CONNECT bilan ishlaydi.
- SSE oddiy HTTP javobi: `text/event-stream`, `data`, `event`, `id`, `retry` maydonlari, bo'sh qator voqeani yuboradi, qayta ulanishda `Last-Event-ID`.
- Bir tomonlama oqimda SSE soddaroq, ikki tomonlama kanalda WebSocket. Ikkalasida ham proxy bufer va timeout sozlamalari asosiy production muammosi.
