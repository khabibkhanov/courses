---
n: 51
slug: namespace-kubeconfig
title: "Namespace, kubeconfig va context"
summary: "Namespace nom doirasi, xavfsizlik chegarasi emas: bir xil nomli obyektlar turli namespace'larda yashaydi, klaster DNS esa boshqa namespace'dagi Service'ga `api.team-b` ko'rinishida yo'l ochadi va tarmoq to'siqsiz qoladi. Namespace'li va klaster darajasidagi obyektlar (real klasterda 47 va 40 tur), boshlang'ich namespace'lar, `kubernetes` finalizer'i va `Terminating` holati. kubeconfig: cluster, user va context, `KUBECONFIG` ro'yxatini birlashtirish qoidasi (birinchi fayl yutadi), `--context` va `current-context`, dangling user va kubeconfig'ning credential ekanligi. Real k3s'da cheklangan ServiceAccount'li kubeconfig, laboratoriyada kubeconfig fayllarini birlashtirish va context'ni aniqlash mashqi."
duration: 50
sources:
  - id: k8s-namespaces
    note: "Namespace'lar: nom doirasi, boshlang'ich namespace'lar, namespace va DNS, kubectl bilan namespace tanlash"
  - id: k8s-kubeconfig
    note: "kubeconfig tuzilishi, context, KUBECONFIG o'zgaruvchisi va fayllarni birlashtirish qoidalari"
quiz:
  - q: "`team-a` namespace'idagi pod `wget http://api.team-b` qildi va javob oldi. Namespace'larni to'siq deb o'ylagan jamoa nimani noto'g'ri tushungan?"
    options:
      - "Namespace'lar orasidagi trafik default'da bloklanadi, bu javob esa klaster xatosi"
      - "Namespace nom doirasini beradi, tarmoq izolyatsiyasini emas (NetworkPolicy kerak)"
      - "Namespace'lar faqat `kubectl` filtri, API server obyektlarni ularga ajratmaydi"
      - "`api.team-b` DNS'da topilmaydi, aslida so'rov `team-a`dagi `api`ga ketgan"
    answer: 1
    explain: "Real klasterda `l51a`dagi pod `api.l51b`ga yetdi. Klaster DNS search ro'yxati `api.team-b`ni `api.team-b.svc.cluster.local`ga yoyadi. Izolyatsiya NetworkPolicy, RBAC va ResourceQuota kabi alohida mexanizmlar bilan qo'shiladi, namespace ularni beradigan hudud."
  - q: "`kubectl get deployment` hech narsa ko'rsatmayapti, lekin siz Deployment'ni kecha apply qilgansiz. Birinchi qaysi tekshiruv?"
    options:
      - "etcd'ga to'g'ridan-to'g'ri ulanib, Deployment yozuvi saqlanganini tekshirish"
      - "`kubectl rollout restart` bilan Deployment'ni qayta ishga tushirib ko'rish"
      - "Klaster node'larini qayta ishga tushirib, ro'yxatni yana bir so'rab ko'rish"
      - "Context'dagi namespace'ni ko'rish va `get deployment -A` bilan qidirish"
    answer: 3
    explain: "Namespace'li obyektlar uchun `-n` berilmasa kubectl joriy context'dagi namespace'ni (yo'q bo'lsa `default`) ishlatadi. Obyekt boshqa namespace'da bo'lishi eng ko'p uchraydigan sabab. Boshqa variantlar obyekt borligini taxmin qilib davo qiladi."
  - q: "`l51b` namespace'ini o'chirdingiz va u `Terminating` holatida uzoq turibdi. Qaysi gap to'g'ri?"
    options:
      - "Controller ichidagi obyektlarni o'chirib bo'lmaguncha finalizer namespace'ni ushlaydi"
      - "`Terminating` normal yakuniy holat: namespace ro'yxatda qolaveradi va o'zi o'chib ketmaydi"
      - "Namespace faqat `kubectl delete --force` bilan o'chadi, oddiy delete uni belgilab qo'yadi xolos"
      - "Namespace controller ishlashi uchun avval `kube-system`ni o'chirib yuborish kerak"
    answer: 0
    explain: "Real klasterda `kubectl get namespace l51b -o jsonpath='{.spec.finalizers}'` `[\"kubernetes\"]`ni ko'rsatdi va 20 soniyadan keyin namespace yo'qoldi. Qotib qolganda sabab ichidagi obyektlar va ularning finalizer'larida, `--force` namespace uchun yordam bermaydi."
  - q: "`KUBECONFIG=a.conf:b.conf` va ikkala faylda ham `admin` nomli user bor (a'da client sertifikat, b'da token). kubectl qaysi credential'ni ishlatadi?"
    options:
      - "Ikkalasi birga: a.conf sertifikati va b.conf token'i bitta umumiy `admin` yozuviga qo'shiladi"
      - "Oxirgi fayl yutadi: b.conf'dagi `admin` yozuvi a.conf'dagisining ustiga yoziladi"
      - "Birinchi fayl (a.conf) yutadi: `admin` yozuvi to'liq shu fayldan olinadi, aralashmaydi"
      - "Hech biri: kubectl ikkala faylda bir xil user nomini ko'rib, xato xabari bilan to'xtaydi"
    answer: 2
    explain: "Hujjat qoidasi: har qiymat yoki map kaliti uchun birinchi o'rnatgan fayl yutadi va qiymat o'zgartirilmaydi, ikkinchi fayldagi mos kelmaydigan maydonlar ham tashlanadi. Shuning uchun fayl tartibi muhim. Bir xil `prod` cluster nomi turli server bilan boshqa fayldan kelsa ham, birinchisi qoladi."
  - q: "Qaysi obyekt turlari klaster darajasida (namespace'siz)?"
    options:
      - "Deployment, Service, ConfigMap, ReplicaSet"
      - "Pod, Secret, Job, PersistentVolumeClaim"
      - "Namespace, ResourceQuota, Role, RoleBinding"
      - "Node, PersistentVolume, Namespace"
    answer: 3
    explain: "Real klasterda `kubectl api-resources --namespaced=false` shu turlarni beradi (40 ta tur, CRD va admission policy'lar bilan). Ishchi yuklar (Pod, Deployment, Service, ConfigMap, Secret) namespace'li, jami 47 tur. PersistentVolumeClaim namespace'li, PersistentVolume esa yo'q."
  - q: "`dev.conf` kubeconfig'idagi context `namespace: l51a` bilan sozlangan. Foydalanuvchi `kubectl get pods -n kube-system` qildi va `Forbidden` oldi. Nima to'xtatdi?"
    options:
      - "Context'dagi `namespace` maydoni foydalanuvchiga boshqa namespace'larni yopadi"
      - "RBAC ruxsatlari: rol pod'larni o'qishga faqat `l51a`da ruxsat beradi"
      - "kubectl context'da namespace bo'lsa, `-n` bayrog'ini e'tiborsiz qoldiradi"
      - "k3s `kube-system` namespace'ini hamma foydalanuvchiga default yopib qo'yadi"
    answer: 1
    explain: "Xabarda `User \"system:serviceaccount:l51a:dev\" cannot list resource \"pods\" ... in the namespace \"kube-system\"` yozilgan: qaror autorizatsiyadan (RBAC, 116-dars), kubeconfig'dan emas. Context'ning namespace'i qulaylik uchun, xavfsizlik chegarasi emas."
  - q: "`kubectl --context staging-dev get pods` va birinchi faylda `current-context: prod-admin` bor. Qaysi context ishlatiladi va nega bu muhim?"
    options:
      - "`prod-admin`: fayldagi `current-context` buyruq qatoridagi har qanday bayroqdan ustun"
      - "`staging-dev`: `--context` bayrog'i faylda yozilgan `current-context`dan ustun"
      - "Ikkalasi: buyruq avval `staging-dev`ga, keyin `prod-admin`ga yuboriladi"
      - "Hech biri: `--context` bayrog'i faqat `kubectl config` buyruqlarida ishlaydi"
    answer: 1
    explain: "Hujjat tartibi: avval `--context` bayrog'i, keyin birlashtirilgan fayllardagi `current-context`. Noto'g'ri klasterga `delete` yuborish keng tarqalgan xato, `kubectl config current-context` va prompt'da context ko'rsatish buni kamaytiradi."
task:
  title: "kubeconfig fayllarini birlashtirish va context'ni aniqlash"
  prompt: |
    `resolve(files, opts)` funksiyasini yozing. `files` - `KUBECONFIG` ro'yxatidagi fayllar tartibida ochilgan kubeconfig obyektlari (`current-context`, `clusters`, `users`, `contexts`). `opts.context` - `--context` bayrog'i.

    - `clusters`, `users`, `contexts` nom bo'yicha birlashtiriladi: bir xil nom bir necha faylda bo'lsa, **birinchi** fayldagi yozuv to'liq yutadi (maydonlar aralashmaydi).
    - Ishlatiladigan context: `opts.context`, bo'lmasa birinchi `current-context` o'rnatgan faylniki. Bunday context birlashtirilgan `contexts`da yo'q bo'lsa `{ error: "context was not found for specified context: <nom>" }` qaytaring.
    - Natija: `{ context, server, user, namespace }`. `server` context ko'rsatgan cluster'ning `cluster.server`i, `user` context'dagi `user` nomi (yo'q bo'lsa `null`), `namespace` context'dagi qiymat yoki `"default"`.

    Starter oxirgi faylni yutuvchi qiladi va `opts.context`ni e'tiborsiz qoldiradi.
  lang: ts
  starter: |
    type Kube = {
      "current-context"?: string;
      clusters?: { name: string; cluster: { server: string } }[];
      users?: { name: string; user: Record<string, string> }[];
      contexts?: { name: string; context: { cluster: string; user?: string; namespace?: string } }[];
    };

    function resolve(files: Kube[], opts: { context?: string } = {}):
      { context: string; server: string; user: string | null; namespace: string } | { error: string } {
      const clusters = new Map<string, string>();
      const contexts = new Map<string, { cluster: string; user?: string; namespace?: string }>();
      let current = "";
      for (const f of files) {
        // TODO: birinchi fayl yutishi kerak
        for (const c of f.clusters ?? []) clusters.set(c.name, c.cluster.server);
        for (const c of f.contexts ?? []) contexts.set(c.name, c.context);
        if (f["current-context"]) current = f["current-context"];
      }
      // TODO: opts.context ustuvor
      const ctx = contexts.get(current);
      if (!ctx) return { error: `context was not found for specified context: ${current}` };
      return { context: current, server: clusters.get(ctx.cluster)!, user: ctx.user ?? null, namespace: ctx.namespace ?? "default" };
    }

    const a: Kube = { "current-context": "prod", clusters: [{ name: "c", cluster: { server: "https://a" } }], contexts: [{ name: "prod", context: { cluster: "c", user: "admin", namespace: "kube-system" } }] };
    const b: Kube = { "current-context": "dev", clusters: [{ name: "c", cluster: { server: "https://b" } }], contexts: [{ name: "dev", context: { cluster: "c" } }] };
    console.log(JSON.stringify(resolve([a, b])));
  solution: |
    type Kube = {
      "current-context"?: string;
      clusters?: { name: string; cluster: { server: string } }[];
      users?: { name: string; user: Record<string, string> }[];
      contexts?: { name: string; context: { cluster: string; user?: string; namespace?: string } }[];
    };

    function resolve(files: Kube[], opts: { context?: string } = {}):
      { context: string; server: string; user: string | null; namespace: string } | { error: string } {
      const clusters = new Map<string, string>();
      const contexts = new Map<string, { cluster: string; user?: string; namespace?: string }>();
      let current = "";
      for (const f of files) {
        for (const c of f.clusters ?? []) if (!clusters.has(c.name)) clusters.set(c.name, c.cluster.server);
        for (const c of f.contexts ?? []) if (!contexts.has(c.name)) contexts.set(c.name, c.context);
        if (!current && f["current-context"]) current = f["current-context"];
      }
      const name = opts.context ?? current;
      const ctx = contexts.get(name);
      if (!ctx) return { error: `context was not found for specified context: ${name}` };
      return { context: name, server: clusters.get(ctx.cluster)!, user: ctx.user ?? null, namespace: ctx.namespace ?? "default" };
    }

    const a: Kube = { "current-context": "prod", clusters: [{ name: "c", cluster: { server: "https://a" } }], contexts: [{ name: "prod", context: { cluster: "c", user: "admin", namespace: "kube-system" } }] };
    const b: Kube = { "current-context": "dev", clusters: [{ name: "c", cluster: { server: "https://b" } }], contexts: [{ name: "dev", context: { cluster: "c" } }] };
    console.log(JSON.stringify(resolve([a, b])));
  solutionNotes: |
    - "Birinchi fayl yutadi" kodda `if (!map.has(name))` bilan yoziladi: `set` ni shartsiz chaqirish oxirgi faylni g'olib qiladi. `current-context` uchun ham xuddi shu: faqat hali o'rnatilmagan bo'lsa olinadi.
    - Yozuvlar to'liq olinadi: ikkinchi fayldagi bir xil nomli cluster'ning boshqa maydonlari ham tashlanadi. Shuning uchun `Map.set` butun obyekt bilan, maydonma-maydon birlashtirishsiz.
    - `opts.context ?? current`: bayroq bo'lsa u, bo'lmasa `current-context`. Xato xabarida ishlatilgan nom (bayroq nomi) chiqadi, real kubectl'dagi kabi.
    - Namespace context'da yo'q bo'lsa `default`. Bu qiymat faqat standart tanlov: `-n` bayrog'i uni almashtiradi va xavfsizlikka aloqasi yo'q.
  checklist:
    - "clusters va contexts nom bo'yicha birinchi fayldan olinadi"
    - "`current-context` birinchi o'rnatgan fayldan olinadi"
    - "`opts.context` `current-context`dan ustun"
    - "Topilmagan context uchun aniq xato qaytariladi"
---

## Muammo

Klasterda uchta jamoa: `tracker` (GPS qabul qilish), `billing` va `analytics`. Hammasi `default` namespace'ga deploy qiladi. Bir kuni `billing` jamoasi `api` nomli Deployment yaratdi va `ingest-api` jamoasining `api` Deployment'ini (xuddi shu nom!) ustidan yozdi: `kubectl apply` xato bermadi, chunki obyekt nomi klaster darajasida emas, namespace ichida noyob va ular bir namespace'da edi. Ikkinchi voqea: dasturchi `kubectl delete deployment worker` buyrug'ini yozdi va u staging uchun mo'ljallangan edi, lekin terminal production klasteriga ulangan edi. Uchinchi: tashqi pudratchiga "faqat o'qish" kirish berish kerak, lekin unga butun klasterning `admin` kubeconfig fayli yuborildi.

Bu uch holat ikki tushunchaga borib taqaladi. Birinchi: namespace obyektlarni mantiqiy guruhlarga ajratadi va nom doirasini beradi, lekin u o'z-o'zidan xavfsizlik to'sig'i emas. Ikkinchi: kubeconfig kubectl'ga qaysi klaster, qaysi credential va qaysi namespace bilan ishlashni aytadi, va shu fayl klasterga kirishning o'zi. Bu dars ikkalasini real klasterda tekshiradi: namespace'lar orasida nima ajralgan va nima ajralmagan, kubeconfig fayllari qanday birlashadi va noto'g'ri context'ga tushishdan qanday saqlanish.

## Asosiy g'oya

### Namespace: nom doirasi

Hujjatlarga ko'ra namespace bitta klaster ichida resurs guruhlarini ajratish mexanizmi. Resurs nomi namespace ichida noyob bo'lishi kerak, namespace'lar orasida emas. Namespace ichma-ich bo'lmaydi va har namespace'li resurs aynan bitta namespace'da yashaydi. Namespace nomi RFC 1123 DNS label bo'lishi kerak (kichik harflar, raqamlar va defis), `kube-` prefiksi Kubernetes'ning o'zi uchun band.

Namespace'ning ikkinchi vazifasi resurslarni bo'lish: ResourceQuota (namespace'dagi umumiy CPU, xotira, obyekt soni cheklovi) va LimitRange (pod uchun default va chegara) namespace darajasida ishlaydi (56-darsdagi resurs mavzusiga qo'shimcha). Uchinchisi huquqlar: RBAC rollari namespace bilan chegaralanadi (116-dars). Hujjat kichik jamoalar uchun namespace'larni majburiy emas deydi: bir nechta jamoa va muhit bo'lganda foydali.

Hamma obyekt namespace'li emas. Real klasterda:

```bash
kubectl api-resources --namespaced=true --no-headers | wc -l
kubectl api-resources --namespaced=false --no-headers | wc -l
kubectl api-resources --namespaced=false -o name | head -4
```

```text
47
40
componentstatuses
namespaces
nodes
persistentvolumes
```

Bu k3s klasterida 47 ta namespace'li va 40 ta klaster darajasidagi tur bor (admission policy, CRD kabi turlar ham sanaladi). Klaster darajasida: Node, PersistentVolume, Namespace, StorageClass, ClusterRole. Namespace'li: Pod, Deployment, Service, ConfigMap, Secret, PersistentVolumeClaim, Role. Namespace'li dependent'ning egasi (45 va 48-darslardagi ownerReferences) shu namespace'da yoki klaster darajasida bo'lishi kerak; namespace'lar orasidagi ownerReference taqiqlangan.

### Boshlang'ich namespace'lar

Klaster to'rt namespace bilan boshlanadi: `default` (namespace berilmagan so'rovlar uchun), `kube-system` (tizim komponentlari: CoreDNS, metrics-server), `kube-public` (hamma o'qiy oladigan, autentifikatsiyasiz mijozlar ham, lekin bu faqat kelishuv) va `kube-node-lease` (har node uchun `Lease` obyekti: 44-darsdagi heartbeat). Hujjat production'da `default` ni ishlatmaslikni tavsiya qiladi: unda "kim nimani yaratgan" ajratilmaydi va noto'g'ri `apply` boshqa jamoaning obyektini bosib yuboradi.

Har namespace'da `kubernetes.io/metadata.name` label'i avtomatik qo'yiladi, shu orqali namespace'ni nomi bo'yicha selector bilan tanlash mumkin (NetworkPolicy'da `namespaceSelector` uchun, 67-dars).

### Namespace va DNS

Service yaratilganda unga `<service>.<namespace>.svc.cluster.local` DNS nomi beriladi. Pod'ning `/etc/resolv.conf` faylida search ro'yxati o'z namespace'ini birinchi qo'yadi. Shuning uchun bitta namespace ichida `api` yetarli, boshqa namespace'dagi Service uchun `api.team-b` yoki to'liq nom kerak. Bu bir xil konfiguratsiyani dev, staging va production namespace'larida o'zgartirmasdan ishlatish imkonini beradi. Hujjat xavfli holatni ham aytadi: namespace'ni umumiy top-level domen nomi bilan atash qisqa nomlarni ommaviy DNS yozuvlarining ustiga chiqarishi mumkin (nuqtasiz so'rovda). Qatlamma-qat qidirish va `ndots` batafsil 65-darsda.

### Namespace o'chirish

Namespace'ni o'chirish ichidagi hamma obyektni o'chiradi. API server namespace'ga `deletionTimestamp` qo'yadi, holat `Terminating` bo'ladi va yangi obyekt yaratish taqiqlanadi. Namespace controller (48-darsdagi controller'lardan biri) ichidagi obyektlarni o'chiradi, shundan keyin `spec.finalizers` ro'yxatidagi `kubernetes` finalizer'i olib tashlanadi va namespace yo'qoladi. Ichidagi biror obyekt o'zining finalizer'i sababli o'chmasa, namespace `Terminating`da qotib qoladi.

## Chuqurroq: kubeconfig

kubeconfig YAML fayl bo'lib, uchta ro'yxat va bitta ko'rsatkichdan iborat:

- `clusters`: nom va `server` (API server manzili), `certificate-authority` (server sertifikatini tekshirish uchun CA).
- `users`: nom va credential: client sertifikat va kalit, bearer token, yoki `exec` plugin (bulut provayderlarining token beruvchi dasturi).
- `contexts` (kubeconfig context): nom va uchlik (`cluster`, `user`, ixtiyoriy `namespace`).
- `current-context`: kubectl default tanlaydigan context.

Hujjat kubeconfig'ni umumiy atama deb ta'riflaydi: `kubeconfig` degan fayl bo'lishi shart emas. Default joy `$HOME/.kube/config`. Boshqa joy: `--kubeconfig` bayrog'i (faqat bitta fayl, birlashtirishsiz) yoki `KUBECONFIG` muhit o'zgaruvchisi (Linux va macOS'da ikki nuqta bilan ajratilgan ro'yxat).

### Birlashtirish va tanlash qoidalari

`KUBECONFIG` ro'yxati birlashtiriladi, qoidalar hujjatdan: bo'sh nomlar tashlanadi; o'qib bo'lmaydigan fayl xato beradi; har qiymat yoki map kaliti uchun **birinchi** o'rnatgan fayl yutadi va uni boshqa hech narsa o'zgartirmaydi. Masalan, `current-context` birinchi o'rnatgan fayldan olinadi; ikki faylda `red-user` bo'lsa, faqat birinchisidagi maydonlar ishlatiladi, ikkinchisining mos kelmaydigan maydonlari ham tashlanadi.

Context tanlash tartibi: `--context` bayrog'i, bo'lmasa birlashtirilgan fayllardagi `current-context`. Cluster va user: `--cluster` va `--user` bayroqlari, bo'lmasa context'dagilar. Server manzili va sertifikat: `--server` kabi bayroqlar, bo'lmasa kubeconfig. Autentifikatsiya texnikasi bitta user uchun faqat bitta bo'lishi kerak: ikkita ziddiyatli usul xato beradi.

### Namespace kubeconfig'da

Context'dagi `namespace` maydoni kubectl'ning default namespace'ini belgilaydi: `-n` berilmasa shu ishlatiladi (bo'lmasa `default`). `kubectl config set-context --current --namespace=l51a` shuni o'zgartiradi. Bu faqat qulaylik: bayroq (`-n`) uni istalgan paytda almashtiradi va u hech narsani taqiqlamaydi. Taqiqlash RBAC'ning vazifasi.

### kubeconfig credential

kubeconfig faylidagi sertifikat yoki token egasiga klasterda user'ning hamma huquqini beradi. `kubectl config view` credential'larni `REDACTED` bilan yashiradi, lekin fayl yashirmaydi. Hujjat ogohlantiradi: begona kubeconfig'ni ishonchsiz manbadan ishlatmang, chunki u `exec` plugin orqali kod ishga tushirishi yoki fayllarni ochishi mumkin. CI'da kubeconfig'ni maxfiy (secret) sifatida saqlang, imkoni bo'lsa qisqa muddatli token va minimal huquqli ServiceAccount ishlating.

## Misol: namespace va kubeconfig

### Real klaster: nom doirasi va tarmoq

Namespace'lar `l51a` va `l51b`. Ikkalasida ham `api` nomli Deployment va Service bor: nomlar to'qnashmaydi.

```bash
kubectl create namespace l51a; kubectl create namespace l51b
for n in l51a l51b; do kubectl -n $n create deployment api --image=nginx:alpine; kubectl -n $n expose deployment api --port=80; done
kubectl get deploy -A -l app=api
kubectl get namespace l51a --show-labels
```

```text
NAMESPACE   NAME   READY   UP-TO-DATE   AVAILABLE   AGE
l51a        api    0/1     1            0           1s
l51b        api    0/1     1            0           0s
NAME   STATUS   AGE   LABELS
l51a   Active   1s    kubernetes.io/metadata.name=l51a
```

Bir xil nomli ikkita `api` Deployment yonma-yon yashayapti. Namespace avtomatik `kubernetes.io/metadata.name` label'ini oldi. Endi `l51a`dagi pod ichidan ikki nom bilan murojaat qilamiz: o'z namespace'idagi `api` va boshqa namespace'dagi `api.l51b`.

```bash
kubectl -n l51a run probe --image=busybox:1.37 --restart=Never -- sleep 600
kubectl -n l51a exec probe -- cat /etc/resolv.conf
kubectl -n l51a exec probe -- wget -qO- -T 3 http://api.l51b | grep -o '<title>.*</title>'
```

```text
search l51a.svc.cluster.local svc.cluster.local cluster.local
nameserver 10.43.0.10
options ndots:5
<title>Welcome to nginx!</title>
```

Search ro'yxatining birinchi elementi `l51a.svc.cluster.local`: shuning uchun `api` shu namespace'dagi Service'ga aylanadi. `api.l51b` boshqa namespace'ga yetdi va javob keldi: namespace'lar orasida tarmoq to'sig'i yo'q. To'siq kerak bo'lsa NetworkPolicy (67-dars).

### Real klaster: namespace o'chirish

```bash
kubectl delete namespace l51b --wait=false
kubectl get namespace l51b
kubectl get namespace l51b -o jsonpath='{.spec.finalizers}{"\n"}'
sleep 20; kubectl get namespace l51b
```

```text
namespace "l51b" deleted
NAME   STATUS        AGE
l51b   Terminating   4s
["kubernetes"]
Error from server (NotFound): namespaces "l51b" not found
```

`l51b` darhol `Terminating`ga o'tdi va `kubernetes` finalizer'i bilan turdi, bir necha soniyadan keyin ichidagi Deployment, Service va pod'lar o'chgach namespace yo'qoldi.

### Laboratoriya: DNS va o'chirish modelda

Model xuddi shu xulq-atvorni takrorlaydi: `team-a` pod'idan `api`, `api.team-b` va to'liq nomga DNS so'rovi (har so'rov nechta qidiruv yo'liga ketishi ko'rinadi), keyin namespace o'chirish.

```ops run
const c = new ops.k8s.Cluster({ seed: 2, nodes: [{ name: "node-1" }] });
c.apply(`apiVersion: v1
kind: Namespace
metadata: { name: team-a }
---
apiVersion: v1
kind: Namespace
metadata: { name: team-b }`);
const svc = (ns: string) => `apiVersion: v1
kind: Service
metadata: { name: api, namespace: ${ns} }
spec: { selector: { app: api }, ports: [{ port: 80, targetPort: 8080 }] }`;
c.apply(svc("team-a")); c.apply(svc("team-b"));
const q = (name: string) => { const r = c.dns(name, { namespace: "team-a" }); return `${name.padEnd(30)} ${r.rcode.padEnd(8)} ${r.queries.length} so'rov  ${r.answer.join(",")}`; };
console.log(q("api"));
console.log(q("api.team-b"));
console.log(q("api.team-b.svc.cluster.local."));
console.log(q("nope"));
c.apply(`apiVersion: v1
kind: Pod
metadata: { name: p, namespace: team-a }
spec: { containers: [{ name: a, image: nginx:1.27 }] }`);
c.run(5);
c.delete("namespace", "team-a");
console.log(c.kubectl("get ns team-a", { quiet: true }));
try { c.apply(`apiVersion: v1
kind: Pod
metadata: { name: q, namespace: team-a }
spec: { containers: [{ name: a, image: nginx:1.27 }] }`); } catch (e) { console.log((e as Error).message); }
c.run(40);
console.log(c.kubectl("get ns team-a", { quiet: true }));
console.log(c.kubectl("get pods -A", { quiet: true }));
```

```text
api                            NOERROR  2 so'rov  10.43.101.46
api.team-b                     NOERROR  4 so'rov  10.43.165.193
api.team-b.svc.cluster.local.  NOERROR  2 so'rov  10.43.165.193
nope                           NXDOMAIN 8 so'rov  
NAME     STATUS        AGE
team-a   Terminating   5s
pods "q" is forbidden: unable to create new content in namespace team-a because it is being terminated
Error from server (NotFound): namespaces "team-a" not found
No resources found
```

`api` ikkita so'rovda (A va AAAA) topildi: birinchi qidiruv yo'li o'z namespace'i. `api.team-b` uchun birinchi yo'l (`api.team-b.team-a.svc...`) `NXDOMAIN` bergan, ikkinchisi topgan: shu sababli to'rtta so'rov. Nuqta bilan tugagan to'liq nom qidiruv yo'llarini o'tkazib yuboradi (ikki so'rov). Mavjud bo'lmagan nom 8 so'rov va `NXDOMAIN` beradi. O'chirilayotgan namespace'ga yangi pod yaratib bo'lmaydi va bir necha soniyadan keyin namespace pod'i bilan yo'qoladi.

### Real klaster: kubeconfig, context va cheklangan user

Endi kubeconfig. Ikki fayl yaratamiz: `prod.conf` (sertifikat bilan admin, namespace `kube-system`) va `dev.conf` (`l51a` namespace'idagi ServiceAccount token'i). Sertifikatlar fayl yo'li bilan ko'rsatiladi, shuning uchun fayl matnida secret yo'q. ServiceAccount faqat `l51a`da pod'larni o'qiy oladi (RBAC 116-darsda).

```bash
TLS=/var/lib/rancher/k3s/server/tls
kubectl -n l51a create serviceaccount dev
kubectl -n l51a create role pod-reader --verb=get,list --resource=pods
kubectl -n l51a create rolebinding dev-pods --role=pod-reader --serviceaccount=l51a:dev
TOKEN=$(kubectl -n l51a create token dev --duration=1h)
K1=/tmp/l51/prod.conf; K2=/tmp/l51/dev.conf
kubectl config set-cluster lab --server=https://127.0.0.1:6443 --certificate-authority=$TLS/server-ca.crt --kubeconfig=$K1
kubectl config set-credentials admin --client-certificate=$TLS/client-admin.crt --client-key=$TLS/client-admin.key --kubeconfig=$K1
kubectl config set-context lab-admin --cluster=lab --user=admin --namespace=kube-system --kubeconfig=$K1
kubectl config use-context lab-admin --kubeconfig=$K1
kubectl config set-cluster lab --server=https://127.0.0.1:6443 --certificate-authority=$TLS/server-ca.crt --kubeconfig=$K2
kubectl config set-credentials dev --token=$TOKEN --kubeconfig=$K2
kubectl config set-context lab-dev --cluster=lab --user=dev --namespace=l51a --kubeconfig=$K2
kubectl config use-context lab-dev --kubeconfig=$K2
kubectl config view --kubeconfig=$K2
```

```text
apiVersion: v1
clusters:
- cluster:
    certificate-authority: /var/lib/rancher/k3s/server/tls/server-ca.crt
    server: https://127.0.0.1:6443
  name: lab
contexts:
- context:
    cluster: lab
    namespace: l51a
    user: dev
  name: lab-dev
current-context: lab-dev
kind: Config
users:
- name: dev
  user:
    token: REDACTED
```

Fayl uchta ro'yxat va `current-context`dan iborat. `kubectl config view` token'ni `REDACTED` bilan yashirdi, lekin faylning o'zida token ochiq yozilgan: faylni himoyalash kerak. Endi ikkala faylni `KUBECONFIG` ro'yxati bilan birlashtiramiz:

```bash
KUBECONFIG=$K1:$K2 kubectl config get-contexts
KUBECONFIG=$K1:$K2 kubectl config current-context
KUBECONFIG=$K2:$K1 kubectl config current-context
```

```text
CURRENT   NAME        CLUSTER   AUTHINFO   NAMESPACE
*         lab-admin   lab       admin      kube-system
          lab-dev     lab       dev        l51a
lab-admin
lab-dev
```

Ikkala faylning context'lari ro'yxatda, `lab` cluster nomi ikki faylda bor, lekin bitta yozuv sifatida. `current-context` birinchi fayldan: tartibni almashtirsak, `lab-dev` bo'ladi. Endi `dev.conf` bilan ishlaymiz:

```bash
KUBECONFIG=$K2 kubectl get pods
KUBECONFIG=$K2 kubectl get pods -n kube-system
KUBECONFIG=$K2 kubectl get pods -n l51b
```

```text
NAME                  READY   STATUS    RESTARTS   AGE
api-77966c779-q8czj   1/1     Running   0          12s
probe                 1/1     Running   0          11s
Error from server (Forbidden): pods is forbidden: User "system:serviceaccount:l51a:dev" cannot list resource "pods" in API group "" in the namespace "kube-system"
Error from server (Forbidden): pods is forbidden: User "system:serviceaccount:l51a:dev" cannot list resource "pods" in API group "" in the namespace "l51b"
```

`-n` berilmasa kubectl context'dagi `l51a`ni oldi. Boshqa namespace'larda `Forbidden`: bu context'ning emas, ServiceAccount'ning RBAC huquqining natijasi. Xabar aynan kim, nimaga ruxsatsiz ekanini aytadi. Context'dagi `namespace`ni almashtirib ham bu to'siqni aylanib o'tib bo'lmaydi.

Oxirgi tajriba: context'ga yo'q user yozilsa. Bu noto'g'ri yoki qisman olingan kubeconfig'da uchraydi.

```bash
kubectl config set-cluster lab --server=https://127.0.0.1:6443 --certificate-authority=$TLS/server-ca.crt --kubeconfig=/tmp/l51/dangling.conf
kubectl config set-context broken --cluster=lab --user=ghost --kubeconfig=/tmp/l51/dangling.conf
kubectl config use-context broken --kubeconfig=/tmp/l51/dangling.conf
KUBECONFIG=/tmp/l51/dangling.conf kubectl get pods
KUBECONFIG=/tmp/l51/dangling.conf kubectl --context nope get pods
```

```text
Please enter Username: error: EOF
Error in configuration: context was not found for specified context: nope
```

`ghost` user kubeconfig'da yo'q, kubectl esa login so'raydi (`Please enter Username:`). Skriptda bu `EOF` xatosi bilan tugaydi, interaktiv terminalda esa kutib turadi. Mavjud bo'lmagan context nomi `--context` bilan berilsa aniq xato chiqadi.

### Laboratoriya: kubeconfig'ni tahlil qilish

Birlashtirish qoidasini YAML'dan o'qib ko'ramiz. Ikki fayl: `prod` (admin sertifikati) va `staging`, u yerda `prod` nomli cluster boshqa server bilan va `admin` boshqa credential bilan ham yozilgan. Birinchi fayl yutishi kerak.

```ops run
const prod = `apiVersion: v1
kind: Config
current-context: prod-admin
clusters:
- name: prod
  cluster: { server: "https://10.0.0.10:6443", certificate-authority: /etc/k8s/prod-ca.crt }
users:
- name: admin
  user: { client-certificate: /etc/k8s/admin.crt, client-key: /etc/k8s/admin.key }
contexts:
- name: prod-admin
  context: { cluster: prod, user: admin, namespace: kube-system }
- name: prod-ci
  context: { cluster: prod, user: ci }
`;
const staging = `apiVersion: v1
kind: Config
current-context: staging-dev
clusters:
- name: staging
  cluster: { server: "https://10.0.1.10:6443" }
- name: prod
  cluster: { server: "https://other.example:6443" }
users:
- name: admin
  user: { token: from-staging-file }
contexts:
- name: staging-dev
  context: { cluster: staging, user: admin, namespace: tracker }
`;
const files: any[] = [prod, staging].map((t) => ops.yaml.parse(t));
const merged: any = { clusters: [], users: [], contexts: [], "current-context": "" };
for (const f of files) {
  for (const k of ["clusters", "users", "contexts"]) for (const e of f[k] ?? []) if (!merged[k].some((x: any) => x.name === e.name)) merged[k].push(e);
  if (!merged["current-context"] && f["current-context"]) merged["current-context"] = f["current-context"];
}
ops.table(merged.contexts.map((c: any) => ({
  context: c.name,
  cluster: c.context.cluster,
  server: merged.clusters.find((x: any) => x.name === c.context.cluster)?.cluster.server,
  user: c.context.user,
  userBor: merged.users.some((u: any) => u.name === c.context.user),
  namespace: c.context.namespace ?? "(default)",
})));
console.log("current-context:", merged["current-context"]);
console.log("admin credential:", Object.keys(merged.users.find((u: any) => u.name === "admin").user).join(","));
```

```text
 context     | cluster | server                 | user  | userBor | namespace
-------------+---------+------------------------+-------+---------+-------------
 prod-admin  | prod    | https://10.0.0.10:6443 | admin | true    | kube-system
 prod-ci     | prod    | https://10.0.0.10:6443 | ci    | false   | (default)
 staging-dev | staging | https://10.0.1.10:6443 | admin | true    | tracker
current-context: prod-admin
admin credential: client-certificate,client-key
```

`prod` cluster'ining `staging` faylidagi boshqa manzili tashlandi, `admin` esa sertifikat bilan qoldi, token qo'shilmadi: birinchi fayl to'liq yutdi. `staging-dev` context'i birlashmadan keyin ham o'z user'i (`admin`) uchun birinchi fayldagi sertifikatni ishlatadi, staging faylining tokenini emas. Bu kutilmagan natija: `staging-dev` aslida productionning admin sertifikati bilan ishlaydi. Shu sababli bir xil nomli user va cluster'larni turli fayllarda ishlatmang. `prod-ci` ning `ci` user'i hech qayerda yo'q (`userBor: false`): real kubectl bunday context'da login so'raydi.

### Mashq: context'ni aniqlash

Starter oxirgi faylni yutuvchi qiladi va `--context`ni e'tiborsiz qoldiradi.

```ops run
type Kube = {
  "current-context"?: string;
  clusters?: { name: string; cluster: { server: string } }[];
  users?: { name: string; user: Record<string, string> }[];
  contexts?: { name: string; context: { cluster: string; user?: string; namespace?: string } }[];
};

function resolve(files: Kube[], opts: { context?: string } = {}):
  { context: string; server: string; user: string | null; namespace: string } | { error: string } {
  const clusters = new Map<string, string>();
  const contexts = new Map<string, { cluster: string; user?: string; namespace?: string }>();
  let current = "";
  for (const f of files) {
    // TODO: birinchi fayl yutishi kerak
    for (const c of f.clusters ?? []) clusters.set(c.name, c.cluster.server);
    for (const c of f.contexts ?? []) contexts.set(c.name, c.context);
    if (f["current-context"]) current = f["current-context"];
  }
  // TODO: opts.context ustuvor
  const ctx = contexts.get(current);
  if (!ctx) return { error: `context was not found for specified context: ${current}` };
  return { context: current, server: clusters.get(ctx.cluster)!, user: ctx.user ?? null, namespace: ctx.namespace ?? "default" };
}

const a: Kube = { "current-context": "prod", clusters: [{ name: "c", cluster: { server: "https://a" } }], contexts: [{ name: "prod", context: { cluster: "c", user: "admin", namespace: "kube-system" } }] };
const b: Kube = { "current-context": "dev", clusters: [{ name: "c", cluster: { server: "https://b" } }], contexts: [{ name: "dev", context: { cluster: "c" } }] };
console.log(JSON.stringify(resolve([a, b])));
```

```ops test
const A: Kube = { "current-context": "prod", clusters: [{ name: "c", cluster: { server: "https://a" } }], contexts: [{ name: "prod", context: { cluster: "c", user: "admin", namespace: "kube-system" } }] };
const B: Kube = { "current-context": "dev", clusters: [{ name: "c", cluster: { server: "https://b" } }, { name: "d", cluster: { server: "https://d" } }], contexts: [{ name: "dev", context: { cluster: "d" } }, { name: "prod", context: { cluster: "d", namespace: "x" } }] };
check("current-context birinchi o'rnatgan fayldan", () => (resolve([A, B]) as any).context === "prod");
check("bir xil nomli cluster: birinchi fayldagi server", () => (resolve([A, B]) as any).server === "https://a");
check("bir xil nomli context to'liq birinchisidan (namespace aralashmaydi)", () => (resolve([A, B]) as any).namespace === "kube-system");
check("--context current-context'dan ustun", () => {
  const r = resolve([B, A], { context: "prod" }) as any;
  return r.context === "prod" && r.server === "https://d" && r.namespace === "x";
});
check("--context bilan boshqa context tanlanadi", () => {
  const r = resolve([A, B], { context: "dev" }) as any;
  return r.context === "dev" && r.server === "https://d" && r.user === null && r.namespace === "default";
});
check("fayl tartibi almashsa natija almashadi", () => (resolve([B, A]) as any).context === "dev");
check("mavjud bo'lmagan context uchun aniq xato", () => (resolve([A, B], { context: "nope" }) as any).error === "context was not found for specified context: nope");
```

## Qachon qo'llamaslik kerak

- **Namespace'ni xavfsizlik chegarasi deb o'ylamang.** Real klasterda `l51a`dagi pod `l51b`dagi Service'ga yetdi. Ishonchsiz yuklar (turli mijozlar) uchun NetworkPolicy, RBAC, ResourceQuota, Pod Security Standards va ehtiyotkorlik bilan alohida klaster kerak.
- **Har kichik narsaga namespace ochmang.** Hujjat kichik jamoalar uchun namespace'larni majburiy emas deydi. Bir ilovaning versiyalarini ajratish uchun label'lar yetadi. Juda ko'p namespace RBAC, quota va monitoringni murakkablashtiradi.
- **Namespace nomi orqali muhitni ajratish bilan chegaralanmang.** `staging` va `production` namespace'lari bitta klasterda bitta control plane, bitta node'lar va bitta o'chish nuqtasiga ega: node muammosi ikkalasiga ta'sir qiladi. Production'ni alohida klasterda ushlash ko'p jamoalarda odatiy yo'l.
- **kubeconfig'ni umumiy admin fayl sifatida tarqatmang.** Admin sertifikati bilan fayl yuborish klasterni topshirish demak. Har odam va CI uchun alohida user yoki ServiceAccount va minimal rol (116-dars).
- **Context'dagi `namespace`ga tayanib himoyalanmang.** U faqat default. `-n` yoki `--all-namespaces` bilan almashtiriladi.
- **`KUBECONFIG` bilan bir nechta faylni nom to'qnashuvi bilan birlashtirmang.** Yuqorida ko'rilgan holat: `staging-dev` productionning sertifikatini ishlatadi. Har fayl ichida user va cluster nomlarini noyob qiling (`prod-admin`, `staging-dev`).

## Production'da

- Noto'g'ri klasterga buyruq yuborishdan saqlaning: `kubectl config current-context` ni buyruqdan oldin tekshiring, prompt'da context va namespace'ni ko'rsating, xavfli buyruqlarda `--context` ni aniq yozing. Production kubeconfig'ini alohida faylda saqlang va faqat kerak bo'lganda `KUBECONFIG` bilan ulang.
- `kubectl config view --minify` joriy context'ning cluster, user va namespace'ini ko'rsatadi. `kubectl auth whoami` serverning sizni kim deb bilishini, `kubectl auth can-i list pods -n <ns>` esa ruxsatni ko'rsatadi.
- CI uchun kubeconfig'ni secret'da saqlang, qisqa muddatli token (`kubectl create token --duration`) yoki bulut provayderining `exec` plugin'idan foydalaning. Fayl log'larga chiqmasin: `kubectl config view` credential'larni yashiradi, lekin `--raw` ularni ochadi.
- Namespace'ga ResourceQuota va LimitRange, RBAC va NetworkPolicy'ni birga qo'ying: faqat namespace yaratish hech narsani izolyatsiya qilmaydi. Namespace'larga jamoa va muhit label'larini qo'ying (`team=billing`, `env=staging`) va xarajat yoki quota hisoboti uchun shu label'lardan foydalaning.
- `Terminating`da qotib qolgan namespace uchun avval ichidagi obyektlarni tekshiring (`kubectl get all -n <ns>`, `kubectl api-resources --verbs=list --namespaced -o name`), keyin ularning finalizer'larini va controller'larini, keyin namespace'ning o'zini. Finalizer'ni qo'lda olib tashlash oxirgi chora: u tashqi resurslarni (disk, load balancer) yetim qoldirishi mumkin.
- Tizim namespace'lariga (`kube-system`) o'z ilovalaringizni qo'ymang va `kube-` prefiksi bilan namespace yaratmang.

## Xulosa

- Namespace nom doirasi va resurslarni (quota, RBAC) bo'lish birligi: bir xil nom turli namespace'larda yashaydi, lekin tarmoq to'sig'i yo'q: `api.team-b` boshqa namespace'dagi Service'ga yetadi.
- Obyektlar namespace'li (Pod, Deployment, Service, ConfigMap; real klasterda 47 tur) yoki klaster darajasida (Node, PersistentVolume, Namespace, StorageClass; 40 tur) bo'ladi.
- Namespace o'chirilganda `Terminating`ga o'tadi va `kubernetes` finalizer'i ichidagi hamma obyekt tozalangach olib tashlanadi; qotib qolishi odatda ichidagi obyektning finalizer'i sababli.
- kubeconfig: cluster, user va context ro'yxatlari va `current-context`. `KUBECONFIG` ro'yxatida birinchi fayl yutadi va yozuvlar maydonma-maydon aralashmaydi; tanlash tartibi `--context`, keyin `current-context`.
- Context'dagi `namespace` default tanlov, xavfsizlik chegarasi emas: ruxsatni RBAC beradi. kubeconfig faylining o'zi credential, uni secret kabi saqlang.
