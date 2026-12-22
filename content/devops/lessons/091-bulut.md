---
n: 91
slug: bulut
title: "Bulut asoslari: VPC, subnet, IAM va managed Kubernetes"
summary: "Terraform boshqaradigan bulut qatlami: VPC va CIDR bo'laklash (`cidrsubnet`, `cidrhost`, har subnet'da besh band manzil), public va private subnet, security group va NACL farqi, IAM policy'ni baholash (aniq Deny, Allow, implicit deny), trust policy va rol, managed Kubernetes (EKS, GKE). Real `terraform console` chiqishi va soxta AWS sxemalari bilan laboratoriya: subnet'lar va security group, IAM baholash funksiyasi, EKS klasteri va IAM tartibi (`depends_on`). Plan CIDR to'qnashuvini ushlamasligini ko'rsatadigan mashq."
duration: 60
sources:
  - id: aws-vpc
    note: "VPC, subnet, CIDR o'lchamlari (/28 dan /16 gacha) va har subnet'dagi beshta band manzil, security group va NACL"
  - id: aws-iam
    note: "Policy tuzilmasi, rollar va trust policy, policy baholash mantig'i (aniq Deny ustunligi)"
  - id: aws-eks
    note: "EKS: boshqariladigan control plane, node variantlari, klaster IAM roli va subnet talablari"
  - id: gke
    note: "GKE Standard va Autopilot rejimlari, boshqariladigan control plane"
quiz:
  - q: "`/24` subnet'da AWS'da nechta manzildan foydalanish mumkin va nega?"
    options:
      - "256 ta: subnet ichidagi hamma manzilni resurslarga berish mumkin"
      - "254 ta: AWS'da ham tarmoq va broadcast manzillari band qilinadi"
      - "251 ta: AWS birinchi to'rtta va oxirgi manzilni o'ziga band qiladi"
      - "250 ta: broadcast'dan tashqari har AZ uchun ham manzil band"
    answer: 2
    explain: "AWS hujjatiga ko'ra har subnet'da birinchi to'rtta va oxirgi manzil band, shuning uchun 256 - 5 = 251. 254 an'anaviy tarmoqdagi hisob (faqat tarmoq va broadcast), AWS'da u yetarli emas. AZ bo'yicha qo'shimcha band manzil yo'q."
  - q: "`worker` `connect ETIMEDOUT` olmoqda, baza security group'ida worker'ning subnet'idan 5432 ga qoida yo'q. Nega xato `connection refused` emas?"
    options:
      - "Security group paketni jim tashlaydi va client javob kutib timeout oladi"
      - "PostgreSQL to'xtagan va portni tinglamayotgan host javob qaytarmaydi"
      - "Security group RST yuboradi, driver esa uni ETIMEDOUT deb ko'rsatadi"
      - "Bu NACL belgisi: security group rad etsa, doim `refused` qaytadi"
    answer: 0
    explain: "Security group ruxsat etilmagan paketni rad xabarisiz tashlaydi, shuning uchun ulanish timeout bilan tugaydi. `connection refused` portni hech kim tinglamayotgan hostning RST javobi (PostgreSQL to'xtagan holat). Security group RST yubormaydi."
  - q: "Rol policy'sida `Allow s3:*` bor va boshqa policy'da `Deny s3:DeleteObject`. `s3:DeleteObject` so'rovi natijasi?"
    options:
      - "Ruxsat: `s3:*` kengroq qamrovli bo'lib, tor `Deny`ni bosib o'tadi"
      - "Ruxsat: policy'lar tartib bilan o'qiladi va oxirgi biriktirilgani yutadi"
      - "Rad etiladi: aniq `Deny` har qanday `Allow`dan ustun turadi"
      - "Rad, lekin `Deny` bucket policy'sida yozilgan bo'lsagina"
    answer: 2
    explain: "IAM baholashda aniq Deny hamma narsadan ustun. Policy'lar tartibi yoki qamrov kengligi hal qilmaydi. Bucket policy'si bu qoidani o'zgartirmaydi."
  - q: "`aws_eks_cluster` uchun `depends_on = [aws_iam_role_policy_attachment.cluster]` nima uchun yoziladi, agar klaster `role_arn` orqali rolga allaqachon bog'langan bo'lsa?"
    options:
      - "Terraform `role_arn`dagi havoladan bog'liqlikni o'qiy olmaydi, uni qo'lda yozish kerak"
      - "`role_arn` policy biriktirishiga bog'lamaydi: yaratish va o'chirish tartibi kerak"
      - "Bu darsdagi modelning talabi: real AWS provider bu bog'liqlikni o'zi qo'shib qo'yadi"
      - "Biriktirish oldin tugasa, EKS klasteri sezilarli tezroq yaratiladi va ishga tushadi"
    answer: 1
    explain: "Klaster rolning `arn` ini ishlatadi, biriktirishga ishora qilmaydi, shuning uchun graf ularni bog'lamaydi. Biriktirish klasterdan keyin yaratilsa, klaster ruxsatsiz ishga tushadi; o'chirishda biriktirish oldin ketsa, klasterni tozalash ruxsatsiz qoladi. Bunga tezlik aloqasi yo'q."
  - q: "`cidrsubnet(\"10.0.0.0/16\", 8, 10)` nima qaytaradi va bu hosil qilingan subnet'larga qanday foyda beradi?"
    options:
      - "`10.0.10.0/24`: 8 bit qo'shib 10-bo'lakni oladi, ular kesishmaydi"
      - "`10.0.8.0/24`: sakkizinchi manzildan boshlanadigan bo'lak"
      - "`10.0.0.10/24`: `netnum` oxirgi oktetga yozib qo'yiladi"
      - "`10.10.0.0/16`: `netnum` ikkinchi oktetni o'zgartiradi"
    answer: 0
    explain: "`/16` + 8 bit = `/24`, 10-chi bo'lak `10.0.10.0/24`. Har `netnum` boshqa bo'lak, shuning uchun ular kesishmaydi. Boshqa variantlar prefiks arifmetikasiga mos kelmaydi (real `terraform console` shunday natija beradi)."
  - q: "`terraform plan` toza chiqdi, lekin `apply` 'CIDR boshqa subnet bilan to'qnashadi' xatosi bilan yiqildi. Sabab?"
    options:
      - "Terraform state buzilgan va subnet'lar ro'yxati noto'g'ri o'qilgan"
      - "Provider eskirgan: yangi versiyasi buni plan paytida albatta ushlaydi"
      - "CIDR to'qnashuvini bulut API'sining o'zi faqat apply paytida aniqlaydi"
      - "`count` ishlatilgani uchun CIDR takrorlangan, `for_each` kerak edi"
    answer: 2
    explain: "Terraform plan'i bulutdagi ichki cheklovlarni (kesishgan CIDR, VPC dan tashqari diapazon) oldindan bilmaydi: ularni bulut `apply` da rad etadi. Shuning uchun bunday tekshiruvlar plan'dan oldin CI'da o'zimiz yozgan yoki lint/policy vositasi bilan qilinadi (92-dars). State yoki provider versiyasi bunga aloqasiz."
  - q: "Nega `worker` uchun `.env` dagi uzoq muddatli access key o'rniga rol afzal?"
    options:
      - "Rol bilan S3 so'rovlari imzolanmaydi, shuning uchun ular ancha tezroq ishlaydi"
      - "Uzoq muddatli access key S3 API'sida ishlamaydi, S3 faqat rolni qabul qiladi"
      - "Rol IAM policy'larisiz ishlaydi, ruxsatlarni alohida boshqarishga hojat yo'q"
      - "Rol vaqtinchalik credential beradi, sizib chiqadigan doimiy sir esa qolmaydi"
    answer: 3
    explain: "Rol vaqtinchalik, avtomatik yangilanadigan credential beradi: sizib chiqadigan doimiy kalit yo'q. Kalit ham S3 bilan ishlaydi (tezlik sababi emas) va rol aynan IAM policy'lari orqali boshqariladi."
task:
  title: "Subnet'larni tekshirish: tashqarida va kesishgan"
  prompt: |
    `checkSubnets(vpc, subnets)` funksiyasini yozing. Natija - muammolar massivi:

    - `outside:<cidr>` - subnet VPC diapazonidan to'liq tashqarida yoki uning bir qismi tashqarida (oxiri VPC oxiridan oshadi);
    - `overlap:<a>,<b>` - ro'yxatdagi ikki subnet kesishadi (`a` ro'yxatda `b` dan oldin keladi).

    Tartib: avval barcha `outside` (ro'yxat tartibida), keyin barcha `overlap` (i < j juftliklar tartibida). Muammo yo'q bo'lsa bo'sh massiv. `range(cidr)` yordamchisi tayyor va `[start, end]` butun sonlarni qaytaradi. Testlar qo'lda tuzilgan misollarni va `cidrsubnet` bilan hosil qilingan subnet'larni tekshiradi.
  lang: ts
  starter: |
    // CIDR'ni [start, end] butun son oralig'iga aylantiradi (IPv4).
    function range(cidr: string): { start: number; end: number } {
      const [ip, len] = cidr.split("/");
      const [a, b, c, d] = ip.split(".").map(Number);
      const n = a * 16777216 + b * 65536 + c * 256 + d;
      const size = 2 ** (32 - Number(len));
      const start = Math.floor(n / size) * size;
      return { start, end: start + size - 1 };
    }

    // Subnet'lar ro'yxatidagi muammolar:
    //   "outside:<cidr>"        - subnet VPC diapazonidan tashqarida
    //   "overlap:<a>,<b>"       - ikki subnet kesishadi (a ro'yxatda b dan oldin keladi)
    // Muammo yo'q bo'lsa bo'sh massiv. Tartib: avval barcha "outside" (ro'yxat tartibida), keyin "overlap" (juftliklar tartibida).
    function checkSubnets(vpc: string, subnets: string[]): string[] {
      const v = range(vpc);
      const problems: string[] = [];
      // TODO: "outside" tekshiruvi va juftliklar bo'yicha "overlap" tekshiruvi
      for (const s of subnets) {
        const r = range(s);
        if (r.start < v.start) problems.push(`outside:${s}`);
      }
      return problems;
    }

    console.log(checkSubnets("10.0.0.0/16", ["10.0.1.0/24", "10.0.1.128/25", "192.168.0.0/24"]));
  solution: |
    // CIDR'ni [start, end] butun son oralig'iga aylantiradi (IPv4).
    function range(cidr: string): { start: number; end: number } {
      const [ip, len] = cidr.split("/");
      const [a, b, c, d] = ip.split(".").map(Number);
      const n = a * 16777216 + b * 65536 + c * 256 + d;
      const size = 2 ** (32 - Number(len));
      const start = Math.floor(n / size) * size;
      return { start, end: start + size - 1 };
    }

    // Subnet'lar ro'yxatidagi muammolar:
    //   "outside:<cidr>"        - subnet VPC diapazonidan tashqarida
    //   "overlap:<a>,<b>"       - ikki subnet kesishadi (a ro'yxatda b dan oldin keladi)
    // Muammo yo'q bo'lsa bo'sh massiv. Tartib: avval barcha "outside" (ro'yxat tartibida), keyin "overlap" (juftliklar tartibida).
    function checkSubnets(vpc: string, subnets: string[]): string[] {
      const v = range(vpc);
      const problems: string[] = [];
      const rs = subnets.map(range);
      rs.forEach((r, i) => {
        if (r.start < v.start || r.end > v.end) problems.push(`outside:${subnets[i]}`);
      });
      for (let i = 0; i < rs.length; i++)
        for (let j = i + 1; j < rs.length; j++)
          if (rs[i].start <= rs[j].end && rs[j].start <= rs[i].end) problems.push(`overlap:${subnets[i]},${subnets[j]}`);
      return problems;
    }

    console.log(checkSubnets("10.0.0.0/16", ["10.0.1.0/24", "10.0.1.128/25", "192.168.0.0/24"]));
  solutionNotes: |
    - Ikki diapazon `[s1, e1]` va `[s2, e2]` faqat `s1 <= e2` va `s2 <= e1` bo'lsa kesishadi. Yonma-yon `/25` lar (`...1.0/25` va `...1.128/25`) kesishmaydi: birinchisi `127` da tugaydi.
    - "Tashqarida" sharti ikkala chegarani tekshirishi kerak: faqat boshini tekshirish VPC dan katta subnet'ni (`10.0.0.0/15`) o'tkazib yuboradi.
    - Juftliklar uchun ichma-ich sikl `j = i + 1` dan boshlanadi: har juftlik bir marta tekshiriladi va tartib (`a` oldin) saqlanadi.
    - Bu real AWS xatolarining (`InvalidSubnet.Range`, `InvalidSubnet.Conflict`) oldindan tekshiruvi: plan ularni ko'rmaydi, CI'dagi o'zimiz yozgan yoki policy tekshiruvi ko'ra oladi.
  checklist:
    - "VPC diapazonining ikkala chegarasi tekshiriladi"
    - "Kesishish sharti ikki diapazon uchun to'g'ri (yonma-yon diapazon kesishmaydi)"
    - "Har juftlik bir marta, ro'yxat tartibida tekshiriladi"
    - "Muammolar belgilangan tartib va formatda qaytariladi"
---

## Muammo

`ingest-api` va `worker` endi Terraform bilan EC2'da ko'tariladi, lekin tarmoq va ruxsatlar hali qo'lda sozlangan. Uchta vaziyat takrorlanadi.

Birinchi: `worker` PostgreSQL'ga ulana olmaydi, `connect ETIMEDOUT 10.0.11.23:5432`. Dasturchi "ilova xato" deb o'ylaydi, aslida baza security group'i faqat boshqa subnet'dan ulanishga ruxsat bergan. Ikkinchi: yangi subnet qo'shilganda `terraform apply` bulutdan "CIDR boshqa subnet bilan to'qnashadi" xatosi bilan yiqiladi, plan esa hech narsa demagan edi. Uchinchi: `worker` S3'dan o'qiy olishi uchun kimdir `.env` ichiga uzoq muddatli access key yozib qo'ygan, va kalit repoga tushib ketgan. Uchovi ham bir xil ildizdan: bulutning tarmoq va identifikatsiya qatlamini (VPC, subnet, IAM) aniq tushunmay turib uni kod bilan boshqarib bo'lmaydi.

Bu dars Terraform'ning o'zi haqida emas, u boshqaradigan narsalar haqida: AWS misolida VPC, subnet, security group, IAM va managed Kubernetes (EKS, GKE). Real bulut hisobi bu muhitda yo'q, shuning uchun hamma resurs laboratoriyaning soxta AWS'ga o'xshash sxemalarida, bulut esa xotirada ishlaydi. CIDR funksiyalarining chiqishi esa haqiqiy `terraform console` dan olingan.

## Asosiy g'oya

### VPC: sizning xususiy tarmog'ingiz

VPC (Virtual Private Cloud) - bulutdagi izolyatsiyalangan virtual tarmoq. Uni bitta CIDR diapazoni (masalan `10.0.0.0/16`) belgilaydi. VPC ichida subnet'lar bor: har subnet VPC diapazonining bir bo'lagi va aynan bitta availability zone (AZ) da yashaydi. Shuning uchun yuqori mavjudlik uchun kamida ikki AZ'da subnet kerak (75-darsdagi failure domain g'oyasi).

AWS hujjatiga ko'ra subnet'ning IPv4 CIDR bloki `/28` dan `/16` gacha bo'ladi va har subnet'da beshta manzil band: birinchi to'rttasi (tarmoq manzili, VPC router, DNS, kelajak uchun) va oxirgisi. Shuning uchun `/24` subnet'da 256 emas, 251 foydalanish mumkin bo'lgan manzil bor.

Subnet'ni "public" yoki "private" qilish uning nomi emas, route table'i: public subnet'ning route table'ida internet gateway'ga yo'l bor, private subnet'da yo'q. Private subnet'dagi instance tashqariga (paket yuklash, tashqi API) NAT gateway orqali chiqadi, lekin tashqaridan unga ulanib bo'lmaydi. Laboratoriya modelida route table va NAT yo'q: u subnet'lar, internet gateway va security group'larni o'rgatadi, route'larni esa matn bilan tushuntiramiz.

```mermaid
flowchart TB
    NET["Internet"] --> IGW["Internet gateway"]
    subgraph VPC["VPC 10.0.0.0/16"]
        subgraph AZA["AZ a"]
            PUBA["public 10.0.0.0/24: load balancer, NAT"]
            PRIVA["private 10.0.10.0/24: ingest-api, worker"]
        end
        subgraph AZB["AZ b"]
            PUBB["public 10.0.1.0/24: load balancer, NAT"]
            PRIVB["private 10.0.11.0/24: ingest-api, worker"]
        end
        DB[("PostgreSQL: private, security group 5432")]
    end
    IGW --> PUBA
    IGW --> PUBB
    PUBA --> PRIVA
    PUBB --> PRIVB
    PRIVA --> DB
    PRIVB --> DB
```

### Security group va NACL

Trafikni ikki qatlam cheklaydi:

| | Security group | Network ACL (NACL) |
|---|---|---|
| Daraja | Instance (tarmoq interfeysi) | Subnet |
| Holat | Stateful: ruxsat etilgan so'rovning javobi avtomatik o'tadi | Stateless: javob uchun alohida qoida kerak |
| Qoidalar | Faqat allow | Allow va deny, raqam tartibida |
| Odatda | Asosiy vosita | Qo'shimcha keng to'siq |

Amalda asosiy ish security group'larda: baza uchun "5432 portga faqat `worker` security group'idan yoki VPC diapazonidan" yoziladi. Birinchi muammo (`ETIMEDOUT`) odatda shu qoidaning yetishmasligi: paket jim tashlanadi, `connection refused` emas.

### IAM: kim nima qila oladi

IAM (Identity and Access Management) ruxsatlarni boshqaradi. Asosiy obyektlar: principal (foydalanuvchi, rol, servis), policy (JSON hujjat: `Effect`, `Action`, `Resource`, ixtiyoriy `Condition`) va rol (role). Rol doimiy kalitsiz, vaqtinchalik credential beradi: uni EC2 instance, Lambda yoki Kubernetes pod'i "o'ziga olishi" (assume) mumkin. Shuning uchun uchinchi muammoning to'g'ri yechimi `.env` dagi kalit emas, `worker` instance'iga rol biriktirish.

Rolning ikki xil policy'si bor. Trust policy (`assume_role_policy`) kim bu rolni ola olishini aytadi (masalan `Principal = { Service = "eks.amazonaws.com" }`). Permission policy esa rol nima qila olishini aytadi. Baholash qoidasi hujjatda tasvirlangan: aniq `Deny` har qanday `Allow`dan ustun, hech narsa ruxsat bermagan so'rov rad etiladi (implicit deny). Bu ketma-ketlikni tushunish `AccessDenied` ni tuzatishda asosiy ko'nikma.

### Managed Kubernetes: EKS va GKE

Managed Kubernetes'da control plane (kube-apiserver, etcd, scheduler: 44-dars) provayder tomonidan ishga tushiriladi va boshqariladi, siz esa workload'lar va (modelga qarab) worker node'larni boshqarasiz. Amazon EKS'da node'lar managed node group, Fargate yoki EKS Auto Mode bilan beriladi. EKS klasteri uchun kamida ikki AZ'dagi subnet'lar kerak va klaster maxsus IAM roli bilan ishlaydi. GKE'da Standard rejimida node'larni siz sozlaysiz, Autopilot rejimida node'lar ham Google tomonidan boshqariladi. Ikkalasida ham pod'larga bulut ruxsatlarini rol orqali berish mumkin (EKS'da IRSA yoki Pod Identity, GKE'da Workload Identity): pod'ga kalit emas, rol biriktiriladi.

Managed klasterda etcd zaxirasi, control plane yangilanishi va HA (75-dars) sizning ishingiz emas. Evaziga siz Kubernetes versiyasini provayder qo'llab-quvvatlash jadvaliga moslab yangilab borasiz (76-dars).

## Chuqurroq: CIDR arifmetikasi va xatolar

**cidrsubnet(prefix, newbits, netnum)** prefiksga `newbits` bit qo'shadi va `netnum`-chi bo'lakni qaytaradi: `cidrsubnet("10.0.0.0/16", 8, 10)` `10.0.10.0/24` beradi. Bir VPC'dan `netnum` ni turlicha berib subnet'lar kesishmasligini kafolatlaydi: bunday kod qo'lda yozilgan CIDR matnidan xavfsizroq. `cidrhost(prefix, hostnum)` subnet ichidan manzil beradi, manfiy raqam oxiridan sanaydi.

**Plan CIDR to'qnashuvini bilmaydi.** Terraform plan paytida subnet CIDR'ining VPC ichida ekanligini yoki boshqa subnet bilan kesishmasligini tekshirmaydi: buni bulut API'si `apply` paytida rad etadi (`InvalidSubnet.Range`, `InvalidSubnet.Conflict` kabi xatolar). Laboratoriya modeli ham bu tekshiruvni qilmaydi, shuning uchun quyida buni o'zimiz yozgan funksiya bilan ushlaymiz. 92-darsda shu turdagi xatolarni apply'dan oldin topish ko'riladi.

**Bog'liqlik graf'i IAM bilan.** EKS klasteri roli bilan policy biriktirilishi o'rtasida Terraform bevosita bog'liqlikni ko'rmaydi: klaster faqat rol `arn`ini ishlatadi. Biriktirish bo'lmasa klaster ruxsatsiz yaratiladi va xato beradi, o'chirishda esa biriktirish klasterdan oldin o'chib ketsa, klaster tozalanmay qoladi. Shuning uchun `depends_on = [aws_iam_role_policy_attachment.cluster]` yoziladi: yaratishda biriktirish oldin, o'chirishda keyin bo'ladi.

**Resurs yaratish vaqti.** Sodda resurslar soniyalarda tayyor bo'ladi, managed klaster va bazalar daqiqalar oladi. Modelda EKS klasteri yaratish uchun 600 soniya beriladi, bu o'quv qiymati: real vaqt AWS'ga va tanlovga bog'liq. Muhimi, uzun resurslar Terraform vaqtini belgilaydi va timeout'larga (CI'da) ta'sir qiladi.

**Wildcard'lar va Resource.** IAM `Action` va `Resource` da `*` va `?` ishlatiladi: `s3:Delete*` barcha o'chirish amallarini qamraydi. `Resource: "*"` bilan `Allow` juda keng ruxsat: u principal'ga hamma resursda shu amalni beradi. `Deny` esa `*` bilan keng bo'lishi mumkin va u xavfsiz.

## Misol: subnet'lar, ruxsatlar va klaster

### CIDR bo'laklash

Real Terraform 1.17.3 (`terraform console`, bulut kerak emas):

```bash
echo 'cidrsubnet("10.0.0.0/16", 8, 10)' | terraform console
echo 'cidrhost("10.0.10.0/24", -1)' | terraform console
echo 'cidrsubnets("10.0.0.0/16", 8, 8, 4)' | terraform console
```

```text
"10.0.10.0/24"
"10.0.10.255"
tolist([
  "10.0.0.0/24",
  "10.0.1.0/24",
  "10.0.16.0/20",
])
```

`cidrsubnets` turli o'lchamdagi bo'laklarni ketma-ket, kesishtirmasdan ajratadi. Laboratoriyadagi o'sha funksiyalar bilan uch AZ uchun public (0-2) va private (10-12) subnet'lar jadvali:

```ops run
const vpc = "10.0.0.0/16";
const rows: Record<string, string | number>[] = [];
for (const [role, base] of [["public", 0], ["private", 10]] as const) {
  for (let az = 0; az < 3; az++) {
    const cidr = ops.tf.cidrsubnet(vpc, 8, base + az);
    const prefix = Number(cidr.split("/")[1]);
    rows.push({ role, az: "abc"[az], cidr, "birinchi host": ops.tf.cidrhost(cidr, 4), "oxirgi host": ops.tf.cidrhost(cidr, -2), "foydalanish mumkin": 2 ** (32 - prefix) - 5 });
  }
}
ops.table(rows);
console.log("/20 uchun:", ops.tf.cidrsubnet(vpc, 4, 1), "-", 2 ** 12 - 5, "manzil");
```

```text
 role    | az | cidr         | birinchi host | oxirgi host | foydalanish mumkin
---------+----+--------------+---------------+-------------+--------------------
 public  | a  | 10.0.0.0/24  | 10.0.0.4      | 10.0.0.254  | 251
 public  | b  | 10.0.1.0/24  | 10.0.1.4      | 10.0.1.254  | 251
 public  | c  | 10.0.2.0/24  | 10.0.2.4      | 10.0.2.254  | 251
 private | a  | 10.0.10.0/24 | 10.0.10.4     | 10.0.10.254 | 251
 private | b  | 10.0.11.0/24 | 10.0.11.4     | 10.0.11.254 | 251
 private | c  | 10.0.12.0/24 | 10.0.12.4     | 10.0.12.254 | 251
/20 uchun: 10.0.16.0/20 - 4091 manzil
```

Oxirgi ustun AWS qoidasidan keladi: `2^(32 - prefiks) - 5`. Public bo'laklar `10.0.0-2.x`, private `10.0.10-12.x`: raqamlash tartibli bo'lsa, qoidalarda va tahlilda "10.0.1x.x - private" deb o'qish oson.

### Tarmoq Terraform'da

Ikki AZ uchun VPC, internet gateway, public va private subnet'lar va baza uchun security group (5432 faqat VPC ichidan). Soxta AWS sxemalari, bulut xotirada:

```ops run
const cfg = `data "aws_availability_zones" "az" {}

locals {
  azs = slice(data.aws_availability_zones.az.names, 0, 2)
}

resource "aws_vpc" "main" {
  cidr_block = "10.0.0.0/16"
}

resource "aws_internet_gateway" "gw" {
  vpc_id = aws_vpc.main.id
}

resource "aws_subnet" "public" {
  count                   = length(local.azs)
  vpc_id                  = aws_vpc.main.id
  cidr_block              = cidrsubnet(aws_vpc.main.cidr_block, 8, count.index)
  availability_zone       = local.azs[count.index]
  map_public_ip_on_launch = true
}

resource "aws_subnet" "private" {
  count             = length(local.azs)
  vpc_id            = aws_vpc.main.id
  cidr_block        = cidrsubnet(aws_vpc.main.cidr_block, 8, count.index + 10)
  availability_zone = local.azs[count.index]
}

resource "aws_security_group" "db" {
  name   = "db"
  vpc_id = aws_vpc.main.id
  ingress {
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = [aws_vpc.main.cidr_block]
  }
}
`;
const ws = ops.tf.workspace({ files: { "main.tf": cfg } });
const p = ws.plan();
console.log("plan:", p.summary.add, "to add");
console.log(ws.apply(p).timeline());
for (const s of ["aws_subnet.public[1]", "aws_subnet.private[1]"]) {
  const t = ws.stateShow(s);
  console.log(s, t.match(/cidr_block\s+= "(.*)"/)![1], t.match(/availability_zone\s+= "(.*)"/)![1], t.match(/map_public_ip_on_launch\s+= (\w+)/)![1]);
}
console.log(ws.edges().filter(([a]: string[]) => a.startsWith("aws_subnet.private") || a.startsWith("aws_security")).map((e: string[]) => e.join(" -> ")).join("\n"));
```

```text
plan: 7 to add
aws_vpc.main create            |█████████████████████████                         | 0s-3s
aws_internet_gateway.gw create |                         ████████                 | 3s-4s
aws_security_group.db create   |                         █████████████████████████| 3s-6s
aws_subnet.private[0] create   |                         █████████████████        | 3s-5s
aws_subnet.private[1] create   |                         █████████████████        | 3s-5s
aws_subnet.public[0] create    |                         █████████████████        | 3s-5s
aws_subnet.public[1] create    |                         █████████████████        | 3s-5s
                                jami: 6s, parallelism=10
aws_subnet.public[1] 10.0.1.0/24 us-east-1b true
aws_subnet.private[1] 10.0.11.0/24 us-east-1b false
aws_security_group.db -> aws_vpc.main
aws_subnet.private -> aws_vpc.main
aws_subnet.private -> data.aws_availability_zones.az
```

`aws_vpc.main` birinchi yaratiladi (3 soniya modelda), qolgan hammasi unga bog'liq va parallel yaratiladi: graf shuni ko'rsatadi (`aws_subnet.private -> aws_vpc.main` va `-> data.aws_availability_zones.az`). Subnet'lar `cidrsubnet` bilan hisoblangani uchun kesishmaydi. Tafovut faqat `map_public_ip_on_launch` da: real tarmoqni public qiladigan route table modelda yo'q.

### IAM baholash

IAM policy'ni baholash qoidasini (aniq `Deny` > `Allow` > implicit deny) o'zimiz yozgan kichik funksiyada ko'ramiz. Bu AWS'ning to'liq mantig'i emas (permission boundary, SCP, resource policy va `Condition` yo'q), faqat bitta identity policy ichidagi qoida:

```ops run
type Stmt = { Effect: "Allow" | "Deny"; Action: string[]; Resource: string[] };

// IAM wildcard: * (istalgan belgilar) va ? (bitta belgi).
const glob = (pat: string, s: string) =>
  new RegExp("^" + pat.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$").test(s);

function evaluate(stmts: Stmt[], action: string, resource: string): string {
  const hit = stmts.filter((s) => s.Action.some((a) => glob(a, action)) && s.Resource.some((r) => glob(r, resource)));
  if (hit.some((s) => s.Effect === "Deny")) return "explicit deny";
  if (hit.some((s) => s.Effect === "Allow")) return "allow";
  return "implicit deny";
}

// worker roli: eksport bucket'iga yozish, navbatdan o'qish; umumiy qoida: hech qachon obyekt o'chirmasin.
const worker: Stmt[] = [
  { Effect: "Allow", Action: ["s3:GetObject", "s3:PutObject"], Resource: ["arn:aws:s3:::trk-exports/*"] },
  { Effect: "Allow", Action: ["sqs:ReceiveMessage", "sqs:DeleteMessage"], Resource: ["arn:aws:sqs:us-east-1:123456789012:telemetry"] },
  { Effect: "Deny", Action: ["s3:Delete*"], Resource: ["*"] },
];
const cases: [string, string][] = [
  ["s3:PutObject", "arn:aws:s3:::trk-exports/2026/12/a.csv"],
  ["s3:PutObject", "arn:aws:s3:::trk-backups/a.sql"],
  ["s3:DeleteObject", "arn:aws:s3:::trk-exports/2026/12/a.csv"],
  ["sqs:ReceiveMessage", "arn:aws:sqs:us-east-1:123456789012:telemetry"],
  ["sqs:SendMessage", "arn:aws:sqs:us-east-1:123456789012:telemetry"],
];
ops.table(cases.map(([a, r]) => ({ action: a, resource: r.replace("arn:aws:", ""), natija: evaluate(worker, a, r) })));
```

```text
 action             | resource                             | natija
--------------------+--------------------------------------+---------------
 s3:PutObject       | s3:::trk-exports/2026/12/a.csv       | allow
 s3:PutObject       | s3:::trk-backups/a.sql               | implicit deny
 s3:DeleteObject    | s3:::trk-exports/2026/12/a.csv       | explicit deny
 sqs:ReceiveMessage | sqs:us-east-1:123456789012:telemetry | allow
 sqs:SendMessage    | sqs:us-east-1:123456789012:telemetry | implicit deny
```

`worker` eksport bucket'iga yoza oladi, boshqa bucket'ga esa yo'q (hech qaysi `Allow` mos kelmaydi: implicit deny). `s3:DeleteObject` ni `Allow` ro'yxati ruxsat bermagan bo'lsa ham `Deny` mavjudligi uni aniq rad etadi: boshqa policy'ga keyin `s3:*` qo'shilsa ham o'chirish yopiq qoladi. `sqs:SendMessage` ro'yxatda yo'q, shuning uchun implicit deny: `AccessDenied` xatosining eng keng tarqalgan sababi shu.

### EKS klasteri va IAM tartibi

```ops run
const cfg = `resource "aws_iam_role" "cluster" {
  name = "trk-eks-cluster"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "eks.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy_attachment" "cluster" {
  role       = aws_iam_role.cluster.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonEKSClusterPolicy"
}

resource "aws_vpc" "main" {
  cidr_block = "10.0.0.0/16"
}

resource "aws_subnet" "private" {
  count      = 2
  vpc_id     = aws_vpc.main.id
  cidr_block = cidrsubnet(aws_vpc.main.cidr_block, 8, count.index + 10)
}

resource "aws_eks_cluster" "main" {
  name     = "trk"
  role_arn = aws_iam_role.cluster.arn
  version  = "1.33"
  vpc_config {
    subnet_ids = aws_subnet.private[*].id
  }
  depends_on = [aws_iam_role_policy_attachment.cluster]
}
`;
const ws = ops.tf.workspace({ files: { "main.tf": cfg } });
console.log(ws.apply().timeline());
const d = ws.destroy();
console.log(d.text.split("\n").filter((l: string) => /Destruction complete/.test(l)).join("\n"));
```

```text
aws_iam_role.cluster create                   |█                                                 | 0s-1s
aws_vpc.main create                           |█                                                 | 0s-3s
aws_iam_role_policy_attachment.cluster create |█                                                 | 1s-2s
aws_subnet.private[0] create                  |█                                                 | 3s-5s
aws_subnet.private[1] create                  |█                                                 | 3s-5s
aws_eks_cluster.main create                   |██████████████████████████████████████████████████| 5s-695s
                                               jami: 695s, parallelism=10
aws_eks_cluster.main: Destruction complete after 4m32s
aws_iam_role_policy_attachment.cluster: Destruction complete after 1s
aws_subnet.private[0]: Destruction complete after 1s
aws_subnet.private[1]: Destruction complete after 1s
aws_iam_role.cluster: Destruction complete after 1s
aws_vpc.main: Destruction complete after 1s
```

Klaster yaratilishi eng uzun bosqich (modelda 690 soniya) va faqat rol hamda biriktirish tayyor bo'lgandan keyin boshlanadi. O'chirishda tartib teskari: avval klaster, keyin biriktirish, so'ng subnet'lar va rol. `depends_on` aynan shu tartibni kafolatlaydi. Real EKS'da klaster tayyor bo'lmaguncha node'lar va pod'lar ko'tarilmaydi, shuning uchun bu bosqich butun `apply` vaqtining ko'p qismini egallaydi.

### Mashq: subnet'larni tekshirish

Plan ushlamaydigan xatoni o'zingiz ushlang: `checkSubnets(vpc, subnets)` VPC dan tashqaridagi va bir-biri bilan kesishgan subnet'larni topsin. `range` yordamchisi tayyor. Starter faqat diapazon boshini tekshiradi va kesishmalarni hisobga olmaydi.

```ops run
// CIDR'ni [start, end] butun son oralig'iga aylantiradi (IPv4).
function range(cidr: string): { start: number; end: number } {
  const [ip, len] = cidr.split("/");
  const [a, b, c, d] = ip.split(".").map(Number);
  const n = a * 16777216 + b * 65536 + c * 256 + d;
  const size = 2 ** (32 - Number(len));
  const start = Math.floor(n / size) * size;
  return { start, end: start + size - 1 };
}

// Subnet'lar ro'yxatidagi muammolar:
//   "outside:<cidr>"        - subnet VPC diapazonidan tashqarida
//   "overlap:<a>,<b>"       - ikki subnet kesishadi (a ro'yxatda b dan oldin keladi)
// Muammo yo'q bo'lsa bo'sh massiv. Tartib: avval barcha "outside" (ro'yxat tartibida), keyin "overlap" (juftliklar tartibida).
function checkSubnets(vpc: string, subnets: string[]): string[] {
  const v = range(vpc);
  const problems: string[] = [];
  // TODO: "outside" tekshiruvi va juftliklar bo'yicha "overlap" tekshiruvi
  for (const s of subnets) {
    const r = range(s);
    if (r.start < v.start) problems.push(`outside:${s}`);
  }
  return problems;
}

console.log(checkSubnets("10.0.0.0/16", ["10.0.1.0/24", "10.0.1.128/25", "192.168.0.0/24"]));
```

```ops test
check("to'g'ri bo'lingan subnet'larda muammo yo'q", () => checkSubnets("10.0.0.0/16", ["10.0.0.0/24", "10.0.1.0/24", "10.0.10.0/24"]).length === 0);
check("VPC dan tashqaridagi subnet topiladi", () => checkSubnets("10.0.0.0/16", ["10.0.1.0/24", "192.168.0.0/24"]).join() === "outside:192.168.0.0/24");
check("VPC dan katta subnet ham tashqarida hisoblanadi", () => checkSubnets("10.0.0.0/16", ["10.0.0.0/15"]).join() === "outside:10.0.0.0/15");
check("ichma-ich subnet'lar kesishadi", () => checkSubnets("10.0.0.0/16", ["10.0.1.0/24", "10.0.1.128/25"]).join() === "overlap:10.0.1.0/24,10.0.1.128/25");
check("yonma-yon subnet'lar kesishmaydi", () => checkSubnets("10.0.0.0/16", ["10.0.1.0/25", "10.0.1.128/25"]).length === 0);
check("cidrsubnet bilan hosil qilingan subnet'lar hech qachon muammo bermaydi", () => {
  const subs = [0, 1, 2, 10, 11, 12, 255].map((i) => ops.tf.cidrsubnet("10.20.0.0/16", 8, i));
  return checkSubnets("10.20.0.0/16", subs).length === 0 && checkSubnets("10.20.0.0/16", [...subs, "10.20.11.64/26"]).join() === "overlap:10.20.11.0/24,10.20.11.64/26";
});
```

## Qachon qo'llamaslik kerak

- **Default VPC bilan production.** Har akkauntdagi default VPC hamma subnet'ni public qiladi va sizning manzil rejangizga mos kelmaydi. O'quv va tezkor sinov uchun mos, production uchun o'z VPC'ingizni yozing.
- **Hamma narsani public subnet'ga qo'yish.** Baza va ichki servislar uchun bu keraksiz ochiqlik. Faqat load balancer va NAT public bo'lsin.
- **Keng `/16` subnet yoki juda tor `/28`.** Katta subnet manzil rejasini sarflaydi (keyinroq boshqa VPC bilan peering'da to'qnashadi), tor subnet esa pod'lar ko'p IP oladigan Kubernetes'da tezda tugaydi. Dastlab hisoblang.
- **Uzoq muddatli access key.** Instance, pod yoki CI uchun rol afzal. Kalit kerak bo'lsa, uni aylantirish (rotation) jarayoni bo'lishi shart.
- **`Resource: "*"` bilan `Allow`.** "Hozircha ishlasin" uchun yozilgan bunday qoida deyarli doim qoladi. Aniq ARN bering, `Condition` bilan toraytiring.
- **Managed Kubernetes har doim yaxshi deb o'ylash.** Bitta kichik servis uchun klaster va NAT narxi ortiqcha bo'lishi mumkin. Boshqa tomondan, o'z control plane'ingizni yuritish ham doimiy ish.

## Production'da

- **Manzil rejasi:** VPC CIDR'ini kelajakdagi boshqa VPC, ofis va on-prem tarmoqlari bilan kesishmaydigan qilib tanlang va `cidrsubnet` bilan bo'laklang. Jadvalni kodda (locals) saqlang.
- **Ruxsat nosozligini topish tartibi:** timeout bo'lsa security group, NACL va route'ni, `AccessDenied` bo'lsa policy, trust policy va aniq deny'ni tekshiring. Birinchisi paketni jim tashlaydi, ikkinchisi aniq xato beradi.
- **Rol va policy'ni Terraform'da yozing, `terraform plan` da diff'ini ko'ring.** `aws_iam_policy` mazmunini `jsonencode` bilan yozish JSON'ni to'g'ri formatda saqlaydi.
- **Klaster uchun:** uzoq `apply` ga mos timeout, `depends_on` bilan IAM tartibi, versiyani qo'lda yangilash rejasi (76-dars) va node'lar uchun alohida subnet'lar.
- **Xarajat:** NAT gateway va managed klaster soatiga narx oladi, kechasi o'chirib bo'lmaydigan joylarda (dev) hajm va soni haqida oldindan kelishing.
- **Checklist:** CIDR'lar kesishmaydi, baza private subnet'da, security group'lar manba bo'yicha toraytirilgan, workload'lar rol bilan ishlaydi, `Resource: "*"` yo'q, klaster rol tartibi `depends_on` bilan berilgan.

## Xulosa

- VPC - CIDR bilan belgilangan xususiy tarmoq, subnet - uning bir AZ'dagi bo'lagi. Subnet'ni public qiladigan narsa internet gateway'ga yo'l; AWS har subnet'da besh manzilni band qiladi.
- Security group instance darajasida, stateful va faqat allow; NACL subnet darajasida va stateless. `ETIMEDOUT` ko'pincha yetishmayotgan security group qoidasi.
- IAM'da aniq `Deny` har doim yutadi, mos `Allow` bo'lmasa implicit deny. Workload'lar uchun uzoq muddatli kalit emas, rol ishlatiladi.
- `cidrsubnet` va `cidrhost` subnet'larni hisoblab beradi, lekin plan CIDR to'qnashuvini bilmaydi: bu xato `apply` paytida bulutdan keladi.
- Managed Kubernetes (EKS, GKE) control plane'ni provayderga beradi. Klaster uchun IAM rol tartibini `depends_on` bilan aniq yozing.
- Laboratoriya modeli soxta AWS sxemalari va xotiradagi bulut: route table, NAT va to'liq IAM baholash yo'q, real hisob bilan farqini doim hisobga oling.
