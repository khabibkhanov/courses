---
n: 97
slug: kubernetes-tarmoq
title: "Kubernetes tarmog'i: CNI, Service, kube-proxy va eBPF"
summary: "Kubernetes tarmoq modeli (har pod'ga o'z IP'si, pod'lar orasida NAT yo'q), CNI plugin'ning ishlash tartibi (CNI_COMMAND, stdin konfiguratsiya, JSON natija), Service va ClusterIP'ning virtual IP ekanligi, kube-proxy'ning iptables, ipvs va nftables rejimlari hamda eBPF alternativasi. Real namespace'larda kichik CNI plugin yoziladi, nft bilan Service DNAT modeli quriladi, tcpdump ikki tomonda bir oqimni ko'rsatadi, conntrack mavjud ulanishni endpoint o'chirilgandan keyin ham saqlashi va hairpin muammosi o'lchanadi."
duration: 55
sources:
  - id: k8s-network-model
    note: "Kubernetes tarmoq modeli: har pod'ga klaster bo'yicha noyob IP, pod'lar orasida NAT'siz aloqa, Service va EndpointSlice, service proxy ma'lumot tekisligini dasturlashi, NetworkPolicy pod tarmog'i implementatsiyasi tomonidan bajarilishi"
  - id: k8s-service
    note: "Service: selector va EndpointSlice, ClusterIP turi, NodePort (default port oralig'i), headless Service; virtual IP mexanizmi va kube-proxy rejimlari (iptables, ipvs, nftables) Virtual IPs and Service Proxies sahifasida"
  - id: cni-spec
    note: "CNI spetsifikatsiyasi 1.1.0: CNI_COMMAND (ADD, DEL, CHECK, GC, VERSION), CNI_CONTAINERID, CNI_NETNS, CNI_IFNAME, CNI_ARGS, CNI_PATH muhit o'zgaruvchilari, konfiguratsiyaning stdin orqali berilishi, ADD natija tuzilmasi (interfaces, ips, routes, dns)"
quiz:
  - q: "Pod'dan Service'ning ClusterIP'siga (10.97.0.10:80) ulanishda pod ichida tcpdump paketni `10.97.0.10.80` ga ketayotganini ko'rsatadi, backend pod'da esa xuddi shu oqimning paketlari (bir xil sequence raqamlari) `10.97.2.3.8080` ga kelayotgani ko'rinadi. Manzil qayerda va kim tomonidan almashtirildi?"
    options:
      - "kube-proxy jarayoni paketni o'qib, backend'ga qayta yubordi"
      - "Pod'dagi ilova ikkita ulanish ochdi: biri ClusterIP'ga, biri backend'ga"
      - "Service'ning o'zi alohida host bo'lib, paketni uzatadi"
      - "Node'ning netfilter qoidalari prerouting'da manzilni DNAT qildi; kube-proxy faqat shu qoidalarni yozadi, paketga o'zi tegmaydi"
    answer: 3
    explain: "iptables va nftables rejimlarida kube-proxy ma'lumot tekisligida emas, u faqat Service va EndpointSlice o'zgarishlariga qarab netfilter qoidalarini dasturlaydi. Paketni kernel DNAT qiladi, ClusterIP va backend manzillari bitta conntrack yozuvida original va reply tuple sifatida turadi. Shuning uchun ikkala tomondagi sequence raqamlari bir xil: bu bitta TCP oqimi, ikkita ulanish emas."
  - q: "`ping my-service` (ClusterIP) 'Destination Net Unreachable' qaytaradi, lekin `curl my-service:80` ishlaydi. Bu nimani bildiradi?"
    options:
      - "Service buzilgan, endpoint yo'q"
      - "ClusterIP virtual: u hech bir interfeysga tegishli emas, node'dagi qoida faqat Service'ning TCP portiga mos paketni DNAT qiladi. ICMP echo hech qaysi qoidaga mos kelmaydi va oddiy routing'ga tushadi"
      - "Pod'lar ICMP'ni tarmoq darajasida ushlab qoladi"
      - "ping faqat tashqi manzillar uchun ishlaydi"
    answer: 1
    explain: "Laboratoriyada ClusterIP node interfeyslarida yo'q va node'ning routing jadvalida ham u uchun yo'l yo'q: DNAT qoidasi esa faqat `tcp dport 80` ga mos keladi. Shuning uchun TCP ishlaydi, ping 'net unreachable' beradi. Service'ni tekshirish uchun ping emas, `curl` yoki `nc` ni portga qarating."
  - q: "Rollout paytida Service'ning endpoint'laridan biri ro'yxatdan olib tashlandi. Mijozning keep-alive ulanishi o'sha pod'ga ketishda davom etadi. Nega?"
    options:
      - "Conntrack yozuvi oqimning tanlangan endpoint'ini eslab qoladi: qoida o'zgarishi faqat yangi ulanishlarga ta'sir qiladi, mavjud oqim yozuv timeout'iga qadar (yoki ulanish yopilguncha) eski pod'ga ketaveradi"
      - "kube-proxy ulanishlarni kuzatib, har paketda yangi endpoint tanlaydi"
      - "DNS keshi eski pod IP'sini qaytaryapti"
      - "Service endpoint o'chirilganda ham 30 soniya ishlaydi, shunday kafolat bor"
    answer: 0
    explain: "Laboratoriyada ochiq ulanish qoidalar o'zgargandan keyin ham o'sha pod'ga javob oldi, yangi ulanishlar esa faqat qolgan endpoint'ga tushdi. Shu sababli pod to'xtashidan oldin ulanishlarni to'g'ri yopish (graceful shutdown, readiness o'chishi va preStop kechikishi) kerak. DNS bu yerda ishtirok etmaydi: mijoz ClusterIP bilan ulangan."
  - q: "Pod o'zining Service'iga ulanyapti va kube-proxy tanlagan endpoint aynan shu pod'ning o'zi bo'lsa, ulanish timeout bo'ladi (o'zi uchun, hairpin). Bir node'dagi boshqa pod'ga tanlansa ishlaydi. Nima yetishmayapti?"
    options:
      - "DNAT'dan keyin paket pod'dan chiqib node'ga qaytib, yana o'sha pod'ga yo'naladi: pod manba manzili o'zinikiga teng paketni qabul qilib bo'lmaydi. Bunday oqim uchun node'da masquerade (manbani node manziliga almashtirish) kerak"
      - "Pod'da default gateway yo'q"
      - "Service'da `sessionAffinity` yoqilmagan"
      - "NodePort ochilmagan"
    answer: 2
    explain: "Paket manbasi ham, manzili ham bir xil pod bo'lib qoladi: pod uni 'o'zimdan o'zimga' deb tashlaydi yoki javob noto'g'ri manzildan keladi. Qo'shni pod holatida esa javob yo'li bridge/conntrack orqali o'tishi kerak. Laboratoriyada `br_netfilter` yoqilgan va masquerade'siz 12 urinishdan 6 tasi (o'ziga tushganlari) timeout bo'ldi; `br_netfilter` o'chiq bo'lganda `ct status dnat` bilan bir xil subnet'ga masquerade qo'shilgach hammasi ishladi. Sessiya affinity va NodePort bunga aloqasiz."
  - q: "Klasterda 5000 Service bor va kube-proxy iptables rejimida ishlaydi. Node'da Service qoidalari ketma-ket zanjir bo'lib turadi. Nega katta klasterlarda nftables rejimi yoki eBPF afzal sanaladi?"
    options:
      - "iptables paketlarni shifrlaydi, nftables esa yo'q"
      - "iptables zanjiri qoidalarni ketma-ket tekshiradi: paket Service'ga mos kelguncha qoidalar soni Service soniga bog'liq (modelda o'rtacha 2500 tekshiruv), map yoki eBPF map esa bitta xesh qidiruv bilan javob beradi"
      - "iptables faqat UDP uchun ishlaydi"
      - "nftables conntrack'siz ishlaydi"
    answer: 1
    explain: "Modelimizda 5000 Service uchun iptables'da o'rtacha 2500 atrofida, eng yomon holatda 5005 qoida tekshiruvi, map qidiruvida esa bitta. Bu qoidalar sonini sanash, vaqt o'lchovi emas; real tezlik kernel versiyasi va qoida tuzilishiga bog'liq. Shuningdek qoidalarni yangilash ham katta zanjirda qimmat. nftables va eBPF baribir conntrack'dan foydalanishi yoki o'z xarita mexanizmini ishlatishi mumkin."
  - q: "Runtime CNI plugin'ni chaqirganda plugin'ga qanday ma'lumot beriladi va natijani qanday qaytaradi?"
    options:
      - "HTTP so'rov bilan, natija JSON javobda"
      - "Konfiguratsiya JSON'i stdin orqali, amal va container ma'lumotlari `CNI_COMMAND`, `CNI_CONTAINERID`, `CNI_NETNS`, `CNI_IFNAME` muhit o'zgaruvchilari orqali; muvaffaqiyatli ADD natijasi (interfaces, ips, routes) stdout'ga JSON bo'lib chiqariladi"
      - "Buyruq qatori argumentlari bilan, natija chiqish kodida"
      - "Plugin kubelet bilan gRPC orqali gaplashadi"
    answer: 1
    explain: "CNI spetsifikatsiyasi plugin'ni oddiy bajariluvchi fayl sifatida tasvirlaydi: operatsiya `CNI_COMMAND` (ADD, DEL, CHECK, GC, VERSION) orqali beriladi, konfiguratsiya stdin'dan o'qiladi, natija stdout'ga yoziladi. Laboratoriyadagi kichik plugin ham shu shartnoma bo'yicha ishlaydi. HTTP, gRPC va argumentlar bu shartnomaga kirmaydi."
task:
  title: "Service zanjirining ehtimollari"
  prompt: |
    iptables rejimidagi kube-proxy bitta Service uchun endpoint'lar zanjirini yozadi: i-qoida `-m statistic --mode random --probability p_i` bilan paketni i-endpoint'ga yo'naltiradi, mos kelmasa keyingi qoidaga o'tadi, oxirgi qoida shartsiz.

    Ikkita funksiya yozing:

    - `chainProbs(n)` - `n` ta endpoint uchun har qoidaning ehtimoli (uzunligi `n` massiv). Maqsad: har endpoint'ga tushish ehtimoli teng (`1/n`) bo'lsin. Oxirgi qoida shartsiz, ya'ni ehtimoli `1`.
    - `shares(probs)` - berilgan qoidalar ehtimollariga ko'ra paket har endpoint'ga tushish ehtimolini qaytaradi (oldingi qoidalarga mos kelmaganlik ehtimoli hisobga olinadi).

    Testlar `shares(chainProbs(n))` har endpoint uchun `1/n` ga tengligini va boshqa kirishlar bilan `shares` ni tekshiradi.
  lang: ts
  starter: |
    // KUBE-SVC zanjiridagi `statistic --mode random --probability p` qoidalari ketma-ket tekshiriladi.
    // chainProbs(n): n endpoint uchun har qoidaning ehtimoli (oxirgisi shartsiz: 1).
    // shares(probs): zanjirdan o'tgan paket har endpoint'ga tushish ehtimoli.
    function chainProbs(n: number): number[] {
      // TODO
      return Array(n).fill(1 / n);
    }
    function shares(probs: number[]): number[] {
      // TODO
      return probs;
    }
    console.log(chainProbs(3));
    console.log(shares(chainProbs(3)));
  solution: |
    // KUBE-SVC zanjiridagi `statistic --mode random --probability p` qoidalari ketma-ket tekshiriladi.
    // chainProbs(n): n endpoint uchun har qoidaning ehtimoli (oxirgisi shartsiz: 1).
    // shares(probs): zanjirdan o'tgan paket har endpoint'ga tushish ehtimoli.
    function chainProbs(n: number): number[] {
      // i-qoidaga yetgan paket (n - i) ta endpoint orasida bo'linadi: 1 / (n - i). Oxirgisida 1.
      return Array.from({ length: n }, (_, i) => 1 / (n - i));
    }
    function shares(probs: number[]): number[] {
      let remaining = 1; // hali hech qaysi qoidaga mos kelmagan paketlar ulushi
      return probs.map((p) => {
        const s = remaining * p;
        remaining *= 1 - p;
        return s;
      });
    }
    console.log(chainProbs(3));
    console.log(shares(chainProbs(3)));
  solutionNotes: |
    - Zanjir ketma-ket: birinchi qoida paketni `p_0` ehtimol bilan oladi, qolgan `1 - p_0` ulush ikkinchi qoidaga o'tadi va hokazo. Shuning uchun endpoint'ning haqiqiy ulushi `p_i` ni oldingi barcha qoidalarga mos kelmaslik ehtimoliga ko'paytirish bilan topiladi.
    - Teng ulush uchun i-qoida ehtimoli `1 / (n - i)`: i-qoidaga yetgan paketlar orasida hali `n - i` ta endpoint qolgan, ulardan bittasi tanlanadi. Natijada 3 endpoint uchun `1/3`, `1/2`, `1` chiqadi (kube-proxy yozgan qoidalar ham shunday).
    - Oxirgi qoida shartsiz bo'lgani uchun `1 / (n - (n - 1))` = 1 hosil bo'ladi va `remaining` to'liq taqsimlanadi, yig'indi 1 ga teng.
    - Agar ikkinchi qoidaga ham `1/3` bersangiz, `shares([1/3, 1/3, 1])` = `[1/3, 2/9, 4/9]` bo'ladi: oxirgi endpoint ko'proq oladi. Teng taqsimot uchun ehtimol har qadamda qolgan endpoint soniga bog'lanishi kerak.
  checklist:
    - "i-qoida ehtimoli 1 / (n - i), oxirgisi 1"
    - "shares oldingi qoidalarga mos kelmaganlik ehtimolini (remaining) hisobga oladi"
    - "n = 1 va n = 2 chegara holatlari to'g'ri"
    - "Ulushlar yig'indisi 1 ga teng"
---

## Muammo

Servisingiz Kubernetes'da ishlaydi. Deploy paytida bir nechta shikoyat paydo bo'ladi. Birinchisi: eski pod o'chirilgandan keyin bir necha soniya klientlar `ECONNRESET` yoki timeout oladi, garchi Service endpoint ro'yxatidan pod allaqachon olingan bo'lsa ham. Ikkinchisi: `ping my-service` ishlamaydi, lekin `curl my-service` ishlaydi, va Service'ning IP manzilini hech bir pod yoki node'ning `ip addr` chiqishida topib bo'lmaydi. Uchinchisi: pod o'zining Service'iga ulansa, ba'zan ulanadi, ba'zan timeout. To'rtinchisi: minglab Service'li klasterda yangi Service qo'shish yoki endpoint o'zgarishi node'larning CPU'sini oshiradi.

Hammasini tushunish uchun Kubernetes tarmog'ini uchta qatlamga ajratish kerak: pod'larning o'z IP'si (CNI tomonidan beriladi), Service'ning virtual IP'si va uni backend'larga aylantiradigan service proxy (kube-proxy yoki uning o'rnini bosuvchi). Hammasi oldingi darslardagi mexanizmlardan quriladi: namespace, veth va bridge (96-dars), netfilter va conntrack (95-dars). Bu dars ularni klaster qatlami bilan bog'laydi va nft hamda namespace'larda kichik modelini quradi.

## Asosiy g'oya

### Kubernetes tarmoq modeli

Kubernetes hujjatiga ko'ra tarmoq modeli bir necha qoidadan iborat:

- Har pod klaster bo'yicha noyob IP oladi. Pod o'zining tarmoq namespace'iga ega va uni ichidagi container'lar ulashadi: ular bir-birini `localhost` orqali ko'radi.
- **Pod tarmog'i** (cluster network) pod'lar orasida aloqani ta'minlaydi: hamma pod hamma pod bilan (bir node'da ham, boshqa node'da ham) gaplasha oladi, to'g'ridan-to'g'ri, proksi va NAT'siz.
- **Service** API pod'lar to'plami uchun barqaror IP yoki nom beradi, ularning tarkibi esa vaqt o'tishi bilan o'zgaradi. Hozirgi backend'lar haqidagi ma'lumotni Kubernetes **EndpointSlice** obyektlarida yuritadi.
- **Service proxy** implementatsiyasi Service va EndpointSlice'larni kuzatadi va operatsion tizim yoki cloud API'lari orqali paketlarni ushlab yoki qayta yozib, ma'lumot tekisligini dasturlaydi.
- **NetworkPolicy** pod'lar orasidagi trafikni cheklaydi; uni odatda pod tarmog'i implementatsiyasi bajaradi.

Bu modelning muhim tomoni: Kubernetes o'zi tarmoq qurmaydi, faqat API va kutilgan xatti-harakatni belgilaydi. Qismlarni tashqi komponentlar bajaradi: pod namespace'ini container runtime tayyorlaydi, pod tarmog'ini CNI plugin quradi, Service'ni kube-proxy (yoki o'rnini bosuvchi) amalga oshiradi.

### CNI: runtime plugin'ni qanday chaqiradi

**CNI** (Container Network Interface) - container runtime va tarmoq plugin'lari orasidagi shartnoma. Spetsifikatsiya (1.1.0) plugin'ni oddiy bajariluvchi fayl sifatida tasvirlaydi. Runtime namespace'ni yaratib, plugin'ni quyidagicha chaqiradi:

- operatsiya `CNI_COMMAND` muhit o'zgaruvchisi bilan beriladi: `ADD`, `DEL`, `CHECK`, `GC` yoki `VERSION`;
- `CNI_CONTAINERID` (runtime ajratgan noyob ID), `CNI_NETNS` (namespace yo'li, masalan `/var/run/netns/nom`), `CNI_IFNAME` (container ichida yaratiladigan interfeys nomi), `CNI_ARGS` va `CNI_PATH`;
- tarmoq konfiguratsiyasi JSON bo'lib stdin orqali beriladi, muvaffaqiyatli `ADD` natijasi (`interfaces`, `ips`, `routes`, `dns`) stdout'ga JSON bo'lib chiqariladi.

`ADD` container namespace'ida `CNI_IFNAME` interfeysini yaratadi (yoki sozlaydi), manzil beradi va natijani qaytaradi. Shu bilan pod'ning `eth0` si paydo bo'ladi. Aynan shu qadamlarni 96-darsda qo'lda qilgan edik: veth, bridge'ga ulash, manzil, default route. Haqiqiy plugin'lar (Calico, Cilium, Flannel va boshqalar) shu shartnomani bajaradi, farqlari pod'lar boshqa node'dagi pod'larga qanday yetib borishida (route'lar, overlay, 98-dars) va qo'shimcha imkoniyatlarda (NetworkPolicy).

### Service va ClusterIP

**Service** selector bilan pod'larni tanlaydi, `ClusterIP` turida (default) klaster rezerv qilgan manzillar pulidan bitta IP oladi. Muhim tafsilot: bu IP **virtual**. U hech bir interfeysga tegishli emas, hech qanday pod bu manzilni tinglamaydi. Uni faqat service proxy tuzgan qoida "ko'radi": `10.97.0.10:80` ga ketayotgan paketni haqiqiy pod manzili va portiga almashtiradi. Boshqa Service turlari ClusterIP ustiga quriladi: `NodePort` har node'da statik port ochadi (default oraliq 30000-32767), `LoadBalancer` esa tashqi balansirovkachini ulaydi.

### kube-proxy: qoidalarni yozuvchi, proksi emas

`kube-proxy` har node'da ishlaydi, Service va EndpointSlice o'zgarishlarini kuzatadi va node'ning paket filtrini shunga moslab dasturlaydi. Hujjatga ko'ra Linux'da uch rejim bor: `iptables`, `ipvs` va `nftables`. `iptables` rejimida har endpoint uchun qoidalar yoziladi, ular default bo'yicha backend'ni tasodifiy tanlaydi va destination NAT bilan paketni unga yo'naltiradi; klient IP'si almashtirilmaydi. Rejim aniq ko'rsatilmasa kube-proxy tavsiya etilgan defaultni oladi, hujjat esa kelajak versiyada default o'zgarishi mumkinligi uchun rejimni aniq yozishni tavsiya qiladi.

Nom aldaydi: kube-proxy paketlarni o'zi uzatmaydi. Paket yo'li butunlay kernel'da: prerouting'da DNAT, conntrack yozuvi, forward. Kube-proxy faqat qoidalar to'plamini kuzatuvchi va yangilovchi boshqaruv jarayoni. Shuning uchun kube-proxy qayta ishga tushsa, mavjud ulanishlar uzilmaydi: ular conntrack yozuvlarida turibdi.

```mermaid
flowchart LR
  POD["klient pod 10.97.1.2"] -->|"dst ClusterIP 10.97.0.10:80"| PRE["node: prerouting DNAT (kube qoidalari)"]
  PRE -->|"conntrack: original va reply tuple"| RT{"routing"}
  RT -->|"dst 10.97.2.2 yoki 10.97.2.3 :8080"| BE["backend pod"]
  KP["kube-proxy (boshqaruv)"] -.->|"qoidalarni yozadi"| PRE
  API["API server: Service va EndpointSlice"] -.->|"kuzatadi"| KP
```

### eBPF alternativasi

Hujjat ta'kidlaydi: ba'zi pod tarmog'i implementatsiyalari o'zining service proxy'sini ishlatadi, u pod tarmog'iga mahkamroq bog'langan. Odatda bu **eBPF** ga asoslanadi. bpf(2) man sahifasiga ko'ra eBPF kernel'ga yuklanadigan kichik dasturlar: kernel ularni yuklashdan oldin statik tahlil qiladi (tizimga zarar yetkazmasligi uchun), dasturlar ma'lumot almashish uchun **map**'lardan (kalit-qiymat tuzilmalari) va kernel'ning ruxsat etilgan helper funksiyalaridan foydalanadi. Tarmoqda bunday dastur interfeysga biriktiriladi (masalan XDP: drayver darajasida har paketda, yoki `tc`) va paketni qayta ishlaydi. Service uchun eBPF yondashuvi: ClusterIP va endpoint'lar map'da turadi, paket kelganda bitta xesh qidiruv endpoint'ni topadi va manzil almashtiriladi, ketma-ket qoidalar zanjirisiz. Narxi: yangi kernel talablari, debug uchun boshqa asboblar (`nft list` o'rniga plugin'ning o'z CLI'si), va mexanizm mohiyatan netfilter'dan chetda bo'lgani uchun `nft`/`iptables` qoidalari ular bilan to'g'ridan-to'g'ri bog'lanmaydi. Bu mashinada eBPF dasturi yuklab ko'rilmadi (`bpftool` o'rnatilmagan), shuning uchun u haqda man sahifalari darajasida gapiramiz, farqni quyida modelda sanash orqali ko'rsatamiz.

## Chuqurroq: DNAT, conntrack va chegara holatlar

**Oqim bir marta tanlanadi.** Service qoidasi faqat ulanishning birinchi paketi (SYN) uchun backend tanlaydi. Tanlov conntrack yozuviga yoziladi (reply tuple = tanlangan pod'dan klientga), keyingi barcha paketlar yozuv bo'yicha o'tadi (95-dars). Natijalar: (1) bir ulanish ichidagi so'rovlar doim bir backend'ga tushadi (HTTP keep-alive va gRPC bitta pod'ga "yopishadi", muvozanat ulanishlar bo'yicha, so'rovlar bo'yicha emas, 92-dars), (2) endpoint olib tashlanganda mavjud ulanish eski pod'ga ketaveradi, (3) UDP uchun yozuv timeout bilan eskiradi.

**Hairpin.** Pod o'z Service'iga ulanib, DNAT uni o'ziga yo'naltirsa, paket manbasi ham, manzili ham bir xil pod bo'ladi. Pod buni qabul qila olmaydi. Yechim: shunday oqimda node manbani o'z manziliga masquerade qiladi, shunda pod "node'dan kelgan" paketni oladi va javobni node'ga qaytaradi.

**Bir bridge'dagi pod'lar.** Pod A Service orqali shu bridge'dagi pod B'ni tanlasa, javob B'dan A'ga L2'da to'g'ridan-to'g'ri (bridge orqali) ketadi va node'ning conntrack'iga tushmaydi, A esa `10.97.0.10` dan emas, B'ning IP'sidan javob ko'radi va tashlaydi. Bu muammoni `br_netfilter` (`bridge-nf-call-iptables=1`) yoki shu oqimlarga masquerade hal qiladi (laboratoriyada ko'ramiz). Shu sababli CNI va kube-proxy ko'pincha shu sysctl'ni talab qiladi (96-dars).

**Kengayish.** `iptables` zanjirlari ketma-ket tekshiriladi, shuning uchun Service va endpoint soni oshganda tekshiriladigan qoidalar soni o'sadi. `nftables` va eBPF map'lar bu qidiruvni xesh jadvalga aylantiradi. Quyida buni qoida tekshiruvlari soni bilan modelda ko'ramiz.

## Misol: kichik klaster qo'lda

Topologiya: node namespace'i `l97n` (IP forwarding yoqilgan, bridge `br97` `10.97.2.1/24`), pod'lar `l97p1` (`10.97.2.2`) va `l97p2` (`10.97.2.3`) bridge'ga, klient pod `l97c` (`10.97.1.2`) esa node'ga alohida veth orqali ulangan. Service: `10.97.0.10:80` ikki pod'ning `8080` portiga.

### Kichik CNI plugin

Runtime vazifasini shell bajaradi: pod uchun namespace yaratadi va plugin'ni `ADD` bilan chaqiradi. Plugin (`bash`, `ip`, `jq`) spetsifikatsiyadagi shartnomani bajaradi: konfiguratsiya stdin'da, parametrlar muhit o'zgaruvchilarida, natija stdout'da.

```bash
#!/bin/bash
# mini-cni: konfiguratsiya stdin'da, CNI_COMMAND, CNI_CONTAINERID, CNI_NETNS, CNI_IFNAME muhit o'zgaruvchilarida
cfg=$(cat)
br=$(jq -r .bridge <<<"$cfg"); gw=$(jq -r .gateway <<<"$cfg"); pfx=$(jq -r .prefix <<<"$cfg")
ns=$(basename "$CNI_NETNS")
case "$CNI_COMMAND" in
ADD)
  ip=$(jq -r .address <<<"$cfg"); host_if="h${CNI_CONTAINERID:0:7}"
  ip link add "$host_if" type veth peer name tmp$$
  ip link set "$host_if" master "$br" up
  ip link set tmp$$ netns "$ns"
  ip netns exec "$ns" ip link set tmp$$ name "$CNI_IFNAME"
  ip netns exec "$ns" ip addr add "$ip/$pfx" dev "$CNI_IFNAME"
  ip netns exec "$ns" ip link set "$CNI_IFNAME" up; ip netns exec "$ns" ip link set lo up
  ip netns exec "$ns" ip route add default via "$gw"
  mac=$(ip netns exec "$ns" cat /sys/class/net/$CNI_IFNAME/address)
  jq -nc --arg v "$(jq -r .cniVersion <<<"$cfg")" --arg mac "$mac" --arg ns "$CNI_NETNS" --arg ip "$ip/$pfx" --arg gw "$gw" --arg if "$CNI_IFNAME" \
   '{cniVersion:$v,interfaces:[{name:$if,mac:$mac,sandbox:$ns}],ips:[{address:$ip,gateway:$gw,interface:0}]}' ;;
DEL) ip link del "h${CNI_CONTAINERID:0:7}" 2>/dev/null; exit 0 ;;
esac
```

Runtime chaqiruvi (node namespace'ida, chunki bridge shu yerda):

```bash
ip netns add l97p1
CNI_COMMAND=ADD CNI_CONTAINERID=a1b2c3d4e5f6 CNI_NETNS=/var/run/netns/l97p1 CNI_IFNAME=eth0 \
  ip netns exec l97n ./mini-cni.sh <<< '{"cniVersion":"1.1.0","name":"podnet","type":"mini-cni","bridge":"br97","gateway":"10.97.2.1","prefix":24,"address":"10.97.2.2"}' | jq .
ip netns exec l97p1 ip -br addr
```

```text
{
  "cniVersion": "1.1.0",
  "interfaces": [
    {
      "name": "eth0",
      "mac": "5e:b1:6a:bf:2e:37",
      "sandbox": "/var/run/netns/l97p1"
    }
  ],
  "ips": [
    {
      "address": "10.97.2.2/24",
      "gateway": "10.97.2.1",
      "interface": 0
    }
  ]
}
```

Natija `cniVersion`, `interfaces` (nomi, MAC va `sandbox`: spetsifikatsiyaga ko'ra container uchun yaratilgan interfeysda `CNI_NETNS` qiymati) va `ips` (manzil, gateway, `interface` - `interfaces` ro'yxatidagi indeks) maydonlaridan iborat. Real plugin'da manzilni IPAM plugin beradi (konfiguratsiyada `ipam`), marshrutlarni `routes` bilan qaytaradi va `DEL` ni qaytarilib chaqirilishiga bardoshli yozadi. Bizning plugin'da `address` konfiguratsiyaga qo'lda yozilgan.

### Service qoidalari nft'da

Node'da kube-proxy nftables rejimiga o'xshash model: `ip daddr . tcp dport` juftligi bo'yicha vmap Service zanjiriga o'tadi, zanjirda `numgen random mod 2` endpoint tanlaydi. Bu kube-proxy'ning aniq qoidalari emas, uning g'oyasi.

```bash
ip netns exec l97n nft -f - <<'EOF'
table ip kube {
    chain prerouting {
        type nat hook prerouting priority dstnat; policy accept;
        ip daddr . tcp dport vmap { 10.97.0.10 . 80 : goto svc-web }
    }
    chain svc-web {
        meta l4proto tcp dnat to numgen random mod 2 map { 0 : 10.97.2.2, 1 : 10.97.2.3 } : 8080
    }
}
EOF
for i in $(seq 1 20); do ip netns exec l97c curl -s -m 2 http://10.97.0.10:80/; done | sort | uniq -c
ip netns exec l97n cat /proc/net/nf_conntrack | tail -2 | cut -c1-200
```

```text
     11 pod-1
      9 pod-2
ipv4     2 tcp      6 112 TIME_WAIT src=10.97.1.2 dst=10.97.0.10 sport=51098 dport=80 src=10.97.2.2 dst=10.97.1.2 sport=8080 dport=51098 [ASSURED] mark=0 zone=0 use=2
ipv4     2 tcp      6 113 TIME_WAIT src=10.97.1.2 dst=10.97.0.10 sport=51106 dport=80 src=10.97.2.3 dst=10.97.1.2 sport=8080 dport=51106 [ASSURED] mark=0 zone=0 use=2
```

20 ta ulanish 11 va 9 ga bo'lindi: tasodifiy tanlov aniq yarim emas. Har conntrack yozuvida original tuple `10.97.0.10:80` ga, reply tuple esa tanlangan pod'dan keladi (`10.97.2.2:8080` yoki `10.97.2.3:8080`): ikki yozuv ikki ulanishga turli backend tanlanganini ko'rsatadi.

Endi bir oqimni ikki tomondan ushlaymiz: klient pod'ning interfeysida va tanlangan backend'ning interfeysida (`tcpdump -nn -w`, keyin `-r` bilan o'qish):

```bash
ip netns exec l97c  tcpdump -nn -i v97c -w /tmp/l97-c.pcap  tcp port 80   &
ip netns exec l97p2 tcpdump -nn -i eth0 -w /tmp/l97-p2.pcap tcp port 8080 &
ip netns exec l97c curl -s http://10.97.0.10/
tcpdump -nn -r /tmp/l97-c.pcap  2>/dev/null | head -2 | sed -E 's/, (win|options).*//; s/^[0-9:.]+ //'
tcpdump -nn -r /tmp/l97-p2.pcap 2>/dev/null | head -2 | sed -E 's/, (win|options).*//; s/^[0-9:.]+ //'
```

```text
IP 10.97.1.2.51106 > 10.97.0.10.80: Flags [S], seq 2881340322
IP 10.97.0.10.80 > 10.97.1.2.51106: Flags [S.], seq 871251273, ack 2881340323
IP 10.97.1.2.51106 > 10.97.2.3.8080: Flags [S], seq 2881340322
IP 10.97.2.3.8080 > 10.97.1.2.51106: Flags [S.], seq 871251273, ack 2881340323
```

Bitta oqim, ikki ko'rinish. Klient faqat ClusterIP'ni biladi (`10.97.0.10.80`), backend esa o'z manzilida (`10.97.2.3.8080`) paket oladi, klient IP'si (`10.97.1.2`) va port o'zgarmagan. `seq` raqamlari ikkala tomonda bir xil (`2881340322` va `871251273`): bu bir TCP ulanish, NAT esa faqat manzil va portni qayta yozgan. Shuning uchun backend'dagi ilova haqiqiy klient IP'sini ko'radi (hairpin va tashqi trafik holatlaridan tashqari).

### ClusterIP virtual ekanini tekshirish

```bash
ip netns exec l97n ip -br addr | grep -c 10.97.0.10
ip netns exec l97c ping -c1 -W1 10.97.0.10 2>&1 | head -3
ip netns exec l97c curl -s -m 2 -o /dev/null -w "tcp80: %{http_code}\n" http://10.97.0.10/
```

```text
0
PING 10.97.0.10 (10.97.0.10) 56(84) bytes of data.
From 10.97.1.1 icmp_seq=1 Destination Net Unreachable
tcp80: 200
```

Node'ning hech bir interfeysida `10.97.0.10` yo'q (`0`), ping node'dan (`10.97.1.1`) `Destination Net Unreachable` oldi, chunki ICMP DNAT qoidasiga mos kelmaydi va routing jadvalida shu manzilga yo'l yo'q. TCP 80 esa ishlaydi. Bu "ping ishlamaydi, curl ishlaydi" shikoyatining sababi.

### Conntrack mavjud ulanishni ushlab turadi

Python mijoz Service'ga HTTP keep-alive ulanish ochadi, bitta so'rov yuboradi, so'ng node'da endpoint ro'yxati o'zgaradi (tanlangan pod olib tashlanadi, faqat boshqasi qoladi). Keyin xuddi shu ulanishda ikkinchi so'rov va uchta yangi ulanish:

```bash
ip netns exec l97c python3 l97-sticky.py
```

```text
ochiq ulanish, 1-so'rov: pod-1
ochiq ulanish, 2-so'rov (qoida o'zgargandan keyin): pod-1
yangi ulanish: pod-2
yangi ulanish: pod-2
yangi ulanish: pod-2
```

Skript ichida endpoint ro'yxati `nft flush chain` va yangi `dnat` qoidasi bilan almashtiriladi. Qoida o'zgargandan keyin ochiq ulanish baribir `pod-1` dan javob oldi: conntrack yozuvi tanlovni eslab qolgan. Yangi ulanishlar esa faqat qolgan `pod-2` ga tushdi. Production'da shu sababli pod to'xtatilganda endpoint ro'yxatidan olingandan keyin ham ochiq ulanishlar eski pod'ga ketishda davom etadi, pod esa shu vaqtda hali ishlab turishi kerak (graceful shutdown).

### Pod'dan o'z Service'iga: hairpin va bridge

Endi klient sifatida `l97p1` ning o'zini olamiz (u Service backend'laridan biri ham). 12 ta so'rov yuboramiz, javoblarni sanaymiz. Uch holat: bridge `bridge-nf-call-iptables=0` va masquerade yo'q; xuddi shu sozlama va bir xil subnet'dagi DNAT oqimlariga masquerade (`ct status dnat`); sozlama `1`, masquerade yo'q.

```bash
t(){ for i in $(seq 1 12); do r=$(ip netns exec l97p1 curl -s -m 1 http://10.97.0.10/); echo "${r:-timeout}"; done | sort | uniq -c; }
ip netns exec l97n sysctl -qw net.bridge.bridge-nf-call-iptables=0
echo "# nf-call=0, masquerade yo'q"; t
ip netns exec l97n nft add chain ip kube postrouting '{ type nat hook postrouting priority srcnat; }'
ip netns exec l97n nft add rule ip kube postrouting ct status dnat ip saddr 10.97.2.0/24 ip daddr 10.97.2.0/24 masquerade
echo "# nf-call=0, masquerade bor"; t
ip netns exec l97n nft delete chain ip kube postrouting; ip netns exec l97n sysctl -qw net.bridge.bridge-nf-call-iptables=1
echo "# nf-call=1, masquerade yo'q"; t
```

```text
# nf-call=0, masquerade yo'q
     12 timeout
# nf-call=0, masquerade bor
      8 pod-1
      4 pod-2
# nf-call=1, masquerade yo'q
      6 pod-2
      6 timeout
```

- Birinchi holat: 12 ta urinish ham timeout. Backend `pod-2` bo'lganda javob bridge orqali to'g'ridan-to'g'ri `pod-1` ga qaytadi, ClusterIP'dan emas, `10.97.2.3` dan, va pod uni o'zi yuborgan oqimning javobi deb tanimaydi. Backend `pod-1` (o'zi) bo'lganda esa hairpin: manba va manzil bir xil.
- Ikkinchi holat: masquerade qo'shilgach manba node manziliga almashtiriladi, javob node orqali qaytadi va conntrack uni ClusterIP'ga o'giradi. Hammasi ishladi, ikkala pod ham javob berdi, jumladan pod'ning o'ziga tushgan so'rovlar (`pod-1`).
- Uchinchi holat: `br_netfilter` yoqilganda bridge'dan o'tgan javob ham conntrack'dan o'tadi va teskari DNAT bo'ladi: qo'shni pod (`pod-2`) javob berdi, lekin o'ziga tushganlar (hairpin) hali timeout. Shu sababli real kube-proxy hairpin uchun alohida masquerade qoidasini yozadi.

### Model: Service tanlovi va qoidalar narxi

Service tanlovini kichik modelda takrorlaymiz (`net.prng` bilan deterministik): 1000 ta yangi ulanish, keyin ochiq oqim va endpoint olib tashlanishi. Model real kernel emas: u faqat "birinchi paketda tasodifiy tanlov, keyin yozuv" qoidasini ko'rsatadi.

```net run
// Service modeli: ClusterIP -> endpoint tanlash (random) + conntrack (flow bir marta tanlanadi).
type Flow = string; // "clientIP:port"
const rnd = net.prng(7);
let endpoints = ["10.97.2.2:8080", "10.97.2.3:8080"];
const ct = new Map<Flow, string>();

function connect(client: string, port: number): string {
  const flow = `${client}:${port}`;
  let ep = ct.get(flow);
  if (!ep) {
    ep = endpoints[Math.floor(rnd() * endpoints.length)]; // numgen random mod N
    ct.set(flow, ep);
  }
  return ep;
}

// 1000 ta yangi ulanish
const count: Record<string, number> = {};
for (let i = 0; i < 1000; i++) {
  const ep = connect("10.97.1.2", 30000 + i);
  count[ep] = (count[ep] ?? 0) + 1;
}
net.table(Object.entries(count).map(([endpoint, ulanish]) => ({ endpoint, ulanish })));

// Bitta ochiq ulanish va endpoint ro'yxati o'zgarishi
const first = connect("10.97.1.2", 30000);
endpoints = endpoints.filter((e) => e !== first); // endpoint tayyor emas deb olib tashlandi
console.log("ochiq ulanish hamon:", connect("10.97.1.2", 30000), "(avval:", first + ")");
console.log("yangi ulanishlar:", [0, 1, 2, 3].map((i) => connect("10.97.1.3", 40000 + i)).join(", "));
```

```text
 endpoint       | ulanish
----------------+---------
 10.97.2.2:8080 | 460
 10.97.2.3:8080 | 540
ochiq ulanish hamon: 10.97.2.2:8080 (avval: 10.97.2.2:8080)
yangi ulanishlar: 10.97.2.3:8080, 10.97.2.3:8080, 10.97.2.3:8080, 10.97.2.3:8080
```

1000 ulanish 460 va 540 ga bo'lindi: ulanishlar soni kam bo'lsa ham, katta bo'lsa ham taqsimot aniq teng emas, faqat statistik jihatdan. Ochiq ulanish (`30000`) endpoint olib tashlangandan keyin ham eski endpoint'da qoldi, yangi ulanishlar esa faqat qolgan endpoint'ga tushdi: real laboratoriyadagi xatti-harakat bilan bir xil.

Endi qoidalar soni masalasi. iptables rejimida `KUBE-SERVICES` zanjirida har Service uchun bitta qoida bor va ular ketma-ket tekshiriladi; keyin Service zanjirida endpoint tanlanadi. Map yoki eBPF xaritasida esa bitta qidiruv. Quyida har Service'da 5 ta endpoint bo'lganda qoida tekshiruvlari soni (vaqt emas):

```net run
// iptables rejimi: KUBE-SERVICES zanjiri har Service uchun bitta qoida, ketma-ket tekshiriladi.
// Paket Service'ga mos kelguncha qoidalar sanaladi, keyin KUBE-SVC zanjirida endpoint tanlanadi.
// map rejimi: bitta xesh qidiruv (nft vmap, eBPF map). Bu model: qoida tekshiruvlari soni, vaqt emas.
const E = 5; // har Service'da endpoint soni
const rows = [10, 100, 1000, 5000].map((S) => {
  const worstIptables = S + (E - 1) + 1; // oxirgi Service: S ta qoida + endpoint zanjiri
  const avgIptables = Math.round((S + 1) / 2 + (E + 1) / 2);
  return { services: S, "iptables o'rtacha": avgIptables, "iptables eng yomon": worstIptables, "map qidiruv": 1 };
});
net.table(rows);
```

```text
 services | iptables o'rtacha | iptables eng yomon | map qidiruv
----------+-------------------+--------------------+-------------
 10       | 9                 | 15                 | 1
 100      | 54                | 105                | 1
 1000     | 504               | 1005               | 1
 5000     | 2504              | 5005               | 1
```

Service soni 10 marta oshsa, iptables'da tekshiruvlar soni ham deyarli 10 marta o'sadi, map esa o'zgarmaydi. Haqiqiy kube-proxy zanjirlari shu modeldan murakkabroq (Service zanjirlari, masquerade belgilash, NodePort va boshqalar), lekin chiziqli o'sish tabiati saqlanadi. 

### iptables rejimidagi zanjir

iptables rejimi shu g'oyani ehtimolli qoidalar bilan quradi: har endpoint uchun alohida zanjir (DNAT), Service zanjirida `statistic --mode random --probability` qoidalari. Uch endpoint uchun qoidalarni bizning nomlar bilan yozib `iptables-save` bilan chiqaramiz (kube-proxy'ning chain nomlari boshqacha, ular hash bilan tugaydi):

```bash
ip netns exec l97t iptables -t nat -A KUBE-SVC-WEB -m statistic --mode random --probability 0.33333333349 -j KUBE-SEP-1
ip netns exec l97t iptables -t nat -A KUBE-SVC-WEB -m statistic --mode random --probability 0.50000000000 -j KUBE-SEP-2
ip netns exec l97t iptables -t nat -A KUBE-SVC-WEB -j KUBE-SEP-3
ip netns exec l97t iptables-save -t nat | grep -E "KUBE-SVC-WEB|KUBE-SEP-[123] "
```

```text
-A KUBE-SEP-1 -p tcp -j DNAT --to-destination 10.97.2.2:8080
-A KUBE-SEP-2 -p tcp -j DNAT --to-destination 10.97.2.3:8080
-A KUBE-SEP-3 -p tcp -j DNAT --to-destination 10.97.2.4:8080
-A KUBE-SVC-WEB -m statistic --mode random --probability 0.33333333349 -j KUBE-SEP-1
-A KUBE-SVC-WEB -m statistic --mode random --probability 0.50000000000 -j KUBE-SEP-2
-A KUBE-SVC-WEB -j KUBE-SEP-3
```

Nega `1/3`, `1/2`, keyin shartsiz? Birinchi qoida paketning 1/3 ini oladi. Qolgan 2/3 ikkinchi qoidaga o'tadi va uning yarmi (jami 1/3) ikkinchi endpoint'ga ketadi. Qolgan 1/3 uchinchisiga tushadi. Natijada teng taqsimot. Aynan shu mantiqni mashqda yozasiz.

### Mashq: Service zanjirining ehtimollari

`chainProbs(n)` va `shares(probs)` funksiyalarini yozing.

```net run
// KUBE-SVC zanjiridagi `statistic --mode random --probability p` qoidalari ketma-ket tekshiriladi.
// chainProbs(n): n endpoint uchun har qoidaning ehtimoli (oxirgisi shartsiz: 1).
// shares(probs): zanjirdan o'tgan paket har endpoint'ga tushish ehtimoli.
function chainProbs(n: number): number[] {
  // TODO
  return Array(n).fill(1 / n);
}
function shares(probs: number[]): number[] {
  // TODO
  return probs;
}
console.log(chainProbs(3));
console.log(shares(chainProbs(3)));
```

```net test
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;
check("chainProbs(1) = [1]", () => chainProbs(1).length === 1 && near(chainProbs(1)[0], 1));
check("chainProbs(2) = [0.5, 1]", () => { const p = chainProbs(2); return p.length === 2 && near(p[0], 0.5) && near(p[1], 1); });
check("chainProbs(4) = [1/4, 1/3, 1/2, 1]", () => { const p = chainProbs(4); return near(p[0], 1 / 4) && near(p[1], 1 / 3) && near(p[2], 1 / 2) && near(p[3], 1); });
check("shares([0.5, 0.5, 1]) = [0.5, 0.25, 0.25]", () => { const s = shares([0.5, 0.5, 1]); return near(s[0], 0.5) && near(s[1], 0.25) && near(s[2], 0.25); });
check("7 endpoint uchun hammasi 1/7", () => shares(chainProbs(7)).every((x) => near(x, 1 / 7)));
check("ulushlar yig'indisi 1", () => near(shares(chainProbs(5)).reduce((a, b) => a + b, 0), 1));
```

Starter `chainProbs(3)` uchun `1/3` ni uch marta qaytaradi, shuning uchun taqsimot teng chiqmaydi. Har qoidaga yetgan paketlar orasida nechta endpoint qolganini o'ylang.

## Qachon qo'llamaslik kerak

- **Service'ni so'rov bo'yicha balansirovka deb o'ylamang.** Muvozanat ulanishlar bo'yicha, har ulanish bitta pod'ga yopishadi. Uzoq yashovchi ulanishlar (gRPC, HTTP/2, keep-alive pul) bir nechta pod'ga notekis tushishi mumkin: bunda L7 balansirovka yoki mijoz tomonida endpoint'larga alohida ulanish (headless Service) kerak (92-dars).
- **Ping bilan Service'ni tekshirmang.** ClusterIP virtual, ICMP unga mos kelmaydi. Portga `curl` yoki `nc -vz` ishlating.
- **kube-proxy'ni "proksi" deb qarab muammo izlamang.** Muammo paketda emas, qoidada yoki conntrack'da bo'ladi: `nft list ruleset` yoki `iptables-save -t nat`, `conntrack -L` bilan qarang. kube-proxy jarayoni to'xtasa, mavjud ulanishlar ishlaydi, yangi o'zgarishlar kirmaydi.
- **Hamma narsa uchun overlay va NAT kerak emas.** Pod'dan pod'ga yo'l NAT'siz bo'lishi kerak. Pod tashqariga chiqqandagina masquerade qo'llanadi.
- **eBPF har doim yaxshiroq emas.** U ketma-ket qoidalar muammosini yechadi, lekin yangi kernel, plugin'ga xos debug asboblari va netfilter bilan farqli xatti-harakat (masalan `iptables` qoidalari ko'rinmaydi) talab qiladi. Klaster kichik bo'lsa, iptables yoki nftables yetarli.
- **kube-proxy rejimini default'ga qoldirmang.** Hujjat tavsiya qilganidek, rejimni aniq yozing: upgrade paytida default o'zgarsa, xatti-harakat jim o'zgaradi.

## Production'da

- **Service ishlayaptimi.** `kubectl get endpointslices` (backend'lar bormi), keyin node'da qoidalar (`nft list ruleset` yoki `iptables-save -t nat | grep <ClusterIP>`), keyin conntrack. Endpoint ro'yxati bo'sh bo'lsa muammo Service'da emas, readiness yoki selector'da.
- **Pod to'xtashi.** Rollout paytida `ECONNRESET` bo'lsa, pod SIGTERM'dan keyin ham ochiq ulanishlarga xizmat qilishi (graceful shutdown) va endpoint ro'yxatidan olinishini kutishi kerak: qoidalar yangilanishi bir necha soniya oladi va mavjud ulanishlar conntrack bilan pod'ga yopishgan (laboratoriyada ko'rdik).
- **Qoidalarni yangilash narxi.** Ko'p Service'li klasterda kube-proxy'ning sync davomiyligi va node CPU'si (`kube-proxy` metrikalari) o'sishini kuzating. Chiziqli o'sish belgisi: yangi Service qo'shilganda sync vaqti ham oshadi. Chora: nftables rejimi yoki eBPF asosidagi proxy.
- **Conntrack.** Service trafigi conntrack yozuvlari yaratadi: `nf_conntrack_count` va `nf_conntrack_max` nisbati (95-dars). UDP Service (masalan DNS) uchun eskirgan yozuvlar endpoint o'zgarganda xatoga olib kelishi mumkin.
- **Sysctl'lar.** CNI va kube-proxy ko'pincha `net.ipv4.ip_forward=1` va `net.bridge.bridge-nf-call-iptables=1` talab qiladi. Ularni tekshiring, sozlama yo'qligi eng ko'p uchraydigan "jim ishlamayapti" sababi.
- **Paketni ushlash.** Muammoli oqimni ikki joyda ushlang: klient pod'ning interfeysida (ClusterIP bilan) va backend pod'ning interfeysida (pod IP bilan). Agar ikkinchi joyda paket yo'q bo'lsa, DNAT yoki routing; paket bor, javob yo'q bo'lsa, javob yo'li (hairpin, bridge). 99-darsda tcpdump filtrlari va qatlam bo'yicha qidirish.

## Xulosa

- Kubernetes tarmoq modeli: har pod'ning o'z IP'si, pod'lar orasida NAT'siz aloqa, Service orqali barqaror manzil. Qismlarni tashqi komponentlar amalga oshiradi: pod tarmog'ini CNI plugin, Service'ni service proxy.
- CNI shartnomasi oddiy: runtime plugin'ni `CNI_COMMAND` (ADD, DEL, CHECK, GC, VERSION) va `CNI_*` muhit o'zgaruvchilari bilan chaqiradi, konfiguratsiya stdin'da, natija stdout'da JSON.
- ClusterIP virtual: u hech bir interfeysda yo'q va faqat DNAT qoidasi bilan "mavjud", shuning uchun ping ishlamaydi, TCP port ishlaydi.
- kube-proxy paketni uzatmaydi, netfilter qoidalarini yozadi (iptables, ipvs yoki nftables rejimi); backend tanlovi birinchi paketda tasodifiy bo'lib, conntrack yozuvi bilan oqimga yopishadi.
- Mavjud ulanishlar endpoint olib tashlangandan keyin ham eski pod'ga ketadi, shuning uchun graceful shutdown kerak. Hairpin va bir bridge'dagi pod'lar uchun masquerade yoki `br_netfilter` kerak.
- iptables rejimida qoidalar ketma-ket tekshiriladi va klaster o'sganda narxi oshadi, nftables map'lari va eBPF buni xesh qidiruvga almashtiradi.
