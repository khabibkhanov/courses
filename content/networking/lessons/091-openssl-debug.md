---
n: 91
slug: openssl-debug
title: "TLS xatolarini tahlil qilish: openssl s_client"
summary: "TLS ulanish xatosini ikki turga ajratish: mijoz sertifikatni rad etishi (verify error: muddati o'tgan, hali boshlanmagan, noto'g'ri nom, to'liq bo'lmagan zanjir, o'z-o'zi imzolangan) va peer'ning handshake'ni alert bilan uzishi (ALPN mos kelmasligi, versiya, SNI, mijoz sertifikati). openssl s_client chiqishini o'qish, -brief, -showcerts, -verify_hostname, -attime, -verify_return_error; OpenSSL xato raqamlari va Node.js xato kodlari jadvali. Hamma holatlar lokal openssl s_server va test CA bilan yaratilib, real chiqishlar olingan."
duration: 50
sources:
  - id: openssl-sclient
    note: "openssl-s_client(1): -servername, -alpn, -brief, -showcerts, -sess_out/-sess_in, -verify_return_error, -cert/-key va boshqa opsiyalar; SNI default xatti-harakati"
  - id: rfc8446
    note: "6 va 6.2 (alert protokoli va alert nomlari: unknown_ca, protocol_version, unrecognized_name, certificate_required, no_application_protocol)"
  - id: rfc5280
    note: "6 bo'lim (sertifikat yo'lini validatsiya qilish): zanjir issuer/subject bo'yicha tuziladi, har sertifikat amal qilish muddati ichida bo'lishi kerak; 4.1.2.5 validity"
quiz:
  - q: "Node.js mijozi 'UNABLE_TO_VERIFY_LEAF_SIGNATURE' xatosi berdi. openssl s_client'da xuddi shu server uchun nima ko'rinadi va sabab nima?"
    options:
      - "'certificate has expired' (10): server sertifikati muddati tugagan va almashtirilmagan"
      - "'unable to verify the first certificate' (21): intermediate zanjirda yuborilmayapti"
      - "'protocol version' alert'i: server TLS 1.0 ishlatyapti va Node uni qabul qilmaydi"
      - "'hostname mismatch' (62): sertifikatdagi SAN nomlari so'ralgan hostga mos emas"
    answer: 1
    explain: "Node'ning UNABLE_TO_VERIFY_LEAF_SIGNATURE kodi OpenSSL 21 ga mos: zanjirda bitta sertifikat bor va u o'z-o'zi imzolanmagan. Darsdagi laboratoriyada server faqat leaf yuborganda s_client avval 20 (unable to get local issuer certificate), keyin 21 xatolarini berdi. Muddat 'CERT_HAS_EXPIRED' (10), nom 'ERR_TLS_CERT_ALTNAME_INVALID' (62) bilan keladi."
  - q: "s_client -brief 'CONNECTION ESTABLISHED' va 'Verification error: certificate has expired' ni birga chop etdi. Bu qanday talqin qilinadi?"
    options:
      - "TLS xavfsiz o'rnatilgan: ESTABLISHED chiqqach, muddat xatosi ahamiyatsiz bo'ladi"
      - "Ulanish umuman o'rnatilmagan: s_client ESTABLISHED qatorini xatoda ham yozadi"
      - "s_client muddati o'tgan sertifikatni yangisiga almashtirib, ulanishni davom ettirgan"
      - "Handshake tugagan, chunki s_client tekshiruv xatosi chiqsa ham to'xtab qolmaydi"
    answer: 3
    explain: "s_client diagnostika asbobi: tekshiruv xatosini chop etadi va davom etadi. Brauzer yoki Node 'tls.connect' esa xatoda ulanishni uzadi. Shuning uchun 'ESTABLISHED' ni 'ishlayapti' deb o'qimang, 'Verification' qatoriga qarang."
  - q: "Server faqat leaf sertifikat yuborayotgani aniqlandi. To'g'ri tuzatish qaysi?"
    options:
      - "Serverda leaf va intermediate'ni birgalikda (fullchain) berish"
      - "Har bir mijozning trust store'iga intermediate'ni qo'lda o'rnatish"
      - "Mijozda `rejectUnauthorized: false` qilib, tekshiruvni o'chirish"
      - "Serverdan leaf bilan faqat root'ni yuborish, intermediate'siz"
    answer: 0
    explain: "Mijoz zanjirni leaf'dan boshlab issuer bo'yicha tuzadi: intermediate bo'lmasa u leaf'ning imzolovchisini topa olmaydi. Darsda ham -cert_chain int.pem qo'shilgach 'Verification: OK' chiqdi. Mijozlarni tuzatish yoki tekshirishni o'chirish muammoni yashiradi va xavfsizlikni buzadi."
  - q: "openssl s_client xatosi 'SSL alert number 120' bilan tugadi, 'Verify return code' qatori umuman yo'q. Muammoni qayerdan qidirish kerak?"
    options:
      - "Sertifikat zanjirida: intermediate yetishmaydi yoki root ishonchli emas"
      - "Soat sinxronligida (NTP): notBefore yoki notAfter mos kelmayapti"
      - "ALPN sozlamasida: mijoz va serverning protokol ro'yxatlari kesishmaydi"
      - "DNS yozuvlarida: nom boshqa serverga, ya'ni eski IP manzilga qarayapti"
    answer: 2
    explain: "Alert 120 - no_application_protocol (RFC 8446, 6.2): server mijoz taklif qilgan protokollarning birortasini qo'llamaydi. Handshake sertifikat bosqichiga yetmay uziladi, shuning uchun zanjir va vaqt bu yerda ahamiyatsiz. Aksincha 'Verify return code' bor xatolar sertifikat ma'lumotlari bilan bog'liq."
  - q: "Yangi chiqarilgan sertifikat birinchi daqiqalarda ba'zi mijozlarda 'certificate is not yet valid' (9) bermoqda. Eng ehtimoliy sabab va tekshirish?"
    options:
      - "CA imzosi hali tarqalmagan: sertifikatni CA'dan qayta imzolatib tekshirish"
      - "Mijoz soati notBefore'dan orqada: sanalarni mijoz vaqti bilan taqqoslash"
      - "Sertifikatdagi DNS nomi xato yozilgan: SAN ro'yxatini `-ext` bilan ko'rish"
      - "Server TLS 1.3 ni qo'llamaydi: s_client'da `-tls1_3` bilan sinab ko'rish"
    answer: 1
    explain: "Xato 9 amal qilish muddati boshlanmaganini bildiradi: notBefore mijoz vaqtidan keyin. Darsda -attime bilan o'tmish vaqti berilganda zanjirdagi har sertifikat (depth 0, 1, 2) shu xatoni berdi. Sabab ko'pincha mijoz yoki konteyner soatining siljishi."
  - q: "s_client -connect 127.0.0.1:19103 -servername shop.example.com -CAfile ca.pem 'Verification: OK' chiqardi, lekin serverning sertifikati 'shop.example.com' uchun. Mijoz esa cart.example.com ga ulanmoqchi edi. Nega s_client xato bermadi?"
    options:
      - "s_client nomni tekshirmaydi: buning uchun -verify_hostname kerak"
      - "SNI to'g'ri berilgan, demak s_client nom mosligini allaqachon kafolatlagan"
      - "Zanjir to'g'ri bo'lsa, undagi leaf istalgan nom uchun yaroqli hisoblanadi"
      - "TLS 1.3 da hostname tekshiruvi server tomonga o'tgan, mijoz uni qilmaydi"
    answer: 0
    explain: "SNI faqat serverga qaysi sertifikatni berishni aytadi, mijoz tomonda nom mosligini tekshirish alohida qadam (RFC 6066 ham buni mijozning endpoint identification bosqichiga qoldiradi). s_client uni faqat -verify_hostname (yoki -verify_ip) bilan bajaradi; Node'da bu ERR_TLS_CERT_ALTNAME_INVALID."
task:
  title: "s_client chiqishidan muammo turini aniqlash"
  prompt: |
    `classify(out)` funksiyasini yozing. U `openssl s_client` chiqishini (matn) o'qib, muammo turini qaytaradi: `"ok"`, `"expired"`, `"not-yet-valid"`, `"hostname"`, `"incomplete-chain"`, `"self-signed"`, `"alpn"`, `"sni"`, `"version"`, `"client-cert"` yoki `"unknown"`.

    Qoidalar:

    1. Chiqishda `SSL alert number N` bo'lsa, handshake peer alert bilan uzilgan: 120 - `alpn`, 112 - `sni`, 70 - `version`, 116 va 48 - `client-cert`, boshqa raqam - `unknown`.
    2. Aks holda oxirgi tekshiruv natijasi hal qiladi (`s_client` zanjir bo'ylab bir necha xato chop etishi mumkin, oxirgisi hisobga olinadi): `Verification: OK` yoki `Verification error: ...` (to'liq chiqishda `Verify return code: N (...)`). Kodlar: 0 - `ok`, 10 - `expired`, 9 - `not-yet-valid`, 62 - `hostname`, 20 va 21 - `incomplete-chain`, 18 va 19 - `self-signed`.
    3. Hech narsa topilmasa `unknown`.

    Testlar starter'dagi ikki real chiqishdan tashqari yana besh xil real chiqish va to'liq (brief bo'lmagan) formatdagi qatorlarni tekshiradi.
  lang: ts
  starter: |
    // openssl s_client -brief chiqishlari (lokal serverlarga ulanib olingan)
    const samples = {
      expired: `depth=0 CN = old.example.com
    verify error:num=10:certificate has expired
    notAfter=Mar  1 00:00:00 2026 GMT
    notAfter=Mar  1 00:00:00 2026 GMT
    CONNECTION ESTABLISHED
    Protocol version: TLSv1.3
    Ciphersuite: TLS_AES_256_GCM_SHA384
    Peer certificate: CN = old.example.com
    Hash used: SHA256
    Signature type: ECDSA
    Verification error: certificate has expired
    Server Temp Key: X25519, 253 bits
    DONE`,
      alpn: `40278450F97F0000:error:0A000460:SSL routines:ssl3_read_bytes:reason(1120):../ssl/record/rec_layer_s3.c:1599:SSL alert number 120`,
    };

    type Category = "ok" | "expired" | "not-yet-valid" | "hostname" | "incomplete-chain" | "self-signed" | "alpn" | "sni" | "version" | "client-cert" | "unknown";

    // Chiqishdan muammo turini aniqlang.
    // 1) "SSL alert number N" bor bo'lsa handshake yiqilgan: 120 alpn, 112 sni, 70 version, 116 va 48 client-cert, boshqasi unknown.
    // 2) Aks holda oxirgi tekshiruv natijasi hal qiladi: "Verification: OK" yoki "Verification error: ..." (yoki to'liq chiqishdagi
    //    "Verify return code: N"): 0 ok, 10 expired, 9 not-yet-valid, 62 hostname, 20 va 21 incomplete-chain, 18 va 19 self-signed.
    function classify(out: string): Category {
      // TODO
      return "unknown";
    }

    for (const [name, text] of Object.entries(samples)) console.log(name.padEnd(8), classify(text));

  solution: |
    // openssl s_client -brief chiqishlari (lokal serverlarga ulanib olingan)
    const samples = {
      expired: `depth=0 CN = old.example.com
    verify error:num=10:certificate has expired
    notAfter=Mar  1 00:00:00 2026 GMT
    notAfter=Mar  1 00:00:00 2026 GMT
    CONNECTION ESTABLISHED
    Protocol version: TLSv1.3
    Ciphersuite: TLS_AES_256_GCM_SHA384
    Peer certificate: CN = old.example.com
    Hash used: SHA256
    Signature type: ECDSA
    Verification error: certificate has expired
    Server Temp Key: X25519, 253 bits
    DONE`,
      alpn: `40278450F97F0000:error:0A000460:SSL routines:ssl3_read_bytes:reason(1120):../ssl/record/rec_layer_s3.c:1599:SSL alert number 120`,
    };

    type Category = "ok" | "expired" | "not-yet-valid" | "hostname" | "incomplete-chain" | "self-signed" | "alpn" | "sni" | "version" | "client-cert" | "unknown";

    function classify(out: string): Category {
      const alert = /SSL alert number (\d+)/.exec(out);
      if (alert) {
        const byAlert: Record<string, Category> = { "120": "alpn", "112": "sni", "70": "version", "116": "client-cert", "48": "client-cert" };
        return byAlert[alert[1]] ?? "unknown";
      }
      const byText: Record<string, number> = {
        "certificate has expired": 10,
        "certificate is not yet valid": 9,
        "hostname mismatch": 62,
        "unable to get local issuer certificate": 20,
        "unable to verify the first certificate": 21,
        "self-signed certificate": 18,
      };
      let code: number | null = null;
      for (const m of out.matchAll(/^(?:Verification error: (.*)|Verify return code: (\d+).*|Verification: OK)$/gm)) {
        if (m[2] !== undefined) code = Number(m[2]);
        else if (m[1] !== undefined) code = byText[m[1].trim()] ?? -1;
        else code = 0;
      }
      const byCode: Record<number, Category> = { 0: "ok", 10: "expired", 9: "not-yet-valid", 62: "hostname", 20: "incomplete-chain", 21: "incomplete-chain", 18: "self-signed", 19: "self-signed" };
      return code === null ? "unknown" : (byCode[code] ?? "unknown");
    }

    for (const [name, text] of Object.entries(samples)) console.log(name.padEnd(8), classify(text));
  solutionNotes: |
    - Ikki bosqich: avval alert (handshake uzilgan, sertifikat hukmi ahamiyatsiz), keyin tekshiruv hukmi. Alert bor chiqishda `Verification` qatori umuman bo'lmaydi, shuning uchun tartib muhim emas, lekin alert tekshiruvini birinchi qo'yish soddaroq.
    - Tekshiruv hukmi uchun `matchAll` bilan hamma mos qatorni yurib, **oxirgisini** olamiz: zanjir tekshiruvida `verify error:num=20`, keyin `21` kabi bir necha xato chop etiladi, yakuniy hukm `Verification error:` yoki `Verify return code:` da.
    - `-brief` rejimida faqat matn bor (`Verification error: certificate has expired`), to'liq rejimda esa raqam (`Verify return code: 10 (...)`). Ikkalasini ham raqamga keltirib, bitta jadvaldan (`byCode`) tur olamiz.
    - Hujum yuzasi emas, lekin amaliy nozik joy: `unable to get local issuer certificate` (20) va `unable to verify the first certificate` (21) ikkalasi ham bir sabab (zanjirdagi imzolovchi topilmadi, odatda intermediate yo'q), shuning uchun bitta tur.
  checklist:
    - "Alert raqami (`SSL alert number N`) birinchi tekshiriladi va to'g'ri turga o'tkaziladi"
    - "Bir nechta verify xatosi bo'lsa oxirgisi (yakuniy hukm) olinadi"
    - "`-brief` matn va to'liq `Verify return code` raqam formatlari ikkalasi ham ishlanadi"
    - "20 va 21, 18 va 19 kodlari bitta turga birlashtiriladi"
---

## Muammo

Chorshanba kuni ertalab bir nechta xizmatingiz bir vaqtda xato bermoqda. Node.js xizmatida `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, Java'dagi eski xizmatda "PKIX path building failed", Go'dagisida "x509: certificate signed by unknown authority", brauzerda esa hamma narsa ishlaydi. Jamoadagi eng tez "yechim": `rejectUnauthorized: false` yoki `curl -k`. Bu xatoni yashiradi, lekin yo'qotmaydi, xavfsizlik tekshiruvini esa o'chirib qo'yadi.

Xatolarning nomlari kutubxonadan kutubxonaga farq qiladi, lekin ularning hammasi bir xil kichik to'plamga tushadi: sertifikat muddati, sertifikat nomi, zanjirning to'liq emasligi, ishonchsiz CA, versiya yoki ALPN kelishuvi. Bu dars TLS ulanishini bir xil asbob bilan, mijoz kutubxonasidan mustaqil ravishda tekshirishni o'rgatadi: `openssl s_client`. Hamma xatolarni shu mashinada lokal serverlar bilan ataylab yaratib, real chiqishlarni o'qiymiz. Handshake'ning o'zi 86-darsda, sertifikat va zanjir validatsiyasi 87-darsda, SNI va ALPN 88-darsda.

## Asosiy g'oya

### Ikki xil xato: mijoz rad etdi yoki peer uzdi

Birinchi savol: TLS xatosi qayerda tug'ildi? Ikki variant bor.

1. **Mijoz sertifikatni rad etdi** (verify error). Handshake mexanik jihatdan to'g'ri o'tdi, server sertifikat yubordi, mijoz uni o'z ishonch to'plami bilan tekshirib, rad etdi: muddat, nom, zanjir, ishonch. Bu mijozga xos qaror: bitta server uchun brauzer qabul qilishi, Node esa rad etishi mumkin (ishonch to'plami va zanjirni to'ldirish usuli farq qiladi). Dalil: `verify error:num=N` qatorlari va oxirida `Verify return code`.
2. **Peer handshake'ni alert bilan uzdi.** Protokol darajasidagi kelishmovchilik: umumiy versiya yo'q (`protocol_version`), ALPN kesishmaydi (`no_application_protocol`), SNI tanilmadi (`unrecognized_name`), mijoz sertifikati kerak (`certificate_required`, `unknown_ca`). Dalil: `SSL alert number N`. Bu holda sertifikat bosqichiga yetmagan bo'lishi ham mumkin.

```mermaid
flowchart TD
    A["TLS ulanishi yiqildi"] --> B{"s_client chiqishida 'SSL alert number' bormi?"}
    B -- ha --> C["Peer uzdi: alert kodiga qarang (120 ALPN, 70 versiya, 112 SNI, 116/48 mijoz sertifikati)"]
    B -- yo'q --> D{"'Verify return code' / 'Verification error' nima?"}
    D -- "10 yoki 9" --> E["Muddat: notAfter / notBefore va soatlar"]
    D -- "20 yoki 21" --> F["Zanjir: server intermediate yubormayapti yoki CA ishonchli emas"]
    D -- "62" --> G["Nom: SAN ro'yxati va mijoz ulanayotgan nom"]
    D -- "18 yoki 19" --> H["O'z-o'zi imzolangan: ishonch to'plamiga qo'shing yoki haqiqiy CA ishlating"]
```

### s_client nima beradi

`openssl s_client -connect host:port` TLS mijozini ochadi, handshake'ni bajaradi va natijani chop etadi: server sertifikat zanjiri (`Certificate chain`), handshake xulosasi (versiya, cipher, o'qilgan/yozilgan baytlar) va tekshiruv natijasi. Tekshiruv paytida har zanjir elementi uchun `depth=N` va `verify error:num=...` qatorlari chop etiladi (ildizdan leaf'ga qarab, `depth=0` - leaf). Asosiy opsiyalar (openssl hujjati bo'yicha):

| Opsiya | Vazifasi |
| --- | --- |
| `-servername nom` | SNI qiymati (berilmasa va `-connect` DNS nomi bo'lsa, shundan olinadi; IP bo'lsa SNI yuborilmaydi) |
| `-CAfile fayl` | Ishonchli CA to'plami (ichki CA sinovlari uchun) |
| `-alpn h2,http/1.1` | ALPN ro'yxati |
| `-brief` | Qisqa chiqish: ulanish, versiya, peer sertifikat, tekshiruv natijasi |
| `-showcerts` | Server yuborgan hamma sertifikatlarni PEM ko'rinishida chiqaradi |
| `-verify_return_error` | Tekshiruv xatosida handshake'ni to'xtatadi |
| `-verify_hostname nom` | Sertifikat nomi mosligini tekshiradi (default tekshirmaydi) |
| `-attime unix_vaqt` | Tekshiruvni boshqa vaqtga nisbatan bajaradi |
| `-tls1_2`, `-tls1_3` | Versiyani cheklaydi |
| `-sess_out`, `-sess_in` | Session'ni saqlash va qayta ishlatish (89-dars) |

### Bitta muhim tuzoq

`s_client` diagnostika asbobi, shuning uchun u tekshiruv xatosida to'xtamaydi. U xatoni chop etadi va ulanishni davom ettiradi. `-brief` chiqishida `CONNECTION ESTABLISHED` va `Verification error: certificate has expired` yonma-yon turishi odatiy holat: haqiqiy mijoz bu yerda ulanishni uzadi. Ikkinchi tuzoq: `Verification: OK` nom mosligini bildirmaydi. Nom tekshiruvi alohida (`-verify_hostname`), brauzer va HTTP klientlar esa uni har doim bajaradi.

## Chuqurroq: xato raqamlari, zanjir va alert'lar

### Verify xatolari: OpenSSL raqami va Node kodi

Quyidagi jadvalda darsda yaratilgan beshta holatning OpenSSL raqami, matni va Node.js `tls` xato kodi (Node hujjatidagi "OpenSSL Error Codes" bo'limi bilan mos):

| `s_client` | Matn | Node.js kodi | Odatiy sabab | Tuzatish |
| --- | --- | --- | --- | --- |
| 10 | certificate has expired | `CERT_HAS_EXPIRED` | `notAfter` o'tgan, yangilash ishlamagan | Yangilash (90-dars), jarayonni qayta yuklash |
| 9 | certificate is not yet valid | `CERT_NOT_YET_VALID` | `notBefore` kelajakda yoki mijoz soati orqada | Soatlarni sinxronlash (NTP) |
| 62 | hostname mismatch | `ERR_TLS_CERT_ALTNAME_INVALID` | Nom `subjectAltName` ro'yxatida yo'q | To'g'ri nom bilan sertifikat, SNI/ingress sozlamasi |
| 20, 21 | unable to get local issuer certificate / unable to verify the first certificate | `UNABLE_TO_GET_ISSUER_CERT_LOCALLY` / `UNABLE_TO_VERIFY_LEAF_SIGNATURE` | Server intermediate yubormayapti yoki CA ishonch to'plamida yo'q | Serverda fullchain berish |
| 18 | self-signed certificate | `DEPTH_ZERO_SELF_SIGNED_CERT` | Leaf o'zi o'zini imzolagan va ishonchli ro'yxatda emas | Haqiqiy CA yoki CA'ni ishonch ro'yxatiga qo'shish |

20 va 21 ko'pincha ketma-ket chop etiladi: avval leaf'ning imzolovchisi topilmadi (20), keyin zanjir bir sertifikatdan iborat ekanligi uchun birinchi sertifikatni tekshirib bo'lmadi (21). Node faqat oxirgisini beradi, shuning uchun "UNABLE_TO_VERIFY_LEAF_SIGNATURE" ko'pincha "serverda intermediate yo'q" degani.

### Zanjir va depth

Validatsiya (RFC 5280, 6-bo'lim) leaf'dan boshlab har sertifikatning `issuer`ini keyingisining `subject`i bilan bog'laydi va ishonchli ildizga yetguncha davom etadi; yo'lning har sertifikati amal qilish muddati ichida bo'lishi kerak. Server `Certificate` xabarida leaf va undan keyingi intermediate'larni yuboradi; ildizni yuborish shart emas, chunki mijoz uni o'z to'plamidan oladi. Shuning uchun `depth=0` leaf, `depth=1` uni imzolagan intermediate, `depth=2` ildiz. Muddat xatosi zanjirning istalgan joyida bo'lishi mumkin: darsdagi `-attime` sinovida ildiz, intermediate va leaf hammasi `not yet valid` chiqdi, chunki sinov vaqti hammasidan oldin edi.

Yana bir nozik joy: ba'zi mijozlar yetishmayotgan intermediate'ni boshqa yo'l bilan topishga urinishi mumkin, boshqalari urinmaydi. Shuning uchun "brauzerda ishlaydi, Node yoki `curl`da yo'q" kutilmagan emas: server zanjirni to'liq bermasa, faqat ba'zi mijozlar uni "yamab" ishlatadi. Server zanjiri to'g'ri bo'lsa, farq yo'qoladi.

### Alert'lar

Peer uzgan holatda `s_client` `SSL alert number N` chop etadi. Alert'lar RFC 8446, 6-bo'limda: `level` (warning yoki fatal) va `description`. Handshake paytida server sertifikat ko'rsatmay uzishi mumkin, shuning uchun bunday alert ko'pincha shifrlanmagan record sifatida keladi va uni `tcpdump` bilan o'qish mumkin: `15 03 03 00 02 LL DD`, bu yerda `15` (21) - alert record turi, `00 02` - uzunlik, `LL` - daraja, `DD` - alert kodi. Muhim alert'lar: `protocol_version` (70), `unknown_ca` (48), `unrecognized_name` (112), `certificate_required` (116), `no_application_protocol` (120). OpenSSL 3.0 bayzi alert'larni (masalan 120) matn sifatida chop etmaydi, `reason(1120)` ko'rinishida beradi: raqamga qarang.

## Misol: xatolarni yaratib, o'qish

Hamma holat lokal `openssl s_server` va test CA (`Lab Root CA`, undan `Lab Issuing CA`, undan leaf) bilan yaratilgan. Muddati o'tgan sertifikat uchun `openssl ca -startdate 20260101000000Z -enddate 20260301000000Z` ishlatilgan (bu mashinada hozirgi sana 2026-12-15). Hamma holatda `s_client` bir xil komanda: `openssl s_client -connect 127.0.0.1:PORT -servername NOM -CAfile ca.pem -brief`.

### 1. Muddati o'tgan sertifikat

```text
depth=0 CN = old.example.com
verify error:num=10:certificate has expired
notAfter=Mar  1 00:00:00 2026 GMT
CONNECTION ESTABLISHED
Protocol version: TLSv1.3
Peer certificate: CN = old.example.com
Verification error: certificate has expired
```

(chiqishdan `notAfter` takroriy qatori, cipher va hash qatorlari tashlab ketilgan.) Xato bitta, depth 0: faqat leaf muddati o'tgan. `s_client` ulanishni baribir o'rnatdi. Skriptda tekshirish uchun: `openssl x509 -noout -checkend 0` sertifikat muddati tugagan bo'lsa 1 qaytaradi.

### 2. To'liq bo'lmagan zanjir

Server faqat leaf yubordi (`s_server -cert shop.example.com.pem`, intermediate'siz):

```text
depth=0 CN = shop.example.com
verify error:num=20:unable to get local issuer certificate
depth=0 CN = shop.example.com
verify error:num=21:unable to verify the first certificate
CONNECTION ESTABLISHED
Peer certificate: CN = shop.example.com
Verification error: unable to verify the first certificate
```

`-showcerts` zanjir tarkibini ko'rsatadi: server yuborgan sertifikatlar soni muammoning o'zi. Intermediate'siz server faqat bitta element beradi (`i:` imzolovchisi `Lab Issuing CA`, lekin u zanjirda yo'q). `-cert_chain int.pem` bilan to'g'rilangandan keyin:

```text
Certificate chain
 0 s:CN = shop.example.com
   i:CN = Lab Issuing CA
 1 s:CN = Lab Issuing CA
   i:CN = Lab Root CA
Verification: OK
```

Ildiz zanjirda yo'q: mijoz uni `-CAfile` dan oldi.

### 3. Noto'g'ri nom

Zanjir to'g'ri, lekin mijoz `cart.example.com` kutmoqda (`-verify_hostname`):

```text
depth=0 CN = shop.example.com
verify error:num=62:hostname mismatch
CONNECTION ESTABLISHED
Verification error: hostname mismatch
```

Xuddi shu holatda `-verify_hostname shop.example.com` bilan chiqish `Verification: OK` va `Verified peername: shop.example.com` bo'ldi. `-verify_hostname` bo'lmasa, nom mosligi umuman tekshirilmaydi.

### 4. O'z-o'zi imzolangan va hali boshlanmagan sertifikat

```text
depth=0 CN = dev.example.com
verify error:num=18:self-signed certificate
Verification error: self-signed certificate
```

Hali boshlanmagan sertifikatni simulyatsiya qilish uchun `-attime 1795000000` (2026-11-18, sertifikatlar yaratilishidan oldin) berildi:

```text
depth=2 CN = Lab Root CA
verify error:num=9:certificate is not yet valid
depth=1 CN = Lab Issuing CA
verify error:num=9:certificate is not yet valid
depth=0 CN = shop.example.com
verify error:num=9:certificate is not yet valid
Verification error: certificate is not yet valid
```

`depth=2` dan `depth=0` ga tartib: ildizdan leaf tomon.

### 5. Node.js'da xuddi shu holatlar

Xuddi shu serverlarga Node.js `tls.connect({ host: "127.0.0.1", port, servername, ca })` bilan ulanib, `error` hodisasidagi `e.code` chop etildi:

```text
expired           -> CERT_HAS_EXPIRED
incomplete chain  -> UNABLE_TO_VERIFY_LEAF_SIGNATURE
wrong name        -> ERR_TLS_CERT_ALTNAME_INVALID
self-signed       -> DEPTH_ZERO_SELF_SIGNED_CERT
ok                -> ulandi, authorized = true
```

Node'ning kodlari yuqoridagi jadvaldagi OpenSSL raqamlariga mos keladi. Node ilovada nom tekshiruvini (`checkServerIdentity`) avtomatik bajaradi: darsdagi "wrong name" holatida zanjir to'g'ri bo'lsa ham `ERR_TLS_CERT_ALTNAME_INVALID` chiqdi.

### 6. Alert'lar: ALPN, versiya, SNI

Server sozlamalari: ALPN faqat `http/1.1`; faqat TLS 1.2; SNI fatal rejimda (`-servername_fatal`). Mijoz tomondan `s_client` chiqishi:

```text
-alpn h2          ...:error:0A000460:SSL routines:ssl3_read_bytes:reason(1120):...:SSL alert number 120
-tls1_3           ...:error:0A00042E:SSL routines:ssl3_read_bytes:tlsv1 alert protocol version:...:SSL alert number 70
-servername zzz.example.org
                  ...:error:0A000458:SSL routines:ssl3_read_bytes:tlsv1 unrecognized name:...:SSL alert number 112
```

Uchala holatda `Verify return code` qatori yo'q: handshake sertifikat hukmigacha yetmadi. Server flight'ini `tcpdump -i lo -w al.pcap` bilan ushlab, TCP payload'ini `tshark -T fields -e tcp.payload` bilan olsak, har holatda server o'z javobida atigi 7 baytli alert record yuborgani ko'rinadi:

```text
15030300020278
15030300020246
15030300020270
```

Bu baytlarni laboratoriyada o'qiymiz:

```net run
// Haqiqiy alert record'lari (tcpdump -i lo): server handshake'ni plaintext alert bilan uzdi
const ALERT: Record<number, string> = {
  0: "close_notify", 10: "unexpected_message", 40: "handshake_failure", 42: "bad_certificate", 45: "certificate_expired",
  46: "certificate_unknown", 47: "illegal_parameter", 48: "unknown_ca", 70: "protocol_version", 109: "missing_extension",
  112: "unrecognized_name", 116: "certificate_required", 120: "no_application_protocol",
};
const wire: Record<string, string> = {
  "ALPN: mijoz h2, server http/1.1": "15 03 03 00 02 02 78",
  "TLS 1.3 so'radi, server faqat 1.2": "15 03 03 00 02 02 46",
  "SNI tanilmadi (fatal rejim)": "15 03 03 00 02 02 70",
};
for (const [name, hex] of Object.entries(wire)) {
  const rec = net.tls.records(net.hex(hex))[0];
  const level = rec.fragment[0] === 2 ? "fatal" : "warning";
  const desc = rec.fragment[1];
  console.log(name.padEnd(34), rec.typeName, rec.version, level, desc, ALERT[desc]);
}
```

```text
ALPN: mijoz h2, server http/1.1    alert TLS 1.2 fatal 120 no_application_protocol
TLS 1.3 so'radi, server faqat 1.2  alert TLS 1.2 fatal 70 protocol_version
SNI tanilmadi (fatal rejim)        alert TLS 1.2 fatal 112 unrecognized_name
```

Record turi `alert`, `legacy_record_version` "TLS 1.2" (0x0303), uzunlik 2: daraja 2 (fatal) va kod. Alert kodlari `s_client` raqamlari bilan mos: 120, 70, 112. Server handshake'ni boshqa hech narsa yubormasdan uzdi.

### Mashq: chiqishni tasniflash

Endi yuqoridagi qoidalarni funksiyaga aylantiring. Starter ikkita real chiqish bilan keladi, funksiya hozir `unknown` qaytaradi va testlardan yiqiladi.

```net run
// openssl s_client -brief chiqishlari (lokal serverlarga ulanib olingan)
const samples = {
  expired: `depth=0 CN = old.example.com
verify error:num=10:certificate has expired
notAfter=Mar  1 00:00:00 2026 GMT
notAfter=Mar  1 00:00:00 2026 GMT
CONNECTION ESTABLISHED
Protocol version: TLSv1.3
Ciphersuite: TLS_AES_256_GCM_SHA384
Peer certificate: CN = old.example.com
Hash used: SHA256
Signature type: ECDSA
Verification error: certificate has expired
Server Temp Key: X25519, 253 bits
DONE`,
  alpn: `40278450F97F0000:error:0A000460:SSL routines:ssl3_read_bytes:reason(1120):../ssl/record/rec_layer_s3.c:1599:SSL alert number 120`,
};

type Category = "ok" | "expired" | "not-yet-valid" | "hostname" | "incomplete-chain" | "self-signed" | "alpn" | "sni" | "version" | "client-cert" | "unknown";

// Chiqishdan muammo turini aniqlang.
// 1) "SSL alert number N" bor bo'lsa handshake yiqilgan: 120 alpn, 112 sni, 70 version, 116 va 48 client-cert, boshqasi unknown.
// 2) Aks holda oxirgi tekshiruv natijasi hal qiladi: "Verification: OK" yoki "Verification error: ..." (yoki to'liq chiqishdagi
//    "Verify return code: N"): 0 ok, 10 expired, 9 not-yet-valid, 62 hostname, 20 va 21 incomplete-chain, 18 va 19 self-signed.
function classify(out: string): Category {
  // TODO
  return "unknown";
}

for (const [name, text] of Object.entries(samples)) console.log(name.padEnd(8), classify(text));

```

```net test
const out = {
  chain: `depth=0 CN = shop.example.com
verify error:num=20:unable to get local issuer certificate
depth=0 CN = shop.example.com
verify error:num=21:unable to verify the first certificate
CONNECTION ESTABLISHED
Protocol version: TLSv1.3
Ciphersuite: TLS_AES_256_GCM_SHA384
Peer certificate: CN = shop.example.com
Hash used: SHA256
Signature type: ECDSA
Verification error: unable to verify the first certificate
Server Temp Key: X25519, 253 bits
DONE`,
  host: `depth=0 CN = shop.example.com
verify error:num=62:hostname mismatch
CONNECTION ESTABLISHED
Protocol version: TLSv1.3
Ciphersuite: TLS_AES_256_GCM_SHA384
Peer certificate: CN = shop.example.com
Hash used: SHA256
Signature type: ECDSA
Verification error: hostname mismatch
Server Temp Key: X25519, 253 bits
DONE`,
  self: `depth=0 CN = dev.example.com
verify error:num=18:self-signed certificate
CONNECTION ESTABLISHED
Protocol version: TLSv1.3
Ciphersuite: TLS_AES_256_GCM_SHA384
Peer certificate: CN = dev.example.com
Hash used: SHA256
Signature type: ECDSA
Verification error: self-signed certificate
Server Temp Key: X25519, 253 bits
DONE`,
  ok: `CONNECTION ESTABLISHED
Protocol version: TLSv1.3
Ciphersuite: TLS_AES_256_GCM_SHA384
Peer certificate: CN = shop.example.com
Hash used: SHA256
Signature type: ECDSA
Verification: OK
Verified peername: shop.example.com
Server Temp Key: X25519, 253 bits
DONE`,
  early: `depth=2 CN = Lab Root CA
verify error:num=9:certificate is not yet valid
notBefore=Dec 15 15:56:33 2026 GMT
notBefore=Dec 15 15:56:33 2026 GMT
depth=1 CN = Lab Issuing CA
verify error:num=9:certificate is not yet valid
notBefore=Dec 15 16:04:17 2026 GMT
notBefore=Dec 15 16:04:17 2026 GMT
depth=0 CN = shop.example.com
verify error:num=9:certificate is not yet valid
notBefore=Dec 15 16:04:17 2026 GMT
notBefore=Dec 15 16:04:17 2026 GMT
CONNECTION ESTABLISHED
Protocol version: TLSv1.3
Ciphersuite: TLS_AES_256_GCM_SHA384
Peer certificate: CN = shop.example.com
Hash used: SHA256
Signature type: ECDSA
Verification error: certificate is not yet valid
Server Temp Key: X25519, 253 bits
DONE`,
  sni: `40278450F97F0000:error:0A000458:SSL routines:ssl3_read_bytes:tlsv1 unrecognized name:../ssl/record/rec_layer_s3.c:1599:SSL alert number 112`,
  version: `40278450F97F0000:error:0A00042E:SSL routines:ssl3_read_bytes:tlsv1 alert protocol version:../ssl/record/rec_layer_s3.c:1599:SSL alert number 70`,
  full: "Verification error: certificate has expired\n    Verify return code: 10 (certificate has expired)\n    Verify return code: 10 (certificate has expired)",
};
check("tugagan sertifikat (starter'dagi real chiqish) expired", () => classify(samples.expired) === "expired");
check("ALPN mos kelmasligi (alert 120) alpn", () => classify(samples.alpn) === "alpn");
check("to'liq bo'lmagan zanjir (20 va 21 xatolari) incomplete-chain", () => classify(out.chain) === "incomplete-chain");
check("nom mos emas hostname, o'z-o'zi imzolangan self-signed", () => classify(out.host) === "hostname" && classify(out.self) === "self-signed");
check("alert 112 sni, alert 70 version", () => classify(out.sni) === "sni" && classify(out.version) === "version");
check("muvaffaqiyatli ulanish ok; hali boshlanmagan sertifikat not-yet-valid", () => classify(out.ok) === "ok" && classify(out.early) === "not-yet-valid");
check("to'liq (brief bo'lmagan) chiqishdagi Verify return code ham tushuniladi", () => classify(out.full) === "expired");

```

## Qachon qo'llamaslik kerak

- **Xatoni o'chirib "tuzatmang".** `curl -k`, `NODE_TLS_REJECT_UNAUTHORIZED=0` yoki `rejectUnauthorized: false` hamma tekshiruvni o'chiradi, shu jumladan haqiqiy hujumdan himoyani. Faqat sabab topilguncha, ajratilgan test muhitida.
- **`s_client` natijasi mijoz natijasi emas.** `s_client` o'zining OpenSSL versiyasi, o'zining ishonch to'plami va (`-CAfile` bermasangiz) tizim default yo'li bilan ishlaydi. Ilovangiz boshqa kutubxona, boshqa CA to'plami (konteyner ichidagi `ca-certificates`, Node'ning `ca` opsiyasi) ishlatishi mumkin: `s_client`da OK, ilovada xato bo'lishi tabiiy. Ilova ishlayotgan konteynerning ichidan tekshiring.
- **`Verification: OK` to'liq tasdiq emas.** Nom mosligi (`-verify_hostname`), muddatning yaqinligi va bekor qilish (revocation) holati alohida.
- **IP bilan sertifikatni tekshirmang.** SNI yuborilmaydi va default sertifikat chiqadi (88-dars): har doim `-servername` bering.
- **Alert'ni sertifikat muammosi deb o'ylamang.** 120, 70, 112 holatlarida sertifikatni almashtirish foyda bermaydi: ALPN, versiya yoki virtual host sozlamasini tuzating.
- **Private kalitlarni log va tiketga qo'ymang.** `-showcerts` faqat ochiq sertifikatlarni chiqaradi, `-keylogfile` esa sessiya sirlarini yozadi: ularni tashqariga bermang.

## Production'da

- **Tartib.** Avval tarmoq qatlami (DNS va TCP ulanishi: 99-dars), keyin `openssl s_client -connect IP:443 -servername NOM -brief`. Chiqishda alert bormi yoki `Verification`? Keyin `-showcerts` bilan zanjir tarkibi, `openssl x509 -noout -dates -subject -issuer -ext subjectAltName` bilan muddat va nomlar.
- **Zanjirni serverdan tekshiring, mijozdan emas.** `-showcerts` bilan serverning o'zi nechta sertifikat berayotganini ko'ring: Let's Encrypt-uslubidagi ACME klientida `cert.pem` o'rniga `fullchain.pem` ishlatilganmi (90-dars).
- **Muddat monitoringi.** `openssl x509 -noout -checkend SONIYA` yoki tashqaridan `s_client | x509 -enddate`. Darsda `old.example.com` uchun `-checkend 0` chiqishi `Certificate will expire` va chiqish kodi 1, yangi sertifikat uchun `Certificate will not expire` va 0.
- **Vaqtni simulyatsiya qiling.** `-attime` bilan "ertaga ham ishlaydimi" yoki "kecha yaratilgan sertifikat nega rad etilyapti" savoliga javob oling. Mijoz soatini tekshirish: konteyner va VM soatlari NTP bilan sinxron bo'lsin.
- **Alert'larni paketdan ko'ring.** `tshark -r f.pcap -Y "tls.record.content_type==21"` alert record'larini ajratadi; plaintext alert'lar (handshake boshida) to'g'ridan-to'g'ri o'qiladi, TLS 1.3 da handshake o'rtasidagi alert'lar shifrlangan bo'lishi mumkin va faqat server logida ko'rinadi.
- **Ilova xatosini xaritalang.** Node: `e.code` (`CERT_HAS_EXPIRED`, `UNABLE_TO_VERIFY_LEAF_SIGNATURE`, `ERR_TLS_CERT_ALTNAME_INVALID`), hujjat OpenSSL raqamlari bilan mos. Log'larda `e.code` ni saqlang, "socket hang up" kabi umumiy xabarlarga ishonmang.

## Xulosa

- TLS xatosi ikki turga bo'linadi: mijoz sertifikatni rad etdi (`verify error`, `Verify return code`) yoki peer alert bilan uzdi (`SSL alert number`). Birinchi qarorga qarab tur aniq bo'ladi.
- `s_client` xatoda to'xtamaydi: `CONNECTION ESTABLISHED` bilan birga `Verification error` ko'rinadi. `Verification: OK` esa nom mosligini kafolatlamaydi, buning uchun `-verify_hostname`.
- 10 muddati o'tgan, 9 hali boshlanmagan (soat yoki `notBefore`), 62 nom, 20 va 21 to'liq bo'lmagan zanjir (serverda fullchain yo'q), 18 o'z-o'zi imzolangan. Node kodlari shularga mos.
- Alert 120 (ALPN), 70 (versiya), 112 (SNI), 116 va 48 (mijoz sertifikati) handshake sertifikat hukmigacha uziladi, shuning uchun sertifikatni almashtirish yordam bermaydi. Handshake boshidagi alert 7 baytli ochiq record.
- Tekshiruvni o'chirish (`-k`, `rejectUnauthorized: false`) xatoni yo'q qilmaydi va himoyani olib tashlaydi: sababini toping.
- `-servername`, `-attime`, `-showcerts`, `x509 -checkend` bilan ulanishni va muddatni mijoz kutubxonasidan mustaqil takrorlash mumkin; ilova konteyneri ichida ham tekshiring.
