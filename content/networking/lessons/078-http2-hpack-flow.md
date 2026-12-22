---
n: 78
slug: http2-hpack-flow
title: "HTTP/2: HPACK va flow control"
summary: "HTTP/2 header'larni HPACK bilan siqadi: 61 yozuvli statik jadval, ulanish bo'yicha dinamik jadval, prefiksli butun sonlar va Huffman satrlari. Dars real Node.js mijozi trafigida birinchi so'rov 116 bayt, keyingisi 37 bayt bo'lishini ko'rsatadi, hech qachon indekslanmaydigan Authorization'ni tahlil qiladi va HPACK decoder'ini o'quvchi yozadi. Flow control: har stream va butun ulanish uchun 65 535 baytlik kredit oyna, WINDOW_UPDATE, o'qimayotgan mijoz ortidan server qanday to'xtashi (tshark'da ushlangan), oyna o'lchamining throughput'ga chegarasi va SETTINGS_INITIAL_WINDOW_SIZE'ning manfiy oyna holati."
duration: 55
sources:
  - id: rfc7541
    note: "2.3.3 (indeks maydoni), 4.1-4.4 (dinamik jadval o'lchami va chiqarib tashlash), 5.1-5.2 (butun son va satr), 6.1-6.3 (representation'lar), 7.1.3 (never-indexed), Appendix C.1 va C.3 (misollar)"
  - id: rfc9113
    note: "4.3 (field block), 5.2 va 5.2.1-5.2.3 (flow control tamoyillari va BDP), 6.5.2 (SETTINGS default'lari), 6.9, 6.9.1, 6.9.2 (WINDOW_UPDATE va oyna), 10.5 (resurs cheklovlari)"
quiz:
  - q: "Mijozning header block'ida 0xbe bayti uchradi (boshqa maydon yo'q). Dinamik jadvalda 4 ta yozuv bor. Bu bayt nimani anglatadi?"
    options:
      - "Literal maydon: nomi 62-statik yozuvdan, qiymati keyingi baytlardan olinadi"
      - "Indeks 62: dinamik jadvaldagi eng yangi yozuv to'liq olib qo'llanadi"
      - "Dinamik jadval o'lchamini 62 baytga o'zgartirish buyrug'i (size update)"
      - "Huffman bilan siqilgan satr boshi: keyingi 62 bayt qiymat sifatida o'qiladi"
    answer: 1
    explain: "0xbe = 1011 1110. Yuqori bit 1 - indekslangan maydon, qolgan 7 bit = 62. Statik jadval 61 yozuvli, shuning uchun 62 - dinamik jadvalning birinchi (eng yangi) yozuvi. Jadval o'lchamini yangilash 001 bilan, literal 01 yoki 0000/0001 bilan boshlanadi."
  - q: "Gateway Authorization header'ini HPACK bilan jo'natyapti. Xavfsizlik nuqtai nazaridan eng to'g'ri tanlov qaysi va nega?"
    options:
      - "Incremental indexing: keyin 1 bayt ketadi, qisqa yozuvni taxmin qilib bo'lmaydi"
      - "Literal 'jadvalsiz' (0000): proxy ham uni indekslamasligi protokolda kafolatlangan"
      - "Header'ni gzip bilan siqib yuborish: siqilgan qiymatni oraliq proxy o'qiy olmaydi"
      - "Never-indexed (0001): jadvalga kirmaydi, proxy ham uni indekslay olmaydi"
    answer: 3
    explain: "Siqish natijasining uzunligi qiymatni taxmin qilishga imkon beradi (CRIME turidagi hujum), shuning uchun sezgir qiymatlar indekslanmaydi. 'Jadvalsiz' literal faqat shu hop uchun yetadi, proxy esa uni indekslab qayta yozishi mumkin; never-indexed esa qayta kodlashda ham saqlanishi shart (RFC 7541 6.2.3, 7.1.3). Tajribada Authorization har so'rovda 30 bayt turdi: bu xavfsizlikning narxi."
  - q: "Proxy orqali katta fayl yuklanmoqda. tcpdump'da server har stream'da aynan 65 535 bayt DATA yuborib to'xtadi, bog'lanish bo'sh, retransmission yo'q. Mijoz tomondan WINDOW_UPDATE kelmayapti. Eng ehtimoliy sabab?"
    options:
      - "Qabul qiluvchi ilova o'qimayapti: flow control krediti tugagan va server kutyapti"
      - "TCP congestion window to'lib qolgan: server ACK kelguncha DATA yubora olmayapti"
      - "Server MAX_FRAME_SIZE'dan oshgan: shundan keyin har stream'da yuborish to'xtaydi"
      - "Path MTU black hole: katta segmentlar yo'lda jimgina tashlanib, oqim qotib qoldi"
    answer: 0
    explain: "65 535 - HTTP/2 flow control'ning boshlang'ich oynasi. Server kredit tugagach DATA yubora olmaydi va WINDOW_UPDATE'ni kutadi: bu ilova o'qimaganda yoki oyna qaytarilmaganda bo'ladi. Congestion window va MTU muammolarida retransmission va ACK'lar ko'rinar edi, MAX_FRAME_SIZE esa bitta frame hajmini cheklaydi, umumiy yuborishni emas."
  - q: "Bitta stream'ning oynasi 65 535 bayt, RTT 80 ms, kanal 1 Gbit/s, qabul qiluvchi hamma narsani darhol o'qiydi. Bu stream'ning throughput chegarasi qancha?"
    options:
      - "1 Gbit/s: kanal tezligi belgilaydi"
      - "Oyna / 1 s = 0.5 Mbit/s"
      - "Oyna / RTT, ya'ni 65 535 * 8 / 0.08 = 6.55 Mbit/s atrofida"
      - "Cheklov yo'q, chunki HTTP/2 flow control faqat xotirani himoya qiladi"
    answer: 2
    explain: "Yuboruvchi oyna ichida RTT davomida faqat bir marta to'liq oynani yubora oladi: kredit WINDOW_UPDATE bilan qaytguncha kutadi. Shuning uchun tezlik oyna/RTT (4 va 54-darslardagi BDP mantig'i). RFC 9113 5.2.3 bunga ogohlantiradi. Oynani kattalashtirish yoki tezda WINDOW_UPDATE yuborish kerak."
  - q: "SETTINGS_HEADER_TABLE_SIZE 100 baytga tushirildi. Har biri 'x-request-id: 7f3a' (nom 12, qiymat 4 belgi) bo'lgan yozuvlar ketma-ket jadvalga qo'shilmoqda. Nechta yozuv jadvalda qoladi?"
    options:
      - "3 ta: har yozuvga faqat 32 bayt overhead hisoblanadi"
      - "2 ta: har yozuv 48 bayt, eng eskisi chiqariladi"
      - "6 ta: har yozuv 16 bayt, ya'ni nom va qiymat"
      - "0 ta: 100 baytli jadvalga 48 bayt sig'maydi"
    answer: 1
    explain: "Yozuv o'lchami = nom uzunligi + qiymat uzunligi + 32 (Huffman'siz uzunlik bilan, RFC 7541 4.1). 48 * 2 = 96 <= 100, uchinchisi uchun joy ochish kerak: eng eski yozuv chiqariladi (4.4). 3 yozuv 144 bayt bo'lardi. Yozuv butun jadvaldan katta bo'lsagina jadval bo'shatiladi."
  - q: "Stream'da 40 000 bayt DATA yuborilgan (tasdiqlanmagan), stream oynasi 65 535 edi. Peer SETTINGS_INITIAL_WINDOW_SIZE'ni 16 384 ga tushirdi. Yuboruvchi oynasi nima bo'ladi?"
    options:
      - "16 384: yangi qiymat ochiq stream oynasini almashtiradi"
      - "25 535: o'zgarish faqat yangi ochiladigan stream'larga qo'llanadi"
      - "-23 616: oyna farq qadar kamayadi, WINDOW_UPDATE kutadi"
      - "0: oyna manfiy bo'lmaydi, shuning uchun FLOW_CONTROL_ERROR chiqadi"
    answer: 2
    explain: "RFC 9113 6.9.2: o'zgarish ochiq stream'larga ham qo'llanadi: oyna farq (16 384 - 65 535 = -49 151) qadar o'zgaradi. Qolgan 25 535 - 49 151 = -23 616. Yuboruvchi manfiy oynada DATA yubormaydi. Bu xato emas. Ulanish darajasidagi oyna SETTINGS bilan emas, faqat WINDOW_UPDATE bilan o'zgaradi."
task:
  title: "HPACK decoder"
  prompt: |
    HPACK decoder yozing (RFC 7541, Huffman'siz). Starterda statik jadval (`STATIC`) va yozuv o'lchami (`entrySize`) tayyor.

    1. `decodeInt(buf, pos, prefix)` - `buf[pos]` baytining pastki `prefix` biti bilan boshlanadigan butun sonni o'qiydi (RFC 7541 5.1) va `{ value, next }` qaytaradi (`next` - keyingi o'qilmagan bayt). Yuqori bitlar (representation turi) qiymatga kirmaydi. Prefiks to'lsa, 7 bitli davom baytlari keladi (yuqori bit: davomi bor).
    2. `HpackDecoder.lookup(i)` - 1-61 statik, 62 dan dinamik jadval (62 - eng yangi yozuv). Noto'g'ri indeks uchun Error tashlang.
    3. `HpackDecoder.add(h)` - yozuvni jadval boshiga qo'shadi. Avval jadval `maxSize - entrySize(h)` ga siqiladi (eski yozuvlar oxiridan chiqariladi); yozuv o'zi `maxSize` dan katta bo'lsa jadval bo'shaydi va yozuv qo'shilmaydi. `size` (RFC 4.1) yangilab turiladi.
    4. `HpackDecoder.decode(block)` - header block'ni `[nom, qiymat]` ro'yxatiga ochadi: indekslangan maydon (`1xxxxxxx`), literal incremental indexing (`01`, jadvalga qo'shiladi), literal 'jadvalsiz' (`0000`) va never-indexed (`0001`) (jadvalga qo'shilmaydi), jadval o'lchamini yangilash (`001xxxxx`: `maxSize` o'zgaradi va ortiqcha yozuvlar chiqariladi). Nomi indeks bo'yicha yoki literal bo'lishi mumkin. Satrning yuqori biti (Huffman) 1 bo'lsa Error tashlang.

    Testlar RFC 7541 Appendix C misollari va qo'shimcha holatlar bilan decoder'ni tekshiradi.
  lang: ts
  starter: |
    type Header = [string, string];

    // RFC 7541 Appendix A: statik jadval, indeks 1 dan 61 gacha ("nom|qiymat").
    const STATIC: Header[] = `:authority|
    :method|GET
    :method|POST
    :path|/
    :path|/index.html
    :scheme|http
    :scheme|https
    :status|200
    :status|204
    :status|206
    :status|304
    :status|400
    :status|404
    :status|500
    accept-charset|
    accept-encoding|gzip, deflate
    accept-language|
    accept-ranges|
    accept|
    access-control-allow-origin|
    age|
    allow|
    authorization|
    cache-control|
    content-disposition|
    content-encoding|
    content-language|
    content-length|
    content-location|
    content-range|
    content-type|
    cookie|
    date|
    etag|
    expect|
    expires|
    from|
    host|
    if-match|
    if-modified-since|
    if-none-match|
    if-range|
    if-unmodified-since|
    last-modified|
    link|
    location|
    max-forwards|
    proxy-authenticate|
    proxy-authorization|
    range|
    referer|
    refresh|
    retry-after|
    server|
    set-cookie|
    strict-transport-security|
    transfer-encoding|
    user-agent|
    vary|
    via|
    www-authenticate|`.split("\n").map((l) => l.split("|") as Header);

    const entrySize = (h: Header) => h[0].length + h[1].length + 32; // RFC 7541 4.1

    // Butun son: prefix bitli maydon, kerak bo'lsa 7 bitli davom baytlari (RFC 7541 5.1).
    // buf[pos] ning pastki `prefix` biti qiymat boshi; yuqori bitlar boshqa maqsadda ishlatiladi.
    function decodeInt(buf: Uint8Array, pos: number, prefix: number): { value: number; next: number } {
      // TODO
      return { value: 0, next: pos + 1 };
    }

    class HpackDecoder {
      table: Header[] = []; // dinamik jadval, [0] - eng yangi yozuv (indeks 62)
      size = 0; // dinamik jadvalning hozirgi o'lchami (RFC 4.1)
      maxSize = 4096;

      // 1-61: statik jadval, 62 dan: dinamik jadval.
      lookup(i: number): Header {
        // TODO
        throw new Error("lookup yozilmagan");
      }
      // Yozuvni jadval boshiga qo'shadi; kerak bo'lsa oxiridagi eski yozuvlarni chiqarib tashlaydi.
      add(h: Header) {
        // TODO: RFC 7541 4.4
      }
      // Bitta header block'ni ochadi. Huffman bilan siqilgan satr uchun Error tashlang.
      decode(block: Uint8Array): Header[] {
        // TODO: indekslangan maydon (1xxxxxxx), literal (01, 0000, 0001), o'lcham yangilash (001xxxxx)
        return [];
      }
    }

    console.log(decodeInt(net.hex("1f 9a 0a"), 0, 5)); // kutilgan: { value: 1337, next: 3 }
    console.log(new HpackDecoder().decode(net.hex("82 86 84 41 0f 7777772e6578616d706c652e636f6d")));
  solution: |
    type Header = [string, string];

    // RFC 7541 Appendix A: statik jadval, indeks 1 dan 61 gacha ("nom|qiymat").
    const STATIC: Header[] = `:authority|
    :method|GET
    :method|POST
    :path|/
    :path|/index.html
    :scheme|http
    :scheme|https
    :status|200
    :status|204
    :status|206
    :status|304
    :status|400
    :status|404
    :status|500
    accept-charset|
    accept-encoding|gzip, deflate
    accept-language|
    accept-ranges|
    accept|
    access-control-allow-origin|
    age|
    allow|
    authorization|
    cache-control|
    content-disposition|
    content-encoding|
    content-language|
    content-length|
    content-location|
    content-range|
    content-type|
    cookie|
    date|
    etag|
    expect|
    expires|
    from|
    host|
    if-match|
    if-modified-since|
    if-none-match|
    if-range|
    if-unmodified-since|
    last-modified|
    link|
    location|
    max-forwards|
    proxy-authenticate|
    proxy-authorization|
    range|
    referer|
    refresh|
    retry-after|
    server|
    set-cookie|
    strict-transport-security|
    transfer-encoding|
    user-agent|
    vary|
    via|
    www-authenticate|`.split("\n").map((l) => l.split("|") as Header);

    const entrySize = (h: Header) => h[0].length + h[1].length + 32; // RFC 7541 4.1

    // Butun son: prefix bitli maydon, kerak bo'lsa 7 bitli davom baytlari (RFC 7541 5.1).
    function decodeInt(buf: Uint8Array, pos: number, prefix: number): { value: number; next: number } {
      const max = (1 << prefix) - 1;
      let value = buf[pos] & max;
      pos++;
      if (value < max) return { value, next: pos };
      let shift = 0;
      for (;;) {
        const b = buf[pos++];
        value += (b & 0x7f) * 2 ** shift;
        shift += 7;
        if (!(b & 0x80)) return { value, next: pos };
      }
    }

    class HpackDecoder {
      table: Header[] = []; // dinamik jadval, [0] - eng yangi yozuv (indeks 62)
      size = 0; // dinamik jadvalning hozirgi o'lchami (RFC 4.1)
      maxSize = 4096;

      lookup(i: number): Header {
        if (i >= 1 && i <= 61) return STATIC[i - 1];
        const h = this.table[i - 62];
        if (!h || i < 62) throw new Error("noto'g'ri indeks " + i);
        return h;
      }
      private evict(limit: number) {
        while (this.size > limit && this.table.length) this.size -= entrySize(this.table.pop() as Header);
      }
      add(h: Header) {
        this.evict(this.maxSize - entrySize(h)); // RFC 4.4: avval joy ochiladi
        if (entrySize(h) <= this.maxSize) {
          this.table.unshift(h);
          this.size += entrySize(h);
        }
      }
      private str(buf: Uint8Array, pos: number): { s: string; next: number } {
        if (buf[pos] & 0x80) throw new Error("Huffman bu mashqda yo'q");
        const { value: len, next } = decodeInt(buf, pos, 7);
        return { s: net.ascii(buf.subarray(next, next + len)), next: next + len };
      }
      decode(block: Uint8Array): Header[] {
        const out: Header[] = [];
        let p = 0;
        while (p < block.length) {
          const b = block[p];
          if (b & 0x80) { // indekslangan maydon
            const { value, next } = decodeInt(block, p, 7);
            out.push(this.lookup(value));
            p = next;
          } else if ((b & 0xe0) === 0x20) { // dinamik jadval o'lchamini yangilash
            const { value, next } = decodeInt(block, p, 5);
            this.maxSize = value;
            this.evict(value);
            p = next;
          } else { // literal: 01 - jadvalga qo'shiladi, 0000 va 0001 - qo'shilmaydi
            const incr = (b & 0xc0) === 0x40;
            const { value: idx, next } = decodeInt(block, p, incr ? 6 : 4);
            p = next;
            let name: string;
            if (idx > 0) name = this.lookup(idx)[0];
            else { const r = this.str(block, p); name = r.s; p = r.next; }
            const v = this.str(block, p);
            p = v.next;
            const h: Header = [name, v.s];
            out.push(h);
            if (incr) this.add(h);
          }
        }
        return out;
      }
    }

    console.log(decodeInt(net.hex("1f 9a 0a"), 0, 5)); // kutilgan: { value: 1337, next: 3 }
    console.log(new HpackDecoder().decode(net.hex("82 86 84 41 0f 7777772e6578616d706c652e636f6d")));
  solutionNotes: |
    - Butun son: prefiks bitlari to'lmagan bo'lsa qiymat shu yerning o'zida. To'lsa, `max` ga har davom baytining pastki 7 biti `2^(7*k)` ga ko'paytirilib qo'shiladi; yuqori bit 0 bo'lgan baytda to'xtaymiz. `<<` o'rniga `2 ** shift` ishlatilgan, chunki 32 bitdan katta qiymatlarda siljitish ishorali butun songa o'tib xato beradi.
    - Indeks maydoni yagona: 1-61 statik, 62 dan dinamik (`table[i - 62]`), shuning uchun dinamik jadvalda yangi yozuv doim boshga qo'shiladi (`unshift`) va eski indekslar bir pog'ona suriladi.
    - Eviction'da tartib muhim (RFC 4.4): avval yangi yozuvga joy ochiladi (`maxSize - entrySize`), keyin yozuv qo'shiladi. Yozuv jadvaldan katta bo'lsa joy ochish jadvalni bo'shatadi va yozuv qo'shilmaydi: xato emas.
    - Representation turini birinchi bayt belgilaydi: `1xxxxxxx` indeks, `001xxxxx` o'lcham yangilash, `01xxxxxx` literal+jadval (6 bitli indeks), `0000xxxx` va `0001xxxx` jadvalsiz literal (4 bitli indeks). Indeks 0 bo'lsa nom ham literal sifatida keladi.
    - Never-indexed va 'jadvalsiz' literal decoder uchun bir xil: ikkalasi jadvalga qo'shilmaydi. Farq faqat oraliq qurilma qayta kodlashida saqlanadi.
  checklist:
    - "Prefiksdan yuqori bitlar qiymatga qo'shilmaydi, davom baytlari 7 bitdan o'qiladi"
    - "62 dan boshlanuvchi indekslar dinamik jadvalga, eng yangi yozuv 62"
    - "Incremental indexing yozuvni jadval boshiga qo'shadi, 'jadvalsiz' va never-indexed qo'shmaydi"
    - "Eviction avval joy ochadi, so'ng qo'shadi; jadvaldan katta yozuv jadvalni bo'shatadi"
    - "Jadval o'lchamini yangilash maxSize'ni o'zgartiradi va ortiqcha yozuvlarni chiqaradi"
---

## Muammo

Mobil ilova API gateway'ga ochilganda 30 ta so'rov yuboradi. Har birida bir xil header'lar: `cookie` (sessiya va tajriba bayroqlari bilan 1-2 KB bo'lishi mumkin), `authorization`, uzun `user-agent`, `accept`. HTTP/1.1'da ular har so'rovda matn sifatida qaytadan yuboriladi: 30 so'rov * 1.5 KB = 45 KB faqat header'lar, body'siz. Telefon tarmog'ida bu yuklash bosqichida sezilarli. Bundan tashqari, birinchi uchish TCP'ning boshlang'ich oynasi bilan cheklangan: 10 segment (RFC 6928, 50-dars), MSS 1460 bo'lsa 14 600 bayt. 1.5 KB header bilan kichik so'rov bir necha segmentga bo'linadi.

Ikkinchi, alohida savol: HTTP/2'da bitta ulanishda ko'p stream bor. Ulardan biri katta javobni olayotgan sekin mijoz (masalan, xotirasi kam qurilma yoki sekin ilova) bo'lsa, server o'sha stream'ga cheksiz yuborib, qabul qiluvchi xotirasini to'ldirmasligi kerak. Boshqa stream'lar esa shu bilan to'xtab qolmasligi kerak. Bu ikki muammoni HTTP/2 ikki mexanizm bilan hal qiladi: HPACK (header siqish) va flow control (kredit asosidagi oyna).

## Asosiy g'oya

### Nega gzip emas

Header'larni oddiy `gzip` bilan siqish mumkin edi, lekin siqish natijasining uzunligi ichidagi sirning qismini oshkor qilishi mumkin: hujumchi ilovasi bilan o'zi tanlagan matnni sir bilan birga siqtirib, uzunlik o'zgarishidan sirni harfma-harf topadi. Bu CRIME hujumi: RFC 7541 1-bo'limiga ko'ra, SPDY header'larni DEFLATE bilan siqqanda shu xavf aniqlangan. HPACK (RFC 7541) shu sababli maxsus yaratilgan: u umumiy siqish algoritmi emas, header ro'yxatiga mo'ljallangan sodda sxema. Nom-qiymat juftlari jadvallarda saqlanadi va qayta uchrasa indeks sifatida yuboriladi; qiymatni qismma-qism topish imkoni yo'q: butun juftlik mos kelsa indeks ishlaydi, aks holda literal.

### Ikki jadval, bitta indeks maydoni

- **Statik jadval**: oldindan belgilangan 61 yozuv (RFC 7541 Appendix A): `:method GET` (2), `:method POST` (3), `:path /` (4), `:scheme https` (7), `:status 200` (8), `accept-encoding: gzip, deflate` (16), `content-type` (31, qiymatsiz), `user-agent` (58) va hokazo. Bu darsning yozuvlari ro'yxati mashq starterida.
- **Dinamik jadval**: ulanishning har yo'nalishi uchun alohida, enkoder to'ldiradi, dekoder aynan shu o'zgarishlarni takrorlaydi. Yangi yozuv boshiga qo'shiladi, eski yozuvlar oxiridan chiqariladi (FIFO). Yozuv o'lchami = nom uzunligi + qiymat uzunligi + 32 (Huffman'siz uzunlik bilan, 4.1). Maksimal o'lcham `SETTINGS_HEADER_TABLE_SIZE`, default 4096 bayt.

Ikkala jadval bitta indeks maydonini tashkil qiladi (2.3.3): 1-61 statik, 62 dan dinamik, 62 eng yangi yozuv. Yangi yozuv qo'shilganda eskilarining indekslari bir pog'onaga siljiydi. Shuning uchun HPACK holatli: dekoder har header block'ni kelgan tartibda qayta ishlashi shart, aks holda jadvallar ajralib qoladi. Shu sababli header block'lar bo'linmas va tartibli yuboriladi (4.3, 77-dars), jadvalni o'qib bo'lmasa ulanish xatosi `COMPRESSION_ERROR`.

### Header maydonini ifodalash usullari

Block - ketma-ket maydonlar; har birining turi birinchi baytning yuqori bitlari bilan aniqlanadi:

| Birinchi bayt | Turi | Indeks prefiksi | Jadvalga |
|---|---|---|---|
| `1xxxxxxx` | indekslangan maydon (6.1) | 7 bit | tegmaydi |
| `01xxxxxx` | literal, incremental indexing (6.2.1) | 6 bit | qo'shadi |
| `0000xxxx` | literal, jadvalsiz (6.2.2) | 4 bit | qo'shmaydi |
| `0001xxxx` | literal, never indexed (6.2.3) | 4 bit | qo'shmaydi, qayta kodlashda ham saqlanadi |
| `001xxxxx` | dinamik jadval o'lchamini yangilash (6.3) | 5 bit | o'lchamni o'zgartiradi |

Literal'da nom ham indeks sifatida berilishi mumkin (indeks > 0), indeks 0 bo'lsa nom satr sifatida keladi. Satr: 1 bit Huffman bayrog'i va 7 bitli uzunlik, undan keyin baytlar (5.2). Huffman - RFC 7541 Appendix B dagi statik kod: ko'p uchraydigan belgilar (harflar, raqamlar) 5-8 bit, noyob belgilar uzunroq.

### Prefiksli butun sonlar

Indekslar, satr uzunliklari prefiksli butun son bilan yoziladi (5.1). N bitli prefiksda `2^N - 1` dan kichik qiymat shu bitlarning o'zida. Teng yoki katta bo'lsa, prefiks hammasi 1 bilan to'ldiriladi va qolgani 7 bitli guruhlarda keladi (kichik razryaddan boshlab, davom bor bo'lsa yuqori bit 1). 1337 ni 5 bitli prefiksda yozish: `2^5 - 1 = 31`, qolgani `1337 - 31 = 1306`; `1306 mod 128 = 26` va davom bayrog'i (`+128`) = `154` = `0x9a`; `1306 / 128 = 10` = `0x0a`. Natija: prefikse `11111`, keyin `9a 0a`.

## Chuqurroq: real block'lar va oyna hisobi

### Header block'ni qo'lda o'qish

Dasturchi tomonidan kamdan-kam tuziladigan format, lekin uni o'qiy olish tshark ko'rsatmagan holatlarda yordam beradi. Quyidagi kod butun sonni dekodlaydi: RFC misollari va real blockdagi `1f 08` (4 bitli prefiks: `15 + 8 = 23`, ya'ni `authorization` nomi).

```net run
function decodeInt(buf: Uint8Array, pos: number, prefix: number) {
  const max = (1 << prefix) - 1;
  let value = buf[pos++] & max, shift = 0;
  if (value < max) return { value, next: pos };
  for (;;) {
    const b = buf[pos++];
    value += (b & 0x7f) * 2 ** shift;
    shift += 7;
    if (!(b & 0x80)) return { value, next: pos };
  }
}
const cases: [string, string, number][] = [
  ["10, 5 bit (RFC C.1.1)", "0a", 5],
  ["1337, 5 bit (RFC C.1.2)", "1f 9a 0a", 5],
  ["42, 8 bit (RFC C.1.3)", "2a", 8],
  ["real block: nom indeksi, 4 bit", "1f 08", 4],
];
net.table(cases.map(([nom, hex, prefix]) => {
  const b = net.hex(hex), r = decodeInt(b, 0, prefix);
  return { holat: nom, baytlar: hex, prefiks: prefix, qiymat: r.value, uzunlik: r.next };
}));
```

```text
 holat                          | baytlar  | prefiks | qiymat | uzunlik
--------------------------------+----------+---------+--------+---------
 10, 5 bit (RFC C.1.1)          | 0a       | 5       | 10     | 1
 1337, 5 bit (RFC C.1.2)        | 1f 9a 0a | 5       | 1337   | 3
 42, 8 bit (RFC C.1.3)          | 2a       | 8       | 42     | 1
 real block: nom indeksi, 4 bit | 1f 08    | 4       | 23     | 2
```

`1337` uch baytga, `10` va `42` bittasiga sig'di. `1f 08` da birinchi baytning yuqori bitlari `0001` - never-indexed literal turi, pastki 4 bit to'lgan (15), davom bayti `08`: jami 23 (statik jadvalda `authorization`).

### Real trafik: 116 bayt va 37 bayt

Lokal `nghttpd` ga Node.js mijozi ketma-ket to'rtta so'rov yubordi (bitta ulanishda, bitta stream'dan keyin keyingisi). Har so'rovda sakkizta header: `:path`, `:method`, `:authority`, `:scheme`, `user-agent`, `accept`, `cookie` va `authorization` (`http2.sensitiveHeaders` bilan sezgir deb belgilangan).

```ts
import http2 from "node:http2";
const c = http2.connect("http://127.0.0.1:18077");
const hdr = {
  "user-agent": "tracker-api/1.4 (node 22)",
  "accept": "application/json",
  "cookie": "session=8f3a1c9e4b7d2a65; theme=dark",
  authorization: "Bearer eyJhbGciOiJIUzI1NiJ9.demo.sig",
  [http2.sensitiveHeaders]: ["authorization"], // never-indexed
};
// 4 ta so'rov ketma-ket: /api.json, /index.html, /api.json, /index.html
```

```bash
tcpdump -Z root -i lo -nn -U -w l078-hp.pcap 'tcp port 18077' &
node l078-hp.mjs
tshark -r l078-hp.pcap -n -d tcp.port==18077,http2 -Y 'http2.type==1 && tcp.dstport==18077' -T fields -e http2.streamid -e http2.length
```

```text
0,1	0,116
3	37
5	45
7	37
```

Birinchi ustun - stream raqami (0 - ulanishning o'zi: SETTINGS frame'i ham shu paketda), ikkinchisi - HEADERS payload'i, ya'ni siqilgan header block'ning bayt soni. Birinchi so'rov 116 bayt, keyingilari 37-45. Block'larni laboratoriyada ochamiz: birinchi va ikkinchi so'rov (stream 1 va 3).

```net run
// Haqiqiy so'rovlardan ikkita header block (Node.js http2 mijozi, ushlangan HEADERS payload'i).
const blocks = {
  "1-so'rov (116 bayt)": net.hex(`04876075997e883d5f82418b089d5c0b8170dc0bc075df867a934d832752d8b0eb33015da53faa8f215410bfbf538b1d75d0620d263d4c7441ea609a4150831ea81e9591848f95a8dd904371bfb51339692c120ecebf1f089bba51d85b142facb3c78886d46cb9387bc81d26cafaf21693ae834d`),
  "2-so'rov (37 bayt)": net.hex(`8582c186c0bfbe1f089bba51d85b142facb3c78886d46cb9387bc81d26cafaf21693ae834d`),
};
const STATIC_NAMES = `:authority|
:method|GET
:method|POST
:path|/
:path|/index.html
:scheme|http
:scheme|https
:status|200
:status|204
:status|206
:status|304
:status|400
:status|404
:status|500
accept-charset|
accept-encoding|gzip, deflate
accept-language|
accept-ranges|
accept|
access-control-allow-origin|
age|
allow|
authorization|
cache-control|
content-disposition|
content-encoding|
content-language|
content-length|
content-location|
content-range|
content-type|
cookie|
date|
etag|
expect|
expires|
from|
host|
if-match|
if-modified-since|
if-none-match|
if-range|
if-unmodified-since|
last-modified|
link|
location|
max-forwards|
proxy-authenticate|
proxy-authorization|
range|
referer|
refresh|
retry-after|
server|
set-cookie|
strict-transport-security|
transfer-encoding|
user-agent|
vary|
via|
www-authenticate|`.split("\n").map((l) => l.split("|")[0]);

function int(b: Uint8Array, pos: number, prefix: number) {
  const max = (1 << prefix) - 1;
  let v = b[pos++] & max, shift = 0;
  if (v < max) return { v, pos };
  for (;;) { const x = b[pos++]; v += (x & 0x7f) * 2 ** shift; shift += 7; if (!(x & 0x80)) return { v, pos }; }
}
const dyn: string[] = []; // dinamik jadval: [0] - indeks 62
const nameOf = (i: number) => (i <= 61 ? STATIC_NAMES[i - 1] : dyn[i - 62]);
function str(b: Uint8Array, pos: number) {
  const huff = !!(b[pos] & 0x80);
  const { v: len, pos: p } = int(b, pos, 7);
  return { text: huff ? `<Huffman ${len} bayt>` : net.ascii(b.subarray(p, p + len)), pos: p + len };
}
function walk(b: Uint8Array) {
  const rows: Record<string, unknown>[] = [];
  let p = 0;
  while (p < b.length) {
    const first = b[p], start = p;
    let kind: string, idx = 0, name = "", value = "";
    if (first & 0x80) {
      kind = "indekslangan";
      ({ v: idx, pos: p } = int(b, p, 7));
      name = nameOf(idx);
    } else {
      const incr = (first & 0xc0) === 0x40;
      kind = incr ? "literal+jadvalga" : first & 0x10 ? "literal, hech qachon indekslanmaydi" : "literal, jadvalsiz";
      ({ v: idx, pos: p } = int(b, p, incr ? 6 : 4));
      if (idx) name = nameOf(idx);
      else { const s = str(b, p); name = s.text; p = s.pos; }
      const s = str(b, p); value = s.text; p = s.pos;
      if (incr) dyn.unshift(name);
    }
    rows.push({ bayt: p - start, turi: kind, indeks: idx || "-", nom: name, qiymat: value || (first & 0x80 ? "(jadvaldan)" : "") });
  }
  return rows;
}
for (const [nom, b] of Object.entries(blocks)) { console.log("== " + nom); net.table(walk(b)); }
```

```text
== 1-so'rov (116 bayt)
 bayt | turi                                | indeks | nom           | qiymat
------+-------------------------------------+--------+---------------+-------------------
 9    | literal, jadvalsiz                  | 4      | :path         | <Huffman 7 bayt>
 1    | indekslangan                        | 2      | :method       | (jadvaldan)
 13   | literal+jadvalga                    | 1      | :authority    | <Huffman 11 bayt>
 1    | indekslangan                        | 6      | :scheme       | (jadvaldan)
 21   | literal+jadvalga                    | 58     | user-agent    | <Huffman 19 bayt>
 13   | literal+jadvalga                    | 19     | accept        | <Huffman 11 bayt>
 28   | literal+jadvalga                    | 32     | cookie        | <Huffman 26 bayt>
 30   | literal, hech qachon indekslanmaydi | 23     | authorization | <Huffman 27 bayt>
== 2-so'rov (37 bayt)
 bayt | turi                                | indeks | nom           | qiymat
------+-------------------------------------+--------+---------------+-------------------
 1    | indekslangan                        | 5      | :path         | (jadvaldan)
 1    | indekslangan                        | 2      | :method       | (jadvaldan)
 1    | indekslangan                        | 65     | :authority    | (jadvaldan)
 1    | indekslangan                        | 6      | :scheme       | (jadvaldan)
 1    | indekslangan                        | 64     | user-agent    | (jadvaldan)
 1    | indekslangan                        | 63     | accept        | (jadvaldan)
 1    | indekslangan                        | 62     | cookie        | (jadvaldan)
 30   | literal, hech qachon indekslanmaydi | 23     | authorization | <Huffman 27 bayt>
```

Birinchi so'rovda `:method GET` va `:scheme http` statik jadvaldan (1 bayt), `:authority`, `user-agent`, `accept`, `cookie` literal sifatida yuborilib dinamik jadvalga tushdi (incremental indexing), `:path` esa jadvalsiz literal. Qiymatlar Huffman bilan siqilgan: masalan 25 belgilik `user-agent` qiymati 19 baytga sig'di. `authorization` never-indexed literal (30 bayt): u hech qachon jadvalga tushmaydi.

Ikkinchi so'rovda yetti maydon bir baytdan: `:path /index.html` (statik 5), `:method`, `:authority` (indeks 65), `:scheme`, `user-agent` (64), `accept` (63), `cookie` (62). Dinamik jadvalda yozuvlar teskari tartibda turibdi (eng yangisi 62), shuning uchun birinchi so'rovdagi `:authority` endi 65-indeks. Faqat `authorization` yana 30 bayt: sezgir qiymat indekslanmagani uchun har so'rovda to'liq yuboriladi. 37 baytning 30 tasi shu bitta header. Uchinchi so'rovda yana 45 bayt bo'lishining sababi: `:path /api.json` jadvalsiz literal edi va bu enkoder (nghttp2) uni indekslamadi, shuning uchun 1 bayt o'rniga 9 bayt ketdi. Qaysi maydonni indekslash enkoderning qarori, RFC buni belgilamaydi.

Solishtirish uchun shu sakkiz header HTTP/1.1 matni sifatida (`nom: qiymat\r\n`) har so'rovda qancha joy olishini hisoblaymiz:

```net run
const paths = ["/api.json", "/index.html", "/api.json", "/index.html"];
const fixed: [string, string][] = [
  [":method", "GET"], [":authority", "127.0.0.1:18077"], [":scheme", "http"],
  ["user-agent", "tracker-api/1.4 (node 22)"], ["accept", "application/json"],
  ["cookie", "session=8f3a1c9e4b7d2a65; theme=dark"], ["authorization", "Bearer eyJhbGciOiJIUzI1NiJ9.demo.sig"],
];
const line = (k: string, v: string) => k.length + 2 + v.length + 2; // "nom: qiymat\r\n"
const hpack = [116, 37, 45, 37]; // tshark: http2.length (yuqoridagi buyruq)
net.table(paths.map((p, i) => {
  const text = fixed.reduce((n, [k, v]) => n + line(k, v), line(":path", p));
  return { "so'rov": i + 1, matn_bayt: text, hpack_bayt: hpack[i], nisbat: (text / hpack[i]).toFixed(1) + "x" };
}));
```

```text
 so'rov | matn_bayt | hpack_bayt | nisbat
--------+-----------+------------+--------
 1      | 240       | 116        | 2.1x
 2      | 242       | 37         | 6.5x
 3      | 240       | 45         | 5.3x
 4      | 242       | 37         | 6.5x
```

Birinchi so'rovda siqish ikki baravarga yaqin (jadval hali bo'sh va Huffman faqat qiymatlarni qisqartiradi), keyingilarida 5-6.5 baravar. Qolgan 37 baytning 30 tasi `authorization`: uni indekslash mumkin bo'lsa tejash ancha katta bo'lardi, lekin bu xavfsizlik evaziga bo'lgan bo'lardi.

### Flow control: kredit asosidagi oyna

HTTP/2 flow control (RFC 9113 5.2) quyidagicha ishlaydi:

- Qabul qiluvchi yuboruvchiga necha bayt qabul qilishga tayyorligini e'lon qiladi: bu **oyna**. Boshlang'ich oyna 65 535 bayt, ham har yangi stream uchun, ham butun ulanish uchun.
- Faqat DATA frame'lari oynani sarflaydi. HEADERS, SETTINGS, PING, WINDOW_UPDATE va boshqalar flow control'ga bo'ysunmaydi: boshqaruv frame'lari to'sib qolmasligi uchun.
- Yuboruvchi DATA ni stream oynasi va ulanish oynasining ikkalasi ham ruxsat bergan miqdorda yuboradi. Frame header'i (9 bayt) sanalmaydi.
- Qabul qiluvchi ma'lumotni iste'mol qilgach `WINDOW_UPDATE` yuboradi: payload 4 bayt, 31 bitli increment (1 dan 2^31-1 gacha), stream raqami 0 bo'lsa butun ulanish oynasi, aks holda shu stream. Increment 0 - protokol xatosi.
- Oyna hop-by-hop: har ulanishning o'z oynasi bor va proxy WINDOW_UPDATE'ni oldinga uzatmaydi (6.9).

Qabul qiluvchi oyna qiymatini qanday tanlashi va `WINDOW_UPDATE` ni qachon yuborishi protokolda belgilanmagan (5.2.1): bu implementatsiyaning ishi.

### Sekin o'quvchi: tshark'da ushlangan

Real tajriba: Node.js mijozi 300 000 baytlik faylni so'raydi, lekin stream'ni darhol `pause()` qiladi va 400 ms dan keyin `resume()` qiladi. Server `nghttpd`. Kuzatilgan xatti-harakat: mijoz o'qimaguncha Node.js stream uchun WINDOW_UPDATE yubormaydi.

```ts
const s = c.request({ ":path": "/blob.bin" });
s.pause();                         // ilova o'qimaydi
setTimeout(() => s.resume(), 400); // 400 ms keyin o'qiy boshlaydi
```

```bash
tshark -r l078-fc.pcap -n -d tcp.port==18077,http2 -Y http2 \
  -T fields -e frame.time_relative -e tcp.srcport -e http2.type -e http2.streamid -e http2.length -e http2.window_update.window_size_increment
```

```text
0.000191000	18077	4	0	6	
0.002928000	46526	4,1	0,1	0,24	
0.003034000	46526	4	0	0	
0.003145000	18077	4,1,0	0,1,1	0,103,16384	
0.003187000	18077	0,0	1,1	16384,16384	
0.003212000	18077	0	1	16383	
0.004228000	46526	8	0	4	32768
0.004293000	46526	8	0	4	32767
0.400793000	46526	8	1	4	65535
0.400910000	18077	0,0	1,1	16384,16384	
0.400920000	18077	0	1	16384	
0.401465000	46526	8,8	0,1	4,4	32768,32768
```

Portlar: 18077 - server, 46526 - mijoz. Turlar: 0 - DATA, 4 - SETTINGS, 1 - HEADERS, 8 - WINDOW_UPDATE. 0.0031 da server stream 1 ga `16384 + 16384 + 16383` = 65 535 bayt DATA yubordi va to'xtadi: stream oynasi tugadi. Mijoz ulanish oynasiga 0.004 da kredit qaytardi (stream 0, `32768 + 32767`: bu ulanish darajasi, stream oynasi emas), lekin stream 1 uchun hech narsa. 0.0043 dan 0.4008 gacha, 396 ms davomida, ulanishda hech narsa yurmadi: TCP bo'sh, server kutmoqda. 0.4008 da ilova o'qiy boshladi, stream 1 uchun `WINDOW_UPDATE 65535` keldi va server darhol davom etdi. Bu aynan "yuklash 64 KB da qotib qoldi" ko'rinishi: tarmoq sog'lom, ilova stream'ni o'qimayapti.

Keyingi laboratoriya shu mijozning WINDOW_UPDATE frame'larini ocha oladi (bu mijozdan serverga ketgan baytlar):

```net run
// Mijoz yuborgan baytlar: 300 000 baytlik javobni o'qiyotgan Node.js mijozi (ushlangan TCP payload).
const client = net.hex(`
  505249202a20485454502f322e300d0a0d0a534d0d0a0d0a
  000000040000000000
  000018010500000001 0487623a0f1af19aaf82418b089d5c0b8170dc0bc075df86
  000000040100000000
  000004080000000000 00008000
  000004080000000000 00007fff
  000004080000000001 0000ffff
  000004080000000000 00008000
  000004080000000001 00008000
  000004080000000000 00007fff
  000004080000000001 00007fff
  000004080000000000 00008000
  000004080000000001 00008000
  000004080000000000 00008000
  000004080000000001 00008000
  000004080000000000 00007fff
  000004080000000001 00007fff
  000004080000000000 00008000
  000004080000000001 00008000
  000004080000000000 00007fff
  000004080000000001 00007fff
  000008070000000000 0000000000000000
  000008070000000000 0000000000000000`);
const total: Record<number, number> = {};
const rows = net.http2.frames(client)
  .filter((f) => f.typeName === "WINDOW_UPDATE")
  .map((f, i) => {
    total[f.stream] = (total[f.stream] ?? 0) + (f.windowIncrement ?? 0);
    return { "#": i + 1, stream: f.stream, increment: f.windowIncrement, yigindi: total[f.stream] };
  });
net.table(rows);
console.log("oxirgi yig'indi:", JSON.stringify(total));
```

```text
 #  | stream | increment | yigindi
----+--------+-----------+---------
 1  | 0      | 32768     | 32768
 2  | 0      | 32767     | 65535
 3  | 1      | 65535     | 65535
 4  | 0      | 32768     | 98303
 5  | 1      | 32768     | 98303
 6  | 0      | 32767     | 131070
 7  | 1      | 32767     | 131070
 8  | 0      | 32768     | 163838
 9  | 1      | 32768     | 163838
 10 | 0      | 32768     | 196606
 11 | 1      | 32768     | 196606
 12 | 0      | 32767     | 229373
 13 | 1      | 32767     | 229373
 14 | 0      | 32768     | 262141
 15 | 1      | 32768     | 262141
 16 | 0      | 32767     | 294908
 17 | 1      | 32767     | 294908
oxirgi yig'indi: {"0":294908,"1":294908}
```

Birinchi uchta WINDOW_UPDATE: ulanish oynasiga `32768 + 32767 = 65535` va stream 1 ga `65535`: bu o'sha 400 ms kutishdan keyingi kredit. Keyingi juftliklar (ulanish va stream) nghttp2 strategiyasini ko'rsatadi: iste'mol qilingan hajm oynaning yarmiga yetganda (32 768 bayt) yangilash yuboriladi, har yangilash bitta paketga sig'adigan 13 bayt. Oxirgi yig'indi 294 908 bayt: 300 000 dan 5092 bayt kam, chunki oxirgi qism oynaning yarmiga yetmay javob tugadi va unga kredit qaytarilmadi (serverning oxirgi DATA frame'i 5092 bayt edi).

### Oyna va throughput

Oyna kichik bo'lsa yuboruvchi to'liq oynani yuborib, `WINDOW_UPDATE` kelishini kutadi. Bu RTT davomida bir marta oyna miqdoridagi ma'lumot: throughput `oyna / RTT` dan oshmaydi, kanal qancha tez bo'lishidan qat'i nazar. RFC 9113 5.2.3: agar peer oynasi bandwidth * delay product'dan kichik bo'lsa, qabul qilish tezligi flow control bilan cheklanadi. Modelda 100 Mbit/s kanal, RTT 50 ms, 1 MiB javob; qabul qiluvchi har frame'ni darhol o'qiydi va kredit qaytaradi.

```net run
// Model: bitta stream, 1 MiB javob. Kanal 100 Mbit/s, RTT 50 ms. Qabul qiluvchi har frame'ni darhol o'qib,
// o'sha frame uchun WINDOW_UPDATE qaytaradi. Yuboruvchi oyna (kredit) tugaguncha yuboradi.
const BW = 100e6, ONE_WAY = 25, FRAME = 16384, TOTAL = 1024 * 1024;
function transfer(window: number) {
  let t = 0, sent = 0, credit = window, last = 0;
  const updates: { at: number; n: number }[] = []; // yo'lda ketayotgan WINDOW_UPDATE'lar
  while (sent < TOTAL) {
    for (let i = updates.length - 1; i >= 0; i--) if (updates[i].at <= t) { credit += updates[i].n; updates.splice(i, 1); }
    if (credit === 0) { t = Math.min(...updates.map((u) => u.at)); continue; } // kredit kelguncha kutish
    const n = Math.min(FRAME, credit, TOTAL - sent);
    t += (n * 8 * 1000) / BW; // frame kanalga chiqib bo'ldi
    credit -= n; sent += n;
    last = t + ONE_WAY; // qabul qiluvchiga yetdi
    updates.push({ at: last + ONE_WAY, n }); // WINDOW_UPDATE yo'lga chiqdi
  }
  return last;
}
const rows = [65535, 262144, 1048576].map((w) => {
  const ms = transfer(w);
  return { oyna_bayt: w, "W/RTT, Mbit/s": ((w * 8) / 0.05 / 1e6).toFixed(1), vaqt_ms: ms.toFixed(0), real_Mbit_s: ((TOTAL * 8) / ms / 1000).toFixed(1) };
});
net.table(rows);
```

```text
 oyna_bayt | W/RTT, Mbit/s | vaqt_ms | real_Mbit_s
-----------+---------------+---------+-------------
 65535     | 10.5          | 846     | 9.9
 262144    | 41.9          | 200     | 42.0
 1048576   | 167.8         | 109     | 77.0
```

65 535 baytli oynada 1 MiB 846 ms oldi: samarali tezlik 9.9 Mbit/s, ya'ni `W/RTT` (10.5 Mbit/s) ga yaqin, kanal esa 100 Mbit/s. Oyna 262 144 da 200 ms, 1 MiB da 109 ms (kanal sig'imining 77% i, qolgani birinchi frame'lar kechikishi). Shu sababli ko'p HTTP/2 implementatsiyalari boshlang'ich oynani kattalashtiradi: Node.js'da `settings: { initialWindowSize }` (stream'lar uchun) va `session.setLocalWindowSize(size)` (ulanish oynasi). Ularni tshark bilan tekshirdik: `initialWindowSize: 1 << 20` bilan SETTINGS'da `1048576` yuboriladi, `setLocalWindowSize(1 << 20)` esa 0-stream'ga `WINDOW_UPDATE 983041` (1 048 576 - 65 535) yuboradi. Bu model: u to'g'ridan-to'g'ri mexanizmni ko'rsatadi, real TCP dinamikasi (slow start, yo'qolish) qo'shilmagan.

### SETTINGS_INITIAL_WINDOW_SIZE o'zgarganda

`SETTINGS_INITIAL_WINDOW_SIZE` yangi stream'lar uchun boshlang'ich oynani belgilaydi, lekin ochiq stream'lar oynasi ham yangi va eski qiymat farqiga o'zgaradi (6.9.2). Shuning uchun stream oynasi manfiy bo'lishi mumkin: yuboruvchi `WINDOW_UPDATE` bilan musbat bo'lguncha DATA yubormaydi. Ulanish oynasi esa faqat `WINDOW_UPDATE` bilan o'zgaradi. Maksimal oyna 2^31-1; undan oshsa `FLOW_CONTROL_ERROR`.

## Misol: HPACK decoder

Yuqoridagi real block'lar Huffman satrlarini o'z ichiga oladi, shuning uchun mashq Huffman'siz ishlaydi: RFC 7541 Appendix C.3 aynan shunday so'rovlarni keltiradi (Huffman'siz ketma-ket uch so'rov bitta jadval bilan). Mashqda decoder'ning to'rt qismini yozasiz: butun son, indeks bo'yicha qidiruv, jadvalga qo'shish va chiqarib tashlash, block'ni ochish.

### Mashq: HPACK decoder

```net run
type Header = [string, string];

// RFC 7541 Appendix A: statik jadval, indeks 1 dan 61 gacha ("nom|qiymat").
const STATIC: Header[] = `:authority|
:method|GET
:method|POST
:path|/
:path|/index.html
:scheme|http
:scheme|https
:status|200
:status|204
:status|206
:status|304
:status|400
:status|404
:status|500
accept-charset|
accept-encoding|gzip, deflate
accept-language|
accept-ranges|
accept|
access-control-allow-origin|
age|
allow|
authorization|
cache-control|
content-disposition|
content-encoding|
content-language|
content-length|
content-location|
content-range|
content-type|
cookie|
date|
etag|
expect|
expires|
from|
host|
if-match|
if-modified-since|
if-none-match|
if-range|
if-unmodified-since|
last-modified|
link|
location|
max-forwards|
proxy-authenticate|
proxy-authorization|
range|
referer|
refresh|
retry-after|
server|
set-cookie|
strict-transport-security|
transfer-encoding|
user-agent|
vary|
via|
www-authenticate|`.split("\n").map((l) => l.split("|") as Header);

const entrySize = (h: Header) => h[0].length + h[1].length + 32; // RFC 7541 4.1

// Butun son: prefix bitli maydon, kerak bo'lsa 7 bitli davom baytlari (RFC 7541 5.1).
// buf[pos] ning pastki `prefix` biti qiymat boshi; yuqori bitlar boshqa maqsadda ishlatiladi.
function decodeInt(buf: Uint8Array, pos: number, prefix: number): { value: number; next: number } {
  // TODO
  return { value: 0, next: pos + 1 };
}

class HpackDecoder {
  table: Header[] = []; // dinamik jadval, [0] - eng yangi yozuv (indeks 62)
  size = 0; // dinamik jadvalning hozirgi o'lchami (RFC 4.1)
  maxSize = 4096;

  // 1-61: statik jadval, 62 dan: dinamik jadval.
  lookup(i: number): Header {
    // TODO
    throw new Error("lookup yozilmagan");
  }
  // Yozuvni jadval boshiga qo'shadi; kerak bo'lsa oxiridagi eski yozuvlarni chiqarib tashlaydi.
  add(h: Header) {
    // TODO: RFC 7541 4.4
  }
  // Bitta header block'ni ochadi. Huffman bilan siqilgan satr uchun Error tashlang.
  decode(block: Uint8Array): Header[] {
    // TODO: indekslangan maydon (1xxxxxxx), literal (01, 0000, 0001), o'lcham yangilash (001xxxxx)
    return [];
  }
}

console.log(decodeInt(net.hex("1f 9a 0a"), 0, 5)); // kutilgan: { value: 1337, next: 3 }
console.log(new HpackDecoder().decode(net.hex("82 86 84 41 0f 7777772e6578616d706c652e636f6d")));
```

```net test
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const bytes = (...n: number[]) => new Uint8Array(n);
const one = "40 0a 637573746f6d2d6b6579 0d 637573746f6d2d686561646572"; // custom-key: custom-header (yozuv o'lchami 55)
check("butun sonlar, RFC C.1: 10 (5 bit), 1337 (5 bit), 42 (8 bit, offset 2)", () =>
  eq(decodeInt(bytes(0x0a), 0, 5), { value: 10, next: 1 }) &&
  eq(decodeInt(bytes(0x1f, 0x9a, 0x0a), 0, 5), { value: 1337, next: 3 }) &&
  eq(decodeInt(bytes(0xff, 0xee, 0x2a), 2, 8), { value: 42, next: 3 }));
check("boshqa kirishlar: 4 bitli prefiksda 23 (1f 08), 7 bitli prefiksda 255 (7f 80 01)", () =>
  eq(decodeInt(bytes(0x1f, 0x08), 0, 4), { value: 23, next: 2 }) && eq(decodeInt(bytes(0x7f, 0x80, 0x01), 0, 7), { value: 255, next: 3 }));
const d = new HpackDecoder();
const r1 = d.decode(net.hex("82 86 84 41 0f 7777772e6578616d706c652e636f6d"));
const r2 = d.decode(net.hex("82 86 84 be 58 08 6e6f2d6361636865"));
check("RFC C.3.1 va C.3.2: bir xil decoder, dinamik jadval indeks 62 bilan ishlaydi", () =>
  eq(r1[3], [":authority", "www.example.com"]) && d.size === 110 && eq(r2[3], [":authority", "www.example.com"]) && eq(r2[4], ["cache-control", "no-cache"]));
const r3 = d.decode(net.hex("82 87 85 bf 40 0a 637573746f6d2d6b6579 0c 637573746f6d2d76616c7565"));
check("RFC C.3.3: yangi nomli literal jadvalga qo'shiladi (jadvalda 3 yozuv)", () =>
  eq(r3, [[":method", "GET"], [":scheme", "https"], [":path", "/index.html"], [":authority", "www.example.com"], ["custom-key", "custom-value"]]) && d.table.length === 3);
const n = new HpackDecoder();
const lit = n.decode(net.hex("10 04 70617373 03 78797a  04 02 2f61"));
check("never-indexed va 'jadvalsiz' literal dinamik jadvalni o'zgartirmaydi", () => eq(lit, [["pass", "xyz"], [":path", "/a"]]) && n.table.length === 0 && n.size === 0);
const e = new HpackDecoder();
e.decode(net.hex("3f 45 " + one + " " + one));
const big = new HpackDecoder();
big.decode(net.hex("3f 07 " + one));
check("o'lcham 100 ga tushirilsa ikkinchi yozuv eskisini chiqaradi; katta yozuv jadvalni bo'shatadi", () =>
  e.maxSize === 100 && e.table.length === 1 && e.size === 55 && big.table.length === 0 && big.size === 0);
```

Starter ro'yxati bo'sh qaytaradi va barcha testlardan yiqiladi. Boshlash tartibi: avval `decodeInt` (birinchi ikki test), keyin `lookup` va indekslangan maydonlar, keyin literal'lar va `add` (RFC C.3.1-C.3.3), oxirida eviction.

## Qachon qo'llamaslik kerak

- **HPACK'ni HTTP/1.1 siqish kabi deb o'ylash.** Header siqish ulanish holatiga bog'liq: ulanish uzilsa jadval yo'qoladi. Ko'p qisqa ulanish ochadigan mijoz (har so'rovga yangi ulanish) HPACK foydasini olmaydi: har ulanishda birinchi so'rov to'liq (116 bayt) yuboriladi.
- **Sezgir qiymatlarni indekslash.** `Authorization`, `Cookie`, bir martalik tokenlar uchun incremental indexing xavfli; enkoder/proxy sozlamasi ularni never-indexed qilishini tekshiring. Tejash xavfsizlikdan muhim emas.
- **Dinamik jadvalni haddan tashqari kattalashtirish.** `SETTINGS_HEADER_TABLE_SIZE` ni oshirish har ulanishda xotira talab qiladi; har biri 64 KB gacha to'lgan 10 000 ulanish 655 MB gacha xotira degani (RFC 9113 10.5 holat uchun xotira majburiyati haqida ogohlantiradi). Siqish foydasi ko'pincha 4096 bilan ham olinadi.
- **Flow control'ni o'chirishga urinish.** Oynani maksimal (2^31-1) qilib va tez yangilab uni amalda o'chirish mumkin (5.2.2), lekin u xotirani himoya qiladi. Sekin o'quvchi yoki proxy bo'lganda server bufer to'ldirib ketadi. Oynani tarmoq BDP'siga moslab tanlang, shundan oshirmang.
- **"Bandwidth katta bo'lsa tez bo'ladi" tasavvuri.** Yuqoridagi model: 100 Mbit/s kanalda 65 535 oyna 10 Mbit/s ga cheklaydi. Sekin yuklashda avval oyna va RTT'ni tekshiring.
- **Proxy zanjirida bitta oynani sozlash.** Flow control hop-by-hop: load balancer va backend orasidagi oyna mijoz-balancer oynasi bilan bog'liq emas. Eng kichik oynali hop tezlikni cheklaydi.

## Production'da

- Header hajmi: `tshark -Y 'http2.type==1' -T fields -e http2.length` har HEADERS block'ining siqilgan baytini beradi; kutilgan: birinchi so'rov katta, keyingilari bir necha o'n bayt. Doim katta bo'lsa ulanishlar qisqa yashayapti yoki enkoder indekslamayapti.
- Katta cookie'lar (kilobaytlar) har so'rovda ketsa va indekslanmasa, ular har safar to'liq yuboriladi. Cookie hajmini kamaytiring va `SETTINGS_MAX_HEADER_LIST_SIZE` chegarasini (siqilmagan hajm uchun, RFC 9113 10.5.1) monitoring qiling: oshganda 431 yoki ulanish xatosi bo'ladi.
- Yuklash "64 KB da qotib qoladi"mi? `tshark -Y 'http2.type==8'` bilan WINDOW_UPDATE'larni kuzating: yo'q bo'lsa, qabul qiluvchi o'qimayapti yoki oynani qaytarmayapti. Node.js'da ma'lumotni `stream.pipe` yoki async iterator bilan o'qing, `resume()` chaqirilishini tekshiring.
- Katta fayl va yuqori RTT'da (mobil, xalqaro) `initialWindowSize` va `setLocalWindowSize` ni BDP'ga yaqin qiling (`bandwidth * RTT`: 100 Mbit/s va 50 ms uchun 625 000 bayt). Server qismi: nginx, Envoy va boshqalarda mos sozlamalar bor (hujjatini tekshiring).
- `nghttp -nv` har WINDOW_UPDATE va SETTINGS'ni, `curl -v --http2` esa oynalar bilan bog'liq SETTINGS'ni ko'rsatadi.

## Xulosa

- HPACK header'larni statik (61 yozuv) va dinamik jadval hamda Huffman bilan siqadi; indeks maydoni yagona (62 - eng yangi dinamik yozuv), dinamik yozuv o'lchami nom + qiymat + 32.
- Representation turi birinchi baytning bitlaridan ma'lum: `1` indeks, `01` literal+jadval, `0000` jadvalsiz, `0001` never-indexed, `001` o'lcham yangilash. Butun sonlar N bitli prefiks va 7 bitli davom baytlari bilan yoziladi.
- Real trafikda birinchi so'rov 116 bayt, keyingilari 37 bayt (30 baytini hech qachon indekslanmaydigan `authorization` egallaydi). Sezgir qiymatlar xavfsizlik uchun siqilmaydi.
- Flow control kredit asosida: har stream va butun ulanish uchun 65 535 bayt boshlang'ich oyna, faqat DATA sarflaydi, `WINDOW_UPDATE` qaytaradi, hop-by-hop ishlaydi.
- Oyna kichik bo'lsa throughput `oyna / RTT` bilan cheklanadi; qabul qiluvchi ilova o'qimasa, server oyna tugagach to'xtaydi (tshark'da WINDOW_UPDATE'ning yo'qligi).
- `SETTINGS_INITIAL_WINDOW_SIZE` ochiq stream'larga ham farq bilan qo'llanadi va oynani manfiy qilishi mumkin; ulanish oynasi faqat `WINDOW_UPDATE` bilan o'zgaradi.
