---
n: 21
slug: cache-poisoning
title: "Web cache poisoning va cache deception"
summary: "Cache kaliti va unkeyed kiritma orqali cache poisoning, kengaytmaga qarab keshlash orqali cache deception, kalit normalizatsiyasi farqlari; Vary, Cache-Control: private va CDN hamda ilova darajasidagi himoya."
duration: 45
sources:
  - id: rfc9110
    note: "HTTP Semantics: Vary maydoni (12.5.5-bo'lim, mundarijadan tekshirilgan) va header maydonlari; kesh qoidalarining o'zi RFC 9111 da, bu darsda MDN orqali"
  - id: mdn-http-caching
    note: "MDN HTTP caching: private va shared kesh, javoblar asosan URL bo'yicha farqlanadi, Vary (Accept-Language misoli) va uning narxi (User-Agent), Cache-Control: private, heuristik keshlash, no-store va no-cache farqi"
  - id: wstg
    note: "WSTG-INJT-16 HTTP Request Smuggling: oqibatlar orasida cache poisoning (bu darsda faqat shu bog'lanish; cache deception WSTG'dan olinmagan)"
quiz:
  - q: "Cache kaliti metod + yo'l. Ilova havolani `X-Forwarded-Host` dan quradi, header cache kalitiga kirmaydi (unkeyed). Hujumchi bitta so'rov yuboradi. Natija?"
    options:
      - "Javob hujumchining o'z so'rovi uchun saqlanadi, boshqalarga ta'sir qilmaydi"
      - "Cache noma'lum header'ni ko'rib, bu so'rov javobini saqlamaydi"
      - "Hujumchi qiymati kirgan javob cache'lanib, boshqalarga ham beriladi"
      - "Brauzer begona domenli havolani sezib, javobni bloklaydi"
    answer: 2
    explain: "Unkeyed input javobni o'zgartiradi, lekin kalitni emas. Shuning uchun poisoned javob umumiy kalit ostida saqlanadi va barcha foydalanuvchilarga beriladi. Tuzatish: javob unkeyed ma'lumotga bog'liq bo'lmasin."
  - q: "Foydalanuvchiga xos sahifani (profil) umumiy CDN keshlamasligi uchun MDN nima tavsiya qiladi?"
    options:
      - "Vary: Cookie"
      - "Cache-Control: private"
      - "Vary: User-Agent"
      - "Cache-Control: public"
    answer: 1
    explain: "MDN: cookie bilan shaxsiy kontentni qayta ishlatmaslik uchun Vary'da cookie ko'rsatish o'rniga Cache-Control: private belgilang. `public` aksincha, umumiy keshlashga ruxsat beradi. Vary: User-Agent katta xilma-xillik tufayli kesh samaradorligini yo'qotadi."
  - q: "CDN `.css` bilan tugaydigan har yo'lni statik deb keshlaydi. Origin esa `/account/profile/me.css` ni `/account/profile` deb o'qib, kirgan foydalanuvchining profilini qaytaradi. Qurbon shu havolani ochdi. Keyin nima bo'ladi?"
    options:
      - "Hech narsa: CDN cookie yuborilgan so'rovning javobini keshlay olmaydi"
      - "CDN `Content-Type` HTML ekanini ko'rib, javobni rad etadi"
      - "Hujumchi havolani so'rasa, o'zining profilini ko'radi"
      - "Uning profili keshga tushadi va hujumchi o'sha havola bilan oladi"
    answer: 3
    explain: "Bu cache deception: kesh qaroriga javobning o'zi emas, yo'l kengaytmasi ta'sir qiladi, origin esa ortiqcha yo'l qismini e'tiborsiz qoldiradi. Qoida cookie'ni hisobga olmasa, shaxsiy javob umumiy kalitga tushadi."
  - q: "Kesh qoidasi: yo'l `/assets/` bilan boshlansa statik deb saqlanadi (xom yo'l bo'yicha). Origin esa `%2f` ni ochib, `..` ni hisoblaydi. Qurbon `/assets/..%2faccount/profile` havolasini ochdi. Nimaga olib keladi?"
    options:
      - "Shaxsiy javob statik deb keshlanib, umumiy kalitda qoladi"
      - "Kesh yo'lni origin kabi normalizatsiya qiladi va so'rovni saqlamaydi"
      - "Origin `%2f` ni ochmay 404 qaytaradi, shuning uchun xavf yo'q"
      - "Muammo HTTPS'siz saytda chiqadi: TLS kesh kalitini himoya qiladi"
    answer: 0
    explain: "Kesh va origin yo'lni turlicha o'qiydi (parser differential). Brauzer literal `..` ni yuborishdan oldin o'zi normalizatsiya qiladi, kodlangan `%2f` ni esa tegmaydi, shuning uchun qurbon orqali ishlaydigan variant kodlangan shaklda. Qoida xom yo'lga, origin normalizatsiya qilingan yo'lga qaraydi, shuning uchun tekshirilgan narsa va bajarilgan narsa farq qiladi. Tuzatish: kesh ham origin bilan bir xil normalizatsiya qiladi yoki qarorni javob header'lariga asoslaydi."
  - q: "Zararli javob allaqachon keshga tushgan. Ilovani tuzatib, endi javobga `Cache-Control: no-store` qo'shdingiz. Keshdagi zararli nusxa nima bo'ladi?"
    options:
      - "Darhol o'chadi: kesh yangi header'ni ko'rib bekor qiladi"
      - "Qoladi: no-store eski nusxani o'chirmaydi, purge kerak"
      - "Brauzerlar uni `no-store` sababli e'tiborga olmaydi"
      - "Javobga `Vary` qo'shilgandagina u o'chib ketadi"
    answer: 1
    explain: "no-store javob saqlanishini to'sadi, lekin shu URL uchun allaqachon saqlangan eski javobni o'chirmaydi. Tuzatishdan keyin CDN keshini purge qilish ham jarayonga kiradi."
  - q: "Javobda `Cache-Control` yo'q, lekin `Last-Modified` bor. Umumiy kesh nima qilishi mumkin (MDN)?"
    options:
      - "`Cache-Control` yo'q javobni umumiy kesh saqlamaydi"
      - "Javobni HTTPS bo'lsagina bir yil saqlab turadi"
      - "Javobni saqlab, taxminiy muddat bilan qayta ishlatishi mumkin"
      - "Har so'rovda origin'dan `If-Modified-Since` bilan qayta tekshirishi shart"
    answer: 2
    explain: "MDN: Cache-Control berilmasa ham javoblar ma'lum shartlarda saqlanadi va qayta ishlatiladi (heuristik keshlash). Shuning uchun shaxsiy javobga ham aniq Cache-Control yozish kerak."
task:
  title: "Kesh qarori: javobga qarab saqlash"
  prompt: |
    `cacheDecision(path, reqHeaders, status, resHeaders)` umumiy CDN uchun javob keshlanishi kerakmi yoki yo'qligini hal qiladi: `"cache"` yoki `"bypass"`. Header kalitlari kichik harfda. Hozir u faqat yo'l kengaytmasiga qaraydi (cache deception'ga zaif).

    Funksiyani tuzating. Quyidagi qoidalar bo'yicha `"bypass"` qaytarsin:

    1. `status` 200 emas.
    2. `cache-control` ichida `private` yoki `no-store` bor.
    3. Javobda `set-cookie` bor.
    4. `content-type` statik tur emas: faqat `text/css`, `application/javascript` va `image/` bilan boshlanadiganlar statik.
    5. So'rovda `cookie` yoki `authorization` bor va `cache-control` da `public` yo'q.
    6. Qolgan hamma holatda `"cache"`. Yo'l kengaytmasi hech qanday rol o'ynamasin.
    7. Imzoni o'zgartirmang. Oxirgi oltita `console.log` natijasi: `cache`, `bypass`, `bypass`, `cache`, `bypass`, `bypass`.
  lang: ts
  starter: |
    type H = Record<string, string>;

    // ZAIF: faqat yo'l kengaytmasiga qaraydi
    function cacheDecision(path: string, reqHeaders: H, status: number, resHeaders: H): "cache" | "bypass" {
      return /\.(css|js|png)$/.test(path) ? "cache" : "bypass";
    }

    console.log(cacheDecision("/assets/app.css", {}, 200, { "content-type": "text/css", "cache-control": "public, max-age=300" }));
    console.log(cacheDecision("/account/profile/me.css", { cookie: "s=1" }, 200, { "content-type": "text/html", "cache-control": "private" }));
    console.log(cacheDecision("/app.js", {}, 200, { "content-type": "application/javascript", "set-cookie": "s=1" }));
    console.log(cacheDecision("/logo.png", { cookie: "s=1" }, 200, { "content-type": "image/png", "cache-control": "public, max-age=300" }));
    console.log(cacheDecision("/profile/me.css", { cookie: "s=1" }, 200, { "content-type": "application/json" }));
    console.log(cacheDecision("/app.js", {}, 404, { "content-type": "application/javascript" }));
  solution: |
    type H = Record<string, string>;

    function cacheDecision(path: string, reqHeaders: H, status: number, resHeaders: H): "cache" | "bypass" {
      if (status !== 200) return "bypass";
      const cc = (resHeaders["cache-control"] ?? "").toLowerCase();
      if (/(^|[,\s])(private|no-store)\b/.test(cc)) return "bypass";
      if ("set-cookie" in resHeaders) return "bypass";
      const type = (resHeaders["content-type"] ?? "").toLowerCase();
      if (!/^(text\/css|application\/javascript|image\/)/.test(type)) return "bypass";
      const personal = "cookie" in reqHeaders || "authorization" in reqHeaders;
      if (personal && !/(^|[,\s])public\b/.test(cc)) return "bypass";
      return "cache";
    }

    console.log(cacheDecision("/assets/app.css", {}, 200, { "content-type": "text/css", "cache-control": "public, max-age=300" }));
    console.log(cacheDecision("/account/profile/me.css", { cookie: "s=1" }, 200, { "content-type": "text/html", "cache-control": "private" }));
    console.log(cacheDecision("/app.js", {}, 200, { "content-type": "application/javascript", "set-cookie": "s=1" }));
    console.log(cacheDecision("/logo.png", { cookie: "s=1" }, 200, { "content-type": "image/png", "cache-control": "public, max-age=300" }));
    console.log(cacheDecision("/profile/me.css", { cookie: "s=1" }, 200, { "content-type": "application/json" }));
    console.log(cacheDecision("/app.js", {}, 404, { "content-type": "application/javascript" }));
  solutionNotes: |
    - Qaror javobning o'ziga (status, content-type, Cache-Control, Set-Cookie) asoslanadi, yo'l kengaytmasiga emas: kengaytmani hujumchi tanlaydi.
    - `path` parametri ataylab ishlatilmaydi: kalit tarkibi va yo'l normalizatsiyasi alohida masala (kesh va origin bir xil normalizatsiya qilishi kerak).
    - So'rovda cookie yoki Authorization bo'lsa, faqat javob aniq `public` desa saqlanadi. Bu MDN'dagi `public` ma'nosiga mos, lekin sizning siyosatingiz qat'iyroq bo'lishi mumkin (masalan, umuman saqlamaslik).
    - Qoldiq risk: bu funksiya faqat saqlash qarorini hal qiladi. Origin ham shaxsiy javobga `private, no-store` yozishi va ortiqcha yo'l qismiga 404 qaytarishi kerak, aks holda bitta qatlam xatosi yetarli.
    - Allaqachon saqlangan nusxani bu funksiya o'chirmaydi: purge alohida.
  checklist:
    - "status 200 bo'lmasa, private/no-store va Set-Cookie bo'lsa bypass"
    - "Statik bo'lmagan content-type bypass"
    - "Cookie yoki Authorization bor, public yo'q bo'lsa bypass"
    - "Yo'l kengaytmasi qarorga ta'sir qilmaydi"
    - "Origin ham shaxsiy javobga private yozishi kerakligini ayta olasiz"
---

## Muammo

Umumiy (shared) kesh (CDN, reverse proxy) javobni bir marta saqlab, ko'p foydalanuvchiga beradi: yuklama kamayadi, latency tushadi. Bu faqat kesh va ilova "bu so'rov qaysi javobga mos" degan savolga bir xil javob bersagina xavfsiz. Ikkalasi turlicha javob bersa, ikki yo'nalishda xato chiqadi.

Birinchisi, cache poisoning. Javobga ta'sir qiladigan, lekin cache kalitiga kirmaydigan (unkeyed) kiritma bor: masalan, ilova havolani `X-Forwarded-Host` dan quradi. Hujumchi zararli qiymat bilan bitta so'rov yuboradi, javob umumiy kalit ostida saqlanadi va keyingi foydalanuvchilarga beriladi. Ikkinchisi, web cache deception: shaxsiy javob (profil, hisob-faktura) kesh uchun "statik" ko'rinadigan yo'l ostida saqlanib qoladi va hujumchi uni keyin o'zi o'qiydi. Birinchi holda hujumchi boshqalarga zararli kontent beradi, ikkinchisida boshqalarning shaxsiy kontentini o'qiydi.

Avtopark monitoring platformasida bu aniq oqibat beradi: dashboard HTML'i yoki profil sahifasi umumiy keshda tenant `alfa` foydalanuvchisiga tegishli ma'lumot bilan qolsa, `beta` foydalanuvchisi yoki anonim hujumchi uni oladi. Ildiz ilova kodidagi xatodan ko'ra ko'pincha komponentlar orasidagi kelishuvda: OWASP Top 10:2025 da bu A02 Security Misconfiguration sinfi. 20-darsda ko'rgan request smuggling ham, WSTG-INJT-16 ga ko'ra, cache poisoning'ga olib kelishi mumkin; bu darsda esa kesh qatlamining o'zi.

Dars hujum usullarini real tizimlarga qarshi qo'llash uchun emas; mexanizm o'quv modelida ko'rsatiladi va asosiy fokus himoyada.

## Asosiy g'oya

### Cache kaliti, shared va private kesh

MDN HTTP caching hujjati ikki turni ajratadi: private kesh (bitta foydalanuvchi brauzeri) va shared kesh (proksi yoki CDN, ko'p foydalanuvchiga xizmat qiladi). Javoblar bir-biridan asosan URL bo'yicha farqlanadi. Shuning uchun umumiy keshning kaliti odatda metod va to'liq URL (host, yo'l va query string); ba'zi CDN'lar query parametrlarini kalitdan chiqarishga imkon beradi, bu o'zi ham unkeyed kiritma manbai bo'ladi. Quyidagi o'quv modeli soddalik uchun faqat yo'lni kalit qiladi. Javob so'rovdagi boshqa header'ga bog'liq bo'lsa, server `Vary` bilan bu header'ni kalitga qo'shishni buyuradi: MDN misolida `Vary: Accept-Language` bo'lsa, til bo'yicha alohida nusxa saqlanadi, ya'ni kalit URL va shu header'ning kompozitsiyasi bo'ladi. `Vary` maydoni RFC 9110 ning 12.5.5-bo'limida; kesh qoidalarining o'zi RFC 9111 da.

Muammo shu yerda: javobga ta'sir qiladi, lekin kalitga kirmaydi, ya'ni **unkeyed** kiritma. Tipik misol: ilova havolani `X-Forwarded-Host` dan quradi (11-dars xatosi). Quyidagi o'quv modeli shuni ko'rsatadi.

```ts run
type Req = { path: string; headers: Record<string, string> };
const APP = "https://fleet.example";

// ZAIF origin: havolani unkeyed header'dan quradi
const originWeak = (r: Req) => {
  const host = r.headers["x-forwarded-host"];
  return `<script src="${host ? "https://" + host : APP}/app.js"></script>`;
};
// Tuzatilgan origin: bazaviy URL konfiguratsiyadan
const originFixed = (_r: Req) => `<script src="${APP}/app.js"></script>`;

// Umumiy (shared) cache: kalit faqat metod + yo'l
class Cache {
  store = new Map<string, string>();
  constructor(private origin: (r: Req) => string) {}
  handle(r: Req): string {
    const key = `GET ${r.path}`;
    const hit = this.store.get(key);
    if (hit !== undefined) return `HIT  ${hit}`;
    const body = this.origin(r);
    this.store.set(key, body);
    return `MISS ${body}`;
  }
}
for (const [name, origin] of [["zaif", originWeak], ["tuzatilgan", originFixed]] as const) {
  const cache = new Cache(origin);
  console.log(`-- ${name}`);
  console.log("hujumchi:", cache.handle({ path: "/", headers: { "x-forwarded-host": "evil.example" } }));
  console.log("qurbon:  ", cache.handle({ path: "/", headers: {} }));
}
```

```text
-- zaif
hujumchi: MISS <script src="https://evil.example/app.js"></script>
qurbon:   HIT  <script src="https://evil.example/app.js"></script>
-- tuzatilgan
hujumchi: MISS <script src="https://fleet.example/app.js"></script>
qurbon:   HIT  <script src="https://fleet.example/app.js"></script>
```

Zaif variantda hujumchi bitta so'rov bilan zararli javobni cache'ga joyladi, qurbon esa `HIT` bilan uni oldi. Tuzatilgan variantda javob `X-Forwarded-Host` ga bog'liq emas, shuning uchun keshdagi javob hammaga bir xil va xavfsiz.

### Cache-Control: nima saqlanadi va kim saqlaydi

`Cache-Control` ilova kesh bilan "kelishadigan" asosiy joy. MDN bo'yicha: `private` javobni faqat brauzer keshida saqlashga ruxsat beradi, shared keshda emas; `no-store` javob hech bir keshda saqlanmasligini so'raydi; `no-cache` esa saqlashni to'smaydi, faqat qayta ishlatishdan oldin tekshiruvni (revalidation) talab qiladi, ya'ni "saqlama" degani emas. `public` javobni `Authorization` header bor bo'lsa ham saqlanadigan qiladi. Eng muhim fakt: `Cache-Control` bo'lmasa ham javob saqlanib qayta ishlatilishi mumkin (heuristik keshlash, masalan `Last-Modified` asosida taxmin qilingan muddat). Demak, "men keshlashni yoqmaganman" himoya emas: aniq yozilmagan javob taqdiri CDN sozlamasiga bog'liq.

## Chuqurroq: cache deception, kalit normalizatsiyasi va himoya

### Web cache deception

Cache deception'da hujumchi javobni zararli qilmaydi: u haqiqiy shaxsiy javobning keshga tushishiga erishadi. Mexanizm: CDN "statik" ni yo'l kengaytmasi (`.css`, `.js`, `.png`) bo'yicha aniqlaydi va uni javob header'lariga qaramasdan saqlaydi. Origin esa yo'lning oxirgi qismini e'tiborsiz qoldiradi: `/account/profile/me.css` ni `/account/profile` kabi ishlaydi va kirgan foydalanuvchining profilini qaytaradi. Hujumchi qurbonni shu havolaga olib keladi; qurbon cookie bilan kiradi, CDN javobni shu yo'l kaliti ostida saqlaydi, hujumchi esa o'sha yo'lni cookie'siz so'raydi va keshdagi nusxani oladi. Bu mexanizmning o'quv modeli pastdagi "Misol" bo'limida; real CDN va framework'larning aniq xatti-harakati mahsulot va versiyaga bog'liq, bu darsda ular tekshirilmagan.

Ikki shart birga bo'lishi kerak: (1) kesh qarori yo'lga qaraydi, javobga emas; (2) origin yo'lni noaniq moslaydi. Shuning uchun tuzatish ikki tomonda ham bor.

### Kalit normalizatsiyasi farqi

Kesh va origin yo'lni turlicha normalizatsiya qilsa, bitta resurs ko'p kalit bilan ko'rinadi, kesh qoidasi esa xom yo'lga qarashi mumkin. Bu yana parser differential (11-dars): tekshirilgan qiymat (kesh qoidasi) va ishlatilgan qiymat (origin yo'li) farq qiladi. Quyidagi sof funksiya modeli: kesh xom yo'lni kalit qiladi, origin esa foizli kodlashni ochadi va `..` ni hisoblaydi.

```ts run
const decode = (p: string) => p.replace(/%2e/gi, ".").replace(/%2f/gi, "/");
function collapse(p: string): string {
  const out: string[] = [];
  for (const s of p.split("/")) {
    if (s === "..") out.pop();
    else if (s !== "." && s !== "") out.push(s);
  }
  return "/" + out.join("/");
}
const cacheKey = (p: string) => p;                      // kesh xom yo'lni kalit qiladi
const originPath = (p: string) => collapse(decode(p));  // origin dekodlaydi va ".." ni hisoblaydi

for (const p of ["/account/profile", "/assets/../account/profile", "/assets/..%2faccount/profile", "/account//profile"]) {
  console.log(`${p} | kesh kaliti: ${cacheKey(p)} | origin yo'li: ${originPath(p)}`);
}
```

```text
/account/profile | kesh kaliti: /account/profile | origin yo'li: /account/profile
/assets/../account/profile | kesh kaliti: /assets/../account/profile | origin yo'li: /account/profile
/assets/..%2faccount/profile | kesh kaliti: /assets/..%2faccount/profile | origin yo'li: /account/profile
/account//profile | kesh kaliti: /account//profile | origin yo'li: /account/profile
```

To'rt xom yo'l bitta resursga olib keladi, kesh esa ularni to'rt kalit sifatida ko'radi. Brauzerlar odatda literal `..` va `%2e%2e` segmentlarini so'rov yuborishdan oldin o'zi hisoblaydi (WHATWG URL), `%2f` ni esa ajratgich deb hisoblamaydi: shu sababli qurbonning brauzeri orqali ishlaydigan variant ko'pincha `..%2f` shaklida bo'ladi, literal `..` ni esa hujumchi o'z so'rovida to'g'ridan-to'g'ri yubora oladi. Kesh qoidasi "yo'l `/assets/` bilan boshlansa statik" desa, ikkinchi va uchinchi yo'l qoidadan o'tadi, lekin origin shaxsiy sahifani beradi. Bundan tashqari, bir xil kontent ko'p kalit ostida saqlanishi keshni to'ldiradi va hit nisbatini tushiradi. Qoida: normalizatsiyani bitta joyda, kesh qaroridan oldin qiling, yoki qarorni yo'lga emas, javob header'lariga asoslang. Model foizli kodlash va `..` ni ko'rsatadi; real tizimlarda boshqa farqlar (katta-kichik harf, query parametr tartibi, nuqtali segmentlar) ham bo'lishi mumkin va ular mahsulot hujjatidan tekshiriladi.

### Himoya: CDN va reverse proxy darajasi

1. **Qarorni javobga asoslang.** Kengaytma bo'yicha emas, origin yuborgan `Cache-Control` va `Content-Type` bo'yicha keshlang. `private` yoki `no-store` kelgan javob hech qachon saqlanmasin. Faqat kengaytmaga qaraydigan qoida cache deception'ning asosiy sharti.
2. **Kalitga nima kirishini oldindan hal qiling.** Javobga ta'sir qiladigan hamma narsa kalitda bo'lishi yoki unkeyed header'lar edge'da olib tashlanishi kerak (`X-Forwarded-Host`, `X-Forwarded-Scheme` kabi). Ilova `trustProxy` bilan faqat ishonchli proxy qo'shgan qiymatni o'qiydi (11-dars).
3. **Normalizatsiyani birlashtiring.** Kesh qoidasi va kalit normalizatsiya qilingan yo'lga qarasin, origin ham xuddi shu yo'lni ko'rsin.
4. **Ruxsat ro'yxati.** Imkon bo'lsa, faqat ma'lum ommaviy yo'llar (`/assets/`, `/static/`) keshlansin; qolgani sukut bo'yicha keshlanmasin. Autentifikatsiyalangan so'rovlar uchun alohida qoida qo'ying.
5. **Purge jarayoni.** Zararli javob keshga tushsa, uni o'chirish yo'li (purge) tayyor bo'lsin: ilovani tuzatish saqlangan nusxani o'chirmaydi.

### Himoya: ilova darajasi

1. **Javobni unkeyed kiritmaga bog'lamang.** Bazaviy URL kabi qiymatlar konfiguratsiyadan olinadi, so'rov header'idan emas.
2. **Bog'liqlik zarur bo'lsa, uni kalitga qo'shing**: `Vary` yoki CDN'ning kalit sozlamasi bilan. MDN ogohlantiradi: `Vary: User-Agent` kabi juda xilma-xil qiymat kesh samaradorligini yo'qotadi.
3. **Shaxsiy kontentni umumiy cache'dan ajrating.** MDN: cookie bilan shaxsiy kontentni qayta ishlatishdan saqlanish uchun Vary'da cookie emas, `Cache-Control: private` ishlating. Autentifikatsiyalangan javoblarga `private` yoki `no-store` qo'ying. Faqat cookie borligi javobni shaxsiy qilmaydi: ilova nima shaxsiy ekanini o'zi bildirishi kerak.
4. **Yo'lni aniq moslang.** Noma'lum yo'l qismiga 404 qaytaring: `/account/profile/me.css` profil sahifasi bo'lmasligi kerak. Bu cache deception'ning ikkinchi shartini yo'qotadi.
5. **Cache-Control ni aniq yozing.** Deyarli hamma javobga `Cache-Control` ni aniq yozish kerak (heuristik keshlash tufayli).
6. **`no-store` ni ehtiyotkor ishlating.** U javob saqlanishini to'sadi, lekin shu URL uchun allaqachon saqlangan eski javobni o'chirmaydi. Uni hamma joyga qo'yish statik fayllarda yuklamani oshiradi, brauzerning back/forward cache kabi imkoniyatlarini ham yo'qotadi; MDN umumiy holda `no-cache` ni `private` bilan birga ishlatishni tavsiya qiladi.

## Misol: statik ko'rinishdagi shaxsiy profil

Quyidagi o'quv modelida edge cache va origin bor. Edge kalit sifatida faqat yo'lni ishlatadi; cookie kalitga kirmaydi. Hamma narsa o'quv modeli, haqiqiy tarmoq yo'q.

### 1. Zaif kod

Edge kengaytma bo'yicha keshlaydi, origin `/account/profile` bilan boshlanadigan har yo'lga profil beradi:

```ts run
type Req = { path: string; cookie?: string };
type Res = { status: number; headers: Record<string, string>; body: string };

const STATIC_CSS: Res = {
  status: 200,
  headers: { "content-type": "text/css", "cache-control": "public, max-age=300" },
  body: "body{margin:0}",
};
const profileBody = (r: Req) => `profil ${r.cookie}: telefon +998 00 000 00 00`;

// Umumiy (shared) edge cache: kalit faqat yo'l; cookie kalitga kirmaydi
class Edge {
  store = new Map<string, Res>();
  constructor(
    private origin: (r: Req) => Res,
    private shouldStore: (path: string, res: Res) => boolean,
  ) {}
  handle(r: Req): string {
    const hit = this.store.get(r.path);
    if (hit) return `HIT ${hit.body}`;
    const res = this.origin(r);
    if (this.shouldStore(r.path, res)) this.store.set(r.path, res);
    return `MISS ${res.status} ${res.body}`;
  }
}

// ZAIF origin: yo'l oxiridagi ortiqcha qismni e'tiborsiz qoldiradi
function originWeak(r: Req): Res {
  if (r.path === "/assets/app.css") return STATIC_CSS;
  if (r.path.startsWith("/account/profile")) { // ZAIF: "/account/profile/me.css" ham mos keladi
    if (!r.cookie) return { status: 401, headers: {}, body: "kirish kerak" };
    return { status: 200, headers: { "content-type": "text/html" }, body: profileBody(r) };
  }
  return { status: 404, headers: {}, body: "topilmadi" };
}
// ZAIF edge qoidasi: faqat kengaytmaga qaraydi, javob header'lariga emas
const shouldStoreWeak = (path: string, _res: Res) => /\.(css|js|png)$/.test(path);

const edge = new Edge(originWeak, shouldStoreWeak);
console.log("statik:", edge.handle({ path: "/assets/app.css" }));
console.log("statik (ikkinchi):", edge.handle({ path: "/assets/app.css" }));
console.log("profil:", edge.handle({ path: "/account/profile", cookie: "alfa-1" }));
```

```text
statik: MISS 200 body{margin:0}
statik (ikkinchi): HIT body{margin:0}
profil: MISS 200 profil alfa-1: telefon +998 00 000 00 00
```

Oddiy ishlatishda hammasi to'g'ri ko'rinadi: statik fayl keshlanadi, profil esa yo'q (`.css` bilan tugamaydi).

### 2. Hujum

> **Ta'lim maqsadida.** Web cache deception usuli faqat shu darsning o'quv modeliga qarshi ko'rsatilgan; uni faqat o'z tizimingizda yoki yozma ruxsat bilan, kelishilgan doirada sinang. Boshqa foydalanuvchining shaxsiy ma'lumotini keshdan olish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 9-dars.

Hujumchi qurbonga `/account/profile/me.css` havolasini yuboradi. Qurbon tizimga kirgan holda ochadi, keyin hujumchi o'sha yo'lni cookie'siz so'raydi:

```ts run
type Req = { path: string; cookie?: string };
type Res = { status: number; headers: Record<string, string>; body: string };

const STATIC_CSS: Res = {
  status: 200,
  headers: { "content-type": "text/css", "cache-control": "public, max-age=300" },
  body: "body{margin:0}",
};
const profileBody = (r: Req) => `profil ${r.cookie}: telefon +998 00 000 00 00`;

// Umumiy (shared) edge cache: kalit faqat yo'l; cookie kalitga kirmaydi
class Edge {
  store = new Map<string, Res>();
  constructor(
    private origin: (r: Req) => Res,
    private shouldStore: (path: string, res: Res) => boolean,
  ) {}
  handle(r: Req): string {
    const hit = this.store.get(r.path);
    if (hit) return `HIT ${hit.body}`;
    const res = this.origin(r);
    if (this.shouldStore(r.path, res)) this.store.set(r.path, res);
    return `MISS ${res.status} ${res.body}`;
  }
}

// ZAIF origin: yo'l oxiridagi ortiqcha qismni e'tiborsiz qoldiradi
function originWeak(r: Req): Res {
  if (r.path === "/assets/app.css") return STATIC_CSS;
  if (r.path.startsWith("/account/profile")) { // ZAIF: "/account/profile/me.css" ham mos keladi
    if (!r.cookie) return { status: 401, headers: {}, body: "kirish kerak" };
    return { status: 200, headers: { "content-type": "text/html" }, body: profileBody(r) };
  }
  return { status: 404, headers: {}, body: "topilmadi" };
}
// ZAIF edge qoidasi: faqat kengaytmaga qaraydi, javob header'lariga emas
const shouldStoreWeak = (path: string, _res: Res) => /\.(css|js|png)$/.test(path);

const edge = new Edge(originWeak, shouldStoreWeak);
console.log("qurbon:", edge.handle({ path: "/account/profile/me.css", cookie: "alfa-1" }));
console.log("hujumchi (cookie yo'q):", edge.handle({ path: "/account/profile/me.css" }));
```

```text
qurbon: MISS 200 profil alfa-1: telefon +998 00 000 00 00
hujumchi (cookie yo'q): HIT profil alfa-1: telefon +998 00 000 00 00
```

Edge yo'l `.css` bilan tugagani uchun javobni saqladi. Origin ortiqcha qismni e'tiborsiz qoldirib profilni berdi, shuning uchun qurbonning telefoni umumiy kalit ostida qoldi va hujumchi uni cookie'siz oldi.

### 3. Tuzatilgan kod

Ikkala tomonda tuzatish: origin yo'lni aniq moslaydi va shaxsiy javobga `private, no-store` yozadi; edge qarorni javobga asoslaydi:

```ts run
type Req = { path: string; cookie?: string };
type Res = { status: number; headers: Record<string, string>; body: string };

const STATIC_CSS: Res = {
  status: 200,
  headers: { "content-type": "text/css", "cache-control": "public, max-age=300" },
  body: "body{margin:0}",
};
const profileBody = (r: Req) => `profil ${r.cookie}: telefon +998 00 000 00 00`;

// Umumiy (shared) edge cache: kalit faqat yo'l; cookie kalitga kirmaydi
class Edge {
  store = new Map<string, Res>();
  constructor(
    private origin: (r: Req) => Res,
    private shouldStore: (path: string, res: Res) => boolean,
  ) {}
  handle(r: Req): string {
    const hit = this.store.get(r.path);
    if (hit) return `HIT ${hit.body}`;
    const res = this.origin(r);
    if (this.shouldStore(r.path, res)) this.store.set(r.path, res);
    return `MISS ${res.status} ${res.body}`;
  }
}

// Tuzatilgan origin: yo'l aniq moslanadi, shaxsiy javob "private, no-store" bilan
function originFixed(r: Req): Res {
  if (r.path === "/assets/app.css") return STATIC_CSS;
  if (r.path === "/account/profile") {
    if (!r.cookie) return { status: 401, headers: {}, body: "kirish kerak" };
    return {
      status: 200,
      headers: { "content-type": "text/html", "cache-control": "private, no-store" },
      body: profileBody(r),
    };
  }
  return { status: 404, headers: {}, body: "topilmadi" };
}
// Tuzatilgan edge qoidasi: javobning o'ziga qaraydi (status, content-type, Cache-Control)
const shouldStoreFixed = (_path: string, res: Res) =>
  res.status === 200 &&
  /^(text\/css|application\/javascript|image\/)/.test(res.headers["content-type"] ?? "") &&
  !/(^|[,\s])(private|no-store)\b/.test(res.headers["cache-control"] ?? "");

const edge = new Edge(originFixed, shouldStoreFixed);
console.log("qurbon:", edge.handle({ path: "/account/profile/me.css", cookie: "alfa-1" }));
console.log("hujumchi:", edge.handle({ path: "/account/profile/me.css" }));
console.log("profil:", edge.handle({ path: "/account/profile", cookie: "alfa-1" }));
console.log("profil (ikkinchi):", edge.handle({ path: "/account/profile", cookie: "alfa-1" }));
console.log("statik:", edge.handle({ path: "/assets/app.css" }), "|", edge.handle({ path: "/assets/app.css" }));
console.log("keshdagi kalitlar:", JSON.stringify([...edge.store.keys()]));
```

```text
qurbon: MISS 404 topilmadi
hujumchi: MISS 404 topilmadi
profil: MISS 200 profil alfa-1: telefon +998 00 000 00 00
profil (ikkinchi): MISS 200 profil alfa-1: telefon +998 00 000 00 00
statik: MISS 200 body{margin:0} | HIT body{margin:0}
keshdagi kalitlar: ["/assets/app.css"]
```

Tuzatish nima uchun yetarli. Invariant: shaxsiy javob umumiy keshga tushmaydi, chunki ikki mustaqil to'siq bor. Origin `/account/profile/me.css` ga 404 beradi (status 200 emas, edge saqlamaydi), va haqiqiy profil javobi `private, no-store` bilan keladi (edge qoidasi uni rad etadi). Ko'rsatilgan deception hujumi yopildi, oddiy statik fayl esa keshlanishda davom etadi.

Yopilmagani. Birinchidan, model yo'l normalizatsiyasi farqini (`..`, foizli kodlash) qamramaydi: u alohida tuzatiladi (yuqoridagi "kalit normalizatsiyasi"). Ikkinchidan, tuzatish cache poisoning'ni yopmaydi: u unkeyed kiritmani olib tashlash yoki kalitga qo'shishni talab qiladi (yuqoridagi birinchi demo). Uchinchidan, allaqachon saqlangan nusxa tuzatishdan keyin ham qoladi, purge kerak. To'rtinchidan, real CDN'larning xatti-harakati mahsulotga bog'liq; modelga emas, o'z CDN hujjatingizga tayaning.

## Qachon qo'llamaslik kerak

- `Vary` ni ko'paytirish kesh samaradorligini tushiradi. Har header uchun Vary qo'shish o'rniga, javobni unkeyed kiritmaga bog'liq bo'lmaydigan qiling.
- `Cache-Control: no-store` hamma narsaga qo'yish ishlaydigan, lekin ortiqcha yechim: statik fayllarni ham keshlamaslik yuklamani oshiradi. Shaxsiy va ommaviy yo'llarni ajrating.
- Faqat ruxsat ro'yxati (allow-list) bo'yicha keshlash tez o'zgaradigan ommaviy kontentda (masalan, ochiq xarita tile'lari yoki yangiliklar) hit nisbatini tushirishi mumkin: ro'yxatni haqiqiy trafikka qarab yuriting, sozlamani ko'r-ko'rona qattiqlashtirmang.
- Agar ilovangiz oldida umumiy kesh bo'lmasa (faqat brauzer keshi), poisoning va deception xavfi deyarli yo'q; lekin CDN keyinroq qo'shilishi mumkin va shu farazni qayta ko'rib chiqish kerak.
- Cache poisoning va deception tekshiruvlarini faqat o'z tizimingizda va ruxsat bilan qiling (9-dars). Real tizimlarga qarshi bu usullarni ishlatish noqonuniy bo'lishi mumkin.

## Stack'da: Fastify, Next.js va CDN

Node.js ilovasida eng ishonchli joy: shaxsiy javobga `Cache-Control` ni markaziy joyda qo'yish. Quyidagi kod ishga tushirilmaydi (server kerak), sintaksis jihatidan to'g'ri TypeScript. Hook `onSend` da ishlaydi va javob qaytarilishidan oldin header yozadi; ommaviy fayl uchun aniq `public` muddat beriladi.

```ts
import Fastify from "fastify";

const app = Fastify({ trustProxy: "10.0.0.0/8" }); // proxy manzillari oralig'i (11-dars)

// Shaxsiy javoblar umumiy cache'ga tushmasin
app.addHook("onSend", async (req, reply) => {
  if (req.headers.authorization || req.headers.cookie) {
    reply.header("Cache-Control", "private, no-store");
  }
});

// Statik ommaviy fayl: aniq keshlash
app.get("/assets/version.json", async (_req, reply) => {
  reply.header("Cache-Control", "public, max-age=300");
  return { version: "1.0.0" };
});
```

Bu hook ehtiyotkor: cookie yoki Authorization bor har so'rov javobiga `private, no-store` qo'yadi, shu jumladan `public` yozmoqchi bo'lgan handler'ga ham. Ommaviy yo'llarni cookie'siz domen yoki alohida yo'ldan bering, aks holda hook ularni ham keshlanmaydigan qiladi. Bazaviy URL'ni konfiguratsiyadan oling (`APP_BASE_URL` kabi), `X-Forwarded-Host` dan emas. Yo'llarni aniq moslang: noma'lum qism uchun 404 (marshrutizatorning bu sozlamasini o'zingizning versiyangizda tekshiring). Next.js va CDN'da kesh qoidalari mahsulot va versiyaga bog'liq; bu dars ularning aniq direktivalarini keltirmaydi va ular tekshirilmagan. Edge sozlamalarini hujjatdan tekshiring: kesh kaliti tarkibini, qaysi header'lar olib tashlanishini va `Cache-Control` ni hurmat qilish-qilmasligini.

## Xulosa

- Cache poisoning'ning ildizi: javobni o'zgartiradigan, lekin cache kalitiga kirmaydigan (unkeyed) kiritma. Javobni unkeyed ma'lumotga bog'lamang.
- Web cache deception'da kesh qarori yo'l kengaytmasiga qaraydi va origin yo'lni noaniq moslaydi; tuzatish ikkala tomonda: qarorni javob header'lariga asoslash va yo'lni aniq moslash.
- Shaxsiy javoblar uchun `Cache-Control: private` (yoki `no-store`), `Vary` ni esa faqat kerakli header'larga qo'ying.
- Kesh va origin yo'lni bir xil normalizatsiya qilishi kerak; farq bo'lsa, tekshirilgan va ishlatilgan qiymat ajraladi.
- `no-store` eski saqlangan nusxani o'chirmaydi: purge jarayoni tayyor bo'lsin.
- Bu hujumlarni faqat o'z o'quv muhitingizda sinang; haqiqiy CDN'ning xatti-harakatini o'z hujjatidan tekshiring.
