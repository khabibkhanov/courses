---
n: 85
slug: terraform
title: "Terraform asoslari: provider, resource, data source, plan va apply"
summary: "Terraform arxitekturasi: Core va provider plagin'lari (gRPC), HCL bloklari (terraform, provider, resource, data, variable, output, locals), provider'ni required_providers va lock fayl bilan belgilash, terraform init, fmt, validate, plan va apply tsikli, saqlangan plan (-out). Resurs argumentlari va computed atributlar, havola orqali yuziga chiqadigan bog'liqlik, data source'ning faqat o'qishi. Real Terraform 1.17.3 bilan init, validate, fmt, plan -out va terraform_remote_state data source ishga tushiriladi; laboratoriyada AWS'ga o'xshash soxta provider sxemasi, plan va apply Gantt'i, console funksiyalari ko'riladi. Mashqda cidrsubnet funksiyasi qo'lda yoziladi va real Terraform natijalari bilan solishtiriladi."
duration: 55
sources:
  - id: tf-intro
    note: "Terraform nima, Write-Plan-Apply ish oqimi, provider'lar orqali resurslarni boshqarish"
  - id: tf-resources
    note: "resource va data bloklari, argument va atribut, havola orqali bog'liqlik"
  - id: tf-providers
    note: "required_providers, source va version cheklovlari, provider konfiguratsiyasi, dependency lock fayl"
  - id: tf-plan
    note: "terraform plan: refresh, rejadagi harakatlar, -out bilan saqlash"
  - id: tf-apply
    note: "terraform apply: rejani qo'llash, saqlangan plan, -auto-approve"
quiz:
  - q: "Yangi muhandis repository'ni klon qildi va `terraform plan` ishga tushirdi: provider plugin'lari o'rnatilmagani haqida xato chiqdi. Birinchi qadam nima bo'lishi kerak?"
    options:
      - "`terraform apply -auto-approve`: apply yetishmayotgan provider'ni o'zi tortadi"
      - "`terraform init`: u provider'larni yuklab oladi, backend va modullarni tayyorlaydi"
      - "`terraform validate`: u konfiguratsiyani tekshirib, provider'larni o'rnatadi"
      - "Provider manba kodini yuklab, `.terraform` ichiga qo'lda kompilyatsiya qilish"
    answer: 1
    explain: "Provider alohida bajariladigan fayl, Terraform Core unga gRPC orqali murojaat qiladi. `init` uni registry'dan (default `registry.terraform.io`) yuklab, `.terraform/providers` ga qo'yadi va versiya hamda checksum'ni `.terraform.lock.hcl` ga yozadi. `validate` va `plan` o'zi yuklamaydi."
  - q: "`aws_subnet.private` ichida `vpc_id = aws_vpc.main.id` yozilgan. Terraform bu qatordan nimani tushunadi?"
    options:
      - "Tartib haqida hech narsa: `depends_on` yozilmasa, resurslar alifbo bo'yicha ketadi"
      - "Qiymat matn sifatida nusxalanadi, resurslarni yaratish tartibiga esa ta'sir qilmaydi"
      - "Subnet har o'zgarganda VPC'ni ham qayta yaratish kerakligi haqidagi ko'rsatma"
      - "Subnet VPC'ga bog'liq: VPC avval yaratiladi, `id` esa shundan keyin ma'lum bo'ladi"
    answer: 3
    explain: "Havola ifodasi implicit dependency yaratadi: graf'da subnet VPC'ga bog'lanadi. `id` computed atribut, uni provider yaratgandan keyin qaytaradi, shuning uchun plan'da `(known after apply)` ko'rinadi. Alifbo tartibi hech qachon bajarish tartibini belgilamaydi."
  - q: "`data \"aws_availability_zones\" \"all\" {}` bloki plan'da `Reading...`, `Read complete` deb chiqdi. `terraform destroy` bu blok bilan nima qiladi?"
    options:
      - "Hech narsa o'chirmaydi: data source o'qiydi, state'dan olib tashlanadi"
      - "Shu blok o'qigan availability zone'larni hisobingizdan o'chirishga urinadi"
      - "Xato beradi: data source bloki bor konfiguratsiyani destroy qilib bo'lmaydi"
      - "Zone ro'yxatini destroy'dan keyin qayta yaratib, state'da saqlab qoladi"
    answer: 0
    explain: "Data source mavjud ma'lumotni o'qiydi (zone ro'yxati, AMI ID, boshqa state'ning output'i). U bulutda hech narsa yaratmaydi va o'chirmaydi. Plan'ning o'qish bosqichida, ba'zan bog'liq qiymatlar noma'lum bo'lsa apply paytida bajariladi."
  - q: "CI'da `terraform plan -out=tfplan`, odam tasdiqlagach `terraform apply tfplan` ishlaydi. Bu oddiy `terraform apply` dan nimasi yaxshi?"
    options:
      - "Tezroq ishlaydi, chunki saqlangan plan refresh va provider chaqiruvisiz bajariladi"
      - "Provider'larni qayta yuklamaydi, chunki ular tfplan fayli ichiga qo'shib qo'yiladi"
      - "Tasdiqlangan harakatlar bajariladi, state o'zgargan bo'lsa apply to'xtab qoladi"
      - "State qulfi olinmaydi, shuning uchun bir nechta apply parallel ishlashi mumkin"
    answer: 2
    explain: "Oddiy `apply` ichkarida yangi plan hisoblaydi va ko'rgan rejangizdan farq qilishi mumkin. Saqlangan plan ko'rib chiqilgan reja bilan bajariladigan reja bir xilligini kafolatlaydi (92-darsda plan review). Qulf olinadi, tezlik asosiy sabab emas."
  - q: "`cidrsubnet(\"10.0.0.0/16\", 4, 3)` nima qaytaradi?"
    options:
      - "10.0.3.0/20"
      - "10.0.0.48/20"
      - "10.0.4.0/20"
      - "10.0.48.0/20"
    answer: 3
    explain: "`newbits` = 4: prefiks 16 dan 20 gacha cho'ziladi. `netnum` = 3: to'rtinchi (0 dan boshlab 3-) /20 blok. Har /20 blok 2^(32-20) = 4096 manzil: 3 x 4096 = 12288 = 48 x 256, shuning uchun uchinchi oktetda 48. Real `terraform console` da shu natija chiqdi."
  - q: "Nega `terraform validate` ishlatilgan konfiguratsiyada `queue = terraform_data.nope.id` qatori xato beradi, lekin hech qanday bulutga murojaat qilmaydi?"
    options:
      - "Validate bulutga ulanmasdan, lokal keshdagi resurslar ro'yxatidan `nope`ni qidiradi"
      - "Validate ichki moslikni tekshiradi: e'lonsiz resursga havola topiladi"
      - "Validate state faylini o'qib, `nope` hali yaratilmaganini ko'rib xato beradi"
      - "Bu xatoni aslida `fmt` topadi, validate esa uning natijasini chop etadi xolos"
    answer: 1
    explain: "`validate` oflayn: HCL tuzilishi, provider sxemasi bo'yicha atribut nomlari va turlari, havolalar to'g'riligi. Haqiqiy dunyo bilan solishtirish `plan` ning ishi. Shuning uchun validate CI'ning birinchi tez qadami bo'ladi."
task:
  title: "cidrsubnet funksiyasini yozish"
  prompt: |
    Terraform'ning `cidrsubnet(prefix, newbits, netnum)` funksiyasini o'zingiz yozing: prefiksni `newbits` bitga uzaytiring va uzaytirilgan prefiksdagi `netnum`-chi (0 dan boshlab) blokni qaytaring. Masalan `cidrsubnet("10.0.0.0/16", 8, 2)` = `10.0.2.0/24`.

    Starter prefiksni uzaytiradi, lekin `netnum` ni hisobga olmaydi va xatolarni tekshirmaydi. Qo'shing: (1) `netnum` ni blok o'lchamiga (`2 ** (32 - newLen)` manzil) ko'paytirib asosga qo'shing, (2) yangi prefiks 32 dan oshsa `insufficient address space` xatosi, (3) `netnum` `2 ** newbits` dan kichik bo'lmasa `does not accommodate` xatosi. Testlar natijani `ops.tf.cidrsubnet` va real Terraform qiymatlari bilan solishtiradi.
  solutionNotes: |
    - Prefiksni uzaytirish xost qismidan `newbits` bit olib, uni tarmoq raqamiga aylantiradi. Yangi blokning o'lchami `2 ** (32 - newLen)` manzil, shuning uchun `netnum`-chi blok `base + netnum * blockSize` dan boshlanadi.
    - Prefiksdagi xost bitlari (`10.0.5.0/16` dagi `5`) avval tashlanadi: `Math.floor(ip / 2**(32-len)) * 2**(32-len)`. Real Terraform ham `10.0.5.0/16` uchun `10.0.1.0/24` qaytaradi.
    - JavaScript'da bit amallari 32 bitli ishorali butun sonlar bilan ishlaydi, shuning uchun oktetlar yig'indisini ko'paytirish bilan hisoblaymiz, `>>> 0` va `& 255` faqat chiqarishda ishlatiladi.
    - Subnet'larni qo'lda tanlash o'rniga `cidrsubnet` bilan hisoblash VPC prefiksi o'zgarganda hamma subnet manzillarini birga yangilaydi va kesishmasligini kafolatlaydi.
  checklist:
    - "Natija blok o'lchamiga ko'paytirilgan netnum bilan hisoblanadi"
    - "Prefiksning xost qismi tashlanadi"
    - "32 bitdan oshgan prefiks va sig'masa netnum uchun xato tashlanadi"
    - "ops.tf.cidrsubnet bilan turli prefikslarda mos keladi"
  lang: ts
  starter: |
    function ipToInt(ip: string): number {
      return ip.split(".").reduce((acc, octet) => acc * 256 + Number(octet), 0);
    }

    function intToIp(n: number): string {
      return [24, 16, 8, 0].map((shift) => (n >>> shift) & 255).join(".");
    }

    // cidrsubnet(prefix, newbits, netnum): prefiksni newbits bit uzaytirib, netnum-chi kichik blokni qaytaradi.
    function cidrsubnet(prefix: string, newbits: number, netnum: number): string {
      const [ip, lenStr] = prefix.split("/");
      const len = Number(lenStr);
      const newLen = len + newbits;
      const base = Math.floor(ipToInt(ip) / 2 ** (32 - len)) * 2 ** (32 - len);
      // TODO: netnum'ni hisobga oling (har blok 2 ** (32 - newLen) manzil)
      // TODO: newLen > 32 yoki netnum sig'masa xato tashlang
      return `${intToIp(base)}/${newLen}`;
    }

    console.log(cidrsubnet("10.0.0.0/16", 8, 0), cidrsubnet("10.0.0.0/16", 8, 2));
  solution: |
    function ipToInt(ip: string): number {
      return ip.split(".").reduce((acc, octet) => acc * 256 + Number(octet), 0);
    }

    function intToIp(n: number): string {
      return [24, 16, 8, 0].map((shift) => (n >>> shift) & 255).join(".");
    }

    // cidrsubnet(prefix, newbits, netnum): prefiksni newbits bit uzaytirib, netnum-chi kichik blokni qaytaradi.
    function cidrsubnet(prefix: string, newbits: number, netnum: number): string {
      const [ip, lenStr] = prefix.split("/");
      const len = Number(lenStr);
      const newLen = len + newbits;
      if (newLen > 32) throw new Error(`insufficient address space to extend prefix of ${len} by ${newbits}`);
      if (netnum >= 2 ** newbits) throw new Error(`prefix extension of ${newbits} does not accommodate a subnet numbered ${netnum}`);
      const base = Math.floor(ipToInt(ip) / 2 ** (32 - len)) * 2 ** (32 - len);
      return `${intToIp(base + netnum * 2 ** (32 - newLen))}/${newLen}`;
    }

    console.log(cidrsubnet("10.0.0.0/16", 8, 0), cidrsubnet("10.0.0.0/16", 8, 2));
---

## Muammo

Jamoa bazani, navbatni va tarmoqni konsolda yaratgan, endi hammasini kodga ko'chirmoqchi. Yangi muhandis `main.tf` yozdi va `terraform plan` ishga tushirdi. Birinchi urinishda provider plugin'lari o'rnatilmagani haqida xato chiqdi. U `terraform init` qildi: yuzlab megabayt yuklandi va `.terraform` katalogi paydo bo'ldi. Keyin `plan` "Plan: 12 to add" dedi. Muhandis hayron: "plan nimani bilan solishtirdi, men hali hech narsa yaratmaganim yo'q"? U `apply` qildi va uning laptopida ishladi. Hamkasbi shu repository'ni klon qilib `plan` ishga tushirganda esa "Plan: 12 to add" yana chiqdi: ikkinchi muhandis laptopida yaratilgan resurslarni ko'rmaydi.

Bu savollar to'rt narsaga borib taqaladi: provider nima va nega yuklab olinadi, `resource` bilan `data` farqi nima, `plan` nimani nima bilan solishtiradi va natija qayerda saqlanadi. Bu dars birinchi uchtasini ko'rsatadi. To'rtinchisi (state) keyingi, 86-dars mavzusi: shu yerda faqat "Terraform nimani yaratganini state faylida eslab qoladi" degan ma'lumot yetarli.

## Asosiy g'oya

### Terraform Core va provider'lar

Terraform ikki qismdan iborat. Terraform Core bitta `terraform` bajariladigan fayl: u konfiguratsiyani o'qiydi, resurs grafini quradi (87-dars), rejani hisoblaydi va state'ni boshqaradi. Core AWS, GCP yoki PostgreSQL haqida hech narsa bilmaydi. Bu bilimni provider'lar beradi: har provider alohida bajariladigan fayl (plugin), Core u bilan gRPC orqali gaplashadi. Provider uchta ishni qiladi: (1) sxemani e'lon qiladi (qanday resurs turlari bor, ularning argumentlari qanday turda, qaysilari majburiy yoki computed), (2) rejalashtirishda Core'ga mavjud obyekt bilan kerakli holat farqini hisoblab beradi (`PlanResourceChange`), (3) amalda bulut API'sini chaqiradi (`ApplyResourceChange`, o'qish uchun `ReadResource`).

```mermaid
sequenceDiagram
    participant U as terraform plan
    participant C as Terraform Core
    participant P as Provider (aws)
    participant A as Bulut API
    U->>C: konfiguratsiya + state
    C->>P: ReadResource (refresh)
    P->>A: DescribeInstances
    A-->>P: haqiqiy atributlar
    P-->>C: yangilangan holat
    C->>P: PlanResourceChange (prior, config)
    P-->>C: rejalashtirilgan holat, replace kerakmi
    C-->>U: plan (create, update, replace, destroy)
```

Provider'lar Core'dan alohida versiyalanadi va alohida tarqatiladi: bu Terraform'ni ming turli xizmatga kengaytirishga imkon beradi (AWS, Kubernetes, Cloudflare, PostgreSQL, hatto GitHub). Narxi: provider'ning o'z xatolari va versiya yangilanishlari xulq-atvorni o'zgartirishi mumkin, shuning uchun versiya qulflanadi.

### Provider'ni belgilash va lock fayl

Konfiguratsiya qaysi provider kerakligini `required_providers` ichida aytadi:

```hcl
terraform {
  required_version = ">= 1.9"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = "eu-central-1"
}
```

`source` provider'ning registry manzili (`hashicorp/aws` to'liq ko'rinishda `registry.terraform.io/hashicorp/aws`). `version` cheklov: `~> 6.0` "6.0 yoki yuqori, lekin 7.0 dan past" degani. `provider "aws"` bloki provider'ning o'zini sozlaydi (region, hisob). Kalitlar yoki parollarni bu blokka yozmang: CI'da OIDC (37-dars) yoki muhit o'zgaruvchilari ishlatiladi.

`terraform init` provider'larni yuklab oladi va tanlangan versiya hamda checksum'larni `.terraform.lock.hcl` fayliga yozadi. Bu fayl git'ga qo'shiladi: shunda jamoadagi hamma va CI bir xil provider binary'sini oladi. `package-lock.json` bilan bir xil g'oya (4-dars, versiyalash).

### Resource va data source

Konfiguratsiyaning asosiy bloklari:

| Blok | Vazifa |
|---|---|
| `resource "TUR" "NOM"` | Terraform yaratadi va boshqaradi. Manzil: `TUR.NOM` |
| `data "TUR" "NOM"` | Mavjud ma'lumotni o'qiydi, yaratmaydi. Manzil: `data.TUR.NOM` |
| `variable`, `output`, `locals` | Kirish, chiqish va hisoblangan qiymatlar (88-dars) |
| `module` | Boshqa konfiguratsiyani chaqirish (88-dars) |
| `terraform`, `provider` | Terraform va provider sozlamalari |

Resurs ichida ikki xil narsa bor. Argument - siz yozadigan qiymat (`cidr_block = "10.0.0.0/16"`). Atribut - resursning o'qiladigan qiymati; ba'zilari argumentning o'zi, ba'zilari computed, ya'ni faqat yaratilgandan keyin provider qaytaradi (`id`, `arn`). Computed atributga havolani boshqa resursda ishlatishingiz mumkin: `vpc_id = aws_vpc.main.id`. Shu havola Terraform uchun bog'liqlik: subnet VPC'dan keyin yaratiladi. Buni implicit dependency deyiladi (87-darsda graf).

Data source resursga o'xshaydi, lekin faqat o'qiydi: availability zone'lar ro'yxati, so'nggi AMI'ning ID'si, hisob raqami, boshqa Terraform konfiguratsiyasining output'i. Plan'da u `Reading...` va `Read complete` deb ko'rinadi. Odatda plan paytida o'qiladi. Argumentlari hali noma'lum qiymatga bog'liq bo'lsa (masalan yaratilmagan resursning ID'si), o'qish apply'ga qoladi.

### Ish tsikli

Kundalik tsikl beshta buyruq:

| Buyruq | Nima qiladi | Bulutga boradimi |
|---|---|---|
| `terraform init` | Provider va modullarni yuklaydi, backend'ni sozlaydi | Registry'ga |
| `terraform fmt` | Kod uslubini bir xillashtiradi | Yo'q |
| `terraform validate` | Sintaksis, sxema va havolalarni tekshiradi | Yo'q |
| `terraform plan` | Kerakli va haqiqiy holat farqini ko'rsatadi | Ha (o'qiydi) |
| `terraform apply` | Rejani qo'llaydi | Ha (o'zgartiradi) |

`validate` va `fmt` tez va oflayn, shuning uchun ular CI'ning birinchi qadamlari. `plan` hech narsani o'zgartirmaydi, lekin o'qiydi, shuning uchun unga bulut hisobiga kirish kerak.

## Chuqurroq: plan va apply ichida

### Plan nimani solishtiradi

`terraform plan` uchta manbadan ish ko'radi: konfiguratsiya (kerakli holat), state (Terraform oxirgi marta ko'rgan holat) va haqiqiy bulut. Avval Core state'dagi har resurs uchun provider'dan `ReadResource` so'raydi (refresh) va haqiqiy atributlarni oladi. Keyin konfiguratsiya bilan state'ni solishtiradi. Hech qachon yaratilmagan resurs state'da yo'q, shuning uchun plan "to add" deydi. Muhandislar o'rtasidagi tushunmovchilik shundan: state faylni git'da ulashmasangiz (86-darsda backend), har kim o'z state'iga ega bo'ladi va hamma narsani "yangi" deb ko'radi.

Plan natijasidagi belgilar: `+` yaratish, `~` joyida yangilash, `-` o'chirish, `-/+` almashtirish (avval o'chirib, keyin yaratish), `<=` data source'ni o'qish. Ularning tafsiloti 87-darsda.

### Saqlangan plan

`terraform plan -out=tfplan` rejani faylga yozadi, `terraform apply tfplan` aynan shu rejani bajaradi, yangidan hisoblamaydi. CI'da odatdagi oqim: pull request'da `plan` natijasi sharhga qo'yiladi, odam ko'rib chiqadi, merge'dan keyin saqlangan plan qo'llanadi. Plan faylida state versiyasi (serial) yozilgan: ko'rib chiqish va apply orasida state o'zgargan bo'lsa, Terraform "stale plan" xatosi bilan to'xtaydi. Plan fayli sensitive qiymatlarni ochiq saqlashi mumkin, shuning uchun uni artifact sifatida ehtiyotkorlik bilan ulashing (115-dars, secret management).

### Argument turlari va ifodalar

HCL'da qiymatlar: `string`, `number`, `bool`, `list`, `map` va `object`. Ifodalarda havolalar (`aws_vpc.main.id`), satr ichiga qo'yish (`"ingest-${var.env}"`), shartli ifoda (`var.env == "prod" ? 4 : 1`), `for` ifodasi (`[for s in var.names : upper(s)]`) va yuzga yaqin o'rnatilgan funksiya ishlaydi. Funksiyalarni sinash uchun `terraform console` bor: u konfiguratsiya va state'ni yuklab, ifodani baholaydi. Provider kerak emas va bulutga bormaydi. Misol sifatida `cidrsubnet(prefix, newbits, netnum)`: VPC'ning katta bloki ichidan kichik subnet bloklarini hisoblaydi. U har subnet'ga qo'lda CIDR yozishdan saqlaydi.

## Misol: init'dan apply'gacha

Real Terraform 1.17.3 bilan. Bu muhitda haqiqiy bulut yo'q va provider registry'si yopiq, shuning uchun bu yerda faqat Terraform ichiga o'rnatilgan `terraform_data` resursi va `terraform_remote_state` data source'i ishlatiladi (ular alohida provider yuklashni talab qilmaydi). Mexanizm AWS provider'idagi bilan bir xil. Ikkita konfiguratsiya: `net` tarmoq prefiksini output qiladi, `app` uni data source orqali o'qiydi.

```bash
cd net && terraform init && terraform apply -auto-approve
```

```text
Initializing the backend...
Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform
Terraform has been successfully initialized!
terraform_data.vpc: Creating...
terraform_data.vpc: Creation complete after 0s [id=94e0be3c-e389-9324-0e88-4bdaad3129f3]
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
vpc_cidr = "10.0.0.0/16"
```

`init` provider yuklamadi: `terraform_data` Terraform'ning o'zida bor (`built in`). Registry'dagi provider uchun bu yerda yuklash chiqishi va `.terraform.lock.hcl` paydo bo'lardi. `app` konfiguratsiyasi:

```hcl
data "terraform_remote_state" "net" {
  backend = "local"

  config = {
    path = "../net/terraform.tfstate"
  }
}

resource "terraform_data" "api" {
  input = {
    name     = "ingest-api"
    vpc_cidr = data.terraform_remote_state.net.outputs.vpc_cidr
  }
}
```

Avval rejani saqlaymiz, keyin aynan uni qo'llaymiz:

```bash
terraform plan -out=tfplan | grep -E "^(data|Plan|Saved)|will be"
terraform apply tfplan | grep -E "^(terraform_data|Apply)"
terraform state list
```

```text
data.terraform_remote_state.net: Reading...
data.terraform_remote_state.net: Read complete after 0s
  # terraform_data.api will be created
Plan: 1 to add, 0 to change, 0 to destroy.
Saved the plan to: tfplan
terraform_data.api: Creating...
terraform_data.api: Creation complete after 0s [id=3e7a973e-3e94-4d58-fe30-d6c201d9fd80]
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
data.terraform_remote_state.net
terraform_data.api
```

Data source plan paytida o'qildi (`Reading...`), chunki uning argumenti (state yo'li) ma'lum. `state list` data source'ni ham, resursni ham ko'rsatadi: ikkalasi state'da turadi. Endi xato qanday ko'rinadi. `validate` va `fmt` oflayn ishlaydi:

```bash
terraform validate
terraform fmt -diff
```

```text
Error: Reference to undeclared resource

  on bad.tf line 4, in resource "terraform_data" "worker":
   4:       queue = terraform_data.nope.id

A managed resource "terraform_data" "nope" has not been declared in the root
module.
bad.tf
--- old/bad.tf
+++ new/bad.tf
@@ -1,6 +1,6 @@
 resource "terraform_data" "worker" {
   input = {
-  name = "worker"
-      queue = terraform_data.nope.id
+    name  = "worker"
+    queue = terraform_data.nope.id
   }
 }
```

`validate` bulut yoki state'ga murojaat qilmasdan mavjud bo'lmagan resursga havolani ushladi. `fmt -diff` esa chekinish va `=` ni tekislashni ko'rsatdi (`bad.tf` birinchi qator: o'zgartirilgan fayl nomi). `terraform console` yordamida funksiyalarni real tekshirish:

```bash
echo 'cidrsubnet("10.0.0.0/16", 8, 2)' | terraform console
echo '[for i in range(3) : cidrsubnet("10.0.0.0/16", 8, i)]' | terraform console
echo 'cidrsubnet("10.0.0.0/16", 8, 256)' | terraform console
```

```text
"10.0.2.0/24"
[
  "10.0.0.0/24",
  "10.0.1.0/24",
  "10.0.2.0/24",
]

Error: Error in function call

  on <console-input> line 1:
  (source code not available)

Call to function "cidrsubnet" failed: prefix extension of 8 does not
accommodate a subnet numbered 256.
```

Oxirgi xato matni real Terraform'dan: 256-blok `/24` ga (8 bit, ya'ni 256 ta blok, raqamlar 0-255) sig'maydi.

Endi laboratoriya. U o'quv modeli: provider'lar AWS'ga o'xshash soxta sxemalar, bulut xotirada, plan matni Terraform 1.17 formatiga moslab tekshirilgan. Birinchi blok provider sxemasini ko'rsatadi: har atribut majburiymi, computed'mi va o'zgarsa resursni almashtiradimi (`forcesNew`).

```ops run
const sch = (ops.tf.providers as any).aws_subnet;
ops.table(Object.entries(sch.attrs).map(([name, a]: any) => ({ attribute: name, required: a.req, computed: a.comp, forcesNew: a.fn })));
console.log("model vaqtlari [create, update, delete]:", sch.t.join(", "), "soniya");
```

```text
 attribute               | required | computed | forcesNew
-------------------------+----------+----------+-----------
 id                      | false    | true     | false
 vpc_id                  | true     | false    | true
 cidr_block              | true     | false    | true
 availability_zone       | false    | true     | true
 map_public_ip_on_launch | false    | false    | false
 tags                    | false    | false    | false
 arn                     | false    | true     | false
model vaqtlari [create, update, delete]: 2, 1, 1 soniya
```

`id` va `arn` computed: ularni provider qaytaradi, siz yozmaysiz. `vpc_id` va `cidr_block` majburiy va `forcesNew`: ularni o'zgartirsangiz, subnet almashtiriladi (87-dars). `availability_zone` ham computed, ham yozish mumkin: yozmasangiz provider tanlaydi. Endi data source, `count` va havola bilan konfiguratsiya:

```ops run
const ws = ops.tf.workspace({ cloud: new ops.tf.Cloud({ seed: 7 }), files: { "main.tf": `data "aws_availability_zones" "all" {}

resource "aws_vpc" "main" {
  cidr_block = "10.0.0.0/16"
  tags       = { Name = "telemetry" }
}

resource "aws_subnet" "private" {
  count             = 2
  vpc_id            = aws_vpc.main.id
  cidr_block        = cidrsubnet(aws_vpc.main.cidr_block, 8, count.index)
  availability_zone = data.aws_availability_zones.all.names[count.index]
}
` } });
const p = ws.plan();
console.log(p.text.split("\n").filter((l) => /Reading|Read complete|# aws|vpc_id|cidr_block|availability_zone|^Plan:/.test(l)).join("\n"));
const r = ws.apply(p);
console.log(r.timeline());
console.log(ws.stateList().join("\n"));
```

```text
data.aws_availability_zones.all: Reading...
data.aws_availability_zones.all: Read complete after 0s [id=us-east-1]
  # aws_subnet.private[0] will be created
      + availability_zone       = "us-east-1a"
      + cidr_block              = "10.0.0.0/24"
      + vpc_id                  = (known after apply)
  # aws_subnet.private[1] will be created
      + availability_zone       = "us-east-1b"
      + cidr_block              = "10.0.1.0/24"
      + vpc_id                  = (known after apply)
  # aws_vpc.main will be created
      + cidr_block                = "10.0.0.0/16"
Plan: 3 to add, 0 to change, 0 to destroy.
aws_vpc.main create          |██████████████████████████████                    | 0s-3s
aws_subnet.private[0] create |                              ████████████████████| 3s-5s
aws_subnet.private[1] create |                              ████████████████████| 3s-5s
                              jami: 5s, parallelism=10
data.aws_availability_zones.all
aws_subnet.private[0]
aws_subnet.private[1]
aws_vpc.main
```

Plan'da data source avval o'qildi, shuning uchun `availability_zone` allaqachon ma'lum (`us-east-1a`, `us-east-1b`). Subnet'ning `vpc_id` esa `(known after apply)`: VPC hali yo'q. Subnet'lar `cidrsubnet` bilan hisoblandi: `10.0.0.0/24` va `10.0.1.0/24`. Gantt'da VPC avval yaratildi (model vaqtida 3 soniya), ikkala subnet esa uning tugashini kutib bir vaqtda boshlandi. `state list` data source, ikkala subnet va VPC'ni ko'rsatadi.

### Mashq: cidrsubnet

`cidrsubnet` ni o'zingiz yozing. Subnet manzillarini qo'lda tanlash o'rniga hisoblash VPC prefiksi o'zgarganda hammasini birga yangilaydi va kesishmasligini kafolatlaydi.

```ops run
function ipToInt(ip: string): number {
  return ip.split(".").reduce((acc, octet) => acc * 256 + Number(octet), 0);
}

function intToIp(n: number): string {
  return [24, 16, 8, 0].map((shift) => (n >>> shift) & 255).join(".");
}

// cidrsubnet(prefix, newbits, netnum): prefiksni newbits bit uzaytirib, netnum-chi kichik blokni qaytaradi.
function cidrsubnet(prefix: string, newbits: number, netnum: number): string {
  const [ip, lenStr] = prefix.split("/");
  const len = Number(lenStr);
  const newLen = len + newbits;
  const base = Math.floor(ipToInt(ip) / 2 ** (32 - len)) * 2 ** (32 - len);
  // TODO: netnum'ni hisobga oling (har blok 2 ** (32 - newLen) manzil)
  // TODO: newLen > 32 yoki netnum sig'masa xato tashlang
  return `${intToIp(base)}/${newLen}`;
}

console.log(cidrsubnet("10.0.0.0/16", 8, 0), cidrsubnet("10.0.0.0/16", 8, 2));
```

```ops test
check("10.0.0.0/16 dan 8 bit, 2-blok", () => cidrsubnet("10.0.0.0/16", 8, 2) === "10.0.2.0/24");
check("blok chegarasi oktetga to'g'ri kelmasa: /23 dan 3 bit, 5-blok", () => cidrsubnet("192.168.10.0/23", 3, 5) === "192.168.11.64/26");
check("prefiksning xost qismi tashlanadi (10.0.5.0/16)", () => cidrsubnet("10.0.5.0/16", 8, 1) === "10.0.1.0/24");
check("4 bit uzaytirish: 3-blok 10.0.48.0/20", () => cidrsubnet("10.0.0.0/16", 4, 3) === "10.0.48.0/20");
check("ops.tf.cidrsubnet bilan 40 ta kombinatsiya mos", () => {
  for (const p of ["10.0.0.0/16", "172.16.0.0/12", "192.168.0.0/20", "10.8.0.0/14"]) {
    for (const nb of [1, 2, 4, 8]) {
      for (const n of [0, 1, (2 ** nb) - 1]) {
        if (cidrsubnet(p, nb, n) !== ops.tf.cidrsubnet(p, nb, n)) return false;
      }
    }
  }
  return true;
});
check("netnum sig'masa xato tashlanadi", () => {
  try { cidrsubnet("10.0.0.0/16", 8, 256); return false; } catch (e: any) { return /does not accommodate/.test(e.message); }
});
check("prefiks 32 bitdan oshsa xato tashlanadi", () => {
  try { cidrsubnet("10.0.0.0/16", 17, 0); return false; } catch (e: any) { return /insufficient address space/.test(e.message); }
});
```

## Qachon qo'llamaslik kerak

- **Provider'siz kutish.** Terraform faqat provider API'si ochib bergan narsani boshqaradi. Provider qo'llab-quvvatlamagan yoki xato bilan qo'llab-quvvatlagan funksiya uchun `local-exec` yoki alohida skriptga tushasiz. Yangi bulut xizmati chiqqanda provider uni darhol qo'llamasligi mumkin.
- **Hamma narsa uchun data source.** Data source har plan'da o'qiladi: bu API so'rovlari (rate limit, plan sekinligi). Kamdan-kam o'zgaradigan qiymatni (masalan ma'lum AMI ID) o'zgaruvchi qilib berish oddiyroq.
- **`terraform apply`ni lokal ishga tushirish.** Production'da laptopdan `apply` state'ni shaxsiy mashinada qoldirishi, versiya farqi va audit yo'qligiga olib keladi. Tartib: lokalda `plan`, CI'da `apply` (88-darsdan keyin va 92-darsda).
- **Provider versiyasini qulflamaslik.** `version` yozilmasa va lock fayl git'da bo'lmasa, ertaga `init` yangi major versiyani tortadi va plan o'zgaradi. Lock faylni commit qiling.
- **`validate` o'tdi, demak ishlaydi tasavvuri.** Validate real bulut cheklovlarini (nom band, kvota, ruxsat) tekshirmaydi. Faqat `plan` va ko'pincha faqat `apply` ularni ko'rsatadi.

## Production'da

- **Versiyalarni qulflang.** `required_version` va `required_providers` ichida `version` bo'lsin, `.terraform.lock.hcl` git'da. Provider yangilanishini alohida PR'da qiling va plan'ni ko'ring.
- **CI qadamlari tartibi.** `fmt -check`, `init -backend=false`, `validate`, `plan -out`, odam tasdig'i, `apply tfplan`. Birinchi uchtasi bulut hisobisiz ishlaydi va bir necha soniyada tugaydi.
- **Plan'ning o'zini o'qing.** `Plan: N to add, M to change, K to destroy` qatoriga qarang. Kutilmagan `destroy` yoki `must be replaced` ko'rsangiz, to'xtang (87-dars).
- **Plan vaqti.** Katta konfiguratsiyada `plan` har resursni o'qiydi (refresh). Plan 10 daqiqadan oshsa, konfiguratsiyani modul va state'larga bo'ling (88-dars) yoki `-refresh=false` ni faqat ongli ravishda ishlating.
- **Debug.** `TF_LOG=debug terraform plan` provider bilan bo'lgan RPC va API chaqiruvlarini ko'rsatadi: kutilmagan farq yoki xato sababini topish uchun.
- **Sir'lar.** Provider kirish ma'lumotlari konfiguratsiyaga yozilmasin; OIDC yoki rolga asoslangan kirish.

## Xulosa

- Terraform Core konfiguratsiya va graf bilan ishlaydi, provider'lar (gRPC plugin'lar) resurs turlarini va bulut API chaqiruvlarini beradi. `terraform init` ularni yuklaydi, `.terraform.lock.hcl` versiyani qulflaydi.
- `resource` Terraform boshqaradigan obyekt, `data` esa faqat o'qiladigan ma'lumot. Computed atributlar (`id`, `arn`) yaratilgandan keyin ma'lum bo'ladi va plan'da `(known after apply)` ko'rinadi.
- Boshqa resursning atributiga havola implicit dependency yaratadi va yaratish tartibini belgilaydi.
- Tsikl: `fmt`, `validate` (oflayn, tez), `plan` (bulutni o'qiydi), `apply`. `plan -out` bilan saqlangan reja ko'rib chiqilgan harakatlarning o'zini bajaradi.
- `plan` konfiguratsiya, state va haqiqiy holatni solishtiradi. State bo'lmasa har narsa "yangi" ko'rinadi: state'ni ulashish keyingi darsning mavzusi.
- `terraform console` bilan funksiyalarni (`cidrsubnet`) bulutsiz tekshirish mumkin.
