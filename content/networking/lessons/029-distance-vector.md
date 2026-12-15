---
n: 29
slug: distance-vector
title: "Distance vector: Bellman-Ford, RIP, count-to-infinity"
summary: "Router butun xaritani bilmasdan, faqat qo'shnilarning masofa vektorlaridan eng qisqa yo'llarni qanday topadi: Bellman-Ford tenglamasi, RIP (UDP 520, metric 16 = infinity, 30/180/120 soniyalik taymerlar), RIPv2 xabarining bayt-bayt tuzilishi, qabul qoidasi. Count-to-infinity nega paydo bo'ladi va split horizon, poisoned reverse, triggered update uni qanday cheklaydi. Laboratoriyada haqiqiy ushlangan RIPv2 paketi o'qiladi, o'quvchi yozadigan distance vector kodi marshrutlarni simulyatorga route() bilan o'rnatadi va ping bilan tekshiriladi, hop soni nega sekin yo'l tanlashi o'lchanadi."
duration: 50
sources:
  - id: rfc2453
    note: "3.4.3 split horizon, 3.6 xabar formati (25 RTE, port 520), 3.8 taymerlar (30/180/120 s), 3.9.2 qabul qoidasi, 3.10.1 triggered update (1-5 s), 4.5 multicast 224.0.0.9"
  - id: rfc1058
    note: "2.2 count-to-infinity va infinity=16 tanlovi, 2.2.1 split horizon va poisoned reverse, 2.2.2 triggered update; RIP 15 hop chegarasi"
  - id: kurose
    note: "Distance vector algoritmi va Bellman-Ford tenglamasi, count-to-infinity (routing algoritmlari bo'limi, fon sifatida)"
quiz:
  - q: "RIP tarmog'ida eng uzoq router'ga yo'l 14 hop. Yangi filial ulanganda yo'l 16 hop bo'ladi. Nima kutiladi?"
    options:
      - "Marshrut jadvalga tushadi, faqat sekinroq ishlaydi"
      - "Metric 16 'infinity' ma'nosida: shu filial tarmoqlariga yo'l yaroqsiz hisoblanadi va ular yetib bo'lmaydigan bo'ladi; RIP tarmog'ining diametri 15 hopdan oshmasligi kerak"
      - "RIP metric'ni avtomatik 8 ga kamaytiradi"
      - "Router 17 hop'li marshrutni ham qabul qiladi, faqat ogohlantirish beradi"
    answer: 1
    explain: "RIP'da 16 metric 'yetib bo'lmaydi' degani: hisoblangan `min(metric + cost, 16)` 16 ga tenglashsa, marshrut qo'shilmaydi. Bu count-to-infinity'ni cheklash uchun ataylab kichik qiymat (RFC 1058). Metric avtomatik kamaymaydi va chegara ogohlantirish bilan almashtirilmaydi."
  - q: "Zanjir R1-R2-R3-R4 da R3-R4 link'i uzildi. Himoyasiz distance vector'da R2 ning `N4` metric'i 5, 7, 9... deb o'sdi. Nega aynan shunday o'sadi?"
    options:
      - "R2 va R1 bir-birining eskirgan e'loniga ishonib, har davrada metric'ni 2 ga oshiradi (R2 R1 orqali, R1 R2 orqali), paketlar ular orasida aylanadi, to'xtash faqat 16 da"
      - "R3 har davrada noto'g'ri metric yuboradi"
      - "Link narxi uzilgandan keyin har davrada 2 ga oshadi"
      - "Router'lar taymer tugashini kutayotgani uchun"
    answer: 0
    explain: "R2 R1 ning 'N4 ga 4 qadam' degan eski e'lonini yangi yo'l deb qabul qiladi, R1 esa uning joriy next hop'i R2 yomonlashgan metric aytganidan keyin o'zi ham yomonlashtiradi. Har davrada ikki hop qo'shiladi. R3 N4 ni yo'qotganini to'g'ri e'lon qiladi, link narxi o'zgarmaydi, taymer esa boshqa mexanizm."
  - q: "Split horizon va poisoned reverse orasidagi farq nima?"
    options:
      - "Poisoned reverse faqat IPv6 uchun"
      - "Split horizon marshrutni hamma qo'shniga yuboradi, poisoned reverse hech kimga yubormaydi"
      - "Ikkalasi bir xil, faqat nomi farq qiladi"
      - "Split horizon o'rgangan qo'shniga marshrutni umuman e'lon qilmaydi, poisoned reverse esa unga uni metric 16 (yetib bo'lmaydi) bilan e'lon qiladi"
    answer: 3
    explain: "Ikkalasi ham marshrutni o'rgatgan qo'shniga qaytib 'ishonchli yo'l' sifatida yubormaslikka qaratilgan. Sodda variant jim qoladi, poisoned reverse esa aniq 16 deydi, shuning uchun eskirgan ma'lumotni tezroq o'chiradi, lekin xabarlar kattaroq. Ikkalasi ham IPv4 RIP'ga ham tegishli."
  - q: "Laboratoriyada R1 `N5` ga 3 metric bilan R4 orqali (sekin 30 ms link) boradi, zanjir orqali esa 5 metric. RTT 68 ms chiqdi, zanjirda esa 20 ms. Nega RIP sekin yo'lni tanladi?"
    options:
      - "Zanjir R1 jadvalida yo'q edi"
      - "RIP faqat birinchi o'rgangan yo'lni saqlaydi"
      - "RIP metric'i hop soni, kechikish va bandwidth hisobga olinmaydi: 3 hop 5 hop'dan 'yaxshi'"
      - "Ping RTT'ni noto'g'ri o'lchaydi"
    answer: 2
    explain: "RIP'da har link narxi odatda 1, metric - hop soni. Qisqa, lekin sekin link ustun bo'ladi. Zanjir jadvalda bor edi (metric 5, kattaroq bo'lgani uchun tanlanmadi), RIP birinchi emas, eng kichik metric'ni oladi va RTT to'g'ri o'lchangan."
  - q: "Tarmoqda RIP xabari dump'ida ba'zi RTE'larda `metric 16` ko'rinadi. Bu nimani anglatadi?"
    options:
      - "Yuboruvchi shu tarmoqqa yetib bo'lmasligini e'lon qilyapti (marshrutni qaytarib olish yoki poisoned reverse): qabul qiluvchi o'sha yo'lni ishlatmasligi kerak"
      - "Yuboruvchi shu tarmoqqa aynan 16 hop'da yetishini aytyapti"
      - "RTE buzilgan va o'tkazib yuboriladi"
      - "Bu keyingi xabarda 16 ta RTE kelishini bildiradi"
    answer: 0
    explain: "RIP'da 16 = infinity. U marshrutni o'chirish (yoki split horizon'ning poisoned reverse varianti) uchun ishlatiladi. 16 hop'li haqiqiy yo'l bo'la olmaydi, xabar buzilmagan, RTE soni esa xabar uzunligidan aniqlanadi."
  - q: "R2 jadvalida `N4: metric 3, via R3`. R3 dan `N4: 16` keldi, R1 dan esa `N4: 5` keldi (link narxi 1). Qaysi natija RIP qoidasiga mos?"
    options:
      - "R2 ikkalasini e'tiborsiz qoldiradi, chunki 3 eng yaxshi"
      - "R3 xabari qabul qilinadi (joriy next hop yomonlashganini aytyapti), R1 xabari faqat yaxshiroq bo'lsagina: shuning uchun R3'ni qabul qilgach metric 16 bo'lgandan keyin R1 dan 6 qabul qilinishi mumkin"
      - "R2 R1 xabarini darhol qabul qiladi, R3 xabarini e'tiborsiz qoldiradi"
      - "R2 ikkalasini ham o'rtacha qiladi"
    answer: 1
    explain: "Joriy next hop (R3) dan kelgan yomon yangilik doim qabul qilinadi: metric 16 bo'lib marshrut yaroqsiz bo'ladi. Boshqa qo'shni (R1) xabari esa joriy metric'dan qat'iy kichik bo'lsagina almashtiradi; R3 dan 16 qabul qilingach, R1 dan 6 yaxshiroq bo'ladi va qabul qilinadi. O'rtacha olinmaydi."
  - q: "Branch tarmog'ida router jim o'chdi (link tirik, lekin RIP daemon to'xtagan). Nega qo'shnilar marshrutni daqiqalar davomida ishlatib yuradi?"
    options:
      - "Triggered update faqat 1 soatdan keyin ishlaydi"
      - "Qo'shnilar RIP xabarini ARP orqali tekshiradi"
      - "Marshrut avtomatik 16 metric oladi, lekin paketlar baribir ketaveradi"
      - "Router o'zi xabar bermagani uchun faqat 180 soniyalik timeout tugagach marshrut yaroqsiz bo'ladi (keyin yana 120 s garbage collection); triggered update faqat router o'zi metric o'zgarganini yuborganda ishlaydi"
    answer: 3
    explain: "Qo'shni jim bo'lsa, hech kim yangilik yubormaydi: yagona signal - 180 soniyali timeout. Link o'zi tushsa (carrier yo'q) triggered update darhol ketadi. Triggered update vaqt bo'yicha emas, o'zgarish bo'yicha yuboriladi, ARP RIP bilan bog'liq emas, 16 metric esa faqat timeout yoki xabar bilan beriladi."
task:
  title: "RIP qabul qoidasi"
  prompt: |
    `applyUpdate(table, from, linkCost, adv)` funksiyasini yozing. U `from` qo'shnidan kelgan reklamani (`adv`: yo'nalish -> metric) RFC 2453 (3.9.2) qoidasi bo'yicha `table` ga qo'llaydi va jadval o'zgargan bo'lsa `true` qaytaradi.

    - Yangi metric `min(adv[dest] + linkCost, 16)`.
    - Yo'nalish jadvalda yo'q: yangi metric 16 dan kichik bo'lsa qo'shiladi (`via = from`).
    - Yo'nalish bor va `via === from`: metric farq qilsa (yomon bo'lsa ham) yangilanadi.
    - Yo'nalish bor, `via !== from`: faqat yangi metric qat'iy kichik bo'lsa almashtiriladi.
    - `table` ni joyida o'zgartiring.

    Testlar har qoidani alohida tekshiradi.
  lang: ts
  starter: |
    const INF = 16;
    type Table = Record<string, { metric: number; via: string }>;

    // RIP qabul qoidasi (RFC 2453, 3.9.2): `from` qo'shnidan kelgan reklamani (`adv`: dest -> metric)
    // jadvalga qo'llang. `linkCost` - shu qo'shnigacha link narxi. Jadval o'zgargan bo'lsa true qaytaring.
    function applyUpdate(table: Table, from: string, linkCost: number, adv: Record<string, number>): boolean {
      let changed = false;
      for (const [dest, m] of Object.entries(adv)) {
        const metric = m + linkCost;
        // TODO: metric'ni INF bilan cheklang; yangi dest, o'sha qo'shnidan kelgan yangilanish
        // (yomonlashsa ham qabul) va boshqa qo'shnidan kelgan (faqat yaxshiroq bo'lsa) holatlarni ajrating.
        if (!table[dest] || metric < table[dest].metric) {
          table[dest] = { metric, via: from };
          changed = true;
        }
      }
      return changed;
    }

    const t: Table = { N4: { metric: 3, via: "R3" } };
    console.log(applyUpdate(t, "R1", 1, { N4: 2, N9: 5 }), t);
    console.log(applyUpdate(t, "R3", 1, { N4: 16 }), t);
  solution: |
    const INF = 16;
    type Table = Record<string, { metric: number; via: string }>;

    // RIP qabul qoidasi (RFC 2453, 3.9.2): `from` qo'shnidan kelgan reklamani (`adv`: dest -> metric)
    // jadvalga qo'llang. `linkCost` - shu qo'shnigacha link narxi. Jadval o'zgargan bo'lsa true qaytaring.
    function applyUpdate(table: Table, from: string, linkCost: number, adv: Record<string, number>): boolean {
      let changed = false;
      for (const [dest, m] of Object.entries(adv)) {
        const metric = Math.min(m + linkCost, INF);
        const cur = table[dest];
        if (!cur) {
          if (metric < INF) { table[dest] = { metric, via: from }; changed = true; }
        } else if (cur.via === from) {
          if (cur.metric !== metric) { cur.metric = metric; changed = true; }
        } else if (metric < cur.metric) {
          table[dest] = { metric, via: from };
          changed = true;
        }
      }
      return changed;
    }

    const t: Table = { N4: { metric: 3, via: "R3" } };
    console.log(applyUpdate(t, "R1", 1, { N4: 2, N9: 5 }), t);
    console.log(applyUpdate(t, "R3", 1, { N4: 16 }), t);
  solutionNotes: |
    - Birinchi qadam: `Math.min(m + linkCost, INF)`. Shunda 16 "yetib bo'lmaydi" bo'lib qoladi va 17, 18 kabi qiymatlar paydo bo'lmaydi.
    - Uch holat: yo'nalish yo'q (16 bo'lsa qo'shilmaydi), joriy next hop'dan xabar (metric farq qilsa har qanday yo'nalishda yangilanadi) va boshqa qo'shnidan xabar (faqat qat'iy yaxshiroq bo'lsa).
    - Joriy next hop'ga ishonish distance vector'ning asosiy nozik joyi: u yomon yangilikni ham o'z vaqtida qabul qiladi, lekin count-to-infinity'ga ham aynan shu yo'l ochadi.
    - Teng metric'da almashtirmaymiz: RFC bu holat uchun faqat ixtiyoriy evristika beradi va marshrut tebranib yurmasligi uchun eski yo'l qoladi.
  checklist:
    - "Metric `min(m + linkCost, 16)` bilan cheklangan"
    - "Yangi yo'nalish 16 bo'lsa jadvalga qo'shilmaydi"
    - "Joriy next hop'dan kelgan yomon metric ham qabul qilinadi"
    - "Boshqa qo'shni faqat qat'iy yaxshiroq metric bilan almashtiradi"
    - "Qaytish qiymati jadval haqiqatan o'zgarganini bildiradi"
---

## Muammo

Filialda oltita router bor, ular orasida hech kim marshrutni qo'lda yozmaydi: yangi tarmoq qo'shilsa, jadvallar o'zi to'ladi. Bir kuni ikki router orasidagi link uzildi. Zaxira yo'l bor, lekin ba'zi serverlar bir necha daqiqa davomida bir-biriga yetib bormadi, `traceroute` esa ikkita router orasida aylanayotgan paketni ko'rsatdi. Ikkinchi savol: nega bu filialda "15 tadan ko'p router bo'lmasin" degan qoida bor? Va nega paketlar sekin, lekin hop soni eng kichik yo'ldan ketayapti?

Bularning hammasi bitta g'oyaning natijasi: router butun tarmoq xaritasini bilmaydi, u faqat qo'shnilaridan "men falon manzilga shuncha qadamda yetaman" degan gaplarni eshitadi. Bu **distance vector** (masofa vektori) algoritmi. U oddiy, kam xotira talab qiladi, lekin o'ziga xos zaif joylari bor, eng mashhuri **count-to-infinity**.

## Asosiy g'oya

### Bellman-Ford tenglamasi

Har router uchun `d(x, y)` - x dan y gacha eng arzon yo'lning narxi. Bellman-Ford tenglamasi:

`d(x, y) = min over v of { c(x, v) + d(v, y) }`

Bu yerda `v` - x ning qo'shnilari, `c(x, v)` - x dan v gacha link narxi. Ma'nosi: x dan y gacha eng yaxshi yo'l qaysidir qo'shni orqali o'tadi, shuning uchun x qo'shnilaridan "sening y gacha narxing nechchi?" deb so'rab, link narxini qo'shib, eng kichigini olsa yetarli. **Bellman-Ford** algoritmi shu tenglamani takror-takror qo'llaydi. Distance vector protokollarida har router o'z jadvalini, ya'ni "dest -> narx" vektorini, qo'shnilariga vaqti-vaqti bilan yuboradi. Qo'shnilar uni o'z jadvallari bilan solishtirib yangilaydi. Router hech qachon butun yo'lni bilmaydi: faqat narx va next hop (yo'lning birinchi qadami).

Shu sababli algoritm taqsimlangan (distributed): markaziy kompyuter yo'q, har router faqat qo'shnilar bilan gaplashadi. Tarmoq o'zgarsa, yangilik to'lqin kabi tarqaladi: har davrada bir hop. Hamma jadvallar barqaror holatga kelishi **convergence** (yaqinlashuv) deyiladi.

### RIP

**RIP** (Routing Information Protocol) - eng sodda distance vector protokoli, hozir ham kichik tarmoqlarda uchraydi. Asosiy qoidalari (RFC 1058 va RFC 2453):

- RIP UDP 520-portda ishlaydi. RIPv2 (RFC 2453) yangilanishlarni multicast `224.0.0.9` ga yuboradi.
- Metric - hop soni: har link narxi odatda 1. **16** "infinity", ya'ni yetib bo'lmaydi. Shu sababli RIP tarmog'ida eng uzun yo'l 15 hop; RFC 1058 shu chegara tufayli RIP katta tarmoqlar uchun mos emas deb yozadi.
- Har 30 soniyada router butun jadvalini yuboradi. Qo'shnidan 180 soniya yangilanish kelmasa, marshrut yaroqsiz deb belgilanadi (timeout), yana 120 soniya (garbage collection) metric 16 bilan e'lon qilinib, keyin o'chiriladi. Bu qiymatlar RFC 2453 (3.8) dagi taymerlar.
- RIPv1 mask'ni uzatmasdi (RFC 2453 shuni kamchilik deb eslatadi); RIPv2 mask, next hop, route tag va multicast qo'shdi.

## Chuqurroq: RIP xabari va yangilash qoidalari

### Bayt-bayt format

RIPv2 xabari 4 baytlik header va 20 baytlik route entry'lardan (RTE) iborat. Bitta xabarda ko'pi bilan 25 ta RTE (RFC 2453, 3.6 va 3.10.2).

| Offset | Uzunlik | Maydon | Izoh |
|---|---|---|---|
| 0 | 1 | command | 1 request, 2 response |
| 1 | 1 | version | 2 |
| 2 | 2 | must be zero | |
| 4 + 20k | 2 | address family | IP uchun 2 |
| +2 | 2 | route tag | tashqi marshrutlarni belgilash uchun |
| +4 | 4 | IP address | prefiks |
| +8 | 4 | subnet mask | |
| +12 | 4 | next hop | 0.0.0.0: yuboruvchining o'zi |
| +16 | 4 | metric | 1 dan 16 gacha |

### Qabul qoidasi

Yangilanish kelganda router har RTE uchun yangi metric'ni hisoblaydi: `min(metric + link narxi, 16)`. Keyin (RFC 2453, 3.9.2):

1. Jadvalda bunday yo'nalish yo'q va yangi metric 16 dan kichik: qo'shiladi.
2. Yo'nalish bor va xabar **joriy next hop**dan kelgan: yangi metric yomonroq bo'lsa ham qabul qilinadi. Sabab: yo'lni biladigan qo'shni endi uni yomon deyapti, demak yo'l o'zgargan. Metric 16 bo'lsa marshrut o'chirish jarayoniga kiradi.
3. Yo'nalish bor va xabar boshqa qo'shnidan kelgan: faqat metric qat'iy kichik bo'lsa almashtiriladi. Teng metric'da almashtirilmaydi (RFC bu uchun faqat ixtiyoriy evristika beradi).

Ikkinchi qoida distance vector'ning markaziy nozik joyi: qo'shnining gapiga ishonish. Count-to-infinity aynan shu ishonchdan kelib chiqadi.

### Count-to-infinity

R1 - R2 - R3 - R4 zanjir. R4 ga ulangan `N4` tarmog'iga R2 3 qadamda, R1 4 qadamda yetadi. R3-R4 link'i uzildi, R3 `N4` yo'lini yo'qotdi va R2 ga "N4 ga yetib bo'lmaydi" deydi. Shu paytda R1 ning avvalgi e'loni ham R2 da turibdi: "N4 ga 4 qadamda yetaman". Hech qanday himoya bo'lmasa, R2 buni yangi yo'l deb qabul qiladi: 4 + 1 = 5 qadam, R1 orqali. R1 esa R2 endi "5" deganini eshitib, o'z metric'ini 6 ga o'zgartiradi (R2 uning joriy next hop'i, qoida bo'yicha yomonlashgan xabar ham qabul qilinadi). R2 yana 7 deydi va hokazo. Ikki router bir-birining eskirgan ma'lumotiga ishonib metric'ni har davrada 2 ga oshiradi, paketlar esa R1 va R2 orasida aylanadi. Metric 16 ga yetgandagina to'xtaydi. RFC 1058 (2.2) aynan shu hodisani tasvirlaydi va 16 tanlanishini tushuntiradi: infinity katta tarmoqlarga yetarli bo'lishi kerak, lekin sanash tezroq tugashi uchun imkon qadar kichik.

Choralari:

- **Split horizon**: marshrutni o'sha marshrutni o'rgatgan qo'shniga qaytarib e'lon qilmaslik. R1 `N4` ni R2 dan o'rgangan, demak R2 ga "N4 menda" demaydi.
- **Poisoned reverse**: qaytarib e'lon qilinadi, lekin metric 16 bilan: "menga yo'lni sen ko'rsatding, men orqali o'tma". Xabarlar kattaroq bo'ladi, lekin eskirgan ma'lumotni tezroq o'chiradi. RFC 1812 router talablarida RIP uchun split horizon majburiy (MUST), poisoned reverse esa tavsiya (SHOULD).
- **Triggered update**: metric o'zgarganda 30 soniya kutmasdan 1-5 soniyalik tasodifiy kechikish bilan darhol yuborish. Faqat o'zgargan qatorlar yuboriladi.

Hech biri hammasini hal qilmaydi: split horizon faqat ikki router orasidagi sodda aylanani buzadi, kattaroq aylanalar (uch va undan ko'p router) baribir metric 16 gacha sanashi mumkin (RFC 1058).

### Hop soni va haqiqiy sifat

Hop soni link tezligi va kechikishini bilmaydi. R1 uchun "bitta sekin sun'iy yo'ldosh link'i" va "to'rtta tez optik link'" taqqoslansa, RIP 1 hop'ni afzal ko'radi. Quyida buni o'lchaymiz.

## Misol: distance vector laboratoriyada

### Haqiqiy RIP xabari

Quyidagi RIPv2 response bu mashinada tayyorlandi: ikki network namespace orasida Python skripti (`socket`, UDP, ikkala port 520, multicast `224.0.0.9`) uchta RTE yuboradi, `tcpdump` esa uni ushladi. Bu haqiqiy RIP daemon emas (mashinada FRR yoki bird yo'q), shuning uchun xabarning o'zi qo'lda yig'ilgan, `tshark` va `tcpdump` esa uni to'g'ri RIPv2 deb tahlil qildi.

```bash
ip netns exec l29b tcpdump -i v29b -nn -XX -c1 -w l29.pcap udp port 520 &
ip netns exec l29a python3 rip_send.py
tcpdump -nn -r l29.pcap
tshark -r l29.pcap -V | sed -n '/Routing Information/,$p'
```

```text
15:57:43.855853 IP 10.29.0.1.520 > 224.0.0.9.520: RIPv2, Response, length: 64
Routing Information Protocol
    Command: Response (2)
    Version: RIPv2 (2)
    IP Address: 10.29.1.0, Metric: 1
        Address Family: IP (2)
        Route Tag: 0
        IP Address: 10.29.1.0
        Netmask: 255.255.255.0
        Next Hop: 0.0.0.0
        Metric: 1
    IP Address: 10.29.2.0, Metric: 3
        Address Family: IP (2)
        Route Tag: 0
        IP Address: 10.29.2.0
        Netmask: 255.255.255.0
        Next Hop: 0.0.0.0
        Metric: 3
    IP Address: 10.29.3.0, Metric: 16
        Address Family: IP (2)
        Route Tag: 0
        IP Address: 10.29.3.0
        Netmask: 255.255.255.0
        Next Hop: 0.0.0.0
        Metric: 16
```

Xuddi shu paketni (`tcpdump -XX` dump'ini) laboratoriyada o'zimiz bayt-bayt ochamiz:

```net run
const pkt = net.hex(`
  0x0000:  0100 5e00 0009 c655 4e3f de83 0800 4500  ..^....UN?....E.
  0x0010:  005c e7d3 4000 0111 a796 0a1d 0001 e000  ....@...........
  0x0020:  0009 0208 0208 0048 ea80 0202 0000 0002  .......H........
  0x0030:  0000 0a1d 0100 ffff ff00 0000 0000 0000  ................
  0x0040:  0001 0002 0000 0a1d 0200 ffff ff00 0000  ................
  0x0050:  0000 0000 0003 0002 0000 0a1d 0300 ffff  ................
  0x0060:  ff00 0000 0000 0000 0010                 ..........`);
const eth = net.ethernet.decode(pkt);
const ip = net.ipv4.decode(eth.payload);
const udp = net.udp.decode(ip.payload);
console.log(`${ip.src} -> ${ip.dst}  UDP ${udp.srcPort} -> ${udp.dstPort}  TTL ${ip.ttl}`);
const r = new net.Reader(udp.payload);
const command = r.u8(), version = r.u8();
r.skip(2);
console.log(`command=${command} (${command === 2 ? "response" : "request"}) version=${version}`);
const rows = [];
while (!r.eof) {
  const afi = r.u16(), tag = r.u16(), addr = net.ipv4.format(r.u32()), mask = net.ipv4.format(r.u32()), nh = net.ipv4.format(r.u32()), metric = r.u32();
  rows.push({ afi, tag, addr, mask, next_hop: nh, metric });
}
net.table(rows);
```

```text
10.29.0.1 -> 224.0.0.9  UDP 520 -> 520  TTL 1
command=2 (response) version=2
 afi | tag | addr      | mask          | next_hop | metric
-----+-----+-----------+---------------+----------+--------
 2   | 0   | 10.29.1.0 | 255.255.255.0 | 0.0.0.0  | 1
 2   | 0   | 10.29.2.0 | 255.255.255.0 | 0.0.0.0  | 3
 2   | 0   | 10.29.3.0 | 255.255.255.0 | 0.0.0.0  | 16
```

64 baytlik UDP payload: 4 bayt header va 3 ta 20 baytlik RTE. Birinchi RTE 10.29.1.0/24 ni 1 metric bilan e'lon qiladi: yuboruvchi shu tarmoqqa to'g'ridan-to'g'ri ulangan. Uchinchisida metric 16: "bu tarmoqqa yetib bo'lmaydi", ya'ni marshrutni qaytarib olish yoki poisoned reverse. Paket TTL 1 bilan yuboriladi, shuning uchun router'dan tashqariga chiqmaydi. RTE'larda `next hop` 0.0.0.0: qabul qiluvchi yuboruvchining o'zini next hop deb oladi.

### Distance vector algoritmi va simulyator

Quyidagi kod RIP jadvalini davrama-davra yangilaydi (yuqoridagi qabul qoidasi bilan) va natijani simulyatordagi `route()` bilan o'rnatadi. Topologiya: zanjir R1-R2-R3-R4-R5 (har link 2 ms) va R1-R4 orasida sekin (30 ms) qisqa yo'l. Har router'ga bitta tarmoq (`10.29.i.0/24`) va host ulangan.

```net run
type Entry = { metric: number; via: string | null };
type Table = Record<string, Entry>;
type Mode = "none" | "split" | "poison";
const INF = 16;
type Link = [string, string, number];

class DvNet {
  nodes: string[];
  tables: Record<string, Table> = {};
  constructor(public links: Link[]) {
    this.nodes = [...new Set(links.flatMap(([a, b]) => [a, b]))].sort();
    for (const n of this.nodes) this.tables[n] = { ["N" + n.slice(1)]: { metric: 1, via: null } };
  }
  cost(a: string, b: string) {
    const l = this.links.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
    return l ? l[2] : INF;
  }
  advert(from: string, to: string, mode: Mode) {
    const adv: Record<string, number> = {};
    for (const [dest, e] of Object.entries(this.tables[from])) {
      if (e.via === to && mode === "split") continue;
      adv[dest] = e.via === to && mode === "poison" ? INF : e.metric;
    }
    return adv;
  }
  apply(to: string, from: string, adv: Record<string, number>) {
    const t = this.tables[to];
    let changed = false;
    for (const [dest, m] of Object.entries(adv)) {
      const metric = Math.min(m + this.cost(from, to), INF);
      const cur = t[dest];
      if (!cur) { if (metric < INF) { t[dest] = { metric, via: from }; changed = true; } }
      else if (cur.via === from) { if (cur.metric !== metric) { cur.metric = metric; changed = true; } }
      else if (metric < cur.metric) { t[dest] = { metric, via: from }; changed = true; }
    }
    return changed;
  }
  round(mode: Mode) {
    let changed = false;
    for (const from of this.nodes) for (const to of this.nodes)
      if (from !== to && this.cost(from, to) < INF) changed = this.apply(to, from, this.advert(from, to, mode)) || changed;
    return changed;
  }
  converge(mode: Mode = "poison", max = 20) {
    let n = 0;
    while (n < max && this.round(mode)) n++;
    return n;
  }
}

function world(links: Link[], delays: Record<string, number>) {
  const dv = new DvNet(links);
  const rounds = dv.converge();
  const sim = new net.Sim({ seed: 1 });
  const R: Record<string, any> = {}, H: Record<string, any> = {};
  for (const n of dv.nodes) {
    const i = n.slice(1);
    R[n] = sim.router(n);
    H[n] = sim.host("h" + i, { ip: `10.29.${i}.2/24`, gateway: `10.29.${i}.1` });
    sim.connect(H[n], R[n], { delay: 1 }, { b: `10.29.${i}.1/24` });
  }
  const ipOf: Record<string, string> = {}; // "X>Y": X ning Y bilan umumiy link'dagi manzili
  links.forEach(([x, y], k) => {
    const sub = `10.29.${100 + k}`;
    sim.connect(R[x], R[y], { delay: delays[x + "-" + y] ?? 2 }, { a: `${sub}.1/30`, b: `${sub}.2/30` });
    ipOf[x + ">" + y] = `${sub}.1`; ipOf[y + ">" + x] = `${sub}.2`;
  });
  for (const x of dv.nodes) for (const [dest, e] of Object.entries(dv.tables[x]))
    if (e.via) R[x].route(`10.29.${dest.slice(1)}.0/24`, ipOf[e.via + ">" + x]);
  let rtt = NaN;
  H.R1.ping("10.29.5.2", {}, (r: any) => (rtt = r.rtt));
  sim.run({ until: 1000 });
  return { dv, rounds, rtt };
}
const chain: Link[] = [["R1", "R2", 1], ["R2", "R3", 1], ["R3", "R4", 1], ["R4", "R5", 1]];
const withShortcut: Link[] = [...chain, ["R1", "R4", 1]];
const a = world(chain, {});
const b = world(withShortcut, { "R1-R4": 30 });
console.log("R1 jadvali (shortcut bilan, " + b.rounds + " davradan keyin):");
net.table(Object.entries(b.dv.tables.R1).sort().map(([dest, e]) => ({ dest, metric: e.metric, via: e.via ?? "-" })));
net.table([
  { topologiya: "zanjir R1-R2-R3-R4-R5", "R1 -> N5 metric": a.dv.tables.R1.N5.metric, RTT_ms: a.rtt },
  { topologiya: "zanjir + sekin R1-R4 (30 ms)", "R1 -> N5 metric": b.dv.tables.R1.N5.metric, RTT_ms: b.rtt },
]);
```

```text
R1 jadvali (shortcut bilan, 3 davradan keyin):
 dest | metric | via
------+--------+-----
 N1   | 1      | -
 N2   | 2      | R2
 N3   | 3      | R4
 N4   | 2      | R4
 N5   | 3      | R4
 topologiya                   | R1 -> N5 metric | RTT_ms
------------------------------+-----------------+--------
 zanjir R1-R2-R3-R4-R5        | 5               | 20
 zanjir + sekin R1-R4 (30 ms) | 3               | 68
```

Uch davrada hamma jadvallar barqaror bo'ldi. R1 `N5` ga 3 metric (R1-R4-R5) bilan, R4 orqali boradi: zanjirda esa 5. Ammo qisqa yo'l 30 ms bo'lgani uchun haqiqiy RTT 20 ms dan 68 ms gacha o'sdi: RIP hop sonini hisoblaydi, kechikishni emas. Natijani `ping` tasdiqladi, shu bilan marshrutlar simulyatorga to'g'ri o'rnatilgani ham isbot bo'ldi. (Teng metric'li yo'llardan qaysi biri tanlanishi yangilanishlar tartibiga bog'liq: R1 jadvalida `N3` ga ikkala yo'l ham 3.)

### Count-to-infinity

Endi R3-R4 link'i uzilgandan keyingi davralarni kuzatamiz. Jadvalda `davra 0` - uzilishdan oldingi barqaror holat: R2 `N4` ga 3 metric, R1 4 metric bilan boradi. Har ustun: R2 va R1 ning `N4` gacha metric'i, uchta rejimda.

```net run
type Entry = { metric: number; via: string | null };
type Table = Record<string, Entry>;
type Mode = "none" | "split" | "poison";
const INF = 16;
type Link = [string, string, number];

class DvNet {
  nodes: string[];
  tables: Record<string, Table> = {};
  constructor(public links: Link[]) {
    this.nodes = [...new Set(links.flatMap(([a, b]) => [a, b]))].sort();
    for (const n of this.nodes) this.tables[n] = { ["N" + n.slice(1)]: { metric: 1, via: null } };
  }
  cost(a: string, b: string) {
    const l = this.links.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
    return l ? l[2] : INF;
  }
  advert(from: string, to: string, mode: Mode) {
    const adv: Record<string, number> = {};
    for (const [dest, e] of Object.entries(this.tables[from])) {
      if (e.via === to && mode === "split") continue;
      adv[dest] = e.via === to && mode === "poison" ? INF : e.metric;
    }
    return adv;
  }
  apply(to: string, from: string, adv: Record<string, number>) {
    const t = this.tables[to];
    let changed = false;
    for (const [dest, m] of Object.entries(adv)) {
      const metric = Math.min(m + this.cost(from, to), INF);
      const cur = t[dest];
      if (!cur) { if (metric < INF) { t[dest] = { metric, via: from }; changed = true; } }
      else if (cur.via === from) { if (cur.metric !== metric) { cur.metric = metric; changed = true; } }
      else if (metric < cur.metric) { t[dest] = { metric, via: from }; changed = true; }
    }
    return changed;
  }
  round(mode: Mode) {
    let changed = false;
    for (const from of this.nodes) for (const to of this.nodes)
      if (from !== to && this.cost(from, to) < INF) changed = this.apply(to, from, this.advert(from, to, mode)) || changed;
    return changed;
  }
  converge(mode: Mode = "poison", max = 20) {
    let n = 0;
    while (n < max && this.round(mode)) n++;
    return n;
  }
}

function failLink(dv: DvNet, a: string, b: string) {
  dv.links = dv.links.filter(([x, y]) => !((x === a && y === b) || (x === b && y === a)));
  for (const [x, y] of [[a, b], [b, a]]) for (const e of Object.values(dv.tables[x])) if (e.via === y) e.metric = INF;
}
// Zanjir R1-R2-R3-R4; R3-R4 uziladi. R2 va R1 ning N4 gacha metric'i har davrada.
function series(mode: Mode) {
  const dv = new DvNet([["R1", "R2", 1], ["R2", "R3", 1], ["R3", "R4", 1]]);
  dv.converge(mode);
  const rows: number[][] = [[dv.tables.R2.N4.metric, dv.tables.R1.N4.metric]];
  failLink(dv, "R3", "R4");
  for (let i = 0; i < 9; i++) {
    dv.round(mode);
    rows.push([dv.tables.R2.N4?.metric ?? INF, dv.tables.R1.N4?.metric ?? INF]);
  }
  return rows;
}
const s = (["none", "split", "poison"] as Mode[]).map(series);
net.table(s[0].map((_, i) => ({ davra: i, "none R2/R1": s[0][i].join("/"), "split R2/R1": s[1][i].join("/"), "poison R2/R1": s[2][i].join("/") })));
```

```text
 davra | none R2/R1 | split R2/R1 | poison R2/R1
-------+------------+-------------+--------------
 0     | 3/4        | 3/4         | 3/4
 1     | 5/4        | 16/4        | 16/4
 2     | 7/6        | 16/16       | 16/16
 3     | 9/8        | 16/16       | 16/16
 4     | 11/10      | 16/16       | 16/16
 5     | 13/12      | 16/16       | 16/16
 6     | 15/14      | 16/16       | 16/16
 7     | 16/16      | 16/16       | 16/16
 8     | 16/16      | 16/16       | 16/16
 9     | 16/16      | 16/16       | 16/16
```

Himoyasiz rejimda (`none`) R2 va R1 bir-birini aldab metric'ni 5, 7, 9, 11, 13, 15 ga ko'taradi va faqat 16 da to'xtaydi: har davra 2 ta qo'shimcha hop. Real RIP'da davra 30 soniya bo'lsa, ikki router orasidagi sanash o'nlab soniya ketadi va shu vaqtda paketlar aylanadi. Split horizon va poisoned reverse bu ikki router holatida birinchi davradayoq loop'ni buzdi (R2 `N4` ni R1 ga o'rgatgan edi, R1 esa uni R2 dan o'rgangan, shuning uchun u qaytib R2 ga ishonmaydi). Ikkala rejim bu yerda bir xil natija beradi: farq uch va undan ko'p router'li aylanalarda va xabar tarkibida ko'rinadi. Model o'quv uchun: real RIP'da yangilanishlar asinxron va 30 soniyali taymerlar bilan, triggered update esa jarayonni tezlashtiradi.

### Mashq: RIP qabul qoidasi

`applyUpdate` funksiyasini yozing: u qo'shnidan kelgan reklamani yuqoridagi uch qoida bo'yicha jadvalga qo'llaydi.

```net run
const INF = 16;
type Table = Record<string, { metric: number; via: string }>;

// RIP qabul qoidasi (RFC 2453, 3.9.2): `from` qo'shnidan kelgan reklamani (`adv`: dest -> metric)
// jadvalga qo'llang. `linkCost` - shu qo'shnigacha link narxi. Jadval o'zgargan bo'lsa true qaytaring.
function applyUpdate(table: Table, from: string, linkCost: number, adv: Record<string, number>): boolean {
  let changed = false;
  for (const [dest, m] of Object.entries(adv)) {
    const metric = m + linkCost;
    // TODO: metric'ni INF bilan cheklang; yangi dest, o'sha qo'shnidan kelgan yangilanish
    // (yomonlashsa ham qabul) va boshqa qo'shnidan kelgan (faqat yaxshiroq bo'lsa) holatlarni ajrating.
    if (!table[dest] || metric < table[dest].metric) {
      table[dest] = { metric, via: from };
      changed = true;
    }
  }
  return changed;
}

const t: Table = { N4: { metric: 3, via: "R3" } };
console.log(applyUpdate(t, "R1", 1, { N4: 2, N9: 5 }), t);
console.log(applyUpdate(t, "R3", 1, { N4: 16 }), t);
```

```net test
check("yangi yo'nalish link narxi bilan qo'shiladi", () => {
  const t: Table = {};
  const ch = applyUpdate(t, "R1", 1, { N5: 2 });
  return ch && t.N5.metric === 3 && t.N5.via === "R1";
});
check("joriy next hop'dan yomonroq metric ham qabul qilinadi", () => {
  const t: Table = { N4: { metric: 3, via: "R3" } };
  const ch = applyUpdate(t, "R3", 1, { N4: 7 });
  return ch && t.N4.metric === 8 && t.N4.via === "R3";
});
check("boshqa qo'shnidan yomonroq yoki teng metric e'tiborsiz", () => {
  const t: Table = { N4: { metric: 3, via: "R3" } };
  const a = applyUpdate(t, "R1", 1, { N4: 5 });
  const b = applyUpdate(t, "R2", 1, { N4: 2 });
  return !a && !b && t.N4.via === "R3" && t.N4.metric === 3;
});
check("boshqa qo'shnidan yaxshiroq metric next hop'ni almashtiradi", () => {
  const t: Table = { N4: { metric: 6, via: "R3" } };
  const ch = applyUpdate(t, "R2", 1, { N4: 2 });
  return ch && t.N4.metric === 3 && t.N4.via === "R2";
});
check("metric 16 bilan chegaralanadi, yangi yo'nalish infinity bo'lsa qo'shilmaydi", () => {
  const t: Table = { N4: { metric: 14, via: "R3" } };
  const a = applyUpdate(t, "R3", 3, { N4: 15 });
  const b = applyUpdate(t, "R1", 1, { N9: 16 });
  return a && t.N4.metric === 16 && !b && !("N9" in t);
});
check("o'zgarish bo'lmasa false qaytadi", () => {
  const t: Table = { N4: { metric: 3, via: "R3" } };
  return applyUpdate(t, "R3", 1, { N4: 2 }) === false;
});
```

Starter faqat "yaxshiroq metric" qoidasini biladi, shuning uchun next hop'dan kelgan yomon xabarni va infinity'ni qayta ishlay olmaydi. Kalit: avval `metric` ni 16 bilan cheklang, keyin `table[dest]` va `via === from` shartlarini alohida tarmoqlarda yozing.

## Qachon qo'llamaslik kerak

- **Katta yoki tez o'zgaruvchan tarmoqlarda.** RIP 15 hop bilan cheklangan, har 30 soniyada butun jadvalni yuboradi, uzilishni minutlar ichida sezadi. Zamonaviy ichki tarmoqlarda link state (30-dars) yoki BGP ishlatiladi.
- **Sifat muhim bo'lganda.** Hop soni bandwidth va kechikishni hisobga olmaydi: laboratoriyada u paket yo'lini 3.4 baravar sekinlashtirdi. Metric'ni qo'lda o'zgartirish mumkin, lekin 15 chegara qoladi.
- **Xavfsizlik talab qilinganda.** RIPv2 oddiy parol autentifikatsiyasi yoki kriptografik variantga ega, lekin odatda yoqilmaydi: boshqa host RIP xabari yuborib yolg'on marshrut kiritishi mumkin.
- **Noto'g'ri tasavvur: "split horizon count-to-infinity'ni butunlay yo'qotadi".** U faqat ikki router aylanalarini buzadi; kattaroq aylanalar infinity gacha sanashi mumkin. Shuning uchun infinity qiymati ham kichik tanlangan.
- **Noto'g'ri tasavvur: "distance vector eskirgan, hech qayerda ishlatilmaydi".** G'oya (qo'shniga ishonib, narxni qo'shish) zamonaviy protokollarda ham bor: BGP path vector variantidir (32-dars), unda har e'londa butun AS yo'li bo'lgani uchun aylanalar bevosita aniqlanadi.

## Production'da

- Linux'da RIP odatda FRR yoki bird bilan ishlaydi. Tekshirish: marshrutning `proto` maydoni (`ip route`) va daemon'ning o'z jadvali (`show ip rip`).
- Qo'shni yangilanishlari kelayotganini `tcpdump -ni <if> udp port 520` bilan tekshiring: har 30 soniyada paket ko'rinishi kerak. Yo'q bo'lsa, taymer (180 s) o'tgach marshrut metric 16 ga o'tadi.
- Uzilishdan keyingi sekin tiklanishning birinchi sababi: timeout 180 soniya. Triggered update link'ning o'zi tushganini darhol bildiradi, lekin qo'shni jim o'lganda (link tirik, router o'lik) faqat taymer yordam beradi.
- Metric'dagi keskin sakrashlarni (masalan, 15-16 oralig'i) kuzating: ular loop yoki uzilish belgisi. Traceroute ikki router orasida aylanayotgan paketni ko'rsatadi (22-dars).
- Yangi tarmoq loyihalayotgan bo'lsangiz, RIP o'rniga OSPF yoki BGP tanlang; RIP faqat eski jihozlar bilan moslik uchun.

## Xulosa

- Distance vector: har router faqat qo'shnilarning vektorlarini biladi, Bellman-Ford tenglamasi `d(x,y) = min(c(x,v) + d(v,y))` bilan narxlarni yangilaydi. Router yo'lni emas, narx va next hop'ni biladi.
- RIP: UDP 520, RIPv2 multicast 224.0.0.9, metric hop soni, 16 - infinity, har 30 s yangilanish, 180 s timeout va 120 s garbage collection.
- Qabul qoidasi: joriy next hop'dan kelgan yangilik (yomon bo'lsa ham) qabul qilinadi, boshqa qo'shnidan faqat yaxshiroq metric.
- Count-to-infinity: qo'shnilar bir-birining eskirgan ma'lumotiga ishonib metric'ni oshirib boradi. Split horizon, poisoned reverse, triggered update va kichik infinity uni cheklaydi, to'liq yo'qotmaydi.
- Hop soni kechikish va tezlikni hisobga olmaydi: laboratoriyada qisqa, lekin sekin yo'l tanlandi (RTT 20 ms o'rniga 68 ms).
