---
n: 77
slug: kustomize
title: "Manifestlarni boshqarish: Kustomize base, overlay va patch"
summary: "Bitta servisning dev va production manifestlarini nusxalamasdan boshqarish: Kustomize'ning base va overlay modeli, `kubectl apply -k` va `kubectl kustomize`. Transformer'lar (namespace, namePrefix, labels, images, replicas), strategic merge va JSON 6902 patch'lar, configMapGenerator va hash suffix orqali config o'zgarganda avtomatik rollout. Transformer'larning manba kodidagi tartibi, `commonLabels` va selector o'zgarmasligi tuzog'i (real klasterda `field is immutable`), eski ConfigMap'larni prune qilish. Laboratoriyada `ops.kustomize` modeli real `kubectl kustomize` bilan solishtiriladi."
duration: 60
sources:
  - id: kustomize
    note: "kustomization.yaml maydonlari: resources, namespace, namePrefix, labels, images, replicas, patches, configMapGenerator, generatorOptions"
  - id: k8s-kustomize-task
    note: "kubectl apply -k va kubectl kustomize, generator'lar va hash suffix, base va overlay misollari"
quiz:
  - q: "Overlay `namePrefix: dev-` ishlatadi va base'dagi Deployment'ga `patches` bilan resurs limitlarini qo'shmoqchi. Patch ichida Deployment nomi qanday yozilishi kerak?"
    options:
      - "`dev-ingest-api`, chunki patch yakuniy, prefiks qo'shilgan nomni qidiradi"
      - "`ingest-api`: patch'lar namePrefix'dan oldin, asl nom bo'yicha qo'llanadi"
      - "Ikkala nom ham ishlaydi: kustomize prefiksli va prefiksiz nomni qidiradi"
      - "Nomni yozmasa ham bo'ladi: merge patch obyektni kind bo'yicha topib oladi"
    answer: 1
    explain: "kusttarget manba kodida transformer'lar tartibi: avval strategic merge va `patches`, keyin namespace, namePrefix va suffix, labels va hokazo. Patch bajarilayotganda prefiks hali qo'shilmagan, shuning uchun target asl nom bilan topiladi. `dev-ingest-api` yozilsa 'no resource matches' xatosi chiqadi. Kind bo'yicha topish faqat `target` bilan (kind va regex name) mumkin, oddiy strategic merge patch'da nom majburiy."
  - q: "Jamoa ConfigMap'ni qo'lda yozadi va `LOG_LEVEL=debug` ga o'zgartirib `kubectl apply -k` qiladi. ConfigMap yangilandi, lekin `ingest-api` pod'lari eski qiymat bilan ishlayapti. configMapGenerator bu muammoni qanday hal qiladi?"
    options:
      - "Generator ConfigMap'dagi yangi qiymatni pod'ning ishlayotgan jarayoniga yuboradi"
      - "Generator har o'zgarishda Deployment'ni majburan o'chirib, qayta yaratadi"
      - "Generator apply tugagach `kubectl rollout restart` buyrug'ini o'zi chaqiradi"
      - "Nomga mazmun hash'i qo'shiladi, havola yangilanib, rolling update boshlanadi"
    answer: 3
    explain: "Env o'zgaruvchilar pod ishga tushganda o'qiladi (61-dars). Qo'lda yozilgan ConfigMap nomi o'zgarmasa, Deployment template'i ham o'zgarmaydi va rollout bo'lmaydi. Generator mazmun hash'ini nomga qo'shadi (`ingest-config-hf678c7m2b`) va havolalarni yangilaydi, shu sababli template o'zgaradi va rolling update ishga tushadi. Generator jarayonga hech narsa yubormaydi va Deployment'ni o'chirmaydi."
  - q: "Production overlay'ida `commonLabels: {env: prod}` yozilgan. Mavjud Deployment bor klasterda `kubectl apply -k` qilindi va quyidagi xato chiqdi: `spec.selector: Invalid value ... field is immutable`. Nega?"
    options:
      - "Eski `commonLabels` selector'ni ham o'zgartiradi, u esa immutable"
      - "`env` label kaliti Kubernetes'da band va selector'da ishlatib bo'lmaydi"
      - "Label'ni overlay'da qo'shib bo'lmaydi, u base manifestida yozilishi kerak"
      - "kubectl ichidagi kustomize eskirgan va `commonLabels`ni noto'g'ri yozadi"
    answer: 0
    explain: "Eski `commonLabels` metadata, pod template va selector'larga bir vaqtda yoziladi. `spec.selector` yaratilgandan keyin o'zgarmaydi, shuning uchun mavjud Deployment'ga yangi label qo'shish rad etiladi. Yangi `labels` maydoni default'da selector'ga tegmaydi (`includeSelectors: false`). Bu darsda real klasterda shu xato olindi. Label nomi band emas va kustomize versiyasi sababchi emas."
  - q: "Yuqori overlay'da JSON 6902 patch `path: /spec/template/spec/containers/1/image` bilan sidecar image'ini almashtiryapti. Boshqa jamoa base'da konteynerlar tartibini o'zgartirdi. Nima bo'ladi?"
    options:
      - "Kustomize konteynerni nomidan taniydi va patch'ni to'g'ri joyga o'zi ko'chiradi"
      - "Build xato bilan to'xtaydi, chunki indeksdagi konteyner nomi mos kelmay qoladi"
      - "Patch indeks bo'yicha ishlab, boshqa konteyner image'ini jimgina almashtiradi"
      - "Patch o'tkazib yuboriladi, kustomize esa bu haqda ogohlantirish chiqaradi"
    answer: 2
    explain: "JSON 6902 ro'yxat elementiga faqat indeks bilan murojaat qiladi. Indeks 1 hali mavjud bo'lgani uchun xato chiqmaydi, lekin u endi boshqa konteynerga ishora qiladi. Laboratoriyada shu holat ko'rsatildi. Strategic merge patch esa konteynerlarni `name` kaliti bo'yicha topadi va tartibga bog'liq emas."
  - q: "`kubectl apply -k` bilan ConfigMap generator ishlatilgan overlay'ni 10 marta o'zgartirib apply qildingiz. `kubectl get cm` da nima ko'rinadi va nega?"
    options:
      - "Faqat oxirgi ConfigMap: apply eski hash'li obyektlarni o'zi o'chirib boradi"
      - "Hamma versiyalar qoladi: apply prune'siz eski obyektlarni o'zi o'chirmaydi"
      - "Hech narsa: generator ConfigMap'ni klasterda emas, build xotirasida saqlaydi"
      - "Oxirgi ikkitasi: Kubernetes ConfigMap tarixini ikkita versiya bilan cheklaydi"
    answer: 1
    explain: "Hash suffix tufayli har bir mazmun alohida nomli obyekt. `kubectl apply` eskilarini tegmaydi, ular to'planib boradi. Real klasterda `kubectl apply -k --prune -l env=dev` eskisini o'chirdi. GitOps vositalari (80-dars) prune'ni o'zi qiladi. ConfigMap tarixini Kubernetes cheklamaydi."
  - q: "Jamoa uchinchi tomon ochiq manbali dastur uchun (masalan, ingress controller) Kustomize overlay yozmoqchi va uni versiyalab, `helm install` kabi release tarixi bilan boshqarmoqchi. Kustomize nimalarni bermaydi?"
    options:
      - "Base manifestlarini o'zgartirmasdan resurs maydonlarini patch qilish imkonini"
      - "Har muhit uchun namespace, nom prefiksi va umumiy label qo'yish imkoniyatini"
      - "Shablon va values bilan parametrlash, versiyalangan paket va release tarixini"
      - "Dev va production kabi bir nechta muhit uchun alohida overlay yozish imkonini"
    answer: 2
    explain: "Kustomize YAML'ni YAML sifatida o'zgartiradi: template tili, `if` va `range`, paket formati va release tarixi yo'q. Rollback uchun git'dagi oldingi commit'ga qaytiladi. Parametrlash, paketlash va release tarixi kerak bo'lsa Helm (78-dars). Patch, namespace, label va overlay Kustomize'ning kuchli tomonlari."
task:
  title: "Strategic merge: ro'yxatlarni name bo'yicha birlashtirish"
  prompt: |
    Kustomize'ning strategic merge patch'ida `containers` va `env` kabi ro'yxatlar elementlarning `name` kaliti bo'yicha birlashadi: bir xil `name` topilsa element chuqur birlashtiriladi, topilmasa element yangi sifatida qo'shiladi. Oddiy JSON merge patch'da esa ro'yxat butunlay almashadi.

    `mergeByName(base, patch)` funksiyasini yozing:

    - Natija yangi massiv: `base` va `patch` o'zgarmasligi shart.
    - Natija tartibi (real `kubectl kustomize` bilan tekshirilgan): avval `patch`dagi elementlar patch tartibida (`base`da bir xil `name` bor bo'lsa `mergeItem` bilan birlashgan, yo'q bo'lsa yangi), keyin faqat `base`da bor elementlar o'z tartibida.
    - `mergeItem(base, patch)`: oddiy maydonlar `patch`dan olinadi; ikkala tomonda obyekt bo'lsa chuqur birlashadi; ikkala tomonda `name` kalitli obyektlar ro'yxati bo'lsa `mergeByName` bilan birlashadi; boshqa ro'yxatlar (masalan `args`) butunlay almashadi.

    Starter `patch` ni qaytaradi (JSON merge patch xulqi). Testlar natijani `ops.kustomize.smp` bilan solishtiradi.
  lang: ts
  starter: |
    type Item = { name: string; [k: string]: any };

    function mergeItem(base: any, patch: any): any {
      // TODO: obyektlarni chuqur birlashtiring, name'li ro'yxatlar uchun mergeByName
      return { ...base, ...patch };
    }

    function mergeByName(base: Item[], patch: Item[]): Item[] {
      // TODO: avval patch tartibida (mos name bo'lsa birlashtiring), keyin faqat base'dagilar
      return patch;
    }

    const base: Item[] = [
      { name: "api", image: "ingest-api:1.4.0", env: [{ name: "LOG_LEVEL", value: "info" }] },
      { name: "otel", image: "otel-agent:0.9" },
    ];
    const patch: Item[] = [
      { name: "api", env: [{ name: "BATCH_SIZE", value: "500" }] },
      { name: "cache", image: "redis:7" },
    ];
    const merged = mergeByName(base, patch);
    console.log(merged.map((c) => c.name).join(","));
    console.log(JSON.stringify(merged[0]));
  solution: |
    type Item = { name: string; [k: string]: any };

    const isObj = (v: any) => v !== null && typeof v === "object" && !Array.isArray(v);
    const isNamed = (v: any) => Array.isArray(v) && v.length > 0 && v.every((x) => isObj(x) && "name" in x);

    function mergeItem(base: any, patch: any): any {
      const out: any = { ...base };
      for (const [k, v] of Object.entries(patch)) {
        if (isNamed(v) && isNamed(base[k])) out[k] = mergeByName(base[k], v as Item[]);
        else if (isObj(v) && isObj(base[k])) out[k] = mergeItem(base[k], v);
        else out[k] = v;
      }
      return out;
    }

    function mergeByName(base: Item[], patch: Item[]): Item[] {
      const seen = new Set<string>();
      const out: Item[] = patch.map((p) => {
        seen.add(p.name);
        const b = base.find((x) => x.name === p.name);
        return b ? mergeItem(b, p) : { ...p };
      });
      for (const b of base) if (!seen.has(b.name)) out.push({ ...b });
      return out;
    }

    const base: Item[] = [
      { name: "api", image: "ingest-api:1.4.0", env: [{ name: "LOG_LEVEL", value: "info" }] },
      { name: "otel", image: "otel-agent:0.9" },
    ];
    const patch: Item[] = [
      { name: "api", env: [{ name: "BATCH_SIZE", value: "500" }] },
      { name: "cache", image: "redis:7" },
    ];
    const merged = mergeByName(base, patch);
    console.log(merged.map((c) => c.name).join(","));
    console.log(JSON.stringify(merged[0]));
  solutionNotes: |
    - Ro'yxat elementini topish kaliti `name`: bu Kubernetes OpenAPI sxemasidagi `x-kubernetes-patch-merge-key`. Kustomize uni `containers`, `env`, `volumes` va boshqa maydonlar uchun biladi; mashqda hamma ro'yxat uchun `name` deb soddalashtirildi.
    - Tartib qoidasi aniq: avval patch elementlari patch tartibida, keyin base'da qolganlar. Kustomize SMP'si (kyaml `merge2`) shunday ishlaydi: bu `kubectl kustomize` bilan tekshirildi. Natijada konteynerlar tartibi base'dagidan farq qilishi mumkin, shuning uchun JSON patch indeksiga tayanmang.
    - Rekursiya ikki joyda: `mergeItem` ichida ichki `env` ro'yxati uchun `mergeByName`, ichki obyekt uchun `mergeItem`. Bitta funksiyada ikkala holatni hal qilishga urinish ko'pincha chalkashadi.
    - `args: [...]` kabi `name`siz ro'yxatlar to'liq almashadi. Strategic merge'da ham shunday: u faqat kalitli ro'yxatlarni birlashtiradi.
    - Nusxa olish (`{ ...p }`, `{ ...b }`) kiruvchi massivlarni o'zgartirmaslik uchun. `mergeItem` ham har safar yangi obyekt yaratadi, shuning uchun yuzaki nusxa yetarli.
  checklist:
    - "Natija yangi massiv, base va patch o'zgarmaydi"
    - "Patch elementlari patch tartibida, keyin faqat base'dagilar; bir xil name chuqur birlashadi"
    - "Ichki env ro'yxati ham name bo'yicha birlashadi"
    - "name'siz ro'yxat (args) butunlay almashadi"
---

## Muammo

`ingest-api` uchta muhitda ishlaydi: dev, staging, production. Manifestlar uchta katalogga nusxalangan. Production'da 6 replika va 512Mi xotira, dev'da 2 replika va 128Mi. Image tag har release'da uch joyda qo'lda o'zgartiriladi. Bir hafta ichida staging'dagi `Service` portini o'zgartirishdi, production'dagisini unutishdi. Dev'dagi ConfigMap'ga `BATCH_SIZE` qo'shildi, production'ga yetib bormadi, va production worker'i o'zgarmagan qiymat bilan ishlashda davom etdi. Uch papka orasidagi farqlarni `diff` bilan qidirish ish bo'lib qoldi: qaysi farq ataylab, qaysisi tasodif?

Birinchi urinish odatda matn almashtirish: `sed -i s/IMAGE_TAG/1.5.0/` yoki `envsubst`. U YAML'ni oddiy matn deb ko'radi: bo'sh qiymat, chekinish va tirnoq xatolari faqat `kubectl apply` paytida chiqadi. Ikkinchi urinish dasturlash tilidagi template (Helm, 78-dars): kuchli, lekin shablon bilan YAML aralashadi va o'qish qiyinlashadi.

Kustomize boshqa yo'ldan boradi: bitta umumiy **base** (muhitga bog'liq bo'lmagan manifestlar) va har muhit uchun kichik **overlay**, unda faqat farqlar yoziladi. Template tili yo'q: har bir qadam to'g'ri YAML'ni to'g'ri YAML'ga aylantiradi. Bu dars shu modelni, uning transformer'larini, patch turlarini va config o'zgarganda rollout'ni qanday ishga tushirishini ko'rsatadi.

## Asosiy g'oya

### Base va overlay

Kustomize `kubectl` ichiga o'rnatilgan: `kubectl kustomize <katalog>` natijani chop etadi, `kubectl apply -k <katalog>` uni klasterga qo'llaydi. Bu muhitda `kubectl` 1.37.4 va unga kirgan Kustomize v5.8.1. Alohida `kustomize` dasturi yangiroq bo'lishi mumkin, `kubectl version` o'rnatilgan versiyani ko'rsatadi.

Har katalogda `kustomization.yaml` fayli bor. U qaysi manifestlar yig'ilishini (`resources`) va ularga qanday o'zgartirishlar qo'llanishini (transformer'lar, patch'lar, generator'lar) aytadi. `resources` fayl yoki boshqa kustomization katalogi bo'lishi mumkin. Overlay base'ni `resources` orqali chaqiradi va ustiga o'z o'zgarishlarini qo'yadi:

```mermaid
graph TD
  B["base/<br/>deployment.yaml, service.yaml<br/>configMapGenerator: ingest-config"] --> D["overlays/dev<br/>namespace l77-dev, namePrefix dev-,<br/>LOG_LEVEL=debug"]
  B --> P["overlays/prod<br/>namespace l77-prod, replicas 6,<br/>image 1.5.0, resurs patch"]
  D --> L["overlays/lab<br/>images: nginx stub"]
```

Base hech qachon overlay'dan xabardor emas: bog'liqlik faqat bir tomonlama. Shu sababli base'ni dev, staging va production uchun bir xil qoldirib, har muhitning farqini bitta kichik faylda ko'rish mumkin.

### Transformer'lar

Eng ko'p ishlatiladigan maydonlar:

| Maydon | Nima qiladi |
|---|---|
| `namespace` | Hamma namespace'li obyektlarga `metadata.namespace` yozadi (cluster-scoped obyektlarga tegmaydi) |
| `namePrefix`, `nameSuffix` | Obyekt nomiga old yoki orqa qo'shimcha; ichkaridagi havolalar (masalan `configMapRef`) ham yangilanadi |
| `labels` | Berilgan label'larni metadata'ga qo'shadi; `includeSelectors` va `includeTemplates` selector va pod template'ga ham yozilishini boshqaradi |
| `commonAnnotations` | Annotation'larni hamma obyektga qo'shadi |
| `images` | Image nomi yoki tag'ini almashtiradi (`newName`, `newTag`, `digest`) |
| `replicas` | Deployment, StatefulSet kabi obyektlarning replika sonini yozadi |
| `patches` | Alohida o'zgartirish: strategic merge yoki JSON 6902 |
| `configMapGenerator`, `secretGenerator` | Fayl yoki literal'lardan ConfigMap va Secret yaratadi |

`images` transformer pod template ichidagi har image'ni nomi bo'yicha topadi, shuning uchun CI'da `kustomize edit set image registry.local/ingest-api=registry.local/ingest-api:1.5.0` kabi bitta buyruq tag'ni yangilaydi va manifest faylini tahrirlash shart emas.

### Ikki xil patch

Qolgan farqlar uchun `patches` ishlatiladi. U ikki formatni qabul qiladi.

**Strategic merge patch** (SMP): o'zgartirmoqchi bo'lgan qismni to'liq manifest shaklida, faqat kerakli maydonlar bilan yozasiz. Ro'yxatlar Kubernetes sxemasidagi merge kaliti bo'yicha birlashadi: `containers` va `env` `name` bo'yicha. Shuning uchun `resources` yozilgan konteyner qolgan maydonlarini yo'qotmaydi. Patch obyektini `kind` va `metadata.name` aniqlaydi. Natijada ro'yxat tartibi: avval patch'dagi elementlar patch tartibida, keyin faqat base'da bor elementlar (real `kubectl kustomize` bilan tekshirilgan).

**JSON 6902 patch**: `op` (`add`, `replace`, `remove`), `path` va `value` ro'yxati. U har qanday maydonga aniq yetib boradi, lekin ro'yxatga faqat indeks bilan murojaat qiladi. Patch qaysi obyektga tegishli ekanini `target` aytadi (kind, name va hokazo).

### Generator va hash suffix

`configMapGenerator` ConfigMap'ni literal yoki fayldan yaratadi va nomiga **mazmun hash'i** qo'shadi: `ingest-config-hf678c7m2b`. Kustomize shu nomga ishora qiladigan hamma joyni (Deployment'dagi `configMapRef`, `volumes`) yangi nomga o'zgartiradi. Natija: ConfigMap qiymati o'zgarsa, nomi o'zgaradi, Deployment pod template'i o'zgaradi va Kubernetes rolling update qiladi (53-dars). 61-darsda ko'rilgan muammo (ConfigMap yangilandi, lekin env pod ichida eskicha) shu bilan hal bo'ladi. Overlay'da `behavior: merge` yoki `replace` base'dagi generator'ni o'zgartiradi.

## Chuqurroq: build ichida nima bo'ladi

### Transformer tartibi

Kustomize transformer'larni kustomization.yaml'dagi yozilish tartibida emas, qat'iy tartibda bajaradi. Bu tartib manba kodida (`api/internal/target/kusttarget_configplugin.go`, `configureBuiltinTransformers`) shunday: strategic merge patch'lar, `patches`, namespace, namePrefix, nameSuffix, labels, commonAnnotations, JSON 6902 patch (eski `patchesJson6902`), replicas, images, replacements. Generator'lar transformer'lardan oldin ishlaydi, hash suffix esa eng oxirida, hamma o'zgarishdan keyin hisoblanadi.

Bundan ikki amaliy qoida kelib chiqadi. Birinchisi: `patches` namePrefix va namespace'dan oldin bajariladi, shuning uchun patch'da base'dagi **asl nom** yoziladi (`ingest-api`, `dev-ingest-api` emas). Ikkinchisi: hash suffix mazmunga qarab hisoblangani uchun namespace yoki label o'zgarishi ham hash'ni o'zgartiradi, chunki ular obyektning bir qismi.

### Label'lar va o'zgarmas selector

Eski `commonLabels` maydoni label'ni metadata'ga, pod template'ga va `selector`larga bir vaqtda yozadi. Deployment `spec.selector` yaratilgandan keyin o'zgarmaydi (52-dars), shuning uchun mavjud Deployment'ga `commonLabels` qo'shish xato beradi. Kustomize v5.8 `commonLabels` ni eskirgan deb ogohlantiradi va `labels` maydonini tavsiya qiladi, unda `includeSelectors` default'da `false`. Selector'ga label yozish faqat ataylab, yangi obyektlarda mantiqli.

### Prune: eski ConfigMap'lar

`kubectl apply` faqat berilgan obyektlarni yaratadi yoki yangilaydi. Hash suffix tufayli eski ConfigMap boshqa nomli obyekt va u o'zi o'chmaydi. `kubectl apply -k --prune -l <label>` shu label'dagi, endi manifestda yo'q obyektlarni o'chiradi. Real klasterda bu natija keyingi bo'limda. Deployment'ning `revisionHistoryLimit`i bilan eski ReplicaSet'lar rollback uchun saqlanadi: ularni ishlatayotgan eski ConfigMap'ni o'chirish rollback paytida pod'ni `CreateContainerConfigError` holatiga tushirishi mumkin, shuning uchun prune'ni tarixdagi revision'larni hisobga olib ishlating.

## Misol: base va overlay laboratoriyada va real klasterda

Birinchi blok to'liq base va production overlay'ni `ops.kustomize` modelida yig'adi (`buildObjects` tuzilgan obyektlarni qaytaradi). Fayllar xotirada, `files` obyektida: kalit yo'l, qiymat mazmun.

```ops run
const files: Record<string, string> = {
  "base/deployment.yaml": `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ingest-api
spec:
  replicas: 2
  selector:
    matchLabels:
      app: ingest-api
  template:
    metadata:
      labels:
        app: ingest-api
    spec:
      containers:
      - name: api
        image: registry.local/ingest-api:1.4.0
        ports:
        - containerPort: 3000
        envFrom:
        - configMapRef:
            name: ingest-config
        resources:
          requests:
            cpu: 100m
            memory: 128Mi
`,
  "base/service.yaml": `apiVersion: v1
kind: Service
metadata:
  name: ingest-api
spec:
  selector:
    app: ingest-api
  ports:
  - port: 80
    targetPort: 3000
`,
  "base/kustomization.yaml": `resources:
- deployment.yaml
- service.yaml
configMapGenerator:
- name: ingest-config
  literals:
  - LOG_LEVEL=info
  - BATCH_SIZE=100
`,
  "overlays/prod/kustomization.yaml": `resources:
- ../../base
namespace: l77-prod
labels:
- pairs:
    env: prod
images:
- name: registry.local/ingest-api
  newTag: 1.5.0
replicas:
- name: ingest-api
  count: 6
configMapGenerator:
- name: ingest-config
  behavior: merge
  literals:
  - BATCH_SIZE=500
patches:
- path: resources-patch.yaml
- target:
    kind: Service
    name: ingest-api
  patch: |-
    - op: add
      path: /metadata/annotations
      value:
        owner: telemetry-team
`,
  "overlays/prod/resources-patch.yaml": `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ingest-api
spec:
  template:
    spec:
      containers:
      - name: api
        resources:
          requests:
            cpu: 500m
            memory: 512Mi
          limits:
            memory: 512Mi
`,
};
const { resources } = ops.kustomize.buildObjects(files, "overlays/prod");
ops.table(resources.map((r: any) => ({
  kind: r.kind,
  name: r.metadata.name,
  ns: r.metadata.namespace,
  labels: JSON.stringify(r.metadata.labels),
  detail: r.kind === "Deployment" ? `replicas=${r.spec.replicas} image=${r.spec.template.spec.containers[0].image}` : "",
})));
const dep = resources.find((r: any) => r.kind === "Deployment");
console.log("envFrom ->", dep.spec.template.spec.containers[0].envFrom[0].configMapRef.name);
console.log("selector ->", JSON.stringify(dep.spec.selector.matchLabels));
```

```text
 kind       | name                     | ns       | labels         | detail
------------+--------------------------+----------+----------------+--------------------------------------------------
 ConfigMap  | ingest-config-7c9bh544d8 | l77-prod | {"env":"prod"} |
 Service    | ingest-api               | l77-prod | {"env":"prod"} |
 Deployment | ingest-api               | l77-prod | {"env":"prod"} | replicas=6 image=registry.local/ingest-api:1.5.0
envFrom -> ingest-config-7c9bh544d8
selector -> {"app":"ingest-api"}
```

Overlay'da bor-yo'g'i o'n besh qator bor, lekin natija: namespace yozilgan, image tag 1.5.0, replika 6, resurs patch'i `api` konteynerining qolgan maydonlarini (port, `envFrom`) saqlab qo'shilgan, Service'ga JSON patch bilan annotation tushgan. `BATCH_SIZE=500` base'dagi generator'ni `merge` qilgan, `LOG_LEVEL=info` qolgan. Deployment'ning `envFrom` havolasi hash'li yangi nomga o'zgargan. `labels` `env: prod` ni faqat metadata'ga yozgan, selector `app: ingest-api` bo'lib qoldi.

Xuddi shu fayllarni real `kubectl kustomize` bilan yig'ib solishtirdik (fayllar `/tmp/l77` ichida, buyruq `overlays/prod` katalogida):

```bash
kubectl kustomize overlays/prod
```

```text
apiVersion: v1
data:
  BATCH_SIZE: "500"
  LOG_LEVEL: info
kind: ConfigMap
metadata:
  labels:
    env: prod
  name: ingest-config-7c9bh544d8
  namespace: l77-prod
---
apiVersion: v1
kind: Service
metadata:
  annotations:
    owner: telemetry-team
  labels:
    env: prod
  name: ingest-api
  namespace: l77-prod
spec:
  ports:
  - port: 80
    targetPort: 3000
  selector:
    app: ingest-api
---
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    env: prod
  name: ingest-api
  namespace: l77-prod
spec:
  replicas: 6
  selector:
    matchLabels:
      app: ingest-api
  template:
    metadata:
      labels:
        app: ingest-api
    spec:
      containers:
      - envFrom:
        - configMapRef:
            name: ingest-config-7c9bh544d8
        image: registry.local/ingest-api:1.5.0
        name: api
        ports:
        - containerPort: 3000
        resources:
          limits:
            memory: 512Mi
          requests:
            cpu: 500m
            memory: 512Mi
```

Hash `7c9bh544d8` modelda ham, real asbobda ham bir xil: model hash algoritmini manba kodidan oladi. Obyektlar `ConfigMap`, `Service`, `Deployment` tartibida va kalitlar alifbo bo'yicha: Kustomize chiqishi doim shu tartibda, shuning uchun `git diff` barqaror.

Ikkinchi blok hash suffix'ni ko'rsatadi: bitta literal o'zgarsa nom o'zgaradi, Deployment'dagi havola unga ergashadi, bir xil mazmun esa bir xil nom beradi.

```ops run
const mk = (level: string): Record<string, string> => ({
  "base/deployment.yaml": `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ingest-api
spec:
  selector:
    matchLabels:
      app: ingest-api
  template:
    metadata:
      labels:
        app: ingest-api
    spec:
      containers:
      - name: api
        image: registry.local/ingest-api:1.4.0
        envFrom:
        - configMapRef:
            name: ingest-config
`,
  "base/kustomization.yaml": `resources:
- deployment.yaml
configMapGenerator:
- name: ingest-config
  literals:
  - LOG_LEVEL=${level}
`,
});
const names = (files: Record<string, string>) => {
  const { resources } = ops.kustomize.buildObjects(files, "base");
  const cm = resources.find((r: any) => r.kind === "ConfigMap");
  const dep = resources.find((r: any) => r.kind === "Deployment");
  return `${cm.metadata.name}  <-  envFrom: ${dep.spec.template.spec.containers[0].envFrom[0].configMapRef.name}`;
};
console.log("info :", names(mk("info")));
console.log("info :", names(mk("info")));
console.log("debug:", names(mk("debug")));
const noHash = mk("debug");
noHash["base/kustomization.yaml"] += "generatorOptions:\n  disableNameSuffixHash: true\n";
console.log("hash o'chirilgan:", names(noHash));
```

```text
info : ingest-config-hf678c7m2b  <-  envFrom: ingest-config-hf678c7m2b
info : ingest-config-hf678c7m2b  <-  envFrom: ingest-config-hf678c7m2b
debug: ingest-config-47668c6k28  <-  envFrom: ingest-config-47668c6k28
hash o'chirilgan: ingest-config  <-  envFrom: ingest-config
```

Birinchi ikki satr bir xil: hash mazmundan hisoblanadi, tasodifiy emas. `debug` boshqa nom beradi. `disableNameSuffixHash: true` bilan nom o'zgarmaydi va Deployment template'i ham o'zgarmaydi, ya'ni rollout ham bo'lmaydi: bu faqat ConfigMap'ni dastur o'zi qayta o'qiydigan (file watch) holatda mantiqli. Real asbobda ham `info` uchun `ingest-config-hf678c7m2b`, `debug` uchun `ingest-config-47668c6k28` chiqdi.

Uchinchi blok ikki patch turini bir xil Deployment'da solishtiradi, va oxirgi qatorda JSON patch'ning indeksga bog'liqligini ko'rsatadi.

```ops run
const dep = {
  apiVersion: "apps/v1", kind: "Deployment", metadata: { name: "ingest-api" },
  spec: { template: { spec: { containers: [
    { name: "api", image: "ingest-api:1.4.0", env: [{ name: "LOG_LEVEL", value: "info" }] },
    { name: "otel", image: "otel-agent:0.9" },
  ] } } },
};
const smp = ops.kustomize.smp(dep, {
  spec: { template: { spec: { containers: [{ name: "api", env: [{ name: "BATCH_SIZE", value: "500" }] }] } } },
}) as any;
const cs = smp.spec.template.spec.containers;
console.log("SMP konteynerlar:", cs.map((c: any) => c.name).join(","));
console.log("SMP api env     :", cs[0].env.map((e: any) => e.name).sort().join(","));
const jp = ops.kustomize.jsonPatch(dep, [
  { op: "replace", path: "/spec/template/spec/containers/1/image", value: "otel-agent:1.0" },
  { op: "add", path: "/spec/template/spec/containers/0/env/-", value: { name: "BATCH_SIZE", value: "500" } },
]) as any;
console.log("JSON6902 otel   :", jp.spec.template.spec.containers[1].image);
const reordered = { ...dep, spec: { template: { spec: { containers: [...dep.spec.template.spec.containers].reverse() } } } };
const bad = ops.kustomize.jsonPatch(reordered, [
  { op: "replace", path: "/spec/template/spec/containers/1/image", value: "otel-agent:1.0" },
]) as any;
console.log("tartib almashgach:", bad.spec.template.spec.containers.map((c: any) => `${c.name}=${c.image}`).join(" "));
```

```text
SMP konteynerlar: api,otel
SMP api env     : BATCH_SIZE,LOG_LEVEL
JSON6902 otel   : otel-agent:1.0
tartib almashgach: otel=otel-agent:0.9 api=otel-agent:1.0
```

SMP `api` konteynerini nomi bilan topdi, `otel`ga tegmadi va `env`ni ikkala o'zgaruvchi bilan qoldirdi. JSON patch ishladi, lekin oxirgi qatorda konteynerlar tartibi almashgach `1` indeks `api` ga o'tdi va uning image'i jimgina `otel-agent:1.0` ga aylandi, xato chiqmadi. Shu sabab konteyner va env uchun SMP, ro'yxat bo'lmagan aniq maydonlar (annotation, bitta skalyar) uchun JSON 6902 tanlanadi.

To'rtinchi blok `labels` va selector tuzog'ini ko'rsatadi.

```ops run
const dep = `apiVersion: apps/v1
kind: Deployment
metadata:
  name: ingest-api
spec:
  selector:
    matchLabels:
      app: ingest-api
  template:
    metadata:
      labels:
        app: ingest-api
    spec:
      containers:
      - name: api
        image: registry.local/ingest-api:1.4.0
`;
const build = (k: string) => ops.kustomize.buildObjects({ "k/deployment.yaml": dep, "k/kustomization.yaml": "resources:\n- deployment.yaml\n" + k }, "k");
const old = build("commonLabels:\n  env: dev\n");
console.log(old.warnings.join("\n"));
console.log("commonLabels     selector:", JSON.stringify(old.resources[0].spec.selector.matchLabels));
const neu = build("labels:\n- pairs:\n    env: dev\n");
console.log("labels           selector:", JSON.stringify(neu.resources[0].spec.selector.matchLabels));
const inc = build("labels:\n- pairs:\n    env: dev\n  includeSelectors: true\n  includeTemplates: true\n");
console.log("includeSelectors selector:", JSON.stringify(inc.resources[0].spec.selector.matchLabels));
console.log("includeTemplates pod label:", JSON.stringify(inc.resources[0].spec.template.metadata.labels));
```

```text
# Warning: 'commonLabels' is deprecated. Please use 'labels' instead. Run 'kustomize edit fix' to update your Kustomization automatically.
commonLabels     selector: {"app":"ingest-api","env":"dev"}
labels           selector: {"app":"ingest-api"}
includeSelectors selector: {"app":"ingest-api","env":"dev"}
includeTemplates pod label: {"app":"ingest-api","env":"dev"}
```

Ogohlantirish matni real `kubectl kustomize` chiqishi bilan bir xil. Eski maydon selector'ni o'zgartiradi, yangi `labels` esa faqat so'ralganda. Endi bu real klasterda nima qilishini ko'ramiz: avval `labels`siz Deployment'ni apply qildik, keyin `includeSelectors: true` bilan ikkinchi marta.

```bash
kubectl apply -k .          # birinchi marta: labels yo'q
# kustomization.yaml'ga labels: pairs env: dev, includeSelectors: true qo'shildi
kubectl apply -k .
```

```text
service/ingest-api created
deployment.apps/ingest-api created
service/ingest-api configured
The Deployment "ingest-api" is invalid: spec.selector: Invalid value: {"matchLabels":{"app":"ingest-api","env":"dev"}}: field is immutable
```

Service yangilandi (u selector'ni almashtira oladi), Deployment esa rad etildi. Natijada Service yangi label'ni so'raydi, Deployment pod'lari esa unda yo'q: apply yarim o'tgan holat. Shu sababli selector'ga tegadigan o'zgarish uchun eski obyektni o'chirib qayta yaratish kerak bo'ladi.

Endi generator va rollout. `overlays/lab` `dev` overlay'ni chaqiradi va image'ni ochiq `nginx` ga almashtiradi (haqiqiy image'siz pod ko'tarilmaydi). Birinchi apply:

```bash
kubectl create namespace l77-dev
kubectl apply -k overlays/lab
kubectl -n l77-dev get deploy,cm
```

```text
namespace/l77-dev created
configmap/dev-ingest-config-hgd66fh46h created
service/dev-ingest-api created
deployment.apps/dev-ingest-api created
NAME                             READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/dev-ingest-api   2/2     2            2           3s

NAME                                     DATA   AGE
configmap/dev-ingest-config-hgd66fh46h   2      3s
configmap/kube-root-ca.crt               1      3s
```

`dev` overlay'dagi `namePrefix: dev-` hash'dan oldin qo'llangan: ConfigMap nomi `dev-ingest-config-...`. Endi `LOG_LEVEL=debug` ni `trace` ga o'zgartirib `kubectl diff -k` bilan o'zgarishni oldindan ko'ramiz (faqat o'zgargan qatorlar):

```bash
kubectl diff -k overlays/lab | grep -E '^[-+] +(generation|name: dev|LOG_LEVEL)'
```

```text
-  generation: 1
+  generation: 2
-            name: dev-ingest-config-hgd66fh46h
+            name: dev-ingest-config-gmb5b5mcf8
+  LOG_LEVEL: trace
+  name: dev-ingest-config-gmb5b5mcf8
```

Deployment'da `generation` oshgan va `configMapRef.name` o'zgargan, ya'ni pod template o'zgargan; yangi nomli ConfigMap esa yaratilishi kerak. Bu bitta qator rollout'ni boshlaydi. `kubectl apply -k`dan keyin:

```bash
kubectl apply -k overlays/lab
kubectl -n l77-dev get cm,rs
```

```text
configmap/dev-ingest-config-gmb5b5mcf8 created
service/dev-ingest-api unchanged
deployment.apps/dev-ingest-api configured
NAME                                     DATA   AGE
configmap/dev-ingest-config-gmb5b5mcf8   2      4s
configmap/dev-ingest-config-hgd66fh46h   2      6s
configmap/kube-root-ca.crt               1      6s

NAME                                        DESIRED   CURRENT   READY   AGE
replicaset.apps/dev-ingest-api-75f84886b9   0         0         0       6s
replicaset.apps/dev-ingest-api-7c987cc5c4   2         2         2       4s
```

Yangi ConfigMap yaratildi, yangi ReplicaSet 2 ta pod bilan ko'tarildi, eski ReplicaSet 0 ga tushdi (rollback uchun saqlanadi), eski ConfigMap esa qoldi. Prune bilan o'chiramiz:

```bash
kubectl apply -k overlays/lab --prune -l env=dev --namespace l77-dev
```

```text
configmap/dev-ingest-config-gmb5b5mcf8 unchanged
service/dev-ingest-api unchanged
deployment.apps/dev-ingest-api unchanged
configmap/dev-ingest-config-hgd66fh46h pruned
```

(Bu buyruq `prune.go` dan eskirish haqida ogohlantirish ham chop etdi: kelajak versiyalarda `--prune-allowlist` ni aniq berish kerak bo'ladi.) Hamma real obyektlar `kubectl delete namespace l77-dev` bilan o'chirildi.

### Mashq: strategic merge'ni o'zingiz yozing

SMP ning ichki mantig'i oddiy: ro'yxatlarni kalit bo'yicha juftlab, qolganini rekursiv birlashtirish. Starter JSON merge patch kabi ro'yxatni butunlay almashtiradi. Uni to'g'rilang.

```ops run
type Item = { name: string; [k: string]: any };

function mergeItem(base: any, patch: any): any {
  // TODO: obyektlarni chuqur birlashtiring, name'li ro'yxatlar uchun mergeByName
  return { ...base, ...patch };
}

function mergeByName(base: Item[], patch: Item[]): Item[] {
  // TODO: avval patch tartibida (mos name bo'lsa birlashtiring), keyin faqat base'dagilar
  return patch;
}

const base: Item[] = [
  { name: "api", image: "ingest-api:1.4.0", env: [{ name: "LOG_LEVEL", value: "info" }] },
  { name: "otel", image: "otel-agent:0.9" },
];
const patch: Item[] = [
  { name: "api", env: [{ name: "BATCH_SIZE", value: "500" }] },
  { name: "cache", image: "redis:7" },
];
const merged = mergeByName(base, patch);
console.log(merged.map((c) => c.name).join(","));
console.log(JSON.stringify(merged[0]));
```

```ops test
const ref = (b: any[], p: any[]) => (ops.kustomize.smp(
  { apiVersion: "apps/v1", kind: "Deployment", metadata: { name: "x" }, spec: { template: { spec: { containers: b } } } },
  { spec: { template: { spec: { containers: p } } } },
) as any).spec.template.spec.containers;
const sort = (xs: any[]) => JSON.stringify(xs.map((c) => ({ ...c, env: c.env && [...c.env].sort((a: any, b: any) => a.name.localeCompare(b.name)) })));

check("bir xil name chuqur birlashadi, image saqlanadi", () => {
  const r = mergeByName([{ name: "api", image: "a:1" }], [{ name: "api", ports: [{ name: "http", containerPort: 1 }] }]);
  return r.length === 1 && r[0].image === "a:1" && r[0].ports[0].containerPort === 1;
});
check("tartib: avval patch elementlari, keyin faqat base'dagilar", () => {
  const r = mergeByName([{ name: "a" }, { name: "b" }], [{ name: "c" }, { name: "a", x: 1 }]);
  return r.map((i) => i.name).join("") === "cab" && r[1].x === 1;
});
check("ichki env ro'yxati name bo'yicha birlashadi", () => {
  const r = mergeByName([{ name: "api", env: [{ name: "A", value: "1" }, { name: "B", value: "2" }] }], [{ name: "api", env: [{ name: "B", value: "9" }, { name: "C", value: "3" }] }]);
  const e = r[0].env.map((x: any) => x.name + x.value).sort().join(",");
  return r[0].env.length === 3 && e === "A1,B9,C3";
});
check("name'siz ro'yxat (args) butunlay almashadi", () => {
  const r = mergeByName([{ name: "api", args: ["a", "b"] }], [{ name: "api", args: ["c"] }]);
  return JSON.stringify(r[0].args) === '["c"]';
});
check("kirish massivlari o'zgarmaydi", () => {
  const b = [{ name: "api", env: [{ name: "A", value: "1" }] }];
  const p = [{ name: "api", env: [{ name: "B", value: "2" }] }];
  const before = JSON.stringify([b, p]);
  mergeByName(b, p);
  return JSON.stringify([b, p]) === before;
});
check("ops.kustomize.smp natijasi bilan mos (boshqa ma'lumot)", () => {
  const b = [{ name: "w", image: "w:1", env: [{ name: "X", value: "1" }], resources: { limits: { memory: "1Gi" } } }, { name: "s", image: "s:1" }];
  const p = [{ name: "w", resources: { limits: { cpu: "1" } }, env: [{ name: "Y", value: "2" }] }, { name: "z", image: "z:1" }];
  return sort(mergeByName(b, p)) === sort(ref(b, p));
});
```

## Qachon qo'llamaslik kerak

Kustomize parametrlash vositasi emas. Unda `if`, `range`, o'zgaruvchi va funksiya yo'q: "replika soni 3 dan kam bo'lsa PodDisruptionBudget qo'shilsin" kabi shartli mantiq patch bilan yaxshi yozilmaydi. Shunday ehtiyoj ko'p bo'lsa Helm (78-dars) mantiqli.

Overlay'lar ko'payganda (dev, staging, uch region'li production) va ular ketma-ket bir-biriga patch qo'yganda "patch o'rmoni" paydo bo'ladi: yakuniy qiymat qaysi qatlamdan kelganini topish uchun har safar `kubectl kustomize` ishga tushirish kerak. Qoida: ikki-uch qatlamdan oshirmang va yakuniy natijani CI'da chop etib review qiling.

Kustomize paketlash va release tarixini bermaydi. Uchinchi tomon dasturini (ingress controller, cert-manager) o'rnatish uchun odatda Helm chart bor va u versiyalangan. Kustomize'ning `helmCharts` generator'i chart'ni shablonlab beradi, lekin release tarixi baribir yo'q: rollback git'dagi oldingi holatga qaytish bilan amalga oshadi.

Secret'lar uchun `secretGenerator` qiymatlarni git'dagi faylda ochiq matn yoki base64 qilib saqlaydi, ya'ni shifrlamaydi. Maxfiy qiymatlar uchun 115-darsdagi usullar kerak.

## Production'da

- CI'da har overlay uchun `kubectl kustomize overlays/<muhit>` ni ishga tushirib, natijani artifact qiling va pull request'da yakuniy YAML farqini ko'rsating. Ko'p jamoalar `kubectl kustomize ... | kubectl apply --dry-run=server -f -` bilan server tomonda tekshiradi.
- Apply'dan oldin `kubectl diff -k` ni ishlating: u hash'li ConfigMap va selector o'zgarishi kabi xavfli farqlarni ko'rsatadi.
- `kubectl version` ichidagi Kustomize versiyasini jamoa bilan kelishing: kubectl'ning o'rnatilgan va alohida `kustomize` buyrug'ining chiqishi versiyaga qarab farq qilishi mumkin. Real oqimda bitta versiyani (CI'dagi) belgilang.
- Eski ConfigMap'lar yig'ilishini `kubectl get cm -l ...` bilan kuzating; prune yoki GitOps vositasining prune'ini yoqing (80-dars). `revisionHistoryLimit` ichidagi ReplicaSet'lar ishlatadigan ConfigMap'lar rollback uchun kerak.
- `commonLabels` ni `labels` bilan almashtiring. `includeSelectors: true` faqat yangi obyektda va ongli qaror bilan.
- Image tag'ni CI `kustomize edit set image` bilan yangilasin: manifestga tag qo'lda yozilmaydi, promotion (81-dars) shu bitta qatorni o'zgartirishga tushadi.

## Xulosa

- Kustomize YAML'ni YAML sifatida o'zgartiradi: bitta base va har muhit uchun faqat farqlar yozilgan overlay. `kubectl apply -k` va `kubectl kustomize` kubectl'ga kirgan (bu muhitda v5.8.1).
- Transformer'lar qat'iy tartibda ishlaydi: patch'lar namespace va prefiksdan oldin, shuning uchun patch'da base'dagi asl nom yoziladi.
- SMP ro'yxatlarni `name` bo'yicha birlashtiradi, JSON 6902 indeksga bog'liq va tartib o'zgarsa jimgina boshqa elementga tegadi.
- `configMapGenerator` nomga mazmun hash'ini qo'shadi va havolalarni yangilaydi: config o'zgarsa pod template o'zgaradi va rollout bo'ladi. Eski ConfigMap'lar prune qilinmaguncha qoladi.
- `commonLabels` selector'ga yoziladi va mavjud Deployment'da `field is immutable` xatosini beradi; `labels` bilan almashtiring.
- Shartli mantiq, paket va release tarixi kerak bo'lsa Helm'ga o'ting (78-dars).
