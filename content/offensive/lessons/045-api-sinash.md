---
n: 45
slug: api-sinash
title: "API sinash: OpenAPI, GraphQL va API Top 10"
summary: "API testini hujjat, mijoz kodi va trafikdan tuzilgan inventardan boshlash: OpenAPI'dan test rejasi, hujjatsiz va eski yo'llar, GraphQL'da introspection va resolver darajasidagi avtorizatsiya (WSTG-APIT-01), API Security Top 10 2023 bo'yicha qamrov xaritasi. Laboratoriyada inventar farqi, introspection va GraphQL orqali begona obyekt o'qish ko'rsatiladi."
duration: 55
sources:
  - id: api-top10
    note: "API Security Top 10 2023: API1 dan API10 gacha risk nomlari va ta'riflari"
  - id: openapi-31
    note: "OpenAPI 3.1.0: paths, operatsiyalar, security requirement va operatsiya darajasida uni bekor qilish"
  - id: graphql-spec
    note: "Introspection: sxemani GraphQL'ning o'zi bilan so'rash (__schema, __type)"
  - id: wstg-apit
    note: "4.12.1 Testing GraphQL: introspection, kirish maydonlarini tekshirish va kirish nazorati"
quiz:
  - q: "OpenAPI hujjatida `/api/v0/vehicles` yo'q, lekin JS bundle'da ko'rinadi va `200` qaytaradi. Bu nima?"
    options:
      - "Faqat hujjat xatosi: kodda endpoint borligi xavfsizlik testiga aloqasiz"
      - "Inventar muammosi (`API9:2023`): hujjatsiz eski yo'l alohida sinaladi"
      - "Scope'dan tashqari: OpenAPI hujjatida yo'q yo'lni sinash mumkin emas"
      - "GraphQL muammosi: JS bundle'dagi yo'llarni introspection oshkor qiladi"
    answer: 1
    explain: "Scope domen va host bo'yicha belgilanadi, hujjat bo'yicha emas. Hujjatsiz va eski versiyalar ko'pincha yangi nazoratlardan orqada qoladi."
  - q: "GraphQL'da introspection yoqilgani haqida qaysi fikr to'g'ri?"
    options:
      - "U yoqilganining o'zi barcha ma'lumot autentifikatsiyasiz ochiqligini bildiradi"
      - "Introspection'ni o'chirish resolver'lardagi avtorizatsiyani ham tuzatadi"
      - "GraphQL'da IDOR bo'lmaydi: introspection faqat sxemani ko'rsatadi, xolos"
      - "Sxema ko'rinadi, asosiy xavf esa resolver'larda avtorizatsiya yo'qligidir"
    answer: 3
    explain: "Introspection xaritani beradi. Uni o'chirish xaritani yashiradi, lekin tekshiruvsiz resolver baribir ochiq qoladi."
  - q: "`security: []` OpenAPI operatsiyasida nimani bildiradi?"
    options:
      - "Global xavfsizlik talabi shu operatsiyada olib tashlangan"
      - "Operatsiya global talabdan ham qattiqroq himoyalangan"
      - "Operatsiya o'chirilgan va so'rovlarni qabul qilmaydi"
      - "Operatsiya admin uchun, qolgan rollarga yopilgan"
    answer: 0
    explain: "Operatsiya darajasidagi `security` global talabni bekor qiladi. Login uchun kutilgan, hisobot yoki foydalanuvchi ro'yxatida esa savol."
  - q: "REST'da `/invoices/{id}` egalikni tekshiradi. GraphQL'dagi `invoice(id:)` haqida nima deyish mumkin?"
    options:
      - "Avtomatik himoyalangan: ikkalasi bir bazadan o'qigani uchun tekshiruv umumiy"
      - "Xavf yo'q: GraphQL obyektni id bilan emas, sxema bo'yicha tanlab beradi"
      - "Alohida sinaladi: resolver boshqa kod yo'li bo'lishi mumkin"
      - "Introspection o'chiq bo'lsa, sinash shart emas: resolver'ni topib bo'lmaydi"
    answer: 2
    explain: "Avtorizatsiya kod yozilgan joyda ishlaydi. Ikki interfeys ko'pincha ikki xil tekshiruvga ega."
  - q: "API Top 10 xaritasida `API7:2023` bo'sh. Hisobotda qanday yozish to'g'ri?"
    options:
      - "\"SSRF yo'q\" deb yoziladi: topilma bo'lmagani zaiflik yo'qligini bildiradi"
      - "Topilma yo'qligi hamda bu band sinalgan yoki sinalmagani aniq yoziladi"
      - "Band xaritadan o'chiriladi: bo'sh katak mijozni ortiqcha chalg'itadi"
      - "Yuqori jiddiylikdagi taxmin sifatida yoziladi: mijoz o'zi tekshirib oladi"
    answer: 1
    explain: "Bo'sh katak uch narsani bildirishi mumkin: tegishli emas, sinaldi va topilmadi, sinalmadi. Mijoz uchun bu farq muhim."
  - q: "GraphQL endpoint'ida rate limit qaysi jihatdan REST'dan farqli o'ylanadi?"
    options:
      - "Bitta so'rov og'ir bo'lishi mumkin, shuning uchun murakkablik ham cheklanadi"
      - "Farqi yo'q: bitta endpoint bo'lgani uchun HTTP so'rovlar sonini sanash kifoya"
      - "Rate limit kerak emas: mijoz faqat so'ragan maydonini olgani uchun yuklama kam"
      - "Chegara introspection so'rovlariga qo'yiladi, oddiy query'lar cheklanmaydi"
    answer: 0
    explain: "So'rovlar soni yuklamani o'lchamaydi: chuqurlik, alias va ro'yxat hajmi cheklanishi kerak (AppSec 78-dars)."
task:
  title: "Inventar farqini topish"
  prompt: |
    `diff(spec, seen)` funksiyasini yozing. Ikkalasi ham `"GET /api/v1/trips/{id}"` kabi satrlar ro'yxati; `seen` trafikdan olingan va id'lar haqiqiy (`trip-501`, `inv-1001`) bo'lishi mumkin.

    Avval normallashtiring: `{id}` va `harflar-raqamlar` shaklidagi yo'l bo'lagi `:id` ga aylanadi. Natija `{ undocumented, untested }`: `seen` da bor, `spec` da yo'q; va `spec` da bor, `seen` da yo'q. Ikkalasi ham takrorsiz va saralangan.

    Starter normallashtirmaydi.
  lang: ts
  starter: |
    function diff(spec: string[], seen: string[]) {
      // TODO: avval id'larni :id ga normallashtiring va takrorlarni olib tashlang
      return {
        undocumented: seen.filter((s) => !spec.includes(s)),
        untested: spec.filter((s) => !seen.includes(s)),
      };
    }

    console.log(diff(["GET /api/v1/trips/{id}"], ["GET /api/v1/trips/trip-501"]));
  solution: |
    function diff(spec: string[], seen: string[]) {
      const norm = (s: string) => s.replace(/\{id\}|\b[a-z]+-\d+\b/g, ":id");
      const a = [...new Set(spec.map(norm))];
      const b = [...new Set(seen.map(norm))];
      return {
        undocumented: b.filter((s) => !a.includes(s)).sort(),
        untested: a.filter((s) => !b.includes(s)).sort(),
      };
    }

    console.log(diff(["GET /api/v1/trips/{id}"], ["GET /api/v1/trips/trip-501"]));
  solutionNotes: |
    - Ikkala tomonni bir xil qoida bilan normallashtirish kerak, aks holda har id yangi endpoint bo'lib ko'rinadi.
    - `v1` bo'lagi `harflar-raqamlar` shakliga tushmaydi, chunki unda defis yo'q.
    - Usul satr ichida: `GET` va `DELETE` alohida operatsiya.
    - `untested` qamrov bo'shlig'i, `undocumented` inventar topilmasi: ikkalasi hisobotga boradi.
  checklist:
    - "id'lar va {id} bir xil ko'rinadi"
    - "usul farqi saqlanadi"
    - "takrorlar yo'q"
    - "natija saralangan"
---

## Muammo

Avtopark mijozlar API'sini sinash buyurtma qilindi. Mijoz OpenAPI faylini berdi va "shu ro'yxatni tekshiring" dedi. Faylda 13 yo'l bor. Haqiqatda ilovada eski mobil mijoz ishlatadigan `v0` yo'li, admin yo'llari va `graphql` endpoint'i ham ishlayapti. Hujjat bo'yicha ishlagan tester ularni umuman ko'rmaydi, hisobot esa "API tekshirildi" deydi.

Bu darsda API testining boshlanishi (inventar), GraphQL'ning o'ziga xos joylari va natijani API Security Top 10 2023 bo'yicha xaritalash ko'riladi. Risklarning mexanizmi AppSec kursining 73-dars (Top 10 xaritasi), 74 (sxema validatsiyasi), 75 (rate limit) va 78-darsida (GraphQL). Avtorizatsiya va injection sinov usullari 42 va 43-darslardan o'tadi; API ularni yangi joylarga olib keladi.

## Asosiy g'oya

### Inventar uch manbadan

Endpoint ro'yxatini bitta manbadan olmang:

- **hujjat** (OpenAPI): nima bo'lishi kerakligini aytadi;
- **mijoz kodi** (JS bundle, mobil ilova): nima chaqirilishini ko'rsatadi, hujjatda yo'qlarini ham;
- **trafik** (proxy tarixi, 38-dars): amalda nima javob berishini ko'rsatadi.

Uchalasining farqi topilma manbai. Trafikda bor, hujjatda yo'q yo'l inventar muammosi (`API9:2023` Improper Inventory Management). Hujjatda bor, hech qachon chaqirilmagan yo'l esa qamrov bo'shlig'i: uni sinash kerak.

### OpenAPI'dan test rejasi

OpenAPI 3.1 hujjati har `paths` elementida operatsiyalar, parametrlar, so'rov va javob sxemalari hamda `security` talabini beradi. Tester uchun undan uch xil savol chiqadi:

| Hujjatdagi joy | Test savoli | Dars |
|---|---|---|
| `{id}` path parametri | begona obyekt olinadimi | 42 |
| `security: []` yoki talab yo'q | kirmasdan chaqirish ataylabmi | 40, 42 |
| so'rov sxemasi | sxemada yo'q maydon (masalan `role`) qabul qilinadimi | 42 |
| javob sxemasi | javobda sxemada yo'q maydon bormi | 42 |
| raqam va satr chegaralari | chegaradan tashqari qiymat rad etiladimi | 46 |
| query va satr maydonlari | interpretatorga yetib boradimi | 43 |

Operatsiya darajasidagi `security` global talabni bekor qiladi, shuning uchun ochiq qoldirilgan operatsiyalarni alohida ro'yxat qiling. Hujjat va server farqi ham topilma: hujjat "autentifikatsiya kerak" desa-yu server bermasa, qaysi biri noto'g'riligini kelishish kerak.

### GraphQL: bitta manzil, ko'p kirish

GraphQL'da ko'pincha bitta `POST /graphql` manzili bor, hammasi so'rov tanasidagi maydonlar orqali tanlanadi. Test birligi endpoint emas, **maydon va argument**. **GraphQL introspection** spetsifikatsiyaga kirgan imkoniyat: `__schema` va `__type` orqali sxema tur va maydonlari so'raladi. WSTG 4.12.1 testi shundan boshlaydi: sxema olinadimi, qaysi turlar va mutation'lar bor, keyin kirish maydonlari va kirish nazorati tekshiriladi.

Introspection yoqilgani o'z-o'zidan ma'lumot sizishi emas, lekin hujumchiga xarita beradi. Haqiqiy risk resolver'larda: har resolver avtorizatsiyani o'zi bajarishi kerak, REST controller'idagi tekshiruv unga o'tmaydi.

### Gray-box materiallar

API testi hujjat va akkauntlarsiz juda sekin va chala bo'ladi. Boshlashdan oldin mijozdan so'rang: OpenAPI yoki GraphQL sxemasi (introspection o'chirilgan bo'lsa ham fayl sifatida), har roldan va kamida ikki tenantdan test akkaunti, namunaviy so'rovlar to'plami, test obyektlari (begona egalikni ko'rsatish uchun) va rate limit qoidalari. Bu material "tester buni o'zi topa oladimi" degan savolni yopmaydi, lekin cheklangan vaqtni topishga emas, tekshirishga sarflaydi. Nima berilganini hisobotning metodologiya qismida yozing: natija shu sharoitda olingan.

Token turini ham aniqlang. Opaque sessiya identifikatori va JWT boshqa tekshiruv talab qiladi: JWT'da imzo algoritmi, `aud`, `iss`, muddat va bekor qilish tartibi ko'riladi (41-dars, AppSec 59-dars). Xizmatlararo API kalitlari esa alohida inventar: kimniki, qanday huquqli, qachon almashtirilgan.

### Qaysi tartibda sinash

Inventar tayyor bo'lgach, tartib tavakkaldan kelib chiqadi. Avval autentifikatsiyasiz javob beradigan yo'llar (kutilganmi yoki yo'q), keyin obyekt id'li o'qish va yozish operatsiyalari, keyin boshqaruv funksiyalari, so'ng qolganlari. Hujjatsiz va eski yo'llarni oxiriga qoldirmang: ular ko'pincha yangi guard va validatsiyadan tashqarida yozilgan, shuning uchun bir xil vaqtda ko'proq topilma beradi. Yozuvchi operatsiyalarga faqat test obyektlari va tozalash rejasi tayyor bo'lganda o'ting.

## Chuqurroq: GraphQL nozikliklari va Top 10 qamrovi

### Resolver, ichma-ich maydon va chegaralar

- Obyektga bir nechta yo'l bor: `invoice(id:)`, `vehicle { invoices }`, `me { tenant { users } }`. Har biri alohida sinaladi.
- Javob `200` bo'lishi mumkin, xato esa `errors` massivida. Status kodiga qarab xulosa qilmang.
- Mutation'lar yozadi: faqat test obyektlarida.
- So'rov chuqurligi, takrorlangan alias va ro'yxat hajmi bitta HTTP so'rovda katta yuklama berishi mumkin. Yuklama sinovi mijoz bilan alohida kelishiladi; aksincha, kod va konfiguratsiyada chegara bor-yo'qligini tekshirish xavfsiz.

### Javob shartnomasi va HTTP semantikasi

API testida javobning shakli ham tekshiruv predmeti. `OPTIONS` javobidagi `Allow` header'i qaysi usullar e'lon qilinganini ko'rsatadi, lekin e'lon qilinmagan usulni ham bir marta so'rash kerak: `405` kutiladi. `404` va `403` farqi obyekt borligini oshkor qilishi mumkin. Xato tanasida stack, SQL yoki ichki xizmat nomi chiqmasligi kerak (43-dars). Ro'yxat endpoint'ida sahifalash chegarasi bo'lmasa, bitta so'rov butun jadvalni qaytaradi: bu ham `API4`. Har kuzatuvni hujjatdagi kutilgan javob bilan solishtiring, hujjatda yozilmagan bo'lsa, buni mijoz bilan aniqlang.

### API Security Top 10 2023

| Band | Nomi | Sinovda nima qaraladi |
|---|---|---|
| `API1` | Broken Object Level Authorization | begona id |
| `API2` | Broken Authentication | token, login, eski yo'l |
| `API3` | Broken Object Property Level Authorization | javob va kirish maydonlari |
| `API4` | Unrestricted Resource Consumption | rate limit, hajm, chuqurlik |
| `API5` | Broken Function Level Authorization | rolga mos kelmagan funksiya |
| `API6` | Unrestricted Access to Sensitive Business Flows | oqimni avtomatlashtirish (46-dars) |
| `API7` | Server Side Request Forgery | URL qabul qiladigan maydonlar |
| `API8` | Security Misconfiguration | header, xato, CORS, debug |
| `API9` | Improper Inventory Management | eski va hujjatsiz yo'llar |
| `API10` | Unsafe Consumption of APIs | uchinchi tomon javobiga ishonch |

Top 10 nazorat ro'yxati emas, qamrov eslatmasi. To'liq talablar ro'yxati uchun ASVS 5.0 yoki WSTG ishlatiladi. `API10` tashqi tomondan deyarli ko'rinmaydi: uni kod va arxitektura ko'rigi ochadi.

## Misol: inventar, introspection va qamrov

> **Ta'lim maqsadida.** API yo'llarini inventarlash va GraphQL so'rovlari yuborish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda egasining yozma ruxsati va scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Inventar

`crawl()` sayt va JS bundle'ni o'qiydi, `endpoints()` hujjat, JS va trafikni birlashtiradi. Eski yo'lni bir marta chaqirib, javobini ham ko'ramiz, keyin faqat hujjatsiz qatorlarni chop etamiz.

```pt run
const lab = pt.lab();
lab.web.crawl();
console.log("v0, sessiyasiz:", lab.web.request({ url: "/api/v0/vehicles" }).status);
const all = lab.web.endpoints();
console.log("jami:", all.length, "hujjatda:", all.filter((e: { documented: boolean }) => e.documented).length);
pt.table(all.filter((e: { documented: boolean }) => !e.documented).map((e: { method: string; path: string; sources: string[] }) => ({ method: e.method, path: e.path, manba: e.sources.join("+") })));
```

```text
v0, sessiyasiz: 200
jami: 19 hujjatda: 15
 method | path                  | manba
--------+-----------------------+------------
 GET    | /api/v0/vehicles      | traffic+js
 ?      | /api/v1/admin/tenants | js
 ?      | /api/v1/admin/users   | js
 ?      | /graphql              | js
```

To'rtta yo'l hujjatdan tashqarida. `?` usul hali noma'lum ekanini bildiradi: JS'da ko'ringan, lekin trafikda yo'q. `v0` esa sessiyasiz `200` qaytardi, bu `API9` va `API2` ga tegishli. `crawl()` uchinchi tomon `status.avtopark.test` havolasiga so'rov yubormaydi: scope 3-darsda kelishilgan.

### GraphQL: introspection va obyekt darajasi

Sxema nomlarini so'raymiz, keyin `alfa` dispetcher bilan `beta` hisobini GraphQL orqali o'qishga urinamiz.

```pt run
const lab = pt.lab();
const gql = (query: string) => lab.web.request({ method: "POST", url: "/graphql", as: "alfa-disp", body: { query } });
const s = gql("{ __schema { types { name } } }");
console.log(s.status, s.body.data.__schema.types.map((t: { name: string }) => t.name).join(", "));
const inv = gql('{ invoice(id: "inv-2001") { id tenant } }');
console.log(inv.status, inv.body.data.invoice.id, inv.body.data.invoice.tenant);
pt.table(lab.web.apiTop10().filter((a: { findings: string[] }) => a.findings.length).map((a: { id: string; findings: string[] }) => ({ band: a.id, topilma: a.findings.join(" ") })));
```

```text
200 Query, Me, Vehicle, Invoice, String, Int
200 inv-2001 beta
 band      | topilma
-----------+-------------------
 API1:2023 | WEB-idor
 API8:2023 | WEB-introspection
```

Introspection tur nomlarini berdi (`API8`, `WSTG-APIT-01`), `invoice` resolver'i esa egalikni tekshirmaydi (`API1`). REST'dagi IDOR'ni tuzatgan dasturchi GraphQL'ni alohida tuzatishi kerak. Xaritada faqat ikki band: bu sinovning qamrovi, ilovaning xavfsizligi emas.

### Himoyachi nimani ko'radi

GraphQL'da barcha so'rovlar access log'da bir xil ko'rinadi.

```pt run
const lab = pt.lab();
for (const query of ["{ __schema { types { name } } }", '{ invoice(id: "inv-2001") { id } }'])
  lab.web.request({ method: "POST", url: "/graphql", as: "alfa-disp", body: { query } });
for (const e of lab.eng.events({ source: "web" }).filter((x: { data: { path: string } }) => x.data.path === "/graphql"))
  console.log(e.data.method, e.data.path, e.data.status, e.data.user);
```

```text
POST /graphql 200 alfa-disp
POST /graphql 200 alfa-disp
```

Ikki juda boshqa amal bir xil qator. GraphQL uchun log'ga operatsiya nomi, chaqirilgan yuqori darajadagi maydonlar va obyekt id'lari qo'shilishi kerak (so'rov matnini to'liq yozsangiz, unda maxfiy qiymatlar bo'lishi mumkinligini unutmang).

### Mashq: inventar farqi

Hujjat va trafik ro'yxatini solishtiradigan funksiya yozing.

```pt run
function diff(spec: string[], seen: string[]) {
  // TODO: avval id'larni :id ga normallashtiring va takrorlarni olib tashlang
  return {
    undocumented: seen.filter((s) => !spec.includes(s)),
    untested: spec.filter((s) => !seen.includes(s)),
  };
}

console.log(diff(["GET /api/v1/trips/{id}"], ["GET /api/v1/trips/trip-501"]));
```

```pt test
const spec = ["GET /api/v1/trips/{id}", "GET /api/v1/me", "PATCH /api/v1/me"];
const run = (seen: string[]) => diff(spec, seen);
check("id normallashadi", () => run(["GET /api/v1/trips/trip-501"]).undocumented.length === 0);
check("hujjatsiz yo'l topiladi", () => run(["GET /api/v0/vehicles"]).undocumented.join() === "GET /api/v0/vehicles");
check("usul farqlanadi", () => run(["DELETE /api/v1/me"]).undocumented.join() === "DELETE /api/v1/me");
check("sinalmaganlar saralangan", () => run(["GET /api/v1/me"]).untested.join("|") === "GET /api/v1/trips/:id|PATCH /api/v1/me");
check("takrorlar birlashadi", () => run(["GET /api/v1/trips/trip-501", "GET /api/v1/trips/trip-502", "GET /api/v0/x", "GET /api/v0/x"]).undocumented.length === 1);
```

### Qamrovni hisobotga yozish

Inventar jadvalini hisobot ilovasiga qo'shing: har yo'l uchun usul, hujjatda bormi, qaysi rollar bilan sinaldi va natija. Bunday jadval uch narsani beradi. Mijoz o'zi bilmagan yo'llarni ko'radi; retest qiluvchi nimani takrorlashni biladi; keyingi yil baholashni o'tkazadigan jamoa farqni o'lchay oladi. "Sinalmadi" qatorlarining sababini yozing (kelishilmagan, test obyekti yo'q, vaqt yetmadi), chunki bo'sh katakni o'quvchi "muammo yo'q" deb o'qiydi.

Jadvalda versiya va sana bo'lsin: API tez o'zgaradi, hisobot esa faqat sinov kunidagi holatni tasvirlaydi. Release'dan keyin qo'shilgan operatsiya avtomatik ravishda "sinalgan" bo'lib qolmaydi. Mijozga inventarni CI'da hujjat bilan solishtirishni tavsiya qiling: shunda keyingi baholash farqdan boshlanadi.

## Qachon qo'llamaslik kerak

**Yuklama va murakkablik sinovini kelishuvsiz qilmang.** Chuqur GraphQL so'rovi bazani band qiladi: 278-5 xavfi va mijozning ishi to'xtashi.

**Hujjatdagi har operatsiyani ko'r-ko'rona chaqirmang.** `DELETE` va xabar yuboruvchi operatsiyalar haqiqatan bajariladi; avtomatik import qilingan hujjat bo'yicha yurgan asbob buni ajratmaydi.

**Uchinchi tomon API'sini sinamang.** Ilova chaqiradigan to'lov yoki xarita xizmati scope'da emas; faqat o'z ilovangizning unga ishonchini kod va javob bo'yicha baholang.

**Top 10 qamrovini to'liq xavfsizlik deb yozmang.** Sinalmagan bandlar alohida ko'rsatiladi.

## Himoyachi nuqtai nazaridan

**Inventar.** Har API versiyasi va egasi ro'yxatda, eskisi o'chiriladi; hujjat CI'da koddan yaratilsa, farq kamayadi. Gateway'da hujjatda yo'q yo'llarga murojaat alert bo'lishi mumkin.

**Sxema.** So'rov va javobni sxema bilan validatsiya qiling, ortiqcha maydonni rad eting (AppSec 74-dars).

**GraphQL.** Resolver darajasida avtorizatsiya, production'da introspection siyosatini ongli tanlash, chuqurlik va murakkablik chegarasi (AppSec 78-dars).

**Retest.** `v0` yo'li `404` yoki `410`, `beta` hisobini GraphQL orqali so'rash `null` yoki xato, introspection siyosati kelishilgandek.

## Xulosa

- API testi inventardan boshlanadi: hujjat, mijoz kodi va trafik farqi o'zi topilma.
- OpenAPI har parametr va `security` talabi bo'yicha test savoli beradi.
- GraphQL'da test birligi maydon va argument; introspection xarita, asosiy risk resolver avtorizatsiyasi.
- API Top 10 qamrov eslatmasi: bo'sh katak "xavfsiz" degani emas.
- Keyingi dars asbob ko'rmaydigan sinfga o'tadi: biznes mantiq testlari.
