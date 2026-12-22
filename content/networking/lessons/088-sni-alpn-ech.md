---
n: 88
slug: sni-alpn-ech
title: "SNI, ALPN va ECH"
summary: "Bitta IP:443 da o'nlab domen va bir nechta protokol qanday ajratiladi: ClientHello ichidagi server_name (SNI) va application_layer_protocol_negotiation (ALPN) extension'lari bayt-bayt, serverning sertifikat tanlashi, unrecognized_name va no_application_protocol alert'lari. Hamma narsa ochiq ketishi (SNI passiv kuzatuvchiga ko'rinishi) va Encrypted Client Hello (ECH) bu muammoni qanday hal qilishi, uning standart holati (RFC 9849). Haqiqiy ClientHello ushlanib parse qilinadi, openssl s_server/s_client bilan SNI va ALPN xatti-harakati ko'rsatiladi."
duration: 50
sources:
  - id: rfc6066
    note: "3-bo'lim (Server Name Indication): ServerNameList tuzilishi, host_name qoidalari (ASCII, oxirgi nuqtasiz, IP literal yo'q), nom tanilmaganda unrecognized_name(112) alert'i, resumption paytida nom mosligi"
  - id: rfc7301
    note: "3.1 va 3.2 bo'limlar: ALPN extension'ining ProtocolNameList formati, server tanlovi, mos protokol yo'q bo'lsa fatal no_application_protocol(120) alert'i, qo'shimcha round-trip kerak emasligi"
  - id: rfc9849
    note: "4 (ECHConfig, public_name), 5 (ECHClientHello outer/inner, encrypted_client_hello 0xfe0d, ech_outer_extensions 0xfd00, retry_configs), 7.2 (accept_confirmation ServerHello.random'da); 3.2: DNS orqali tarqatish RFC 9460 va RFC 9848 ga topshirilgan"
quiz:
  - q: "Bitta IP:443 da api.example.com va static.example.com ishlaydi. Server qaysi sertifikatni yuborishni TLS qaysi bosqichida va nimaga qarab hal qiladi?"
    options:
      - "HTTP so'rovdagi Host header'iga qarab: sertifikat birinchi javob bilan yuboriladi"
      - "ClientHello'dagi server_name (SNI) ga qarab, sertifikat yuborilishidan oldinroq"
      - "Mijozning IP manziliga qarab: har manzilga oldindan bitta sertifikat tayinlanadi"
      - "Handshake tugagach, mijoz shifrlangan alohida so'rovda aytgan domen nomiga qarab"
    answer: 1
    explain: "Sertifikat HTTP'dan oldin, handshake paytida yuboriladi, shuning uchun Host header hali yo'q. Nom ClientHello'dagi SNI'da keladi va server shu bo'yicha sertifikat tanlaydi. IP manzil ikkala domen uchun bir xil, qo'shimcha so'rov esa handshake'ni uzaytirgan bo'lardi."
  - q: "openssl s_client -connect 127.0.0.1:18801 -servername other.example.org chiqishida 'Verification: OK' va sertifikat CN = api.example.com ko'rindi. Bu nimani anglatadi?"
    options:
      - "Server default sertifikatni bergan, s_client esa ism mosligini tekshirmagan"
      - "Server other.example.org uchun alohida, CN'i api.example.com sertifikat topgan"
      - "Ulanish aslida uzilgan: noto'g'ri SNI'da TLS doim uziladi, chiqish esa eski kesh"
      - "s_client -servername ni e'tiborsiz qoldirib, 127.0.0.1 ni sertifikatda tekshirgan"
    answer: 0
    explain: "Nom tanilmasa server ulanishni davom ettirib default sertifikatni berishi mumkin (RFC 6066 buni ruxsat etadi). openssl s_client sertifikat zanjirini tekshiradi, lekin hostname mosligini faqat -verify_hostname bilan tekshiradi; brauzer va HTTP klientlar esa har doim tekshiradi."
  - q: "Mijoz ALPN'da faqat h2 yubordi, server esa faqat http/1.1 biladi. Nima bo'ladi?"
    options:
      - "Server http/1.1 tanlaydi va ulanish davom etadi, chunki ALPN faqat maslahat"
      - "Server ALPN'ni e'tiborsiz qoldiradi va mijoz h2 deb taxmin qilib davom etadi"
      - "Server fatal no_application_protocol (120) alert yuboradi va handshake tugaydi"
      - "Mijoz avtomatik ravishda ikkinchi ClientHello yuborib http/1.1 so'raydi"
    answer: 2
    explain: "Server faqat mijoz taklif qilgan ro'yxatdan tanlay oladi. Kesishma bo'sh bo'lsa RFC 7301 fatal no_application_protocol(120) alert'ini talab qiladi (darsdagi s_client chiqishida 'SSL alert number 120'). Mijoz o'zi ro'yxatda yo'q protokolga o'tmaydi, qayta urinish esa ilova qatlamining ishi."
  - q: "Provayder tarmog'ida passiv kuzatuvchi TLS 1.3 trafigini ko'ryapti. ECH bo'lmasa u ClientHello'dan nimani ko'ra oladi va ECH nimani yashiradi?"
    options:
      - "Faqat IP manzilni ko'radi; SNI TLS 1.3 da shifrlangan, ECH esa IP ni yashiradi"
      - "SNI va ALPN ochiq ko'rinadi; ECH haqiqiy SNI turgan ichki ClientHello'ni butunlay shifrlaydi"
      - "HTTP so'rov yo'li (path) va header'larini ko'radi; ECH aynan ularni yashiradi"
      - "Server sertifikatini ochiq ko'radi; ECH sertifikatni HPKE bilan shifrlab yashiradi"
    answer: 1
    explain: "TLS 1.3 sertifikatni shifrlaydi, lekin ClientHello hali hech qanday kalit bo'lmaganida yuboriladi va ochiq. ECH ichki ClientHello'ni HPKE bilan shifrlaydi; tashqi ClientHello'da faqat client-facing server'ning public_name'i va ECH payload'i ko'rinadi. Destination IP manzil va trafik hajmi baribir ko'rinadi."
  - q: "Nega ALPN alohida HTTP-darajadagi 'Upgrade' emas, ClientHello ichida taklif qilinadi?"
    options:
      - "Chunki `Upgrade` header'i TLS 1.3 ustidagi har qanday HTTP versiyasida taqiqlangan"
      - "Chunki ALPN ro'yxati keyingi trafik uchun tezroq cipher suite tanlashga imkon beradi"
      - "Protokol handshake ichida, qo'shimcha round-trip sarflamasdan darhol hal bo'ladi"
      - "Chunki ClientHello shifrlanadi va protokol tanlovi kuzatuvchidan yashirin qoladi"
    answer: 2
    explain: "RFC 7301 protokol ro'yxati va tanlovi mavjud ClientHello va ServerHello (TLS 1.3 da EncryptedExtensions) ichida ketishini, ya'ni round-trip qo'shilmasligini asosiy sabab qiladi. Boshqa variantlar ALPN maqsadiga aloqasiz."
  - q: "Darsdagi sintetik ECH misolida tashqi ClientHello'da SNI = front.example.net, ichki ClientHello'da esa api.example.com. Server ECH'ni qabul qilsa, handshake'da sertifikat qaysi nom uchun bo'ladi?"
    options:
      - "front.example.net uchun: sertifikat doim tashqi, ochiq ko'rinadigan SNI'ga qaraydi"
      - "api.example.com uchun: backend server ichki ClientHello bo'yicha davom etadi"
      - "Ikkala nom uchun: server ketma-ket ikkita sertifikat zanjirini yuboradi"
      - "Sertifikat yuborilmaydi: ECH kaliti serverning shaxsini o'zi isbotlab beradi"
    answer: 1
    explain: "Qabul qilingan ECH'da handshake ichki ClientHello bo'yicha davom etadi, shuning uchun sertifikat haqiqiy nom (api.example.com) uchun. public_name faqat ECH rad etilganda ishlatiladi: server tashqi hello bilan javob beradi va public_name uchun sertifikat ko'rsatib, retry_configs yuborishi mumkin."
  - q: "Production'da ingress'dagi sertifikat noto'g'ri chiqyapti: curl https://api.example.com to'g'ri, lekin IP bo'yicha curl -k https://192.0.2.10/ boshqa (default) sertifikat beryapti. Sabab nima?"
    options:
      - "Ingress nosoz: nom bilan ham, IP bilan ham bir xil sertifikat qaytishi shart edi"
      - "IP bo'yicha ulanishda SNI yuborilmaydi, shunda server default sertifikatni beradi"
      - "-k bayrog'i mijozning SNI'sini almashtiradi va boshqa sertifikatni so'ratadi"
      - "curl IP manzil uchun TLS 1.2 ga tushadi, unda server default sertifikat ishlatadi"
    answer: 1
    explain: "RFC 6066 SNI'da literal IP manzilni taqiqlaydi: IP bilan ulanganda server nomni bilmaydi va default virtual host'ni beradi. Tekshirish uchun IP bilan ulanib ham nom berish kerak: curl --resolve api.example.com:443:192.0.2.10 yoki s_client -servername. Bu nosozlik emas, SNI'ning ishlash qoidasi."
task:
  title: "ClientHello'dan SNI va ALPN'ni ajratish"
  prompt: |
    `extract(rec)` funksiyasini yozing. `rec` - bitta TLS record (TCP payload'ning boshi), ichida ClientHello. Funksiya `{ sni, alpn }` qaytaradi: `sni` - `server_name` extension'idagi `host_name` (yo'q bo'lsa `null`), `alpn` - ALPN ro'yxati mijoz tartibida (yo'q bo'lsa bo'sh massiv).

    `net.tls.clientHello` ishlatmang: ClientHello'ni `net.Reader` bilan o'zingiz yurib o'ting. Tartib: record header (5 bayt), handshake header (tur va 3 baytli uzunlik), `legacy_version`, 32 baytli `random`, `session_id`, `cipher_suites`, `compression_methods`, keyin extension'lar ro'yxati (har biri: tur `u16`, uzunlik `u16`, ma'lumot). Extension'lar umuman bo'lmasligi ham mumkin.

    Testlar haqiqiy dump'ni va boshqa uzunlikdagi `session_id`, boshqa extension'lar tartibi va SNI yo'q holatlarni tekshiradi.
  lang: ts
  starter: |
    // Haqiqiy ClientHello: openssl s_client -servername api.example.com -alpn h2,http/1.1 (TCP payload)
    const hello = net.hex(`
    160301014a010001460303183f8c019af15eb93f0e0f26a1a35d9e51f4f9fe73
    561a037074658ed39cb25120036cec9ba7c581e8b9cfc6002f65ef6ad28a49ea
    90667d2295bffa0c4de8ee7a003e130213031301c02cc030009fcca9cca8ccaa
    c02bc02f009ec024c028006bc023c0270067c00ac0140039c009c0130033009d
    009c003d003c0035002f00ff010000bf00000014001200000f6170692e657861
    6d706c652e636f6d000b000403000102000a00160014001d0017001e00190018
    01000101010201030104002300000010000e000c02683208687474702f312e31
    0016000000170000000d002a0028040305030603080708080809080a080b0804
    08050806040105010601030303010302040205020602002b0005040304030300
    2d00020101003300260024001d0020ce03023b400a5242dc6f9791976d006b55
    eb29324380ea52a33d920251adac59
    `);

    type Found = { sni: string | null; alpn: string[] };

    // TLS record ichidan ClientHello'ni bayt-bayt o'qib, SNI va ALPN'ni qaytaring.
    // net.tls.clientHello ishlatmang: maqsad tuzilmani o'zingiz yurib o'tish.
    function extract(rec: Uint8Array): Found {
      const r = new net.Reader(rec);
      r.skip(5); // record header: type(1) version(2) length(2)
      // TODO: handshake header (type, u24 uzunlik), legacy_version, random(32),
      // session_id, cipher_suites, compression_methods, keyin extensions ro'yxati.
      // server_name (0): list uzunligi u16, name_type u8 (0 = host_name), nom u16 + ASCII.
      // ALPN (16): list uzunligi u16, har nom: uzunlik u8 + ASCII.
      return { sni: null, alpn: [] };
    }

    console.log(extract(hello));
  solution: |
    // Haqiqiy ClientHello: openssl s_client -servername api.example.com -alpn h2,http/1.1 (TCP payload)
    const hello = net.hex(`
    160301014a010001460303183f8c019af15eb93f0e0f26a1a35d9e51f4f9fe73
    561a037074658ed39cb25120036cec9ba7c581e8b9cfc6002f65ef6ad28a49ea
    90667d2295bffa0c4de8ee7a003e130213031301c02cc030009fcca9cca8ccaa
    c02bc02f009ec024c028006bc023c0270067c00ac0140039c009c0130033009d
    009c003d003c0035002f00ff010000bf00000014001200000f6170692e657861
    6d706c652e636f6d000b000403000102000a00160014001d0017001e00190018
    01000101010201030104002300000010000e000c02683208687474702f312e31
    0016000000170000000d002a0028040305030603080708080809080a080b0804
    08050806040105010601030303010302040205020602002b0005040304030300
    2d00020101003300260024001d0020ce03023b400a5242dc6f9791976d006b55
    eb29324380ea52a33d920251adac59
    `);

    type Found = { sni: string | null; alpn: string[] };

    function extract(rec: Uint8Array): Found {
      const r = new net.Reader(rec);
      r.skip(5);
      const hsType = r.u8();
      r.u24();
      const out: Found = { sni: null, alpn: [] };
      if (hsType !== 1) return out;
      r.skip(2 + 32);
      r.skip(r.u8()); // session_id
      r.skip(r.u16()); // cipher_suites
      r.skip(r.u8()); // compression_methods
      if (r.remaining < 2) return out; // extensions yo'q
      const end = r.u16() + r.offset;
      while (r.offset < end) {
        const type = r.u16();
        const d = new net.Reader(r.take(r.u16()));
        if (type === 0 && d.remaining > 0) {
          d.u16();
          while (!d.eof) {
            const nameType = d.u8();
            const name = d.ascii(d.u16());
            if (nameType === 0) out.sni = name;
          }
        } else if (type === 16) {
          const listEnd = d.u16() + d.offset;
          while (d.offset < listEnd) out.alpn.push(d.ascii(d.u8()));
        }
      }
      return out;
    }

    console.log(extract(hello));
  solutionNotes: |
    - ClientHello'da hamma o'zgaruvchan uzunlikli maydon (`session_id`, `cipher_suites`, `compression_methods`) oldidan uzunlik keladi, shuning uchun ularni `skip(r.u8())` yoki `skip(r.u16())` bilan o'tkazib yuboramiz. Offset'ni qo'lda hisoblash xato beradi: `session_id` uzunligi 0 yoki 32 bo'lishi mumkin.
    - Extension'lar ro'yxati uzunlik prefiksi bilan boshlanadi (`u16`). Tugash joyini `uzunlik + offset` deb bir marta hisoblab, `while (r.offset < end)` bilan yuramiz. Har extension'ni `r.take(uzunlik)` bilan alohida `Reader`ga ajratamiz: bitta extension'dagi xato qolganlarga ta'sir qilmaydi.
    - SNI: ichki list uzunligi, keyin `name_type` (0 = host_name), keyin nom uzunligi va ASCII. RFC 6066 list ko'p nom tashishi mumkin deb yozilgan, shuning uchun tsikl bilan yuramiz va faqat `name_type == 0` ni olamiz.
    - ALPN: list uzunligi `u16`, keyin har nom `u8` uzunlik bilan. Tartib saqlanadi, chunki u mijoz afzalligini bildiradi.
    - Extension'lar bo'limi umuman yo'q ClientHello ham to'g'ri: `remaining < 2` tekshiruvi usiz `u16()` chegaradan chiqib ketadi.
  checklist:
    - "Record va handshake header'lari o'tkazib yuboriladi (5 + 4 bayt)"
    - "`session_id`, `cipher_suites`, `compression_methods` uzunlik prefiksi bo'yicha o'tkaziladi"
    - "Extension'lar `type`, `length` juftligi bilan aylanib chiqiladi, noma'lumlari o'tkaziladi"
    - "SNI `host_name` (name_type 0) va ALPN ro'yxati tartib bilan olinadi"
    - "SNI yoki extension'lar bo'lmagan holatda `null` va bo'sh massiv qaytadi"
---

## Muammo

Platformangizda bitta load balancer, bitta IP manzil `203.0.113.10:443` va uning orqasida o'nlab domen: `api.example.com`, `static.example.com`, `billing.example.com`. Har domenning o'z sertifikati bor. Mijoz TCP ulanishni ochadi va TLS handshake boshlanadi. Server esa sertifikatni HTTP so'rovi kelmasdan oldin, handshake paytida yuborishi kerak. HTTP `Host` header'i hali yo'q, IP manzil esa hamma domenlar uchun bir xil. Server qaysi sertifikatni berishni qanday biladi?

Xuddi shunday savol protokol uchun ham bor. Port 443 da HTTP/1.1 ham, HTTP/2 ham, ba'zan gRPC ham ishlaydi. Mijoz HTTP/2 gaplashmoqchi, server esa faqat HTTP/1.1 biladi: buni qachon va qanday bilishadi? Agar javob "birinchi so'rovdan keyin" bo'lsa, qo'shimcha round-trip va murakkab fallback kerak bo'lardi.

Uchinchi savol xavfsizlikka tegishli. TLS 1.3 sertifikatni shifrlaydi, lekin provayder tarmog'idagi qurilma baribir qaysi saytga ulanayotganingizni ko'radi va nom bo'yicha bloklashi, loglashi mumkin. Buning sababi SNI, uni yashirish uchun esa ECH ishlab chiqilmoqda. Bu dars uchala savolni ClientHello'ning baytlari ustida ko'radi. Handshake'ning umumiy oqimi 86-darsda, sertifikat tekshiruvi 87-darsda batafsil.

## Asosiy g'oya

### Hamma narsa ClientHello'da

TLS handshake mijozning `ClientHello` xabari bilan boshlanadi. Server javob berishdan oldin mijoz haqida bilishi mumkin bo'lgan hamma narsa shu bitta xabarda: qaysi versiyalar, qaysi cipher suite'lar, qaysi kalit almashuvi, qaysi nomga ulanayotgani va qaysi protokolni xohlashi. Ikkita extension bizni qiziqtiradi:

- **SNI** (`server_name`, extension turi 0, RFC 6066 3-bo'lim): mijoz ulanmoqchi bo'lgan host nomi.
- **ALPN** (`application_layer_protocol_negotiation`, turi 16, RFC 7301): mijoz tushunadigan ilova protokollari ro'yxati, afzallik tartibida.

Server bu ma'lumotni handshake ichida ishlatadi: SNI bo'yicha sertifikat (va ba'zan butun virtual host sozlamasi) tanlaydi, ALPN ro'yxatidan bittasini tanlab javobda qaytaradi. Qo'shimcha round-trip yo'q: RFC 7301 aynan shuni asosiy sabab qilib keltiradi, protokol tanlovi mavjud ClientHello va ServerHello ichida ketadi.

### SNI: nom handshake'ning boshida

SNI bo'lmaganida har sertifikat uchun alohida IP kerak bo'lardi. SNI bilan bitta IP minglab domenga xizmat qiladi, shuning uchun CDN'lar, ingress controller'lar va shared hosting'lar shunga tayanadi. Tartib oddiy: mijoz `ClientHello`ga host nomini yozadi, server nomga mos sertifikatni topib `Certificate` xabarida yuboradi, mijoz esa sertifikatdagi nom o'zi ulanmoqchi bo'lgan nomga mosligini tekshiradi (87-dars).

TLS 1.3 da `server_name` va ALPN extension'lari ClientHello'da (CH) ham, serverning `EncryptedExtensions` xabarida (EE) ham kelishi mumkin (RFC 8446, 4.2-bo'limdagi jadval). Server tanlagan ALPN protokoli aynan shu EncryptedExtensions ichida qaytadi, ya'ni u allaqachon shifrlangan.

### ALPN: protokol tanlovi

ALPN'da mijoz tartiblangan ro'yxat yuboradi (`h2`, `http/1.1`). Server o'zi biladigan va mijoz taklif qilgan protokollardan bittasini tanlaydi va javobda aynan bitta nom qaytaradi. Tanlov birinchi bayt ilova ma'lumotidan oldin tugaydi, shuning uchun HTTP/2 yoki HTTP/1.1 ekanini HTTP klientning o'zi emas, handshake hal qiladi. HTTP/2 ning o'zi 77-darsda.

### Ikkalasi ham ochiq

ClientHello shifrlanmagan, chunki unda hali umumiy kalit yo'q. Demak yo'ldagi har qurilma SNI va ALPN'ni o'qiy oladi. Bu faqat nazariy emas: nom bo'yicha filtrlash, SNI bo'yicha L4 yo'naltirish (masalan HAProxy'da `req.ssl_sni`, TLS'ni to'xtatmasdan) aynan shu ochiqlikka tayanadi. Xavfsizlik nuqtai nazaridan esa bu ma'lumot sizib chiqishi. **ECH** (Encrypted Client Hello) ClientHello'ning sezgir qismini shifrlaydi, uni quyida ko'ramiz.

## Chuqurroq: bayt formatlari, qoidalar va ECH

### SNI wire formati

`server_name` extension'ining ma'lumoti `ServerNameList`: `u16` uzunlik, keyin yozuvlar, har biri `name_type` (`u8`) va nom. Hozir faqat `host_name` (0) aniqlangan, nom `u16` uzunlik bilan ASCII. Qoidalar (RFC 6066, 3-bo'lim):

| Qoida | Ma'nosi |
| --- | --- |
| ASCII, oxirgi nuqtasiz | `api.example.com`, `api.example.com.` emas; xalqaro nomlar A-label (punycode) shaklida |
| Literal IP yo'q | IPv4/IPv6 manzil `host_name` bo'la olmaydi |
| Bir `name_type` bitta | Ro'yxatda ikkita `host_name` bo'lmasligi kerak |
| Nom katta-kichik harfga sezgir emas | DNS qoidasi |
| Resumption | Mijoz qayta ulanishda shu nomni yuborishi kerak; server nom boshqacha bo'lsa resumption'ni qabul qilmasligi shart (89-dars) |

Server nomni tanimasa nima qiladi? RFC 6066: fatal `unrecognized_name` (112) alert yoki handshake'ni davom ettirish. Warning darajadagi alert tavsiya etilmaydi, chunki mijozlar uni turlicha talqin qiladi. Amalda ko'p server default sertifikat bilan davom etadi (darsdagi `s_server` ham shunday qildi), shuning uchun noto'g'ri nomga ulangan mijoz handshake'ni o'tkazib, sertifikatning nomi mos kelmasligi xatosini oladi (91-dars). RFC 8446 serverga SNI'ni majburiy qilishga ham ruxsat beradi: SNI yo'q bo'lsa `missing_extension` alert'i.

SNI yuborilmaydigan holatlar: IP manzil bilan ulanish (nom yo'q, IP literal taqiqlangan), eski mijozlar va ba'zi IoT qurilmalari. openssl hujjatiga ko'ra `s_client -servername` berilmasa, `-connect` dagi nom DNS shaklida bo'lsa SNI shundan olinadi, IP bo'lsa SNI umuman ketmaydi.

### ALPN wire formati

ALPN ma'lumoti `ProtocolNameList`: `u16` umumiy uzunlik, keyin har nom `u8` uzunlik va baytlar (1 dan 255 baytgacha, bo'sh nom taqiqlangan). Server tanlovi: mijoz ro'yxatidagi, server qo'llab-quvvatlaydigan, ko'pi bilan bitta nom. Kesishma bo'sh bo'lsa fatal `no_application_protocol` (120). Server tanimagan nomlarni jim o'tkazib yuboradi. Nom registry'dagi satr: `h2`, `http/1.1`, QUIC ustidagi HTTP/3 uchun `h3` (80-81-darslar).

Amaliy oqibat: ALPN faqat "nima gaplashamiz" degan kelishuv. U xavfsizlik chegarasi emas, lekin ALPN mos kelmasligi aniq alert beradi va uni ushlab olish oson (91-dars).

### ECH: nima va qanday ishlaydi

ECH g'oyasi: ClientHello'ni ikkiga bo'lish. **ClientHelloInner** haqiqiy ClientHello: haqiqiy SNI, ALPN va boshqa extension'lar bilan. **ClientHelloOuter** tashqaridan ko'rinadigan ClientHello. Inner HPKE (public key shifrlash) bilan shifrlanib, outer ichidagi `encrypted_client_hello` extension'iga (kod `0xfe0d`) joylanadi. Outer'dagi SNI sifatida mijoz `public_name` ni qo'yadi: bu client-facing server'ning umumiy nomi.

Mijoz serverning ochiq kalitini va `public_name`ini **ECHConfig** dan oladi. ECHConfig'da `config_id`, HPKE kalit konfiguratsiyasi (`kem_id`, ochiq kalit, qo'llab-quvvatlanadigan `kdf_id`/`aead_id` juftliklari), `maximum_name_length` (padding uchun) va `public_name` bor. ECHConfigList DNS orqali, SVCB/HTTPS yozuvlarida e'lon qilinadi (67-dars, HTTP/3 kashfiyoti 81-darsda), shuning uchun ECH DNS'ning ishonchli yetkazilishiga tayanadi (DoH/DoT, 70-dars).

`encrypted_client_hello` extension'ining outer varianti (RFC 9849 5): `type` (outer = 0), `cipher_suite` (`kdf_id`, `aead_id`), `config_id` (`u8`), `enc` (HPKE encapsulated key, `u16` uzunlik bilan) va `payload` (shifrlangan inner). Inner'dagi extension esa bo'sh.

Server tomonda: client-facing server outer'ni ochadi, `payload`ni deshifrlaydi va ichki ClientHello'ni backend server'ga uzatadi (yoki o'zi qayta ishlaydi). Qabul qilinganini mijoz ServerHello'dagi `random` maydonining oxirgi 8 baytidagi `accept_confirmation` orqali biladi. Rad etilsa (kalit eskirgan, server ECH bilmaydi) server outer ClientHello bilan davom etadi, mijoz `public_name` uchun sertifikatni tekshiradi va server `EncryptedExtensions` ichida yangi `retry_configs` yuborishi mumkin. Mijoz shu konfiguratsiya bilan qayta urinadi: shuning uchun noto'g'ri yoki eskirgan ECH kaliti odatda uzilish emas, qo'shimcha round-trip beradi.

ECH nimani **yashirmaydi**: destination IP manzil, trafik hajmi va vaqt naqshi, DNS so'rovi (DoH/DoT bo'lmasa). Agar bitta IP'da faqat bitta sayt bo'lsa, ECH uni aslida yashirmaydi. ECH foydasi katta umumiy IP'li platformalarda (CDN) ko'rinadi.

**Holati.** ECH endi standart: `draft-ietf-tls-esni` 2026 yil mart oyida RFC 9849 (Proposed Standard) sifatida chiqdi. Extension kodi `0xfe0d` va `ech_outer_extensions` `0xfd00` draft-25 dagi qiymatlar bilan bir xil qoldi, shuning uchun kodda ham `0xfe0d`. Standart bo'lishi hamma joyda yoqilganini anglatmaydi: mijoz, server va DNS'dagi HTTPS yozuvi (81-dars) uchalasi ham ECH'ni qo'llashi kerak, shuning uchun o'z stack'ingizdagi kutubxona versiyasini tekshiring.

```mermaid
sequenceDiagram
    participant C as Mijoz
    participant F as Client-facing server
    participant B as Backend (api.example.com)
    C->>F: ClientHelloOuter (SNI public_name, ECH payload)
    F->>B: ClientHelloInner (SNI api.example.com, ALPN h2)
    B-->>C: ServerHello (accept_confirmation), EncryptedExtensions
    Note over C,B: Handshake haqiqiy nom uchun davom etadi
```

## Misol: SNI, ALPN va ClientHello laboratoriyada

### Server sertifikatni SNI bo'yicha tanlaydi

Shu mashinada `openssl s_server` ikki sertifikat bilan ishga tushirildi: birinchisi (`api.example.com`) default, ikkinchisi `static.example.com` uchun. Sertifikatlar lokal test CA'dan.

```bash
openssl s_server -accept 18801 -cert api.example.com.pem -key api.example.com.key \
  -cert2 static.example.com.pem -key2 static.example.com.key \
  -servername static.example.com -www -quiet &

for sn in api.example.com static.example.com other.example.org; do
  echo "-- SNI=$sn"
  echo | openssl s_client -connect 127.0.0.1:18801 -servername $sn -CAfile ca.pem 2>&1 \
    | grep -E "^ 0 s:|Verification:"
done
```

```text
-- SNI=api.example.com
 0 s:CN = api.example.com
Verification: OK
-- SNI=static.example.com
 0 s:CN = static.example.com
Verification: OK
-- SNI=other.example.org
 0 s:CN = api.example.com
Verification: OK
```

Birinchi ikki holatda server nomga mos sertifikatni berdi. Uchinchisida nom tanilmadi va server default sertifikatni berib handshake'ni davom ettirdi. `Verification: OK` ga aldanmang: `s_client` zanjirni tekshirdi, lekin sertifikat `other.example.org` uchun emasligini tekshirmadi (u uchun `-verify_hostname` kerak, 91-dars). Brauzer yoki `fetch` bu holatda xato beradi. Server `-servername_fatal` bilan ishga tushirilsa, tanilmagan nom RFC 6066 dagi fatal alert bilan tugaydi:

```text
error:0A000458:SSL routines:ssl3_read_bytes:tlsv1 unrecognized name:...:SSL alert number 112
```

### ALPN kelishuvi

Server faqat `http/1.1` bilan ishga tushirildi (`-alpn http/1.1`). Mijoz ikki xil ro'yxat yubordi:

```bash
for a in "h2,http/1.1" "h2"; do
  echo "-- alpn $a"
  echo | openssl s_client -connect 127.0.0.1:18801 -servername api.example.com \
    -CAfile ca.pem -alpn $a 2>&1 | grep -E "ALPN|alert"
done
```

```text
-- alpn h2,http/1.1
ALPN protocol: http/1.1
-- alpn h2
error:0A000460:SSL routines:ssl3_read_bytes:reason(1120):...:SSL alert number 120
No ALPN negotiated
```

Birinchi holatda server mijoz ro'yxatidan o'zi biladigan `http/1.1` ni tanladi. Ikkinchisida kesishma bo'sh: server alert 120 (`no_application_protocol`) yubordi. OpenSSL 3.0 bu alert'ning matnini bilmaydi va `reason(1120)` deb chop etadi, shuning uchun "SSL alert number 120" qatoriga qarang. Faqat `h2` qabul qiladigan serverga ALPN yubormaydigan yoki faqat `http/1.1` biladigan mijoz ulanganda ham xuddi shu alert chiqadi.

### Haqiqiy ClientHello'ni bayt-bayt o'qish

Quyidagi baytlar `tcpdump -i lo -w` bilan ushlangan: `openssl s_client -servername api.example.com -alpn h2,http/1.1` ning birinchi TCP payload'i (TLS record). Hex `tshark -T fields -e tcp.payload` bilan olingan.

```net run
// 1) Haqiqiy ClientHello (openssl s_client -servername api.example.com -alpn h2,http/1.1), TCP payload
const record = net.hex(`
160301014a010001460303183f8c019af15eb93f0e0f26a1a35d9e51f4f9fe73
561a037074658ed39cb25120036cec9ba7c581e8b9cfc6002f65ef6ad28a49ea
90667d2295bffa0c4de8ee7a003e130213031301c02cc030009fcca9cca8ccaa
c02bc02f009ec024c028006bc023c0270067c00ac0140039c009c0130033009d
009c003d003c0035002f00ff010000bf00000014001200000f6170692e657861
6d706c652e636f6d000b000403000102000a00160014001d0017001e00190018
01000101010201030104002300000010000e000c02683208687474702f312e31
0016000000170000000d002a0028040305030603080708080809080a080b0804
08050806040105010601030303010302040205020602002b0005040304030300
2d00020101003300260024001d0020ce03023b400a5242dc6f9791976d006b55
eb29324380ea52a33d920251adac59
`);
const rec = net.tls.records(record)[0];
const hs = net.tls.handshakes(rec.fragment)[0];
const ch = net.tls.clientHello(hs.body);
console.log("record:", rec.typeName, rec.version, "uzunlik", rec.length);
console.log("handshake:", hs.typeName, "uzunlik", hs.length);
console.log("SNI:", ch.sni);
console.log("ALPN:", ch.alpn?.join(", "));
console.log("supported_versions:", ch.supportedVersions?.join(", "));
net.table(ch.extensions.map((e) => ({ type: e.type, name: e.name, bytes: e.data.length })));
```

```text
record: handshake TLS 1.0 uzunlik 330
handshake: client_hello uzunlik 326
SNI: api.example.com
ALPN: h2, http/1.1
supported_versions: TLS 1.3, TLS 1.2
 type | name                                   | bytes
------+----------------------------------------+-------
 0    | server_name                            | 20
 11   | ec_point_formats                       | 4
 10   | supported_groups                       | 22
 35   | session_ticket                         | 0
 16   | application_layer_protocol_negotiation | 14
 22   | encrypt_then_mac                       | 0
 23   | extended_master_secret                 | 0
 13   | signature_algorithms                   | 42
 43   | supported_versions                     | 5
 45   | psk_key_exchange_modes                 | 2
 51   | key_share                              | 38
```

Record turi `handshake`, versiya "TLS 1.0" (0x0301): bu `legacy_record_version`, haqiqiy versiya `supported_versions` ichida (`TLS 1.3, TLS 1.2`). Handshake uzunligi 326, record uzunligi 330 (4 bayt handshake header). `server_name` extension'i 20 bayt: 2 + 1 + 2 + 15 (`api.example.com`). ALPN 14 bayt: 2 (list uzunligi) + 1 + 2 (`h2`) + 1 + 8 (`http/1.1`). Extension'lar orasida `ec_point_formats`, `session_ticket`, `encrypt_then_mac` kabi TLS 1.2 qoldiqlari ko'rinadi: ClientHello ham eski, ham yangi serverga mos bo'lishi kerak.

### Passiv kuzatuvchi va ECH shakli

Endi ECH ko'rinishini sintetik ClientHello'lar bilan taqqoslaymiz. Bu haqiqiy ECH ushlash emas: OpenSSL 3.0 bu mashinada ECH'ni qo'llamaydi va RFC 9849 dagi HPKE shifrlashni laboratoriyada bajarib bo'lmaydi. Shuning uchun `payload` tasodifiy baytlar (`net.prng`), faqat maydonlar tartibi draft bo'yicha (`type`, `cipher_suite`, `config_id`, `enc`, `payload`). Maqsad: kuzatuvchi extension ro'yxatidan nimani o'qiy olishini ko'rsatish.

```net run
// 2) Passiv kuzatuvchi nimani ko'radi: oddiy ClientHello va ECH shaklidagi (sintetik) ClientHello
const rnd = net.prng(7);
const rand = (n: number) => Uint8Array.from({ length: n }, () => Math.floor(rnd() * 256));
const ext = (type: number, body: ArrayLike<number>) => new net.Writer().u16(type).u16(body.length).bytes(body).toBytes();
const sniExt = (name: string) => ext(0, new net.Writer().u16(name.length + 3).u8(0).u16(name.length).ascii(name).toBytes());
const alpnExt = (names: string[]) => {
  const list = new net.Writer();
  for (const n of names) list.u8(n.length).ascii(n);
  return ext(16, new net.Writer().u16(list.length).bytes(list.toBytes()).toBytes());
};
// ECHClientHello (outer): type, cipher_suite (kdf, aead), config_id, enc<2>, payload<2>
const echOuter = (payloadLen: number) =>
  ext(0xfe0d, new net.Writer().u8(0).u16(1).u16(1).u8(42).u16(32).bytes(rand(32)).u16(payloadLen).bytes(rand(payloadLen)).toBytes());
function hello(exts: Uint8Array[]) {
  const e = net.concat(...exts);
  const body = new net.Writer().u16(0x0303).bytes(rand(32)).u8(0).u16(2).u16(0x1301).u8(1).u8(0).u16(e.length).bytes(e).toBytes();
  const hs = new net.Writer().u8(1).u24(body.length).bytes(body).toBytes();
  return new net.Writer().u8(22).u16(0x0301).u16(hs.length).bytes(hs).toBytes();
}
function observe(label: string, bytes: Uint8Array) {
  const ch = net.tls.clientHello(net.tls.handshakes(net.tls.records(bytes)[0].fragment)[0].body);
  console.log(label, "->", "SNI:", ch.sni ?? "-", "| ALPN:", ch.alpn?.join(",") ?? "-", "| ECH:", ch.extensions.some((e) => e.type === 0xfe0d) ? "bor" : "yo'q");
}
observe("oddiy        ", hello([sniExt("api.example.com"), alpnExt(["h2", "http/1.1"])]));
// ECH: tashqi SNI - public_name, haqiqiy ism va ALPN shifrlangan payload ichida
observe("ECH tashqi   ", hello([sniExt("front.example.net"), echOuter(240)]));
```

```text
oddiy         -> SNI: api.example.com | ALPN: h2,http/1.1 | ECH: yo'q
ECH tashqi    -> SNI: front.example.net | ALPN: - | ECH: bor
```

Oddiy ClientHello'da kuzatuvchi haqiqiy nomni (`api.example.com`) va ALPN'ni o'qiydi. ECH shaklidagi outer'da faqat `front.example.net` (public_name) va `encrypted_client_hello` extension'i ko'rinadi, ALPN ham ichkarida. Haqiqiy nom shifrlangan `payload` ichida va kuzatuvchi uchun mavjud emas.

### Mashq: SNI va ALPN'ni ajratish

Quyidagi starter haqiqiy dump bilan keladi. `extract` funksiyasi ClientHello'ni `net.Reader` bilan yurib o'tishi va `net.tls.clientHello`siz SNI va ALPN'ni topishi kerak. Starter hozir bo'sh javob qaytaradi va testlardan yiqiladi.

```net run
// Haqiqiy ClientHello: openssl s_client -servername api.example.com -alpn h2,http/1.1 (TCP payload)
const hello = net.hex(`
160301014a010001460303183f8c019af15eb93f0e0f26a1a35d9e51f4f9fe73
561a037074658ed39cb25120036cec9ba7c581e8b9cfc6002f65ef6ad28a49ea
90667d2295bffa0c4de8ee7a003e130213031301c02cc030009fcca9cca8ccaa
c02bc02f009ec024c028006bc023c0270067c00ac0140039c009c0130033009d
009c003d003c0035002f00ff010000bf00000014001200000f6170692e657861
6d706c652e636f6d000b000403000102000a00160014001d0017001e00190018
01000101010201030104002300000010000e000c02683208687474702f312e31
0016000000170000000d002a0028040305030603080708080809080a080b0804
08050806040105010601030303010302040205020602002b0005040304030300
2d00020101003300260024001d0020ce03023b400a5242dc6f9791976d006b55
eb29324380ea52a33d920251adac59
`);

type Found = { sni: string | null; alpn: string[] };

// TLS record ichidan ClientHello'ni bayt-bayt o'qib, SNI va ALPN'ni qaytaring.
// net.tls.clientHello ishlatmang: maqsad tuzilmani o'zingiz yurib o'tish.
function extract(rec: Uint8Array): Found {
  const r = new net.Reader(rec);
  r.skip(5); // record header: type(1) version(2) length(2)
  // TODO: handshake header (type, u24 uzunlik), legacy_version, random(32),
  // session_id, cipher_suites, compression_methods, keyin extensions ro'yxati.
  // server_name (0): list uzunligi u16, name_type u8 (0 = host_name), nom u16 + ASCII.
  // ALPN (16): list uzunligi u16, har nom: uzunlik u8 + ASCII.
  return { sni: null, alpn: [] };
}

console.log(extract(hello));
```

```net test
const ext = (type: number, body: ArrayLike<number>) => new net.Writer().u16(type).u16(body.length).bytes(body).toBytes();
const sniExt = (name: string) => ext(0, new net.Writer().u16(name.length + 3).u8(0).u16(name.length).ascii(name).toBytes());
const alpnExt = (names: string[]) => {
  const list = new net.Writer();
  for (const n of names) list.u8(n.length).ascii(n);
  return ext(16, new net.Writer().u16(list.length).bytes(list.toBytes()).toBytes());
};
function build(exts: Uint8Array[], sessionId = 0) {
  const e = net.concat(...exts);
  const w = new net.Writer().u16(0x0303).zeros(32).u8(sessionId).zeros(sessionId).u16(4).u16(0x1301).u16(0x1302).u8(1).u8(0);
  if (exts.length) w.u16(e.length).bytes(e);
  const body = w.toBytes();
  const hs = new net.Writer().u8(1).u24(body.length).bytes(body).toBytes();
  return new net.Writer().u8(22).u16(0x0301).u16(hs.length).bytes(hs).toBytes();
}
check("haqiqiy dump'dan SNI o'qiladi", () => extract(hello).sni === "api.example.com");
check("haqiqiy dump'dan ALPN ro'yxati tartibi bilan o'qiladi", () => extract(hello).alpn.join(",") === "h2,http/1.1");
check("boshqa ClientHello: SNI va bitta ALPN", () => {
  const f = extract(build([ext(43, [2, 3, 4]), sniExt("static.example.com"), alpnExt(["http/1.1"])], 32));
  return f.sni === "static.example.com" && f.alpn.join(",") === "http/1.1";
});
check("SNI yo'q bo'lsa sni null, ALPN o'qiladi", () => {
  const f = extract(build([alpnExt(["h2"])]));
  return f.sni === null && f.alpn.length === 1 && f.alpn[0] === "h2";
});
check("extension'lar umuman yo'q bo'lsa xato bermaydi", () => {
  const f = extract(build([]));
  return f.sni === null && f.alpn.length === 0;
});
check("SNI va ALPN extension'lari boshqa extension'lar orasida topiladi", () => {
  const f = extract(build([ext(10, [0, 2, 0, 29]), alpnExt(["h2", "http/1.1", "mqtt"]), ext(23, []), sniExt("x.example.org")]));
  return f.sni === "x.example.org" && f.alpn.length === 3 && f.alpn[2] === "mqtt";
});
```

## Qachon qo'llamaslik kerak

- **SNI'ga xavfsizlik chegarasi sifatida tayanmang.** SNI mijoz tomonidan yoziladi va ishonib bo'lmaydi: mijoz SNI'ga bir nom, `Host` header'iga boshqa nom yozishi mumkin (domain fronting deb ataladi). Autentifikatsiya sertifikat va ilova qatlami bilan qilinadi.
- **SNI bo'yicha L4 yo'naltirish ECH bilan ishlamaydi.** Agar load balancer TLS'ni to'xtatmay SNI o'qib yo'naltirsa (HAProxy `req.ssl_sni`), ECH yoqilgan mijozlarda unga faqat `public_name` ko'rinadi. Client-facing server rolini LB o'zi bajarishi yoki ECH ishlatilmasligi kerak.
- **ECH'ni "to'liq anonimlik" deb o'ylamang.** IP manzil, vaqt va hajm naqshi ko'rinib turadi. Bitta saytli IP uchun foydasi kam.
- **ECH'ni hamma joyda ishlaydi deb hisoblamang.** RFC 9849 standart bo'lsa ham qo'llab-quvvatlash kutubxona va versiyaga bog'liq; kalitlarni aylantirish (rotation) va `retry_configs` oqimi sinovdan o'tgan bo'lishi kerak, aks holda foydalanuvchilar sekin ulanadi.
- **IP bilan ulanib sertifikatni tekshirmang.** `curl -k https://192.0.2.10/` SNI yubormaydi va default sertifikatni oladi, bu "ingress buzilgan" degani emas. To'g'ri tekshirish: `curl --resolve api.example.com:443:192.0.2.10 https://api.example.com/`.
- **ALPN'ni majburiy deb o'ylamang.** ALPN yubormagan mijoz (eski kutubxona) bilan server odatda HTTP/1.1 ga tushadi. Faqat `h2` ni majburlash eski mijozlarni (va ba'zi health-check'larni) uzadi.

## Production'da

- **Sertifikatni SNI bilan tekshiring:** `openssl s_client -connect host:443 -servername host -brief` va natijadagi `Peer certificate`ga qarang. IP bilan ulanib tekshirish noto'g'ri xulosa beradi.
- **Ingress'da default sertifikat:** nom tanilmasa qaysi sertifikat chiqishini bilib qo'ying. Ko'p ingress nom tanilmaganda o'zining default (ko'pincha self-signed) sertifikatini beradi: mijozda "noto'g'ri nom" xatosi ko'rinishining odatiy sababi shu (ingress'ga `host` yozilmagan yoki sertifikat secret'i bog'lanmagan).
- **ALPN va protokol:** `curl -v --http2 https://host/` chiqishidagi `ALPN:` bilan boshlanadigan qatorlar; `openssl s_client -alpn h2` bilan `ALPN protocol:` qatori. gRPC mijozlari `h2` ni talab qiladi: `no_application_protocol` ko'rsangiz LB'ning ALPN sozlamasini tekshiring.
- **Paketdan ko'rish:** `tshark -Y "tls.handshake.type==1" -T fields -e tls.handshake.extensions_server_name -e tls.handshake.extensions_alpn_str` har ClientHello'dagi nomni va ALPN'ni beradi. Aksincha, ECH yoqilgan trafikda bu maydonlar `public_name`ni ko'rsatadi: bu normal.
- **Alert'larni sanang:** `unrecognized_name` va `no_application_protocol` ning ko'payishi odatda noto'g'ri sozlangan domen yoki mijoz kutubxonasi o'zgargani belgisi. Proxy/LB metrikalarida TLS handshake xatolarini sabab bo'yicha ajratib kuzating.
- **ECH'ni sinab ko'rish:** ECH ishlatishdan oldin DNS'da HTTPS yozuvida ECHConfigList bor-yo'qligini `dig HTTPS host` bilan ko'ring (67-dars) va kalit aylantirish rejasini tuzing.

## Xulosa

- SNI (`server_name`) va ALPN ClientHello ichidagi extension'lar: server sertifikatni SNI'ga qarab, ilova protokolini ALPN'ga qarab handshake paytida, qo'shimcha round-trip'siz tanlaydi.
- SNI literal IP bo'la olmaydi, shuning uchun IP bilan ulanish default sertifikatni beradi; tanilmagan nom uchun server yoki default sertifikat bilan davom etadi, yoki fatal alert 112 yuboradi.
- ALPN'da server mijoz ro'yxatidan bittasini tanlaydi; kesishma bo'sh bo'lsa fatal alert 120 (`no_application_protocol`) bilan uziladi.
- ClientHello shifrlanmagan, shuning uchun SNI va ALPN yo'ldagi qurilmalarga ochiq. `net.tls`, `tshark` yoki `openssl s_client` bilan ularni bayt-bayt o'qish mumkin.
- ECH ichki ClientHello'ni HPKE bilan shifrlaydi va tashqarida `public_name` qoldiradi; IP va hajm baribir ko'rinadi. ECH RFC 9849 (2026 yil mart) bilan standartlashgan; konfiguratsiya DNS'dagi HTTPS yozuvi orqali tarqatiladi.
- Debugging uchun har doim nom bilan tekshiring (`-servername`, `--resolve`) va `-verify_hostname` ni unutmang.
