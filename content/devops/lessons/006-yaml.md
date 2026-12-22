---
n: 6
slug: yaml
title: "YAML va konfiguratsiya fayllari: tuzilma, tuzoqlar va sxema bilan tekshirish"
summary: "YAML ma'lumot modeli (scalar, sequence, mapping), block va flow uslub, qo'shtirnoq, block scalar'lar (`|`, `>`), anchor va merge key. Parser qiymat turini matndan taxmin qiladi: YAML 1.2 va 1.1 qoidalari farqi (`NO`, `on`, `0755`, `1:30`, `3.10`), Norway muammosi va GitHub Actions'dagi `on` kaliti. Tab, noto'g'ri indentatsiya va takroriy kalit xatolari. Real PyYAML va npm `yaml` natijalari, real kubectl 1.37 ConfigMap'da `NO`ga reaksiyasi, strict field validation (`unknown field`) va jim qabul qilingan takroriy kalit; JSON Schema (ajv) bilan config tekshiruvi; laboratoriyada ikkala YAML versiyasi va xavfli qiymatlarni topuvchi lint."
duration: 55
sources:
  - id: yaml-spec
    note: "YAML 1.2.2: ma'lumot modeli, indentatsiya (6.1), scalar uslublari, core schema"
  - id: yaml-bool-11
    note: "YAML 1.1 bool turi: yes, no, on, off, y, n va ularning variantlari"
  - id: json-schema
    note: "JSON Schema: type, required, enum, additionalProperties kalit so'zlari"
  - id: k8s-json-schema
    note: "kubeconform: Kubernetes manifestlarini JSON Schema bilan tekshirish (bu muhitda o'rnatilmagan, faqat ta'rif)"
quiz:
  - q: "GitHub Actions matrix'ida `python-version: [3.9, 3.10]` yozilgan. Ikkinchi job'da Python 3.1 so'ralyapti. Nega va qanday tuzatiladi?"
    options:
      - "Actions `3.10` ko'rinishini qabul qilmaydi, patch bilan `3.10.0` deb yozish shart"
      - "YAML flow ro'yxatida oxirgi belgi kesilib ketadi, elementlarni alohida qatorga yozish kerak"
      - "`3.10` qo'shtirnoqsiz son (float) bo'lib `3.1`ga aylanadi: `\"3.10\"` deb yozish kerak"
      - "Matrix Python 3.10'ni topolmasa, 3.1 ga tushadi: `setup-python` versiyasini yangilash kerak"
    answer: 2
    explain: "Ko'rinishi songa o'xshagan har qiymat son deb o'qiladi: `3.10` va `3.1` bir xil float. Laboratoriyadagi `22.10` -> `22.1` va `3.10` -> `3.1` shu tuzoq. Versiya, kod, telefon raqami kabi ma'nosi satr bo'lgan qiymatlarni doim qo'shtirnoqqa oling."
  - q: "`kubectl apply -f` ConfigMap'ni `cannot unmarshal bool into Go struct field ConfigMap.data of type string` xatosi bilan rad etdi. Manifestda `COUNTRY: NO` yozilgan. Nima qilish kerak?"
    options:
      - "Qiymatni qo'shtirnoqqa olish: `COUNTRY: \"NO\"`"
      - "ConfigMap o'rniga Secret'ning `data` maydoniga `NO` yozish"
      - "`kubectl`ni yangilash: bu eski parser'ning xatosi"
      - "Kalit nomini kichik harfga o'zgartirish: `country: NO`"
    answer: 0
    explain: "Real chiqishda `NO`, `yes`, `on` bool deb o'qildi, `8080`, `0755`, `1e3` son deb o'qildi va `data` ga (map[string]string) joylashmadi. `1:30` va `2026-12-16` satr bo'lib qoldi. Hamma ConfigMap qiymatlarini qo'shtirnoqqa olish eng ishonchli."
  - q: "Deployment'da `spec.replica: 3` (to'g'ri nom `replicas`) yozilgan. `kubectl apply --dry-run=server` va `--validate=false` natijalari qanday va nega bu muhim?"
    options:
      - "Ikkalasi ham muvaffaqiyatli: YAML tuzilishi to'g'ri, noma'lum maydon server'da e'tiborsiz qoladi"
      - "Ikkalasi ham `unknown field` xatosini beradi: sxemani API server baribir qat'iy tekshiradi"
      - "Birinchisi o'tib ketadi, ikkinchisi xato beradi: validatsiyasiz server maydonni taniy olmaydi"
      - "Birinchisi noma'lum maydonni rad etadi, ikkinchisi uni jim tashlab, 1 replika bilan yaratadi"
    answer: 3
    explain: "YAML sintaksis jihatdan to'g'ri, xato sxema darajasida. Real kubectl 1.37 strict field validation bilan noma'lum maydonni rad etdi, `--validate=false` esa uni e'tiborsiz qoldirib yaratdi. Shu sabab validatsiyani o'chirmang, manifestlarni CI'da `--dry-run=server` yoki kubeconform bilan tekshiring."
  - q: "Manifestda `replicas: 2` va keyin `replicas: 5` takroriy kalit yozilgan. Real kubectl 1.37 va PyYAML buni qabul qildi, npm `yaml` va laboratoriya xato berdi. Qanday xulosa to'g'ri?"
    options:
      - "Takroriy kalit YAML spetsifikatsiyasida ruxsat etilgan va oxirgi qiymat yutishi kafolatlangan"
      - "Spetsifikatsiya kalit yagonaligini talab qiladi, lekin ba'zi parserlar jim o'tadi: lint kerak"
      - "Takroriy kalitni Kubernetes API taqiqlaydi, boshqa tizimlarda u to'g'ri YAML hisoblanadi"
      - "Takroriy kalit zararsiz: parserlar ikkala qiymatni birlashtiradi va hech biri yo'qolmaydi"
    answer: 1
    explain: "YAML 1.2 mapping kalitlari yagona bo'lishini talab qiladi, lekin jim oxirgisini qabul qiladigan parser (PyYAML, kubectl) xatoni yashiradi: ikki kishi birlashtirgan config'da bittasining qiymati yo'qoladi. Lint (`yamllint` key-duplicates) yoki xato beradigan parser shuni ushlaydi."
  - q: "Fayl `spec:\\n\\treplicas: 3` ko'rinishida (ikkinchi qator tab bilan boshlanadi) va parser xato beradi. Nega?"
    options:
      - "YAML'da indentatsiya bo'shliq bilan qilinadi, tab belgisi ruxsat etilmagan"
      - "Parser tab'ni 8 bo'shliq deb sanaydi va `replicas` juda chuqur darajaga tushib qoladi"
      - "Tab `replicas` kalitining nomiga qo'shilib, u noma'lum maydonga aylanadi"
      - "Fayl `---` bilan boshlanmagani uchun parser indentatsiyani aniqlay olmaydi"
    answer: 0
    explain: "YAML spetsifikatsiyasi (6.1) indentatsiyada tab'ni taqiqlaydi. Laboratoriya va PyYAML ikkalasi ham tab'ni rad etdi (qator raqami bilan). `.editorconfig` va CI lint tab'ni muharrir darajasida ushlaydi."
  - q: "Ingest servisi config'ida `logLevel: verbose` yozilgan, ruxsat etilgan qiymatlar `debug|info|warn|error`. YAML sintaksis jihatdan to'g'ri. Buni qaysi qatlam ushlaydi?"
    options:
      - "YAML parser: `verbose` qo'shtirnoqsiz yozilgan noma'lum so'z bo'lib, rad etiladi"
      - "`kubectl apply`: u repository'dagi ilova config fayllarining qiymatlarini ham tekshiradi"
      - "Sxema tekshiruvi (JSON Schema `enum`), u CI'da config faylga qarshi ishga tushiriladi"
      - "Hech qaysi qatlam: xato production'da ilova ishga tushganda log orqali bilinadi"
    answer: 2
    explain: "Parser `verbose`ni oddiy satr deb qabul qiladi. kubectl esa ilova config faylini umuman bilmaydi (u Kubernetes obyektlarini tekshiradi). ajv bilan real tekshiruvda `.logLevel should be equal to one of the allowed values` chiqdi. Ilovaning o'zi ham ishga tushganda tekshirishi mumkin (2-dars), lekin sxema xatoni PR'da ushlaydi."
  - q: "CI workflow'ida `run:` ostida uch qatorli shell skripti yozilishi kerak. Qaysi yozuv uchta buyruqni alohida bajaradi?"
    options:
      - "`run: >` va keyingi chekinilgan qatorlar: folded block qatorlarni alohida saqlaydi"
      - "`run: \"npm ci npm test\"`: shell bo'shliqlar bo'yicha buyruqlarni ajratadi"
      - "`run: npm ci, npm test`: vergul shell'da buyruqlar orasidagi ajratuvchi"
      - "`run: |` va keyingi chekinilgan qatorlar: literal block, uzilishlar saqlanadi"
    answer: 3
    explain: "`|` (literal) qator uzilishlarini saqlaydi, shuning uchun har buyruq alohida qatorda qoladi (laboratoriyada `\"set -e\\nnpm ci\\nnpm test\\n\"`). `>` (folded) qatorlarni bo'shliq bilan birlashtiradi: uchta buyruq bitta uzun buyruqqa aylanadi."
task:
  title: "YAML 1.1 va 1.2 farqini topish"
  prompt: |
    `riskyPaths(text)` funksiyasini yozing: YAML matnini `ops.yaml.parse` bilan 1.2 va 1.1 qoidalarida o'qing va **qiymati farq qiladigan** leaf yo'llarni qaytaring.

    - Yo'l: ichki kalitlar nuqta bilan (`env.COUNTRY`), massiv elementi `[i]` bilan (`matrix.flag[1]`).
    - Yo'l 1.2 natijasidan olinadi. 1.1 da shu yo'lda qiymat boshqa bo'lsa yoki yo'l umuman yo'q bo'lsa (`on` kaliti 1.1 da `true` kalitiga aylanadi), u xavfli.
    - Natija tartiblangan, takrorsiz ro'yxat. Qo'shtirnoqqa olingan qiymatlar farq qilmaydi.

    Starter faqat birinchi daraja kalitlarni solishtiradi, shuning uchun `env` kabi butun bo'limni xavfli deb qaytaradi va massiv elementlarini ajratmaydi.
  lang: ts
  starter: |
    // YAML matnini 1.2 va 1.1 qoidalarida o'qing va qiymati farq qiladigan (xavfli) leaf yo'llarni qaytaring.
    // Yo'l: kalitlar nuqta bilan, massiv elementi `[i]` bilan (`env.COUNTRY`, `matrix.node[1]`).
    // Yo'l 1.2 bo'yicha olinadi; 1.1 da qiymat boshqa yoki yo'l umuman yo'q bo'lsa (`on` kaliti `true` ga aylanadi) xavfli hisoblanadi.
    // Natija: tartiblangan, takrorsiz ro'yxat.
    function riskyPaths(text: string): string[] {
      const v12 = ops.yaml.parse(text, { version: "1.2" }) as Record<string, unknown>;
      const v11 = ops.yaml.parse(text, { version: "1.1" }) as Record<string, unknown>;
      const risky: string[] = [];
      // TODO: faqat birinchi daraja kalitlarini solishtiradi; ichki obyekt va massivlarga ham kiring
      for (const k of Object.keys(v12)) {
        if (JSON.stringify(v12[k]) !== JSON.stringify(v11[k])) risky.push(k);
      }
      return risky.sort();
    }

    console.log(JSON.stringify(riskyPaths("on: push\nenv:\n  COUNTRY: NO\n  PORT: 8080\n")));
  solution: |
    // YAML matnini 1.2 va 1.1 qoidalarida o'qing va qiymati farq qiladigan (xavfli) leaf yo'llarni qaytaring.
    // Yo'l: kalitlar nuqta bilan, massiv elementi `[i]` bilan (`env.COUNTRY`, `matrix.node[1]`).
    // Yo'l 1.2 bo'yicha olinadi; 1.1 da qiymat boshqa yoki yo'l umuman yo'q bo'lsa (`on` kaliti `true` ga aylanadi) xavfli hisoblanadi.
    // Natija: tartiblangan, takrorsiz ro'yxat.
    function riskyPaths(text: string): string[] {
      const v12 = ops.yaml.parse(text, { version: "1.2" });
      const v11 = ops.yaml.parse(text, { version: "1.1" });
      const leaves = (v: any, path: string, out: Map<string, unknown>) => {
        if (Array.isArray(v)) v.forEach((x, i) => leaves(x, `${path}[${i}]`, out));
        else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) leaves(x, path ? `${path}.${k}` : k, out);
        else out.set(path, v);
      };
      const a = new Map<string, unknown>(), b = new Map<string, unknown>();
      leaves(v12, "", a); leaves(v11, "", b);
      const risky = new Set<string>();
      for (const [path, val] of a) if (!b.has(path) || JSON.stringify(b.get(path)) !== JSON.stringify(val)) risky.add(path);
      return [...risky].sort();
    }

    console.log(JSON.stringify(riskyPaths("on: push\nenv:\n  COUNTRY: NO\n  PORT: 8080\n")));
  solutionNotes: |
    - Ikki parse natijasini bir xil shaklga (yo'l -> leaf qiymat) aylantirib solishtirish eng sodda yondashuv: obyektlar va massivlar ichiga rekursiv kiriladi, leaf'lar `Map`ga yoziladi.
    - Massiv yo'li `[i]` bilan yoziladi, shuning uchun `flag[1]` va `flag[2]` ni alohida ko'rsatish mumkin: PR'da aynan qaysi element xavfli ekani ko'rinadi.
    - Yo'l 1.1 natijasida bo'lmasa ham xavfli: `on` kaliti 1.1 da `true` ga aylangani uchun 1.2 yo'li (`on`) 1.1 da topilmaydi. Shu sababli `!b.has(path)` sharti kerak.
    - `JSON.stringify` bilan solishtirish sonlar va satrlarni farqlaydi (`8` va `"8"`). Bu `ops.yaml.lint` ishining soddalashtirilgan shakli: u ham ikki versiyada o'qib farqni qidiradi.
  checklist:
    - "Ikkala versiyada o'qiladi va natija leaf yo'llarga yoyiladi"
    - "Obyekt va massivlar ichiga rekursiv kiriladi, massiv yo'li `[i]`"
    - "1.1 da yo'l yo'q bo'lsa ham xavfli hisoblanadi"
    - "Natija tartiblangan va takrorsiz"
---

## Muammo

Jamoa `ingest-api` uchun GitHub Actions workflow yozdi. Matrix'da `python-version: [3.9, 3.10]` (skriptlar uchun), `node: [20, 22.10]` bor. Ikkinchi job `Python 3.1` ni topa olmay yiqildi. Kubernetes tomonda ConfigMap'ga `COUNTRY: NO` yozilgan edi: `kubectl apply` "cannot unmarshal bool into Go struct field" xatosini berdi, ya'ni Norvegiya kodi `false` ga aylangan. Deployment'dagi `spec.replica: 3` (`replicas` emas) bo'lsa, boshqa jamoada `--validate=false` bilan qo'llandi va servis bitta nusxada ishga tushdi: hech qanday xato yo'q. Bu orada ikki kishi bir faylni birlashtirib, `replicas` kalitini ikki marta yozdi: biri jimgina yo'qoldi.

Hamma nosozlik YAML'ning bitta xususiyatidan: u qiymat turini yozuvdan o'zi taxmin qiladi, kalitlar va qiymatlar sintaksis jihatdan to'g'ri bo'lsa ham ma'nosi noto'g'ri bo'lishi mumkin, va parserlar bu taxminda bir xil emas. DevOps'dagi deyarli hamma narsa YAML'da yoziladi: Kubernetes manifestlari, Compose, GitHub Actions, Helm values, Prometheus qoidalari. Shuning uchun uning qoidalarini bilish mexanizmning bir qismi.

## Asosiy g'oya

### Ma'lumot modeli

YAML uch xil tugundan iborat: **scalar** (satr, son, bool, null), **sequence** (tartiblangan ro'yxat) va **mapping** (kalit-qiymat juftlari). YAML 1.2 JSON'ning kengaytmasi: har to'g'ri JSON hujjat to'g'ri YAML 1.2. Ikki yozuv uslubi bor:

```yaml
# block uslub: indentatsiya tuzilmani belgilaydi
service:
  name: ingest-api
  ports:
    - 80
    - 443
# flow uslub: JSON'ga o'xshash
service: { name: ingest-api, ports: [80, 443] }
```

Indentatsiya faqat bo'shliq (space) bilan, tab ruxsat etilmagan (spetsifikatsiya 6.1). Indentatsiyaning kengligi muhim emas, lekin bir daraja ichida bir xil bo'lishi shart. Sequence `- ` bilan boshlanadi. Izoh `#` dan boshlanadi. Bir faylda bir nechta hujjat `---` bilan ajratiladi (Kubernetes manifestlari shunday: bir faylda Deployment va Service).

### Scalar uslublari va block scalar

Satr uchta usulda yoziladi: oddiy (`name: api`), bir tirnoqda (`'it''s'`, faqat `''` ni qochiradi) va qo'sh tirnoqda (`"line\n"`, qochirish ketma-ketliklari ishlaydi). Ko'p qatorli matn uchun block scalar:

- `|` (literal): qator uzilishlari saqlanadi. Shell skriptlari uchun.
- `>` (folded): qatorlar bo'shliq bilan birlashadi, bo'sh qator yangi qatorga aylanadi. Uzun tavsif uchun.
- Oxiriga `-` (`|-`, `>-`) oxirgi yangi qatorni olib tashlaydi, `+` barchasini saqlaydi.

### Anchor, alias va merge key

`&nom` bilan tugunga nom beriladi, `*nom` bilan unga murojaat qilinadi. Merge key `<<: *nom` mapping'ni boshqa mapping'ning qiymatlari bilan to'ldiradi, o'z kalitlari ustun. Bu Compose va CI konfiguratsiyalarida takrorlanishni kamaytiradi (laboratoriyada ko'rsatilgan). Merge key YAML 1.1 tur kengaytmasi: 1.2 core schema'ga kirmaydi, lekin ko'p parser uni qo'llaydi, shuning uchun uni ishlatish asbobga bog'liq.

### Turni taxmin qilish

Qo'shtirnoqsiz scalar'ning turini parser matndan aniqlaydi (resolution). Kuchli tomoni: `replicas: 3` son. Xavfi: ko'rinishi songa yoki bool'ga o'xshagan satr o'sha turga aylanadi. YAML 1.2 core schema'da bool faqat `true/false` (va `True`, `TRUE`...) bo'lsa, 1.1 da `yes/no`, `on/off`, `y/n` ham. 1.1 da yana sakkizlik sonlar (`0755` = 493), `1:30` (60 asosli son, 90) va boshqalar bor. Ko'p parser hali 1.1 qoidalariga yaqin ishlaydi (PyYAML, Kubernetes'ning Go parseri qisman), yangilari 1.2 ga (npm `yaml`). Natijada bir fayl turli asbobda turlicha o'qiladi.

## Chuqurroq: tuzoqlar va qatlamli tekshiruv

### Klassik tuzoqlar

| Yozuv | Tuzoq | Tuzatish |
|---|---|---|
| `country: NO` | 1.1 da `false` (Norway muammosi) | `"NO"` |
| `on: push` | 1.1 parserda kalit `true` ga aylanadi (1-darsdagi workflow misoli) | workflow'ni 1.1 parser bilan o'qiydigan asboblarda buziladi: lint ogohlantiradi, kerak bo'lsa `"on":` |
| `version: 3.10` | float: `3.1` | `"3.10"` |
| `mode: 0755` | 1.1 da 493, 1.2 da 755 | `"0755"` |
| `time: 1:30` | 1.1 da 90 | `"1:30"` |
| `tag: 1e3` | parserga qarab son yoki satr | `"1e3"` |
| `key: ` (bo'sh) | `null`, bo'sh satr emas | `key: ""` |
| `msg: a: b` yoki `msg: x #y` | `: ` yoki ` #` scalar'ni buzadi | qo'shtirnoq |
| `p: *x`, `p: @x`, `p: %x` | maxsus belgilar bilan boshlanadigan satr | qo'shtirnoq |

Qoida: ma'nosi satr bo'lgan qiymatni (versiya, kod, raqamli identifikator, `yes/no/on/off`) qo'shtirnoqqa oling. Raqamli ConfigMap qiymati (`PORT: "8080"`) Kubernetes'da majburiy.

### Sintaksis xatolari

Eng ko'p uchraydigan uchta xato: indentatsiyada tab, noto'g'ri indentatsiya (bir bo'limda ikki xil chekinish) va yopilmagan qo'shtirnoq. Parser odatda qator raqamini beradi. Takroriy kalit esa xavfliroq: spetsifikatsiya kalitlar yagona bo'lishini talab qiladi, lekin ko'p parser xato bermay oxirgi qiymatni oladi.

### Tekshiruv qatlamlari

YAML to'g'ri bo'lishi uning ma'nosi to'g'riligini bildirmaydi. Tekshiruv bir necha qatlamda:

1. **Parser**: sintaksis (tab, indentatsiya, yopilmagan tirnoq), ba'zida takroriy kalit.
2. **Lint** (`yamllint` kabi): uslub va tuzoqlar (takroriy kalit, bo'sh qiymat, truthy qiymatlar). Laboratoriyadagi `ops.yaml.lint` xavfli qiymatlarni topadi.
3. **Sxema** (JSON Schema): tuzilma va turlar: majburiy maydonlar, enum, diapazonlar va noma'lum maydonlarni taqiqlash (`additionalProperties: false`). Ilova config fayli uchun o'zingiz yozasiz, Kubernetes manifestlari uchun tayyor sxemalar bor (kubeconform shularni ishlatadi).
4. **Server**: Kubernetes API server strict field validation bilan noma'lum maydonlarni rad etadi (`kubectl apply --dry-run=server`), admission policy'lar (118-dars) ma'no darajasini tekshiradi.

Qatlamlar bir-birini almashtirmaydi: parser `logLevel: verbose` ni qabul qiladi, uni faqat sxema ushlaydi.

## Misol: real asboblar va laboratoriya

### Real: bir xil matn, uch parser

Qiymatlar to'plamini real PyYAML (YAML 1.1 ga yaqin) va npm `yaml` 2.9.1 (YAML 1.2) bilan o'qiymiz.

```python
import yaml
vals = ["NO", "yes", "on", "8080", "0755", "1:30", "1e3", "~", "08", "1.10", "2026-12-16"]
for v in vals:
    x = yaml.safe_load("k: " + v)["k"]
    print(f"{v:<12} {type(x).__name__:<8} {x!r}")
```

```text
NO           bool     False
yes          bool     True
on           bool     True
8080         int      8080
0755         int      493
1:30         int      90
1e3          str      '1e3'
~            NoneType None
08           str      '08'
1.10         float    1.1
2026-12-16   date     datetime.date(2026, 12, 16)
```

```ts
import { parse } from "yaml";

const vals = ["NO", "yes", "on", "8080", "0755", "1:30", "1e3", "~", "08", "1.10", "2026-12-16"];
for (const v of vals) {
  const x = parse("k: " + v).k;
  console.log(v.padEnd(12), (x === null ? "null" : typeof x).padEnd(8), JSON.stringify(x));
}
```

```text
NO           string   "NO"
yes          string   "yes"
on           string   "on"
8080         number   8080
0755         number   755
1:30         string   "1:30"
1e3          number   1000
~            null     null
08           number   8
1.10         number   1.1
2026-12-16   string   "2026-12-16"
```

Farq to'g'ridan-to'g'ri ko'rinadi: `NO`, `yes`, `on` PyYAML'da bool, `yaml` paketida satr. `0755` PyYAML'da 493 (sakkizlik), `yaml` paketida 755. `1:30` PyYAML'da 90, `yaml`da satr. `1e3` PyYAML'da satr (1.1 float'da nuqta kerak), `yaml`da 1000. `2026-12-16` PyYAML'da `date`. `08` PyYAML'da noto'g'ri sakkizlik bo'lgani uchun satr. Bir faylni ikki asbob o'qisa, ikki xil ma'lumot oladi.

### Real: kubectl 1.37 va ConfigMap

Bitta kalitli ConfigMap, har safar `K` ning qiymati o'zgaradi. `--dry-run=server` serverga yuboradi va obyektni haqiqatan yaratmaydi. Keyin ikkita manifest: noma'lum maydon (`spec.replica`) va takroriy kalit (`replicas` ikki marta).

```yaml
# dep.yaml (qisqartirilgan: spec.replica noto'g'ri nom)
spec:
  replica: 3
---
# dup.yaml (qisqartirilgan: replicas ikki marta)
spec:
  replicas: 2
  replicas: 5
```

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
for v in NO yes on 8080 0755 1:30 1e3 null 2026-12-16; do
  printf 'apiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: l6-x\ndata:\n  K: %s\n' "$v" > x.yaml
  printf '%-16s' "K: $v"
  kubectl apply --dry-run=server -f x.yaml 2>&1 | sed -e 's/.*cannot unmarshal \([a-z]*\) into.*/xato: \1 satr emas/;s/^configmap.*/qabul qilindi/'
done
echo "--- unknown field"
kubectl apply --dry-run=server -f dep.yaml 2>&1 | sed -e 's/.*strict decoding error: //'
echo "--- duplicate key"
kubectl apply --dry-run=server -f dup.yaml -o jsonpath='replicas={.spec.replicas}{"\n"}'
```

```text
K: NO           xato: bool satr emas
K: yes          xato: bool satr emas
K: on           xato: bool satr emas
K: 8080         xato: number satr emas
K: 0755         xato: number satr emas
K: 1:30         qabul qilindi
K: 1e3          xato: number satr emas
K: null         qabul qilindi
K: 2026-12-16   qabul qilindi
--- unknown field
unknown field "spec.replica"
--- duplicate key
replicas=5
```

`NO`, `yes`, `on` bool deb, `8080`, `0755`, `1e3` son deb o'qildi va `data` (satr xaritasi) ga mos kelmay rad etildi. `1:30` satr bo'lib qoldi (kubectl 60 asosli son tanimaydi) va sana ham: Kubernetes'ning parseri 1.1 qoidalarini to'liq qo'llamaydi, faqat qisman. Noma'lum maydon `strict decoding error` bilan rad etildi, `--validate=false` bilan esa jim qabul qilinar edi. Takroriy kalit hech qanday xatosiz o'tdi va oxirgi qiymat (5) yutdi.

### Real: ilova config'ini sxema bilan tekshirish

Ilova config fayli (`config.yaml`) uchun sxema: majburiy maydonlar, `port` butun son, `logLevel` ro'yxatdan, `additionalProperties: false`. Tekshiruv ajv 6.15 (JSON Schema draft-07) bilan, YAML esa `yaml` 2.9.1 bilan o'qiladi.

```yaml
port: "8080"
logLevel: verbose
replica: 3
db:
  host: prod-db.internal
  pool: 0
```

```ts
import { readFileSync } from "node:fs";
import Ajv from "ajv";
import { parse } from "yaml";

const schema = {
  type: "object",
  required: ["port", "logLevel", "db"],
  additionalProperties: false,
  properties: {
    port: { type: "integer", minimum: 1, maximum: 65535 },
    logLevel: { enum: ["debug", "info", "warn", "error"] },
    db: {
      type: "object",
      required: ["host", "pool"],
      additionalProperties: false,
      properties: { host: { type: "string" }, pool: { type: "integer", minimum: 1 } },
    },
  },
};

const validate = new Ajv({ allErrors: true }).compile(schema);
const config = parse(readFileSync("config.yaml", "utf8"));
if (!validate(config)) {
  for (const e of validate.errors) console.log(`${e.dataPath || "(root)"} ${e.message}${e.params.additionalProperty ? ` (${e.params.additionalProperty})` : ""}`);
  process.exitCode = 1;
}
```

```text
(root) should NOT have additional properties (replica)
.port should be integer
.logLevel should be equal to one of the allowed values
.db.pool should be >= 1
```

Parser to'rtta muammoni ham sezmadi: hamma sintaksis to'g'ri. Sxema ularni ushladi: noma'lum `replica`, matn sifatida yozilgan `port`, ro'yxatda yo'q `logLevel` va `db.pool` ning minimumdan kichikligi.

### Laboratoriyada: ikki versiya

`ops.yaml.parse(text, { version })` ikkala qoidani modellaydi (npm `yaml` bilan taqqoslangan). Real natijalar bilan solishtiring.

```ops run
// Bir xil qiymat YAML 1.2 va 1.1 qoidalarida
const vals = ["NO", "yes", "on", "8080", "0755", "1:30", "1e3", "~", "08", "1.10", "2026-12-16"];
const show = (v: unknown) => (v === null ? "null" : typeof v) + " " + JSON.stringify(v);
ops.table(vals.map((v) => ({
  qiymat: v,
  "1.2": show(ops.yaml.parse("k: " + v, { version: "1.2" }).k),
  "1.1": show(ops.yaml.parse("k: " + v, { version: "1.1" }).k),
})));
```

```text
 qiymat     | 1.2                 | 1.1
------------+---------------------+---------------------
 NO         | string "NO"         | boolean false
 yes        | string "yes"        | boolean true
 on         | string "on"         | boolean true
 8080       | number 8080         | number 8080
 0755       | number 755          | number 493
 1:30       | string "1:30"       | number 90
 1e3        | number 1000         | string "1e3"
 ~          | null null           | null null
 08         | number 8            | string "08"
 1.10       | number 1.1          | number 1.1
 2026-12-16 | string "2026-12-16" | string "2026-12-16"
```

1.2 va 1.1 ustunlari yuqoridagi `yaml` va PyYAML natijalari bilan mos (1.1 qatorida `1e3` satr, `08` satr). Laboratoriya sanani (`2026-12-16`) har ikki rejimda satr deb qoldiradi, PyYAML esa `date` qaytardi: timestamp turi modelda yo'q.

```ops run
// GitHub Actions workflow va ConfigMap'dagi klassik tuzoqlar
const wf = `
on: push
jobs:
  test:
    strategy:
      matrix:
        node: [18, 20, 22.10]
        python: [3.9, 3.10]
`;
console.log("1.2:", JSON.stringify(ops.yaml.parse(wf)));
console.log("1.1:", JSON.stringify(ops.yaml.parse(wf, { version: "1.1" })));
console.log("lint:");
for (const w of ops.yaml.lint(wf + "country: NO\nmode: 0755\n")) console.log(`  ${w.line}-qator: ${w.message}`);
```

```text
1.2: {"on":"push","jobs":{"test":{"strategy":{"matrix":{"node":[18,20,22.1],"python":[3.9,3.1]}}}}}
1.1: {"true":"push","jobs":{"test":{"strategy":{"matrix":{"node":[18,20,22.1],"python":[3.9,3.1]}}}}}
lint:
  2-qator: kalit on: YAML 1.2 da "on" (satr), YAML 1.1 da true (bool) - parserlar turlicha o'qiydi, qo'shtirnoqqa oling: "on"
  9-qator: qiymat NO: YAML 1.2 da "NO" (satr), YAML 1.1 da false (bool) - parserlar turlicha o'qiydi, qo'shtirnoqqa oling: "NO"
  10-qator: qiymat 0755: YAML 1.2 da 755 (son), YAML 1.1 da 493 (son) - parserlar turlicha o'qiydi, qo'shtirnoqqa oling: "0755"
```

`on` kaliti 1.2 da `"on"`, 1.1 da `true`. Matrix'dagi `22.10` va `3.10` ikkala rejimda ham float: `22.1` va `3.1`, ya'ni versiya satrlarini qo'shtirnoqsiz yozish har qanday parserda xato. `ops.yaml.lint` xavfli joylarni qator raqami bilan topadi: `on` kaliti, `NO` qiymati va `0755`.

```ops run
// Parser xatolari: qator raqami va sabab
const bad: [string, string][] = [
  ["tab bilan indent", "spec:\n\treplicas: 3\n"],
  ["takroriy kalit", "env:\n  LOG: info\n  PORT: 3000\n  LOG: debug\n"],
  ["noto'g'ri indent", "a:\n    b: 1\n  c: 2\n"],
  ["yopilmagan qo'shtirnoq", "name: \"api\nport: 3000\n"],
  ["ichma-ich mapping bir qatorda", "a: b: c\n"],
];
for (const [nom, text] of bad) {
  try { ops.yaml.parse(text); console.log(nom + ": xato yo'q"); } catch (e) { console.log(nom + ": " + (e as Error).message); }
}
```

```text
tab bilan indent: ops.yaml.parse: 2-qator: indentatsiyada TAB belgisi: YAML'da indentatsiya faqat bo'shliq bilan (yaml.org/spec/1.2.2 §6.1)
takroriy kalit: ops.yaml.parse: 4-qator: takroriy kalit "LOG" (YAML'da mapping kalitlari yagona bo'lishi shart)
noto'g'ri indent: ops.yaml.parse: 3-qator: noto'g'ri indentatsiya (kutilganidan ko'proq bo'shliq)
yopilmagan qo'shtirnoq: ops.yaml.parse: 1-qator: yopilmagan qo'shtirnoq (")
ichma-ich mapping bir qatorda: ops.yaml.parse: 1-qator: bu yerda ichma-ich mapping bo'lishi mumkin emas: ichki mapping'ni yangi qatorga, ko'proq indentatsiya bilan yozing
```

Parser xatolari qator raqami va sabab bilan chiqadi: tab (spetsifikatsiya 6.1 ga havola bilan), takroriy kalit (laboratoriya uni xato deb hisoblaydi, real kubectl esa jim qabul qildi), noto'g'ri indentatsiya.

```ops run
// Block scalar'lar, anchor va merge key
const y = `
script: |
  set -e
  npm ci
  npm test
desc: >-
  uzun matn
  bir qatorga
  birlashadi
defaults: &defaults
  restart: always
  log_level: info
services:
  api:
    <<: *defaults
    image: ingest-api
  worker:
    <<: *defaults
    image: worker
    log_level: debug
`;
const v = ops.yaml.parse(y) as any;
console.log(JSON.stringify(v.script), JSON.stringify(v.desc));
console.log(JSON.stringify(v.services));
console.log(ops.yaml.stringify({ command: ["node", "server.js"], env: { PORT: "8080", DEBUG: "no", COUNTRY: "NO" } }));
```

```text
"set -e\nnpm ci\nnpm test\n" "uzun matn bir qatorga birlashadi"
{"api":{"restart":"always","log_level":"info","image":"ingest-api"},"worker":{"restart":"always","log_level":"debug","image":"worker"}}
command:
  - node
  - server.js
env:
  PORT: "8080"
  DEBUG: "no"
  COUNTRY: "NO"

```

`|` skriptning qator uzilishlarini saqlaydi, `>-` qatorlarni bitta qatorga birlashtiradi va oxirgi yangi qatorni olib tashlaydi. `<<: *defaults` bilan `worker` va `api` umumiy sozlamalarni oldi, `worker` esa `log_level` ni o'zi bekor qildi. `stringify` esa `"NO"` va `"no"` ni o'zi qo'shtirnoqqa oldi, shuning uchun uni o'qiydigan har parser satrni saqlaydi.

### Mashq: xavfli yo'llarni topish

`ops.yaml.lint` ning soddalashtirilgan shaklini yozing: matnni ikkala versiyada o'qib, farq qiladigan leaf yo'llarni toping. Starter faqat birinchi daraja kalitlarni solishtiradi.

```ops run
// YAML matnini 1.2 va 1.1 qoidalarida o'qing va qiymati farq qiladigan (xavfli) leaf yo'llarni qaytaring.
// Yo'l: kalitlar nuqta bilan, massiv elementi `[i]` bilan (`env.COUNTRY`, `matrix.node[1]`).
// Yo'l 1.2 bo'yicha olinadi; 1.1 da qiymat boshqa yoki yo'l umuman yo'q bo'lsa (`on` kaliti `true` ga aylanadi) xavfli hisoblanadi.
// Natija: tartiblangan, takrorsiz ro'yxat.
function riskyPaths(text: string): string[] {
  const v12 = ops.yaml.parse(text, { version: "1.2" }) as Record<string, unknown>;
  const v11 = ops.yaml.parse(text, { version: "1.1" }) as Record<string, unknown>;
  const risky: string[] = [];
  // TODO: faqat birinchi daraja kalitlarini solishtiradi; ichki obyekt va massivlarga ham kiring
  for (const k of Object.keys(v12)) {
    if (JSON.stringify(v12[k]) !== JSON.stringify(v11[k])) risky.push(k);
  }
  return risky.sort();
}

console.log(JSON.stringify(riskyPaths("on: push\nenv:\n  COUNTRY: NO\n  PORT: 8080\n")));
```

```ops test
check("`on` kaliti va ichki `NO` qiymati topiladi", () =>
  JSON.stringify(riskyPaths("on: push\nenv:\n  COUNTRY: NO\n  PORT: 8080\n")) === '["env.COUNTRY","on"]');
check("massiv elementlari `[i]` yo'li bilan", () =>
  JSON.stringify(riskyPaths("matrix:\n  flag: [a, on, c]\n  node: [18, 20]\n")) === '["matrix.flag[1]"]');
check("qo'shtirnoqqa olingan qiymatlar xavfsiz", () =>
  riskyPaths('"on": push\nenv:\n  COUNTRY: "NO"\n').length === 0);
check("oddiy config'da xavfli yo'l yo'q", () =>
  riskyPaths("name: ingest-api\nreplicas: 3\nports: [80, 443]\nimage: ingest-api:1.4.2\n").length === 0);
check("0755 va 1:30 sonlari 1.1 da boshqa qiymat", () =>
  JSON.stringify(riskyPaths("mode: 0755\nuptime: 1:30\nversion: 1.10\n")) === '["mode","uptime"]');
check("uch darajali ichma-ich tuzilmada ham topadi", () =>
  JSON.stringify(riskyPaths("a:\n  b:\n    - c: y\n    - c: n\n  d: ok\n")) === '["a.b[0].c","a.b[1].c"]');
```

## Qachon qo'llamaslik kerak

- **Murakkab mantiq YAML'da.** Shartlar, takrorlanuvchi bloklar va hisob-kitoblarni YAML'ga tiqish o'qib bo'lmaydigan "dasturlash tili"ni yaratadi (Helm template'lari shunga misol). Murakkab mantiq kodda yoki shablon asbobida bo'lsin, YAML esa natijaviy ma'lumotni saqlasin (78-79-darslar).
- **Anchor va merge key hamma joyda emas.** Merge key 1.2 core schema'da yo'q, shuning uchun asbob uni qo'llab-quvvatlashi kafolatlanmagan. Hujjatni tekshiring, aks holda takrorlanishni Kustomize yoki Helm bilan kamaytiring.
- **YAML 1.1 va 1.2 farqlariga ishonmang.** Qiymatni "bu parserda ishlaydi" deb qoldirmang: ma'nosi satr bo'lsa qo'shtirnoqqa oling, shunda hamma parser bir xil o'qiydi.
- **Katta ma'lumot YAML'da.** Hajmi katta ma'lumotlar uchun YAML JSON'dan murakkabroq va sekinroq o'qiladi. Bunday ma'lumot JSON yoki ikkilik formatda.
- **Sxema tekshiruvi hamma xatoni tutmaydi.** Sxema tuzilma va turni, lekin ma'noni emas (qiymat mantiqan to'g'ri bo'lishi, resurslar mavjudligi) tekshiradi. Server tekshiruvi, policy va testlar bilan birga ishlatiladi.

## Production'da

- Ma'nosi satr bo'lgan hamma qiymatni qo'shtirnoqqa oling: versiyalar, kodlar, ConfigMap qiymatlari (`PORT: "8080"`), `"on"`, `"yes"`, `"no"`.
- CI'da har YAML fayl uchun lint (takroriy kalit, tab, truthy qiymatlar) va Kubernetes manifestlari uchun `kubectl apply --dry-run=server` yoki kubeconform ishlating. `--validate=false` ni CI'da ishlatmang.
- Ilova config fayli uchun JSON Schema yozing va uni CI'da tekshiring; `additionalProperties: false` imlo xatolarini ushlaydi (`replica`, `logLevl`).
- Muharrirni sozlang: tab o'rniga bo'shliq, bir xil chekinish (`.editorconfig`), YAML sxemasini muharrirga ulang (avtotoʻldirish va xato ko'rsatish).
- Bitta parser va versiyani kelishib oling: lokal, CI va production bir xil asbobda o'qisin; ikki turli asbob bir faylni turlicha o'qishi yuqorida ko'rsatildi.
- Katta fayllarda diff ko'rib chiqishdan oldin render qilingan natijani ko'ring (Helm template, Kustomize build): anchor va merge natijasi yakuniy qiymatda ko'rinadi.

## Xulosa

- YAML uch tugundan (scalar, sequence, mapping) iborat; block va flow uslublar, indentatsiya faqat bo'shliq. `|` qator uzilishini saqlaydi, `>` birlashtiradi. Anchor va merge key takrorlanishni kamaytiradi, lekin hamma asbobda bir xil ishlamaydi.
- Parser scalar turini matndan taxmin qiladi: `NO`, `on`, `0755`, `1:30`, `3.10` turli parserda turlicha o'qiladi. Real PyYAML, npm `yaml` va kubectl natijalari farq qildi. Ma'nosi satr bo'lgan qiymatni qo'shtirnoqqa oling.
- ConfigMap `data` qiymatlari satr bo'lishi shart: qo'shtirnoqsiz `NO`, `8080`, `0755` real kubectl'da xato berdi. Takroriy kalit esa kubectl'da xatosiz o'tib, oxirgi qiymat yutdi.
- Tekshiruv qatlamlari: parser (sintaksis), lint (tuzoqlar), JSON Schema (tuzilma va tur), server strict validation (noma'lum maydon). Qatlamlar bir-birini almashtirmaydi va `--validate=false` xatoni yashiradi.
- `ops.yaml.lint` va mashqdagi `riskyPaths` ikki versiyada o'qib farqni topadi: PR'da xavfli qiymat qator raqami bilan ko'rinadi.
