---
n: 74
slug: http11-wire
title: "HTTP/1.1 wire format: parsing, Content-Length va chunked"
summary: "HTTP/1.1 xabari baytlarda: start line, header'lar, bo'sh qator va body; body uzunligini aniqlashning uch yo'li (Content-Length, chunked, ulanish yopilishi) va RFC 9112 dagi ustuvorlik tartibi. Chunked kodlash formati, chunk extension va trailer. Qat'iy parsing nega muhim va request smuggling'ning mohiyati (faqat himoya nuqtai nazaridan). Real chiqishlar: curl --raw, Node.js serverning 400 sabablari. Mashq: chunked decoder yozish."
duration: 55
sources:
  - id: rfc9112
    note: "2.2 (parsing: bare LF, bo'sh joy), 5.1 va 5.2 (header nomidan oldingi bo'sh joy, obs-fold), 6.1 (Transfer-Encoding), 6.3 (body uzunligini aniqlash tartibi), 7.1 (chunked format, chunk extension, trailer), 7.1.3 (decoding algoritmi), 11.2 (request smuggling)"
  - id: rfc9110
    note: "Header va trailer maydonlari, 6.5 (trailer'lar), xabar mazmuni; framing HTTP versiyasiga bog'liq ekani"
  - id: portswigger-smuggling
    note: "Request smuggling'ning umumiy mohiyati: front-end va back-end xabar chegarasini turlicha aniqlashi; himoya choralari (faqat tushuncha darajasida)"
quiz:
  - q: "Javobda `Content-Length: 25` bor, lekin server yozish paytida xatoga uchrab faqat 10 bayt yubordi va ulanishni ochiq qoldirdi. Klient nima qiladi?"
    options:
      - "10 baytni to'liq javob deb oladi: Content-Length maslahat xarakterida bo'ladi"
      - "Darhol xato beradi, chunki birinchi paketdagi baytlar 25 ta emas"
      - "Qolgan 15 baytni kutadi: osilib qoladi yoki timeout oladi"
      - "Ulanishni o'zi yopadi va kelgan 10 baytni to'liq javob deb hisoblaydi"
    answer: 2
    explain: "Content-Length body'ning aniq uzunligi: qabul qiluvchi shuncha bayt kelguncha kutadi. Ulanish yopilmasa, klient qolgan baytlarni kutadi (idle timeout yoki ilova timeout'i gacha). Ulanish yopilsa, klient javobni to'liq emas deb hisoblashi kerak. Shuning uchun uzunlik oldindan noma'lum bo'lsa chunked ishlatiladi."
  - q: "`Transfer-Encoding: chunked` va `Content-Length: 5` birga kelgan so'rovni qat'iy server qanday qayta ishlaydi?"
    options:
      - "Content-Length bo'yicha 5 bayt o'qiydi, chunked'ni e'tiborsiz qoldirib davom etadi"
      - "Ikkala usulda ham o'qib, kattaroq uzunlik chiqqanini tanlaydi va ulanishni saqlaydi"
      - "Ikkalasidan bir xil uzunlik chiqadi, shuning uchun so'rovni odatdagidek bajaradi"
      - "400 bilan rad etadi yoki faqat chunked bo'yicha o'qib, ulanishni yopadi"
    answer: 3
    explain: "RFC 9112 6.3: Transfer-Encoding Content-Length'dan ustun, lekin bunday xabar shubhali, server uni rad etishi mumkin va ulanishni yopishi shart. Ikki tugun bu xabarni turlicha o'qisa, ular xabar chegarasi haqida kelisha olmaydi, bu request smuggling'ning asosi. Darsdagi Node.js server aynan 400 qaytardi."
  - q: "Chunked tanada `1A\\r\\n` + 26 bayt ma'lumot + `\\r\\n` keldi. Chunk-size nima va u necha bayt?"
    options:
      - "O'nlik 1 soni va 'A' belgisi: chunk 1 bayt, 'A' esa kengaytma"
      - "O'n oltilik (hex) son: 0x1A, ya'ni 26 bayt ma'lumot"
      - "Sakkizlik son bo'lishi kerak, 1A noto'g'ri: xato"
      - "O'nlik yozuv: 1 va A (10) qo'shilib, 11 bayt"
    answer: 1
    explain: "chunk-size har doim o'n oltilik raqamlar (HEXDIG, katta-kichik harf farqsiz). 1A = 26. Shuning uchun decoder parseInt(x, 16) ishlatishi va boshqa belgi kelsa xato berishi kerak. Chunk-data uzunligi shu son bilan aniqlanadi, ichida CRLF bo'lsa ham."
  - q: "Chunked javobning oxirida `0\\r\\nX-Rows: 5\\r\\n\\r\\n` keldi. `X-Rows` nima va unga ishonish mumkinmi?"
    options:
      - "Trailer maydoni: oraliq tugunlar tashlab yuborishi mumkin, mantiqni bog'lamang"
      - "Javob boshida kelishi kerak bo'lgan oddiy header: joyi noto'g'ri, server xatosi"
      - "Chunk extension: har chunk bilan birga yuborilishi majburiy bo'lgan parametr"
      - "Oxirgi chunk'ning ma'lumoti: u body'ning bir qismi sifatida o'qilishi shart"
    answer: 0
    explain: "Chunked tugagandan keyin (0 uzunlikli last-chunk) trailer-section kelishi mumkin: header'ga o'xshash qatorlar, bo'sh qator bilan tugaydi. Ularni faqat ruxsat etilgan maydonlar uchun yuborish mumkin va oraliq tugunlar ularni tashlab yuborishi mumkin. Chunk extension esa chunk-size'dan keyin ';' bilan yoziladi."
  - q: "Backend dasturchi so'rovni qo'lda `split('\\n')` bilan parse qilmoqchi. Nima uchun bu production uchun xavfli?"
    options:
      - "HTTP matnli protokol, shuning uchun qo'lda parse qilish eng tez va xavfsiz yo'l"
      - "`split` katta so'rovda sekin ishlaydi: xavf faqat unumdorlikda, ma'noda emas"
      - "Chegara holatlari qat'iy rad etilmasa, ikki tugun xabar chegarasini turlicha ko'radi"
      - "Faqat HTTPS'da xavfli: shifr ochilgach qatorlar `\\r\\n` bo'lmay qolishi mumkin"
    answer: 2
    explain: "Parsing xatolari odatda ikki tugunning kelishmovchiligi sifatida zaiflik bo'ladi: bittasi bo'sh joyni, bare LF'ni yoki ikkinchi Content-Length'ni qabul qiladi, ikkinchisi rad etadi. Shuning uchun tayyor, qat'iy parser (llhttp kabi) ishlating va noaniq xabarni rad eting. HTTPS bu muammoni hal qilmaydi: u tashiladigan baytlarni shifrlaydi, ularning ma'nosini emas."
  - q: "API ko'p MB'lik eksportni oldindan hajmini bilmay, qator-qator yuboradi. Gateway esa `411 Length Required` qaytaradi. Nima bo'ldi va nima qilish mumkin?"
    options:
      - "Server HTTP/1.0 ishlatyapti: muammoni faqat HTTP/2 ga o'tish bilan hal qilsa bo'ladi"
      - "Gateway chunked so'rov body'sini qabul qilmaydi: Content-Length yoki sozlama kerak"
      - "Chunked javob noto'g'ri formatlangan: gateway oxirgi nol uzunlikli chunk'ni topmagan"
      - "Chunked bilan birga `Content-Length: 0` qo'shish kerak, shunda gateway qabul qiladi"
    answer: 1
    explain: "Ba'zi gateway'lar chunked so'rov body'sini qabul qilmaydi yoki oldindan uzunlikni talab qiladi; RFC 9112 6.3 ham uzunlik oldindan ma'lum bo'lsa Content-Length ishlatishni tavsiya qiladi. Javobni chunked yuborish alohida masala: u oqimli yuborishga imkon beradi va bunday cheklovga ega emas (gateway uni buferlashi mumkin, lekin 411 qaytarmaydi)."
task:
  title: "Chunked decoder"
  lang: ts
  prompt: |
    `decodeChunked(buf)` funksiyasini yozing: `Uint8Array` ichidagi `chunked` kodlangan body'ni (RFC 9112 7.1) dekod qilsin va `{ body, trailers, consumed }` qaytarsin.

    - `body` - barcha chunk ma'lumotlari ketma-ket (`Uint8Array`); `trailers` - trailer maydonlari (`{ "x-rows": "5" }`, nomlar kichik harfda, qiymat bo'sh joysiz); `consumed` - bufer'dan nechta bayt o'qilgani (oxirgi bo'sh qator ham hisobga olinadi; undan keyingi baytlar keyingi xabarniki).
    - `chunk-size` o'n oltilik son (katta-kichik harf farqsiz); `;` dan keyingi chunk extension e'tiborsiz qoldiriladi.
    - Chunk ma'lumotining uzunligi faqat chunk-size bilan aniqlanadi (ichida CRLF bo'lishi mumkin).
    - Ma'lumot hali to'liq kelmagan bo'lsa `null` qaytaring (qabul qiluvchi yana bayt kutadi).
    - `chunk-size` o'n oltilik raqamlardan iborat bo'lmasa yoki chunk ma'lumotidan keyin CRLF kelmasa `Error` tashlang.

    `net.ascii` va `net.concat` kutubxona funksiyalaridan foydalanishingiz mumkin. Testlar bir nechta kirish baytlarida natijani tekshiradi.
  starter: |
    type Decoded = { body: Uint8Array; trailers: Record<string, string>; consumed: number };

    function decodeChunked(buf: Uint8Array): Decoded | null {
      // TODO: chunk-size (hex) qatorini o'qing, ma'lumotni oling, last-chunk va trailer'larni o'qing.
      return { body: new Uint8Array(0), trailers: {}, consumed: 0 };
    }

    const wire = net.fromAscii("5\r\nhello\r\n6;note=a\r\n world\r\n0\r\nX-Rows: 2\r\n\r\nGET /");
    const r = decodeChunked(wire);
    console.log(r && net.ascii(r.body), r && r.trailers, r && r.consumed);
  solution: |
    type Decoded = { body: Uint8Array; trailers: Record<string, string>; consumed: number };

    function decodeChunked(buf: Uint8Array): Decoded | null {
      let pos = 0;
      const parts: Uint8Array[] = [];
      const readLine = (): string | null => {
        for (let i = pos; i + 1 < buf.length; i++) {
          if (buf[i] === 13 && buf[i + 1] === 10) {
            const s = net.ascii(buf.subarray(pos, i));
            pos = i + 2;
            return s;
          }
        }
        return null;
      };
      for (;;) {
        const line = readLine();
        if (line === null) return null;
        const sizeText = line.split(";")[0].trim();
        if (!/^[0-9a-fA-F]+$/.test(sizeText)) throw new Error("noto'g'ri chunk-size: " + sizeText);
        const size = parseInt(sizeText, 16);
        if (size === 0) break;
        if (pos + size + 2 > buf.length) return null;
        parts.push(buf.subarray(pos, pos + size));
        pos += size;
        if (buf[pos] !== 13 || buf[pos + 1] !== 10) throw new Error("chunk ma'lumotidan keyin CRLF yo'q");
        pos += 2;
      }
      const trailers: Record<string, string> = {};
      for (;;) {
        const line = readLine();
        if (line === null) return null;
        if (line === "") break;
        const i = line.indexOf(":");
        if (i <= 0) throw new Error("noto'g'ri trailer qatori");
        trailers[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
      }
      return { body: parts.length ? net.concat(...parts) : new Uint8Array(0), trailers, consumed: pos };
    }

    const wire = net.fromAscii("5\r\nhello\r\n6;note=a\r\n world\r\n0\r\nX-Rows: 2\r\n\r\nGET /");
    const r = decodeChunked(wire);
    console.log(r && net.ascii(r.body), r && r.trailers, r && r.consumed);
  solutionNotes: |
    - Decoder RFC 9112 7.1.3 dagi algoritm: chunk-size qatorini o'qing, o'sha uzunlikdagi ma'lumotni oling va CRLF'ni tekshiring, nol uzunlikli chunk'gacha takrorlang, keyin trailer qatorlarini bo'sh qatorgacha o'qing.
    - Ma'lumot uzunligi faqat chunk-size bilan aniqlanadi, shuning uchun body ichidagi `\r\n` decoder'ni chalg'itmaydi. `;` dan keyingisi (extension) tashlab yuboriladi.
    - Bufer'da yetarli bayt bo'lmasa `null` qaytariladi: bu xato emas, qabul qiluvchi ko'proq o'qishi kerak. Noto'g'ri formatda esa xato tashlanadi: yumshoq parser smuggling zaifligining manbai.
    - `consumed` oxirgi bo'sh qatordan keyingi offset: pipelined yoki keyingi xabar baytlari shu joydan boshlanadi.
  checklist:
    - "chunk-size o'n oltilik o'qiladi, extension tashlanadi"
    - "Ma'lumot uzunligi chunk-size bilan olinadi, ichidagi CRLF e'tiborga olinmaydi"
    - "Trailer'lar bo'sh qatorgacha o'qiladi, nomlar kichik harfda"
    - "To'liq kelmagan kirishda null, noto'g'ri formatda xato"
    - "consumed to'g'ri: undan keyingi baytlar keyingi xabarniki"
---

## Muammo

Mikroservisingiz gateway orqasida ishlaydi. Ba'zi mijozlar ba'zan `400 Bad Request` oladi, ilova loglarida esa shu so'rov umuman yo'q: ularni gateway yoki Node.js'ning o'zi parser darajasida rad etgan. Boshqa muammo: eksport endpoint'i 3 daqiqa davomida qator-qator javob yuboradi, lekin `Content-Length` ni oldindan bilmaydi, klient esa javob "tugamagan"dek osilib turadi. Yana: tarmoq uzilganda klient yarim javobni to'liq deb qabul qilib, qisqargan faylni saqlab qo'yadi.

Bularning hammasi bitta savolga qaytadi: **qabul qiluvchi HTTP/1.1 xabarining qayerda tugashini qanday biladi?** TCP bayt oqimi (40-dars) xabar chegarasini bilmaydi: bir `read()` yarim xabar, bitta xabar yoki ikkita xabarning boshini qaytarishi mumkin. Chegarani HTTP'ning o'zi baytlar ichida belgilaydi va ikki tugun bu qoidani turlicha o'qisa, jiddiy xavfsizlik teshigi paydo bo'ladi (request smuggling). Bu darsda xabar baytlarini o'qiymiz, body uzunligi qoidalarini RFC bilan solishtiramiz va chunked decoder yozamiz. Metod va status ma'nolari 73-darsda, ulanishni qayta ishlatish 75-darsda.

## Asosiy g'oya

### Xabar - matn, chegara - qoida

HTTP/1.1 xabari to'rt qismdan iborat:

1. start line: so'rovda `GET /orders/42 HTTP/1.1` (metod, request-target, versiya), javobda `HTTP/1.1 200 OK` (versiya, status kod, sabab matni);
2. header qatorlari: `Nom: qiymat`;
3. bo'sh qator: header'lar tugaganini bildiradi;
4. ixtiyoriy body.

Qatorlar `CRLF` (`\r\n`, 0x0D 0x0A) bilan tugaydi. Header qismini parser bo'sh qatorgacha o'qiydi: bo'sh qator ko'rinsa, header'lar tugadi. Body qayerda tugashi esa matndan ko'rinmaydi: uni header'lardagi maxsus maydonlar belgilaydi.

### Body uzunligini aniqlash

RFC 9112 6.3 qabul qiluvchi qo'llaydigan qoidalarni aniq tartibda beradi (ixtisoslashgan holatlardan tashqari):

1. `HEAD` javobi, hamda `1xx`, `204` va `304` javoblarida body yo'q: xabar header'lardan keyingi bo'sh qatorda tugaydi.
2. `Transfer-Encoding` bor va `chunked` oxirgi kodlash bo'lsa, body chunk'lar ketma-ketligi sifatida o'qiladi. `Transfer-Encoding` bilan `Content-Length` birga kelsa, birinchisi ustun; oraliq tugun `Content-Length` ni olib tashlashi shart, server esa bunday so'rovni rad etishi mumkin va baribir ulanishni yopishi kerak.
3. Aks holda yaroqli `Content-Length` bo'lsa, body shuncha bayt. Qiymat noto'g'ri bo'lsa (raqam emas, yoki ro'yxatdagi qiymatlar har xil) bu tiklab bo'lmaydigan xato: server `400` bilan javob berib ulanishni yopadi. `5, 5` kabi bir xil qiymatlar ro'yxati qabul qilinadi.
4. So'rovda ikkalasi ham yo'q bo'lsa, body uzunligi nol.
5. **Javobda** ikkalasi ham yo'q bo'lsa, body server ulanishni yopguncha davom etadi.

Beshinchi band xavfli: ulanish yopilishi bilan tugagan javobni tarmoq uzilishidan ajratib bo'lmaydi. RFC buni shu sababli tarixiy moslik uchun saqlangan deb ataydi va serverga uzunlik yoki kodlash bilan chegaralangan javob yuborishni tavsiya qiladi. Yuqoridagi birinchi savoldagi "yarim javob" holati aynan shundan kelib chiqadi.

### Chunked: uzunlikni oldindan bilmasdan

`Content-Length` ni yuborish uchun server avval butun javobni yig'ib, o'lchamini bilishi kerak. Eksport yoki telemetriya oqimida bu mumkin emas yoki qimmat. Chunked kodlash javobni bo'laklarga ajratadi, har bo'lak o'z uzunligi bilan keladi:

```text
chunked-body = *chunk last-chunk trailer-section CRLF
chunk        = chunk-size [ chunk-ext ] CRLF chunk-data CRLF
last-chunk   = 1*("0") [ chunk-ext ] CRLF
```

`chunk-size` o'n oltilik (hex) son. Nol uzunlikli chunk (`last-chunk`) body tugaganini bildiradi, undan keyin ixtiyoriy trailer maydonlari va yakuniy bo'sh qator keladi. Chunk-data uzunligi faqat chunk-size bilan belgilanadi, shuning uchun ichida `\r\n` bo'lishi mumkin: decoder qidirmaydi, sanaydi. `;` dan keyingi **chunk extension** per-chunk metadata uchun, ko'pchilik qabul qiluvchi uni bilmaydi va RFC o'zi tanilmagan extension'larni e'tiborsiz qoldirishni talab qiladi (qabul qiluvchi ular uzunligini cheklashi ham kerak).

Chunked faqat HTTP/1.1 da bor: server HTTP/1.0 klientga `Transfer-Encoding` yubormaydi. HTTP/2 va HTTP/3 da chunked yo'q: u yerda body frame'larga bo'linadi (77-dars).

## Chuqurroq: qat'iy parsing va request smuggling

### Parser nimani rad etishi kerak

Xabarni to'g'ri o'qiy olish yetarli emas, noto'g'ri xabarni bir xil rad etish ham kerak. RFC 9112 bir necha holatda aniq xatti-harakat talab qiladi:

- Header nomi bilan `:` orasida bo'sh joy (`Content-Length : 5`): server `400` qaytarishi shart (5.1).
- Qator boshidagi bo'sh joy bilan davom etuvchi header (obs-fold, eskirgan): so'rovda server `400` yoki bo'sh joy bilan almashtirishi mumkin (5.2).
- Qator oxiri faqat `LF` (bare LF): qabul qiluvchi uni qator oxiri deb qabul qilishi mumkin (MAY), lekin yumshoqlik ikki tugun orasida kelishmovchilik manbai; bare `CR` ni esa rad etish yoki bo'shliq bilan almashtirish kerak (2.2).
- `Host` bo'lmagan so'rov: `400`.
- Ikkita har xil `Content-Length` yoki `Content-Length` + `Transfer-Encoding`: yuqorida ko'rilgan.

Node.js'ning o'z parseri (`llhttp`) bu holatlarning ko'pini rad etadi. `http.Server` ning `clientError` hodisasi sababni xato kodi bilan beradi: shu mashinadagi Node.js 22 da quyidagi so'rovlar uchun `HPE_INVALID_TRANSFER_ENCODING` (ikkala header birga), `HPE_INVALID_HEADER_TOKEN` (`Content-Length : 5`), `HPE_UNEXPECTED_CONTENT_LENGTH` (takroriy `Content-Length`), `HPE_INVALID_CHUNK_SIZE` (hex bo'lmagan chunk-size), `HPE_INVALID_VERSION` (bare LF).

### Request smuggling: mohiyati va himoya

Real tizimda so'rov ko'pincha ikki HTTP tugundan o'tadi: front-end (reverse proxy, CDN, load balancer, 92-94 darslar) va back-end (ilova). Front-end bir ulanishga bir necha foydalanuvchi so'rovini ketma-ket yozishi mumkin va ular orasidagi chegarani faqat framing qoidasi belgilaydi. Request smuggling - ikki tugun bir xil baytlarda xabar chegarasini **turlicha** aniqlaydigan holat: front-end baytlarni bitta so'rov deb, back-end ikkita deb ko'radi (yoki aksincha). Natijada back-end'ning o'qishida front-end'ning siyosati (autentifikatsiya, filtr) o'tkazib yuborilgan so'rov paydo bo'lishi, yoki boshqa foydalanuvchining javobi chalkashib ketishi mumkin.

Sabab har doim bir: framing qoidasida noaniqlik va tugunlarning turlicha talqini. Tipik manbalar: `Content-Length` va `Transfer-Encoding` ning birga kelishi, qiymatda yashirin o'zgarishlar, takroriy header'lar, yumshoq parsing. Bu hujum turi PortSwigger Web Security Academy'da batafsil o'rgatiladi; bu darsda uni qayta yaratmaymiz, faqat himoya choralariga e'tibor beramiz:

- **Noaniq xabarni rad eting.** Ikkala framing header'i, takroriy yoki noto'g'ri `Content-Length`, nomdan keyin bo'sh joy, g'alati `Transfer-Encoding` qiymati: `400` va ulanishni yopish. RFC 9112 aynan shuni talab qiladi.
- **Xatodan keyin ulanishni yoping**, uni qayta ishlatmang: o'qilmay qolgan baytlar keyingi so'rov deb talqin qilinmasin.
- **Front-end va back-end bir xil qat'iylikda bo'lsin.** Bittasi "tolerant" bo'lsa, kelishmovchilik tug'iladi. Parserlarni (proxy, ilova serveri) yangilab turing va `insecureHTTPParser` kabi yumshatuvchi sozlamalarni yoqmang.
- **Back-end bilan ulanishda HTTP/2 yoki HTTP/3 dan foydalaning** (agar imkon bo'lsa): ikkilik framing'da chegara frame uzunligi bilan aniq belgilanadi. Lekin front-end HTTP/2 so'rovini HTTP/1.1 ga o'girib back-end'ga yuborsa (downgrade), eski noaniqlik qaytib kelishi mumkin: o'girishda header'larni tekshirish kerak.
- **Tasdiqlang:** tayyor parserdan foydalaning, o'zingiz yozmang.

## Misol: baytlarda chunked va framing

Quyidagi server `/stream` da ikki bo'lak va trailer yuboradi. `curl --raw` chunked kodlashni yechmasdan baytlarni ko'rsatadi, `cat -A` esa `\r\n` ni `^M$` sifatida ko'rsatadi:

```bash
curl -s --raw http://127.0.0.1:8074/stream | cat -A
```

```text
9^M$
rows 1-3$
^M$
9^M$
rows 4-5$
^M$
0^M$
X-Rows: 5^M$
^M$
```

`9` - o'n oltilik 9 = 9 bayt (`rows 1-3` va `\n`), keyin `CRLF`, ma'lumot, `CRLF`. Nol uzunlikli chunk'dan keyin `X-Rows: 5` trailer'i va bo'sh qator. Server shu javobning header'larida `Transfer-Encoding: chunked` va `Trailer: X-Rows` yuborgan. Xuddi shu baytlarni laboratoriyada maydonlarga ajratamiz:

```net run
// curl -s --raw natijasi, CRLF bilan
const wire = net.fromAscii("9\r\nrows 1-3\n\r\n9\r\nrows 4-5\n\r\n0\r\nX-Rows: 5\r\n\r\n");
const rd = new net.Reader(wire);
const rows: { offset: number; maydon: string; qiymat: string }[] = [];
const line = () => {
  const start = rd.offset;
  let s = "";
  while (true) { const c = rd.u8(); if (c === 13) { rd.u8(); break; } s += String.fromCharCode(c); }
  return { start, s };
};
while (!rd.eof) {
  const { start, s } = line();
  const size = parseInt(s, 16);
  if (size === 0) {
    rows.push({ offset: start, maydon: "last-chunk", qiymat: JSON.stringify(s) });
    for (let t = line(); t.s !== ""; t = line()) rows.push({ offset: t.start, maydon: "trailer-section", qiymat: JSON.stringify(t.s) });
    break;
  }
  rows.push({ offset: start, maydon: "chunk-size", qiymat: `${JSON.stringify(s)} = ${size}` });
  rows.push({ offset: rd.offset, maydon: "chunk-data", qiymat: JSON.stringify(net.ascii(rd.take(size))) });
  rd.skip(2);
}
net.table(rows);
console.log("jami bayt:", wire.length);
```

```text
 offset | maydon          | qiymat
--------+-----------------+--------------
 0      | chunk-size      | "9" = 9
 3      | chunk-data      | "rows 1-3\n"
 14     | chunk-size      | "9" = 9
 17     | chunk-data      | "rows 4-5\n"
 28     | last-chunk      | "0"
 31     | trailer-section | "X-Rows: 5"
jami bayt: 44
```

Ma'lumot 18 bayt, lekin simda 44 bayt yuradi: har chunk uchun bitta hex raqam va ikki `CRLF` (jami 5 bayt qo'shimcha), oxirida last-chunk va trailer (16 bayt). Kichik chunk'lar ko'p bo'lsa bu qo'shimcha xarajat sezilarli: shuning uchun server odatda chunk'larni bir necha KB gacha yig'adi (Node.js'da har `res.write()` alohida chunk beradi, shu sababli juda mayda yozuvlardan qoching).

Endi framing qoidalarini kod sifatida yozamiz va turli header kombinatsiyalarida natijani ko'ramiz. Bu qat'iy server qarori, RFC 9112 6.3 ga mos: yaroqsiz yoki noaniq holatlar `400` va ulanishni yopishga olib keladi.

```net run
type Verdict = { natija: string; uzunlik: string };
function framing(headers: Record<string, string>): Verdict {
  const te = headers["transfer-encoding"];
  const cl = headers["content-length"];
  if (te !== undefined) {
    const codings = te.split(",").map((x) => x.trim().toLowerCase());
    if (codings[codings.length - 1] !== "chunked") return { natija: "400, ulanish yopiladi", uzunlik: "yo'q" };
    if (cl !== undefined) return { natija: "400, ulanish yopiladi (qat'iy server)", uzunlik: "yo'q" };
    return { natija: "ok", uzunlik: "chunked" };
  }
  if (cl !== undefined) {
    const vals = cl.split(",").map((x) => x.trim());
    if (!vals.every((v) => /^\d+$/.test(v)) || new Set(vals).size !== 1) return { natija: "400, ulanish yopiladi", uzunlik: "yo'q" };
    return { natija: "ok", uzunlik: vals[0] };
  }
  return { natija: "ok", uzunlik: "0 (body yo'q)" };
}
const cases: Record<string, string>[] = [
  { "content-length": "5" },
  { "content-length": "5, 5" },
  { "content-length": "5, 6" },
  { "content-length": "+5" },
  { "transfer-encoding": "chunked" },
  { "transfer-encoding": "gzip, chunked" },
  { "transfer-encoding": "gzip" },
  { "transfer-encoding": "chunked", "content-length": "5" },
  {},
];
net.table(cases.map((h) => ({ header: JSON.stringify(h), ...framing(h) })));
```

```text
 header                                               | natija                                | uzunlik
------------------------------------------------------+---------------------------------------+---------------
 {"content-length":"5"}                               | ok                                    | 5
 {"content-length":"5, 5"}                            | ok                                    | 5
 {"content-length":"5, 6"}                            | 400, ulanish yopiladi                 | yo'q
 {"content-length":"+5"}                              | 400, ulanish yopiladi                 | yo'q
 {"transfer-encoding":"chunked"}                      | ok                                    | chunked
 {"transfer-encoding":"gzip, chunked"}                | ok                                    | chunked
 {"transfer-encoding":"gzip"}                         | 400, ulanish yopiladi                 | yo'q
 {"transfer-encoding":"chunked","content-length":"5"} | 400, ulanish yopiladi (qat'iy server) | yo'q
 {}                                                   | ok                                    | 0 (body yo'q)
```

Faqat bitta raqamdan iborat (yoki bir xil raqamlar ro'yxati) `Content-Length` qabul qilinadi: `+5` va `5, 6` rad etildi. `gzip` yolg'iz `chunked` bilan tugamagani uchun, so'rov uchun uzunlikni aniqlab bo'lmaydi va rad etiladi. Ikkala framing header'i qat'iy serverda `400` beradi.

Real Node.js server (22-versiya) shu holatlarni xuddi shunday rad etadi. Python soket bilan xom so'rovlar yuborib (`Content-Length` ikki marta, `Content-Length : 5`, ikkala header, hex bo'lmagan chunk-size, bare LF), har safar `400 Bad Request` va `Connection: close` oldik, serverning `clientError` hodisasi esa yuqorida sanalgan kodlarni berdi. Qabul qilingan holat: chunk extension bilan (`5;note=a`) va trailer bilan kelgan tana, javob `got 5 bytes`. Klient tarafida `curl -H 'Transfer-Encoding: chunked' -d hello` yuborgan baytlar `5\r\nhello\r\n0\r\n\r\n` (15 bayt) edi, `Content-Length` esa yo'q.

### Mashq: chunked decoder

`decodeChunked` funksiyasini yozing. Starter hech narsani dekod qilmaydi, shuning uchun testlar yiqiladi. RFC 9112 7.1.3 dagi algoritmni bajaring: chunk-size, ma'lumot, `CRLF`, nol chunk, trailer'lar, bo'sh qator.

```net run
type Decoded = { body: Uint8Array; trailers: Record<string, string>; consumed: number };

function decodeChunked(buf: Uint8Array): Decoded | null {
  // TODO: chunk-size (hex) qatorini o'qing, ma'lumotni oling, last-chunk va trailer'larni o'qing.
  return { body: new Uint8Array(0), trailers: {}, consumed: 0 };
}

const wire = net.fromAscii("5\r\nhello\r\n6;note=a\r\n world\r\n0\r\nX-Rows: 2\r\n\r\nGET /");
const r = decodeChunked(wire);
console.log(r && net.ascii(r.body), r && r.trailers, r && r.consumed);
```

```net test
const enc = (s: string) => net.fromAscii(s);
check("ikki chunk va extension: 'hello world'", () => {
  const r = decodeChunked(enc("5\r\nhello\r\n6;note=a\r\n world\r\n0\r\n\r\n"));
  return r !== null && net.ascii(r.body) === "hello world";
});
check("trailer maydoni kichik harfda o'qiladi", () => {
  const r = decodeChunked(enc("3\r\nabc\r\n0\r\nX-Rows: 5\r\nX-Sum:  9 \r\n\r\n"));
  return r !== null && r.trailers["x-rows"] === "5" && r.trailers["x-sum"] === "9";
});
check("consumed: undan keyingi baytlar keyingi xabarniki", () => {
  const w = enc("3\r\nabc\r\n0\r\n\r\nHTTP/1.1 200 OK");
  const r = decodeChunked(w);
  return r !== null && net.ascii(w.subarray(r.consumed)) === "HTTP/1.1 200 OK";
});
check("hex katta harf (1A = 26) va ichida CRLF bo'lgan ma'lumot", () => {
  const data = "line1\r\nline2\r\nxxxxxxxxxxxx"; // 26 bayt
  const r = decodeChunked(enc("1A\r\n" + data + "\r\n0\r\n\r\n"));
  return data.length === 26 && r !== null && net.ascii(r.body) === data;
});
check("to'liq kelmagan kirishda null", () =>
  decodeChunked(enc("5\r\nhel")) === null && decodeChunked(enc("5\r\nhello\r\n0\r\n")) === null);
check("hex bo'lmagan chunk-size yoki CRLF'siz chunk xato beradi", () => {
  let e1 = false, e2 = false;
  try { decodeChunked(enc("zz\r\nhello\r\n0\r\n\r\n")); } catch { e1 = true; }
  try { decodeChunked(enc("5\r\nhelloXX0\r\n\r\n")); } catch { e2 = true; }
  return e1 && e2;
});
```

Starter bo'sh body qaytaradi, shuning uchun deyarli barcha testlar yiqiladi. Yo'riqnoma: bitta `readLine()` yordamchi funksiyasi (CRLF bo'yicha) yozing, ma'lumotni esa qatordan emas, chunk-size bayt soniga qarab oling.

## Qachon qo'llamaslik kerak

- **Uzunlik oldindan ma'lum bo'lsa, chunked kerak emas.** RFC 9112 6.3 so'rovda `Content-Length` ni afzal ko'radi: ba'zi servislar chunked so'rovga `411 Length Required` bilan javob beradi. Chunked ni uzunlik haqiqatan noma'lum bo'lgandagina ishlating.
- **Trailer'ga mantiqni bog'lamang.** Oraliq tugunlar trailer maydonlarini tashlab yuborishi mumkin, ko'p klient kutubxonalari ularni ilovaga bermaydi. Tarmoqdagi yo'qolishni tekshirish uchun yakuniy hisobni body'ning o'zida yuboring.
- **Javobni ulanish yopilishi bilan tugatmang.** Ulanish yopilishi bilan tugagan javobni to'liq javobdan ajratib bo'lmaydi. `Content-Length` yoki chunked ishlating.
- **O'zingiz HTTP parser yozmang.** Laboratoriyadagi decoder o'rganish uchun; production'da `llhttp` (Node.js), `undici` kabi sinalgan parserlar. Ular chegara holatlarini (hajm limiti, bo'sh joy, takrorlanuvchi header'lar) hisobga oladi.
- **"Yumshoq parser moslikni yaxshilaydi" degan tasavvur.** Noto'g'ri formatlangan xabarni "tushunib" qabul qilish ikki tugun orasida kelishmovchilik tug'diradi. Yumshoqlik faqat sinalgan holatlarda, izolyatsiya qilingan ichki tarmoqda mumkin.
- **HTTPS smuggling'dan himoya qiladi deb o'ylash.** TLS (85-86 darslar) baytlarni shifrlaydi, framing qoidalarini emas: shifr yechilgandan keyin front-end va back-end baribir HTTP/1.1 ni parse qiladi.

## Production'da

- Parser darajasida rad etilgan so'rovlarni **sabab bo'yicha** sanang. Node.js'da `server.on("clientError", (err, socket) => ...)` ichida `err.code` va `err.reason` ni loglang va hisoblagichga yozing; standart xatti-harakat ham `400` bilan ulanishni yopish. Qisqa vaqtda `HPE_INVALID_*` kodlarining o'sishi - nosoz klient yoki skanerlash.
- Gateway'da ham xuddi shunday: `400`/`411`/`413`/`431` javoblari ulushi, front-end va back-end versiyalarini bir xil qat'iylik darajasida ushlang.
- Node.js server limitlarini biling va qo'ying: `maxHeaderSize`, `headersTimeout` (to'liq header'larni kutish vaqti, tugasa `408` va ulanish yopiladi), `requestTimeout` (so'rovni to'liq olish vaqti). Sekin header yuboruvchi klientlardan (slowloris turi) shu bilan himoyalanasiz.
- Baytlarni ko'rish uchun: `curl -v` (matn), `curl --trace-ascii - URL` (yuborilgan va olingan baytlar offset bilan), `curl --raw` (chunked'ni yechmaslik), `tcpdump -A -nn -i lo 'tcp port 8074'` (paket ichidagi matn).
- Yarim javob xavfi: klientda `Content-Length` ga nisbatan o'qilgan baytlar sonini tekshiring. Node.js `fetch` va `undici` yarim javobni xato bilan tugatadi, lekin qo'lda `net.Socket` bilan yozilgan kod buni qilmaydi.

## Xulosa

- HTTP/1.1 xabari matn: start line, header'lar, bo'sh qator, body. Chegarani TCP emas, HTTP'ning o'zi `Content-Length`, `chunked` yoki (faqat javobda) ulanish yopilishi bilan belgilaydi, tartibi RFC 9112 6.3 da.
- Chunked: `hex-uzunlik CRLF ma'lumot CRLF` ketma-ketligi, nol uzunlikli chunk bilan tugaydi, undan keyin ixtiyoriy trailer'lar. Uzunlik oldindan noma'lum javoblar uchun, lekin ba'zi gateway'lar chunked so'rovni qabul qilmaydi.
- `Transfer-Encoding` va `Content-Length` birga kelsa, birinchisi ustun, lekin bunday xabar shubhali: qat'iy server rad etadi va ulanishni yopadi.
- Request smuggling - ikki HTTP tugun xabar chegarasini turlicha aniqlashi. Himoya: noaniq xabarni rad etish, xatodan keyin ulanishni yopish, front-end va back-end qat'iyligini tenglashtirish, tayyor parserlardan foydalanish.
- Yarim kelgan chunked yoki `Content-Length` javobini to'liq deb qabul qilmang; ulanish yopilishi bilan tugagan javob tarmoq uzilishidan ajralmaydi.
