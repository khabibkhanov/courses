---
n: 30
slug: link-state
title: "Link state: Dijkstra va OSPF"
summary: "Distance vector o'rniga har router butun tarmoq xaritasini oladi: LSA, flooding va LSDB, Dijkstra algoritmi qadamma-qadam, OSPF (IP protokol 89, Hello, qo'shni holatlari, DR, area 0, link narxi va reference bandwidth). Laboratoriyada haqiqiy ushlangan OSPF Hello paketi bayt-bayt o'qiladi, Dijkstra qadamlari jadvalda ko'rsatiladi, simulyatorda LSA flooding, SPF va link uzilishidan keyingi qayta hisoblash ishga tushiriladi, natija route() bilan o'rnatilib ping bilan tekshiriladi va o'quvchi SPF funksiyasini yozadi."
duration: 50
sources:
  - id: rfc2328
    note: "2.1.2 link narxi (cost) administrator tomonidan belgilanadi, 3.1 backbone area 0, 4.3 IP protokol 89 va paket turlari, 10.1 qo'shni holatlari, Appendix B (MaxAge 1 soat, LSRefreshTime 30 daqiqa, AllSPFRouters 224.0.0.5, AllDRouters 224.0.0.6), Appendix C (HelloInterval va RouterDeadInterval bir xil bo'lishi kerak)"
  - id: dijkstra1959
    note: "Eng qisqa yo'l algoritmi: manfiy bo'lmagan narxli grafda tugunlarni narxi o'sish tartibida tugallash"
  - id: kurose
    note: "Link-state routing algoritmi (Dijkstra) va OSPF, distance vector bilan taqqoslash (fon sifatida)"
quiz:
  - q: "R1 va R2 qo'shni, ikkalasi ham tarmoq xaritasi (LSDB) bir xil. R1-R2 link'i orqali ketuvchi yo'l uzilganda link state nega count-to-infinity'ga tushmaydi?"
    options:
      - "Link state router'lari yo'l narxini 16 bilan cheklaydi va sanashni to'xtatadi"
      - "OSPF Hello paketlari tarmoqdagi loop'ni darhol aniqlab, yo'lni o'chiradi"
      - "Har router LSA'lardan olingan xaritada yo'lni o'zi hisoblaydi"
      - "Link state uzilishdan keyin 180 soniya kutib, eski yo'llarni tashlaydi"
    answer: 2
    explain: "Count-to-infinity distance vector'ning qo'shnining hisoblangan narxiga ishonishidan keladi. Link state'da boshlang'ich ma'lumot tarqatiladi, natijani har kim mustaqil hisoblaydi. 16 chegarasi va 180 soniya RIP xususiyatlari, Hello esa qo'shnini aniqlaydi, loop'ni emas."
  - q: "Ikki router bir Ethernet segmentida, lekin OSPF qo'shniligi Full'ga chiqmayapti. Ulardan birida dead interval 40, ikkinchisida 120. Nima sabab?"
    options:
      - "Hello va dead interval segmentdagi router'larda bir xil bo'lishi shart"
      - "OSPF segmentda 40 soniyalik dead interval'dan boshqa qiymatni qabul qilmaydi"
      - "Dead interval ikki baravardan ko'p farq qilsa, o'rtacha qiymat hisoblanmaydi"
      - "Router ID'lar bir xil bo'lib qolgan: dead interval farqi qo'shnilikka ta'sir qilmaydi"
    answer: 0
    explain: "RFC 2328 (Appendix C) shu qiymatlar bir xil bo'lishini talab qiladi, ular Hello'da e'lon qilinadi va mos kelmasa paket qabul qilinmaydi. Qiymatlar o'zgartirilishi mumkin, o'rtacha olinmaydi va router ID har router'da noyob bo'lishi kerak."
  - q: "Magistral tarmoqda 1 Gbit/s, 10 Gbit/s va 100 Mbit/s link'lar bor, `auto-cost reference-bandwidth` default (100 Mbit/s). Nima bo'ladi?"
    options:
      - "10 Gbit/s link narxi 0 bo'lib qoladi va OSPF bunday link'ni SPF'dan chiqaradi"
      - "100 Mbit/s link juda sekin deb belgilanadi va OSPF uni avtomatik e'tiborsiz qoldiradi"
      - "Default holatda OSPF narxni hop sonidan hisoblaydi, tezlik farqi ta'sir qilmaydi"
      - "Uchala link ham narx 1 oladi va OSPF ularni tezlik farqiga qaramay teng deb hisoblaydi"
    answer: 3
    explain: "100 Mbit/s va undan tez link'lar narx 1 ga tushadi, farq yo'qoladi. Reference bandwidth'ni oshirib ajratib olinadi, lekin u butun domenda bir xil bo'lishi shart. Narx 0 bo'lmaydi, sekin link'lar tashlanmaydi, narx hop soni emas."
  - q: "Router sequence raqami 12 bo'lgan R5 LSA'sini LSDB'da saqlayapti. Unga sequence raqami 11 bo'lgan R5 LSA'si keldi. Nima qiladi?"
    options:
      - "Kech kelganini yangi deb, 12 o'rniga yozadi va qayta tarqatadi"
      - "Eski nusxa deb, LSDB'dagi 12-raqamli LSA'ni o'zgartirmay saqlaydi"
      - "Ikkalasini ham saqlab, SPF'ni har biri uchun alohida ishlatadi"
      - "Yuboruvchini nosoz deb, qo'shnilar ro'yxatidan darhol o'chiradi"
    answer: 1
    explain: "Sequence raqami LSA nusxalarining yangiligini ko'rsatadi: eski yoki takroriy nusxa tashlanadi (laboratoriyadagi flooding shu qoida bilan tugaydi, aks holda xabarlar cheksiz aylanardi). Almashtirish faqat yangisi uchun, SPF esa LSDB o'zgarganda bir marta hisoblanadi."
  - q: "Bitta Ethernet segmentida 10 ta OSPF router bor. Designated Router nima uchun kerak?"
    options:
      - "DR boshqalardan tezroq SPF hisoblab, tayyor marshrutlarni hammaga yuboradi"
      - "DR segmentdagi yagona router bo'lib, marshrutlarni jadvalga o'zi yozadi"
      - "Adjacency'lar sonini kamaytiradi: router'lar DR va BDR bilan bog'lanadi"
      - "DR uzilgan link'larni kuzatib, ularni zaxira yo'l orqali qayta ulab beradi"
    answer: 2
    explain: "N(N-1)/2 adjacency va ularning ustidagi flooding trafigi segment kattalashgan sari tez o'sadi. DR/BDR bu sonni kamaytiradi. Har router SPF'ni o'zi hisoblaydi, marshrutlarni o'zi o'rnatadi, DR link'lar bilan ish qilmaydi."
  - q: "Dijkstra'ning har qadamida qaysi tugun 'tugallandi' deb belgilanadi?"
    options:
      - "Tugallanmagan tugunlar ichida eng kichik tentative narxlisi"
      - "Tugallanmagan tugunlar ichida eng ko'p qo'shnisi borligi"
      - "Tugallanmagan tugunlar ichida alifbo bo'yicha navbatdagisi"
      - "Tugallanmagan tugunlar ichida ildizdan eng ko'p hop uzoqdagisi"
    answer: 0
    explain: "Manfiy bo'lmagan narxlarda eng kichik tentative narxli tugunga boshqa tugallanmagan tugun orqali arzonroq yo'l topilmaydi, shuning uchun uning narxi qat'iy. Qo'shnilar soni, nom va hop soni bu qarorga ta'sir qilmaydi (nom faqat teng narxda tie-break uchun)."
task:
  title: "Shortest path first"
  prompt: |
    `spf(graph, root)` funksiyasini yozing: `root` dan har yetib boriladigan tugunga eng arzon narx va yo'lning birinchi hop'i (next hop) topiladi.

    - `graph` simmetrik: `graph[a][b]` - a va b orasidagi link narxi (musbat).
    - Natija: `{ [tugun]: { cost, nextHop } }`. Ildizning o'zi va yetib bo'lmaydigan tugunlar natijada yo'q.
    - Narx teng bo'lgan bir nechta yo'l bo'lsa, nomi (satr taqqoslashi bo'yicha) eng kichik `nextHop` tanlansin.

    Testlar kichik graflar va Floyd-Warshall bilan tekshirilgan katta graf bilan natijani solishtiradi.
  lang: ts
  starter: |
    type Graph = Record<string, Record<string, number>>; // simmetrik: graph[a][b] === graph[b][a]
    type Route = { cost: number; nextHop: string };

    // Dijkstra: root'dan hamma yetib boriladigan tugunga eng arzon narx va birinchi hop.
    // Narx teng bo'lsa, nomi alifbo bo'yicha eng kichik nextHop tanlansin.
    // Natijada root o'zi va yetib bo'lmaydigan tugunlar bo'lmasin.
    function spf(graph: Graph, root: string): Record<string, Route> {
      // TODO: tentative narxlar, tugallangan tugunlar va birinchi hop'ni yuritib boring.
      const out: Record<string, Route> = {};
      for (const [n, c] of Object.entries(graph[root] ?? {})) out[n] = { cost: c, nextHop: n };
      return out;
    }

    const g: Graph = {
      A: { B: 1, C: 4 },
      B: { A: 1, C: 1, D: 5 },
      C: { A: 4, B: 1, D: 1 },
      D: { B: 5, C: 1 },
    };
    console.log(spf(g, "A"));
  solution: |
    type Graph = Record<string, Record<string, number>>; // simmetrik: graph[a][b] === graph[b][a]
    type Route = { cost: number; nextHop: string };

    // Dijkstra: root'dan hamma yetib boriladigan tugunga eng arzon narx va birinchi hop.
    // Narx teng bo'lsa, nomi alifbo bo'yicha eng kichik nextHop tanlansin.
    // Natijada root o'zi va yetib bo'lmaydigan tugunlar bo'lmasin.
    function spf(graph: Graph, root: string): Record<string, Route> {
      const dist: Record<string, number> = { [root]: 0 };
      const first: Record<string, string> = {};
      const done = new Set<string>();
      while (true) {
        let u: string | undefined;
        for (const n of Object.keys(dist))
          if (!done.has(n) && (u === undefined || dist[n] < dist[u] || (dist[n] === dist[u] && n < u))) u = n;
        if (u === undefined) break;
        done.add(u);
        for (const [v, c] of Object.entries(graph[u] ?? {})) {
          if (done.has(v)) continue;
          const nd = dist[u] + c, nh = u === root ? v : first[u];
          if (!(v in dist) || nd < dist[v] || (nd === dist[v] && nh < first[v])) { dist[v] = nd; first[v] = nh; }
        }
      }
      const out: Record<string, Route> = {};
      for (const n of Object.keys(dist)) if (n !== root) out[n] = { cost: dist[n], nextHop: first[n] };
      return out;
    }

    const g: Graph = {
      A: { B: 1, C: 4 },
      B: { A: 1, C: 1, D: 5 },
      C: { A: 4, B: 1, D: 1 },
      D: { B: 5, C: 1 },
    };
    console.log(spf(g, "A"));
  solutionNotes: |
    - `dist` faqat topilgan tugunlarni saqlaydi, shuning uchun yetib bo'lmaydigan tugun hech qachon tanlanmaydi va natijaga tushmaydi (ichki sikl `dist` bo'sh qolganda tugaydi).
    - Har qadam: tugallanmagan tugunlardan eng kichik `dist` (teng bo'lsa nomi kichigi). Manfiy bo'lmagan narxlarda bunday tugunning narxi qat'iy.
    - Birinchi hop: ildizning qo'shnisi uchun uning o'zi, boshqalar uchun tanlangan `u` ning birinchi hop'i. Teng narxda kichik nomli birinchi hop g'olib, shuning uchun natija kiritish tartibiga bog'liq emas.
    - Tie-break to'g'ri ishlashi uchun `first[v]` tugallanguncha yangilanishi mumkin: tugun faqat `done` bo'lgandan keyin o'zgarmaydi.
  checklist:
    - "Ildiz narxi 0, boshqalar topilgunga qadar yo'q"
    - "Har qadamda eng kichik tentative narxli tugunlangan tugun tanlanadi"
    - "Qo'shni narxi yaxshilansa narx va birinchi hop yangilanadi"
    - "Narx teng bo'lsa kichik nomli nextHop tanlanadi"
    - "Ildiz va yetib bo'lmaydigan tugunlar natijada yo'q"
---

## Muammo

Kompaniya tarmog'ida o'nlab router bor va RIP bilan ishlaydi. Magistral link uzilganda ba'zi filiallar bir necha daqiqa yetib bo'lmaydigan bo'lib qoladi, paketlar loop'da aylanadi. Bundan tashqari, hamma yo'llar "hop soni" bo'yicha tanlanadi: 1 Gbit/s ikki hop 10 Mbit/s bitta hop'dan yomon hisoblanadi. 15 hop chegarasi ham muammo bo'lib qoldi. Bu muammolar distance vector g'oyasining o'zidan chiqadi (29-dars): router faqat qo'shnisining gapiga ishonadi, aslida tarmoq qanday tuzilganini ko'rmaydi.

Muqobil yondashuv: har router butun tarmoq xaritasini (kim kim bilan ulangan, link narxi qancha) oladi va eng qisqa yo'llarni o'zi hisoblaydi. Bu **link state** yondashuvi va uning eng keng tarqalgan protokoli **OSPF**. Sodda aytganda, yangilikni "birinchi bo'lib eshitgan qo'shnidan" emas, "to'g'ridan-to'g'ri manbadan" olish.

## Asosiy g'oya

Link state protokoli uch bosqichdan iborat:

1. **Qo'shnilarni topish.** Router har link'da Hello paketlari yuboradi va qo'shnilarni o'rganadi.
2. **Flooding.** Har router o'zining link'lari haqidagi ma'lumotni (**LSA**, link state advertisement: "men R2 ga 1 narx bilan, R4 ga 50 narx bilan ulanganman") butun tarmoqqa tarqatadi. Har router olgan LSA'larni **LSDB**'da (link state database) saqlaydi. Barqaror holatda hamma router'ning LSDB'si bir xil.
3. **SPF hisoblash.** Har router LSDB'dan graf yasaydi va o'zini ildiz qilib Dijkstra algoritmini ishga tushiradi. Natija: har manzilga eng arzon yo'l va uning birinchi hop'i. Shu birinchi hop marshrut jadvaliga tushadi.

Muhim farq distance vector bilan: bu yerda router'lar bir-biriga "natija" emas, "boshlang'ich ma'lumot" (link'lar) yuboradi. Natijani har kim mustaqil hisoblaydi, shuning uchun bir-birining xatosiga ishonish yo'q va count-to-infinity yo'q. Narxi: har router butun grafni xotirada saqlaydi va uzilishda qayta hisoblaydi.

### Dijkstra algoritmi

**Dijkstra algoritmi** (E. Dijkstra, 1959, "A note on two problems in connexion with graphs") ildizdan hamma tugunga eng arzon yo'lni topadi, shartlari: link narxlari manfiy emas. Qadamlari:

1. Ildizga narx 0, boshqalarga cheksizlik (tentative narx) beriladi.
2. Hali tanlanmagan tugunlar ichida eng kichik tentative narxlisi tanlanadi va "tugallandi" deb belgilanadi. Uning narxi endi o'zgarmaydi.
3. Uning har qo'shnisi uchun: `tanlangan narx + link narxi` qo'shnining tentative narxidan kichik bo'lsa, yangilanadi va birinchi hop eslab qolinadi.
4. Hamma tugun tugallanguncha 2-qadamga qayting.

Oddiy massiv bilan murakkabligi `O(V^2)`, priority queue bilan `O((V + E) log V)`. Router uchun asosiy qiymat birinchi hop: u jadvalga yoziladi.

### OSPF

OSPF (RFC 2328, versiya 2, IPv4 uchun) IP ustida to'g'ridan-to'g'ri, **89-protokol** raqami bilan ishlaydi (UDP/TCP yo'q). Besh turdagi paket bor: Hello (1), Database Description (2), Link State Request (3), Link State Update (4) va Link State Acknowledgment (5). Hello paketlari multicast `224.0.0.5` (AllSPFRouters) ga yuboriladi. Link narxi (cost) har interfeysda administrator tomonidan sozlanadi (RFC 2328, 2.1.2); qiymat odatda interfeys tezligidan hisoblanadi: FRR'da `auto-cost reference-bandwidth` default 100 Mbit/s: 100 Mbit/s va tezroq link narxi 1, sekinrog'i shunga mutanosib kattaroq.

Tarmoq **area**larga bo'linadi: area 0 (backbone, `0.0.0.0`) markaz, boshqa area'lar u bilan area border router'lar orqali ulanadi (RFC 2328, 3.1). LSA'lar faqat o'z area'si ichida tarqaladi, shuning uchun katta tarmoqda LSDB va SPF hisoblash hajmi cheklanadi.

## Chuqurroq: OSPF qanday ishlaydi

### Hello va qo'shnilar

Har Hello paketida router ID, area ID, tarmoq mask'i, hello interval, dead interval, priority, tanlangan DR/BDR va shu link'da eshitilgan qo'shnilar ro'yxati bor. Ikki router adjacency hosil qilishi uchun mask, area, hello va dead interval **bir xil** bo'lishi kerak (RFC 2328, Appendix C: bu qiymatlar umumiy tarmoqdagi hamma router'larda bir xil bo'lishi shart). Qiymatlarning RFC'dagi namunasi LAN uchun 10 soniya, dead interval hello'ning bir necha baravari (misol sifatida 4): FRR default'i 10 va 40 soniya. Dead interval ichida Hello kelmasa, qo'shni o'lik hisoblanadi: bu OSPF'ning uzilishni sezish tezligi.

Qo'shni holatlari (RFC 2328, 10.1): Down, Attempt, Init, 2-Way, ExStart, Exchange, Loading, Full. Hello'da o'zimizning ID'miz ro'yxatda ko'rinsa 2-Way, so'ng ikki router LSDB'larini almashadi (ExStart, Exchange, Loading) va Full holatiga o'tadi: bu "adjacency". LSA'lar faqat adjacency bo'yicha almashinadi.

### Designated Router

Bitta Ethernet segmentida N router bo'lsa, hammasi bir-biri bilan to'liq adjacency qilsa N(N-1)/2 ta bo'ladi. Shuning uchun broadcast tarmoqlarda **Designated Router** (DR) va zaxira DR (BDR) saylanadi; qolganlar faqat DR va BDR bilan adjacency qiladi, DR esa LSA'larni `224.0.0.6` (AllDRouters) multicast manziliga qabul qiladi va hammaga tarqatadi. Saylov Hello'dagi `priority` va router ID bo'yicha bo'ladi.

### LSA va flooding

LSA headerida yoshi (age), sequence raqami va checksum bor. Yangi sequence raqamli nusxa eskisini almashtiradi; eskisi yoki takrori tashlanadi. Router LSA'ni olganda LSDB'ga yozadi va uni boshqa hamma adjacency'larga qayta yuboradi (kelgan joyiga qaytarmaydi). Flooding ishonchli: har LSA acknowledgment bilan tasdiqlanadi, tasdiq kelmasa qayta yuboriladi. Har router o'z LSA'sini 30 daqiqada (`LSRefreshTime`) qayta e'lon qiladi, 1 soat (`MaxAge`) yetgan LSA LSDB'dan tozalanadi (RFC 2328, Appendix B). Router-LSA (12.4.1) router'ning area ichidagi interfeyslarini (link'larini va narxlarini) tasvirlaydi: aynan shu Dijkstra'ning grafi.

SPF ikki tomonlama tekshiruv qiladi: A "B bilan ulanganman" desa, B ham "A bilan ulanganman" deganida link graf'ga qo'shiladi. Aks holda bir tomonlama (buzilgan) link yo'l bo'lib ketardi. Quyidagi laboratoriya kodi shu tekshiruvni qiladi.

### Teng narxli yo'llar

Ikki yo'lning narxi teng bo'lsa, OSPF ikkalasini ham jadvalga yozishi mumkin (ECMP, 34-dars). Bizning kodimiz bitta yo'lni aniq qoida bo'yicha tanlaydi: alifbo bo'yicha eng kichik next hop. Bu natijani deterministik qiladi.

### Distance vector bilan taqqoslash

| | Distance vector (RIP) | Link state (OSPF) |
|---|---|---|
| Nima almashinadi | jadval (narxlar) | link'lar holati (LSA) |
| Router nimani biladi | qo'shnining gapi | butun area grafi |
| Yaqinlashuv | sekin, count-to-infinity | tez, loop vaqtinchalik |
| Xotira va CPU | kam | LSDB va SPF uchun ko'proq |
| Metric | hop soni (odatda) | link narxi (cost) |

## Misol: link state laboratoriyada

### Haqiqiy OSPF Hello paketi

Quyidagi paketni bu mashinada Python skripti yasadi (`socket.SOCK_RAW`, protokol 89, multicast `224.0.0.5`, TTL 1) va `tcpdump` ushladi. Bu haqiqiy OSPF daemon emas (mashinada FRR yo'q): OSPF header va Hello maydonlari qo'lda yig'ilgan, checksum esa RFC 2328 qoidasi bo'yicha hisoblangan. `tshark` paketni to'g'ri OSPF Hello deb tahlil qildi va checksum'ni `[correct]` deb tasdiqladi.

```bash
ip netns exec l29b tcpdump -i v29b -nn -XX -c1 -w l30.pcap proto 89 &
ip netns exec l29a python3 ospf_hello.py
tcpdump -nn -r l30.pcap
tshark -r l30.pcap -V | sed -n '/Open Shortest Path First/,$p'
```

```text
15:57:59.279683 IP 10.29.0.1 > 224.0.0.5: OSPFv2, Hello, length 48
Open Shortest Path First
    OSPF Header
        Version: 2
        Message Type: Hello Packet (1)
        Packet Length: 48
        Source OSPF Router: 1.1.1.1
        Area ID: 0.0.0.0 (Backbone)
        Checksum: 0xf598 [correct]
        Auth Type: Null (0)
        Auth Data (none): 0000000000000000
    OSPF Hello Packet
        Network Mask: 255.255.255.252
        Hello Interval [sec]: 10
        Options: 0x02, (E) External Routing
        Router Priority: 1
        Router Dead Interval [sec]: 40
        Designated Router: 0.0.0.0
        Backup Designated Router: 0.0.0.0
        Active Neighbor: 2.2.2.2
```

Xuddi shu paketni laboratoriyada o'qiymiz: 24 baytlik OSPF header (versiya, tur, uzunlik, router ID, area ID, checksum, autentifikatsiya turi va 8 bayt auth) va keyin Hello maydonlari.

```net run
const pkt = net.hex(`
  0x0000:  0100 5e00 0005 c655 4e3f de83 0800 4500  ..^....UN?....E.
  0x0010:  0044 0d81 4000 0159 81bd 0a1d 0001 e000  .D..@..Y........
  0x0020:  0005 0201 0030 0101 0101 0000 0000 f598  .....0..........
  0x0030:  0000 0000 0000 0000 0000 ffff fffc 000a  ................
  0x0040:  0201 0000 0028 0000 0000 0000 0000 0202  .....(..........
  0x0050:  0202                                     ..`);
const ip = net.ipv4.decode(net.ethernet.decode(pkt).payload);
console.log(`${ip.src} -> ${ip.dst} protocol=${ip.protocol} ttl=${ip.ttl}`);
const r = new net.Reader(ip.payload);
const h = { version: r.u8(), type: r.u8(), length: r.u16(), routerId: net.ipv4.format(r.u32()), area: net.ipv4.format(r.u32()), checksum: r.u16(), auType: r.u16() };
r.skip(8);
console.log(h);
const hello = { mask: net.ipv4.format(r.u32()), helloInterval: r.u16(), options: r.u8(), priority: r.u8(), deadInterval: r.u32(), dr: net.ipv4.format(r.u32()), bdr: net.ipv4.format(r.u32()), neighbors: [] as string[] };
while (!r.eof) hello.neighbors.push(net.ipv4.format(r.u32()));
console.log(hello);
// checksum: auth maydonisiz butun paket, checksum nolga tenglashtirilgan
const body = ip.payload;
const copy = Uint8Array.from(body); copy[12] = 0; copy[13] = 0;
console.log("hisoblangan checksum:", "0x" + net.checksum(net.concat(copy.slice(0, 16), copy.slice(24))).toString(16));
```

```text
10.29.0.1 -> 224.0.0.5 protocol=89 ttl=1
{
  "version": 2,
  "type": 1,
  "length": 48,
  "routerId": "1.1.1.1",
  "area": "0.0.0.0",
  "checksum": 62872,
  "auType": 0
}
{
  "mask": "255.255.255.252",
  "helloInterval": 10,
  "options": 2,
  "priority": 1,
  "deadInterval": 40,
  "dr": "0.0.0.0",
  "bdr": "0.0.0.0",
  "neighbors": [
    "2.2.2.2"
  ]
}
hisoblangan checksum: 0xf598
```

IP protocol maydoni 89, TTL 1: paket router'dan tashqariga chiqmaydi. `routerId` 1.1.1.1, `area` 0.0.0.0 (backbone), `type` 1 (Hello). Hello'da mask, `helloInterval` 10, `deadInterval` 40 (RFC'dagi bir xil bo'lish talabi shu maydonlarga tegishli), `dr` va `bdr` hali saylanmagan (0.0.0.0), `neighbors` ro'yxatida `2.2.2.2`: yuboruvchi shu qo'shnidan Hello eshitgan, demak u bilan keyingi holatga (2-Way) o'tish mumkin. Oxirgi qatorda checksum'ni qayta hisoblash: header'dagi checksum maydoni nolga tenglashtirilgan, 8 baytlik autentifikatsiya maydoni hisobga olinmagan butun paketdan `net.checksum` aynan `0xf598` beradi.

### Dijkstra qadamlari va narx

Beshta router: zanjir R1-R2-R3-R4-R5 (narx 1) va R1-R4 orasida narx 50 (sekin, masalan sun'iy yo'ldosh). Jadvalda har qadamdan keyingi tentative narx va birinchi hop (`narx/hop`). Pastda interfeys tezligidan OSPF narxini hisoblash: reference bandwidth 100 Mbit/s va 100 Gbit/s uchun.

```net run
const costs: [string, string, number][] = [["R1", "R2", 1], ["R2", "R3", 1], ["R3", "R4", 1], ["R4", "R5", 1], ["R1", "R4", 50]];
const adj: Record<string, Record<string, number>> = {};
for (const [a, b, c] of costs) { (adj[a] ??= {})[b] = c; (adj[b] ??= {})[a] = c; }

// Dijkstra, har qadam jadvali bilan
function dijkstra(root: string) {
  const dist: Record<string, number> = {};
  const first: Record<string, string> = {};
  const done = new Set<string>();
  for (const n of Object.keys(adj)) dist[n] = Infinity;
  dist[root] = 0;
  const steps: Record<string, string | number>[] = [];
  while (done.size < Object.keys(adj).length) {
    const u = Object.keys(dist).filter((n) => !done.has(n)).sort((a, b) => dist[a] - dist[b] || (a < b ? -1 : 1))[0];
    if (dist[u] === Infinity) break;
    done.add(u);
    for (const [v, c] of Object.entries(adj[u])) {
      if (done.has(v) || dist[u] + c >= dist[v]) continue;
      dist[v] = dist[u] + c;
      first[v] = u === root ? v : first[u];
    }
    steps.push({ qadam: steps.length + 1, tanlandi: u, ...Object.fromEntries(Object.keys(adj).sort().map((n) => [n, dist[n] === Infinity ? "-" : dist[n] + (first[n] ? "/" + first[n] : "")])) });
  }
  return steps;
}
net.table(dijkstra("R1"));
// OSPF narxi: reference bandwidth / interfeys bandwidth, kamida 1
const cost = (mbps: number, ref = 100) => Math.max(1, Math.floor(ref / mbps));
net.table([2, 10, 100, 1000, 10000].map((m) => ({ "Mbit/s": m, "cost (ref 100)": cost(m), "cost (ref 100000)": cost(m, 100000) })));
```

```text
 qadam | tanlandi | R1 | R2   | R3   | R4    | R5
-------+----------+----+------+------+-------+------
 1     | R1       | 0  | 1/R2 | -    | 50/R4 | -
 2     | R2       | 0  | 1/R2 | 2/R2 | 50/R4 | -
 3     | R3       | 0  | 1/R2 | 2/R2 | 3/R2  | -
 4     | R4       | 0  | 1/R2 | 2/R2 | 3/R2  | 4/R2
 5     | R5       | 0  | 1/R2 | 2/R2 | 3/R2  | 4/R2
 Mbit/s | cost (ref 100) | cost (ref 100000)
--------+----------------+-------------------
 2      | 50             | 50000
 10     | 10             | 10000
 100    | 1              | 1000
 1000   | 1              | 100
 10000  | 1              | 10
```

Birinchi qadamda R1 tugallanadi: R2 narxi 1, R4 narxi 50 (to'g'ridan-to'g'ri link). Ikkinchi qadamda R2 tanlanadi va R3 ga 2 narxi paydo bo'ladi. Uchinchi qadamda R3 orqali R4 ga yo'l 3 narx bilan topiladi va 50 ni almashtiradi: sekin link endi kerak emas. Hamma yo'llar R2 orqali ketadi. RIP'da R1 shu `N5` ga 3 hop (R1-R4-R5) deb sekin yo'lni tanlagan edi, link state esa narxni bilgani uchun zanjirni tanladi.

Narx jadvaliga e'tibor bering: default reference bandwidth 100 Mbit/s bilan 100 Mbit/s, 1 Gbit/s va 10 Gbit/s link'larning hammasi narx 1 oladi, ya'ni OSPF ularni teng deb hisoblaydi. Zamonaviy tarmoqlarda reference bandwidth'ni oshiradilar (FRR'da u hamma router'da bir xil bo'lishi shart).

### Flooding, SPF va uzilish

Endi butun jarayonni simulyatorda ishga tushiramiz. Har router UDP orqali o'z LSA'sini qo'shnilarga yuboradi (simulyatorda OSPF yo'q, shuning uchun port 89 ni xabar tashish uchun ishlatamiz, bu IP protokol 89 emas), qabul qilgan LSA'ni sequence raqami bo'yicha tekshirib, qaytarmasdan boshqa qo'shnilarga yuboradi. Keyin har router o'z LSDB'sidan SPF hisoblab marshrutlarni `route()` bilan o'rnatadi. 1000 ms da R2-R3 link'i uziladi: ikki uchi yangi LSA yuboradi, tarmoq tarqaladi va SPF qayta ishlaydi.

```net run
type LSA = { id: string; seq: number; links: { to: string; cost: number }[] };
type Route = { cost: number; nextHop: string };

// Dijkstra: root'dan hamma tugunga eng arzon yo'l va birinchi hop
function spf(lsdb: Map<string, LSA>, root: string): Map<string, Route> {
  const dist = new Map<string, number>([[root, 0]]);
  const first = new Map<string, string>();
  const done = new Set<string>();
  while (true) {
    let u: string | undefined;
    for (const [n, d] of dist) if (!done.has(n) && (u === undefined || d < dist.get(u)! || (d === dist.get(u)! && n < u))) u = n;
    if (u === undefined) break;
    done.add(u);
    for (const l of lsdb.get(u)?.links ?? []) {
      // ikki tomonlama tekshiruv: qarshi LSA ham shu link'ni e'lon qilishi kerak
      if (!lsdb.get(l.to)?.links.some((b) => b.to === u)) continue;
      const nd = dist.get(u)! + l.cost, nh = u === root ? l.to : first.get(u)!;
      const old = dist.get(l.to);
      if (old === undefined || nd < old || (nd === old && nh < first.get(l.to)!)) { dist.set(l.to, nd); first.set(l.to, nh); }
    }
  }
  const out = new Map<string, Route>();
  for (const [n, d] of dist) if (n !== root) out.set(n, { cost: d, nextHop: first.get(n)! });
  return out;
}

type L = [string, string, number, number]; // a, b, cost, delay(ms)
const names = ["R1", "R2", "R3", "R4", "R5"];
function lab(links: L[], failAt?: { t: number; a: string; b: string }) {
  const sim = new net.Sim({ seed: 1 });
  const R: Record<string, any> = {}, H: Record<string, any> = {};
  const lsdb: Record<string, Map<string, LSA>> = {};
  const nb: Record<string, { name: string; ip: string; cost: number; link: any }[]> = {};
  const lastChange: Record<string, number> = {};
  let msgs = 0;
  const own: Record<string, LSA> = {};
  for (const n of names) {
    const i = n.slice(1);
    R[n] = sim.router(n); lsdb[n] = new Map(); nb[n] = [];
    H[n] = sim.host("h" + i, { ip: `10.30.${i}.2/24`, gateway: `10.30.${i}.1` });
    sim.connect(H[n], R[n], { delay: 1 }, { b: `10.30.${i}.1/24` });
    own[n] = { id: n, seq: 0, links: [] };
  }
  links.forEach(([x, y, cost, delay], k) => {
    const sub = `10.30.${100 + k}`;
    const { link } = sim.connect(R[x], R[y], { delay }, { a: `${sub}.1/30`, b: `${sub}.2/30` });
    nb[x].push({ name: y, ip: `${sub}.2`, cost, link }); nb[y].push({ name: x, ip: `${sub}.1`, cost, link });
  });
  const flood = (n: string, lsa: LSA, except?: string) => {
    for (const x of nb[n]) if (x.name !== except && x.link.up) { msgs++; R[n].udpSend(x.ip, 89, { lsa, from: n }, { size: 24 + 12 * lsa.links.length }); }
  };
  const originate = (n: string) => {
    own[n] = { id: n, seq: own[n].seq + 1, links: nb[n].filter((x) => x.link.up).map((x) => ({ to: x.name, cost: x.cost })) };
    lsdb[n].set(n, own[n]); lastChange[n] = sim.now;
    flood(n, own[n]);
  };
  for (const n of names) {
    R[n].udpBind(89, (m: any) => {
      const { lsa, from } = m.data as { lsa: LSA; from: string };
      const have = lsdb[n].get(lsa.id);
      if (have && have.seq >= lsa.seq) return; // eski yoki takror: tashlanadi
      lsdb[n].set(lsa.id, lsa); lastChange[n] = sim.now;
      flood(n, lsa, from);
    });
  }
  for (const n of names) sim.at(0, () => originate(n));
  if (failAt) sim.at(failAt.t, () => {
    const nbr = nb[failAt.a].find((x) => x.name === failAt.b)!;
    nbr.link.up = false;
    originate(failAt.a); originate(failAt.b);
  });
  const install = () => {
    for (const n of names) {
      R[n].routes = R[n].routes.filter((r: any) => r.via === undefined);
      for (const [dest, r] of spf(lsdb[n], n)) R[n].route(`10.30.${dest.slice(1)}.0/24`, nb[n].find((x) => x.name === r.nextHop)!.ip);
    }
  };
  return { sim, R, H, lsdb, lastChange, install, msgs: () => msgs, nb };
}
const links: L[] = [["R1", "R2", 1, 2], ["R2", "R3", 1, 2], ["R3", "R4", 1, 2], ["R4", "R5", 1, 2], ["R1", "R4", 50, 30]];
const w = lab(links, { t: 1000, a: "R2", b: "R3" });
w.sim.run({ until: 500 });
w.install();
const m0 = w.msgs();
const rows: Record<string, any> = {};
const probe = (label: string) => {
  rows[label] = { holat: label, rtt_ms: "javob yo'q", javob: "-" };
  w.H.R1.ping("10.30.5.2", { id: Object.keys(rows).length }, (r: any) => (rows[label] = { holat: label, rtt_ms: r.rtt, javob: r.from }));
};
probe("link ishlayapti");
w.sim.run({ until: 1000 });
w.sim.run({ until: 1050 }); // uzilish, LSA'lar tarqaldi
const conv = Math.max(...Object.values(w.lastChange)) - 1000;
probe("uzilgan, SPF'dan oldin");
w.sim.run({ until: 1200 });
w.install();
probe("SPF'dan keyin");
w.sim.run({ until: 1400 });
net.table(Object.values(rows));
console.log("uzilishdan keyin tarqalish:", conv.toFixed(1), "ms, qo'shimcha xabarlar:", w.msgs() - m0);
net.table([...spf(w.lsdb["R1"], "R1")].map(([dest, r]) => ({ dest, cost: r.cost, nextHop: r.nextHop })));
```

```text
 holat                  | rtt_ms     | javob
------------------------+------------+-----------
 link ishlayapti        | 20         | 10.30.5.2
 uzilgan, SPF'dan oldin | javob yo'q | -
 SPF'dan keyin          | 68         | 10.30.5.2
uzilishdan keyin tarqalish: 34.0 ms, qo'shimcha xabarlar: 8
 dest | cost | nextHop
------+------+---------
 R2   | 1    | R2
 R4   | 50   | R4
 R3   | 51   | R4
 R5   | 51   | R4
```

Uzilishdan oldin R1 `h5` ga zanjir orqali boradi (RTT 20 ms). Link uzilgandan keyin, SPF qayta hisoblanmaguncha, paketlar eski marshrut bilan R2 ga ketib yo'qoldi (javob yo'q): marshrutlar yangilangunicha uzilgan yo'l ishlatiladi. LSA'lar 34 ms ichida hamma LSDB'ga yetdi (modelda link'larning kechikishi 2-30 ms), 8 ta qo'shimcha xabar bilan. SPF'dan keyin R1 ning jadvali o'zgardi: R3 va R5 (narx 51) hamda R4 (narx 50) ga yo'l endi to'g'ridan-to'g'ri R1-R4 link'i orqali, RTT esa 68 ms: shu holatda sekin link yagona yo'l. Count-to-infinity yo'q: barcha router'lar bir xil LSDB'dan bir xil natijani chiqardi. Model soddalashtirilgan: Hello va dead interval simulyatsiya qilinmadi (uzilish bir zumda sezilgan), SPF kechikishi yo'q. Real OSPF'da uzilishni sezish dead interval yoki BFD kabi tezkor mexanizmga bog'liq.

### Mashq: shortest path first

`spf` funksiyasini yozing: graf va ildiz berilgan, har manzil uchun eng arzon narx va birinchi hop'ni qaytaradi.

```net run
type Graph = Record<string, Record<string, number>>; // simmetrik: graph[a][b] === graph[b][a]
type Route = { cost: number; nextHop: string };

// Dijkstra: root'dan hamma yetib boriladigan tugunga eng arzon narx va birinchi hop.
// Narx teng bo'lsa, nomi alifbo bo'yicha eng kichik nextHop tanlansin.
// Natijada root o'zi va yetib bo'lmaydigan tugunlar bo'lmasin.
function spf(graph: Graph, root: string): Record<string, Route> {
  // TODO: tentative narxlar, tugallangan tugunlar va birinchi hop'ni yuritib boring.
  const out: Record<string, Route> = {};
  for (const [n, c] of Object.entries(graph[root] ?? {})) out[n] = { cost: c, nextHop: n };
  return out;
}

const g: Graph = {
  A: { B: 1, C: 4 },
  B: { A: 1, C: 1, D: 5 },
  C: { A: 4, B: 1, D: 1 },
  D: { B: 5, C: 1 },
};
console.log(spf(g, "A"));
```

```net test
const FW = (g: Graph) => {
  const ns = Object.keys(g), d: Record<string, Record<string, number>> = {};
  for (const a of ns) { d[a] = {}; for (const b of ns) d[a][b] = a === b ? 0 : (g[a][b] ?? Infinity); }
  for (const k of ns) for (const i of ns) for (const j of ns) if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j];
  return d;
};
const big: Graph = {
  A: { B: 7, D: 5 }, B: { A: 7, C: 8, D: 9, E: 7 }, C: { B: 8, E: 5 }, D: { A: 5, B: 9, E: 15, F: 6 },
  E: { B: 7, C: 5, D: 15, F: 8, G: 9 }, F: { D: 6, E: 8, G: 11 }, G: { E: 9, F: 11 }, X: {},
};
check("to'g'ridan-to'g'ri qo'shni va ikki hop narxi", () => {
  const r = spf({ A: { B: 2 }, B: { A: 2, C: 3 }, C: { B: 3 } }, "A");
  return r.B.cost === 2 && r.B.nextHop === "B" && r.C.cost === 5 && r.C.nextHop === "B";
});
check("arzon bilvosita yo'l qimmat to'g'ridan-to'g'ri link'dan yaxshi", () => {
  const r = spf({ A: { B: 1, C: 10 }, B: { A: 1, C: 1 }, C: { A: 10, B: 1 } }, "A");
  return r.C.cost === 2 && r.C.nextHop === "B";
});
check("narx teng bo'lsa nomi kichik next hop tanlanadi", () => {
  const r = spf({ A: { B: 1, C: 1 }, B: { A: 1, D: 1 }, C: { A: 1, D: 1 }, D: { B: 1, C: 1 } }, "A");
  return r.D.cost === 2 && r.D.nextHop === "B";
});
check("yetib bo'lmaydigan tugun va ildizning o'zi natijada yo'q", () => {
  const r = spf(big, "A");
  return !("X" in r) && !("A" in r) && Object.keys(r).length === 6;
});
check("katta graf: narxlar Floyd-Warshall bilan mos, nextHop to'g'ri", () => {
  const fw = FW(big);
  for (const root of ["A", "C", "G"]) {
    const r = spf(big, root);
    for (const [dest, v] of Object.entries(r)) {
      if (v.cost !== fw[root][dest]) return false;
      if (!(v.nextHop in big[root])) return false;
      if (big[root][v.nextHop] + fw[v.nextHop][dest] !== v.cost) return false;
    }
  }
  return true;
});
```

Starter faqat to'g'ridan-to'g'ri qo'shnilarni qaytaradi, shuning uchun ikki hop'li yo'llarda yiqiladi. Har qadamda hali tugallanmagan tugunlar ichida eng kichik tentative narxlisini tanlang (narx teng bo'lsa nomi kichigini), uning qo'shnilarini yangilang. Birinchi hop: ildizning qo'shnisi uchun uning o'zi, qolganlar uchun tanlangan tugunning birinchi hop'i.

## Qachon qo'llamaslik kerak

- **Kichik, o'zgarmaydigan tarmoqlarda.** Ikki-uch router uchun static route (28-dars) yoki oddiy default yetarli. OSPF daemon, autentifikatsiya va monitoring qo'shimcha murakkablik.
- **Internet masshtabida.** OSPF'ning butun LSDB'sini hamma router'ga tarqatish Internet uchun mumkin emas va tashkilotlar o'z siyosatini yashirishi kerak. Shu sababli tashkilotlar orasida BGP (31-33-darslar), tashkilot ichida OSPF yoki IS-IS ishlatiladi.
- **Area'siz juda katta tarmoqlarda.** LSDB va SPF hajmi o'sadi, har link tebranishi (flap) butun area'da yangi SPF hisoblashga olib keladi. Area'larga bo'lish yoki summarization kerak.
- **Noto'g'ri tasavvur: "link state'da loop bo'lmaydi".** Barqaror holatda hamma bir xil LSDB'ga ega bo'lgani uchun loop yo'q, lekin yangilik tarqalayotgan paytda (LSDB'lar turlicha) vaqtincha loop paydo bo'lishi mumkin: bir router yangi yo'lga o'tdi, ikkinchisi hali eskisida.
- **Noto'g'ri tasavvur: "narx tezlikdan avtomatik to'g'ri hisoblanadi".** Default reference bandwidth bilan tez link'lar bir xil narxga tushadi. Narxni ongli ravishda belgilang va hamma router'da bir xil qiling.

## Production'da

- Linux'da OSPF odatda FRR (`ospfd`) yoki bird bilan ishlaydi. Qo'shnilar: `show ip ospf neighbor` (holat Full bo'lishi kerak), jadval: `show ip ospf route`, LSDB: `show ip ospf database`. Marshrutlar `ip route` da `proto ospf` bilan ko'rinadi.
- Qo'shni Full'ga chiqmasa, birinchi tekshiriladigan narsa: hello/dead interval, area ID, mask, MTU va autentifikatsiya mosligi; Hello paketlarini `tcpdump -ni <if> proto 89` bilan ko'ring (Hello har 10 soniyada).
- Link tebranishi (flapping) SPF'ni qayta-qayta ishga tushiradi. LSDB sequence raqamlarining tez oshishi va `show ip ospf` dagi SPF statistikasi buni ko'rsatadi; interfeys sifatini tuzating yoki SPF throttle sozlang.
- Konvergensiya vaqti: uzilishni sezish (dead interval yoki tezkor mexanizm) + LSA tarqalishi + SPF + jadvalga yozish. Eng katta ulush odatda uzilishni sezish, shuning uchun link'ning o'zi tushganda (carrier yo'qolsa) tezroq ishlaydi.
- Marshrut o'zgarmaguncha eski yo'l ishlatiladi: uzilishdan keyingi qisqa "bo'shliq" (laboratoriyada javobsiz ping) normal, uning davomiyligini o'lchang.

## Xulosa

- Link state: har router link'lari haqidagi LSA'ni butun area'ga tarqatadi, hamma bir xil LSDB yig'adi va har kim Dijkstra bilan natijani o'zi hisoblaydi. Shu sababli count-to-infinity yo'q.
- Dijkstra: tugallanmagan tugunlardan eng kichik tentative narxlisini tanlab, qo'shnilarini yangilaydi; birinchi hop marshrut jadvaliga tushadi. Narxlar manfiy bo'lmasligi kerak.
- OSPF IP protokol 89 ustida ishlaydi: Hello (qo'shnilar, mos kelishi shart bo'lgan interval va area), LSA flooding sequence raqamlari bilan, DR segmentdagi adjacency sonini kamaytiradi, area 0 backbone.
- Link narxi hop emas, administrator belgilaydigan cost: laboratoriyada sekin lekin qisqa yo'l emas, tez zanjir tanlandi. Default reference bandwidth tez link'larni bir xil narxga tushiradi.
- Narxi: LSDB va SPF xotira/CPU talab qiladi, tarqalish paytida vaqtincha loop mumkin, uzilishni sezish tezligi dead interval yoki tezkor tekshiruvga bog'liq.
