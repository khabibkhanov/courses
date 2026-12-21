---
n: 47
slug: parol-hujumlari
title: "Parol hujumlari toifalari: online va offline, brute force, spraying va stuffing"
summary: "Parolga qaratilgan hujumlarning toifalari: online va offline taxmin, bitta akkauntga brute force, ko'p akkauntga spraying, boshqa joydan sizgan juftliklar bilan stuffing. ATT&CK T1110 sub-texnikalari, har toifani nima cheklaydi, qaysi himoya qaysi toifaga ta'sir qiladi. Laboratoriyada lockout, spraying va stuffing qoldiradigan DC va web hodisalari hamda ularni aniqlash chegarasining ta'siri."
duration: 50
sources:
  - id: attack-t1110
    note: "T1110 Brute Force va to'rt sub-texnika: Password Guessing, Password Cracking, Password Spraying, Credential Stuffing; online va offline ko'rinishlari"
  - id: cs-credential-stuffing
    note: "Brute force, spraying va stuffing farqi; MFA va qatlamli himoyalar; sizgan parollarni tekshirish"
  - id: nist-63b
    note: "SP 800-63B-4, 3.2.2 (Rate Limiting): bitta akkauntda ketma-ket xato urinishlar 100 tadan oshmasligi; 3.1.1.2: blocklist va rate limit"
quiz:
  - q: "Logda bitta manbadan 10 daqiqada 40 ta turli akkauntga bittadan xato kirish ko'rinadi. Hech bir akkaunt bloklanmagan. Bu qaysi toifaga eng mos va nega lockout ishlamadi?"
    options:
      - "Bitta akkauntga brute force: lockout chegarasi juda yuqori"
      - "Spraying yoki stuffing: lockout akkaunt bo'yicha sanaydi, har akkauntda esa bitta xato bor"
      - "Offline cracking: lockout faqat web'da ishlaydi"
      - "Oddiy xato yozish: chunki bloklanish yo'q"
    answer: 1
    explain: "Lockout hisoblagichi akkauntga bog'liq. Ko'p akkauntga bittadan urinish hech birida chegaraga yetmaydi. Buni manba va vaqt bo'yicha turli akkauntlar sonini sanaydigan qoida ko'radi. Parolni ko'rmasdan spraying bilan stuffing'ni logdan har doim ajratib bo'lmaydi."
  - q: "Quyidagilardan qaysi biri offline hujum?"
    options:
      - "VPN login sahifasida bitta akkauntga parollar ro'yxatini sinash"
      - "Sizgan juftliklarni portalga avtomatik yuborish"
      - "Qo'lga tushgan parol hash bazasidagi qiymatlar ustida o'z kompyuterida taxmin qilish"
      - "Kerberos pre-authentication orqali bitta parolni ko'p akkauntga tekshirish"
    answer: 2
    explain: "Offline hujumda har taxmin nishon tizimiga bormaydi, shuning uchun lockout, rate limit va log ishlamaydi. Qolgan uchtasi xizmatga so'rov yuboradi, ya'ni online."
  - q: "Mijoz: \"Bizda 5 ta xatodan keyin bloklanadi, demak parol hujumlaridan himoyalanganmiz\". To'g'ri javob qaysi?"
    options:
      - "To'g'ri, lockout barcha toifalarni to'xtatadi"
      - "Noto'g'ri, lockout umuman foydasiz va uni o'chirish kerak"
      - "Qisman: lockout bitta akkauntga online taxminni sekinlatadi, spraying, stuffing'dagi birinchi urinish va offline cracking'ni to'xtatmaydi, noto'g'ri sozlansa akkauntlarni ataylab bloklash mumkin"
      - "Faqat web ilovalarga tegishli, AD'da lockout bo'lmaydi"
    answer: 2
    explain: "Har himoya o'z toifasiga ta'sir qiladi. Stuffing'da to'g'ri juftlik birinchi urinishda ishlaydi, offline taxmin esa xizmatga bormaydi. Lockout'ni haddan tashqari past qo'yish xizmatni rad etish vositasiga aylanadi."
  - q: "Stuffing'ga qarshi eng kuchli bitta chora qaysi?"
    options:
      - "Parolni har 90 kunda almashtirishga majburlash"
      - "Parolda katta harf, raqam va belgi talab qilish"
      - "CAPTCHA'ning o'zi yetarli"
      - "MFA, iloji bo'lsa phishing-resistant"
    answer: 3
    explain: "Stuffing'da parol allaqachon to'g'ri, shuning uchun parol qoidalari yordam bermaydi. OWASP cheat sheet MFA'ni eng kuchli himoya deb ataydi, qolganlarini qatlam sifatida tavsiya qiladi. CAPTCHA avtomatlashtirishni sekinlatadi, lekin chetlab o'tiladi."
  - q: "Engagement'da spraying ruxsat etilgan. Lockout chegarasi 5, hisoblagich 30 daqiqada tiklanadi. Xavfsizroq reja qaysi?"
    options:
      - "Har akkauntga ketma-ket 6 ta parol sinab, keyin kutish"
      - "Mijozdan siyosatni yozma so'rab, har oynada akkauntga chegaradan ancha kam urinish qilish, foydalanuvchining o'z xatolari uchun zaxira qoldirish va birinchi bloklanishda to'xtash"
      - "Lockout'ni avval sinov uchun o'chirib qo'yish"
      - "Faqat administrator akkauntlarini sinash, ular bloklanmaydi"
    answer: 1
    explain: "Hisoblagich foydalanuvchining o'z xatolarini ham sanaydi, shuning uchun zaxira kerak. Birinchi bloklanish rejadagi faraz noto'g'riligini bildiradi: to'xtash va mijozga aytish kerak. Lockout'ni o'chirish mijoz himoyasini o'zgartirish, u esa sinov ishi emas."
  - q: "NIST SP 800-63B-4 ning 3.2.2 bo'limi bitta akkauntdagi ketma-ket xato urinishlar haqida nima talab qiladi?"
    options:
      - "Ko'pi bilan 100 ta, keyin authenticator o'chiriladi"
      - "Aniq 3 ta, keyin 15 daqiqa bloklash"
      - "Chegara shart emas, CAPTCHA yetadi"
      - "Ko'pi bilan 10 ta, keyin parolni majburiy almashtirish"
    answer: 0
    explain: "3.2.2 bitta akkauntdagi bitta authenticator bo'yicha ketma-ket xato urinishlarni 100 tadan oshirmaslikni (authenticator'ni o'chirish orqali) talab qiladi; 100 yuqori chegara, pastroq qo'yish mumkin."
task:
  title: "Urinishlar naqshini tasniflash"
  prompt: |
    `pattern(events)` funksiyasini yozing. `events` - bitta manbadan qisqa oynada yig'ilgan xato kirishlar ro'yxati, har biri `{ user }`. Natija:

    1. Turli akkauntlar soni kamida 5 va bitta akkauntdagi xatolar ko'pi bilan 2 bo'lsa: `"ko'p akkaunt"` (spraying yoki stuffing).
    2. Aks holda bitta akkauntdagi xatolar kamida 10 bo'lsa: `"bitta akkaunt"` (brute force).
    3. Aks holda: `"noaniq"`.

    Starter faqat jami urinishlar sonini sanaydi, shuning uchun adashadi.
  lang: ts
  starter: |
    type Ev = { user: string };

    function pattern(events: Ev[]): string {
      // TODO: har akkauntdagi xatolarni alohida sanang
      return events.length >= 10 ? "bitta akkaunt" : "noaniq";
    }

    const spray = ["a", "b", "c", "d", "e", "f"].map((user) => ({ user }));
    console.log(pattern(spray));
  solution: |
    type Ev = { user: string };

    function pattern(events: Ev[]): string {
      const perUser = new Map<string, number>();
      for (const e of events) perUser.set(e.user, (perUser.get(e.user) ?? 0) + 1);
      const max = Math.max(0, ...perUser.values());
      if (perUser.size >= 5 && max <= 2) return "ko'p akkaunt";
      if (max >= 10) return "bitta akkaunt";
      return "noaniq";
    }

    const spray = ["a", "b", "c", "d", "e", "f"].map((user) => ({ user }));
    console.log(pattern(spray));
  solutionNotes: |
    - Ikki o'lchov kerak: turli akkauntlar soni va bitta akkauntdagi eng ko'p xato.
    - Jami son aldaydi: 12 urinish 12 akkauntga yoyilgan bo'lsa ham, bitta akkauntga jamlangan bo'lsa ham 12.
    - Real qoidada vaqt oynasi, manba va muvaffaqiyatli kirishlar ham hisobga olinadi; manbasini almashtiradigan hujumchi uchun manbadan mustaqil, umumiy xatolar darajasini kuzatadigan qoida ham kerak.
    - Bo'sh ro'yxatda `Math.max(0, ...)` manfiy cheksizlik qaytishining oldini oladi.
  checklist:
    - "akkaunt bo'yicha sanoq jami sondan alohida"
    - "ko'p akkaunt uchun ikkala shart ham tekshiriladi"
    - "bo'sh ro'yxat \"noaniq\""
---

## Muammo

Avtopark MChJ rahbariyati savol beradi: "Kimdir bizning parollarimizni topa oladimi?" Savol bitta, javoblar to'rtta. VPN sahifasiga kirib parol taxmin qilayotgan begona, bitta keng tarqalgan parolni barcha xodimlarga sinayotgan hujumchi, boshqa saytdan sizgan pochta va parol juftliklarini mijozlar portaliga yuborayotgan bot va eski zaxira nusxadan hash bazasini olib, o'z kompyuterida ishlayotgan odam: bularning hammasi "parol hujumi", lekin har birini boshqa narsa to'xtatadi va boshqa log ko'rsatadi.

Toifalarni ajratmaslik ikki xil xatoga olib boradi. Pentester hisobotda "parollar zaif, lockout yoqing" deb yozadi va mijoz offline cracking yoki stuffing xavfi qolganini bilmaydi. Yoki sinov paytida noto'g'ri reja tuzib, o'nlab xodimning akkauntini bloklab qo'yadi va ish kuni to'xtaydi. Shu modul (47-54 darslar) parol va autentifikatsiyani baholashga bag'ishlangan, bu dars uning xaritasi.

## Asosiy g'oya

### Birinchi bo'linish: online yoki offline

**Online** hujumda har taxmin ishlayotgan xizmatga so'rov sifatida boradi: login sahifasi, VPN, pochta, Kerberos, SSH. Xizmat urinishni sanashi, sekinlatishi, bloklashi va yozib qo'yishi mumkin. Taxminlar tezligini xizmat belgilaydi.

**Offline** hujumda hujumchi parolning saqlangan hosilasini (hash, shifrlangan blok, ticket) allaqachon qo'lga kiritgan. Taxminlar o'z uskunasida tekshiriladi, nishon tizimiga hech narsa bormaydi. Lockout, rate limit, CAPTCHA va login loglari bu yerda ishlamaydi. Faqat ikki narsa qoladi: parolning o'zi qanchalik taxmin qilinishi qiyin va saqlash sxemasi har taxminni qanchalik qimmat qilishi (48-dars).

### ATT&CK dagi to'rt sub-texnika

MITRE ATT&CK (laboratoriyada v20.1) bularni Credential Access taktikasidagi `T1110` Brute Force texnikasiga yig'adi:

| Id | Nomi | Mohiyati | Turi |
|---|---|---|---|
| `T1110.001` | Password Guessing | Akkauntga parollar ketma-ketligini sinash | online |
| `T1110.002` | Password Cracking | Qo'lga tushgan hash'dan parolni tiklash | offline |
| `T1110.003` | Password Spraying | Ko'p akkauntga bitta yoki juda oz parol | online |
| `T1110.004` | Credential Stuffing | Boshqa joydan sizgan juftliklarni sinash | online |

Kundalik tilda "brute force" ikki ma'noda ishlatiladi: barcha variantlarni sanab chiqish va har qanday taxmin qilish. Hisobotda qaysi sub-texnika nazarda tutilganini id bilan yozing.

**Brute force (guessing).** Nishon tanlangan: masalan direktor yoki administrator akkaunti. Parollar lug'at yoki naqsh bo'yicha ketma-ket sinaladi. Lockout bunga qarshi yaxshi ishlaydi, chunki hamma xato bitta hisoblagichga tushadi.

**Password spraying.** Aksincha: akkauntlar ko'p, parol bitta yoki ikkita ("fasl va yil", "kompaniya nomi va yil"). Har akkauntda bitta xato bo'ladi va lockout chegarasiga yetmaydi. Hujumchiga hamma xodimda zaif parol kerak emas, bittasida kifoya. Shuning uchun katta tashkilotda spraying uchun sharoit qulayroq: akkaunt ko'p bo'lsa, bittasining kutiladigan parol tanlagani ehtimoli katta.

**Credential stuffing.** Hujumchi parol taxmin qilmaydi. U boshqa xizmatdan sizgan `(pochta, parol)` juftliklarini sizning xizmatingizda sinaydi va odamlarning parolni takrorlashiga tayanadi. OWASP Credential Stuffing Prevention Cheat Sheet uchta hujumni shunday ajratadi: brute force bitta akkauntga ko'p parol, stuffing sizgan juftliklar, spraying bitta zaif parol va ko'p akkaunt. Stuffing'da juftlik to'g'ri bo'lsa, birinchi urinishdayoq ishlaydi, shuning uchun urinishlar sonini cheklash uning muvaffaqiyatli qismiga deyarli ta'sir qilmaydi.

**Cracking.** Hash'lar qayerdan paydo bo'ladi: ilova bazasining zaxira nusxasi, domain controller ma'lumotlar bazasi, konfiguratsiya fayli, injection orqali o'qilgan jadval (AppSec va 43-dars). Baholash nuqtai nazaridan savol "ular sizsa nima bo'ladi?". Buni mijoz o'zi bergan o'quv yoki nazoratli eksport ustida tekshiramiz (50-dars).

## Chuqurroq: nima nimani to'xtatadi

### Himoya va toifa

| Himoya | Guessing | Spraying | Stuffing | Cracking |
|---|---|---|---|---|
| Lockout (akkaunt bo'yicha) | kuchli | zaif | zaif | yo'q |
| Rate limit (manba bo'yicha) | o'rta | o'rta | o'rta | yo'q |
| Uzun parol va blocklist | kuchli | kuchli | qisman (takrorlangan parolni to'xtatmaydi) | kuchli |
| Har tizimga alohida parol | yo'q | yo'q | kuchli | zarar tarqalishini cheklaydi |
| MFA | kuchli | kuchli | kuchli | hash ochilsa ham kirishni to'sadi |
| Sekin hash va tuz | yo'q | yo'q | yo'q | asosiy himoya |

Jadvaldagi "yo'q" kamchilik emas, chegara: har chora o'z yo'lini yopadi. MFA eng keng ta'sirli, lekin hamma xizmat uni qo'llamaydi va uning o'zi ham sifat jihatidan har xil (52-dars).

### Online tezlik qanday cheklanadi

Online hujumda asosiy kattalik "bir akkauntga vaqt birligida nechta urinish". Lockout siyosati uchta son bilan beriladi: chegara, hisoblagich tiklanadigan oyna va blok davomiyligi (Windows'dagi nomlari va defaultlari 51-darsda). Chegara 5, oyna 30 daqiqa bo'lsa, bloklamasdan bir akkauntga har oynada ko'pi bilan 4 ta urinish sig'adi, sutkada 192 ta. NIST SP 800-63B-4 esa 3.2.2 bo'limda boshqa turdagi yuqori chegarani beradi: bitta akkauntdagi ketma-ket xato urinishlar 100 tadan oshmasligi, keyin authenticator o'chirilishi kerak. Talab qulflash mexanizmining o'zini emas, natijani belgilaydi, shu bo'limda kutish vaqtini o'stirish va riskka asoslangan qo'shimcha usullar ham ruxsat etiladi.

Ikkinchi tomoni: lockout'ning o'zi zarar manbai bo'lishi mumkin. Kimdir akkaunt nomlarini bilsa, ataylab xato yuborib ularni bloklay oladi. Shuning uchun chegara "iloji boricha past" emas, muvozanatli bo'lishi kerak.

### Toifa va modda

Baholashda online urinish tizimga kirishga urinish hisoblanadi: u faqat yozma ruxsat bilan va kelishilgan akkauntlar ustida qilinadi. Bloklanish keltirsangiz, mijoz xizmati ishiga ta'sir qildingiz. Shu sababli RoE parol sinovi uchun alohida band talab qiladi: qaysi akkauntlar, nechta urinish, qaysi vaqt oynasi, bloklanganda kimga qo'ng'iroq.

## Misol: laboratoriyada uch toifa va ularning izi

> **Ta'lim maqsadida.** Login urinishlari, spraying va stuffing faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda ularni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-5-moddasi (Kompyuter sabotaji) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriyadagi AD xizmati o'quv lockout sozlamasi bilan ishlaydi: chegara 5, oyna va blok 30 daqiqa. Avval bitta akkauntga ketma-ket xato yuboramiz.

```pt run
const lab = pt.lab();
for (let i = 1; i <= 6; i++) {
  const r = lab.auth.login("ad", "b.aliyev", "xato-parol-" + i);
  console.log(i, r.status, r.message);
}
const count: Record<number, number> = {};
for (const e of lab.eng.events({ source: "dc" })) count[e.data.eventId] = (count[e.data.eventId] ?? 0) + 1;
console.log(Object.entries(count).map(([id, n]) => `${id}: ${n}`).join(", "));
```

```text
1 bad-password login yoki parol noto'g'ri
2 bad-password login yoki parol noto'g'ri
3 bad-password login yoki parol noto'g'ri
4 bad-password login yoki parol noto'g'ri
5 bad-password login yoki parol noto'g'ri
6 locked login yoki parol noto'g'ri
4625: 6, 4740: 1, 4776: 6
```

Beshinchi urinishda akkaunt bloklandi, oltinchisi parolni tekshirmasdan rad etildi. Mijozga ko'rinadigan xabar hamma holatda bir xil: u akkaunt bor yoki yo'qligini oshkor qilmaydi. Himoyachi tomonda esa farq aniq: `4776` (NTLM orqali hisob ma'lumotini tekshirish), `4625` (muvaffaqiyatsiz logon) va bitta `4740` (akkaunt bloklandi). Microsoft hujjatiga ko'ra `4776` domen akkauntlari uchun domain controller'da, `4625` esa logon urinishi bo'lgan kompyuterda yoziladi. Model bu hodisalarni bitta `dc01` manbasiga yig'adi va ularni soddalashtiradi: real muhitda `4625` boshqa serverda qolishi mumkin, shuning uchun loglar markazga yig'ilmasa, rasm to'liq bo'lmaydi.

Endi ikki boshqa toifa: barcha AD akkauntlariga bitta parol va mijozlar portaliga "sizgan" juftliklar (laboratoriyadagi o'ylab topilgan namuna).

```pt run
const lab = pt.lab();
const s = lab.auth.spray(lab.auth.users("ad"), "Bahor2026");
console.log(`spraying: ${s.attempts} urinish, ${s.failures} xato, ${s.passwordValid.length} to'g'ri (${s.passwordValid.join(", ")}), bloklangan: ${s.lockedOut.length}`);
const t = lab.auth.stuffing(lab.auth.breachSample());
console.log(`stuffing: ${t.attempts} urinish, ${t.failures} xato, ${t.successes.length} muvaffaqiyat, bloklangan: ${t.lockedOut.length}`);
console.log("standart chegara (5 akkaunt):");
for (const a of lab.auth.detect()) console.log(` ${a.attack} ${a.key}: ${a.users} akkaunt`);
console.log("pasaytirilgan chegara (4 akkaunt):");
for (const a of lab.auth.detect({ minUsers: 4 })) console.log(` ${a.attack} ${a.key}: ${a.users} akkaunt`);
```

```text
spraying: 9 urinish, 7 xato, 2 to'g'ri (n.yusupova, b.aliyev), bloklangan: 0
stuffing: 6 urinish, 4 xato, 2 muvaffaqiyat, bloklangan: 0
standart chegara (5 akkaunt):
 T1110.003 ad 10.20.99.5: 5 akkaunt
pasaytirilgan chegara (4 akkaunt):
 T1110.003 ad 10.20.99.5: 4 akkaunt
 T1110.004 web 10.20.99.5: 4 akkaunt
```

To'qqiz akkauntga bittadan urinish ikkita to'g'ri parolni topdi va hech kimni bloklamadi. Stuffing'da 6 juftlikdan 2 tasi ishladi: odamlar parolni takrorlagan. Aniqlash qoidasi natijasiga e'tibor bering. "Bir manbadan 10 daqiqada kamida 5 akkauntda xato" qoidasi AD'dagi spraying'ni ko'rdi, lekin portaldagi stuffing'ni o'tkazib yubordi, chunki unda faqat 4 akkaunt xato bergan (2 tasi muvaffaqiyatli). Chegarani 4 ga tushirsak ikkalasi ko'rinadi, lekin real tizimda past chegara NAT ortidagi ofisdan kelgan oddiy xatolarni ham alert qiladi. Chegara bazaviy trafik o'lchangandan keyin tanlanadi (51-dars).

Yana bir narsa: stuffing'dagi ikki muvaffaqiyatli kirish alert hisobiga kirmaydi, holbuki eng muhim hodisalar aynan ular. Yaxshi javob jarayoni "shu manbadan xatolar oqimi ichida muvaffaqiyatli kirish bormi?" degan savolni albatta beradi va topilgan akkauntlarning sessiyalarini bekor qilib, parolini almashtiradi.

### Mashq: urinishlar naqshini tasniflash

Himoyachi tomonida: bitta manbadan yig'ilgan xatolar ro'yxatidan naqshni aniqlang. Shartlar topshiriqda, starter esa faqat jami sonni sanaydi.

```pt run
type Ev = { user: string };

function pattern(events: Ev[]): string {
  // TODO: har akkauntdagi xatolarni alohida sanang
  return events.length >= 10 ? "bitta akkaunt" : "noaniq";
}

const spray = ["a", "b", "c", "d", "e", "f"].map((user) => ({ user }));
console.log(pattern(spray));
```

```pt test
const many = (user: string, n: number) => Array.from({ length: n }, () => ({ user }));
const wide = (n: number) => Array.from({ length: n }, (_, i) => ({ user: "u" + i }));
check("olti akkauntga bittadan: ko'p akkaunt", () => pattern(wide(6)) === "ko'p akkaunt");
check("12 akkauntga bittadan ham ko'p akkaunt", () => pattern(wide(12)) === "ko'p akkaunt");
check("bitta akkauntga 12 xato: bitta akkaunt", () => pattern(many("admin", 12)) === "bitta akkaunt");
check("bitta xodimning 3 xatosi: noaniq", () => pattern(many("d.rahimov", 3)) === "noaniq");
check("besh akkaunt va ikkitadan xato: ko'p akkaunt", () => pattern([...wide(5), ...wide(5)]) === "ko'p akkaunt");
check("bo'sh ro'yxat: noaniq", () => pattern([]) === "noaniq");
```

## Qachon qo'llamaslik kerak

**Online sinov lockout siyosatini bilmasdan boshlanmaydi.** Mijozdan chegara, oyna va blok muddatini yozma oling. Bilmasangiz, bitta urinishdan ham saqlaning: xodim o'zi oldinroq to'rt marta adashgan bo'lishi mumkin.

**Scope'dan tashqari autentifikatsiya.** Mijoz portali tashqi SSO yoki SaaS provayder orqali ishlasa, login so'rovlari provayder tizimiga boradi va uning ruxsati alohida kerak (3-dars).

**Real sizgan bazalar ishlatilmaydi.** Stuffing sinovi uchun internetdan topilgan haqiqiy odamlarning juftliklarini yuklab olish va sinash shaxsga doir ma'lumot bilan ishlash hamda begona akkauntlarga kirish bo'ladi (2 va 8-darslar). Sinovda mijoz bergan test akkauntlari ishlatiladi; sizgan parollarni aniqlash ishini esa himoya tomoni blocklist xizmati orqali qiladi.

**Xulosani toifadan tashqariga chiqarmang.** Spraying'da hech narsa topilmagani "parollar kuchli" degani emas: siz bitta yoki ikkita parolni sinadingiz. Offline audit (50-dars) boshqa savolga javob beradi.

**"Lockout bor" deb boshqa toifani unutmang.** Jadvaldagi har ustun uchun alohida chora nomlang.

## Himoyachi nuqtai nazaridan

Aniqlash uchun uch o'lchov bir vaqtda kerak: **manba** (IP, qurilma), **akkauntlar soni** va **vaqt**. Faqat akkaunt bo'yicha sanaydigan qoida spraying'ni ko'rmaydi, faqat manba bo'yicha sanaydigani esa ko'p manzildan kelgan stuffing'ni ko'rmaydi. Shuning uchun uchinchi signal ham kerak: xizmat bo'yicha umumiy muvaffaqiyatsiz kirishlar ulushining keskin o'sishi.

Loglarda nimani yig'ish kerak: akkaunt, manba, natija sababi, protokol, ikkinchi faktor holati. Parolning o'zi hech qachon logga yozilmaydi, hatto xato kiritilgani ham. AD'da `4625`, `4771` (Kerberos pre-authentication muvaffaqiyatsiz), `4776` va `4740` asosiy manbalar (51 va 63-darslar), web ilovada `401` va `429` javoblari bilan autentifikatsiya audit yozuvi.

Tuzatish rejasi toifalar bo'yicha yoziladi: MFA (avval tashqi kirish nuqtalari va administratorlar), blocklist bilan uzunroq parollar, manba va akkaunt bo'yicha rate limit, sizgan parollarni tekshirish, hash saqlashni yangilash va g'ayrioddiy kirishdan foydalanuvchini xabardor qilish. Web ilovadagi amalga oshirish AppSec kursining 55 va 56-darslarida.

Hisobotda har topilma uchun qaysi toifaga tegishli ekani, nechta urinish qilingani, qaysi akkauntlarda natija bo'lgani (parolsiz) va himoyachi ko'rgan yoki ko'rmagan hodisalar yoziladi.

## Xulosa

- Birinchi savol: taxmin xizmatga boradimi (online) yoki qo'lga tushgan hash ustida ishlaydimi (offline).
- ATT&CK `T1110`: guessing, cracking, spraying, stuffing; har birini boshqa chora to'xtatadi.
- Lockout bitta akkauntga jamlangan taxminga yaxshi, spraying va stuffing'ga zaif, cracking'ga ta'sirsiz.
- Aniqlash manba, akkauntlar soni va vaqtni birga ko'radi; muvaffaqiyatli kirishlarni alohida tekshiring.
- Parol sinovi RoE'da alohida yoziladi: akkauntlar, urinish soni, oyna, to'xtash sharti.
- Keyingi dars offline tomonga o'tadi: hash turlari, tuz va sekin hash nima uchun hal qiluvchi.
