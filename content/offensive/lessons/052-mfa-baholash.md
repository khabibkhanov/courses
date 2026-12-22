---
n: 52
slug: mfa-baholash
title: "MFA'ni baholash: zaif joylar va phishing-resistant MFA"
summary: "Multi-factor authentication yoqilganini emas, qanday hujumga chidashini baholash: SMS, TOTP, push va FIDO2 farqi NIST SP 800-63B-4 va CISA bo'yicha, push charchog'i (T1621), ro'yxatdan o'tkazish va tiklash yo'llari, login'dan keyingi session. Laboratoriyada MFA inventari, TOTP kodining bir marta qabul qilinishi, parol to'g'ri, lekin ikkinchi faktor yo'q holatining izi va push so'rovlari seriyasini aniqlash."
duration: 55
sources:
  - id: nist-63b
    note: "3.1.3 out-of-band (email taqiqi, PSTN, sirni ko'chirmasdan tasdiqlash qabul qilinmasligi), 3.2.5 phishing resistance, 3.2.9 restricted authenticator, OTP'ni bir marta qabul qilish, AAL2 reauthentication"
  - id: cisa-phishing-resistant-mfa
    note: "MFA turlari kuchi bo'yicha tartibi (FIDO/PKI, ilova OTP va raqam kiritishli push, oddiy push, SMS), phishing, push bombing, SS7 va SIM swap tahdidlari"
  - id: webauthn
    note: "Public key credential ma'lum Relying Party'ga bog'langan va faqat unga javob beradi"
  - id: rfc-6238
    note: "30 soniyalik default qadam, bir OTP ikkinchi marta qabul qilinmaydi, tarmoq kechikishi uchun ko'pi bilan bitta qadam tavsiyasi"
  - id: attack-t1621
    note: "MFA so'rovlarini ko'p yaratish: foydalanuvchini charchatib tasdiqlatish"
quiz:
  - q: "Mijoz: \"hamma xodimda MFA bor, demak parol o'g'irlansa ham xavf yo'q\". Baholovchi birinchi bo'lib nimani aniqlaydi?"
    options:
      - "Parol siyosatidagi minimal uzunlik va parolni almashtirish muddatini"
      - "MFA usuli, MFA'siz yo'llar, ro'yxatga olish va tiklash tartibini"
      - "Xodimlar telefonidagi authenticator ilovasining versiyasini va yangilanishini"
      - "Hech narsani: hamma xodimda MFA bo'lsa, bu yo'nalishda topilma bo'lmaydi"
    answer: 1
    explain: "Xavf usulning turiga, chetda qolgan protokol va akkauntlarga hamda qo'shish va tiklash yo'liga bog'liq. Zaif tiklash jarayoni kuchli faktorni ham bekor qiladi."
  - q: "Qaysi usul NIST SP 800-63B-4 bo'yicha phishing'ga chidamli?"
    options:
      - "TOTP ilovasi: kod har 30 soniyada o'zgargani uchun uni uzatib bo'lmaydi"
      - "Raqam kiritishli push: foydalanuvchi raqamni ko'rib, soxta saytni darhol sezadi"
      - "SMS kod: u faqat foydalanuvchining o'z telefoniga kelgani uchun uzatilmaydi"
      - "FIDO2/WebAuthn kaliti: javob u ro'yxatdan o'tgan domenga qat'iy bog'langan"
    answer: 3
    explain: "Phishing'ga chidamlilik foydalanuvchi hushyorligiga tayanmasligi kerak. Qo'lda kiritiladigan kod (TOTP, SMS) va push vositachi saytga berilishi yoki shoshib tasdiqlanishi mumkin; FIDO2 kaliti soxta domenga javob bermaydi."
  - q: "VPN logida: parol to'g'ri, lekin ikkinchi faktor o'tmagan, manba odatdagidan boshqa. Bu nima uchun muhim?"
    options:
      - "Parol begona qo'lda bo'lishi mumkin: uni almashtirib, manbani tekshirish kerak"
      - "Muhim emas: MFA kirishni to'xtatgani uchun parol hali ham xavfsiz hisoblanadi"
      - "Foydalanuvchi telefonini yo'qotgan: faqat ikkinchi faktor qurilmasini yangilash kerak"
      - "Bu TOTP soati noto'g'riligi: telefon vaqtini sinxronlash bilan masala yopiladi"
    answer: 0
    explain: "Ikkinchi faktor o'z ishini qildi, lekin birinchi faktor buzilgan. Parolni tashlab qo'yish qolgan MFA'siz yo'llarni ochiq qoldiradi."
  - q: "Foydalanuvchi 10 daqiqada 7 ta push so'rovini rad etdi, 8-sini tasdiqladi. SOC nima qiladi?"
    options:
      - "Tasdiqlangan push foydalanuvchi o'zi kirganini isbotlaydi, rad etishlar esa tasodifiy bosilgan"
      - "Rad etilgan 7 ta so'rovni qayd etadi, 8-sessiya esa MFA'dan o'tgani uchun ochiq qoldiriladi"
      - "Akkauntni buzilgan deb sanaydi: sessiyalarni bekor qiladi, parolni almashtiradi, egasi bilan tasdiqlaydi"
      - "Push'ni o'chirib, vaqtincha faqat parolga qaytadi: so'rovlar oqimi to'xtasa, xavf ham yo'qoladi"
    answer: 2
    explain: "Rad etishlardan keyin tasdiq push charchog'i (T1621) belgisi. Sessiya allaqachon berilgan bo'lishi mumkin, shuning uchun faqat parolni almashtirish yetmaydi."
  - q: "TOTP kodi muvaffaqiyatli ishlatildi va o'sha 30 soniya ichida yana yuborildi. To'g'ri server xatti-harakati qaysi?"
    options:
      - "Rad etiladi: bitta OTP kodi faqat bir marta qabul qilinadi"
      - "Qabul qilinadi, chunki 30 soniyalik vaqt oynasi hali ochiq"
      - "Birinchi so'rov bilan bir xil IP'dan kelsa qabul qilinadi"
      - "Akkaunt darhol o'chiriladi, chunki kod ikki marta keldi"
    answer: 0
    explain: "RFC 6238 va NIST ikkalasi takroriy qabulni taqiqlaydi: aks holda ko'rib yoki ushlab qolingan kod shu oynada qayta ishlatiladi."
  - q: "Admin akkaunti FIDO2 kalitiga o'tdi, lekin zaxira usul sifatida SMS kod qoldirilgan. Baholash xulosasi qaysi?"
    options:
      - "Akkaunt phishing'ga chidamli: asosiy usul FIDO2 kalit, zaxira usul baholanmaydi"
      - "Xavf yo'q: SMS zaxira faqat kalit yo'qolganda ishlaydi, hujumchi uni tanlay olmaydi"
      - "Akkaunt SMS darajasida himoyalangan: kirishda shu usulni tanlash mumkin"
      - "Topilma faqat adminning telefon raqami ochiq manbalarda oshkor bo'lgan bo'lsa yoziladi"
    answer: 2
    explain: "Akkaunt himoyasi qabul qilinadigan eng zaif usul bilan o'lchanadi. Zaxira yo'llarini ham inventarga kiriting."
task:
  title: "MFA holatini darajalash"
  lang: ts
  prompt: |
    `mfaGrade(a)` funksiyasini yozing. `a` - `{ kind, mfa, fallback? }`: `kind` `"admin" | "user" | "customer"`, `mfa` va `fallback` `"none" | "sms" | "push" | "push-number" | "totp" | "fido2"`. Akkaunt kuchi qabul qilinadigan eng zaif usul bilan o'lchanadi (`mfa` va `fallback` dan zaifi). Kuch tartibi: none < push < sms < totp = push-number < fido2. Natija: eng zaif usul `fido2` bo'lsa `"ok"`; `kind` `admin` va eng zaif usul `fido2` emas bo'lsa `"urgent"`; boshqalarda `none` yoki `push` bo'lsa `"urgent"`, `sms` bo'lsa `"upgrade"`, `totp` yoki `push-number` bo'lsa `"plan"`. Bu tartib kursning o'quv qoidasi: `push` (faqat tasdiqlash tugmasi) NIST bo'yicha qabul qilinmaydi.
  starter: |
    type Mfa = "none" | "sms" | "push" | "push-number" | "totp" | "fido2";
    type Acct = { kind: "admin" | "user" | "customer"; mfa: Mfa; fallback?: Mfa };
    function mfaGrade(a: Acct): "ok" | "plan" | "upgrade" | "urgent" {
      // TODO: eng zaif usulni toping va darajani qaytaring
      return a.mfa === "none" ? "urgent" : "ok";
    }
    console.log(mfaGrade({ kind: "user", mfa: "sms" }));
  solution: |
    type Mfa = "none" | "sms" | "push" | "push-number" | "totp" | "fido2";
    type Acct = { kind: "admin" | "user" | "customer"; mfa: Mfa; fallback?: Mfa };
    function mfaGrade(a: Acct): "ok" | "plan" | "upgrade" | "urgent" {
      const rank: Record<Mfa, number> = { none: 0, push: 1, sms: 2, totp: 3, "push-number": 3, fido2: 4 };
      const weakest = a.fallback && rank[a.fallback] < rank[a.mfa] ? a.fallback : a.mfa;
      if (weakest === "fido2") return "ok";
      if (a.kind === "admin" || rank[weakest] <= 1) return "urgent";
      return weakest === "sms" ? "upgrade" : "plan";
    }
    console.log(mfaGrade({ kind: "user", mfa: "sms" }));
  solutionNotes: |
    - Kuchni bitta son jadvali bilan ifodalang: keyin zaifini tanlash oddiy taqqoslash.
    - `fallback` hisobga olinmasa FIDO2'li, lekin SMS zaxirali akkaunt soxta "ok" oladi.
    - Admin uchun chidamli bo'lmagan har qanday usul shoshilinch: imtiyoz xavfni ko'paytiradi.
    - Darajalar tashkilot riskiga qarab o'zgarishi mumkin; hisobotda qoidani ochiq yozing.
  checklist:
    - "Zaxira usul hisobga olinadi"
    - "Admin uchun qattiqroq qoida"
    - "`push` va `push-number` farqlanadi"
    - "Natija to'rt darajadan biri"
---
## Muammo

Avtopark MChJ audit so'rovida "MFA yoqilgan" deb belgi qo'ygan. Haqiqatda dispetcher akkaunti oddiy push bilan, bir mijoz akkaunti SMS kod bilan, admin akkaunti TOTP bilan, ichki panel esa umuman ikkinchi faktorsiz. Bir xodim kechasi telefoniga ketma-ket kelgan "Tasdiqlaysizmi?" so'rovlaridan charchab, bittasini bosib yuborgan bo'lishi mumkin va buni hech kim bilmaydi.

"Bor yoki yo'q" degan savol noto'g'ri. Baholovchi so'raydi: qaysi usul, qaysi hujumga chidaydi, qaysi kirish yo'li chetda qolgan va faktor yo'qolganda nima bo'ladi.

## Asosiy g'oya

MFA kamida ikki xil toifadagi faktorni talab qiladi: biladigan narsa (parol), egalik qiladigan narsa (telefon, kalit) va o'zi bo'lgan narsa (biometriya). Faktor qo'shish parol taxminidan himoya qiladi, lekin har usul boshqa hujumlarga turlicha chidaydi.

| Usul | Phishing'ga chidamli | NIST SP 800-63B-4 munosabati | Asosiy xavf |
|---|---|---|---|
| SMS yoki ovozli kod | yo'q | restricted authenticator | SIM swap, SS7, kodni vositachiga berish |
| Email kod | yo'q | out-of-band uchun ishlatilmaydi | pochta paroli bilan kirish |
| Push: faqat tasdiqlash tugmasi | yo'q | qabul qilinmaydi | charchoq va shoshib bosish |
| Push va raqam kiritish | yo'q | qabul qilinadi | vositachi sayt orqali o'tkazish |
| TOTP | yo'q | qabul qilinadi | kod qo'lda kiritiladi, soxta saytga berilishi mumkin |
| FIDO2/WebAuthn, smart-karta | ha | AAL2 da taklif qilinishi shart | qurilma yo'qolishi, zaif tiklash |

**Phishing resistance** NIST ta'rifida: protokol soxta tekshiruvchiga sir yoki yaroqli javobni bermaydi va bu foydalanuvchi hushyorligiga tayanmaydi. 3.2.5 bo'limi qo'lda kiritiladigan natijalar (OTP, out-of-band kod) bunday hisoblanmasligini aniq aytadi, chunki kod kirish jarayoniga bog'lanmagan va vositachi sayt uni haqiqiy xizmatga uzata oladi. Tan olingan ikki usul: kanalga bog'lash (channel binding) va tekshiruvchi nomiga bog'lash (verifier name binding). WebAuthn ikkinchisini qo'llaydi: ochiq kalit credential ma'lum Relying Party uchun yaratiladi va boshqa domen uni ishlata olmaydi (AppSec kursining 57-darsi).

CISA'ning MFA bo'yicha hujjati usullarni kuchi bo'yicha shunday tartiblaydi: FIDO/WebAuthn va PKI, keyin ilova OTP'si va raqam kiritishli push, keyin oddiy push, eng pastda SMS va ovoz. Yo'l xaritasi shundan kelib chiqadi: avval SMS va oddiy push'ni almashtirish, keyin admin va tashqaridan kirishni FIDO2 ga o'tkazish.

### Push charchog'i

**Push charchog'i** (push fatigue, ATT&CK `T1621`): parolni biladigan hujumchi takroriy kirish urinishlari bilan foydalanuvchi telefoniga so'rov yog'diradi va u asabiylashib tasdiqlaydi. Aynan shu sabab NIST sirni ko'chirmasdan, faqat "tasdiqlash" tugmasi bilan ishlaydigan usulni qabul qilinmaydigan deb belgilaydi: raqam kiritishda foydalanuvchi ekrandagi raqamni bilmasa, shunchaki bosa olmaydi.

## Chuqurroq: MFA atrofidagi zaif joylar

Faktorning o'zi emas, uning atrofidagi jarayon ko'proq sinadi.

**Chetda qolgan kirish yo'llari.** VPN MFA talab qiladi, lekin pochta, eski protokol, API kaliti yoki ichki panel talab qilmaydi. Inventar "har bir kirish yo'li, usul, majburiymi" jadvalidan boshlanadi. Service akkauntlarda interaktiv MFA bo'lmaydi, shuning uchun ular alohida (uzun tasodifiy sir, gMSA, manba cheklovi) himoyalanadi.

**Ro'yxatdan o'tkazish (enrollment).** Faqat parol bilan yangi qurilma qo'shish mumkin bo'lsa, parol buzilganda MFA ham egallanadi. Yangi faktor qo'shish mavjud faktor yoki shaxsan tasdiqlashni talab qilsin va foydalanuvchiga boshqa kanal orqali xabar yuborilsin.

**Tiklash (recovery).** "Telefonimni yo'qotdim" qo'ng'irog'i, zaxira kodlar, email orqali tiklash. Akkaunt himoyasi eng zaif tiklash yo'li darajasida (AppSec kursining 62-darsi). Baholashda jarayonni hujjat va suhbat orqali tekshiring, xodimni aldab sinamang: bu alohida ruxsat talab qiladi.

**Kodni tekshirish.** TOTP (RFC 6238) serverda ham, qurilmada ham bitta sirdan vaqt qadami bo'yicha kod hisoblaydi; default qadam 30 soniya. Tekshiruvda ko'riladigan narsalar: kod bir marta qabul qilinadimi, qancha qadam oldin yoki keyin qabul qilinadi (RFC tarmoq kechikishi uchun ko'pi bilan bittani tavsiya qiladi), 6 xonali kodga urinishlar cheklanganmi. Cheksiz urinishda qisqa kod ham taxmin qilinadi.

**Login'dan keyingi session.** MFA faqat kirish lahzasini himoya qiladi. Kirgandan keyin session tokeni yoki cookie o'g'irlansa, ikkinchi faktor qayta so'ralmaydi. Shuning uchun session muddati, bekor qilish va qayta autentifikatsiya baholanadi (41-dars va AppSec kursining 58-darsi). NIST AAL2 uchun umumiy muddat 24 soatdan, faolsizlik muddati 1 soatdan oshmasligini tavsiya qiladi. Muhim amallar (to'lov rekvizitini o'zgartirish, yangi faktor qo'shish) oldidan qayta tekshiruv so'ralsin.

**AAL** (authentication assurance level) NIST'da ishonch darajasi: AAL1 bir faktor, AAL2 ikki faktor va phishing'ga chidamli variant taklif etiladi, AAL3 phishing'ga chidamli, eksport qilinmaydigan maxfiy kalitli kriptografik authenticator talab qiladi. Shu sabab sinxronlanadigan passkey qulay, lekin AAL3 talabiga mos emas.

### Baholash qanday o'tkaziladi

MFA auditi asosan konfiguratsiya va jarayon tekshiruvi, urinishlar esa kichik qismi. Tartib:

1. Kirish yo'llari ro'yxati: VPN, pochta, identity provayder, cloud konsoli, admin panellar, API, masofaviy ish stoli.
2. Har yo'l uchun: MFA majburiymi, qaysi usullar qabul qilinadi, kim istisnoda va nega.
3. Faktor hayot sikli: qo'shish, o'chirish, almashtirish va tiklash uchun nima talab qilinadi.
4. Session: muddat, faolsizlik muddati, parol yoki faktor almashganda eski sessiyalar yopiladimi.
5. Loglar: faktor natijasi qayerga yoziladi, kim o'qiydi, qaysi alert bor.

Birinchi uch bandni mijoz administratori bilan sozlamalar ekrani oldida yopish mumkin va bunda birorta urinish kerak emas. Dalil sifatida policy sozlamasining eksporti, istisnolar ro'yxati va akkauntlarning faktor turi bo'yicha hisobi olinadi. Ekran suratida QR kod, zaxira kodlar va telefon raqamlari ko'rinmasligiga e'tibor bering: ular sirning o'zi yoki shaxsga doir ma'lumot.

Istisnolar ro'yxatini alohida o'qing. "Vaqtincha" qo'shilgan direktor, eski skaner qurilmasi yoki integratsiya akkaunti ko'pincha yillab qolib ketadi. Har istisnoda egasi, sababi, tugash sanasi va o'rnini bosuvchi nazorat (masalan manba manzili cheklovi) bo'lishi kerak.

## Misol: MFA inventari va telemetriya

> **Ta'lim maqsadida.** MFA holatini tekshirish uchun qilingan login urinishlari faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda ularni egasining yozma ruxsati va kelishilgan scope doirasida, test akkauntlari bilan bajaring. Ruxsatsiz urinish 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Inventar passiv: mijoz bergan akkauntlar ro'yxatidan.

```pt run
const lab = pt.lab();
const rows = lab.auth.mfaAudit().filter((r) => r.kind !== "customer");
pt.table(rows, ["store", "user", "kind", "mfa", "phishingResistant", "allowed"]);
console.log(lab.auth.findings().map((f) => `${f.severity}: ${f.title}`).join("\n"));
```

```text
 store      | user        | kind  | mfa  | phishingResistant | allowed
------------+-------------+-------+------+-------------------+---------
 ad         | d.rahimov   | user  | push | false             | false
 ad         | n.yusupova  | user  | none | false             | true
 ad         | a.karimov   | admin | totp | false             | true
 ad         | s.tursunov  | user  | totp | false             | true
 ad         | m.ergasheva | user  | none | false             | true
 ad         | b.aliyev    | user  | none | false             | true
 fleetpanel | admin       | admin | none | false             | true
 fleetpanel | s.tursunov  | admin | none | false             | true
high: Admin akkauntlarda phishing-resistant MFA yo'q
medium: MFA yoqilmagan akkauntlar
low: Zaif MFA usullari (SMS, tasdiqlash tugmali push)
```

Birorta ham akkaunt phishing'ga chidamli emas. `allowed: false` bo'lgan `push` sirni ko'chirmasdan tasdiqlaydi. FleetPanel admin akkauntlarida ikkinchi faktor yo'q: bu ichki panel uchun eng shoshilinch band.

Endi xulq: parol to'g'ri bo'lganda nima bo'ladi. `totpCode` modelda foydalanuvchi telefonidagi ilova vazifasini bajaradi, ya'ni bu akkaunt egasi ishtirokidagi sinov deb faraz qilamiz.

```pt run
const lab = pt.lab();
const pw = "yulduzli tunda sokin daryo oqadi";
const code = lab.auth.totpCode("a.karimov");
console.log("faqat parol:", lab.auth.login("vpn", "a.karimov", pw).status);
console.log("parol + kod:", lab.auth.login("vpn", "a.karimov", pw, { code }).status);
console.log("o'sha kod yana:", lab.auth.login("vpn", "a.karimov", pw, { code }).status);
console.log("push akkaunti:", lab.auth.login("vpn", "d.rahimov", "Toshkent2026!").status);
for (const e of lab.eng.events({ source: "auth" })) console.log(e.time, e.data.user, e.data.result, e.src);
```

```text
faqat parol: mfa-required
parol + kod: success
o'sha kod yana: mfa-failed
push akkaunti: mfa-required
2026-03-02 09:00 a.karimov mfa-required 10.20.99.5
2026-03-02 09:00 a.karimov success 10.20.99.5
2026-03-02 09:00 a.karimov mfa-failed 10.20.99.5
2026-03-02 09:00 d.rahimov mfa-required 10.20.99.5
```

Kod ikkinchi marta rad etildi: bu RFC 6238 va NIST talabi. Telemetriyada `mfa-required` va `mfa-failed` yozuvlari parol to'g'ri, ikkinchi faktor yo'q degan ma'noni beradi. Modeldagi soddalashtirish: domen logida parol bosqichi `4624` sifatida ko'rinadi, ikkinchi faktor natijasini esa odatda identity provayder yoki VPN logi saqlaydi. Real muhitda ikkalasini birga yig'ing, aks holda DC logidan "muvaffaqiyatli kirdi" degan noto'g'ri xulosa chiqadi.

### Push so'rovlarini aniqlash

Laboratoriya push xabarlarini yubormaydi, shuning uchun himoyachi tomonini tayyor o'quv jurnalida ko'ramiz: bir foydalanuvchiga qisqa vaqtda ko'p so'rov, rad etishlar va keyin tasdiq.

```pt run
type P = { t: number; user: string; result: "denied" | "approved" | "timeout"; src: string };
const log: P[] = [
  { t: 0, user: "d.rahimov", result: "approved", src: "10.20.10.14" },
  ...[2, 3, 5, 6, 7].map((t): P => ({ t: 600 + t, user: "d.rahimov", result: "denied", src: "203.0.113.50" })),
  { t: 609, user: "d.rahimov", result: "approved", src: "203.0.113.50" },
  { t: 700, user: "s.tursunov", result: "denied", src: "10.20.10.22" },
];
for (const e of log.filter((x) => x.result === "approved")) {
  const before = log.filter((x) => x.user === e.user && x.result !== "approved" && x.t < e.t && e.t - x.t <= 10);
  if (before.length >= 3) console.log(`ALERT T1621: ${e.user}, ${before.length} ta rad etilgan so'rovdan keyin tasdiq, manba ${e.src}`);
}
```

```text
ALERT T1621: d.rahimov, 5 ta rad etilgan so'rovdan keyin tasdiq, manba 203.0.113.50
```

Qoida ikki belgini bog'laydi: qisqa oynada muvaffaqiyatsiz so'rovlar va keyingi tasdiq. Manba odatdagidan boshqa bo'lsa, ustuvorlik oshadi. 3 va 10 daqiqa o'quv qiymatlari; o'z muhitingiz trafigida sozlang. Tasdiqsiz rad etishlar seriyasi ham alert: parol allaqachon ma'lum.

### Mashq: MFA darajasi

```pt run
type Mfa = "none" | "sms" | "push" | "push-number" | "totp" | "fido2";
type Acct = { kind: "admin" | "user" | "customer"; mfa: Mfa; fallback?: Mfa };
function mfaGrade(a: Acct): "ok" | "plan" | "upgrade" | "urgent" {
  // TODO: eng zaif usulni toping va darajani qaytaring
  return a.mfa === "none" ? "urgent" : "ok";
}
console.log(mfaGrade({ kind: "user", mfa: "sms" }));
```

```pt test
check("FIDO2 zaxirasiz yaxshi holat", () => mfaGrade({ kind: "admin", mfa: "fido2" }) === "ok");
check("SMS zaxira FIDO2'ni pasaytiradi", () => mfaGrade({ kind: "user", mfa: "fido2", fallback: "sms" }) === "upgrade");
check("admin TOTP bilan ham shoshilinch", () => mfaGrade({ kind: "admin", mfa: "totp" }) === "urgent");
check("oddiy push shoshilinch, raqamli push reja", () => mfaGrade({ kind: "user", mfa: "push" }) === "urgent" && mfaGrade({ kind: "user", mfa: "push-number" }) === "plan");
check("faktorsiz mijoz shoshilinch", () => mfaGrade({ kind: "customer", mfa: "none" }) === "urgent");
check("laboratoriya inventaridagi adminlar", () => pt.lab().auth.mfaAudit().filter((r) => r.kind === "admin").every((r) => mfaGrade({ kind: "admin", mfa: r.mfa }) === "urgent"));
```

### Topilmani qanday yozish

"MFA zaif" degan band mijozga hech narsa bermaydi. To'liq band to'rt qismdan iborat: aniq guruh ("ikki FleetPanel admin akkaunti"), hozirgi holat ("faqat parol"), oqibat ("parol taxmin qilinsa yoki boshqa joydan sizsa, panel boshqaruvi to'liq ochiladi") va erishiladigan maqsad ("FIDO2 kaliti va zaxira kalit; SMS zaxira yo'q"). Retest mezoni ham tekshiriladigan bo'lsin: akkaunt ro'yxatida faktor turi ko'rinadi, faqat parol bilan urinish `mfa-required` bilan to'xtaydi va istisnolar ro'yxati bo'sh.

Xarajat va o'tish rejasini ham o'ylang. FIDO2 uchun har adminga kamida ikkita authenticator kerak (biri zaxira), yo'qotish holati uchun yozma tartib va eski ilovalar qo'llab-quvvatlashini tekshirish talab qilinadi. Shuni aytmasdan berilgan tavsiya birinchi yo'qolgan kalitdan keyin SMS zaxiraga qaytish bilan tugaydi. Reja bosqichli bo'lsin: avval faktorsiz akkauntlar, keyin adminlar, keyin qolganlar.

## Qachon qo'llamaslik kerak

**Haqiqiy xodimga push yoki kod so'rovi yuborish.** Ruxsat xatida aniq yozilmagan bo'lsa, odamga qaratilgan sinov qilmang. Push charchog'ini "sinab ko'rish" odamni aldashdir va ijtimoiy injiniring qoidalari bilan kelishiladi. Konfiguratsiya (raqam kiritish yoqilganmi, so'rovlar cheklanganmi) sozlamalar orqali tekshiriladi.

**MFA'ni aylanib o'tish vositalarini yig'ish.** Kurs va ruxsatli baholashda soxta login sahifasi yoki kodni o'tkazuvchi vosita yozilmaydi. Zaiflikni usul turidan xulosa qilish yetarli: TOTP phishing'ga chidamli emasligini hujjat tasdiqlaydi.

**"FIDO2 bor, ish tugadi".** Zaxira usul, tiklash jarayoni va session himoyasi alohida tekshirilmaguncha xulosa erta.

**Hamma joyda bir xil talab.** Telefonsiz omborchi, GPS qurilmalari va service akkauntlar boshqa yechim talab qiladi. Amalga oshmaydigan tavsiya bajarilmaydi.

**"SMS'ni darhol o'chiring" deb bitta band.** NIST uni restricted deydi, lekin parolsiz faktorga qaytishdan yaxshi. Avval muqobil usul bering, keyin o'chiring.

## Himoyachi nuqtai nazaridan

Kuzatiladigan signallar:

1. Parol to'g'ri, ikkinchi faktor o'tmagan urinishlar, ayniqsa yangi manbadan.
2. Qisqa vaqtda ko'p push yoki SMS so'rovi.
3. Yangi faktor qo'shildi yoki o'chirildi, ayniqsa parol tiklashdan keyin.
4. MFA'siz o'tgan kirishlar (chetda qolgan protokol yoki istisno ro'yxati).
5. Tiklash jarayoni orqali faktor almashtirilgan hollar.

Javob tartibi: sessiyalarni bekor qilish, parolni almashtirish, faktorlar ro'yxatini ko'rib begonasini o'chirish, foydalanuvchi bilan boshqa kanal orqali gaplashish.

Tavsiyalar tartibi: adminlar va tashqaridan kirishga FIDO2; qolganlarga raqam kiritishli push yoki TOTP; oddiy push va SMS'ni muddat bilan olib tashlash; MFA istisnolarini egasi va tugash sanasi bilan yozish; enrollment va recovery'ga kuchli tekshiruv. Hisobotda har akkaunt guruhi uchun hozirgi usul, maqsad usul va retest mezoni bo'lsin.

## Xulosa

- MFA "bor" degani yetarli emas: usul turi, chetda qolgan yo'llar va tiklash jarayoni baholanadi.
- Qo'lda kiritiladigan kod va push phishing'ga chidamli emas; FIDO2 domenga bog'lanadi.
- Sirni ko'chirmasdan tasdiqlash (oddiy push) NIST bo'yicha qabul qilinmaydi, SMS esa restricted.
- Parol to'g'ri, faktor yo'q hodisasi parol buzilganining signali.
- MFA session'ni himoya qilmaydi: muddat, bekor qilish va qayta tekshiruv alohida tekshiriladi.
