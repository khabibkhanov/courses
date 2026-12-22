---
n: 70
slug: k8s-rbac
title: "Kubernetes RBAC va service account tahlili"
summary: "Klaster RBAC'ini auditor ko'zi bilan o'qish: kim qaysi resursga nima qila oladi, qaysi ruxsatlar boshqa huquqlarga yo'l ochadi (secrets, workload yaratish, pods/exec, nodes/proxy, bind, escalate, impersonate), service account token'i va default holatlar. Laboratoriyada xavfli binding'lar topiladi, audit log'dagi iz ko'riladi va tuzatish qayta tekshiriladi."
duration: 55
sources:
  - id: k8s-rbac
    note: "Role va binding obyektlari, subresource, resourceNames cheklovlari, role yaratishda privilege escalation'ning oldini olish, tayyor rollar va aggregation"
  - id: k8s-rbac-good
    note: "Least privilege tavsiyalari va privilege escalation xavflari: secrets list, workload yaratish, PersistentVolume, nodes/proxy, escalate, bind, impersonate, system:masters"
  - id: k8s-sa
    note: "ServiceAccount'ning namespace'ga tegishliligi, default SA, TokenRequest bilan qisqa muddatli token, automountServiceAccountToken"
quiz:
  - q: "Role faqat `list` verb'ini `secrets` uchun beradi, `get` yo'q. Auditor nima deb yozadi?"
    options:
      - "Xavf past: `list` obyekt nomlari va metadata'ni qaytaradi, qiymatlarni emas"
      - "Secret mazmuni o'qiladi: `list` javobi obyektlarning o'zini to'liq qaytaradi"
      - "Xavf yo'q: `get` verb'i berilmagan, demak Secret qiymatini olib bo'lmaydi"
      - "Xavf `watch` qo'shilganda paydo bo'ladi: `list` o'zi qiymatni ko'rsatmaydi"
    answer: 1
    explain: "Kubernetes RBAC good practices aniq aytadi: list va watch ham Secret mazmunini ochadi. Keng tarqalgan xato list'ni nomlar ro'yxati deb o'ylash."
  - q: "SA `deploy-bot` faqat `shop` namespace'ida `deployments` yarata oladi, `secrets` ruxsati yo'q. Qaysi xulosa to'g'ri?"
    options:
      - "Secret'larga yo'l yo'q: Role'da `secrets` resursi yozilmagan, RBAC esa qolganini rad etadi"
      - "Risk yo'q: `deployments` yaratish pod yaratish emas, pod'larni controller alohida yaratadi"
      - "Xavf `cluster-admin` bilan paydo bo'ladi, namespace darajasidagi Role Secret'ga yetmaydi"
      - "Secret va ServiceAccount'larga bilvosita kirish bor: ularni yaratilgan pod'ga ulash mumkin"
    answer: 3
    explain: "Workload yaratish ruxsati o'sha namespace'dagi Secret, ConfigMap, PersistentVolume va ServiceAccount huquqlarini bilvosita beradi. Shuning uchun namespace ichidagi chegara zaif hisoblanadi va turli ishonch darajasi alohida namespace'ga ajratiladi."
  - q: "Monitoring SA'ga `get nodes/proxy` berilgan. Jamoa: \"faqat o'qish\". Nega bu noto'g'ri?"
    options:
      - "`get` verb'i Kubernetes'da har qanday resursga yozish huquqini ham o'zi bilan beradi"
      - "Kubelet API ochiladi: pod'larda amal bajarish mumkin, audit va admission chetlanadi"
      - "`nodes/proxy` node label va taint'larini o'zgartiradi, pod'lar boshqa node'ga ko'chadi"
      - "Bu subresource `system:masters` uchun ishlaydi, SA'ga berilgani kuchga kirmaydi"
    answer: 1
    explain: "Hujjat ogohlantiradi: kubelet API'dagi ba'zi amallar websocket GET bilan boshlanadi, shuning uchun get bu yerda faqat o'qish emas. Kuzatuv uchun odatda nodes/metrics kabi torroq subresource yetadi."
  - q: "`ci` namespace'idagi ServiceAccount'ga `ClusterRoleBinding` orqali rol berilgan. Eng to'g'ri birinchi tuzatish qaysi?"
    options:
      - "RoleBinding'larga almashtirib, verb'larni haqiqiy ehtiyojga qisqartirish"
      - "ServiceAccount nomini o'zgartirib, eski nomga berilgan tokenlarni bekor qilish"
      - "ClusterRole'ga deny qoidasi qo'shib, boshqa namespace'lardagi Secret'larni yopish"
      - "ClusterRoleBinding'ni qoldirib, ServiceAccount tokenini har kuni yangilab turish"
    answer: 0
    explain: "RBAC faqat ruxsat beradi, deny yo'q. Qamrov binding turi bilan cheklanadi, huquq esa role qoidalari bilan. Token muddati ruxsatlar hajmini o'zgartirmaydi."
  - q: "Ilova API serveriga hech qachon murojaat qilmaydi. Pod spec'ida nima tavsiya qilasiz?"
    options:
      - "API murojaatlarini ajratish uchun pod'da `hostNetwork: true` yoqib qo'yish"
      - "`default` ServiceAccount'ga faqat o'qiydigan `view` rolini biriktirib qo'yish"
      - "`automountServiceAccountToken: false` bilan token ulanmasligini ta'minlash"
      - "Muddatsiz tokenni Secret'da yaratib, pod'ga qo'lda volume sifatida ulash"
    answer: 2
    explain: "Kerak bo'lmagan credential pod'da turmasligi kerak. Qo'lda yaratilgan token Secret'i muddatsiz bo'lib qoladi, bu yomonroq."
  - q: "`kubectl auth can-i` natijasi `no`, lekin foydalanuvchi baribir pod'da buyruq bajardi (audit log'da ko'rinmaydi). Qaysi yo'lni tekshirasiz?"
    options:
      - "RBAC'dagi deny qoidasi noto'g'ri tartibda yozilib, ishlamay qolgan bo'lishi"
      - "Namespace'da NetworkPolicy yo'qligi tufayli pod'ga tarmoqdan kirilgan bo'lishi"
      - "ResourceQuota noto'g'ri sozlanib, foydalanuvchiga ortiqcha huquq berib qo'ygani"
      - "`nodes/proxy` orqali kubelet API'ga to'g'ridan-to'g'ri kirish: u API audit'ini chetlaydi"
    answer: 3
    explain: "nodes/proxy kubelet API'ga yo'l ochadi va bu yo'ldagi amallar API server audit log'ida alohida ko'rinmaydi. Shuning uchun bu ruxsat juda kam subyektda bo'lishi kerak. RBAC'da deny qoidasi yo'q, NetworkPolicy va ResourceQuota esa bu savolga aloqasiz."
task:
  title: "Kim Secret o'qiy oladi"
  prompt: |
    `secretReaders(rbac)` funksiyasini yozing. U `rbac` (`roles` va `bindings`) ni oladi va Secret'larni **keng** o'qiy oladigan subyektlar ro'yxatini qaytaradi, har biri `"Kind/nom@qamrov"` ko'rinishida, alifbo tartibida, takrorsiz.

    Keng o'qish: rule'da `apiGroups` ichida `""` yoki `*`, `resources` ichida `secrets` yoki `*`, `verbs` ichida `get`, `list`, `watch` yoki `*` bor va `resourceNames` berilmagan.

    Qamrov: `ClusterRoleBinding` uchun `cluster`, `RoleBinding` uchun binding'ning namespace'i. `Role` faqat o'z namespace'idagi RoleBinding'ga mos keladi. ServiceAccount nomi `namespace:nom` shaklida.
  lang: ts
  starter: |
    function secretReaders(rbac: any): string[] {
      const out: string[] = [];
      for (const b of rbac.bindings) {
        const role = rbac.roles.find((r: any) => r.name === b.roleRef.name);
        // TODO: verb, apiGroup, resourceNames, qamrov va nom shakli
        if (role.rules.some((r: any) => r.resources.includes("secrets")))
          for (const s of b.subjects) out.push(`${s.kind}/${s.name}@cluster`);
      }
      return out;
    }

    console.log(secretReaders(pt.k8s.sampleRbac()));
  solution: |
    function secretReaders(rbac: any): string[] {
      const has = (a: string[], ...x: string[]) => a.includes("*") || x.some((v) => a.includes(v));
      const out = new Set<string>();
      for (const b of rbac.bindings) {
        const role = rbac.roles.find((r: any) => r.kind === b.roleRef.kind && r.name === b.roleRef.name && (r.kind === "ClusterRole" || r.namespace === b.namespace));
        if (!role) continue;
        const wide = role.rules.some((r: any) => has(r.apiGroups, "") && has(r.resources, "secrets") && has(r.verbs, "get", "list", "watch") && !r.resourceNames?.length);
        if (!wide) continue;
        const scope = b.kind === "ClusterRoleBinding" ? "cluster" : b.namespace;
        for (const s of b.subjects) {
          const name = s.kind === "ServiceAccount" ? `${s.namespace}:${s.name}` : s.name;
          out.add(`${s.kind}/${name}@${scope}`);
        }
      }
      return [...out].sort();
    }

    console.log(secretReaders(pt.k8s.sampleRbac()));
  solutionNotes: |
    - Savol teskari yo'nalishda: "bu subyekt nima qila oladi" emas, "bu resursni kim o'qiy oladi". Audit hisobotida ikkalasi ham kerak.
    - Rolni nom bilan emas, `kind`, nom va namespace bilan topish shart: bir xil nomli Role turli namespace'larda bo'lishi mumkin.
    - `resourceNames` berilgan qoida aniq obyektga cheklangan; u alohida, past og'irlikdagi ko'rib chiqishga qoldirildi.
    - Real klasterda aggregated ClusterRole va `system:masters` guruhi ham hisobga olinadi; bu funksiya ularni ko'rmaydi.
  checklist:
    - "get, list, watch va * hammasi o'qish deb sanaladi"
    - "RoleBinding natijasi o'z namespace'iga cheklanadi"
    - "resourceNames bilan cheklangan qoida ro'yxatga kirmaydi"
    - "Wildcard resource va apiGroup ham topiladi"
---

## Muammo

Avtopark MChJ klasterida baholash boshlanganda DevOps jamoasi: "RBAC yoqilgan, hammaga admin bermaganmiz" deydi. Obyektlarni o'qib chiqsangiz, boshqacha manzara: CI'ning ServiceAccount'i butun klasterda Secret o'qiy oladi va pod yarata oladi, monitoring SA'si `nodes/proxy` ga ega, dasturchilar guruhi production'da `pods/exec` qiladi. Hech qaysi binding "admin" deb nomlanmagan, lekin birikma admin'ga yaqin.

RBAC sintaksisini va ServiceAccount mexanizmini DevOps kursining 116-darsida o'rgangansiz. Bu darsning savoli boshqa: mavjud klasterni qanday baholaysiz, qaysi ruxsatlar ko'rinishidan kichik, lekin boshqa huquqlarga yo'l ochadi, va topilmani mijozga qanday tushuntirasiz. Bu yerda ham qoida o'sha: huquq oshirish konfiguratsiya auditi sifatida tahlil qilinadi, ijro etilmaydi.

## Asosiy g'oya

### Audit savollari

Har subyekt (User, Group, ServiceAccount) uchun to'rtta savol:

1. **Nima qila oladi?** Rollar qoidalarining yig'indisi. RBAC'da deny yo'q, shuning uchun bitta keng binding qolgan hamma torliklarni bosib ketadi.
2. **Qayerda?** `ClusterRoleBinding` butun klaster, `RoleBinding` bitta namespace.
3. **Kim u bo'la oladi?** ServiceAccount tokeni pod ichida turadi. Pod buzilsa, huquq o'sha yerga ko'chadi.
4. **Bundan boshqa huquq chiqadimi?** Pastdagi jadval.

Teskari savol ham kerak: ma'lum resursni (masalan `secrets`) kim o'qiy oladi.

### Kichik ko'ringan, katta ta'sirli ruxsatlar

| Ruxsat | Nega xavfli (hujjat bo'yicha) | Tuzatish yo'nalishi |
|---|---|---|
| `get`, `list`, `watch` `secrets` | list va watch ham qiymatlarni qaytaradi | `resourceNames`, namespace darajasi |
| `create` pods yoki workload | namespace'dagi Secret, volume va istalgan SA bilvosita ochiladi | alohida namespace, Pod Security |
| `create` `pods/exec` | ishlayotgan konteyner ichida buyruq, uning tokeni va ma'lumoti | faqat muddatli, kuzatiladigan kirish |
| `get` `nodes/proxy` | kubelet API: pod'larda amal, audit va admission chetda qoladi | bermaslik, torroq subresource |
| `bind`, `escalate` | RBAC'ning o'z himoyasini chetlab o'z huquqini oshirish | faqat klaster administratorlari |
| `impersonate` | boshqa foydalanuvchi yoki guruh huquqi | aniq `resourceNames`, audit |
| `create` `serviceaccounts/token` | boshqa SA uchun token chiqarish | controller'lardan tashqari bermaslik |
| `create` `persistentvolumes` | `hostPath` turidagi volume orqali node fayl tizimi | faqat operatorlar, foydalanuvchiga PVC |
| CSR yaratish va tasdiqlash | yangi client sertifikat olish | tasdiqlashni ajratish |

`*` (wildcard) esa hozirgi va kelajakdagi barcha resurs va verb'larni qamraydi: CRD qo'shilsa huquq o'zi kengayadi.

### ServiceAccount va token

Har namespace'da `default` SA yaratiladi. `serviceAccountName` yozilmagan pod unga ulanadi va default holatda token pod ichiga ulanadi (v1.22 dan qisqa muddatli, avtomatik yangilanadigan TokenRequest token'i). Default RBAC siyosati `kube-system` dan tashqaridagi ServiceAccount'larga API discovery'dan boshqa ruxsat bermaydi. Xavf keyin paydo bo'ladi: kimdir `default` SA'ga qulaylik uchun rol bog'laydi va namespace'dagi har pod shu huquqni oladi. Audit'da `default` SA'ga har qanday binding alohida ko'riladi. Ilova API'ga chiqmasa `automountServiceAccountToken: false`.

## Chuqurroq: nozik joylar va default obyektlar

**Escalation'ning oldini olish.** API server Role yaratish yoki o'zgartirishga faqat yaratuvchi shu huquqlarning o'ziga o'sha qamrovda ega bo'lsa yoki `escalate` verb'i berilgan bo'lsa ruxsat beradi. `bind` ham shunga o'xshash istisno. Shuning uchun auditor `roles` va `clusterroles` ga yozish ruxsatini `bind` va `escalate` bilan birga o'qiydi.

**system:masters.** Bu guruh a'zosi RBAC tekshiruvidan to'liq o'tadi va binding o'chirib bekor qilib bo'lmaydi. Client sertifikat shu guruh bilan chiqarilgan bo'lsa, uni qayta chiqarish oson emas: kim qaysi sertifikatga ega ekanini inventarizatsiya qiling.

**Anonim va hamma.** `system:unauthenticated` va `system:authenticated` guruhlariga bog'langan rollar juda keng auditoriyaga ochiq. Default discovery rollaridan tashqari har binding savol tug'diradi.

**Tayyor rollar.** `view` Secret'ni o'qimaydi, chunki Secret o'qish ServiceAccount credential'lariga yo'l ochadi. `edit` esa Secret o'qiydi va pod yaratadi. `admin`, `edit`, `view` aggregation orqali yangi qoidalar oladi: CRD o'rnatilganda huquqlar o'zgarishi mumkin.

**Eski binding'lar.** O'chirilgan foydalanuvchi nomi bilan yangi akkaunt yaratilsa, u eski binding'larni meros oladi. Binding'larni identity manbasi bilan solishtiring.

**resourceNames chegarasi.** `create` (top-level resurs uchun) va `deletecollection` nom bo'yicha cheklanmaydi.

**Yashirin yo'llar.** Admission webhook, namespace label'lari (Pod Security darajasini pasaytirish) yoki operator CRD'lari orqali ham ta'sir o'tishi mumkin. Operator o'z keng ServiceAccount'i bilan ishlasa, uning CR'ini yarata oladigan foydalanuvchi bilvosita shu huquqlardan foydalanadi. Bu RBAC jadvalida ko'rinmaydi, arxitekturani so'rash kerak.

### Tahlil tartibi va ma'lumot manbalari

Amaliy baholashda ma'lumot to'rt joydan yig'iladi. Birinchisi, `Role`, `ClusterRole`, `RoleBinding` va `ClusterRoleBinding` obyektlari. Ikkinchisi, pod shablonlari: qaysi ServiceAccount qaysi workload'da ishlatiladi va token ulanadimi. Uchinchisi, identity manbasi: `User` va `Group` nomlari Kubernetes'da obyekt emas, ular sertifikat, OIDC yoki cloud provayder IAM'idan keladi, shuning uchun guruh a'zolari ro'yxati klasterning o'zida yo'q. To'rtinchisi, audit log: huquq berilganini emas, haqiqatan ishlatilganini ko'rsatadi.

Keyin graf tuziladi: subyekt, binding, rol, resurs, va resursdan keyingi qadam (masalan workload yaratish orqali boshqa SA). 59-darsdagi AD graf tahlili bilan mantiq bir xil: xavf alohida qirrada emas, zanjirda. Zanjirni hisobotda diagramma sifatida ko'rsating, lekin ijro etmang.

Prioritet uchun oddiy tartib: internetga ochiq yoki begona kod bajaradigan pod'larning SA'lari birinchi; cluster qamrovidagi binding'lar ikkinchi; odamlarning doimiy production huquqlari uchinchi; ishlatilmaydigan binding'lar oxirida, lekin ularni o'chirish eng arzon yutuq. Cloud provayder klasterlarida ServiceAccount cloud IAM roli bilan ham bog'langan bo'lishi mumkin: bunday holatda klaster ichidagi topilma 66-darsdagi IAM tahlili bilan birga baholanadi.

Topilmani mijozga tushuntirishda rol nomidan emas, oqibatdan boshlang. "`ci-deployer` ClusterRole'da `secrets` bor" degan jumla rahbarga hech narsa demaydi. "CI tizimidagi bitta buzilgan job barcha namespace'lardagi ma'lumotlar bazasi parollarini o'qiy oladi" degani esa tushunarli. Texnik qatorlar ostida turadi: binding nomi, rol qoidasi, subyekt va tuzatilgan manifest. Og'irlikni belgilashda uch savolga javob yozing: subyektni egallash qanchalik oson (CI, internetga ochiq pod, odam akkaunti), qamrov qanchalik keng (namespace yoki klaster) va ta'sir nimaga yetadi (sir o'qish, workload o'zgartirish, node). Bitta RBAC qoidasi turli subyektda turli og'irlikka ega bo'ladi: kuzatuv agentidagi keng `get` pods o'rtacha, internetdan so'rov oladigan ilovadagi shu huquq ancha jiddiy.

## Misol: o'quv klasteri RBAC'i

> **Ta'lim maqsadida.** Kubernetes API'ga ServiceAccount nomidan ruxsat tekshiruvi faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real klasterda uni faqat egasining yozma ruxsati va scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Avval tahlil: `pt.k8s.dangerous()` klaster obyektlarini o'qib, har subyektning xavfli ruxsatlarini ko'rsatadi. Bu sof hisob, so'rov yuborilmaydi.

```pt run
const subjects = {
  "ci:ci-runner": "system:serviceaccount:ci:ci-runner",
  "monitoring:prometheus": "system:serviceaccount:monitoring:prometheus",
  "fleet-prod:api-sa": "system:serviceaccount:fleet-prod:api-sa",
  "group developers": { user: "model", groups: ["developers"] },
};
for (const [name, who] of Object.entries(subjects)) {
  const d = pt.k8s.dangerous(who, "fleet-prod").map((x) => `${x.verb} ${x.resource} [${x.scope}]`);
  console.log(name.padEnd(22), d.join("; ") || "-");
}
```

```text
ci:ci-runner           get secrets [cluster]; list secrets [cluster]; create pods [cluster]; create deployments [cluster]
monitoring:prometheus  get nodes/proxy [cluster]
fleet-prod:api-sa      -
group developers       create pods/exec [fleet-prod]
```

`ci-runner` butun klasterda Secret o'qiydi va workload yaratadi: CI tizimi buzilsa, klaster amalda ochiq. `prometheus` dagi bitta `nodes/proxy` esa "faqat metrika" degan nom ostidagi kritik ruxsat. `api-sa` toza. Dasturchilarning `exec` ruxsati bitta namespace bilan cheklangan, lekin production'da.

Birikmaga ham e'tibor bering: 69-darsda `node-agent` pod'i aynan `prometheus` SA bilan va `hostPath: /` bilan ishlayotgan edi. Ikki topilma alohida emas, hisobotda bog'lab yoziladi.

Endi tahlilni modelda tasdiqlaymiz va himoyachi nima ko'rishini tekshiramiz. `lab.cloud.kube()` avtorizatsiya qarorini hisoblaydi va audit log yozuvini qoldiradi:

```pt run
const lab = pt.lab();
const ci = "system:serviceaccount:ci:ci-runner";
for (const [verb, res, ns] of [["list", "secrets", "fleet-prod"], ["list", "secrets", "monitoring"], ["delete", "pods", "fleet-prod"]]) {
  const r = lab.cloud.kube(ci, verb, res, ns);
  console.log(`${verb} ${res} -n ${ns}`.padEnd(30), r.allowed ? "allow" : "forbid");
}
for (const e of lab.eng.events({ source: "k8s-audit" })) {
  const d: any = e.data;
  console.log(d.responseStatus.code, d.verb, d.objectRef.namespace, "|", d.annotations["authorization.k8s.io/reason"]);
}
```

```text
list secrets -n fleet-prod     allow
list secrets -n monitoring     allow
delete pods -n fleet-prod      forbid
200 list fleet-prod | RBAC: ClusterRoleBinding "ci-deployer-all" -> ClusterRole "ci-deployer"
200 list monitoring | RBAC: ClusterRoleBinding "ci-deployer-all" -> ClusterRole "ci-deployer"
403 delete fleet-prod | mos RBAC qoidasi yo'q (default: rad)
```

Rad etilgan so'rov ham jurnalga tushadi (403). Ruxsat berilganida `authorization.k8s.io/reason` annotatsiyasi qaysi binding ruxsat berganini aytadi: bu retest va tuzatish uchun eng tez yo'l.

### Tuzatish va qayta tekshirish

Tavsiya: `ClusterRoleBinding` o'rniga `fleet-prod` da `RoleBinding`, `secrets` va `pods` qoidalarini olib tashlash. CI'ga faqat `deployments` kerak.

```pt run
const ci = "system:serviceaccount:ci:ci-runner";
const rbac = pt.k8s.sampleRbac();
const role = rbac.roles.find((r) => r.name === "ci-deployer")!;
role.rules = [{ apiGroups: ["apps"], resources: ["deployments"], verbs: ["get", "list", "create", "update"] }];
rbac.bindings[0] = { kind: "RoleBinding", name: "ci-deploy", namespace: "fleet-prod", subjects: rbac.bindings[0].subjects, roleRef: rbac.bindings[0].roleRef };
console.log("secrets:", pt.k8s.canI(ci, "list", "secrets", "fleet-prod", rbac).allowed);
console.log("boshqa namespace:", pt.k8s.canI(ci, "create", "deployments", "monitoring", rbac).allowed);
console.log("qolgan:", pt.k8s.dangerous(ci, "fleet-prod", rbac).map((x) => `${x.verb} ${x.resource} [${x.scope}]`).join("; "));
```

```text
secrets: false
boshqa namespace: false
qolgan: create deployments [fleet-prod]
```

Qolgan bitta qator halol hisobot uchun muhim: Deployment yarata olgan pipeline baribir `fleet-prod` dagi Secret'larni bilvosita ishlatishi mumkin. Buni RBAC bilan yopib bo'lmaydi: deploy'ni GitOps controller'iga o'tkazish (DevOps kursining 80-darsi), namespace'ga Pod Security va admission siyosati, o'zgarishlarga review qo'yiladi. Qoldiq risk hisobotda nomlanadi va egasi qabul qiladi.

### Mashq: teskari savol

Starter qamrov va verb'larni noto'g'ri hisoblaydi. Uni tuzating.

```pt run
function secretReaders(rbac: any): string[] {
  const out: string[] = [];
  for (const b of rbac.bindings) {
    const role = rbac.roles.find((r: any) => r.name === b.roleRef.name);
    // TODO: verb, apiGroup, resourceNames, qamrov va nom shakli
    if (role.rules.some((r: any) => r.resources.includes("secrets")))
      for (const s of b.subjects) out.push(`${s.kind}/${s.name}@cluster`);
  }
  return out;
}

console.log(secretReaders(pt.k8s.sampleRbac()));
```

```pt test
const mk = (rules: any[], kind = "ClusterRoleBinding") => ({
  roles: [{ kind: "ClusterRole", name: "r", rules }],
  bindings: [{ kind, name: "b", namespace: "shop", subjects: [{ kind: "User", name: "lola" }], roleRef: { kind: "ClusterRole", name: "r" } }],
});
const rule = (verbs: string[], resources = ["secrets"], extra = {}) => ({ apiGroups: [""], resources, verbs, ...extra });
check("o'quv klasterida faqat ci-runner", () => JSON.stringify(secretReaders(pt.k8s.sampleRbac())) === JSON.stringify(["ServiceAccount/ci:ci-runner@cluster"]));
check("faqat create o'qish emas", () => secretReaders(mk([rule(["create"])])).length === 0);
check("RoleBinding qamrovi namespace", () => secretReaders(mk([rule(["list"])], "RoleBinding"))[0] === "User/lola@shop");
check("wildcard resource topiladi", () => secretReaders(mk([{ apiGroups: ["*"], resources: ["*"], verbs: ["*"] }])).length === 1);
check("resourceNames cheklovi ro'yxatga kirmaydi", () => secretReaders(mk([rule(["get"], ["secrets"], { resourceNames: ["db"] })])).length === 0);
```

## Qachon qo'llamaslik kerak

- **Ruxsatni ishlatib ko'rish.** `can-i` va obyektlarni o'qish yetarli. Secret qiymatini chiqarish, pod yaratish yoki `exec` qilish scope'da aniq yozilmagan bo'lsa bajarilmaydi, yozilgan bo'lsa ham minimal dalil qoidasi (8-dars) amal qiladi.
- **Impersonatsiya bilan tekshirish.** `--as` bayrog'ining o'zi `impersonate` huquqini talab qiladi va audit log'da qoladi. Uni faqat klaster egasi bilan kelishib ishlating.
- **`system:` rollarini ko'r-ko'rona o'zgartirish.** Hujjat ogohlantiradi: default tizim binding'larini buzish klasterni ishlamay qoldirishi mumkin.
- **Faqat RBAC'ga qarab xulosa.** Webhook va boshqa authorizer'lar, operatorlar va tashqi IAM bog'lanishlari (cloud provayder identity'si) natijani o'zgartiradi.
- **Hamma narsani bir kunda qisqartirish.** Audit log'dan haqiqiy ishlatilgan verb'larni ko'rib, keyin toraytiring, aks holda deploy pipeline'lari to'xtaydi.

## Himoyachi nuqtai nazaridan

Klaster egasi muntazam tekshiruvni o'zi bajaradi:

```bash
# cluster miqyosidagi bog'lanishlar va ularning subyektlari
kubectl get clusterrolebindings -o wide
# bitta ServiceAccount'ning amaldagi huquqlari
kubectl auth can-i --list --as=system:serviceaccount:ci:ci-runner -n fleet-prod
```

Audit log'da (71-darsda batafsil) kuzatiladigan signallar: `clusterrolebindings` va `rolebindings` ustida `create` va `update`; `secrets` bo'yicha kutilmagan SA'dan `list`; `pods/exec` yaratilishi; `serviceaccounts/token` so'rovlari; bitta identity'dan ketma-ket 403 javoblar (kimdir huquqlarini sinayapti). `nodes/proxy` orqali amallar esa API audit'da to'liq ko'rinmaydi, shuning uchun uni beruvchi binding yaratilishi o'zi alert bo'lishi kerak.

Mustahkamlash: namespace darajasidagi RoleBinding, wildcard taqiqi (admission siyosati bilan), `default` SA'ga binding yo'qligi, token ulanishini o'chirish, odamlar uchun muddatli kirish. Hisobotda har topilma uchun subyekt, binding nomi, rol qoidasi, qamrov, ta'sir va tuzatilgan manifest yoziladi.

## Xulosa

- RBAC faqat ruxsat beradi; subyektning huquqi hamma binding'lar yig'indisi, qamrovi binding turiga bog'liq.
- `secrets` list, workload yaratish, `pods/exec`, `nodes/proxy`, `bind`, `escalate`, `impersonate` boshqa huquqlarga yo'l ochadi.
- ServiceAccount token'i pod bilan birga yuradi: kerak bo'lmasa ulamang, `default` SA'ga rol bog'lamang.
- Tuzatish qayta tekshiriladi va qoldiq risk (masalan Deployment orqali bilvosita kirish) ochiq yoziladi.
- Binding o'zgarishlari, Secret o'qilishi va 403 seriyalari audit log'dan kuzatiladi.
