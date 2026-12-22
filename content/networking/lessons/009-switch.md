---
n: 9
slug: switch
title: "Switch: MAC learning, flooding, broadcast domain"
summary: "Switch frame'ni qaysi portga uzatishni qanday biladi: u hech qachon sozlanmaydi, faqat kelgan frame'larning source MAC'ini o'rganadi. Dars MAC table (FDB) ning to'ldirilishi, noma'lum unicast va broadcast'ning flooding qilinishi, yozuvlarning aging bilan eskirishi, qurilma boshqa portga ko'chganda nima bo'lishi, MAC flooding hujumi va broadcast domain chegarasini ko'rsatadi. Real Linux bridge'da va simulyatorda frame'lar bitta-bitta kuzatiladi, mashqda o'quvchi o'z learning switch'ini yozadi."
duration: 45
sources:
  - id: ieee-8021q
    note: "Bridge'ning forwarding process'i: learning, filtering va forwarding, filtering database yozuvlari va aging. Standart pullik: xatti-harakat Linux bridge'da laboratoriyada kuzatildi"
  - id: kurose
    note: "6-bob (link layer): switch'larning self-learning xususiyati, filtering va forwarding, switch va router farqi, broadcast domain tushunchasi"
  - id: linux-bridge
    note: "Linux bridge: STP default holati va port holatlari, multicast snooping; FDB aging qiymati bu muhitda `ip -d link` bilan o'lchangan"
quiz:
  - q: "Yangi yoqilgan switch'ning MAC table'i bo'sh. 1-portdagi A host 2-portdagi B'ga unicast frame yubordi (4 portli switch). Switch frame'ni nima qiladi?"
    options:
      - "Frame'ni tashlaydi: B'ning manzili jadvalda yo'qligi uchun uni qayerga yuborishni bilmaydi"
      - "Faqat 2-portga uzatadi: B'ning porti administrator tomonidan oldindan jadvalga kiritilgan"
      - "A'ning MAC'ini 1-port bilan jadvalga yozadi va frame'ni 1-portdan boshqa hamma portga flood qiladi"
      - "A'ni 1-portga yozadi va frame'ni hamma portga, shu jumladan 1-portning o'ziga ham qaytaradi"
    answer: 2
    explain: "Switch avval source MAC'ni o'rganadi (A -> port 1), keyin destination'ni qidiradi. B topilmagani uchun (noma'lum unicast) frame ingress'dan tashqari hamma portga uzatiladi. Frame kelgan portga qaytarilmaydi. Tashlab yuborish yoki oldindan sozlash switch'ning ishlash usuli emas: u o'z-o'zidan o'rganadi."
  - q: "Switch jadvalida B'ning yozuvi 300 soniyadan beri yangilanmagan va aging vaqti 300 s. A hostda B'ning MAC'i ARP cache'da bor, u B'ga ping yubordi. C host (boshqa port) nimani ko'radi?"
    options:
      - "ICMP so'rovini ko'radi (noma'lum unicast flood), B qayta o'rganilgach javobni ko'rmaydi"
      - "Hech narsa ko'rmaydi: unicast eski yozuv bo'yicha faqat B'ga boradi"
      - "Faqat ARP so'rovini ko'radi: switch yozuvi eskirgani uchun A'ning ARP cache'i ham tozalanadi"
      - "ICMP so'rovi va javobining ikkalasini ham ko'radi, chunki yozuv tiklangunicha hammasi flood bo'ladi"
    answer: 0
    explain: "Eskirgan yozuv o'chiriladi, shuning uchun destination noma'lum bo'ladi va frame flood qilinadi. B javobni yuborganda uning source MAC'i qayta o'rganiladi, A'ning yozuvi esa yangi, shuning uchun javob unicast bo'ladi. Real Linux bridge'da aynan shu kuzatildi: C faqat birinchi echo so'rovini ko'rdi. ARP cache switch'ning jadvaliga bog'liq emas."
  - q: "Virtual mashina bir hypervisor'dan ikkinchisiga ko'chirildi (MAC o'zgarmadi, port o'zgardi). Birinchi daqiqada trafik unga yetib bormayapti. Nega va nimani tezlashtiradi?"
    options:
      - "IP manzil ko'chishda o'zgargan, shuning uchun klientlar DNS yozuvi yangilanishini kutmoqda"
      - "Switch yangi portni bloklagan, trafik esa STP qayta hisoblab bo'lgandan keyingina tiklanadi"
      - "Hostlarning ARP cache'i to'lib qolgan, uni tozalash uchun hostlarni qayta ishga tushirish kerak"
      - "Jadvalda MAC eski portda qolgan; mashina yangi portdan frame (gratuitous ARP) yuborsa yangilanadi"
    answer: 3
    explain: "Switch MAC'ni oxirgi frame kelgan portga bog'laydi. Ko'chgan mashina o'zidan frame yubormaguncha yoki yozuv eskirmaguncha trafik eski portga ketaveradi. Gratuitous ARP shu uchun yuboriladi (10-dars): frame'ning o'zi barcha switch'larda yozuvni yangilaydi. IP manzil, ARP cache va STP bu holatda sababchi emas."
  - q: "Ofisda 200 host bitta katta tarmoqda, hamma switch'lar bir-biriga ulangan, router faqat internetga chiqish uchun. ARP so'rovlari va boshqa broadcast'lar hamma hostning CPU'sini ko'taryapti. Eng to'g'ri chora qaysi?"
    options:
      - "Switch'larni tezroq modelga almashtirish: tezkor switch ortiqcha broadcast'larni o'zi filtrlaydi"
      - "Broadcast domain'ni bo'lish: bir nechta VLAN va ular orasida routing qiladigan router"
      - "Switch aging vaqtini oshirish: broadcast'lar soni keskin kamayadi"
      - "Hostlarda ARP cache'ni o'chirish: ortiqcha so'rovlar to'xtaydi"
    answer: 1
    explain: "Broadcast frame switch'larning hammasi orqali o'tib har hostga yetadi: switch bu domain'ni kengaytiradi, bo'lmaydi. Domain chegarasi router (yoki VLAN, 11-dars) bilan qo'yiladi. Aging faqat unicast jadvaliga ta'sir qiladi. ARP cache'ni o'chirish ARP so'rovlarini ko'paytiradi."
  - q: "Hujumchi bitta portdan soniyasiga minglab turli soxta source MAC'li frame yubordi va switch jadvali to'ldi. Nima o'zgaradi?"
    options:
      - "Switch o'chib qoladi va qayta yoqilguncha trafik to'xtaydi"
      - "Hujumchi porti har qanday switch'da avtomatik bloklanadi, qolgan hostlarga ta'sir bo'lmaydi"
      - "Ba'zi qonuniy unicast trafik flood qilinadi va hujumchi uni o'z portida ko'ra oladi"
      - "Hamma yozuvlar darhol eskiradi va jadval xatosiz qayta to'ladi"
    answer: 2
    explain: "Jadval cheklangan hajmda. Joy qolmasa yoki eski yozuvlar siqib chiqarilsa, destination topilmagan frame'lar noma'lum unicast sifatida flood qilinadi: switch hub'ga o'xshab ishlaydi. Port xavfsizligi (MAC soni chegarasi) shunga qarshi. Switch ko'pincha ishlashda davom etadi, shuning uchun hujum sezilmay qoladi."
  - q: "Laboratoriyada B yozuvini jadvaldan o'chirib A'dan B'ga yana ping yuborilganda switch'ning flood hisoblagichi 1 ga oshdi, C esa bitta frame oldi. Nega ARP so'rovi bo'lmadi?"
    options:
      - "A'da ARP yozuvi bor, unicast yubordi; switch B portini bilmagani uchun flood qildi"
      - "A'da ARP yozuvi yo'q edi, lekin ARP so'rovi flood hisoblagichiga hech qachon qo'shilmaydi"
      - "Switch B o'rniga ARP javobini o'zi bergan, keyin javobni hamma portlarga tarqatgan"
      - "C'ga ARP so'rovi kelgan, lekin u boshqa hostga tegishli bo'lgani uchun tcpdump'da ko'rinmagan"
    answer: 0
    explain: "ARP cache host'da, MAC table switch'da: ular mustaqil. Host B'ning MAC'ini bilgani uchun to'g'ridan-to'g'ri unicast yuboradi, switch esa destination'ni jadvaldan topa olmasdan flood qiladi. Switch ARP javobini o'zi bermaydi. Bu ikki jadvalning farqini ko'rsatadi."
  - q: "Switch'dagi ikki yozuv: 'MAC A -> port 1' va 'MAC A -> port 3' bir necha soniya ichida almashib turibdi. Bu nimani bildiradi va nima qilish kerak?"
    options:
      - "Switch buzilgan: ishlayotgan switch MAC yozuvining portini aging tugamaguncha o'zgartirmaydi"
      - "MAC flapping: L2 loop yoki bir xil MAC'li ikki qurilma belgisi, tekshirish kerak"
      - "Bu normal holat: switch yuklamani taqsimlash uchun har bir frame'da portni almashtiradi"
      - "A yozuvining aging vaqti juda qisqa, shuning uchun uni oshirish bilan muammo yo'qoladi"
    answer: 1
    explain: "Normal holatda MAC bitta portda turadi. Almashib turishi ikki sababdan: tarmoqda loop bor (bir frame ikki yo'l bilan keladi, 12-dars) yoki bitta MAC ikkita qurilmada (masalan klonlangan VM yoki noto'g'ri failover). Aging bunga aloqasi yo'q: yozuv aging'dan ancha oldin yangilanyapti. Switch bu holatda ham to'g'ri ishlaydi, lekin trafik adashadi."
task:
  title: "Learning switch yozing"
  prompt: |
    `LearningSwitch` sinfini yozing. U `ports` ta portli L2 switch modeli: `forward(inPort, frame, now)` frame kelganda uni qaysi portlarga uzatishni (o'sish tartibida portlar ro'yxati) qaytaradi.

    Qoidalar:

    - Source MAC `inPort` bilan jadvalga yoziladi (yozuvning oxirgi ko'rilgan vaqti `now`). Agar yozuv bor bo'lsa, yangi port va vaqt bilan almashtiriladi (qurilma ko'chgan bo'lishi mumkin). Group manzil (birinchi baytning eng kichik biti 1) source bo'la olmaydi, uni o'rganmang.
    - Destination group manzil (broadcast yoki multicast) bo'lsa, frame `inPort`dan tashqari hamma portga uzatiladi.
    - Destination unicast bo'lsa va jadvalda yozuv bor hamda `now - yozuv.vaqt <= agingMs` bo'lsa, frame faqat shu portga uzatiladi. Agar yozuv `inPort` ning o'zida bo'lsa, frame filtrlanadi (bo'sh ro'yxat).
    - Destination jadvalda yo'q yoki eskirgan bo'lsa, frame `inPort`dan tashqari hamma portga uzatiladi (flooding).

    Testlar turli ketma-ketliklarni (o'rganish, ko'chish, aging, group manzillar) tekshiradi.
  lang: ts
  starter: |
    type Frame = { src: string; dst: string };

    class LearningSwitch {
      constructor(public ports: number, public agingMs: number) {}

      // inPort portiga now (ms) vaqtida frame keldi. Qaysi portlarga uzatiladi?
      forward(inPort: number, f: Frame, now: number): number[] {
        // TODO: source'ni o'rganing, so'ng destination bo'yicha qaror qiling
        return [];
      }
    }

    const sw = new LearningSwitch(4, 300_000);
    const A = "02:00:00:00:00:0a", B = "02:00:00:00:00:0b";
    console.log("A -> B (jadval bo'sh):", sw.forward(0, { src: A, dst: B }, 0));
    console.log("B -> A:", sw.forward(1, { src: B, dst: A }, 10));
    console.log("A -> B:", sw.forward(0, { src: A, dst: B }, 20));
  solution: |
    type Frame = { src: string; dst: string };

    class LearningSwitch {
      private table = new Map<string, { port: number; at: number }>();
      constructor(public ports: number, public agingMs: number) {}

      private isGroup(mac: string) {
        return (parseInt(mac.slice(0, 2), 16) & 1) === 1;
      }

      // inPort portiga now (ms) vaqtida frame keldi. Qaysi portlarga uzatiladi?
      forward(inPort: number, f: Frame, now: number): number[] {
        if (!this.isGroup(f.src)) this.table.set(f.src, { port: inPort, at: now });
        const flood = () => Array.from({ length: this.ports }, (_, p) => p).filter((p) => p !== inPort);
        if (this.isGroup(f.dst)) return flood();
        const e = this.table.get(f.dst);
        if (!e || now - e.at > this.agingMs) return flood();
        return e.port === inPort ? [] : [e.port];
      }
    }

    const sw = new LearningSwitch(4, 300_000);
    const A = "02:00:00:00:00:0a", B = "02:00:00:00:00:0b";
    console.log("A -> B (jadval bo'sh):", sw.forward(0, { src: A, dst: B }, 0));
    console.log("B -> A:", sw.forward(1, { src: B, dst: A }, 10));
    console.log("A -> B:", sw.forward(0, { src: A, dst: B }, 20));
  solutionNotes: |
    - Tartib muhim: avval source o'rganiladi, keyin destination qidiriladi. Shuning uchun B'dan A'ga javob frame'i A'ning yozuvini topadi, A'dan kelgan birinchi frame esa B'ni topa olmasdan flood qilinadi.
    - Group manzillar (broadcast, multicast) hech qachon jadvalda turmaydi va source sifatida o'rganilmaydi. Destination sifatida ular doim flood qilinadi (multicast snooping bu modelda yo'q).
    - `agingMs` yozuv oxirgi marta source sifatida ko'rilgan vaqtdan hisoblanadi: destination sifatida qidirish yozuvni yangilamaydi. Shuning uchun jim turgan, faqat qabul qiladigan host'ning yozuvi ham eskiradi va unga trafik flood bo'ladi.
    - Yozuvni har safar qayta yozish station move'ni bepul beradi: qurilma boshqa portdan frame yuborishi bilan jadval yangilanadi.
    - `e.port === inPort` bo'lsa filtrlash kerak: ikkala host bir port ortidagi hub yoki boshqa switch'da bo'lsa, frame kelgan portiga qaytarilmaydi.
  checklist:
    - "Source MAC har frame'da o'rganiladi va yozuv yangi port bilan almashtiriladi (station move)"
    - "Broadcast va multicast destination ingress'dan tashqari hamma portga uzatiladi, group source o'rganilmaydi"
    - "Bilingan unicast faqat bitta portga boradi, o'sha port ingress bo'lsa frame filtrlanadi"
    - "Eskirgan yozuv bilan destination noma'lum kabi flood qilinadi (chegara: `now - at > agingMs`)"
---

## Muammo

Monitoring serveri switch'ning oddiy portiga ulangan va bir kuni `tcpdump` da boshqa serverlar orasidagi PostgreSQL trafigini ko'rsatadi. Siz unga hech qanday mirror (port mirroring) sozlamagansiz. Boshqa vaqt, virtual mashinani boshqa hypervisor'ga ko'chirdingiz: u ishlayapti, IP manzili o'sha, lekin birinchi 30-60 soniya unga hech narsa yetib bormaydi. Uchinchisi: ofis tarmog'i kengayib, 300 ta host bitta keng tarmoqda; hech kim hech narsa yuklamasa ham host'lar CPU'sining bir qismini begona so'rovlarni o'qishga sarflaydi.

Uchala holat bir savolga qaytadi: switch frame'ni qaysi portga uzatishni qanday hal qiladi, va u noto'g'ri qaror qilganda nima bo'ladi? Switch'ga hech kim "B host 2-portda" demagan. Bu dars switch'ning ichki jadvalini, uni to'ldirish qoidasini va ushbu qoidaning ikki chekka holatini (jadvalda yo'q manzil va ko'chgan manzil) ochadi.

## Asosiy g'oya

### Hub'dan switch'gacha

Eng oddiy shakl **hub**: bir portdan kelgan signalni hamma boshqa portga takrorlaydi. Hamma hamma narsani ko'radi va bir vaqtda faqat bitta qurilma yubora oladi (bitta **collision domain**). **Switch** frame'ning destination MAC'iga qaraydi va uni faqat kerakli portga uzatadi. Har port alohida collision domain, to'liq duplex rejimida to'qnashuv umuman yo'q. Bu butun farq emas: switch frame'ni to'liq qabul qiladi (store-and-forward), FCS'ni tekshiradi (8-dars) va xato frame'ni tarqatmaydi.

Savol qolyapti: switch qaysi MAC qaysi portda ekanini qayerdan biladi? Javob: **MAC learning**. Switch'ni hech kim sozlamaydi, u jadvalni kelgan frame'lardan o'zi quradi.

### MAC table

**MAC table** (forwarding database, FDB, apparat switch'larda CAM table) yozuvlari: MAC manzil, port, oxirgi ko'rilgan vaqt (VLAN ishlatilsa, VLAN raqami ham, 11-dars). Har frame uchun switch ikki ish qiladi:

1. **Learning.** Frame'ning source MAC'ini oladi va "bu MAC shu portdan keldi" deb jadvalga yozadi (bor bo'lsa port va vaqtni yangilaydi).
2. **Forwarding.** Destination MAC'ni jadvaldan qidiradi. Topilsa va port boshqa bo'lsa, frame faqat shu portga uzatiladi. Topilsa va port frame kelgan port bilan bir xil bo'lsa, frame filtrlanadi (u allaqachon manzilga yetgan). Topilmasa yoki destination group manzil bo'lsa, **flooding**: ingress'dan boshqa hamma portga uzatiladi.

Tartib muhim: source avval o'rganiladi. Shu sababli A hostning B'ga yuborgan birinchi frame'i flood qilinadi (B noma'lum), B'ning javobi esa unicast bo'ladi (A endi ma'lum, chunki uning birinchi frame'i o'rgatgan).

```mermaid
flowchart LR
  A["A (MAC a)"] --- P1["port 1"]
  B["B (MAC b)"] --- P2["port 2"]
  C["C (MAC c)"] --- P3["port 3"]
  P1 --- SW["switch: MAC table"]
  P2 --- SW
  P3 --- SW
```

Noma'lum destination'li unicast frame'ning flood qilinishi switch'ni "ishlamay qolishdan" saqlaydi: eng yomon holatda u hub'ga o'xshab ishlaydi, lekin frame yetib boradi. Narxi: begona host'lar frame'ni ko'radi va bandwidth ortiqcha sarflanadi.

### Aging va ko'chish

Jadval cheksiz emas va dunyo o'zgaradi: kabel boshqa portga ko'chiriladi, host o'chadi. Shu uchun har yozuvda oxirgi ko'rilgan vaqt bor va yozuv ma'lum muddat (**aging time**) hech qanday frame kelmasa o'chiriladi. Linux bridge'da default 300 s: `ip -d link show` da `ageing_time 30000` ko'rinadi, qiymat santisekundda. Aging faqat source sifatida ko'rilgan frame'larni hisobga oladi: faqat qabul qiladigan, hech narsa yubormaydigan host'ning yozuvi ham eskiradi va unga trafik flood qilinadi.

Ko'chish teskari tomondan ishlaydi. Qurilma boshqa portga ulanib frame yuborishi bilan yozuv yangi portga o'tadi: learning har safar portni yangilaydi. Muammo qurilma jim bo'lsa: yangi portdan hech narsa yubormaguncha switch eski portga uzatishda davom etadi. Shuning uchun virtual mashina ko'chirilganda yoki failover'da (keepalived) yangi egasi darhol gratuitous ARP yuboradi: bu bitta broadcast frame hamma switch'lardagi yozuvni yangilaydi (10-dars).

### Broadcast domain

Destination `ff:ff:ff:ff:ff:ff` bo'lgan frame har doim flood qilinadi, shu jumladan boshqa switch'larga. Hamma shu frame yetib boradigan qurilmalar to'plami **broadcast domain**. Switch'lar uni kengaytiradi, kichraytirmaydi: switch'larni ketma-ket ulash bitta katta domain beradi. Domain chegarasini router (L3 qurilma, 3-modul) yoki VLAN (11-dars) qo'yadi: router broadcast'ni uzatmaydi, har interfeysi alohida domain.

Bu nima uchun muhim: ARP, DHCP va boshqa ko'p kashf qilish protokollari broadcast ishlatadi, har host har broadcast'ni qabul qilib kernel'da qayta ishlaydi. Domain qancha katta bo'lsa, shuncha "foni" shovqin.

## Chuqurroq: jadval chegaralari va xatolar

### Algoritm aniq

Frame `p` portda `now` vaqtida keldi, `src` va `dst` MAC:

```text
if src group manzil emas: table[src] = { port: p, at: now }
if dst group manzil:       flood(p)
else if table[dst] bor va now - at <= aging:
     port == p ? tashla : forward(port)
else:                      flood(p)            # noma'lum unicast
```

Real switch'larda bu apparat jadvali (CAM): qidirish bitta vaqt birligida. Linux bridge'da xuddi shu hash jadval kernel xotirasida. Mashqda aynan shu algoritmni yozasiz.

### Jadval to'lib qolsa

Jadval hajmi cheklangan: kichik switch'larda bir necha ming yozuv, katta apparatlarda yuz minglab, Linux bridge'da esa kernel xotirasi. Joy qolmasa yangi MAC o'rganilmaydi yoki eski yozuvlar siqib chiqariladi, natijada ularga trafik flood qilinadi. Hujumchi buni ataylab qiladi (**MAC flooding**): bitta portdan minglab soxta source MAC yuboradi, jadval to'ladi, qolgan hostlarning unicast trafigi hamma portga oqa boshlaydi, hujumchi ham ko'ra oladi. Himoya: port xavfsizligi (har portda MAC soni chegarasi) va dinamik o'rganishni cheklash. Virtual muhitda (konteynerlar soni ko'p node) bridge jadvali kattalashishi ham bandwidth emas, xotira va flood muammosiga olib keladi.

### MAC flapping

Bitta MAC'ning ikki portda almashib turishi (flapping) ikkita sababga ega. Birinchisi, tarmoqda loop: frame ikki yo'l bilan switch'ga qaytib keladi va source MAC har safar boshqa portdan ko'rinadi, broadcast esa abadiy aylanadi (12-dars). Ikkinchisi, ikkita qurilma bir xil MAC bilan (klonlangan VM, noto'g'ri sozlangan failover). Switch bu holatda ham "to'g'ri ishlaydi", lekin trafik tasodifiy tomonga ketadi.

### Cut-through va store-and-forward

Switch frame'ni to'liq qabul qilib FCS'ni tekshirgandan keyin uzatsa, store-and-forward (1-dars). Ba'zi apparatlar cut-through ishlaydi: destination MAC (header'ning birinchi 6 bayti) kelishi bilan qarorni olib, frame hali kelayotganda uzata boshlaydi. Kechikish kamayadi, lekin buzilgan frame'ni ham tarqatib yuborish mumkin, chunki FCS oxirida keladi. Dastur darajasida bu farq mikrosekundlarda o'lchanadi va odatda backend uchun ahamiyatsiz.

### Unicast, multicast va filtrlash

Group destination manzillarning hammasi flood qilinadi. Faqat multicast uchun alohida mexanizm bor: switch IGMP/MLD xabarlarini tinglab (snooping) multicast'ni faqat obuna bo'lgan portlarga uzatishi mumkin. Linux bridge'da bu ham mavjud, lekin sozlanadi. Bu darsda biz oddiy (snooping'siz) holatni ko'ramiz.

## Misol: real bridge va simulyator

### Real Linux bridge

Uchta network namespace (A, B, C) har biri veth bilan bitta Linux bridge'ga ulangan. Bridge'da STP o'chiq, aging default. Kuzatuvchi C hech narsa yubormaydi, faqat `tcpdump` bilan tinglaydi.

```bash
ip link add l9br type bridge && ip link set l9br up
# har host uchun: namespace, veth juftligi, bir uchi bridge'ga
ip -d link show l9br | grep -o 'ageing_time [0-9]*'
ip netns exec l9a ping -c 1 192.0.2.12      # A -> B, ikkalasi ham jim edi
bridge fdb show br l9br | grep -v permanent
```

```text
ageing_time 30000
42:59:18:f1:61:c1 dev p9a master l9br 
36:be:aa:b2:5d:aa dev p9b master l9br 
```

Ikki dinamik yozuv paydo bo'ldi: A birinchi (ARP broadcast) frame'i bilan, B esa ARP javobi bilan o'rgatdi. C esa faqat bitta frame ko'rdi:

```text
15:56:44.135136 42:59:18:f1:61:c1 > ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request who-has 192.0.2.12 tell 192.0.2.11, length 28
```

Broadcast flood qilindi, ARP javobi, echo so'rovi va javobi esa faqat A va B orasida o'tdi: C ularni ko'rmadi. Endi B yozuvini o'chiramiz (`bridge fdb del`), A'da ARP cache bor, shuning uchun A ikki marta ping yuboradi:

```bash
bridge fdb del 36:be:aa:b2:5d:aa dev p9b master
ip netns exec l9a ping -c 2 -i 0.3 192.0.2.12
```

```text
15:56:50.584678 42:59:18:f1:61:c1 > 36:be:aa:b2:5d:aa, ethertype IPv4 (0x0800), length 98: 192.0.2.11 > 192.0.2.12: ICMP echo request, id 1847, seq 1, length 64
```

C B'ga mo'ljallangan unicast frame'ni ko'rdi (noma'lum unicast flood). Ikkinchi ping (`seq 2`) allaqachon C'ga yetmadi: B birinchi javobi bilan o'zini qayta o'rgatgan edi. Va nihoyat aging. Vaqtni 5 soniyaga tushirib (`ageing_time 500` santisekund), A'dan B'ga ping yuborib `bridge -s fdb show` ni 1, 4, 8 va 12 soniyadan keyin ko'ramiz:

```text
t=1s:
42:59:18:f1:61:c1 dev p9a used 1/1 master l9br 
36:be:aa:b2:5d:aa dev p9b used 1/1 master l9br 
t=4s:
42:59:18:f1:61:c1 dev p9a used 4/4 master l9br 
36:be:aa:b2:5d:aa dev p9b used 4/4 master l9br 
t=8s:
t=12s:
```

`used` yozuv oxirgi marta yangilanganidan beri necha soniya o'tganini ko'rsatadi. 4 soniyada yozuvlar hali bor (`used 4/4`), 8 soniyada yo'q: aging 5 soniya qilib o'rnatilgan, yozuv shu chegaradan keyin o'chdi. Aniq o'chish lahzasini biz o'lchamadik, faqat ikki kuzatuv oralig'ini bilamiz.

### Simulyatorda frame'larni kuzatish

Endi xuddi shu stsenariy modelda: uchta host (C faqat kuzatuvchi), `sim.switch` va uning `macTable()`.

```net run
const sim = new net.Sim({ seed: 1 });
const sw = sim.switch("sw1");
const a = sim.host("A", { ip: "192.0.2.11/24" });
const b = sim.host("B", { ip: "192.0.2.12/24" });
const c = sim.node("C"); // kuzatuvchi: faqat kelgan frame'larni yozib boradi
const seen: string[] = [];
c.onReceive = (_i, p) => seen.push(p.l2 === "arp" ? `ARP ${p.op}` : `${p.proto} (dst ${p.dstMac})`);
sim.connect(a, sw, { delay: 0.1 });
sim.connect(b, sw, { delay: 0.1 });
sim.connect(c, sw, { delay: 0.1 });
const who: Record<string, string> = { [a.iface.mac]: "A", [b.iface.mac]: "B", [c.iface.mac]: "C" };
const table = () => sw.macTable().map((e) => `${who[e.mac]} -> ${e.port}`).join(", ") || "(bo'sh)";

console.log("boshida jadval:", table());
a.ping("192.0.2.12", {}, (r) => console.log(`1-ping: ${r.type}, rtt ${r.rtt.toFixed(2)} ms`));
sim.run();
console.log("1-pingdan keyin jadval:", table(), "| flood:", sw.floods);
console.log("C ko'rdi:", seen.join("; "));

// B yozuvini o'chiramiz: A'ning ARP cache'i bor, shuning uchun ARP chiqmaydi, frame to'g'ridan-to'g'ri B'ga yuboriladi
seen.length = 0;
sw.table.delete(b.iface.mac);
a.ping("192.0.2.12", {}, (r) => console.log(`2-ping: ${r.type}`));
sim.run();
console.log("B yozuvi o'chirilgandan keyin: flood", sw.floods, "| C ko'rdi:", seen.join("; "), "| jadval:", table());
```

```text
boshida jadval: (bo'sh)
1-ping: echo-reply, rtt 0.80 ms
1-pingdan keyin jadval: A -> eth0, B -> eth1 | flood: 1
C ko'rdi: ARP request
2-ping: echo-reply
B yozuvi o'chirilgandan keyin: flood 2 | C ko'rdi: icmp (dst 02:00:00:00:00:03) | jadval: A -> eth0, B -> eth1
```

Real bridge bilan bir xil natija. Bo'sh jadval, birinchi pingdan keyin ikkita yozuv va bitta flood (ARP so'rovi), unga C guvoh. B yozuvi o'chirilgach ikkinchi ping A'ning ARP cache'ida B'ning MAC'i bo'lgani uchun to'g'ridan-to'g'ri unicast yuboradi, switch esa uni flood qiladi (flood 2) va C bu frame'ni ko'radi. Bu ikki jadval alohida ekanini ko'rsatadi: ARP cache host'da, MAC table switch'da (10-dars).

### Aging

Endi aging vaqtini 1 sekundga tushirib, turli vaqtlarda ping yuboramiz. Har qadamda flood hisoblagichi va C ko'rgan frame'lar o'lchanadi.

```net run
// Aging: switch jadvaldagi yozuv agingMs dan keyin eskirgan hisoblanadi
const sim = new net.Sim({ seed: 1 });
const sw = sim.switch("sw1");
sw.agingMs = 1000; // laboratoriya uchun 1 soniya (Linux bridge'da default 300 s)
const a = sim.host("A", { ip: "192.0.2.11/24" });
const b = sim.host("B", { ip: "192.0.2.12/24" });
const c = sim.node("C");
let cSaw = 0;
c.onReceive = () => cSaw++;
sim.connect(a, sw, { delay: 0.1 });
sim.connect(b, sw, { delay: 0.1 });
sim.connect(c, sw, { delay: 0.1 });

const rows: object[] = [];
function step(t: number, label: string) {
  sim.at(t, () => {
    const f0 = sw.floods, c0 = cSaw;
    a.ping("192.0.2.12", {}, () => {});
    sim.after(50, () => rows.push({ t_ms: t, hodisa: label, flood: sw.floods - f0, "C ko'rgan frame": cSaw - c0 }));
  });
}
step(0, "birinchi ping (ARP + echo)");
step(500, "yozuv yangi (500 ms)");
step(3000, "yozuv eskirgan (2.5 s jim)");
step(3500, "B qayta o'rgatildi");
sim.run();
net.table(rows);
```

```text
 t_ms | hodisa                     | flood | C ko'rgan frame
------+----------------------------+-------+-----------------
 0    | birinchi ping (ARP + echo) | 1     | 1
 500  | yozuv yangi (500 ms)       | 0     | 0
 3000 | yozuv eskirgan (2.5 s jim) | 1     | 1
 3500 | B qayta o'rgatildi         | 0     | 0
```

Birinchi pingda ARP flood bo'ldi. 500 ms da yozuvlar yangi va hech narsa tarqalmadi. 3000 ms da B 2.5 soniyadan beri jim va yozuv eskirgan: A'ning unicast frame'i yana flood bo'ldi va C uni ko'rdi, javob esa B'ni qayta o'rgatdi, shuning uchun 3500 ms da flood yo'q. Real tarmoqda bu 300 soniyaga yaqin vaqt bo'shlig'ida bo'ladi, lekin natija bir xil.

### Broadcast domain

Ikki switch bir-biriga ulangan, ularga `n` ta host va bitta jim "listener" ulangan. Har host qo'shnisini ping qiladi (bir vaqtda ishga tushgan hostlarni tasavvur qiling), listener esa kelgan broadcast'larni sanaydi.

```net run
// Broadcast domain: har host qo'shnisining MAC'ini so'raydi (masalan hamma host bir vaqtda ishga tushdi).
function domain(n: number) {
  const sim = new net.Sim({ seed: 1 });
  const sw1 = sim.switch("sw1"), sw2 = sim.switch("sw2");
  sim.connect(sw1, sw2, { delay: 0.1 }); // switch'lar orasidagi link
  const listener = sim.node("listener"); // sw2 ga ulangan, hech narsa yubormaydi
  let heard = 0;
  listener.onReceive = (_i, p) => { if (p.dstMac === "ff:ff:ff:ff:ff:ff") heard++; };
  sim.connect(listener, sw2, { delay: 0.1 });
  const hosts = [];
  for (let i = 1; i <= n; i++) {
    const h = sim.host("h" + i, { ip: `192.0.2.${i}/24` });
    sim.connect(h, i % 2 ? sw1 : sw2, { delay: 0.1 });
    hosts.push(h);
  }
  hosts.forEach((h, i) => h.ping(`192.0.2.${(i + 1) % n + 1}`, {}, () => {}));
  sim.run();
  return { hostlar: n, "listener eshitgan broadcast": heard, "sw1 flood": sw1.floods, "sw2 flood": sw2.floods };
}
net.table([domain(4), domain(16), domain(64)]);
```

```text
 hostlar | listener eshitgan broadcast | sw1 flood | sw2 flood
---------+-----------------------------+-----------+-----------
 4       | 4                           | 4         | 4
 16      | 16                          | 16        | 16
 64      | 64                          | 64        | 64
```

Listener hech narsa yubormadi, lekin har hostning ARP so'rovi ikkala switch orqali unga yetib keldi: so'rovlar soni host soniga teng, ikkala switch ham har broadcast'ni flood qildi. Hamma hostga yetgan broadcast'lar umumiy soni `n * (n - 1)` ga o'sadi (har host har boshqa hostning so'rovini oladi), shuning uchun 64 hostda har biri 63 ta begona so'rovni qabul qiladi. Bu bir martalik ishga tushish: ishlab turgan tarmoqda ARP cache'lar eskirishi bilan so'rovlar doimiy takrorlanadi.

### Mashq: learning switch

`LearningSwitch.forward` ni yozing. Frame kelganda u source'ni o'rganib, qaysi portlarga uzatilishini qaytarsin. Testlar o'rganish, ko'chish, aging va group manzillarni alohida tekshiradi.

```net run
type Frame = { src: string; dst: string };

class LearningSwitch {
  constructor(public ports: number, public agingMs: number) {}

  // inPort portiga now (ms) vaqtida frame keldi. Qaysi portlarga uzatiladi?
  forward(inPort: number, f: Frame, now: number): number[] {
    // TODO: source'ni o'rganing, so'ng destination bo'yicha qaror qiling
    return [];
  }
}

const sw = new LearningSwitch(4, 300_000);
const A = "02:00:00:00:00:0a", B = "02:00:00:00:00:0b";
console.log("A -> B (jadval bo'sh):", sw.forward(0, { src: A, dst: B }, 0));
console.log("B -> A:", sw.forward(1, { src: B, dst: A }, 10));
console.log("A -> B:", sw.forward(0, { src: A, dst: B }, 20));
```

```net test
const M = (n: number) => "02:00:00:00:00:" + n.toString(16).padStart(2, "0");
check("noma'lum unicast ingress'dan boshqa hamma portga flood qilinadi, javob esa unicast", () => {
  const s = new LearningSwitch(4, 1000);
  const a = s.forward(0, { src: M(1), dst: M(2) }, 0);
  const b = s.forward(1, { src: M(2), dst: M(1) }, 10);
  const c = s.forward(0, { src: M(1), dst: M(2) }, 20);
  return a.join() === "1,2,3" && b.join() === "0" && c.join() === "1";
});
check("broadcast va multicast doim flood, group source o'rganilmaydi", () => {
  const s = new LearningSwitch(5, 1000);
  const bc = s.forward(2, { src: M(1), dst: "ff:ff:ff:ff:ff:ff" }, 0);
  const mc = s.forward(3, { src: M(2), dst: "01:00:5e:00:00:fb" }, 1);
  s.forward(4, { src: "01:00:5e:00:00:01", dst: M(1) }, 2);
  const toGroup = s.forward(0, { src: M(3), dst: "01:00:5e:00:00:01" }, 3);
  return bc.join() === "0,1,3,4" && mc.join() === "0,1,2,4" && toGroup.join() === "1,2,3,4";
});
check("qurilma boshqa portga ko'chganda yozuv yangilanadi", () => {
  const s = new LearningSwitch(4, 1000);
  s.forward(0, { src: M(1), dst: "ff:ff:ff:ff:ff:ff" }, 0);
  const before = s.forward(1, { src: M(2), dst: M(1) }, 5);
  s.forward(3, { src: M(1), dst: "ff:ff:ff:ff:ff:ff" }, 10);
  const after = s.forward(1, { src: M(2), dst: M(1) }, 15);
  return before.join() === "0" && after.join() === "3";
});
check("aging: chegaradan oldin unicast, keyin flood", () => {
  const s = new LearningSwitch(4, 300);
  s.forward(0, { src: M(1), dst: "ff:ff:ff:ff:ff:ff" }, 0);
  const fresh = s.forward(1, { src: M(2), dst: M(1) }, 300);
  s.forward(2, { src: M(3), dst: "ff:ff:ff:ff:ff:ff" }, 0);
  const old = s.forward(1, { src: M(2), dst: M(3) }, 301);
  return fresh.join() === "0" && old.join() === "0,2,3";
});
check("yozuvni faqat source sifatida ko'rish yangilaydi", () => {
  const s = new LearningSwitch(3, 100);
  s.forward(0, { src: M(1), dst: "ff:ff:ff:ff:ff:ff" }, 0);
  s.forward(1, { src: M(2), dst: M(1) }, 90); // M(1) ga destination sifatida murojaat
  const later = s.forward(2, { src: M(3), dst: M(1) }, 150);
  return later.join() === "0,1";
});
check("destination ingress portda bo'lsa frame filtrlanadi", () => {
  const s = new LearningSwitch(3, 1000);
  s.forward(1, { src: M(1), dst: "ff:ff:ff:ff:ff:ff" }, 0);
  return s.forward(1, { src: M(2), dst: M(1) }, 5).length === 0;
});
```

Starter hamma frame uchun bo'sh ro'yxat qaytaradi (hech nima uzatilmaydi) va hech narsani o'rganmaydi, shuning uchun testlar o'tmaydi. Avval jadval strukturasini (MAC bo'yicha port va vaqt) tanlang, so'ng yuqoridagi pseudokod tartibiga amal qiling: o'rganish, group tekshiruvi, qidirish.

## Qachon qo'llamaslik kerak

- **"Switch ma'lumotni himoya qiladi" degan tasavvur.** Switch faqat odatda frame'larni kerakli portga yuboradi, bu xavfsizlik chorasi emas. Noma'lum unicast flood qilinadi, MAC flooding bilan jadvalni to'ldirish mumkin, ARP spoofing (10-dars) esa jadvalga umuman bog'liq emas. Shifrlanmagan trafik switch'li tarmoqda ham begona qo'liga tushishi mumkin: shifrlash (TLS) kerak.
- **Bitta katta tarmoq.** Hammasini bitta broadcast domain'ga qo'yish oson va tez ishlaydi, lekin domain o'sgani sari broadcast fon yuki, loop xavfi (12-dars) va xato radiusi o'sadi. Yuzlab hostdan keyin domain'ni bo'lish kerak: VLAN yoki L3 chegarasi (hozirgi ma'lumotlar markazlarida ko'pincha har rack alohida subnet).
- **Aging'ni juda qisqa yoki juda uzun qilish.** Qisqa aging jadvalni kichik ushlaydi, lekin ko'proq flood beradi, jim qurilmalarga trafik hamma portga oqadi. Juda uzun aging ko'chgan qurilmadan keyin eski yozuvni uzoq ushlaydi. Default (300 s) ko'p holatda mos, o'zgartirishdan oldin flood va flapping hisoblagichlarini o'lchang.
- **Switch'ni "router" o'rnida ishlatish.** Switch IP'ni bilmaydi: har xil subnet'lar orasida frame'ni uzata olmaydi. L3 switch ikkalasini bitta qutida birlashtiradi, lekin ichida baribir marshrutlash qarori (3-4-modullar) bor.
- **Laboratoriya jadvali = real jadval.** `sim.switch` cheksiz jadvalga, bitta aging qiymatiga va VLAN'siz ishlaydi: apparat switch'larning hajm chegarasi, port xavfsizligi va multicast snooping modelda yo'q.

## Production'da

- Linux bridge yoki Open vSwitch ishlatilsa (konteyner node'lari, KVM), jadvalni `bridge fdb show br <bridge>` bilan ko'ring: `permanent` yozuvlar bridge'ning o'z portlari, qolganlari o'rganilgan. `bridge -s fdb` yozuv yoshini beradi (`used a/b`). `bridge -d link show dev <port>` da `learning on flood on mcast_flood on bcast_flood on` kabi port bayroqlari ko'rinadi: ularni o'chirish noma'lum unicast va broadcast'ning ushbu portga flood qilinishini to'xtatadi.
- Apparat switch'larda MAC table to'lishi, flapping va port xavfsizligi buzilishi uchun hisoblagich yoki log bor (nomi ishlab chiqaruvchiga bog'liq). MAC flapping log'i loop yoki dublikat MAC'ning birinchi belgisi.
- Migratsiyadan keyin trafik uzilsa: yangi egasidan gratuitous ARP yuborilganini tekshiring (`tcpdump -nn -e arp`). Shu bilan switch yozuvi yangilanadi.
- Kuzatuvchi sifatida `tcpdump` ishlatayotganda o'zingizga mo'ljallanmagan unicast frame ko'rsangiz (`-e` bilan destination MAC o'zingizniki emas), bu noma'lum unicast flood: jadval yo'q, eskirgan yoki to'lgan. Takrorlanadigan bo'lsa, flood hisoblagichini va aging sozlamasini qarang.
- Broadcast fonini o'lchash: `tcpdump -nn -i <interfeys> -c 1000 broadcast` ni vaqt bilan o'lchab (1000 ta frame necha soniyada yig'ildi) yoki bir necha daqiqa `tcpdump ... broadcast | wc -l` bilan sanang. Domain katta bo'lsa, bu son hostlar soniga qarab o'sadi.

## Xulosa

- Switch frame'ni destination MAC bo'yicha uzatadi, jadvalni esa kelgan frame'ning source MAC'idan o'zi quradi (MAC learning): hech qanday konfiguratsiya kerak emas.
- Destination jadvalda yo'q yoki group manzil bo'lsa, frame ingress'dan boshqa hamma portga flood qilinadi. Shu sabab birinchi frame'lar va eskirgan yozuvli frame'lar begona portlarga tushadi.
- Yozuv aging time (Linux bridge'da default 300 s) hech frame kelmasa o'chadi. Qurilma boshqa portdan frame yuborishi bilan yozuv yangilanadi: shuning uchun ko'chish va failover'dan keyin gratuitous ARP kerak.
- MAC table cheklangan. To'lib qolish (MAC flooding hujumi yoki katta tarmoq) switch'ni hub'ga o'xshatadi; bitta MAC'ning portlar orasida almashishi (flapping) loop yoki dublikat MAC belgisi.
- Broadcast domain switch'lar bilan kengayadi, faqat router yoki VLAN bilan chegaralanadi. Domain qancha katta bo'lsa, har host shuncha begona broadcast'ni qayta ishlaydi.
- ARP cache host'da, MAC table switch'da: ular mustaqil ikki jadval va muammo ko'pincha ularning bir-biriga mos kelmasligida.
