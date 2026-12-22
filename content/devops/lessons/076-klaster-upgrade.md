---
n: 76
slug: klaster-upgrade
title: "Klasterni yangilash: version skew, cordon va drain"
summary: "Klaster versiyasini yangilash: version skew siyosati (kubelet apiserver'dan yangi bo'lmaydi va 3 minor'gacha eski bo'lishi mumkin, kubectl +-1, HA apiserver'lar orasida 1 minor), minor versiyani o'tkazib bo'lmasligi, yangilash tartibi (primary control plane, qolgan control plane'lar, so'ng worker'lar), cordon va drain bilan node'ni bo'shatish, eviction API va PodDisruptionBudget (429 va qayta urinish), `unhealthyPodEvictionPolicy: AlwaysAllow`, deprecated API'larni oldindan topish, etcd zaxira nusxasi, rollback imkoniyati yo'qligi. Laboratoriyada drain bilan rolling node upgrade: PDB bilan, PDB'siz va hammasini bloklaydigan PDB bilan. Real k3s'da: `kubectl version`, PDB'dagi eviction 429 va ruxsatdan keyingi muvaffaqiyatli eviction."
duration: 60
sources:
  - id: k8s-version-skew
    note: "Komponentlar orasidagi qo'llab-quvvatlanadigan versiya farqi, yangilash tartibi, kubelet drain talabi"
  - id: k8s-drain
    note: "kubectl drain: cordon, eviction API, PDB hurmat qilinishi, tavsiya etilgan AlwaysAllow siyosati"
  - id: kubeadm-upgrade
    note: "kubeadm upgrade plan/apply/node, control plane'dan keyin worker'lar, minor versiyani o'tkazib bo'lmaydi, konteynerlar qayta ishga tushadi"
  - id: k8s-releases
    note: "Versiya raqamlash (minor, patch) va qo'llab-quvvatlanadigan versiyalar oynasi"
quiz:
  - q: "kube-apiserver 1.36 versiyada. Qaysi kubelet versiyalari qo'llab-quvvatlanadi?"
    options:
      - "Faqat 1.36: kubelet va apiserver minor versiyasi aynan bir xil bo'lishi shart"
      - "1.33 dan 1.36 gacha: apiserver'dan yangi emas, ko'pi bilan 3 minor eski"
      - "1.35 dan 1.37 gacha: farq ikkala tomonga ham bir minor bo'lishi mumkin"
      - "Istalgan versiya: kubelet apiserver'dan mustaqil yangilanadi va skew yo'q"
    answer: 1
    explain: "Kubelet kube-apiserver'dan yangi bo'lmasligi va 3 minor'gacha eski bo'lishi mumkin (1.25 dan boshlab). Shuning uchun 1.36 apiserver bilan 1.36, 1.35, 1.34 va 1.33 kubelet qo'llab-quvvatlanadi. 1.37 kubelet apiserver'dan yangi, bu qo'llab-quvvatlanmaydi."
  - q: "Klaster 1.34 da. Maqsad 1.36. Qanday yo'l to'g'ri?"
    options:
      - "`kubeadm upgrade apply v1.36.0` ni bajarish: kubeadm oraliq versiyani o'zi o'tadi"
      - "Avval worker'larni 1.36 ga, keyin control plane'ni 1.35 orqali 1.36 ga ko'tarish"
      - "Control plane'ni avval 1.35 ga, keyin 1.36 ga ko'tarish, skew'ga rioya qilib"
      - "Control plane'ni o'chirib, 1.36 da yangisini ko'tarish, chunki yangilash yo'q"
    answer: 2
    explain: "kubeadm upgrade minor versiyani o'tkazib yuborishni qo'llab-quvvatlamaydi: 1.34 dan 1.35 ga, keyin 1.36 ga. Worker'larni control plane'dan oldin yangilash kubelet apiserver'dan yangi bo'lishiga olib keladi, bu qoida bilan taqiqlangan."
  - q: "`kubectl drain` PDB bilan himoyalangan pod'ni evict qila olmadi. Nima bo'ladi?"
    options:
      - "Eviction 429 qaytadi, drain qayta urinadi va pod PDB ruxsat berishini kutadi"
      - "Drain bir necha urinishdan keyin PDB'ni chetlab, pod'ni majburan o'chiradi"
      - "Drain xatosiz muvaffaqiyatli tugaydi, himoyalangan pod esa node'da qoladi"
      - "API server node'ni bo'shatish uchun shu PDB obyektini o'zi o'chirib tashlaydi"
    answer: 0
    explain: "Drain eviction API orqali ishlaydi va PDB'ni hurmat qiladi. Ruxsat bo'lmasa eviction 429 (TooManyRequests) bilan qaytadi, kubectl 'Cannot evict pod as it would violate the pod's disruption budget.' deb yozib, qayta urinadi. Real k3s'da aynan shu xato chiqdi."
  - q: "Deployment 3 replica, PDB `minAvailable: 3`. Node'ni drain qilmoqchisiz. Natija?"
    options:
      - "Drain muvaffaqiyatli tugaydi: replica'lar avval boshqa node'da ochilib, keyin ko'chadi"
      - "ALLOWED DISRUPTIONS = 0: eviction bloklanadi va drain tugamay, to'xtab qoladi"
      - "Drain ishlaydi, chunki PDB ixtiyoriy emas, balki kutilmagan uzilishlarni cheklaydi"
      - "Deployment drain'ni sezib vaqtincha 4 replica'ga o'tadi va eviction davom etadi"
    answer: 1
    explain: "minAvailable replica'lar soniga teng bo'lsa, bitta ham ixtiyoriy uzilishga yo'l qolmaydi: ALLOWED DISRUPTIONS 0. Drain eviction'lari 429 oladi va node'ni bo'shatib bo'lmaydi. Yechim: PDB'ni maxUnavailable: 1 ga yumshatish yoki replica sonini oshirish."
  - q: "`cordon` va `drain` farqi nima?"
    options:
      - "cordon yangi pod joylashni to'xtatadi; drain esa mavjud pod'larni ham ko'chiradi"
      - "Farqi yo'q: ikkalasi ham node'ni yopib, undagi pod'larni darhol o'chiradi"
      - "cordon mavjud pod'larni evict qiladi, drain esa node'ni belgilab qo'yadi xolos"
      - "cordon control plane node'lari uchun, drain esa worker node'lar uchun ishlatiladi"
    answer: 0
    explain: "cordon: node'ga unschedulable belgisi qo'yiladi, scheduler unga yangi pod joylamaydi, ishlab turganlar tegilmaydi. drain: avval cordon, keyin mavjud pod'larni (DaemonSet va mirror pod'lardan tashqari) eviction API bilan chiqarish. Yangilashdan keyin `uncordon` kerak."
  - q: "Node'dagi kubelet minor versiyaga yangilanadi. Nega avval drain qilinadi?"
    options:
      - "Drain jarayonida yangi kubelet binary'si node'ga yuklab olinadi va o'rnatiladi"
      - "Drain qilinmagan node'da yangilangan kubelet xizmati umuman ishga tushmaydi"
      - "Drain node'ning eskirgan sertifikatlarini yangilash uchun talab qilinadi"
      - "Joyida minor yangilash qo'llanmaydi, konteynerlar ham qayta ishga tushadi"
    answer: 3
    explain: "Hujjat: minor versiya kubelet'ni joyida yangilash qo'llab-quvvatlanmaydi, yangilashdan oldin node'ni drain qiling. kubeadm hujjati ham yangilashdan keyin konteyner spec hash o'zgargani uchun hamma konteynerlar qayta ishga tushishini yozadi."
  - q: "PDB uchun nima uchun `unhealthyPodEvictionPolicy: AlwaysAllow` tavsiya qilinadi?"
    options:
      - "Sog'lom pod'larni ham PDB hisobiga olmasdan istalgan paytda evict qilish uchun"
      - "Unhealthy pod paydo bo'lishi bilan PDB'ni butunlay o'chirib, drain'ni ochish uchun"
      - "Crash qilayotgan pod'lar node drain'ini to'sib qo'ymasligi uchun kerak"
      - "Eviction so'rovlarini parallel yuborib, drain tezligini ikki baravar oshirish uchun"
    answer: 2
    explain: "Default (IfHealthyBudget) bo'yicha ishlamayotgan pod'lar budget yetarli bo'lmasa evict qilinmaydi va crash qilayotgan pod drain'ni to'sib qo'yishi mumkin. AlwaysAllow bilan unhealthy pod'lar PDB'ga qaramay evict qilinadi; k8s-drain hujjati bu siyosatni tavsiya qiladi."
task:
  title: "Version skew tekshiruvchisi"
  prompt: |
    `skewViolations(c)` funksiyasini yozing: klaster komponentlarining versiyalari qo'llab-quvvatlanadigan skew ichidami, tekshiradi va buzilishlar ro'yxatini qaytaradi.

    - `apiservers` - HA'dagi apiserver versiyalari (ular orasida farq <= 1 minor, aks holda `"apiserver skew"`).
    - "Yangi emas" tekshiruvi eng **eski** apiserver'ga nisbatan, "juda eski emas" tekshiruvi eng **yangi** apiserver'ga nisbatan.
    - `controllers` (controller-manager va scheduler): eng eski apiserver'dan yangi emas, eng yangidan <= 1 minor eski. Buzilish: `"controller <versiya>"`.
    - `kubelets`: eng eski apiserver'dan yangi emas, eng yangidan <= 3 minor eski. Buzilish: `"kubelet <versiya>"`.
    - `kubectl`: har bir apiserver'dan +-1 minor. Buzilish: `"kubectl <versiya>"`.
    - Tartib: apiserver, controllers, kubelets, kubectl; har guruhda kirish tartibida.

    Starter faqat birinchi apiserver bilan kubelet "yangi emas" qoidasini tekshiradi.
  lang: ts
  starter: |
    type Cluster = { apiservers: string[]; controllers: string[]; kubelets: string[]; kubectl: string };
    const minor = (v: string) => Number(v.split(".")[1]);

    // Version skew qoidalari bo'yicha buzilishlar ro'yxati. Format: "apiserver skew", "controller 1.34", "kubelet 1.32", "kubectl 1.38"
    function skewViolations(c: Cluster): string[] {
      // TODO: HA'da bir nechta apiserver bor: "yangi emas" tekshiruvi eng ESKI apiserver'ga, "eskirib ketmagan" tekshiruvi eng YANGI apiserver'ga nisbatan.
      //       apiserver'lar orasida <= 1 minor; controller-manager/scheduler: eng eskidan yangi emas, eng yangidan <= 1 eski;
      //       kubelet: eng eskidan yangi emas, eng yangidan <= 3 eski; kubectl: har apiserver'dan +-1.
      const api = minor(c.apiservers[0]);
      const out: string[] = [];
      for (const v of c.kubelets) if (minor(v) > api) out.push(`kubelet ${v}`);
      return out;
    }

    console.log("toza:", skewViolations({ apiservers: ["1.36.2"], controllers: ["1.36.2"], kubelets: ["1.36.2", "1.33.9"], kubectl: "1.36.2" }));
    console.log("kubelet 1.32:", skewViolations({ apiservers: ["1.36.2"], controllers: ["1.36.2"], kubelets: ["1.32.4"], kubectl: "1.36.2" }));
  solution: |
    type Cluster = { apiservers: string[]; controllers: string[]; kubelets: string[]; kubectl: string };
    const minor = (v: string) => Number(v.split(".")[1]);

    // Version skew qoidalari bo'yicha buzilishlar ro'yxati. Format: "apiserver skew", "controller 1.34", "kubelet 1.32", "kubectl 1.38"
    function skewViolations(c: Cluster): string[] {
      const api = c.apiservers.map(minor);
      const lo = Math.min(...api);   // eng eski apiserver: undan yangi komponent bo'lmasligi kerak
      const hi = Math.max(...api);   // eng yangi apiserver: undan juda eski komponent bo'lmasligi kerak
      const out: string[] = [];
      if (hi - lo > 1) out.push("apiserver skew");
      for (const v of c.controllers) if (minor(v) > lo || minor(v) < hi - 1) out.push(`controller ${v}`);
      for (const v of c.kubelets) if (minor(v) > lo || minor(v) < hi - 3) out.push(`kubelet ${v}`);
      if (Math.abs(minor(c.kubectl) - lo) > 1 || Math.abs(minor(c.kubectl) - hi) > 1) out.push(`kubectl ${c.kubectl}`);
      return out;
    }

    console.log("toza:", skewViolations({ apiservers: ["1.36.2"], controllers: ["1.36.2"], kubelets: ["1.36.2", "1.33.9"], kubectl: "1.36.2" }));
    console.log("kubelet 1.32:", skewViolations({ apiservers: ["1.36.2"], controllers: ["1.36.2"], kubelets: ["1.32.4"], kubectl: "1.36.2" }));
  solutionNotes: |
    - HA'da apiserver'lar bir vaqtda turli versiyada bo'ladi (yangilash paytida): komponent ikkala chegaraga mos kelishi kerak, shuning uchun bir tomondan eng eskisi, boshqa tomondan eng yangisi olinadi. Bu hujjatdagi "skew HA'da ruxsat etilgan versiyalarni toraytiradi" jumlasi.
    - Faqat minor raqami solishtiriladi; patch versiyalar (1.36.2 va 1.36.9) skew siyosatiga ta'sir qilmaydi.
    - Haqiqiy qoidalarda kubelet < 1.25 uchun chegara 2 minor, bu yerda soddalashtirildi. kube-proxy ham shu qoidalarga bo'ysunadi (kubelet'dan +-3), bu yerda tekshirilmagan.
    - Real tekshiruv: `kubectl version` va `kubectl get nodes` (VERSION ustuni) kubelet'larning haqiqiy versiyalarini ko'rsatadi; bu funksiya shu ro'yxatni tekshiradigan skript uchun asos bo'ladi.
  checklist:
    - "apiserver'lar orasidagi farq <= 1 minor"
    - "Komponent eng eski apiserver'dan yangi emas"
    - "Komponent eng yangi apiserver'dan chegaradan ko'p eski emas (controller 1, kubelet 3)"
    - "kubectl har ikkala chekka apiserver'dan +-1"
---

## Muammo

Jamoa klasterni 1.34 da ushlab turibdi, chunki "ishlayapti, tegmaymiz". Bir kuni xavfsizlik guruhi yozadi: 1.34 qo'llab-quvvatlash oynasidan chiqdi, 1.36 ga o'tish kerak. Birinchi reja shunday: `kubeadm upgrade apply v1.36.0`, keyin hamma node'larni bir yo'la. Natija: kubeadm minor versiyani o'tkazib yuborishni rad etadi. Ikkinchi urinishda control plane 1.35 ga ko'tarildi, worker'lar esa tegilmay qoldi, ammo kimdir ular "kerak emas" deb kubelet'ni 1.35 ga oldindan yangilab qo'ydi: kubelet apiserver'dan yangi bo'lib qoldi va qo'llab-quvvatlanmaydigan holat paydo bo'ldi. Uchinchi urinishda `kubectl drain` birinchi node'da qotib qoldi: PDB hamma replica'lar ishlab turishini talab qilardi va bitta ham pod evict qilinmadi. Nihoyat yangilash tugaganda ma'lum bo'ldi: bitta eski manifest `v1beta1` API'sidan foydalangan, u yangi versiyada olib tashlangan, deploy pipeline to'xtadi.

Hammasi bir xil sabab: yangilash tartibli jarayon, uning o'z qoidalari bor. Bu darsda version skew siyosatini (qaysi komponent qaysi versiyada bo'lishi mumkin), yangilash tartibini, `cordon` va `drain` mexanikasini, PDB bilan o'zaro ta'sirini va yangilashdan oldingi tekshiruvlarni ko'rib chiqamiz. Laboratoriyada drain bilan rolling node upgrade'ni uch xil PDB bilan sinaymiz, real k3s'da esa PDB'dagi eviction 429 xatosini ko'ramiz.

## Asosiy g'oya

### Versiya raqami va qo'llab-quvvatlash

Kubernetes versiyasi `1.36.2` shaklida: `1` major, `36` minor, `2` patch. Yangi minor yangi imkoniyatlar va API o'zgarishlari bilan chiqadi, patch esa xatolar va xavfsizlik tuzatishlari uchun. Loyiha faqat so'nggi uchta minor versiyani qo'llab-quvvatlaydi: ya'ni eng yangisi 1.37 bo'lsa, 1.37, 1.36 va 1.35. Eski minor'da qolgan klaster xavfsizlik tuzatishlarini olmaydi. Shuning uchun yangilash bir martalik loyiha emas, muntazam ish: yiliga bir necha marta bir minor yuqoriga.

### Version skew: kim kimdan yangi bo'la oladi

Yangilash paytida komponentlar bir muddat turli versiyada bo'ladi. Skew siyosati qaysi farq ruxsat etilganini belgilaydi. Hujjat bo'yicha, `kube-apiserver` markaz: boshqalar unga nisbatan o'lchanadi.

| Komponent | Qoida |
|---|---|
| kube-apiserver (HA) | nusxalar orasida 1 minor gacha farq |
| kubelet | apiserver'dan yangi emas, 3 minor gacha eski (1.25 dan boshlab) |
| kube-proxy | apiserver'dan yangi emas, 3 minor gacha eski, o'zi turgan kubelet'dan +-3 |
| controller-manager, scheduler, cloud-controller-manager | apiserver'dan yangi emas, 1 minor gacha eski |
| kubectl | apiserver'dan +-1 minor |

HA klasterda apiserver'lar yangilanish paytida turli versiyada bo'ladi, bu esa boshqalarga ruxsat etilgan oynani **toraytiradi**. Hujjat misoli: apiserver nusxalari 1.36 va 1.35 bo'lsa, kubelet 1.35, 1.34 va 1.33 mumkin (1.32 eski, 1.36 esa 1.35 nusxadan yangi). Qoida oddiy: "yangi emas" tekshiruvi eng eski apiserver'ga, "juda eski emas" tekshiruvi eng yangisiga nisbatan.

Bundan ikki amaliy xulosa. Birinchi: kubelet'lar apiserver'dan orqada qolishi mumkin, shuning uchun worker'larni darhol yangilash shart emas (hujjat: kubelet'larni apiserver bilan bir xil versiyaga ko'tarish ixtiyoriy). Ikkinchi: hujjat ogohlantiradi, doimo apiserver'dan 3 minor orqada turgan kubelet'lar keyingi control plane yangilashidan oldin majburan yangilanishi kerak, aks holda 4 minor farq bo'ladi.

### Yangilash tartibi

Skew qoidalari tartibni belgilaydi: orqada qolgan komponent yangi komponentga ulana oladi, teskarisi emas. Shuning uchun:

1. Birinchi (primary) control plane node'i: apiserver, controller-manager, scheduler, etcd (kubeadm'da `kubeadm upgrade apply`).
2. Qolgan control plane node'lari, ketma-ket, bittadan (`kubeadm upgrade node`).
3. Worker node'lar (kubelet, kube-proxy): bittadan yoki kichik partiyalarda, har biri drain qilinib.

Minor versiyani **o'tkazib bo'lmaydi**: 1.34 dan 1.36 ga borish uchun avval 1.35, keyin 1.36 (kubeadm hujjati: faqat bir minor yuqoriga yoki bir minor ichida patch'lar). Worker'lar esa skew oynasi ruxsat bergancha orqada qolishi mumkin: 1.34 -> 1.37 gacha control plane'ni ketma-ket yangilab, kubelet'larni 1.34 da qoldirsa bo'ladi, lekin 1.38 ga o'tishdan oldin ularni yangilash shart.

```mermaid
flowchart TB
  B["Tayyorgarlik: release notes, deprecated API, etcd snapshot, PDB'lar"] --> P["Primary control plane: kubeadm upgrade plan va apply"]
  P --> C["Qolgan control plane'lar: kubeadm upgrade node, bittadan"]
  C --> W["Worker: cordon + drain"]
  W --> K["kubelet va paketlarni yangilash, kubelet restart"]
  K --> U["uncordon"]
  U --> N{"Yana node bormi?"}
  N -- "ha" --> W
  N -- "yo'q" --> V["Tekshiruv: kubectl get nodes, workload'lar, metrikalar"]
```

### Cordon va drain

`kubectl cordon <node>` node'ni **unschedulable** qiladi: `spec.unschedulable: true`, scheduler unga yangi pod joylamaydi. Ishlab turgan pod'lar joyida qoladi. `kubectl drain <node>` avval cordon qiladi, so'ng node'dagi pod'larni **eviction API** orqali chiqaradi (DaemonSet pod'lari uchun `--ignore-daemonsets` kerak, mirror pod'lar tegilmaydi). Pod'lar ReplicaSet yoki StatefulSet tomonidan boshqa node'larda qayta yaratiladi (52-60-darslar). Yangilashdan keyin `kubectl uncordon <node>` node'ni yana scheduler'ga ochadi.

Eviction oddiy delete emas: u PDB'ni (58-dars) tekshiradi. PDB ruxsat bermasa (`ALLOWED DISRUPTIONS: 0`), eviction API **429 Too Many Requests** qaytaradi va `kubectl drain` "Cannot evict pod as it would violate the pod's disruption budget." deb yozib, qayta urinadi. Drain shu tariqa qotib qolishi mumkin: bu xato emas, PDB o'z ishini qilayapti. Pod'ni evict qilingandan keyin 55-darsdagi graceful shutdown ishlaydi: SIGTERM, `preStop`, `terminationGracePeriodSeconds`.

Hujjat tavsiyasi: PDB'da `unhealthyPodEvictionPolicy: AlwaysAllow` qo'ying. Default (`IfHealthyBudget`) bilan tayyor bo'lmagan (crash qilayotgan, readiness'dan o'tmayotgan) pod'lar budget yetarli bo'lmasa evict qilinmaydi va bitta buzuq pod butun node'ni drain qilishga to'sqinlik qilishi mumkin. `AlwaysAllow` bilan unhealthy pod'lar evict qilinadi: bu qaytarib bo'lmaydigan yo'qotish emas, chunki ular allaqachon xizmat qilmayapti.

### Kubelet yangilanganda nima bo'ladi

Minor versiya kubelet'ni joyida yangilash qo'llab-quvvatlanmaydi: avval node'ni drain qiling. Sabab: kubeadm hujjati yozganidek, kubelet yangilanganda **barcha konteynerlar qayta ishga tushadi**, chunki konteyner spec hash qiymati o'zgaradi. Drain qilinmagan node'da bu har bir pod'ning birdaniga restart bo'lishi (55-dars graceful shutdown'siz). Shuning uchun drain, yangilash, uncordon aylanasi bitta node uchun.

## Chuqurroq: tekshiruvlar, rollback va PDB bilan o'zaro ta'sir

### Yangilashdan oldingi tekshiruvlar

1. **Release notes va deprecation.** Har minor'da API'lar olib tashlanishi mumkin (`v1beta1` kabi). Klasterdagi manifestlar va controller'lar shu API'larni chaqirayotganini apiserver metrikasi ko'rsatadi: `apiserver_requested_deprecated_apis` (pastda real klasterdan) va audit log. Metrikada `removed_release` yorlig'i qaysi versiyada olib tashlanishini aytadi. Faqat klaster emas, Helm chart'lar va CI'dagi manifestlar ham tekshiriladi (77-78-darslar).
2. **Webhook'lar va CRD'lar.** Hujjat apiserver'ni yangilashdan oldin admission webhook'lar yangi API versiyalarini boshqara olishini tekshirishni talab qiladi: eskirgan webhook yangi apiserver yuborgan so'rovni rad etib, butun klasterni to'sib qo'yishi mumkin.
3. **etcd zaxira nusxasi.** `kubeadm upgrade` workload'larga tegmaydi, lekin hujjat zaxira nusxani har doim tavsiya qiladi. kubeadm o'zi ham yangilanishda `/etc/kubernetes/tmp` ga etcd va manifest zaxiralarini yozadi, lekin bu avtomatik rollback uchun, sizning snapshot'ingiz o'rnini bosmaydi (75-dars).
4. **PDB va replica'lar.** Har muhim workload'da PDB ruxsat bergan disruption soni kamida 1 bo'lishi kerak va replica'lar kamida 2.
5. **Sig'im.** Node drain qilinganda uning pod'lari qolgan node'larga sig'ishi kerak (56-57-darslar), aks holda pod'lar Pending. N+1 node sig'imi yoki vaqtincha qo'shimcha node (73-dars).

### Rollback haqida to'g'ri gap

Minor yangilashni "orqaga qaytarish" oddiy buyruq emas: apiserver etcd'ga yangi versiya sxemasida yozgan bo'lishi mumkin va eski versiya buni o'qiy olmasligi mumkin. Real rollback strategiyasi: etcd snapshot'dan tiklash yoki yangi klaster ko'tarib workload'larni ko'chirish (blue-green klaster). Shuning uchun yangilash avval staging'da sinaladi va patch'lar bilan kichik qadamlar afzal. kubeadm ham yangilash muvaffaqiyatsiz bo'lsa, o'z zaxirasidan avtomatik rollback urinadi, lekin kafolatlamaydi.

### Drain, PDB va zona: uchrashadigan to'siqlar

- `minAvailable: <replica soni>` yoki `maxUnavailable: 0`: eviction hech qachon ruxsat olmaydi, yangilash qotadi.
- Bitta replica'li Deployment: PDB `minAvailable: 1` bo'lsa drain bloklanadi; PDB'siz esa pod evict qilinadi va servis qisqa muddat to'xtaydi. Haqiqiy yechim: kamida 2 replica.
- Local storage (`emptyDir`) va "boshqarilmaydigan" yalang pod'lar: drain ularni rad etadi, flaglar (`--delete-emptydir-data`, `--force`) ma'lumot yo'qotishini bilib ishlating.
- Zona spread (75-dars) va drain: DoNotSchedule bilan pod'lar boshqa zonaga ko'cha olmasa Pending bo'ladi. Drain qilinayotgan node'dagi pod uchun joy bormi, oldindan tekshiring.
- Stateful servislar (59-dars): PDB va pod'larni bittadan almashtirish tartibi, disk zonaga bog'langan (68-dars).

## Misol: drain bilan rolling node upgrade

### Laboratoriya: uch xil PDB bilan uchta node'ni yangilash

Model: uch node (zonalar a, b, c), `ingest-api` 6 replica, 150 rps, `preStop` 3 s. Har node uchun: `drain`, 20 s (kubelet yangilanishini ifodalaydi, modelda versiya yo'q), `uncordon`, 40 s kutish. Uch holat: PDB `maxUnavailable: 1`, PDB yo'q, PDB `minAvailable: 6` (replica soniga teng, hech narsaga ruxsat yo'q). Natijalar modelda; real tizimda pod joylashuvi va vaqtlar boshqacha bo'ladi.

```ops run
const mk = (pdb: string) => {
  const c = new ops.k8s.Cluster({ seed: 7, version: "v1.36.4", nodes: [{ name: "n1", zone: "a" }, { name: "n2", zone: "b" }, { name: "n3", zone: "c" }] });
  c.app("ingest-api:1.0", { startup: 3, cpuPerRps: 4, cpuBase: 5, shutdown: 1 });
  c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api }
spec:
  replicas: 6
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec:
      containers:
      - name: api
        image: ingest-api:1.0
        readinessProbe: { tcpSocket: { port: 8080 }, periodSeconds: 1 }
        lifecycle: { preStop: { sleep: { seconds: 3 } } }
        resources: { requests: { cpu: 200m, memory: 128Mi } }
---
apiVersion: v1
kind: Service
metadata: { name: ingest-api }
spec: { selector: { app: ingest-api }, ports: [{ port: 80, targetPort: 8080 }] }
${pdb ? `---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: ingest-api }
spec: { ${pdb}, selector: { matchLabels: { app: ingest-api } } }` : ""}`);
  c.run(30);
  c.traffic({ service: "ingest-api", rps: 150 });
  c.run(10);
  return c;
};
function upgrade(label: string, pdb: string) {
  const c = mk(pdb);
  const t0 = c.now;
  const res: string[] = [];
  for (const n of ["n1", "n2", "n3"]) {
    const out = c.drain(n, { ignoreDaemonSets: true, timeout: 60 });   // cordon + eviction (PDB hurmat qilinadi)
    res.push(out.trimEnd().endsWith("drained") ? "ok" : "BLOK");
    if (res.at(-1) === "ok") { c.run(20); c.uncordon(n); c.run(40); } else break;     // 20 s: kubelet yangilanishi
  }
  const w = c.metrics.traffic.filter((r: any) => r.t > t0);
  return { usul: label, "drain natijasi": res.join(" "), "xato req": Math.round(w.reduce((a: number, r: any) => a + r.errors + r.refused, 0)), "eng kam endpoint": Math.min(...w.map((r: any) => r.endpoints)) };
}
ops.table([upgrade("PDB maxUnavailable: 1", "maxUnavailable: 1"), upgrade("PDB yo'q", ""), upgrade("PDB minAvailable: 6 (hammasi)", "minAvailable: 6")]);
```

```text
 usul                          | drain natijasi | xato req | eng kam endpoint
-------------------------------+----------------+----------+------------------
 PDB maxUnavailable: 1         | ok ok ok       | 0        | 5
 PDB yo'q                      | ok ok ok       | 0        | 3
 PDB minAvailable: 6 (hammasi) | BLOK           | 0        | 6
```

`maxUnavailable: 1` bilan hamma uch node ketma-ket drain qilindi, xato so'rovlar yo'q va endpoint'lar soni 5 dan pastga tushmadi: drain pod'larni bittadan evict qildi va replacement tayyor bo'lgunicha kutdi. PDB'siz drain node'dagi hamma pod'ni birdan chiqardi: eng kam endpoint 3 gacha tushdi (chiqarilgan pod'lar o'rniga almashtiruvchilar hali tayyor emas edi), lekin bu modelda xato so'rov bermadi (qolgan pod'lar yukni ko'tardi, `preStop` va readiness yordam berdi). `minAvailable: 6` bilan birinchi node'dayoq drain **BLOK**: hech pod chiqarilmadi (endpoint 6 qoldi, xato 0), lekin yangilash umuman davom eta olmadi. Bu muvozanat: PDB juda qattiq bo'lsa yangilash to'xtaydi, juda yumshoq (yoki yo'q) bo'lsa servis zarar ko'rishi mumkin. Modelda PDB'siz holat xatosiz o'tdi, chunki 3 node'ga 6 replica teng tarqalgan va yuk kichik; haqiqiy servislarda har holatda 55-dars bo'yicha graceful shutdown va readiness kerak.

### Hisob: skew qoidalari bilan yangilash rejasi

Endi sof hisob (model klasterda versiya yo'q, shuning uchun TypeScript'da): 1.34 dan 1.38 gacha yangilash, uch strategiya. Har qadamdan keyin kubelet va controller-manager skew oynasida ekanligi tekshiriladi.

```ops run
type S = { api: number; ctrl: number; kubelet: number };
// qoidalar (hujjat): kubelet: api-3 <= kubelet <= api; controller-manager: api-1 <= ctrl <= api
const bad = (s: S) => [
  s.kubelet > s.api ? "kubelet apiserver'dan yangi" : "",
  s.kubelet < s.api - 3 ? "kubelet 3 minor'dan eski" : "",
  s.ctrl > s.api ? "controller apiserver'dan yangi" : "",
  s.ctrl < s.api - 1 ? "controller 1 minor'dan eski" : "",
].filter(Boolean);
function plan(label: string, from: number, to: number, workers: "oldin" | "har minor" | "oxirida") {
  const s: S = { api: from, ctrl: from, kubelet: from };
  let steps = 0, first = "yo'q";
  const step = (what: string, f: (s: S) => void) => { f(s); steps++; const b = bad(s); if (b.length && first === "yo'q") first = `1.${s.api} da "${what}": ${b[0]}`; };
  for (let m = from + 1; m <= to; m++) {
    if (workers === "oldin") step(`worker'lar 1.${m}`, (x) => { x.kubelet = m; });
    step(`apiserver 1.${m}`, (x) => { x.api = m; });
    step(`controller 1.${m}`, (x) => { x.ctrl = m; });
    if (workers === "har minor") step(`worker'lar 1.${m}`, (x) => { x.kubelet = m; });
  }
  if (workers === "oxirida") step(`worker'lar 1.${to}`, (x) => { x.kubelet = to; });
  return { strategiya: label, qadamlar: steps, "birinchi buzilish": first };
}
ops.table([
  plan("worker'lar control plane'dan OLDIN", 34, 38, "oldin"),
  plan("worker'lar faqat oxirida", 34, 38, "oxirida"),
  plan("worker'lar har minor'dan keyin", 34, 38, "har minor"),
]);
```

```text
 strategiya                         | qadamlar | birinchi buzilish
------------------------------------+----------+--------------------------------------------------------
 worker'lar control plane'dan OLDIN | 12       | 1.34 da "worker'lar 1.35": kubelet apiserver'dan yangi
 worker'lar faqat oxirida           | 9        | 1.38 da "apiserver 1.38": kubelet 3 minor'dan eski
 worker'lar har minor'dan keyin     | 12       | yo'q
```

Birinchi strategiya darhol buziladi: kubelet 1.35 ga ko'tarilganda apiserver hali 1.34. Ikkinchi strategiya uzoq vaqt ishlaydi: kubelet 1.34 apiserver 1.37 gacha oynada (37 - 3 = 34), lekin 1.38 ga o'tgan qadamda 3 minor chegarasidan chiqadi. Hujjat shu holat haqida ogohlantiradi: persistent orqada qolgan worker'lar control plane yangilashini to'sadi. Uchinchi strategiya (har minor'dan keyin worker'lar) hech qachon buzilmaydi, lekin eng ko'p drain qiladi: 4 minor, ya'ni har node 4 marta. Amalda ikkala o'rtasi tanlanadi: worker'larni har ikkinchi minor'da yangilash, oyna ichida.

### Real k3s: versiya, eviction va deprecated API

Real klaster bitta node'li k3s: node'ni drain qilmaymiz (bu yagona node, hamma ish to'xtardi). Buning o'rniga drain ichidagi asosiy mexanikani, ya'ni eviction API va PDB'ni, o'z namespace'imizda sinaymiz. Birinchi: versiyalar skew nuqtai nazaridan.

```bash
kubectl version
kubectl get nodes
```

```text
Client Version: v1.37.4
Kustomize Version: v5.8.1
Server Version: v1.37.3+k3s1
NAME   STATUS   ROLES           AGE    VERSION
vm     Ready    control-plane   135m   v1.37.3+k3s1
```

`kubectl` 1.37.4, server 1.37.3: bir minor ichida (patch farqi skew'ga ta'sir qilmaydi). `kubectl get nodes` VERSION ustuni **kubelet** versiyasi: shu ustun bilan klasterdagi skew'ni tekshirasiz. Bu bitta node'li klaster, ya'ni skew yo'q. Endi ikkita replica'li Deployment (`busybox sleep`, `l76` namespace'ida) va PDB `minAvailable: 2`. Keyin birinchi pod'ni to'g'ridan-to'g'ri eviction API orqali evict qilishga urinamiz: bu `kubectl drain` aynan qiladigan so'rov (`kubectl drain` har pod uchun shuni chaqiradi).

```bash
kubectl -n l76 get pods,pdb
kubectl create --raw /api/v1/namespaces/l76/pods/web-778fc8b94b-c9brl/eviction -f evict.json
```

```text
NAME                       READY   STATUS    RESTARTS   AGE
pod/web-778fc8b94b-c9brl   1/1     Running   0          20s
pod/web-778fc8b94b-hqqzl   1/1     Running   0          20s

NAME                             MIN AVAILABLE   MAX UNAVAILABLE   ALLOWED DISRUPTIONS   AGE
poddisruptionbudget.policy/web   2               N/A               0                     41s
Error from server (TooManyRequests): Cannot evict pod as it would violate the pod's disruption budget.
```

`evict.json` oddiy `Eviction` obyekti (`apiVersion: policy/v1`, `kind: Eviction`, pod nomi va namespace). `ALLOWED DISRUPTIONS: 0`, shuning uchun eviction `TooManyRequests` (HTTP 429) bilan rad etildi: aynan shu xabar drain'da qayta-qayta chiqadi. Endi PDB'ni `maxUnavailable: 1` ga yumshatamiz va yana urinamiz:

```bash
kubectl -n l76 patch pdb web --type=merge -p '{"spec":{"minAvailable":null,"maxUnavailable":1}}'
kubectl -n l76 get pdb
kubectl create --raw /api/v1/namespaces/l76/pods/web-778fc8b94b-c9brl/eviction -f evict.json
kubectl -n l76 get pods
```

```text
NAME   MIN AVAILABLE   MAX UNAVAILABLE   ALLOWED DISRUPTIONS   AGE
web    N/A             1                 1                     47s
{"kind":"Status","apiVersion":"v1","metadata":{},"status":"Success","code":201}

NAME                   READY   STATUS        RESTARTS   AGE
web-778fc8b94b-8ph7l   1/1     Running       0          8s
web-778fc8b94b-c9brl   1/1     Terminating   0          34s
web-778fc8b94b-hqqzl   1/1     Running       0          34s
```

Endi `ALLOWED DISRUPTIONS: 1`, eviction `201` bilan muvaffaqiyatli: pod `Terminating`, Deployment esa darhol almashtiruvchi pod'ni yaratdi (`8ph7l`, yoshi 8 s), ikkinchi replica tegilmadi. Tartib shunday: bitta pod chiqarildi, almashtiruvchi yaratildi, PDB hisobi yangilandi. Drain shu tsiklni node'dagi har pod uchun takrorlaydi. Oxirida deprecated API'larni ko'rish (real apiserver metrikasi):

```bash
kubectl get --raw /metrics | grep '^apiserver_requested_deprecated_apis' | cut -c1-200
```

```text
apiserver_requested_deprecated_apis{group="",removed_release="",resource="endpoints",subresource="",version="v1"} 1
```

Metrikada faqat bitta qator: core `v1` `endpoints` resursi (Endpoints, EndpointSlice foydasiga eskirgan; bu qatorda `removed_release` bo'sh). Real klasterlarda bu ro'yxat yangilanishdan oldin to'ldirilishi kerak: har qatorda `removed_release` bo'lsa, shu versiyadan oldin chaqiruvchini yangi API'ga o'tkazing. Metrika faqat o'sha apiserver ishga tushgandan beri kelgan so'rovlarni ko'rsatadi, shuning uchun uni uzoq vaqt kuzatgandan keyingina ishoning.

### Mashq: skew tekshiruvchisi

Starter faqat bitta qoidani (kubelet apiserver'dan yangi bo'lmasin) va faqat birinchi apiserver bilan tekshiradi: eski kubelet'larni, controller'larni, kubectl'ni va HA'ni bilmaydi.

```ops run
type Cluster = { apiservers: string[]; controllers: string[]; kubelets: string[]; kubectl: string };
const minor = (v: string) => Number(v.split(".")[1]);

// Version skew qoidalari bo'yicha buzilishlar ro'yxati. Format: "apiserver skew", "controller 1.34", "kubelet 1.32", "kubectl 1.38"
function skewViolations(c: Cluster): string[] {
  // TODO: HA'da bir nechta apiserver bor: "yangi emas" tekshiruvi eng ESKI apiserver'ga, "eskirib ketmagan" tekshiruvi eng YANGI apiserver'ga nisbatan.
  //       apiserver'lar orasida <= 1 minor; controller-manager/scheduler: eng eskidan yangi emas, eng yangidan <= 1 eski;
  //       kubelet: eng eskidan yangi emas, eng yangidan <= 3 eski; kubectl: har apiserver'dan +-1.
  const api = minor(c.apiservers[0]);
  const out: string[] = [];
  for (const v of c.kubelets) if (minor(v) > api) out.push(`kubelet ${v}`);
  return out;
}

console.log("toza:", skewViolations({ apiservers: ["1.36.2"], controllers: ["1.36.2"], kubelets: ["1.36.2", "1.33.9"], kubectl: "1.36.2" }));
console.log("kubelet 1.32:", skewViolations({ apiservers: ["1.36.2"], controllers: ["1.36.2"], kubelets: ["1.32.4"], kubectl: "1.36.2" }));
```

```ops test
const ok = { apiservers: ["1.36.2"], controllers: ["1.36.2"], kubelets: ["1.36.2"], kubectl: "1.36.2" };
check("toza klaster: kubelet 1.33 ham mumkin (3 minor eski) va kubectl 1.37", () =>
  skewViolations({ ...ok, kubelets: ["1.36.2", "1.33.9"], kubectl: "1.37.0" }).length === 0);
check("kubelet 3 minor'dan ko'p eski: 1.32 buzilish", () =>
  skewViolations({ ...ok, kubelets: ["1.33.9", "1.32.4"] }).join("|") === "kubelet 1.32.4");
check("kubelet apiserver'dan yangi bo'lmasligi kerak", () =>
  skewViolations({ ...ok, kubelets: ["1.37.0"] }).join("|") === "kubelet 1.37.0");
check("HA: apiserver 1.36 va 1.35 bo'lsa kubelet 1.36 (yangi) va 1.32 (eski) ruxsat emas, 1.33 mumkin", () =>
  skewViolations({ ...ok, apiservers: ["1.36.2", "1.35.8"], controllers: ["1.35.8"], kubelets: ["1.36.2", "1.33.9", "1.32.4"], kubectl: "1.36.2" }).join("|") === "kubelet 1.36.2|kubelet 1.32.4");
check("controller-manager/scheduler: 1.35 mumkin, 1.34 va 1.37 buzilish", () =>
  skewViolations({ ...ok, controllers: ["1.35.8", "1.34.1", "1.37.0"] }).join("|") === "controller 1.34.1|controller 1.37.0");
check("apiserver'lar orasida 2 minor va kubectl 1.38: ikkala buzilish", () =>
  skewViolations({ apiservers: ["1.36.2", "1.34.0"], controllers: [], kubelets: ["1.34.0"], kubectl: "1.38.0" }).join("|") === "apiserver skew|kubectl 1.38.0");
```

## Qachon qo'llamaslik kerak

- **Minor versiyani o'tkazib yuborish.** 1.34 dan 1.36 ga bitta qadam kubeadm tomonidan qo'llab-quvvatlanmaydi: har minor alohida o'tadi, oraliq versiyalarda ham tekshiruv bilan.
- **Hamma worker'larni bir vaqtda drain qilish.** Bitta-bitta (yoki PDB ruxsat bergan partiya) yangilang. Hammasini birdan chiqarish PDB'siz servisni to'xtatadi, PDB bilan esa qotib qoladi.
- **`--force`, `--disable-eviction` va `--delete-emptydir-data` ni odat qilish.** Bular PDB yoki ma'lumot himoyasini chetlab o'tadi. `--disable-eviction` PDB'ni umuman hisobga olmaydi; faqat ongli ravishda va bitta node uchun.
- **Real klasterda yangilashni "sinab ko'rish".** Yangilashni avval staging'da yoki alohida test klasterida o'tkazing. Rollback ishonchli emas.
- **Kubelet'ni joyida minor yangilash.** Hujjat uni qo'llab-quvvatlamaydi: avval drain.
- **Yangilashni yillab kechiktirish.** Orqada qolgan sari ko'p minor'dan o'tish kerak va har biri alohida risk. Doimiy ritm (har bir yoki ikki minor) kamroq xavfli.

## Production'da

1. **Yangilash kalendari.** Qo'llab-quvvatlash oynasi (so'nggi uchta minor) tugashidan oldin o'ting: odatda har 3-4 oyda bir minor. Release notes'ni har yangilashdan oldin o'qing.
2. **Avval staging.** Production'ga o'xshash klasterda to'liq jarayonni o'tkazing, shu jumladan drain, PDB va workload'lar. Real klasterda yangilash buyruqlarini skriptlashtiring.
3. **Zaxira nusxa.** Yangilashdan oldin etcd snapshot'i (75-dars) va tiklash tartibini bilish.
4. **Deprecated API.** `apiserver_requested_deprecated_apis` metrikasi va audit log, Helm/kustomize chart'larni yangi API'ga o'tkazish (77-78-darslar), admission webhook'larni tekshirish.
5. **PDB audit.** Hamma muhim workload'da `ALLOWED DISRUPTIONS >= 1` va `unhealthyPodEvictionPolicy: AlwaysAllow`. Replica soni 2 dan kam bo'lmasin.
6. **Bittadan, kuzatib.** Control plane node'lari ketma-ket, worker'lar partiyalarda. Har qadamdan keyin `kubectl get nodes`, workload readiness va asosiy SLI'lar (93-105-darslar).
7. **Surge node.** Drain pod'lari uchun joy yetishi uchun vaqtincha qo'shimcha node (73-dars) yoki managed xizmatlarning "surge upgrade" opsiyasi.
8. **Boshqariladigan Kubernetes.** Bulut provayderining managed xizmatida control plane'ni provayder yangilaydi, node pool'larni siz (yoki avtomatik rejimda provayder): skew qoidalari va PDB baribir amal qiladi.
9. **Hodisadan keyin.** Yangilash paytidagi uzilishlar uchun blameless postmortem (110-dars): qaysi PDB, qaysi API yoki skew qoidasi yetishmadi.

## Xulosa

- Version skew siyosati apiserver'ga nisbatan: kubelet yangi emas va 3 minor'gacha eski, controller-manager va scheduler 1 minor'gacha eski, kubectl +-1, HA apiserver'lar orasida 1 minor; HA'da oyna torayadi.
- Minor versiyani o'tkazib bo'lmaydi; tartib: primary control plane, qolgan control plane'lar, keyin worker'lar bittadan; worker'lar oynada orqada qolishi mumkin, lekin control plane'ning keyingi yangilashidan oldin yetib olishi shart.
- `cordon` node'ni unschedulable qiladi, `drain` cordon qiladi va pod'larni eviction API bilan chiqaradi; PDB ruxsat bermasa eviction 429 qaytaradi va drain qayta urinadi, `AlwaysAllow` unhealthy pod'larning drain'ni to'sishini oldini oladi.
- Kubelet minor yangilanganda barcha konteynerlar qayta ishga tushadi, shuning uchun avval drain; modelda maxUnavailable 1 bilan 3 node xatosiz yangilandi, PDB'siz minimal endpoint kamaydi, `minAvailable: 6` yangilashni to'xtatdi.
- Yangilashdan oldin: release notes, deprecated API (`apiserver_requested_deprecated_apis`), webhook'lar, etcd snapshot, PDB va sig'im; rollback ishonchsiz, shuning uchun staging va zaxira nusxa.
