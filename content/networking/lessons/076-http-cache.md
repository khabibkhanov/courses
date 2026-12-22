---
n: 76
slug: http-cache
title: "HTTP caching: Cache-Control, ETag va revalidation"
summary: "HTTP kesh qanday qaror qiladi: javob qancha vaqt yangi (fresh) hisoblanadi (max-age, s-maxage, Expires, Age), eskirganda uni qanday tekshiradi (ETag, Last-Modified, If-None-Match, 304), no-cache bilan no-store farqi, private va public, Vary kesh kaliti sifatida, stale-while-revalidate va stale-if-error. Real curl -v chiqishlari, kesh siyosatlarini taqqoslovchi model va Cache-Control parser bilan qaror funksiyasini yozish mashqi."
duration: 55
sources:
  - id: rfc9111
    note: "3.5 (Authorization bilan so'rovlar), 4.1 (Vary va kesh kaliti), 4.2, 4.2.1, 4.2.2, 4.2.3 (freshness, heuristic, age), 4.3.4 (304 bilan saqlangan javobni yangilash), 4.4 (unsafe metoddan keyin invalidation), 5.1 (Age), 5.2.2 (no-cache, no-store, private, must-revalidate, s-maxage)"
  - id: rfc9110
    note: "8.8.3 va 8.8.3.2 (ETag, strong va weak taqqoslash), 13.1.2 (If-None-Match, weak taqqoslash), Last-Modified va If-Modified-Since, 304 Not Modified"
  - id: rfc5861
    note: "3 (stale-while-revalidate), 4 (stale-if-error: 500, 502, 503, 504 xatolarida eskirgan javobni berish)"
  - id: rfc8246
    note: "Cache-Control: immutable kengaytmasi"
quiz:
  - q: "Statik `app.3f9c1a.js` fayli nomida kontent xeshi bor va hech qachon o'zgarmaydi. Qaysi `Cache-Control` mantiqli?"
    options:
      - "`no-cache`: har safar originda tekshiriladi"
      - "`no-store`: hech qanday keshga saqlanmaydi"
      - "`private, max-age=0`: brauzer qayta tekshiradi"
      - "`public, max-age=31536000, immutable`"
    answer: 3
    explain: "Nomi xeshdan iborat fayl o'zgarmaydi, o'zgarsa yangi URL bo'ladi, shuning uchun uzoq max-age xavfsiz. immutable (RFC 8246) yangi muddat ichida klientga shartli so'rov yubormaslikni aytadi. no-cache va no-store keraksiz tekshiruv yoki saqlamaslik beradi, max-age=0 esa har safar revalidation talab qiladi."
  - q: "`GET /api/price` javobida `Cache-Control: no-cache` va `ETag: \"v7\"` bor. Kesh ikkinchi so'rovda nima qiladi?"
    options:
      - "Javobni umuman saqlamaydi va ikkinchi so'rovda body'ni originning o'zidan oladi"
      - "Saqlaydi, lekin ishlatishdan oldin har safar `If-None-Match` bilan originda tekshiradi"
      - "Saqlaydi va bir soat davomida originga so'rov yubormasdan shu nusxani beraveradi"
      - "Faqat brauzerda saqlaydi: CDN va proxy `no-cache` javobni hech qachon saqlamaydi"
    answer: 1
    explain: "no-cache 'saqlama' degani emas: u saqlangan javobni har safar originda tekshirmasdan ishlatmaslikni bildiradi. Tekshiruv ETag bilan arzon: body o'tmaydi. Saqlamaslik uchun no-store kerak. Darsdagi curl chiqishida shartli so'rovga server 304 qaytardi."
  - q: "Foydalanuvchining shaxsiy `GET /api/me` javobi CDN keshida boshqa foydalanuvchiga berildi. Eng ishonchli to'g'rilash qaysi?"
    options:
      - "`Cache-Control: private` yoki `no-store` qo'yib, CDN'ni ham shunga sozlash"
      - "`Cache-Control: public, max-age=60` qo'yib, saqlanish muddatini qisqartirish"
      - "`Vary: Accept` qo'yib, har foydalanuvchi javobini CDN keshida alohida saqlash"
      - "`Expires` header'ini olib tashlab, CDN javobni keshlamaydigan holatga keltirish"
    answer: 0
    explain: "private shared cache (CDN, reverse proxy) javobni saqlashini taqiqlaydi, brauzer keshi esa saqlashi mumkin. Haqiqatan sezgir ma'lumot uchun no-store. public aksincha, keshlashga ruxsat beradi. Vary: Accept faqat Accept bo'yicha ajratadi, foydalanuvchini emas. RFC 9111 3.5 ham Authorization bilan kelgan javoblar uchun shared cache cheklovlarini qo'yadi."
  - q: "Javobda `Cache-Control: max-age=60`, `Date` 10:00:00, kesh javobni 10:00:00 da olgan. 10:01:00 da (age 60 s) so'rov keldi. Kesh nima qiladi?"
    options:
      - "Hali yangi deb beradi: age `max-age` ga teng bo'lsa, muddat tugamagan hisoblanadi"
      - "Javobni tashlab yuboradi va validator bo'lsa ham to'liq javobni qaytadan so'raydi"
      - "Eskirgan deb revalidation qiladi: yangilik uchun 60 > 60 bo'lishi kerak edi"
      - "`stale-while-revalidate` qo'llab, eski javobni beradi va fonda yangilab qo'yadi"
    answer: 2
    explain: "RFC 9111 4.2: javob yangi bo'lishi uchun lifetime age'dan qat'iy katta bo'lishi kerak. Age 60 da 60 > 60 yolg'on, demak eskirgan. Keyingi qadam validator'ga bog'liq: ETag/Last-Modified bo'lsa 304 olish mumkin, bo'lmasa to'liq javob. stale-while-revalidate faqat shu direktiva yuborilgan bo'lsa ishlaydi."
  - q: "Server `Vary: Accept-Language` bilan `/feed` ni qaytaradi. Kesh bir mijoz `uz` uchun saqlagan javobni `ru` so'ragan mijozga bera oladimi?"
    options:
      - "Ha: URL bir xil, kesh kaliti esa faqat URL va metoddan iborat bo'ladi"
      - "Ha, `max-age` tugamagan bo'lsa: `Vary` faqat eskirgan javobga qo'llanadi"
      - "Yo'q: `Accept-Language` farqi sabab kesh originga so'rov yuboradi"
      - "CDN bera oladi, brauzer keshi esa yo'q: `Vary` faqat private keshga tegishli"
    answer: 2
    explain: "Vary kesh kalitini kengaytiradi: URL bilan birga nomlangan so'rov header'lari qiymati mos bo'lishi kerak (RFC 9111 4.1). Aks holda javob mos kelmaydi. Vary'ni unutish esa teskari xavf: bir tilda saqlangan javob boshqalarga ham beriladi."
  - q: "`/api/feed`: `Cache-Control: max-age=60, stale-while-revalidate=30`. Javob 75 soniya oldin olingan va origin hozir sekin (2 s). Mijoz so'rov yubordi. Nima bo'ladi?"
    options:
      - "Mijoz 2 soniya kutadi: javob eskirgan, origin javobisiz berib bo'lmaydi"
      - "Eskirgan javob darhol beriladi va fonda yangilanadi, chunki 75 < 60 + 30"
      - "Kesh `504` qaytaradi: javob eskirgan va origin belgilangan vaqtda javob bermadi"
      - "Kesh nusxani o'chirib, yangisini so'raydi: 30 soniyalik oyna allaqachon tugagan"
    answer: 1
    explain: "RFC 5861: max-age tugagandan keyin stale-while-revalidate oynasi ichida (60 + 30 = 90 s gacha) kesh eskirgan javobni kutmasdan berishi va fonda tekshirishi mumkin. 90 soniyadan keyin esa javob 'haqiqatan eskirgan' va so'rov originni kutadi. Qiymat: kechikish yo'q, narxi: 90 soniyagacha eskirgan ma'lumot."
  - q: "Origin 503 qaytarmoqda, kesh esa 10 daqiqa oldin saqlagan javob (`max-age=60, stale-if-error=1200`) bor. Kesh nima qila oladi?"
    options:
      - "503'ni mijozga uzatadi: `max-age` tugagan nusxani berish mumkin emas"
      - "Origin tiklanguncha so'rovni ushlab turadi va `304` kelishini kutadi"
      - "Nusxani cheksiz beradi: `stale-if-error` muddatni umuman olib tashlaydi"
      - "Eskirgan nusxani bera oladi: `stale-if-error` ko'rsatgan oyna hali tugamagan"
    answer: 3
    explain: "RFC 5861 stale-if-error: xato holatida eskirgan javobni berishga ruxsat, eskirish chegarasi direktiva qiymati bilan belgilanadi. Javob 600 s oldin saqlangan, u max-age'dan 540 s eskirgan, bu 1200 s chegaradan kichik. Abadiy emas: chegaradan keyin kesh 503 uzatadi."
task:
  title: "Cache-Control parser va kesh qarori"
  lang: ts
  prompt: |
    Ikki funksiya yozing.

    1. `parseCacheControl(value)` - `Cache-Control` qiymatini lug'atga aylantirsin. Direktiva nomlari kichik harfga o'tkaziladi; qiymatsiz direktiva (`public`) `true`, qiymatlisi (`max-age=60`) satr (`"60"`) bo'ladi. Qo'shtirnoqli qiymat (`private="set-cookie, x"`) qo'shtirnoqsiz, ichidagi vergul bilan birga qaytariladi.

    2. `decide(entry, shared)` - saqlangan javob uchun kesh qarorini qaytarsin. `entry = { cacheControl, expiresIn?, ageSec }` (`expiresIn` - `Expires` minus `Date`, soniyalarda; `ageSec` - joriy age). `shared` - umumiy kesh (CDN, proxy) bo'lsa `true`, shaxsiy (brauzer) bo'lsa `false`. Qaror:

       - `"bypass"`: javob `no-store` bo'lsa yoki umumiy keshda `private` bo'lsa (saqlanmaydi);
       - `"revalidate"`: `no-cache` bo'lsa, yoki javob eskirgan va stale-while-revalidate oynasidan tashqarida;
       - `"hit"`: javob yangi (`lifetime > ageSec`);
       - `"stale-while-revalidate"`: javob eskirgan, lekin `ageSec < lifetime + stale-while-revalidate`.

       `lifetime` aniqlash tartibi: umumiy keshda `s-maxage`, keyin `max-age`, keyin `expiresIn`, aks holda 0. Raqam bo'lmagan `max-age` (`max-age=abc`) yaroqsiz va javobni eskirgan deb hisoblaydi (lifetime 0).
  starter: |
    type Directives = Record<string, string | true>;

    function parseCacheControl(value: string): Directives {
      // TODO: direktivalarni vergul bo'yicha ajrating (qo'shtirnoq ichidagi vergulga e'tibor bering).
      return {};
    }

    type Entry = { cacheControl: string; expiresIn?: number; ageSec: number };
    type Decision = "bypass" | "hit" | "revalidate" | "stale-while-revalidate";

    function decide(entry: Entry, shared: boolean): Decision {
      // TODO: no-store/private, no-cache, lifetime va stale-while-revalidate qoidalarini qo'llang.
      return "revalidate";
    }

    console.log(parseCacheControl('Public, MAX-AGE=60, private="set-cookie, x"'));
    console.log(decide({ cacheControl: "max-age=60", ageSec: 30 }, true));
    console.log(decide({ cacheControl: "max-age=60, stale-while-revalidate=30", ageSec: 75 }, true));
  solution: |
    type Directives = Record<string, string | true>;

    function parseCacheControl(value: string): Directives {
      const out: Directives = {};
      const re = /([A-Za-z0-9_-]+)\s*(?:=\s*("(?:[^"\\]|\\.)*"|[^,]*))?/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(value))) {
        const name = m[1].toLowerCase();
        let v: string | true = true;
        if (m[2] !== undefined) {
          v = m[2].trim();
          if (v.startsWith('"') && v.endsWith('"') && v.length >= 2) v = v.slice(1, -1);
        }
        if (!(name in out)) out[name] = v;
        if (re.lastIndex === m.index) re.lastIndex++;
      }
      return out;
    }

    type Entry = { cacheControl: string; expiresIn?: number; ageSec: number };
    type Decision = "bypass" | "hit" | "revalidate" | "stale-while-revalidate";

    function seconds(v: string | true | undefined): number | undefined {
      if (typeof v !== "string" || !/^\d+$/.test(v)) return undefined;
      return Number(v);
    }

    function decide(entry: Entry, shared: boolean): Decision {
      const cc = parseCacheControl(entry.cacheControl);
      if ("no-store" in cc) return "bypass";
      if (shared && "private" in cc) return "bypass";
      if ("no-cache" in cc) return "revalidate";
      let lifetime = 0;
      if (shared && "s-maxage" in cc) lifetime = seconds(cc["s-maxage"]) ?? 0;
      else if ("max-age" in cc) lifetime = seconds(cc["max-age"]) ?? 0;
      else if (entry.expiresIn !== undefined) lifetime = Math.max(0, entry.expiresIn);
      if (lifetime > entry.ageSec) return "hit";
      const swr = seconds(cc["stale-while-revalidate"]) ?? 0;
      if (swr > 0 && entry.ageSec < lifetime + swr) return "stale-while-revalidate";
      return "revalidate";
    }

    console.log(parseCacheControl('Public, MAX-AGE=60, private="set-cookie, x"'));
    console.log(decide({ cacheControl: "max-age=60", ageSec: 30 }, true));
    console.log(decide({ cacheControl: "max-age=60, stale-while-revalidate=30", ageSec: 75 }, true));
  solutionNotes: |
    - Parser regex bilan ishlaydi: nom, ixtiyoriy `=`, keyin qo'shtirnoqli satr (ichida vergul bo'lishi mumkin) yoki vergulgacha bo'lgan matn. Nomlarni kichik harfga o'tkazing: direktiva nomlari harfga sezgir emas. Takroriy direktivada birinchisini oling.
    - Qarorlar tartibi muhim: avval `no-store` va umumiy keshda `private` (saqlash umuman yo'q), keyin `no-cache` (saqlanadi, lekin har safar tekshiriladi), keyin yangilik.
    - Lifetime tartibi RFC 9111 4.2.1 dagidek: umumiy keshda `s-maxage`, keyin `max-age`, keyin `Expires - Date`. Yaroqsiz `max-age` eskirgan hisoblanadi.
    - Yangilik sharti qat'iy katta: `lifetime > age`, shuning uchun age 60 da `max-age=60` javob eskirgan. `stale-while-revalidate` oynasi `lifetime` dan keyin boshlanadi va `lifetime + swr` da tugaydi.
  checklist:
    - "Direktiva nomlari kichik harfga o'tadi; qiymatsiz direktiva true, qiymatlisi satr, qo'shtirnoq ichidagi vergul saqlanadi"
    - "no-store va umumiy keshda private saqlamaslikka olib keladi, no-cache doim revalidation"
    - "Lifetime tartibi: s-maxage (shared), max-age, Expires - Date"
    - "Yangilik sharti lifetime > age (teng bo'lsa eskirgan), yaroqsiz max-age eskirgan hisoblanadi"
    - "stale-while-revalidate oynasi lifetime dan keyin boshlanadi"
---

## Muammo

Yangi versiyani deploy qildingiz, lekin foydalanuvchilarning bir qismi hali eski `app.js` ni ishlatyapti, boshqalari yangisini ko'ryapti: bir sahifada eski JavaScript yangi API bilan gaplashmoqchi bo'lib xato beradi. Boshqa servisda `GET /api/price` har soniyada yuzlab marta ma'lumotlar bazasiga boradi, chunki hech kim javobni keshlamaydi. Uchinchisida esa ancha jiddiy narsa: bitta foydalanuvchining `GET /api/me` javobi CDN keshida qolib, boshqasiga berilib ketdi.

Uchala holat bitta savol: **javobni kim, qancha vaqt saqlaydi va eskirganini qanday tekshiradi?** HTTP'da bu savolga javob server header'lari bilan beriladi, kesh esa har qatlamda bo'lishi mumkin: brauzer, reverse proxy, CDN (94-dars). Bu darsda kesh qarorining mexanizmini (RFC 9111) o'rganamiz: javob qachon "yangi", eskirganda qanday tekshiriladi (revalidation), qaysi direktiva nimani anglatadi va o'lchovda qanday ko'rinadi. Metodlarning kesh xossalari 73-darsda, `Vary` va kelishuv ham u yerda tilga olingan.

## Asosiy g'oya

### Kesh turlari va kalit

Shaxsiy (private) kesh bitta foydalanuvchiga xizmat qiladi (brauzer keshi), umumiy (shared) kesh ko'p foydalanuvchiga (CDN, reverse proxy). Farq muhim: shaxsiy ma'lumotni umumiy kesh boshqasiga berib yubormasligi kerak. Kesh javobni **kalit** bo'yicha saqlaydi: metod va maqsad URL, hamda `Vary` da sanalgan so'rov header'lari. Amalda deyarli faqat `GET` va `HEAD` javoblari keshlanadi.

### Yangilik (freshness)

Javob "yangi" bo'lsa, kesh uni originga so'ramasdan beradi. Qoida oddiy: `freshness_lifetime > current_age`. Lifetime ni server aytadi:

1. umumiy keshda `Cache-Control: s-maxage=N` bo'lsa, shu;
2. aks holda `Cache-Control: max-age=N`;
3. aks holda `Expires` minus `Date`;
4. hech biri yo'q bo'lsa, kesh evristika ishlatishi mumkin (4.2.2): `Last-Modified` bo'lsa, undan beri o'tgan vaqtning bir qismi, odatiy misol 10%.

Age esa javob originda yaratilgandan yoki tekshirilgandan beri o'tgan vaqt. Oraliq keshlar uni `Age` header'ida bildiradi: bu javob keshda oldin qancha turgani va yo'lda qancha ketgani. Yangilik muddati tugagach javob "eskirgan" (stale), lekin tashlanmaydi: uni tekshirib, hali yaroqli bo'lsa qayta ishlatish mumkin.

### Revalidation: ETag, Last-Modified va 304

Eskirgan javobni tekshirish uchun kesh originga **shartli** so'rov yuboradi. Server javobda validator beradi: `ETag` (resurs versiyasini bildiruvchi noaniq belgi, masalan `"v7"`) yoki `Last-Modified` (sana). Kesh keyingi so'rovda `If-None-Match: "v7"` yoki `If-Modified-Since: <sana>` yuboradi. Resurs o'zgarmagan bo'lsa, server **body'siz** `304 Not Modified` qaytaradi va kesh saqlangan javobni qayta ishlatadi (header'larini 304 dagilar bilan yangilab). O'zgargan bo'lsa to'liq `200`. Shunday qilib, revalidation hajmni tejaydi (body o'tmaydi), lekin kechikishni emas: baribir bir RTT ketadi.

### Direktivalar: no-cache, no-store, private, public

Eng ko'p adashtiriladigan joy:

| Direktiva | Ma'nosi |
|---|---|
| `max-age=N` | N soniya yangi hisoblanadi |
| `s-maxage=N` | umumiy keshlar uchun `max-age` o'rniga (va u eskirgach majburiy revalidation) |
| `no-cache` | saqlash mumkin, lekin har ishlatishdan oldin originda tekshirilishi shart |
| `no-store` | umuman saqlamang (so'rov va javobni) |
| `private` | umumiy kesh saqlamasin, brauzer saqlashi mumkin |
| `public` | umumiy kesh ham saqlashi mumkin (masalan Authorization bilan kelgan javobda) |
| `must-revalidate` | eskirgach tekshirmasdan ishlatilmasin (originga yetib bo'lmasa kesh xato beradi) |
| `immutable` | yangilik muddati ichida o'zgarmaydi: qayta yuklashda ham shartli so'rov kerak emas (RFC 8246) |

`no-cache` nomi chalg'itadi: u "keshlama" degani emas, "tekshirmay ishlatma" degani. Keshlamaslik uchun `no-store`. Ikkalasi ham kesh siyosati: maxfiylik kafolati emas (RFC 9111 5.2.2.5).

## Chuqurroq: age, ETag, Vary, eskirgan javob

### Age hisoblash

Kesh javobning yoshini ikki usulda baholaydi va kattasini oladi: `apparent_age = max(0, response_time - date_value)` (soat sinxron bo'lsa) va `corrected_age_value = age_value + response_delay`. Joriy yosh bunga keshda turgan vaqtni qo'shadi: `current_age = corrected_initial_age + resident_time`. CDN javobni 40 soniya saqlab turgan bo'lsa va originda keshlanmagan bo'lsa, mijoz `Age: 40` ko'radi. `max-age=60` bilan bu javob yana 20 soniya yangi. Brauzer keshi esa `Age` ni ham hisobga oladi, shuning uchun CDN'dan olingan javob brauzerda to'liq `max-age` bermaydi.

### ETag: strong va weak

ETag ikki xil bo'ladi: kuchli (`"v7"`, bayt-bayt bir xil) va zaif (`W/"v7"`, semantik ekvivalent). `If-None-Match` zaif taqqoslashni ishlatadi (`W/"1"` va `"1"` mos keladi), chunki zaif ETag ham kesh tekshiruvi uchun yaroqli. Kuchli taqqoslash esa `If-Match` kabi yozish shartlarida kerak. ETag opaque: kesh uning ichini tushunmaydi, faqat qiymatni qaytarib yuboradi. Server uni kontent xeshidan, versiya raqamidan yoki `updated_at` dan hosil qilishi mumkin. `Last-Modified` bir soniya aniqlikda, shuning uchun bir soniyada o'zgargan resursda ETag ishonchliroq.

304 qaytganda kesh saqlangan javobning header'larini 304 dagilar bilan almashtiradi (4.3.4): shuning uchun server 304 da ham yangi `Cache-Control` (va `ETag`) yuborishi kerak, aks holda eski qoidalar qoladi. Mana shu sababli darsdagi serverimiz `304` da `ETag` va `Cache-Control` ni qaytaradi.

### Vary: kesh kaliti

`Vary: Accept-Language` degani: javob shu so'rov header'iga bog'liq. Saqlangan javob faqat nomlangan header'lar qiymati bir xil bo'lgan so'rovga mos keladi (4.1); `Vary: *` esa hech qachon mos kelmaydi. `Vary` ni unutsangiz, kesh bir foydalanuvchining tilidagi javobni boshqasiga bera oladi. Ortiqcha `Vary` (masalan `Vary: Cookie` yoki `User-Agent`) esa kalitni juda mayda bo'laklarga ajratadi va hit ulushi pasayadi.

### Eskirgan javobni ishlatish: RFC 5861

Ikki kengaytma eskirgan javobni boshqarilgan tarzda ishlatishga imkon beradi. `stale-while-revalidate=N` (3): max-age tugagandan keyingi N soniya ichida kesh eskirgan javobni kutmasdan berishi va fonda tekshirishi mumkin. Oyna ichida so'rov bo'lmasa, fon tekshiruvi ham bo'lmaydi: oyna tugagach navbatdagi so'rov originni kutadi. `stale-if-error=N` (4): origin 500, 502, 503 yoki 504 qaytarsa (yoki yetib bo'lmasa), kesh eskirgan javobni N soniyagacha berishi mumkin. Birinchisi kechikishni yashiradi, ikkinchisi origin nosozligini.

### Invalidation

Unsafe metod (`PUT`, `POST`, `DELETE`) muvaffaqiyatli javob olganda, o'sha so'rov o'tgan keshlar maqsad URL'ning saqlangan javoblarini bekor qilishi shart (4.4). Bu faqat shu so'rov yo'lidagi keshlarni qamraydi: boshqa CDN tuguni eski nusxani ushlab turaveradi. Shuning uchun asosiy usul invalidation emas, to'g'ri `max-age` va hash'langan URL'lar.

## Misol: real so'rovlar va kesh modeli

Quyidagi `curl -sv` chiqishlari shu mashinadagi lokal Node.js serveridan (`Date`, `User-Agent`, `Host`, `Keep-Alive` va `Connection` qatorlari qisqartirilgan). Narx endpointi `ETag: "v7"` va `Cache-Control: no-cache` beradi.

```bash
curl -sv http://127.0.0.1:8076/api/price
curl -sv -H 'If-None-Match: "v7"' http://127.0.0.1:8076/api/price
curl -sv -H 'If-None-Match: "v6"' http://127.0.0.1:8076/api/price
```

```text
> GET /api/price HTTP/1.1
< HTTP/1.1 200 OK
< Content-Type: application/json
< ETag: "v7"
< Cache-Control: no-cache
< Content-Length: 26
---
> GET /api/price HTTP/1.1
> If-None-Match: "v7"
< HTTP/1.1 304 Not Modified
< ETag: "v7"
< Cache-Control: no-cache
---
> GET /api/price HTTP/1.1
> If-None-Match: "v6"
< HTTP/1.1 200 OK
< Content-Type: application/json
< ETag: "v7"
< Cache-Control: no-cache
< Content-Length: 26
```

(`---` buyruqlar chiqishini ajratadi.) Birinchi so'rovda server `ETag` beradi. Ikkinchisida klient `If-None-Match: "v7"` yubordi: server `304` qaytardi, body yo'q. Uchinchisida klientda eski versiya `"v6"` bor edi, ETag mos kelmadi va server to'liq `200` yubordi. Hajmi: `-w '%{size_header} %{size_download}'` bilan 200 da header 192 bayt va body 26 bayt, 304 da header 150 bayt va body 0. Bu mayda javobda farq kichik, katta JSON yoki fayl uchun esa 304 butun body'ni tejaydi.

`Last-Modified` bilan xuddi shunday, `If-Modified-Since` orqali:

```bash
curl -sv -H 'If-Modified-Since: Mon, 14 Dec 2026 08:00:00 GMT' http://127.0.0.1:8076/report.csv
curl -sv http://127.0.0.1:8076/static/app.3f9c1a.js
curl -sv http://127.0.0.1:8076/api/feed
```

```text
> GET /report.csv HTTP/1.1
> If-Modified-Since: Mon, 14 Dec 2026 08:00:00 GMT
< HTTP/1.1 304 Not Modified
< Last-Modified: Mon, 14 Dec 2026 08:00:00 GMT
---
> GET /static/app.3f9c1a.js HTTP/1.1
< HTTP/1.1 200 OK
< Content-Type: text/javascript
< Cache-Control: public, max-age=31536000, immutable
< Content-Length: 15
---
> GET /api/feed HTTP/1.1
< HTTP/1.1 200 OK
< Content-Type: application/json
< Cache-Control: max-age=60, stale-while-revalidate=30, stale-if-error=300
< Vary: Accept-Language
< Content-Length: 2
```

Hash'li statik fayl bir yil yangi hisoblanadi (`immutable`), `/api/feed` esa 60 soniya yangi, undan keyingi 30 soniya fonda yangilanadigan stale javob beriladi va origin xatosida 300 soniyagacha eskirgan nusxa xizmat qiladi, javob `Accept-Language` bo'yicha ajratiladi.

Endi shu siyosatlarni modelda solishtiramiz. Origin 75-soniyada resursni `v1` dan `v2` ga o'zgartiradi; mijoz har 10 soniyada so'rov yuboradi (0 dan 110 gacha). Origin RTT 120 ms, keshdan javob 1 ms, body 5000 bayt. Birinchi jadval `max-age=60` siyosatining har so'rovini, ikkinchisi uch siyosatning yig'indisini beradi:

```net run
type Policy = { nom: string; maxAge: number; swr: number; noCache: boolean };
const ver = (t: number) => (t < 75 ? 1 : 2);
function run(p: Policy, detail = false) {
  let entry: { v: number; at: number } | null = null;
  const c = { hit: 0, swr: 0, r304: 0, r200: 0, eskirgan: 0, ms: 0, bayt: 0 };
  const rows: object[] = [];
  for (let t = 0; t <= 110; t += 10) {
    let out = "", ms = 1, served = 0;
    const age = entry ? t - entry.at : 0;
    if (!entry) { out = "MISS 200"; ms = 120; c.r200++; c.bayt += 5000; entry = { v: ver(t), at: t }; served = entry.v; }
    else if (!p.noCache && age < p.maxAge) { out = "HIT"; c.hit++; served = entry.v; }
    else if (!p.noCache && age < p.maxAge + p.swr) { out = "HIT (stale, fon yangilash)"; c.swr++; served = entry.v; entry = { v: ver(t), at: t }; c.bayt += entry.v === served ? 0 : 5000; }
    else if (entry.v === ver(t)) { out = "REVALIDATE 304"; ms = 120; c.r304++; entry.at = t; served = entry.v; }
    else { out = "REVALIDATE 200"; ms = 120; c.r200++; c.bayt += 5000; entry = { v: ver(t), at: t }; served = entry.v; }
    if (served !== ver(t)) c.eskirgan++;
    c.ms += ms;
    rows.push({ t, age, natija: out, ko_rsatilgan: "v" + served, origin: "v" + ver(t), ms });
  }
  if (detail) net.table(rows);
  return { siyosat: p.nom, hit: c.hit + c.swr, javob_304: c.r304, javob_200: c.r200, eskirgan_javob: c.eskirgan, jami_ms: c.ms, origin_bayt: c.bayt };
}
const P: Policy[] = [
  { nom: "max-age=60", maxAge: 60, swr: 0, noCache: false },
  { nom: "no-cache + ETag", maxAge: 0, swr: 0, noCache: true },
  { nom: "max-age=60, swr=30", maxAge: 60, swr: 30, noCache: false },
];
run(P[0], true);
net.table(P.map((p) => run(p)));
```

```text
 t   | age | natija         | ko_rsatilgan | origin | ms
-----+-----+----------------+--------------+--------+-----
 0   | 0   | MISS 200       | v1           | v1     | 120
 10  | 10  | HIT            | v1           | v1     | 1
 20  | 20  | HIT            | v1           | v1     | 1
 30  | 30  | HIT            | v1           | v1     | 1
 40  | 40  | HIT            | v1           | v1     | 1
 50  | 50  | HIT            | v1           | v1     | 1
 60  | 60  | REVALIDATE 304 | v1           | v1     | 120
 70  | 10  | HIT            | v1           | v1     | 1
 80  | 20  | HIT            | v1           | v2     | 1
 90  | 30  | HIT            | v1           | v2     | 1
 100 | 40  | HIT            | v1           | v2     | 1
 110 | 50  | HIT            | v1           | v2     | 1
 siyosat            | hit | javob_304 | javob_200 | eskirgan_javob | jami_ms | origin_bayt
--------------------+-----+-----------+-----------+----------------+---------+-------------
 max-age=60         | 10  | 1         | 1         | 4              | 250     | 5000
 no-cache + ETag    | 0   | 10        | 2         | 0              | 1440    | 10000
 max-age=60, swr=30 | 11  | 0         | 1         | 4              | 131     | 5000
```

`max-age=60` jadvalida birinchi so'rov `MISS`, keyingi 5 tasi `HIT` (1 ms), `t=60` da age 60 ga yetgani uchun `REVALIDATE 304` (120 ms, body'siz). Muhim joy: origin `t=75` da o'zgardi, lekin `t=80..110` da keshdagi `v1` berilmoqda: bu 4 ta eskirgan javob. Yangilik muddati tugagunicha kesh o'zgarishni bilmaydi: bu max-age'ning narxi. `no-cache + ETag` eskirgan javob bermaydi (0), lekin 12 so'rovning 12 tasi ham 120 ms olgan (jami 1440 ms), 10 tasi 304 va 2 tasi 200. `max-age=60, swr=30` jami 131 ms: `t=60` da eskirgan javob darhol berildi, yangilash fonda o'tdi. Origin versiya yangilanishini baribir kechiktirdi (eskirgan javoblar 4 ta): `stale-while-revalidate` kechikishni yashiradi, eskirishni yo'q qilmaydi. Bu o'quv modeli: haqiqiy keshlarda tafsilotlar ko'p, ammo uch siyosat orasidagi ayirboshlash (kechikish va yangilik) shu ko'rinishda.

### Mashq: parser va qaror

`parseCacheControl` va `decide` funksiyalarini yozing. Starter har doim `{}` va `"revalidate"` qaytaradi, shuning uchun testlarning ko'pi yiqiladi.

```net run
type Directives = Record<string, string | true>;

function parseCacheControl(value: string): Directives {
  // TODO: direktivalarni vergul bo'yicha ajrating (qo'shtirnoq ichidagi vergulga e'tibor bering).
  return {};
}

type Entry = { cacheControl: string; expiresIn?: number; ageSec: number };
type Decision = "bypass" | "hit" | "revalidate" | "stale-while-revalidate";

function decide(entry: Entry, shared: boolean): Decision {
  // TODO: no-store/private, no-cache, lifetime va stale-while-revalidate qoidalarini qo'llang.
  return "revalidate";
}

console.log(parseCacheControl('Public, MAX-AGE=60, private="set-cookie, x"'));
console.log(decide({ cacheControl: "max-age=60", ageSec: 30 }, true));
console.log(decide({ cacheControl: "max-age=60, stale-while-revalidate=30", ageSec: 75 }, true));
```

```net test
check("parser: nom kichik harfda, qiymatsiz true, qo'shtirnoqli qiymat vergul bilan", () => {
  const cc = parseCacheControl('Public, MAX-AGE=60, private="set-cookie, x"');
  return cc["public"] === true && cc["max-age"] === "60" && cc["private"] === "set-cookie, x";
});
check("no-store va umumiy keshda private saqlanmaydi, shaxsiy keshda private ishlaydi", () =>
  decide({ cacheControl: "no-store, max-age=60", ageSec: 1 }, false) === "bypass" &&
  decide({ cacheControl: "private, max-age=60", ageSec: 1 }, true) === "bypass" &&
  decide({ cacheControl: "private, max-age=60", ageSec: 1 }, false) === "hit");
check("yangilik chegarasi: age 59 hit, age 60 revalidate", () =>
  decide({ cacheControl: "max-age=60", ageSec: 59 }, true) === "hit" &&
  decide({ cacheControl: "max-age=60", ageSec: 60 }, true) === "revalidate");
check("s-maxage faqat umumiy keshda max-age'dan ustun", () =>
  decide({ cacheControl: "max-age=10, s-maxage=100", ageSec: 50 }, true) === "hit" &&
  decide({ cacheControl: "max-age=10, s-maxage=100", ageSec: 50 }, false) === "revalidate");
check("no-cache har doim revalidate; Expires zaxira, max-age undan ustun", () =>
  decide({ cacheControl: "no-cache, max-age=600", ageSec: 0 }, true) === "revalidate" &&
  decide({ cacheControl: "public", expiresIn: 100, ageSec: 50 }, true) === "hit" &&
  decide({ cacheControl: "public", expiresIn: 100, ageSec: 100 }, true) === "revalidate" &&
  decide({ cacheControl: "max-age=5", expiresIn: 100, ageSec: 50 }, true) === "revalidate");
check("stale-while-revalidate oynasi va yaroqsiz max-age", () => {
  const cc = "max-age=60, stale-while-revalidate=30";
  return decide({ cacheControl: cc, ageSec: 75 }, true) === "stale-while-revalidate" &&
    decide({ cacheControl: cc, ageSec: 90 }, true) === "revalidate" &&
    decide({ cacheControl: "max-age=abc", ageSec: 1 }, true) === "revalidate";
});
```

Starter faqat `"revalidate"` qaytargani uchun `hit`, `bypass` va `stale-while-revalidate` kutgan testlar yiqiladi. Avval parserni yozing, keyin `decide` da tartibni saqlang: saqlanmaydigan holatlar, `no-cache`, lifetime, yangilik, stale oynasi.

## Qachon qo'llamaslik kerak

- **Shaxsiy yoki tez o'zgaruvchan ma'lumotni `public` yoki uzun `max-age` bilan keshlash.** `/api/me`, to'lov holati, savat: `private` yoki `no-store`. CDN'da Authorization yoki cookie bilan kelgan javobni nazorat qiling (RFC 9111 3.5): umumiy kesh bunday javobni faqat aniq ruxsat bo'lsagina qayta ishlatadi.
- **`no-cache` ni "keshlama" deb o'ylash.** U saqlaydi va har safar tekshiradi. Sezgir javob uchun `no-store` kerak, lekin u maxfiylik kafolati emas: shifrlash va kirish nazorati alohida.
- **URL o'zgarmaydigan resursga uzun `max-age`.** `app.js` ga bir yillik `max-age` qo'ysangiz, deploy'dan keyin foydalanuvchilar eski faylni yil davomida ushlab qolishi mumkin. Uzun `max-age` faqat nomida xesh yoki versiya bor resurslar uchun.
- **`Vary` ni unutish yoki ko'paytirish.** `Vary` siz kesh ikki xil javobni aralashtiradi, ortiqcha (`Vary: User-Agent`) esa hit ulushini tushiradi. Faqat javobni haqiqatan o'zgartiradigan header'larni sanang.
- **Invalidation'ga tayanish.** `PUT` keshlarni faqat o'z yo'lida bekor qiladi. Ko'p tugunli CDN'da hamma tugunni tozalash alohida API bilan; tayyor emas, qisqa `max-age` yoki hash'langan URL ishonchliroq.
- **Weak ETag'ni bayt-bayt tekshiruv uchun ishlatish.** `W/"..."` semantik ekvivalentlikni bildiradi, bayt tengligini emas; diapazonli yuklash yoki yozish shartlari kuchli ETag talab qiladi.
- **Katta kechikishni 304 yo'q qiladi deb o'ylash.** 304 body'ni tejaydi, RTT ni emas. Kechikish kerak bo'lsa `max-age` yoki `stale-while-revalidate`.

## Production'da

- **Hit ulushini** o'lchang: CDN yoki reverse proxy'da `cache status` (`HIT`, `MISS`, `REVALIDATED`, `STALE`) maydonini access log'ga yozing va ulush bo'yicha grafik quring. Past hit ulushi sabablari: `Vary` ko'pligi, `Set-Cookie` bilan kelgan javoblar, har so'rovda o'zgaruvchan URL (query'dagi timestamp), `no-cache`/`private` ning noto'g'ri qo'yilishi.
- Origin tarafida **304 va 200 nisbatini** kuzating: 304 ko'p bo'lsa, `max-age` juda qisqa yoki umuman yo'q; `max-age` ni uzaytirib kechikish va origin yukini kamaytirish mumkin (eskirishni qabul qilsangiz).
- Real javobni tekshirish: `curl -sI URL` (header'lar, `Cache-Control`, `ETag`, `Age`), shartli so'rov: `curl -sv -H 'If-None-Match: "..."' URL`. Brauzerda DevTools Network'da "from disk cache" va `304` ni ajrating, qayta yuklash (reload) bilan majburiy qayta yuklash (hard reload) farqini bilib oling.
- **Deploy strategiyasi:** statik fayllarga kontent xeshi qo'shib `public, max-age=31536000, immutable`, HTML va API javoblariga `no-cache` (yoki qisqa `max-age`) va ETag. Shunda HTML har safar tekshiriladi va yangi xeshli fayllarga ishora qiladi.
- Eskirgan javobni qabul qilsa bo'ladigan endpoint'larda (katalog, tavsiyalar) `stale-while-revalidate` va `stale-if-error` qo'shing: origin sekinlashsa yoki yiqilsa ham foydalanuvchi javob oladi. Pul va buyurtma holatida ishlatmang.
- `Age` header'ini kuzating: u keshda javob qancha turganini ko'rsatadi. `Age` doim `max-age` ga yaqin bo'lsa, kesh yaxshi ishlayapti; doim 0 bo'lsa, javob keshdan kelmayapti.

## Xulosa

- Kesh javobni `freshness_lifetime > current_age` bo'lguncha originga so'ramasdan beradi. Lifetime `s-maxage` (umumiy kesh), `max-age`, `Expires - Date` tartibida aniqlanadi; hech biri yo'q bo'lsa evristika ishlashi mumkin.
- Eskirgan javob tashlanmaydi, tekshiriladi: `ETag` + `If-None-Match` yoki `Last-Modified` + `If-Modified-Since` bilan shartli so'rov, o'zgarmagan bo'lsa body'siz `304`. Bu hajmni tejaydi, RTT ni emas.
- `no-cache` saqlaydi, lekin har safar tekshiradi; `no-store` saqlamaydi; `private` umumiy keshni taqiqlaydi. Shaxsiy javoblar uchun `private` yoki `no-store`.
- `Vary` kesh kalitini kengaytiradi: nomlangan so'rov header'lari mos bo'lsagina saqlangan javob ishlatiladi.
- `stale-while-revalidate` va `stale-if-error` (RFC 5861) kechikish va origin xatosini yashiradi, lekin eskirgan ma'lumot narxida. O'zgarmaydigan hash'li fayllar uchun `immutable` bilan uzun `max-age`.
