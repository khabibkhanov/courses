---
n: 84
slug: kripto
title: "Kriptografiya minimumi: AEAD, Diffie-Hellman, imzo"
summary: "TLS'ni tushunish uchun kerak bo'lgan kriptografiya: uch xavfsizlik xususiyati (maxfiylik, yaxlitlik, autentifikatsiya), AEAD (ChaCha20-Poly1305, AES-GCM), nonce'ni qayta ishlatishning oqibati, Diffie-Hellman va X25519 bilan kalit kelishuvi, forward secrecy, raqamli imzo va HKDF. Laboratoriyada kichik sonlarda Diffie-Hellman va uni sinab buzish, X25519 va ChaCha20-Poly1305 ning o'zimiz yozgan versiyasi openssl natijalari bilan solishtiriladi."
duration: 55
sources:
  - id: rfc8446
    note: "TLS 1.3 ning AEAD, (EC)DHE, imzo va HKDF'dan qanday foydalanishi: 4.2.3 imzo algoritmlari kodlari, 9.1 majburiy cipher suite va guruhlar, 7.1 HKDF-Expand-Label"
  - id: rfc5116
    note: "AEAD interfeysi (kalit, nonce, plaintext, associated data), nonce har chaqiriqda noyob bo'lishi shartligi, AES-GCM uchun nonce'ni qayta ishlatish oqibatlari (5.1.1)"
  - id: rfc7748
    note: "X25519 va X448: 32 baytli ochiq va maxfiy qiymatlar, ~128 bit xavfsizlik darajasi"
  - id: rfc5869
    note: "HKDF: Extract va Expand bosqichlari, T(n) = HMAC(PRK, T(n-1) | info | n) formulasi"
quiz:
  - q: "Servis har xabarni ChaCha20-Poly1305 bilan shifrlaydi, nonce sifatida xabar raqamini ishlatadi. Deploy'dan keyin hisoblagich 0 dan qayta boshlanib, bir xil kalit bilan ikki xil xabar bir xil nonce oldi. Hujumchi ikkala shifrmatnni ushlagan. Nima xavf ostida?"
    options:
      - "Hech narsa: shifrmatn tasodifiy ko'rinadi, ikkita shifrmatndan ma'lumot chiqarib bo'lmaydi"
      - "Faqat tag: autentifikatsiya buziladi, lekin maxfiylik saqlanadi"
      - "Ikkala xabarning maxfiyligi: shifrmatnlarni XOR qilish ochiq matnlarning XOR'ini beradi, bittasi ma'lum bo'lsa ikkinchisi ochiladi"
      - "Faqat kalitning o'zi: nonce takrorlansa kalit ochiladi"
    answer: 2
    explain: "ChaCha20 oqim shifri: shifrmatn = ochiq matn XOR keystream, keystream esa (kalit, nonce) ga bog'liq. Bir xil juft bir xil keystream beradi, shuning uchun c1 XOR c2 = p1 XOR p2 (laboratoriyada ko'rdik). Kalit ochilmaydi (to'rtinchi variant noto'g'ri), lekin maxfiylik yo'qoladi (birinchi va ikkinchi variantlar noto'g'ri). RFC 5116 har nonce kalit uchun noyob bo'lishini talab qiladi."
  - q: "Mijoz va server X25519 bilan kalit kelishdi, lekin serverning imzosi tekshirilmaydi. Yo'ldagi hujumchi (man-in-the-middle) nima qila oladi?"
    options:
      - "Mijoz bilan o'zi, server bilan o'zi alohida kalit kelishib, ikki tomon o'rtasida xabarlarni ochib o'qiydi va qayta shifrlaydi"
      - "Hech narsa: Diffie-Hellman maxfiy qiymatlarni uzatmaydi, shuning uchun hujum mumkin emas"
      - "Faqat trafikni to'xtatishi mumkin, o'qiy olmaydi, chunki umumiy sirni hisoblash uchun maxfiy qiymat kerak"
      - "Faqat tasodifiy bitlarni o'zgartira oladi, AEAD buni aniqlaydi"
    answer: 0
    explain: "Diffie-Hellman passiv tinglovchidan himoya qiladi, lekin ochiq qiymat kim tomonidan kelganini bilmaydi. Hujumchi ikki alohida DH o'tkazib, ikkala tomonga o'zini ko'rsatadi, AEAD ikkala bo'lakda ham muvaffaqiyatli ishlaydi. Shuning uchun TLS'da server ochiq qiymatni (handshake transcript'ini) imzolaydi va sertifikat bilan shaxsini isbotlaydi (86-87 darslar)."
  - q: "Brauzer serverning uzoq muddatli maxfiy kaliti o'g'irlangan bo'lsa ham, bir yil oldin yozib olingan TLS 1.3 trafigini o'qib bo'lmasligini ta'minlaydi. Bu qaysi xususiyat va u nimadan kelib chiqadi?"
    options:
      - "AEAD tag: har bir record'ni alohida tasdiqlaydi, shuning uchun eski trafik o'zgarmaydi"
      - "HKDF: kalitni tez-tez almashtiradi, shuning uchun eski kalitlar yo'qoladi"
      - "Sertifikat amal qilish muddati: eskirgan sertifikat bilan shifrlangan trafik ochilmaydi"
      - "Forward secrecy: har ulanishda vaqtincha (ephemeral) DH qiymatlari ishlatiladi va ular o'chiriladi; imzo kaliti faqat shaxsni isbotlaydi, trafik kalitini bermaydi"
    answer: 3
    explain: "Trafik kaliti serverning uzoq muddatli kalitidan emas, har ulanishdagi vaqtincha DH juftlaridan olinadi. Uzoq muddatli kalit faqat imzo uchun. Ephemeral qiymatlar ulanishdan keyin o'chiriladi, shuning uchun yozib olingan trafikni keyin ochib bo'lmaydi. HKDF kalitlarni hosil qiladi, lekin eski sirni yo'qotmaydi; sertifikat muddati bu bilan bog'liq emas."
  - q: "Laboratoriyada p = 2^24 atrofidagi sonda DH ni sinab buzish 11,7 mln qadam oldi, p ning bit uzunligi 12 dan 20 ga oshganda esa qadamlar 2865 dan 734001 gacha (256 baravar) o'sdi. Nega haqiqiy DH shu usulda hisoblanmaydigan 2048 bitli yoki elliptik egri chiziqli guruhlardan foydalanadi?"
    options:
      - "Katta p shifrlashni tezlashtiradi"
      - "Qadamlar soni bit uzunligi bilan eksponensial o'sadi, shuning uchun yetarli katta guruhda sinab ko'rish amalda imkonsiz; sinab ko'rishdan tezroq algoritmlar ham bor, shu sababli guruh yanada katta yoki elliptik egri chiziq tanlanadi"
      - "Katta p nonce'ni almashtiradi"
      - "Bit uzunligi qadamlarga ta'sir qilmaydi, 2048 bit faqat standart talabi"
    answer: 1
    explain: "Brute force qadamlari guruh o'lchamiga mutanosib, ya'ni har qo'shimcha bit uchun ikki baravar. Ammo sonlar maydonidagi DH uchun brute force dan tezroq algoritmlar mavjud, shuning uchun ffdhe2048 kabi katta guruhlar kerak; X25519 esa egri chiziqda ishlaydi va 32 baytlik kalit bilan ~128 bit darajani beradi (RFC 7748)."
  - q: "AEAD'ni ochishda tag mos kelmadi. Ilova nima qilishi kerak?"
    options:
      - "Ochilgan (ehtimol buzilgan) baytlarni log qilib, qolganini qayta ishlashda davom etish"
      - "Faqat tag'ni qayta hisoblab, ochilgan matnni qabul qilish"
      - "Hech qanday ochilgan matn bermaslik va xato qaytarish: RFC 5116 shuni talab qiladi, TLS'da bu ulanishni bad_record_mac alert bilan yopish demak"
      - "Xabarni qayta yuborishni so'rash va ulanishni ochiq qoldirish"
    answer: 2
    explain: "AEAD xato holatida qisman ochilgan ma'lumotni ham qaytarmasligi shart (RFC 5116 2.1). TLS tag xatosini ulanish darajasidagi xato deb hisoblaydi: tag mos kelmasa, kimdir baytlarni o'zgartirgan yoki kalit/nonce mos emas. Davom etish hujumchiga oracle beradi."
  - q: "Ikki servis HKDF bilan umumiy sirdan ikki xil kalit hosil qiladi: bittasi shifrlash uchun, ikkinchisi imzo uchun. Nega ular bir xil PRK va ikki xil info (masalan \"enc\" va \"mac\") ishlatadi?"
    options:
      - "Info qiymati kalitni qisqartiradi"
      - "Info nonce vazifasini bajaradi"
      - "Expand bosqichida info har chiqishga qo'shiladi, shuning uchun bir PRK dan bir-biriga bog'liq bo'lmagan bir nechta kalit olinadi (kontekstni ajratish)"
      - "Info PRK'ni tasodifiy qiladi, shuning uchun Extract kerak emas"
    answer: 2
    explain: "HKDF-Expand har blokni HMAC(PRK, T(n-1) | info | n) bilan hisoblaydi, shuning uchun turli info turli mustaqil kalit beradi. TLS 1.3 ham shu usulda 'key' va 'iv' etiketlari bilan bitta traffic secret'dan kalit va IV oladi (85-dars). Nonce emas; PRK esa Extract'dan keladi."
  - q: "Imzo va AEAD tag'ining asosiy farqi nima?"
    options:
      - "Tag ikki tomon bilishi mumkin bo'lgan umumiy kalit bilan hosil qilinadi: kalitga ega har kim uni yarata oladi. Imzoni faqat maxfiy kalit egasi yaratadi, ochiq kalit bilan esa istalgan kishi tekshiradi"
      - "Imzo shifrlaydi, tag esa shifrlamaydi"
      - "Imzo faqat TLS 1.2 da bor"
      - "Tag har doim imzodan uzunroq"
    answer: 0
    explain: "Tag simmetrik: mijoz ham, server ham uni yaratishi mumkin, shuning uchun u ikki tomon orasida 'kim yozgan' isbotini bermaydi. Imzo assimetrik: server maxfiy kalitini hech kimga bermaydi, mijoz ochiq kalit (sertifikatdan) bilan tekshiradi. Shu sababli TLS handshake'da CertificateVerify imzosi kerak."
task:
  title: "Diffie-Hellman kichik sonlarda"
  prompt: |
    `modpow`, `publicKey`, `shared` va `eavesdrop` funksiyalarini BigInt bilan yozing.

    - `modpow(base, exp, m)` - `(base ** exp) mod m` ni kvadratga ko'tarib ko'paytirish usulida hisoblaydi (daraja 2^127 bo'lsa ham ishlashi kerak).
    - `publicKey(g, priv, p)` - ochiq qiymat `g^priv mod p`; `shared(theirPub, myPriv, p)` - umumiy sir.
    - `eavesdrop(g, A, p)` - tinglovchi `g^x = A (mod p)` bo'ladigan eng kichik `x` ni 1, 2, 3 ... sinab topadi va `{ a, steps }` qaytaradi (`steps` - nechta ko'paytirish bajarildi).

    Testlar `p = 23` misolini, 2^127 - 1 moduli bilan Fermat tekshiruvini va boshqa p qiymatlarida ikki tomon sirining tengligini tekshiradi.
  lang: ts
  starter: |
    // Diffie-Hellman kichik sonlarda. Hamma sonlar BigInt.
    // modpow: (base ** exp) mod m ni katta darajani hosil qilmasdan hisoblang (kvadratga ko'tarib ko'paytirish).
    function modpow(base: bigint, exp: bigint, m: bigint): bigint {
      // TODO
      return 0n;
    }

    // Ochiq qiymat: g ** priv mod p
    function publicKey(g: bigint, priv: bigint, p: bigint): bigint {
      // TODO
      return 0n;
    }

    // Ikkala tomon bir xil sirni oladi: (boshqaning ochiq qiymati) ** (o'z maxfiy qiymati) mod p
    function shared(theirPub: bigint, myPriv: bigint, p: bigint): bigint {
      // TODO
      return 0n;
    }

    // Tinglovchi: A = g ** a mod p ma'lum, a ni 1, 2, 3, ... sinab topadi. Topilgan a va urinishlar sonini qaytaradi.
    function eavesdrop(g: bigint, A: bigint, p: bigint): { a: bigint; steps: number } {
      // TODO
      return { a: 0n, steps: 0 };
    }

    const p = 23n, g = 5n;
    const a = 6n, b = 15n;
    const A = publicKey(g, a, p), B = publicKey(g, b, p);
    console.log("A =", A, "B =", B);
    console.log("sirlar:", shared(B, a, p), shared(A, b, p));
    console.log("tinglovchi:", eavesdrop(g, A, p));
  solution: |
    // Diffie-Hellman kichik sonlarda. Hamma sonlar BigInt.
    // modpow: (base ** exp) mod m ni katta darajani hosil qilmasdan hisoblang (kvadratga ko'tarib ko'paytirish).
    function modpow(base: bigint, exp: bigint, m: bigint): bigint {
      let result = 1n;
      base %= m;
      while (exp > 0n) {
        if (exp & 1n) result = (result * base) % m;
        base = (base * base) % m;
        exp >>= 1n;
      }
      return result;
    }

    // Ochiq qiymat: g ** priv mod p
    function publicKey(g: bigint, priv: bigint, p: bigint): bigint {
      return modpow(g, priv, p);
    }

    // Ikkala tomon bir xil sirni oladi: (boshqaning ochiq qiymati) ** (o'z maxfiy qiymati) mod p
    function shared(theirPub: bigint, myPriv: bigint, p: bigint): bigint {
      return modpow(theirPub, myPriv, p);
    }

    // Tinglovchi: A = g ** a mod p ma'lum, a ni 1, 2, 3, ... sinab topadi. Topilgan a va urinishlar sonini qaytaradi.
    function eavesdrop(g: bigint, A: bigint, p: bigint): { a: bigint; steps: number } {
      let x = 1n;
      for (let steps = 1; steps < p; steps++) {
        x = (x * g) % p;
        if (x === A) return { a: BigInt(steps), steps };
      }
      throw new Error("topilmadi");
    }

    const p = 23n, g = 5n;
    const a = 6n, b = 15n;
    const A = publicKey(g, a, p), B = publicKey(g, b, p);
    console.log("A =", A, "B =", B);
    console.log("sirlar:", shared(B, a, p), shared(A, b, p));
    console.log("tinglovchi:", eavesdrop(g, A, p));
  solutionNotes: |
    - `modpow` daraja bitlari bo'yicha yuradi: joriy bit 1 bo'lsa natijaga `base` ko'paytiriladi, har qadamda `base` kvadratga ko'tariladi. Oraliq qiymatlar har doim `m` dan kichik, shuning uchun `5^(2^127)` kabi son hech qachon hosil bo'lmaydi.
    - DH ning o'zi uchta chaqiriq: `publicKey` ikki marta, `shared` ikki marta. Ikkala sir `g^(ab) mod p` ga teng, chunki `(g^a)^b = (g^b)^a`.
    - `eavesdrop` brute force: `g` ni ketma-ket ko'paytirib `A` ni kutadi. `steps` guruhdagi `g` tartibidan oshmaydi, shuning uchun `p = 23, g = 5` da 6 qadam.
    - Nozik joy: `eavesdrop` smallest `x` ni topadi, `a` ning o'zini emas; DH sirini hisoblash uchun ikkalasi ham yetadi, chunki `g^x = g^a`.
  checklist:
    - "modpow oraliq qiymatlarni har qadamda mod m ga keltiradi"
    - "ikki tomonning umumiy siri bir xil"
    - "eavesdrop eng kichik daraja va qadamlar sonini qaytaradi"
    - "kichik va katta modullarda (2^127 - 1) ishlaydi"
---

## Muammo

Mobil ilovangiz to'lov so'rovini API gateway'ga yuboradi. So'rov kafe Wi-Fi'idan, provayder tarmog'idan va bir necha router'dan o'tadi; ularning har biri paketni ko'ra oladi, o'zgartira oladi yoki o'zinikini qo'sha oladi. Siz uchta savolga javob berishingiz kerak: karta raqamini yo'ldagi hech kim o'qiy olmaydimi, so'rovning bitta bayti ham jimgina o'zgartirilmaganmi, va javob aynan sizning serveringizdan keladimi?

Buning ustiga ikkita cheklov bor. Mijoz va server oldin hech uchrashmagan, shuning uchun umumiy maxfiy kalit yo'q. Kalitni oddiy kanal orqali yuborib bo'lmaydi, chunki kanalni hamma tinglaydi. Va shifrlash o'zi yetmaydi: shifrlangan, lekin autentifikatsiya qilinmagan ma'lumotni hujumchi bit-bit o'zgartira oladi va qabul qiluvchi buni sezmaydi.

TLS handshake'ini (86-dars) va record'larni (85-dars) o'qishdan oldin, uning ostidagi to'rtta qurilish bloki kerak: AEAD (shifrlash va yaxlitlik birga), Diffie-Hellman (umumiy kalitni ochiq kanalda kelishish), imzo (kim bilan gaplashayotganingni bilish) va HKDF (bitta sirdan ko'p kalit olish). Bu darsda ularning har birini kichik laboratoriya bilan ko'ramiz.

## Asosiy g'oya

### Uch xususiyat

Xavfsiz kanal uchta xususiyatni talab qiladi:

- **Maxfiylik** (confidentiality): yo'ldagi kuzatuvchi mazmunni o'qiy olmaydi.
- **Yaxlitlik** (integrity): baytlar o'zgartirilgan bo'lsa, qabul qiluvchi buni aniqlaydi.
- **Autentifikatsiya** (authentication): qabul qiluvchi xabar kimdan kelganini biladi.

Birinchisini shifrlash beradi. Ikkinchisini autentifikatsiya kodi (MAC) beradi. Zamonaviy protokollar ikkalasini bitta amalda birlashtiradi, bu AEAD. Uchinchisi, ya'ni "bu server aynan shu domenniki" degan tasdiq, simmetrik kalit bilan hal bo'lmaydi: u imzo va sertifikat orqali hal qilinadi (87-dars).

### AEAD: shifrlash va yaxlitlik bir amalda

AEAD (authenticated encryption with associated data) RFC 5116 da bitta interfeys sifatida ta'riflangan. Kirishlar: maxfiy kalit `K`, nonce `N`, ochiq matn `P` va qo'shimcha ma'lumot `A` (associated data). Chiqish: shifrmatn, ya'ni `P` ning shifrlangan ko'rinishi va oxiriga yopishtirilgan authentication tag. `A` shifrlanmaydi, lekin tag'ga kiradi: unga header kabi ochiq ko'rinishi kerak, lekin o'zgartirilmasligi shart bo'lgan narsalar qo'yiladi. Ochishda tag mos kelmasa, natija xato bo'ladi va qisman ochilgan ma'lumot qaytarilmaydi.

TLS 1.3 da uch AEAD cipher suite bor: `TLS_AES_128_GCM_SHA256`, `TLS_AES_256_GCM_SHA384` va `TLS_CHACHA20_POLY1305_SHA256` (RFC 8446 9.1: birinchisi majburiy, qolgan ikkitasi tavsiya etiladi). AES-GCM tezligi protsessordagi AES buyruqlariga tayanadi, ChaCha20-Poly1305 esa faqat qo'shish, XOR va aylantirishdan iborat, shuning uchun AES apparat tezlatgichi bo'lmagan qurilmalarda (eski telefonlar, ayrim IoT) qulay.

### Nonce: har juft (kalit, nonce) bir marta

Nonce maxfiy emas, lekin **har kalit uchun noyob** bo'lishi shart (RFC 5116 2.1). Sabab oddiy. Oqim shifrida shifrmatn = ochiq matn XOR keystream, keystream esa faqat (kalit, nonce) ga bog'liq. Nonce takrorlansa, ikkala xabar bir xil keystream bilan shifrlanadi va ikki shifrmatnning XOR'i ikki ochiq matnning XOR'iga teng bo'ladi. Laboratoriyada buni ko'rasiz. AES-GCM da oqibat yanada og'ir: RFC 5116 5.1.1 nonce takrorlanishi nafaqat maxfiylikni, balki shu kalit bilan berilgan barcha autentifikatsiya va yaxlitlik himoyasini ham buzishini aytadi.

Amalda nonce hisoblagichdan olinadi (TLS shunday qiladi, 85-dars) yoki tasodifiy tanlanadi; tasodifiy tanlashda to'qnashuv ehtimoli xabarlar soni bilan o'sadi, shuning uchun juda ko'p xabar yuboriladigan kalitlarda hisoblagich yaxshiroq.

### Diffie-Hellman: ochiq kanalda umumiy sir

Diffie-Hellman (DH) g'oyasi: ikki tomon har biri maxfiy son tanlaydi, undan ochiq qiymat hosil qiladi, ochiq qiymatlarni almashadi va ikkalasi bir xil umumiy sirni hisoblaydi. Tinglovchi ikkala ochiq qiymatni ko'radi, lekin sirni hisoblay olmaydi, chunki ochiq qiymatdan maxfiy sonni topish (discrete logarithm masalasi) qiyin.

Sonlar maydonida: umumiy `p` va `g`, Alisa `a` tanlab `A = g^a mod p` yuboradi, Bobur `b` tanlab `B = g^b mod p` yuboradi. Alisa `B^a`, Bobur `A^b` ni hisoblaydi: ikkalasi `g^(ab) mod p`. Ikkala yo'nalishda oraliq qiymat `p` dan kichik qoladi, chunki `mod p` har qadamda qo'llanadi.

Elliptik egri chiziqdagi variant (ECDH) shu g'oyaning o'zi, lekin ko'paytirish o'rniga nuqta qo'shish ishlatiladi va kalitlar ancha qisqa. **X25519** (RFC 7748) Curve25519 egri chizig'ida ishlaydi: maxfiy va ochiq qiymat har biri 32 bayt, xavfsizlik darajasi ~128 bit deb baholanadi. TLS 1.3 handshake'ida ClientHello'dagi `key_share` shu ochiq qiymatni tashiydi (86-dars).

### Forward secrecy

Agar server har ulanishda yangi (ephemeral) DH juftini tanlasa va ulanishdan keyin maxfiy qiymatni o'chirsa, trafikni keyinroq ochib bo'lmaydi: serverning uzoq muddatli kaliti o'g'irlansa ham, eski ulanishlar kalitlari u kalitdan olinmagan. Bu **forward secrecy**. TLS 1.3 da (EC)DHE majburiy shaklga kirgan; sertifikatdagi kalit faqat imzo uchun.

### Imzo: DH ni shaxs bilan bog'lash

DH passiv tinglovchidan himoya qiladi, lekin ochiq qiymat kimdan kelganini bilmaydi. Yo'ldagi faol hujumchi (man-in-the-middle) mijoz bilan o'zi, server bilan o'zi alohida DH o'tkazib, o'rtada turib hamma narsani ochishi mumkin. Buning oldini olish uchun server o'z ochiq qiymatini (aniqrog'i handshake transcript'ini) **raqamli imzo** bilan imzolaydi. Imzo maxfiy kalit egasi tomonidan yaratiladi va ochiq kalit bilan istalgan kishi tekshiradi. TLS 1.3 da imzo algoritmlari kodlangan: masalan `ecdsa_secp256r1_sha256` 0x0403, `rsa_pss_rsae_sha256` 0x0804, `ed25519` 0x0807 (RFC 8446 4.2.3). Ochiq kalit esa sertifikatdan olinadi va u kimniki ekanini sertifikat zanjiri tasdiqlaydi (87-dars).

### Hash va HKDF

DH natijasi (masalan 32 bayt X25519 siri) bir tekis tasodifiy kalit emas va unda ham shifrlash, ham IV, ham Finished tekshiruvi uchun alohida kalit kerak. **HKDF** (RFC 5869) ikki bosqichda ishlaydi: `Extract(salt, IKM) = HMAC(salt, IKM)` kirishni bir tekis kalit (PRK) ga aylantiradi, `Expand(PRK, info, L)` esa `T(n) = HMAC(PRK, T(n-1) | info | n)` bloklarini ketma-ket hosil qilib, istalgan uzunlikdagi chiqish beradi. Turli `info` turli mustaqil kalit beradi. TLS 1.3 shu mexanizmga `HKDF-Expand-Label` o'rami bilan tayanadi (85-darsda ishlatamiz).

## Chuqurroq: AEAD va DH ichida

### ChaCha20-Poly1305 tuzilishi

ChaCha20 kalit (32 bayt) va nonce (12 bayt) va blok hisoblagichidan 64 baytlik keystream bloklari hosil qiladi. Blok 0 dan 32 bayt Poly1305 bir martalik kaliti bo'ladi, shifrlash 1-blokdan boshlanadi. Poly1305 esa `AAD | pad | shifrmatn | pad | uzunliklar` ni 130 bitli modul bo'yicha polinom sifatida baholab, 16 baytlik tag beradi. Shuning uchun tag shifrmatnni va AAD'ni qamraydi. Laboratoriyadagi kod aynan shu tartibni bajaradi va `cryptography` kutubxonasi natijasi bilan bayt-bayt mos keladi (pastda).

AES-GCM'da ham tag shifrmatn va AAD'ni qamraydi, kalit uzunligi esa 16 yoki 32 bayt. Ikkala algoritmda nonce 12 bayt, tag 16 bayt (AEAD_AES_128_GCM uchun RFC 5116 5.1; ChaCha20-Poly1305 uchun RFC 8439 da `K_LEN` 32, `N_MIN = N_MAX = 12`). Ya'ni har AEAD shifrmatni ochiq matndan 16 bayt uzun.

### X25519 ichida

RFC 7748 bo'yicha X25519 maxfiy 32 baytni "clamp" qiladi: eng quyi 3 bit nolga, eng yuqori bit nolga, keyingi bit birga o'rnatiladi. Keyin Montgomery ladder bilan `u` koordinatani maxfiy songa ko'paytiradi. Natija ham 32 bayt. Ladder har bit uchun bir xil amallar ketma-ketligini bajaradi, bu vaqt bo'yicha yon kanalga qarshi. Laboratoriyada BigInt bilan yozilgan variant ishlaydi, lekin u vaqt bo'yicha xavfsiz emas: production'da faqat OpenSSL, Node `crypto` yoki shunga o'xshash tekshirilgan kutubxonadan foydalaning.

### Nega "o'zimiz yozamiz" yomon g'oya

Algoritmning o'zi matematikada xavfsiz bo'lishi yetarli emas. Real zaifliklar odatda joyi boshqa: nonce takrori, tag'ni xatoda baribir qaytarish, taqqoslashda vaqt farqi, tasodifiy sonning kuchsizligi. Shuning uchun bu darsdagi kod o'quv uchun, ilovada esa tayyor TLS yoki `crypto` modulining yuqori darajadagi API'si ishlatiladi.

## Misol: laboratoriyada

### Kichik sonlarda DH va uni sinab buzish

Birinchi blok klassik `p = 23, g = 5` misolini hisoblaydi, keyin tinglovchi `a` ni 1, 2, 3 ... sinab topishi uchun nechta qadam kerakligini 12, 20 va 24 bitli `p` uchun sanaydi.

```net run
// 1) Klassik misol: p = 23, g = 5. Alisa a = 6, Bobur b = 15 tanlaydi.
const p = 23n, g = 5n;
function modpow(base: bigint, exp: bigint, m: bigint): bigint {
  let r = 1n;
  base %= m;
  while (exp > 0n) {
    if (exp & 1n) r = (r * base) % m;
    base = (base * base) % m;
    exp >>= 1n;
  }
  return r;
}
const a = 6n, b = 15n;
const A = modpow(g, a, p), B = modpow(g, b, p);
console.log(`A = g^a mod p = ${A}  (kanalga chiqadi)`);
console.log(`B = g^b mod p = ${B}  (kanalga chiqadi)`);
console.log(`Alisa: B^a mod p = ${modpow(B, a, p)}   Bobur: A^b mod p = ${modpow(A, b, p)}`);

// 2) Tinglovchi p, g, A, B ni biladi. a ni topish uchun 1, 2, 3, ... ni sinaydi: p kattalashgani sari qadamlar soni o'sadi.
function isPrime(n: number) {
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return n > 1;
}
function stepsToBreak(P: number, G: number, secret: number) {
  let target = Number(modpow(BigInt(G), BigInt(secret), BigInt(P)));
  let x = 1, steps = 0;
  do { x = (x * G) % P; steps++; } while (x !== target);
  return steps;
}
const rows = [];
for (const bits of [12, 20, 24]) {
  let P = 2 ** bits - 1;
  while (!isPrime(P)) P--;
  const secret = Math.floor(P * 0.7);
  rows.push({ bit: bits, p: P, maxfiy_a: secret, qadamlar: stepsToBreak(P, 5, secret) });
}
net.table(rows);
```

```text
A = g^a mod p = 8  (kanalga chiqadi)
B = g^b mod p = 19  (kanalga chiqadi)
Alisa: B^a mod p = 2   Bobur: A^b mod p = 2
 bit | p        | maxfiy_a | qadamlar
-----+----------+----------+----------
 12  | 4093     | 2865     | 2865
 20  | 1048573  | 734001   | 734001
 24  | 16777213 | 11744049 | 11744049
```

Alisa va Bobur ikkalasi `2` ni oldi, kanalda esa faqat `8` va `19` o'tdi. Jadvalda qadamlar `p` ning bit uzunligi 8 bit oshganda 256 baravar o'sadi (2865, 734001, 11744049 atrofida). Bu brute force uchun guruh o'lchamiga mutanosib o'sish. 2048 bitli guruhda yoki 255 bitli egri chiziqda bu qadamlar soni sanab bo'lmaydigan darajaga yetadi, shuning uchun TLS'dagi guruhlar (`ffdhe2048`, `x25519`, `secp256r1`) shunday tanlanadi. Eslatma: sonlar maydonidagi DH uchun brute force dan tezroq algoritmlar mavjud, shuning uchun u yerda guruh egri chiziqdan ancha katta olinadi.

### X25519: openssl bilan solishtirish

Ikki X25519 juftini openssl yaratdi va umumiy sirni hisobladi:

```bash
openssl genpkey -algorithm X25519 -out a.pem
openssl genpkey -algorithm X25519 -out b.pem
openssl pkey -in a.pem -pubout -out a.pub
openssl pkey -in b.pem -pubout -out b.pub
openssl pkeyutl -derive -inkey a.pem -peerkey b.pub | od -An -tx1 -v | tr -d ' \n'
```

```text
d3cb7010da08341a7096329b7f5c69d0ab41d5255ecea3337b60515ed981d84f
```

Xuddi shu ikki maxfiy qiymatni (`openssl pkey -in a.pem -text -noout` dan olingan xom 32 bayt) o'zimiz yozgan X25519 ga beramiz:

```net run
// X25519 (RFC 7748) BigInt bilan. Kalitlar openssl genpkey -algorithm X25519 bilan yaratilgan (xom 32 bayt).
const P = (1n << 255n) - 19n;
const A24 = 121665n;
const mod = (a: bigint) => ((a % P) + P) % P;
function powmod(b: bigint, e: bigint, m: bigint): bigint {
  let r = 1n; b %= m;
  while (e > 0n) { if (e & 1n) r = (r * b) % m; b = (b * b) % m; e >>= 1n; }
  return r;
}
function decodeLE(b: Uint8Array): bigint { let n = 0n; for (let i = b.length - 1; i >= 0; i--) n = (n << 8n) | BigInt(b[i]); return n; }
function x25519(k: Uint8Array, u: Uint8Array): Uint8Array {
  const kk = Uint8Array.from(k);
  kk[0] &= 248; kk[31] &= 127; kk[31] |= 64;
  const scalar = decodeLE(kk);
  const x1 = decodeLE(u) & ((1n << 255n) - 1n);
  let x2 = 1n, z2 = 0n, x3 = x1, z3 = 1n, swap = 0n;
  for (let t = 254n; t >= 0n; t--) {
    const kt = (scalar >> t) & 1n;
    swap ^= kt;
    if (swap) { [x2, x3] = [x3, x2]; [z2, z3] = [z3, z2]; }
    swap = kt;
    const A = mod(x2 + z2), AA = mod(A * A), B = mod(x2 - z2), BB = mod(B * B), E = mod(AA - BB);
    const C = mod(x3 + z3), D = mod(x3 - z3), DA = mod(D * A), CB = mod(C * B);
    x3 = mod((DA + CB) ** 2n); z3 = mod(x1 * mod((DA - CB) ** 2n));
    x2 = mod(AA * BB); z2 = mod(E * (AA + A24 * E));
  }
  if (swap) { [x2, x3] = [x3, x2]; [z2, z3] = [z3, z2]; }
  const r = mod(x2 * powmod(z2, P - 2n, P));
  const out = new Uint8Array(32);
  let v = r;
  for (let i = 0; i < 32; i++) { out[i] = Number(v & 0xffn); v >>= 8n; }
  return out;
}
const base = new Uint8Array(32);
base[0] = 9; // asosiy nuqta: u = 9
const alisaPriv = net.hex("d03ded7866a00de7c0ecfebe8d14c761e54fa5ac4a654f005e766567787d0278");
const boburPriv = net.hex("30aceb1f315fdcb59f2c796efdc132b0bd80263b987feeedb2b65b901d181e41");
const alisaPub = x25519(alisaPriv, base);
const boburPub = x25519(boburPriv, base);
console.log("Alisa ochiq:", net.toHex(alisaPub, ""));
console.log("Bobur ochiq:", net.toHex(boburPub, ""));
console.log("Alisa sir  :", net.toHex(x25519(alisaPriv, boburPub), ""));
console.log("Bobur sir  :", net.toHex(x25519(boburPriv, alisaPub), ""));
```

```text
Alisa ochiq: 1ba869691dc5c2602a2b4099151b908da1c61631b534b8ba7ad39e78f1f8fd72
Bobur ochiq: d86800da1a61dbd8e01f1bae99f6055771e2b4d38876ae940f4a124efd54ec2b
Alisa sir  : d3cb7010da08341a7096329b7f5c69d0ab41d5255ecea3337b60515ed981d84f
Bobur sir  : d3cb7010da08341a7096329b7f5c69d0ab41d5255ecea3337b60515ed981d84f
```

Ochiq qiymatlar (`pubout` ning oxirgi 32 bayti) va umumiy sir openssl bilan bir xil: `d3cb7010...d84f`. Ya'ni DH ning ikkala tomoni haqiqatan bir xil sirga keladi va bizning ladder RFC 7748 ni to'g'ri bajaradi.

### AEAD: tag, nonce va uning oqibati

ChaCha20-Poly1305 ni noldan yozdik. Blok seal/open, keyin to'rtta tajriba: bitta bit o'zgarishi, AAD o'zgarishi, noto'g'ri nonce va bir nonce bilan ikki xabar.

```net run
// ChaCha20-Poly1305 (AEAD_CHACHA20_POLY1305): o'quv uchun, vaqt bo'yicha xavfsiz emas.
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

// ---- Sinov ----
const key = net.hex("000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f");
const nonce = net.hex("000000000000000000000001");
const aad = net.fromAscii("hdr");
const msg = net.fromAscii("tolov: 120000 UZS");

const boxed = seal(key, nonce, aad, msg);
console.log("seal  :", net.toHex(boxed, ""));
console.log("uzunlik:", msg.length, "->", boxed.length, "(+16 bayt tag)");
console.log("open  :", net.ascii(open(key, nonce, aad, boxed)!));

const flipped = Uint8Array.from(boxed);
flipped[9] ^= 0x01; // shifrmatndagi bitta bit
console.log("1 bit o'zgardi        :", open(key, nonce, aad, flipped) === null ? "rad etildi" : "qabul qilindi");
console.log("AAD o'zgardi (hdr->hdt):", open(key, nonce, net.fromAscii("hdt"), boxed) === null ? "rad etildi" : "qabul qilindi");
console.log("nonce o'zgardi        :", open(key, net.hex("000000000000000000000002"), aad, boxed) === null ? "rad etildi" : "qabul qilindi");

// Nonce bir xil kalit bilan ikki marta ishlatilsa:
const p1 = net.fromAscii("karta: 8600123412341234");
const p2 = net.fromAscii("summa: 000000000500000.");
const c1 = seal(key, nonce, aad, p1).slice(0, p1.length);
const c2 = seal(key, nonce, aad, p2).slice(0, p2.length);
const xorC = c1.map((v, i) => v ^ c2[i]);
const xorP = p1.map((v, i) => v ^ p2[i]);
console.log("c1 ^ c2 == p1 ^ p2   :", net.toHex(xorC, "") === net.toHex(xorP, ""));
const recovered = xorC.map((v, i) => v ^ p1[i]); // p1 ma'lum bo'lsa p2 ochiladi
console.log("p2 tiklandi          :", net.ascii(recovered));
```

```text
seal  : 1d3310b64730984b1f414e1f8334424843193d5c0e570cfff43a63d925fddee7e4
uzunlik: 17 -> 33 (+16 bayt tag)
open  : tolov: 120000 UZS
1 bit o'zgardi        : rad etildi
AAD o'zgardi (hdr->hdt): rad etildi
nonce o'zgardi        : rad etildi
c1 ^ c2 == p1 ^ p2   : true
p2 tiklandi          : summa: 000000000500000.
```

Bir xil kirish bilan `cryptography` kutubxonasining ChaCha20-Poly1305 natijasi:

```bash
python3 -c "
from cryptography.hazmat.primitives.ciphers.aead import ChaCha20Poly1305
print(ChaCha20Poly1305(bytes(range(32))).encrypt(bytes(11)+b'\x01', b'tolov: 120000 UZS', b'hdr').hex())"
```

```text
1d3310b64730984b1f414e1f8334424843193d5c0e570cfff43a63d925fddee7e4
```

Ikkala hex mos. Natijalarni o'qing: shifrmatn ochiq matndan 16 bayt uzun (17 dan 33 gacha), bitta bit, AAD yoki nonce o'zgarishi tag'ni buzadi va `open` hech narsa qaytarmaydi. Oxirgi ikki qator esa nonce takrorlanishining narxi: bir xil (kalit, nonce) bilan shifrlangan ikki xabarning shifrmatn XOR'i ochiq matn XOR'iga teng, bitta xabar ma'lum bo'lsa ikkinchisi to'liq tiklanadi (oqim shifrida bu "known plaintext": masalan karta raqami formati oldindan ma'lum).

### Imzo: openssl bilan

Ed25519 imzosi 64 bayt. Xabar o'zgarsa imzo tekshiruvi yiqiladi:

```bash
openssl pkeyutl -sign -inkey ed.key -rawin -in msg.txt -out msg.sig
openssl pkeyutl -verify -pubin -inkey ed.pub -rawin -in msg.txt -sigfile msg.sig
openssl pkeyutl -verify -pubin -inkey ed.pub -rawin -in msg2.txt -sigfile msg.sig
```

```text
Signature Verified Successfully
Signature Verification Failure
```

`msg.txt` ichida `tolov: 120000 UZS`, `msg2.txt` da `tolov: 920000 UZS` bor. Imzo yaratish uchun `ed.key` kerak, tekshirish uchun faqat `ed.pub`: shu asimmetriya sertifikatning ma'nosi.

### HKDF: openssl bilan

RFC 5869 ning birinchi test vektori (SHA-256, 22 baytli `0x0b` kalit, 13 baytli salt, 10 baytli info, 42 bayt chiqish) openssl'da:

```bash
openssl kdf -keylen 42 -kdfopt digest:SHA256 \
  -kdfopt hexkey:0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b0b \
  -kdfopt hexsalt:000102030405060708090a0b0c \
  -kdfopt hexinfo:f0f1f2f3f4f5f6f7f8f9 -binary HKDF | od -An -tx1 -v | tr -d ' \n'
```

```text
3cb25f25faacd57a90434f64d0362f2a2d2d0a90cf1a5a4c5db02d56ecc4c5bf34007208d5b887185865
```

Bu qiymat RFC 5869 dagi test vektordagi `OKM` bilan bir xil.

### Mashq: Diffie-Hellman kichik sonlarda

`modpow`, `publicKey`, `shared` va `eavesdrop` ni yozing. Starter xatosiz ishlaydi, lekin hamma narsani 0 qaytaradi.

```net run
// Diffie-Hellman kichik sonlarda. Hamma sonlar BigInt.
// modpow: (base ** exp) mod m ni katta darajani hosil qilmasdan hisoblang (kvadratga ko'tarib ko'paytirish).
function modpow(base: bigint, exp: bigint, m: bigint): bigint {
  // TODO
  return 0n;
}

// Ochiq qiymat: g ** priv mod p
function publicKey(g: bigint, priv: bigint, p: bigint): bigint {
  // TODO
  return 0n;
}

// Ikkala tomon bir xil sirni oladi: (boshqaning ochiq qiymati) ** (o'z maxfiy qiymati) mod p
function shared(theirPub: bigint, myPriv: bigint, p: bigint): bigint {
  // TODO
  return 0n;
}

// Tinglovchi: A = g ** a mod p ma'lum, a ni 1, 2, 3, ... sinab topadi. Topilgan a va urinishlar sonini qaytaradi.
function eavesdrop(g: bigint, A: bigint, p: bigint): { a: bigint; steps: number } {
  // TODO
  return { a: 0n, steps: 0 };
}

const p = 23n, g = 5n;
const a = 6n, b = 15n;
const A = publicKey(g, a, p), B = publicKey(g, b, p);
console.log("A =", A, "B =", B);
console.log("sirlar:", shared(B, a, p), shared(A, b, p));
console.log("tinglovchi:", eavesdrop(g, A, p));
```
```net test
check("modpow: 5^6 mod 23 = 8", () => modpow(5n, 6n, 23n) === 8n);
check("modpow: katta daraja (Fermat: 3^(p-1) mod p = 1, p = 2^127 - 1)", () => { const q = (1n << 127n) - 1n; return modpow(3n, q - 1n, q) === 1n; });
check("modpow: daraja 0 bo'lsa 1", () => modpow(7n, 0n, 13n) === 1n);
check("ikki tomon bir xil sirni oladi (p = 1000003)", () => {
  const q = 1000003n, gg = 2n, x = 123456n, y = 654321n;
  return shared(publicKey(gg, y, q), x, q) === shared(publicKey(gg, x, q), y, q);
});
check("tinglovchi kichik p da a ni topadi", () => {
  const q = 1019n, gg = 2n, secret = 777n;
  const r = eavesdrop(gg, publicKey(gg, secret, q), q);
  return modpow(gg, r.a, q) === modpow(gg, secret, q) && r.steps <= Number(q);
});
check("eavesdrop: 5^x = 8 mod 23 uchun x = 6, 6 urinish", () => { const r = eavesdrop(5n, 8n, 23n); return r.a === 6n && r.steps === 6; });
```

## Qachon qo'llamaslik kerak

- **Nonce'ni qayta ishlatish.** Hisoblagich saqlanmay qolsa (restart, bir nechta instansiya bir kalit bilan), nonce takrorlanadi. Kalitni har instansiya uchun alohida qiling yoki nonce'ni kalit bilan birga boshqaring; ko'p instansiyali servisda umumiy kalit bilan lokal hisoblagich xavfli.
- **Faqat shifrlash, tag'siz.** Eski rejimlar (CBC, shifrsiz MAC) noto'g'ri ishlatilganda padding oracle kabi hujumlarga olib keladi. Yangi kodda faqat AEAD.
- **Statik DH / RSA bilan kalit almashish.** Serverning uzoq muddatli kaliti trafik kalitini bersa, forward secrecy yo'qoladi. TLS 1.3 bunday rejimni umuman qoldirmagan.
- **Imzosiz DH.** Passiv tinglovchidan himoya qiladi, faol hujumchidan emas.
- **O'zingiz yozgan kriptografiya.** Bu dars kodi vaqt bo'yicha xavfsiz emas va yon kanallardan himoyalanmagan.
- **Noto'g'ri tasavvur**: "kalit uzun bo'lsa hammasi xavfsiz". Uzun kalit nonce takrorini, imzoning yo'qligini va noto'g'ri tasodifiy sonni tuzatmaydi.

## Production'da

- **Qaysi cipher tanlanishini ko'ring.** `openssl ciphers -s -tls1_3` bu muhitda `TLS_AES_256_GCM_SHA384`, `TLS_CHACHA20_POLY1305_SHA256` va `TLS_AES_128_GCM_SHA256` ni beradi. Haqiqiy ulanishda tanlangan suite'ni `openssl s_client` yoki `tshark` ko'rsatadi (86-dars).
- **Protsessorda AES bormi.** Linux'da `grep -o -w aes /proc/cpuinfo`. Bu mashinada `aes` bayrog'i bor va `openssl speed -evp aes-128-gcm` 1350 baytli bloklarda 7387072 kB/s, `chacha20-poly1305` esa 1433853 kB/s ko'rsatdi: AES apparat tezlatgichi bilan 5 baravar atrofida tez. Tezlatgichsiz qurilmada tartib teskari bo'lishi mumkin; shuning uchun TLS kutubxonalari mijoz cipher ro'yxatini qurilmaga qarab tartiblaydi.
- **Tag xatosi signali.** TLS'da `bad_record_mac` alert yoki Node `ERR_SSL_BAD_RECORD_MAC` xatosi ko'paysa, sababi o'zgargan baytlar (middlebox), noto'g'ri kalit yoki yarim yozilgan ulanish bo'lishi mumkin.
- **Kalit boshqaruvi.** Imzo kaliti HSM yoki KMS'da turishi kerak, ilova xotirasida emas; AEAD kaliti uchun esa kalit rotatsiyasi va nonce hisoblagichini birga rejalang.

## Xulosa

- Xavfsiz kanal uchun uch narsa kerak: maxfiylik, yaxlitlik, autentifikatsiya. AEAD birinchi ikkisini bitta amalda beradi.
- AEAD kirishi (kalit, nonce, ochiq matn, AAD), chiqishi shifrmatn va 16 baytlik tag. Nonce har kalit uchun noyob bo'lishi shart: takrorlansa maxfiylik (va GCM'da autentifikatsiya) buziladi.
- Diffie-Hellman ochiq kanalda umumiy sirni beradi, X25519 buning elliptik egri chiziqdagi, 32 baytli variantidir. Vaqtincha qiymatlar forward secrecy beradi.
- DH faqat passiv tinglovchiga qarshi. Faol hujumchiga qarshi server ochiq qiymatni imzolaydi; imzo asimmetrik, tag esa simmetrik.
- HKDF bitta sirdan turli `info` bilan ko'p mustaqil kalit hosil qiladi; TLS 1.3 kalitlari shu usulda olinadi.
- Kriptografiyani o'zingiz yozmang: tayyor TLS va tekshirilgan kutubxonadan foydalaning, darsdagi kod faqat o'rganish uchun.
