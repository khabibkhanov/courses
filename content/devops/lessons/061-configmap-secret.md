---
n: 61
slug: configmap-secret
title: "ConfigMap va Secret: env va volume, yangilanish va immutable"
summary: "Konfiguratsiyani image'dan ajratish: ConfigMap (oddiy sozlamalar) va Secret (maxfiy qiymatlar). Env o'zgaruvchi va volume sifatida berish, nega env konteyner qayta ishga tushmaguncha yangilanmaydi, volume yangilanishining kechikishi, subPath muammosi, Secret'ning base64 shifrlash emasligi, immutable ConfigMap va versiyalangan nomlar, config o'zgarganda rollout usullari (hash annotation, rollout restart). Laboratoriyada env va volume vaqt chizig'i, readFile; real k3s'da yangilanish kechikishi 61 soniya, immutable rad etilishi, CreateContainerConfigError."
duration: 65
sources:
  - id: k8s-configmap
    note: "ConfigMap yaratish, env va volume sifatida ishlatish, yangilanish xulqi, subPath, immutable ConfigMap, 1 MiB chegara"
  - id: k8s-secret
    note: "Secret turlari, base64 kodlash, stringData, etcd'da saqlanishi, volume'ning tmpfs'da bo'lishi, immutable Secret, xavfsizlik tavsiyalari"
  - id: twelve-factor
    note: "III. Config: konfiguratsiyani kod va image'dan ajratib, muhitda saqlash"
quiz:
  - q: "Pod `MODE` env o'zgaruvchisini ConfigMap'dan (`configMapKeyRef`) oladi. ConfigMap'dagi `mode` qiymati `blue` dan `green` ga o'zgartirildi. Ishlayotgan pod'da `echo $MODE` nima chiqaradi?"
    options:
      - "`green`, kubelet env'ni darhol yangilaydi"
      - "`blue`: env o'zgaruvchilar konteyner ishga tushganda bir marta o'qiladi. `green` ko'rish uchun konteyner qayta yaratilishi kerak (masalan, rollout)"
      - "Bo'sh qiymat, chunki manba o'zgargan"
      - "Pod avtomatik qayta ishga tushadi va `green` chiqaradi"
    answer: 1
    explain: "Env konteyner jarayoni boshlanganda hosil bo'ladi va keyin o'zgarmaydi (real k3s'da `env=blue` yangilanishdan keyin ham saqlandi). Pod'ni ConfigMap o'zgarishi qayta ishga tushirmaydi: bu Deployment'ning ishi emas, uni siz chaqirasiz (`rollout restart` yoki template'ni o'zgartirish)."
  - q: "ConfigMap volume sifatida `/etc/cfg` ga ulangan (subPath yo'q). ConfigMap o'zgartirildi. Fayl pod ichida qachon yangilanadi?"
    options:
      - "Hech qachon, volume faqat pod yaratilganda to'ldiriladi"
      - "Aynan o'zgartirish paytida, bir zumda"
      - "Faqat `kubectl rollout restart` dan keyin"
      - "O'zgartirishdan bir necha o'n soniya yoki daqiqa keyin (kubelet sinxronlash davri va kesh kechikishi); real k3s'da 61 soniya. Dastur faylni qayta o'qishi (yoki signal bilan reload qilishi) kerak, o'zi esa avtomatik bilmaydi"
    answer: 3
    explain: "Volume'ni kubelet eventual-consistent yangilaydi: fayl atomik almashadi, lekin kechikish bilan. Dastur o'zgarishni sezishi uchun qayta o'qishi shart (nginx uchun `nginx -s reload`). Birinchi javob env'ga, uchinchisi subPath'ga tegishli."
  - q: "`kubectl get secret db -o jsonpath='{.data.password}'` natijasi `czNjcjN0`. Bu nima?"
    options:
      - "Base64 kodlangan qiymat (`s3cr3t`), shifr emas: `get secret` ruxsati bor har kim uni bir buyruq bilan oddiy matnga aylantiradi. Himoya RBAC va etcd'ni shifrlash (encryption at rest) hisobiga, base64 hisobiga emas"
      - "AES bilan shifrlangan qiymat, faqat kalit bilan ochiladi"
      - "Hash: asl qiymatni tiklab bo'lmaydi"
      - "Secret'ni faqat pod ochadi, API foydalanuvchisi ochmaydi"
    answer: 0
    explain: "Secret'dagi base64 ikkilik ma'lumotni JSON/YAML'da tashish uchun, himoya uchun emas (`base64 -d` bilan `s3cr3t` chiqdi). Haqiqiy himoya: RBAC'ni cheklash, etcd'da encryption at rest va tashqi secret menejerlar."
  - q: "ConfigMap `immutable: true` bilan yaratildi. Keyin `data.v` ni o'zgartirishga urinildi. Natija va to'g'ri yo'l?"
    options:
      - "O'zgarish qabul qilinadi, lekin pod'larga yetmaydi"
      - "O'zgarish qabul qilinadi va pod'lar qayta ishga tushadi"
      - "API `field is immutable when immutable is set` xatosi bilan rad etadi. O'zgartirish uchun yangi nomli ConfigMap (masalan, `app-config-v2`) yaratib, Deployment'dagi havolani almashtirasiz: bu oddiy rolling update"
      - "Faqat `kubectl edit` orqali ruxsat etiladi"
    answer: 2
    explain: "`immutable` ni olib tashlab ham bo'lmaydi: o'chirib, qayta yaratish kerak. Shu cheklov foyda beradi: kubelet bunday obyektni kuzatmaydi (API serverga yuk kamayadi), tasodifiy o'zgarish esa butun klasterni buzmaydi. Versiyalangan nom + rolling update (53-dars) config o'zgarishini xavfsiz ommaga yetkazadi."
  - q: "Deployment ConfigMap'ni `envFrom` bilan oladi. ConfigMap yangilandi, lekin pod'lar eski qiymatda. Eng ishonchli, izlanadigan usul qaysi?"
    options:
      - "Deployment ConfigMap o'zgarishini o'zi kuzatib, pod'larni almashtiradi, kutish kifoya"
      - "Pod'larni `kubectl delete pod` bilan qo'lda o'chirish, har safar"
      - "ConfigMap'ni yana bir bor `apply` qilish"
      - "Pod template'ini o'zgartirish: template annotation'iga config hash'i yozish, yoki ConfigMap nomini versiyalash. Template o'zgargani uchun Deployment rolling update qiladi va tarixda revision qoladi (tezkor yo'l: `kubectl rollout restart`)"
    answer: 3
    explain: "Deployment faqat o'z template'ini kuzatadi. Config o'zgarishi template'da ko'rinmasa, rollout bo'lmaydi. Hash annotation (Helm/Kustomize ko'pincha o'zi qo'shadi) yoki versiyalangan nom o'zgarishni template'ga olib kiradi. Qo'lda pod o'chirish ishlaydi, lekin kuzatib bo'lmaydi va PDB/rollout strategiyasini aylanib o'tadi."
  - q: "ConfigMap kaliti `subPath` bilan bitta faylga ulangan (`mountPath: /etc/mode.txt, subPath: mode`). ConfigMap yangilandi. Fayl?"
    options:
      - "Oddiy volume kabi, kechikish bilan yangilanadi"
      - "Yangilanmaydi: subPath bilan ulangan fayl pod qayta yaratilmaguncha eski qiymatda qoladi (real k3s'da `sub=blue` 5 daqiqadan keyin ham saqlandi). Yangilanish kerak bo'lsa, butun katalogni ulang"
      - "Darhol yangilanadi, chunki fayl alohida"
      - "Fayl o'chib ketadi"
    answer: 1
    explain: "Volume yangilanishi katalog ichidagi symlink'ni almashtirish orqali ishlaydi. `subPath` esa to'g'ridan-to'g'ri fayl yoki katalogni ulaydi va shu almashinuvni ko'rmaydi. Shuning uchun live reload kerak bo'lsa, `subPath` dan qoching."
task:
  title: "Config yordamchilari: base64, hash, kalit validatsiyasi"
  prompt: |
    ConfigMap va Secret bilan bog'liq kichik qoidalarni kodga aylantiring:

    - `b64(s)` va `unb64(s)` - Secret `data` qiymatlari uchun base64 kodlash va ochish (faqat ASCII matn). Eslatma: bu shifrlash emas.
    - `configHash(data)` - `data` obyektidan barqaror hash (qisqa matn). **Kalitlar tartibi ta'sir qilmasligi** kerak, qiymat o'zgarsa esa hash o'zgarishi kerak. Deployment template annotation'iga yoziladi va config o'zgarganda rollout'ni majburlaydi.
    - `validKey(k)` - ConfigMap kaliti faqat harf, raqam, `-`, `_`, `.` dan iborat, bo'sh emas, `.` yoki `..` emas va uzunligi 253 dan oshmaydi.
    - `seesUpdate(kind, restarted)` - config o'zgargandan keyin (kechikish o'tgach) konteyner yangi qiymatni ko'radimi? `volume` har doim ko'radi. `env`, `envFrom` va `subPath` faqat konteyner qayta yaratilgan (`restarted`) bo'lsa ko'radi.

    Starter qiymatlarni to'g'ri qaytarmaydi.
  lang: ts
  starter: |
    function b64(s: string): string {
      // TODO
      return s;
    }

    function unb64(s: string): string {
      // TODO
      return s;
    }

    // Kalitlar tartibiga bog'liq bo'lmagan barqaror hash.
    function configHash(data: Record<string, string>): string {
      // TODO
      return "0";
    }

    function validKey(k: string): boolean {
      // TODO
      return true;
    }

    type Kind = "env" | "envFrom" | "volume" | "subPath";
    function seesUpdate(kind: Kind, restarted: boolean): boolean {
      // TODO
      return true;
    }

    console.log(b64("s3cr3t"), unb64("czNjcjN0"), configHash({ a: "1", b: "2" }), validKey("app.properties"), seesUpdate("env", false));
  solution: |
    function b64(s: string): string {
      return btoa(s);
    }

    function unb64(s: string): string {
      return atob(s);
    }

    // Kalitlar tartibiga bog'liq bo'lmagan barqaror hash.
    function configHash(data: Record<string, string>): string {
      const canon = Object.keys(data).sort().map((k) => `${k.length}:${k}=${data[k].length}:${data[k]}`).join("\n");
      let h = 5381;
      for (let i = 0; i < canon.length; i++) h = ((h * 33) ^ canon.charCodeAt(i)) >>> 0;
      return h.toString(16).padStart(8, "0");
    }

    function validKey(k: string): boolean {
      return /^[-._a-zA-Z0-9]+$/.test(k) && k !== "." && k !== ".." && k.length <= 253;
    }

    type Kind = "env" | "envFrom" | "volume" | "subPath";
    function seesUpdate(kind: Kind, restarted: boolean): boolean {
      return kind === "volume" ? true : restarted;
    }

    console.log(b64("s3cr3t"), unb64("czNjcjN0"), configHash({ a: "1", b: "2" }), validKey("app.properties"), seesUpdate("env", false));
  solutionNotes: |
    - base64 faqat kodlash: `b64` va `unb64` o'zaro teskari, kalit talab qilinmaydi. Shuning uchun Secret'ni git'ga qo'ymang va `get secret` ruxsatini cheklang.
    - `configHash` kanonik shaklga (saralangan kalitlar, uzunlik prefikslari) tayanadi: `{a: "1", b: "2"}` va `{b: "2", a: "1"}` bir xil, `{a: "12"}` va `{a: "1", b: "2"}` farqli. Prefikslar `a=1,b=2` va `a="1,b=2"` kabi to'qnashuvlarni oldini oladi. Bu hash'ni pod template annotation'iga yozasiz: config o'zgarsa template o'zgaradi va Deployment rolling update qiladi.
    - Kalit qoidasi real validatsiyaga mos: harf, raqam, `-`, `_`, `.` va `.`/`..` taqiqlangan. `my key`, bo'sh qator va kirill harflar rad etiladi.
    - `seesUpdate`: faqat katalog sifatida ulangan volume kubelet tomonidan yangilanadi. Env va `subPath` konteyner yaratilganda bir marta o'qiladi.
  checklist:
    - "`b64` va `unb64` o'zaro teskari"
    - "`configHash` kalitlar tartibiga bog'liq emas va qiymat o'zgarsa o'zgaradi"
    - "`validKey` ruxsat etilgan belgilar, `.`/`..` va uzunlikni tekshiradi"
    - "`seesUpdate` volume'ni env/subPath'dan ajratadi"
---

## Muammo

`ingest-api` image'i ichida ma'lumotlar bazasi manzili va log darajasi yozilgan. Dev'da bitta qiymat, prod'da boshqasi, demak ikkita image yoki build vaqtida almashtiriladigan skript. Log darajasini `info` dan `debug` ga o'zgartirmoqchisiz: kod o'zgarmagan, lekin yangi image qurish, test qilish va deploy qilish kerak. Eng yomoni: ma'lumotlar bazasi paroli image qatlamlarida qoladi va image'ni tortgan har kim uni o'qiy oladi.

Twelve-factor ilovaning III qoidasi shuni aytadi: konfiguratsiya kod bilan birga yashamasligi kerak, u muhitga (deploy'ga) tegishli. Bitta image dev'da ham, staging'da ham, prod'da ham ishlashi, farq faqat tashqaridan berilgan sozlamada bo'lishi kerak. Kubernetes bu ajratishni ikki obyekt bilan amalga oshiradi: ConfigMap va Secret.

## Asosiy g'oya

**ConfigMap** oddiy (maxfiy bo'lmagan) kalit-qiymat juftlari yoki butun fayl matni. **Secret** (Kubernetes Secret) xuddi shu shakl, lekin maxfiy ma'lumot uchun: parol, token, TLS kalit. Ikkalasi ham 1 MiB dan oshmasligi kerak, ikkalasi ham namespace ichida yashaydi, pod ularga faqat shu namespace'dan murojaat qiladi.

Pod ularni uch usul bilan oladi:

| Usul | Qanday | Config o'zgarganda |
|---|---|---|
| Env (`env.valueFrom`, `envFrom`) | Konteyner boshlanganda env o'zgaruvchisiga yoziladi | **Yangilanmaydi**, qayta ishga tushirish kerak |
| Volume (katalog) | Kalitlar fayl bo'lib ulanadi | Kechikish bilan **yangilanadi** (o'nlab soniya) |
| Volume (`subPath`) | Bitta fayl yoki ichki katalog ulanadi | **Yangilanmaydi** |

Bu jadval darsning asosi. Ko'pchilik "ConfigMap'ni o'zgartirdim, pod ko'rishi kerak" deb kutadi, lekin ConfigMap faqat ma'lumot ombori. Kim va qachon o'qishi iste'molchining usuliga bog'liq. Deployment ConfigMap'ni kuzatmaydi: uning template'i ConfigMap nomini saqlaydi, ConfigMap ichidagi qiymatni emas. Shuning uchun qiymat o'zgarganda Deployment ko'zga ko'rinadigan o'zgarish sezmaydi va rollout bo'lmaydi.

## Chuqurroq: ConfigMap va Secret qanday ishlaydi

### Yaratish va ma'lumot shakli

ConfigMap `data` (matn) va `binaryData` (base64) maydonlariga ega. Kalit nomi faqat harf, raqam, `-`, `_` va `.` dan iborat bo'lishi mumkin. Qiymat oddiy so'z yoki butun fayl (`nginx.conf`) bo'lishi mumkin. Buyruq qatori: `kubectl create configmap app --from-literal=mode=blue` yoki `--from-file=nginx.conf` (kalit fayl nomi bo'ladi).

Secret'da `data` qiymatlari base64 kodlanadi, qulaylik uchun esa `stringData` bor: unga oddiy matn yozasiz, API server uni base64 ga o'giradi. `type` maydoni ma'lumot shaklini belgilaydi: `Opaque` (default), `kubernetes.io/tls` (`tls.crt`, `tls.key`), `kubernetes.io/dockerconfigjson` (registry'ga kirish), `kubernetes.io/basic-auth` va boshqalar. Maxsus turlar uchun API kerakli kalitlar borligini tekshiradi.

### Env: bir marta o'qiladi

`env.valueFrom.configMapKeyRef` bitta kalitni oladi, `envFrom.configMapRef` esa butun ConfigMap'ni (ixtiyoriy `prefix` bilan, masalan `APP_`) env'ga aylantiradi. Qiymat konteyner jarayoni boshlanganda kubelet tomonidan hisoblanadi va shu jarayon umri davomida o'zgarmaydi. Ko'rsatilgan kalit yo'q bo'lsa (`optional: true` yozilmagan bo'lsa), konteyner umuman boshlanmaydi: pod `CreateContainerConfigError` holatida qoladi (pastdagi misolda ko'rasiz). Bu aslida yaxshi xulq: noto'g'ri sozlangan ilova jim ishlamaydi.

### Volume: atomik yangilanish va kechikish

Volume sifatida ConfigMap/Secret kalitlari fayl bo'lib ko'rinadi. Kubelet ularni katalogga yozadi: ichida versiyalangan katalog va `..data` symlink bor, yangilanishda yangi katalog yoziladi va symlink bir amalda almashtiriladi. Natija: dastur hech qachon yarim yozilgan faylni ko'rmaydi. Lekin yangilanish darhol emas: kubelet ConfigMap'ni davriy sinxronlash va ichki kesh orqali oladi, shuning uchun kechikish odatda bir necha o'n soniya va ba'zan daqiqalar. Laboratoriyada 75 soniya, real k3s'da 61 soniya o'lchandi.

Dastur ham o'zgarishni sezishi kerak: faylni har so'rovda qayta o'qish, inotify bilan kuzatish yoki signal (`SIGHUP`, `nginx -s reload`) yuborish. Aks holda fayl yangilanadi, lekin ilova eski konfiguratsiya bilan ishlashda davom etadi.

`subPath` bilan bitta fayl ulansa (`/etc/app/mode.txt`), symlink almashuvidan foydalanilmaydi va fayl yangilanmaydi. Bu keng tarqalgan tuzoq: "faylni ConfigMap'dan olaman, mavjud katalogni yopmasdan" degan qulay yechim jim ravishda hot reload'ni o'chiradi.

### Secret: nima himoya qiladi va nima qilmaydi

Secret'ning base64 kodlanishi shifrlash emas. `kubectl get secret -o jsonpath='{.data.password}' | base64 -d` bilan oddiy matn chiqadi. Real himoya boshqa qatlamlarda:

- **RBAC**: `get`, `list` va `watch` ruxsatlarini kerakli kishilar va ServiceAccount'larga cheklang. Namespace'dagi Secret'larni `list` qila olish ularning hammasini o'qish bilan teng.
- **etcd**: default holatda Secret'lar etcd'da shifrlanmagan holda saqlanadi. Encryption at rest (yoki KMS provayderi) alohida yoqiladi.
- **Pod'ga yetkazish**: kubelet Secret volume'ni tmpfs'ga (xotiraga) yozadi, node diskiga emas. Env'ga qaraganda volume xavfsizroq: env o'zgaruvchilar jarayonning `/proc/<pid>/environ` faylida, bolalar jarayonlariga meros bo'lib o'tadi va xato hisobotlariga tushib ketishi mumkin.
- **Git va CI**: Secret manifestini oddiy matn sifatida repoga qo'ymang. Tashqi menejerlar (Vault, bulut secret servislari, External Secrets, Sealed Secrets) shu muammoni hal qiladi.

### immutable: o'zgartirib bo'lmaydigan config

`immutable: true` bo'lsa, `data` va `binaryData` o'zgartirib bo'lmaydi (API rad etadi), belgini olib tashlab ham bo'lmaydi: o'chirib qayta yaratish kerak. Ikki foyda: tasodifiy o'zgarish butun parkni bir zumda buzmaydi va kubelet bunday obyektni kuzatmaydi (ko'p ConfigMap'li klasterlarda API serverga yuk kamayadi). O'zgartirish usuli: yangi nom (`app-config-v2`), Deployment'dagi havolani almashtirish, rolling update (53-dars). Kustomize'ning `configMapGenerator`'i (77-dars) nomga kontent hash'ini qo'shib shuni avtomatik qiladi.

### Config o'zgarganda rollout

Deployment faqat o'z pod template'ini kuzatadi. Env va `subPath` uchun, shuningdek volume'da dastur reload qilmasa, pod'larni almashtirish kerak. Usullar:

1. `kubectl rollout restart deployment/web`: template'ga vaqt annotation'i qo'shib rolling update boshlaydi. Tez, lekin qo'lda.
2. Template'ga config hash'i yozish (`checksum/config: <hash>`): config o'zgarsa annotation o'zgaradi va rollout o'zi boshlanadi. Helm va Kustomize'da shu odat.
3. Versiyalangan immutable nom: tarixda har revision qaysi config bilan ishlaganini ko'rsatadi, rollback config'ni ham qaytaradi.
4. Reloader kabi controller'lar ConfigMap/Secret o'zgarishini kuzatib, Deployment'ni qayta ishga tushiradi (qo'shimcha komponent).

## Misol: laboratoriyada

Birinchi tajriba: bitta pod uchta usul bilan bir xil ConfigMap'ni oladi: env, katalog volume va `subPath`. ConfigMap o'zgartirilgach, qiymatlarni vaqt chizig'ida kuzatamiz. Secret ham ulangan, uni `readFile` bilan pod ichidan o'qiymiz.

```ops run
const c = new ops.k8s.Cluster({ seed: 21 });
c.apply(`apiVersion: v1
kind: ConfigMap
metadata: { name: cfg }
data: { mode: blue }
---
apiVersion: v1
kind: Secret
metadata: { name: db }
stringData: { password: s3cr3t }
---
apiVersion: v1
kind: Pod
metadata: { name: app }
spec:
  containers:
  - name: a
    image: nginx:1.27
    env:
    - { name: MODE, valueFrom: { configMapKeyRef: { name: cfg, key: mode } } }
    - { name: DB_PASSWORD, valueFrom: { secretKeyRef: { name: db, key: password } } }
    volumeMounts:
    - { name: cfg, mountPath: /etc/cfg }
    - { name: cfg, mountPath: /etc/mode.txt, subPath: mode }
    - { name: sec, mountPath: /etc/db, readOnly: true }
  volumes:
  - { name: cfg, configMap: { name: cfg } }
  - { name: sec, secret: { secretName: db } }`);
c.run(10);
c.kubectl(`patch cm cfg -p '{"data":{"mode":"green"}}'`);
const t0 = c.now;
for (const dt of [0, 15, 30, 45, 60, 75, 90, 120]) {
  c.run(t0 + dt - c.now);
  console.log(String(dt).padStart(3) + "s", "env=" + c.env("app").MODE, "volume=" + c.readFile("app", "/etc/cfg/mode"), "subPath=" + c.readFile("app", "/etc/mode.txt"));
}
console.log("");
console.log("Secret'dagi qiymat (API):", c.kubectl("get secret db -o jsonpath={.data.password}", { quiet: true }));
console.log("Secret fayl (pod ichida):", c.readFile("app", "/etc/db/password"));
```

```text
configmap/cfg patched
  0s env=blue volume=blue subPath=blue
 15s env=blue volume=blue subPath=blue
 30s env=blue volume=blue subPath=blue
 45s env=blue volume=blue subPath=blue
 60s env=blue volume=blue subPath=blue
 75s env=blue volume=green subPath=blue
 90s env=blue volume=green subPath=blue
120s env=blue volume=green subPath=blue

Secret'dagi qiymat (API): czNjcjN0
Secret fayl (pod ichida): s3cr3t
```

ConfigMap 0 soniyada o'zgartirildi. Env va `subPath` hech qachon `green` bo'lmadi, volume esa 60 va 75 soniya orasida yangilandi (kubelet sinxronlash va kesh kechikishi). Secret API'da `czNjcjN0`, pod ichidagi fayl esa oddiy matn `s3cr3t`: base64 faqat transport shakli.

Ikkinchi tajriba: Deployment va rollout. Ikki replika `envFrom` (`prefix: APP_`) bilan ConfigMap'ni oladi. ConfigMap o'zgaradi, 2 daqiqa kutamiz, pod'lar eski qiymatda. `rollout restart` dan keyin yangi.

```ops run
const web = (extra: string) => `apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 2
  selector: { matchLabels: { app: web } }
  template:
    metadata:
      labels: { app: web }
      ${extra}
    spec:
      containers:
      - name: w
        image: nginx:1.27
        envFrom: [{ configMapRef: { name: cfg }, prefix: APP_ }]`;
const c = new ops.k8s.Cluster({ seed: 22 });
c.apply(`apiVersion: v1
kind: ConfigMap
metadata: { name: cfg }
data: { mode: blue, level: info }`);
c.apply(web(""));
c.run(30);
const show = (label: string) => {
  const pods = c.get("Pod", undefined, { selector: "app=web" }).filter((p: any) => !p.metadata.deletionTimestamp);
  console.log(label.padEnd(30), pods.map((p: any) => p.metadata.name.slice(-5) + ":" + c.env(p.metadata.name).APP_mode).join("  "));
};
show("ilk holat");
c.kubectl(`patch cm cfg -p '{"data":{"mode":"green"}}'`);
c.run(120);
show("CM o'zgardi, 2 daqiqa o'tdi");
c.kubectl("rollout restart deployment/web");
c.run(60);
show("rollout restart'dan keyin");
c.apply(web(`annotations: { checksum/config: "abc123" }`));
c.run(60);
c.kubectl("rollout history deployment/web");
```

```text
ilk holat                      ff4l9:blue  zzwzq:blue
configmap/cfg patched
CM o'zgardi, 2 daqiqa o'tdi    ff4l9:blue  zzwzq:blue
deployment.apps/web restarted
rollout restart'dan keyin      l2h7n:green  ptswk:green
deployment.apps/web 
REVISION  CHANGE-CAUSE
1         <none>
2         <none>
3         <none>

```

Pod nomlari o'zgardi (`ff4l9` o'rniga `l2h7n`), ya'ni pod'lar yangilandi. Revision tarixi uchta: ilk holat, `rollout restart`, annotation o'zgarishi. Annotation yo'li (hash) shuni ish jarayoniga aylantiradi: config o'zgarsa, hash o'zgaradi va rolling update o'zi boshlanadi.

Uchinchi tajriba: immutable ConfigMap va noto'g'ri havola. `immutable: true` ConfigMap'ga o'zgartirish rad etiladi. Mavjud bo'lmagan kalitga havola esa pod'ni `CreateContainerConfigError` holatida to'xtatadi.

```ops run
const c = new ops.k8s.Cluster({ seed: 21 });
c.apply(`apiVersion: v1
kind: ConfigMap
metadata: { name: fixed }
immutable: true
data: { v: "1" }
---
apiVersion: v1
kind: ConfigMap
metadata: { name: cfg }
data: { mode: blue }`);
c.kubectl(`patch cm fixed -p '{"data":{"v":"2"}}'`);
try {
  c.apply(`apiVersion: v1
kind: ConfigMap
metadata: { name: fixed }
immutable: true
data: { v: "2" }`);
} catch (e) { console.log("apply ham rad etildi:", (e as Error).message.split("\n")[0]); }
c.apply(`apiVersion: v1
kind: Pod
metadata: { name: broken }
spec:
  containers:
  - name: a
    image: nginx:1.27
    env: [{ name: X, valueFrom: { configMapKeyRef: { name: cfg, key: yoq } } }]`);
c.run(20);
c.kubectl("get pod broken");
for (const e of c.events({ object: "pod/broken", reason: "Failed" })) console.log(e.reason + ":", e.message);
```

```text
Error from server (Invalid): The ConfigMap "fixed" is invalid: data: Forbidden: field is immutable when `immutable` is set
apply ham rad etildi: The ConfigMap "fixed" is invalid: data: Forbidden: field is immutable when `immutable` is set
NAME     READY   STATUS                       RESTARTS   AGE
broken   0/1     CreateContainerConfigError   0          20s
Failed: Error: couldn't find key yoq in ConfigMap default/cfg
```

### Mashq: base64, hash va kalit validatsiyasi

Secret qiymatlarini kodlash, config hash'ini hisoblash, kalit nomini tekshirish va qaysi usul yangilanishni ko'rishini aniqlashni o'zingiz yozing.

```ops run
function b64(s: string): string {
  // TODO
  return s;
}

function unb64(s: string): string {
  // TODO
  return s;
}

// Kalitlar tartibiga bog'liq bo'lmagan barqaror hash.
function configHash(data: Record<string, string>): string {
  // TODO
  return "0";
}

function validKey(k: string): boolean {
  // TODO
  return true;
}

type Kind = "env" | "envFrom" | "volume" | "subPath";
function seesUpdate(kind: Kind, restarted: boolean): boolean {
  // TODO
  return true;
}

console.log(b64("s3cr3t"), unb64("czNjcjN0"), configHash({ a: "1", b: "2" }), validKey("app.properties"), seesUpdate("env", false));
```

```ops test
check("b64: s3cr3t -> czNjcjN0", () => b64("s3cr3t") === "czNjcjN0");
check("unb64 b64 ning teskarisi", () => unb64(b64("parol: 12345")) === "parol: 12345" && unb64("YWRtaW4=") === "admin");
check("configHash: kalit tartibi ta'sir qilmaydi", () => configHash({ a: "1", b: "2" }) === configHash({ b: "2", a: "1" }));
check("configHash: qiymat o'zgarsa hash o'zgaradi", () => configHash({ mode: "blue" }) !== configHash({ mode: "green" }));
check("configHash: kalit/qiymat chegarasi aralashmaydi", () => configHash({ a: "1", b: "2" }) !== configHash({ a: "1,b=2" }));
check("validKey: ruxsat etilgan nomlar", () => validKey("app.properties") && validKey("DB_HOST") && validKey("tls-crt"));
check("validKey: taqiqlanganlar", () => !validKey("my key") && !validKey("") && !validKey("..") && !validKey("a/b") && !validKey("a".repeat(254)));
check("seesUpdate: volume doim, env/envFrom/subPath faqat restart'dan keyin", () => seesUpdate("volume", false) && !seesUpdate("env", false) && !seesUpdate("envFrom", false) && !seesUpdate("subPath", false) && seesUpdate("env", true) && seesUpdate("subPath", true));
```

## Misol: real klasterda (k3s 1.37)

Namespace `l61`. ConfigMap `cfg` (`mode: blue`), Secret `db` (`password: s3cr3t`) va pod `reader` (busybox): u har 5 soniyada env, katalog volume va `subPath` fayldan `mode` ni o'qib, log'ga yozadi. Pod'ning manifesti laboratoriyadagi `app` bilan bir xil shaklda. Avval ConfigMap'ni o'zgartiramiz (vaqt belgisi bilan), ikki daqiqa kutamiz va log'ning kerakli qismini ko'ramiz.

```bash
export KUBECONFIG=/etc/rancher/k3s/k3s.yaml
date +%T; kubectl patch cm cfg -n l61 -p '{"data":{"mode":"green"}}'; date +%T
sleep 90
kubectl logs -n l61 reader | awk '$1>="04:06:47" && $1<="04:07:02"'
```

```text
04:05:56
configmap/cfg patched
04:05:56
04:06:47 env=blue vol=blue sub=blue
04:06:52 env=blue vol=blue sub=blue
04:06:57 env=blue vol=green sub=blue
04:07:02 env=blue vol=green sub=blue
```

O'zgartirish 04:05:56 da, volume 04:06:57 da yangilandi: 61 soniya kechikish. Env va `subPath` `blue` da qoldi, bu laboratoriya natijasiga mos. (`kubectl logs` real klasterda ishlaydi, shuning uchun jarayonning o'z hisobotini ko'ra olamiz.)

Secret qanday saqlanadi:

```bash
kubectl get secret db -n l61 -o jsonpath='{.data.password}{"\n"}'
kubectl get secret db -n l61 -o jsonpath='{.data.password}' | base64 -d; echo
```

```text
czNjcjN0
s3cr3t
```

Immutable ConfigMap va noto'g'ri kalit:

```bash
kubectl apply -f fixed.yaml
kubectl patch cm fixed -n l61 -p '{"data":{"v":"2"}}'
kubectl get pod broken -n l61
kubectl get events -n l61 --field-selector involvedObject.name=broken | tail -3
```

```text
configmap/fixed created
The ConfigMap "fixed" is invalid: data: Forbidden: field is immutable when `immutable` is set
NAME     READY   STATUS                       RESTARTS   AGE
broken   0/1     CreateContainerConfigError   0          8s
8s          Normal    Scheduled   pod/broken   Successfully assigned l61/broken to vm
8s          Normal    Pulled      pod/broken   Container image "busybox:1.36" already present on machine and can be accessed by the pod
8s          Warning   Failed      pod/broken   Error: couldn't find key yoq in ConfigMap l61/cfg
```

(`fixed.yaml` da `immutable: true`, `data.v: "1"`; `broken` pod'i mavjud bo'lmagan `yoq` kalitiga havola qiladi.) Laboratoriyadagi xabar real xabar bilan bir xil (namespace nomigacha).

Va nihoyat Deployment: `web` (`envFrom` va `MODE` env, busybox, `echo MODE=$MODE`). ConfigMap o'zgartirildi, ishlayotgan pod'da env eski, `rollout restart` dan keyin yangi:

```bash
kubectl patch cm cfg -n l61 -p '{"data":{"mode":"red"}}'
kubectl exec -n l61 deploy/web -- sh -c 'echo $MODE'
kubectl rollout restart deploy/web -n l61
kubectl rollout status deploy/web -n l61 --timeout=60s
kubectl exec -n l61 deploy/web -- sh -c 'echo $MODE'
```

```text
configmap/cfg patched
green
deployment.apps/web restarted
Waiting for deployment "web" rollout to finish: 1 old replicas are pending termination...
Waiting for deployment "web" rollout to finish: 1 old replicas are pending termination...
deployment "web" successfully rolled out
red
```

ConfigMap `red` ga o'zgartirilgandan keyin ishlayotgan pod hali `green` (oldingi qiymat) ko'rsatdi; qayta ishga tushirilgan pod `red` ni oldi.

## Qachon qo'llamaslik kerak

- **Maxfiy qiymatlarni ConfigMap'ga** qo'ymang: ConfigMap uchun RBAC odatda yengilroq, qiymatlar log va diff'larda oddiy matn. Parol, token va kalit Secret'ga yoki tashqi menejerga.
- **Env orqali Secret** berishdan ehtiyot bo'ling: u jarayon muhitida, bolalar jarayonlarida, xato hisobotlarida ko'rinadi. Volume (tmpfs) yoki to'g'ridan-to'g'ri secret menejerdan o'qish yaxshiroq.
- **1 MiB dan katta** ma'lumot (katta model fayl, ma'lumot to'plami) ConfigMap'ga sig'maydi va etcd'ni og'irlashtiradi: image qatlami, object storage yoki PVC (66-70 darslar) ishlating.
- **`subPath` bilan** hot reload kutmang. Yangilanish kerak bo'lsa, katalogni to'liq ulang yoki pod'ni rollout bilan almashtiring.
- **Tez-tez o'zgaradigan holat** (hisoblagich, navbat, sessiya) ConfigMap'ga yozilmaydi: u sozlama uchun, runtime holat uchun emas. Ma'lumotlar bazasi yoki kesh kerak.
- **Dinamik feature flag** uchun ConfigMap yagona yo'l emas: 60 soniyalik kechikish va qayta o'qish mantiqi kerak. Maxsus flag servislari tezroq va kuzatiladi.

## Production'da

- Config'ni muhit bo'yicha ajrating (`dev`, `prod`), image esa bir xil bo'lsin: shu twelve-factor III qoidasining mohiyati. Kodga yoki image'ga prod parolini ham, prod manzilini ham kiritmang.
- Hot reload kerak bo'lmasa, `immutable: true` + versiyalangan nom + rolling update eng oldindan aytib bo'ladigan usul: har revision aniq bir config bilan bog'langan va rollback config'ni ham qaytaradi. Kustomize (77-dars) nomga hash qo'shib bergan.
- Reload kerak bo'lsa, ilova faylni qayta o'qishi yoki signalni qabul qilishi kerak. O'zgarishning pod'ga yetishini kuting (bir necha o'n soniya, daqiqagacha) va bu kechikishga bog'liq bo'lgan mantiqni qurmang.
- Secret'ni etcd'da shifrlang (encryption at rest yoki KMS), RBAC bilan `get/list` ni qattiq cheklang va audit log'da Secret o'qilishini kuzating. Git'da Secret'ni faqat shifrlangan shaklda saqlang (Sealed Secrets, SOPS) yoki tashqi menejer ishlating (Vault, bulut servislari).
- Muhim: yo'q kalit yoki yo'q ConfigMap pod'ni boshlamaydi (`CreateContainerConfigError`). Rollout paytida bu yangi pod'lar ishga tushmasligini bildiradi, eski pod'lar esa ishlashda davom etadi (53-dars). `optional: true` ni faqat haqiqatan ixtiyoriy config uchun qo'ying, aks holda xato jim yashirinadi.
- Config o'zgarishini ham kod kabi ko'rib chiqing: git'da saqlang, pull request orqali o'zgartiring, rollout natijasini kuzating. Qo'lda `kubectl edit cm` produksiyada eng keng tarqalgan "kim buni o'zgartirdi?" hodisasi manbai.

## Xulosa

- ConfigMap (maxfiy bo'lmagan) va Secret (maxfiy) konfiguratsiyani image'dan ajratadi: bitta image, muhitga qarab farqli sozlama (twelve-factor III).
- Env o'zgaruvchilar konteyner ishga tushganda bir marta o'qiladi va yangilanmaydi; katalog volume kechikish bilan yangilanadi (real k3s'da 61 soniya); `subPath` hech qachon yangilanmaydi.
- Deployment ConfigMap'ni kuzatmaydi: config o'zgarganda rollout uchun template o'zgarishi kerak (`rollout restart`, hash annotation yoki versiyalangan immutable nom).
- Secret'dagi base64 shifrlash emas; himoya RBAC, etcd'da encryption at rest va tashqi secret menejerlar hisobiga.
- `immutable: true` o'zgartirishni rad etadi, kubelet yukini kamaytiradi va versiyalangan nomlar bilan xavfsiz rollout beradi; yo'q kalitga havola pod'ni `CreateContainerConfigError` da to'xtatadi.
