---
n: 49
slug: parol-siyosati
title: "Parol siyosati auditi: entropiya, uzunlik va NIST SP 800-63B"
summary: "Tashkilot parol siyosatini NIST SP 800-63B-4 talablari bilan solishtirish: yagona faktorda 15 va MFA ichida 8 belgi, blocklist, kompozitsiya va davriy almashtirishni talab qilmaslik, rate limit. Entropiya hisobi nimani ko'rsatadi va nimani yashiradi. Active Directory'da minimal uzunlik sozlamasi, fine-grained policy va audit hodisalari. Topilmani SHALL va SHOULD darajasi bilan yozish."
duration: 50
sources:
  - id: nist-63b
    note: "SP 800-63B-4, 3.1.1 (Passwords), 3.1.1.2 (Password Verifiers), 3.2.2 (Rate Limiting) va Strength of Passwords ilovasi"
  - id: cs-authn
    note: "Parol talablari va autentifikatsiya bo'yicha amaliy tavsiyalar"
  - id: ms-password-policy
    note: "Windows Password Policy sozlamalari, default domain policy va fine-grained password policy haqida"
  - id: ms-min-password-length
    note: "14 belgidan uzun minimal parol uzunligini yoqish va audit hodisalari"
quiz:
  - q: "Siyosat: kamida 8 belgi, katta harf, raqam va belgi majburiy, 90 kunda almashtirish, MFA yo'q. SP 800-63B-4 bo'yicha qaysi baho to'g'ri?"
    options:
      - "Uzunlik yetarli emas (15 kerak), kompozitsiya va 90 kunlik muddat ortiqcha"
      - "Uzunlik va muddat mos, faqat majburiy belgi turlariga kichik harfni qo'shish kerak"
      - "Uzunlik va kompozitsiya mos, faqat almashtirish muddatini 30 kunga tushirish kerak"
      - "MFA yo'qligi talabga ta'sir qilmaydi: 8 belgi yagona faktor uchun ham yetarli"
    answer: 0
    explain: "3.1.1.2: parol yagona faktor bo'lsa kamida 15 belgi (SHALL), boshqa kompozitsiya qoidalari va davriy almashtirish talab qilinmaydi (SHALL NOT). MFA ichida esa 8 dan qisqa bo'lmasligi kerak."
  - q: "`Toshkent2026!` uchun hisoblagich 85 bit ko'rsatdi. Nega bu parol baribir zaif?"
    options:
      - "85 bit juda kam: xavfsiz parol uchun kamida 256 bit entropiya talab qilinadi"
      - "Formula tasodifiylikni faraz qiladi, so'z-yil naqshi tez topiladi"
      - "Oxiridagi `!` belgisi entropiyani pasaytiradi, hisoblagich buni sezmagan"
      - "Hisoblagich 12 belgidan uzun parolni noto'g'ri sanaydi, natija ishonchsiz"
    answer: 1
    explain: "Uzunlik x log2(alifbo) faqat tasodifiy tanlov uchun yuqori chegara. NIST ilovasi ham foydalanuvchi tanlagan parol entropiyasini baholash qiyinligini aytadi va uzunlik va blocklist'ga tayanadi."
  - q: "Mijoz: \"Foydalanuvchilar parol menejeridan qo'yib yuborishi (paste) xavfli, biz uni taqiqlaganmiz.\" Nima deysiz?"
    options:
      - "To'g'ri: paste taqiqlansa, parol clipboard orqali umuman sizib chiqmaydi"
      - "Farqi yo'q: paste sozlamasi foydalanuvchi tanlaydigan parol kuchiga ta'sir qilmaydi"
      - "NIST autofill'ga ruxsatni talab qiladi, paste'ni ham tavsiya etadi"
      - "Paste faqat administratorlarga yoqilsin, oddiy foydalanuvchi parolni qo'lda yozsin"
    answer: 2
    explain: "3.1.1.2 verifier password manager va autofill'ga ruxsat berishi kerakligini (SHALL), paste'ga esa autofill bo'lmaganda ruxsat berish tavsiyasini (SHOULD) aytadi."
  - q: "Qaysi holatda parolni majburiy almashtirish talab qilinadi?"
    options:
      - "Har 90 kunda, parol buzilgani ma'lum bo'lmasa ham"
      - "Xodimning lavozimi yoki bo'limi o'zgargan har bir holatda"
      - "Foydalanuvchi bitta parolni bir yildan beri ishlatayotganda"
      - "Parol (authenticator) buzilgani haqida dalil bo'lsa"
    answer: 3
    explain: "NIST davriy almashtirishni talab qilmaslikni, lekin buzilish dalili bo'lsa majburan almashtirishni talab qiladi. Lavozim o'zgarishi ruxsatlarni qayta ko'rib chiqishni talab qiladi, parolni emas."
  - q: "Active Directory'da mijoz 15 belgilik minimum qo'ymoqchi, lekin GPO oynasi 14 dan oshirmayapti. Nimani tekshirasiz?"
    options:
      - "AD'da 14 dan uzun parol mumkin emas, shuning uchun boshqa katalog tanlanadi"
      - "Parolni qaytariladigan shifrlashda saqlash sozlamasi yoqilgan yoki yoqilmaganini"
      - "Windows versiyasi, \"Relax minimum password length limits\" va DC mosligini"
      - "DNS yozuvlarini: GPO chegarasi domain controller nomini topishga bog'liq"
    answer: 2
    explain: "Microsoft hujjatiga ko'ra 14 dan yuqori minimum Windows Server 2004 va undan keyingi versiyalarda, Relax sozlamasi yoqilganda qo'llanadi (128 gacha). Aks holda domen 14 ni qo'llaydi."
  - q: "Blocklist qanday solishtiriladi?"
    options:
      - "Butun parol sizgan, kutiladigan qiymatlar va kontekst so'zlari bilan solishtiriladi"
      - "Parol ichida taqiqlangan so'zning istalgan bir qismi uchrasa, u darhol rad etiladi"
      - "Faqat lug'atdagi bitta so'zdan iborat parollar ro'yxat bilan solishtiriladi"
      - "Faqat administratorlar tanlagan parollar ro'yxat bilan solishtirib chiqiladi"
    answer: 0
    explain: "3.1.1.2: butun parol solishtiriladi, qism satrlar emas. Xizmat nomi, foydalanuvchi nomi va ulardan hosil bo'lganlar kontekst so'zlari sifatida ro'yxatga kiradi."
task:
  title: "Siyosat buzilishlarini aniqlash"
  prompt: |
    `violations(p)` funksiyasini yozing. `p` - `{ mfa, minLength, composition, rotationDays, blocklist, maxFailedAttempts }`. Funksiya buzilgan talablar id'larini shu tartibda qaytaradi:

    1. `"min-length"`: `mfa` bo'lsa 8 dan, aks holda 15 dan kichik.
    2. `"composition"`: `composition` true.
    3. `"rotation"`: `rotationDays` null emas.
    4. `"blocklist"`: `blocklist` false.
    5. `"rate-limit"`: `maxFailedAttempts` null yoki 100 dan katta.

    Starter MFA'ni e'tiborsiz qoldiradi va faqat uzunlikni tekshiradi.
  lang: ts
  starter: |
    type P = { mfa: boolean; minLength: number; composition: boolean; rotationDays: number | null; blocklist: boolean; maxFailedAttempts: number | null };

    function violations(p: P): string[] {
      // TODO: beshta qoidani to'liq tekshiring
      return p.minLength < 8 ? ["min-length"] : [];
    }

    console.log(violations({ mfa: false, minLength: 8, composition: true, rotationDays: 90, blocklist: false, maxFailedAttempts: 5 }));
  solution: |
    type P = { mfa: boolean; minLength: number; composition: boolean; rotationDays: number | null; blocklist: boolean; maxFailedAttempts: number | null };

    function violations(p: P): string[] {
      const out: string[] = [];
      if (p.minLength < (p.mfa ? 8 : 15)) out.push("min-length");
      if (p.composition) out.push("composition");
      if (p.rotationDays !== null) out.push("rotation");
      if (!p.blocklist) out.push("blocklist");
      if (p.maxFailedAttempts === null || p.maxFailedAttempts > 100) out.push("rate-limit");
      return out;
    }

    console.log(violations({ mfa: false, minLength: 8, composition: true, rotationDays: 90, blocklist: false, maxFailedAttempts: 5 }));
  solutionNotes: |
    - Minimal uzunlik MFA'ga bog'liq: parol yolg'iz turganda chegara balandroq.
    - `rotationDays` nol bo'lsa ham "talab bor" deb emas, faqat `null` "yo'q" deb olinadi.
    - Cheklanmagan urinishlar `null` bilan beriladi va alohida tekshiriladi.
    - Bu to'liq audit emas: hint, KBA, paste, kesish, tuz va hash sxemasi `pt.password.auditPolicy` da bor.
  checklist:
    - "MFA bor-yo'qligiga qarab 8 yoki 15"
    - "blocklist yo'qligi buzilish"
    - "100 tadan ko'p yoki cheksiz urinish buzilish"
    - "mos siyosatda bo'sh ro'yxat"
---

## Muammo

Mijoz IT rahbari parol siyosatini yuboradi: "kamida 8 belgi, katta va kichik harf, raqam, maxsus belgi, 90 kunda almashtirish" va qo'shadi: "Bizda qat'iy talablar bor, parollar kuchli." Siz ham ko'p yillar shunday o'rgatilganingiz uchun ma'qullashga moyilsiz. Keyin audit `Bahor2026` kabi parollarni topadi va ular siyosatning barcha shartiga mos chiqadi: katta harf, kichik harf, raqam. Siyosat bajarilgan, himoya esa yo'q.

Siyosat auditi savoli "talablar qattiqmi?" emas, "talablar zaif parolni to'sadimi va foydalanuvchini zaif naqshga itarmaydimi?" Javob uchun o'lchov kerak, u NIST SP 800-63B ning hozirgi nashri (800-63B-4).

## Asosiy g'oya

### NIST SP 800-63B-4 parol uchun nimani talab qiladi

Hujjat AQSh federal tizimlari uchun yozilgan, lekin sohada keng tayanch. U `SHALL` (majburiy) va `SHOULD` (tavsiya) so'zlarini ajratadi; hisobotda bu farqni saqlang. 3.1.1.2 va 3.2.2 bo'limlaridan asosiylari:

| Talab | Daraja |
|---|---|
| Parol yagona faktor bo'lsa kamida 15 belgi | SHALL |
| Faqat MFA ichida ishlatilsa qisqaroq mumkin, lekin kamida 8 | SHALL |
| Kamida 64 belgigacha ruxsat berish | SHOULD |
| Bosma ASCII, bo'shliq va Unicode qabul qilish (har code point bitta belgi) | SHOULD |
| Belgi turlari aralashmasini talab qilmaslik | SHALL NOT |
| Davriy almashtirishni talab qilmaslik | SHALL NOT |
| Buzilish dalili bo'lsa almashtirishni majburlash | SHALL |
| Yangi parolni keng tarqalgan, kutiladigan yoki sizgan parollar ro'yxati bilan solishtirish | SHALL |
| Autentifikatsiyasiz ko'rinadigan eslatma va "maxfiy savollar" yo'qligi | SHALL NOT |
| Butun parolni tekshirish, kesmaslik | SHALL |
| Password manager va autofill'ga ruxsat | SHALL |
| Bitta akkauntda ketma-ket xato urinishlarni 100 tadan oshirmaslik | SHALL |

### Nega kompozitsiya va almashtirish rad etildi

Belgi turlari talabi foydalanuvchini bashorat qilinadigan naqshga olib keladi: birinchi harf katta, oxirida raqam va undov. NIST ilovasi buni misol bilan aytadi va foydasi ilgari o'ylanganidan kam, noqulayligi esa jiddiy deb xulosa qiladi. Davriy almashtirish ham shunga o'xshash: odam eski parolga raqam qo'shib qo'yadi. O'rniga uzunlik, blocklist, rate limit va sizish belgisi bo'lganda almashtirish keladi.

### Entropiya: foydali va aldamchi

Entropiya (bit) = uzunlik x `log2(alifbo)`. 8 ta tasodifiy kichik lotin harfi uchun 37.6 bit atrofida, 16 tasi uchun ikki barobar. Formula bitta farazga tayanadi: har belgi mustaqil va tasodifiy tanlangan. Parol menejeri yaratgan parol uchun bu to'g'ri, odam o'ylagani uchun emas. NIST ham foydalanuvchi tanlagan parol entropiyasini baholash qiyinligini aytib, asosan uzunlikka tayanadi.

Audit uchun amaliy xulosa: entropiya raqamini hisobotga "kuchlilik isboti" sifatida yozmang. Haqiqiy kuch parolning kutiladigan emasligida. Passphrase (bir necha so'zli uzun ibora) uzunlikni eslab qolish mumkin bo'lgan shaklda beradi, lekin mashhur iqtibos ham blocklist'ga kiradi.

## Chuqurroq: blocklist va Active Directory

### Blocklist qanday ishlaydi

Ro'yxatga sizgan parollar, lug'at so'zlari va kontekst so'zlari (xizmat nomi, foydalanuvchi nomi va ulardan hosil bo'lganlar) kiradi. NIST butun parolni solishtirishni talab qiladi, qism satrlarni emas: aks holda `avtopark` so'zi uchraydigan har uzun ibora rad etilardi. Ro'yxat online taxmindan himoya uchun, bunday hujumni esa rate limit allaqachon cheklaydi, shuning uchun NIST haddan tashqari katta ro'yxatning qo'shimcha foydasi kam deb yozadi. Rad etilganda sabab aytilishi va kuchli parol tanlash bo'yicha yo'riqnoma berilishi kerak.

### Active Directory'dagi amaliy chegaralar

Windows'da parol siyosati domen darajasida (odatda Default Domain Policy orqali) beriladi: parol tarixi, maksimal va minimal yosh, minimal uzunlik, murakkablik talabi va qaytariladigan shifrlash bilan saqlash. Murakkablik talabi aynan kompozitsiya qoidasi, shuning uchun uni o'chirishdan oldin blocklist va uzunlik o'rnida turishi kerak.

Microsoft'ning sozlama sahifasi klassik minimal uzunlikni 0 dan 14 gacha ko'rsatadi, default domen siyosatida 7. 14 dan yuqorisi Windows Server 2004 va undan keyin `RelaxMinimumPasswordLengthLimits` yoqilganda mumkin (128 gacha); `MinimumPasswordLengthAudit` esa majburlashdan oldin qancha akkaunt ta'sirlanishini ko'rsatadi. `Directory-Services-SAM` manbasidagi `16978` hodisasi audit chegarasidan qisqa parol o'rnatilganini, `16979` sozlama xato ekanini bildiradi. Bu 15 belgilik minimumga o'tishni nazorat bilan rejalashtirishga imkon beradi.

Turli guruhlarga turli talab kerak bo'lsa, **fine-grained password policy** ishlatiladi: foydalanuvchi va global xavfsizlik guruhlariga qo'llanadi (OU'ga to'g'ridan-to'g'ri emas) va lockout sozlamalarini ham o'z ichiga oladi. Masalan administratorlar va service akkauntlar uchun alohida, ancha uzun minimum.

Yana bir cheklov 48-darsdan: NT hash tuzsiz. NIST tuz talabi AD formatida bajarilmaydi; bu topilma sifatida emas, kompensatsiya choralari (uzunlik, blocklist, domain controller himoyasi, MFA) bilan birga yoziladi. Minimal uzunlik va blocklist AD'ning o'zida to'liq ham bo'lmasligi mumkin: taqiqlangan so'zlar ro'yxati uchun qo'shimcha mexanizm yoki identity xizmati kerakligini mijozning versiyasi bo'yicha tekshiring.

### Audit qanday o'tkaziladi

Siyosat auditi hujjat o'qish bilan tugamaydi. To'rt manbani yig'ing va ularni bir-biriga solishtiring:

1. **Yozma siyosat.** Xodimlarga nima deyilgan.
2. **Texnik sozlama.** Domen parol siyosati, fine-grained policy'lar, identity xizmati va VPN sozlamalari. Har biri alohida eksport qilinadi.
3. **Ilova kodi.** Mijozlar portali o'z validatsiyasiga ega: minimal va maksimal uzunlik, taqiqlangan belgilar, parolni kesish. `password` maydoni ustidagi `maxlength` atributi yoki bazadagi ustun uzunligi uzun iboralarni jimgina buzishi mumkin.
4. **Istisnolar.** Service akkauntlar, "parol muddati tugamaydi" belgisi qo'yilgan akkauntlar, eski tizimlar uchun yumshatilgan guruhlar.

Ko'p muhim topilmalar shu manbalar orasidagi farqda yotadi: siyosatda 12 belgi yozilgan, domenda 7 turibdi, portal esa 6 ni qabul qiladi. Har farqni alohida band qiling, chunki har birining egasi va tuzatish yo'li boshqa.

Sozlamadan tashqari parol o'rnatishning boshqa yo'llarini ham so'rang: yangi xodimga beriladigan boshlang'ich parol, help desk orqali tiklash, import skriptlari. Hamma uchun bir xil boshlang'ich parol ("kompaniya nomi va yil") eng kuchli siyosatni ham chetlab o'tadi, agar birinchi kirishda almashtirish majburlanmasa va blocklist administrator tiklagan parolga qo'llanmasa. Tasodifiy, bir martalik boshlang'ich qiymat va majburiy almashtirish to'g'ri yo'l; NIST ham CSP tayinlaydigan parol tasodifiy bo'lishini talab qiladi.

## Misol: siyosatni o'lchovga solish

Bu darsda hech qayerga so'rov yuborilmaydi: parollar o'ylab topilgan, tekshiruv hisob. Uchta nomzodni ikki rejimda baholaymiz: yagona faktor va MFA ichida.

```pt run
for (const pw of ["Toshkent2026!", "yulduzli tunda sokin daryo", "Ab1xyzqk"]) {
  const e = pt.password.entropy(pw);
  const single = pt.password.policy(pw, { context: ["avtopark"] });
  const mfa = pt.password.policy(pw, { mfa: true, context: ["avtopark"] });
  console.log(`${pw} | ${e.length} belgi, ${Math.round(e.bits)} bit | yagona: ${single.ok ? "o'tdi" : "rad"} | MFA: ${mfa.ok ? "o'tdi" : "rad"}`);
}
console.log(pt.password.policy("Toshkent2026!").problems.join("; "));
```

```text
Toshkent2026! | 13 belgi, 85 bit | yagona: rad | MFA: rad
yulduzli tunda sokin daryo | 26 belgi, 153 bit | yagona: o'tdi | MFA: o'tdi
Ab1xyzqk | 8 belgi, 48 bit | yagona: rad | MFA: o'tdi
juda qisqa: 13 belgi, kamida 15 kerak; blocklist'da: ko'p ishlatiladigan, kutiladigan yoki sizgan parol, boshqasini tanlang
```

`Toshkent2026!` hisoblagich bo'yicha 85 bit, lekin blocklist'da, shuning uchun ikki rejimda ham rad etiladi. `Ab1xyzqk` entropiyasi ancha past, MFA ichida o'tadi, yagona faktor bo'lib esa yo'q. Uzun ibora ikkalasida o'tadi. Laboratoriyadagi blocklist bir necha o'quv qiymatidan iborat; real tizimda u sizgan parollarning katta to'plami bo'ladi.

Endi Avtopark MChJ hozirgi siyosatini (laboratoriyadagi o'quv qiymat) NIST bilan solishtiramiz.

```pt run
const lab = pt.lab();
const checks = lab.auth.policyAudit();
for (const c of checks) console.log(`${c.ok ? "ok  " : "XATO"} ${c.id.padEnd(12)} ${c.level.padEnd(6)} hozir: ${c.actual}`);
const fixed = { ...lab.auth.orgPolicy(), minLength: 15, composition: false, rotationDays: null, blocklist: true };
console.log("tuzatilgandan keyin:", pt.password.auditPolicy(fixed).filter((c) => !c.ok).map((c) => c.id).join(", ") || "xato yo'q");
```

```text
XATO min-length   SHALL  hozir: 8
ok   max-length   SHOULD hozir: 127
XATO composition  SHALL  hozir: true
XATO rotation     SHALL  hozir: 90
XATO blocklist    SHALL  hozir: false
ok   hints        SHALL  hozir: false
ok   kba          SHALL  hozir: false
ok   paste        SHALL  hozir: true
ok   truncate     SHALL  hozir: false
ok   rate-limit   SHALL  hozir: 5
XATO salt         SHALL  hozir: false
XATO hashing      SHALL  hozir: NT hash (MD4)
tuzatilgandan keyin: salt, hashing
```

O'n ikki tekshiruvdan oltitasi muvaffaqiyatsiz. To'rttasini siyosat o'zgartirishi bilan tuzatish mumkin (uzunlik, kompozitsiya, almashtirish, blocklist), qolgan ikkitasi (tuz va hash sxemasi) NT formatiga bog'liq: model ularni "XATO" deb qoldiradi va bu to'g'ri, faqat tavsiya boshqacha yoziladi. Agar MFA hammaga yoqilsa, chegara 8 gacha tushishi mumkin edi; hozir `mfa: false`, shuning uchun 15.

E'tibor bering: `rate-limit` o'tdi, chunki lockout chegarasi 5. Bu talab bajarilgani spraying'dan himoya borligini anglatmaydi (47 va 51-darslar).

Bu yerda topilma shakli hisobotga tayyor: har band uchun talab, daraja va hozirgi qiymat bor. Faqat qog'ozdagi siyosatni emas, haqiqiy qo'llanayotgan sozlamani ham tekshiring: ilova bazasidagi validatsiya kodi, AD'dagi amaldagi siyosat va fine-grained policy'lar farq qilishi mumkin.

### Mashq: siyosat buzilishlarini aniqlash

```pt run
type P = { mfa: boolean; minLength: number; composition: boolean; rotationDays: number | null; blocklist: boolean; maxFailedAttempts: number | null };

function violations(p: P): string[] {
  // TODO: beshta qoidani to'liq tekshiring
  return p.minLength < 8 ? ["min-length"] : [];
}

console.log(violations({ mfa: false, minLength: 8, composition: true, rotationDays: 90, blocklist: false, maxFailedAttempts: 5 }));
```

```pt test
const base = { mfa: false, minLength: 15, composition: false, rotationDays: null, blocklist: true, maxFailedAttempts: 10 };
check("mos siyosat: bo'sh ro'yxat", () => violations(base).length === 0);
check("MFA ichida 8 yetarli", () => violations({ ...base, mfa: true, minLength: 8 }).length === 0);
check("yagona faktorda 14 kam", () => violations({ ...base, minLength: 14 }).join() === "min-length");
check("o'quv siyosati: to'rtta buzilish", () => violations({ mfa: false, minLength: 8, composition: true, rotationDays: 90, blocklist: false, maxFailedAttempts: 5 }).join() === "min-length,composition,rotation,blocklist");
check("cheksiz urinish rate-limit buzilishi", () => violations({ ...base, maxFailedAttempts: null }).join() === "rate-limit");
check("101 urinish ham buzilish", () => violations({ ...base, maxFailedAttempts: 101 }).join() === "rate-limit");
```

### Xulosani qanday yozish kerak

Laboratoriyadagi oltita "XATO" bitta topilma emas va oltita alohida shoshilinch ish ham emas. Ularni ta'siri bo'yicha guruhlang. Birinchi guruh: uzunlik va blocklist, chunki zaif parolni to'g'ridan-to'g'ri o'tkazayotgan shular. Ikkinchi guruh: kompozitsiya va davriy almashtirish, ular zaif naqshga undaydi va birinchi guruh joyiga qo'yilgandan keyin olib tashlanadi. Uchinchi guruh: tuz va hash sxemasi, ularni AD egasi o'zgartira olmaydi, shuning uchun tavsiya kompensatsiya choralari bo'ladi.

Har guruhga egasi va o'lchovi yoziladi: kim bajaradi, qachon qayta tekshiriladi, qaysi eksport yoki sinov bajarilganini isbotlaydi. "Parol siyosatini kuchaytiring" degan tavsiya bajarilganini hech kim tekshira olmaydi; "domen minimal uzunligi 15, fine-grained policy eksporti bilan tasdiqlanadi" esa tekshiriladi.

## Qachon qo'llamaslik kerak

**NIST talabini qonun sifatida taqdim etmang.** U federal agentliklar uchun qo'llanma; mijozda boshqa majburiyatlar (soha standarti, shartnoma, sug'urta) bo'lishi mumkin va ular davriy almashtirishni talab qilsa, hisobotda ziddiyatni ochiq ko'rsating, o'zingiz hal qilmang.

**Bir o'zgarishni yolg'iz tavsiya qilmang.** Murakkablik va almashtirishni blocklist, uzunlik va rate limit o'rnatmasdan olib tashlash himoyani kamaytiradi. Ketma-ketlik: avval blocklist va MFA, keyin eski qoidalarni olib tashlash.

**Uzunlikni keskin ko'tarish xizmatni to'xtatishi mumkin.** Eski integratsiyalar, qurilmalar va service akkauntlar uzun parolni qabul qilmasligi yoki qayta sozlashni talab qilishi mumkin. Audit rejimi va bosqichli joriy etishdan foydalaning.

**Entropiya kalkulyatori natijasini "parol kuchli" dalili sifatida yozmang.** U faqat tasodifiy tanlov uchun to'g'ri.

**Siyosat auditi parol auditi emas.** Qog'oz qoida yaxshi bo'lsa ham eski parollar qolishi mumkin: ularni 50-darsdagi audit ko'rsatadi.

## Himoyachi nuqtai nazaridan

Siyosatni joriy etgandan keyin o'lchang: yangi parollar uchun blocklist rad etishlari soni, lockout va parol tiklash so'rovlari, `16978` audit hodisalari, MFA qamrovi. Rad etishlar keskin ko'p bo'lsa, yo'riqnoma yetarli emas. Parol menejerini tashkilot miqyosida berish uzunlik talabini qabul qilinadigan qiladi.

Hisobot bandi namunasi: "SP 800-63B-4 3.1.1.2 `SHALL`: yagona faktorda minimal 15 belgi; amalda 8. Dalil: domen parol siyosati eksporti. Tavsiya: blocklist, keyin 15 belgi audit rejimi bilan, tashqi kirish uchun MFA." `SHOULD` talablarini `SHALL` bilan aralashtirmang: aks holda mijoz ustuvorlikni noto'g'ri tanlaydi.

Siyosat auditi ma'lumotlarga tegmaydi, lekin mijozdan olingan sozlama eksporti maxfiy hujjat: uni hisobot va dalil saqlash qoidalari bo'yicha himoyalang (7 va 8-darslar).

## Xulosa

- NIST SP 800-63B-4: yagona faktorda 15, MFA ichida kamida 8, butun parol blocklist bilan solishtiriladi.
- Kompozitsiya va davriy almashtirish talab qilinmaydi; buzilish dalili bo'lsa almashtiriladi.
- Entropiya formulasi faqat tasodifiy parol uchun; odam parolida aldaydi.
- AD'da 14 dan yuqori minimum alohida sozlama va versiyani talab qiladi; guruhlar uchun fine-grained policy bor.
- Topilmada talab, daraja (`SHALL` yoki `SHOULD`), amaldagi qiymat va dalil yoziladi.
- Keyingi dars o'quv hash'lari ustida lug'at va qoida auditini va vaqt hisobini bajaradi.
