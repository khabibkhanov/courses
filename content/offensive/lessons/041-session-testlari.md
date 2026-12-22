---
n: 41
slug: session-testlari
title: "Session va token testlari"
summary: "WSTG v4.2 session testlari: identifikatorning oldindan aytib bo'lmasligi, cookie atributlari, session fixation, logout va timeout'ning serverda bajarilishi, self-contained token (JWT) tekshiruvlari. RFC 6265, RFC 8725, ASVS V7 bilan baholash. Laboratoriyada token namunalari, Set-Cookie tahlili, logout'dan keyingi so'rov, log izi va cookie auditi mashqi."
duration: 55
sources:
  - id: wstg-sess
    note: "4.6: WSTG-SESS-01 dan 09 gacha nomlari; SESS-01 identifikator namunalarini tahlil qilish; SESS-02 cookie atributlari; SESS-03 fixation maqsadi; SESS-06 logout va server tomonda bekor qilish; SESS-07 timeout serverda majburlanishi"
  - id: rfc-6265
    note: "4.1.2.5 Secure va 4.1.2.6 HttpOnly atributlari semantikasi"
  - id: rfc-8725
    note: "3.1 algoritmni tekshirish, 3.8 issuer va subject, 3.9 audience, 3.11 explicit typing"
  - id: cs-session
    note: "Session ID Entropy (kamida 64 bit), privilege o'zgarganda ID yangilash, idle va absolute timeout misollari, __Host- va __Secure- prefikslari"
quiz:
  - q: "Ketma-ket uchta login uchta token berdi: `s-00004101`, `s-00004103`, `s-00004106`. Baho?"
    options:
      - "Xavfsiz: raqamlar aynan 1 ga oshmagani uchun keyingisini topib bo'lmaydi"
      - "O'suvchi qism: identifikator tasodifiy emas, oldindan aytish xavfi bor"
      - "Uchta namunadan hech narsa aytib bo'lmaydi, hisobotga ham yozilmaydi"
      - "Token uzunligi yetarli, demak uning entropiyasi ham yetarli bo'ladi"
    answer: 1
    explain: "Monoton o'suvchi sonli qism tuzilmani ko'rsatadi. Uzunlik entropiya emas. Kam namunada \"tuzilma ko'rinmadi\" deyish tasodifiylik isboti bo'lmaydi, lekin ko'ringan tuzilma aniq dalil."
  - q: "`Set-Cookie: sid=...; Path=/; HttpOnly` da nima yetishmaydi va nima uchun?"
    options:
      - "`Secure` (faqat xavfsiz kanalda) va `SameSite` (cross-site cheklovi)"
      - "`HttpOnly`: usiz cookie'ni sahifadagi JavaScript o'qib olishi mumkin"
      - "`Domain`: usiz brauzer cookie'ni o'zini bergan host'ga ham qaytarib yubormaydi"
      - "`Expires`: usiz cookie brauzerda muddatsiz saqlanadi va hech o'chmaydi"
    answer: 0
    explain: "HttpOnly bor. Secure bo'lmasa brauzer cookie'ni shifrlanmagan so'rovda ham yuborishi mumkin. Domain'siz cookie faqat o'sha host'ga ketadi, bu yaxshi; Expires'siz cookie brauzer sessiyasi cookie'si bo'ladi."
  - q: "Logout'dan keyin brauzer cookie'ni o'chirdi, lekin saqlab qolingan token bilan `GET /api/v1/me` `200` qaytardi. Xulosa?"
    options:
      - "Muammo yo'q: brauzer cookie'ni o'chirgan, foydalanuvchida token qolmagan"
      - "Brauzer xatosi: logout paytida cookie serverga o'chirish so'rovini yubormagan"
      - "Server sessiyani bekor qilmaydi: token nusxasi ishlashda davom etadi"
      - "Me'yoriy holat: token o'z muddati tugaguncha amal qilishi kutiladi"
    answer: 2
    explain: "Logout server tomonda holatni bekor qilishi kerak (ASVS 7.4.1). Cookie'ni klientda o'chirish nusxa olingan token'ga ta'sir qilmaydi. Self-contained token uchun ham bekor qilish mexanizmi kerak."
  - q: "Session fixation'ni tekshirishda asosiy kuzatuv nima?"
    options:
      - "Login paytida yuborilgan parol uzunligi va uning murakkabligi"
      - "Sessiya cookie'sining nomi qaysi framework'ni oshkor qilayotgani"
      - "Login sahifasining o'zi HTTPS orqali ochilishi yoki ochilmasligi"
      - "Login'dan oldingi identifikator login'dan keyin ham o'sha qoladimi"
    answer: 3
    explain: "Autentifikatsiya privilege darajasini o'zgartiradi, shuning uchun yangi identifikator berilishi va eskisi bekor qilinishi kerak (ASVS 7.2.4). O'sha qolsa, oldindan ma'lum qilingan ID autentifikatsiyalangan bo'lib qoladi."
  - q: "API JWT qabul qiladi. Qaysi tekshiruv RFC 8725 ruhiga mos?"
    options:
      - "Server token `alg` header'ida ko'rsatilgan istalgan algoritmni qabul qiladi"
      - "Server algoritmlar ro'yxatini o'zi belgilab, `iss` va `aud` ni tekshiradi"
      - "Token base64 bilan kodlangani uchun maxfiy, imzoni tekshirish shart emas"
      - "Server `exp` ni tekshirsa kifoya, `iss` va `aud` ni tekshirish shart emas"
    answer: 1
    explain: "Algoritm tekshiruvi, issuer va audience validatsiyasi RFC 8725 3-bo'limida. JWT kodlangan, shifrlanmagan: imzo yaxlitlik beradi, maxfiylik bermaydi (AppSec 59-dars)."
task:
  title: "Session cookie auditi"
  prompt: |
    `issues(setCookie)` funksiyasini yozing. U session cookie'ning `Set-Cookie` qiymatidan kamchiliklar ro'yxatini shu tartibda qaytaradi:

    - `"Secure"`, `"HttpOnly"`, `"SameSite"` yo'q bo'lsa, o'sha nom;
    - SameSite qiymati `None` bo'lsa, `"SameSite=None"`;
    - nomi `__Host-` bilan boshlanib, `Domain` atributi bor yoki `Path=/` yo'q yoki `Secure` yo'q bo'lsa, `"__Host- shart"`.

    Atribut nomlari katta-kichik harfga sezgir emas. Starter faqat `Secure` ni satr ichidan qidiradi.
  lang: ts
  starter: |
    function issues(setCookie: string): string[] {
      // TODO: atributlarni ajrating va har qoidani tekshiring
      return setCookie.includes("Secure") ? [] : ["Secure"];
    }

    console.log(issues("sid=s-1; Path=/; HttpOnly"));
  solution: |
    function issues(setCookie: string): string[] {
      const [pair, ...rest] = setCookie.split(";").map((s) => s.trim());
      const attrs = new Map(rest.map((a) => {
        const [k, v = ""] = a.split("=");
        return [k.toLowerCase(), v] as [string, string];
      }));
      const out: string[] = [];
      for (const n of ["Secure", "HttpOnly", "SameSite"]) if (!attrs.has(n.toLowerCase())) out.push(n);
      if (attrs.get("samesite")?.toLowerCase() === "none") out.push("SameSite=None");
      if (pair.startsWith("__Host-") && (attrs.has("domain") || attrs.get("path") !== "/" || !attrs.has("secure"))) out.push("__Host- shart");
      return out;
    }

    console.log(issues("sid=s-1; Path=/; HttpOnly"));
  solutionNotes: |
    - Atributlar `;` bilan ajratiladi, birinchi qism nom va qiymat.
    - Satr ichidan qidirish xato: cookie qiymatida "Secure" so'zi bo'lishi mumkin.
    - `__Host-` prefiksi brauzer qoidasi: shartlar bajarilmasa brauzer cookie'ni qabul qilmaydi.
    - `SameSite=None` har doim xato emas (cross-site kerak bo'lsa), lekin asoslanishi kerak.
  checklist:
    - "uchta asosiy atribut tekshiriladi"
    - "atribut nomi registrga sezgir emas"
    - "qiymatdagi so'z atribut deb olinmaydi"
    - "__Host- shartlari alohida tekshiriladi"
---

## Muammo

Mijoz parol va MFA'ni mustahkamlagan. Lekin kirgandan keyin server foydalanuvchini bitta satr orqali taniydi: session ID yoki token. Shu satr taxmin qilinsa, o'g'irlansa yoki chiqishdan keyin ham ishlasa, kirishdagi barcha himoya chetda qoladi. Amalda shunday topiladi: dispetcher "chiqish" bosdi, umumiy kompyuterda brauzerni yopmadi va eski token hamon mashinalar ro'yxatini beryapti.

Tester ko'p uchraydigan ikki xato qiladi. Birinchisi: tokenga ko'z bilan qarab "uzun, tasodifiy ko'rinadi" deydi. Ikkinchisi: logout'ni UI orqali sinaydi, ya'ni login sahifasiga qaytganini ko'rib rozi bo'ladi. Ikkalasi ham serverni emas, ko'rinishni tekshiradi. Sessiya testlari aynan server xulqini so'raydi. Mexanikasi AppSec kursining 13 (cookie), 58 (sessiya) va 59 (JWT) darslarida.

## Asosiy g'oya

### WSTG sessiya testlari

| ID | Nomi (v4.2) | Savol |
|---|---|---|
| `WSTG-SESS-01` | Session Management Schema | identifikator oldindan aytib bo'lmaydimi, soxtalashtirib bo'lmaydimi? |
| `WSTG-SESS-02` | Cookies Attributes | cookie atributlari to'g'rimi? |
| `WSTG-SESS-03` | Session Fixation | login'dan keyin ID yangilanadimi? |
| `WSTG-SESS-04` | Exposed Session Variables | ID URL, log yoki keshga tushadimi? |
| `WSTG-SESS-05` | Cross Site Request Forgery | holat o'zgartiruvchi so'rov himoyalanganmi? (44-dars) |
| `WSTG-SESS-06` | Logout Functionality | chiqishdan keyin sessiya serverda o'ladimi? |
| `WSTG-SESS-07` | Session Timeout | harakatsizlik va umumiy muddat bormi? |
| `WSTG-SESS-08` | Session Puzzling | bitta sessiya o'zgaruvchisi boshqa maqsadda ishlatiladimi? |
| `WSTG-SESS-09` | Session Hijacking | ID o'g'irlansa, qancha zarar va qanday cheklov bor? |

### Hayot sikli bo'yicha o'ylang

Testlarni tartib raqami bo'yicha emas, identifikator hayoti bo'yicha bajaring: yaratilish (tasodifiyligi), yetkazish (cookie yoki header, qaysi kanalda), ishlatilish (server nimaga bog'laydi), yangilanish (login, parol yoki rol o'zgarganda) va o'lim (logout, timeout, akkaunt o'chirilishi). Har bosqichga bitta savol va bitta dalil.

### Ikki xil token

**Reference token**: tasodifiy satr, ma'nosi serverdagi yozuvda. Bekor qilish oson: yozuvni o'chirish. **Self-contained token** (masalan JWT): claim'lar token ichida va imzolangan; server odatda bazaga qaramaydi, shuning uchun bekor qilish qo'shimcha mexanizm talab qiladi. Tester qaysi turdagi token ekanini birinchi aniqlaydi: sinov savollari farq qiladi.

## Chuqurroq: har testning dalili

### Identifikator (SESS-01)

WSTG usuli: bir nechta namuna yig'ish va ularning tuzilmasini tahlil qilish: o'zgarmas qism, sanagich, vaqt, foydalanuvchi ID'si, kodlangan ma'lumot. OWASP Session Management Cheat Sheet identifikatorda kamida 64 bit entropiya talab qiladi, ASVS 5.0.0 ning 7.2.3 talabi esa reference token uchun CSPRNG va kamida 128 bitni aytadi. Qaysi mezonni qo'llashni mijoz bilan kelishing va hisobotda yozing.

Muhim cheklov: namunalardan tasodifiylikni **isbotlab** bo'lmaydi. Faqat tuzilmani topish mumkin. "Ketma-ketlik ko'rinmadi" degani "xavfsiz" degani emas; kodni ko'rib, generator CSPRNG ekanini tasdiqlash kuchliroq dalil (AppSec 49-dars). Namuna kam bo'lishi kerak: faqat o'z test akkauntingizning loginlari.

### Cookie atributlari (SESS-02)

`Set-Cookie` header'ini proxy'da o'qing. RFC 6265 ga ko'ra `Secure` cookie'ni faqat xavfsiz kanalda yuborishga, `HttpOnly` uni skript API'laridan yashirishga majbur qiladi. `SameSite` cross-site so'rovda cookie yuborilishini cheklaydi. `__Host-` prefiksi (RFC 6265 ning yangi tahriri loyihasi, 6265bis) cookie `Secure`, `Path=/` va `Domain` atributisiz bo'lishini talab qiladi. `Domain` keng berilsa, cookie barcha subdomenlarga ketadi: bitta zaif subdomen sessiyalarni ko'radi.

### Fixation (SESS-03)

Login'dan oldin identifikator berilsa, uni yozib oling, kiring va solishtiring. O'zgarmasa, hujumchi oldindan bildirib qo'ygan ID bilan jabrlanuvchi kirganda sessiya uniki bo'ladi. Talab: autentifikatsiyada (va qayta autentifikatsiyada) yangi token, eskisi bekor (ASVS 7.2.4). Parol almashtirish va rol ko'tarilishida ham xuddi shunday o'ylang.

### Logout va timeout (SESS-06, 07)

Tokenni nusxalab qo'ying, chiqing, so'ng o'sha nusxa bilan himoyalangan resursni so'rang. `401` kutiladi. WSTG ta'kidlaydi: klient tomonidagi cookie o'chirilib, server holati qolsa, eski qiymat qayta ishlatiladi. Timeout'da ham vaqt serverda hisoblanishi shart: cookie'dagi "last seen" qiymatiga tayanadigan timeout'ni klient uzaytira oladi. Cheat Sheet misollari: yuqori qiymatli ilovada 2-5 daqiqa, past xavflisida 15-30 daqiqa harakatsizlik; bu misol, majburiy chegara emas. Idle timeout'ni kutish testda qimmat: mijozdan test muhitida qisqartirilgan qiymat yoki konfiguratsiyani so'rang va buni hisobotda ayting.

### Ochilib qolish (SESS-04) va puzzling (SESS-08)

Token URL'da bo'lsa, access log, brauzer tarixi va `Referer` orqali tarqaladi. Javoblarda `Cache-Control` ni tekshiring. Puzzling'da bitta oqim (masalan parol tiklash) sessiyaga yozgan o'zgaruvchi boshqa oqim tomonidan "kirgan foydalanuvchi" deb o'qiladimi, shu sinaladi: tiklash sahifasidan to'g'ri himoyalangan sahifaga o'tib ko'ring.

### JWT bo'lsa

Token payload'ini o'qish mumkin, lekin o'qish hujum emas: undagi ma'lumot maxfiy bo'lmasligi kerak. Server tekshiruvlari RFC 8725 bo'yicha: kutilgan algoritmlar ro'yxati (token `alg` ga ishonmaslik), `iss`, `sub` va `aud` validatsiyasi, turli token turlari uchun alohida qoidalar (explicit typing), muddat. Soxta token yasashga urinish kursga kirmaydi; kod va konfiguratsiya ko'rib chiqish shu savollarga ishonchliroq javob beradi.

### Bir nechta sessiya va hisob o'zgarishlari

Logout bitta sessiyani tugatadi, lekin foydalanuvchida boshqa qurilmalarda ham sessiya bo'lishi mumkin. Tekshiriladigan savollar: parol yoki MFA o'zgargandan keyin qolgan sessiyalarni tugatish imkoni bormi (ASVS 7.4.3)? Akkaunt o'chirilsa yoki bloklansa, faol tokenlar ishlashda davom etadimi (7.4.2)? Foydalanuvchi o'z sessiyalarini ko'rib, tugata oladimi (7.5.2, L2)? Administrator ma'lum foydalanuvchi sessiyasini majburan tugata oladimi (7.4.5)? Email yoki telefon kabi nozik atributni o'zgartirishdan oldin qayta autentifikatsiya so'raladimi (7.5.1)?

Sinov usuli oddiy va zararsiz: ikkita test sessiya oching, birinchisida o'zgarishni bajaring, ikkinchisi bilan himoyalangan resursni so'rang. Kutilgan natija siyosatda yozilgan bo'lishi kerak; yozilmagan bo'lsa, bu savolni mijozga bering.

### Rol o'zgarishi

Server rolni token ichiga yozsa yoki sessiyaga keshlasa, rol pasaytirilgandan keyin eski huquq token muddatigacha saqlanadi. Tester test akkaunt rolini mijoz yordamida o'zgartirib, eski sessiya bilan avvalgi huquqli amalni (faqat o'qish) sinaydi. Ishdan ketgan xodim huquqi nuqtai nazaridan bu jiddiy savol.

### SSO

Ilova tashqi identifikatsiya provayderiga tayansa, ikki sessiya bor: provayderniki va ilovaniki. WSTG ta'kidlaydi: birini tugatish ikkinchisini tugatmaydi. ASVS 7.6.1 ular orasidagi muddat va tugatish xulqi hujjatdagidek bo'lishini so'raydi. Provayderning o'zi scope'da bo'lmasa, faqat ilova tomonini sinaysiz.

### Topilma yozuvi

Logout topilmasi uchun dalil uch qadam: chiqish so'rovi va `204`; o'sha token bilan keyingi so'rov va `200`; nazorat uchun mavjud bo'lmagan token va `401`. Ta'sir: token nusxasi (umumiy kompyuter, log, proxy) bor kishi chiqishdan keyin ham kiradi. Tuzatish serverda bekor qilish; retest o'sha uch qadamni takrorlaydi.

### Sessiya testlarini rejalash

Ikki test akkaunti va ikki alohida brauzer profili tayyorlang. Birinchi profilda oqimni bajarasiz, ikkinchisi nazorat uchun toza turadi. Har o'zgarishdan oldin token amal qilayotganini tasdiqlang: muddati o'tgan token bilan olingan `401` logout ishlayapti degan yolg'on xulosa beradi. Login, parol o'zgarishi va logout vaqtlarini jurnalga yozing, chunki timeout natijasini faqat shu vaqtlar bilan tushuntirib bo'ladi. Vaqtni server log'i bilan solishtirish uchun soat mintaqasini ham qayd qiling. Sinov oxirida ochilgan test sessiyalarini yoping va mijozdan test akkauntlarini o'chirishni yoki parolini almashtirishni so'rang.

## Misol: token, cookie va logout

> **Ta'lim maqsadida.** Sessiya tokenlarini yig'ish va qayta ishlatib ko'rish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat o'z test akkauntingizda, egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Uch marta login qilamiz va cookie hamda namunalarni ko'ramiz. Token'lar modelda o'quv qiymatlari, real tizimda ularni hisobotga to'liq yozmang.

```pt run
const lab = pt.lab();
const web = lab.web;
const samples = [web.login("alfa-disp"), web.login("alfa-disp"), web.login("alfa-disp")];
console.log(samples.join(" "));
const t = web.analyzeTokens(samples);
console.log("farqlar:", t.differences.join(","), "|", t.verdict);
const last = web.proxy().history({ path: "/auth/login" }).at(-1);
console.log(last.response.headers["set-cookie"].replace(/sid=[^;]+/, "sid=[yashirildi]"));
```

```text
s-00004102 s-00004103 s-00004104
farqlar: 1,1 | ketma-ket: tasodifiy emas
sid=[yashirildi]; Path=/; HttpOnly
```

Token oxiri har loginda 1 ga oshadi: identifikator tasodifiy emas. Model keyingi qiymatni hisoblab bermaydi va bunga ehtiyoj ham yo'q: tuzilmaning o'zi yetarli dalil. Cookie'da `HttpOnly` bor, `Secure` va `SameSite` yo'q.

Endi logout. `logout()` eski tokenni qaytaradi, biz uni o'sha akkaunt nomidan qayta ishlatamiz. Nazorat uchun to'qib chiqarilgan token ham yuboramiz.

```pt run
const lab = pt.lab();
const web = lab.web;
const old = web.logout("alfa-disp");
const after = web.request({ url: "/api/v1/me", headers: { Authorization: "Bearer " + old } });
const bogus = web.request({ url: "/api/v1/me", headers: { Authorization: "Bearer mavjud-emas" } });
console.log("logout'dan keyin:", after.status, after.body.email, "| mavjud bo'lmagan token:", bogus.status);
pt.table(web.findings().filter((f: any) => ["WEB-logout", "WEB-cookie"].includes(f.id)).map((f: any) => ({ id: f.id, test: f.category, jiddiylik: f.severity })));
pt.table(lab.eng.events({ source: "web" }).map((e: any) => ({ method: e.data.method, path: e.data.path, status: e.data.status, user: e.data.user ?? "-" })));
```

```text
logout'dan keyin: 200 dispatcher@alfa.example.test | mavjud bo'lmagan token: 401
 id         | test         | jiddiylik
------------+--------------+-----------
 WEB-logout | WSTG-SESS-06 | medium
 WEB-cookie | WSTG-SESS-02 | low
 method | path                | status | user
--------+---------------------+--------+------
 POST   | /api/v1/auth/login  | 200    | -
 POST   | /api/v1/auth/logout | 204    | -
 GET    | /api/v1/me          | 200    | -
 GET    | /api/v1/me          | 401    | -
```

Nazorat so'rovi muhim: mavjud bo'lmagan token `401` oladi, ya'ni server tokenni tekshiradi, lekin chiqilganini eslab qolmaydi. Logda `logout` dan keyin himoyalangan yo'lga `200` ko'rinadi. `user` ustuni bo'sh: model akkauntni faqat `as` bilan yuborilgan so'rovda yozadi, bu blokda esa token qo'lda qo'yildi. Real tizimda log akkaunt va sessiya identifikatorining xavfsiz belgisini (hash yoki alohida ID) yozsa, "chiqilgan sessiya ishlatildi" signalini qurish mumkin.

### Mashq: session cookie auditi

`Set-Cookie` qiymatidan kamchiliklarni chiqaring. Starter satr ichidan bitta so'z qidiradi.

```pt run
function issues(setCookie: string): string[] {
  // TODO: atributlarni ajrating va har qoidani tekshiring
  return setCookie.includes("Secure") ? [] : ["Secure"];
}

console.log(issues("sid=s-1; Path=/; HttpOnly"));
```

```pt test
check("laboratoriyadagi cookie", () => issues("sid=s-1; Path=/; HttpOnly").join() === "Secure,SameSite");
check("to'g'ri __Host- cookie", () => issues("__Host-sid=abc; Path=/; Secure; HttpOnly; SameSite=Lax").length === 0);
check("registrga sezgir emas", () => issues("sid=a; secure; httponly; samesite=strict").length === 0);
check("qiymatdagi so'z atribut emas", () => issues("sid=SecureValue; HttpOnly; SameSite=Lax").join() === "Secure");
check("__Host- da Domain taqiqlanadi", () => issues("__Host-sid=a; Path=/; Secure; HttpOnly; SameSite=Lax; Domain=avtopark.test").join() === "__Host- shart");
check("SameSite=None belgilanadi", () => issues("sid=a; Secure; HttpOnly; SameSite=None").join() === "SameSite=None");
```

## Qachon qo'llamaslik kerak

**Boshqa foydalanuvchi tokeni bilan.** Sinov faqat o'z test akkauntlaringizda. Tasodifan begona token ko'rsangiz (log yoki javobda), uni ishlatmaysiz: bu topilmani xabar berishga yetadi.

**Tokenlarni ko'p yig'ish yoki taxmin qilish.** Minglab login yuklama va akkaunt bloklanishiga olib keladi, taxmin qilish esa begona sessiyaga kirish degani. Tuzilma kichik namunada ko'rinsa, tasdiqlash uchun manba kodni so'rang.

**Onlayn token dekoderlariga real JWT qo'yish.** Token mijoz ma'lumoti va hozir ham amal qilishi mumkin. Mahalliy vositada ko'ring.

**Cookie atributisiz = buzildi, degan xulosa.** Atribut yo'qligi himoya qatlami yo'qligi; ta'sir boshqa shartlarga (kanal, XSS mavjudligi, brauzer defaultlari) bog'liq. Jiddiylikni shunga qarab qo'ying.

## Himoyachi nuqtai nazaridan

Tuzatish ro'yxati: CSPRNG bilan identifikator; `__Host-` prefiksli, `Secure; HttpOnly; SameSite=Lax` cookie; login'da va privilege o'zgarganda yangi ID; logout va akkaunt o'chirishda serverda bekor qilish (ASVS 7.4.1, 7.4.2); idle va absolute timeout; self-contained token uchun qisqa muddat va bekor qilish ro'yxati yoki foydalanuvchi bo'yicha kalit.

Aniqlash: chiqilgan yoki muddati o'tgan tokenga urinish, bitta sessiyaning qisqa vaqtda uzoq manzillardan ishlatilishi, ko'p mavjud bo'lmagan token bilan `401` to'lqini. Manzil o'zgarishi mobil foydalanuvchida odatiy, shuning uchun u yakka o'zi hujum isboti emas. Hisobotga token namunasi emas, tuzilma tavsifi va redaksiya qilingan qiymat kiradi.

Tavsiyani mijoz arxitekturasiga moslang. Self-contained token ishlatadigan tizimdan darhol reference token'ga o'tishni talab qilish katta ish; qisqa muddat, yangilash tokenini serverda bekor qilish va nozik amallarda qayta autentifikatsiya oraliq chora bo'la oladi. Qoladigan riskni ochiq yozing: access token muddati tugaguncha amal qiladi.

## Xulosa

- Sessiya testi server xulqini tekshiradi, UI ko'rinishini emas.
- Namunalardan tasodifiylikni isbotlab bo'lmaydi; tuzilmani topish mumkin.
- Cookie: `Secure`, `HttpOnly`, `SameSite` va imkon bo'lsa `__Host-` prefiksi.
- Login'da ID yangilanadi; logout va timeout serverda bajariladi.
- JWT bo'lsa algoritm, `iss`, `aud`, muddat va bekor qilish tekshiriladi.
