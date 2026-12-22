---
n: 92
slug: iac-sifati
title: "IaC sifati: tflint, policy as code va plan review"
summary: "Infratuzilma kodi uchun tekshiruvlar zinapoyasi: `terraform fmt -check` va `validate`, tflint (provider qoidalari, eskirgan sintaksis), `terraform test` (`assert`, `expect_failures`), statik skaner Checkov va plan ustidagi siyosat: OPA, Rego va Conftest bilan `terraform show -json` natijasini tekshirish (`deny` va `warn`). Real tflint 0.66.0, OPA, Conftest, Checkov va Terraform test chiqishlari; laboratoriyada plan JSON ustida siyosat va plan review xulosasi (create, update, replace, delete, himoyalangan turning o'chishi)."
duration: 60
sources:
  - id: tflint
    note: "Qoidalar va ruleset plugin'lari (terraform, aws), .tflint.hcl konfiguratsiyasi, chiqish formati"
  - id: checkov
    note: "Statik skaner, tayyor qoida identifikatorlari (CKV_AWS_*), skip izohlari"
  - id: opa
    note: "Rego tili, siyosatlarni testlash (opa test), input va qaror modeli"
  - id: conftest
    note: "conftest test, deny va warn konventsiyasi, terraform show -json natijasiga siyosat qo'llash"
quiz:
  - q: "PR'da `instance_type = \"t3.mikro\"` bor. `terraform validate` va `terraform plan` o'tdi. Qaysi tekshiruv bu xatoni apply'dan oldin ushlay oladi?"
    options:
      - "`terraform fmt -check`: noto'g'ri qiymatni format xatosi deb biladi"
      - "AWS ruleset'li tflint: u noma'lum instance turini xato deb ko'rsatadi"
      - "`terraform graph`: mavjud bo'lmagan turni bog'liqlik grafida ochib beradi"
      - "Hech biri: instance turi xatosini faqat bulut `apply` paytida ushlaydi"
    answer: 1
    explain: "validate sintaksis va ichki havolalarni tekshiradi, instance turlari ro'yxatini bilmaydi. tflint AWS ruleset'i haqiqiy turlarni biladi. `fmt` faqat formatga qaraydi, `graph` faqat bog'liqlikni chizadi. Statik tekshiruv bu xatoni apply'dan oldin topadi."
  - q: "`terraform fmt -check` formatlanmagan fayl topganda nima qaytaradi?"
    options:
      - "Fayllarni o'zi formatlab tuzatadi va 0 chiqish kodini qaytaradi"
      - "Fayllarni o'zgartirmaydi va noldan farqli chiqish kodini qaytaradi"
      - "Formatlanmagan fayllar uchun ogohlantirish chiqarib, 0 kodini qaytaradi"
      - "Ish papkasiga belgi qo'yib, keyingi `terraform plan`ni to'xtatib qo'yadi"
    answer: 1
    explain: "`-check` rejimida fmt hech narsani yozmaydi, faqat tekshiradi: formatlanmagan fayl bo'lsa kod noldan farqli bo'ladi, shuning uchun CI qadami yiqiladi. Tuzatish uchun `-check`siz `terraform fmt` kerak."
  - q: "Conftest siyosatida `deny` va `warn` qoidalari farqi nima?"
    options:
      - "Farqi yo'q: ikkalasi ham buzilganda testni yiqitadi, faqat xabar boshqacha"
      - "`deny` ogohlantirish chiqaradi, `warn` esa testni noldan farqli kod bilan yiqitadi"
      - "`deny` testni yiqitadi, `warn` ko'rsatiladi, lekin yiqitmaydi"
      - "`deny` Terraform plan'lari uchun, `warn` esa Kubernetes manifestlari uchun"
    answer: 2
    explain: "Conftest konventsiyasi: `deny` buzilishi muvaffaqiyatsizlik, `warn` esa ogohlantirish. Yangi siyosatni avval `warn` bilan yoqib, qancha joyda buzilishini ko'rib, keyin `deny` ga o'tkazish mumkin."
  - q: "Nega 'bazani o'chirma' qoidasini `.tf` fayllarni skanerlaydigan vosita bilan emas, plan JSON'i ustida yozgan afzal?"
    options:
      - "Plan JSON'i kichikroq bo'lgani uchun uni skanerlash `.tf` fayllardan ancha tez"
      - "Statik skanerlar Python kodi uchun yozilgan va HCL resurslarini o'qiy olmaydi"
      - "Rego JSON bilan ishlaydi, HCL'dan olingan ma'lumotga esa qoida yozib bo'lmaydi"
      - "Resurs o'chirilishi faqat state bilan solishtirilgan plan natijasida ko'rinadi"
    answer: 3
    explain: "Baza `identifier` ni o'zgartirish koddagi bitta qator, lekin uning oqibati almashtirish. Bu `change.actions` da faqat plan'da paydo bo'ladi. Boshqa variantlar noto'g'ri: Rego JSON'dan tashqari ham ishlaydi (OPA umumiy dvigatel), skaner Python bilan cheklanmagan."
  - q: "`terraform test` faylida `run` blokida `command` ko'rsatilmagan. Nima bo'ladi?"
    options:
      - "Real `apply` bajariladi va test oxirida resurslar o'chiriladi"
      - "`plan` bajariladi va hech qanday haqiqiy resurs yaratilmaydi"
      - "Konfiguratsiya sintaksisi tekshiriladi, provider chaqirilmaydi"
      - "`run` bloki to'liqsiz deb hisoblanib, test o'tkazib yuboriladi"
    answer: 0
    explain: "Default `command = apply`: real tekshiruvda state'da yaratilgan resurslar chop etildi. Tezkor PR testlari uchun `command = plan` yoziladi. `expect_failures` esa `validation` xatosini kutilgan natija sifatida sanash uchun."
  - q: "Jamoa Checkov'ni birinchi marta yoqdi va 300 ta xato chiqdi. Eng to'g'ri strategiya?"
    options:
      - "Hammasini darhol `deny` qilib, 300 tasi tuzatilguncha merge'ni to'xtatib turish"
      - "Skanerni o'chirib qo'yish: shuncha ko'p topilma uning yolg'on xato berishini ko'rsatadi"
      - "Hamma topilmaga `skip` izohi qo'yib, CI'ni yashil qilib, keyin unutmaslik"
      - "Muhim bir necha qoidani `deny`, qolganini `warn` qilib, asta kengaytirish"
    answer: 3
    explain: "Hammasini darhol majburiy qilish jamoani CI'ni aylanib o'tishga undaydi. Jim `skip` esa siyosatni ma'nosiz qiladi. Aniq xavflardan (ochiq portlar, shifrlanmagan saqlash) boshlab, qolganini bosqichma-bosqich kengaytirish ishlaydi."
task:
  title: "Plan review xulosasi: riskReport"
  prompt: |
    `riskReport(changes, protectedTypes)` funksiyasini yozing. `changes` - `terraform show -json` dagi `resource_changes` ro'yxati (har elementda `address`, `type`, `change.actions`). Natija:

    - `create`, `update`, `replace`, `delete` - shu turdagi o'zgarishlar soni. `replace` - ikkita action (`["delete","create"]` yoki `["create","delete"]`); `["no-op"]` va `["read"]` hisobga olinmaydi.
    - `dangerous` - `protectedTypes` ichidagi turga mansub va `delete` yoki `replace` bo'layotgan resurs manzillari, alifbo tartibida.

    Testlar qo'lda tuzilgan misollarni va laboratoriya plan'ini (`summary.add` va `summary.destroy` bilan solishtirish) tekshiradi. Starter `replace` ni ajratmaydi va `dangerous` ni to'ldirmaydi.
  lang: ts
  starter: |
    type RC = { address: string; type: string; change: { actions: string[] } };
    type Report = { create: number; update: number; replace: number; delete: number; dangerous: string[] };

    // terraform show -json natijasidagi resource_changes bo'yicha PR review xulosasi.
    // actions: ["create"] | ["update"] | ["delete"] | ["delete","create"] yoki ["create","delete"] (replace) | ["no-op"] | ["read"].
    // dangerous: himoyalangan turdagi resurslardan delete yoki replace bo'layotganlarning manzillari (alifbo tartibida).
    function riskReport(changes: RC[], protectedTypes: string[]): Report {
      const r: Report = { create: 0, update: 0, replace: 0, delete: 0, dangerous: [] };
      for (const c of changes) {
        // TODO: replace ikkita action'dan iborat; no-op va read hisobga olinmaydi
        const a = c.change.actions[0];
        if (a === "create") r.create++;
        else if (a === "update") r.update++;
        else if (a === "delete") r.delete++;
      }
      return r;
    }

    const sample: RC[] = [
      { address: "aws_db_instance.db", type: "aws_db_instance", change: { actions: ["delete", "create"] } },
      { address: "aws_s3_bucket.logs", type: "aws_s3_bucket", change: { actions: ["no-op"] } },
      { address: "aws_instance.api[2]", type: "aws_instance", change: { actions: ["delete"] } },
    ];
    console.log(riskReport(sample, ["aws_db_instance"]));
  solution: |
    type RC = { address: string; type: string; change: { actions: string[] } };
    type Report = { create: number; update: number; replace: number; delete: number; dangerous: string[] };

    // terraform show -json natijasidagi resource_changes bo'yicha PR review xulosasi.
    // actions: ["create"] | ["update"] | ["delete"] | ["delete","create"] yoki ["create","delete"] (replace) | ["no-op"] | ["read"].
    // dangerous: himoyalangan turdagi resurslardan delete yoki replace bo'layotganlarning manzillari (alifbo tartibida).
    function riskReport(changes: RC[], protectedTypes: string[]): Report {
      const r: Report = { create: 0, update: 0, replace: 0, delete: 0, dangerous: [] };
      for (const c of changes) {
        const acts = c.change.actions;
        let kind: "create" | "update" | "replace" | "delete" | null = null;
        if (acts.length === 2 && acts.includes("create") && acts.includes("delete")) kind = "replace";
        else if (acts.length === 1 && (acts[0] === "create" || acts[0] === "update" || acts[0] === "delete")) kind = acts[0] as "create" | "update" | "delete";
        if (!kind) continue;
        r[kind]++;
        if ((kind === "replace" || kind === "delete") && protectedTypes.includes(c.type)) r.dangerous.push(c.address);
      }
      r.dangerous.sort();
      return r;
    }

    const sample: RC[] = [
      { address: "aws_db_instance.db", type: "aws_db_instance", change: { actions: ["delete", "create"] } },
      { address: "aws_s3_bucket.logs", type: "aws_s3_bucket", change: { actions: ["no-op"] } },
      { address: "aws_instance.api[2]", type: "aws_instance", change: { actions: ["delete"] } },
    ];
    console.log(riskReport(sample, ["aws_db_instance"]));
  solutionNotes: |
    - Replace ikkita action'dan iborat: faqat birinchisiga qarasangiz `["delete","create"]` oddiy delete bo'lib qoladi. Avval uzunligi 2 va ikkala action bor-yo'qligini tekshiring (tartib `create_before_destroy` bilan teskari bo'lishi mumkin).
    - `no-op` va `read` hech qaysi hisobga kirmaydi: `kind` null bo'lib qolsa `continue` qiling.
    - `dangerous` faqat himoyalangan turning `delete` yoki `replace` ini oladi: `update` va `create` xavfsiz.
    - Tekshiruv: Terraform summary'sida `add = create + replace`, `destroy = delete + replace`. Oxirgi test shu identifikatsiyani laboratoriya plan'iga qarshi tekshiradi.
  checklist:
    - "Replace ikkala action tartibida ham bitta replace deb sanaladi"
    - "no-op va read e'tiborga olinmaydi"
    - "dangerous faqat himoyalangan tur uchun delete va replace oladi"
    - "dangerous alifbo tartibida"
---

## Muammo

`ingest-api` infratuzilmasi uchun PR ochildi: 800 qatorlik `terraform plan` natijasi PR'ga yopishtirilgan. Review'chi birinchi 100 qatorni o'qiydi, qolganini "tipik" deb o'tkazadi. Merge'dan keyin `apply` PostgreSQL instance'ini o'chirib qayta yaratadi: plan'da `-/+ destroy and then create replacement` bor edi, lekin 700-qatorda. Ikkinchi PR'da xavfsizlik guruhi 22-portni hammaga ochgan, uni hech kim ko'rmadi. Uchinchisida `instance_type = "t3.mikro"` yozilgan: `terraform validate` sintaksis to'g'ri deydi va plan ham o'tadi, xatoni bulut `apply` paytida beradi.

Bunday xatolar bir joyda to'planadi: konfiguratsiya "to'g'ri yozilgan" va "to'g'ri ish qiladi" o'rtasidagi farq. Kod uchun testlar, linter, CI bor; infratuzilma kodi uchun ham shu qatlamlar kerak. Bu dars ularni ketma-ket ko'radi: `terraform fmt` va `validate`, tflint, `terraform test`, policy as code (OPA, Conftest, Checkov) va plan review. 87-darsda plan harakatlari (create, update, replace, destroy), 89-darsda `prevent_destroy` va `lifecycle` ko'rilgan edi: bu yerda ularni avtomatik tekshirishni qo'shamiz. 91-darsda aytilgan "plan CIDR to'qnashuvini ko'rmaydi" muammosiga ham shu qatlamlar javob beradi.

## Asosiy g'oya

### Tekshiruvlar zinapoyasi

Har qatlam oldingisi ushlay olmaydigan xatoni topadi. Chapdagilari tez va arzon, o'ngdagilari sekinroq va aniqroq:

```mermaid
flowchart LR
    A["terraform fmt -check<br/>format"] --> B["terraform validate<br/>sintaksis va havolalar"]
    B --> C["tflint<br/>provider qoidalari, eskirgan sintaksis"]
    C --> D["terraform test<br/>modul xulqi"]
    D --> E["checkov<br/>statik xavfsizlik skaneri"]
    E --> F["terraform plan -out<br/>terraform show -json"]
    F --> G["conftest / OPA<br/>plan ustida siyosat"]
    G --> H["inson review<br/>xulosa jadvali"]
```

- **`terraform fmt -check`** formatni tekshiradi: nom, bo'sh joy, hizalash. Format o'zgarsa chiqish kodi 0 emas (real: 3) va `-diff` bilan farq ko'rinadi. Biznes xulqiga ta'siri yo'q, lekin PR diff'larini toza saqlaydi.
- **`terraform validate`** konfiguratsiyaning ichki to'g'riligini tekshiradi: sintaksis, mavjud bo'lmagan o'zgaruvchiga havola, tur xatolari. U bulutga murojaat qilmaydi.
- **tflint** linter: provider'ga xos qoidalar (`instance_type` haqiqiy qiymatmi?), eskirgan sintaksis, ishlatilmagan deklaratsiyalar, versiya cheklovlari. AWS qoidalari plugin sifatida ulanadi.
- **`terraform test`** (`.tftest.hcl` fayllari) modul xulqini tekshiradi: berilgan o'zgaruvchilar bilan `plan` yoki `apply` qilib `assert` bloklari bilan natijani solishtiradi.
- **Policy as code** siyosatni (qoida: "baza o'chirilmaydi", "22-port ochiq emas") kod sifatida yozadi va avtomatik tekshiradi. Ikki tur bor: statik skaner `.tf` fayllarini o'qiydi (Checkov), siyosat dvigateli esa `terraform show -json` plan natijasini o'qiydi (OPA va unga o'rnatilgan Conftest).
- **Plan review** inson uchun: 800 qator o'rniga "nima o'chadi va nima almashadi" xulosasi.

### Policy as code: OPA, Rego va Conftest

OPA (Open Policy Agent) umumiy maqsadli siyosat dvigateli: kirish sifatida JSON oladi, Rego tilida yozilgan qoidalarni baholaydi va qaror qaytaradi. Conftest OPA'ni konfiguratsiya fayllari uchun qulay buyruqqa aylantirgan: `conftest test plan.json -p policy`. Konventsiya bo'yicha `deny` qoidasi bo'lsa test yiqiladi, `warn` qoidasi esa ogohlantirish beradi va yiqitmaydi. `terraform show -json tfplan` natijasidagi `resource_changes` ro'yxatida har resurs uchun `change.actions` (`["create"]`, `["delete", "create"]` ...) va `change.after` bor, shuning uchun siyosat aynan plan ustida yoziladi: konfiguratsiya emas, nima bo'lishi tekshiriladi.

Statik skanerlar (Checkov) qo'shimcha foyda beradi: ular tayyor qoidalar kutubxonasi bilan keladi (`CKV_AWS_24`: 22-portga `0.0.0.0/0`), siz hech narsa yozmaysiz. Lekin ular plan natijasini bilmaydi: modul, o'zgaruvchi yoki `count` dan keyingi qiymatlar yoki "bu o'zgarish bazani o'chiradi" degan qoida ularga ko'rinmaydi.

## Chuqurroq: har qatlamning chegarasi

**validate bulutni bilmaydi.** `instance_type = "t3.mikro"` sintaksis jihatdan to'g'ri satr. Uni faqat provider qoidalarini biladigan tflint (`aws_instance_invalid_type`) yoki bulut o'zi (`apply` da) rad etadi. Xuddi shunday kesishgan CIDR (91-dars) faqat `apply` da chiqadi.

**tflint plan emas, kodni o'qiydi.** U `.tf` fayllarni statik tahlil qiladi: `count` ning haqiqiy qiymatini yoki modul chiqishini hisoblamaydi. Ruleset'lar plugin: Terraform uchun umumiy qoidalar tflint ichida keladi (`terraform_unused_declarations`, `terraform_deprecated_interpolation`), AWS, Azure, GCP qoidalari alohida plugin sifatida o'rnatiladi va `.tflint.hcl` da versiyasi bilan ko'rsatiladi.

**terraform test default holatda real `apply` qiladi.** `command` ko'rsatilmasa u `apply` (real tekshiruvda state'da resurs yaratilgani ko'rindi) va test oxirida resurslarni o'chiradi; `command = plan` esa faqat plan qiladi. Tezkor CI testlari uchun `plan` rejimi va `expect_failures` (o'zgaruvchi `validation` bloki xato berishini tekshirish) ishlatiladi.

**Siyosat plan ustida bo'lsa, plan JSON'i ham kerak.** Siyosat tekshiruvi `terraform plan -out=tfplan`dan keyin `terraform show -json tfplan` natijasida ishlaydi. Plan ichida sir (parol) bo'lishi mumkin: JSON faylini CI artefaktiga saqlashda ehtiyot bo'ling (state fayli kabi).

**Siyosat o'zi test qilinadi.** Rego siyosatlari ham kod: `opa test` (yoki `conftest verify`) `test_` bilan boshlanuvchi qoidalarni ishga tushiradi va `with input as {...}` bilan sun'iy kirish beradi. Testsiz siyosat jim ravishda hamma narsani o'tkazib yuborishi mumkin.

**Qoida muvozanati: deny va warn.** Hamma qoidani `deny` qilsangiz jamoa uni aylanib o'tishga (exception, skip) o'rganadi. Yangi qoidani avval `warn` sifatida ishga tushirib, qancha joyda buzilishini ko'rish, keyin `deny` ga o'tkazish ishonchliroq.

## Misol: har qatlam ishlashda

Real asboblar bu muhitda: Terraform 1.17.3 (provider'lar uchun faqat o'rnatilgan `terraform_data` resursi ishlaydi, registry'ga chiqish yo'q), tflint 0.66.0 (AWS ruleset 0.43.0 qo'lda o'rnatilgan), OPA 1.23.2, Conftest 0.71.1 va Checkov 3.4.15. AWS provider'i yuklanmagani uchun AWS resurslari bilan tekshiruvlar faqat statik (tflint, Checkov) yoki laboratoriya modelidan olingan plan JSON ustida ishlaydi.

### fmt va validate

```hcl
resource "terraform_data" "svc" {
  count = length(local.names)
  input = "${local.names[count.index]}"
}
```

```bash
terraform fmt -check -diff
echo "chiqish kodi: $?"
```

```text
--- old/main.tf
+++ new/main.tf
@@ -17,7 +17,7 @@
 
 resource "terraform_data" "svc" {
   count = length(local.names)
-  input = "${local.names[count.index]}"
+  input = local.names[count.index]
 }
 
chiqish kodi: 3
```

`terraform validate` mavjud bo'lmagan o'zgaruvchiga havolani (`var.replica` o'rniga `var.replicas`) topadi va yaqin nomni taklif qiladi:

```text
Error: Reference to undeclared input variable

  on main.tf line 6, in resource "terraform_data" "api":
   6:   count = var.replica

An input variable with the name "replica" has not been declared. Did you mean
"replicas"?
```

### tflint

Xuddi shu fayllarda tflint uchta ogohlantirishni topdi (ishlatilmagan `variable "env"` va `variable "unused_name"` va eskirgan `"${...}"` sintaksisi). AWS ruleset bilan esa `validate` o'tkazib yuborgan xato topiladi:

```hcl
resource "aws_instance" "api" {
  ami           = "ami-0abc"
  instance_type = "t3.mikro"
}
```

```bash
tflint
```

```text
Error: "t3.mikro" is an invalid value as instance_type (aws_instance_invalid_type)

  on main.tf line 3:
   3:   instance_type = "t3.mikro"
```

(Xuddi shu ishga tushirishda `terraform_required_providers` va `terraform_required_version` ogohlantirishlari ham chiqdi; qisqartirildi.)

### terraform test

Modulda `replicas` o'zgaruvchisi `validation` bilan kamida 2 ga cheklangan, `count = var.replicas`. Uchta test: to'g'ri holat, `expect_failures` bilan cheklov, va ataylab noto'g'ri `assert`:

```bash
terraform test
```

```text
tests/main.tftest.hcl... in progress
  run "uch_replika"... pass
  run "bitta_replika_rad_etiladi"... pass
  run "xato_assert"... fail

Error: Test assertion failed

  on tests/main.tftest.hcl line 30, in run "xato_assert":
  30:     condition     = length(terraform_data.api) == 3
    ├────────────────
    │ Diff:
    │ --- actual
    │ +++ expected
    │ - 2
    │ + 3

3 ta instance kutilgan edi
tests/main.tftest.hcl... tearing down
tests/main.tftest.hcl... fail

Failure! 2 passed, 1 failed.
```

Xato `assert` aynan qaysi qiymat kutilgani va nima chiqqanini ko'rsatadi. Exit kodi 1.

### Policy: plan ustida

Siyosatni plan JSON'iga qo'llaymiz. JSON'ni laboratoriya modeli yaratadi (Terraform'ning `show -json` formatiga mos tuzilma: `resource_changes[].change.actions` va `change.after`), qoidalarni avval TypeScript'da yozamiz. Ikki PR: birinchisida baza nomi o'zgargan (replace) va 22-port ochiq, ikkinchisida ular to'g'rilangan.

```ops run
const base = `resource "aws_security_group" "ssh" {
  name = "ssh"
  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["CIDR"]
  }
}

resource "aws_db_instance" "db" {
  identifier        = "IDENT"
  engine            = "postgres"
  engine_version    = "16.4"
  instance_class    = "db.t3.micro"
  allocated_storage = 20
  password          = "s3cret-pass"
}
`;
const make = (cidr: string, ident: string) => base.replace("CIDR", cidr).replace("IDENT", ident);

// Policy: har qoida plan JSON'dagi resource_changes elementini ko'radi va xato matnini yoki null qaytaradi.
type RC = { address: string; type: string; change: { actions: string[]; after: any } };
const protectedTypes = ["aws_db_instance", "aws_s3_bucket"];
const rules: { name: string; check: (rc: RC) => string | null }[] = [
  { name: "himoyalangan resurs o'chmasin", check: (rc) => protectedTypes.includes(rc.type) && rc.change.actions.includes("delete") ? `${rc.change.actions.join("+")}` : null },
  { name: "22-port internetga ochiq emas", check: (rc) => rc.type === "aws_security_group" && (rc.change.after?.ingress ?? []).some((i: any) => i.from_port <= 22 && 22 <= i.to_port && i.cidr_blocks.includes("0.0.0.0/0")) ? "0.0.0.0/0" : null },
];

function review(label: string, cidr: string, ident: string) {
  const ws = ops.tf.workspace({ files: { "main.tf": make("10.0.0.0/16", "trk") } });
  ws.apply();
  ws.write("main.tf", make(cidr, ident));
  const plan = ws.plan().json();
  const violations = plan.resource_changes.flatMap((rc: RC) => rules.map((r) => ({ rc, r, msg: r.check(rc) })).filter((x) => x.msg));
  console.log(`--- ${label}: ${violations.length ? "RAD ETILDI" : "o'tdi"}`);
  for (const v of violations) console.log(`${v.rc.address}: ${v.r.name} (${v.msg})`);
}
review("PR 1: SSH hamma uchun, baza nomi o'zgardi", "0.0.0.0/0", "trk-v2");
review("PR 2: SSH faqat VPC ichidan", "10.0.0.0/16", "trk");
```

```text
--- PR 1: SSH hamma uchun, baza nomi o'zgardi: RAD ETILDI
aws_db_instance.db: himoyalangan resurs o'chmasin (delete+create)
aws_security_group.ssh: 22-port internetga ochiq emas (0.0.0.0/0)
--- PR 2: SSH faqat VPC ichidan: o'tdi
```

Birinchi PR ikkita qoidani buzdi: `delete+create` baza uchun almashtirish, ya'ni ma'lumot yo'qolishi. Ikkinchi PR toza. Tekshiruv hech narsani yaratmasdan, faqat plan natijasi ustida ishlaydi. Xuddi shu qoidalar Rego'da, real Conftest bilan (kirish - laboratoriyaning plan JSON'i, ikkita resurs almashadi va 22-port ochiq):

```rego
package main

import rego.v1

protected := {"aws_db_instance", "aws_s3_bucket"}

deny contains msg if {
	some rc in input.resource_changes
	rc.type in protected
	"delete" in rc.change.actions
	msg := sprintf("%s: himoyalangan resurs o'chirilmoqda (%s)", [rc.address, concat("+", rc.change.actions)])
}

deny contains msg if {
	some rc in input.resource_changes
	rc.type == "aws_security_group"
	some ing in rc.change.after.ingress
	ing.from_port <= 22
	22 <= ing.to_port
	"0.0.0.0/0" in ing.cidr_blocks
	msg := sprintf("%s: 22-port butun internetga ochiq", [rc.address])
}

warn contains msg if {
	some rc in input.resource_changes
	rc.type == "aws_s3_bucket"
	rc.change.after.tags == null
	msg := sprintf("%s: teglar yo'q", [rc.address])
}
```

```bash
conftest test plan.json -p policy
```

```text
WARN - plan.json - main - aws_s3_bucket.exports: teglar yo'q
FAIL - plan.json - main - aws_db_instance.db: himoyalangan resurs o'chirilmoqda (delete+create)
FAIL - plan.json - main - aws_s3_bucket.exports: himoyalangan resurs o'chirilmoqda (delete+create)
FAIL - plan.json - main - aws_security_group.ssh: 22-port butun internetga ochiq

4 tests, 0 passed, 1 warning, 3 failures, 0 exceptions
```

Siyosatning o'zi uchun `opa test` (to'rtta test: baza replace rad etiladi, update ruxsat, ochiq SSH rad etiladi, ichki SSH ruxsat):

```text
data.main.test_db_replace_denied: PASS (2.610909ms)
data.main.test_db_update_allowed: PASS (3.088901ms)
data.main.test_ssh_internal_allowed: PASS (3.181693ms)
data.main.test_ssh_open_denied: PASS (4.131598ms)
--------------------------------------------------------------------------------
PASS: 4/4
```

Checkov esa plan'siz, faqat `.tf` fayllarni skanerlaydi va tayyor qoidalar bilan ishlaydi. `0.0.0.0/0` ga ochiq 22-port va oddiy bucket uchun (`--skip-download`: bulutdagi qoida ma'lumotlar bazasiga chiqmasdan):

```bash
checkov -d tf --compact --quiet --framework terraform --skip-download
```

```text
terraform scan results:
Passed checks: 8, Failed checks: 10, Skipped checks: 0
Check: CKV_AWS_24: "Ensure no security groups allow ingress from 0.0.0.0:0 to port 22"
	FAILED for resource: aws_security_group.ssh
...
Check: CKV_AWS_21: "Ensure all data stored in the S3 bucket have versioning enabled"
	FAILED for resource: aws_s3_bucket.exports
```

Skaner o'nta nosozlik topdi: ko'pi bucket'ning sozlamalari (versioning, logging, replication). Ularning hammasi siz uchun muhim emas: aynan shuning uchun qoidalarni tanlash va istisnolarni yozib qo'yish kerak (quyida).

### Boshqa siyosat obyektlari: Kubernetes

Siyosat g'oyasi faqat Terraform uchun emas. Laboratoriya modelida Kyverno uslubidagi qoida Deployment'ni `team` label'isiz rad etadi (modelda bu admission webhook'ning Kyverno xabar formati bilan chiqadi):

```ops run
const dep = `
apiVersion: apps/v1
kind: Deployment
metadata: { name: ingest-api, namespace: prod }
spec:
  template:
    metadata: { labels: { app: ingest-api } }
    spec:
      containers:
      - { name: app, image: "ingest-api:latest" }
`;
const pols = [
  { name: "require-team", validationFailureAction: "Enforce", rules: [{ name: "check-team", match: { resources: { kinds: ["Pod"] } }, validate: { message: "label team majburiy", pattern: { metadata: { labels: { team: "?*" } } } } }] },
];
const adm = ops.policy.admission(dep, pols);
adm.print();
```

```text
Error from server: admission webhook "validate.kyverno.svc-fail" denied the request:

resource Deployment/prod/ingest-api was blocked due to the following policies

require-team:
  check-team: 'validation error: label team majburiy. rule check-team failed at path /metadata/labels/team/'
```

Admission policy'lar 118-darsda batafsil ko'riladi: so'rov API server'ga kelganda tekshiriladi va rad etiladi. Terraform siyosati esa so'rov (apply) dan oldin, CI'da ishlaydi: shuning uchun xato "kech" emas, PR bosqichida ushlanadi.

### Mashq: plan review xulosasi

800 qatorlik plan o'rniga review'chiga "nechta create, update, replace, delete bor va himoyalangan tur o'chadimi" jadvalini bering. Funksiya `terraform show -json` dagi `resource_changes` ni qabul qiladi. Starter `replace` ni (ikki action) sanamaydi va xavfli ro'yxatni to'ldirmaydi.

```ops run
type RC = { address: string; type: string; change: { actions: string[] } };
type Report = { create: number; update: number; replace: number; delete: number; dangerous: string[] };

// terraform show -json natijasidagi resource_changes bo'yicha PR review xulosasi.
// actions: ["create"] | ["update"] | ["delete"] | ["delete","create"] yoki ["create","delete"] (replace) | ["no-op"] | ["read"].
// dangerous: himoyalangan turdagi resurslardan delete yoki replace bo'layotganlarning manzillari (alifbo tartibida).
function riskReport(changes: RC[], protectedTypes: string[]): Report {
  const r: Report = { create: 0, update: 0, replace: 0, delete: 0, dangerous: [] };
  for (const c of changes) {
    // TODO: replace ikkita action'dan iborat; no-op va read hisobga olinmaydi
    const a = c.change.actions[0];
    if (a === "create") r.create++;
    else if (a === "update") r.update++;
    else if (a === "delete") r.delete++;
  }
  return r;
}

const sample: RC[] = [
  { address: "aws_db_instance.db", type: "aws_db_instance", change: { actions: ["delete", "create"] } },
  { address: "aws_s3_bucket.logs", type: "aws_s3_bucket", change: { actions: ["no-op"] } },
  { address: "aws_instance.api[2]", type: "aws_instance", change: { actions: ["delete"] } },
];
console.log(riskReport(sample, ["aws_db_instance"]));
```

```ops test
const rc = (address: string, type: string, actions: string[]): RC => ({ address, type, change: { actions } });
check("replace ikkita action'dan iborat va bitta replace deb sanaladi", () => {
  const r = riskReport([rc("a.x", "a", ["delete", "create"]), rc("a.y", "a", ["create", "delete"])], []);
  return r.replace === 2 && r.create === 0 && r.delete === 0;
});
check("no-op va read hisobga olinmaydi", () => {
  const r = riskReport([rc("a.x", "a", ["no-op"]), rc("data.b.y", "b", ["read"])], []);
  return r.create + r.update + r.replace + r.delete === 0;
});
check("himoyalangan turdagi delete va replace xavfli, update va create emas", () => {
  const r = riskReport([
    rc("db.a", "db", ["delete"]), rc("db.b", "db", ["create", "delete"]),
    rc("db.c", "db", ["update"]), rc("db.d", "db", ["create"]), rc("vm.e", "vm", ["delete"]),
  ], ["db"]);
  return r.dangerous.join() === "db.a,db.b";
});
check("dangerous alifbo tartibida", () => riskReport([rc("db.z", "db", ["delete"]), rc("db.a", "db", ["delete"])], ["db"]).dangerous.join() === "db.a,db.z");
check("laboratoriya plan'i summary bilan mos: add = create + replace, destroy = delete + replace", () => {
  const cfg = (id: string) => `resource "aws_s3_bucket" "b" {\n  bucket = "${id}"\n}\n\nresource "aws_s3_bucket" "c" {\n  bucket = "c1"\n}\n\nresource "aws_s3_bucket" "n" {\n  count  = ${id === "b1" ? 1 : 2}\n  bucket = "n-\${count.index}"\n}\n`;
  const ws = ops.tf.workspace({ files: { "main.tf": cfg("b1") } });
  ws.apply();
  ws.write("main.tf", cfg("b2"));
  const p = ws.plan();
  const r = riskReport(p.json().resource_changes, ["aws_s3_bucket"]);
  return p.summary.add === r.create + r.replace && p.summary.destroy === r.delete + r.replace && r.dangerous.join() === "aws_s3_bucket.b";
});
```

## Qachon qo'llamaslik kerak

- **Hamma qoidani `deny` qilish.** Yuzlab checkov qoidasi birdaniga yoqilsa, jamoa CI'ni o'chiradi yoki istisnolar bilan to'ldiradi. Muhim 5-10 qoidadan boshlang (ochiq portlar, shifrlanmagan saqlash, baza himoyasi), qolganini `warn` yoki keyingi bosqichga qoldiring.
- **Skaner natijasini "xavfsizlik" deb hisoblash.** Statik skaner koddagi ma'lum xatolarni ko'radi, runtime holatini, IAM'ning real ruxsatlarini yoki sir sizib chiqishini emas.
- **Istisnolarni jim qoldirish.** `#checkov:skip=CKV_AWS_18:sabab` kabi izoh sababi bilan yozilsin, aks holda bir yildan keyin hech kim nega o'chirilganini bilmaydi.
- **`terraform test` ni real `apply` bilan har PR'da yurgizish.** U haqiqiy resurslar yaratadi va vaqt oladi. PR'larda `command = plan`, `apply` testlarini alohida muhitda va kamroq yurgizing.
- **Siyosat o'rniga faqat inson review'i.** Charchagan review'chi 700-qatordagi `-/+` ni o'tkazib yuboradi. Odam e'tibori bilan avtomatik qoidalar birga ishlaydi.
- **Siyosatni juda murakkablashtirish.** Har qoida bitta aniq xavfni ifodalasin, o'z testiga ega bo'lsin. Bitta "universal" qoida o'qib bo'lmaydigan Rego'ga aylanadi.

## Production'da

- **CI tartibi:** `fmt -check`, `validate`, `tflint`, `terraform test` (plan rejimida), `plan -out`, `show -json`, `conftest test`, plan xulosasini PR izohiga yozish. Birinchi uchtasi soniyalarda ishlaydi va ketma-ketlikda birinchi turadi.
- **Plan xulosasi:** PR izohiga to'liq plan emas, create, update, replace, delete sonlari va himoyalangan turlar o'chishi ro'yxatini qo'ying (yuqoridagi mashq shu). To'liq plan artefakt sifatida biriktiriladi.
- **Siyosatlar repozitoriysi:** siyosatni alohida repoda yoki modulda saqlang, versiyalang, `opa test` bilan tekshiring, o'zgarishini PR orqali kiriting. Barcha jamoalar bir xil qoidalarni oladi.
- **O'lchash:** CI'da nechta PR siyosatdan yiqilgani, qaysi qoida eng ko'p yiqitgani, `skip` istisnolari soni. Bir qoida har PR'da yiqilsa, u noto'g'ri yoki hujjatsiz.
- **`prevent_destroy` va siyosat birga:** `lifecycle` faqat shu konfiguratsiyada ishlaydi (89-dars), siyosat esa plan'da har qanday yo'l bilan keladigan `delete` ni ushlaydi.
- **Checklist:** format va validate majburiy, tflint ruleset'i versiyasi bilan qotirilgan, siyosat o'z testlariga ega, istisnolar sabab bilan, plan JSON'i sirlar sababli ehtiyot bilan saqlanadi.

## Xulosa

- `terraform fmt -check` va `validate` arzon birinchi qatlam: format va ichki xatolar. Ular bulutni bilmaydi, shuning uchun `t3.mikro` yoki CIDR to'qnashuvini ko'rmaydi.
- tflint kodni statik tahlil qiladi: provider qoidalari (plugin sifatida), ishlatilmagan deklaratsiyalar va eskirgan sintaksis. `terraform test` modul xulqini `assert` va `expect_failures` bilan tekshiradi.
- Policy as code qoidani kodga aylantiradi. OPA/Conftest `terraform show -json` plan ustida ishlaydi (`deny` yiqitadi, `warn` ogohlantiradi), Checkov esa tayyor qoidalar bilan `.tf` fayllarni skanerlaydi.
- Siyosatning o'zi ham test qilinadi (`opa test`), yangi qoida avval `warn` bilan ishga tushiriladi.
- Plan review uchun 800 qatorli matn emas, xulosa kerak: create, update, replace, delete sonlari va himoyalangan turning o'chishi.
- Hamma tekshiruv CI'da, PR bosqichida ishlaydi: xato production'ga chiqmasdan ushlanadi.
