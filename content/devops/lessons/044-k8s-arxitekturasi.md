---
n: 44
slug: k8s-arxitekturasi
title: "Kubernetes arxitekturasi: control plane va node komponentlari"
summary: "Pod Pending turibdi yoki ContainerCreating'da qotib qolgan: bu qaysi komponentning ishi? Control plane (kube-apiserver, etcd, kube-scheduler, kube-controller-manager, cloud-controller-manager) va node komponentlari (kubelet, kube-proxy, container runtime), ularning vazifalari, portlari va faqat API server orqali gaplashishi. kubectl apply'dan ishlayotgan konteynergacha bo'lgan yo'l. k3s va kubeadm klasteri farqi: bitta jarayon, SQLite/kine, leader election. Laboratoriyada API audit log har obyekt ustida kim ishlaganini ko'rsatadi, real k3s klasterida jarayon, portlar, event manbalari va node heartbeat'i kuzatiladi."
duration: 55
sources:
  - id: k8s-components
    note: "Control plane va node komponentlari ro'yxati va vazifalari"
  - id: k8s-overview
    note: "Kubernetes klasteri nima: control plane va node'lar"
  - id: k3s
    note: "K3s arxitekturasi: server va agent, embedded SQLite, bitta jarayon, HA variantlari"
quiz:
  - q: "`kubectl apply -f deploy.yaml` bajarildi, `kubectl get pods` da pod'lar yo'q, lekin Deployment bor va `READY 0/3`. ReplicaSet ham yo'q. Qaysi komponent ishlamayotgan bo'lishi mumkin?"
    options:
      - "kube-scheduler: u pod yaratadi"
      - "kubelet: u ReplicaSet'ni yaratadi"
      - "kube-proxy: u Deployment'ni ReplicaSet'ga aylantiradi"
      - "kube-controller-manager: Deployment controller ReplicaSet yaratadi, shuning uchun u ishlamasa Deployment obyekti bor, lekin undan keyingi obyektlar paydo bo'lmaydi"
    answer: 3
    explain: "Obyektlar zanjiri: Deployment -> ReplicaSet -> Pod. Birinchi ikki bo'g'inni controller-manager ichidagi controller'lar yaratadi. Scheduler pod'ga node tanlaydi (pod bo'lgandan keyin), kubelet pod'ni node'da ishga tushiradi, kube-proxy esa faqat Service tarmoq qoidalari bilan band."
  - q: "Pod `Pending`, `kubectl describe pod` da `Events` bo'sh, `NODE` ustuni `<none>`. Birinchi navbatda qaysi komponentni tekshirasiz?"
    options:
      - "kube-scheduler: pod'ga hali node biriktirilmagan (`spec.nodeName` bo'sh), uni scheduler biriktiradi"
      - "container runtime: u image'ni tortishi kerak"
      - "etcd: pod ma'lumoti yozilmagan"
      - "kube-proxy: u pod'ga IP beradi"
    answer: 0
    explain: "Pod obyekti API'da bor (etcd ishlayapti), lekin node tanlanmagan. Image tortish va konteyner yaratish node tanlangandan keyin kubelet/runtime ishi, shuning uchun u holatda NODE to'ldirilgan bo'lardi. Pod IP'ni CNI beradi, kube-proxy emas."
  - q: "Control plane node'lari butunlay o'chdi. Boshqa worker node'lardagi ishlayotgan pod'larga nima bo'ladi?"
    options:
      - "Hammasi darhol to'xtaydi, chunki kubelet API server'siz ishlay olmaydi"
      - "Mavjud konteynerlar ishlashda davom etadi (kubelet o'z node'idagi pod'larni boshqaradi), lekin yangi pod'lar yaratilmaydi, qulaganlari tiklanmaydi va o'zgarishlarni qo'llab bo'lmaydi"
      - "Hammasi boshqa node'ga ko'chadi"
      - "Hech narsa o'zgarmaydi, hammasi odatdagidek ishlaydi, shu jumladan scale va deploy"
    answer: 1
    explain: "Data plane control plane'dan mustaqil davom etadi: konteynerlar runtime ichida ishlaydi va kubelet ularni saqlaydi. Lekin loop'larni boshqaruvchi komponentlar yo'q: scheduler, controller'lar va API ishlamaydi. Ko'chish yoki scale ham controller'larsiz bo'lmaydi."
  - q: "k3s klasterida `ps` da `kube-apiserver`, `kube-scheduler` va `etcd` jarayonlari ko'rinmayapti. Bu nimani anglatadi?"
    options:
      - "Klaster ishlamayapti, chunki bu komponentlar alohida jarayon bo'lishi shart"
      - "Control plane k3s'da umuman yo'q, node'lar o'zlari boshqaradi"
      - "k3s bu komponentlarni bitta `k3s server` jarayoniga qo'shgan va default'da etcd o'rniga SQLite (kine orqali) ishlatadi; funksional rollar saqlanadi, faqat jarayon chegarasi yo'q"
      - "Bu komponentlar konteynerlarda ishlayapti, `docker ps` da ko'rinadi"
    answer: 2
    explain: "k3s distributivi bitta binary'da hamma narsani birlashtiradi: rollar bir xil (API, scheduler, controller-manager, kubelet, kube-proxy), lekin ular bitta jarayon ichidagi goroutine'lar. kubeadm klasterida ular static pod sifatida alohida jarayonlar. k3s'da control plane bor va u shu jarayonda."
  - q: "Nega `kubectl get events` da `Scheduled` hodisasining manbasi `default-scheduler`, `Started` hodisasiniki `kubelet`, `SuccessfulCreate` niki `replicaset-controller` bo'ladi?"
    options:
      - "Hodisa nomi manbani belgilaydi, bu tasodif"
      - "Hodisalarni faqat kubelet yozadi, qolganlari uning tarjimasi"
      - "Hamma hodisalarni API server yozadi va faqat nom qo'yadi"
      - "Har komponent o'z qarori haqida alohida Event yozadi: pod'ni yaratgan controller, node tanlagan scheduler va konteynerni ishga tushirgan kubelet. Bu har bosqichda kim javobdorligini ko'rsatadi"
    answer: 3
    explain: "Komponentlar mustaqil va faqat API orqali gaplashadi, shuning uchun har biri o'z ishini obyektga yoki Event'ga yozadi. Event'ning manbasi (`reportingComponent`) debug'da zanjirning qaysi bo'g'ini ishlamaganini topishga yordam beradi. API server hodisalarni yozmaydi, saqlaydi."
  - q: "Nega scheduler va controller-manager to'g'ridan-to'g'ri etcd'ga yozmaydi, API server'dan foydalanadi?"
    options:
      - "etcd faqat bitta ulanishni qo'llaydi"
      - "Faqat tezlik uchun, texnik farq yo'q"
      - "API server yagona darvoza: autentifikatsiya, avtorizatsiya (RBAC), admission, validatsiya va `resourceVersion` bilan konfliktni boshqarish shu yerda. Boshqa komponentlar mijoz sifatida o'qiydi va yozadi"
      - "Chunki controller'lar boshqa tilda yozilgan"
    answer: 2
    explain: "Bitta darvoza qoidalarni (validatsiya, huquqlar, audit) hamma uchun bir xil qiladi, shuningdek watch orqali o'zgarishlarni hammaga tarqatadi. etcd bir nechta ulanishni qo'llaydi, til yoki tezlik bu yerda hal qiluvchi emas (47-darsda etcd va resourceVersion)."
task:
  title: "API audit logidan zanjirni ajratish"
  prompt: |
    `chain(requests, pod)` funksiyasini yozing. Kirish: API audit yozuvlari (`c.api.requests` formati) va pod nomi. Natija: shu Pod obyekti bilan ishlagan **komponentlar** nomlari ro'yxati, birinchi uchragan tartibda, takrorsiz.

    - Faqat `kind === "Pod"` va `name === pod` yozuvlari hisobga olinadi.
    - Kubelet foydalanuvchi nomi node bilan keladi (`kubelet/node-1`): uni `kubelet` ga qisqartiring, shunda bir xil komponent ikki marta chiqmaydi.
    - Bir komponent bir necha yozuv qoldirsa, ro'yxatda bir marta turadi.

    Starter filtrlamaydi va takrorni olib tashlamaydi. Testlar Deployment'dan va bevosita yaratilgan pod'dan keyingi zanjirni tekshiradi.
  lang: ts
  starter: |
    type Req = { t: number; verb: string; kind: string; namespace: string; name: string; user: string; code: number };

    function chain(requests: Req[], pod: string): string[] {
      // TODO: faqat shu Pod, komponent nomi (kubelet/node-1 -> kubelet), takrorsiz, birinchi uchragan tartibda
      return requests.map((r) => r.user);
    }

    const c = new ops.k8s.Cluster({ seed: 5 });
    c.app("ingest-api:1.0", { startup: 2 });
    c.apply(`apiVersion: v1
    kind: Pod
    metadata: { name: tracker-sim }
    spec: { containers: [{ name: sim, image: ingest-api:1.0 }] }`);
    c.run(10);
    console.log(chain(c.api.requests, "tracker-sim"));
  solution: |
    type Req = { t: number; verb: string; kind: string; namespace: string; name: string; user: string; code: number };

    function chain(requests: Req[], pod: string): string[] {
      const out: string[] = [];
      for (const r of requests) {
        if (r.kind !== "Pod" || r.name !== pod) continue;
        const who = r.user.replace(/\/.*/, "");
        if (!out.includes(who)) out.push(who);
      }
      return out;
    }

    const c = new ops.k8s.Cluster({ seed: 5 });
    c.app("ingest-api:1.0", { startup: 2 });
    c.apply(`apiVersion: v1
    kind: Pod
    metadata: { name: tracker-sim }
    spec: { containers: [{ name: sim, image: ingest-api:1.0 }] }`);
    c.run(10);
    console.log(chain(c.api.requests, "tracker-sim"));
  solutionNotes: |
    - Audit log tartiblangan: birinchi uchragan tartib pod hayot siklining tartibi (yaratish, node biriktirish, kubelet holat yangilash).
    - `kind` va `name` bo'yicha filtrlash shart: log'da bir vaqtda Event, ReplicaSet va boshqa obyektlar yozuvlari bor, ularni qo'shsangiz zanjir noto'g'ri bo'ladi.
    - `kubelet/node-1` va `kubelet/node-3` bitta komponent roli. `replace(/\/.*/, "")` node qismini olib tashlaydi.
    - Takrorni `includes` bilan olib tashlash tartibni saqlaydi, `Set` ham ishlaydi (qo'shish tartibi saqlanadi).
  checklist:
    - "Faqat Pod turidagi va berilgan nomli yozuvlar olinadi"
    - "kubelet/node-N komponent nomiga qisqartiriladi"
    - "Takrorlar olib tashlanadi, birinchi uchragan tartib saqlanadi"
    - "Boshqa pod yoki obyektlarning yozuvlari zanjirga kirmaydi"
---

## Muammo

`kubectl apply` bajarildi, lekin pod `Pending` holatida qotib turibdi. Yoki `ContainerCreating`'da yarim soat. Yoki `kubectl` o'zi javob bermayapti. Bu uch alomat uch xil komponentga ishora qiladi, lekin Kubernetes'ni "qora quti" deb bilsangiz, ularni ajratib bo'lmaydi. Production'da bu savol har incident'da paydo bo'ladi: nega pod yaratilmayapti, nega eski versiya o'chmayapti, nega node `NotReady`. Javob qaysi komponent qaysi qarorga javobdorligini bilishda.

43-darsda aytdik: Kubernetes desired state'ni saqlaydi va loop'lar uni ta'minlaydi. Endi bu loop'lar qayerda yashaydi, ular qanday gaplashadi va nimasi buzilsa qanday alomat chiqadi. Bu dars xaritani beradi, keyingi darslar (45-51) har bo'lakni chuqurroq ochadi.

## Asosiy g'oya

### Ikki qism: control plane va node'lar

Kubernetes klasteri ikki qismdan iborat. **Control plane** klasterning "miyasi": qarorlar shu yerda qabul qilinadi. **Node**'lar (worker) esa pod'lar ishlaydigan mashinalar. Control plane komponentlari (kubernetes.io/docs/concepts/overview/components):

- **kube-apiserver**: klasterning yagona kirish nuqtasi. REST API beradi, so'rovni autentifikatsiya, avtorizatsiya va admission'dan o'tkazadi, obyektni tekshiradi va saqlaydi. Boshqa hamma komponent faqat u bilan gaplashadi.
- **etcd**: hamma obyektlar saqlanadigan izchil key-value storage (47-darsda). Faqat API server unga murojaat qiladi.
- **kube-scheduler**: `spec.nodeName` bo'sh pod'larni kuzatadi va har biriga node tanlaydi (resurslar, taint, affinity: 57-darsda). Tanlovni pod'ga `nodeName` yozish bilan bajaradi (binding).
- **kube-controller-manager**: ko'p controller'lar (Deployment, ReplicaSet, Node, Job, EndpointSlice va boshqalar) bitta jarayonda. Har biri o'z loop'ini yuritadi (48-darsda).
- **cloud-controller-manager**: bulut provayder bilan bog'lanadi (load balancer, node'larning bulutdagi holati). O'z serveringizda yoki k3s'da ichki soddalashgan variant.

Har node'da:

- **kubelet**: node agenti. O'zining node'iga biriktirilgan pod'larni kuzatadi, ularni container runtime orqali ishga tushiradi, probe'larni bajaradi va holatni (`status`) API'ga yozadi. Kubelet Kubernetes yaratmagan konteynerlarni boshqarmaydi.
- **container runtime**: konteynerni haqiqatan ishga tushiradi (containerd, CRI-O). Kubelet u bilan CRI orqali gaplashadi (Linux kursining 98-darsida runc).
- **kube-proxy**: Service virtual IP'lari uchun node'dagi tarmoq qoidalarini (iptables, nftables yoki ipvs) yuritadi (63-darsda). Ba'zi CNI'lar uni o'zi almashtiradi.

```mermaid
flowchart TB
    subgraph CP["Control plane"]
        API["kube-apiserver"]
        ETCD[("etcd")]
        SCH["kube-scheduler"]
        CM["kube-controller-manager"]
        API <-->|"faqat u etcd bilan"| ETCD
        SCH -->|"watch va bind"| API
        CM -->|"watch va yozish"| API
    end
    subgraph N1["Node"]
        KL["kubelet"]
        KP["kube-proxy"]
        CRT["container runtime"]
        KL -->|"CRI"| CRT
    end
    KL -->|"watch pod, status yozish"| API
    KP -->|"watch Service va EndpointSlice"| API
    U["kubectl, CI/CD"] -->|"REST"| API
```

Diagrammadagi muhim qoida: yagona markaz (hub). Scheduler, controller-manager, kubelet, kube-proxy va siz hammangiz API server'ning mijozisiz. Ular bir-biriga to'g'ridan-to'g'ri chaqirmaydi. Natijada har komponent mustaqil, qayta ishga tushirilishi mumkin va holat har doim API'da.

### kubectl apply'dan ishlayotgan konteynergacha

```mermaid
sequenceDiagram
    participant U as kubectl
    participant A as kube-apiserver
    participant S as etcd
    participant D as Deployment va ReplicaSet controller
    participant SC as kube-scheduler
    participant K as kubelet
    participant R as container runtime
    U->>A: POST Deployment
    A->>A: authn, authz, admission, validatsiya
    A->>S: saqlash
    D->>A: watch: yangi Deployment
    D->>A: ReplicaSet, keyin Pod'lar yaratish
    SC->>A: watch: nodeName bo'sh Pod
    SC->>A: Binding: nodeName = node-1
    K->>A: watch: mening node'imdagi Pod
    K->>R: CRI: image tortish, konteyner yaratish
    K->>A: Pod status: Running, Ready
```

Har strelka API server orqali o'tadi. Shuning uchun zanjirning har bo'g'inida obyekt "iz" qoldiradi: ReplicaSet yaratilgan bo'lsa, Deployment controller ishlagan; `nodeName` yozilgan bo'lsa, scheduler ishlagan; `status.containerStatuses` bo'lsa, kubelet ishlagan. Debug zanjirning qaysi bo'g'inida iz to'xtaganini topishdan iborat.

## Chuqurroq: har komponentning chegarasi

- **API server pipeline.** So'rov tartib bilan: autentifikatsiya (kim), avtorizatsiya (RBAC, 116-darsda), mutating admission (masalan, default qiymatlar qo'shadi), sxema validatsiyasi, validating admission, storage'ga yozish. Faqat shundan keyin obyekt "bor". Shuning uchun noto'g'ri manifest `kubectl apply`da darhol xato beradi va storage'ga umuman tushmaydi.
- **Watch.** Komponentlar so'rab turmaydi (polling emas): API server'ga uzoq muddatli watch ochadi va o'zgarishlar oqimini oladi (46-darsda). Pod yaratilgandan scheduler bilishigacha odatda soniyadan kam.
- **Scheduler ishi cheklangan.** U faqat `nodeName`ni yozadi. Pod'ni ishga tushirish kubelet ishi. `Pending` va `NODE <none>`: scheduler hali tanlamagan yoki tanlay olmayapti (`FailedScheduling` event, 57-darsda).
- **Kubelet node'ga bog'langan.** U butun klasterni emas, faqat `spec.nodeName` o'zi bo'lgan pod'larni kuzatadi. Node yashayotganini bildirish uchun har 10 soniyada o'z Lease obyektini yangilaydi, lease'ning amal qilish muddati 40 soniya. To'liq node status'i esa o'zgarmasa ham har 5 daqiqada yoziladi (kubelet default'lari manba kodida: `nodeStatusUpdateFrequency` 10 s, `nodeStatusReportFrequency` 5 m).
- **Control plane o'chganda.** Node'lardagi konteynerlar runtime ichida ishlashda davom etadi, kubelet esa lokal holatini saqlaydi. Lekin yangi pod'lar yaratilmaydi, qulagani tiklanmaydi (ReplicaSet controller yo'q), `kubectl` ishlamaydi. Service'lar ishlashda davom etadi, chunki kube-proxy qoidalari node'da qolgan. Bu "data plane control plane'dan mustaqil" degani, lekin tiklanish yo'q.
- **Portlar** (standart): API server 6443, kubelet 10250, kube-controller-manager 10257, kube-scheduler 10259, etcd 2379 (mijoz) va 2380 (peer). Kubelet healthz 10248, kube-proxy healthz 10256 va metrics 10249.

### kubeadm va k3s

Ikkala klaster ham Kubernetes, lekin paketlanishi har xil. kubeadm klasterida control plane komponentlari control plane node'dagi `/etc/kubernetes/manifests` dan kubelet ishga tushiradigan **static pod'lar** (`kube-apiserver`, `kube-scheduler`, `kube-controller-manager`, `etcd` alohida jarayonlar). Kubelet va container runtime esa tizim servisi. Bu kursdagi real chiqishlar k3s'dan (`v1.37.3+k3s1`), shuning uchun farqni bilish kerak:

| | kubeadm | k3s |
|---|---|---|
| Control plane | alohida static pod'lar, har biri alohida jarayon | bitta `k3s server` jarayoni ichida |
| Storage | etcd (alohida, 3-5 nusxa HA uchun) | default'da SQLite (kine shimi orqali), HA uchun embedded etcd yoki tashqi DB |
| Node agenti | kubelet, kube-proxy, runtime alohida | `k3s server` va `k3s agent` ichida (kubelet, kube-proxy, containerd) |
| Leader election | scheduler va controller-manager Lease orqali | bu klasterda Lease yo'q: o'chirilgan |
| Tarmoq (CNI) | alohida o'rnatiladi | flannel o'rnatilgan |

Rollar va API bir xil: `kubectl`, manifest'lar va controller'lar ikkala klasterda bir xil ishlaydi. Farq ishlatish va nosozlikni qidirishda: k3s'da `kubectl get pods -n kube-system` da `kube-apiserver` pod'i yo'q, loglar esa `journalctl -u k3s` da. k3s'ning xotira va jarayon sarfi kam, shuning uchun laboratoriya va edge uchun qulay, lekin bu klaster bilan production HA klasterni (3 control plane node, etcd) bir xil deb bo'lmaydi.

## Misol: komponentlar izi

Avval modelda `Deployment` yaratamiz va API audit log'ini ko'ramiz: har so'rov kim tomonidan kelgani yozilgan. Tizim yozuvlari va `Event` yaratishni olib tashlab, faqat obyektlarni o'zgartirgan so'rovlarni ko'ramiz.

```ops run
const c = new ops.k8s.Cluster({ seed: 5 });
c.app("ingest-api:1.0", { startup: 2 });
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
        image: ingest-api:1.0`);
c.run(10);
const rows = c.api.requests
  .filter((r) => r.user !== "system" && r.kind !== "Event" && r.kind !== "EndpointSlice")
  .map((r) => ({ t: r.t, user: r.user, verb: r.verb, kind: r.kind, name: r.name.replace(/^ingest-api-[a-z0-9]{10}/, "ingest-api-RS") }));
ops.table(rows.slice(0, 14));
```

```text
 t | user                      | verb   | kind       | name
---+---------------------------+--------+------------+---------------------
 0 | kubectl-client-side-apply | create | Deployment | ingest-api
 0 | deployment-controller     | create | ReplicaSet | ingest-api-RS
 0 | deployment-controller     | patch  | Deployment | ingest-api
 0 | replicaset-controller     | create | Pod        | ingest-api-RS-dmwjx
 0 | replicaset-controller     | create | Pod        | ingest-api-RS-cgcj7
 0 | replicaset-controller     | patch  | ReplicaSet | ingest-api-RS
 0 | default-scheduler         | bind   | Pod        | ingest-api-RS-cgcj7
 0 | default-scheduler         | bind   | Pod        | ingest-api-RS-dmwjx
 0 | kubelet/node-1            | patch  | Pod        | ingest-api-RS-cgcj7
 0 | kubelet/node-3            | patch  | Pod        | ingest-api-RS-dmwjx
 1 | deployment-controller     | patch  | Deployment | ingest-api
 6 | kubelet/node-1            | patch  | Pod        | ingest-api-RS-cgcj7
 6 | kubelet/node-3            | patch  | Pod        | ingest-api-RS-dmwjx
 7 | replicaset-controller     | patch  | ReplicaSet | ingest-api-RS
```

Jadval 43-darsdagi loop'larni ketma-ket ko'rsatadi. Birinchi qator: `kubectl` Deployment yaratadi. Keyin `deployment-controller` ReplicaSet yaratadi, `replicaset-controller` ikkita Pod yaratadi, `default-scheduler` har biriga `bind` qiladi (node tanlaydi), `kubelet/node-N` pod holatini yozadi. Har komponent faqat o'z navbatidagi qadamni qiladi va natijani API'ga yozadi. Controller'larning `patch` yozuvlari `status` yangilashi (masalan, `replicas` hisoblagichi).

Controller bo'lmasa nima bo'ladi? Bevosita yaratilgan (Deployment'siz) pod'ni o'chirsak, uni hech kim qaytarmaydi, chunki unga javobgar controller yo'q:

```ops run
const c = new ops.k8s.Cluster({ seed: 5 });
c.app("ingest-api:1.0", { startup: 2 });
c.apply(`apiVersion: v1
kind: Pod
metadata: { name: tracker-sim }
spec: { containers: [{ name: sim, image: ingest-api:1.0 }] }`);
c.run(10);
c.delete("pod", "tracker-sim");
c.run(10);
ops.table(c.api.requests.filter((r) => r.kind === "Pod" && r.name === "tracker-sim").map((r) => ({ t: r.t, user: r.user, verb: r.verb, code: r.code })));
console.log("o'chirishdan keyin pod'lar soni:", c.pods().length);
```

```text
 t  | user                      | verb   | code
----+---------------------------+--------+------
 0  | kubectl-client-side-apply | create | 201
 0  | default-scheduler         | bind   | 200
 0  | kubelet/node-1            | patch  | 200
 6  | kubelet/node-1            | patch  | 200
 10 | kubectl                   | update | 200
 11 | kubelet/node-1            | delete | 200
o'chirishdan keyin pod'lar soni: 0
```

Zanjir qisqa: `kubectl` yaratdi, scheduler node biriktirdi, kubelet holatni yozdi, o'chirishdan keyin hech narsa qaytmadi (`pod'lar soni: 0`). Replika controller yo'q, shuning uchun loop yo'q. Real loyihada bevosita pod yaratilmaydi, Deployment, Job yoki StatefulSet orqali (52-darsdan boshlab).

### Real klaster: jarayon va portlar

Endi k3s klasteri. Birinchi savol: control plane qayerda? `kubeadm` klasterida beshta alohida jarayon bo'lardi, bu yerda bitta:

```bash
ps -o pid,nlwp,rss,args -p $(pgrep -f '^k3s server')
```

```text
  PID NLWP   RSS COMMAND
20793   20 660528 k3s server
```

Bitta jarayon (20 thread, 640 MiB atrofida RSS), uning ichida API server, scheduler, controller-manager, kubelet va kube-proxy. Bu jarayon qaysi portlarni tinglayotganini `/proc` dan o'qiymiz (bu muhitda `ss` o'rnatilmagan, shuning uchun jarayonning socket inode'larini `/proc/net/tcp` bilan solishtiramiz):

```bash
PID=$(pgrep -f '^k3s server') python3 - <<'PY'
import os, re
pid = os.environ["PID"]
mine = {m.group(1) for fd in os.listdir(f"/proc/{pid}/fd")
        if (m := re.match(r"socket:\[(\d+)\]", os.readlink(f"/proc/{pid}/fd/{fd}")))}
ports = [int(f[1].split(":")[1], 16) for f in map(str.split, open("/proc/net/tcp").read().splitlines()[1:])
         if f[3] == "0A" and f[9] in mine]
print(*sorted(ports))
PY
```

```text
6443 6444 10248 10249 10250 10256 10257 10258 10259
```

Bu raqamlar yuqoridagi ro'yxat bilan mos: 6443 (API, k3s'da supervisor va klient kirish nuqtasi), 6444 (k3s'ning ichki API server porti, loopback), 10248 va 10250 kubelet, 10249 va 10256 kube-proxy, 10257 controller-manager, 10258 cloud-controller-manager, 10259 scheduler. Beshta komponentning hammasi bir jarayonda.

### Real klaster: kim nima qildi

Endi savol: yuqoridagi zanjirni real klasterda ko'ra olamizmi? k3s'da audit log default'da yoqilmagan, lekin Event'lar har komponent o'z nomidan yozilganini ko'rsatadi. `l44` namespace'da `kubectl create deployment ingest-api --image=nginx:alpine --replicas=2` bajarilgan:

```bash
kubectl -n l44 get events --sort-by=.metadata.creationTimestamp \
  -o custom-columns=REASON:.reason,FROM:.reportingComponent,OBJECT:.involvedObject.name
```

```text
REASON              FROM                    OBJECT
Scheduled           default-scheduler       ingest-api-.-h87lh
Scheduled           default-scheduler       ingest-api-.-mlpsf
SuccessfulCreate    replicaset-controller   ingest-api-.
SuccessfulCreate    replicaset-controller   ingest-api-.
ScalingReplicaSet   deployment-controller   ingest-api
Pulled              kubelet                 ingest-api-.-h87lh
Created             kubelet                 ingest-api-.-h87lh
Started             kubelet                 ingest-api-.-h87lh
Pulled              kubelet                 ingest-api-.-mlpsf
Created             kubelet                 ingest-api-.-mlpsf
Started             kubelet                 ingest-api-.-mlpsf
```

Pod nomlaridagi ReplicaSet hash'i `.` bilan almashtirilgan. `--sort-by` soniya aniqligida saralaydi, shuning uchun bir soniyadagi event'lar (`Scheduled` va `SuccessfulCreate`) ketma-ketligi haqiqiy tartibni ko'rsatmaydi: haqiqiy tartib `ScalingReplicaSet`, `SuccessfulCreate`, `Scheduled`, `Pulled`. Muhimi `FROM` ustuni: to'rt xil komponent o'z qarori haqida yozgan.

Bitta nozik farq k3s'da: obyektning `metadata.managedFields` ichidagi muallif nomlari. kubeadm'da controller'lar `kube-controller-manager` nomi bilan, kubelet `kubelet` nomi bilan yozadi. k3s'da hamma bitta jarayon bo'lgani uchun:

```bash
kubectl -n l44 get deploy ingest-api -o jsonpath='{range .metadata.managedFields[*]}{.manager}{"\t"}{.operation}{"\n"}{end}'
```

```text
kubectl-create	Update
k3s	Update
```

`kubectl-create` yaratgan, `k3s` esa controller'lar yozgan (status). Shuning uchun k3s'da `managedFields` dan komponentni ajratib bo'lmaydi, Event'dagi `reportingComponent` ishonchli.

### Real klaster: node heartbeat

Kubelet node'ning Lease obyektini yangilab turadi. Node controller shu yangilanishlar to'xtasa node'ni `Unknown` deb belgilaydi (43-darsdagi 50 soniya):

```bash
for i in 1 2 3; do kubectl -n kube-node-lease get lease vm -o jsonpath='{.spec.holderIdentity} {.spec.leaseDurationSeconds} {.spec.renewTime}{"\n"}'; sleep 10; done
```

```text
vm 40 2026-12-16T03:19:33.633304Z
vm 40 2026-12-16T03:19:43.807582Z
vm 40 2026-12-16T03:19:54.128382Z
```

`renewTime` har 10 soniyada yangilanadi, amal qilish muddati 40 soniya. Shu kichik obyekt kubelet'ning "tirikman" signali, `kubectl get node` dagi `Ready` esa uning natijasi.

### Mashq: audit logidan zanjir

Modelning audit logi real klasterda yo'q imkoniyat: har obyektga kim tegganini ko'rsatadi. `chain` funksiyasini yozing: berilgan Pod bilan ishlagan komponentlar, birinchi uchragan tartibda, takrorsiz. Starter hamma yozuvlarning `user` maydonini qaytaradi.

```ops run
type Req = { t: number; verb: string; kind: string; namespace: string; name: string; user: string; code: number };

function chain(requests: Req[], pod: string): string[] {
  // TODO: faqat shu Pod, komponent nomi (kubelet/node-1 -> kubelet), takrorsiz, birinchi uchragan tartibda
  return requests.map((r) => r.user);
}

const c = new ops.k8s.Cluster({ seed: 5 });
c.app("ingest-api:1.0", { startup: 2 });
c.apply(`apiVersion: v1
kind: Pod
metadata: { name: tracker-sim }
spec: { containers: [{ name: sim, image: ingest-api:1.0 }] }`);
c.run(10);
console.log(chain(c.api.requests, "tracker-sim"));
```

```ops test
const dep = (name: string, replicas: number) => `apiVersion: apps/v1
kind: Deployment
metadata: { name: ${name} }
spec:
  replicas: ${replicas}
  selector: { matchLabels: { app: ${name} } }
  template:
    metadata: { labels: { app: ${name} } }
    spec: { containers: [{ name: a, image: ingest-api:1.0 }] }`;
check("bevosita yaratilgan pod: kubectl, scheduler, kubelet", () => {
  const c = new ops.k8s.Cluster({ seed: 5 });
  c.app("ingest-api:1.0", { startup: 2 });
  c.apply(`apiVersion: v1
kind: Pod
metadata: { name: solo }
spec: { containers: [{ name: s, image: ingest-api:1.0 }] }`);
  c.run(10);
  const r = chain(c.api.requests, "solo");
  return r.length === 3 && r[0].startsWith("kubectl") && r[1] === "default-scheduler" && r[2] === "kubelet";
});
check("Deployment pod'i: replicaset-controller, scheduler, kubelet", () => {
  const c = new ops.k8s.Cluster({ seed: 7 });
  c.app("ingest-api:1.0", { startup: 2 });
  c.apply(dep("w", 1));
  c.run(10);
  return JSON.stringify(chain(c.api.requests, c.pods()[0].name)) === JSON.stringify(["replicaset-controller", "default-scheduler", "kubelet"]);
});
check("kubelet bir marta chiqadi (node nomisiz)", () => {
  const c = new ops.k8s.Cluster({ seed: 7 });
  c.app("ingest-api:1.0", { startup: 2 });
  c.apply(dep("w", 1));
  c.run(30);
  const r = chain(c.api.requests, c.pods()[0].name);
  return r.filter((x) => x === "kubelet").length === 1 && r.every((x) => !x.includes("/"));
});
check("boshqa pod yozuvlari qo'shilmaydi", () => {
  const c = new ops.k8s.Cluster({ seed: 7 });
  c.app("ingest-api:1.0", { startup: 2 });
  c.apply(dep("a", 2));
  c.run(10);
  const pods = c.pods();
  const r = chain(c.api.requests, pods[0].name);
  return r.length === 3 && !r.includes("deployment-controller");
});
check("mavjud bo'lmagan pod: bo'sh ro'yxat", () => {
  const c = new ops.k8s.Cluster({ seed: 7 });
  c.run(5);
  return chain(c.api.requests, "yoq").length === 0;
});
```

## Qachon qo'llamaslik kerak

- **Control plane'ga ish yuklamang.** Control plane node'lariga ilova pod'larini qo'yish (k3s'da default shunday, bitta node'li klasterda boshqa joy yo'q) API server yoki etcd'ni resurs bo'yicha bosadi. Production'da control plane node'lari taint bilan ajratiladi.
- **Bitta control plane node = yagona nosozlik nuqtasi.** Bu klaster (k3s, SQLite) laboratoriya, dev va edge uchun. Production HA uchun kamida 3 control plane node va etcd kvorumi kerak (47 va 75-darslar).
- **Komponentlar bir-birini to'g'ridan-to'g'ri chaqiradi deb o'ylamang.** "Scheduler kubelet'ga buyruq beradi" noto'g'ri tasavvur: scheduler faqat `nodeName` yozadi, kubelet uni watch'dan o'qiydi. Shuning uchun debug'da har bo'g'inni obyektdagi izdan o'qing.
- **kube-proxy hamma narsa emas.** U faqat Service trafik qoidalari uchun. Pod'dan pod'ga to'g'ridan-to'g'ri trafik CNI plagini ishi (62-darsda). `Pending` pod'da kube-proxy'ni gumon qilmang.
- **Managed Kubernetes'da control plane ko'rinmaydi.** EKS, GKE va boshqalarda API server, scheduler va etcd provayderniki: ularni ko'ra olmaysiz va loglarini o'qiy olmaysiz. Bu dars xaritasi baribir to'g'ri, lekin imkoniyat provayder metrikalari va audit log'lari bilan cheklangan.

## Production'da

- Control plane sog'lig'i: `kubectl get --raw='/readyz?verbose'` har tekshiruvni ko'rsatadi (`[+]etcd ok` va boshqalar). `/livez` jarayon tirikligini beradi. Bu yo'llar load balancer va monitoring uchun mos.
- Node sog'lig'i: `kubectl get nodes` va `kubectl describe node` dagi `Conditions` (Ready, MemoryPressure, DiskPressure, PIDPressure). Lease obyektining `renewTime` qiymati kubelet tirik ekanini ko'rsatadi.
- Pod muammosini zanjir bo'yicha ajrating: `kubectl get pod -o wide` dagi `NODE` (scheduler ishladimi), `kubectl describe pod` dagi `Events` (kim yozgan: `FROM`), `status.containerStatuses` (kubelet ishladimi). Bu uch joy 90% hollarda javobni beradi.
- Control plane metrikalarini yig'ing: `apiserver_request_duration_seconds`, `apiserver_storage_*`, scheduler `scheduler_pending_pods`, controller'larning `workqueue_depth` (13-modulda Prometheus). Metrikalarsiz control plane sekinlashishi faqat "pod kech yaratilyapti" bo'lib sezilib qoladi.
- Versiya siyosatini biling: komponentlar orasida versiya farqiga ruxsat bor (kubelet API server'dan eski bo'lishi mumkin, aksincha emas). Yangilash tartibi 76-darsda.

## Xulosa

- Control plane: kube-apiserver (yagona darvoza), etcd (storage), kube-scheduler (node tanlaydi), kube-controller-manager (loop'lar), cloud-controller-manager. Node: kubelet, container runtime, kube-proxy.
- Hamma komponent faqat API server orqali gaplashadi va faqat u etcd bilan. Har bo'g'in natijasini obyektga yoki Event'ga yozadi: debug shu izni o'qishdan iborat.
- Scheduler faqat `nodeName` yozadi, kubelet uni watch qilib pod'ni ishga tushiradi. Control plane o'chsa, mavjud konteynerlar ishlashda davom etadi, lekin tiklanish va o'zgarish to'xtaydi.
- k3s bu rollarni bitta `k3s server` jarayoniga birlashtiradi va default'da etcd o'rniga SQLite (kine) ishlatadi; kubeadm klasterida ular alohida static pod'lar. Rollar va API bir xil.
- Node'ning tirikligi: kubelet har 10 soniyada Lease'ni yangilaydi (muddat 40 s). Shu signal to'xtasa, node controller node'ni `Unknown` deb belgilaydi.
