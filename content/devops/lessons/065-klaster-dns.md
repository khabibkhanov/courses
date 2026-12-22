---
n: 65
slug: klaster-dns
title: "Klaster DNS: CoreDNS, search domain'lar va ndots"
summary: "Klaster ichidagi nomlar (`ingest-api`, `db.prod`) CoreDNS orqali hal bo'ladi. kubelet har pod'ga `/etc/resolv.conf` yozadi: nameserver kube-dns Service'i, search domain'lar va `ndots:5`. Aynan shu `ndots:5` tufayli `google.com` kabi tashqi nom 8 ta DNS so'rov yaratadi. Dars real k3s klasterda har bir so'rovni va javob kodini (NXDOMAIN, NOERROR) paket darajasida ko'rsatadi, SRV, pod va hostname.subdomain yozuvlarini hamda dnsPolicy variantlarini tushuntiradi."
duration: 65
sources:
  - id: k8s-dns
    note: "DNS for Services and Pods: resolv.conf, search domain'lar, ndots:5, dnsPolicy (Default, ClusterFirst, ClusterFirstWithHostNet, None), dnsConfig va chegaralar, SRV, pod va hostname.subdomain yozuvlari"
  - id: coredns
    note: "CoreDNS va Kubernetes'dagi standart Corefile: errors, health, ready, kubernetes, prometheus, forward, cache, loop, reload, loadbalance plugin'lari"
  - id: man-resolv-conf
    note: "resolv.conf(5): search ro'yxati va ndots varianti: nuqtalar soni ndots'dan kam bo'lsa nom avval search domain'lar bilan, aks holda avval o'z holida so'raladi"
quiz:
  - q: "Pod'da `/etc/resolv.conf`: `search prod.svc.cluster.local svc.cluster.local cluster.local`, `options ndots:5`. Kod `fetch(\"http://auth/login\")` qiladi. Resolver birinchi bo'lib nimani so'raydi?"
    options:
      - "`auth.`: nomning o'zi, chunki u bitta label'dan iborat yagona nom"
      - "`auth.prod.svc.cluster.local.`: avval search domain sinaladi"
      - "`auth.cluster.local.`: search'dagi eng umumiy domain oldin"
      - "Hech narsa: qisqa Service nomini kube-proxy o'zi hal qiladi"
    answer: 1
    explain: "resolv.conf(5) qoidasi: nomdagi nuqtalar soni `ndots` dan kam bo'lsa, search ro'yxati tartib bilan qo'llaniladi, nomning o'zi esa eng oxirida. `auth` da nuqta yo'q, shuning uchun birinchi so'rov o'z namespace'idagi `auth.prod.svc.cluster.local.` bo'ladi va u topiladi. Aynan shu sabab bir namespace ichida qisqa nomlar ishlaydi."
  - q: "Pod `https://api.partner.com/v1` ni chaqiradi (`ndots:5`, search 3 ta). DNS'ga nechta so'rov ketadi (A va AAAA bilan) va nega?"
    options:
      - "2 ta: nomda nuqta bor, FQDN sifatida search'siz ketadi"
      - "4 ta: nomning o'zi va birinchi search domain, A va AAAA"
      - "6 ta: uchta search domain, topilmasa nomning o'zi so'ralmaydi"
      - "8 ta: avval 3 search domain (6 ta), keyin nomning o'zi (2 ta)"
    answer: 3
    explain: "Nuqta soni 2 < 5, search domain'lar bilan 3 ta nom sinaladi, har biri A va AAAA bilan, ya'ni 6 ta NXDOMAIN, ketidan `api.partner.com.` uchun yana 2 ta so'rov. Bu darsdagi real paket yozuvlarida aynan shu naqsh ko'rinadi. Oxiriga nuqta qo'yish (`api.partner.com.`) yoki `ndots:2` dnsConfig bilan 8 ta so'rovni 2 taga tushirish mumkin."
  - q: "`ingest-api` pod'ida `dnsPolicy: Default`. Pod `worker.prod.svc.cluster.local` ni hal qila oladimi?"
    options:
      - "Yo'q: `Default` node resolv.conf'ini beradi, klaster DNS yo'q"
      - "Ha: `Default` standart qiymat bo'lgani uchun klaster DNS'ini beradi"
      - "Ha: node resolver'i search'siz, lekin klaster nomini hal qiladi"
      - "Yo'q: klaster nomi uchun `hostNetwork: true` ham yoqilishi shart"
    answer: 0
    explain: "Nomi chalg'itadi: `Default` standart emas, u node'dan meros qilib olish degani. Standart esa `ClusterFirst`. Real klasterdagi `client-default` pod'ida `nameserver 203.0.113.53` kabi node'ning upstream resolver'lari turibdi va 10.43.0.10 yo'q, shuning uchun `*.svc.cluster.local` hal bo'lmaydi."
  - q: "`hostNetwork: true` pod'da klaster Service nomlari hal bo'lmayapti, `dnsPolicy` ko'rsatilmagan. Nima qilish kerak?"
    options:
      - "`hostNetwork`ni olib tashlash: host tarmog'ida klaster DNS umuman ishlamaydi"
      - "CoreDNS'ni DaemonSet qilib, uni har node'ning o'zida tinglaydigan qilib qo'yish"
      - "`dnsPolicy: ClusterFirstWithHostNet` qiymatini pod spec'iga yozib qo'yish"
      - "Pod'ning `/etc/hosts` fayliga kerakli Service IP'larini yozib chiqish"
    answer: 2
    explain: "Hujjatga ko'ra `hostNetwork` pod'larda `ClusterFirst` ishlamaydi va `Default` ga tushadi, klaster DNS ishlatilishi uchun `ClusterFirstWithHostNet` ko'rsatiladi. Shuning uchun host tarmog'idagi monitoring agent'lar ko'pincha shu qiymatni qo'yadi."
  - q: "Headless Service `web` (selector `app=web`) va `web-0` pod'i `hostname: web-0`, `subdomain: web` bilan. Qaysi nom `web-0` ning IP'sini beradi?"
    options:
      - "`web-0.default.pod.cluster.local`"
      - "`web-0.web.default.svc.cluster.local`"
      - "`web.web-0.default.svc.cluster.local`"
      - "`web-0.default.svc.cluster.local`"
    answer: 1
    explain: "Pod'ning `hostname` va `subdomain` maydonlari subdomain bilan bir xil nomli headless Service mavjud bo'lganda `<hostname>.<subdomain>.<ns>.svc.<domain>` A yozuvini yaratadi. Real klasterda `web-0.web.l65.svc.cluster.local` pod'ning haqiqiy IP'sini qaytardi. StatefulSet shu mexanizmni avtomatik ishlatadi (59-dars)."
  - q: "CoreDNS pod'lari CrashLoopBackOff, jurnalda `Loop ... detected`. Eng ehtimolli sabab?"
    options:
      - "`kubernetes` plugin API server'ga ulana olmay, so'rovni qayta-qayta yuboradi"
      - "Upstream nameserver so'rovni CoreDNS'ning o'ziga qaytaryapti"
      - "`cache` plugin eski javoblarni aylantirib, pod xotirasini to'ldirib yuborgan"
      - "`ndots:5` katta: search domain'lar so'rovni cheksiz halqaga aylantiradi"
    answer: 1
    explain: "`loop` plugin test so'rovini o'ziga yuborib, javobni qaytib olsa to'xtaydi. Tipik sabab: node'ning resolv.conf'i mahalliy kesh resolver'ga (systemd-resolved, 127.0.0.53) ishora qiladi, CoreDNS esa uni upstream deb ishlatadi va so'rovlar aylanib qaytadi. Yechim: `forward` ga haqiqiy upstream manzilini ko'rsatish yoki kubelet'ga `--resolv-conf` berish."
task:
  title: "Search domain va ndots: nomlar ketma-ketligi"
  prompt: |
    Glibc resolver `resolv.conf` qoidalari bo'yicha nomni qanday so'rashini hisoblang. Ikkita funksiya yozing:

    - `candidates(name, ndots, search)` - resolver sinab ko'radigan nomlar ro'yxatini tartib bilan qaytaradi. Har nom oxirida nuqta bilan (FQDN) yoziladi. Qoidalar: `name` oxirida nuqta bo'lsa faqat `name` o'zi; aks holda nomdagi nuqtalar soni `ndots` dan kam bo'lsa avval har bir search domain bilan (`name.search.`), eng oxirida `name.`; nuqtalar soni `ndots` ga teng yoki ko'p bo'lsa birinchi `name.`, keyin search domain'lar.
    - `queriesUntilAnswer(name, ndots, search, exists)` - DNS'ga ketadigan so'rovlar sonini qaytaradi. Har nom uchun ikkita so'rov (A va AAAA). `exists` - mavjud nomlar ro'yxati; birinchi mavjud nomga yetgach to'xtaydi (shu nomning 2 ta so'rovi hisoblanadi). Hech nom mavjud bo'lmasa hamma nomlar sinaladi.

    Misol: `search = ["prod.svc.cluster.local", "svc.cluster.local", "cluster.local"]`, `ingest-api` nomi uchun `ndots 5` bilan 4 ta nom chiqadi va `ingest-api.prod.svc.cluster.local.` mavjud bo'lsa 2 ta so'rov yetadi, `google.com` uchun esa 8 ta.
  lang: ts
  starter: |
    const SEARCH = ["prod.svc.cluster.local", "svc.cluster.local", "cluster.local"];

    function candidates(name: string, ndots: number, search: string[]): string[] {
      const base = name.replace(/\.$/, "");
      // TODO: oxirida nuqta -> faqat nomning o'zi; nuqta soni >= ndots -> avval nomning o'zi
      return [...search.map((s) => `${base}.${s}.`), `${base}.`];
    }

    function queriesUntilAnswer(name: string, ndots: number, search: string[], exists: string[]): number {
      const list = candidates(name, ndots, search);
      // TODO: har nom uchun A va AAAA (2 ta so'rov), birinchi mavjud nomda to'xtang
      return list.length;
    }

    console.log(candidates("ingest-api", 5, SEARCH));
    console.log(queriesUntilAnswer("google.com", 5, SEARCH, ["google.com."]));
  solution: |
    const SEARCH = ["prod.svc.cluster.local", "svc.cluster.local", "cluster.local"];

    function candidates(name: string, ndots: number, search: string[]): string[] {
      const base = name.replace(/\.$/, "");
      if (name.endsWith(".")) return [`${base}.`];
      const dots = base.split(".").length - 1;
      const expanded = search.map((s) => `${base}.${s}.`);
      return dots >= ndots ? [`${base}.`, ...expanded] : [...expanded, `${base}.`];
    }

    function queriesUntilAnswer(name: string, ndots: number, search: string[], exists: string[]): number {
      const list = candidates(name, ndots, search);
      let count = 0;
      for (const cand of list) {
        count += 2;
        if (exists.includes(cand)) break;
      }
      return count;
    }

    console.log(candidates("ingest-api", 5, SEARCH));
    console.log(queriesUntilAnswer("google.com", 5, SEARCH, ["google.com."]));
  solutionNotes: |
    - Nuqtalar soni oxirgi nuqtasiz nomdan hisoblanadi: `google.com` da 1 ta, `api.prod.svc.cluster.local` da 4 ta. Shuning uchun 4 ta nuqtali to'liq nom ham `ndots:5` bilan avval search domain'lar bilan sinaladi.
    - Oxiridagi nuqta nomni mutlaq qiladi: resolver search ro'yxatini umuman ishlatmaydi. Production'da tashqi nomlar uchun shu eng sodda yechim.
    - `ndots` ni 1 yoki 2 ga tushirish (dnsConfig) tashqi nomlarni tezlashtiradi, lekin `db.prod` kabi ikki qismli ichki nomlar ham avval o'z holida so'raladi va NXDOMAIN olinadi: ichki qisqa nomlar bilan ehtiyot bo'ling.
    - Har nom uchun A va AAAA ketma-ket emas, parallel yuboriladi, lekin so'rovlar soni baribir 2 ta. Mavjud nom topilganda to'xtash shartini sikl ichida `break` bilan yozing.
  checklist:
    - "Oxirida nuqta bo'lsa faqat nomning o'zi qaytariladi"
    - "Nuqtalar soni ndots'dan kam bo'lsa avval search domain'lar, nomning o'zi oxirida"
    - "Nuqtalar soni ndots'ga teng yoki ko'p bo'lsa nomning o'zi birinchi"
    - "Har nom uchun 2 ta so'rov (A va AAAA) hisoblanadi"
    - "Birinchi mavjud nomda to'xtaydi; hech nom mavjud bo'lmasa hammasini sinaydi"
---

## Muammo

`ingest-api` Node.js kodida `http://auth/login` va `https://api.partner.com/v1/ratings` chaqiriladi. Hammasi ishlaydi, lekin Grafana'da ikki g'alati narsa ko'rinadi. Birinchisi: tashqi API'ga har so'rov p99 vaqti DNS tufayli bir necha millisekundga uzayadi. Ikkinchisi: CoreDNS `NXDOMAIN` javoblari soni haqiqiy so'rovlardan bir necha baravar ko'p, CPU'si esa o'sib boryapti. Ba'zan jurnalda `getaddrinfo EAI_AGAIN api.partner.com` xatosi ham chiqadi, ayniqsa CoreDNS pod'i qayta ishga tushayotganda.

Bu xatti-harakatning sababi nomlarning hal bo'lish usulida. Pod `auth` deb yozadi, lekin DNS `auth` degan nomni bilmaydi: resolver kubelet yozgan `/etc/resolv.conf` dagi `search` ro'yxati bilan nomni to'ldiradi va bir necha nomni ketma-ket sinab ko'radi. Nuqtasi kam nomlar (`api.partner.com` da faqat bitta nuqta) avval klaster ichidagi domen'lar bilan sinaladi va faqat uchta `NXDOMAIN` dan keyin haqiqiy nom so'raladi. Bu 63 va 64-darslardagi Service nomlarining ichki mexanizmi. Endi uni paket darajasida ko'ramiz.

## Asosiy g'oya

Klaster DNS uch qismdan iborat.

**Birinchi qism: kubelet va `/etc/resolv.conf`.** Pod ishga tushganda kubelet unga `resolv.conf` yozadi (kubernetes.io, "DNS for Services and Pods"). `nameserver` kubelet'ning `clusterDNS` sozlamasidagi manzil: k3s'da u `10.43.0.10`, ya'ni `kube-dns` Service'ining ClusterIP'si. `search` pod'ning namespace'idan quriladi: `<ns>.svc.cluster.local svc.cluster.local cluster.local`. `options ndots:5` standart.

**Ikkinchi qism: CoreDNS.** U oddiy Deployment, `kube-system` namespace'idagi `kube-dns` nomli Service ortida (nom eski kube-dns'dan qolgan, moslik uchun). `kubernetes` plugin API server'dan Service va EndpointSlice'larni kuzatadi va `cluster.local` zonasi uchun javob beradi. Klasterga tegishli bo'lmagan nomlarni `forward` plugin tashqi resolver'ga (node'ning `/etc/resolv.conf`idagi) uzatadi.

**Uchinchi qism: resolver qoidasi.** Pod ichidagi kutubxona (glibc yoki musl `getaddrinfo`) `resolv.conf(5)` qoidasi bilan ishlaydi: nomdagi nuqtalar soni `ndots` dan kam bo'lsa, nom avval har bir search domain bilan, eng oxirida o'z holida so'raladi. Nuqtalar soni `ndots` ga teng yoki ko'p bo'lsa, nom avval o'z holida so'raladi (mutlaq nom sifatida), muvaffaqiyatsiz bo'lsa search ro'yxati qo'llaniladi.

```mermaid
sequenceDiagram
  participant App as ingest-api (getaddrinfo)
  participant DNS as CoreDNS 10.43.0.10
  App->>DNS: A auth.prod.svc.cluster.local
  DNS-->>App: NOERROR 10.43.x.x
  Note over App,DNS: auth: nuqta yo'q, 1 ta so'rov (A+AAAA = 2 ta paket)
  App->>DNS: A api.partner.com.prod.svc.cluster.local
  DNS-->>App: NXDOMAIN
  App->>DNS: A api.partner.com.svc.cluster.local
  DNS-->>App: NXDOMAIN
  App->>DNS: A api.partner.com.cluster.local
  DNS-->>App: NXDOMAIN
  App->>DNS: A api.partner.com
  DNS-->>App: NOERROR (forward)
```

Natijada qisqa nomlar (`auth`, `auth.prod`) klaster ichida qulay va tez, tashqi nomlar (`api.partner.com`) esa ortiqcha so'rovlar hisobiga qimmatroq.

## Chuqurroq: resolv.conf, CoreDNS va yozuv turlari

### dnsPolicy va dnsConfig

Pod'ning `dnsPolicy` maydoni resolv.conf qanday qurilishini belgilaydi:

- `ClusterFirst` (standart): `nameserver` klaster DNS'i, `search` va `ndots:5`. Klaster domeniga mos kelmagan nomlar CoreDNS tomonidan tashqariga forward qilinadi.
- `Default`: pod node'ning resolv.conf'ini meros qilib oladi. Nomi chalg'itadi: bu standart emas. Klaster nomlari bunday pod'da hal bo'lmaydi.
- `ClusterFirstWithHostNet`: `hostNetwork: true` pod'lar uchun. Oddiy `ClusterFirst` hostNetwork bilan `Default` kabi ishlaydi (hujjat shunday deydi), shuning uchun klaster nomlari kerak bo'lsa shu qiymat qo'yiladi.
- `None`: Kubernetes hech narsa yozmaydi, hammasi `dnsConfig` (`nameservers`, `searches`, `options`) da beriladi.

`dnsConfig` `ClusterFirst` bilan birga ham ishlatiladi: u qo'shimcha `searches` va `options` qo'shadi, yoki mavjudlarini o'zgartiradi. Eng foydali qo'llanishi `options: [{name: ndots, value: "1"}]`. Kubernetes cheklov qo'yadi: search domain'lar 32 tadan va umumiy uzunligi 2048 belgidan oshmasligi kerak (bu node resolv.conf'iga ham tegishli).

### CoreDNS Corefile

k3s'dagi `coredns` ConfigMap'ida Corefile quyidagi plugin'lardan iborat: `errors`, `health`, `ready`, `kubernetes cluster.local in-addr.arpa ip6.arpa` (`pods insecure`), `hosts /etc/coredns/NodeHosts` (node nomlari), `prometheus :9153`, `cache 30`, `loop`, `reload`, `loadbalance` va `forward . /etc/resolv.conf`. Nimani nima qiladi:

- `kubernetes` Service va pod yozuvlarini beradi. `pods insecure` eski kube-dns bilan moslik uchun: `1-2-3-4.ns.pod.cluster.local` istalgan IP uchun, pod borligini tekshirmay A yozuvini qaytaradi (`pods verified` bunday pod'ni tekshiradi).
- `forward . /etc/resolv.conf` klaster domeni bo'lmagan hamma narsani node'ning upstream resolver'iga yuboradi.
- `cache 30` javoblarni keshlaydi, `loadbalance` A va AAAA yozuvlarining tartibini aralashtiradi (headless Service uchun mijoz birinchi IP'ni tanlasa ham yuk taqsimlansin).
- `loop` forward aylanib qaytsa jarayonni to'xtatadi (ko'pincha node'ning resolv.conf'i `127.0.0.53` ga ishora qilganda).
- `health` va `ready` probe'lar uchun, `prometheus` esa 9153 portda metrikalar uchun.

k3s `/etc/coredns/custom/*.override` va `*.server` fayllarini import qiladi, ya'ni Corefile'ni tahrirlamasdan `coredns-custom` ConfigMap orqali sozlash mumkin (k3s hujjati). Stub-domain (masalan kompaniya ichki `corp.example` zonasi) uchun `*.server` blokida alohida `forward` yoziladi.

### Yozuv turlari

CoreDNS'ning `kubernetes` plugin'i quyidagilarni beradi:

| So'rov | Natija |
|---|---|
| `<svc>.<ns>.svc.cluster.local` A/AAAA | ClusterIP; headless Service uchun tayyor pod IP'lari |
| `_<port>._<proto>.<svc>.<ns>.svc.cluster.local` SRV | port raqami va nom (nomli port uchun) |
| `<hostname>.<subdomain>.<ns>.svc.cluster.local` | pod'ning `hostname` va `subdomain` maydonlari bilan, subdomain'ga teng headless Service bo'lsa |
| `<a-b-c-d>.<ns>.pod.cluster.local` | pod IP'si (nuqtalar tire bilan almashtirilgan) |
| ExternalName Service | CNAME (64-dars) |
| PTR (`d.c.b.a.in-addr.arpa`) | pod yoki Service nomi |

Muhim jihat: `kubectl exec` bilan `nslookup` yoki `getent` chaqirishda nom qanday yozilganiga qarab so'rovlar soni o'zgaradi. Quyida real kuzatuv bilan ko'ramiz.

### ndots narxi va uni kamaytirish

`ndots:5` Kubernetes tanlovi: `kubernetes.default.svc` kabi to'rt nuqtali nomlar ham search orqali topilishi uchun. Narxi: ichki bo'lmagan hamma nom (`api.partner.com`, hatto `kubernetes.default.svc.cluster.local` ham, chunki 4 ta nuqta < 5) avval search domain'lar bilan sinaladi. A va AAAA ikkalasi ham so'raladi, ya'ni 3 ta search domain uchun 6 ta ortiqcha paket. Pod'lar ko'p va chaqiruvlar tez bo'lsa, CoreDNS yuklamasi va tashqi nomlarning kechikishi shunga bog'liq.

Yechimlar tartib bilan:

1. **Kutubxona darajasida keshlash va ulanishlarni qayta ishlatish.** Node.js'da `dns.lookup` operatsion tizimning `getaddrinfo` funksiyasini libuv thread pool'da chaqiradi va o'zi keshlamaydi; `http.Agent` `keepAlive: true` bilan bir ulanishni qayta ishlatsa lookup soni keskin kamayadi.
2. **Tashqi nomga nuqta qo'yish:** `https://api.partner.com./v1` yoki konfiguratsiyada FQDN. Search ro'yxati umuman ishlatilmaydi (real misolda 8 o'rniga 2 ta so'rov). Ba'zi HTTP stack'larda `Host` sarlavhasi va TLS SNI nuqta bilan chalkashishi mumkin, tekshiring.
3. **Pod uchun `ndots` ni kamaytirish** (`dnsConfig.options`): `ndots:1` bilan bir nuqtali nom (`api.partner.com`) avval o'z holida so'raladi. Narxi: `auth.prod` kabi ikki qismli ichki nomlar ham avval o'z holida so'raladi (NXDOMAIN) va keyin search bilan topiladi.
4. **NodeLocal DNSCache:** har node'da kesh DaemonSet'i. Pod'lar lokal manzilga so'raydi, NXDOMAIN va muvaffaqiyatli javoblar shu yerda keshlanadi va CoreDNS'ga kamroq so'rov boradi (kubernetes.io, "Using NodeLocal DNSCache").

## Misol: laboratoriya va real node

### Laboratoriya: ndots va nomlar

Modelda `c.dns(name, { ndots })` har so'rovni jadval qilib ko'rsatadi. Bir xil nomlar uchun ikki `ndots` qiymatida so'rovlar sonini taqqoslaymiz:

```ops run
const c = new ops.k8s.Cluster({ seed: 65 });
c.app("ingest-api:v1", { startup: 2 });
c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api }
spec:
  replicas: 2
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec:
      containers:
      - name: api
        image: ingest-api:v1
        ports: [{ containerPort: 8080 }]
---
apiVersion: v1
kind: Service
metadata: { name: ingest-api }
spec: { selector: { app: ingest-api }, ports: [{ port: 80, targetPort: 8080 }] }`);
c.run(10);
for (const name of ["ingest-api", "ingest-api.default", "ingest-api.default.svc.cluster.local", "google.com", "google.com."]) {
  const a = c.dns(name).queries.length;
  const b = c.dns(name, { ndots: 1 }).queries.length;
  console.log(`${name.padEnd(40)} ndots:5 -> ${a} ta so'rov,  ndots:1 -> ${b} ta so'rov`);
}
c.dns("google.com").print();
```

```text
ingest-api                               ndots:5 -> 2 ta so'rov,  ndots:1 -> 2 ta so'rov
ingest-api.default                       ndots:5 -> 4 ta so'rov,  ndots:1 -> 2 ta so'rov
ingest-api.default.svc.cluster.local     ndots:5 -> 8 ta so'rov,  ndots:1 -> 2 ta so'rov
google.com                               ndots:5 -> 8 ta so'rov,  ndots:1 -> 2 ta so'rov
google.com.                              ndots:5 -> 2 ta so'rov,  ndots:1 -> 2 ta so'rov
;; search default.svc.cluster.local svc.cluster.local cluster.local  options ndots:5  (nomda 1 ta nuqta)
#   TYPE   QUERY                                   RCODE      ANSWER
1   A      google.com.default.svc.cluster.local.   NXDOMAIN
2   AAAA   google.com.default.svc.cluster.local.   NXDOMAIN
3   A      google.com.svc.cluster.local.           NXDOMAIN
4   AAAA   google.com.svc.cluster.local.           NXDOMAIN
5   A      google.com.cluster.local.               NXDOMAIN
6   AAAA   google.com.cluster.local.               NXDOMAIN
7   A      google.com.                             NOERROR    203.0.113.89
8   AAAA   google.com.                             NOERROR
=> google.com -> 203.0.113.89 (8 ta so'rov)
```

Jadvalda qonuniyat ko'rinadi: nuqtasiz va bir nuqtali ichki nomlar topilgach to'xtaydi (2 va 4 ta so'rov), to'rt nuqtali to'liq nom ham `ndots:5` da 8 ta so'rov oladi, oxiriga nuqta qo'yilsa esa 2 ta. Eng pastki jadvalda `google.com` uchun uchta search domain bilan 6 ta `NXDOMAIN`, keyin nomning o'zi.

### Laboratoriya: boshqa namespace'dan chaqirish

Boshqa namespace'dagi Service'ga qisqa nom ishlamaydi: search faqat o'z namespace'ini qamrab oladi. `<svc>.<ns>` shakli esa ishlaydi:

```ops run
const c = new ops.k8s.Cluster({ seed: 65 });
c.app("ingest-api:v1", { startup: 2 });
c.apply(`apiVersion: v1
kind: Namespace
metadata: { name: prod }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api, namespace: prod }
spec:
  replicas: 2
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec: { containers: [{ name: api, image: "ingest-api:v1", ports: [{ containerPort: 8080 }] }] }
---
apiVersion: v1
kind: Service
metadata: { name: ingest-api, namespace: prod }
spec: { selector: { app: ingest-api }, ports: [{ port: 80, targetPort: 8080 }] }`);
c.run(10);
console.log("default namespace'dan, qisqa nom:");
c.dns("ingest-api", { namespace: "default" }).print();
console.log("default namespace'dan, <svc>.<ns>:");
c.dns("ingest-api.prod", { namespace: "default" }).print();
```

```text
default namespace'dan, qisqa nom:
;; search default.svc.cluster.local svc.cluster.local cluster.local  options ndots:5  (nomda 0 ta nuqta)
#   TYPE   QUERY                                   RCODE      ANSWER
1   A      ingest-api.default.svc.cluster.local.   NXDOMAIN
2   AAAA   ingest-api.default.svc.cluster.local.   NXDOMAIN
3   A      ingest-api.svc.cluster.local.           NXDOMAIN
4   AAAA   ingest-api.svc.cluster.local.           NXDOMAIN
5   A      ingest-api.cluster.local.               NXDOMAIN
6   AAAA   ingest-api.cluster.local.               NXDOMAIN
7   A      ingest-api.                             NXDOMAIN
8   AAAA   ingest-api.                             NXDOMAIN
=> ingest-api: NXDOMAIN (8 ta so'rov)
default namespace'dan, <svc>.<ns>:
;; search default.svc.cluster.local svc.cluster.local cluster.local  options ndots:5  (nomda 1 ta nuqta)
#   TYPE   QUERY                                        RCODE      ANSWER
1   A      ingest-api.prod.default.svc.cluster.local.   NXDOMAIN
2   AAAA   ingest-api.prod.default.svc.cluster.local.   NXDOMAIN
3   A      ingest-api.prod.svc.cluster.local.           NOERROR    10.43.41.184
4   AAAA   ingest-api.prod.svc.cluster.local.           NOERROR
=> ingest-api.prod -> 10.43.41.184 (4 ta so'rov)
```

Birinchi holatda `ingest-api` `default` namespace'ida yo'q, shuning uchun 8 ta so'rov va `NXDOMAIN`. Bu real hayotdagi tipik xato: boshqa namespace'dagi servisga qisqa nom bilan murojaat. `ingest-api.prod` esa ikkinchi search domain (`svc.cluster.local`) bilan topiladi (4 ta so'rov).

### Real node: resolv.conf va dnsPolicy

`l65` namespace'ida uchta busybox pod: standart, `dnsConfig` bilan `ndots:1` va `dnsPolicy: Default`:

```bash
for p in client client-ndots1 client-default; do echo "## $p"; kubectl -n l65 exec $p -- cat /etc/resolv.conf; done
```

```text
## client
search l65.svc.cluster.local svc.cluster.local cluster.local
nameserver 10.43.0.10
options ndots:5
## client-ndots1
search l65.svc.cluster.local svc.cluster.local cluster.local
nameserver 10.43.0.10
options ndots:1
## client-default
nameserver 203.0.113.53
nameserver 10.255.255.53
options timeout:2 attempts:3
```

Birinchi pod'da hammasi standart. Ikkinchisida `dnsConfig` faqat `ndots` ni almashtirdi, qolganini kubelet saqladi. Uchinchisida (`Default`) klaster nameserver'i va search yo'q, node'ning upstream resolver'lari turibdi: bu pod `*.svc.cluster.local` ni hal qila olmaydi. Kubelet sozlamasi va `kube-dns`:

```bash
grep -A1 -E "^clusterDNS|^clusterDomain" /var/lib/rancher/k3s/agent/etc/kubelet.conf.d/00-k3s-defaults.conf
kubectl -n kube-system get svc kube-dns
kubectl -n kube-system get endpointslices -l kubernetes.io/service-name=kube-dns
```

```text
clusterDNS:
- 10.43.0.10
clusterDomain: cluster.local
NAME       TYPE        CLUSTER-IP   EXTERNAL-IP   PORT(S)                  AGE
kube-dns   ClusterIP   10.43.0.10   <none>        53/UDP,53/TCP,9153/TCP   120m
NAME             ADDRESSTYPE   PORTS        ENDPOINTS    AGE
kube-dns-78xh5   IPv4          53,53,9153   10.42.0.66   119m
```

`10.43.0.10` kubelet'dagi `clusterDNS` qiymati. `kube-dns` Service'ining ortida bitta CoreDNS pod'i (`10.42.0.66`): CoreDNS ham oddiy pod va Service. Bitta replika bilan CoreDNS yangilanganda DNS qisqa vaqt ishlamay qoladi, shuning uchun production'da kamida ikki replika va `PodDisruptionBudget` kerak.

### Real node: CoreDNS Corefile

```bash
kubectl -n kube-system get cm coredns -o jsonpath='{.data.Corefile}'
```

```text
# File managed by k3s. DO NOT EDIT.
# See: https://docs.k3s.io/advanced#coredns-custom-configuration-imports
.:53 {
    errors
    health
    ready
    kubernetes cluster.local in-addr.arpa ip6.arpa {
      pods insecure
      fallthrough in-addr.arpa ip6.arpa
    }
    hosts /etc/coredns/NodeHosts {
      ttl 60
      reload 15s
      fallthrough
    }
    prometheus :9153
    cache 30
    loop
    reload
    loadbalance
    import /etc/coredns/custom/*.override
    forward . /etc/resolv.conf
}
import /etc/coredns/custom/*.server
```

Hujjatdagi standart Corefile'dan farqlar: `hosts` plugin'i (node nomlari) va `import` qatorlari. Plugin'lar ketma-ketligi muhim emas, ular CoreDNS'ning tuzilgan tartibi bilan ishlaydi. Qolgan hammasi yuqoridagi ro'yxat bilan mos.

### Real node: paket darajasida so'rovlar

Pod ichidagi DNS paketlarini host tomonda ko'rish uchun kichik skript yozildi (`AF_PACKET` soket, `tcpdump` node'da yo'q). U berilgan pod IP'sidan `10.43.0.10:53` ga ketgan so'rovlarni va qaytgan javoblarni (`rcode` bilan) chop etadi:

```python
import socket, struct, sys, time
ip = sys.argv[1]; secs = float(sys.argv[2])
s = socket.socket(socket.AF_PACKET, socket.SOCK_RAW, socket.htons(3)); s.settimeout(0.2)
T = {1: "A", 28: "AAAA"}; R = {0: "NOERROR", 2: "SERVFAIL", 3: "NXDOMAIN", 5: "REFUSED"}
end = time.time() + secs; seen = set()
while time.time() < end:
    try: d = s.recv(4096)
    except socket.timeout: continue
    if len(d) < 42 or d[12:14] != b"\x08\x00" or d[23] != 17: continue
    u = 14 + (d[14] & 15) * 4
    src = socket.inet_ntoa(d[26:30]); dst = socket.inet_ntoa(d[30:34])
    sp, dp = struct.unpack("!HH", d[u:u+4])
    isq = src == ip and dst == "10.43.0.10" and dp == 53
    isr = dst == ip and src == "10.43.0.10" and sp == 53
    if not (isq or isr): continue
    p = d[u+8:]; flags = struct.unpack("!H", p[2:4])[0]; q = p[12:]; labels = []; i = 0
    while q[i] != 0:
        labels.append(q[i+1:i+1+q[i]].decode()); i += q[i] + 1
    qt = struct.unpack("!H", q[i+1:i+3])[0]; name = ".".join(labels) + "."
    key = (p[:2], qt, isq)
    if key in seen: continue
    seen.add(key)
    if isq: print(f"-> {T.get(qt, qt):5s} {name}", flush=True)
    else: print(f"<- {T.get(qt, qt):5s} {name} {R.get(flags & 15, flags & 15)} an={struct.unpack('!H', p[6:8])[0]}", flush=True)
```

Skript pod'dan Service'ga yo'naltirilmagan paketni (DNAT'dan oldingi manzil `10.43.0.10`) ushlaydi. Birinchi tajriba: o'z namespace'dagi `api` Service'iga qisqa nom bilan murojaat (`wget` `getaddrinfo` orqali nomni hal qiladi):

```bash
PIP=$(kubectl -n l65 get pod client -o jsonpath='{.status.podIP}')
python3 dnssniff.py $PIP 4 > out.txt & sleep 1
kubectl -n l65 exec client -- sh -c "wget -T 2 -q -O /dev/null http://api >/dev/null 2>&1; true"; wait; cat out.txt
```

```text
-> A     api.l65.svc.cluster.local.
-> AAAA  api.l65.svc.cluster.local.
<- AAAA  api.l65.svc.cluster.local. NOERROR an=0
<- A     api.l65.svc.cluster.local. NOERROR an=1
```

Nuqtasiz `api` birinchi search domain bilan topildi: A va AAAA parallel ketdi, AAAA javobi NOERROR, lekin javobsiz (`an=0`, Service'da IPv6 yo'q: NODATA), A javobida bitta yozuv. Bu eng arzon holat. Ikki qismli `kubernetes.default` bilan:

```bash
python3 dnssniff.py $PIP 4 > out.txt & sleep 1
kubectl -n l65 exec client -- sh -c "wget -T 2 -q -O /dev/null http://kubernetes.default >/dev/null 2>&1; true"; wait; cat out.txt
```

```text
-> A     kubernetes.default.l65.svc.cluster.local.
-> AAAA  kubernetes.default.l65.svc.cluster.local.
<- AAAA  kubernetes.default.l65.svc.cluster.local. NXDOMAIN an=0
<- A     kubernetes.default.l65.svc.cluster.local. NXDOMAIN an=0
-> A     kubernetes.default.svc.cluster.local.
-> AAAA  kubernetes.default.svc.cluster.local.
<- AAAA  kubernetes.default.svc.cluster.local. NOERROR an=0
<- A     kubernetes.default.svc.cluster.local. NOERROR an=1
```

Birinchi search domain (`l65.svc...`) `NXDOMAIN` berdi, chunki `kubernetes` Service'i `default` namespace'da, ikkinchi (`svc.cluster.local`) topdi. Bu qisqa `<svc>.<ns>` shakli nima uchun ishlashining isboti: 4 ta so'rov. Endi to'liq nom (to'rt nuqta) va uning nuqtali varianti:

```bash
python3 dnssniff.py $PIP 4 > out.txt & sleep 1
kubectl -n l65 exec client -- sh -c "wget -T 2 -q -O /dev/null http://api.l65.svc.cluster.local >/dev/null 2>&1; true"; wait; cat out.txt
```

```text
-> A     api.l65.svc.cluster.local.l65.svc.cluster.local.
<- A     api.l65.svc.cluster.local.l65.svc.cluster.local. NXDOMAIN an=0
-> AAAA  api.l65.svc.cluster.local.l65.svc.cluster.local.
<- AAAA  api.l65.svc.cluster.local.l65.svc.cluster.local. NXDOMAIN an=0
-> A     api.l65.svc.cluster.local.svc.cluster.local.
<- A     api.l65.svc.cluster.local.svc.cluster.local. NXDOMAIN an=0
-> AAAA  api.l65.svc.cluster.local.svc.cluster.local.
<- AAAA  api.l65.svc.cluster.local.svc.cluster.local. NXDOMAIN an=0
-> A     api.l65.svc.cluster.local.cluster.local.
<- A     api.l65.svc.cluster.local.cluster.local. NXDOMAIN an=0
-> AAAA  api.l65.svc.cluster.local.cluster.local.
<- AAAA  api.l65.svc.cluster.local.cluster.local. NXDOMAIN an=0
-> A     api.l65.svc.cluster.local.
<- A     api.l65.svc.cluster.local. NOERROR an=1
-> AAAA  api.l65.svc.cluster.local.
<- AAAA  api.l65.svc.cluster.local. NOERROR an=0
```

To'liq nom, lekin nuqtalar soni 4, `ndots` 5 dan kam. Natija: oltita keraksiz NXDOMAIN so'rovi va faqat oxirida to'g'ri nom. Bu eng ko'p uchraydigan yashirin xarajat: konfiguratsiyaga to'liq `*.svc.cluster.local` nomini yozib "tezroq bo'ladi" deb o'ylash noto'g'ri. Oxiriga nuqta qo'yilsa:

```bash
python3 dnssniff.py $PIP 4 > out.txt & sleep 1
kubectl -n l65 exec client -- sh -c "wget -T 2 -q -O /dev/null http://api.l65.svc.cluster.local. >/dev/null 2>&1; true"; wait; cat out.txt
```

```text
-> A     api.l65.svc.cluster.local.
<- A     api.l65.svc.cluster.local. NOERROR an=1
-> AAAA  api.l65.svc.cluster.local.
<- AAAA  api.l65.svc.cluster.local. NOERROR an=0
```

Sakkizta so'rov ikkitaga tushdi. Tashqi nom (`example.com`) uchun ham xuddi shu 8 ta so'rov kuzatildi. Lekin bu muhitning upstream resolver'i tashqi nomlarga javob bermaydi (oxirgi so'rov ham `NXDOMAIN` oladi), shuning uchun tashqi nomning muvaffaqiyatli javobini ko'rsata olmaymiz va ichki nom bilan tajriba qildik. Endi `ndots:1` bilan pod (`client-ndots1`) `kubernetes.default` uchun nima qilishini ko'ramiz:

```bash
PIP1=$(kubectl -n l65 get pod client-ndots1 -o jsonpath='{.status.podIP}')
python3 dnssniff.py $PIP1 4 > out.txt & sleep 1
kubectl -n l65 exec client-ndots1 -- sh -c "wget -T 2 -q -O /dev/null http://kubernetes.default >/dev/null 2>&1; true"; wait; cat out.txt
```

```text
-> A     kubernetes.default.
-> AAAA  kubernetes.default.
<- AAAA  kubernetes.default. NXDOMAIN an=0
<- A     kubernetes.default. NXDOMAIN an=0
-> A     kubernetes.default.l65.svc.cluster.local.
<- A     kubernetes.default.l65.svc.cluster.local. NXDOMAIN an=0
-> AAAA  kubernetes.default.l65.svc.cluster.local.
<- AAAA  kubernetes.default.l65.svc.cluster.local. NXDOMAIN an=0
-> A     kubernetes.default.svc.cluster.local.
-> AAAA  kubernetes.default.svc.cluster.local.
<- A     kubernetes.default.svc.cluster.local. NOERROR an=1
<- AAAA  kubernetes.default.svc.cluster.local. NOERROR an=0
```

`ndots:1` va bir nuqtali ichki nom: avval nomning o'zi (`kubernetes.default.`) so'raldi va `NXDOMAIN` oldi, keyin search domain'lar. Natija 6 ta so'rov (oldin 4 ta edi). Demak `ndots` ni kamaytirish tashqi nomlarni tezlashtiradi, lekin ikki qismli ichki nomlarni sekinlashtiradi: bu "bepul" optimallashtirish emas, ilovangiz qaysi nomlarni ko'p ishlatishiga qarab tanlanadi.

### Real node: SRV, pod va hostname.subdomain yozuvlari

```bash
kubectl -n l65 exec client -- nslookup -type=SRV _http._tcp.api.l65.svc.cluster.local | grep service
kubectl -n l65 exec client -- nslookup 10-42-0-34.l65.pod.cluster.local | grep -E "^(Name|Address: )"
kubectl -n l65 exec client -- nslookup web-0.web.l65.svc.cluster.local | grep -E "^(Name|Address: )"
kubectl -n l65 exec client -- nslookup 10.42.0.34 | grep name
kubectl -n l65 exec client -- nslookup nosuch.l65.svc.cluster.local 2>&1 | tail -3
```

```text
_http._tcp.api.l65.svc.cluster.local	service = 0 100 80 api.l65.svc.cluster.local
Name:	10-42-0-34.l65.pod.cluster.local
Address: 10.42.0.34
Name:	web-0.web.l65.svc.cluster.local
Address: 10.42.0.93
34.0.42.10.in-addr.arpa	name = 10-42-0-34.api.l65.svc.cluster.local
** server can't find nosuch.l65.svc.cluster.local: NXDOMAIN

command terminated with exit code 1
```

SRV javobida format: `priority weight port target` (0 100 80), nomli port (`http`) uchun. Pod yozuvi IP'ni tire bilan yozilgan nomdan oladi (`pods insecure`, shuning uchun u pod bor-yo'qligini tekshirmaydi). `web-0.web...` `hostname` va `subdomain` maydonlari asosida headless Service ostida yaratilgan va pod'ning haqiqiy IP'si `10.42.0.93` ni beradi. PTR so'rovi pod IP'sini nomga qaytaradi: ko'rinadiki, pod `api` Service'i orqali `10-42-0-34.api.l65.svc.cluster.local` nomi bilan topildi (u Service endpoint'i). Mavjud bo'lmagan nom uchun `NXDOMAIN`.

### Mashq: resolver nomlar ketma-ketligi

Boshlang'ich kod nuqtalar sonini va oxirgi nuqtani hisobga olmaydi va so'rovlarni A+AAAA juftligida sanamaydi. Uni to'g'rilang:

```ops run
const SEARCH = ["prod.svc.cluster.local", "svc.cluster.local", "cluster.local"];

function candidates(name: string, ndots: number, search: string[]): string[] {
  const base = name.replace(/\.$/, "");
  // TODO: oxirida nuqta -> faqat nomning o'zi; nuqta soni >= ndots -> avval nomning o'zi
  return [...search.map((s) => `${base}.${s}.`), `${base}.`];
}

function queriesUntilAnswer(name: string, ndots: number, search: string[], exists: string[]): number {
  const list = candidates(name, ndots, search);
  // TODO: har nom uchun A va AAAA (2 ta so'rov), birinchi mavjud nomda to'xtang
  return list.length;
}

console.log(candidates("ingest-api", 5, SEARCH));
console.log(queriesUntilAnswer("google.com", 5, SEARCH, ["google.com."]));
```

```ops test
const S = ["prod.svc.cluster.local", "svc.cluster.local", "cluster.local"];
const eq = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);
check("ingest-api (0 nuqta, ndots 5): search domain'lar, keyin nomning o'zi", () => eq(candidates("ingest-api", 5, S), ["ingest-api.prod.svc.cluster.local.", "ingest-api.svc.cluster.local.", "ingest-api.cluster.local.", "ingest-api."]));
check("oxirida nuqta: faqat nomning o'zi", () => eq(candidates("google.com.", 5, S), ["google.com."]));
check("google.com ndots 1: nomning o'zi birinchi", () => eq(candidates("google.com", 1, S), ["google.com.", "google.com.prod.svc.cluster.local.", "google.com.svc.cluster.local.", "google.com.cluster.local."]));
check("4 nuqtali to'liq nom ndots 5 da: hali search birinchi", () => candidates("api.prod.svc.cluster.local", 5, S)[0] === "api.prod.svc.cluster.local.prod.svc.cluster.local.");
check("4 nuqtali nom ndots 4 da: o'zi birinchi", () => candidates("api.prod.svc.cluster.local", 4, S)[0] === "api.prod.svc.cluster.local.");
check("ingest-api: birinchi nomda topilsa 2 ta so'rov", () => queriesUntilAnswer("ingest-api", 5, S, ["ingest-api.prod.svc.cluster.local."]) === 2);
check("google.com ndots 5: 8 ta so'rov", () => queriesUntilAnswer("google.com", 5, S, ["google.com."]) === 8);
check("google.com ndots 1: 2 ta so'rov", () => queriesUntilAnswer("google.com", 1, S, ["google.com."]) === 2);
check("mavjud nom yo'q: hamma nom sinaladi (8)", () => queriesUntilAnswer("nope", 5, S, []) === 8);
check("boshqa search ro'yxati: db.prod -> 2 ta so'rov", () => queriesUntilAnswer("db.prod", 5, ["svc.cluster.local", "cluster.local"], ["db.prod.svc.cluster.local."]) === 2);
```

## Qachon qo'llamaslik kerak

- **Hamma ilovada `ndots` ni 1 ga tushirish.** Ikki qismli ichki nomlar (`db.prod`) sekinlashadi va yangi xatolar paydo bo'lishi mumkin. Avval aniq nomlarni (tashqi API'lar) FQDN qiling va qaysi nomlar eng ko'p so'ralishini CoreDNS metrikalaridan aniqlang.
- **Konfiguratsiyaga `*.svc.cluster.local` ni "tezroq" deb yozish.** To'rt nuqtali nom ham `ndots:5` bilan 8 ta so'rov beradi (darsdagi real kuzatuv). Bir namespace ichida qisqa nom, boshqasida `<svc>.<ns>` yetarli; cluster domeni (`cluster.local`) o'zgarishi mumkin, uni kodga yozmang.
- **DNS keshini kutubxonada ham, CoreDNS'da ham, NodeLocal'da ham ishonib, TTL'ni e'tiborsiz qoldirish.** Headless Service'ning pod IP'lari tez o'zgaradi: uzoq yashovchi mijoz keshi eski IP'ni ushlab turadi. Client-side balansirovkada ro'yxatni vaqti-vaqti bilan yangilang.
- **Klaster ichida ham `Default` dnsPolicy ni shunchaki "standart" deb qo'yish.** U klaster nomlarini uzadi. `hostNetwork` pod'larda `ClusterFirstWithHostNet` esa ataylab qo'yiladi.
- **DNS'ni yagona haqiqat manbai deb qarash.** Pod ishga tushayotganda, EndpointSlice yangilanishidan oldin DNS eski javob bergan bo'lishi mumkin (kesh `cache 30`). Sog'liq tekshiruvi va retry baribir kerak.

## Production'da

Muammo simptomi bo'yicha yo'l:

1. **`ENOTFOUND` yoki `EAI_AGAIN` klaster ichida:** pod'dan `cat /etc/resolv.conf` (nameserver 10.43.0.10 mi?), `kubectl -n kube-system get pods -l k8s-app=kube-dns` va `kubectl get endpointslices -n kube-system -l kubernetes.io/service-name=kube-dns` (endpoint bormi?). `dnsPolicy` ni tekshiring (`Default`, hostNetwork).
2. **Qisqa nom ishlamayapti:** boshqa namespace'dami? `<svc>.<ns>` ni sinang. Nomda `_` yoki katta harf yo'qligini tekshiring.
3. **Tashqi nomlar sekin yoki CoreDNS yuklangan:** `coredns_dns_responses_total{rcode="NXDOMAIN"}` ulushi baland bo'lsa `ndots` va FQDN, NodeLocal DNSCache.
4. **CoreDNS CrashLoop va `Loop detected`:** node'ning resolv.conf'i (127.0.0.53) va `forward` sozlamasi.
5. **Tashqi nom hal bo'lmayapti, ichki ishlayapti:** `forward` upstream, firewall (UDP/TCP 53 node'dan tashqariga), korporativ resolver.

Nimani kuzatish: CoreDNS metrikalari (9153): `coredns_dns_requests_total`, `coredns_dns_responses_total` (rcode bo'yicha), `coredns_dns_request_duration_seconds`, `coredns_cache_hits_total`, `coredns_forward_requests_total`. CoreDNS kamida 2 replika bilan, `PodDisruptionBudget` va pod anti-affinity, node'larga teng taqsimlangan (topology spread) bo'lishi kerak. Katta klasterda replikalar sonini avtomatik moslashtirish (cluster-proportional-autoscaler) va NodeLocal DNSCache ko'riladi. `NetworkPolicy` (67-dars) ishlatilsa, pod'lardan `kube-system` dagi CoreDNS'ga UDP/TCP 53 ga ruxsat bermagan holda barcha chiqish trafigi to'xtaydi: bu birinchi navbatdagi tekshiruv.

## Xulosa

- kubelet har pod'ga `resolv.conf` yozadi: `nameserver` = `kube-dns` ClusterIP (k3s'da 10.43.0.10), `search <ns>.svc.cluster.local svc.cluster.local cluster.local`, `ndots:5`.
- `dnsPolicy` standarti `ClusterFirst`. `Default` node'ning resolv.conf'ini beradi va klaster nomlarini uzadi, `hostNetwork` pod'larda `ClusterFirstWithHostNet` kerak, `None` bilan hammasi `dnsConfig`da.
- Nuqtalar soni `ndots` dan kam nom avval search domain'lar bilan so'raladi: `google.com` va hatto `api.l65.svc.cluster.local` ham 8 ta so'rov (A+AAAA, 3 ta `NXDOMAIN`). Oxirgi nuqta bilan 2 ta.
- CoreDNS: `kubernetes` plugin Service, SRV, pod va `hostname.subdomain` yozuvlarini beradi, `forward` tashqi nomlarni uzatadi, `cache`, `loop`, `prometheus` va k3s'da `custom/*.override` import'lari bor.
- Narxni kamaytirish: FQDN (oxirgi nuqta), `ndots` ni pod darajasida sozlash (ichki ikki qismli nomlarga ehtiyot bo'lib), keepAlive va kesh, NodeLocal DNSCache.
