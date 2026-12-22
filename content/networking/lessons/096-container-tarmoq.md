---
n: 96
slug: container-tarmoq
title: "Container tarmog'i: network namespace, veth, bridge va Docker"
summary: "Container ichidagi tarmoq nima va uni Docker nimalardan yig'adi: network namespace (alohida interfeyslar, routing jadvali, firewall va portlar), veth juftligi, Linux bridge, default gateway, masquerade orqali tashqariga chiqish va DNAT orqali port publish. Hammasi Docker'siz, ip netns, bridge va nft bilan qo'lda quriladi: ikki container bridge orqali gaplashadi, tcpdump masquerade'siz va u bilan paket manbasini ko'rsatadi, bir xil 80 port ikki namespace'da bir vaqtda ochiladi, br_netfilter bridge trafigini firewall'ga qanday olib kirishi o'lchanadi."
duration: 50
sources:
  - id: man-netns7
    note: "network_namespaces(7): namespace izolyatsiya qiladigan resurslar (interfeys, IP stack, routing, firewall qoidalari, /proc/net, port raqamlari), namespace o'chganda veth'lar yo'q bo'lishi"
  - id: man-veth
    note: "veth(4): juft virtual Ethernet qurilmasi, bir uchi boshqa namespace'ga o'tkaziladi, ip link add type veth peer name"
  - id: docker-net
    note: "Docker tarmoq drayverlari (default bridge), -p bilan port publish va --internal; bu darsda Docker'ning o'zi ishga tushirilmaydi, uning ishini qo'lda takrorlaymiz"
  - id: linux-bridge
    note: "Linux bridge: port'lar, MAC learning va forwarding, bridge qurilmasi sifatida IP olishi"
quiz:
  - q: "Container ichidagi Node.js `fetch('http://localhost:5432')` ECONNREFUSED qaytaradi, Postgres esa host'da ishlayapti va host'dan `psql -h localhost` ulanadi. Sabab nima?"
    options:
      - "Postgres standart holatda container'lardan kelgan ulanishlarni port darajasida rad etadi"
      - "Container ichida 'localhost' nomini DNS hal qila olmaydi, shuning uchun so'rov ketmaydi"
      - "Container'ning `localhost` i o'z network namespace'idagi loopback'ni bildiradi, host'nikini emas"
      - "Docker xavfsizlik uchun container'dan 5432 portiga chiqishni standart holda bloklaydi"
    answer: 2
    explain: "Network namespace interfeyslar, routing jadvali, firewall qoidalari va port raqamlarini alohida qiladi (man network_namespaces(7)). Shuning uchun container ichidagi 127.0.0.1 host'dagi jarayonlarga yetmaydi, u yerda hech kim 5432 ni tinglamayapti va kernel RST qaytaradi (ECONNREFUSED). DNS 'localhost' ni oddiy hosts yozuvidan oladi, muammo nomda emas, manzilning qaysi namespace'ga tegishliligida."
  - q: "Ikkita container ikkalasi ham 80 portda tinglaydi va xatosiz ishlayapti. `EADDRINUSE` nega chiqmadi?"
    options:
      - "Port raqamlari har network namespace'da alohida, socket jadvallari ham ajratilgan"
      - "Docker ikkinchi container'ning 80 portini yashirincha boshqa raqamga o'zgartiradi"
      - "Ikkinchi container aslida tinglamaydi: uning ulanishlarini birinchisi proksi qiladi"
      - "TCP'da SO_REUSEPORT har doim yoqilgani uchun ikki jarayon bitta portni bo'lishadi"
    answer: 0
    explain: "Port socket jadvalining bir qismi va jadval namespace'ga tegishli. Laboratoriyada host namespace'i va container namespace'i bir vaqtda 80 portni ochdi. Port to'qnashuvi faqat host'dan tashqariga publish qilganda paydo bo'ladi: tashqi 8080 portni faqat bitta container'ga DNAT qilish mumkin. SO_REUSEPORT bu yerda hech narsa qilmaydi (61-dars)."
  - q: "Container'dan tashqi serverga ping ketyapti, lekin javob kelmayapti. Tashqi server tomonida tcpdump so'rovlarni `10.96.0.2 > 192.0.2.80` ko'rsatadi, javob yuborilmaydi. Nima yetishmayapti?"
    options:
      - "Container'da default gateway yo'q, shuning uchun so'rov host'dan nariga o'tmayapti"
      - "Host'da `ip_forward` o'chiq, shuning uchun javob paketi tashqariga chiqa olmayapti"
      - "Tashqi server ICMP echo'ni bloklagan, shuning uchun tcpdump'da javob ko'rinmaydi"
      - "Masquerade (SNAT) yo'q: server private manzilga javob qaytarolmaydi"
    answer: 3
    explain: "So'rov tashqi serverga yetib kelgan, demak gateway va forwarding ishlayapti. Server esa javobni 10.96.0.2 ga yuborishi kerak, lekin bu private manzil unga ko'rinmaydi (yo'l yo'q, yoki yo'l bor bo'lsa ham qo'shni tarmoq uni qabul qilmaydi). Masquerade manbani host'ning tashqi manziliga almashtiradi, javob host'ga qaytadi va conntrack uni container'ga o'giradi (95-dars)."
  - q: "`-p 8080:80` kabi publish qilingan portga tashqaridan so'rov keldi. Bizning qo'lda qurilgan laboratoriyada container'dagi server logida klient manzili qanday ko'rindi va nega?"
    options:
      - "Host'ning bridge manzili: publish qilingan trafik doim masquerade qilinadi"
      - "Asl klient manzili: DNAT manbaga tegmaydi, javob esa conntrack orqali qaytadi"
      - "127.0.0.1: publish qilingan portga kelgan so'rovni host'dagi loopback uzatadi"
      - "Container'ning o'z manzili: namespace chegarasida manba qabul qiluvchiga almashadi"
    answer: 1
    explain: "DNAT manzil va portni o'zgartiradi (10.96.0.1 emas, tashqi interfeysning 8080 porti -> 10.96.0.2:80), manba manzil esa o'zgarmaydi. Shuning uchun server haqiqiy klientni ko'radi. Ba'zi sozlamalarda (hairpin yoki host'ning o'zidan kirish) qo'shimcha masquerade yoki proksi jarayon qo'shiladi va klient IP'si yo'qoladi: shunday paytda ilovada `X-Forwarded-For` kerak bo'ladi (93-dars)."
  - q: "Bir bridge'ga ulangan ikki container orasidagi trafik host'dagi `forward` hook'iga firewall qoidalari uchun tushadimi?"
    options:
      - "Doim tushadi: bridge router kabi ishlab, har paketni IP stack'dan o'tkazadi"
      - "Hech qachon tushmaydi: bridge L2 qurilma, IP qoidalari unga yeta olmaydi"
      - "Faqat `bridge-nf-call-iptables=1` (br_netfilter) bo'lsa tushadi, 0 bo'lsa tushmaydi"
      - "Bridge'ga IP manzil berilsa tushadi, manzilsiz bridge'da esa qoidalar chetlanadi"
    answer: 2
    explain: "Bridge Ethernet frame'ni L2'da uzatadi, IP stack'ni chaqirmaydi. br_netfilter modullari IP paketlarni netfilter'ga ham ko'rsatadi. Laboratoriyada sysctl 1 bo'lganda bitta curl'dan 12 paket sanaldi, 0 qilingach hisoblagich o'smadi. Kubernetes va Docker qoidalari shu sozlamaga tayanadi (97-dars), shuning uchun u o'chirilsa Service va NetworkPolicy ba'zan jim ishlamay qoladi."
  - q: "`ip netns del c1` bajarilganda c1 ichidagi veth uchi bilan birga bridge'dagi narigi uchi ham nega yo'qoladi?"
    options:
      - "Namespace bilan veth uchi o'chadi va juftlikning narigi uchi ham yo'q bo'ladi"
      - "Bridge javob bermayotgan port'larni davriy tekshirib, o'zi o'chirib tashlaydi"
      - "`ip netns del` avval barcha interfeyslarni host'ga qaytaradi, keyin o'chiradi"
      - "Narigi uch aslida o'chmaydi: u DOWN holatida yashirinib, ro'yxatda qolmaydi"
    answer: 0
    explain: "veth(4) va network_namespaces(7) bo'yicha namespace bo'shatilganda unda turgan veth qurilmalari yo'q qilinadi; juftlikning bir uchi yo'qolsa ikkinchisi ham qoladigan ma'noga ega emas. Fizik interfeyslar esa boshlang'ich namespace'ga qaytadi. Bu container to'xtaganda host'da chiqindi interfeys qolmasligining sababi."
task:
  title: "Container yo'lini rejalash"
  prompt: |
    `plan(networks, src, dst)` funksiyasini yozing. U container (`src`) dan IP manzilga (`dst`) paket qaysi yo'l bilan ketishini aytadi.

    - `networks` - bridge tarmoqlar ro'yxati: har birida `cidr` va `members` (container nomi -> IP).
    - `src` - container nomi, `dst` - manzil (satr).
    - Agar `dst` `src` joylashgan tarmoq `cidr` i ichida va shu tarmoqda shu IP'li container bor bo'lsa: `"bridge"`.
    - Agar `dst` shu tarmoq `cidr` i ichida, lekin bu IP'li container yo'q bo'lsa, yoki `dst` boshqa bridge tarmog'ining `cidr` i ichida bo'lsa: `"unreachable"` (ARP javobsiz yoki tarmoqlar izolyatsiyalangan).
    - `dst` hech bir container tarmog'iga tegishli bo'lmasa: `"nat"` (gateway orqali tashqariga, masquerade bilan).
    - `src` hech bir tarmoqda yo'q bo'lsa: `"unreachable"`.

    Tarmoqqa tegishlilikni `net.cidr(cidr).contains(ip)` bilan tekshiring.
  lang: ts
  starter: |
    type Network = { name: string; cidr: string; members: Record<string, string> }; // container -> IP

    const networks: Network[] = [
      { name: "front", cidr: "10.96.0.0/24", members: { web: "10.96.0.2", api: "10.96.0.3" } },
      { name: "back", cidr: "10.96.1.0/24", members: { api2: "10.96.1.2", db: "10.96.1.3" } },
    ];

    // src container'dan dst IP ga paket qanday yo'l bosadi: "bridge" | "nat" | "unreachable"
    function plan(networks: Network[], src: string, dst: string): string {
      // TODO
      return "nat";
    }

    console.log(plan(networks, "web", "10.96.0.3"));
    console.log(plan(networks, "web", "10.96.1.3"));
    console.log(plan(networks, "web", "192.0.2.80"));
  solution: |
    type Network = { name: string; cidr: string; members: Record<string, string> }; // container -> IP

    const networks: Network[] = [
      { name: "front", cidr: "10.96.0.0/24", members: { web: "10.96.0.2", api: "10.96.0.3" } },
      { name: "back", cidr: "10.96.1.0/24", members: { api2: "10.96.1.2", db: "10.96.1.3" } },
    ];

    // src container'dan dst IP ga paket qanday yo'l bosadi: "bridge" | "nat" | "unreachable"
    function plan(networks: Network[], src: string, dst: string): string {
      const own = networks.find((n) => src in n.members);
      if (!own) return "unreachable";
      if (net.cidr(own.cidr).contains(dst)) {
        return Object.values(own.members).includes(dst) ? "bridge" : "unreachable";
      }
      if (networks.some((n) => net.cidr(n.cidr).contains(dst))) return "unreachable";
      return "nat";
    }

    console.log(plan(networks, "web", "10.96.0.3"));
    console.log(plan(networks, "web", "10.96.1.3"));
    console.log(plan(networks, "web", "192.0.2.80"));
  solutionNotes: |
    - Avval `src` ning o'z tarmog'i topiladi: bridge tarmog'ida paket shu tarmoqning L2 doirasidan (broadcast domain) chiqmaydi, shuning uchun manzil shu `cidr` ichida bo'lsa qaror L2'da, ARP orqali qabul qilinadi.
    - Shu `cidr` ichidagi manzilda container bo'lmasa ARP javob kelmaydi, paket yo'qoladi: `unreachable`. Boshqa bridge'ning `cidr` i ham `unreachable`, chunki ikki bridge orasida router yo'q (izolyatsiya).
    - Faqat hech bir container tarmog'iga tegishli bo'lmagan manzil gateway'ga yuboriladi va host'da masquerade qilinadi: `nat`.
    - Tartib muhim: avval o'z tarmog'ini, keyin boshqa tarmoqlarni tekshirish kerak, aks holda boshqa tarmoq manzili `nat` bo'lib qoladi.
  checklist:
    - "src noma'lum bo'lsa unreachable"
    - "Shu bridge'dagi mavjud container: bridge"
    - "Shu bridge'ning bo'sh IP'si va boshqa bridge manzili: unreachable"
    - "Hech bir tarmoqqa tegishli bo'lmagan manzil: nat"
---

## Muammo

Servisni container'ga o'rab deploy qildingiz. Uch xil shikoyat keladi. Birinchisi: ilova host'da `localhost:5432` orqali bazaga ulanardi, container ichida esa `ECONNREFUSED`. Ikkinchisi: ikkita container bir xil `80` portda ishlayapti va nega to'qnashmayotgani tushunarsiz, lekin tashqaridan ikkalasiga bir xil `8080` portni berib bo'lmaydi. Uchinchisi: ilova logida barcha klientlar bir xil private IP'dan kelgandek ko'rinadi.

Bularning hammasi container "kichik virtual mashina" degan tasavvurdan kelib chiqadi. Aslida container oddiy Linux jarayoni, uning tarmog'i esa kernel'ning bir nechta alohida mexanizmidan yig'iladi. Docker bu mexanizmlarni qulay buyruq ostiga yashiradi, lekin ularning hammasi `ip` va `nft` bilan qo'lda ham quriladi. Bu dars aynan shuni qiladi: Docker ishga tushirilmaydi, uning ostidagi to'rtta qismni (namespace, veth, bridge, NAT) o'zimiz yig'amiz va har birining chiqishini ko'ramiz. Kubernetes tarmog'i (97-dars) shu poydevorning ustiga quriladi, paket filtri va conntrack haqida 95-darsda aytilgan.

## Asosiy g'oya

### Network namespace

**Network namespace** - kernel'ning tarmoq resurslarini jarayonlar guruhi uchun alohida qiladigan mexanizmi. man sahifasiga ko'ra namespace ichida alohida bo'ladi: tarmoq interfeyslari, IPv4 va IPv6 stack, routing jadvallari, firewall qoidalari, `/proc/net`, `/sys/class/net` va port raqamlari (socket'lar). Ya'ni namespace'da ishlayotgan jarayon o'zining `lo` interfeysi, o'zining default route'i va o'zining 80 portini ko'radi.

Container runtime har container uchun yangi network namespace yaratadi (host'ning namespace'i esa initial namespace). Shuning uchun container ichidagi `localhost` container'ning o'z loopback'i va host'dagi jarayonlarga yetmaydi: birinchi shikoyatning sababi shu.

### veth: ikki namespace orasidagi quvur

Yangi namespace'da interfeys yo'q: u butunlay izolyatsiya qilingan. Uni tashqi dunyoga **veth** (virtual Ethernet) juftligi ulaydi. veth(4) man sahifasi uni quvur kabi tasvirlaydi: bir uchiga yozilgan frame ikkinchi uchidan chiqadi. Juftlik bitta namespace'da yaratilib, bir uchi boshqa namespace'ga ko'chiriladi. Natijada container'ning `eth0` si va host'dagi uning "juft" interfeysi ikki uchi bo'ladi.

### Bridge: container'larni L2'da ulash

Agar har container faqat host bilan alohida veth orqali ulangan bo'lsa, container'lar bir-biri bilan gaplashishi uchun host har juftlik orasida router bo'lishi kerak edi. Uning o'rniga hamma host-tomon uchlar bitta **bridge**ga (virtual switch, 9 va 15-darslar) ulanadi. Bridge MAC jadvalini o'rganadi va frame'larni L2'da yuboradi, container'lar esa bir IP subnet'da (bu darsda `10.96.0.0/24`) bo'ladi. Bridge'ning o'ziga ham IP berilishi mumkin (`10.96.0.1`): u container'lar uchun default gateway bo'ladi.

```mermaid
flowchart LR
  subgraph NSA["namespace container A"]
    A["eth0 10.96.0.2"]
  end
  subgraph NSB["namespace container B"]
    B["eth0 10.96.0.3"]
  end
  subgraph H["host namespace"]
    PA["veth uchi A"]
    PB["veth uchi B"]
    BR["bridge 10.96.0.1"]
    EX["tashqi interfeys 192.0.2.10"]
  end
  A --- PA
  B --- PB
  PA --- BR
  PB --- BR
  BR --- EX
  EX --- NET["tashqi tarmoq"]
```

### Tashqariga chiqish va tashqaridan kirish

Container manzili `10.96.0.0/24` private, Internet bu manzilga yo'l bilmaydi. Shuning uchun:

- **Chiqish.** Container default gateway sifatida bridge IP'sini ishlatadi. Host `ip_forward=1` bilan paketni tashqi interfeysga uzatadi, postrouting'da esa `masquerade` manbani host'ning tashqi manzili bilan almashtiradi (95-dars). Javob host'ga keladi va conntrack yozuvi uni container'ga qaytaradi.
- **Kirish (port publish).** Tashqaridan faqat host manzili ko'rinadi. `-p 8080:80` degani prerouting'da `tcp dport 8080` ni container manzili va 80 portiga **DNAT** qilish (95-dars). Port to'qnashuvi aynan shu yerda: tashqi 8080 ni faqat bitta container'ga yo'naltirish mumkin, container'ning ichki 80 porti esa namespace tufayli ixtiyoriy sondagi container'da bir vaqtda ochiq bo'lishi mumkin.

Docker aynan shu qismlarni quradi: `docker network create` (default driver `bridge`) bridge yaratadi, har container uchun veth juftligi va IP ajratadi, `-p/--publish` DNAT qoidasini, chiqish uchun masquerade qoidasini qo'shadi. Qaysi bridge, qaysi nom va qaysi subnet ishlatilganini o'z mashinangizda `ip addr` va `docker network inspect` ko'rsatadi. `--internal` esa tashqi chiqishni o'chiradi. Bu mashinada Docker daemon yo'q, shuning uchun Docker'ning o'z qoidalarini ko'rsatmaymiz: o'zimizniki quramiz. Docker'ning aniq nomlari va qoidalari versiyaga qarab farq qiladi, ularni o'z host'ingizda `nft list ruleset` yoki `iptables-save` bilan o'qing.

## Chuqurroq: nimani izolyatsiya qiladi va nimani qilmaydi

Namespace izolyatsiyasi aniq: har namespace uchun **alohida** interfeyslar, routing jadvali, firewall (nft) qoidalari va port raqamlari. Shu sababli bridge'dagi host'ning `nft` qoidalari container'ning ichki qoidalaridan mustaqil, container ichida o'zining nft ruleset'i bo'lishi mumkin. Aksincha, namespace CPU, xotira yoki fayl tizimini izolyatsiya qilmaydi: ular boshqa kernel mexanizmlari (cgroup, mount namespace) bilan boshqariladi.

**Bridge va firewall.** Bridge L2 qurilma bo'lib, IP stack'ni chaqirmaydi. Bridge'dan o'tayotgan frame'ni IP netfilter hook'lariga ko'rsatish uchun `br_netfilter` bor: `net.bridge.bridge-nf-call-iptables=1` bo'lsa, bridge orqali o'tayotgan IP paketlar `forward` hook'idagi ip/inet qoidalariga ham tushadi. Shu sozlama yoqilmagan bo'lsa, bir bridge'dagi container'lar orasidagi trafik host firewall'iga umuman ko'rinmaydi (laboratoriyada o'lchaymiz). Bu NetworkPolicy va Service qoidalarining bridge ustida ishlashi uchun ham shart (97-dars).

**Hayot sikli.** Namespace bo'shatilganda (undagi oxirgi jarayon tugasa) uning ichidagi veth qurilmalari yo'q qilinadi, shuning uchun host'ning bridge'ida "osilib qolgan" port qolmaydi.

**MAC va ARP.** Container'lar bir L2 segmentda, ya'ni ular orasidagi ARP (10-dars) bridge orqali o'tadi. Bridge MAC manzili odatda uning port'laridan eng kichigidan olinadi; port'ni o'chirsangiz bridge MAC'i o'zgarishi mumkin va qo'shni'ning eski ARP yozuvi bir necha soniya noto'g'ri bo'lib turadi. Bu laboratoriyada kuzatilgan holat (quyida).

## Misol: container tarmog'ini qo'lda qurish

Topologiya: host namespace (`l96h`) ichida bridge `br96` (`10.96.0.1/24`), ikki container namespace'i (`l96a` - `10.96.0.2`, `l96b` - `10.96.0.3`) va "tashqi dunyo" namespace'i `l96o` (`192.0.2.80`, host bilan `192.0.2.10 - 192.0.2.80` link). Ishlash tartibi (bir container uchun, ikkinchisi bir xil):

```bash
ip netns add l96h; ip netns add l96a
ip netns exec l96h ip link add br96 type bridge
ip netns exec l96h ip addr add 10.96.0.1/24 dev br96; ip netns exec l96h ip link set br96 up
ip link add v96a type veth peer name p96a          # juftlik
ip link set v96a netns l96a; ip link set p96a netns l96h
ip netns exec l96h ip link set p96a master br96; ip netns exec l96h ip link set p96a up
ip netns exec l96a ip addr add 10.96.0.2/24 dev v96a; ip netns exec l96a ip link set v96a up
ip netns exec l96a ip route add default via 10.96.0.1
ip netns exec l96h sysctl -qw net.ipv4.ip_forward=1
```

Container ichidan va host tomondan ko'rinish:

```bash
ip netns exec l96a ip -br addr
ip netns exec l96h ip -br link
ip netns exec l96h bridge link
```

```text
lo               UNKNOWN        127.0.0.1/8 
v96a@if136       UP             10.96.0.2/24 
lo               UNKNOWN        00:00:00:00:00:00 <LOOPBACK,UP,LOWER_UP> 
br96             UP             12:61:fe:39:18:2f <BROADCAST,MULTICAST,UP,LOWER_UP> 
p96a@if137       UP             12:61:fe:39:18:2f <BROADCAST,MULTICAST,UP,LOWER_UP> 
p96b@if139       UP             3e:02:7f:86:a4:2e <BROADCAST,MULTICAST,UP,LOWER_UP> 
v96h@if140       UP             1e:e5:87:ea:a3:58 <BROADCAST,MULTICAST,UP,LOWER_UP> 
136: p96a@if137: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 master br96 state forwarding priority 32 cost 2 
138: p96b@if139: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 master br96 state forwarding priority 32 cost 2 
```

`@if136` nima? Interfeys nomidan keyin `@ifN` juftlikning ikkinchi uchi indeksi: container'dagi `v96a` ning peer'i host'dagi 136-raqamli interfeys (`p96a`), host'dagi `p96a` ning peer'i esa 137-raqamli (container'dagi `v96a`). Shu raqamlar bo'yicha `docker exec ... ip link` chiqishidan host'dagi juft `veth...` interfeysini topish mumkin (production'da "bu veth qaysi container'niki" savoli). `bridge link` ikkala host-tomon uch `master br96` va `state forwarding` ekanini ko'rsatadi: bridge ularni switch port'i sifatida ishlatyapti. Host'dagi `br96` va `p96a` MAC'lari bir xil: bridge o'z MAC'ini port'idan oldi.

### Namespace izolyatsiyasi: bir xil port ikki joyda

Host namespace'ida `10.96.0.1:80` va container B ichida `10.96.0.3:80` ni bir vaqtda tinglatamiz va namespace identifikatorlarini solishtiramiz:

```bash
for n in l96h l96a l96b; do echo "$n: $(ip netns exec $n readlink /proc/self/ns/net)"; done
ip netns exec l96h ss -ltn
ip netns exec l96b ss -ltn
```

```text
l96h: net:[4026532845]
l96a: net:[4026535408]
l96b: net:[4026535457]
State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
LISTEN 0      5          10.96.0.1:80        0.0.0.0:*          
State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
LISTEN 0      5          10.96.0.3:80        0.0.0.0:*          
```

Uch namespace uch xil inode (`net:[...]`), ikki namespace'da 80 port bir vaqtda band va xato yo'q. Bu Docker'dagi har container'ning o'z "80 porti" mexanizmi. Bu holatda ikkala jarayon bir xil kodni ishlatishi mumkin va to'qnashmaydi, to'qnashuv faqat tashqi publish portida.

### Container'dan container'ga

A dan B ga ping qilgach, host'ning bridge jadvalida ikkala container MAC'i o'rganilgan bo'ladi:

```bash
ip netns exec l96a ping -c1 -W1 10.96.0.3 | tail -2
ip netns exec l96h bridge fdb show br br96 | grep -v permanent
```

```text
1 packets transmitted, 1 received, 0% packet loss, time 0ms
rtt min/avg/max/mdev = 0.418/0.418/0.418/0.000 ms
ea:22:63:41:fe:4d dev p96a master br96 
b2:67:55:21:3e:c7 dev p96b master br96 
```

Paket host'ning IP stack'idan o'tmadi: A ARP orqali B'ning MAC'ini so'radi, bridge frame'ni `p96b` port'iga uzatdi. Container'lar bir subnet'da bo'lgani uchun routing ham, NAT ham ishtirok etmaydi. Bu qaror 15-darsdagi bridge bilan aynan bir xil.

### Tashqariga chiqish: masquerade bor va yo'q

Tashqi namespace'da (`l96o`) tcpdump ishga tushiramiz, container'dan `192.0.2.80` ga 2 ta ping yuboramiz. Avval host'da NAT qoidasi yo'q, keyin esa masquerade bor:

```bash
ip netns exec l96o tcpdump -nn -i v96o -w /tmp/l96c.pcap icmp &
ip netns exec l96a ping -c2 -W1 192.0.2.80
tcpdump -nn -r /tmp/l96c.pcap 2>/dev/null
# keyin host'da:
ip netns exec l96h nft -f - <<'EOF'
table ip nat {
    chain postrouting {
        type nat hook postrouting priority srcnat; policy accept;
        ip saddr 10.96.0.0/24 oifname != "br96" masquerade
    }
}
EOF
```

```text
15:58:05.604490 IP 10.96.0.2 > 192.0.2.80: ICMP echo request, id 11288, seq 1, length 64
15:58:06.628499 IP 10.96.0.2 > 192.0.2.80: ICMP echo request, id 11288, seq 2, length 64
15:58:10.978186 IP 192.0.2.10 > 192.0.2.80: ICMP echo request, id 11966, seq 1, length 64
15:58:10.978202 IP 192.0.2.80 > 192.0.2.10: ICMP echo reply, id 11966, seq 1, length 64
15:58:12.004590 IP 192.0.2.10 > 192.0.2.80: ICMP echo request, id 11966, seq 2, length 64
15:58:12.004603 IP 192.0.2.80 > 192.0.2.10: ICMP echo reply, id 11966, seq 2, length 64
```

Birinchi ikki qator: NAT yo'q. So'rovlar tashqi serverga manba `10.96.0.2` bilan yetib keldi, javob esa yo'q (container'da ping `100% packet loss` ko'rsatdi): server `10.96.0.0/24` ga yo'l bilmaydi. Keyingi to'rt qator: masquerade bilan manba `192.0.2.10` (host) bo'ldi va har so'rovga javob keldi. Conntrack yozuvi (host namespace'ida) ikki tuple'ni bog'laydi:

```text
ipv4     2 icmp     1 28 src=10.96.0.2 dst=192.0.2.80 type=8 code=0 id=10405 src=192.0.2.80 dst=192.0.2.10 type=0 code=0 id=10405 mark=0 zone=0 use=2
```

Original tuple - container manzilidan, reply tuple - host manziliga: javob kelganda kernel `192.0.2.10` ni `10.96.0.2` ga qaytaradi. ICMP uchun yozuv 30 soniya yashaydi (`28` shu timeout'ning qolgan qismi).

### Port publish: DNAT

Container A ichida 80 portda sahifa beruvchi server ishlayapti. Host'da tashqi interfeysdan kelgan 8080 portni unga yo'naltiramiz va tashqi namespace'dan so'rov yuboramiz:

```bash
ip netns exec l96h nft add chain ip nat prerouting '{ type nat hook prerouting priority dstnat; }'
ip netns exec l96h nft add rule ip nat prerouting iifname v96h tcp dport 8080 dnat to 10.96.0.2:80
ip netns exec l96o curl -s -m 3 http://192.0.2.10:8080/
# container'dagi server logining oxirgi qatori va conntrack
```

```text
salom from container a
192.0.2.80 - - [15/Dec/2026 15:58:31] "GET / HTTP/1.1" 200 -
ipv4     2 tcp      6 119 TIME_WAIT src=192.0.2.80 dst=192.0.2.10 sport=34392 dport=8080 src=10.96.0.2 dst=192.0.2.80 sport=80 dport=34392 [ASSURED] mark=0 zone=0 use=2
```

Mijoz `192.0.2.10:8080` ga ulandi (original tuple), kernel manzilni `10.96.0.2:80` ga o'zgartirdi (reply tuple shu yerdan kutiladi). Container'dagi server haqiqiy klient `192.0.2.80` ni ko'rdi: DNAT manbaga tegmaydi. Ilovangizda hamma klient bitta private IP'dan kelgandek ko'rinsa, demak yo'lda qo'shimcha masquerade yoki proksi bor (3 shikoyat shu), ulardan klient IP'sini `X-Forwarded-For` yoki PROXY protocol bilan tiklash kerak (93-dars). Tashqaridan to'g'ridan-to'g'ri container manziliga (`10.96.0.2`) ulanishga urinish ham ishlamaydi: tashqi namespace'da yo'l yo'q (`curl` 000 va exit 7).

### Bridge trafigi va firewall: br_netfilter

Host'da `inet` jadvalidagi `forward` hook'iga hisoblagichli qoida qo'ydik va B dan A ga bitta `curl` bajardik. Keyin `net.bridge.bridge-nf-call-iptables` ni 0 qilib yana bir `curl`:

```bash
ip netns exec l96h nft add table inet blk
ip netns exec l96h nft 'add chain inet blk chk { type filter hook forward priority 0; policy accept; }'
ip netns exec l96h nft add rule inet blk chk counter
ip netns exec l96b curl -s -m 2 http://10.96.0.2/ >/dev/null; ip netns exec l96h nft list chain inet blk chk
ip netns exec l96h sysctl -w net.bridge.bridge-nf-call-iptables=0
ip netns exec l96b curl -s -m 2 http://10.96.0.2/ >/dev/null; ip netns exec l96h nft list chain inet blk chk
```

```text
table inet blk {
	chain chk {
		type filter hook forward priority filter; policy accept;
		counter packets 12 bytes 921
	}
}
net.bridge.bridge-nf-call-iptables = 0
table inet blk {
	chain chk {
		type filter hook forward priority filter; policy accept;
		counter packets 12 bytes 921
	}
}
```

Bir `curl` (SYN, SYN-ACK, so'rov, javob, FIN'lar) 12 paketni hisoblagichga olib keldi: sysctl yoqilgan holatda bridge ichidagi L2 trafik ham `forward` hook'iga tushadi. `bridge-nf-call-iptables=0` dan keyin ikkinchi `curl` hisoblagichni o'zgartirmadi: bu paketlar firewall'dan umuman o'tmadi. Bridge ustida L3/L4 filtr (NetworkPolicy, Docker'ning izolyatsiyasi) yozmoqchi bo'lsangiz, bu sozlamani tekshirish shart.

### Model: bridge va NAT simulyatorda

Endi shu topologiyaning L2 va NAT qismini simulyatorda quramiz: ikki container bir switch (bridge) ortida, "host" esa NAT tuguni. Simulyatordagi NAT faqat chiquvchi trafikni (NAPT) modellashtiradi, DNAT yo'q: publish qismini real laboratoriyada ko'rdik.

```net run
const sim = new net.Sim({ seed: 1 });
const c1 = sim.host("c1", { ip: "10.96.0.2/24", gateway: "10.96.0.1" });
const c2 = sim.host("c2", { ip: "10.96.0.3/24", gateway: "10.96.0.1" });
const br = sim.switch("br96");
const host = sim.nat("host", { publicIp: "192.0.2.10" });
const ext = sim.host("ext", { ip: "192.0.2.80/24", gateway: "192.0.2.10" });
sim.connect(c1, br, { delay: 0.1 });
sim.connect(c2, br, { delay: 0.1 });
sim.connect(br, host, { delay: 0.1 }, { b: "10.96.0.1/24" });
sim.connect(host, ext, { delay: 1 }, { a: "192.0.2.10/24" });

const res: Record<string, string>[] = [];
c1.ping("10.96.0.3", {}, (r: any) => res.push({ dan: "c1", ga: "c2 (10.96.0.3)", from: r.from, rtt: r.rtt.toFixed(1) + " ms" }));
sim.run({ until: 100 });
c1.ping("192.0.2.80", {}, (r: any) => res.push({ dan: "c1", ga: "ext (192.0.2.80)", from: r.from, rtt: r.rtt.toFixed(1) + " ms" }));
sim.run({ until: 200 });
net.table(res);
console.log("bridge MAC jadvali:");
net.table(br.macTable());
console.log("NAT jadvali:");
net.table(host.natTable());
```

```text
 dan | ga               | from       | rtt
-----+------------------+------------+--------
 c1  | c2 (10.96.0.3)   | 10.96.0.3  | 0.8 ms
 c1  | ext (192.0.2.80) | 192.0.2.80 | 2.8 ms
bridge MAC jadvali:
 mac               | port
-------------------+------
 02:00:00:00:00:01 | eth0
 02:00:00:00:00:03 | eth1
 02:00:00:00:00:06 | eth2
NAT jadvali:
 proto | inside      | outside          | idleMs
-------+-------------+------------------+-------------------
 icmp  | 10.96.0.2:1 | 192.0.2.10:61000 | 97.40000000000003
```

c2 ga ping 0.8 ms oldi: paket faqat bridge orqali ketdi (har link 0.1 ms), vaqtning yarmini birinchi ping'dagi ARP so'rovi va javobi egalladi. `ext` ga ping 2.8 ms: yo'lga host-NAT va tashqi link (1 ms bir tomonga) qo'shildi, ARP'lar ham shu qiymatga kirgan. Bridge MAC jadvalida uchta port'ning MAC'i o'rganilgan: `eth0` (c1), `eth1` (c2) va `eth2` (gateway, ya'ni host tomon). Birinchi ping'da ARP so'rovi broadcast bo'lib hamma port'ga ketdi, javoblar esa faqat so'ragan port'ga: MAC learning va flooding (9-dars). NAT jadvalida bitta yozuv bor: c1 (`10.96.0.2`) tashqarida host manzili `192.0.2.10:61000` bo'lib ko'rindi, ya'ni `ext` c1 ni emas, host'ni ko'rdi. c2 bilan ping bu jadvalga tushmadi: bridge ichidagi trafik NAT'dan o'tmaydi.

### Mashq: container yo'lini rejalash

`plan` funksiyasini yozing: container tarmoqlari va manzil berilganda paket bridge orqali ketadimi, NAT orqali tashqariga chiqadimi yoki erishib bo'lmaydimi.

```net run
type Network = { name: string; cidr: string; members: Record<string, string> }; // container -> IP

const networks: Network[] = [
  { name: "front", cidr: "10.96.0.0/24", members: { web: "10.96.0.2", api: "10.96.0.3" } },
  { name: "back", cidr: "10.96.1.0/24", members: { api2: "10.96.1.2", db: "10.96.1.3" } },
];

// src container'dan dst IP ga paket qanday yo'l bosadi: "bridge" | "nat" | "unreachable"
function plan(networks: Network[], src: string, dst: string): string {
  // TODO
  return "nat";
}

console.log(plan(networks, "web", "10.96.0.3"));
console.log(plan(networks, "web", "10.96.1.3"));
console.log(plan(networks, "web", "192.0.2.80"));
```

```net test
const nets: Network[] = [
  { name: "front", cidr: "10.96.0.0/24", members: { web: "10.96.0.2", api: "10.96.0.3" } },
  { name: "back", cidr: "10.96.1.0/24", members: { api2: "10.96.1.2", db: "10.96.1.3" } },
];
check("bir bridge'dagi container: bridge", () => plan(nets, "web", "10.96.0.3") === "bridge");
check("boshqa bridge'dagi container: unreachable", () => plan(nets, "web", "10.96.1.3") === "unreachable");
check("tashqi manzil: nat", () => plan(nets, "web", "192.0.2.80") === "nat");
check("shu bridge'ning bo'sh IP'si: unreachable", () => plan(nets, "api", "10.96.0.77") === "unreachable");
check("boshqa tarmoqda ham ishlaydi (db -> api2)", () => plan(nets, "db", "10.96.1.2") === "bridge");
check("noma'lum container: unreachable", () => plan(nets, "ghost", "10.96.0.2") === "unreachable");
```

Starter har doim `nat` qaytaradi, shuning uchun bridge va unreachable testlari yiqiladi. Avval `src` ning o'z tarmog'ini toping, shu `cidr` ichidagi manzilni alohida ko'ring.

## Qachon qo'llamaslik kerak

- **Default bridge + NAT hamma narsaga mos emas.** Yuqori tezlikda ishlaydigan servislar (millionlab paket/s) uchun har paket veth, bridge va conntrack orqali o'tishi qimmat. Bunday holatda host tarmog'idan foydalanish (container host'ning namespace'ini ulashadi) yoki maxsus CNI ishlatiladi. Narxi: container o'z portlarini izolyatsiya qila olmaydi.
- **localhost va host manzili.** Container ichida `localhost` hech qachon host'ga yetmaydi. Ilovaga host servisining manzilini konfiguratsiya orqali bering (servis nomi yoki bridge gateway manzili), `localhost` ni qattiq yozib qo'ymang.
- **Publish port'ni hamma joyga ochmang.** DNAT qoidasi host'ning barcha interfeyslariga ochiq bo'lishi mumkin (Docker `-p` uchun default). Faqat ichki tarmoq kerak bo'lsa, ma'lum bir manzilga bog'lang. Va firewall qoidangiz publish qilingan portni tashlab yuborayotgan bo'lsa, tartib (95-dars: dstnat filtrdan oldin ishlaydi) sababini tekshiring.
- **Bir container tarmog'ida ko'p servisni aralashtirish.** Bir bridge'dagi hamma container bir-biriga ochiq: izolyatsiya kerak bo'lsa alohida bridge tarmoqlar yoki firewall qoidalari kerak (va `bridge-nf-call-iptables` yoqilgan bo'lishi).
- **IP'ni saqlab bo'lmaydi.** Container manzili vaqtinchalik: qayta yaratilganda o'zgaradi. IP'ni konfiguratsiyaga yozmang, nomdan foydalaning.

## Production'da

- **Host'dagi juft interfeysni topish.** Container ichida `ip link` dagi `eth0@ifN` raqami host'dagi interfeys indeksini beradi (`ip -o link | grep '^N:'`). Shu interfeysda `tcpdump -i vethXXXX` container trafigini host'dan ushlaydi: ilovaga tegmasdan paketni ko'rishning eng sodda yo'li.
- **Namespace'ga kirish.** Docker container'ning namespace'iga `nsenter -t <pid> -n ss -ltn` bilan host asboblari bilan kirish mumkin: container ichida `ss` yoki `tcpdump` o'rnatilmagan bo'lsa ham.
- **Sozlamalarni tekshirish.** Host'da `sysctl net.ipv4.ip_forward` (0 bo'lsa container tashqariga chiqmaydi), `sysctl net.bridge.bridge-nf-call-iptables` (firewall qoidalarining bridge'da ishlashi), `nft list ruleset` (DNAT va masquerade qoidalari bor-yo'qligi).
- **Conntrack hajmi.** Har container chiqishi masquerade orqali conntrack yozuvi yaratadi. Ko'p container'li node'da `nf_conntrack_count` ni `nf_conntrack_max` bilan kuzating (95-dars).
- **Muammo ajratish tartibi.** Container ichidan gateway'ga ping (bridge ishlaydimi), tashqi IP'ga ping (forward va masquerade), nom bo'yicha so'rov (DNS, 71-dars), keyin ilova portiga ulanish. Har bosqichda `tcpdump` yo'lning qaysi qismida paket yo'qolishini ko'rsatadi.

## Xulosa

- Container tarmog'i to'rt qismdan yig'iladi: network namespace (alohida interfeyslar, routing, firewall, portlar), veth juftligi, bridge va NAT qoidalari. Docker bularni avtomatlashtiradi, lekin ular oddiy `ip` va `nft` buyruqlari.
- Container ichidagi `localhost` container'ning o'z loopback'i: host servisiga uning gateway manzili yoki nomi orqali ulaning.
- Port raqamlari namespace'ga tegishli: ikki container bir xil 80 portda ishlay oladi. Tashqi publish portini esa faqat bitta container'ga DNAT qilish mumkin.
- Chiqishda masquerade manbani host manziliga almashtiradi, aks holda tashqi server private manzilga javob qaytara olmaydi. Kirishda DNAT manzil va portni almashtiradi, klient IP'ga tegmaydi.
- Bridge L2'da ishlaydi: bir bridge'dagi container'lar orasidagi trafik NAT va routing'dan o'tmaydi va `br_netfilter` yoqilgan bo'lsagina host firewall'iga ko'rinadi.
- Namespace o'chganda veth juftligi yo'qoladi. Muammo ajratishda `@ifN` indeksi container va host interfeyslarini bog'laydi.
