---
n: 63
slug: service
title: "Service: ClusterIP, kube-proxy va EndpointSlice"
summary: "Service barqaror virtual IP va nom beradi, uning ostidagi pod'lar esa o'zgarib turadi. Dars butun yo'lni ochadi: selector bo'yicha EndpointSlice controller yaratadigan EndpointSlice (ready, serving, terminating shartlari, 100 endpoint chegarasi), har node'dagi kube-proxy ularni kuzatib iptables qoidalarini yozishi (KUBE-SERVICES, KUBE-SVC, KUBE-SEP zanjirlari, statistic random ehtimolliklari 1/3, 1/2, DNAT, conntrack), iptables-nft ostida nftables ko'rinishi, nftables va ipvs rejimlari, ClientIP session affinity (recent moduli, 10800 s), readiness va endpoint propagation kechikishi, rolling update paytidagi bir soniyalik xatolar. Real k3s node'da iptables-save, nft va conntrack chiqishlari, EndpointSlice ob'ekti va pod o'chirilganda endpoint holatlari o'lchanadi; laboratoriyada readiness, preStop va selector xatosi mashq qilinadi."
duration: 80
sources:
  - id: k8s-service
    note: "Service API: selector, port va targetPort (nomli port), ClusterIP, headless, sessionAffinity maydonlari"
  - id: k8s-virtual-ips
    note: "Virtual IPs and Service Proxies: iptables, ipvs va nftables rejimlari, minSyncPeriod, session affinity (10800 s), ClusterIP bandlari, traffic policy'lar"
  - id: k8s-endpointslices
    note: "EndpointSlice: endpoint'lar sig'imi (100, flag bilan 1000), ready/serving/terminating shartlari, kubernetes.io/service-name va managed-by label'lari, kube-proxy manbasi"
  - id: kep-3866
    note: "kube-proxy nftables rejimi: zanjirlar va iptables bilan farqi"
quiz:
  - q: "`ingest-api` Service'ining ClusterIP'siga pod'dan `ping` qilinsa javob kelmaydi, lekin `curl http://ingest-api` ishlaydi. Service buzilganmi?"
    options:
      - "Ha: Service'da endpoint yo'q, shuning uchun ICMP so'rovi javobsiz qoladi"
      - "Yo'q: ClusterIP virtual manzil, kube-proxy qoidalari faqat belgilangan port trafigini tutadi"
      - "Ha: kube-proxy ping uchun DNAT qoidasini yozmay qolgan, uni qayta ishga tushirish kerak"
      - "Yo'q: `ping` NodePort va LoadBalancer turidagi Service'larda ishlaydi xolos"
    answer: 1
    explain: "Service IP virtual: node'da uni tutadigan interfeys yo'q, iptables esa `-d <ClusterIP> -p tcp --dport 80` kabi qoidalar bilan faqat belgilangan protokol va port trafigini DNAT qiladi. Shuning uchun ping javobsiz, `curl` ishlaydi. Endpoint yo'q bo'lsa `curl` ham xato berar edi, NetworkPolicy esa bu simptomning sababi emas."
  - q: "Service'da 3 endpoint bor, iptables zanjirida ehtimolliklar 0.333, 0.5 va shartsiz oxirgi qoida. Nega ikkinchi qoidada 0.333 emas, 0.5?"
    options:
      - "kube-proxy ikkinchi endpoint'ga atayin biroz ko'proq trafik beradi"
      - "Bu kube-proxy xatosi: uchala qoidada ehtimollik 0.333 bo'lishi kerak"
      - "0.5 ehtimollik `ready` endpoint'lardan biri band bo'lganda paydo bo'ladi"
      - "Qolgan ikki endpoint'dan biri 1/2 bilan tanlanadi: har biriga 1/3"
    answer: 3
    explain: "Birinchi endpoint 1/3 oladi. Qolgan 2/3 ikkinchi qoidaga o'tadi va uning yarmi (1/3) ikkinchi endpoint'ga ketadi, qolgan 1/3 shartsiz uchinchiga. Umumiy taqsimot teng. Umumiy qoida: i-qoida (0 dan) uchun `1/(n - i)`, oxirgisi shartsiz."
  - q: "Rolling update paytida (readiness probe'lar yaxshi, `maxUnavailable: 0`) har o'chadigan pod uchun bir soniya atrofida `ECONNREFUSED` yoki `ECONNRESET` xatolar ko'rinadi. Eng to'g'ri tuzatish?"
    options:
      - "`preStop` sleep qo'shib, SIGTERM'ni qoidalar yangilanguncha surish"
      - "`sessionAffinity: ClientIP` qo'yib, mijozlarni bitta pod'ga bog'lab qo'yish"
      - "kube-proxy'ni nftables rejimiga o'tkazib, qoida yozish race'ini yo'qotish"
      - "`readinessProbe` davrini kamaytirib, o'chayotgan pod'ni tezroq aniqlash"
    answer: 0
    explain: "Pod o'chirilganda kubelet SIGTERM yuboradi va EndpointSlice controller endpoint'ni `terminating` deb belgilaydi, lekin node'lardagi kube-proxy buni biroz kechroq ko'radi: shu oraliqda yangi ulanishlar allaqachon yopilayotgan pod'ga tushadi. preStop sleep shu oraliqni yopadi. Affinity va rejim o'zgartirish bu race'ni yo'qotmaydi, probe davri esa o'chirishga ta'sir qilmaydi."
  - q: "Ingress controller (bitta pod) orqasidagi Service'da `sessionAffinity: ClientIP` yoqilgan. Barcha foydalanuvchilar trafigi bitta `ingest-api` pod'iga tushmoqda. Sabab?"
    options:
      - "ClientIP affinity bitta endpoint'li Service uchun mo'ljallangan"
      - "kube-proxy affinity uchun cookie ishlatadi, ingress uni o'chiradi"
      - "Hamma ulanishning manba IP'si bitta: ingress controller pod'i"
      - "`timeoutSeconds` 10800 bo'lgani uchun balansirovka o'chadi"
    answer: 2
    explain: "Affinity manba IP bo'yicha ishlaydi (L4). Proxy, NAT yoki ingress ortida barcha mijozlar bitta IP bo'lib ko'rinadi. Cookie asosidagi sticky session L7 proxy'ning (ingress, Gateway) ishi, kube-proxy cookie bilmaydi. Timeout faqat yozuv qancha vaqt eslab qolinishini belgilaydi."
  - q: "`kubectl get endpointslices` da `ingest-api` uchun `ENDPOINTS` ustuni `<unset>`, `curl` esa `connection refused` beradi. Pod'lar `Running`. Birinchi tekshiruv?"
    options:
      - "kube-proxy'ni qayta ishga tushirib, iptables qoidalarini yangidan yozdirish"
      - "Service `selector`i pod label'lariga mosligini solishtirib tekshirish"
      - "CoreDNS jurnalidan `ingest-api` nomi hal bo'layotganini tekshirish"
      - "Node'dagi `iptables` paketini yangilab, eski REJECT qoidasini o'chirish"
    answer: 1
    explain: "Pod label'lari selector'ga mos kelmasa EndpointSlice bo'sh qoladi (`<unset>`), kube-proxy esa bunday Service uchun `has no endpoints` REJECT qoidasi yozadi. Mos pod bor, lekin tayyor bo'lmasa, endpoint ro'yxatda turadi va `ready: false` bo'ladi, shuning uchun `<unset>` aynan selector xatosini ko'rsatadi. DNS bu yerda ishtirok etmaydi."
  - q: "gRPC mijozi bitta uzoq yashovchi HTTP/2 ulanishi bilan ClusterIP'ga ulangan. `ingest-api` 3 dan 6 replikaga kengaytirildi, lekin yangi pod'lar trafik olmayapti. Nega?"
    options:
      - "EndpointSlice controller yangi pod'larni ro'yxatga qo'shishga hali ulgurmagan"
      - "kube-proxy Service ochilganda ko'rgan dastlabki 3 endpoint'ni ishlataveradi"
      - "Yangi pod'larda readiness probe yo'q, shuning uchun ular trafikdan chetda"
      - "Endpoint ulanish ochilganda bir marta tanlanadi, so'rovlar o'sha pod'ga boraveradi"
    answer: 3
    explain: "Service balansirovkasi L4 va ulanish darajasida. Mavjud ulanish conntrack yozuvi bilan eski endpoint'ga bog'langan, qaysi biri bo'lishidan qat'i nazar. Yechim: mijozda bir nechta ulanish (client-side balancing, headless Service va DNS), L7 proxy yoki service mesh. Boshqa variantlarning birortasi shartda ko'rsatilmagan."
  - q: "10 000 ta Service'li klasterda nftables rejimi iptables rejimidan tezroq qoida yozadi va paketni tezroq yo'naltiradi. Asosiy sabab?"
    options:
      - "nftables verdict map (xesh jadval) ishlatadi: kerakli Service bir qadamda topiladi"
      - "nftables paketlarni user space'da parallel oqimlar bilan qayta ishlaydi"
      - "nftables conntrack'siz ishlaydi: DNAT har paket uchun qayta hisoblanadi"
      - "nftables har Service uchun alohida kernel moduli yuklab, navbatni bo'ladi"
    answer: 0
    explain: "iptables zanjiri chiziqli ro'yxat: qoidalar ko'paygan sari paket ko'proq qoidadan o'tadi va katta zanjirni yangilash qimmat. nftables'da bitta `vmap` qidiruvi `(manzil, protokol, port)` kalitiga mos Service zanjirini beradi (KEP dizaynida O(1)). Conntrack va DNAT ikkala rejimda ham ishlatiladi, user space proxy esa eski `userspace` rejimiga xos edi."
task:
  title: "iptables zanjiri: 1/(n-i) ehtimolliklari"
  prompt: |
    kube-proxy iptables rejimida `KUBE-SVC-*` zanjirida endpoint'larni statistic random bilan tanlaydi. Ikki funksiya yozing:

    - `chainProbabilities(n)`: `n` ta endpoint uchun qoidalar ehtimolliklari massivini qaytaradi. i-qoida (0 dan) uchun ehtimollik `1 / (n - i)`, oxirgi qoida shartsiz, shuning uchun uning o'rniga `null` bo'ladi.
    - `effectiveShares(probs)`: zanjir ehtimolliklari (oxirgisi `null`) bo'yicha har endpoint'ning haqiqiy ulushini hisoblaydi. i-endpoint'ga yetish uchun oldingi barcha qoidalar o'tmasligi kerak: `ulush[i] = (1 - p0) * (1 - p1) * ... * p_i`, oxirgi endpoint'da `p = 1` deb olinadi.

    Starter har qoidaga `1 / n` beradi va ulushlarni hisoblamaydi. Testlar `n = 1, 3, 4, 5` uchun ehtimolliklar va tenglikni, hamda qo'lda berilgan noto'g'ri zanjir (`[0.5, 0.5, 0.5, null]`) uchun ulushlarning notekisligini (0.5, 0.25, 0.125, 0.125) tekshiradi.
  lang: ts
  starter: |
    // n ta endpoint uchun zanjir ehtimolliklari: i-qoida 1/(n-i), oxirgisi shartsiz (null).
    function chainProbabilities(n: number): (number | null)[] {
      // TODO: hozir har qoidaga 1/n beriladi, bu teng taqsimot bermaydi
      return Array.from({ length: n }, (_, i) => (i === n - 1 ? null : 1 / n));
    }

    // Zanjir ehtimolliklaridan har endpoint'ning haqiqiy ulushi.
    function effectiveShares(probs: (number | null)[]): number[] {
      // TODO: ulush[i] = (oldingilar o'tmaydi) * p_i
      return probs.map((p) => p ?? 1);
    }

    const probs = chainProbabilities(3);
    console.log(probs.map((p) => (p === null ? "shartsiz" : p.toFixed(4))).join(", "));
    console.log(effectiveShares(probs).map((s) => s.toFixed(4)).join(", "));
  solution: |
    // n ta endpoint uchun zanjir ehtimolliklari: i-qoida 1/(n-i), oxirgisi shartsiz (null).
    function chainProbabilities(n: number): (number | null)[] {
      return Array.from({ length: n }, (_, i) => (i === n - 1 ? null : 1 / (n - i)));
    }

    // Zanjir ehtimolliklaridan har endpoint'ning haqiqiy ulushi.
    function effectiveShares(probs: (number | null)[]): number[] {
      let reach = 1; // oldingi qoidalar o'tmagan bo'lish ehtimoli
      return probs.map((p) => {
        const q = p ?? 1;
        const share = reach * q;
        reach *= 1 - q;
        return share;
      });
    }

    const probs = chainProbabilities(3);
    console.log(probs.map((p) => (p === null ? "shartsiz" : p.toFixed(4))).join(", "));
    console.log(effectiveShares(probs).map((s) => s.toFixed(4)).join(", "));
  solutionNotes: |
    - Qoidalar ketma-ket tekshiriladi va birinchi mos kelgani ishlaydi, shuning uchun i-qoidaga faqat oldingilar "o'tmagan" paketlar yetib keladi. Ularning ulushi `(n - i) / n`, shundan `1 / (n - i)` ni olsak, `1 / n` hosil bo'ladi.
    - `reach` o'zgaruvchisi shu "yetib kelish" ehtimolini yuritadi: har qadamda `reach *= 1 - p`. Oxirgi qoidada `p = 1`, shuning uchun qolgan hamma narsa unga tushadi.
    - Oddiy `1 / n` hamma qoidaga berilsa, oxirgi endpoint'lar kam trafik oladi: `[0.5, 0.5, 0.5, null]` uchun ulushlar 0.5, 0.25, 0.125, 0.125. Real iptables-save'da bu `0.33333333349` kabi ko'rinadi (ehtimollik yadroda butun songa yaxlitlanadi), oxirgi qoidada `statistic` yo'q.
    - Floating point: tenglik testlarida aniq `===` emas, kichik farq bilan solishtiring.
  checklist:
    - "i-qoida uchun ehtimollik 1/(n-i), oxirgisi null"
    - "n = 1 da yagona qoida shartsiz (null)"
    - "Ulush oldingi qoidalar o'tmaslik ehtimoliga ko'paytiriladi"
    - "Oxirgi endpoint'da p = 1 deb olinadi"
    - "Teng taqsimot n = 3, 4, 5 uchun tekshirildi"
---

## Muammo

`ingest-api` uch replikada ishlaydi. `worker` esa uni aniq pod IP'si bilan chaqiradi: kimdir `kubectl get pods -o wide` chiqishidan `10.42.0.19:8080` ni konfiguratsiyaga ko'chirgan. Bir kun `ingest-api` yangilandi va pod'lar qayta yaratildi. Endi `worker` loglarida `ECONNREFUSED 10.42.0.19:8080`. Pod IP'lari efemer (62-dars): pod almashganda manzil ham almashadi.

Service shu muammoni hal qiladi, lekin u yangi savollarni keltiradi, va ular aynan production'da chiqadi:

- Service'ning IP'si bor, lekin `ping` javob bermaydi. Bu IP qayerda yashaydi?
- Rolling update vaqtida, hamma probe'lar yaxshi bo'lsa ham, har o'chgan pod uchun bir soniyalik `ECONNRESET` xatolar bor. Endpoint ro'yxati qachon va qanday yangilanadi?
- `curl` Service'ga `connection refused` beradi, pod'lar `Running`.
- Trafik pod'lar orasida teng bo'linmayapti yoki, aksincha, hamma narsa bitta pod'ga tushyapti.
- Replikalarni 3 dan 6 ga oshirdingiz, lekin yangi pod'lar trafik olmayapti.

Bularning hammasi Service ichida nima bor ekanini bilishga bog'liq: EndpointSlice nima, kube-proxy node'da aynan nimani yozadi va qachon. Dars shu zanjirni boshidan oxirigacha ochadi, real node'dagi qoidalar bilan.

## Asosiy g'oya

### Service nima

Service uch narsani beradi: barqaror virtual IP (ClusterIP), barqaror DNS nomi (65-dars) va pod'larni tanlash uchun `selector`. Mini manifest:

```yaml
apiVersion: v1
kind: Service
metadata: { name: ingest-api }
spec:
  selector: { app: ingest-api }
  ports:
  - name: http
    port: 80          # Service'ning porti
    targetPort: http  # pod'dagi port: raqam yoki containerPort nomi
```

`port` mijoz ko'radigan port, `targetPort` esa trafik pod'ning qaysi portiga boradi. `targetPort` nom bo'lishi mumkin: shunda har pod'ning o'z `containerPort` raqami ishlatiladi va port raqamini o'zgartirish Service'ni buzmaydi. Muhim: Service pod'lar bilan emas, **selector** orqali bog'lanadi. Selector'ga mos pod'lar ro'yxatini yurgizish Service'ning o'zi emas, alohida mexanizmning ishi.

### Uch qatlam

```mermaid
flowchart LR
  A["Service + Pod (API server)"] --> B["EndpointSlice controller"]
  B --> C["EndpointSlice (API server)"]
  C --> D["kube-proxy (har node'da)"]
  D --> E["iptables / nftables qoidalari"]
  F["Mijoz pod: ClusterIP:80"] --> E
  E -->|"DNAT"| G["Pod IP:targetPort"]
```

1. **Control plane.** kube-controller-manager ichidagi EndpointSlice controller Service'ning selector'iga mos pod'larni kuzatadi va ular uchun `EndpointSlice` obyektini yozadi.
2. **Har node'da kube-proxy.** U Service va EndpointSlice'larni API server orqali kuzatadi (watch) va node'ning yadro tarmoq qoidalarini ularga moslab turadi.
3. **Data plane.** Mijoz paketi ClusterIP'ga yuborilganda yadro qoidalari manzilni tanlangan pod IP'siga almashtiradi (DNAT). kube-proxy paketning o'zini ko'rmaydi: u faqat qoidalarni yozadi. Shu sababli "proxy" nomi chalg'itadi, u hozirgi rejimlarda konfigurator.

Nega DNS'ning o'zi yetmaydi, ya'ni nega pod IP'lari ro'yxati DNS A yozuvlarida bermaymiz? Hujjat uch sabab beradi: DNS'ni TTL'ga rioya qilmasdan keshlaydigan implementatsiyalar ko'p, ba'zi ilovalar nomni bir marta hal qilib abadiy eslab qoladi, past TTL esa DNS'ga katta yuk tushiradi. Virtual IP shu muammolarni chetlab o'tadi: IP o'zgarmaydi, ro'yxat esa yadro qoidalarida yangilanadi. (Headless Service bunga alohida tanlov, 64-dars.)

### ClusterIP aslida nima

ClusterIP kube-apiserver'ning `--service-cluster-ip-range` diapazonidan beriladi (bu klasterda `10.43.0.0/16`). Pod IP'dan farqi: bu manzilni hech qaysi interfeys tutmaydi, uni hech kim "egallamagan". Realda tekshiramiz: node'da ClusterIP uchun marshrut so'ralsa, paket default gateway'ga ketadi (yani agar iptables DNAT qilmasa, paket klasterdan chiqib ketar edi). Shu sababli ping ishlamaydi: qoidalar faqat `TCP/UDP manzil:port` ga mos keladi.

Diapazon ikki bandga bo'linadi (hujjat): formula `min(max(16, cidrSize / 16), 256)`. `/16` uchun pastki band 256 ta manzil. Dinamik ajratish yuqori banddan qilinadi, pastki bandni qo'lda belgilangan manzillar uchun saqlaydi. Bu klasterda `kubernetes` (10.43.0.1) va `kube-dns` (10.43.0.10) pastki bandda, yangi Service'lar esa yuqorida (10.43.31.196, 10.43.161.47 kabi).

## Chuqurroq: EndpointSlice va kube-proxy

### EndpointSlice tuzilishi

Real obyekt (`kubectl get endpointslice ... -o json`, birinchi endpoint qoldirilgan):

```bash
kubectl -n l63 get endpointslice -l kubernetes.io/service-name=ingest-api -o json | jq '.items[0] | {addressType, endpoints: [.endpoints[0]], ports}'
```

```text
{
  "addressType": "IPv4",
  "endpoints": [
    {
      "addresses": [
        "10.42.0.73"
      ],
      "conditions": {
        "ready": true,
        "serving": true,
        "terminating": false
      },
      "nodeName": "vm",
      "targetRef": {
        "kind": "Pod",
        "name": "ingest-api-647b59f999-g5c4h",
        "namespace": "l63",
        "uid": "08b3a25c-b6fa-4969-92f2-6f17ff1b9f72"
      }
    }
  ],
  "ports": [
    {
      "name": "http",
      "port": 80,
      "protocol": "TCP"
    }
  ]
}
```

Asosiy maydonlar:

- `addresses` va `targetRef`: endpoint'ning IP'si va qaysi pod ekani. Odatda endpoint pod, lekin hujjat ixtiyoriy IP bo'lishi mumkinligini ham aytadi.
- `conditions` uch xil: `serving` (pod'ning `Ready` sharti: javob berishi mumkin), `terminating` (pod'ga o'chirish buyrug'i berilgan, deletion timestamp qo'yilgan), `ready` (hujjatga ko'ra `serving` va `terminating` emasligining qisqa ifodasi: `serving && !terminating`; `publishNotReadyAddresses: true` bo'lsa doim `true`). Oddiy trafik faqat `ready` endpoint'larga boradi.
- `nodeName`, `zone`: topologiya ma'lumoti, `trafficDistribution` kabi sozlamalar shunga tayanadi.
- `ports`: bitta slice ichidagi hamma endpoint'ga tegishli. Nomli `targetPort` turli pod'larda turli raqamga aylansa, ular turli slice'larga tushadi.

Slice sig'imi: default'da bitta EndpointSlice 100 tagacha endpoint saqlaydi (`kube-controller-manager --max-endpoints-per-slice`, eng ko'pi 1000). 1000 pod'li Service eski Endpoints obyektida bitta katta yozuv edi: bitta pod o'zgarsa butun yozuv hamma node'ga yuborilar edi. Slice'larda faqat o'zgargan 100 talik bo'lak yuboriladi. Boshqa label'lar: `kubernetes.io/service-name` (Service'ga bog'laydi), `endpointslice.kubernetes.io/managed-by` (kim boshqaradi). Eski `Endpoints` API 1.33'dan deprecated; yangi kodda EndpointSlice ishlating.

### Pod hayotidagi hodisalar va kechikish

Endpoint ro'yxatining yangilanishi bir zanjirda ketma-ket amallardan iborat va har biri o'z kechikishini qo'shadi:

1. Kubelet probe'ni bajaradi va pod'ning `Ready` shartini yangilaydi (probe davri: 54-dars).
2. EndpointSlice controller o'zgarishni watch orqali oladi va slice'ni yangilaydi.
3. Har node'dagi kube-proxy slice o'zgarishini oladi.
4. kube-proxy qoidalarni yadroga yozadi. iptables rejimida yozish `minSyncPeriod` bilan cheklangan (default `1s`): ketma-ket o'zgarishlar bitta yangilashga birlashtiriladi.

Pod o'chirilganda esa ikki parallel yo'l bor, va xatolarning asosiy manbai shu:

```mermaid
sequenceDiagram
  participant API as API server
  participant K as kubelet
  participant EC as EndpointSlice controller
  participant KP as kube-proxy (har node)
  participant C as Mijoz
  API->>K: pod deletionTimestamp
  API->>EC: pod deletionTimestamp
  par kubelet yo'li
    K->>K: preStop, keyin SIGTERM
  and endpoint yo'li
    EC->>API: endpoint terminating, ready=false
    API->>KP: slice o'zgardi
    KP->>KP: qoidani olib tashlaydi
  end
  C->>KP: yangi ulanish (qoida hali bor bo'lsa)
```

Kubelet SIGTERM yuborgan va ilova to'xtay boshlagan paytda boshqa node'lardagi kube-proxy hali eski qoidalarni saqlashi mumkin: shu oraliqda kelgan yangi ulanishlar yopilayotgan pod'ga tushadi (`ECONNREFUSED`, `ECONNRESET`). Davo oddiy: `preStop` ichida pod to'xtashidan oldin kutish (55-dars). Laboratoriya modelida bu kechikish 1 s deb olingan (`kube-proxy endpoint o'zgarishini 1 s kech ko'radi`), real klasterda u bir necha yuz millisekunddan bir necha soniyagacha o'zgaradi va klaster yukiga bog'liq.

Pod `terminating` bo'lganda ham `serving` bo'lib turishi mumkin (preStop paytida ilova hali ishlayapti). Agar Service'da boshqa ready endpoint qolmagan bo'lsa, EndpointSlice hujjatiga ko'ra proxy `serving` va `terminating` endpoint'larga ham yuborishi mumkin: bu rolling update'da trafik yo'qolishining oldini oladi (kube-proxy'da bu ProxyTerminatingEndpoints xususiyati, 1.28'dan stable; laboratoriya modeli ham shunday qiladi).

### kube-proxy iptables rejimi

Rejimlar uchta (Linux'da): `iptables`, `ipvs`, `nftables`. Rejim `--proxy-mode` yoki konfiguratsiyaning `mode` maydonida beriladi. Hujjatga ko'ra hozirgi versiyada default `iptables`, kelajakda `nftables` ga o'zgaradi, shuning uchun rejimni konfiguratsiyada aniq yozib qo'yish tavsiya etiladi. k3s'da kube-proxy alohida jarayon emas, `k3s server` ichida ishlaydi.

Haqiqiy qoidalar. `l63` namespace'dagi `ingest-api` (3 pod) uchun `nat` jadvali (`-m comment` qismlari o'qish uchun olib tashlangan):

```bash
iptables-save -t nat | grep "l63/ingest-api" | sed 's/ -m comment --comment "[^"]*"//'
```

```text
-A KUBE-SEP-FDI3IANUVVWABRDP -p tcp -m tcp -j DNAT --to-destination 10.42.0.73:80
-A KUBE-SEP-OAIKNL3CS2QM42TY -p tcp -m tcp -j DNAT --to-destination 10.42.0.76:80
-A KUBE-SEP-WYHJKY32LG7BZ7MD -p tcp -m tcp -j DNAT --to-destination 10.42.0.74:80
-A KUBE-SERVICES -d 10.43.31.196/32 -p tcp -m tcp --dport 80 -j KUBE-SVC-UT6GFOCHEHV52J3T
-A KUBE-SVC-UT6GFOCHEHV52J3T -m statistic --mode random --probability 0.33333333349 -j KUBE-SEP-FDI3IANUVVWABRDP
-A KUBE-SVC-UT6GFOCHEHV52J3T -m statistic --mode random --probability 0.50000000000 -j KUBE-SEP-WYHJKY32LG7BZ7MD
-A KUBE-SVC-UT6GFOCHEHV52J3T -j KUBE-SEP-OAIKNL3CS2QM42TY
```

Paket yo'li (`PREROUTING` va `OUTPUT` zanjirlari `KUBE-SERVICES` ga o'tadi, ya'ni pod'dan kelgan trafik ham, node'ning o'z jarayonlaridan chiqqan trafik ham):

- `KUBE-SERVICES`: har Service uchun bitta qoida. U manzil (`10.43.31.196`), protokol va portga qarab Service'ning o'z zanjiriga `KUBE-SVC-xxx` ga o'tadi. Service'lar ko'p bo'lsa bu zanjir uzun, paket qoidalarni ketma-ket tekshiradi.
- `KUBE-SVC-xxx`: endpoint tanlash. Qoidalar ketma-ket: birinchisi `--probability 0.33333333349` bilan ishlaydi (1/3), ishlamasa ikkinchisi (1/2), ishlamasa oxirgisi shartsiz. Natija: har bir endpoint 1/3. Mashq aynan shu formulani (i-qoida uchun `1/(n-i)`) hisoblaydi. Ehtimollik yadroda butun songa yaxlitlanib saqlangani uchun `0.33333333349` ko'rinishida chiqadi.
- `KUBE-SEP-xxx`: bitta endpoint (Service endpoint) uchun zanjir; oxirida `DNAT --to-destination podIP:port`. Bu zanjirda yana bir qoida bor: manba endpoint'ning o'zi bo'lsa `KUBE-MARK-MASQ`. U hairpin holati uchun: pod o'z Service'iga murojaat qilsa va tanlov o'ziga tushsa, javob to'g'ridan-to'g'ri qaytib chalkashmasligi uchun manba ham almashtiriladi.

`KUBE-MARK-MASQ` paketni belgilaydi (mark `0x4000`), `KUBE-POSTROUTING` esa belgili paketlarni masquerade qiladi. Real qoidalar:

```text
-A KUBE-MARK-MASQ -j MARK --set-xmark 0x4000/0x4000
-A KUBE-POSTROUTING -m mark ! --mark 0x4000/0x4000 -j RETURN
-A KUBE-POSTROUTING -j MARK --set-xmark 0x4000/0x0
```

Shu uchun `KUBE-SVC` ichida birinchi qoida `! -s 10.42.0.0/16 -d <ClusterIP> ... -j KUBE-MARK-MASQ`: manbasi pod diapazonidan tashqarida bo'lgan trafik (masalan node'ning o'zi) masquerade qilinadi, pod'dan kelgan trafik esa manbasi bilan yetib boradi.

### DNAT va conntrack

DNAT qarori faqat ulanishning birinchi paketida (`SYN`) qabul qilinadi. Yadro natijani conntrack jadvaliga yozadi, qolgan paketlar va javoblar shu yozuv bo'yicha avtomatik almashtiriladi. Real yozuv (bu node'da `/proc/net/nf_conntrack`):

```bash
grep "dst=10.43.31.196" /proc/net/nf_conntrack | head -1 | cut -c1-200
```

```text
ipv4     2 tcp      6 118 TIME_WAIT src=10.42.0.75 dst=10.43.31.196 sport=39034 dport=80 src=10.42.0.73 dst=10.42.0.75 sport=80 dport=39034 [ASSURED] mark=0 zone=0 use=2
```

Yozuvning chap yarmi "original" yo'nalish (mijoz `10.42.0.75` Service IP'ga `10.43.31.196:80` yubordi), o'ng yarmi "javob" yo'nalishi (javob `10.42.0.73`, ya'ni tanlangan pod'dan keladi). Bu yerda ikki muhim oqibat bor:

- Tanlov **ulanish bo'yicha**, so'rov bo'yicha emas. HTTP keep-alive yoki gRPC (HTTP/2) bilan bitta ulanish ichidagi barcha so'rovlar bir pod'ga ketadi. Node.js `http.Agent({ keepAlive: true })` bilan ulanishlar kamchilik bo'lsa, yuk teng bo'linmaydi. Replikani oshirsangiz ham, mavjud ulanishlar eski pod'larga yopishib qoladi, trafik faqat yangi ulanishlar bilan yangi pod'larga o'ta boshlaydi.
- Endpoint olib tashlanganda yangi ulanishlar unga bormaydi, lekin mavjud yozuvlar (yoki ularning keyingi paketlari) o'chirilgan pod'ga yetishda davom etishi mumkin. Pod to'xtagach ulanish uziladi.

### nftables va ipvs

iptables rejimida `KUBE-SERVICES` oddiy ro'yxat, ya'ni paket tegishli qoidani topgunicha ko'p qoidadan o'tadi va kube-proxy ko'p Service'li klasterda katta zanjirni yangilashi uzoq davom etadi. Yangiroq `nftables` rejimi (alpha 1.29, beta 1.31, GA 1.33, KEP-3866) shu muammoni hal qiladi. KEP dizaynida Service topish bitta verdict map orqali: kalit `(manzil, protokol, port)`, qiymat Service zanjiri, bu qidiruv deyarli O(1) deb ta'riflanadi. Endpoint tanlash `numgen random mod N vmap { ... }` bilan. nftables rejimi kernel 5.13 va undan yuqorini talab qiladi. Iptables'dan o'tishda hujjat ba'zi farqlarni ogohlantiradi: NodePort default'da faqat node'ning asosiy IP'sida ochiladi (`--nodeport-addresses primary`), kube-proxy firewall'ni NodePort uchun ochmaydi, `127.0.0.1` NodePort alohida feature gate talab qiladi.

`ipvs` rejimi (kernel IPVS xesh jadvali, bir nechta algoritm: `rr`, `lc`, `sh` va boshqalar) hujjatda deprecated deb belgilangan: 1.35'dan deprecated, 1.40'dan default'da o'chiriladi (`KubeProxyIPVS` feature gate bilan qayta yoqiladi), 1.43'da butunlay olib tashlanadi. Hujjat sababini ham aytadi: IPVS API Service semantikasiga to'liq mos kelmadi va `nftables` unga almashtirish sifatida tavsiya etiladi.

Qiziq real holat: bu node'da `iptables` ning backend'i `nf_tables` (`iptables v1.8.10 (nf_tables)`), ya'ni iptables buyruqlari yadroda nftables qoidalarini yaratadi. `nft` bilan o'sha zanjirni ko'rsak:

```bash
nft list chain ip nat KUBE-SVC-UT6GFOCHEHV52J3T | sed -n 3,9p
```

```text
	chain KUBE-SVC-UT6GFOCHEHV52J3T {
		ip saddr != 10.42.0.0/16 ip daddr 10.43.31.196 ip protocol tcp  tcp dport 80 counter packets 0 bytes 0 jump KUBE-MARK-MASQ
		 meta random & 2147483647 < 715827883 counter packets 12 bytes 720 jump KUBE-SEP-FDI3IANUVVWABRDP
		 meta random & 2147483647 < 1073741824 counter packets 13 bytes 780 jump KUBE-SEP-WYHJKY32LG7BZ7MD
		 counter packets 6 bytes 360 jump KUBE-SEP-OAIKNL3CS2QM42TY
	}
}
```

`statistic --probability` yadroda `meta random & 2147483647 < N` ga aylangan: random 31 bitli songa maska qo'yiladi va `N` bilan solishtiriladi. `715827883` soni `2^31 / 3` ga yaxlitlangan qiymat, `1073741824` esa aynan `2^31 / 2`. Hisoblagichlar (`packets 12`, `13`, `6`) 30 ta `wget` so'rovidan keyingi taqsimotni ko'rsatadi: bu tasodifiy tanlov, aniq 10/10/10 emas. Bu zanjir hali ham iptables-nft qoidalari (chiziqli ro'yxat), kube-proxy'ning `nftables` rejimidagi `table ip kube-proxy` emas.

### Session affinity

`spec.sessionAffinity: ClientIP` bir mijoz IP'sidan kelgan ulanishlarni bir endpoint'ga bog'laydi. Timeout `spec.sessionAffinityConfig.clientIP.timeoutSeconds`, default 10800 (3 soat). iptables rejimida bu yadro `recent` moduli bilan amalga oshadi. Real qoidalar (`patch` dan keyin):

```bash
kubectl -n l63 patch svc ingest-api -p '{"spec":{"sessionAffinity":"ClientIP"}}'
iptables-save -t nat | grep -- "-A KUBE-SVC" | grep recent | sed 's/ -m comment --comment "[^"]*"//' | head -2
iptables-save -t nat | grep -- "-A KUBE-SEP.*recent --set" | sed 's/ -m comment --comment "[^"]*"//' | head -1
```

```text
-A KUBE-SVC-UT6GFOCHEHV52J3T -m recent --rcheck --seconds 10800 --reap --name KUBE-SEP-FDI3IANUVVWABRDP --mask 255.255.255.255 --rsource -j KUBE-SEP-FDI3IANUVVWABRDP
-A KUBE-SVC-UT6GFOCHEHV52J3T -m recent --rcheck --seconds 10800 --reap --name KUBE-SEP-WYHJKY32LG7BZ7MD --mask 255.255.255.255 --rsource -j KUBE-SEP-WYHJKY32LG7BZ7MD
-A KUBE-SEP-FDI3IANUVVWABRDP -p tcp -m recent --set --name KUBE-SEP-FDI3IANUVVWABRDP --mask 255.255.255.255 --rsource -m tcp -j DNAT --to-destination 10.42.0.73:80
```

Mantiq: har endpoint'ning o'z "recent" ro'yxati bor (nomi `KUBE-SEP-xxx`). `KUBE-SVC` zanjirida tasodifiy tanlovdan **oldin** har endpoint uchun `--rcheck` qoidalari turadi: manba IP shu endpoint'ning ro'yxatida (10800 s ichida) bo'lsa, to'g'ri o'sha endpoint'ga o'tadi. `KUBE-SEP` zanjiri esa DNAT qilishdan oldin manba IP'ni `--set` bilan o'z ro'yxatiga yozadi. Birinchi so'rov tasodifiy tanlanadi, qolganlari ro'yxat bo'yicha. Natija 30 ta so'rovdan: avval tasodifiy (12/6/12), affinity'dan keyin 30/30 bitta pod.

Cheklovlar: affinity manba IP bo'yicha, ya'ni L4. Mijozlar NAT, proxy yoki ingress controller ortida bo'lsa hammasi bitta IP bo'lib ko'rinadi va bitta pod'ga tushadi (quiz). Cookie asosida "sticky session" L7 proxy'ning vazifasi (66-dars). Endpoint olib tashlansa, uning `recent` yozuvi yo'qoladi va mijoz boshqa endpoint'ga o'tadi, ya'ni affinity kafolat emas.

## Misol: laboratoriya va real node

### Readiness va endpoint'lar

Laboratoriyada `ingest-api` ilovasi birinchi 10 soniya tayyor emas (`ready` funksiyasi). EndpointSlice endpoint'lari dastlab `ready: false`, Service trafigi esa `refused` bo'ladi.

```ops run
const c = new ops.k8s.Cluster({ seed: 63 });
c.app("ingest-api:v1", { startup: 3, ready: (t) => t > 10 });
c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api }
spec:
  replicas: 3
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec:
      containers:
      - name: api
        image: ingest-api:v1
        ports: [{ name: http, containerPort: 8080 }]
        readinessProbe: { httpGet: { path: /ready, port: http }, periodSeconds: 1 }
---
apiVersion: v1
kind: Service
metadata: { name: ingest-api }
spec: { selector: { app: ingest-api }, ports: [{ name: http, port: 80, targetPort: http }] }`);
c.traffic({ service: "ingest-api", rps: 30 });
c.run(5);
const cond = () => c.get("EndpointSlice")[0].endpoints.map((e: any) => `${e.addresses[0]} ready=${e.conditions.ready}`).join(" | ");
console.log("5 s:  ", cond());
c.run(15);
console.log("20 s: ", cond());
c.trafficReport({ every: 5 });
```

```text
5 s:   10.42.1.2 ready=false | 10.42.2.2 ready=false | 10.42.0.2 ready=false
20 s:  10.42.1.2 ready=true | 10.42.2.2 ready=true | 10.42.0.2 ready=true
TIME   RPS   REQUESTS   OK   ERRORS   ERR%   REFUSED   TIMEOUT   5XX   P50     P99    ENDPOINTS
0s     30    150        0    150      100%   150       0         0     -       -      0
5s     30    150        0    150      100%   150       0         0     -       -      0
10s    30    150        0    150      100%   150       0         0     -       -      0
15s    30    150        60   90       60%    90        0         0     3.5ms   23ms   0
```

Pod'lar mavjud va endpoint'lar slice'da turibdi, lekin `ready=false` bo'lgani uchun kube-proxy ularni qoidalarga qo'shmaydi: `ENDPOINTS` ustuni 0, hamma so'rov `REFUSED`. Aynan shu readiness probe'ning vazifasi: ilova tayyor bo'lmaguncha trafik olmasligi. Bu qiymat modelda chiqqan va real kube-proxy kechikishi bilan bir xil emas (modelda 1 s). `15s` qatorida 60% so'rov o'tdi: endpoint'lar 10-soniyadan keyin tayyor bo'ldi va kube-proxy ularni 1 s kechikish bilan ko'rdi.

Real klasterda xuddi shu holat: `ready: false` endpoint'lar `iptables-save`da DNAT qoidasiga ega bo'lmaydi.

### Rolling update va preStop

Bir xil Deployment'ni (4 replika, `maxSurge: 1`, `maxUnavailable: 0`) `preStop` sleep'siz va u bilan yangilaymiz, 50 rps trafik ostida:

```ops run
function rollout(preStop: boolean) {
  const c = new ops.k8s.Cluster({ seed: 2 });
  c.app("ingest-api:v1", { startup: 2 }).app("ingest-api:v2", { startup: 4 });
  c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api }
spec:
  replicas: 4
  selector: { matchLabels: { app: ingest-api } }
  strategy: { type: RollingUpdate, rollingUpdate: { maxSurge: 1, maxUnavailable: 0 } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec:
      terminationGracePeriodSeconds: 30
      containers:
      - name: api
        image: ingest-api:v1
        ports: [{ containerPort: 8080 }]
        readinessProbe: { httpGet: { path: /, port: 8080 }, periodSeconds: 1 }
${preStop ? "        lifecycle: { preStop: { sleep: { seconds: 5 } } }" : ""}`);
  c.apply(`apiVersion: v1
kind: Service
metadata: { name: ingest-api }
spec: { selector: { app: ingest-api }, ports: [{ port: 80, targetPort: 8080 }] }`);
  c.run(30);
  c.traffic({ service: "ingest-api", rps: 50 });
  c.setImage("ingest-api", "api", "ingest-api:v2");
  c.kubectl("rollout status deployment/ingest-api", { quiet: true });
  c.run(10);
  const rows = c.metrics.traffic;
  const err = rows.reduce((a, r) => a + r.errors, 0);
  const req = rows.reduce((a, r) => a + r.rps, 0);
  console.log(`preStop=${preStop}: ${Math.round(err)} xato / ${req} so'rov, xato bo'lgan soniyalar: ${rows.filter((r) => r.errors > 0).length}`);
}
rollout(false);
rollout(true);
```

```text
preStop=false: 40 xato / 2850 so'rov, xato bo'lgan soniyalar: 4
preStop=true: 0 xato / 2850 so'rov, xato bo'lgan soniyalar: 0
```

Modelda har o'chgan pod uchun bir soniya xato bor: 4 pod, 4 soniya. `preStop` 5 soniya pod'ni "terminating" holatda ushlab turadi, shu vaqtda kube-proxy qoidani olib tashlab ulguradi va yangi ulanishlar pod'ga kelmaydi. Raqamlar model natijasi: real klasterda kechikish 1 s emas, uning yuki va kube-proxy sozlamalari ta'sir qiladi. Kechikishni o'zgartirib tekshirish mumkin: `config: { endpointPropagation: 3 }` bilan klaster yaratilsa, shu model preStop'siz 130 xato (12 soniya), 2 soniyalik preStop bilan hali ham 40 xato beradi: preStop kechikishdan uzunroq bo'lishi kerak.

### Selector xatosi

Service selector'ida bitta harf xato (`ingest-apii`). Pod'lar `Running`, Service esa bo'sh:

```ops run
const c = new ops.k8s.Cluster({ seed: 63 });
c.app("ingest-api:v1", { startup: 2 });
c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api }
spec:
  replicas: 3
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec: { containers: [{ name: api, image: "ingest-api:v1", ports: [{ containerPort: 8080 }] }] }
---
apiVersion: v1
kind: Service
metadata: { name: ingest-api }
spec: { selector: { app: ingest-apii }, ports: [{ port: 80, targetPort: 8080 }] }`);
c.run(20);
c.traffic({ service: "ingest-api", rps: 20 });
c.run(5);
c.kubectl("get pods");
c.kubectl("get endpointslices");
c.patch("svc", "ingest-api", { spec: { selector: { app: "ingest-api" } } });
c.run(10);
c.trafficReport({ every: 5, from: 20 });
```

```text
NAME                          READY   STATUS    RESTARTS   AGE
ingest-api-58bf6bcf78-2vrwp   1/1     Running   0          25s
ingest-api-58bf6bcf78-n4fld   1/1     Running   0          25s
ingest-api-58bf6bcf78-xbl9g   1/1     Running   0          25s
NAME               ADDRESSTYPE   PORTS   ENDPOINTS   AGE
ingest-api-g4ngg   IPv4          8080    <unset>     25s
TIME   RPS   REQUESTS   OK    ERRORS   ERR%   REFUSED   TIMEOUT   5XX   P50     P99    ENDPOINTS
20s    20    100        0     100      100%   100       0         0     -       -      0
25s    20    100        80    20       20%    20        0         0     3.5ms   23ms   0
30s    20    100        100   0        0%     0         0         0     3.5ms   23ms   3
```

`<unset>` aynan shu holatning belgisi: selector hech qaysi pod'ga mos kelmaydi. Pod'lar sog'lom, shuning uchun `kubectl get pods` hech narsa ko'rsatmaydi. `patch` dan keyin kube-proxy hali eski (bo'sh) ko'rinishda ishlaydi: 25 s oynasining 20% so'rovi (bir soniya) hali rad etiladi, 30 s oynasida xato yo'q va `ENDPOINTS` 3. Real kube-proxy bunday Service uchun `has no endpoints` REJECT qoidasini yozadi (quyida).

### Real node: Service va endpoint'lar

Real klasterda (k3s) shu `ingest-api`, 3 replika, `nginx:alpine` (har pod `hostname` ni indeks sahifasiga yozadi, shu bilan javobni pod'ga bog'laymiz):

```bash
kubectl -n l63 get svc,endpointslices -o wide
```

```text
NAME                 TYPE        CLUSTER-IP     EXTERNAL-IP   PORT(S)   AGE   SELECTOR
service/ingest-api   ClusterIP   10.43.31.196   <none>        80/TCP    4s    app=ingest-api

NAME                                              ADDRESSTYPE   PORTS   ENDPOINTS                          AGE
endpointslice.discovery.k8s.io/ingest-api-bzqtw   IPv4          80      10.42.0.73,10.42.0.74,10.42.0.76   4s
```

ClusterIP `10.43.31.196`, `PORTS` 80, endpoint'lar uchta pod IP'si. `ingest-api-bzqtw` slice nomi `generateName` dan: `<service>-<tasodifiy>`.

ClusterIP node'da hech qaysi interfeysga tegishli emas, `ping` ham shuning uchun ishlamaydi:

```bash
kubectl -n l63 exec client -- ping -c1 -W1 10.43.31.196 | tail -2
kubectl -n l62 exec hostnet -- ip route get 10.43.31.196 | head -1
```

```text
--- 10.43.31.196 ping statistics ---
1 packets transmitted, 0 packets received, 100% packet loss
10.43.31.196 via 192.0.2.1 dev eth0  src 192.0.2.2 
```

Node uchun `10.43.31.196` oddiy tashqi manzil: default gateway `192.0.2.1` orqali ketadi. Paketni to'xtatib DNAT qiladigan narsa faqat iptables qoidalari. `curl` ishlaydi, chunki `KUBE-SERVICES` TCP/80 paketini ushlaydi.

Taqsimot: 30 ta so'rov, `client` pod'idan:

```bash
kubectl -n l63 exec client -- sh -c 'for i in $(seq 30); do wget -qO- -T2 http://ingest-api; done' | sort | uniq -c
```

```text
     12 ingest-api-647b59f999-g5c4h
      6 ingest-api-647b59f999-hmf8f
     12 ingest-api-647b59f999-hs7kq
```

12/6/12: teng emas. Har so'rov mustaqil `random`, 30 ta tanlovda 1/3 ehtimolli tanlov tez-tez 10 dan ancha chetga chiqadi. "Teng taqsimot" katta sonda o'rtacha ma'noda. Affinity yoqilganda (yuqoridagi `patch`) xuddi shu 30 so'rov:

```text
     30 ingest-api-647b59f999-g5c4h
```

Endi endpoint'siz Service. Selector'i xato `broken` Service'i yaratildi. `kube-proxy` filter jadvaliga REJECT qoidasini yozadi, node'dan murojaat:

```bash
iptables-save -t filter | grep "l63/broken" | sed 's/ -m comment --comment "[^"]*"//'
curl -sS -m3 http://$BROKEN_IP/ 2>&1 | head -1
```

```text
-A KUBE-SERVICES -d 10.43.106.148/32 -p tcp -m tcp --dport 80 -j REJECT --reject-with icmp-port-unreachable
curl: (7) Failed to connect to 10.43.106.148 port 80 after 0 ms: Couldn't connect to server
```

Paket DNAT'ga ham yetmaydi: `icmp-port-unreachable` bilan darhol rad etiladi (`connection refused`, timeout emas). Bu klasterda REJECT'ni node'ning o'zidan sinab ko'rdik. Pod'dan olingan so'rov bu yerda boshqacha yurdi: k3s o'rnatadigan kube-router NetworkPolicy zanjiri (`KUBE-ROUTER-FORWARD`) pod trafigini `KUBE-SERVICES` dan oldin qabul qiladi, shuning uchun REJECT'ning o'rniga paket default marshrut bo'yicha tashqariga chiqib ketdi. Standart kubeadm klasterida bunday emas: mijoz `connection refused` oladi. Production'da simptomni ko'rsangiz, birinchi navbatda `kubectl get endpointslices` ga qarang.

Va nihoyat, pod o'chirilganda endpoint holati. `ingest-api` Deployment'ida `preStop: sleep 6`. Biz bir pod'ni o'chirib, har 0.4 soniyada slice'dagi shu pod'ning shartlarini va uning IP'siga DNAT qoidalari sonini o'qiymiz (faqat o'zgarishlar ko'rsatilgan):

```text
  0.0s slice: ready=true serving=true terminating=false | iptables DNAT: 1
  0.4s slice: ready=false serving=true terminating=true | iptables DNAT: 0
  6.6s slice: yoq | iptables DNAT: 0
```

`delete` dan keyin birinchi o'lchovlar oralig'ida pod `terminating` bo'ldi, `ready=false` ga o'tdi, lekin `serving=true` (preStop paytida ilova hali ishlayapti). Aynan shu oraliqda kube-proxy DNAT qoidasini olib tashladi: 0.4 s ichida, ya'ni bu muhitda ikkala o'zgarish ham o'lchash qadamidan kichik vaqtda sodir bo'ldi. Pod 6.6 s da yo'q bo'ldi va endpoint slice'dan tushdi. Shu 6 s davomida pod yangi ulanish olmadi, mavjud ulanishlar esa ishlashda davom etdi: aynan shu graceful shutdown (55-dars).

### Mashq: iptables ehtimolliklari

```ops run
// n ta endpoint uchun zanjir ehtimolliklari: i-qoida 1/(n-i), oxirgisi shartsiz (null).
function chainProbabilities(n: number): (number | null)[] {
  // TODO: hozir har qoidaga 1/n beriladi, bu teng taqsimot bermaydi
  return Array.from({ length: n }, (_, i) => (i === n - 1 ? null : 1 / n));
}

// Zanjir ehtimolliklaridan har endpoint'ning haqiqiy ulushi.
function effectiveShares(probs: (number | null)[]): number[] {
  // TODO: ulush[i] = (oldingilar o'tmaydi) * p_i
  return probs.map((p) => p ?? 1);
}

const probs = chainProbabilities(3);
console.log(probs.map((p) => (p === null ? "shartsiz" : p.toFixed(4))).join(", "));
console.log(effectiveShares(probs).map((s) => s.toFixed(4)).join(", "));
```

```ops test
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;
const eq = (xs: (number | null)[], ys: (number | null)[]) => xs.length === ys.length && xs.every((x, i) => (x === null ? ys[i] === null : ys[i] !== null && close(x, ys[i] as number)));
check("n=3: [1/3, 1/2, null]", () => eq(chainProbabilities(3), [1 / 3, 1 / 2, null]));
check("n=1: yagona qoida shartsiz", () => eq(chainProbabilities(1), [null]));
check("n=4: [1/4, 1/3, 1/2, null]", () => eq(chainProbabilities(4), [1 / 4, 1 / 3, 1 / 2, null]));
check("n=5 uchun ulushlar teng (0.2)", () => effectiveShares(chainProbabilities(5)).every((s) => close(s, 0.2)));
check("n=7 uchun ulushlar yig'indisi 1 va teng", () => { const s = effectiveShares(chainProbabilities(7)); return close(s.reduce((a, b) => a + b, 0), 1) && s.every((x) => close(x, 1 / 7)); });
check("noto'g'ri zanjir [0.5,0.5,0.5,null]: 0.5, 0.25, 0.125, 0.125", () => { const s = effectiveShares([0.5, 0.5, 0.5, null]); return [0.5, 0.25, 0.125, 0.125].every((v, i) => close(s[i], v)); });
check("[0.9, null]: 0.9 va 0.1", () => { const s = effectiveShares([0.9, null]); return close(s[0], 0.9) && close(s[1], 0.1); });
```

## Qachon qo'llamaslik kerak

- **Teng taqsimotni "per-request" deb o'ylash.** Service ulanish darajasida (L4) balansirovka qiladi. gRPC va keep-alive HTTP bilan bitta ulanish bitta pod'ga yopishadi. Yechimlar: mijozda bir nechta ulanish va client-side balancing (headless Service'ning DNS javobi bilan, 64-dars), L7 proxy (Ingress yoki Gateway, 66-dars), service mesh (70-dars).
- **Service IP'ga `ping` qilib "Service tirikmi" tekshirish.** Ping hech qachon ishlamaydi. Tekshirish: `curl` yoki `nc -z` va `kubectl get endpointslices`.
- **`sessionAffinity: ClientIP` bilan "sticky session" qurish.** U manba IP'ga bog'liq, NAT yoki ingress ortida ishlamaydi va kafolat bermaydi. Holatni (session) ilovadan Redis kabi umumiy saqlovchiga ko'chirish (twelve-factor, 2-dars) to'g'riroq.
- **Pod IP'si yoki endpoint'ni qo'lda ro'yxatga olish.** Service va DNS shu ish uchun.
- **kube-proxy'ni "load balancer" deb hisoblash.** U random tanlaydi: javob vaqti, yuklama yoki sog'liq (readiness'dan tashqari) hisobga olinmaydi. Kamroq band pod'ni tanlash kerak bo'lsa (least connections), L7 proxy yoki service mesh.
- **Juda ko'p Service iptables rejimida.** Minglab Service'larda zanjir sinxronizatsiyasi sekinlashadi: `sync_proxy_rules_duration_seconds` metrikasi bir soniyadan ancha oshsa, `nftables` rejimini ko'rib chiqing yoki `minSyncPeriod` ni oshiring (hujjat tavsiyasi).

## Production'da

Muammo simptomi bo'yicha yo'l:

1. **`connection refused` yoki timeout Service'ga:** `kubectl get endpointslices -l kubernetes.io/service-name=<nom>`. `<unset>` bo'lsa selector va pod label'larini solishtiring (`kubectl get pods --show-labels`). Endpoint'lar bor-u `ready: false` bo'lsa, probe'lar (54-dars).
2. **Port xatosi:** `targetPort` pod'dagi `containerPort` yoki uning nomiga mosligini tekshiring. `kubectl describe svc` dagi `Endpoints:` qatori `podIP:targetPort` ni ko'rsatadi: port noto'g'ri bo'lsa shu yerda ko'rinadi.
3. **Rolling update paytida xatolar:** `preStop` sleep (bir necha soniya), `terminationGracePeriodSeconds` unga mos, readiness probe tez. Xatolar soni = yangilanayotgan pod'lar soni bilan mos kelsa bu aynan kube-proxy kechikishi.
4. **Yuk teng emas:** ulanishlar sonini va mijoz kutubxonasining keep-alive'ini tekshiring; Node.js'da `http.Agent` `keepAlive` va `maxSockets`, gRPC'da kanal balansirovka rejimi.
5. **Qoidalarni ko'rish:** `iptables-save -t nat | grep "<ns>/<service>"` (iptables rejimi), `nft list table ip kube-proxy` (nftables rejimi), `conntrack -L` yoki `/proc/net/nf_conntrack`.

Nimani kuzatish: kube-proxy'ning `sync_proxy_rules_duration_seconds` (qoidalarni yozish vaqti, 1 s dan ko'p bo'lsa `minSyncPeriod` yoki `nftables`), `network_programming_duration_seconds` (endpoint o'zgarishidan qoidagacha vaqt), `proxy_healthz_total` va `proxy_livez_total` (200 va 503 yozuvlari, 503 ko'payishi kube-proxy muammosini bildiradi). Checklist: har Service'ning selector'i bitta Deployment'ga tegadi; port'lar nomli; hamma pod'da readiness probe va `preStop`; rejim kube-proxy konfiguratsiyasida aniq yozilgan.

## Xulosa

- Service barqaror virtual IP va nom; pod'lar selector orqali tanlanadi. EndpointSlice controller ro'yxatni yuritadi, har node'dagi kube-proxy uni yadro qoidalariga aylantiradi.
- EndpointSlice endpoint'lar `ready`, `serving` va `terminating` shartlariga ega, default'da bitta slice 100 endpoint saqlaydi; trafik faqat `ready` endpoint'larga boradi.
- iptables rejimida `KUBE-SERVICES` dan `KUBE-SVC` va `KUBE-SEP` zanjirlariga o'tiladi, endpoint tanlash `1/(n-i)` ehtimolli `statistic random` bilan, DNAT natijasi conntrack'da saqlanadi: tanlov ulanish bo'yicha.
- nftables rejimi (GA 1.33) verdict map bilan tezroq dispatch beradi, ipvs deprecated (1.35'dan). Hozirgi default iptables, kelgusida nftables.
- Endpoint yangilanishi probe, controller va kube-proxy sinxronizatsiyasidan iborat zanjir: o'chayotgan pod uchun `preStop` sleep kerak, aks holda yopilayotgan pod'ga yangi ulanishlar tushadi.
- `sessionAffinity: ClientIP` (`recent` moduli, default 10800 s) manba IP'ga bog'liq va NAT yoki ingress ortida ishlamaydi.
