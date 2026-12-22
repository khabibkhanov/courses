---
n: 73
slug: http-semantika
title: "HTTP semantikasi: metod, status, header (RFC 9110)"
summary: "HTTP xabarining ma'nosi transportdan ajratilgan: metod nima va'da qiladi (safe, idempotent), status kod sinflari va eng muhim kodlar, header'lar qanday birlashadi va qanday kelishuv (content negotiation) bajaradi. Real curl -v chiqishlari bilan: HEAD, 405 va Allow, 301 va 307 redirect'da metod taqdiri, Vary va Accept, 503 va Retry-After. Laboratoriyada javob parser'i va avtomatik qayta yuborish qarori (retry) yoziladi."
duration: 50
sources:
  - id: rfc9110
    note: "9.2.1-9.2.3 (safe, idempotent, caching xossalari va avtomatik qayta yuborish qoidasi), 15.4.2 va 15.4.3 (301/302'da POST'ni GET'ga o'zgartirish), 10.2.3 (Retry-After: sana yoki soniyalar), 5.3 (bir nomli header qatorlarini birlashtirish, Set-Cookie istisnosi), status kod sinflari, Accept va Vary"
  - id: rfc9112
    note: "6.3 (xabar uzunligini aniqlash: HEAD, 1xx, 204 va 304 javoblarida body yo'qligi), 9.3 (ulanish default'da saqlanadi)"
  - id: rfc5789
    note: "PATCH metodi: RFC 9110 dan tashqari, alohida standart"
  - id: rfc6585
    note: "429 Too Many Requests"
quiz:
  - q: "To'lov provayderiga `POST /payments` yuborildi, 5 soniyadan keyin timeout bo'ldi: javob kelmadi. Kutubxona so'rovni avtomatik qayta yubordi va mijoz ikki marta to'lov qildi. Nima noto'g'ri bo'ldi?"
    options:
      - "POST idempotent emas: kalit yoki holat tekshiruvisiz avtomatik qayta yuborib bo'lmaydi"
      - "Timeout server so'rovni olmaganini bildiradi: qayta yuborish to'g'ri, xato provayderda"
      - "POST o'rniga GET ishlatish kerak edi: GET tezroq va timeout'ga kamroq uchraydi"
      - "Qayta yuborishdan oldin 301 redirect kutish va yangi manzilga yuborish kerak edi"
    answer: 0
    explain: "Idempotent metodda bir xil so'rovni N marta yuborish serverdagi holatni bir marta yuborishdagi bilan bir xil qoldiradi. POST bunday kafolat bermaydi. Timeout'da so'rov serverga yetgan bo'lishi mumkin, shuning uchun qayta yuborish ikkinchi to'lovni yaratadi. GET to'lov yaratish uchun yaramaydi (safe emas), redirect esa bu holatga aloqasiz."
  - q: "Mijoz `curl -L -d 'a=1' http://api.example.com/old` yuboradi. Server 301 bilan `/new` ga yo'naltiradi. Ikkinchi so'rov qanday ketadi va nega bu xavfli?"
    options:
      - "Xuddi shunday POST va body bilan: redirect metodni hech qanday holatda o'zgartirmaydi"
      - "GET va body'siz: yozish amali jimgina yo'qoladi; saqlash uchun 307 yoki 308 ishlatiladi"
      - "PUT va body bilan: 301 doimiy ko'chish, shuning uchun resurs yangi joyda yaratiladi"
      - "Yuborilmaydi: curl POST'ga kelgan redirect'ni xavfli deb rad etib, xato bilan chiqadi"
    answer: 1
    explain: "Tarixiy sabablarga ko'ra 301 va 302'da klientlar POST'ni GET'ga o'zgartirishi mumkin va curl shunday qiladi (darsdagi chiqishda ikkinchi so'rov GET). 307 va 308 metod va body'ni saqlash uchun yaratilgan. Shuning uchun API'da yo'nalishni o'zgartirganda POST uchun 307/308 ishlating."
  - q: "Server `Cache-Control` va `Vary: Accept` bilan `/report` ni qaytaradi. Bir mijoz `Accept: text/csv`, boshqasi `Accept: application/json` yuboradi. `Vary: Accept` nimani anglatadi?"
    options:
      - "Javob bitta mijozga tegishli, shuning uchun uni oraliq keshda saqlash taqiqlanadi"
      - "Javob Accept'ga qarab tanlangan: kesh uni faqat shu qiymatli so'rovga qayta beradi"
      - "Mijoz keyingi har bir so'rovda Accept header'ini aynan shu qiymatda yuborishi shart"
      - "Server so'rovdagi Accept qiymatini o'zgartirib, javob header'iga qo'shib qaytaradi"
    answer: 1
    explain: "Vary javobni tanlashda ishtirok etgan so'rov header'larini sanaydi. Usiz kesh CSV javobini JSON so'ragan mijozga berib yuborishi mumkin edi. Vary: Accept javobni keshlashni taqiqlamaydi, faqat qaysi so'rovlar uchun yaroqli ekanini belgilaydi (76-darsda batafsil)."
  - q: "Server `503` bilan `Retry-After: 30` qaytardi. Klient kutubxonasi darhol qayta urinishlarni boshladi (har 100 ms). Bu holatda to'g'ri xatti-harakat qaysi?"
    options:
      - "Retry-After faqat 429 ga tegishli: 503 da uni e'tiborsiz qoldirib urinaverish mumkin"
      - "Urinishlarni ko'paytirish: server so'rovlarni qancha ko'p ko'rsa, shuncha tez tiklanadi"
      - "Aytilgan 30 soniyani kutib, idempotent so'rovni qayta yuborish: tez urinishlar serverni yuklaydi"
      - "503 ni muvaffaqiyat deb qabul qilish: server so'rovni navbatga qo'yib, keyin bajaradi"
    answer: 2
    explain: "Retry-After serverning qachon qayta urinish mumkinligi haqidagi ko'rsatmasi va 503 (hamda 3xx) bilan birga ishlatiladi. Kutubxona buni hisobga olishi, aks holda ortiqcha yuklama berishi mumkin. Kechikish soniyalarda yoki sana ko'rinishida kelishi mumkin, ikkalasini ham o'qing."
  - q: "Backend `GET /orders/42` o'rniga `HEAD /orders/42` yubordi. Javobda `Content-Length: 25` bor. Nega klient body'ni kutmasligi kerak?"
    options:
      - "Content-Length: 25 server xatosi: HEAD javobida bu header umuman bo'lmasligi kerak"
      - "Server 25 baytlik body'ni alohida ikkinchi paketda, biroz keyinroq yuboradi"
      - "HEAD javobida body yo'q: bu Content-Length GET'da body necha bayt bo'lishini ko'rsatadi"
      - "Body faqat HTTPS'da tushirib qoldiriladi, oddiy HTTP'da klient uni kutishi kerak"
    answer: 2
    explain: "HEAD, 1xx, 204 va 304 javoblari header'lardan keyingi bo'sh qatorda tugaydi (RFC 9112 6.3), Content-Length esa shu resurs GET'da qancha bo'lishini bildiradi. Body kutsangiz klient ulanishda abadiy osilib qoladi. Bu qoida HTTPS bilan bog'liq emas."
  - q: "API'ga `PUT /orders/42` yuborildi, lekin server faqat GET, HEAD va DELETE'ni qo'llaydi. Qaysi javob to'g'ri va klientga nima yordam beradi?"
    options:
      - "404 Not Found: bu metod uchun resurs yo'q, klient URL manzilini tekshirishi kerak"
      - "403 Forbidden: metod ruxsat etilmagan, klient boshqa token bilan urinib ko'radi"
      - "400 Bad Request: header qo'shmasdan, so'rov noto'g'ri tuzilganini bildirish kerak"
      - "405 va `Allow: GET, HEAD, DELETE`: resurs bor, klient qaysi metodlar mumkinligini biladi"
    answer: 3
    explain: "405 resurs mavjud, lekin bu metod uni qo'llamasligini bildiradi va javobda Allow bo'lishi kerak. 404 resurs yo'qligini, 403 ruxsat yo'qligini (autentifikatsiya bor, huquq yo'q), 400 esa so'rov noto'g'ri tuzilganini anglatadi. Darsdagi curl chiqishida aynan shu javob ko'rsatilgan."
  - q: "Gateway 502 qaytardi, ilova esa o'zining 400 va 500 xatolarini sanaydi. 'Server xatolari' dashboard'ida 5xx ulushi qaysi qatlamdan o'lchanishi kerak?"
    options:
      - "Gateway va ilovada alohida: 502/504 ni ilova umuman ko'rmasligi mumkin"
      - "Faqat ilova loglaridan: gateway qaytargan 502 ilova xatosi hisoblanmaydi"
      - "Faqat brauzer konsolidan: mijoz ko'rgan xatolar server loglaridan ishonchliroq"
      - "Faqat 500 ni ilovada sanash yetarli: qolgan 5xx kodlari aynan shu xatoni takrorlaydi"
    answer: 0
    explain: "502 va 504 oraliq tugun (gateway, proxy) yuqoridagi serverdan yaroqsiz javob olgani yoki kuta olmaganini bildiradi: so'rov ilovaga yetmagan yoki javob yo'qolgan bo'lishi mumkin. Faqat ilova loglariga qarasangiz bu xatolar ko'rinmaydi. Mijoz ko'radigan haqiqiy ko'rsatkich uchun gateway va ilovani alohida o'lchang."
task:
  title: "Qayta yuborish qarori: metod, xato turi va Retry-After"
  lang: ts
  prompt: |
    `retryPlan(method, outcome, now)` funksiyasini yozing. U HTTP klient kutubxonasi uchun so'rovni avtomatik qayta yuborish-yubormaslik qarorini qaytaradi: `{ retry: boolean, delayMs: number }`.

    `outcome` uch xil bo'ladi:

    - `{ kind: "connect-error" }` - ulanish o'rnatilmadi, so'rov serverga yetmagan: istalgan metod uchun `retry: true`, `delayMs: 0`.
    - `{ kind: "reset" }` - so'rov yuborildi, lekin javob olinmadi (ulanish uzildi): faqat idempotent metodlarda (`GET`, `HEAD`, `OPTIONS`, `TRACE`, `PUT`, `DELETE`) `retry: true`, `delayMs: 0`.
    - `{ kind: "status", status, headers }` - javob keldi. `429`, `502`, `503`, `504` kodlarida, metod idempotent bo'lsa, qayta yuboriladi; kutish vaqti `Retry-After` header'idan olinadi (header nomi katta-kichik harfga bog'liq emas): butun son bo'lsa soniyalar (`"30"` -> 30000 ms), aks holda HTTP sana (`now` dan farq, manfiy bo'lsa 0). Header yo'q yoki o'qib bo'lmasa `delayMs: 100`. Boshqa status kodlarida va idempotent bo'lmagan metodlarda `retry: false`, `delayMs: 0`.

    `now` - millisekundlarda joriy vaqt (`Date.now()` o'rniga parametr sifatida beriladi). Sanani `Date.parse` bilan o'qing.
  starter: |
    type Outcome =
      | { kind: "connect-error" }
      | { kind: "reset" }
      | { kind: "status"; status: number; headers: Record<string, string> };

    function retryPlan(method: string, outcome: Outcome, now: number): { retry: boolean; delayMs: number } {
      // TODO: connect-error, reset va status holatlarini ajrating; Retry-After'ni o'qing.
      return { retry: false, delayMs: 0 };
    }

    const now = Date.parse("Tue, 15 Dec 2026 10:00:00 GMT");
    console.log(retryPlan("GET", { kind: "connect-error" }, now));
    console.log(retryPlan("PUT", { kind: "status", status: 503, headers: { "Retry-After": "30" } }, now));
    console.log(retryPlan("POST", { kind: "reset" }, now));
  solution: |
    type Outcome =
      | { kind: "connect-error" }
      | { kind: "reset" }
      | { kind: "status"; status: number; headers: Record<string, string> };

    const IDEMPOTENT = new Set(["GET", "HEAD", "OPTIONS", "TRACE", "PUT", "DELETE"]);

    function retryAfterMs(headers: Record<string, string>, now: number): number {
      const key = Object.keys(headers).find((k) => k.toLowerCase() === "retry-after");
      if (!key) return 100;
      const v = headers[key].trim();
      if (/^\d+$/.test(v)) return Number(v) * 1000;
      const t = Date.parse(v);
      return Number.isNaN(t) ? 100 : Math.max(0, t - now);
    }

    function retryPlan(method: string, outcome: Outcome, now: number): { retry: boolean; delayMs: number } {
      const idem = IDEMPOTENT.has(method.toUpperCase());
      if (outcome.kind === "connect-error") return { retry: true, delayMs: 0 };
      if (outcome.kind === "reset") return { retry: idem, delayMs: 0 };
      if (idem && [429, 502, 503, 504].includes(outcome.status)) {
        return { retry: true, delayMs: retryAfterMs(outcome.headers, now) };
      }
      return { retry: false, delayMs: 0 };
    }

    const now = Date.parse("Tue, 15 Dec 2026 10:00:00 GMT");
    console.log(retryPlan("GET", { kind: "connect-error" }, now));
    console.log(retryPlan("PUT", { kind: "status", status: 503, headers: { "Retry-After": "30" } }, now));
    console.log(retryPlan("POST", { kind: "reset" }, now));
  solutionNotes: |
    - Uch holatni ajrating: ulanish o'rnatilmagan bo'lsa so'rov serverga umuman yetmagan, shuning uchun istalgan metodni qayta yuborish xavfsiz. Ulanish o'rnatilib so'rov yuborilgandan keyin javob kelmasa, server so'rovni bajargan bo'lishi mumkin: faqat idempotent metodlar qayta yuboriladi.
    - Status holatida faqat 429 va 502/503/504 qayta yuboriladi. 4xx xatolarini (400, 404, 422) qayta yuborish ma'nosiz: so'rov o'zi noto'g'ri.
    - `Retry-After` ikki shaklda keladi: butun son (soniyalar) yoki HTTP sana. Avval regex bilan butun sonni tekshiring, keyin `Date.parse`. Sana o'tib ketgan bo'lsa `Math.max(0, ...)` manfiy kutishni oldini oladi.
    - Header nomlarini kichik harfga keltirib qidiring: HTTP/1.1'da nomlar katta-kichik harfga sezgir emas, HTTP/2'da esa hammasi kichik harfda keladi.
  checklist:
    - "connect-error har qanday metodda qayta yuboriladi, reset faqat idempotent metodlarda"
    - "Retry-After soniyalar va HTTP sana ko'rinishida o'qiladi"
    - "Header nomi katta-kichik harfga bog'liq emas"
    - "Faqat 429, 502, 503, 504 qayta yuboriladi; 4xx xatolari va POST yo'q"
---

## Muammo

Jamoa to'lov provayderiga `POST /payments` yuboradi. Provayder ba'zan sekin javob beradi: 5 soniyalik timeout tugaydi, HTTP kutubxona so'rovni "o'zi" qayta yuboradi. Ertasiga buxgalteriya ikki marta yechilgan pul haqida murojaat topadi. Boshqa servisda esa qayta urinish xuddi shu holatda hech muammo tug'dirmaydi: `PUT /orders/42` ni nechta marta yuborsangiz ham buyurtma bir xil holatda qoladi. Farq nimada va kutubxona buni qayerdan biladi?

Yana bir ko'rinish: eski API manzili `/old` yangi `/orders` ga ko'chirildi, eski manzilga `POST` yuboradigan mijozlar jimgina ma'lumot yo'qotyapti: so'rov "muvaffaqiyatli" tugaydi, lekin yozuv yaratilmaydi. Yoki gateway'da `5xx` grafigi o'sdi, ilova esa hech narsa ko'rmayapti.

Bularning hammasi HTTP **semantikasi** haqida: metod nima va'da qiladi, status kod kimning aybi ekanini qanday aytadi, header'lar qanday birlashadi va kim ularni o'qiydi. Bu darsda xabar qanday baytlarga aylanishini emas, xabarning ma'nosini o'rganamiz. Baytlar (parsing, `Content-Length`, chunked) 74-darsda, ulanishlar 75-darsda, kesh 76-darsda.

## Asosiy g'oya

### Semantika va sintaksis alohida

HTTP ikki hujjatga bo'lingan. RFC 9110 xabarning ma'nosini belgilaydi: metodlar, status kodlar, header'lar, kelishuv, shartli so'rovlar. RFC 9112 esa shu ma'noning HTTP/1.1 dagi matn ko'rinishini (start line, `CRLF`, `Content-Length`). HTTP/2 (77-dars) va HTTP/3 (81-dars) xuddi shu semantikani boshqa formatda tashiydi: `GET` ikkalasida ham `GET`, `404` ham `404`. Shuning uchun metod yoki status kodni bilsangiz, transport almashganda ham bilim o'zgarmaydi.

Xabar ikki turda: so'rov (metod, maqsad resurs, header'lar, ixtiyoriy body) va javob (status kod, header'lar, ixtiyoriy body). Har so'rovga bitta final javob mos keladi; oraliq `1xx` javoblari (masalan `100 Continue`) final emas.

### Metod: nima va'da qiladi

Metod resurs ustida nima qilmoqchi ekanimizni aytadi, lekin muhimi uning **kafolatlari**. RFC uch xossani ajratadi.

- **Safe** (xavfsiz): metod serverda holatni o'zgartirishni so'ramaydi. Faqat o'qish. Crawler, prefetch va monitoring buni nazarda tutib `GET` yuboradi.
- **Idempotent**: bir xil so'rovni N marta yuborish serverga bir marta yuborish bilan bir xil ta'sir qiladi. Safe metodlar (`GET`, `HEAD`, `OPTIONS`, `TRACE`) idempotent, lekin `PUT` va `DELETE` ham idempotent, garchi safe bo'lmasa ham.
- **Cacheable**: javobni saqlab, keyingi so'rovga berish mumkin (76-dars). Amalda `GET` va `HEAD`.

| Metod | Safe | Idempotent | Odatda ma'nosi |
|---|---|---|---|
| `GET` | ha | ha | resurs holatini o'qish |
| `HEAD` | ha | ha | `GET` bilan bir xil header'lar, body'siz |
| `OPTIONS` | ha | ha | resurs yoki server imkoniyatlari |
| `PUT` | yo'q | ha | resurs holatini butunlay almashtirish |
| `DELETE` | yo'q | ha | resursni o'chirish |
| `POST` | yo'q | yo'q | resurs o'z qoidasi bo'yicha qayta ishlaydigan ma'lumot (yaratish, amal) |
| `PATCH` | yo'q | yo'q | qisman o'zgartirish (RFC 5789; RFC 9110 da emas) |

Idempotent degani **javob** bir xil degani emas. `DELETE /orders/42` birinchi marta `204` qaytaradi, ikkinchi marta `404`: javob boshqa, lekin server holati bir xil (buyurtma yo'q). Aynan shu xossa qayta yuborishni xavfsiz qiladi: timeout bo'lganda so'rov serverga yetdimi-yo'qmi bilmaymiz, idempotent metodni ikkinchi marta yuborish zarar qilmaydi. `POST` uchun bunday kafolat yo'q, shuning uchun `POST` ni avtomatik qayta yuborishdan oldin, so'rovni ikki marta bajarish zararsiz ekaniga yo'l qo'yadigan mexanizm kerak. Keng tarqalgani - mijoz yaratgan noyob kalitni header'da yuborish (odatda `Idempotency-Key`, bu RFC 9110 ning qismi emas) va server shu kalit bilan kelgan takroriy so'rovga birinchi natijani qaytarishi.

### Status kod: kimning aybi

Status kod uch xonali, birinchi raqam sinfni beradi.

| Sinf | Ma'nosi | Mijoz nima qilishi kerak |
|---|---|---|
| `1xx` | oraliq ma'lumot (`100 Continue`, `101 Switching Protocols`) | final javobni kutish |
| `2xx` | muvaffaqiyat | natijani ishlatish |
| `3xx` | boshqa joyga yo'naltirish yoki o'zgarmagan | `Location` ga o'tish yoki keshdan foydalanish |
| `4xx` | mijoz xatosi: so'rov o'zi noto'g'ri | so'rovni tuzatish; o'zgarishsiz qayta yuborish foyda bermaydi |
| `5xx` | server xatosi: so'rov to'g'ri bo'lishi mumkin | ehtimol keyinroq qayta urinish |

Sinf bo'yicha qaror qabul qiladigan kod noma'lum kodni ham to'g'ri o'qiy oladi: yangi `4xx` kodni ko'rgan klient uni "mijoz xatosi" deb hisoblaydi. Eng ko'p uchraydiganlar:

- `200 OK`, `201 Created` (`Location` yangi resursni ko'rsatadi), `204 No Content` (body yo'q).
- `301`, `308` doimiy ko'chish; `302`, `307` vaqtincha; `303 See Other` ("natijani GET bilan boshqa manzildan oling", odatda `POST` dan keyin); `304 Not Modified` (76-dars).
- `400` (so'rov tuzilishi noto'g'ri), `401` (autentifikatsiya kerak, `WWW-Authenticate` bilan), `403` (kimligingiz ma'lum, huquq yo'q), `404`, `405` (+ `Allow`), `409` (resurs holati bilan ziddiyat), `412` (shart bajarilmadi), `415` (body formati qo'llanmaydi), `422` (sintaksis to'g'ri, ma'no noto'g'ri).
- `429 Too Many Requests` RFC 9110 da emas (RFC 6585), lekin keng ishlatiladi.
- `500`, `502` (gateway yuqoridagi serverdan yaroqsiz javob oldi), `503` (vaqtincha ishlamayapti, ko'pincha `Retry-After` bilan), `504` (gateway javob kuta olmadi).

### Header: nom, qiymat va birlashtirish

Header (field) - `nom: qiymat` juftligi. Nomlar katta-kichik harfga sezgir emas (`Content-Type` va `content-type` bir xil), qiymatlar esa maydonga bog'liq. Bir nom bir necha marta kelsa, qabul qiluvchi ularni vergul bilan birlashtirib bitta ro'yxat deb o'qiy olishi kerak, shuning uchun ro'yxat sifatida belgilangan maydonlarda (`Allow`, `Accept`, `Vary`) bu xavfsiz. Istisno: `Set-Cookie` qiymatlari o'zida vergul (sana) tutadi, shuning uchun ularni birlashtirib bo'lmaydi va alohida qatorlarda saqlanadi.

Header'lar uch vazifani bajaradi: xabarni tavsiflaydi (`Content-Type`, `Content-Length`), kelishuvni boshqaradi (`Accept`, `Vary`) va oraliq tugunlar bilan muloqot qiladi (`Cache-Control`, `Connection`). `Connection` hop-by-hop: u faqat bitta ulanish uchun, va uning ro'yxatidagi header'larni oraliq tugun oldinga uzatmasdan olib tashlaydi (75-darsda batafsil).

## Chuqurroq: redirect, kelishuv va qayta urinish

### Redirect va metod taqdiri

`301` va `302` tarixan noaniq: ko'plab klientlar `POST` so'rovini redirect'dan keyin `GET` ga aylantirgan va RFC buni tan olib, bunday o'zgarishga yo'l qo'ygan. Shuning uchun metodni va body'ni saqlash kerak bo'lganda `307` (vaqtincha) va `308` (doimiy) yaratilgan: ular metodni o'zgartirmaslikni talab qiladi. `303` aksincha ochiq aytadi: natijani `GET` bilan oling. API'ni ko'chirayotganda qoida oddiy: `POST/PUT/DELETE` uchun `307/308`, brauzer sahifalari uchun `301/302/303`. Pastdagi real chiqishda `curl` ikkala holatni ko'rsatadi.

### Kelishuv: Accept va Vary

Bitta URL bir necha ko'rinishda bo'lishi mumkin (JSON yoki CSV, turli til). Mijoz `Accept` (yoki `Accept-Language`) bilan xohishini bildiradi, server tanlaydi va tanlovda ishtirok etgan so'rov header'larini `Vary` da sanaydi. `Vary` kesh uchun muhim: u "bu javob faqat shu header'lari bir xil so'rovga yaroqli" deydi (76-dars). `Vary` ni unutsangiz, oraliq kesh CSV'ni JSON so'ragan mijozga berishi mumkin.

### Qayta urinish va Retry-After

Qayta urinish qarori uchta narsaga bog'liq: metod idempotentmi, so'rov serverga yetganmi, javob nima dedi. Ulanish o'rnatilmagan bo'lsa so'rov yetmagan, qayta yuborish har doim xavfsiz. Ulanish uzilib javob kelmasa, ikki holat mumkin va ularni ajratib bo'lmaydi: so'rov yetmagan yoki yetgan va bajarilgan, lekin javob yo'qolgan. Shu sababli faqat idempotent metodlar avtomatik qayta yuboriladi. `503` yoki `429` bilan kelgan `Retry-After` serverning "qachon qayta urinish mumkin" ko'rsatmasi: u soniyalar soni yoki HTTP sana ko'rinishida bo'ladi. Uni e'tiborsiz qoldirish to'lib turgan serverni yanada ko'p so'rov bilan bosadi.

## Misol: haqiqiy so'rovlar va parser

Quyidagi chiqishlar shu mashinadagi lokal Node.js serveridan (`127.0.0.1`) `curl -sv` bilan olingan; `Date`, `User-Agent` va `Host` qatorlari qisqartirish uchun olib tashlangan. Server `/orders/42` da faqat `GET`, `HEAD`, `DELETE` ni qo'llaydi.

```bash
curl -sv -I http://127.0.0.1:8073/orders/42
curl -sv -X PUT http://127.0.0.1:8073/orders/42
```

```text
> HEAD /orders/42 HTTP/1.1
< HTTP/1.1 200 OK
< Content-Type: application/json
< Content-Length: 25
< Connection: keep-alive
< Keep-Alive: timeout=5
<
> PUT /orders/42 HTTP/1.1
< HTTP/1.1 405 Method Not Allowed
< Allow: GET, HEAD, DELETE
< Content-Length: 0
< Connection: keep-alive
< Keep-Alive: timeout=5
<
```

`HEAD` javobida `Content-Length: 25` bor, lekin body kelmadi: bu o'lcham `GET` da qancha bo'lishini bildiradi (RFC 9112 6.3: `HEAD` javobi bo'sh qatorda tugaydi). `PUT` ga server `405` va `Allow` bilan javob berdi: resurs bor, lekin metod yo'q, qaysi metodlar mumkinligi esa o'sha javobning o'zida.

Endi redirect. `/old` doimiy ravishda `/orders/42` ga (`301`), `/temp` esa `POST /orders` ga (`307`) yo'naltiradi. Ikkala holatda ham `POST` body'si bilan:

```bash
curl -sv -L -d 'a=1' http://127.0.0.1:8073/old
curl -sv -L -d 'a=1' http://127.0.0.1:8073/temp
```

```text
> POST /old HTTP/1.1
> Content-Length: 3
< HTTP/1.1 301 Moved Permanently
< Location: /orders/42
> GET /orders/42 HTTP/1.1
< HTTP/1.1 200 OK
---
> POST /temp HTTP/1.1
> Content-Length: 3
< HTTP/1.1 307 Temporary Redirect
< Location: /orders
> POST /orders HTTP/1.1
> Content-Length: 3
< HTTP/1.1 201 Created
< Location: /orders/43
```

(`---` ikki buyruq chiqishini ajratish uchun qo'yilgan, curl uni chiqarmaydi.) `301` dan keyin `curl` `POST` ni `GET` ga almashtirdi va body tashlandi, javob esa `200`: yozuv yaratilmadi, lekin klient muvaffaqiyat ko'rdi. `307` da metod va `Content-Length: 3` saqlandi. Diqqat: `-X POST` ni `-L` bilan birga bersangiz, `curl` metodni majburan saqlaydi va 301 dan keyin ham `POST` yuboradi: bu holat `-d` dan keyingi odatiy xatti-harakatdan farq qiladi, shuning uchun redirect'ni sinashda `-X` ishlatmang.

Kelishuv va `Retry-After` ham xuddi shunday ko'rinadi:

```bash
curl -sv -H 'Accept: text/csv' http://127.0.0.1:8073/report
curl -sv http://127.0.0.1:8073/busy
```

```text
> GET /report HTTP/1.1
> Accept: text/csv
< HTTP/1.1 200 OK
< Content-Type: text/csv
< Vary: Accept
< Content-Length: 18
---
> GET /busy HTTP/1.1
< HTTP/1.1 503 Service Unavailable
< Retry-After: 30
< Content-Length: 0
```

Server `Accept: text/csv` ga qarab CSV qaytardi va `Vary: Accept` bilan shu tanlovni e'lon qildi. `503` esa `Retry-After: 30` bilan: 30 soniyadan oldin urinish ma'nosiz.

Endi metodlarning xossalarini jadval ko'rinishida chiqaramiz. Bu qaror jadvali: qayta yuborish ruxsati idempotent ustunidan keladi.

```net run
type M = { metod: string; safe: boolean; idempotent: boolean; keshlanadi: boolean };
const methods: M[] = [
  { metod: "GET", safe: true, idempotent: true, keshlanadi: true },
  { metod: "HEAD", safe: true, idempotent: true, keshlanadi: true },
  { metod: "OPTIONS", safe: true, idempotent: true, keshlanadi: false },
  { metod: "PUT", safe: false, idempotent: true, keshlanadi: false },
  { metod: "DELETE", safe: false, idempotent: true, keshlanadi: false },
  { metod: "POST", safe: false, idempotent: false, keshlanadi: false },
  { metod: "PATCH", safe: false, idempotent: false, keshlanadi: false },
];
net.table(methods.map((m) => ({ ...m, avto_qayta_yuborish: m.idempotent ? "ha" : "yo'q" })));
```

```text
 metod   | safe  | idempotent | keshlanadi | avto_qayta_yuborish
---------+-------+------------+------------+---------------------
 GET     | true  | true       | true       | ha
 HEAD    | true  | true       | true       | ha
 OPTIONS | true  | true       | false      | ha
 PUT     | false | true       | false      | ha
 DELETE  | false | true       | false      | ha
 POST    | false | false      | false      | yo'q
 PATCH   | false | false      | false      | yo'q
```

`keshlanadi` ustuni amaliy holatni ko'rsatadi: RFC `POST` javobini ham aniq yangilik ma'lumoti bilan keshlashga yo'l qo'yadi, lekin deyarli hech kim buni qilmaydi. Avtomatik qayta yuborish ruxsati faqat idempotent metodlarga beriladi.

Keyin javob xabarini parser qilamiz. Quyidagi baytlar `405` javobidan olingan, lekin `Allow` ikki marta (har xil harf bilan) va ikkita `Set-Cookie` qo'shilgan:

```net run
const raw = [
  "HTTP/1.1 405 Method Not Allowed",
  "Allow: GET, HEAD",
  "allow: DELETE",
  "Set-Cookie: sid=a1; Path=/",
  "Set-Cookie: lang=uz; Path=/",
  "Content-Length: 0",
  "", "",
].join("\r\n");

function parseResponse(text: string) {
  const [head] = text.split("\r\n\r\n");
  const [start, ...lines] = head.split("\r\n");
  const [version, status, ...reason] = start.split(" ");
  const headers = new Map<string, string[]>();
  for (const l of lines) {
    const i = l.indexOf(":");
    const name = l.slice(0, i).toLowerCase();
    (headers.get(name) ?? headers.set(name, []).get(name)!).push(l.slice(i + 1).trim());
  }
  return { version, status: Number(status), reason: reason.join(" "), headers };
}

const r = parseResponse(raw);
console.log(r.status, r.reason, "| sinf:", Math.floor(r.status / 100) + "xx");
for (const [name, values] of r.headers) {
  const shown = name === "set-cookie" ? values : [values.join(", ")];
  for (const v of shown) console.log(name.padEnd(15), v);
}
```

```text
405 Method Not Allowed | sinf: 4xx
allow           GET, HEAD, DELETE
set-cookie      sid=a1; Path=/
set-cookie      lang=uz; Path=/
content-length  0
```

Ikki `Allow` nomi harf registridan qat'i nazar bitta ro'yxatga birlashdi (`GET, HEAD, DELETE`), `Set-Cookie` esa ikki alohida qatorda qoldi. Status kodning sinfi (`4xx`) birinchi raqamdan olindi: aynan shunday qilinadigan klient noma'lum kodni ham to'g'ri o'qiydi.

### Mashq: qayta yuborish qarori

`retryPlan` funksiyasini yozing: metod, xato turi va `Retry-After` bo'yicha so'rovni avtomatik qayta yuborish-yubormaslikni hal qilsin. Starter har doim "yuborma" deydi.

```net run
type Outcome =
  | { kind: "connect-error" }
  | { kind: "reset" }
  | { kind: "status"; status: number; headers: Record<string, string> };

function retryPlan(method: string, outcome: Outcome, now: number): { retry: boolean; delayMs: number } {
  // TODO: connect-error, reset va status holatlarini ajrating; Retry-After'ni o'qing.
  return { retry: false, delayMs: 0 };
}

const now = Date.parse("Tue, 15 Dec 2026 10:00:00 GMT");
console.log(retryPlan("GET", { kind: "connect-error" }, now));
console.log(retryPlan("PUT", { kind: "status", status: 503, headers: { "Retry-After": "30" } }, now));
console.log(retryPlan("POST", { kind: "reset" }, now));
```

```net test
const t0 = Date.parse("Tue, 15 Dec 2026 10:00:00 GMT");
const st = (status: number, headers: Record<string, string> = {}): Outcome => ({ kind: "status", status, headers });
const eq = (a: { retry: boolean; delayMs: number }, retry: boolean, delayMs: number) => a.retry === retry && a.delayMs === delayMs;
check("ulanish o'rnatilmasa POST ham qayta yuboriladi", () => eq(retryPlan("POST", { kind: "connect-error" }, t0), true, 0));
check("javobsiz uzilishda POST qayta yuborilmaydi, PUT yuboriladi", () => eq(retryPlan("POST", { kind: "reset" }, t0), false, 0) && eq(retryPlan("PUT", { kind: "reset" }, t0), true, 0));
check("503 va Retry-After soniyalarda", () => eq(retryPlan("GET", st(503, { "Retry-After": "30" }), t0), true, 30000));
check("Retry-After sana ko'rinishida va header nomi kichik harfda", () => eq(retryPlan("DELETE", st(429, { "retry-after": "Tue, 15 Dec 2026 10:00:45 GMT" }), t0), true, 45000));
check("o'tib ketgan sana 0 kechikish beradi, header yo'q bo'lsa 100 ms", () => eq(retryPlan("GET", st(504, { "Retry-After": "Tue, 15 Dec 2026 09:59:00 GMT" }), t0), true, 0) && eq(retryPlan("GET", st(502), t0), true, 100));
check("404 va POST+503 qayta yuborilmaydi", () => eq(retryPlan("GET", st(404), t0), false, 0) && eq(retryPlan("POST", st(503, { "Retry-After": "5" }), t0), false, 0));
```

Starter'da faqat `retry: false` qaytadi, shuning uchun ulanish xatosi va `Retry-After` testlari yiqiladi. Avval idempotent metodlar to'plamini tuzing, keyin `connect-error`, `reset` va `status` ni alohida ko'rib chiqing.

## Qachon qo'llamaslik kerak

- **Hamma narsa `POST`.** RPC uslubida barcha amallarni `POST` bilan yuborsangiz, kesh, avtomatik qayta yuborish va monitoring'dagi har bir imkoniyatni yo'qotasiz: oraliq tugun `POST` ning o'qish yoki yozish ekanini bilmaydi. O'qish uchun `GET`, to'liq almashtirish uchun `PUT` ishlating.
- **Yon ta'sirli `GET`.** `GET /orders/42/cancel` safe metoddan foydalanib holatni o'zgartiradi: prefetch qiluvchi brauzer yoki link tekshiruvchi crawler buyurtmani bekor qilib yuboradi.
- **`200` va xato tanasi.** `200 OK` ichida `{"error": ...}` qaytarish kesh, load balancer health check va monitoring'ni chalg'itadi: ular faqat status kodga qaraydi. Xatoni mos status kodi bilan qaytaring.
- **`PUT` va `PATCH` ni adashtirish.** `PUT` resursning to'liq holatini yuboradi, qismini emas. Ba'zi maydonlarni yubormasdan `PUT` qilsangiz, ular o'chib ketishi mumkin. Qisman o'zgartirish uchun `PATCH`, lekin u idempotent bo'lishi shart emas.
- **"Idempotent bo'lsa har doim qayta yubor".** Qayta yuborishning o'zi ham zarar qiladi: `Retry-After` ni hisobga olmaslik, cheksiz urinish va jitter'siz bir vaqtda qayta urinishlar (retry storm) yuqoridagi serverni yiqitadi. Urinishlar sonini cheklang, har urinish orasida oshib boruvchi tasodifiy kechikish bering.
- **`Idempotency-Key` ni ishonchli deb o'ylash.** Bu RFC 9110 ning qismi emas va server uni qo'llasagina ishlaydi. Qo'llamasa, kalit shunchaki ortiqcha header.

## Production'da

- Access log'da har so'rov uchun metod, status kod va so'rov vaqtini saqlang va **status sinfi** bo'yicha ulushni kuzating: `4xx` o'sishi odatda mijoz yoki API kontrakti muammosi, `5xx` o'sishi server yoki gateway muammosi. `502` va `504` ni `500` dan alohida sanang: ular oraliq tugun muammosini bildiradi va ilova loglarida ko'rinmasligi mumkin.
- Gateway va ilovada statuslarni alohida o'lchang. Mijoz ko'radigan javobni gateway qaytaradi: ilova hech qachon ko'rmagan `502` mijozga yetib borishi mumkin.
- Mijoz kutubxonasida qayta urinish siyosatini aniq yozing: qaysi metodlar, qaysi statuslar, nechta urinish, `Retry-After` hisobga olinadimi. Node.js'da `undici` va ko'p HTTP klient kutubxonalari buni sozlash imkonini beradi; standart qiymatlari sizning to'lov so'rovingiz uchun mos bo'lmasligi mumkin.
- Yaratish (`POST`) so'rovlarida takrorlanishdan himoyalaning: mijoz noyob kalit yuborsin, server kalit va natijani saqlasin. Server tomonida takroriy kalitga birinchi javobni qaytaring.
- Real javobni ko'rish uchun `curl -sv`, vaqtni bo'lish uchun `curl -s -o /dev/null -w '%{http_code} %{time_starttransfer} %{time_total}\n' URL`. Redirect zanjirini `curl -sIL URL` bilan kuzating.

## Xulosa

- HTTP semantikasi (RFC 9110) transportdan mustaqil: metod, status va header'lar HTTP/1.1, HTTP/2 va HTTP/3 da bir xil ma'noga ega.
- Metod kafolat beradi: safe (o'zgartirmaydi), idempotent (takrorlash zarar qilmaydi), cacheable. Avtomatik qayta yuborish faqat idempotent metodlar uchun, `POST` uchun esa takroriy so'rovga qarshi kalit kerak.
- Status kodning birinchi raqami sinfni beradi: `4xx` - so'rovni tuzating, `5xx` - ehtimol keyinroq qayta urinish; `502` va `504` oraliq tugundan keladi.
- `301` va `302` da klient `POST` ni `GET` ga aylantirishi mumkin, `307` va `308` metod va body'ni saqlaydi; API ko'chirishda shularni tanlang.
- Header nomlari harfga sezgir emas, takrorlangan qiymatlar vergul bilan birlashadi (`Set-Cookie` dan tashqari); `Vary` javobni qaysi so'rov header'lariga bog'liq ekanini e'lon qiladi, `Retry-After` esa qayta urinish vaqtini.
