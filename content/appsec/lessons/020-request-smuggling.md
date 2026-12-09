---
n: 20
slug: request-smuggling
title: "Request smuggling va proxy zanjiri"
summary: "Frontend proxy va backend so'rov chegarasini turlicha topganda yuzaga keladigan request smuggling (CL.TE, TE.CL, HTTP/2 downgrade), proxy zanjirida desinxronizatsiya va qat'iy parser bilan himoya."
duration: 45
sources:
  - id: rfc9112
    note: "HTTP/1.1: 5.1 (nom va ikki nuqta orasidagi bo'shliq: 400), 6.1 (CL va TE birga: server rad etishi mumkin, har holda ulanishni yopishi shart), 6.3 (chunked bilan tugamaydigan TE)"
  - id: rfc9110
    note: "HTTP Semantics: header maydonlari (Content-Length, Transfer-Encoding) va ularning ma'nosi; kesh qoidalari bu darsda yo'q (21-dars)"
  - id: wstg
    note: "WSTG-INJT-16 HTTP Request Smuggling: frontend va backend parser nomuvofiqligi, CL.TE va TE.CL variantlari, HTTP/2 downgrade vektorlari"
  - id: node-cli
    note: "Node.js --insecure-http-parser: yoqilsa parser CL va TE birga kelgan xabarni, noto'g'ri header qiymatlarini va chunked'dan keyingi qo'shimcha kodlashlarni qabul qiladi"
  - id: t10-a02
    note: "A02:2025 Security Misconfiguration: qatlamlararo noto'g'ri sozlama sinfi"
quiz:
  - q: "Frontend proxy so'rov chegarasini Content-Length bo'yicha, backend esa Transfer-Encoding: chunked bo'yicha aniqlaydi. So'rovda ikkala header ham bor. WSTG bu holatni qanday ataydi?"
    options:
      - "TE.CL"
      - "CL.CL"
      - "CL.TE: frontend CL ni, backend TE ni qo'llaydi"
      - "Response splitting"
    answer: 2
    explain: "WSTG: CL.TE'da frontend Content-Length'ni, backend esa Transfer-Encoding'ni hisobga oladi. Backend chunked body'ni erta tugatadi va qolgan baytlar keyingi so'rov deb o'qiladi. TE.CL teskarisi."
  - q: "Frontend proxy `/admin` yo'llarini bloklaydi. Smuggling orqali ichki so'rov backend'ga yetib bordi. Nima uchun frontend ACL ishlamadi?"
    options:
      - "Proxy faqat POST so'rovlarni tekshiradi"
      - "Proxy ichki so'rovni bitta tashqi so'rovning body'si deb ko'rdi va uni alohida so'rov sifatida tekshirmadi"
      - "Backend ACL ni o'chirib qo'ygan"
      - "ACL faqat HTTPS'da ishlaydi"
    answer: 1
    explain: "Parser nomuvofiqligi: proxy uchun smuggled bayt body, backend uchun alohida so'rov. Proxy tekshiruvi faqat u ko'rgan so'rovga tegishli, shuning uchun backend'ga yetgan ikkinchi so'rov tekshiruvdan o'tmaydi."
  - q: "Quyidagilardan qaysi biri smuggling'ga qarshi eng ishonchli tuzatish?"
    options:
      - "Proxy va backend ikkalasida ham noaniq xabarni (CL va TE birga, farqli takroriy CL, nom va ikki nuqta orasida bo'shliq) 400 bilan rad etish va ulanishni yopish; komponentlarni yangilab turish"
      - "Content-Length header'ini loglash"
      - "Faqat WAF qoidasi qo'shish"
      - "Backend'da keep-alive'ni yoqish"
    answer: 0
    explain: "Asosiy tuzatish: noaniq xabarni rad etish va chegarani ikkala tomon bir xil talqin qilishiga erishish. WAF qoidasi bitta payload shaklini ushlaydi, parser farqini yo'q qilmaydi; keep-alive esa aksincha, ulanishni qayta ishlatib oqibatni og'irlashtiradi."
  - q: "Mijoz proxy'ga HTTP/2 da so'rov yubordi va unda `transfer-encoding: chunked` header'i bor. Proxy backend'ga HTTP/1.1 bilan uzatadi. Nima to'g'ri?"
    options:
      - "Proxy header'ni o'zgartirmay uzatadi, chunki backend HTTP/1.1 ni tushunadi"
      - "Header'ni kichik harfga o'tkazib uzatadi"
      - "HTTP/2 da bu header muammo emas, chunki ikkala protokol bir xil"
      - "Proxy uni uzatmasligi (olib tashlashi yoki so'rovni rad etishi) kerak: HTTP/2 bu header'ni taqiqlaydi, uzatilsa backend uni haqiqiy chegara deb o'qiydi"
    answer: 3
    explain: "HTTP/2 (RFC 9113) Transfer-Encoding'ni taqiqlaydi. Downgrade paytida tashqaridan kelgan qiymatni o'tkazib yuborish backend'ga proxy ko'rmagan chegara belgisini beradi; xavf aynan tarjima mantig'i RFC kutganidan chetga chiqqanda paydo bo'ladi."
  - q: "Smuggling'dan keyin backend ulanishda ketma-ket 3 so'rov ko'rdi, proxy esa 2 ta yubordi deb hisoblaydi. Proxy javoblarni navbat bo'yicha mijozlarga juftlaydi. Nima bo'ladi?"
    options:
      - "Hammasi to'g'ri: har kim o'z javobini oladi"
      - "Ikkinchi mijoz birinchi navbatdagi emas, smuggled so'rovning javobini oladi: javoblar siljiydi (desinxronizatsiya)"
      - "Proxy ortiqcha javobni darhol yopadi va hech kim zarar ko'rmaydi"
      - "Faqat hujumchi o'z javobini ololmaydi"
    answer: 1
    explain: "Javoblar so'rovlar tartibida qaytadi. Proxy bilmagan ortiqcha so'rov navbatni bir pozitsiyaga siljitadi, shu sababli keyingi foydalanuvchi boshqa so'rovning javobini oladi. Ulanish qayta ishlatilgani uchun zarar hujumchidan boshqalarga o'tadi."
  - q: "`Transfer-Encoding : chunked` (ikki nuqtadan oldin bo'shliq) header'i keldi. RFC 9112 bo'yicha server nima qilishi kerak?"
    options:
      - "Bo'shliqni olib tashlab, header'ni qabul qilish"
      - "Header'ni e'tiborsiz qoldirish"
      - "400 bilan rad etish"
      - "Faqat log yozish"
    answer: 2
    explain: "RFC 9112 maydon nomi va ikki nuqta orasidagi bo'shliqli xabarni 400 bilan rad etishni talab qiladi, chunki ba'zi parser uni tan oladi, boshqasi tanimaydi va chegara haqida kelishmovchilik paydo bo'ladi. Qabul qilish yoki e'tiborsiz qoldirish aynan o'sha nomuvofiqlikni yaratadi."
task:
  title: "Noaniq HTTP xabarni rad etish"
  prompt: |
    `checkHeaders(lines)` xom header qatorlari ro'yxatini oladi (har qator `Nom: qiymat` ko'rinishida) va `"ok"` yoki rad etish sababini qaytaradi. Hozir u hech narsani tekshirmaydi.

    Funksiyani tuzating. Quyidagi holatlarda `"rad"` qaytarsin:

    1. `Content-Length` va `Transfer-Encoding` birga.
    2. `Content-Length` bir necha marta va qiymatlari har xil.
    3. Header nomi va ikki nuqta orasida bo'shliq (yoki nom ichida bo'shliq).
    4. `Transfer-Encoding` qiymati kichik harfga o'tkazilganda aynan `chunked` emas (masalan, `xchunked`, `chunked, identity`).
    5. `Content-Length` qiymati faqat raqamlardan iborat bo'lmasa (`+5`, `5 5`, `-1`, bo'sh).
    6. Boshqa holatlarda `"ok"`. Nom katta-kichik harfga bog'liq emas.
    7. Imzoni o'zgartirmang. Oxirgi oltita `console.log` natijasi: `ok`, `rad`, `rad`, `rad`, `rad`, `ok`.
  lang: ts
  starter: |
    // ZAIF: hech narsani tekshirmaydi
    function checkHeaders(lines: string[]): string {
      return "ok";
    }

    console.log(checkHeaders(["Host: fleet.example", "Content-Length: 12"]));
    console.log(checkHeaders(["Content-Length: 12", "Transfer-Encoding: chunked"]));
    console.log(checkHeaders(["Content-Length: 12", "content-length: 13"]));
    console.log(checkHeaders(["Transfer-Encoding : chunked"]));
    console.log(checkHeaders(["Transfer-Encoding: xchunked"]));
    console.log(checkHeaders(["Host: fleet.example", "transfer-encoding: Chunked"]));
  solution: |
    function checkHeaders(lines: string[]): string {
      const cl: string[] = [];
      let te: string | undefined;
      for (const line of lines) {
        const i = line.indexOf(":");
        if (i < 1) return "rad";
        const rawName = line.slice(0, i);
        if (/\s/.test(rawName)) return "rad";
        const name = rawName.toLowerCase();
        const value = line.slice(i + 1).trim();
        if (name === "content-length") cl.push(value);
        if (name === "transfer-encoding") te = value;
      }
      if (cl.length > 0 && te !== undefined) return "rad";
      if (cl.some((v) => !/^[0-9]+$/.test(v))) return "rad";
      if (new Set(cl).size > 1) return "rad";
      if (te !== undefined && te.toLowerCase() !== "chunked") return "rad";
      return "ok";
    }

    console.log(checkHeaders(["Host: fleet.example", "Content-Length: 12"]));
    console.log(checkHeaders(["Content-Length: 12", "Transfer-Encoding: chunked"]));
    console.log(checkHeaders(["Content-Length: 12", "content-length: 13"]));
    console.log(checkHeaders(["Transfer-Encoding : chunked"]));
    console.log(checkHeaders(["Transfer-Encoding: xchunked"]));
    console.log(checkHeaders(["Host: fleet.example", "transfer-encoding: Chunked"]));
  solutionNotes: |
    - Qoida: noaniq xabar rad etiladi, "tuzatib" qabul qilinmaydi. Tuzatish ikki komponentda turlicha bo'lsa, parser nomuvofiqligi qaytadi.
    - Bir xil qiymatli takroriy `Content-Length` bu yerda ruxsat etilgan; ba'zi tizimlar uni ham rad etadi, qaror siyosatingizga bog'liq.
    - Bu faqat header tekshiruvi: body chegarasini hisoblash, HTTP/2 -> HTTP/1.1 tarjimasi va ulanishni yopish haqiqiy parserda bo'ladi. O'z parseringizni yozmang, sinalgan kutubxona va yangilangan proxy ishlating.
    - Bu siyosat ataylab qat'iy: RFC bo'yicha `gzip, chunked` kabi qiymat qonuniy, lekin bu funksiya uni ham rad etadi. Haqiqiy tizimda ruxsat etilgan kodlashlar ro'yxatini o'zingiz belgilang.
    - Qoldiq risk: faqat bitta komponentda qat'iylik yetmaydi; proxy ham, backend ham bir xil qoidani qo'llashi kerak.
    - HTTP/2 downgrade, H2C upgrade kabi vektorlar bu funksiya doirasidan tashqarida (WSTG ro'yxatida).
  checklist:
    - "CL+TE, farqli CL, nomdagi bo'shliq rad etiladi"
    - "Noto'g'ri Transfer-Encoding va raqamsiz Content-Length rad etiladi"
    - "Nom katta-kichik harfga bog'liq emas"
    - "To'g'ri xabar `ok` oladi"
    - "Qat'iylik ikkala komponentda ham kerakligini ayta olasiz"
---

## Muammo

Zamonaviy ilova oldida kamida bir-ikkita HTTP komponenti turadi: CDN, yuklama balanseri, reverse proxy, API gateway. Ularning har biri so'rovni baytlardan o'qiydi, qayerda bir so'rov tugab, keyingisi boshlanishini hal qiladi, va keyingi komponentga yuboradi. 11-darsda ko'rdik: ikki komponent bir xabarni turlicha o'qisa (parser differential), birinchisi tekshirgan narsa ikkinchisi bajargan narsadan farq qiladi. Bu darsda shu nomuvofiqlikning eng og'ir ko'rinishlaridan biri: request smuggling. Ikkinchisi, cache poisoning va cache deception, keyingi darsda (21-dars).

Request smuggling'da frontend (proxy) va backend so'rov qayerda tugashini turlicha aniqlaydi. Natijada hujumchi bitta ko'ringan so'rov ichiga ikkinchisini "yashirib" yuboradi: proxy uni body deb ko'radi, backend esa alohida so'rov deb qabul qiladi. Proxy darajasidagi nazoratlar (ACL, autentifikatsiya, WAF, rate limit) smuggled so'rovga qo'llanmaydi. OWASP WSTG (WSTG-INJT-16) bu sinfni shunday ta'riflaydi: frontend va backend komponentlarning HTTP so'rovni o'qishdagi nomuvofiqliklaridan kelib chiqadigan zaifliklar; ular doimiy desinxronizatsiya, cache poisoning, credential hijacking va access control bypass'ga olib kelishi mumkin.

Ilovaning o'z kodi bu yerda "to'g'ri" bo'lishi mumkin: muammo komponentlar orasidagi kelishuvda. Avtopark monitoring platformasida odatiy zanjir: CDN, yuklama balanseri, API gateway, NestJS servis. Bu to'rt bo'g'in o'rtasida uchta chegara bor, va har birida ikki parser bir xabarga bir xil ma'no berishi kerak. OWASP Top 10:2025 da bu A02 Security Misconfiguration sinfi: qatlamlararo noto'g'ri sozlama.

Dars hujum usullarini real tizimlarga qarshi qo'llash uchun emas; mexanizmni o'quv modelida, ikkita oddiy parser bilan ko'rsatadi, va asosiy fokus himoyada.

## Asosiy g'oya

### Xabar chegarasi

HTTP/1.1 da bir TCP ulanishida ketma-ket ko'p so'rov o'tishi mumkin. Parser har so'rovning body uzunligini ikki usuldan biri bilan biladi: `Content-Length` (aniq bayt soni) yoki `Transfer-Encoding: chunked` (bo'laklar ketma-ketligi, `0` bo'lagi bilan tugaydi). RFC 9112 (6.1-bo'lim) ikkalasi birga kelganda xavfsizlik xavfini alohida ta'kidlaydi: server bunday so'rovni rad etishi (`MAY`) yoki faqat `Transfer-Encoding` bo'yicha qayta ishlashi mumkin, lekin har holda javob bergach ulanishni yopishi shart (`MUST`). Ya'ni standart rad etishni ixtiyoriy qoldiradi, ulanishni yopishni esa majburiy qiladi. Shu sababli "ulanishni yopish" qadami muhim: u bo'lmasa, o'qilmay qolgan baytlar keyingi so'rov sifatida talqin qilinadi. Amalda eski yoki nostandart komponentlar bu qoidani turlicha qo'llaydi. Frontend `Content-Length`ni, backend `Transfer-Encoding`ni tanlasa, ikkalasi xabar chegarasini turli joyda ko'radi.

WSTG ikki klassik variantni sanaydi: **CL.TE** (frontend Content-Length, backend Transfer-Encoding) va **TE.CL** (aksincha). TE.CL'da frontend `chunked` bo'yicha o'qiydi va butun body'ni uzatadi, backend esa `Content-Length` bo'yicha body'ni kesadi: kesilgan joydan keyingi baytlar backend uchun keyingi so'rovning boshi bo'ladi. Uchinchi umumiy shakl **TE.TE**: ikkala tomon ham `Transfer-Encoding`ni qo'llaydi, lekin biri uni buzib yozilgan qiymatda (masalan, `xchunked` yoki qiymat oldida bo'shliq/belgi) tanimay, `Content-Length`ga qaytadi; natijada vaziyat CL.TE yoki TE.CL'ga aylanadi. TE.TE bayoni umumiy texnik bilim: u WSTG sahifasidan olinmagan va bu darsda alohida sinalmagan. Zamonaviy arxitekturalarda qo'shimcha vektorlar ham bor: HTTP/2 dan HTTP/1.1 ga tarjima (downgrade), H2C upgrade, header normalizatsiyasi farqlari va ulanishlarni protokol chegarasi orqali qayta ishlatish. Qo'shimcha holat: nom va ikki nuqta orasidagi bo'shliq (`Transfer-Encoding : chunked`) kabi buzilgan header'ni bir parser tan oladi, boshqasi e'tiborsiz qoldiradi; RFC 9112 (5.1-bo'lim) bunday xabarni 400 bilan rad etishni talab qiladi (11-dars). `Transfer-Encoding` qiymati tanilmasa, server 501 bilan javob berishi kerak (`SHOULD`), `chunked` bilan tugamaydigan so'rov body'si esa 400 oladi (6.3-bo'lim), chunki uzunlikni aniqlab bo'lmaydi.

Yana ikki amaliy fakt (bu dars manbalari ro'yxatida yo'q: RFC 9113 8.2.2 va MDN `Transfer-Encoding` sahifasi). `Transfer-Encoding` hop-by-hop header: ko'p tugunli ulanishning har bir qismi o'z qiymatini ishlatishi mumkin, shu sababli frontend va backend orasida u turlicha bo'lishi tabiiy. HTTP/2 esa bu header'ni (connection-specific maydon sifatida) taqiqlaydi, shuning uchun HTTP/2 dan HTTP/1.1 ga tarjima paytida proxy uni qayta yasamasligi yoki tashqaridan kelganini o'tkazib yubormasligi kerak. WSTG ham HTTP/2 downgrade o'zi zaiflik emasligini, xavf tarjima mantig'i RFC kutganidan chetga chiqqanda paydo bo'lishini yozadi.

### Nega bu og'ir

Smuggled so'rov backend'ga proxy'ning nazoratidan o'tmasdan yetadi: proxy uchun u oddiy so'rov body'si edi. Shuning uchun proxy darajasidagi `/admin` blokirovkasi, autentifikatsiya header'ini qo'shish, rate limit, WAF aylanib o'tiladi. Bundan tashqari, backend javobni noto'g'ri so'rov bilan juftlashi mumkin (desinxronizatsiya): keyingi foydalanuvchi boshqa so'rovning javobini oladi. Ulanish qayta ishlatilsa (keep-alive), zarar bir hujumchi so'rovdan oshib, boshqa foydalanuvchilarga o'tadi.

### Model: ikki framer

Quyidagi `run` bloki ikkita soddalashtirilgan framer'ni beradi: biri `Content-Length` ni, ikkinchisi `Transfer-Encoding` ni afzal ko'radi, uchinchisi qat'iy (noaniqlikni rad etadi). Bu to'liq HTTP parser emas; faqat chegara qoidasini ko'rsatadi. Hujum payload'i faqat shu o'quv kodi uchun tuzilgan.

```ts run
type Framed = { requests: string[]; error?: string };

// Ikki xil framer: bitta TCP oqimini so'rovlarga ajratadi (o'quv modeli, to'liq HTTP parser emas)
// prefer: "cl" - Content-Length ustun, "te" - Transfer-Encoding ustun, "strict" - noaniqlikni rad etadi
function frame(raw: string, prefer: "cl" | "te" | "strict"): Framed {
  const requests: string[] = [];
  let pos = 0;
  while (pos < raw.length) {
    const end = raw.indexOf("\r\n\r\n", pos);
    if (end < 0) return { requests, error: "to'liq emas" };
    const lines = raw.slice(pos, end).split("\r\n");
    const h = new Map<string, string>();
    for (const l of lines.slice(1)) {
      const i = l.indexOf(":");
      if (i < 1 || /\s/.test(l.slice(0, i))) return { requests, error: `noto'g'ri header: ${JSON.stringify(l)}` };
      h.set(l.slice(0, i).toLowerCase(), l.slice(i + 1).trim());
    }
    const cl = h.get("content-length"), te = h.get("transfer-encoding");
    if (cl && te && prefer === "strict") return { requests, error: "Content-Length va Transfer-Encoding birga: rad etildi" };
    requests.push(lines[0]);
    pos = end + 4;
    const useTe = te !== undefined && (prefer === "te" || (prefer === "strict" && !cl));
    if (useTe) {
      for (;;) { // chunked: "hajm\r\n" + ma'lumot + "\r\n", 0 bilan tugaydi
        const eol = raw.indexOf("\r\n", pos);
        if (eol < 0) return { requests, error: "chunk to'liq emas" };
        const size = parseInt(raw.slice(pos, eol), 16);
        pos = eol + 2 + size + 2;
        if (size === 0) break;
      }
    } else if (cl !== undefined) {
      pos += Number(cl);
    }
  }
  return { requests };
}

const ADMIN_BLOCK = (line: string) => line.split(" ")[1].startsWith("/admin");
const inner = "0\r\n\r\nGET /admin/export HTTP/1.1\r\nHost: fleet.example\r\n\r\n";
const stream =
  "POST /api/note HTTP/1.1\r\nHost: fleet.example\r\n" +
  `Content-Length: ${inner.length}\r\nTransfer-Encoding: chunked\r\n\r\n` + inner;

const f = frame(stream, "cl");   // frontend: Content-Length
const b = frame(stream, "te");   // backend: Transfer-Encoding
console.log("frontend ko'radi:", f.requests);
console.log("backend ko'radi: ", b.requests);
console.log("frontend /admin ni ko'rdimi:", f.requests.some(ADMIN_BLOCK));
console.log("backend /admin ni oldimi:", b.requests.some(ADMIN_BLOCK));
```

```text
frontend ko'radi: [
  "POST /api/note HTTP/1.1"
]
backend ko'radi:  [
  "POST /api/note HTTP/1.1",
  "GET /admin/export HTTP/1.1"
]
frontend /admin ni ko'rdimi: false
backend /admin ni oldimi: true
```

Frontend bitta so'rov ko'rdi va `/admin` ACL'idan o'tkazdi; backend ikkita so'rov oldi, ikkinchisi ACL'dan o'tmagan `/admin/export`.

## Chuqurroq: proxy zanjiri va desinxronizatsiya

### Zanjirda har bo'g'in o'z parseri

Zanjirda n ta HTTP komponenti bo'lsa, n-1 ta chegara bor va har chegarada xabar qayta o'qiladi va ko'pincha qayta yoziladi. Har bir bo'g'in turli dasturda yozilgan bo'lishi mumkin (CDN, nginx yoki envoy, framework'ning o'z serveri), shuning uchun "bir xil RFC'ni o'qigan" degan taxmin yetarli emas. RFC 9112 6.1-bo'lim ko'rsatganidek, standartning o'zi noaniq holatda rad etishni ixtiyoriy qoldiradi, ulanishni yopishni esa majburiy qiladi; amalda bo'g'inlar bu tanlovni turlicha hal qiladi. Muhim xulosa: himoya faqat bir bo'g'inda emas, har chegarada kerak, va eng zaif bo'g'in zanjirning darajasini belgilaydi.

### Ulanishni qayta ishlatish va javoblar navbati

Proxy va backend o'rtasidagi TCP ulanish ko'pincha ko'p mijoz so'rovi uchun qayta ishlatiladi (connection pooling), chunki har so'rovga yangi ulanish ochish qimmat. HTTP/1.1 da javoblar so'rovlar yuborilgan tartibda qaytadi, proxy esa javoblarni shu tartib bo'yicha mijozlarga juftlaydi. Smuggled so'rov proxy hisobiga kirmagan: backend uchun u haqiqiy so'rov va unga javob tayyorlanadi, proxy esa bu javobni kutmagan. Natija: navbat bir pozitsiyaga siljiydi va keyingi foydalanuvchi boshqa so'rovning javobini oladi. WSTG buni doimiy desinxronizatsiya deb ataydi. Quyidagi o'quv modeli shuni ko'rsatadi: faqat navbat mantig'i, haqiqiy tarmoq yo'q.

```ts run
// Smuggling'dan keyin backend bir ulanishda 3 ta so'rov ko'rdi (proxy esa faqat 2 tasini yuborgan)
const backendSaw = ["POST /api/note", "GET /admin/export", "GET /api/vehicles"];
const backendReplies = backendSaw.map((r) => `javob: ${r}`);
// Proxy navbati: birinchi hujumchi so'rovi, ikkinchi qurbon so'rovi
const proxyQueue = ["hujumchi", "qurbon"];
proxyQueue.forEach((who, i) => console.log(`${who} oldi -> ${backendReplies[i]}`));
console.log("hech kimga juftlanmagan:", JSON.stringify(backendReplies.slice(proxyQueue.length)));
```

```text
hujumchi oldi -> javob: POST /api/note
qurbon oldi -> javob: GET /admin/export
hech kimga juftlanmagan: ["javob: GET /api/vehicles"]
```

Qurbon o'zi so'ramagan `/admin/export` javobini oldi, uning haqiqiy javobi esa navbatda qoldi va keyingi foydalanuvchiga tushadi. Bu model soddalashtirilgan: real desinxronizatsiya ulanishning vaqt va bufer holatiga bog'liq.

### Nimani kuzatish kerak

Smuggling urinishi odatda iz qoldiradi: backend log'ida proxy log'ida yo'q so'rovlar (proxy hech qachon `/admin/export` ni o'tkazmagan, lekin backend uni bajargan), noodatiy 400 va 501 javoblar ulushining oshishi, bir ulanishda kutilmagan 404'lar. Bu muallifning amaliy tavsiyasi, standartdan olingan qoida emas: proxy va backend log'larini umumiy request ID bilan bog'lang, shunda "faqat backend ko'rgan" so'rovni topish mumkin.

### Smuggling'dan himoya

Asosiy qoida 11-darsdagi bilan bir: noaniq xabarni rad eting, "tuzatib" yubormang. Aniq choralar:

- Frontend va backend o'rtasida bir xil, yangilangan HTTP kutubxonasi/proxy ishlating; ularni muntazam yangilang (zaifliklarni boshqarish va yangilash jarayoni, 92-dars).
- Noaniq xabarlarni (CL va TE birga, takrorlangan farqli CL, buzilgan header nomi, noto'g'ri TE qiymati) ikkala tomonda ham 400 bilan rad eting va ulanishni yoping.
- Imkon bo'lsa, proxy va backend o'rtasida HTTP/2 yoki ulanishni qayta ishlatmaslik (har so'rov uchun alohida ulanish) variantidan foydalaning; WSTG ro'yxati HTTP/2 downgrade va H2C vektorlarini ham sanaydi. Har so'rovga alohida ulanish desinxronizatsiyani cheklaydi, lekin latency va resurs narxini oshiradi.
- WAF qoidasi parser farqini yo'qotmaydi, u faqat ma'lum payload shakllarini ushlaydi. Himoya darajasi sifatida qo'shing, birlamchi chora sifatida emas.

## Misol: bir so'rov ichidagi ikkinchi so'rov

Quyidagi misol yuqoridagi framer'larni qayta ishlatadi. Frontend ACL: `/admin` bilan boshlanadigan yo'llar bloklanadi. Hamma narsa o'quv modeli.

### 1. Zaif kod

Frontend `Content-Length`, backend `Transfer-Encoding` ni afzal ko'radi, noaniqlik rad etilmaydi:

```ts run
type Framed = { requests: string[]; error?: string };

// Ikki xil framer: bitta TCP oqimini so'rovlarga ajratadi (o'quv modeli, to'liq HTTP parser emas)
// prefer: "cl" - Content-Length ustun, "te" - Transfer-Encoding ustun, "strict" - noaniqlikni rad etadi
function frame(raw: string, prefer: "cl" | "te" | "strict"): Framed {
  const requests: string[] = [];
  let pos = 0;
  while (pos < raw.length) {
    const end = raw.indexOf("\r\n\r\n", pos);
    if (end < 0) return { requests, error: "to'liq emas" };
    const lines = raw.slice(pos, end).split("\r\n");
    const h = new Map<string, string>();
    for (const l of lines.slice(1)) {
      const i = l.indexOf(":");
      if (i < 1 || /\s/.test(l.slice(0, i))) return { requests, error: `noto'g'ri header: ${JSON.stringify(l)}` };
      h.set(l.slice(0, i).toLowerCase(), l.slice(i + 1).trim());
    }
    const cl = h.get("content-length"), te = h.get("transfer-encoding");
    if (cl && te && prefer === "strict") return { requests, error: "Content-Length va Transfer-Encoding birga: rad etildi" };
    requests.push(lines[0]);
    pos = end + 4;
    const useTe = te !== undefined && (prefer === "te" || (prefer === "strict" && !cl));
    if (useTe) {
      for (;;) { // chunked: "hajm\r\n" + ma'lumot + "\r\n", 0 bilan tugaydi
        const eol = raw.indexOf("\r\n", pos);
        if (eol < 0) return { requests, error: "chunk to'liq emas" };
        const size = parseInt(raw.slice(pos, eol), 16);
        pos = eol + 2 + size + 2;
        if (size === 0) break;
      }
    } else if (cl !== undefined) {
      pos += Number(cl);
    }
  }
  return { requests };
}

const ADMIN_BLOCK = (line: string) => line.split(" ")[1].startsWith("/admin");

// ZAIF: ikki komponent turlicha chegara tanlaydi
function frontendAllows(raw: string): boolean {
  return !frame(raw, "cl").requests.some(ADMIN_BLOCK);
}
function backendHandles(raw: string): string[] {
  return frame(raw, "te").requests;
}

const normal = "GET /api/vehicles HTTP/1.1\r\nHost: fleet.example\r\n\r\n";
console.log("oddiy so'rov:", frontendAllows(normal), backendHandles(normal));
const direct = "GET /admin/export HTTP/1.1\r\nHost: fleet.example\r\n\r\n";
console.log("to'g'ridan-to'g'ri /admin:", frontendAllows(direct));
```

```text
oddiy so'rov: true [
  "GET /api/vehicles HTTP/1.1"
]
to'g'ridan-to'g'ri /admin: false
```

### 2. Hujum

> **Ta'lim maqsadida.** Bu request smuggling usuli faqat shu darsning o'quv kodida ko'rsatiladi; uni o'z tizimingizda yoki yozma ruxsat va kelishilgan doira bilan sinang. Ruxsatsiz qo'llash Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 9-dars.

To'g'ridan-to'g'ri `/admin` so'rovi frontend ACL'idan o'tmaydi. Hujumchi esa uni ruxsat etilgan `POST /api/note` so'rovining body'siga o'rab yuboradi va ikkala header'ni qo'yadi:

```ts run
type Framed = { requests: string[]; error?: string };

// Ikki xil framer: bitta TCP oqimini so'rovlarga ajratadi (o'quv modeli, to'liq HTTP parser emas)
// prefer: "cl" - Content-Length ustun, "te" - Transfer-Encoding ustun, "strict" - noaniqlikni rad etadi
function frame(raw: string, prefer: "cl" | "te" | "strict"): Framed {
  const requests: string[] = [];
  let pos = 0;
  while (pos < raw.length) {
    const end = raw.indexOf("\r\n\r\n", pos);
    if (end < 0) return { requests, error: "to'liq emas" };
    const lines = raw.slice(pos, end).split("\r\n");
    const h = new Map<string, string>();
    for (const l of lines.slice(1)) {
      const i = l.indexOf(":");
      if (i < 1 || /\s/.test(l.slice(0, i))) return { requests, error: `noto'g'ri header: ${JSON.stringify(l)}` };
      h.set(l.slice(0, i).toLowerCase(), l.slice(i + 1).trim());
    }
    const cl = h.get("content-length"), te = h.get("transfer-encoding");
    if (cl && te && prefer === "strict") return { requests, error: "Content-Length va Transfer-Encoding birga: rad etildi" };
    requests.push(lines[0]);
    pos = end + 4;
    const useTe = te !== undefined && (prefer === "te" || (prefer === "strict" && !cl));
    if (useTe) {
      for (;;) { // chunked: "hajm\r\n" + ma'lumot + "\r\n", 0 bilan tugaydi
        const eol = raw.indexOf("\r\n", pos);
        if (eol < 0) return { requests, error: "chunk to'liq emas" };
        const size = parseInt(raw.slice(pos, eol), 16);
        pos = eol + 2 + size + 2;
        if (size === 0) break;
      }
    } else if (cl !== undefined) {
      pos += Number(cl);
    }
  }
  return { requests };
}

const ADMIN_BLOCK = (line: string) => line.split(" ")[1].startsWith("/admin");
const inner = "0\r\n\r\nGET /admin/export HTTP/1.1\r\nHost: fleet.example\r\n\r\n";
const stream =
  "POST /api/note HTTP/1.1\r\nHost: fleet.example\r\n" +
  `Content-Length: ${inner.length}\r\nTransfer-Encoding: chunked\r\n\r\n` + inner;

function frontendAllows(raw: string): boolean {
  return !frame(raw, "cl").requests.some(ADMIN_BLOCK);
}
function backendHandles(raw: string): string[] {
  return frame(raw, "te").requests;
}

console.log("frontend ruxsat berdi:", frontendAllows(stream));
console.log("backend bajaradi:", backendHandles(stream));
```

```text
frontend ruxsat berdi: true
backend bajaradi: [
  "POST /api/note HTTP/1.1",
  "GET /admin/export HTTP/1.1"
]
```

Frontend `/admin` ni ko'rmadi, shuning uchun ruxsat berdi. Backend esa `GET /admin/export` ni alohida so'rov sifatida oldi. ACL aylanib o'tildi.

### 3. Tuzatilgan kod

Ikkala komponent ham noaniq xabarni rad etadi:

```ts run
type Framed = { requests: string[]; error?: string };

// Ikki xil framer: bitta TCP oqimini so'rovlarga ajratadi (o'quv modeli, to'liq HTTP parser emas)
// prefer: "cl" - Content-Length ustun, "te" - Transfer-Encoding ustun, "strict" - noaniqlikni rad etadi
function frame(raw: string, prefer: "cl" | "te" | "strict"): Framed {
  const requests: string[] = [];
  let pos = 0;
  while (pos < raw.length) {
    const end = raw.indexOf("\r\n\r\n", pos);
    if (end < 0) return { requests, error: "to'liq emas" };
    const lines = raw.slice(pos, end).split("\r\n");
    const h = new Map<string, string>();
    for (const l of lines.slice(1)) {
      const i = l.indexOf(":");
      if (i < 1 || /\s/.test(l.slice(0, i))) return { requests, error: `noto'g'ri header: ${JSON.stringify(l)}` };
      h.set(l.slice(0, i).toLowerCase(), l.slice(i + 1).trim());
    }
    const cl = h.get("content-length"), te = h.get("transfer-encoding");
    if (cl && te && prefer === "strict") return { requests, error: "Content-Length va Transfer-Encoding birga: rad etildi" };
    requests.push(lines[0]);
    pos = end + 4;
    const useTe = te !== undefined && (prefer === "te" || (prefer === "strict" && !cl));
    if (useTe) {
      for (;;) { // chunked: "hajm\r\n" + ma'lumot + "\r\n", 0 bilan tugaydi
        const eol = raw.indexOf("\r\n", pos);
        if (eol < 0) return { requests, error: "chunk to'liq emas" };
        const size = parseInt(raw.slice(pos, eol), 16);
        pos = eol + 2 + size + 2;
        if (size === 0) break;
      }
    } else if (cl !== undefined) {
      pos += Number(cl);
    }
  }
  return { requests };
}

const ADMIN_BLOCK = (line: string) => line.split(" ")[1].startsWith("/admin");
const inner = "0\r\n\r\nGET /admin/export HTTP/1.1\r\nHost: fleet.example\r\n\r\n";
const stream =
  "POST /api/note HTTP/1.1\r\nHost: fleet.example\r\n" +
  `Content-Length: ${inner.length}\r\nTransfer-Encoding: chunked\r\n\r\n` + inner;

function frontendAllows(raw: string): boolean {
  const r = frame(raw, "strict");
  return !r.error && !r.requests.some(ADMIN_BLOCK);
}
function backendHandles(raw: string): string[] | string {
  const r = frame(raw, "strict");
  return r.error ? `400: ${r.error}` : r.requests;
}

const normal = "GET /api/vehicles HTTP/1.1\r\nHost: fleet.example\r\n\r\n";
console.log("oddiy:", frontendAllows(normal), backendHandles(normal));
console.log("hujum:", frontendAllows(stream), backendHandles(stream));
```

```text
oddiy: true [
  "GET /api/vehicles HTTP/1.1"
]
hujum: false 400: Content-Length va Transfer-Encoding birga: rad etildi
```

Tuzatish nima uchun yetarli. Invariant: chegara haqida ikki talqin bo'lishi mumkin bo'lgan xabar hech bir komponentdan o'tmaydi. Ko'rsatilgan CL.TE hujumi ikkala tomonda rad etiladi, oddiy so'rov esa o'zgarishsiz o'tadi. Kerak bo'lsa ikkala komponent ulanishni ham yopadi, shuning uchun qolgan baytlar keyingi so'rov sifatida o'qilmaydi.

Yopilmagani. Birinchidan, bu faqat CL va TE birga kelgan holat va modeldagi header tekshiruvlari; real parser va proxy'da HTTP/2 tarjimasi, boshqa kodlashlar va chunk kengaytmalari kabi nozik holatlar bor. Ikkinchidan, qat'iylik ikkala komponentda bo'lishi kerak; faqat backend yoki faqat frontend yetarli emas, chunki biri noaniq xabarni qabul qilib, ikkinchisiga "tuzatib" uzatishi mumkin. Uchinchidan, parser xatolari tizimdagi dasturiy ta'minot zaifliklari sifatida paydo bo'ladi: ularni yangilash orqali yopasiz.

## Qachon qo'llamaslik kerak

- Hamma xabarni qat'iy rad etish eski mijoz yoki IoT qurilmalarini uzishi mumkin. Avtopark trekerlarining ba'zilari noodatiy HTTP yuboradi. Bunday qurilmalar uchun alohida endpoint va monitoring qo'ying; rad etilgan so'rovlar sonini kuzating.
- Agar ilovangiz oldida hech qanday proxy bo'lmasa (bitta server ulanishni o'zi qabul qilsa), smuggling vektori yo'q. Lekin odatda CDN yoki balanser keyinroq qo'shiladi, va bu farazni qayta ko'rib chiqish kerak.
- Qat'iy rad etish faqat o'zingiz boshqaradigan bo'g'inlarda to'liq ishlaydi. Zanjirda boshqa tashkilot CDN'i bo'lsa, uning parserini o'zgartira olmaysiz: unga ishonmasdan, o'z backend'ingizda noaniq xabarni rad eting va yangilanishlarni kuzating.
- Har so'rovga alohida ulanish ochish (connection pooling'siz) smuggling oqibatini cheklaydi, lekin yuklama yuqori bo'lsa latency va resursni oshiradi. Uni o'lchamasdan yoqmang.
- Smuggling tekshiruvlarini faqat o'z tizimingizda va ruxsat bilan qiling (9-dars). Real tizimlarga qarshi bu payload'larni ishlatish noqonuniy bo'lishi mumkin.

## Stack'da: Node.js va reverse proxy

Node.js hujjatiga ko'ra `insecureHTTPParser` standart `false`, ya'ni qat'iy parser yoqilgan. `--insecure-http-parser` (yoki server/mijoz opsiyasi) uni bo'shatadi: parser `Transfer-Encoding` va `Content-Length` birga kelgan xabarni, noto'g'ri header qiymatlarini, `chunked` dan keyingi qo'shimcha kodlashlarni va `\r\n` o'rniga `\n` ajratgichni ham qabul qiladi. Hujjat o'zi "ishlatmaslik kerak" deydi; eski qurilmalar uchun kerak bo'lsa ham, uni faqat alohida, proxy orqasidagi izolyatsiyalangan servisda yoqing va Node.js ni yangilab turing. Quyidagi kod ishga tushirilmaydi (server kerak), sintaksis jihatidan to'g'ri TypeScript: opsiya aniq `false` qilib yozilgan, shunda keyinchalik kimdir uni o'zgartirsa kod review'da ko'rinadi.

```ts
import { createServer } from "node:http";

// Qat'iy parser (standart qiymat) aniq yozilgan: noaniq xabar parser darajasida rad etiladi
const server = createServer({ insecureHTTPParser: false }, (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ path: req.url }));
});

// Parser rad etgan xabar 'clientError' hodisasi bilan keladi: 400 qaytarib, ulanishni yopamiz
server.on("clientError", (_err, socket) => {
  socket.end("HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n");
});

server.listen(3000);
```

Ilova darajasida: `trustProxy` ni to'g'ri sozlang (11-dars) va proxy bilan backend orasidagi ulanishni imkon qadar HTTP/2 yoki yangilangan, bir xil kutubxona bilan quring. Proxy darajasida (nginx, envoy, CDN) sozlamalar mahsulotga bog'liq: HTTP/1.1 dan HTTP/2 ga tarjima qilinadigan joyni va CL/TE bilan ishlash qoidasini mahsulot hujjatidan tekshiring; bu dars ularning aniq direktivalarini keltirmaydi. Keshlash tomoni (Cache-Control, Vary, cache kaliti) keyingi darsda.

## Xulosa

- Request smuggling frontend va backend so'rov chegarasini turlicha topganda yuzaga keladi (CL.TE, TE.CL va HTTP/2 downgrade variantlari); smuggled so'rov proxy nazoratlarini aylanib o'tadi.
- Zanjirda har chegarada qat'iylik kerak: bitta bo'g'indagi "yumshoq" parser butun zanjirni zaiflashtiradi.
- Ulanish qayta ishlatilsa, javoblar navbati siljiydi (desinxronizatsiya) va zarar boshqa foydalanuvchilarga o'tadi.
- Himoya: noaniq xabarni ikkala komponentda rad etish va ulanishni yopish, bir xil va yangilangan parser, imkon bo'lsa HTTP/2 yoki alohida ulanish.
- WAF qoidasi parser farqini yo'q qilmaydi, faqat qo'shimcha qatlam.
- Bu hujumlarni faqat o'z o'quv muhitingizda sinang; qat'iylik haqiqiy proxy va serverlarda yangilanish orqali ta'minlanadi.
