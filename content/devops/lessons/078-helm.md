---
n: 78
slug: helm
title: "Helm: chart, template, values va release"
summary: "Kustomize patch'lari yetmaydigan holatlar uchun Helm: chart tuzilishi (`Chart.yaml`, `values.yaml`, `templates/`), Go template'ning kerakli qismi (pipeline, `include`, `toYaml | nindent`, `default`, `required`, `with` va `range` ichida `.` ning o'zgarishi), values ustuvorligi va birlashtirish qoidalari (massiv almashadi, `null` kalitni o'chiradi, YAML'dagi `1000000` va `1.20` tuzoqlari). Release tushunchasi: `helm install`, `upgrade`, `rollback` va `history`, release yozuvi Secret ichida. Helm 4'dagi `--rollback-on-failure`, server-side apply va `--wait` default'i. `helm upgrade` qiymatlarni nollashi va real klasterda `deployed` holatidagi buzuq release."
duration: 65
sources:
  - id: helm
    note: "Chart tuzilishi, helm install, upgrade, rollback, history va release modeli; values ustuvorligi; helm 4 buyruq flag'lari"
  - id: helm-templates
    note: "Template funksiyalari, pipeline, whitespace nazorati, with, range, named template'lar va include, values fayllari, NOTES.txt"
  - id: go-template
    note: "Go text/template: action'lar, pipeline, scope (.) va o'zgaruvchilar ($)"
  - id: sprig
    note: "default, quote, upper, trunc, sha256sum va boshqa Sprig funksiyalari"
quiz:
  - q: "Chart'da `values.yaml`da `replicaCount: 2` yozilgan. Production'da `helm upgrade web ./ingest-api --set image.tag=1.5.0` ishlatildi, avval esa `--set replicaCount=6` bilan o'rnatilgan edi. Upgrade'dan keyin nechta replika bo'ladi?"
    options:
      - "6: Helm oldingi release'da `--set` bilan berilgan qiymatlarni eslab qoladi"
      - "2: `--reuse-values`siz upgrade default'lar va joriy `--set`dan hisoblanadi"
      - "Xato: oldin berilgan `replicaCount` qaytarilmagani uchun upgrade rad etiladi"
      - "4: Helm eski release qiymati bilan chart default'ining o'rtachasini oladi"
    answer: 1
    explain: "Upgrade qiymatlarni noldan hisoblaydi: chart default'lari, `-f` fayllar, `--set`. Oldingi release'ning user-supplied qiymatlari faqat `--reuse-values` yoki `--reset-then-reuse-values` bilan qaytariladi. Bu darsda real klasterda shu sabab image va replika soni default'ga qaytdi. Upgrade rad etilmaydi va o'rtacha olinmaydi."
  - q: "`values.yaml`da `tag: 1.20` yozilgan va shablonda `image: app:{{ .Values.tag }}`. Real `helm template` natijasi qanday?"
    options:
      - "`app:1.20`, chunki shablon matnni aynan yozilganidek ko'chiradi"
      - "Xato chiqadi: image tag qiymati satr turida bo'lishi shart"
      - "`app:1.20.0`, chunki Helm versiyani semver shakliga keltiradi"
      - "`app:1.2`: YAML `1.20` ni son deb o'qiydi va nol yo'qoladi"
    answer: 3
    explain: "Tirnoqsiz `1.20` YAML'da float. Go uni `1.2` deb chop etadi. Shu sabab image tag'lar va versiya raqamlari `values.yaml`da qo'shtirnoq bilan (`\"1.20\"`) yoziladi. `--set tag=1.20` esa satr sifatida qoladi. Xato chiqmaydi, jimgina boshqa tag olinadi, xavfi shunda."
  - q: "Shablonda `{{ with .Values.db }}host: {{ .host }}, app: {{ .Values.name }}{{ end }}` yozilgan. `helm template` nima qiladi?"
    options:
      - "`.Values.name` to'g'ri to'ladi: `with` ichida ham ildiz kontekst ko'rinib turadi"
      - "`app:` dan keyin bo'sh satr qo'yiladi, chunki topilmagan yo'l jimgina o'tkaziladi"
      - "`nil pointer` xatosi chiqadi: `with` ichida `.` endi `.Values.db`ni bildiradi"
      - "Ogohlantirish chiqaradi va `.name` ni `db` ichidan qidirib, render'ni davom ettiradi"
    answer: 2
    explain: "`with` va `range` `.` ni o'zgartiradi. Ichkarida `.Values` mavjud emas (`db` obyekti ichida `Values` kaliti yo'q). Ildiz kontekstga `$` bilan chiqiladi: `{{ $.Values.name }}`. Laboratoriyada va real `helm template`da xuddi shu xato olindi."
  - q: "`helm upgrade` muvaffaqiyatli tugadi (`STATUS: deployed`), lekin yangi pod'lar `ErrImagePull` holatida. Nega Helm xato bermadi va nimani o'zgartirish kerak?"
    options:
      - "Default `--wait` pod'lar tayyorligini kutmaydi; `--wait --rollback-on-failure` kerak"
      - "Helm klaster bilan bog'lanmaydi; avval `helm template` natijasini tekshirish kerak"
      - "Bu Kubernetes xatosi, Helm pod holatini kuta olmaydi; hammasini qo'lda qaytarish kerak"
      - "`helm history` xatoni yashiradi; `helm status` bilan revision'ni tekshirish kerak"
    answer: 0
    explain: "Helm obyektlarni API'ga yuboradi va default'da faqat hook'larni kutadi. Pod'lar tayyor bo'lishini kutish `--wait` bilan, xatoda avtomatik qaytarish `--rollback-on-failure` bilan (Helm 3'da `--atomic`). Real klasterda 25 soniyalik timeout'dan keyin revision 4 `failed`, revision 5 `Rollback to 3` bo'ldi."
  - q: "Jamoa ConfigMap o'zgarganda Deployment qayta ishga tushishini xohlaydi. Helm chart'ida buning keng tarqalgan usuli qaysi?"
    options:
      - "ConfigMap nomiga har upgrade'da `randAlphaNum` bilan tasodifiy qo'shimcha berib borish"
      - "Har safar `helm upgrade --force` ishlatib, Deployment'ni ConfigMap bilan birga yangilash"
      - "Pod shabloni annotation'iga ConfigMap shablonining `sha256sum` hash'ini qo'yib borish"
      - "ConfigMap qiymatlarini `values.yaml`dan olib tashlash: shunda Helm rollout qiladi"
    answer: 2
    explain: "Config o'zgarsa hash o'zgaradi, pod template annotation'i o'zgaradi va rolling update boshlanadi. Bu Kustomize'ning hash suffix'iga o'xshash g'oya, lekin ConfigMap nomi o'zgarmaydi. Tasodifiy nom har upgrade'da rollout qiladi (keraksiz), `--force` obyektni qayta yaratishi mumkin va tavsiya etilmaydi, values'dan olib tashlash muammoni hal qilmaydi."
  - q: "`values.yaml`: `db: {host: pg, port: 5432, user: app}`, `ports: [80, 443]`. Qo'shimcha fayl: `db: {user: null, port: 6000}`, `ports: [9000]`. Birlashgan natija qaysi?"
    options:
      - "`db: {host: pg, port: 6000, user: null}`, `ports: [80, 443, 9000]`"
      - "`db: {host: pg, port: 6000}` (`user` o'chadi), `ports: [9000]` (massiv almashadi)"
      - "`db: {port: 6000}`, `ports: [9000]`: obyekt butunlay almashadi"
      - "`db: {host: pg, port: 6000, user: app}`, `ports: [80, 443]`: null e'tiborga olinmaydi"
    answer: 1
    explain: "Helm values'ni chuqur birlashtiradi: obyektlar kalit bo'yicha, massivlar esa butunlay almashadi. `null` kalitni o'chiradi (default'ni bekor qilish usuli). Laboratoriyada va real `helm template -f` bilan shunday chiqdi."
  - q: "Nega `helm template` yoki `helm lint` o'tgani chart ishlashiga kafolat bermaydi?"
    options:
      - "Ular chart'ni arxivlaydi, shablonlar ichini esa install paytigacha o'qimaydi"
      - "Ular Chart.yaml metama'lumotini tekshiradi, shablonlarni esa render qilmaydi"
      - "Chart faqat haqiqiy `helm install` bilan tekshiriladi, server tomonda boshqa yo'l yo'q"
      - "Ular API sxemasi, admission qoidalari va klasterdagi holatni bilmaydi"
    answer: 3
    explain: "Render va lint klaster bilan bog'lanmaydi: maydon nomidagi imlo xato, selector o'zgarmasligi, ResourceQuota yoki admission webhook rad etishi faqat server bilan ko'rinadi. `helm install --dry-run=server` serverga yuborib tekshiradi. Chart'ni faqat install bilan tekshirish shart emas, shuning uchun 'boshqa usul yo'q' noto'g'ri."
task:
  title: "Values'ni Helm qoidasi bilan birlashtirish"
  prompt: |
    Helm chart'ning `values.yaml`i, `-f` fayllari va `--set` qiymatlari bitta daraxtga birlashadi. Qoidalar:

    - Ikkala tomonda obyekt (map) bo'lsa, ular kalit bo'yicha rekursiv birlashadi.
    - Massiv va skalyar qiymat `override` dan to'liq olinadi (massivlar birlashmaydi).
    - `override` da qiymat `null` bo'lsa, kalit natijadan o'chadi.
    - Kirish obyektlari o'zgarmaydi.

    `mergeValues(base, override)` ni yozing. Starter yuzaki birlashtiradi (`{ ...base, ...override }`): ichki obyektlarni yo'qotadi va `null` ni kalit sifatida saqlaydi. Testlar bir nechta fayl qatlamlarini `reduce` bilan qo'llaydi (o'ngdagi fayl ustun) va natijani `ops.helm.render(...).values` bilan solishtiradi.
  lang: ts
  starter: |
    const isMap = (v: any) => v !== null && typeof v === "object" && !Array.isArray(v);

    function mergeValues(base: any, override: any): any {
      // TODO: obyektlar rekursiv, massiv va skalyar almashadi, null kalitni o'chiradi
      return { ...base, ...override };
    }

    const chartDefaults = { replicaCount: 2, image: { repository: "ingest-api", tag: "1.4.0" }, ports: [80, 443], db: { host: "pg", user: "app" } };
    const prod = { replicaCount: 6, image: { tag: "1.5.0" }, db: { user: null } };
    const hotfix = { ports: [8080] };
    const result = [prod, hotfix].reduce(mergeValues, chartDefaults);
    console.log(JSON.stringify(result));
  solution: |
    const isMap = (v: any) => v !== null && typeof v === "object" && !Array.isArray(v);

    function mergeValues(base: any, override: any): any {
      const out: any = { ...base };
      for (const [k, v] of Object.entries(override)) {
        if (v === null) delete out[k];
        else if (isMap(v) && isMap(out[k])) out[k] = mergeValues(out[k], v);
        else out[k] = v;
      }
      return out;
    }

    const chartDefaults = { replicaCount: 2, image: { repository: "ingest-api", tag: "1.4.0" }, ports: [80, 443], db: { host: "pg", user: "app" } };
    const prod = { replicaCount: 6, image: { tag: "1.5.0" }, db: { user: null } };
    const hotfix = { ports: [8080] };
    const result = [prod, hotfix].reduce(mergeValues, chartDefaults);
    console.log(JSON.stringify(result));
  solutionNotes: |
    - Faqat ikkala tomonda ham obyekt bo'lsa rekursiya qilinadi. Base'da skalyar, override'da obyekt bo'lsa override olinadi.
    - Massiv `isMap` dan o'tmaydi (`Array.isArray`), shuning uchun u skalyardek to'liq almashadi. Bu Helm'ning real xulqi: `ports: [80, 443]` va `[9000]` birlashib `[80, 443, 9000]` bo'lmaydi.
    - `null` tekshiruvi obyekt tekshiruvidan oldin turishi shart: `typeof null === "object"` bo'lgani uchun tartib teskari bo'lsa `null` obyekt deb hisoblanib xato ishlaydi.
    - `{ ...base }` yuzaki nusxa; ichki obyektlar rekursiyada qayta nusxalanadi, shuning uchun kirish obyektlari o'zgarmaydi.
    - Bir nechta fayl `reduce` bilan ketma-ket qo'llanadi: oxirgi fayl ustun, xuddi `-f a.yaml -f b.yaml` kabi.
  checklist:
    - "Ichki obyektlar rekursiv birlashadi, qo'shni kalitlar saqlanadi"
    - "Massiv butunlay almashadi"
    - "null kalitni o'chiradi (obyekt tekshiruvidan oldin)"
    - "Kirish obyektlari o'zgarmaydi"
---

## Muammo

Kustomize (77-dars) `ingest-api` ni uch muhit uchun yaxshi boshqardi. Keyin vaziyat o'zgardi. `worker` ham `ingest-api` bilan deyarli bir xil Deployment: faqat nom, image, port va o'ndan ortiq env qiymati farq qiladi. Overlay'larga nusxa ko'chirish yana boshlandi. Boshqa jamoa servisni o'z klasteriga o'rnatmoqchi va undan "versiya 1.4 ni o'rnat, qiymatlarni mana bu faylga yoz" degan paket kutadi. Deploy xato chiqdi va "avvalgi holatga qaytaring" deyildi: `kubectl apply` qaytadigan tarix saqlamaydi, git'dagi eski commit'ni topib qayta apply qilish kerak, `kubectl delete -f` esa o'sha vaqtdagi emas, hozirgi fayldagi obyektlarni o'chiradi.

Bu uch ehtiyoj (parametrli shablon, versiyalangan paket, release tarixi) Helm'ning vazifasi. Helm Kubernetes uchun "paket menejeri": **chart** (shablonlar va default qiymatlar paketi) qiymatlar bilan to'ldirilib manifestga aylanadi, klasterga qo'llanadi va natija **release** sifatida revision raqami bilan saqlanadi. Qiymatlarni noldan yig'ish qoidalarini va release qanday saqlanishini bilmasdan Helm bilan ishlash tez-tez shu bilan tugaydi: `upgrade` jimgina production qiymatlarini default'ga qaytaradi, Helm esa `deployed` deb xabar beradi.

## Asosiy g'oya

### Chart tuzilishi

Chart oddiy katalog:

| Fayl | Vazifa |
|---|---|
| `Chart.yaml` | `apiVersion: v2`, `name`, `version` (chart versiyasi, SemVer) va `appVersion` (ichidagi dastur versiyasi, ma'lumot uchun) |
| `values.yaml` | Default qiymatlar; chart'ning "API"si |
| `templates/*.yaml` | Go template bilan yozilgan manifestlar |
| `templates/_helpers.tpl` | Qayta ishlatiladigan nomli shablonlar; `_` bilan boshlangan fayllar manifest sifatida chiqarilmaydi |
| `templates/NOTES.txt` | O'rnatishdan keyin chop etiladigan matn |
| `charts/` | Dependency'lar (subchart, 79-dars) |

```mermaid
graph LR
  V["values.yaml<br/>-f fayllar<br/>--set"] --> E["Helm template engine"]
  T["templates/*.yaml<br/>_helpers.tpl"] --> E
  M["Chart.yaml<br/>.Chart, .Release"] --> E
  E --> Y["Manifestlar (YAML)"]
  Y --> K["Kubernetes API<br/>install / upgrade"]
  K --> R["Release yozuvi<br/>Secret sh.helm.release.v1.NOM.vN"]
```

`helm template` faqat chap qismni bajaradi: klasterga bog'lanmasdan YAML chiqaradi. `helm install` va `upgrade` uni yuboradi va release yozuvini saqlaydi.

### Go template: kerakli minimum

Shablon matni oddiy YAML, `{{ ... }}` ichida esa Go `text/template` action'lari. Kontekst `.` obyekt: `.Values` (birlashgan qiymatlar), `.Release` (`.Name`, `.Namespace`, `.Service`, `.IsInstall`, `.IsUpgrade`, `.Revision`), `.Chart` (`Chart.yaml` maydonlari), `.Template` (`.Name`, `.BasePath`).

- **Pipeline**: `{{ .Values.name | upper | quote }}` chap qiymatni o'ngdagi funksiyaning oxirgi argumentiga beradi. Funksiyalar Go'ning o'zidan, Sprig kutubxonasidan (`default`, `quote`, `trunc`, `sha256sum`) va Helm'dan (`toYaml`, `include`, `required`, `tpl`).
- **`default`, `required`**: `{{ .Values.image.tag | default .Chart.AppVersion }}` bo'sh qiymat o'rniga zaxira beradi. `{{ required "image.tag kerak" .Values.image.tag }}` qiymat yo'q bo'lsa render'ni xabar bilan to'xtatadi: xatoni klasterga yetmasdan ushlaydi.
- **`if`, `with`, `range`**: shart, kontekstni o'zgartirish va sikl. `with` va `range` ichida `.` endi boshqa obyekt, ildizga `$` bilan chiqiladi.
- **`define` va `include`**: `_helpers.tpl`da nomli shablon yoziladi (`define "ingest-api.labels"`), keyin `include "ingest-api.labels" .` bilan qo'llanadi. `include` natijasi satr, shuning uchun uni `nindent` kabi funksiyalarga uzatish mumkin (`template` action'i bunga yo'l qo'ymaydi).
- **Bo'shliq**: `{{-` o'zidan oldingi bo'shliq va yangi qatorlarni, `-}}` keyingilarini olib tashlaydi. YAML'da chekinish ma'noga ega, shuning uchun ko'p blok `{{- toYaml .Values.resources | nindent 10 }}` ko'rinishida yoziladi: `nindent N` yangi qator qo'yib har qatorni N bo'shliqqa suradi.

### Values: qaysi qiymat ustun

Birlashtirish tartibi (kuchsizdan kuchliga): chart'dagi `values.yaml`, parent chart'ning qiymatlari (subchart bo'lsa), `-f` fayllar (chapdan o'ngga, oxirgisi ustun), `--set` va unga o'xshash flag'lar. Obyektlar kalit bo'yicha chuqur birlashadi, massivlar va skalyarlar to'liq almashadi, `null` kalitni o'chiradi (default'ni bekor qilish usuli).

### Release

`helm install web ./ingest-api -n l78` birinchi **revision**ni yaratadi. Har `upgrade` yangi revision, `rollback N` esa N-revision manifestlari bilan **yangi** revision yaratadi (tarix o'chmaydi, oldinga o'sadi). Release yozuvi release namespace'idagi Secret'da saqlanadi: `sh.helm.release.v1.<nom>.v<N>`, turi `helm.sh/release.v1`. Ichida chart, qiymatlar, render qilingan manifest va holat bor. Shu sababli `helm history` va `helm get manifest --revision N` klasterning o'zidan ishlaydi: boshqa bazaga ehtiyoj yo'q (Helm 2'dagi Tiller yo'q).

## Chuqurroq: render va upgrade ichida nima bo'ladi

### Render tartibi va chiqish

Engine chart'dagi hamma shablonni (`_helpers.tpl` ham) bitta to'plamga o'qiydi, shuning uchun `define` boshqa fayldan ko'rinadi. Manifest fayllar render qilinadi, bo'sh natijalar tashlab yuboriladi, `NOTES.txt` alohida. Natija obyektlar **install tartibi** bo'yicha saralanadi: Namespace, ResourceQuota, ServiceAccount, Secret, ConfigMap, PersistentVolume, ..., Service, ..., Deployment, ... (`ops.helm.installOrder` to'liq ro'yxatni beradi). Shu sababli `helm template` chiqishida fayl tartibidan qat'i nazar ConfigMap va Service Deployment'dan oldin keladi.

### YAML tiplari tuzog'i

`values.yaml` YAML sifatida o'qiladi va sonlar Go'da float64 bo'ladi. Natijada `batch: 1000000` shablonda `1e+06` bo'lib chiqadi, `tag: 1.20` esa `1.2`. Image tag va versiya satrlarini qo'shtirnoq bilan yozing (`tag: "1.20"`), katta butun sonlarni shablonda `int64` filtri orqali o'tkazing yoki satr qilib yozing. `--set` qiymatlari boshqacha tiplanadi: `true`, `false`, `null` va nol bilan boshlanmaydigan butun son mos tipga aylanadi, qolgani (shu jumladan `1.20`) satr bo'lib qoladi. `--set-string` hamma narsani satr qiladi.

### `upgrade` qiymatlarni nollaydi

`helm upgrade` default'da qiymatlarni chart default'lari va **shu buyruqda** berilgan `-f` va `--set` lardan hisoblaydi. Oldingi release'ning user-supplied qiymatlari qaytarilmaydi. Uchta rejim bor: default (nollash), `--reuse-values` (oldingi release qiymatlari ustiga yangi flag'larni qo'yadi) va `--reset-then-reuse-values` (avval qiymatlarni chart'ga o'rnatilgan default'larga qaytaradi, keyin oldingi release qiymatlarini, keyin yangi flag'larni qo'yadi; chart yangilanganda yangi default'lar yo'qolmasligi uchun shu rejim mantiqliroq). Eng ishonchli yo'l: har upgrade'da bir xil `-f values-prod.yaml` berish va qiymatlarni git'da saqlash (GitOps, 80-dars).

### Helm 4'dagi o'zgarishlar

Bu muhitda Helm v4.3. Muhim farqlar `helm install --help` va `helm upgrade --help` bo'yicha: `--atomic` o'rniga `--rollback-on-failure`, obyektlar yuborish default'da server-side apply (`--server-side`, 46-dars: field manager va conflict mexanizmi), va `--wait` default'i `hookOnly`: faqat hook'lar tugashini kutadi. Pod'lar tayyor bo'lishini kutish uchun `--wait` (yoki `--wait=watcher`) yozish kerak. Shu default tufayli xato image bilan upgrade ham `STATUS: deployed` bilan tugaydi, keyingi bo'limda real misol bor. Upgrade'da `--history-max` default'i 10: shuncha revision (va Secret) saqlanadi.

### ConfigMap o'zgarsa rollout

Kustomize nomga hash qo'shadi (77-dars). Helm'da ConfigMap nomi o'zgarmaydi, shuning uchun mashhur usul: Deployment pod template'iga ConfigMap shablonining hash'ini annotation qilib qo'yish:

```yaml
annotations:
  checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
```

Config o'zgarsa annotation o'zgaradi, pod template o'zgaradi va Deployment rolling update qiladi (53-dars).

## Misol: chart, values va release laboratoriyada va real klasterda

Birinchi blok `ingest-api` chart'ini xotirada yig'ib `helm template` modelida render qiladi. Chart real `helm create`'dan soddalashtirilgan: `_helpers.tpl`, ConfigMap, Service va Deployment. Faqat kerakli qatorlarni chop etamiz.

```ops run
const chart: Record<string, string> = {
  "Chart.yaml": `apiVersion: v2
name: ingest-api
description: GPS telemetriyasini qabul qiluvchi servis
type: application
version: 0.1.0
appVersion: "1.4.0"
`,
  "values.yaml": `replicaCount: 2
image:
  repository: registry.local/ingest-api
  tag: ""
service:
  port: 80
containerPort: 3000
env:
  LOG_LEVEL: info
  BATCH_SIZE: "100"
resources:
  requests:
    cpu: 100m
    memory: 128Mi
`,
  "templates/_helpers.tpl": `{{- define "ingest-api.fullname" -}}
{{- printf "%s-%s" .Release.Name .Chart.Name | trunc 63 | trimSuffix "-" }}
{{- end }}

{{- define "ingest-api.selectorLabels" -}}
app.kubernetes.io/name: {{ .Chart.Name }}
app.kubernetes.io/instance: {{ .Release.Name }}
{{- end }}

{{- define "ingest-api.labels" -}}
{{ include "ingest-api.selectorLabels" . }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}
`,
  "templates/configmap.yaml": `apiVersion: v1
kind: ConfigMap
metadata:
  name: {{ include "ingest-api.fullname" . }}
  labels:
    {{- include "ingest-api.labels" . | nindent 4 }}
data:
  {{- range $key, $value := .Values.env }}
  {{ $key }}: {{ $value | quote }}
  {{- end }}
`,
  "templates/deployment.yaml": `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ include "ingest-api.fullname" . }}
  labels:
    {{- include "ingest-api.labels" . | nindent 4 }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      {{- include "ingest-api.selectorLabels" . | nindent 6 }}
  template:
    metadata:
      labels:
        {{- include "ingest-api.selectorLabels" . | nindent 8 }}
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}
    spec:
      containers:
      - name: api
        image: "{{ .Values.image.repository }}:{{ .Values.image.tag | default .Chart.AppVersion }}"
        ports:
        - containerPort: {{ .Values.containerPort }}
        envFrom:
        - configMapRef:
            name: {{ include "ingest-api.fullname" . }}
        resources:
          {{- toYaml .Values.resources | nindent 10 }}
`,
  "templates/service.yaml": `apiVersion: v1
kind: Service
metadata:
  name: {{ include "ingest-api.fullname" . }}
  labels:
    {{- include "ingest-api.labels" . | nindent 4 }}
spec:
  selector:
    {{- include "ingest-api.selectorLabels" . | nindent 4 }}
  ports:
  - port: {{ .Values.service.port }}
    targetPort: {{ .Values.containerPort }}
`,
};
const text = ops.helm.template(chart, { releaseName: "web", namespace: "l78", set: ["image.tag=1.5.0", "replicaCount=4"] });
console.log(text.split("\n").filter((l) => /^# Source|replicas:|image:|checksum/.test(l)).map((l) => l.trim() ? l : "").join("\n"));
```

```text
# Source: ingest-api/templates/configmap.yaml
# Source: ingest-api/templates/service.yaml
# Source: ingest-api/templates/deployment.yaml
  replicas: 4
        checksum/config: b76546229c3bc7c00be0c975a2f08bf5bb95f3281c5da3a04b50887f74c603c9
        image: "registry.local/ingest-api:1.5.0"
```

Tartib `configmap`, `service`, `deployment`: install tartibi. `replicas: 4` va image tag `--set` dan keldi, `image.repository` esa `values.yaml`dan. `checksum/config` annotation ConfigMap shablonining hash'i. Xuddi shu chart'ni real `helm template` bilan render qilib solishtirdik: chiqish (jumladan hash) bir xil.

```bash
helm template web ingest-api --set image.tag=1.5.0 --set replicaCount=4 -n l78 | grep -E "^# Source|replicas:|image:|checksum"
```

```text
# Source: ingest-api/templates/configmap.yaml
# Source: ingest-api/templates/service.yaml
# Source: ingest-api/templates/deployment.yaml
  replicas: 4
        checksum/config: b76546229c3bc7c00be0c975a2f08bf5bb95f3281c5da3a04b50887f74c603c9
        image: "registry.local/ingest-api:1.5.0"
```

Ikkinchi blok go template'ning `with`, `range`, bo'shliq va xato holatlarini ko'rsatadi (`ops.helm.tpl` bitta shablon matnini values bilan render qiladi).

```ops run
const values = { image: {}, name: "ingest-api", db: { host: "pg", port: 5432 }, tags: ["a", "b"], resources: { requests: { cpu: "100m" } } };
const t = (title: string, tpl: string) => {
  let out: string;
  try { out = JSON.stringify(ops.helm.tpl(tpl, values)); }
  catch (e: any) { out = "XATO: " + e.message.replace(/^ops\.helm\.tpl: /, "").split("\n").map((x: string) => x.trim()).filter(Boolean).join(" | "); }
  console.log(title.padEnd(12), out);
};
t("pipeline", '{{ .Values.name | upper | quote }}');
t("default", '{{ .Values.missing | default "info" }}');
t("with+$", '{{ with .Values.db }}{{ .host }}@{{ $.Release.Name }}{{ end }}');
t("with (xato)", '{{ with .Values.db }}{{ .Values.name }}{{ end }}');
t("range", '{{ range $i, $t := .Values.tags }}{{ $i }}={{ $t }};{{ end }}');
t("bo'sh joy", "a\n  {{ .Values.name }}\nb");
t("trim {{-", "a\n  {{- .Values.name }}\nb");
t("toYaml", "r:\n{{ toYaml .Values.resources | indent 2 }}");
t("nindent", "r:{{ toYaml .Values.resources | nindent 2 }}");
t("required", '{{ required "image.tag kerak" .Values.image.tag }}');
t("nil", '{{ .Values.db.user.name }}');
```

```text
pipeline     "\"INGEST-API\""
default      "info"
with+$       "pg@release-name"
with (xato)  XATO: tpl:1:31 | executing "tpl" at <.Values.name>: | nil pointer evaluating interface {}.name
range        "0=a;1=b;"
bo'sh joy    "a\n  ingest-api\nb"
trim {{-     "aingest-api\nb"
toYaml       "r:\n  requests:\n    cpu: 100m"
nindent      "r:\n  requests:\n    cpu: 100m"
required     XATO: execution error at (tpl:1:3): image.tag kerak
nil          XATO: tpl:1:10 | executing "tpl" at <.Values.db.user.name>: | nil pointer evaluating interface {}.name
```

`with` ichida `$.Release.Name` ildizga chiqdi. `with (xato)` qatorida `.Values.name` yozilgan: `with` ichida `.` endi `db` obyekti, shuning uchun `nil pointer` xatosi; real `helm template` ham shu xabarni beradi (`executing ... at <.Values.name>: nil pointer evaluating interface {}.name`). `required` loyihaning o'z xabari bilan to'xtadi. `trim {{-` qatorida `{{-` oldidagi yangi qator va bo'shliqlarni yutdi: natija `aingest-api`. `toYaml | indent 2` (oldin shablonda yangi qator) va `toYaml | nindent 2` bir xil natija berdi: `nindent` yangi qatorni o'zi qo'shadi, shuning uchun chart'larda `{{- ... | nindent N }}` shakli odatiy.

Uchinchi blok values birlashtirish qoidalari va YAML tip tuzoqlarini ko'rsatadi: `1000000`, `1.20`, massiv va `null`.

```ops run
const chart: Record<string, string> = {
  "Chart.yaml": "apiVersion: v2\nname: q\nversion: 0.1.0\n",
  "values.yaml": `batch: 1000000
tag: 1.20
quoted: "1.20"
ports: [80, 443]
db:
  host: pg
  port: 5432
  user: app
cache: {size: 10}
`,
  "templates/x.yaml": `apiVersion: v1
kind: ConfigMap
metadata:
  name: x
data:
  batch: {{ .Values.batch | quote }}
  batchInt: {{ .Values.batch | int64 | quote }}
  tag: {{ .Values.tag | quote }}
  quoted: {{ .Values.quoted | quote }}
  ports: {{ .Values.ports | toJson | quote }}
  db: {{ .Values.db | toJson | quote }}
  cache: {{ .Values.cache | toJson | quote }}
`,
};
const show = (title: string, text: string) => {
  console.log("== " + title);
  console.log(text.split("\n").filter((l) => /^  [a-zA-Z]+: /.test(l) && !l.startsWith("  name:")).join("\n"));
};
show("values.yaml", ops.helm.template(chart, { releaseName: "r" }));
show("--set (tag, ports, db.user=null, db.host)", ops.helm.template(chart, {
  releaseName: "r",
  set: ["tag=1.20", "ports={8080}", "db.user=null", "db.host=other"],
}));
show("-f o.yaml (db.user: ~, ports, cache: null)", ops.helm.template(chart, {
  releaseName: "r",
  valuesFiles: ["db:\n  user: ~\n  port: 6000\nports:\n- 9000\ncache: null\n"],
}));
```

```text
== values.yaml
  batch: "1e+06"
  batchInt: "1000000"
  tag: "1.2"
  quoted: "1.20"
  ports: "[80,443]"
  db: "{\"host\":\"pg\",\"port\":5432,\"user\":\"app\"}"
  cache: "{\"size\":10}"
== --set (tag, ports, db.user=null, db.host)
  batch: "1e+06"
  batchInt: "1000000"
  tag: "1.20"
  quoted: "1.20"
  ports: "[8080]"
  db: "{\"host\":\"other\",\"port\":5432}"
  cache: "{\"size\":10}"
== -f o.yaml (db.user: ~, ports, cache: null)
  batch: "1e+06"
  batchInt: "1000000"
  tag: "1.2"
  quoted: "1.20"
  ports: "[9000]"
  db: "{\"host\":\"pg\",\"port\":6000}"
  cache: "null"
```

Xuddi shu chart'ni real `helm template` bilan uch xil usulda ishga tushirdik (`-f o.yaml` fayli `db: {user: ~, port: 6000}`, `ports: [9000]`, `cache: null`). Har qatorda natija laboratoriya bilan bir xil. Faqat bitta farq bor: real helm'da `--set batch=1000000` qiymatni butun son qilib beradi va shablon `"1000000"` chiqaradi, `1e+06` emas. Laboratoriyada bu holat `--set` dan keyin `quote` bilan `1e+06` chiqaradi, shuning uchun yuqorida u ishlatilmadi (model kamchiligi).

```bash
helm template r . -f o.yaml | grep -E "^  (batch|tag|ports|db|cache):"
helm template r . --set batch=1000000 | grep "batch:"
```

```text
  batch: "1e+06"
  tag: "1.2"
  ports: "[9000]"
  db: "{\"host\":\"pg\",\"port\":6000}"
  cache: "null"
  batch: "1000000"
```

Mana shu sababli (YAML'dan o'qilgan son float, `--set` dan kelgan son int) qiymat qaysi manbadan kelganiga qarab bir xil shablon turlicha chiqishi mumkin. Chiqishga ishonmay, `helm template` natijasini review qiling.

### Real klaster: install, upgrade, rollback

`l78` namespace'ida chart'ni ochiq `nginx` image bilan o'rnatdik (ichki registry bu muhitda yo'q). Shunga ko'ra image, port va replika soni `--set` bilan beriladi.

```bash
C="--set image.repository=nginx --set image.tag=1.29-alpine --set containerPort=80"
helm install web ./ingest-api -n l78 $C --set replicaCount=3 --wait | grep -E 'STATUS|REVISION'
helm upgrade web ./ingest-api -n l78 --set env.LOG_LEVEL=debug | grep -E 'STATUS|REVISION'
kubectl -n l78 get pods
helm get values web -n l78
```

```text
STATUS: deployed
REVISION: 1
STATUS: deployed
REVISION: 2
NAME                              READY   STATUS         RESTARTS   AGE
web-ingest-api-7d7b68dd6b-p4p4q   0/1     ErrImagePull   0          10s
web-ingest-api-856ddfb488-5jbrr   1/1     Running        0          12s
web-ingest-api-856ddfb488-m4qnl   1/1     Running        0          12s
USER-SUPPLIED VALUES:
env:
  LOG_LEVEL: debug
```

Upgrade faqat `env.LOG_LEVEL` ni berdi, shuning uchun image (`registry.local/ingest-api:1.4.0`, mavjud emas) va replika soni (2) default'ga qaytdi. Helm `deployed` dedi, chunki `--wait` yo'q va u faqat API qabul qilganini ko'radi. `helm get values` revision 2 ning haqiqiy qiymatini ko'rsatadi: `image` yo'q. Eski ReplicaSet'ning ikki pod'i ishlayapti (rolling update yangi pod tayyor bo'lmaguncha eskisini o'chirmaydi, 53-dars), shuning uchun trafik buzilmadi, lekin rollout yarim yo'lda qotdi.

Chiqish yo'li: `helm rollback` va keyingi upgrade'larni to'g'ri qilish.

```bash
helm rollback web 1 -n l78 --wait --timeout 60s
helm upgrade web ./ingest-api -n l78 --reuse-values --set env.LOG_LEVEL=debug --wait --timeout 60s | grep -E 'STATUS|REVISION'
helm upgrade web ./ingest-api -n l78 --set env.LOG_LEVEL=trace --wait --rollback-on-failure --timeout 25s 2>&1 | grep '^Error'
helm history web -n l78
```

```text
Rollback was a success! Happy Helming!
STATUS: deployed
REVISION: 4
Error: UPGRADE FAILED: release web failed, and has been rolled back due to rollback-on-failure being set: resource Deployment/l78/web-ingest-api not ready. status: InProgress, message: Updated: 1/2
REVISION   UPDATED                    STATUS       CHART              APP VERSION   DESCRIPTION
1          Wed Dec 16 03:56:59 2026   superseded   ingest-api-0.1.0   1.4.0         Install complete
2          Wed Dec 16 03:57:01 2026   superseded   ingest-api-0.1.0   1.4.0         Upgrade complete
3          Wed Dec 16 03:57:16 2026   superseded   ingest-api-0.1.0   1.4.0         Rollback to 1
4          Wed Dec 16 03:57:17 2026   superseded   ingest-api-0.1.0   1.4.0         Upgrade complete
5          Wed Dec 16 03:57:21 2026   failed       ingest-api-0.1.0   1.4.0         Upgrade "web" failed: resource Deployment/l78/web-ingest-api not ready. status: InProg...
6          Wed Dec 16 03:57:47 2026   deployed     ingest-api-0.1.0   1.4.0         Rollback to 4
```

Rollback 1-revisiyani yangi 3-revision sifatida qaytardi. `--reuse-values` 4-revision'da oldingi qiymatlarni saqladi. Oxirgi upgrade yana qiymatlarni nolladi (`--reuse-values`siz), 25 soniya kutdi, vaqt tugadi va Helm o'zi 6-revision'ni "Rollback to 4" sifatida yaratdi: 5-revision `failed` holatida tarixda qoldi. (Jadval ko'rinishi uchun `helm history` ning ustun kengliklari qisqartirildi.) Release Secret'lari:

```bash
kubectl -n l78 get secret -l owner=helm
kubectl -n l78 get secret sh.helm.release.v1.web.v3 -o jsonpath='{.data.release}' | base64 -d | base64 -d | gunzip | jq -c 'keys'
```

```text
NAME                        TYPE                 DATA   AGE
sh.helm.release.v1.web.v1   helm.sh/release.v1   1      49s
sh.helm.release.v1.web.v2   helm.sh/release.v1   1      47s
sh.helm.release.v1.web.v3   helm.sh/release.v1   1      32s
sh.helm.release.v1.web.v4   helm.sh/release.v1   1      30s
sh.helm.release.v1.web.v5   helm.sh/release.v1   1      27s
sh.helm.release.v1.web.v6   helm.sh/release.v1   1      1s
["apply_method","chart","config","info","manifest","name","namespace","version"]
```

Har revision alohida Secret: ma'lumot base64 va gzip qilingan JSON (Secret ichida yana base64, shuning uchun ikki marta `base64 -d`). Ichida `chart`, `config` (qiymatlar), `manifest` va `info` (holat) bor. Release'ni `helm uninstall web -n l78` va namespace'ni `kubectl delete namespace l78` bilan o'chirdik.

Endi release modelida shu o'zgarishlar. Chart sodda: ConfigMap va checksum annotation'li Deployment. To'rtinchi blokda `upgrade` qiymatlarni nollaydi (3-revision'da replika 4 dan 2 ga qaytadi), `rollback` eski manifestni qaytaradi va `rollbackOnFailure` (Helm 4 flag'i `--rollback-on-failure`, Helm 3'da `--atomic`) xato upgrade'ni avtomatik qaytaradi.

```ops run
const chart: Record<string, string> = {
  "Chart.yaml": "apiVersion: v2\nname: ingest-api\nversion: 0.1.0\nappVersion: \"1.4.0\"\n",
  "values.yaml": `replicaCount: 2
image:
  tag: ""
env:
  LOG_LEVEL: info
`,
  "templates/configmap.yaml": `apiVersion: v1
kind: ConfigMap
metadata:
  name: {{ .Release.Name }}-config
data:
  {{- range $k, $v := .Values.env }}
  {{ $k }}: {{ $v | quote }}
  {{- end }}
`,
  "templates/deployment.yaml": `apiVersion: apps/v1
kind: Deployment
metadata:
  name: {{ .Release.Name }}
spec:
  replicas: {{ .Values.replicaCount }}
  selector:
    matchLabels:
      app: {{ .Release.Name }}
  template:
    metadata:
      labels:
        app: {{ .Release.Name }}
      annotations:
        checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum | trunc 12 }}
    spec:
      containers:
      - name: api
        image: "registry.local/ingest-api:{{ .Values.image.tag | default .Chart.AppVersion }}"
`,
};
const rel = ops.helm.release({ name: "web", namespace: "l78" });
rel.install(chart, {});
rel.upgrade(chart, { set: ["replicaCount=4"] });
rel.upgrade(chart, { set: ["env.LOG_LEVEL=debug"] });
rel.rollback(1);
rel.upgrade(chart, { set: ["image.tag=9.9.9"], rollbackOnFailure: true, failWith: "context deadline exceeded" });
ops.table(rel.history().map((r: any) => ({ rev: r.revision, status: r.status, description: r.description.slice(0, 48) })));
console.log("---");
const field = (m: string, re: RegExp) => re.exec(m)![1];
for (const r of [1, 2, 3, 4, 6]) {
  const m = rel.manifest(r);
  console.log(`rev ${r}: checksum=${field(m, /checksum\/config: (\w+)/)} replicas=${field(m, /replicas: (\d+)/)}`);
}
console.log("---");
rel.lastLog().forEach((l: string) => console.log(l));
```

```text
 rev | status     | description
-----+------------+-------------------------------------------------
 1   | superseded | Install complete
 2   | superseded | Upgrade complete
 3   | superseded | Upgrade complete
 4   | superseded | Rollback to 1
 5   | failed     | Upgrade "web" failed: context deadline exceeded
 6   | deployed   | Rollback to 4
---
rev 1: checksum=b1a28c1d18d2 replicas=2
rev 2: checksum=b1a28c1d18d2 replicas=4
rev 3: checksum=d3319543cf79 replicas=2
rev 4: checksum=b1a28c1d18d2 replicas=2
rev 6: checksum=b1a28c1d18d2 replicas=2
---
revision 5: status=pending-upgrade
resurslar qo'llandi: ConfigMap/web-config, Deployment/web
revision 5: failed (context deadline exceeded)
--rollback-on-failure: avtomatik rollback revision 4 ga
revision 6: status=pending-rollback
resurslar qo'llandi: ConfigMap/web-config, Deployment/web
revision 6: deployed
```

2-revision faqat `replicas`ni o'zgartirdi, shuning uchun `checksum` shu bilan bir xil: ConfigMap o'zgarmagan, pod'lar qayta ishga tushmaydi, faqat masshtab o'zgaradi. 3-revision'da `LOG_LEVEL=debug`: checksum o'zgardi va `replicas` default 2 ga qaytdi (nollash). 4-revision (`rollback 1`) 1-revision bilan bir xil manifest. 5-revision `failed`, model avtomatik 6-revision'ni "Rollback to 4" qildi: real helm'dagi xulq bilan bir xil. Modelda option `rollbackOnFailure` (Helm 4 flag'i `--rollback-on-failure`); eski `atomic` nomi ham qabul qilinadi.

### Mashq: values birlashtirish

Helm'ning values qoidasini o'zingiz yozing. Testlar `ops.helm.render(...).values` bilan etalon sifatida solishtiradi.

```ops run
const isMap = (v: any) => v !== null && typeof v === "object" && !Array.isArray(v);

function mergeValues(base: any, override: any): any {
  // TODO: obyektlar rekursiv, massiv va skalyar almashadi, null kalitni o'chiradi
  return { ...base, ...override };
}

const chartDefaults = { replicaCount: 2, image: { repository: "ingest-api", tag: "1.4.0" }, ports: [80, 443], db: { host: "pg", user: "app" } };
const prod = { replicaCount: 6, image: { tag: "1.5.0" }, db: { user: null } };
const hotfix = { ports: [8080] };
const result = [prod, hotfix].reduce(mergeValues, chartDefaults);
console.log(JSON.stringify(result));
```

```ops test
const ref = (base: any, ...over: any[]) => (ops.helm.render({
  "Chart.yaml": "apiVersion: v2\nname: t\nversion: 0.1.0\n",
  "values.yaml": JSON.stringify(base),
  "templates/x.yaml": "a: 1\n",
}, { valuesFiles: over.map((o) => JSON.stringify(o)) }) as any).values;

check("ichki obyekt birlashadi, qo'shni kalitlar saqlanadi", () => {
  const r = mergeValues({ image: { repository: "a", tag: "1" }, n: 1 }, { image: { tag: "2" } });
  return r.image.repository === "a" && r.image.tag === "2" && r.n === 1;
});
check("massiv almashadi, birlashmaydi", () => JSON.stringify(mergeValues({ ports: [80, 443] }, { ports: [9000] }).ports) === "[9000]");
check("null kalitni o'chiradi", () => {
  const r = mergeValues({ db: { host: "pg", user: "app" }, x: 1 }, { db: { user: null }, x: null });
  return !("user" in r.db) && r.db.host === "pg" && !("x" in r);
});
check("kirish obyektlari o'zgarmaydi", () => {
  const b = { a: { b: 1 } }, o = { a: { c: 2 } };
  const before = JSON.stringify([b, o]);
  mergeValues(b, o);
  return JSON.stringify([b, o]) === before;
});
check("o'ngdagi fayl ustun (reduce)", () => {
  const r = [{ a: 2, d: { x: 2 } }, { a: 3 }].reduce(mergeValues, { a: 1, d: { x: 1, y: 1 } });
  return r.a === 3 && r.d.x === 2 && r.d.y === 1;
});
check("ops.helm.render values bilan mos (boshqa ma'lumot)", () => {
  const base = { a: { b: 1, c: [1, 2], d: { e: 1, f: 2 } }, g: "x", h: 5 };
  const f1 = { a: { c: [9], d: { e: null } }, g: { nested: true } };
  const f2 = { h: null, i: [1] };
  return ops.canonical([f1, f2].reduce(mergeValues, base)) === ops.canonical(ref(base, f1, f2));
});
```

## Qachon qo'llamaslik kerak

Bitta servis va bir necha muhit, farqlar faqat replika, image tag va bir necha env bo'lsa, Helm ortiqcha murakkablik: chart, values va Go template o'rniga 20 qatorli Kustomize overlay yetadi (77-dars). Template va YAML aralashgani uchun chart o'qish va debug qilish qiyinlashadi: chekinish xatosi `helm template` paytida emas, `kubectl apply` paytida chiqadi. `helm create` bergan chart'dagi o'nlab `if` blokli shablonlar ko'pincha keraksiz.

Chart'ning `values.yaml`i uning API'si: har yangi qiymat bilan chart ilovaga qaramli bo'lib boradi va "hamma narsani sozlab bo'ladigan chart" paydo bo'ladi (resurslar, affinity, har maydon uchun flag). Shu yo'lga kirgan jamoalar keyin chart'dan ko'ra Kubernetes API'ni bevosita yozish osonroq ekanini topadi. Qoida: qiymat sifatida faqat muhitlar o'rtasida haqiqatan farq qiladigan narsani oching.

Helm release tarixi `kubectl`dan tashqari yo'lda o'zgartirilgan obyektlarni bilmaydi: kimdir `kubectl edit deploy` qilsa, Helm'ning ko'rgani eski manifest. Drift'ni aniqlash va tuzatish uchun GitOps vositalari (80-dars) kerak. Va `values.yaml`da secret saqlamang: release Secret'ida hamma qiymat ochiq (base64+gzip shifrlash emas); 115-darsga qarang.

## Production'da

- Har PR'da `helm lint --strict ./chart -f values-prod.yaml` va `helm template ... | kubectl apply --dry-run=server -f -` ishlating. Lint YAML va chart tuzilishini tekshiradi, server dry-run esa Kubernetes sxemasi va admission qoidalarini.
- Upgrade'ni `helm upgrade --install NOM ./chart -n NS -f values-prod.yaml --wait --rollback-on-failure --timeout 5m` shaklida yozing: bitta buyruq install va upgrade'ni qamraydi, `--wait` tayyorlikni kutadi, xatoda avtomatik qaytadi. `--timeout` ni rollout uzunligidan (readiness probe, 54-dars) katta qiling.
- Qiymatlarni har safar to'liq bering (`-f`, git'da saqlanadigan fayl). `--reuse-values` dan qochish yaxshi, chunki chart yangilanganda yangi default'lar yo'qolishi mumkin.
- Kuzating: `helm list -A --failed --pending` (qotib qolgan release), `helm history NOM` (revision va xato sababi), `helm get values NOM --revision N` va `helm get manifest NOM`. `pending-upgrade` holatida qolgan release yangi upgrade'ni bloklaydi: sababini tekshirib, `helm rollback` bilan chiqaring.
- Image tag va versiya satrlarini qo'shtirnoq bilan yozing, katta sonlarni `int64` yoki satr qiling; `required` bilan majburiy qiymatlarni tekshiring.
- Release Secret'lar soni `--history-max` (default 10) bilan cheklangan. Secret hajmi Kubernetes chegarasi (1 MiB) bilan cheklanadi: katta chart'lar uchun manifest hajmini kuzating.

## Xulosa

- Helm chart (shablonlar va default qiymatlar) + values = manifest; `helm install` natijani **release** sifatida revision raqami bilan saqlaydi, yozuv release namespace'idagi Secret'da.
- Values birlashishi: chart default < `-f` fayllar (o'ngdagisi ustun) < `--set`. Obyektlar chuqur birlashadi, massivlar almashadi, `null` o'chiradi. YAML'dagi tirnoqsiz `1.20` va `1000000` son bo'ladi: tag'larni qo'shtirnoqqa oling.
- `helm upgrade` qiymatlarni nollaydi; production qiymatlarini har safar `-f` bilan bering. `deployed` holati pod'lar sog'lom degani emas: `--wait --rollback-on-failure` kerak (Helm 4 default'i `--wait=hookOnly`).
- `rollback` yangi revision yaratadi, tarix saqlanadi; xato upgrade `failed` holatida qoladi.
- `with` va `range` ichida `.` o'zgaradi, ildizga `$` bilan chiqiladi; `toYaml | nindent N` chekinishni to'g'ri qiladi.
- Config o'zgarganda rollout uchun `checksum/config` annotation ishlatiladi. Oddiy muhit farqlari uchun Kustomize yengilroq (77-dars).
