---
n: 67
slug: networkpolicy
title: "NetworkPolicy: default deny va ruxsatlar"
summary: "Kubernetes'da pod'lar default holatda hammasi bilan gaplasha oladi. NetworkPolicy shu ochiqlikni yopadi: pod'ni `podSelector` bilan tanlaydi, `policyTypes` bo'yicha izolyatsiya qiladi va faqat `ingress`/`egress` qoidalaridagi trafikka ruxsat beradi. Siyosatlar additive (ruxsatlar birlashadi, deny qoidasi yo'q), `from`/`to` ichida `podSelector`, `namespaceSelector` va `ipBlock`, bitta elementdagi AND va alohida elementlardagi OR farqi, default deny egress DNS'ni ham yopishi. Siyosatni CNI amalga oshiradi: k3s'da embedded kube-router netpol controller. Real k3s'da ruxsat va yopiq holatlar o'lchanadi, laboratoriyada selector mantig'i `ops.k8s.matches` bilan hisoblanadi."
duration: 60
sources:
  - id: k8s-netpol
    note: "Network Policies: izolyatsiya, additive qoidalar, podSelector/namespaceSelector/ipBlock, AND va OR, default deny namunalari, egress va DNS, hostNetwork"
  - id: k3s
    note: "Networking Services: k3s embedded network policy controller (kube-router netpol kutubxonasi) va --disable-network-policy"
quiz:
  - q: "Klasterda hech qanday NetworkPolicy yo'q. `ingest-api` pod'iga `staging` namespace'idagi sinov pod'i `curl` qila oladimi?"
    options:
      - "Yo'q: boshqa namespace'dan kiruvchi trafik default holatda bloklangan"
      - "Yo'q: `ClusterIP` Service o'z namespace'idan kelgan trafikni oladi"
      - "Ha: NetworkPolicy bo'lmasa pod'lar izolyatsiya qilinmagan bo'ladi"
      - "Ha, lekin ikkala pod ham bitta node'da joylashgan bo'lsagina"
    answer: 2
    explain: "Kubernetes tarmoq modeli pod'lar orasida hamma bilan aloqani beradi (62-dars). Namespace nomlar va RBAC uchun chegara, tarmoq uchun emas. Izolyatsiya faqat pod NetworkPolicy tomonidan tanlanganda boshlanadi. ClusterIP yoki node joylashuvi buni o'zgartirmaydi."
  - q: "Namespace'da faqat bitta siyosat bor: `podSelector: {}` va `policyTypes: [Ingress]`, `ingress` qoidasi yo'q. Nima bo'ladi?"
    options:
      - "Hech narsa o'zgarmaydi: qoidasi yo'q siyosat umuman e'tiborga olinmaydi"
      - "Hamma pod'ga kiruvchi trafik yopiladi, chiquvchi trafik ochiq qoladi"
      - "Hamma pod'ning kiruvchi va chiquvchi trafigi birgalikda yopiladi"
      - "Namespace ichidagi pod'lar ochiq qoladi, tashqaridan kirish esa yopiladi"
    answer: 1
    explain: "`podSelector: {}` namespace'dagi barcha pod'larni tanlaydi, `policyTypes` faqat Ingress'ni nomlaydi va ruxsat beruvchi qoida yo'q. Natija: kiruvchi trafik yopiq. Egress `policyTypes` da yo'q, shuning uchun izolyatsiya qilinmaydi. Namespace ichidagi trafik ham ruxsat olmaguncha yopiq."
  - q: "Quyidagi `ingress.from` ro'yxatida ikkita element bor: birinchisida `namespaceSelector: {matchLabels: {team: other}}`, ikkinchisida `podSelector: {matchLabels: {app: dashboard}}` (ikkalasi alohida `-` bilan). Kimga ruxsat beriladi?"
    options:
      - "`team=other` namespace'idagi `app=dashboard` label'li pod'larning o'ziga"
      - "Hech kimga: ikki xil selector bir-birining natijasini butunlay bekor qiladi"
      - "Faqat siyosat namespace'idagi hamma pod'ga, label'idan qat'i nazar"
      - "`team=other`dagi hamma pod va siyosat namespace'idagi `app=dashboard`ga"
    answer: 3
    explain: "Alohida `-` elementlari OR bilan birlashadi: biri namespace'ni, ikkinchisi siyosat namespace'idagi pod'larni tanlaydi. AND uchun ikkala selector bitta elementda (bitta `-` ostida) bo'lishi kerak. Bu real k3s'da ham o'lchandi: OR da `l67-ext/tester` ham, `l67/dashboard` ham o'tdi."
  - q: "Jamoa `dashboard` pod'iga default deny egress qo'ydi va `ingest-api:80` ga ruxsat berdi. Endi `wget http://ingest-api` `bad address` xatosi beradi. Nega?"
    options:
      - "Egress siyosati CoreDNS'ga ketadigan 53-port so'rovini ham yopgan"
      - "Service nomlari ingress siyosatida ruxsat berilgandagina hal bo'ladi"
      - "`ingest-api` pod'i o'chgan, shuning uchun Service nomi DNS'dan olingan"
      - "NetworkPolicy TCP'ni yopadi, DNS UDP'da ishlaydi, demak sabab CNI'da"
    answer: 0
    explain: "Default deny egress har qanday chiquvchi trafikni, jumladan kube-dns'ga UDP/TCP 53 ni ham yopadi. `bad address` aynan nom hal bo'lmaganini bildiradi. Yechim: `kube-system`dagi `k8s-app=kube-dns` pod'lariga 53 portga alohida egress qoidasi. UDP ham, TCP ham yopiladi."
  - q: "`ingest-api` ni `dashboard` ga ochish uchun nima to'g'ri: faqat `ingest-api` tomonida ingress qoidasi yozish yoki `dashboard` tomonida ham egress siyosati bo'lsa u yerda ham ruxsat kerakmi?"
    options:
      - "Maqsaddagi ingress qoidasi yetadi: egress siyosati javob trafigiga tegishli"
      - "Manbadagi egress qoidasi yetadi: maqsad ingress'i avtomatik ochiladi"
      - "Ikkalasi alohida tekshiriladi: izolyatsiyali tomonda ruxsat kerak"
      - "Ikkala tomonda qoida yozish shart: siyosati yo'q yo'nalish ham yopiq bo'ladi"
    answer: 2
    explain: "Ulanish ikki joyda tekshiriladi: manbada egress, maqsadda ingress. Pod biror yo'nalish bo'yicha siyosat tomonidan tanlanmagan bo'lsa, u yo'nalish ochiq. Shuning uchun faqat ingress izolyatsiyalangan klasterda egress qoidasi kerak emas. Tanlanmagan yo'nalishga qoida yozish shart emas va u yopiq hisoblanmaydi."
  - q: "Klaster kubeadm bilan, CNI sifatida faqat oddiy `bridge` plugin'i o'rnatilgan va networkpolicy controller yo'q. `kubectl apply` bilan default-deny siyosat yaratildi, API xatosiz qabul qildi. Trafik yopildimi?"
    options:
      - "Ha: API server siyosatni qabul qilgach, uni o'zi node'larda ijro etadi"
      - "Yo'q: ijro etuvchi CNI yoki controller bo'lmasa, siyosat ishlamaydi"
      - "Ha: kube-proxy siyosatni o'qib, kerakli iptables qoidalarini yozadi"
      - "Qisman: egress yopiladi, ingress uchun esa controller talab qilinadi"
    answer: 1
    explain: "NetworkPolicy API'si ijro mexanizmini o'z ichiga olmaydi: obyektni controller kuzatadi va dataplane qoidalariga aylantiradi (k3s'da embedded kube-router netpol kutubxonasi, Calico va Cilium'da o'zlari). Enforcement yo'q bo'lsa siyosat jim yaratiladi va himoya yo'q. kube-proxy Service uchun, siyosat uchun emas."
task:
  title: "NetworkPolicy peer mosligi"
  prompt: |
    `peerMatches(peer, policyNs, pod, nsLabels)` funksiyasini yozing: NetworkPolicy'ning bitta `from`/`to` elementi (`peer`) berilgan pod'ga mos kelsa `true` qaytaradi.

    Qoidalar (Kubernetes hujjatidagidek):

    - Faqat `podSelector` bo'lsa: pod **siyosat namespace'ida** (`policyNs`) bo'lishi va label'lari selector'ga mos kelishi kerak.
    - Faqat `namespaceSelector` bo'lsa: pod namespace'ining label'lari (`nsLabels`) selector'ga mos kelsa, shu namespace'dagi **hamma** pod mos.
    - Ikkalasi bitta elementda bo'lsa: ikkalasi ham mos kelishi kerak (AND).
    - `{}` bo'sh selector hammaga mos.

    Selector'larni tekshirish uchun `ops.k8s.parseSelector` va `ops.k8s.matches` ishlating (`matchLabels` ham, `matchExpressions` ham ishlaydi). Starter namespace'ni hisobga olmaydi va `namespaceSelector`ni e'tiborsiz qoldiradi. Testlar kichik misollarni, `matchExpressions` va bo'sh selector holatlarini tekshiradi.
  lang: ts
  starter: |
    type Labels = Record<string, string>;
    type Peer = { podSelector?: object; namespaceSelector?: object };
    const { parseSelector, matches } = ops.k8s;

    // Peer (from/to elementi) pod'ga mos keladimi?
    // policyNs - siyosat yashaydigan namespace, pod.ns - pod'ning namespace'i, nsLabels - shu namespace'ning label'lari
    function peerMatches(peer: Peer, policyNs: string, pod: { ns: string; labels: Labels }, nsLabels: Labels): boolean {
      // TODO: namespaceSelector bo'lmasa pod siyosat namespace'ida bo'lishi shart;
      // namespaceSelector bo'lsa namespace label'lari tekshiriladi;
      // ikkalasi bitta elementda bo'lsa ikkalasi ham mos kelishi kerak (AND)
      return matches(parseSelector(peer.podSelector), pod.labels);
    }

    const tester = { ns: "l67-ext", labels: { app: "dashboard" } };
    const other = { team: "other" };
    console.log("faqat podSelector:", peerMatches({ podSelector: { matchLabels: { app: "dashboard" } } }, "l67", tester, other));
    console.log("AND:", peerMatches({ namespaceSelector: { matchLabels: other }, podSelector: { matchLabels: { app: "dashboard" } } }, "l67", tester, other));
  solution: |
    type Labels = Record<string, string>;
    type Peer = { podSelector?: object; namespaceSelector?: object };
    const { parseSelector, matches } = ops.k8s;

    // Peer (from/to elementi) pod'ga mos keladimi?
    // policyNs - siyosat yashaydigan namespace, pod.ns - pod'ning namespace'i, nsLabels - shu namespace'ning label'lari
    function peerMatches(peer: Peer, policyNs: string, pod: { ns: string; labels: Labels }, nsLabels: Labels): boolean {
      const nsOk = peer.namespaceSelector ? matches(parseSelector(peer.namespaceSelector), nsLabels) : pod.ns === policyNs;
      const podOk = peer.podSelector ? matches(parseSelector(peer.podSelector), pod.labels) : true;
      return nsOk && podOk;
    }

    const tester = { ns: "l67-ext", labels: { app: "dashboard" } };
    const other = { team: "other" };
    console.log("faqat podSelector:", peerMatches({ podSelector: { matchLabels: { app: "dashboard" } } }, "l67", tester, other));
    console.log("AND:", peerMatches({ namespaceSelector: { matchLabels: other }, podSelector: { matchLabels: { app: "dashboard" } } }, "l67", tester, other));
  solutionNotes: |
    - `namespaceSelector` berilmagan bo'lsa, `podSelector` faqat siyosat yashaydigan namespace'dagi pod'larni tanlaydi. Boshqa namespace'dagi bir xil label'li pod mos kelmaydi: real k3s'da `l67-ext/tester` shu sababli yopiq qoldi.
    - `namespaceSelector` bo'lsa namespace label'lari tekshiriladi, namespace nomi emas. Namespace'ga avtomatik qo'yiladigan `kubernetes.io/metadata.name` label'i nom bo'yicha tanlash uchun ishlatiladi.
    - Bitta elementdagi ikkala selector AND: `nsOk && podOk`. OR esa chaqiruvchi tomonda ro'yxat elementlari bo'yicha `some` bilan bajariladi.
    - Selector berilmagan tomon shartni chiqarib tashlaydi (`true`), bo'sh `{}` selector esa hammaga mos. Ikkalasini farqlash uchun `peer.podSelector ? ... : true` shaklida tekshiring.
  checklist:
    - "namespaceSelector yo'q bo'lsa pod siyosat namespace'ida bo'lishi shart"
    - "namespaceSelector namespace label'lari bo'yicha tekshiriladi"
    - "Bitta elementdagi ikkala selector AND bilan birlashadi"
    - "Bo'sh selector hamma narsaga mos, berilmagan selector shartni olib tashlaydi"
---

## Muammo

`ingest-api` va `worker` uchun alohida namespace ochilgan, PostgreSQL esa shu klasterda ishlaydi. Bir kuni `staging` namespace'idagi sinov pod'i noto'g'ri `DATABASE_URL` bilan ishga tushdi va production bazasiga ulanib, sinov yozuvlarini qo'shdi. Hech qanday xato chiqmadi: ulanish ochildi, parol esa `ConfigMap` ichida nusxalangan edi. Boshqa kun `dashboard` ichidagi zaif kutubxona orqali tashqaridan buyruq bajarildi va hujumchi shu pod'dan klasterdagi har bir IP'ga port skanerlashni boshladi.

Ikkala holatda sabab bir xil: Kubernetes tarmoq modeli (62-dars) har pod'ga hamma boshqa pod'ga NAT'siz yetish huquqini beradi. Namespace nomlar va RBAC ruxsatlari uchun chegara (51-dars), tarmoq uchun emas. Default holatda `ingest-api` ga ham, bazaga ham klasterdagi har qanday pod yo'l topa oladi. "Faqat `dashboard` ga ruxsat berilsin" degan qoidani Service'da, Deployment'da yoki RBAC'da ifodalab bo'lmaydi. Buning uchun alohida resurs bor: NetworkPolicy. Bu dars uning qanday ishlashini, nega siyosatlar faqat ruxsat beradi va nega bitta noto'g'ri `-` belgisi qoidani butunlay o'zgartirishini ko'rsatadi.

## Asosiy g'oya

### Izolyatsiya: tanlanmagan pod ochiq

NetworkPolicy namespace ichidagi obyekt. Uning `spec.podSelector` maydoni shu namespace'dagi qaysi pod'larga siyosat qo'llanishini aytadi. Bo'sh `podSelector: {}` namespace'dagi hamma pod'ni tanlaydi. `spec.policyTypes` qaysi yo'nalishlar uchun siyosat ekanini beradi: `Ingress` (pod'ga kiruvchi), `Egress` (pod'dan chiquvchi) yoki ikkalasi. Agar `policyTypes` ko'rsatilmasa, `Ingress` doim qo'shiladi, `Egress` esa faqat `egress` qoidalari bo'lsa qo'shiladi.

Asosiy qoida shu: pod biror yo'nalishda kamida bitta siyosat bilan tanlangan bo'lsa, shu yo'nalishda u **izolyatsiya qilingan** hisoblanadi va faqat siyosatlar ruxsat bergan trafik o'tadi. Hech bir siyosat tanlamagan yo'nalish ochiq qoladi. Shuning uchun "default deny" alohida sozlama emas: u bo'sh qoidali siyosat bo'lib, hamma pod'ni tanlaydi va hech nimaga ruxsat bermaydi:

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: default-deny-ingress, namespace: l67 }
spec:
  podSelector: {}
  policyTypes: [Ingress]
```

### Siyosatlar faqat ruxsat beradi

NetworkPolicy'da deny qoidasi yo'q. Har siyosat ruxsatlar to'plamini beradi, pod'ga tegishli barcha siyosatlar ruxsatlarining birlashmasi (union) amal qiladi. Hujjat buni siyosatlar o'zaro "conflict" qilmaydi, additive deb ifodalaydi. Natija: siyosat qo'shish trafikni faqat ochadi. Biror ruxsatni qaytarib yopish uchun uni bergan siyosatni o'zgartirish yoki o'chirish kerak. Ikkinchi natija: tartibning ahamiyati yo'q, birinchi mos kelgan qoida degan tushuncha yo'q.

### Ruxsat qoidasi: from/to va ports

`ingress` ro'yxatidagi har bir qoida `from` (kim) va `ports` (qaysi portga) maydonlaridan iborat. Egress'da `from` o'rniga `to`. `from`/`to` ro'yxatining har bir elementi (peer) uchta turdan birini beradi:

| Peer | Nimani tanlaydi |
| --- | --- |
| `podSelector` | **Siyosat namespace'idagi** label'i mos pod'lar |
| `namespaceSelector` | Label'i mos namespace'lardagi **hamma** pod'lar |
| `podSelector` + `namespaceSelector` (bitta elementda) | Mos namespace'lardagi mos pod'lar (AND) |
| `ipBlock` | CIDR diapazondagi manzillar (odatda klaster tashqarisi) |

Bir qoida ichida `from` ro'yxati va `ports` ro'yxati AND, ro'yxat elementlari esa OR: trafik shu qoidaga mos kelishi uchun manba `from` elementlaridan birining ostiga tushishi va port `ports` dan biriga tengligi kerak. `from` ko'rsatilmasa yoki bo'sh bo'lsa, manba cheklanmaydi. `ports` ko'rsatilmasa, port cheklanmaydi.

Eng ko'p xato qilinadigan joy: ikki selector bitta `-` ostida yoki ikkita `-` ostida. YAML'dagi farq bitta tire, ma'no butunlay boshqacha:

```yaml
# AND: team=other namespace'idagi app=dashboard pod'lar
- from:
  - namespaceSelector: { matchLabels: { team: other } }
    podSelector: { matchLabels: { app: dashboard } }

# OR: team=other namespace'idagi HAMMA pod VA siyosat namespace'idagi app=dashboard
- from:
  - namespaceSelector: { matchLabels: { team: other } }
  - podSelector: { matchLabels: { app: dashboard } }
```

### Kim ijro etadi

API server NetworkPolicy obyektini boshqa obyekt kabi etcd'ga yozadi (47-dars) va ishi shu bilan tugaydi. Paketni to'xtatadigan narsa CNI plugin yoki unga biriktirilgan controller: u siyosatlarni kuzatadi (46-48-darslardagi watch va informer mexanizmi bilan) va dataplane qoidalariga (iptables, nftables, eBPF) aylantiradi. Hamma CNI buni qilmaydi. Enforcement yo'q klasterda siyosat xatosiz yaratiladi va hech nimani yopmaydi: bu eng xavfli holat, chunki xavfsizlik bor deb o'ylanadi.

k3s'ning default CNI'si flannel, flannel o'zi siyosat ijro etmaydi. k3s hujjatiga ko'ra k3s'ga embedded network policy controller kiritilgan: u kube-router'ning netpol kutubxonasi, boshqa kube-router funksiyalari yo'q. U `--disable-network-policy` bayrog'i bilan o'chiriladi (boshqa CNI qo'yilganda shu tavsiya etiladi). Bu klasterda ham ishlayotganini iptables zanjirlari ko'rsatadi: `iptables -S | grep KUBE-NWPLCY` har siyosat uchun zanjir yaratilganini beradi.

```mermaid
flowchart TD
    A["Paket: manba pod -> maqsad pod"] --> B{"Manba pod egress bo'yicha tanlanganmi?"}
    B -- "yo'q" --> D
    B -- "ha" --> C{"Egress qoidalaridan biri mos kelsa"}
    C -- "yo'q" --> X["Yopiq"]
    C -- "ha" --> D{"Maqsad pod ingress bo'yicha tanlanganmi?"}
    D -- "yo'q" --> OK["Ruxsat"]
    D -- "ha" --> E{"Ingress qoidalaridan biri mos kelsa"}
    E -- "yo'q" --> X
    E -- "ha" --> OK
```

## Chuqurroq: egress, DNS, stateful va chegaralar

### Egress va DNS

Default deny egress pod'ning har qanday chiquvchi trafigini yopadi. Bu DNS'ni ham o'z ichiga oladi: pod CoreDNS'ga UDP (katta javoblarda TCP) 53 portga so'rov yuboradi (65-dars). Shuning uchun egress siyosati yozgan har kim DNS uchun alohida qoida qo'shishi kerak: `kube-system` namespace'idagi `k8s-app=kube-dns` pod'lariga 53 portga. `namespaceSelector` da namespace'ni nomi bilan tanlash uchun Kubernetes har namespace'ga `kubernetes.io/metadata.name` label'ini avtomatik qo'yadi. Alomat: ilova "connection refused" yoki timeout emas, `bad address` yoki `getaddrinfo EAI_AGAIN` xatosini beradi.

### Javob trafigi va Service

Siyosatlar stateful: ruxsat berilgan ulanishning javob paketlari alohida qoidasiz qaytadi. Shuning uchun `dashboard -> ingest-api:80` ruxsat etilgan bo'lsa, `ingest-api` tomonida `dashboard` ga qarshi egress qoidasi yozish kerak emas. Service ClusterIP orqali ulanish ham siyosatga bo'ysunadi: kube-proxy manzilni (63-dars) backend pod IP'siga almashtirgandan keyin siyosat pod IP bo'yicha tekshiriladi. Yani siyosatda Service nomi yoki ClusterIP yozilmaydi, faqat pod'lar.

### Portlar va yangi imkoniyatlar

`ports` elementida `protocol` (default TCP), `port` (raqam yoki nomli port) va `endPort` bor. `endPort` diapazon beradi (`port` dan `endPort` gacha), uni faqat `port` bilan birga va `port` dan kichik bo'lmagan qiymat bilan berish mumkin. `endPort`ni CNI plugin qo'llab-quvvatlashi kerak, aks holda siyosat noto'g'ri talqin qilinishi mumkin: plugin hujjatini tekshiring.

### Nima NetworkPolicy emas

- L3/L4 filtr. HTTP yo'li, metod, JWT, mTLS identifikatori haqida bilmaydi (70-darsda service mesh bu bo'shliqni to'ldiradi).
- `ipBlock` asosan klaster tashqarisidagi manzillar uchun. Pod IP'lari o'zgaruvchan, ularni `ipBlock` bilan tanlash noto'g'ri. Klasterdan tashqari trafikda manba IP Service yoki load balancer tufayli qayta yozilishi mumkin va natija plugin'ga bog'liq.
- `hostNetwork` pod'lar uchun xulq hujjatda aniqlanmagan: plugin ularni alohida ajrata olsa siyosat qo'llanadi, bo'lmasa node IP bilan bir xil ko'riladi.
- Siyosat jurnali, cluster-miqyosdagi deny yoki qoidalar ustuvorligi standart NetworkPolicy API'sida yo'q: ular alohida loyiha (network-policy-api) yoki CNI'ning o'z CRD'lari orqali beriladi.

### k3s'da yopiq trafik qanday ko'rinadi

Real k3s'da yopilgan ulanish timeout bermadi, darhol `Connection refused` bilan tugadi. Ya'ni kube-router bu klasterda yopiq paketni indamay tashlamaydi, rad etadi. Boshqa CNI'larda (masalan, DROP ishlatadiganlarda) o'sha holat timeout bo'lishi mumkin. Bu `connect timeout` sozlamalari va readiness probe'lar kutishiga ta'sir qiladi: rad etilgan ulanish tez xato beradi, tashlangan paket esa butun timeout'ni kutishga majbur qiladi.

## Misol: real k3s va selector mantig'i

Avval real klasterda. `l67` namespace'ida `ingest-api` (nginx), `dashboard` va `stranger` pod'lari (busybox) bor. Ikkinchi `l67-ext` namespace'ida `team=other` label'li namespace ichida `app=dashboard` label'li `tester` pod'i. Har holatda uchta pod `ingest-api.l67` ga `wget` qiladi.

```bash
kubectl -n l67 exec dashboard -- wget -q -T 3 -O /dev/null http://ingest-api.l67
kubectl apply -f deny.yaml                       # default-deny-ingress
kubectl apply -f allow.yaml                      # podSelector: app=dashboard
kubectl apply -f and.yaml                        # namespaceSelector + podSelector bitta elementda
kubectl apply -f or.yaml                         # ikki element
```

```text
# policy yo'q
l67/dashboard          -> ingest-api.l67                     OK
l67/stranger           -> ingest-api.l67                     OK
l67-ext/tester         -> ingest-api.l67                     OK
# default-deny-ingress
l67/dashboard          -> ingest-api.l67                     can't connect to remote host (10.43.53.46): Connection refused
l67/stranger           -> ingest-api.l67                     can't connect to remote host (10.43.53.46): Connection refused
l67-ext/tester         -> ingest-api.l67                     can't connect to remote host (10.43.53.46): Connection refused
# allow-dashboard (podSelector)
l67/dashboard          -> ingest-api.l67                     OK
l67/stranger           -> ingest-api.l67                     can't connect to remote host (10.43.53.46): Connection refused
l67-ext/tester         -> ingest-api.l67                     can't connect to remote host (10.43.53.46): Connection refused
# AND: bitta element ichida namespaceSelector + podSelector
l67/dashboard          -> ingest-api.l67                     can't connect to remote host (10.43.53.46): Connection refused
l67/stranger           -> ingest-api.l67                     can't connect to remote host (10.43.53.46): Connection refused
l67-ext/tester         -> ingest-api.l67                     OK
# OR: ikki element
l67/dashboard          -> ingest-api.l67                     OK
l67/stranger           -> ingest-api.l67                     can't connect to remote host (10.43.53.46): Connection refused
l67-ext/tester         -> ingest-api.l67                     OK
```

Natijalar mexanizmni ketma-ket ko'rsatadi. Siyosat yo'q: hamma o'tadi, boshqa namespace'dagi `tester` ham. Default deny: hech kim o'tmaydi, hatto `dashboard`. `podSelector` ruxsati: faqat o'sha namespace'dagi `dashboard`; `l67-ext` dagi `tester` ham `app=dashboard` label'iga ega, lekin namespace'i boshqa, shuning uchun yopiq. AND: faqat `team=other` namespace'idagi `app=dashboard`, ya'ni `tester`; `l67/dashboard` esa yopilib qoldi. OR: ikkala guruh o'tdi. Yagona tire farqi shu.

Endi egress. `dashboard` pod'iga faqat `ingest-api:80` ga chiqishga ruxsat beruvchi egress siyosati qo'yilgach, ClusterIP orqali ulanish ishladi, nom orqali ulanish ishlamadi. DNS qoidasi qo'shilgach, nom ham ishladi:

```text
# egress faqat ingest-api:80
l67/dashboard          -> ingest-api.l67                     bad address 'ingest-api.l67'
ClusterIP orqali: OK
# DNS ruxsati bilan
l67/dashboard          -> ingest-api.l67                     OK
```

Siyosatning o'zi `kubectl describe` da shunday ko'rinadi:

```bash
kubectl -n l67 get networkpolicy
kubectl -n l67 describe networkpolicy allow-dashboard
```

```text
NAME                   POD-SELECTOR     AGE
allow-dashboard        app=ingest-api   4s
default-deny-ingress   <none>           8s
Name:         allow-dashboard
Namespace:    l67
Created on:   2026-12-16 03:39:39 +0000 UTC
Labels:       <none>
Annotations:  <none>
Spec:
  PodSelector:     app=ingest-api
  Allowing ingress traffic:
    To Port: 80/TCP
    From:
      PodSelector: app=dashboard
  Not affecting egress traffic
  Policy Types: Ingress
```

`POD-SELECTOR` ustunida default deny uchun `<none>` turibdi: bo'sh `podSelector: {}` hamma pod'ni tanlaydi, `describe` uni shunday ko'rsatadi.

### Laboratoriyada siyosat evaluatori

Laboratoriya modelida `NetworkPolicy` resurs turi yo'q (u klaster modelida qo'llab-quvvatlanmaydi), shuning uchun evaluatorni o'zimiz yozamiz: u faqat selector'lar uchun `ops.k8s.parseSelector` va `ops.k8s.matches` ni ishlatadi, qolgan qoidalar yuqoridagi bo'limdagidek. Shu evaluator real klasterdagi jadvalni qayta ishlab chiqaradi, so'ng egress va DNS holatini hisoblaydi. Uzluksiz tekshiruv ahamiyatli: bu kodni CI'da manifestlarga qarshi ishlatib, "siyosat yozildi, lekin kerakli trafikni yopib qo'ydi" xatosini deploy'dan oldin ushlash mumkin.

```ops run
type Labels = Record<string, string>;
type Pod = { ns: string; name: string; labels: Labels };
const { parseSelector, matches } = ops.k8s;

const nsLabels: Record<string, Labels> = {
  l67: { "kubernetes.io/metadata.name": "l67", team: "telemetry" },
  "l67-ext": { "kubernetes.io/metadata.name": "l67-ext", team: "other" },
  "kube-system": { "kubernetes.io/metadata.name": "kube-system" },
};
const pods: Pod[] = [
  { ns: "l67", name: "ingest-api", labels: { app: "ingest-api" } },
  { ns: "l67", name: "dashboard", labels: { app: "dashboard" } },
  { ns: "l67", name: "stranger", labels: { app: "stranger" } },
  { ns: "l67-ext", name: "tester", labels: { app: "dashboard" } },
  { ns: "kube-system", name: "coredns", labels: { "k8s-app": "kube-dns" } },
];
const podByName = (n: string) => pods.find((p) => p.name === n)!;

// Bitta peer (from/to elementi) podga mosmi
function peerMatches(peer: any, policyNs: string, pod: Pod): boolean {
  if (peer.ipBlock) return false; // pod IP modelda yo'q
  const nsOk = peer.namespaceSelector ? matches(parseSelector(peer.namespaceSelector), nsLabels[pod.ns]) : pod.ns === policyNs;
  const podOk = peer.podSelector ? matches(parseSelector(peer.podSelector), pod.labels) : true;
  return nsOk && podOk;
}
function portOk(ports: any[] | undefined, port: number, proto: string): boolean {
  if (!ports?.length) return true;
  return ports.some((p) => (p.protocol ?? "TCP") === proto && (p.port === undefined || (port >= p.port && port <= (p.endPort ?? p.port))));
}
// dir: "Ingress" | "Egress"; self = siyosat qo'llanadigan pod, other = narigi tomon
function allowed(policies: any[], dir: "Ingress" | "Egress", self: Pod, other: Pod, port: number, proto: string): boolean {
  const key = dir === "Ingress" ? "ingress" : "egress", peerKey = dir === "Ingress" ? "from" : "to";
  const selecting = policies.filter((p) => {
    const types = p.spec.policyTypes ?? ["Ingress", ...(p.spec.egress ? ["Egress"] : [])];
    return p.metadata.namespace === self.ns && types.includes(dir) && matches(parseSelector(p.spec.podSelector), self.labels);
  });
  if (!selecting.length) return true; // hech qaysi siyosat tanlamagan: izolyatsiya yo'q
  return selecting.some((p) => (p.spec[key] ?? []).some((r: any) =>
    portOk(r.ports, port, proto) && (!r[peerKey]?.length || r[peerKey].some((peer: any) => peerMatches(peer, p.metadata.namespace, other)))));
}
// Ulanish uchun ikkala tomon ham ruxsat berishi kerak: manba egress'i va maqsad ingress'i
const connect = (policies: any[], src: string, dst: string, port = 80, proto = "TCP") => {
  const s = podByName(src), d = podByName(dst);
  return allowed(policies, "Egress", s, d, port, proto) && allowed(policies, "Ingress", d, s, port, proto);
};
const load = (...docs: string[]) => docs.map((d) => ops.yaml.parse(d));

const deny = `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: default-deny-ingress, namespace: l67 }
spec: { podSelector: {}, policyTypes: [Ingress] }`;
const allowDash = (from: string) => `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: allow-dashboard, namespace: l67 }
spec:
  podSelector: { matchLabels: { app: ingest-api } }
  policyTypes: [Ingress]
  ingress:
  - from:
${from}
    ports: [{ protocol: TCP, port: 80 }]`;
const AND = `    - namespaceSelector: { matchLabels: { team: other } }
      podSelector: { matchLabels: { app: dashboard } }`;
const OR = `    - namespaceSelector: { matchLabels: { team: other } }
    - podSelector: { matchLabels: { app: dashboard } }`;
const SAME = `    - podSelector: { matchLabels: { app: dashboard } }`;

const scenarios: [string, any[]][] = [
  ["policy yo'q", []],
  ["default-deny-ingress", load(deny)],
  ["+ podSelector", load(deny, allowDash(SAME))],
  ["AND (bitta element)", load(allowDash(AND))],
  ["OR (ikki element)", load(allowDash(OR))],
];
const rows = scenarios.map(([name, pol]) => ({
  stsenariy: name,
  dashboard: connect(pol, "dashboard", "ingest-api") ? "OK" : "yopiq",
  stranger: connect(pol, "stranger", "ingest-api") ? "OK" : "yopiq",
  "l67-ext/tester": connect(pol, "tester", "ingest-api") ? "OK" : "yopiq",
}));
ops.table(rows);

// Egress: dashboard faqat ingest-api:80 ga chiqa oladi
const egress = (extra: string) => `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: { name: dashboard-egress, namespace: l67 }
spec:
  podSelector: { matchLabels: { app: dashboard } }
  policyTypes: [Egress]
  egress:
  - to:
    - podSelector: { matchLabels: { app: ingest-api } }
    ports: [{ protocol: TCP, port: 80 }]${extra}`;
const dnsRule = `
  - to:
    - namespaceSelector: { matchLabels: { kubernetes.io/metadata.name: kube-system } }
      podSelector: { matchLabels: { k8s-app: kube-dns } }
    ports: [{ protocol: UDP, port: 53 }, { protocol: TCP, port: 53 }]`;
for (const [name, extra] of [["faqat ingest-api", ""], ["+ DNS qoidasi", dnsRule]]) {
  const pol = load(egress(extra));
  console.log(`${name}: ingest-api:80=${connect(pol, "dashboard", "ingest-api")} coredns:53/UDP=${connect(pol, "dashboard", "coredns", 53, "UDP")}`);
}
```

```text
 stsenariy            | dashboard | stranger | l67-ext/tester
----------------------+-----------+----------+----------------
 policy yo'q          | OK        | OK       | OK
 default-deny-ingress | yopiq     | yopiq    | yopiq
 + podSelector        | OK        | yopiq    | yopiq
 AND (bitta element)  | yopiq     | yopiq    | OK
 OR (ikki element)    | OK        | yopiq    | OK
faqat ingest-api: ingest-api:80=true coredns:53/UDP=false
+ DNS qoidasi: ingest-api:80=true coredns:53/UDP=true
```

Jadval real k3s natijasi bilan qator-qator mos: `policy yo'q` hamma uchun `OK`, default deny hammasini yopadi, `podSelector` faqat `dashboard`ga, AND faqat `l67-ext/tester`ga, OR ikkalasiga ruxsat beradi. Egress qismida `faqat ingest-api` holatida `ingest-api:80` ochiq, `coredns:53/UDP` yopiq; DNS qoidasi qo'shilgach ikkalasi ochiq. Bu real klasterdagi `bad address` xatosining sababi.

### Mashq: peer mosligi

Evaluatorning eng nozik joyi `peerMatches`: namespace'ni hisobga olish va AND/OR farqi. Shu funksiyani o'zingiz yozing. Starter faqat `podSelector` ni tekshiradi va namespace'ni umuman hisobga olmaydi, shuning uchun testlardan yiqiladi.

```ops run
type Labels = Record<string, string>;
type Peer = { podSelector?: object; namespaceSelector?: object };
const { parseSelector, matches } = ops.k8s;

// Peer (from/to elementi) pod'ga mos keladimi?
// policyNs - siyosat yashaydigan namespace, pod.ns - pod'ning namespace'i, nsLabels - shu namespace'ning label'lari
function peerMatches(peer: Peer, policyNs: string, pod: { ns: string; labels: Labels }, nsLabels: Labels): boolean {
  // TODO: namespaceSelector bo'lmasa pod siyosat namespace'ida bo'lishi shart;
  // namespaceSelector bo'lsa namespace label'lari tekshiriladi;
  // ikkalasi bitta elementda bo'lsa ikkalasi ham mos kelishi kerak (AND)
  return matches(parseSelector(peer.podSelector), pod.labels);
}

const tester = { ns: "l67-ext", labels: { app: "dashboard" } };
const other = { team: "other" };
console.log("faqat podSelector:", peerMatches({ podSelector: { matchLabels: { app: "dashboard" } } }, "l67", tester, other));
console.log("AND:", peerMatches({ namespaceSelector: { matchLabels: other }, podSelector: { matchLabels: { app: "dashboard" } } }, "l67", tester, other));
```

```ops test
const dashSel = { podSelector: { matchLabels: { app: "dashboard" } } };
const same = { ns: "l67", labels: { app: "dashboard", tier: "web" } };
const ext = { ns: "l67-ext", labels: { app: "dashboard" } };
check("faqat podSelector: boshqa namespace'dagi pod mos kelmaydi", () => peerMatches(dashSel, "l67", ext, { team: "other" }) === false);
check("faqat podSelector: o'sha namespace'dagi pod mos keladi", () => peerMatches(dashSel, "l67", same, { team: "telemetry" }) === true);
check("faqat namespaceSelector: namespace'dagi har qanday pod mos", () => peerMatches({ namespaceSelector: { matchLabels: { team: "other" } } }, "l67", { ns: "l67-ext", labels: { app: "x" } }, { team: "other" }) === true);
check("AND: namespace mos, pod label mos emas -> false", () => peerMatches({ namespaceSelector: { matchLabels: { team: "other" } }, podSelector: { matchLabels: { app: "api" } } }, "l67", ext, { team: "other" }) === false);
check("matchExpressions In: env=dev mos, env=prod mos emas", () => {
  const peer = { namespaceSelector: { matchExpressions: [{ key: "env", operator: "In", values: ["staging", "dev"] }] } };
  return peerMatches(peer, "a", { ns: "b", labels: {} }, { env: "dev" }) && !peerMatches(peer, "a", { ns: "b", labels: {} }, { env: "prod" });
});
check("bo'sh namespaceSelector {} hamma namespace'ni tanlaydi", () => peerMatches({ namespaceSelector: {} }, "l67", ext, {}) === true);
```

## Qachon qo'llamaslik kerak

- **Enforcement yo'q klasterda.** Plugin siyosatni ijro etmasa, siyosat yozish bema'ni xavfsizlik hissini beradi. Yangi klasterda birinchi navbatda o'ziga xos sinov o'tkazing: yopiq bo'lishi kerak bo'lgan ulanish haqiqatan yopiladimi.
- **Hamma narsani bir vaqtda yopish.** Production namespace'iga default deny egress qo'yish DNS, metrics scrape (Prometheus), kubelet probe'lari va tashqi API chaqiruvlarini birdan uzishi mumkin. Avval ruxsat etilgan aloqalarni xaritaga tushiring (tarmoq loglari, flow monitoring), keyin namespace bo'yicha ingress, undan keyin egress.
- **NetworkPolicy'ni autentifikatsiya o'rniga ishlatish.** Siyosat "qaysi pod'lar" (label'lar) bo'yicha ishlaydi, "kim" bo'yicha emas. Label'ni o'zgartirish huquqi bor foydalanuvchi pod'ni boshqa selector'ga tushira oladi. L7 va identifikator uchun mTLS va authorization policy kerak (70-dars).
- **Pod IP yoki Service IP'ni qoidaga yozish.** `ipBlock` bilan o'zgaruvchan pod IP'larini ushlashga urinmang. Selector'lardan foydalaning.
- **Murakkab, ko'p namespace'li qoidalar uchun faqat NetworkPolicy.** Klaster miqyosidagi baseline (hamma namespace uchun default deny) har namespace'ga siyosat nusxalashni talab qiladi. Bunda CNI'ning cluster-miqyosdagi siyosatlari yoki admission policy (Kyverno) bilan avtomatik yaratish qulayroq.

## Production'da

- **Tekshiruv:** siyosat yozgach, ruxsat berilgan va berilmagan ulanishni ikkalasini ham sinang (`kubectl exec ... -- wget -T 3`). Faqat "ishlayapti" tekshiruvi yetarli emas.
- **Boshlang'ich tartib:** har namespace'ga `default-deny-ingress`, keyin servis-servis ruxsatlar. Egress'ni alohida bosqichda, DNS qoidasi bilan birga qo'shing.
- **Label'larni siyosat bilan birga rejalashtiring:** `app` yoki `app.kubernetes.io/name` kabi izchil label'lar selector'larni ixcham qiladi. Selector'ga tushadigan label'lar deploy'da kim o'zgartirishini RBAC bilan cheklang.
- **Namespace label'lari:** `namespaceSelector` ishlashi uchun namespace'larda label bo'lishi kerak (yoki `kubernetes.io/metadata.name` ni ishlating).
- **Ko'rinish:** yopilgan paketlar jurnalini yoqing (k3s'da kube-router `NFLOG` qoidalarini yozadi, `iptables -S` da `DROP by policy` prefiksi ko'rinadi). Ilovada `ECONNREFUSED` va `EAI_AGAIN` xatolari ko'payishi siyosat bilan bog'liq bo'lishi mumkin.
- **Mesh bilan birga:** service mesh (70-dars) HBONE yoki sidecar trafigi uchun alohida portlar ishlatadi. NetworkPolicy'ni mesh'siz yozgan bo'lsangiz, mesh qo'shganda ularni qayta ko'rib chiqing.

## Xulosa

- Default holatda pod'lar hammasi bilan gaplasha oladi. NetworkPolicy faqat pod uni tanlaganda va faqat shu yo'nalishda izolyatsiya boshlaydi.
- Siyosatlar faqat ruxsat beradi, additive: ruxsatlar birlashadi, deny qoidasi yo'q. Default deny bo'sh qoidali, hammani tanlaydigan siyosat.
- `from`/`to` ichida bitta element ichidagi selector'lar AND, alohida elementlar OR. Bitta tire `l67/dashboard` va `l67-ext/tester` orasidagi farqni o'zgartiradi.
- Default deny egress DNS'ni ham yopadi: `kube-dns` ga 53 portga (UDP va TCP) alohida ruxsat kerak, alomat `bad address`.
- Siyosatni CNI ijro etadi. k3s'da embedded kube-router netpol controller ishlaydi va bu klasterda yopiq trafik `Connection refused` bilan tugadi. Enforcement yo'q klasterda siyosat jim ishlamaydi.
- NetworkPolicy L3/L4 filtr: identifikator va HTTP darajasidagi qoidalar uchun mesh kerak (70-dars).
