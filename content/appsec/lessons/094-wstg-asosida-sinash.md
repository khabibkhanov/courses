---
n: 94
slug: wstg-asosida-sinash
title: "O'z ilovangizni xavfsizlik bo'yicha sinash (WSTG asosida)"
summary: "O'z ilovangizni sinash tartibi: WSTG toifalari bo'yicha reja, ASVS bilan qamrovni belgilash, avtorizatsiya matritsasi va javob auditi kodda, topilmani regression test'ga aylantirish, ruxsat va chegaralar, Juice Shop bilan mashq."
duration: 45
sources:
  - id: wstg
    note: "WSTG repozitoriyasi (master): 4-bo'lim toifalari 4.1 Information Gathering dan 4.13 WebAssembly Testing gacha; Testing Framework matni: oltita sinov faoliyati (talablar, dizayn va threat modeling, kod darajasi, dinamik va pentest, CI/CD, doimiy va crowd-sourced), cadence jadvali, build vaqtida SAST/SCA/secret scanning, staging'da DAST va IaC/image skanerlash, release oldidan blokirovka chegaralari; test ID'lari (WSTG-ATHZ-04, WSTG-INFO-08, WSTG-ERRH-01 va h.k.) toifa papkalaridagi fayllarda"
  - id: asvs
    note: "ASVS 5.0.0: talablar V1-V17 bo'limlarida; L1 qariyb 20%, L2 qariyb 50% talab, daraja tashkilot riskiga qarab tanlanadi"
  - id: juice-shop
    note: "OWASP Juice Shop loyiha sahifasi: Node.js, Express va Angular'da yozilgan ataylab zaif ilova, o'quv va CTF uchun, flagship loyiha, MIT litsenziya, score board orqali kuzatiladigan topshiriqlar"
quiz:
  - q: "Jamoa yiliga bir marta tashqi pentest buyurtma qiladi va qolgan vaqt hech narsa sinamaydi. Ilova har hafta o'zgaradi. Bu yondashuvning asosiy kamchiligi nima?"
    options:
      - "Pentest foydasiz: u haqiqiy hujumchi topadigan nuqsonlarni deyarli ko'rsatmaydi"
      - "Pentest faqat kodni o'qiydi, ishlayotgan ilovaga so'rov yubormaydi"
      - "Tashqi pentester ichki jamoadan doim sust, chunki ilovani bilmaydi"
      - "Keyingi o'zgarishlar navbatdagi pentestgacha umuman sinalmay qoladi"
    answer: 3
    explain: "Pentest ma'lum paytdagi holatni ko'rsatadi, ilova esa har hafta o'zgaradi. WSTG sinovni CI/CD'ga qo'shishni tavsiya qiladi: build'da SAST/SCA/secret scanning, staging'da DAST. Pentest foydali, lekin yagona nazorat sifatida yetarli emas; WSTG uni aniq bir davriy faoliyat sifatida ham sanaydi."
  - q: "Authorization matritsa testida 'alfa' foydalanuvchisi `GET /vehicles/v2` (v2 'beta'ga tegishli) so'raydi. Qaysi natija test o'tdi degani?"
    options:
      - "200 status va mashinaning barcha ma'lumoti to'liq qaytsa"
      - "200 status va bo'sh `{}` obyekt qaytsa"
      - "404 yoki 403 va javobda mashina ma'lumoti yo'q"
      - "500 status va ichki xato matni hamda stack trace qaytsa"
    answer: 2
    explain: "Begona obyektga kirish rad etilishi kerak va javob obyekt mavjudligini ham oshkor qilmasligi kerak. 200 (bo'sh obyekt ham) mavjudlik signali yoki sizish bo'lishi mumkin, 500 esa boshqa nuqson (xato boshqaruvi) belgisi."
  - q: "Reviewer API'da `X-Powered-By: Express 4.x` va to'liq stack trace qaytayotganini ko'rdi. Bu WSTG toifalaridan qaysilariga tegishli?"
    options:
      - "Information Gathering hamda Error Handling toifalari"
      - "Business Logic toifasi: ikkalasi ham biznes oqimidagi nuqson"
      - "Weak Cryptography: ikkalasi ham shifrlash nuqsoni"
      - "Hech qaysisiga: bu ma'lumot zaiflik hisoblanmaydi"
    answer: 0
    explain: "WSTG framework'ni aniqlash testida (WSTG-INFO-08) X-Powered-By ni eng oddiy aniqlash usuli sifatida ko'rsatadi; stack trace esa Improper Error Handling (WSTG-ERRH-01) toifasiga kiradi, u ichki yo'llar, xost nomlari va ulanish satrlari oshkor bo'lishini ham sanaydi. Business Logic va Weak Cryptography bu holatga tegishli emas."
  - q: "Topilma tuzatildi. Qaysi qadam eng ko'p qiymat beradi?"
    options:
      - "Topilmani 'yopildi' deb belgilab, hisobotni arxivga o'tkazish"
      - "Hujum so'rovini avtomatik regressiya testiga aylantirish"
      - "Tuzatilgan modulni darhol qayta formatlab, kodni tozalab chiqish"
      - "Zaiflik qaytmasligi uchun shu endpoint'ni ilovadan butunlay o'chirish"
    answer: 1
    explain: "Qo'lda topilgan har nuqson test sifatida saqlanmasa, keyingi refaktoringda qaytib keladi. Test hujum kirishini qayta ishlatadi va tuzatish ishlashda qolishini kafolatlaydi. Endpoint'ni o'chirish har doim mumkin emas."
  - q: "Siz Juice Shop'ni lokal ishga tushirib, skaner va qo'lda sinov mashq qilmoqchisiz. Nima to'g'ri?"
    options:
      - "Juice Shop'ni internetga ochiq serverga qo'yib, jamoaning hammasiga foydalanishga berish"
      - "Sinov real chiqishi uchun uni production serveringiz yoniga joylashtirish"
      - "Sinov real chiqishi uchun unga haqiqiy mijoz ma'lumotlarini yuklash"
      - "Izolyatsiyalangan va butunlay o'zingiz boshqaradigan muhitda ishga tushirish"
    answer: 3
    explain: "Juice Shop ataylab zaif ilova, shuning uchun uni ochiq tarmoqqa yoki production yoniga qo'ymang. Real ma'lumot ham kerak emas. Mashq muhiti izolyatsiyalangan va butunlay sizniki bo'lishi shart."
  - q: "Probe kodida `expect(res.status === 404 || res.status === 403)` o'rniga `expect(res.status !== 200)` yozildi. Bu nima uchun xavfli?"
    options:
      - "Xavfli emas: ikkala ifoda ham aynan bir xil holatlarda rost bo'ladi"
      - "500 yoki 401 kabi kodlar ham 'o'tdi' sanalib, haqiqiy nuqson yashirinishi mumkin"
      - "Test endi hech qachon o'tmaydi, chunki `!==` status kodni solishtirmaydi"
      - "Faqat HTTP/2'da xavfli: u yerda status kod boshqacha formatda keladi"
    answer: 1
    explain: "Aniq kutilgan natijani tekshirmaydigan probe ilova crash bo'lganda ham yashil bo'ladi. Xavfsizlik testi 'nima bo'lmasligi kerak' va 'nima bo'lishi kerak' ikkalasini ham aniq yozadi."
task:
  title: "Javob auditi: header va cookie nuqsonlarini topish"
  prompt: |
    Quyidagi `auditResponse(res)` javob sarlavhalarini tekshiradi, lekin faqat `x-content-type-options` ni biladi. Uni kengaytiring. Funksiya topilmalar ro'yxatini (satrlar massivi) qaytaradi, har javob uchun:

    1. `x-content-type-options` `nosniff` bo'lmasa: `"nosniff yo'q"`.
    2. `strict-transport-security` yo'q bo'lsa: `"HSTS yo'q"`.
    3. `x-powered-by` bor bo'lsa: `"texnologiya header'i oshkor"`.
    4. `set-cookie` bor bo'lsa, undagi har cookie uchun `HttpOnly`, `Secure` va `SameSite` atributlari tekshiriladi; yetishmagani uchun `"cookie: HttpOnly yo'q"`, `"cookie: Secure yo'q"`, `"cookie: SameSite yo'q"` (register muhim emas).

    Header nomlari kichik harfda keladi. Imzoni o'zgartirmang. Oxirgi uchta `console.log` kutilgan sonlarni chiqarsin: 0, 6, 2.
  lang: ts
  starter: |
    type Res = { status: number; headers: Record<string, string | string[]> };

    function auditResponse(res: Res): string[] {
      const findings: string[] = [];
      if (res.headers["x-content-type-options"] !== "nosniff") findings.push("nosniff yo'q");
      return findings;
    }

    const good: Res = {
      status: 200,
      headers: {
        "x-content-type-options": "nosniff",
        "strict-transport-security": "max-age=31536000",
        "set-cookie": ["sid=1; HttpOnly; Secure; SameSite=Lax"],
      },
    };
    const weak: Res = {
      status: 200,
      headers: {
        "x-powered-by": "Express",
        "set-cookie": ["sid=1; Path=/"],
      },
    };
    const partial: Res = {
      status: 200,
      headers: {
        "x-content-type-options": "nosniff",
        "strict-transport-security": "max-age=31536000",
        "set-cookie": ["a=1; HttpOnly; Secure", "b=2; Secure; SameSite=Strict"],
      },
    };
    console.log("good:", auditResponse(good).length);
    console.log("weak:", auditResponse(weak).length);
    console.log("partial:", auditResponse(partial).length);
  solution: |
    type Res = { status: number; headers: Record<string, string | string[]> };

    function auditResponse(res: Res): string[] {
      const findings: string[] = [];
      const h = res.headers;
      if (h["x-content-type-options"] !== "nosniff") findings.push("nosniff yo'q");
      if (!h["strict-transport-security"]) findings.push("HSTS yo'q");
      if (h["x-powered-by"]) findings.push("texnologiya header'i oshkor");
      const raw = h["set-cookie"];
      const cookies = raw === undefined ? [] : Array.isArray(raw) ? raw : [raw];
      for (const c of cookies) {
        const lc = c.toLowerCase();
        if (!lc.includes("httponly")) findings.push("cookie: HttpOnly yo'q");
        if (!/;\s*secure/.test(lc)) findings.push("cookie: Secure yo'q");
        if (!lc.includes("samesite=")) findings.push("cookie: SameSite yo'q");
      }
      return findings;
    }

    const good: Res = {
      status: 200,
      headers: {
        "x-content-type-options": "nosniff",
        "strict-transport-security": "max-age=31536000",
        "set-cookie": ["sid=1; HttpOnly; Secure; SameSite=Lax"],
      },
    };
    const weak: Res = {
      status: 200,
      headers: {
        "x-powered-by": "Express",
        "set-cookie": ["sid=1; Path=/"],
      },
    };
    const partial: Res = {
      status: 200,
      headers: {
        "x-content-type-options": "nosniff",
        "strict-transport-security": "max-age=31536000",
        "set-cookie": ["a=1; HttpOnly; Secure", "b=2; Secure; SameSite=Strict"],
      },
    };
    console.log("good:", auditResponse(good).length);
    console.log("weak:", auditResponse(weak).length);
    console.log("partial:", auditResponse(partial).length);
  solutionNotes: |
    - `set-cookie` massiv yoki satr bo'lishi mumkin; ikkala shakl `cookies` massiviga keltiriladi. Aks holda ikkinchi cookie tekshirilmay qoladi.
    - Atributlar kichik harfga keltirilgan matn bo'yicha tekshiriladi, chunki cookie atribut nomlari registrga bog'liq emas (13-dars). `Secure` uchun `;` dan keyingi so'z qidiriladi, shunda `insecure=1` kabi nom noto'g'ri mos kelmaydi.
    - Audit faqat belgilarni ko'radi: header bor, lekin qiymati to'g'ri sozlanganmi (masalan HSTS `max-age` yetarlimi, 16-dars), bu yerda tekshirilmaydi.
    - Bunday audit haqiqiy xavfsizlik testi emas, tez tekshiruv: avtorizatsiya, session va biznes mantiq nuqsonlarini u topmaydi.
  checklist:
    - "`good` javob uchun topilma yo'q (0)"
    - "`weak` javob uchun HSTS, nosniff, texnologiya header'i va cookie atributlari topiladi"
    - "Ikkita cookie'li javobda har cookie alohida tekshiriladi"
    - "Imzo o'zgarmagan, funksiya xato tashlamaydi"
    - "Auditning nimani tekshirmasligini ayta olasiz"
---

## Muammo

Ko'p jamoada xavfsizlik sinovi hodisa: yiliga bir marta tashqi pentest, yoki release oldidan bir martalik skaner. Ilova esa har hafta o'zgaradi. Pentest hisoboti olingan kuni yangi endpoint, yangi rol yoki yangi integratsiya qo'shiladi va hisobot eskiradi. Ikkinchi og'riq: sinovning qamrovi aniq emas. "Pentest o'tdi" degan gap qaysi endpoint, qaysi rol va qaysi tenant bilan sinalganini aytmasa, qancha ishonch berishi noma'lum.

Uchinchi muammo: dasturchi o'z ilovasini sinashga "hujumchi ko'zi bilan" qarashni bilmaydi va qayerdan boshlashni topolmaydi. OWASP Web Security Testing Guide (WSTG) aynan shu bo'shliq uchun: u sinov toifalari va har toifada nimani tekshirishni tizimlashtiradi. Bu dars WSTG'ni reja sifatida qanday ishlatishni, sinovni kodga aylantirishni va tuzatilgan narsa qaytib kelmasligi uchun regression test yozishni ko'rsatadi.

Bu dars faqat o'zingiz boshqaradigan ilova va muhitni sinash haqida. Boshqa birovning tizimini ruxsatsiz sinash qonuniy va etik chegaradan chiqadi (9-dars).

## Asosiy g'oya

### WSTG sinovni toifalarga bo'ladi

WSTG repozitoriyasining 4-bo'limi (Web Application Security Testing) toifalar ro'yxatidan iborat: 4.1 Information Gathering, 4.2 Configuration and Deployment Management, 4.3 Identity Management, 4.4 Authentication, 4.5 Authorization, 4.6 Session Management, 4.7 Injection, 4.8 Error Handling, 4.9 Weak Cryptography, 4.10 Business Logic, 4.11 Client-side, 4.12 API Testing va 4.13 WebAssembly Testing. Bu repozitoriyning master tarmog'idagi tarkib (2026-11-11 da o'qilgan); hujjat yangilanib turadi, shuning uchun hisobotda qaysi WSTG tarmog'i yoki versiyasiga tayanganingizni yozing.

Bu ro'yxat kursning modullariga yaxshi mos tushadi: Authentication (6-modul), Authorization (7-modul), Injection (3-modul), Client-side (4-modul), API Testing (8-modul). Demak sinov rejasini tuzish uchun har toifa bo'yicha "bizda bu nimaga tegishli va qanday tekshirish mumkin" degan savolga javob topiladi.

### Sinov qatlamlari

WSTG Testing Framework matni sinovni bosqichlarga ajratadi va ularni CI/CD ga qo'shishni tavsiya qiladi. Matnga ko'ra build vaqtida SAST, SCA va secret scanning ishlaydi, staging muhitida DAST va IaC hamda container image skanerlash, release oldidan esa xavfsizlik tasdig'i va deployni to'xtatish chegaralari belgilanadi. Dinamik sinov bo'limida DAST asboblari (ZAP, Burp Suite) ilovani aylanib chiqadi va fuzz qiladi, qo'lda pentest esa ekspluatatsiya qilish mumkinligini va biznes mantiqni tekshiradi. Bu faoliyatlar staging yoki production'ga qarshi bo'lishi, ichki jamoa, tashqi maslahatchi yoki bug bounty tomonidan bajarilishi mumkinligi ham aytilgan.

Amaliy xulosa: sinov bitta voqea emas, qatlamli jarayon. Kod ko'rish (93-dars) va SAST nuqsonni ish vaqtidan oldin topadi, DAST va fuzzing (86-dars) ishlayotgan tizimdagi sozlama va oqimlarni tekshiradi, qo'lda sinov esa avtomat topolmaydigan mantiq va avtorizatsiya nuqsonlariga qaratiladi.

### Qamrovni ASVS bilan belgilash

WSTG "qanday sinash" ni aytadi, ASVS esa "nimani sinash kerak" (qaysi talab bajarilishi kerak) ni. ASVS 5.0.0 talablari V1 dan V17 gacha bo'limlarga bo'lingan va uch darajaga ajratilgan: L1 talablarning qariyb 20 foizi, L2 qariyb 50 foizi. Standart darajani tashkilot o'z riskidan kelib chiqib tanlashini yozadi. Shuning uchun test rejasi shunday boshlanadi: qaysi ASVS darajasiga intilamiz, shu daraja talablaridan qaysilarini WSTG toifasi sinab ko'radi, va nima qamrovdan tashqarida (masalan, "WebRTC bizda yo'q"). Qamrovdan tashqari narsani yozib qo'yish sinovning halol chegarasini beradi.

### Oltita faoliyat va ularning ritmi

Testing Framework sinovni oltita faoliyatga ajratadi va ularni ketma-ket bosqich emas, qayta-qayta takrorlanadigan sikl deb ta'riflaydi: talablar va siyosatni ko'rib chiqish; dizayn, arxitektura va threat modeling; kod darajasidagi ko'rib chiqish va tahlil (qo'lda review, SAST, secret scanning, SCA); dinamik sinov va penetration testing; CI/CD pipeline'dagi sinov; doimiy va crowd-sourced sinov (monitoring, davriy qayta baholash, bug bounty). Hujjat ritm jadvalini ham beradi: talablar va dizayn voqea bo'yicha (yangi funksiya, arxitektura o'zgarishi, qonun o'zgarishi), kod review va SAST har commit yoki PR'da, DAST va pentest jadval bo'yicha va voqea bo'yicha, bug bounty va monitoring doimiy. Faoliyatlar bir-biriga qaytib ta'sir qiladi: pentest biznes logikadagi nuqsonni topsa, bu threat model'da yetishmagan nazoratni ko'rsatadi va u modelga qaytariladi.

Hujjatning "qayerdan boshlash" qismi ham amaliy: hamma faoliyatni birdan joriy qilish shart emas. Tezkor rivojlanayotgan jamoa kod review va SAST'ni CI'ga ulashdan boshlashi mumkin, murakkab o'zaro bog'langan tizim qurayotgan jamoa threat modeling va arxitektura review'dan, cloud'da ishlaydigan jamoa IaC skaneri va cloud konfiguratsiya review'dan, ochiq API chiqargan mahsulot jamoasi API sinovi va xavfsizlikka qaratilgan pentest'dan. Sezgir ma'lumot bilan ishlaydigan tashkilot ma'lumotni tasniflash, shifrlash standartlari va muvofiqlik talablarini ko'rib chiqishdan boshlaydi. Framework "ketma-ket bajariladigan ro'yxat" emas, balki vaqt o'tishi bilan to'liq dasturni quradigan ma'lumotnoma ekani aniq yozilgan.

### Test ID'lari va aniq testlar

Har WSTG testi o'z ID'siga ega: toifa qisqartmasi va tartib raqami. Bizning modelimizga tegishlilari: WSTG-ATHZ-02 (Bypassing Authorization Schema: autentifikatsiyasiz, gorizontal va vertikal kirish mumkinmi), WSTG-ATHZ-04 (Insecure Direct Object References), WSTG-APIT-02 (API Broken Object Level Authorization), WSTG-ATHN-03 (Weak Lock Out Mechanism), WSTG-SESS-02 (Cookies Attributes), WSTG-CONF-07 (HTTP Strict Transport Security), WSTG-CONF-14 (Other HTTP Security Header Misconfigurations: X-Content-Type-Options, Referrer-Policy, Permissions-Policy va boshqalar), WSTG-INFO-08 (Fingerprint Web Application Framework), WSTG-ERRH-01 (Improper Error Handling), WSTG-INJT-20 (Mass Assignment) va WSTG-BUSL-05 (funksiyani necha marta ishlatish mumkinligi chegaralari). Hisobotda topilmani shu ID bilan belgilash uni boshqa jamoa a'zosi yoki pentester topilmasi bilan solishtirish imkonini beradi. Bir eslatma: ba'zi testlar birlashtirilgan, masalan WSTG-ERRH-02 (Stack Traces) hozir WSTG-ERRH-01 ichiga qo'shilgan, shuning uchun ID'ni hujjatning joriy tarmog'idan tekshiring.

IDOR testining mexanikasi oddiy va uni to'liq avtomatlashtirish mumkin. Tester avval foydalanuvchi kirishi obyektga to'g'ridan-to'g'ri ishora qiladigan barcha joylarni xaritaga tushiradi: bazadagi qator, fayl, sahifa yoki funksiya. Keyin shu parametrning qiymatini o'zgartirib, boshqa foydalanuvchiga tegishli obyektni olish yoki avtorizatsiyani chetlab o'tish mumkinligini baholaydi. API uchun BOLA testi shu g'oyani OpenAPI hujjati yoki proxy trafigidan topilgan identifikatorlarga qo'llaydi. Bizning avtorizatsiya matritsamiz aynan shu testning takrorlanadigan, kodda yozilgan shakli: har rol va tenant juftligi uchun har endpoint va har begona identifikator.

## Chuqurroq: sinovni kodga aylantirish

### Avtorizatsiya matritsasi

Authorization toifasi eng ko'p qimmat nuqson topadigan joy va u eng yomon avtomatlashtirilgan. Skaner "kim nimani ko'rishi kerak" ni bilmaydi. Yechim: matritsa. Qatorlar rollar va tenant'lar, ustunlar endpoint'lar, katakda kutilgan natija. Matritsa kodda yoziladi va har release'da ishlaydi. Har katak uchun aniq kutilgan status tekshiriladi: begona obyekt uchun 404 yoki 403, tokensiz so'rov uchun 401, oddiy foydalanuvchining admin funksiyasi uchun 403. "200 emas" kabi bo'sh shart ishlatmang: 500 ham "200 emas".

### Probe: kirish, kutilgan natija, toifa

Har sinov (probe) uch narsadan iborat: so'rov, kutilgan natija va WSTG toifasi. Toifa hisobotda topilmani aniq joylashtiradi. Sinov destruktiv bo'lmasligi kerak: o'qish so'rovlari va o'zingiz yaratgan test ma'lumoti. Yozish va o'chirish sinovlari faqat alohida test tenant'ida o'tkaziladi.

### Ruxsat va chegara

Sinashdan oldin qamrov (qaysi muhit, qaysi tenant, qaysi vaqtda), ruxsat (kim yozma ruxsat bergan) va aloqa kanali (nimadir buzilsa kimga xabar beriladi) belgilanadi. Production'ga qarshi sinovlar eng ehtiyotkor bo'lishi kerak: avval staging. Real mijoz ma'lumoti sinovga ishlatilmaydi. Agar sinov davomida kutilmagan ma'lumotga duch kelsangiz, uni saqlamang va ko'chirmang, jamoaga xabar bering. Huquqiy tafsilotlar 9-darsda.

### Topilmani regression test'ga aylantiring

Qo'lda topilgan nuqson tuzatilgach, o'sha hujum kirishi avtomatik testga aylantiriladi. Aks holda kelajakdagi refaktoring uni qaytaradi. Test tuzatish PR'iga qo'shiladi va CI'da ishlaydi. Shu tarzda topilmalar bazasi ishchi himoyaga aylanadi.

## Misol: probe matritsasi

Misol faqat o'quv modelimizga qarshi: `app` funksiyasi HTTP serverining soddalashtirilgan ko'rinishi (so'rov oladi, javob qaytaradi). Probe majmuasi shu funksiyaga qarshi ishlaydi, hech qaysi real tizimga emas.

### 1. Zaif kod

```ts run
type User = { id: string; tenant: string; role: "user" | "admin" };
type Req = { path: string; user?: User };
type Res = { status: number; headers: Record<string, string>; body: unknown };
const vehicles = [{ id: "v1", tenant: "alfa" }, { id: "v2", tenant: "beta" }];

// ZAIF: autentifikatsiya yo'q, tenant tekshirilmaydi, rol tekshirilmaydi,
// xato matni mijozga qaytadi, himoya header'lari yo'q
function app(req: Req): Res {
  try {
    const m = req.path.match(/^\/vehicles\/(\w+)$/);
    if (m) {
      const v = vehicles.find((x) => x.id === m[1]);
      return v ? { status: 200, headers: {}, body: v } : { status: 404, headers: {}, body: null };
    }
    if (req.path === "/admin/users") return { status: 200, headers: {}, body: ["u1", "u2"] };
    if (req.path === "/crash") throw new Error("connect failed: password=hunter2@db.internal");
    return { status: 404, headers: {}, body: null };
  } catch (e) {
    return { status: 500, headers: {}, body: { error: (e as Error).message } };
  }
}

const alfa: User = { id: "u1", tenant: "alfa", role: "user" };
const probes: { cat: string; name: string; run: () => boolean }[] = [
  { cat: "4.4", name: "tokensiz so'rov 401 oladi", run: () => app({ path: "/vehicles/v1" }).status === 401 },
  { cat: "4.5", name: "begona tenant mashinasi 404/403", run: () => [403, 404].includes(app({ path: "/vehicles/v2", user: alfa }).status) },
  { cat: "4.5", name: "oddiy user admin funksiyasiga 403 oladi", run: () => app({ path: "/admin/users", user: alfa }).status === 403 },
  { cat: "4.8", name: "xato javobida ichki matn yo'q", run: () => !JSON.stringify(app({ path: "/crash", user: alfa }).body).includes("password") },
  { cat: "4.2", name: "nosniff header bor", run: () => app({ path: "/vehicles/v1", user: alfa }).headers["x-content-type-options"] === "nosniff" },
];
for (const p of probes) console.log(`${p.run() ? "PASS" : "FAIL"} [${p.cat}] ${p.name}`);
```

### 2. Hujum

> **Ta'lim maqsadida.** Bu probe majmuasi faqat shu darsning o'quv kodida ko'rsatiladi; uni o'z tizimingizda yoki yozma ruxsat va kelishilgan doira bilan sinang. Ruxsatsiz qo'llash Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 9-dars.

Bu yerda "hujum" probe majmuasining o'zi: u hujumchi ko'zi bilan to'rtta oddiy so'rovni yuboradi (tokensiz, begona identifikator bilan, admin yo'liga oddiy foydalanuvchi sifatida, xatoni chaqirib). Zaif ilovada natija:

```text
FAIL [4.4] tokensiz so'rov 401 oladi
FAIL [4.5] begona tenant mashinasi 404/403
FAIL [4.5] oddiy user admin funksiyasiga 403 oladi
FAIL [4.8] xato javobida ichki matn yo'q
FAIL [4.2] nosniff header bor
```

Beshta probe'ning beshtasi ham yiqildi. Probe'lardagi `[4.x]` belgilar WSTG 4-bo'limining kichik bo'limlari (4.2 Configuration, 4.4 Authentication, 4.5 Authorization, 4.8 Error Handling). Har qator bitta WSTG toifasiga tegishli: tokensiz kirish (Authentication), begona mashina va admin yo'li (Authorization), xato matnida parol (Error Handling) va header yo'qligi (Configuration). `/crash` javobida parol bo'lagi ko'rinishi 4.8 toifasidagi sizish: real ilovada bu ma'lumotlar bazasi manzili yoki so'rov matni bo'lishi mumkin.

### 3. Tuzatilgan kod

```ts run
type User = { id: string; tenant: string; role: "user" | "admin" };
type Req = { path: string; user?: User };
type Res = { status: number; headers: Record<string, string>; body: unknown };
const vehicles = [{ id: "v1", tenant: "alfa" }, { id: "v2", tenant: "beta" }];
const SAFE = { "x-content-type-options": "nosniff", "cache-control": "no-store" };

function app(req: Req): Res {
  try {
    if (!req.user) return { status: 401, headers: SAFE, body: { error: "unauthorized" } };
    const m = req.path.match(/^\/vehicles\/(\w+)$/);
    if (m) {
      const v = vehicles.find((x) => x.id === m[1] && x.tenant === req.user!.tenant);
      return v ? { status: 200, headers: SAFE, body: v } : { status: 404, headers: SAFE, body: null };
    }
    if (req.path === "/admin/users") {
      if (req.user.role !== "admin") return { status: 403, headers: SAFE, body: { error: "forbidden" } };
      return { status: 200, headers: SAFE, body: ["u1", "u2"] };
    }
    if (req.path === "/crash") throw new Error("connect failed: password=hunter2@db.internal");
    return { status: 404, headers: SAFE, body: null };
  } catch {
    return { status: 500, headers: SAFE, body: { error: "internal_error" } }; // tafsilot logga, mijozga emas
  }
}

const alfa: User = { id: "u1", tenant: "alfa", role: "user" };
const probes: { cat: string; name: string; run: () => boolean }[] = [
  { cat: "4.4", name: "tokensiz so'rov 401 oladi", run: () => app({ path: "/vehicles/v1" }).status === 401 },
  { cat: "4.5", name: "begona tenant mashinasi 404/403", run: () => [403, 404].includes(app({ path: "/vehicles/v2", user: alfa }).status) },
  { cat: "4.5", name: "oddiy user admin funksiyasiga 403 oladi", run: () => app({ path: "/admin/users", user: alfa }).status === 403 },
  { cat: "4.8", name: "xato javobida ichki matn yo'q", run: () => !JSON.stringify(app({ path: "/crash", user: alfa }).body).includes("password") },
  { cat: "4.2", name: "nosniff header bor", run: () => app({ path: "/vehicles/v1", user: alfa }).headers["x-content-type-options"] === "nosniff" },
  { cat: "4.5", name: "o'z mashinasi ishlaydi (regressiya)", run: () => app({ path: "/vehicles/v1", user: alfa }).status === 200 },
];
for (const p of probes) console.log(`${p.run() ? "PASS" : "FAIL"} [${p.cat}] ${p.name}`);
```

```text
PASS [4.4] tokensiz so'rov 401 oladi
PASS [4.5] begona tenant mashinasi 404/403
PASS [4.5] oddiy user admin funksiyasiga 403 oladi
PASS [4.8] xato javobida ichki matn yo'q
PASS [4.2] nosniff header bor
PASS [4.5] o'z mashinasi ishlaydi (regressiya)
```

Tuzatish nima uchun yetarli: har probe aniq kutilgan natijaga o'tdi; tenant sharti obyekt qidiruvining ichida turibdi, shuning uchun begona va mavjud bo'lmagan mashina bir xil 404 oladi; xato javobida umumiy kod qaytadi. Oltinchi probe regressiya uchun: tuzatish haqiqiy foydalanuvchini bloklamasligini tekshiradi. Yopilmagan narsa: probe'lar faqat beshta xatti-harakatni tekshiradi, ya'ni bu ilovaning to'liq xavfsizligi emas; HSTS va CSP kabi header'lar (15 va 16-darslar), session va rate limit (75-dars) yo'q; `x.tenant === req.user.tenant` ning to'g'riligi `req.user` ni to'g'ri aniqlashga bog'liq.

### Mashq: javob auditi

Quyidagi funksiya javob sarlavhalarida faqat `nosniff` ni tekshiradi. Uni kengaytiring: HSTS, texnologiya header'i va cookie atributlarini ham tekshirsin.

```ts run
type Res = { status: number; headers: Record<string, string | string[]> };

function auditResponse(res: Res): string[] {
  const findings: string[] = [];
  if (res.headers["x-content-type-options"] !== "nosniff") findings.push("nosniff yo'q");
  return findings;
}
```

```ts test
const ok = { "x-content-type-options": "nosniff", "strict-transport-security": "max-age=31536000" };
check("to'g'ri javob toza", () => auditResponse({ status: 200, headers: ok }).length === 0);
check("HSTS yo'qligi topiladi", () => auditResponse({ status: 200, headers: { "x-content-type-options": "nosniff" } }).includes("HSTS yo'q"));
check("x-powered-by topiladi", () => auditResponse({ status: 200, headers: { ...ok, "x-powered-by": "Express" } }).includes("texnologiya header'i oshkor"));
check("cookie HttpOnly yo'qligi topiladi", () => auditResponse({ status: 200, headers: { ...ok, "set-cookie": ["a=1; Secure; SameSite=Lax"] } }).includes("cookie: HttpOnly yo'q"));
check("har cookie alohida tekshiriladi", () => auditResponse({ status: 200, headers: { ...ok, "set-cookie": ["a=1; HttpOnly; Secure; SameSite=Lax", "b=2"] } }).length === 3);
check("to'g'ri cookie topilma bermaydi", () => auditResponse({ status: 200, headers: { ...ok, "set-cookie": "a=1; HttpOnly; Secure; SameSite=Lax" } }).length === 0);
```

## Qachon qo'llamaslik kerak

To'liq WSTG qamrovi har loyiha uchun kerak emas: ichki, kam ahamiyatli utilita uchun uch-to'rt toifa (Authentication, Authorization, Injection, Configuration) yetarli bo'lishi mumkin. Sinov narxi riskka mos bo'lishi kerak va qamrovdan tashqarisi yozilishi kerak.

Production'ga qarshi avtomatik skaner (agressiv fuzzing) ehtiyotsiz ishlatilsa, mavjudlikka zarar qiladi: ma'lumot yaratadi, rate limit'ni qo'zg'atadi, hatto bildirishnomalar yuboradi. Birinchi navbatda staging va alohida test tenant'i. Ruxsat bo'lmagan tizimni, jumladan hamkor yoki mijoz tizimini, "faqat ko'rib qo'yish" uchun sinab ko'rmang.

Avtomatik probe'lar xavfsizlikka yolg'on ishonch ham berishi mumkin: ularning hammasi o'tishi ilova xavfsiz degani emas, faqat shu tekshiruvlar o'tdi degani. Yangi turdagi nuqsonni probe oldindan bilmaydi. Shuning uchun qo'lda sinovni ham jadvalga kiriting.

Va nihoyat, sinovdan chiqqan topilmalar tuzatilmasa, sinov faqat hisobot yaratadi. Topilmalarni backlog'ga ustuvorlik bilan kiriting (92-dars) va tuzatish muddatini belgilang.

## Stack'da: NestJS, Next.js va CI

NestJS'da probe majmuasi `supertest` va Jest/Vitest bilan e2e test sifatida yoziladi: har rol uchun JWT yoki session yaratiladi, matritsa jadvali `it.each` bilan aylanadi. Next.js'da Playwright test serveri bilan ham route handler, ham server action oqimlari sinaladi. CI'da bu testlar har PR'da, DAST (masalan ZAP) esa staging'ga deploydan keyin ishga tushadi. Quyidagi parcha matritsa testining shakli (ishga tushirilmaydi: NestJS, supertest va Jest brauzer worker'ida yo'q; sintaksis tekshirilgan):

```ts
import request from "supertest";

declare const app: any;
declare function tokenFor(user: string): string;

const matrix: [string, string, string, number][] = [
  // [kim, metod, yo'l, kutilgan status]
  ["alfa-user", "GET", "/vehicles/v1", 200],
  ["alfa-user", "GET", "/vehicles/v2", 404], // begona tenant
  ["alfa-user", "GET", "/admin/users", 403],
  ["anonymous", "GET", "/vehicles/v1", 401],
];

describe("authorization matrix", () => {
  it.each(matrix)("%s %s %s -> %i", async (who, method, path, status) => {
    const req = (request(app.getHttpServer()) as any)[method.toLowerCase()](path);
    if (who !== "anonymous") req.set("Authorization", `Bearer ${tokenFor(who)}`);
    await req.expect(status);
  });
});
```

Mashq uchun Juice Shop (Node.js, Express va Angular'da yozilgan ataylab zaif ilova) loyiha sahifasiga ko'ra o'quv, CTF va xavfsizlik asboblarini sinash uchun mo'ljallangan; uning topshiriqlari score board orqali kuzatiladi. Uni faqat izolyatsiyalangan lokal muhitda ishga tushiring, ishga tushirish ko'rsatmasi loyiha README'sida.

## Xulosa

- Sinovni hodisa emas, jarayon qiling: build'da SAST/SCA/secret scanning, staging'da DAST, release oldidan chegara, qo'lda sinov esa mantiq va avtorizatsiya uchun.
- WSTG toifalari (4.1-4.13) rejaning skeleti, ASVS esa qamrov va darajani belgilaydi. Qamrovdan tashqarini yozing.
- Avtorizatsiyani matritsa bilan kodda sinang va aniq kutilgan status yozing; "200 emas" kabi shartlar yolg'on yashil beradi.
- Sinovdan oldin qamrov, ruxsat va aloqa kanalini belgilang; real ma'lumot va ruxsatsiz tizimlardan uzoq turing.
- Har topilmani regression test'ga aylantiring: tuzatish PR'iga hujum kirishi bilan test qo'shiladi.
- Juice Shop kabi ataylab zaif ilovada mashq qiling, faqat izolyatsiyalangan muhitda.
