---
n: 86
slug: tf-state
title: "Terraform state: backend, locking va drift"
summary: "State nima uchun kerak (konfiguratsiya manzilini real obyekt ID'siga bog'laydi), terraform.tfstate'ning tuzilishi (version, serial, lineage, resources, instances), lokal state'ning muammolari va remote backend (S3), state locking (S3 lockfile, DynamoDB, lokal flock), -lock-timeout va force-unlock, drift va refresh (-refresh-only, -refresh=false), state buyruqlari (list, show, mv, rm), state'dagi sir'lar xavfi. Real Terraform 1.17.3 da state faylining JSON'i, serial o'sishi, lock xatosi, state rm natijasi ko'riladi; laboratoriyada ikki muhandis bitta backend'da, qulf muddati, force-unlock, drift va refresh=false, yetim instance. Mashqda state JSON'idan resurs manzillari (count, for_each, modul, data) chiqariladi."
duration: 55
sources:
  - id: tf-state
    note: "State vazifasi: manzillarni real obyektlarga bog'lash, metadata, ishlash tezligi; state'dagi sensitive qiymatlar"
  - id: tf-state-locking
    note: "Qulf: qaysi operatsiyalar oladi, backend'larning qo'llab-quvvatlashi, force-unlock, -lock-timeout"
  - id: tf-backend
    note: "backend bloki, S3 backend, init -migrate-state, backend o'zgarganda qayta init"
quiz:
  - q: "Ali laptopida `terraform apply` qildi va 12 resurs yaratildi. Vali repository'ni klon qilib `terraform plan` ishga tushirdi: \"Plan: 12 to add\". Nega?"
    options:
      - "Vali'ning Terraform versiyasi eskiroq va mavjud resurslarni taniy olmaydi"
      - "AWS provider bulutdagi resurslarni nomi bo'yicha qidirishda xato qilyapti"
      - "Vali klon qilgan konfiguratsiya Ali apply qilganidan albatta farq qiladi"
      - "State Ali'ning laptopida qoldi, Vali'da u bo'sh: hammasi yangi deb olinadi"
    answer: 3
    explain: "Terraform konfiguratsiya manzilini (`aws_vpc.main`) real obyekt ID'siga state orqali bog'laydi. State bo'lmasa, bulutni nom bo'yicha qidirmaydi. Yechim: ikkalasi ham bitta remote backend'dan foydalanadi (S3 + locking)."
  - q: "`terraform plan` S3 backend'da \"Error acquiring the state lock ... StatusCode: 412 ... PreconditionFailed\", Lock Info'da `Who: ali@laptop`, `Operation: OperationTypeApply` chiqdi. To'g'ri harakat qaysi?"
    options:
      - "Darhol `terraform force-unlock <ID>` qilib, o'z plan'ingizni davom ettirish"
      - "Ali'ning apply'i tugagani yoki o'lganini aniqlab, shundan keyingina qulfni ochish"
      - "`-lock=false` bilan ishlatish: plan faqat o'qiydi, shuning uchun zarari yo'q"
      - "`.tflock` faylini state bilan birga o'chirib, plan'ni eng boshidan ishga tushirish"
    answer: 1
    explain: "Qulf bir vaqtda ikki yozuvchi state'ni buzishidan saqlaydi. Force-unlock faqat qulf egasi jarayon yo'q ekani aniq bo'lgandagina xavfsiz (CI yiqilgan), aks holda ikki apply parallel ketadi. `-lock=false` va faylni o'chirish xavfli: ikkinchisi state'ni yo'qotadi."
  - q: "Katta konfiguratsiyada plan 12 daqiqa ketdi, shuning uchun jamoa hamma joyda `-refresh=false` qo'ydi. Asosiy xavf nima?"
    options:
      - "Drift ko'rinmaydi: plan state'dagi eski qiymatlarga tayanib hisoblanadi"
      - "Plan baribir tezlashmaydi, chunki vaqtning asosiy qismi graf qurishga ketadi"
      - "State fayli har plan'da noldan yozilib, eski resurs yozuvlari o'chib ketadi"
      - "Provider plugin'lari har safar registry'dan qaytadan yuklab olinadi"
    answer: 0
    explain: "Refresh state'ni haqiqiy holat bilan yangilaydi. Uni o'chirsangiz plan state'ga tayanadi, shuning uchun drift ko'rinmaydi (laboratoriyada `refresh: false` bilan \"No changes\" chiqdi). Sekin plan'ni state'larni bo'lib yoki `-target` o'rniga to'g'ri strukturaga o'tib hal qiling."
  - q: "Kimdir `terraform state rm aws_instance.ingest` bajardi va keyin `terraform apply` qildi. Nima bo'ladi?"
    options:
      - "Instance o'chiriladi, chunki state'dan chiqarilgan resurs apply'da destroy qilinadi"
      - "Apply xato beradi: konfiguratsiyada bor resurs state ichida topilmagani uchun to'xtaydi"
      - "Eski instance qoladi, Terraform esa yangisini yaratadi: eskisi yetim qoladi"
      - "Instance qayta yaratiladi va eskisi shu apply'da avtomatik o'chiriladi"
    answer: 2
    explain: "`state rm` faqat state yozuvini olib tashlaydi, bulutga tegmaydi. Terraform yangi instance yaratadi (dublikat, ortiqcha xarajat). State'dan olib tashlash resursni Terraform'ga bermaslik uchun, o'chirish uchun emas; qayta olish uchun `import` kerak (89-dars)."
  - q: "Konfiguratsiyada `password = var.db_password` (`sensitive = true`) bor. `terraform plan` chiqishida `(sensitive value)` ko'rinadi. Parolni qayerdan topish mumkin?"
    options:
      - "Hech qayerdan: sensitive qiymat state'ga shifrlangan holda yoziladi"
      - "State faylidan: u yerda ochiq matnda turadi, state'ni himoyalash shart"
      - "Plan faylidan: state'ga sensitive qiymatlarning hash'i yoziladi xolos"
      - "`terraform output`dan: har bir sensitive o'zgaruvchi output bo'ladi"
    answer: 1
    explain: "`sensitive` faqat CLI chiqishida yashiradi. State'da qiymat ochiq yoziladi (88-dars real misolida `s3cret` state faylida topildi). Shuning uchun state bucket'iga kirish minimal bo'lishi, shifrlash yoqilishi va state hech qachon git'ga tushmasligi kerak."
  - q: "State faylida `lineage` va `serial` maydonlari bor. Ular nimaga kerak?"
    options:
      - "`lineage` state'ning noyob ID'si, `serial` o'zgarishlar raqami: xato yozishdan himoya"
      - "`lineage` provider versiyasi, `serial` esa Terraform versiyasi: mos kelmaslikdan himoya"
      - "Ikkalasi ham ma'lumot uchun yoziladi, state yozilayotganda ularni hech kim tekshirmaydi"
      - "`serial` state'dagi resurslar soni, `lineage` esa modullarning ichma-ich chuqurligi"
    answer: 0
    explain: "Real Terraform 1.17.3 da 3 resurs yaratilgach `serial` 4 bo'ldi, bitta resurs yangilangach 6: har yozuvda oshadi. `terraform state push` boshqa lineage'li yoki eski serial'li state'ni `-force` siz rad etadi: lineage boshqa konfiguratsiyaning state'ini, serial eski nusxani yangisi ustiga yozishdan himoya qiladi."
task:
  title: "State JSON'idan resurs manzillarini chiqarish"
  prompt: |
    `terraform.tfstate` (format version 4) ichida `resources` massivi bor. Har element `mode` (`managed` yoki `data`), `type`, `name`, ixtiyoriy `module` (masalan `module.net`) va `instances` ro'yxatiga ega; `count` va `for_each` bo'lsa har instance'da `index_key` (son yoki satr) bo'ladi. `addresses(state)` funksiyasini yozing: `terraform state list` ko'rinishidagi manzillarni alifbo tartibida qaytaradi.

    Qoidalar: `data` resurslarga `data.` prefiksi qo'shiladi; modul ichidagi resursga modul prefiksi (`module.net.`) qo'shiladi (data bo'lsa `module.net.data.aws_region.current`); son indeks `[0]`, satr indeks `["raw"]` ko'rinishida. Starter faqat `tur.nom` yasaydi. Testlarning oxirgisi laboratoriya `ws.stateList()` bilan solishtiradi.
  solutionNotes: |
    - Manzil qismlari tartibi: modul prefiksi, `data.` (agar data bo'lsa), `type.name`, so'ng indeks. Real Terraform manzil formati shu.
    - Indeks turi (son yoki satr) manzil ko'rinishini belgilaydi: `[0]` va `["raw"]`. Satr qiymat uchun `JSON.stringify` qo'shtirnoq va escape'ni to'g'ri beradi.
    - Instance'da `index_key` yo'q bo'lsa (count/for_each ishlatilmagan) indeks qo'shilmaydi. `0` qiymati ham haqiqiy indeks, shuning uchun `=== undefined` bilan tekshiriladi, `if (key)` bilan emas.
    - State faylidagi `resources` bo'yicha shu yo'l bilan `state list`, `state mv` va `state rm` manzillarni topadi: state manzillar va real ID'lar orasidagi bog'lanish jadvali.
  checklist:
    - "Data resurslarga data. prefiksi qo'shiladi"
    - "Modul ichidagi resurs modul prefiksi bilan chiqadi"
    - "Son indeks [0], satr indeks [\"kalit\"] ko'rinishida; 0 indeks tushib qolmaydi"
    - "Natija alifbo tartibida"
  lang: ts
  starter: |
    type Instance = { index_key?: number | string };
    type StateRes = { mode: "managed" | "data"; type: string; name: string; module?: string; instances: Instance[] };
    type State = { resources: StateRes[] };

    // State JSON'idan `terraform state list` manzillarini yasaydi (alifbo tartibida).
    function addresses(state: State): string[] {
      const out: string[] = [];
      for (const r of state.resources) {
        for (const inst of r.instances) {
          // TODO: data. prefiksi, module prefiksi va index_key ([0] yoki ["kalit"]) ni qo'shing
          out.push(`${r.type}.${r.name}`);
        }
      }
      return out.sort();
    }

    const demo: State = {
      resources: [
        { mode: "managed", type: "aws_vpc", name: "main", instances: [{}] },
        { mode: "managed", type: "aws_subnet", name: "private", instances: [{ index_key: 0 }, { index_key: 1 }] },
      ],
    };
    console.log(addresses(demo).join("\n"));
  solution: |
    type Instance = { index_key?: number | string };
    type StateRes = { mode: "managed" | "data"; type: string; name: string; module?: string; instances: Instance[] };
    type State = { resources: StateRes[] };

    // State JSON'idan `terraform state list` manzillarini yasaydi (alifbo tartibida).
    function addresses(state: State): string[] {
      const out: string[] = [];
      for (const r of state.resources) {
        for (const inst of r.instances) {
          const key = inst.index_key === undefined ? "" : typeof inst.index_key === "number" ? `[${inst.index_key}]` : `[${JSON.stringify(inst.index_key)}]`;
          const prefix = (r.module ? r.module + "." : "") + (r.mode === "data" ? "data." : "");
          out.push(`${prefix}${r.type}.${r.name}${key}`);
        }
      }
      return out.sort();
    }

    const demo: State = {
      resources: [
        { mode: "managed", type: "aws_vpc", name: "main", instances: [{}] },
        { mode: "managed", type: "aws_subnet", name: "private", instances: [{ index_key: 0 }, { index_key: 1 }] },
      ],
    };
    console.log(addresses(demo).join("\n"));
---

## Muammo

Ali laptopida `terraform apply` qildi: VPC, subnet'lar, baza va navbat yaratildi. Ertasi kuni Vali repository'ni klon qilib `terraform plan` ishga tushirdi va "Plan: 12 to add" ni ko'rdi. U `apply` qildi va "already exists" xatolariga duch keldi, bir qismi esa xatosiz o'tib, ikkinchi nusxa yaratdi: endi bulutda ikkita subnet va ikkita navbat bor. Uchinchi hafta CI'da `apply` ishlayotganda Ali ham laptopdan `apply` boshladi va ikkala jarayon bir-biriga xalaqit berdi. Bir kuni esa bazaning xavfsizlik guruhida port `0.0.0.0/0` ga ochiq turganini payqashdi: kimdir debug paytida konsolda ochgan, kodda esa bunday qator yo'q.

Hammasining sababi bitta: Terraform konfiguratsiyadagi `aws_vpc.main` bulutdagi qaysi VPC ekanini qayerdadir eslab qolishi kerak. Bu joy state. Bu dars state'ning ichini (haqiqiy `terraform.tfstate` faylini ochib), uni jamoa bo'lib ulashish yo'lini (remote backend), parallel yozishdan himoyani (locking) va state bilan haqiqat orasidagi farqni (drift) ko'rsatadi.

## Asosiy g'oya

### State nima uchun kerak

State konfiguratsiya manzillarini real obyektlarga bog'laydi. Konfiguratsiyada `aws_instance.ingest` deb yozilgan, bulutda esa ID'si `i-0abc...` bo'lgan instance. Bulutning o'zi buni bilmaydi: instance'ning "Terraform manzili" degan atributi yo'q. State shu juftlikni saqlaydi. Undan tashqari state:

- yaratilgan resursning barcha atributlarini keshlaydi: plan har safar hamma narsani API'dan so'ramaydi va computed qiymatlarni (`id`, `arn`) boshqa resurslar uchun saqlaydi;
- bog'liqliklarni eslab qoladi: konfiguratsiyadan resurs olib tashlansa, uni qaysi tartibda o'chirishni state'dagi ma'lumot aniqlaydi;
- konfiguratsiyada endi yo'q resursni topishga imkon beradi (o'chirish uchun; 84-darsdagi kerakli va haqiqiy holat farqiga state uchinchi manba bo'lib qo'shiladi).

State oddiy JSON fayl (format version 4). Lokal Terraform backend'da u ish katalogidagi `terraform.tfstate`. Boshqa backend'larda xuddi shu JSON bulutda saqlanadi.

### Lokal state'ning muammolari va remote backend

Lokal fayl bitta odam uchun yetadi. Jamoa uchun uchta muammo bor: state'ni ulashish (Ali'ning laptopida qoladi), bir vaqtda yozishdan himoya yo'qligi (faqat bitta mashinadagi fayl qulfi bor) va state'dagi sir'lar (laptopda ochiq matn). Yechim remote backend: state umumiy joyda turadi. S3 backend'ning ko'rinishi:

```hcl
terraform {
  backend "s3" {
    bucket       = "acme-tf-state"
    key          = "prod/ingest/terraform.tfstate"
    region       = "eu-central-1"
    encrypt      = true
    use_lockfile = true
  }
}
```

Backend blokida o'zgaruvchilar va havolalar ishlamaydi: `init` konfiguratsiyani baholashdan oldin backend'ni sozlaydi. Muhitga qarab o'zgaradigan qismlar `terraform init -backend-config=prod.hcl` bilan beriladi. Backend o'zgarsa (lokal'dan S3'ga), `terraform init -migrate-state` mavjud state'ni yangi joyga ko'chiradi.

### Locking

Terraform state'ni yozishi mumkin bo'lgan operatsiyalarda (`plan`, `apply`, `state` buyruqlari) avval qulf oladi. Qulf egasi haqida ma'lumot yozadi (ID, kim, qaysi operatsiya, qachon). Qulf band bo'lsa, ikkinchi buyruq xato bilan to'xtaydi. Backend'ga qarab mexanizm farq qiladi:

| Backend | Qulf mexanizmi |
|---|---|
| lokal | fayl qulfi (operatsion tizimning flock'i), bitta mashina ichida |
| S3, `use_lockfile = true` | state yonida `.tflock` fayli, S3'ga shartli yozuv (`If-None-Match: *`) bilan yaratiladi |
| S3, `dynamodb_table` | DynamoDB'ga shartli yozuv; Terraform 1.17.3 manba kodida bu parametr deprecated deb belgilangan |

Fayl asosidagi qulf yaxshi, chunki alohida jadval kerak emas. Qulf olinmasa buyruq darhol to'xtaydi; `-lock-timeout=30s` bilan kutish mumkin: Terraform shu vaqt davomida qayta urinadi. Jarayon o'lib qulf tushmay qolsa (CI runner o'ldirildi), `terraform force-unlock <ID>` qulfni majburan oladi. Buni faqat qulf egasi haqiqatan tirik emasligiga ishonch hosil qilgandan keyin qiling, aks holda ikki `apply` parallel ketadi.

### Drift va refresh

Real tizim state'dan chetga chiqishi mumkin: konsolda qo'lda o'zgartirish, boshqa skript, bulutning o'zi (masalan avtomatik yangilanish). Bunday farq drift deyiladi (84-dars). `terraform plan` avval refresh qiladi: state'dagi har resurs uchun provider'dan real atributlarni o'qiydi va state'ni yangilaydi. Farq topilsa, plan "Objects have changed outside of Terraform" deb ko'rsatadi, so'ng konfiguratsiya bo'yicha qanday tuzatishni.

Uchta rejim:

- Oddiy `plan`: refresh va konfiguratsiya bo'yicha farqni hisoblash.
- `plan -refresh-only` (va `apply -refresh-only`): faqat state'ni haqiqiy holatga moslaydi, infratuzilmani o'zgartirmaydi. Drift'ni qabul qilishga qaror qilganingizda (konsoldagi o'zgarish to'g'ri edi, kodni keyin tuzatasiz) ishlatiladi. Eski `terraform refresh` buyrug'i shuning o'rnini bosgan.
- `plan -refresh=false`: o'qishni o'tkazib yuboradi, state'ga ishonadi. Tez, lekin drift ko'rinmaydi.

```mermaid
flowchart TB
    subgraph R["Remote backend (S3)"]
        S["terraform.tfstate"]
        L[".tflock"]
    end
    Ali["Ali: apply"] -->|1. qulf| L
    Ali -->|2. o'qish va yozish| S
    Vali["Vali: plan"] -.->|qulf band: xato yoki -lock-timeout| L
    S <-->|refresh| Cloud["Bulut API"]
```

## Chuqurroq: state faylining ichi

### Tuzilma

Real Terraform 1.17.3 bilan uchta resurs yaratamiz: `migrate` va ikki nusxali `queue` (`count = 2`), keyin state'ning tuzilishini `jq` bilan ko'ramiz. Ustki darajada `version` (format 4), `terraform_version`, `serial`, `lineage` va `resources`. `serial` har yozuvda oshadi. `lineage` esa state yaratilganda bir marta tayinlanadigan UUID: u state'ning "hayot chizig'i" va hech qachon o'zgarmaydi. `terraform state push` eski serial'li yoki boshqa lineage'li state'ni `-force` siz rad etadi: boshqa konfiguratsiyaning state'i yoki eski nusxa yangisining ustiga yozilmasligi uchun.

Har `resources` elementida `mode` (`managed` yoki `data`), `type`, `name`, `provider`, ixtiyoriy `module` va `instances` ro'yxati bor. `count` yoki `for_each` bo'lsa har instance'da `index_key` ham bo'ladi: son (`0`) yoki satr (`"raw"`). Instance'ning `attributes` obyekti provider qaytargan hamma narsani saqlaydi, `sensitive_attributes` ro'yxati qaysi yo'llar sensitive deb belgilanganini aytadi.

### Sir'lar

`sensitive = true` faqat CLI chiqishini yashiradi (`(sensitive value)`). State'da qiymat ochiq yoziladi: bazaning `password` argumenti, `random_password` natijasi, private key. Demak state sir ma'lumotlar ombori: backend'ga kirish minimal bo'lsin (CI roli va bir necha odam), shifrlash yoqilsin (`encrypt = true` va KMS), bucket'da versiyalash bo'lsin (buzilgan state'ni tiklash uchun) va state hech qachon git'ga tushmasin. Sir'ni umuman state'ga tushirmaslik yo'llari 115-darsda ko'riladi.

### State buyruqlari

| Buyruq | Nima qiladi | Bulutga tegadimi |
|---|---|---|
| `terraform state list` | Manzillar ro'yxati | Yo'q |
| `terraform state show ADDR` | Bitta resursning saqlangan atributlari | Yo'q |
| `terraform state mv A B` | State'da manzilni o'zgartiradi (refaktoring) | Yo'q |
| `terraform state rm ADDR` | State yozuvini olib tashlaydi, resursni emas | Yo'q |
| `terraform state pull` / `push` | State'ni yuklab olish yoki yuklash | Yo'q |

`state mv` va `state rm` xavfli: ular bulutga tegmaydi, faqat Terraform'ning bilimini o'zgartiradi. Ulardan oldin state'ning nusxasini oling (backend versiyalash yoki `state pull`). Refaktoringda qulayroq usul `moved` bloki bo'lib, uni 89-darsda ko'ramiz.

### Bir state yoki ko'p state

Katta tizimni bitta state'ga solish ikki muammo beradi: plan sekin (har resurs refresh qilinadi) va xato radiusi katta (bitta noto'g'ri `apply` hammasiga ta'sir qiladi, qulf hamma uchun band). Odatda state'lar muhit (dev, prod) va komponent (tarmoq, baza, ilova) bo'yicha bo'linadi. Komponentlar orasidagi qiymatlarni output va `terraform_remote_state` data source (85-darsda misol) orqali uzatish mumkin. Narxi: komponentlar orasida bog'liqlik qo'lda boshqariladi, tartib bilan `apply` qilinadi.

## Misol: state'ni real va modelda ko'rish

Real Terraform 1.17.3, lokal backend. Konfiguratsiya: `terraform_data.migrate` va undan keyin ikki `queue`:

```hcl
resource "terraform_data" "migrate" {
  input = "v1"
}

resource "terraform_data" "queue" {
  count = 2
  input = terraform_data.migrate.id
}
```

```bash
terraform apply -auto-approve | tail -1
jq -c '{version, terraform_version, serial, lineage}' terraform.tfstate
jq -c '.resources[] | {mode, type, name, index_keys: [.instances[].index_key]}' terraform.tfstate
jq -c '.resources[0].instances[0] | {schema_version, attributes}' terraform.tfstate
```

```text
Apply complete! Resources: 3 added, 0 changed, 0 destroyed.
{"version":4,"terraform_version":"1.17.3","serial":4,"lineage":"5406f1fc-222a-1629-e4d9-84fbfc8310db"}
{"mode":"managed","type":"terraform_data","name":"migrate","index_keys":[null]}
{"mode":"managed","type":"terraform_data","name":"queue","index_keys":[0,1]}
{"schema_version":0,"attributes":{"id":"e85f1692-7e21-bbaf-d310-960d31dec9da","input":{"value":"v1","type":"string"},"output":{"value":"v1","type":"string"},"store":null,"triggers_replace":null}}
```

Uchta resurs yaratilganda `serial` 4 ga yetdi: bitta `apply` state'ni bir necha marta yozadi (resurs yaratilganda va natijalar saqlanganda), shuning uchun serial resurslar soni bilan mos kelmaydi. `migrate` uchun `index_keys` `[null]`: indeks yo'q, `queue` uchun `[0,1]`. Atributlar to'liq saqlangan, `input` esa qiymat bilan birga turi bilan yozilgan. Endi `migrate` ni o'zgartiramiz va state buyruqlarini ishlatamiz:

```bash
sed -i 's/"v1"/"v2"/' main.tf
terraform apply -auto-approve | tail -1
jq .serial terraform.tfstate
terraform state list
terraform state rm 'terraform_data.queue[1]'
terraform plan | grep -E "^(  #|Plan)"
```

```text
Apply complete! Resources: 0 added, 1 changed, 0 destroyed.
6
terraform_data.migrate
terraform_data.queue[0]
terraform_data.queue[1]
Removed terraform_data.queue[1]
Successfully removed 1 resource instance(s).
  # terraform_data.queue[1] will be created
Plan: 1 to add, 0 to change, 0 to destroy.
```

Bitta yangilanishdan keyin `serial` 6. `state rm` dan keyin Terraform `queue[1]` ni tanimaydi: konfiguratsiyada `count = 2` bor, state'da bitta, shuning uchun u yangisini yaratmoqchi. Haqiqiy bulutda bu eski obyekt yetim qolishini va dublikat paydo bo'lishini bildiradi (laboratoriyada ko'ramiz). Locking'ni real tekshirish uchun uzoq ishlaydigan `apply` kerak: resursga `local-exec` provisioner bilan `sleep 10` qo'shamiz va ishga tushirib turib, boshqa terminaldan `plan` qilamiz:

```bash
terraform apply -auto-approve &
terraform plan
terraform plan -lock-timeout=30s
```

```text
Error: Error acquiring the state lock

Error message: resource temporarily unavailable
Lock Info:
  ID:        17ff9382-35da-9fb3-7b8b-e6809ed8796e
  Path:      terraform.tfstate
  Operation: OperationTypeApply
  Who:       root@vm
  Version:   1.17.3
  Created:   2026-12-16 04:12:17.76976497 +0000 UTC
  Info:      

Acquiring state lock. This may take a few moments...
No changes. Your infrastructure matches the configuration.
```

Birinchi `plan` darhol qulf xatosi bilan to'xtadi. Lokal backend'da xato matni "resource temporarily unavailable": bu fayl qulfining operatsion tizim xabari (chiqish qisqartirilgan, xato matnining oxiridagi tushuntirish olib tashlandi). Ikkinchi `plan` `-lock-timeout=30s` bilan qulf bo'shashini kutdi va apply tugagach muvaffaqiyatli o'tdi. Real jamoada qulf S3'da turadi. Laboratoriya modeli shuni ko'rsatadi: bitta backend'ni ikki muhandis ishlatadi.

```ops run
const be = ops.tf.backend({ type: "s3", bucket: "acme-tf", key: "prod/terraform.tfstate" });
const cloud = new ops.tf.Cloud({ seed: 3 });
const files = { "main.tf": 'resource "aws_s3_bucket" "b" {\n  bucket = "acme-logs"\n}\n' };
const ali = ops.tf.workspace({ files, cloud, backend: be, who: "ali@laptop" });
const vali = ops.tf.workspace({ files, cloud, backend: be, who: "vali@laptop" });
const brief = (m: string) => m.split("\n").filter((l) => /Path:|Operation:|Who:/.test(l)).join("\n") + "\n" + m.match(/StatusCode: \d+/)![0];

ali.apply(undefined, { holdLockFor: 30 });          // Ali'ning apply'i tugamadi, qulf 30 s turadi
try { vali.plan(); } catch (e: any) { console.log(brief(e.message)); }
be.advance(31);
console.log("31 s keyin Vali plan:", JSON.stringify(vali.plan().summary));

const stuck = be.forceLock({ who: "runner@ci-7f3a" });  // CI runner qulfni olib o'ldi
try { ali.plan(); } catch (e: any) { console.log("ID mos:", e.message.includes(stuck.ID)); }
console.log(ali.forceUnlock(stuck.ID).split("\n")[0]);
```

```text
  Path:      acme-tf/prod/terraform.tfstate.tflock
  Operation: OperationTypeApply
  Who:       ali@laptop
StatusCode: 412
31 s keyin Vali plan: {"add":0,"change":0,"destroy":0,"import":0}
ID mos: true
Terraform state has been successfully unlocked!
```

Model S3 lockfile rejimini ko'rsatadi (`use_lockfile`): xato matnida `.tflock` yo'li va S3'ning shartli yozuv rad etishi (`412 PreconditionFailed`) bor. Qulf `holdLockFor` bilan 30 model soniyaga uzaytirildi, `be.advance` bilan model soati oldinga surildi va qulf muddati tugadi. Ikkinchi qismda "o'lgan" CI runner qulfi `force-unlock` bilan olindi. Endi drift va yetim resurs:

```ops run
const cloud = new ops.tf.Cloud({ seed: 3 });
const ws = ops.tf.workspace({ cloud, files: { "main.tf": `resource "aws_security_group" "db" {
  name = "db"
  ingress {
    from_port   = 5432
    to_port     = 5432
    protocol    = "tcp"
    cidr_blocks = ["10.0.0.0/16"]
  }
}

resource "aws_instance" "ingest" {
  ami           = "ami-1"
  instance_type = "t3.micro"
}
` } });
ws.apply();
const lines = (t: string) => t.split("\n").filter((l) => /^\s*# aws|^\s+[+-] "|^Plan|^No changes|Note: Obj/.test(l)).join("\n");

// 1) konsolda kimdir 5432 portni hammaga ochdi
cloud.modify("aws_security_group.db", { ingress: [{ from_port: 5432, to_port: 5432, protocol: "tcp", cidr_blocks: ["0.0.0.0/0"] }] });
console.log(lines(ws.plan().text));
console.log("refresh=false:", ws.plan({ refresh: false }).text.split("\n")[0]);
ws.apply();   // konfiguratsiya bo'yicha qaytarildi

// 2) state'dan instance olib tashlandi
ws.stateRm("aws_instance.ingest");
const p = ws.plan();
console.log(lines(p.text));
ws.apply(p);
console.log("bulutda instance:", cloud.list().filter((o) => o.type === "aws_instance").length, "ta");
```

```text
Note: Objects have changed outside of Terraform
  # aws_security_group.db has changed
              + "0.0.0.0/0",
              - "10.0.0.0/16",
  # aws_security_group.db will be updated in-place
              + "10.0.0.0/16",
              - "0.0.0.0/0",
Plan: 0 to add, 1 to change, 0 to destroy.
refresh=false: No changes. Your infrastructure matches the configuration.
  # aws_instance.ingest will be created
Plan: 1 to add, 0 to change, 0 to destroy.
bulutda instance: 2 ta
```

Birinchi qismda `plan` tashqi o'zgarishni (`has changed`) ko'rsatdi va konfiguratsiya bo'yicha `0.0.0.0/0` ni `10.0.0.0/16` ga qaytarishni rejalashtirdi. `refresh: false` bilan esa "No changes": xavfli o'zgarish ko'rinmay qoldi. Ikkinchi qismda `state rm` dan keyin konfiguratsiyada bor instance "yaratiladi" deb rejalashtirildi, apply esa bulutda ikkita instance qoldirdi: eskisi yetim, hech kim uni boshqarmaydi, lekin pul to'lanadi.

### Mashq: state manzillari

State JSON'idan `terraform state list` manzillarini yasang: `data.` prefiksi, `module.` prefiksi va indeksni (`[0]`, `["raw"]`) to'g'ri qo'shing.

```ops run
type Instance = { index_key?: number | string };
type StateRes = { mode: "managed" | "data"; type: string; name: string; module?: string; instances: Instance[] };
type State = { resources: StateRes[] };

// State JSON'idan `terraform state list` manzillarini yasaydi (alifbo tartibida).
function addresses(state: State): string[] {
  const out: string[] = [];
  for (const r of state.resources) {
    for (const inst of r.instances) {
      // TODO: data. prefiksi, module prefiksi va index_key ([0] yoki ["kalit"]) ni qo'shing
      out.push(`${r.type}.${r.name}`);
    }
  }
  return out.sort();
}

const demo: State = {
  resources: [
    { mode: "managed", type: "aws_vpc", name: "main", instances: [{}] },
    { mode: "managed", type: "aws_subnet", name: "private", instances: [{ index_key: 0 }, { index_key: 1 }] },
  ],
};
console.log(addresses(demo).join("\n"));
```

```ops test
check("oddiy resurs: aws_vpc.main", () => JSON.stringify(addresses({ resources: [{ mode: "managed", type: "aws_vpc", name: "main", instances: [{}] }] })) === '["aws_vpc.main"]');
check("count: raqamli indeks [0], [1]", () => {
  const s = { resources: [{ mode: "managed" as const, type: "aws_subnet", name: "p", instances: [{ index_key: 0 }, { index_key: 1 }] }] };
  return JSON.stringify(addresses(s)) === '["aws_subnet.p[0]","aws_subnet.p[1]"]';
});
check("for_each: satr kalit qo'shtirnoq bilan", () => {
  const s = { resources: [{ mode: "managed" as const, type: "aws_s3_bucket", name: "logs", instances: [{ index_key: "raw" }] }] };
  return addresses(s)[0] === 'aws_s3_bucket.logs["raw"]';
});
check("data source: data. prefiksi", () => addresses({ resources: [{ mode: "data", type: "aws_region", name: "current", instances: [{}] }] })[0] === "data.aws_region.current");
check("modul ichidagi resurs: module.net. prefiksi", () => addresses({ resources: [{ mode: "managed", module: "module.net", type: "aws_vpc", name: "this", instances: [{}] }] })[0] === "module.net.aws_vpc.this");
check("ops.tf workspace state'i bilan mos (data, count, for_each, modul)", () => {
  const ws = ops.tf.workspace({ files: { "main.tf": 'module "net" {\n  source = "./modules/net"\n}\ndata "aws_region" "current" {}\nresource "aws_s3_bucket" "logs" {\n  for_each = toset(["clean", "raw"])\n  bucket   = "tele-${each.key}"\n}\nresource "aws_instance" "w" {\n  count         = 2\n  ami           = "ami-1"\n  instance_type = "t3.micro"\n}\n' }, modules: { "./modules/net": 'resource "aws_vpc" "this" {\n  cidr_block = "10.0.0.0/16"\n}\n' } });
  ws.apply();
  return JSON.stringify(addresses(ws.state as any)) === JSON.stringify([...ws.stateList()].sort());
});
```

## Qachon qo'llamaslik kerak

- **Hamma narsa uchun bitta state.** 300 resurs bitta state'da: plan sekin, qulf butun jamoa uchun band, xato radiusi katta. Komponentlar bo'yicha bo'ling.
- **Ortiqcha bo'laklash.** Har resurs uchun alohida state ham yomon: komponentlar orasidagi bog'liqlikni qo'lda boshqarish va `apply` tartibi og'ir bo'ladi. Birga o'zgaradigan va birga yashaydigan resurslar bitta state'da tursin.
- **`-lock=false` va `-refresh=false` odat.** Ular vaqtinchalik chora, standart emas. Qulfni o'chirsangiz state buzilishi mumkin, refresh'ni o'chirsangiz drift ko'rinmaydi.
- **State'ni qo'lda tahrirlash.** JSON'ni matn muharriri bilan o'zgartirish serial va strukturani buzishi mumkin. `state mv`, `state rm`, `moved` va `import` bor, ulardan foydalaning.
- **State'ni git'da saqlash.** Fayl sir'lar saqlaydi, qulf yo'q va merge konfliktlari state'ni buzadi.
- **Noto'g'ri tasavvur: "state backup'ni git kabi ishlataman".** State oldingi holatni emas, joriyni saqlaydi. Tarix uchun backend'da versiyalashni yoqing.

## Production'da

- **Backend'ni birinchi kundan remote qiling.** Shifrlash, versiyalash, minimal ruxsat, `use_lockfile` (yoki DynamoDB). State bucket'ini Terraform'ning o'zi boshqarmasin: "tuxum va tovuq" muammosi, uni alohida bootstrap bosqichida yarating.
- **Lock xatosi.** Avval `Who` va `Created` ga qarang. Odam yoki CI jarayoni tirikmi? Faqat aniq o'lgan bo'lsa `force-unlock`. CI'da bir muhit uchun `concurrency` guruhi (33-dars) parallel `apply`'ni oldindan to'sadi.
- **Drift monitoring.** Kechalik `terraform plan -detailed-exitcode -lock=false` (faqat o'qish uchun, qulfsiz) va exit kod 2 bo'lsa xabar. Drift'ni qaysi resurslarda ko'p ko'rasiz: shu yerda konsolga yozish ruxsatini yoping.
- **State o'lchami va plan vaqti.** `terraform state list | wc -l` resurslar soni. Yuzlab bo'lsa va plan daqiqalarga cho'zilsa, bo'lish vaqti.
- **Backup.** Backend'da versiyalash yoqilgan bo'lsin: noto'g'ri `state rm` yoki `push` dan keyin oldingi versiyani tiklash mumkin.
- **Sir'lar.** State'ga tegishli CI roli va oz sonli odam, audit log (CloudTrail kabi) yoqilgan.

## Xulosa

- State konfiguratsiya manzillarini real obyekt ID'lariga bog'laydi va atributlarni keshlaydi. State bo'lmasa, Terraform nimani yaratganini bilmaydi.
- Lokal state jamoaga mos emas: remote backend (S3, `use_lockfile`) state'ni ulashadi, shifrlaydi va versiyalaydi.
- Locking parallel yozishdan saqlaydi. Qulf band bo'lsa `-lock-timeout` bilan kuting, `force-unlock` ni faqat egasi o'lganini bilganingizda ishlating.
- Drift: plan avval refresh qiladi va tashqi o'zgarishni ko'rsatadi. `-refresh=false` drift'ni yashiradi, `-refresh-only` esa state'ni haqiqatga moslaydi.
- `state rm` va `state mv` faqat state'ga tegadi: noto'g'ri `rm` yetim resurs va dublikat qoldiradi.
- State'da sir'lar ochiq: `sensitive` faqat chiqishni yashiradi. Backend'ga kirishni cheklang, shifrlang va state'ni git'ga qo'ymang.
