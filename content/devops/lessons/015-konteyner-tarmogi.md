---
n: 15
slug: konteyner-tarmogi
title: "Konteyner tarmog'i: bridge, veth, NAT, port publish va DNS"
summary: "Konteyner o'z network namespace'ida ishlaydi; Docker uni veth juftligi orqali host'dagi Linux bridge'ga ulaydi. Real Docker 29 da: `docker network create` bridge va subnet'i, har konteyner uchun veth jufti (`ifindex` va `iflink` bilan isbot), iptables'dagi MASQUERADE va DNAT qoidalari, `-p` bilan publish qilingan port va `docker-proxy`, user-defined bridge'dagi ichki DNS (`127.0.0.11`) va default bridge'da nomlar yo'qligi, tarmoqlar orasidagi izolyatsiya. Subnet pool'ini hisoblash laboratoriyada."
duration: 55
sources:
  - id: docker-network
    note: "Network drivers: bridge, host, none; konteyner tarmog'iga umumiy ko'rinish, embedded DNS"
  - id: docker-bridge
    note: "Bridge driver: user-defined va default bridge farqlari, avtomatik DNS, izolyatsiya"
  - id: docker-packet-filtering
    note: "Port publish, iptables/nftables qoidalari, DOCKER-USER zanjiri, tashqi ulanish"
  - id: man-namespaces
    note: "network namespace: alohida interfeys, marshrut va firewall"
quiz:
  - q: "Compose'siz ikkita konteyner default `bridge` tarmog'ida ishga tushirildi: `api` va `db`. `api` ichida `ping db` ishlamayapti, lekin `ping 172.17.0.3` ishlayapti. Sabab?"
    options:
      - "Default bridge konteynerlar orasidagi nom bilan boshlangan ulanishlarni bloklaydi"
      - "Default bridge'da `ping` uchun ICMP nom bo'yicha o'chirilgan, IP bo'yicha ochiq"
      - "Default bridge'da konteyner nomlarini IP'ga aylantirib beradigan ichki DNS yo'q"
      - "`db` nomi Docker Hub'dagi image bilan to'qnashib, tashqi manzilga hal bo'ladi"
    answer: 2
    explain: "Real o'lchovda default bridge'dagi konteyner host'ning nameserver'larini oldi va `l15-web` uchun NXDOMAIN keldi, user-defined tarmoqda esa ichki resolver 172.21.0.2 ni qaytardi. IP orqali ulanish ishlaydi, chunki ikkalasi bir bridge'da."
  - q: "`docker run -p 8080:3000 ingest-api` host'ning hamma interfeysida 8080 portni ochdi. Bu paketlar qayerda konteynerga yo'naltiriladi?"
    options:
      - "iptables nat jadvalidagi DNAT qoidasi manzilni konteyner IP:3000 ga o'zgartiradi"
      - "Docker CLI host portini tinglab, har bir paketni konteyner ichiga o'zi ko'chiradi"
      - "Konteyner host'ning network namespace'iga o'tib, 3000 portni 8080 deb qayta ochadi"
      - "bridge `-p` berilgan konteynerning har portini ochiq qoldiradi, qoida yozilmaydi"
    answer: 0
    explain: "Docker host'da `-A DOCKER ... -p tcp --dport 18016 -j DNAT --to-destination 172.21.0.3:8080` kabi qoida yozadi (real chiqishda ko'rilgan). Paket konteyner IP'siga yo'naltirilib, FORWARD zanjirida ruxsat etiladi."
  - q: "Konteyner internetdagi serverga so'rov yubordi. Server qaysi manba IP'ni ko'radi?"
    options:
      - "Konteynerning bridge tarmog'idagi 172.x.x.x IP'sini, NAT qo'llanmaydi"
      - "Konteyner veth interfeysining MAC manzilidan yasalgan alohida IP'ni"
      - "Docker daemon'ning loopback manzilini, chunki trafik u orqali proxy qilinadi"
      - "Host chiqish interfeysining IP'sini: MASQUERADE manbani almashtiradi"
    answer: 3
    explain: "`-A POSTROUTING -s 172.21.0.0/16 ! -o br-... -j MASQUERADE` qoidasi bridge'dan tashqariga chiqadigan paketlar uchun NAT qiladi (Networking kursi, 23-dars). Javob paketlari conntrack orqali konteynerga qaytadi."
  - q: "`l15-net` dagi `l15-web` ga default bridge'dagi konteynerdan `wget -T 2 http://172.21.0.2:8080` qilindi va timeout bo'ldi. Nega?"
    options:
      - "Alpine'dagi BusyBox `wget` boshqa subnet'dagi manzilga HTTP so'rov yubora olmaydi"
      - "Konteyner IP'si qayta berilgan: 172.21.0.2 endi hech bir konteynerga tegishli emas"
      - "iptables boshqa bridge'dan shu bridge'ga kirayotgan paketlarni DROP qiladi"
      - "Default bridge konteynerlari tashqi manzilga ulanadi, xususiy IP'ga emas"
    answer: 2
    explain: "Real filter jadvalida `-A DOCKER ! -i br-... -o br-... -j DROP` qoidasi bor: bridge'ga boshqa interfeysdan kiruvchi trafik tashlanadi, publish portlar uchun alohida ACCEPT yoziladi. Ikki tarmoq o'rtasida aloqa kerak bo'lsa konteynerni ikkala tarmoqqa ulang (`docker network connect`)."
  - q: "Host'dagi `veth5a77ced` interfeysining `ifindex` 278, `iflink` 2. Konteyner ichidagi `eth0` da `ifindex=2, iflink=278`. Bu nimani bildiradi?"
    options:
      - "Ikki interfeys bog'liq emas, `ifindex` va `iflink` raqamlari tasodifan mos kelgan"
      - "Bu veth jufti: bir uchi host bridge'ida, ikkinchisi konteyner ichida"
      - "Konteynerdagi `eth0` bridge'ning o'zi bo'lib, host'da boshqa nom bilan ko'rinadi"
      - "veth host namespace'ida ishlaydigan juft, konteynerga esa undan NAT orqali yetiladi"
    answer: 1
    explain: "veth virtual Ethernet kabeli: bir uchiga yozilgan frame ikkinchisidan chiqadi. `iflink` qarshi uchning `ifindex`'ini beradi. Host uchi `master=br-...` bilan bridge'ga ulangan (Networking kursi, 15-dars)."
  - q: "`-p 127.0.0.1:18015:8080` bilan `-p 18016:8080` o'rtasida farq nima?"
    options:
      - "Farq yo'q: `127.0.0.1` hujjat uchun izoh, ikkala port ham `0.0.0.0`da ochiladi"
      - "Birinchisi host'ning loopback'ida ochiladi, ikkinchisi esa hamma interfeysda ochiq"
      - "Birinchisi konteyner ichidagi loopback'ga, ikkinchisi konteyner `eth0`iga yo'naltiriladi"
      - "Birinchisi tashqaridan ham ochiq, ikkinchisi esa konteynerlar orasida ishlaydi"
    answer: 1
    explain: "Host IP ko'rsatilmasa port 0.0.0.0 da ochiladi. Real chiqishda `docker port` birinchisi uchun 127.0.0.1:18015, ikkinchisi uchun 0.0.0.0:18016 ni ko'rsatdi. Ma'lumotlar bazasi kabi ichki servislarni loopback'ga bog'lang yoki umuman publish qilmang."
task:
  title: "Docker subnet pool'idan n-tarmoqni hisoblash"
  prompt: |
    Docker yangi bridge tarmog'iga subnet'ni default pool'lardan ketma-ket ajratadi. Moby manbasidagi `localScopeDefaultNetworks`: `172.17.0.0/16`, `172.18.0.0/16`, `172.19.0.0/16` (har biri /16), `172.20.0.0/14`, `172.24.0.0/14`, `172.28.0.0/14` (har biri /16 ga bo'linadi) va `192.168.0.0/16` (/20 ga bo'linadi).

    `nthSubnet(n)` funksiyasini yozing: n-tarmoq subnet'ini (0 dan boshlab) qaytaradi, pool'lar tugagan bo'lsa `null`. Masalan `nthSubnet(0)` = `172.17.0.0/16`, `nthSubnet(3)` = `172.20.0.0/16`, `nthSubnet(15)` = `192.168.0.0/20`.

    Starter hamma subnet'ni `172.x.0.0/16` deb oladi va 172.31 dan keyin ham davom etadi. Testlar chegaralarni (172.31, 192.168.0.0/20, oxirgi /20, pool tugashi) tekshiradi. `ops.tf.cidrsubnet(prefix, newbits, netnum)` dan foydalanishingiz mumkin.
  lang: ts
  starter: |
    // Docker default-address-pools (local scope): [asos tarmoq, ajratiladigan subnet uzunligi]
    const POOLS: [string, number][] = [
      ["172.17.0.0/16", 16], ["172.18.0.0/16", 16], ["172.19.0.0/16", 16],
      ["172.20.0.0/14", 16], ["172.24.0.0/14", 16], ["172.28.0.0/14", 16],
      ["192.168.0.0/16", 20],
    ];

    function nthSubnet(n: number): string | null {
      // TODO: pool'larni tartib bilan o'ting, har birida nechta subnet borligini hisoblang
      return `172.${17 + n}.0.0/16`;
    }

    console.log([0, 3, 4, 14, 15].map((n) => n + "=" + nthSubnet(n)).join("  "));
  solution: |
    // Docker default-address-pools (local scope): [asos tarmoq, ajratiladigan subnet uzunligi]
    const POOLS: [string, number][] = [
      ["172.17.0.0/16", 16], ["172.18.0.0/16", 16], ["172.19.0.0/16", 16],
      ["172.20.0.0/14", 16], ["172.24.0.0/14", 16], ["172.28.0.0/14", 16],
      ["192.168.0.0/16", 20],
    ];

    function nthSubnet(n: number): string | null {
      let left = n;
      for (const [base, size] of POOLS) {
        const newbits = size - Number(base.split("/")[1]);
        const count = 2 ** newbits;
        if (left < count) return ops.tf.cidrsubnet(base, newbits, left);
        left -= count;
      }
      return null;
    }

    console.log([0, 3, 4, 14, 15].map((n) => n + "=" + nthSubnet(n)).join("  "));
  solutionNotes: |
    - Har pool'da subnet soni `2 ** (size - prefix)`: /14 dan /16 ga 4 ta, /16 dan /20 ga 16 ta, /16 dan /16 ga 1 ta.
    - Indeks bo'yicha yurish: n shu pool'dan kichik bo'lsa subnet topildi, aks holda n'dan pool hajmini ayiring va keyingi pool'ga o'ting.
    - Jami 3 + 12 + 16 = 31 ta tarmoq. Ko'p Compose loyihasi bor CI agentida bu chegara real muammo: 32-tarmoqda Docker "all predefined address pools have been fully subnetted" kabi xato beradi (`daemon.json` dagi `default-address-pools` bilan kengaytiriladi).
    - Real Docker bo'sh subnet'ni topadi va host marshrutlari bilan to'qnashganlarini o'tkazib yuboradi; bu mashq faqat pool tartibini hisoblaydi.
  checklist:
    - "Har pool'dagi subnet soni 2 ** (yangi uzunlik - asos uzunlik)"
    - "Indeks pool'lar bo'ylab kamayib boradi"
    - "Birinchi 15 ta subnet 172.17-172.31 /16"
    - "Pool'lar tugagach null qaytadi"
---

## Muammo

`ingest-api` va `worker` bitta Compose loyihasida ishlaydi va bir-birini nom bilan topadi. Dasturchi tajriba uchun ularni `docker run` bilan ishga tushirdi: `worker` ichida `ingest-api` nomi endi hal bo'lmayapti (`ENOTFOUND`), IP bilan esa ulanadi. Yana: `db` konteyneri `-p 5432:5432` bilan ishga tushirilgan, va serverning tashqi IP'sidan ma'lumotlar bazasiga ulanish mumkin bo'lib qoldi (xavfsizlik skaneri aniqladi). Uchinchi holat: CI agentida o'ttizdan ortiq Compose loyihasi bor, yangi tarmoq yaratishda Docker xato beradi. To'rtinchisi: konteynerdagi so'rovlar tashqi serverda hamma bir xil IP'dan kelgandek ko'rinadi.

Bular konteyner tarmog'ining qanday qurilganini bilmasdan tushunib bo'lmaydigan hodisalar. Linux kursining 92-darsida network namespace o'rganilgan, Networking kursida veth, bridge (15-dars), NAT (23-dars) va netfilter (95-dars) alohida yoritilgan, 96-darsda esa Docker tarmog'i umumiy ko'rinishda berilgan. Bu darsda shu bo'laklar real Docker 29 da qanday yig'ilishini ko'ramiz va nimani tekshirish kerakligini belgilaymiz.

## Asosiy g'oya

### Har konteyner o'z network namespace'ida

Konteyner jarayoni alohida network namespace'ga ega: o'z interfeyslari, marshrutlari, `iptables` qoidalari va portlari. Namespace yaratilgan paytda unda faqat `lo` bo'ladi. `--network none` bilan ishga tushirilgan konteynerda real o'lchovda faqat `lo` ko'rindi. `--network host` esa konteyner host namespace'ida ishlashini bildiradi: unda host'ning hamma interfeysi (`br-...`, `docker0`) ko'rinadi va izolyatsiya yo'q.

### Bridge: veth va Linux bridge

Default driver `bridge`. Docker har tarmoq uchun host'da Linux bridge yaratadi (default tarmoq uchun `docker0`, user-defined uchun `br-<id>`) va unga subnet beradi. Har konteyner uchun **veth** jufti yaratiladi: bir uchi konteyner namespace'ida `eth0` bo'ladi, ikkinchisi host'da bridge'ga ulanadi. Bridge L2 switch kabi ishlaydi: bir tarmoqdagi konteynerlar frame'larni to'g'ridan-to'g'ri almashadi, bridge'ning o'zi esa gateway IP'ni (`172.21.0.1`) ushlab turadi.

```mermaid
flowchart LR
    subgraph NS1["konteyner l15-web (netns)"]
      E1["eth0 172.21.0.2"]
    end
    subgraph NS2["konteyner l15-cli (netns)"]
      E2["eth0 172.21.0.3"]
    end
    subgraph HOST["host"]
      V1["veth5a77ced"]
      V2["vethb1c20d2"]
      BR["br-5ec4d53965c6 172.21.0.1"]
      NAT["iptables: MASQUERADE / DNAT"]
      ETH["tashqi interfeys"]
    end
    E1 --- V1 --- BR
    E2 --- V2 --- BR
    BR --> NAT --> ETH
```

Tashqi dunyo bilan aloqa host'ning IP forwarding'i va iptables qoidalari orqali: chiquvchi trafik uchun MASQUERADE, kiruvchi (publish qilingan portlar) uchun DNAT.

### Port publish

`-p [host_ip:]host_port:container_port` host'da port ochadi. Docker 29 da buning uchun nat jadvaliga DNAT qoidasi yoziladi: host_ip:host_port ga kelgan paketning manzili konteyner_ip:container_port ga almashtiriladi, va filter jadvalida shu konteyner portiga ruxsat beriladi. Host IP ko'rsatilmasa port `0.0.0.0` da, ya'ni tashqi interfeyslarda ham ochiladi. Bundan tashqari Docker `docker-proxy` userland jarayonini ishga tushiradi (real o'lchovda `-use-listen-fd` bilan): u host'ning o'z manzillaridan (masalan loopback) kelgan ulanishlarni konteynerga uzatadi.

### DNS

User-defined bridge tarmoqlarida Docker ichki DNS server ishlatadi. Konteynerning `/etc/resolv.conf` faylida `nameserver 127.0.0.11` bo'ladi: bu konteyner namespace ichida Docker tinglaydigan manzil. U avval tarmoqdagi konteyner nomlari va alias'larni hal qiladi, boshqa nomlarni esa host'ning nameserver'lariga yuboradi (`ExtServers`). Default `bridge` tarmog'ida bunday resolver yo'q: konteyner host'ning nameserver'lari ro'yxatini nusxa oladi va konteyner nomlari hal bo'lmaydi. Shu sabab Compose har loyiha uchun alohida user-defined tarmoq yaratadi va xizmatlar bir-birini nom bilan topadi (26-dars).

## Chuqurroq: izolyatsiya, subnet pool'lar va MTU

**Tarmoqlar orasidagi izolyatsiya.** Har user-defined bridge alohida L2 domen. Boshqa tarmoq yoki interfeysdan bridge'ga kiradigan trafik filter jadvalida tashlanadi (real qoida pastda). Shuning uchun bir tarmoqdagi konteynerga boshqa tarmoqdagi konteynerdan IP orqali ham ulanib bo'lmaydi. Aloqa kerak bo'lsa konteyner ikkala tarmoqqa ulanadi (`docker network connect`), yoki publish qilingan port orqali host'dan o'tiladi.

**Subnet pool'lar.** Yangi tarmoqqa subnet default pool'lardan ketma-ket ajratiladi. Moby manbasi (`ipamutils`): `172.17.0.0/16`, `172.18.0.0/16`, `172.19.0.0/16`, keyin `172.20.0.0/14`, `172.24.0.0/14` va `172.28.0.0/14` (har biri /16 bo'laklarga bo'linadi), oxirida `192.168.0.0/16` (/20 bo'laklarga). Jami 31 ta tarmoq. Real o'lchovda `docker0` 172.17, `kind` 172.18, `l28_default` 172.19, bizning `l15-net` esa 172.21 oldi. Pool tugasa yangi tarmoq yaratilmaydi; `daemon.json` dagi `default-address-pools` bilan kengaytiriladi. Subnet host'dagi yoki VPN'dagi tarmoq bilan ustma-ust tushsa marshrutlash buziladi: korporativ VPN odatda 172.16/12 yoki 192.168/16 dan foydalanadi.

**MTU.** Bridge va veth'ning MTU'si odatda 1500; tashqi tarmoq (VPN, overlay) kichikroq MTU'ga ega bo'lsa, katta paketlar yo'qoladi va ulanish "osilib qoladi" (Networking kursi, 14 va 20-darslar). Docker `--opt com.docker.network.driver.mtu` bilan o'zgartiriladi.

**Firewall bilan o'zaro ta'sir.** Docker iptables (yoki nftables) qoidalarini o'zi boshqaradi. Hujjat tavsiyasi: o'z qoidalaringizni `DOCKER-USER` zanjiriga yozing, chunki u Docker qoidalaridan oldin tekshiriladi va daemon qayta ishga tushganda tegilmaydi. `ufw` yoki `firewalld` qoidalari publish qilingan portlarni cheklamasligi mumkin, chunki DNAT paketi INPUT emas, FORWARD zanjiriga tushadi (95-dars).

## Misol: real tarmoq va uning modeli

Tarmoq yaratamiz va ikki konteyner ishga tushiramiz: `l15-web` (Node.js HTTP server, port `127.0.0.1:18015` ga publish qilingan) va `l15-cli`. Avval Docker bergan subnet va gateway:

```bash
docker network create l15-net
docker network inspect l15-net -f '{{(index .IPAM.Config 0).Subnet}} {{(index .IPAM.Config 0).Gateway}}'
docker run -d --name l15-web --network l15-net -p 127.0.0.1:18015:8080 node:22-alpine node -e "require('http').createServer((q,r)=>r.end('salom '+q.socket.remoteAddress+'\n')).listen(8080)"
docker run -d --name l15-cli --network l15-net alpine:3.22 sleep 600
docker exec l15-cli wget -qO- http://l15-web:8080
curl -s http://127.0.0.1:18015
```

```text
172.21.0.0/16 172.21.0.1
salom 172.21.0.3
salom 172.21.0.1
```

Konteynerdan ulanishda server `l15-cli` ning IP'sini (172.21.0.3) ko'rdi, host'dan publish qilingan port orqali ulanganda esa bridge gateway'ni (172.21.0.1): paket host'ning bridge interfeysidan o'tib kelgani uchun manba shu. Endi DNS. Konteyner ichida resolver va nomning hal bo'lishi:

```bash
docker exec l15-cli grep -v '^#' /etc/resolv.conf | head -3
docker exec l15-cli nslookup l15-web | tail -2
docker run --rm alpine:3.22 sh -c 'grep nameserver /etc/resolv.conf; nslookup l15-web 2>&1 | tail -1'
```

```text
nameserver 127.0.0.11
options timeout:2 attempts:3 ndots:0

Name:	l15-web
Address: 172.21.0.2
nameserver 203.0.113.53
nameserver 10.255.255.53
** server can't find l15-web: NXDOMAIN
```

User-defined tarmoqda `127.0.0.11` va nom hal bo'ldi. Default bridge'dagi konteyner esa host'ning nameserver'larini oldi va `l15-web` uchun NXDOMAIN oldi. (Bu muhitdagi nameserver manzillari ichki, siz ko'radigan qiymatlar boshqacha bo'ladi.) Endi veth jufti. Konteynerdagi `eth0` `ifindex=2`, `iflink=278`; bridge'ga ulangan host interfeyslaridan birining `ifindex` i shu 278:

```bash
BR=br-5ec4d53965c6
for v in $(ls /sys/class/net/$BR/brif); do echo "$v ifindex=$(cat /sys/class/net/$v/ifindex) iflink=$(cat /sys/class/net/$v/iflink) master=$(basename $(readlink /sys/class/net/$v/master))"; done
echo "konteyner eth0: ifindex=$(docker exec l15-cli cat /sys/class/net/eth0/ifindex) iflink=$(docker exec l15-cli cat /sys/class/net/eth0/iflink)"
```

```text
veth5a77ced ifindex=278 iflink=2 master=br-5ec4d53965c6
vethb1c20d2 ifindex=277 iflink=2 master=br-5ec4d53965c6
konteyner eth0: ifindex=2 iflink=278
```

Konteyner `eth0` (ifindex 2) ning `iflink`'i 278, host `veth5a77ced` (ifindex 278) ning `iflink`'i 2: bu bitta kabelning ikki uchi. Ikkala veth ham `master=br-5ec4d53965c6`, ya'ni bridge'ga ulangan. Host'da `ip` buyrug'i bu muhitda o'rnatilmagan, shuning uchun `/sys/class/net` dan o'qildi. Endi iptables qoidalari (faqat bizning subnet va portga tegishlilari):

```bash
iptables-save -t nat    | grep -E "172.21|18015"
iptables-save -t filter | grep -E "172.21|18015|br-5ec4d53965c6" | grep -E "^-A (DOCKER |DOCKER-FORWARD -i)"
```

```text
-A POSTROUTING -s 172.21.0.0/16 ! -o br-5ec4d53965c6 -j MASQUERADE
-A DOCKER -d 127.0.0.1/32 ! -i br-5ec4d53965c6 -p tcp -m tcp --dport 18015 -j DNAT --to-destination 172.21.0.2:8080
-A DOCKER -d 172.21.0.2/32 ! -i br-5ec4d53965c6 -o br-5ec4d53965c6 -p tcp -m tcp --dport 8080 -j ACCEPT
-A DOCKER ! -i br-5ec4d53965c6 -o br-5ec4d53965c6 -j DROP
-A DOCKER-FORWARD -i br-5ec4d53965c6 -j ACCEPT
```

Beshta qoida butun mexanizmni tushuntiradi. (1) `MASQUERADE`: bridge subnet'idan bridge'dan tashqariga chiquvchi paketlar host IP'si bilan chiqadi. (2) `DNAT`: `127.0.0.1:18015` ga kelgan paket `172.21.0.2:8080` ga yo'naltiriladi; `-d 127.0.0.1/32` publish faqat loopback'da ekanini bildiradi. (3) `ACCEPT`: tashqaridan bridge'ga faqat shu konteynerning 8080 porti uchun ruxsat. (4) `DROP`: bridge'ga boshqa interfeysdan kiruvchi qolgan hamma trafik tashlanadi, bu izolyatsiya. (5) bridge'dan chiquvchi trafikka ruxsat. `-p 18016:8080` (host IP'siz) uchun DNAT qoidasida `-d` sharti bo'lmaydi va `docker port` `0.0.0.0:18016` ni ko'rsatadi:

```bash
docker port l15-web; docker port l15-all
ps -eo args | grep docker-proxy | grep -E "18015|18016" | cut -c1-110
```

```text
8080/tcp -> 127.0.0.1:18015
8080/tcp -> 0.0.0.0:18016
/usr/bin/docker-proxy -proto tcp -host-ip 127.0.0.1 -host-port 18015 -container-ip 172.21.0.2 -container-port 8080 -use-listen-fd
/usr/bin/docker-proxy -proto tcp -host-ip 0.0.0.0 -host-port 18016 -container-ip 172.21.0.3 -container-port 8080 -use-listen-fd
```

Izolyatsiyani amalda tekshiramiz: default bridge'dagi konteynerdan `l15-web` ning IP'siga ulanish:

```bash
docker run --rm alpine:3.22 sh -c 'wget -T 2 -qO- http://172.21.0.2:8080; echo "wget exit=$?"'
```

```text
wget: download timed out
wget exit=1
```

Timeout: paket `DROP` qoidasiga tushdi, `connection refused` (RST) emas. Bu farq muhim: tarmoq xatolarini o'qishda timeout firewall yoki yo'l muammosini, refused esa port yopiqligini bildiradi (Networking kursi, 63-dars).

Endi hisoblash laboratoriyada. `ops.compose` modeli xizmatlarni loyiha tarmog'iga qo'yadi, nomlarni hal qiladi va `ports` ni ko'rsatadi:

```ops run
const y = `
name: gps
services:
  db:
    image: postgres:18
  redis:
    image: redis:7
  api:
    image: ingest-api
    ports: ["127.0.0.1:8080:3000"]
    depends_on: [db, redis]
`;
const p = ops.compose.load(y);
p.up({ behavior: { db: { readyAfter: 1 } } });
p.ps();
for (const [a, b] of [["api", "db"], ["api", "redis"], ["db", "api"], ["api", "nosuch"]]) {
  try { console.log(a, "->", b, "=", p.resolve(a, b)); } catch (e: any) { console.log(a, "->", b, "xato:", e.message); }
}
```

```text
NAME          IMAGE         SERVICE   STATUS                  PORTS
gps-db-1      postgres:18   db        Up Less than a second
gps-redis-1   redis:7       redis     Up Less than a second
gps-api-1     ingest-api    api       Up Less than a second   127.0.0.1:8080->3000/tcp
api -> db = 172.18.0.2
api -> redis = 172.18.0.3
db -> api = 172.18.0.4
api -> nosuch xato: ops.compose.resolve: nosuch: getaddrinfo ENOTFOUND nosuch (DNS: api konteyneri tarmoqlarida bunday xizmat yo'q)
```

Compose modeli real Compose'ning umumiy ko'rinishini beradi: bitta loyiha tarmog'i, xizmat nomi DNS nomi, `ports` host:container ko'rinishida. Haqiqiy tarmoq tafsilotlari (veth, iptables) modelda yo'q: ularni yuqoridagi real chiqishdan o'qing. Model manzil taqsimotini ham o'z tartibida beradi (`api` 172.18.0.4), real Docker'da IP'lar konteynerlar ishga tushish tartibiga bog'liq.

### Mashq: subnet pool'i

Starter har tarmoqni `172.x.0.0/16` deb oladi va 172.31 dan keyin ham davom etadi.

```ops run
// Docker default-address-pools (local scope): [asos tarmoq, ajratiladigan subnet uzunligi]
const POOLS: [string, number][] = [
  ["172.17.0.0/16", 16], ["172.18.0.0/16", 16], ["172.19.0.0/16", 16],
  ["172.20.0.0/14", 16], ["172.24.0.0/14", 16], ["172.28.0.0/14", 16],
  ["192.168.0.0/16", 20],
];

function nthSubnet(n: number): string | null {
  // TODO: pool'larni tartib bilan o'ting, har birida nechta subnet borligini hisoblang
  return `172.${17 + n}.0.0/16`;
}

console.log([0, 3, 4, 14, 15].map((n) => n + "=" + nthSubnet(n)).join("  "));
```

```ops test
check("birinchi tarmoq 172.17.0.0/16", () => nthSubnet(0) === "172.17.0.0/16");
check("172.20.0.0/14 pool'ining birinchi /16 si", () => nthSubnet(3) === "172.20.0.0/16" && nthSubnet(4) === "172.21.0.0/16");
check("15-indeks 172.31 dan keyin 192.168.0.0/20", () => nthSubnet(14) === "172.31.0.0/16" && nthSubnet(15) === "192.168.0.0/20");
check("192.168 pool /20 qadam bilan", () => nthSubnet(16) === "192.168.16.0/20" && nthSubnet(30) === "192.168.240.0/20");
check("31 ta tarmoqdan keyin pool tugaydi", () => nthSubnet(31) === null && nthSubnet(100) === null);
check("indekslar bir-biriga mos kelmaydi", () => new Set(Array.from({ length: 31 }, (_, i) => nthSubnet(i))).size === 31);
```

## Qachon qo'llamaslik kerak

- **Hamma narsani `-p` bilan publish qilmang.** `db` yoki `redis` uchun `-p 5432:5432` tashqi interfeysda ochiq port degani. Servislar bir tarmoqda nom bilan gaplashsin; kerak bo'lsa `127.0.0.1:` bilan loopback'ga bog'lang.
- **`--network host` izolyatsiyani o'chiradi.** Port to'qnashuvlari, hamma host interfeysiga kirish. U faqat tarmoq unumdorligi yoki ko'p portli protokol kerak bo'lganda va xavfsizlik bahosi bilan.
- **Default `bridge` ga tayanmang.** Unda nom bo'yicha DNS yo'q va izolyatsiya zaif. Har loyiha uchun user-defined tarmoq (Compose buni o'zi qiladi).
- **Konteyner IP'sini kodga yozmang.** IP konteyner qayta yaratilganda o'zgaradi; DNS nomi yoki alias ishlating.
- **Konteyner tarmog'i orkestratorda boshqacha.** Kubernetes'da har pod'ga IP beriladi va CNI plugin ishlaydi (62-dars), Docker bridge modeli u yerda qo'llanmaydi, lekin veth va namespace g'oyasi bir xil.

## Production'da

- Konteyner qaysi tarmoqda va qaysi IP bilan: `docker inspect -f '{{json .NetworkSettings.Networks}}' <konteyner>`, tarmoq bo'yicha: `docker network inspect <tarmoq>`.
- Ochiq portlar: `docker ps` ning `PORTS` ustuni yoki `docker port <konteyner>`; host'da `ss -ltnp`. `0.0.0.0:` bilan boshlanuvchi har qator tashqaridan ochiq degani.
- Firewall qoidalari: `iptables-save -t nat` va `-t filter` ichida `DOCKER` va `DOCKER-USER` zanjirlari. Qo'shimcha cheklov `DOCKER-USER` ga yoziladi.
- Nom hal bo'lmasa: konteyner user-defined tarmoqdami (`resolv.conf` da `127.0.0.11`), nom to'g'rimi, ikki konteyner bir tarmoqdami tekshiring. Timeout bo'lsa izolyatsiya (turli tarmoq), `ECONNREFUSED` bo'lsa servis port'ni tinglamayapti yoki `127.0.0.1` da tinglayapti (konteyner ichida `0.0.0.0` da tinglash kerak).
- Subnet to'qnashuvi: `docker network ls` va host marshrutlari. Tarmoq soni 31 ga yaqinlashsa `default-address-pools` ni kengaytiring.

Tozalash (bu dars uchun): `docker rm -f l15-web l15-cli l15-all` va `docker network rm l15-net`.

## Xulosa

- Konteyner o'z network namespace'ida; bridge tarmog'ida namespace veth jufti orqali host'dagi Linux bridge'ga ulanadi (`ifindex` va `iflink` juftlikni isbotlaydi).
- Chiquvchi trafik uchun iptables MASQUERADE, publish qilingan portlar uchun DNAT va FORWARD'dagi ACCEPT; boshqa interfeysdan bridge'ga kiruvchi trafik DROP qilinadi (izolyatsiya).
- `-p port:port` hamma interfeysda ochadi; faqat host uchun `127.0.0.1:` ko'rsating. `docker-proxy` loopback ulanishlarini uzatadi.
- User-defined bridge'da ichki DNS (`127.0.0.11`) nomlarni hal qiladi, default `bridge`'da yo'q.
- Subnet'lar default pool'lardan ketma-ket ajratiladi (jami 31 ta tarmoq); VPN yoki host tarmog'i bilan to'qnashuv va pool tugashi real muammo.
