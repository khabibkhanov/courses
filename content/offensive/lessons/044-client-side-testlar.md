---
n: 44
slug: client-side-testlar
title: "Client-side testlar: XSS, CSRF va CORS"
summary: "Brauzerda bajariladigan xavflarni sinash tartibi: aks etish va saqlanish nuqtalarini zararsiz marker bilan kuzatish, chiqish kontekstini aniqlash, holat o'zgartiruvchi so'rovlarda CSRF himoyasini, CORS javob header'larini tekshirish. WSTG-INPV-01, SESS-05 va CLNT-07. Laboratoriyada Avtopark saytida kodlanmagan aks etish, cookie bilan begona origin'dan yozish va aks ettirilgan Origin topiladi, log izi va tuzatish bilan."
duration: 55
sources:
  - id: wstg-clnt
    note: "4.11 Client-side Testing: 4.11.1 DOM XSS, 4.11.7 CORS, 4.11.9 clickjacking va boshqa testlar ro'yxati"
  - id: cs-xss
    note: "Kontekstga mos output encoding, sanitization, safe sink'lar; CSP yagona himoya bo'lmasligi"
  - id: cs-csrf
    note: "Token asosidagi himoya, SameSite cheklovlari, Origin va Fetch Metadata tekshiruvi, oddiy content type'larni rad etish"
  - id: fetch-cors
    note: "CORS protocol and credentials: preflight kredensial yubormaydi, kredensialli javobda Access-Control-Allow-Origin va Allow-Credentials qoidalari"
quiz:
  - q: "`GET /search?q=<lab-marker>` javobida `<lab-marker>` HTML ichida o'zgarishsiz ko'rindi. To'g'ri xulosa?"
    options:
      - "Saqlangan XSS tasdiqlandi: marker server bazasiga yozilib, sahifaga qaytdi"
      - "Zaiflik yo'q: skript ishga tushmagani uchun aks etishning ahamiyati yo'q"
      - "Reflected XSS ko'rsatkichi: marker kodlanmagan, bajarilishi isbotlanmagan"
      - "CORS muammosi: boshqa origin bu HTML javobni o'qiy olishini ko'rsatadi"
    answer: 2
    explain: "Kodlanmagan aks etish kirish HTML parser'iga yetishini ko'rsatadi. Ta'sir kontekstga, CSP va brauzer xulqiga bog'liq. Marker saqlanmagan, ya'ni stored emas."
  - q: "CSRF uchun quyidagi shartlardan qaysi biri hal qiluvchi?"
    options:
      - "API `Authorization: Bearer` header'ini talab qiladi, uni o'z JavaScript'i qo'shadi"
      - "Brauzer cookie'ni o'zi qo'shadi, server origin yoki CSRF token'ni tekshirmaydi"
      - "Javobdagi `Server` header'i web server nomi va versiyasini oshkor qilib turadi"
      - "So'rov HTTPS orqali ketadi, shuning uchun server uni ishonchli deb qabul qiladi"
    answer: 1
    explain: "CSRF brauzer avtomatik qo'shadigan kredensialga tayanadi. Begona sahifa Bearer header'ini qo'sha olmaydi. HTTPS CSRF'ni to'xtatmaydi."
  - q: "Javobda `Access-Control-Allow-Origin: https://boshqa.example.test` va `Access-Control-Allow-Credentials: true` bor, bu origin allowlist'da yo'q. Nima bu degani?"
    options:
      - "Begona sahifa foydalanuvchining cookie bilan olingan javobini o'qiy oladi"
      - "Xavfi yo'q: CORS serverni himoya qiladi va begona origin so'rovini o'tkazmaydi"
      - "Begona origin faqat preflight yubora oladi, asosiy javobni ko'rmaydi"
      - "Credentials `true` bo'lgani uchun brauzer javobni har doim bloklaydi"
    answer: 0
    explain: "CORS brauzerga javobni o'qishga ruxsat beradigan mexanizm. Istalgan origin'ni aks ettirish va kredensialga ruxsat berish birgalikda xavfli."
  - q: "CORS sozlamasi yopiq bo'lsa, CSRF ham yopiqmi?"
    options:
      - "Ha: CORS begona origin'dan so'rov yuborilishining o'zini to'xtatadi"
      - "Ha: `Vary: Origin` bo'lsa, server begona origin so'rovini bajarmaydi"
      - "`GET` uchun yo'q, `POST` uchun ha: CORS begona forma yuborilishini bloklaydi"
      - "Yo'q: CORS o'qishni cheklaydi, oddiy forma so'rovi serverga baribir boradi"
    answer: 3
    explain: "Preflight talab qilinmaydigan so'rov serverda bajariladi, brauzer faqat javobni yashiradi. CSRF uchun alohida himoya kerak."
  - q: "`Fetch` standartiga ko'ra preflight (`OPTIONS`) so'rovi haqida qaysi fikr to'g'ri?"
    options:
      - "Unga brauzer cookie'ni doim qo'shadi, server sessiyani shunda tekshiradi"
      - "Unga kredensial qo'shilmaydi, server uni autentifikatsiyasiz baholaydi"
      - "U faqat `GET` so'rovidan oldin yuboriladi, `PUT` va `DELETE` uchun emas"
      - "U CSRF token'ini olib boradi, server esa shu token orqali origin'ni taniydi"
    answer: 1
    explain: "Fetch Standard preflight kredensial olib yurmasligini aytadi. Autentifikatsiya talab qiladigan preflight handler'i haqiqiy so'rovni buzadi."
  - q: "Retestda reflected XSS tuzatilganini qanday tekshirasiz?"
    options:
      - "Javobda `alert` so'zini filtrlaydigan yangi tekshiruv qo'shilganini ko'raman"
      - "Ilova oldiga WAF o'rnatilib, qoidalari yoqilganini tasdiqlayman"
      - "Marker kontekstga mos kodlanganini va boshqa joylarni tekshiraman"
      - "Sahifani bir marta ochib, ko'rinishi avvalgidek ekanini tekshiraman"
    answer: 2
    explain: "Tuzatish kontekstga mos encoding. So'z filtrlash ildiz sababni yopmaydi."
task:
  title: "CORS javobini baholash"
  prompt: |
    `corsVerdict(origin, allowOrigin, credentials, allowlist)` funksiyasini yozing. `origin` so'rovdagi Origin, `allowOrigin` javobdagi `Access-Control-Allow-Origin` (yo'q bo'lsa `null`), `credentials` javobda `Access-Control-Allow-Credentials: true` bor-yo'qligi.

    Qoidalar shu tartibda: header yo'q yoki qiymat so'rov origin'iga ham, `*` ga ham teng emas bo'lsa `"yopiq"`; `*` va kredensial `"brauzer rad etadi"`; `*` kredensialsiz `"hammaga ochiq"`; origin allowlist'da bo'lsa `"ruxsat etilgan"`; aks holda kredensial bilan `"xavfli"`, kredensialsiz `"begona o'qiydi"`.
  lang: ts
  starter: |
    function corsVerdict(origin: string, allowOrigin: string | null, credentials: boolean, allowlist: string[]): string {
      // TODO: aks ettirilgan begona origin, yulduzcha va allowlist holatlarini ajrating
      return allowOrigin ? "xavfli" : "yopiq";
    }

    const list = ["https://www.avtopark.test"];
    console.log(corsVerdict("https://www.avtopark.test", "https://www.avtopark.test", true, list));
    console.log(corsVerdict("https://boshqa.example.test", "https://boshqa.example.test", true, list));
  solution: |
    function corsVerdict(origin: string, allowOrigin: string | null, credentials: boolean, allowlist: string[]): string {
      if (allowOrigin !== origin && allowOrigin !== "*") return "yopiq";
      if (allowOrigin === "*") return credentials ? "brauzer rad etadi" : "hammaga ochiq";
      if (allowlist.includes(origin)) return "ruxsat etilgan";
      return credentials ? "xavfli" : "begona o'qiydi";
    }

    const list = ["https://www.avtopark.test"];
    console.log(corsVerdict("https://www.avtopark.test", "https://www.avtopark.test", true, list));
    console.log(corsVerdict("https://boshqa.example.test", "https://boshqa.example.test", true, list));
  solutionNotes: |
    - `null !== origin` bo'lgani uchun header yo'qligi birinchi shartda "yopiq" bo'ladi.
    - Boshqa aniq origin qaytsa, brauzer so'rovchiga javobni bermaydi: ham "yopiq".
    - `*` kredensial bilan birga brauzer tomonidan qabul qilinmaydi, lekin bu sozlama xatosi sifatida qayd etilishi mumkin.
    - Allowlist aniq satr solishtiradi; prefiks yoki `includes` bilan domen tekshirish o'zi zaiflik manbai.
  checklist:
    - "header yo'q yoki boshqa origin: yopiq"
    - "yulduzcha ikki holatga ajraladi"
    - "allowlist aniq moslik bilan"
    - "begona origin va kredensial: xavfli"
---

## Muammo

Avtopark sayti va API'si turli origin'larda: `www.avtopark.test` va `api.avtopark.test`. Dispetcher ofisda sayt ochiq turganda boshqa sahifaga ham kiradi. Mijoz savoli: "Begona sahifa bizning dispetcher nomidan reys yarata oladimi yoki uning ma'lumotini o'qiy oladimi?" Javob uch xil mexanizmga bog'liq va ular ko'p chalkashtiriladi: XSS (ilova sahifasida begona skript), CSRF (brauzer avtomatik qo'shadigan cookie bilan begona so'rov) va CORS (server begona origin'ga javobni o'qishga ruxsat berishi).

Mexanizmlarni AppSec kursida o'rgandingiz: origin va same-origin policy (12-dars), cookie (13-dars), CORS (14-dars), XSS (33-36), CSRF (38), clickjacking (39). Bu darsda ular pentestda qanday sinaladi: qaysi kuzatuv topilmani isbotlaydi, qaysi kuzatuv faqat ko'rsatkich va qaysi sharoit ta'sirni yo'qqa chiqaradi.

## Asosiy g'oya

### Uch savol va uch test

| Xavf | Sinov savoli | WSTG v4.2 |
|---|---|---|
| Reflected va stored XSS | Kirish HTML yoki JS ichida kodlanmasdan chiqadimi | `WSTG-INPV-01`, `02` |
| DOM XSS | Brauzerdagi JS ishonchsiz manbani xavfli sink'ka beradimi | `WSTG-CLNT-01` |
| CSRF | Holat o'zgartiruvchi so'rov faqat cookie bilan, begona origin'dan qabul qilinadimi | `WSTG-SESS-05` |
| CORS | Server begona origin'ga javobni o'qishga ruxsat beradimi | `WSTG-CLNT-07` |

WSTG bo'linishiga e'tibor bering: reflected va stored XSS server javobini tekshirgani uchun input validation bo'limida, DOM XSS esa client-side bo'limida. CSRF session bo'limida. Hisobotda aynan test id'sini yozsangiz, mijoz dasturchisi qanday tekshirilganini topadi.

### Marker bilan aks etish sinovi

XSS sinovi skript yuborishdan boshlanmaydi. Birinchi qadam: **zararsiz marker**, ya'ni o'ziga xos, hech narsa bajarmaydigan satr. Ikki savolga javob olinadi: marker javobning qayerida chiqadi va u qanday o'zgartiriladi. Chiqish joyi (kontekst) natijani hal qiladi:

- HTML matni ichida: burchakli qavslar `&lt;` ko'rinishida kelishi kerak;
- atribut qiymatida: qo'shtirnoq va apostrof ham kodlanishi kerak;
- `<script>` yoki event atributida: HTML encoding yetarli emas, ma'lumotni kodga aralashtirmaslik kerak;
- URL atributida: sxema ham tekshiriladi.

Bitta parametr ikki kontekstga tushishi mumkin, har birini alohida yozing. Markerni keyinroq boshqa foydalanuvchi ko'radigan joyda (reys izohi, profil nomi) ko'rsangiz, stored holat sinaladi va uning ta'siri reflected'dan katta: qurbon maxsus havolani bosishi shart emas.

### CSRF uchun uch shart

CSRF bir vaqtda uchta narsa bo'lganda mumkin: brauzer kredensialni avtomatik qo'shadi (cookie, HTTP autentifikatsiya), so'rov holatni o'zgartiradi, server so'rov o'z sahifasidan kelganini tekshirmaydi. `Authorization: Bearer` bilan ishlaydigan API'ni begona sahifa bu yo'l bilan chaqira olmaydi. Lekin ilova ikkala usulni ham qabul qilsa (cookie yoki Bearer), cookie yo'li ochiq qoladi.

### CORS nima qiladi va nima qilmaydi

CORS same-origin policy'ni yumshatadi: server javob header'lari orqali qaysi origin javobni o'qiy olishini aytadi. `Fetch` standartiga ko'ra kredensialli so'rovda javob o'qilishi uchun `Access-Control-Allow-Origin` aynan so'rov origin'i va `Access-Control-Allow-Credentials: true` bo'lishi kerak; `*` kredensial bilan ishlamaydi. Shuning uchun server `Origin` qiymatini ko'r-ko'rona aks ettirsa, yulduzcha cheklovi chetda qoladi. CORS so'rov yuborilishini to'xtatmaydi: CSRF'dan himoya emas.

### Kirish nuqtasidan sink'gacha xarita

Client-side testni ham reja bilan boshlang. 39-darsdagi xaritadan uchta ro'yxat ajrating. Birinchisi: javobda yoki sahifada qayta ko'rinadigan kirishlar (qidiruv so'zi, xato xabari, profil nomi, reys izohi). Ikkinchisi: brauzer kodi o'qiydigan ishonchsiz manbalar (`location`, `document.referrer`, `postMessage`, `localStorage`). Uchinchisi: holatni o'zgartiradigan so'rovlar va ularning kredensial turi (cookie yoki header). Har ro'yxat o'z testiga boradi va "tekshirilmadi" qatorlari ochiq qoladi.

Uchinchi ro'yxat uchun oddiy jadval yetadi: yo'l, usul, cookie bilan qabul qilinadimi, CSRF token talab qilinadimi, `Origin` tekshiriladimi, content type cheklanganmi. Jadval to'lgach, "himoyasiz" qatorlar darhol ko'rinadi va dasturchiga bitta umumiy tuzatish (middleware yoki guard) taklif qilish mumkin, har endpoint'ga alohida yamoq emas.

### Topilmalar zanjiri

Bu uch mexanizm bir-birini kuchaytiradi. Ilova origin'ida XSS bo'lsa, CSRF token va `SameSite` himoyasi ma'nosini yo'qotadi: skript sahifaning o'zidan ishlaydi. Ishonchli deb allowlist'ga qo'yilgan subdomain'da XSS yoki egasiz qolgan DNS yozuvi (takeover, 10-dars) bo'lsa, CORS allowlist ham o'sha kamchilikni meros qiladi. Hisobotda har topilmani alohida yozing, lekin bog'lanishini ham ko'rsating: mijoz qaysi tuzatish birinchi kerakligini shundan tushunadi.

## Chuqurroq: brauzer nimani qo'shadi va test cheklovlari

### Preflight va oddiy so'rov

Brauzer ba'zi cross-origin so'rovlarni to'g'ridan-to'g'ri yuboradi (masalan oddiy forma `POST`), qolganlari uchun avval `OPTIONS` preflight yuboradi (masalan `application/json` tanali so'rov). Preflight kredensial olib yurmaydi. Sinovda bundan ikki xulosa chiqadi:

1. Server `Content-Type` ni tekshirmasdan har qanday tanani JSON deb o'qisa, JSON API ham oddiy forma so'rovi bilan yetib boriladigan bo'ladi. CSRF cheat sheet oddiy content type'larni rad etishni himoya qatlami sifatida tavsiya qiladi.
2. Preflight'ga ruxsat berilmagan bo'lsa, brauzer haqiqiy so'rovni yubormaydi, lekin buni proxy'dan yuborilgan so'rov ko'rsatmaydi.

Proxy va laboratoriya brauzer emas: ular preflight, `SameSite` va CSP'ni majburlamaydi. Shuning uchun proxy'da `201` olgan so'rov haqiqiy brauzerda ham o'tadi degan xulosa uchun cookie atributlari va content type'ni alohida tekshiring yoki kelishilgan test sahifasi bilan real brauzerda tasdiqlang.

### SameSite va boshqa himoyalar

`SameSite=Lax` yoki `Strict` cross-site so'rovlarda cookie'ni cheklaydi, lekin CSRF cheat sheet uni yagona himoya deb hisoblamaydi: "site" tushunchasi "origin" dan keng (subdomain bir site), va ba'zi oqimlarda cookie baribir ketadi. Atribut ko'rsatilmagan cookie'da brauzerlar xulqi farq qilishi mumkin, unga tayanmang. Mustahkam tuzatish: CSRF token yoki `Sec-Fetch-Site` / `Origin` tekshiruvi (AppSec 17 va 38-darslar), ustiga `SameSite`.

### XSS ta'sirini baholash

Aks etish topilsa, jiddiylikni baholashda qarang: `HttpOnly` cookie skriptdan o'qilmaydi, lekin skript foydalanuvchi nomidan so'rov yubora oladi; CSP ta'sirni kamaytirishi mumkin, lekin yagona himoya emas; DOM XSS'da server javobida hech narsa ko'rinmaydi, brauzerda manba (`location`, `postMessage`) va sink (`innerHTML`) oqimini kod bo'ylab kuzatish kerak. Client-side bo'limida yana clickjacking (`CLNT-09`), web messaging va brauzer storage testlari bor; ular ham rejaga kiradi.

### Test akkauntlari va brauzer profili

Client-side sinovni alohida brauzer profilida, faqat test akkauntlari bilan bajaring. Shaxsiy yoki ish akkauntingiz ochiq turgan profilda sinov sahifasini ochish dalilga begona cookie va ma'lumot aralashtiradi. Ikki akkaunt kerak bo'lsa, ikki profil oching: biri marker qoldiradi, ikkinchisi uni ko'radigan tomon. Kengaytmalar javob va header'larni o'zgartirishi mumkin, shuning uchun toza profil natijani takrorlanadigan qiladi.

## Misol: Avtopark saytida uch kuzatuv

> **Ta'lim maqsadida.** Marker bilan aks etishni, cookie bilan begona origin'dan yozishni va CORS javobini sinash faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda egasining yozma ruxsati va scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4 (Kompyuter axborotini modifikatsiyalashtirish) moddalari doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Aks etish

Ochiq sayt qidiruviga marker yuboramiz va javobning tegishli qismini ko'ramiz.

```pt run
const lab = pt.lab();
const r = lab.web.request({ url: "https://www.avtopark.test/search?q=<lab-marker>" });
console.log(r.status, r.headers["content-type"]);
console.log(/<p>.*?<\/p>/.exec(r.body)?.[0]);
console.log("CSP:", r.headers["content-security-policy"] ?? "yo'q");
for (const f of lab.web.findings()) console.log(f.id, f.category, "-", f.evidence[0]);
```

```text
200 text/html; charset=utf-8
<p>Natija topilmadi: <lab-marker></p>
CSP: yo'q
WEB-reflect WSTG-INPV-01 - GET /search?q=... : "<lab-marker>" javobda o'zgarishsiz
```

Marker `<p>` ichida o'zgarmasdan chiqdi: HTML matni kontekstida kodlash yo'q va CSP ham yo'q. Model brauzerni ishga tushirmaydi, shuning uchun topilma nomi "XSS ko'rsatkichi".

### CORS va CSRF

Endi API: begona `Origin` bilan profil o'qish, keyin cookie bilan begona origin'dan reys yaratish va taqqoslash uchun cookie'siz xuddi shu so'rov.

```pt run
const lab = pt.lab();
const evil = "https://boshqa.example.test";
const c = lab.web.request({ url: "/api/v1/me", as: "alfa-disp", headers: { Origin: evil } });
console.log(c.headers["access-control-allow-origin"], c.headers["access-control-allow-credentials"]);
const token = lab.web.login("alfa-disp");
const body = { vehicle: "veh-101", distanceKm: 10 };
const withCookie = lab.web.request({ method: "POST", url: "/api/v1/trips", headers: { Cookie: "sid=" + token, Origin: evil }, body });
const noCookie = lab.web.request({ method: "POST", url: "/api/v1/trips", headers: { Origin: evil }, body });
console.log("cookie bilan:", withCookie.status, withCookie.headers.location);
console.log("cookie'siz:  ", noCookie.status);
pt.table(lab.web.findings().map((f: { id: string; severity: string; category: string }) => ({ id: f.id, severity: f.severity, wstg: f.category })));
```

```text
https://boshqa.example.test true
cookie bilan: 201 /api/v1/trips/trip-701
cookie'siz:   401
 id         | severity | wstg
------------+----------+--------------
 WEB-cors   | medium   | WSTG-CLNT-07
 WEB-csrf   | medium   | WSTG-SESS-05
 WEB-cookie | low      | WSTG-SESS-02
 WEB-hsts   | low      | WSTG-CONF-07
```

Server istalgan origin'ni aks ettirdi. Cookie bilan so'rov `201` va yangi reys `trip-701` yaratdi: bu holat o'zgarishi, hisobotda va logbook'da qayd etiladi va mijoz bilan tozalanadi. Cookie'siz `401` negativ nazorat: yozishga aynan cookie ruxsat bergan. `WEB-cookie` da `Secure` va `SameSite` yo'qligi shu zanjirning ikkinchi halqasi (41-dars). Model content type'ni tekshirmaydi; real ilovada JSON talab qilinsa, preflight holatni o'zgartiradi.

### Himoyachi nimani ko'radi

Access log foydalanuvchi va statusni yozadi, lekin `Origin` ni emas. Log qatorini ko'ramiz.

```pt run
const lab = pt.lab();
const token = lab.web.login("alfa-disp");
lab.web.request({ method: "POST", url: "/api/v1/trips", headers: { Cookie: "sid=" + token, Origin: "https://boshqa.example.test" }, body: { vehicle: "veh-101", distanceKm: 10 } });
const e = lab.eng.events({ source: "web" }).at(-1);
console.log(e.data.method, e.data.path, e.data.status, "user=" + e.data.user);
console.log("maydonlar:", Object.keys(e.data).join(", "));
```

```text
POST /api/v1/trips 201 user=null
maydonlar: id, method, path, query, status, user, userAgent
```

`user=null`: so'rov test akkaunti sifatida emas, cookie bilan keldi va model log'da foydalanuvchini sessiyadan bog'lamadi; `Origin` esa umuman yo'q. Bu real hayotda ham keng tarqalgan bo'shliq: CSRF'ni aniqlash uchun yozuvchi so'rovlarda `Origin`, `Sec-Fetch-Site` va sessiyaga bog'langan foydalanuvchi id'sini log qiling.

### Mashq: CORS javobini baholash

Javob header'lari bo'yicha qaror qiladigan funksiya yozing.

```pt run
function corsVerdict(origin: string, allowOrigin: string | null, credentials: boolean, allowlist: string[]): string {
  // TODO: aks ettirilgan begona origin, yulduzcha va allowlist holatlarini ajrating
  return allowOrigin ? "xavfli" : "yopiq";
}

const list = ["https://www.avtopark.test"];
console.log(corsVerdict("https://www.avtopark.test", "https://www.avtopark.test", true, list));
console.log(corsVerdict("https://boshqa.example.test", "https://boshqa.example.test", true, list));
```

```pt test
const al = ["https://www.avtopark.test"];
const bad = "https://boshqa.example.test";
check("allowlist'dagi origin ruxsat etilgan", () => corsVerdict(al[0], al[0], true, al) === "ruxsat etilgan");
check("aks ettirilgan begona origin xavfli", () => corsVerdict(bad, bad, true, al) === "xavfli");
check("kredensialsiz aks etish", () => corsVerdict(bad, bad, false, al) === "begona o'qiydi");
check("yulduzcha ikki holatda", () => corsVerdict(bad, "*", true, al) === "brauzer rad etadi" && corsVerdict(bad, "*", false, al) === "hammaga ochiq");
check("header yo'q yoki boshqa origin: yopiq", () => corsVerdict(bad, null, false, al) === "yopiq" && corsVerdict(bad, al[0], true, al) === "yopiq");
check("o'xshash domen allowlist'da emas", () => corsVerdict("https://www.avtopark.test.example.test", "https://www.avtopark.test.example.test", true, al) === "xavfli");
```

### Dalil yozuvi

Har uch kuzatuv uchun hisobotga aynan nima yozilishini oldindan bilib oling. Aks etishda: so'rov URL'i, marker chiqqan HTML bo'lagi, kontekst nomi va CSP holati. CSRF'da: so'rovdagi `Cookie` va `Origin` borligi, `201` va yaratilgan obyekt id'si, cookie'siz `401` nazorati, tozalash kim tomonidan qilingani. CORS'da: yuborilgan `Origin` va javobdagi ikki header. Cookie qiymati va token hisobotda yashiriladi: dalil uchun atribut nomlari yetadi (8-dars).

Kuzatuv brauzer xulqiga bog'liq bo'lsa, brauzer nomi va versiyasini ham qayd qiling: retest boshqa versiyada boshqa natija berishi mumkin va farqning sababi tuzatish emas, brauzer bo'lib chiqadi.

## Qachon qo'llamaslik kerak

**Stored XSS'ni haqiqiy foydalanuvchilar ko'radigan joyda sinamang.** Marker saqlanadigan yozuv production'dagi dispetcherlarga ko'rinsa, o'z test tenantingizdan foydalaning va yozuvni o'chiring.

**CSRF'ni qaytarib bo'lmaydigan amalda sinamang.** To'lov yoki xabar yuboradigan funksiya o'rniga xuddi shu himoyasizlikni ko'rsatadigan zararsiz amalni tanlang.

**Proxy natijasini brauzer ta'siri deb yozmang.** Brauzer himoyalari alohida tekshiriladi.

**Har `Access-Control-Allow-Origin: *` ni yuqori deb baholamang.** Ochiq, kredensialsiz ommaviy ma'lumot uchun bu to'g'ri sozlama bo'lishi mumkin.

**Mavhum "XSS bor" bilan cheklanmang.** Kontekst, shart va ta'sir ko'rsatilmasa, dasturchi tuzata olmaydi.

## Himoyachi nuqtai nazaridan

**XSS.** Kontekstga mos output encoding va framework'ning xavfsiz API'lari; HTML qabul qilish kerak bo'lsa sanitization; ustiga CSP va hisobot yig'ish (AppSec 36-37).

**CSRF.** Token yoki `Sec-Fetch-Site`/`Origin` tekshiruvi, `SameSite`, `__Host-` prefiksli `Secure; HttpOnly` cookie, kutilgan content type'dan boshqasini rad etish.

**CORS.** Aniq origin allowlist'i, `Vary: Origin`, kredensial faqat ishonchli origin'larga. Origin'ni satr prefiksi bilan emas, to'liq solishtiring.

**Aniqlash va retest.** Yozuvchi so'rovlarda allowlist'dan tashqari `Origin` alert bo'ladi. Retestda uch kuzatuv takrorlanadi: marker kodlangan, begona origin uchun CORS header yo'q, cookie bilan begona `POST` `403`.

## Xulosa

- XSS, CSRF va CORS uch xil savol va uch xil WSTG testi; birining yo'qligi boshqasini kafolatlamaydi.
- Aks etish zararsiz marker bilan sinaladi, natija chiqish kontekstiga bog'liq.
- CSRF avtomatik kredensial, holat o'zgarishi va tekshiruv yo'qligini talab qiladi; CORS uni to'xtatmaydi.
- Proxy brauzer emas: ta'sir haqidagi xulosa cookie atributlari va content type bilan tekshiriladi.
- Keyingi dars API'ga o'tadi: OpenAPI, GraphQL va API Top 10 bo'yicha qamrov.
