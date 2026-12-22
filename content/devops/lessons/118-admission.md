---
n: 118
slug: admission
title: "Admission control va policy: Kyverno, OPA Gatekeeper va image imzosini tekshirish"
summary: "RBAC kim nima qila olishini hal qiladi, lekin obyekt ichida nima yozilganini tekshirmaydi: `:latest` image, memory limit'siz konteyner, noma'lum registry. Admission zanjiri (mutating, schema validation, validating), webhook va uning `failurePolicy` xavfi, o'rnatilgan `ValidatingAdmissionPolicy` (CEL, `ValidatingAdmissionPolicyBinding`, `validationActions`, `paramKind`), Kyverno va OPA Gatekeeper modellari, cosign va Sigstore bilan image imzosini tekshirish. Real k3s 1.37 klasterida policy rad etish xabari, `kubectl scale` orqali aylanib o'tish va Warn rejimi ko'rsatiladi; laboratoriyada Kyverno uslubidagi mutate, validate va Audit yoki Enforce ishlaydi."
duration: 65
sources:
  - id: k8s-admission
    note: "Admission control bosqichlari (mutating, so'ng validating), to'rtta maxsus controller: ikkita webhook va ikkita policy controller'i"
  - id: k8s-vap
    note: "ValidatingAdmissionPolicy va Binding, CEL ifodalari, validationActions, failurePolicy, paramKind va paramRef, matchConditions, typeChecking, GA 1.30"
  - id: kyverno
    note: "Policy turlari (ValidatingPolicy, MutatingPolicy, ImageValidatingPolicy va boshqalar), Audit va Enforce rejimlari, verifyImages g'oyasi"
  - id: gatekeeper
    note: "ConstraintTemplate va Constraint, enforcementAction (deny, dryrun, warn), audit"
  - id: sigstore
    note: "Keyless imzolash: Fulcio sertifikati, Rekor shaffoflik jurnali, cosign verify uchun identity va OIDC issuer"
quiz:
  - q: "Policy `deployments` resursiga yozilgan: replicas 2 dan kam bo'lsa rad etadi. `kubectl patch` bilan replicas 1 qilish rad etildi, lekin `kubectl scale --replicas=1` o'tib ketdi. Nega?"
    options:
      - "`kubectl scale` admission'dan o'tmay, to'g'ridan-to'g'ri controller'ga boradi"
      - "Binding'da `Warn` rejimi turgan, shuning uchun `patch` ham, `scale` ham o'tishi mumkin"
      - "`scale` so'rovi boshqa resursga, ya'ni `deployments/scale` ga boradi, policy esa uni qamramaydi"
      - "CEL ifodasi `scale` da xato bergan va `failurePolicy: Ignore` uni o'tkazgan"
    answer: 2
    explain: "Admission so'rovni resurs va subresource bo'yicha moslaydi. `deployments/scale` alohida tur (Scale obyekti) bo'lib, Deployment shaklida emas: unda `spec.template` yo'q. Real klasterda aynan shu kuzatildi. Aylanib o'tishni yopish uchun `deployments/scale` ni alohida qoida bilan qamrab olish kerak. `kubectl scale` ham admission'dan o'tadi, binding esa `Deny` rejimida edi (`patch` rad etilgan) va CEL ifodasi xato bermagan."
  - q: "Kyverno'da bir policy konteynerga `allowPrivilegeEscalation: false` ni mutate bilan qo'shadi, boshqa policy esa shu maydon `false` ekanini validate qiladi. Foydalanuvchi maydonni yozmagan. Natija?"
    options:
      - "Validate rad etadi, chunki u foydalanuvchi yuborgan asl obyektni tekshiradi"
      - "Natija tasodifiy, chunki mutate va validate tartibi belgilanmagan"
      - "Ikkala policy bir maydonga tegishi konflikt beradi va so'rov rad etiladi"
      - "Obyekt o'tadi: avval mutate ishlaydi, validate esa o'zgargan obyektni ko'radi"
    answer: 3
    explain: "Kubernetes admission'da mutating bosqich validating bosqichdan oldin keladi, shuning uchun validate mutate natijasini ko'radi. Laboratoriyadagi model ham shu tartibda ishlaydi va natijada `securityContext.allowPrivilegeEscalation: false` paydo bo'ladi. Tartib belgilangan, tasodifiy emas."
  - q: "Validating webhook `failurePolicy: Fail`, webhook pod'lari esa o'sha webhook tekshiradigan namespace'da joylashgan. Webhook pod'lari yiqildi. Nima bo'ladi?"
    options:
      - "Yangi pod'lar, webhook'niki ham, rad etiladi va u o'zini tiklay olmaydi"
      - "So'rovlar o'taveradi, chunki javob bermagan webhook admission'da o'tkazib yuboriladi"
      - "Faqat yangi Deployment'lar rad etiladi, mavjud ReplicaSet'lar pod yaratishda davom etadi"
      - "API server bir necha xatodan keyin webhook konfiguratsiyasini avtomatik o'chirib qo'yadi"
    answer: 0
    explain: "`Fail` bo'lganda webhook'ga yetib bo'lmasa so'rov rad etiladi. Webhook'ni ishga tushiradigan pod ham shu tekshiruvdan o'tishi kerak bo'lsa, aylana hosil bo'ladi. Shu sababli webhook o'z namespace'ini va `kube-system` ni `namespaceSelector` bilan chiqarib qo'yadi, `timeoutSeconds` ni qisqa tutadi va 2-3 replika ishlatadi. `Ignore` ga o'tkazish xavfsizlikni susaytiradi, lekin klaster qulamaydi."
  - q: "Yangi policy'ni production'ga joriy qilyapsiz va mavjud yuzlab Deployment'lar uni buzishi mumkin. `ValidatingAdmissionPolicyBinding` uchun eng xavfsiz birinchi qadam?"
    options:
      - "`validationActions: [Warn, Audit]` bilan kuzatib, keyin `Deny` qilish"
      - "`validationActions: [Deny, Warn]` bilan boshlab, xabarlarni o'qish"
      - "`failurePolicy: Ignore` qo'yib, buzilishlarni jimgina o'tkazib yuborish"
      - "Darhol `Deny` yoqib, shikoyat kelgan jamoalar uchun o'chirib turish"
    answer: 0
    explain: "Hujjatga ko'ra `Deny` va `Warn` birga ishlatilmaydi (ikkalasi bir xil xabarni takrorlaydi). `[Warn, Audit]` rejimi API javobini o'zgartirmaydi, lekin kim nimani buzayotganini ko'rsatadi. `failurePolicy` esa policy'ning o'z xatolari (masalan CEL xatosi) uchun, ifoda `false` bo'lganda emas."
  - q: "Policy faqat registry nomini va image'da `@sha256:` borligini tekshiradi. Bu qaysi hujumni yopmaydi?"
    options:
      - "Ro'yxatda yo'q, noma'lum registry'dan image tortib ishga tushirishni"
      - "Mutable tag (`:1.8`) ortidagi image'ni keyinchalik almashtirib qo'yishni"
      - "Ishonchli registry'ga yuklangan imzosiz image'ni digest bilan ishlatishni"
      - "`:latest` tag'i bilan har safar boshqa image tortilib qolishini"
    answer: 2
    explain: "Registry va digest tekshiruvi image nimadan kelishini va o'zgarmasligini ta'minlaydi, lekin uni kim yaratganini emas. Imzo (cosign va Sigstore) aynan shuni isbotlaydi: shu digest ma'lum CI identity (OIDC issuer va subject) tomonidan imzolangan. Laboratoriyadagi `verifyImages` modeli imzoni tekshirmaydi, faqat registry va digest."
  - q: "Gatekeeper'da yangi Constraint'ni `enforcementAction: dryrun` bilan yaratdingiz. Nima kuzatiladi?"
    options:
      - "Buzgan obyektlar dastlabki 10 daqiqada o'tadi, keyin `deny` kuchga kiradi"
      - "Hech narsa tekshirilmaydi: `dryrun` constraint'ni butunlay o'chirib qo'yadi"
      - "Foydalanuvchi har buzilishda darhol `kubectl` ogohlantirishini oladi"
      - "Obyektlar rad etilmaydi, buzganlari Constraint'ning `status` maydonida ko'rinadi"
    answer: 3
    explain: "Gatekeeper hujjatiga ko'ra `dryrun` o'zgartirishsiz qo'yiladi va ta'sir qiladigan resurslar `status` da ko'rinadi (audit shu ro'yxatni to'ldiradi). `warn` foydalanuvchiga darhol ogohlantirish beradi, `deny` (default) rad etadi. Bu VAP'dagi `Audit` va `Warn` rejimlariga o'xshash rollout yo'li."
  - q: "`cosign verify` keyless imzoda `--certificate-identity` va `--certificate-oidc-issuer` nima uchun majburiy?"
    options:
      - "Ular registry'dagi imzo fayli va sertifikat joylashgan manzilni ko'rsatadi"
      - "Imzo har qanday kalitdan emas, aynan kutilgan CI identity'dan ekanini tasdiqlash uchun"
      - "Ular Rekor jurnaliga so'rov yubormay, imzoni offline tekshirishni yoqadi"
      - "Ular tekshiruv natijasiga ta'sir qilmaydi, faqat audit log'ga yozib qo'yiladi"
    answer: 1
    explain: "Fulcio OIDC token bergan istalgan identity'ga qisqa muddatli sertifikat beradi. Faqat imzo kriptografik to'g'ri ekanini tekshirish yetmaydi: hujumchi ham o'z identity'si bilan imzolay oladi. Identity (masalan sizning workflow'ingiz) va issuer (masalan GitHub OIDC) kutilganga mos kelishi shart."
task:
  title: "Image policy: registry, digest va validationActions"
  prompt: |
    Ikkita funksiya yozing:

    - `imageViolations(images, rule)` - policy'ni buzgan image'lar ro'yxatini qaytaradi. Image ruxsat etilgan bo'lishi uchun `rule.registries` dagi biror registry bilan boshlanishi kerak (`registry + "/"` prefiksi: `registry.example.com.evil.io/x` mos kelmaydi) va `rule.requireDigest` rost bo'lsa `@sha256:` va 64 ta hex belgi bilan tugashi shart.
    - `decide(actions, failures)` - `ValidatingAdmissionPolicyBinding.validationActions` mantiqi: `Deny` bo'lsa va buzilish bo'lsa `allowed: false`; `Warn` bo'lsa buzilishlar `warnings` ga; `Audit` bo'lsa `audit` ga tushadi. `Deny` va `Warn` birga berilsa xato tashlang (hujjat bu kombinatsiyaga ruxsat bermaydi).

    Starter faqat digest'ni tekshiradi (registry'ni emas) va `decide` doim ruxsat beradi. Testlar kichik misollarni va `ops.policy.admission` modeli bilan solishtirishni o'z ichiga oladi.
  lang: ts
  starter: |
    type Action = "Deny" | "Warn" | "Audit";
    type Rule = { registries: string[]; requireDigest: boolean };

    // Policy'ni buzgan image'lar.
    function imageViolations(images: string[], rule: Rule): string[] {
      // TODO: registry prefiksini ham tekshiring
      return images.filter((im) => rule.requireDigest && !/@sha256:[0-9a-f]{64}$/.test(im));
    }

    // validationActions mantiqi.
    function decide(actions: Action[], failures: string[]): { allowed: boolean; warnings: string[]; audit: string[] } {
      // TODO
      return { allowed: true, warnings: [], audit: [] };
    }

    const d = "sha256:" + "a".repeat(64);
    const rule: Rule = { registries: ["registry.example.com"], requireDigest: true };
    const images = [`registry.example.com/telemetry/worker@${d}`, "registry.example.com/telemetry/worker:1.8", `docker.io/library/node@${d}`];
    const bad = imageViolations(images, rule);
    console.log("buzganlar:", bad.length);
    console.log(decide(["Deny"], bad).allowed);
  solution: |
    type Action = "Deny" | "Warn" | "Audit";
    type Rule = { registries: string[]; requireDigest: boolean };

    // Policy'ni buzgan image'lar.
    function imageViolations(images: string[], rule: Rule): string[] {
      return images.filter((im) => {
        const registryOk = rule.registries.some((r) => im.startsWith(r + "/"));
        const digestOk = !rule.requireDigest || /@sha256:[0-9a-f]{64}$/.test(im);
        return !(registryOk && digestOk);
      });
    }

    // validationActions mantiqi.
    function decide(actions: Action[], failures: string[]): { allowed: boolean; warnings: string[]; audit: string[] } {
      if (actions.includes("Deny") && actions.includes("Warn")) throw new Error("Deny va Warn birga ishlatilmaydi");
      const failed = failures.length > 0;
      return {
        allowed: !(failed && actions.includes("Deny")),
        warnings: actions.includes("Warn") ? [...failures] : [],
        audit: actions.includes("Audit") ? [...failures] : [],
      };
    }

    const d = "sha256:" + "a".repeat(64);
    const rule: Rule = { registries: ["registry.example.com"], requireDigest: true };
    const images = [`registry.example.com/telemetry/worker@${d}`, "registry.example.com/telemetry/worker:1.8", `docker.io/library/node@${d}`];
    const bad = imageViolations(images, rule);
    console.log("buzganlar:", bad.length);
    console.log(decide(["Deny"], bad).allowed);
  solutionNotes: |
    - Registry tekshiruvi `startsWith(registry + "/")` bilan qilinadi. Faqat `startsWith(registry)` yozilsa `registry.example.com.evil.io/...` ham o'tib ketadi: nom prefiksi bir xil, host boshqa.
    - Digest va registry mustaqil shartlar, image ikkalasiga ham mos bo'lsa ruxsat. Shuning uchun buzilish `!(registryOk && digestOk)`.
    - `decide` da `Deny` faqat buzilish bo'lganda rad etadi. Buzilishsiz bo'sh ro'yxat `allowed: true` qoladi.
    - `Warn` va `Audit` natijani o'zgartirmaydi, faqat qayerga yozilishini belgilaydi: foydalanuvchiga ogohlantirish yoki audit log. `Deny` bilan `Warn` hujjatda birga ishlatilmaydi.
    - Bu faqat mantiq: haqiqiy `verifyImages` imzoni ham tekshiradi, bu yerdagi model esa tekshirmaydi.
  checklist:
    - "Registry prefiksi `registry/` bilan tekshiriladi, `evil.io` kabi o'xshash host o'tmaydi"
    - "Digest talabi `@sha256:` va aynan 64 hex belgi bilan tekshiriladi"
    - "`Deny` faqat buzilish bo'lganda `allowed: false` beradi"
    - "`Warn` va `Audit` buzilishlarni tegishli ro'yxatga yozadi, ruxsatni o'zgartirmaydi"
    - "`Deny` va `Warn` birga berilganda xato tashlanadi"
---

## Muammo

116-darsda RBAC va Pod Security Standards bilan kim nima qila olishini cheklaymiz, 117-darsda `securityContext` pod'ning xavfli maydonlarini yopadi. Aytaylik, `deployer` roli `apps` guruhidagi Deployment'larni yaratishi va o'zgartirishi mumkin. Lekin Deployment ichida nima yozilganiga hali hech narsa qarshilik qilmaydi. Kechagi deploy'da `ingest-api` `image: node:latest` bilan chiqdi: bugun ishlaydi, ikki hafta keyin boshqa versiya tortiladi va rollback'da qaysi image'ga qaytish noma'lum. `worker` Deployment'ida memory limit yo'q edi, bitta xotira oqishi butun node'ni bosib, qo'shni pod'larni `OOMKilled` qildi (56-darsda resurslar). Eng yomoni: kimdir `docker.io/random-user/ingest-api` ni ko'rsatib qo'ydi va bu image CI'dan emas, hech kim imzolamagan.

RBAC bu holatlarning birortasini ham to'xtatmaydi: u "kim" va "qaysi resurs" bilan ishlaydi, obyektning mazmuni bilan emas. `deployer` roliga ega odam to'g'ri huquq bilan noto'g'ri manifest yuboryapti. Code review va CI'dagi lint (92-darsda IaC sifati, 36-darsda sifat darvozalari) yordam beradi, lekin ularni aylanib o'tish oson: `kubectl apply` ni to'g'ridan-to'g'ri ishlatish, boshqa pipeline, avariya paytidagi qo'lda o'zgartirish. Kafolat faqat bitta joyda bo'lishi mumkin: hamma yo'l o'tadigan API server'da, obyekt etcd'ga yozilishidan oldin. Bu joy admission control.

## Asosiy g'oya

### Admission zanjiri

Har yozuvchi so'rov (`create`, `update`, `delete`, `connect`) API server'da (44-darsda arxitektura) shu tartibda o'tadi: autentifikatsiya, avtorizatsiya (RBAC), keyin admission, so'ng obyekt etcd'ga yoziladi. Kubernetes hujjatiga ko'ra admission ikki bosqichdan iborat: avval mutating controller'lar ishlaydi va obyektni o'zgartirishi mumkin, keyin validating controller'lar faqat tekshiradi. Istalgan bosqichda bitta rad etish butun so'rovni darhol rad etadi. Mutating bosqichdan keyin obyekt sxema bo'yicha ham tekshiriladi, shuning uchun mutate noto'g'ri maydon yozsa validating'ga yetmasdan to'xtaydi.

```mermaid
sequenceDiagram
    participant U as "kubectl / CI"
    participant A as "kube-apiserver"
    participant M as "Mutating (webhook, MutatingAdmissionPolicy)"
    participant V as "Validating (ValidatingAdmissionPolicy, webhook)"
    participant E as etcd
    U->>A: POST Deployment
    A->>A: authn, RBAC
    A->>M: obyekt
    M-->>A: o'zgartirilgan obyekt
    A->>A: schema validation
    A->>V: yakuniy obyekt
    V-->>A: ruxsat yoki rad
    A->>E: yozish
    A-->>U: 201 yoki xato
```

Hujjatda to'rtta maxsus controller bor: `MutatingAdmissionWebhook`, `ValidatingAdmissionWebhook`, `MutatingAdmissionPolicy` va `ValidatingAdmissionPolicy`. Oldingi ikkitasi tashqi HTTP servisni chaqiradi, keyingi ikkitasi esa deklarativ kodni API server'ning ichida bajaradi. Bundan tashqari `PodSecurity`, `ResourceQuota`, `LimitRanger`, `ServiceAccount` kabi o'rnatilgan controller'lar ham admission'ning bir qismi.

### Uch yo'l: webhook, policy engine va ichki policy

| Yo'l | Qayerda ishlaydi | Til | Kuchli tomoni | Xavfi |
|---|---|---|---|---|
| Admission webhook | tashqi HTTPS servis | istalgan | cheksiz moslashuvchan | tarmoq chaqiruvi, `failurePolicy`, kechikish |
| `ValidatingAdmissionPolicy` | API server ichida | CEL | tashqi servis yo'q, tez, klaster bilan birga ishlaydi | faqat tekshiradi, tashqi ma'lumot ola olmaydi |
| Kyverno | webhook, YAML policy | YAML, CEL | mutate, generate, image tekshiruvi | webhook xavfi, qo'shimcha komponent |
| OPA Gatekeeper | webhook, `ConstraintTemplate` | Rego | markazlashgan, audit | Rego o'rganish, webhook xavfi |

Qoida shunday: oddiy tekshiruvlar uchun (replicas chegarasi, label bor-yo'qligi, `:latest` taqiqi) avval o'rnatilgan `ValidatingAdmissionPolicy` yetadi. Mutate, boshqa obyektlarni generatsiya qilish, imzoni tekshirish va tashqi ma'lumot kerak bo'lganda policy engine (Kyverno, Gatekeeper) qo'shiladi. Bu klasterda `kubectl api-resources` `mutatingadmissionpolicies` ni ham `admissionregistration.k8s.io/v1` da ko'rsatdi, ya'ni 1.37 da u ham barqaror API guruhida.

## Chuqurroq: har bir yo'lning ichki tuzilishi

### ValidatingAdmissionPolicy

Policy ikki obyektdan iborat. `ValidatingAdmissionPolicy` nimani tekshirishni (qaysi resurslar, qaysi CEL ifodalari) tasvirlaydi, `ValidatingAdmissionPolicyBinding` esa uni qaysi doirada va qanday rejimda ishlatishni aytadi. Binding bo'lmasa policy hech narsa qilmaydi. Hujjatga ko'ra funksiya 1.30 dan stable.

Policy'ning asosiy qismlari:

- `matchConstraints.resourceRules` - qaysi `apiGroups`, `apiVersions`, `operations` va `resources` ga ishlaydi. Subresource ham alohida resurs sifatida yoziladi (`deployments/scale`), pastdagi real tajribada bu muhim bo'ladi.
- `validations[]` - CEL ifodalari. `expression` `true` bo'lsa o'tadi, `false` bo'lsa buzilish. `message` yoki dinamik `messageExpression` foydalanuvchiga ko'rinadi, `reason` ma'nosi mashina o'qiydigan sabab (`Invalid`, `Forbidden`).
- CEL ichida `object` (kelayotgan obyekt, DELETE da null), `oldObject` (mavjud obyekt, CREATE da null), `request`, `params` va `variables` kabi o'zgaruvchilar bor. `variables[]` takrorlanadigan ifodalarni nomlab beradi.
- `matchConditions` - qo'shimcha CEL filtri: masalan faqat ma'lum foydalanuvchidan kelgan so'rovlarga yoki ma'lum label'li obyektlarga ishlash.
- `failurePolicy` (`Fail` yoki `Ignore`) policy'ning o'z xatolari uchun: noto'g'ri sozlangan policy yoki xato bergan CEL ifodasi. Ifoda oddiy `false` bersa, bu buzilish, u `failurePolicy` ga emas, binding'dagi `validationActions` ga bog'liq.
- `paramKind` policy'ni umumiy qilib, sozlamani alohida obyektga (ConfigMap yoki CRD) chiqaradi. Binding'dagi `paramRef` konkret parametr obyektini ko'rsatadi, `parameterNotFoundAction` (majburiy maydon) parametr topilmasa nima bo'lishini belgilaydi: `Allow` yoki `Deny`.
- API server policy'ni qabul qilganda type checking o'tkazadi. Natija `status.typeChecking` da, bo'sh bo'lsa xato topilmagan.

Binding tomonida `validationActions` ro'yxati: `Deny` (so'rov rad etiladi), `Warn` (foydalanuvchiga ogohlantirish qaytariladi), `Audit` (audit event'ga yoziladi). Hujjatga ko'ra `Deny` va `Warn` birga ishlatilmaydi, chunki xabar ikki marta takrorlanadi. `namespaceSelector` va `objectSelector` doirani toraytiradi: masalan faqat `policy: enforced` label'li namespace'lar.

Eslatma: ba'zi API turlari admission tekshiruvidan ozod qilingan. Hujjat misol qilib ValidatingAdmissionPolicyBinding'ni o'zgartirishni taqiqlovchi policy yozib bo'lmasligini keltiradi: policy'ning o'zini policy bilan himoyalab bo'lmaydi.

### Admission webhook

Webhook'da API server tashqi HTTPS servisga `AdmissionReview` yuboradi va javob (`allowed: true` yoki `false`) kutadi. Konfiguratsiya `ValidatingWebhookConfiguration` yoki `MutatingWebhookConfiguration` obyektida. Hujjatdagi muhim parametrlar:

- `timeoutSeconds` - 1 dan 30 gacha, default 10 soniya. Webhook har so'rovga kechikish qo'shadi, shu sababli uni 2-5 soniyaga tushirish odat.
- `failurePolicy` - `Fail` (v1 da default, fail-closed) yoki `Ignore`. Webhook javob bermasa `Fail` so'rovni rad etadi.
- `sideEffects` - webhook boshqa obyektlarni o'zgartiradimi, `--dry-run` so'rovlarida chaqirilishi uchun muhim.
- `namespaceSelector`, `objectSelector`, `matchPolicy` (default `Equivalent`).
- Mutating webhook uchun `reinvocationPolicy` (`Never` yoki `IfNeeded`, default `Never`): boshqa webhook obyektni o'zgartirgandan keyin qayta chaqirish.

Eng og'ir xavf: `Fail` + o'z namespace'ini tekshiradigan webhook. Webhook pod'lari yiqilsa, ularni qayta yaratish so'rovi ham webhook'ga boradi va rad etiladi. Shuning uchun webhook o'zining namespace'ini va `kube-system` ni `namespaceSelector` bilan istisno qiladi, kamida ikki replika va `PodDisruptionBudget` bilan ishlaydi (58-darsda PDB).

### Kyverno

Kyverno policy'larni oddiy Kubernetes resursi sifatida YAML'da yozadi, Rego yoki boshqa til o'rganish shart emas. Hujjat bosh sahifasi policy turlarini ro'yxatlaydi: `ValidatingPolicy`, `MutatingPolicy`, `GeneratingPolicy`, `DeletingPolicy` va `ImageValidatingPolicy`. Ko'p mavjud repository'larda hali eski `ClusterPolicy` shakli uchraydi: `rules[]` ichida `match`, `validate`, `mutate`, `generate` va `verifyImages`. Laboratoriyadagi model aynan shu eski shaklni (pattern bilan `validate`, `patchStrategicMerge` bilan `mutate`) taqlid qiladi, yangi turlar boshqacha yoziladi, lekin g'oya bir xil. Eski shaklda `validationFailureAction` `Audit` (buzilish yoziladi, so'rov o'tadi) yoki `Enforce` (rad etadi) bo'ladi. Pod uchun yozilgan qoidalar Deployment, StatefulSet, Job va CronJob shablonlariga ham avtomatik qo'llanadi (autogen), shuning uchun policy'ni har controller uchun qayta yozish shart emas.

### OPA Gatekeeper

Gatekeeper ikki qismga bo'linadi. `ConstraintTemplate` Rego tilida mantiqni va yangi CRD turini (masalan `K8sRequiredLabels`) tasvirlaydi. Shu turdagi `Constraint` obyekti esa qayerga (`match`) va qanday parametrlar bilan qo'llanishini aytadi. Hujjatga ko'ra `enforcementAction` uch qiymatli: `deny` (default, rad etadi), `dryrun` (hech narsa o'zgarmaydi, buzganlar `status` da ro'yxatlanadi) va `warn` (rad etmaydi, `kubectl apply` paytida darhol ogohlantirish beradi). Gatekeeper audit funksiyasi mavjud obyektlarni vaqti-vaqti bilan qayta tekshiradi: policy keyin qo'yilsa ham eski buzilishlar topiladi. Bu VAP'dagi `Warn` va `Audit` rollout yo'liga o'xshash: avval kuzat, keyin rad et.

### Image imzosini tekshirish

Registry va digest tekshiruvi (12-darsda tag va digest, 39-darsda image pipeline) image qayerdan kelishini cheklaydi, lekin uni kim yaratganini isbotlamaydi. Imzo shuni isbotlaydi. Sigstore hujjatidagi keyless oqim: cosign vaqtinchalik kalit juftini yaratadi, OIDC token bilan Fulcio sertifikat markaziga murojaat qiladi va qisqa muddatli sertifikat oladi. Imzo, sertifikat va image digest'i Rekor shaffoflik jurnaliga yoziladi, shaxsiy kalit esa bir martalik. Tekshirishda imzo sertifikatning ochiq kaliti bilan solishtiriladi, sertifikatdagi identity kutilganga mosligi, sertifikat zanjiri Sigstore ildizi bilan tasdiqlanishi va Rekor'da yozuv mavjudligi tekshiriladi.

CI'da tekshiruv ko'rinishi (bu muhitda cosign, registry va CI yo'q, buyruq hujjatdan):

```bash
cosign verify ghcr.io/acme/ingest-api@sha256:<digest> \
  --certificate-identity=https://github.com/acme/ingest-api/.github/workflows/release.yaml@refs/heads/main \
  --certificate-oidc-issuer=https://token.actions.githubusercontent.com
```

`--certificate-identity` va `--certificate-oidc-issuer` majburiy: Fulcio OIDC token bergan har qanday identity'ga sertifikat beradi, shuning uchun faqat "imzo to'g'ri" yetarli emas, imzolagan aynan sizning release workflow'ingiz bo'lishi kerak. Imzo tag'ga emas, digest'ga bog'lanadi: tag boshqa image'ga ko'chirilishi mumkin. Klasterda bu tekshiruvni admission bosqichida policy engine bajaradi: Kyverno'da `verifyImages` yoki yangi `ImageValidatingPolicy` turi imzo tekshiruvini deklarativ yozadi. Mexanizm va flag'lar versiyaga bog'liq o'zgaradi, shuning uchun aniq sintaksis uchun joriy Kyverno va cosign hujjatlariga qarang.

## Misol: real VAP va laboratoriya

### Real klaster: rad etish xabari

Bu muhitda k3s `v1.37.3+k3s1`. Namespace `l118` ga `policy: enforced` label qo'yiladi. Policy uch narsani talab qiladi: replicas parametrdan (ConfigMap) olingan eng kam qiymatdan kam bo'lmasin, image tag'i aniq bo'lsin, har konteynerda memory limit bo'lsin.

```yaml
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata:
  name: l118-deployment-rules
spec:
  failurePolicy: Fail
  paramKind:
    apiVersion: v1
    kind: ConfigMap
  matchConstraints:
    resourceRules:
    - apiGroups: ["apps"]
      apiVersions: ["v1"]
      operations: ["CREATE", "UPDATE"]
      resources: ["deployments"]
  variables:
  - name: containers
    expression: "object.spec.template.spec.containers"
  validations:
  - expression: "object.spec.replicas >= int(params.data.minReplicas)"
    messageExpression: "'replicas kamida ' + params.data.minReplicas + ' bo\\'lishi kerak, so\\'ralgan: ' + string(object.spec.replicas)"
    reason: Invalid
  - expression: "variables.containers.all(c, !c.image.endsWith(':latest') && c.image.contains(':'))"
    message: "image tag aniq bo'lishi kerak: ':latest' yoki tagsiz image mumkin emas"
    reason: Invalid
  - expression: "variables.containers.all(c, has(c.resources) && has(c.resources.limits) && 'memory' in c.resources.limits)"
    message: "har konteynerda resources.limits.memory majburiy"
    reason: Invalid
```

Binding policy'ni faqat `policy: enforced` label'li namespace'larga bog'laydi va parametrni `default/l118-params` ConfigMap'dan oladi (`data.minReplicas: "2"`):

```yaml
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicyBinding
metadata:
  name: l118-deployment-rules
spec:
  policyName: l118-deployment-rules
  validationActions: ["Deny"]
  paramRef:
    name: l118-params
    namespace: default
    parameterNotFoundAction: Deny
  matchResources:
    namespaceSelector:
      matchLabels:
        policy: enforced
```

Birinchi urinish: `replicas: 1`, `image: nginx:latest`, limit yo'q. Manifest uchala qoidani ham buzadi, lekin xabarda faqat birinchi buzilgan validation ko'rinadi.

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
kubectl apply -f ns.yaml -f param.yaml -f vap.yaml -f binding.yaml
kubectl apply -f bad.yaml
```

```text
namespace/l118 created
configmap/l118-params created
validatingadmissionpolicy.admissionregistration.k8s.io/l118-deployment-rules created
validatingadmissionpolicybinding.admissionregistration.k8s.io/l118-deployment-rules created
The deployments "ingest-api" is invalid: : ValidatingAdmissionPolicy 'l118-deployment-rules' with binding 'l118-deployment-rules' denied request: replicas kamida 2 bo'lishi kerak, so'ralgan: 1
```

Xabar formati: policy nomi, binding nomi va `messageExpression` natijasi. Obyekt etcd'ga yozilmadi. Endi replicas'ni 2 qilamiz, qolgan xatolarni birma-bir ochamiz:

```bash
kubectl apply -f bad2.yaml   # replicas: 2, image: nginx:latest, limit yo'q
kubectl apply -f bad3.yaml   # replicas: 2, image: nginx:1.29-alpine, limit yo'q
kubectl apply -f good.yaml   # replicas: 2, aniq tag, limits.memory bor
```

```text
The deployments "ingest-api" is invalid: : ValidatingAdmissionPolicy 'l118-deployment-rules' with binding 'l118-deployment-rules' denied request: image tag aniq bo'lishi kerak: ':latest' yoki tagsiz image mumkin emas
The deployments "ingest-api" is invalid: : ValidatingAdmissionPolicy 'l118-deployment-rules' with binding 'l118-deployment-rules' denied request: har konteynerda resources.limits.memory majburiy
deployment.apps/ingest-api created
```

Har buzilish o'z xabarini berdi va to'g'ri manifest o'tdi. Endi policy'ning teshigi. Policy faqat `deployments` resursiga moslangan. `kubectl patch` shu resursga boradi, `kubectl scale` esa `deployments/scale` subresource'iga:

```bash
kubectl -n l118 scale deploy ingest-api --replicas=1
kubectl -n l118 get deploy ingest-api -o jsonpath='{.spec.replicas}{"\n"}'
kubectl -n l118 patch deploy ingest-api --type=merge -p '{"spec":{"replicas":1}}'
```

```text
deployment.apps/ingest-api scaled
1
The deployments "ingest-api" is invalid: : ValidatingAdmissionPolicy 'l118-deployment-rules' with binding 'l118-deployment-rules' denied request: replicas kamida 2 bo'lishi kerak, so'ralgan: 1
```

`scale` o'tib ketdi va Deployment 1 replika bilan qoldi, `patch` esa rad etildi. Admission so'rovni resurs va subresource bo'yicha moslaydi, `deployments/scale` esa Scale turidagi alohida obyekt. Bu tushunmovchilik policy ishlayapti degan yolg'on ishonch beradi. Chora: `resourceRules` ga `deployments/scale` ni qo'shib, u uchun alohida ifoda yozish (`object.spec.replicas` Scale obyektida ham bor), yoki bu jarayonni autoscaler va RBAC bilan cheklash.

Joriy qilish yo'li: binding'ni `Warn` va `Audit` ga o'tkazamiz. So'rov o'tadi, lekin buzilishlar foydalanuvchiga ko'rinadi:

```bash
kubectl patch validatingadmissionpolicybinding l118-deployment-rules --type=merge \
  -p '{"spec":{"validationActions":["Warn","Audit"]}}'
kubectl apply -f bad2.yaml
```

```text
validatingadmissionpolicybinding.admissionregistration.k8s.io/l118-deployment-rules patched
Warning: Validation failed for ValidatingAdmissionPolicy 'l118-deployment-rules' with binding 'l118-deployment-rules': image tag aniq bo'lishi kerak: ':latest' yoki tagsiz image mumkin emas
Warning: Validation failed for ValidatingAdmissionPolicy 'l118-deployment-rules' with binding 'l118-deployment-rules': har konteynerda resources.limits.memory majburiy
deployment.apps/ingest-api configured
```

Bu rejimda ikkala buzilish ogohlantirish sifatida chiqdi (Deny rejimidagi kabi faqat birinchisi emas) va obyekt `configured`. Dasturchi buzilishni ko'radi, deploy to'xtamaydi. Oxirgi tekshiruv: binding `Deny` ga qaytarilgach, label'siz namespace'da xuddi shu buzuq manifest o'tdi (`deployment.apps/ingest-api created`): `namespaceSelector` doirani aniq cheklaydi. Tajriba tugagach binding, policy, ConfigMap va namespace o'chirildi.

### Laboratoriya: Kyverno uslubidagi policy

Laboratoriyadagi `ops.policy.admission` Kyverno'ga o'xshash dvigatel: avval barcha `mutate` qoidalar, keyin `validate` va `verifyImages`. `Enforce` buzilishi obyektni rad etadi, `Audit` faqat ogohlantiradi. Pod uchun yozilgan qoida Deployment'ga ham qo'llanadi. Quyidagi Deployment'da bitta konteyner limit'siz, label `team` yo'q.

```ops run
const dep = `
apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api, namespace: prod }
spec:
  replicas: 2
  selector: { matchLabels: { app: ingest-api } }
  template:
    metadata: { labels: { app: ingest-api } }
    spec:
      containers:
      - { name: api, image: "docker.io/library/node:latest" }
      - { name: sidecar, image: "registry.example.com/platform/otel:1.4" }
`;
const policies = `
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata: { name: require-limits }
spec:
  validationFailureAction: Enforce
  rules:
  - name: memory-limit
    match: { any: [{ resources: { kinds: [Pod] } }] }
    validate:
      message: "har konteynerda memory limit majburiy"
      pattern:
        spec:
          containers:
          - resources:
              limits:
                memory: "?*"
---
apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata: { name: team-label }
spec:
  validationFailureAction: Audit
  rules:
  - name: team
    match: { any: [{ resources: { kinds: [Pod] } }] }
    validate:
      message: "label team majburiy"
      pattern:
        metadata:
          labels:
            team: "?*"
`;
const res = ops.policy.admission(dep, policies);
res.print();
console.log("admitted:", res.admitted.length);
console.log(res.results[0].messages.map((m) => `${m.policy}/${m.rule} ${m.action}`));
```

```text
Error from server: admission webhook "validate.kyverno.svc-fail" denied the request:

resource Deployment/prod/ingest-api was blocked due to the following policies

require-limits:
  memory-limit: 'validation error: har konteynerda memory limit majburiy. rule memory-limit failed at path /spec/containers/0/resources/'
Warning: policy team-label.team: validation error: label team majburiy. rule team failed at path /metadata/labels/team/
admitted: 0
[
  "require-limits/memory-limit blocked",
  "team-label/team audit"
]
```

Izoh: `require-limits` `Enforce` rejimida, shuning uchun Deployment rad etildi (`admitted: 0`) va xabar buzilish yo'lini (`/spec/containers/0/resources/`) ko'rsatadi. `team-label` `Audit` rejimida: u ham buzildi, lekin faqat `Warning:` qatori chiqdi. Qoida `kinds: [Pod]` uchun yozilgan, lekin Deployment tekshirildi: autogen shablonni pod ko'rinishida tekshiradi. Real Kyverno chiqishi boshqacha bo'lishi mumkin, bu yerda xabar formati modelniki.

Endi mutate va image tekshiruvi. Birinchi policy konteynerga `allowPrivilegeEscalation: false` qo'shadi (`+(...)` anchor'i maydon yo'q bo'lsa qo'shadi, bor bo'lsa tegmaydi). Ikkinchisi `verifyImages` modeli bilan faqat ruxsat etilgan registry va digest talabini tekshiradi. Muhim cheklov: model imzoni **tekshirmaydi**, real `verifyImages` esa cosign imzosini ham tekshiradi.

```ops run
const pod = (image: string) => ({
  kind: "Pod", metadata: { name: "worker", namespace: "prod", labels: { team: "telemetry" } },
  spec: { containers: [{ name: "worker", image, resources: { limits: { memory: "128Mi" } } }] },
});
const digest = "sha256:" + "a".repeat(64);
const policies = [
  { name: "default-security", rules: [{ name: "no-priv-esc", match: { resources: { kinds: ["Pod"] } },
    mutate: { patchStrategicMerge: { spec: { containers: [{ "(name)": "*", securityContext: { "+(allowPrivilegeEscalation)": false } }] } } } }] },
  { name: "trusted-images", validationFailureAction: "Enforce", rules: [{ name: "registry-digest", match: { resources: { kinds: ["Pod"] } },
    verifyImages: { allowedRegistries: ["registry.example.com"], requireDigest: true, message: "image ishonchli registry'dan va digest bilan bo'lishi kerak" } }] },
];
for (const image of ["docker.io/library/node:22", "registry.example.com/telemetry/worker:1.8", `registry.example.com/telemetry/worker@${digest}`]) {
  console.log("---", image.replace(digest, "sha256:aaaa..."));
  ops.policy.admission(pod(image), policies).print();
}
const ok = ops.policy.admission(pod(`registry.example.com/telemetry/worker@${digest}`), policies);
console.log(JSON.stringify(ok.admitted[0].spec.containers[0].securityContext));
```

```text
--- docker.io/library/node:22
Error from server: admission webhook "validate.kyverno.svc-fail" denied the request:

resource Pod/prod/worker was blocked due to the following policies

trusted-images:
  registry-digest: 'image verification failed: image ishonchli registry'dan va digest bilan bo'lishi kerak: docker.io/library/node:22'
--- registry.example.com/telemetry/worker:1.8
Error from server: admission webhook "validate.kyverno.svc-fail" denied the request:

resource Pod/prod/worker was blocked due to the following policies

trusted-images:
  registry-digest: 'image verification failed: image ishonchli registry'dan va digest bilan bo'lishi kerak: registry.example.com/telemetry/worker:1.8'
--- registry.example.com/telemetry/worker@sha256:aaaa...
pod/worker configured (mutated)
{"allowPrivilegeEscalation":false}
```

Birinchi ikki image rad etildi: birinchisi noto'g'ri registry'dan, ikkinchisi to'g'ri registry'dan, lekin tag bilan (digest yo'q). Uchinchisi o'tdi va `configured (mutated)` deb belgilandi: mutate bosqichi `securityContext` ni qo'shdi, validating bosqichi o'zgargan obyektni ko'rdi. Bu Kubernetes'dagi tartib: mutating oldin, validating keyin.

### Mashq: image policy va validationActions

Policy mantig'ining ikki qismini o'zingiz yozing: image'larni registry va digest bo'yicha tekshirish hamda binding'dagi `validationActions` natijasini hisoblash. Starter faqat digest'ni tekshiradi va hamma narsaga ruxsat beradi.

```ops run
type Action = "Deny" | "Warn" | "Audit";
type Rule = { registries: string[]; requireDigest: boolean };

// Policy'ni buzgan image'lar.
function imageViolations(images: string[], rule: Rule): string[] {
  // TODO: registry prefiksini ham tekshiring
  return images.filter((im) => rule.requireDigest && !/@sha256:[0-9a-f]{64}$/.test(im));
}

// validationActions mantiqi.
function decide(actions: Action[], failures: string[]): { allowed: boolean; warnings: string[]; audit: string[] } {
  // TODO
  return { allowed: true, warnings: [], audit: [] };
}

const d = "sha256:" + "a".repeat(64);
const rule: Rule = { registries: ["registry.example.com"], requireDigest: true };
const images = [`registry.example.com/telemetry/worker@${d}`, "registry.example.com/telemetry/worker:1.8", `docker.io/library/node@${d}`];
const bad = imageViolations(images, rule);
console.log("buzganlar:", bad.length);
console.log(decide(["Deny"], bad).allowed);
```

```ops test
const dg = "sha256:" + "a".repeat(64);
const r1: Rule = { registries: ["registry.example.com"], requireDigest: true };
check("registry tekshiriladi: boshqa registry digest bilan ham rad", () => imageViolations([`docker.io/library/node@${dg}`], r1).length === 1);
check("to'g'ri registry va digest o'tadi", () => imageViolations([`registry.example.com/telemetry/worker@${dg}`], r1).length === 0);
check("o'xshash host (evil.io) o'tmaydi", () => imageViolations([`registry.example.com.evil.io/x@${dg}`], r1).length === 1);
check("digest talab qilinmasa tag o'tadi", () => imageViolations(["ghcr.io/acme/api:1.0"], { registries: ["ghcr.io/acme"], requireDigest: false }).length === 0);
check("Deny va buzilish: rad", () => decide(["Deny"], ["x"]).allowed === false && decide(["Deny"], []).allowed === true);
check("Warn va Audit: o'tadi, lekin ro'yxatlanadi; Deny+Warn xato", () => {
  const r = decide(["Warn", "Audit"], ["a", "b"]);
  let threw = false;
  try { decide(["Deny", "Warn"], ["a"]); } catch { threw = true; }
  return r.allowed && r.warnings.length === 2 && r.audit.length === 2 && threw;
});
check("ops.policy.admission modeli bilan mos", () => {
  const reg = "ghcr.io/acme";
  const mk = (im: string) => ({ kind: "Pod", metadata: { name: "p" }, spec: { containers: [{ name: "c", image: im }] } });
  const pol = [{ name: "v", validationFailureAction: "Enforce", rules: [{ name: "r", match: { resources: { kinds: ["Pod"] } }, verifyImages: { allowedRegistries: [reg], requireDigest: true } }] }];
  return [`ghcr.io/acme/a@${dg}`, "ghcr.io/acme/a:2", `quay.io/x/a@${dg}`].every((im) =>
    ops.policy.admission(mk(im), pol).results[0].admitted === (imageViolations([im], { registries: [reg], requireDigest: true }).length === 0));
});
```

## Qachon qo'llamaslik kerak

- **Policy to'liq xavfsizlik emas.** Admission faqat API orqali kelgan so'rovlarni ko'radi. Node'ga kirgan hujumchi, etcd'ga to'g'ridan-to'g'ri yozish yoki policy bo'lmagan subresource (yuqoridagi `scale` misoli) uni chetlab o'tadi. RBAC, Pod Security va runtime himoyasi (116-117-darslar) bilan birga qatlamli ishlatiladi.
- **Webhook ortiqcha bo'lsa ishlatmang.** Replicas chegarasi yoki label tekshiruvi uchun Kyverno yoki Gatekeeper o'rnatish yangi `failurePolicy` xavfi, yangilash va monitoring yuki qo'shadi. O'rnatilgan `ValidatingAdmissionPolicy` tashqi servissiz ishlaydi.
- **Birdan `Deny` qilmang.** Mavjud ishlayotgan Deployment'lar yangi policy'ni buzishi mumkin va keyingi oddiy `update` (masalan image yangilash) kutilmaganda rad etiladi. Avval `Warn` va `Audit`, buzilishlar tuzatilgach `Deny`.
- **Mutate'ni ko'p ishlatmang.** Foydalanuvchi yozmagan maydonlar paydo bo'lsa, Git'dagi manifest va klasterdagi obyekt farq qiladi: GitOps drift ko'rsatadi (80-darsda), debug qiyinlashadi. Default'larni imkon qadar shablonda (Helm yoki Kustomize) bering, mutate'ni faqat himoya chorasi uchun saqlang.
- **Imzo tekshiruvi build'ni to'g'rilamaydi.** Imzolangan image zaiflik yo'qligini anglatmaydi, faqat ma'lum identity yaratganini. Zaiflik skanerlash va SBOM (25-darsda) alohida qatlam. Policy'ni tag emas, digest bilan ishlating.
- **Policy'ni policy bilan himoyalab bo'lmaydi.** Hujjat ValidatingAdmissionPolicyBinding kabi turlarni admission'dan ozod qiladi. Policy obyektlarini o'zgartirish huquqi RBAC bilan kam odamga berilishi kerak.

## Production'da

Nimani o'lchash:

- Webhook kechikishi va xatolari: API server metrikasi `apiserver_admission_webhook_admission_duration_seconds` (webhook nomi va natija bo'yicha) rad etishlar soni `apiserver_admission_webhook_rejection_total` va `failurePolicy: Ignore` tufayli o'tkazib yuborilgan chaqiruvlar `apiserver_admission_webhook_fail_open_total` (webhook ulangandagina paydo bo'ladi). Kechikish oshsa har `kubectl apply` sekinlashadi.
- Policy natijalari: Kyverno va Gatekeeper audit natijalari, `kubectl get` bilan `status` dagi violation'lar. VAP'da audit event'larda `validation.policy.admission.k8s.io/validation_failure` annotatsiyasi.
- Warn rejimida chiqqan ogohlantirishlar: CI log'larida `Warning: Validation failed` qatorlarini sanang, nol bo'lgunga qadar `Deny` ga o'tmang.

Checklist:

1. Yangi policy'ni `Warn` va `Audit` bilan boshlang, buzilishlar nolga tushgach `Deny` qiling.
2. Webhook uchun: kamida 2 replika, PDB, `timeoutSeconds` 2-5, o'z namespace'i va `kube-system` ni `namespaceSelector` bilan istisno qiling, `failurePolicy` ni ongli tanlang.
3. Subresource'larni tekshiring: `scale`, `status`, `exec` kabi yo'llar policy'dan chetda qolmaganiga ishonch hosil qiling (`kubectl auth can-i` va real urinish).
4. Policy'ni Git'da saqlang va GitOps (80-dars) bilan yetkazing: policy o'zgarishi ham PR va review'dan o'tsin.
5. Image'larni digest bilan ishlating va imzoni CI'da (38-39-darslar) qo'ying. Admission'da imzo tekshiruvini avval `Audit` rejimida sinang.
6. Istisnolarni (exemption) ro'yxatlang: har istisno muddati va egasi bilan, aks holda "vaqtinchalik" istisno doimiy bo'lib qoladi.

## Xulosa

- RBAC kim nima qila olishini hal qiladi, admission esa obyekt mazmunini tekshiradi: `:latest`, limit'siz konteyner va noma'lum registry'ni faqat shu qatlam to'xtatadi.
- Tartib: mutating, sxema tekshiruvi, validating. Bitta rad etish so'rovni to'xtatadi, validate mutate natijasini ko'radi.
- Oddiy qoidalar uchun o'rnatilgan `ValidatingAdmissionPolicy` (CEL, Binding, `validationActions`) yetadi. Webhook asosidagi Kyverno va Gatekeeper mutate, generate, imzo tekshiruvi va tashqi ma'lumot kerak bo'lganda qo'shiladi, lekin `failurePolicy` xavfini olib keladi.
- Policy'ni `Warn` va `Audit` bilan kuzatib, keyin `Deny` ga o'tkazing. Subresource (`deployments/scale`) va namespace doirasi policy'dagi teshik bo'lishi mumkin.
- Imzo isbotlaydi: aynan shu digest ma'lum CI identity tomonidan yaratilgan. Registry va digest tekshiruvi buni isbotlamaydi, `cosign verify` esa identity va issuer ni tekshiradi.
