---
n: 39
slug: ilova-xaritasi
title: "Ilova xaritasi: endpoint, parametr, rol va holatlar"
summary: "Sinovdan oldin ilovani to'rt o'qda xaritalash: kirish nuqtalari (endpoint, metod, parametr, header), rollar, holatlar va manbalar (OpenAPI, JS bundle, robots.txt, proxy trafigi). Hujjatsiz va eski endpoint'larni topish, crawler chegaralari va scope. Laboratoriyada crawl, endpoint inventari, access log izi va shadow endpoint mashqi."
duration: 50
sources:
  - id: wstg-info-06
    note: "WSTG-INFO-06: kirish nuqtalarini so'rov va javob tahlili bilan aniqlash, proxy bilan yozib borish"
  - id: wstg-info-07
    note: "WSTG-INFO-07: ilova tuzilmasi va asosiy workflow'larni xaritalash, qamrovni hujjatlash, spidering"
  - id: openapi-31
    note: "OpenAPI 3.1.0: paths obyekti, operatsiya darajasidagi security top-level security'ni almashtirishi"
quiz:
  - q: "Crawler sayt bo'ylab 8 sahifa topdi. API'da esa 20 ga yaqin operatsiya bor. Eng asosiy sabab nima?"
    options:
      - "Crawler faqat JavaScript chaqiradigan yoki havolasiz endpoint'ni ko'rmaydi"
      - "API endpoint'lari HTTPS bilan shifrlangani uchun crawler ularni ko'ra olmaydi"
      - "Crawler faqat `200` javobli sahifalarni sanaydi, qolgan javoblarni tashlaydi"
      - "robots.txt barcha API yo'llarini texnik jihatdan yopib, kirishni bloklaydi"
    answer: 0
    explain: "Bitta manba yetmaydi: hujjat, JS bundle, proxy trafigi va crawl birlashtiriladi. HTTPS endpoint'ni yashirmaydi, robots.txt esa hech narsani texnik jihatdan yopmaydi."
  - q: "`robots.txt` da `Disallow: /eski-panel/` yozuvi bor. Tester uchun bu nima?"
    options:
      - "Taqiq: tester RoE'dan qat'i nazar bu yo'lga so'rov yuborishi mumkin emas"
      - "Sahifa himoyalanganining isboti: server bu yo'lga kirishni o'zi rad etadi"
      - "Qidiruv tizimlarigagina tegishli yozuv, uni ilova xaritasiga kiritmaslik kerak"
      - "Maslahat: scope ichida bo'lsa, tekshirib ko'rishga arziydigan qiziq yo'l"
    answer: 3
    explain: "robots.txt crawler'larga iltimos, kirish nazorati emas (WSTG-INFO-03). Unda nozik yo'llar ko'pincha oshkor bo'ladi. Ruxsatni robots.txt emas, RoE belgilaydi."
  - q: "OpenAPI'da yo'q, lekin JS faylida `/api/v0/vehicles` ko'rinadi. Eng to'g'ri keyingi qadam?"
    options:
      - "Hujjatda yo'qligi sababli uni mavjud emas deb hisoblab, inventarga kiritmaslik"
      - "Inventarga \"hujjatsiz\" deb yozib, scope'ni tekshirib, sinovga qo'shish"
      - "Endpoint'ni tekshirmasdan, darhol kritik topilma sifatida hisobotga yozish"
      - "Mijoz JS faylidan bu satrni o'chirishini kutib, keyin xaritani yakunlash"
    answer: 1
    explain: "JS'dagi satr faqat ishora: endpoint ishlashi, himoyalangan bo'lishi yoki allaqachon o'chirilgan bo'lishi mumkin. Topilma faqat tekshiruvdan keyin yoziladi. Hujjatsizlik o'zi inventar muammosi (API9:2023)."
  - q: "Rol x endpoint matritsasi nima uchun kerak?"
    options:
      - "Har bir endpoint'ning javob vaqtini rollar bo'yicha o'lchash uchun"
      - "Admin endpoint'larini sanab, qolgan rollarni sinovdan chiqarish uchun"
      - "Har rol uchun kutilgan javobni yozib, haqiqiy javob bilan solishtirish"
      - "OpenAPI hujjatini almashtirib, endpoint'larni jadvalda yuritish uchun"
    answer: 2
    explain: "Kutilgan siyosat bo'lmasa, `200` javobi topilmami yoki to'g'ri xulqmi, aytib bo'lmaydi. Matritsa 42-darsdagi avtorizatsiya testining kirishi."
  - q: "Reys holati `planned -> started -> completed`. Xaritada o'tishlarni yozish nimani beradi?"
    options:
      - "O'tish endpoint'lari va taqiqlangan o'tishlar, ya'ni business logic testlari"
      - "Har bir holatga mos UI tugmalari ro'yxatini va ularning sahifadagi joylashuvini"
      - "Holatlar saqlanadigan jadval sxemasini va undagi ustunlarning turlarini"
      - "Har bir holatda foydalanuvchidan talab qilinadigan parol siyosatini"
    answer: 0
    explain: "Holat mashinasi yozilsa, qaysi o'tish rad etilishi kerakligi ko'rinadi. Bular 46-darsda sinaladi."
task:
  title: "Hujjatdan tashqaridagi yo'llar"
  prompt: |
    `shadow(documented, seen)` funksiyasini yozing. `documented` hujjatdagi yo'llar (masalan `"/api/v1/trips/{id}"`), `seen` access log'da ko'ringan yo'llar (masalan `"/api/v1/trips/trip-501"`). Funksiya hujjatga mos kelmaydigan noyob yo'llarni alifbo tartibida qaytaradi.

    - `{id}` bitta segmentga (`/` siz) mos keladi.
    - Takrorlangan yo'l natijada bir marta chiqadi.

    Starter satrlarni aynan solishtiradi.
  lang: ts
  starter: |
    function shadow(documented: string[], seen: string[]): string[] {
      // TODO: {id} shablonini hisobga oling va takrorlarni olib tashlang
      return seen.filter((p) => !documented.includes(p)).sort();
    }

    console.log(shadow(["/api/v1/trips/{id}"], ["/api/v1/trips/trip-501", "/api/v0/vehicles"]));
  solution: |
    function shadow(documented: string[], seen: string[]): string[] {
      const patterns = documented.map((p) => new RegExp("^" + p.replace(/\{[^}]+\}/g, "[^/]+") + "$"));
      const out = seen.filter((p) => !patterns.some((r) => r.test(p)));
      return [...new Set(out)].sort();
    }

    console.log(shadow(["/api/v1/trips/{id}"], ["/api/v1/trips/trip-501", "/api/v0/vehicles"]));
  solutionNotes: |
    - Shablon regex'ga aylantiriladi; `^` va `$` bo'lmasa, `/api/v1/trips/{id}` uzunroq `/api/v1/trips/trip-501/complete` yo'liga ham mos kelib qolardi.
    - `[^/]+` bitta segment degani.
    - `Set` takrorlarni olib tashlaydi.
    - Real tizimda query satri, oxirgi `/`, katta-kichik harf va percent-encoding ham normallashtiriladi.
  checklist:
    - "`{id}` li shablon aniq ID'ga mos keladi"
    - "uzunroq yo'l shablonga mos kelib qolmaydi"
    - "takrorlar bitta bo'ladi va natija tartiblangan"
    - "hujjatdagi yo'llar natijaga kirmaydi"
---

## Muammo

Mijoz sizga OpenAPI faylini beradi: "Mana API'miz". Siz undagi endpoint'larni sinaysiz va hisobot yozasiz. Ikki oydan keyin insident: uch yil oldingi mobil ilova uchun qoldirilgan eski yo'l hali ham ishlab turgan va autentifikatsiyasiz ma'lumot bergan. U hujjatda yo'q edi, shuning uchun rejada ham yo'q edi. Topilmalar ro'yxati aniq bo'lgan, lekin ro'yxat tuzilgan xarita to'liq bo'lmagan.

Teskari holat ham bor: tester crawler chiqargan o'nta sahifani "ilova" deb qabul qiladi, holbuki asosiy funksiyalar JavaScript chaqiradigan API'da. Sinov sifati xarita sifatidan oshmaydi. WSTG shuning uchun kirish nuqtalarini aniqlash (`WSTG-INFO-06`) va bajarilish yo'llarini xaritalash (`WSTG-INFO-07`) ni faol testlardan oldin qo'yadi.

## Asosiy g'oya

### To'rt o'q

Xaritani to'rt savolga javob sifatida tuzing:

1. **Kirish nuqtalari.** Qaysi host, yo'l va metod bor? Har birida qaysi parametrlar: yo'l segmenti, query, body maydoni, header, cookie?
2. **Rollar.** Kim kira oladi va nima qila olishi kerak?
3. **Holatlar.** Obyektlar qaysi holatlardan o'tadi va qaysi so'rov o'tkazadi?
4. **Ishonch chegaralari.** Qaysi ma'lumot klientdan keladi, qaysi biri serverda hisoblanadi, qayerda boshqa tizimga chiqiladi?

To'rtinchi savol AppSec kursining 4 va 5-darslaridagi threat modeling'ning tashqi ko'rinishi: hujjat yo'q bo'lsa, uni trafikdan tiklaysiz.

### Bitta manba yetmaydi

| Manba | Nima beradi | Nimani o'tkazib yuboradi |
|---|---|---|
| OpenAPI hujjati | rejalashtirilgan operatsiyalar va parametrlar | yashirin, eski, debug yo'llar |
| JS bundle | UI chaqiradigan yo'llar | faqat server yoki boshqa klient ishlatadiganlar |
| `robots.txt`, `sitemap.xml` | e'lon qilingan va "yashirilgan" sahifalar | API |
| Crawler | havolalar va formalar | havolasiz va faqat skript orqali chiqadigan narsa |
| Proxy trafigi | haqiqatan ishlatilgan so'rovlar, parametrlar | sinovda bosib o'tilmagan funksiyalar |
| Manba kod, gateway log (mijoz bersa) | eng to'liq ro'yxat | hujjat va deploy farqi |

Har yozuv yonida uning manbasi turadi. "Faqat JS'da" degan yozuv o'zi signal: nega hujjatda yo'q?

OpenAPI o'qiyotganda bitta nozik joyni biling: hujjat darajasidagi `security` talabi operatsiya darajasida almashtirilishi mumkin, bo'sh ro'yxat esa talabni olib tashlaydi. Shuning uchun `security: []` yozilgan operatsiyalar ro'yxati alohida ko'riladi: ular haqiqatan ochiq bo'lishi kerakmi? Hujjat da'vo, haqiqiy xulq esa sinovda tekshiriladi.

### Crawler chegaralari

Crawler avtomatik so'rov yuboradi, shuning uchun u faol amal. Uchta xavf bor: scope'dan chiqish (tashqi havolalar), holatni o'zgartirish (havola yoki forma "o'chirish" amalini bajarsa) va yuklama. Chora: faqat scope'dagi origin, avval `GET`, formalar yuborilmaydi, sahifalar soni va tezlik cheklangan, chiqish (logout) havolasi chetlanadi, aks holda crawler o'z sessiyasini yopadi.

## Chuqurroq: parametrlar, rollar va holatlar

### Parametr inventari

WSTG-INFO-06 so'rovlarda `GET` va `POST` parametrlarini, yashirin forma maydonlarini va odatiy bo'lmagan header'larni, javoblarda esa cookie o'rnatilishi, redirect va status kodlarini yozib borishni maslahat beradi. Har parametr uchun yozing: qayerda, turi, kim o'rnatadi (foydalanuvchi, klient kodi, server), nimaga ta'sir qiladi. Sinov toifasi shundan kelib chiqadi:

| Parametr turi | Misol | Qaysi test |
|---|---|---|
| Obyekt ID'si | `/invoices/{id}` | ATHZ (42-dars) |
| Erkin matn | `q` | INPV (43-dars) |
| Miqdor, narx | `distanceKm` | BUSL (46-dars) |
| Huquqni belgilaydigan maydon | `role` | ATHZ, mass assignment (42-dars) |
| URL yoki fayl nomi | `next`, `file` | CLNT, SSRF, path traversal |

### Rollar matritsasi

Sinovdan oldin kutilgan siyosatni mijozdan oling va jadval qiling. Avtopark ilovasida: `anon` faqat login; `dispatcher` o'z tenantining mashina, reys va hisob-fakturalari, reys yaratish va o'z profili (rol maydonisiz); `client-admin` bunga qo'shimcha tenant foydalanuvchilari; `admin` hammasi. Mijoz "bilmaymiz" desa, bu ham topilma: siyosati yozilmagan ilovani tekshirish mumkin emas. WSTG-IDNT-01 rol ta'riflarini tekshirishni alohida test qiladi.

### Holat xaritasi

```mermaid
stateDiagram-v2
  [*] --> planned: "POST /trips"
  planned --> started: "POST /trips/:id/start"
  started --> completed: "POST /trips/:id/complete"
  completed --> [*]
```

Diagrammada yo'q har o'q rad etilishi kerak bo'lgan sinov holati: `planned` dan to'g'ri `completed` ga, yakunlanganni qayta boshlash, boshqa tenant reysini o'zgartirish. Shu ro'yxat 46-darsning rejasi.

### Xaritani yangilash

Xarita bir martalik emas. Yangi rol bilan kirganda yangi menyu va endpoint'lar chiqadi; shuning uchun har rol bilan alohida yuriladi. Javobdagi ID'lar, `Location` header'i va xato xabarlari ham yangi yo'llarni ko'rsatadi. Sinov oxirida xarita bilan birga "ko'rilmagan" qismlar ro'yxati hisobotga kiradi (37-darsdagi "sinalmadi" holati).

### Rol bilan yurish tartibi

Gray-box'da xaritani quyidagi tartibda to'ldiring. Avval sessiyasiz yuring: ochiq sahifa va endpoint'lar. Keyin eng kam huquqli rol bilan barcha menyu va formalarni bosib chiqing. So'ng yuqoriroq rol bilan takrorlang va farqni yozing: yuqori rolda paydo bo'lgan har yo'l past rol uchun rad etilishi kerak bo'lgan nomzod. Ikkinchi tenant akkaunti bilan yurganda esa obyekt ID'larining shaklini va qaysi javoblarda boshqa obyektga ishora borligini yig'ing.

Inventar qatori qisqa va bir xil bo'lsin:

| Maydon | Namuna |
|---|---|
| Operatsiya | `POST /api/v1/trips` |
| Manba | openapi, js, trafik |
| Autentifikatsiya | Bearer yoki cookie |
| Parametrlar | `vehicle` (ID), `distanceKm` (son) |
| Kutilgan rol | dispetcher va yuqori |
| Holatga ta'siri | yangi `planned` reys |
| Reja | ATHZ, BUSL, SESS-05 |

### Javoblar ichidagi izlar

Yangi yo'llar faqat havoladan chiqmaydi. `Location` header'i yaratilgan resurs manzilini beradi, xato xabarlari maydon nomlarini aytadi, `405` javobidagi `Allow` header'i ruxsat etilgan metodlarni sanaydi, `OPTIONS` ham shunga yaqin ma'lumot berishi mumkin. Stack trace ichki fayl va modul nomlarini ko'rsatsa, bu ham xaritaga, ham topilmaga tegishli (43-dars). Bularni yig'ish so'rovlar sonini oshirmaydi: siz allaqachon olgan javoblarni diqqat bilan o'qiysiz.

### Ko'zdan qochadigan kirishlar

HTTP sahifalaridan tashqarida ham kirish nuqtalari bor: WebSocket kanallari, webhook qabul qiluvchilar, fayl import, fon vazifalari o'qiydigan navbat, mobil ilova uchun alohida host. Ular crawler'ga ko'rinmaydi. Mijozdan arxitektura sxemasi va integratsiyalar ro'yxatini so'rang (AppSec 77 va 79-darslar mexanikasi). GraphQL bitta yo'l ortida o'nlab operatsiyani yashiradi: inventarda u bitta qator emas, sxema bo'yicha ro'yxat (45-dars).

### Ustuvorlik

Tayyor xarita rejaning tartibini beradi. Birinchi navbatda pul, shaxsga doir ma'lumot va huquqni o'zgartiradigan operatsiyalar, keyin hujjatsiz va eski yo'llar, keyin qolganlari. Vaqt tugaganda qaysi qatorlar sinalmagani xaritaning o'zida ko'rinadi.

### Xaritani mijoz bilan tasdiqlash

Faol testlardan oldin inventarni mijozga ko'rsating. Uch savol bering: ro'yxatda yo'q qaysi funksiya bor; hujjatsiz yo'llar kimga tegishli va hali kerakmi; qaysi amallarni sinov muhitida ham bajarmaslik kerak (masalan SMS yuborish yoki tashqi to'lov chaqiruvi). Javoblar rejani o'zgartiradi va ko'pincha birinchi foydali natijani beradi: mijoz eski yo'l haqida bilmasligi mumkin, bu esa zaiflik topilmasidan oldin ham inventar jarayonidagi bo'shliqdir.

Javoblarni yozma saqlang. Hujjatsiz yo'l boshqa jamoa yoki provayderniki bo'lib chiqsa, u scope'ga avtomatik kirmaydi: egasini aniqlab, RoE'ga qo'shimcha kelishuv so'raladi (3-dars). Kelishuv kelguncha yo'l inventarda "tekshirilmadi" belgisi bilan qoladi.

## Misol: crawl va inventar

> **Ta'lim maqsadida.** Sayt bo'ylab avtomatik yurish va endpoint inventari faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

`crawl()` modeli `www` dan boshlaydi, `robots.txt` va `sitemap.xml` ni o'qiydi, havola va formalarni yig'adi, forma yubormaydi va boshqa origin'ga chiqmaydi.

```pt run
const lab = pt.lab();
const map = lab.web.crawl();
pt.table(map.pages.map((p: any) => ({ url: p.url.replace("https://www.avtopark.test", ""), status: p.status })));
console.log("robots:", map.robots.join(" "));
for (const f of map.forms) console.log("forma:", f.method, f.action, "[" + f.fields.join(", ") + "]");
console.log("o'tkazildi:", map.skipped.map((s: any) => s.url).join(" "));
```

```text
 url            | status
----------------+--------
 /              | 200
 /sitemap.xml   | 200
 /eski-panel/   | 200
 /static/app.js | 200
 /login         | 200
 /search?q=gps  | 200
 /about         | 200
 /contact       | 200
robots: /eski-panel/
forma: POST https://api.avtopark.test/api/v1/auth/login [email, password]
forma: POST /contact [email, message]
o'tkazildi: https://status.avtopark.test/
```

`/eski-panel/` `robots.txt` orqali topildi: yashirmoqchi bo'lingan sahifa aynan shu fayl tufayli ko'rindi. Login formasi `api` host'iga yuboradi, ya'ni ikki origin bitta oqimda ishtirok etadi. `status.avtopark.test` havolasi kuzatildi, lekin so'rov yuborilmadi: u uchinchi tomonniki.

Endi manbalarni birlashtiramiz: OpenAPI, JS bundle va trafik.

```pt run
const lab = pt.lab();
const eps = lab.web.endpoints();
console.log("jami:", eps.length, "| hujjatda:", eps.filter((e: any) => e.documented).length);
pt.table(eps.filter((e: any) => !e.documented).map((e: any) => ({ method: e.method, path: e.path, manba: e.sources.join("+") })));
for (const t of lab.web.states().trip.transitions) console.log(t.from, "->", t.to, "|", t.via);
```

```text
jami: 19 | hujjatda: 15
 method | path                  | manba
--------+-----------------------+-------
 ?      | /api/v0/vehicles      | js
 ?      | /api/v1/admin/tenants | js
 ?      | /api/v1/admin/users   | js
 ?      | /graphql              | js
planned -> started | POST /api/v1/trips/:id/start
started -> completed | POST /api/v1/trips/:id/complete
```

To'rtta yo'l hujjatda yo'q. `?` metodi "yo'l JS'da ko'ringan, metod hali noma'lum" degani. Hujjatdan tashqarida ishlayotgan yo'l ko'pincha shadow endpoint deb ataladi. Bular hali topilma emas, sinov rejasiga kiradigan savollar: eski `/api/v0` autentifikatsiya talab qiladimi, `/api/v1/admin/*` rolni tekshiradimi, `/graphql` nimani ochadi.

Himoyachi tomonida shu ish access log'da quyidagicha ko'rinadi.

```pt run
const lab = pt.lab();
lab.web.crawl();
const log = lab.eng.events({ source: "web" });
const count: Record<string, number> = {};
for (const e of log as any[]) count[e.host] = (count[e.host] ?? 0) + 1;
console.log(JSON.stringify(count));
console.log(log.map((e: any) => e.data.path).slice(0, 4).join(" "));
```

```text
{"www.avtopark.test":9}
/robots.txt / /sitemap.xml /eski-panel/
```

`/robots.txt`, `/sitemap.xml` va faqat robots'da yozilgan yo'lning ketma-ket so'ralishi crawler'ning tipik izi. Oddiy foydalanuvchi bunday tartibda yurmaydi.

### Mashq: hujjatdan tashqaridagi yo'llar

Xuddi shu solishtirish himoyachi uchun ham foydali: log'dagi yo'llardan hujjatga mos kelmaydiganlari inventar bo'shlig'ini ko'rsatadi. Starter `{id}` shablonini tushunmaydi.

```pt run
function shadow(documented: string[], seen: string[]): string[] {
  // TODO: {id} shablonini hisobga oling va takrorlarni olib tashlang
  return seen.filter((p) => !documented.includes(p)).sort();
}

console.log(shadow(["/api/v1/trips/{id}"], ["/api/v1/trips/trip-501", "/api/v0/vehicles"]));
```

```pt test
const doc = ["/api/v1/trips", "/api/v1/trips/{id}", "/api/v1/invoices/{id}"];
check("shablonga mos ID chiqmaydi", () => shadow(doc, ["/api/v1/invoices/inv-1001"]).length === 0);
check("uzunroq yo'l shablonga mos emas", () => shadow(doc, ["/api/v1/trips/trip-501/complete"]).length === 1);
check("takrorlar bir marta", () => shadow(doc, ["/graphql", "/graphql"]).length === 1);
check("alifbo tartibi", () => shadow(doc, ["/b", "/a", "/api/v1/trips"]).join() === "/a,/b");
check("laboratoriya inventari bilan", () => { const paths = Object.keys(pt.lab().web.openapi().paths); return shadow(paths, ["/api/v1/me", "/api/v0/vehicles", "/api/v1/vehicles/veh-101"]).join() === "/api/v0/vehicles"; });
```

## Qachon qo'llamaslik kerak

**Production'da cheklovsiz crawl.** Havolalar "o'chirish", "yuborish" yoki "eksport" amallariga olib borishi mumkin. Login holatidagi crawler'ga xavfli yo'llar chetlash ro'yxati kerak, ayrim hollarda crawl o'rniga qo'lda yurib chiqish to'g'riroq.

**Brute force bilan yo'l qidirish.** Katta lug'at bilan fayl va katalog taxmin qilish ko'p so'rov va shovqin beradi. Mijoz hujjat va log bera olsa, bu arzonroq va to'liqroq. Kelishilgan bo'lsa ham tezlik cheklanadi (23-dars).

**Havola bo'lsa scope deb hisoblash.** Ilovadagi har tashqi manzil mijoznikiday ko'rinishi mumkin. Egasi noma'lum manzil xaritaga "tashqi bog'liqlik" deb yoziladi, sinalmaydi.

**JS'dagi satrni zaiflik deb yozish.** Admin yo'li JS'da ko'rinishi o'zi buzilish emas: server rolni tekshirsa, hammasi joyida. Yashirin yo'lga tayanadigan himoya muammo, ko'ringan yo'lning o'zi emas.

## Himoyachi nuqtai nazaridan

Mijozga tavsiyalar inventar tomonda: API gateway yoki router darajasida e'lon qilinmagan yo'llarni rad etish, eski versiyalarni muddat bilan o'chirish, OpenAPI'ni CI'da haqiqiy router bilan solishtirish, `robots.txt` ga nozik yo'l yozmaslik. API Security Top 10 2023 da bu `API9:2023` (Improper Inventory Management) bandiga mos keladi (AppSec 73-dars).

Aniqlash tomonda: hujjatda yo'q yo'lga so'rov, qisqa vaqtda ko'p `404`, `robots.txt` dan keyin darhol taqiqlangan yo'l so'ralishi kuzatishga arziydi. Yolg'on signal ham bor: qidiruv botlari va monitoring ham shunday qiladi, shuning uchun manba va akkaunt bilan birga baholang.

Hisobotga xaritaning o'zini ham ilova qiling: operatsiyalar soni, hujjatsiz yo'llar ro'yxati va har birining holati. Keyingi yil boshqa tester shu jadvaldan boshlaydi, mijoz esa o'z inventari bilan solishtiradi. Token va real identifikatorlar ilovaga kiritilmaydi, faqat yo'l shablonlari.

## Xulosa

- Xarita to'rt o'qda: kirish nuqtalari, rollar, holatlar, ishonch chegaralari.
- Bitta manba yetmaydi: hujjat, JS, robots, crawl va trafik birlashtiriladi, manbasi yozib qo'yiladi.
- Hujjatsiz yo'l sinov savoli, tekshirilmaguncha topilma emas.
- Kutilgan rol siyosati va holat o'tishlari sinovdan oldin yoziladi.
- Crawler faol amal: scope, tezlik va xavfli havolalar nazorat qilinadi.
