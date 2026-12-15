---
n: 69
slug: dnssec
title: "DNSSEC"
summary: "DNS javobi yo'lda o'zgartirilmaganini qanday isbotlash mumkin: har RRset uchun RRSIG imzosi, zona kalitlari DNSKEY (ZSK va KSK), ota zonadagi DS yozuvi kalit hash'ini ishonch zanjiriga bog'laydi, ildizdagi trust anchor zanjirni boshlaydi. NSEC mavjud emaslikni imzolangan holda isbotlaydi. Resolver'ning to'rt holati (secure, insecure, bogus, indeterminate), DO, AD va CD bitlari, DS noto'g'ri qolganda yoki imzo muddati o'tganda nega SERVFAIL kelishi. Lokal imzolangan uch darajali zonada real dig va delv chiqishlari ko'riladi, DNSKEY, DS va RRSIG baytlari laboratoriyada o'qiladi, key tag va DS digest hisoblanadi va ishonch zanjirini tekshiruvchi mantiq mashq sifatida yoziladi."
duration: 55
sources:
  - id: rfc4033
    note: "5: validating resolver'ning to'rt holati (secure, insecure, bogus, indeterminate), trust anchor, bogus ma'lumot SERVFAIL (RCODE 2) bilan bildirilishi, secure ma'lumot AD biti bilan"
  - id: rfc4034
    note: "DNSKEY (Zone Key biti 7, SEP biti 15), RRSIG maydonlari va 3.1.5 muddat qoidasi, DS maydonlari va digest = hash(owner nomi | DNSKEY RDATA), NSEC va Type Bit Maps, B ilovasi key tag"
  - id: rfc4035
    note: "DO, CD va AD bitlari, 3.2.3 AD bitini qachon qo'yish, bogus uchun BAD cache va SERVFAIL, 5.3 RRset'ni RRSIG bilan autentifikatsiya, 5.4 mavjud emaslikni isbotlash"
  - id: rfc5155
    note: "NSEC3: hash qilingan nomlar bilan yo'qlikni isbotlash"
  - id: rfc6605
    note: "ECDSA P-256 SHA-256 (algoritm 13) kalit va imzolari"
  - id: rfc4509
    note: "DS digest turi 2: SHA-256"
quiz:
  - q: "`example.com` DS yozuvi `com.` zonasida turadi: `57870 13 2 3772C806...`. Bu yozuv zanjirda nima qiladi?"
    options:
      - "`example.com` ning A yozuvlarini imzolaydi"
      - "`example.com` zonasining ZSK'sini saqlaydi, resolver uni bevosita ishlatadi"
      - "Ildiz zonasining trust anchor'ini `com.` ga ko'chiradi"
      - "Ota zona (`com.`) imzosi bilan himoyalangan holda bola zonaning kalitiga (KSK) hash orqali ishora qiladi: resolver `example.com` DNSKEY'laridan key tag va digest mos keladiganini topsa, shu kalitga ishonadi"
    answer: 3
    explain: "DS (Delegation Signer) o'zi imzolamaydi va kalit saqlamaydi: u bola DNSKEY'ning tag, algorithm va hash'ini beradi. DS ota zonada joylashgani va ota zona kaliti bilan imzolangani uchun ishonch yuqoridan pastga o'tadi. Birinchi variant RRSIG'ning, ikkinchisi DNSKEY'ning vazifasi, uchinchisi esa mavjud emas: trust anchor ildiz uchun resolver'ga qo'lda beriladi."
  - q: "Jamoa DNS hosting provayderini almashtirdi, yangi provayder zonani yangi kalitlar bilan imzoladi, lekin registrar'dagi DS yozuvi eski kalitga qoldi. Validatsiya qiluvchi resolver'lar `SERVFAIL` qaytaradi, `dig +cd` esa to'g'ri A yozuvini beradi. Sabab nima?"
    options:
      - "Yangi provayderning nom serverlari ishlamayapti"
      - "Ota zonadagi DS yangi KSK'ga mos kelmaydi: zanjir uziladi va javob bogus bo'ladi. CD biti validatsiyani o'chirgani uchun `+cd` ma'lumotni ko'rsatadi. Yechim: yangi DS'ni qo'yish (yoki o'tish vaqtida eski va yangi kalit DS'larini)"
      - "Resolver keshi to'lgan"
      - "DNSSEC faqat IPv6 manzillar uchun ishlaydi"
    answer: 1
    explain: "Bu DNSSEC'ning eng ko'p uchraydigan production xatosi. Zona ichida hammasi to'g'ri imzolangan, lekin ishonch zanjiri ota zonadagi DS orqali o'tadi. DS mos kelmasa resolver zonani bogus deb hisoblaydi va SERVFAIL beradi (RFC 4033: bogus ma'lumot uchun RCODE 2). `+cd` (checking disabled) validatsiyani o'chiradi, shuning uchun ma'lumot ko'rinadi, bu tashxis belgisi. Nom serverlari ishlasa `+cd` ham javob bermasdi."
  - q: "Nega DNSSEC mavjud bo'lmagan nom uchun ham imzolangan javob beradi va NSEC yozuvi nimani isbotlaydi?"
    options:
      - "NSEC zona tartibida ketma-ket ikki nomni va birinchi nomdagi yozuv turlari ro'yxatini beradi. Ularning orasida so'ralgan nom yo'qligini imzolangan holda isbotlaydi; aks holda hujumchi 'yo'q' javobini soxtalashtira olardi"
      - "NSEC nomni tezroq topish uchun indeks"
      - "NSEC keshlash muddatini belgilaydi"
      - "NSEC faqat wildcard yozuvlar uchun kerak"
    answer: 0
    explain: "NXDOMAIN imzosiz bo'lsa, hujumchi mavjud nomni 'yo'q' deb ko'rsata olardi. NSEC zonaning kanonik tartibidagi qo'shni nomlarni beradi va RRSIG bilan himoyalanadi: so'ralgan nom ular orasiga tushsa, u yo'q. Shu ayni vaqtda nomlarni ketma-ket sanash (zone walking) imkonini beradi; NSEC3 (RFC 5155) nomlarni hash qilib buni qiyinlashtiradi. Keshlash muddati SOA'dan keladi (68-dars), indeks esa NSEC'ning vazifasi emas."
  - q: "`example.com` A yozuvining RRSIG'i muddati o'tdi (imzolash skripti ishlamay qolgan). Resolver'lar nima qiladi va monitoring nimani kuzatishi kerak?"
    options:
      - "Eski imzoni qabul qilaveradi, chunki zona o'zgarmagan"
      - "Ogohlantirish bilan ma'lumotni beradi, foydalanuvchiga ko'rsatmaydi"
      - "Validatsiya qiluvchi resolver'lar javobni bogus deb hisoblab SERVFAIL beradi: yozuv bor-yo'qligidan qat'i nazar, domen validatsiya qiluvchi foydalanuvchilar uchun ishlamay qoladi. Imzolarning expiration vaqtini monitoring qilish va muddatdan ancha oldin qayta imzolash kerak"
      - "Validatsiya qilmaydigan resolver'lar ham SERVFAIL beradi"
    answer: 2
    explain: "RFC 4034: RRSIG inception'gacha va expiration'dan keyin autentifikatsiya uchun ishlatilmasligi kerak. Muddat o'tgach validatsiya muvaffaqiyatsiz, javob bogus va SERVFAIL. Validatsiya qilmaydigan resolver'lar imzoga qaramaydi va javob beradi, shuning uchun uzilish ba'zi foydalanuvchilarda ko'rinadi (diagnostika qiyin). Eski imzoni qabul qilish DNSSEC'ni ma'nosiz qilardi."
  - q: "Lokal resolver'ingizdan `dig +dnssec example.com A` javobida `ad` flag'i bor. Bu aynan nimani kafolatlaydi?"
    options:
      - "Sizdan resolver'gacha bo'lgan yo'l ham shifrlangan va soxtalashtirib bo'lmaydi"
      - "Resolver javobni validatsiya qilib, uni autentik deb topgan. Resolver'ga ishonsangiz (yoki u bilan aloqa himoyalangan bo'lsa), javobga ham ishonasiz; bu resolver bilan sizning orangizdagi yo'lni himoya qilmaydi"
      - "Autoritativ server javobni 'authoritative' deb belgilagan"
      - "Domen egasi DNSSEC'ni yoqqan, lekin tekshiruv o'tganligi noma'lum"
    answer: 1
    explain: "AD (Authentic Data) biti resolver'ning o'z validatsiyasi natijasi: RFC 4035 uni faqat resolver javobdagi hamma RRset'ni autentik deb hisoblagandagina qo'yishni buyuradi. Stub resolver uni resolver'ga va u bilan bo'lgan aloqaga ishongan holdagina qabul qila oladi. Aloqa shifrlanishi uchun DoT/DoH kerak (70-dars). 'aa' esa alohida flag va autoritativ serverdan kelganini bildiradi."
  - q: "Laboratoriyada example.com DNSKEY'lari key tag 39000 (flags 256) va 57870 (flags 257) chiqdi. DS yozuvi 57870 ga, A yozuvining RRSIG'i 39000 ga ishora qiladi. Bu nimani anglatadi?"
    options:
      - "KSK (57870) DNSKEY RRset'ini imzolaydi va DS bilan bog'langan; ZSK (39000) zona yozuvlarini (A kabi) imzolaydi. Shu ikki bosqichli tuzilma KSK'ni kam almashtirish (DS yangilash qimmat) va ZSK'ni tez-tez almashtirish imkonini beradi"
      - "Ikki kalit bir xil vazifani bajaradi va faqat zaxira uchun"
      - "A yozuvi noto'g'ri kalit bilan imzolangan, chunki DS boshqa kalitga ishora qiladi"
      - "ZSK ota zonada saqlanadi, KSK esa bola zonada"
    answer: 0
    explain: "Key tag kalitni tez tanlash uchun hash. flags 257 (SEP biti) KSK'ni, 256 ZSK'ni bildiradi. Zanjir: DS -> KSK -> DNSKEY RRSIG, DNSKEY RRset ichidagi ZSK -> A RRSIG. DS faqat KSK'ga ishora qilishi normal: ZSK'ni almashtirish ota zona bilan hech narsa qilishni talab qilmaydi, KSK'ni almashtirish esa DS'ni ham yangilashni talab qiladi. Ikkala kalit ham bola zonaning DNSKEY RRset'ida turadi."
  - q: "Domeningiz DNSSEC bilan imzolangan. Kafedagi Wi-Fi tarmog'idagi kuzatuvchi (hujumchi) nimani qila oladi?"
    options:
      - "Hech narsa: DNSSEC so'rov va javobni shifrlaydi"
      - "Javobni ham o'qiy olmaydi, ham o'zgartira olmaydi"
      - "Qaysi nom so'ralganini va javobni o'qiy oladi (DNSSEC ochiq matnni yashirmaydi), lekin validatsiya qiluvchi resolver soxta javobni imzosi yo'qligi uchun bogus deb rad etadi. Maxfiylik uchun DoT/DoH kerak (70-dars)"
      - "Javobni o'zgartirishi mumkin, lekin faqat TCP orqali kelgan javoblarni"
    answer: 2
    explain: "DNSSEC imzolaydi, shifrlamaydi: so'rov va javob ochiq matn bo'lib qoladi, kuzatuvchi nomni ko'radi. Soxtalashtirish esa imzo bo'lmagani uchun validatsiyadan o'tmaydi (agar mijozning resolver'i validatsiya qilsa va aloqa resolver bilan himoyalangan bo'lsa). Birinchi va ikkinchi variantlar DNSSEC'ni shifrlash deb xato tushunadi, to'rtinchi variant transport turi bilan chalkashtiradi."
task:
  title: "DNSSEC ishonch zanjirini tekshirish"
  prompt: |
    `validate(anchor, chain, answerSig, now)` funksiyasini yozing. Kriptografik imzo tekshiruvi tayyor (`Sig.ok`), siz zanjir mantig'ini va vaqtni tekshirasiz.

    - `chain` ildizdan boshlab zonalar ro'yxati. Har zonada `keys` (DNSKEY RRset: key tag va digest), `dnskeySig` (DNSKEY RRset'idagi RRSIG), ildizdan boshqa zonalarda esa ota zonadagi `ds` va uning RRSIG'i `dsSig`.
    - Kirish kaliti: ildizda `anchor` (trust anchor), boshqa zonalarda `ds`. `ds` yoki `dsSig` bo'lmasa natija `"insecure: ..."` (ishonch zanjiri shu yerda tugaydi).
    - DS RRSIG'i ota zonaning kaliti bilan imzolangan bo'lishi kerak (`signerTag` ota zona `keys` ichida), `inception <= now <= expiration` va `ok === true`.
    - Zona DNSKEY'lari ichida `tag` va `digest` kirish kaliti bilan teng kalit bo'lishi kerak va `dnskeySig.signerTag` shu kalitning tag'iga teng bo'lishi kerak.
    - Oxirida `answerSig` oxirgi zonaning biror kaliti bilan imzolangan, vaqt oralig'ida va `ok` bo'lishi kerak.
    - Muvaffaqiyatda `"secure"`, xatoda sababi bilan `"bogus: ..."` qaytaring.
  lang: ts
  starter: |
    type Sig = { signerTag: number; inception: number; expiration: number; ok: boolean };
    type Key = { tag: number; digest: string }; // digest: SHA-256(zona nomi | DNSKEY RDATA), hex
    type Ds = { tag: number; digest: string };
    type Zone = {
      name: string;
      keys: Key[]; // zonaning DNSKEY RRset'i
      dnskeySig: Sig; // DNSKEY RRset'dagi RRSIG
      ds?: Ds; // ota zonadagi shu zonaga tegishli DS (ildiz uchun yo'q)
      dsSig?: Sig; // DS RRset'dagi RRSIG (ota zonaning kaliti imzolagan)
    };

    // Ildizdan boshlab zonalar zanjiri, oxirgi zonada javob RRset'i va uning RRSIG'i.
    // Natija: "secure", "insecure: ..." yoki "bogus: ..." (sabab bilan).
    function validate(anchor: Ds, chain: Zone[], answerSig: Sig, now: number): string {
      // TODO: har zona uchun:
      //  1) kirish kaliti: ildizda trust anchor, boshqa zonada ota zonadagi DS (DS yo'q bo'lsa "insecure");
      //  2) DS RRSIG'i ota zonaning kaliti bilan, vaqt oralig'ida va ok=true bo'lishi kerak;
      //  3) zona DNSKEY'lari ichida tag va digest DS bilan teng kalit bo'lishi kerak;
      //  4) DNSKEY RRSIG'ini aynan shu kalit imzolagan bo'lishi, vaqt va ok tekshiriladi.
      // Oxirida javob RRSIG'i oxirgi zonaning biror kaliti bilan imzolangan bo'lishi kerak.
      return "secure";
    }

    const sig = (signerTag: number, ok = true): Sig => ({ signerTag, inception: 100, expiration: 900, ok });
    const root: Zone = { name: ".", keys: [{ tag: 1, digest: "r-ksk" }, { tag: 2, digest: "r-zsk" }], dnskeySig: sig(1) };
    const com: Zone = { name: "com.", keys: [{ tag: 11, digest: "c-ksk" }, { tag: 12, digest: "c-zsk" }], dnskeySig: sig(11), ds: { tag: 11, digest: "c-ksk" }, dsSig: sig(2) };
    const ex: Zone = { name: "example.com.", keys: [{ tag: 21, digest: "e-ksk" }, { tag: 22, digest: "e-zsk" }], dnskeySig: sig(21), ds: { tag: 21, digest: "e-ksk" }, dsSig: sig(12) };
    const anchor: Ds = { tag: 1, digest: "r-ksk" };

    console.log(validate(anchor, [root, com, ex], sig(22), 500));
    console.log(validate(anchor, [root, com, ex], sig(22), 1000));
  solution: |
    type Sig = { signerTag: number; inception: number; expiration: number; ok: boolean };
    type Key = { tag: number; digest: string }; // digest: SHA-256(zona nomi | DNSKEY RDATA), hex
    type Ds = { tag: number; digest: string };
    type Zone = {
      name: string;
      keys: Key[]; // zonaning DNSKEY RRset'i
      dnskeySig: Sig; // DNSKEY RRset'dagi RRSIG
      ds?: Ds; // ota zonadagi shu zonaga tegishli DS (ildiz uchun yo'q)
      dsSig?: Sig; // DS RRset'dagi RRSIG (ota zonaning kaliti imzolagan)
    };

    // Ildizdan boshlab zonalar zanjiri, oxirgi zonada javob RRset'i va uning RRSIG'i.
    function validate(anchor: Ds, chain: Zone[], answerSig: Sig, now: number): string {
      const timeOk = (s: Sig) => (now < s.inception ? "hali kuchga kirmagan" : now > s.expiration ? "muddati o'tgan" : "");
      const check = (s: Sig, keys: Key[], what: string): string => {
        if (!keys.some((k) => k.tag === s.signerTag)) return `bogus: ${what} imzolagan kalit topilmadi`;
        if (timeOk(s)) return `bogus: ${what} imzosi ${timeOk(s)}`;
        if (!s.ok) return `bogus: ${what} imzosi noto'g'ri`;
        return "";
      };
      let entry: Ds = anchor;
      for (let i = 0; i < chain.length; i++) {
        const z = chain[i];
        if (i > 0) {
          const parent = chain[i - 1];
          if (!z.ds || !z.dsSig) return `insecure: ${z.name} uchun DS yo'q`;
          const e = check(z.dsSig, parent.keys, `${z.name} DS`);
          if (e) return e;
          entry = z.ds;
        }
        const ksk = z.keys.find((k) => k.tag === entry.tag && k.digest === entry.digest);
        if (!ksk) return `bogus: ${z.name} DNSKEY'i DS bilan mos kelmaydi`;
        if (z.dnskeySig.signerTag !== ksk.tag) return `bogus: ${z.name} DNSKEY RRset'ini DS ko'rsatgan kalit imzolamagan`;
        const e = check(z.dnskeySig, z.keys, `${z.name} DNSKEY`);
        if (e) return e;
      }
      const e = check(answerSig, chain[chain.length - 1].keys, "javob");
      return e || "secure";
    }

    const sig = (signerTag: number, ok = true): Sig => ({ signerTag, inception: 100, expiration: 900, ok });
    const root: Zone = { name: ".", keys: [{ tag: 1, digest: "r-ksk" }, { tag: 2, digest: "r-zsk" }], dnskeySig: sig(1) };
    const com: Zone = { name: "com.", keys: [{ tag: 11, digest: "c-ksk" }, { tag: 12, digest: "c-zsk" }], dnskeySig: sig(11), ds: { tag: 11, digest: "c-ksk" }, dsSig: sig(2) };
    const ex: Zone = { name: "example.com.", keys: [{ tag: 21, digest: "e-ksk" }, { tag: 22, digest: "e-zsk" }], dnskeySig: sig(21), ds: { tag: 21, digest: "e-ksk" }, dsSig: sig(12) };
    const anchor: Ds = { tag: 1, digest: "r-ksk" };

    console.log(validate(anchor, [root, com, ex], sig(22), 500));
    console.log(validate(anchor, [root, com, ex], sig(22), 1000));
  solutionNotes: |
    - Zanjir yuqoridan pastga yuradi: har zonaning kirish kaliti ota zona beradi (ildizda trust anchor, qolganlarda DS). Resolver bu bosqichlarning birortasi uzilsa ham javobga ishonmaydi.
    - DS'ning o'zi ham RRset va uni ota zona kaliti imzolaydi (`dsSig`). Bu tekshiruvsiz hujumchi soxta DS qo'yib zanjirni o'z kalitiga ulashi mumkin.
    - Mos kalit `tag` va `digest` ikkalasi bilan topiladi: key tag 16 bitli qisqa hash, to'qnashuv mumkin, shuning uchun faqat tag yetmaydi.
    - DNSKEY RRset'ni DS ko'rsatgan kalit imzolashi kerak: zonaning boshqa kaliti bilan imzolangan DNSKEY RRset'ga ishonib bo'lmaydi.
    - DS yo'q holat `insecure` (provably unsigned delegation), noto'g'ri DS yoki muddati o'tgan imzo esa `bogus`: birinchisi xavfsizlik e'lon qilinmagan, ikkinchisi e'lon qilingan, lekin buzilgan. Resolver faqat bogus holatda SERVFAIL beradi.
  checklist:
    - "Ildizda trust anchor, boshqa zonalarda DS kirish kaliti sifatida ishlatiladi"
    - "DS yo'q bo'lsa insecure, bogus emas"
    - "Mos kalit tag va digest bo'yicha topiladi"
    - "DNSKEY RRSIG'ini aynan DS ko'rsatgan kalit imzolagan bo'lishi tekshiriladi"
    - "Har imzo uchun muddat oralig'i va ok tekshiriladi, javob imzosi ham"
---

## Muammo

Kafe Wi-Fi'ida ishlayotgan mijoz `api.example.com` ni so'raydi va unga hujumchining manzili qaytadi: so'rov hujumchining serveriga boradi, TLS sertifikat xato beradi yoki, undan yomoni, ilova sertifikatni tekshirmaydi. DNS ancha eski protokol: javob UDP paketida keladi, uni kim yuborganini tasdiqlovchi hech narsa yo'q, faqat transaction ID va port moslashishi (72-dars). Resolver va autoritativ server orasidagi yo'lda javobni soxtalashtirish mumkin.

DNSSEC bu muammoni boshqacha hal qiladi: javob qaerdan kelishidan qat'i nazar, uning **imzosini** tekshirasiz. Imzo zona egasining kaliti bilan qo'yilgan, kalit ishonchli ekani esa ota zonadan ildizgacha zanjir bilan isbotlangan. Boshqa kuni esa teskari muammo: DNS provayderni almashtirdingiz, ba'zi foydalanuvchilarda domen umuman ochilmayapti (`SERVFAIL`), boshqalarda ishlayapti. Bu ham DNSSEC: imzolar yoki zanjir buzilgan, validatsiya qilmaydigan resolver'lar sezmayapti.

Muhim chegara: DNSSEC javobning **haqiqiyligi va butunligini** isbotlaydi. U shifrlamaydi, so'rovni yashirmaydi va xizmatning o'zini himoyalamaydi (shifrlangan DNS 70-darsda).

## Asosiy g'oya

### Imzo va kalitlar: RRSIG va DNSKEY

Har **RRset** (67-darsdagi to'plam) uchun zona egasi raqamli imzo yaratadi va uni **RRSIG** yozuvi sifatida zonaga qo'shadi. RRSIG RDATA'si: qaysi tur imzolangani (type covered), algoritm raqami, owner nomidagi label soni, imzolangan paytdagi original TTL, imzo muddati (expiration va inception, UNIX vaqt, sekundlarda), imzolagan kalitning key tag'i, imzolovchi zona nomi va imzo baytlari. Imzo faqat berilgan vaqt oralig'ida yaroqli: inception'dan oldin ham, expiration'dan keyin ham ishlatib bo'lmaydi (RFC 4034). Shu sabab imzo muddati tugashidan oldin qayta imzolash kerak: muddat o'tdi, imzo bekor.

Imzoni tekshirish uchun ochiq kalit kerak: u zonaning o'zida **DNSKEY** yozuvida turadi. DNSKEY RDATA'sida `flags` (16 bit), `protocol` (doim 3), `algorithm` va kalit baytlari. `flags`dagi 7-bit Zone Key (shu kalit zona yozuvlarini tekshirishda ishlatiladi), 15-bit esa Secure Entry Point (SEP). Amalda ikki kalit ishlatiladi: **ZSK** (`flags` 256) zonaning oddiy RRset'larini imzolaydi va tez-tez almashtirilishi mumkin, **KSK** (`flags` 257, SEP yoqilgan) faqat DNSKEY RRset'ni imzolaydi va ota zona bilan bog'lanadi. Bu bo'linish ZSK'ni ota zonaga murojaat qilmasdan almashtirishga imkon beradi.

### Ishonch zanjiri: DS va trust anchor

DNSKEY'ning o'zi ham zona ichida turibdi, ya'ni hujumchi uni almashtirsa, imzo ham "to'g'ri" chiqadi. Kalitni tashqaridan bog'lash kerak: **DS** (Delegation Signer) yozuvi bola zonaning KSK'sidan olingan hash'ni **ota zonada** saqlaydi. DS RDATA'si: key tag, algoritm, digest type va digest. Digest hisoblanishi: `hash(bola zona nomi | DNSKEY RDATA)` (RFC 4034), digest type 2 SHA-256 (RFC 4509). DS RRset ota zonada joylashadi va ota zona kaliti bilan imzolanadi.

Zanjir: resolver'da faqat ildiz zona KSK'si bor, u **trust anchor** deyiladi. Ildiz DNSKEY'ni shu anchor tasdiqlaydi, ildiz zonadagi `com.` uchun DS `com.` KSK'sini tasdiqlaydi, `com.` zonadagi `example.com.` uchun DS esa `example.com.` KSK'sini tasdiqlaydi. KSK DNSKEY RRset'ni imzolaydi, ichidagi ZSK esa A kabi RRset'larni.

```mermaid
flowchart TB
    TA["Trust anchor (ildiz KSK)"] --> R["'.' DNSKEY (KSK, ZSK)"]
    R -->|"DS(com) ildiz ZSK imzosi bilan"| C["com. DNSKEY (KSK, ZSK)"]
    C -->|"DS(example.com) com. ZSK imzosi bilan"| E["example.com. DNSKEY (KSK, ZSK)"]
    E -->|"RRSIG ZSK bilan"| A["example.com A + RRSIG"]
```

Zanjirning istalgan bo'g'ini uzilsa (DS yo'q, mos kelmaydi, imzo muddati o'tgan), natija holatga bog'liq. RFC 4033 resolver uchun to'rt holat belgilaydi:

| Holat | Ma'nosi |
|---|---|
| Secure | trust anchor bor, zanjir to'liq va hamma imzo tekshirildi |
| Insecure | zanjir bor, lekin biror delegation'da DS yo'qligi imzolangan holda isbotlangan: quyisi imzosiz |
| Bogus | zanjir kutilgan edi, lekin tekshiruv muvaffaqiyatsiz (imzo yo'q, muddati o'tgan, DS mos emas) |
| Indeterminate | bu zona uchun trust anchor yo'q (validatsiya qilmaydigan oddiy rejim) |

Bogus holatda validatsiya qiluvchi resolver mijozga `SERVFAIL` (RCODE 2) beradi: soxta yoki buzuq ma'lumotni "xato" sifatida yashirmaydi, uni umuman bermaydi. Insecure esa oddiy imzosiz DNS kabi ishlaydi.

### Mavjud emaslikni isbotlash: NSEC

"Bu nom yo'q" javobi ham soxtalashtirilishi mumkin. Shuning uchun imzolangan zona NSEC (yoki NSEC3) yozuvlari bilan javob beradi. **NSEC** zonadagi nomlarni kanonik tartibda ketma-ket bog'laydi: har NSEC o'z owner nomi, undan keyingi mavjud nom (`next`) va owner nomda mavjud yozuv turlari bitmap'ini beradi. So'ralgan nom ikki ketma-ket nom orasiga tushsa, u yo'q: imzolangan NSEC buni isbotlaydi. Turi yo'q (NODATA) holda esa NSEC bitmap'da shu tur bo'lmasligi isbot. NSEC'ning yon ta'siri: nomlarni birin-ketin sanash (zone walking). NSEC3 (RFC 5155) nomlarni hash qilib bu imkonni qiyinlashtiradi.

### Bitlar: DO, AD va CD

Validatsiya EDNS bilan ishlaydi (65-dars). Klient so'rovda **DO** (DNSSEC OK) bitini yoqsa, server RRSIG va NSEC yozuvlarini ham qo'shib yuboradi. **AD** (Authentic Data) biti javobda resolver validatsiya qilib autentik deb topganini bildiradi: stub resolver uni resolver'ga ishonib o'qiydi, shuning uchun bu bit stub bilan resolver orasidagi yo'lni himoya qilmaydi. **CD** (Checking Disabled) biti so'rovda yoqilsa, resolver validatsiya qilmaydi va ma'lumotni xom holda beradi, xususan bogus bo'lsa ham. Shu sabab `dig +cd` DNSSEC muammolarini tashxis qilishning asosiy usuli: `+cd` bilan javob keladi-yu, oddiy so'rovda `SERVFAIL` bo'lsa, muammo imzo yoki zanjirda.

## Chuqurroq: RDATA va hisoblashlar

### Maydonlar

| Yozuv | RDATA |
|---|---|
| `DNSKEY` (48) | flags (16), protocol (8, doim 3), algorithm (8), public key |
| `RRSIG` (46) | type covered (16), algorithm (8), labels (8), original TTL (32), expiration (32), inception (32), key tag (16), signer name, signature |
| `DS` (43) | key tag (16), algorithm (8), digest type (8), digest |
| `NSEC` (47) | next domain name, type bit maps |

Darsdagi laboratoriya zonalarida algoritm 13 (ECDSAP256SHA256, RFC 6605): imzo ikkita 32 baytli son, kalit 64 bayt. Boshqa algoritmlar ham bor (RFC 4034 A ilovasi va keyingi RFC'lar), tanlangan algoritm DNSKEY, RRSIG va DS'dagi raqamdan ko'rinadi.

**Key tag** kalit tanlashni tezlashtiruvchi 16 bitli qisqa hash: RFC 4034 B ilovasi DNSKEY RDATA baytlarini juft va toq o'rinlar bo'yicha yig'ishni belgilaydi. Tag noyob emas (to'qnashuv mumkin), shuning uchun DS mos kalitni tag va digest birgalikda tekshiradi. **Digest** DS tomonidan bola zona nomi va to'liq DNSKEY RDATA'dan olinadi: nom o'zgarsa yoki kalit o'zgarsa, digest ham o'zgaradi.

Imzo **kanonik shaklda** hisoblanadi: nomlar kichik harflarda, siqilmagan, RRset yozuvlari rdata bo'yicha tartiblangan, TTL esa original TTL (RRSIG'dagi maydon). Shu sababli resolver keshda kamaytirilgan TTL bilan yozuv bersa ham imzo hali tekshiriladi: validator TTL'ni RRSIG'dagi original TTL bilan almashtirib tekshiradi (68-dars bilan bog'liq).

### Vaqt va KSK/ZSK almashtirish

Imzoning muddati ham DNSSEC'ning ish xususiyati: har imzo (odatda kunlar-haftalar) tugamasdan oldin qayta imzolanishi kerak. Imzolash avtomatlashtirilmagan zonada muddat o'tishi to'liq uzilish demak. Kalit almashtirishda (rollover) eski va yangi kalit bir muddat birga turadi: resolver keshlarida eski DNSKEY va DS TTL qadar qoladi (68-dars), shuning uchun ularni oldin e'lon qilish va faqat TTL o'tgach olib tashlash kerak. KSK almashtirish ota zonadagi DS ni ham o'zgartirish demak: registrar bilan ish.

## Misol: imzolangan zonani o'qish

Laboratoriya zonasi uch darajali: lokal server ildiz (`.`), `com.` va `example.com.` zonalarini beradi. Kalitlar shu mashinada yaratilgan (algoritm 13), ildiz KSK'si `delv` uchun trust anchor fayliga yozilgan. Bular real ildiz va `com.` emas: faqat mexanizmni ko'rsatadi. Avval `delv` (BIND'ning validatsiya qiluvchi so'rov vositasi) zanjirni to'liq tekshiradi:

```bash
delv @127.0.0.1 -p 5369 -a root.key example.com A
```

```text
; fully validated
example.com.		300	IN	A	192.0.2.10
example.com.		300	IN	RRSIG	A 13 2 300 20270114155723 20261214155723 39000 example.com. /0MqcrcPLviELRF7MZrFbPBYShwhlnfQey/+HcGkhQtQS+Bf0Cteh/n0 vRWqpl0NXEfYjY8XPHMGMEMtD+UsXQ==
```

Endi shu zanjirning bo'g'inlarini `dig +dnssec` bilan ko'ramiz: `example.com` DNSKEY RRset'i, `example.com` DS (u `com.` zonadan keladi) va `com.` DS (u ildizdan):

```bash
dig @127.0.0.1 -p 5369 +dnssec +noall +answer example.com DNSKEY
dig @127.0.0.1 -p 5369 +dnssec +noall +answer example.com DS
dig @127.0.0.1 -p 5369 +dnssec +noall +answer com DS
```

```text
example.com.		3600	IN	DNSKEY	256 3 13 E2JBnxxd0wlIIYCfwFR699W6LHJF3NYE9TsqN+jtxwiIhvZ0elzDL5Ry R9w6GB5Sg5uuPRe2jKYXH1X2R+fh6g==
example.com.		3600	IN	DNSKEY	257 3 13 lvsuHLIXf97rW6TODuE9W1tSqxvmZpSMqBkb84ZBHB7H9FmyH+fBm6Jf +9KjrBPT3F5wVSJFNe2ysF6+CtkIsw==
example.com.		3600	IN	RRSIG	DNSKEY 13 2 3600 20270114155723 20261214155723 57870 example.com. zAulTGg19eMufpIJ9hNVCXzrAOLMiw2UXVuJhaM+np9NPwwnKVIQLvk0 SxODP2nuhz2y74QWd7ffzHodL1Y6Jg==
example.com.		3600	IN	DS	57870 13 2 3772C8066C7B5E6DD86CCF6D9E734746833F409783C36CECB4C78017 2F1E8045
example.com.		3600	IN	RRSIG	DS 13 2 3600 20270114155723 20261214155723 59812 com. cKMcFxy5GzEUKNlKPtwhq8AU8dcMOms+zvoaFK1Dis6yBMChM/EZFpA5 KWy8awoGQ/tq6SAvfmPQLw47esMhvQ==
com.			3600	IN	DS	21376 13 2 A8BF6C144490FE0B64251982587725025FA29D4D0F4A56C2584E5112 D8EABBCF
com.			3600	IN	RRSIG	DS 13 1 3600 20270114155723 20261214155723 61147 . HuYR/wrQvQS7PuoP+DnhKCHVIkhoIH5O7e2lbxEszYTFvElYzmYTYCj+ 9FTN3mgHy0Mp/U4qFpsDz3dl6CNfyg==
```

`example.com` DS yozuvi `57870` key tag'ga ishora qiladi va unga `com.` zonaning kaliti (`59812`) imzo qo'ygan. DNSKEY RRset'ini esa `57870` kaliti imzolagan. Endi shu javoblarning baytlarini laboratoriyada o'qiymiz: DNSKEY'lardan key tag hisoblaymiz, RRSIG va DS maydonlarini ochamiz va DS digest'ini SHA-256 bilan o'zimiz qayta hisoblaymiz:

```net run
const DNSKEY = "1ab485800001000300000001076578616d706c6503636f6d0000300001076578616d706c6503636f6d000030000100000e1000440100030d1362419f1c5dd3094821809fc0547af7d5ba2c7245dcd604f53b2a37e8edc7088886f6747a5cc32f947247dc3a181e52839bae3d17b68ca6171f55f647e7e1ea076578616d706c6503636f6d000030000100000e1000440101030d96fb2e1cb2177fdeeb5ba4ce0ee13d5b5b52ab1be666948ca8191bf386411c1ec7f459b21fe7c19ba25ffbd2a3ac13d3dc5e7055224535edb2b05ebe0ad908b3076578616d706c6503636f6d00002e000100000e10005f00300d0200000e106b48f0636b2011e3e20e076578616d706c6503636f6d00cc0ba54c6835f5e32e7e9209f61355097ceb00e2cc8b0d945d5b8985a33e9e9f4d3f0c272952102ef9344b13833f69ee873db2ef841677b7dfcc7a1d2f563a2600002904d0000080000000";
const DS = "eb0b85800001000200000001076578616d706c6503636f6d00002b0001076578616d706c6503636f6d00002b000100000e100024e20e0d023772c8066c7b5e6dd86ccf6d9e734746833f409783c36cecb4c780172f1e8045076578616d706c6503636f6d00002e000100000e100057002b0d0200000e106b48f0636b2011e3e9a403636f6d0070a31c171cb91b311428d94a3edc21abc014f1d70c3a6b3ecefa1a14ad438aceb204c0a133f119169039296cbc6b0a0643fb6ae9202f7e63d02f0e3b7ac321bd00002904d0000080000000";
const A = "b05a85800001000200000001076578616d706c6503636f6d0000010001076578616d706c6503636f6d00000100010000012c0004c000020a076578616d706c6503636f6d00002e00010000012c005f00010d020000012c6b48f0636b2011e39858076578616d706c6503636f6d00ff432a72b70f2ef8842d117b319ac56cf0584a1c219677d07b2ffe1dc1a4850b504be05fd02b5e87f9f4bd15aaa65d0d5c47d88d8f173c730630432d0fe52c5d00002904d0000080000000";

// RFC 4034 B qo'shimchasi: DNSKEY RDATA'dan key tag
function keyTag(rd: Uint8Array): number {
  let ac = 0;
  for (let i = 0; i < rd.length; i++) ac += i & 1 ? rd[i] : rd[i] << 8;
  ac += (ac >>> 16) & 0xffff;
  return ac & 0xffff;
}
// SHA-256 (DS digest type 2): konstantalar tub sonlarning ildizlaridan olinadi
function sha256(msg: Uint8Array): Uint8Array {
  const primes: number[] = [];
  for (let n = 2; primes.length < 64; n++) if (primes.every((p) => n % p)) primes.push(n);
  const K = primes.map((p) => Math.floor((Math.cbrt(p) % 1) * 2 ** 32));
  const H = primes.slice(0, 8).map((p) => Math.floor((Math.sqrt(p) % 1) * 2 ** 32));
  const len = Math.ceil((msg.length + 9) / 64) * 64;
  const buf = new Uint8Array(len);
  buf.set(msg); buf[msg.length] = 0x80;
  new DataView(buf.buffer).setUint32(len - 4, msg.length * 8);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < len; o += 64) {
    const w = new Uint32Array(64);
    for (let i = 0; i < 16; i++) w[i] = new DataView(buf.buffer).getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      [h, g, f, e, d, c, b, a] = [g, f, e, (d + t1) | 0, c, b, a, (t1 + t2) | 0];
    }
    [a, b, c, d, e, f, g, h].forEach((v, i) => (H[i] = (H[i] + v) | 0));
  }
  const out = new net.Writer();
  H.forEach((v) => out.u32(v >>> 0));
  return out.toBytes();
}

const keys = net.dns.decode(net.hex(DNSKEY)).answers;
const dnskeys = keys.filter((r) => r.type === "DNSKEY").map((r) => {
  const rd = new net.Reader(r.rdata);
  const flags = rd.u16(); rd.u8(); const alg = rd.u8();
  return { flags, alg, tag: keyTag(r.rdata), rdata: r.rdata };
});
const rrsigKey = (r: { rdata: Uint8Array }) => {
  const rd = new net.Reader(r.rdata);
  const covered = rd.u16(), alg = rd.u8(), labels = rd.u8(), ttl = rd.u32(), exp = rd.u32(), inc = rd.u32(), tag = rd.u16();
  return { covered: net.dns.types[covered], alg, labels, ttl, exp, inc, tag, signer: net.dns.readName(r.rdata, rd.offset).name };
};
const sigDnskey = rrsigKey(keys.find((r) => r.type === "RRSIG")!);
const sigA = rrsigKey(net.dns.decode(net.hex(A)).answers.find((r) => r.type === "RRSIG")!);
const dsRr = net.dns.decode(net.hex(DS)).answers.find((r) => r.type === "DS")!;
const dr = new net.Reader(dsRr.rdata);
const ds = { tag: dr.u16(), alg: dr.u8(), digestType: dr.u8(), digest: net.toHex(dr.rest(), "") };

net.table(dnskeys.map((k) => ({ rol: k.flags === 257 ? "KSK (SEP)" : "ZSK", flags: k.flags, algorithm: k.alg, key_tag: k.tag })));
console.log("DS yozuvi: key tag", ds.tag, "algorithm", ds.alg, "digest type", ds.digestType);
const iso = (t: number) => new Date(t * 1000).toISOString().slice(0, 16) + "Z";
console.log("A yozuvining RRSIG muddati:", iso(sigA.inc), "-", iso(sigA.exp), "| algorithm", sigA.alg, "| labels", sigA.labels, "| original TTL", sigA.ttl);
console.log("DNSKEY RRSIG'ini imzolagan kalit:", sigDnskey.tag, "| A RRSIG'ini imzolagan kalit:", sigA.tag);
const ksk = dnskeys.find((k) => k.flags === 257)!;
const mine = net.toHex(sha256(net.concat(net.dns.encodeName("example.com"), ksk.rdata)), "");
console.log("DS digest o'zimiz hisoblagan bilan teng:", mine === ds.digest);
```

```text
 rol       | flags | algorithm | key_tag
-----------+-------+-----------+---------
 ZSK       | 256   | 13        | 39000
 KSK (SEP) | 257   | 13        | 57870
DS yozuvi: key tag 57870 algorithm 13 digest type 2
A yozuvining RRSIG muddati: 2026-12-14T15:57Z - 2027-01-14T15:57Z | algorithm 13 | labels 2 | original TTL 300
DNSKEY RRSIG'ini imzolagan kalit: 57870 | A RRSIG'ini imzolagan kalit: 39000
DS digest o'zimiz hisoblagan bilan teng: true
```

Jadvalda ikki kalit: ZSK (`flags` 256, tag 39000) va KSK (`flags` 257, tag 57870). DS yozuvi tag 57870, ya'ni KSK'ga ishora qiladi, DNSKEY RRset'ning RRSIG'i ham shu kalit bilan qo'yilgan. A yozuvini esa ZSK (39000) imzolagan. RRSIG'dagi `labels 2` `example.com` ikki label ekanini bildiradi (wildcard'dan sintez qilinmagani), `original TTL 300` A yozuvining TTL'i. Imzo muddati 30 kun. Oxirgi qator zanjirning asosiy bog'i: DS digest'i `hash(example.com nomi | KSK RDATA)` bilan teng. Ya'ni ota zona aynan shu kalitga ishora qilyapti.

Mavjud emaslikni isbotlash ham real baytlarda. `nope.example.com` ning NXDOMAIN javobi (DO bit yoqilgan) authority bo'limida SOA, NSEC va RRSIG'larni olib keladi:

```net run
// nope.example.com A so'rovi (DO=1): NXDOMAIN, authority bo'limida SOA va NSEC yozuvlari
const m = net.dns.decode(net.hex("fb7885830001000000060001046e6f7065076578616d706c6503636f6d0000010001076578616d706c6503636f6d000006000100000e10003d036e7331076578616d706c6503636f6d000a686f73746d6173746572076578616d706c6503636f6d0078c4291d00001c2000000384001275000000012c076578616d706c6503636f6d00002e000100000e10005f00060d0200000e106b48f0636b2011e39858076578616d706c6503636f6d0085baae493411c7cc5747385127ce6286d40bdbee39df9c2e769d94e353db362df8535ebd4a10bfd66d366efd88a5b183462cb4f8210fa77ae0e169b7d8a1c162076578616d706c6503636f6d00002f000100000e100022065f646d617263076578616d706c6503636f6d000009620180080003800040010140076578616d706c6503636f6d00002e000100000e10005f002f0d0200000e106b48f0636b2011e39858076578616d706c6503636f6d0045b119637745c5ccf03b7a409737e260b2f158556a0ed746182a4e0c0f0269414cde97359ac39534a236840539934f865b67c2e323f451a1d0bd869e70527787056d61696c32076578616d706c6503636f6d00002f000100000e100019036e7331076578616d706c6503636f6d000006400000000003056d61696c32076578616d706c6503636f6d00002e000100000e10005f002f0d0300000e106b48f0636b2011e39858076578616d706c6503636f6d00bce3ef7cecd6743d8bae06c3e56c0f657a839da5dcfd8cde2d5a80a93eb9dc901bbd65007192bba95054e79cee50395f3d93bc1702673388ca72257246f1c06d00002904d0000080000000"));
function nsec(rdata: Uint8Array) {
  const r = new net.Reader(rdata);
  const next = net.dns.readName(rdata, 0);
  r.skip(next.next);
  const types: string[] = [];
  while (!r.eof) {
    const window = r.u8(), len = r.u8();
    r.take(len).forEach((byte, i) => {
      for (let bit = 0; bit < 8; bit++) if (byte & (0x80 >> bit)) types.push(net.dns.types[window * 256 + i * 8 + bit] ?? String(window * 256 + i * 8 + bit));
    });
  }
  return { next: next.name, types: types.join(" ") };
}
console.log("rcode:", m.rcode, "| authority:", m.authority.map((r) => r.type).join(" "));
for (const r of m.authority.filter((x) => x.type === "NSEC")) {
  const n = nsec(r.rdata);
  console.log(r.name.padEnd(20), "->", n.next.padEnd(20), "[" + n.types + "]");
}
```

```text
rcode: NXDOMAIN | authority: SOA RRSIG NSEC RRSIG NSEC RRSIG
example.com.         -> _dmarc.example.com.  [A NS SOA MX TXT AAAA RRSIG NSEC DNSKEY HTTPS CAA]
mail2.example.com.   -> ns1.example.com.     [A RRSIG NSEC]
```

Ikkita NSEC bor. `mail2.example.com` dan `ns1.example.com` gacha bo'lgan NSEC `nope.example.com` ni qamrab oladi: kanonik tartibda `nope` aynan shu ikki nom orasiga tushadi, demak zonada yo'q. Apeksdagi NSEC (`example.com` dan `_dmarc.example.com` gacha) `*.example.com` wildcard nomi tushadigan oraliqni qamraydi va wildcard yozuvi ham yo'qligini isbotlaydi; shu sabab javobda ikkala NSEC va ularning RRSIG'lari keldi. Apeksdagi NSEC bitmap'i apeksda mavjud turlarni (`A NS SOA MX TXT AAAA DNSKEY HTTPS CAA` va yana `RRSIG NSEC`) sanaydi. Eslatma: lokal server NSEC zanjirini soddalashtirib qurgan, real autoritativ serverlar delegation va glue nomlarini ham hisobga oladi.

Endi buzilishlar. Bir xil zona ikki xil noto'g'ri variantda (alohida server nusxalari) ishga tushirilgan: birida `example.com` A imzosining muddati o'tgan, ikkinchisida `com.` zonadagi DS digest'i buzilgan. `delv` ikkalasini bogus deb rad etadi:

```bash
delv @127.0.0.1 -p 5370 -a root.key example.com A +vtrace 2>&1 | grep -E "RRSIG has expired|resolution failed"
delv @127.0.0.1 -p 5371 -a root.key example.com A +vtrace 2>&1 | grep -E "no valid|broken|resolution failed"
```

```text
;; validating example.com/A: verify failed due to bad signature (keyid=39000): RRSIG has expired
;; RRSIG has expired resolving 'example.com/A/IN': 127.0.0.1#5370
;; resolution failed: RRSIG has expired
;; validating example.com/DNSKEY: no valid signature found (DS)
;; no valid RRSIG resolving 'example.com/DNSKEY/IN': 127.0.0.1#5371
;; broken trust chain resolving 'example.com/A/IN': 127.0.0.1#5371
;; resolution failed: broken trust chain
```

Birinchi holatda imzolovchi kalit to'g'ri (39000), lekin vaqt oralig'idan chiqqan. Ikkinchisida `example.com` DNSKEY RRset'iga DS orqali ishonib bo'lmadi: DS digest'i hech bir kalitga mos kelmadi, zanjir uzildi. Oddiy resolver bunday holatda mijozga `SERVFAIL` beradi. `dig +cd` bilan esa ma'lumotni validatsiyasiz ko'rasiz: xato qayerda ekanini ajratishning birinchi qadami.

### Mashq: ishonch zanjirini tekshirish

Kriptografiyaning o'zi (imzo hisobi) kutubxonada, zanjir mantig'i esa siz yozadigan qism. Funksiya `secure`, `insecure` yoki sababi bilan `bogus` qaytaradi:

```net run
type Sig = { signerTag: number; inception: number; expiration: number; ok: boolean };
type Key = { tag: number; digest: string }; // digest: SHA-256(zona nomi | DNSKEY RDATA), hex
type Ds = { tag: number; digest: string };
type Zone = {
  name: string;
  keys: Key[]; // zonaning DNSKEY RRset'i
  dnskeySig: Sig; // DNSKEY RRset'dagi RRSIG
  ds?: Ds; // ota zonadagi shu zonaga tegishli DS (ildiz uchun yo'q)
  dsSig?: Sig; // DS RRset'dagi RRSIG (ota zonaning kaliti imzolagan)
};

// Ildizdan boshlab zonalar zanjiri, oxirgi zonada javob RRset'i va uning RRSIG'i.
// Natija: "secure", "insecure: ..." yoki "bogus: ..." (sabab bilan).
function validate(anchor: Ds, chain: Zone[], answerSig: Sig, now: number): string {
  // TODO: har zona uchun:
  //  1) kirish kaliti: ildizda trust anchor, boshqa zonada ota zonadagi DS (DS yo'q bo'lsa "insecure");
  //  2) DS RRSIG'i ota zonaning kaliti bilan, vaqt oralig'ida va ok=true bo'lishi kerak;
  //  3) zona DNSKEY'lari ichida tag va digest DS bilan teng kalit bo'lishi kerak;
  //  4) DNSKEY RRSIG'ini aynan shu kalit imzolagan bo'lishi, vaqt va ok tekshiriladi.
  // Oxirida javob RRSIG'i oxirgi zonaning biror kaliti bilan imzolangan bo'lishi kerak.
  return "secure";
}

const sig = (signerTag: number, ok = true): Sig => ({ signerTag, inception: 100, expiration: 900, ok });
const root: Zone = { name: ".", keys: [{ tag: 1, digest: "r-ksk" }, { tag: 2, digest: "r-zsk" }], dnskeySig: sig(1) };
const com: Zone = { name: "com.", keys: [{ tag: 11, digest: "c-ksk" }, { tag: 12, digest: "c-zsk" }], dnskeySig: sig(11), ds: { tag: 11, digest: "c-ksk" }, dsSig: sig(2) };
const ex: Zone = { name: "example.com.", keys: [{ tag: 21, digest: "e-ksk" }, { tag: 22, digest: "e-zsk" }], dnskeySig: sig(21), ds: { tag: 21, digest: "e-ksk" }, dsSig: sig(12) };
const anchor: Ds = { tag: 1, digest: "r-ksk" };

console.log(validate(anchor, [root, com, ex], sig(22), 500));
console.log(validate(anchor, [root, com, ex], sig(22), 1000));
```

```net test
const sg = (signerTag: number, ok = true, inception = 100, expiration = 900): Sig => ({ signerTag, inception, expiration, ok });
const zone = (name: string, k: number, parent?: { ds: Ds; signer: number }): Zone => ({
  name,
  keys: [{ tag: k, digest: name + "-ksk" }, { tag: k + 1, digest: name + "-zsk" }],
  dnskeySig: sg(k),
  ...(parent ? { ds: parent.ds, dsSig: sg(parent.signer) } : {}),
});
const rootZ = zone(".", 100);
const orgZ = zone("org.", 200, { ds: { tag: 200, digest: "org.-ksk" }, signer: 101 });
const siteZ = zone("example.org.", 300, { ds: { tag: 300, digest: "example.org.-ksk" }, signer: 201 });
const tA: Ds = { tag: 100, digest: ".-ksk" };

check("to'g'ri zanjir secure beradi", () => validate(tA, [rootZ, orgZ, siteZ], sg(301), 500) === "secure");
check("javob imzosining muddati o'tgan bo'lsa bogus", () => validate(tA, [rootZ, orgZ, siteZ], sg(301, true, 100, 400), 500).startsWith("bogus"));
check("ota zonadagi DS digest'i mos kelmasa bogus", () => {
  const bad = { ...siteZ, ds: { tag: 300, digest: "boshqa" } };
  return validate(tA, [rootZ, orgZ, bad], sg(301), 500).startsWith("bogus");
});
check("DS yo'q bo'lsa insecure (bogus emas)", () => {
  const noDs: Zone = { ...siteZ, ds: undefined, dsSig: undefined };
  return validate(tA, [rootZ, orgZ, noDs], sg(301), 500).startsWith("insecure");
});
check("imzo kriptografik noto'g'ri bo'lsa bogus", () => validate(tA, [rootZ, orgZ, siteZ], sg(301, false), 500).startsWith("bogus"));
check("noma'lum kalit bilan imzolangan javob bogus", () => validate(tA, [rootZ, orgZ, siteZ], sg(999), 500).startsWith("bogus"));
```

## Qachon qo'llamaslik kerak

**DNSSEC'ni shifrlash o'rnida o'ylash.** U faqat haqiqiylikni isbotlaydi. So'rovlar ochiq qoladi: maxfiylik uchun DoT/DoH (70-dars), resolver va mijoz orasidagi yo'l uchun ham.

**Boshqarilmaydigan imzolash.** Qo'lda imzolash yoki imzolash skripti nazoratsiz bo'lsa, birinchi muddat o'tishida domen validatsiya qiluvchi foydalanuvchilar uchun ishlamay qoladi. Imzolashni avtomatlashtiring (DNS provayder yoki imzolash xizmati) va expiration'ni monitoring qiling.

**DS bilan ehtiyotsizlik.** Provayder almashtirish yoki KSK rollover'da DS'ni noto'g'ri tartibda yangilash eng ko'p uchraydigan uzilish. Odatiy ehtiyotkor tartib: yangi kalitlar zonada e'lon qilinadi, yangi DS eski DS bilan birga qo'yiladi, ota zonadagi DS TTL'i o'tgach eskisi olib tashlanadi. DNSSEC'ni o'chirishda ham tartib teskari emas: avval DS olib tashlanadi, TTL o'tishi kutiladi, keyin zonadan imzolar olib tashlanadi.

**NSEC va ro'yxatni oshkor qilish.** NSEC zonadagi barcha nomlarni sanashga imkon beradi. Ichki nomlarni sir tutmoqchi bo'lsangiz, NSEC3 yordam beradi, lekin eng ishonchli yo'l bunday nomlarni ochiq imzolangan zonaga umuman qo'ymaslik.

**Hamma kutadi deb o'ylash.** Ko'p resolver validatsiya qiladi, ko'p domen imzolanmagan: imzosiz domen insecure va oddiy ishlaydi. Validatsiya qilmaydigan mijoz DNSSEC'dan foyda ko'rmaydi. Hujum ehtimolini kamaytirish uchun boshqa choralar (72-dars) ham kerak.

**Javob hajmi.** RRSIG va DNSKEY javobni katta qiladi: UDP'da kesilsa TCP'ga o'tiladi (65-dars). ECDSA kabi kichik imzoli algoritmlar bu narxni kamaytiradi.

## Production'da

- **Tashxis tartibi.** Domen ayrim foydalanuvchilarda `SERVFAIL` bersa: `dig +cd example.com` (validatsiyasiz) va `dig +dnssec example.com`ni solishtiring. `+cd` bilan ishlasa, muammo DNSSEC'da. So'ng `delv +vtrace example.com` qaysi bo'g'in buzilganini ko'rsatadi (imzo muddati, DS mos emasligi, kalit topilmadi).
- **DS va DNSKEY mosligi.** `dig example.com DS` (ota zonadan) va `dig example.com DNSKEY` natijalarini solishtiring: DS key tag'i KSK flags 257 li DNSKEY'ning tag'iga teng bo'lishi kerak (laboratoriyadagi hisob shu).
- **Muddatlar.** RRSIG expiration vaqtini monitoring qiling: kamida bir necha kun qolganda ogohlantirish; imzolash va ota zonaga DS yuborish jarayoni avtomatik bo'lsin.
- **Rollover.** Kalit almashtirishni TTL'larni hisobga olib rejalang (68-dars): DNSKEY va DS keshlari eski qiymatni TTL qadar saqlaydi.
- **Resolver tomoni.** Validatsiya qiluvchi resolver ishlatsangiz, bogus javoblar `SERVFAIL` sifatida ko'rinadi: ilovada bu `SERVFAIL` xatosi (Node.js'da `err.code` `dns.SERVFAIL` konstantasiga teng). Xatoni DNSSEC'ga bog'lash uchun avval `+cd` bilan tekshiring (71-dars).
- **AD bitiga ishonish.** Ilova resolver'dan `ad` ni faqat resolver bilan aloqa himoyalangan bo'lsa ishonchli deb hisoblasin (lokal resolver yoki DoT).

## Xulosa

- DNSSEC javobning haqiqiyligi va butunligini isbotlaydi: har RRset uchun RRSIG, kalitlar DNSKEY'da. Shifrlash va maxfiylik uning vazifasi emas.
- Ishonch zanjiri: ildiz trust anchor -> DS (ota zonada, hash(nom | DNSKEY)) -> bola KSK -> DNSKEY RRset RRSIG -> ZSK -> oddiy RRset RRSIG. Zanjirning har bo'g'ini imzolangan va muddatida bo'lishi kerak.
- Resolver holatlari: secure, insecure (DS yo'qligi isbotlangan), bogus (kutilgan zanjir buzilgan, SERVFAIL), indeterminate (trust anchor yo'q).
- NSEC (NSEC3) mavjud bo'lmagan nom yoki turni imzolangan holda isbotlaydi; NSEC nomlarni sanashga yo'l qo'yadi.
- `DO` imzolarni so'raydi, `AD` resolver validatsiya qilganini bildiradi, `CD` validatsiyani o'chiradi va tashxis uchun kerak.
- Ko'p uzilish zonaning o'zida emas: imzo muddati o'tishi va DS'ning kalitga mos kelmay qolishi. Muddatni monitoring qiling, rollover'ni TTL bilan rejalang, tashxisni `dig +cd` va `delv +vtrace` bilan boshlang.
