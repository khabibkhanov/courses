---
n: 40
slug: authn-testlari
title: "Authentication testlari"
summary: "WSTG v4.2 authentication testlarini dalil bilan bajarish: shifrlangan kanal, akkaunt enumeratsiyasi, lockout va rate limit, himoyani chetlab qoladigan eski kanal, tiklash va default akkauntlar. NIST SP 800-63B-4 va ASVS bilan baholash. Laboratoriyada test akkauntida cheklangan urinishlar, auth log izi va login to'lqinini aniqlash qoidasi."
duration: 55
sources:
  - id: wstg-athn
    note: "4.4 Authentication Testing: WSTG-ATHN-01 dan 10 gacha nomlari; ATHN-03 da lockout sinovi va bitta akkaunt bo'lsa rejaning oxiriga qo'yish; ATHN-04 maqsadi; WSTG-IDNT-04 akkaunt enumeratsiyasi"
  - id: cs-authn
    note: "Authentication Responses: umumiy xato xabari va javob vaqti farqi; Login Throttling, Account Lockout"
  - id: nist-63b
    note: "Ketma-ket muvaffaqiyatsiz urinishlar ko'pi bilan 100; bir faktorli parol kamida 15, MFA tarkibida kamida 8 belgi; tarkib qoidalari va davriy almashtirish talab qilinmaydi; blocklist"
quiz:
  - q: "Login javobida mavjud email uchun \"Parol noto'g'ri\", mavjud bo'lmagan uchun \"Foydalanuvchi topilmadi\" chiqadi. Status ikkalasida `401`. Baho qanday?"
    options:
      - "Muammo yo'q: status ikkalasida bir xil `401`, matn farqi ahamiyatsiz"
      - "Kritik topilma: javob foydalanuvchining parolini amalda oshkor qiladi"
      - "Akkaunt enumeratsiyasi: javob tanasi akkaunt borligini bildiradi"
      - "Faqat foydalanish qulayligi masalasi, xavfsizlik hisobotiga yozilmaydi"
    answer: 2
    explain: "Farq status'da emas, tanada: mavjud email'lar ro'yxatini tuzish mumkin. Bu parolni bermaydi, shuning uchun odatda past jiddiylik, lekin hisobotga yoziladi va rate limit yo'qligi bilan birga kuchayadi."
  - q: "Test akkauntida 8 ta noto'g'ri urinish hammasi `401` qaytardi, keyin to'g'ri parol bilan kirildi. Qanday yozasiz?"
    options:
      - "\"8 urinishda cheklov kuzatilmadi\": son, akkaunt va manba ko'rsatiladi"
      - "\"Rate limit umuman yo'q\": 8 urinish o'tgani buni to'liq isbotlab beradi"
      - "\"Rate limit bor\": server har bir urinishga javob qaytargani shuni ko'rsatadi"
      - "Hech narsa yozilmaydi: 8 ta urinish xulosa chiqarish uchun juda kam"
    answer: 0
    explain: "Dalil faqat sinalgan chegarani ko'rsatadi. Cheklov 20-urinishda yoqilishi mumkin. Lekin 8 ta urinish hech qanday kechikishsiz o'tgani mijoz siyosati bilan solishtiriladigan fakt."
  - q: "Nega lockout testi ko'pincha rejaning oxiriga qo'yiladi va faqat o'z test akkauntida qilinadi?"
    options:
      - "Chunki u eng oson test va boshqa testlardan vaqt qolsa bajariladi"
      - "Akkaunt bloklanib testlar to'xtaydi, begonani bloklash esa zarar"
      - "Chunki WSTG authentication toifasini eng oxirgi bajariladigan deb belgilagan"
      - "Chunki lockout hisoblagichi ish soatlaridan tashqarida, faqat kechasi ishlaydi"
    answer: 1
    explain: "WSTG-ATHN-03 bloklashga rozi bo'lgan akkaunt kerakligini va bitta akkaunt bo'lsa testni oxirida bajarishni aytadi. Real foydalanuvchini bloklash xizmatni buzishdir."
  - q: "NIST SP 800-63B-4 ga ko'ra qaysi parol siyosati to'g'ri?"
    options:
      - "Har 90 kunda almashtirish va katta harf, raqam, belgi talab qilish"
      - "Kamida 6 belgi, ulardan bittasi albatta maxsus belgi bo'lishi shart"
      - "Uzunlik ko'pi bilan 16 belgi, undan uzun parollar rad etilishi kerak"
      - "Bir faktorli parol kamida 15 belgi, tarkib qoidasisiz, blocklist bilan"
    answer: 3
    explain: "800-63B-4 tarkib qoidalarini va sababsiz davriy almashtirishni taqiqlaydi (SHALL NOT), MFA tarkibidagi parolga kamida 8 belgi ruxsat beradi va kamida 64 belgigacha qabul qilishni tavsiya etadi."
  - q: "`/api/v1` sessiya talab qiladi, `/api/v0/vehicles` esa sessiyasiz `200` qaytaradi. Qaysi test va xulosa?"
    options:
      - "WSTG-ATHN-07: eski kanalda parol siyosati kuchsiz, shuni yozish kerak"
      - "WSTG-ATHN-04: autentifikatsiya chetlab o'tilgan, inventar muammosi ham"
      - "Topilma emas: `v0` hujjatda yo'q, demak uni hech kim bilmaydi va topmaydi"
      - "Faqat WSTG-INFO: eski yo'l topilgani ma'lumot yig'ish natijasi sanaladi"
    answer: 1
    explain: "Autentifikatsiya barcha kirish yo'llarida majburiy bo'lishi kerak. Hujjatda yo'qligi himoya emas. Ma'lumot boshqa tenantlarniki bo'lgani uchun ta'sir yuqori."
  - q: "Himoyachi 1 daqiqada bitta manbadan 8 xil akkauntga bittadan muvaffaqiyatsiz login ko'rdi. Akkaunt bo'yicha limit nega buni ushlamaydi?"
    options:
      - "Har akkauntga bitta urinish tushadi, manba bo'yicha alohida signal kerak"
      - "`401` javoblar log'ga yozilmaydi, shuning uchun limit ularni sanay olmaydi"
      - "Bitta urinish muvaffaqiyatsiz hisoblanmaydi, sanoq ikkinchisidan boshlanadi"
      - "Akkaunt limiti buni ham ushlaydi: u manbadagi jami urinishni sanaydi"
    answer: 0
    explain: "Bu spraying naqshi: akkaunt bo'yicha hisob past qoladi. Qoida manba (yoki parol urinishlari umumiy oqimi) bo'yicha noyob akkauntlar sonini ham sanashi kerak (51-dars)."
task:
  title: "Login to'lqinini aniqlash"
  prompt: |
    `alerts(events)` funksiyasini yozing. `events` elementlari `{ src, user, success }`. Faqat muvaffaqiyatsizlar sanaladi:

    - bitta `user` uchun 5 yoki undan ko'p: `"bruteforce:<user>"`.
    - bitta `src` dan 4 yoki undan ko'p **turli** user: `"spraying:<src>"`.

    Natija alifbo tartibida. Starter faqat umumiy sonni sanaydi.
  lang: ts
  starter: |
    type E = { src: string; user: string; success: boolean };

    function alerts(events: E[]): string[] {
      // TODO: akkaunt va manba bo'yicha alohida sanang
      return events.length >= 5 ? ["bruteforce"] : [];
    }

    const ev: E[] = [1, 2, 3, 4, 5].map(() => ({ src: "198.51.100.200", user: "a@alfa.example.test", success: false }));
    console.log(alerts(ev));
  solution: |
    type E = { src: string; user: string; success: boolean };

    function alerts(events: E[]): string[] {
      const byUser = new Map<string, number>();
      const bySrc = new Map<string, Set<string>>();
      for (const e of events) {
        if (e.success) continue;
        byUser.set(e.user, (byUser.get(e.user) ?? 0) + 1);
        bySrc.set(e.src, (bySrc.get(e.src) ?? new Set<string>()).add(e.user));
      }
      const out: string[] = [];
      for (const [user, n] of byUser) if (n >= 5) out.push("bruteforce:" + user);
      for (const [src, users] of bySrc) if (users.size >= 4) out.push("spraying:" + src);
      return out.sort();
    }

    const ev: E[] = [1, 2, 3, 4, 5].map(() => ({ src: "198.51.100.200", user: "a@alfa.example.test", success: false }));
    console.log(alerts(ev));
  solutionNotes: |
    - Ikki signal ikki xil kalit bilan sanaladi: akkaunt (ko'p parol bitta akkauntga) va manba (bitta manbadan ko'p akkaunt).
    - `Set` bir akkauntga takror urinishni bitta deb hisoblaydi.
    - Real qoida vaqt oynasi ham qo'yadi (masalan 10 daqiqa); bu yerda soddalashtirilgan.
    - Chegaralar o'quv uchun: real qiymat normal trafik o'lchovidan olinadi.
  checklist:
    - "muvaffaqiyatli loginlar sanalmaydi"
    - "bruteforce akkaunt bo'yicha, 5 va undan ko'p"
    - "spraying manba bo'yicha 4 va undan ko'p turli akkaunt"
    - "natija tartiblangan"
---

## Muammo

Mijoz: "Login sahifamizda parol bor, HTTPS bor, hammasi joyida". Tester bir marta kiradi, bir marta noto'g'ri parol yozadi va rozi bo'ladi. Uch narsa tekshirilmagan qoladi: ko'p urinishga nima bo'ladi, javob akkaunt borligini aytadimi va shu funksiyaga boshqa eshik yo'qmi (eski API, mobil kanal, parol tiklash). Login formasi odatda eng ko'p o'ylangan joy, zaiflik esa uning yonidagi yo'llarda.

Ikkinchi xavf sinovning o'zida. "Lockout bormi?" degan savolga javob izlab tester real mijoz akkauntlarini bloklab qo'yadi va ertalab dispetcherlar tizimga kira olmaydi. Authentication testida dalil kerak, lekin u minimal sonda, faqat test akkauntida va oldindan kelishilgan holda olinadi.

AppSec kursining 53-62 darslari parol saqlash, MFA, passkey, sessiya va OIDC mexanikasini o'rgatgan. Bu yerda savol boshqa: tashqi tekshiruvchi ularning ishlayotganini qanday, nechta so'rov bilan va qanday dalil bilan tekshiradi.

## Asosiy g'oya

### WSTG authentication testlari

| ID | Nomi (v4.2) | Tekshiruv savoli |
|---|---|---|
| `WSTG-ATHN-01` | Credentials Transported over an Encrypted Channel | parol yoki token shifrlanmagan kanalda ketadimi? |
| `WSTG-ATHN-02` | Default Credentials | standart yoki naqshli boshlang'ich parol qolganmi? |
| `WSTG-ATHN-03` | Weak Lock Out Mechanism | ko'p urinish to'siladimi, qanday ochiladi? |
| `WSTG-ATHN-04` | Bypassing Authentication Schema | hamma yo'llarda autentifikatsiya majburiymi? |
| `WSTG-ATHN-05` | Vulnerable Remember Password | "eslab qol" xavfsizmi? |
| `WSTG-ATHN-06` | Browser Cache Weaknesses | nozik sahifa keshda qoladimi? |
| `WSTG-ATHN-07` | Weak Password Policy | siyosat zaif parolga yo'l qo'yadimi? |
| `WSTG-ATHN-08` | Weak Security Question Answer | xavfsizlik savoli taxmin qilinadimi? |
| `WSTG-ATHN-09` | Weak Password Change or Reset Functionalities | begona parolni o'zgartirib yoki tiklab bo'ladimi? |
| `WSTG-ATHN-10` | Weaker Authentication in Alternative Channel | mobil, eski API yoki qo'llab-quvvatlash kanali kuchsizroqmi? |

Akkaunt enumeratsiyasi alohida toifada: `WSTG-IDNT-04`. Default parollar 53-darsning, parol siyosati 49-darsning, lockout va spraying 51-darsning, MFA 52-darsning mavzusi.

### Baholash mezoni: siyosatsiz "zaif" yo'q

Kuzatuvni nimaga solishtirasiz? Uch manba: mijozning o'z siyosati, ASVS 5.0.0 ning V6 bo'limi va NIST SP 800-63B-4. NIST bir faktorli parolga kamida 15 belgi, MFA tarkibidagi parolga kamida 8 belgi talab qiladi, tarkib qoidalari va sababsiz davriy almashtirishni taqiqlaydi, ma'lum va sizgan parollarni blocklist bilan rad etishni buyuradi. Onlayn taxmindan himoya uchun esa bitta autentifikator bo'yicha ketma-ket muvaffaqiyatsiz urinishlarni 100 dan oshirmaslikni (undan keyin o'sha autentifikatorni o'chirishni) talab qiladi. ASVS 6.1.1 rate limit va anti-automation qanday ishlashi hujjatlanganini, 6.3.1 uning amalda ishlashini tekshiradi, 6.3.8 esa (L3) akkaunt borligini javob matni, status yoki vaqt farqidan bilib bo'lmasligini talab qiladi.

Hisobotda "lockout zaif" emas, "ASVS 6.3.1 ga zid: 8 urinishda kechikish va 429 kuzatilmadi" deb yoziladi.

## Chuqurroq: testlar va ularning tuzoqlari

### Kanal (ATHN-01)

Login `https` orqali ketishi yetmaydi. Tekshiriladi: `http` so'rovi yo'naltiriladimi, `Strict-Transport-Security` bormi, forma `action` i shifrlanganmi, token URL query'da uzatilmaydimi (log va `Referer` ga tushadi), cookie `Secure` bilan qo'yilganmi (41-dars).

### Enumeratsiya (IDNT-04)

Uch yo'l solishtiriladi: login, ro'yxatdan o'tish va parol tiklash. Har birida mavjud va mavjud bo'lmagan akkaunt uchun status, tana, header, javob uzunligi va vaqt taqqoslanadi. OWASP Authentication Cheat Sheet hamma holatda umumiy xabar berishni talab qiladi va vaqt farqini alohida ko'rsatadi: foydalanuvchi topilmasa parol hash'i hisoblanmaydigan kod tezroq javob beradi. Vaqt farqini bitta o'lchov isbotlamaydi: tarmoq shovqini katta, bir nechta takror va statistika kerak.

### Lockout va rate limit (ATHN-03)

WSTG misolida akkaunt odatda 3-5 muvaffaqiyatsiz urinishdan keyin bloklanadi, sinov bunday chegarani bosqichma-bosqich topadi: bir necha noto'g'ri urinish, so'ng to'g'ri parol bilan tekshirish. Lekin bloklash yagona chora emas: ortib boruvchi kechikish, IP va akkaunt bo'yicha limit, CAPTCHA ham bor. Qattiq lockout begona odam akkauntni ataylab bloklashiga yo'l ochadi, shuning uchun testda ikki savol: himoya bormi va uni suiiste'mol qilib boshqani to'sib bo'ladimi. Javobni faqat kuzating: limit `429` bilan ham, `200` ichidagi xato matni bilan ham, jim kechikish bilan ham bo'lishi mumkin.

### Muqobil kanal va tiklash (ATHN-04, 09, 10)

Har kirish yo'lini alohida ro'yxatlang: web, mobil, eski API, SSO, "havola orqali kirish", qo'llab-quvvatlash xizmati. Tiklash oqimida (AppSec 62-dars) token bir martalikmi, muddati bormi, parol o'zgargandan keyin eski sessiyalar tugaydimi, tiklash MFA'ni chetlab o'tmaydimi (ASVS 6.4.3) tekshiriladi. Tiklash testida faqat o'z test akkauntlaringizning pochta qutisi ishlatiladi.

### Nimani dalil qilib yozish

Akkaunt nomi, urinishlar soni, vaqt oralig'i, manba manzili, javob status va matni. Parollar yozilmaydi. Sinovdan keyin akkaunt holati (bloklandimi) mijozga aytiladi.

### Qolgan testlar: default, eslab qolish, kesh

**Default va boshlang'ich parol (ATHN-02).** Faqat mashhur `admin` akkauntlari emas, mijozning o'z jarayoni ham tekshiriladi: yangi xodimga parol qanday beriladi, u naqshli emasmi, birinchi kirishda almashtirish majburiymi. ASVS 6.3.2 standart akkauntlar yo'q yoki o'chirilgan bo'lishini talab qiladi. Buni ro'yxat bo'yicha urib ko'rish bilan emas, akkaunt inventari va konfiguratsiya bilan tekshirish xavfsizroq (53-dars).

**Eslab qolish (ATHN-05) va kesh (ATHN-06).** Brauzerda nima saqlanayotganini ko'ring: parolning o'zi yoki uning qaytariladigan shakli saqlanmasligi kerak, uzoq muddatli token esa bekor qilinadigan bo'lishi kerak. Chiqqandan keyin "orqaga" tugmasi bilan shaxsiy sahifa ko'rinsa, javobdagi `Cache-Control` ni tekshiring.

### MFA va bosqichlar orasidagi bo'shliq

Ikki bosqichli kirishda (AppSec 56-dars) tester oraliq holatni so'raydi: paroldan keyin, kod kiritilishidan oldin berilgan sessiya himoyalangan API'ni ochadimi? Ikkinchi omil urinishlari cheklanganmi (ASVS 6.6.3 kodli kanal uchun rate limit talab qiladi)? Zaxira kanal (SMS, zaxira kod, qo'llab-quvvatlash) asosiy omildan zaifroqmi? Bular `ATHN-04` va `ATHN-10` ostida yoziladi. Chuqur baholash 52-darsda.

### Topilma qanday yoziladi

Enumeratsiya misolida yaxshi yozuv bunday bo'ladi. Sarlavha: "Login javobi akkaunt mavjudligini oshkor qiladi". Dalil: ikki so'rov, ikkalasi `401`, tanadagi xabar farqli. Ta'sir: mijoz xodimlari va hamkorlarining mavjud email'lari ro'yxatini tuzish, keyin ularga qaratilgan spraying yoki phishing. Shart: cheklov kuzatilmagani (alohida topilma, havola bilan). Tuzatish: uchala oqimda bir xil xabar va yaqin vaqt. Retest mezoni: ikki javobning status, tana va uzunligi farq qilmaydi.

Jiddiylikni bitta kuzatuv emas, birikma belgilaydi: enumeratsiya, cheklov yo'qligi va zaif parol siyosati birga bo'lsa, har biri alohida past yoki o'rta bo'lsa ham, umumiy xavf yuqoriroq. Buni rahbariyat xulosasida ochiq yozing.

### Sinovni rejalash: son va tartib

Authentication testlarini boshlashdan oldin qisqa jadval tuzing: qaysi test akkaunti, ko'pi bilan nechta urinish, qaysi vaqtda, bloklansa kim ochadi. Tartib: avval kuzatuv testlari (kanal, header, javob matnlari), keyin muqobil kanallar ro'yxati, so'ng tiklash oqimi, eng oxirida cheklov va lockout. Shunday qilsangiz, bloklangan akkaunt qolgan ishni to'xtatmaydi.

Mijozda SSO yoki WAF bo'lsa, `429` kimdan kelganini aniqlang: ilovadanmi yoki oldingi qatlamdanmi. Cheklov faqat CDN darajasida bo'lsa va ilova boshqa yo'l orqali ham ochiq bo'lsa, himoya to'liq emas. Har kanal (web, mobil, eski API) alohida o'lchanadi, chunki limit ko'pincha faqat asosiy login endpoint'iga qo'yiladi.

## Misol: to'rt tekshiruv

> **Ta'lim maqsadida.** Login urinishlari va autentifikatsiya sinovlari faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-5-moddasi (Kompyuter sabotaji) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriyadagi login zaifliklari ataylab qo'yilgan. `testRateLimit` o'z test akkauntingizga ataylab noto'g'ri parol bilan 2-20 urinish yuboradi: lug'at yo'q, parol taxmin qilinmaydi.

```pt run
const lab = pt.lab();
const web = lab.web;
console.log("http:", web.request({ url: "http://www.avtopark.test/login" }).status);
for (const email of ["admin@alfa.example.test", "yoq@alfa.example.test"]) {
  const r = web.request({ method: "POST", url: "/api/v1/auth/login", body: { email, password: "ataylab-notogri" } });
  console.log(email.padEnd(24), r.status, r.body.error);
}
const rl = web.testRateLimit("alfa-disp", 8);
console.log("urinish:", rl.attempts, "| statuslar:", [...new Set(rl.statuses)].join(","), "| cheklandi:", rl.limited);
const old = web.request({ url: "/api/v0/vehicles" });
console.log("v0 sessiyasiz:", old.status, "| tenantlar:", [...new Set(old.body.items.map((v: any) => v.tenant))].join(","));
pt.table(web.findings().filter((f: any) => ["WEB-enumeration", "WEB-ratelimit", "WEB-oldapi"].includes(f.id)).map((f: any) => ({ id: f.id, test: f.category, jiddiylik: f.severity })));
```

```text
http: 301
admin@alfa.example.test  401 Parol noto'g'ri
yoq@alfa.example.test    401 Foydalanuvchi topilmadi
urinish: 8 | statuslar: 401 | cheklandi: false
v0 sessiyasiz: 200 | tenantlar: alfa,beta
 id              | test         | jiddiylik
-----------------+--------------+-----------
 WEB-oldapi      | WSTG-ATHN-04 | high
 WEB-ratelimit   | WSTG-ATHN-03 | medium
 WEB-enumeration | WSTG-IDNT-04 | low
```

Birinchi qator kanal tekshiruvi: `http` `301` bilan `https` ga yo'naltirildi. Ikkinchi va uchinchi qator enumeratsiya: status bir xil, matn boshqa. Sakkiz urinishda `429` yo'q: to'g'ri ifoda "sakkiz urinishda cheklov kuzatilmadi". Eng og'ir natija oxirgisi: eski `/api/v0/vehicles` sessiyasiz ikkala tenant mashinalarini berdi. Login qanchalik mustahkam bo'lmasin, bu eshik uni chetlab o'tadi.

Endi himoyachi nimani ko'rgani. Model har urinishni `auth` manbasiga yozadi.

```pt run
const lab = pt.lab();
lab.web.testRateLimit("alfa-disp", 6);
lab.web.login("alfa-disp");
const ev = lab.eng.events({ source: "auth" });
pt.table(ev.map((e: any) => ({ vaqt: e.time.slice(11), src: e.src, user: e.data.user, success: e.data.success })));
```

```text
 vaqt  | src            | user                         | success
-------+----------------+------------------------------+---------
 09:00 | 198.51.100.200 | dispatcher@alfa.example.test | false
 09:00 | 198.51.100.200 | dispatcher@alfa.example.test | false
 09:00 | 198.51.100.200 | dispatcher@alfa.example.test | false
 09:00 | 198.51.100.200 | dispatcher@alfa.example.test | false
 09:00 | 198.51.100.200 | dispatcher@alfa.example.test | false
 09:00 | 198.51.100.200 | dispatcher@alfa.example.test | false
 09:00 | 198.51.100.200 | dispatcher@alfa.example.test | true
```

Olti muvaffaqiyatsiz va darhol muvaffaqiyatli kirish bitta manbadan: real hodisada bu "parol topildi" degan naqsh, bu yerda esa testerning o'zi. Shuning uchun RoE'da manba manzili va oyna kelishiladi. Logda parol yo'q: yaxshi log hech qachon parol yozmaydi.

### Mashq: login to'lqinini aniqlash

Akkaunt bo'yicha va manba bo'yicha ikki alohida signal yozing.

```pt run
type E = { src: string; user: string; success: boolean };

function alerts(events: E[]): string[] {
  // TODO: akkaunt va manba bo'yicha alohida sanang
  return events.length >= 5 ? ["bruteforce"] : [];
}

const ev: E[] = [1, 2, 3, 4, 5].map(() => ({ src: "198.51.100.200", user: "a@alfa.example.test", success: false }));
console.log(alerts(ev));
```

```pt test
const f = (src: string, user: string, success = false) => ({ src, user, success });
check("bitta akkauntga 5 xato", () => alerts([1, 2, 3, 4, 5].map(() => f("s1", "u1"))).join() === "bruteforce:u1");
check("muvaffaqiyatli kirishlar sanalmaydi", () => alerts([1, 2, 3, 4, 5].map(() => f("s1", "u1", true))).length === 0);
check("spraying manba bo'yicha", () => alerts(["a", "b", "c", "d"].map((u) => f("203.0.113.9", u))).join() === "spraying:203.0.113.9");
check("bir akkauntni takrorlash spraying emas", () => alerts([1, 2, 3, 4].map(() => f("s1", "u1"))).length === 0);
check("ikkala signal tartiblangan", () => alerts([...[1, 2, 3, 4, 5].map(() => f("s2", "z")), ...["a", "b", "c", "d"].map((u) => f("s1", u))]).join() === "bruteforce:z,spraying:s1");
check("laboratoriya hodisalari bilan", () => { const lab = pt.lab(); lab.web.testRateLimit("beta-disp", 5); const ev = lab.eng.events({ source: "auth" }).map((e: any) => f(e.src, e.data.user, e.data.success)); return alerts(ev).join() === "bruteforce:dispatcher@beta.example.test"; });
```

## Qachon qo'llamaslik kerak

**Real foydalanuvchi akkauntlarida hech qachon.** Bloklash, tiklash xati yuborish va parol taxmini begona odamga zarar. Test akkaunti berilmasa, test "sinalmadi" bo'lib qoladi.

**Katta lug'at bilan onlayn taxmin.** Lockout mavjudligini isbotlash uchun o'nlab urinish yetadi. Ming va million urinish yuklama va bloklash beradi, qo'shimcha dalil bermaydi.

**SMS yoki email yuboradigan oqimlarni takrorlash.** Har so'rov pul va shovqin. Kelishilgan son bilan cheklang.

**Uchinchi tomon identifikatsiya provayderi.** SSO sahifasi boshqa tashkilotniki bo'lsa, uni sinash uchun uning ruxsati kerak. Siz faqat o'z ilovangiz tokenni qanday qabul qilishini tekshirasiz.

## Himoyachi nuqtai nazaridan

Tuzatishlar: hamma kanalda bitta autentifikatsiya qatlami, eski versiyalarni o'chirish; login, ro'yxatdan o'tish va tiklashda bir xil xabar va yaqin javob vaqti; akkaunt va manba bo'yicha ortib boruvchi kechikish; blocklist va MFA (AppSec 55 va 56-darslar); phishing'ga chidamli passkey imkoniyati (AppSec 57-dars).

Aniqlash: akkaunt bo'yicha ketma-ket `401`, manba bo'yicha noyob akkauntlar soni, muvaffaqiyatsizliklardan keyin darhol muvaffaqiyat, eski yo'llarga murojaat. Ogohlantirish foydalanuvchiga ham borishi mumkin (ASVS 6.3.5, L3). Retest'da o'sha so'rovlar takrorlanadi va "429 yoki kechikish paydo bo'ldi" deb aniq yoziladi.

Mijozga siyosat o'zgarishini taklif qilayotganda foydalanuvchi ta'sirini ham yozing: qattiqroq lockout qo'llab-quvvatlash qo'ng'iroqlarini ko'paytiradi, MFA joriy etish esa bosqichli reja va zaxira yo'lni talab qiladi. Qaysi akkauntlar birinchi himoyalanishi kerakligini (administratorlar, moliya) alohida ko'rsating.

## Xulosa

- Authentication testi login formasi bilan tugamaydi: tiklash, eski API va muqobil kanallar ham kiradi.
- Enumeratsiya status'da emas, tana yoki vaqt farqida ham bo'lishi mumkin.
- Lockout sinovi faqat test akkauntida, minimal sonda; natija "N urinishda kuzatilmadi" deb yoziladi.
- Baholash mezoni: mijoz siyosati, ASVS V6, NIST SP 800-63B-4.
- Himoyachi akkaunt bo'yicha va manba bo'yicha signallarni alohida yuritadi.
