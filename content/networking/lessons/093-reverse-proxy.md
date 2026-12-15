---
n: 93
slug: reverse-proxy
title: "Reverse proxy: timeout'lar, retry, X-Forwarded-For va PROXY protocol"
summary: "Reverse proxy klient va ilova orasida ikkita alohida ulanish ochadi, shuning uchun u timeout, retry va klient manzilini yo'qotish kabi o'z muammolarini olib keladi. Dars proxy'dagi to'rt xil timeout (connect, send, read, idle) farqini, retry qachon xavfsiz ekanini (idempotent so'rovlar) va ichma-ich proxy'larda retry ko'payishini real Node.js proxy bilan ko'rsatadi; X-Forwarded-For va Forwarded (RFC 7239) header'larining ishonch masalasini, PROXY protocol v1 va v2 formatini bayt-bayt ochadi: real ushlangan paketdan v2 header o'qiladi va o'quvchi parser yozadi."
duration: 55
sources:
  - id: proxy-protocol
    note: "PROXY protocol v1 (matn qatori) va v2 (binary: 12 baytli signature, versiya/buyruq, oila/protokol, uzunlik, manzillar bloki, TLV'lar), qabul qiluvchi sarlavhani taxmin qilmasdan faqat sozlangan holda kutishi va ishonchli manbadan qabul qilishi"
  - id: rfc7239
    note: "Forwarded header'i: for, by, host, proto parametrlari; IPv6 va port qo'shtirnoqda; X-Forwarded-For'dan o'tish; header soxtalashtirilishi mumkinligi va ishonchli proxy ro'yxati"
  - id: nginx-proxy
    note: "proxy_connect_timeout, proxy_read_timeout, proxy_send_timeout, proxy_next_upstream (default error timeout; non_idempotent), proxy_next_upstream_tries, $proxy_add_x_forwarded_for, proxy_set_header defaultlari"
quiz:
  - q: "Ilova `X-Forwarded-For` ning eng chap qiymatini klient IP deb oladi va rate limit shu IP bo'yicha ishlaydi. Hujumchi har so'rovda boshqa soxta IP bilan header yuboradi. Rate limit nega ishlamaydi va to'g'ri usul qaysi?"
    options:
      - "Header'ni HTTPS shifrlaydi, shuning uchun uni o'zgartirib bo'lmaydi"
      - "Proxy mavjud header'ning oxiriga ulanayotgan tomonning manzilini qo'shadi, eng chap qiymat esa klientning o'zi yozgani: ishonchli proxy'larni o'ngdan o'tkazib, birinchi ishonchsiz manzilni olish kerak"
      - "Rate limit faqat TCP darajasida ishlaydi, header ahamiyatsiz"
      - "Soxta IP bo'lsa proxy so'rovni rad etadi"
    answer: 1
    explain: "Header'ni klientning o'zi ham yozishi mumkin; proxy uni o'chirmaydi, oxiriga qo'shadi. Faqat o'z proxy'ngiz qo'shgan o'ng qismga ishonish mumkin: ularni o'ngdan chapga o'tkazib, birinchi ishonchsiz manzilni oling. HTTPS shifrlashi header'ni o'zgarmas qilmaydi: klient yuborishdan oldin istagan qiymatini yozadi. Proxy qiymatning to'g'riligini tekshirmaydi va rate limit header qiymatiga bog'liq bo'lgani uchun ahamiyatsiz emas."
  - q: "`proxy_read_timeout 60s` bo'lgan proxy ortida ilova javobni har 50 soniyada bitta bayt qilib yuboryapti va 10 daqiqada tugatadi. Nima bo'ladi?"
    options:
      - "Proxy javobni to'liq uzatadi: timeout butun javobga emas, ikki ketma-ket o'qish orasidagi sukutga qo'llanadi"
      - "Proxy 60 soniyada ulanishni uzadi va `504` qaytaradi"
      - "Proxy birinchi baytdan keyin timeout'ni o'chiradi"
      - "Proxy javobni bufferga olib, 10 daqiqa kutadi va keyin yuboradi"
    answer: 0
    explain: "nginx hujjatiga ko'ra `proxy_read_timeout` ikki ketma-ket o'qish orasidagi vaqtga qo'llanadi, butun javobga emas. Har 50 soniyada bir bayt kelsa, taymer har safar qayta boshlanadi, shuning uchun proxy javobni 10 daqiqa davomida uzatadi. Sekin tomizadigan javob proxy'ni (va worker'ni) uzoq band qiladi: umumiy vaqt cheklovi alohida qo'yilishi kerak. Timeout 60 soniyada ishlamaydi (har o'qishdan keyin tiklanadi), birinchi baytdan keyin o'chirilmaydi va javob 10 daqiqa bufferda kutib turmaydi (hujjatda bunday xatti-harakat yo'q)."
  - q: "Proxy `POST /payments` ni upstream'ga yubordi, javob kelmasdan upstream ulanishi uzildi. Standart nginx sozlamasida (`proxy_next_upstream error timeout`) nima bo'ladi va nega?"
    options:
      - "So'rov avtomatik qayta yuboriladi: bu `error` hodisasi"
      - "So'rov faqat ikkinchi upstream tezroq bo'lsa qayta yuboriladi"
      - "Proxy klientga `301` qaytaradi"
      - "So'rov qayta yuborilmaydi: POST idempotent emas va u upstream'ga yuborib bo'lingan, ikkinchi nusxa to'lovni ikki marta bajarishi mumkin"
    answer: 3
    explain: "nginx hujjatiga ko'ra idempotent bo'lmagan metodlar (POST, LOCK, PATCH) so'rov upstream'ga yuborilgandan keyin keyingi serverga o'tkazilmaydi, faqat `non_idempotent` bilan aniq ruxsat berilsa. Sabab: upstream so'rovni bajargan, faqat javobni yubora olmagan bo'lishi mumkin. Retry ikkinchi to'lov degani. Shuning uchun to'lovlar uchun idempotency key ishlatiladi. Ulanish ochilmagan (connect xatosi) holat esa xavfsiz: so'rov hali yuborilmagan."
  - q: "Uch proxy ketma-ket: klient -> edge proxy -> ingress -> servis proxy'si -> ilova. Har proxy muvaffaqiyatsizlikda 3 marta urinadi (asl so'rov va 2 retry). Ilova butunlay javob bermayapti. Ilovaga bitta foydalanuvchi so'rovi nechta urinish yuboradi?"
    options:
      - "9"
      - "12"
      - "27"
      - "81"
    answer: 2
    explain: "Urinishlar ko'paytiriladi, qo'shilmaydi: har proxy'ning har urinishi pastdagi proxy'ning to'liq 3 urinishini ishga tushiradi, ya'ni 3 x 3 x 3 = 27 (laboratoriya jadvalida 3 tier uchun 27 chiqdi). 9 faqat ikki proxy uchun to'g'ri, 81 to'rt proxy uchun, 12 esa qo'shish xatosi (3 + 3 + 3 + 3)."
  - q: "Klient `curl --max-time 30`, proxy esa `proxy_read_timeout 60s`. Ilova 45 soniyada javob beradi. Nima ko'rinadi?"
    options:
      - "Klient 45 soniyada javob oladi: proxy kutadi"
      - "Klient 30 soniyada uziladi, proxy esa ilovani kutishda davom etadi va bekor ishlaydi (yetim so'rov); tashqi timeout ichki'dan katta bo'lishi kerak"
      - "Proxy klientning timeout'ini bilib, so'rovni darhol bekor qiladi"
      - "Ilova 30 soniyada o'zi to'xtaydi"
    answer: 1
    explain: "Timeout'lar zanjir bo'ylab tashqaridan ichkariga kamayib borishi kerak: klient > proxy > ilova. Aks holda tashqi tomon allaqachon ketgan, ichki tomon esa hali ishlayapti va retry bilan yana yuk qo'shadi. Proxy klient ketganini ulanish uzilishidan sezishi mumkin, lekin upstream so'rovini avtomatik bekor qilish sozlama va implementatsiyaga bog'liq, shuning uchun uni kafolat deb bo'lmaydi. Klient 45 soniya kutmaydi: uning o'z timeout'i 30 soniya."
  - q: "TLS'ni tugatmaydigan L4 load balancer orqali `api.example.com:443` ga ulanishlar kelmoqda. Backend'ga klient IP'sini yetkazish kerak. Nega `X-Forwarded-For` bu yerda yordam bermaydi va nima yordam beradi?"
    options:
      - "PROXY protocol: load balancer TCP ulanish boshida klient manzilini baytlar sifatida yozadi; HTTP header esa shifrlangan oqim ichida, load balancer uni o'qiy olmaydi va o'zgartira olmaydi"
      - "`X-Forwarded-For` ishlaydi, load balancer shifrlangan oqimni ochib header qo'shadi"
      - "Faqat backend IP'ni tarmoq interfeysidan o'qiydi, boshqa usul yo'q"
      - "ICMP orqali klient IP'ni so'rash mumkin"
    answer: 0
    explain: "L4 balancer TLS ichiga kira olmaydi, shuning uchun HTTP header qo'sha olmaydi. PROXY protocol esa ulanishning eng boshida, TLS handshake'dan oldin, klient IP va portini binary yoki matn sarlavhasi bilan beradi va faqat TCP darajasida ishlaydi. Narxi: backend sarlavhani kutishi shart. `X-Forwarded-For` load balancer TLS'ni tugatmasa ishlamaydi; backend tarmoq interfeysidan faqat load balancer manzilini ko'radi (NAT rejimida); ICMP bilan klient manzilini so'rab bo'lmaydi."
  - q: "PROXY protocol v2 sarlavhasining 15-16 baytlari (0-dan sanalganda 14-15) `00 23` ga teng. Sarlavhaning jami uzunligi necha bayt va keyingi bayt qayerdan boshlanadi?"
    options:
      - "35 bayt, keyingi bayt 12-offsetdan"
      - "16 bayt, keyingi bayt HTTP so'rovi"
      - "51 bayt (16 baytlik qat'iy qism + 35), HTTP/TLS oqimi 51-baytdan boshlanadi"
      - "23 bayt, chunki hex 23 o'nlikda ham 23"
    answer: 2
    explain: "Uzunlik maydoni qat'iy 16 baytdan keyingi baytlar sonini bildiradi (manzillar bloki va TLV'lar). `0x0023` o'nlik 35: jami 16 + 35 = 51. Qabul qiluvchi aynan 51 baytni sarlavha deb o'qib, qolganini ilova ma'lumoti deb beradi; chegarani adashtirsa HTTP parser `PROXY` baytlarini ko'radi va ulanish buziladi. 35 faqat qat'iy qismdan keyingisi, 23 esa hex o'nlik bilan chalkashtirilgan."
task:
  title: "PROXY protocol v2 parseri"
  prompt: |
    `parseProxyV2(bytes)` funksiyasini yozing. U ulanishning birinchi baytlaridan PROXY protocol v2 sarlavhasini o'qiydi.

    - Boshidagi 12 baytli signature (`0d 0a 0d 0a 00 0d 0a 51 55 49 54 0a`) mos kelmasa, versiya (13-bayt yuqori nibble) 2 bo'lmasa, buyruq (quyi nibble) 0 yoki 1 bo'lmasa yoki baytlar to'liq sarlavhadan kam bo'lsa, `null` qaytaring.
    - Natija: `{ command: "LOCAL" | "PROXY", family: "UNSPEC" | "INET" | "INET6" | "UNIX", protocol: "UNSPEC" | "STREAM" | "DGRAM", length, src?, dst?, srcPort?, dstPort?, tlvs }`. `length` jami sarlavha uzunligi (16 + uzunlik maydoni), uni ilova ma'lumotini ajratish uchun ishlatadi.
    - Faqat `PROXY` buyrug'ida va `INET` (manzillar bloki 12 bayt) yoki `INET6` (36 bayt) oilasida `src`, `dst` (matn ko'rinishida), `srcPort`, `dstPort` to'ldiriladi. `LOCAL` da manzillar yo'q.
    - Manzillar blokidan keyingi baytlar TLV'lar: 1 bayt tur, 2 bayt uzunlik (faqat qiymat), qiymat. `tlvs` massivi `{ type, value }` obyektlaridan iborat.

    Testlar sarlavhani `net.Writer` bilan o'zi yasaydi: IPv4, IPv6, LOCAL, TLV va noto'g'ri kirishlar bilan.
  lang: ts
  starter: |
    type Tlv = { type: number; value: Uint8Array };
    type ProxyHeader = {
      command: "LOCAL" | "PROXY"; family: "UNSPEC" | "INET" | "INET6" | "UNIX"; protocol: "UNSPEC" | "STREAM" | "DGRAM";
      length: number; src?: string; dst?: string; srcPort?: number; dstPort?: number; tlvs: Tlv[];
    };
    const SIG = net.hex("0d0a0d0a000d0a515549540a");

    function parseProxyV2(b: Uint8Array): ProxyHeader | null {
      if (b.length < 16) return null;
      const r = new net.Reader(b);
      const sig = r.take(12);
      if (net.toHex(sig) !== net.toHex(SIG)) return null;
      const vc = r.u8(), fp = r.u8(), len = r.u16();
      // TODO: versiya va buyruqni tekshiring, family/protocol'ni nomga aylantiring,
      // manzillar blokini (INET: 12 bayt, INET6: 36 bayt) va undan keyingi TLV'larni o'qing.
      return { command: "PROXY", family: "UNSPEC", protocol: "UNSPEC", length: 16 + len, tlvs: [] };
    }

    // namuna: TCP/IPv4, 203.0.113.7:51000 -> 192.0.2.10:443, bitta ALPN TLV ("h2")
    const w = new net.Writer();
    w.bytes(SIG).u8(0x21).u8(0x11).u16(12 + 5);
    w.bytes(net.ipv4.bytes("203.0.113.7")).bytes(net.ipv4.bytes("192.0.2.10")).u16(51000).u16(443);
    w.u8(0x01).u16(2).ascii("h2");
    const h = parseProxyV2(w.toBytes());
    console.log(h);
  solution: |
    type Tlv = { type: number; value: Uint8Array };
    type ProxyHeader = {
      command: "LOCAL" | "PROXY"; family: "UNSPEC" | "INET" | "INET6" | "UNIX"; protocol: "UNSPEC" | "STREAM" | "DGRAM";
      length: number; src?: string; dst?: string; srcPort?: number; dstPort?: number; tlvs: Tlv[];
    };
    const SIG = net.hex("0d0a0d0a000d0a515549540a");

    function parseProxyV2(b: Uint8Array): ProxyHeader | null {
      if (b.length < 16) return null;
      const r = new net.Reader(b);
      const sig = r.take(12);
      if (net.toHex(sig) !== net.toHex(SIG)) return null;
      const vc = r.u8(), fp = r.u8(), len = r.u16();
      if (vc >> 4 !== 2 || (vc & 15) > 1) return null;
      if (b.length < 16 + len) return null;
      const FAM = ["UNSPEC", "INET", "INET6", "UNIX"] as const, PRO = ["UNSPEC", "STREAM", "DGRAM"] as const;
      const family = FAM[fp >> 4], protocol = PRO[fp & 15];
      if (!family || !protocol) return null;
      const out: ProxyHeader = { command: (vc & 15) === 1 ? "PROXY" : "LOCAL", family, protocol, length: 16 + len, tlvs: [] };
      const body = new net.Reader(b.slice(16, 16 + len));
      if (out.command === "PROXY" && (family === "INET" || family === "INET6")) {
        const n = family === "INET" ? 4 : 16;
        if (body.remaining < 2 * n + 4) return null;
        const fmt = family === "INET" ? net.ipv4.format : net.ipv6.format;
        out.src = fmt(body.take(n)); out.dst = fmt(body.take(n));
        out.srcPort = body.u16(); out.dstPort = body.u16();
      }
      // qolgan baytlar: TLV'lar (tur, 2 bayt uzunlik, qiymat)
      while (body.remaining >= 3) {
        const type = body.u8(), l = body.u16();
        if (body.remaining < l) return null;
        out.tlvs.push({ type, value: body.take(l) });
      }
      return out;
    }

    // namuna: TCP/IPv4, 203.0.113.7:51000 -> 192.0.2.10:443, bitta ALPN TLV ("h2")
    const w = new net.Writer();
    w.bytes(SIG).u8(0x21).u8(0x11).u16(12 + 5);
    w.bytes(net.ipv4.bytes("203.0.113.7")).bytes(net.ipv4.bytes("192.0.2.10")).u16(51000).u16(443);
    w.u8(0x01).u16(2).ascii("h2");
    const h = parseProxyV2(w.toBytes());
    console.log(h);
  solutionNotes: |
    - Sarlavha ikki qismdan iborat: qat'iy 16 bayt (signature, versiya/buyruq, oila/protokol, uzunlik) va undan keyingi `uzunlik` bayt (manzillar bloki, keyin TLV'lar). Jami uzunlik `16 + uzunlik`: ilova ma'lumoti aynan shu offsetdan boshlanadi.
    - Versiya va buyruq bitta baytda: yuqori nibble versiya (faqat 2), quyi nibble buyruq (`0` LOCAL, `1` PROXY). Oila va protokol ham shunday: `0x11` TCP/IPv4, `0x21` TCP/IPv6. Boshqa qiymatlarda spetsifikatsiya ulanishni tashlashni talab qiladi, shuning uchun `null`.
    - `LOCAL` buyrug'ida (health check) manzillar yuborilmaydi va qabul qiluvchi haqiqiy ulanish manzillarini ishlatadi. Shuning uchun manzillarni faqat `PROXY` da o'qiymiz. Lekin `length` maydoni baribir hisobga olinadi: LOCAL sarlavhada ham TLV bo'lishi mumkin.
    - Manzillar blokining uzunligi oilaga bog'liq (INET 12, INET6 36). TLV'larni o'qishda `uzunlik` ichida qolish muhim: TLV uzunligi qolgan baytdan katta bo'lsa, sarlavha buzuq.
  checklist:
    - "Signature, versiya (2) va buyruq (0 yoki 1) tekshirilgan, mos kelmasa `null`"
    - "To'liq sarlavha kelmagan (`16 + uzunlik` dan kam bayt) holat `null` qaytaradi"
    - "IPv4 (12 bayt) va IPv6 (36 bayt) manzillar bloki to'g'ri o'qiladi, portlar big-endian"
    - "`LOCAL` buyrug'ida manzillar yo'q, lekin `length` to'g'ri"
    - "Manzillardan keyingi TLV'lar (tur, 2 bayt uzunlik, qiymat) ro'yxatga yig'iladi"
---

## Muammo

Mikroservis arxitekturasida API'ga so'rov to'g'ridan-to'g'ri ilovaga bormaydi: ilova oldida nginx, HAProxy yoki Envoy kabi **reverse proxy** turadi. U TLS'ni tugatadi, so'rovlarni upstream (ilova) nusxalariga yo'naltiradi, javobni buferlaydi. Lekin proxy qo'shilgach, yangi turdagi muammolar paydo bo'ladi:

- Ilova log'ida hamma so'rov bitta IP'dan (proxy'ning o'zidan) kelgandek ko'rinadi. Rate limit va geolokatsiya buziladi.
- To'lov provayderiga `POST` yuborildi, `504` qaytdi, foydalanuvchi qayta urindi va ikki marta pul yechildi. Kim urindi: klientmi yoki proxy'mi?
- Bitta sekin so'rov proxy'da o'n soniya turadi, tier'lar ko'p bo'lsa, bitta foydalanuvchi so'rovi ilovaga o'nlab marta yetib keladi.
- Load balancer TLS'ni ochmaydi va HTTP header'ni qo'sha olmaydi, backend esa klient IP'ni bilishi kerak.

Bu dars proxy'ning ikki ulanishli tabiatidan kelib chiqadigan shu muammolarni bayt va sekundlarda ko'rsatadi.

## Asosiy g'oya

Reverse proxy klient uchun server, upstream uchun klient. U ikkita **alohida** TCP ulanish ochadi: klient va proxy orasidagi, proxy va upstream orasidagi. Har birining o'z timeout'i, o'z oynasi (43-dars), o'z keepalive'i bor. Load balancer L4 darajasida (92-dars) ulanishni qayta ochmaydi, L7 proxy esa so'rovni to'liq o'qib, yangidan yuboradi. Shu ikki ulanish quyidagilarni keltirib chiqaradi:

1. **Manzil yo'qoladi.** Upstream ulanishining manbasi proxy'ning IP'si. Klient manzili alohida yetkazilishi kerak: HTTP header (`X-Forwarded-For`, `Forwarded`) yoki ulanish boshida PROXY protocol.
2. **Har ulanishga timeout kerak.** Klient tomonida ham, upstream tomonida ham sekin yoki jim tarmoq bo'lishi mumkin.
3. **Proxy retry qila oladi.** U so'rovni o'zida ushlab turadi va xato bo'lsa boshqa upstream'ga qayta yuborishi mumkin. Bu kuchli, lekin xavfli.

```mermaid
sequenceDiagram
  participant C as klient
  participant P as reverse proxy
  participant A as upstream A
  participant B as upstream B
  C->>P: GET /track (ulanish 1)
  P->>A: ulanish 2: SYN
  Note over P,A: connect timeout tugadi
  P->>B: ulanish 3: GET /track (retry)
  B-->>P: 200
  P-->>C: 200
```

## Chuqurroq: timeout, retry va manzil

### To'rt xil timeout

Proxy'da bitta "timeout" yo'q: har bosqichning o'zi bor. nginx misolida (hujjatdagi defaultlar bilan):

| Bosqich | nginx | Default | Nimani o'lchaydi |
|---|---|---|---|
| upstream'ga ulanish | `proxy_connect_timeout` | 60 s | `SYN` dan `ACK` gacha; hujjatga ko'ra odatda 75 soniyadan oshmaydi |
| so'rovni yuborish | `proxy_send_timeout` | 60 s | ikki ketma-ket yozish orasidagi vaqt |
| javobni o'qish | `proxy_read_timeout` | 60 s | ikki ketma-ket o'qish orasidagi vaqt |
| klient tomoni | alohida direktivalar | | sekin sarlavha yuborayotgan yoki bo'sh turgan klient |

Muhim nozik joy: `proxy_send_timeout` va `proxy_read_timeout` **butun** so'rov yoki javobga emas, ikki ketma-ket operatsiya orasidagi sukutga qo'llanadi. Upstream har 50 soniyada bitta bayt yuborsa, 60 soniyalik read timeout hech qachon ishlamaydi. Umumiy chegara alohida kerak (HAProxy'da `timeout server` ham faqat server tomonidagi harakatsizlik vaqtini o'lchaydi, hujjatda u inactivity timeout deb ataladi).

Connect timeout nega alohida? `SYN` javobsiz qolsa, Linux o'zi `tcp_syn_retries` (default 6) bo'yicha uzoq qayta urinadi, ip-sysctl hujjatiga ko'ra bu yakuniy timeout 131 soniya atrofida (40-dars). Proxy buni kutmaydi: ulanish uchun o'z (odatda bir necha soniyalik) chegarasini qo'yadi. Connect timeout kichik bo'lsa, o'lik upstream tez aniqlanadi va retry tez boshlanadi.

Qoida: timeout'lar tashqaridan ichkariga kamayishi kerak (klient > proxy > ilova), aks holda tashqari ketib bo'lgan, ichki hali ishlaydigan "yetim" so'rovlar paydo bo'ladi.

### Retry

Proxy xatoni ko'rganda boshqa upstream'ga o'tishi mumkin. nginx'da buni `proxy_next_upstream` boshqaradi (default `error timeout`), HAProxy'da `retries` va `retry-on`. HAProxy hujjatiga ko'ra default holatda retry faqat yangi ulanish urinishlariga qo'llanadi, ya'ni so'rov yuborilgunga qadar bo'lgan xatolarga.

Savol: qaysi xatoda retry xavfsiz?

- **Ulanish ochilmadi.** So'rov upstream'ga umuman yetmagan: qayta yuborish xavfsiz, hatto POST uchun ham.
- **So'rov yuborilgan, javob kelmadi.** Upstream so'rovni bajargan bo'lishi mumkin. GET, PUT, DELETE kabi **idempotent** metodlarda (bir necha marta bajarilsa ham natija bir xil) retry mumkin. POST yoki PATCH uchun yo'q: nginx bunday so'rovni, upstream'ga yuborilgach, keyingi serverga o'tkazmaydi (faqat `non_idempotent` bilan aniq ruxsat). To'lov ikki marta bajarilmasligi uchun idempotency key (so'rov identifikatori) ilova darajasida kerak, 73-darsdagi metodlar semantikasi bilan bog'liq.
- **Javob qisman klientga yuborilgan.** nginx hujjatiga ko'ra klientga hali hech narsa yuborilmagan bo'lsa ham o'tkazish mumkin; yuborilgandan keyin retry qilib bo'lmaydi.

**Retry ko'payishi.** Har tier retry qilsa, urinishlar ko'paytiriladi: 4 tier va har birida 3 urinish bo'lsa, o'lik ilovaga bitta foydalanuvchi so'rovidan 81 so'rov keladi. Ilova allaqachon tiqilgan paytda bu yukni yana oshiradi va tiklanishga yo'l qo'ymaydi (retry storm). Himoya: retry'ni faqat bitta tier'da (odatda eng chekkada yoki eng ichkarida) qoldirish, retry budget (retry'lar umumiy so'rovning 10% dan oshmasligi) va qisqa deadline.

### X-Forwarded-For va Forwarded

`X-Forwarded-For` (XFF) rasmiy standart emas, lekin amalda hamma ishlatadi. Har proxy ulanayotgan tomonning manzilini mavjud qiymatning oxiriga qo'shadi: nginx'da `$proxy_add_x_forwarded_for` (mavjud header va oxirida `$remote_addr`, header yo'q bo'lsa faqat `$remote_addr`). RFC 7239 standart muqobilini beradi, `Forwarded: for=192.0.2.43;proto=https;by=203.0.113.60;host=example.com`. Parametrlar: `for` (klient va oldingi hop'lar), `by` (proxy'ning interfeysi), `host` (asl Host), `proto` (http yoki https). IPv6 va port bor qiymat qo'shtirnoq ichida: `for="[2001:db8:cafe::17]:47011"`, chunki `:` token belgisi emas. Noma'lum yoki yashirilgan identifikator ham mumkin (`unknown` yoki `_` bilan boshlanadigan tasodifiy token), RFC 7239 maxfiylik uchun IP o'rniga shunday token yuborishni tavsiya etadi.

Eng muhim xavfsizlik nuqtasi: header'ni istalgan tugun, shu jumladan klient ham yozishi mumkin (RFC 7239, 8.1-bo'lim). Proxy mavjud qiymatni o'chirmaydi, oxiriga qo'shadi. Shuning uchun:

- Eng chap qiymat klient yozgani bo'lishi mumkin, unga ishonib bo'lmaydi.
- Ishonchli faqat o'z proxy'laringiz qo'shgan o'ng qism. To'g'ri algoritm: ulanayotgan tomon (peer) ishonchli proxy bo'lsa, XFF'ni o'ngdan chapga o'qing, ishonchli proxy'larni o'tkazib yuboring va birinchi ishonchsiz manzilni klient deb oling. Peer ishonchli bo'lmasa, XFF'ga umuman qaramang.
- Ishonchli proxy ro'yxati (CIDR) aniq sozlanadi va ilovani proxy'ni chetlab o'tib to'g'ridan-to'g'ri ulanishdan firewall bilan yopish kerak.

### PROXY protocol

XFF faqat HTTP'da va faqat TLS tugatilgandan keyin ishlaydi. L4 load balancer (TLS'ni tugatmaydigan) yoki HTTP bo'lmagan protokol (PostgreSQL, SMTP, MQTT) uchun HAProxy'ning **PROXY protocol**i ishlatiladi: proxy upstream ulanishining eng boshida klient manzilini baytlar sifatida yozadi, keyin oddiy oqim davom etadi. Ikki versiya bor.

**v1** matn qatori, CRLF bilan tugaydi, ko'pi bilan 107 bayt: `PROXY TCP4 203.0.113.7 192.0.2.10 51000 443`. IPv6 uchun `TCP6`, noma'lum uchun `UNKNOWN`.

**v2** binary:

| Offset | Uzunlik | Maydon |
|---|---|---|
| 0 | 12 | signature `0d 0a 0d 0a 00 0d 0a 51 55 49 54 0a` |
| 12 | 1 | yuqori nibble versiya (2), quyi nibble buyruq: `0` LOCAL, `1` PROXY |
| 13 | 1 | yuqori nibble oila (1 INET, 2 INET6, 3 UNIX), quyi nibble protokol (1 STREAM, 2 DGRAM) |
| 14 | 2 | uzunlik (qat'iy 16 baytdan keyingi baytlar), big-endian |
| 16 | 12 yoki 36 | manzillar: manba IP, manzil IP, manba port, manzil port (INET: 4+4+2+2, INET6: 16+16+2+2) |
| keyin | o'zgaruvchan | TLV'lar: 1 bayt tur, 2 bayt uzunlik, qiymat |

`LOCAL` buyrug'i proxy'ning o'z health check'lari uchun: manzillar yo'q, qabul qiluvchi haqiqiy ulanish manzillarini ishlatadi. TLV turlari: `0x01` ALPN, `0x02` AUTHORITY (odatda SNI), `0x03` CRC32C, `0x04` NOOP, `0x05` UNIQUE_ID, `0x20` SSL (sub-TLV'lar bilan: versiya, CN, cipher), `0x30` NETNS.

Xavfsizlik talabi: qabul qiluvchi sarlavhaning bor-yo'qligini **taxmin qilmasligi** va faqat sozlangan, ishonchli manbalardan kutishi kerak. Aks holda to'g'ridan-to'g'ri ulangan hujumchi o'z sarlavhasi bilan istalgan manzilni "klient" qilib ko'rsatadi. Qabul qiluvchi to'liq sarlavha kelmaguncha ulanishni qayta ishlamaydi. HAProxy'da qabul qilish tomoni `accept-proxy`, yuborish tomoni `send-proxy-v2` server parametri.

## Misol: laboratoriya

### Real proxy: timeout, retry va XFF

Network namespace `l93` ichida (faqat `lo`) kichik Node.js reverse proxy yozilgan: har upstream so'rovga connect timeout 1000 ms, javob sarlavhasi uchun 2000 ms, retry'ni quyidagicha hal qiladi.

```ts
const retryable = idempotent || !connected; // POST: faqat so'rov yuborilmagan bo'lsa
if (retryable && attempt < 2) return tryNextUpstream(attempt + 1);
res.writeHead(504);
```

Proxy `X-Forwarded-For` ni nginx kabi qo'shadi (mavjud qiymat, vergul, ulanayotgan tomon). Ilova (`9100`), ikki zanjirdagi proxy (`8080` -> `8081` -> ilova) va yana bitta proxy (`8090`) bor; `8090` ning birinchi upstream'i `127.0.0.1:9199`, unga kiruvchi `SYN` paketlari `nft` bilan tashlanadi (ulanish hech qachon ochilmaydi), ikkinchisi sog'lom ilova. Mijoz `curl --interface 203.0.113.7` bilan ulanadi, soxta XFF yozadi.

```bash
curl -s -H "X-Forwarded-For: 198.51.100.99" --interface 203.0.113.7 http://127.0.0.1:8080/
curl -s -w "%{http_code} %{time_total}s\n" http://127.0.0.1:8090/          # GET
curl -s -X POST -d x=1 -w "%{http_code} %{time_total}s\n" http://127.0.0.1:8090/
curl -s -w "%{http_code} %{time_total}s\n" http://127.0.0.1:8080/slow       # ilova 3 s javob beradi
```

```text
app 9100 remote=127.0.0.1 xff=198.51.100.99, 203.0.113.7, 127.0.0.1
app 9100 remote=127.0.0.1 xff=127.0.0.1
200 1.015717s
app 9100 remote=127.0.0.1 xff=127.0.0.1
200 1.004502s
504 read timeout, tried=127.0.0.1:8081,127.0.0.1:8081,127.0.0.1:8081
504 6.010959s
```

Birinchi qatorda XFF zanjiri: klient yozgan `198.51.100.99` (soxta), birinchi proxy ulanayotgan tomonni (`203.0.113.7`) qo'shdi, ikkinchi proxy birinchi proxy'ning manzilini (`127.0.0.1`) qo'shdi. Ilova uchta qiymat ko'radi va faqat ikkinchisi va uchinchisi proxy'lar qo'shgani. Ikkinchi va uchinchi so'rovlarda birinchi upstream'ga `SYN` yetmadi: proxy connect timeout (1 s) kutdi va ikkinchi upstream'ga o'tdi: javob 1.0 soniya ichida keldi, POST uchun ham, chunki so'rov hali yuborilmagan edi. To'rtinchi so'rovda ilova 3 soniya javob beradi, ikkala proxy'ning javob timeout'i 2 soniya. Pastki proxy 2 soniya kutdi, retry qildi (idempotent GET) va hammasi bo'lib 3 marta urindi; yuqori proxy ham 2 soniyalik timeout bilan 3 marta urindi. Klient 6.0 soniyadan keyin `504` oldi. Ilova log'ida `/slow` so'rovi 9 marta ko'rindi: 3 x 3. Tashqi tier'ning har urinishi (2 soniyadan keyin tashlandi) pastdagi tier'ning ishini to'xtatmadi: u hali ham o'z retry'larini davom ettirdi (yetim so'rovlar).

### Kimning manzili ishonchli

Endi XFF'ni to'g'ri o'qishni kodda yozamiz. Ikki siyosatni solishtiramiz: "birinchi" (eng chap qiymat) va "o'ngdan" (ishonchli proxy'larni o'tkazib, birinchi ishonchsiz manzil, faqat peer ishonchli bo'lsa).

```net run
const trusted = [net.cidr("10.0.0.0/8")];
const isTrusted = (ip: string) => trusted.some((c) => c.contains(net.ipv4.parse(ip)));
// 1) "birinchi": XFF ning eng chap qiymati
const leftmost = (xff: string | undefined, peer: string) => (xff ? xff.split(",")[0].trim() : peer);
// 2) "o'ngdan": peer ishonchli bo'lsagina XFF ni o'qiymiz, o'ngdan chapga ishonchli proxy'larni o'tkazib yuboramiz
function rightmostUntrusted(xff: string | undefined, peer: string) {
  if (!isTrusted(peer) || !xff) return peer;
  const hops = xff.split(",").map((x) => x.trim());
  for (let i = hops.length - 1; i >= 0; i--) if (!isTrusted(hops[i])) return hops[i];
  return hops[0];
}
const cases = [
  { holat: "oddiy klient", xff: "203.0.113.7", peer: "10.0.0.5" },
  { holat: "klient XFF'ni soxtalashtirdi", xff: "203.0.113.200, 198.51.100.66", peer: "10.0.0.5" },
  { holat: "ikki proxy zanjiri", xff: "198.51.100.66, 10.0.1.8", peer: "10.0.0.5" },
  { holat: "proxy'ni chetlab o'tdi", xff: "203.0.113.200", peer: "198.51.100.66" },
];
net.table(cases.map((c) => ({ holat: c.holat, xff: c.xff, peer: c.peer, birinchi: leftmost(c.xff, c.peer), ongdan: rightmostUntrusted(c.xff, c.peer) })));
```

```text
 holat                        | xff                          | peer          | birinchi      | ongdan
------------------------------+------------------------------+---------------+---------------+---------------
 oddiy klient                 | 203.0.113.7                  | 10.0.0.5      | 203.0.113.7   | 203.0.113.7
 klient XFF'ni soxtalashtirdi | 203.0.113.200, 198.51.100.66 | 10.0.0.5      | 203.0.113.200 | 198.51.100.66
 ikki proxy zanjiri           | 198.51.100.66, 10.0.1.8      | 10.0.0.5      | 198.51.100.66 | 198.51.100.66
 proxy'ni chetlab o'tdi       | 203.0.113.200                | 198.51.100.66 | 203.0.113.200 | 198.51.100.66
```

Ikkinchi qatorda soxta qiymat `203.0.113.200` eng chapda: "birinchi" siyosat uni klient deb oladi, haqiqiy klient (`198.51.100.66`) esa ro'yxatning o'ng tomonida, proxy yozgan joyda. To'rtinchi qatorda hujumchi proxy'ni chetlab, ilovaga o'zi ulandi: peer ishonchli emas, shuning uchun XFF e'tiborga olinmaydi. Uchinchi qator ichki proxy (`10.0.1.8`) manzillarini o'tkazib yuborishni ko'rsatadi.

### Retry ko'payishi

Real tajribadagi 3 x 3 = 9 ni umumlashtiramiz: tier soni va retry'lar soniga bog'liq holda o'lik ilovaga nechta so'rov yetadi.

```net run
// Har tier "tries" marta urinadi (1 ta asl + retry'lar). Ilova ishlamayotganda unga necha so'rov yetadi?
function attemptsAtApp(tiers: number, tries: number): number {
  if (tiers === 0) return 1;                       // oxirgi tier: bitta so'rov ilovaga yetdi
  let n = 0;
  for (let t = 0; t < tries; t++) n += attemptsAtApp(tiers - 1, tries);
  return n;
}
const rows = [];
for (let tiers = 1; tiers <= 4; tiers++) {
  rows.push({
    tier_soni: tiers,
    "retry yo'q (tries=1)": attemptsAtApp(tiers, 1),
    "1 retry (tries=2)": attemptsAtApp(tiers, 2),
    "2 retry (tries=3)": attemptsAtApp(tiers, 3),
    "budget 10% (1.1^tier)": (Math.pow(1.1, tiers)).toFixed(2),
  });
}
net.table(rows);
```

```text
 tier_soni | retry yo'q (tries=1) | 1 retry (tries=2) | 2 retry (tries=3) | budget 10% (1.1^tier)
-----------+----------------------+-------------------+-------------------+-----------------------
 1         | 1                    | 2                 | 3                 | 1.10
 2         | 1                    | 4                 | 9                 | 1.21
 3         | 1                    | 8                 | 27                | 1.33
 4         | 1                    | 16                | 81                | 1.46
```

Ikki tier va ikki retry (`tries=3`) 9 ni berdi: aynan real tajribadagi son. Har tier retry qilsa o'sish eksponensial (3^tier). Oxirgi ustun modelda: har tier retry'ni umumiy so'rovlarning 10% i bilan cheklasa, o'sish 1.1^tier, ya'ni 4 tier uchun 1.46 barobar.

### Real PROXY protocol v2 sarlavhasi

Network namespace `l93` ichida 20 qatorli Node.js forwarder (`8443` -> `9000`) upstream ulanishi ochilgach, klientning haqiqiy manzilini PROXY v2 sarlavhasi bilan yozadi (ALPN va AUTHORITY TLV bilan), keyin klient oqimini o'tkazadi. Upstream (`9000`) sarlavhani o'qib, klient manzilini chop etadi. Forwarder'ning o'zi shu dars uchun yozilgan (HAProxy bu muhitda o'rnatilmagan), sarlavha formati esa spetsifikatsiyaga mos: ushlangan paket uni tekshiradi. Ushlash:

```bash
ip netns exec l93 tcpdump -nn -XX -i lo -c 1 'tcp dst port 9000 and tcp[tcpflags] & tcp-push != 0'
ip netns exec l93 curl -s --interface 203.0.113.7 http://127.0.0.1:8443/
```

```text
15:57:57.655822 IP 127.0.0.1.58072 > 127.0.0.1.9000: Flags [P.], seq 3740152778:3740152829, ack 4278899133, win 64, options [nop,nop,TS val 1080322460 ecr 2785090001], length 51
	0x0000:  0000 0000 0000 0000 0000 0000 0800 4500  ..............E.
	0x0010:  0067 362d 4000 4006 0662 7f00 0001 7f00  .g6-@.@..b......
	0x0020:  0001 e2d8 2328 deee 33ca ff0a d1bd 8018  ....#(..3.......
	0x0030:  0040 fe5b 0000 0101 080a 4064 699c a601  .@.[.......@di...
	0x0040:  19d1 0d0a 0d0a 000d 0a51 5549 540a 2111  .........QUIT.!.
	0x0050:  0023 cb00 7107 c000 020a e714 01bb 0100  .#..q...........
	0x0060:  0268 3202 000f 6170 692e 6578 616d 706c  .h2...api.exampl
	0x0070:  652e 636f 6d                             e.com
```

Paketning TCP payload'i 51 bayt (`length 51`): bu butunlay PROXY sarlavhasi, HTTP so'rovi alohida paketda keladi. Uni laboratoriyada ochamiz: Ethernet, IPv4 va TCP header'ni olib tashlab, payload'ni maydonlarga ajratamiz.

```net run
// real ushlangan paket: Ethernet(14) + IPv4(20) + TCP(32) + 51 bayt PROXY v2 header
const pkt = net.hex(`
  0x0000:  0000 0000 0000 0000 0000 0000 0800 4500  ..............E.
  0x0010:  0067 362d 4000 4006 0662 7f00 0001 7f00  .g6-@.@..b......
  0x0020:  0001 e2d8 2328 deee 33ca ff0a d1bd 8018  ....#(..3.......
  0x0030:  0040 fe5b 0000 0101 080a 4064 699c a601  .@.[.......@di...
  0x0040:  19d1 0d0a 0d0a 000d 0a51 5549 540a 2111  .........QUIT.!.
  0x0050:  0023 cb00 7107 c000 020a e714 01bb 0100  .#..q...........
  0x0060:  0268 3202 000f 6170 692e 6578 616d 706c  .h2...api.exampl
  0x0070:  652e 636f 6d                             e.com`);
const ip = net.ipv4.decode(net.ethernet.decode(pkt).payload);
const tcp = net.tcp.decode(ip.payload, ip);
console.log("TCP payload:", tcp.payload.length, "bayt");
const r = new net.Reader(tcp.payload);
const sig = r.take(12), vc = r.u8(), fp = r.u8(), len = r.u16();
net.table([
  { offset: "0-11", maydon: "signature", qiymat: net.toHex(sig) },
  { offset: "12", maydon: "versiya/buyruq", qiymat: `0x${vc.toString(16)} (versiya ${vc >> 4}, ${(vc & 15) === 1 ? "PROXY" : "LOCAL"})` },
  { offset: "13", maydon: "oila/protokol", qiymat: `0x${fp.toString(16)} (${fp === 0x11 ? "TCP over IPv4" : "boshqa"})` },
  { offset: "14-15", maydon: "uzunlik", qiymat: `${len} bayt (jami header ${16 + len})` },
]);
const src = net.ipv4.format(r.take(4)), dst = net.ipv4.format(r.take(4));
console.log(`manba ${src}:${r.u16()} -> manzil ${dst}:${r.u16()}`);
console.log("TLV'lar uchun qolgan:", r.remaining, "bayt");
console.log(net.hexdump(r.rest()));
```

```text
TCP payload: 51 bayt
 offset | maydon         | qiymat
--------+----------------+-------------------------------------
 0-11   | signature      | 0d 0a 0d 0a 00 0d 0a 51 55 49 54 0a
 12     | versiya/buyruq | 0x21 (versiya 2, PROXY)
 13     | oila/protokol  | 0x11 (TCP over IPv4)
 14-15  | uzunlik        | 35 bayt (jami header 51)
manba 203.0.113.7:59156 -> manzil 192.0.2.10:443
TLV'lar uchun qolgan: 23 bayt
0000: 0100 0268 3202 000f 6170 692e 6578 616d  ...h2...api.exam
0010: 706c 652e 636f 6d                        ple.com
```

Signature `0d 0a 0d 0a 00 0d 0a 51 55 49 54 0a` ichida `QUIT` va CRLF bor: HTTP, SMTP kabi matn protokol parser'lari buni noto'g'ri so'rov deb rad etadi, ya'ni PROXY sarlavhasiga ega bo'lmagan server uni tasodifan oddiy so'rov deb o'qimaydi. `0x21` versiya 2, buyruq PROXY; `0x11` TCP over IPv4; uzunlik 35: jami 51 bayt. Manzillar bloki klientning haqiqiy manzilini beradi, `203.0.113.7:59156`, ya'ni TCP ulanishning o'zi `127.0.0.1` dan kelgan bo'lsa ham. Qolgan 23 bayt ikkita TLV: `01 0002 "h2"` (ALPN) va `02 000f "api.example.com"` (AUTHORITY, 15 bayt).

### Mashq: PROXY v2 parseri

`parseProxyV2` ni yozing. Starter faqat qat'iy 16 baytni o'qiydi va hamma sarlavhani `PROXY/UNSPEC` deb qaytaradi: manzillar va TLV'larni o'qish, `LOCAL` va noto'g'ri kirishlarni ushlash sizning vazifangiz.

```net run
type Tlv = { type: number; value: Uint8Array };
type ProxyHeader = {
  command: "LOCAL" | "PROXY"; family: "UNSPEC" | "INET" | "INET6" | "UNIX"; protocol: "UNSPEC" | "STREAM" | "DGRAM";
  length: number; src?: string; dst?: string; srcPort?: number; dstPort?: number; tlvs: Tlv[];
};
const SIG = net.hex("0d0a0d0a000d0a515549540a");

function parseProxyV2(b: Uint8Array): ProxyHeader | null {
  if (b.length < 16) return null;
  const r = new net.Reader(b);
  const sig = r.take(12);
  if (net.toHex(sig) !== net.toHex(SIG)) return null;
  const vc = r.u8(), fp = r.u8(), len = r.u16();
  // TODO: versiya va buyruqni tekshiring, family/protocol'ni nomga aylantiring,
  // manzillar blokini (INET: 12 bayt, INET6: 36 bayt) va undan keyingi TLV'larni o'qing.
  return { command: "PROXY", family: "UNSPEC", protocol: "UNSPEC", length: 16 + len, tlvs: [] };
}

// namuna: TCP/IPv4, 203.0.113.7:51000 -> 192.0.2.10:443, bitta ALPN TLV ("h2")
const w = new net.Writer();
w.bytes(SIG).u8(0x21).u8(0x11).u16(12 + 5);
w.bytes(net.ipv4.bytes("203.0.113.7")).bytes(net.ipv4.bytes("192.0.2.10")).u16(51000).u16(443);
w.u8(0x01).u16(2).ascii("h2");
const h = parseProxyV2(w.toBytes());
console.log(h);
```

```net test
function build(vc: number, fp: number, addr: Uint8Array, tlvs: [number, string][] = []) {
  const t = new net.Writer();
  for (const [ty, v] of tlvs) t.u8(ty).u16(v.length).ascii(v);
  const body = net.concat(addr, t.toBytes());
  return new net.Writer().bytes(SIG).u8(vc).u8(fp).u16(body.length).bytes(body).toBytes();
}
const v4 = (s: string, sp: number, d: string, dp: number) => new net.Writer().bytes(net.ipv4.bytes(s)).bytes(net.ipv4.bytes(d)).u16(sp).u16(dp).toBytes();
const v6 = (s: string, sp: number, d: string, dp: number) => new net.Writer().bytes(net.ipv6.parse(s)).bytes(net.ipv6.parse(d)).u16(sp).u16(dp).toBytes();
check("IPv4: manzillar va portlar", () => {
  const h = parseProxyV2(build(0x21, 0x11, v4("198.51.100.20", 40001, "192.0.2.7", 8443)));
  return !!h && h.command === "PROXY" && h.family === "INET" && h.protocol === "STREAM" && h.src === "198.51.100.20" && h.dst === "192.0.2.7" && h.srcPort === 40001 && h.dstPort === 8443;
});
check("IPv6: manzillar blokining 36 bayti", () => {
  const h = parseProxyV2(build(0x21, 0x21, v6("2001:db8::5", 1234, "2001:db8:1::9", 443)));
  return !!h && h.family === "INET6" && h.src === "2001:db8::5" && h.dst === "2001:db8:1::9" && h.srcPort === 1234 && h.dstPort === 443 && h.length === 16 + 36;
});
check("TLV'lar manzillardan keyin o'qiladi (tur va qiymat)", () => {
  const h = parseProxyV2(build(0x21, 0x11, v4("203.0.113.9", 5, "192.0.2.1", 443), [[0x02, "api.example.com"], [0x01, "h2"]]));
  return !!h && h.tlvs.length === 2 && h.tlvs[0].type === 0x02 && net.ascii(h.tlvs[0].value) === "api.example.com" && h.tlvs[1].type === 0x01 && net.ascii(h.tlvs[1].value) === "h2";
});
check("LOCAL: manzillar yo'q, uzunlik 16", () => {
  const h = parseProxyV2(build(0x20, 0x00, new Uint8Array(0)));
  return !!h && h.command === "LOCAL" && h.src === undefined && h.length === 16 && h.tlvs.length === 0;
});
check("noto'g'ri signature, versiya yoki kesilgan sarlavha uchun null", () => {
  const ok = build(0x21, 0x11, v4("203.0.113.9", 5, "192.0.2.1", 443));
  const badSig = ok.slice(); badSig[0] = 0x47;
  const badVer = build(0x11, 0x11, v4("203.0.113.9", 5, "192.0.2.1", 443));
  return parseProxyV2(badSig) === null && parseProxyV2(badVer) === null && parseProxyV2(ok.slice(0, 20)) === null;
});
```

Starter hamma sarlavhani manzilsiz qaytaradi, shuning uchun manzil, TLV, LOCAL va xato kirish testlaridan yiqiladi. Maslahat: `length` ni faqat qat'iy 16 baytdan keyingi qism deb hisoblang, manzillar blokining ham, TLV'larning ham shu doirada qolishini tekshiring.

## Qachon qo'llamaslik kerak

- **Retry hamma joyda.** Har tier'da retry yoqish retry storm beradi (laboratoriyada 3 x 3 = 9, to'rt tier uchun 81). Retry'ni bitta joyda saqlang va budget bilan cheklang. POST uchun retry faqat ilova idempotency key bilan himoyalangan bo'lsa.
- **XFF'ning eng chap qiymatiga ishonish.** Klient yozgan qiymat. Uni faqat o'z proxy'laringiz qo'shgan o'ng qismdagi manzillar bilan birga, ishonchli proxy ro'yxatidan keyin o'qing; rate limit va autentifikatsiya qarorlarida shu manzilga tayanishdan oldin ikki marta o'ylang.
- **PROXY protocol'ni ochiq portda yoqish.** `accept-proxy` portini internetga ochsangiz, istalgan klient o'z sarlavhasi bilan manzilini soxtalashtiradi. Portni faqat proxy manzillariga firewall bilan yoping va sarlavha majburiy bo'lsin (bor-yo'qligini taxmin qilmang). Proxy tarafida ham `send-proxy-v2` qo'shilmasa, backend uchun ulanish buziladi: ikki tomon bir vaqtda sozlanishi kerak.
- **Katta timeout bilan sekin ilovani yashirish.** 60 soniyalik read timeout bitta sekin so'rovga worker'ni daqiqa band qiladi. Timeout ilovaning haqiqiy p99 kechikishidan biroz katta bo'lsin va tashqaridan ichkariga kamayib borsin.
- **Buferlashni unutish.** nginx default `proxy_buffering on`: javob proxy xotirasiga yoki diskka yoziladi va klient sekin bo'lsa, upstream ulanishi bo'shaydi. Server-sent events yoki streaming javobda buferlash kechikish beradi (82-dars), u yerda o'chiriladi. Narxi: sekin klientlar upstream ulanishlarini band qilib turadi.
- **Hamma proxy'ni L7 qilish.** Agar kerak bo'lgani faqat TCP balans bo'lsa, L7 proxy ortiqcha CPU va ikkita ulanish (92-dars).

## Production'da

- **Bosqichlar bo'yicha vaqt.** Proxy log'ida upstream'ga ulanish vaqti, birinchi baytgacha vaqt va umumiy vaqt alohida maydonlar bo'lsin (nginx ham, HAProxy ham bunday vaqtlarni log formatiga qo'shishga imkon beradi, aniq o'zgaruvchi nomlarini o'z versiyangiz hujjatidan oling). Connect vaqti katta bo'lsa tarmoq yoki backlog (57-dars), header vaqti katta bo'lsa ilova.
- **504 va 502 farqi.** `504` odatda upstream timeout, `502` upstream ulanishi uzildi yoki noto'g'ri javob. `ECONNRESET` ko'paysa keepalive va idle timeout nomuvofiqligini tekshiring (47 va 60-darslar): proxy upstream'ning allaqachon yopgan ulanishini qayta ishlatmoqda.
- **Retry hisoblagichi.** Proxy metrikalarida retry soni va ular ulushi: ular so'rovlarning 10% dan oshsa, upstream sog'lom emas va retry yukni oshiryapti.
- **Tier'lar bo'yicha timeout jadvali.** Klient, edge, ichki proxy va ilova timeout'larini bir jadvalga yozing: har ichki qiymat tashqisidan kichik.
- **Klient manzili.** Ilova log'ida peer manzili (proxy) va ishonchli algoritm bilan olingan klient manzili ikkalasini ham yozing. Manzil kutilmagan bo'lsa, `tcpdump -nn 'tcp dst port 9000'` bilan haqiqiy kelayotgan sarlavhani tekshiring (PROXY protocol uchun `-XX`).
- **Health check.** PROXY protocol yoqilgan upstream'ga health check ham sarlavha bilan kelishi (yoki `LOCAL` buyrug'i) kerak, aks holda backend uni noto'g'ri sarlavha deb rad etadi.

## Xulosa

- Reverse proxy ikkita alohida ulanish ochadi: shuning uchun klient manzili yo'qoladi, timeout har bosqichda alohida va proxy retry qila oladi.
- `proxy_send_timeout` va `proxy_read_timeout` ikki ketma-ket operatsiya orasidagi sukutni o'lchaydi, butun so'rovni emas. Timeout'lar tashqaridan ichkariga kamayishi kerak, aks holda yetim so'rovlar qoladi.
- Retry faqat xavfsiz joyda: ulanish ochilmaganda yoki idempotent so'rovda. POST uchun yuborilgandan keyin retry yo'q. Ichma-ich tier'larda urinishlar ko'paytiriladi (laboratoriyada 3 x 3 = 9), shuning uchun retry budget va bitta joyda retry kerak.
- XFF va `Forwarded` (RFC 7239) header'ini klient ham yozishi mumkin: ishonchli proxy'larni o'ngdan o'tkazib, birinchi ishonchsiz manzilni oling; peer ishonchli bo'lmasa, header'ga qaramang.
- PROXY protocol klient manzilini ulanish boshida yetkazadi va L4 hamda HTTP bo'lmagan protokollarda ishlaydi. v2: 12 baytli signature, versiya/buyruq, oila/protokol, uzunlik, manzillar va TLV'lar; qabul qiluvchi uni faqat ishonchli manbadan va majburiy kutishi kerak.
