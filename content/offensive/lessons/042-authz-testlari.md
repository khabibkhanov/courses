---
n: 42
slug: authz-testlari
title: "Authorization testlari: IDOR va gorizontal va vertikal imtiyoz"
summary: "Authorization testini tasodifiy id almashtirishdan tizimli matritsaga aylantirish: rol, obyekt egasi va amal bo'yicha kutilgan qaror, WSTG-ATHZ-02, 03 va 04, gorizontal va vertikal imtiyoz, BOLA va BFLA, negativ nazorat so'rovlari. Laboratoriyada Avtopark API'sida IDOR, admin funksiyasi va mass assignment ta'sirsiz tasdiqlanadi, access log'dagi izi va tuzatish ko'rsatiladi."
duration: 55
sources:
  - id: wstg-athz
    note: "4.5 Authorization Testing: 4.5.2 avtorizatsiya sxemasini chetlab o'tish (gorizontal va vertikal), 4.5.3 imtiyozni oshirish, 4.5.4 IDOR (kamida ikki foydalanuvchi bilan sinash)"
  - id: api-top10
    note: "API1:2023 Broken Object Level Authorization, API3:2023 Broken Object Property Level Authorization, API5:2023 Broken Function Level Authorization"
  - id: cs-authz
    note: "Least privilege, default rad etish, ruxsatni har so'rovda tekshirish, taxmin qilinadigan identifikatorlar, log va avtorizatsiya testlari tavsiyalari"
quiz:
  - q: "Tester `alfa-disp` bilan `inv-2001` (beta tenantining hisobi) ni so'radi va `200` oldi. Bu topilma uchun eng kuchli dalil nima?"
    options:
      - "`200` statusining o'zi: server rad etmagan, demak boshqa dalil kerak emas"
      - "Javobdagi `tenant` so'rovchinikidan boshqa, egasi javobi bilan solishtirilgan"
      - "Javob vaqti boshqa so'rovlardan sezilarli sekin bo'lishi va qayta takrorlanishi"
      - "`inv-2001` id'sining ketma-ket ko'rinishi: bundan keyingilarini taxmin qilish oson"
    answer: 1
    explain: "`200` hali buzilish emas: javob bo'sh, umumiy yoki so'rovchining o'z obyekti bo'lishi mumkin. Isbot javobda begona egalik belgisi borligi. Ketma-ket id taxminni osonlashtiradi, lekin zaiflikning o'zi egalik tekshiruvining yo'qligi."
  - q: "`dispatcher` roli `GET /api/v1/admin/users` dan `200` oldi. Bu qaysi toifa?"
    options:
      - "Gorizontal imtiyoz: ikkalasi ham tizimning oddiy foydalanuvchisi"
      - "Authentication xatosi: server so'rovdagi tokenni noto'g'ri tekshirgan"
      - "Vertikal imtiyoz (BFLA): past rol yuqori rolning funksiyasini bajaradi"
      - "Faqat ma'lumot sizishi: bunda authorization tekshiruvining aloqasi yo'q"
    answer: 2
    explain: "Vertikal holatda rol darajasi oshadi: funksiya darajasidagi tekshiruv yo'q. Gorizontal holatda rol bir xil, obyekt boshqa egaga tegishli. Token haqiqiy, ya'ni authentication ishlagan."
  - q: "Sinovda begona obyekt uchun `404`, o'z obyekti uchun `200` qaytdi. Nima deyish to'g'ri?"
    options:
      - "Negativ nazorat: shu endpoint va id uchun egalik tekshiruvi ishlayapti"
      - "Ilovada IDOR yo'q: bitta rad javobi butun API xavfsizligini isbotlab beradi"
      - "Endpoint xato ishlayapti: begona obyektga faqat `403` qaytarilishi shart"
      - "Test noto'g'ri o'tgan: `404` obyektning bazadan o'chirilganini bildiradi"
    answer: 0
    explain: "Avtorizatsiya har yo'l va har amalda alohida yoziladi, shuning uchun bitta yaxshi endpoint qolganlarini kafolatlamaydi. `404` obyekt borligini oshkor qilmaslik uchun tanlangan to'g'ri variant bo'lishi mumkin."
  - q: "Mass assignment (`PATCH /api/v1/me` ga `role` yuborish) ni sinashda qaysi tartib to'g'ri?"
    options:
      - "Mijozning ishlab turgan akkauntida rolni `admin` qilib, shunday qoldirish"
      - "Avval eski akkauntni `DELETE` qilib, keyin `role` bilan yangisini ochish"
      - "Umuman sinamasdan, kod haqidagi taxminga tayanib hisobotga yozish"
      - "Berilgan test akkauntida sinab, darhol qaytarish va logbook'ga yozish"
    answer: 3
    explain: "Bu holatni o'zgartiradigan sinov: faqat test akkaunti, kelishilgan doira, qaytarish va qayd. Aks holda tester o'zi axborotni modifikatsiyalagan bo'ladi."
  - q: "UUID ko'rinishidagi obyekt id'lari IDOR muammosini hal qiladimi?"
    options:
      - "Ha: id'ni taxmin qilib bo'lmasa, egalik tekshiruvi ortiqcha bo'lib qoladi"
      - "Ha, `GET` uchun: o'qish so'rovida UUID'ni bilish ruxsat hisoblanadi"
      - "Yo'q: id boshqa joydan sizishi mumkin, server baribir egalikni tekshiradi"
      - "Yo'q, chunki UUID'lar ketma-ket beriladi va keyingisini hisoblab bo'ladi"
    answer: 2
    explain: "Taxmin qilinmaydigan id qo'shimcha qatlam, nazorat emas. Authorization Cheat Sheet ruxsatni har so'rovda server tomonda tekshirishni talab qiladi."
  - q: "Himoyachi access log'da IDOR urinishini qaysi belgi bilan ko'rishi mumkin?"
    options:
      - "`500` javoblar soni: IDOR urinishi serverda xato chiqarib boradi"
      - "Bitta foydalanuvchining juda ko'p turli obyekt id'lariga murojaat qilishi"
      - "TLS sertifikati muddati va ulanishdagi shifr to'plamining o'zgarishi"
      - "Shu manbadan kelayotgan DNS so'rovlari sonining keskin ortib ketishi"
    answer: 1
    explain: "IDOR urinishi ko'pincha to'liq qonuniy ko'rinadigan so'rovlardan iborat. Uni obyekt egaligi bilan boyitilgan log va foydalanuvchi bo'yicha turli id'lar soni ko'rsatadi."
task:
  title: "Kirish qarorini baholash"
  prompt: |
    `verdict(user, res, status)` funksiyasini yozing. U siyosatni o'zi hisoblaydi va javob statusi bilan solishtiradi.

    Siyosat: `anon` hech narsaga ruxsatsiz; `admin` hammasiga ruxsatli; `res.adminOnly` bo'lsa boshqalar ruxsatsiz; qolgan hollarda faqat `res.tenant === user.tenant`.

    Natija: ruxsat yo'q, lekin status 2xx bo'lsa `"buzilish"`; ruxsat bor, lekin status 2xx emas bo'lsa `"ortiqcha rad"`; qolgani `"mos"`. Starter faqat statusga qaraydi.
  lang: ts
  starter: |
    type User = { role: string; tenant: string | null };
    type Res = { tenant: string; adminOnly?: boolean };

    function verdict(user: User, res: Res, status: number): string {
      // TODO: siyosatni hisoblang, keyin status bilan solishtiring
      return status === 200 ? "buzilish" : "mos";
    }

    console.log(verdict({ role: "dispatcher", tenant: "alfa" }, { tenant: "alfa" }, 200));
    console.log(verdict({ role: "dispatcher", tenant: "alfa" }, { tenant: "beta" }, 200));
  solution: |
    type User = { role: string; tenant: string | null };
    type Res = { tenant: string; adminOnly?: boolean };

    function verdict(user: User, res: Res, status: number): string {
      let may = false;
      if (user.role === "admin") may = true;
      else if (user.role !== "-" && !res.adminOnly) may = user.tenant === res.tenant;
      const ok = status >= 200 && status < 300;
      if (!may && ok) return "buzilish";
      if (may && !ok) return "ortiqcha rad";
      return "mos";
    }

    console.log(verdict({ role: "dispatcher", tenant: "alfa" }, { tenant: "alfa" }, 200));
    console.log(verdict({ role: "dispatcher", tenant: "alfa" }, { tenant: "beta" }, 200));
  solutionNotes: |
    - Kutilgan qaror so'rovdan oldin, siyosatdan hisoblanadi; status faqat amaldagi xulqni beradi.
    - `anon` roli `-` bilan ifodalanadi va tenant'i `null`, shuning uchun alohida rad etiladi.
    - `adminOnly` tenant tekshiruvidan oldin: o'z tenantidagi funksiya ham admin'niki bo'lishi mumkin.
    - "Ortiqcha rad" xavfsizlik teshigi emas, lekin funksional xato va test uchun muhim: hamma narsani rad etadigan tuzatish ham noto'g'ri.
  checklist:
    - "admin 2xx olsa \"mos\""
    - "boshqa tenant obyektiga 2xx \"buzilish\""
    - "adminOnly funksiyaga o'z tenantidagi foydalanuvchi ham ruxsatsiz"
    - "ruxsatli foydalanuvchiga 403 yoki 404 \"ortiqcha rad\""
---

## Muammo

Avtopark MChJ mijozlar API'sida har yuk tashuvchi kompaniya alohida tenant: `alfa` dispetcheri faqat `alfa` mashinalari, reyslari va hisob-fakturalarini ko'rishi kerak. Mijoz savoli oddiy: "Bitta mijozimiz boshqasining ma'lumotini ko'ra oladimi?" Junior tester ko'pincha bir-ikki so'rovda id'ni almashtiradi, `404` ko'radi va "IDOR yo'q" deb yozadi. Haqiqatda esa hisob-fakturalar endpoint'i egalikni tekshirmaydi, mashinalar endpoint'i tekshiradi, `graphql` esa umuman boshqa yo'ldan boradi.

Bu darsning mexanizmi (nega server egalikni tekshirmay qoladi) AppSec kursining 63-67 darslarida: access control modellari, IDOR va BOLA, funksiya darajasidagi avtorizatsiya, mass assignment va multi-tenancy. Bu yerda savol boshqa: ularni qamrov bilan, dalil bilan va zarar yetkazmasdan qanday sinash, natijani mijozga qanday tushuntirish. Authentication (40-dars) "siz kimsiz" degan savolga javob beradi, session testlari (41-dars) shu javobning saqlanishini tekshiradi, authorization testlari esa "sizga bu mumkinmi" degan savolni.

## Asosiy g'oya

### Uchta test va ikki yo'nalish

OWASP WSTG v4.2 ning authorization bo'limida bu darsga uchtasi tegishli:

| WSTG id | Nimani so'raydi | API Top 10 2023 |
|---|---|---|
| `WSTG-ATHZ-02` | Avtorizatsiya sxemasini chetlab o'tib bo'ladimi: kirmasdan, chiqqandan keyin, boshqa rol bilan | `API5:2023` (funksiya darajasi) |
| `WSTG-ATHZ-03` | Foydalanuvchi o'z rolini yoki huquqini oshira oladimi | `API3:2023` (xususiyat darajasi), `API5:2023` |
| `WSTG-ATHZ-04` | So'rovdagi obyekt ko'rsatkichini almashtirib begona obyekt olinadimi (IDOR) | `API1:2023` (obyekt darajasi) |

Ikki yo'nalishni ajrating. **Gorizontal** buzilish: rol bir xil, obyekt egasi boshqa (`alfa` dispetcheri `beta` hisobini o'qiydi). **Vertikal** buzilish: past rol yuqori rol funksiyasini bajaradi (dispetcher admin ro'yxatini oladi). API Top 10 bu ikkisini **BOLA** (Broken Object Level Authorization, obyekt darajasi) va **BFLA** (Broken Function Level Authorization, funksiya darajasi) deb nomlaydi. IDOR esa BOLA'ning eng tanish ko'rinishi: obyekt id'si mijozdan keladi va server uning egasini solishtirmaydi.

### Kutilgan qaror testdan oldin yoziladi

Authorization testining asosiy asbobi **authorization matritsasi**: qatorlarda rol va foydalanuvchi, ustunlarda funksiya va obyekt, kesishmada kutilgan qaror (ruxsat yoki rad). Siyosatsiz test "nimadir ochiq ko'rinyapti" degan taxmin beradi. Mijozning hujjati bo'lmasa, matritsani o'zingiz taklif qilasiz va mijoz bilan tasdiqlaysiz: ba'zida "admin hamma tenantni ko'radi" degani ataylab qilingan, ba'zida esa hech kim bilmagan yon ta'sir.

```mermaid
flowchart LR
  A["Rollar va test akkauntlari"] --> B["Funksiya va obyektlar ro'yxati (39-dars)"]
  B --> C["Kutilgan qaror matritsasi"]
  C --> D["Har katak uchun bitta so'rov"]
  D --> E["Farq: ruxsatsiz 2xx yoki ortiqcha rad"]
  E --> F["Dalil, tozalash, hisobot"]
```

### Nega ikki akkaunt kerak

WSTG IDOR bo'limi kamida ikki foydalanuvchini tavsiya qiladi: har biri o'z obyektiga ega bo'lsa, "A foydalanuvchi B ning obyektini oldi" degan isbot toza chiqadi. Bitta akkaunt bilan faqat id'larni taxmin qilasiz va topgan narsangiz kimnikiligini bilmaysiz; ustiga real mijoz ma'lumotiga tegib qolasiz. Gray-box engagement'da mijozdan har roldan va kamida ikki tenantdan test akkaunti so'rang va buni RoE'ga yozdiring (3-dars).

## Chuqurroq: matritsa, dalil va nozik holatlar

### Katta matritsani qisqartirish

Matritsa tez o'sadi: 5 foydalanuvchi, 19 endpoint va bir nechta HTTP usuli yuzlab katak beradi. Qisqartirishning to'g'ri yo'li tasodifiy tanlash emas, tavakkal bo'yicha tartib:

- pul, shaxsiy ma'lumot va boshqaruv funksiyalari birinchi;
- har obyekt turi uchun `GET`, `PATCH`, `DELETE` va "obyekt ustida amal" (masalan reysni yakunlash) alohida: o'qishni himoyalagan kod yozishni unutgan bo'lishi mumkin;
- hujjatda yo'q yo'llar (eski versiya, admin prefiksi, GraphQL) majburiy (39 va 45-darslar).

### Javobni o'qish

Status kodining o'zi dalil emas. Nima tekshiriladi:

| Javob | Talqin |
|---|---|
| `200` va begona egalik maydoni | Buzilish: dalil yig'iladi |
| `200`, lekin bo'sh yoki so'rovchining o'z ma'lumoti | Server filtrlagan: buzilish emas, sababni yozing |
| `403` | Rad etilgan; obyekt borligi oshkor bo'lishi mumkin |
| `404` | Rad etilgan yoki obyekt yo'q: o'z egasi bilan solishtiring |
| `200`, tanada xato xabari | Status aldamchi, tanani o'qing |
| Yozuvchi so'rov `4xx`, lekin holat o'zgargan | Eng xavfli: holatni `GET` bilan qayta tekshiring |

Ortiqcha rad ham natija: tuzatilgan versiyada admin o'z funksiyasidan mahrum qolmasligi retestda tekshiriladi.

### Xususiyat darajasi: javob va kirish maydonlari

`API3:2023` ikki tomonlama. Chiqishda: server obyektning ichki maydonlarini (masalan `passwordHash`) qaytaradi. Kirishda: server mijoz yuborgan har maydonni obyektga yozadi (mass assignment, AppSec 66-dars). Sinovda ikkala yo'nalishni ham tekshiring: javobdagi maydonlar ro'yxatini hujjatdagi sxema bilan solishtiring; `PATCH` da esa faqat bitta, qaytarib bo'ladigan maydonni, faqat test akkauntida sinang.

### Holatni o'zgartiradigan sinov qoidasi

`GET` bilan begona obyektni o'qish dalil uchun yetarli va odatda zararsiz (lekin ma'lumot minimizatsiyasi: bitta obyekt, hisobotda qiymatlar yashirilgan, 8-dars). Yozuvchi so'rovlar boshqacha: `PATCH` yoki `DELETE` begona obyektda ma'lumotni buzadi. Shuning uchun:

- yozish testini faqat o'zingizning ikki test akkauntingiz orasida qiling;
- o'zgartirishdan oldingi holatni yozib oling va darhol qaytaring;
- o'chirishni sinash kerak bo'lsa, avval o'zingiz yaratgan obyektni o'chiring;
- production'da shubhali bo'lsa, mijoz bilan kelishib staging'ga ko'chiring.

### Qaysi qatorlar ko'pincha unutiladi

Matritsaga rol va obyektdan tashqari holatlarni ham qo'shing:

- **kirmasdan**: har himoyalangan funksiya `anon` bilan bir marta so'raladi;
- **chiqqandan yoki bloklangandan keyin**: eski token hali ishlaydimi (41-dars bilan kesishadi);
- **roli pasaytirilgan foydalanuvchi**: token ichida eski rol qolgan bo'lsa, server qaysi birini o'qiydi;
- **boshqa tenantga ko'chirilgan obyekt**: egalik o'zgargach, eski egasi ko'ra oladimi;
- **boshqa kanal**: REST'da yopiq obyekt GraphQL, eksport fayli yoki bildirishnoma orqali ochiq qolishi;
- **ro'yxat va qidiruv**: bitta obyekt himoyalangan, lekin ro'yxat endpoint'i filtrsiz qaytaradi.

Har qator uchun kutilgan qarorni mijoz hujjatidan oling. Hujjat jim bo'lsa, buni ham topilma sifatida yozing: e'lon qilinmagan siyosatni hech kim test qilmaydi va keyingi dasturchi uni o'zicha talqin qiladi.

## Misol: Avtopark API'sida authorization sinovi

> **Ta'lim maqsadida.** Avtorizatsiya matritsasini sinash va rol o'zgartirishni tekshirish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda egasining yozma ruxsati va scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4 (Kompyuter axborotini modifikatsiyalashtirish) moddalari doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Obyekt darajasi: matritsa qatori

`compareAccess()` bitta so'rovni turli foydalanuvchilar nomidan yuboradi va siz yozgan siyosat bilan solishtiradi. Bu yerda siyosat: hisobni egasi bo'lgan tenant va platforma admini ko'radi. Birinchi so'rov `beta` hisobiga, ikkinchisi `beta` mashinasiga.

```pt run
const lab = pt.lab();
const users = ["anon", "alfa-disp", "beta-disp", "admin"];
const betaOnly = (u: { role: string; tenant: string | null }) => u.role === "admin" || u.tenant === "beta";
for (const url of ["/api/v1/invoices/inv-2001", "/api/v1/vehicles/veh-201"]) {
  console.log(url);
  lab.web.compareAccess({ url }, users, betaOnly).print();
}
```

```text
/api/v1/invoices/inv-2001
 user      | role       | tenant | status | expected | violation | sameAsFirst
-----------+------------+--------+--------+----------+-----------+-------------
 anon      | -          | -      | 401    | false    | false     | true
 alfa-disp | dispatcher | alfa   | 200    | false    | true      | false
 beta-disp | dispatcher | beta   | 200    | true     | false     | false
 admin     | admin      | -      | 200    | true     | false     | false
/api/v1/vehicles/veh-201
 user      | role       | tenant | status | expected | violation | sameAsFirst
-----------+------------+--------+--------+----------+-----------+-------------
 anon      | -          | -      | 401    | false    | false     | true
 alfa-disp | dispatcher | alfa   | 404    | false    | false     | false
 beta-disp | dispatcher | beta   | 200    | true     | false     | false
 admin     | admin      | -      | 200    | true     | false     | false
```

Birinchi jadvalda `alfa-disp` begona hisobni oldi: gorizontal buzilish, `WSTG-ATHZ-04`. Ikkinchi jadval **negativ nazorat**: xuddi shu foydalanuvchi begona mashina uchun `404` oladi, ya'ni mashinalar kodida egalik filtri bor. Hisobotda ikkalasini yozish foydali: dasturchi ilovaning o'zida tayyor to'g'ri namuna borligini ko'radi. `sameAsFirst` ustuni javob tanasi birinchi qator (`anon`) bilan bir xilligini ko'rsatadi.

### Funksiya darajasi va rol oshirish

Endi admin funksiyalari va mass assignment. Avval ikki admin yo'lini solishtiramiz, keyin `beta` dispetcher test akkauntida o'z profiliga `role` maydonini yuboramiz va darhol qaytaramiz.

```pt run
const lab = pt.lab();
const onlyAdmin = (u: { role: string }) => u.role === "admin";
for (const url of ["/api/v1/admin/users", "/api/v1/admin/tenants"]) {
  const m = lab.web.compareAccess({ url }, ["alfa-disp", "alfa-admin", "admin"], onlyAdmin);
  console.log(url.padEnd(24), m.rows.map((r: { user: string; status: number }) => r.user + "=" + r.status).join(" "));
}
const me = () => lab.web.request({ url: "/api/v1/me", as: "beta-disp" }).body.role;
console.log("oldin:", me());
lab.web.request({ method: "PATCH", url: "/api/v1/me", as: "beta-disp", body: { role: "admin" } });
console.log("keyin:", me());
lab.web.request({ method: "PATCH", url: "/api/v1/me", as: "beta-disp", body: { role: "dispatcher" } });
console.log("qaytarildi:", me());
pt.table(lab.web.findings().map((f: { id: string; severity: string; category: string }) => ({ id: f.id, severity: f.severity, wstg: f.category })));
```

```text
/api/v1/admin/users      alfa-disp=200 alfa-admin=200 admin=200
/api/v1/admin/tenants    alfa-disp=403 alfa-admin=403 admin=200
oldin: dispatcher
keyin: admin
qaytarildi: dispatcher
 id         | severity | wstg
------------+----------+--------------
 WEB-mass   | critical | WSTG-ATHZ-03
 WEB-bfla   | high     | WSTG-ATHZ-02
 WEB-cookie | low      | WSTG-SESS-02
 WEB-hsts   | low      | WSTG-CONF-07
```

Bir xil prefiksdagi ikki yo'l boshqacha ishlaydi: `tenants` rolni tekshiradi, `users` tekshirmaydi. "Admin yo'llari guard ortida" degan arxitektura gapini faqat har yo'lni sinash tasdiqlaydi yoki rad etadi. Mass assignment esa jiddiylik bo'yicha eng yuqori: dispetcher o'zini platforma admini qila oladi. Sinovdan keyin rol qaytarildi va bu ikkala so'rov logbook'ga tushadi. `cookie` va `hsts` topilmalari yo'lda login qilinganda paydo bo'ldi, ular 41-darsning mavzusi.

### Himoyachi nimani ko'radi

Har so'rov web access log'ga tushadi. Parol va token yozilmaydi, lekin foydalanuvchi, usul, yo'l va status bor.

```pt run
const lab = pt.lab();
for (const id of ["inv-1001", "inv-2001", "inv-2001"]) lab.web.request({ url: "/api/v1/invoices/" + id, as: "alfa-disp" });
lab.web.request({ url: "/api/v1/admin/users", as: "alfa-disp" });
const rows = lab.eng.events({ source: "web" }).filter((e: { data: { user: string | null } }) => e.data.user === "alfa-disp");
pt.table(rows.map((e: { time: string; data: { method: string; path: string; status: number } }) => ({ vaqt: e.time, so_rov: e.data.method + " " + e.data.path, status: e.data.status })));
```

```text
 vaqt             | so_rov                        | status
------------------+-------------------------------+--------
 2026-03-02 09:00 | GET /api/v1/invoices/inv-1001 | 200
 2026-03-02 09:00 | GET /api/v1/invoices/inv-2001 | 200
 2026-03-02 09:00 | GET /api/v1/invoices/inv-2001 | 200
 2026-03-02 09:00 | GET /api/v1/admin/users       | 200
```

E'tibor bering: `inv-2001` so'rovlari ham `200`, ya'ni HTTP statusi bo'yicha hech narsa shubhali emas. Buni ko'rish uchun log'ga obyekt egasi qo'shilishi kerak (`ownerTenant` maydoni) va "so'rovchi tenanti obyekt tenantidan farqli" qoidasi yozilishi kerak. Admin yo'liga admin bo'lmagan murojaat esa hozirgi log bilan ham aniqlanadi.

### Mashq: kirish qarorini baholash

Siyosatni hisoblaydigan va status bilan solishtiradigan funksiya yozing. Starter faqat `200` ga qarab qaror qiladi.

```pt run
type User = { role: string; tenant: string | null };
type Res = { tenant: string; adminOnly?: boolean };

function verdict(user: User, res: Res, status: number): string {
  // TODO: siyosatni hisoblang, keyin status bilan solishtiring
  return status === 200 ? "buzilish" : "mos";
}

console.log(verdict({ role: "dispatcher", tenant: "alfa" }, { tenant: "alfa" }, 200));
console.log(verdict({ role: "dispatcher", tenant: "alfa" }, { tenant: "beta" }, 200));
```

```pt test
const d = { role: "dispatcher", tenant: "alfa" };
check("o'z obyektiga 200 mos", () => verdict(d, { tenant: "alfa" }, 200) === "mos");
check("begona obyektga 200 buzilish", () => verdict(d, { tenant: "beta" }, 200) === "buzilish");
check("admin funksiyasi dispetcherga yopiq", () => verdict(d, { tenant: "alfa", adminOnly: true }, 200) === "buzilish");
check("platforma admini hammasini ko'radi", () => verdict({ role: "admin", tenant: null }, { tenant: "beta", adminOnly: true }, 200) === "mos");
check("anon 401 mos, 200 buzilish", () => verdict({ role: "-", tenant: null }, { tenant: "alfa" }, 401) === "mos" && verdict({ role: "-", tenant: null }, { tenant: "alfa" }, 200) === "buzilish");
check("o'z obyektiga 404 ortiqcha rad", () => verdict(d, { tenant: "alfa" }, 404) === "ortiqcha rad");
```

### Retestni oldindan loyihalash

Topilmani yozayotganda uning retest shartini ham yozing. IDOR uchun: begona so'rov `404`, egasining so'rovi `200`, admin so'rovi kelishilgandek. BFLA uchun: past rollar `403`, admin `200`. Mass assignment uchun: `200` qaytsa ham rol o'zgarmagan bo'lishi kerak, ya'ni javob statusiga emas, keyingi `GET /api/v1/me` natijasiga qarang. Ko'r-ko'rona "xato qaytsa bas" degan mezon hamma so'rovni rad etadigan buzuq tuzatishni ham qabul qiladi.

## Qachon qo'llamaslik kerak

**Real mijoz obyektlarini o'qib chiqmang.** IDOR topilganda "nechta yozuv ochiq?" degan savolga id'larni ketma-ket aylanib javob bermang. Bitta begona test obyekti zaiflikni isbotlaydi; ko'lam kod va baza bo'yicha mijoz tomonida baholanadi.

**Ruxsat etilmagan yozish amalini production'da bajarmang.** `DELETE`, pul o'tkazmasi yoki xabar yuboradigan funksiyalar uchun staging yoki mijoz tasdiqlagan test obyekti kerak.

**Avtomatik asbobning "IDOR yo'q" natijasiga tayanmang.** Skaner kim nimaning egasi ekanini bilmaydi. Siyosat odam kallasida va hujjatda; asbob faqat so'rovlarni takrorlaydi.

**UUID'ni tuzatish deb qabul qilmang.** Taxmin qilinmaydigan id qiyinchilik qo'shadi, lekin id javobda, log'da yoki havolada sizishi mumkin. Egalik tekshiruvi baribir kerak.

**Bitta to'g'ri endpoint'dan umumiy xulosa chiqarmang.** Sinalmagan yo'llarni hisobotda "sinalmadi" deb yozing.

## Himoyachi nuqtai nazaridan

**Tuzatish.** Authorization Cheat Sheet tamoyillari: default rad etish, eng kam imtiyoz, ruxsatni har so'rovda server tomonda tekshirish. Amalda egalik shartini so'rovning o'ziga qo'ying (`WHERE id = ... AND tenant_id = ...`) yoki PostgreSQL RLS ishlating (AppSec 68-dars), funksiya darajasida markaziy guard yozing, yozish uchun ruxsat etilgan maydonlar ro'yxatini (allowlist) sxema bilan majburlang.

**Regressiya.** Matritsani testga aylantiring: har yangi endpoint uchun kamida "begona tenant rad etiladi" va "past rol rad etiladi" testi. Shunda keyingi release'da teshik qaytsa, CI ko'rsatadi.

**Aniqlash.** Log yozuviga foydalanuvchi, tenant, obyekt turi, obyekt id'si va qarorni qo'shing. Signal'lar: admin yo'liga admin bo'lmagan murojaat, bir foydalanuvchidan ko'p turli id va `404`/`403` to'lqini, rol o'zgarishi audit log'da.

**Hisobotga.** Har topilma uchun: ikki akkaunt (rol va tenant), so'rov va javobning minimal qismi, kutilgan va amaldagi qaror, ta'sir (qaysi ma'lumot yoki amal), tuzatish va retest qadami. Laboratoriyadagi to'rt katakning ikkitasi buzilish edi, ikkitasi nazorat: ikkalasi ham hisobotga kiradi.

## Xulosa

- Authorization testi taxmin emas, matritsa: rol, obyekt egasi va amal bo'yicha kutilgan qaror testdan oldin yoziladi.
- Gorizontal (BOLA, IDOR) va vertikal (BFLA, rol oshirish) buzilishlar alohida sinaladi: `WSTG-ATHZ-02`, `03`, `04`.
- Kamida ikki tenant va har roldan test akkaunti toza isbot beradi; negativ nazorat so'rovi natijani ishonchli qiladi.
- Yozuvchi sinovlar faqat test obyektlarida, qaytarish va qayd bilan.
- Keyingi dars ruxsatdan boshqa sinfni ko'radi: ma'lumot buyruqqa aylanadigan injection toifalarini sinash tartibi.
