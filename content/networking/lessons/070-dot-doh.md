---
n: 70
slug: dot-doh
title: "DoT, DoH va maxfiylik"
summary: "Klassik DNS UDP 53 da ochiq matn: yo'ldagi har qurilma kim qaysi nomni so'rayotganini ko'radi. DoT (TCP 853, TLS ichida oddiy DNS xabari, 2 baytlik uzunlik prefiksi) va DoH (HTTPS, application/dns-message, GET'da base64url, ID=0 va HTTP keshi) nimani yashiradi va nimani yashirmaydi, opportunistic va strict profillar, QNAME minimisation (RFC 9156) autoritativ serverlarga nimani oshkor qilishini kamaytirishi. Lokal DoT va DoH server bilan olingan haqiqiy ushlash, DoH GET URL va DoT freymini laboratoriyada qurish, minimisatsiya mashqi."
duration: 50
sources:
  - id: rfc7858
    note: "3-bo'lim: port 853, TLS handshake'dan keyin 2 baytlik uzunlik prefiksi bilan xabarlar, ulanishni qayta ishlatish va pipelining; 4-bo'lim: opportunistic va out-of-band key-pinned profillar; 8-bo'lim: xabar o'lchami va vaqt orqali sizib chiqadigan ma'lumot, padding"
  - id: rfc8484
    note: "application/dns-message, GET'da dns parametri (base64url, padding'siz) va POST, ID=0 tavsiyasi, HTTP/2 tavsiyasi, Cache-Control va TTL munosabati, 2xx holat kodlari, xavfsizlik bo'limidagi trafik tahlili eslatmasi"
  - id: rfc9156
    note: "2-bo'lim: har serverga zonasidan bitta label ortiq nom yuborish, A/AAAA tavsiyasi, label soni chegaralari; 4-bo'lim: a.b.example.org misoli; 5-bo'lim: ko'proq so'rov narxi"
  - id: rfc8310
    note: "Strict va Opportunistic Privacy profillari"
  - id: rfc7830
    note: "EDNS(0) Padding opsiyasi: so'rov va javob uzunligini yashirish"
quiz:
  - q: "Ofis Wi-Fi'sida barcha xodimlar DNS so'rovini UDP 53 orqali yuboradi. Router egasi (yoki yo'ldagi har qanday qurilma) bu trafikda nimani ko'ra oladi?"
    options:
      - "Faqat so'rov yuborgan IP manzilni, nomlar esa shifrlangan bo'ladi"
      - "Har so'rovdagi QNAME va turini, javobdagi manzillarni; DNS xabari ochiq matn, shuning uchun HTTPS ishlatilgan sayt uchun ham nom oshkor bo'ladi"
      - "Faqat javob xabarini, so'rov esa UDP bo'lgani uchun ushlanmaydi"
      - "Faqat NXDOMAIN javoblarini"
    answer: 1
    explain: "Klassik DNS'da hech narsa shifrlanmaydi: so'rov va javob UDP 53 da to'liq o'qiladi (darsdagi ushlashda api.example.com tshark'da o'qildi). TLS sahifa mazmunini yashiradi, lekin nom avval DNS orqali ochiq ketgan bo'ladi. UDP bo'lishi ushlashga to'sqinlik qilmaydi."
  - q: "Darsdagi DoT ushlashida DNS so'rovining nomi baytlar ichida topilmadi, lekin kuzatuvchi baribir bir narsani ishonch bilan aytishi mumkin. Qaysi?"
    options:
      - "Qaysi nom so'ralgani, chunki TLS 1.3 faqat javobni shifrlaydi"
      - "Hech narsa: DoT trafigi oddiy HTTPS'dan farq qilmaydi"
      - "Mijoz 853 portidagi serverga TLS ulanishi ochgani, ulanish vaqti va xabarlar o'lchami; ya'ni DNS ishlatilayotganini, lekin nomni emas"
      - "Resolver javobida qaysi IP qaytganini"
    answer: 2
    explain: "Port 853 DoT uchun ajratilgan, shuning uchun DNS trafigi ekani ko'rinib turadi; mazmun esa TLS ichida. O'lcham va vaqt orqali ma'lumot sizishi mumkin (RFC 7858 8-bo'lim, padding RFC 7830). DoH esa 443 da boshqa HTTPS bilan aralashadi, shuning uchun u bilan solishtirganda DoT'ni ajratish oson."
  - q: "DoH GET so'rovlarida mijoz DNS ID'ni 0 qilib yuborishi nega tavsiya etiladi?"
    options:
      - "ID=0 bo'lsa server so'rovni tezroq qayta ishlaydi"
      - "GET URL'ning ichida base64url'dagi xabar bor, ID ham URL'ga kiradi: har so'rovda tasodifiy ID bo'lsa bir xil savol har safar boshqa URL bo'ladi va HTTP kesh ishlamaydi"
      - "HTTP/2 stream raqami ID vazifasini bajaradi, DNS ID'ga hojat yo'q va u xavfsizlik uchun nol qilinadi"
      - "ID=0 DNSSEC validatsiyasi uchun shart"
    answer: 1
    explain: "Kesh kaliti URL: bir xil savol bir xil URL bo'lishi kerak. HTTPS ichida ID'ni taxmin qilib soxta javob yuborish mumkin emas (TLS himoya qiladi), shuning uchun UDP'dagidek tasodifiy ID kerak emas. Tezlikka va DNSSEC'ga ID'ning aloqasi yo'q; stream raqami esa HTTP qatlamining o'z mexanizmi."
  - q: "Mijoz DoT'ni 'opportunistic' profilda sozlagan. Resolver sertifikati tekshiruvdan o'tmadi (yoki 853 port yopiq). Nima bo'lishi mumkin va bu nimani anglatadi?"
    options:
      - "Mijoz baribir ulanadi yoki oddiy UDP 53 ga qaytadi; shuning uchun faol hujumchi (yoki oddiy port bloklash) shifrlashni o'chira oladi va profil faqat passiv kuzatuvdan himoya qiladi"
      - "Mijoz ulanishni uzadi va DNS ishlamay qoladi, chunki TLS xatosi har doim fatal"
      - "Resolver sertifikatini avtomatik yangilaydi"
      - "Mijoz so'rovni DoH orqali qayta yuboradi"
    answer: 0
    explain: "Opportunistic profilda maqsad 'imkon bo'lsa shifrlash': autentifikatsiya majburiy emas va fallback ruxsat etiladi. Strict profil (RFC 8310) shifrlangan va autentifikatsiyalangan ulanishni talab qiladi, uni bajarib bo'lmasa so'rov yuborilmaydi: narxi - resolver ishlamasa DNS ham ishlamaydi."
  - q: "DoT/DoH yoqildi. Qaysi bayonot to'g'ri?"
    options:
      - "Endi hech kim qaysi nomlar so'ralganini bilmaydi"
      - "Faqat stub va recursive resolver orasidagi bo'lak himoyalanadi; recursive resolver hamma so'rovni ko'radi, autoritativ serverlar esa resolver IP manzilini va (minimisatsiya bo'lmasa) to'liq nomni ko'radi"
      - "Resolver va autoritativ serverlar orasidagi bo'lak ham avtomatik shifrlanadi"
      - "DoH javoblarni DNSSEC kabi imzolaydi, shuning uchun keshni zaharlab bo'lmaydi"
    answer: 1
    explain: "DoT/DoH stub va recursive orasidagi oxirgi bo'lakni himoyalaydi. Resolver operatori hamma narsani ko'radi, shuning uchun kimga ishonish muhim. Resolver -> autoritativ bo'lak bu darsdagi mexanizmlar bilan shifrlanmaydi. Transport himoyasi javob mazmunining imzosi emas (RFC 8484 xavfsizlik bo'limi: DNSSEC alohida)."
  - q: "Resolver a.b.example.org. ni QNAME minimisation bilan hal qilmoqda va hozir example.org. zonasi serveriga so'rov yuboryapti. Serverga qaysi nom boradi?"
    options:
      - "a.b.example.org., chunki autoritativ serverga to'liq nom kerak"
      - "org., chunki minimisatsiya faqat TLD'ni yuboradi"
      - "example.org., chunki zona nomining o'zi so'raladi"
      - "b.example.org.: zonadan bitta label ortiq; server uni o'zida kesim yo'qligini aytsa, keyingi qadamda to'liq nom yuboriladi"
    answer: 3
    explain: "RFC 9156 algoritmi har serverga zonasidan bitta label ortiq nom yuboradi. Root'ga org., org serveriga example.org., example.org serveriga b.example.org. boradi; faqat oxirgi qadamda to'liq nom va asl tur ketadi. Shu tufayli root va TLD serverlari to'liq nomni ko'rmaydi."
  - q: "Production'da DoH'ni brauzer ichida yoqish korporativ tarmoqda qanday muammo berishi mumkin?"
    options:
      - "DoH UDP ishlatgani uchun firewall uni o'tkazmaydi"
      - "Brauzer tizim resolver'ini chetlab, o'zining DoH serveriga boradi: ichki nomlar (split-horizon, Kubernetes service nomlari) hal bo'lmaydi va tarmoqdagi DNS siyosati va monitoring ishlamay qoladi"
      - "DoH faqat IPv6 bilan ishlaydi"
      - "DoH javoblari 512 baytdan oshmaydi"
    answer: 1
    explain: "DoH 443 da oddiy HTTPS kabi ketadi va ilova darajasida sozlanadi, shuning uchun tizim yoki tarmoq resolver'idan mustaqil qaror qabul qiladi. Ichki zonalarni faqat ichki resolver biladi. Qolgan variantlar noto'g'ri: DoH TCP ustidagi HTTPS, javob hajmi HTTP orqali cheklanmaydi."
task:
  title: "QNAME minimisation: har serverga qaysi nom boradi"
  prompt: |
    `minimisedName(full, zone)` funksiyasini yozing: resolver zonasi `zone` bo'lgan autoritativ serverga qaysi nomni yuborishini qaytaring (RFC 9156 g'oyasi).

    - Nomlar oxirida nuqta bilan beriladi: `"a.b.example.org."`. Root zona `"."`.
    - Natija: `zone` ning labellari ustiga bitta label ortiq (to'liq nomdan ortiq bo'lmasin).
    - `queryNames(full, zones)` har zona kesimi uchun shunday nomni massivda qaytaradi (tayyor, `minimisedName` ga tayanadi).

    Testlar root, TLD, domen va "zona nomga teng" holatlarini tekshiradi.
  lang: ts
  starter: |
    // Resolver zonasi `zone` bo'lgan serverga qanday nom yuboradi? Hozir to'liq nomni yuboryapti (minimisatsiyasiz).
    function minimisedName(full: string, zone: string): string {
      // TODO: zone dan faqat bitta label ortiq nom qaytaring (to'liq nomdan uzun bo'lmasin).
      return full;
    }

    // Zona kesimlari ketma-ketligi bo'yicha har serverga yuboriladigan nomlar.
    function queryNames(full: string, zones: string[]): string[] {
      return zones.map((z) => minimisedName(full, z));
    }

    console.log(queryNames("www.example.net.", [".", "net.", "example.net."]));
    console.log(minimisedName("shop.example.org.", "example.org."));
  solution: |
    function minimisedName(full: string, zone: string): string {
      const labels = full.split(".").filter(Boolean);
      const zoneLabels = zone === "." ? 0 : zone.split(".").filter(Boolean).length;
      const keep = Math.min(labels.length, zoneLabels + 1);
      return labels.slice(labels.length - keep).join(".") + ".";
    }

    function queryNames(full: string, zones: string[]): string[] {
      return zones.map((z) => minimisedName(full, z));
    }

    console.log(queryNames("www.example.net.", [".", "net.", "example.net."]));
    console.log(minimisedName("shop.example.org.", "example.org."));
  solutionNotes: |
    - Nomni labellarga ajratamiz (`split(".")` va bo'sh qismni olib tashlaymiz). Zona labellari soni `zoneLabels`: root uchun 0.
    - Yuboriladigan nom - nomning oxirgi `zoneLabels + 1` labeli. `Math.min` nom tugab qolgan holatni (zona nomga teng yoki uning ota-onasi) to'g'ri yopadi.
    - Label nomning o'ng tomonidan olinadi: DNS nomlari o'ngdan chapga, root'dan chuqurlikka qarab o'qiladi.
    - Haqiqiy resolver bu yerda to'xtamaydi: server bu nomda kesim yo'qligini aytsa (NOERROR, referral yo'q), keyingi iteratsiyada yana bitta label qo'shadi. Funksiya faqat bitta qadamni modellaydi.
  checklist:
    - "Root zona (`.`) uchun faqat TLD qaytadi"
    - "Zona labellari soniga aynan bitta label qo'shiladi"
    - "Zona nomga teng yoki uning bevosita ota-onasi bo'lsa nom o'zgarmaydi"
    - "queryNames uchta zona kesimida to'g'ri ketma-ketlik beradi"
---

## Muammo

API gateway'ingiz to'lov provayderining `api.example.com` manziliga ulanadi. Siz TLS sertifikatni to'g'ri tekshirasiz, so'rov tanasi shifrlangan. Lekin ofis yoki mehmonxona Wi-Fi'sida, provayder tarmog'ida yoki bulutdagi umumiy tarmoqda yo'ldagi har qurilma ulanishdan oldin ketgan DNS so'rovini o'qiy oladi: qaysi mijoz qaysi nomni qachon so'radi. Bu nomlar ro'yxati ko'p narsani aytadi (qaysi provayder, qaysi servis, qaysi vaqtda), HTTPS esa bu qismni yashirmaydi. Bundan tashqari, shifrlanmagan UDP javobni yo'ldagi qurilma o'zgartirib yuborishi ham mumkin.

Klassik DNS (UDP yoki TCP, port 53) buni hal qilmaydi: u 1980-yillarda shifrlash va autentifikatsiyasiz loyihalangan. Quyidagi ushlashda lokal serverga yuborilgan oddiy so'rov ko'rinadi.

```bash
tcpdump -i lo -nn -w plain.pcap udp port 53     # alohida terminalda
dig @127.0.0.1 api.example.com A +norecurse
tshark -r plain.pcap -T fields -e frame.number -e udp.dstport -e dns.qry.name -e dns.flags.response -e dns.a
```

```text
1	53	api.example.com	False	
2	56048	api.example.com	True	192.0.2.10
```

So'rov ham, javob ham o'qiladi: nom va manzil ochiq matn. Bu darsda ikki yechim: **DoT** va **DoH** (so'rovni shifrlash), hamda ularning chegarasi: shifrlash faqat bitta bo'lakni yopadi. Shuning uchun autoritativ serverlarga ketadigan ma'lumotni kamaytiradigan **QNAME minimisation** ham ko'riladi.

## Asosiy g'oya

### Kim nimani ko'radi

Nom hal qilinishida uch ishtirokchi bor (66-darsda batafsil): ilova ichidagi yoki tizimdagi **stub resolver**, ish ko'radigan **recursive resolver** va zonalarga javob beradigan **autoritativ serverlar**. DoT va DoH faqat birinchi bo'lakni, stub va recursive resolver orasidagi yo'lni himoyalaydi. Recursive resolver barcha so'rovni ochiq holda ko'radi: shifrlash ishonchni yo'qotmaydi, uni resolver operatoriga ko'chiradi. Resolver va autoritativ serverlar orasidagi bo'lak bu mexanizmlar bilan shifrlanmaydi.

### DoT: DNS TLS ichida

**DNS over TLS** (RFC 7858) xabar formatini o'zgartirmaydi. Mijoz resolver'ning TCP 853 portiga ulanadi, TLS handshake qiladi va undan keyin TCP'dagi DNS kabi xabarlar almashadi: har xabar oldidan 2 baytlik uzunlik maydoni (RFC 1035 TCP formati). Port 53 DoT uchun ishlatilmaydi, shuning uchun mijoz va server shifrlanmagan DNS'ni adashib yubormaydi.

DoT ulanishi qimmat: TCP handshake va TLS handshake birinchi so'rovdan oldin keladi. Shuning uchun RFC mijoz bitta ulanishni qayta ishlatishini (har javobdan keyin yopmasligini) va so'rovlarni javobni kutmasdan ketma-ket yuborishini (pipelining) tavsiya qiladi; javoblar xabar ID'si bo'yicha juftlanadi, tartib bilan emas. TLS session resumption va TCP Fast Open ham qayta ulanish narxini kamaytiradi.

### DoH: DNS HTTPS ichida

**DNS over HTTPS** (RFC 8484) DNS xabarini HTTP so'rovga joylaydi. Xabar o'sha RFC 1035 wire formatida, media type `application/dns-message`. Ikki usul bor va server ikkalasini ham qo'llashi shart:

- `POST`: so'rov tanasi xom DNS xabari;
- `GET`: xabar `dns` parametrida, base64url ko'rinishida, `=` padding'siz.

Mijoz DNS ID'ni 0 qilib yuborishi tavsiya etiladi: ID URL'ga kiradi, bir xil savol har safar bir xil URL bo'lsa HTTP kesh ishlaydi. UDP'dagi tasodifiy ID himoyasi (72-dars) bu yerda kerak emas, chunki TLS javobni o'zgartirishdan himoyalaydi. Javobdagi `Cache-Control: max-age` javob TTL'laridan eng kichigidan oshmasligi kerak (tavsiya: tengligi). Har to'g'ri DNS javobi, NXDOMAIN va SERVFAIL ham, HTTP 2xx bilan qaytadi: DNS xatosi HTTP xatosi emas. RFC kamida HTTP/2 tavsiya qiladi.

### Profillar: autentifikatsiya qilmasdan shifrlash

Resolver'ga ulanish haqiqiy resolver'ga ekanini bilmasdan shifrlash faol hujumchidan himoya qilmaydi: hujumchi o'zini resolver qilib ko'rsatadi va shifrlangan ulanishni o'zi tugatadi. RFC 7858 ikki profilni aytadi. **Opportunistic**: mijoz shifrlashni xohlaydi, lekin server haqiqiyligini tekshirmasligi mumkin; u faqat passiv kuzatuvdan himoya qiladi. **Out-of-band key-pinned**: mijozda server kalitining (SPKI) pin'i oldindan sozlangan; mos kelmasa, bu tuzatib bo'lmaydigan xato. Keyinroq RFC 8310 shularni Strict va Opportunistic Privacy nomi bilan qayta tartibladi: Strict shifrlangan va autentifikatsiyalangan ulanish bo'lmasa so'rov yuborilmaydi, Opportunistic esa imkon bo'lmasa oddiy DNS'ga qaytishi mumkin. Narxi aniq: Strict'da resolver yetib bo'lmasa, DNS ham ishlamaydi.

### QNAME minimisation

Resolver `a.b.example.org.` ni hal qilganda klassik algoritm root serverga ham, `org.` serveriga ham to'liq nomni yuboradi, garchi ularga faqat keyingi delegatsiya kerak bo'lsa. **QNAME minimisation** (RFC 9156) shuni tuzatadi: har serverga uning zonasidan bitta label ortiq nom yuboriladi, to'liq nom va asl tur faqat oxirgi autoritativ serverga boradi. Minimisatsiyaga uchragan so'rovlar uchun RFC `A` yoki `AAAA` turini tavsiya qiladi: ular o'rta qurilmalarni eng kam buzadi (tur tanlovi 2.1-bo'limda).

Bu resolver tomonidagi o'zgarish: stub o'zgarmaydi. Narxi bor: nomda label ko'p bo'lsa so'rovlar soni oshadi (RFC 9156 5-bo'limda keltirilgan o'lchovda 26% gacha ko'proq so'rov), shuning uchun resolver bir nom uchun iteratsiyalar sonini cheklaydi.

## Chuqurroq: DoT va DoH taqqoslash, nimalar ochiq qoladi

| Xususiyat | DoT (RFC 7858) | DoH (RFC 8484) |
|---|---|---|
| Transport | TLS, TCP 853 | HTTPS (TCP 443, odatda HTTP/2) |
| Xabar | 2 bayt uzunlik + DNS xabari | `application/dns-message` HTTP tanasida |
| Kesh | Faqat DNS keshi | DNS keshi va HTTP keshi (GET) |
| Trafikda ko'rinishi | Alohida port: DNS ekani ma'lum | Boshqa HTTPS bilan aralashadi |
| Kim sozlaydi | Odatda tizim yoki tarmoq resolver'i | Ko'pincha ilova (brauzer) |
| Bir ulanishda | Pipelining, ID bo'yicha juftlash | HTTP/2 stream'lar |

Shifrlash ostida ham kuzatuvchida qoladigan narsalar bor. Birinchisi, ulanish haqiqati: mijoz qaysi IP'ga va qaysi portga ulangani (DoT'da 853). Ikkinchisi, TLS handshake'ning ochiq qismi: ALPN va (mijoz yuborsa) SNI. Quyidagi ushlash dig bilan lokal DoT serverga qilingan: ClientHello'da ALPN `dot` ko'rinadi. Uchinchisi, o'lcham va vaqt: har so'rov va javobning uzunligi va ketma-ketligi. RFC 7858 bu sizib chiqishni 8-bo'limda tilga oladi va padding (RFC 7830) tavsiya qiladi, lekin sodda padding yetarli bo'lmasligini ham aytadi.

```bash
tshark -r dot.pcap -Y tls -T fields -e frame.number -e frame.len -e tcp.dstport -e tls.record.content_type -e tls.handshake.type -e tls.handshake.extensions_alpn_str
```

```text
4	369	853	22	1	dot
6	885	42651	22,20	2	
8	146	853	20		
9	640	42651			
10	146	853			
11	139	42651			
13	90	42651			
```

4-freym ClientHello (handshake turi 1, ALPN `dot`), 6-freym ServerHello (turi 2). Undan keyingi hamma narsa `Application Data` yoki `Change Cipher Spec`: TLS 1.3 handshake'ning davomi ham shifrlangan. ServerHello'dan keyingi hamma narsa shifrlangan, shuning uchun DNS xabari ham ko'rinmaydi: `strings` bilan `example` so'zini qidirish oddiy ushlashda 2 ta, DoT va DoH ushlashlarida 0 ta natija berdi. Xuddi shu so'rovni DoH orqali yuborsak ClientHello'da ALPN `h2`, so'ng HTTP/2 freymlari shifrlangan ichida ketadi.

```bash
dig +https=/dns-query +tls-ca=c.pem @dns.example.net -p 8443 api.example.com A +noall +answer
curl --http2 --cacert c.pem -H 'accept: application/dns-message' -D - \
  "https://dns.example.net:8443/dns-query?dns=AAABAAABAAAAAAAAA2FwaQdleGFtcGxlA2NvbQAAAQAB" -o resp.bin
```

```text
api.example.com.	30	IN	A	192.0.2.10
HTTP/2 200 
content-type: application/dns-message
cache-control: max-age=30
```

Ikkala buyruq bir xil lokal Node.js DoH serveriga (o'zi imzolagan sertifikat bilan) ketdi; `cache-control` sarlavhasini shu server qo'ygan va u javobdagi TTL (30) ga teng. Bu qiymatni serverning o'zi hisoblashi kerak (RFC 8484), mijoz esa `Age` sarlavhasini TTL'dan ayiradi.

DoH'ning amaliy xususiyati: u ko'pincha ilova ichida yoqiladi. Brauzer tizim resolver'ini chetlab o'zining DoH serveriga borsa, tarmoqdagi ichki zonalar (split-horizon DNS, Kubernetes service nomlari) hal bo'lmay qoladi va tarmoq operatori DNS siyosati va monitoringini ishlata olmaydi. Node.js'da esa `dns.lookup` tizim resolver'iga topshiriladi (71-dars), shuning uchun shifrlash odatda tizim darajasidagi stub resolver'da yoqiladi, ilovada emas.

## Misol: DoH va DoT xabarlarini qurish

Birinchi blok darsdagi GET so'rovini laboratoriyada quradi. Chiqish yuqoridagi `curl` buyrug'idagi `dns=` qiymati bilan bir xil bo'lishi kerak.

```net run
// DoH GET: DNS xabari (ID=0) base64url'da, padding'siz (RFC 8484).
const q = net.dns.query("api.example.com", "A", { id: 0 });
const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
console.log("xabar uzunligi:", q.length, "bayt");
console.log("GET /dns-query?dns=" + b64url(q));

// DoT: xuddi shu xabar, oldiga 2 baytlik uzunlik (RFC 1035 4.2.2 TCP formati, RFC 7858 3.3).
const framed = net.concat(Uint8Array.of(q.length >> 8, q.length & 255), q);
console.log("DoT TLS ichida:", framed.length, "bayt");
console.log(net.toHex(framed.subarray(0, 4)));
```

```text
xabar uzunligi: 33 bayt
GET /dns-query?dns=AAABAAABAAAAAAAAA2FwaQdleGFtcGxlA2NvbQAAAQAB
DoT TLS ichida: 35 bayt
00 21 00 00
```

Xabar 33 bayt (12 header + 17 nom + 4 tur va sinf), DoT'da oldiga `00 21` (33) qo'shiladi. base64url `+` va `/` o'rniga `-` va `_` ishlatadi, `=` yo'q: shuning uchun URL'ni qo'shimcha kodlashsiz yozish mumkin.

Ikkinchi blok ushlangan DoH javobini (curl `resp.bin`) o'qiydi va HTTP keshi uchun `max-age` ni hisoblaydi. Shuningdek, ID har xil bo'lsa GET URL qanday o'zgarishini ko'rsatadi.

```net run
// curl bilan lokal DoH serverdan olingan javob (49 bayt, application/dns-message).
const resp = net.hex(`
00 00 85 80 00 01 00 01 00 00 00 00 03 61 70 69
07 65 78 61 6d 70 6c 65 03 63 6f 6d 00 00 01 00
01 c0 0c 00 01 00 01 00 00 00 1e 00 04 c0 00 02
0a`);
const m = net.dns.decode(resp);
console.log(m.rcode, m.answers.map((a) => `${a.name} ${a.ttl} ${a.type} ${a.data}`));
const maxAge = Math.min(...m.answers.map((a) => a.ttl));
console.log("Cache-Control: max-age=" + maxAge);

// ID kesh kalitiga kiradi: ID har safar boshqacha bo'lsa, GET URL ham boshqacha bo'ladi.
const b64url = (b: Uint8Array) => btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
for (const id of [0, 0x1234, 0xbeef]) {
  console.log("id=" + id, "?dns=" + b64url(net.dns.query("api.example.com", "A", { id })));
}
```

```text
NOERROR [
  "api.example.com. 30 A 192.0.2.10"
]
Cache-Control: max-age=30
id=0 ?dns=AAABAAABAAAAAAAAA2FwaQdleGFtcGxlA2NvbQAAAQAB
id=4660 ?dns=EjQBAAABAAAAAAAAA2FwaQdleGFtcGxlA2NvbQAAAQAB
id=48879 ?dns=vu8BAAABAAAAAAAAA2FwaQdleGFtcGxlA2NvbQAAAQAB
```

Uch URL faqat boshidagi 3 belgida farq qiladi (ID baytlari), lekin HTTP keshi uchun bu uch alohida kalit: ID=0 qoidasi shu uchun. Javobning ID'si ham 0: server so'rovdagi ID'ni qaytaradi.

Uchinchi blok QNAME minimisation'ni modellaydi: har zona uchun yuboriladigan nom.

```net run
// QNAME minimisation (RFC 9156): resolver har serverga zonasidan faqat bitta label ortiq nom yuboradi.
const cuts = [".", "org.", "example.org."]; // ketma-ket zona kesimlari (root, TLD, domen)
function minimised(full: string, zone: string): string {
  const labels = full.split(".").filter(Boolean);
  const zl = zone === "." ? 0 : zone.split(".").filter(Boolean).length;
  return labels.slice(labels.length - Math.min(labels.length, zl + 1)).join(".") + ".";
}
const full = "a.b.example.org.";
console.log("minimisatsiyasiz har serverga", full);
for (const z of cuts) console.log(("server: " + z).padEnd(22), "-> so'rov nomi:", minimised(full, z));
console.log("example.org. serveri b.example.org. ni topsa, keyingi qadam:", minimised(full, "b.example.org."));
```

```text
minimisatsiyasiz har serverga a.b.example.org.
server: .              -> so'rov nomi: org.
server: org.           -> so'rov nomi: example.org.
server: example.org.   -> so'rov nomi: b.example.org.
example.org. serveri b.example.org. ni topsa, keyingi qadam: a.b.example.org.
```

Root `org.` ni, `org.` serveri `example.org.` ni, `example.org.` serveri `b.example.org.` ni ko'radi. To'liq `a.b.example.org.` ni faqat nomning o'z zonasi serveri ko'radi: minimisatsiyaning butun foydasi shu. Oxirgi qatorda `b.example.org.` da kesim yo'q deb faraz qilsak, keyingi qadam to'liq nomga yetadi.

### Mashq: minimisedName

Starter hozir har serverga to'liq nomni yuboradi (klassik xatti-harakat). `minimisedName` ni yozing: `zone` ning labellari ustiga bitta label qo'shib qaytarsin.

```net run
// Resolver zonasi `zone` bo'lgan serverga qanday nom yuboradi? Hozir to'liq nomni yuboryapti (minimisatsiyasiz).
function minimisedName(full: string, zone: string): string {
  // TODO: zone dan faqat bitta label ortiq nom qaytaring (to'liq nomdan uzun bo'lmasin).
  return full;
}

// Zona kesimlari ketma-ketligi bo'yicha har serverga yuboriladigan nomlar.
function queryNames(full: string, zones: string[]): string[] {
  return zones.map((z) => minimisedName(full, z));
}

console.log(queryNames("www.example.net.", [".", "net.", "example.net."]));
console.log(minimisedName("shop.example.org.", "example.org."));
```

```net test
check("root serveriga faqat TLD yuboriladi", () => minimisedName("a.b.example.org.", ".") === "org.");
check("domen serveriga bitta label ortiq", () => minimisedName("a.b.example.org.", "example.org.") === "b.example.org.");
check("zona to'liq nomga teng bo'lsa nom o'zgarmaydi", () => minimisedName("example.com.", "example.com.") === "example.com.");
check("zona nomning bevosita ota-onasi bo'lsa to'liq nom", () => minimisedName("www.example.com.", "example.com.") === "www.example.com.");
check("ketma-ketlik: net -> example.net -> to'liq nom", () => JSON.stringify(queryNames("api.pay.example.net.", [".", "net.", "example.net."])) === JSON.stringify(["net.", "example.net.", "pay.example.net."]));
```

## Qachon qo'llamaslik kerak

- **DoT/DoH hammasini yashiradi degan tasavvur.** Resolver operatori hamma so'rovni ko'radi, ulanish IP'si va vaqti ochiq. Maxfiylik uchun resolver'ga ishonish masalasini hal qilmasdan faqat transportni shifrlash yetarli emas.
- **Opportunistic profil xavfsizlik chorasi emas.** U passiv kuzatuvdan himoya qiladi; faol hujumchi yoki oddiy port 853 bloklash uni oddiy DNS'ga tushiradi. Strict profil bunga javob beradi, lekin resolver ishlamasa DNS ham to'xtaydi.
- **DoT/DoH javob haqiqiyligini kafolatlamaydi.** TLS resolver bilan kanalni himoyalaydi; resolver'ning o'zi yolg'on javob kesh'dan berishi mumkin. Javob mazmunini imzolash DNSSEC'ning vazifasi (69-dars), ikkalasi bir-birini to'ldiradi.
- **Ichki tarmoqda brauzer DoH'i.** Ichki zonalar va split-horizon bilan ishlaydigan korporativ tarmoqda ilovaning o'z DoH serveri DNS'ni buzadi. Ilova darajasidagi DoH'ni siyosat bilan boshqaring yoki o'chiring.
- **QNAME minimisation bepul emas.** Nomi uzun yoki ko'p label'li so'rovlarda ko'proq so'rov va kechikish; ayrim noto'g'ri serverlar minimisatsiyalangan so'rovga xato javob beradi. RFC 9156 label sonini cheklaydi va fallback beradi.

## Production'da

- **Qayerda shifrlash yoqilganini aniqlang.** Pod yoki serverdagi `/etc/resolv.conf` odatda oddiy UDP 53 resolver'ga ishora qiladi (71-dars). Shifrlash ilova ichida emas, resolver bilan upstream orasida (forwarder, node-local cache) yoqiladi.
- **Resolver'ga ulanishni kuzating.** `ss -tn state established '( dport = :853 )'` DoT ulanishlarini, `tcpdump -nn port 853 or port 53` esa shifrlanmagan so'rov qolganligini ko'rsatadi. Port 53 da hanuz trafik bo'lsa, fallback ishlayapti.
- **Kechikishni o'lchang.** Sovuq ulanishda TCP, TLS 1.3 va so'rov: UDP'dagi 1 RTT o'rniga 3 RTT. Ulanish qayta ishlatilsa, farq yo'qoladi; shuning uchun ulanish pulini (idle timeout) tekshiring.
- **Padding va ulanishni qayta ishlatish.** Resolver'da padding (RFC 7830) yoqilgan bo'lsa xabar o'lchami orqali sizib chiqish kamayadi.
- **Autoritativ tomon.** O'z resolver'ingizni yuritsangiz, QNAME minimisation'ni yoqing va qo'llab-quvvatlashini tekshiring: bu yagona tashqi serverlarga nom oshkor bo'lishini kamaytiradigan mexanizm.

## Xulosa

- Klassik DNS ochiq matn: yo'ldagi har qurilma so'rov nomini va javobni o'qiydi va o'zgartira oladi.
- DoT (TCP 853, TLS, 2 baytlik uzunlik prefiksi) va DoH (HTTPS, `application/dns-message`, GET'da base64url, ID=0, HTTP keshi) DNS xabarini o'zgartirmaydi, faqat stub va recursive resolver orasidagi bo'lakni shifrlaydi.
- Autentifikatsiyasiz (opportunistic) shifrlash faqat passiv kuzatuvdan himoya qiladi; strict profilda resolver yetib bo'lmasa DNS ham ishlamaydi.
- Shifrlashdan keyin ham ulanish, port, ALPN, o'lcham va vaqt ko'rinadi; resolver operatori hamma nomni ko'radi.
- QNAME minimisation (RFC 9156) root va TLD serverlariga to'liq nom ketishini to'xtatadi: har serverga zonasidan bitta label ortiq nom boradi.
- DoH odatda ilovada yoqiladi: ichki zonalar va tarmoq siyosati bilan to'qnashuvini oldindan tekshiring.
