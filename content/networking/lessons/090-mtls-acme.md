---
n: 90
slug: mtls-acme
title: "mTLS va sertifikat avtomatlashtirish (ACME)"
summary: "Servisdan servisga autentifikatsiya: mTLS'da server ham mijozdan sertifikat so'raydi (CertificateRequest, mijozning Certificate va CertificateVerify xabarlari), TLS 1.2 va TLS 1.3 da bu xabarlar nimasi bilan farq qiladi, handshake nega mijozga 'muvaffaqiyatli' ko'rinib keyin alert kelishi va autentifikatsiya bilan avtorizatsiya farqi. ACME (RFC 8555): hisob kaliti, order, authorization va challenge'lar (http-01, dns-01), key authorization, finalize va order holatlari mashinasi; sertifikat muddati tugashi sabab bo'ladigan uzilishlarni avtomatlashtirish. Real openssl va Node.js tls bilan lokal mTLS, ACME qiymatlari lokal hisoblanadi."
duration: 55
sources:
  - id: rfc8555
    note: "4 (protokol sharhi), 6.5 (nonce va replay himoyasi), 6.6 (rate limit), 7.1.3 va 7.1.6 (order obyekti va holatlar mashinasi), 7.4 (newOrder va finalize), 8.1 (key authorization), 8.3 va 8.4 (http-01 va dns-01)"
  - id: rfc8446
    note: "4.3.2 (CertificateRequest TLS 1.3 da), 4.4.2 va uning client authentication qoidalari: bo'sh Certificate'da certificate_required va unknown_ca alert'lari, 4.6.2 post-handshake authentication"
  - id: rfc5280
    note: "4.2.1.12 Extended Key Usage: id-kp-serverAuth va id-kp-clientAuth maqsadlari, key usage bilan birgalikda ishlov berilishi"
quiz:
  - q: "Passiv kuzatuvchi (tcpdump) mTLS handshake'da mijozning sertifikatini ko'ra oladimi?"
    options:
      - "Ha, ikkala versiyada ham: Certificate xabari kalit kelishuvidan oldin ochiq ketadi"
      - "Yo'q, ikkala versiyada ham: mijoz sertifikati doim session kaliti bilan shifrlanadi"
      - "TLS 1.2 da ko'radi (ochiq ketadi), TLS 1.3 da ko'rmaydi (shifrlangan)"
      - "TLS 1.3 da ko'radi, TLS 1.2 da yo'q: eski versiya uni master secret bilan yopadi"
    answer: 2
    explain: "Darsdagi ushlashda TLS 1.2 da server flight'ida turlar 2, 11, 12, 13, 14, mijoz flight'ida 11 (Certificate), 16, 15 ochiq ko'rindi. TLS 1.3 da ServerHello'dan keyin hamma handshake xabari handshake traffic kalitlari bilan shifrlanadi, shuning uchun tshark faqat ClientHello va ServerHello'ni ko'rsatdi."
  - q: "mTLS server sertifikatsiz mijoz ulanganda TLS 1.3 da openssl s_client avval 'Verification: OK' va ulanish o'rnatilganini ko'rsatdi, keyin alert 116 (certificate required) bilan uzildi. Nega?"
    options:
      - "Mijoz handshake'ni oldin tugatadi, server qarori esa keyin alert bo'lib keladi"
      - "Server avval sertifikatsiz mijozni qabul qiladi, keyin timeout bo'yicha rad etadi"
      - "Bu s_client xatosi: u serverdan kelgan alert'ni handshake tugaguncha o'qimaydi"
      - "Alert 116 server o'z sertifikatini KeyUpdate vaqtida almashtira olmaganini bildiradi"
    answer: 0
    explain: "TLS 1.3 da mijoz o'z Finished'ini yuborgach serverning yakuniy qarorini kutmaydi, server esa mijoz sertifikatini (yoki yo'qligini) shu paytda baholaydi, shuning uchun alert mijozga keyinroq, birinchi o'qishda keladi. Mijoz kodi 'ulandim' dan keyin ham ulanish uzilishiga tayyor bo'lishi kerak. 116 (certificate_required) - mijoz bo'sh Certificate yuborgani uchun server uzishi mumkin (RFC 8446, 4.4.2)."
  - q: "Node.js serverida requestCert: true va rejectUnauthorized: false qo'yildi. Mijoz boshqa CA'dan sertifikat taqdim etdi. Nima bo'ladi va nima qilish kerak?"
    options:
      - "Handshake rad etiladi, chunki requestCert: true noma'lum CA'ni o'zi to'sib qo'yadi"
      - "Ulanish qabul qilinadi: kod socket.authorized'ni o'zi tekshirishi shart"
      - "Ulanish qabul bo'ladi va Node sertifikatni ishonchli deb, authorized ni true qiladi"
      - "Node mijoz CA'sini vaqtincha trust store'ga qo'shib, keyingi so'rovlarda ishonadi"
    answer: 1
    explain: "rejectUnauthorized: false handshake'ni rad etmaydi, qaror ilovaga o'tadi. Darsdagi ishga tushirishda boshqa CA'dan kelgan mijozda authorized false va authorizationError to'ldirilgan, sertifikatsiz mijozda esa getPeerCertificate bo'sh obyekt qaytardi. Production'da odatda rejectUnauthorized: true qo'yiladi va handshake darajasida rad etiladi."
  - q: "ACME http-01: CA qaysi manzildan nima kutadi?"
    options:
      - "HTTPS 443 da `/.well-known/acme-challenge/<token>` ostida CA bergan vaqtinchalik sertifikatni"
      - "HTTP 80 da `/.well-known/acme-challenge/<token>` ostida faqat hisobning ochiq kalitini"
      - "HTTPS 443 da `/.well-known/acme-challenge/<token>` ostida token'ning SHA-256 hash'ini"
      - "HTTP 80 da `/.well-known/acme-challenge/<token>` ostida key authorization (token.thumbprint)ni"
    answer: 3
    explain: "RFC 8555, 8.3: challenge HTTP orqali bajariladi, HTTPS emas (default HTTPS virtual host kutilmagan tenant'ga tegishli bo'lishi mumkin). Javob tanasi ASCII key authorization: token + '.' + hisob kalitining JWK thumbprint'i (base64url). Darsda lokal python http.server shu faylni berdi va qiymat openssl bilan qayta hisoblanib mos keldi."
  - q: "Mijoz order'ga finalize (CSR) yubordi, lekin server xato berdi. Order holati hali 'pending'. Eng ehtimoliy sabab?"
    options:
      - "Authorization'lar hali valid emas: finalize uchun order avval 'ready' bo'lishi kerak"
      - "CSR'dagi kalit juda kichik: server order'ni CSR almashguncha 'pending' tutib turadi"
      - "Mijoz finalize'dan oldin o'sha identifier'lar uchun newOrder'ni qayta yubormagan"
      - "CA sertifikatni allaqachon chiqargan, order esa keyin 'valid'ga o'tib ulgurmagan"
    answer: 0
    explain: "RFC 8555, 7.1.6: pending -> ready faqat barcha authorization valid bo'lganda; ready -> processing finalize kelganda; processing -> valid sertifikat chiqqanda. pending -> processing o'tishi yo'q (darsdagi modelda 'NOMUMKIN'). Avval challenge'lar bajarilib tekshirilishi kerak."
  - q: "www.example.org uchun dns-01 challenge'ni bajarish uchun qaysi DNS yozuvi yaratiladi?"
    options:
      - "`www.example.org` uchun A yozuvi: CA validatsiya serverining IP manziliga"
      - "`_acme-challenge.example.org` uchun CNAME yozuvi: qiymati token'ning o'zi"
      - "`_acme-challenge.www.example.org` TXT: key authorization'ning SHA-256'si"
      - "`www.example.org` uchun TXT yozuvi: qiymati CA bergan token'ning o'zi"
    answer: 2
    explain: "RFC 8555, 8.4: validatsiya nomi identifier oldiga _acme-challenge label'ini qo'shib hosil bo'ladi; TXT qiymati key authorization'ning SHA-256'ining base64url ko'rinishi (http-01 dan farqli, key authorization'ning o'zi emas). Darsda bu qiymat qo'lda yozilgan SHA-256 bilan hisoblandi va openssl natijasi bilan mos keldi."
  - q: "Servis A'ning mijoz sertifikati ichki CA'dan imzolangan va zanjiri to'g'ri. Servis B uni qabul qildi. Boshqa jamoaning servis C ham shu CA'dan sertifikat oladi. B'da yana nima kerak?"
    options:
      - "Hech narsa: zanjiri to'g'ri har qanday mijozga barcha amallarga ruxsat beriladi"
      - "Faqat sertifikat muddatini tekshirish: u muddat ichida bo'lsa, ruxsat ham bor"
      - "Faqat TLS 1.3 ni majburlash: unda C servisi A nomidan ulanib ololmaydi"
      - "Avtorizatsiya: sertifikatdagi identifikatorni ruxsat ro'yxatiga solishtirish"
    answer: 3
    explain: "Zanjir va muddat mijozning kimligini tasdiqlaydi (autentifikatsiya). C ham xuddi shunday haqiqiy sertifikatga ega, shuning uchun B alohida qoida bilan qaysi identifikatorlar ruxsat etilganini tekshirishi kerak. Shuningdek sertifikatda mijoz maqsadi (extendedKeyUsage: clientAuth, RFC 5280) bo'lishi lozim."
task:
  title: "CertificateRequest'ni parse qilish (TLS 1.2)"
  prompt: |
    `parseCertRequest(rec)` funksiyasini yozing. `rec` - bitta TLS record, ichida TLS 1.2 `CertificateRequest` handshake xabari (RFC 5246, 7.4.4). Funksiya `{ types, sigAlgs, cas }` qaytaradi:

    - `types` - `certificate_types` (`u8` uzunlikli ro'yxat, har element bir bayt);
    - `sigAlgs` - `supported_signature_algorithms` (`u16` uzunlik, har element `u16`: hash va imzo belgilari birga, masalan `0x0403`);
    - `cas` - `certificate_authorities` dagi har `DistinguishedName` (`u16` uzunlik, DER) uchun uning `CN` qiymati (OID 2.5.4.3, baytlari `55 04 03`, undan keyin satr tegi, uzunlik va ASCII matn). `CN` bo'lmasa bo'sh satr.

    Handshake turi 13 bo'lmasa xato tashlang. Testlar haqiqiy dump'ni, ikkita CA'li (CN oldida boshqa RDN bilan) va bo'sh CA ro'yxatli xabarlarni tekshiradi.
  lang: ts
  starter: |
    // TLS 1.2 handshake'ida server yuborgan CertificateRequest (openssl s_server -Verify 1 -tls1_2), bitta TLS record
    const rec = net.hex(`
    160303004e0d00004a030102400028040305030603080708080809080a080b08
    0408050806040105010601030303010302040205020602001a00183016311430
    1206035504030c0b4c616220526f6f74204341
    `);

    type CertReq = { types: number[]; sigAlgs: number[]; cas: string[] };

    // RFC 5246, 7.4.4: certificate_types<1..2^8-1>, supported_signature_algorithms (u16 uzunlik, 2 baytli juftliklar),
    // certificate_authorities (u16 uzunlik; har biri u16 uzunlikli DER DistinguishedName).
    // cas ichiga har DistinguishedName'dagi CN (OID 2.5.4.3 = 55 04 03) qiymatini yozing.
    function parseCertRequest(rec: Uint8Array): CertReq {
      const r = new net.Reader(rec);
      r.skip(5); // record header
      // TODO: handshake header (tur 13, u24 uzunlik), keyin yuqoridagi uch maydon
      return { types: [], sigAlgs: [], cas: [] };
    }

    const cr = parseCertRequest(rec);
    console.log("types:", cr.types.join(","));
    console.log("birinchi sigAlg:", cr.sigAlgs[0] !== undefined ? "0x" + cr.sigAlgs[0].toString(16) : "-", "jami:", cr.sigAlgs.length);
    console.log("CA:", cr.cas.join(" | "));
  solution: |
    // TLS 1.2 handshake'ida server yuborgan CertificateRequest (openssl s_server -Verify 1 -tls1_2), bitta TLS record
    const rec = net.hex(`
    160303004e0d00004a030102400028040305030603080708080809080a080b08
    0408050806040105010601030303010302040205020602001a00183016311430
    1206035504030c0b4c616220526f6f74204341
    `);

    type CertReq = { types: number[]; sigAlgs: number[]; cas: string[] };

    // RFC 5246, 7.4.4: certificate_types<1..2^8-1>, supported_signature_algorithms (u16 uzunlik, 2 baytli juftliklar),
    // certificate_authorities (u16 uzunlik; har biri u16 uzunlikli DER DistinguishedName).
    // cas ichiga har DistinguishedName'dagi CN (OID 2.5.4.3 = 55 04 03) qiymatini yozing.
    function parseCertRequest(rec: Uint8Array): CertReq {
      const r = new net.Reader(rec);
      r.skip(5);
      const type = r.u8();
      r.u24();
      if (type !== 13) throw new Error("CertificateRequest emas");
      const types = Array.from(r.take(r.u8()));
      const sigAlgs: number[] = [];
      const sa = new net.Reader(r.take(r.u16()));
      while (!sa.eof) sigAlgs.push(sa.u16());
      const cas: string[] = [];
      const list = new net.Reader(r.take(r.u16()));
      while (!list.eof) {
        const dn = list.take(list.u16());
        let cn = "";
        for (let i = 0; i + 5 < dn.length; i++) {
          if (dn[i] === 0x55 && dn[i + 1] === 0x04 && dn[i + 2] === 0x03) {
            const len = dn[i + 4]; // tag (0x0c UTF8String) dn[i+3], keyin uzunlik
            cn = net.ascii(dn.subarray(i + 5, i + 5 + len));
            break;
          }
        }
        cas.push(cn);
      }
      return { types, sigAlgs, cas };
    }

    const cr = parseCertRequest(rec);
    console.log("types:", cr.types.join(","));
    console.log("birinchi sigAlg:", cr.sigAlgs[0] !== undefined ? "0x" + cr.sigAlgs[0].toString(16) : "-", "jami:", cr.sigAlgs.length);
    console.log("CA:", cr.cas.join(" | "));
  solutionNotes: |
    - Uchala ro'yxat ham o'z uzunlik prefiksiga ega, shuning uchun har birini `r.take(uzunlik)` bilan alohida `Reader`ga ajratamiz: `while (!reader.eof)` bilan o'qiganda tashqi offset adashmaydi. `certificate_types` uzunligi `u8`, qolgan ikkitasiniki `u16`.
    - `SignatureAndHashAlgorithm` TLS 1.2 da ikki bayt (hash, imzo). Ularni bitta `u16` sifatida saqlash qulay: `0x0403` = SHA-256 va ECDSA. Tartib saqlanadi, chunki u serverning afzalligini bildiradi.
    - `DistinguishedName` DER'da `SEQUENCE { SET { SEQUENCE { OID, qiymat } } ... }`. To'liq ASN.1 parser yozmasdan, `CN` OID baytlarini (`55 04 03`) qidirib, undan keyingi `tag` va `uzunlik` baytlaridan so'ng matnni olish mumkin. Test CN oldida boshqa RDN (`O`) qo'yib, qidiruv RDN tartibiga bog'liq emasligini tekshiradi. Qisqa (127 baytgacha) uzunlik uchun bitta bayt yetadi.
    - TLS 1.3 da bu xabar boshqacha: `certificate_request_context` va extension'lar (`signature_algorithms`, `certificate_authorities`), va u shifrlangan. Shuning uchun bu parser faqat TLS 1.2 ushlashlari uchun.
  checklist:
    - "Record (5 bayt) va handshake header'i (tur 13, `u24` uzunlik) to'g'ri o'tkaziladi"
    - "`certificate_types` `u8`, `sigAlgs` va `cas` `u16` uzunlik prefiksi bilan o'qiladi"
    - "Har DistinguishedName'dan CN OID bo'yicha topiladi, RDN tartibiga bog'liq emas"
    - "Bo'sh `certificate_authorities` va xato tur holatlari to'g'ri ishlanadi"
---

## Muammo

Mikroservislar orasida `billing` servisi faqat `api-gateway` dan so'rov qabul qilishi kerak. Birinchi yechim: bitta umumiy API key, header'da. Ikkinchi oy key log'larga tushib ketadi, uchinchi oyda uni almashtirish 14 servisni bir vaqtda qayta deploy qilishni talab qiladi. Boshqa yechim: har servisning o'z kaliti va sertifikati bo'ladi, ulanish TLS ichida ikki tomonlama tasdiqlanadi. Bu **mTLS** (mutual TLS).

Ammo sertifikatning muddati bor. Bir kuni ertalab hamma servislar orasidagi ulanishlar bir vaqtda `certificate has expired` bilan uzilsa, sabab odatda "kimdir yangilashni unutdi". Odam esdan chiqarishi mumkin bo'lgan har narsa avtomatlashtirilishi kerak, buning standarti ACME. Bu dars ikki savolga javob beradi: mTLS handshake'da aynan nima almashinadi va qayerda uziladi, ACME esa sertifikatni qanday qilib odamsiz oladi va yangilaydi. Handshake'ning o'zi 86-darsda, sertifikat zanjiri va validatsiya 87-darsda.

## Asosiy g'oya

### mTLS: ikkala tomon ham isbotlaydi

Oddiy TLS'da faqat server sertifikat ko'rsatadi (87-dars), mijoz esa serverni tekshiradi. mTLS'da server qo'shimcha ravishda mijozdan sertifikat **so'raydi**:

1. Server `CertificateRequest` yuboradi: qanday imzo algoritmlari va (ixtiyoriy) qaysi CA'lar qabul qilinishini aytadi.
2. Mijoz `Certificate` (o'z zanjiri) va `CertificateVerify` (o'z shaxsiy kaliti bilan handshake'ning imzosi) yuboradi. `CertificateVerify` mijozning sertifikat egasi ekanini isbotlaydi: faqat sertifikatning o'zini ko'rsatish yetmaydi, chunki sertifikat ochiq ma'lumot.
3. Server zanjirni o'z ishonchli CA to'plami bo'yicha tekshiradi.

Muhim: mijozlar uchun ishonchli CA to'plami odatda **alohida**. Brauzerlar ishlatadigan ommaviy CA'lar servislaringiz uchun mijoz sertifikati bera olmasligi kerak, shuning uchun ichki servislarda mTLS uchun alohida ichki CA ishlatiladi va serverga faqat shu CA ishonch ro'yxati sifatida beriladi.

### Autentifikatsiya va avtorizatsiya

Zanjir to'g'ri va muddat yaroqli bo'lsa, server mijozning **kimligini** biladi. Lekin kimga nima mumkinligini bilmaydi. Ichki CA'dan sertifikat olgan har servis zanjirni o'tkazadi. Shuning uchun server sertifikatdagi identifikatorni (odatda `subjectAltName` ichidagi nom) ruxsat etilganlar ro'yxati bilan solishtirishi kerak. Sertifikat maqsadi ham muhim: RFC 5280 dagi `extendedKeyUsage` ichida `clientAuth` (mijoz autentifikatsiyasi) va `serverAuth` ajratilgan, mijoz sertifikatida `clientAuth` bo'lishi kerak.

### ACME: sertifikatni odamsiz olish

ACME (RFC 8555) sertifikat beruvchi (CA) va mijoz (siz, aniqrog'i serveringizdagi dastur) o'rtasidagi protokol: JSON xabarlar, HTTPS ustida, har POST JWS bilan imzolangan. To'rt qadam:

1. **Hisob** (account): mijoz kalit juftligi yaratadi va CA'da hisob ochadi. Hisob kaliti keyingi barcha so'rovlarni imzolaydi.
2. **Order**: mijoz qaysi nomlar (identifier) uchun sertifikat xohlashini aytadi. CA javobda bajarilishi kerak bo'lgan **authorization**'larni qaytaradi.
3. **Challenge**: har nom uchun mijoz nomga egalik qilishini isbotlaydi (`http-01`, `dns-01`).
4. **Finalize**: barcha nomlar tasdiqlangach mijoz CSR (sertifikat so'rovi) yuboradi, CA sertifikatni chiqaradi, mijoz uni yuklab oladi.

Yangilash alohida mexanizm emas: u shunchaki yangi order. Shuning uchun ACME klientlari (certbot, lego, cert-manager kabi) muddat tugashiga yetarlicha vaqt qolganda avtomatik yangi order ochadi.

## Chuqurroq: handshake xabarlari va ACME ichki tafsilotlari

### CertificateRequest va TLS versiyalari

TLS 1.2 da `CertificateRequest` ochiq ketadi va uch maydondan iborat (RFC 5246, 7.4.4): `certificate_types`, `supported_signature_algorithms` va `certificate_authorities` (qabul qilinadigan CA'larning DER'dagi `DistinguishedName`lari; bo'sh bo'lsa mijoz istalgan mos sertifikat yubora oladi). Mijoz javobi ham ochiq: `Certificate`, `ClientKeyExchange`, `CertificateVerify`.

TLS 1.3 da `CertificateRequest` (RFC 8446, 4.3.2) boshqacha: `certificate_request_context` va extension'lar (`signature_algorithms` majburiy, qabul qilinadigan CA'lar `certificate_authorities` extension'ida). Eng muhimi, u ServerHello'dan keyin kelgani uchun **shifrlangan**: passiv kuzatuvchi mijoz sertifikatini ham, so'ralganini ham ko'rmaydi. TLS 1.3 da PSK bilan autentifikatsiya qilinayotgan server asosiy handshake'da `CertificateRequest` yubormaydi; u faqat post-handshake autentifikatsiyada (mijoz `post_handshake_auth` yuborgan bo'lsa) yuborilishi mumkin.

Mijoz sertifikatsiz kelsa, TLS 1.3 da server o'z ixtiyori bilan davom ettirishi yoki `certificate_required` (116) alert bilan uzishi mumkin. Zanjir ishonchsiz bo'lsa (CA tanilmagan) ham ixtiyoriy: davom ettirish (mijozni autentifikatsiyasiz deb hisoblab) yoki handshake'ni uzish; CA topilmaganini bildiradigan alert `unknown_ca` (48) (RFC 8446, 6.2). Bu ixtiyoriylik muhim: "mTLS yoqilgan" server aslida mijozni talab qilmasligi mumkin, buni ilovada (`authorized`) tekshirish kerak.

Handshake tartibining ahamiyatli oqibati bor. TLS 1.3 da mijoz o'z `Finished` xabarini yuborgach serverning yakuniy qarorini kutmaydi va ilova ma'lumotini yuborishga tayyor bo'ladi, shuning uchun mijoz tomondan ulanish "o'rnatilgan" ko'rinadi, mijoz sertifikati bo'yicha rad esa keyinroq alert bilan keladi. Mijoz kutubxonasida bu "ulandim, lekin birinchi yozish yoki o'qish uzildi" ko'rinishida chiqadi. Bu xatolarni sertifikat muammosi deb tanib olish uchun alert kodiga qarang.

### ACME: JWS, nonce va rate limit

Har ACME POST JWS bilan imzolanadi va himoyalangan header'da `url` va `nonce` bor; birinchi so'rovda (hisob ochishda) `jwk`, keyingilarda hisob URL'i (`kid`) ishlatiladi. Server har POST javobiga `Replay-Nonce` header'ini qo'yadi va nonce faqat bir marta ishlatilishi mumkin: yaroqsiz nonce bo'lsa `badNonce` xatosi va yangi nonce bilan qayta urinish. Bu ACME'ning o'z anti-replay'i (89-darsdagi 0-RTT replay'ga o'xshash g'oya, boshqa qatlamda). Rate limit oshganda server `urn:ietf:params:acme:error:rateLimited` xatosini va `Retry-After` header'ini qaytaradi (RFC 8555, 6.6). Shuning uchun avtomatik yangilash oddiy "har daqiqa qayta urin" bo'lmasligi, `Retry-After`ga amal qilishi kerak.

### Order, authorization va challenge holatlari

Order obyektida `status`, `identifiers`, `authorizations`, `finalize` URL va (tayyor bo'lgach) `certificate` URL bor. Holatlar (RFC 8555, 7.1.6):

```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> ready: barcha authorization valid
    pending --> invalid: xato yoki authorization muvaffaqiyatsiz
    ready --> processing: finalize (CSR) keldi
    ready --> invalid
    processing --> valid: sertifikat chiqarildi
    processing --> invalid
```

Challenge obyekti `pending`da yaratiladi, mijoz javob berganda (`{}` bilan "tayyorman" deydi) `processing`ga, tekshiruv muvaffaqiyatli bo'lsa `valid`ga, aks holda `invalid`ga o'tadi. Authorization'dagi challenge'lardan bittasi valid bo'lsa, authorization ham valid.

### Key authorization va ikki challenge turi

Hamma challenge **key authorization** dan foydalanadi: `token || "." || base64url(Thumbprint(hisob kaliti))`. `Thumbprint` - hisob kalitining JWK ko'rinishi uchun RFC 7638 dagi SHA-256 (faqat majburiy a'zolar, alfavit tartibida, bo'shliqsiz). Token CA'dan keladi (kamida 128 bit entropiya), thumbprint esa hisob egasi ekanligingizni bildiradi: hujumchi token'ni bilsa ham to'g'ri key authorization'ni hosil qila olmaydi.

- **http-01** (8.3): token'ning o'zi bilan `/.well-known/acme-challenge/<token>` yo'lida, **HTTP** (HTTPS emas) orqali key authorization ASCII matn sifatida beriladi. CA nomning A/AAAA yozuvlaridan kamida bittasiga ulanadi. Nom CA'ning tekshiruv serveridan HTTP orqali yetib borishi kerak.
- **dns-01** (8.4): `_acme-challenge.<nom>` ostida TXT yozuv, qiymati key authorization'ning SHA-256'i (base64url). Server ochiq bo'lishi shart emas, lekin DNS yozuvini avtomatik yangilash imkoni (API) kerak. `*.example.com` kabi wildcard identifier'lar RFC 8555 da ruxsat etilgan (7.1.3); qaysi challenge qabul qilinishi CA siyosatiga bog'liq.

Order yakunida mijoz finalize URL'iga CSR'ni (DER, base64url) POST qiladi, order `processing`dan `valid`ga o'tgach `certificate` URL'idan zanjirni yuklab oladi (PEM zanjiri media turi `application/pem-certificate-chain`).

## Misol: mTLS va ACME laboratoriyada

### mTLS openssl bilan

Lokal CA'dan `billing-svc` (to'g'ri), boshqa "rogue" CA'dan `intruder` mijoz sertifikatlari yaratildi, `extendedKeyUsage=clientAuth` bilan. Server mijoz sertifikatini talab qiladi:

```bash
openssl s_server -accept 19001 -cert api.example.com.pem -key api.example.com.key \
  -CAfile ca.pem -Verify 1 -verify_return_error -www -quiet

# 1) sertifikatsiz
openssl s_client -connect 127.0.0.1:19001 -servername api.example.com -CAfile ca.pem
# 2) to'g'ri mijoz sertifikati
openssl s_client ... -cert billing-svc.pem -key billing-svc.key
# 3) boshqa CA'dan
openssl s_client ... -cert intruder.pem -key intruder.key
```

```text
# 1) sertifikatsiz (faqat tegishli qatorlar)
Verification: OK
...:error:0A00045C:SSL routines:ssl3_read_bytes:tlsv13 alert certificate required:...:SSL alert number 116
# 2) billing-svc
    Protocol  : TLSv1.3
# 3) intruder (client)
...:error:0A000418:SSL routines:ssl3_read_bytes:tlsv1 alert unknown ca:...:SSL alert number 48
# 3) intruder (server log)
depth=0 CN = intruder
verify error:num=20:unable to get local issuer certificate
```

Birinchi holatda mijoz `Verification: OK` (server sertifikati yaxshi) ko'rdi va handshake tugagandek bo'ldi, keyin alert 116 keldi: yuqorida aytilgan TLS 1.3 tartibining natijasi. Uchinchi holatda mijoz faqat "unknown ca" (48) alert'ini ko'radi, sabab (zanjir tuzilmadi) serverning logida: `unable to get local issuer certificate`. Mijoz tomonda sabab ko'rinmaydi, shuning uchun debugging server logidan boshlanadi.

### mTLS Node.js bilan

Xuddi shu sertifikatlar bilan Node.js `tls` serveri (`requestCert: true`, `rejectUnauthorized: false`, qaror ilovada):

```ts
import tls from "node:tls";
import fs from "node:fs";

tls
  .createServer(
    {
      key: fs.readFileSync("api.example.com.key"),
      cert: fs.readFileSync("api.example.com.pem"),
      ca: fs.readFileSync("ca.pem"), // mijozlar uchun ishonchli CA
      requestCert: true,
      rejectUnauthorized: false, // handshake'ni rad etmaydi, qaror pastda
    },
    (s) => {
      const c = s.getPeerCertificate();
      console.log(JSON.stringify({ authorized: s.authorized, error: s.authorizationError ?? null, cn: c?.subject?.CN ?? null }));
      s.end("ok\n");
    },
  )
  .listen(19003, "127.0.0.1");
```

Uch mijoz (sertifikatsiz, `billing-svc`, `intruder`) ulangan (`openssl s_client`) bo'lganda server shu uch qatorni chop etdi:

```text
{"authorized":false,"error":"UNABLE_TO_GET_ISSUER_CERT","cn":null}
{"authorized":true,"error":null,"cn":"billing-svc"}
{"authorized":false,"error":"UNABLE_TO_VERIFY_LEAF_SIGNATURE","cn":"intruder"}
```

Faqat ikkinchi mijoz `authorized: true`. Sertifikatsiz mijozda `cn` bo'sh (`getPeerCertificate()` bo'sh obyekt qaytaradi), shuning uchun `authorized` va `cn` birgalikda tekshiriladi. Shu server `rejectUnauthorized: true` bilan ishga tushirilsa, sertifikatsiz mijoz handshake darajasida rad etiladi: `s_client` alert 116 oldi, Node `tlsClientError` hodisasida `ERR_SSL_PEER_DID_NOT_RETURN_A_CERTIFICATE` ko'rsatdi.

### TLS 1.2 da CertificateRequest ochiq

Xuddi shu mTLS ulanishi `-tls1_2` bilan ushlandi (`tcpdump -i lo -w m12.pcap "tcp port 19001"`). Handshake turlari:

```bash
tshark -r m12.pcap -Y "tls.handshake" -T fields -e frame.number -e tcp.srcport -e tls.handshake.type
tshark -r m13.pcap -Y "tls.handshake" -T fields -e frame.number -e tcp.srcport -e tls.handshake.type   # TLS 1.3 ushlashi
```

```text
# TLS 1.2: kadr, port, handshake turlari
4	45106	1
6	19001	2,11,12,13,14
8	45106	11,16,15
9	19001	4
# TLS 1.3
4	42298	1
6	19001	2
```

TLS 1.2 da server flight'i (6-kadr) `ServerHello` (2), `Certificate` (11), `ServerKeyExchange` (12), `CertificateRequest` (13), `ServerHelloDone` (14) ni ochiq tashiydi; mijoz (8-kadr) `Certificate` (11), `ClientKeyExchange` (16) va `CertificateVerify` (15) ni yuboradi: kuzatuvchi mijoz sertifikatini o'qiy oladi. TLS 1.3 ushlashida faqat `ClientHello` (1) va `ServerHello` (2) ko'rinadi, qolgani shifrlangan.

Quyidagi mashqda aynan shu 6-kadrdagi `CertificateRequest` record'ini o'zingiz parse qilasiz. Avval ACME qismi.

### ACME: key authorization va dns-01 qiymati

Lokal hisob kaliti `openssl ecparam -name prime256v1 -genkey` bilan yaratildi, uning JWK thumbprint'i va key authorization `python3` (hashlib) bilan hisoblandi, keyin `python3 -m http.server` shu faylni `/.well-known/acme-challenge/` ostida berdi:

```bash
curl -si http://127.0.0.1:19002/.well-known/acme-challenge/evaGxfADs6pSRb2LAv9IZf17Dt3juxGJ-PCt92wr-oA
echo -n "$KEY_AUTH" | openssl dgst -sha256 -binary | openssl base64 -A | tr '+/' '-_' | tr -d '='
```

```text
HTTP/1.0 200 OK
Content-type: application/octet-stream
Content-Length: 87

evaGxfADs6pSRb2LAv9IZf17Dt3juxGJ-PCt92wr-oA.HmHzwyS-_S1wLPxF6q7a9qMJ7PbctPFG8LOtbv34B4E
G0VOkmYlaoPlxWzZ2fwVKTU1RauX5YCCMBm3TIUlV3A
```

HTTP javobi 87 bayt: token (43 belgi), nuqta va thumbprint (43 belgi). Oxirgi qator esa openssl bilan hisoblangan dns-01 TXT qiymati. Endi xuddi shu qiymatlarni laboratoriyada qo'lda yozilgan SHA-256 bilan chiqaramiz (brauzerda Node `crypto` yo'q). Natija yuqoridagi real qiymatlarga mos kelishi kerak:

```net run
// ACME key authorization (RFC 8555, 8.1) va dns-01 qiymati. SHA-256 qo'lda yozilgan (brauzerda Node crypto yo'q).
function sha256(data: Uint8Array): Uint8Array {
  const H: number[] = [], K: number[] = [];
  const frac = (x: number) => ((x - Math.floor(x)) * 4294967296) | 0;
  for (let c = 2; K.length < 64; c++) {
    let prime = true;
    for (let d = 2; d * d <= c; d++) if (c % d === 0) prime = false;
    if (!prime) continue;
    if (H.length < 8) H.push(frac(Math.pow(c, 1 / 2)));
    K.push(frac(Math.pow(c, 1 / 3)));
  }
  const bytes = Array.from(data);
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i--) bytes.push(i >= 4 ? 0 : (bitLen >>> (i * 8)) & 0xff);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < bytes.length; off += 64) {
    const w: number[] = [];
    for (let i = 0; i < 16; i++) w[i] = (bytes[off + 4 * i] << 24) | (bytes[off + 4 * i + 1] << 16) | (bytes[off + 4 * i + 2] << 8) | bytes[off + 4 * i + 3];
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  const out = new net.Writer();
  for (const x of H) out.u32(x >>> 0);
  return out.toBytes();
}
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
function b64url(b: Uint8Array): string {
  let s = "";
  for (let i = 0; i < b.length; i += 3) {
    const n = (b[i] << 16) | ((b[i + 1] ?? 0) << 8) | (b[i + 2] ?? 0);
    s += ALPHA[(n >> 18) & 63] + ALPHA[(n >> 12) & 63] + (i + 1 < b.length ? ALPHA[(n >> 6) & 63] : "") + (i + 2 < b.length ? ALPHA[n & 63] : "");
  }
  return s;
}
console.log("sha256('abc') =", net.toHex(sha256(net.fromAscii("abc")), ""));

// Hisob (account) kalitining JWK'i: RFC 7638 bo'yicha faqat majburiy a'zolar (crv, kty, x, y), alfavit tartibida, bo'sh joysiz
const jwk = '{"crv":"P-256","kty":"EC","x":"MnZ3RHfJ2gvZ3nJbeDfOXxtMzozb3eXVap4ddaXPCLI","y":"VGtBJ0ZOEB2zFiEWlM9hOcwBt-2YE2IjXPEFAGj5mWY"}';
const token = "evaGxfADs6pSRb2LAv9IZf17Dt3juxGJ-PCt92wr-oA"; // CA bergan challenge token
const thumbprint = b64url(sha256(net.fromAscii(jwk)));
const keyAuth = token + "." + thumbprint;
console.log("thumbprint:", thumbprint);
console.log("http-01:  GET /.well-known/acme-challenge/" + token);
console.log("          javob tanasi:", keyAuth);
console.log("dns-01:   _acme-challenge.shop.example.com. TXT", b64url(sha256(net.fromAscii(keyAuth))));
```

```text
sha256('abc') = ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad
thumbprint: HmHzwyS-_S1wLPxF6q7a9qMJ7PbctPFG8LOtbv34B4E
http-01:  GET /.well-known/acme-challenge/evaGxfADs6pSRb2LAv9IZf17Dt3juxGJ-PCt92wr-oA
          javob tanasi: evaGxfADs6pSRb2LAv9IZf17Dt3juxGJ-PCt92wr-oA.HmHzwyS-_S1wLPxF6q7a9qMJ7PbctPFG8LOtbv34B4E
dns-01:   _acme-challenge.shop.example.com. TXT G0VOkmYlaoPlxWzZ2fwVKTU1RauX5YCCMBm3TIUlV3A
```

`sha256('abc')` ma'lum test vektori bilan mos (`ba7816bf...`). Thumbprint va dns-01 qiymati yuqoridagi `python3` va `openssl` natijalari bilan bir xil: ya'ni key authorization'ni mijoz ham, CA ham mustaqil hisoblay oladi, hisob kaliti esa hech qachon uzatilmaydi.

### Order holatlari

```net run
// ACME order holatlari (RFC 8555, 7.1.6): qaysi o'tishlar mumkin
const next: Record<string, string[]> = {
  pending: ["ready", "invalid"],      // barcha authorization'lar valid bo'lsa ready
  ready: ["processing", "invalid"],   // finalize (CSR) kelganda processing
  processing: ["valid", "invalid"],   // sertifikat chiqarilsa valid
  valid: [],
  invalid: [],
};
function walk(name: string, log: string[]) {
  let state = log[0];
  for (const s of log.slice(1)) {
    if (!next[state]?.includes(s)) return name + ": NOMUMKIN " + state + " -> " + s;
    state = s;
  }
  return name + ": " + log.join(" -> ");
}
console.log(walk("muvaffaqiyatli      ", ["pending", "ready", "processing", "valid"]));
console.log(walk("challenge o'tmadi   ", ["pending", "invalid"]));
console.log(walk("finalize'dan oldin  ", ["pending", "processing", "valid"]));
console.log(walk("valid'dan keyin     ", ["valid", "pending"]));
```

```text
muvaffaqiyatli      : pending -> ready -> processing -> valid
challenge o'tmadi   : pending -> invalid
finalize'dan oldin  : NOMUMKIN pending -> processing
valid'dan keyin     : NOMUMKIN valid -> pending
```

Mijoz kutubxonasi (yoki o'zingizning avtomatlashtirish skriptingiz) `finalize`ni faqat order `ready` bo'lgandan keyin yuborishi kerak; `pending` holatida yuborilgan finalize server tomonidan rad etiladi. Boshqa mumkin bo'lmagan o'tish: `valid` dan orqaga yo'q, yangi sertifikat uchun yangi order.

### Mashq: CertificateRequest

```net run
// TLS 1.2 handshake'ida server yuborgan CertificateRequest (openssl s_server -Verify 1 -tls1_2), bitta TLS record
const rec = net.hex(`
160303004e0d00004a030102400028040305030603080708080809080a080b08
0408050806040105010601030303010302040205020602001a00183016311430
1206035504030c0b4c616220526f6f74204341
`);

type CertReq = { types: number[]; sigAlgs: number[]; cas: string[] };

// RFC 5246, 7.4.4: certificate_types<1..2^8-1>, supported_signature_algorithms (u16 uzunlik, 2 baytli juftliklar),
// certificate_authorities (u16 uzunlik; har biri u16 uzunlikli DER DistinguishedName).
// cas ichiga har DistinguishedName'dagi CN (OID 2.5.4.3 = 55 04 03) qiymatini yozing.
function parseCertRequest(rec: Uint8Array): CertReq {
  const r = new net.Reader(rec);
  r.skip(5); // record header
  // TODO: handshake header (tur 13, u24 uzunlik), keyin yuqoridagi uch maydon
  return { types: [], sigAlgs: [], cas: [] };
}

const cr = parseCertRequest(rec);
console.log("types:", cr.types.join(","));
console.log("birinchi sigAlg:", cr.sigAlgs[0] !== undefined ? "0x" + cr.sigAlgs[0].toString(16) : "-", "jami:", cr.sigAlgs.length);
console.log("CA:", cr.cas.join(" | "));
```

```net test
const tlv = (tag: number, body: ArrayLike<number>) => new net.Writer().u8(tag).u8(body.length).bytes(body).toBytes();
const rdn = (oid: number, value: string) => tlv(0x31, tlv(0x30, net.concat(tlv(0x06, [0x55, 0x04, oid]), tlv(0x0c, net.fromAscii(value)))));
const dn = (parts: [number, string][]) => tlv(0x30, net.concat(...parts.map(([o, v]) => rdn(o, v))));
function build(types: number[], sigAlgs: number[], dns: Uint8Array[]) {
  const cas = new net.Writer();
  for (const d of dns) cas.u16(d.length).bytes(d);
  const body = new net.Writer().u8(types.length).bytes(types).u16(sigAlgs.length * 2);
  for (const s of sigAlgs) body.u16(s);
  body.u16(cas.length).bytes(cas.toBytes());
  const b = body.toBytes();
  const hs = new net.Writer().u8(13).u24(b.length).bytes(b).toBytes();
  return new net.Writer().u8(22).u16(0x0303).u16(hs.length).bytes(hs).toBytes();
}
check("haqiqiy dump: sertifikat turlari 1, 2, 64", () => parseCertRequest(rec).types.join(",") === "1,2,64");
check("haqiqiy dump: 20 ta imzo algoritmi, birinchisi 0x0403", () => {
  const c = parseCertRequest(rec);
  return c.sigAlgs.length === 20 && c.sigAlgs[0] === 0x0403;
});
check("haqiqiy dump: CA nomi 'Lab Root CA'", () => parseCertRequest(rec).cas.join("|") === "Lab Root CA");
check("ikki CA, CN oldidan boshqa RDN bo'lsa ham CN topiladi", () => {
  const msg = build([1], [0x0804, 0x0403], [dn([[0x0a, "Example"], [0x03, "Billing Internal CA"]]), dn([[0x03, "Payments CA"]])]);
  const c = parseCertRequest(msg);
  return c.types.join(",") === "1" && c.sigAlgs.length === 2 && c.cas.join("|") === "Billing Internal CA|Payments CA";
});
check("certificate_authorities bo'sh bo'lsa cas bo'sh massiv", () => parseCertRequest(build([64], [0x0807], [])).cas.length === 0);
check("imzo algoritmlari tartibi saqlanadi", () => parseCertRequest(build([1], [0x0807, 0x0403, 0x0804], [])).sigAlgs.join(",") === "2055,1027,2052");
```

## Qachon qo'llamaslik kerak

- **mTLS'ni "xavfsizlik" o'rniga ishlatmang.** Kimlik tasdiqlanadi, ruxsat emas. Har servisga ruxsat etilgan identifikatorlar ro'yxati kerak (servis meshlarda bu siyosat qatlami).
- **`rejectUnauthorized: false` bilan ishlab chiqarishga chiqmang**, agar har so'rovda `authorized` tekshirilmasa. Eng keng tarqalgan xato: `requestCert: true` yozib "mTLS yoqildi" deb o'ylash.
- **Ommaviy CA'ni mijoz CA'si qilmang.** Server mijoz zanjirini umumiy brauzer CA to'plami bo'yicha tekshirsa, har kim shu CA'dan sertifikat olib kirishi mumkin. Mijozlar uchun alohida ichki CA ishlating.
- **Uzoq muddatli mijoz sertifikatlarini qo'lda boshqarmang.** Muddat tugashi, kalit sizib chiqishi (revocation) va 14 ta servisni yangilash ko'p ishni talab qiladi: qisqa muddatli sertifikat va avtomatik yangilash arzonroq.
- **http-01 ichki servislarga mos kelmaydi.** CA ichki nomga ochiq Internet orqali yeta olmaydi. Ichki nomlar uchun dns-01 yoki ichki ACME serveri kerak.
- **ACME'ni yangilash skripti sifatida "cron + curl" qilmang.** Nonce, JWS imzosi va rate limit'lar bor: tayyor klientdan foydalaning.
- **Sertifikat yangilangach jarayonni qayta yuklamaslik.** Ko'p server sertifikatni faqat startda o'qiydi: fayl yangilangan, lekin xotiradagi eski sertifikat tugaydi.

## Production'da

- **Muddatni nazorat qiling:** `openssl s_client -connect host:443 -servername host 2>/dev/null | openssl x509 -noout -enddate`, skriptlarda `openssl x509 -noout -checkend 86400` (chiqish kodi 1 bo'lsa muddat shu soniyalar ichida tugaydi: darsdagi sinovda eski sertifikatda `Certificate will expire`, rc=1). Ogohlantirishni muddat tugashidan ancha oldin (hafta) qo'ying.
- **Yangilash natijasini kuzating.** ACME klientining oxirgi muvaffaqiyatli yangilash vaqti metrikasi; xatolar (`rateLimited`, challenge `invalid`) uchun alert. Muvaffaqiyatsizlik aniq sababi order/authorization obyektining `error` maydonida.
- **Yangilangan sertifikat ishlatilayotganini tekshiring.** Fayl yangilangani yetmaydi: jarayon uni qayta o'qiganini (reload, SIGHUP yoki Node.js'da jarayonni qayta ishga tushirish) tashqaridan `s_client` bilan tasdiqlang.
- **mTLS xatolarini paketdan va logdan ajrating.** `alert 116` (sertifikat yuborilmadi), `48` (CA tanilmagan), `42` (`bad_certificate`) va sertifikat muddati. TLS 1.3 da sabab ko'pincha faqat server logida; shuning uchun server tomonida handshake xatolari logi yoqilgan bo'lsin.
- **Mijoz sertifikati identifikatorini loglang.** Har so'rovda `cn` yoki SAN: kim murojaat qilgani izlanadigan bo'ladi.
- **CA to'plamini boshqaring.** Ichki CA yangilanganda server va mijozlardagi `ca` fayllarini bir vaqtda yangilash rejasi (eski va yangi CA birga turadigan o'tish davri).

## Xulosa

- mTLS'da server `CertificateRequest` yuboradi, mijoz `Certificate` va `CertificateVerify` bilan javob beradi. TLS 1.2 da bu xabarlar ochiq, TLS 1.3 da shifrlangan.
- TLS 1.3 da mijoz serverning yakuniy qarorini kutmaydi, shuning uchun mijoz sertifikati bo'yicha rad (116, 48) ulanish "ochilgandan" keyin keladi; sababi mijozda emas, server logida.
- mTLS autentifikatsiya beradi, avtorizatsiya emas: zanjirdan tashqari identifikator ruxsat ro'yxati bilan solishtiriladi. Node.js'da `rejectUnauthorized: false` bilan `socket.authorized` o'zingiz tekshirasiz.
- ACME (RFC 8555): hisob, order, challenge, finalize. Order holatlari `pending` dan `ready`, `processing`, `valid` ga o'tadi; `finalize` faqat `ready` da.
- Key authorization `token.thumbprint`: http-01 da u HTTP orqali `/.well-known/acme-challenge/<token>` da beriladi, dns-01 da uning SHA-256'i `_acme-challenge` TXT yozuviga qo'yiladi.
- Yangilash yangi order'dan boshqa narsa emas. Avtomatlashtiring, natijani va sertifikat muddatini nazorat qiling, jarayon yangilangan sertifikatni haqiqatan yuklaganini tekshiring.
