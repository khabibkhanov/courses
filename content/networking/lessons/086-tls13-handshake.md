---
n: 86
slug: tls13-handshake
title: "TLS 1.3 handshake bayt-bayt"
summary: "TLS 1.3 handshake'ining aniq xabarlari: ClientHello (random, cipher suites, supported_versions, supported_groups, key_share, SNI, ALPN), ServerHello va HelloRetryRequest, shifrlangan EncryptedExtensions, Certificate, CertificateVerify va Finished, kalit jadvalining umumiy ko'rinishi, 1-RTT va TLS 1.2 bilan taqqoslash, GREASE va downgrade himoyasi. Real openssl s_client va s_server ulanishi tcpdump bilan ushlanadi, keylog bilan ochiladi va net.tls bilan bayt-bayt o'qiladi."
duration: 60
sources:
  - id: rfc8446
    note: "4.1.2 ClientHello, 4.1.3 ServerHello (HelloRetryRequest random qiymati, downgrade belgilari), 4.1.4 HelloRetryRequest, 4.4.3 CertificateVerify, 7.1 kalit jadvali, 9.2 majburiy kengaytmalar, D.4 middlebox moslik rejimi"
  - id: tls13-illustrated
    note: "Handshake xabarlarining bayt-bayt ko'rinishi uchun fon manba (tuzilmani taqqoslash)"
  - id: rfc8701
    note: "GREASE: o'ylab topilgan qiymatlar (0x0A0A, 0x1A1A ...) mijoz tomonidan tasodifiy yuboriladi, 'zanglagan bo'g'inlar'ning oldini olish uchun"
quiz:
  - q: "Mijoz ClientHello'da faqat x25519 uchun key_share yubordi (supported_groups da x25519 va secp256r1 bor). Server faqat secp256r1 ni qabul qiladi. Handshake qanday davom etadi?"
    options:
      - "Server o'zi secp256r1 ni tanlab, shu guruhdagi key_share'ni ServerHello'da beradi"
      - "HelloRetryRequest keladi, mijoz secp256r1 key_share'li yangi ClientHello beradi"
      - "Ulanish darhol handshake_failure bilan uziladi: key_share'dagi guruh mos kelmadi"
      - "Server TLS 1.2 ga tushib, secp256r1 ni ServerKeyExchange xabarida e'lon qiladi"
    answer: 1
    explain: "Laboratoriyadagi hrr capture aynan shu: server HelloRetryRequest (random cf21ad74...), mijoz ikkinchi ClientHello'da secp256r1 uchun 65 baytli key_share yubordi. Server o'zi guruh tanlab ServerHello yubora olmaydi, chunki DH uchun mijozning ochiq qiymati kerak. Ulanish uzilmaydi (supported_groups da umumiy guruh bor) va TLS 1.2 ga tushish ham kerak emas."
  - q: "ServerHello'da legacy_version = 0x0303 (TLS 1.2). Server aslida qaysi versiyani tanladi va buni qayerdan bilasiz?"
    options:
      - "TLS 1.2: ServerHello'dagi legacy_version yakuniy tanlangan versiyani ko'rsatadi"
      - "Versiya faqat Certificate xabaridagi sertifikat kengaytmasidan ma'lum bo'ladi"
      - "Versiya cipher suite'dan bilinadi, ServerHello'da versiya uchun boshqa maydon yo'q"
      - "supported_versions kengaytmasidan: ServerHello'da unda 0x0304 (TLS 1.3) turadi"
    answer: 3
    explain: "Laboratoriyadagi ServerHello'da legacy_version TLS 1.2, supported_versions esa TLS 1.3. RFC 8446 4.1.3: barcha TLS 1.3 ServerHello xabarlari supported_versions ni o'z ichiga olishi shart. Eski maydon qoldirilgan, chunki eski server va middlebox'lar yangi qiymatdan buzilardi."
  - q: "Wi-Fi tarmog'ida pasiv kuzatuvchi TLS 1.3 ulanishini tcpdump bilan yozdi (kalitsiz). Nimani o'qiy oladi?"
    options:
      - "ClientHello va ServerHello'ni: SNI, cipher, key_share; sertifikat esa shifrlangan"
      - "Faqat IP manzillar va portlar: TLS 1.3 da birinchi xabardan boshlab hammasi yopiq"
      - "ClientHello, ServerHello va sertifikat; faqat ilova ma'lumotining o'zi shifrlangan"
      - "Faqat ServerHello: ClientHello'dagi SNI serverning ochiq kaliti bilan shifrlangan"
    answer: 0
    explain: "ClientHello va ServerHello ochiq: kalit hali kelishilmagan. Shu jumladan SNI ham (ECH bo'lmasa, 88-dars). Kalit ServerHello'dagi key_share dan keyin hosil bo'ladi, shuning uchun EncryptedExtensions, Certificate, CertificateVerify va Finished handshake traffic kaliti ostida. TLS 1.2 da Certificate ochiq edi."
  - q: "TLS 1.3 da TCP handshake'dan keyin birinchi HTTP so'rov qaysi paytda yuborilishi mumkin va u TLS 1.2 ga nisbatan nima tejaydi?"
    options:
      - "ClientHello bilan birga darhol; bu borada TLS 1.2 bilan hech qanday farq yo'q"
      - "Server Finished'idan keyin; kutish vaqti TLS 1.2 dagi bilan aynan bir xil bo'ladi"
      - "Server flight'idan keyin, Finished bilan; TLS 1.2 ga nisbatan 1 RTT tejaydi"
      - "Har qanday ulanishda 0-RTT bilan ClientHello yonida; 2 RTT to'liq tejaladi"
    answer: 2
    explain: "Laboratoriya modelida RTT 50 ms bo'lganda: TCP 50 ms, TLS 1.3 da javob 150 ms da (TCP + 1 RTT TLS + 1 RTT so'rov), TLS 1.2 da 200 ms da. 0-RTT faqat tiklangan sessiyada (89-dars) va har doim emas. Real ushlashda TLS 1.2 da client ClientKeyExchange yuborishi uchun serverning birinchi javobini kutishi kerak edi."
  - q: "Brauzer ClientHello'sida cipher suite ro'yxatida 0xDADA, kengaytmalar orasida 0x0A0A va supported_versions ichida 0x1A1A bor. Bu nima va server nima qilishi kerak?"
    options:
      - "Zararli kod belgisi: server bunday noma'lum qiymatlarni ko'rsa, ulanishni rad etadi"
      - "Yangi standart cipher suite va kengaytmalar: server ularni tanlab ishlatishi mumkin"
      - "Brauzer xotirasidagi buzilish: server decode_error alert yuborib ulanishni uzadi"
      - "GREASE qiymatlari (RFC 8701): server ularni xatosiz e'tiborsiz qoldirishi kerak"
    answer: 3
    explain: "GREASE qiymatlari 0x?A?A shaklida (0x0A0A, 0x1A1A, ..., 0xDADA, 0xEAEA, 0xFAFA) rezerv qilingan. Mijoz ularni tasodifiy qo'shadi; to'g'ri server ularni o'tkazib yuboradi. Noma'lum qiymatda yiqiladigan server tez topiladi va kelajakdagi yangi qiymatlarni joriy qilish yo'li to'smaydi. net.tls ularni 'GREASE' deb ko'rsatadi."
  - q: "Mijoz TLS 1.3 ni qo'llaydi, ammo olingan ServerHello'da supported_versions TLS 1.2 ni ko'rsatadi va random ning oxirgi 8 bayti 44 4F 57 4E 47 52 44 01. Mijoz nima qilishi kerak?"
    options:
      - "TLS 1.2 bilan davom etadi: supported_versions serverning qonuniy tanlovini bildiradi"
      - "illegal_parameter alert bilan to'xtatadi: bu majburan downgrade qilingani belgisi"
      - "ServerHello'ni e'tiborsiz qoldirib, o'sha ClientHello'ni qayta yuboradi va kutadi"
      - "Ogohlantirish log'ga yozib, TLS 1.3 kalitlari bilan handshake'ni davom ettiradi"
    answer: 1
    explain: "RFC 8446 4.1.3: TLS 1.3 server TLS 1.2 ni tanlasa, random oxirini 'DOWNGRD' + 01 qilib qo'yadi. TLS 1.3 qo'llaydigan mijoz TLS 1.2 ServerHello'sida bu qiymatni ko'rsa abort qiladi (illegal_parameter). Mijoz o'zi TLS 1.3 ni qo'llamasa, belgi uning uchun ma'noga ega emas. Mashqda bu belgini aniqlaysiz."
  - q: "ServerHello'dan keyin keladigan Finished xabari nimani isbotlaydi?"
    options:
      - "Server sertifikati ishonchli CA tomonidan imzolangani va muddati o'tmaganini"
      - "Ikki tomon bir xil transcript'ni ko'rgani va bir xil kalitlarga ega ekanini"
      - "Server sertifikatdagi maxfiy kalitga ega ekanini transcript ustidan imzo bilan"
      - "Server yangi session ticket yaratgani va keyingi resumption mumkin ekanini"
    answer: 1
    explain: "Finished = HMAC(finished_key, transcript hash), finished_key HKDF-Expand-Label(traffic_secret, 'finished') dan olinadi. Biror xabar o'zgartirilgan bo'lsa (masalan cipher suite ro'yxatidan kuchli bittasi olib tashlansa), hash'lar farq qiladi va Finished tekshiruvi yiqiladi. Sertifikatning ishonchliligi esa zanjir tekshiruvi (87-dars), shaxsni isbotlashni CertificateVerify imzosi bajaradi."
task:
  title: "ServerHello va HelloRetryRequest'ni ajratish"
  prompt: |
    `classifyServerHello(record)` funksiyasini yozing. Kirish: bitta TLS record (ServerHello yoki HelloRetryRequest). Chiqish: `{ kind, cipher, group?, downgrade? }`.

    - `kind`: ServerHello'ning `random` maydoni HelloRetryRequest uchun belgilangan maxsus qiymatga (SHA-256("HelloRetryRequest")) teng bo'lsa `"HelloRetryRequest"`, aks holda `"ServerHello"`.
    - `group`: `key_share` kengaytmasidan guruh nomi. Oddiy ServerHello'da `net.tls.serverHello` uni `keyShares` da beradi; HelloRetryRequest'da kengaytma faqat 2 baytlik guruh kodidan iborat (`0x1d` x25519, `0x17` secp256r1, `0x18` secp384r1), uni o'zingiz o'qing.
    - `downgrade`: `random` ning oxirgi 8 bayti `44 4F 57 4E 47 52 44 01` bo'lsa `"tls12"`, `... 44 00` bo'lsa `"tls11"`, aks holda `undefined`.

    Testlar uchta real record'ni va qo'lda o'zgartirilgan ServerHello'larni tekshiradi.
  lang: ts
  starter: |
    // Uchta ServerHello record'i (openssl s_server, TLS 1.3, tcpdump bilan ushlangan):
    // 1) oddiy ServerHello (client x25519 key_share yuborgan, server x25519 tanlagan);
    // 2) HelloRetryRequest (server faqat P-256 ni qabul qiladi, client esa x25519 yuborgan edi);
    // 3) HelloRetryRequest'dan keyingi haqiqiy ServerHello.
    const normal = net.hex(`
      160303007a02000076030307a19cc636cdf35960c8082fa5e986568cb307eb6524e2b1060155a8896402db200e0f9afa
      5ad28f5f66ee3926a56f4284bd0d84bda0e4e115817bab4b093e853e130200002e002b0002030400330024001d002076
      1ec27e7b4a4d815687cc03ddbc39ef2596f72ea8b248aad6fa6ee5d1ce0662`);
    const retry = net.hex(`
      1603030058020000540303cf21ad74e59a6111be1d8c021e65b891c2a211167abb8c5e079e09e2c8a8339c20985d2db0
      eb431b78757b462c725cdd876551668c71187d32abd27abb8313161d130200000c002b00020304003300020017`);
    const second = net.hex(`
      160303009b0200009703034837da8a7bcc9149ef0fa6fd8c126bf0c16654e30cc03a185baefea580cd0d3a20985d2db0
      eb431b78757b462c725cdd876551668c71187d32abd27abb8313161d130200004f002b00020304003300450017004104
      73b993651948b9e46d63574bf55e833f47ca8537c573b5856371f43b5f16eb64c0f63db465f54300a5f1845a7f60c1b0
      c5ff0ac36bd5eb0d433fdc5c48c605d8`);

    type Info = { kind: "ServerHello" | "HelloRetryRequest"; cipher: string; group?: string; downgrade?: "tls12" | "tls11" };

    // record -> handshake -> serverHello. Quyidagilarni aniqlang:
    //  - kind: random maydoni HelloRetryRequest uchun belgilangan maxsus qiymatga teng bo'lsa "HelloRetryRequest";
    //  - group: key_share dan tanlangan guruh nomi (HelloRetryRequest'da extension faqat 2 baytlik guruh kodi);
    //  - downgrade: random ning oxirgi 8 bayti 44 4F 57 4E 47 52 44 01 bo'lsa "tls12", ... 44 00 bo'lsa "tls11".
    function classifyServerHello(record: Uint8Array): Info {
      const rec = net.tls.records(record)[0];
      const hs = net.tls.handshakes(rec.fragment)[0];
      const h = net.tls.serverHello(hs.body);
      // TODO
      return { kind: "ServerHello", cipher: h.cipherSuites[0] };
    }

    for (const [name, rec] of [["normal", normal], ["retry", retry], ["second", second]] as const) console.log(name, classifyServerHello(rec));
  solution: |
    // Uchta ServerHello record'i (openssl s_server, TLS 1.3, tcpdump bilan ushlangan):
    // 1) oddiy ServerHello (client x25519 key_share yuborgan, server x25519 tanlagan);
    // 2) HelloRetryRequest (server faqat P-256 ni qabul qiladi, client esa x25519 yuborgan edi);
    // 3) HelloRetryRequest'dan keyingi haqiqiy ServerHello.
    const normal = net.hex(`
      160303007a02000076030307a19cc636cdf35960c8082fa5e986568cb307eb6524e2b1060155a8896402db200e0f9afa
      5ad28f5f66ee3926a56f4284bd0d84bda0e4e115817bab4b093e853e130200002e002b0002030400330024001d002076
      1ec27e7b4a4d815687cc03ddbc39ef2596f72ea8b248aad6fa6ee5d1ce0662`);
    const retry = net.hex(`
      1603030058020000540303cf21ad74e59a6111be1d8c021e65b891c2a211167abb8c5e079e09e2c8a8339c20985d2db0
      eb431b78757b462c725cdd876551668c71187d32abd27abb8313161d130200000c002b00020304003300020017`);
    const second = net.hex(`
      160303009b0200009703034837da8a7bcc9149ef0fa6fd8c126bf0c16654e30cc03a185baefea580cd0d3a20985d2db0
      eb431b78757b462c725cdd876551668c71187d32abd27abb8313161d130200004f002b00020304003300450017004104
      73b993651948b9e46d63574bf55e833f47ca8537c573b5856371f43b5f16eb64c0f63db465f54300a5f1845a7f60c1b0
      c5ff0ac36bd5eb0d433fdc5c48c605d8`);

    type Info = { kind: "ServerHello" | "HelloRetryRequest"; cipher: string; group?: string; downgrade?: "tls12" | "tls11" };

    // record -> handshake -> serverHello. Quyidagilarni aniqlang:
    //  - kind: random maydoni HelloRetryRequest uchun belgilangan maxsus qiymatga teng bo'lsa "HelloRetryRequest";
    //  - group: key_share dan tanlangan guruh nomi (HelloRetryRequest'da extension faqat 2 baytlik guruh kodi);
    //  - downgrade: random ning oxirgi 8 bayti 44 4F 57 4E 47 52 44 01 bo'lsa "tls12", ... 44 00 bo'lsa "tls11".
    function classifyServerHello(record: Uint8Array): Info {
      const rec = net.tls.records(record)[0];
      const hs = net.tls.handshakes(rec.fragment)[0];
      const h = net.tls.serverHello(hs.body);
      const names: Record<number, string> = { 0x1d: "x25519", 0x17: "secp256r1", 0x18: "secp384r1" };
      const kind = h.random === "cf21ad74e59a6111be1d8c021e65b891c2a211167abb8c5e079e09e2c8a8339c" ? "HelloRetryRequest" : "ServerHello";
      const ks = h.extensions.find((e) => e.name === "key_share");
      let group: string | undefined;
      if (ks) group = kind === "HelloRetryRequest" ? names[(ks.data[0] << 8) | ks.data[1]] : h.keyShares?.[0]?.group;
      const tail = h.random.slice(48); // oxirgi 8 bayt = 16 hex belgi
      const downgrade = tail === "444f574e47524401" ? "tls12" : tail === "444f574e47524400" ? "tls11" : undefined;
      return { kind, cipher: h.cipherSuites[0], group, downgrade };
    }

    for (const [name, rec] of [["normal", normal], ["retry", retry], ["second", second]] as const) console.log(name, classifyServerHello(rec));
  solutionNotes: |
    - HelloRetryRequest alohida xabar turi emas: u `server_hello` (tur 2) bo'lib, `random` maydoni qat'iy 32 baytlik qiymat. Qabul qiluvchi birinchi navbatda shuni tekshiradi (RFC 8446 4.1.3). `net.tls.serverHello` `random` ni hex satr sifatida beradi, solishtirish oddiy satr tengligi.
    - HelloRetryRequest'dagi `key_share` kengaytmasi `KeyShareHelloRetryRequest` tuzilmasi: faqat `selected_group` (2 bayt), ochiq qiymat yo'q. Shu sababli `net.tls` uni `keyShares` ga qo'shmaydi va `extensions` ichidagi xom `data` dan o'qish kerak.
    - Downgrade belgisi `random` ning oxirgi 8 baytida: hex satrda 64 belgidan oxirgi 16 tasi (`slice(48)`).
    - `extensions.find(...)` bo'lmasa `group` `undefined` qoladi; bu holat PSK-only ServerHello uchun oddiy (89-dars).
  checklist:
    - "HelloRetryRequest random qiymati bo'yicha aniqlanadi, extension soni bo'yicha emas"
    - "HelloRetryRequest guruhi xom 2 baytdan o'qiladi"
    - "Oddiy ServerHello guruhi key_share dan olinadi"
    - "Downgrade belgisi random oxirgi 8 baytidan aniqlanadi, ikkala variant"
---

## Muammo

Servisingiz yangi load balancer orqasiga o'tkazildi va ba'zi eski mijozlar (IoT qurilma, eski Android) ulana olmay qoldi, boshqalarida esa birinchi so'rov odatdagidan bir necha RTT sekinroq. Loglarda faqat `handshake failure` yoki `unsupported protocol`. `tcpdump` bilan ushlasangiz ClientHello va ServerHello ko'rinadi, undan keyin esa shifrlangan baytlar. Savollar: mijoz aslida nima taklif qildi? Server nimani tanladi? Nega ulanish ba'zan bitta qo'shimcha round trip oladi? Handshake qaysi nuqtada shifrlanadi va tashqi kuzatuvchi nimani ko'radi?

Bu savollarga javob berish uchun TLS 1.3 handshake'ini xabarma-xabar bilish kerak. Darsda `openssl s_server` va `s_client` o'rtasidagi haqiqiy handshake'ni loopback'da ushlab, `net.tls` bilan bayt-bayt o'qiymiz. Kriptografik bloklar (key_share ichidagi X25519, imzo, HKDF) 84-darsda, record qatlami (shifrlangan xabarlar qanday paketlanishi) 85-darsda. Sertifikatning ichki tuzilishi 87-darsda, SNI va ALPN tafsilotlari 88-darsda, sessiyani tiklash va 0-RTT 89-darsda.

## Asosiy g'oya

### Maqsad: bir round trip, uchta natija

Handshake uchta narsani kelishadi: 1) umumiy kalitlar (forward secrecy bilan, 84-dars), 2) serverning (ixtiyoriy ravishda mijozning) shaxsi, 3) qo'shimcha parametrlar (ALPN, cipher suite). TLS 1.3 buni **bitta RTT** da bajaradi, chunki mijoz birinchi xabarda oldindan taxmin qilingan guruh uchun DH ochiq qiymatini (`key_share`) yuboradi: server javobining birinchi xabarida o'z qiymatini beradi va ikki tomon darhol kalit hosil qiladi. TLS 1.2 da mijoz serverning tanlovini kutib, keyin o'z qiymatini yuborardi.

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: ClientHello (key_share, supported_versions, SNI, ALPN)
    S->>C: ServerHello (key_share) [ochiq]
    S->>C: EncryptedExtensions, Certificate, CertificateVerify, Finished [shifrlangan]
    C->>S: Finished [shifrlangan] + birinchi HTTP so'rov
    S->>C: NewSessionTicket, HTTP javob
```

### ClientHello

ClientHello'ning maydonlari:

- `legacy_version`: har doim 0x0303. Haqiqiy versiya kengaytmada.
- `random`: 32 bayt.
- `legacy_session_id`: TLS 1.3 uchun ma'nosiz, lekin middlebox moslik rejimida mijoz 32 baytlik tasodifiy qiymat yuboradi va server uni aynan qaytaradi (RFC 8446 D.4).
- `cipher_suites`: faqat AEAD + hash juftlik (`TLS_AES_128_GCM_SHA256` kabi). Real ushlashda openssl uchta TLS 1.3 suite'ni va `0x00ff` (`TLS_EMPTY_RENEGOTIATION_INFO_SCSV`, eski server uchun belgi) ni yubordi.
- `legacy_compression_methods`: bitta null usul.
- `extensions`: asosiy ish shu yerda.

RFC 8446 9.2 TLS 1.3 uchun majburiy kengaytmalarni sanaydi: `supported_versions`, `signature_algorithms`, `supported_groups`, `key_share`, `server_name` va boshqalar. `supported_groups` va `key_share` bir-biri bilan bog'langan: ikkinchisi mijoz **taxmin qilgan** guruhlar uchun ochiq qiymatlarni beradi (odatda bitta, x25519), birinchisi esa qo'llab-quvvatlanadigan hamma guruhlarni.

### ServerHello va ochiq/shifrlangan chegara

ServerHello shu maydonlarga ega (legacy_version, random, `legacy_session_id_echo`, bitta `cipher_suite`, kengaytmalar), lekin kengaytmalari faqat kalit va versiyani aniqlash uchun zarur: `supported_versions` (TLS 1.3 uchun majburiy) va `key_share` (serverning ochiq qiymati). Qolgan hamma narsa (ALPN tanlovi, SNI tasdig'i) shifrlangan EncryptedExtensions'da yuboriladi.

ServerHello yuborilgach ikkala tomonda ham `ClientHello...ServerHello` transcript'i va DH siri bor: ulardan handshake traffic secret'lar (`c hs traffic`, `s hs traffic`) hosil bo'ladi (RFC 8446 7.1). Shu daqiqadan boshlab server xabarlarini shifrlaydi. Shuning uchun chegara aniq: ClientHello va ServerHello ochiq, undan keyingi hamma narsa shifrlangan.

### Shifrlangan flight

Server ketma-ket to'rtta xabar yuboradi:

1. **EncryptedExtensions** (tur 8): ClientHello'ga javob bo'lgan, kalitga aloqador bo'lmagan kengaytmalar (masalan ALPN).
2. **Certificate** (tur 11): server sertifikati va zanjiri (87-dars).
3. **CertificateVerify** (tur 15): serverning maxfiy kaliti bilan imzo. Imzolanadigan narsa: 64 ta bo'shliq, `TLS 1.3, server CertificateVerify` satri, nol bayt va transcript hash (RFC 8446 4.4.3). Bu "men sertifikatdagi kalit egasiman va bu handshake'ni ko'rdim" isboti.
4. **Finished** (tur 20): transcript hash'ning HMAC'i. Ikki tomon bir xil xabarlarni ko'rgani va bir xil kalitga ega ekanini tasdiqlaydi.

Mijoz shu flight'ni tekshirib, o'zining Finished'ini yuboradi; unga ilova ma'lumoti (HTTP so'rovi) qo'shilib ketadi. Server Finished'idan keyingi hamma xabarlar `application_traffic_secret` ostida.

### Kalit jadvali (umumiy ko'rinish)

Kalitlar zanjir bo'ylab hosil bo'ladi (RFC 8446 7.1). `Early Secret` PSK dan (PSK bo'lmasa nollardan), undan `Derive-Secret(., "derived", "")` orqali `Handshake Secret` ga DH siri qo'shiladi, undan `Master Secret`. Handshake Secret'dan `c hs traffic` va `s hs traffic` (transcript: ClientHello...ServerHello), Master Secret'dan `c ap traffic` va `s ap traffic` (transcript: ClientHello...server Finished). Har traffic secret'dan 85-darsda ko'rgan `key` va `iv` olinadi.

## Chuqurroq: HelloRetryRequest, GREASE, downgrade

### HelloRetryRequest

Mijoz bitta guruhni taxmin qiladi. Server esa faqat boshqasini qabul qilsa, u DH ni davom ettira olmaydi: mijozning mos ochiq qiymati yo'q. U **HelloRetryRequest** (HRR) yuboradi. Bu server_hello xabari bo'lib, `random` maydoni qat'iy 32 bayt: SHA-256("HelloRetryRequest") ya'ni `cf21ad74e59a6111be1d8c021e65b891c2a211167abb8c5e079e09e2c8a8339c`. Uning `key_share` kengaytmasida faqat tanlangan guruh kodi (2 bayt). Mijoz shu guruh uchun yangi `key_share` bilan **ikkinchi ClientHello** yuboradi (random va session id o'zgarmaydi). Natija: bitta qo'shimcha RTT. Ikkinchi HRR bo'lsa mijoz `unexpected_message` bilan uzadi (RFC 8446 4.1.4).

Amaliy xulosa: yangi, kam tarqalgan guruhni (masalan gibrid postkvant guruhini) server tomonida yoqsangiz va mijozlar uchun u birinchi taxmin bo'lmasa, ular HRR bilan qo'shimcha RTT to'laydi.

### Downgrade himoyasi

Agar TLS 1.3 ni qo'llaydigan server TLS 1.2 ni tanlasa, `random` ning oxirgi 8 baytini `44 4F 57 4E 47 52 44 01` ("DOWNGRD" va 01) qiladi; TLS 1.1 va past uchun oxirgi bayt 00. TLS 1.3 ni qo'llaydigan mijoz bu qiymatni ko'rsa, handshake'ni `illegal_parameter` bilan to'xtatadi (RFC 8446 4.1.3). Bu Finished tekshiruvidan tashqari qo'shimcha himoya: hujumchi mijozni pastga tushirishga urinsa, server tanlovi shu belgi bilan fosh bo'ladi.

### GREASE

TLS vaqt o'tishi bilan yangi qiymatlar (cipher suite, kengaytma, guruh) bilan boyiydi. Server noma'lum qiymatni e'tiborsiz qoldirishi kerak, lekin ba'zi implementatsiyalar xato qiladi va rad etadi. Agar hech bir mijoz noma'lum qiymat yubormasa, bu xato yillar davomida ko'rinmaydi va yangi qiymat joriy qilinganda hamma narsa buziladi. **GREASE** (RFC 8701) shu uchun: brauzer ClientHello'ga rezerv qilingan "yo'q" qiymatlarni tasodifiy qo'shadi (`0x0A0A`, `0x1A1A`, ... `0xFAFA` shakli). To'g'ri server ularni o'tkazib yuboradi; yiqiladigan server tez aniqlanadi.

## Misol: real handshake

### Ushlash

```bash
tcpdump -i lo -nn -w hs.pcap 'tcp port 14486' &
openssl s_server -accept 14486 -cert srv.crt -key srv.key -tls1_3 -keylogfile hs.keylog -WWW -quiet &
printf 'GET /ping.json HTTP/1.0\r\n\r\n' | openssl s_client -connect 127.0.0.1:14486 \
  -servername api.example.com -tls1_3 -alpn h2,http/1.1 -quiet
tshark -r hs.pcap -o tls.keylog_file:hs.keylog -Y tls.handshake \
  -T fields -e frame.number -e tcp.srcport -e tls.handshake.type -e tls.handshake.length
```

```text
4 41976 1 258
6 14486 2,8,11,15,20 118,2,435,75,48
8 41976 20 48
10 14486 4 229
11 14486 4 229
```

Ustunlar: kadr raqami, TCP manba porti, handshake xabar turi va uzunligi (header'siz). 4-kadr: ClientHello (1, 258 bayt). 6-kadr: bitta TCP segmentda server'ning butun flight'i: ServerHello (2), EncryptedExtensions (8, 2 bayt: kengaytmalar yo'q), Certificate (11, 435 bayt), CertificateVerify (15, 75 bayt, ECDSA imzo), Finished (20, 48 bayt: SHA-384 hash'ning HMAC'i). 8-kadr: mijoz Finished'i. 10-11 kadrlar: ikkita NewSessionTicket (4). Keylog bo'lmasa `tshark` faqat birinchi ikkita xabarni ko'rsatadi. Shifrlangan xabarlar tuzilishi: ularni 85-darsdagi usulda ochish mumkin.

Taqqoslash uchun xuddi shu serverga TLS 1.2 bilan (`-tls1_2`) ulanish:

```text
4 45412 1 203
6 14486 2,11,12,14 61,432,111,0
8 45412 16 33
9 14486 4 182
```

TLS 1.2 da server flight'ida ServerHello (2), Certificate (11, ochiq!), ServerKeyExchange (12) va ServerHelloDone (14, bo'sh). Mijoz ClientKeyExchange (16) ni faqat shundan keyin yuboradi. Ya'ni TLS 1.2 handshake ikki round trip: ClientHello va server flight; ClientKeyExchange (+ Finished) va serverning Finished'i. TLS 1.3 da bitta.

### ClientHello va ServerHello'ni o'qish

Mijozning va serverning birinchi record'larini (ushlangan hex) `net.tls` bilan ochamiz:

```net run
// openssl s_client -> openssl s_server (TLS 1.3, standart sozlamalar), tcpdump bilan ushlangan birinchi ikki record.
const clientRecord = net.hex(`
  160301010601000102030379b9064d012af2d2e7d616f05e20379946134397f360e331f1b2d437297354f3200e0f9afa5ad28f5f66ee3926a56f4284bd0d84bda0e4e115817bab4b093e853e000813021303130100ff010000b100000014001200000f6170692e6578616d706c652e636f6d000b000403000102000a00160014001d0017001e0019001801000101010201030104002300000010000e000c02683208687474702f312e310016000000170000000d001e001c040305030603080708080809080a080b080408050806040105010601002b0003020304002d00020101003300260024001d002069d84f55c1c33cfa917ae40dc75235005367e8251e1c027eed6ee14fe8bd8e67`);
const serverRecord = net.hex(`
  160303007a02000076030307a19cc636cdf35960c8082fa5e986568cb307eb6524e2b1060155a8896402db200e0f9afa5ad28f5f66ee3926a56f4284bd0d84bda0e4e115817bab4b093e853e130200002e002b0002030400330024001d0020761ec27e7b4a4d815687cc03ddbc39ef2596f72ea8b248aad6fa6ee5d1ce0662`);

for (const [who, bytes] of [["client", clientRecord], ["server", serverRecord]] as const) {
  const rec = net.tls.records(bytes)[0];
  const hs = net.tls.handshakes(rec.fragment)[0];
  const h = who === "client" ? net.tls.clientHello(hs.body) : net.tls.serverHello(hs.body);
  console.log(`${who}: record ${rec.typeName} ${rec.version} len=${rec.length}; handshake ${hs.typeName} len=${hs.length}`);
  console.log(`  legacy_version=${h.legacyVersion} random=${h.random.slice(0, 16)}... session_id=${h.sessionId.length / 2} bayt`);
  console.log(`  cipher suites: ${h.cipherSuites.join(", ")}`);
  console.log(`  extensions: ${h.extensions.map((e) => `${e.name}(${e.data.length})`).join(" ")}`);
  if (h.sni) console.log(`  SNI=${h.sni} ALPN=${h.alpn?.join(",")}`);
  if (h.supportedGroups) console.log(`  supported_groups: ${h.supportedGroups.join(", ")}`);
  console.log(`  supported_versions: ${h.supportedVersions?.join(", ")}`);
  console.log(`  key_share: ${h.keyShares?.map((k) => `${k.group}/${k.keyLength} bayt`).join(", ")}`);
}
```

```text
client: record handshake TLS 1.0 len=262; handshake client_hello len=258
  legacy_version=TLS 1.2 random=79b9064d012af2d2... session_id=32 bayt
  cipher suites: TLS_AES_256_GCM_SHA384, TLS_CHACHA20_POLY1305_SHA256, TLS_AES_128_GCM_SHA256, TLS_EMPTY_RENEGOTIATION_INFO_SCSV
  extensions: server_name(20) ec_point_formats(4) supported_groups(22) session_ticket(0) application_layer_protocol_negotiation(14) encrypt_then_mac(0) extended_master_secret(0) signature_algorithms(30) supported_versions(3) psk_key_exchange_modes(2) key_share(38)
  SNI=api.example.com ALPN=h2,http/1.1
  supported_groups: x25519, secp256r1, x448, secp521r1, secp384r1, ffdhe2048, 0x101, 0x102, 0x103, 0x104
  supported_versions: TLS 1.3
  key_share: x25519/32 bayt
server: record handshake TLS 1.2 len=122; handshake server_hello len=118
  legacy_version=TLS 1.2 random=07a19cc636cdf359... session_id=32 bayt
  cipher suites: TLS_AES_256_GCM_SHA384
  extensions: supported_versions(2) key_share(36)
  supported_versions: TLS 1.3
  key_share: x25519/32 bayt
```

ClientHello 258 bayt. `legacy_version` va `random` standart, `session_id` 32 bayt (moslik rejimi). Cipher suite'lar: uchta TLS 1.3 suite va SCSV. Kengaytmalar ro'yxatida `server_name`, `supported_groups` (10 ta guruh, oxirgi to'rttasi ffdhe3072...8192 `net.tls` jadvalida yo'q, shuning uchun `0x101` va hokazo ko'rinadi), `ALPN` (`h2`, `http/1.1`), `signature_algorithms` (30 bayt), `supported_versions` (TLS 1.3 yagona), `psk_key_exchange_modes` va `key_share` (36 bayt: ro'yxat uzunligi, guruh, 32 baytli X25519 qiymati). Xuddi shu ro'yxatda TLS 1.2 uchun qoldiq kengaytmalar ham bor (`ec_point_formats`, `session_ticket`, `encrypt_then_mac`, `extended_master_secret`): server TLS 1.2 ni tanlasa kerak bo'ladi. ServerHello esa ancha qisqa: bitta cipher suite (`TLS_AES_256_GCM_SHA384`, ya'ni server o'zi tanladi: mijoz ro'yxatining birinchisi), ikkita kengaytma (`supported_versions` = TLS 1.3 va 32 baytli x25519 `key_share`). ALPN javobi bu yerda yo'q, u EncryptedExtensions'da.

### Round trip'lar: model

Real handshake'larning o'lchamlari (yuqoridagi TLS 1.3 va TLS 1.2 ushlashlaridan) bilan `net.Sim` da ikki handshake'ni 50 ms RTT'li link ustida o'tkazamiz. Har flight oldingisi to'liq kelgandan keyin yuboriladi.

```net run
// Har flight: kim yuboradi va necha bayt (ushlangan real o'lchamlar). Flight to'liq kelgach javob flight yuboriladi.
type Flight = { from: "c" | "s"; label: string; bytes: number };

function handshakeTimes(flights: Flight[]) {
  const sim = new net.Sim({ seed: 1 });
  const c = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const r = sim.router("r1");
  const s = sim.host("server", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  sim.connect(c, r, { delay: 1, bandwidth: 1e9 }, { b: "10.0.0.1/24" });
  sim.connect(r, s, { delay: 24, bandwidth: 1e9 }, { a: "10.0.1.1/24" });
  const conn: Record<string, any> = {};
  const got = { c: 0, s: 0 };
  const rows: { flight: string; "t (ms)": number }[] = [];
  let step = 0;
  const onData = (side: "c" | "s") => (n: number) => {
    got[side] += n;
    const f = flights[step];
    const need = flights.slice(0, step + 1).filter((x) => x.from === f.from).reduce((a, x) => a + x.bytes, 0);
    if (got[side] < need) return;
    rows.push({ flight: f.label, "t (ms)": +sim.now.toFixed(1) });
    step++;
    if (flights[step]) conn[flights[step].from].write(flights[step].bytes);
  };
  s.tcp.listen(443, (k: any) => { conn.s = k; k.on("data", onData("s")); });
  conn.c = c.tcp.connect("10.0.1.2", 443);
  conn.c.on("data", onData("c"));
  conn.c.on("state", (st: string) => {
    if (st === "ESTABLISHED") {
      rows.push({ flight: "TCP handshake tugadi (client)", "t (ms)": +sim.now.toFixed(1) });
      conn.c.write(flights[0].bytes);
    }
  });
  sim.run({ until: 1000 });
  return rows;
}

console.log("TLS 1.3 (RTT 50 ms)");
net.table(handshakeTimes([
  { from: "c", label: "ClientHello serverga yetdi", bytes: 260 },
  { from: "s", label: "ServerHello..Finished clientga yetdi", bytes: 780 },
  { from: "c", label: "Finished + so'rov serverga yetdi", bytes: 113 },
  { from: "s", label: "javob clientga yetdi", bytes: 357 },
]));
console.log("TLS 1.2 (RTT 50 ms)");
net.table(handshakeTimes([
  { from: "c", label: "ClientHello serverga yetdi", bytes: 212 },
  { from: "s", label: "ServerHello..HelloDone clientga yetdi", bytes: 640 },
  { from: "c", label: "ClientKeyExchange..Finished serverga yetdi", bytes: 93 },
  { from: "s", label: "server Finished clientga yetdi", bytes: 242 },
  { from: "c", label: "so'rov serverga yetdi", bytes: 56 },
  { from: "s", label: "javob clientga yetdi", bytes: 101 },
]));
```

```text
TLS 1.3 (RTT 50 ms)
 flight                               | t (ms)
--------------------------------------+--------
 TCP handshake tugadi (client)        | 50
 ClientHello serverga yetdi           | 75
 ServerHello..Finished clientga yetdi | 100
 Finished + so'rov serverga yetdi     | 125
 javob clientga yetdi                 | 150
TLS 1.2 (RTT 50 ms)
 flight                                     | t (ms)
--------------------------------------------+--------
 TCP handshake tugadi (client)              | 50
 ClientHello serverga yetdi                 | 75
 ServerHello..HelloDone clientga yetdi      | 100
 ClientKeyExchange..Finished serverga yetdi | 125
 server Finished clientga yetdi             | 150
 so'rov serverga yetdi                      | 175
 javob clientga yetdi                       | 200
```

Bu model, real tarmoq o'lchovi emas: link'ning kechikishi 25 ms, jarayonlash vaqti nol. Lekin RTT hisobi tuzilmani aniq ko'rsatadi: TCP ulanishi bitta RTT (50 ms), undan keyin TLS 1.3 yana bitta RTT (100 ms da mijoz flight'ni oldi) va birinchi so'rov 125 ms da serverga, javob 150 ms da yetib keladi. TLS 1.2 da bitta qo'shimcha RTT: 200 ms. Ya'ni TLS 1.3 handshake'ni bitta RTT'ga qisqartiradi. Sessiyani tiklashda (89-dars) mijoz ilova ma'lumotini birinchi flight'ga qo'shishi (0-RTT) ham mumkin.

### HelloRetryRequest real ushlashda

Mijoz `-groups X25519:P-256` bilan x25519 uchun key_share yuboradi, server esa `-groups P-256` bilan ishga tushirilgan:

```bash
openssl s_server -accept 14486 -cert srv.crt -key srv.key -tls1_3 -keylogfile hrr.keylog -groups P-256 -WWW -quiet &
printf 'GET /ping.json HTTP/1.0\r\n\r\n' | openssl s_client -connect 127.0.0.1:14486 \
  -servername api.example.com -tls1_3 -groups X25519:P-256 -quiet
tshark -r hrr.pcap -o tls.keylog_file:hrr.keylog -Y tls.handshake \
  -T fields -e frame.number -e tcp.srcport -e tls.handshake.type -e tls.handshake.length
```

```text
4 39266 1 242
6 14486 2 84
8 39266 1 275
9 14486 2,8,11,15,20 151,2,435,75,48
10 39266 20 48
12 14486 4 229
13 14486 4 229
```

Ikki ClientHello (1) va ikki ServerHello (2): birinchi ServerHello 84 baytlik HelloRetryRequest, ikkinchi ClientHello 275 bayt (65 baytlik P-256 ochiq nuqtasi bilan), keyin odatiy flight. Barcha xabarlar bir xil, faqat ikkita qo'shimcha xabar va to'liq bitta qo'shimcha RTT.

### GREASE'li ClientHello

Haqiqiy brauzer bu yerda mavjud emas, shuning uchun GREASE'li ClientHello'ni qo'lda yig'amiz (sintetik, ushlangan emas) va `net.tls` ning o'qishini ko'ramiz:

```net run
// GREASE (RFC 8701): brauzer ClientHello'iga qo'shadigan "yo'q" qiymatlar. Quyida qo'lda yig'ilgan (sintetik) ClientHello.
const u16 = (v: number) => new net.Writer().u16(v).toBytes();
const ext = (type: number, data: Uint8Array) => net.concat(u16(type), u16(data.length), data);
const list16 = (items: Uint8Array) => net.concat(u16(items.length), items);

const sni = ext(0, list16(net.concat(new Uint8Array([0]), list16(net.fromAscii("api.example.com")))));
const groups = ext(10, list16(net.concat(u16(0x2a2a), u16(0x001d), u16(0x0017))));
const versions = ext(43, net.concat(new Uint8Array([6]), u16(0x1a1a), u16(0x0304), u16(0x0303)));
const keyShare = ext(51, list16(net.concat(u16(0x2a2a), list16(new Uint8Array([0])), u16(0x001d), list16(new Uint8Array(32).fill(7)))));
const alpn = ext(16, list16(net.concat(new Uint8Array([2]), net.fromAscii("h2"))));
const extensions = net.concat(ext(0x0a0a, new Uint8Array(0)), sni, groups, alpn, versions, keyShare, ext(0xcaca, new Uint8Array([0])));
const suites = net.concat(u16(0xdada), u16(0x1301), u16(0x1302), u16(0x1303));

const body = net.concat(
  u16(0x0303), new Uint8Array(32).fill(1), new Uint8Array([0]),
  list16(suites), new Uint8Array([1, 0]), list16(extensions),
);
const h = net.tls.clientHello(body);
console.log("cipher suites:", h.cipherSuites.join(", "));
console.log("extensions:", h.extensions.map((e) => e.name).join(", "));
console.log("supported_groups:", h.supportedGroups?.join(", "));
console.log("supported_versions:", h.supportedVersions?.join(", "));
console.log("key_share:", h.keyShares?.map((k) => `${k.group}/${k.keyLength}`).join(", "));
```

```text
cipher suites: GREASE, TLS_AES_128_GCM_SHA256, TLS_AES_256_GCM_SHA384, TLS_CHACHA20_POLY1305_SHA256
extensions: GREASE, server_name, supported_groups, application_layer_protocol_negotiation, supported_versions, key_share, GREASE
supported_groups: GREASE, x25519, secp256r1
supported_versions: GREASE, TLS 1.3, TLS 1.2
key_share: GREASE/1, x25519/32
```

Cipher suite ro'yxatidagi `0xDADA`, kengaytma turlari `0x0A0A` va `0xCACA`, guruh va key_share dagi `0x2A2A`, versiyalardagi `0x1A1A` qiymatlari `net.tls` tomonidan `GREASE` deb belgilanadi. Real brauzer ro'yxatning boshida va oxirida shunday qiymat qo'yadi va har ulanishda tasodifiy tanlaydi.

### Mashq: ServerHello va HelloRetryRequest

Uchta real record (oddiy ServerHello, HelloRetryRequest va undan keyingi ServerHello) berilgan. Vazifa: har birini tasniflash va downgrade belgisini topish.

```net run
// Uchta ServerHello record'i (openssl s_server, TLS 1.3, tcpdump bilan ushlangan):
// 1) oddiy ServerHello (client x25519 key_share yuborgan, server x25519 tanlagan);
// 2) HelloRetryRequest (server faqat P-256 ni qabul qiladi, client esa x25519 yuborgan edi);
// 3) HelloRetryRequest'dan keyingi haqiqiy ServerHello.
const normal = net.hex(`
  160303007a02000076030307a19cc636cdf35960c8082fa5e986568cb307eb6524e2b1060155a8896402db200e0f9afa
  5ad28f5f66ee3926a56f4284bd0d84bda0e4e115817bab4b093e853e130200002e002b0002030400330024001d002076
  1ec27e7b4a4d815687cc03ddbc39ef2596f72ea8b248aad6fa6ee5d1ce0662`);
const retry = net.hex(`
  1603030058020000540303cf21ad74e59a6111be1d8c021e65b891c2a211167abb8c5e079e09e2c8a8339c20985d2db0
  eb431b78757b462c725cdd876551668c71187d32abd27abb8313161d130200000c002b00020304003300020017`);
const second = net.hex(`
  160303009b0200009703034837da8a7bcc9149ef0fa6fd8c126bf0c16654e30cc03a185baefea580cd0d3a20985d2db0
  eb431b78757b462c725cdd876551668c71187d32abd27abb8313161d130200004f002b00020304003300450017004104
  73b993651948b9e46d63574bf55e833f47ca8537c573b5856371f43b5f16eb64c0f63db465f54300a5f1845a7f60c1b0
  c5ff0ac36bd5eb0d433fdc5c48c605d8`);

type Info = { kind: "ServerHello" | "HelloRetryRequest"; cipher: string; group?: string; downgrade?: "tls12" | "tls11" };

// record -> handshake -> serverHello. Quyidagilarni aniqlang:
//  - kind: random maydoni HelloRetryRequest uchun belgilangan maxsus qiymatga teng bo'lsa "HelloRetryRequest";
//  - group: key_share dan tanlangan guruh nomi (HelloRetryRequest'da extension faqat 2 baytlik guruh kodi);
//  - downgrade: random ning oxirgi 8 bayti 44 4F 57 4E 47 52 44 01 bo'lsa "tls12", ... 44 00 bo'lsa "tls11".
function classifyServerHello(record: Uint8Array): Info {
  const rec = net.tls.records(record)[0];
  const hs = net.tls.handshakes(rec.fragment)[0];
  const h = net.tls.serverHello(hs.body);
  // TODO
  return { kind: "ServerHello", cipher: h.cipherSuites[0] };
}

for (const [name, rec] of [["normal", normal], ["retry", retry], ["second", second]] as const) console.log(name, classifyServerHello(rec));
```
```net test
check("oddiy ServerHello: x25519 va TLS_AES_256_GCM_SHA384", () => {
  const r = classifyServerHello(normal);
  return r.kind === "ServerHello" && r.group === "x25519" && r.cipher === "TLS_AES_256_GCM_SHA384";
});
check("HelloRetryRequest aniqlanadi va talab qilingan guruh secp256r1", () => {
  const r = classifyServerHello(retry);
  return r.kind === "HelloRetryRequest" && r.group === "secp256r1";
});
check("HelloRetryRequest'dan keyingi ServerHello oddiy va secp256r1 key_share bilan", () => {
  const r = classifyServerHello(second);
  return r.kind === "ServerHello" && r.group === "secp256r1";
});
check("oddiy ServerHello'da downgrade belgisi yo'q", () => classifyServerHello(normal).downgrade === undefined);
check("random oxiriga DOWNGRD 01 qo'yilsa tls12 downgrade", () => {
  const forged = Uint8Array.from(normal);
  forged.set(net.hex("44 4f 57 4e 47 52 44 01"), 35); // record(5) + handshake header(4) + versiya(2) + random'ning 24-bayti
  const r = classifyServerHello(forged);
  return r.downgrade === "tls12" && r.kind === "ServerHello";
});
check("DOWNGRD 00 tls11, HelloRetryRequest random'i o'zgarsa oddiy ServerHello", () => {
  const a = Uint8Array.from(normal);
  a.set(net.hex("44 4f 57 4e 47 52 44 00"), 35);
  const b = Uint8Array.from(retry);
  b[12] ^= 1; // random'ning birinchi bayti o'zgardi
  return classifyServerHello(a).downgrade === "tls11" && classifyServerHello(b).kind === "ServerHello";
});
```

## Qachon qo'llamaslik kerak

- **Hamma narsani 0-RTT ga ko'chirish.** Bu darsdagi to'liq handshake 1 RTT; 0-RTT replay xavfi bor va faqat idempotent so'rovlar uchun (89-dars).
- **Eski cipher suite ro'yxatini TLS 1.3 ga ko'chirish.** `TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256` kabi TLS 1.2 suite'lari 1.3 da ishlamaydi: 1.3 da suite faqat AEAD va hash'ni belgilaydi, kalit almashish va imzo alohida kengaytmalarda. Sozlamada ikkita ro'yxat (TLS 1.2 va 1.3) alohida bo'lishi kerak.
- **Birinchi guruh taxmini noto'g'ri bo'lishiga ishonish.** Server faqat P-256 ni qabul qilsa, har yangi ulanish HRR bilan bir RTT uzayadi. Server guruhlar ro'yxatiga mijozlarning birinchi taxmini (x25519, P-256) ni kiriting.
- **Handshake'ni o'zingiz parslash.** Load balancer'da SNI bo'yicha yo'naltirish uchun ClientHello'ni o'qish mumkin, lekin kengaytmalar tartibi, GREASE, fragmentatsiya (ClientHello bir necha record'ga bo'linishi mumkin) va ECH ni hisobga olish kerak. Tayyor kutubxonadan foydalaning.
- **Sertifikat tafsilotlariga ishonish.** TLS 1.3 da Certificate shifrlangan: middlebox'lar uni ko'rmaydi va sertifikat bo'yicha filtrlash ishlamaydi.

## Production'da

- **Handshake tezligi.** `openssl s_client -connect host:443 -servername host -tls1_3` ulanish va handshake natijasini ko'rsatadi (91-dars). `curl -w "%{time_connect} %{time_appconnect}\n"` TCP va TLS tugagan vaqtni beradi: farq TLS handshake vaqtiga teng (TLS 1.3 da uni bitta RTT atrofida kutiladi).
- **HRR'ni topish.** `tshark -Y "tls.handshake.type == 2"` ikki ServerHello ko'rsatsa, HRR bor. Server `supported_groups` ni o'zgartiring yoki mijozlar x25519/P-256 yuborayotganini tekshiring.
- **Mos kelmaslik signallari.** `handshake_failure` odatda umumiy cipher suite yo'qligidan, `protocol_version` versiya mos kelmasligidan, `illegal_parameter` (jumladan downgrade belgisi) buzilgan handshake'dan. ClientHello'ni ushlab, `cipher suites`, `supported_versions` va `signature_algorithms` ro'yxatini qarang.
- **Kechikish.** TLS 1.3 yoqilganini tekshiring: eski load balancer yoki proxy TLS 1.2 da qolgan bo'lsa, har yangi ulanish bitta qo'shimcha RTT to'laydi. Ulanishlarni qayta ishlatish (keep-alive, HTTP/2) va sessiya tiklash bunga eng arzon yechim.
- **Qaysi xabar keylog'siz ko'rinadi.** Debug uchun `SSLKEYLOGFILE` (yoki Node'da `--tls-keylog`) bilan `tshark` shifrlangan xabarlarni ham ochadi; production'da yoqmang.

## Xulosa

- TLS 1.3 handshake bitta RTT: ClientHello'dagi `key_share` server javobiga kalit hosil qilish uchun yetarli; TLS 1.2 da ikki RTT.
- ClientHello va ServerHello ochiq (SNI, ALPN, guruhlar, cipher suite'lar, ochiq key_share ko'rinadi); EncryptedExtensions, Certificate, CertificateVerify va Finished handshake traffic kaliti ostida shifrlangan.
- Versiya `supported_versions` kengaytmasida; `legacy_version` har doim 0x0303.
- CertificateVerify shaxsni (maxfiy kalit egasi), Finished butun transcript yaxlitligini isbotlaydi.
- Mijoz guruhni noto'g'ri taxmin qilsa, server HelloRetryRequest (maxsus `random`) yuboradi va handshake bir RTT uzayadi.
- GREASE noma'lum qiymatlarni e'tiborsiz qoldirishni tekshiradi; downgrade belgisi (`DOWNGRD` + 01 yoki 00) mijozni pastga tushirishdan himoya qiladi.
