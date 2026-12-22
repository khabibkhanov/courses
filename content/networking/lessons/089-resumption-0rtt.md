---
n: 89
slug: resumption-0rtt
title: "Session resumption, PSK va 0-RTT replay"
summary: "Har yangi TLS ulanishi to'liq handshake'ga qancha turadi va uni qanday qisqartirish mumkin: NewSessionTicket, PSK bilan resumption (psk_ke va psk_dhe_ke), pre_shared_key extension'i va binder, obfuscated_ticket_age. 0-RTT (early data) birinchi flight'da ma'lumot yuborishga imkon beradi, lekin forward secrecy va replay himoyasini yo'qotadi. Anti-replay usullari (bir martalik ticket, ClientHello yozib borish, freshness tekshiruvi), ko'p instance'li serverlarda replay'ning bir necha marta o'tishi, RFC 8470 dagi Early-Data header va 425 Too Early. Real openssl s_server/s_client bilan resumption va replay ko'rsatiladi."
duration: 55
sources:
  - id: rfc8446
    note: "2.2 va 2.3 (resumption, PSK, 0-RTT), 4.2.9-4.2.11 (psk_key_exchange_modes, early_data, pre_shared_key va ticket age), 4.6.1 (NewSessionTicket: ticket_lifetime 7 kundan oshmaydi, ticket_age_add, ticket_nonce, max_early_data_size), 8 va 8.1-8.3 (0-RTT replay himoyasi), Appendix E.5"
  - id: rfc8470
    note: "3, 4, 5.1 va 5.2 bo'limlar: serverning early data siyosati, mijozning qayta yuborishi, oraliq tugun qo'shadigan Early-Data: 1 header va 425 (Too Early) status"
quiz:
  - q: "To'liq TLS 1.3 handshake o'rniga PSK bilan resumption ishlatilganda aynan nima tejaladi?"
    options:
      - "Bitta round-trip: resumption'ning o'zi ma'lumotni 0-RTT'da darhol yuborishga o'tadi"
      - "TCP handshake: ticket oldingi TCP ulanishning holatini tiklab, uni qayta ishlatadi"
      - "Trafikni shifrlash: PSK bilan tiklangan sessiyada record'lar faqat imzolanadi"
      - "Certificate, CertificateVerify yuborish va imzoni tekshirish; RTT soni esa o'zgarmaydi"
    answer: 3
    explain: "Server PSK orqali autentifikatsiya qilinadi, shuning uchun Certificate va CertificateVerify yuborilmaydi (RFC 8446, 2.2). Natijada trafik hajmi va CPU kamayadi: darsdagi o'lchovda mijoz 1207 bayt o'rniga 241 bayt o'qidi. Round-trip soni 1-RTT qoladi; faqat 0-RTT first flight'da ma'lumot yuboradi. TCP handshake alohida, shifrlash esa saqlanadi."
  - q: "Mijoz psk_key_exchange_modes ichida faqat psk_dhe_ke (1) yubordi. Bu nimani anglatadi?"
    options:
      - "Resumption'da ham yangi (EC)DHE bajarilib, forward secrecy saqlanib qolaveradi"
      - "Server resumption'da faqat PSK ishlatadi va ServerHello'da key_share yubormaydi"
      - "Resumption o'chirilgan: mijoz har safar sertifikatli to'liq handshake talab qiladi"
      - "Shu rejimda 0-RTT ma'lumot ham yangi DHE kaliti bilan forward secret bo'ladi"
    answer: 0
    explain: "psk_dhe_ke - PSK va (EC)DHE birgalikda: key_share bor va yangi umumiy sir paydo bo'ladi. psk_ke'da server key_share yubormaydi va forward secrecy yo'qoladi. Lekin 0-RTT ma'lumot faqat PSK'dan olingan kalit bilan shifrlanadi, shuning uchun u har doim forward secret emas (RFC 8446, 2.3)."
  - q: "Mijoz POST /pay ni 0-RTT'da yubordi. Hujumchi ClientHello va early data'ni yozib olib, uch serverli klasterga qayta yuboryapti. Har server instance'i faqat o'zi ko'rgan ClientHello'larni eslab qoladi. Eng yomon holatda to'lov necha marta bajariladi?"
    options:
      - "Bir marta: TLS 1.3 takroriy ClientHello'ni barcha instance'larda o'zi bloklaydi"
      - "Bir marta ham emas: anti-replay'li server 0-RTT'dagi POST'ni har doim rad etadi"
      - "Uch marta: har instance o'zida bir martadan qabul qiladi, umumiy kafolat esa yo'q"
      - "Cheklanmagan marta: eslab qolish shu holatda takror soniga hech qanday chek qo'ymaydi"
    answer: 2
    explain: "RFC 8446, 8: har instance 0-RTT'ni ko'pi bilan bir marta qabul qilishi shart, bu replay sonini instance soniga chegaralaydi. Umumiy ombor (yoki bitta authoritative zona) bo'lsa bir marta. Darsdagi modelda shu natija chiqdi (3 va 1). Baribir ilova qatlamidagi retry'lar duplikatga olib keladi, shuning uchun 0-RTT'ga faqat takrorlanishi xavfsiz so'rovlar yuboriladi."
  - q: "openssl s_client -sess_in sess.pem -early_data early.txt birinchi marta 'Reused ... Early data was accepted', xuddi shu komanda ikkinchi marta 'New ... Early data was rejected' berdi. Server anti-replay yoqilgan. Sabab nima?"
    options:
      - "Server birinchi ulanishdan keyin anti-replay'ni yoqib, 0-RTT'ni butunlay o'chirgan"
      - "Ticket bir martalik: takroriy urinishda server to'liq handshake'ga tushgan"
      - "Ticket'ning lifetime'i ikki ishga tushirish orasida tugab, sess.pem yaroqsiz bo'lgan"
      - "early.txt ikkinchi urinishda server belgilagan max_early_data_size dan oshib ketgan"
    answer: 1
    explain: "Anti-replay yoqilganda server bitta ticket bilan 0-RTT'ni faqat bir marta qabul qiladi. Ikkinchi urinishda u PSK'ni qabul qilmadi, mijoz to'liq handshake bilan ('New') davom etdi va early data rad etildi. Server logida POST faqat bir marta chiqdi. Demak mijoz kutubxonasi rad etilgan early data'ni 1-RTT sifatida qayta yuborishi kerak (RFC 8470, 4)."
  - q: "CDN (oraliq tugun) 0-RTT bilan kelgan so'rovni origin serverga HTTP orqali uzatadi. Origin bu so'rov replay qilinishi mumkin ekanini qanday biladi va nima qila oladi?"
    options:
      - "CDN `Early-Data: 1` header qo'shadi; origin 425 (Too Early) bilan rad eta oladi"
      - "Origin buni bila olmaydi, shuning uchun CDN 0-RTT so'rovni uzatmasligi kerak"
      - "CDN so'rovni early data kaliti bilan shifrlangan holda uzatadi, origin uni taniydi"
      - "Origin TLS'dagi ClientHello'ni o'qib, replay belgisini o'zi aniqlab, ulanishni uzadi"
    answer: 0
    explain: "RFC 8470: handshake tugamasidan oldin qabul qilingan so'rovlarga oraliq tugun Early-Data: 1 qo'shadi (olib tashlay olmaydi). Server qayta ishlash xavfli deb hisoblasa 425 qaytaradi, mijoz (yoki oraliq) esa so'rovni early data'siz qayta yuboradi. Bu mexanizm origin'ga qaror qabul qilishga imkon beradi."
  - q: "pre_shared_key extension'idagi obfuscated_ticket_age nega ticket yoshining o'zi emas, unga ticket_age_add qo'shilgan qiymat?"
    options:
      - "Mijoz soatining aniq vaqtini serverdan yashirib, mijozni anonim qoldirish uchun"
      - "Yosh qiymatini kamroq baytga siqib, ClientHello hajmini kichraytirish uchun"
      - "Kuzatuvchi turli ulanishlarni ticket yoshi orqali o'zaro bog'lay olmasligi uchun"
      - "PSK binder'ni hisoblashda ticket'ning maxfiy kaliti sifatida ishlatish uchun"
    answer: 2
    explain: "Yosh ms hisobida bo'lib, ticket_age_add (ticket'ga xos tasodifiy 32 bit) qo'shilib 2^32 moduli bo'yicha uzatiladi. Kuzatuvchi uni ajrata olmaydi, server esa ayirib, freshness tekshiruvida (8.3) kutilgan kelish vaqtini hisoblaydi. Server soati yashirilmaydi, hajm o'zgarmaydi, binder alohida mexanizm."
  - q: "Mijozda 6 kunlik ticket bor, server esa ticket shifrlash kalitini bugun almashtirdi va eski ticket'ni ochib bo'lmaydi. Mijoz ulanganda nima ko'rinadi?"
    options:
      - "Ulanish decrypt_error bilan uziladi va mijoz eski ticket'ni o'chirib qayta urinadi"
      - "Server fatal alert bilan ticket muddati tugaganini aytib, yangi ulanishni so'raydi"
      - "Server ticket'ni mijoz yuborgan lifetime'ga ishonib, ochmasdan qabul qiladi"
      - "Server PSK'ni rad etib, to'liq handshake qiladi: foydalanuvchiga xato ko'rinmaydi"
    answer: 3
    explain: "pre_shared_key'ni qabul qilmaslik server uchun oddiy fallback: RFC mijozga resumption'da ham key_share yuborishni tavsiya etadi (8446, 2.2), shuning uchun server to'liq handshake bilan davom etadi. Shuning uchun ticket kalitini aylantirish xavfsiz, lekin ko'p instance'li klasterda kalit hammada sinxron bo'lmasa resumption ulushi (hit rate) tushadi."
task:
  title: "0-RTT qabul qarori: freshness va replay"
  prompt: |
    `decide(req, ticket, seen, windowMs)` funksiyasini yozing. U serverda ClientHello kelganda 0-RTT'ni qabul qilish yoki qilmaslik qarorini qaytaradi (RFC 8446, 8.2 va 8.3 ning soddalashtirilgani).

    1. Mijoz ko'rgan ticket yoshi: `(obfuscatedAge - ageAdd) mod 2^32` (ms). Manfiy chiqsa 2^32 qo'shib o'rang.
    2. Kutilgan kelish vaqti: `ticket.issuedAt + ticket.rtt + yosh`. U `req.arrivedAt` dan `windowMs` dan ko'p farq qilsa (aynan `windowMs` hali ruxsat), javob `"stale"`. Bu holatda binder saqlanmaydi.
    3. Aks holda `req.binder` ilgari `seen` ichida bo'lsa `"replay"`, bo'lmasa uni `seen`ga qo'shib `"accept"` qaytaring.

    Testlar yosh o'ralishi (2^32 chegarasi), oyna chegarasi va replay ketma-ketligini tekshiradi.
  lang: ts
  starter: |
    // Server tomonda 0-RTT'ni qabul qilish qarori (RFC 8446, 8.2 va 8.3 ning soddalashtirilgan modeli).
    type Req = {
      binder: string; // PSK binder (replay kaliti)
      obfuscatedAge: number; // pre_shared_key ichidagi obfuscated_ticket_age (ms, mod 2^32)
      ageAdd: number; // ticket_age_add (ticket chiqarilganda server tanlagan tasodifiy son)
      arrivedAt: number; // ClientHello serverga yetib kelgan vaqt (server soati, ms)
    };
    type Ticket = { issuedAt: number; rtt: number }; // chiqarilgan vaqt va baholangan RTT (ms)
    type Verdict = "accept" | "stale" | "replay";

    // 1) mijoz ko'rgan ticket yoshi = (obfuscatedAge - ageAdd) mod 2^32
    // 2) kutilgan kelish vaqti = issuedAt + rtt + yosh; arrivedAt dan windowMs dan ko'p farq qilsa "stale"
    // 3) aks holda binder avval ko'rilgan bo'lsa "replay", ko'rilmagan bo'lsa saqlab "accept"
    function decide(req: Req, ticket: Ticket, seen: Set<string>, windowMs: number): Verdict {
      // TODO
      return "accept";
    }

    const seen = new Set<string>();
    const t: Ticket = { issuedAt: 1000, rtt: 40 };
    const r: Req = { binder: "aa", obfuscatedAge: 5000 + 777, ageAdd: 777, arrivedAt: 1000 + 40 + 5000 };
    console.log(decide(r, t, seen, 10000));
    console.log(decide(r, t, seen, 10000));
  solution: |
    // Server tomonda 0-RTT'ni qabul qilish qarori (RFC 8446, 8.2 va 8.3 ning soddalashtirilgan modeli).
    type Req = {
      binder: string; // PSK binder (replay kaliti)
      obfuscatedAge: number; // pre_shared_key ichidagi obfuscated_ticket_age (ms, mod 2^32)
      ageAdd: number; // ticket_age_add (ticket chiqarilganda server tanlagan tasodifiy son)
      arrivedAt: number; // ClientHello serverga yetib kelgan vaqt (server soati, ms)
    };
    type Ticket = { issuedAt: number; rtt: number }; // chiqarilgan vaqt va baholangan RTT (ms)
    type Verdict = "accept" | "stale" | "replay";

    // 1) mijoz ko'rgan ticket yoshi = (obfuscatedAge - ageAdd) mod 2^32
    // 2) kutilgan kelish vaqti = issuedAt + rtt + yosh; arrivedAt dan windowMs dan ko'p farq qilsa "stale"
    // 3) aks holda binder avval ko'rilgan bo'lsa "replay", ko'rilmagan bo'lsa saqlab "accept"
    function decide(req: Req, ticket: Ticket, seen: Set<string>, windowMs: number): Verdict {
      const age = (((req.obfuscatedAge - req.ageAdd) % 4294967296) + 4294967296) % 4294967296;
      const expected = ticket.issuedAt + ticket.rtt + age;
      if (Math.abs(expected - req.arrivedAt) > windowMs) return "stale";
      if (seen.has(req.binder)) return "replay";
      seen.add(req.binder);
      return "accept";
    }


    const seen = new Set<string>();
    const t: Ticket = { issuedAt: 1000, rtt: 40 };
    const r: Req = { binder: "aa", obfuscatedAge: 5000 + 777, ageAdd: 777, arrivedAt: 1000 + 40 + 5000 };
    console.log(decide(r, t, seen, 10000));
    console.log(decide(r, t, seen, 10000));
  solutionNotes: |
    - `ticket_age_add` modul 2^32 bo'yicha qo'shiladi, shuning uchun ayirishda natija manfiy bo'lishi mumkin (qiymat o'ralgan). JavaScript'da `%` manfiy son qaytaradi, shu sabab `((x % M) + M) % M` shakli kerak. Oddiy `obfuscatedAge - ageAdd` o'ralgan holatda xato beradi.
    - Freshness tekshiruvi replay tekshiruvidan oldin turadi: oyna tashqarisidagi ClientHello'ni ombor to'ldirmasdan rad etamiz. RFC 8446, 8.2 aynan shunday: oyna ichidagilarnigina saqlash omborning cheksiz o'sishining oldini oladi.
    - Replay kaliti sifatida binder olingan. RFC 8446, 8.2 saqlash kalitini faqat tekshirilgan (validated) qismdan, ya'ni binder yoki `ClientHello.random`dan olishni talab qiladi, aks holda hujumchi tekshirilmagan maydonni o'zgartirib omborni to'ldirishi mumkin.
    - Freshness yagona himoya emas: RFC bu tekshiruv oyna ichidagi replay'larni ushlay olmaydi deydi. Shuning uchun `seen` bilan birga ishlaydi; bir nechta instance'da esa `seen` umumiy bo'lishi kerak, aks holda replay instance soniga teng marta o'tadi.
  checklist:
    - "Ticket yoshi modul 2^32 bo'yicha to'g'ri hisoblanadi (manfiy natija o'raladi)"
    - "Kutilgan kelish vaqti `issuedAt + rtt + yosh`, oyna chegarasi inklyuziv"
    - "`stale` holatda binder `seen` ga qo'shilmaydi"
    - "Takror binder `replay`, yangisi `accept` va saqlanadi"
---

## Muammo

Mobil ilovangiz API'ga kuniga bir necha marta qisqa seanslar bilan ulanadi: ilova ochiladi, ikki-uch so'rov, ulanish yopiladi. Foydalanuvchi 4G da, RTT 120 ms atrofida. Har yangi ulanish TCP handshake (1 RTT) va TLS handshake (1 RTT) kutadi, ya'ni birinchi so'rov 240 ms dan oldin yo'lga chiqmaydi. Server tomonda esa har to'liq handshake sertifikat zanjirini yuboradi va imzo hisoblaydi: CPU va trafik. "Bu ulanishni oldingisidan davom ettirsak bo'lmaydimi?" degan savol tug'iladi.

Davom ettirish mumkin, lekin narxi bor. Eng tez variant (0-RTT) birinchi so'rovni handshake tugashidan oldin yuboradi, ya'ni TLS round-trip'ini ham tejaydi. Muammo: bu ma'lumotni yo'ldagi hujumchi aynan takrorlay oladi. Agar bu `POST /pay` bo'lsa, ikki marta to'lov o'tadi. Bu dars ikkita narsani ajratadi: xavfsiz tezlashtirish (resumption) va xavfli tezlashtirish (0-RTT), hamda ikkinchisini qachon va qanday cheklash kerakligini ko'rsatadi. Handshake'ning o'zi 86-darsda, sertifikat tekshiruvi 87-darsda.

## Asosiy g'oya

### Resumption: bir marta qilingan ishni qayta ishlatish

To'liq handshake'dan keyin server mijozga `NewSessionTicket` yuboradi. Ichida `ticket` bor: mijoz uchun shaffof bo'lmagan (opaque) yorliq. U ikki xil bo'lishi mumkin: serverdagi bazaga kalit yoki serverning o'z kaliti bilan shifrlangan va imzolangan holat (RFC 8446, 4.6.1). Ticket bilan birga mijoz va server bir xil **PSK** (pre-shared key) hosil qiladi: u birinchi handshake'ning `resumption_master_secret`idan va ticket'ning nonce'idan olinadi. Har ticket uchun boshqa PSK chiqadi.

Keyingi ulanishda mijoz ClientHello'da `pre_shared_key` extension'i bilan ticket'ni ko'rsatadi. Server uni qabul qilsa, handshake qisqaradi: Certificate va CertificateVerify yuborilmaydi, chunki server PSK orqali autentifikatsiya qilinadi (RFC 8446, 2.2). Round-trip soni baribir 1-RTT: tejaladigan narsa sertifikat zanjirining baytlari va imzo hisoblash/tekshirish CPU'si. TLS 1.2 dagi session ID va session ticket TLS 1.3 da bitta PSK mexanizmiga birlashtirilgan.

### PSK rejimlari: forward secrecy narxi

Mijoz `psk_key_exchange_modes` ichida qaysi rejimlarni qabul qilishini aytadi:

- `psk_dhe_ke` (1): PSK va yangi (EC)DHE birgalikda. ClientHello'da `key_share` bor, yangi ulanish ochiq kalit almashuvidan yangi sir oladi. Ticket'ning kaliti keyinroq o'g'irlansa ham, o'tgan trafik ochilmaydi.
- `psk_ke` (0): faqat PSK, `key_share` yo'q. Tezroq, lekin forward secrecy yo'qoladi: ticket kaliti ma'lum bo'lsa trafik ochiladi.

Darsdagi ushlangan ClientHello faqat `psk_dhe_ke` yuboradi.

### 0-RTT: birinchi flight'da ma'lumot

0-RTT (early data) da mijoz ClientHello'dan darhol keyin, serverning javobini kutmay, ilova ma'lumotini yuboradi. U PSK'dan olingan alohida kalit bilan shifrlanadi. Server qabul qilsa, `EncryptedExtensions` ichida `early_data` bilan tasdiqlaydi. Mijoz early data'ni tugatgach `EndOfEarlyData` yuboradi. Natija: so'rov TLS handshake round-trip'ini kutmaydi, ya'ni TCP ulangandan keyin yana 1 RTT tejaladi.

Narxi RFC 8446, 2.3 da aniq aytilgan: early data forward secret emas (u faqat PSK'dan chiqqan kalit bilan himoyalangan) va turli ulanishlar orasida replay'dan himoyasi yo'q. Bitta ulanish ichida takrorlanishdan TLS himoyalaydi, ammo hujumchi butun first flight'ni (ClientHello va early data) yozib olib, xuddi shunday yangi ulanishda qayta yuborishi mumkin.

## Chuqurroq: ticket, binder va replay himoyasi

### NewSessionTicket maydonlari

| Maydon | Ma'nosi |
| --- | --- |
| `ticket_lifetime` | Soniyalarda, chiqarilgan paytdan. Server 604800 s (7 kun) dan oshirmasligi shart; mijoz ticket'ni 7 kundan ortiq saqlamasligi shart. 0 - darhol tashlash |
| `ticket_age_add` | Har ticket uchun yangi tasodifiy 32 bit. Mijoz ticket yoshini (ms) shunga qo'shib yuboradi |
| `ticket_nonce` | Bir ulanishda chiqarilgan ticket'lar orasida noyob; har ticket uchun boshqa PSK beradi |
| `ticket` | PSK identity sifatida ishlatiladigan opaque qiymat |
| `early_data` extension | Bor bo'lsa ticket 0-RTT uchun yaroqli; ichida `max_early_data_size` (bayt) |

`max_early_data_size`dan ko'p early data qabul qilgan server `unexpected_message` alert'i bilan ulanishni uzishi tavsiya etiladi. Server ticket'ni `ticket_lifetime`dan qisqaroq muddat ham qabul qilishi mumkin: shuning uchun ticket'ning "yaroqsizligi" xato emas, fallback.

### ClientHello'dagi PSK

Resumption ClientHello'da uchta extension ishlaydi: `psk_key_exchange_modes`, `early_data` (0-RTT so'ralganda, ichi bo'sh) va `pre_shared_key`. Oxirgisi ClientHello'dagi **oxirgi** extension bo'lishi shart (server aks holda `illegal_parameter` bilan uzadi), sababi binder hisoblashda ClientHello'ning o'zidan oldingi qismi kerak. `pre_shared_key` ichida `identity` (ticket'ning o'zi), `obfuscated_ticket_age` (u32) va har identity uchun **binder**: PSK bilan hisoblangan HMAC, ClientHello'ning shu extension'gacha qismiga bog'liq. Binder ticket'ni biladigan tomonnigina ClientHello yoza olishini isbotlaydi.

### Replay: nega TLS o'zi hal qila olmaydi

0-RTT kalitlari faqat PSK va ClientHello'dan hosil bo'ladi, serverning yangi tasodifiy qiymati ularga qatnashmaydi, shuning uchun aynan takrorlangan flight serverga yangi kabi ko'rinadi. RFC 8446 ikki xavfni ajratadi: (1) hujumchi flight'ni oddiy dublikat qiladi; (2) hujumchi mijozning o'z retry xatti-harakatidan foydalanadi. Ko'p zonali serverda ClientHello zona A va zona B ga yuborilsa, A early data'ni qabul qiladi, B esa rad etib to'liq handshake'ga o'tkazadi. Hujumchi A'dan javobni to'ssa, mijoz B bilan handshake'ni tugatib so'rovni qayta yuboradi: server tizimi bir so'rovni ikki marta oladi.

Birinchi xavfdan himoya (RFC 8446, 8):

1. **Bir martalik ticket** (8.1): server ticket'ni ishlatilgach bazadan o'chiradi. Takror ishlatilsa PSK noma'lum, to'liq handshake. Bonus: ticket o'chirilgani uchun forward secrecy kuchayadi. Kamchilik: ombor serverlar orasida umumiy bo'lishi kerak.
2. **ClientHello yozib borish** (8.2): server binder yoki `ClientHello.random`ni vaqt oynasi ichida eslab qoladi va takrorni rad etadi (`illegal_parameter` yoki PSK'ni qabul qilib, faqat 0-RTT'ni rad etish). Saqlash kaliti faqat tekshirilgan qismdan olinishi shart. Server qayta ishga tushganda oynasi bilan kesishadigan davr uchun 0-RTT'ni rad etishi kerak.
3. **Freshness tekshiruvi** (8.3): server ticket chiqargan vaqt va RTT bahosini biladi, mijozdan kelgan `obfuscated_ticket_age`dan `ticket_age_add`ni ayirib haqiqiy yoshni tiklaydi, `kutilgan_kelish = yaratilgan_vaqt + RTT + yosh` ni hisoblaydi va server soatidan katta farq qilsa 0-RTT'ni rad etadi. RFC internet mijozlari uchun ~10 soniyalik oynani misol qiladi. Bu bitta o'zi yetarli emas: oyna ichida minglab replay o'tishi mumkin, shuning uchun u 2-usulning oynasini cheklash uchun ishlatiladi.

Asosiy kafolat: har server instance (mashina, thread yoki boshqa shunday birlik) bitta 0-RTT handshake'ni **ko'pi bilan bir marta** qabul qilishi shart. Bu replay sonini instance soniga cheklaydi. Eng yaxshi himoya: bitta zona ticket uchun authoritative, boshqalar 0-RTT'ni rad etadi.

Ikkinchi xavf (mijoz retry'lari) TLS qatlamida hal bo'lmaydi: ilova o'zi idempotentlikni ta'minlashi kerak (to'lov uchun `Idempotency-Key` kabi).

### HTTP qatlami: RFC 8470

Oraliq tugun (CDN, reverse proxy) 0-RTT'ni o'zi qabul qilib, so'rovni origin'ga oddiy HTTP/TLS orqali uzatsa, origin so'rov replay bo'lishi mumkinligini bilmaydi. RFC 8470: oraliq tugun handshake tugamasidan oldin kelgan so'rovga `Early-Data: 1` header'ini qo'shadi (olib tashlamaydi). Origin xavfli so'rovni `425 Too Early` bilan rad etadi; mijoz (yoki oraliq tugun) uni early data'siz qayta yuboradi. Mijoz tomonda: xavfsiz bo'lmagan yoki xavfsizligi noma'lum metodni early data'da yubormaslik shart. Server metodni faqat bitta signal sifatida ko'rishi kerak: xavfsiz metod ham yon ta'sirga ega bo'lishi mumkin (hit counter, log, cache to'ldirish).

## Misol: resumption, 0-RTT va replay laboratoriyada

### Real openssl: resumption hajmi

`s_server` ikki sertifikatli zanjir (leaf va intermediate) bilan ishga tushirildi, `s_client` birinchi to'liq handshake'da session'ni faylga saqladi, ikkinchi marta shu fayldan davom ettirdi:

```bash
openssl s_client -connect 127.0.0.1:18901 -servername shop.example.com -CAfile ca.pem -sess_out s3.pem
openssl s_client -connect 127.0.0.1:18901 -servername shop.example.com -CAfile ca.pem -sess_in s3.pem
# har ikkala holatda: ... 2>&1 | grep -E "^New,|^Reused|handshake has read"
```

```text
# to'liq handshake
SSL handshake has read 1207 bytes and written 398 bytes
New, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384
# resumption
SSL handshake has read 241 bytes and written 669 bytes
Reused, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384
```

Mijoz to'liq handshake'da 1207 bayt o'qidi (ECDSA kalitli kichik zanjir, RSA zanjirida bu kattaroq bo'ladi), resumption'da 241 bayt: sertifikatlar yo'q. Yozilgan bayt esa oshdi (669 ga qarshi 398), chunki ClientHello ticket va binder'ni tashiydi. `Reused` qatori resumption ishlaganini ko'rsatadi.

### Real openssl: 0-RTT va replay

Endi server `-early_data -max_early_data 16384` bilan, `early.txt` ichida `POST /pay` so'rovi. Birinchi to'liq handshake session'ni saqlaydi, keyin bir xil session fayli bilan ikki marta 0-RTT urinildi:

```bash
openssl s_client ... -sess_out sess.pem                         # to'liq handshake
openssl s_client ... -sess_in sess.pem -early_data early.txt    # 1-urinish
openssl s_client ... -sess_in sess.pem -early_data early.txt    # 2-urinish, xuddi shu ticket
# ... 2>&1 | grep -E "^New,|^Reused|Early data|lifetime|Max Early"
```

```text
# 1 full
New, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384
Early data was not sent
    TLS session ticket lifetime hint: 7200 (seconds)
    Max Early Data: 16384
    TLS session ticket lifetime hint: 7200 (seconds)
    Max Early Data: 16384
# 2 early #1
Reused, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384
Early data was accepted
    TLS session ticket lifetime hint: 7200 (seconds)
    Max Early Data: 16384
# 3 early #2 (same ticket)
New, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384
Early data was rejected
    TLS session ticket lifetime hint: 7200 (seconds)
    Max Early Data: 16384
    TLS session ticket lifetime hint: 7200 (seconds)
    Max Early Data: 16384
# server stdout
POST /pay HTTP/1.1
Host: api.example.com
```

To'liq handshake'dan keyin server ikkita ticket yubordi (`lifetime hint: 7200` soniya, 0-RTT limiti 16384 bayt). Birinchi urinishda early data qabul qilindi va server stdout'ida `POST /pay` bir marta paydo bo'ldi. Ikkinchi urinishda xuddi shu ticket bilan server resumption'ni qabul qilmadi (`New`), early data rad etildi va server logida ikkinchi POST yo'q. Bu OpenSSL'ning default anti-replay xatti-harakati (`-anti_replay`). Endi xuddi shu server `-no_anti_replay` bilan, bir xil session fayli uch marta ishlatilsa:

```text
# NO ANTI REPLAY
Reused, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384
Early data was accepted
Reused, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384
Early data was accepted
Reused, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384
Early data was accepted
# server stdout
POST /pay HTTP/1.1
Host: api.example.com

POST /pay HTTP/1.1
Host: api.example.com

POST /pay HTTP/1.1
Host: api.example.com
```

Server uchta alohida ulanishda uchta `POST /pay` oldi: bu replay'ning o'zi. Bu holatda hujumchining roli ham kerak emas edi (mijoz bir session faylini takror ishlatdi), lekin hujumchi flight'ni yozib olib shuncha marta qayta yuborsa, server uchun farq yo'q.

### Haqiqiy resumption ClientHello'ni o'qish

Yuqoridagi 0-RTT ulanishning ClientHello'si `tcpdump` bilan ushlandi (`tcpdump -i lo -w r.pcap "tcp port 18901"`, hex `tshark -T fields -e tcp.payload` bilan). Bu yerda resumption va 0-RTT baytlari ko'rinadi:

```net run
// Haqiqiy resumption ClientHello (openssl s_client -sess_in sess.pem -early_data early.txt)
const record = net.hex(`
160301024b010002470303e7cad7c5e74d6bad7a4f09463f5aba1b5480f5052d
fddab16e4cec816d5afe7f20b7613b4bbe8cfda00394b8e6c5c02e2b9f36d331
90f18661f1f2bcb8c4274a5d003e130213031301c02cc030009fcca9cca8ccaa
c02bc02f009ec024c028006bc023c0270067c00ac0140039c009c0130033009d
009c003d003c0035002f00ff010001c000000014001200000f6170692e657861
6d706c652e636f6d000b000403000102000a00160014001d0017001e00190018
01000101010201030104002300000016000000170000000d002a002804030503
0603080708080809080a080b0804080508060401050106010303030103020402
05020602002b00050403040303002d00020101003300260024001d0020ca7066
d2534f852c578fc1fb9150f44f99d445f3b93ff460c0f08c9f9458f711002a00
000029010b00d600d042690aa0cc5c905d4290ea23ee603eef76a0c9bb19bc04
10bed94ef08286eff3a82e28fdb00114769c461aee1d8b55049dc90d22d98d16
a2981b987b64b53536855adb9c0e9135b4f75a817b5f9cd2a542ad9ea58718d1
695129c0ed0ce24a2c4e8b574852bd045c4ab2140a16f32c715b816d2bc53a55
8ec0e9801882ffee83e70a722deb0e36c41c1abd38b5046ec2fcdd595b5013d9
20e65ec705b7d4b6ec22362ff7572d6a50138fda48a115e048db76a11af89300
5ea23c4ba3005a75b43f62668f79b3a4d0037a76da547a0a2a9786c81e003130
f28ee437db5fee8bb8d29f4a86750eff969f975f39e96e478620f4b454a96bab
89d5ff48962a9c4da8cf94bbc9c8a322140303000101170303003ee465d3c03b
67ac5500f6cc1ac9fade81af47aff2e8b4b781dfb8303dc96b589e25b5136eff
714ca49522837a56fcdd4401f46bb8b4f1a6a35d57e0bb56df
`);
const hs = net.tls.handshakes(net.tls.records(record)[0].fragment)[0];
const ch = net.tls.clientHello(hs.body);
console.log("extension'lar tartibi:", ch.extensions.map((e) => e.name).join(", "));
const ext = (name: string) => ch.extensions.find((e) => e.name === name)!;
console.log("psk_key_exchange_modes:", net.toHex(ext("psk_key_exchange_modes").data), "(uzunlik 01, rejim 01 = psk_dhe_ke)");
console.log("early_data extension uzunligi:", ext("early_data").data.length);
const p = new net.Reader(ext("pre_shared_key").data);
const identitiesLen = p.u16();
const identity = p.take(p.u16());
const obfuscatedAge = p.u32();
const bindersLen = p.u16();
const binderLen = p.u8();
console.log("identities:", identitiesLen, "bayt, ticket (identity):", identity.length, "bayt");
console.log("obfuscated_ticket_age:", obfuscatedAge);
console.log("binders:", bindersLen, "bayt, bitta binder:", binderLen, "bayt");
console.log("oxirgi extension:", ch.extensions[ch.extensions.length - 1].name);
```

```text
extension'lar tartibi: server_name, ec_point_formats, supported_groups, session_ticket, encrypt_then_mac, extended_master_secret, signature_algorithms, supported_versions, psk_key_exchange_modes, key_share, early_data, pre_shared_key
psk_key_exchange_modes: 01 01 (uzunlik 01, rejim 01 = psk_dhe_ke)
early_data extension uzunligi: 0
identities: 214 bayt, ticket (identity): 208 bayt
obfuscated_ticket_age: 2542192670
binders: 49 bayt, bitta binder: 48 bayt
oxirgi extension: pre_shared_key
```

`early_data` extension'ining ichi bo'sh (0 bayt): ClientHello'da u faqat "0-RTT xohlayman" belgisi. `psk_key_exchange_modes` ichida uzunlik 1 va rejim 1 (`psk_dhe_ke`), shuning uchun `key_share` ham bor. `pre_shared_key`ning identity qismi 208 bayt: bu OpenSSL ticket'ining o'zi (server holatini shifrlab saqlagan). `obfuscated_ticket_age` 2542192670 ga o'xshash katta tasodifiy son: undan `ticket_age_add`ni ayirmasdan yoshni bilib bo'lmaydi. Binder 48 bayt (SHA-384 hash uzunligi). `pre_shared_key` ro'yxatda oxirgi, RFC talabi bo'yicha.

### Replay modelda

Endi hujumni modellaymiz. Bu real tarmoq emas, mexanizm modeli: hujumchi bitta yozib olingan flight'ni 6 marta yuboradi, load balancer uni instance'lar orasida aylantirib tarqatadi, har instance flight bajarilganini hisoblaydi.

```net run
// Modelda: hujumchi bitta yozib olingan "ClientHello + 0-RTT" ni 6 marta qayta yuboradi.
type Flight = { binder: string };
class Instance {
  executed = 0;
  private seen = new Set<string>();
  constructor(public record: boolean, private store?: Set<string>) {}
  receive(f: Flight) {
    const seen = this.store ?? this.seen;
    if (this.record) {
      if (seen.has(f.binder)) return; // takror: 0-RTT rad etiladi, 1-RTT handshake'ga tushadi
      seen.add(f.binder);
    }
    this.executed++; // POST /pay bajarildi
  }
}
function attack(servers: Instance[], replays: number) {
  const f: Flight = { binder: "b1" };
  for (let i = 0; i < replays; i++) servers[i % servers.length].receive(f); // LB aylantirib tarqatadi
  return servers.reduce((n, s) => n + s.executed, 0);
}
const shared = new Set<string>();
net.table([
  { variant: "anti-replay yo'q, 1 instance", executed: attack([new Instance(false)], 6) },
  { variant: "ClientHello yozib borish, 1 instance", executed: attack([new Instance(true)], 6) },
  { variant: "yozib borish, 3 instance, har birida alohida", executed: attack([new Instance(true), new Instance(true), new Instance(true)], 6) },
  { variant: "yozib borish, 3 instance, umumiy ombor", executed: attack([1, 2, 3].map(() => new Instance(true, shared)), 6) },
]);
```

```text
 variant                                      | executed
----------------------------------------------+----------
 anti-replay yo'q, 1 instance                 | 6
 ClientHello yozib borish, 1 instance         | 1
 yozib borish, 3 instance, har birida alohida | 3
 yozib borish, 3 instance, umumiy ombor       | 1
```

Anti-replay'siz server har replay'ni bajaradi (6). Bir instance'da ClientHello yozib borish bilan bir marta. Uch instance'da har biri o'z xotirasiga ega bo'lsa, replay soni instance soniga teng (3): RFC 8446, 8 dagi "ko'pi bilan bir marta har instance'da" kafolati aynan shuni beradi. Umumiy ombor yoki bitta authoritative zona bilan yana bir marta. Shuning uchun ko'p instance'li klasterda 0-RTT'ni yoqish, ticket kalitlari sinxronligidan tashqari, replay ombori masalasini ham hal qilishni talab qiladi.

### Mashq: 0-RTT qabul qarori

Freshness (8.3) va ClientHello yozib borish (8.2) ni birlashtirib, serverning qarorini yozing. Starter hamma narsani `accept` deb qaytaradi va testlardan yiqiladi.

```net run
// Server tomonda 0-RTT'ni qabul qilish qarori (RFC 8446, 8.2 va 8.3 ning soddalashtirilgan modeli).
type Req = {
  binder: string; // PSK binder (replay kaliti)
  obfuscatedAge: number; // pre_shared_key ichidagi obfuscated_ticket_age (ms, mod 2^32)
  ageAdd: number; // ticket_age_add (ticket chiqarilganda server tanlagan tasodifiy son)
  arrivedAt: number; // ClientHello serverga yetib kelgan vaqt (server soati, ms)
};
type Ticket = { issuedAt: number; rtt: number }; // chiqarilgan vaqt va baholangan RTT (ms)
type Verdict = "accept" | "stale" | "replay";

// 1) mijoz ko'rgan ticket yoshi = (obfuscatedAge - ageAdd) mod 2^32
// 2) kutilgan kelish vaqti = issuedAt + rtt + yosh; arrivedAt dan windowMs dan ko'p farq qilsa "stale"
// 3) aks holda binder avval ko'rilgan bo'lsa "replay", ko'rilmagan bo'lsa saqlab "accept"
function decide(req: Req, ticket: Ticket, seen: Set<string>, windowMs: number): Verdict {
  // TODO
  return "accept";
}

const seen = new Set<string>();
const t: Ticket = { issuedAt: 1000, rtt: 40 };
const r: Req = { binder: "aa", obfuscatedAge: 5000 + 777, ageAdd: 777, arrivedAt: 1000 + 40 + 5000 };
console.log(decide(r, t, seen, 10000));
console.log(decide(r, t, seen, 10000));
```

```net test
const tk: Ticket = { issuedAt: 10_000, rtt: 50 };
const mk = (binder: string, age: number, add: number, arrivedAt: number): Req => ({
  binder,
  obfuscatedAge: (age + add) % 4294967296,
  ageAdd: add,
  arrivedAt,
});
check("yangi, vaqti mos ClientHello qabul qilinadi", () => decide(mk("b1", 2000, 123456, 12_050), tk, new Set(), 10_000) === "accept");
check("xuddi shu binder ikkinchi marta 'replay'", () => {
  const s = new Set<string>();
  const r = mk("b2", 3000, 99, 13_050);
  return decide(r, tk, s, 10_000) === "accept" && decide(r, tk, s, 10_000) === "replay";
});
check("yosh oynadan tashqarida bo'lsa 'stale' va binder saqlanmaydi", () => {
  const s = new Set<string>();
  const late = mk("b3", 2000, 5, 12_050 + 60_000);
  return decide(late, tk, s, 10_000) === "stale" && s.size === 0;
});
check("obfuscated_ticket_age 2^32 dan oshib o'ralganda ham to'g'ri hisoblanadi", () => {
  const add = 4294967000; // age + add > 2^32
  const r = mk("b4", 2000, add, 12_050);
  return r.obfuscatedAge < add && decide(r, tk, new Set(), 10_000) === "accept";
});
check("oyna chegarasida (aynan windowMs) qabul, bir ms ortiq bo'lsa stale", () => {
  const ok = decide(mk("b5", 2000, 7, 12_050 + 5000), tk, new Set(), 5000);
  const bad = decide(mk("b6", 2000, 7, 12_050 + 5001), tk, new Set(), 5000);
  return ok === "accept" && bad === "stale";
});
check("boshqa binder replay emas", () => {
  const s = new Set<string>();
  return decide(mk("x1", 1000, 1, 11_050), tk, s, 10_000) === "accept" && decide(mk("x2", 1000, 1, 11_050), tk, s, 10_000) === "accept";
});
```

## Qachon qo'llamaslik kerak

- **Pul, buyurtma, holat o'zgartiruvchi so'rovlar.** `POST`, `PUT`, `DELETE` va yon ta'siri bor `GET`'larni 0-RTT'da yubormang. Server ham `Early-Data: 1` bor so'rovlar uchun idempotent bo'lmagan endpoint'larda 425 qaytarishi kerak.
- **Bitta so'rovli, kam ulanishli xizmatlar.** Ulanishlari uzoq yashaydigan (HTTP/2 keep-alive, ulanish puli) backend'lar kamdan-kam qayta ulanadi: 0-RTT'dan olinadigan foyda xavfdan kam. Resumption (1-RTT) foydali, lekin juda ko'p foyda keltirmaydi: asosiy tejash sertifikat baytlari va imzo CPU'sida.
- **Ko'p instance'li klaster, umumiy replay ombori yo'q.** Replay soni instance soniga ko'payadi. Yoki 0-RTT'ni o'chiring, yoki ticket uchun authoritative zona belgilang.
- **psk_ke rejimi.** Forward secrecy'ni yo'qotadi. Faqat `psk_dhe_ke` ruxsat bering.
- **"Resumption xavfsizlikni susaytiradi" degan tasavvur.** psk_dhe_ke bilan resumption yangi (EC)DHE sirni beradi; asosiy xavf 0-RTT'ning o'zida. Resumption'ni o'chirish odatda sababsiz yo'qotish.
- **Ticket'ni abadiy yashatish.** RFC 8446 ticket orqali boshlang'ich sertifikatdan kelgan kalit materialning umrini cheksiz uzaytirish mumkinligini ogohlantiradi va umumiy muddatni sertifikat umri va bekor qilish ehtimoliga qarab cheklashni tavsiya etadi.

## Production'da

- **Resumption ulushini o'lchang.** Proxy'ingiz TLS ko'rsatkichlarida to'liq va qisqartirilgan handshake'lar nisbati (masalan HAProxy'da ulanish resumption orqali ochilganini `ssl_fc_is_resumed` fetch'i ko'rsatadi). Past ulush odatda ticket kalitlari instance'lar orasida sinxron emasligi yoki kalit juda tez aylantirilishining belgisi.
- **Mijoz tomondan tekshiring:** `openssl s_client -sess_out/-sess_in` bilan `Reused` yoki `New` qatori; `Early data was accepted/rejected/not sent` qatori 0-RTT holatini beradi.
- **Paketda:** `tshark -Y "tls.handshake.type==1" -T fields -e tls.handshake.extension.type` ro'yxatida `41` (pre_shared_key) va `42` (early_data) bor-yo'qligini ko'ring; resumption'da server flight'i sezilarli kichik.
- **Ticket kaliti aylantirish.** Ticket'ni o'zi shifrlaydigan server kalitni almashtirganda eski ticket'lar yaroqsiz bo'ladi (xato emas, to'liq handshake). Klasterda kalit hammada bir xil va aylantirish tartibli bo'lishi kerak.
- **0-RTT siyosati.** Faqat xavfsiz, idempotent GET'larga ruxsat bering; proxy'da `Early-Data` header'ini origin'ga yuboring va origin'da 425 mantig'ini qo'shing. Ilovada to'lov kabi so'rovlarga `Idempotency-Key` qo'ying: bu mijoz retry'lariga ham yordam beradi.
- **Soatlarni sinxronlang.** Freshness tekshiruvi server soatiga tayanadi, soat siljishi 0-RTT'ni oqilona rad etilishiga olib keladi.

## Xulosa

- To'liq handshake'dan keyin server `NewSessionTicket` beradi; ticket PSK'ga aylanadi va keyingi ulanishda Certificate va CertificateVerify'siz qisqa handshake (1-RTT) ishlaydi.
- `psk_dhe_ke` resumption'da ham forward secrecy beradi, `psk_ke` bermaydi. `pre_shared_key` ClientHello'da oxirgi extension, ichida ticket, `obfuscated_ticket_age` va binder bor.
- 0-RTT birinchi flight'da ma'lumot yuboradi, lekin forward secret emas va replay'ga ochiq: hujumchi flight'ni takrorlasa, server uni yangi deb ko'radi.
- Replay himoyasi: bir martalik ticket, ClientHello yozib borish, freshness tekshiruvi. Har instance 0-RTT'ni ko'pi bilan bir marta qabul qiladi, shuning uchun ko'p instance'da replay soni instance soniga teng bo'lishi mumkin.
- HTTP qatlamida oraliq tugun `Early-Data: 1` qo'shadi, origin xavfli so'rovga 425 qaytaradi (RFC 8470). To'lov kabi so'rovlar 0-RTT'ga yuborilmaydi va `Idempotency-Key` bilan himoyalanadi.
- Ticket yaroqsiz bo'lsa (muddati o'tdi, kalit almashdi) server to'liq handshake'ga tushadi: bu fallback, xato emas.
