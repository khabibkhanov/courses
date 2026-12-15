---
n: 66
slug: resolve
title: "Resolve jarayoni: stub, recursive, iterative"
summary: "Nom manzilga qanday aylanadi: ilova ichidagi stub resolver, rekursiv resolver va authoritative serverlar o'rtasidagi ish taqsimoti, RD va RA bayroqlari, iterativ yurish root -> TLD -> authoritative va referral'ni qayta ishlash, glue yo'q holat va NS timeout'i. Lokal ierarxiyada dig va tcpdump rekursiv resolverning to'rt bosqichli yo'lini ko'rsatadi; simulyatorda udpBind/udpSend va net.dns bilan root, TLD, authoritative va rekursiv resolver modellanib, delegation keshi kechikishni qanday kamaytirishi o'lchanadi. Mashqda iterativ resolver algoritmi yoziladi."
duration: 50
sources:
  - id: rfc1034
    note: "5.3.1 (stub resolver), 5.3.3 (resolver algoritmi: SLIST, javobni ID bo'yicha tekshirish, delegation yaqinroq bo'lishi shart, serverlarni tartiblash va timeout), 4.3.2 (referral)"
  - id: rfc9499
    note: "6-bo'lim: stub resolver, recursive resolver, iterative mode, forwarder, resolver va full-service resolver ta'riflari; referral va glue ta'riflari"
  - id: dig-man
    note: "+[no]recurse (RD bayrog'i) va +trace (root'dan iterativ yurish; @server faqat root NS so'roviga ta'sir qiladi)"
  - id: rfc9156
    note: "Abstract va kirish: QNAME minimisation, resolver yuqoridagi serverga to'liq nomni yuborishni to'xtatadi (fon sifatida)"
quiz:
  - q: "tcpdump'da ilovaning so'rovi rekursiv resolverga `+` (RD) bilan boradi, resolver root, TLD va authoritative serverlarga yuborgan so'rovlarda esa `+` yo'q. Nega?"
    options:
      - "Root va TLD serverlar RD bayrog'ini qabul qilmaydi, shuning uchun resolver uni o'chirib yuboradi"
      - "Bu xato: rekursiv resolver har doim RD qo'yishi kerak"
      - "RD ilova resolverdan 'ishni o'zing oxirigacha bajar' deb so'raydi; resolver o'zi esa iterativ ishlaydi: har server faqat o'zi biladigan javob yoki referral qaytaradi, shuning uchun rekursiya so'ralmaydi"
      - "RD faqat UDP'da, resolver upstream'da TCP ishlatadi"
    answer: 2
    explain: "RD (recursion desired) stub'dan rekursiv resolverga ketadigan so'rov: 'to'liq javobni topib ber'. Authoritative serverlar rekursiya qilmaydi, ular o'z zonasi bo'yicha javob yoki referral beradi; shu sabab resolver ularga RD qo'ymaydi. Bayroqni 'qabul qilmaslik' va TCP haqida gap yo'q: sabab rollar farqida (RFC 9499: iterative mode)."
  - q: "example.net zonasi uchun TLD serveri `example.net NS ns.provider.example.org` referral qaytardi, additional bo'limi bo'sh (glue yo'q). Resolver nima qiladi?"
    options:
      - "ns.provider.example.org nomini alohida resolve qiladi (root'dan boshlab, org va provayder zonasi orqali), manzilni olgach asl so'rovni davom ettiradi: qo'shimcha round trip'lar bo'ladi"
      - "SERVFAIL qaytaradi, chunki glue majburiy"
      - "TLD serveridan keyingi bosqichga o'tmaydi va NS nomini IP deb ishlatadi"
      - "Root serverdan example.net ning A yozuvini so'raydi"
    answer: 0
    explain: "Glue faqat NS nomi delegation qilingan zonaning ichida bo'lganda shart (64-dars). NS nomi boshqa zonada bo'lsa, ota zona manzil bermaydi va resolver nomni o'zi topadi. Bu qo'shimcha kechikish (ichki resolve), lekin xato emas. NS nomini IP deb ishlatib bo'lmaydi, root esa example.net ning yozuvini bilmaydi."
  - q: "Zonaning ikkita NS serveridan biri o'chiq. Resolver o'chiq serverni tanlagan so'rovlarda ilova nimani ko'radi?"
    options:
      - "Hech narsa: DNS ikkala serverga bir vaqtda so'raydi"
      - "Darhol xato: resolver o'chiq serverni biladi"
      - "Faqat paket yo'qolishi: ilova qayta yuboradi"
      - "Javob resolverning timeout'ichalik kech keladi (laboratoriyada 800 ms), keyin resolver ikkinchi serverdan oladi; ilova taym-auti kichik bo'lsa ETIMEDOUT ko'radi"
    answer: 3
    explain: "Resolver so'rovni bitta serverga yuboradi va javob kelmasa timeout'dan keyin boshqasiga o'tadi (RFC 1034 5.3.3: serverlar orasida timeout bilan aylanish). Jami kechikish timeout'ga teng oshadi. Ilova esa faqat o'z resolveriga murojaat qiladi va ko'ra oladigani shu sekinlik. Bir vaqtda ikkala serverga yuborish standart emas va 'darhol xato' emas."
  - q: "Servis `/etc/resolv.conf` da root serverlardan birining manzilini nameserver sifatida yozdi. `getaddrinfo` nima qaytaradi?"
    options:
      - "To'g'ri manzil: root hamma narsani biladi"
      - "Xato yoki bo'sh javob: stub RD=1 bilan so'raydi, root esa rekursiya qilmaydi va faqat referral beradi (yoki rad etadi); stub referral'ga ergashmaydi"
      - "Root so'rovni TLD ga yo'naltiradi va javob ilovaga keladi"
      - "Resolver root'ni rekursiv deb tan oladi va keshlay boshlaydi"
    answer: 1
    explain: "Stub resolver faqat rekursiv xizmat so'raydigan oddiy klient: RFC 1034 5.3.1 unga rekursiv so'rovlarni bajaradigan server kerakligini aytadi. Authoritative server rekursiya qilishga majbur emas. Laboratoriyada `dig @127.64.0.1` referral qaytardi: stub shunday javobdan manzil ola olmaydi. Resolver (rekursiv) iterativ ishni shu referral'lar bilan bajaradi."
  - q: "Rekursiv resolver root serverga `www.example.com` ni to'liq yuboradi. QNAME minimisation yoqilsa nima o'zgaradi?"
    options:
      - "Resolver root'ga faqat javob olish uchun kerakli label'larni (masalan com) yuboradi, to'liq nomni esa authoritative serverga: yuqori serverlar ilova so'ragan nomni ko'rmaydi"
      - "Resolver so'rovlar sonini kamaytiradi"
      - "Resolver javobni shifrlaydi"
      - "Resolver TLD'ni o'tkazib, root'dan to'g'ridan-to'g'ri authoritative serverga boradi"
    answer: 0
    explain: "RFC 9156: QNAME minimisation maxfiylik uchun, resolver yuqoridagi serverga to'liq nomni yuborishni to'xtatadi. Delegation bosqichlari o'zgarmaydi (root, TLD, authoritative), so'rovlar soni kamaymaydi, shifrlash ham yo'q (shifrlash DoT/DoH, 70-dars)."
  - q: "Laboratoriyada birinchi so'rov 90.1 ms, delegation keshi to'lgandan keyingi ikkinchi (boshqa nom) so'rov 22.0 ms oldi. Farq nimadan?"
    options:
      - "Ikkinchi so'rov javob keshidan keldi"
      - "Ikkinchi nom kichikroq"
      - "Resolver example.com delegation'ini (NS va glue) eslab qoldi: root va TLD ga murojaat qilmay, to'g'ridan-to'g'ri authoritative serverga bordi, ya'ni to'rt o'rniga bitta tashqi round trip"
      - "Router paketlarni tezroq uzatdi"
    answer: 2
    explain: "Ikkinchi nom (`api.example.com`) birinchisidan boshqa, shuning uchun javob keshi ishlamadi. Yordam bergan narsa delegation keshi: resolver eng uzun mos keladigan zona NS'ini topdi va oraliq bosqichlarni o'tkazib yubordi. 90.1 ms = ilova-resolver 4 ms + root 42 + TLD 26 + authoritative 18 (+ 0.1 uzatish); 22.0 ms = 4 + 18. Router va paket o'lchamlari ikkala holatda bir xil (68-darsda keshlar batafsil)."
task:
  title: "Iterativ resolver"
  prompt: |
    `iterate(name, root, ask)` funksiyasini yozing: u `name` uchun A manzilini topish uchun `root` serveridan boshlab iterativ yuradi.

    - `ask(server, name)` serverga so'rov yuboradi va `Reply` qaytaradi: `rcode` (`"NOERROR"`, `"NXDOMAIN"`), `answers` (A yozuvlari), `authority` (referral bo'lsa NS yozuvlari: `data` - NS nomi) va `additional` (glue: `name` - NS nomi, `data` - manzil).
    - Javobda `name` uchun A yozuvi bo'lsa: `{ rcode: "NOERROR", address, path }`. `NXDOMAIN` bo'lsa: `{ rcode: "NXDOMAIN", path }`.
    - Referral bo'lsa (answer yo'q, authority'da NS): keyingi server - glue manzili bor birinchi NS. Hech bir NS uchun glue bo'lmasa, birinchi NS nomini root'dan boshlab `iterate` bilan alohida resolve qiling va olingan manzilni keyingi server qiling.
    - `path` - so'ralgan serverlar ro'yxati, so'rov tartibida (ichki resolve qilishdagilar ham shu ro'yxatga yoziladi).
    - Cheksiz aylanishdan himoya: bitta `iterate` chaqiruvi (ichki chaqiruvlar bilan birga) jami 10 tadan ortiq so'rov yubormasin; oshsa yoki javob tushunarsiz bo'lsa (answer ham, NS ham yo'q) `{ rcode: "SERVFAIL", path }`.
  lang: ts
  starter: |
    type RR = { name: string; data: string };
    type Reply = { rcode: "NOERROR" | "NXDOMAIN"; answers: RR[]; authority: RR[]; additional: RR[] };
    type Result = { rcode: "NOERROR" | "NXDOMAIN" | "SERVFAIL"; address?: string; path: string[] };

    function iterate(name: string, root: string, ask: (server: string, name: string) => Reply, budget = { left: 10 }, path: string[] = []): Result {
      // TODO: javob, NXDOMAIN, glue'li referral (hozir shu bor), glue'siz referral (ichki resolve), so'rovlar chegarasi
      let server = root;
      for (let i = 0; i < 10; i++) {
        path.push(server);
        const r = ask(server, name);
        const hit = r.answers.find((a) => a.name === name);
        if (hit) return { rcode: "NOERROR", address: hit.data, path };
        const glue = r.additional[0];
        if (!glue) break;
        server = glue.data;
      }
      return { rcode: "SERVFAIL", path };
    }

    const world: Record<string, (n: string) => Reply> = {
      "198.51.100.1": () => ({ rcode: "NOERROR", answers: [], authority: [{ name: "com.", data: "a.nic.com." }], additional: [{ name: "a.nic.com.", data: "198.51.100.2" }] }),
      "198.51.100.2": () => ({ rcode: "NOERROR", answers: [], authority: [{ name: "example.com.", data: "ns1.example.com." }], additional: [{ name: "ns1.example.com.", data: "198.51.100.3" }] }),
      "198.51.100.3": (n) => ({ rcode: "NOERROR", answers: [{ name: n, data: "192.0.2.10" }], authority: [], additional: [] }),
    };
    console.log(iterate("www.example.com.", "198.51.100.1", (s, n) => world[s](n)));
  solution: |
    type RR = { name: string; data: string };
    type Reply = { rcode: "NOERROR" | "NXDOMAIN"; answers: RR[]; authority: RR[]; additional: RR[] };
    type Result = { rcode: "NOERROR" | "NXDOMAIN" | "SERVFAIL"; address?: string; path: string[] };

    function iterate(name: string, root: string, ask: (server: string, name: string) => Reply, budget = { left: 10 }, path: string[] = []): Result {
      let server = root;
      while (budget.left > 0) {
        budget.left--;
        path.push(server);
        const r = ask(server, name);
        if (r.rcode === "NXDOMAIN") return { rcode: "NXDOMAIN", path };
        const hit = r.answers.find((a) => a.name === name);
        if (hit) return { rcode: "NOERROR", address: hit.data, path };
        const ns = r.authority.map((a) => a.data);
        if (ns.length === 0) return { rcode: "SERVFAIL", path };
        let next = ns.map((n) => r.additional.find((x) => x.name === n)?.data).find((x) => x !== undefined);
        if (next === undefined) {
          const sub = iterate(ns[0], root, ask, budget, path); // glue yo'q: NS nomini alohida resolve qilamiz
          if (sub.rcode !== "NOERROR") return { rcode: "SERVFAIL", path };
          next = sub.address;
        }
        server = next as string;
      }
      return { rcode: "SERVFAIL", path };
    }

    const world: Record<string, (n: string) => Reply> = {
      "198.51.100.1": () => ({ rcode: "NOERROR", answers: [], authority: [{ name: "com.", data: "a.nic.com." }], additional: [{ name: "a.nic.com.", data: "198.51.100.2" }] }),
      "198.51.100.2": () => ({ rcode: "NOERROR", answers: [], authority: [{ name: "example.com.", data: "ns1.example.com." }], additional: [{ name: "ns1.example.com.", data: "198.51.100.3" }] }),
      "198.51.100.3": (n) => ({ rcode: "NOERROR", answers: [{ name: n, data: "192.0.2.10" }], authority: [], additional: [] }),
    };
    console.log(iterate("www.example.com.", "198.51.100.1", (s, n) => world[s](n)));
  solutionNotes: |
    - Resolver bitta holatni saqlaydi: hozirgi `server`. Har javob uch xil bo'ladi: yakuniy (answer yoki NXDOMAIN), referral (authority'da NS) yoki tushunarsiz. Referral bo'lsa server almashadi va sikl davom etadi; bu RFC 1034 5.3.3 dagi "delegation'ga o'tib qayta qidirish" bosqichi.
    - Glue bor NS ni afzal ko'ramiz: u qo'shimcha so'rovsiz manzil beradi. Faqat hech birida glue bo'lmasa NS nomini `iterate` bilan root'dan resolve qilamiz. Ichki chaqiruv ham o'sha `budget` va `path` ni ishlatadi, shuning uchun jami so'rovlar chegarasi va yo'l yagona.
    - Chegara (`budget`) cheksiz aylanishdan himoya qiladi: o'ziga yoki bir-biriga referral beruvchi serverlar (xato sozlangan yoki zararli zona) resolverni cheksiz aylantirmasligi kerak. Haqiqiy resolverlar ham delegation soni va ichki so'rovlar sonini cheklaydi.
    - NXDOMAIN va "NS ham answer ham yo'q" holatlarini ajrating: birinchisi aniq natija, ikkinchisi SERVFAIL (resolver javobni tushunmadi).
  checklist:
    - "Answer topilsa NOERROR va manzil qaytadi, NXDOMAIN darhol qaytariladi"
    - "Referral'da glue manzili bor birinchi NS tanlanadi"
    - "Glue yo'q bo'lsa NS nomi root'dan alohida resolve qilinadi va path'ga ichki so'rovlar ham yoziladi"
    - "So'rovlar jami 10 tadan oshmaydi: aylanma referral SERVFAIL beradi"
---

## Muammo

Mikroservisingiz `pay.example.com` ga birinchi so'rovni yuborganida 90 ms ketadi, keyingisi 2 ms. Bir kuni esa so'rovlar ba'zan ikki soniya oladi va keyin ketadi: `curl -w '%{time_namelookup}'` shuni ko'rsatadi, ya'ni vaqt TCP'ga yetmasdan DNS'da sarflanyapti. Pod ichidan `dig pay.example.com` tez javob beradi, lekin sizning kodingiz nomlar ro'yxatini aylanib chiqadi. Yana bir savol: kimdir `/etc/resolv.conf` ga o'zi topgan "tez ishlaydigan" serverni yozgan, endi hech narsa resolve bo'lmayapti.

Bu savollarga javob berish uchun nom bosib o'tadigan yo'lni ko'rish kerak: dastur kimga so'raydi, u kim va kimdan so'raydi, javob qayerda keshlanadi, zanjirning qaysi bo'g'ini sekin yoki buzuq bo'lsa nima ko'rinadi. Zonalar va delegation 64-darsda, xabar formati 65-darsda ko'rildi. Bu darsda ular birlashadi: resolve jarayoni. Kesh va TTL tafsiloti 68-darsda, Kubernetes va Node.js amaliyoti 71-darsda.

## Asosiy g'oya

### Uch rol

Nom resolve qilishda uch xil ishtirokchi bor (RFC 9499, 6-bo'lim):

- **Stub resolver** - ilovaning yoki operatsion tizimning kichik qismi. U o'zi to'liq resolve qila olmaydi: konfiguratsiyadagi (`/etc/resolv.conf` ning `nameserver` qatori) rekursiv resolverga so'rov yuboradi va tayyor javob kutadi (RFC 1034 5.3.1). Node.js'da `dns.lookup()` operatsion tizim imkoniyatidan (`getaddrinfo`) foydalanadi va DNS tarmog'iga umuman chiqmasligi ham mumkin (masalan `/etc/hosts` dan oladi); `dns.resolve*()` esa DNS so'rovlarini o'zi yuboradi (71-darsda batafsil).
- **Recursive resolver** - stub nomidan ishni oxirigacha bajaradi: root'dan boshlab authoritative serverlargacha yuradi va yakuniy javobni qaytaradi. Odatda keshlaydi: shu sabab ikkinchi so'rov tez.
- **Authoritative server** - faqat o'z zonasi uchun javob beradi (64-dars), boshqasini so'ramaydi.

Ikki rejim bor: **recursive** (so'rovchi "oxirigacha bajar" deydi) va **iterative** (server o'zi biladigan eng yaxshi javobni, ko'pincha boshqa serverga yo'naltirishni (referral) beradi, davomini so'rovchi o'zi qiladi). Stub va resolver orasida rekursiv, resolver va authoritative serverlar orasida iterativ so'rovlar yuradi.

### Bayroqlar: RD va RA

Rejimni header'dagi ikkita bit belgilaydi (65-dars): **RD** (recursion desired) so'rovda "rekursiya qil" deydi, **RA** (recursion available) javobda server rekursiya qila olishini bildiradi. Stub har doim RD=1 yuboradi. Authoritative server RD=1 olsa ham rekursiya qilishga majbur emas (RFC 1034: rekursiya xizmat sifatida ixtiyoriy). Shuning uchun `nameserver` ga root yoki authoritative serverni yozish ishlamaydi: stub referral'ga ergashmaydi.

```mermaid
sequenceDiagram
    participant S as "stub (ilova)"
    participant R as "rekursiv resolver"
    participant Root as "root server"
    participant T as "TLD server (com)"
    participant A as "authoritative (example.com)"
    S->>R: "A? www.example.com (RD=1)"
    R->>Root: "A? www.example.com (RD=0)"
    Root-->>R: "referral: com NS + glue"
    R->>T: "A? www.example.com"
    T-->>R: "referral: example.com NS + glue"
    R->>A: "A? www.example.com"
    A-->>R: "A 192.0.2.10 (AA=1)"
    R-->>S: "A 192.0.2.10 (RA=1)"
```

### Iterativ yurish

Resolver root hints'dan (64-dars) boshlaydi va quyidagi sikl bajaradi (RFC 1034 5.3.3):

1. Mavjud ma'lumotdan (kesh, bilingan delegation'lar) so'ralgan nomga eng yaqin zona NS'larini topish; topilmasa root hints.
2. Serverlardan birini tanlab so'rov yuborish. Javob kelmasa timeout'dan keyin boshqa serverga o'tish. RFC serverlar ro'yxatini (SLIST) o'tgan javob vaqtlari bo'yicha tartiblashni tavsiya qiladi: yaxshi server birinchi.
3. Javobni tekshirish: ID so'rovnikiga mos kelishi kerak (72-darsda batafsil). Javob answer bilan kelsa va `aa` bo'lsa, yakun. `NXDOMAIN` bo'lsa, nom yo'q, yakun. Referral bo'lsa, authority'dagi NS bo'yicha yangi server ro'yxati tuziladi va 2-qadamga qaytiladi. Muhim shart: yangi delegation avvalgidan nomga **yaqinroq** (ko'proq mos label) bo'lishi kerak, aks holda javob e'tiborsiz qoldiriladi: bu aylanishdan himoya.

Referral'da glue bo'lsa, resolver darhol keyingi serverga murojaat qiladi. NS nomi boshqa zonada va glue yo'q bo'lsa, resolver avval shu nomni resolve qiladi (ichki resolve), keyin asosiy so'rovni davom ettiradi.

## Chuqurroq: kimga nima ko'rinadi va qayerda kechikadi

**Kechikish yig'indisi.** Sovuq (kesh bo'sh) so'rov to'rt qadam: resolver-root, resolver-TLD, resolver-authoritative va ilova-resolver. Har qadam alohida round trip. Delegation keshi (root va TLD NS'lari) odatda to'la bo'ladi: resolver `com` ning NS'ini bir marta o'rganib, uni uzoq vaqt saqlaydi, shuning uchun ko'p so'rovlar faqat authoritative serverga boradi. Keshning tafsiloti 68-darsda.

**Maxfiylik.** Rekursiv resolver barcha stub so'rovlarini ko'radi; root va TLD serverlar esa faqat resolverning manzilini ko'radi (ilovaning emas). Ammo klassik resolver root'ga ham to'liq nomni (`www.example.com`) yuboradi, garchi root uchun faqat `com` kerak bo'lsa ham. **QNAME minimisation** (RFC 9156) buni o'zgartiradi: resolver yuqori serverlarga faqat keyingi qadam uchun zarur label'larni yuboradi.

**Forwarder.** Ko'p tarmoqlarda stub bilan to'liq resolver o'rtasida yana bir qatlam bor: forwarder o'zi iterativ yurmaydi, so'rovni yuqoridagi resolverga uzatadi (RFC 9499). Kubernetes'da pod'ning stub'i klaster DNS xizmatiga murojaat qiladi, klaster domeniga tegishli bo'lmagan nomlar esa yuqoridagi (upstream) serverlarga uzatiladi (71-darsda batafsil).

**Xatolar va ularning ko'rinishi.** `NXDOMAIN` - nom yo'q (aniq javob). `SERVFAIL` - resolver javob topa olmadi: authoritative serverlar javob bermadi, delegation buzuq, javobni tekshirib bo'lmadi. `REFUSED` - server bu klientga xizmat ko'rsatishdan bosh tortdi. Timeout - javob umuman kelmadi. Node.js'da bular xato kodlariga aylanadi: `ENOTFOUND`, `dns.SERVFAIL` va `dns.TIMEOUT` konstantalari (71-darsda batafsil).

## Misol: lokal ierarxiyada resolve

### Haqiqiy trafik: dig va tcpdump

64-darsdagi lokal ierarxiyaga rekursiv resolverni qo'shdim: yana o'sha Python dasturi (o'quv uchun yozilgan, BIND emas), `127.64.0.9` da, root hints sifatida `127.64.0.1` ni biladi, faqat yakuniy javoblarni keshlaydi. `127.64.0.1-5` - root, com, example.com (ikkita server) va `eu.example.com` serverlari. Resolverning ishini ko'rish uchun hamma 53-port trafigini ushlaymiz va stub rolidagi `dig` bilan `eu.example.com` ostidagi nomni so'raymiz:

```bash
tcpdump -i lo -nn -p -w l066.pcap 'udp port 53 and net 127.64.0.0/24' &
dig @127.64.0.9 app.eu.example.com +noall +answer +comments
dig @127.64.0.9 app.eu.example.com +short
tcpdump -r l066.pcap -nn
```

```text
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 10762
;; flags: qr rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; ANSWER SECTION:
app.eu.example.com.	120	IN	A	198.51.100.50
```

Stub (`dig`) javobida `rd ra`: rekursiya so'raldi va mavjud edi. Endi tcpdump (vaqt belgilari olib tashlangan):

```text
IP 127.0.0.1.44715 > 127.64.0.9.53: 10762+ [1au] A? app.eu.example.com. (59)
IP 127.0.0.1.59240 > 127.64.0.1.53: 48413 A? app.eu.example.com. (36)
IP 127.64.0.1.53 > 127.0.0.1.59240: 48413- 0/1/1 (72)
IP 127.0.0.1.50992 > 127.64.0.2.53: 33614 A? app.eu.example.com. (36)
IP 127.64.0.2.53 > 127.0.0.1.50992: 33614- 0/2/2 (104)
IP 127.0.0.1.41387 > 127.64.0.3.53: 42203 A? app.eu.example.com. (36)
IP 127.64.0.3.53 > 127.0.0.1.41387: 42203- 0/1/1 (70)
IP 127.0.0.1.59640 > 127.64.0.5.53: 40624 A? app.eu.example.com. (36)
IP 127.64.0.5.53 > 127.0.0.1.59640: 40624*- 1/0/0 A 198.51.100.50 (52)
IP 127.64.0.9.53 > 127.0.0.1.44715: 10762 1/0/1 A 198.51.100.50 (63)
IP 127.0.0.1.39084 > 127.64.0.9.53: 282+ [1au] A? app.eu.example.com. (59)
IP 127.64.0.9.53 > 127.0.0.1.39084: 282 1/0/1 A 198.51.100.50 (63)
```

Birinchi qator: stub so'rovi `+` (RD) bilan va `[1au]` (OPT yozuvi, 65-dars). Keyingi sakkiz qator resolverning iterativ ishi: har bir upstream so'rovda `+` yo'q, har bir server bilan alohida ID va port. Root `0/1/1` qaytardi: answer yo'q, bitta authority (`com` NS), bitta additional (glue). `com` serveri `0/2/2` (ikkita NS va ikkita glue, `example.com` uchun). `example.com` serveri (`127.64.0.3`) yana referral beradi, bu safar `eu.example.com` ga: `0/1/1`. Nihoyat `eu.example.com` serveri (`127.64.0.5`) `1/0/0` va `*` (AA) bilan javob beradi. Keyin resolver stub'ga yakuniy javobni qaytardi: unda `-` belgisi yo'q, ya'ni RA o'rnatilgan (authoritative serverlarning javoblarida `-` bor). Ikkinchi so'rov (`282+`) darhol keshdan: upstream trafik yo'q.

`dig +trace` shu yurishni dig'ning o'zi bajaradi (`@server` faqat root NS so'roviga ta'sir qiladi, dig-man). Bu laboratoriyada u ishlamadi: root NS nomi `a.rootlab.` ni tizimning resolveri bilmaydi va `dig` `couldn't get address for 'a.rootlab'` xatosini berdi. Bu ham resolve zanjirining bir qismi: NS nomi uchun manzil kerak.

### Simulyatorda: root, TLD, authoritative va resolver

Endi xuddi shu tuzilmani laboratoriyada quramiz. Beshta host bitta router orqali ulangan (har link'ning bir tomonga kechikishi: ilova va resolver 1 ms, root 20, TLD 12, authoritative 8 ms). Serverlar `udpBind(53)` bilan tinglaydi va `net.dns.decode` bilan so'rovni o'qib, `net.dns.response` bilan baytlar qaytaradi. Resolver iterativ yuradi va delegation'larni eslab qoladi. Modelda TTL e'tiborga olinmaydi.

```net run
const sim = new net.Sim({ seed: 1 });
const r = sim.router("r");
const names = ["app", "resolver", "root", "tld", "auth"];
const delays = [1, 1, 20, 12, 8]; // bir tomonga, ms
const h: Record<string, any> = {};
names.forEach((n, i) => {
  h[n] = sim.host(n, { ip: `10.0.${i}.2/24`, gateway: `10.0.${i}.1` });
  sim.connect(h[n], r, { delay: delays[i], bandwidth: 100e6 }, { b: `10.0.${i}.1/24` });
});
const ipOf: Record<string, string> = { app: "10.0.0.2", resolver: "10.0.1.2", root: "10.0.2.2", tld: "10.0.3.2", auth: "10.0.4.2" };
const nameOf = (ip: string) => Object.keys(ipOf).find((k) => ipOf[k] === ip)!;

// Authoritative serverlar: har biri o'z zonasini biladi
type Zone = { a: Record<string, string>; deleg: Record<string, { ns: string; ip: string }> };
const zones: Record<string, Zone> = {
  root: { a: {}, deleg: { "com.": { ns: "a.nic.com.", ip: ipOf.tld } } },
  tld: { a: {}, deleg: { "example.com.": { ns: "ns1.example.com.", ip: ipOf.auth } } },
  auth: { a: { "www.example.com.": "192.0.2.10", "api.example.com.": "192.0.2.20" }, deleg: {} },
};
for (const s of ["root", "tld", "auth"]) {
  h[s].udpBind(53, (m: any) => {
    const q = net.dns.decode(m.data as Uint8Array);
    const { name, type } = q.questions[0];
    const z = zones[s];
    const cut = Object.keys(z.deleg).find((c) => name.endsWith(c));
    let resp: Uint8Array;
    if (cut) resp = net.dns.response({ id: q.id, name, type, ra: false, authority: [{ name: cut, type: "NS", ttl: 172800, data: z.deleg[cut].ns }], additional: [{ name: z.deleg[cut].ns, type: "A", ttl: 172800, data: z.deleg[cut].ip }] });
    else if (z.a[name]) resp = net.dns.response({ id: q.id, name, type, aa: true, ra: false, answers: [{ name, type: "A", ttl: 300, data: z.a[name] }] });
    else resp = net.dns.response({ id: q.id, name, type, aa: true, ra: false, rcode: 3 });
    h[s].udpSend(m.src, m.srcPort, resp, { srcPort: 53, size: resp.length });
  });
}

const log: { t: string; yo_l: string; xabar: string }[] = [];
const T = () => sim.now.toFixed(1);

// Rekursiv resolver: root'dan boshlab iterativ; delegation'larni eslab qoladi
const delegCache: Record<string, string> = { ".": ipOf.root };
let port = 33000;
function resolve(name: string, done: (rcode: string, ip?: string) => void) {
  const zone = Object.keys(delegCache).filter((z) => name.endsWith(z) || z === ".").sort((a, b) => b.length - a.length)[0];
  ask(delegCache[zone], name, done);
}
function ask(server: string, name: string, done: (rcode: string, ip?: string) => void) {
  const p = port++;
  const id = p & 0xffff;
  const q = net.dns.query(name, "A", { id, rd: false });
  log.push({ t: T(), yo_l: `resolver -> ${nameOf(server)}`, xabar: `A? ${name} (${q.length} bayt)` });
  h.resolver.udpBind(p, (m: any) => {
    const a = net.dns.decode(m.data as Uint8Array);
    const what = a.answers.length ? `javob ${a.answers[0].data}, aa=${a.flags.aa}` : a.rcode !== "NOERROR" ? a.rcode : `referral: ${a.authority[0].name} NS ${a.authority[0].data}`;
    log.push({ t: T(), yo_l: `${nameOf(m.src)} -> resolver`, xabar: `${what} (${(m.data as Uint8Array).length} bayt)` });
    if (a.answers.length) return done("NOERROR", a.answers[0].data as string);
    if (a.rcode !== "NOERROR") return done(a.rcode);
    delegCache[a.authority[0].name] = a.additional.find((x) => x.name === a.authority[0].data)!.data as string;
    resolve(name, done); // referral'dan keyin yana shu nom, endi chuqurroq server bilan
  });
  h.resolver.udpSend(server, 53, q, { srcPort: p, size: q.length });
}

// Resolver 53-portda stub so'rovlarini tinglaydi
h.resolver.udpBind(53, (m: any) => {
  const q = net.dns.decode(m.data as Uint8Array);
  const { name } = q.questions[0];
  log.push({ t: T(), yo_l: "app -> resolver", xabar: `A? ${name} rd=${q.flags.rd}` });
  resolve(name, (rcode, ip) => {
    const resp = net.dns.response({ id: q.id, name, type: "A", rcode: rcode === "NOERROR" ? 0 : 3, answers: ip ? [{ name, type: "A", ttl: 300, data: ip }] : [] });
    h.resolver.udpSend(m.src, m.srcPort, resp, { srcPort: 53, size: resp.length });
  });
});

// Stub (app): so'rov yuboradi va kutish vaqtini o'lchaydi
function stub(at: number, name: string, id: number) {
  sim.at(at, () => {
    const q = net.dns.query(name, "A", { id, rd: true });
    h.app.udpBind(40000 + id, (m: any) => {
      const a = net.dns.decode(m.data as Uint8Array);
      log.push({ t: T(), yo_l: "resolver -> app", xabar: `${a.answers[0]?.data ?? a.rcode} ra=${a.flags.ra} (kutish ${(sim.now - at).toFixed(1)} ms)` });
    });
    h.app.udpSend(ipOf.resolver, 53, q, { srcPort: 40000 + id, size: q.length });
  });
}
stub(0, "www.example.com.", 1);
stub(500, "api.example.com.", 2);
stub(1000, "yoq.example.com.", 3);
sim.run();
net.table(log);
```

```text
 t      | yo_l             | xabar
--------+------------------+-------------------------------------------------------
 2.0    | app -> resolver  | A? www.example.com. rd=true
 2.0    | resolver -> root | A? www.example.com. (33 bayt)
 44.0   | root -> resolver | referral: com. NS a.nic.com. (84 bayt)
 44.0   | resolver -> tld  | A? www.example.com. (33 bayt)
 70.1   | tld -> resolver  | referral: example.com. NS ns1.example.com. (104 bayt)
 70.1   | resolver -> auth | A? www.example.com. (33 bayt)
 88.1   | auth -> resolver | javob 192.0.2.10, aa=true (64 bayt)
 90.1   | resolver -> app  | 192.0.2.10 ra=true (kutish 90.1 ms)
 502.0  | app -> resolver  | A? api.example.com. rd=true
 502.0  | resolver -> auth | A? api.example.com. (33 bayt)
 520.0  | auth -> resolver | javob 192.0.2.20, aa=true (64 bayt)
 522.0  | resolver -> app  | 192.0.2.20 ra=true (kutish 22.0 ms)
 1002.0 | app -> resolver  | A? yoq.example.com. rd=true
 1002.0 | resolver -> auth | A? yoq.example.com. (33 bayt)
 1020.0 | auth -> resolver | NXDOMAIN (33 bayt)
 1022.0 | resolver -> app  | NXDOMAIN ra=true (kutish 22.0 ms)
```

Birinchi so'rov (`www`) sovuq: resolver root'dan boshlaydi. Har bosqichning vaqti link kechikishlaridan keladi: root bilan round trip 2 x (1 + 20) = 42 ms, TLD bilan 2 x (1 + 12) = 26 ms, authoritative bilan 2 x (1 + 8) = 18 ms; ilova va resolver orasida 2 x (1 + 1) = 4 ms; yig'indisi 90 ms, qolgan 0.1 ms paketlarni uzatish vaqti. Javobning o'lchamlari ham ko'rinadi: referral'lar (84 va 104 bayt) javobdan (64 bayt) katta, chunki ular NS va glue tashiydi.

Ikkinchi so'rov (`api`) boshqa nom, shuning uchun javob keshi bo'sh, lekin resolver `example.com.` delegation'ini eslab qolgan: u root va TLD ni o'tkazib, to'g'ridan-to'g'ri authoritative serverga bordi. Jami 22.0 ms: to'rtta round trip o'rniga bitta tashqi. Uchinchi so'rov mavjud bo'lmagan nom: authoritative server `NXDOMAIN` qaytardi va resolver buni ilovaga uzatdi. Javobning `ra=true` bayrog'iga e'tibor bering: stub aynan shuni tekshiradi.

### Timeout: bitta NS o'chiq

Zonaning ikkita serveri bo'lsa, bu ishonchlilikni oshiradi, lekin o'chiq server bepul emas. Resolver serverni tanlaydi, javob kutadi va faqat timeout'dan keyin ikkinchisiga o'tadi. Timeout qiymatini resolver sozlaydi; laboratoriyada ikki qiymatni solishtiramiz.

```net run
// Zonaning ikkita NS serveri bor; ns1 ishlamayapti. Resolver javob kutadi, timeout bo'lgach keyingisiga o'tadi.
function run(ns1Up: boolean, timeout: number) {
  const sim = new net.Sim({ seed: 1 });
  const r = sim.router("r");
  const res = sim.host("resolver", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  sim.connect(res, r, { delay: 1 }, { b: "10.0.0.1/24" });
  const servers = ["10.0.1.2", "10.0.2.2"].map((ip, i) => {
    const s = sim.host("ns" + (i + 1), { ip: ip + "/24", gateway: `10.0.${i + 1}.1` });
    const c = sim.connect(s, r, { delay: 10 }, { b: `10.0.${i + 1}.1/24` });
    s.udpBind(53, (m: any) => {
      const q = net.dns.decode(m.data as Uint8Array);
      const resp = net.dns.response({ id: q.id, name: "www.example.com.", type: "A", aa: true, ra: false, answers: [{ name: "www.example.com.", type: "A", ttl: 300, data: "192.0.2.10" }] });
      s.udpSend(m.src, m.srcPort, resp, { srcPort: 53, size: resp.length });
    });
    return c;
  });
  if (!ns1Up) servers[0].link.up = false;
  let tries = 0, answered = -1;
  res.udpBind(33000, () => { if (answered < 0) answered = sim.now; });
  function attempt(i: number) {
    if (answered >= 0 || i >= 2) return;
    tries++;
    const q = net.dns.query("www.example.com.", "A", { id: 7, rd: false });
    res.udpSend(`10.0.${i + 1}.2`, 53, q, { srcPort: 33000, size: q.length });
    sim.after(timeout, () => attempt(i + 1));
  }
  attempt(0);
  sim.run();
  return { ns1: ns1Up ? "ishlaydi" : "o'chiq", timeout_ms: timeout, urinish: tries, javob_ms: answered.toFixed(1) };
}
net.table([run(true, 800), run(false, 800), run(false, 2000)]);
```

```text
 ns1      | timeout_ms | urinish | javob_ms
----------+------------+---------+----------
 ishlaydi | 800        | 1       | 22.0
 o'chiq   | 800        | 2       | 822.0
 o'chiq   | 2000       | 2       | 2022.0
```

Ikkala server ishlasa javob 22 ms. ns1 o'chiq bo'lsa resolver ilk so'rovni ns1 ga yuboradi, jim qoladi, timeout'dan keyin ns2 ga o'tadi: javob timeout + 22 ms. Timeout 2 soniya bo'lsa, ilova ikki soniyadan keyin javob oladi. Ilovaning o'z taym-auti shu vaqtdan kichik bo'lsa, `ETIMEDOUT` ko'radi, nom esa aslida mavjud. Bu "ba'zan ikki soniya" holatining odatiy sababi. Qiymatlar modelniki: real resolverlarning timeout'lari va server tanlash strategiyasi dasturga bog'liq.

### Mashq: iterativ resolver

`iterate` ni yozing: serverlarga `ask(server, name)` funksiyasi orqali so'rov yuboring, referral'larga ergashing, glue yo'q holatni va aylanma referral'ni to'g'ri qayta ishlang. Starter faqat glue'li oddiy zanjirni biladi.

```net run
type RR = { name: string; data: string };
type Reply = { rcode: "NOERROR" | "NXDOMAIN"; answers: RR[]; authority: RR[]; additional: RR[] };
type Result = { rcode: "NOERROR" | "NXDOMAIN" | "SERVFAIL"; address?: string; path: string[] };

function iterate(name: string, root: string, ask: (server: string, name: string) => Reply, budget = { left: 10 }, path: string[] = []): Result {
  // TODO: javob, NXDOMAIN, glue'li referral (hozir shu bor), glue'siz referral (ichki resolve), so'rovlar chegarasi
  let server = root;
  for (let i = 0; i < 10; i++) {
    path.push(server);
    const r = ask(server, name);
    const hit = r.answers.find((a) => a.name === name);
    if (hit) return { rcode: "NOERROR", address: hit.data, path };
    const glue = r.additional[0];
    if (!glue) break;
    server = glue.data;
  }
  return { rcode: "SERVFAIL", path };
}

const world: Record<string, (n: string) => Reply> = {
  "198.51.100.1": () => ({ rcode: "NOERROR", answers: [], authority: [{ name: "com.", data: "a.nic.com." }], additional: [{ name: "a.nic.com.", data: "198.51.100.2" }] }),
  "198.51.100.2": () => ({ rcode: "NOERROR", answers: [], authority: [{ name: "example.com.", data: "ns1.example.com." }], additional: [{ name: "ns1.example.com.", data: "198.51.100.3" }] }),
  "198.51.100.3": (n) => ({ rcode: "NOERROR", answers: [{ name: n, data: "192.0.2.10" }], authority: [], additional: [] }),
};
console.log(iterate("www.example.com.", "198.51.100.1", (s, n) => world[s](n)));
```

```net test
const ref = (rc: "NOERROR" | "NXDOMAIN", answers: RR[] = [], authority: RR[] = [], additional: RR[] = []): Reply => ({ rcode: rc, answers, authority, additional });
const mk = (w: Record<string, (n: string) => Reply>) => (s: string, n: string) => w[s](n);
const eu = mk({
  r: () => ref("NOERROR", [], [{ name: "com.", data: "a.nic.com." }], [{ name: "a.nic.com.", data: "t" }]),
  t: () => ref("NOERROR", [], [{ name: "example.com.", data: "ns1.example.com." }], [{ name: "ns1.example.com.", data: "p" }]),
  p: () => ref("NOERROR", [], [{ name: "eu.example.com.", data: "ns1.eu.example.com." }], [{ name: "ns1.eu.example.com.", data: "e" }]),
  e: (n) => ref("NOERROR", [{ name: n, data: "198.51.100.50" }]),
});
const nx = mk({
  r: () => ref("NOERROR", [], [{ name: "com.", data: "a.nic.com." }], [{ name: "a.nic.com.", data: "t" }]),
  t: () => ref("NXDOMAIN"),
});
// example.net: NS nomi boshqa zonada (provider.example.org), glue yo'q
const glueless = mk({
  r: (n) => n === "ns.provider.example.org." ? ref("NOERROR", [], [{ name: "org.", data: "a.nic.org." }], [{ name: "a.nic.org.", data: "o" }])
    : ref("NOERROR", [], [{ name: "net.", data: "a.nic.net." }], [{ name: "a.nic.net.", data: "n" }]),
  n: () => ref("NOERROR", [], [{ name: "example.net.", data: "ns.provider.example.org." }], []),
  o: () => ref("NOERROR", [], [{ name: "provider.example.org.", data: "ns9.provider.example.org." }], [{ name: "ns9.provider.example.org.", data: "pv" }]),
  pv: (n) => ref("NOERROR", [{ name: n, data: "203.0.113.7" }]),
  a: (n) => ref("NOERROR", [{ name: n, data: "192.0.2.77" }]),
});
const gl = (s: string, n: string) => (s === "pv" ? ref("NOERROR", [{ name: "ns.provider.example.org.", data: "a" }]) : glueless(s, n));
const loop = mk({ r: () => ref("NOERROR", [], [{ name: "x.", data: "ns.x." }], [{ name: "ns.x.", data: "r" }]) });
const second = mk({
  r: () => ref("NOERROR", [], [{ name: "com.", data: "a.nic.com." }, { name: "com.", data: "b.nic.com." }], [{ name: "b.nic.com.", data: "t" }]),
  t: (n) => ref("NOERROR", [{ name: n, data: "192.0.2.1" }]),
});
check("zanjir root -> TLD -> authoritative: manzil va path", () => { const x = iterate("a.example.com.", "r", eu); return (x.rcode === "NOERROR" && x.address === "198.51.100.50" && x.path.join() === "r,t,p,e"); });
check("NXDOMAIN darhol qaytariladi, address yo'q", () => { const x = iterate("yoq.example.com.", "r", nx); return x.rcode === "NXDOMAIN" && x.address === undefined && x.path.join() === "r,t"; });
check("glue'siz referral: NS nomi alohida resolve qilinadi", () => { const x = iterate("www.example.net.", "r", gl); return x.rcode === "NOERROR" && x.address === "192.0.2.77" && x.path.join() === "r,n,r,o,pv,a"; });
check("o'ziga referral beruvchi server: SERVFAIL va 10 tadan ko'p so'rov yo'q", () => { const x = iterate("a.x.", "r", loop); return x.rcode === "SERVFAIL" && x.path.length <= 10; });
check("birinchi NS'da glue yo'q, ikkinchisida bor: qo'shimcha resolve qilinmaydi", () => { const x = iterate("www.example.com.", "r", second); return x.rcode === "NOERROR" && x.path.join() === "r,t"; });
check("javob tushunarsiz (answer ham, NS ham yo'q): SERVFAIL", () => iterate("a.b.", "r", mk({ r: () => ref("NOERROR") })).rcode === "SERVFAIL");
```

Starter glue'li zanjirni o'tadi, lekin NXDOMAIN'ni, glue'siz referral'ni va birinchi NS'da glue yo'q holatni to'g'ri hal qilmaydi. Testlardagi `glueless` dunyoda `example.net` ning NS'i `ns.provider.example.org`: avval shu nomning manzilini topish kerak va u asosiy so'rov bilan bir xil `path` ichiga yoziladi.

## Qachon qo'llamaslik kerak

- **Stub'ga authoritative yoki root server ko'rsatish.** `nameserver` qatoriga rekursiya qilmaydigan serverni yozish resolve'ni buzadi: stub referral'ga ergashmaydi. Faqat rekursiv resolver (korporativ, Kubernetes klaster DNS'i, ochiq resolver) yoziladi.
- **Har ilovaga o'z iterativ resolverini qo'shish.** Iterativ yurish, keshlash, timeout va server tanlash ko'p nozik narsalarni talab qiladi. Ilova stub bo'lib qolgani yaxshi, to'liq resolver esa umumiy yagona xizmat bo'lishi kerak: kesh shu yerda umumiy bo'ladi.
- **"DNS sekin" degan umumiy xulosa.** Sekinlik bo'g'inlardan biri: stub (qayta urinish, search domain), rekursiv resolver (kesh yo'q, uzoq), authoritative (o'chiq NS). Qaysi bo'g'in ekanini o'lchamasdan sozlash foydasiz.
- **Resolver javobini haqiqat deb olish.** Rekursiv resolver keshlangan javobni beradi; yozuvni o'zgartirgan bo'lsangiz ham eski javob TTL tugamaguncha keladi. Authoritative serverni to'g'ridan-to'g'ri so'rab (`dig +norec @ns1 ...`) haqiqiy holatni ko'ring (68-darsda batafsil).
- **Timeout'ni agressiv kamaytirish.** RFC 1034 5.3.3 haddan tashqari agressiv qayta yuborish ko'p resolverlar bitta serverga yopishganda javobni sekinlashtirishi mumkinligini aytadi. Server o'chiq bo'lsa, yechim timeout emas, nosoz NS'ni delegation'dan olib tashlash.

## Production'da

- **Zanjirni qo'lda yuring.** `dig +norec @<root> nom` dan boshlab, har referral'dagi NS bo'yicha keyingisiga so'rang: qaysi bosqich javob bermaydi yoki `aa`siz javob beradi, shuni ko'rasiz. `dig +trace nom` buni avtomatik bajaradi (faqat tizimning resolveri NS nomlarini resolve qila olsa).
- **Resolver vaqtini o'lchang.** `dig @resolver nom` dagi `Query time` sovuq va issiq so'rovlar uchun; `curl -w '%{time_namelookup}\n' -o /dev/null -s URL` ilova nuqtai nazaridan. Sovuq so'rovning issiqdan keskin farqi kesh ishlayotganini bildiradi, issiq so'rovning ham sekinligi stub yoki resolver muammosi.
- **`resolv.conf`ni tekshiring.** `nameserver` qatorlari javob beryaptimi: har biriga `dig @ip nom` bilan murojaat qiling. Birinchi nameserver o'chiq bo'lsa, har so'rov timeout kutadi (71-darsda batafsil).
- **`tcpdump -nn 'port 53'`** ilova va resolver orasidagi so'rovlar sonini ko'rsatadi: bitta nom uchun bir nechta so'rov (search domain, A va AAAA) tezda sezilarli bo'ladi. `SERVFAIL` va `NXDOMAIN` nisbatini kuzating.
- **Delegation salomatligi.** Barcha NS serverlari javob berishini va `aa` qo'yishini muntazam tekshiring (64-dars): bitta jim server tasodifiy ikki soniyali sekinliklar manbai.

## Xulosa

- Resolve uchta rol orasida bo'linadi: stub (ilova, `resolv.conf` dagi resolverga RD=1 bilan so'raydi), rekursiv resolver (ishni oxirigacha bajaradi va keshlaydi) va authoritative serverlar (faqat o'z zonasi).
- Rekursiv resolver iterativ yuradi: root'dan referral'larga ergashib (NS va glue), TLD orqali authoritative serverga yetadi; har so'rov alohida round trip, upstream so'rovlarda RD yo'q.
- Glue yo'q bo'lsa resolver NS nomini alohida resolve qiladi; delegation har safar nomga yaqinroq bo'lishi va so'rovlar soni cheklanishi kerak (aylanishdan himoya).
- Delegation keshi so'rovni root va TLD'dan ozod qiladi: laboratoriya modelida sovuq so'rov 90.1 ms, issiq delegation bilan 22.0 ms.
- Bitta NS o'chiq bo'lsa, resolver timeout'dan keyin boshqa serverga o'tadi: ilova faqat kutishni ko'radi (modelda 800 ms), shuning uchun NS to'plami sog'lom bo'lishi kerak.
- Tashxis: `dig +norec` bilan zanjirni qo'lda yuring, `tcpdump 'port 53'` bilan resolverni tomosha qiling, `curl time_namelookup` bilan ilova nuqtai nazaridan o'lchang.
