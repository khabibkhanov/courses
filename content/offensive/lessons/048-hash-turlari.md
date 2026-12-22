---
n: 48
slug: hash-turlari
title: "Hash turlari va ularni aniqlash: nima uchun tuz va sekin hash muhim"
summary: "Saqlangan parol hosilalarini formatiga qarab tanish: NT hash, tuzsiz MD5 va SHA, sha512crypt, yescrypt, bcrypt, Argon2id, PBKDF2. Nega 32 belgili hex satr bir nechta algoritmga mos keladi. Tuz, pepper, work factor va xotira talabi nimani hal qiladi, OWASP va NIST parametrlari, eskirgan sxemadan ko'chish va laboratoriyada narxni hisoblash."
duration: 50
sources:
  - id: cs-password-storage
    note: "Argon2id, scrypt, bcrypt, PBKDF2 parametrlari; salting, peppering, work factor va eski hash'larni yangilash bo'limlari"
  - id: rfc-8018
    note: "4.1 (tuz), 4.2 (iteratsiya soni), 5.2 (PBKDF2)"
  - id: ms-ntlm
    note: "NTLM protokoli haqida umumiy sahifa; NT hash ta'rifi MS-NLMP dagi NTOWFv1: MD4(UNICODE(parol))"
  - id: hashcat-examples
    note: "Hash formatlarining namunalar katalogi: satr ko'rinishi bo'yicha tanish uchun ma'lumotnoma"
quiz:
  - q: "Audit paytida konfiguratsiyada 32 ta hex belgili qiymat topildi. Uni NT hash deb yozishdan oldin nima kerak?"
    options:
      - "Hech narsa: 32 ta hex belgi NT hash formatining yagona va aniq belgisi"
      - "Manbani aniqlash kerak: MD5 va MD4 ham xuddi shunday ko'rinishda bo'ladi"
      - "Uzunligini qayta sanash: SHA-1 ham 32 belgili, ikkisini adashtirish mumkin"
      - "Internetdagi qidiruv xizmatiga qo'yib, qaysi turdagi hash ekanini bilish"
    answer: 1
    explain: "32 hex - 128 bit, bunga NT, MD5 va MD4 mos keladi. SHA-1 40 belgili. Mijoz sirini tashqi xizmatga yuborish esa sizdirish bo'ladi."
  - q: "Ikki foydalanuvchining bazadagi qiymati bir xil. Bundan qaysi xulosa chiqadi?"
    options:
      - "Ikkalasining paroli bir xil va sxemada tuz yo'q yoki u umumiy"
      - "Hash funksiyasi buzilgan: ikki xil parol bir qiymatga tushib qolgan"
      - "Ikkala akkaunt bitta odamniki: hash foydalanuvchiga bog'lab hisoblanadi"
      - "Har akkauntda alohida tuz bor, lekin ikkalasining paroli bir xil"
    answer: 0
    explain: "Har akkauntga alohida tasodifiy tuz bo'lsa, bir xil parol ham turli qiymat beradi. Bir xil qiymat amalda bir xil parol va umumiy yoki yo'q tuz degani."
  - q: "Tuz nimani qilmaydi?"
    options:
      - "Oldindan hisoblangan jadvallarni foydasiz qiladi"
      - "Bir xil parolli akkauntlarni yashiradi"
      - "Bitta zaif parolni taxmin qilishni sekinlatadi"
      - "Har akkauntni alohida ishlashga majbur qiladi"
    answer: 2
    explain: "Tuz sir emas va hash bilan birga saqlanadi. Bitta akkauntga qaratilgan taxmin narxi o'zgarmaydi: uni work factor oshiradi."
  - q: "OWASP Password Storage Cheat Sheet yangi tizim uchun birinchi bo'lib qaysi variantni tavsiya qiladi?"
    options:
      - "SHA-256 va har xil tasodifiy tuz"
      - "MD5 ni tuz bilan 1000 marta hashlash"
      - "Parolni AES bilan shifrlab saqlash"
      - "Argon2id (19 MiB, t=2, p=1)"
    answer: 3
    explain: "Argon2id xotira talab qiladi va parallel apparatda taxminni qimmatlashtiradi. SHA-256 tez, shuning uchun parol saqlashga yaramaydi. Shifrlash kalit bilan orqaga qaytadi."
  - q: "PBKDF2-HMAC-SHA256 bilan 1000 iteratsiya ishlatilayotgan portal topildi. Eng to'g'ri tavsiya qaysi?"
    options:
      - "Sxema PBKDF2 bo'lgani uchun yetarli, iteratsiya soni uncha muhim emas"
      - "Iteratsiyani 600000 ga yoki Argon2id'ga ko'tarib, kirishda qayta hash qilish"
      - "Tuzni olib tashlash: hisoblash tezlashadi va iteratsiyani oshirish osonlashadi"
      - "Bazadagi parollarni ochiq ko'rinishda o'qib, hammasini bir kechada qayta hashlash"
    answer: 1
    explain: "PBKDF2 sekinligi iteratsiya soniga bog'liq. Parol ochiq saqlanmaydi, shuning uchun migratsiya kirish paytida (yoki eski hash ustiga qatlam qo'yib) qilinadi."
  - q: "Active Directory'dagi NT hash sxemasini tuzli qilib o'zgartirib bo'lmaydi. Himoya nimaga tayanadi?"
    options:
      - "Uzun parol va blocklist, domain controller'ni Tier 0 deb himoyalash, MFA"
      - "Hech narsaga: AD'da tuz yo'qligi uchun parollarni himoyalashning imkoni yo'q"
      - "Parolni har hafta almashtirishga: shunda o'g'irlangan hash darhol eskirib qoladi"
      - "NT hash'ni jurnalga yozib borishga: qiymat o'zgarsa, o'g'irlik darhol ko'rinadi"
    answer: 0
    explain: "Format protokollarga bog'langan. Shuning uchun hash'ning o'g'irlanmasligi va ochilsa ham qiyin bo'lishi muhim. Tez-tez almashtirish parollarni zaiflashtiradi (49-dars)."
task:
  title: "Saqlash sxemasini baholash"
  prompt: |
    `verdict(s)` funksiyasini yozing. U saqlangan qiymat satrini oladi, `pt.hash.identify` natijasiga qarab baho qaytaradi:

    1. Format tanilmasa (`candidates` bo'sh): `"noaniq"`.
    2. `slow` false bo'lsa (tez yoki tuzsiz sxema): `"almashtirish"`.
    3. PBKDF2-HMAC-SHA256 va iteratsiya 600000 dan kam bo'lsa: `"kuchaytirish"`.
    4. bcrypt va cost 10 dan kam bo'lsa: `"kuchaytirish"`.
    5. `argon2i` yoki `argon2d` bo'lsa: `"kuchaytirish"`; `argon2id` bo'lib OWASP'ning eng kam juftliklaridan (m KiB, t: 47104,1; 19456,2; 12288,3; 9216,4; 7168,5) birortasiga ham yetmasa: `"kuchaytirish"`.
    6. Qolgan hollarda: `"maqbul"`.

    Starter faqat `slow` ga qaraydi.
  lang: ts
  starter: |
    function verdict(s: string): string {
      const h = pt.hash.identify(s);
      // TODO: tanilmagan format va parametrlarni ham tekshiring
      return h.slow ? "maqbul" : "almashtirish";
    }

    console.log(verdict("pbkdf2_sha256$1000$abc$def"));
  solution: |
    function verdict(s: string): string {
      const h = pt.hash.identify(s);
      if (h.candidates.length === 0) return "noaniq";
      if (!h.slow) return "almashtirish";
      const name = h.candidates[0];
      const p = h.params as Record<string, number>;
      if (name === "PBKDF2-HMAC-SHA256" && p.iterations < 600000) return "kuchaytirish";
      if (name === "bcrypt" && p.cost < 10) return "kuchaytirish";
      if (name === "argon2i" || name === "argon2d") return "kuchaytirish";
      if (name === "argon2id") {
        const min = [[47104, 1], [19456, 2], [12288, 3], [9216, 4], [7168, 5]];
        if (!min.some(([m, t]) => p.m >= m && p.t >= t)) return "kuchaytirish";
      }
      return "maqbul";
    }

    console.log(verdict("pbkdf2_sha256$1000$abc$def"));
  solutionNotes: |
    - `slow` faqat sxema ataylab sekin qilinganmi deydi, parametr yetarlimi demaydi.
    - Tanilmagan format birinchi tekshiriladi: `slow` u holda `null` va uni "almashtirish" deb o'qib yuborish mumkin.
    - Argon2 uchun xotira va iteratsiya birga baholanadi: juftliklardan biriga yetish kifoya.
    - Boshqa sxemalar (scrypt, PBKDF2-SHA512) uchun real ishda alohida chegaralar qo'shiladi; mashqda ular ko'rilmaydi.
  checklist:
    - "tanilmagan satr \"noaniq\""
    - "tez hash \"almashtirish\""
    - "PBKDF2 va bcrypt parametrlari solishtiriladi"
    - "argon2id juftliklardan biriga yetsa \"maqbul\""
---

## Muammo

Avtopark MChJ dasturchisi zaxira nusxa topib keladi: `users` jadvalida `password_hash` ustuni bor. Rahbar so'raydi: "Parollar hash qilingan, demak xavf yo'qmi?" Javob ustundagi satrlarga bog'liq. Bir xil "hash qilingan" so'zi ostida bir zumda taxmin qilinadigan tuzsiz MD5 ham, har taxmini sezilarli vaqt va o'nlab megabayt xotira talab qiladigan Argon2id ham bo'lishi mumkin.

Baholovchi uchun ikki amaliy vazifa bor. Birinchisi: qiymat qaysi sxemaga tegishli ekanini to'g'ri aniqlash va noaniq joyda taxmin qilmaslik. Ikkinchisi: sxema himoya beradimi, yo'qmi va qanday ko'chiriladi degan savolga javob berish. 47-darsdagi offline toifada lockout va log yo'q, himoyaning asosiy qismi aynan shu darsdagi tanlovlar.

## Asosiy g'oya

### Hash, shifrlash va parol hash

**Hash funksiyasi** ma'lumotdan belgilangan uzunlikdagi qiymat chiqaradi va orqaga qaytmaydi. **Shifrlash** kalit bilan orqaga qaytadi, shuning uchun parol saqlashga mos emas: kalit server bilan birga o'g'irlansa, hamma parol ochiladi. Orqaga qaytmaslik esa o'zi yetarli emas. Hujumchi teskari funksiya qidirmaydi, u taxminni hash qilib solishtiradi. Demak muhim savol: bitta taxmin qancha turadi va parol nechta taxmindan keyin topiladi (AppSec kursining 44 va 54-darslari).

SHA-256 kabi umumiy hash'lar tez bo'lishi uchun yaratilgan. Parol saqlash sxemalari esa ataylab sekin: parol, tuz va narx parametrini oladi. NIST SP 800-63B-4 verifier parollarni offline hujumga chidamli ko'rinishda, tuz va mos parol hash sxemasi bilan saqlashini talab qiladi, narx parametri serverga zarar bermaydigan darajada yuqori bo'lishi va vaqt o'tishi bilan oshirilishi tavsiya etiladi.

### Tuz, pepper va work factor

**Tuz (salt)** har akkaunt uchun alohida tasodifiy qiymat, hash bilan birga saqlanadi va sir emas. U ikki narsani beradi: oldindan hisoblangan jadvallar ("rainbow table") ish bermaydi va bir xil parolli akkauntlar bir xil ko'rinmaydi; hujumchi har akkauntni alohida ishlashga majbur. NIST kamida 32 bitli tuzni talab qiladi, RFC 8018 ning 4.1 bo'limi esa kamida 8 oktet (64 bit) tavsiya qiladi.

**Pepper** - barcha parollar uchun umumiy sir, bazadan alohida (sir ombori yoki HSM) saqlanadi. Faqat baza sizsa, pepper bo'lmasdan taxminni tekshirib bo'lmaydi. NIST ham verifier'da alohida saqlanadigan kalit bilan qo'shimcha qatlamni tavsiya qiladi. OWASP ogohlantiradi: pepper o'zi xavfsizlik xossasi bermaydi va u sizsa, uni almashtirish parollarni tiklashni talab qiladi.

**Work factor** bitta hisoblash narxini belgilaydi: PBKDF2 da iteratsiya soni, bcrypt da cost (ish 2 ning darajasi bo'yicha o'sadi), Argon2id va scrypt da vaqt bilan birga **xotira** talabi. Xotira talabi muhim, chunki ko'p parallel yadroli apparatda xotira cheklovi taxminni qimmatlashtiradi.

RFC 8018 ning 4.2 bo'limi kamida 1000 iteratsiyani tavsiya sifatida keltiradi. Bu tarixiy quyi chegara: hozirgi OWASP cheat sheet PBKDF2-HMAC-SHA256 uchun 600000 ni ko'rsatadi. Standartdagi minimal son va hozirgi tavsiya bir narsa emas.

### Satrdan sxemani tanish

Zamonaviy sxemalar qiymat ichida o'z nomi va parametrlarini saqlaydi:

| Ko'rinish | Sxema | Izoh |
|---|---|---|
| `$2a$`, `$2b$`, `$2y$` | bcrypt | keyingi ikki raqam cost; faqat birinchi 72 bayt hisobga olinadi |
| `$argon2id$v=19$m=...,t=...,p=...$` | Argon2id | parametrlar satrning o'zida |
| `$6$` yoki `$5$` | sha512crypt, sha256crypt | Linux `/etc/shadow`; `rounds=` bo'lmasa 5000 |
| `$y$` | yescrypt | ba'zi yangi distributivlarda standart |
| `$1$` | md5crypt | eskirgan |
| `pbkdf2_sha256$...` | PBKDF2 | iteratsiya soni ikkinchi maydonda |
| 32 hex | NT, MD5 yoki MD4 | satrdan aniqlab bo'lmaydi |
| 40 hex | SHA-1 | tez |
| 64 hex | SHA-256 yoki SHA3-256 | tez |

Hashcat loyihasining namuna sahifasi shunday formatlarning katta katalogi; u satr ko'rinishini solishtirish uchun ma'lumotnoma. Muhim qoida: **uzunlik va alifbo faqat nomzodlar ro'yxatini beradi**. 32 hex satr uchun aniqlik manbadan keladi: Windows NTDS eksportidan olingan bo'lsa NT, eski PHP ilovasining jadvalidan bo'lsa ko'pincha MD5, ammo bu ham kod bilan tasdiqlanadi.

## Chuqurroq: NT hash, eski sxemalar va ko'chish

### NT hash

Microsoft'ning MS-NLMP spetsifikatsiyasida NTOWFv1 ta'rifi qisqa: `MD4(UNICODE(Passwd))`. Ya'ni parol UTF-16LE ko'rinishida olinib, MD4 hisoblanadi. Unda tuz ham, iteratsiya ham yo'q. Natija: bir xil parol domendagi barcha akkauntlarda (va boshqa domenlarda ham) bir xil qiymat beradi va taxmin arzon. Format NTLM va boshqa mexanizmlarga bog'langan, administrator uni "tuzli" qilib qo'ya olmaydi (NTLM protokoli 57-darsda). Shu sababli AD'da himoya uzun parol, blocklist, domain controller va uning zaxiralarini eng yuqori darajada himoyalash hamda MFA'ga tayanadi.

### Tez hash'ning haqiqiy muammosi

Tuzli SHA-256 ham tez. Tuz har akkauntni alohida ishlatadi, lekin bitta muhim akkaunt (administrator) uchun tuz hech narsa qo'shmaydi. Sekin sxema esa har taxminni ko'p marta qimmatlashtiradi. Ikki chora bir-birini almashtirmaydi: **tuz ko'plikka, work factor har bir taxminga qarshi**.

### Ko'chish

Parolning ochiq qiymati serverda yo'q, shuning uchun eski hash'ni to'g'ridan-to'g'ri o'girib bo'lmaydi. OWASP ikki yo'lni tasvirlaydi:

1. **Kirishda qayta hash qilish.** Foydalanuvchi kirganda parol tekshiriladi va yangi sxema bilan qayta saqlanadi. Kirmaydigan akkauntlar eski holda qoladi; uzoq vaqt faol bo'lmaganlarini o'chirib, parol tiklashni talab qilish mumkin.
2. **Qatlam qo'yish.** Eski hash yangi sekin sxemaga kirish qilinadi (masalan `bcrypt(md5(parol))` ko'rinishida). Parolsiz bir zumda butun bazani ko'taradi, lekin qatlamli sxema kuchsizroq bo'lishi mumkin, shuning uchun keyingi kirishda to'g'ri sxemaga almashtiriladi.

Ikkala holda ham qiymat ichida algoritm va parametrlar saqlanadi, shunda bir necha avlod birga yashaydi. NIST ham sxema va narx parametrini saqlab qo'yishni tavsiya qiladi.

bcrypt uchun 72 bayt cheklovi alohida e'tibor talab qiladi: undan uzun parol kesiladi, NIST esa butun parol tekshirilishini talab qiladi.

### Audit savollari: sxemani kodda qanday tekshirish kerak

Satr ko'rinishi boshlang'ich nuqta, xulosa esa koddan chiqadi. Node.js ilovasida tekshiruvchi quyidagi savollarga javob oladi:

1. Parol qaysi funksiya bilan hash qilinadi va parametrlar qayerda turadi: kodda o'zgarmasmi, konfiguratsiyadami, muhit bo'yicha farq qiladimi? Test muhiti uchun pasaytirilgan cost ba'zan production'ga o'tib ketadi.
2. Tuz har chaqiruvda `crypto.randomBytes` kabi kriptografik generatordan olinadimi? Foydalanuvchi id'si yoki email'dan yasalgan tuz bashorat qilinadi va akkaunt ko'chirilganda takrorlanadi. Laboratoriya portalida tuz determinizm uchun akkaunt nomidan yasalgan, real tizimda bunday qilinmaydi.
3. Solishtirish kutubxonaning tekshirish funksiyasi yoki `crypto.timingSafeEqual` bilan bajariladimi?
4. Eski sxemadagi yozuvlar qoldimi? Migratsiya kodi bor bo'lsa ham, bazada necha foiz yozuv eski formatda ekanini sanash kerak: prefiks bo'yicha oddiy guruhlash yetadi va hech qanday qiymatni o'qib chiqishni talab qilmaydi.
5. Parol boshqa joyda ham saqlanmayaptimi: so'rov loglari, xato kuzatish xizmati, navbat xabarlari? Eng kuchli hash ham logga tushgan ochiq parolni qutqarmaydi.

To'rtinchi savol ko'pincha eng katta topilmani beradi. Hujjatda "Argon2id ishlatamiz" deb yozilgan bo'lishi mumkin, bazadagi yozuvlarning yarmi esa hech qachon qayta kirmagan foydalanuvchilarning eski MD5 qiymati. Shuning uchun baho "qaysi sxema" degan savolga emas, "qancha akkaunt qaysi sxemada va ular orasida imtiyozlilari bormi" degan savolga javob berishi kerak.

## Misol: bir xil parol, turli sxema

Laboratoriyada faqat o'ylab topilgan qiymatlar ishlatiladi va hech qayerga so'rov ketmaydi. Ikki xodim bir xil parol tanlagan holatni olamiz: ikkalasida ham `Bahor2026`.

```pt run
const pw = "Bahor2026";
for (const user of ["n.yusupova", "b.aliyev"]) {
  console.log(user.padEnd(11), "nt:", pt.hash.nt(pw));
  console.log(user.padEnd(11), "md5:", pt.hash.md5(pw));
  console.log(user.padEnd(11), "pbkdf2:", pt.hash.pbkdf2(pw, "tuz-" + user, 1000).slice(0, 32) + "...");
}
```

```text
n.yusupova  nt: beda8201bbe72ec17512eb217360a714
n.yusupova  md5: af3826ee5f3fdaf7338f8d82e7ced8cf
n.yusupova  pbkdf2: df5a21966bf9eed130c28ad48135c3b6...
b.aliyev    nt: beda8201bbe72ec17512eb217360a714
b.aliyev    md5: af3826ee5f3fdaf7338f8d82e7ced8cf
b.aliyev    pbkdf2: daa8c1793992b112cc20f8022a92afa8...
```

NT va MD5 qiymatlari ikki akkauntda bir xil: bitta parol ochilsa, ikkinchisi ham ochiladi va bazani ko'rgan odam buni hash'ni ochmasdan ham biladi. PBKDF2 qiymatlari tuz tufayli boshqacha. Laboratoriyadagi 1000 iteratsiya brauzer uchun va ataylab past; real tizimda bunday qiymat topilma bo'ladi.

Endi turli ko'rinishdagi satrlarni tanishga beramiz. Qiymatlar o'ylab topilgan va hech qaysi parolga tegishli emas (32 hex'dan tashqari).

```pt run
const samples = [
  "$2b$12$" + "a".repeat(53),
  "$argon2id$v=19$m=19456,t=2,p=1$c2FsdHNhbHQ$aGFzaGhhc2g",
  "$6$abcd$" + "a".repeat(86),
  "pbkdf2_sha256$1000$tuz$qiymat",
  pt.hash.nt("Bahor2026"),
  "salom",
];
pt.table(samples.map((s) => {
  const h = pt.hash.identify(s);
  return {
    satr: s.slice(0, 14) + "...",
    nomzod: h.candidates.join(" / ") || "-",
    sekin: h.slow === null ? "?" : h.slow ? "ha" : "yo'q",
    parametr: Object.entries(h.params).map(([k, v]) => `${k}=${v}`).join(" ") || "-",
  };
}));
```

```text
 satr              | nomzod                | sekin | parametr
-------------------+-----------------------+-------+--------------------------------
 $2b$12$aaaaaaa... | bcrypt                | ha    | variant=2b cost=12 rounds=4096
 $argon2id$v=19... | argon2id              | ha    | v=19 m=19456 t=2 p=1
 $6$abcd$aaaaaa... | sha512crypt           | ha    | rounds=5000
 pbkdf2_sha256$... | PBKDF2-HMAC-SHA256    | ha    | iterations=1000
 beda8201bbe72e... | NT (NTLM) / MD5 / MD4 | yo'q  | -
 salom...          | -                     | ?     | -
```

Beshinchi qatorda uch nomzod turibdi: vosita ham, odam ham faqat satrga qarab tanlay olmaydi. Hisobotga "32 hex qiymat, manba: ..." deb yoziladi va manba nomlanadi. Parametrlar (`cost`, `m`, `t`, `rounds`, `iterations`) aynan audit xulosasining dalili: ularni yozib oling.

Narx farqini hisob bilan ko'ramiz. Soniyasiga `H` ta hisoblash **faraz**: real tezlik apparat va algoritmga bog'liq, o'lchovsiz son yozilmaydi.

```pt run
const H = 1e10; // faraz: soniyasiga tez hash hisoblash soni
const keyspace = { charset: 26, length: 9 };
for (const [name, cost] of [["tuzsiz tez hash", 1], ["PBKDF2 1000", 1000], ["PBKDF2 600000", 600000]] as const) {
  const r = pt.password.crackTime({ keyspace, hashRate: H, cost });
  console.log(name.padEnd(16), "eng yomon holat:", r.worst);
}
```

```text
tuzsiz tez hash  eng yomon holat: 9 daqiqa
PBKDF2 1000      eng yomon holat: 6.3 kun
PBKDF2 600000    eng yomon holat: 10.3 yil
```

Hisob modelida iteratsiya soni narxni to'g'ridan-to'g'ri ko'paytiradi. Ikki ogohlantirish. Birinchisi: bu `26^9` barcha variantlar uchun; odam tanlagan parol bunday fazoni to'ldirmaydi, lug'at va qoida bilan ancha oldin topiladi (49 va 50-darslar). Ikkinchisi: Argon2id va scrypt da xotira talabi apparat tezligini boshqacha cheklaydi, shuning uchun ularni bitta ko'paytirish bilan ifodalab bo'lmaydi.

### Mashq: saqlash sxemasini baholash

```pt run
function verdict(s: string): string {
  const h = pt.hash.identify(s);
  // TODO: tanilmagan format va parametrlarni ham tekshiring
  return h.slow ? "maqbul" : "almashtirish";
}

console.log(verdict("pbkdf2_sha256$1000$abc$def"));
```

```pt test
const b = (cost: string) => "$2b$" + cost + "$" + "a".repeat(53);
const a = (kind: string, m: number, t: number) => `$${kind}$v=19$m=${m},t=${t},p=1$c2FsdHNhbHQ$aGFzaGhhc2g`;
check("tanilmagan satr noaniq", () => verdict("salom") === "noaniq");
check("32 hex tez hash: almashtirish", () => verdict(pt.hash.md5("x")) === "almashtirish");
check("PBKDF2 1000: kuchaytirish", () => verdict("pbkdf2_sha256$1000$abc$def") === "kuchaytirish");
check("PBKDF2 600000: maqbul", () => verdict("pbkdf2_sha256$600000$abc$def") === "maqbul");
check("bcrypt 08 kuchaytirish, 12 maqbul", () => verdict(b("08")) === "kuchaytirish" && verdict(b("12")) === "maqbul");
check("argon2id juftliklari", () => verdict(a("argon2id", 19456, 2)) === "maqbul" && verdict(a("argon2id", 4096, 1)) === "kuchaytirish" && verdict(a("argon2i", 65536, 3)) === "kuchaytirish");
```

## Qachon qo'llamaslik kerak

**Qiymatni tashqi xizmatga yubormang.** Mijoz hash'ini onlayn "tanish" yoki "ochish" saytiga qo'yish ma'lumotni begonaga berish demakdir. Tanish mahalliy, format qoidalari bilan qilinadi.

**Noaniqlikni yashirmang.** "Bu NT hash" deb manbasiz yozish noto'g'ri tavsiyaga olib boradi: MD5 bo'lsa, tuzatish butunlay boshqacha.

**Shaxsiy ma'lumotli jadvalni to'liq ko'chirmang.** Sxemani baholash uchun bir necha test akkaunti qiymati yoki koddagi hash sozlamasi yetadi. Ko'pincha mijozdan hash emas, konfiguratsiyani va kodni so'rash yetarli.

**Parametrni serverni o'ylamasdan ko'tarmang.** Juda yuqori work factor login so'rovlarining o'zini qimmat qiladi va rate limit bo'lmasa xizmatni rad etish yo'liga aylanadi. OWASP hisoblash bir soniyadan kam bo'lishini mo'ljal qiladi va o'z apparatingizda o'lchashni maslahat beradi.

**"Hash qilingan" degani "shifrlangan" degani emas** va aksincha. Hisobotda atamani aniq ishlating.

## Himoyachi nuqtai nazaridan

Offline taxmin log qoldirmaydi, shuning uchun himoyachi ikki joyga e'tibor beradi. Birinchisi: hash'ning tashqariga chiqishini aniqlash va oldini olish (baza va zaxira nusxalarga kirish nazorati va auditi, domain controller ma'lumot bazasiga murojaat, katta hajmli eksport). Ikkinchisi: sizgan bo'lsa ham vaqt yutish, ya'ni sekin sxema va uzun parollar.

Tekshiruv egasi uchun oddiy: kodda va konfiguratsiyada ishlatilayotgan sxema va parametrlarni ko'rish.

```bash
# Linux: yangi parollar uchun sozlangan sxema (PAM sozlamasi bundan ustun kelishi mumkin)
grep -E '^ENCRYPT_METHOD' /etc/login.defs
```

Hisobot bandi quyidagilarni ko'rsatadi: qaysi saqlash joyi, qaysi sxema va parametrlar, tuz bor-yo'qligi, dalil (kod qatori yoki konfiguratsiya), tavsiya etilgan sxema va ko'chirish rejasi. Parol yoki hash qiymati hisobotga kiritilmaydi (8-dars).

## Xulosa

- Parol saqlashda muhim savol: bitta taxmin qancha turadi.
- Tuz bir xil parolni yashiradi va jadvallarni yo'q qiladi; work factor va xotira talabi har taxminni qimmatlashtiradi.
- 32 hex satr NT, MD5 yoki MD4 bo'lishi mumkin: aniqlikni manba beradi.
- NT hash tuzsiz va o'zgartirib bo'lmaydi; himoya parol, Tier 0 nazorati va MFA'da.
- Yangi tizimda Argon2id; PBKDF2 ishlatilsa OWASP parametrlari; eski hash kirishda ko'chiriladi.
- Keyingi dars parolning o'ziga o'tadi: siyosat, uzunlik va NIST SP 800-63B-4.
