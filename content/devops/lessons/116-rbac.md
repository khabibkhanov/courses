---
n: 116
slug: rbac
title: "Kubernetes xavfsizligi: RBAC, ServiceAccount va Pod Security Standards"
summary: "Kim klasterda nima qila oladi va qanday pod'larga ruxsat beriladi. RBAC: Role, ClusterRole, RoleBinding, ClusterRoleBinding, faqat ruxsat beruvchi (allow-only) qoidalar, subresource va `resourceNames`, `kubectl auth can-i`. ServiceAccount: bound token (TokenRequest, 1 soatlik default), pod'ga projected volume bilan ulanishi, `automountServiceAccountToken: false`, token claim'lari. Pod Security Standards (privileged, baseline, restricted) va Pod Security Admission: `enforce`, `audit`, `warn` namespace label'lari. k3s'da `kubectl auth can-i`, Role va RoleBinding, token olinib alohida kubeconfig bilan sinaladi, `edit` roli bilan ortiqcha huquq ko'rsatiladi, `restricted` namespace'ga pod rad etiladi va Deployment pod'larsiz qoladi. Laboratoriya: `ops.rbac` va `ops.policy.podSecurity`, mashqda xavfli Role qoidalarini topuvchi funksiya."
duration: 65
sources:
  - id: k8s-rbac
    note: "Role, ClusterRole, binding'lar, allow-only qoidalar, subresource va resourceNames, privilege escalation oldini olish (escalate va bind verb'lari)"
  - id: k8s-service-accounts
    note: "Bound token (TokenRequest), projected volume, avtomatik rotatsiya, `automountServiceAccountToken`, legacy Secret token'lar"
  - id: k8s-pss
    note: "Privileged, baseline va restricted profillar talablari (capabilities, seccomp, runAsNonRoot, hostPath)"
  - id: k8s-psa
    note: "Namespace label'lari: enforce, audit, warn va versiya label'i; workload resource'lar uchun xatti-harakat; exemption'lar"
quiz:
  - q: "`ClusterRole` `deployer` (Deployment'larni `patch` qilish) `RoleBinding` orqali `staging` namespace'ida `ci` ServiceAccount'iga bog'langan. `ci` `prod` namespace'ida Deployment'ni `patch` qila oladimi?"
    options:
      - "Ha: ClusterRole klaster bo'ylab amal qiladi"
      - "Ha, agar `prod`da ham `RoleBinding` bo'lmasa lekin ClusterRole mavjud bo'lsa"
      - "Yo'q: RoleBinding ClusterRole'ning huquqlarini faqat o'z namespace'iga (`staging`) cheklaydi"
      - "Yo'q: ServiceAccount boshqa namespace'dagi resursga umuman kira olmaydi"
    answer: 2
    explain: "RoleBinding qaysi rolga bog'lanishidan qat'i nazar, ruxsatni o'z namespace'iga cheklaydi: ClusterRole shu yerda qayta ishlatiladigan qoidalar to'plami xolos. Klaster bo'ylab ruxsat uchun `ClusterRoleBinding` kerak. ServiceAccount boshqa namespace'ga kira oladi, agar o'sha yerda yoki klaster darajasida binding bo'lsa."
  - q: "Namespace'ga `pod-security.kubernetes.io/enforce=restricted` label'i qo'yildi. Namespace'da allaqachon ishlayotgan root pod bor edi. Nima bo'ladi?"
    options:
      - "Pod ishlashda davom etadi; label faqat yangi pod'lar uchun tekshiriladi, label qo'yilganda esa ogohlantirish chiqadi"
      - "Pod darhol o'chiriladi (evict)"
      - "Pod `Pending` holatiga o'tadi"
      - "Label qo'yilmaydi: API server mavjud pod'lar sababli rad etadi"
    answer: 0
    explain: "Pod Security Admission pod yaratilganda ishlaydi, mavjud pod'larni to'xtatmaydi. `kubectl label` esa (ayniqsa `--dry-run=server` bilan) buzilishlar ro'yxatini ogohlantirish sifatida beradi: shu yo'l bilan enforce'ni xavfsiz joriy qilasiz."
  - q: "`restricted` namespace'da Deployment `kubectl apply` qilindi: buyruq `deployment.apps/api created` deb javob berdi, lekin `READY 0/1`. Sabab va qayerdan ko'rish kerak?"
    options:
      - "Image tortilmayapti; `kubectl describe pod` bilan ko'rish kerak"
      - "Deployment controller xato; `kube-controller-manager` log'iga qarash kerak"
      - "Scheduler resurs topolmayapti; `Pending` pod bor"
      - "Enforce workload obyektiga emas, hosil bo'ladigan pod'ga qo'llanadi: ReplicaSet pod yarata olmayapti. Sabab `kubectl get events` dagi `FailedCreate` xabarida (`violates PodSecurity`)"
    answer: 3
    explain: "Hujjat: audit va warn workload resource'larga ham qo'llanadi (apply paytida `Warning` chiqadi), enforce esa faqat pod'ga. Shuning uchun Deployment yaratiladi, pod'lar esa yaratilmaydi va `kubectl get pods` bo'sh: xabar ReplicaSet event'larida."
  - q: "Pod'ning manifestida `serviceAccountName` yo'q va namespace'da hech qanday RoleBinding yo'q. Pod ichida `/var/run/secrets/kubernetes.io/serviceaccount/token` bor. Bu qanday xavf va qanday kamaytiriladi?"
    options:
      - "Xavf yo'q: `default` ServiceAccount'ning huquqlari yo'q va token baribir foydasiz"
      - "Pod ichidagi jarayon token bilan API'ga murojaat qila oladi (hech bo'lmasa `system:authenticated` huquqlari bilan). Pod API'ga murojaat qilmasa `automountServiceAccountToken: false` qiling va har ilova uchun alohida minimal ServiceAccount yarating"
      - "Token faqat node ichida ishlaydi, tashqaridan emas"
      - "Token Secret ichida abadiy turadi va uni faqat klaster admini o'chira oladi"
    answer: 1
    explain: "Token bound (qisqa muddatli, pod'ga bog'langan) va default SA'da odatda huquq yo'q, lekin ilova buzilsa hujumchi u bilan API'ni so'raydi va binding qo'shilsa avtomatik kengayadi. Kerak bo'lmasa tokenni umuman ulamang. Legacy abadiy Secret token'lar 1.24 dan beri avtomatik yaratilmaydi."
  - q: "Loyihadagi jamoa CI uchun ServiceAccount'ga `edit` ClusterRole'ni RoleBinding bilan berdi: \"faqat deploy qilish uchun\". Laboratoriyadagi real tajriba bu haqda nimani ko'rsatdi?"
    options:
      - "`edit` ham pod yarata oladi, ham namespace'dagi Secret'larni o'qiy oladi (`get secrets`: yes); CI uchun kerakli verb'larni alohida Role bilan berish kerak"
      - "`edit` faqat Deployment'larni o'zgartira oladi"
      - "`edit` boshqa namespace'larga ham ruxsat beradi"
      - "`edit` hech qanday Secret ruxsati bermaydi"
    answer: 0
    explain: "Tajribada `builder` SA `get secrets`, `create pods` va `create pods/exec` uchun `yes`, `rolebindings` uchun `no` oldi: `edit` RBAC obyektlarini o'zgartira olmaydi, lekin Secret'ni o'qish va pod yaratish ruxsati ko'p narsaga yetadi. Tayyor rol qulay, lekin odatda kerakdan ko'p beradi: faqat `deployments` ustida `get`, `patch` yetsa, o'sha Role'ni yozing."
  - q: "`kubectl --token=$T get secrets` buyrug'i admin sertifikati bor kubeconfig bilan, cheklangan ServiceAccount token'i bilan ishlatildi, natija: Secret'lar ro'yxati chiqdi. Nima uchun?"
    options:
      - "Token noto'g'ri yaratilgan, ServiceAccount'ning ruxsati bor"
      - "kubectl token'ni umuman e'tiborsiz qoldiradi"
      - "RBAC ServiceAccount token'larini tekshirmaydi"
      - "kubeconfig'dagi klient sertifikati ustun keldi: so'rov token bilan emas, `system:admin` sifatida ketdi (`kubectl auth whoami` buni ko'rsatadi)"
    answer: 3
    explain: "Laboratoriyada `kubectl --token=... auth whoami` `system:admin` ni qaytardi. Rol sinash uchun faqat token (sertifikatsiz) saqlangan alohida kubeconfig ishlating yoki `--as` va `kubectl auth can-i` ishlating. Aks holda \"RBAC ishlayapti\" degan xulosa soxta bo'ladi."
  - q: "`restricted` profil `NET_BIND_SERVICE` dan boshqa hamma capability'ni taqiqlaydi. Pod `capabilities: { drop: [\"ALL\"] }` qo'ymagan, hech narsa qo'shmagan. U `restricted` dan o'tadimi?"
    options:
      - "O'tadi: hech narsa qo'shilmagan, demak xavfsiz"
      - "O'tadi, agar `runAsNonRoot` bor bo'lsa"
      - "O'tmaydi: restricted konteyner `drop: [\"ALL\"]` ni aniq belgilashini talab qiladi (`unrestricted capabilities` xabari)"
      - "Faqat `warn` rejimida o'tadi"
    answer: 2
    explain: "Restricted talabi: `capabilities.drop` ichida `ALL` bo'lishi shart. Runtime'ning default capability'lari (bu klasterda 14 ta) hech narsa qo'shmasangiz ham beriladi, shuning uchun bo'sh qoldirish yetarli emas. Laboratoriya va real klasterdagi xabar bir xil."
task:
  title: "Xavfli RBAC qoidalarini topish"
  prompt: |
    `auditRules(manifests)` funksiyasini yozing: ko'p hujjatli YAML'dagi `Role` va `ClusterRole` qoidalarini tekshiradi va topilmalar ro'yxatini qaytaradi. Har topilma `Kind/nom: sabab` ko'rinishida.

    Har qoida (`rules[]` elementi) uchun, shu tartibda:

    - `wildcard`: `verbs` yoki `resources` ichida `"*"` bor.
    - `secrets-read`: resurslarda `secrets` (yoki `"*"`) bor va verb'lardan biri `get`, `list`, `watch` yoki `"*"`. `list` va `watch` ham qiymatni ochadi.
    - `exec`: resurslarda `pods/exec` (yoki `"*"`) bor va verb `create` (yoki `"*"`).

    Bir qoida bir nechta topilma bera oladi. Boshqa turdagi (`Deployment` va h.k.) hujjatlar e'tiborga olinmaydi. Starter faqat `verbs: ["*"]` ni topadi.
  lang: ts
  starter: |
    // Role va ClusterRole qoidalaridagi xavfli ruxsatlarni topadi. Har topilma: "Kind/nom: sabab".
    function auditRules(manifests: string): string[] {
      const out: string[] = [];
      for (const doc of ops.yaml.parseAll(manifests) as any[]) {
        if (doc?.kind !== "Role" && doc?.kind !== "ClusterRole") continue;
        const id = `${doc.kind}/${doc.metadata.name}`;
        for (const rule of doc.rules ?? []) {
          // TODO: wildcard, secrets o'qish, pods/exec
          if ((rule.verbs ?? []).includes("*")) out.push(`${id}: wildcard`);
        }
      }
      return out;
    }

    const roles = `apiVersion: rbac.authorization.k8s.io/v1
    kind: Role
    metadata: { name: god, namespace: prod }
    rules:
    - { apiGroups: ["*"], resources: ["*"], verbs: ["*"] }
    ---
    apiVersion: rbac.authorization.k8s.io/v1
    kind: ClusterRole
    metadata: { name: debugger }
    rules:
    - { apiGroups: [""], resources: ["pods/exec"], verbs: ["create"] }`;
    console.log(auditRules(roles));
  solution: |
    function auditRules(manifests: string): string[] {
      const out: string[] = [];
      const reads = ["get", "list", "watch"];
      for (const doc of ops.yaml.parseAll(manifests) as any[]) {
        if (doc?.kind !== "Role" && doc?.kind !== "ClusterRole") continue;
        const id = `${doc.kind}/${doc.metadata.name}`;
        for (const rule of doc.rules ?? []) {
          const verbs: string[] = rule.verbs ?? [], res: string[] = rule.resources ?? [];
          const anyRes = (names: string[]) => res.some((r) => r === "*" || names.includes(r));
          if (verbs.includes("*") || res.includes("*")) out.push(`${id}: wildcard`);
          if (anyRes(["secrets"]) && verbs.some((v) => v === "*" || reads.includes(v))) out.push(`${id}: secrets-read`);
          if (anyRes(["pods/exec"]) && verbs.some((v) => v === "*" || v === "create")) out.push(`${id}: exec`);
        }
      }
      return out;
    }

    const roles = `apiVersion: rbac.authorization.k8s.io/v1
    kind: Role
    metadata: { name: god, namespace: prod }
    rules:
    - { apiGroups: ["*"], resources: ["*"], verbs: ["*"] }
    ---
    apiVersion: rbac.authorization.k8s.io/v1
    kind: ClusterRole
    metadata: { name: debugger }
    rules:
    - { apiGroups: [""], resources: ["pods/exec"], verbs: ["create"] }`;
    console.log(auditRules(roles));
  solutionNotes: |
    - Har qoida alohida tekshiriladi, chunki RBAC qoidalari additiv: bitta Role ichidagi bir nechta qoida alohida ruxsat beradi. Topilmalar qoida darajasida, Role darajasida emas.
    - `"*"` ikki joyda ma'noli: `verbs` ichida (hamma amal) va `resources` ichida (hamma resurs, shu jumladan `secrets` va `pods/exec`). Shuning uchun `anyRes` yordamchisi `"*"` ni ham sanaydi.
    - `list` va `watch` ni `secrets-read` ga kiritish kerak: ular `get` bo'lmasa ham `data` ni qaytaradi.
    - `pods/exec` subresource: `pods` ruxsati exec'ni bermaydi, uning uchun `create` verb'i `pods/exec` ustida alohida kerak. Test `secrets` ustida `create` xavfli emasligini ham tekshiradi: yozish va o'qish boshqa ruxsatlar.
  checklist:
    - "Faqat Role va ClusterRole hujjatlari tekshiriladi"
    - "Har qoida alohida tekshiriladi va bir nechta topilma berishi mumkin"
    - "`secrets-read` ga `get`, `list`, `watch` va `*` kiradi"
    - "`exec` `pods/exec` va `create` verb'i bilan aniqlanadi"
---

## Muammo

CI'dagi `deploy` job'i klasterga `kubectl apply` qiladi. Uning kubeconfig'ida klaster admin sertifikati: "boshqa narsa ishlamadi". Bir kuni dependency'dagi zararli kod CI job'ini ishga tushiradi va bu sertifikat bilan barcha namespace'dagi Secret'larni o'qiydi. Boshqa safar dasturchi `ingest-api` uchun `Deployment` yozadi va `privileged: true` bilan `hostPath` ulaydi: "log'larni node'dan o'qish uchun". Pod'ga kirgan hujumchi endi node'ning o'ziga ega.

Ikkala holatda ham ikki savol berilmagan: **kim nima qila oladi** (autentifikatsiya qilingan har bir subject uchun avtorizatsiya) va **qanday pod'larga ruxsat beriladi** (pod'ning o'zi xavfli sozlamalar bilan kelmasligi). Birinchisini RBAC, ikkinchisini Pod Security Admission hal qiladi. Ularning o'rtasida ServiceAccount: pod'ning API'ga kirish identifikatori.

## Asosiy g'oya

### RBAC: faqat ruxsat beruvchi qoidalar

Kubernetes API'ga har bir so'rov uch bosqichdan o'tadi: **authentication** (kim?), **authorization** (qila oladimi?), **admission** (ruxsat berilgan bo'lsa ham siyosatga mos keladimi?). RBAC ikkinchi bosqich. Uning modeli oddiy:

- **Role** (namespace ichida) yoki **ClusterRole** (klaster darajasida yoki namespace'lar bo'ylab qayta ishlatiladigan) qoidalar ro'yxati: `apiGroups`, `resources`, `verbs`, ixtiyoriy `resourceNames`.
- **RoleBinding** yoki **ClusterRoleBinding** rolni **subject**larga bog'laydi: `User`, `Group` yoki `ServiceAccount`.
- Qoidalar **faqat ruxsat beradi**: deny yo'q. Ruxsat: bog'langan hamma rollar qoidalarining yig'indisi. Hech biri mos kelmasa so'rov rad etiladi.

Namespace'ga bog'lanish qoidasi: `RoleBinding` rol turidan qat'i nazar ruxsatni o'z namespace'iga cheklaydi. `ClusterRole` + `RoleBinding` kombinatsiyasi "umumiy shablon rolni bitta namespace'da ishlatish" uchun, `ClusterRole` + `ClusterRoleBinding` esa hamma namespace'larga ruxsat beradi.

| Obyekt | Qamrov | Misol |
|---|---|---|
| Role + RoleBinding | bitta namespace | `l116` da `pods` o'qish |
| ClusterRole + RoleBinding | bitta namespace (qoidalar qayta ishlatiladi) | `deployer` ni faqat `staging` da |
| ClusterRole + ClusterRoleBinding | butun klaster | `view` hamma namespace'da; `nodes`, `namespaces` kabi klaster resurslari |

Qoidaning tuzilishi: `resources: ["pods"]` va `["pods/log"]` alohida: **subresource** (`log`, `exec`, `scale`, `status`) o'z ruxsatiga ega. `pods` ruxsati `exec`ni bermaydi. `resourceNames` aniq nomli obyektga cheklaydi (115-darsdagi `db` Secret'i), lekin `list` va `create` uchun nom bo'yicha cheklab bo'lmaydi.

Eng xavfli kichik narsalar (Kubernetes RBAC good practices bo'yicha):

- Wildcard (`*`) kelajakdagi resurslarni ham qamraydi.
- `system:masters` guruhi RBAC'dan to'liq o'tadi va binding'ni olib tashlash bilan bekor qilib bo'lmaydi.
- `secrets` bo'yicha `list` va `watch` qiymatlarni ochadi (115-dars).
- Pod yaratish ruxsati o'sha namespace'dagi Secret'larni va ServiceAccount'larni pod orqali ishlatish imkonini beradi.
- `escalate`, `bind`, `impersonate` verb'lari RBAC'ning o'z himoyasini aylanib o'tadi. Odatda Role yaratuvchi foydalanuvchi o'zida bo'lmagan ruxsatni bera olmaydi, shu verb'lar bundan mustasno.

### ServiceAccount: pod'ning kimligi

Foydalanuvchilar uchun Kubernetes'da `User` obyekti yo'q (sertifikat yoki OIDC token keladi). ServiceAccount esa haqiqiy API obyekti, namespace'ga tegishli, username shakli `system:serviceaccount:<ns>:<nom>`. Har namespace'da `default` SA bor va pod `serviceAccountName`siz unga ulanadi.

Token mexanizmi 1.22 dan beri o'zgargan: kubelet `TokenRequest` API orqali **qisqa muddatli, avtomatik yangilanadigan** token oladi va pod'ga projected volume sifatida ulaydi (`/var/run/secrets/kubernetes.io/serviceaccount/token`). Muddat default'da 1 soat (`expirationSeconds`, kamida 10 daqiqa), kubelet muddat tugashidan oldin yangilaydi. 1.24 gacha har SA uchun **muddatsiz** token Secret'i avtomatik yaratilar edi: endi yaratilmaydi, qo'lda yaratilsa ham muddatsiz va qaytarib bo'lmaydigan statik credential bo'ladi.

Token JWT: `sub` (`system:serviceaccount:ns:nom`), `aud`, `exp`, `kubernetes.io` claim'lari (namespace, SA, bog'langan pod). API server tekshirganda muddat, audience va bog'langan obyekt (pod hali bormi) ni ko'radi. Bound token pod o'chirilishi bilan yaroqsiz bo'ladi.

Pod API'ga murojaat qilmasa, tokenni umuman ulamang: pod yoki SA'da `automountServiceAccountToken: false`. Ilova buzilsa (RCE) hujumchining birinchi qadami fayl tizimidan shu tokenni topish.

### Pod Security Standards va Admission

RBAC "kim pod yarata oladi"ni hal qiladi, lekin yaratilgan pod'ning mazmunini emas. Pod Security Standards (PSS) uch profilni belgilaydi:

| Profil | Maqsad | Asosiy cheklovlar |
|---|---|---|
| privileged | cheklov yo'q | tizim komponentlari (CNI, storage driver) uchun |
| baseline | ma'lum privilege escalation'ni to'sadi | `privileged`, host namespace'lar (`hostNetwork`, `hostPID`), `hostPath`, default'dan tashqari capability'lar |
| restricted | hardening best practice | baseline + non-root, `allowPrivilegeEscalation: false`, `drop: ["ALL"]` (faqat `NET_BIND_SERVICE` qaytarish mumkin), seccomp `RuntimeDefault` yoki `Localhost`, cheklangan volume turlari |

**Pod Security Admission** (1.25 dan stable) namespace label'lariga qarab ishlaydi:

```yaml
pod-security.kubernetes.io/enforce: restricted
pod-security.kubernetes.io/enforce-version: latest
pod-security.kubernetes.io/warn: restricted
pod-security.kubernetes.io/audit: restricted
```

Uch rejim: `enforce` pod'ni rad etadi; `warn` foydalanuvchiga ogohlantirish beradi; `audit` audit log'ga annotatsiya yozadi, lekin ruxsat beradi. Odatda avval `warn` va `audit`, keyin `enforce` joriy qilinadi. `-version` label'i profilni muayyan Kubernetes minor versiyasi talablariga mahkamlaydi (`latest` default).

## Chuqurroq: nozik joylar

**Allow-only va additivlik.** Binding qo'shish ruxsatni faqat kengaytiradi. Shuning uchun "bitta Role'ni qisqartirdim, lekin kirish davom etyapti" holatida boshqa binding bo'lishi mumkin: `kubectl get rolebindings,clusterrolebindings -A -o wide` va `kubectl auth can-i --list` bilan tekshiring. Aggregated ClusterRole'lar (`view`, `edit`, `admin` kabi tayyor rollar) o'z qoidalarini label selector bilan yig'adi: CRD qo'shilsa ularning huquqlari o'zgarishi mumkin.

**Authorization va admission.** `can-i` faqat RBAC'ni ko'radi, pod rad etilishi sababi PSA yoki boshqa admission webhook bo'lishi mumkin (118-dars).

**PSA workload'larga qanday qo'llanadi.** Hujjat: `audit` va `warn` Deployment, Job kabi workload resource'larga ham (pod shabloniga) qo'llanadi, `enforce` esa faqat hosil bo'lgan pod'ga. Shuning uchun `restricted` namespace'da Deployment "yaratiladi", pod'lari yaratilmaydi: sabab ReplicaSet event'larida. PSA mavjud pod'larga tegmaydi: faqat yaratish va yangilashda tekshiradi (pod spec'ning ko'p maydonlari o'zgarmas, shuning uchun amalda qayta yaratishda).

**Exemption'lar.** PSA konfiguratsiyasida username, runtimeClass yoki namespace bo'yicha istisno belgilash mumkin. Hujjat controller ServiceAccount'larini (masalan `replicaset-controller`) istisno qilmaslikni aytadi: aks holda shu workload'ni yarata oladigan har kim istisnoga tushadi.

**PSA'ning chegarasi.** U namespace darajasida va qat'iy profillar bilan ishlaydi: "faqat bizning registry'dagi image'lar" yoki "har pod'da `team` label'i" kabi qoidalar yo'q. Buning uchun admission siyosat dvigatellari (Kyverno, Gatekeeper, ValidatingAdmissionPolicy) kerak: 118-darsda.

## Misol: laboratoriya

Birinchi tajriba: Role va RoleBinding. `reporter` ServiceAccount'i faqat `l116` namespace'idagi pod'lar va ularning log'larini o'qiy oladi. Laboratoriya `kubectl auth can-i` va API qaroriga mos javob beradi.

```ops run
const objs = `apiVersion: v1
kind: ServiceAccount
metadata: { name: reporter, namespace: l116 }
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: { name: pod-reader, namespace: l116 }
rules:
- apiGroups: [""]
  resources: ["pods", "pods/log"]
  verbs: ["get", "list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: { name: reporter-reads-pods, namespace: l116 }
subjects:
- { kind: ServiceAccount, name: reporter, namespace: l116 }
roleRef: { kind: Role, name: pod-reader, apiGroup: rbac.authorization.k8s.io }`;
const sa = { serviceAccount: "l116:reporter" };
const asks: [string, any][] = [
  ["get pods (l116)", { verb: "get", resource: "pods", namespace: "l116" }],
  ["get pods/log (l116)", { verb: "get", resource: "pods", subresource: "log", namespace: "l116" }],
  ["delete pods (l116)", { verb: "delete", resource: "pods", namespace: "l116" }],
  ["create pods/exec (l116)", { verb: "create", resource: "pods", subresource: "exec", namespace: "l116" }],
  ["get secrets (l116)", { verb: "get", resource: "secrets", namespace: "l116" }],
  ["get pods (kube-system)", { verb: "get", resource: "pods", namespace: "kube-system" }],
];
ops.table(asks.map(([nom, q]) => ({ so_rov: nom, natija: ops.rbac.authorize(sa, q, objs).allowed ? "yes" : "no" })));
console.log(ops.rbac.authorize(sa, asks[5][1], objs).reason);
console.log(ops.rbac.identity(sa));
```

```text
 so_rov                  | natija
-------------------------+--------
 get pods (l116)         | yes
 get pods/log (l116)     | yes
 delete pods (l116)      | no
 create pods/exec (l116) | no
 get secrets (l116)      | no
 get pods (kube-system)  | no
User "system:serviceaccount:l116:reporter" cannot get resource "pods" in API group "" in the namespace "kube-system"
{
  "user": "system:serviceaccount:l116:reporter",
  "groups": [
    "system:serviceaccounts",
    "system:serviceaccounts:l116",
    "system:authenticated"
  ]
}
```

Faqat ikki qator `yes`: `pods` va `pods/log` (subresource alohida yozilgani uchun ishlaydi). `delete`, `pods/exec`, `secrets` va boshqa namespace rad etiladi. Xabar formati real API server xabari bilan bir xil. Pastda subject'ning haqiqiy kimligi: SA username'i va avtomatik qo'shiladigan guruhlar (`system:serviceaccounts:l116`: namespace'dagi hamma SA'ga bir vaqtda ruxsat berishni mumkin qiladi).

Ikkinchi tajriba: ClusterRole va ikki xil binding. `deployer` ClusterRole'ini `ci` SA'ga faqat `staging` da, `platform` guruhiga esa hamma namespace'da beramiz.

```ops run
const objs = `apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata: { name: deployer }
rules:
- apiGroups: ["apps"]
  resources: ["deployments", "deployments/scale"]
  verbs: ["get", "list", "patch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: { name: ci-deploys, namespace: staging }
subjects: [{ kind: ServiceAccount, name: ci, namespace: ci }]
roleRef: { kind: ClusterRole, name: deployer, apiGroup: rbac.authorization.k8s.io }
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata: { name: ci-deploys-everywhere }
subjects: [{ kind: Group, name: platform, apiGroup: rbac.authorization.k8s.io }]
roleRef: { kind: ClusterRole, name: deployer, apiGroup: rbac.authorization.k8s.io }`;
const req = (ns: string) => ({ verb: "patch", resource: "deployments", apiGroup: "apps", namespace: ns });
const ci = { serviceAccount: "ci:ci" };
const alice = { user: "alice", groups: ["platform"] };
ops.table([
  { subject: "SA ci:ci", namespace: "staging", natija: ops.rbac.authorize(ci, req("staging"), objs).allowed },
  { subject: "SA ci:ci", namespace: "prod", natija: ops.rbac.authorize(ci, req("prod"), objs).allowed },
  { subject: "alice (platform)", namespace: "staging", natija: ops.rbac.authorize(alice, req("staging"), objs).allowed },
  { subject: "alice (platform)", namespace: "prod", natija: ops.rbac.authorize(alice, req("prod"), objs).allowed },
]);
console.log(ops.rbac.authorize(alice, req("prod"), objs).reason);
console.log("--- kubectl auth can-i --list (ci:ci, staging)");
ops.rbac.canI(ci, objs, { namespace: "staging" });
```

```text
 subject          | namespace | natija
------------------+-----------+--------
 SA ci:ci         | staging   | true
 SA ci:ci         | prod      | false
 alice (platform) | staging   | true
 alice (platform) | prod      | true
RBAC: allowed by ClusterRoleBinding "ci-deploys-everywhere" of ClusterRole "deployer" to Group "platform"
--- kubectl auth can-i --list (ci:ci, staging)
Resources                Non-Resource URLs   Resource Names   Verbs
deployments.apps         []                  []               [get list patch]
deployments/scale.apps   []                  []               [get list patch]
```

Bir xil ClusterRole: `ci` uchun `RoleBinding` orqali faqat `staging`, `platform` guruhi uchun `ClusterRoleBinding` orqali `prod` ham. Sabab qatori qaysi binding ruxsat berganini aniq aytadi: audit paytida "bu huquq qayerdan keldi?" savoliga javob shu. `can-i --list` jadvali shu namespace'dagi subject'ning barcha qoidalarini bitta ro'yxatda beradi.

Uchinchi tajriba: Pod Security Standards. Bir pod'ning to'rtta variantini `baseline` va `restricted` bo'yicha tekshiramiz va buzilishlar sonini ko'ramiz. Xabar matnlari Kubernetes manba kodidan.

```ops run
const pod = (sc: string, csc: string) => `apiVersion: v1
kind: Pod
metadata: { name: api }
spec:
  ${sc}
  containers:
  - name: app
    image: ingest-api:1.4
    ${csc}`;
const variants: [string, string][] = [
  ["hech narsa yo'q", pod("", "")],
  ["privileged", pod("hostNetwork: true", "securityContext: { privileged: true }")],
  ["non-root, qolgani yo'q", pod("securityContext: { runAsNonRoot: true }", "")],
  ["to'liq restricted", pod("securityContext: { runAsNonRoot: true, seccompProfile: { type: RuntimeDefault } }", "securityContext: { allowPrivilegeEscalation: false, capabilities: { drop: [ALL] } }")],
];
ops.table(variants.map(([nom, y]) => ({
  pod: nom,
  baseline: ops.policy.podSecurity(y, "baseline").violations.length,
  restricted: ops.policy.podSecurity(y, "restricted").violations.length,
})));
console.log(ops.policy.podSecurity(variants[0][1], "restricted").message);
console.log(ops.policy.podSecurity(variants[1][1], "baseline").message);
```

```text
 pod                    | baseline | restricted
------------------------+----------+------------
 hech narsa yo'q        | 0        | 4
 privileged             | 2        | 6
 non-root, qolgani yo'q | 0        | 3
 to'liq restricted      | 0        | 0
would violate PodSecurity "restricted:latest": allowPrivilegeEscalation != false (container "app" must set securityContext.allowPrivilegeEscalation=false), unrestricted capabilities (container "app" must set securityContext.capabilities.drop=["ALL"]), runAsNonRoot != true (pod or container "app" must set securityContext.runAsNonRoot=true), seccompProfile (pod or container "app" must set securityContext.seccompProfile.type to "RuntimeDefault" or "Localhost")
would violate PodSecurity "baseline:latest": host namespaces (hostNetwork=true), privileged (container "app" must not set securityContext.privileged=true)
```

Oddiy pod `baseline` dan o'tadi (0 buzilish), lekin `restricted` da to'rtta talabdan o'tolmaydi: `allowPrivilegeEscalation`, capability'lar, `runAsNonRoot` va seccomp. Ko'pchilik Node.js image'lari shu to'rttasini qo'yishni talab qiladi, ya'ni `restricted`ga o'tish odatda 4-5 qatorli `securityContext`. `privileged` + `hostNetwork` pod'i `baseline` dan ham o'tmaydi. `runAsNonRoot` yolg'iz yetmaydi: qolgan uch talab sanalgan.

### Mashq: xavfli RBAC qoidalarini topish

Klasterga qo'llashdan oldin manifest'larni tekshiring. Funksiya Role va ClusterRole qoidalaridan uch toifadagi xavfni topsin: wildcard, `secrets` o'qish (`get`, `list`, `watch`) va `pods/exec`.

```ops run
// Role va ClusterRole qoidalaridagi xavfli ruxsatlarni topadi. Har topilma: "Kind/nom: sabab".
function auditRules(manifests: string): string[] {
  const out: string[] = [];
  for (const doc of ops.yaml.parseAll(manifests) as any[]) {
    if (doc?.kind !== "Role" && doc?.kind !== "ClusterRole") continue;
    const id = `${doc.kind}/${doc.metadata.name}`;
    for (const rule of doc.rules ?? []) {
      // TODO: wildcard, secrets o'qish, pods/exec
      if ((rule.verbs ?? []).includes("*")) out.push(`${id}: wildcard`);
    }
  }
  return out;
}

const roles = `apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: { name: god, namespace: prod }
rules:
- { apiGroups: ["*"], resources: ["*"], verbs: ["*"] }
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata: { name: debugger }
rules:
- { apiGroups: [""], resources: ["pods/exec"], verbs: ["create"] }`;
console.log(auditRules(roles));
```

```ops test
const A = (s: string) => auditRules(s).join(" | ");
const role = (kind: string, name: string, rule: string) => `kind: ${kind}\nmetadata: { name: ${name} }\nrules:\n- ${rule}`;
check("wildcard verb topiladi", () => A(role("Role", "r", '{ apiGroups: [""], resources: [pods], verbs: ["*"] }')) === "Role/r: wildcard");
check("wildcard resource topiladi", () => A(role("ClusterRole", "c", '{ apiGroups: [""], resources: ["*"], verbs: [get] }')).includes("ClusterRole/c: wildcard"));
check("secrets uchun list ham o'qish hisoblanadi", () => A(role("Role", "s", '{ apiGroups: [""], resources: [secrets], verbs: [list] }')) === "Role/s: secrets-read");
check("pods/exec create xavfli", () => A(role("Role", "e", '{ apiGroups: [""], resources: ["pods/exec"], verbs: [create] }')) === "Role/e: exec");
check("faqat pods o'qish xavfsiz", () => A(role("Role", "ok", '{ apiGroups: [""], resources: [pods, "pods/log"], verbs: [get, list, watch] }')) === "");
check("secrets create (o'qish emas) xavfli deb belgilanmaydi", () => A(role("Role", "w", '{ apiGroups: [""], resources: [secrets], verbs: [create] }')) === "");
check("Deployment va boshqa turlar e'tiborga olinmaydi", () => A("kind: Deployment\nmetadata: { name: d }\nspec: { verbs: ['*'] }") === "");
```

## Misol: real klasterda (k3s 1.37)

Ta'lim maqsadida va faqat o'z klasteringizda. Boshqa tashkilotning klasteriga, uning Secret'lariga yoki ortiqcha huquqli token'iga ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: AppSec kursining 9-darsi. Quyidagi tajribalar o'quv klasteridagi o'z namespace'ida (`l116`) bajarilgan.

Namespace, `reporter` ServiceAccount'i, `pod-reader` Role, `RoleBinding`, `db` Secret'i va `web` pod'i (busybox) yaratildi (manifest laboratoriyadagi bilan bir xil shaklda). Avval `kubectl auth can-i` bilan impersonatsiya (`--as`, so'rovchi admin sifatida boshqa subject nomidan tekshiradi):

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
S=system:serviceaccount:l116:reporter
for a in "get pods" "list pods" "delete pods" "get secrets" "create pods/exec"; do kubectl auth can-i $a --as=$S -n l116; done
kubectl auth can-i get pods --as=$S -n default
kubectl auth can-i --list --as=$S -n l116 | head -6
```

```text
yes
yes
no
no
no
no
```

```text
Resources                                       Non-Resource URLs                      Resource Names   Verbs
selfsubjectreviews.authentication.k8s.io        []                                     []               [create]
selfsubjectaccessreviews.authorization.k8s.io   []                                     []               [create]
selfsubjectrulesreviews.authorization.k8s.io    []                                     []               [create]
pods/log                                        []                                     []               [get list watch]
pods                                            []                                     []               [get list watch]
```

Besh javob: `yes yes no no no`, oltinchisi (boshqa namespace) `no`. `--list` jadvalida `pods` va `pods/log` bor, tepasidagi `selfsubject...` qatorlari esa har autentifikatsiyalangan subject'ga beriladigan ichki ruxsatlar (`system:basic-user`).

Endi SA'ning haqiqiy token'i. `kubectl create token` TokenRequest API'ni chaqiradi. Claim'larni ko'rish uchun JWT'ning o'rta qismini ochamiz (`tok.py`: base64 ochib, JSON qismidan to'rt maydonni chop etadi):

```bash
kubectl create token reporter -n l116 | python3 -I tok.py
```

```text
sub: system:serviceaccount:l116:reporter
aud: ['https://kubernetes.default.svc.cluster.local', 'k3s']
omr: 3600 soniya
kubernetes.io: {"namespace": "l116", "serviceaccount": {"name": "reporter", "uid": "2ea452f2-6c2a-43a3-8855-4c131c05d008"}}
```

`sub` SA username'i, muddat 3600 soniya (default 1 soat), `aud` ichida klaster API server'i. Token bilan murojaat qilamiz. Muhim tuzoq: bu muhitda `kubectl --token=$T` admin sertifikati bor kubeconfig bilan **admin sifatida** ishladi, token e'tiborga olinmadi:

```bash
kubectl --token=$T auth whoami
kubectl --kubeconfig=/tmp/l116/sa.kubeconfig auth whoami
```

```text
ATTRIBUTE                                           VALUE
Username                                            system:admin
Groups                                              [system:masters system:authenticated]

ATTRIBUTE                                           VALUE
Username                                            system:serviceaccount:l116:reporter
```

Birinchi buyruq `system:admin` (klient sertifikati ustun), ikkinchisi faqat token yozilgan alohida kubeconfig (`kubectl config set-credentials reporter --token=...`, sertifikatsiz) bilan SA. RBAC'ni sinash uchun faqat ikkinchi usul ishonchli: aks holda "ruxsat bor" natijasi aslida admin huquqi. Shu kubeconfig bilan:

```bash
kubectl --kubeconfig=/tmp/l116/sa.kubeconfig get pods -n l116
kubectl --kubeconfig=/tmp/l116/sa.kubeconfig get secrets -n l116
kubectl --kubeconfig=/tmp/l116/sa.kubeconfig get pods -n kube-system
kubectl --kubeconfig=/tmp/l116/sa.kubeconfig delete pod web -n l116
```

```text
NAME   READY   STATUS    RESTARTS   AGE
web    1/1     Running   0          1s
Error from server (Forbidden): secrets is forbidden: User "system:serviceaccount:l116:reporter" cannot list resource "secrets" in API group "" in the namespace "l116"
Error from server (Forbidden): pods is forbidden: User "system:serviceaccount:l116:reporter" cannot list resource "pods" in API group "" in the namespace "kube-system"
Error from server (Forbidden): pods "web" is forbidden: User "system:serviceaccount:l116:reporter" cannot delete resource "pods" in API group "" in the namespace "l116"
```

Faqat birinchisi o'tdi. Qolganlari API'ning haqiqiy `Forbidden` xabari bilan rad etildi: xabar kim, qaysi verb, qaysi resurs, qaysi API group va namespace ekanini aytadi, shuning uchun Role'ni to'g'rilash oson.

Endi ortiqcha huquqning narxi. `builder` SA'ga "deploy uchun" tayyor `edit` ClusterRole'i `RoleBinding` bilan `l116` ichida berildi:

```bash
kubectl create sa builder -n l116
kubectl create rolebinding builder-edit -n l116 --clusterrole=edit --serviceaccount=l116:builder
# builder tokeni bilan alohida kubeconfig (b.kubeconfig), keyin:
kubectl --kubeconfig=b.kubeconfig get secret db -o jsonpath='{.data.password}'; echo
kubectl --kubeconfig=b.kubeconfig get secret db -o jsonpath='{.data.password}' | base64 -d; echo
kubectl --kubeconfig=b.kubeconfig get secrets -n default
kubectl --kubeconfig=b.kubeconfig get pods -n kube-system
for v in "get secrets" "create pods" "create rolebindings"; do echo -n "$v: "; kubectl auth can-i $v -n l116 --as=system:serviceaccount:l116:builder; done
```

```text
serviceaccount/builder created
rolebinding.rbac.authorization.k8s.io/builder-edit created
```

```text
czNjcjN0LWwxMTY=
s3cr3t-l116
Error from server (Forbidden): secrets is forbidden: User "system:serviceaccount:l116:builder" cannot list resource "secrets" in API group "" in the namespace "default"
Error from server (Forbidden): pods is forbidden: User "system:serviceaccount:l116:builder" cannot list resource "pods" in API group "" in the namespace "kube-system"
```

```text
get secrets: yes
create pods: yes
create rolebindings: no
```

"Faqat deploy" uchun berilgan `edit` roli namespace'dagi parolni ochdi (`s3cr3t-l116`) va `create pods` hamda `pods/exec` ni ham beradi: bu CI token'i sizib chiqsa, o'sha namespace'dagi hamma sir ham sizadi. Boshqa namespace'lar (`default`, `kube-system`) esa yopiq qoldi: RoleBinding qamrovi ishladi. Ya'ni to'g'ri loyihalash: har ilova uchun alohida SA va faqat kerakli verb'lar (masalan `deployments` uchun `get`, `patch`).

Pod ichidagi token. `default` SA bilan ishlaydigan pod'da token fayli bor, `automountServiceAccountToken: false` bilan esa yo'q:

```bash
for p in good notoken; do echo "$p:"; kubectl exec -n l116 $p -- ls /var/run/secrets/kubernetes.io/serviceaccount; done
```

```text
good:
  ca.crt
  namespace
  token
notoken:
  ls: /var/run/secrets/kubernetes.io/serviceaccount: No such file or directory
  command terminated with exit code 1
```

Ikkinchi pod'da katalog umuman yo'q: ilova buzilsa ham o'g'irlanadigan API token yo'q.

Pod Security Admission. Namespace'ga `restricted` label'ini qo'yishdan oldin server dry-run ham mavjud pod'lar haqida ogohlantiradi:

```bash
kubectl label --dry-run=server ns l116 pod-security.kubernetes.io/enforce=restricted
kubectl label ns l116 pod-security.kubernetes.io/enforce=restricted pod-security.kubernetes.io/warn=restricted
kubectl get ns l116 --show-labels
```

```text
Warning: existing pods in namespace "l116" violate the new PodSecurity enforce level "restricted:latest"
Warning: web: allowPrivilegeEscalation != false, unrestricted capabilities, runAsNonRoot != true, seccompProfile
namespace/l116 labeled (server dry run)
```

```text
Warning: existing pods in namespace "l116" violate the new PodSecurity enforce level "restricted:latest"
Warning: web: allowPrivilegeEscalation != false, unrestricted capabilities, runAsNonRoot != true, seccompProfile
namespace/l116 labeled
NAME STATUS LABELS
l116 Active kubernetes.io/metadata.name=l116,pod-security.kubernetes.io/enforce=restricted,pod-security.kubernetes.io/warn=restricted
```

`web` pod'i (root, hech qanday `securityContext`siz) buzilishlar ro'yxati bilan sanalgan, lekin ishlashda davom etadi: PSA mavjud pod'larga tegmaydi. Endi yangi pod rad etiladi:

```bash
kubectl apply -f bad.yaml
```

```text
Error from server (Forbidden): error when creating "bad.yaml": pods "bad" is forbidden: violates PodSecurity "restricted:latest": allowPrivilegeEscalation != false (container "app" must set securityContext.allowPrivilegeEscalation=false), unrestricted capabilities (container "app" must set securityContext.capabilities.drop=["ALL"]), runAsNonRoot != true (pod or container "app" must set securityContext.runAsNonRoot=true), seccompProfile (pod or container "app" must set securityContext.seccompProfile.type to "RuntimeDefault" or "Localhost")
```

Xabar laboratoriyadagi `ops.policy.podSecurity("...", "restricted")` chiqishi bilan bir xil to'rt talab, sabab va tuzatish bilan. Deployment'da esa boshqacha:

```bash
kubectl apply -f dep.yaml
kubectl get deploy api -n l116
kubectl get events -n l116 --field-selector reason=FailedCreate -o jsonpath='{.items[0].message}' | cut -c1-120
```

```text
Warning: would violate PodSecurity "restricted:latest": allowPrivilegeEscalation != false (container "app" must set securityContext.allowPrivilegeEscalation=false), unrestricted capabilities (container "app" must set securityContext.capabilities.drop=["ALL"]), runAsNonRoot != true (pod or container "app" must set securityContext.runAsNonRoot=true), seccompProfile (pod or container "app" must set securityContext.seccompProfile.type to "RuntimeDefault" or "Localhost")
deployment.apps/api created
NAME   READY   UP-TO-DATE   AVAILABLE   AGE
api    0/1     0            0           4s
Error creating: pods "api-7555469bfd-ss64x" is forbidden: violates PodSecurity "restricted:latest": allowPrivilegeEscala
...
```

`warn` rejimi apply paytida `Warning` berdi, Deployment yaratildi, lekin `READY 0/1`: pod'ni ReplicaSet yaratolmadi (event'lardagi `FailedCreate`). `kubectl get pods` bo'sh, shuning uchun bunday holatda `kubectl describe rs` yoki event'larni ko'rish kerak. Mos pod (`runAsNonRoot`, `runAsUser: 10001`, `seccompProfile: RuntimeDefault`, `allowPrivilegeEscalation: false`, `capabilities.drop: ["ALL"]`) esa ishga tushdi:

```bash
kubectl apply -f good.yaml
```

```text
pod/good created
pod/good condition met
NAME   READY   STATUS    RESTARTS   AGE
good   1/1     Running   0          1s
web    1/1     Running   0          13s
```

Tajribadan keyin `kubectl delete namespace l116` bilan hamma narsa o'chirildi.

## Qachon qo'llamaslik kerak

- **Tayyor rollar (`edit`, `admin`)** servis hisoblari uchun odatda ortiqcha: yuqoridagi tajriba shuni ko'rsatdi. Kerakli resurs va verb'larni aniq yozing.
- **ClusterRoleBinding** namespace ichida kifoya qiladigan joyda ishlatmang: bitta xato binding hamma namespace'ga ruxsat beradi. `system:masters` ga hech kimni qo'shmang (admin kubeconfig'ni CI'ga bermang, OIDC'dagi vaqtinchalik rollarni afzal ko'ring).
- **`default` ServiceAccount'ga** binding bermang: namespace'dagi hamma pod uni ishlatadi. Har ilovaga alohida SA, API'ga murojaat qilmasa token'siz.
- **`enforce: restricted`** ni sinovsiz hamma namespace'ga qo'ymang: ba'zi image'lar root talab qiladi, ba'zi tizim komponentlari (CNI, node agent'lar) `privileged` ni kutadi. Avval `warn` va `audit`, keyin `kube-system` ni istisno qilib, qolganiga `enforce`.
- **PSA** to'liq siyosat tizimi emas: image manbasi, label'lar, resurs limitlarini tekshirmaydi (118-dars).
- **RBAC** tarmoq yoki pod ichidagi hujumdan himoya qilmaydi: u faqat API'ga kirishni cheklaydi (tarmoq uchun 67-dars, NetworkPolicy).

## Production'da

- `kubectl auth can-i --list --as=system:serviceaccount:<ns>:<sa> -n <ns>` har muhim SA uchun: natijani ko'rib chiqing, kutilmagan `*` va `secrets` qatorlarini qidiring. CI'da `auditRules` kabi statik tekshiruv va `kubectl auth can-i` regression testlari.
- `kubectl get clusterrolebindings -o json` ichidan `cluster-admin` va `system:masters` ga bog'langanlarni, `system:unauthenticated` yoki `system:anonymous` ga berilgan binding'larni ro'yxat qiling.
- Audit log'da `forbidden` (HTTP 403) javoblari ko'payishi noto'g'ri sozlangan yoki buzilgan SA belgisi. PSA uchun: API server metrikalari `pod_security_evaluations_total`, `pod_security_errors_total`, `pod_security_exemptions_total`.
- Yangi namespace shabloniga `warn`, `audit` va `enforce` label'larini, `ResourceQuota` va default `NetworkPolicy` bilan birga qo'shing (GitOps'da namespace manifestining qismi sifatida).
- Pod'larda `automountServiceAccountToken: false`, token kerak bo'lsa audience va qisqa `expirationSeconds` bilan projected token. Legacy Secret token'larni qidirib o'chiring (`type: kubernetes.io/service-account-token`).

## Xulosa

- RBAC faqat ruxsat beradi: ruxsat hamma binding'larning yig'indisi. `RoleBinding` ruxsatni o'z namespace'iga cheklaydi, `ClusterRoleBinding` butun klasterga yoyadi.
- Subresource (`pods/exec`, `pods/log`) va `resourceNames` alohida; `list`/`watch` Secret qiymatini ochadi; `escalate`, `bind`, `impersonate`, `system:masters` va pod yaratish ruxsati xavfli.
- ServiceAccount token'i bound va qisqa muddatli (default 1 soat); pod API'ga muhtoj bo'lmasa `automountServiceAccountToken: false`.
- RBAC'ni sinash uchun faqat token bilan kubeconfig yoki `kubectl auth can-i --as=...` ishlating: klient sertifikati token'dan ustun.
- Pod Security Standards: privileged, baseline, restricted. PSA label'lari `enforce`, `warn`, `audit`; enforce faqat yaratilayotgan pod'ga, mavjud pod'larga tegmaydi, Deployment esa pod'siz qoladi.
- Joriy qilish tartibi: avval `warn` va `audit`, keyin `enforce`, istisnolarni aniq sanab.
