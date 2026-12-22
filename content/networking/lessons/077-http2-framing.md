---
n: 77
slug: http2-framing
title: "HTTP/2: framing, stream va multiplexing"
summary: "HTTP/1.1 bitta ulanishda javoblarni ketma-ket qaytaradi, shuning uchun sekin javob orqasidagilarni to'sadi. HTTP/2 xabarni 9 baytlik header'li binary frame'larga bo'ladi, har frame'ga stream raqami qo'yadi va bitta TCP ulanishida ko'p so'rovni aralash yuboradi. Dars real h2c trafikni nghttpd va Node.js http2 mijozi bilan lokal ushlab, tshark va net.http2 bilan bayt-bayt o'qiydi: connection preface, SETTINGS, HEADERS, DATA, END_STREAM flag'i, stream raqamlari va javob frame'larining aralashishi. Stream holatlari, MAX_CONCURRENT_STREAMS, RST_STREAM va GOAWAY ham ko'riladi."
duration: 50
sources:
  - id: rfc9113
    note: "3.2-3.4 (h2 va h2c, prior knowledge, connection preface), 4.1 (frame header), 4.2-4.3 (frame o'lchami, field block), 5.1 va 5.1.1-5.1.2 (stream holatlari, identifikatorlar, MAX_CONCURRENT_STREAMS), 6 (frame turlari), 6.5.2 (SETTINGS default'lari), 7 (error kodlar)"
  - id: rfc9110
    note: "HTTP semantikasi (metod, status, header) versiyalarga bog'liq emas: HTTP/2 uni o'zgartirmaydi, faqat uzatish usulini almashtiradi"
quiz:
  - q: "HTTP/2 mijozi bitta ulanishda uchta so'rov yubordi. Server javobda HEADERS(3), DATA(3), DATA(1), DATA(5), DATA(1) frame'larini qaytardi. Bu holat nimani ko'rsatadi?"
    options:
      - "Server xato qildi: javob frame'lari so'rovlar yuborilgan tartibda kelishi shart"
      - "Frame'lar stream raqami bilan belgilangan: javoblar aralashib kelishi mumkin"
      - "Aslida uchta alohida TCP ulanish bor, ular bitta ulanish bo'lib ko'rinib turibdi"
      - "DATA(1) qayta yuborilgan: birinchisi yo'qolgan va HTTP/2 uni takror jo'natgan"
    answer: 1
    explain: "HTTP/2'da tartib stream ichida saqlanadi, streamlar orasida emas. Har frame headerida 31 bitli stream identifier bor, qabul qiluvchi shu bo'yicha xabarni yig'adi. Tartibni majburlash HTTP/1.1 xususiyati edi. Qayta yuborish TCP'ning ishi va frame darajasida ko'rinmaydi."
  - q: "Mijoz HEADERS frame'ini flags=0x05 bilan yubordi (stream 7). Bu nimani anglatadi?"
    options:
      - "Header block tugadi va so'rovda body yo'q: END_HEADERS va END_STREAM o'rnatilgan"
      - "Header block davom etadi: keyingi frame shu stream uchun CONTINUATION bo'ladi"
      - "Frame padding bilan to'ldirilgan va ichida priority maydoni ham qo'shib yuborilgan"
      - "Stream 7 serverga tegishli: flags 0x05 bu yerda server push boshlanishini bildiradi"
    answer: 0
    explain: "HEADERS flag'lari: END_STREAM 0x01, END_HEADERS 0x04, PADDED 0x08, PRIORITY 0x20. 0x05 = 0x01 + 0x04. Odatiy GET so'rovi shunday ko'rinadi: header block bitta frame'da va body yo'q. Davom etish uchun END_HEADERS o'rnatilmagan bo'lardi. Toq stream raqami (7) mijoz boshlagan stream degani."
  - q: "Server SETTINGS_MAX_CONCURRENT_STREAMS=100 e'lon qilgan. Mijozda 100 ta ochiq stream bor, 101-so'rov kerak. Mijoz nima qilishi kerak?"
    options:
      - "101-streamni baribir ochadi: server uni bo'sh joy chiqquncha o'z navbatida saqlaydi"
      - "Yangi TCP ulanish ochishi shart: RFC bitta ulanishda 100 tadan ortiqni taqiqlaydi"
      - "Biror stream tugashini kutadi: limitdan oshgan HEADERS stream xatosi bilan qaytadi"
      - "Eng eski stream'ni RST_STREAM bilan yopadi: uning javobi baribir keyinroq yetib keladi"
    answer: 2
    explain: "Endpoint peer'ning limitidan oshmasligi shart; oshgan HEADERS PROTOCOL_ERROR yoki REFUSED_STREAM stream xatosiga olib keladi. HTTP kutubxonalari shuning uchun ortiqcha so'rovlarni ichki navbatda ushlab turadi. Yangi ulanish ochish mumkin, lekin shart emas. Ochiq streamni RST_STREAM bilan yopish so'rovni bekor qiladi."
  - q: "Laboratoriyada 600 KB javob va ikkita kichik javob 10 Mbit/s kanalda ketma-ket yuborilganda kichiklari 484 va 486 ms da tugadi, HTTP/2 round-robin'da esa 17 va 19 ms da. Katta javob esa atigi 6.7 ms kechikdi. Nega?"
    options:
      - "HTTP/2 kanal tezligini oshiradi, shuning uchun hamma javob bir xil tezlashadi"
      - "HTTP/2 kichik javoblarni kuchli siqadi, shuning uchun ular deyarli vaqt olmaydi"
      - "Kichik javoblar frame'lari katta javob orasidan o'tdi, sig'im esa o'zgarmadi"
      - "Katta javob ikkinchi TCP ulanishga o'tkazilib, birinchisi kichiklarga bo'shatildi"
    answer: 2
    explain: "Multiplexing sig'imni oshirmaydi, uni qayta taqsimlaydi. Jami uzatiladigan bayt deyarli o'zgarmaydi (qo'shimcha 9 baytlik frame header'lar), shuning uchun umumiy tugash vaqti bir xil, lekin kichik javoblar navbat orqasida kutmaydi. Shu sababli HTTP/2'ning foydasi odatda ko'p mayda so'rovda seziladi."
  - q: "nghttp2 asosidagi mijoz ketma-ket ikki so'rov yubordi. Birinchi HEADERS frame'i 28 bayt, ikkinchisi 5 bayt. Eng to'g'ri izoh qaysi?"
    options:
      - "Ikkinchi so'rov header'siz ketdi: HTTP/2 da keyingi so'rovlarda header shart emas"
      - "Ikkinchi frame'da faqat stream raqami bor, qolganini server birinchidan taxmin qiladi"
      - "Server ikkinchisini birinchi so'rovning nusxasi deb oladi, header yuborish kerak emas"
      - "HPACK: takrorlangan header'lar ikkinchi so'rovda jadval indeksi sifatida yuborilgan"
    answer: 3
    explain: "Header'lar HPACK bilan siqiladi va ulanish bo'yicha umumiy jadval saqlanadi. Ikkinchi so'rovdagi :method, :scheme, :authority va accept birinchidan jadvalga tushgan, shuning uchun bir baytlik indeks yetadi. Header yo'q emas va server ularni 'taxmin' qilmaydi: ikki tomon bir xil jadvalni yuritadi."
  - q: "Server tomonda p99 kechikish 2 sekundga chiqdi. Loglarda GOAWAY va REFUSED_STREAM ko'p, mijoz tomonda esa so'rovlar ichki navbatda kutmoqda. Birinchi nimani tekshirasiz?"
    options:
      - "MAX_CONCURRENT_STREAMS qiymatini va ochiq stream'lar shu limitga yetganligini"
      - "TCP congestion control algoritmini: Cubic o'rniga BBR yoqilgan-yoqilmaganini"
      - "DNS TTL qiymatini: kichik TTL sabab mijoz so'rovlarni navbatda ushlayotganini"
      - "Interfeys MTU qiymatini: 9000 o'rniga 1500 bo'lgani uchun frame rad etilishini"
    answer: 0
    explain: "REFUSED_STREAM va mijoz navbati stream limiti belgisi. Sekin handler'lar stream'larni band qilib turadi va limit to'ladi. Qolgan variantlar boshqa qatlam muammolari: ularning belgilari retransmission, DNS xatolari yoki fragmentation bo'lardi."
  - q: "Nega h2c (shifrlanmagan HTTP/2) brauzerlarda ishlamaydi, lekin curl --http2-prior-knowledge va ichki mikroservislar orasida ishlaydi?"
    options:
      - "Brauzer h2 ni TLS'da ALPN bilan kelishadi; ochiq TCP'da prior knowledge kerak"
      - "h2c ning frame formati TLS ustidagi HTTP/2'nikidan boshqacha, brauzer uni o'qimaydi"
      - "h2c faqat IPv6 ustida ishlaydi, brauzerlar esa lokal tarmoqda IPv4 ishlatib ulanadi"
      - "Brauzerlar HTTP/2 binary frame'larini o'zi tushunmaydi, buni TLS kutubxonasi qiladi"
    answer: 0
    explain: "RFC 9113 3.2-3.3: https URI'lar TLS + ALPN 'h2' bilan, cleartext TCP'da esa 'prior knowledge' bilan boshlanadi. HTTP/1.1 Upgrade orqali h2c deprecated. Frame formati ikkala holatda bir xil. Laboratoriyadagi barcha ushlashlar shu sababli TLS'siz o'qiladi."
task:
  title: "Stream bo'yicha frame tahlilchisi"
  prompt: |
    `summarize(bytes)` funksiyasini yozing. U server tomondan kelgan HTTP/2 frame oqimini (baytlar, boshida connection preface bo'lishi mumkin) o'qiydi va tugagan streamlar ro'yxatini qaytaradi.

    - Har element: `{ stream, dataBytes, endFrame }`. `dataBytes` - shu stream'ning DATA frame'laridagi foydali yuk (padding va pad length baytisiz). `endFrame` - `END_STREAM` flag'i (0x01) o'rnatilgan DATA yoki HEADERS frame'ining tartib raqami (1 dan, oqimdagi barcha frame'lar bo'yicha, preface hisobga olinmaydi).
    - 0-stream (SETTINGS, PING, GOAWAY) e'tiborga olinmaydi: ularda 0x01 flag boshqa ma'no (ACK) bildiradi.
    - Natija `endFrame` bo'yicha o'sish tartibida bo'lsin. `END_STREAM` ko'rilmagan stream natijaga kirmaydi.
    - 9 baytlik frame header'ini `net.Reader` bilan o'zingiz o'qing. Tugallanmagan oxirgi frame'ni tashlab yuboring.
  lang: ts
  starter: |
    type Info = { stream: number; dataBytes: number; endFrame: number };

    // Frame oqimini stream bo'yicha yig'adi.
    function summarize(bytes: Uint8Array): Info[] {
      // TODO: preface'ni o'tkazing, frame header'larini (length, type, flags, stream) o'qing,
      // DATA payload'idan padding'ni ayiring va END_STREAM'ni kuzating.
      return [];
    }

    const f = net.http2.frame;
    const stream = net.concat(
      f({ type: "HEADERS", flags: 0x04, stream: 1 }),
      f({ type: "DATA", stream: 1, payload: new Uint8Array(100) }),
      f({ type: "HEADERS", flags: 0x04, stream: 3 }),
      f({ type: "DATA", flags: 0x01, stream: 3, payload: new Uint8Array(10) }),
      f({ type: "DATA", flags: 0x01, stream: 1, payload: new Uint8Array(50) }),
    );
    console.log(summarize(stream));
  solution: |
    type Info = { stream: number; dataBytes: number; endFrame: number };

    // Frame oqimini stream bo'yicha yig'adi.
    function summarize(bytes: Uint8Array): Info[] {
      const r = new net.Reader(bytes);
      if (net.ascii(bytes.subarray(0, 24)) === net.http2.preface) r.skip(24);
      const seen = new Map<number, { dataBytes: number; endFrame: number | null }>();
      let n = 0;
      while (r.remaining >= 9) {
        const length = r.u24(), type = r.u8(), flags = r.u8(), stream = r.u32() & 0x7fffffff;
        if (r.remaining < length) break; // oxirgi frame to'liq emas
        const payload = r.take(length);
        n++;
        if (stream === 0) continue;
        let s = seen.get(stream);
        if (!s) seen.set(stream, (s = { dataBytes: 0, endFrame: null }));
        if (type === 0) s.dataBytes += flags & 0x08 ? length - 1 - payload[0] : length;
        if ((type === 0 || type === 1) && flags & 0x01 && s.endFrame === null) s.endFrame = n;
      }
      return [...seen]
        .filter(([, s]) => s.endFrame !== null)
        .map(([stream, s]) => ({ stream, dataBytes: s.dataBytes, endFrame: s.endFrame as number }))
        .sort((a, b) => a.endFrame - b.endFrame);
    }

    const f = net.http2.frame;
    const stream = net.concat(
      f({ type: "HEADERS", flags: 0x04, stream: 1 }),
      f({ type: "DATA", stream: 1, payload: new Uint8Array(100) }),
      f({ type: "HEADERS", flags: 0x04, stream: 3 }),
      f({ type: "DATA", flags: 0x01, stream: 3, payload: new Uint8Array(10) }),
      f({ type: "DATA", flags: 0x01, stream: 1, payload: new Uint8Array(50) }),
    );
    console.log(summarize(stream));
  solutionNotes: |
    - Frame header 9 bayt: `u24` uzunlik, `u8` tur, `u8` flag'lar, `u32` ning pastki 31 biti stream raqami (yuqori bit reserved). Payload to'liq kelmagan bo'lsa tsiklni to'xtatamiz: TCP oqimida frame bir necha segmentga bo'linib kelishi mumkin.
    - Stream 0 ni o'tkazib yuboramiz, chunki SETTINGS va PING'dagi `0x01` ACK degani, END_STREAM emas.
    - `PADDED` (0x08) bo'lsa payload'ning birinchi baytida pad length bor: foydali yuk `length - 1 - padLength`. Yuk bo'lmagan DATA (bo'sh, faqat END_STREAM) ham to'g'ri hisoblanadi.
    - Frame tartib raqami barcha frame'lar bo'yicha (0-stream ham) hisoblanadi, shuning uchun hisoblagich `continue` dan oldin oshadi.
    - Streamning tugashi alohida frame'da bo'lishi mumkin (bo'sh DATA bilan END_STREAM), shuning uchun natija `endFrame` bo'yicha tartiblanadi, ochilish tartibi bo'yicha emas.
  checklist:
    - "Preface (24 bayt) bo'lsa o'tkazib yuboriladi, bo'lmasa ham ishlaydi"
    - "Stream raqami 31 bit: yuqori reserved bit olib tashlanadi"
    - "0-stream frame'lari natijaga kirmaydi, lekin frame tartib raqamiga kiradi"
    - "PADDED DATA'da pad length va padding foydali yukka sanalmaydi"
    - "Natija endFrame bo'yicha tartiblangan, tugamagan stream yo'q"
---

## Muammo

Mobil ilova bosh ekranni ochganda API gateway'ga 30 ta so'rov yuboradi: profil, 12 ta kichik konfiguratsiya, 15 ta rasm miniaturasi, bildirishnomalar soni. HTTP/1.1 bilan bu quyidagicha ishlaydi. Bitta ulanishda so'rov yuborib, javobni to'liq olmaguncha keyingisini yuborib bo'lmaydi (pipelining deyarli ishlatilmaydi, 75-darsda batafsil). Shuning uchun mijoz 6 tagacha parallel ulanish ochadi. Har ulanish uchun TCP handshake, TLS handshake va slow start kerak. Ulanishlardan biri sekin javobga (masalan, 800 ms olgan hisobotga) tushsa, uning orqasida turgan kichik so'rovlar shuncha kutadi.

Savol: bitta ulanishda bir vaqtda ko'p so'rov-javob juftini olib yurib, sekin javob boshqalarni to'smasligi uchun nima kerak? Javob uchun HTTP xabarlarining o'zi boshqa shaklda uzatilishi kerak. HTTP/1.1 xabari - oddiy matn, boshi va oxiri `Content-Length` yoki `chunked` bilan belgilanadi. Bunday oqimga ikki javobni "aralashtirib" bo'lmaydi: qabul qiluvchi qayerda biri tugab, ikkinchisi boshlanganini bilmaydi. HTTP/2 shu muammoni xabarlarni bo'laklarga ajratib, har bo'lakni egasi bilan belgilash orqali hal qiladi.

## Asosiy g'oya

### HTTP semantikasi o'zgarmaydi, uzatish o'zgaradi

HTTP/2 (RFC 9113) metod, status kodi, header va body tushunchalarini o'zgartirmaydi: ularni HTTP semantikasi (RFC 9110, 73-dars) belgilaydi. `GET /api/profile` har versiyada bir xil ma'noga ega. O'zgargani - bu xabarlar baytlarga qanday aylantirilishi: matn o'rniga binary **frame**lar.

### Frame: 9 baytlik header va payload

Ulanishdagi hamma narsa frame'lardan iborat. Har frame'ning boshida bir xil 9 baytlik header turadi:

| Maydon | Uzunlik | Ma'no |
|---|---|---|
| Length | 24 bit | payload uzunligi (header'ning o'zi kirmaydi) |
| Type | 8 bit | frame turi (DATA, HEADERS, ...) |
| Flags | 8 bit | turga bog'liq bitlar (END_STREAM, END_HEADERS, ACK, ...) |
| R | 1 bit | zahira, yuboruvchi 0 qo'yadi, qabul qiluvchi e'tiborga olmaydi |
| Stream Identifier | 31 bit | frame qaysi stream'ga tegishli (0 - butun ulanish) |

Bu tuzilma tufayli parser sodda: 9 bayt o'qiladi, uzunlik ma'lum bo'ladi, payload ajratiladi, keyingi frame boshlanadi. `Content-Length` yoki bo'sh qator izlash yo'q, HTTP/1.1 parserlaridagi noaniqliklar (74-dars) bu yerda paydo bo'lmaydi.

Asosiy frame turlari (RFC 9113 6-bo'lim):

| Tur | Kod | Vazifasi |
|---|---|---|
| DATA | 0x00 | body bo'lagi |
| HEADERS | 0x01 | so'rov yoki javob header'lari (siqilgan block, 78-dars) |
| PRIORITY | 0x02 | eski ustuvorlik sxemasi, RFC 9113'da deprecated |
| RST_STREAM | 0x03 | bitta stream'ni darhol to'xtatish |
| SETTINGS | 0x04 | ulanish parametrlari |
| PUSH_PROMISE | 0x05 | server push (bu darsda ko'rilmaydi) |
| PING | 0x06 | tirikligini va RTT'ni tekshirish |
| GOAWAY | 0x07 | ulanishni tartibli yopish |
| WINDOW_UPDATE | 0x08 | flow control kreditini berish (78-dars) |
| CONTINUATION | 0x09 | HEADERS davomi |

### Stream: bitta so'rov-javob juftining mantiqiy kanali

**Stream** - ulanish ichidagi ikki tomonlama mantiqiy kanal. Bitta so'rov va unga javob bitta stream'da yuradi. Qoidalar:

- Stream raqamini mijoz toq (1, 3, 5, ...), server juft son bilan ochadi (server push uchun). Raqam o'sib boradi va qayta ishlatilmaydi. 0 - butun ulanish uchun frame'lar (SETTINGS, PING, GOAWAY).
- Frame'lar ulanishda aralash yuriladi, lekin bitta stream ichidagi frame'lar tartibi saqlanadi. Qabul qiluvchi stream raqami bo'yicha xabarni yig'adi. Bu **multiplexing**.
- So'rov: HEADERS, ixtiyoriy DATA'lar. Oxirgi frame'da `END_STREAM` flag'i. GET so'rovi odatda bitta HEADERS frame'da (`END_HEADERS | END_STREAM`, ya'ni flags 0x05).
- Javob: HEADERS (`:status`, header'lar), DATA'lar, oxirgisida `END_STREAM`.

Stream'ning hayoti holatlar mashinasi bilan tavsiflanadi (RFC 9113 5.1, server push uchun "reserved" holatlari tushirib qoldirilgan):

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> open: HEADERS yuborildi yoki keldi
    open --> half_closed_local: END_STREAM yuborildi
    open --> half_closed_remote: END_STREAM keldi
    half_closed_local --> closed: END_STREAM keldi
    half_closed_remote --> closed: END_STREAM yuborildi
    open --> closed: RST_STREAM
    half_closed_local --> closed: RST_STREAM
    half_closed_remote --> closed: RST_STREAM
    closed --> [*]
```

Oddiy GET'da mijoz HEADERS+END_STREAM yuboradi (stream `half-closed (local)`), server javobni END_STREAM bilan tugatadi (`closed`).

### Ulanishni boshlash

HTTP/2 ikki xil boshlanadi (RFC 9113 3.2-3.4):

- **TLS ustida (`https`)**: TLS handshake paytida ALPN kengaytmasi orqali `h2` protokoli kelishiladi (88-dars). `h2c` identifikatorini TLS ustida yuborish yoki tanlash mumkin emas: TLS'da faqat `h2` ishlatiladi.
- **Ochiq TCP'da (`h2c`)**: HTTP/1.1 `Upgrade` orqali h2c boshlash deprecated. Qolgan yo'l - prior knowledge: mijoz serverning HTTP/2 qo'llashini oldindan biladi va to'g'ridan-to'g'ri boshlaydi. Ichki mikroservislar va gRPC (83-dars) shunday ishlaydi; brauzerlar buni qilmaydi.

Ikki holatda ham mijoz **connection preface** yuboradi: 24 baytlik qat'iy ketma-ketlik `PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n`, undan keyin SETTINGS frame (bo'sh bo'lishi mumkin). Server o'zining SETTINGS frame'i bilan javob beradi. Ketma-ketlik ataylab shunday tanlangan: ko'p HTTP/1.x server va oraliq qurilmalar uni ko'rgach keyingi frame'larni qayta ishlashga urinmaydi (RFC 9113 3.4). Noto'g'ri preface ulanish xatosi (`PROTOCOL_ERROR`) hisoblanadi.

## Chuqurroq: SETTINGS, limitlar va xatolar

### SETTINGS

SETTINGS har tomon qabul qilish parametrlarini e'lon qiladigan frame (0-stream). Qabul qilgan tomon uni qo'llaydi va `ACK` flag'i bilan bo'sh SETTINGS yuboradi. RFC 9113 6.5.2 bo'yicha asosiylari:

| Parametr | Boshlang'ich qiymat | Ma'no |
|---|---|---|
| `SETTINGS_HEADER_TABLE_SIZE` (1) | 4096 | HPACK jadvali o'lchami (78-dars) |
| `SETTINGS_MAX_CONCURRENT_STREAMS` (3) | cheklanmagan, kamida 100 tavsiya | e'lon qiluvchiga nechta stream ochish mumkin |
| `SETTINGS_INITIAL_WINDOW_SIZE` (4) | 65 535 | yangi stream'ning flow control oynasi (78-dars) |
| `SETTINGS_MAX_FRAME_SIZE` (5) | 16 384 (2^14), eng ko'pi 2^24-1 | qabul qilinadigan eng katta payload |
| `SETTINGS_MAX_HEADER_LIST_SIZE` (6) | cheklanmagan | siqilmagan header'lar hajmi bo'yicha maslahat |

### Stream limiti

`MAX_CONCURRENT_STREAMS` peer ochishi mumkin bo'lgan streamlar sonini cheklaydi. Limitga faqat `open` va ikkala `half-closed` holatdagi streamlar kiradi (5.1.2). Limitdan oshgan HEADERS qabul qiluvchida `PROTOCOL_ERROR` yoki `REFUSED_STREAM` stream xatosini keltiradi; `REFUSED_STREAM` mijozga so'rov hech qayerda ishlanmaganini va qayta yuborish xavfsizligini bildiradi (8.7). Amalda HTTP kutubxonalari ortiqcha so'rovlarni limit bo'shaguncha ichki navbatda ushlaydi. Node.js `http2.connect` da bu navbatni o'zingiz ko'rmaysiz, lekin sekin so'rovlar boshqalarni shu yerda kutdiradi.

### Frame o'lchami va header block

Frame payload'i `SETTINGS_MAX_FRAME_SIZE` dan oshmasligi kerak: standart 16 384 bayt (4.2). Shuning uchun 30 000 baytlik javob kamida ikkita DATA frame'iga bo'linadi (laboratoriyada ko'ramiz). Header block bitta frame'ga sig'masa, HEADERS'dan keyin CONTINUATION frame'lari keladi va oxirgisida `END_HEADERS` o'rnatiladi. Block uzilmas bo'lishi shart: orasiga boshqa stream'ning frame'i kira olmaydi (4.3), chunki header siqish holati butun ulanish uchun umumiy.

### RST_STREAM, GOAWAY va xato kodlari

Xatolar ikki darajada. **Stream xatosi**: `RST_STREAM` (4 baytlik xato kodi) faqat shu stream'ni yopadi, ulanish ishlayveradi. Mijoz so'rovni bekor qilganda ham (foydalanuvchi sahifadan ketdi) `RST_STREAM` yuboradi, kod `CANCEL`. **Ulanish xatosi**: `GOAWAY` qayta ishlanishi mumkin bo'lgan eng katta stream raqami (`Last-Stream-ID`) va xato kodi bilan yuboriladi; shundan keyin tomon yangi streamlar ochmaydi. `NO_ERROR` bilan GOAWAY tartibli yopishdir: server deploy paytida ulanishlarni shunday bo'shatadi, mijoz `Last-Stream-ID` dan keyingi so'rovlarni yangi ulanishda qayta yuboradi.

| Kod | Nomi | Qachon |
|---|---|---|
| 0x0 | `NO_ERROR` | tartibli yopish |
| 0x1 | `PROTOCOL_ERROR` | protokol buzilishi |
| 0x3 | `FLOW_CONTROL_ERROR` | oyna qoidasi buzildi |
| 0x7 | `REFUSED_STREAM` | stream ishlanmadi, qayta yuborish xavfsiz |
| 0x8 | `CANCEL` | stream bekor qilindi |
| 0x9 | `COMPRESSION_ERROR` | header block'ni ochib bo'lmadi |
| 0xb | `ENHANCE_YOUR_CALM` | peer haddan tashqari yuklayapti (79-dars) |
| 0xd | `HTTP_1_1_REQUIRED` | bu so'rov HTTP/1.1 talab qiladi |

## Misol: real h2c trafik

### Ushlash

Lokal `nghttpd` (nghttp2 1.59.0) HTTP/2 serveri va Node.js `http2` mijozi bilan trafik yaratamiz. Mijoz uchta so'rovni bir vaqtda yuboradi: 30 000 baytlik `big.txt`, kichik `index.html` (19 bayt) va `api.json` (12 bayt).

```bash
nghttpd --no-tls -d ./www 18077 &
tcpdump -Z root -i lo -nn -U -w l077.pcap 'tcp port 18077' &
node client.mjs
```

```ts
import http2 from "node:http2";
const c = http2.connect("http://127.0.0.1:18077"); // h2c, prior knowledge
let left = 3;
for (const p of ["/big.txt", "/index.html", "/api.json"]) {
  const s = c.request({ ":path": p });
  let n = 0;
  s.on("data", (d) => (n += d.length));
  s.on("end", () => { console.log(p, "stream", s.id, "bytes", n); if (--left === 0) c.close(); });
  s.end();
}
```

```text
/index.html stream 3 bytes 19
/api.json stream 5 bytes 12
/big.txt stream 1 bytes 30000
```

Mijoz stream'larni 1, 3, 5 raqamlari bilan ochdi (toq, o'sib boruvchi), eng katta fayl birinchi so'ralgan bo'lsa ham oxirida tugadi. `tshark` frame'larni shunday ko'rsatadi (`-d tcp.port==18077,http2` standart bo'lmagan portni HTTP/2 deb o'qishni buyuradi):

```bash
tshark -r l077.pcap -n -d tcp.port==18077,http2 -Y http2
```

```text
    4   0.001219    127.0.0.1 → 127.0.0.1    HTTP2 81 SETTINGS[0]
    6   0.003336    127.0.0.1 → 127.0.0.1    HTTP2 172 Magic, SETTINGS[0], HEADERS[1]: GET /big.txt, HEADERS[3]: GET /index.html, HEADERS[5]: GET /api.json
    8   0.003668    127.0.0.1 → 127.0.0.1    HTTP2 30305 SETTINGS[0], HEADERS[1]: 200 OK, HEADERS[3]: 200 OK, HEADERS[5]: 200 OK, DATA[1], DATA[3] (text/html), DATA[5], JSON (application/json), DATA[1] (text/plain)
   10   0.006249    127.0.0.1 → 127.0.0.1    HTTP2 92 SETTINGS[0], GOAWAY[0]
   12   0.006644    127.0.0.1 → 127.0.0.1    HTTP2 83 GOAWAY[0]
```

Kvadrat qavsdagi son - stream raqami. Mijozning 6-paketida preface, SETTINGS va uchta HEADERS bitta TCP segmentida ketdi: uch so'rov uchun bitta paket, uchta ulanish ochish va uchta handshake kerak emas. Serverning 8-paketida esa DATA[1], DATA[3], DATA[5], DATA[1] tartibi ko'rinadi: kichik javoblar katta javobning o'rtasida o'tib ketdi.

### Mijoz baytlarini o'qish

Mijozdan serverga ketgan TCP payload'ni laboratoriyada ochamiz. Hex dump ushlangan oqim, o'qishga qulay bo'lishi uchun frame chegaralarida qatorlarga bo'lingan (`net.hex` bo'shliq va yangi qatorlarni e'tiborga olmaydi).

```net run
// Mijoz yuborgan baytlar (tcpdump'dan, TCP payload): preface + SETTINGS + 3 ta HEADERS + SETTINGS ACK + GOAWAY'lar
const client = net.hex(`
  505249202a20485454502f322e300d0a0d0a534d0d0a0d0a
  000000040000000000
  00001c010500000001 048662334cba7ca782418b089d5c0b8170dc0bc075df8653032a2f2a
  000005010500000003 8582bf86be
  00000d010500000005 04876075997e883d5f82bf86be
  000000040100000000
  000008070000000000 0000000000000000
  000008070000000000 0000000000000000`);
const FLAGS: Record<string, [number, string][]> = {
  DATA: [[1, "END_STREAM"], [8, "PADDED"]],
  HEADERS: [[1, "END_STREAM"], [4, "END_HEADERS"], [8, "PADDED"], [32, "PRIORITY"]],
  SETTINGS: [[1, "ACK"]],
};
const flagNames = (type: string, f: number) => (FLAGS[type] ?? []).filter(([bit]) => f & bit).map(([, n]) => n).join("|") || "-";

console.log("preface:", JSON.stringify(net.ascii(client.subarray(0, 24))));
const rows = net.http2.frames(client).map((f, i) => ({ "#": i + 1, type: f.typeName, stream: f.stream, length: f.length, flags: flagNames(f.typeName, f.flags), nomi: f.settings ? JSON.stringify(f.settings) : "" }));
net.table(rows);
```

```text
preface: "PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n"
 # | type     | stream | length | flags                  | nomi
---+----------+--------+--------+------------------------+------
 1 | SETTINGS | 0      | 0      | -                      | {}
 2 | HEADERS  | 1      | 28     | END_STREAM|END_HEADERS |
 3 | HEADERS  | 3      | 5      | END_STREAM|END_HEADERS |
 4 | HEADERS  | 5      | 13     | END_STREAM|END_HEADERS |
 5 | SETTINGS | 0      | 0      | ACK                    | {}
 6 | GOAWAY   | 0      | 8      | -                      |
 7 | GOAWAY   | 0      | 8      | -                      |
```

Birinchi 24 bayt preface. Mijozning SETTINGS'i bo'sh: hamma narsa default (Node.js shu parametrlar bilan ishlaydi). Uchta HEADERS'ning hammasida flags `END_STREAM|END_HEADERS` (0x05): GET so'rovlarida body yo'q va header block bitta frame'ga sig'di. Header block uzunliklariga e'tibor bering: 28, 5 va 13 bayt. Ikkinchi va uchinchi so'rovda takrorlanuvchi header'lar (`:method`, `:scheme`, `:authority`, `accept`) birinchisidan jadvalga tushgan va bir baytlik indeks bilan yuborilgan (78-dars). Oxirida mijoz SETTINGS ACK va ulanishni yopayotib `GOAWAY` yubordi (xato kodi `NO_ERROR`, 8 bayt payload: `Last-Stream-ID` va kod).

### Server baytlarini o'qish: aralashgan DATA

Serverning javobi 30 254 bayt. DATA payload'larining ko'pi katta, shuning uchun darsga har frame'ning 9 baytlik header'i va payload'ining birinchi 24 baytigacha qismi kiritilgan (to'liq oqim `l077.pcap` ichida). Kod frame uzunligini header'dan o'qiydi va saqlangan qismini o'tkazib yuboradi.

```net run
// Server yuborgan baytlar. DATA frame'larning faqat header'i (9 bayt) va payload'ning birinchi 24 baytigacha qismi saqlangan.
const server = net.hex(`
  000006040000000000 000300000064
  000000040100000000
  00005e010400000001 887690aa69d29ae452a9a74a6b13015db7d7075889a47e56
  000013010400000003 88c2c1c00f0d023139bf5f87497ca589d34d1f
  000017010400000005 88c3c2c10f0d023132c05f8b1d75d0620d263d4c7441ea
  004000000000000001 4773647937626876547061756863442b49362b425442564f
  000013000100000003 3c68746d6c3e73616c6f6d3c2f68746d6c3e0a
  00000c000100000005 7b226f6b223a747275657d0a
  003530000100000001 4e43434d6e636f314e4d4a736a456b71337059592f546663`);
const NAMES = ["DATA", "HEADERS", "PRIORITY", "RST_STREAM", "SETTINGS"];
const r = new net.Reader(server);
const rows: Record<string, unknown>[] = [];
const dataBytes: Record<number, number> = {};
while (r.remaining >= 9) {
  const len = r.u24(), type = r.u8(), flags = r.u8(), stream = r.u32() & 0x7fffffff;
  r.skip(Math.min(len, 24, r.remaining)); // saqlangan payload (to'liq bo'lmasligi mumkin)
  if (type === 0) dataBytes[stream] = (dataBytes[stream] ?? 0) + len;
  const flag = stream === 0 ? (flags & 1 ? "ACK" : "-") : flags & 1 ? "END_STREAM" : "-";
  rows.push({ "#": rows.length + 1, type: NAMES[type], stream, length: len, flag });
}
net.table(rows);
console.log("DATA baytlari stream bo'yicha:", JSON.stringify(dataBytes));
```

```text
 # | type     | stream | length | flag
---+----------+--------+--------+------------
 1 | SETTINGS | 0      | 6      | -
 2 | SETTINGS | 0      | 0      | ACK
 3 | HEADERS  | 1      | 94     | -
 4 | HEADERS  | 3      | 19     | -
 5 | HEADERS  | 5      | 23     | -
 6 | DATA     | 1      | 16384  | -
 7 | DATA     | 3      | 19     | END_STREAM
 8 | DATA     | 5      | 12     | END_STREAM
 9 | DATA     | 1      | 13616  | END_STREAM
DATA baytlari stream bo'yicha: {"1":30000,"3":19,"5":12}
```

Server SETTINGS'da `MAX_CONCURRENT_STREAMS=100` e'lon qildi (payload `0003 00000064`) va mijoz SETTINGS'iga ACK berdi. Uch javobning HEADERS'i ketma-ket ketdi (94, 19, 23 bayt: birinchisi jadvalni to'ldirdi, keyingilari indekslardan foydalandi). DATA'lar esa aralash: 1-stream'ning birinchi 16 384 bayti ketdi (bu `MAX_FRAME_SIZE` default'i, `END_STREAM` yo'q), keyin 3-stream va 5-stream o'z javoblarini `END_STREAM` bilan tugatdi, oxirida 1-stream'ning qolgan 13 616 baytiga qaytildi. 16 384 + 13 616 = 30 000. Bu nghttpd'ning rejalashtirish qarori: HTTP/2 tartibni belgilamaydi, serverga qaysi stream'ga qachon yozishni tanlash erkinligini beradi.

### Nega bu foydali: model

Aralashishning foydasini hisoblaymiz. 10 Mbit/s kanalda uchta javob: 600 000 baytlik katta va 5000 va 3000 baytlik ikkita kichik. Birinchi usul - ketma-ket (HTTP/1.1 bitta ulanishda: katta javob birinchi so'ralgan). Ikkinchi usul - 16 384 baytlik frame'larni stream'lar orasida navbat bilan yuborish. Bu model: faqat uzatish vaqti, RTT va yo'qolish hisobga olinmagan.

```net run
// Model: bitta 10 Mbit/s kanal, 3 ta javob. Faqat uzatish vaqti (propagation va RTT hisobga olinmagan).
const BW = 10e6, FRAME = 16384, HDR = 9;
const sizes: Record<string, number> = { "A (katta)": 600_000, "B": 5_000, "C": 3_000 };
const ms = (bytes: number) => (bytes * 8 * 1000) / BW;

// 1) Ketma-ket: har javob oldingisi tugagach (HTTP/1.1, bitta ulanishda)
function sequential() {
  let t = 0; const done: Record<string, number> = {};
  for (const [k, n] of Object.entries(sizes)) { t += ms(n); done[k] = t; }
  return done;
}
// 2) HTTP/2: stream'lar orasida navbat bilan bittadan DATA frame (round-robin)
function roundRobin() {
  const left = { ...sizes }; let t = 0; const done: Record<string, number> = {};
  while (Object.keys(left).length) {
    for (const k of Object.keys(left)) {
      const n = Math.min(FRAME, left[k]);
      t += ms(n + HDR); left[k] -= n;
      if (left[k] === 0) { done[k] = t; delete left[k]; }
    }
  }
  return done;
}
const a = sequential(), b = roundRobin();
net.table(Object.keys(sizes).map((k) => ({ javob: k, bayt: sizes[k], ketma_ket_ms: a[k].toFixed(1), http2_ms: b[k].toFixed(1) })));
```

```text
 javob     | bayt   | ketma_ket_ms | http2_ms
-----------+--------+--------------+----------
 A (katta) | 600000 | 480.0        | 486.7
 B         | 5000   | 484.0        | 17.1
 C         | 3000   | 486.4        | 19.5
```

Kichik javoblar 484-486 ms o'rniga 17-19 ms da tugadi. Katta javob 480 o'rniga 486.7 ms: farq 6.7 ms ikki kichik javob (8000 bayt = 6.4 ms) va har frame'ning 9 baytlik header'idan iborat. Multiplexing kanal sig'imini oshirmaydi, u kichik so'rovlarni katta javob orqasida kutishdan qutqaradi. Haqiqiy tarmoqda RTT va yo'qolish qo'shiladi: yo'qolishda bitta ulanishning kamchiligi 79-darsda.

### Mashq: frame tahlilchisi

`summarize` funksiyasini yozing: frame oqimidan tugagan stream'larni, ularning DATA baytlarini va `END_STREAM` kelgan frame tartib raqamini ajratib bering. Padding va 0-stream frame'lariga e'tibor bering.

```net run
type Info = { stream: number; dataBytes: number; endFrame: number };

// Frame oqimini stream bo'yicha yig'adi.
function summarize(bytes: Uint8Array): Info[] {
  // TODO: preface'ni o'tkazing, frame header'larini (length, type, flags, stream) o'qing,
  // DATA payload'idan padding'ni ayiring va END_STREAM'ni kuzating.
  return [];
}

const f = net.http2.frame;
const stream = net.concat(
  f({ type: "HEADERS", flags: 0x04, stream: 1 }),
  f({ type: "DATA", stream: 1, payload: new Uint8Array(100) }),
  f({ type: "HEADERS", flags: 0x04, stream: 3 }),
  f({ type: "DATA", flags: 0x01, stream: 3, payload: new Uint8Array(10) }),
  f({ type: "DATA", flags: 0x01, stream: 1, payload: new Uint8Array(50) }),
);
console.log(summarize(stream));
```

```net test
const g = net.http2.frame;
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const mix = net.concat(
  g({ type: "HEADERS", flags: 0x04, stream: 1 }),
  g({ type: "DATA", stream: 1, payload: new Uint8Array(100) }),
  g({ type: "HEADERS", flags: 0x04, stream: 3 }),
  g({ type: "DATA", flags: 0x01, stream: 3, payload: new Uint8Array(10) }),
  g({ type: "DATA", flags: 0x01, stream: 1, payload: new Uint8Array(50) }),
);
check("aralash stream'lar: endFrame tartibida", () => eq(summarize(mix), [{ stream: 3, dataBytes: 10, endFrame: 4 }, { stream: 1, dataBytes: 150, endFrame: 5 }]));
const padded = g({ type: "DATA", flags: 0x09, stream: 7, payload: net.concat(new Uint8Array([4]), new Uint8Array(10).fill(65), new Uint8Array(4)) });
check("PADDED DATA: padding sanalmaydi", () => eq(summarize(padded), [{ stream: 7, dataBytes: 10, endFrame: 1 }]));
const withZero = net.concat(
  g({ type: "SETTINGS" }),
  g({ type: "SETTINGS", flags: 0x01 }),
  g({ type: "PING", flags: 0x01, payload: new Uint8Array(8) }),
  g({ type: "HEADERS", flags: 0x05, stream: 9 }),
);
check("0-stream frame'lari natijaga kirmaydi, lekin sanaladi", () => eq(summarize(withZero), [{ stream: 9, dataBytes: 0, endFrame: 4 }]));
check("tugamagan stream natijada yo'q", () => eq(summarize(net.concat(g({ type: "HEADERS", flags: 0x04, stream: 1 }), g({ type: "DATA", stream: 1, payload: new Uint8Array(5) }))), []));
check("preface o'tkazib yuboriladi", () => eq(summarize(net.concat(net.fromAscii(net.http2.preface), g({ type: "SETTINGS" }), g({ type: "DATA", flags: 0x01, stream: 5, payload: new Uint8Array(3) }))), [{ stream: 5, dataBytes: 3, endFrame: 2 }]));
const cut = net.concat(g({ type: "DATA", flags: 0x01, stream: 1, payload: new Uint8Array(4) }), g({ type: "DATA", flags: 0x01, stream: 3, payload: new Uint8Array(40) }).subarray(0, 20));
check("oxirgi to'liq kelmagan frame tashlanadi", () => eq(summarize(cut), [{ stream: 1, dataBytes: 4, endFrame: 1 }]));
```

Starter bo'sh ro'yxat qaytaradi va birinchi testdan yiqiladi. Frame tartib raqami har frame uchun, shu jumladan 0-stream frame'lari uchun ham oshadi, `END_STREAM` tekshiruvi esa stream 0 dan keyin boshlanadi.

## Qachon qo'llamaslik kerak

- **HTTP/2 o'z-o'zidan tezlashtirmaydi.** Bitta katta javobni yuklab olishda frame'lash qo'shimcha overhead beradi va foyda bermaydi. Foyda ko'p mayda so'rovda, handshake'lar sonini kamaytirishda va ulanish pulini soddalashtirishda. Tez LAN'da va kam so'rovda farq sezilmaydi.
- **HTTP/1.1 davridagi hiylalar zarar qiladi.** Domain sharding (resurslarni bir necha hostname'ga bo'lish) va bir sahifada ko'p ulanish ochish HTTP/2'da bitta ulanishdagi multiplexing afzalligini yo'qotadi: har yangi ulanish yana handshake va slow start. Fayllarni bitta katta bundle'ga yig'ish ham ba'zan keraksiz.
- **"Multiplexing = parallel ishlash" tasavvuri.** Stream'lar bitta TCP ulanishidan va uning sig'imidan foydalanadi. Backend'ning o'zi bitta ish oqimida ishlasa, 100 ta stream baribir ketma-ket bajariladi. Ulanish darajasida esa bitta paket yo'qolishi hamma stream'ni to'xtatadi (79-dars).
- **Oraliq qurilmalar.** Load balancer HTTP/2'ni tugatib, backend bilan HTTP/1.1 yoki boshqa ulanishlarda gaplashishi mumkin. Mijoz bilan serverning stream limitlari mos kelmaydi, "bitta ulanishda 100 ta so'rov" backend'da 100 ta ulanishga aylanishi mumkin (92 va 93-darslar).
- **Server push.** Frame turi sifatida mavjud, lekin amalda ishlatilishi cheklangan; bu darsda ko'rilmaydi.

## Production'da

- Protokol versiyasini tekshirish: `curl -sv --http2 https://api.example.com/ -o /dev/null` chiqishida `ALPN: server accepted h2` va `< HTTP/2 200` qatorlari. Ichki xizmat uchun: `curl --http2-prior-knowledge -sv http://10.0.0.5:8080/`. `curl -sv` stream ochilishini ham ko'rsatadi: `[HTTP/2] [1] OPENED stream for ...`.
- Frame darajasida: `nghttp -nv http://host:port/path` har frame'ni (SETTINGS, HEADERS, flags) chop etadi. `tshark -Y http2` TLS'siz ushlashda frame'larni ko'rsatadi; TLS'li trafikda `SSLKEYLOGFILE` kerak (91-dars).
- Node.js: `session.remoteSettings` serverning e'lon qilgan `maxConcurrentStreams` va `initialWindowSize` qiymatlarini beradi, `session.localSettings` esa o'zingiznikini.
- Kuzatiladigan metrikalar: ochiq stream soni va `MAX_CONCURRENT_STREAMS` ga nisbati, `REFUSED_STREAM` va `RST_STREAM` soni (kod bo'yicha), `GOAWAY` soni, ulanish yoshi. Stream limiti to'la va so'rovlar navbatda kutayotgan bo'lsa, sekin handler'lar sababchi.
- Sozlash: stream limitini backend imkoniyatiga moslang (ko'p serverlar default 100 yoki 128), deploy paytida `GOAWAY(NO_ERROR)` bilan ulanishlarni tartibli bo'shating, ulanish idle timeout'larini load balancer bilan moslang (47-dars).

## Xulosa

- HTTP/2 xabarni 9 baytlik header'li binary frame'larga bo'ladi (24 bit uzunlik, tur, flag'lar, 31 bit stream raqami); semantika (metod, status, header) o'zgarmaydi.
- Stream - bitta so'rov-javob uchun mantiqiy kanal: mijoz toq raqamlar ochadi, `END_STREAM` flag'i uni yopadi. Bir ulanishdagi streamlar frame'lari aralash keladi, tartib stream ichida saqlanadi.
- Ulanish `PRI * HTTP/2.0` preface va SETTINGS bilan boshlanadi: TLS'da ALPN `h2` orqali, ochiq TCP'da prior knowledge bilan (h2c). SETTINGS'ga `ACK` beriladi.
- `MAX_CONCURRENT_STREAMS` (open va half-closed streamlar) va `MAX_FRAME_SIZE` (default 16 384) asosiy limitlar; oshgan HEADERS `REFUSED_STREAM` bilan rad etiladi.
- Xato ikki darajada: `RST_STREAM` bitta stream'ni, `GOAWAY` ulanishni to'xtatadi; `GOAWAY(NO_ERROR)` tartibli yopish.
- Multiplexing kichik so'rovlarni katta javob orqasida kutishdan qutqaradi, lekin sig'imni oshirmaydi va bitta TCP ulanishining yo'qolish ta'siridan himoya qilmaydi.
