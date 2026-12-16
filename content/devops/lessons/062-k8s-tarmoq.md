---
n: 62
slug: k8s-tarmoq
title: "Kubernetes tarmoq modeli: pod IP va CNI"
summary: "Kubernetes tarmoq modelining to'rt qoidasi: har pod'ning o'z IP'si, pod'lar orasida NAT yo'q, node agent'lari pod'larga yetadi, Service barqaror manzil beradi. Bu model Kubernetes'ning o'zida emas, CNI plugin'da amalga oshadi: CNI spetsifikatsiyasi (ADD, DEL, CHECK, GC, VERSION, muhit o'zgaruvchilari va stdin'dagi JSON), host-local IPAM'ning round-robin algoritmi, node'ga ajratilgan podCIDR (default /24), flannel'ning cni0 bridge, veth juftligi va VXLAN (flannel.1, MTU 1350). Real k3s node'da pod ichidagi eth0, veth'ning host tomoni, cni0 va nginx jurnalida ko'rinadigan manba IP olinadi, laboratoriyada podCIDR bo'yicha pod IP'lar va round-robin IPAM mashq qilinadi."
duration: 55
sources:
  - id: k8s-networking
    note: "Cluster Networking: pod, Service va node IP diapazonlari, tarmoq modelini CNI plugin'lar amalga oshirishi"
  - id: cni-spec
    note: "CNI SPEC.md: CNI_COMMAND, CNI_CONTAINERID, CNI_NETNS, CNI_IFNAME, stdin konfiguratsiyasi, ADD/DEL/CHECK/GC/VERSION va attachment tushunchasi"
  - id: k8s-services-networking
    note: "Services, Load Balancing, and Networking: Kubernetes tarmoq modelining qoidalari (pod IP, NAT'siz pod-pod aloqa, node agent'lari)"
quiz:
  - q: "`ingest-api` pod'i boshqa node'dagi `worker` pod'iga `curl 10.42.1.5:8080` qiladi. `ingest-api` Node.js kodi `req.socket.remoteAddress`ni `worker` ning IP'si deb ko'rishi kerakmi?"
    options:
      - "Yo'q: kube-proxy manbani node IP'siga almashtiradi"
      - "Yo'q: flannel har bir paketni masquerade qiladi"
      - "Ha: Kubernetes tarmoq modeli pod'lar orasida NAT'siz aloqani talab qiladi, manba IP o'zgarmay yetib boradi"
      - "Faqat bir node ichida, node'lar orasida har doim NAT bor"
    answer: 2
    explain: "Model qoidasi: barcha pod'lar bir-biri bilan NAT'siz gaplashadi, node'lar bir xil yoki turlicha bo'lishidan qat'i nazar. flannel masquerade qoidalari faqat pod'dan klaster tashqarisiga ketgan trafikka tegadi. kube-proxy esa faqat Service IP'ga yo'naltirilgan trafikda ishlaydi, to'g'ridan-to'g'ri pod IP'ga emas."
  - q: "Katta javoblar (masalan 200 KB JSON) qaytaradigan `ingest-api` boshqa node'dagi pod'dan chaqirilganda osilib qoladi, kichik javoblar ishlaydi. Pod'ning `eth0` MTU'si 1500, node'ning `eth0` MTU'si 1500. Eng ehtimolli sabab?"
    options:
      - "Overlay (VXLAN) sarlavhasi uchun joy yo'q: pod MTU'si node MTU'sidan kamida 50 bayt kam bo'lishi kerak, aks holda katta paketlar fragment bo'lmaydi yoki yo'qoladi"
      - "CoreDNS javobni keshlamagan"
      - "Service'da `sessionAffinity: ClientIP` yoqilgan"
      - "podCIDR /24 emas, /16 bo'lishi kerak"
    answer: 0
    explain: "VXLAN har paketga 50 baytlik o'rash qo'shadi. Shu sababli real klasterda flannel pod MTU'sini node MTU'sidan 50 kam qiladi (bu darsdagi node'da 1400 va 1350). Pod MTU'si noto'g'ri sozlansa, kichik so'rovlar ishlaydi, katta javoblar PMTUD ishlamasa osilib qoladi. DNS, affinity va CIDR hajmi bu simptomni bermaydi."
  - q: "CNI plugin `ADD` chaqiruvida nimalarni oladi?"
    options:
      - "Faqat pod nomi va namespace, qolganini plugin API server'dan o'qiydi"
      - "Muhit o'zgaruvchilari (`CNI_COMMAND`, `CNI_CONTAINERID`, `CNI_NETNS`, `CNI_IFNAME`, `CNI_PATH`) va stdin orqali JSON konfiguratsiya; natijani stdout'ga JSON qilib qaytaradi"
      - "gRPC so'rov, javob protobuf'da qaytadi"
      - "Faqat buyruq qatori argumentlari: `plugin add <pod> <netns>`"
    answer: 1
    explain: "CNI oddiy bajariladigan fayl shartnomasi: parametrlar muhit o'zgaruvchilarida, konfiguratsiya stdin'da, natija stdout'da (xato stderr'da). gRPC CRI uchun (kubelet va runtime orasida), CNI uchun emas. Plugin pod yoki namespace nomini bilmaydi, u `CNI_CONTAINERID` va `CNI_NETNS` bilan ishlaydi."
  - q: "Node'ning `podCIDR`i `10.42.3.0/24`, `maxPods` 110. Nega /24 (254 manzil) 110 pod uchun ham ajratiladi, ya'ni 110 ta /25 yetmaydimi?"
    options:
      - "Chunki flannel /25 ni qo'llab-quvvatlamaydi"
      - "Chunki Service IP'lar ham shu CIDR'dan olinadi"
      - "Chunki /24 dan kichik CIDR Kubernetes'da taqiqlangan"
      - "Pod'lar tez almashadi: yaqinda o'chgan pod'larning IP'lari qayta ishlatilmasligi (round-robin) va ajratilgan, lekin hali bo'shatilmagan manzillar uchun zaxira kerak"
    answer: 3
    explain: "host-local IPAM manzillarni aylanma tartibda beradi, ya'ni yangi pod har safar oxirgi ajratilgan IP'dan keyingisini oladi va crash-loop konteyner bir xil IP'ni tez-tez ko'rmaydi. Tez almashadigan node'da 110 pod uchun 254 manzil ma'qul zaxira. Service IP'lar boshqa (10.43.0.0/16) diapazondan; /25 texnik jihatdan mumkin, lekin default `--node-cidr-mask-size` 24."
  - q: "Node'da `ip route` natijasida `10.42.0.0/24 dev cni0 scope link src 10.42.0.1` qatori bor. Bu qator nimani bildiradi?"
    options:
      - "Shu node'dagi pod'larga paketlar cni0 bridge orqali to'g'ridan-to'g'ri (ikkinchi hop'siz) yuboriladi, 10.42.0.1 esa node'ning pod tarmog'idagi gateway manzili"
      - "Boshqa node'larning pod'lari shu qator orqali topiladi"
      - "Shu node'dagi pod'lar internetga cni0 orqali chiqadi"
      - "10.42.0.1 klasterdagi birinchi pod'ning IP'si"
    answer: 0
    explain: "`scope link` qatori ulangan tarmoqni bildiradi: shu /24 dagi manzillar cni0 bridge orqali L2 darajasida yetadi. 10.42.0.1 bridge'ning o'z manzili va pod'lar uchun default gateway. Boshqa node'larning /24 diapazonlari flannel.1 orqali boradigan alohida marshrutlar bilan beriladi. Internetga chiqish default route va flannel'ning masquerade qoidalari orqali."
  - q: "Node'dan (host'dan) pod'ga `curl` qilinganda nginx jurnalida manba IP `10.42.0.1` ko'rinadi, pod'dan pod'ga qilinganda esa chaqiruvchi pod'ning IP'si. Nima uchun farq bor?"
    options:
      - "Host'dan kelgan trafikni kube-proxy masquerade qiladi"
      - "Host paketni cni0 bridge interfeysidan chiqaradi, shuning uchun manba manzil bridge'ning o'z IP'si (10.42.0.1) bo'ladi; pod paketi esa o'z eth0 manzili bilan keladi"
      - "nginx jurnalida xato bor"
      - "Host'dan kelgan trafikda NAT'ning o'zi yoqilgan"
    answer: 1
    explain: "NAT yo'q: host yo'naltirish jadvaliga ko'ra paketni cni0 ga chiqaradi va manba sifatida shu interfeysning manzilini qo'yadi. Pod'dan pod'ga paket bridge orqali o'zgarmay o'tadi. Bu darsdagi real nginx jurnalida ikkala holat ko'rinadi."
task:
  title: "host-local IPAM: round-robin manzil ajratish"
  prompt: |
    CNI `host-local` IPAM plugin'i node'ning pod tarmog'idan manzilni aylanma (round-robin) tartibda beradi. Quyidagi funksiyani yozing:

    `allocate(subnet, used, last)` - `subnet` ko'rinishi `"10.42.0.0/24"` (faqat /24), `used` - band manzillar ro'yxati, `last` - oxirgi ajratilgan manzil (`null` bo'lsa hali hech narsa ajratilmagan). Funksiya yangi manzilni qaytaradi yoki bo'sh joy qolmagan bo'lsa `null`.

    Qoidalar: tarmoq manzili (`.0`), gateway (`.1`) va broadcast (`.255`) berilmaydi, ya'ni berish mumkin bo'lgan manzillar `.2` dan `.254` gacha. Qidiruv `last` dan keyingi manzildan boshlanadi (bo'shatilgan kichik manzillar qayta berilmaydi), `.254` dan keyin `.2` ga aylanadi va band manzillar o'tkazib yuboriladi. `last` `null` bo'lsa qidiruv `.2` dan boshlanadi. Starter har doim eng kichik bo'sh manzilni qaytaradi va `last` ni e'tiborsiz qoldiradi. Testlar oddiy, aylanish, band manzillarni o'tkazish va to'lib qolgan holatlarni tekshiradi.
  lang: ts
  starter: |
    // "10.42.0.0/24" -> "10.42.0." prefiksi va oxirgi oktet
    function prefix(subnet: string): string {
      return subnet.split("/")[0].split(".").slice(0, 3).join(".") + ".";
    }

    function allocate(subnet: string, used: string[], last: string | null): string | null {
      const p = prefix(subnet);
      // TODO: last dan keyingi manzildan boshlang, .254 dan keyin .2 ga aylantiring
      for (let n = 2; n <= 254; n++) {
        if (!used.includes(p + n)) return p + n;
      }
      return null;
    }

    const used = ["10.42.0.2", "10.42.0.3", "10.42.0.4"];
    console.log(allocate("10.42.0.0/24", used, "10.42.0.4"));
  solution: |
    // "10.42.0.0/24" -> "10.42.0." prefiksi va oxirgi oktet
    function prefix(subnet: string): string {
      return subnet.split("/")[0].split(".").slice(0, 3).join(".") + ".";
    }

    function allocate(subnet: string, used: string[], last: string | null): string | null {
      const p = prefix(subnet);
      const lastN = last === null ? 1 : Number(last.split(".")[3]);
      const size = 253; // .2 ... .254
      for (let i = 1; i <= size; i++) {
        const n = ((lastN - 2 + i + size) % size) + 2;
        if (!used.includes(p + n)) return p + n;
      }
      return null;
    }

    const used = ["10.42.0.2", "10.42.0.3", "10.42.0.4"];
    console.log(allocate("10.42.0.0/24", used, "10.42.0.4"));
  solutionNotes: |
    - Berish mumkin bo'lgan oraliq `.2` dan `.254` gacha, jami 253 manzil: `.1` gateway, `.0` va `.255` tarmoq va broadcast. Haqiqiy plugin ham gateway'ni o'tkazib yuboradi.
    - Round-robin: qidiruv `last + 1` dan boshlanadi. `last` bo'shatilgan bo'lsa ham undan oldingi manzillar qayta ishlatilmaydi, shuning uchun crash-loop konteyner bir xil IP'ni darhol olmaydi.
    - Aylanish formulasi `((lastN - 2 + i + size) % size) + 2`: oraliqni 0 dan boshlanadigan indeksga o'tkazadi, `i` qadam qo'shadi va modul bilan o'raydi. `last === null` uchun `lastN = 1` qo'yiladi, birinchi qadam `.2` ga tushadi.
    - Sikl `size` martadan ko'p aylanmaydi: shundan keyin hamma manzil band, `null` qaytariladi (real plugin'da `no IP addresses available in range set` xatosi).
  checklist:
    - "Qidiruv `last` dan keyingi manzildan boshlanadi"
    - ".254 dan keyin .2 ga aylanadi, .0, .1 va .255 berilmaydi"
    - "Band manzillar o'tkazib yuboriladi"
    - "Hamma manzil band bo'lsa null qaytariladi"
    - "`last` null bo'lsa qidiruv .2 dan boshlanadi"
---

## Muammo

`ingest-api` va `worker` ikkita node'da ishlaydi. Bir node ichida hammasi yaxshi: `worker` `ingest-api` pod'iga `curl` qiladi, javob keladi. Lekin pod'lar turli node'larda bo'lganda `worker` loglarida `connect ETIMEDOUT 10.42.1.7:8080` paydo bo'ladi. Ba'zan ancha qiziqroq holat: kichik so'rovlar ishlaydi, lekin 200 KB lik javob olishga urinish osilib qoladi. `kubectl get pods` hamma narsani `Running` deb ko'rsatadi, hech narsa qayta ishga tushmagan.

Docker'da tarmoq oddiy edi: konteyner host'ga `-p 8080:8080` bilan chiqarilar edi va boshqa host'dagi konteyner host IP va port orqali murojaat qilardi (15-darsda batafsil). Kubernetes boshqacha va'da beradi: har pod'ning o'z IP'si bor va u klasterdagi istalgan pod'dan to'g'ridan-to'g'ri yetiladi. Bu va'da kimning ishi ekanini, qaysi qatlamda uzilganini va nimani tekshirish kerakligini bilmasdan turib yuqoridagi simptomlarni tahlil qilib bo'lmaydi. Bu dars modelning o'zini, uni amalga oshiradigan CNI plugin'ni va bitta real node'dagi interfeys va marshrutlarni ko'rsatadi.

## Asosiy g'oya

### To'rt qoida

Kubernetes tarmoq modeli (kubernetes.io, "Services, Load Balancing, and Networking") bir nechta talabdan iborat:

- Har pod klaster bo'yicha noyob IP oladi. Pod ichidagi konteynerlar bitta network namespace'ni bo'lishadi va `localhost` orqali gaplashadi (49-darsdagi pause konteyner shu namespace'ni ushlab turadi).
- Barcha pod'lar bir-biri bilan to'g'ridan-to'g'ri, proxy va manzil o'zgartirishsiz (NAT'siz) gaplasha oladi, ular bir node'da bo'lishi yoki turli node'da bo'lishi muhim emas.
- Node'dagi agent'lar (kubelet, tizim servislari) shu node'dagi barcha pod'larga yeta oladi.
- Pod'lar o'zgaruvchan, shuning uchun barqaror manzil uchun Service API bor (63-dars).

Muhim jihat: Kubernetes bu modelni **o'zi amalga oshirmaydi**. Pod'ning network namespace'i container runtime tomonidan yaratiladi (CRI, 44-dars), interfeys, IP va marshrutlarni esa CNI plugin sozlaydi. Kubernetes faqat hamma narsani tasvirlovchi API obyektlarini (Pod, Node, Service) va CIDR diapazonlarini belgilaydi.

### Uch diapazon

Klasterda uchta o'zaro kesishmaydigan manzil diapazoni bo'ladi. Bu node'dagi (k3s) qiymatlar:

| Diapazon | Kim beradi | Bu klasterda |
|---|---|---|
| Node manzillari | provayder yoki kubelet | `192.0.2.2` (node IP) |
| Pod manzillari | CNI plugin / node IPAM | `10.42.0.0/16` |
| Service manzillari | kube-apiserver (`--service-cluster-ip-range`) | `10.43.0.0/16` |

Pod diapazoni node'lar bo'ylab bo'linadi: kube-controller-manager har node'ga o'z bo'lagini `spec.podCIDR` ko'rinishida ajratadi. `--node-cidr-mask-size` default'i IPv4 uchun 24 (kube-controller-manager hujjati). Demak 10.42.0.0/16 ni /24 bo'laklarga bo'lsak, 256 ta node uchun yetadi va har node 254 ta manzil oladi. Kubelet'ning default `maxPods` qiymati 110, ya'ni manzillarning yarmidan kamrog'i.

### CNI nima

CNI (Container Network Interface) container runtime va tarmoq plugin'i orasidagi shartnoma. CNI spetsifikatsiyasi hamma narsani o'ta oddiy qiladi: plugin oddiy bajariladigan fayl. Runtime uni quyidagicha chaqiradi:

- operatsiya `CNI_COMMAND` muhit o'zgaruvchisida beriladi: `ADD`, `DEL`, `CHECK`, `GC` yoki `VERSION`;
- `CNI_CONTAINERID` (runtime bergan noyob id), `CNI_NETNS` (network namespace yo'li), `CNI_IFNAME` (konteyner ichida yaratiladigan interfeys nomi, odatda `eth0`), `CNI_ARGS` va `CNI_PATH` ham muhit o'zgaruvchilarida;
- tarmoq konfiguratsiyasi stdin'dan JSON sifatida keladi;
- natija (berilgan IP, marshrutlar) stdout'ga JSON sifatida yoziladi, xato stderr'ga.

`ADD` pod ishga tushayotganda chaqiriladi: plugin pod'ning namespace'ida interfeys yaratadi, IP beradi, marshrutlarni sozlaydi. `DEL` pod o'chganda interfeysni va ajratilgan IP'ni olib tashlaydi, spetsifikatsiya takroriy `DEL` ham muvaffaqiyat qaytarishini talab qiladi. `CHECK` mavjud ulanish hali sog'lom ekanini tekshiradi. Bir `(CNI_CONTAINERID, CNI_IFNAME)` jufti spetsifikatsiyada attachment deb ataladi va runtime uni `DEL`siz ikki marta `ADD` qilmasligi kerak.

Plugin'lar zanjir bo'lishi mumkin: konfiguratsiya fayli `plugins` ro'yxati bilan `.conflist` bo'ladi va runtime ularni tartib bilan chaqiradi, har biri oldingisining natijasini oladi. Bu k3s'dagi real fayl, ustida to'xtalamiz.

## Chuqurroq: flannel, bridge va IPAM

### k3s'dagi konfiguratsiya

k3s'ning CNI konfiguratsiyasi `/var/lib/rancher/k3s/agent/etc/cni/net.d/10-flannel.conflist`da. Unda uchta plugin ketma-ket ishlaydi:

- `flannel`: asosiy plugin. U `delegate` bo'limidagi parametrlar bilan `bridge` plugin'ini chaqiradi, `bridge` esa IP'ni `host-local` IPAM'dan oladi;
- `portmap`: `hostPort` uchun iptables qoidalarini yozadi;
- `bandwidth`: `kubernetes.io/ingress-bandwidth` annotatsiyalari uchun trafik shaperini sozlaydi.

Natijada pod yaratilganda quyidagi ketma-ketlik bajariladi: runtime pod uchun network namespace yaratadi, flannel plugin'i `bridge` ni delegat qiladi, `bridge` plugin'i juft virtual interfeys (veth) yaratadi: bir uchi pod'ning namespace'ida `eth0`, ikkinchi uchi host'da `cni0` bridge'ga ulangan. IPAM `10.42.0.0/24` dan manzil beradi, pod ichiga shu manzil va `default via 10.42.0.1` marshruti yoziladi.

### host-local IPAM

`host-local` har tarmoq uchun `/var/lib/cni/networks/<nom>/` katalogida fayllar saqlaydi: har band manzil uchun bitta fayl (ichida container id va interfeys nomi) va `last_reserved_ip.0` fayli. Algoritm (containernetworking/plugins manba kodi) round-robin: yangi manzil `last_reserved_ip + 1` dan qidiriladi, range oxiriga yetganda boshiga aylanadi, band manzillar va gateway o'tkazib yuboriladi. Manba kodidagi izoh sababini aytadi: crash-loop bo'layotgan konteyner butun range'ni aylanib chiqmaguncha bir xil IP'ni ko'rmaydi. Shu sababli pod qayta yaratilsa IP odatda o'zgaradi: pod IP'siga hech qachon tayanmang.

Mashq shu algoritmni to'liq takrorlaydi.

### Node'lar orasida: overlay tarmoq

Bir node ichida pod'lar bridge orqali gaplashadi. Node'lar orasida paket boshqa node'dagi pod CIDR'iga yetishi kerak, uning marshruti esa underlay (haqiqiy tarmoq) router'larida yo'q. flannel'ning default backend'i VXLAN: boshqa node'ga ketadigan pod paketini UDP datagram ichiga o'rab (default port 8472) manzil node'ga yuboradi. Host'da buning uchun `flannel.1` interfeysi bor. Overlay har paketga 50 bayt qo'shadi, shuning uchun pod MTU'si underlay'dan 50 kam: bu node'da `eth0` 1400, `flannel.1` va `cni0` va pod'ning `eth0`si 1350.

Bu yerdan "Muammo"dagi ikki simptomning izohi chiqadi. Agar xavfsizlik guruhi yoki firewall node'lar orasida UDP 8472'ni to'sib qo'ysa, bir node ichidagi aloqa ishlaydi, node'lararo aloqa esa `ETIMEDOUT` beradi. Agar MTU noto'g'ri (pod 1500, underlay 1500, overlay +50) bo'lsa, kichik paketlar o'tadi, to'liq o'lchamli TCP segmentlar yo'qoladi va ICMP "fragmentation needed" ham filtrlangan bo'lsa ulanish osilib qoladi (Networking kursining MTU va PMTUD darslarida).

### NAT bor joy

Pod-pod NAT'siz, lekin pod klaster tashqarisiga chiqsa (internet), uning manbasi pod IP bo'lsa, tashqi router javobni qaytara olmaydi. Shuning uchun flannel node'da masquerade qoidalarini o'rnatadi (`FLANNEL-POSTRTG` zanjiri): manba 10.42.0.0/16 bo'lib, manzil klaster ichidagi diapazon yoki multicast bo'lmasa, `MASQUERADE`. Ya'ni model faqat pod-pod va node-pod trafigi uchun va'da beradi. NAT haqida Networking kursining 23-darsida.

## Misol: real node va laboratoriya

Birinchi navbatda laboratoriya: uchta node va olti `ingest-api` pod'i. Har pod'ning IP'si o'z node'ining `podCIDR`i ichida ekanini tekshiramiz.

```ops run
const c = new ops.k8s.Cluster({ seed: 62, nodes: [{ name: "node-1" }, { name: "node-2" }, { name: "node-3" }] });
c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api }
spec:
  replicas: 6
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec:
      containers: [{ name: api, image: nginx:alpine, ports: [{ containerPort: 80 }] }]`);
c.run(30);
c.kubectl("get pods -o wide");
const cidr = (n: string) => c.kubectl(`get node ${n} -o jsonpath={.spec.podCIDR}`, { quiet: true });
for (const n of ["node-1", "node-2", "node-3"]) {
  const ips = c.pods().filter((p) => p.node === n).map((p) => p.ip);
  console.log(n, cidr(n), "pod IP'lari:", ips.join(", "));
}
```

```text
NAME                          READY   STATUS    RESTARTS   AGE   IP          NODE     NOMINATED NODE   READINESS GATES
ingest-api-7fd556866f-2575g   1/1     Running   0          30s   10.42.0.3   node-1   <none>           <none>
ingest-api-7fd556866f-27kgv   1/1     Running   0          30s   10.42.1.2   node-2   <none>           <none>
ingest-api-7fd556866f-gtpcc   1/1     Running   0          30s   10.42.2.2   node-3   <none>           <none>
ingest-api-7fd556866f-mm4ww   1/1     Running   0          30s   10.42.1.3   node-2   <none>           <none>
ingest-api-7fd556866f-z49wk   1/1     Running   0          30s   10.42.0.2   node-1   <none>           <none>
ingest-api-7fd556866f-zk5wj   1/1     Running   0          30s   10.42.2.3   node-3   <none>           <none>
node-1 10.42.0.0/24 pod IP'lari: 10.42.0.3, 10.42.0.2
node-2 10.42.1.0/24 pod IP'lari: 10.42.1.2, 10.42.1.3
node-3 10.42.2.0/24 pod IP'lari: 10.42.2.2, 10.42.2.3
```

Har node o'z /24 bo'lagidan manzil olgan: `10.42.<node raqami>.x`. Pod IP'dan uning qaysi node'da ekanini aytish mumkin, va marshrutlash jadvali ham shu bo'lakka asoslangan. Laboratoriyada pod'lar `.2` dan boshlanadi (`.1` gateway). Eslatma: bu model, real klasterda CNI plugin tanlovi va ketma-ketlik farq qilishi mumkin.

Endi real node (k3s `v1.37.3+k3s1`, bitta node `vm`, flannel). Avval node'ning pod CIDR'i va sig'imi:

```bash
kubectl get node vm -o jsonpath='{.spec.podCIDR} {.status.capacity.pods}{"\n"}'
```

```text
10.42.0.0/24 110
```

Pod ichidan ko'rinish (`l62` namespace'dagi `ingest-api`):

```bash
kubectl -n l62 exec $POD -- ip addr show eth0
kubectl -n l62 exec $POD -- ip route
```

```text
2: eth0@if907: <BROADCAST,MULTICAST,UP,LOWER_UP,M-DOWN> mtu 1350 qdisc noqueue state UP qlen 1000
    link/ether 86:0b:3c:81:8f:a6 brd ff:ff:ff:ff:ff:ff
    inet 10.42.0.191/24 brd 10.42.0.255 scope global eth0
       valid_lft forever preferred_lft forever
default via 10.42.0.1 dev eth0 
10.42.0.0/24 dev eth0 scope link  src 10.42.0.191 
10.42.0.0/16 via 10.42.0.1 dev eth0 
```

`eth0@if907` yozuvi veth juftligini ko'rsatadi: bu uchning juftligi host'da interfeys indeksi 907 bo'lgan interfeys. Pod'ning IP'si 10.42.0.191, MTU 1350. Marshrutlar uchta: default va butun 10.42.0.0/16 gateway `10.42.0.1` orqali, o'z /24 si to'g'ridan-to'g'ri.

Endi host tomoni. Busybox bilan `hostNetwork: true` pod ishga tushirilgan (u host'ning network namespace'ini ko'radi, ya'ni host'da `ip` o'rnatilmagan bo'lsa ham interfeyslarni o'qish mumkin):

```bash
kubectl -n l62 exec hostnet -- sh -c 'ip addr show cni0 | grep -w inet; ip route | grep cni0; for i in /sys/class/net/*; do echo "$(cat $i/ifindex) $(basename $i)"; done | grep -w "907\|cni0"; cat /sys/class/net/cni0/mtu'
```

```text
    inet 10.42.0.1/24 brd 10.42.0.255 scope global cni0
10.42.0.0/24 dev cni0 scope link  src 10.42.0.1 
21 cni0
907 veth4d7b2c11
1350
```

907-indeksli interfeys host'dagi `veth4d7b2c11`, bridge `cni0`ning portlaridan biri. `cni0`ning manzili `10.42.0.1/24`: u pod'larning gateway'i. Host'dan pod'larga marshrut: `10.42.0.0/24 dev cni0`. Mana pod'ning default gateway'i va host'ning bu /24 ga marshruti bitta bridge'da uchrashadi.

Endi NAT'siz va'dani isbotlaymiz. Bitta pod'dan ikkinchisiga, keyin host'dan ikkinchisiga `curl` qilamiz va ikkinchi pod'ning nginx jurnalida manba manzilni o'qiymiz:

```bash
kubectl -n l62 exec $A -- curl -s -o /dev/null http://$BIP/
curl -s -o /dev/null http://$BIP/
kubectl -n l62 logs $B | tail -2 | awk '{print "manba IP:", $1}'
```

```text
manba IP: 10.42.0.191
manba IP: 10.42.0.1
```

Birinchi so'rov pod'dan kelgan, nginx chaqiruvchining haqiqiy IP'sini (10.42.0.191) ko'rdi: manzil o'zgarmagan. Ikkinchisi host'dan, manba cni0 manzili `10.42.0.1`: host o'z interfeysidan chiqargan paket manbasi shu interfeys IP'si bo'ladi, bu NAT emas, odatiy marshrutlash. Bu pod ichidagi `req.socket.remoteAddress`ning haqiqiy qiymati ekanini ham bildiradi: Service orqali kelgan trafikda esa vaziyat boshqa (63-dars).

Va nihoyat host-local'ning holati shu node'dagi `/var/lib/cni/networks/cbr0/` katalogida: har band manzil uchun fayl (ichida container id va `eth0` nomi) va `last_reserved_ip.0` fayli. Oxirgisi round-robin kursorini saqlaydi: bu muhitda u `10.42.0.209` edi, ya'ni keyingi pod `.210` dan qidirishni boshlaydi. Shuning uchun yuqoridagi ikki pod'ning IP'lari (`.190`, `.191`) kichik manzillardan emas, kursordan keyingi manzillardan olingan.

### Laboratoriya: har pod IP'si o'z node'ining podCIDR'ida

Modelda ham qoida o'sha: pod IP'si faqat o'zi ishlayotgan node'ning `podCIDR` diapazonidan beriladi. Buni 9 pod bo'yicha kod bilan tekshiramiz:

```ops run
const c = new ops.k8s.Cluster({ seed: 62, nodes: [{ name: "node-1" }, { name: "node-2" }, { name: "node-3" }] });
c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api }
spec:
  replicas: 9
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec:
      containers: [{ name: api, image: nginx:alpine, ports: [{ containerPort: 80 }] }]`);
c.run(30);
const prefix = (cidr: string) => cidr.split("/")[0].split(".").slice(0, 3).join(".") + ".";
let ok = 0;
for (const p of c.pods()) {
  const cidr = c.kubectl(`get node ${p.node} -o jsonpath={.spec.podCIDR}`, { quiet: true });
  const inside = p.ip.startsWith(prefix(String(cidr)));
  if (inside) ok++;
  console.log(p.node, String(cidr).padEnd(12), p.ip.padEnd(10), inside ? "podCIDR ichida" : "TASHQARIDA");
}
console.log(`${ok} / ${c.pods().length} pod o'z node'ining podCIDR'ida`);
```

```text
node-3 10.42.2.0/24 10.42.2.2  podCIDR ichida
node-2 10.42.1.0/24 10.42.1.2  podCIDR ichida
node-1 10.42.0.0/24 10.42.0.4  podCIDR ichida
node-2 10.42.1.0/24 10.42.1.4  podCIDR ichida
node-3 10.42.2.0/24 10.42.2.4  podCIDR ichida
node-1 10.42.0.0/24 10.42.0.2  podCIDR ichida
node-2 10.42.1.0/24 10.42.1.3  podCIDR ichida
node-3 10.42.2.0/24 10.42.2.3  podCIDR ichida
node-1 10.42.0.0/24 10.42.0.3  podCIDR ichida
9 / 9 pod o'z node'ining podCIDR'ida
```

Hamma pod o'z node'ining diapazonida: node'lar orasida IP to'qnashuvi bo'lmaydi, shuning uchun marshrutlash faqat "qaysi `/24` qaysi node'da" jadvaliga tayanadi.

### Mashq: round-robin IPAM

`allocate` funksiyasini yozing. Starter eng kichik bo'sh manzilni qaytaradi va `last` ni e'tiborsiz qoldiradi.

```ops run
// "10.42.0.0/24" -> "10.42.0." prefiksi va oxirgi oktet
function prefix(subnet: string): string {
  return subnet.split("/")[0].split(".").slice(0, 3).join(".") + ".";
}

function allocate(subnet: string, used: string[], last: string | null): string | null {
  const p = prefix(subnet);
  // TODO: last dan keyingi manzildan boshlang, .254 dan keyin .2 ga aylantiring
  for (let n = 2; n <= 254; n++) {
    if (!used.includes(p + n)) return p + n;
  }
  return null;
}

const used = ["10.42.0.2", "10.42.0.3", "10.42.0.4"];
console.log(allocate("10.42.0.0/24", used, "10.42.0.4"));
```

```ops test
const sub = "10.42.0.0/24";
const all = (p: string, from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => p + (from + i));
check("birinchi ajratish .2 (gateway .1 o'tkazib yuboriladi)", () => allocate(sub, [], null) === "10.42.0.2");
check("last dan keyingisi beriladi", () => allocate(sub, ["10.42.0.2", "10.42.0.3"], "10.42.0.3") === "10.42.0.4");
check("bo'shatilgan kichik manzil qayta berilmaydi", () => allocate(sub, ["10.42.0.3"], "10.42.0.9") === "10.42.0.10");
check(".254 dan keyin .2 ga aylanadi", () => allocate(sub, [], "10.42.0.254") === "10.42.0.2");
check("band manzillar o'tkazib yuboriladi", () => allocate("10.42.7.0/24", ["10.42.7.11", "10.42.7.12"], "10.42.7.10") === "10.42.7.13");
check("hammasi band bo'lsa null", () => allocate(sub, all("10.42.0.", 2, 254), "10.42.0.100") === null);
```

## Qachon qo'llamaslik kerak

- Pod IP'ni konfiguratsiyaga yozmang. Pod qayta yaratilganda IP odatda o'zgaradi (round-robin shuni qiladi). Barqaror manzil uchun Service (63-dars) yoki StatefulSet'ning headless DNS nomi (59, 64-darslar).
- `hostNetwork: true` pod'ni odatdagi ilova uchun ishlatmang: u pod tarmog'ini chetlab o'tadi, node portlarini egallaydi va ikki replika bir node'da bir portga o'tira olmaydi. U tarmoq agent'lari (CNI, monitoring) uchun.
- `hostPort` ham jadvalni qiyinlashtiradi (har node'da bitta pod). Tashqaridan kirish uchun Service turlari va Ingress ishlatiladi (64, 66-darslar).
- Model "hamma hammaga yetadi" deydi, bu xavfsizlik degani emas. Default holatda har pod har pod'ga murojaat qila oladi; cheklash NetworkPolicy bilan (67-dars) va CNI plugin uni qo'llab-quvvatlashi kerak. flannel'ning o'zi NetworkPolicy'ni amalga oshirmaydi (k3s'da buni alohida kontroller bajaradi).
- Overlay (VXLAN) har paketga 50 bayt va kapsulyatsiya CPU'si qo'shadi. Barcha node'lar bitta L2 tarmoqda bo'lsa, `host-gw` yoki `DirectRouting` kabi overlay'siz variantlar ma'qul bo'lishi mumkin.

## Production'da

Node'lararo aloqa ishlamayotganda tekshirish tartibi:

1. Bir node ichida ishlaydimi? `kubectl exec` bilan pod'dan shu node'dagi boshqa pod'ga `curl`. Ishlasa, CNI'ning lokal qismi (veth, bridge, IPAM) sog'lom.
2. Boshqa node'dagi pod IP'ga `curl`. Ishlamasa underlay'ni tekshiring: node'lar orasida UDP 8472 (flannel VXLAN) ochiqmi, node'larning `flannel.1` marshrutlari bormi.
3. Kichik so'rov ishlab, katta javob osilsa MTU: pod interfeysining MTU'sini (`ip addr show eth0`) node'niki bilan solishtiring, farq kamida 50 bo'lishi kerak.
4. `kubectl describe node` dagi `PodCIDR`, `kubectl get node -o jsonpath='{.spec.podCIDR}'` va pod IP'larining bu diapazonga mosligini tekshiring. CIDR tugab qolsa pod'lar `ContainerCreating`da qotib, hodisalarda `no IP addresses available in range set` xatosi chiqadi.
5. Pod `ContainerCreating`da qotib, hodisalarda CNI xatosi bo'lsa, `kubectl describe pod` Events bo'limi va node'dagi `/var/lib/rancher/k3s/agent/etc/cni/net.d/` (boshqa distributivda `/etc/cni/net.d/`) konfiguratsiyasini ko'ring.

Kuzatish: tarmoq plugin'ining o'z metrikalari (flannel/CNI DaemonSet jurnali), node CPU'sidagi softirq va `kubectl get pods -A -o wide` bo'yicha IP'lar taqsimoti.

## Xulosa

- Kubernetes tarmoq modeli: har pod'ning o'z IP'si, pod'lar orasida NAT yo'q, node agent'lari pod'larga yetadi. Model Kubernetes'da emas, CNI plugin'da amalga oshadi.
- CNI oddiy bajariladigan fayl shartnomasi: `CNI_COMMAND` (`ADD`, `DEL`, `CHECK`, `GC`, `VERSION`) va boshqa muhit o'zgaruvchilari, stdin'da JSON, stdout'da natija.
- Har node'ga `podCIDR` (default /24) ajratiladi, `host-local` IPAM undan manzillarni round-robin beradi: pod IP qayta yaratilganda o'zgaradi.
- k3s'da pod tarmog'i: veth juftligi, `cni0` bridge (gateway `10.42.0.1`), node'lar orasida `flannel.1` VXLAN (UDP 8472), pod MTU'si underlay'dan 50 kam (1350).
- Pod-pod trafigida manba IP o'zgarmaydi; host'dan kelgan trafikda manba `cni0` manzili bo'ladi; klaster tashqarisiga chiqishda masquerade.
- Node'lararo aloqa muammosi: avval bir node ichida, keyin boshqa node'ga, keyin UDP 8472 va MTU tekshiriladi.
