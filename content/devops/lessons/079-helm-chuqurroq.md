---
n: 79
slug: helm-chuqurroq
title: "Helm chuqurroq: dependency, hook, lint, diff va keng tarqalgan xatolar"
summary: "Helm'ning production'da duch keladigan qismlari. Dependency (subchart): `Chart.yaml`dagi `dependencies`, `helm dependency update`, `Chart.lock`, `condition` qoidasi, values doirasi va `global`. Hook'lar: `pre-upgrade` migratsiya Job'i, `helm.sh/hook-weight` tartibi, delete policy'lar, hook'ning release manifestidan alohida ekani va xato hook'ning upgrade'ni yiqitishi (real klasterda). `helm lint`ning chegarasi (`required` lint'da tekshirilmaydi, `--strict`, `values.schema.json`), `helm template`, `--dry-run=server` va diff yondashuvi. Keng tarqalgan xatolar: o'zgarmas selector, begona obyekt egalik xatosi, qotib qolgan release."
duration: 65
sources:
  - id: helm-hooks
    note: "Hook turlari, hook-weight, hook-delete-policy va hook'larning release'dan alohida ekani"
  - id: helm-best-practices
    note: "Values, shablonlar, dependency'lar va labels bo'yicha tavsiyalar; values.schema.json"
  - id: helm-diff
    note: "helm diff upgrade: upgrade'dan oldin joriy release bilan farqni ko'rsatuvchi uchinchi tomon plugin'i (bu muhitda o'rnatilmagan)"
  - id: helm
    note: "helm dependency, helm lint, helm get hooks va upgrade/install flag'lari (helm v4.3 --help bo'yicha)"
quiz:
  - q: "`ingest-api` chart'ida `pre-upgrade` hook sifatida `db-migrate` Job'i bor. Migratsiya xato bilan tugadi (`BackoffLimitExceeded`). `helm upgrade` natijasi qanday bo'ladi?"
    options:
      - "Upgrade davom etadi: hook natijasi ma'lumot uchun bo'lib, manifestlarga ta'sir qilmaydi"
      - "Yangi Deployment baribir qo'llanadi, xato holatda faqat migratsiya Job'i qolib ketadi"
      - "Revision `failed` bo'ladi, obyektlar qo'llanmaydi, eskisi ishlayveradi"
      - "Helm Job'ni avtomatik o'chirib, upgrade muvaffaqiyatli bo'lguncha qayta urinadi"
    answer: 2
    explain: "Pre-hook'lar manifestlardan oldin bajariladi va Helm ularning tugashini kutadi. Real klasterda Job `Failed` bo'lgach upgrade xato berdi, 2-revision `failed` bo'ldi, `web-cache` replikasi o'zgarmadi. Avtomatik qayta urinish yo'q: Job yangi upgrade'da `before-hook-creation` policy bilan o'chiriladi."
  - q: "Release `web` o'rnatilgandan keyin `helm get manifest web` chiqishida migratsiya Job'i yo'q, lekin chart'da u bor. Bu nimani anglatadi?"
    options:
      - "Job umuman yaratilmagan, ya'ni `pre-install` hook o'rnatishda ishlamay qolgan"
      - "Hook'lar release manifestiga kirmaydi, ular `helm get hooks` orqali ko'rinadi"
      - "Job manifestda bor, lekin uni ko'rish uchun `helm get manifest --all` kerak"
      - "Job manifesti release Secret'iga yashirilgan va Helm buyruqlarida ko'rinmaydi"
    answer: 1
    explain: "Real klasterda `helm get manifest` ConfigMap, Service, Deployment'ni ko'rsatdi, `helm get hooks` esa Job'ni. Hook ishlagan (o'rnatish 8 soniya davom etdi), `hook-succeeded` policy esa uni o'chirdi. Shuning uchun hook yaratgan obyektlar `helm uninstall` bilan avtomatik o'chmaydi, policy'ni yozish shart."
  - q: "CI'da `helm lint` o'tdi, lekin `helm template` shu chart va shu qiymatlar bilan `Error: execution error ... image.tag kerak` berdi. Sabab?"
    options:
      - "Lint Chart.yaml va values'ni o'qiydi, shablon fayllarini esa render qilmaydi"
      - "`required` funksiyasi haqiqiy `helm install` paytidagina ishlashga mo'ljallangan"
      - "Helm 4'da lint shablon tekshiruvini `values.schema.json`ga butunlay topshirgan"
      - "Lint rejimida `required` xatosi fatal emas, u ogohlantirish bo'lib o'tib ketadi"
    answer: 3
    explain: "Real `helm lint` `level=WARN msg=\"missing required values\"` chop etdi va `0 chart(s) failed` bilan tugadi, `helm template` esa xato berdi. Lint shablonlarni render qiladi (sintaksis xatosini topadi), lekin `required`ni qat'iy tekshirmaydi. Majburiy qiymatlarni `helm template -f values-prod.yaml` yoki `values.schema.json` bilan tekshiring."
  - q: "Parent chart'da `condition: cache.enabled` yozilgan dependency bor. Foydalanuvchi values'da `cache:` bo'limini umuman yozmagan. Subchart o'rnatiladimi?"
    options:
      - "Yo'q: `cache.enabled` values'da aniq `true` qilib berilishi shart"
      - "Xato chiqadi: condition'da ko'rsatilgan yo'l values'da topilmaydi"
      - "Yo'q: u faqat `--set cache.enabled=true` berilsa o'rnatiladi"
      - "Ha: condition yo'li topilmasa, dependency yoqilgan deb hisoblanadi"
    answer: 3
    explain: "Manba kodida (`processDependencyConditions`) `Enabled` default true; faqat yo'l mavjud va boolean bo'lsa qiymat olinadi. Vergul bilan berilgan bir nechta yo'ldan birinchi boolean topilgani ustun. Yo'l yo'q yoki boolean emas bo'lsa keyingisiga o'tiladi. Shuning uchun `cache.enabled: false`ni ataylab yozish kerak."
  - q: "Chart yangilanishida `cache` subchart'ining Deployment selector label'i `app: web-cache` dan `app: web-redis` ga o'zgartirildi. `helm upgrade` qanday xato beradi va to'g'ri chora?"
    options:
      - "`field is immutable`: selector'ni o'zgartirmaslik yoki obyektni qayta yaratish"
      - "Xato bermaydi: Helm eski ReplicaSet'ni o'zi o'chirib, yangi selector bilan yaratadi"
      - "`invalid ownership metadata`: `helm upgrade --take-ownership` bilan egalikni olish"
      - "`another operation is in progress`: bir necha daqiqa kutib, upgrade'ni takrorlash"
    answer: 0
    explain: "Real klasterda server-side apply `Deployment.apps \"web-cache\" is invalid: spec.selector: ... field is immutable` bilan rad etdi va 4-revision `failed` bo'ldi. Selector'ga versiya yoki o'zgaruvchan label qo'ymang (`app.kubernetes.io/name` va `instance` kabi barqaror juftlik). Egalik xatosi boshqa vaziyat (begona obyekt)."
  - q: "Parent values'da `global: {env: staging}` va `cache: {global: {env: override}}` yozilgan. Subchart shablonida `.Values.global.env` nima qaytaradi?"
    options:
      - "`override`: subchart uchun yozilgan qiymat parentning umumiy qiymatidan ustun"
      - "`staging`: parentning `global` qiymati subchart'nikidan ustun keladi"
      - "Bo'sh satr: ikki `global` to'qnashganda Helm ikkala qiymatni ham tashlaydi"
      - "Xato: `global` kaliti parent va subchart bo'limida bir vaqtda berilmaydi"
    answer: 1
    explain: "Bu darsda real `helm template` bilan tekshirildi: `--set cache.global.env=override` berilsa ham subchart `staging`ni ko'rdi. Parent'ning `global` qiymatlari barcha subchart'larga kiradi va ularning ichidagi `global` yozuvini bosib o'tadi. `override` va 'bo'sh' variantlar real natijaga mos emas, xato ham chiqmaydi."
  - q: "Jamoa `helm diff upgrade` ni upgrade'dan oldin ishlatmoqchi. U haqida to'g'ri gap qaysi?"
    options:
      - "U uchinchi tomon plugin'i: uni o'rnatish va manbasini tekshirish kerak"
      - "U Helm'ning ichki buyrug'i: `helm diff` har bir o'rnatishda ishlaydi"
      - "U klasterdan hech narsa o'qimaydi, ikki chart papkasini solishtiradi"
      - "U upgrade'ni bajarib farqni ko'rsatadi, keyin rollback bilan qaytaradi"
    answer: 0
    explain: "`helm-diff` Helm'ga kirmagan plugin (manba: github.com/databus23/helm-diff). Bu muhitda o'rnatilmadi: plugin tekshiruvsiz manbadan keladi va xavfsizlik siyosati buni rad etdi. Plugin'siz muqobil: `helm get manifest` ni `helm template` natijasi bilan `diff -u` qilish yoki `helm upgrade --dry-run=server`."
task:
  title: "Dependency: condition va subchart values doirasi"
  prompt: |
    Parent chart'dagi dependency uchun ikki qoidani yozing:

    - `isEnabled(values, condition)`: `condition` vergul bilan ajratilgan nuqtali yo'llar ro'yxati (`"cache.enabled,features.cache"`). Yo'llar chapdan o'ngga tekshiriladi, qiymati **boolean** bo'lgan birinchi yo'l natijani beradi. Yo'l yo'q yoki qiymat boolean emas bo'lsa keyingisiga o'tiladi. Hech biri topilmasa dependency yoqilgan (`true`).
    - `subchartValues(parent, name, defaults)`: subchart ko'radigan qiymatlar. Tartib: subchart default'lari, ustiga parent'dagi `name` kaliti ostidagi qiymatlar (chuqur birlashma). Parent'ning boshqa kalitlari subchart'ga ko'rinmaydi. Faqat `global` istisno: parent'ning `global` qiymatlari subchart `global`iga qo'shiladi va uning o'zidagi `global`dan ustun.

    Starter `condition`ni hisobga olmaydi va faqat default'larni qaytaradi. Testlar yuqoridagi qoidalarni qo'lda tuzilgan misollarda tekshiradi.
  lang: ts
  starter: |
    const isMap = (v: any) => v !== null && typeof v === "object" && !Array.isArray(v);

    // Helm qoidasi: obyektlar birlashadi, massiv va skalyar almashadi.
    function merge(base: any, over: any): any {
      const out: any = { ...base };
      for (const [k, v] of Object.entries(over)) out[k] = isMap(v) && isMap(out[k]) ? merge(out[k], v) : v;
      return out;
    }

    function isEnabled(values: any, condition: string): boolean {
      // TODO: vergul bilan ajratilgan yo'llar, birinchi boolean g'olib, topilmasa true
      return true;
    }

    function subchartValues(parent: any, name: string, defaults: any): any {
      // TODO: defaults < parent[name], global parent'dan
      return defaults;
    }

    const parent = { global: { env: "staging" }, cache: { enabled: true, replicas: 5, global: { env: "override" } }, other: 1 };
    const defaults = { replicas: 1, image: "redis:7-alpine" };
    console.log(isEnabled(parent, "cache.enabled"), JSON.stringify(subchartValues(parent, "cache", defaults)));
  solution: |
    const isMap = (v: any) => v !== null && typeof v === "object" && !Array.isArray(v);

    // Helm qoidasi: obyektlar birlashadi, massiv va skalyar almashadi.
    function merge(base: any, over: any): any {
      const out: any = { ...base };
      for (const [k, v] of Object.entries(over)) out[k] = isMap(v) && isMap(out[k]) ? merge(out[k], v) : v;
      return out;
    }

    const pathValue = (v: any, path: string) => path.split(".").reduce((o, k) => (isMap(o) ? o[k] : undefined), v);

    function isEnabled(values: any, condition: string): boolean {
      for (const raw of condition.split(",")) {
        const path = raw.trim();
        if (!path) continue;
        const v = pathValue(values, path);
        if (typeof v === "boolean") return v;
      }
      return true;
    }

    function subchartValues(parent: any, name: string, defaults: any): any {
      const out = merge(defaults, isMap(parent[name]) ? parent[name] : {});
      if (isMap(parent.global)) out.global = merge(isMap(out.global) ? out.global : {}, parent.global);
      return out;
    }

    const parent = { global: { env: "staging" }, cache: { enabled: true, replicas: 5, global: { env: "override" } }, other: 1 };
    const defaults = { replicas: 1, image: "redis:7-alpine" };
    console.log(isEnabled(parent, "cache.enabled"), JSON.stringify(subchartValues(parent, "cache", defaults)));
  solutionNotes: |
    - Yo'l bo'yicha qiymat olishda oraliq qiymat obyekt bo'lmasa `undefined` qaytadi, xato emas: `a.b.c` yo'li uchun `a` mavjud bo'lmasa shunchaki "topilmadi".
    - `typeof v === "boolean"` tekshiruvi muhim: `"false"` satri yoki `0` boolean emas, shuning uchun keyingi yo'lga o'tiladi (Helm manba kodida bunday holat ogohlantirish bilan o'tkazib yuboriladi).
    - Faqat parent'ning `name` kaliti ostidagi qiymatlar subchart'ga kiradi, shuning uchun `other: 1` ko'rinmaydi. `enabled` kaliti esa subchart qiymatlari ichida qoladi (real `helm template` da ham shunday).
    - `global` alohida qoida: parent'ning `global`i subchart'ning o'z `global` yozuvidan keyin qo'llanadi, shuning uchun to'qnashuvda parent g'olib. Bu real `helm template` bilan tekshirilgan.
  checklist:
    - "Condition yo'llari vergul bilan ajratiladi, birinchi boolean g'olib"
    - "Yo'l yo'q yoki boolean emas bo'lsa keyingisiga, hech biri topilmasa true"
    - "Subchart faqat parent[name] qiymatlarini ko'radi"
    - "global parent'dan keladi va subchart'ning o'z global'idan ustun"
---

## Muammo

78-darsdagi chart bilan `ingest-api` production'ga chiqdi. Keyin uchta muammo ketma-ket keldi. Birinchisi: servis Redis'siz ishlamaydi va jamoa Redis manifestlarini o'z chart'iga nusxalab qo'ydi; boshqa jamoa o'zining Redis chart'ini yozdi, ikkalasi har xil. Ikkinchisi: yangi versiya `users` jadvaliga ustun qo'shadi va migratsiya Job'i yangi pod'lardan oldin ishlashi kerak, lekin `helm upgrade` faqat obyektlarni yuboradi. Uchinchisi: CI'da `helm lint` yashil, production'da esa `helm upgrade` `field is immutable` yoki `exists and cannot be imported into the current release` xatosi bilan yiqiladi, release `failed` holatida qoladi va "upgrade aniq nimani o'zgartiradi" degan savolga javob yo'q.

Bu dars shu muammolarning Helm'dagi javoblarini beradi: **dependency**lar (boshqa chart'ni paket sifatida ulash), **hook**lar (release hayot siklining aniq nuqtalarida ishlaydigan obyektlar), tekshiruv zinapoyasi (`lint`, `template`, server dry-run, diff) va real klasterda uchraydigan xatolar.

## Asosiy g'oya

### Dependency: subchart

Chart boshqa chart'larga bog'liq bo'lishi mumkin. `Chart.yaml`da (apiVersion v2) `dependencies` ro'yxati yoziladi:

```yaml
apiVersion: v2
name: telemetry
version: 0.2.0
appVersion: "1.4.0"
dependencies:
- name: cache
  version: 0.1.0
  repository: file://../cache
  condition: cache.enabled
```

`repository` `https://...` chart repository, `oci://...` registry yoki `file://` lokal yo'l bo'lishi mumkin. `helm dependency update telemetry` dependency'larni yuklab `charts/` ichiga `.tgz` qilib qo'yadi va `Chart.lock` yozadi. `Chart.lock` aniq versiyalar va ularning digest'ini saqlaydi: u git'ga kiradi, `helm dependency build` esa shu lock bo'yicha qayta tiklaydi. Bu lockfile g'oyasi (4-darsdagi `package-lock.json` kabi): ertaga repository'da yangi versiya chiqsa ham, build bir xil qoladi.

Subchart **o'z** qiymatlarini ko'radi, parent'nikini emas. Subchart'ning `.Values`i: uning `values.yaml`i, ustiga parent'ning `values.yaml`idagi subchart nomi ostidagi bo'lim (`cache:`), va istisno sifatida `global`: parent'dagi `global` qiymatlari hamma subchart'ga ko'rinadi. Parent subchart shablonlariga bevosita yetmaydi, qiymatlar orqali sozlaydi.

`condition` dependency'ni yoqish yoki o'chirish yo'li: vergul bilan bir nechta nuqtali yo'l yozish mumkin va manba kodiga ko'ra (`processDependencyConditions`) qiymati **boolean** bo'lgan birinchi yo'l hal qiladi; yo'l topilmasa yoki boolean bo'lmasa keyingisiga o'tiladi va hech biri bo'lmasa dependency yoqilgan hisoblanadi. `alias` bir chart'ni ikki marta (masalan ikki Redis) ulash uchun, `tags` esa dependency'larni guruhlab boshqarish uchun.

### Hook'lar

Hook oddiy manifest, faqat annotation'i bor. `helm.sh/hook` qiymati qaysi nuqtada ishlashini aytadi: `pre-install`, `post-install`, `pre-upgrade`, `post-upgrade`, `pre-delete`, `post-delete`, `pre-rollback`, `post-rollback` yoki `test` (`helm test`). Bir hook bir nechta nuqtani vergul bilan sanashi mumkin. `helm.sh/hook-weight` (qator ko'rinishidagi son) bir nuqtadagi hook'lar tartibini beradi: kichik son oldin; teng bo'lsa nom bo'yicha (manba kodi: `hookByWeight`). `helm.sh/hook-delete-policy` hook obyekti qachon o'chirilishini aytadi: `before-hook-creation` (default: yangi hook yaratilishidan oldin eskisi o'chadi), `hook-succeeded`, `hook-failed`.

Hook'lar release manifestining qismi emas: Helm ularni alohida saqlaydi (`helm get hooks`), `helm get manifest` ko'rsatmaydi. Helm hook'ni yaratadi va Job yoki Pod tugashini **kutadi** (`--timeout` gacha). Shu sababli `pre-upgrade` Job'i migratsiya uchun mos: u muvaffaqiyatli tugamaguncha asosiy obyektlar qo'llanmaydi.

```mermaid
sequenceDiagram
  participant H as helm upgrade
  participant K as Kubernetes API
  H->>K: pre-upgrade hook'lar (weight tartibida)
  K-->>H: Job tugadi (yoki xato)
  Note over H,K: hook xato bersa: revision failed, manifestlar qo'llanmaydi
  H->>K: manifestlar (Deployment va boshqalar)
  H->>K: post-upgrade hook'lar
  H-->>H: revision deployed
```

### Tekshiruv zinapoyasi

Pastdan yuqoriga: `helm lint` (chart tuzilishi va shablon render'i), `helm template` (to'liq render, qiymatlarning o'zi bilan), `helm install --dry-run=server` va `helm template | kubectl apply --dry-run=server` (API server sxema va admission tekshiruvi), va nihoyat **diff**: yangi render joriy release bilan solishtiriladi. Diff uchun mashhur yo'l `helm-diff` plugin'i (`helm diff upgrade`, uchinchi tomon, bu muhitda o'rnatilmagan). Plugin'siz muqobil: `helm get manifest` natijasini `helm template` bilan `diff -u` qilish.

## Chuqurroq: ichki tafsilotlar va chegaralar

### Hook'larning aniq qoidalari

- **Weight va tartib**: hook'lar `weight` bo'yicha o'sish tartibida saralanadi, teng bo'lsa nom bo'yicha. Har hook tugagandan keyingisi boshlanadi.
- **Delete policy yo'q bo'lsa** default `before-hook-creation`: keyingi upgrade shu nomli eski obyektni o'chirib qayta yaratadi. `hook-succeeded` muvaffaqiyatli tugagan Job'ni darhol o'chiradi, xato bo'lsa Job qoladi (debug uchun `kubectl logs job/...` ishlatish mumkin). `hook-failed` esa xato bo'lganda o'chiradi.
- **Idempotentlik**: `pre-upgrade` hook har upgrade'da (shu jumladan qiymatni o'zgartirgan, kod o'zgarmagan upgrade'da ham) ishlaydi, shuning uchun migratsiya takror ishga tushganda zarar qilmasligi kerak (expand va contract yondashuvi, 41-dars).
- **Hook ham resurs**: Job hook'ining `backoffLimit` va `activeDeadlineSeconds` qiymatlarini belgilang. Aks holda xato Job qayta urinadi va upgrade `--timeout` gacha qotib turadi.
- **Hook release'ga kirmagani uchun** `helm uninstall` uni o'chirmaydi: policy yozilmagan hook obyektlari klasterda qolishi mumkin.

### Lint nimani tekshiradi va nimani yo'q

`helm lint` chart'ni test qiymatlari bilan (`test-release` nomi bilan) render qiladi va tuzilma, sintaksis va obyekt nomlarini tekshiradi. Uch muhim cheklov bor. Birinchisi, lint rejimida `required` funksiyasi xato bermaydi: ogohlantirish chiqaradi va bo'sh qiymat bilan davom etadi (real natija quyida). Shuning uchun majburiy qiymatlar `helm template -f values-prod.yaml` bilan, yoki chart'ning `values.schema.json` fayli bilan tekshiriladi: Helm uni `lint`, `template`, `install` va `upgrade`da JSON Schema sifatida qo'llaydi. Ikkinchisi, lint ogohlantirishlarni (`[WARNING]`) exit kodida xato deb hisoblamaydi: buning uchun `--strict`. Uchinchisi, lint Kubernetes API sxemasini bilmaydi: `replicas: "ikki"` kabi tip xatolarni server (`--dry-run=server`) topadi.

### Qotib qolgan release

Helm bir release uchun parallel amalni cheklaydi: release `pending-install`, `pending-upgrade` yoki `pending-rollback` holatida bo'lsa, keyingi upgrade `another operation (install/upgrade/rollback) is in progress` xatosini beradi (manba: `errPending` pessimistic lock vazifasida). Buyruq Ctrl-C yoki CI timeout bilan uzilsa, release shu holatda qolishi mumkin. Avval `helm history` va `helm list --pending` bilan holatni ko'ring, keyin `helm rollback` bilan oxirgi yaxshi revision'ga qayting.

## Misol: lint, hook va diff laboratoriyada va real klasterda

Birinchi blok `helm lint` modelida shablon sintaksis xatosini topadi va tuzatilgandan keyin tozalanadi. `ops.helm.lint` xabarlarni real `helm lint` formatida beradi.

```ops run
const chart: Record<string, string> = {
  "Chart.yaml": 'apiVersion: v2\nname: ingest-api\nversion: "1.0.0"\n',
  "values.yaml": "replicaCount: 2\n",
  "templates/deployment.yaml": `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      app: api
`,
  "templates/service.yaml": `apiVersion: v1
kind: Service
metadata:
  name: {{ .Release.Name }}
spec:
  ports:
  - port: {{ .Values.port }
`,
};
console.log("== sintaksis xatosi\n" + ops.helm.lint(chart, { path: "bad" }).text);
chart["templates/service.yaml"] = chart["templates/service.yaml"].replace("{{ .Values.port }\n", "{{ .Values.port }}\n");
console.log("== tuzatildi\n" + ops.helm.lint(chart, { path: "bad" }).text);
```

```text
== sintaksis xatosi
==> Linting bad
[INFO] Chart.yaml: icon is recommended
[ERROR] templates/: parse error at (ingest-api/templates/service.yaml:7): unexpected "}" in operand

Error: 1 chart(s) linted, 1 chart(s) failed
== tuzatildi
==> Linting bad
[INFO] Chart.yaml: icon is recommended

1 chart(s) linted, 0 chart(s) failed
```

Birinchi natijada `[ERROR] templates/: parse error at (...service.yaml:7): unexpected "}" in operand`: Go template qavsi yopilmagan va `1 chart(s) failed` bilan tugadi. Tuzatilgach faqat `[INFO] icon is recommended` qoladi. Modelning chegarasi: u katta harfli obyekt nomini `[ERROR]` va `required` xatosini fatal deb hisoblaydi, real `helm lint` esa birinchisini `[WARNING]`, ikkinchisini ogohlantirish bilan o'tkazadi. Shu ikki holat uchun real asbob chiqishi quyida.

```bash
helm lint bad; echo "exit=$?"            # obyekt nomi "test-release-Api": katta harf
helm lint bad --strict; echo "exit=$?"
helm lint req; echo "exit=$?"            # required "image.tag kerak" .Values.image.tag
helm template r req
```

```text
==> Linting bad
[INFO] Chart.yaml: icon is recommended
[WARNING] templates/deployment.yaml: object name does not conform to Kubernetes naming requirements: "test-release-Api": metadata.name: Invalid value: ...

1 chart(s) linted, 0 chart(s) failed
exit=0
==> Linting bad
[INFO] Chart.yaml: icon is recommended
[WARNING] templates/deployment.yaml: object name does not conform to Kubernetes naming requirements: "test-release-Api": metadata.name: Invalid value: ...

Error: 1 chart(s) linted, 1 chart(s) failed
exit=1
level=WARN msg="missing required values" message="image.tag kerak"
==> Linting req
[INFO] Chart.yaml: icon is recommended

1 chart(s) linted, 0 chart(s) failed
exit=0
Error: execution error at (ingest-api/templates/deployment.yaml:16:30): image.tag kerak

Use --debug flag to render out invalid YAML
```

Eng muhim kuzatuv oxirgisi: `required` lint'dan o'tdi, `helm template` esa to'xtatdi. Qiymatlar sxemasi esa lint'da ham ishlaydi. `values.schema.json` da `replicaCount` `integer`, `minimum: 1` deb yozilganda real natija:

```bash
helm template r sch --set replicaCount=abc
helm lint sch --set replicaCount=0
```

```text
Error: values don't meet the specifications of the schema(s) in the following chart(s):
sch:
- at '/replicaCount': got string, want integer

==> Linting sch
[INFO] Chart.yaml: icon is recommended
[ERROR] values.yaml: - at '/replicaCount': minimum: got 0, want 1
...
```

Ikkinchi blok hook'larni modelda ko'rsatadi: `pre-install,pre-upgrade` Job (weight `-5`) va `post-install,post-upgrade` Job. Upgrade'da migratsiya hook'i xato bersa nima bo'ladi:

```ops run
const chart: Record<string, string> = {
  "Chart.yaml": 'apiVersion: v2\nname: telemetry\nversion: 0.2.0\nappVersion: "1.4.0"\n',
  "values.yaml": "replicas: 2\n",
  "templates/configmap.yaml": `apiVersion: v1
kind: ConfigMap
metadata:
  name: {{ .Release.Name }}-config
data:
  replicas: {{ .Values.replicas | quote }}
`,
  "templates/migrate-job.yaml": `apiVersion: batch/v1
kind: Job
metadata:
  name: {{ .Release.Name }}-db-migrate
  annotations:
    "helm.sh/hook": pre-install,pre-upgrade
    "helm.sh/hook-weight": "-5"
    "helm.sh/hook-delete-policy": before-hook-creation,hook-succeeded
spec:
  backoffLimit: 0
  template:
    spec:
      restartPolicy: Never
      containers:
      - name: migrate
        image: busybox:1.36
`,
  "templates/notify-job.yaml": `apiVersion: batch/v1
kind: Job
metadata:
  name: {{ .Release.Name }}-notify
  annotations:
    "helm.sh/hook": post-install,post-upgrade
spec:
  template:
    spec:
      restartPolicy: Never
      containers:
      - name: notify
        image: busybox:1.36
`,
};
const rel = ops.helm.release({ name: "web", namespace: "l79" });
rel.install(chart, {});
console.log(rel.lastLog().join("\n"));
console.log("--- upgrade, migratsiya hook'i xato");
const failed = rel.upgrade(chart, { set: ["replicas=3"], failHook: "web-db-migrate" });
console.log(rel.lastLog().join("\n"));
console.log("status:", failed.status);
const r = ops.helm.render(chart, { releaseName: "web" });
console.log("manifestlar:", r.manifests.map((m: any) => m.kind).join(","), "| hook'lar:", r.hooks.map((h: any) => h.name).join(","));
ops.table(rel.history().map((x: any) => ({ rev: x.revision, status: x.status, description: x.description.split("\n")[0].slice(0, 46) })));
```

```text
revision 1: status=pending-install
pre-install: Job/web-db-migrate (weight -5): avvalgi nusxa bo'lsa o'chiriladi (before-hook-creation)
pre-install: Job/web-db-migrate yaratildi, tugashi kutilmoqda
pre-install: Job/web-db-migrate muvaffaqiyatli
pre-install: Job/web-db-migrate o'chirildi (hook-succeeded)
resurslar qo'llandi: ConfigMap/web-config
post-install: Job/web-notify (weight 0): avvalgi nusxa bo'lsa o'chiriladi (before-hook-creation)
post-install: Job/web-notify yaratildi, tugashi kutilmoqda
post-install: Job/web-notify muvaffaqiyatli
revision 1: deployed
--- upgrade, migratsiya hook'i xato
revision 2: status=pending-upgrade
pre-upgrade: Job/web-db-migrate (weight -5): avvalgi nusxa bo'lsa o'chiriladi (before-hook-creation)
pre-upgrade: Job/web-db-migrate yaratildi, tugashi kutilmoqda
pre-upgrade: Job/web-db-migrate MUVAFFAQIYATSIZ
revision 2: failed (pre-upgrade hooks failed: 1 error occurred:)
status: failed
manifestlar: ConfigMap | hook'lar: web-db-migrate,web-notify
 rev | status   | description
-----+----------+------------------------------------------------
 1   | deployed | Install complete
 2   | failed   | Upgrade "web" failed: pre-upgrade hooks failed
```

Tartib: avval `pre-install` hook (eski nusxasi `before-hook-creation` bilan o'chiriladi, Job yaratiladi, tugaydi, `hook-succeeded` uni o'chiradi), keyin `ConfigMap`, keyin `post-install`. Upgrade'da migratsiya hook'i yiqildi: `resurslar qo'llandi` qatori umuman yo'q, ya'ni ConfigMap o'zgartirilmadi, revision 2 `failed`, 1-revision esa `deployed` qoldi. `render` natijasida `manifestlar` faqat `ConfigMap`, hook'lar esa alohida ro'yxatda: hook release manifestining qismi emas.

Endi shu g'oya real klasterda. `telemetry` chart'i `cache` subchart'ini `file://../cache` orqali oladi (Redis Deployment va Service), ConfigMap'da Redis manzilini `condition`ga qarab tanlaydi va `pre-install,pre-upgrade` migratsiya Job'iga ega. Avval dependency:

```bash
helm dependency update telemetry
ls telemetry/charts
cat telemetry/Chart.lock
helm template web telemetry | grep -E "^# Source|REDIS|ENV"
helm template web telemetry --set cache.enabled=false --set global.env=prod | grep -E "^# Source|REDIS|ENV"
```

```text
Saving 1 charts
Deleting outdated charts
cache-0.1.0.tgz
dependencies:
- name: cache
  repository: file://../cache
  version: 0.1.0
digest: sha256:312fc891131ba8fc7340ed212a7b979a957ed7c9601b3b622b2a4c730a4547f4
generated: "2026-12-16T04:00:48.048940446Z"
# Source: telemetry/templates/configmap.yaml
  REDIS_HOST: web-cache
  ENV: "staging"
# Source: telemetry/charts/cache/templates/service.yaml
# Source: telemetry/charts/cache/templates/deployment.yaml
# Source: telemetry/templates/migrate-job.yaml
# Source: telemetry/templates/configmap.yaml
  REDIS_HOST: external-redis
  ENV: "prod"
# Source: telemetry/templates/migrate-job.yaml
```

`cache.enabled=false` bilan subchart'ning ikkala shabloni yo'qoldi va ConfigMap tashqi Redis manziliga o'tdi; `global.env` esa parent ConfigMap'ida ham, `cache` Deployment'ining label'ida ham ko'rinadi (subchart `global`ni oldi). Hook Job ikkala holatda ro'yxatda. `Chart.lock` dagi `generated` vaqti har safar o'zgaradi, `digest` esa dependency'lardan hisoblanadi. Endi o'rnatamiz (`l79` namespace):

```bash
time helm install web telemetry -n l79 --wait --timeout 120s | grep -E "STATUS|REVISION"
kubectl -n l79 get jobs,deploy,svc,cm
helm get manifest web -n l79 | grep -E "^kind"
helm get hooks web -n l79 | grep -E "^kind|helm.sh/hook"
```

```text
STATUS: deployed
REVISION: 1
real    0m8.759s
NAME                        READY   UP-TO-DATE   AVAILABLE   AGE
deployment.apps/web-cache   1/1     1            1           2s

NAME                TYPE        CLUSTER-IP     EXTERNAL-IP   PORT(S)    AGE
service/web-cache   ClusterIP   10.43.170.95   <none>        6379/TCP   2s

NAME                         DATA   AGE
configmap/kube-root-ca.crt   1      9s
configmap/web-config         2      2s
kind: ConfigMap
kind: Service
kind: Deployment
kind: Job
    "helm.sh/hook": pre-install,pre-upgrade
    "helm.sh/hook-weight": "-5"
    "helm.sh/hook-delete-policy": before-hook-creation,hook-succeeded
```

O'rnatish 8.7 soniya davom etdi: Helm migratsiya Job'ini yaratdi, tugashini kutdi (Job image'i tortildi, 2 soniya uxladi). `hook-succeeded` policy Job'ni o'chirdi (`kubectl get` ro'yxatida Job yo'q), shuning uchun u klasterda yo'q, `helm get manifest` ham uni ko'rsatmaydi, faqat `helm get hooks`. Endi migratsiya xato qilsin: `--set migrate.fail=true` Job komandasini `exit 1` ga o'zgartiradi, ayni upgrade'da `cache.replicas=2` ham so'ralgan.

```bash
helm upgrade web telemetry -n l79 --set migrate.fail=true --set cache.replicas=2 --wait --timeout 90s 2>&1 | grep '^Error'
kubectl -n l79 get jobs,pods
kubectl -n l79 get deploy web-cache -o jsonpath='{.spec.replicas}{"\n"}'
helm history web -n l79
```

```text
Error: UPGRADE FAILED: pre-upgrade hooks failed: resource Job/l79/web-db-migrate not ready. status: Failed, message: Job Failed. failed: 1/1
NAME                       STATUS   COMPLETIONS   DURATION   AGE
job.batch/web-db-migrate   Failed   0/1           5s         5s

NAME                             READY   STATUS    RESTARTS   AGE
pod/web-cache-7dbd64d6d4-qn8jc   1/1     Running   0          14s
pod/web-db-migrate-6sk7t         0/1     Error     0          5s
1
REVISION   UPDATED                    STATUS     CHART             APP VERSION   DESCRIPTION
1          Wed Dec 16 04:00:54 2026   deployed   telemetry-0.2.0   1.4.0         Install complete
2          Wed Dec 16 04:01:08 2026   failed     telemetry-0.2.0   1.4.0         Upgrade "web" failed: pre-upgrade hooks failed: ...
```

Model bilan bir xil natija: Job `Failed`, Deployment replikasi hanuz 1 (replika 2 qo'llanmadi), 2-revision `failed`, Job esa qoldi (`hook-succeeded` faqat muvaffaqiyatda o'chiradi), shuning uchun `kubectl logs job/web-db-migrate` bilan sababni ko'rish mumkin. Keyingi `helm upgrade` (xatosiz) `before-hook-creation` bilan eski Job'ni o'chirib yangisini yaratdi va 3-revision `deployed` bo'ldi, `web-cache` 2 replikaga o'tdi.

Uchinchi blok diff'ni modelda ko'rsatadi. `ops.helm.diff(eski, yangi)` ikki manifest to'plamini obyekt bo'yicha solishtiradi (`helm-diff` plugin'iga o'xshash, lekin baytma-bayt bir xil format emas: plugin'ni bu muhitga o'rnatib bo'lmadi).

```ops run
const chart: Record<string, string> = {
  "Chart.yaml": 'apiVersion: v2\nname: telemetry\nversion: 0.2.0\n',
  "values.yaml": 'replicas: 2\ntag: "1.4.0"\n',
  "templates/deployment.yaml": `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
spec:
  replicas: {{ .Values.replicas }}
  selector:
    matchLabels:
      app: {{ .Release.Name }}
  template:
    metadata:
      labels:
        app: {{ .Release.Name }}
    spec:
      containers:
      - name: api
        image: ingest-api:{{ .Values.tag }}
`,
  "templates/service.yaml": `apiVersion: v1
kind: Service
metadata:
  name: {{ .Release.Name }}
spec:
  selector:
    app: {{ .Release.Name }}
  ports:
  - port: 80
`,
};
const current = ops.helm.template(chart, { releaseName: "web", namespace: "l79" });
const planned = ops.helm.template(chart, { releaseName: "web", namespace: "l79", set: ["replicas=3", "tag=1.5.0"] });
console.log(ops.helm.diff(current, planned, { namespace: "l79", context: 1 }));
console.log("o'zgarishsiz diff:", JSON.stringify(ops.helm.diff(current, current, { namespace: "l79" })));
```

```text
l79, web, Deployment (apps) has changed:
  spec:
-   replicas: 2
+   replicas: 3
    selector:
        - name: api
-         image: ingest-api:1.4.0
+         image: ingest-api:1.5.0

o'zgarishsiz diff: ""
```

Faqat `Deployment` farq qildi, `Service` o'zgarmagani uchun umuman chiqmadi. Ikki o'zgarish ko'rinadi: `replicas` va `image`. Selector va label'lar o'zgarmagan: upgrade xavfsiz. Plugin'siz real yo'l: joriy release manifestini va rejadagi renderni `diff -u` qilish. Real klasterda `cache.replicas` ni 2 dan 3 ga o'zgartirishni oldindan shunday ko'rdik (hook'lar `--no-hooks` bilan chiqarib tashlandi):

```bash
helm get manifest web -n l79 > cur.yaml
helm template web telemetry -n l79 --set cache.replicas=3 --no-hooks > new.yaml
diff -u cur.yaml new.yaml
```

```text
--- cur.yaml
+++ new.yaml
@@ -29,7 +29,7 @@
   labels:
     env: staging
 spec:
-  replicas: 2
+  replicas: 3
   selector:
     matchLabels:
       app: web-cache
@@ -43,5 +43,3 @@
         image: redis:7-alpine
         ports:
         - containerPort: 6379
-
-
```

Muhim farq: faqat `replicas` qatori, oxirgi ikki `-` qator bo'sh qatorlar (shablon farqi, ahamiyatsiz). Bu diff faqat chart renderlarini solishtiradi; klasterdagi qo'lda o'zgartirishlarni (drift) ko'rsatmaydi: buning uchun `kubectl diff` yoki GitOps (80-dars).

### Real klaster: keng tarqalgan ikki xato

Birinchisi: `kubectl` bilan yaratilgan ConfigMap nomi chart'dagi bilan to'qnashdi.

```bash
kubectl -n l79 create configmap web-config2 --from-literal=a=1
helm install own ./own -n l79        # ./own: bitta ConfigMap (web-config2) shabloni bor oddiy chart
```

```text
Error: INSTALLATION FAILED: unable to continue with install: ConfigMap "web-config2" in namespace "l79" exists and cannot be imported into the current release: invalid ownership metadata; label validation error: missing key "app.kubernetes.io/managed-by": must be set to "Helm"; annotation validation error: missing key "meta.helm.sh/release-name": must be set to "own"; annotation validation error: missing key "meta.helm.sh/release-namespace": must be set to "l79"
```

Helm faqat o'zi yaratgan (`app.kubernetes.io/managed-by: Helm` label'i va `meta.helm.sh/release-name`, `meta.helm.sh/release-namespace` annotation'lari bor) obyektlarga tegadi: begona obyektni jimgina bosib ketmaydi. Yechim: obyektni o'chirish, yoki label va annotation'larni qo'lda qo'yish, yoki `--take-ownership`. Helm 4'da `--take-ownership` bilan ham server-side apply boshqa field manager (`kubectl-create`) bilan to'qnashishi mumkin: biz shuni ko'rdik (`Apply failed with 1 conflict: conflict with "kubectl-create"`), uni `--force-conflicts` hal qiladi.

Ikkinchisi: dependency chart'ida selector label'i o'zgartirildi (`app: web-cache` dan `app: web-redis` ga). Upgrade:

```bash
helm upgrade web telemetry -n l79 --set cache.replicas=2 2>&1 | grep '^Error'
```

```text
Error: UPGRADE FAILED: server-side apply failed for object l79/web-cache apps/v1, Kind=Deployment: Deployment.apps "web-cache" is invalid: spec.selector: Invalid value: {"matchLabels":{"app":"web-redis"}}: field is immutable
```

Release `failed` bo'ldi (history'da 4-revision), `helm get manifest` esa oxirgi revision'ning manifestini, ya'ni yangi selector'li failed manifestni ko'rsatdi. Shuning uchun `helm get manifest` "klasterda nima bor" emas, "oxirgi revision nima so'ragan" degani. Tuzatish: selector'ni avvalgi holatga qaytarish va upgrade qilish. Agar selector o'zgarishi shart bo'lsa, Deployment'ni o'chirib qayta yaratish kerak (qisqa uzilish yoki yangi nom bilan blue-green, 40-dars).

### Mashq: dependency qoidalari

`condition` va subchart values doirasini o'zingiz yozing. Qoidalar real `helm template` va manba kodidan olingan.

```ops run
const isMap = (v: any) => v !== null && typeof v === "object" && !Array.isArray(v);

// Helm qoidasi: obyektlar birlashadi, massiv va skalyar almashadi.
function merge(base: any, over: any): any {
  const out: any = { ...base };
  for (const [k, v] of Object.entries(over)) out[k] = isMap(v) && isMap(out[k]) ? merge(out[k], v) : v;
  return out;
}

function isEnabled(values: any, condition: string): boolean {
  // TODO: vergul bilan ajratilgan yo'llar, birinchi boolean g'olib, topilmasa true
  return true;
}

function subchartValues(parent: any, name: string, defaults: any): any {
  // TODO: defaults < parent[name], global parent'dan
  return defaults;
}

const parent = { global: { env: "staging" }, cache: { enabled: true, replicas: 5, global: { env: "override" } }, other: 1 };
const defaults = { replicas: 1, image: "redis:7-alpine" };
console.log(isEnabled(parent, "cache.enabled"), JSON.stringify(subchartValues(parent, "cache", defaults)));
```

```ops test
check("cache.enabled: false bo'lsa o'chiq", () => isEnabled({ cache: { enabled: false } }, "cache.enabled") === false);
check("yo'l yo'q bo'lsa dependency yoqilgan", () => isEnabled({ other: 1 }, "cache.enabled") === true && isEnabled({}, "a.b.c") === true);
check("boolean bo'lmagan qiymat o'tkazib yuboriladi, keyingi yo'l hal qiladi", () => isEnabled({ a: { b: "no" }, c: { d: false } }, "a.b,c.d") === false);
check("birinchi boolean yo'l g'olib", () => isEnabled({ a: { b: true }, c: { d: false } }, "a.b,c.d") === true && isEnabled({ a: { b: false }, c: { d: true } }, "a.b, c.d") === false);
check("subchart faqat parent[name] qiymatlarini ko'radi", () => {
  const v = subchartValues({ db: { port: 6000 }, other: 1 }, "db", { port: 5432, user: "app" });
  return v.port === 6000 && v.user === "app" && !("other" in v) && !("db" in v);
});
check("global parent'dan keladi va subchart'ning o'z global'idan ustun", () => {
  const v = subchartValues({ global: { env: "prod", region: "eu" }, cache: { global: { env: "x", tier: "gold" } } }, "cache", { global: { zone: "a" } });
  return ops.canonical(v.global) === ops.canonical({ zone: "a", tier: "gold", env: "prod", region: "eu" });
});
```

## Qachon qo'llamaslik kerak

**Hook bilan migratsiya.** `pre-upgrade` hook'ida migratsiya ishlatish oddiy, lekin u upgrade'ni migratsiya vaqtiga bog'laydi: 10 daqiqalik migratsiya `--timeout` ni oshirishni talab qiladi va CI'dagi `helm upgrade` buyrug'i shuncha turadi. Katta migratsiyalarni CI'ning alohida bosqichiga yoki oldindan ishga tushiriladigan Job'ga chiqarish va hook'ni faqat qisqa, idempotent ishlar uchun qoldirish yaxshiroq. Eski kod yangi sxema bilan ishlashi kerak (expand va contract, 41-dars): aks holda migratsiya tugagan, lekin yangi pod'lar hali chiqmagan oraliqda eski pod'lar yiqiladi.

**Production bazasini subchart sifatida.** Chart'ga PostgreSQL'ni subchart qilib ulash dev va test uchun qulay. Production'da bazaning hayot sikli (zaxira, yangilash, failover) ilova release'idan farq qiladi; ilovani rollback qilganda bazani ham qaytarmaslik kerak. Bazani alohida boshqaring (113-dars: backup va DR).

**Umbrella chart.** Ko'p servislarni bitta parent chart'ga yig'ish (qulay bitta `helm install`) har servisni mustaqil deploy qilishga to'sqinlik qiladi: bitta servis uchun butun release revision'i o'sadi, `helm rollback` hamma servisni qaytaradi. Servis boshiga alohida release afzal.

**Plugin'larga ishonch.** `helm-diff` kabi plugin'lar o'z kodini lokal mashinada va CI'da ishga tushiradi. Ularni versiya va manba bo'yicha qotirib, tekshirib o'rnating. Bu muhitda plugin tekshiruvsiz manbadan kelgani uchun o'rnatilmadi.

## Production'da

- Chart'ni yig'ishdan oldin `helm dependency build` (lock bo'yicha) ishlating va `Chart.lock` ni git'ga qo'shing; `charts/*.tgz` ni saqlash yoki CI'da qayta yuklash jamoa qarori.
- PR'da: `helm lint --strict` + `helm template -f values-<muhit>.yaml` har muhit uchun + `kubectl apply --dry-run=server`. `required` va `values.schema.json` orqali majburiy qiymatlarni render bosqichida ushlang.
- Upgrade'dan oldin diff ko'ring (plugin yoki `helm get manifest` bilan `diff -u`). Selector, `name` va `kind` o'zgargan obyektlarga alohida e'tibor bering: ular upgrade'da "o'zgarmas maydon" yoki obyektni qayta yaratish bilan tugaydi.
- Hook Job'larida `backoffLimit`, `activeDeadlineSeconds` va resurs requests'ni belgilang; delete policy'ni aniq yozing (`before-hook-creation,hook-succeeded`); migratsiya idempotent bo'lsin.
- Monitoring: `helm list -A --failed --pending`; qotgan `pending-*` release'lar uchun alert yoki CI tekshiruvi. `kubectl get jobs -n NS` ichida `Failed` hook Job'lari.
- Selector label'lariga faqat o'zgarmas juftlik qo'ying (`app.kubernetes.io/name`, `app.kubernetes.io/instance`), versiya yoki chart versiyasi label'lari esa faqat metadata'da bo'lsin.
- `helm get manifest` va `helm get values --revision N` "oxirgi revision nima so'ragan" ni ko'rsatadi, klasterdagi haqiqiy holatni emas. Klaster bilan taqqoslash uchun `kubectl diff` ishlating.

## Xulosa

- Dependency `Chart.yaml`da e'lon qilinadi, `helm dependency update` uni `charts/`ga yuklaydi va `Chart.lock` yozadi. Subchart faqat o'z qiymatlari va parent'ning `global`ini ko'radi; `condition` yo'li topilmasa dependency yoqiq.
- Hook'lar annotation bilan belgilanadigan, release manifestidan alohida saqlanadigan obyektlar. Helm ularni weight tartibida bajaradi va tugashini kutadi: xato pre-hook upgrade'ni `failed` qiladi, manifestlar qo'llanmaydi.
- Delete policy'ni yozing: default `before-hook-creation`, muvaffaqiyatli Job'ni `hook-succeeded` o'chiradi, xato Job debug uchun qoladi.
- `helm lint` sintaksis va tuzilmani tekshiradi, lekin `required` unda fatal emas; majburiy qiymatlarni `helm template` va `values.schema.json` bilan, server tomonini `--dry-run=server` bilan tekshiring. `--strict` ogohlantirishlarni xatoga aylantiradi.
- Upgrade'ning ta'sirini oldindan `helm-diff` plugin'i yoki `helm get manifest` bilan `diff -u` orqali ko'ring.
- Tez-tez uchraydigan xatolar: o'zgarmas `spec.selector`, begona obyekt (`invalid ownership metadata`), qotib qolgan `pending-*` release. Har birining belgisi va tuzatishi bor: selector'ni o'zgartirmaslik, obyekt egaligini aniqlash, `helm rollback`.
