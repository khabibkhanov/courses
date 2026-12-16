---
n: 115
slug: secret-management
title: "Secret management: Vault, External Secrets, SOPS"
summary: "Kubernetes Secret nima himoya qilmaydi: base64 shifr emas, etcd'da default holatda oddiy matn saqlanadi (k3s'ning kine bazasidan o'qib ko'rsatiladi), `kubectl apply` esa qiymatni `last-applied-configuration` annotatsiyasiga ham yozadi. Dars Secret'ni Git'dan tashqarida yoki shifrlangan holda saqlashning to'rt yo'lini ko'rib chiqadi: Vault (Kubernetes auth va dynamic secret), External Secrets Operator (`ExternalSecret`, `refreshInterval`), SOPS (kalitlar ochiq, qiymatlar shifrlangan, MAC) va Sealed Secrets (`kubeseal`, strict scope). Etcd encryption at rest (`EncryptionConfiguration`, provayderlar, KMS v2) hujjat bo'yicha ko'rsatiladi. Laboratoriyada: resourceNames bilan Secret RBAC'i, SOPS tuzilmasi modeli, rotatsiya paytida pod'da eski qiymat qancha turishi va Git'dagi oddiy matnli Secret'larni topuvchi funksiya."
duration: 60
sources:
  - id: vault
    note: "Kubernetes auth method (role, bound_service_account_names, ttl) va database secrets engine'ning dynamic credentials hamda lease tushunchasi"
  - id: external-secrets
    note: "ExternalSecret va SecretStore ajratilishi, `refreshInterval` va `refreshPolicy` (Periodic, OnChange)"
  - id: sops
    note: "age va KMS bilan shifrlash, `encrypted_regex`, `.sops.yaml` creation_rules, qiymatlar shifrlanadi va kalitlar ochiq qoladi"
  - id: sealed-secrets
    note: "`kubeseal`, controller sertifikati, strict, namespace-wide va cluster-wide scope"
  - id: k8s-secrets-good
    note: "Encryption at rest, list/watch ruxsati qiymatni ochishi, Secrets Store CSI Driver, qiymatni o'qilgandan keyin himoyalash"
quiz:
  - q: "k3s klasterida `kubectl apply` bilan `stringData.password: s3cr3t-l115` bo'lgan Secret yaratildi. Kine (SQLite) bazasidagi `/registry/secrets/l115/db` yozuvi baytlarida nima topiladi?"
    options:
      - "Faqat base64 satr `czNjcjN0LWwxMTU=`, chunki API shunday qaytaradi"
      - "Oddiy matn `s3cr3t-l115`, chunki encryption at rest yoqilmagan; u hatto `last-applied-configuration` annotatsiyasida ham ikkinchi marta bor"
      - "Hech narsa topilmaydi: kubelet qiymatni faqat tmpfs'da saqlaydi"
      - "AES-CBC bilan shifrlangan bayt'lar, chunki Secret maxsus tur"
    answer: 1
    explain: "Default `identity` provayder qiymatni shifrlamaydi. base64 faqat API'dagi JSON/YAML ko'rinishi, saqlashda esa xom bayt'lar yoziladi. `kubectl apply` qiymatni annotatsiyaga ham ko'chiradi, shuning uchun `stringData`ni `apply` bilan emas, tashqi menejer yoki `create secret` orqali bering. tmpfs faqat pod'ga yetkazish usuli."
  - q: "Monitoring ServiceAccount'iga namespace'dagi Secret'lar uchun faqat `list` ruxsati berildi, `get` yo'q. Xavfsizlik nuqtai nazaridan bu nimani anglatadi?"
    options:
      - "Hech narsa: `list` faqat nomlarni qaytaradi, qiymatlarni emas"
      - "U Secret'larni o'qiy olmaydi, chunki o'qish `get` bilan bog'liq"
      - "`list` javobi barcha Secret obyektlarini to'liq qaytaradi, ya'ni `data` ham: amalda bu o'qish ruxsati"
      - "`list` faqat `kubectl get secrets -A` uchun ishlaydi, API orqali emas"
    answer: 2
    explain: "Kubernetes hujjati `list` va `watch` Secret mazmunini ochishini alohida ogohlantiradi. RBAC verb'larni alohida tekshiradi (laboratoriyada `get` rad etiladi), lekin `list` javobining o'zida qiymatlar bor. Qiymatni cheklash uchun `resourceNames` bilan `get` bering."
  - q: "`ExternalSecret`da `refreshInterval: 1h`. Vault'da parol 10:05 da almashtirildi, oxirgi sinxronlash 10:00 da bo'lgan edi. Ilova pod'i parolni env orqali oladi. Nima bo'ladi?"
    options:
      - "Pod 10:05 da yangi parolni ko'radi, chunki ESO Vault'ni kuzatib turadi"
      - "Secret 11:00 da yangilanadi va env ham avtomatik yangilanadi"
      - "Parol hech qachon yangilanmaydi, chunki `refreshInterval` faqat yaratishda ishlaydi"
      - "Secret 11:00 da yangilanadi (interval bo'yicha), env o'zgarmaydi: yangi qiymat uchun pod qayta ishga tushishi kerak"
    answer: 3
    explain: "ESO davriy ravishda (`refreshPolicy: Periodic`) qiymatni solishtiradi, shuning uchun eskirgan oyna interval bilan chegaralanadi. Env jarayon boshlanganda bir marta o'qiladi, volume esa kubelet sinxronlashidan keyin yangilanadi (laboratoriyada 1 daqiqa chamasi). Tezroq yangilash uchun qisqa interval va volume, yoki qayta ishga tushirish kerak."
  - q: "Jamoa SOPS bilan `secret.enc.yaml`ni Git'ga qo'ymoqchi. Fayldagi `metadata.name` ochiq turishi xavflimi va nega `encrypted_regex: ^(data|stringData)$` ishlatiladi?"
    options:
      - "Xavfli: SOPS har qanday kalitni shifrlashi shart, aks holda MAC buziladi"
      - "Xavfli emas, lekin regex'siz SOPS umuman ishlamaydi"
      - "Xavfsiz, `metadata` ni shifrlash shart emas; regex faqat maxfiy qiymatlarni shifrlab, fayl tuzilishi va diff'lar o'qiladigan qoladi"
      - "Xavfsiz, chunki SOPS kalit nomlarini faqat klasterga yuklaganda ochadi"
    answer: 2
    explain: "SOPS default'da hamma qiymatni shifrlaydi, kalitlarni ochiq qoldiradi; `encrypted_regex` bilan faqat tanlangan bo'limlar shifrlanadi, shunda `kubectl` manifest tuzilishi va code review o'qiladi. MAC esa butun fayl butunligini tekshiradi (laboratoriyada namespace o'zgartirilsa decrypt xato beradi), regex'ga bog'liq emas."
  - q: "Sealed Secrets'da `kubeseal` bilan `prod` namespace uchun yopilgan `SealedSecret` YAML'i `dev` namespace'ga ko'chirildi. Default scope'da nima bo'ladi?"
    options:
      - "Controller ochmaydi (decryption error): strict scope'da name va namespace shifrlangan ma'lumotning bir qismi"
      - "Controller uni `dev`da ochadi, chunki sertifikat butun klaster uchun bitta"
      - "Controller uni ochadi, lekin `prod` kalitini o'chiradi"
      - "Kubernetes API uni `SealedSecret` sifatida rad etadi"
    answer: 0
    explain: "Sealed Secrets hujjati: `strict` (default) scope'da secret aynan shu name va namespace bilan yopilgan bo'lishi kerak, bu atributlar shifrlangan ma'lumot ichiga kiradi. Boshqa namespace'ga ko'chirib, o'sha Secret'ni o'qib bo'lmaydi. `cluster-wide` esa ataylab bu cheklovni olib tashlaydi."
  - q: "Vault database secrets engine'dan `database/creds/my-role` bilan olingan PostgreSQL login `lease_duration 1h`. Nima uchun bu statik parol'dan xavfsizroq?"
    options:
      - "Chunki parol Vault'da AES bilan shifrlangan"
      - "Chunki Vault parolni Git'da saqlaydi"
      - "Chunki parol pod'ga env orqali emas, ssh orqali beriladi"
      - "Chunki har so'rovga alohida login yaratiladi, u lease tugaganda yoki bekor qilinganda bazadan o'chadi: sizib chiqqan parol oynasi qisqa va kimga tegishliligi ma'lum"
    answer: 3
    explain: "Dynamic secret mantig'i: qisqa muddatli, har mijozga alohida credential. Sizib chiqishi bo'lsa lease tugashi yoki revoke bilan yaroqsiz bo'ladi va audit'da kim olgani ko'rinadi. Shifrlash yoki yetkazish usuli bu xususiyatni bermaydi."
  - q: "Klasterda encryption at rest `aescbc` bilan yoqildi (kalit `EncryptionConfiguration` faylida, API server hostida). Qaysi hujum endi to'xtatiladi va qaysi biri yo'q?"
    options:
      - "Etcd zaxira nusxasi o'g'irlansa o'qib bo'lmaydi; lekin control plane hostiga kirgan odam kalit faylini o'qiy oladi"
      - "Hech qaysi: aescbc faqat nom, baribir identity"
      - "Control plane hostiga kirgan odam ham o'qiy olmaydi, chunki kalit xotirada"
      - "Etcd o'g'irlanishi va host buzilishi ikkalasi ham to'xtatiladi"
    answer: 0
    explain: "Hujjat: lokal kalit etcd buzilishidan himoya qiladi, lekin host buzilishidan emas, chunki kalit hostdagi faylda. KMS provayderi (envelope encryption, KEK klaster tashqarisida) buni yaxshilaydi: hujumchi etcd'ni ham, KMS'ni ham egallashi kerak."
task:
  title: "Git'dagi oddiy matnli Secret'larni topish"
  prompt: |
    `findLeaks(manifests)` funksiyasini yozing: ko'p hujjatli YAML matnini oladi va Git'ga oddiy matn holida tushib qolgan Secret'larning `Secret/<nom>` ro'yxatini qaytaradi.

    Qoidalar:

    - Faqat `kind: Secret` tekshiriladi (`ConfigMap`, `SealedSecret`, `ExternalSecret` oddiy matnli Secret emas).
    - Secret'da `data` yoki `stringData` ichida kamida bitta kalit bo'lsa u "qiymatli" hisoblanadi. `data` (base64) ham oddiy matn: uni `base64 -d` ochadi.
    - Agar hujjatda yuqori darajadagi `sops` kaliti bo'lsa, qiymatlar shifrlangan: bunday Secret'ni qaytarmang.

    Starter har qanday Secret'ni qaytaradi. Testlar oddiy, SOPS bilan shifrlangan, qiymatsiz va aralash hujjatlarni tekshiradi.
  lang: ts
  starter: |
    // Repo'dagi manifestlar ichidan oddiy matnli Secret'larni topadi: "Secret/nom" ro'yxatini qaytaradi.
    function findLeaks(manifests: string): string[] {
      const leaks: string[] = [];
      for (const doc of ops.yaml.parseAll(manifests) as any[]) {
        // TODO: faqat qiymati bor Secret'lar; SOPS bilan shifrlangan (`sops` kaliti) hujjat oddiy matn emas
        if (doc?.kind === "Secret") leaks.push(`Secret/${doc.metadata.name}`);
      }
      return leaks;
    }

    const repo = `apiVersion: v1
    kind: Secret
    metadata: { name: db }
    stringData: { password: s3cr3t }
    ---
    apiVersion: v1
    kind: ConfigMap
    metadata: { name: cfg }
    data: { mode: blue }`;
    console.log(findLeaks(repo));
  solution: |
    function findLeaks(manifests: string): string[] {
      const leaks: string[] = [];
      for (const doc of ops.yaml.parseAll(manifests) as any[]) {
        if (doc?.kind !== "Secret" || doc.sops) continue;
        const values = { ...(doc.data ?? {}), ...(doc.stringData ?? {}) };
        if (Object.keys(values).length > 0) leaks.push(`Secret/${doc.metadata.name}`);
      }
      return leaks;
    }

    const repo = `apiVersion: v1
    kind: Secret
    metadata: { name: db }
    stringData: { password: s3cr3t }
    ---
    apiVersion: v1
    kind: ConfigMap
    metadata: { name: cfg }
    data: { mode: blue }`;
    console.log(findLeaks(repo));
  solutionNotes: |
    - `ops.yaml.parseAll` ko'p hujjatli faylni massivga ajratadi. Hujjat `null` bo'lishi mumkin (bo'sh blok), shuning uchun `doc?.kind`.
    - Shart ikki qismdan iborat: tur `Secret` va `sops` kaliti yo'q. SOPS qiymatlarni `ENC[...]` ga aylantiradi va `sops` bloki qo'shadi, shuning uchun uning mavjudligi shifrlanganlik belgisi.
    - `data` va `stringData` ni birlashtirib, kalit sonini tekshirish ikkala shaklni ham qamraydi. Bo'sh Secret (masalan, to'ldirilishi kutilayotgan placeholder) oddiy matn emas.
    - Bu CI'dagi haqiqiy tekshiruvlarning (gitleaks, pre-commit) soddalashtirilgan ko'rinishi: ular shakldan tashqari yuqori entropiyali satrlarni ham qidiradi.
  checklist:
    - "Faqat `kind: Secret` hujjatlari tekshiriladi"
    - "`data` va `stringData` ikkalasi ham qiymat manbai"
    - "`sops` kaliti bor hujjat qaytarilmaydi"
    - "Bo'sh Secret va boshqa turlar (SealedSecret, ConfigMap) qaytarilmaydi"
---

## Muammo

`ingest-api` va `worker` PostgreSQL'ga parol bilan ulanadi. Birinchi versiyada parol `deployment.yaml` ichida `env.value` sifatida turardi. Keyin jamoa uni `Secret` obyektiga ko'chirdi va `secret.yaml`ni Git'ga qo'ydi: "base64 bor-ku, shifrlangan". Uch oydan keyin amaliyotchi ketdi. Parolni almashtirish kerak, lekin hech kim qaysi servis uni qayerda ishlatayotganini aniq bilmaydi. Git tarixida eski parol bor. CI log'larida `kubectl get secret -o yaml` chiqishi qolgan. Etcd zaxira nusxasi esa umumiy bucket'da yotibdi.

Bu holatda bir nechta alohida muammo aralashgan: Secret'ning **saqlanishi** (Git, etcd, zaxira), **kimga ko'rinishi** (RBAC, 116-dars), **yetkazilishi** (env yoki volume) va **almashtirilishi** (rotatsiya). Kubernetes `Secret` obyekti ulardan faqat bittasiga javob beradi: qiymatni API orqali pod'ga yetkazish. Qolganini tashqi asboblar hal qiladi, va ularni tanlash uchun avval `Secret` aslida nimani himoya qilmasligini ko'rish kerak.

## Asosiy g'oya

### Secret nimani himoya qilmaydi

61-darsda `Secret` ConfigMap'dan nimasi bilan farq qilishi ko'rilgan edi. Endi uni hujumchi nuqtai nazaridan ko'ramiz: qiymat qayerda oddiy matn bo'lib turadi?

1. **API javobida**: `data` base64. Bu kodlash, shifrlash emas.
2. **etcd'da**: default holatda API server resurslarni shifrlamasdan saqlaydi. Hujjat buni to'g'ridan-to'g'ri aytadi: `identity` provayder hech qanday konfidentsiallik bermaydi.
3. **`kubectl apply` izida**: `stringData` bilan `apply` qilsangiz, qiymat `kubectl.kubernetes.io/last-applied-configuration` annotatsiyasiga ham ko'chadi.
4. **Git va CI'da**: manifest fayl, `helm template` chiqishi, pipeline log'i.
5. **Pod'da**: env o'zgaruvchi `/proc/<pid>/environ` da, volume esa tmpfs'da (node diskiga yozilmaydi).
6. **`list` ruxsati bilan**: Kubernetes hujjati ogohlantiradi: Secret'larga `list` yoki `watch` ruxsati qiymatlarni ham ochadi. Shuningdek, Secret ishlatadigan pod yarata oladigan foydalanuvchi pod orqali qiymatni ko'ra oladi.

Shuning uchun "Secret'ni xavfsiz qilish" ikki yo'nalishga bo'linadi: qiymat Git'dan va etcd'dan tashqarida (yoki shifrlangan) turishi, va unga kirish minimal bo'lishi.

### To'rt yondashuv

| Yondashuv | Oddiy matn qayerda | Rotatsiya | Qo'shimcha komponent | Qachon mos |
|---|---|---|---|---|
| Vault (yoki bulut secret menejeri) | Faqat Vault'da, pod'ga tushganda | Dynamic secret, lease, TTL | Vault klasteri, auth sozlash | Ko'p servis, audit, qisqa muddatli credential kerak |
| External Secrets Operator (ESO) | Tashqi store'da; klasterda `Secret` sifatida (etcd'da) | `refreshInterval` bo'yicha sinxronlash | ESO controller, `SecretStore` | Store allaqachon bor (Vault, AWS, GCP), ilovani o'zgartirmaslik kerak |
| SOPS | Faqat shifrlangan fayl Git'da; deploy paytida ochiladi | Qo'lda: yangi qiymat, qayta shifrlash, commit | CLI va kalit (age, KMS); ochuvchi qadam | Kichik jamoa, GitOps, tashqi servis kerak emas |
| Sealed Secrets | Git'da `SealedSecret` (shifrlangan), klasterda `Secret` | Qo'lda: qayta yopish | Controller, `kubeseal` | Klaster ichida yopiq, tashqi infratuzilmasiz |

Jadvaldagi muhim nuqta: ESO, SOPS (operator bilan) va Sealed Secrets oxirida baribir Kubernetes `Secret` obyektini yaratadi, ya'ni qiymat etcd'ga tushadi. Ular **Git va manba** muammosini hal qiladi. Etcd uchun alohida himoya (encryption at rest) kerak. Vault'ning ham klaster ichiga yetkazish usullari bor: Vault Agent sidecar (qiymatni pod ichidagi fayl sifatida yozadi), Vault Secrets Operator (`Secret`ga sinxronlaydi) yoki Secrets Store CSI Driver (kubelet qiymatni olib, volume qilib ulaydi; Kubernetes hujjati uni alohida tavsiya qiladi). Birinchi va uchinchi usul `Secret` obyektini yaratmaydi.

## Chuqurroq: har yondashuvning ichki tuzilishi

### Etcd encryption at rest

API server `--encryption-provider-config` argumenti bilan `EncryptionConfiguration` faylini oladi. Bu argument berilmagan bo'lsa (yoki birinchi provayder `identity` bo'lsa), shifrlash yo'q. Namuna (hujjatdan qisqartirilgan, kalit to'qilgan):

```yaml
apiVersion: apiserver.config.k8s.io/v1
kind: EncryptionConfiguration
resources:
  - resources: ["secrets"]
    providers:
      - aescbc:
          keys:
            - name: key1
              secret: <32 bayt, base64>
      - identity: {}
```

Qoidalar: ro'yxatdagi **birinchi** provayder yozishda ishlatiladi, o'qishda esa mos keladigan har bir provayder navbat bilan sinab ko'riladi. Shuning uchun `identity: {}` oxirga qo'yiladi: eski, shifrlanmagan yozuvlar o'qilishda davom etadi. Yozuvlar faqat qayta yozilganda shifrlanadi, ya'ni yoqqandan keyin mavjud Secret'larni "qayta yozish" kerak (`kubectl get secrets -A -o json | kubectl replace -f -` hujjatdagi usul). Kalitni yo'qotsangiz yoki noto'g'ri almashtirsangiz, o'sha resursni API orqali o'qib bo'lmaydi.

Provayderlar (Kubernetes hujjati bo'yicha):

| Provayder | Tavsif | Eslatma |
|---|---|---|
| `identity` | shifrlamaydi | default |
| `aescbc` | AES-CBC | hujjat padding oracle zaifligi tufayli tavsiya etmaydi; kalit hostda |
| `aesgcm` | AES-GCM | har 200 000 yozuvda kalit almashishi kerak; avtomatik rotatsiyasiz tavsiya etilmaydi |
| `secretbox` | XSalsa20 va Poly1305 | kuchli, tez; kalit hostda |
| `kms` v2 | envelope encryption, KEK klaster tashqarisida | eng kuchli; 1.29 dan stable |

Lokal kalit (`aescbc`, `secretbox`) etcd zaxira nusxasi o'g'irlanishidan himoya qiladi, lekin API server hostiga kirgan hujumchi kalit faylini o'qiydi. KMS (envelope encryption) holatida hujumchi etcd'ni ham, KMS'ni ham egallashi kerak. k3s'da bu `k3s server --secrets-encryption` bayrog'i bilan yoqiladi, `k3s secrets-encrypt` buyrug'i holatni ko'rsatadi va kalitlarni aylantiradi (provayder `aescbc` yoki `secretbox`).

### Vault: auth, policy, lease

Vault ilovaga "parol beradigan ombor" emas, balki identifikatsiya + siyosat + lease tizimi. Kubernetes bilan ishlash tartibi:

1. Pod o'z ServiceAccount token'ini (116-dars) Vault'ga ko'rsatadi.
2. Vault tokenni Kubernetes API orqali tekshiradi (`auth/kubernetes`). `role` qaysi ServiceAccount nomi va namespace'ga ruxsat berilishini (`bound_service_account_names`, `bound_service_account_namespaces`), qaysi `policies` va `ttl` berilishini belgilaydi.
3. Vault qisqa muddatli o'z tokenini qaytaradi. Policy shu token bilan faqat kerakli yo'llarni o'qishga ruxsat beradi.
4. **Dynamic secret**: masalan PostgreSQL uchun `database/creds/<role>` so'ralganda Vault bazada yangi login yaratadi va `lease_duration` bilan qaytaradi (hujjatdagi `default_ttl` va `max_ttl` sozlanadi). Lease tugasa yoki bekor qilinsa, login bazadan o'chadi.

Natija: sizib chiqqan parolning amal qilish oynasi lease bilan cheklanadi va har bir credential bitta mijozga tegishli, shuning uchun audit log kim olganini ko'rsatadi. Narxi: Vault o'zi muhim komponent (HA, unseal, zaxira) va uning ishlamasligi hamma servisni to'xtatishi mumkin. Shuning uchun Vault joriy qilish alohida loyiha.

### External Secrets Operator

ESO ikki ishni ajratadi: **qayerdan** (`SecretStore` yoki klaster darajasidagi `ClusterSecretStore`: provayder va unga kirish credential'i) va **nimani** (`ExternalSecret`: qaysi kalitni qaysi `Secret`ga). Namuna (ESO hujjati bo'yicha, o'rnatilmagan):

```yaml
apiVersion: external-secrets.io/v1
kind: ExternalSecret
metadata: { name: db, namespace: prod }
spec:
  refreshInterval: 1h
  secretStoreRef: { name: vault-backend, kind: SecretStore }
  target: { name: db }
  data:
    - secretKey: password
      remoteRef: { key: kv/ingest/db, property: password }
```

Controller `prod` namespace'ida `db` nomli `Secret` yaratadi va `refreshPolicy` (default `Periodic`) bo'yicha yangilab turadi: `refreshInterval` noldan katta bo'lsa shu oraliqda, nol bo'lsa faqat bir marta; `OnChange` esa faqat `ExternalSecret` o'zgarganda. Demak ESO'da rotatsiya kechikishi **interval + kubelet yangilash vaqti** ga teng, va env orqali berilgan qiymat pod qayta ishga tushmaguncha eski qoladi (pastdagi laboratoriya).

### SOPS va Sealed Secrets: Git uchun

**SOPS** faylni qiymat darajasida shifrlaydi: kalitlar (`password`, `metadata.name`) ochiq qoladi, qiymatlar `ENC[...]` bo'ladi, fayl oxiriga `sops` bloki (shifrlangan data key, MAC, ishlatilgan kalitlar) qo'shiladi. Kalit sifatida age, AWS/GCP KMS, Azure Key Vault yoki PGP ishlatiladi. `encrypted_regex: ^(data|stringData)$` faqat Secret ma'lumotini shifrlaydi, shunda `metadata` va `kind` o'qiladi, diff va review ishlaydi. MAC butun fayl butunligini tekshiradi: ochuvchi qadam tomonidan o'zgartirilgan fayl rad etiladi. Buyruqlar: `sops encrypt --encrypted-regex '^(data|stringData)$' secret.yaml` va `sops decrypt secret.enc.yaml`. Ochish qaerda bo'lishi sizning tanlovingiz: CI'da `sops decrypt | kubectl apply -f -`, yoki GitOps asbobining SOPS integratsiyasi (80-dars).

**Sealed Secrets** boshqacha: shifrlash kaliti klaster ichidagi controller'da. `kubeseal` controller'ning ochiq sertifikati bilan Secret'ni `SealedSecret`ga aylantiradi; faqat shu klasterdagi controller uni ocha oladi. Default scope `strict`: name va namespace shifrlangan ma'lumotning bir qismi, shuning uchun `SealedSecret`ni boshqa namespace'ga ko'chirib bo'lmaydi. `namespace-wide` namespace ichida nomni o'zgartirishga, `cluster-wide` esa har qanday namespace va nomga ruxsat beradi. Hujjat bo'yicha controller sertifikati har 30 kunda yangilanadi, shuning uchun oflayn sertifikatni davriy yangilab turing. Eng muhim operatsion qoida: controller'ning shaxsiy kalitini zaxiralang, aks holda klaster yo'qolsa Git'dagi `SealedSecret`lar ochilmaydi.

## Misol: laboratoriya

Birinchi tajriba: RBAC (116-dars) Secret'ga kirishni qanchalik aniq cheklay oladi. `worker` uchun `resourceNames: ["db"]` bilan faqat `get`, `monitor` uchun esa `list`. Model faqat verb va nom bo'yicha qaror chiqaradi.

```ops run
const objs = `apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: { name: db-secret-reader, namespace: prod }
rules:
- apiGroups: [""]
  resources: ["secrets"]
  resourceNames: ["db"]
  verbs: ["get"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: { name: secret-lister, namespace: prod }
rules:
- apiGroups: [""]
  resources: ["secrets"]
  verbs: ["list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: { name: worker-db, namespace: prod }
subjects: [{ kind: ServiceAccount, name: worker, namespace: prod }]
roleRef: { kind: Role, name: db-secret-reader, apiGroup: rbac.authorization.k8s.io }
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: { name: monitor-list, namespace: prod }
subjects: [{ kind: ServiceAccount, name: monitor, namespace: prod }]
roleRef: { kind: Role, name: secret-lister, apiGroup: rbac.authorization.k8s.io }`;
const worker = { serviceAccount: "prod:worker" };
const monitor = { serviceAccount: "prod:monitor" };
const show = (who: string, r: any) => console.log(who.padEnd(26), r.allowed ? "RUXSAT" : "RAD   ", r.reason.slice(0, 64));
show("worker get secret db", ops.rbac.authorize(worker, { verb: "get", resource: "secrets", name: "db", namespace: "prod" }, objs));
show("worker get secret redis", ops.rbac.authorize(worker, { verb: "get", resource: "secrets", name: "redis", namespace: "prod" }, objs));
show("worker list secrets", ops.rbac.authorize(worker, { verb: "list", resource: "secrets", namespace: "prod" }, objs));
show("monitor list secrets", ops.rbac.authorize(monitor, { verb: "list", resource: "secrets", namespace: "prod" }, objs));
show("monitor get secret db", ops.rbac.authorize(monitor, { verb: "get", resource: "secrets", name: "db", namespace: "prod" }, objs));
```

```text
worker get secret db       RUXSAT RBAC: allowed by RoleBinding "worker-db/prod" of Role "db-secret
worker get secret redis    RAD    secrets "redis" is forbidden: User "system:serviceaccount:prod:w
worker list secrets        RAD    User "system:serviceaccount:prod:worker" cannot list resource "s
monitor list secrets       RUXSAT RBAC: allowed by RoleBinding "monitor-list/prod" of Role "secret
monitor get secret db      RAD    secrets "db" is forbidden: User "system:serviceaccount:prod:moni
```

`worker` faqat `db` ni `get` qila oladi, `redis` yoki `list` rad etiladi: shu eng tor shakl. `monitor` uchun `get db` rad etilgan, lekin `list` ruxsat etilgan. Model verb'larni alohida tekshiradi, real API'da esa `list` javobi barcha Secret'larning `data` maydonini ham qaytaradi (hujjat ogohlantirishi), shuning uchun `monitor` amalda `db` ni ham o'qiy oladi. Model buni ko'rsatmaydi: u qaror chiqaradi, javob mazmunini emas.

Ikkinchi tajriba: SOPS tuzilmasi. Haqiqiy SOPS age yoki KMS bilan kuchli shifrlashdan foydalanadi. Bu yerda sha256 asosidagi o'yinchoq oqim shifri ishlatiladi (kriptografik jihatdan xavfsiz emas), lekin asosiy xossalar saqlanadi: kalitlar ochiq, qiymatlar shifrlangan, MAC butun fayl uchun.

```ops run
// O'quv modeli: SOPS g'oyasi (kalitlar ochiq, qiymatlar shifrlangan, MAC bilan butunlik).
// Shifr sha256 asosidagi oddiy oqim: haqiqiy kriptografiya EMAS, faqat tuzilmani ko'rsatadi.
const stream = (key: string, path: string, n: number) => {
  let hex = "", i = 0;
  while (hex.length < n * 2) hex += ops.sha256(`${key}|${path}|${i++}`);
  return hex.slice(0, n * 2);
};
const xor = (a: string, b: string) => { let o = ""; for (let i = 0; i < a.length; i += 2) o += (parseInt(a.slice(i, i + 2), 16) ^ parseInt(b.slice(i, i + 2), 16)).toString(16).padStart(2, "0"); return o; };
const toHex = (s: string) => [...s].map((c) => c.charCodeAt(0).toString(16).padStart(2, "0")).join("");
const fromHex = (h: string) => h.match(/../g)!.map((x) => String.fromCharCode(parseInt(x, 16))).join("");
function encrypt(doc: any, key: string, re: RegExp) {
  const out: any = {}; const macs: string[] = [];
  const walk = (src: any, dst: any, path: string, hit: boolean) => {
    for (const [k, v] of Object.entries<any>(src)) {
      const p = `${path}/${k}`, h = hit || re.test(k);
      if (v && typeof v === "object") { dst[k] = {}; walk(v, dst[k], p, h); }
      else if (h) { const pt = toHex(String(v)); dst[k] = "ENC[" + xor(pt, stream(key, p, pt.length / 2)) + "]"; macs.push(p + "=" + v); }
      else { dst[k] = v; macs.push(p + "=" + v); }
    }
  };
  walk(doc, out, "", false);
  out.sops = { mac: ops.short(ops.sha256(key + macs.join("\n"))), encrypted_regex: re.source };
  return out;
}
function decrypt(doc: any, key: string) {
  const macs: string[] = [];
  const walk = (src: any, path: string): any => Object.fromEntries(Object.entries<any>(src).filter(([k]) => path !== "" || k !== "sops").map(([k, v]) => {
    const p = `${path}/${k}`;
    if (v && typeof v === "object") return [k, walk(v, p)];
    if (typeof v === "string" && v.startsWith("ENC[")) { const ct = v.slice(4, -1); const pt = fromHex(xor(ct, stream(key, p, ct.length / 2))); macs.push(p + "=" + pt); return [k, pt]; }
    macs.push(p + "=" + v);
    return [k, v];
  }));
  const res = walk(doc, "");
  if (ops.short(ops.sha256(key + macs.join("\n"))) !== doc.sops.mac) throw new Error("MAC mos kelmadi: kalit noto'g'ri yoki fayl o'zgartirilgan");
  return res;
}
const secret = { apiVersion: "v1", kind: "Secret", metadata: { name: "db", namespace: "prod" }, stringData: { password: "s3cr3t-prod", user: "ingest" } };
const enc = encrypt(secret, "age-kalit-A", /^(data|stringData)$/);
console.log(ops.yaml.stringify(enc));
console.log("to'g'ri kalit:", decrypt(enc, "age-kalit-A").stringData.password);
try { decrypt(enc, "age-kalit-B"); } catch (e: any) { console.log("noto'g'ri kalit:", e.message); }
const tampered = JSON.parse(JSON.stringify(enc)); tampered.metadata.namespace = "dev";
try { decrypt(tampered, "age-kalit-A"); } catch (e: any) { console.log("namespace almashtirildi:", e.message); }
```

```text
apiVersion: v1
kind: Secret
metadata:
  name: db
  namespace: prod
stringData:
  password: ENC[4e3fcd44fbbb7094c156a5]
  user: ENC[c1c0af539b9f]
sops:
  mac: e609af427e4b
  encrypted_regex: ^(data|stringData)$

to'g'ri kalit: s3cr3t-prod
noto'g'ri kalit: MAC mos kelmadi: kalit noto'g'ri yoki fayl o'zgartirilgan
namespace almashtirildi: MAC mos kelmadi: kalit noto'g'ri yoki fayl o'zgartirilgan
```

`metadata` va `kind` ochiq: `git diff` va review ishlaydi. `stringData` qiymatlari `ENC[...]`. Shifrlangan qiymat uzunligi ochiq qiymat uzunligini ko'rsatadi (`password` uzunroq): o'yinchoq shifrda ham, real oqim shifrlarida ham shunday, shuning uchun juda qisqa yoki uzunligi sirli qiymatlarni to'ldirish (padding) haqida o'ylang. Noto'g'ri kalit ham, `namespace`ni `dev`ga almashtirish ham MAC'da ushlanadi: SOPS fayli o'zgartirilgan bo'lsa jimgina ochilmaydi.

Uchinchi tajriba: rotatsiya. Tashqi store'da parol 100-soniyada almashdi. ESO uni keyingi sinxronlashda `Secret`ga yozadi. Pod'da qiymat qachon yangilanadi? Uchta `refreshInterval` bilan (kubelet va Secret volume xatti-harakati modelda, 61-darsdagi kabi).

```ops run
// Tashqi store'da parol 100-soniyada almashdi. External Secrets Operator Secret'ni refreshInterval
// bo'yicha yangilaydi (modelda: har interval oxirida). Pod'da qiymat qachon o'zgaradi?
function run(refresh: number) {
  const c = new ops.k8s.Cluster({ seed: 5 });
  const secret = (v: string) => `apiVersion: v1
kind: Secret
metadata: { name: db }
stringData: { password: ${v} }`;
  c.apply(secret("eski"));
  c.apply(`apiVersion: v1
kind: Pod
metadata: { name: app }
spec:
  containers:
  - name: a
    image: nginx:1.27
    env: [{ name: DB_PASSWORD, valueFrom: { secretKeyRef: { name: db, key: password } } }]
    volumeMounts: [{ name: s, mountPath: /etc/db }]
  volumes: [{ name: s, secret: { secretName: db } }]`);
  c.run(20);
  const changeAt = 100, sync = Math.ceil(changeAt / refresh) * refresh;
  c.run(sync - c.now);
  c.apply(secret("yangi"));
  const t0 = c.now;
  c.runUntil(() => c.readFile("app", "/etc/db/password") === "yangi", 600);
  return { refresh: ops.dur(refresh), secret_yangilandi: ops.dur(t0), volume_yangilandi: ops.dur(c.now), eskirgan_oyna: ops.dur(c.now - changeAt), env: c.env("app").DB_PASSWORD };
}
ops.table([run(30), run(300), run(3600)]);
```

```text
 refresh | secret_yangilandi | volume_yangilandi | eskirgan_oyna | env
---------+-------------------+-------------------+---------------+------
 30s     | 2m                | 3m1s              | 1m21s         | eski
 5m      | 5m                | 6m1s              | 4m21s         | eski
 1h      | 1h                | 1h1m              | 59m21s        | eski
```

Eskirgan oyna (parol almashgan paytdan pod'dagi fayl yangilanguncha) interval bilan deyarli birga o'sadi: 30 soniyalik intervalda 1 daqiqa 21 soniya, 1 soatlikda 59 daqiqa 21 soniya. Har qatorda `Secret` yangilangandan keyin volume'ga yana 1 daqiqa chamasi (kubelet sinxronlashi) o'tadi. Env ustuni hamma qatorda `eski`: env qiymati jarayon boshlanganda o'qiladi. Sizib chiqqan parolni almashtirsangiz, eski parol bu oynada hali ishlaydi, shuning uchun avval yangi parolni qabul qiluvchi tomonda (baza) ikkala parolni birga qabul qilishni yoqing, keyin ilovani yangilang. Rotatsiya shu tartib bilan xavfsiz o'tadi (Vault dynamic secret'da buni lease avtomatik qiladi).

### Mashq: Git'dagi oddiy matnli Secret'larni topish

CI'da (37-dars) repoga oddiy matnli Secret tushmasligini tekshirish mumkin. Funksiya manifestlardan `Secret/<nom>` ro'yxatini qaytarsin: faqat `kind: Secret`, `data` yoki `stringData` da qiymati bor va `sops` bloki yo'q hujjatlar.

```ops run
// Repo'dagi manifestlar ichidan oddiy matnli Secret'larni topadi: "Secret/nom" ro'yxatini qaytaradi.
function findLeaks(manifests: string): string[] {
  const leaks: string[] = [];
  for (const doc of ops.yaml.parseAll(manifests) as any[]) {
    // TODO: faqat qiymati bor Secret'lar; SOPS bilan shifrlangan (`sops` kaliti) hujjat oddiy matn emas
    if (doc?.kind === "Secret") leaks.push(`Secret/${doc.metadata.name}`);
  }
  return leaks;
}

const repo = `apiVersion: v1
kind: Secret
metadata: { name: db }
stringData: { password: s3cr3t }
---
apiVersion: v1
kind: ConfigMap
metadata: { name: cfg }
data: { mode: blue }`;
console.log(findLeaks(repo));
```

```ops test
const r = (s: string) => findLeaks(s).join(",");
check("oddiy Secret topiladi", () => r("kind: Secret\nmetadata: { name: db }\nstringData: { p: x }") === "Secret/db");
check("ConfigMap topilmaydi", () => r("kind: ConfigMap\nmetadata: { name: c }\ndata: { a: b }") === "");
check("SOPS bilan shifrlangan Secret topilmaydi", () => r("kind: Secret\nmetadata: { name: db }\nstringData: { p: 'ENC[abc]' }\nsops: { mac: x }") === "");
check("qiymatsiz Secret topilmaydi", () => r("kind: Secret\nmetadata: { name: empty }\ntype: Opaque") === "");
check("data (base64) ham oddiy matn hisoblanadi", () => r("kind: Secret\nmetadata: { name: b }\ndata: { p: czNjcjN0 }") === "Secret/b");
check("ko'p hujjatli faylda faqat xavfli Secret'lar", () => r("kind: Secret\nmetadata: { name: a }\ndata: { p: eA== }\n---\nkind: SealedSecret\nmetadata: { name: s }\nspec: { encryptedData: { p: AgB } }\n---\nkind: Secret\nmetadata: { name: c }\nstringData: { q: y }") === "Secret/a,Secret/c");
```

## Misol: real klasterda (k3s 1.37)

Ta'lim maqsadida va faqat o'z klasteringizda. Boshqa odamning klasteridagi Secret'larni o'qish yoki etcd'ga ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: AppSec kursining 9-darsi. Quyida hammasi bitta o'quv klasterida va o'zim yaratgan namespace'da bajarilgan (`l115`).

Namespace `l115`, Secret `db` (`stringData.password: s3cr3t-l115`) va `reader` pod'i (busybox): parol ham env, ham volume orqali berilgan. Avval API nimani qaytaradi:

```bash
kubectl get secret db -n l115 -o jsonpath='{.data.password}{"\n"}'
kubectl get secret db -n l115 -o jsonpath='{.data.password}' | base64 -d
kubectl get secret db -n l115 -o jsonpath='{.metadata.annotations}'
```

```text
czNjcjN0LWwxMTU=
s3cr3t-l115
{"kubectl.kubernetes.io/last-applied-configuration":"{\"apiVersion\":\"v1\",\"kind\":\"Secret\",\"metadata\":{\"annotations\":{},\"name\":\"db\",\"namespace\":\"l115\"},\"stringData\":{\"password\":\"s3cr3t-l115\"},\"type\":\"Opaque\"}\n"}
```

base64 bir buyruq bilan ochildi. Annotatsiyada esa parol oddiy matn: `kubectl apply -f` bilan `stringData` yuborilgani uchun. Bu annotatsiya `kubectl get -o yaml` chiqishida har doim ko'rinadi.

Endi saqlash qatlami. k3s default'da etcd o'rniga SQLite (kine) ishlatadi, baza `/var/lib/rancher/k3s/server/db/state.db`. `/registry/secrets/l115/db` yozuvini faqat o'qish rejimida ochamiz (`peek.py`, qisqa Python skripti) va oddiy matn qidiramiz:

```python
import sqlite3, re, sys
db = sqlite3.connect("file:/var/lib/rancher/k3s/server/db/state.db?mode=ro", uri=True)
v = db.execute("select value from kine where name=? order by id desc limit 1", (sys.argv[1],)).fetchone()[0]
print("saqlangan bayt:", len(v), " plaintext topildi:", sys.argv[2].encode() in v)
print([s.decode() for s in re.findall(rb"[ -~]{6,}", v)][-3:])
```

```bash
python3 -I peek.py /registry/secrets/l115/db s3cr3t-l115
k3s secrets-encrypt status
```

```text
saqlangan bayt: 550  plaintext topildi: True
['password', 's3cr3t-l115', 'Opaque']
Encryption Status: Disabled, no configuration file found
```

Baza yozuvida base64 ham yo'q: protobuf ichida parol xom matn. Encryption at rest bu klasterda o'chirilgan (`Disabled`). Zaxira nusxasi, disk yoki `state.db` fayliga kirish imkoni bo'lgan har kim parolni o'qiydi. Yoqish uchun `k3s server --secrets-encryption` kerak edi; bu klasterni qayta ishga tushirishni talab qiladi, shuning uchun uni bu yerda bajarmadik va konfiguratsiyani yuqoridagi hujjat namunasi bilan ko'rsatdik.

Va nihoyat pod'ga yetkazish. Volume tmpfs, env esa jarayon muhitida:

```bash
kubectl exec -n l115 reader -- sh -c 'mount | grep /etc/db | cut -d" " -f1-5; cat /etc/db/password; echo; tr "\0" "\n" < /proc/1/environ | grep DB_'
```

```text
tmpfs on /etc/db type tmpfs
s3cr3t-l115
DB_PASSWORD=s3cr3t-l115
```

Volume diskka yozilmaydi. Env esa `/proc/1/environ`dan o'qiladi: `docker inspect`, xato hisobotlari va jarayon dump'lari ham uni oladi. Fayl shaklidagi (volume) yetkazish ko'proq nazoratni beradi. Namespace ishdan keyin `kubectl delete namespace l115` bilan o'chirildi.

## Qachon qo'llamaslik kerak

- **Vault** bitta kichik jamoa va ikki-uchta Secret uchun og'ir: HA, unseal, zaxira, auth sozlash alohida operatsion yuk. Bulut menejeri (AWS Secrets Manager va boshqalar) va ESO ko'pincha yetarli.
- **ESO** Secret'ni baribir etcd'ga yozadi: etcd shifrlanmagan bo'lsa, tashqi store'ning afzalligi Git bilan cheklanadi. Klasterni qayta yaratganda store bilan sinxronlash uchun access credential kerak: "birinchi sir" muammosi (ESO'ning store'ga kirish kaliti qayerda saqlanadi?).
- **SOPS** va **Sealed Secrets** rotatsiyani hal qilmaydi: ular faqat saqlashni xavfsiz qiladi. Shuningdek Git tarixiga bir marta tushgan oddiy matn qiymat u yerdan o'chmaydi: qiymatni almashtirish kerak, tarixni qayta yozish yetarli emas (fork va klonlar bor).
- **Sealed Secrets** controller kalitini yo'qotsangiz hammasi ochilmaydi. `cluster-wide` scope'ni hamma narsaga qo'llamang: u strict scope'ning himoyasini olib tashlaydi.
- **etcd encryption `aescbc`** bilan oddiy kalit faylini hostda saqlash faqat zaxira va disk o'g'irlanishidan himoya qiladi. Bulutda managed Kubernetes (EKS, GKE) KMS bilan envelope encryption'ni yoqish ko'proq mantiqli.
- **Env orqali Secret** berish, qiymatni log'ga yozish va `kubectl apply` bilan `stringData` yuborish izlari ko'p. Qiymatni o'qilgandan keyin ham himoyalash ilova vazifasi (log'ga yozmaslik, xato hisobotiga qo'shmaslik).

## Production'da

- Etcd shifrlanganini tekshiring: API server'da `--encryption-provider-config` borligi va birinchi provayder `identity` emasligi (managed klasterda provayder sozlamasi). k3s'da `k3s secrets-encrypt status`.
- Yoqqandan keyin mavjud Secret'larni qayta yozing va etcd'dan to'g'ridan-to'g'ri o'qib (`etcdctl get` yoki baza), oddiy matn qolmaganini tekshiring.
- RBAC'da `secrets` uchun `get` ni `resourceNames` bilan, `list` va `watch` ni faqat tizim komponentlariga bering (116-dars). Audit log'da bir foydalanuvchi bir necha Secret'ni ketma-ket o'qishini alert qiling.
- CI'da `findLeaks` kabi tekshiruv va maxsus asbob (gitleaks) bilan oddiy matnli Secret commit'ini to'xtating. `kubectl apply` bilan `stringData` yuborish o'rniga `kubectl create secret` yoki tashqi menejer ishlating.
- Rotatsiyani mashq qiling: parol qancha vaqtda almashtirilishini sinang. `refreshInterval`ni oqilona tanlang va ilovada yangi qiymatni qayta o'qish yoki qayta ishga tushirish yo'lini belgilang.
- Zaxira: Vault snapshot'lari, Sealed Secrets controller kaliti, SOPS age kaliti alohida va xavfsiz joyda; kalit yo'qolishi ma'lumot yo'qolishi bilan teng.

## Xulosa

- `Secret` base64'da: bu kodlash. Default holatda etcd'da (k3s'da kine bazasida) qiymat oddiy matn, `kubectl apply` esa uni annotatsiyaga ham yozadi.
- `list` va `watch` ruxsati qiymatlarni ochadi; `get` ni `resourceNames` bilan cheklang.
- Git uchun SOPS (kalitlar ochiq, qiymatlar shifrlangan, MAC) yoki Sealed Secrets (klaster kaliti, strict scope); ikkalasi rotatsiyani hal qilmaydi.
- ESO va Vault qiymatni Git'dan tashqarida saqlaydi; ESO Secret'ni etcd'ga yozadi, shuning uchun etcd encryption at rest (`EncryptionConfiguration`, KMS v2) alohida kerak.
- Rotatsiya kechikishi: sinxronlash intervali + kubelet yangilashi; env qiymati faqat qayta ishga tushganda yangilanadi.
- Dynamic secret (Vault lease) sizib chiqish oynasini qisqartiradi va har credential'ni bitta mijozga bog'laydi.
