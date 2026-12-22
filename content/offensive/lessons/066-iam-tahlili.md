---
n: 66
slug: iam-tahlili
title: "IAM policy tahlili: ortiqcha ruxsatlar va imtiyoz yo'llari"
summary: "AWS'da so'rovga ruxsat qanday hisoblanadi (explicit Deny, SCP, resource va identity policy, permissions boundary, session policy) va audit dalili qanday yig'iladi. Laboratoriyada policy'lar lint qilinadi, administrator darajasiga olib boradigan konfiguratsiyalar (PassRole, CreatePolicyVersion) topilma sifatida ko'rsatiladi, MFA sharti nega access key'da ishlamasligi isbotlanadi va tuzatishdan keyin qayta tekshiriladi."
duration: 70
sources:
  - id: aws-policy-eval
    note: "Policy baholash tartibi: implicit va explicit deny, SCP va RCP, resource va identity policy birlashmasi, permissions boundary kesishmasi"
  - id: aws-iam-best
    note: "Least privilege, foydalanilmagan ruxsatlarni last accessed ma'lumoti bilan olib tashlash, vaqtinchalik kalitlar"
  - id: aws-iam-identifiers
    note: "ARN tuzilishi va kalit hamda identifikator prefikslari (AKIA, ASIA, AIDA, AROA)"
  - id: attack-t1078-004
    note: "Valid Accounts: Cloud Accounts: MFA, imtiyozli akkauntlarni muntazam ko'rib chiqish, foydalanilmaganlarini o'chirish"
quiz:
  - q: "IAM user'ga identity policy `s3:*` beradi, permissions boundary esa faqat `ec2:*` ga ruxsat beradi. `s3:GetObject` natijasi?"
    options:
      - "Allow: identity policy `s3:*` bergani yetarli, boundary esa faqat `ec2` ga taalluqli"
      - "Implicit deny: identity policy va boundary'ning kesishmasida S3 yo'q"
      - "Explicit deny: boundary ro'yxatida S3 yozilmagani aniq taqiqqa teng hisoblanadi"
      - "Allow: permissions boundary role'larga qo'llanadi, IAM user'ga esa ta'sir qilmaydi"
    answer: 1
    explain: "Boundary huquq bermaydi, balki yuqori chegarani belgilaydi: ikkalasida ham Allow bo'lishi kerak. Boundary'da aniq Deny yo'q, shuning uchun bu implicit, explicit emas."
  - q: "`Deny` statement'ida `Bool: aws:MultiFactorAuthPresent = false` sharti bor. IAM user uzoq muddatli access key bilan so'rov yuborsa nima bo'ladi?"
    options:
      - "So'rov rad etiladi: kalit bilan MFA bo'lmagani uchun shart `false` ga mos keladi"
      - "AWS so'rovni to'xtatib turib, access key egasidan MFA kodini avtomatik so'raydi"
      - "Kalit so'rov kontekstida yo'q, shart mos kelmaydi va Deny ishlamaydi"
      - "Shartni baholab bo'lmagani uchun so'rov autentifikatsiya xatosi (401) bilan qaytadi"
    answer: 2
    explain: "AWS hujjatiga ko'ra bu kalit uzoq muddatli access key bilan imzolangan so'rovlarda mavjud emas. Oddiy Bool operatori yo'q kalitga mos kelmaydi. Niyatni `BoolIfExists` amalga oshiradi."
  - q: "Policy `iam:PassRole` ni `Resource: \"*\"` bilan beradi. Auditor buni qanday baholaydi?"
    options:
      - "Xavfsiz: `iam:PassRole` role nomini servisga ko'rsatadi, role huquqlari egasiga o'tmaydi"
      - "CloudTrail'da `PassRole` chaqiruvi ko'rinmaguncha bu nazariy holat, topilma yozilmaydi"
      - "Bu root akkauntda muhim: boshqa IAM subyektlari role'ni servisga biriktira olmaydi"
      - "Ortiqcha: istalgan role'ni biriktirish mumkin, resurs va shartni toraytirish kerak"
    answer: 3
    explain: "PassRole API chaqiruvi emas, ruxsat: CloudTrail'da alohida yozuv bo'lmaydi, role biriktirilgan resurs yaratish yoki o'zgartirish yozuvini ko'rish kerak. Shuning uchun uni konfiguratsiyada topish kerak."
  - q: "Laboratoriyada `s.tursunov` uchun `iam:CreatePolicyVersion` o'ziga biriktirilgan policy'da ruxsat etilgan. Hisobotda to'g'ri yozuv qaysi?"
    options:
      - "Topilma: user o'z ruxsatini o'zgartira oladi; dalil policy va natija, tuzatish ruxsatni olib tashlash"
      - "Kritik emas: user hali yangi version yaratmagan, demak huquq oshirilishi sodir bo'lmagan"
      - "Avval yangi policy version yaratib isbotlash kerak, aks holda bu shunchaki taxmin"
      - "Topilma emas: developer'ga o'z policy'sini yangilab turish ishi uchun kerak bo'lishi mumkin"
    answer: 0
    explain: "Xavf konfiguratsiyaning o'zida. Yozadigan amal bajarish shart emas: policy va baholash natijasi yetarli dalil. O'z ruxsatini o'zgartira olish amalda administrator darajasiga teng."
  - q: "Bir akkaunt ichida bucket policy IAM user ARN'iga to'g'ridan-to'g'ri Allow beradi, identity policy'da esa hech narsa yo'q. Natija?"
    options:
      - "Implicit deny: IAM user uchun identity policy'da ham Allow bo'lishi shart"
      - "Explicit deny: identity policy'da yozilmagan amal aniq taqiqlangan hisoblanadi"
      - "Allow faqat cross-account so'rovda: bir akkaunt ichida bucket policy o'qilmaydi"
      - "Allow: bir akkauntda identity va resource policy birlashmasi ishlaydi"
    answer: 3
    explain: "Bir akkaunt ichida ikkalasidan biri Allow bersa yetadi (explicit Deny bo'lmasa). Istisno: IAM role trust policy va KMS key policy aniq ruxsat talab qiladi. Cross-account'da esa ikkalasi ham kerak."
  - q: "Auditor nega so'rovlarni yuborish o'rniga policy'larni o'qib baholashni afzal ko'radi?"
    options:
      - "API chaqiruvlari jurnalga yozilmagani uchun amaliy sinovni keyin isbotlab bo'lmaydi"
      - "IAM ruxsatlarini amalda sinash mijozning o'z akkauntida ham AWS tomonidan taqiqlangan"
      - "Konfiguratsiyani o'qish hech narsani o'zgartirmaydi, yozish amali esa holatni o'zgartiradi"
      - "Policy'dan hisoblangan natija SCP va session policy'ni hisobga olmasa ham haqiqiyga teng"
    answer: 2
    explain: "Policy tahlili yon ta'sirsiz. U har doim ham to'liq emas (SCP, session policy, shart kalitlari), shuning uchun IAM policy simulator va CloudTrail ma'lumoti bilan tekshiriladi."
task:
  title: "Policy baholash funksiyasi"
  prompt: |
    Soddalashtirilgan `decide(req, set)` funksiyasini yozing. `set.identity` majburiy, `set.boundary` va `set.resource` ixtiyoriy. Qaytadi: `"ExplicitDeny"`, `"Allow"` yoki `"ImplicitDeny"`.

    Qoidalar: istalgan policy'dagi mos Deny hammasidan ustun. Allow bo'lishi uchun identity yoki resource policy mos Allow berishi kerak; boundary bo'lsa, identity orqali kelgan Allow uchun boundary ham Allow berishi kerak. Resource policy to'g'ridan-to'g'ri user'ga bergan Allow boundary bilan cheklanmaydi. Mos kelish uchun `pt.iam.matchAction` va `pt.iam.matchResource` dan foydalaning.
  lang: ts
  starter: |
    type St = { Effect: "Allow" | "Deny"; Action: string; Resource: string };
    type Pol = { name: string; Statement: St[] };
    type Req = { action: string; resource: string };
    type Sets = { identity: Pol[]; boundary?: Pol; resource?: Pol };

    function decide(req: Req, set: Sets): string {
      // TODO: Deny birinchi, keyin resource, keyin identity va boundary
      const all = set.identity.flatMap((p) => p.Statement);
      const ok = all.some((s) => s.Effect === "Allow" && pt.iam.matchAction(s.Action, req.action) && pt.iam.matchResource(s.Resource, req.resource));
      return ok ? "Allow" : "ImplicitDeny";
    }

    const read: Pol = { name: "read", Statement: [{ Effect: "Allow", Action: "s3:Get*", Resource: "*" }] };
    console.log(decide({ action: "s3:GetObject", resource: "arn:aws:s3:::avtopark-telemetry/a.json" }, { identity: [read] }));
  solution: |
    type St = { Effect: "Allow" | "Deny"; Action: string; Resource: string };
    type Pol = { name: string; Statement: St[] };
    type Req = { action: string; resource: string };
    type Sets = { identity: Pol[]; boundary?: Pol; resource?: Pol };

    function decide(req: Req, set: Sets): string {
      const match = (s: St) => pt.iam.matchAction(s.Action, req.action) && pt.iam.matchResource(s.Resource, req.resource);
      const has = (ps: (Pol | undefined)[], effect: string) =>
        ps.some((p) => p?.Statement.some((s) => s.Effect === effect && match(s)));
      if (has([...set.identity, set.boundary, set.resource], "Deny")) return "ExplicitDeny";
      if (has([set.resource], "Allow")) return "Allow";
      if (!has(set.identity, "Allow")) return "ImplicitDeny";
      if (set.boundary && !has([set.boundary], "Allow")) return "ImplicitDeny";
      return "Allow";
    }

    const read: Pol = { name: "read", Statement: [{ Effect: "Allow", Action: "s3:Get*", Resource: "*" }] };
    console.log(decide({ action: "s3:GetObject", resource: "arn:aws:s3:::avtopark-telemetry/a.json" }, { identity: [read] }));
  solutionNotes: |
    - Explicit Deny barcha policy turlarida birinchi tekshiriladi, shuning uchun bitta umumiy ro'yxat ustida.
    - Resource policy'ning user'ga to'g'ridan-to'g'ri Allow'i identity va boundary'ni talab qilmaydi (bir akkaunt ichida).
    - Boundary huquq bermaydi: faqat identity orqali kelgan Allow'ni cheklaydi.
    - Model SCP, session policy va Condition'ni qoldirgan: real baholashda ular ham bor.
    - Cross-account'da resource va identity ikkalasi ham kerak bo'ladi, bu funksiya uni qamramaydi.
  checklist:
    - "mos Deny istalgan policy'da natijani ExplicitDeny qiladi"
    - "boundary'da Allow yo'q bo'lsa identity Allow yetmaydi"
    - "resource policy Allow'i identity'siz ham ruxsat beradi"
    - "hech narsa mos kelmasa ImplicitDeny"
---

## Muammo

Audit identity bilan akkauntni ochdingiz (65-dars) va o'nlab user, role va yuzlab policy satrini ko'rdingiz. Dilshod Rahimov oddiy savol beradi: "CI pipeline'imizning kaliti sizib chiqsa, hujumchi qayergacha boradi?" Javobni policy'lar ro'yxatiga qarab aytib bo'lmaydi. Bitta statement zararsiz ko'rinadi, boshqasi bilan birga esa administrator huquqiga olib boradi. Aksincha, keng ko'ringan Allow boundary yoki SCP tufayli amalda hech narsa bermaydi.

Tajribasiz audit ikki xil xato qiladi. Biri ortiqcha signal: `Resource: *` bor har statement'ni kritik deb yozadi va mijoz o'qimay qo'yadi. Ikkinchisi kam signal: `iam:PassRole` yoki `iam:CreatePolicyVersion` kabi ruxsatni oddiy "xizmat ruxsati" deb o'tkazib yuboradi. Kerakli ko'nikma baholash mantiqini bilish va har topilmani dalil, xavf va tuzatish bilan yozish.

## Asosiy g'oya

### So'rov qanday baholanadi

Har so'rov sukut bo'yicha rad etilgan (implicit deny, faqat root istisno). Ruxsat bo'lishi uchun policy'lar aniq Allow berishi kerak va hech bir joyda Deny bo'lmasligi kerak. AWS avval barcha tegishli policy'larda explicit Deny qidiradi: bitta mos Deny qolgan hamma narsani bekor qiladi. So'ngra navbat bilan chegaralar tekshiriladi: Organizations darajasidagi RCP va SCP, resource-based policy, identity-based policy, permissions boundary, session policy.

```mermaid
flowchart TD
  A["So'rov: principal, action, resource, context"] --> B{"Mos explicit Deny bormi"}
  B -- ha --> D["Deny"]
  B -- yo'q --> C{"SCP va RCP ruxsat beradimi"}
  C -- yo'q --> D
  C -- ha --> E{"Resource policy to'g'ridan-to'g'ri Allow beradimi"}
  E -- ha --> F["Allow"]
  E -- yo'q --> G{"Identity policy Allow beradimi"}
  G -- yo'q --> D
  G -- ha --> H{"Boundary va session policy ruxsat beradimi"}
  H -- yo'q --> D
  H -- ha --> F
```

Diagramma bir akkaunt ichidagi soddalashtirilgan ko'rinish. Muhim nozikliklar:

- Bir akkauntda identity va resource policy birlashadi: ikkalasidan biri yetadi. Istisno: IAM role trust policy va KMS key policy aniq Allow talab qiladi.
- Cross-account so'rovda identity tomoni ham, resurs tomoni ham ruxsat berishi kerak.
- Permissions boundary va SCP huquq bermaydi, faqat eng yuqori chegarani belgilaydi.
- Resource policy role ARN'iga bergan ruxsat boundary bilan cheklanadi, IAM user ARN'iga to'g'ridan-to'g'ri bergani esa identity va boundary'dagi implicit deny bilan cheklanmaydi.

Bu nozikliklar topilma og'irligini o'zgartiradi: shuning uchun "policy'da yozilgan" va "amalda ruxsat bor" ikki xil da'vo.

### Least privilege va audit dalili

AWS IAM tavsiyalari: faqat vazifa uchun kerakli ruxsat berish, vaqtinchalik kalitlarni ishlatish, foydalanilmayotgan user, role, ruxsat va kalitlarni `last accessed` ma'lumoti asosida olib tashlash. Auditda har topilma uchun uch xil dalil yig'iladi:

1. **Statik:** policy matni va statement `Sid`, kimga biriktirilgani (user, group, role), boundary va SCP.
2. **Hisoblangan:** aniq action va resource uchun baholash natijasi (modelda `pt.iam.explain` va `lab.cloud.simulate`, real akkauntda IAM policy simulator).
3. **Amaliy:** bu ruxsat ishlatilganmi (CloudTrail, last accessed). Ishlatilmagan keng ruxsatni olib tashlash osonroq himoyalanadi.

ARN va identifikatorlarni to'g'ri o'qish ham dalilning qismi: `AKIA` uzoq muddatli access key, `ASIA` vaqtinchalik, `AIDA` IAM user, `AROA` role identifikatori. User o'chirilib, xuddi shu nom bilan qayta yaratilsa, yangi user'ning noyob ID'si boshqa bo'ladi. Shuning uchun nom bo'yicha yozilgan ruxsat yangi egaga o'tib qolishi mumkin: tahlilda nom bilan birga kim va qachon yaratilganini ham tekshiring.

### Imtiyoz yo'llari: konfiguratsiya auditi

Imtiyoz oshirish bu kursda konfiguratsiya topilmasi sifatida qaraladi: "identity shu ruxsat bilan o'z yoki boshqa principal huquqini kengaytira oladi". Toifalar:

| Toifa | Ruxsat misoli | Nega xavfli | Tuzatish |
|---|---|---|---|
| O'z policy'sini o'zgartirish | `iam:CreatePolicyVersion`, `iam:SetDefaultPolicyVersion` | Policy mazmuni egasi nazoratida | Ruxsatni olib tashlash, policy'ni IaC orqali boshqarish |
| O'ziga policy biriktirish | `iam:AttachUserPolicy`, `iam:PutUserPolicy` | Yangi ruxsat qo'sha oladi | Olib tashlash yoki boundary majburlash |
| Boshqa nomidan hisob ma'lumoti | `iam:CreateAccessKey`, `iam:UpdateLoginProfile` | Boshqa user sifatida ishlaydi | `${aws:username}` resursiga cheklash |
| Role biriktirish | `iam:PassRole` + servisda resurs yaratish | Kuchli role bilan kod ishlaydi | Aniq role ARN va `iam:PassedToService` sharti |
| Kod almashtirish | `lambda:UpdateFunctionCode` | Funksiya role'i huquqi bilan ishlaydi | Aniq funksiya va CI role |

CreatePolicyVersion bo'yicha aniqlik: boshqariladigan policy ko'pi bilan beshta version saqlaydi va default version amalda qo'llaniladi; default'ni o'zgartirishni to'xtatish uchun `CreatePolicyVersion` bilan `SetDefaultPolicyVersion` ikkalasini ham cheklash kerak.

### Audit tartibi

Katta akkauntda policy'larni ketma-ket o'qish samarasiz. Tartib teskari bo'lsa tezroq natija beradi:

1. **Kuchli nishonlarni sanang.** Qaysi user va role administratorga teng huquqqa ega, qaysilari nozik ma'lumotni o'qiydi.
2. **Ularga kim yeta oladi.** Trust policy, PassRole, kodni o'zgartirish va hisob ma'lumotini yaratish ruxsatlari orqali qaysi principal shu nishonga bog'langan.
3. **Kirish nuqtalarini baholang.** Qaysi principal eng oson qo'lga tushadi: uzoq muddatli kalitli CI user, internetga ochiq instance'dagi role, MFA'siz foydalanuvchi.
4. **Chegaralarni tekshiring.** SCP, boundary va session policy qaysi yo'lni haqiqatan yopadi.

Shunda natija "300 ta keng statement" emas, "CI kaliti bitta qadamda administratorga yetadi" ko'rinishida bo'ladi. Bu AD modulidagi imtiyoz grafi bilan bir xil fikr: tugunlar principal'lar, qirralar esa ruxsatlar, baholanadigan narsa esa yo'lning mavjudligi.

### Og'irlikni belgilash

Bir xil toifadagi ikki topilma har xil og'irlikda bo'lishi mumkin. Og'irlik uch omilga bog'liq: boshlang'ich principal'ni egallash ehtimoli, yo'l oxiridagi huquq va aniqlash imkoniyati. Administratorga yetadigan yo'l MFA bilan himoyalangan uchta odamdan boshlansa, o'rtacha; CI kalitidan boshlansa, yuqori yoki kritik. Hisobotda bu mulohazani ochiq yozing: mijoz bahoga rozi bo'lmasa, qaysi omilni boshqacha baholayotganini aytadi.

## Chuqurroq: shartlar, PassRole va tahlil chegaralari

### Condition operatorlari

Condition blokida turli operator va kalitlar o'zaro AND, bitta kalitning qiymatlari OR bilan birlashadi. So'rov kontekstida kalit bo'lmasa, oddiy operator mos kelmaydi, `IfExists` qo'shimchasi esa mos deb hisoblaydi. Shu yerda eng mashhur xato yashiringan. `aws:MultiFactorAuthPresent` kaliti uzoq muddatli (`AKIA`) access key bilan imzolangan so'rovlarda mavjud emas: `Bool ... false` bilan yozilgan Deny ularni to'xtatmaydi. To'g'ri niyat `BoolIfExists` bilan beriladi (kalit yo'q bo'lsa ham Deny ishlaydi). Laboratoriyada buni ko'ramiz.

### PassRole izi

`iam:PassRole` API chaqiruvi emas, balki ruxsat: AWS hujjatiga ko'ra u uchun CloudTrail yozuvi paydo bo'lmaydi. Kim qaysi role'ni biriktirganini resursni yaratgan yoki o'zgartirgan yozuvdan (masalan Lambda'ning `CreateFunction20150331` yozuvi) ko'rasiz. Lambda event nomlariga sana va versiya qo'shilgan bo'lishi mumkin, qidiruv qoidasi buni hisobga olsin.

### Statik tahlil nimani bilmaydi

Model `aws:SourceIp`, sana shartlari, SCP ierarxiyasi, RCP, session policy kombinatsiyalarining hammasini takrorlamaydi. Real akkauntda ham statik tahlil cheklangan: yakuniy javob uchun IAM policy simulator, IAM Access Analyzer va CloudTrail ma'lumoti birga ishlatiladi. Hisobotda har xulosa nimaga tayanganini yozing: "statik baholash", "simulator" yoki "CloudTrail'da kuzatilgan".

## Misol: laboratoriyada IAM auditi

> **Ta'lim maqsadida.** Bu IAM konfiguratsiyasini o'qish va ruxsatlarni baholash faqat kursning o'ylab topilgan akkauntida ko'rsatilgan; real akkauntda egasining yozma ruxsati va kelishilgan scope bilan bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Avval baholashning o'zini ko'ramiz. CI user'ga qaraymiz: u `lambda-report-role`ni passga bera oladimi va istalgan boshqa role'ni-chi?

```pt run
const lab = pt.lab();
for (const [action, res] of [
  ["iam:PassRole", "arn:aws:iam::111122223333:role/lambda-report-role"],
  ["iam:PassRole", "arn:aws:iam::111122223333:role/break-glass-admin"],
  ["cloudtrail:StopLogging", "*"],
]) {
  const d = lab.cloud.simulate("ci-deployer", action, res);
  console.log(action, res.split("/").pop(), "->", d.decision);
  console.log("   ", d.reason);
}
```

```text
iam:PassRole lambda-report-role -> Allow
    barcha chegaralardan o'tdi va Allow bor
iam:PassRole break-glass-admin -> ImplicitDeny
    identity policy'larda Allow yo'q
cloudtrail:StopLogging * -> ExplicitDeny
    explicit Deny: log-himoyasi/#1 (scp)
```

PassRole faqat `lambda-*` nomli role'ga ruxsat beradi: bu toraytirish, lekin naqsh ichiga administrator huquqli role tushib qolgan. `StopLogging` esa SCP'dagi explicit Deny bilan yopilgan, buni ham isbot sifatida yozasiz.

Endi policy'larni lint qilib, administrator darajasigacha yo'llarni ko'ramiz (bu faqat o'qish: audit identity konfiguratsiyani oladi).

```pt run
const lab = pt.lab();
for (const p of lab.cloud.policiesFor("ci-deployer").identity)
  for (const x of pt.iam.lint(p)) console.log("lint:", p.name, x.sid, x.severity, x.issue);
console.log("admin role:", lab.cloud.policiesFor("lambda-report-role").identity.map((p) => p.name).join(", "));
lab.cloud.printPaths("ci-deployer");
lab.cloud.printPaths("s.tursunov");
lab.cloud.printPaths("support-bot");
lab.cloud.printTrail(3);
```

```text
admin role: AdministratorAccess
user/ci-deployer -> role/lambda-report-role
  [PassRole+Lambda] lambda-report-role bilan ishlaydigan yangi funksiya yaratib ishga tushira oladi
     tuzatish: iam:PassRole Resource'ini aniq bitta kam huquqli role'ga cheklang va iam:PassedToService sharti qo'ying
user/s.tursunov -> ADMIN
  [CreatePolicyVersion] o'ziga biriktirilgan dev-self-service policy'sining mazmunini o'zgartira oladi
     tuzatish: iam:CreatePolicyVersion ruxsatini o'z policy'sidan olib tashlang; policy'larni IaC orqali o'zgartiring
user/support-bot: administratorga yo'l topilmadi
bloklangan: user/support-bot [AttachUserPolicy] - permissions boundary support-boundary yangi ruxsatni cheklaydi
 vaqt                 | kim             | event                              | ip           | xato
----------------------+-----------------+------------------------------------+--------------+------
 2026-03-02T04:00:00Z | pentest-auditor | iam:GetAccountAuthorizationDetails | 203.0.113.50 | -
 2026-03-02T04:00:00Z | pentest-auditor | iam:GetAccountAuthorizationDetails | 203.0.113.50 | -
 2026-03-02T04:00:00Z | pentest-auditor | iam:GetAccountAuthorizationDetails | 203.0.113.50 | -
```

Uchta natija uch xil holat:

- `ci-deployer`: lint hech narsa topmadi, yo'l esa bor. `lambda-*` naqshi aniq role emas va `lambda-report-role` administrator policy'siga ega. Xavf bitta statement'da emas, birikmada. Topilma: dalil (ikki statement va role policy'si), ta'sir (CI kaliti sizsa administrator darajasi), tuzatish (PassRole'ni bitta kam huquqli role'ga, `iam:PassedToService` bilan).
- `s.tursunov`: o'z policy'sining version'ini yarata oladi. Ruxsatning o'zi yetarli dalil, hech narsa o'zgartirilmaydi.
- `support-bot`: `AttachUserPolicy` bor, lekin permissions boundary yangi ruxsatni cheklaydi. Bu "yopiq yo'l" hisobotda ham foydali: mijoz qaysi nazorat ishlayotganini biladi.

Jurnalda `iam:GetAccountAuthorizationDetails` ko'rinadi: audit identity konfiguratsiyani o'qiganida ham iz qoldiradi.

Endi MFA sharti. `dev-self-service`da `iam:*` ni MFA'siz taqiqlaydigan Deny bor. Access key bilan ishlaydigan user uchun baholash:

```pt run
const lab = pt.lab();
const req = { principal: "arn:aws:iam::111122223333:user/s.tursunov", action: "iam:CreatePolicyVersion",
  resource: "arn:aws:iam::111122223333:policy/dev-self-service", context: {} };
const before = pt.iam.evaluate(req, lab.cloud.policiesFor("s.tursunov"));
console.log("Bool bilan:", before.decision);
const st = lab.cloud.world.policies["dev-self-service"].Statement.find((s) => s.Sid === "MfaBoLmasaTaqiq");
st.Condition = { BoolIfExists: { "aws:MultiFactorAuthPresent": "false" } };
const after = pt.iam.evaluate(req, lab.cloud.policiesFor("s.tursunov"));
console.log("BoolIfExists bilan:", after.decision);
console.log(after.reason);
console.log("yo'l qoldimi:", lab.cloud.privescPaths("s.tursunov").paths.length);
```

```text
Bool bilan: Allow
BoolIfExists bilan: ExplicitDeny
explicit Deny: dev-self-service/MfaBoLmasaTaqiq (identity)
yo'l qoldimi: 0
```

Birinchi natija: kalit kontekstda yo'q, Deny mos kelmadi va ruxsat ochiq qoldi. `BoolIfExists` bilan yo'l yopildi: bu retest. Lekin bu kompensatsion chora. Asosiy tuzatish o'z policy'sini o'zgartirish ruxsatini olib tashlash, MFA sharti esa qo'shimcha qatlam. Model o'zgarishi haqiqiy akkauntni o'zgartirmaydi; real engagement'da tuzatishni mijoz o'zi qiladi.

### Mashq: baholash funksiyasi

Uch xil policy turini baholaydigan funksiyani yozing. Starter faqat identity policy'ni ko'radi.

```pt run
type St = { Effect: "Allow" | "Deny"; Action: string; Resource: string };
type Pol = { name: string; Statement: St[] };
type Req = { action: string; resource: string };
type Sets = { identity: Pol[]; boundary?: Pol; resource?: Pol };

function decide(req: Req, set: Sets): string {
  // TODO: Deny birinchi, keyin resource, keyin identity va boundary
  const all = set.identity.flatMap((p) => p.Statement);
  const ok = all.some((s) => s.Effect === "Allow" && pt.iam.matchAction(s.Action, req.action) && pt.iam.matchResource(s.Resource, req.resource));
  return ok ? "Allow" : "ImplicitDeny";
}

const read: Pol = { name: "read", Statement: [{ Effect: "Allow", Action: "s3:Get*", Resource: "*" }] };
console.log(decide({ action: "s3:GetObject", resource: "arn:aws:s3:::avtopark-telemetry/a.json" }, { identity: [read] }));
```

```pt test
const rq = { action: "s3:GetObject", resource: "arn:aws:s3:::avtopark-backups/db.dump" };
const mk = (Effect: "Allow" | "Deny", Action: string, Resource = "*") => ({ name: "p", Statement: [{ Effect, Action, Resource }] });
check("oddiy Allow", () => decide(rq, { identity: [mk("Allow", "s3:*")] }) === "Allow");
check("Deny hammasidan ustun", () => decide(rq, { identity: [mk("Allow", "s3:*"), mk("Deny", "s3:Get*")] }) === "ExplicitDeny");
check("boundary cheklaydi", () => decide(rq, { identity: [mk("Allow", "s3:*")], boundary: mk("Allow", "ec2:*") }) === "ImplicitDeny");
check("resource policy o'zi yetadi", () => decide(rq, { identity: [], resource: mk("Allow", "s3:GetObject") }) === "Allow");
check("resource'dagi Deny ham ishlaydi", () => decide(rq, { identity: [mk("Allow", "s3:*")], resource: mk("Deny", "s3:GetObject") }) === "ExplicitDeny");
check("boshqa resurs mos kelmaydi", () => decide(rq, { identity: [mk("Allow", "s3:*", "arn:aws:s3:::avtopark-telemetry/*")] }) === "ImplicitDeny");
```

## Qachon qo'llamaslik kerak

**Isbot uchun yozadigan amal qilmang.** Policy version yaratish, role biriktirilgan funksiya ishga tushirish yoki user'ga kalit yaratish production holatini o'zgartiradi, iz qoldiradi va orqaga qaytarilmasligi mumkin. Konfiguratsiya va baholash natijasi yetarli; mijoz amaliy isbot talab qilsa, u alohida yozma kelishuv va o'quv akkauntda qilinadi.

**Lint natijasini hisobot deb bermang.** `*` belgisi kontekstsiz baholanmaydi: ba'zi List va Describe amallari resurs darajasida cheklanmaydi. Har topilmani principal, biriktirilish va chegara bilan tekshiring.

**Faqat identity policy'ga qaramang.** Resource policy, trust policy, SCP va boundary natijani butunlay o'zgartiradi. Ular o'qib bo'lmasa, hisobotda "tekshirilmadi" deb yozing.

**Tuzatishni ko'r-ko'rona tavsiya qilmang.** Ishlayotgan pipeline'dan ruxsatni olib tashlash uni to'xtatadi. Last accessed va CloudTrail'ga tayanib toraytirishni, keyin kuzatuvni tavsiya qiling.

## Himoyachi nuqtai nazaridan

Aniqlash CloudTrail management event'lariga tayanadi. Kuzatiladigan yozuvlar: `CreatePolicyVersion`, `SetDefaultPolicyVersion`, `AttachUserPolicy`, `PutUserPolicy`, `UpdateAssumeRolePolicy`, `CreateAccessKey`, `UpdateLoginProfile`, va Lambda uchun `CreateFunction20150331` hamda `UpdateFunctionCode20150331v2`. IAM global xizmat bo'lgani uchun uning yozuvlari `us-east-1` regionida ko'rinadi. Alert qoidasi "kim" bilan birga "qayerdan" va "odatdami" ni ham so'rasin: IaC pipeline'dan tashqaridan kelgan IAM o'zgarishi alohida e'tiborga loyiq.

Mustahkamlash: foydalanuvchilar uchun IAM Identity Center va vaqtinchalik kalit, imtiyozli role'larga boundary va MFA sharti (`BoolIfExists`), xizmat role'lari bo'yicha alohida PassRole ruxsati, SCP bilan log o'chirishni taqiqlash, foydalanilmagan kalit va role'larni davriy olib tashlash. ATT&CK'da bulut akkauntidan noto'g'ri foydalanish T1078.004 (Cloud Accounts) ostida ko'riladi; kamaytirish choralari orasida MFA va imtiyozli ruxsatlarni muntazam ko'rib chiqish bor.

```bash
# Policy egasi o'z akkauntida tekshiradi
aws iam get-account-authorization-details > iam-snapshot.json
aws iam simulate-principal-policy --policy-source-arn <principal-arn> --action-names iam:PassRole
```

Keyingi dars ruxsatlarning yana bir manbasi, instance ichidagi vaqtinchalik kalitlar beradigan metadata servisi haqida.

## Xulosa

- Explicit Deny hammasidan ustun; SCP va boundary huquq bermaydi, faqat chegaralaydi; bir akkauntda identity va resource policy birlashadi.
- Xavf ko'pincha bitta statement'da emas, birikmada: keng PassRole va administrator role, o'z policy'sini o'zgartirish ruxsati.
- Har topilma dalil (policy, biriktirilish, baholash), ta'sir va aniq tuzatish bilan yoziladi; yozadigan isbot kerak emas.
- `aws:MultiFactorAuthPresent` uzoq muddatli access key so'rovida yo'q: `Bool` Deny ishlamaydi, `BoolIfExists` kerak.
- PassRole alohida CloudTrail yozuvi qoldirmaydi: resurs yaratish va o'zgartirish yozuvlarini kuzating.
