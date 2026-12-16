---
n: 64
slug: service-turlari
title: "Service turlari: NodePort, LoadBalancer, headless va ExternalName"
summary: "ClusterIP faqat klaster ichida ko'rinadi. Tashqariga chiqish uchun NodePort (har node'da port, 30000-32767), LoadBalancer (tashqi balansirovka qiluvchi, k3s'da ServiceLB) va externalTrafficPolicy (Cluster yoki Local) ishlatiladi. Headless Service kube-proxy qoidalarisiz pod IP'larini DNS orqali beradi, ExternalName esa faqat CNAME qaytaradi. Dars real k3s node'da iptables zanjirlarini, ServiceLB DaemonSet'ini va DNS javoblarini ko'rsatadi."
duration: 65
sources:
  - id: k8s-service
    note: "Service turlari: ClusterIP, NodePort (diapazon, static va dynamic band), LoadBalancer (allocateLoadBalancerNodePorts, loadBalancerClass, ipMode), headless, ExternalName va ogohlantirishlar"
  - id: k8s-dns
    note: "Service va pod'lar uchun DNS: headless Service pod IP'larini qaytarishi, ExternalName uchun CNAME yozuvi"
  - id: kep-3668
    note: "NodePort diapazonini statik va dinamik qismlarga bo'lish formulasi"
quiz:
  - q: "`ingest-api` Service'i `type: NodePort`, `nodePort` ko'rsatilmagan. Klaster standart sozlamada. Qaysi port tayinlanishi mumkin va u qayerda ochiladi?"
    options:
      - "80 yoki 8080: Service porti bilan bir xil, faqat bitta node'da"
      - "Har qanday bo'sh port, faqat control plane node'da"
      - "30000-32767 oralig'idan port (odatda dynamic bandning yuqori qismidan), kube-proxy uni har node'da ochadi"
      - "1024 dan yuqori istalgan port, `--nodeport-addresses` bilan belgilangan node'da"
    answer: 2
    explain: "NodePort diapazoni API server'ning `--service-node-port-range` bayrog'i bilan belgilanadi, standart 30000-32767. 8080 ni qo'lda yozsangiz API server `provided port is not in the valid range` xatosi bilan rad etadi (bu darsda real ko'rsatilgan). Avtomatik tayinlash avval dynamic bandni ishlatadi, shu sababli odatda 30086 dan yuqori port chiqadi."
  - q: "Service `type: LoadBalancer`, lekin bare-metal klasterda `EXTERNAL-IP` abadiy `<pending>`. Pod'lar va NodePort ishlayapti. Nima yetishmayapti?"
    options:
      - "Tashqi IP bergan va uni Service status'iga yozadigan load balancer controller (cloud provider, MetalLB yoki k3s ServiceLB kabi)"
      - "`kube-proxy`ni qayta ishga tushirish kerak"
      - "Service'da `sessionAffinity: ClientIP` yo'q"
      - "`externalTrafficPolicy: Local` qo'yish kerak"
    answer: 0
    explain: "Kubernetes `LoadBalancer` turini faqat tasvirlaydi, tashqi balansirovka qiluvchini yaratish cloud-controller-manager yoki boshqa controller'ning ishi. Hech kim yo'q bo'lsa Service NodePort sifatida ishlayveradi, lekin `status.loadBalancer` bo'sh qoladi. Laboratoriyada `loadBalancer: false` konfiguratsiyasi aynan shu holatni beradi."
  - q: "`externalTrafficPolicy: Local` bilan LoadBalancer Service'ni 3 node'li klasterda ishlatyapsiz. Faqat 1 ta node'da `ingest-api` pod'i bor. Tashqi balansirovka qiluvchi qaysi node'larga trafik yuborishi kerak?"
    options:
      - "Uchala node'ga bir xil: kube-proxy kerakli node'ga o'zi yo'naltiradi"
      - "Faqat pod bor node'ga: balansirovka qiluvchi `healthCheckNodePort` orqali har node'dan sog'liqni so'raydi, pod'i yo'q node'lar 503 qaytaradi va ro'yxatdan chiqariladi"
      - "Faqat control plane node'ga"
      - "Hech qaysisiga: `Local` bilan Service tashqaridan ishlamaydi"
    answer: 1
    explain: "`Local` bilan kube-proxy trafikni boshqa node'ga o'tkazmaydi (ikkinchi hop yo'q, manba IP saqlanadi), shuning uchun pod'i yo'q node paketni tashlab yuboradi. Balansirovka qiluvchi shuni bilishi uchun Kubernetes `healthCheckNodePort` ajratadi: u har node'dagi kube-proxy'dan `localEndpoints` sonini oladi. Darsda real javob ko'rsatilgan: `localEndpoints: 2`."
  - q: "Headless Service (`clusterIP: None`) uchun `nslookup` nima qaytaradi va `iptables-save`da qoida bormi?"
    options:
      - "Bitta ClusterIP; qoidalar bor"
      - "Hech narsa: headless Service DNS'da ro'yxatga olinmaydi"
      - "Bitta CNAME yozuvi; qoidalar yo'q"
      - "Selector'ga mos barcha tayyor pod'larning IP'lari (A yozuvlari); kube-proxy uchun qoida yaratilmaydi"
    answer: 3
    explain: "Headless Service'ga virtual IP berilmaydi, kube-proxy uni umuman ko'rmaydi (real node'da `grep -c l64/api-headless` natijasi 0). DNS esa EndpointSlice'dagi tayyor pod IP'larini A yozuvi sifatida qaytaradi, mijoz o'zi tanlaydi. Shu sababli StatefulSet va client-side balansirovka uchun ishlatiladi."
  - q: "`db` nomli ExternalName Service `db.example.com` ga yo'naltirilgan. Pod'dan `curl https://db/` HTTPS bilan ulanishga urinsangiz nima bo'lishi mumkin?"
    options:
      - "TLS sertifikat xatosi yoki noto'g'ri `Host` sarlavhasi: ExternalName faqat DNS darajasida CNAME beradi, proksilamaydi, mijoz esa `db` nomini yuboradi"
      - "Hammasi ishlaydi: kube-proxy trafikni db.example.com ga DNAT qiladi"
      - "ClusterIP olinadi va ulanish rad etiladi"
      - "CoreDNS NXDOMAIN qaytaradi, chunki tashqi nomlar ruxsat etilmagan"
    answer: 0
    explain: "ExternalName iptables'da qoida yaratmaydi (real node'da `grep -c l64/db` 0), faqat CNAME qaytaradi. Mijoz so'rovda `db` nomini ishlatadi, server sertifikati esa `db.example.com` uchun berilgan, shuning uchun TLS tekshiruvi muvaffaqiyatsiz bo'ladi. Hujjat ham HTTP va HTTPS bilan muammolar haqida ogohlantiradi."
  - q: "Nega NodePort diapazoni ikkita band'ga (static va dynamic) bo'lingan?"
    options:
      - "Static band faqat UDP uchun, dynamic band TCP uchun"
      - "Static band tezroq ishlaydi, chunki kube-proxy uni oldin tekshiradi"
      - "Static band control plane servislari uchun ajratilgan"
      - "Avtomatik tayinlash avval dynamic bandni ishlatadi, shuning uchun qo'lda tanlangan port (static band) bilan to'qnashuv ehtimoli kamayadi"
    answer: 3
    explain: "Standart diapazonda static band 30000-30085, dynamic band 30086-32767. Bu Kubernetes 1.27+ dagi KEP-3668'ning natijasi: `nodePort` ni qo'lda yozadigan foydalanuvchi va avtomatik tayinlash bir portga tushib qolmasligi uchun. Dynamic band to'lib qolsa, avtomatik tayinlash static bandga ham o'tishi mumkin."
task:
  title: "NodePort static va dynamic band'larini hisoblash"
  prompt: |
    NodePort diapazoni `[min, max]` ikki band'ga bo'linadi: pastki static band va yuqori dynamic band. Static band kengligi (offset) quyidagicha hisoblanadi: `size = max - min + 1`, `offset = min(max(16, floor(size / 32)), 128)`. Static band `min` dan `min + offset - 1` gacha, dynamic band `min + offset` dan `max` gacha.

    Ikkita funksiya yozing:

    - `nodePortBands(min, max)` - `{ staticFrom, staticTo, dynamicFrom, dynamicTo }` obyektini qaytaradi.
    - `classify(port, min, max)` - `"static"`, `"dynamic"` yoki diapazondan tashqari port uchun `"invalid"` qaytaradi.

    Standart diapazon `30000-32767` uchun natija: static `30000-30085`, dynamic `30086-32767`. Boshlang'ich kod faqat `size / 32` ni ishlatadi va chegaralarni (16 va 128) hisobga olmaydi.
  lang: ts
  starter: |
    type Bands = { staticFrom: number; staticTo: number; dynamicFrom: number; dynamicTo: number };

    function nodePortBands(min: number, max: number): Bands {
      const size = max - min + 1;
      // TODO: offset 16 dan kam va 128 dan ko'p bo'lmasin
      const offset = Math.floor(size / 32);
      return { staticFrom: min, staticTo: min + offset - 1, dynamicFrom: min + offset, dynamicTo: max };
    }

    function classify(port: number, min: number, max: number): "static" | "dynamic" | "invalid" {
      // TODO: diapazondan tashqari "invalid", static bandda "static"
      return "dynamic";
    }

    console.log(nodePortBands(30000, 32767));
    console.log(classify(30090, 30000, 32767), classify(8080, 30000, 32767));
  solution: |
    type Bands = { staticFrom: number; staticTo: number; dynamicFrom: number; dynamicTo: number };

    function nodePortBands(min: number, max: number): Bands {
      const size = max - min + 1;
      const offset = Math.min(Math.max(16, Math.floor(size / 32)), 128);
      return { staticFrom: min, staticTo: min + offset - 1, dynamicFrom: min + offset, dynamicTo: max };
    }

    function classify(port: number, min: number, max: number): "static" | "dynamic" | "invalid" {
      if (port < min || port > max) return "invalid";
      const b = nodePortBands(min, max);
      return port <= b.staticTo ? "static" : "dynamic";
    }

    console.log(nodePortBands(30000, 32767));
    console.log(classify(30090, 30000, 32767), classify(8080, 30000, 32767));
  solutionNotes: |
    - `size` diapazondagi portlar soni: `max - min + 1` (30000-32767 uchun 2768). `floor(2768 / 32)` 86 beradi, shuning uchun static band 86 ta port: 30000-30085.
    - Kichik diapazonda (201 ta port) `floor(201 / 32)` faqat 6, lekin pastki chegara 16 ni majbur qiladi. Katta diapazonda (12768 ta port) 399 chiqadi, yuqori chegara 128 uni kesadi.
    - `classify` avval diapazonni tekshiradi: 8080 uchun `invalid`, aks holda `staticTo` bilan solishtiriladi. Qo'lda yozilgan `nodePort` 8080 API server tomonidan rad etilishining sababi shu.
    - Chegara portlar (`staticTo` va `dynamicFrom`) alohida tekshirilishi kerak: 30085 static, 30086 dynamic.
  checklist:
    - "Standart diapazon uchun static 30000-30085, dynamic 30086-32767"
    - "Offset 16 dan kam bo'lmaydi (kichik diapazon)"
    - "Offset 128 dan ko'p bo'lmaydi (katta diapazon)"
    - "Diapazondan tashqari port uchun invalid"
    - "Chegara portlar (30085 va 30086) to'g'ri sinflanadi"
---

## Muammo

63-darsda `ingest-api` uchun ClusterIP Service qurdik: `worker` pod'i `ingest-api.default.svc` ga murojaat qiladi va hammasi ishlaydi. Endi uchta yangi talab paydo bo'ldi.

Birinchisi: mobil ilova va tashqi hamkorlar `ingest-api` ni chaqirishi kerak, ular klasterda emas. ClusterIP (masalan `10.43.155.200`) hech qaysi interfeysda yo'q va klasterdan tashqaridan yo'naltirilmaydi. Ikkinchisi: `Postgres` klasterdan tashqarida, boshqaruvdagi bazada (`db.example.com`), kod esa nomni konfiguratsiyada `db` deb yozadi, shunda bazani almashtirganda ilova o'zgarmasin. Uchinchisi: ma'lumotlar bazasi StatefulSet'da ishlaydi va `replica-1` pod'iga aynan o'ziga murojaat kerak, tasodifiy replikaga emas (59-dars).

Bu uch masalaning har biriga Service API'ning o'z turi bor: `NodePort` va `LoadBalancer` tashqi kirish uchun, `headless` har pod'ga alohida murojaat uchun, `ExternalName` tashqi nomga alias uchun. Har tur o'ziga xos tuzoq ham olib keladi. `LoadBalancer` bare-metal klasterda `<pending>` da qotib qoladi, `externalTrafficPolicy` noto'g'ri tanlansa manba IP yo'qoladi yoki trafik teng taqsimlanmaydi, `ExternalName` HTTPS'da sertifikat xatosi beradi. Dars bu turlar ostida real nima sodir bo'lishini ko'rsatadi: qaysi iptables qoidalari yaratiladi, qaysilari yaratilmaydi, DNS nima qaytaradi.

## Asosiy g'oya

Service turlari bir-biriga qatlam bo'lib yig'iladi (kubernetes.io, Service hujjati). `type: NodePort` Service ClusterIP olishda davom etadi va ustiga har node'da port ochadi. `type: LoadBalancer` Service NodePort'ning ustiga tashqi balansirovka qiluvchi qo'shadi. Shuning uchun `LoadBalancer` Service'da `CLUSTER-IP`, `PORT(S)` ustunida `80:31187/TCP` (ya'ni NodePort) va `EXTERNAL-IP` bir vaqtda bo'ladi.

```mermaid
flowchart LR
  C[Tashqi mijoz] --> LB[LoadBalancer<br/>EXTERNAL-IP:80]
  LB --> NP[Node IP:NodePort<br/>31187]
  NP --> CIP[ClusterIP<br/>10.43.201.81:80]
  CIP --> P1[pod 10.42.0.154]
  CIP --> P2[pod 10.42.0.155]
```

Ikki tur bu zanjirdan chiqib ketadi. `Headless` (`clusterIP: None`) Service'ga virtual IP berilmaydi, kube-proxy uni ko'rmaydi, DNS esa pod IP'larining o'zini qaytaradi. `ExternalName` selector'ga ham, endpoint'ga ham ega emas: u faqat CNAME yozuvini yaratadi.

| Tur | ClusterIP | kube-proxy qoidasi | DNS javobi | Asosiy maqsad |
|---|---|---|---|---|
| ClusterIP | bor | `KUBE-SVC` va `KUBE-SEP` | Service IP | klaster ichi |
| NodePort | bor | ClusterIP + `KUBE-NODEPORTS` | Service IP | oddiy tashqi kirish, sinov |
| LoadBalancer | bor | NodePort + `KUBE-EXT` loadbalancer IP | Service IP | tashqi balansirovka |
| Headless | yo'q (`None`) | yo'q | pod IP'lari | StatefulSet, client-side balansirovka |
| ExternalName | yo'q | yo'q | CNAME | tashqi nomga alias |

Yana bir muhim narsa: Service turi faqat L4 kirish nuqtasini beradi. HTTP bo'yicha yo'naltirish (host, path), TLS tugatish va bitta tashqi IP ortida ko'p servis uchun Ingress yoki Gateway API kerak (66-dars).

## Chuqurroq: NodePort, LoadBalancer, trafik siyosati, headless va ExternalName

### NodePort: har node'da port

`type: NodePort` Service uchun control plane `--service-node-port-range` (standart `30000-32767`) diapazonidan port ajratadi va uni Service'ning `nodePort` maydoniga yozadi. Keyin har node'dagi kube-proxy shu portda qoida o'rnatadi. iptables rejimida bu `KUBE-NODEPORTS` zanjiri: port bo'yicha `KUBE-EXT-*` zanjiriga o'tadi, u esa ClusterIP uchun ishlatiladigan `KUBE-SVC-*` zanjiriga ulanadi. Demak NodePort alohida balansirovka mexanizmi emas: u ClusterIP mantiqiga kirishning yana bir eshigi.

Port ikki band'ga bo'lingan. Standart diapazonda static band 30000-30085, dynamic band 30086-32767. Avtomatik tayinlash avval dynamic bandni ishlatadi va faqat u to'lganda static bandga o'tadi, shuning uchun `nodePort: 30050` deb qo'lda yozgan foydalanuvchi boshqa Service'ning avtomatik porti bilan to'qnashmaydi. Formula: `offset = min(max(16, floor(size / 32)), 128)`, static band `min` dan `min + offset - 1` gacha. Mashqda shuni kodga aylantiramiz. Diapazondan tashqari port (masalan 8080) API server tomonidan rad etiladi, xato matni real node'da keyinroq ko'rsatilgan.

Kubernetes'ning boshqa taqiqlarini bilish ham foydali: NodePort portlari har node'da band qilinadi, shuning uchun bitta klasterda 2768 tadan ortiq NodePort Service bo'lmaydi. Port'ni bir marta ochgach, node'ning tashqi firewall'ida (cloud security group) ham ochish kerak, aks holda `curl` timeout beradi.

Qaysi node IP'larda port eshitiladi, kube-proxy'ning `--nodeport-addresses` (yoki konfiguratsiyadagi `nodePortAddresses`) sozlamasi belgilaydi. iptables rejimida standart qiymat `all`: port barcha node IP'larida, shu jumladan `127.0.0.1` da ham ochiq (real node'da ko'rsatamiz). nftables rejimida standart `primary`: faqat node'ning asosiy IP'sida. Xavfsizlik uchun bu sozlamani ichki interfeys bilan cheklash tavsiya etiladi.

### LoadBalancer: tashqi balansirovka qiluvchi

`type: LoadBalancer` Service yaratilganda Kubernetes o'zi balansirovka qiluvchini yaratmaydi. Cloud'da cloud-controller-manager provayderning API'sini chaqiradi (masalan AWS NLB yoki ELB), tashqi IP olib `status.loadBalancer.ingress` ga yozadi. Bu yozuv chiqmaguncha `kubectl get svc` da `EXTERNAL-IP` ustuni `<pending>` ko'rsatadi. Bare-metal klasterda cloud yo'q, shuning uchun alohida controller kerak: MetalLB yoki k3s'ning ichki ServiceLB'si. Shu controller bo'lmasa Service oddiy NodePort sifatida ishlayveradi, lekin tashqi IP hech qachon chiqmaydi.

Muhim maydonlar (kubernetes.io, Service hujjati):

- `allocateLoadBalancerNodePorts` (standart `true`): har LoadBalancer uchun NodePort ajratadi. Ba'zi balansirovka qiluvchilar trafikni to'g'ridan-to'g'ri pod'ga yuboradi va NodePort'ga muhtoj emas, ularda `false` qo'yiladi.
- `loadBalancerClass`: bir nechta controller bo'lganda qaysi biri bu Service'ga javob berishini belgilaydi. Prefikssiz nomlar foydalanuvchiga ajratilgan.
- `status.loadBalancer.ingress[].ipMode`: `VIP` (trafik balansirovka qiluvchi IP'ga boradi va kube-proxy uni o'zi tutib oladi) yoki `Proxy` (balansirovka qiluvchi trafikni o'zi proksilaydi, kube-proxy IP'ni chetlab o'tadi). Real node'dagi Service'da `"ipMode":"VIP"` yozuvi ko'rsatilgan.
- Service o'chirilganda cloud resursi tozalanishi uchun `service.kubernetes.io/load-balancer-cleanup` finalizer'i qo'yiladi.

### externalTrafficPolicy: Cluster yoki Local

Tashqi trafik uchun (NodePort va LoadBalancer) `spec.externalTrafficPolicy` ikki qiymatga ega. `Cluster` (standart) bilan trafik istalgan node'ga kelishi mumkin, kube-proxy uni klasterdagi har qanday endpoint'ga yuboradi. Agar tanlangan pod boshqa node'da bo'lsa, paket ikkinchi hop qiladi va manba IP masquerade tufayli node IP'ga almashadi: pod ilovasi haqiqiy mijoz IP'sini ko'rmaydi. iptables'da `KUBE-EXT-*` zanjirining birinchi qoidasi `KUBE-MARK-MASQ`, ya'ni paketni masquerade uchun belgilaydi (63-darsdagi `0x4000` belgisi).

`Local` bilan kube-proxy faqat shu node'dagi endpoint'larni ishlatadi. Ikkinchi hop yo'q, manba IP saqlanadi, lekin node'da pod bo'lmasa paket tashlanadi, taqsimot esa pod'lar node'larga qanday joylashganiga bog'liq (node'da 1 pod va boshqasida 3 pod bo'lsa, tashqi balansirovka qiluvchi node'larni teng tanlasa, bitta pod uch baravar ko'p yuk oladi). Real zanjirda farq aniq: `Local` da `KUBE-EXT` zanjiri `KUBE-SVL-*` ga o'tadi, u esa faqat lokal endpoint'lardan ehtimol bilan tanlaydi.

Balansirovka qiluvchi node'ning pod'i borligini qanday biladi? `Local` bilan LoadBalancer Service'ga `healthCheckNodePort` ajratiladi (NodePort diapazonidan). kube-proxy shu portda HTTP javob beradi: lokal endpoint bor bo'lsa 200, yo'q bo'lsa 503. Real node'da javob JSON bo'lib `localEndpoints` sonini ko'rsatadi. Bunga qo'shimcha, `internalTrafficPolicy: Local` klaster ichidagi trafikni ham faqat shu node'ga cheklaydi, `trafficDistribution` esa (`PreferSameZone`, `PreferSameNode`) endpoint tanlashda yaqin endpoint'ni afzal ko'radi, lekin ularsiz ham ishlayveradi.

### Headless: pod IP'larining o'zi

`clusterIP: None` bilan yaratilgan Service'ga virtual IP berilmaydi. Selector bo'lsa EndpointSlice controller baribir ro'yxatni yuritadi, DNS esa (65-darsda batafsil) bitta ClusterIP o'rniga selector'ga mos barcha tayyor pod'larning A yozuvlarini qaytaradi. Mijoz ro'yxatni oladi va o'zi tanlaydi. Shu sababli kube-proxy'ga qoida yozilmaydi: `iptables-save | grep l64/api-headless` natijasi 0 (darsdagi real node).

Ikki asosiy ishlatilish: StatefulSet'da barqaror per-pod DNS (`replica-1.db.default.svc`) va gRPC kabi uzoq yashovchi ulanishlarda client-side balansirovka (mijoz bir nechta ulanish ochib o'zi taqsimlaydi). Selector'siz headless Service'da EndpointSlice yaratilmaydi, DNS faqat tegishli yozuvlarni qo'lda berilgan slice'lardan oladi.

Yana bir fark: odatda faqat `ready` pod'lar DNS'ga tushadi. `publishNotReadyAddresses: true` bilan tayyor bo'lmagan pod'lar ham chiqariladi, bu StatefulSet'da peer discovery uchun kerak (pod'lar bir-birini tayyor bo'lmasdan topishi shart).

### ExternalName: faqat CNAME

`type: ExternalName` Service'da `spec.externalName` (masalan `db.example.com`) turadi. CoreDNS `db.<ns>.svc.cluster.local` so'roviga CNAME yozuvi bilan javob beradi, qolganini mijozning resolver'i hal qiladi. Proksi yo'q, port yo'q, kube-proxy qoidasi yo'q: `iptables-save | grep l64/db` 0 beradi. Bu ExternalName'ni DNS darajasidagi alias qiladi.

Shu sababli cheklovlar bor (Service hujjati ogohlantiradi): HTTP va HTTPS'da mijoz `db` nomi bilan murojaat qiladi, server esa `db.example.com` deb kutadi, shuning uchun `Host` sarlavhasi va TLS sertifikati mos kelmasligi mumkin. `externalName` IPv4 manzil bo'lmasligi kerak (u DNS nomi), aks holda CNAME ma'noga ega emas. Qiymat o'zgarsa DNS keshi (TTL) tufayli mijozlar eski manzilda qoladi.

## Misol: laboratoriya va real node

### Laboratoriya: LoadBalancer va headless DNS

Laboratoriyada `LoadBalancer` konfiguratsiyasi uch holatga ega: o'chirilgan (`false`), k3s kabi ServiceLB (`"servicelb"`) yoki IP pool (`"203.0.113.10-203.0.113.50"`). Birinchi holatda `EXTERNAL-IP` `<pending>` bo'ladi, ikkinchisida pool'dan birinchi bo'sh IP beriladi. Headless va ExternalName DNS javoblarini ham ko'ramiz:

```ops run
function mk(lb: false | string) {
  const c = new ops.k8s.Cluster({ seed: 64, config: { loadBalancer: lb } });
  c.app("ingest-api:v1", { startup: 2 });
  c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api }
spec:
  replicas: 3
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec: { containers: [{ name: api, image: "ingest-api:v1", ports: [{ name: http, containerPort: 8080 }] }] }
---
apiVersion: v1
kind: Service
metadata: { name: api-lb }
spec: { type: LoadBalancer, selector: { app: ingest-api }, ports: [{ port: 80, targetPort: http }] }
---
apiVersion: v1
kind: Service
metadata: { name: api-headless }
spec: { clusterIP: None, selector: { app: ingest-api }, ports: [{ port: 80, targetPort: http }] }
---
apiVersion: v1
kind: Service
metadata: { name: db }
spec: { type: ExternalName, externalName: db.example.com }`);
  c.run(15);
  return c;
}
console.log("loadBalancer: false");
mk(false).kubectl("get svc api-lb");
const b = mk("203.0.113.10-203.0.113.50");
console.log("loadBalancer: pool");
b.kubectl("get svc api-lb");
b.dns("api-headless").print();
b.dns("db").print();
```

```text
loadBalancer: false
NAME     TYPE           CLUSTER-IP      EXTERNAL-IP   PORT(S)        AGE
api-lb   LoadBalancer   10.43.110.118   <pending>     80:30786/TCP   15s
loadBalancer: pool
NAME     TYPE           CLUSTER-IP      EXTERNAL-IP    PORT(S)        AGE
api-lb   LoadBalancer   10.43.110.118   203.0.113.10   80:30786/TCP   15s
;; search default.svc.cluster.local svc.cluster.local cluster.local  options ndots:5  (nomda 0 ta nuqta)
#   TYPE   QUERY                                     RCODE     ANSWER
1   A      api-headless.default.svc.cluster.local.   NOERROR   10.42.0.2, 10.42.1.2, 10.42.2.2
2   AAAA   api-headless.default.svc.cluster.local.   NOERROR
=> api-headless -> 10.42.0.2, 10.42.1.2, 10.42.2.2 (2 ta so'rov)
;; search default.svc.cluster.local svc.cluster.local cluster.local  options ndots:5  (nomda 0 ta nuqta)
#   TYPE   QUERY                           RCODE     ANSWER
1   A      db.default.svc.cluster.local.   NOERROR   CNAME db.example.com., 203.0.113.96
2   AAAA   db.default.svc.cluster.local.   NOERROR   CNAME db.example.com.
=> db -> db.example.com -> 203.0.113.96 (2 ta so'rov)
```

Birinchi jadvalda `<pending>` bor: pod'lar ishlaydi, lekin tashqi IP bergan hech kim yo'q. Pool bilan `203.0.113.10` ajratildi, NodePort (`80:30786/TCP`) esa har ikki holatda ham mavjud. Headless Service uchun DNS uch pod IP'sini qaytaradi (A yozuvlari), `db` uchun esa avval CNAME zanjiri, keyin yakuniy manzil ko'rinadi. Modelda `db.example.com` ning manzili laboratoriyaning sintetik qiymati.

### Laboratoriya: bitta Service, ikkita holat

```ops run
const c = new ops.k8s.Cluster({ seed: 64, config: { loadBalancer: "203.0.113.10-203.0.113.50" } });
c.app("ingest-api:v1", { startup: 2 });
c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api }
spec:
  replicas: 3
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec: { containers: [{ name: api, image: "ingest-api:v1", ports: [{ name: http, containerPort: 8080 }] }] }
---
apiVersion: v1
kind: Service
metadata: { name: api-np }
spec: { type: NodePort, selector: { app: ingest-api }, ports: [{ port: 80, targetPort: http }] }`);
c.run(15);
c.kubectl("get svc api-np");
c.kubectl("get endpointslices");
c.dns("api-np").print();
```

```text
NAME     TYPE       CLUSTER-IP      EXTERNAL-IP   PORT(S)        AGE
api-np   NodePort   10.43.110.118   <none>        80:30786/TCP   15s
NAME           ADDRESSTYPE   PORTS   ENDPOINTS                       AGE
api-np-79sdl   IPv4          8080    10.42.2.2,10.42.0.2,10.42.1.2   15s
;; search default.svc.cluster.local svc.cluster.local cluster.local  options ndots:5  (nomda 0 ta nuqta)
#   TYPE   QUERY                               RCODE     ANSWER
1   A      api-np.default.svc.cluster.local.   NOERROR   10.43.110.118
2   AAAA   api-np.default.svc.cluster.local.   NOERROR
=> api-np -> 10.43.110.118 (2 ta so'rov)
```

NodePort Service ham ClusterIP, ham `nodePort` oladi, DNS esa NodePort emas, ClusterIP qaytaradi: nom doim ichki manzilga olib boradi.

### Real node: NodePort

Real k3s node'da (Kubernetes 1.37, iptables rejimi) `l64` namespace'ida 2 replikali `ingest-api` (nginx, har pod `hostname` ni javob sifatida beradi), bitta NodePort, bitta LoadBalancer, bitta headless va bitta ExternalName Service yaratildi:

```bash
kubectl -n l64 get svc
```

```text
NAME           TYPE           CLUSTER-IP      EXTERNAL-IP      PORT(S)        AGE
api-headless   ClusterIP      None            <none>           80/TCP         2m12s
api-lb         LoadBalancer   10.43.201.81    192.0.2.2        80:31187/TCP   2m12s
api-nodeport   NodePort       10.43.155.200   <none>           80:31704/TCP   2m12s
db             ExternalName   <none>          db.example.com   <none>         2m12s
```

`api-headless` da `CLUSTER-IP` `None`, `api-nodeport` da `31704` (dynamic band, 30086 dan yuqori), `api-lb` da `EXTERNAL-IP` `192.0.2.2` (node IP'si, ServiceLB berdi), `db` da faqat `EXTERNAL-IP` ustunida nom. NodePort node IP'sida ham, `127.0.0.1` da ham ishlaydi (iptables rejimida `nodeport-addresses` standarti `all`):

```bash
for i in 1 2 3 4; do curl -s --max-time 3 http://192.0.2.2:31704/; done; for i in 1 2; do curl -s --max-time 3 http://127.0.0.1:31704/; done
```

```text
ingest-api-6fdd48f989-784wx
ingest-api-6fdd48f989-5bpml
ingest-api-6fdd48f989-784wx
ingest-api-6fdd48f989-784wx
ingest-api-6fdd48f989-5bpml
ingest-api-6fdd48f989-5bpml
```

Ikki pod'dan javob keldi, ya'ni NodePort ClusterIP bilan bir xil balansirovka qiladi. Qoidalar `iptables-save` da:

```bash
iptables-save -t nat | grep -E "31704|192.0.2.2/32"
```

```text
-A KUBE-NODEPORTS -d 127.0.0.0/8 -p tcp -m comment --comment "l64/api-nodeport:http" -m tcp --dport 31704 -m nfacct --nfacct-name  localhost_nps_accepted_pkts -j KUBE-EXT-6FIEMBPCNV6KUWYX
-A KUBE-NODEPORTS -p tcp -m comment --comment "l64/api-nodeport:http" -m tcp --dport 31704 -j KUBE-EXT-6FIEMBPCNV6KUWYX
-A KUBE-SEP-Z2MNHJ5OI4BMQIBS -s 192.0.2.2/32 -m comment --comment "default/kubernetes:https" -j KUBE-MARK-MASQ
-A KUBE-SERVICES -d 192.0.2.2/32 -p tcp -m comment --comment "l64/api-lb:http loadbalancer IP" -m tcp --dport 80 -j KUBE-EXT-W4E6B5NNM4SSXYZJ
```

Birinchi qator `127.0.0.0/8` uchun alohida (localhost NodePort). Ikkinchisi umumiy: port `31704` bo'yicha `KUBE-EXT-*` ga o'tadi. Oxirgi qatorda `LoadBalancer` IP'si `192.0.2.2:80` `KUBE-SERVICES` zanjirida turibdi, ya'ni `ipMode: VIP` bilan kube-proxy balansirovka qiluvchi IP'ning o'zini ushlab oladi. Uchinchi qator boshqa (`default/kubernetes`) Service'ga tegishli, `grep` uni `192.0.2.2/32` bo'yicha ushladi.

Out of range port rad etiladi:

```bash
kubectl -n l64 apply -f - <<'Y'
apiVersion: v1
kind: Service
metadata: { name: bad-np }
spec: { type: NodePort, selector: { app: ingest-api }, ports: [{ port: 80, nodePort: 8080 }] }
Y
```

```text
The Service "bad-np" is invalid: spec.ports[0].nodePort: Invalid value: 8080: provided port is not in the valid range. The range of valid ports is 30000-32767
```

### Real node: externalTrafficPolicy

`Cluster` siyosatida `KUBE-EXT` zanjiri oddiy: avval masquerade belgisi, keyin `KUBE-SVC`:

```bash
iptables-save -t nat | grep -E "^-A KUBE-EXT-6FIEMBPCNV6KUWYX"
```

```text
-A KUBE-EXT-6FIEMBPCNV6KUWYX -m comment --comment "masquerade traffic for l64/api-nodeport:http external destinations" -j KUBE-MARK-MASQ
-A KUBE-EXT-6FIEMBPCNV6KUWYX -j KUBE-SVC-6FIEMBPCNV6KUWYX
```

`kubectl patch svc api-nodeport -p '{"spec":{"externalTrafficPolicy":"Local"}}'` dan keyin xuddi shu zanjir va yangi `KUBE-SVL` zanjiri:

```bash
iptables-save -t nat | grep -E "^-A (KUBE-EXT|KUBE-SVL)-6FIEMBPCNV6KUWYX"
```

```text
-A KUBE-EXT-6FIEMBPCNV6KUWYX -s 10.42.0.0/16 -m comment --comment "pod traffic for l64/api-nodeport:http external destinations" -j KUBE-SVC-6FIEMBPCNV6KUWYX
-A KUBE-EXT-6FIEMBPCNV6KUWYX -m comment --comment "masquerade LOCAL traffic for l64/api-nodeport:http external destinations" -m addrtype --src-type LOCAL -j KUBE-MARK-MASQ
-A KUBE-EXT-6FIEMBPCNV6KUWYX -m comment --comment "route LOCAL traffic for l64/api-nodeport:http external destinations" -m addrtype --src-type LOCAL -j KUBE-SVC-6FIEMBPCNV6KUWYX
-A KUBE-EXT-6FIEMBPCNV6KUWYX -j KUBE-SVL-6FIEMBPCNV6KUWYX
-A KUBE-SVL-6FIEMBPCNV6KUWYX -m comment --comment "l64/api-nodeport:http -> 10.42.0.154:80" -m statistic --mode random --probability 0.50000000000 -j KUBE-SEP-MQ32SXFKZR2HLFNC
-A KUBE-SVL-6FIEMBPCNV6KUWYX -m comment --comment "l64/api-nodeport:http -> 10.42.0.155:80" -j KUBE-SEP-CNFNFTSORAGW6ZUI
```

Endi masquerade qoidasi faqat `--src-type LOCAL` (shu node'ning o'z manbasi) uchun, qolgan tashqi trafik `KUBE-SVL-*` ga o'tadi va u faqat lokal endpoint'lar orasidan tanlaydi. Pod'lardan kelgan trafik (`-s 10.42.0.0/16`) esa oddiy `KUBE-SVC` zanjiridan o'tadi: `Local` siyosati faqat tashqi trafikka tegishli. Eslatma: bir node'li klasterda bu darsda haqiqiy tashqi mijoz manba IP'sining saqlanishini ko'rsata olmaymiz, chunki barcha so'rovlar node'ning o'zidan kelgan (nginx jurnalida `10.42.0.1`), shuning uchun faqat zanjir tuzilishini ko'rsatdik.

LoadBalancer Service'da `Local` siyosati `healthCheckNodePort` ajratadi. Real node'da (`api-lb` ga siyosatni vaqtincha `Local` qilib):

```bash
kubectl -n l64 patch svc api-lb -p '{"spec":{"externalTrafficPolicy":"Local"}}'; curl -s http://127.0.0.1:$(kubectl -n l64 get svc api-lb -o jsonpath='{.spec.healthCheckNodePort}')/
```

```text
service/api-lb patched
{
	"service": {
		"namespace": "l64",
		"name": "api-lb"
	},
	"localEndpoints": 2,
	"serviceProxyHealthy": true
}
```

Port `32511` NodePort diapazonidan olingan va balansirovka qiluvchi har node'dan shu JSON'ni (yoki HTTP kodini) so'raydi. Pod'i yo'q node'da `localEndpoints` 0 va javob 503 bo'ladi.

### Real node: ServiceLB

k3s'da `LoadBalancer` Service uchun ichki ServiceLB (klipper-lb) controller ishlaydi. U `kube-system` namespace'ida `svclb-<service>-<hash>` DaemonSet yaratadi, har node'da `hostPort` bilan port ochadi va node IP'sini `EXTERNAL-IP` qiladi:

```bash
kubectl -n l64 get events --field-selector involvedObject.name=api-lb; kubectl -n kube-system get ds svclb-api-lb-2fb74f83 -o jsonpath='{.spec.template.spec.containers[0].ports}{"\n"}'
```

```text
LAST SEEN   TYPE     REASON                 OBJECT           MESSAGE
2m13s       Normal   EnsuringLoadBalancer   service/api-lb   Ensuring load balancer
2m13s       Normal   AppliedDaemonSet       service/api-lb   Applied LoadBalancer DaemonSet kube-system/svclb-api-lb-2fb74f83
2m11s       Normal   UpdatedLoadBalancer    service/api-lb   Updated LoadBalancer with new IPs: [] -> [192.0.2.2]
47s         Normal   UpdatedLoadBalancer    service/api-lb   Updated LoadBalancer with new IPs: [192.0.2.2] -> [192.0.2.2]
[{"containerPort":80,"hostPort":80,"name":"lb-tcp-80","protocol":"TCP"}]
```

Voqealar ketma-ketligi controller ishini ochib beradi: `EnsuringLoadBalancer`, DaemonSet qo'llanishi, keyin `[] -> [192.0.2.2]` bilan status yangilanishi. Port `80` node'da `hostPort` sifatida ochiladi, shuning uchun bir node'da ikkita LoadBalancer Service bir portni ishlata olmaydi. ServiceLB bitta node'da to'g'ri ishlaydi, lekin u haqiqiy balansirovka qiluvchi emas: u tashqi IP'ni nazorat qilmaydi va sog'liqni tekshirmaydi.

### Real node: headless va ExternalName

```bash
kubectl -n l64 exec client -- nslookup api-headless.l64.svc.cluster.local | grep -E "^(Name|Address)" | grep -v '#'
kubectl -n l64 exec client -- nslookup db.l64.svc.cluster.local | grep -E "canonical"
kubectl -n l64 exec client -- nslookup api-nodeport.l64.svc.cluster.local | grep -E "^(Name|Address)" | grep -v '#'
```

```text
Address:	10.43.0.10:53
Name:	api-headless.l64.svc.cluster.local
Address: 10.42.0.155
Name:	api-headless.l64.svc.cluster.local
Address: 10.42.0.154
db.l64.svc.cluster.local	canonical name = db.example.com
db.l64.svc.cluster.local	canonical name = db.example.com
Address:	10.43.0.10:53
Name:	api-nodeport.l64.svc.cluster.local
Address: 10.43.155.200
```

`10.43.0.10:53` CoreDNS'ning ClusterIP'si (65-dars). Headless nom ikkita pod IP'sini qaytardi, NodePort Service'ning nomi esa ClusterIP'sini. `db` uchun CNAME `db.example.com` ga yo'naltirdi (ikki marta chunki `busybox nslookup` A va AAAA so'raydi). Endi qoidalar soni:

```bash
iptables-save | grep -c "l64/api-headless"; iptables-save | grep -c "l64/db"; iptables-save | grep -c "l64/api-nodeport"
```

```text
0
0
15
```

Headless va ExternalName uchun nol qoida, NodePort Service uchun 15 qator: ClusterIP zanjirlari, `KUBE-NODEPORTS` va endpoint'lar. Aynan shu "qoida yo'q" faktini bilish diagnostikada foydali: headless Service'ga `curl` ClusterIP orqali emas, pod IP'lariga to'g'ridan-to'g'ri boradi.

### Mashq: NodePort band'lari

Boshlang'ich kod standart diapazon uchun to'g'ri javob beradi, lekin kichik va katta diapazonlarda chegaralarni hisobga olmaydi, `classify` esa har doim `dynamic` qaytaradi. Yo'riqnomaga mos tuzating:

```ops run
type Bands = { staticFrom: number; staticTo: number; dynamicFrom: number; dynamicTo: number };

function nodePortBands(min: number, max: number): Bands {
  const size = max - min + 1;
  // TODO: offset 16 dan kam va 128 dan ko'p bo'lmasin
  const offset = Math.floor(size / 32);
  return { staticFrom: min, staticTo: min + offset - 1, dynamicFrom: min + offset, dynamicTo: max };
}

function classify(port: number, min: number, max: number): "static" | "dynamic" | "invalid" {
  // TODO: diapazondan tashqari "invalid", static bandda "static"
  return "dynamic";
}

console.log(nodePortBands(30000, 32767));
console.log(classify(30090, 30000, 32767), classify(8080, 30000, 32767));
```

```ops test
const eqb = (a: any, b: any) => a.staticFrom === b[0] && a.staticTo === b[1] && a.dynamicFrom === b[2] && a.dynamicTo === b[3];
check("standart 30000-32767: static 30000-30085, dynamic 30086-32767", () => eqb(nodePortBands(30000, 32767), [30000, 30085, 30086, 32767]));
check("kichik diapazon 32567-32767 (201 port): offset 16", () => eqb(nodePortBands(32567, 32767), [32567, 32582, 32583, 32767]));
check("katta diapazon 20000-32767: offset 128 bilan kesiladi", () => eqb(nodePortBands(20000, 32767), [20000, 20127, 20128, 32767]));
check("boshqa diapazon 5000-5999: offset 31", () => eqb(nodePortBands(5000, 5999), [5000, 5030, 5031, 5999]));
check("8080 standart diapazonda invalid", () => classify(8080, 30000, 32767) === "invalid");
check("30085 static, 30086 dynamic", () => classify(30085, 30000, 32767) === "static" && classify(30086, 30000, 32767) === "dynamic");
check("chegaralar: 30000 static, 32767 dynamic, 32768 invalid", () => classify(30000, 30000, 32767) === "static" && classify(32767, 30000, 32767) === "dynamic" && classify(32768, 30000, 32767) === "invalid");
```

## Qachon qo'llamaslik kerak

- **Har servis uchun alohida `LoadBalancer`.** Cloud'da har LoadBalancer alohida balansirovka qiluvchi, alohida IP va oylik to'lov. Ko'p HTTP servis uchun bitta Ingress controller yoki Gateway (66-dars) ostida bitta LoadBalancer yetarli.
- **Productionda `NodePort` ni to'g'ridan-to'g'ri internetga ochish.** Node IP'lari o'zgaradi, port yuqori va tasodifiy, har node'da ochiq, firewall boshqaruvi og'ir. NodePort sinov, ichki tizimlar va LoadBalancer'ning asosi sifatida yaxshi.
- **`externalTrafficPolicy: Local` ni pod'lar bir tekis tarqalmasa qo'yish.** 1 pod'li node va 3 pod'li node teng trafik oladi: yuk teng taqsimlanmaydi. `topologySpreadConstraints` yoki DaemonSet bilan birga ishlating.
- **ExternalName ni TLS yoki `Host`-sezgir ilovalar uchun.** Sertifikat nomi bilan mijoz so'ragan nom mos kelmaydi. Bunday holda tashqi manzil uchun Service + qo'lda yaratilgan EndpointSlice yoki ilova konfiguratsiyasida haqiqiy nom yaxshiroq.
- **Headless Service'ni oddiy ichki chaqiruv uchun.** DNS har safar boshqa tartibda qaytarishi, mijoz keshlashi va bitta pod'ga yopishishi mumkin. Oddiy ichki chaqiruv uchun ClusterIP.
- **ServiceLB yoki `hostPort` ni production balansirovka qiluvchi deb hisoblash.** Sog'liq tekshiruvi va yuqori mavjudlik yo'q. Bare-metal'da MetalLB yoki cloud balansirovka qiluvchi.

## Production'da

Qaysi tur kerakligini tanlash:

1. **Klaster ichi:** ClusterIP.
2. **StatefulSet va per-pod murojaat:** headless Service (59-dars).
3. **Tashqi HTTP(S):** bitta `LoadBalancer` + Ingress yoki Gateway (66-dars).
4. **Tashqi TCP/UDP (Kafka, baza):** `LoadBalancer`, `externalTrafficPolicy` ni ehtiyojga qarab.
5. **Tashqi nomga alias:** `ExternalName`, faqat HTTP'siz va TLS'siz holatlarda.

Tekshirish ro'yxati:

- `EXTERNAL-IP` `<pending>` bo'lsa: `kubectl describe svc <nom>` voqealari va load balancer controller loglarini ko'ring. Cloud'da quota, subnet teglari va IAM huquqlari eng ko'p sabab.
- `Local` siyosatida `healthCheckNodePort` javobini har node'da tekshiring (`curl node:port`). 503 qaytaruvchi node'ga balansirovka qiluvchi trafik yubormasligi kerak.
- Firewall yoki security group NodePort diapazonini (30000-32767) balansirovka qiluvchi manbasi uchun ochiq bo'lishi kerak.
- Source IP kerak bo'lsa: `Local` siyosati yoki balansirovka qiluvchining PROXY protocol'i yoki `X-Forwarded-For` (L7).
- `--nodeport-addresses` ni ichki interfeys bilan cheklang, `kubectl get svc -A | grep NodePort` bilan keraksiz NodePort'larni toping.
- Service o'chirilgandan keyin cloud balansirovka qiluvchi yo'qolganini tekshiring (`load-balancer-cleanup` finalizer'i). k3s'da `svclb-*` DaemonSet'i ham yo'qolishi kerak.

## Xulosa

- Service turlari qatlam: NodePort ClusterIP'ni, LoadBalancer NodePort'ni o'z ichiga oladi. Headless va ExternalName bu zanjirdan tashqarida.
- NodePort diapazoni standart 30000-32767, ikkiga bo'lingan: static band 30000-30085 (qo'lda tanlash), dynamic band 30086-32767 (avtomatik). Diapazondan tashqari port API tomonidan rad etiladi.
- `LoadBalancer` tashqi controller'ni talab qiladi: yo'q bo'lsa `EXTERNAL-IP` `<pending>`. k3s'da ServiceLB `svclb-*` DaemonSet'i bilan node IP'sini beradi.
- `externalTrafficPolicy: Cluster` manba IP'ni yo'qotadi va ikkinchi hop qo'shadi, `Local` manbani saqlaydi, lekin `healthCheckNodePort` va teng joylashtirishni talab qiladi.
- Headless Service uchun kube-proxy qoidasi yo'q, DNS pod IP'larini qaytaradi. ExternalName ham qoidasiz: faqat CNAME, shuning uchun HTTP va TLS'da ehtiyot bo'ling.
