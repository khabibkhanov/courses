---
n: 15
slug: linux-interfeyslar
title: "Linux'da interfeyslar: ip link, veth, bridge"
summary: "Linux'da tarmoq interfeysi kernel obyekti: ifindex, nom, MAC, MTU va holat bayroqlari. ip link va ip -br bilan ularni o'qish, network namespace izolyatsiyasi, veth juftligi (kabelning virtual ikki uchi) va Linux bridge (virtual switch, MAC jadvali bilan) real laboratoriyada quriladi: ikki namespace bridge orqali ulanadi, bridge fdb MAC'larni o'rganadi, veth bir uchi tushganda ikkinchi uchida NO-CARRIER chiqadi. Container va pod tarmog'ining asosi shu uch qism. Simulyatorda bridge sim.switch bilan ko'rsatiladi, mashqda esa bridge link chiqishini TypeScript'da parse qilasiz."
duration: 50
sources:
  - id: man-ip-link
    note: "ip-link(8): interfeyslarni ko'rsatish va sozlash (set up/down, mtu, master), type bo'yicha interfeys yaratish (veth, bridge, vlan, vxlan va boshqalar), `-d` (details) rejimi"
  - id: man-veth
    note: "veth(4): veth juft bo'lib yaratiladi, bir uchiga yuborilgan paket zudlik bilan ikkinchi uchida qabul qilinadi, ikki uchdan biri down bo'lsa juftning link holati ham down; namespace'lar orasidagi aloqa uchun ishlatiladi"
  - id: linux-bridge
    note: "Ethernet Bridging hujjati: bridge ikki yoki undan ko'p segmentni L2 da ulaydi va destination MAC bo'yicha frame'larni uzatadi; port holatlari va STP (12-dars); sysfs interfeysi eskirgan, netlink asosiy"
quiz:
  - q: "Pod ichida `ip -br link` quyidagini ko'rsatdi: `eth0@if191  UP ...`. Host'da esa `191: veth3a2f@if190 ...` interfeysi bor. `@if191` nimani bildiradi?"
    options:
      - "Interfeys IP manzilining oxirgi oktetini, ya'ni subnet ichidagi 191-host raqamini"
      - "Peer interfeys boshqa namespace'da joylashgan va uning ifindex'i 191"
      - "eth0 interfeysi pod ishga tushgandan beri 191 marta qayta ko'tarilganini"
      - "Interfeys 191 raqamli VLAN'ga tegli ekanini, ya'ni frame'lar VID 191 bilan ketishini"
    answer: 1
    explain: "veth juftligining ikki uchi turli namespace'da bo'lsa, `ip` peer'ning nomini ko'rsata olmaydi (u boshqa namespace'da), shuning uchun `@if<ifindex>` yozadi. Host'dagi `191:` shu interfeysning ifindex'i, ya'ni pod'ning `eth0`'i va host'dagi `veth...` bir juft. `ethtool -S` esa peer_ifindex'ni ko'rsatadi: bu pod interfeysini host tomonda topishning bevosita usuli."
  - q: "Bridge'ga ulangan ikkita namespace bir-biriga ping qila oladi. Bridge'da IP manzil yo'q va `l15br0` hech narsa routing qilmaydi. Ping qanday ishlayapti?"
    options:
      - "Bridge har paketni IP manzili bo'yicha routing qiladi, buning uchun unga IP kerak emas"
      - "Namespace'lar bir kernel'da bo'lgani uchun paketlar host loopback'i orqali o'tadi"
      - "Ular bitta subnet'da: ARP so'rovi flood qilinadi, keyin bridge frame'larni MAC bo'yicha uzatadi"
      - "Ping host'ning default gateway'iga boradi va u paketni ikkinchi namespace'ga qaytaradi"
    answer: 2
    explain: "Bridge - virtual switch (L2 qurilma). U IP'ga qaramaydi, faqat Ethernet frame'ning destination MAC'iga. Ikkala host bir subnet'da bo'lgani uchun to'g'ridan-to'g'ri ARP bilan MAC topadi, bridge fdb jadvaliga har MAC'ni qaysi port'dan kelganini yozadi (9-dars). Host'ning o'zi bu segmentga chiqishi uchun bridge'ga IP berish kerak."
  - q: "`ip link set veth0 down` buyrug'idan keyin boshqa namespace'dagi peer `eth0` da `NO-CARRIER` paydo bo'ldi, lekin `eth0` ni hech kim o'chirmagan. Nega?"
    options:
      - "veth juftining bir uchi down qilinsa, ikkinchi uchida ham carrier yo'qoladi: link umumiy"
      - "veth uchlari mustaqil, shuning uchun bu `ip` utilitasining ko'rsatishdagi xatosi"
      - "`down` buyrug'i peer joylashgan namespace'ni o'chiradi va eth0 aloqasiz qoladi"
      - "`down` buyrug'idan keyin kernel veth drayverini qayta yuklaydi va peer vaqtincha kutadi"
    answer: 0
    explain: "veth(4) hujjati: uchlardan biri down bo'lsa, juftning link holati down. Peer'da bayroq `LOWER_UP` (carrier bor) o'rniga `NO-CARRIER` chiqadi va u administrativ `UP` bo'lib qolsa ham operatsion holati DOWN bo'ladi. Laboratoriyada aynan shu ko'rindi. Bu mexanizm orqali pod ichidagi interfeys host tomondagi veth'ning holatini kuzatadi."
  - q: "Namespace'da yangi veth uchini `ip link set ... netns` bilan ko'chirgandan keyin u `ip link` da yo'qoldi. Sabab?"
    options:
      - "Ko'chirish paytida interfeys butunlay o'chirildi va uni qaytadan yaratish kerak bo'ladi"
      - "U endi faqat yangi namespace'da ko'rinadi: har namespace'ning interfeyslar to'plami alohida"
      - "U joyida qoldi, lekin boshqa namespace'ga berilgani uchun faqat root'dan yashirilgan"
      - "Interfeys ko'chishda MAC manzilini yo'qotdi va MAC'siz qurilma ro'yxatda ko'rsatilmaydi"
    answer: 1
    explain: "Network namespace interfeyslar, routing jadvali, firewall qoidalari, port'lar va /proc/net'ni izolyatsiya qiladi (network_namespaces(7)). Interfeys bir vaqtda faqat bitta namespace'da bo'ladi, shuning uchun uni ko'chirgach `ip netns exec <ns> ip link` bilan ko'rish kerak."
  - q: "`bridge link` chiqishida port holati `blocking` ko'rsatilgan. Bu holatda nima?"
    options:
      - "Port'ga kabel ulanmagan va u orqali hech qanday frame kelmaydi ham, ketmaydi ham"
      - "Port ma'lumot frame'larini faqat chiqaradi, kiruvchilarini esa loop bo'lmasin deb tashlaydi"
      - "Port faqat IPv6 trafik uchun yopilgan, IPv4 va ARP frame'lari esa odatdagidek o'tadi"
      - "Port BPDU'larni eshitadi, lekin loop bo'lmasligi uchun ma'lumot frame'larini uzatmaydi (STP)"
    answer: 3
    explain: "Bridge port holatlari: disabled, blocking, listening, learning, forwarding. Blocking port BPDU tinglaydi, lekin ma'lumot uzatmaydi va MAC'larni o'rganmaydi. STP o'chirilgan bridge'da portlar to'g'ridan-to'g'ri forwarding holatida turadi."
  - q: "Host'dagi bridge'ning MAC'i `0a:3d:4f:ac:b9:2f`, laboratoriyada u `l15vb` port'ining MAC'i bilan bir xil bo'lib chiqdi. Nega?"
    options:
      - "MAC qo'lda berilmagan bo'lsa, bridge uni port MAC'larining eng kichigidan oladi"
      - "Bridge'da o'z MAC'i yo'q, u oxirgi port MAC'ini oladi"
      - "Bridge MAC'i tasodifiy, bu yerda tasodifan mos tushgan"
      - "Kernel xatosi: bridge MAC'i 00:00:00:00:00:00 bo'lishi shart va portdan mustaqil turadi"
    answer: 0
    explain: "12-darsdagi STP laboratoriyasida ham bridge MAC'i port qo'shilganda o'zgardi (ae:ed:... dan 3a:cc:... ga). Bu bridge ID'ga va ARP keshlariga ta'sir qiladi: host IP'si bridge'da bo'lsa, uning MAC'i o'zgarishi tarmoqning qolgan qismida eski ARP yozuvlarini yaroqsiz qiladi."
  - q: "Namespace ichida `ip route` faqat `10.15.0.0/24 dev eth0 ... scope link` ni ko'rsatadi. Namespace'dan tashqaridagi `192.0.2.10` ga ping nega ishlamaydi?"
    options:
      - "`ping` ICMP'ni doim default gateway orqali yuboradi, gateway esa hali javob bermayapti"
      - "Bridge boshqa subnet'ga ketayotgan frame'larni L2 darajasida ataylab bloklab qo'yadi"
      - "`192.0.2.10` uchun na connected route, na default route bor"
      - "veth faqat private manzillarga paket yubora oladi"
    answer: 2
    explain: "Yangi namespace'da faqat o'zi ulangan subnet uchun connected route paydo bo'ladi. Boshqa manzil uchun default route yo'q, shuning uchun yadro paketni yubormaydi. Bridge'ga IP berilgan bo'lsa (u host'ning L3 interfeysi), namespace'ga `ip route add default via <bridge IP>` qo'shiladi, host esa forwarding va NAT qilishi kerak (23-darsda batafsil)."
task:
  title: "bridge link chiqishini parse qilish"
  prompt: |
    `parseBridgeLinks(text)` funksiyasini yozing. U `bridge link` (yoki `bridge link show`) chiqishini massivga aylantiradi. Har qator quyidagi ko'rinishda:

    `191: l15va@if190: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 master l15br0 state forwarding priority 32 cost 2`

    Har port uchun `{ ifindex, port, peer, mtu, master, state, cost }` qaytaring: `port` - `@` gacha nom, `peer` - `@` dan keyingi qism (bo'lmasa bo'sh satr), `mtu`, `cost` raqam. Mos kelmaydigan (bo'sh) qatorlarni o'tkazib yuboring. Ikkinchi funksiya `blocked(ports)` holati `blocking` bo'lgan port nomlarini qaytaradi.

    Testlar bir nechta chiqish namunasi bilan (peer ifindex bilan, peer nomi bilan, peer'siz va cost'i boshqa port) tekshiradi.
  lang: ts
  starter: |
    type Port = { ifindex: number; port: string; peer: string; mtu: number; master: string; state: string; cost: number };

    // `bridge link` chiqishidagi har qatorni Port'ga aylantiring.
    function parseBridgeLinks(text: string): Port[] {
      // TODO: regex yoki split bilan: ifindex, nom@peer, mtu, master, state, cost.
      return [];
    }

    // holati "blocking" bo'lgan port nomlari
    function blocked(ports: Port[]): string[] {
      // TODO
      return [];
    }

    const sample = `191: l15va@if190: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 master l15br0 state forwarding priority 32 cost 2
    193: l15vb@if192: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 master l15br0 state forwarding priority 32 cost 2
    `;
    console.log(parseBridgeLinks(sample));
    console.log(blocked(parseBridgeLinks(sample)));
  solution: |
    type Port = { ifindex: number; port: string; peer: string; mtu: number; master: string; state: string; cost: number };

    // `bridge link` chiqishidagi har qatorni Port'ga aylantiring.
    function parseBridgeLinks(text: string): Port[] {
      const out: Port[] = [];
      for (const line of text.split("\n")) {
        const m = line.match(/^\s*(\d+):\s+([^:@\s]+)(?:@(\S+?))?:\s.*?\bmtu (\d+)\b.*?\bmaster (\S+) state (\S+)(?:.*?\bcost (\d+))?/);
        if (!m) continue;
        out.push({ ifindex: +m[1], port: m[2], peer: m[3] ?? "", mtu: +m[4], master: m[5], state: m[6], cost: m[7] ? +m[7] : 0 });
      }
      return out;
    }

    // holati "blocking" bo'lgan port nomlari
    function blocked(ports: Port[]): string[] {
      return ports.filter((p) => p.state === "blocking").map((p) => p.port);
    }

    const sample = `191: l15va@if190: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 master l15br0 state forwarding priority 32 cost 2
    193: l15vb@if192: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 master l15br0 state forwarding priority 32 cost 2
    `;
    console.log(parseBridgeLinks(sample));
    console.log(blocked(parseBridgeLinks(sample)));
  solutionNotes: |
    - Har qator `ifindex: nom[@peer]: <bayroqlar> mtu N ... master BR state S ... cost C` tuzilishiga ega. Regex shu qismlarni ajratadi: `[^:@\s]+` nom, ixtiyoriy `(?:@(\S+?))?` peer, `\bmtu (\d+)`, `\bmaster (\S+) state (\S+)` va ixtiyoriy `cost`.
    - Peer nomi ikki xil bo'lishi mumkin: bir namespace'da `l12ab` (nom), boshqa namespace'da `if190` (ifindex). Ikkala holatda ham `@` dan `:` gacha bo'lgan qism olinadi.
    - Peer'siz port (masalan fizik `eth1`) uchun `@` bo'lmaydi: ixtiyoriy guruh `undefined` qaytaradi va `?? ""` bilan bo'sh satr beriladi.
    - Mos kelmagan qatorlar (bo'sh yoki boshqa format) `continue` bilan o'tkazib yuboriladi.
    - Bu parser `bridge link` matniga bog'liq: dasturiy ravishda iproute2'ning `-j` (JSON) chiqishi barqarorroq, lekin matn parse qilish tarmoq muhandisligida keng tarqalgan ko'nikma.
  checklist:
    - "ifindex, nom, peer, mtu, master, state va cost to'g'ri ajratilgan"
    - "Peer ifindex ko'rinishida (`if190`) ham, nom ko'rinishida (`l12ab`) ham to'g'ri olinadi"
    - "Peer'siz port uchun peer bo'sh satr"
    - "Bo'sh va mos kelmaydigan qatorlar o'tkazib yuboriladi"
    - "blocked faqat `blocking` holatidagi port nomlarini qaytaradi"
---

## Muammo

Kubernetes pod'ida `curl` ishlayapti, lekin node'dan shu pod'ga ping o'tmayapti. Docker container ichida `ip a` da `eth0@if191` ko'rinadi, node'da esa o'nlab `veth...` interfeyslari bor: qaysi biri sizning container'ingizniki? `tcpdump` ni qaysi interfeysga qo'yish kerak? Yangi container ishga tushganda trafik qayerdan o'tadi va nega ba'zan "Cannot find device" yoki "Network is unreachable" chiqadi?

Container va pod tarmog'i sehr emas: u Linux'ning bir necha oddiy ko'rinishidan yig'iladi: network namespace (izolyatsiya), veth (kabelning virtual ikki uchi) va bridge (virtual switch). Bu dars ularni qo'lda yig'ib, har bir qismni real asbob chiqishida ko'rsatadi. Keyingi darslardagi hamma laboratoriya shu asosga tayanadi.

## Asosiy g'oya

### Interfeys nima

Linux'da tarmoq interfeysi (network device) kernel obyekti. Uning asosiy xususiyatlari: **ifindex** (namespace ichidagi raqam), nom (`eth0`, `lo`), MAC manzil, MTU (14-dars), administrativ holat (`UP` yoki `DOWN`) va carrier holati (kabel yoki peer bor-yo'qligi). Interfeys fizik (tarmoq kartasi), maxsus (`lo`) yoki virtual bo'lishi mumkin: veth, bridge, vlan, vxlan, macvlan va boshqalar `ip link add ... type <tur>` bilan yaratiladi (ip-link(8)).

Asosiy buyruq `ip link` (iproute2). `ip -br link` qisqa jadval beradi: nom, holat, MAC va bayroqlar. Bayroqlarning ma'nosi:

| Bayroq | Ma'no |
|--------|-------|
| `UP` | administrator interfeysni yoqqan (`ip link set X up`) |
| `LOWER_UP` | carrier bor: kabel yoki virtual peer ulangan va yoqilgan |
| `NO-CARRIER` | interfeys yoqilgan, lekin carrier yo'q (kabel uzilgan, peer down) |
| `BROADCAST`, `MULTICAST` | interfeys broadcast va multicast frame'larni qo'llaydi |
| `LOOPBACK` | `lo` interfeysi |

### Network namespace

Namespace tarmoq resurslarini izolyatsiya qiladi: interfeyslar, IPv4 va IPv6 stack, routing jadvali, firewall qoidalari, port raqamlari (socket'lar) va `/proc/net` (network_namespaces(7)). Yangi namespace'da faqat `lo` (va u ham DOWN) bo'ladi. Bir interfeys bir vaqtda faqat bitta namespace'da yashaydi. Container'lar aynan shu mexanizm bilan o'z tarmog'iga ega bo'ladi: ichida `eth0`, o'z routing jadvali va o'z port'lari.

### veth: virtual kabel

veth (virtual Ethernet) doim juft bo'lib yaratiladi (veth(4)): bir uchiga yuborilgan frame zudlik bilan ikkinchi uchida qabul qilinadi. Uchlardan biri down bo'lsa, juftning link holati ham down bo'ladi. Odatda bitta uch namespace'ga ko'chiriladi, ikkinchisi host'da qoladi va namespace'ni tashqi dunyo bilan bog'laydi. Ya'ni veth - ikki namespace orasidagi quvur.

### bridge: virtual switch

Linux bridge - kernel ichidagi L2 switch: unga bir nechta interfeys (port) ulanadi, u frame'larni destination MAC bo'yicha uzatadi (linux-bridge hujjati). U 9-darsdagi switch bilan bir xil ishlaydi: MAC'ni o'rganadi (**fdb** - forwarding database), noma'lum yoki broadcast frame'ni flood qiladi, yozuvlarni eskirtiradi (hujjatda FDB aging default 300 s). Port'lari STP holatlariga ega (12-dars), STP default'da o'chiq. Bridge'ning o'zi ham interfeys: unga IP berilsa, host shu L2 segmentning a'zosi bo'ladi.

```mermaid
flowchart LR
  subgraph NSA["namespace l15a"]
    A["eth0 10.15.0.11"]
  end
  subgraph NSB["namespace l15b"]
    B["eth0 10.15.0.12"]
  end
  subgraph HOST["host"]
    VA["l15va"]
    VB["l15vb"]
    BR["l15br0 (bridge) 10.15.0.1"]
  end
  A --- VA
  B --- VB
  VA --- BR
  VB --- BR
```

Docker'ning `docker0` va ko'p Kubernetes CNI'larining `cni0` interfeysi aynan shu sxema: har container uchun veth juftligi va hammasini birlashtiruvchi bridge.

## Chuqurroq: o'qish va holatlar

### `@ifN` va ifindex

`ip -br link` da `l15va@if190` ko'rinishi veth juftligini bildiradi. Peer boshqa namespace'da bo'lsa, `ip` uning nomini ko'rsata olmaydi va `@if<ifindex>` yozadi. Ikki tomondagi raqamlar bir-birini ko'rsatadi: host'da `191: l15va@if190`, namespace'da `eth0@if191`. Shu orqali container'ning `eth0`'iga mos host tomondagi veth'ni topasiz. Yana bir yo'l: `ethtool -S <veth>` chiqishidagi `peer_ifindex`.

### Port holatlari va fdb

`bridge link` har port uchun `master` (qaysi bridge), `state` (disabled, blocking, listening, learning, forwarding), `priority` va `cost` ni ko'rsatadi. STP o'chiq bridge'da port'lar to'g'ridan-to'g'ri forwarding'da. `bridge fdb show` MAC jadvalini beradi: `permanent` yozuvlar bridge o'zi qo'ygan (port'ning o'z MAC'i), qolganlari o'rganilgan MAC'lar.

### Bridge MAC va MTU

Bridge o'z MAC'ini qo'lda belgilanmasa port'lardan eng kichigidan oladi (12-darsdagi laboratoriyada port qo'shilganda MAC o'zgargan; bu darsda ham bridge MAC'i `l15vb` port'ining MAC'iga teng). Bridge MTU'si ham qo'lda belgilanmasa eng kichik port MTU'siga teng bo'ladi (14-dars): 1400 portli bridge'da MTU 1400 ga tushdi, port 1500 ga qaytarilgach bridge ham 1500 ga qaytdi.

### Holat o'zgarishlari

`ip link set <if> up|down` administrativ holatni o'zgartiradi. veth peer'i bir uchi down bo'lganda `NO-CARRIER` oladi. Bu o'zgarish `ip monitor link` bilan oqim sifatida kuzatiladi.

## Misol: bridge, namespace va veth

### Qurish

Ikkita namespace, bitta bridge, ikkita veth juftligi. Hamma nom `l15` bilan boshlanadi (boshqa laboratoriyalar bilan to'qnashmasligi uchun):

```bash
ip netns add l15a; ip netns add l15b
ip link add l15br0 type bridge
ip link add l15va type veth peer name l15va-p
ip link add l15vb type veth peer name l15vb-p
ip link set l15va-p netns l15a name eth0     # peer'ni namespace'ga ko'chirish va nomini o'zgartirish
ip link set l15vb-p netns l15b name eth0
ip link set l15va master l15br0              # host tomondagi uchni bridge'ga ulash
ip link set l15vb master l15br0
ip -n l15a addr add 10.15.0.11/24 dev eth0
ip -n l15b addr add 10.15.0.12/24 dev eth0
ip addr add 10.15.0.1/24 dev l15br0          # host ham shu segmentda
ip link set l15br0 up; ip link set l15va up; ip link set l15vb up
ip -n l15a link set eth0 up; ip -n l15b link set eth0 up
ip netns exec l15a ping -c2 10.15.0.12
```

Ping javob oldi (ikkala paket qaytdi). Interfeyslar holati:

```text
$ ip -br link show master l15br0
l15va@if190      UP             2a:d9:89:90:35:72 <BROADCAST,MULTICAST,UP,LOWER_UP> 
l15vb@if192      UP             0a:3d:4f:ac:b9:2f <BROADCAST,MULTICAST,UP,LOWER_UP> 
$ ip -br addr show dev l15br0; ip -n l15a -br addr show dev eth0
l15br0           UP             10.15.0.1/24 
eth0@if191       UP             10.15.0.11/24 
$ ip -n l15a -br link show eth0
eth0@if191       UP             ba:dd:da:84:e7:e9 <BROADCAST,MULTICAST,UP,LOWER_UP> 
$ ip -n l15b -br link show eth0
eth0@if193       UP             42:5e:21:78:eb:e1 <BROADCAST,MULTICAST,UP,LOWER_UP> 
```

Bog'lanish ko'rinib turibdi: host'da `l15va@if190`, namespace'dagi `eth0@if191`: raqamlar bir-birini ko'rsatadi (190 va 191). `l15va` ning ifindex'i 191, `l15a` dagi `eth0` esa 190. Bridge'da IP bor, port'larda yo'q: port'lar bridge'ning ichki qismi.

### Bridge nimani o'rgandi

```text
$ bridge link show | grep l15
191: l15va@if190: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 master l15br0 state forwarding priority 32 cost 2 
193: l15vb@if192: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 master l15br0 state forwarding priority 32 cost 2 
$ bridge fdb show br l15br0 | grep -v permanent
ba:dd:da:84:e7:e9 dev l15va master l15br0 
42:5e:21:78:eb:e1 dev l15vb master l15br0 
```

Ikki port ham `forwarding` (STP o'chiq). fdb'da ikki o'rganilgan yozuv: `ba:dd:...` (l15a'dagi `eth0`) `l15va` port'ida, `42:5e:...` (l15b'dagi `eth0`) `l15vb` port'ida. Bridge ularni ping paytidagi ARP va javoblardan o'rgandi. Aynan shu 9-darsdagi MAC learning, faqat kernel ichida.

### Carrier va izolyatsiya

```text
$ ip netns exec l15a ip -br link
lo               DOWN           00:00:00:00:00:00 <LOOPBACK> 
eth0@if191       UP             ba:dd:da:84:e7:e9 <BROADCAST,MULTICAST,UP,LOWER_UP> 
$ ip link set l15va down; ip -n l15a -br link show eth0
eth0@if191       DOWN           ba:dd:da:84:e7:e9 <NO-CARRIER,BROADCAST,MULTICAST,UP> 
$ ip link set l15va up; ip -n l15a -br link show eth0
eth0@if191       UP             ba:dd:da:84:e7:e9 <BROADCAST,MULTICAST,UP,LOWER_UP> 
$ ip -n l15a route
10.15.0.0/24 dev eth0 proto kernel scope link src 10.15.0.11
```

Namespace ichida faqat `lo` (DOWN) va `eth0` bor: host'ning boshqa interfeyslari ko'rinmaydi. `l15va` down qilinganda `l15a` dagi `eth0` o'zi `UP` bayrog'ini saqlaydi, lekin `NO-CARRIER` oladi va holati DOWN bo'ladi: bu veth'ning carrier'ni peer'ga uzatishi. Route faqat connected subnet uchun: default route yo'q.

### Model: bridge sim.switch bilan

Xuddi shu sxema simulyatorda: bridge - `sim.switch`, veth - `sim.connect` bilan hosil bo'lgan link, namespace - host.

```net run
const sim = new net.Sim({ seed: 1 });
const br = sim.switch("l15br0");
const a = sim.host("l15a", { ip: "10.15.0.11/24" });
const b = sim.host("l15b", { ip: "10.15.0.12/24" });
sim.connect(a, br, { delay: 0.05 });
sim.connect(b, br, { delay: 0.05 });
console.log("fdb ping'dan oldin:", br.macTable());
a.ping("10.15.0.12", {}, (r) => console.log("rtt:", +r.rtt.toFixed(2), "ms"));
sim.run({ until: 100 });
net.table(br.macTable().map((e) => ({ ...e, host: [a, b].find((h) => h.iface.mac === e.mac)?.name })));
console.log("flood qilingan frame'lar:", br.floods);
```

```text
fdb ping'dan oldin: []
rtt: 0.4 ms
 mac               | port | host
-------------------+------+------
 02:00:00:00:00:01 | eth0 | l15a
 02:00:00:00:00:03 | eth1 | l15b
flood qilingan frame'lar: 1
```

Ping'dan oldin jadval bo'sh. Birinchi frame (ARP so'rovi, broadcast) flood qilinadi (`flood` 1), shu paytda bridge `l15a` MAC'ini o'rganadi. Javob unicast yo'naladi va `l15b` MAC'i ham yoziladi. Natija real `bridge fdb` bilan bir xil: ikki MAC, har biri o'z port'ida. Modelda port nomlari `eth0`, `eth1` (qurilma nomlari emas).

Endi veth'ning uzilishi. Simulyatorda link `up` bayrog'i buni modellaydi:

```net run
const sim = new net.Sim({ seed: 1 });
const br = sim.switch("l15br0");
const a = sim.host("l15a", { ip: "10.15.0.11/24" });
const b = sim.host("l15b", { ip: "10.15.0.12/24" });
const va = sim.connect(a, br, { delay: 0.05 });
sim.connect(b, br, { delay: 0.05 });
const results: string[] = [];
const probe = (label: string) => {
  let ok = false;
  a.ping("10.15.0.12", {}, () => (ok = true));
  sim.run({ until: sim.now + 50 });
  results.push(`${label}: ${ok ? "javob keldi" : "javob yo'q"}`);
};
probe("link ishlayapti");
va.link.up = false;
probe("l15va down");
va.link.up = true;
probe("l15va up");
console.log(results.join("\n"));
```

```text
link ishlayapti: javob keldi
l15va down: javob yo'q
l15va up: javob keldi
```

Link uzilganda paketlar o'tmaydi, qayta ulanganda aloqa tiklanadi. Model veth'ning carrier'ni ikkala uchga uzatishini ko'rsatmaydi (`NO-CARRIER` bayrog'i yo'q), faqat aloqaning uzilishini.

### Mashq: bridge link'ni parse qilish

Tarmoq muhandisligida jonli chiqishni (`bridge link`, `ip -br link`) skript bilan qayta ishlash kerak bo'ladi. Funksiyani yozing: u ifindex, port nomi, peer, mtu, master, state va cost'ni ajratadi. 12-darsdagi uchburchak chiqishida `blocking` port topiladi.

```net run
type Port = { ifindex: number; port: string; peer: string; mtu: number; master: string; state: string; cost: number };

// `bridge link` chiqishidagi har qatorni Port'ga aylantiring.
function parseBridgeLinks(text: string): Port[] {
  // TODO: regex yoki split bilan: ifindex, nom@peer, mtu, master, state, cost.
  return [];
}

// holati "blocking" bo'lgan port nomlari
function blocked(ports: Port[]): string[] {
  // TODO
  return [];
}

const sample = `191: l15va@if190: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 master l15br0 state forwarding priority 32 cost 2
193: l15vb@if192: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 master l15br0 state forwarding priority 32 cost 2
`;
console.log(parseBridgeLinks(sample));
console.log(blocked(parseBridgeLinks(sample)));
```

```net test
const tri = `5: l12ba@l12ab: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 master l12brb state forwarding priority 32 cost 2 
7: l12cb@l12bc: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 master l12brc state blocking priority 32 cost 2 
9: l12ca@l12ac: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 master l12brc state forwarding priority 32 cost 2 
`;
const odd = `11: eth1: <BROADCAST,MULTICAST> mtu 9000 master br0 state disabled priority 32 cost 100 `;
check("peer ifindex ko'rinishida: l15va@if190", () => { const p = parseBridgeLinks(sample)[0]; return p.ifindex === 191 && p.port === "l15va" && p.peer === "if190"; });
check("master, state, mtu va cost to'g'ri", () => { const p = parseBridgeLinks(sample)[1]; return p.master === "l15br0" && p.state === "forwarding" && p.mtu === 1500 && p.cost === 2; });
check("peer nom ko'rinishida va uchta port ajratiladi", () => { const r = parseBridgeLinks(tri); return r.length === 3 && r[1].peer === "l12bc" && r[1].port === "l12cb"; });
check("blocked faqat blocking portni qaytaradi", () => blocked(parseBridgeLinks(tri)).join() === "l12cb" && blocked(parseBridgeLinks(sample)).length === 0);
check("peer'siz port: peer bo'sh, cost 100, mtu 9000, state disabled", () => { const p = parseBridgeLinks(odd)[0]; return p.port === "eth1" && p.peer === "" && p.cost === 100 && p.mtu === 9000 && p.state === "disabled" && p.master === "br0"; });
check("bo'sh va keraksiz qatorlar o'tkazib yuboriladi", () => parseBridgeLinks("\n\nhech narsa\n" + odd + "\n").length === 1);
```

## Qachon qo'llamaslik kerak

- **Bridge har holatda to'g'ri yechim emas.** Bridge hamma port'ni bitta L2 broadcast domain qiladi: ARP va broadcast hammaga boradi, port ko'paygani sari shovqin ham ko'payadi (9-dars). Har pod uchun alohida routing (L3) ham mumkin (28-darsda batafsil).
- **Bridge'ga STP'siz halqa ulamang.** Ikki bridge orasida ikki veth qo'ysangiz, 12-darsdagi broadcast storm Linux'da ham bo'ladi. STP default'da o'chiq.
- **`ip` o'zgarishlari doimiy emas.** `ip link add` va `ip addr add` faqat ishlayotgan kernel holatiga ta'sir qiladi va qayta ishga tushirishda yo'qoladi. Doimiy sozlama tarqatma vositasi orqali (netplan, systemd-networkd, NetworkManager yoki container runtime) beriladi.
- **Noto'g'ri tasavvur: "veth - tez tarmoq kartasi".** veth fizik link emas, kernel ichidagi nusxa. Tezlik host protsessoriga bog'liq, bandwidth'ni link tezligi bilan o'lchab bo'lmaydi.
- **Noto'g'ri tasavvur: "interfeysning IP'si bor, demak u L3 interfeys".** Bridge port'iga (masalan `l15va`) IP bermaysiz: IP bridge'ga yoki namespace ichidagi uchga beriladi. Port'dagi IP bridge orqali o'tayotgan trafikda ishlatilmaydi.
- **Eski asboblar.** `ifconfig` va `brctl` o'rniga `ip` va `bridge` ishlating: ular yangi atributlarni (masalan `bridge_slave` ma'lumotlarini) ko'rsatadi. Linux hujjatiga ko'ra bridge sysfs interfeysi eskirgan, yangi imkoniyatlar netlink orqali (iproute2) qo'shiladi.

## Production'da

- **Container'ning veth'ini topish.** Container ichida `ip -br link` dagi `eth0@ifN` raqamini oling; host'da `ip -br link` da shu `N:` ifindex'li interfeys sizniki. Teskari: host'dagi veth uchun `ethtool -S <veth>` dagi `peer_ifindex`. Keyin `tcpdump -i <veth> -nn` bilan shu container trafigini host'dan ushlang.
- **Namespace'ga kirish.** `ip netns exec <ns> <buyruq>` nomli namespace uchun; container uchun `nsenter -t <PID> -n <buyruq>` (container PID'ini runtime'dan oling). Namespace ichidagi asboblar o'sha namespace'ning interfeys va route'larini ko'radi.
- **Hisoblagichlar.** `ip -s link show <if>` RX/TX baytlar, paketlar, xatolar va dropped'ni beradi; `ip -s -s` xato turlarini ham. Ko'payib borayotgan `dropped` yoki `errors` - muammo belgisi.
- **Holat.** `ip -br link` va `bridge link` tezkor tekshiruv; `NO-CARRIER` kabel yoki peer muammosini bildiradi. `bridge fdb show` host MAC'ning qaysi port'dan kelganini ko'rsatadi: bir MAC turli port'larda almashib tursa, loop yoki dublikat MAC gumon qilinadi.
- **Tozalash.** Test namespace va interfeyslarni o'zingiz yarating va o'chiring (`ip netns del`, `ip link del`); namespace o'chirilganda uning ichidagi veth uchi yo'qoladi va juft ham tushadi.

## Xulosa

- Linux interfeysi - ifindex, nom, MAC, MTU va holat bayroqlariga ega kernel obyekti; `ip -br link` va `ip -d link` uni o'qiydi. `UP` administrativ holat, `LOWER_UP` carrier bor, `NO-CARRIER` esa carrier yo'q.
- Network namespace interfeyslar, route'lar, firewall va port'larni izolyatsiya qiladi: yangi namespace'da faqat `lo`, bir interfeys bir namespace'da.
- veth - juft bo'lib yaratiladigan virtual kabel: bir uchi namespace'da, ikkinchisi host'da. Bir uchi down bo'lsa, ikkinchisi `NO-CARRIER` oladi; juftlik `@ifN` va `peer_ifindex` orqali topiladi.
- Linux bridge - virtual switch: MAC'larni o'rganadi (`bridge fdb`), flood qiladi, port holatlari va STP'ga ega; MAC va MTU port'lardan olinadi, IP berilsa host shu segmentga qo'shiladi.
- Container tarmog'i shu uch qismdan yig'iladi: har container uchun namespace va veth, hammasini bridge birlashtiradi; chiqish uchun route va NAT kerak (23-darsda batafsil).
- Muammoni topish ketma-ketligi: interfeys holati va carrier, bridge port holati va fdb, route, hisoblagichlar, keyin `tcpdump`.
