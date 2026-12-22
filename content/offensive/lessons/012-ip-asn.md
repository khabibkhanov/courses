---
n: 12
slug: ip-asn
title: "IP manzillar, ASN va hosting xaritasi"
summary: "IP blok, ASN va ro'yxatga olish ma'lumotlari qayerdan olinadi (RIR, RDAP, WHOIS) va nimani isbotlamaydi: hosting, CDN va SaaS ortidagi egalik. Xususiy ASN va hujjatlar uchun ajratilgan bloklar. Laboratoriyada Avtopark manzillari bloklarga bog'lanadi, PTR tekshiriladi va har manzil uchun sinash mumkinmi degan qaror chiqariladi."
duration: 45
sources:
  - id: rfc-9083
    note: "RDAP javobining JSON obyektlari (domain, ip network, entity); so'rov formati alohida RFC 9082 da"
  - id: rfc-3912
    note: "WHOIS: TCP 43-port, matnli so'rov; xavfsizlik mexanizmlari yo'qligi"
  - id: rfc-6996
    note: "Xususiy ASN diapazonlari: 64512-65534 va 4200000000-4294967294"
  - id: rfc-5737
    note: "Hujjatlar uchun 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 bloklari"
  - id: attack-t1590
    note: "T1590.005 IP Addresses va T1590.004 Network Topology kichik texnikalari"
quiz:
  - q: "RDAP'da `203.0.113.64/27` bloki StatusHost provayderiga tegishli, `status.avtopark.test` shu blokdagi IP'ga ketadi. Skan qila olasizmi?"
    options:
      - "Ha, chunki `status` nomi mijoz domenida va u mijoz xizmatiga ulangan"
      - "Yo'q: provayderning ruxsati yoki e'lon qilingan qoidasi kerak"
      - "Ha, agar faqat ochiq turgan 443-port past tezlikda tekshirib ko'rilsa"
      - "Ha, chunki bu IP real internetda emas, hujjatlar uchun ajratilgan blokda"
    answer: 1
    explain: "Egalik nom bo'yicha emas, infratuzilma bo'yicha. Port soni ruxsat talabini o'zgartirmaydi."
  - q: "PTR so'rovi `198.51.100.20` uchun `mail.avtopark.test` qaytardi. Bu nimani isbotlaydi?"
    options:
      - "IP huquqiy jihatdan mijozga tegishli va uni skanerlash mumkinligini"
      - "Server mijozning Postfix asosidagi asosiy pochta serveri ekanini"
      - "Faqat IP zonasini boshqaruvchi shu nomni PTR sifatida yozib qo'yganini"
      - "Bu IP'da `mail.avtopark.test` dan boshqa hech qanday domen yo'qligini"
    answer: 2
    explain: "PTR ni IP zonasini boshqaruvchi yozadi, u eskirgan yoki umumiy bo'lishi mumkin. Dasturiy ta'minot va boshqa domenlar haqida PTR hech narsa demaydi."
  - q: "Hisobotda `AS64512` uchrasa, real internet haqida nima deyish mumkin?"
    options:
      - "Xususiy foydalanish ASN'i: u tashkilotni aniqlamaydi"
      - "Bu RIPE NCC'ning o'z tarmog'i uchun ajratib qo'ygan ASN'i"
      - "Bu yirik CDN provayderlari uchun umumiy ajratilgan ASN"
      - "IPv6 manzil bloklari uchun ishlatiladigan maxsus belgi"
    answer: 0
    explain: "RFC 6996 64512-65534 va 4200000000-4294967294 diapazonlarini xususiy foydalanishga ajratgan. Laboratoriyada aynan shu sabab ishlatilgan."
  - q: "Mijoz saytining IP'si CDN provayderiga tegishli. Qaysi xulosa to'g'ri?"
    options:
      - "CDN IP'sini skan qilsangiz, so'rov o'tib, mijoz serveri tekshiriladi"
      - "Sayt CDN orqasida bo'lgani uchun origin serverni sinash shart emas"
      - "CDN IP'si origin IP'sining o'zi, chunki sayt nomi shunga ketadi"
      - "IP umumiy: uni skanlash provayderni sinash bo'ladi, origin alohida"
    answer: 3
    explain: "CDN chekka serveri umumiy. Mijoz aktivi - origin va CDN'dagi uning konfiguratsiyasi."
  - q: "Ro'yxatga olish ma'lumoti uchun 2025-yil 28-yanvardan gTLD'larda aniq manba qaysi?"
    options:
      - "WHOIS TCP 43"
      - "RDAP"
      - "DNS TXT yozuvi"
      - "PTR yozuvi"
    answer: 1
    explain: "ICANN e'loniga ko'ra shu sanadan gTLD ro'yxat ma'lumotlari uchun RDAP aniq manba, WHOIS xizmatlari tugatilgan (ccTLD'larda qoidalar boshqacha bo'lishi mumkin)."
task:
  title: "Manzil bo'yicha qaror: sinash mumkinmi"
  prompt: |
    `decide(ip, blocks)` funksiyasini yozing. `blocks` - `{ cidr, owner }` ro'yxati, `owner` `"client"` yoki `"third-party"`. IP biror blokka tushsa, eng uzun prefiksli (eng aniq) blok tanlanadi: `client` uchun `"mumkin"`, `third-party` uchun `"ruxsat-kerak"`. Hech biriga tushmasa `"noma'lum"`.
  lang: ts
  starter: |
    type Block = { cidr: string; owner: "client" | "third-party" };

    function decide(ip: string, blocks: Block[]): string {
      // TODO: CIDR bo'yicha tekshiring, eng uzun prefiksni tanlang
      const prefix = (s: string) => s.split(".").slice(0, 3).join(".");
      const hit = blocks.find((b) => prefix(b.cidr) === prefix(ip));
      return hit ? "mumkin" : "noma'lum";
    }

    const blocks: Block[] = pt.lab().osint.asn().map((r) => ({ cidr: r.prefix, owner: r.owner === "avtopark" ? "client" : "third-party" }));
    console.log(decide("198.51.100.40", blocks), decide("203.0.113.80", blocks), decide("192.0.2.1", blocks));
  solution: |
    type Block = { cidr: string; owner: "client" | "third-party" };

    const toInt = (ip: string) => ip.split(".").reduce((n, o) => n * 256 + Number(o), 0);

    function inBlock(ip: string, cidr: string): boolean {
      const [base, len] = cidr.split("/");
      const size = 2 ** (32 - Number(len));
      return Math.floor(toInt(ip) / size) === Math.floor(toInt(base) / size);
    }

    function decide(ip: string, blocks: Block[]): string {
      const hit = blocks
        .filter((b) => inBlock(ip, b.cidr))
        .sort((a, b) => Number(b.cidr.split("/")[1]) - Number(a.cidr.split("/")[1]))[0];
      if (!hit) return "noma'lum";
      return hit.owner === "client" ? "mumkin" : "ruxsat-kerak";
    }

    const blocks: Block[] = pt.lab().osint.asn().map((r) => ({ cidr: r.prefix, owner: r.owner === "avtopark" ? "client" : "third-party" }));
    console.log(decide("198.51.100.40", blocks), decide("203.0.113.80", blocks), decide("192.0.2.1", blocks));
  solutionNotes: |
    - Blokka tegishlilik: ikkala manzilni blok hajmiga bo'lib, butun qismlarni solishtirish prefiksni solishtirishga teng.
    - Katta blok ichida kichik blok boshqa egaga berilishi mumkin, shuning uchun eng uzun prefiks yutadi.
    - `noma'lum` ruxsat degani emas: avval egasini aniqlang.
  checklist:
    - "Blok chegaralari to'g'ri (64-manzil /26 dan tashqarida)"
    - "Eng aniq blok ustun"
    - "Uchinchi tomon bloki ruxsat-kerak beradi"
    - "Ro'yxatda yo'q manzil noma'lum"
---

## Muammo

Mijoz scope uchun "bizning IP'larimiz" deb uchta manzil yozib beradi. Siz DNS'dan yana ikkitasini topasiz: biri `status` sahifasi, biri `cdn`. Ularni ham qo'shib skan qilsangiz, boshqa kompaniyaning serverlarini tekshirgan bo'lasiz. Qo'shmasangiz va ular aslida mijozniki bo'lsa, ochiq qolgan server hisobotga tushmaydi.

Har ikki xatodan qochish uchun har manzil haqida uch savolga javob kerak: u qaysi blokda, blok kimga ajratilgan, va shu serverni kim boshqaradi. Birinchi ikkitasiga ochiq ro'yxatlar javob beradi, uchinchisiga esa faqat mijoz va provayder.

Manzil, prefiks va subnetlarni Networking kursining 17-18 darslarida, BGP va ASN'ni 32-33 darslarida o'rgangansiz.

## Asosiy g'oya

### Kim kimga manzil beradi

IP manzil va ASN bloklari IANA'dan beshta Regional Internet Registry'ga (RIR) beriladi: AFRINIC, APNIC, ARIN, LACNIC va RIPE NCC. IANA jadvaliga ko'ra Markaziy Osiyo RIPE NCC hududiga kiradi. RIR o'z a'zolariga (provayderlar, yirik tashkilotlar) blok ajratadi, ular esa mijozlariga. Shuning uchun RDAP'da ko'rgan tashkilot nomi ko'pincha server egasi emas, blokni olgan provayder.

**ASN** (Autonomous System Number) marshrutlashda bitta siyosatga ega tarmoqni bildiradi. BGP'da prefiks qaysi AS tomonidan e'lon qilinayotgani trafik qayerga borishini ko'rsatadi. Ro'yxatdagi egalik va BGP'dagi e'lon bir-biridan farq qilishi mumkin: tashkilot o'z blokini provayder AS'i orqali e'lon qildirishi odatiy.

### RDAP va WHOIS

**WHOIS** (RFC 3912) - TCP 43-portda ochiq matnli so'rov va javob. Format standartlashtirilmagan, protokolda kirishni boshqarish, yaxlitlik va maxfiylik mexanizmlari yo'q.

**RDAP** uning o'rnini bosadi: so'rov HTTP orqali (RFC 9082), javob tuzilgan JSON (RFC 9083). Qaysi server javob berishini topish uchun IANA bootstrap ro'yxati ishlatiladi (RFC 9224). ICANN e'loniga ko'ra 2025-yil 28-yanvardan gTLD ro'yxat ma'lumotlari uchun RDAP aniq manba hisoblanadi. Mamlakat domenlarida (ccTLD) qoidalar registratorga bog'liq.

RDAP javobidagi asosiy maydonlar: `objectClassName` (`domain`, `ip network`), `handle`, `startAddress` va `endAddress`, `events` (ro'yxatga olish, tugash sanasi), `entities` (rollar: `registrant`, `abuse`, `technical`). Shaxsiy ma'lumot ko'pincha yashiriladi.

### Razvedkada nima uchun

MITRE ATT&CK bu ma'lumotni `T1590` (IP Addresses `T1590.005`, Network Topology `T1590.004`) va `T1596` (WHOIS `T1596.002`) ostida ko'radi. Himoya tomonida esa xuddi shu ma'lumot inventarga kiradi: qaysi bloklar bizniki, qaysi ASN e'lon qilinyapti, domen qachon tugaydi.

Ro'yxat so'rovlari passiv: ular registry xizmatiga boradi, mijoz serveriga emas.

## Chuqurroq: egalik xaritasi

### Hosting turlari

| Holat | RDAP ko'rsatadi | Serverni kim boshqaradi | Sinash uchun |
|---|---|---|---|
| Tashkilotning o'z bloki | tashkilot | tashkilot | egasining ruxsati |
| Ijaraga olingan server (IaaS) | cloud provayder | mijoz (OS va ilova) | mijoz ruxsati va provayder qoidalari (65-dars) |
| SaaS (status, chipta tizimi) | provayder | provayder | provayder ruxsati |
| CDN yoki WAF ortida | CDN provayderi | chekka - CDN, origin - mijoz | origin alohida scope'ga |
| Umumiy hosting | hosting | hosting, bir IP'da ko'p sayt | faqat mijoz virtual host'i, hosting ruxsati bilan |

Bitta IP'da o'nlab begona sayt turishi mumkin, bitta nom esa mintaqaga qarab turli IP qaytarishi mumkin. Anycast'da bir xil IP bir necha joydan e'lon qilinadi. Shuning uchun "IP = server = egasi" tengligiga tayanmang.

### Maxsus bloklar

Hujjatlar uchun `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24` (RFC 5737) ajratilgan va ular ochiq internetda uchramasligi kerak. Ichki tarmoqlar RFC 1918 bloklaridan (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`) foydalanadi. Xususiy ASN diapazonlari: `64512-65534` va `4200000000-4294967294` (RFC 6996). Laboratoriyadagi barcha manzil va ASN'lar shu ajratilgan qiymatlardan, shuning uchun real tarmoqqa mos kelmaydi.

### Blok chegarasi

Mijozga `198.51.100.0/26` ajratilgan bo'lsa, bu `.0` dan `.63` gacha. `.80` boshqa blok, hatto raqami yaqin ko'rinsa ham. Scope'ni `/24` deb yozib yuborish 192 ta begona manzilni qo'shib yuboradi. Scope'dagi har prefiksni RDAP va mijoz tasdig'i bilan solishtiring.

Avtopark'ning o'zida ham shunday farq bor: laboratoriyaning ASN ro'yxati `/26` ko'rsatadi, kursning oldingi engagement misollarida esa `/24` yozilgan. Real ishda bunday nomuvofiqlik aktiv bosqichdan oldin mijoz bilan aniqlashtiriladi va scope tuzatiladi: qolgan 192 ta manzil kimniki ekani noma'lum.

### IPv6 ham xaritaga kiradi

Xarita faqat IPv4 bo'lsa, yarim yuza ko'rinmay qoladi. `AAAA` yozuvlari (10-dars) alohida prefiksga ishora qiladi, uning egasi IPv4 blok egasidan boshqa bo'lishi mumkin, firewall qoidalari esa ko'pincha IPv4 uchun yozilib, IPv6 uchun unutiladi. Laboratoriyada `www`, `api`, `mail` va `dev-panel` uchun `2001:db8::/32` dagi manzillar bor (RFC 3849 hujjatlar uchun ajratgan). IPv6 subnetini manzilma-manzil ko'rib chiqish amalda imkonsiz, shuning uchun manba DNS, CT va egasining inventari bo'ladi (27-dars).

### Xaritada nima yoziladi

Har qator uchun: manzil yoki prefiks, unga ishora qiluvchi nomlar, ASN, RDAP'dagi tashkilot, hosting turi, server egasi (mijoz tasdig'i bilan), scope holati, manba va tekshirilgan sana. Sana muhim: DNS va cloud manzillari o'zgaradi, uch oy oldingi xarita bugungi ruxsatga asos bo'lmaydi. "Egasi noma'lum" qatorlarni o'chirib yubormang, ularni mijozga savol ro'yxati sifatida bering: aynan shu qatorlardan unutilgan serverlar chiqadi.

### Mijoz bilan tasdiqlash

Aktiv bosqichdan oldin xaritani mijozga qaytaring va har qatorga aniq javob so'rang: "bizniki va sinash mumkin", "bizniki, lekin sinamang", "provayderniki", "bilmaymiz". Oxirgi javob eng muhimi: egasi noma'lum manzil sinalmaydi, lekin u inventar kamchiligi sifatida hisobotga kiradi.

Cloud va SaaS uchun alohida savol: provayderning sinov qoidalari qanday? Ba'zi provayderlar mijozning o'z resurslarini oldindan ruxsatsiz sinashga ma'lum xizmatlarda yo'l qo'yadi, boshqalarida ariza talab qiladi va ayrim sinov turlarini taqiqlaydi. Qoidalar o'zgarib turadi, shuning uchun har engagement oldidan provayderning joriy hujjatidan o'qiladi (65-dars). Javob va sana scope hujjatiga ilova qilinadi.

## Misol: Avtopark manzillari

> **Ta'lim maqsadida.** PTR so'rovlari faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda ularni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

```pt run
const lab = pt.lab();
pt.table(lab.osint.asn(), ["asn", "asName", "prefix", "owner"]);
const net = lab.osint.rdap("203.0.113.80");
console.log(net.name, net.startAddress, "-", net.endAddress);
console.log(lab.osint.whois("avtopark.test"));
console.log("telemetriya:", lab.eng.telemetry.length);
```

```text
 asn   | asName        | prefix          | owner
-------+---------------+-----------------+-------------
 64512 | AVTOPARK-AS   | 198.51.100.0/26 | avtopark
 64513 | STATUSHOST-AS | 203.0.113.64/27 | third-party
 64514 | CDNWAVE-AS    | 203.0.113.96/27 | third-party
STATUSHOST-EDGE 203.0.113.64 - 203.0.113.95
Domain Name: avtopark.test
registration: 2019-04-11T00:00:00Z
expiration: 2026-04-11T00:00:00Z
last changed: 2025-04-02T00:00:00Z
Status: client transfer prohibited
Name Server: ns1.avtopark.test
DNSSEC: unsigned
Registrant: REDACTED FOR PRIVACY
telemetriya: 0
```

Uch blok, ikkitasi uchinchi tomonniki. `203.0.113.80` StatusHost blokida. Domen ro'yxatida registrant yashirilgan, tugash sanasi 2026-04-11: engagement boshidan 40 kun keyin. Bu ham inventar uchun foydali fakt (avtomatik uzaytirish yoqilganmi?). Telemetriya bo'sh.

```pt run
const lab = pt.lab();
for (const ip of ["198.51.100.20", "198.51.100.40", "198.51.100.41"]) {
  const r = lab.dns.reverse(ip);
  console.log(ip, r.rcode, r.answers.map((a) => a.data).join());
}
console.log(lab.eng.tryAuthorize("dns", "203.0.113.80").reason);
for (const e of lab.eng.events({ source: "dns" })) console.log(e.src, e.data.qname, e.data.rcode);
```

```text
198.51.100.20 NOERROR mail.avtopark.test
198.51.100.40 NOERROR dev-panel.avtopark.test
198.51.100.41 NXDOMAIN 
RAD ETILDI (dns 203.0.113.80): 203.0.113.80 -> 203.0.113.80 uchinchi tomonga tegishli (status sahifasi (SaaS provayder, CNAME orqali)); mijozning nomi bo'lsa ham, uni sinash uchun egasining ruxsati kerak
203.0.113.66 20.100.51.198.in-addr.arpa NOERROR
203.0.113.66 40.100.51.198.in-addr.arpa NOERROR
203.0.113.66 41.100.51.198.in-addr.arpa NXDOMAIN
```

PTR faqat mavjud yozuvlar uchun nom beradi, `.41` uchun `NXDOMAIN` - bu manzilda server yo'qligini bildirmaydi, faqat teskari yozuv yo'q. Uchinchi tomon manzili engagement'da rad etildi va unga so'rov ketmadi. Uchta PTR so'rovi mijoz DNS logida ko'rindi. Model soddalashtirilgan: real hayotda reverse zonani blok egasi boshqaradi va u mijoz name server'i bo'lmasligi ham mumkin.

### Mashq: egalik bo'yicha qaror

Starter manzilning faqat birinchi uch oktetini solishtiradi, shuning uchun `/26` va `/27` chegaralarini ko'rmaydi.

```pt run
type Block = { cidr: string; owner: "client" | "third-party" };

function decide(ip: string, blocks: Block[]): string {
  // TODO: CIDR bo'yicha tekshiring, eng uzun prefiksni tanlang
  const prefix = (s: string) => s.split(".").slice(0, 3).join(".");
  const hit = blocks.find((b) => prefix(b.cidr) === prefix(ip));
  return hit ? "mumkin" : "noma'lum";
}

const blocks: Block[] = pt.lab().osint.asn().map((r) => ({ cidr: r.prefix, owner: r.owner === "avtopark" ? "client" : "third-party" }));
console.log(decide("198.51.100.40", blocks), decide("203.0.113.80", blocks), decide("192.0.2.1", blocks));
```

```pt test
const b = (cidr: string, owner: "client" | "third-party") => ({ cidr, owner });
check("blok ichidagi mijoz manzili", () => decide("198.51.100.63", [b("198.51.100.0/26", "client")]) === "mumkin");
check("blokdan bitta keyingi manzil noma'lum", () => decide("198.51.100.64", [b("198.51.100.0/26", "client")]) === "noma'lum");
check("uchinchi tomon bloki", () => decide("203.0.113.80", [b("203.0.113.64/27", "third-party")]) === "ruxsat-kerak");
check("eng aniq blok ustun", () => decide("10.20.1.5", [b("10.20.0.0/16", "client"), b("10.20.1.0/24", "third-party")]) === "ruxsat-kerak");
check("tartib natijaga ta'sir qilmaydi", () => decide("10.20.1.5", [b("10.20.1.0/24", "third-party"), b("10.20.0.0/16", "client")]) === "ruxsat-kerak");
check("yuqori oktetli manzil", () => decide("255.255.255.200", [b("255.255.255.192/26", "client")]) === "mumkin");
```

## Qachon qo'llamaslik kerak

**RDAP natijasini scope hujjati deb ishlatmang.** Scope mijoz yozib bergan va tasdiqlagan ro'yxat. RDAP uni tekshirishga yordam beradi, o'rnini bosmaydi.

**"Butun blok" yoki "butun AS" ni skan qilmang.** Provayder bloki yoki ASN ichida minglab begona mijoz bo'ladi. Faqat scope'dagi aniq prefikslar.

**Geolokatsiyaga ishonmang.** IP geolokatsiya bazalari taxminiy; serverning jismoniy joyi yoki ma'lumot saqlash talabi (13-dars) haqida xulosa uchun yetarli emas.

**Eskirgan yozuvga tayanmang.** Cloud manzillari tez qayta taqsimlanadi: kecha mijozniki bo'lgan IP bugun boshqa kompaniyada bo'lishi mumkin. Aktiv bosqich oldidan manzilni qayta tekshiring.

## Himoyachi nuqtai nazaridan

**Inventar.** O'z bloklaringiz, ASN, domenlar va tugash sanalarini bitta ro'yxatda saqlang; RDAP'dagi `abuse` va texnik kontaktlar ishlaydigan pochtaga ko'rsatsin, chunki zaiflik haqidagi xabar ko'pincha shu yerga keladi.

**Tozalash.** Cloud'da ishlatilmay qolgan IP'ni bo'shatishdan oldin unga ishora qiluvchi DNS yozuvlarini o'chiring, aks holda nomingiz begona serverga ko'rsatadi.

**Origin himoyasi.** CDN yoki WAF ishlatsangiz, origin faqat provayder manzillaridan (yoki autentifikatsiyalangan ulanishdan) qabul qilsin, aks holda himoyani IP orqali chetlab o'tish mumkin bo'lib qoladi.

**Marshrut himoyasi.** O'z prefiksingizni e'lon qiladigan tashkilot qaysi AS uni e'lon qilishi mumkinligini RPKI yozuvi bilan bildirishi, qo'shni tarmoqlar esa BGP prefix origin validation (RFC 6811) bilan tekshirishi mumkin. Bu noto'g'ri yoki begona AS e'lonlarining ta'sirini kamaytiradi. Pentest doirasida marshrutlashga hech qachon tegilmaydi: hisobotda faqat yozuv bor-yo'qligi kuzatuv sifatida qayd etiladi.

**Aniqlash.** Ro'yxat so'rovlari sizga ko'rinmaydi. PTR bo'yicha ketma-ket so'rovlar (reverse sweep) esa reverse zonani boshqaradigan DNS logida ko'rinadi.

## Xulosa

- Blok egaligi RIR va provayder ro'yxatidan, server boshqaruvi esa shartnomadan aniqlanadi; bu ikkisi ko'pincha har xil.
- RDAP tuzilgan JSON beradi; gTLD'larda u WHOIS o'rnini bosgan.
- CDN, SaaS va umumiy hosting manzili mijoz aktivi emas.
- Scope prefiks chegarasi bilan yoziladi: `/26` va `/24` orasidagi farq begona serverlardir.
- PTR va geolokatsiya ishora, dalil emas.
