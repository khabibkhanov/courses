---
n: 67
slug: metadata-imds
title: "Metadata servislari va vaqtinchalik kalitlar (IMDSv2)"
summary: "EC2 instance ichidagi metadata servisi nima beradi, role kalitlari qayerdan keladi va nega SSRF uni xavfli qiladi. IMDSv1 bilan IMDSv2 farqi: session token, TTL, X-Forwarded-For tekshiruvi va hop limit. Laboratoriyada ikki instance'ning sozlamasi tekshiriladi, himoyachi izi ko'rsatiladi, tuzatish va retest qilinadi."
duration: 55
sources:
  - id: aws-imds
    note: "IMDSv1 va IMDSv2, PUT orqali session token, TTL 1 soniyadan 6 soatgacha, X-Forwarded-For bo'lsa PUT rad etilishi, javob hop limit'i sukut bo'yicha 1"
  - id: aws-temp-creds
    note: "Vaqtinchalik kalitlar: muddatli, avtomatik yangilanadi, uzoq muddatli kalit saqlash shart emas"
  - id: attack-t1552-005
    note: "Cloud Instance Metadata API: VM ichidan yoki SSRF orqali metadata so'rash; o'chirish, eski versiyani cheklash, tarmoq filtri"
quiz:
  - q: "IMDSv2 `required` qilingan instance'ga token'siz `GET /latest/meta-data/` yuborilsa?"
    options:
      - "200 va ma'lumot qaytadi"
      - "401 Unauthorized"
      - "Instance qayta ishga tushadi"
      - "So'rov IMDSv1 sifatida qabul qilinadi"
    answer: 1
    explain: "`HttpTokens=required` bo'lganda token'siz yoki muddati o'tgan token bilan so'rov 401 oladi."
  - q: "SSRF'ga qarshi IMDSv2 nega yordam beradi?"
    options:
      - "IMDSv2 da metadata manzili o'zgaradi va eski manzilga yuborilgan SSRF so'rovi yetib bormaydi"
      - "IMDSv2 javoblari shifrlanadi, SSRF orqali olingan matnni hujumchi o'qiy olmaydi"
      - "IMDSv2 da role kalitlari metadata xizmatidan olib tashlanadi va SSRF bo'sh javob oladi"
      - "Token uchun PUT va maxsus header kerak, ko'p SSRF zaifligi esa faqat oddiy GET yubora oladi"
    answer: 3
    explain: "Bu chuqur himoya, SSRF'ni tuzatmaydi: ilova kodi to'liq HTTP so'rov yasay oladigan bo'lsa, token olishi mumkin. SSRF ilova darajasida ham yopiladi (AppSec 28-darsi)."
  - q: "Instance'da konteyner ishlaydi (bridge tarmog'i), hop limit 1. Konteyner token olmoqchi. Nima bo'ladi?"
    options:
      - "Javob konteynerga yetib bormaydi: bridge qo'shimcha sakrash, hop limit esa 1"
      - "Token oladi: konteyner instance ichida ishlagani uchun hop limit unga qo'llanmaydi"
      - "401 qaytadi: IMDS konteynerdan kelgan PUT so'rovini `User-Agent` bo'yicha rad etadi"
      - "Token oladi, lekin bridge tufayli uning muddati 1 soniya bo'lib, darhol eskiradi"
    answer: 0
    explain: "PUT javobining hop limit'i IP darajasida: bridge orqali konteyner yana bir hop. Shuning uchun konteynerlarga metadata kerak bo'lmasa 1 qoldiriladi, kerak bo'lsa ongli ravishda oshiriladi."
  - q: "IMDSv1 so'rovlarini qayerdan izlash kerak?"
    options:
      - "CloudTrail'dagi IMDS'ga yuborilgan har bir `GET` so'rovining yozuvlaridan"
      - "IAM credential report'dagi role kalitlarining oxirgi ishlatilgan sanasidan"
      - "`MetadataNoToken` metrikasidan hamda instance ichidagi host telemetriyasidan"
      - "Security group va VPC Flow Logs'dagi metadata manziliga ketgan paketlardan"
    answer: 2
    explain: "IMDS so'rovlari instance ichida qoladi va CloudTrail'ga yozilmaydi. `MetadataNoToken` IMDSv1 chaqiruvlari sonini ko'rsatadi; keyin o'g'irlangan kalit ishlatilsa, u CloudTrail'da ko'rinadi."
  - q: "GuardDuty `InstanceCredentialExfiltration.OutsideAWS` topilmasi nimani bildiradi?"
    options:
      - "Instance'dagi eskirgan paketga tashqi tarmoqdan ulanishga urinish qayd etilgan"
      - "Instance'da IMDSv2 talabi yoqilmagan va metadata tashqi tarmoqdan ochiq turibdi"
      - "Instance'ga biriktirilgan role o'chirilgan, lekin ilova hali o'shani so'rayapti"
      - "Instance'ning vaqtinchalik kaliti AWS'dan tashqaridagi host'da ishlatilgan"
    answer: 3
    explain: "Bu kalit ko'chirilganiga kuchli ishora. Qonuniy sabab (tarmoq egress'i lokal gateway orqali) bo'lsa, suppression qoidasi yoziladi."
  - q: "Instance role kalitlari sizgani shubhasi bor. Eng to'g'ri javob?"
    options:
      - "Role sessiyalarini bekor qilish, sizish manbasini tuzatish va CloudTrail'ni tekshirish"
      - "Vaqtinchalik kalit o'zi eskiradi: muddati tugashini kutib, keyin CloudTrail'ni ko'rish"
      - "Instance'ni qayta ishga tushirish: shunda avval berilgan barcha tokenlar yaroqsiz bo'ladi"
      - "Akkauntdagi IAM user parollarini almashtirish: role kalitlari o'sha parolga bog'langan"
    answer: 0
    explain: "Vaqtinchalik kalit muddati tugagunga qadar ishlaydi; `aws:TokenIssueTime` sharti bilan oldingi sessiyalarni rad etish mumkin. Sabab (masalan SSRF) tuzatilmasa, yangi kalit ham sizadi."
task:
  title: "IMDS sozlamasi xavfini baholash"
  prompt: |
    `imdsRisk(opt)` funksiyasini yozing. `opt`: `{ endpoint, httpTokens, hopLimit, hasRole, runsContainers }`. Qaytadi `"low"`, `"medium"` yoki `"high"`:

    1. Endpoint `disabled` yoki role yo'q bo'lsa: `"low"`.
    2. `httpTokens` `optional` bo'lsa: `"high"`.
    3. `hopLimit` 1 dan katta bo'lsa (konteyner bor yoki yo'qligidan qat'i nazar): `"medium"`.
    4. Aks holda: `"low"`.
  lang: ts
  starter: |
    type Opt = { endpoint: "enabled" | "disabled"; httpTokens: "optional" | "required"; hopLimit: number; hasRole: boolean; runsContainers: boolean };

    function imdsRisk(opt: Opt): string {
      // TODO: tartibga e'tibor bering
      if (opt.hopLimit > 1) return "medium";
      return "low";
    }

    console.log(imdsRisk({ endpoint: "enabled", httpTokens: "optional", hopLimit: 2, hasRole: true, runsContainers: false }));
  solution: |
    type Opt = { endpoint: "enabled" | "disabled"; httpTokens: "optional" | "required"; hopLimit: number; hasRole: boolean; runsContainers: boolean };

    function imdsRisk(opt: Opt): string {
      if (opt.endpoint === "disabled" || !opt.hasRole) return "low";
      if (opt.httpTokens === "optional") return "high";
      if (opt.hopLimit > 1) return "medium";
      return "low";
    }

    console.log(imdsRisk({ endpoint: "enabled", httpTokens: "optional", hopLimit: 2, hasRole: true, runsContainers: false }));
  solutionNotes: |
    - Avval "zarar qiladigan narsa bormi" tekshiriladi: endpoint yopiq yoki role yo'q bo'lsa kalit ham yo'q.
    - IMDSv1 hop limit'dan jiddiyroq, shuning uchun oldin turadi.
    - Konteyner borligi xavfni yo'qotmaydi: kerak bo'lsa, hisobotda qasddan qoldirilgani va sababi yoziladi. Shu sabab ikkala holat ham "medium".
    - Metadata'da boshqa nozik ma'lumot (masalan user data) bo'lishi mumkin: role yo'qligi hamma narsa xavfsiz degani emas.
  checklist:
    - "endpoint disabled bo'lsa low"
    - "role bo'lmasa low"
    - "optional token high"
    - "hop limit 2 va v2 medium"
---

## Muammo

`reports-web` instance'ida hisobot ilovasi ishlaydi. Unga S3'dan telemetriya o'qish uchun IAM role biriktirilgan. Dasturchi savoli: "Kodda kalit yo'q, `.env`da ham yo'q. Unda ilova S3'ga qanday kiradi?" Javob: instance ichidagi metadata servisidan vaqtinchalik kalit oladi, AWS SDK buni o'zi qiladi.

Shu qulaylik ikkinchi savolni tug'diradi: ilovada SSRF bo'lsa, ya'ni server foydalanuvchi bergan manzilga so'rov yuborsa, nima bo'ladi? AppSec kursining 28-darsidan bilasiz: server ichki manzillarga, jumladan metadata servisiga ham yetadi. Audit vazifasi ilovani buzish emas, balki "agar SSRF bo'lsa, metadata himoyalanganmi" va "role qancha huquq beradi" savollariga dalil bilan javob berish.

Keng tarqalgan xato: "SSRF topilmadi, demak metadata muammo emas" yoki "IMDSv2 yoqilgan, demak xavf yo'q". Ikkalasi ham yarim haqiqat.

## Asosiy g'oya

### Metadata servisi

Instance Metadata Service (IMDS) instance ichidan `169.254.169.254` manzilida (IPv6'da `fd00:ec2::254`) ishlaydi va instance haqida ma'lumot beradi: ID, tarmoq, user data va eng muhimi, biriktirilgan role'ning vaqtinchalik kalitlari (`/latest/meta-data/iam/security-credentials/` ostida). Bu manzil link-local: u tashqaridan ko'rinmaydi, faqat instance ichidagi jarayonlar yetadi.

Vaqtinchalik kalitlar STS tomonidan beriladi: access key ID `ASIA` bilan boshlanadi, maxfiy kalit va session token bilan birga keladi va muddati tugaydi. Ilovada uzoq muddatli kalit saqlash kerak bo'lmaydi; bu katta yaxshilanish, chunki kalit repo va diskka tushmaydi. Lekin metadata'ga yetgan har jarayon shu role nomidan ishlaydi.

### IMDSv1 va IMDSv2

IMDSv1 oddiy so'rov-javob: `GET` yuborasiz, ma'lumot qaytadi. IMDSv2 sessiyaga asoslangan: avval `PUT /latest/api/token` bilan muddatli token olinadi (muddati 1 soniyadan 6 soatgacha, `X-aws-ec2-metadata-token-ttl-seconds` header'ida), keyin har `GET`da `X-aws-ec2-metadata-token` header'i beriladi. Qo'shimcha himoyalar:

- `X-Forwarded-For` bor `PUT` rad etiladi: ochiq proxy yoki WAF ortidan token olishni qiyinlashtiradi.
- `PUT` javobining IP hop limit'i sukut bo'yicha 1: javob instance'dan tashqariga (yoki qo'shimcha tarmoq qatlami ortidagi konteynerga) yetib bormaydi.
- Token faqat o'sha instance'da amal qiladi.

Sukut bo'yicha qaysi versiya ishlashi AMI va akkaunt darajasidagi sozlamaga bog'liq. Audit har instance'ning `HttpTokens`, `HttpPutResponseHopLimit` va `HttpEndpoint` qiymatlarini alohida o'qishi kerak.

| Sozlama | Qiymat | Audit xulosasi |
|---|---|---|
| `HttpTokens` | `optional` | IMDSv1 ochiq: oddiy GET'ni majburlaydigan SSRF uchun eng yuqori xavf |
| `HttpTokens` | `required` | IMDSv2; to'liq HTTP so'rov yasay oladigan kod hali xavf |
| `HttpPutResponseHopLimit` | 1 | Konteyner ichidan (qo'shimcha hop) token kelmaydi |
| `HttpPutResponseHopLimit` | 2 va undan yuqori | Konteyner ham token oladi: ehtiyoj bo'lsa qoldiriladi |
| `HttpEndpoint` | `disabled` | Metadata umuman yo'q; role kerak bo'lmasa shu yaxshi |

### Metadata xavfining hajmi

Metadata o'zi zaiflik emas. Xavf = (unga yetish yo'li) x (role huquqlari). `app-ec2-role` faqat telemetriya bucket'ini o'qisa, sizish oqibati cheklangan; role `AdministratorAccess` bo'lsa (laboratoriyada `lambda-report-role` shunday, 66-dars), bitta SSRF butun akkauntga olib boradi. Shuning uchun metadata topilmasini role tahlili bilan birga yozasiz.

## Chuqurroq: aniqlash, bekor qilish va chegara holatlar

### Nega CloudTrail ko'rmaydi

Metadata so'rovlari instance ichida qoladi, AWS API chaqiruvi emas, shuning uchun CloudTrail'ga tushmaydi. Aniqlash uch joydan keladi:

- CloudWatch'dagi `MetadataNoToken` metrikasi: instance'da nechta IMDSv1 chaqiruvi bo'lgani. `optional`dan `required`ga o'tishdan oldin qaysi dastur eski usulni ishlatayotganini topishga ham yordam beradi.
- Host telemetriyasi (EDR, process audit): qaysi jarayon `169.254.169.254`ga ulandi.
- Kalit ishlatilganda CloudTrail: `userIdentity`da role va session, `sourceIPAddress` esa qayerdan ishlatilganini ko'rsatadi. GuardDuty'ning `InstanceCredentialExfiltration.OutsideAWS` topilmasi instance kaliti AWS'dan tashqaridagi host'da ishlatilganini bildiradi.

### Sizgan vaqtinchalik kalit

Vaqtinchalik kalitni "o'chirib" bo'lmaydi: u muddati tugaguncha ishlaydi. Javob chorasi role sessiyalarini bekor qilish: `aws:TokenIssueTime` shartli Deny (console'dagi "Revoke active sessions" shuni qo'shadi). Undan keyin sababni yopmasa, yangi kalit ham sizadi. Shuning uchun tartib: cheklash, sababni tuzatish, CloudTrail'ni tekshirish.

### Konteyner va boshqa provayderlar

Konteyner orkestratorida instance role'iga hamma pod yetsa, bitta pod buzilishi hammasining huquqini beradi. Yechim: ish yuklamasiga alohida identity (masalan service account bilan bog'langan role), hop limit'ni 1 da qoldirish yoki metadata'ni tarmoq siyosati bilan cheklash. ECS va Lambda'da kalitlar boshqa mexanizm orqali keladi, shuning uchun IMDS tekshiruvi ularni qamramaydi. Azure va GCP'da ham metadata servisi va o'z header talablari bor; konkret qoidalarni har provayder hujjatidan tekshiring.

### Nimani o'lchash kerak

Umumiy ko'rsatkich sodda: IMDSv1 ruxsat etilgan instance soni, hop limit 1 dan katta instance soni va role huquqi keng instance soni. Har retestda shu uch sonni qayta yozing.

### Audit paytida yig'iladigan dalil

Metadata topilmasini mijoz tekshira oladigan qilib yozing. Har instance uchun to'rt manba yetadi:

1. **Instance sozlamasi:** `describe-instances` natijasidagi `MetadataOptions` (holat, token talabi, hop limit, endpoint).
2. **Role va huquqi:** instance profile'ga qaysi role biriktirilgan va uning policy'lari nima beradi (66-darsdagi baholash).
3. **Foydalanish:** `MetadataNoToken` metrikasi so'nggi davrda nol emasmi, agar nol bo'lmasa qaysi dastur.
4. **Ta'sir konteksti:** instance internetga ochiqmi, unda foydalanuvchi kiritgan URL'ga so'rov yuboradigan funksiya bormi (web test natijasi bilan bog'lash).

Bu to'rttasi birga bo'lsa, topilma "IMDSv1 yoqilgan" degan quruq satrdan "internetga ochiq hisobot serverida IMDSv1 yoqilgan, role telemetriya bucket'ini o'qiydi" degan aniq riskka aylanadi. Mijoz shunda qaysi serverni birinchi tuzatishni biladi.

### Keng tarqalgan noto'g'ri tasavvurlar

"Metadata manzili internetdan ko'rinmaydi, demak xavfsiz." Manzil haqiqatan tashqaridan ko'rinmaydi, lekin server o'zi so'rov yuborsa, natija tashqariga chiqishi mumkin: xavf aynan shunda. "Role kalitlari vaqtinchalik, demak o'g'irlansa ham zarari yo'q." Muddat soatlar bilan o'lchanishi mumkin va bu ma'lumot o'qish uchun yetarli; hujumchi qayta yetsa, yangi kalit oladi. "Instance'da role yo'q, demak metadata ahamiyatsiz." Kalit yo'q, lekin user data ichida sir qolgan bo'lishi mumkin: uni ham ko'rib chiqing va sirlarni maxfiy saqlagichga ko'chiring.

### Sozlamani butun parkda ushlab turish

Bitta instance'ni tuzatish yetarli emas: yangi instance eski shablondan yana ochiq holatda yaratilishi mumkin. Shuning uchun tavsiya uch qatlamli bo'ladi. Birinchisi, mavjud instance'larda `HttpTokens` va hop limit'ni tuzatish. Ikkinchisi, launch template va IaC modullarida qiymatlarni aniq yozish hamda akkaunt darajasidagi metadata default'ini belgilash. Uchinchisi, siyosat bilan majburlash: tashkilot darajasida IMDSv2 talab qilmaydigan instance yaratishni rad etuvchi shart (`ec2:MetadataHttpTokens`) va davriy inventar tekshiruvi. Birinchi qatlam bugungi riskni yopadi, qolgan ikkitasi uning qaytishiga yo'l qo'ymaydi.

Retest mezoni ham shunga mos yoziladi: barcha instance'larda `HttpTokens` qiymati `required`, so'nggi kuzatuv davrida `MetadataNoToken` nolga teng va yangi shablonda qiymat aniq ko'rsatilgan. "Tuzatdik" degan javob bu mezonlar tekshirilmaguncha holatni o'zgartirmaydi.

## Misol: ikki instance'ni tekshirish

> **Ta'lim maqsadida.** Bu metadata so'rovlari faqat kursning o'ylab topilgan instance modelida ko'rsatilgan; real serverda faqat egasining yozma ruxsati va kelishilgan scope bilan bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriyada instance ichidan so'rov modeli bor. Kalit qiymatlarini o'qimaymiz: sozlama holatini tekshirish uchun status kodi va role nomi yetarli.

```pt run
const lab = pt.lab();
const path = "/latest/meta-data/iam/security-credentials/";
for (const name of ["reports-web", "ingest-worker"]) {
  const inst = lab.cloud.imds(name);
  const v1 = inst.request({ method: "GET", path });
  console.log(name, JSON.stringify(inst.options));
  console.log("  token'siz GET:", v1.status);
  const e = lab.cloud.imdsExposure(name);
  console.log("  xavf:", e.risk, "-", e.reason);
}
```

```text
reports-web {"endpoint":"enabled","httpTokens":"optional","hopLimit":2}
  token'siz GET: 200
  xavf: high - IMDSv1 yoqilgan: oddiy GET so'rovini majburlaydigan SSRF role kalitlarini o'qishi mumkin
ingest-worker {"endpoint":"enabled","httpTokens":"required","hopLimit":1}
  token'siz GET: 401
  xavf: low - IMDSv2 majburiy (PUT va maxsus header kerak), hop limit 1
```

`reports-web` token'siz so'rovga 200 qaytardi: IMDSv1 ochiq. `ingest-worker` 401 qaytardi. Endi IMDSv2 nozikliklarini shu instance'da ko'ramiz.

```pt run
const lab = pt.lab();
const w = lab.cloud.imds("ingest-worker");
const put = { method: "PUT", path: "/latest/api/token", headers: { "X-aws-ec2-metadata-token-ttl-seconds": "60" } };
const token = w.request(put).body;
const h = { "X-aws-ec2-metadata-token": token };
console.log("token bilan:", w.request({ method: "GET", path: "/latest/meta-data/instance-id", headers: h }).status);
console.log("XFF bilan PUT:", w.request({ ...put, headers: { ...put.headers, "X-Forwarded-For": "10.20.1.1" } }).status);
console.log("konteynerdan PUT:", w.request({ ...put, from: "container" }).status);
lab.eng.advance(2);
console.log("2 daqiqadan keyin:", w.request({ method: "GET", path: "/latest/meta-data/instance-id", headers: h }).status);
const ev = lab.eng.events({ source: "edr" });
pt.table(ev.map((e) => ({ host: e.host, method: e.data.method, token: e.data.tokenUsed, status: e.data.status, from: e.data.from })));
console.log("CloudTrail'da IMDS:", lab.cloud.cloudtrail().filter((d) => d.eventSource.startsWith("ec2")).length);
```

```text
token bilan: 200
XFF bilan PUT: 403
konteynerdan PUT: 0
2 daqiqadan keyin: 401
 host          | method | token | status | from
---------------+--------+-------+--------+-----------
 ingest-worker | PUT    | false | 200    | instance
 ingest-worker | GET    | true  | 200    | instance
 ingest-worker | PUT    | false | 403    | instance
 ingest-worker | PUT    | false | 0      | container
 ingest-worker | GET    | true  | 401    | instance
CloudTrail'da IMDS: 0
```

Token olindi va ishladi; `X-Forwarded-For` bilan `PUT` 403; konteynerdan javob kelmadi (model 0 statusni "yetib bormadi" deb beradi); TTL o'tgach eski token 401. Jadval himoyachi ko'radigan host darajasidagi yozuv (modelning EDR'ga o'xshash hodisasi), CloudTrail'da esa IMDS so'rovi yo'q. Real hayotda shu farq aniqlash qoidasini host tomonga qo'yishni talab qiladi.

Endi tuzatish va retest. Model instance sozlamasini o'zgartirib, topilmani qayta hisoblaymiz.

```pt run
const lab = pt.lab();
const before = lab.cloud.findings().filter((f) => f.category === "metadata");
for (const f of before) console.log("oldin:", f.severity, f.title, f.evidence.join("; "));
const inst = lab.cloud.world.instances.find((i) => i.name === "reports-web");
inst.imds.httpTokens = "required";
console.log("v2 majburiy:", lab.cloud.imdsExposure("reports-web").risk);
inst.imds.hopLimit = 1;
console.log("hop 1:", lab.cloud.imdsExposure("reports-web").risk);
console.log("qolgan metadata topilmasi:", lab.cloud.findings().filter((f) => f.category === "metadata").length);
```

```text
oldin: high IMDS sozlamasi: reports-web HttpTokens=optional; HttpPutResponseHopLimit=2; role=app-ec2-role
v2 majburiy: medium
hop 1: low
qolgan metadata topilmasi: 0
```

Bitta o'zgarish yetmadi: `required` dan keyin ham hop limit 2 sababli `medium` qoldi. Retest har chorani alohida o'lchaydi. Haqiqiy akkauntda o'zgarishni egasi quyidagicha bajaradi va ilova IMDSv2 SDK bilan ishlashini avval tekshiradi:

```bash
# Tizim egasi: holatni o'qish va IMDSv2'ni majburlash
aws ec2 describe-instances --query "Reservations[].Instances[].[InstanceId,MetadataOptions]"
aws ec2 modify-instance-metadata-options --instance-id <id> --http-tokens required --http-put-response-hop-limit 1
```

### Mashq: xavf darajasi

Sozlama bo'yicha xavfni hisoblaydigan funksiyani yozing. Tartibga e'tibor bering.

```pt run
type Opt = { endpoint: "enabled" | "disabled"; httpTokens: "optional" | "required"; hopLimit: number; hasRole: boolean; runsContainers: boolean };

function imdsRisk(opt: Opt): string {
  // TODO: tartibga e'tibor bering
  if (opt.hopLimit > 1) return "medium";
  return "low";
}

console.log(imdsRisk({ endpoint: "enabled", httpTokens: "optional", hopLimit: 2, hasRole: true, runsContainers: false }));
```

```pt test
const base = { endpoint: "enabled" as const, httpTokens: "required" as const, hopLimit: 1, hasRole: true, runsContainers: false };
check("v2 va hop 1 past xavf", () => imdsRisk(base) === "low");
check("IMDSv1 high", () => imdsRisk({ ...base, httpTokens: "optional" }) === "high");
check("IMDSv1 hop limit'dan jiddiyroq", () => imdsRisk({ ...base, httpTokens: "optional", hopLimit: 2 }) === "high");
check("v2 lekin hop 2 medium", () => imdsRisk({ ...base, hopLimit: 2, runsContainers: true }) === "medium");
check("endpoint yopiq bo'lsa low", () => imdsRisk({ ...base, endpoint: "disabled", httpTokens: "optional" }) === "low");
check("role yo'q bo'lsa low", () => imdsRisk({ ...base, hasRole: false, httpTokens: "optional" }) === "low");
```

## Qachon qo'llamaslik kerak

**Kalit qiymatini dalil qilib olmang.** Status kodi, sozlama qiymati va role nomi yetarli. Kalit, secret va session token hisobotga, chat'ga va skrinshotga tushmaydi. Agar tasodifan ko'rinib qolsa, mijozga xabar bering va sessiyani bekor qilish so'ralsin.

**SSRF orqali metadata'ga yetishni "isbotlash" uchun real kalit olmang.** Kelishilgan marker manzili yoki sozlama auditi yetadi (43-darsdagi zararsiz marker g'oyasi). Kalitni akkauntdan tashqarida ishlatish GuardDuty hodisasi va ruxsat doirasidan chiqishdir.

**IMDSv2'ni ko'r-ko'rona yoqmang.** Eski SDK yoki skript IMDSv1'ga tayanishi mumkin: avval `MetadataNoToken` bilan toping, yangilang, keyin majburlang. Aks holda production to'xtaydi.

**IMDSv2'ni SSRF tuzatmasi deb bermang.** U qatlamlardan biri. SSRF kodda tuzatiladi (manzil allowlist, ichki manzillarni rad etish), role esa toraytiriladi.

**Metadata'ni tarmoqdan tekshirib bo'lmaydi.** Tashqi skan `169.254.169.254` haqida hech narsa aytmaydi; bu konfiguratsiya auditi.

## Himoyachi nuqtai nazaridan

Profilaktika: yangi instance'lar uchun `HttpTokens=required` sukut (akkaunt darajasidagi default va IaC shablonida), hop limit 1, keraksiz joyda endpoint o'chiq, role'lar minimal. Aniqlash: `MetadataNoToken` uchun alarm (migratsiyadan keyin nolga teng bo'lishi kerak), host'da metadata manzilga kutilmagan jarayondan ulanish, CloudTrail'da instance role sessiyasining odatdan tashqari IP yoki region'dan ishlatilishi, GuardDuty topilmalari. O'zgarishlar CloudTrail'da `ModifyInstanceMetadataOptions` nomi bilan ko'rinadi: kimdir himoyani pasaytirsa, shu yozuv bo'yicha alert qo'ying. ATT&CK'da bu T1552.005 (Cloud Instance Metadata API); kamaytirish choralari eski versiyani o'chirish va metadata'ga kirishni cheklashdir.

Hisobotda har instance uchun: ID, sozlamalar, role va uning huquq doirasi, SSRF yo'li topilgan-topilmagani va tavsiya. Keyingi dars ochiq storage va tarmoq sozlamalariga o'tadi.

## Xulosa

- Metadata servisi instance role'ining vaqtinchalik kalitlarini beradi; xavf hajmi yetish yo'li va role huquqiga bog'liq.
- IMDSv2: PUT bilan muddatli token, `X-Forwarded-For` bo'lsa rad, hop limit 1; `HttpTokens=required` qilinadi.
- Metadata so'rovlari CloudTrail'da ko'rinmaydi: `MetadataNoToken`, host telemetriyasi va kalit ishlatilishi kuzatiladi.
- Sizgan vaqtinchalik kalit muddati tugaguncha ishlaydi: sessiyalarni bekor qiling va sababni yoping.
- Retest har sozlamani alohida o'lchaydi.
