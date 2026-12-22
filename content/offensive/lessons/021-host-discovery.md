---
n: 21
slug: host-discovery
title: "Host discovery: ICMP, ARP va firewall ortidagi host'lar"
summary: "Port skandan oldin qaysi manzillar tirikligi aniqlanadi, va shu bosqichdagi xato butun hostni hisobotdan tushirib qoldiradi. ARP o'z segmentida, ICMP echo va TCP ping marshrut orqali: har usulning ko'r joylari. Laboratoriyada ping va 443 ga javob bermaydigan server topilmay qoladi, inventar bilan solishtirish va himoyachi izi ko'rsatiladi."
duration: 50
sources:
  - id: nmap-discovery
    note: "Host Discovery: standart probe'lar, ARP va ND ustuvorligi, -sn/-Pn tushunchalari, ICMP echo va TCP ACK ping cheklovlari, proxy ARP ogohlantirishi"
  - id: rfc-826
    note: "ARP: protokol manzilidan 48 bitli Ethernet manziliga o'tish"
  - id: rfc-792
    note: "Echo va Echo Reply xabarlari"
  - id: attack-t1018
    note: "T1018 Remote System Discovery: tavsif va aniqlash strategiyasi"
quiz:
  - q: "Ofis segmentida ICMP sweep 0 ta tirik host, ARP sweep 5 ta topdi. Eng ehtimolli izoh?"
    options:
      - "ICMP sweep bo'sh turgan boshqa segmentni skanerlagan bo'lishi kerak"
      - "Host firewall echo'ni to'sadi, ARP'ga esa javob berish majburiy"
      - "ARP keshi eski yozuvlardan mavjud bo'lmagan host'larni qaytargan"
      - "Router ARP so'rovini boshqa segmentga uzatib, o'zi javob yig'gan"
    answer: 1
    explain: "Bir segmentda qo'shni paket yubora olishi uchun MAC manzilini bilishi shart, shuning uchun IP ishlatayotgan qurilma ARP so'roviga javob beradi. ICMP echo esa filtrlanishi mumkin."
  - q: "Internetdan `198.51.100.0/26` discovery 5 ta host topdi, mijoz inventarida 6 ta. Oltinchi host haqida nima deyish mumkin?"
    options:
      - "U o'chirilgan, chunki discovery probe'lariga javob bermadi"
      - "Inventar xato: topilmagan host'ni ro'yxatdan olib tashlash kerak"
      - "Tirik bo'lishi mumkin, alohida port skan bilan tekshirish kerak"
      - "U scope'dan tashqarida, shuning uchun discovery uni ko'rsatmadi"
    answer: 2
    explain: "Javobsizlik yo'qlik isboti emas. Laboratoriyada `dev-panel` ping, 443 va 80 ga javob bermaydi, lekin 22 va 8443 ochiq."
  - q: "Internetdan TCP ACK ping 80 portga hech bir host'dan javob olmadi. Nima uchun bu mumkin?"
    options:
      - "Javob yo'qligi barcha host'lar o'chirilganini isbotlaydi"
      - "ACK paketi UDP kabi tasdiqsiz, hostlar unga javob bermaydi"
      - "80 port yopiq bo'lsa, host kelgan ACK'ga umuman javob qaytarmaydi"
      - "Holatli firewall ulanishga aloqasi yo'q ACK'ni tashlaydi"
    answer: 3
    explain: "ACK ping holatsiz filtrlarda foydali: ular faqat kiruvchi SYN'ni to'sadi. Holatli firewall ulanishlar jadvalida yo'q ACK'ni o'tkazmaydi."
  - q: "`10.20.20.0/24` serverlar segmentini ofisdan ARP bilan discovery qilib bo'ladimi?"
    options:
      - "Yo'q: ARP faqat o'z segmentida ishlaydi"
      - "Ha: router ARP broadcast'ni uzatib beradi"
      - "Ha: faqat probe tezligi pasaytirilsa bo'ldi"
      - "Ha: ARP so'rovi UDP ichida yuborilsa bo'ladi"
    answer: 0
    explain: "ARP link qatlamidagi broadcast. Boshqa segment uchun ICMP yoki TCP probe kerak."
  - q: "Discovery'ni o'tkazib yuborib har manzilni port skan qilish qarorining narxi nima?"
    options:
      - "Narxi yo'q: skaner bo'sh manzillarni o'zi darhol tashlab ketadi"
      - "Vaqt va paket ko'p ketadi, lekin jim tirik host o'tib ketmaydi"
      - "Natija aniqligi kamayadi: jim turgan host'lar ko'proq yo'qoladi"
      - "Texnik jihatdan faqat ichki tarmoqda, ARP bilan birga mumkin"
    answer: 1
    explain: "Bu trade-off: tor blokda (tashqi /26) to'liq tekshiruv arzon, /16 da juda qimmat. Qaror blok hajmi va RoE oynasiga qarab qilinadi."
  - q: "Proxy ARP yoqilgan tarmoqda ARP discovery qanday aldashi mumkin?"
    options:
      - "Router ARP so'rovlarini yutib yuborib, hech bir host javob bermaydi"
      - "Faqat Linux host'lar javob berib, boshqa tizimlar ko'rinmay qoladi"
      - "Router begona manzillarga ham javob berib, hammasi tirikdek ko'rinadi"
      - "Skan sezilarli sekinlashadi, lekin topilgan host'lar ro'yxati o'zgarmaydi"
    answer: 2
    explain: "Nmap hujjati shu holatni ogohlantiradi: proxy ARP'li router har so'rovga javob berishi mumkin. Natija boshqa usul bilan tekshiriladi."
task:
  title: "Discovery natijasini inventar bilan solishtirish"
  prompt: |
    `reconcile(inventory, found)` funksiyasini yozing. `inventory` mijoz bergan IP ro'yxati, `found` discovery topgan IP ro'yxati.

    Natija: `{ unconfirmed, unknown }`, ikkalasi ham saralangan massiv:

    - `unconfirmed`: inventarda bor, discovery topmagan (bu "o'chiq" degani emas);
    - `unknown`: topilgan, inventarda yo'q (hisobga olinmagan aktiv).

    Takroriy manzillar bir marta chiqadi. Starter ikkinchi ro'yxatni doim bo'sh qaytaradi.
  lang: ts
  starter: |
    function reconcile(inventory: string[], found: string[]) {
      // TODO: ikki yo'nalishda solishtiring, takrorlarni olib tashlang
      return { unconfirmed: inventory.filter((ip) => !found.includes(ip)), unknown: [] as string[] };
    }

    const lab = pt.lab();
    const found = lab.net.discover("198.51.100.0/26").up.map((h: any) => h.ip);
    console.log(JSON.stringify(reconcile(["198.51.100.10", "198.51.100.40"], found)));
  solution: |
    function reconcile(inventory: string[], found: string[]) {
      const inv = new Set(inventory);
      const seen = new Set(found);
      return {
        unconfirmed: [...inv].filter((ip) => !seen.has(ip)).sort(),
        unknown: [...seen].filter((ip) => !inv.has(ip)).sort(),
      };
    }

    const lab = pt.lab();
    const found = lab.net.discover("198.51.100.0/26").up.map((h: any) => h.ip);
    console.log(JSON.stringify(reconcile(["198.51.100.10", "198.51.100.40"], found)));
  solutionNotes: |
    - `Set` takrorlarni olib tashlaydi va qidiruvni tezlashtiradi.
    - Ikki yo'nalish ikki xil xulosa: birinchisi qo'shimcha tekshiruv, ikkinchisi inventar topilmasi.
    - Saralash hisobotni takrorlanuvchi qiladi; bu yerda bir xil uzunlikdagi oktetlar uchun satr tartibi yetarli, umumiy holda IP'ni songa aylantirib saralang.
  checklist:
    - "inventarda bor, topilmagan manzil unconfirmed"
    - "topilgan, inventarda yo'q manzil unknown"
    - "takrorlar bir marta"
    - "natija saralangan"
---

## Muammo

Avtopark tashqi manzil bloki `198.51.100.0/26`: 64 ta manzil. Pentester vaqtni tejash uchun avval "tirik host'larni" aniqlaydi va faqat ularni skanerlaydi. Hisobot topshirilgach, Dilshod Rahimov so'raydi: "Dasturchilar paneli turgan server qani?" U hisobotda yo'q. Server ishlab turibdi, internetdan ikki porti ochiq, lekin ping'ga va sinov portlariga javob bermagani uchun "o'lik" deb tashlab yuborilgan.

Bu skanlashdagi eng qimmat false negative turi: butun host yo'qoladi va natijada xatoga ishora qiluvchi hech narsa qolmaydi. Bo'sh qator ko'rinmaydi. Ichki testda ham shunday: ping sweep bo'sh natija beradi, mutaxassis "segmentda hech narsa yo'q" deydi, holbuki u yerda ofis kompyuterlari va domain controller turibdi. Discovery usulini tanlash uchun har biri nimani ko'rmasligini bilish kerak.

## Asosiy g'oya

### Discovery nima

Host discovery manzillar oralig'idan javob beradiganlarni ajratadi. Katta va siyrak tarmoqlarda (xususiy `10.0.0.0/8` da 16 millionga yaqin manzil) har manzilning har portini skanerlash amalda imkonsiz. Lekin discovery natijasi "tirik" va "javob bermadi" degan ikki toifa, "tirik" va "o'lik" emas.

### Usullar

**ARP (o'z segmentida).** RFC 826: IP manzili ma'lum qo'shnining 48 bitli Ethernet manzilini topish protokoli (Networking kursining 10-darsi). Segmentdagi qurilma IP orqali gaplashishi uchun ARP'ga javob berishi shart, shuning uchun host firewall buni odatda to'smaydi. Cheklovi: router ARP'ni uzatmaydi, ya'ni faqat o'z segmentingiz.

**ICMP echo.** Type 8 so'rov, type 0 javob (RFC 792, Networking kursining 21-darsi). Oddiy va tez, lekin ko'p host va firewall uni to'sadi.

**TCP SYN ping.** Ma'lum portga (masalan 443) `SYN`. Javob `SYN, ACK` ham, `RST` ham bo'lsa, host tirik: port holati bu yerda ahamiyatsiz.

**TCP ACK ping.** Yolg'iz `ACK`. Tirik host `RST` qaytaradi. Faqat kiruvchi `SYN` ni to'sadigan holatsiz filtrlardan o'tadi; holatli firewall tashlaydi.

Nmap Reference Guide bo'yicha huquqli foydalanuvchi uchun standart to'plam: ICMP echo, 443 ga TCP SYN, 80 ga TCP ACK va ICMP timestamp so'rovi. Lokal Ethernet segmentida esa ARP (IPv6 uchun Neighbor Discovery, 27-dars) ishlatiladi. Laboratoriya modeli shu to'plamning soddalashtirilgani: timestamp yo'q.

## Chuqurroq: ko'r joylar va tanlov

| Usul | Qachon ishlaydi | Nimani ko'rmaydi |
|---|---|---|
| ARP | o'z segmenti | boshqa segmentlar |
| ICMP echo | echo ruxsat etilgan yo'l | echo'ni to'sgan host va perimetr |
| TCP SYN ping | portga yo'l ochiq | shu portni DROP qiladigan host |
| TCP ACK ping | holatsiz filtr | holatli firewall ortidagi host |

**Usullarni birlashtirish.** Har biri boshqa ko'r joyga ega, shuning uchun bir nechta probe bitta usuldan ko'proq topadi. Lekin hammasi ham to'liqlik kafolati bermaydi: ro'yxatda yo'q portgina ochiq host baribir o'tib ketadi.

**Discovery'siz skan.** "Har manzil tirik" deb hisoblab to'liq port skan qilish mumkin (Nmap'da bu g'oya `-Pn` deb ataladi). False negative kamayadi, narxi bo'sh manzillarga ketgan paket va vaqt. /26 uchun arzon, /16 uchun juda qimmat.

**Teskari xato.** Proxy ARP yoqilgan router hamma so'rovga javob berib, barcha manzilni tirik ko'rsatishi mumkin; ayrim firewall'lar bo'sh manzil nomidan `RST` qaytaradi. Shubhali "hammasi tirik" natijasi boshqa usul bilan tekshiriladi.

**Skansiz manbalar.** Ruxsatli baholashda eng ishonchli ro'yxat mijozning o'zida: CMDB, DHCP lease'lari, switch'ning MAC jadvali, cloud akkauntdagi manzillar, DNS zonasi. Discovery inventar o'rnini bosmaydi, uni tekshiradi (15-dars).

### Javobni qanday o'qish kerak

Discovery'da port holati emas, javobning o'zi muhim. `RST` port yopiqligini bildiradi, lekin shu bilan birga manzilda kimdir borligini isbotlaydi. ICMP "host unreachable" esa oxirgi router manzilga yeta olmaganini aytadi. Administrativ taqiq xabari (type 3 code 13) host haqida hech narsa demaydi: uni yo'ldagi filtr yuborgan.

Bir manzil uchun natijalarni uch toifada saqlash qulay:

1. **Tasdiqlangan tirik:** nishonning o'zidan javob bor. Qaysi probe'ga qanday javob kelgani yoziladi.
2. **Boshqa dalil bor:** probe'ga javob yo'q, lekin DNS yozuvi, sertifikat jurnali (11-dars) yoki mijoz inventari shu manzilda xizmat borligini ko'rsatadi. Bunday manzil albatta to'liq skan qilinadi.
3. **Dalil yo'q:** hech qaysi manbada iz yo'q. Past ustuvorlik, lekin "yo'q" deb yozilmaydi.

Laboratoriyadagi `dev-panel` ikkinchi toifada: 2-modulda uning nomi ochiq manbalardan topiladi, discovery esa jim. Razvedka natijasi (17-dars) skan rejasiga kirishining sababi shu: passiv manbalar discovery'ning ko'r joyini yopadi.

### Vaqt hisobi

Bo'sh manzil "tekin" emas: unga ham probe va qayta yuborish ketadi. `/24` da 256 manzil, `/16` da 65536 manzil bor, har manzilga bir nechta usul va har biriga ikki paket. Soniyasiga 100 paket bilan `/16` ni to'rt usulda tekshirish 65536 x 4 x 2 / 100, ya'ni bir soatdan ko'p vaqt oladi, bu hali port skani emas. RoE'da tezlik chegarasi bo'lsa, shu hisob oldindan qilinadi va oyna bilan solishtiriladi.

## Misol: kim javob beradi

> **Ta'lim maqsadida.** Host discovery (ping va ARP sweep) faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tarmoqda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Internetdan

```pt run
const sets: [string, string[] | undefined][] = [
  ["hammasi", undefined], ["icmp", ["icmp"]], ["syn:443", ["tcp-syn:443"]], ["ack:80", ["tcp-ack:80"]],
];
for (const [name, methods] of sets) {
  const d = pt.lab().net.discover("198.51.100.0/26", methods ? { methods } : {});
  const hosts = d.up.map((h: any) => h.host.split(".")[0]).join(" ");
  console.log(name.padEnd(8), `${d.up.length} host, ${d.packets} paket:`, hosts);
}
```

```text
hammasi  5 host, 381 paket: www api mail vpn ns1
icmp     3 host, 125 paket: www mail ns1
syn:443  3 host, 128 paket: www api vpn
ack:80   0 host, 128 paket: 
```

Har usul boshqa to'plam ko'radi. ICMP `api` va `vpn` ni topmaydi (perimetr ularga ping'ni o'tkazmaydi), SYN 443 esa `mail` va `ns1` ni ko'rmaydi. ACK holatli perimetrda umuman javobsiz. Birgalikda 5 host, ammo `dev-panel` hech birida yo'q: u ping'ga javob bermaydi va 443 hamda 80 portlarida xizmati yo'q.

```pt run
for (const skipDiscovery of [false, true]) {
  const res = pt.lab().net.scan("198.51.100.0/26", { ports: "top100", skipDiscovery });
  const hidden = res.hosts.some((h: any) => h.host === "dev-panel.avtopark.test");
  console.log(skipDiscovery ? "discovery'siz " : "discovery bilan", `${res.hosts.length} host, ${res.packets} paket, ${res.duration}, dev-panel: ${hidden ? "bor" : "yo'q"}`);
}
```

```text
discovery bilan 5 host, 1377 paket, 13.77 s, dev-panel: yo'q
discovery'siz  6 host, 12796 paket, 2 daq 8 s, dev-panel: bor
```

To'liq tekshiruv to'qqiz baravarcha ko'p paket va vaqt oldi, ammo unutilgan server topildi. 64 manzillik blok uchun bu narx arzon.

### Ofis segmentida

```pt run
const lab = pt.lab();
const corp = lab.net.from("corp");
for (const methods of [["arp"], ["icmp"], ["tcp-syn:445"]]) {
  const d = corp.discover("10.20.10.0/24", { methods });
  console.log(methods[0].padEnd(12), `${d.up.length} host`);
}
pt.table(lab.net.noise().alerts.map((a: any) => ({ sensor: a.source, qoida: a.rule, xabar: a.message })));
```

```text
arp          5 host
icmp         0 host
tcp-syn:445  5 host
 sensor | qoida      | xabar
--------+------------+--------------------------------------------------------------
 edr    | host-sweep | 10.20.10.200: 5 ta host'ga arp so'rovi, 1 daq 0 s oynada
 edr    | host-sweep | 10.20.10.200: 5 ta host'ga icmp so'rovi, 1 daq 0 s oynada
 edr    | host-sweep | 10.20.10.200: 5 ta host'ga tcp/445 so'rovi, 1 daq 0 s oynada
```

ARP beshta qurilmani topdi, ICMP bittasini ham ko'rmadi (modeldagi Windows host'lar echo'ga javob bermaydi), 445 portiga SYN yana beshtasini topdi. Uchala urinish ham himoyachida `host-sweep` alert'i bo'ldi. Sensor `edr`: bir segment ichidagi trafik firewall'dan o'tmaydi, uni faqat host'dagi agent yoki switch darajasidagi kuzatuv ko'radi. Faqat perimetr logiga qaraydigan SOC bu sweep'ni ko'rmaydi.

### Mashq: inventar bilan solishtirish

Discovery natijasi mijoz ro'yxati bilan solishtirilmaguncha yarim ish. Starter faqat bir yo'nalishni ko'radi: hisobga olinmagan qurilmalarni yo'qotadi.

```pt run
function reconcile(inventory: string[], found: string[]) {
  // TODO: ikki yo'nalishda solishtiring, takrorlarni olib tashlang
  return { unconfirmed: inventory.filter((ip) => !found.includes(ip)), unknown: [] as string[] };
}

const lab = pt.lab();
const found = lab.net.discover("198.51.100.0/26").up.map((h: any) => h.ip);
console.log(JSON.stringify(reconcile(["198.51.100.10", "198.51.100.40"], found)));
```

```pt test
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
check("topilmagan manzil unconfirmed", () => eq(reconcile(["10.20.10.10", "10.20.10.99"], ["10.20.10.10"]).unconfirmed, ["10.20.10.99"]));
check("begona manzil unknown", () => eq(reconcile(["10.20.10.10"], ["10.20.10.20", "10.20.10.10"]).unknown, ["10.20.10.20"]));
check("takrorlar bir marta", () => eq(reconcile(["10.20.10.30", "10.20.10.30"], ["10.20.10.40", "10.20.10.40"]), { unconfirmed: ["10.20.10.30"], unknown: ["10.20.10.40"] }));
check("natija saralangan", () => eq(reconcile(["10.20.10.22", "10.20.10.11"], []).unconfirmed, ["10.20.10.11", "10.20.10.22"]));
check("to'liq mos bo'lsa ikkalasi bo'sh", () => eq(reconcile(["10.20.10.10"], ["10.20.10.10"]), { unconfirmed: [], unknown: [] }));
```

### Cloud va virtual muhit

Cloud akkauntda discovery ko'pincha kerak emas: manzillar ro'yxati provayder API'sida tayyor, security group qoidalari esa javob bermaydigan instance'larni ham tushuntiradi. U yerda ping sweep natijasi ro'yxatdan kam chiqsa, bu odatda qoida ta'siri. Virtual va konteyner tarmoqlarida ARP xatti-harakati ham jismoniy segmentdan farq qilishi mumkin, shuning uchun "ARP hammasini ko'radi" taxminini muhit turini bilmasdan qo'llamang. Cloud inventari 65-71 darslarda alohida ko'riladi.

## Qachon qo'llamaslik kerak

**Discovery natijasini inventar deb topshirmang.** Javob bermagan manzil haqida faqat shu yozilishi mumkin: javob olinmadi.

**Katta blokni o'ylamasdan discovery'siz skanerlamang.** `/16` da yuz minglab probe oynani tugatadi va tarmoqni yuklaydi. Avval mijoz ma'lumoti bilan toraytiring.

**Scope chegarasini blok bo'yicha tekshiring.** `/24` ichida mijozniki bo'lmagan manzil bo'lishi mumkin (hosting, uchinchi tomon). Blok RoE'da yozilgani bilan solishtiriladi, `exclude` ro'yxati ustun turadi.

**Ishlab chiqarish segmentida tezlikni oshirmang.** ARP broadcast segmentdagi har qurilmaga yetadi; GPS telemetriya kabi uzluksiz xizmatlar yaqinida past tezlik va kelishilgan oyna kerak.

## Himoyachi nuqtai nazaridan

MITRE ATT&CK'da boshqa tizimlar ro'yxatini olishga urinish **T1018 Remote System Discovery** (Discovery taktikasi). Aniqlash strategiyasi ketma-ket `ping`, `arp`, `traceroute` kabi vositalar ishlatilishini va jarayon hamda tarmoq hodisalarini bog'lashni taklif qiladi.

Amaliy signallar:

- bitta manbadan qisqa vaqtda ko'p manzilga ARP so'rovi (switch yoki host sensori);
- ko'p manzilga ICMP yoki bitta portga `SYN`;
- mavjud bo'lmagan manzillarga urinishlar: normal mijoz ularni bilmaydi.

Tarmoqni mustahkamlashda ping'ni hamma joyda bloklash asosiy chora emas: u diagnostikani qiyinlashtiradi, TCP probe'ga esa to'sqinlik qilmaydi. Segmentatsiya (ofisdan serverlarga faqat kerakli yo'llar) va markazlashgan log kuchliroq. Hisobotga ishlatilgan usullar, topilgan va tasdiqlanmagan manzillar, inventarda yo'q aktivlar alohida yoziladi.

**Yangi qurilma signali.** Discovery'ning himoya tomondagi egizagi: tarmoqda paydo bo'lgan, inventarda yo'q qurilmani avtomatik aniqlash. DHCP server yozuvlari, switch'ning MAC jadvali va ARP jadvali bunga yetarli manba. Yangi MAC manzil ko'rilganda egasi so'raladi. Bu nazorat ruxsatsiz ulangan qurilmani ham, hujjatsiz ko'tarilgan test serverini ham ushlaydi, va keyingi pentest'da `unknown` ro'yxati qisqaradi.

## Xulosa

- Javobsizlik yo'qlik isboti emas: host "tasdiqlanmagan", "o'lik" emas.
- ARP o'z segmentida eng ishonchli; ICMP, SYN va ACK ping'larning har birida ko'r joy bor.
- Kichik blokda discovery'siz to'liq skan unutilgan serverni topadi.
- Natija mijoz inventari bilan ikki yo'nalishda solishtiriladi.
- Ichki sweep perimetrda ko'rinmaydi: host yoki switch darajasidagi sensor kerak.
