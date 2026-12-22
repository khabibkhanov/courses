---
n: 1
slug: tarmoq-nima
title: "Kurs, laboratoriya va tarmoq nima: host, link, packet switching"
summary: "Kurs tuzilishi va brauzerdagi laboratoriya: haqiqiy ushlangan paketlarni net kutubxonasi bilan bayt-bayt o'qish va deterministik tarmoq simulyatori. Tarmoqning uch qismi (host, link, router/switch), packet switching va circuit switching farqi, store-and-forward, statistical multiplexing va best-effort xizmat. Real HTTP so'rovning bitta paketi qatlamlarga ajratiladi, simulyatorda 1 MB xabar turli paket o'lchamlarida yuboriladi va umumiy chiqish link'ida navbat, kechikish va yo'qolish qanday paydo bo'lishi ko'rsatiladi."
duration: 45
sources:
  - id: kurose
    note: "1-bob 'Computer Networks and the Internet': network edge (host, access network), network core (packet switching, store-and-forward, queuing delay va packet loss, circuit switching bilan taqqoslash), 'network of networks' tuzilishi"
  - id: rfc1122
    note: "1-bo'lim (Introduction): Internet arxitekturasining asosiy taxminlari, host va gateway (router) atamalari, datagram xizmati best-effort ekanligi va ishonchlilik host'lardagi end-to-end protokollarga yuklatilishi"
  - id: stevens
    note: "1-bob 'Introduction': packet switching va statistical multiplexing, end-to-end argument, Internet arxitekturasi va qatlamlarga umumiy kirish (fon sifatida)"
quiz:
  - q: "Ofisdagi 20 ta xodim bitta 100 Mbit/s Internet kanalidan foydalanadi. Har biri vaqtning ko'p qismida hech narsa yubormaydi, ba'zan qisqa muddatga 20 Mbit/s gacha yuklaydi. Nega packet switching bu holatda circuit switching'dan samaraliroq?"
    options:
      - "Packet switching'da paketlar shifrlanadi, shuning uchun har biri kanalda kamroq joy egallaydi"
      - "Packet switching'da band qilingan bo'sh ulush yo'q: sig'im shu daqiqada yuborayotganlarga bo'linadi"
      - "Circuit switching'da butun kanal navbat bilan bitta xodimga beriladi, shuning uchun qolganlar uni kutib turadi"
      - "Packet switching'da router'lar paketlarni yo'lda siqib yuboradi, shuning uchun kanalning haqiqiy sig'imi oshadi"
    answer: 1
    explain: "Circuit switching resursni oldindan band qiladi: band qilingan ulush ishlatilmasa ham bo'sh turadi. Trafik portlovchi (bursty) bo'lsa, bir vaqtda faol bo'lganlar kam, shuning uchun umumiy kanalni statistik bo'lish ko'proq foydalanuvchiga xizmat qiladi. Narxi: hamma bir vaqtda yuklasa, navbat va yo'qolish paydo bo'ladi. Shifrlash va siqish packet switching'ning xususiyati emas; butun kanal navbat bilan bitta xodimga beriladi degan fikr circuit switching'ni noto'g'ri tasvirlaydi (u kanalni ulushlarga bo'ladi)."
  - q: "Router 10 Mbit/s link'dan 1500 baytli paketni qabul qilyapti. Paketning birinchi bayti kelgan zahoti uni keyingi link'ga uzatishni boshlay oladimi?"
    options:
      - "Yo'q: store-and-forward router paketni to'liq qabul qilib bo'lmaguncha keyingi link'ga uzatmaydi"
      - "Ha: router har baytni kelishi bilan chiqishga uzatadi, shuning uchun paket o'lchami kechikishga ta'sir qilmaydi"
      - "Ha, agar paket UDP bo'lsa: TCP segmentlari tartib saqlanishi uchun router'da to'liq yig'ilishi shart"
      - "Yo'q, chunki router har bir paketni avval diskka yozib oladi va faqat keyin diskdan o'qib uzatadi"
    answer: 0
    explain: "Store-and-forward'da router avval butun paketni oladi (checksum va manzilni tekshirish uchun ham kerak), keyin uni chiqish link'ida uzatadi. Shuning uchun N hop'li yo'lda bitta paket N marta L/R uzatish vaqtini yig'adi. Cut-through switch'lar mavjud, lekin bu transport protokoliga bog'liq emas, disk esa umuman ishtirok etmaydi."
  - q: "Darsdagi simulyatsiyada 1 MB xabar 1472 baytli payload'lar bilan 827 ms da, 200 baytli payload'lar bilan esa 924 ms da yetib keldi. Kichik paketlarda vaqt nega oshdi?"
    options:
      - "Kichik paketlar sekin link navbatida ko'proq yo'qoladi va ular qayta yuborilishi kerak bo'ladi"
      - "Router kichik paketlarni sekinroq qayta ishlaydi, chunki har biri uchun alohida vaqt sarflanadi"
      - "Kichik paketning propagation delay'i kattaroq, chunki bu kechikish paket o'lchamiga bog'liq"
      - "Har paketga 28 bayt UDP/IP header qo'shiladi, mayda paketlarda bu ortiqcha yuk ulushi oshadi"
    answer: 3
    explain: "5000 ta paketning har biri 228 bayt bo'lib uzatiladi, ya'ni 1.14 MB: 14% ortiqcha bayt 10 Mbit/s link'da 110 ms atrofida qo'shimcha vaqt beradi. Simulyatsiyada yo'qolish yo'q, router qayta ishlash vaqti nolga teng, propagation esa faqat masofaga (link kechikishiga) bog'liq."
  - q: "Xuddi shu simulyatsiyada xabarni bitta 1 MB paket qilib yuborish (892 ms) 1472 baytli paketlardan (827 ms) sekinroq chiqdi. Asosiy sabab nima?"
    options:
      - "Katta paket ikkinchi link oldidagi to'lgan navbatda boshqa paketlarni uzoq kutdi"
      - "Pipelining yo'qoladi: router butun 1 MB ni olmaguncha keyingi link'ga uzata olmaydi"
      - "Katta paket MTU'dan oshgani uchun fragmentatsiya qilindi va fragmentlarni qayta yig'ish vaqt oldi"
      - "Katta paketning checksum'ini router va server hisoblashi kichik paketlarnikidan ancha uzoq davom etdi"
    answer: 1
    explain: "Store-and-forward'da yagona paket birinchi link'da 80 ms, ikkinchisida 800 ms uzatiladi va bu vaqtlar qo'shiladi. Paketlarga bo'linganda birinchi link keyingi paketni uzatayotganda ikkinchi link oldingisini uzatadi, shuning uchun yig'indiga faqat bitta kichik paketning tez link'dagi vaqti qo'shiladi. Simulyatsiyada fragmentatsiya va checksum vaqti modellashtirilmagan, navbat esa bo'sh edi."
  - q: "Uch host umumiy 1 Mbit/s chiqish link'iga jami 2 Mbit/s yuklama berganda nima bo'ldi va bu qaysi xususiyatning oqibati?"
    options:
      - "Router yuboruvchilarga 'sekinroq yuboring' degan xabar jo'natdi va paketlar yo'qolmadi: IP oqimni o'zi boshqaradi"
      - "Link vaqtincha 2 Mbit/s ga moslashdi va hamma paket yetdi: IP sig'imni o'zi ajratadi"
      - "Navbat to'ldi, kechikish 16 ms dan 115 ms gacha o'sdi va ortiqchasi tashlandi: IP best-effort xizmat"
      - "Server bir vaqtda kelgan paketlarni rad etib, ularni qayta yuborishni so'radi: IP yetkazishni kafolatlaydi"
    answer: 2
    explain: "Kirish tezligi chiqish sig'imidan katta bo'lsa, ortiqcha paketlar navbatga tushadi (queuing delay), navbat to'lsa tashlanadi (packet loss). IP bu holatda hech kimga xabar bermaydi va qayta yubormaydi: yo'qolganini sezish va tezlikni pasaytirish transport qatlamining ishi (TCP, 44 va 49-darslar). Link sig'imi o'zgarmaydi, server esa yetib kelmagan paketni ko'rmaydi ham."
  - q: "Laboratoriyadagi simulyator bilan haqiqiy Linux tarmog'i orasidagi to'g'ri munosabat qaysi?"
    options:
      - "Deterministik o'quv modeli: mexanizmlarni aniq ko'rsatadi, lekin millisekundlari real o'lchov emas"
      - "Brauzerdan haqiqiy paketlar yuboradigan vosita, shuning uchun natijasi real Internet tezligidir"
      - "Linux kernel kodining WASM nusxasi, shuning uchun natijalari haqiqiy serverdagi bilan bir xil"
      - "Tasodifiy model: seed bir xil bo'lsa ham har ishga tushirishda natija boshqacha chiqadi"
    answer: 0
    explain: "Brauzer kodi haqiqiy socket ochmaydi, simulyator esa o'zining hodisalar navbatida ishlaydi. Seed bir xil bo'lsa natija ham bir xil, shuning uchun mashqlar avtomatik tekshiriladi. Kernel'dagi pacing, TSO kabi ko'p tafsilot modellashtirilmagan: kurs ularni tcpdump, ss va boshqa asboblarning real chiqishi bilan alohida ko'rsatadi."
task:
  title: "Store-and-forward kalkulyatori"
  prompt: |
    `lastArrival(sizes, hops)` funksiyasini yozing. U oxirgi paket qabul qiluvchiga to'liq yetib kelgan vaqtni (ms) qaytaradi.

    - `sizes` - paketlarning link'dagi to'liq o'lchami baytlarda, yuborish tartibida. Hamma paket 0-vaqtda birinchi link navbatiga qo'yiladi.
    - `hops` - yo'ldagi link'lar tartib bilan: `bandwidth` (bit/s) va `delay` (bir tomonga propagation, ms).
    - Har tugun store-and-forward ishlaydi: paket to'liq kelmaguncha keyingi link'da uzatilmaydi. Har link bir vaqtda bitta paket uzatadi, qolganlari FIFO navbatda kutadi (navbat cheksiz, yo'qolish yo'q). Router'da qayta ishlash vaqti nolga teng.

    Testlar natijangizni xuddi shu topologiyani `net.Sim` da yurgizib olingan vaqt bilan solishtiradi (1 mikrosekund aniqlikda).
  lang: ts
  starter: |
    type Hop = { bandwidth: number; delay: number }; // bit/s, ms

    // Oxirgi paket qabul qiluvchiga yetib kelgan vaqt (ms).
    function lastArrival(sizes: number[], hops: Hop[]): number {
      // TODO: har link'da uzatish vaqti (bayt * 8 / bandwidth), navbat va propagation'ni hisobga oling.
      let t = 0;
      for (const h of hops) t += h.delay;
      return t;
    }

    console.log(lastArrival([1500], [{ bandwidth: 10e6, delay: 5 }]));
    console.log(lastArrival([1500, 1500, 1500], [{ bandwidth: 100e6, delay: 1 }, { bandwidth: 10e6, delay: 20 }]));
  solution: |
    type Hop = { bandwidth: number; delay: number }; // bit/s, ms

    // Oxirgi paket qabul qiluvchiga yetib kelgan vaqt (ms).
    function lastArrival(sizes: number[], hops: Hop[]): number {
      // arrive[k] - k-paket joriy link boshiga (navbatiga) to'liq kelgan vaqt.
      let arrive = sizes.map(() => 0);
      for (const h of hops) {
        let free = 0; // link oldingi paketni uzatib bo'ladigan vaqt
        arrive = arrive.map((t, k) => {
          const start = Math.max(t, free); // paket kelgan va link bo'shagan payt
          free = start + ((sizes[k] * 8) / h.bandwidth) * 1000;
          return free + h.delay; // oxirgi bit narigi uchga yetib boradi
        });
      }
      return arrive[arrive.length - 1];
    }

    console.log(lastArrival([1500], [{ bandwidth: 10e6, delay: 5 }]));
    console.log(lastArrival([1500, 1500, 1500], [{ bandwidth: 100e6, delay: 1 }, { bandwidth: 10e6, delay: 20 }]));
  solutionNotes: |
    - Har link uchun ikki vaqtni kuzatamiz: paket link navbatiga qachon kelgani (`arrive`) va link qachon bo'shashi (`free`). Paket uzatilishi `max(arrive, free)` da boshlanadi: bu navbatda kutish (queuing delay).
    - Uzatish vaqti `bayt * 8 / bandwidth` soniya, ya'ni `* 1000` ms. Oxirgi bit uzatilgandan keyin u yana `delay` ms yo'lda yuradi: keyingi tugun paketni shu paytda to'liq oladi (store-and-forward).
    - Link'lar ketma-ket qayta ishlanadi: bir link'ning chiqish vaqtlari keyingisining kirish vaqtlari bo'ladi. FIFO bo'lgani uchun paketlar tartibi o'zgarmaydi.
    - Bir xil o'lchamli N paket uchun natija yopiq formulaga keladi: `sum(L/R_i + d_i) + (N - 1) * L / min(R_i)`. Shuning uchun tez va sekin link'larning tartibi bu holatda natijani o'zgartirmaydi, turli o'lchamli paketlarda esa rekurrensiya kerak.
  checklist:
    - "Uzatish vaqti bit/s dan millisekundga to'g'ri o'tkazilgan (`* 8`, `* 1000`)"
    - "Paket link band bo'lsa kutadi: `max(kelish, link bo'shashi)`"
    - "Propagation delay har link'da, uzatish tugagandan keyin qo'shiladi"
    - "Turli o'lchamli paketlar va sekin link o'rtada bo'lgan holat ham to'g'ri"
---

## Muammo

Mobil ilovangiz GPS trekerlardan kelgan nuqtalarni API orqali oladi. Kunduzi so'rovlar 80 ms da qaytadi, kechqurun esa xuddi shu so'rov ba'zan 600 ms, ba'zan 3 soniya oladi, ba'zida `ETIMEDOUT` bilan tugaydi. Server CPU'si bo'sh, ma'lumotlar bazasi ham tez. Jamoada "tarmoq sekin" degan gap aylanadi, lekin bu gap hech narsani tushuntirmaydi: tarmoqning qaysi qismi sekin? Kechikish qayerda yig'iladi? Nega u bir xil emas? So'rov nega butunlay yo'qolishi mumkin?

Bu savollarga javob berish uchun tarmoqni qora quti sifatida emas, aniq qismlardan iborat tizim sifatida ko'rish kerak: ma'lumot qanday bo'laklarga bo'linadi, bu bo'laklar qanday yo'l bosadi, yo'lda qayerda kutadi va qayerda tashlanadi. Bu kurs aynan shuni o'rgatadi: Ethernet frame'dan boshlab IP, TCP, DNS, HTTP, TLS orqali load balancer va Kubernetes tarmog'igacha. Har mavzuda biz mexanizmni o'z ko'zimiz bilan ko'ramiz: haqiqiy ushlangan paketlarning baytlarida va natijasi har safar bir xil chiqadigan simulyatorda.

## Asosiy g'oya

### Kurs va laboratoriya

Kurs 11 moduldan iborat: asoslar va asboblar, link qatlami (Ethernet, switch, ARP), IP qatlami, routing, transport (UDP va TCP), congestion control, socket dasturlash va Node.js, DNS, HTTP (1.1, 2 va 3), TLS, infratuzilma va debugging. Har dars bir xil tuzilishda: production'dagi muammo, mexanizmning o'zi, ichki tafsilotlar, laboratoriya va mashq, qachon bu yondashuv zarar qiladi, nimani o'lchash kerak.

Laboratoriya brauzerning o'zida ishlaydi. `net run` bloklaridagi kod TypeScript, unga `net` kutubxonasi oldindan ulangan. Kutubxonaning ikki qismi bor:

1. **Baytlar.** `net.hex` haqiqiy paket dump'ini (masalan `tcpdump -XX` chiqishini) baytlarga aylantiradi, `net.dissect` uni Wireshark kabi qatlamlarga ajratadi, `net.ipv4.decode`, `net.tcp.decode`, `net.dns.decode` va boshqalar alohida protokollarni o'qiydi. Kursdagi dump'lar shu dars yozilgan muhitda `tcpdump` bilan haqiqatan ushlangan.
2. **Simulyator.** `net.Sim` - discrete-event simulyator: host, router, switch, link (delay, bandwidth, navbat, yo'qolish) va ular ustida IP, ARP, ICMP, UDP va TCP. U deterministik: bir xil kod bir xil natija beradi, shuning uchun mashqlarni avtomatik tekshirish mumkin. Bu o'quv modeli, real Linux kernel emas: undagi millisekundlarni real tarmoq o'lchovi deb qabul qilmang. Real asboblar (`tcpdump`, `ss`, `ip`, `dig`, `curl`, `openssl`) chiqishi darslarda alohida ko'rsatiladi.

Brauzerda haqiqiy socket ochib bo'lmaydi, shuning uchun laboratoriya Internet'ga chiqmaydi: hammasi baytlar va model ustida.

### Tarmoqning uch qismi

Har qanday kompyuter tarmog'i uch xil narsadan tuziladi:

- **Host** (end system) - ilova ishlaydigan qurilma: noutbuk, telefon, server, Kubernetes pod'i, GPS treker. Ma'lumot host'da paydo bo'ladi va host'da iste'mol qilinadi.
- **Link** - ikki qurilmani bog'laydigan kanal: mis kabel, optik tola, Wi-Fi radiokanali, ma'lumotlar markazidagi virtual interfeys. Link'ning ikki asosiy parametri bor: bandwidth (sekundiga necha bit uzata oladi) va propagation delay (signal bir uchdan ikkinchisiga qancha vaqtda yetadi).
- **Packet switch** - ma'lumotni bir link'dan qabul qilib, boshqasiga uzatadigan oraliq qurilma. Bitta lokal tarmoq ichida bu switch (2-modul), tarmoqlar orasida router (3-4-modullar).

Internet - minglab mustaqil tarmoqlarning router'lar orqali bir-biriga ulanishi, "network of networks". Uyingizdagi Wi-Fi router, provayderning tarmog'i, ma'lumotlar markazi tarmog'i va ular orasidagi magistral kanallar alohida tashkilotlarga tegishli, lekin hammasi bir xil qoidalar (protokollar) bilan gaplashadi.

### Packet switching

Ilova yuborgan ma'lumot (HTTP so'rov, JSON javob, video bo'lagi) tarmoqda bir butun bo'lib yurmaydi. U **packet**larga bo'linadi: har biri bir necha yuz yoki ming bayt, boshida manzil va boshqaruv ma'lumotlari bo'lgan header bilan. Har packet tarmoqda mustaqil yuradi: har router uning header'ini o'qiydi va qaysi link'ga uzatishni o'zi hal qiladi. Bu usul **packet switching** deyiladi.

Muqobil usul - **circuit switching**: an'anaviy telefon tarmog'idagi kabi aloqa boshlanishidan oldin yo'l bo'ylab har link'da sig'imning bir qismi (masalan, vaqt bo'lagi yoki chastota) shu suhbat uchun band qilinadi. Band qilingan ulush kafolatlangan: navbat yo'q, kechikish o'zgarmas. Lekin suhbatdoshlar jim tursa ham bu ulush boshqalarga berilmaydi.

Kompyuter trafigi portlovchi (bursty): brauzer sahifa ochganda bir soniya ichida megabaytlab ma'lumot so'raydi, keyin daqiqalab hech narsa yubormaydi. Bunday trafik uchun resursni oldindan band qilish isrof. Packet switching'da link sig'imi shu daqiqada ma'lumot yuborayotganlar orasida bo'linadi. Bu **statistical multiplexing** deyiladi: 100 Mbit/s kanal 20 ta foydalanuvchiga xizmat qila oladi, chunki ularning hammasi bir vaqtda yuklashi ehtimoli kam.

Bu samaradorlikning narxi bor. Agar bir vaqtda kanal sig'imidan ko'proq ma'lumot kelsa, ortiqcha paketlar router xotirasidagi navbatda kutadi. Navbat qancha uzun bo'lsa, kechikish shuncha ko'p. Navbat to'lsa, yangi kelgan paket tashlanadi. Kechqurun so'rovlaringiz nega sekinlashishining birinchi sababi shu: yo'ldagi qaysidir link'da navbat o'smoqda.

### Best-effort va end-to-end

IP qatlami paketni yetkazishga harakat qiladi, lekin hech narsani kafolatlamaydi: paket yo'qolishi, kechikishi, tartibi o'zgarishi yoki ikki marta kelishi mumkin. Bu **best-effort** xizmat. Router yo'qolgan paket uchun hech kimga xabar bermaydi va uni qayta yubormaydi. Ishonchlilik (qayta yuborish, tartibni tiklash, tezlikni moslash) chekkadagi host'larga, transport protokoliga (TCP) yuklatilgan. Bu qaror tarmoq yadrosini oddiy va tez qiladi, murakkablikni esa chekkaga chiqaradi. RFC 1122 Internet arxitekturasini aynan shunday tasvirlaydi: router'lar datagram'larni best-effort uzatadi, end-to-end ishonchlilik host'lardagi protokollarning ishi.

## Chuqurroq: paket yo'lda qayerda vaqt yo'qotadi

### Store-and-forward

Oddiy router paketni **store-and-forward** usulida uzatadi: avval butun paketni qabul qiladi, keyin uni chiqish link'ida uzatishni boshlaydi. Paketni to'liq olish kerak, chunki router header'ni tekshiradi (checksum, manzil) va qaysi chiqishga yuborishni hal qiladi.

L bayt paketni R bit/s link'da uzatish `L * 8 / R` soniya oladi. Bu **transmission delay**. 1500 baytli paket 10 Mbit/s link'da 1.2 ms, 1 Gbit/s link'da 12 mikrosekund uzatiladi. Signal esa yo'lda yana **propagation delay** qadar yuradi: optik tolada yorug'lik 1000 km ni 5 ms atrofida bosib o'tadi. Store-and-forward'da har hop o'zining transmission delay'ini qo'shadi, shuning uchun bitta paketning yo'ldagi vaqti har link uchun `L*8/R + d` yig'indisi.

Agar xabar ko'p paketga bo'lingan bo'lsa, link'lar **parallel** ishlaydi: router birinchi paketni ikkinchi link'da uzatayotganda, host birinchi link'da ikkinchi paketni uzatadi. Bu pipelining. Shuning uchun katta ma'lumotni kichik paketlarga bo'lish yo'l bo'ylab umumiy vaqtni kamaytiradi. Lekin juda kichik paketlar ham yomon: har paketning header'i bor (UDP/IP uchun 28 bayt, TCP/IP uchun odatda 40-52 bayt) va paketlar kichraygan sari header'lar ulushi oshadi.

### To'rt xil kechikish

Paketning bitta hop'dagi kechikishi to'rt qismdan iborat: processing (header'ni o'qish va qaror qabul qilish, zamonaviy router'da mikrosekundlar), queuing (navbatda kutish, 0 dan yuzlab millisekundgacha), transmission (`L*8/R`) va propagation (masofa). Ulardan faqat queuing delay yuklamaga bog'liq va tasodifiy o'zgaradi. Kunduzi 80 ms, kechqurun 600 ms bo'layotgan so'rovning farqi deyarli har doim shu navbatlarda. To'rt kechikish va bandwidth-delay product 4-darsda batafsil.

### Paket ichida nima bor

Paket faqat sizning ma'lumotingiz emas. Ilova HTTP so'rovini yozadi, transport qatlami (TCP) unga port va sequence raqamli header qo'shadi, IP qatlami manbadan manzilgacha header qo'shadi, link qatlami (Ethernet) esa shu link'dagi keyingi qurilmaning MAC manzilini qo'shadi. Bu qatlamlar va inkapsulatsiya 2-darsda batafsil, lekin laboratoriyada hozir ko'rib qo'yamiz.

## Misol: haqiqiy paket va simulyator

### Bitta HTTP so'rov paketi

Quyidagi paket ikki network namespace orasidagi veth juftligida `curl http://192.0.2.20:8080/` bajarilganda `tcpdump` bilan ushlangan. Ushlash qanday qilingani:

```bash
ip netns exec c1 tcpdump -i v-c -nn -w l1.pcap 'tcp port 8080' &
ip netns exec c1 curl -s -o /dev/null http://192.0.2.20:8080/
tcpdump -nn -r l1.pcap
```

```text
15:47:16.176188 IP 192.0.2.10.50404 > 192.0.2.20.8080: Flags [S], seq 998719635, win 64240, options [mss 1460,sackOK,TS val 941813024 ecr 0,nop,wscale 10], length 0
15:47:16.176291 IP 192.0.2.20.8080 > 192.0.2.10.50404: Flags [S.], seq 3393498820, ack 998719636, win 65160, options [mss 1460,sackOK,TS val 2025209850 ecr 941813024,nop,wscale 10], length 0
15:47:16.176302 IP 192.0.2.10.50404 > 192.0.2.20.8080: Flags [.], ack 1, win 63, options [nop,nop,TS val 941813024 ecr 2025209850], length 0
15:47:16.176421 IP 192.0.2.10.50404 > 192.0.2.20.8080: Flags [P.], seq 1:79, ack 1, win 63, options [nop,nop,TS val 941813025 ecr 2025209850], length 78: HTTP: GET / HTTP/1.1
```

Birinchi uch qator TCP ulanishini o'rnatish (40-dars), to'rtinchisi HTTP so'rovning o'zi. To'rtinchi paketni `tcpdump -XX` bilan hex ko'rinishda olib, laboratoriyada ochamiz:

```net run
const pkt = net.hex(`
  0x0000:  5234 05d4 e3b4 6625 86d2 cc8f 0800 4500  R4....f%......E.
  0x0010:  0082 859c 4000 4006 30bb c000 020a c000  ....@.@.0.......
  0x0020:  0214 c4e4 1f90 3b87 4094 ca44 aec5 8018  ......;.@..D....
  0x0030:  003f 854f 0000 0101 080a 3822 ed21 78b6  .?.O......8".!x.
  0x0040:  3ffa 4745 5420 2f20 4854 5450 2f31 2e31  ?.GET./.HTTP/1.1
  0x0050:  0d0a 486f 7374 3a20 3139 322e 302e 322e  ..Host:.192.0.2.
  0x0060:  3230 3a38 3038 300d 0a55 7365 722d 4167  20:8080..User-Ag
  0x0070:  656e 743a 2063 7572 6c2f 382e 352e 300d  ent:.curl/8.5.0.
  0x0080:  0a41 6363 6570 743a 202a 2f2a 0d0a 0d0a  .Accept:.*/*....`);
console.log(net.dissect(pkt));

const eth = net.ethernet.decode(pkt);
const ip = net.ipv4.decode(eth.payload);
const tcp = net.tcp.decode(ip.payload, ip);
net.table([
  { qatlam: "Ethernet header", bayt: pkt.length - eth.payload.length },
  { qatlam: "IPv4 header", bayt: ip.headerLength },
  { qatlam: "TCP header", bayt: tcp.headerLength },
  { qatlam: "HTTP (ilova ma'lumoti)", bayt: tcp.payload.length },
  { qatlam: "jami", bayt: pkt.length },
]);
```

```text
Ethernet II, Src: 66:25:86:d2:cc:8f, Dst: 52:34:05:d4:e3:b4
  Type: IPv4 (0x0800)
Internet Protocol Version 4, Src: 192.0.2.10, Dst: 192.0.2.20
  Header Length: 20 bytes, Total Length: 130
  DSCP: 0, ECN: 0
  Identification: 0x859c (34204)
  Flags: DF=1 MF=0, Fragment Offset: 0
  Time to Live: 64
  Protocol: TCP (6)
  Header Checksum: 0x30bb [correct]
Transmission Control Protocol, Src Port: 50404, Dst Port: 8080, Seq: 998719636, Ack: 3393498821, Len: 78
  Header Length: 32 bytes
  Flags: 0x018 [ACK, PSH]
  Window: 63
  Checksum: 0x854f [correct]
  Options: TSval=941813025 TSecr=2025209850
Hypertext Transfer Protocol
  GET / HTTP/1.1
  Host: 192.0.2.20:8080
  User-Agent: curl/8.5.0
  Accept: */*
 qatlam                 | bayt
------------------------+------
 Ethernet header        | 14
 IPv4 header            | 20
 TCP header             | 32
 HTTP (ilova ma'lumoti) | 78
 jami                   | 144
```

144 baytdan 78 tasi `curl` yozgan so'rov, qolgan 66 bayt yo'lda paketni boshqarish uchun qo'shilgan header'lar. Ethernet header'ida keyingi qurilmaning MAC manzili (bu yerda veth'ning narigi uchi), IPv4 header'ida manba va manzil IP (`192.0.2.10` dan `192.0.2.20` ga), TTL va checksum, TCP header'ida portlar (`50404` dan `8080` ga), sequence va ACK raqamlari. Ikkala checksum `correct`: ushlash checksum offload o'chirilgan interfeysda qilingan, aks holda kernel TCP checksum'ini tarmoq kartasiga qoldiradi va `tcpdump` uni noto'g'ri ko'rsatadi (16 va 39-darslar). Har maydonni keyingi darslarda bayt-bayt o'qiymiz.

### 1 MB xabar: paket o'lchami nimani o'zgartiradi

Endi simulyatorda topologiya quramiz: mijoz 100 Mbit/s link (2 ms) orqali router'ga, router 10 Mbit/s link (10 ms) orqali serverga ulangan. 1 000 000 bayt ma'lumotni UDP paketlarida turli payload o'lchami bilan yuboramiz va oxirgi paket qachon yetib kelganini o'lchaymiz. Har UDP paketga 8 bayt UDP va 20 bayt IP header qo'shiladi.

```net run
function send(total: number, payload: number) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const r = sim.router("r1");
  const b = sim.host("server", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
  sim.connect(a, r, { delay: 2, bandwidth: 100e6 }, { b: "10.0.1.1/24" });
  sim.connect(r, b, { delay: 10, bandwidth: 10e6 }, { a: "10.0.2.1/24" });
  let got = 0, last = 0;
  b.udpBind(9000, (m) => { got += m.size; last = sim.now; });
  for (let sent = 0; sent < total; sent += payload) a.udpSend("10.0.2.2", 9000, null, { size: Math.min(payload, total - sent) });
  sim.run();
  return { payload, paketlar: Math.ceil(total / payload), qabul_qilindi: got, oxirgi_paket_ms: last.toFixed(1) };
}
net.table([send(1_000_000, 1_000_000), send(1_000_000, 64_000), send(1_000_000, 1472), send(1_000_000, 200)]);
```

```text
 payload | paketlar | qabul_qilindi | oxirgi_paket_ms
---------+----------+---------------+-----------------
 1000000 | 1        | 1000000       | 892.0
 64000   | 16       | 1000000       | 817.5
 1472    | 680      | 1000000       | 827.4
 200     | 5000     | 1000000       | 924.0
```

Natijani qo'lda tekshiramiz. Bitta 1 MB paket: birinchi link'da `1000028 * 8 / 100e6` = 80 ms uzatiladi, 2 ms yo'l yuradi, router uni to'liq olgandan keyin ikkinchi link'da 800 ms uzatadi va yana 10 ms. Jami 892 ms: link'lar navbat bilan ishladi. 1472 baytli payload'da har paket 1500 bayt: birinchi paket 0.12 + 2 + 1.2 + 10 = 13.3 ms da yetadi, keyingi 679 tasi sekin link'dan har 1.2 ms da bittadan chiqadi. Ikki link parallel ishlagani uchun 65 ms yutdik. 200 baytli payload'da esa header'lar har paketning 12% ini tashkil qiladi va sekin link'da 1.14 MB uzatiladi: 100 ms dan ortiq yo'qotdik. Haqiqiy tarmoqda paket o'lchami yuqoridan MTU bilan cheklangan (Ethernet'da odatda 1500 bayt, 14-dars), shuning uchun 1 MB lik "paket" faqat modelda mumkin.

### Umumiy link: navbat, kechikish va yo'qolish

Endi statistical multiplexing'ning narxini ko'ramiz. Bir nechta host bitta router orqali 1 Mbit/s chiqish link'iga ulangan, router navbati 10 paket. Har host har 15 ms da 1250 baytli paket yuboradi, ya'ni 0.67 Mbit/s.

```net run
function scenario(hosts: number) {
  const sim = new net.Sim({ seed: 1 });
  const r = sim.router("r1");
  const srv = sim.host("server", { ip: "10.0.9.2/24", gateway: "10.0.9.1" });
  const { link } = sim.connect(r, srv, { delay: 5, bandwidth: 1e6, queue: 10 }, { a: "10.0.9.1/24" });
  const delays: number[] = [];
  srv.udpBind(9000, (m) => delays.push(sim.now - (m.data as number)));
  for (let i = 1; i <= hosts; i++) {
    const h = sim.host("h" + i, { ip: `10.0.${i}.2/24`, gateway: `10.0.${i}.1` });
    sim.connect(h, r, { delay: 1, bandwidth: 100e6 }, { b: `10.0.${i}.1/24` });
    for (let k = 0; k < 40; k++) sim.after(k * 15 + i, () => h.udpSend("10.0.9.2", 9000, sim.now, { size: 1222 }));
  }
  sim.run();
  const st = link.stats[0];
  return { hostlar: hosts, yuklama: (hosts * 0.667).toFixed(2) + " Mbit/s", yuborildi: st.sent, tashlandi: st.queueDrops,
    max_navbat: st.maxQueue, min_ms: Math.min(...delays).toFixed(1), max_ms: Math.max(...delays).toFixed(1) };
}
net.table([scenario(1), scenario(2), scenario(3)]);
```

```text
 hostlar | yuklama     | yuborildi | tashlandi | max_navbat | min_ms | max_ms
---------+-------------+-----------+-----------+------------+--------+--------
 1       | 0.67 Mbit/s | 40        | 0         | 0          | 16.1   | 16.1
 2       | 1.33 Mbit/s | 80        | 11        | 10         | 16.1   | 115.1
 3       | 2.00 Mbit/s | 120       | 51        | 10         | 16.1   | 115.1
```

Bitta host'da yuklama link sig'imidan kichik: navbat bo'sh, har paket 16.1 ms da yetadi (1 + 0.1 + 10 + 5). Ikki host'da kirish chiqishdan tez: navbat to'ladi, oxirgi paketlar 10 ta paket orqasida 100 ms kutadi va ortiqchasi tashlanadi. Uch host'da yo'qolish 42% ga yetdi, maksimal kechikish esa o'smadi: navbat 10 paketdan uzun bo'lolmaydi. Bu ikki holatni eslab qoling: katta navbat yo'qolishni kamaytiradi, lekin kechikishni oshiradi (bufferbloat, 53-dars). Hech qaysi host'ga paket tashlangani haqida xabar kelmadi: best-effort.

### Mashq: store-and-forward kalkulyatori

`lastArrival` funksiyasini yozing: paketlar o'lchamlari va yo'ldagi link'lar berilganda oxirgi paket qabul qiluvchiga qachon to'liq yetib kelishini hisoblasin. Testlar javobni simulyatordagi o'lchov bilan solishtiradi.

```net run
type Hop = { bandwidth: number; delay: number }; // bit/s, ms

// Oxirgi paket qabul qiluvchiga yetib kelgan vaqt (ms).
function lastArrival(sizes: number[], hops: Hop[]): number {
  // TODO: har link'da uzatish vaqti (bayt * 8 / bandwidth), navbat va propagation'ni hisobga oling.
  let t = 0;
  for (const h of hops) t += h.delay;
  return t;
}

console.log(lastArrival([1500], [{ bandwidth: 10e6, delay: 5 }]));
console.log(lastArrival([1500, 1500, 1500], [{ bandwidth: 100e6, delay: 1 }, { bandwidth: 10e6, delay: 20 }]));
```

```net test
function simulate(sizes: number[], hops: Hop[]): number {
  const sim = new net.Sim({ seed: 1 });
  const nodes = [sim.host("client"), ...hops.slice(1).map((_, i) => sim.router("r" + (i + 1))), sim.host("server")];
  hops.forEach((h, i) => sim.connect(nodes[i], nodes[i + 1], h, { a: `10.0.${i}.1/24`, b: `10.0.${i}.2/24` }));
  nodes.slice(0, -1).forEach((n, i) => n.route("0.0.0.0/0", `10.0.${i}.2`));
  let last = -1;
  nodes[nodes.length - 1].udpBind(9000, () => (last = sim.now));
  for (const s of sizes) nodes[0].udpSend(`10.0.${hops.length - 1}.2`, 9000, null, { size: s - 28 });
  sim.run();
  return last;
}
const same = (sizes: number[], hops: Hop[]) => Math.abs(lastArrival(sizes, hops) - simulate(sizes, hops)) < 1e-3;
check("bitta paket, bitta link: uzatish + propagation", () => same([1500], [{ bandwidth: 10e6, delay: 5 }]));
check("uch paket, tez link'dan keyin sekin link", () => same([1500, 1500, 1500], [{ bandwidth: 100e6, delay: 1 }, { bandwidth: 10e6, delay: 20 }]));
check("uch paket, sekin link'dan keyin tez link", () => same([1500, 1500, 1500], [{ bandwidth: 10e6, delay: 20 }, { bandwidth: 100e6, delay: 1 }]));
check("turli o'lchamli paketlar, sekin link o'rtada", () => same([1500, 64, 900, 1500], [{ bandwidth: 1e9, delay: 0.5 }, { bandwidth: 5e6, delay: 3 }, { bandwidth: 50e6, delay: 12 }]));
check("100 ta paket, to'rt hop", () => same(Array.from({ length: 100 }, (_, i) => (i % 3 ? 1500 : 576)), [{ bandwidth: 1e9, delay: 0.2 }, { bandwidth: 20e6, delay: 4 }, { bandwidth: 8e6, delay: 15 }, { bandwidth: 1e9, delay: 0.3 }]));
```

Starter faqat propagation'larni qo'shadi, shuning uchun birinchi test ham o'tmaydi: 1500 bayt 10 Mbit/s da yana 1.2 ms uzatiladi. Har link uchun paket link navbatiga qachon kelganini va link qachon bo'shashini kuzating.

## Qachon qo'llamaslik kerak

Packet switching Internet'ning asosi, lekin har vazifaga eng yaxshi emas va undan kelib chiqadigan bir nechta noto'g'ri tasavvurlar bor.

- **Qat'iy kechikish kafolati kerak bo'lganda.** Sanoat boshqaruvi, ba'zi ovozli va video tizimlar, birja ichki tarmoqlari o'zgaruvchan queuing delay'ga chiday olmaydi. Ular uchun resurs band qilinadigan yechimlar (ajratilgan kanal, vaqt bo'yicha rejalashtirilgan Ethernet, ustuvorlik navbatlari) ishlatiladi. Oddiy Internet ustida bunday kafolat yo'q: ilova kechikish tebranishiga (jitter) bardosh berishi kerak.
- **"Bandwidth katta bo'lsa tez bo'ladi" degan tasavvur.** Kichik so'rov (bir necha kilobayt) uchun vaqtning asosiy qismi propagation va navbatlar, transmission emas. 1 Gbit/s ni 10 Gbit/s ga almashtirish Toshkentdan Frankfurtgacha bo'lgan masofani qisqartirmaydi. Ko'p mayda so'rovli API uchun round-trip'lar sonini kamaytirish bandwidth'dan muhimroq (4, 48 va 75-darslar).
- **"Tarmoq paketni yo'qotmaydi" degan tasavvur.** Best-effort tarmoqda yo'qolish normal holat, nosozlik emas. Yo'qolishni TCP yashiradi, lekin buning narxi kechikish: yo'qolgan paket qayta yuborilguncha keyingi ma'lumot ilovaga berilmaydi (44 va 48-darslar). UDP ishlatayotgan bo'lsangiz, yo'qolishni o'zingiz hal qilishingiz kerak.
- **Katta navbat = yaxshi navbat emas.** Router'ga ko'p xotira qo'yish yo'qolishni kamaytiradi, lekin navbat to'lib turgan link'da har paket uzoq kutadi. Laboratoriyadagi 10 paketlik navbat 1 Mbit/s link'da 100 ms kechikish berdi; 1000 paketlik navbat 10 soniya berardi.
- **Simulyator raqamlarini real deb olish.** Laboratoriya mexanizmni ko'rsatadi; real tarmoqdagi raqamlarni faqat real asboblar bilan o'lchang.

## Production'da

- Kechikish shikoyati kelganda birinchi savol: kechikish o'zgarmasmi (masofa, propagation) yoki yuklamaga qarab o'zgaradimi (navbat)? `ping` va `mtr` bilan bir necha daqiqa davomida RTT'ni kuzating: minimal qiymat yo'lning "asosi", undan yuqori tebranish navbatlar (7-dars).
- Server tarafida `ss -ti` har TCP ulanish uchun `rtt`, `retrans` va boshqa ko'rsatkichlarni beradi (55-dars), `nstat` yoki `/proc/net/snmp` esa tizim bo'yicha qayta yuborishlar sonini. Qayta yuborishlar ko'paygan payt odatda yo'ldagi navbat to'lgan payt.
- Muammo aniq bo'lmasa, paketni o'zi ko'ring: `tcpdump -nn -i <interfeys> 'host <ip> and port <port>'` va `-w fayl.pcap` bilan yozib, keyin Wireshark yoki `tshark` da tahlil qiling (6 va 99-darslar).
- Ilova metrikalarida so'rov vaqtini bo'laklarga ajrating: DNS, TCP ulanish, TLS, birinchi baytgacha vaqt (TTFB) va javobni yuklash. Node.js'da `undici` va `http` diagnostika hodisalari bunga imkon beradi. Faqat "umumiy vaqt" qaysi qatlam sekinligini aytmaydi.

## Xulosa

- Tarmoq host'lar, link'lar va packet switch'lardan (switch, router) tuziladi; Internet mustaqil tarmoqlarning router'lar orqali ulanishi.
- Ma'lumot paketlarga bo'linadi va har paket mustaqil yuradi (packet switching); link sig'imi shu daqiqada yuborayotganlar orasida bo'linadi (statistical multiplexing).
- Router store-and-forward ishlaydi: har hop transmission delay qo'shadi, ko'p paket esa link'larni parallel ishlatadi. Juda kichik paketlarda header'lar ulushi oshadi.
- Yuklama link sig'imidan oshsa, navbat o'sadi (kechikish), navbat to'lsa paketlar tashlanadi (yo'qolish). IP best-effort: bu haqda hech kim xabar bermaydi, ishonchlilik host'lardagi TCP'ning ishi.
- Laboratoriya ikki qismdan iborat: haqiqiy paketlarni bayt-bayt o'qish (`net.hex`, `net.dissect`, decode funksiyalari) va deterministik simulyator (`net.Sim`). Simulyator o'quv modeli, real raqamlar real asboblar bilan o'lchanadi.
