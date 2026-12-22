---
n: 85
slug: tls-record
title: "TLS record layer"
summary: "TLS ning TCP oqimini record'larga bo'lishi: 5 baytli header, 2^14 baytlik chegara, TLS 1.3 da ichki content type va padding, AEAD bilan himoya (additional_data = header, nonce = iv XOR sequence number), kalit fazalari va sequence raqamining nolga qaytishi, close_notify va truncation. Real ushlangan TLS 1.3 oqimidagi record'lar o'zimiz yozgan ChaCha20-Poly1305 bilan keylog kalitlari orqali ochiladi, bitta bit o'zgarishi nimani buzishi ko'rsatiladi."
duration: 55
sources:
  - id: rfc8446
    note: "5.1 Record Layer (TLSPlaintext, 2^14 chegara, legacy_record_version), 5.2 TLSInnerPlaintext/TLSCiphertext va additional_data, 5.3 per-record nonce, 5.4 padding, 5.5 kalit ishlatish chegaralari, 6.1 closure alerts, 7.1 HKDF-Expand-Label, D.4 middlebox compatibility"
  - id: rfc5116
    note: "AEAD interfeysi: nonce noyobligi, tag xatosida qisman ochilgan ma'lumot qaytarilmasligi (2.1)"
quiz:
  - q: "TLS 1.3 ulanishini tshark bilan ko'rganingizda serverning Certificate xabari 'application_data' record'i ichida ketayotgani ko'rinadi. Nega?"
    options:
      - "Certificate 16 KB dan katta bo'lgani uchun TLS uni ilova ma'lumoti turida yuboradi"
      - "Server TLS 1.2 ga qaytgan, unda Certificate doim application_data ichida ketadi"
      - "Himoyalangan record'ning tashqi turi doim 23, haqiqiy turi esa shifrlangan qismda"
      - "Tshark Certificate turini tanimaydi va noma'lum record'ni application_data deydi"
    answer: 2
    explain: "RFC 8446 5.2: TLSCiphertext.opaque_type har doim 23, haqiqiy tur shifr ochilgandan keyin content'dan keyingi bayt sifatida topiladi. Laboratoriyada seq 0 record tashqarida application_data, ichida handshake (NewSessionTicket) edi. TLS 1.2 ga qaytish bo'lsa, record'lar boshqacha tuzilgan va Certificate ochiq ko'rinardi."
  - q: "Korporativ proxy yoki 'DPI' qurilmasi shifrlangan record'ning 5 baytli header'ida versiyani 0x0303 dan 0x0301 ga o'zgartirib yubordi, ma'lumot (fragment) tegmasdan qoldi. Qabul qiluvchi nima qiladi?"
    options:
      - "Tag tekshiruvi yiqilib, ulanish uziladi, chunki header additional_data ichiga kiradi"
      - "Hech narsa: legacy_record_version e'tiborga olinmaydi va ochishda ham qatnashmaydi"
      - "Versiyani kutilgan 0x0303 qiymatiga o'zi tiklab, tag'ni tekshiradi va davom etadi"
      - "Shu record'ni jimgina tashlab yuboradi va keyingi record'ni ochishda davom etadi"
    answer: 0
    explain: "Maydonning o'zi e'tiborga olinmaydi (RFC 8446 5.1), lekin additional_data = opaque_type || legacy_record_version || length (5.2): tashqi header AEAD tag'iga kiradi. Laboratoriyada tur 23 dan 22 ga o'zgartirilganda ham tag yiqildi. Qabul qiluvchi o'tkazib yuborib davom eta olmaydi, chunki sequence raqami tartibi buziladi."
  - q: "Client Finished'ni handshake kaliti bilan yubordi, keyin application kaliti bilan uchta HTTP record yubordi. Uchinchi ilova record'i qaysi sequence raqami bilan shifrlangan?"
    options:
      - "3: raqam ulanish boshidan barcha record'lar, jumladan handshake bo'yicha o'sadi"
      - "1: Finished dan keyingi sanoq davom etadi va uch record bitta raqamni oladi"
      - "0: har HTTP so'rov yangi kalit oladi, shuning uchun raqam doim noldan boshlanadi"
      - "2: kalit almashganda raqam nolga qaytadi, ya'ni uch record 0, 1, 2 ni oladi"
    answer: 3
    explain: "RFC 8446 5.3: sequence raqami har kalit uchun alohida va kalit o'zgarganda nolga qaytadi; kalit ostidagi birinchi record 0 ishlatadi. Laboratoriyada client Finished seq 0 bilan handshake kaliti ostida, server oqimidagi ilova record'lari esa yana 0 dan boshlandi. Hamma record bo'yicha emas va har record'ga bir xil nonce ham emas: u (iv XOR seq) bilan o'zgaradi."
  - q: "Server 40 KB javobni 16 KB lik record'larga bo'ldi. Tarmoqda paket yo'qolishi ko'p: birinchi record'ning oxirgi TCP segmenti yo'qolib, qayta yuborilmaguncha kelmadi. Ilova shu vaqtda record'ning oldingi qismidagi baytlarni o'qiy oladimi?"
    options:
      - "Ha: oldingi segmentlar yetib kelgan, TLS ularni kelishi bilan darhol ochib beradi"
      - "Yo'q: tag record oxirida turadi, u tekshirilmaguncha ochiq ma'lumot berib bo'lmaydi"
      - "Ha, lekin faqat ChaCha20'da, chunki u oqim shifri va tag'siz qism-qism ochiladi"
      - "Yo'q: TLS 40 KB javobning barcha record'lari kelmaguncha ilovaga bayt bermaydi"
    answer: 1
    explain: "Record AEAD birligi: tag oxirida va butun record uchun hisoblanadi, RFC 5116 tag xatosida qisman ochilgan ma'lumotni qaytarishni taqiqlaydi. Shuning uchun 16 KB record to'liq kelmaguncha ilova unga tegishli bayt ko'rmaydi. Kamroq record (masalan s_server -max_send_frag 4096 da 4113 baytli record'lar) yo'qolishda qisman oldinroq ochiladi, lekin har record uchun 22 bayt qo'shimcha ketadi."
  - q: "Ilova HTTP body'si oxirgi bayti 0x00 bo'lgan binary fayl. TLS 1.3 record'ni ochgandan keyin 'oxiridan boshlab birinchi nolmas baytni qidirish' qoidasi bu nol baytni padding deb noto'g'ri kesib tashlaydimi?"
    options:
      - "Ha, shuning uchun binary ma'lumotni yuborishdan oldin base64 qilish kerak bo'ladi"
      - "Ha, lekin faqat padding yoqilgan bo'lsa, shu sababli binary uchun u o'chiriladi"
      - "Yo'q: content dan keyin nolmas type bayti bor, qidirish unda to'xtaydi"
      - "Yo'q, chunki TLS 1.3 record'ida padding yo'q va bunday qidirish bajarilmaydi"
    answer: 2
    explain: "TLSInnerPlaintext = content || type || zeros. Skan oxiridan boshlanib birinchi nolmas baytda (type) to'xtaydi; content'ning oxirgi nol bayti type'dan oldin turadi va saqlanadi. Hammasi nol bo'lsa, qabul qiluvchi unexpected_message bilan uzadi (RFC 8446 5.4). Padding ixtiyoriy, lekin qidirish qoidasi doim bir xil."
  - q: "Mijoz ulanishni TCP FIN bilan yopdi, lekin serverdan oldin close_notify alert kelmadi. Server buni qanday talqin qilishi kerak?"
    options:
      - "Normal yopilish: TCP FIN va close_notify bir xil ma'noni bildiradi, biri yetarli"
      - "Aniq hujum: FIN faqat uchinchi tomondan keladi, barcha olingan ma'lumot yaroqsiz"
      - "Yuborilgan ma'lumot yo'qolgan: server yangi ulanishda hammasini qayta so'raydi"
      - "Oqim kesilgan bo'lishi mumkin: hammasi yetib kelgani kafolatlanmaydi"
    answer: 3
    explain: "RFC 8446 6.1: har tomon yozish tomonini yopishdan oldin close_notify yuborishi shart; transport yopilishi close_notify'dan oldin kelsa, qabul qiluvchi hammasi kelganini bilolmaydi. Aks holda hujumchi TCP FIN/RST qo'yib javobni kesib tashlashi mumkin (masalan HTTP javobini Content-Length'siz). Shuning uchun HTTP/1.1 ning Content-Length yoki chunked tugashi tekshiriladi."
  - q: "Laboratoriyadagi ikkinchi blokda client Finished server application kaliti bilan ochilmadi, o'z handshake kaliti bilan ochildi. Bundan qaysi xulosa to'g'ri?"
    options:
      - "Har yo'nalish va fazaning o'z traffic secret'i bor, undan alohida key va iv chiqadi"
      - "Server kaliti buzilgan, chunki to'g'ri kalit ikkala tomon record'larini ocha oladi"
      - "Ikki tomon bitta kalitdan foydalanadi, yo'nalishlar faqat nonce bilan farqlanadi"
      - "Tag faqat sequence raqamini tekshiradi, yiqilishga kalit emas, raqam sabab bo'lgan"
    answer: 0
    explain: "keylog faylida SERVER_HANDSHAKE_TRAFFIC_SECRET, CLIENT_HANDSHAKE_TRAFFIC_SECRET, SERVER_TRAFFIC_SECRET_0 va CLIENT_TRAFFIC_SECRET_0 alohida; har biridan HKDF-Expand-Label bilan key va iv chiqadi. Yo'nalishni yoki fazani adashtirsangiz tag yiqiladi; nonce ham, kalit ham farq qiladi."
task:
  title: "Record oqimini ajratish va nonce"
  prompt: |
    Uchta funksiyani yozing.

    - `splitRecords(buf)` - TCP oqimidan to'liq TLS record'larni ajratadi (`type`, `length`, `fragment`). To'liq kelmagan oxirgi bo'lak (yoki 5 baytdan qisqa header) `rest` bo'lib qaytadi.
    - `nonceFor(iv, seq)` - per-record nonce: 64 bitli `seq` network byte order'da chapdan nol bilan `iv` uzunligigacha to'ldiriladi va `iv` bilan XOR qilinadi. `seq` 2^32 dan katta bo'lishi mumkin (bitwise operatorlar 32 bit bilan cheklangan, ehtiyot bo'ling).
    - `parseInner(plain)` - shifr ochilgandan keyingi `content || type || zeros` ni ajratadi: oxiridan boshlab birinchi nolmas bayt content type, undan oldingisi content. Hammasi nol bo'lsa `null`.

    Testlar oqimdagi yarim record, bir nechta record, katta `seq` va padding holatlarini tekshiradi.
  lang: ts
  starter: |
    // TCP oqimi baytlar ketma-ketligi: record chegarasini u bilmaydi. Oxirgi record yarim kelgan bo'lishi mumkin.
    // Quyidagi oqim: ChangeCipherSpec (6 bayt), to'liq application_data record (94 bayt) va ikkinchi record'ning faqat 10 bayti.
    const stream = net.hex(`
      140303000101
      1703030059ba36afc56c596320e5a041392501e996bb7130ad95ec321f4903f66b91518e25c0b4a4428a30dcbbfe1ff0315fd642f813c8c527c7920ed0c00b08c7a08a8fd28e1c85b51c3562e9923c2d65fde0cd388a85d82978d95c9a75
      17030300131d25ade4a6`);

    // 1) To'liq record'larni ajrating; to'liq bo'lmagan oxirgi bo'lak `rest` bo'lib qoladi (keyingi TCP segmenti bilan to'ldiriladi).
    function splitRecords(buf: Uint8Array): { records: { type: number; length: number; fragment: Uint8Array }[]; rest: Uint8Array } {
      // TODO
      return { records: [], rest: buf };
    }

    // 2) Per-record nonce: iv XOR (64 bitli seq, network byte order, chapdan nol bilan to'ldirilgan). seq 2^32 dan katta bo'lishi mumkin.
    function nonceFor(iv: Uint8Array, seq: number): Uint8Array {
      // TODO
      return iv;
    }

    // 3) Shifr ochilgandan keyingi TLSInnerPlaintext: content || type || zeros. { type, content } qaytaring; hammasi nol bo'lsa null.
    function parseInner(plain: Uint8Array): { type: number; content: Uint8Array } | null {
      // TODO
      return null;
    }

    const { records, rest } = splitRecords(stream);
    console.log(records.map((r) => `${r.type}/${r.length}`).join(" "), "rest:", rest.length);
    console.log(net.toHex(nonceFor(net.hex("c8450d498c2a2bb5c8ee21d3"), 1), ""));
    console.log(parseInner(net.hex("48 54 54 50 17 00 00")));
  solution: |
    // TCP oqimi baytlar ketma-ketligi: record chegarasini u bilmaydi. Oxirgi record yarim kelgan bo'lishi mumkin.
    // Quyidagi oqim: ChangeCipherSpec (6 bayt), to'liq application_data record (94 bayt) va ikkinchi record'ning faqat 10 bayti.
    const stream = net.hex(`
      140303000101
      1703030059ba36afc56c596320e5a041392501e996bb7130ad95ec321f4903f66b91518e25c0b4a4428a30dcbbfe1ff0315fd642f813c8c527c7920ed0c00b08c7a08a8fd28e1c85b51c3562e9923c2d65fde0cd388a85d82978d95c9a75
      17030300131d25ade4a6`);

    // 1) To'liq record'larni ajrating; to'liq bo'lmagan oxirgi bo'lak `rest` bo'lib qoladi (keyingi TCP segmenti bilan to'ldiriladi).
    function splitRecords(buf: Uint8Array): { records: { type: number; length: number; fragment: Uint8Array }[]; rest: Uint8Array } {
      const records: { type: number; length: number; fragment: Uint8Array }[] = [];
      let off = 0;
      while (buf.length - off >= 5) {
        const length = (buf[off + 3] << 8) | buf[off + 4];
        if (buf.length - off - 5 < length) break; // record hali to'liq kelmagan
        records.push({ type: buf[off], length, fragment: buf.slice(off + 5, off + 5 + length) });
        off += 5 + length;
      }
      return { records, rest: buf.slice(off) };
    }

    // 2) Per-record nonce: iv XOR (64 bitli seq, network byte order, chapdan nol bilan to'ldirilgan). seq 2^32 dan katta bo'lishi mumkin.
    function nonceFor(iv: Uint8Array, seq: number): Uint8Array {
      const n = Uint8Array.from(iv);
      for (let i = 0; i < 8; i++) n[n.length - 1 - i] ^= Math.floor(seq / 2 ** (8 * i)) & 0xff;
      return n;
    }

    // 3) Shifr ochilgandan keyingi TLSInnerPlaintext: content || type || zeros. { type, content } qaytaring; hammasi nol bo'lsa null.
    function parseInner(plain: Uint8Array): { type: number; content: Uint8Array } | null {
      let end = plain.length;
      while (end > 0 && plain[end - 1] === 0) end--; // oxiridan boshlab birinchi nolmas bayt - content type
      if (end === 0) return null;
      return { type: plain[end - 1], content: plain.slice(0, end - 1) };
    }

    const { records, rest } = splitRecords(stream);
    console.log(records.map((r) => `${r.type}/${r.length}`).join(" "), "rest:", rest.length);
    console.log(net.toHex(nonceFor(net.hex("c8450d498c2a2bb5c8ee21d3"), 1), ""));
    console.log(parseInner(net.hex("48 54 54 50 17 00 00")));
  solutionNotes: |
    - `splitRecords` header'ning 3-4 baytidan uzunlikni oladi va faqat `5 + length` bayt mavjud bo'lsa record'ni ajratadi. Qolgani `rest` ga qaytadi: TCP segment chegarasi record chegarasiga to'g'ri kelmaydi, shuning uchun qabul qiluvchi doim buferlaydi.
    - `nonceFor` da `seq >> 8` ishlatib bo'lmaydi: JS bitwise amallari 32 bitga kesadi. `Math.floor(seq / 2 ** (8 * i)) & 0xff` har bayt uchun to'g'ri ishlaydi.
    - `parseInner` oxiridan boshlab nol baytlarni (padding) o'tkazadi; birinchi nolmas bayt content type. Content ichidagi nollar type'dan oldin turgani uchun saqlanadi.
    - Hammasi nol bo'lsa, RFC 8446 5.4 bo'yicha unexpected_message: shuning uchun `null`.
  checklist:
    - "Yarim record `rest` ga qaytadi, qayta chaqiriqda yo'qolmaydi"
    - "Header to'liq, fragment to'liq bo'lmasa ham record ajratilmaydi"
    - "Nonce 2^32 dan katta seq da ham to'g'ri"
    - "Padding olib tashlanadi, content ichidagi nol baytlar saqlanadi"
---

## Muammo

Ikki xil savol production'da tez-tez uchraydi. Birinchisi: Wireshark yoki `tshark` bilan TLS 1.3 ulanishini ko'rasiz va ClientHello, ServerHello'dan keyin hamma narsa "Application Data" bo'lib qoladi: serverning sertifikati, `Finished`, session ticket, haqiqiy HTTP javobi. Handshake qayerda? Ikkinchisi: yuqori yuklangan servisda hozir va keyin ``bad record mac` (OpenSSL xabari), `ECONNRESET` yoki uzun javoblar oxirida kutilmagan EOF kelib turadi; ularning ba'zisi yo'ldagi qurilma baytni o'zgartirgani, ba'zisi javob kesilgani, ba'zisi kalit mos kelmagani bilan bog'liq.

Ikkalasi ham TLS ning eng pastki qatlamini, **record layer**ni tushunmasdan hal bo'lmaydi. TCP baytlar oqimi beradi va xabar chegarasini bilmaydi. TLS uni record'larga bo'ladi, har birini alohida shifrlaydi va tasdiqlaydi. Bu darsda record'ning tuzilishi, nonce qanday hosil bo'lishi, kalit fazalari va ulanish qanday yopilishini real ushlangan trafik ustida ko'ramiz. Kriptografik asoslar (AEAD, nonce, tag) 84-darsda tushuntirilgan; handshake'ning o'zi 86-darsda.

## Asosiy g'oya

### Record: TCP oqimidagi chegara

TLS ma'lumotni **record**larga bo'ladi. Har record 5 baytlik header va fragment'dan iborat:

| Offset | Uzunlik | Maydon | Ma'nosi |
|--------|---------|--------|---------|
| 0 | 1 | `type` | 20 `change_cipher_spec`, 21 `alert`, 22 `handshake`, 23 `application_data` |
| 1 | 2 | `legacy_record_version` | tarixiy maydon, 0x0303 (TLS 1.2) yoki ClientHello'da 0x0301 |
| 3 | 2 | `length` | keyingi fragment uzunligi |
| 5 | `length` | `fragment` | shifrlanmagan yoki shifrlangan ma'lumot |

Ochiq (himoyalanmagan) record'da fragment 2^14 baytdan oshmaydi (RFC 8446 5.1), oshsa qabul qiluvchi `record_overflow` alert bilan uzadi. Himoyalangan record'da chegara 2^14 + 256 bayt (5.2): ichki tur baytini va AEAD tag'ini hisobga oladi.

Real ushlashda ClientHello record'i `16 03 01 00 ff ...` bilan, ServerHello esa `16 03 03 00 7a ...` bilan boshlandi: tur 22 (handshake), versiya 0x0301 va 0x0303, keyin uzunlik. RFC 8446 5.1 buni shunday talab qiladi: boshlang'ich ClientHello'da versiya 0x0301 bo'lishi mumkin (moslik uchun), qolgan record'larda 0x0303.

### Himoyalangan record: nega hammasi application_data

TLS 1.3 da shifrlash boshlangandan keyin har record shu tuzilishda:

- Ichkarida `TLSInnerPlaintext = content || type || zeros`: haqiqiy ma'lumot, uning haqiqiy turi (22, 23 yoki 21) va ixtiyoriy nol baytlar (padding).
- Tashqarida header: tur har doim 23, versiya har doim 0x0303, uzunlik. Shifrlangan qismning o'zi `AEAD(content || type || zeros)`.

Tashqi tur 23 qilib qo'yilgan, chunki eski middlebox'lar noma'lum tur ko'rsa ulanishni buzardi. Haqiqiy tur faqat ochilgandan keyin ko'rinadi: shuning uchun `tshark` kalitsiz handshake'ning shifrlangan qismini ko'rsatolmaydi va hammasi `application_data` bo'lib turadi.

Padding bilan trafik tahlilidan himoyalanish mumkin: nol baytlar qo'shib record'ni kattalashtirish. Qabul qiluvchi oxiridan boshlab birinchi nolmas baytni topadi: u content type. Hammasi nol bo'lsa, `unexpected_message` alert (RFC 8446 5.4). Handshake va alert record'lari bo'sh content bilan yuborilmaydi, application_data bo'sh bo'lishi mumkin.

### AEAD: header ham tag'ga kiradi

Shifrlash 84-darsdagi AEAD interfeysi bilan: `AEAD(key, nonce, additional_data, plaintext)`. TLS 1.3 da `additional_data` - record'ning 5 baytlik header'i, ya'ni `opaque_type || legacy_record_version || length`. Demak header'ni o'zgartirish (hatto o'qilmaydigan maydonni) tag'ni buzadi.

Nonce har record uchun alohida: 64 bitli sequence raqami network byte order'da chapdan nol bilan `iv` uzunligigacha (ChaCha20-Poly1305 va AES-GCM uchun 12 bayt) to'ldiriladi va traffic key bilan birga olingan `iv` bilan XOR qilinadi (5.3). Sequence raqami ulanish boshida 0 va har record'dan keyin bittaga oshadi; u wire'da yuborilmaydi, ikki tomon o'zi sanaydi.

### Kalit fazalari

Har yo'nalish va har faza uchun alohida traffic secret bor, undan `key` (HKDF-Expand-Label "key") va `iv` ("iv") olinadi (RFC 8446 7.1, 7.3). Handshake davomida server `server_handshake_traffic_secret`, client `client_handshake_traffic_secret` ostida yuboradi; Finished'dan keyin `*_application_traffic_secret_0` ga o'tadi. Kalit o'zgarganda sequence raqami nolga qaytadi: yangi kalit ostidagi birinchi record 0 dan boshlanadi (5.3). Shuning uchun bitta ulanishda server bir necha marta "seq 0" yuboradi: bir marta handshake kaliti bilan, bir marta application kaliti bilan.

## Chuqurroq: record'ning chegaralari

### Record o'lchami va kechikish

Record AEAD birligi: tag record oxirida va butun record uchun hisoblanadi. Qabul qiluvchi tag'ni tekshirmasdan ochilgan ma'lumotni ilovaga bermaydi (RFC 5116 tag xatosida qisman ochilgan ma'lumot qaytarilmasligini talab qiladi). Natija: 16 KB lik record'ning oxirgi TCP segmenti yo'qolsa, ilova shu record'ning oldingi baytlarini ham ko'rmaydi. Kichik record kichik kechikish beradi, lekin har record 5 baytlik header, 1 bayt ichki tur va 16 bayt tag, ya'ni 22 bayt qo'shimcha ketadi. Misol: `s_server -max_send_frag 4096` da record'lar 4113 bayt (4096 + 1 + 16).

### Kalit ishlatish chegarasi

Bitta kalit bilan cheksiz ko'p record shifrlab bo'lmaydi. AES-GCM uchun RFC 8446 5.5 bitta ulanishda 2^24.5 tagacha to'liq o'lchamli record (24 million atrofida) deb ko'rsatadi va undan oldin kalitni almashtirishni tavsiya etadi. ChaCha20-Poly1305 uchun 64 bitli sequence raqami xavfsizlik chegarasiga yetmasdan oldin to'lib ketardi. Kalitni almashtirish `KeyUpdate` handshake xabari bilan (RFC 8446 4.6.3): yuboruvchi shu xabarni eski kalit bilan yuboradi va keyingi record'larni yangi kalit va nolga qaytgan sequence raqami bilan shifrlaydi. Uzoq yashaydigan ulanishlar (gRPC stream, WebSocket) uchun bu muhim.

### change_cipher_spec: nima uchun 6 baytlik record

Real ushlashda ikkala tomon ham `14 03 03 00 01 01` yuboradi: tur 20, bir baytlik fragment. TLS 1.3 da bu xabar hech narsa qilmaydi, u faqat middlebox moslik rejimi uchun (RFC 8446 D.4): handshake TLS 1.2 ning qayta ulanishiga o'xshab ko'rinadi. Qabul qiluvchi uni e'tiborsiz qoldiradi. Dump'da ko'rsangiz, noto'g'ri deb o'ylamang.

### Yopilish: close_notify va truncation

TCP FIN "bu tomon ma'lumot yubormaydi" deydi, lekin hujumchi ham FIN yoki RST qo'ya oladi. Agar TLS javobni "TCP yopildi" bilan tugadi deb hisoblasa, hujumchi javobni o'rtadan kesib, ilovaga to'liq javob kabi ko'rsatishi mumkin. Shuning uchun har tomon yozish tomonini yopishdan oldin **close_notify** alert'ini yuboradi (RFC 8446 6.1). close_notify'dan oldin transport yopilsa, qabul qiluvchi hamma ma'lumot yetib kelganini bilmaydi. Real ushlashda ikkala yo'nalishda ham oxirgi record 19 baytlik edi: ichida alert (tur 21), ikki bayt `01 00` (warning, close_notify).

## Misol: real oqimni ochish

### Ushlash

Ikki jarayon loopback'da: `openssl s_server` (ChaCha20-Poly1305 bilan, `-keylogfile` ni yozadi) va `s_client`. Trafikni `tcpdump` ushladi.

```bash
tcpdump -i lo -nn -w r85.pcap 'tcp port 14485' &
openssl s_server -accept 14485 -cert srv.crt -key srv.key -tls1_3 \
  -ciphersuites TLS_CHACHA20_POLY1305_SHA256 -num_tickets 1 \
  -keylogfile r85.keylog -WWW -quiet &
printf 'GET /ping.json HTTP/1.0\r\n\r\n' | openssl s_client -connect 127.0.0.1:14485 \
  -servername api.example.com -tls1_3 -ciphersuites TLS_CHACHA20_POLY1305_SHA256 -quiet
tshark -r r85.pcap -Y tls -T fields -e frame.number -e tcp.srcport -e tls.record.length -e tls.record.version
```

```text
4 53382 255 0x0301
6 14485 122,1,23,456,95,53 0x0303,0x0303,0x0303,0x0303,0x0303,0x0303
8 53382 1,53 0x0303,0x0303
9 53382 44 0x0303
10 14485 234 0x0303
11 14485 89 0x0303
12 14485 19 0x0303
14 53382 19 0x0303
```

Har qator bitta TCP segment. 4-kadr: client'ning ClientHello'si (255 baytlik fragment, versiya 0x0301). 6-kadr: server'ning bitta TCP segmentidagi oltita record: ServerHello (122), change_cipher_spec (1), so'ngra to'rtta shifrlangan record: 23 (EncryptedExtensions), 456 (Certificate), 95 (CertificateVerify), 53 (Finished). Birinchi ikkitasi ochiq (handshake va change_cipher_spec), keyingi to'rttasi application_data ko'rinishida, lekin ichida handshake xabarlari. 8-kadrda client'ning change_cipher_spec'i va 53 baytlik Finished'i. 9-kadr: HTTP so'rovi (44), 10-kadr: session ticket (234), 11: HTTP javobi (89), 12 va 14: ikkala tomonning close_notify'i (19).

Kattaroq javobda (40 KB fayl) server record'lar bo'yicha shunday ketdi (`tshark -r big.pcap -Y "tcp.srcport==14485 && tls.record.length"`):

```text
6 122,1,23,456,96,53
10 234
11 16401
13 16401
14 7294
15 19
```

16401 = 2^14 + 1 + 16: to'liq o'lchamli record, ya'ni 16384 bayt ilova ma'lumoti, 1 bayt ichki tur va 16 bayt tag. 40045 baytlik javob 16384 + 16384 + 7277 ga bo'lindi (7277 + 17 = 7294).

### Kalitlarni keylog'dan olish

`-keylogfile` har ulanish uchun `LABEL client_random secret` qatorlarini yozadi. Bizga kerak yorliqlar: `SERVER_TRAFFIC_SECRET_0` (server application secret) va `CLIENT_HANDSHAKE_TRAFFIC_SECRET`. Undan `key` va `iv` olish RFC 8446 7.1 dagi `HKDF-Expand-Label` bilan: `label = "tls13 " + nom`, context bo'sh. Chiqish 32 baytdan kam bo'lgani uchun bitta HMAC blok yetadi:

```ts
import { createHmac } from "node:crypto";

function expandLabel(secret: Buffer, label: string, length: number): Buffer {
  const full = Buffer.from("tls13 " + label);
  const info = Buffer.concat([Buffer.from([length >> 8, length & 255, full.length]), full, Buffer.from([0])]);
  return createHmac("sha256", secret).update(Buffer.concat([info, Buffer.from([1])])).digest().subarray(0, length);
}
// key = expandLabel(secret, "key", 32); iv = expandLabel(secret, "iv", 12)
```

```bash
node keyiv.mjs r85.keylog SERVER_TRAFFIC_SECRET_0
```

```text
key 9ca2faf57ebc76e423b48b41c745072b4f141bb7d1d887abfc175adb2b817ba6
iv  c8450d498c2a2bb5c8ee21d3
```

### Server oqimining oxirgi uch record'i

Laboratoriya bloki 84-darsdagi ChaCha20-Poly1305 ni qayta ishlatadi (kod bloki mustaqil bo'lishi kerak, shuning uchun u yana kiritilgan). Server oqimining oxirgi uch record'ini (ticket, javob, alert) application kaliti bilan ochamiz. Har record uchun nonce `iv XOR seq` va additional_data = header.

```net run
const rotl = (x: number, n: number) => ((x << n) | (x >>> (32 - n))) >>> 0;
function chachaBlock(key: Uint8Array, counter: number, nonce: Uint8Array): Uint8Array {
  const dv = (b: Uint8Array) => new DataView(b.buffer, b.byteOffset, b.byteLength);
  const s = new Uint32Array(16);
  s.set([0x61707865, 0x3320646e, 0x79622d32, 0x6b206574]);
  for (let i = 0; i < 8; i++) s[4 + i] = dv(key).getUint32(i * 4, true);
  s[12] = counter;
  for (let i = 0; i < 3; i++) s[13 + i] = dv(nonce).getUint32(i * 4, true);
  const x = Uint32Array.from(s);
  const qr = (a: number, b: number, c: number, d: number) => {
    x[a] = (x[a] + x[b]) >>> 0; x[d] = rotl(x[d] ^ x[a], 16);
    x[c] = (x[c] + x[d]) >>> 0; x[b] = rotl(x[b] ^ x[c], 12);
    x[a] = (x[a] + x[b]) >>> 0; x[d] = rotl(x[d] ^ x[a], 8);
    x[c] = (x[c] + x[d]) >>> 0; x[b] = rotl(x[b] ^ x[c], 7);
  };
  for (let i = 0; i < 10; i++) {
    qr(0, 4, 8, 12); qr(1, 5, 9, 13); qr(2, 6, 10, 14); qr(3, 7, 11, 15);
    qr(0, 5, 10, 15); qr(1, 6, 11, 12); qr(2, 7, 8, 13); qr(3, 4, 9, 14);
  }
  const out = new Uint8Array(64);
  for (let i = 0; i < 16; i++) dv(out).setUint32(i * 4, (x[i] + s[i]) >>> 0, true);
  return out;
}
function chacha20(key: Uint8Array, counter: number, nonce: Uint8Array, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(data.length);
  for (let off = 0; off < data.length; off += 64) {
    const ks = chachaBlock(key, counter + off / 64, nonce);
    for (let i = 0; i < 64 && off + i < data.length; i++) out[off + i] = data[off + i] ^ ks[i];
  }
  return out;
}
function leNum(b: Uint8Array): bigint {
  let n = 0n;
  for (let i = b.length - 1; i >= 0; i--) n = (n << 8n) | BigInt(b[i]);
  return n;
}
function poly1305(key: Uint8Array, msg: Uint8Array): Uint8Array {
  const r = leNum(key.slice(0, 16)) & 0x0ffffffc0ffffffc0ffffffc0fffffffn;
  const s = leNum(key.slice(16, 32));
  const p = (1n << 130n) - 5n;
  let acc = 0n;
  for (let i = 0; i < msg.length; i += 16) {
    const blk = msg.slice(i, i + 16);
    acc = ((acc + leNum(blk) + (1n << BigInt(8 * blk.length))) * r) % p;
  }
  let t = (acc + s) & ((1n << 128n) - 1n);
  const tag = new Uint8Array(16);
  for (let i = 0; i < 16; i++) { tag[i] = Number(t & 0xffn); t >>= 8n; }
  return tag;
}
function macData(aad: Uint8Array, ct: Uint8Array): Uint8Array {
  const pad = (n: number) => new Uint8Array((16 - (n % 16)) % 16);
  const w = new net.Writer();
  w.bytes(aad).bytes(pad(aad.length)).bytes(ct).bytes(pad(ct.length));
  const lens = new Uint8Array(16);
  new DataView(lens.buffer).setBigUint64(0, BigInt(aad.length), true);
  new DataView(lens.buffer).setBigUint64(8, BigInt(ct.length), true);
  return net.concat(w.toBytes(), lens);
}
function seal(key: Uint8Array, nonce: Uint8Array, aad: Uint8Array, pt: Uint8Array): Uint8Array {
  const otk = chachaBlock(key, 0, nonce).slice(0, 32);
  const ct = chacha20(key, 1, nonce, pt);
  return net.concat(ct, poly1305(otk, macData(aad, ct)));
}
function open(key: Uint8Array, nonce: Uint8Array, aad: Uint8Array, boxed: Uint8Array): Uint8Array | null {
  const ct = boxed.slice(0, boxed.length - 16), tag = boxed.slice(boxed.length - 16);
  const otk = chachaBlock(key, 0, nonce).slice(0, 32);
  const want = poly1305(otk, macData(aad, ct));
  let diff = 0;
  for (let i = 0; i < 16; i++) diff |= want[i] ^ tag[i];
  return diff === 0 ? chacha20(key, 1, nonce, ct) : null;
}

// openssl s_server -> s_client (TLS_CHACHA20_POLY1305_SHA256), tcpdump bilan ushlangan record'lar.
// Server oqimining oxirgi uchta record'i (application traffic kaliti ostida):
const serverApp = net.hex(`
  17030300ea931a82e61a7124717cae8d9961b79ac661396a40709025a5428c134f0a03ebfeaf472c8cfe20146d61a942
  94a815af71b73cd5702bb8a46579025a2b52d9c9b4a24378639d89439c916947456242a6f00cd4fce0bd9869bc72a5c3
  5896aabfcb8256b7cc999f9761f94ad6617190ec34e49d1b22dc408e7a93ba5b3c37d548e162fccbcde4f0d8c3589806
  113d5609e90b20058cee23763e39744d37b1325eb1f4f63d9bea0f8041cff3b48a1a8778b64e0c20c406f07f200d0a55
  ee8d4013940c5719e245898a89babdef034273ba252a9b75b58a2129a684c947f10e305e5f9e87b39dc3aeaf67698f
  1703030059ba36afc56c596320e5a041392501e996bb7130ad95ec321f4903f66b91518e25c0b4a4428a30dcbbfe1ff0
  315fd642f813c8c527c7920ed0c00b08c7a08a8fd28e1c85b51c3562e9923c2d65fde0cd388a85d82978d95c9a75
  17030300131d25ade4a6d55798680611d4cd3ff0ef1accf4`);
// Client oqimidagi Finished record'i (handshake traffic kaliti ostida):
const clientFinished = net.hex(`
  1703030035987675a6f67d9d5a63bf16c5c49606cfccdd4ee3a99c23f4e880939eed65422f65f5e3fe0bbb27aa8a97c6
  66fe50111294eb9c861c`);
// keylog'dagi traffic secret'lardan HKDF-Expand-Label("key", 32) va ("iv", 12) bilan hisoblangan.
const serverKey = net.hex("9ca2faf57ebc76e423b48b41c745072b4f141bb7d1d887abfc175adb2b817ba6");
const serverIv = net.hex("c8450d498c2a2bb5c8ee21d3");
const clientHsKey = net.hex("79b5f584162495be6f3b080489bc2de2eb3829cb254c39e6108bd53981d7d715");
const clientHsIv = net.hex("9494cc9560f21a00a7eb5c58");

// RFC 8446 5.3: nonce = iv XOR (64 bitli seq, chapdan nol bilan to'ldirilgan)
function nonceFor(iv: Uint8Array, seq: number): Uint8Array {
  const n = Uint8Array.from(iv);
  for (let i = 0; i < 8; i++) n[n.length - 1 - i] ^= Math.floor(seq / 2 ** (8 * i)) & 0xff;
  return n;
}
// Record'ni ochadi: additional_data = 5 baytlik header. Muvaffaqiyatda { type, content }, aks holda null.
function unprotect(rec: Uint8Array, key: Uint8Array, iv: Uint8Array, seq: number) {
  const header = rec.slice(0, 5);
  const pt = open(key, nonceFor(iv, seq), header, rec.slice(5));
  if (!pt) return null;
  let end = pt.length;
  while (end > 0 && pt[end - 1] === 0) end--; // padding'ni olib tashlash
  return { type: pt[end - 1], content: pt.slice(0, end - 1) };
}
const typeName = (t: number) => ({ 21: "alert", 22: "handshake", 23: "application_data" } as Record<number, string>)[t] ?? String(t);

const rows: Record<string, unknown>[] = [];
net.tls.records(serverApp).forEach((r, seq) => {
  const raw = net.concat(new Uint8Array([r.type, 3, 3, r.length >> 8, r.length & 255]), r.fragment);
  const inner = unprotect(raw, serverKey, serverIv, seq)!;
  const show = inner.type === 23 ? JSON.stringify(net.ascii(inner.content).split("\r\n\r\n")[1]) : net.toHex(inner.content.slice(0, 8), "") + (inner.content.length > 8 ? "..." : "");
  rows.push({ seq, wire_type: r.typeName, wire_len: r.length, nonce: net.toHex(nonceFor(serverIv, seq), ""), inner_type: typeName(inner.type), inner_len: inner.content.length, content: show });
});
net.table(rows);
```

```text
 seq | wire_type        | wire_len | nonce                    | inner_type       | inner_len | content
-----+------------------+----------+--------------------------+------------------+-----------+--------------------------------------
 0   | application_data | 234      | c8450d498c2a2bb5c8ee21d3 | handshake        | 217       | 040000d500001c20...
 1   | application_data | 89       | c8450d498c2a2bb5c8ee21d2 | application_data | 72        | "{\"status\":\"ok\",\"points\":3}\n"
 2   | application_data | 19       | c8450d498c2a2bb5c8ee21d1 | alert            | 2         | 0100
```

`seq` 0 dan boshlanadi (bu kalit ostidagi birinchi record). Nonce'ning oxirgi baytlari `d3`, `d2`, `d1`: `iv` ning oxirgi baytiga `seq` XOR qilingan (`d3 ^ 1 = d2`, `d3 ^ 2 = d1`). Tashqarida uchalasi ham `application_data`, ichkarida birinchisi `handshake` (234 baytlik NewSessionTicket: `04 0000d5` - xabar turi 4 va uzunlik 213), ikkinchisi haqiqiy HTTP javobi, uchinchisi `01 00` alert (warning, close_notify). Ya'ni `tshark` "Application Data" deb ko'rsatgan 89 baytlik record ichida 72 bayt HTTP javobi bor.

### Nima yiqiladi

Xuddi shu record'lar bilan beshta buzilish va ikkita to'g'ri holat:

```net run
const rotl = (x: number, n: number) => ((x << n) | (x >>> (32 - n))) >>> 0;
function chachaBlock(key: Uint8Array, counter: number, nonce: Uint8Array): Uint8Array {
  const dv = (b: Uint8Array) => new DataView(b.buffer, b.byteOffset, b.byteLength);
  const s = new Uint32Array(16);
  s.set([0x61707865, 0x3320646e, 0x79622d32, 0x6b206574]);
  for (let i = 0; i < 8; i++) s[4 + i] = dv(key).getUint32(i * 4, true);
  s[12] = counter;
  for (let i = 0; i < 3; i++) s[13 + i] = dv(nonce).getUint32(i * 4, true);
  const x = Uint32Array.from(s);
  const qr = (a: number, b: number, c: number, d: number) => {
    x[a] = (x[a] + x[b]) >>> 0; x[d] = rotl(x[d] ^ x[a], 16);
    x[c] = (x[c] + x[d]) >>> 0; x[b] = rotl(x[b] ^ x[c], 12);
    x[a] = (x[a] + x[b]) >>> 0; x[d] = rotl(x[d] ^ x[a], 8);
    x[c] = (x[c] + x[d]) >>> 0; x[b] = rotl(x[b] ^ x[c], 7);
  };
  for (let i = 0; i < 10; i++) {
    qr(0, 4, 8, 12); qr(1, 5, 9, 13); qr(2, 6, 10, 14); qr(3, 7, 11, 15);
    qr(0, 5, 10, 15); qr(1, 6, 11, 12); qr(2, 7, 8, 13); qr(3, 4, 9, 14);
  }
  const out = new Uint8Array(64);
  for (let i = 0; i < 16; i++) dv(out).setUint32(i * 4, (x[i] + s[i]) >>> 0, true);
  return out;
}
function chacha20(key: Uint8Array, counter: number, nonce: Uint8Array, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(data.length);
  for (let off = 0; off < data.length; off += 64) {
    const ks = chachaBlock(key, counter + off / 64, nonce);
    for (let i = 0; i < 64 && off + i < data.length; i++) out[off + i] = data[off + i] ^ ks[i];
  }
  return out;
}
function leNum(b: Uint8Array): bigint {
  let n = 0n;
  for (let i = b.length - 1; i >= 0; i--) n = (n << 8n) | BigInt(b[i]);
  return n;
}
function poly1305(key: Uint8Array, msg: Uint8Array): Uint8Array {
  const r = leNum(key.slice(0, 16)) & 0x0ffffffc0ffffffc0ffffffc0fffffffn;
  const s = leNum(key.slice(16, 32));
  const p = (1n << 130n) - 5n;
  let acc = 0n;
  for (let i = 0; i < msg.length; i += 16) {
    const blk = msg.slice(i, i + 16);
    acc = ((acc + leNum(blk) + (1n << BigInt(8 * blk.length))) * r) % p;
  }
  let t = (acc + s) & ((1n << 128n) - 1n);
  const tag = new Uint8Array(16);
  for (let i = 0; i < 16; i++) { tag[i] = Number(t & 0xffn); t >>= 8n; }
  return tag;
}
function macData(aad: Uint8Array, ct: Uint8Array): Uint8Array {
  const pad = (n: number) => new Uint8Array((16 - (n % 16)) % 16);
  const w = new net.Writer();
  w.bytes(aad).bytes(pad(aad.length)).bytes(ct).bytes(pad(ct.length));
  const lens = new Uint8Array(16);
  new DataView(lens.buffer).setBigUint64(0, BigInt(aad.length), true);
  new DataView(lens.buffer).setBigUint64(8, BigInt(ct.length), true);
  return net.concat(w.toBytes(), lens);
}
function seal(key: Uint8Array, nonce: Uint8Array, aad: Uint8Array, pt: Uint8Array): Uint8Array {
  const otk = chachaBlock(key, 0, nonce).slice(0, 32);
  const ct = chacha20(key, 1, nonce, pt);
  return net.concat(ct, poly1305(otk, macData(aad, ct)));
}
function open(key: Uint8Array, nonce: Uint8Array, aad: Uint8Array, boxed: Uint8Array): Uint8Array | null {
  const ct = boxed.slice(0, boxed.length - 16), tag = boxed.slice(boxed.length - 16);
  const otk = chachaBlock(key, 0, nonce).slice(0, 32);
  const want = poly1305(otk, macData(aad, ct));
  let diff = 0;
  for (let i = 0; i < 16; i++) diff |= want[i] ^ tag[i];
  return diff === 0 ? chacha20(key, 1, nonce, ct) : null;
}

// openssl s_server -> s_client (TLS_CHACHA20_POLY1305_SHA256), tcpdump bilan ushlangan record'lar.
// Server oqimining oxirgi uchta record'i (application traffic kaliti ostida):
const serverApp = net.hex(`
  17030300ea931a82e61a7124717cae8d9961b79ac661396a40709025a5428c134f0a03ebfeaf472c8cfe20146d61a942
  94a815af71b73cd5702bb8a46579025a2b52d9c9b4a24378639d89439c916947456242a6f00cd4fce0bd9869bc72a5c3
  5896aabfcb8256b7cc999f9761f94ad6617190ec34e49d1b22dc408e7a93ba5b3c37d548e162fccbcde4f0d8c3589806
  113d5609e90b20058cee23763e39744d37b1325eb1f4f63d9bea0f8041cff3b48a1a8778b64e0c20c406f07f200d0a55
  ee8d4013940c5719e245898a89babdef034273ba252a9b75b58a2129a684c947f10e305e5f9e87b39dc3aeaf67698f
  1703030059ba36afc56c596320e5a041392501e996bb7130ad95ec321f4903f66b91518e25c0b4a4428a30dcbbfe1ff0
  315fd642f813c8c527c7920ed0c00b08c7a08a8fd28e1c85b51c3562e9923c2d65fde0cd388a85d82978d95c9a75
  17030300131d25ade4a6d55798680611d4cd3ff0ef1accf4`);
// Client oqimidagi Finished record'i (handshake traffic kaliti ostida):
const clientFinished = net.hex(`
  1703030035987675a6f67d9d5a63bf16c5c49606cfccdd4ee3a99c23f4e880939eed65422f65f5e3fe0bbb27aa8a97c6
  66fe50111294eb9c861c`);
// keylog'dagi traffic secret'lardan HKDF-Expand-Label("key", 32) va ("iv", 12) bilan hisoblangan.
const serverKey = net.hex("9ca2faf57ebc76e423b48b41c745072b4f141bb7d1d887abfc175adb2b817ba6");
const serverIv = net.hex("c8450d498c2a2bb5c8ee21d3");
const clientHsKey = net.hex("79b5f584162495be6f3b080489bc2de2eb3829cb254c39e6108bd53981d7d715");
const clientHsIv = net.hex("9494cc9560f21a00a7eb5c58");

// RFC 8446 5.3: nonce = iv XOR (64 bitli seq, chapdan nol bilan to'ldirilgan)
function nonceFor(iv: Uint8Array, seq: number): Uint8Array {
  const n = Uint8Array.from(iv);
  for (let i = 0; i < 8; i++) n[n.length - 1 - i] ^= Math.floor(seq / 2 ** (8 * i)) & 0xff;
  return n;
}
// Record'ni ochadi: additional_data = 5 baytlik header. Muvaffaqiyatda { type, content }, aks holda null.
function unprotect(rec: Uint8Array, key: Uint8Array, iv: Uint8Array, seq: number) {
  const header = rec.slice(0, 5);
  const pt = open(key, nonceFor(iv, seq), header, rec.slice(5));
  if (!pt) return null;
  let end = pt.length;
  while (end > 0 && pt[end - 1] === 0) end--; // padding'ni olib tashlash
  return { type: pt[end - 1], content: pt.slice(0, end - 1) };
}
const typeName = (t: number) => ({ 21: "alert", 22: "handshake", 23: "application_data" } as Record<number, string>)[t] ?? String(t);

const recs = net.tls.records(serverApp).map((r) => net.concat(new Uint8Array([r.type, 3, 3, r.length >> 8, r.length & 255]), r.fragment));
const rows: { tajriba: string; natija: string }[] = [];
const attempt = (name: string, rec: Uint8Array, key: Uint8Array, iv: Uint8Array, seq: number) => {
  const r = unprotect(rec, key, iv, seq);
  rows.push({ tajriba: name, natija: r ? `OK, ichki tur = ${typeName(r.type)}, ${r.content.length} bayt` : "tag xato (bad_record_mac)" });
};
attempt("asl record (seq 1)", recs[1], serverKey, serverIv, 1);
attempt("seq noto'g'ri (0 o'rniga 1)", recs[1], serverKey, serverIv, 0);
const flipped = Uint8Array.from(recs[1]);
flipped[20] ^= 1;
attempt("shifrmatnda 1 bit o'zgardi", flipped, serverKey, serverIv, 1);
const retyped = Uint8Array.from(recs[1]);
retyped[0] = 22;
attempt("header: tur 23 -> 22 (AAD)", retyped, serverKey, serverIv, 1);
const tagFlipped = Uint8Array.from(recs[1]);
tagFlipped[tagFlipped.length - 1] ^= 0x80;
attempt("tag'ning oxirgi biti", tagFlipped, serverKey, serverIv, 1);
attempt("client Finished, server kaliti bilan", clientFinished, serverKey, serverIv, 0);
attempt("client Finished, o'z kaliti bilan (seq 0)", clientFinished, clientHsKey, clientHsIv, 0);
net.table(rows);
```

```text
 tajriba                                   | natija
-------------------------------------------+-------------------------------------------
 asl record (seq 1)                        | OK, ichki tur = application_data, 72 bayt
 seq noto'g'ri (0 o'rniga 1)               | tag xato (bad_record_mac)
 shifrmatnda 1 bit o'zgardi                | tag xato (bad_record_mac)
 header: tur 23 -> 22 (AAD)                | tag xato (bad_record_mac)
 tag'ning oxirgi biti                      | tag xato (bad_record_mac)
 client Finished, server kaliti bilan      | tag xato (bad_record_mac)
 client Finished, o'z kaliti bilan (seq 0) | OK, ichki tur = handshake, 36 bayt
```

Faqat asl record to'g'ri kalit, to'g'ri sequence raqami va to'liq o'zgarmagan baytlar bilan ochildi. Sequence raqami, shifrmatndagi bir bit, tashqi header'dagi tur va tag'dagi bir bit: har biri tag xatosiga olib keldi. Oxirgi ikki qator esa yo'nalish va faza kalitlari alohida ekanini ko'rsatadi: client Finished server application kaliti bilan ochilmaydi, o'zining handshake kaliti bilan seq 0 da ochiladi (ichki tur `handshake`, 36 bayt: Finished xabari, 4 bayt header va 32 bayt `verify_data`). Bu xatolarning hammasi TLS qatlamida bitta alert'ga, `bad_record_mac` ga aylanadi.

### Mashq: record oqimi

Oqimda ChangeCipherSpec, to'liq record va yarim record bor. Sizning vazifangiz: oqimni ajratish, nonce hosil qilish va padding'ni olib tashlash.

```net run
// TCP oqimi baytlar ketma-ketligi: record chegarasini u bilmaydi. Oxirgi record yarim kelgan bo'lishi mumkin.
// Quyidagi oqim: ChangeCipherSpec (6 bayt), to'liq application_data record (94 bayt) va ikkinchi record'ning faqat 10 bayti.
const stream = net.hex(`
  140303000101
  1703030059ba36afc56c596320e5a041392501e996bb7130ad95ec321f4903f66b91518e25c0b4a4428a30dcbbfe1ff0315fd642f813c8c527c7920ed0c00b08c7a08a8fd28e1c85b51c3562e9923c2d65fde0cd388a85d82978d95c9a75
  17030300131d25ade4a6`);

// 1) To'liq record'larni ajrating; to'liq bo'lmagan oxirgi bo'lak `rest` bo'lib qoladi (keyingi TCP segmenti bilan to'ldiriladi).
function splitRecords(buf: Uint8Array): { records: { type: number; length: number; fragment: Uint8Array }[]; rest: Uint8Array } {
  // TODO
  return { records: [], rest: buf };
}

// 2) Per-record nonce: iv XOR (64 bitli seq, network byte order, chapdan nol bilan to'ldirilgan). seq 2^32 dan katta bo'lishi mumkin.
function nonceFor(iv: Uint8Array, seq: number): Uint8Array {
  // TODO
  return iv;
}

// 3) Shifr ochilgandan keyingi TLSInnerPlaintext: content || type || zeros. { type, content } qaytaring; hammasi nol bo'lsa null.
function parseInner(plain: Uint8Array): { type: number; content: Uint8Array } | null {
  // TODO
  return null;
}

const { records, rest } = splitRecords(stream);
console.log(records.map((r) => `${r.type}/${r.length}`).join(" "), "rest:", rest.length);
console.log(net.toHex(nonceFor(net.hex("c8450d498c2a2bb5c8ee21d3"), 1), ""));
console.log(parseInner(net.hex("48 54 54 50 17 00 00")));
```
```net test
check("oqimda ikki to'liq record, oxirgi 10 bayt rest", () => {
  const r = splitRecords(stream);
  return r.records.length === 2 && r.records[0].type === 20 && r.records[1].type === 23 && r.records[1].length === 89 && r.rest.length === 10;
});
check("header to'liq, fragment yo'q: rest o'zgarishsiz", () => {
  const r = splitRecords(net.hex("17 03 03 00 04 aa bb"));
  return r.records.length === 0 && r.rest.length === 7;
});
check("uch record birin-ketin (boshqa oqim)", () => {
  const r = splitRecords(net.hex("16 03 03 00 01 aa  15 03 03 00 02 01 00  17 03 03 00 00"));
  return r.records.map((x) => x.type).join() === "22,21,23" && r.rest.length === 0;
});
check("nonce: seq 1 va 256 va 2^32", () => {
  const iv = net.hex("000000000000000000000000");
  return net.toHex(nonceFor(iv, 1), "") === "000000000000000000000001" && net.toHex(nonceFor(iv, 256), "") === "000000000000000000000100" && net.toHex(nonceFor(iv, 2 ** 32), "") === "000000000000000100000000";
});
check("parseInner: padding bilan", () => {
  const r = parseInner(net.hex("68 69 16 00 00 00"));
  return r !== null && r.type === 22 && net.ascii(r.content) === "hi";
});
check("parseInner: bo'sh content va hammasi nol", () => {
  const a = parseInner(net.hex("17"));
  return a !== null && a.type === 23 && a.content.length === 0 && parseInner(net.hex("00 00 00")) === null;
});
```

## Qachon qo'llamaslik kerak

- **"Record size = tezlik" deb o'ylash.** Kichik record'lar birinchi baytni tezroq beradi, lekin har biriga 22 bayt qo'shimcha va ko'proq AEAD chaqiruv. Streaming uchun, ayniqsa sekin yoki yo'qolish ko'p tarmoqda, kichik record foydali; katta fayl yuklashda esa to'liq o'lchamli record samaraliroq. Sozlashdan oldin o'lchang.
- **Padding'ni "yoqib qo'yish".** Padding trafik uzunligini yashiradi, lekin o'tkazuvchanlikni kamaytiradi. Ilova qatlamida (masalan HTTP body) padding ko'pincha yaxshiroq (RFC 8446 5.4 ham shuni aytadi). Handshake va alert record'lari padding'ni TLS qatlamida oladi.
- **Shifrlangan trafikda L7 qoidalar yozish.** TLS 1.3 da handshake'ning ko'p qismi shifrlangan: middlebox faqat ClientHello (SNI) va ServerHello'ni ochiq ko'radi. Sertifikatga qarab filtrlash TLS 1.3 da ishlamaydi.
- **TCP yopilishini "tugadi" deb hisoblash.** close_notify'siz yopilish kesilgan oqim bo'lishi mumkin; HTTP/1.1 da `Content-Length` yoki chunked terminator tekshiriladi, aks holda truncation hujumi mumkin.
- **Kalit logini production'da yoqib qo'yish.** `SSLKEYLOGFILE` / `-keylogfile` trafikni to'liq ochadi: faqat debug muhitida, fayl huquqlarini cheklab va keyin o'chirib.

## Production'da

- **Wireshark / tshark bilan ochish.** `tshark -o tls.keylog_file:r85.keylog -r r85.pcap -V` handshake xabarlarini va ilova ma'lumotini ko'rsatadi. Node'da kalitlarni `tlsSocket.on("keylog", ...)` hodisasi yoki `node --tls-keylog=fayl` opsiyasi beradi (Node 22 da ikkalasi ishladi).
- **`bad_record_mac` signali.** Ko'paysa, sabab odatda yo'ldagi qurilma baytni o'zgartirayotgani yoki ikki tomonning kalit holati farq qilishi: bu holda TCP checksum o'tgan, lekin tag yiqilgan bo'ladi.
- **Record o'lchami.** `openssl s_server -max_send_frag` yoki kutubxona sozlamasi; o'zgartirishdan oldin `tshark -Y tls.record.length` bilan haqiqiy record'lar o'lchamini ko'ring.
- **Uzun ulanishlarda kalit yangilanishi.** Ko'p gigabaytli bitta ulanish `KeyUpdate` ni ishlatadi; kutubxona buni o'zi bajaradi, lekin load balancer yoki proxy uni qo'llamasa, tag xatosi ko'rinadi.
- **close_notify tekshiruvi.** Chiqish oqimini tahlil qilganda ulanish `close_notify`siz tugagan bo'lsa, bu javob kesilishi mumkin: `tshark` da (keylog bilan) `tls.alert_message.desc == 0`.

## Xulosa

- TLS TCP oqimini record'larga bo'ladi: 5 baytlik header (tur, versiya, uzunlik) va 2^14 baytgacha fragment. Record chegarasi TCP segment chegarasi bilan mos kelmaydi.
- TLS 1.3 da himoyalangan record'ning tashqi turi har doim 23; haqiqiy tur shifr ichidagi `content || type || zeros` da. Shuning uchun handshake'ning shifrlangan qismi dump'da application_data bo'lib ko'rinadi.
- AEAD ning additional_data'si record header'i, nonce esa `iv XOR sequence`. Sequence raqami wire'da yo'q, har kalit uchun nolga qaytadi.
- Header, shifrmatn yoki tag'dagi bitta bit, noto'g'ri sequence, yo'nalish yoki faza kaliti: hammasi `bad_record_mac` ga olib keladi.
- Record AEAD birligi: ilova record to'liq kelmaguncha undagi baytlarni ko'rmaydi. Record o'lchami kechikish va qo'shimcha xarajat orasidagi kelishuv.
- Har tomon yopishdan oldin close_notify yuboradi; usiz transport yopilishi truncation bo'lishi mumkin.
