---
n: 45
slug: api-obyektlari
title: "API obyektlari: apiVersion, kind, metadata, spec va status; label va selector"
summary: "Service'ning endpoint'lari bo'sh, `kubectl apply` esa selector o'zgarmasligi haqida xato beryapti: ikkalasi ham obyekt tuzilmasini va label'lar rolini bilmaslikdan. apiVersion, kind, metadata, spec va status maydonlari, server qo'shadigan default'lar, generation va observedGeneration, label va annotation farqi, equality va set-based selector'lar, ownerReferences va orphan holati. Laboratoriyada Service selector'idagi xato endpoint'larni bo'shatadi, real k3s klasterida immutable selector xatosi va pod'dan label olib tashlash natijasi ko'rsatiladi. Mashqda selector matcher yoziladi."
duration: 55
sources:
  - id: k8s-objects
    note: "Obyekt tuzilmasi, spec va status, majburiy maydonlar, name va UID"
  - id: k8s-labels
    note: "Label sintaksisi, equality va set-based selector'lar, qaerda ishlatilishi"
  - id: k8s-annotations
    note: "Annotation: noidentifikatsiya metadata'si, label'dan farqi"
  - id: k8s-api-conventions
    note: "Spec va status ajratilishi, conditions, observedGeneration"
quiz:
  - q: "Servis `ingest-api` yaratildi, lekin unga so'rovlar `connection refused` bilan qaytyapti. `kubectl get endpointslice` da `ENDPOINTS` ustuni `<unset>`, pod'lar esa `Running` va `Ready`. Birinchi tekshiriladigan narsa?"
    options:
      - "Pod'larning `terminationGracePeriodSeconds` qiymati"
      - "Node'ning CPU resursi"
      - "Service'ning `spec.selector` qiymati pod'larning `metadata.labels` iga aynan mos keladimi (harf xatosi, noto'g'ri qiymat)"
      - "kube-proxy'ni qayta ishga tushirish"
    answer: 2
    explain: "Service endpoint'larni selector bo'yicha topadi. Selector birorta pod'ga mos kelmasa, endpoint ro'yxati bo'sh bo'ladi va hech qanday xato chiqmaydi: bu eng keng tarqalgan 'jim' xatolardan biri. Pod'lar sog'lom bo'lgani uchun resurs yoki shutdown sozlamalari sabab emas, kube-proxy esa mavjud bo'lmagan endpoint'larni tarqata olmaydi."
  - q: "Deployment'ning `spec.selector.matchLabels` ga yangi label qo'shib `kubectl apply` qildingiz va `field is immutable` xatosini oldingiz. Nega va nima qilish kerak?"
    options:
      - "Deployment selector'i yaratilgandan keyin o'zgarmaydi (ReplicaSet'lar uni pod'larni topish uchun ishlatadi). Yangi selector kerak bo'lsa, yangi Deployment yaratiladi yoki eskisi o'chirilib qayta yaratiladi"
      - "Kubernetes versiyasi eski, yangilash kerak"
      - "Kubectl bayrog'i `--force` yetishmayapti, u har qanday maydonni o'zgartiradi"
      - "Faqat adminlar selector'ni o'zgartira oladi, RBAC sozlash kerak"
    answer: 0
    explain: "`apps/v1` Deployment'da selector o'zgarmas: o'zgartirish mavjud ReplicaSet va pod'larni 'yo'qotib' qo'yardi. Xato huquqlarga bog'liq emas, versiya xatosi emas. `--force` obyektni o'chirib qayta yaratadi, ya'ni aynan yuqoridagi yo'l, lekin ongli ravishda va uzilish bilan."
  - q: "`kubectl get deploy ingest-api -o yaml` da `metadata.generation: 3`, `status.observedGeneration: 2`. Bu nimani bildiradi?"
    options:
      - "Deployment 3 marta o'chirilgan"
      - "Klasterda Deployment'ning 3 nusxasi bor"
      - "Status noto'g'ri yozilgan, uni qo'lda tuzatish kerak"
      - "`spec` uch marta o'zgargan, deployment controller esa hali 3-o'zgarishni ko'rib chiqmagan: status eskirgan va `Available` yoki `UpdatedReplicas` ni yangi spec bo'yicha o'qib bo'lmaydi"
    answer: 3
    explain: "`generation` har spec o'zgarganda oshadi, `observedGeneration` controller qaysi generation'ni qayta ishlaganini yozadi. Ular teng bo'lmaguncha status yangi spec'ni aks ettirmaydi. Shuning uchun `kubectl rollout status` va CI skriptlari ham avval shularni solishtiradi. Nusxalar soni `replicas` da, status'ni qo'lda yozish esa umuman mumkin emas."
  - q: "Deploy'dagi git commit SHA va build URL'ini obyektga yozmoqchisiz. Qayerga yozish to'g'ri?"
    options:
      - "`metadata.labels`: label'lar har qanday ma'lumotni saqlaydi"
      - "`metadata.annotations`: annotation selector uchun emas, ixtiyoriy (hatto katta) metadata uchun, label qiymati esa 63 belgigacha va cheklangan belgilar bilan"
      - "`spec.selector`"
      - "`status`"
    answer: 1
    explain: "Label identifikatsiya va tanlash uchun: qiymati 63 belgidan oshmaydi va harf, raqam, `-_.` dan iborat. Annotation tanlash uchun ishlatilmaydi, qiymati erkin (jami 256 KiB gacha). SHA va URL tanlanmaydi, shuning uchun annotation. `spec.selector` va `status` bunday ma'lumot uchun emas."
  - q: "`kubectl get pods -l 'tier!=cache'` buyrug'i `tier` label'i umuman yo'q pod'ni ham ko'rsatadimi?"
    options:
      - "Yo'q, `!=` faqat `tier` mavjud va `cache`'ga teng bo'lmagan pod'larni tanlaydi"
      - "Xato beradi: label'siz pod'larga `!=` qo'llanmaydi"
      - "Ha: `!=` va `notin` label yo'q bo'lsa ham mos keladi. Faqat `tier` mavjud bo'lib `cache`'ga teng bo'lganlari chiqmaydi"
      - "Faqat `--all-namespaces` bilan"
    answer: 2
    explain: "Kubernetes selector'larida `key!=value` va `key notin (...)` label yo'q holatiga ham mos keladi. Bu ko'pincha kutilmagan natija beradi (masalan, ReplicaSet'dan chiqib ketgan orphan pod). Faqat 'label mavjud va boshqa qiymatli' kerak bo'lsa, `tier,tier!=cache` yozing."
  - q: "ReplicaSet boshqarayotgan pod'dan `kubectl label pod X app-` bilan `app` label'i olib tashlandi. Nima bo'ladi?"
    options:
      - "Pod o'chadi, chunki u ReplicaSet'ga mos kelmay qoldi"
      - "Hech narsa o'zgarmaydi: ReplicaSet pod'ni nom bo'yicha biladi"
      - "ReplicaSet xato holatiga tushadi"
      - "Pod ReplicaSet'dan 'bo'shatiladi' (ownerReferences olib tashlanadi) va ishlashda davom etadi, ReplicaSet esa replicas soni to'lishi uchun yangi pod yaratadi. Pod Service'dan ham chiqadi"
    answer: 3
    explain: "ReplicaSet pod'larni selector bo'yicha sanaydi. Selector'ga mos kelmay qolgan pod hisobga olinmaydi, shuning uchun yangi pod yaratiladi, eskisi esa orphan sifatida qoladi. Bu foydali debug usuli: shubhali pod'ni trafikdan va ReplicaSet'dan ajratib, tirik holda tekshirish mumkin. Faqat o'chirishni unutmang."
  - q: "Nima uchun `kubectl apply` bilan yuborilgan 15 qatorli Deployment manifest'i `kubectl get -o yaml` da 70 qator bo'lib qaytadi?"
    options:
      - "kubectl manifest'ga ortiqcha maydonlar qo'shadi"
      - "API server default qiymatlarni (`strategy`, `revisionHistoryLimit`, `terminationGracePeriodSeconds`, ...) to'ldiradi, `metadata` (uid, resourceVersion, generation) va controller'lar yozadigan `status` qo'shiladi"
      - "YAML formati kengayadi"
      - "Hamma qator ikki marta yoziladi"
    answer: 1
    explain: "Server obyektni saqlashdan oldin defaulting qiladi, ya'ni manifest'da yozilmagan maydonlarga qiymat beradi, o'zi metadata maydonlarini to'ldiradi, controller'lar esa `status` ni yozadi. Shuning uchun manifest (xohlagan holat) va saqlangan obyekt farq qiladi, `kubectl diff` va apply aynan shu farqni hisoblaydi (46-darsda)."
task:
  title: "Label selector matcher"
  prompt: |
    `matches(selector, labels)` funksiyasini yozing: Kubernetes label selector satri (vergul bilan ajratilgan shartlar, hammasi bajarilishi shart) berilgan label'lar obyektiga mos keladimi.

    Qo'llab-quvvatlanadigan shartlar:

    - `key=value` va `key==value` - label mavjud va teng.
    - `key!=value` - label yo'q **yoki** qiymati boshqa.
    - `key in (a,b)` - label mavjud va qiymati ro'yxatda.
    - `key notin (a,b)` - label yo'q yoki qiymati ro'yxatda emas.
    - `key` - label mavjud (qiymati ixtiyoriy).
    - `!key` - label yo'q.

    Bo'sh selector hamma narsaga mos keladi. Qavs ichidagi vergullar shartlarni ajratmaydi (`env in (prod,staging),tier=api` ikki shart). Starter faqat `key=value` shartlarini bilib, qolganini e'tiborsiz qoldiradi.
  lang: ts
  starter: |
    function matches(selector: string, labels: Record<string, string>): boolean {
      // TODO: != , in, notin, mavjudlik (key) va !key shartlari; qavs ichidagi vergul
      for (const term of selector.split(",").map((t) => t.trim()).filter(Boolean)) {
        const m = term.match(/^([^=!\s]+)==?(.*)$/);
        if (m && labels[m[1]] !== m[2]) return false;
      }
      return true;
    }

    const pod = { app: "ingest-api", tier: "backend", version: "v1" };
    console.log(matches("app=ingest-api,tier=backend", pod), matches("version in (v1,v2)", pod), matches("!canary", pod));
  solution: |
    function splitTerms(s: string): string[] {
      const parts: string[] = [];
      let depth = 0, cur = "";
      for (const ch of s) {
        if (ch === "(") depth++;
        if (ch === ")") depth--;
        if (ch === "," && depth === 0) { parts.push(cur); cur = ""; } else cur += ch;
      }
      parts.push(cur);
      return parts.map((p) => p.trim()).filter(Boolean);
    }

    function matches(selector: string, labels: Record<string, string>): boolean {
      const has = (k: string) => Object.prototype.hasOwnProperty.call(labels, k);
      for (const term of splitTerms(selector)) {
        let m: RegExpMatchArray | null;
        if ((m = term.match(/^(\S+)\s+(in|notin)\s*\((.*)\)$/))) {
          const vals = m[3].split(",").map((v) => v.trim());
          const inSet = has(m[1]) && vals.includes(labels[m[1]]);
          if (m[2] === "in" ? !inSet : inSet) return false;
        } else if ((m = term.match(/^([^=!\s]+)\s*(==|=|!=)\s*(.*)$/))) {
          const eq = has(m[1]) && labels[m[1]] === m[3];
          if (m[2] === "!=" ? eq : !eq) return false;
        } else if (term.startsWith("!")) {
          if (has(term.slice(1))) return false;
        } else if (!has(term)) return false;
      }
      return true;
    }

    const pod = { app: "ingest-api", tier: "backend", version: "v1" };
    console.log(matches("app=ingest-api,tier=backend", pod), matches("version in (v1,v2)", pod), matches("!canary", pod));
  solutionNotes: |
    - Shartlarni ajratishda oddiy `split(",")` ishlamaydi: `in (a,b)` ichida vergul bor. Qavs chuqurligini sanab, faqat tashqi vergullarda bo'lamiz.
    - `!=` va `notin` label yo'q bo'lganda `true` qaytaradi: shuning uchun avval "mavjud va teng/ro'yxatda" hisoblanadi, `!=` va `notin` uni inkor qiladi. Aynan shu Kubernetes xatti-harakati.
    - `has` uchun `hasOwnProperty` ishlatiladi: `labels[k] !== undefined` bo'sh qiymatli label (`key=""`) mavjudligini farqlay olmaydi.
    - Tartib muhim: avval `in/notin` (ichida bo'sh joy bor), keyin `=`/`!=`, keyin `!key`, oxirida oddiy `key`.
    - Natija real `kubectl get -l` bilan bir xil: yuqoridagi darsda `app!=ingest-api` label'siz orphan pod'ni qaytardi.
  checklist:
    - "Qavs ichidagi vergullar shartlarni ajratmaydi"
    - "`!=` va `notin` label yo'q bo'lsa mos keladi"
    - "`key` mavjudlikni, `!key` yo'qlikni tekshiradi"
    - "Hamma shartlar bajarilishi shart (AND), bo'sh selector hammasiga mos"
---

## Muammo

`ingest-api` uchun Service yaratildi va deploy muvaffaqiyatli o'tdi. Lekin `dashboard` undan javob ololmayapti: `connection refused`. Pod'lar `Running` va `1/1 Ready`, loglar toza. `kubectl get endpointslice` ning `ENDPOINTS` ustuni esa `<unset>`. Hech qanday xato yo'q, hech narsa qizil emas. Sabab: Service'ning `selector` maydonida `app: ingest-apii`, ya'ni bitta ortiqcha harf. Service pod'larni nom bilan emas, label bo'yicha topadi va shu harf tufayli birorta pod mos kelmagan.

Ikkinchi holat: siz Deployment'ga bitta label qo'shdingiz va `kubectl apply` shunday javob berdi: `spec.selector: Invalid value ... field is immutable`. Uchinchi: pod'larning `kubectl get` chiqishi yaxshi, lekin Deployment'ning `READY` ustuni yangilanmayapti. Bu uchovi ham bitta mavzuga bog'liq: Kubernetes obyekti qanday tuzilgan va obyektlarni bir-biriga nima bog'laydi. 43-darsda desired state obyekt sifatida saqlanishini aytdik. Bu dars shu obyektning anatomiyasini ochadi.

## Asosiy g'oya

### Obyektning besh qismi

Kubernetes'da deyarli har obyekt (Deployment, Pod, Service, Node, ...) bir xil skeletga ega. Manifest'dagi majburiy qismlar:

- **`apiVersion`**: obyekt qaysi API guruhi va versiyasida (`apps/v1`, `batch/v1`; asosiy guruh uchun faqat `v1`). Versiya barqarorlikni bildiradi: `v1` barqaror, `v1beta1` va `v1alpha1` o'zgarishi mumkin.
- **`kind`**: obyekt turi (`Deployment`).
- **`metadata`**: identifikatsiya: `name`, `namespace`, `labels`, `annotations` va tizim yozadigan maydonlar.
- **`spec`**: xohlagan holat. Uni siz yozasiz.
- **`status`**: haqiqiy holat. Uni controller'lar va kubelet yozadi, siz emas.

`apiVersion/kind` juftligi qaysi API yo'li va sxema ishlatilishini aniqlaydi. `kubectl api-resources` har turning guruhini, qisqa nomini va namespace'ga bog'liqligini ko'rsatadi. Ba'zi obyektlarda `spec` yo'q: ConfigMap va Secret'da `data` bor, chunki ularda "xohlagan holat" emas, ma'lumot bor.

`spec` va `status` ajratilishi 43-darsdagi loop'ning asosi. Controller `spec`ni o'qiydi, haqiqatni o'zgartiradi va natijani `status` ga yozadi. `status` alohida subresource: oddiy `kubectl apply` uni o'zgartira olmaydi, shuning uchun siz "holat bor" deb yoza olmaysiz.

```mermaid
flowchart TB
    subgraph OBJ["Deployment: ingest-api"]
        direction TB
        M["metadata: name, namespace, uid, labels, annotations, generation, ownerReferences"]
        SP["spec: replicas, selector, template (siz yozasiz)"]
        ST["status: observedGeneration, readyReplicas, conditions (controller yozadi)"]
    end
    U["siz"] -->|"apply"| SP
    C["deployment controller"] -->|"o'qiydi"| SP
    C -->|"yozadi"| ST
```

### metadata maydonlari

| Maydon | Kim yozadi | Vazifasi |
|---|---|---|
| `name`, `namespace` | siz | bir tur va namespace ichida noyob nom |
| `uid` | server | obyektning noyob identifikatori; o'chirib qayta yaratilsa o'zgaradi |
| `resourceVersion` | server | har yozuvda o'zgaradi, konfliktni aniqlash uchun (47-darsda) |
| `generation` | server | `spec` o'zgarganda oshadi |
| `labels` | siz | identifikatsiya va tanlash |
| `annotations` | siz va asboblar | tanlanmaydigan qo'shimcha ma'lumot |
| `ownerReferences` | controller | obyektni kim yaratganini bildiradi (garbage collection uchun) |
| `finalizers`, `deletionTimestamp` | tizim | o'chirish bosqichlari (48-darsda) |

Nom bir tur va namespace ichida noyob, `uid` esa klaster bo'yicha noyob. `generateName` berilsa, server nom oxiriga tasodifiy qo'shimcha qo'shadi (Pod nomlaridagi `-x7k2q`).

### Label va selector

**Label**: identifikatsiya uchun key/value juftlik: `app: ingest-api`, `tier: backend`, `version: v1`. Label obyektlarni guruhlash uchun, ya'ni ma'noga ega semantik belgilar. Qoidalar (kubernetes.io hujjati): kalit nomi 63 belgigacha, ixtiyoriy prefiksli (`example.com/name`, prefiks DNS subdomain, 253 belgigacha); qiymat 63 belgigacha va harf-raqam bilan boshlanib tugaydi, ichida `-`, `_`, `.` bo'lishi mumkin. `kubernetes.io/` va `k8s.io/` prefikslari Kubernetes uchun ajratilgan.

**Selector** label bo'yicha obyektlarni tanlaydi. Ikki xil:

- **Equality-based**: `app=ingest-api`, `tier!=cache`.
- **Set-based**: `version in (v1,v2)`, `env notin (dev)`, `canary` (label bor), `!canary` (label yo'q).

Vergul bilan ajratilgan shartlar hammasi bajarilishi kerak (AND), OR yo'q. Nozik joy: `!=` va `notin` label **yo'q** bo'lsa ham mos keladi. Manifest'larda `matchLabels` (equality) va `matchExpressions` (`In`, `NotIn`, `Exists`, `DoesNotExist`) beriladi.

Label'lar obyektlarni bog'laydigan yelim. Service pod'larni `spec.selector` bilan topadi va EndpointSlice yaratadi (63-darsda). ReplicaSet o'z pod'larini sanaydi. `nodeSelector` node'lar label'i bo'yicha pod'ni joylaydi. NetworkPolicy, PDB va boshqalar ham shunday. Hech biri nomga tayanmaydi: bu bog'lanishlar bo'sh (loose coupling).

**Annotation** ham key/value, lekin tanlash uchun emas. Unda git SHA, build URL, asbob sozlamalari, `kubectl.kubernetes.io/last-applied-configuration` kabi katta yoki tuzilgan ma'lumot saqlanadi. Qiymatda belgi cheklovi yo'q, jami hajm 256 KiB gacha (apimachinery manba kodidagi `TotalAnnotationSizeLimitB`).

## Chuqurroq: defaulting, generation va ownership

- **Defaulting.** Server saqlashdan oldin yozilmagan maydonlarga default beradi: Deployment uchun `strategy: RollingUpdate`, `maxSurge: 25%`, `maxUnavailable: 25%`, `revisionHistoryLimit: 10`, `progressDeadlineSeconds: 600`; pod uchun `restartPolicy: Always`, `dnsPolicy: ClusterFirst`, `terminationGracePeriodSeconds: 30`, `imagePullPolicy`. Shuning uchun 15 qatorli manifest saqlanganda 70 qatorga o'sadi (quyida real o'lchov). Defaultlarni manifest'da yozmaslik ham mumkin, lekin yozilgani aniqroq.
- **generation va observedGeneration.** `metadata.generation` har `spec` o'zgarishida server tomonidan oshadi. Controller ishlov berganda `status.observedGeneration` ga o'sha qiymatni yozadi. Ular teng bo'lmaguncha `status` eski `spec`ga tegishli. `kubectl rollout status` va CI skriptlari birinchi navbatda shuni solishtiradi, aks holda yangi o'zgarishdan oldingi "tayyor" holatni "tayyor" deb o'qib qo'yadi.
- **conditions.** `status.conditions` ro'yxati (`type`, `status`, `reason`, `message`, `lastTransitionTime`) holatni mashina o'qiy oladigan tarzda beradi: Deployment'da `Available`, `Progressing`; Pod'da `Ready`, `PodScheduled`. `kubectl wait --for=condition=Available` shu bilan ishlaydi.
- **Selector o'zgarmasligi.** `apps/v1` Deployment, ReplicaSet va StatefulSet'da `spec.selector` yaratilgandan keyin o'zgarmaydi. Sabab: o'zgarsa, mavjud pod'lar "begona" bo'lib qolib, controller ularni yo'qotardi. Service selector'i esa o'zgartiriladi: u faqat endpoint ro'yxatini qayta hisoblaydi.
- **ownerReferences va orphan.** Controller o'zi yaratgan obyektlarga `ownerReferences` yozadi (Pod -> ReplicaSet -> Deployment). Owner o'chsa, garbage collector bolalarni ham o'chiradi (52-darsda). Lekin owner o'z "bolalarini" ownerReferences bilan emas, **selector** bilan sanaydi. Pod'ning label'i selector'ga mos kelmay qolsa, controller uni qo'yib yuboradi (`ownerReferences` olib tashlanadi) va kerakli son uchun yangi pod yaratadi.
- **Tavsiya etilgan label'lar.** `app.kubernetes.io/name`, `app.kubernetes.io/version`, `app.kubernetes.io/component` kabi umumiy nomlar asboblar (Helm, dashboard'lar) bilan mos ishlashi uchun. Loyihada bitta nomlash qoidasini tanlang va hamma joyda ishlating.

## Misol: label'lar bog'laydi

Avval modelda uchta pod'li Deployment va ikkita Service yaratamiz: biri to'g'ri selector bilan, ikkinchisida bitta harf xatosi. `kubectl get endpointslice` farqni ko'rsatadi.

```ops run
const c = new ops.k8s.Cluster({ seed: 4 });
c.app("ingest-api:1.0", { startup: 2 });
c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api, labels: { app: ingest-api, tier: backend } }
spec:
  replicas: 3
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api, tier: backend, version: v1 } }
    spec:
      containers:
      - name: api
        image: ingest-api:1.0
---
apiVersion: v1
kind: Service
metadata: { name: ingest-api }
spec: { selector: { app: ingest-api }, ports: [{ port: 80, targetPort: 8080 }] }
---
apiVersion: v1
kind: Service
metadata: { name: ingest-typo }
spec: { selector: { app: ingest-apii }, ports: [{ port: 80, targetPort: 8080 }] }`);
c.run(10);
c.kubectl("get endpointslice");
c.kubectl("get pods -l 'version in (v1,v2),tier!=cache' --no-headers");
```

```text
NAME                ADDRESSTYPE   PORTS   ENDPOINTS                       AGE
ingest-api-m8gsq    IPv4          8080    10.42.0.2,10.42.2.2,10.42.1.2   10s
ingest-typo-7rt92   IPv4          8080    <unset>                         10s
ingest-api-946c4c578-bft8t   1/1   Running   0   10s
ingest-api-946c4c578-mxnms   1/1   Running   0   10s
ingest-api-946c4c578-qvf6p   1/1   Running   0   10s
```

`ingest-api` Service uchta pod IP'sini oldi, `ingest-typo` esa `<unset>`: selector hech narsaga mos kelmagan va hech qanday xato chiqmadi. Ikkinchi buyruq selector sintaksisini ishlatadi: `version in (v1,v2)` va `tier!=cache` ikkalasi uchta pod'ga mos. Debug qoidasi: Service ishlamasa, avval `kubectl get endpointslice` (yoki `kubectl describe svc` dagi `Endpoints:`) ni ko'ring, keyin `kubectl get pods --show-labels` bilan selector'ni solishtiring.

Endi `generation` va `observedGeneration`. `spec`ni o'zgartirgach status bir muddat orqada qoladi:

```ops run
const c = new ops.k8s.Cluster({ seed: 4 });
c.app("ingest-api:1.0", { startup: 2 });
c.apply(`apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api }
spec:
  replicas: 3
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec: { containers: [{ name: api, image: ingest-api:1.0 }] }`);
c.run(10);
const show = (tag: string) => {
  const d = c.get("Deployment", "ingest-api");
  console.log(tag.padEnd(22), "generation", d.metadata.generation, "observedGeneration", d.status.observedGeneration, "replicas", d.spec.replicas, "ready", d.status.readyReplicas);
};
show("10 s:");
c.patch("Deployment", "ingest-api", { spec: { replicas: 5 } });
show("patch'dan keyin:");
c.run(5);
show("5 s o'tgach:");
```

```text
10 s:                  generation 1 observedGeneration 1 replicas 3 ready 3
patch'dan keyin:       generation 2 observedGeneration 1 replicas 5 ready 3
5 s o'tgach:           generation 2 observedGeneration 2 replicas 5 ready 5
```

`patch` dan keyin `generation` 2, `observedGeneration` esa hali 1: controller yangi spec'ni hali ko'rmagan, `readyReplicas` eski qiymat. Beshinchi soniyada ular tenglashdi va `ready` 5 ga yetdi. Real klasterda bu oraliq qisqa, lekin mavjud: CI'dagi `kubectl rollout status` aynan shu oraliqda eski holatni o'qib qo'ymaslik uchun `generation` ni tekshiradi.

### Real klaster: obyekt va selector

Endi real k3s (Kubernetes 1.37) da. `l45` namespace'da xuddi shunday Deployment va Service (`nginx:alpine` image'li, 15 qatorli manifest) qo'llangan. Birinchi: obyektning asosiy maydonlari (`kubectl get -o json` natijasidan kerakli qismi `jq` bilan):

```bash
kubectl -n l45 get deploy ingest-api -o json | jq -c '{apiVersion,kind,
  metadata:(.metadata|{name,namespace,generation,labels}),
  spec:{replicas:.spec.replicas,selector:.spec.selector,strategy:.spec.strategy.type},
  status:(.status|{observedGeneration,replicas,updatedReplicas,readyReplicas,availableReplicas})}'
kubectl -n l45 get deploy ingest-api -o yaml | wc -l
```

```text
{"apiVersion":"apps/v1","kind":"Deployment","metadata":{"name":"ingest-api","namespace":"l45","generation":1,"labels":{"app":"ingest-api","tier":"backend"}},"spec":{"replicas":3,"selector":{"matchLabels":{"app":"ingest-api"}},"strategy":"RollingUpdate"},"status":{"observedGeneration":1,"replicas":3,"updatedReplicas":3,"readyReplicas":3,"availableReplicas":3}}
70
```

Yuborilgan 15 qatorli manifest saqlangach 70 qatorli obyektga aylangan: `strategy`, `revisionHistoryLimit`, `progressDeadlineSeconds`, pod'dagi `restartPolicy`, `dnsPolicy`, `terminationGracePeriodSeconds`, `uid` va boshqalar server tomonidan qo'shildi. `status` esa `spec` bilan mos (`observedGeneration` 1 = `generation` 1). `kubectl explain` har maydonning rasmiy tavsifini beradi:

```bash
kubectl explain deployment.spec.replicas
```

```text
GROUP:      apps
KIND:       Deployment
VERSION:    v1

FIELD: replicas <integer>


DESCRIPTION:
    Number of desired pods. This is a pointer to distinguish between explicit
    zero and not specified. Defaults to 1.
```

Ikkinchi: selector o'zgarmasligi. Manifest'ga `tier: backend` ni selector'ga qo'shib qayta qo'llaymiz:

```bash
kubectl -n l45 apply -f l45-selector.yaml
```

```text
service/ingest-api unchanged
The Deployment "ingest-api" is invalid: spec.selector: Invalid value: {"matchLabels":{"app":"ingest-api","tier":"backend"}}: field is immutable
```

Service o'zgarmadi (`unchanged`), Deployment esa rad etildi. Server mavjud ReplicaSet'lar va pod'lar bilan aloqani saqlash uchun o'zgartirishga yo'l qo'ymaydi.

Uchinchi: pod'dan label olib tashlash. `app` label'ini bitta pod'dan olib tashlaymiz (`-L app` shu label'ni alohida ustun qiladi):

```bash
kubectl -n l45 label pod ingest-api-6c4bc7b5bb-j7h54 app-
kubectl -n l45 get pods -L app
kubectl -n l45 get pod ingest-api-6c4bc7b5bb-j7h54 -o jsonpath='ownerReferences={.metadata.ownerReferences}{"\n"}'
```

```text
pod/ingest-api-6c4bc7b5bb-j7h54 unlabeled
NAME                          READY   STATUS    RESTARTS   AGE   APP
ingest-api-6c4bc7b5bb-j7h54   1/1     Running   0          13s
ingest-api-6c4bc7b5bb-jhsx9   1/1     Running   0          3s    ingest-api
ingest-api-6c4bc7b5bb-pn4rg   1/1     Running   0          13s   ingest-api
ingest-api-6c4bc7b5bb-prkgp   1/1     Running   0          13s   ingest-api
ownerReferences=
```

Label olib tashlanganidan keyin 3 soniya ichida ReplicaSet yangi pod (`jhsx9`, `AGE 3s`) yaratdi. Eski pod `Running` holatida qoldi, lekin `ownerReferences` bo'sh: u endi hech kimniki emas. `l45` dagi Service'ning endpoint'lari ham yangilandi va orphan pod ro'yxatdan chiqdi. Selector'ning `!=` semantikasini ham real klasterda tekshirish mumkin: `kubectl get pods -l 'app!=ingest-api'` aynan shu label'siz pod'ni qaytaradi (label yo'q holati ham mos), `-l '!app'` ham, `-l 'app,tier in (backend)'` esa faqat label'i bor uchta pod'ni.

```bash
kubectl -n l45 get endpointslice
```

```text
NAME         ADDRESSTYPE   PORTS     ENDPOINTS                             AGE
ingest-api   IPv4          80        10.42.0.117,10.42.0.118,10.42.0.120   35s
ingest-typo  IPv4          <unset>   <unset>                               2s
```

Real klasterda ham `ingest-typo` (selector `app=ingest-apii`) uchun `ENDPOINTS` `<unset>`, to'g'ri Service'da uchta IP: aynan laboratoriya modeli ko'rsatganidek. Modelda bir farq bor: pod'dan label olib tashlanganda model `ownerReferences` ni qoldiradi, real klaster esa uni olib tashlaydi (yuqoridagi `ownerReferences=` bo'sh). Selector bo'yicha sanash va yangi pod yaratish ikkala holatda bir xil.

### Mashq: selector matcher

`kubectl get -l`, Service va ReplicaSet ichida ishlaydigan mantiqni o'zingiz yozing. Starter faqat `key=value` shartlarini biladi, qolgan shartlarni jimgina o'tkazib yuboradi (xuddi Service'dagi xato kabi, "jim" natija).

```ops run
function matches(selector: string, labels: Record<string, string>): boolean {
  // TODO: != , in, notin, mavjudlik (key) va !key shartlari; qavs ichidagi vergul
  for (const term of selector.split(",").map((t) => t.trim()).filter(Boolean)) {
    const m = term.match(/^([^=!\s]+)==?(.*)$/);
    if (m && labels[m[1]] !== m[2]) return false;
  }
  return true;
}

const pod = { app: "ingest-api", tier: "backend", version: "v1" };
console.log(matches("app=ingest-api,tier=backend", pod), matches("version in (v1,v2)", pod), matches("!canary", pod));
```

```ops test
const P = { app: "ingest-api", tier: "backend", version: "v1" };
check("equality: app=ingest-api,tier=backend mos, tier=cache mos emas", () => matches("app=ingest-api,tier=backend", P) && !matches("app=ingest-api,tier=cache", P));
check("!=: label yo'q bo'lsa mos, boshqa qiymat bo'lsa mos, teng bo'lsa mos emas", () => matches("canary!=true", P) && matches("tier!=cache", P) && !matches("tier!=backend", P));
check("in: qavs ichidagi vergul shartlarni ajratmaydi", () => matches("version in (v1,v2),tier=backend", P) && !matches("version in (v2,v3),tier=backend", P));
check("notin: label yo'q yoki ro'yxatda emas bo'lsa mos", () => matches("env notin (dev,prod)", P) && matches("tier notin (cache)", P) && !matches("tier notin (backend,cache)", P));
check("key va !key: mavjudlik", () => matches("app", P) && !matches("canary", P) && matches("!canary", P) && !matches("!app", P));
check("bo'sh selector hammaga mos, boshqa labels bilan ham", () => matches("", P) && matches("  ", {}) && !matches("app=x", {}));
check("aralash: o'zgacha qiymatli label va ikkita tenglik belgisi", () => matches("env==prod,tier!=cache,region in (eu , us)", { env: "prod", region: "us" }));
```

## Qachon qo'llamaslik kerak

- **Label'ni ma'lumot saqlash uchun ishlatmang.** Commit SHA, URL, uzun tavsif annotation'ga. Label qiymatidagi cheklovlar uzun yoki erkin matnni sig'dirmaydi.
- **Selector'ni "keng" qilmang.** `app=api` kabi umumiy label bir nechta Deployment'da bo'lsa, ReplicaSet va Service ularning pod'larini aralashtiradi. Har Deployment uchun noyob (kamida `app` + `component`) selector tanlang. Selector'ni keyin o'zgartirib bo'lmaydi.
- **Label'ni "o'zgaruvchan holat" uchun ishlatmang.** Label o'zgarishi selector natijalarini o'zgartiradi (Service endpoint'lari, ReplicaSet hisobi). Sinov uchun pod'ni orphan qilish foydali, lekin doimiy holat belgisi sifatida (`status=ready`) ishlatish boshqarilmaydigan natija beradi.
- **`kubectl edit` bilan spec'ni qo'lda o'zgartirish.** Git'dagi manifest bilan klaster farq qiladi (drift, 80-darsda). Doimiy o'zgarish manifest orqali.
- **`status` ni "tuzatmoqchi" bo'lmang.** U controller'ning natijasi. Noto'g'ri bo'lsa, `spec` yoki controller'ni tuzating.

## Production'da

- Har manifest'ga izchil label'lar qo'ying: `app.kubernetes.io/name`, `app.kubernetes.io/component`, `app.kubernetes.io/version`. Dashboard'lar, log va metrikalar (13-modul) shu label'lar bo'yicha guruhlanadi.
- Service ishlamasa, tartib: `kubectl get endpointslice`, `kubectl get pods --show-labels`, `kubectl describe svc` dagi `Selector` va `Endpoints`. Birinchi buyruq 80% hollarda javob beradi.
- CI'da deploy'dan keyin `kubectl rollout status` yoki `kubectl wait --for=condition=Available` ishlating: ular `generation` va `observedGeneration` ni o'zlari hisobga oladi. O'z skriptingizda `status.readyReplicas` ni faqat `observedGeneration == generation` bo'lgandagina ishoning.
- Orphan pod'ni debug uchun ishlatishingiz mumkin: `kubectl label pod X app-` trafikdan va ReplicaSet'dan ajratadi, yangi pod esa darrov o'rniga keladi. Tekshiruv tugagach orphan pod'ni o'chiring: uni hech kim tozalamaydi.
- Obyekt sxemasini `kubectl explain <resurs>.<yo'l>` bilan o'qing (masalan `kubectl explain pod.spec.containers.resources`): bu serverning real sxemasi, versiyaga mos keladi.

## Xulosa

- Obyekt: `apiVersion`, `kind`, `metadata`, `spec` (siz yozasiz) va `status` (controller yozadi). Server default qiymatlar va tizim maydonlarini qo'shadi.
- `generation` har `spec` o'zgarishida oshadi, `observedGeneration` controller ko'rgan oxirgi qiymat: ular teng bo'lmaguncha `status` yangi `spec`ga tegishli emas.
- Label identifikatsiya va tanlash uchun (63 belgigacha, cheklangan belgilar), annotation tanlanmaydigan ixtiyoriy metadata uchun (jami 256 KiB gacha).
- Selector'lar equality va set-based turda, shartlar AND bilan birlashadi; `!=` va `notin` label yo'q bo'lsa ham mos keladi.
- Service, ReplicaSet va boshqalar pod'larni nom bilan emas, label bilan topadi: selector xatosi jim ishlamaslikka olib keladi (`ENDPOINTS <unset>`), Deployment selector'i esa yaratilgandan keyin o'zgarmaydi.
