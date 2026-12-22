---
n: 18
slug: cloud-va-identity-loglari
title: "Cloud va identity loglari: CloudTrail, IdP va Kubernetes audit"
summary: "CloudTrail'da management va data event farqi, userIdentity turlari va vaqtinchalik kalitlar, IdP sign-in loglari va Kubernetes audit policy darajalari. Laboratoriyada bitta akkauntning odatiy va g'ayrioddiy chaqiruvlarini ajratib, kim harakat qilganini yozuvdan o'qiysiz."
duration: 55
sources:
  - id: aws-cloudtrail
    note: "Event history 90 kunlik management eventlarni ko'rsatadi; trail va event data store"
  - id: aws-cloudtrail-events
    note: "Yozuv maydonlari: eventTime, sourceIPAddress, errorCode, readOnly, managementEvent; data eventlar default yozilmaydi; yetkazish o'rtacha 5 daqiqa atrofida"
  - id: aws-cloudtrail-userid
    note: "userIdentity turlari, AssumedRole'da sessionContext va sessionIssuer"
  - id: k8s-audit
    note: "Audit bosqichlari, None, Metadata, Request va RequestResponse darajalari, birinchi mos qoida, policy berilmasa hech narsa yozilmasligi"
  - id: entra-signin
    note: "Sign-in log turlari: interaktiv, interaktiv bo'lmagan, service principal va managed identity"
  - id: iam-identifiers
    note: "AKIA (access key) va ASIA (vaqtinchalik STS kaliti) prefikslari"
quiz:
  - q: "S3 bucket'dan fayllar o'qilganini tekshiryapsiz. CloudTrail'da default sozlama bilan trail bor, lekin `GetObject` yozuvi yo'q. Eng to'g'ri xulosa?"
    options:
      - "Fayllar o'qilmagan: trail hammasini yozadi"
      - "`GetObject` data event: yozuv yo'qligi hech narsani isbotlamaydi"
      - "CloudTrail S3 ni yozmaydi, obyekt o'qishlari faqat VPC flow logda ko'rinadi"
      - "Hujumchi trail'ni to'xtatgan, chunki o'qish yozuvi boshqa sababdan yo'qolmaydi"
    answer: 1
    explain: "`GetObject` data plane amali. Hujjatga ko'ra trail va event data store data eventlarni default yozmaydi. Xulosa uchun boshqa manba kerak, keyingi safar uchun esa muhim bucket'larda data event yoqiladi."
  - q: "Yozuvda `userIdentity.type` = `AssumedRole`, `arn` oxiri `assumed-role/deploy-role/ci-4411`. Odam yoki tizimni topish uchun keyingi qadam?"
    options:
      - "Javobgar deb deploy jamoasini yozish"
      - "`ci-4411` ning parolini almashtirish"
      - "`accountId` bo'yicha akkaunt egasini javobgar deb yozish"
      - "Shu sessiyani bergan `AssumeRole` yozuvini qidirib topish"
    answer: 3
    explain: "Rolni ko'p odam va tizim olishi mumkin. Javobgarni rolni olish hodisasi ko'rsatadi: unda chaqiruvchining o'z identity'si bor. Sessiya nomini o'zingiz majburlab qo'ysangiz, qidiruv osonlashadi."
  - q: "`accessKeyId` `AKIA` bilan boshlanadi. Bu nimani bildiradi?"
    options:
      - "IAM uzoq muddatli access key, bekor qilinmaguncha yashaydi"
      - "STS bergan vaqtinchalik kalit, muddati tugagach o'zi eskiradi"
      - "Faqat root akkauntiga beriladigan kalit turi"
      - "AWS bloklagan kalit, har bir chaqiruvi rad etiladi"
    answer: 0
    explain: "AWS identifikator hujjati `AKIA` ni access key, `ASIA` ni vaqtinchalik (STS) kalit prefiksi deb beradi. Sizgan uzoq muddatli kalit o'zi eskirmaydi, shuning uchun bekor qilish shoshilinch."
  - q: "Kubernetes klasterda `--audit-policy-file` berilmagan. Secret o'qilgani haqida audit yozuvi qayerda?"
    options:
      - "kube-apiserver standart logida, Secret o'qilishi policy'siz ham yoziladi"
      - "Pod ishlayotgan tugunning kubelet logida"
      - "Hech qayerda: policy berilmasa audit hodisasi yozilmaydi"
      - "etcd tarixida, har bir o'qish so'rovi kalit reviziyasi sifatida saqlanadi"
    answer: 2
    explain: "Kubernetes hujjati policy fayli bo'lmasa hech qanday hodisa yozilmasligini aytadi. Orqaga qaytib tiklab bo'lmaydi: policy hodisadan oldin yoqilishi kerak."
  - q: "Secret'lar uchun audit darajasini `RequestResponse` qilish taklif qilindi. Nega bu xavfli?"
    options:
      - "Bu daraja faqat `pods` uchun ishlaydi, Secret qoidasi tashlab ketiladi"
      - "Javob tanasi yoziladi: secret qiymati log omboriga tushadi"
      - "Yozuvdan foydalanuvchi va vaqt tushib qolib, faqat obyekt tanasi saqlanadi"
      - "Hajm oshsa, apiserver audit'ni o'zi o'chirib, so'rovlarni yozmaydi"
    answer: 1
    explain: "`RequestResponse` so'rov va javob tanasini yozadi. Secret uchun `Metadata` kim, qachon, qaysi obyekt savoliga javob beradi va qiymatni ko'chirmaydi."
  - q: "IdP logida `m.ergasheva` uchun tashqi manzildan muvaffaqiyatli kirish bor, lekin interaktiv kirishlar ro'yxatida uning keyingi faolligi yo'q. Nima tekshiriladi?"
    options:
      - "Hech narsa: sessiya ishlatilmagan"
      - "Faqat parol o'zgargan-o'zgarmagani, chunki har qanday faollik shundan boshlanadi"
      - "Kirish ish soatida bo'lganmi"
      - "Interaktiv bo'lmagan kirishlar va ilova loglari"
    answer: 3
    explain: "Kirish bir marta bo'ladi, keyin token bilan so'rovlar yuradi. Entra hujjati interaktiv bo'lmagan kirishlarni alohida tur sifatida beradi va eski ko'rinish faqat interaktivlarini ko'rsatadi."
task:
  title: "Kim harakat qildi: userIdentity o'qish"
  prompt: |
    `who(rec)` funksiyasini yozing. U CloudTrail yozuvidagi `userIdentity` ni bitta qatorga aylantiradi:

    - `Root` turi: `"root"`;
    - `IAMUser`: `"user:<userName>"`;
    - `AssumedRole`: `"role:<rol nomi>/<sessiya nomi>"`. Rol nomi `sessionContext.sessionIssuer.userName` dan, sessiya nomi `arn` ning oxirgi bo'lagidan;
    - `AWSService`: `"service"`;
    - boshqa hamma turda `"unknown:<type>"`.

    Uzoq muddatli kalit (`accessKeyId` `AKIA` bilan boshlansa) bo'lsa, natija oxiriga ` !longterm` qo'shiladi. Starter faqat `userName` ni o'qiydi.
  lang: ts
  starter: |
    type Identity = { type: string; userName?: string; arn?: string; accessKeyId?: string; sessionContext?: { sessionIssuer?: { userName?: string } } };

    function who(rec: { userIdentity: Identity }): string {
      // TODO: turga qarab o'qing
      return `user:${rec.userIdentity.userName}`;
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["cloud-key"] });
    const first = day.of("cloudtrail").find((ev) => day.malicious(ev))!;
    console.log(who(first.data as never));
  solution: |
    type Identity = { type: string; userName?: string; arn?: string; accessKeyId?: string; sessionContext?: { sessionIssuer?: { userName?: string } } };

    function who(rec: { userIdentity: Identity }): string {
      const u = rec.userIdentity;
      let name: string;
      if (u.type === "Root") name = "root";
      else if (u.type === "IAMUser") name = `user:${u.userName}`;
      else if (u.type === "AssumedRole") name = `role:${u.sessionContext?.sessionIssuer?.userName}/${u.arn?.split("/").pop()}`;
      else if (u.type === "AWSService") name = "service";
      else name = `unknown:${u.type}`;
      return u.accessKeyId?.startsWith("AKIA") ? `${name} !longterm` : name;
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["cloud-key"] });
    const first = day.of("cloudtrail").find((ev) => day.malicious(ev))!;
    console.log(who(first.data as never));
  solutionNotes: |
    - `userName` har turda bor emas, shuning uchun avval `type` o'qiladi.
    - Rol sessiyasida javobgarni rol nomi emas, sessiya nomi va `AssumeRole` yozuvi ko'rsatadi.
    - Noma'lum turni jim o'tkazmang: `unknown:` natija parser yangilanishi kerakligini bildiradi.
    - `!longterm` belgisi triage tartibiga ta'sir qiladi: bunday kalit o'zi eskirmaydi.
  checklist:
    - "tur bo'yicha ajratilgan"
    - "rol sessiyasida rol va sessiya nomi bor"
    - "AKIA kaliti belgilangan, ASIA belgilanmagan"
    - "noma'lum tur unknown bilan qaytadi"
---

## Muammo

Kechqurun soat 21:00. CI tizimining kaliti bilan cloud akkauntda chaqiruvlar boshlandi: avval "men kimman", keyin foydalanuvchilar, rollar, bucket'lar ro'yxati, so'ng yangi kalit. Ayni shu kalit har kuni ham ishlaydi: paket yuklaydi va artefakt o'qiydi. Kalit o'sha, akkaunt o'sha, amallar ham ruxsat berilgan. Farqni faqat **qayerdan**, **qanday ketma-ketlikda** va **nechta rad etish bilan** ko'rsatadi.

Cloud va identity loglarida server yo'q, process yo'q: faqat API chaqiruvi va uning egasi. Bu loglarni o'qiy olmaydigan SOC eng katta imtiyozli harakatni ko'rmaydi: yangi admin, ochilgan bucket, o'chirilgan log.

## Asosiy g'oya

### Uch manba, uch savol

| Manba | Kim yozadi | Javob beradigan savol |
|---|---|---|
| CloudTrail | Cloud provayder | Akkauntda qaysi API chaqirildi, kim, qayerdan |
| IdP sign-in log | Identity provider | Kim, qaysi ilovaga, qanday tasdiq bilan kirdi yoki kira olmadi |
| Kubernetes audit | kube-apiserver | Klaster API'siga kim qanday so'rov yubordi |

Uchalasida ham kalit maydonlar bir xil: **subyekt** (kim), **amal**, **obyekt**, **manzil**, **natija** va **vaqt**. Nomlari boshqacha, ularni yagona sxemaga keltirish 24-darsda.

### CloudTrail: management va data event

CloudTrail AWS'da API chaqiruvlarini yozadi. Ikki qatlam muhim:

- **management event** - resurslarni boshqarish amallari (rol yaratish, security group o'zgartirish, kalit chiqarish);
- **data event** - resurs ichidagi amallar (masalan S3 `GetObject`, Lambda chaqirish).

Event history hech narsa sozlamasdan oxirgi 90 kunlik management eventlarni ko'rsatadi. Trail va event data store esa data eventlarni **default yozmaydi**, ular alohida yoqiladi va alohida pullanadi. Demak "kim faylni o'qidi" savoliga javob oldindan yoqilgan sozlamaga bog'liq.

Yozuvlar darhol kelmaydi: hujjatga ko'ra S3 ga yetkazish o'rtacha 5 daqiqa atrofida va kafolatlanmagan. Cloud qoidasidan soniyalik javob kutmang.

Muhim maydonlar: `eventTime` (so'rov tugagan vaqt, UTC), `eventSource`, `eventName`, `awsRegion`, `sourceIPAddress`, `userAgent`, `errorCode` (xato bo'lsa), `requestParameters`, `readOnly`, `managementEvent`. AWS xizmati o'zi chaqirganda `sourceIPAddress` da IP o'rniga xizmat DNS nomi turishi mumkin: IP bo'yicha parser buni ko'tarsin.

`readOnly` triage tartibini tez belgilaydi: `true` bo'lgan yozuvlar o'qish (ro'yxat, tavsif), `false` bo'lganlari o'zgartirish. Begona manzildan o'qish razvedka bo'lishi mumkin va u ham jiddiy, lekin o'zgartirish amali birinchi ko'riladi, chunki u yangi kirish, yangi ruxsat yoki o'chirilgan nazorat qoldirishi mumkin. Shuningdek `errorCode` bor yozuvni o'tkazib yubormang: muvaffaqiyatsiz urinish ham niyatni ko'rsatadi.

## Chuqurroq: identity, IdP va Kubernetes

### userIdentity

`userIdentity.type` kim chaqirganini belgilaydi:

| type | Ma'nosi | Tahlilchi e'tibori |
|---|---|---|
| `Root` | Akkauntning root credential'i | Har safar tekshiriladi |
| `IAMUser` | IAM foydalanuvchi kaliti yoki konsol | Uzoq muddatli credential |
| `AssumedRole` | Rol sessiyasi (vaqtinchalik) | Rolni kim olganini `sessionContext` va `AssumeRole` dan toping |
| `AWSService` | AWS xizmati sizning nomingizdan | Odatda kutilgan, lekin qaysi rol ishlatilgani ko'riladi |
| `AWSAccount` | Boshqa akkaunt | Kutilgan hamkor ro'yxati bilan solishtiring |

Ro'yxatda boshqa turlar ham bor (federatsiya, SAML, Web identity, Identity Center). Parser noma'lum turni tashlab yubormasin. Kalit prefiksi ham ma'lumot: `AKIA` uzoq muddatli access key, `ASIA` STS bergan vaqtinchalik kalit. `userAgent` mijoz yozadigan qiymat, u ko'rsatma, dalil emas.

`errorCode` `AccessDenied` bilan ko'p yozuv razvedkaning odatiy izidir: ruxsatini bilmagan chaqiruvchi ko'p eshikni qoqadi. O'z akkauntini yaxshi biladigan CI tizimi esa deyarli rad olmaydi.

### IdP sign-in logi

IdP (identity provider) yagona kirish nuqtasi: kim, qaysi ilovaga, qaysi qurilma va manzildan, MFA natijasi qanday, sessiya identifikatori nima. Misol uchun Microsoft Entra ID sign-in loglarini to'rt turga ajratadi: interaktiv foydalanuvchi, interaktiv bo'lmagan foydalanuvchi, service principal va managed identity. Faqat interaktivlarini yig'ish token bilan davom etayotgan sessiyani ko'rinmas qiladi.

Tekshirish savollari: MFA qanday o'tdi (yoki talab qilinmadi), qurilma boshqariladiganmi, sessiya identifikatori boshqa manzilda ham ishlatilganmi, ketma-ket rad etishlardan keyin muvaffaqiyat bormi. Bunday aniqlashlar 62 va 65-darslarda.

### Kubernetes audit

kube-apiserver har so'rovni bosqichlarda yozishi mumkin: `RequestReceived`, `ResponseStarted` (uzoq so'rovlar), `ResponseComplete`, `Panic`. Nima va qancha yozilishini **audit policy** belgilaydi. Qoidalar tartib bilan solishtiriladi, **birinchi mos qoida** darajani tanlaydi. Policy berilmasa hech narsa yozilmaydi.

| Daraja | Yozadi |
|---|---|
| `None` | Hech narsa |
| `Metadata` | Foydalanuvchi, vaqt, resurs, verb |
| `Request` | Metadata va so'rov tanasi |
| `RequestResponse` | Metadata, so'rov va javob tanasi |

```yaml
apiVersion: audit.k8s.io/v1
kind: Policy
omitStages: ["RequestReceived"]
rules:
  - level: Metadata
    resources:
      - group: ""
        resources: ["secrets", "configmaps"]
  - level: Request
    resources:
      - group: ""
        resources: ["pods/exec", "pods/attach", "pods/portforward"]
  - level: Metadata
```

Secret uchun `Metadata`: tana yozilsa, sir log omboriga ko'chadi. `pods/exec` subresursi alohida ko'rsatiladi, chunki `pods` qoidasi subresurslarga mos kelmaydi. Qoidani faqat verb'ga bog'lamang: interaktiv ulanishlarda verb mijoz protokoli va versiyaga qarab farq qilishi mumkin, `subresource` maydoni ishonchliroq. `None` darajali qoidalar bilan shovqinli tizim komponentlarini chiqarishda ehtiyot bo'ling: keng istisno o'sha service account nomidan qilingan harakatni ham yashiradi.

### Manbalar bo'ylab bitta odam

Hodisa odatda bitta qatlamda boshlanib, boshqasida davom etadi: IdP'da sessiya, cloud konsolida federatsiya orqali rol, klasterda shu rolga bog'langan akkaunt. Har qatlam subyektni boshqacha nomlaydi: IdP'da email yoki login, CloudTrail'da rol ARN va sessiya nomi, Kubernetes'da `user.username` va guruhlar. Bog'lash imkonini oldindan loyihalash kerak:

- rol sessiyasi nomiga odam yoki CI ishining identifikatori majburiy qo'yilsin, shunda ARN o'zi kim ekanini aytadi;
- har odamga shaxsiy kirish berilsin, umumiy "admin" akkaunti logni foydasiz qiladi;
- service account har ilovaga alohida bo'lsin: umumiy akkaunt "qaysi pod" savolini yopmaydi;
- IdP'dagi login, cloud federatsiya atributi va klaster foydalanuvchisi o'rtasidagi moslik jadvali saqlansin.

Kubernetes'da boshqa foydalanuvchi nomidan ishlash (impersonation) audit yozuvida alohida maydonda ko'rinadi, shuning uchun parser faqat `user.username` ni o'qisa, haqiqiy chaqiruvchi yoki u kim sifatida harakat qilgani yo'qolishi mumkin. Har yangi manba ulanganda "subyekt qaysi maydonda va u odamga qanday aylanadi" degan savolga yozma javob bering.

### Kuzatuvning o'zi nishon

Imtiyozli subyekt uchun eng qimmat amal ko'pincha logni to'xtatishdir: trail'ni to'xtatish yoki o'chirish, data event tanlovini toraytirish, klasterda audit policy'ni o'zgartirish, IdP'da log eksportini o'chirish. Bu amallar o'zi ham management event yoki konfiguratsiya o'zgarishi sifatida yoziladi, lekin faqat o'sha yozuv allaqachon boshqa joyga yetib borgan bo'lsa foyda beradi. Shuning uchun uchta chora birga ishlaydi: loglar ishlab chiqarish akkauntidan alohida joyga yetkaziladi, to'xtatish amallariga darhol alert qo'yiladi va jim qolgan manba alohida nazorat qilinadi (19, 20 va 30-darslar). "Hodisa yo'q" va "log yo'q" ikki xil holat, dashboard ularni ajratib ko'rsatishi shart.

Saqlash muddatini ham oldindan o'ylang. Konsoldagi tayyor tarix qisqa muddatli, hodisa esa ko'pincha haftalar o'tib aniqlanadi. 90 kunlik Event history management eventlar uchun qulay boshlanish nuqtasi, lekin u trail o'rnini bosmaydi: data event yo'q, region bo'yicha alohida va uzoq saqlash yoki markaziy qidiruv uchun mo'ljallanmagan.

## Misol: bitta kalit, ikki xulq

> **Ta'lim maqsadida.** Sizgan cloud kaliti va Kubernetes secret o'qish bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan; ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Real identity loglari shaxsga doir ma'lumot saqlaydi: faqat vakolat doirasida o'qing. Batafsil: 2-dars.

### Akkaunt va manzil bo'yicha profil

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["cloud-key"] });
const trail = day.of("cloudtrail");
for (const [key, rows] of soc.groupBy(trail, ["userIdentity.userName", "sourceIPAddress"])) {
  const denied = rows.filter((r) => r.data.errorCode).length;
  const names = [...new Set(rows.map((r) => String(r.data.eventName)))];
  console.log(`${key}: ${rows.length} chaqiruv, rad ${denied}, amallar ${names.length}`);
}
const bad = trail.filter((r) => r.src === "203.0.113.50");
console.log([...new Set(bad.map((r) => String(r.data.eventName)))].join(" > "));
console.log(soc.geo("203.0.113.50")?.country, soc.geo("198.51.100.2")?.org);
```

```text
ci-deployer | 198.51.100.2: 20 chaqiruv, rad 0, amallar 5
a.karimov | 198.51.100.2: 5 chaqiruv, rad 0, amallar 3
ci-deployer | 203.0.113.50: 69 chaqiruv, rad 5, amallar 10
GetCallerIdentity > ListUsers > ListRoles > DescribeInstances > ListBuckets > GetAccountSummary > ListSecrets > DescribeDBInstances > CreateAccessKey > GetObject
NL Avtopark MChJ
```

`ci-deployer` ikki manzildan ko'rinadi. Ofis manzilidan 20 ta chaqiruv, rad yo'q, artefaktlar bilan ishlash. Begona manzildan 69 ta chaqiruv: razvedka, rad etishlar, `CreateAccessKey` va ko'p `GetObject`. Profil farqi: yangi manzil, yangi amal turlari va ruxsatni sinash. `CreateAccessKey` eng og'ir qadam: hujumchi asl kalit bekor qilinsa ham qoladigan yangi kirish yasaydi. Kalitni bekor qilish bilan birga yaratilgan kalit ham topiladi va o'chiriladi (92-dars):

```bash
aws iam update-access-key --user-name ci-deployer --access-key-id AKIAIOSFODNN7EXAMPLE --status Inactive
aws iam list-access-keys --user-name zaxira-admin
```

Avval `Inactive` qilinadi, o'chirilmaydi: yozuv tergov uchun qoladi va xato bo'lsa qaytarish mumkin. Modelda `GetObject` yozuvlari bor, real akkauntda ular faqat data event yoqilgan bo'lsa chiqadi.

### Klasterdagi service account

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["k8s-secrets"] });
for (const ev of day.of("k8s").filter((e) => day.malicious(e))) {
  const o = ev.data.objectRef as { resource: string; subresource?: string; namespace: string };
  const code = (ev.data.responseStatus as { code: number }).code;
  console.log(soc.time.local(ev.t), ev.data.verb, `${o.resource}${o.subresource ? "/" + o.subresource : ""}`, o.namespace, code);
}
const sa = "system:serviceaccount:fleet-prod:api-sa";
console.log("api-sa oddiy kunda secret o'qiydimi:", day.of("k8s").some((e) => e.user === sa && !day.malicious(e)));
```

```text
2026-03-10 16:00:00 list pods fleet-prod 200
2026-03-10 16:00:10 list secrets kube-system 403
2026-03-10 16:00:14 list secrets default 403
2026-03-10 16:00:18 list secrets monitoring 200
2026-03-10 16:01:00 create pods/exec monitoring 101
2026-03-10 16:02:20 create pods monitoring 201
api-sa oddiy kunda secret o'qiydimi: false
```

`fleet-prod` dagi ilova service account'i pod ro'yxatini oladi, `kube-system` va `default` da secret o'qishda 403 oladi, `monitoring` da 200. Keyin o'sha nomdan mavjud pod ichiga `exec` (101 - protokol almashtirildi) va yangi pod yaratiladi. Ikki alohida signal bor: ilova service account'i hech qachon secret sanamaydi va 403 lardan keyin 200. Modeldagi oddiy kunda bu akkaunt umuman ko'rinmaydi; real klasterda uning odatiy amallari bazaviy ro'yxatdan olinadi. `Metadata` darajasi javob tanasini ko'rsatmaydi, shuning uchun qaysi qiymatlar olinganini bu loglar aytmaydi. Lekin muvaffaqiyatli `list secrets` javobi secret qiymatlarini ham qaytarishi mumkin, shu sababli o'sha namespace'dagi secretlar oshkor bo'lgan deb hisoblanib almashtiriladi (71-dars).

### Mashq: userIdentity'ni o'qish

```soc run
type Identity = { type: string; userName?: string; arn?: string; accessKeyId?: string; sessionContext?: { sessionIssuer?: { userName?: string } } };

function who(rec: { userIdentity: Identity }): string {
  // TODO: turga qarab o'qing
  return `user:${rec.userIdentity.userName}`;
}

const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["cloud-key"] });
const first = day.of("cloudtrail").find((ev) => day.malicious(ev))!;
console.log(who(first.data as never));
```

```soc test
const rec = (userIdentity: Identity) => ({ userIdentity });
check("laboratoriyadagi CI kaliti uzoq muddatli", () => who(first.data as never) === "user:ci-deployer !longterm");
check("rol sessiyasi rol va sessiya nomi bilan", () => who(rec({ type: "AssumedRole", arn: "arn:aws:sts::111122223333:assumed-role/deploy-role/ci-4411", accessKeyId: "ASIAIOSFODNN7EXAMPLE", sessionContext: { sessionIssuer: { userName: "deploy-role" } } })) === "role:deploy-role/ci-4411");
check("root alohida", () => who(rec({ type: "Root", accessKeyId: "ASIAIOSFODNN7EXAMPLE" })) === "root");
check("xizmat chaqiruvi", () => who(rec({ type: "AWSService" })) === "service");
check("noma'lum tur yashirilmaydi", () => who(rec({ type: "SAMLUser", userName: "x" })) === "unknown:SAMLUser");
```

## Qachon qo'llamaslik kerak

**Management event bilan ma'lumot chiqishini inkor qilmang.** Data event yoqilmagan bo'lsa, "o'qilmagan" deyish asossiz.

**Geolokatsiyani yolg'iz dalil qilmang.** VPN, mobil tarmoq va cloud provayder manzillari chalg'itadi. Kalit egasi, odatiy manzillar va amal turi birga ko'riladi.

**Hamma narsaga `RequestResponse` qo'ymang.** Hajm, apiserver xotirasi va sir sizishi xavfi oshadi.

**Avtomatik bloklashni keng yozmang.** Deploy akkauntini yolg'on signalda o'chirish ishlab chiqarishni to'xtatadi. Qaysi holatda avtomatik, qaysida odam tasdig'i kerakligi oldindan yoziladi (86 va 93-darslar).

**Identity logini xodimni kuzatish vositasiga aylantirmang.** Kirish vaqti va joyi shaxsiy ma'lumot; maqsad xavfsizlik bo'lsa, foydalanish ham shunga cheklanadi.

## Amalda nima qilish kerak

- Barcha region uchun management event yozadigan trail borligini va u alohida, cheklangan akkauntga yetkazilishini tekshiring.
- Maxfiy bucket'lar va muhim funksiyalar uchun data event yoqing, narxini oldindan hisoblang.
- Uzoq muddatli kalitlar ro'yxatini tuzing, `AKIA` kalitlarini rol bilan almashtirishni rejalashtiring.
- Kubernetes audit policy'ni git'da saqlang, secret uchun `Metadata`, `pods/exec` alohida.
- IdP'dan hamma sign-in turini yig'ing, MFA natijasi va sessiya identifikatori bilan.
- Qoidalarda yetkazish kechikishini hisobga oling va log to'xtatish amallarini (trail o'chirish, policy o'zgartirish) alohida alert qiling.

## Xulosa

- CloudTrail'da management va data event alohida; data event default yozilmaydi.
- `userIdentity.type` va kalit prefiksi kim va qanday credential bilan ekanini aytadi.
- IdP logida interaktiv bo'lmagan kirishlar ham kerak.
- Kubernetes'da audit policy bo'lmasa audit yo'q; secret uchun tana yozilmaydi.
- Signal profil farqida: yangi manzil, yangi amal, rad etishlar va ketma-ketlik.
