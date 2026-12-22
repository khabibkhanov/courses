---
n: 92
slug: load-balancing
title: "Load balancing: L4 va L7, NAT, DSR, consistent hashing"
summary: "Bitta serverdan bir nechta serverga o'tganda trafikni kim va qanday taqsimlaydi: L4 va L7 load balancer farqi, NAT (DNAT va full NAT) va DSR rejimlari laboratoriyada network namespace va nftables bilan real tcpdump chiqishida ko'rsatiladi. Taqsimlash algoritmlari (round robin, least connections, hash), oddiy hash % N ning ko'chish muammosi, consistent hashing (hash ring) va Maglev jadvali: kodda yoziladi va o'lchanadi. Ulanishlarni kuzatish jadvali (connection tracking), health check va gRPC kabi uzoq ulanishlarda L4 balans nega notekis chiqishi."
duration: 55
sources:
  - id: maglev
    note: "Maglev: Google'ning dasturiy network load balancer'i; backend'larga ulushli (permutatsiyaga asoslangan) lookup jadvali, jadval hajmi tub son, ulanishlarni kuzatish jadvali bilan birga ishlatilishi, router tarafidagi ECMP orqali load balancer'lar orasida taqsimlash"
  - id: karger97
    note: "Consistent hashing: kalit va server'lar bir xil aylanada joylashtiriladi, server qo'shilganda yoki olinganda faqat 1/N atrofidagi kalitlar ko'chadi"
  - id: haproxy-conf
    note: "balance algoritmlari (roundrobin, leastconn, source, uri, hash), hash-type map-based va consistent farqi, option forwardfor; haproxy hujjatining o'zida uri algoritmi proxy cache'larda hit rate'ni oshirish uchun deb tavsiflangan"
quiz:
  - q: "10 ta backend'li pool'da balans `hash(klient IP) % 10` bilan qilinadi. Bitta backend health check'dan o'tmay chiqarib tashlandi va endi `% 9` ishlatiladi. Klientlarning qancha qismi boshqa backend'ga o'tadi?"
    options:
      - "Faqat o'sha backend'ga tegishli 10% klient, qolganlari joyida qoladi"
      - "Deyarli hammasi: `% 9` va `% 10` qoldiqlari ko'pincha teng emas"
      - "Hech kim: hash funksiyasi va klient IP o'zgarmagani uchun tanlov saqlanadi"
      - "Taxminan 50%: juft hash'li klientlar qoladi, toq hash'lilari ko'chadi"
    answer: 1
    explain: "Kalit yangi backend'ga o'tmasligi uchun `h % 10 == h % 9` bo'lishi kerak, bu 10 ta kalitdan faqat bittasida ro'y beradi. Shuning uchun keshi yoki sessiyasi backend'da turgan tizimda bitta backend tushishi deyarli hammaning keshini yo'qotadi. Faqat o'sha backend'ning 10% i ko'chadi degan javob consistent hashing natijasi, `hash % N` uchun emas. Hash funksiyasi o'zgarmagani yetarli emas: modul o'zgardi."
  - q: "DSR (direct server return) rejimidagi load balancer orqali ketayotgan ulanishda `tcpdump` load balancer'da faqat klient paketlarini ko'rsatdi, javob paketlari yo'q. Bu nosozlikmi?"
    options:
      - "Ha: javoblar yo'lda yo'qolyapti, backend'larning health check'ini tekshirish kerak"
      - "Ha: tcpdump kiruvchi paketlarni ko'radi xolos, javoblar tekshirilmay qolyapti"
      - "Yo'q: DSR rejimida javob paketlari backend'dan klientga to'g'ridan-to'g'ri ketadi"
      - "Yo'q: load balancer javoblarni shifrlab, boshqa interfeys orqali yuboradi"
    answer: 2
    explain: "DSR'da load balancer faqat so'rovning MAC manzilini almashtirib backend'ga uzatadi; backend VIP manzili o'zida (odatda `lo` da) borligi uchun uni qabul qiladi va javobni shu VIP'dan klientga o'zi yuboradi. Javob trafigi (odatda so'rovdan ancha katta) load balancer'dan o'tmaydi, bu DSR'ning asosiy foydasi. Narxi: load balancer javobni ko'rmaydi, shuning uchun L7 imkoniyatlar yo'q. tcpdump ikkala yo'nalishni ham ushlaydi."
  - q: "L4 load balancer faqat DNAT qiladi (SNAT yo'q). Backend'ning default route'i load balancer'ga emas, boshqa router'ga qaragan. Klient `curl` qilganda nima bo'ladi?"
    options:
      - "Hammasi ishlaydi: TCP javobi istalgan yo'ldan va istalgan manzildan qaytishi mumkin"
      - "Load balancer javobni yo'lda ushlab oladi, chunki DNAT yozuvi conntrack'da turadi"
      - "Klient javobdagi manzilni ko'rib, ulanishni avtomatik backend IP'siga ko'chiradi"
      - "Ulanish ochilmaydi: javob VIP'dan emas, to'g'ridan-to'g'ri backend IP'sidan keladi"
    answer: 3
    explain: "NAT rejimida javob albatta DNAT qilgan tugun orqali qaytishi kerak, shunda u manzilni teskari almashtiradi. Aks holda klient `SYN-ACK` ni VIP'dan emas, backend IP'sidan oladi va ulanishga mos kelmaydi. Yechim: backend'ning default gateway'i load balancer bo'lsin, yoki load balancer manbani ham o'zgartirsin (full NAT, backend esa klient IP'sini ko'rmay qoladi), yoki DSR."
  - q: "Mikroservislar orasida gRPC (bitta uzoq HTTP/2 ulanish, ichida ko'p so'rov) L4 load balancer orqali ketadi. Yangi backend qo'shildi, lekin unga deyarli trafik kelmayapti. Sabab?"
    options:
      - "L4 ulanishlarni taqsimlaydi: mavjud ulanishlar eski backend'larda qolaveradi"
      - "Yangi backend health check'dan o'tmagan, shuning uchun pool'ga qo'shilmagan"
      - "HTTP/2 round robin bilan ishlamaydi, L4 balanslagich eski tanlovni majbur qiladi"
      - "Load balancer hash ring'ni qayta qurmagan, uni qo'lda reload qilish kerak"
    answer: 0
    explain: "L4 load balancer HTTP ni ko'rmaydi, u ulanish boshlanishida bitta backend tanlaydi va keyingi hamma paketni unga yuboradi. Multiplexing qilingan ulanishda yuzlab so'rov bitta backend'ga tushadi. Yechim: L7 balans (har so'rov alohida tanlanadi), yoki klientda ulanishni muntazam yangilash (max connection age), yoki client-side balancing. Health check holati bu yerda sabab emas: muammo mavjud ulanishlarda."
  - q: "Ring (hash ring) bilan Maglev jadvali o'rtasida asosiy amaliy farq qaysi?"
    options:
      - "Maglev kalitlarni umuman ko'chirmaydi, ring esa har o'zgarishda 1/N qismini ko'chiradi"
      - "Ikkalasi ham backend'lar orasida mutlaqo teng taqsimlaydi, farq faqat xotira hajmida"
      - "Ring lookup'da binary search qiladi, Maglev esa bitta indeks oladi va ulushlari ancha teng"
      - "Maglev faqat L7 balansda ishlaydi, ring esa faqat L4 ulanishlarini taqsimlay oladi"
    answer: 2
    explain: "Laboratoriyada 65537 uyali Maglev jadvali 10 backend orasida 6553 va 6554 uyaga bo'lindi, ring esa 100 virtual nuqta bilan ham eng yuklangan backend'ga o'rtachadan 15% ko'p yuk berdi (1 nuqtada 3 barobar). Ikkala sxema ham kalitlarning faqat 1/N atrofidagi qismini ko'chiradi, shuning uchun Maglev kalitlarni umuman ko'chirmaydi degan javob noto'g'ri. Maglev'ning narxi: jadvalni qayta qurish (M uya uchun) va ko'chish minimal bo'lishi kafolatlanmagan, faqat kichik."
  - q: "Stateless Maglev (faqat jadval, ulanishlar jadvalsiz) ishlatadigan load balancer'ga yangi backend qo'shildi. Mavjud uzoq TCP ulanishlar bilan nima bo'lishi mumkin?"
    options:
      - "Hech narsa: jadvalda faqat yangi backend uyalari qo'shiladi, eskilari o'zgarmaydi"
      - "Mavjud ulanishlarning bir qismi boshqa backend'ga tushib qoladi va `RST` oladi"
      - "Hamma ulanish uziladi, chunki Maglev jadvali noldan butunlay boshqacha quriladi"
      - "Ulanishlar load balancer'da kutib turadi va jadval tayyor bo'lgach davom etadi"
    answer: 1
    explain: "Jadval o'zgarganda mavjud ulanishning keyingi paketlari boshqa backend'ga tushishi mumkin, u esa bu ulanishni bilmaydi va `RST` yuboradi. Shuning uchun amaliy load balancer'lar yangi ulanishni jadval bilan tanlaydi, keyin 5-tuple bo'yicha ulanishlar jadvalida eslab qoladi: jadval o'zgarishi faqat yangi ulanishlarga ta'sir qiladi. Jadvalda faqat yangi backend uyalari paydo bo'lmaydi: mavjud backend'larning bir qismi ham qayta tayinlanadi. Hamma ulanish uzilmaydi ham: o'zgarish katta emas, 1/N atrofida."
  - q: "Backend'larda xotira keshi bor va bir xil URL doim bir xil backend'ga tushsa hit ratio yuqori bo'ladi. Qaysi `balance` sozlamasi mantiqiy?"
    options:
      - "`roundrobin`: har so'rov navbatdagi backend'ga, keshlar teng to'ladi"
      - "`leastconn`: so'rov eng kam ulanishli, ya'ni keshi bo'sh backend'ga"
      - "`source` hash: bitta klient IP'si doim bir xil backend'ga tushadi"
      - "`uri` hash (consistent): bir xil yo'l doim bir xil backend'ga tushadi"
    answer: 3
    explain: "Kesh kaliti URL bo'lsa, balans kaliti ham URL bo'lishi kerak. Oddiy (map-based) hash esa pool o'zgarganda deyarli hamma kalitni ko'chiradi va butun kesh bir lahzada sovuq bo'ladi, shuning uchun consistent variant tanlanadi. Round robin va least connections kalit bo'yicha yopishmaydi. `source` esa klient bo'yicha yopishadi, URL bo'yicha emas: bitta klient ko'p URL so'raydi va keshlar takrorlanadi."
task:
  title: "Maglev lookup jadvalini yasash"
  prompt: |
    `buildMaglev(names, M)` funksiyasini yozing: u uzunligi `M` bo'lgan jadvalni (uya -> backend nomi) qaytaradi.

    Algoritm (Maglev, har backend uchun alohida permutatsiya):

    - Har backend `i` uchun `offset = h32(nom, 1) % M` va `skip = h32(nom, 2) % (M - 1) + 1`. Backend'ning `j`-tanlovi: `(offset + j * skip) % M` uyasi. `M` tub son bo'lsa, bu permutatsiya barcha uyalarni aylanib chiqadi.
    - Jadval bo'sh. Backend'lar ro'yxat tartibida navbat bilan aylanadi: har biri o'z permutatsiyasidagi birinchi hali band bo'lmagan uyani egallaydi (har backend uchun "keyingi tanlov" hisoblagichi saqlanadi).
    - Hamma `M` uya to'lguncha davom eting.

    Testlar: jadval to'lganini, backend'lar ulushi teng ekanini (farq ko'pi bilan 1), etalon jadvalga mosligini va bitta backend olib tashlanganda qolgan backend'larga tegishli uyalarning ko'pi o'z joyida qolishini tekshiradi. `h32` tayyor.
  lang: ts
  starter: |
    function h32(s: string, seed = 0): number {
      let h = (0x811c9dc5 ^ seed) >>> 0;
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
      h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
      return h >>> 0;
    }

    // uya -> backend nomi
    function buildMaglev(names: string[], M: number): string[] {
      // TODO: har backend uchun (offset, skip) permutatsiyasi, navbat bilan bo'sh uyani egallash
      return Array.from({ length: M }, (_, i) => names[i % names.length]);
    }

    const five = ["a", "b", "c", "d", "e"].map((x) => "be-" + x);
    const t = buildMaglev(five, 101);
    const count: Record<string, number> = {};
    for (const x of t) count[x] = (count[x] ?? 0) + 1;
    console.log(count);
    const t4 = buildMaglev(five.filter((x) => x !== "be-c"), 101);
    console.log("o'zgargan uyalar:", t.filter((x, i) => x !== "be-c" && x !== t4[i]).length, "ta, be-c ga tegishli bo'lmaganlardan");
  solution: |
    function h32(s: string, seed = 0): number {
      let h = (0x811c9dc5 ^ seed) >>> 0;
      for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
      h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
      return h >>> 0;
    }

    // uya -> backend nomi
    function buildMaglev(names: string[], M: number): string[] {
      const n = names.length;
      const offset = names.map((x) => h32(x, 1) % M);
      const skip = names.map((x) => (h32(x, 2) % (M - 1)) + 1);
      const next = new Array(n).fill(0); // har backend permutatsiyasidagi keyingi tanlov
      const entry: number[] = new Array(M).fill(-1);
      let filled = 0;
      while (true) {
        for (let i = 0; i < n; i++) {
          let c = (offset[i] + next[i] * skip[i]) % M;
          while (entry[c] >= 0) { next[i]++; c = (offset[i] + next[i] * skip[i]) % M; }
          entry[c] = i; next[i]++; filled++;
          if (filled === M) return entry.map((k) => names[k]);
        }
      }
    }

    const five = ["a", "b", "c", "d", "e"].map((x) => "be-" + x);
    const t = buildMaglev(five, 101);
    const count: Record<string, number> = {};
    for (const x of t) count[x] = (count[x] ?? 0) + 1;
    console.log(count);
    const t4 = buildMaglev(five.filter((x) => x !== "be-c"), 101);
    console.log("o'zgargan uyalar:", t.filter((x, i) => x !== "be-c" && x !== t4[i]).length, "ta, be-c ga tegishli bo'lmaganlardan");
  solutionNotes: |
    - Har backend o'z permutatsiyasiga ega: `offset` boshlanish nuqtasi, `skip` qadam. `M` tub bo'lgani uchun `skip` ning har qiymati (1 dan `M - 1` gacha) `M` bilan o'zaro tub va permutatsiya hamma uyani bir martadan ziyorat qiladi.
    - Backend'lar navbat bilan bittadan uya oladi, shuning uchun ulushlar deyarli teng (farq 1 dan oshmaydi). Band uya uchrasa, backend o'z permutatsiyasida keyingisiga o'tadi; `next[i]` hisoblagichi shu holatni eslab qoladi.
    - Backend olib tashlanganda boshqa backend'larning permutatsiyasi o'zgarmaydi, shuning uchun ularning uyalari asosan o'z joyida qoladi. Kafolat to'liq emas: bo'shagan uyalar boshqalarning band qilish tartibini biroz siljitadi, shuning uchun bir oz uya o'zgaradi.
    - Oddiy `i % n` ham teng ulush beradi, lekin bitta backend olinganda deyarli hamma uya siljiydi: testdagi ko'chish chegarasi aynan shuni ushlaydi.
  checklist:
    - "Har backend uchun `offset` va `skip` `h32(nom, 1)` va `h32(nom, 2)` dan hisoblangan"
    - "Backend'lar navbat bilan aylanadi va har biri bittadan uya egallaydi"
    - "Band uya uchraganda backend o'z permutatsiyasida keyingisiga o'tadi (`next` hisoblagichi saqlanadi)"
    - "Jadval to'liq to'lguncha (`M` uya) davom etadi, ulushlar farqi 1 dan oshmaydi"
    - "Backend olib tashlanganda qolganlarga tegishli uyalarning ko'pi o'zgarmaydi"
---

## Muammo

GPS trekerlardan kelgan nuqtalarni qabul qiladigan API bitta Node.js serverda ishlaydi. Soat 18:00 dan keyin CPU 90% ga chiqadi, so'rovlar sekinlashadi. Yechim aniq: yana ikkita nusxa ishga tushirish. Lekin klientlar bitta manzilga ulanadi, `api.example.com`. Kim har yangi ulanishni qaysi nusxaga yuborishni hal qiladi? Va bu qaror bilan darhol savollar paydo bo'ladi:

- Nusxalardan biri qotib qolsa, trafik unga yuborilishda davom etadimi? Kim buni qanday biladi?
- Deploy paytida nusxani pool'dan olib, qaytarib qo'shsak, mavjud ulanishlar uzilmaydimi?
- Xotira keshi har nusxada alohida: bir xil so'rov har safar boshqa nusxaga tushsa, kesh hech qachon "isimaydi".
- Balans qiluvchi tugunning o'zi tushsa nima bo'ladi? Uni ham ikkilantirish kerak.

Bu dars bu savollarga javob beradi: load balancer qaysi qatlamda ishlaydi (L4 va L7), paketni backend'ga qanday yetkazadi (NAT yoki DSR), backend'ni qanday tanlaydi (round robin dan consistent hashing va Maglev gacha) va nima uchun pool o'zgarganda mavjud ulanishlar uzilmasligi kerak.

## Asosiy g'oya

**Load balancer** klientlar ko'radigan bitta manzilni (**VIP**, virtual IP) ushlab turadi va ulanish yoki so'rovlarni backend'lar (pool) orasida taqsimlaydi. Bundan tashqari u backend'larning sog'lig'ini tekshiradi (**health check**) va nosozini pool'dan chiqaradi.

### L4 va L7

Load balancer qaysi qatlam ma'lumotiga qarab qaror qabul qilishiga ko'ra ikki xil.

| | L4 (transport) | L7 (ilova) |
|---|---|---|
| Nimani ko'radi | IP va port, TCP/UDP header (5-tuple) | HTTP metod, yo'l, header, cookie, gRPC metodi |
| Qaror birligi | ulanish | so'rov |
| Ulanish | klient ulanishi backend'ga "ochiq" uzatiladi yoki bitta tugun orqali o'tadi | ikkita alohida ulanish: klient bilan va backend bilan (proxy, 93-dars) |
| TLS | odatda tegmaydi (shifrlangan oqim o'tadi) | TLS'ni tugatadi (terminate), keyin HTTP'ni ko'radi |
| Narxi | juda arzon, kernel'da ishlaydi | har so'rov parse qilinadi, CPU va xotira ko'p |
| Imkoniyat | tezlik, soddalik | yo'l bo'yicha marshrutlash, retry, header o'zgartirish, so'rov darajasidagi balans |

L4 load balancer HTTP ni ko'rmaydi. U ulanishning birinchi paketida (`SYN`) backend tanlaydi va shu ulanishning keyingi hamma paketini o'sha backend'ga yo'naltiradi. Bu qaror ulanish davomida o'zgarmaydi. L7 load balancer esa so'rovni o'qib, har so'rov uchun alohida qaror qabul qila oladi.

### Paket backend'ga qanday yetadi

L4 load balancer paketni backend'ga uch xil usul bilan yetkazadi.

**NAT (DNAT).** Load balancer paketning manzil IP'sini VIP'dan backend IP'siga almashtiradi (destination NAT) va uzatadi. Javob load balancer orqali qaytishi shart: u manzilni teskari almashtiradi, aks holda klient javobni VIP'dan emas, backend IP'sidan oladi va uni o'z ulanishiga tegishli deb tanimaydi. Javobni qaytarishni ta'minlashning ikki yo'li bor: backend'ning default gateway'i load balancer bo'ladi, yoki load balancer manba manzilini ham o'zgartiradi (**full NAT**, SNAT bilan birga). Full NAT'ning narxi: backend klientning haqiqiy IP'sini ko'rmaydi (uni PROXY protocol yoki header orqali yetkazish mumkin, 93-dars).

**DSR (direct server return).** Load balancer IP manzilni o'zgartirmaydi, faqat Ethernet frame'ning MAC manzilini tanlangan backend'niki qiladi. Backend VIP manzilini o'zida ushlab turadi (odatda `lo` interfeysida), shuning uchun paketni o'ziniki deb qabul qiladi va javobni VIP'dan klientga to'g'ridan-to'g'ri yuboradi. Javob trafigi load balancer'dan o'tmaydi. HTTP'da javoblar so'rovlardan ancha katta bo'lgani uchun bu load balancer yukini keskin kamaytiradi. Talablar: load balancer va backend'lar bitta L2 tarmoqda (yoki tunnel), backend'lar VIP uchun ARP javob bermasligi kerak (aks holda klient VIP'ni backend'ning MAC'i bilan topadi va load balancer chetlab o'tiladi), L7 imkoniyatlar yo'q.

**Tunnel.** DSR'ning bir varianti: paket load balancer'dan backend'ga IP-in-IP yoki GRE kabi tunnel ichida boradi, shuning uchun backend boshqa L2 tarmoqda bo'lishi mumkin. Backend baribir javobni klientga to'g'ridan-to'g'ri yuboradi.

```mermaid
flowchart LR
  C["klient"] -->|"so'rov: VIP"| LB["load balancer"]
  LB -->|"NAT: manzil backend IP"| B1["backend 1"]
  B1 -->|"javob LB orqali"| LB
  LB --> C
  C2["klient"] -->|"so'rov: VIP"| LB2["load balancer"]
  LB2 -->|"DSR: faqat MAC o'zgaradi"| B2["backend 2 (VIP lo da)"]
  B2 -->|"javob to'g'ridan-to'g'ri"| C2
```

### Backend tanlash algoritmlari

Tanlash qoidasi aniq maqsadga bog'liq. HAProxy hujjatidagi `balance` algoritmlari bu fikrni yaxshi ko'rsatadi:

- `roundrobin`: backend'lar navbat bilan, og'irlik (weight) hisobga olinadi. So'rovlar bir xil og'irlikda bo'lsa, eng silliq taqsimot.
- `leastconn`: eng kam ulanishli backend'ga. Hujjatda u uzoq sessiyalar (LDAP, SQL) uchun tavsiya etilgan, qisqa HTTP uchun juda mos emas deyiladi.
- `source`, `uri`, `hash`: tanlanadigan kalitni (klient IP, URL yo'li, ixtiyoriy ifoda) hash qiladi. Bir xil kalit bir xil backend'ga tushadi. `uri` hujjatda proxy cache'larda hit rate'ni oshirish uchun deb ta'riflangan.

Hash bo'yicha balans yopishqoqlik (affinity) beradi: kesh isiydi, lokal holat saqlanadi. Lekin oddiy usul (`hash % N`) pool o'zgarganda hammasini buzadi, buni keyingi bo'lim ko'rsatadi.

## Chuqurroq: pool o'zgarganda kalitlar qayerga ketadi

### hash % N muammosi

`backend = hash(kalit) % N`. N = 10 dan 9 ga tushsa, kalit yangi backend'ga o'tmasligi uchun `h % 10 == h % 9` bo'lishi kerak: bu faqat bir qism kalitda kuzatiladi. Natija: pool'dan bitta backend chiqqanda kalitlarning (N-1)/N qismi boshqa backend'ga o'tadi, ya'ni 10 backend'da 90%. Kesh sovib ketadi, sessiyalar yo'qoladi, origin'ga yuk keskin oshadi.

### Consistent hashing (hash ring)

Karger va hammualliflari (1997) g'oyasi: kalitlarni ham, backend'larni ham bitta aylanaga (0 dan 2^32 gacha) hash bilan joylashtiramiz. Kalit aylana bo'ylab soat strelkasi yo'nalishida birinchi uchragan backend'ga tushadi. Backend olib tashlansa, faqat o'sha backend'ga tegishli kalitlar keyingi backend'ga o'tadi, qolgan hamma kalit joyida. Backend qo'shilsa, faqat uning yangi kesmasidagi kalitlar ko'chadi. Ko'chadigan ulush 1/N atrofida.

Bitta nuqta bilan aylana notekis bo'linadi, shuning uchun har backend aylanaga ko'p marta (virtual node, `nom#0`, `nom#1`, ...) qo'yiladi. Nuqtalar ko'p bo'lsa taqsimot tekislanadi, lekin lookup'da binary search va xotirada har backend uchun yuzlab nuqta kerak. HAProxy'da bu `hash-type consistent` va u `map-based` (oddiy modul usuli) bilan taqqoslanadi: hujjatga ko'ra map-based'da server qo'shilsa yoki olinsa mapping'larning ko'pi o'zgaradi, consistent'da faqat kichik qismi.

### Maglev jadvali

Google'ning Maglev load balancer'i (2016) boshqa yo'l tanladi: aylana o'rniga qat'iy o'lchamli lookup jadvali (M uya, M tub son). Kalit uchun `jadval[hash(kalit) % M]` bitta massiv indeksi, binary search yo'q. Jadval quyidagicha to'ldiriladi:

1. Har backend `offset` va `skip` (ikkalasi nomdan hash bilan) olib, o'z permutatsiyasini aniqlaydi: `(offset + j * skip) % M`. M tub bo'lgani uchun bu permutatsiya hamma uyani bir martadan ko'radi.
2. Backend'lar navbat bilan aylanadi, har biri o'z permutatsiyasidagi birinchi bo'sh uyani egallaydi.
3. Hamma uya to'lguncha davom etadi.

Navbat bilan olish ulushlarni teng qiladi (farq 1 uya). Backend olinganda boshqalarning permutatsiyasi o'zgarmaydi, shuning uchun ularning uyalari asosan joyida qoladi, lekin bu kafolat emas: biroz ortiqcha ko'chish bo'ladi. Narxi: jadval o'zgarganda uni qayta qurish (M ga mutanosib ish).

### Ulanishlar jadvali

Jadval yoki ring faqat yangi ulanishni qaerga yuborishni aytadi. Uzoq TCP ulanish esa 5-tuple bo'yicha bitta backend'ga bog'langan bo'lishi kerak: ulanish o'rtasida paket boshqa backend'ga tushsa, u ulanishni tanimaydi va `RST` yuboradi (41-dars). Jadval o'zgarganda (backend qo'shilsa) hatto sog'lom backend'larning bir qismi ham qayta tayinlanadi. Shuning uchun real load balancer'lar yangi ulanishni jadval bilan tanlab, keyin uni 5-tuple bo'yicha **connection tracking** jadvalida eslab qoladi (Linux'da conntrack, 95-darsda batafsil) va keyingi paketlarni jadvalga qaramasdan shu yozuv bo'yicha yuboradi. Shu sababli consistent hashing foydasi ikki joyda: ulanishlar jadvali yangi load balancer tuguniga ko'chganda ham ko'pi mos keladi, va yo'qotilgan jadval holatida minimal uzilish bo'ladi.

### Load balancer'ni ko'paytirish

Bitta load balancer o'zi yagona nosoz nuqta. Odatda ularni bir nechta qilib, router tarafidan ECMP bilan taqsimlanadi (34-dars): router bir VIP uchun bir nechta teng narxli yo'lga ega, har flow'ni 5-tuple hash'i bilan tanlaydi. Load balancer'lar bir xil jadval algoritmini ishlatsa, flow bitta load balancer'dan boshqasiga o'tganda ham xuddi shu backend tanlanadi. Maglev ham shu g'oyadan foydalanadi. Boshqa yo'l: ikkita tugun va VRRP.

## Misol: laboratoriya

### NAT rejimi, real nftables bilan

Network namespace'larda to'rt tugun: klient `l92c` (`198.51.100.10`), load balancer `l92lb` (`198.51.100.1`, VIP shu), ikkita backend `l92b1` (`10.92.1.11`) va `l92b2` (`10.92.2.12`), ikkalasida `python3 -m http.server 8080`. Load balancer'da `nftables` DNAT qoidasi: har yangi ulanish navbat bilan ikki backend'dan biriga.

```bash
ip netns exec l92lb sysctl -w net.ipv4.ip_forward=1
ip netns exec l92lb nft -f lb.nft
ip netns exec l92lb nft list chain ip lb pre
for i in 1 2 3 4; do ip netns exec l92c curl -s http://198.51.100.1/; done
```

```text
table ip lb {
	chain pre {
		type nat hook prerouting priority dstnat; policy accept;
		ip daddr 198.51.100.1 tcp dport 80 dnat to numgen inc mod 2 map { 0 : 10.92.1.11, 1 : 10.92.2.12 }:8080
	}
}
backend-1
backend-2
backend-1
backend-2
```

`numgen inc mod 2` har yangi ulanishda hisoblagichni oshiradi, ya'ni round robin. Endi bitta ulanishning SYN va SYN-ACK paketlarini load balancer'ning ikki tomonida ushlaymiz (`tcpdump -nn -i any` va SYN, SYN-ACK filtri):

```text
v92cl In  IP 198.51.100.10.33432 > 198.51.100.1.80: Flags [S], seq 4283658253, win 64240
v92l2 Out IP 198.51.100.10.33432 > 10.92.2.12.8080: Flags [S], seq 4283658253, win 64240
v92l2 In  IP 10.92.2.12.8080 > 198.51.100.10.33432: Flags [S.], seq 122180584, ack 4283658254, win 65160
v92cl Out IP 198.51.100.1.80 > 198.51.100.10.33432: Flags [S.], seq 122180584, ack 4283658254, win 65160
```

Birinchi paket VIP'ga (`198.51.100.1.80`) keldi, ikkinchisida manzil allaqachon `10.92.2.12.8080`, manba esa o'zgarmagan: `198.51.100.10`. Backend klient IP'sini ko'radi (uning log'ida `198.51.100.10`). Uchinchi va to'rtinchi paketlarda teskari almashtirish: backend `10.92.2.12.8080` dan javob berdi, klient esa VIP'dan oldi. Linux bu moslikni conntrack jadvalida saqlaydi (`/proc/net/nf_conntrack` ichidagi bir yozuv):

```text
ipv4     2 tcp      6 111 TIME_WAIT src=198.51.100.10 dst=198.51.100.1 sport=39234 dport=80 src=10.92.1.11 dst=198.51.100.10 sport=8080 dport=39234 [ASSURED] mark=0 zone=0 use=2
```

Yozuvning birinchi yarmi klient ko'rgan yo'nalish (`dst=198.51.100.1`, VIP), ikkinchisi javob yo'nalishi (`src=10.92.1.11`, backend). Shu yozuv tufayli keyingi paketlar jadvalga qaramasdan o'sha backend'ga ketadi. Full NAT'ni ko'rish uchun `postrouting` zanjirida `masquerade` qoidasini qo'shdik: endi backend log'ida klient manzili `10.92.1.1` va `10.92.2.1` (load balancer'ning backend tomonidagi manzillari) ko'rinadi, ya'ni klientning haqiqiy IP'si yo'qoldi.

### DSR rejimi

Endi bitta L2 segment (bridge): klient `10.92.9.10`, load balancer `10.92.9.2`, backend'lar `10.92.9.11` va `10.92.9.12`. VIP `10.92.9.100`. Sozlash:

- Backend'larda VIP `lo` ga qo'yiladi va ARP javobi o'chiriladi: `arp_ignore=1`, `arp_announce=2` (ikkala sysctl ip-sysctl hujjatida tavsiflangan: `arp_ignore=1` faqat kiruvchi interfeysdagi lokal manzilga javob beradi).
- Load balancer VIP'ni o'zida ushlaydi (shuning uchun klientning ARP so'rovi unga javob oladi), lekin VIP uchun paketlarni lokal qabul qilmaydi: nft ularni `mark 1` bilan belgilaydi, `ip rule fwmark 1` esa ularni ikki nexthop'li multipath route'ga yo'naltiradi (`fib_multipath_hash_policy=1`: 5-tuple bo'yicha). Bu NAT'siz, IP manzilni o'zgartirmasdan faqat keyingi hop MAC'ini tanlaydi.

```bash
ip netns exec l92dl tcpdump -nn -e -l -i v92dl 'tcp port 80'
ip netns exec l92dc tcpdump -nn -e -l -i v92dc 'tcp port 80'
ip netns exec l92dc curl -s http://10.92.9.100/
```

Quyida MAC'lar o'qish uchun nomga almashtirilgan (`dc` klient, `dl` load balancer, `d2` ikkinchi backend), vaqt va option'lar olib tashlangan. Birinchi blok load balancer'da, ikkinchisi klientda:

```text
dc > dl, length 74: 10.92.9.10.47116 > 10.92.9.100.80: Flags [S]
dl > d2, length 74: 10.92.9.10.47116 > 10.92.9.100.80: Flags [S]
dc > dl, length 66: 10.92.9.10.47116 > 10.92.9.100.80: Flags [.]
dl > d2, length 66: 10.92.9.10.47116 > 10.92.9.100.80: Flags [.]
dc > dl, length 140: 10.92.9.10.47116 > 10.92.9.100.80: Flags [P.]
dl > d2, length 140: 10.92.9.10.47116 > 10.92.9.100.80: Flags [P.]
```

```text
dc > dl, length 74: 10.92.9.10.47116 > 10.92.9.100.80: Flags [S]
d2 > dc, length 74: 10.92.9.100.80 > 10.92.9.10.47116: Flags [S.]
dc > dl, length 66: 10.92.9.10.47116 > 10.92.9.100.80: Flags [.]
dc > dl, length 140: 10.92.9.10.47116 > 10.92.9.100.80: Flags [P.]
d2 > dc, length 66: 10.92.9.100.80 > 10.92.9.10.47116: Flags [.]
d2 > dc, length 252: 10.92.9.100.80 > 10.92.9.10.47116: Flags [P.]
```

Load balancer'da faqat klient paketlari bor va IP manzillar o'zgarmagan: faqat MAC `dc > dl` dan `dl > d2` ga almashgan. Klientda esa `SYN-ACK` va javob `d2 > dc`, manba IP `10.92.9.100` (VIP) bilan, load balancer'dan o'tmasdan keldi. 252 baytli javob paketi load balancer'ni umuman ko'rmadi.

### Consistent hashing o'lchovi

Endi uchala sxemani bir xil 20000 kalitda o'lchaymiz: `hash % N`, ring (100 virtual nuqta) va ring (1 nuqta). Pool 10 backend'dan 9 ga tushganda va 11 ga chiqqanda nechta kalit ko'chadi, eng yuklangan backend o'rtachadan necha barobar ko'p yuk oladi.

```net run
// FNV-1a 32 bit + oxirgi aralashtirish
function h32(s: string, seed = 0): number {
  let h = (0x811c9dc5 ^ seed) >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
  return h >>> 0;
}
const keys = Array.from({ length: 20000 }, (_, i) => `10.${(i >> 8) & 255}.${i & 255}.7:${40000 + (i % 997)}`);
const pool = (n: number) => Array.from({ length: n }, (_, i) => `be${i}`);

// 1) oddiy mod: hash(key) % N
const modPick = (names: string[]) => (k: string) => names[h32(k) % names.length];
// 2) hash ring, har backend uchun vnodes ta virtual nuqta
function ringPick(names: string[], vnodes = 100) {
  const pts: { h: number; n: string }[] = [];
  for (const n of names) for (let v = 0; v < vnodes; v++) pts.push({ h: h32(`${n}#${v}`), n });
  pts.sort((a, b) => a.h - b.h);
  return (k: string) => {
    const h = h32(k); let lo = 0, hi = pts.length;
    while (lo < hi) { const m = (lo + hi) >> 1; if (pts[m].h < h) lo = m + 1; else hi = m; }
    return pts[lo % pts.length].n;
  };
}
function moved(a: (k: string) => string, b: (k: string) => string) { let m = 0; for (const k of keys) if (a(k) !== b(k)) m++; return m / keys.length; }
function skew(p: (k: string) => string, names: string[]) {
  const c = new Map<string, number>(names.map((n) => [n, 0])); for (const k of keys) c.set(p(k), c.get(p(k))! + 1);
  return Math.max(...c.values()) / (keys.length / names.length);
}
const ten = pool(10), nine = pool(9), eleven = pool(11);
const rows = [
  { sxema: "hash % N", a: moved(modPick(ten), modPick(nine)), b: moved(modPick(ten), modPick(eleven)), c: skew(modPick(ten), ten) },
  { sxema: "ring (100 vnode)", a: moved(ringPick(ten), ringPick(nine)), b: moved(ringPick(ten), ringPick(eleven)), c: skew(ringPick(ten), ten) },
  { sxema: "ring (1 vnode)", a: moved(ringPick(ten, 1), ringPick(nine, 1)), b: moved(ringPick(ten, 1), ringPick(eleven, 1)), c: skew(ringPick(ten, 1), ten) },
];
net.table(rows.map((r) => ({ sxema: r.sxema, "10->9 ko'chdi": (r.a * 100).toFixed(1) + "%", "10->11 ko'chdi": (r.b * 100).toFixed(1) + "%", "max/o'rtacha": r.c.toFixed(2) })));
```

```text
 sxema            | 10->9 ko'chdi | 10->11 ko'chdi | max/o'rtacha
------------------+---------------+----------------+--------------
 hash % N         | 90.0%         | 90.8%          | 1.03
 ring (100 vnode) | 9.3%          | 9.8%           | 1.15
 ring (1 vnode)   | 3.6%          | 13.6%          | 3.06
```

`hash % N` da 10 backend'dan bittasi chiqqanda 90% kalit ko'chdi, qo'shilganda ham 90%: yuqorida hisoblangan `(N-1)/N`. Ring'da ideal ko'chish 10% va 100 nuqta bilan 9.3% va 9.8% chiqdi. Narxi: eng yuklangan backend o'rtachadan 15% ko'p yuk oladi (ideal 1.00). Bitta nuqtada ko'chish tekis emas (3.6% va 13.6%), eng yuklangan backend esa o'rtachadan 3 barobar ko'p yuk oldi: bitta nuqta amalda yaroqsiz.

### Maglev jadvali

Avval M = 13 va uchta backend bilan jadvalning o'zini ko'ramiz, so'ng `be1` ni olib tashlaymiz. Keyin M = 65537 va 10 backend bilan ulush va ko'chishni o'lchaymiz.

```net run
function h32(s: string, seed = 0): number {
  let h = (0x811c9dc5 ^ seed) >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
  return h >>> 0;
}
// Maglev: har backend uchun (offset, skip) permutatsiyasi, keyin navbat bilan bo'sh uyani egallash
function maglev(names: string[], M: number): string[] {
  const n = names.length;
  const offset = names.map((x) => h32(x, 1) % M);
  const skip = names.map((x) => (h32(x, 2) % (M - 1)) + 1);
  const next = new Array(n).fill(0);
  const entry: number[] = new Array(M).fill(-1);
  let filled = 0;
  while (true) {
    for (let i = 0; i < n; i++) {
      let c = (offset[i] + next[i] * skip[i]) % M;
      while (entry[c] >= 0) { next[i]++; c = (offset[i] + next[i] * skip[i]) % M; }
      entry[c] = i; next[i]++; filled++;
      if (filled === M) return entry.map((k) => names[k]);
    }
  }
}
const t3 = maglev(["be0", "be1", "be2"], 13);
const t2 = maglev(["be0", "be2"], 13);
console.log("uya      :", Array.from({ length: 13 }, (_, i) => String(i).padStart(3)).join(""));
console.log("3 backend:", t3.map((x) => x.slice(2).padStart(3)).join(""));
console.log("be1 yo'q :", t2.map((x) => x.slice(2).padStart(3)).join(""));
console.log("o'zgargan uyalar:", t3.filter((x, i) => x !== t2[i]).length, "ta, shundan be1 ning o'zi:", t3.filter((x) => x === "be1").length, "ta");

const M = 65537;
const pool = (n: number) => Array.from({ length: n }, (_, i) => `be${i}`);
const a = maglev(pool(10), M), b = maglev(pool(9), M);
let ch = 0; for (let i = 0; i < M; i++) if (a[i] !== b[i]) ch++;
const cnt = new Map<string, number>(); for (const x of a) cnt.set(x, (cnt.get(x) ?? 0) + 1);
const v = [...cnt.values()];
net.table([{ M, backendlar: 10, "min uya": Math.min(...v), "max uya": Math.max(...v), "10->9 o'zgargan uya": ((ch / M) * 100).toFixed(1) + "%" }]);
```

```text
uya      :   0  1  2  3  4  5  6  7  8  9 10 11 12
3 backend:   2  1  0  1  2  0  1  0  1  0  2  2  0
be1 yo'q :   2  2  0  2  0  0  2  0  0  0  2  2  0
o'zgargan uyalar: 5 ta, shundan be1 ning o'zi: 4 ta
 M     | backendlar | min uya | max uya | 10->9 o'zgargan uya
-------+------------+---------+---------+---------------------
 65537 | 10         | 6553    | 6554    | 10.2%
```

Kichik jadvalda `be1` ning 4 ta uyasi boshqa backend'larga o'tdi va qo'shimcha 1 ta uya (`be0` yoki `be2` orasida) o'zgardi: ko'chish minimal emas, lekin deyarli. Katta jadvalda uyalar ulushi 6553 va 6554: farq bitta uya. 10 backend'dan 9 ga tushganda uyalarning 10.2% o'zgardi: ideal 10% dan faqat biroz ko'p. Ringga qaraganda ulush tekisroq (ring 1.15 chiqdi), lookup esa binary search o'rniga bitta massiv indeksi.

### Mashq: Maglev jadvalini yasash

`buildMaglev` ni yozing. Starter ulushni teng qiladi, lekin `i % n` bilan to'ldiradi: bitta backend olinganda deyarli hamma uya siljiydi.

```net run
function h32(s: string, seed = 0): number {
  let h = (0x811c9dc5 ^ seed) >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0; h ^= h >>> 16;
  return h >>> 0;
}

// uya -> backend nomi
function buildMaglev(names: string[], M: number): string[] {
  // TODO: har backend uchun (offset, skip) permutatsiyasi, navbat bilan bo'sh uyani egallash
  return Array.from({ length: M }, (_, i) => names[i % names.length]);
}

const five = ["a", "b", "c", "d", "e"].map((x) => "be-" + x);
const t = buildMaglev(five, 101);
const count: Record<string, number> = {};
for (const x of t) count[x] = (count[x] ?? 0) + 1;
console.log(count);
const t4 = buildMaglev(five.filter((x) => x !== "be-c"), 101);
console.log("o'zgargan uyalar:", t.filter((x, i) => x !== "be-c" && x !== t4[i]).length, "ta, be-c ga tegishli bo'lmaganlardan");
```

```net test
function refMaglev(names: string[], M: number): string[] {
  const n = names.length;
  const offset = names.map((x) => h32(x, 1) % M);
  const skip = names.map((x) => (h32(x, 2) % (M - 1)) + 1);
  const next = new Array(n).fill(0);
  const entry: number[] = new Array(M).fill(-1);
  let filled = 0;
  while (true) {
    for (let i = 0; i < n; i++) {
      let c = (offset[i] + next[i] * skip[i]) % M;
      while (entry[c] >= 0) { next[i]++; c = (offset[i] + next[i] * skip[i]) % M; }
      entry[c] = i; next[i]++; filled++;
      if (filled === M) return entry.map((k) => names[k]);
    }
  }
}
const mk = (n: number, p: string) => Array.from({ length: n }, (_, i) => p + i);
const spread = (t: string[]) => { const c: Record<string, number> = {}; for (const x of t) c[x] = (c[x] ?? 0) + 1; const v = Object.values(c); return Math.max(...v) - Math.min(...v); };
check("jadval M uyadan iborat va hamma uya to'lgan", () => { const t = buildMaglev(mk(4, "x"), 53); return t.length === 53 && t.every((x) => typeof x === "string" && x.startsWith("x")); });
check("5 backend, M=101: ulushlar farqi 1 dan oshmaydi", () => spread(buildMaglev(mk(5, "be-"), 101)) <= 1);
check("7 backend, M=251: ulushlar farqi 1 dan oshmaydi", () => spread(buildMaglev(mk(7, "node-"), 251)) <= 1);
check("jadval etalon (offset va skip hash'dan) bilan bir xil", () => JSON.stringify(buildMaglev(mk(5, "be-"), 101)) === JSON.stringify(refMaglev(mk(5, "be-"), 101)));
check("boshqa nomlar va M uchun ham etalon bilan bir xil", () => JSON.stringify(buildMaglev(["alfa", "beta", "gamma"], 67)) === JSON.stringify(refMaglev(["alfa", "beta", "gamma"], 67)));
check("backend olib tashlansa, qolganlarning uyalari 10% dan kami ko'chadi", () => {
  const all = mk(5, "be-"), rest = all.filter((x) => x !== "be-2");
  const a = buildMaglev(all, 1009), b = buildMaglev(rest, 1009);
  let keep = 0, moved = 0;
  a.forEach((x, i) => { if (x !== "be-2") { keep++; if (x !== b[i]) moved++; } });
  return moved / keep < 0.1;
});
```

Starter testlarning ba'zilaridan o'tadi (jadval to'la, ulush teng), lekin etalon va ko'chish testlaridan yiqiladi. Har backend'ning permutatsiyasini `offset + j * skip` bilan hisoblang va `next[i]` hisoblagichini backend'lar o'rtasida saqlang.

## Qachon qo'llamaslik kerak

- **Hash bilan yopishqoqlik kerak bo'lmasa.** Backend'lar holatsiz (stateless) bo'lsa va hamma ma'lumot ma'lumotlar bazasida bo'lsa, `roundrobin` yoki `leastconn` yetarli. Consistent hashing murakkablik qo'shadi, notekis yuk beradi va sog'lom backend'ni ortiqcha yuklab qo'yishi mumkin.
- **Klient IP bo'yicha hash.** CGNAT yoki korporativ NAT ortidagi minglab foydalanuvchi bitta IP bilan ko'rinadi (18-dars): hamma bitta backend'ga tushadi. Mobil klient IP'si ham o'zgaradi.
- **Uzoq multiplexing qilingan ulanishlarda L4 balans.** gRPC va HTTP/2 bitta ulanishda yuzlab so'rov yuboradi (77, 83-darslar). L4 load balancer ulanishlarni taqsimlaydi, so'rovlarni emas: yangi backend qo'shilganda mavjud ulanishlar eski backend'larda qoladi. Yechim: L7 balans, ulanish yoshini cheklash yoki klient tomonida balans.
- **Sog'liq tekshirishi sust.** Faqat `TCP connect` health check backend'ning ilovasi qotib qolganini bilmaydi: port ochiq, lekin so'rovga javob yo'q. Ilova darajasida tekshiruv (HTTP `GET /health`) kerak, lekin u ham bazaga bog'liq bo'lsa, baza tushganda hamma backend chiqib ketadi va load balancer bo'sh pool'ga qoladi.
- **DSR'ni L7 imkoniyat kerak joyda.** DSR'da load balancer javobni ko'rmaydi: TLS tugatish, header o'zgartirish, retry, javob kesh qilish mumkin emas. Bundan tashqari, VIP'ni backend'lar `lo` da ushlab turishi va ARP sozlamalari xato qilish oson joy.
- **Full NAT'da klient IP'sini yo'qotish.** Backend log'larida va rate limit'da hamma so'rov load balancer manzilidan ko'rinadi. Klient manzilini PROXY protocol yoki `X-Forwarded-For` bilan yetkazish kerak (93-dars).

## Production'da

- **Pool holati.** Har backend uchun faol ulanishlar soni, so'rov tezligi va 5xx ulushi bir xil darajada bo'lishi kerak. Bitta backend ajralib tursa: hash yopishqoqligi, uzoq ulanishlar yoki sekin backend (least connections uni to'ldiradi, round robin esa yo'q).
- **Taqsimot notekisligi.** Eng yuklangan backend'ning yuki / o'rtacha yuk nisbatini kuzating: ring bilan bu qiymat 1.15 atrofida bo'lishi laboratoriyada ko'rindi, 1 nuqtada 3 ga yetdi. Birdan oshgan sari balans yomon.
- **conntrack jadvali.** NAT rejimida har ulanish jadvalda yozuv egallaydi (`/proc/net/nf_conntrack`). Jadval to'lsa yangi ulanishlar tashlanadi (95-dars). DSR bunday yuk bermaydi, chunki javob o'tmaydi.
- **Health check parametrlari.** Tekshiruv oralig'i, necha ketma-ket xatodan keyin "tushdi" deyish va necha muvaffaqiyatdan keyin qaytarish. Juda sezgir tekshiruv "flapping" beradi: backend pool'ga kirib-chiqadi va har safar hash jadvali o'zgaradi.
- **Deploy paytida drain.** Backend'ni pool'dan darhol o'chirish mavjud ulanishlarni uzadi. Avval yangi ulanishlarni to'xtatib (drain), mavjudlari tugashini kutib, keyin o'chiring. Load balancer idle timeout'i backend'nikidan qisqa bo'lsa, ulanish jim uziladi (47-dars).
- **Load balancer'ning o'zi.** VIP uchun ikkinchi tugun yoki ECMP orqali bir nechta tugun; ularning health check holatini ham kuzating.

## Xulosa

- L4 load balancer ulanishni 5-tuple bo'yicha bir backend'ga bog'laydi va HTTP'ni ko'rmaydi; L7 har so'rovni alohida taqsimlaydi, lekin qimmatroq. Uzoq HTTP/2 va gRPC ulanishlarida L4 balans notekis chiqadi.
- NAT rejimida javob load balancer orqali qaytishi shart (backend'ning gateway'i yoki full NAT). DSR'da javob to'g'ridan-to'g'ri klientga ketadi, load balancer faqat MAC'ni almashtiradi; backend VIP'ni `lo` da ushlaydi va ARP'ga javob bermaydi.
- `hash % N` pool o'zgarganda (N-1)/N kalitni ko'chiradi (laboratoriyada 90%). Consistent hashing (ring) va Maglev buni 1/N atrofiga tushiradi.
- Ring'da virtual nuqtalar tekislik beradi, lookup esa binary search. Maglev jadvali ulushni deyarli teng (farq 1 uya) qiladi va lookup'ni massiv indeksiga aylantiradi, narxi jadvalni qayta qurish.
- Jadval faqat yangi ulanishlar uchun; mavjud ulanishlar connection tracking jadvalida eslab qolinadi, aks holda backend qo'shilishi sog'lom ulanishlarni `RST` bilan uzadi.
- Health check, drain va taqsimot notekisligini monitoring qiling: load balancer o'zi ham yagona nosoz nuqta bo'lib qolmasin.
