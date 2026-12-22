---
n: 71
slug: cloud-loglari
title: "Cloud audit loglari: harakatlarimiz qanday ko'rinadi"
summary: "CloudTrail yozuvining asosiy maydonlari, management va data event farqi, Event history va trail, jurnal yaxlitligi; Kubernetes audit log bosqichlari, darajalari va annotatsiyalari. Laboratoriyada o'z enumeratsiyamiz qoldirgan iz o'qiladi, ko'rinmay qolgan amallar topiladi va oddiy aniqlash qoidasi yoziladi."
duration: 55
sources:
  - id: aws-cloudtrail
    note: "Event history: 90 kunlik management event'lar; trail va CloudTrail Lake; yozuv usullari"
  - id: aws-cloudtrail-events
    note: "Yozuv maydonlari: eventTime (UTC), userIdentity, sourceIPAddress, userAgent, errorCode, eventCategory, managementEvent, readOnly, eventID"
  - id: k8s-audit
    note: "Audit bosqichlari, None/Metadata/Request/RequestResponse darajalari, birinchi mos qoida, policy fayli bo'lmasa hech narsa yozilmasligi"
quiz:
  - q: "Mijoz so'raydi: \"pentester S3 bucket'dan qaysi obyektlarni o'qiganini CloudTrail'dan ko'ring\". Trail'da data event'lar yoqilmagan. To'g'ri javob qaysi?"
    options:
      - "Event history'da 90 kun davomida hamma o'qilgan obyektlar ro'yxati saqlanadi"
      - "Obyekt amallari yozilmagan: buni topilma qilib, o'z log'imiz bilan solishtiramiz"
      - "Trail'da yozuv yo'qligi pentester birorta ham obyektni o'qimaganini isbotlaydi"
      - "Trail yoqilgan bo'lsa, `GetObject` management event sifatida baribir yoziladi"
    answer: 1
    explain: "Trail va event data store'lar default holatda data event'larni yozmaydi, Event history esa faqat management event'lar. Yozuv yo'qligi hech narsa bo'lmaganini isbotlamaydi: bu ko'rinmaslik topilmasi."
  - q: "CloudTrail'da bitta identity'dan qisqa vaqtda `iam`, `ec2`, `cloudtrail` bo'yicha bir nechta `AccessDenied` bor. Eng to'g'ri talqin?"
    options:
      - "Hujum aniq isbotlangan: bu identity'ni darhol o'chirib, insidentni e'lon qilish kerak"
      - "Oddiy shovqin: rad etilgan so'rovlar hech narsani o'zgartirmagani uchun e'tibor shart emas"
      - "Huquq chegarasini sinash gumoni: egasi, manba IP va o'zgarish oynasi bilan tekshiriladi"
      - "CloudTrail xatosi: bitta identity bir vaqtda bir necha servisga murojaat qila olmaydi"
    answer: 2
    explain: "Turli servislardagi ketma-ket rad javoblari odatiy ilovaga xos emas. Lekin CI yangilanishi yoki noto'g'ri policy ham shunday ko'rinishi mumkin, shuning uchun bu signal, hukm emas."
  - q: "`eventTime` `2026-03-02T04:00:00Z`, mijoz jamoasi esa hodisani Toshkent vaqti bilan 09:00 da ko'rdik, deydi. Qanday tushuntirasiz?"
    options:
      - "Bir xil payt: CloudTrail UTC'da, Toshkent UTC+5"
      - "Ikki xil hodisa: oralarida besh soatlik farq bor"
      - "CloudTrail yozuvni besh soat kechiktirib qayd etadi"
      - "Jurnal soxta: vaqt mijoz ko'rganiga mos kelmayapti"
    answer: 0
    explain: "eventTime UTC'da. Timeline va hisobotda vaqt zonasi aniq yoziladi, aks holda o'z harakatingizni begonaniki bilan adashtirasiz."
  - q: "Kubernetes API serveri `--audit-policy-file` siz ishga tushirilgan. Bu haqda nima deyish mumkin?"
    options:
      - "Sukut siyosati barcha so'rovlarni `Metadata` darajasida yozib boradi"
      - "Sukut bo'yicha faqat klaster holatini o'zgartiradigan so'rovlar yoziladi"
      - "Sukut bo'yicha faqat rad etilgan va xato bilan tugagan so'rovlar yoziladi"
      - "Audit event'lar umuman yozilmaydi: bu jiddiy kuzatuv bo'shlig'i hisoblanadi"
    answer: 3
    explain: "Hujjat: flag berilmasa hodisalar yozilmaydi. Boshqariladigan klasterlarda audit provayder sozlamasi bilan yoqiladi, uni ham alohida tekshiring."
  - q: "Audit policy'da birinchi qoida `secrets` uchun `RequestResponse`. Nima uchun bu yomon tavsiya?"
    options:
      - "`RequestResponse` darajasi Secret'larga qo'llanmaydi, qoida shunchaki e'tiborsiz qoladi"
      - "Secret qiymatlari audit log'ga tushib, log'ning o'zi yangi sir manbasiga aylanadi"
      - "Qoidalar tartibi ahamiyatsiz, shuning uchun uni birinchi qilib qo'yishdan foyda yo'q"
      - "Bu daraja so'rov tanasini yozadi, lekin kim yuborganini va qachonligini yozmaydi"
    answer: 1
    explain: "Metadata foydalanuvchi, vaqt, resurs va verb'ni beradi, so'rov va javob tanasisiz. Javobi bilan yozilgan Secret jurnaldan o'qiladi."
  - q: "Pentest paytida ko'rilgan `AccessDenied` yozuvlarining bir qismi sizniki emas, boshqa IP'dan. Nima qilasiz?"
    options:
      - "Aloqa rejasidagi kontaktga darhol xabar berib, o'z harakat jurnalingizni ham yuborasiz"
      - "Ishni davom ettirib, begona yozuvlarni engagement oxiridagi hisobotda eslatasiz"
      - "Avval o'sha IP'ni o'zingiz skanerlab, kimligini aniqlagach mijozga xabar berasiz"
      - "Natijalarni chalkashtirmaslik uchun o'sha begona yozuvlarni jurnaldan o'chirasiz"
    answer: 0
    explain: "Bu real insident belgisi bo'lishi mumkin: kutmasdan xabar beriladi (3-darsdagi deconfliction). Begona IP scope'da emas, jurnalga esa hech qachon tegilmaydi."
task:
  title: "CloudTrail'dan aniqlash qoidasi"
  prompt: |
    `alerts(events)` funksiyasini yozing. U CloudTrail yozuvlari massivini oladi. Faqat `recorded` true bo'lgan yozuvlar ko'rinadi (qolganlari jurnalda yo'q). Ikki qoida:

    1. Bitta identity (`userName`, bo'lmasa `type`) kamida 3 ta **turli** `eventName` bo'yicha `errorCode` olgan bo'lsa: `"enum:<identity>"`.
    2. Anonim (`userIdentity.accountId === "anonymous"`) va `errorCode` siz so'rov bo'lsa: `"anon:<bucketName>"`.

    Natija takrorsiz va alifbo tartibida.
  lang: ts
  starter: |
    function alerts(events: any[]): string[] {
      const out: string[] = [];
      // TODO: recorded, turli eventName va anonim muvaffaqiyatli so'rov
      for (const e of events)
        if (e.errorCode) out.push("enum:" + e.userIdentity.userName);
      return out;
    }

    const lab = pt.lab();
    lab.cloud.enumerate(lab.cloud.whoami("AKIAIOSFODNN7EXAMPLE"));
    console.log(alerts(lab.cloud.cloudtrail({ all: true })));
  solution: |
    function alerts(events: any[]): string[] {
      const denied = new Map<string, Set<string>>();
      const out = new Set<string>();
      for (const e of events.filter((x) => x.recorded)) {
        const who = e.userIdentity.userName ?? e.userIdentity.type;
        if (e.errorCode) {
          if (!denied.has(who)) denied.set(who, new Set());
          denied.get(who)!.add(e.eventName);
        } else if (e.userIdentity.accountId === "anonymous") out.add("anon:" + e.requestParameters.bucketName);
      }
      for (const [who, names] of denied) if (names.size >= 3) out.add("enum:" + who);
      return [...out].sort();
    }

    const lab = pt.lab();
    lab.cloud.enumerate(lab.cloud.whoami("AKIAIOSFODNN7EXAMPLE"));
    console.log(alerts(lab.cloud.cloudtrail({ all: true })));
  solutionNotes: |
    - Turli `eventName` sanaladi: bitta noto'g'ri sozlangan ilova bir xil amalni yuz marta qayta urinishi mumkin, u enumeratsiyaga o'xshamaydi.
    - `recorded` false yozuvlarni hisobga olish o'zini aldash: real SOC ularni ko'rmaydi.
    - Real qoidada vaqt oynasi, ruxsat etilgan CI manzillari va istisnolar ham bo'ladi; 3 chegarasi o'quv qiymati.
  checklist:
    - "Yozilmagan (recorded false) hodisalar hisobga olinmaydi"
    - "Bir xil eventName takrorlanishi chegarani oshirmaydi"
    - "Anonim rad etilgan so'rov anon alertini bermaydi"
    - "Natija takrorsiz va tartiblangan"
---

## Muammo

Baholash oxirida Avtopark SOC rahbari so'raydi: "Siz ishlayotganda bizda birorta alert chiqmadi. Siz nima qilganingizni qayerdan ko'ramiz?" Javob "CloudTrail yoqilgan" bo'lsa, savol ochiq qoladi. Yoqilgan bo'lishi yozilgan degani emas, yozilgan bo'lishi esa kimdir o'qiydi degani emas.

Pentester uchun audit log uch narsaga kerak. Birinchisi, o'z harakatlarini mijoznikidan ajratish: insident bo'lsa, "bu biz edik" deb isbot qilish. Ikkinchisi, aniqlash bo'shliqlarini topish: qaysi amal iz qoldirmadi. Uchinchisi, har topilmaga himoyachi uchun "qayerda ko'rasiz" qatorini yozish. Izni yashirish yoki log'ni o'chirish bu kursda ko'rib chiqilmaydi: bizning vazifa aksincha, ko'rinadigan bo'lish va ko'rinmaydigan joyni mijozga ko'rsatish.

## Asosiy g'oya

### CloudTrail: uch yozuv usuli

AWS hujjati uch usulni ajratadi:

- **Event history**: akkaunt yaratilganidan beri avtomatik, har region bo'yicha oxirgi **90 kunlik management event'lar**, o'zgartirib bo'lmaydigan ko'rinishda. Qidiruv bitta atribut bo'yicha.
- **Trail**: hodisalarni S3 bucket'ga (ixtiyoriy CloudWatch Logs'ga) yetkazib boradi, uzoq saqlash va SIEM uchun.
- **CloudTrail Lake**: hodisalarni so'rov qilinadigan omborda saqlaydi.

### Management va data event

| Turi | Nima | Default |
|---|---|---|
| Management | resurslarni boshqarish: `ListUsers`, `CreatePolicyVersion`, `StopLogging` | Event history'da bor |
| Data | resurs ichidagi amallar: S3 `GetObject`, `ListObjects`, Lambda `Invoke` | trail'da default yozilmaydi, pullik |

Shu farq eng ko'p uchraydigan bo'shliq: bucket'dan ma'lumot olib chiqilishi jurnalda umuman ko'rinmasligi mumkin.

### Yozuvning o'qiladigan maydonlari

| Maydon | Nima uchun kerak |
|---|---|
| `eventTime` | so'rov tugagan vaqt, **UTC** |
| `eventSource`, `eventName` | qaysi servis, qaysi amal |
| `userIdentity` | `type` (masalan `IAMUser`, `AssumedRole`), `arn`, `accessKeyId`, rolda `sessionContext` (kim rolni olgan, MFA) |
| `sourceIPAddress`, `userAgent` | qayerdan va qaysi vosita bilan |
| `errorCode` | rad etilgan yoki xato so'rov |
| `eventCategory`, `managementEvent`, `readOnly` | Management yoki Data, faqat o'qishmi |
| `eventID` | hodisani yagona aniqlash |

Vaqtinchalik kalit bilan ishlaganda (`AssumedRole`) asl shaxsni topish uchun `sessionContext.sessionIssuer` va undan oldingi `AssumeRole` yozuvi bilan bog'lash kerak.

### Kubernetes audit log

API server har so'rovni bosqichlarda yozadi: `RequestReceived`, `ResponseStarted` (watch kabi uzun so'rovlar), `ResponseComplete`, `Panic`. Audit policy qoidalari yuqoridan pastga tekshiriladi va **birinchi mos qoida** darajani belgilaydi:

| Daraja | Nima yoziladi |
|---|---|
| `None` | hech narsa |
| `Metadata` | kim, qachon, resurs, verb; tanasiz |
| `Request` | metadata va so'rov tanasi |
| `RequestResponse` | metadata, so'rov va javob tanasi |

`--audit-policy-file` berilmasa, hodisalar umuman yozilmaydi. Avtorizatsiya qarori `authorization.k8s.io/decision` (`allow` yoki `forbid`) va `authorization.k8s.io/reason` annotatsiyalarida turadi.

## Chuqurroq: kechikish, yaxlitlik va ko'r joylar

**Kechikish.** CloudTrail log fayllarini soatiga bir necha marta yetkazadi; hujjat bo'yicha API chaqiruvidan keyin o'rtacha 5 daqiqa atrofida, lekin kafolatsiz. Pentest paytida "alert chiqmadi" degan xulosani kamida shu kechikishdan keyin qiling.

**Yaxlitlik.** Log file integrity validation SHA-256 hash va RSA imzoli digest fayllar yaratadi; `aws cloudtrail validate-logs` fayllar o'zgartirilgan yoki o'chirilganini ko'rsatadi. U log'ni o'chirishni to'smaydi, faqat bilinadigan qiladi. To'sish uchun alohida log akkaunti, bucket policy, Object Lock va `StopLogging` ni taqiqlaydigan SCP ishlatiladi.

**Region va akkaunt.** Trail bitta region uchun bo'lsa, boshqa regiondagi faoliyat ko'rinmaydi. IAM kabi global xizmat hodisalari o'zingiz kutmagan region'da turishi mumkin: qidiruvni bitta region bilan cheklamang.

**Kubernetes'dagi ko'r joylar.** `nodes/proxy` orqali kubelet API'ga kirish audit log'ni chetlaydi (70-dars). Audit policy'da `None` bilan chiqarilgan resurslar ham ko'rinmaydi. Node ichidagi jarayonlar API server'dan o'tmaydi: ular uchun runtime monitoring kerak.

**Secret'lar.** `secrets` uchun `Request` yoki `RequestResponse` darajasi qiymatlarni log'ga ko'chiradi. `Metadata` yetarli.

### Audit policy namunasi

Quyidagi qisqa siyosat tartibning ma'nosini ko'rsatadi: avval sir saqlovchi resurslar `Metadata` darajasida, keyin huquqni o'zgartiradigan obyektlar tanasi bilan, oxirida qolgan hammasi metadata bilan.

```yaml
apiVersion: audit.k8s.io/v1
kind: Policy
omitStages: ["RequestReceived"]
rules:
  - level: Metadata
    resources: [{ group: "", resources: ["secrets", "configmaps", "serviceaccounts/token"] }]
  - level: RequestResponse
    resources: [{ group: "rbac.authorization.k8s.io" }]
  - level: Request
    resources: [{ group: "", resources: ["pods"] }]
  - level: Metadata
```

Tartibni almashtirsangiz natija o'zgaradi: oxirgi umumiy qoida birinchi tursa, qolganlari hech qachon ishlamaydi. `resources: ["pods"]` subresource'larga (`pods/exec`) mos kelmaydi, ular alohida yoziladi yoki umumiy qoidaga qoladi. Audit API server xotirasini ko'proq sarflaydi, shuning uchun daraja ehtiyojga qarab tanlanadi.

### Timeline va deconfliction

Insident savoli tug'ilsa, "bu pentestmi" degan javob uchta manbadan yig'iladi: pentester logbook'i, engagement RoE'si (manba IP va vaqt oynasi) va mijoz jurnali. Bitta belgi yetmaydi. `userAgent` ni mijoz tomoni ishonchli identifikator deb hisoblamasin, chunki uni so'rov yuboruvchi belgilaydi. Ishonchliroq birikma: kelishilgan manba IP, engagement uchun alohida ochilgan identity yoki kalit, va vaqt oynasi. Shuning uchun RoE'da pentesterga alohida kalit berilishi va engagement tugagach bekor qilinishi yoziladi (3-dars). Mijozning mavjud kaliti (masalan sizib chiqqani tasdiqlanayotgan CI kaliti) ishlatilsa, bu alohida kelishiladi va kalit keyin almashtiriladi.

Timeline jadvalida har qator uchun UTC va mahalliy vaqt, `eventID` yoki Kubernetes `auditID`, identity, amal, natija va "alert bo'ldimi" ustuni turadi. `eventID` bilan mijoz har qatorni o'z omboridan topib tekshira oladi.

### Qaysi jurnal qaysi savolga javob beradi

CloudTrail va Kubernetes audit log boshqaruv API'sini ko'radi, ammo hamma narsani emas. Ma'lumot bazasiga SQL so'rov, konteyner ichidagi jarayon yoki pod'dan tashqariga ochilgan ulanish bu jurnallarda yo'q. Ular uchun baza audit'i, runtime monitoring va VPC Flow Logs kabi alohida manbalar kerak. Hisobotda "cloud loglar tekshirildi" deb umumiy yozish o'rniga har manbani va qamrovini nomlang.

| Savol | Manba |
|---|---|
| Kim IAM policy'ni o'zgartirdi | CloudTrail management event |
| Bucket'dan qaysi obyekt o'qildi | CloudTrail data event yoki S3 server access log |
| Klasterda kim Secret o'qidi | Kubernetes audit log |
| Pod ichida qaysi jarayon ishga tushdi | runtime monitoring (audit log emas) |
| Instance qayerga ulandi | VPC Flow Logs |

Baholashda jurnalning o'zini ham aktiv deb qarang: uni kim o'qiy oladi, kim o'chira oladi, qancha saqlanadi va SIEM'ga yetib boradimi. Saqlash muddati insidentni aniqlash vaqtidan qisqa bo'lsa, dalil kerak bo'lganda allaqachon yo'q bo'ladi. Bu savollar skan talab qilmaydi: konfiguratsiya va jamoa bilan suhbat orqali javob olinadi, lekin mijoz uchun ko'pincha eng foydali natijalardan biri bo'ladi.

## Misol: o'z izimizni o'qish

> **Ta'lim maqsadida.** Cloud API enumeratsiyasi va imzosiz S3 so'rovi faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real akkauntda ularni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriyadagi namunaviy kalit (AWS hujjatlaridagi soxta ID) bilan cheklangan enumeratsiya qilamiz va jurnalni ochamiz.

```pt run
const lab = pt.lab();
const me = lab.cloud.whoami("AKIAIOSFODNN7EXAMPLE");
lab.cloud.enumerate(me);
lab.cloud.anonymous("avtopark-backups");
lab.cloud.printTrail(20);
console.log("jurnalda:", lab.cloud.cloudtrail().length, " jami so'rov:", lab.cloud.cloudtrail({ all: true }).length);
```

```text
 vaqt                 | kim         | event                        | ip           | xato
----------------------+-------------+------------------------------+--------------+------------------------------
 2026-03-02T04:00:00Z | ci-deployer | sts:GetCallerIdentity        | 203.0.113.50 | -
 2026-03-02T04:00:00Z | ci-deployer | iam:ListUsers                | 203.0.113.50 | AccessDenied
 2026-03-02T04:00:00Z | ci-deployer | iam:ListRoles                | 203.0.113.50 | -
 2026-03-02T04:00:00Z | ci-deployer | s3:ListBuckets               | 203.0.113.50 | -
 2026-03-02T04:01:00Z | ci-deployer | ec2:DescribeInstances        | 203.0.113.50 | Client.UnauthorizedOperation
 2026-03-02T04:01:00Z | ci-deployer | ec2:DescribeSecurityGroups   | 203.0.113.50 | Client.UnauthorizedOperation
 2026-03-02T04:01:00Z | ci-deployer | lambda:ListFunctions20150331 | 203.0.113.50 | -
 2026-03-02T04:02:00Z | ci-deployer | cloudtrail:DescribeTrails    | 203.0.113.50 | AccessDenied
jurnalda: 8  jami so'rov: 12
```

Sakkiz yozuv ko'rinadi, o'n ikkita so'rov yuborilgan. To'rtta `AccessDenied` turidagi javob (EC2 da kodi `Client.UnauthorizedOperation`) SOC uchun aniq naqsh: bitta kalit, ikki daqiqa ichida turli servislarni sinayapti. Vaqt 04:00 ko'rinadi, laboratoriya soati esa Toshkent bo'yicha 09:00: `eventTime` UTC'da.

Yo'qolgan to'rt so'rovni ko'ramiz:

```pt run
const lab = pt.lab();
lab.cloud.enumerate(lab.cloud.whoami("AKIAIOSFODNN7EXAMPLE"));
lab.cloud.anonymous("avtopark-backups");
for (const e of lab.cloud.cloudtrail({ all: true }).filter((x) => !x.recorded))
  console.log(e.eventName, e.userIdentity.userName ?? "anonim", JSON.stringify((e as any).requestParameters));
```

```text
ListObjects ci-deployer {"bucketName":"avtopark-public-assets"}
ListObjects ci-deployer {"bucketName":"avtopark-backups"}
ListObjects ci-deployer {"bucketName":"avtopark-telemetry"}
ListObjects anonim {"bucketName":"avtopark-backups"}
```

Hammasi S3 data event. Eng og'iri oxirgisi: ochiq zaxira bucket'i imzosiz ro'yxatlandi va mijozda bundan iz yo'q. Bu laboratoriya modeli; real akkauntda anonim so'rov yozuvi shakli boshqacha maydonlarga ega bo'lishi mumkin, S3 server access log'i ham alohida manba.

Tavsiya amalda nima berishini sinaymiz:

```pt run
const lab = pt.lab();
lab.cloud.anonymous("avtopark-backups");
console.log("oldin:", lab.cloud.cloudtrail({ eventName: "ListObjects" }).length);
lab.cloud.world.trail.dataEvents = true;
lab.cloud.anonymous("avtopark-backups");
console.log("keyin:", lab.cloud.cloudtrail({ eventName: "ListObjects" }).length);
```

```text
oldin: 0
keyin: 1
```

Data event yoqilgandan keyingi so'rov ko'rinadi, oldingisi esa qaytib tiklanmaydi. Jurnal sozlamasi insidentdan oldin qilinadi.

### Kubernetes tomonida

```pt run
const lab = pt.lab();
lab.cloud.kube("system:serviceaccount:ci:ci-runner", "list", "secrets", "fleet-prod");
lab.cloud.kube("system:serviceaccount:fleet-prod:api-sa", "list", "secrets", "fleet-prod");
for (const e of lab.eng.events({ source: "k8s-audit" })) {
  const d: any = e.data;
  console.log(d.responseStatus.code, d.annotations["authorization.k8s.io/decision"], d.verb, d.objectRef.resource, d.user.username);
}
```

```text
200 allow list secrets system:serviceaccount:ci:ci-runner
403 forbid list secrets system:serviceaccount:fleet-prod:api-sa
```

200 javobli `list secrets` yozuvi 403 dan muhimroq: u muvaffaqiyatli o'qishni bildiradi. CI SA'sidan production Secret'larini ro'yxatlash hech qanday deploy uchun kerak emas, demak alert shartiga aylanadi.

### Mashq: oddiy aniqlash qoidasi

Starter har xatoni enumeratsiya deb hisoblaydi va takror beradi. Qoidani to'g'rilang.

```pt run
function alerts(events: any[]): string[] {
  const out: string[] = [];
  // TODO: recorded, turli eventName va anonim muvaffaqiyatli so'rov
  for (const e of events)
    if (e.errorCode) out.push("enum:" + e.userIdentity.userName);
  return out;
}

const lab = pt.lab();
lab.cloud.enumerate(lab.cloud.whoami("AKIAIOSFODNN7EXAMPLE"));
console.log(alerts(lab.cloud.cloudtrail({ all: true })));
```

```pt test
const ev = (name: string, err?: string, extra: any = {}) => ({ eventName: name, errorCode: err, recorded: true, userIdentity: { userName: "u", type: "IAMUser" }, requestParameters: null, ...extra });
const anon = (recorded: boolean, err?: string) => ev("ListObjects", err, { recorded, userIdentity: { type: "AWSAccount", accountId: "anonymous" }, requestParameters: { bucketName: "b1" } });
check("lab enumeratsiyasi bitta alert beradi", () => { const l = pt.lab(); l.cloud.enumerate(l.cloud.whoami("AKIAIOSFODNN7EXAMPLE")); return JSON.stringify(alerts(l.cloud.cloudtrail({ all: true }))) === JSON.stringify(["enum:ci-deployer"]); });
check("bir xil amal takrori enumeratsiya emas", () => alerts([ev("A", "AccessDenied"), ev("A", "AccessDenied"), ev("A", "AccessDenied")]).length === 0);
check("uch xil amal enum beradi", () => alerts([ev("A", "AccessDenied"), ev("B", "AccessDenied"), ev("C", "AccessDenied")])[0] === "enum:u");
check("yozilgan anonim so'rov alert beradi", () => alerts([anon(true)])[0] === "anon:b1");
check("yozilmagan anonim so'rov ko'rinmaydi", () => alerts([anon(false)]).length === 0);
check("rad etilgan anonim so'rov anon emas", () => alerts([anon(true, "AccessDenied")]).length === 0);
```

## Qachon qo'llamaslik kerak

- **Jurnaldan "hech narsa bo'lmadi" xulosasini chiqarish.** Yozuv yo'qligi data event, boshqa region yoki audit policy sababli bo'lishi mumkin. Avval qamrovni tekshiring.
- **Log'ni sinov uchun o'chirish.** `StopLogging` yoki audit policy'ni o'zgartirish himoyani zaiflashtiradi va 278-4 ga oid xatar tug'diradi (2-dars). Konfiguratsiyani o'qib baholang.
- **Hamma data event'larni ko'r-ko'rona yoqish.** Hajm va narx katta. Maxfiy bucket'lardan boshlang.
- **Jurnalni himoyasiz ko'chirish.** Unda ARN, IP, ba'zan so'rov parametrlari bor. Hisobotga faqat kerakli, niqoblangan qismini oling (8-dars).
- **Bitta naqshni hukm deb qabul qilish.** `AccessDenied` seriyasi CI yangilanishidan ham chiqadi; egasi bilan tasdiqlang.

## Himoyachi nuqtai nazaridan

Sozlamani egasi quyidagicha tekshiradi:

```bash
# trail bormi, qaysi event'lar yoziladi
aws cloudtrail describe-trails
aws cloudtrail get-event-selectors --trail-name avtopark-trail
# oxirgi management event'lardan bitta atribut bo'yicha qidiruv
aws cloudtrail lookup-events --lookup-attributes AttributeKey=Username,AttributeValue=ci-deployer
```

Birinchi navbatda yoqiladigan alert'lar: `StopLogging`, `DeleteTrail`, `UpdateTrail` va event selector o'zgarishi; IAM policy va access key yaratilishi; bitta identity'dan ketma-ket rad javoblar; kutilmagan IP'dan CI kaliti; Kubernetes'da `rolebindings` o'zgarishi va `secrets` ustida `list`.

Engagement davomida pentester o'z jurnalini yuritadi: vaqt (zonasi bilan), manba IP (`203.0.113.50`), identity, amal va nishon. Hisobot oxirida mijozga shu ro'yxat beriladi va ikki ustun solishtiriladi: biz nima qildik, sizda nima ko'rindi, qaysi biri alert berdi. Ko'rinmagan har qator alohida topilma yoki tavsiya bo'ladi. Aniqlashni purple team tartibida tekshirish 85-86 darslarda davom etadi.

Ko'rinmaslik topilmasi ham oddiy topilma shaklida yoziladi: dalil (`data events: yo'q`), ta'sir (zaxira bucket'idan o'qishni aniqlab va tekshirib bo'lmaydi), tuzatish (maxfiy bucket'lar uchun data event, alohida log akkaunti) va retest (kelishilgan sinov so'rovidan keyin yozuv paydo bo'lishi). Aniqlash qoidasining o'zi ham sinaladi: yoqilgan, lekin hech qachon ishlamagan alert himoya emas. Qoida egasi, javob beradigan navbatchi va javob muddati aniq bo'lsin (DevOps kursining 108 va 109-darslari).

## Xulosa

- CloudTrail management va data event'lari farqli: ikkinchisi default yozilmaydi, ko'rinmaslik topilma bo'ladi.
- Event history 90 kunlik management event'lar; uzoq saqlash va yaxlitlik uchun trail, validation va alohida log akkaunti kerak.
- Kubernetes audit policy bo'lmasa hech narsa yozilmaydi; birinchi mos qoida darajani belgilaydi, Secret'lar uchun Metadata.
- Vaqt UTC, yetkazish kechikadi: timeline'ni shunga qarab tuzing.
- O'z harakatlaringiz jurnali va mijoz jurnalini solishtirish engagement natijasining bir qismi.
