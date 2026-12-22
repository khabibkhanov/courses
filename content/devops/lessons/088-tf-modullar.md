---
n: 88
slug: tf-modullar
title: "Modullar, variables, outputs va muhitlar"
summary: "Terraform konfiguratsiyasini qayta ishlatiladigan qismlarga bo'lish. Input variable (type, default, validation, sensitive), local value, output; modul (source, kirish qiymatlari, faqat output orqali chiqish, manzil module.nom.tur.nom, terraform init modulni o'rnatadi). Kichik va kompozitsiyalanuvchi modullar, 'god module' xatosi. Muhitlar: har muhit uchun alohida tfvars va alohida state (qisman backend konfiguratsiyasi va init -reconfigure), CLI workspace'lar va ularning cheklovlari, blast radius. O'zgaruvchi qiymati ustuvorligi (env, terraform.tfvars, *.auto.tfvars, -var va -var-file tartibi) real Terraform 1.17.3 manba kodi va real ishga tushirishlar bilan tasdiqlangan. Real asbobda: ikki marta ishlatilgan modul, validation xatosi, dev va prod uchun alohida state fayllari, sensitive qiymat state'da ochiq matnda. Laboratoriyada modul, dev va prod workspace'lari. Mashqda ustuvorlik qoidasi yoziladi."
duration: 65
sources:
  - id: tf-modules
    note: "Modul tuzilishi, source, kirish va chiqish, init orqali o'rnatish"
  - id: tf-variables
    note: "Input variable, validation, sensitive, locals, output; qiymat berish usullari va ustuvorlik (manba kodi: internal/command/arguments/vars.go)"
  - id: tf-backend
    note: "Backend konfiguratsiyasi, qisman konfiguratsiya (-backend-config) va init -reconfigure"
quiz:
  - q: "`terraform.tfvars` da `replicas = 3`, shell'da `TF_VAR_replicas=2`, buyruq `terraform plan -var-file=prod.tfvars` (u yerda `replicas = 4`). Qaysi qiymat ishlatiladi?"
    options:
      - "2: muhit o'zgaruvchisi `TF_VAR_replicas` shell'da turgani uchun fayllardan ustun"
      - "3: `terraform.tfvars` avtomatik o'qiladi va qo'lda berilgan fayldan ustun turadi"
      - "4: buyruq qatoridagi `-var-file` avtomatik manbalarni bosib o'tadi"
      - "Terraform xato beradi: bitta o'zgaruvchiga uch xil manbadan qiymat berib bo'lmaydi"
    answer: 2
    explain: "Ustuvorlik pastdan yuqoriga: default, `TF_VAR_*`, `terraform.tfvars`, `terraform.tfvars.json`, `*.auto.tfvars` (alifbo tartibida), keyin `-var` va `-var-file` buyruq qatoridagi tartibda (oxirgisi g'olib). Real Terraform 1.17.3 da shu tartib tekshirildi: `-var-file=prod.tfvars` qiymati 4 berdi."
  - q: "Modul ichida `aws_vpc.this` bor. Ildiz konfiguratsiyada VPC id'sini `aws_instance` ga berish kerak. Qaysi yo'l ishlaydi?"
    options:
      - "Modulda `output` e'lon qilib, ildizda uni `module.net.vpc_id` deb ishlatish"
      - "Ildizda `module.net.aws_vpc.this.id` deb ichki resursga to'g'ridan murojaat"
      - "Ildizda `aws_vpc.this.id` deb yozish: modul resurslari umumiy nom maydonida"
      - "VPC id'sini konsoldan qo'lda ko'chirib, ildizda o'zgaruvchiga yozib qo'yish"
    answer: 0
    explain: "Modul inkapsulyatsiya chegarasi: tashqaridan faqat `output` ko'rinadi, ichki resurs atributlari ko'rinmaydi. `module.net.aws_vpc.this` faqat state manzili (`terraform state list` da) va `-target` uchun ishlatiladi, ifodada emas."
  - q: "`db_password` o'zgaruvchisi `sensitive = true`, output ham `sensitive = true`. Kim va qayerda parolni baribir ko'ra oladi?"
    options:
      - "Hech kim: `sensitive` qiymat state va output'da shifrlangan holda turadi"
      - "`terraform apply` ni ishga tushirgan odam: unga qiymat ochiq chop etiladi"
      - "Modul muallifi: `sensitive` qiymatni modul ichidagi log'da ochiq ko'radi"
      - "State'ni o'qiy oladigan yoki `terraform output -json` ishlatgan har kim"
    answer: 3
    explain: "`sensitive` faqat plan va apply chiqishida qiymatni `<sensitive>` bilan yashiradi. State'da qiymat ochiq matnda saqlanadi: real tajribada parol `prod.tfstate` da 5 marta uchradi, `terraform output -json` esa uni to'liq chiqardi. Shuning uchun state'ga kirish huquqini cheklash va sirlarni secret manager'dan o'qish kerak (115-dars)."
  - q: "Jamoa dev va prod uchun bitta konfiguratsiya va ikkita CLI workspace ishlatadi. Prod'ni bir martalik xato apply'dan himoyalash nuqtai nazaridan asosiy kamchilik nima?"
    options:
      - "Workspace'lar bitta konfiguratsiyada ikki xil provider versiyasini ishlata olmaydi"
      - "Muhitlar kod, backend va credential'ni bo'lishadi: `select` unutilsa, prod o'zgaradi"
      - "Workspace ichida `terraform plan` ishlamaydi va apply ko'r-ko'rona bajariladi"
      - "Har bir workspace uchun alohida repozitoriy kerak bo'lib, kod ikki joyda ajralib ketadi"
    answer: 1
    explain: "Workspace faqat state'ni ajratadi (bir backend ichida). Joriy workspace faqat bitta CLI holati, hammasi bir xil kod va odatda bir xil IAM rol. Prod uchun ko'pincha alohida backend (alohida bucket/hisob) va alohida credential'lar tavsiya etiladi; workspace'lar yagona-akkaunt, vaqtinchalik muhitlarga (PR preview) qulay."
  - q: "`variable \"replicas\"` da `validation { condition = var.replicas >= 1 && var.replicas <= 10 }` bor. Kimdir `-var replicas=12` bilan plan ishga tushirdi. Nima bo'ladi?"
    options:
      - "Plan `Invalid value for variable` xatosi bilan to'xtaydi"
      - "Plan o'tadi, apply 12 ta replika yaratib, keyin xato beradi"
      - "Terraform qiymatni 10 ga qirqib, ogohlantirish bilan davom etadi"
      - "Validation `terraform validate`da ishlaydi, plan esa 12 bilan o'tadi"
    answer: 0
    explain: "O'zgaruvchi validation'i qiymat berilgan zahotiyoq, plan davomida tekshiriladi va nosoz qiymat plan'ni to'xtatadi: apply'gacha yetmaydi. Real Terraform'da xato matni `var.replicas is 12` va `error_message` ni ko'rsatdi."
  - q: "Yangi klon qilingan repozitoriyda `terraform plan` \"Module not installed ... Run terraform init to install all modules\" xatosini berdi. Nima qilish kerak?"
    options:
      - "Modul papkasini `.terraform/modules` ichiga qo'lda nusxalab qo'yish"
      - "State faylini o'chirib, modulni yangi state bilan boshidan rejalashtirish"
      - "Modulning `source` qiymatini mahalliy absolyut yo'lga almashtirib qo'yish"
      - "`terraform init` ishga tushirish: u modul va provider'larni yuklaydi"
    answer: 3
    explain: "Modul manbasi (mahalliy papka, Git yoki registry) `init` da `.terraform/modules` ga o'rnatiladi. Source yoki versiya o'zgarsa ham `init` kerak. `.terraform/` git'ga kiritilmaydi, shuning uchun har yangi klon va CI ishi `init` bilan boshlanadi."
  - q: "Ikkita muhit (dev, prod) uchun bitta konfiguratsiya, `backend \"s3\" {}` bo'sh va `terraform init -backend-config=env/prod.hcl`. Buning ustunligi nima?"
    options:
      - "Ikkala muhit bitta state faylini bo'lishadi va plan sezilarli tezroq ishlaydi"
      - "Har muhit o'z state'iga ega: biridagi buzilish yoki qulf boshqasiga o'tmaydi"
      - "Backend blokida o'zgaruvchi ishlatsa ham bo'ladi, bu shunchaki qisqaroq sintaksis"
      - "`init` bir marta qilinadi va keyin muhit `-var-file` bilanoq almashib ketaveradi"
    answer: 1
    explain: "Backend bloki o'zgaruvchilarni qabul qilmaydi, shuning uchun muhitga xos qismlar (bucket, key, role) `-backend-config` bilan beriladi. Real tajribada `path=state/dev.tfstate` va `path=state/prod.tfstate` ikkita alohida fayl berdi. Muhit almashganda `terraform init -reconfigure` backend'ni qayta sozlaydi."
task:
  title: "O'zgaruvchi qiymati ustuvorligi"
  prompt: |
    Terraform bir o'zgaruvchi uchun qiymatni bir nechta manbadan oladi va oxirgi (eng yuqori ustuvorlikdagi) manba g'olib bo'ladi. `resolveVariable(name, def, sources)` funksiyasini yozing: `{ value, source }` qaytaradi.

    Ustuvorlik pastdan yuqoriga: `def` (default, `source: "default"`), `sources.env` (`TF_VAR_*`, `"env"`), `sources.tfvars` (`terraform.tfvars`, `"terraform.tfvars"`), `sources.tfvarsJson` (`terraform.tfvars.json`, `"terraform.tfvars.json"`), `sources.auto` (`*.auto.tfvars` fayllari, kalit fayl nomi, fayllar alifbo tartibida o'qiladi, `"auto"`), keyin `sources.cli`: `-var` va `-var-file` yozuvlari buyruq qatoridagi tartibda (oxirgisi g'olib, `"cli"`). Manbada o'zgaruvchi nomi bo'lmasa, u manba o'tkazib yuboriladi. Qiymat ham, default ham bo'lmasa (`def === undefined`), xato tashlang. Starter faqat default va env'ni biladi. Testlar real Terraform 1.17.3 natijalariga (1, 2, 3, 5, 6, 4, 7, 4) va `ops.tf` modeliga mos keladi.
  solutionNotes: |
    - Real Terraform manba kodida (`internal/command/arguments/vars.go`) tartib shunday: avval `TF_VAR_*`, keyin `terraform.tfvars`, `terraform.tfvars.json`, `*.auto.tfvars(.json)` (leksikografik), oxirida `-var` va `-var-file` buyruq qatoridagi tartibda. Shuning uchun `-var replicas=7 -var-file=prod.tfvars` da fayl (4) g'olib, `-var-file=prod.tfvars -var replicas=7` da `-var` (7) g'olib.
    - Yechim har manbani pastdan yuqoriga yuradi va `found` ni ustidan yozadi: oxirgi topilgan qiymat g'olib. Bu aniq shu algoritm: "oxirgi yozuv yutadi".
    - `*.auto.tfvars` fayllarini `sort()` bilan alifbo tartibiga keltirish shart: `z.auto.tfvars` `a.auto.tfvars` ni bosadi. Fayllar ob'ektda boshqa tartibda berilishi mumkin.
    - `name in src` tekshiruvi o'zgaruvchi manbada yo'qligini `undefined` qiymatdan ajratadi. `null` ham qiymat hisoblanadi.
    - Amalda bu qoida "muhit fayli oldin, shoshilinch tuzatish `-var` bilan keyin" ni beradi, lekin CI'da `-var` bilan secret berish buyruq qatorini jurnalga tushiradi: sirlar uchun `TF_VAR_*` yoki secret manager (115-dars) yaxshiroq.
  checklist:
    - "Pastdan yuqoriga tartib: default, env, tfvars, tfvars.json, auto, cli"
    - "`*.auto.tfvars` fayllari alifbo tartibida o'qiladi"
    - "`-var` va `-var-file` buyruq qatoridagi tartibda: oxirgisi g'olib"
    - "Qiymat ham default ham yo'q bo'lsa xato tashlanadi"
  lang: ts
  starter: |
    type Vals = Record<string, unknown>;
    type Sources = {
      env?: Vals; // TF_VAR_* (prefikssiz nomlar)
      tfvars?: Vals; // terraform.tfvars
      tfvarsJson?: Vals; // terraform.tfvars.json
      auto?: Record<string, Vals>; // *.auto.tfvars: kalit = fayl nomi
      cli?: ({ var: [string, unknown] } | { file: Vals })[]; // -var va -var-file, buyruq qatoridagi tartibda
    };

    // Pastdan yuqoriga: default, env, tfvars, tfvars.json, auto (alifbo tartibida), cli (tartibda). Oxirgisi g'olib.
    function resolveVariable(name: string, def: unknown, s: Sources = {}): { value: unknown; source: string } {
      // TODO: faqat default va env'ni biladi; qolgan manbalarni qo'shing
      if (s.env && name in s.env) return { value: s.env[name], source: "env" };
      if (def === undefined) throw new Error(`variable "${name}" uchun qiymat yo'q`);
      return { value: def, source: "default" };
    }

    const prod = { replicas: 4 };
    const steps: [string, Sources][] = [
      ["default", {}],
      ["TF_VAR_replicas=2", { env: { replicas: 2 } }],
      ["+ terraform.tfvars (3)", { env: { replicas: 2 }, tfvars: { replicas: 3 } }],
      ["+ a.auto.tfvars (5), z.auto.tfvars (6)", { env: { replicas: 2 }, tfvars: { replicas: 3 }, auto: { "z.auto.tfvars": { replicas: 6 }, "a.auto.tfvars": { replicas: 5 } } }],
      ["+ -var-file=prod.tfvars (4)", { env: { replicas: 2 }, tfvars: { replicas: 3 }, auto: { "a.auto.tfvars": { replicas: 5 } }, cli: [{ file: prod }] }],
    ];
    for (const [label, s] of steps) console.log(label.padEnd(40), JSON.stringify(resolveVariable("replicas", 1, s)));
  solution: |
    type Vals = Record<string, unknown>;
    type Sources = {
      env?: Vals; // TF_VAR_* (prefikssiz nomlar)
      tfvars?: Vals; // terraform.tfvars
      tfvarsJson?: Vals; // terraform.tfvars.json
      auto?: Record<string, Vals>; // *.auto.tfvars: kalit = fayl nomi
      cli?: ({ var: [string, unknown] } | { file: Vals })[]; // -var va -var-file, buyruq qatoridagi tartibda
    };

    // Pastdan yuqoriga: default, env, tfvars, tfvars.json, auto (alifbo tartibida), cli (tartibda). Oxirgisi g'olib.
    function resolveVariable(name: string, def: unknown, s: Sources = {}): { value: unknown; source: string } {
      let found: { value: unknown; source: string } | undefined = def === undefined ? undefined : { value: def, source: "default" };
      const take = (src: Vals | undefined, source: string) => {
        if (src && name in src) found = { value: src[name], source };
      };
      take(s.env, "env");
      take(s.tfvars, "terraform.tfvars");
      take(s.tfvarsJson, "terraform.tfvars.json");
      for (const file of Object.keys(s.auto ?? {}).sort()) take(s.auto![file], "auto");
      for (const c of s.cli ?? []) {
        if ("var" in c) {
          if (c.var[0] === name) found = { value: c.var[1], source: "cli" };
        } else take(c.file, "cli");
      }
      if (!found) throw new Error(`variable "${name}" uchun qiymat yo'q`);
      return found;
    }

    const prod = { replicas: 4 };
    const steps: [string, Sources][] = [
      ["default", {}],
      ["TF_VAR_replicas=2", { env: { replicas: 2 } }],
      ["+ terraform.tfvars (3)", { env: { replicas: 2 }, tfvars: { replicas: 3 } }],
      ["+ a.auto.tfvars (5), z.auto.tfvars (6)", { env: { replicas: 2 }, tfvars: { replicas: 3 }, auto: { "z.auto.tfvars": { replicas: 6 }, "a.auto.tfvars": { replicas: 5 } } }],
      ["+ -var-file=prod.tfvars (4)", { env: { replicas: 2 }, tfvars: { replicas: 3 }, auto: { "a.auto.tfvars": { replicas: 5 } }, cli: [{ file: prod }] }],
    ];
    for (const [label, s] of steps) console.log(label.padEnd(40), JSON.stringify(resolveVariable("replicas", 1, s)));
---

## Muammo

Jamoada bitta VPC konfiguratsiyasi bor edi: 90 qator, `dev` uchun yozilgan. Prod kerak bo'lganda uni boshqa papkaga nusxalab, CIDR va nomlarni qo'lda almashtirishdi. Olti oydan keyin dev'dagi xavfsizlik guruhi qoidasi tuzatildi, prod'dagisi unutildi. Yana bir oy o'tgach, uchinchi nusxa (`staging`) paydo bo'ldi va unda subnet soni boshqacha chiqdi. Endi uchta deyarli bir xil papka bor, "deyarli" so'zi esa har incident'da qimmatga tushadi. Boshqa jamoa muhit uchun bitta konfiguratsiya va bitta state yozdi: `terraform apply` dev'ni o'zgartirmoqchi bo'lib prod'ning qoidasini ham o'zgartirib yubordi, chunki ikkalasi bir state'da edi.

Ikki ildiz sabab: takrorlanuvchi kod va muhitlarni ajratish. Birinchisini modul va o'zgaruvchilar yechadi, ikkinchisini alohida state yechadi. 84-87 darslarda bitta konfiguratsiya, bitta state bilan ishladik. Bu dars konfiguratsiyani qismlarga bo'lishni (variable, output, module) va bir kodni bir nechta muhitga xavfsiz qo'llashni ko'rsatadi.

## Asosiy g'oya

### Variable, local va output

Konfiguratsiya funksiyaga o'xshaydi: kirish (input variable), oraliq hisob (local value), chiqish (output). Hammasi oddiy bloklar.

Input variable konfiguratsiyaga tashqaridan qiymat beradi. Asosiy atributlari: `type` (`string`, `number`, `bool`, `list(string)`, `object({...})`), `default` (bo'lmasa qiymat majburiy), `description`, `validation` va `sensitive`. `validation` blokida `condition` va `error_message` bor: qiymat shartni qanoatlantirmasa, Terraform plan'ni to'xtatadi va sizning xabaringizni ko'rsatadi. Bu mavjud bo'lmagan muhit nomi yoki 500 ta replika kabi xatolarni apply'dan oldin ushlaydi.

`local` esa o'zgaruvchi emas, nom berilgan ifoda: `locals { name = "${var.env}-api" }` va keyin `local.name`. Tashqaridan qiymat berilmaydi, takror ifodani bir joyda saqlash uchun kerak.

`output` modul yoki ildiz konfiguratsiyaning qiymatini tashqariga chiqaradi. Ildizda output `terraform apply` oxirida ko'rinadi va `terraform output` bilan o'qiladi (shu tariqa boshqa konfiguratsiya yoki skript uni oladi, `terraform_remote_state` ni 85-darsda ko'rdik). Modulda output faqat chaqiruvchi konfiguratsiyaga ko'rinadi. `sensitive = true` output'ni plan va apply chiqishida `<sensitive>` bilan almashtiradi.

### Modul

Modul bu papka ichidagi `.tf` fayllar to'plami. Aslida har konfiguratsiya modul: ildiz papka "root module". Boshqa papkani `module` bloki bilan chaqirsangiz, u "child module" bo'ladi:

```hcl
module "net" {
  source = "./modules/net"
  cidr   = "10.0.0.0/16"
  azs    = ["a", "b"]
}
```

`source` modul qayerdan olinishini aytadi: mahalliy papka, Git repozitoriy yoki registry. Qolgan atributlar modulning input variable'lariga qiymat beradi. Modul ichidagi resurslar ildizdan to'g'ridan-to'g'ri ko'rinmaydi: tashqi dunyo faqat modulning `output` lari orqali ularga yetadi (`module.net.vpc_id`). Bu inkapsulyatsiya chegarasi: modul ichini o'zgartirsangiz, chiqish o'zgarmasa, chaqiruvchi kod sinmaydi.

State'da modul resurslarining manzili `module.net.aws_vpc.this` bo'ladi: `module.<chaqiruv nomi>.<tur>.<nom>`. Bir modulni ikki marta chaqirsangiz (`module "ingest"` va `module "worker"`), ikki mustaqil nusxa chiqadi. Terraform grafida har modul alohida klaster, lekin plan hamma resursni bitta graf sifatida ko'radi: modul ichidagi resurs tashqi resursga bog'liq bo'lishi mumkin, bog'liqlik output va input orqali o'tadi (87-dars).

Modul "o'rnatilishi" kerak: `terraform init` manbani `.terraform/modules` ichiga yuklaydi va `modules.json` ro'yxatini yozadi. Source yoki versiya o'zgarsa, `init` qayta kerak.

### Muhitlar

Muhit (dev, staging, prod) bu bir xil kodning turli qiymatlar va turli state bilan nusxasi. Uchta yo'l bor:

1. **Har muhit uchun tfvars va alohida state.** Kod bitta (ildiz papka + modullar), `dev.tfvars` va `prod.tfvars` qiymatlarni beradi. State har muhit uchun alohida joyda: backend bloki bo'sh qoldirilib (`backend "s3" {}`), muhitga xos qism `terraform init -backend-config=...` bilan beriladi. Backend bloki o'zgaruvchi qabul qilmaydi, shuning uchun bu qisman konfiguratsiya zarur. Muhit almashganda `terraform init -reconfigure` backend'ni qayta sozlaydi.
2. **CLI workspace'lar.** Bitta backend ichida bir nechta state: `terraform workspace new prod`, `terraform.workspace` ifodasi orqali nomi kodda ishlatiladi. Qulay, lekin kod, backend va odatda credential'lar bir xil. Faqat state'ni ajratadi.
3. **Alohida ildiz papka har muhit uchun**, umumiy modullarni chaqirib. Eng aniq chegara (alohida state, alohida CI ish, alohida rol), lekin ko'proq papka. Katta jamoalarda shu keng tarqalgan.

Muhitlarni ajratishning maqsadi blast radius'ni kichraytirish: dev'dagi noto'g'ri `apply` yoki buzilgan state prod'ga tegmasligi kerak. Shuning uchun state, qulf va ruxsatlar muhit bo'yicha ajratiladi (86-dars).

## Chuqurroq: o'zgaruvchi ustuvorligi, sensitive va modul dizayni

### Qiymat qayerdan keladi

Bitta o'zgaruvchiga bir nechta manba qiymat bera oladi. Terraform ularni belgilangan tartibda o'qiydi va oxirgi topilgani g'olib. Tartib manba kodida (`internal/command/arguments/vars.go`) aniq yozilgan, pastdan yuqoriga:

1. `default` (o'zgaruvchi e'lonida);
2. `TF_VAR_<nom>` muhit o'zgaruvchilari;
3. `terraform.tfvars`;
4. `terraform.tfvars.json`;
5. `*.auto.tfvars` va `*.auto.tfvars.json`, fayl nomlari alifbo tartibida;
6. `-var` va `-var-file` buyruq qatorida, qanday tartibda yozilgan bo'lsa shunday. Oxirgisi yutadi.

Oxirgi qoida ko'pchilikni adashtiradi: `-var` har doim `-var-file` dan kuchli emas, faqat keyin yozilgani kuchli. Pastdagi real tajribada buni o'lchaymiz va mashqda qoidani o'zingiz yozasiz. Amaliy xulosa: umumiy qiymatlar `terraform.tfvars` yoki default'da, muhit farqi `-var-file=prod.tfvars` da, sirlar `TF_VAR_*` yoki secret manager'dan.

### Sensitive: yashirish, himoya emas

`sensitive = true` ning vazifasi tor: plan va apply chiqishida qiymat `<sensitive>` bilan almashadi, shunda parol CI jurnaliga tushmaydi. Boshqa hamma joyda qiymat ochiq. State faylida parol oddiy matn sifatida turadi. `terraform output -json` sensitive output'ni ham to'liq chiqaradi. Shuning uchun: state'ni shifrlangan backend'da saqlang va unga o'qish huquqini cheklang (86-dars), sirlarni konfiguratsiyaga yozmang, ularni ish vaqtida secret manager'dan o'qing (115-dars). Modul ichida sensitive o'zgaruvchi boshqa resursga o'tsa, bu resursning atributi ham sensitive deb belgilanadi, lekin baribir state'ga yoziladi.

### Yaxshi modul qanday bo'ladi

Modulni yozish oson, to'g'ri chegarasini topish qiyin. Bir nechta qoida:

- **Bitta vazifa.** "net" (VPC va subnet'lar), "service" (instance va uning guruhi). Hamma narsani qiladigan "god module" yuzlab variable bilan yoziladi va faqat uni yozgan odam o'zgartira oladi.
- **Kichik interfeys.** Faqat haqiqatan o'zgaradigan narsalarni variable qiling. Har resurs atributini variable qilish moduldan resurs bloki ustidagi qatlamni qiladi: foyda yo'q, murakkablik bor.
- **Kompozitsiya.** Modul boshqa modulni chaqirmasin: ildiz ikkita modulni chaqirib, birining output'ini ikkinchisining input'iga ulasin (`module.net.subnet_ids` -> `module "app"`). Bog'liqlik grafda ko'rinib turadi.
- **Output'larni o'ylab tanlang.** Output modul API'si: id'lar, endpoint'lar, subnet ro'yxati. Chaqiruvchi shularga tayanadi, shuning uchun ularni keyin o'zgartirish ham qimmat.
- **Versiyalash.** Mahalliy papka (`./modules/net`) bitta repozitoriy ichida qulay. Bir nechta jamoa ishlatadigan modul Git tag yoki registry versiyasi bilan chaqiriladi (`source = "git::...?ref=v1.4.0"`): aks holda modulni o'zgartirish hamma muhitga bir vaqtda ta'sir qiladi.

## Misol: modul, validation va muhitlar

Avval real Terraform 1.17.3 (bulut va provider yuklash shart emas, chunki `terraform_data` o'rnatilgan). Konfiguratsiyada `modules/service` moduli ikki marta chaqiriladi (`ingest`, `worker`). Modul kirishda `name`, `replicas` (validation: 1 dan 10 gacha) va sensitive `db_password` oladi, chiqishda `endpoint` beradi. Backend `backend "local" {}` bo'sh, yo'l `init` da beriladi. Parol `TF_VAR_db_password` orqali o'tadi:

```bash
terraform init -backend-config="path=state/dev.tfstate"
```

```text
Initializing the backend...
Successfully configured the backend "local"! Terraform will automatically
use this backend unless the backend configuration changes.
Initializing modules...
- worker in modules/service
- ingest in modules/service
Initializing provider plugins...
- terraform.io/builtin/terraform is built in to Terraform
Terraform has been successfully initialized!
```

`init` ikkala chaqiruvni ham o'rnatdi: bitta `modules/service` papkasi, ikki nusxa. Endi dev uchun apply, keyin muhitni almashtirib prod uchun:

```bash
terraform apply -auto-approve -var-file=dev.tfvars
terraform state list
terraform init -reconfigure -backend-config="path=state/prod.tfstate"
terraform apply -auto-approve -var-file=prod.tfvars
ls state
```

```text
Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

db_password = <sensitive>
ingest_endpoint = "ingest-dev.internal:8080"

module.ingest.terraform_data.secret
module.ingest.terraform_data.service
module.worker.terraform_data.secret
module.worker.terraform_data.service

Apply complete! Resources: 4 added, 0 changed, 0 destroyed.

Outputs:

db_password = <sensitive>
ingest_endpoint = "ingest-prod.internal:8080"

dev.tfstate  prod.tfstate
```

Manzillarga qarang: `module.ingest.terraform_data.service`. Ikkala muhit bir kod bilan, lekin ikki state fayli bilan ishladi, prod'ning apply'i `dev.tfstate` ga tegmadi. `db_password` plan va apply chiqishida `<sensitive>`. Endi bu himoya qanchalik chuqur ekanini tekshiramiz:

```bash
grep -c s3cret state/prod.tfstate
terraform output
terraform output -json
```

```text
5
db_password = <sensitive>
ingest_endpoint = "ingest-prod.internal:8080"
{
  "db_password": {
    "sensitive": true,
    "type": "string",
    "value": "s3cret"
  },
  "ingest_endpoint": {
    "sensitive": false,
    "type": "string",
    "value": "ingest-prod.internal:8080"
  }
}
```

Parol `prod.tfstate` ichida 5 joyda ochiq matnda turibdi, `-json` esa uni to'liq chiqardi. Shuning uchun state'ga kirish huquqi parolga kirish huquqi bilan teng. Endi validation. Modul `replicas` ni 1..10 bilan cheklaydi, biz 12 beramiz:

```bash
terraform plan -var-file=prod.tfvars -var replicas=12
```

```text
Planning failed. Terraform encountered an error while generating this plan.

Error: Invalid value for variable

  on main.tf line 18, in module "ingest":
  18:   replicas    = var.replicas
    ├────────────────
    │ var.replicas is 12

replicas 1 dan 10 gacha bo'lishi kerak.

This was checked by the validation rule at modules/service/main.tf:9,3-13.
```

Xato qiymat berilgan joyni (`main.tf:18`) va qoida turgan joyni (`modules/service/main.tf`) ko'rsatdi. Resurslarga tegilmadi. Modul o'rnatilmagan holat (yangi klon, `.terraform` yo'q) boshqa xato beradi: `Error: Module not installed ... Run "terraform init" to install all modules required by this configuration.` Davosi bitta: `terraform init`.

Endi ustuvorlik. `replicas` o'zgaruvchisida `default = 1`, fayllar: `terraform.tfvars` (3), `a.auto.tfvars` (5), `z.auto.tfvars` (6), `prod.tfvars` (4). Har qadamda manba qo'shib `terraform plan` dagi qiymatni o'qidik:

| Berilgan manbalar | Qiymat |
|---|---|
| faqat default | 1 |
| `TF_VAR_replicas=2` | 2 |
| + `terraform.tfvars` | 3 |
| + `a.auto.tfvars` | 5 |
| + `z.auto.tfvars` | 6 |
| + `-var-file=prod.tfvars` | 4 |
| `-var-file=prod.tfvars -var replicas=7` | 7 |
| `-var replicas=7 -var-file=prod.tfvars` | 4 |

Oxirgi ikki qator ustuvorlik qoidasining asosiy nozikligi: buyruq qatorida kim keyin kelsa, shu yutadi. Endi laboratoriya. Model o'quv modeli: provider'lar AWS'ga o'xshash soxta sxemalar, hech qanday haqiqiy bulut yo'q. Birinchi blokda ildiz konfiguratsiya `net` modulini chaqiradi (VPC va subnet'lar), instance'lar subnet'ni module output'i orqali oladi:

```ops run
const files = { "main.tf": `variable "env" {
  type = string

  validation {
    condition     = contains(["dev", "prod"], var.env)
    error_message = "env faqat dev yoki prod bo'lishi kerak."
  }
}

variable "replicas" {
  type    = number
  default = 1
}

module "net" {
  source = "./modules/net"
  cidr   = var.env == "prod" ? "10.0.0.0/16" : "10.10.0.0/16"
  azs    = ["a", "b"]
}

resource "aws_instance" "api" {
  count         = var.replicas
  ami           = "ami-1"
  instance_type = var.env == "prod" ? "m5.large" : "t3.micro"
  subnet_id     = module.net.subnet_ids[count.index % 2]
  tags          = { Env = var.env }
}

output "vpc_id" {
  value = module.net.vpc_id
}
` };
const modules = { "./modules/net": `variable "cidr" {
  type = string
}

variable "azs" {
  type = list(string)
}

resource "aws_vpc" "this" {
  cidr_block = var.cidr
}

resource "aws_subnet" "s" {
  count      = length(var.azs)
  vpc_id     = aws_vpc.this.id
  cidr_block = cidrsubnet(var.cidr, 8, count.index)
}

output "vpc_id" {
  value = aws_vpc.this.id
}

output "subnet_ids" {
  value = aws_subnet.s[*].id
}
` };
const ws = ops.tf.workspace({ files, modules, vars: { env: "prod", replicas: 3 }, cloud: new ops.tf.Cloud({ seed: 11 }) });
const plan = ws.plan();
console.log(plan.text.split("\n").filter((l) => /^Plan:|will be created/.test(l)).map((l) => l.trim()).join("\n"));
ws.apply(plan);
console.log(ws.stateList().join("\n"));
console.log(ws.edges().map(([a, b]) => a + " -> " + b).join("\n"));
console.log("vpc_id chiqishi:", String(ws.output("vpc_id")).slice(0, 4) + "...");
```

```text
# aws_instance.api[0] will be created
# aws_instance.api[1] will be created
# aws_instance.api[2] will be created
# module.net.aws_subnet.s[0] will be created
# module.net.aws_subnet.s[1] will be created
# module.net.aws_vpc.this will be created
Plan: 6 to add, 0 to change, 0 to destroy.
aws_instance.api[0]
aws_instance.api[1]
aws_instance.api[2]
module.net.aws_subnet.s[0]
module.net.aws_subnet.s[1]
module.net.aws_vpc.this
aws_instance.api -> module.net.aws_subnet.s
module.net.aws_subnet.s -> module.net.aws_vpc.this
vpc_id chiqishi: vpc-...
```

State manzillari modul chegarasini ko'rsatadi: ichki resurslar `module.net.` prefiksi bilan, ildiz resurslar prefikssiz. Qirralar ikkita: `aws_instance.api` modulning subnet'iga, modul ichida `subnet.s` VPC'ga bog'liq. Instance modulning ichki resursini emas, uning `subnet_ids` output'ini o'qiydi. Ikkinchi blok validation va ikkita muhitni ko'rsatadi: `staging` validation'dan o'tmaydi, `dev` va `prod` bir kod, lekin turli o'zgaruvchi qiymatlari, turli bulut hisobi va turli backend kaliti bilan ishlaydi:

```ops run
const files = { "main.tf": `variable "env" {
  type = string

  validation {
    condition     = contains(["dev", "prod"], var.env)
    error_message = "env faqat dev yoki prod bo'lishi kerak."
  }
}

variable "replicas" {
  type    = number
  default = 1
}

module "net" {
  source = "./modules/net"
  cidr   = var.env == "prod" ? "10.0.0.0/16" : "10.10.0.0/16"
  azs    = ["a", "b"]
}

resource "aws_instance" "api" {
  count         = var.replicas
  ami           = "ami-1"
  instance_type = var.env == "prod" ? "m5.large" : "t3.micro"
  subnet_id     = module.net.subnet_ids[count.index % 2]
  tags          = { Env = var.env }
}

output "vpc_id" {
  value = module.net.vpc_id
}
` };
const modules = { "./modules/net": `variable "cidr" {
  type = string
}

variable "azs" {
  type = list(string)
}

resource "aws_vpc" "this" {
  cidr_block = var.cidr
}

resource "aws_subnet" "s" {
  count      = length(var.azs)
  vpc_id     = aws_vpc.this.id
  cidr_block = cidrsubnet(var.cidr, 8, count.index)
}

output "vpc_id" {
  value = aws_vpc.this.id
}

output "subnet_ids" {
  value = aws_subnet.s[*].id
}
` };
const mk = (env: string, replicas: number, seed: number) => ops.tf.workspace({
  files, modules, vars: { env, replicas },
  cloud: new ops.tf.Cloud({ seed }),
  backend: ops.tf.backend({ type: "s3", bucket: "acme-tf", key: `${env}/terraform.tfstate` }),
});
const dev = mk("dev", 1, 21), prod = mk("prod", 3, 22);
dev.apply();
prod.apply();
for (const [name, ws] of [["dev", dev], ["prod", prod]] as const) {
  const t = ws.stateShow("aws_instance.api[0]").split("\n").find((l) => /instance_type/.test(l))!.trim();
  console.log(name, "resurs:", ws.stateList().length, "|", t);
}
dev.setVar("env", "staging");
try { dev.plan(); } catch (e: any) { console.log(String(e.message).split("\n").filter((l) => /^Error|faqat/.test(l)).join("\n")); }
console.log("prod state'i dev'ning xatosidan ta'sirlanmadi:", prod.plan().summary.add === 0);
```

```text
dev resurs: 4 | instance_type               = "t3.micro"
prod resurs: 6 | instance_type               = "m5.large"
Error: Invalid value for variable
env faqat dev yoki prod bo'lishi kerak.
prod state'i dev'ning xatosidan ta'sirlanmadi: true
```

`dev` 4 ta resurs (1 instance, VPC, 2 subnet), `prod` 6 ta (3 instance). Bir `main.tf`, o'zgaruvchi qiymatlari ikki xil natija berdi: `t3.micro` va `m5.large`. `staging` validation'da to'xtadi va xato matni biz yozgan `error_message`. Prod state'i bunga bog'liq emas: `plan` 0 ta o'zgarish ko'rsatdi. Shuning uchun alohida state muhitlarni ajratishning asosi.

### Mashq: ustuvorlik qoidasi

Real Terraform'da o'lchangan jadvaldagi ustuvorlikni funksiyaga aylantiring. Asosiy nozik joy: `-var` va `-var-file` ning buyruq qatoridagi tartibi.

```ops run
type Vals = Record<string, unknown>;
type Sources = {
  env?: Vals; // TF_VAR_* (prefikssiz nomlar)
  tfvars?: Vals; // terraform.tfvars
  tfvarsJson?: Vals; // terraform.tfvars.json
  auto?: Record<string, Vals>; // *.auto.tfvars: kalit = fayl nomi
  cli?: ({ var: [string, unknown] } | { file: Vals })[]; // -var va -var-file, buyruq qatoridagi tartibda
};

// Pastdan yuqoriga: default, env, tfvars, tfvars.json, auto (alifbo tartibida), cli (tartibda). Oxirgisi g'olib.
function resolveVariable(name: string, def: unknown, s: Sources = {}): { value: unknown; source: string } {
  // TODO: faqat default va env'ni biladi; qolgan manbalarni qo'shing
  if (s.env && name in s.env) return { value: s.env[name], source: "env" };
  if (def === undefined) throw new Error(`variable "${name}" uchun qiymat yo'q`);
  return { value: def, source: "default" };
}

const prod = { replicas: 4 };
const steps: [string, Sources][] = [
  ["default", {}],
  ["TF_VAR_replicas=2", { env: { replicas: 2 } }],
  ["+ terraform.tfvars (3)", { env: { replicas: 2 }, tfvars: { replicas: 3 } }],
  ["+ a.auto.tfvars (5), z.auto.tfvars (6)", { env: { replicas: 2 }, tfvars: { replicas: 3 }, auto: { "z.auto.tfvars": { replicas: 6 }, "a.auto.tfvars": { replicas: 5 } } }],
  ["+ -var-file=prod.tfvars (4)", { env: { replicas: 2 }, tfvars: { replicas: 3 }, auto: { "a.auto.tfvars": { replicas: 5 } }, cli: [{ file: prod }] }],
];
for (const [label, s] of steps) console.log(label.padEnd(40), JSON.stringify(resolveVariable("replicas", 1, s)));
```

```ops test
const val = (s: Sources, def: unknown = 1) => resolveVariable("replicas", def, s).value;
const prodFile = { file: { replicas: 4 } };
check("faqat default: 1", () => resolveVariable("replicas", 1, {}).source === "default" && val({}) === 1);
check("TF_VAR_ default'ni bosadi (2), tfvars env'ni bosadi (3)", () => val({ env: { replicas: 2 } }) === 2 && val({ env: { replicas: 2 }, tfvars: { replicas: 3 } }) === 3);
check("tfvars.json tfvars'dan yuqori", () => val({ tfvars: { replicas: 3 }, tfvarsJson: { replicas: 8 } }) === 8);
check("*.auto.tfvars alifbo tartibida: z a'ni bosadi (6)", () => val({ tfvars: { replicas: 3 }, auto: { "z.auto.tfvars": { replicas: 6 }, "a.auto.tfvars": { replicas: 5 } } }) === 6);
check("real: -var-file=prod.tfvars hamma avtomatik manbalarni bosadi (4)", () => {
  const s: Sources = { env: { replicas: 2 }, tfvars: { replicas: 3 }, auto: { "a.auto.tfvars": { replicas: 5 } }, cli: [prodFile] };
  return resolveVariable("replicas", 1, s).value === 4 && resolveVariable("replicas", 1, s).source === "cli";
});
check("real: -var-file keyin -var: 7; -var keyin -var-file: 4", () => val({ cli: [prodFile, { var: ["replicas", 7] }] }) === 7 && val({ cli: [{ var: ["replicas", 7] }, prodFile] }) === 4);
check("boshqa nomdagi -var e'tiborga olinmaydi", () => val({ cli: [{ var: ["env", "prod"] }] }) === 1);
check("qiymat ham, default ham yo'q: xato", () => {
  try { resolveVariable("db_password", undefined, { tfvars: { replicas: 3 } }); return false; } catch { return true; }
});
check("null qiymat ham qiymat hisoblanadi", () => resolveVariable("x", "d", { tfvars: { x: null } }).value === null);
check("ops.tf modeli bilan mos: -var qiymati resurslar sonini belgilaydi", () => {
  const files = { "main.tf": 'variable "replicas" {\n  type    = number\n  default = 1\n}\nresource "aws_instance" "api" {\n  count         = var.replicas\n  ami           = "ami-1"\n  instance_type = "t3.micro"\n}\n' };
  const n = (vars: Record<string, unknown>) => ops.tf.workspace({ files, vars }).plan().summary.add;
  const picked = resolveVariable("replicas", 1, { cli: [{ var: ["replicas", 3] }] }).value as number;
  return n({}) === resolveVariable("replicas", 1, {}).value && n({ replicas: picked }) === 3;
});
```

## Qachon qo'llamaslik kerak

- **Hamma narsani modulga o'rash.** Bitta resurs va ikkita atribut uchun modul yaratish foyda bermaydi: o'qish uchun yana bir papka, o'zgartirish uchun yana bir `output`/`variable` juftligi. Modul kod uch-to'rt joyda takrorlansa yoki bir jamoa boshqasiga standart blok berishi kerak bo'lsa oqlanadi.
- **"God module" va yuzlab variable.** Modul interfeysi resurs bloki interfeysiga yaqinlashsa, modul kerak emas edi. Variable'lar soni modulning murakkabligini ko'rsatadi.
- **Workspace'larni prod izolyatsiyasi uchun ishlatish.** Workspace faqat state nomini ajratadi: kod, backend va odatda credential bir xil. `terraform workspace select dev` ni unutgan odam prod'ga tegadi. Prod uchun alohida backend va alohida rol kerak. Workspace PR preview kabi vaqtinchalik nusxalarga mos.
- **`sensitive` ni himoya deb o'ylash.** U faqat chiqishni yashiradi. State va `output -json` ochiq matn ko'rsatadi. Parolni tfvars faylga yozib git'ga tashlash esa undan ham yomon: tfvars sirlar uchun emas.
- **Bir state'da hamma muhit.** `count = var.env == "prod" ? 1 : 0` kabi hiylalar bilan bir state'da dev va prod saqlash blast radius'ni muhitlar yig'indisiga ko'paytiradi. Birining qulfi yoki buzilishi boshqasini to'xtatadi.
- **Modul versiyasini qadamlamaslik.** Git manbada `ref` yoki registry'da `version` ko'rsatilmasa, modul o'zgarishi navbatdagi `plan` da kutilmagan farq beradi. Faqat bitta repozitoriy ichidagi mahalliy modul uchun bu muammo emas.

## Production'da

- **Har muhit uchun state va credential.** Prod'ning alohida bucket'i yoki hisobi, CI'da alohida rol (OIDC bilan, 37-dars). dev rolida prod state'iga yozish huquqi bo'lmasin. Qulf (86-dars) muhit bo'yicha alohida.
- **Muhit farqi faqat qiymatlarda.** Kod bitta, `env/dev.tfvars` va `env/prod.tfvars` farqni beradi. Agar muhit uchun kodni ham shoxlasangiz, drift bo'yicha o'sha uch papka hikoyasiga qaytasiz.
- **Plan'ni muhit bo'yicha ko'rib chiqish.** PR'da har muhit uchun alohida `plan` natijasi (92-dars). Modulni o'zgartirish hamma muhitga ta'sir qiladi, shuning uchun reviewer dev, staging va prod plan'larini bir-biri bilan solishtiradi. Bu Kustomize overlay va Helm values faylidagi (77-78 darslar) fikr bilan bir xil: bir asos, ustiga muhit farqi.
- **Modulni versiya bilan chiqarish.** Umumiy modul alohida repozitoriyda, semver tag bilan. Yangilash alohida PR: avval dev'da `plan`, keyin boshqa muhitlarda. GitOps oqimida (80-dars) bu to'g'ridan-to'g'ri deploy tartibiga aylanadi.
- **Output'lar kontrakt.** Modul output'ini o'chirish yoki nomini o'zgartirish sindiruvchi o'zgarish: unga bog'liq hamma ildiz konfiguratsiya `terraform plan` da xato oladi. CHANGELOG va major versiya.
- **Sirlar konfiguratsiyada emas.** Parol `TF_VAR_*` yoki secret manager'dan data source bilan o'qiladi (115-dars), tfvars esa git'da faqat sir bo'lmagan qiymatlarni saqlaydi. Baribir state'da sir bo'lishini hisobga oling.
- **State manzili qimmat.** Resursni modulga ko'chirsangiz, manzil `aws_vpc.main` dan `module.net.aws_vpc.this` ga o'zgaradi, Terraform buni eski resursni o'chirish va yangisini yaratish deb o'qiydi. Qayta nomlash uchun `moved` bloki bor (89-dars).

## Xulosa

- Variable konfiguratsiyaga qiymat beradi (`type`, `default`, `validation`, `sensitive`), local takror ifodani nomlaydi, output qiymatni tashqariga chiqaradi. `validation` nosoz qiymatni plan'dayoq to'xtatadi.
- Modul papka va `module` bloki: kirish qiymatlari variable orqali, chiqish faqat output orqali. State manzili `module.nom.tur.nom`, o'rnatish `terraform init` bilan.
- O'zgaruvchi qiymati ustuvorligi: default, `TF_VAR_*`, `terraform.tfvars`, `*.auto.tfvars` (alifbo), keyin `-var` va `-var-file` buyruq qatoridagi tartibda; oxirgisi yutadi.
- Muhitlar: bitta kod, har muhit uchun tfvars va alohida state (qisman backend konfiguratsiyasi va `init -reconfigure`). Workspace faqat state'ni ajratadi, prod izolyatsiyasi uchun yetarli emas.
- `sensitive` chiqishni yashiradi, state va `output -json` esa qiymatni ochiq beradi: state'ga kirish huquqini cheklang, sirlarni secret manager'da saqlang.
- Modul kichik, bitta vazifali, versiyalangan va output'lari kontrakt bo'lsa foyda beradi; har narsani modulga o'rash va "god module" xarajat qo'shadi.
