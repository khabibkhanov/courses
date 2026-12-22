---
n: 98
slug: vpn-overlay
title: 'VPN va overlay: WireGuard, IPsec, VXLAN'
summary: 'Tunnel va overlay: ichki paket tashqi paketning payload''iga aylanishi (inkapsulatsiya), underlay va overlay farqi. VXLAN (RFC 7348): 8 baytlik header, 24 bitli VNI, UDP 4789, manba port hash''i va ECMP; WireGuard: cryptokey routing, Noise handshake, transport data xabari (16 bayt header, 16 bayt tag, 16 ga to''ldirish) va roaming; IPsec ESP: SPI, sequence number, tunnel va transport mode, NAT-T. Haqiqiy VXLAN paketi namespace''larda ushlanib laboratoriyada baytma-bayt ochiladi, har tunnel uchun MTU overhead hisoblanadi va katta paketlar nega jim yo''qolishi (PMTUD) simulyatorda ko''rsatiladi.'
duration: 60
sources:
- id: wireguard-paper
  note: 2-bo'lim (cryptokey routing, endpoint roaming, persistent keepalive), 5.4-bo'lim (xabar turlari va transport data formati, 16 bayt header, ChaCha20-Poly1305 tag), 6-bo'lim (Rekey-After-Time 120 s va boshqa timer'lar)
- id: rfc4301
  note: 'IPsec arxitekturasi: SA, SPI, tunnel va transport mode tushunchalari. ESP paket formati va padding qoidalari RFC 4303 (2-bo''lim), NAT-T RFC 3948, IKE RFC 7296 bo''yicha qo''shimcha o''qildi'
- id: rfc7348
  note: 5-bo'lim (VXLAN header, I flag, 24 bitli VNI, UDP 4789, manba port hash'i, UDP checksum nol yuborish tavsiyasi), 4.3-bo'lim (VTEP fragmentatsiya qilmaydi, MTU'ni oshirish)
- id: rfc4303
  note: "ESP sarlavhasi: SPI, Sequence Number, padding, ICV"
quiz:
- q: Overlay sifatida VXLAN ishlatiladigan klasterda pod'lar orasida `ping` va kichik so'rovlar ishlaydi, lekin 1400 baytdan katta javoblar osilib qoladi. Overlay interfeysi MTU'si 1500, underlay MTU'si ham 1500. Eng ehtimoliy sabab?
  options:
  - "VXLAN'ning UDP 4789 port'i firewall'da yopiq, shuning uchun katta paket o'tmaydi"
  - "VNI 24 bitli bo'lgani uchun VXLAN ichidagi katta frame'lar kesilib qoladi"
  - "Tashqi header 50 bayt qo'shadi, shu sabab overlay MTU'si 1450 bo'lishi kerak"
  - "TCP VXLAN ichida katta segment yubora olmaydi, UDP va ICMP esa muammosiz o'tadi"
  answer: 2
  explain: 'Port yopiq bo''lsa kichik paketlar ham o''tmasdi. VNI maydoni 24 bit va paket uzunligiga aloqasi yo''q. TCP VXLAN ichida muammosiz ishlaydi, chunki VXLAN Ethernet frame''ni tashiydi. To''g''ri javob: tunnel 50 bayt qo''shadi (20 IPv4 + 8 UDP + 8 VXLAN + 14 ichki Ethernet), 1500 baytli ichki paket 1550 bo''ladi. Kichik paketlar sig''adi, katta segmentlar tashlanadi yoki fragmentatsiyaga uchraydi.'
- q: Underlay interfeysida `tcpdump -i eth0 -nn 'udp port 4789'` ichki paketning IP manzillari va ICMP echo'ni ochiq ko'rsatdi. Bundan nima xulosa qilinadi?
  options:
  - "VXLAN shifrlamaydi: underlay'ga kirgan har qanday kishi overlay trafigini o'qiydi"
  - "tcpdump VXLAN kalitini paketlardan avtomatik topib, ichki frame'ni deshifrlagan"
  - "Bu laboratoriyaga xos: production'dagi VXLAN standart holatda shifrlangan bo'ladi"
  - "Shifrlash VNI bilan yoqiladi: ichki paket ochiq ko'rindi, demak VNI 0 qo'yilgan"
  answer: 0
  explain: 'VXLAN (RFC 7348) faqat inkapsulatsiya formati: shifrlash yo''q. tcpdump kalit ishlatmaydi, faqat VXLAN header''ini tanib ichki frame''ni ochadi. Production''da ham VXLAN o''zi shifrlanmaydi; himoya uchun IPsec yoki WireGuard ichida yuritiladi. VNI ko''rinish bilan bog''liq emas.'
- q: Telefon Wi-Fi'dan mobil tarmoqqa o'tdi va tashqi IP manzili o'zgardi. WireGuard server qanday qilib yangi manzilni biladi?
  options:
  - "Telefon 120 soniyalik rekey'ni kutadi: endpoint faqat yangi handshake'da almashadi"
  - "Server peer nomini DNS orqali qayta so'rab, undan yangi tashqi manzilni oladi"
  - "Administrator server konfiguratsiyasidagi Endpoint qatorini qo'lda yangilaydi"
  - "Autentifikatsiyadan o'tgan so'nggi paketning manba IP va porti endpoint bo'ladi"
  answer: 3
  explain: Maqolaga (2.1-bo'lim) ko'ra endpoint har bir to'g'ri autentifikatsiyadan o'tgan paket bilan yangilanadi. 120 s - qayta kalit almashish (Rekey-After-Time), endpoint o'zgarishi bilan bog'liq emas. DNS yoki qo'lda yangilash kerak emas. Soxta paket endpoint'ni o'zgartira olmaydi, chunki autentifikatsiyadan o'tmaydi.
- q: VXLAN'da VNI 24 bit, 802.1Q VLAN identifikatori esa 12 bit. Bu amalda nimani anglatadi?
  options:
  - "VXLAN frame'lari VLAN tegli frame'lardan atigi 12 bayt uzunroq bo'ladi"
  - "VXLAN 2^24 (16,7 mln) segmentni ajratadi, VLAN esa ko'pi bilan 4094 tasini"
  - "VXLAN o'tkazish tezligi VLAN'nikidan nazariy jihatdan 2^12 marta yuqori"
  - "VNI MAC manzilning 24 bitli qismiga yozilib, switch jadvalida qidiriladi"
  answer: 1
  explain: 'Identifikator uzunligi faqat nechta alohida segment ajratish mumkinligini belgilaydi, tezlik yoki paket uzunligini emas. VXLAN header''ning o''zi 8 bayt, 12 bayt farq degan narsa yo''q. VNI MAC manzilga aloqador emas: u VXLAN header ichida alohida maydon.'
- q: Sizdan IPsec VPN'ni firewall orqali o'tkazish so'raldi. NAT ortidagi klient ulanmayapti. Qaysi filtr bilan trafikni ushlab tekshirgan to'g'ri?
  options:
  - "`tcpdump 'tcp port 500'`: IKE kalit almashuvi ham, ESP ham TCP 500 da"
  - "`tcpdump 'udp port 4789'`: NAT ortidagi ESP shu UDP port ichida yuradi"
  - "`tcpdump 'icmp'`: IPsec kalit almashuvi va ulanish nazorati ICMP orqali"
  - "`tcpdump 'esp or udp port 500 or udp port 4500'`: ESP, IKE va NAT-T uchun"
  answer: 3
  explain: IKE UDP 500 (NAT aniqlansa 4500) da, ESP o'zi IP protokol 50, NAT ortida esa UDP 4500 ichiga o'raladi. 4789 - VXLAN porti. IPsec kalit almashish uchun ICMP ishlatmaydi. TCP port 500 IKE'ga tegishli emas.
- q: WireGuard ichida 1440 baytli IPv4 paket yuboryapsiz, underlay MTU 1500, tashqi IP IPv4. Tashqi paket qanchaga teng va u sig'adimi?
  options:
  - 1440 + 20 + 8 + 16 = 1484, sig'adi, tag hisobga olinmaydi
  - 1440 + 20 + 8 + 16 + 16 = 1500, aynan sig'adi (1440 allaqachon 16 ning karrasi)
  - 1440 + 20 + 8 + 16 + 16 = 1500, lekin to'ldirish uchun yana 16 bayt qo'shiladi va paket sig'maydi
  - 1440 + 8 + 16 + 16 = 1480, WireGuard tashqi IP header qo'shmaydi
  answer: 1
  explain: 'Tashqi IPv4 header 20, UDP 8, transport data header 16, tag 16: jami 60 bayt overhead. 1440 = 16 * 90, to''ldirish kerak emas, shuning uchun tashqi paket 1500 bayt va sig''adi. Tag va tashqi IP header hisobga olinishi shart; to''ldirish faqat 16 ning karrasi bo''lmagan uzunliklarda qo''shiladi.'
task:
  title: VXLAN paketini ochish
  prompt: |-
    `parseVxlan(frame)` funksiyasini yozing. U underlay'da ushlangan to'liq Ethernet frame'ni oladi.

    - Tashqi paket UDP bo'lib, maqsad porti 4789 bo'lsa va VXLAN header'dagi `I` flag (birinchi baytning 0x08 biti) yoqilgan bo'lsa, quyidagilarni qaytaring: `vni` (24 bit), `innerSrcMac`, `innerDstMac`, `innerSrcIp`, `innerDstIp` va `overhead`.
    - `overhead` - tashqi IP paket uzunligi (`totalLength`) minus ichki IP paket uzunligi. VXLAN uchun bu 50 bo'lishi kerak.
    - Port 4789 emas yoki `I` flag yoqilmagan bo'lsa `null` qaytaring.

    Testlar ikki xil haqiqiy ushlangan paket (VNI 100 va 4242) hamda buzilgan nusxalar bilan tekshiradi.
  lang: ts
  starter: |
    const pkt100 = net.hex(`
      6ef0 79b3 8443 6a46 9627 1b4f 0800 4500 00b2 5f84 0000 4011 96b3 c000 0201 c000
      0202 d273 12b5 009e 84b3 0800 0000 0000 6400 d6cf 6b88 5d49 fe60 4d5f 9bd6 0800
      4500 0080 4f7a 4000 4001 d63c 0a62 0001 0a62 0002 0800 d305 0bb4 0001 4863 216b
      0000 0000 3fe9 0c00 0000 0000 1011 1213 1415 1617 1819 1a1b 1c1d 1e1f 2021 2223
      2425 2627 2829 2a2b 2c2d 2e2f 3031 3233 3435 3637 3839 3a3b 3c3d 3e3f 4041 4243
      4445 4647 4849 4a4b 4c4d 4e4f 5051 5253 5455 5657 5859 5a5b 5c5d 5e5f 6061 6263`);

    type VxlanInfo = { vni: number; innerSrcMac: string; innerDstMac: string; innerSrcIp: string; innerDstIp: string; overhead: number };

    // Underlay'da ushlangan Ethernet frame'dan VXLAN ma'lumotlarini oladi; VXLAN bo'lmasa null.
    function parseVxlan(frame: Uint8Array): VxlanInfo | null {
      const eth = net.ethernet.decode(frame);
      const ip = net.ipv4.decode(eth.payload);
      const udp = net.udp.decode(ip.payload, ip);
      // TODO: maqsad port 4789 va `I` flag (0x08) ni tekshiring, VNI'ni o'qing,
      // ichki frame'ni oching va overhead = tashqi IP uzunligi - ichki IP uzunligi.
      return null;
    }

    console.log(parseVxlan(pkt100));
  solution: |
    const pkt100 = net.hex(`
      6ef0 79b3 8443 6a46 9627 1b4f 0800 4500 00b2 5f84 0000 4011 96b3 c000 0201 c000
      0202 d273 12b5 009e 84b3 0800 0000 0000 6400 d6cf 6b88 5d49 fe60 4d5f 9bd6 0800
      4500 0080 4f7a 4000 4001 d63c 0a62 0001 0a62 0002 0800 d305 0bb4 0001 4863 216b
      0000 0000 3fe9 0c00 0000 0000 1011 1213 1415 1617 1819 1a1b 1c1d 1e1f 2021 2223
      2425 2627 2829 2a2b 2c2d 2e2f 3031 3233 3435 3637 3839 3a3b 3c3d 3e3f 4041 4243
      4445 4647 4849 4a4b 4c4d 4e4f 5051 5253 5455 5657 5859 5a5b 5c5d 5e5f 6061 6263`);

    type VxlanInfo = { vni: number; innerSrcMac: string; innerDstMac: string; innerSrcIp: string; innerDstIp: string; overhead: number };

    // Underlay'da ushlangan Ethernet frame'dan VXLAN ma'lumotlarini oladi; VXLAN bo'lmasa null.
    function parseVxlan(frame: Uint8Array): VxlanInfo | null {
      const eth = net.ethernet.decode(frame);
      const ip = net.ipv4.decode(eth.payload);
      const udp = net.udp.decode(ip.payload, ip);
      if (eth.type !== 0x0800 || ip.protocol !== 17 || udp.dstPort !== 4789) return null;
      const r = new net.Reader(udp.payload);
      const flags = r.u8();
      r.skip(3);
      const vni = r.u24();
      r.skip(1);
      if (!(flags & 0x08)) return null;
      const innerEth = net.ethernet.decode(r.rest());
      const innerIp = net.ipv4.decode(innerEth.payload);
      return {
        vni,
        innerSrcMac: innerEth.src,
        innerDstMac: innerEth.dst,
        innerSrcIp: innerIp.src,
        innerDstIp: innerIp.dst,
        overhead: ip.totalLength - innerIp.totalLength,
      };
    }

    console.log(parseVxlan(pkt100));
  solutionNotes: |-
    - VXLAN header 8 bayt: 1 bayt flag, 3 bayt zaxira, 3 bayt VNI, 1 bayt zaxira. `net.Reader` bilan `u8()`, `skip(3)`, `u24()`, `skip(1)` ketma-ketligi shuni aniq ifodalaydi.
    - VNI 24 bit, shuning uchun `u24()` kerak: `u16()` 4242 kabi kichik qiymatlarni o'qishi mumkin, lekin 65536 dan katta VNI'larda xato beradi.
    - Port va `I` flag tekshirilmasa, oddiy UDP paketni VXLAN deb o'qib, ma'nosiz qiymatlar qaytarasiz.
    - Overhead'ni sobit 50 deb yozmang: IP header'lardagi `totalLength` farqidan hisoblang. Shunda IPv4 underlay uchun 50, boshqa konfiguratsiyada boshqa qiymat chiqadi.
  checklist:
  - Maqsad port 4789 va `I` flag tekshirilgan
  - VNI 24 bit sifatida o'qilgan (`u24`)
  - Ichki frame `r.rest()` bilan ochilgan, MAC va IP manzillari ichki header'lardan olingan
  - Overhead tashqi va ichki IP `totalLength` farqidan hisoblangan
  - VXLAN bo'lmagan frame uchun `null` qaytariladi
---

## Muammo

Kubernetes klasteringizda GPS trekerlardan kelgan nuqtalarni qabul qiluvchi servis bir node'da, uni chaqiradigan API gateway boshqa node'da ishlaydi. Pod'lar orasida `ping` ishlaydi, kichik so'rovlar ham o'tadi, lekin javob 1400 baytdan oshganda `curl` osilib qoladi va `ETIMEDOUT` bilan tugaydi. Boshqa holat: ikkita ma'lumotlar markazi orasidagi VPN ulandi, lekin `tcpdump` oddiy interfeysda faqat shifrlangan UDP paketlarni ko'rsatadi va "ichkarida nima ketayotganini" ko'rib bo'lmaydi.

Ikkala holatning ildizi bir xil: paket tarmoq orqali o'zining manzili bilan emas, boshqa paketning ichida, boshqa manzil bilan yuradi. Bu **tunnel**. Tunnel paketga header qo'shadi (MTU kamayadi, 14 va 20-darslar), paketning ichini ko'rinmas yoki boshqacha ko'rinadigan qiladi (debugging qiyinlashadi) va ba'zi hollarda shifrlaydi. Tunnelning qaysi turi nima qo'shishini bilmasdan, bu muammolarni hal qilib bo'lmaydi.

## Asosiy g'oya

### Inkapsulatsiya: paket ichida paket

Qatlamlar (2-dars) har paketni o'ralgan holda ko'rsatadi: Ethernet ichida IP, IP ichida TCP. Tunnel shu g'oyani bir qadam davom ettiradi: **ichki paket** (inner packet) to'liqligicha **tashqi paket** (outer packet) ning payload'iga aylanadi. Tashqi paketni tarmoq (underlay) odatdagidek uzatadi, ichki paketning manzillari esa faqat tunnelning ikki uchida (endpoint) ma'noga ega. Ikki uchida ichki paketni qayta ochadigan (decapsulation) dastur yoki kernel moduli turadi. Ustiga qurilgan mantiqiy tarmoq **overlay**, uni tashib yuradigan haqiqiy tarmoq **underlay** deyiladi.

Uchta keng tarqalgan tunnelni solishtiramiz:

| | VXLAN | WireGuard | IPsec (ESP) |
|---|---|---|---|
| Nimani tashiydi | Ethernet frame (L2) | IP paket (L3) | IP paket (L3) |
| Tashuvchi | UDP, port 4789 | UDP | IP protokol 50 (ESP), NAT ortida UDP 4500 |
| Shifrlash | yo'q | bor (ChaCha20-Poly1305) | bor (sozlanadi) |
| Asosiy vazifa | bir nechta L2 segmentni L3 ustida qurish (datacenter, Kubernetes) | oddiy, tez VPN | an'anaviy site-to-site va remote-access VPN |
| Kalitlarni kelishish | yo'q (control plane alohida) | Noise handshake, 1 RTT | IKE (UDP 500/4500) |

Eng muhim farq: VXLAN faqat **ajratadi** (bir nechta mustaqil virtual tarmoq yaratadi), **himoya qilmaydi**. Shifrlash kerak bo'lsa, VXLAN'ni IPsec yoki WireGuard ichida yuritasiz.

### VXLAN

VXLAN (RFC 7348) Ethernet frame'ni UDP datagram ichiga soladi. Virtual tarmoqni **VNI** (VXLAN Network Identifier) aniqlaydi: 24 bit, ya'ni 2^24 = 16 777 216 ta alohida segment. Taqqoslash uchun, 802.1Q VLAN identifikatori 12 bit (11-dars). Tunnel uchini **VTEP** (VXLAN Tunnel Endpoint) deyiladi: u o'z tarmog'idagi frame'ni oladi, VNI qo'shadi, UDP orqali masofadagi VTEP'ga yuboradi; narigi VTEP VNI bo'yicha frame'ni kerakli virtual tarmoqqa chiqaradi.

Header 8 bayt. Birinchi bayt flag'lar, `I` flag (0x08) VNI maydoni to'g'ri ekanini bildiradi va yuborishda 1 bo'lishi shart. Keyin 3 bayt zaxira, 3 bayt VNI, 1 bayt zaxira. Maqsad UDP port 4789 (IANA tayinlagan). Manba port esa ichki frame header'laridan hisoblangan hash'dan olinadi, shunda bitta oqim doim bitta port ishlatadi, turli oqimlar esa turli portlarga tushadi va underlay'dagi ECMP (34-dars) ularni turli yo'llarga taqsimlay oladi.

VXLAN faqat inkapsulatsiya formatini belgilaydi. "Qaysi MAC manzil qaysi VTEP orqasida" degan ma'lumotni uchlar qanday bilishi (flooding bilan o'rganish yoki tashqi control plane orqali to'ldirish) formatga kirmaydi. Kubernetes'da buni CNI plugin qiladi (97-dars).

### WireGuard

WireGuard (Donenfeld, 2017) L3 tunnel: ichki paket IP paket. Uning asosiy g'oyasi **cryptokey routing**: har peer 32 baytlik Curve25519 ochiq kalit bilan aniqlanadi va unga ruxsat etilgan ichki manzillar ro'yxati (allowed IPs) bog'lanadi. Yuborishda ichki paketning manzili qaysi peer'ning ro'yxatiga tushsa, o'sha peer kaliti bilan shifrlanadi, hech biriga tushmasa paket tashlanadi. Qabul qilishda ochilgan ichki paketning manba manzili shu peer'ning ro'yxatida bo'lmasa, paket tashlanadi (maqola buni reverse-path filtering'ga o'xshatadi). Ya'ni bitta jadval ham routing, ham access control vazifasini bajaradi.

Handshake Noise IK sxemasi bo'yicha, 1 RTT: initiation xabari va response xabari. Undan keyin ma'lumot `transport data` xabarlarida yuradi. Xabar turlari: 1 - handshake initiation, 2 - response, 3 - cookie reply, 4 - transport data. Autentifikatsiyadan o'tmagan paketga WireGuard hech narsa javob qilmaydi va holat saqlamaydi: port skanerlash uni "ko'rmaydi". Yuklama ostida handshake'ga cookie bilan javob beradi (DoS'dan himoya).

Transport data xabari: 1 bayt tur (4), 3 bayt nol, 4 bayt receiver index, 8 bayt hisoblagich (counter), keyin shifrlangan paket. Jami header 16 bayt. Ichki paket shifrlashdan oldin nollar bilan 16 baytning karraligigacha to'ldiriladi (maqola faqat "zero padded" deydi; 16 ning karrasi Linux implementatsiyasidagi `MESSAGE_PADDING_MULTIPLE`) (IP header'dagi uzunlik o'zgarmaydi), AEAD ChaCha20-Poly1305 16 baytlik tag qo'shadi. Ichki paket bo'sh bo'lsa (keepalive), shifrlangan qism faqat 16 baytlik tag. Hammasi UDP datagram ichida ketadi.

Peer'ning tashqi manzili (endpoint) qat'iy emas: maqolaga ko'ra, endpoint eng so'nggi muvaffaqiyatli autentifikatsiyadan o'tgan paketning tashqi manba IP va UDP porti bilan yangilanadi. Shu sabab telefon Wi-Fi'dan mobil tarmoqqa o'tganda tunnel uzilmaydi (roaming). NAT ortidagi peer uchun mapping'ni ochiq ushlash kerak bo'lsa, persistent keepalive (47-dars g'oyasi) yoqiladi.

### IPsec va ESP

IPsec arxitekturasi RFC 4301 da. Bizga kerak qismi: **ESP** (Encapsulating Security Payload, RFC 4303) paketni shifrlaydi va yaxlitligini tekshiradi. U IP protokol raqami 50 bilan yuboriladi (UDP emas, TCP emas). Format: 4 bayt **SPI** (Security Parameters Index, qabul qiluvchi qaysi SA, ya'ni qaysi kalit va algoritmlar to'plamidan foydalanishni shundan biladi), 4 bayt sequence number (replay'dan himoya), keyin shifrlangan ma'lumot, padding, 1 bayt Pad Length, 1 bayt Next Header va oxirida ixtiyoriy ICV (integrity check value). **Tunnel mode**'da butun ichki IP paket shifrlanadi va oldiga yangi IP header qo'yiladi (site-to-site VPN). **Transport mode**'da faqat transport qatlami payload'i himoyalanadi, IP header o'z joyida qoladi.

ESP'da port yo'q, shuning uchun NAT (23-dars) uni port bo'yicha ajrata olmaydi. Yechim: NAT ortidagi IPsec ESP'ni UDP 4500 ichiga soladi (RFC 3948), kalit kelishuvi (IKE, RFC 7296) esa UDP 500 va 4500 da ishlaydi. Shuning uchun VPN "ishlamayapti" desa, avval 500/4500 UDP va protokol 50 firewall'dan o'tayotganini tekshiring.

## Chuqurroq: overhead va MTU

Har tunnel ichki paketga header qo'shadi, underlay MTU esa o'zgarmaydi. Natijada ichki paketning eng katta uzunligi kamayadi.

VXLAN: tashqi IPv4 (20) + UDP (8) + VXLAN (8) + ichki Ethernet header (14) = 50 bayt. Underlay MTU 1500 bo'lsa, ichki IP paket 1450 bayt bo'lishi mumkin; Linux `vxlan` interfeysining MTU'sini avtomatik 1450 qiladi (quyida ko'ramiz). IPv6 underlay'da tashqi header 40 bayt, overhead 70. WireGuard: tashqi IP (20 yoki 40) + UDP (8) + header (16) + tag (16) = IPv4 da 60, IPv6 da 80 bayt (to'ldirish hisobga olinmagan). ESP tunnel mode overhead tanlangan algoritmga bog'liq. AES-GCM bilan (RFC 4106) IV 8 bayt, ICV 16 bayt; ESP header 8, trailer 2, padding 4 baytga tekislash uchun 0-3 bayt, yangi IPv4 header 20: jami 54-57 bayt.

MTU'ni sozlamasangiz nima bo'ladi? Ichki TCP ulanish MSS'ni o'z interfeysining MTU'siga qarab tanlaydi (1460). 1460 baytlik segment ichki IP paketni 1500 qiladi, tunnel uni 1550 gacha kattalashtiradi. Underlay'ga sig'maydi. RFC 7348 (4.3) VTEP tashqi paketni fragmentatsiya qilmasligini (MUST NOT) aytadi, oraliq router fragmentatsiya qilishi mumkin, qabul qiluvchi VTEP esa fragmentlarni jim tashlashi mumkin. Biz ushlagan paketda tashqi IP header'da DF biti qo'yilmagan edi. Natijada kichik paketlar o'tadi, katta segmentlar yo'qoladi va PMTUD ham yordam bermasligi mumkin, chunki ICMP xatosi ichki yuboruvchiga yetmasligi mumkin (20-dars: PMTUD black hole). Belgisi: "ulanish o'rnatiladi, kichik so'rovlar ishlaydi, katta javob osilib qoladi".

Yechimlar: overlay interfeysi MTU'sini underlay MTU minus overhead qilish (CNI buni odatda o'zi qiladi), underlay'da jumbo frame yoqish (14-dars) yoki TCP MSS clamping (`nft`/`iptables` bilan SYN'dagi MSS'ni kamaytirish).

## Misol: haqiqiy VXLAN ushlash

Ikki network namespace, ular orasida veth (underlay, `192.0.2.0/24`), ustida VNI 100 li VXLAN (overlay, `10.98.0.0/24`):

```bash
# l98a va l98b namespace'lari va ular orasidagi veth (v98a, v98b, 192.0.2.1 va .2) oldindan yaratilgan
ip netns exec l98a ip link add vx98 type vxlan id 100 dstport 4789 remote 192.0.2.2 local 192.0.2.1 dev v98a
ip netns exec l98a ip addr add 10.98.0.1/24 dev vx98
ip netns exec l98a ip link set vx98 up
ip netns exec l98a ip -d link show vx98 2>/dev/null | grep -E "vx98:|vxlan id" | cut -c1-120
```

```text
2: vx98: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1450 qdisc noqueue state UNKNOWN mode DEFAULT group default qlen 1000
    vxlan id 100 remote 192.0.2.2 fan-map local 192.0.2.1 dev v98a srcport 0 0 dstport 4789 ttl auto ageing 300 udpcsum
```

Underlay interfeysi (`v98a`) MTU 1500, `vx98` esa 1450: kernel 50 baytni o'zi ayirdi. Endi underlay'da ushlaymiz va overlay manziliga `ping` yuboramiz:

```bash
ip netns exec l98a tcpdump -i v98a -nn -c 2 -w vx.pcap 'udp port 4789' &
ip netns exec l98a ping -c1 -s 100 10.98.0.2
tcpdump -nn -r vx.pcap
```

```text
15:56:56.846200 IP 192.0.2.1.53875 > 192.0.2.2.4789: VXLAN, flags [I] (0x08), vni 100
IP 10.98.0.1 > 10.98.0.2: ICMP echo request, id 2996, seq 1, length 108
15:56:56.846243 IP 192.0.2.2.53875 > 192.0.2.1.4789: VXLAN, flags [I] (0x08), vni 100
IP 10.98.0.2 > 10.98.0.1: ICMP echo reply, id 2996, seq 1, length 108
```

Underlay'dagi `tcpdump` ichki paketni ham ochib ko'rsatdi: VXLAN shifrlamaydi, shuning uchun overlay trafigini underlay'da o'qish mumkin (va xavfsizlik nuqtai nazaridan, boshqa odam ham o'qiy oladi). Birinchi paketning `tcpdump -XX` hex'ini laboratoriyada baytma-bayt ochamiz:

```net run
const outer = net.hex(`
  0x0000:  6ef0 79b3 8443 6a46 9627 1b4f 0800 4500
  0x0010:  00b2 5f84 0000 4011 96b3 c000 0201 c000
  0x0020:  0202 d273 12b5 009e 84b3 0800 0000 0000
  0x0030:  6400 d6cf 6b88 5d49 fe60 4d5f 9bd6 0800
  0x0040:  4500 0080 4f7a 4000 4001 d63c 0a62 0001
  0x0050:  0a62 0002 0800 d305 0bb4 0001 4863 216b
  0x0060:  0000 0000 3fe9 0c00 0000 0000 1011 1213
  0x0070:  1415 1617 1819 1a1b 1c1d 1e1f 2021 2223
  0x0080:  2425 2627 2829 2a2b 2c2d 2e2f 3031 3233
  0x0090:  3435 3637 3839 3a3b 3c3d 3e3f 4041 4243
  0x00a0:  4445 4647 4849 4a4b 4c4d 4e4f 5051 5253
  0x00b0:  5455 5657 5859 5a5b 5c5d 5e5f 6061 6263`);

const eth = net.ethernet.decode(outer);
const ip = net.ipv4.decode(eth.payload);
const udp = net.udp.decode(ip.payload, ip);
console.log(`tashqi: ${ip.src} -> ${ip.dst}, UDP ${udp.srcPort} -> ${udp.dstPort}, UDP payload ${udp.payload.length} bayt`);

// VXLAN header: 8 bayt. 1-bayt flags, 3 bayt reserved, 3 bayt VNI, 1 bayt reserved.
const r = new net.Reader(udp.payload);
const flags = r.u8();
r.skip(3);
const vni = r.u24();
r.skip(1);
console.log(`VXLAN flags=0x${flags.toString(16).padStart(2, "0")} (I=${(flags >> 3) & 1}) vni=${vni}`);

const inner = r.rest();
console.log("ichki frame:");
console.log(net.dissect(inner));
net.table([
  { qism: "tashqi Ethernet", bayt: 14 },
  { qism: "tashqi IPv4", bayt: ip.headerLength },
  { qism: "tashqi UDP", bayt: 8 },
  { qism: "VXLAN", bayt: 8 },
  { qism: "ichki frame (Ethernet + IP + ICMP)", bayt: inner.length },
  { qism: "jami", bayt: outer.length },
]);
```

```text
tashqi: 192.0.2.1 -> 192.0.2.2, UDP 53875 -> 4789, UDP payload 150 bayt
VXLAN flags=0x08 (I=1) vni=100
ichki frame:
Ethernet II, Src: fe:60:4d:5f:9b:d6, Dst: d6:cf:6b:88:5d:49
  Type: IPv4 (0x0800)
Internet Protocol Version 4, Src: 10.98.0.1, Dst: 10.98.0.2
  Header Length: 20 bytes, Total Length: 128
  DSCP: 0, ECN: 0
  Identification: 0x4f7a (20346)
  Flags: DF=1 MF=0, Fragment Offset: 0
  Time to Live: 64
  Protocol: ICMP (1)
  Header Checksum: 0xd63c [correct]
Internet Control Message Protocol
  Type: 8 (echo request), Code: 0
  Checksum: 0xd305 [correct]
  Identifier: 2996, Sequence: 1
 qism                               | bayt
------------------------------------+------
 tashqi Ethernet                    | 14
 tashqi IPv4                        | 20
 tashqi UDP                         | 8
 VXLAN                              | 8
 ichki frame (Ethernet + IP + ICMP) | 142
 jami                               | 192
```

Natijani o'qiymiz. Tashqi paket `192.0.2.1 -> 192.0.2.2`, UDP maqsad porti 4789: underlay faqat shuni ko'radi. UDP payload'ning birinchi baytida `0x08`: `I` flag yoqilgan. Keyingi 3 bayt zaxira, so'ng 3 bayt `vni=100`. Qolgan 142 bayt to'liq ichki Ethernet frame: o'z MAC manzillari (`fe:60:...`, `d6:cf:...`) va ichida 128 baytli IP paket, `10.98.0.1 -> 10.98.0.2` ICMP echo. Tashqi Ethernet MAC'lari esa underlay veth uchlariniki. 192 baytdan 50 bayti tashqi header'lar (14 + 20 + 8 + 8), qolgani ichki frame. IP paket darajasida farq ham 50: tashqi IP paket 178 bayt, ichki IP paket 128 bayt (ichki Ethernet header'ining 14 bayti ham tunnel xarajati hisoblanadi).

Tashqi UDP porti `53875`, ya'ni `4789` emas: bu ichki oqim hash'idan olingan manba port (RFC bo'yicha dinamik diapazondan). Boshqa ping oqimi boshqa manba port beradi. Tashqi IP header'ida `Flags` maydoni nol: DF qo'yilmagan, UDP checksum esa nolga teng emas (RFC 7348 nol yuborishni tavsiya qiladi, Linux IPv4'da hisoblaydi: `udpcsum` yuqoridagi `ip -d link` chiqishida ko'rinadi).

### Tunnel ichidagi MTU

`vx98` interfeysi MTU'si 1450. Buni DF bilan `ping` orqali tekshiramiz (`-M do` fragmentatsiyani taqiqlaydi). Overlay interfeysi bor namespace'dan:

```bash
ip netns exec l98a ping -c1 -M do -s 1422 10.98.0.2   # 1422 + 28 = 1450
ip netns exec l98a ping -c1 -M do -s 1423 10.98.0.2   # 1451
```

```text
1430 bytes from 10.98.0.2: icmp_seq=1 ttl=64 time=0.066 ms
1 packets transmitted, 1 received, 0% packet loss, time 0ms
PING 10.98.0.2 (10.98.0.2) 1423(1451) bytes of data.
ping: local error: message too long, mtu=1450
```

Hammasi aniq: 1450 baytli ichki paket o'tdi, 1451 baytlisini kernel overlay interfeysining o'zida rad etdi (`message too long, mtu=1450`). Bu eng yaxshi holat: xato darhol va lokal. Qiyin holat shu chegara tunnel o'rtasida bo'lganda: masalan VPN gateway ikki router orasidagi 1400 MTU'li link'dan o'tadi. Quyida shuni simulyatorda ko'ramiz: router ortidagi link MTU'si 1450.

```net run
function topo(mtu: number) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("a", { ip: "10.98.0.2/24", gateway: "10.98.0.1" });
  const r = sim.router("r1");
  const b = sim.host("b", { ip: "10.98.1.2/24", gateway: "10.98.1.1" });
  sim.connect(a, r, { delay: 1 }, { b: "10.98.0.1/24" });
  sim.connect(r, b, { delay: 1, mtu }, { a: "10.98.1.1/24" });
  return { sim, a, b };
}
const rows: object[] = [];
for (const size of [1422, 1423, 1472]) {
  const { sim, a } = topo(1450);
  let res = "javob yo'q";
  a.ping("10.98.1.2", { size, df: true }, (x) => (res = x.type + " (" + x.from + ")"));
  sim.run();
  rows.push({ icmp_payload: size, ip_paket: size + 28, natija: res });
}
net.table(rows);
```

```text
 icmp_payload | ip_paket | natija
--------------+----------+-------------------------
 1422         | 1450     | echo-reply (10.98.1.2)
 1423         | 1451     | unreachable (10.98.0.1)
 1472         | 1500     | unreachable (10.98.0.1)
```

1422 baytli ping (IP paket 1450) o'tadi. 1423 baytlisi (1451) `unreachable` bilan qaytadi va xatoni yuborgan router `10.98.0.1` (20-dars: `fragmentation needed` va DF). Haqiqiy tarmoqda bu ICMP xabar yo'lda filtrlansa yoki tunnel ichidan chiqib ketolmasa, yuboruvchi sababni bilmaydi va paketlar jim yo'qoladi. Endi uch tunnel turining overhead'ini hisoblaymiz va ichki paketning eng katta uzunligini topamiz.

```net run
const pad = (n: number, m: number) => Math.ceil(n / m) * m;
const IP4 = 20, IP6 = 40, UDP = 8;

// Har funksiya: ichki IP paket uzunligi (bayt) -> tashqi IP paket uzunligi.
const vxlan = (inner: number, v6 = false) => (v6 ? IP6 : IP4) + UDP + 8 + 14 + inner; // VXLAN 8 + ichki Ethernet 14
const wireguard = (inner: number, v6 = false) => (v6 ? IP6 : IP4) + UDP + 16 + pad(inner, 16) + 16; // header 16, 16 ga to'ldirish, tag 16
const espGcm = (inner: number) => {
  const padLen = (4 - ((inner + 2) % 4)) % 4; // Pad Length + Next Header (2 bayt) bilan 4 baytga tekislash
  return IP4 + 8 + 8 + inner + padLen + 2 + 16; // ESP header 8, IV 8, trailer 2, ICV 16
};
const maxInner = (f: (n: number) => number, mtu: number) => {
  let best = 0;
  for (let n = 1; n <= mtu; n++) if (f(n) <= mtu) best = n;
  return best;
};

net.table([40, 100, 1400, 1440, 1450].map((n) => ({
  ichki_paket: n, vxlan: vxlan(n), wireguard: wireguard(n), esp_gcm: espGcm(n),
})));
// WireGuard qatorlarida 16 ga to'ldirish (padding) hisobga olinmagan: faqat qat'iy qo'shiladigan baytlar.
net.table([
  { tunnel: "VXLAN (IPv4 underlay)", max_ichki_paket: maxInner((n) => vxlan(n), 1500) },
  { tunnel: "VXLAN (IPv6 underlay)", max_ichki_paket: maxInner((n) => vxlan(n, true), 1500) },
  { tunnel: "WireGuard (IPv4 underlay)", max_ichki_paket: 1500 - (IP4 + UDP + 32) },
  { tunnel: "WireGuard (IPv6 underlay)", max_ichki_paket: 1500 - (IP6 + UDP + 32) },
  { tunnel: "ESP tunnel, AES-GCM", max_ichki_paket: maxInner(espGcm, 1500) },
]);
```

```text
 ichki_paket | vxlan | wireguard | esp_gcm
-------------+-------+-----------+---------
 40          | 90    | 108       | 96
 100         | 150   | 172       | 156
 1400        | 1450  | 1468      | 1456
 1440        | 1490  | 1500      | 1496
 1450        | 1500  | 1516      | 1504
 tunnel                    | max_ichki_paket
---------------------------+-----------------
 VXLAN (IPv4 underlay)     | 1450
 VXLAN (IPv6 underlay)     | 1430
 WireGuard (IPv4 underlay) | 1440
 WireGuard (IPv6 underlay) | 1420
 ESP tunnel, AES-GCM       | 1446
```

Jadval uchta narsani ko'rsatadi. Birinchi: kichik paketlarda (40 bayt, TCP ACK) ham overhead qo'shiladi: VXLAN 40 baytlik paketni 90 baytga, WireGuard 108 baytga aylantiradi. GPS trekerlarning kichik paketlari uchun nisbiy overhead katta. Ikkinchi: WireGuard ichki paketni 16 baytning karraligigacha to'ldiradi, shuning uchun 1450 baytli ichki paket 1456 ga to'ldirilib, tashqi paket 1516 bayt bo'ladi va 1500 li underlay'ga sig'maydi, 1440 baytlisi esa aynan 1500 ga teng. (Linux'dagi WireGuard to'ldirishni interfeys MTU'sidan oshirmaydi: `drivers/net/wireguard/send.c` dagi `calculate_skb_padding` `min(mtu, ALIGN(len, 16))` oladi. Shuning uchun wg interfeysi MTU'si 1440 yoki undan kichik bo'lsa, to'ldirish paketni 1500 dan oshirmaydi; 1450 baytli ichki paket esa to'ldirishsiz ham 1510 bo'lib sig'maydi.) Uchinchi: IPv6 underlay har tunnelda 20 baytga ko'proq overhead beradi, shuning uchun MTU'ni underlay turiga qarab hisoblang.

### Mashq: VXLAN paketini ochish

`parseVxlan(frame)` funksiyasini yozing. U underlay'da ushlangan to'liq Ethernet frame'ni oladi va VNI, ichki manzillar hamda tunnel overhead'ini qaytaradi. VXLAN bo'lmagan frame uchun (maqsad port 4789 emas yoki `I` flag yoqilmagan) `null` qaytarsin.

```net run
const pkt100 = net.hex(`
  6ef0 79b3 8443 6a46 9627 1b4f 0800 4500 00b2 5f84 0000 4011 96b3 c000 0201 c000
  0202 d273 12b5 009e 84b3 0800 0000 0000 6400 d6cf 6b88 5d49 fe60 4d5f 9bd6 0800
  4500 0080 4f7a 4000 4001 d63c 0a62 0001 0a62 0002 0800 d305 0bb4 0001 4863 216b
  0000 0000 3fe9 0c00 0000 0000 1011 1213 1415 1617 1819 1a1b 1c1d 1e1f 2021 2223
  2425 2627 2829 2a2b 2c2d 2e2f 3031 3233 3435 3637 3839 3a3b 3c3d 3e3f 4041 4243
  4445 4647 4849 4a4b 4c4d 4e4f 5051 5253 5455 5657 5859 5a5b 5c5d 5e5f 6061 6263`);

type VxlanInfo = { vni: number; innerSrcMac: string; innerDstMac: string; innerSrcIp: string; innerDstIp: string; overhead: number };

// Underlay'da ushlangan Ethernet frame'dan VXLAN ma'lumotlarini oladi; VXLAN bo'lmasa null.
function parseVxlan(frame: Uint8Array): VxlanInfo | null {
  const eth = net.ethernet.decode(frame);
  const ip = net.ipv4.decode(eth.payload);
  const udp = net.udp.decode(ip.payload, ip);
  // TODO: maqsad port 4789 va `I` flag (0x08) ni tekshiring, VNI'ni o'qing,
  // ichki frame'ni oching va overhead = tashqi IP uzunligi - ichki IP uzunligi.
  return null;
}

console.log(parseVxlan(pkt100));
```

```net test
const pkt4242 = net.hex(`
  6ef0 79b3 8443 6a46 9627 1b4f 0800 4500 0062 81de 0000 4011 74a9 c000 0201 c000
  0202 c2c8 12b5 004e 8463 0800 0000 0010 9200 8eff 82d1 f5f5 9eb6 2e0e f315 0800
  4500 0030 791c 4000 4001 ace8 0a63 0001 0a63 0002 0800 4e00 1e8c 0001 7463 216b
  0000 0000 c97f 0a00 0000 0000 1011 1213`);
const noI = pkt100.slice(); noI[42] = 0x00;          // I flag o'chirilgan
const otherPort = pkt100.slice(); otherPort[36] = 0x12; otherPort[37] = 0xb6; // maqsad port 4790
check("VNI 100 o'qiladi", () => parseVxlan(pkt100)?.vni === 100);
check("boshqa paketda VNI 4242 (24 bitning pastki baytlari ham)", () => parseVxlan(pkt4242)?.vni === 4242);
check("ichki IP manzillar", () => { const x = parseVxlan(pkt4242); return x?.innerSrcIp === "10.99.0.1" && x?.innerDstIp === "10.99.0.2"; });
check("ichki MAC manzillar", () => { const x = parseVxlan(pkt100); return x?.innerSrcMac === "fe:60:4d:5f:9b:d6" && x?.innerDstMac === "d6:cf:6b:88:5d:49"; });
check("overhead 50 bayt (ikkala paketda)", () => parseVxlan(pkt100)?.overhead === 50 && parseVxlan(pkt4242)?.overhead === 50);
check("I flag yo'q yoki port 4789 emas: null", () => parseVxlan(noI) === null && parseVxlan(otherPort) === null);
```

Starter paketni qatlam-qatlam ochadi, lekin VXLAN header'iga yetmaydi. UDP payload'ning birinchi baytida `I` flag, 4-6 baytlarda VNI turadi (`net.Reader` bilan `u8`, `skip`, `u24`). Overhead sifatida tashqi IP paket va ichki IP paket uzunliklari farqini oling: `ip.totalLength - innerIp.totalLength`.

## Qachon qo'llamaslik kerak

- **VXLAN'ni "xavfsiz tarmoq" deb hisoblamang.** U shifrlamaydi va autentifikatsiya qilmaydi. Underlay'ga kirgan kishi VXLAN paketlarni o'qishi va soxta VNI bilan yuborishi mumkin. Datacenter ichida underlay ishonchli bo'lsa maqbul, aks holda IPsec yoki WireGuard ichida yuriting.
- **L2 kerak bo'lmasa VXLAN kerak emas.** Faqat ikki nuqta orasida IP ulanish kerak bo'lsa, WireGuard yoki oddiy IPsec oddiyroq: broadcast, MAC o'rganish, flooding yo'q.
- **WireGuard har joyga mos kelmaydi.** U UDP ishlatadi: UDP bloklangan tarmoqlarda (ba'zi korporativ firewall'lar) ishlamaydi va TCP ichiga o'rab bo'lmaydi (TCP-over-TCP'da ichki va tashqi retransmission bir-biriga xalaqit beradi). IPsec algoritmlar va sertifikatlar bo'yicha ko'proq moslashuvchan, lekin sozlash murakkabroq.
- **"Tunnel ichida hammasi xuddi oddiy tarmoqdagidek" degan tasavvur.** Tunnel MTU kamaytiradi, latency qo'shadi (shifrlash, qo'shimcha hop), `tcpdump`ni qiyinlashtiradi, ECMP'ni manba port hash'iga bog'laydi (bitta katta oqim bitta yo'l bilan cheklanadi).
- **MTU'ni "bir marta sozlab qo'yish".** Overlay ichida overlay (masalan Kubernetes VXLAN ustida WireGuard) overhead'larni qo'shadi. Har qatlam uchun hisoblang.

## Production'da

- Overlay interfeysi MTU'sini tekshiring: `ip -d link show <if>` va underlay MTU bilan solishtiring (farq tunnel overhead'idan kam bo'lmasin). Kubernetes'da CNI sozlamasidagi MTU qiymatini ko'ring (97-dars).
- Sekin yoki osilgan katta so'rovlar: `ping -M do -s <o'lcham> <manzil>` bilan haqiqiy yo'l MTU'sini bisect qiling, `tcpdump`da ICMP `need to frag` xabarlarini qidiring (`icmp[icmptype] == 3 and icmp[icmpcode] == 4`).
- Underlay'da VXLAN'ni ushlash: `tcpdump -i <if> -nn 'udp dst port 4789'`. Aniq VNI uchun baytlar bo'yicha filtr: `'udp dst port 4789 and udp[12:4] >> 8 = 100'` (UDP header 8 bayt, VXLAN header'da VNI 4-6 baytlarda, shuning uchun offset 12 dan boshlanadi va oxirgi zaxira baytni siljitib tashlaymiz). Bu filtr shu yadro va libpcap'da tekshirilgan; yangi libpcap'larda `vxlan 100` kalit so'zi bor, o'rnatilgan 1.10.4 versiyasida u yo'q.
- IPsec: `tcpdump 'esp or udp port 500 or udp port 4500'`. ESP ichi shifrlangan, faqat SPI va sequence number ko'rinadi: sequence o'sib borayotganini va SPI almashmayotganini kuzating.
- WireGuard: `tcpdump -i <if> -nn udp port <listen-port>` da handshake (har ~2 daqiqada yangilanadi: maqolada Rekey-After-Time 120 s) va keepalive paketlari ko'rinadi. Faqat bir yo'nalishda paket bor, javob yo'q bo'lsa: ruxsat etilgan manzillar (allowed IPs), UDP firewall yoki endpoint noto'g'ri.
- Tunnel interfeysida statistika: `ip -s link show <if>` (RX/TX xatolari va tashlangan paketlar).

## Xulosa

- Tunnel ichki paketni tashqi paketning payload'iga soladi: underlay faqat tashqi header'larni ko'radi, overlay manzillari uchlarda ochiladi.
- VXLAN Ethernet frame'ni UDP 4789 ichida tashiydi, 24 bitli VNI bilan 16 million virtual tarmoqni ajratadi, shifrlamaydi. Overhead 50 bayt (IPv4 underlay).
- WireGuard IP paketni UDP ichida ChaCha20-Poly1305 bilan shifrlaydi: header 16 bayt, tag 16 bayt, peer ruxsat etilgan manzillar ro'yxati (cryptokey routing) bilan aniqlanadi, endpoint roaming qiladi.
- IPsec ESP IP protokol 50 (NAT ortida UDP 4500) bilan ishlaydi, SPI qaysi SA ishlatilishini aytadi, tunnel mode butun ichki paketni shifrlaydi.
- Eng keng tarqalgan muammo MTU: ichki paket underlay'ga sig'masa, katta paketlar jim yo'qoladi, kichiklari o'tadi. Overlay MTU'sini underlay minus overhead qiling yoki MSS'ni cheklang.
- Tunnel'ni debug qilishda ikki joyda ushlang: underlay'da (tashqi paket, VNI, SPI) va overlay interfeysida (ichki paket).
