---
n: 38
slug: intercepting-proxy
title: "Intercepting proxy: so'rovlarni kuzatish va o'zgartirish tushunchasi"
summary: "Intercepting proxy qanday ishlaydi: HTTP proxy, TLS'ni ikki ulanishga bo'lish va o'z CA sertifikati, history, breakpoint va so'rovni qayta yuborish, passiv va faol skan farqi, scope himoyasi. Brauzer cheklovlari nega server nazorati emasligi. Laboratoriyada proxy tarixi va replay, access logdagi iz va dalilni redaksiya qilish."
duration: 45
sources:
  - id: zap-docs
    note: "Breakpoints (so'rov va javobni ushlab o'zgartirish), Modes (Safe, Protected, Standard, ATTACK va scope), Passive Scan, Server Certificates (Root CA)"
  - id: rfc-9110
    note: "9.3.6 CONNECT (tunnel), 9.2.1 safe metodlar, 15.5.2 401 va WWW-Authenticate"
  - id: wstg
    note: "v4.2 4.0 passiv bosqichda HTTP proxy; WSTG-INFO-06 da intercepting proxy bilan kirish nuqtalarini yozib borish"
quiz:
  - q: "HTTPS trafikini intercepting proxy o'qiy olishi uchun nima kerak?"
    options:
      - "Proxy serverning TLS maxfiy kalitini handshake'dan hisoblab olishi"
      - "Hech narsa: HTTP proxy shifrlangan trafikni ham avtomatik o'qiy oladi"
      - "Brauzer proxy CA'siga ishonishi, proxy ikki alohida TLS ulanish ochishi"
      - "Serverda TLS o'chirilishi: shunda trafik proxy'gacha ochiq matnda keladi"
    answer: 2
    explain: "Proxy klientga har host uchun o'z CA'si bilan imzolangan sertifikat ko'rsatadi va serverga alohida TLS ulanish ochadi. Brauzer bu CA'ga ishonmasa, sertifikat xatosi chiqadi. TLS kalitini handshake'dan hisoblab bo'lmaydi."
  - q: "Saytdagi formada masofa maydoni faqat musbat son qabul qiladi (JavaScript tekshiruvi). Proxy orqali manfiy qiymat yuborildi va server 201 qaytardi. Xulosa nima?"
    options:
      - "Server o'zi validatsiya qilmaydi: brauzer tekshiruvi nazorat emas"
      - "Zaiflik proxy'da: u so'rovni buzgan, server esa to'g'ri qiymatni kutgan"
      - "Zaiflik yo'q, chunki oddiy foydalanuvchi bunday so'rovni yubora olmaydi"
      - "Zaiflik faqat JavaScript'da: tekshiruv to'g'rilansa, muammo yopiladi"
    answer: 0
    explain: "Klient foydalanuvchi qo'lida: u istalgan so'rovni yubora oladi. Proxy buni ko'rinarli qiladi. Server qiymatni o'zi tekshirishi kerak (46-darsda biznes qoidalari)."
  - q: "Proxy'da faol skan tugmasini bosishdan oldin eng muhim ish nima?"
    options:
      - "CA sertifikatini yangilash: eskirgan sertifikat bilan skan natijasi noto'g'ri chiqadi"
      - "Scope'ni belgilab, faol skanni shu doiraga cheklash va RoE ruxsatini tekshirish"
      - "History'ni tozalash: eski so'rovlar qolsa, skaner ularni ikki marta sanaydi"
      - "Brauzer keshini o'chirish: keshlangan javoblar skan natijasini buzib yuboradi"
    answer: 1
    explain: "Brauzer sahifasi uchinchi tomon domenlarini ham chaqiradi. ZAP'ning Protected rejimi xavfli amallarni scope bilan cheklaydi. Faol skan so'rovlar yuboradi va ma'lumot yaratishi mumkin, shuning uchun alohida kelishuv kerak."
  - q: "Proxy tarixidan so'rovni qayta yubordingiz (replay). Qaysi fikr to'g'ri?"
    options:
      - "Replay passiv: so'rov avval yuborilgan, server uni ikkinchi marta bajarmaydi"
      - "Replay faqat GET uchun ishlaydi: proxy POST tanasini saqlab qolmaydi"
      - "Replay server logiga tushmaydi, chunki u brauzerdan emas, proxy'dan ketadi"
      - "Replay yangi so'rov: log'ga tushadi va amalni qayta bajarishi mumkin"
    answer: 3
    explain: "Server uni oddiy yangi so'rov sifatida qayta ishlaydi. `POST` qayta yuborilsa, ikkinchi reys yoki ikkinchi to'lov yaratilishi mumkin. `GET` RFC 9110 bo'yicha safe deb belgilangan, lekin ilova buni buzishi mumkin."
  - q: "Hisobotga dalil sifatida proxy yozuvini qo'ymoqchisiz. Nima qilinadi?"
    options:
      - "To'liq holda qo'yiladi, chunki biror qiymati yashirilgan dalil ishonchsiz sanaladi"
      - "Faqat status kodi qoldiriladi, metod, yo'l va akkaunt ham olib tashlanadi"
      - "Maxfiy qiymatlar redaksiya qilinadi, metod, yo'l, status va akkaunt qoladi"
      - "Matn o'rniga skrinshot olinadi, shunda maxfiylik muammosi o'z-o'zidan yopiladi"
    answer: 2
    explain: "Dalil zaiflikni ko'rsatishga yetadigan minimal ma'lumot bo'lishi kerak. Hisobot ko'chiriladi va yuboriladi, undagi ishlaydigan token yangi risk. Skrinshot ham o'sha qiymatlarni ko'rsatadi."
task:
  title: "Proxy yozuvini redaksiya qilish"
  prompt: |
    `redact(headers, body)` funksiyasini yozing. U dalil uchun nusxa qaytaradi: `{ headers, body }`.

    - `authorization`, `cookie`, `set-cookie` header'lari (nomi katta-kichik harfdan qat'i nazar) qiymati `"[yashirildi]"` bo'ladi.
    - `body` obyektidagi `password`, `token` va `passwordHash` maydonlari ham `"[yashirildi]"` bo'ladi.
    - Qolgan maydonlar o'zgarmaydi va asl obyektlar o'zgartirilmaydi.

    Starter faqat `authorization` ni kichik harfda yashiradi.
  lang: ts
  starter: |
    type Obj = Record<string, unknown>;

    function redact(headers: Obj, body: Obj) {
      // TODO: barcha maxfiy header va maydonlarni yashiring
      const h = { ...headers };
      if (h.authorization) h.authorization = "[yashirildi]";
      return { headers: h, body };
    }

    console.log(JSON.stringify(redact({ authorization: "Bearer s-1", "user-agent": "lab" }, { email: "a@alfa.example.test", password: "x" })));
  solution: |
    type Obj = Record<string, unknown>;

    function redact(headers: Obj, body: Obj) {
      const mask = (o: Obj, secret: string[]) =>
        Object.fromEntries(Object.entries(o).map(([k, v]) => [k, secret.includes(k.toLowerCase()) ? "[yashirildi]" : v]));
      return {
        headers: mask(headers, ["authorization", "cookie", "set-cookie"]),
        body: mask(body, ["password", "token", "passwordhash"]),
      };
    }

    console.log(JSON.stringify(redact({ authorization: "Bearer s-1", "user-agent": "lab" }, { email: "a@alfa.example.test", password: "x" })));
  solutionNotes: |
    - HTTP header nomlari katta-kichik harfga sezgir emas, shuning uchun solishtirishdan oldin kichik harfga keltiriladi.
    - `Object.fromEntries` yangi obyekt yaratadi: asl proxy yozuvi o'zgarmaydi.
    - Ro'yxat bo'yicha yashirish to'liq emas: real dalilda URL query va javob ichidagi qiymatlar ham ko'rib chiqiladi.
    - Email test akkauntniki bo'lsa qoladi; real odamniki bo'lsa u ham redaksiya qilinadi.
  checklist:
    - "Authorization, Cookie va Set-Cookie istalgan registrda yashiriladi"
    - "body'dagi parol va token yashiriladi"
    - "boshqa maydonlar saqlanadi"
    - "kiruvchi obyektlar o'zgarmaydi"
---

## Muammo

Siz Avtopark API'sining mijoz kabinetini sinayapsiz. Brauzerda dispetcher faqat o'z mashinalarini ko'radi, "O'chirish" tugmasi unga chiqmaydi, masofa maydoniga manfiy son yozib bo'lmaydi. Hisobotga "cheklovlar ishlaydi" deb yozsangiz, bu xato: siz brauzerni sinadingiz, serverni emas. Brauzerdagi JavaScript foydalanuvchining kompyuterida ishlaydi va u xohlagan so'rovni istalgan vositadan yubora oladi.

Demak testerga brauzer va server orasiga qo'yiladigan oyna kerak: har so'rov va javobni xom ko'rinishda ko'rish, bittasini ushlab qolib o'zgartirish, saqlanganini qayta yuborish. Bu vosita **intercepting proxy** deyiladi (masalan OWASP ZAP yoki Burp Suite). Bu dars uning ishlash mantig'ini, xavflarini va dalil intizomini o'rgatadi; vosita menyulari va tugmalari hujjatda bor.

## Asosiy g'oya

### Proxy nima qiladi

Brauzer sozlamasida HTTP proxy ko'rsatilsa, so'rovlar avval proxy'ga boradi, u esa serverga uzatadi. HTTP bilan bu oddiy. HTTPS bilan klient proxy'dan `CONNECT` metodi bilan tunnel so'raydi: RFC 9110 ga ko'ra proxy bunda ma'lumotni ikki tomonga ko'rmasdan o'tkazishi kerak bo'lgan tunnel ochadi. Intercepting proxy esa tunnel ichida o'zi TLS uchi bo'ladi:

```mermaid
sequenceDiagram
  participant B as Test brauzeri
  participant P as Intercepting proxy
  participant S as Server
  B->>P: CONNECT api.avtopark.test:443
  P-->>B: 200
  B->>P: TLS (proxy CA imzolagan sertifikat)
  P->>S: TLS (serverning haqiqiy sertifikati)
  B->>P: HTTP so'rov
  P->>S: HTTP so'rov (o'zgartirilishi mumkin)
  S-->>P: javob
  P-->>B: javob
```

Ikki alohida TLS ulanish bor. Brauzer proxy'ning sertifikatiga ishonishi uchun proxy'ning **root CA** sertifikati test brauzeriga qo'shiladi. ZAP hujjatiga ko'ra u birinchi ishga tushishda shu nusxa uchun yaratiladi va sukut bo'yicha bir yil amal qiladi.

Bu CA'ning maxfiy kaliti kuchli narsa: unga ishongan brauzerda istalgan saytni taqlid qilish mumkin. Shuning uchun uch qoida: CA faqat alohida test brauzeri yoki profiliga o'rnatiladi, ish va shaxsiy brauzerga emas; kalit hech kimga berilmaydi va repozitoriyga tushmaydi; engagement tugagach o'chiriladi.

### Uchta asosiy imkoniyat

**History.** O'tgan har so'rov va javob yozib boriladi. Bu ilova xaritasining (39-dars) va dalilning manbai. WSTG-INFO-06 testerga proxy bilan yurib, parametr va header'larni yozib borishni tavsiya qiladi.

**Breakpoint.** So'rov serverga ketishidan yoki javob brauzerga yetishidan oldin to'xtatiladi va o'zgartiriladi. ZAP hujjati aynan klient tomondagi validatsiyani chetlab, server nima qilishini tekshirish uchun ekanini yozadi.

**Qayta yuborish (replay).** Tarixdagi so'rov olinadi, bitta narsa o'zgartiriladi (ID, rol, header, qiymat) va yuboriladi. Sinov metodining yadrosi: **bitta o'zgarish, bitta kuzatuv**. Ikki narsani birga o'zgartirsangiz, javob nimadan o'zgarganini bilmaysiz.

### Passiv va faol skan

Proxy vositalari ikki xil skan qiladi. **Passiv skan** o'tayotgan xabarlarni tahlil qiladi: yetishmayotgan header, cookie atributi, javobdagi stack trace. U qo'shimcha so'rov yubormaydi. **Faol skan** o'zi yangi so'rovlar yasab yuboradi: ko'p, tez va ba'zan holatni o'zgartiradigan. Ikkinchisi RoE'da alohida kelishiladi.

## Chuqurroq: scope, takrorlash va dalil

### Scope himoyasi

Brauzer bitta sahifani ochganda CDN, analitika, xarita va shrift serverlariga ham so'rov ketadi. Ularning hammasi proxy'dan o'tadi, lekin scope'da emas. Kuzatish bir narsa, ularga sinov so'rovi yuborish boshqa narsa. ZAP'da buning uchun scope va rejimlar bor: **Safe** xavfli amallarga umuman ruxsat bermaydi, **Protected** ularni faqat scope ichidagi manzillarda bajaradi, **Standard** cheklamaydi, **ATTACK** scope'dagi yangi tugunlarni darhol faol skanlaydi. Hujjat adashib begona saytga tegmaslik uchun Protected rejimini tavsiya qiladi. Bunday cheklov vositaning sozlamasi, ruxsatning o'rnini bosmaydi.

### Metod xavfsizligi

RFC 9110 `GET`, `HEAD`, `OPTIONS` va `TRACE` ni **safe** deb belgilaydi: klient holat o'zgarishini so'ramaydi. Bu klient niyati haqidagi ta'rif, server kafolati emas: yomon yozilgan ilovada `GET` ham o'chirishi mumkin. `POST`, `PATCH`, `DELETE` ni qayta yuborishdan oldin o'ylang: nima yaratiladi, kimga xabar ketadi, qaytarib bo'ladimi. Test tenant'i va test ma'lumoti shu uchun kerak.

### Sessiya va avtomatik o'zgarishlar

Qayta yuborilgan so'rovdagi token muddati tugagan bo'lsa, `401` olasiz va bu "himoya ishlayapti" degan noto'g'ri xulosaga olib kelishi mumkin. Har salbiy natijadan oldin nazorat so'rovi yuboring: o'sha sessiya bilan ruxsat etilgan resurs `200` qaytaradimi. CSRF token, nonce va imzolangan so'rovlar ishlatadigan ilovalarda qayta yuborish oqimi qiyinroq: tokenni yangilash kerak bo'ladi.

### Proxy tarixi maxfiy ma'lumot

History'da parollar, tokenlar va mijoz ma'lumoti ochiq turadi. Proxy sessiya fayli engagement ma'lumoti: shifrlangan diskda saqlanadi, kelishilgan muddatdan keyin o'chiriladi (8-dars). Dalilni hisobotga ko'chirishda redaksiya qilinadi.

### Sertifikat pinning va mobil ilova

Ba'zi klientlar (ko'pincha mobil ilovalar) kutilgan sertifikat yoki kalitni ichiga yozib qo'yadi va proxy CA'sini qabul qilmaydi. Bu himoyani chetlab o'tish kursga kirmaydi. Amaliy yo'l: mijozdan pinning o'chirilgan test build so'rash va buni hisobotda ko'rsatish.

### So'rov va javobni o'qish tartibi

Proxy minglab qator yig'adi, shuning uchun har qiziq so'rovni bir tartibda o'qing. So'rovda: metod va yo'l (nima qilinyapti), identifikatorlar (kimning obyekti), autentifikatsiya qanday uzatilgan (`Authorization` yoki `Cookie`), `Origin` va `Content-Type`, body'dagi maydonlar. Javobda: status, `Set-Cookie`, kesh va xavfsizlik header'lari, body'da so'ralmagan maydonlar bor-yo'qligi. Oxirgi band ko'p topiladi: UI ikki maydonni ko'rsatadi, API esa o'n ikkitasini qaytaradi.

Ikki javobni solishtirishda faqat statusga qaramang:

| Belgi | Nima demoqchi bo'lishi mumkin |
|---|---|
| status bir xil, uzunlik boshqa | ma'lumot yoki xato matni farqi |
| `200` va body'da xato | ilova HTTP statusdan foydalanmaydi |
| javob vaqti barqaror farq qiladi | serverda boshqa kod yo'li |
| `302` login sahifasiga | autentifikatsiya yo'qolgan, "himoya ishladi" emas |
| `403` oldingi qatlamdan | WAF yoki gateway rad etgan, ilova sinalmagan |

Oxirgi qator muhim tuzoq: WAF bloklagan so'rov ilovada nuqson yo'qligini ko'rsatmaydi. Hisobotda qaysi qatlam javob bergani yoziladi va mijoz bilan test muhitida WAF'siz sinash kelishilishi mumkin.

### Sinov jurnali bilan birga yuritish

History o'z-o'zidan dalil emas: unda niyat yozilmagan. Har muhim sinov uchun jurnalga bir qator qo'shing: vaqt, WSTG ID, o'zgartirilgan narsa, kutilgan va olingan natija, proxy yozuvi raqami. Masalan "ATHZ-04, `vehicles/{id}` begona tenant, kutilgan 404, olingan 404, `r4`". Bir hafta o'tib retest yoki mijoz savoli kelganda shu qator so'rovni topib beradi.

### Qayta tiklanuvchanlik

Topilmani boshqa odam takrorlay olishi kerak. Buning uchun akkaunt roli, boshlang'ich holat (qaysi obyekt mavjud bo'lishi kerak), bitta so'rov va kutilgan farq yoziladi. "Proxy'da o'zgartirdim va chiqdi" degan izoh yetmaydi. Holatni o'zgartirgan sinovdan keyin test ma'lumotini qaytaring va qaytarib bo'lmagan narsalar ro'yxatini mijozga bering.

### Proxy ishlamaganda

Sinovning boshida ko'p vaqt "so'rov ko'rinmayapti" muammosiga ketadi va noto'g'ri xulosaga olib kelishi mumkin. Tartib bilan tekshiring: klient haqiqatan proxy manzilidan foydalanyaptimi; CA aynan shu brauzer profiliga o'rnatilganmi va muddati o'tmaganmi; ilova ayrim so'rovlarni proxy'ni chetlab yuboradimi (ba'zi mobil va desktop klientlar tizim sozlamasini e'tiborsiz qoldiradi); trafik HTTP emasmi. WebSocket ochilgandan keyin xabarlar alohida ko'rinadi va ularni ham inventarga kiritish kerak.

Muhimi: proxy'da hech narsa ko'rinmasa, bu "ilova so'rov yubormayapti" degani emas. Sinalmagan kanal hisobotda shunday yoziladi.

## Misol: tarix, replay va iz

> **Ta'lim maqsadida.** So'rovlarni kuzatib qayta yuborish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriyadagi `lab.web.proxy()` haqiqiy proxy emas: TLS, brauzer va tarmoq yo'q, u `request()` chaqiruvlarining tarixini saqlaydi. Lekin ishlash mantig'i bir xil: tarix, filtrlash, bitta so'rovni o'zgartirib qayta yuborish. Alfa dispetcheri sifatida ikki so'rov yuboramiz, keyin bittasida mashina ID'sini beta tenant'nikiga almashtiramiz va sessiyasiz ham sinaymiz.

```pt run
const lab = pt.lab();
const web = lab.web;
web.request({ url: "/api/v1/vehicles/veh-101", as: "alfa-disp" });
web.request({ url: "/api/v1/trips", as: "alfa-disp" });
const first = web.proxy().history({ path: "/vehicles/" })[0];
const other = web.proxy().replay(first.id, { url: "https://api.avtopark.test/api/v1/vehicles/veh-201" });
const anon = web.proxy().replay(first.id, { as: "anon" });
console.log("nazorat:", first.status, "| begona ID:", other.status, "| sessiyasiz:", anon.status);
web.proxy().print(4);
console.log("topilmalar:", web.findings().map((f: any) => f.id).join(", ") || "yo'q");
```

```text
nazorat: 200 | begona ID: 404 | sessiyasiz: 401
 id | kim       | method | url                                       | status
----+-----------+--------+-------------------------------------------+--------
 r2 | alfa-disp | GET    | api.avtopark.test/api/v1/vehicles/veh-101 | 200
 r3 | alfa-disp | GET    | api.avtopark.test/api/v1/trips            | 200
 r4 | alfa-disp | GET    | api.avtopark.test/api/v1/vehicles/veh-201 | 404
 r5 | anon      | GET    | api.avtopark.test/api/v1/vehicles/veh-101 | 401
topilmalar: WEB-cookie, WEB-hsts
```

Natijani o'qish: `r1` avtomatik login (oxirgi to'rt yozuvga kirmagan), `r2` nazorat so'rovi. Begona tenant mashinasi `404`, sessiyasiz so'rov `401`: bu endpoint'da nazorat ishlayapti. Bu "topilmadi" natijasi ham dalil: akkaunt, ID va status yozib olinadi. Topilmalar ro'yxati bo'sh emasligiga e'tibor bering: `WEB-cookie` va `WEB-hsts` kabi yozuvlar passiv kuzatuvdan chiqadi, ya'ni javob header'larini o'qishning o'zidan. Ularni 41-darsda ko'ramiz. Hisob-fakturalarda ID almashtirish boshqacha tugaydi (42-dars).

Endi so'rovga o'zimizning belgimizni qo'shib, himoyachi logida nima ko'rinishini tekshiramiz.

```pt run
const lab = pt.lab();
const web = lab.web;
web.request({ url: "/api/v1/vehicles", as: "alfa-disp", headers: { "User-Agent": "avtopark-pentest-2026" } });
const rec = web.proxy().history({ path: "/vehicles" })[0];
web.proxy().replay(rec.id);
pt.table(lab.eng.events({ source: "web" }).map((e: any) => ({
  id: e.data.id, method: e.data.method, path: e.data.path, status: e.data.status, agent: e.data.userAgent,
})));
```

```text
 id | method | path               | status | agent
----+--------+--------------------+--------+-----------------------
 r1 | POST   | /api/v1/auth/login | 200    | lab-proxy/1.0
 r2 | GET    | /api/v1/vehicles   | 200    | avtopark-pentest-2026
 r3 | GET    | /api/v1/vehicles   | 200    | avtopark-pentest-2026
```

Qayta yuborish logda alohida yozuv: server uchun u yangi so'rov. `User-Agent` bilan engagement belgisini qo'yish mijozga sinov trafigini ajratishda yordam beradi (agar RoE shunday desa). Bu belgi ishonch manbai emas: uni istalgan odam yoza oladi, shuning uchun himoyachi manba manzili va vaqt oynasi bilan birga tekshiradi. Login so'rovida standart `lab-proxy/1.0` qolganiga qarang: belgi faqat o'zingiz qo'shgan so'rovlarda bo'ladi.

### Mashq: dalilni redaksiya qilish

Proxy yozuvi hisobotga kirishidan oldin maxfiy qiymatlar yashiriladi. Starter faqat bitta header'ni, faqat kichik harfda yashiradi.

```pt run
type Obj = Record<string, unknown>;

function redact(headers: Obj, body: Obj) {
  // TODO: barcha maxfiy header va maydonlarni yashiring
  const h = { ...headers };
  if (h.authorization) h.authorization = "[yashirildi]";
  return { headers: h, body };
}

console.log(JSON.stringify(redact({ authorization: "Bearer s-1", "user-agent": "lab" }, { email: "a@alfa.example.test", password: "x" })));
```

```pt test
const H = "[yashirildi]";
check("Authorization istalgan registrda", () => redact({ Authorization: "Bearer s-9" }, {}).headers.Authorization === H);
check("Cookie va Set-Cookie", () => { const r = redact({ Cookie: "sid=s-2", "set-cookie": "sid=s-3" }, {}); return r.headers.Cookie === H && r.headers["set-cookie"] === H; });
check("body'dagi parol va token", () => { const r = redact({}, { password: "p", token: "t", passwordHash: "h" }); return r.body.password === H && r.body.token === H && r.body.passwordHash === H; });
check("boshqa maydonlar saqlanadi", () => { const r = redact({ "user-agent": "lab" }, { email: "d@beta.example.test" }); return r.headers["user-agent"] === "lab" && r.body.email === "d@beta.example.test"; });
check("asl obyekt o'zgarmaydi", () => { const h = { cookie: "sid=s-4" }; const b = { password: "p" }; redact(h, b); return h.cookie === "sid=s-4" && b.password === "p"; });
```

## Qachon qo'llamaslik kerak

**Production'da faol skan.** Ko'p so'rov xizmatni sekinlashtirishi, forma yuborishlari esa real yozuv, email yoki to'lov yaratishi mumkin. Sinov muhiti yo'q bo'lsa, qo'lda va bittalab sinang.

**Kundalik brauzerda.** Proxy CA'si o'rnatilgan shaxsiy brauzer sizning barcha trafikingizni proxy tarixiga yozadi va CA kaliti sizib chiqsa hamma saytlarda taqlidga yo'l ochadi.

**Begona tarmoq va begona foydalanuvchi trafigi.** Intercepting proxy o'zingizning test klientingiz uchun. Boshqalarning trafigini yo'naltirib o'qish sinov emas va huquqbuzarlik.

**Vosita natijasini topilma deb ko'rsatish.** Passiv skan "header yo'q" deydi, faol skan "shubhali javob" deydi. Ikkalasi ham qo'lda tasdiqlanmaguncha signal (35-dars).

## Himoyachi nuqtai nazaridan

Server tomonda proxy orqali kelgan so'rov oddiy so'rovdan farq qilmaydi: uni aniqlashga tayanib bo'lmaydi. Aniqlanadigan narsa xatti-harakat: bir akkauntdan g'ayritabiiy ketma-ketlik, begona ID'larga `404` va `403` to'lqini, hujjatda yo'q endpoint'lar, klient yubora olmaydigan qiymatlar (manfiy masofa, ortiqcha `role` maydoni). Har biriga server tomonda rad etish sababi bilan log yozing.

Asosiy tuzatish tamoyili: klientdan kelgan hamma narsa ishonchsiz. Validatsiya, avtorizatsiya va narx hisoblash serverda. Ilova o'z API'sida klient tekshiruvini takrorlasa, proxy orqali topiladigan sinf zaifliklarining katta qismi yo'qoladi.

Retest'da proxy'ning foydasi yana ko'rinadi: saqlangan so'rov yangi sessiya bilan qayta yuboriladi va javob oldingi dalil bilan yonma-yon qo'yiladi. Eski tokenni ishlatmang, aks holda `401` ni tuzatish deb o'qiysiz. Tuzatish tekshirilgach, nazorat so'rovi ham yuboriladi: ruxsat etilgan foydalanuvchi uchun funksiya ishlashda davom etishi kerak.

## Xulosa

- Intercepting proxy ikki TLS ulanish ochadi; uning CA'si faqat test profiliga o'rnatiladi va keyin o'chiriladi.
- Sinov usuli: history, breakpoint va bitta o'zgarishli replay; har salbiy natijaga nazorat so'rovi.
- Brauzerdagi cheklov server nazorati emas.
- Faol skan va yozuvchi so'rovni qayta yuborish alohida ehtiyot va ruxsat talab qiladi; scope rejimini yoqing.
- History maxfiy ma'lumot: hisobotga faqat redaksiya qilingan minimal dalil kiradi.
