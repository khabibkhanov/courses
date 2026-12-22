---
n: 47
slug: tls-metadata
title: "Shifrlangan trafik: SNI, sertifikat, JA3/JA4 va ECH chegarasi"
summary: "Shifrni ochmasdan nimani bilish mumkin: ClientHello maydonlari, SNI, sertifikat (TLS 1.2 va 1.3 farqi), JA3 va JA4 barmoq izlari, ECH va GREASE. Laboratoriyada ClientHello'dan JA3 va JA4 hisoblaymiz, tartib o'zgarishi va GREASE ta'sirini ko'ramiz va inventar bilan solishtirib yangi TLS mijozlarini topamiz."
duration: 55
sources:
  - id: rfc-9846
    note: "TLS 1.3 (RFC 8446 o'rniga): ServerHello'dan keyingi handshake xabarlari shifrlanadi, PSK bilan qayta ulanishda Certificate yuborilmaydi"
  - id: rfc-9849
    note: "Encrypted Client Hello: tashqi va ichki ClientHello, public_name, anonimlik to'plami, GREASE ECH"
  - id: ja4
    note: "JA4 tarkibi, GREASE tashlanishi, saralash sababi va litsenziya (JA4 va JA4+ farqi)"
  - id: zeek-ssl
    note: "ssl.log: server_name, version, cipher, established, resumed, sertifikat maydonlari va validation_status"
quiz:
  - q: "Passiv sensor TLS 1.3 ulanishini kuzatmoqda. Quyidagilardan qaysi birini u odatda o'qiy oladi?"
    options:
      - "Server sertifikatidagi subject va issuer maydonlari"
      - "HTTPS so'rovidagi URL yo'li, lekin query qatorisiz"
      - "ClientHello'dagi server_name qiymati (ECH bo'lmasa)"
      - "HTTP holat kodi: u javob boshida har doim ochiq keladi"
    answer: 2
    explain: "ClientHello ochiq yuboriladi. TLS 1.3 da ServerHello'dan keyingi xabarlar, jumladan sertifikat, shifrlanadi; URL va holat kodi esa ilova ma'lumoti ichida."
  - q: "Bir ichki hostdan chiqqan ulanishning JA4 qiymati hech qayerda ko'rilmagan. Eng to'g'ri xulosa qaysi?"
    options:
      - "Yangi mijoz yoki versiya bo'lishi mumkin: hostda tekshiriladi"
      - "Aniq zararli dastur: qonuniy dasturlarning JA4 qiymati doim ma'lum"
      - "Sensor xatosi: bitta hostdagi JA4 qiymati o'zgarmas bo'lishi kerak"
      - "Server soxta sertifikat bilan javob berib, mijoz izini o'zgartirgan"
    answer: 0
    explain: "JA4 mijoz kutubxonasi va sozlamasini tasvirlaydi. Kutubxona yangilanganda u o'zgaradi. Noyoblik savol beradi, hukm bermaydi."
  - q: "Ikki ClientHello faqat shifr va kengaytmalar tartibi bilan farq qiladi. JA3 va JA4 qanday bo'ladi?"
    options:
      - "Ikkalasi bir xil: ikkala usul ham ro'yxatlarni saralaydi"
      - "Ikkalasi ham boshqa: ikki hash ham baytlar tartibidan olinadi"
      - "JA3 bir xil, JA4 boshqa: faqat JA4 tartibni hisobga oladi"
      - "JA3 boshqa (tartib muhim), JA4 bir xil (ro'yxat saralanadi)"
    answer: 3
    explain: "JA3 qiymatlarni kelgan tartibida birlashtiradi. JA4 shifr va kengaytma ro'yxatini saralab hash qiladi (imzo algoritmlari tartibi saqlanadi), shuning uchun bu ikki holatda bir xil chiqadi."
  - q: "ClientHello'da encrypted_client_hello kengaytmasi ko'rindi. Bundan nima kelib chiqadi?"
    options:
      - "Haqiqiy ECH ishlatilmoqda va ichki SNI albatta bor"
      - "Haqiqiy ECH yoki faqat GREASE ECH bo'lishi mumkin"
      - "Server TLS 1.2 ni tanlagan: kengaytma eski versiya uchun"
      - "Mijoz zararli: oddiy brauzerlar bu kengaytmani yubormaydi"
    answer: 1
    explain: "RFC 9849 ECH konfiguratsiyasi yo'q mijozga ham tasodifiy to'ldirilgan kengaytma yuborishni tavsiya qiladi. Maqsad haqiqiy ECH ulanishlari ajralib turmasligi."
  - q: "TLS'ni ochib tekshiradigan proxy joriy etish taklif qilindi. Qaysi savol birinchi hal qilinishi kerak?"
    options:
      - "Proxy qaysi vendordan va qanday o'tkazuvchanlikda olinishi"
      - "Butun chiquvchi trafikni bir kunda istisnosiz ochishga o'tish"
      - "Vakolat, maqsad, qamrov, istisnolar va ochilgan ma'lumot himoyasi"
      - "Proxy'dan keyin JA4 va SNI loglarini to'xtatish mumkinmi"
    answer: 2
    explain: "Shifrni ochish shaxsiy va sirli ma'lumotni yangi joyga to'playdi. Vakolat, qamrov, istisno va saqlash qoidasisiz u yangi xavfga aylanadi."
  - q: "ssl.log da `server_name` bo'sh, manzil tashqi IP. Bu nimani isbotlaydi?"
    options:
      - "Ulanish zararli: qonuniy dasturlar har doim server nomini yuboradi"
      - "SNI yuborilmagan yoki sensor ClientHello'ni ko'rmagan bo'lishi mumkin"
      - "Sertifikat muddati o'tgan, shuning uchun sensor nomni yozmagan"
      - "Mijoz DNS so'ramagan va manzilni qattiq kodlangan ro'yxatdan olgan"
    answer: 1
    explain: "SNI'siz ulanishni IP'ga to'g'ridan-to'g'ri ulanadigan oddiy dastur ham, noodatiy mijoz ham beradi. Sensor o'rtadan boshlagan bo'lsa ham maydon bo'sh qoladi."
task:
  title: "Inventarda yo'q va yakka hostda ko'ringan JA4"
  prompt: |
    `yangiMijozlar(baseline, bugun)` funksiyasini yozing. Ikkala ro'yxat `{ host, ja4 }` qatorlaridan iborat. `baseline` oldingi kunlardagi ko'rinishlar, `bugun` shu kungi ko'rinishlar.

    Natija: `baseline` da umuman uchramagan va bugun **faqat bitta hostda** ko'ringan barmoq izlari, `"host ja4"` ko'rinishidagi satrlar, alifbo tartibida, takrorsiz. Bir nechta hostda birdan paydo bo'lgan yangi qiymat (dastur yangilanishi kabi) natijaga kirmaydi.

    Starter baseline'da yo'q har qatorni qaytaradi.
  lang: ts
  starter: |
    type Row = { host: string; ja4: string };

    function yangiMijozlar(baseline: Row[], bugun: Row[]): string[] {
      // TODO: bir hostdagi yangi qiymatlarnigina, takrorsiz va tartiblab qaytaring
      const known = new Set(baseline.map((r) => r.ja4));
      return bugun.filter((r) => !known.has(r.ja4)).map((r) => `${r.host} ${r.ja4}`);
    }

    const bir = [{ host: "ws-101", ja4: "t13d-brauzer" }];
    console.log(yangiMijozlar(bir, [...bir, { host: "ws-104", ja4: "t13i-noma'lum" }]));
  solution: |
    type Row = { host: string; ja4: string };

    function yangiMijozlar(baseline: Row[], bugun: Row[]): string[] {
      const known = new Set(baseline.map((r) => r.ja4));
      const hosts = new Map<string, Set<string>>();
      for (const r of bugun) {
        if (known.has(r.ja4)) continue;
        const set = hosts.get(r.ja4) ?? new Set<string>();
        set.add(r.host);
        hosts.set(r.ja4, set);
      }
      return [...hosts].filter(([, h]) => h.size === 1).map(([ja4, h]) => `${[...h][0]} ${ja4}`).sort();
    }

    const bir = [{ host: "ws-101", ja4: "t13d-brauzer" }];
    console.log(yangiMijozlar(bir, [...bir, { host: "ws-104", ja4: "t13i-noma'lum" }]));
  solutionNotes: |
    - `Map` har barmoq izi uchun hostlar to'plamini saqlaydi, shuning uchun bitta hostdagi takror ulanishlar bir marta sanaladi.
    - Ko'p hostda birdan paydo bo'lgan qiymat ko'pincha yangilanish; uni o'chirib tashlamang, o'zgarish jurnali bilan solishtiring.
    - Bitta hostda ko'ringan yangi qiymat hukm emas: brauzer profili, yangi vosita yoki test dasturi ham shunday ko'rinadi.
    - Baseline zararlangan davrda olingan bo'lsa, yomon qiymat "tanish" bo'lib qoladi.
  checklist:
    - "baseline'dagi qiymatlar chiqmaydi"
    - "bir nechta hostdagi yangi qiymat chiqmaydi"
    - "takror qatorlar bitta yozuv beradi"
    - "natija tartiblangan"
---

## Muammo

Tunda SOC'ga savol tushadi: `ws-101` tashqi manzilga har daqiqada kichik TLS ulanishlari ochyapti. Menejer: "Ichida nima bor?" Javob: bilmaymiz, trafik shifrlangan. Lekin bu "hech narsa bilmaymiz" degani ham emas. Shifr tarkibni yashiradi, biroq ulanishning atrofida ko'p narsa qoladi: kim kimga, qachon, qancha bayt, qaysi server nomi so'ralgan, mijoz TLS'ni qanday boshlagan. Ikkinchi xato esa teskarisi: "JA4 noma'lum ekan, demak zararli". Shu darsda qaysi metadata nimani isbotlashi va nimani isbotlamasligi ko'rib chiqiladi.

## Asosiy g'oya

TLS ulanishi **handshake** bilan boshlanadi: mijoz `ClientHello` yuboradi, server `ServerHello` bilan javob beradi, keyin kalitlar kelishiladi va ilova ma'lumoti shifrlangan record'larda ketadi. TLS 1.3 ni RFC 9846 belgilaydi (RFC 8446 o'rniga). Unda ServerHello'dan keyingi handshake xabarlari ham shifrlanadi. Passiv sensor uchun natija:

| Nima | TLS 1.2 | TLS 1.3 |
|---|---|---|
| ClientHello (SNI, ALPN, shifrlar) | ochiq | ochiq (ECH ichki qismi bundan mustasno) |
| Server sertifikati | odatda ochiq | shifrlangan |
| ServerHello (tanlangan versiya va shifr) | ochiq | ochiq |
| Ilova ma'lumoti | shifrlangan | shifrlangan |
| Record hajmi va vaqti | ko'rinadi | ko'rinadi |

Demak "sertifikatni tekshiramiz" degan qoida TLS 1.3 trafigida passiv sensorda ishlamaydi. Sertifikatni faqat TLS'ni yakunlaydigan nuqta (proxy, load balancer, server, EDR) yoki server tomonidagi log ko'rsatadi. Bundan tashqari PSK bilan qayta ulanishda (resumption) server sertifikat yubormaydi, shuning uchun "sertifikat yo'q" o'zi anomaliya emas.

### SNI

`server_name` kengaytmasi mijoz qaysi nomga ulanmoqchi ekanini ochiq aytadi: bitta IP ortida o'nlab sayt bo'lganda server to'g'ri sertifikatni shu nom bo'yicha tanlaydi. Himoyachi uchun bu manzildan ko'ra foydaliroq: `203.0.113.x` o'rniga nom. Cheklovi ikkita. Birinchi, SNI'ni mijoz yozadi, ya'ni bu **da'vo**: u ulanilayotgan server sertifikati yoki haqiqiy egasi bilan mos kelishi shart emas. Ikkinchi, IP'ga to'g'ridan-to'g'ri ulanishda SNI yo'q bo'lishi mumkin.

### ALPN va versiya

ALPN kengaytmasi ilova protokolini taklif qiladi: `h2`, `http/1.1` va boshqalar. `supported_versions` kengaytmasi mijoz qaysi versiyalarni qabul qilishini ko'rsatadi. Eski versiyani taklif qiladigan mijoz inventarizatsiya topilmasi: qaysi qurilma, kim egasi, qachon yangilanadi.

## Chuqurroq: barmoq izlari

### JA3

JA3 (Salesforce'da yaratilgan, endi faol qo'llab-quvvatlanmaydi) ClientHello'dan besh maydonni oladi: versiya, shifrlar, kengaytmalar, egri chiziqlar va nuqta formatlari. Ular vergul bilan, ichidagi qiymatlar chiziqcha bilan qo'shiladi va satrning MD5 hash'i chiqariladi. GREASE qiymatlari tashlanadi (GREASE - mijozlar server implementatsiyalari noma'lum qiymatlarga chidamli qolishi uchun qo'shadigan tasodifiy to'ldirgich, RFC 8701). Tartib o'zgarsa, hash o'zgaradi.

### JA4

JA4 ko'rinishi `t13d1516h2_8daaf6152771_e5627efa2ab1`. Uch bo'lak:

| Bo'lak | Mazmun |
|---|---|
| `a` | transport (`t` TCP, `q` QUIC, `d` DTLS), versiya, SNI borligi (`d`) yoki yo'qligi (`i`), shifr va kengaytma soni, ALPN'ning birinchi va oxirgi belgisi |
| `b` | saralangan shifr ro'yxati SHA-256 ning birinchi 12 belgisi |
| `c` | saralangan kengaytmalar (SNI va ALPN'siz) va kelgan tartibdagi imzo algoritmlari SHA-256 ning birinchi 12 belgisi |

Saralash sababi: Chromium kengaytmalar tartibini tasodifiy qila boshlagan va JA3 barqaror bo'lmay qolgan. JA4 mualliflari o'zlari ham ogohlantiradi: TLS kutubxonalari yangilanganda qiymat o'zgaradi (ularning bahosida yiliga bir marta atrofida). Shuning uchun barmoq izi **o'zgarmas identifikator emas**.

Litsenziya haqida amaliy eslatma: TLS mijoz uchun JA4 BSD 3-Clause, qolgan JA4+ usullari (JA4S, JA4H, JA4X va boshqalar) FoxIO License 1.1 bilan tarqatiladi. Mahsulotga qo'shishdan oldin litsenziyani o'qing.

### Barmoq izi nimani beradi

Barmoq izi **TLS stekini** tasvirlaydi, dasturni emas. Bir xil kutubxonani ishlatadigan o'nlab dastur bir xil JA4 beradi, zararli dastur ham tizim kutubxonasidan foydalansa, brauzerdan yoki qonuniy agentdan ajralmaydi. Foydali joylari:

- inventar: "bu serverda odatda 3 ta JA4 ko'rinadi, to'rtinchisi paydo bo'ldi";
- da'vo bilan ziddiyat: User-Agent brauzer deydi, JA4 esa skript kutubxonasiga xos (ma'lum ro'yxatingiz bo'lsa);
- bir xil mijozni turli manzillar ortida bog'lash (hunting uchun boshlang'ich iz).

### ssl.log

Zeek'ning `ssl.log` ida `server_name`, `version`, `cipher`, `curve`, `resumed`, `established`, `last_alert`, `next_protocol`, `ssl_history` kabi maydonlar bor. Sertifikat bilan bog'liqlar (`cert_chain_fps`, `subject`, `issuer`, `sni_matches_cert`) faqat sertifikat ko'rinsa to'ladi; `validation_status` alohida siyosat skripti bilan qo'shiladi. TLS 1.3 ulanishlarida bu ustunlarning bo'shligi normal. `sni_matches_cert: false` yoki yaroqsiz zanjir TLS 1.2 da diqqatga arziydi, lekin sinov muhiti va noto'g'ri sozlangan qurilmalar ham shunday ko'rinadi.

Laboratoriyada sertifikat tahlili **yo'q**: `soc.net` faqat ClientHello'ni quradi va o'qiydi. Sertifikat haqidagi hamma gap hujjatlardan.

### ECH chegarasi

Encrypted Client Hello (RFC 9849) SNI va boshqa nozik maydonlarni yashiradi. Mijoz haqiqiy (ichki) ClientHello'ni server e'lon qilgan kalit bilan shifrlab, tashqi ClientHello ichiga joylaydi. Kuzatuvchi tashqi qismni ko'radi: unda `public_name`, ya'ni mijozga xizmat qiladigan server (ko'pincha CDN yoki hosting) nomi. Haqiqiy sayt nomi ichkarida. Bir xil ko'rinadigan serverlar to'plami **anonimlik to'plami** deyiladi: kuzatuvchi qaysi provayderga ulanilganini biladi, lekin ichidagi qaysi saytni emas. Konfiguratsiya DNS'ning `HTTPS`/`SVCB` yozuvlari orqali e'lon qilinadi.

Yana bir nozik joy: ECH konfiguratsiyasi bo'lmagan mijozga ham RFC 9849 tasodifiy to'ldirilgan **GREASE ECH** kengaytmasini yuborishni tavsiya qiladi. Demak `encrypted_client_hello` kengaytmasi ko'rinishi haqiqiy ECH ishlatilayotganini isbotlamaydi. RFC shuningdek ECH DNS'dagi nom va server IP'si kabi boshqa kanallarni yashirmasligini aytadi: DNS telemetriyasi (46-dars) va flow ma'lumoti qiymatini saqlaydi.

ECH himoyachiga nima qiladi: SNI bo'yicha filtr va qoidalar tashqi nomnigina ko'radi. Javob variantlari: resolver darajasida siyosat (protective DNS, `HTTPS` yozuvlarini boshqarish), host telemetriyasi (EDR jarayon va URL'ni biladi), korporativ qurilmalarda brauzer siyosati yoki TLS'ni yakunlaydigan proxy. Har biri o'z shartlari va narxiga ega.

### Ko'rinishni qayerdan olish

Bitta savolga javob beradigan manba tanlash shifr bilan ishlashning asosiy ko'nikmasi:

| Savol | Passiv sensor | Boshqa manba |
|---|---|---|
| Qaysi nomga ulanildi | SNI (ECH bo'lmasa) | DNS resolver logi, proxy, EDR |
| Server kim ekanini kim tasdiqladi | sertifikat faqat TLS 1.2 va undan eskida | TLS'ni yakunlaydigan proxy yoki load balancer logi |
| Qaysi URL so'raldi | ko'rinmaydi | proxy (shifrni ochsa), server access logi, EDR |
| Qaysi dastur ulandi | JA4 bo'yicha taxmin | EDR, Sysmon yoki auditd jarayon yozuvi |
| Qancha ma'lumot ketdi | baytlar va record hajmlari | ilova auditi: qaysi fayl yoki obyekt |

O'z serverlaringiz uchun vaziyat ancha yaxshi: TLS sizda yakunlanadi, demak server logi URL, holat kodi va foydalanuvchini beradi (16-dars). Qiyin holat - ichki mijozning tashqi xizmatga ulanishi. U yerda passiv metadata faqat yo'nalishni ko'rsatadi va javob host tomonda qidiriladi.

### Bitta tekshiruv misoli

Muammodagi holatga qaytamiz: `ws-101` har daqiqada tashqi IP'ga kichik TLS ulanishi ochyapti. Tartib quyidagicha. Avval `ssl.log`: SNI bormi, versiya, `established`. Keyin DNS: shu IP qaysi nom so'rovining javobi edi. So'ng tarix: shu host va boshqa hostlar bu nom va JA4 bilan oldin ulanganmi. Undan keyin jarayon: EDR ulanishni ochgan dasturni va uning imzosini aytadi. Faqat shundan keyin qaror: tanish agent bo'lsa inventarga yoziladi; noma'lum jarayon bo'lsa host tekshiruvga o'tadi. Har qadamda "bilmaymiz" degan javob ham natija, va u qaysi telemetriya yetishmayotganini ko'rsatadi.

## Misol: ClientHello'dan barmoq izi

> **Ta'lim maqsadida.** Bu yerda TLS handshake metadata'si sintetik baytlardan olinadi. Real SNI va barmoq izi loglari xodim qaysi xizmatlarga ulanganini ko'rsatadi: ularni faqat tizim egasi bergan vakolat, e'lon qilingan maqsad va zarur hajm doirasida yig'ing (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

```soc run
const N = soc.net;
const asos = { sni: "api.avtopark.test", alpn: ["h2", "http/1.1"], ciphers: [0x1301, 0x1302, 0xc02f, 0xc030], groups: [29, 23], pointFormats: [0], sigAlgs: [0x0403, 0x0804], versions: [0x0304, 0x0303] };
const o = (x: object) => N.tls.parse(N.tls.clientHello({ ...asos, ...x }))!;
const holat: [string, object][] = [
  ["asosiy", {}],
  ["tartib teskari", { ciphers: [...asos.ciphers].reverse(), extensions: [16, 43, 13, 11, 10, 0] }],
  ["GREASE qo'shilgan", { ciphers: [0x2a2a, ...asos.ciphers] }],
  ["SNI va ALPN yo'q", { sni: undefined, alpn: undefined }],
];
for (const [nom, x] of holat) {
  const h = o(x);
  console.log(nom.padEnd(18), N.tls.ja3(h).hash.slice(0, 12), N.tls.ja4(h).ja4);
}
console.log("SNI:", o({}).sni);
```

```text
asosiy             fee9cb7a4c5d t13d0406h2_358020e8f41d_fb71836bce29
tartib teskari     7ed4f80bb32d t13d0406h2_358020e8f41d_fb71836bce29
GREASE qo'shilgan  fee9cb7a4c5d t13d0406h2_358020e8f41d_fb71836bce29
SNI va ALPN yo'q   962a5a6ce6dc t13i040400_358020e8f41d_fb71836bce29
SNI: api.avtopark.test
```

Birinchi ikki qatorda bitta mijoz tartibni o'zgartirgan: JA3 boshqa, JA4 bir xil. GREASE ikkalasida ham hisobga olinmaydi. To'rtinchi qatorda SNI va ALPN olib tashlandi: JA4 ning `a` bo'lagi `d` dan `i` ga o'tdi, `b` va `c` esa o'zgarmadi, chunki bu ikki kengaytma `c` ga kirmaydi. Shunday qilib bitta dasturning nom bilan va IP bilan ulanishini `b` va `c` orqali bog'lash mumkin.

Oxirgi satr asosiy holatda ko'rinadigan nomni beradi. Endi ECH bilan taqqoslaymiz:

```soc run
const N = soc.net;
const ech = N.tls.parse(N.tls.clientHello({ ciphers: [0x1301, 0x1302], sni: "public.example.com", alpn: ["h2"], versions: [0x0304], ech: true }))!;
console.log("ko'rinadigan SNI:", ech.sni);
console.log("ECH kengaytmasi:", ech.ech, "- raqami", "0x" + ech.extensions.find((x) => x === 0xfe0d)!.toString(16));
console.log("JA4:", N.tls.ja4(ech).ja4);
const z = N.zeek(N.sample()).ssl[0];
console.log("ssl.log:", z.server_name, z.client_version, z.ech);
```

```text
ko'rinadigan SNI: public.example.com
ECH kengaytmasi: true - raqami 0xfe0d
JA4: t13d0204h2_62ed6f6ca7ad_19db675bb9c5
ssl.log: api.avtopark.test TLS 13 false
```

Sensor `public.example.com` ni ko'radi. Ichidagi haqiqiy nom modelda ham, haqiqiy trafikda ham tashqaridan o'qilmaydi. `ech: true` bayrog'i esa faqat kengaytma borligini bildiradi: haqiqiy ECH yoki GREASE ekanini modeldan ham, real kuzatuvchidan ham bilib bo'lmaydi. Laboratoriyaning `client_version` va `ech` maydonlari o'z nomlashi; haqiqiy Zeek maydonlari yuqorida sanalgan.

### Bir xil iz, boshqa dastur

Barmoq izi dasturni emas, TLS stekini tasvirlashini tekshiramiz. Uch mijoz bitta kutubxona sozlamasini ishlatadi, uchinchisida kutubxona yangilanib, bitta shifr qo'shilgan:

```soc run
const N = soc.net;
const kutubxona = { ciphers: [0x1301, 0x1302, 0xc02f], groups: [29, 23], pointFormats: [0], sigAlgs: [0x0403, 0x0804], versions: [0x0304, 0x0303], alpn: ["http/1.1"] };
const iz = (x: object) => N.tls.ja4(N.tls.parse(N.tls.clientHello({ ...kutubxona, ...x }))!).ja4;
const mijozlar: [string, string][] = [
  ["inventardagi agent", iz({ sni: "yangilanish.example.net" })],
  ["noma'lum jarayon", iz({ sni: "avtopark-hujjat.test" })],
  ["agent, yangi versiya", iz({ sni: "yangilanish.example.net", ciphers: [...kutubxona.ciphers, 0x1303] })],
];
const tanish = mijozlar[0][1];
for (const [nom, ja4] of mijozlar) console.log(nom.padEnd(20), ja4, ja4 === tanish ? "tanish" : "yangi");
```

```text
inventardagi agent   t13d0306h1_40b44b994229_fb71836bce29 tanish
noma'lum jarayon     t13d0306h1_40b44b994229_fb71836bce29 tanish
agent, yangi versiya t13d0406h1_77f0cd3447db_fb71836bce29 yangi
```

Inventar bo'yicha qoida ikki marta yanglishdi: noma'lum jarayon tanish agent bilan bir xil iz berdi, qonuniy agentning yangi versiyasi esa "yangi" bo'lib chiqdi. Shuning uchun "tanish JA4" xavfsizlik belgisi emas, "yangi JA4" esa hujum belgisi emas. Birinchi xatoni SNI, DNS va jarayon yozuvi, ikkinchisini dastur yangilanishlari jurnali tuzatadi.

### Mashq: yangi mijozlarni ajratish

Bir necha kunlik `ssl.log` dan yig'ilgan `(host, ja4)` juftliklari bor. Faqat bitta hostda paydo bo'lgan yangi qiymatlarni ajrating.

```soc run
type Row = { host: string; ja4: string };

function yangiMijozlar(baseline: Row[], bugun: Row[]): string[] {
  // TODO: bir hostdagi yangi qiymatlarnigina, takrorsiz va tartiblab qaytaring
  const known = new Set(baseline.map((r) => r.ja4));
  return bugun.filter((r) => !known.has(r.ja4)).map((r) => `${r.host} ${r.ja4}`);
}

const bir = [{ host: "ws-101", ja4: "t13d-brauzer" }];
console.log(yangiMijozlar(bir, [...bir, { host: "ws-104", ja4: "t13i-noma'lum" }]));
```

```soc test
const r = (host: string, ja4: string) => ({ host, ja4 });
const base = [r("ws-101", "A"), r("ws-102", "A"), r("ws-103", "B")];
check("tanish qiymat chiqmaydi", () => yangiMijozlar(base, [r("ws-110", "A"), r("ws-101", "B")]).length === 0);
check("bitta hostdagi yangi qiymat chiqadi", () => yangiMijozlar(base, [r("ws-104", "Z")]).join() === "ws-104 Z");
check("takror ulanish bir marta", () => yangiMijozlar(base, [r("ws-104", "Z"), r("ws-104", "Z"), r("ws-104", "Z")]).length === 1);
check("ko'p hostdagi yangilanish chiqmaydi", () => yangiMijozlar(base, [r("ws-101", "N"), r("ws-102", "N"), r("ws-103", "N")]).length === 0);
check("natija tartiblangan", () => yangiMijozlar(base, [r("ws-115", "Y"), r("ws-104", "X")]).join("|") === "ws-104 X|ws-115 Y");
```

Natija bo'lgach tahlilchining keyingi savollari: shu host qaysi jarayondan ulangan (EDR yoki auditd), qaysi nom yoki IP'ga, DNS so'rovi bo'lganmi, hajm va takrorlanish qanday. Barmoq izi bu savollarni beradi, o'zi javob bermaydi.

## Qachon qo'llamaslik kerak

**JA3 yoki JA4 ni yakka bloklash qoidasi qilmang.** Bir xil kutubxona minglab qonuniy dasturda ishlaydi, yangilanish esa qiymatni o'zgartiradi. Bloklash ham noto'g'ri odamni uzadi, ham keyingi versiyada ishlamay qoladi.

**SNI'ni haqiqat deb olmang.** Uni mijoz yozadi. Muhim qarorda manzil, DNS javobi, sertifikat (ko'rinsa) va host telemetriyasi bilan birga qarang.

**TLS'ni hamma joyda ochishni "yechim" deb bilmang.** Yakunlaydigan proxy tarkibni beradi, lekin parol, pochta va tibbiy yoki bank sahifalari ham shu nuqtadan o'tadi. Vakolat, qamrov, istisnolar ro'yxati, saqlash muddati va kirish nazorati bo'lmasa, bu yangi katta xavf. Ba'zi ilovalar sertifikat pinning tufayli proxy bilan ishlamaydi.

**"Sertifikat ko'rinmayapti, demak shubhali" demang.** TLS 1.3 va resumption'da bu odatiy.

**ECH yoki GREASE'ni hujum belgisi sifatida olmang.** Zamonaviy brauzerlar va kutubxonalar uni yuborishi mumkin.

## Amalda nima qilish kerak

- `ssl.log` ni yig'ing va `server_name`, `version`, `established` bo'yicha kunlik ko'rinishni kuzating.
- Har server segmenti uchun tanish mijoz barmoq izlari inventarini saqlang va yangilanishlar bilan birga qayta quring.
- Eski TLS versiyalarini taklif qiladigan qurilmalarni egasiga topshiring.
- SNI'siz va DNS so'rovisiz tashqi TLS ulanishlarni hunting savoli sifatida ko'ring, alert sifatida emas.
- ECH bo'yicha siyosatni oldindan yozing: DNS nazorati, endpoint ko'rinishi, proxy qamrovi va u ochmaydigan toifalar.
- Hisobotda "trafik mazmuni ko'rilmadi" deb ochiq yozing.

## Xulosa

- Shifr tarkibni yashiradi, lekin manzil, hajm, vaqt, SNI va ClientHello tuzilishi qoladi.
- TLS 1.3 da passiv sensor sertifikatni ko'rmaydi; resumption'da sertifikat umuman yuborilmaydi.
- JA3 tartibga sezgir, JA4 saralaydi; ikkalasi ham TLS stekini tasvirlaydi va yakka dalil emas.
- ECH haqiqiy nomni yashiradi, tashqi ClientHello'da provayder nomi qoladi; kengaytma GREASE ham bo'lishi mumkin.
- Ko'rinish yetmasa, javob DNS, host telemetriyasi va vakolatli proxy'da, sensorni "kuchliroq" qilishda emas.
