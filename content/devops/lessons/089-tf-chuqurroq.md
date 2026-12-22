---
n: 89
slug: tf-chuqurroq
title: "Terraform chuqurroq: count, for_each, lifecycle, import va moved"
summary: "Terraform resurs bilan state'ni manzil bo'yicha juftlaydi, shuning uchun ro'yxat indeksi yoki resurs nomining o'zgarishi obyektni o'chirib qayta yaratishga olib keladi. Dars `count` va `for_each` farqini (indeks va kalit kimligi), `lifecycle` argumentlarini (`prevent_destroy`, `create_before_destroy`, `ignore_changes`, `replace_triggered_by`) va refactoring vositalarini ko'rsatadi: `moved`, `import`, `removed` bloklari va `terraform state mv` bilan `state rm`. Laboratoriya modeli va real Terraform 1.17.3 (`terraform_data`) bilan planlar solishtiriladi."
duration: 60
sources:
  - id: tf-meta
    note: "count, for_each va lifecycle meta-argumentlari: instance manzillari, for_each cheklovlari, lifecycle argumentlari faqat literal qiymat"
  - id: tf-import
    note: "import bloki va -generate-config-out bayrog'i (eksperimental), import'dan keyin konfiguratsiyani moslashtirish"
  - id: tf-refactoring
    note: "moved va removed bloklari, resurs manzilini o'zgartirishda state'ni ko'chirish"
quiz:
  - q: "`aws_subnet.app` `count = length(var.cidrs)` bilan uchta subnet yaratgan. `var.cidrs` ning birinchi elementi olib tashlandi. `terraform plan` nima ko'rsatadi?"
    options:
      - "`aws_subnet.app[0]` o'chadi, qolgan ikkita subnet esa umuman tegilmaydi"
      - "Hech narsa: Terraform eski va yangi subnet'larni CIDR qiymati bo'yicha juftlaydi"
      - "`[0]` va `[1]` almashtiriladi, `[2]` esa o'chadi, chunki indekslar siljiydi"
      - "Plan xato beradi: `count` ishlatilgan resurslar sonini kamaytirib bo'lmaydi"
    answer: 2
    explain: "`count` bilan instance kimligi indeks. `[0]` endi ikkinchi CIDR'ni, `[1]` uchinchisini kutadi, `[2]` ro'yxatdan chiqib ketdi. CIDR o'zgarishi subnet'ni almashtirishni talab qiladi. Qiymat bo'yicha juftlash `for_each` kalitlariga xos, `count` ga emas. `count` kamaytirilishi mumkin, plan shunchaki ortiqcha indeksni o'chiradi."
  - q: "Jamoa `aws_db_instance.db` ni `aws_db_instance.main` ga qayta nomladi va `terraform plan` bazani o'chirib qayta yaratmoqchi. Eng to'g'ri yechim qaysi?"
    options:
      - "`moved` blokini yozib, plan'da `0 to destroy` chiqayotganini tekshirish"
      - "Eski nomni qaytarish: resursni bazani yo'qotmasdan qayta nomlab bo'lmaydi"
      - "`terraform apply -replace` bilan bazani yangi nom ostida qayta yaratish"
      - "`prevent_destroy` qo'yish: shunda plan o'chirishni o'tkazib yuboradi"
    answer: 0
    explain: "`moved` bloki state'dagi manzilni almashtiradi, obyekt qo'zg'almaydi. Plan faqat 'has moved to' ko'rsatadi. `-replace` bazani aynan qayta yaratadi, bu biz qochmoqchi bo'lgan narsa. `prevent_destroy` o'chirishni o'tkazib yubormaydi, planni xato bilan to'xtatadi. Qayta nomlash mumkin, faqat manzil o'zgarishini Terraform'ga aytish kerak."
  - q: "Autoscaler instance teglarini o'zgartiradi va har `plan` ularni qaytarmoqchi. `lifecycle { ignore_changes = [tags] }` qo'yildi. Keyin jamoa koddagi tegni o'zgartirdi. Nima bo'ladi?"
    options:
      - "Yangi teg mavjud instance'ga qo'llanadi, chunki o'zgarish koddan kelgan"
      - "`No changes`: koddagi teg o'zgarishi ham mavjud instance'ga yetmaydi"
      - "Plan xato beradi: ignore_changes qo'yilgan atributni kodda o'zgartirib bo'lmaydi"
      - "Instance almashtiriladi, chunki tegni joyida o'zgartirib bo'lmaydigan bo'lib qoladi"
    answer: 1
    explain: "`ignore_changes` atribut bo'yicha farqni (tashqi ham, koddan kelgan ham) hisobga olmaydi. Yangi yaratiladigan instance koddagi qiymat bilan chiqadi, mavjudi esa o'zgarmaydi. Shuning uchun u faqat boshqa tizim ataylab boshqaradigan atributlarga qo'llanadi. Xato yo'q, almashtirish ham yo'q."
  - q: "Konfiguratsiyada `prevent_destroy = var.protect` yozildi. Nima bo'ladi va nega?"
    options:
      - "`var.protect` bo'yicha prod'da himoya yoqiladi, dev'da esa o'chiq qoladi"
      - "Plan o'tadi, lekin `terraform destroy` paytida o'zgaruvchi baholanib xato chiqadi"
      - "Terraform o'zgaruvchini e'tiborsiz qoldirib, `prevent_destroy`ni `false` deb oladi"
      - "`Variables not allowed` xatosi: `lifecycle`da literal qiymat yozilishi kerak"
    answer: 3
    explain: "Real Terraform `Variables may not be used here` xatosini beradi: `lifecycle` qiymatlari konfiguratsiyani o'qish bosqichida, o'zgaruvchilar baholanmasdan talab qilinadi. Muhitga qarab himoya kerak bo'lsa, alohida resurs bloki yoki modul ishlatiladi."
  - q: "Eksport bucket'i qo'lda yaratilgan. Jamoa konfiguratsiyaga `aws_s3_bucket.exports` ni yozib `apply` qildi va 'BucketAlreadyOwnedByYou' xatosini oldi. Nima qilish kerak?"
    options:
      - "Bucket'ni konsolda o'chirib, `apply` bilan uni Terraform orqali qayta yaratish"
      - "`import` bloki bilan mavjud bucket'ni state'ga olib, `No changes` chiqishini tekshirish"
      - "`terraform state rm` bilan state'dagi bucket yozuvini tozalab, qayta apply qilish"
      - "`ignore_changes = all` qo'yish: shunda Terraform mavjud bucket'ni o'ziniki deb oladi"
    answer: 1
    explain: "Plan konfiguratsiyada bor, state'da yo'q resursni `create` deb rejalashtiradi, bulut esa mavjud nomni rad etadi. `import` obyektni state'ga bog'laydi. Konsolda o'chirish ma'lumot yo'qotishi mumkin. `state rm` aynan teskarisini qiladi (state'dan chiqaradi). `ignore_changes` mavjud obyektni state'ga bog'lamaydi."
  - q: "`for_each = toset([aws_vpc.main.id, \"b\"])` yozilganda `terraform plan` 'Invalid for_each argument' xatosini berdi. Sabab va to'g'ri yechim?"
    options:
      - "`for_each` map'ni qabul qiladi, set'ni emas: `toset` o'rniga `tolist` yozish kerak"
      - "Kalit apply'gacha noma'lum: kalitlarni statik qilib, VPC id'ni qiymatga qo'yish"
      - "Bitta resursda ikkita kalit bo'lmaydi: har kalit uchun alohida resurs bloki yozish"
      - "Bu xato `-target` bilan ham hal bo'lmaydi: resursni `count`ga o'tkazish yagona yo'l"
    answer: 1
    explain: "Kalitlar plan paytida ma'lum bo'lishi kerak, chunki ular instance manzilini belgilaydi. Apply'dan keyin ma'lum bo'ladigan id kalit bo'la olmaydi, lekin qiymat bo'la oladi. for_each set va map ikkalasini ham qabul qiladi (list'ni emas). Bir resursda istalgancha kalit bo'ladi. `-target` ikki bosqichli apply uchun vaqtinchalik chora, lekin yagona emas."
  - q: "Refactoring PR'ida (`count` dan `for_each` ga o'tish, `moved` bloklari bilan) review'chi qaysi plan natijasini kutishi kerak?"
    options:
      - "`Plan: 3 to add, 0 to change, 3 to destroy`: obyektlar yangi manzilda qayta yaratiladi"
      - "Plan chiqmaydi: moved bloki planni o'chirib qo'yadi"
      - "`Plan: 0 to add, 0 to change, 0 to destroy` va har instance uchun 'has moved to' qatori"
      - "Faqat `update in-place` qatorlari, chunki state'dagi id'lar o'zgaradi"
    answer: 2
    explain: "To'g'ri `moved` bloklari bilan obyektlar o'chirilmaydi va yaratilmaydi, faqat state manzillari o'zgaradi: real Terraform'da `has moved to` qatorlari va nol o'zgarish. `3 to add, 3 to destroy` moved bloklari yetishmasa chiqadi. Plan hech qachon o'chmaydi. Id'lar saqlanadi, shuning uchun in-place update ham yo'q."
task:
  title: "count va for_each churn'ini hisoblash"
  prompt: |
    `churn(before, after, mode)` funksiyasini yozing. `before` va `after` - servis nomlari ro'yxati (takrorlanmaydi), natija - `{ create, destroy }`: Terraform plan'ida nechta instance yaratiladi va o'chiriladi.

    - `mode === "count"`: instance kimligi - ro'yxatdagi indeks. Ikkala ro'yxatda ham bor indeksda qiymat farq qilsa, instance almashtiriladi (1 create va 1 destroy). Faqat `after` da bor indeks yaratiladi, faqat `before` da bor indeks o'chiriladi.
    - `mode === "for_each"`: kimlik - qiymatning o'zi. Faqat `after` da bor qiymat yaratiladi, faqat `before` da bor qiymat o'chiriladi, tartib ahamiyatsiz.

    Testlar qo'lda tuzilgan misollarni va tasodifiy ro'yxat uchun laboratoriyadagi `terraform plan` summary'si bilan solishtiradi. Starter ikkala rejimni for_each kabi hisoblaydi.
  lang: ts
  starter: |
    type Churn = { create: number; destroy: number };

    // Ro'yxat o'zgarganda nechta instance yaratiladi va nechta o'chiriladi?
    // count: instance identifikatori indeks; for_each: kalit (qiymatning o'zi).
    // Qiymat o'zgarsa instance almashtiriladi (replace = 1 create + 1 destroy).
    function churn(before: string[], after: string[], mode: "count" | "for_each"): Churn {
      // TODO: count rejimida indeks bo'yicha, for_each rejimida qiymat bo'yicha solishtiring
      const b = new Set(before);
      const a = new Set(after);
      return {
        create: after.filter((x) => !b.has(x)).length,
        destroy: before.filter((x) => !a.has(x)).length,
      };
    }

    const old = ["ingest", "worker", "dashboard"];
    console.log("count, birinchisi o'chdi:", churn(old, old.slice(1), "count"));
    console.log("for_each, birinchisi o'chdi:", churn(old, old.slice(1), "for_each"));
  solution: |
    type Churn = { create: number; destroy: number };

    // Ro'yxat o'zgarganda nechta instance yaratiladi va nechta o'chiriladi?
    // count: instance identifikatori indeks; for_each: kalit (qiymatning o'zi).
    // Qiymat o'zgarsa instance almashtiriladi (replace = 1 create + 1 destroy).
    function churn(before: string[], after: string[], mode: "count" | "for_each"): Churn {
      if (mode === "for_each") {
        const b = new Set(before);
        const a = new Set(after);
        return {
          create: after.filter((x) => !b.has(x)).length,
          destroy: before.filter((x) => !a.has(x)).length,
        };
      }
      let create = 0;
      let destroy = 0;
      for (let i = 0; i < Math.max(before.length, after.length); i++) {
        if (i >= before.length) create++;
        else if (i >= after.length) destroy++;
        else if (before[i] !== after[i]) {
          create++;
          destroy++;
        }
      }
      return { create, destroy };
    }

    const old = ["ingest", "worker", "dashboard"];
    console.log("count, birinchisi o'chdi:", churn(old, old.slice(1), "count"));
    console.log("for_each, birinchisi o'chdi:", churn(old, old.slice(1), "for_each"));
  solutionNotes: |
    - `count` da kimlik indeks bo'lgani uchun ro'yxatni indeks bo'yicha yuring: `before.length` va `after.length` ning kattasigacha. Ikkalasida ham bor indeksda qiymat farq qilsa, bu almashtirish: bitta create va bitta destroy.
    - `for_each` da kimlik qiymatning o'zi, shuning uchun set farqi yetarli: `after` da bor, `before` da yo'q qiymatlar yaratiladi, aksincha esa o'chiriladi. Tartib o'zgarishi hech narsa qilmaydi.
    - Oxirgi test hisobni haqiqiy modelga qarshi tekshiradi: `ops.tf.workspace` bilan ro'yxat boshidan bitta element olib tashlanganda `summary.add` va `summary.destroy` sizning natijangizga teng bo'lishi kerak.
    - Bu hisob real Terraform'ning ichki algoritmi emas, faqat manzil kimligi qoidasining soddalashtirilgan modeli: real plan atributlarning almashtirishni talab qilishiga ham bog'liq.
  checklist:
    - "count rejimida indeks bo'yicha solishtirish, uzunliklar farqi create yoki destroy beradi"
    - "Indeksda qiymat o'zgarsa bitta create va bitta destroy hisoblanadi"
    - "for_each rejimida qiymatlar to'plami farqi hisoblanadi"
    - "for_each da tartib o'zgarishi natijaga ta'sir qilmaydi"
---

## Muammo

`ingest-api` uchun tarmoq Terraform bilan yozilgan: `aws_subnet.app` resursi `count = length(var.cidrs)` bilan uchta subnet yaratadi. Jamoa birinchi subnet'ni kerak emas deb ro'yxatdan olib tashladi, va `terraform plan` bitta o'chirishni emas, ikkita almashtirish va bitta o'chirishni ko'rsatdi: ikkinchi va uchinchi subnet'dagi serverlar ham yangi IP oladi. Ro'yxatning o'rtasidan element olib tashlash butun ro'yxatni siljitadi.

Ikkinchi holat: kimdir `aws_db_instance.db` resursini `aws_db_instance.main` deb qayta nomladi. Kod chiroyli bo'ldi, plan esa "eski baza o'chiriladi, yangisi yaratiladi" deydi. Uchinchi holat: eksport bucket'ini ilgari qo'lda konsolda yaratgan edik, endi Terraform'ga olib kirmoqchimiz, lekin `apply` "bucket allaqachon mavjud" xatosi bilan yiqiladi. To'rtinchi holat: avtoskeyler instance teglarini o'zgartiradi, va har `plan` ularni qaytarib qo'ymoqchi bo'ladi, ya'ni jamoa har safar keraksiz diff ko'radi.

Bularning hammasi bitta savolga tayanadi: Terraform konfiguratsiyadagi resurs bilan state'dagi obyektni qanday juftlaydi va bu juftlikni qanday boshqarish mumkin. 86-darsda state, 87-darsda graf va plan harakatlari ko'rilgan edi. Bu darsda shu mexanizmni "manzil" (address) nuqtai nazaridan kengaytiramiz: `count` va `for_each`, `lifecycle`, `moved`, `import` va `removed` bloklari, `terraform state mv` va `state rm`.

## Asosiy g'oya

### Manzil - bu identifikator

State'da har bir obyekt manzil bo'yicha saqlanadi: `aws_subnet.app[0]`, `aws_subnet.app["a"]`, `module.net.aws_vpc.this`. Plan konfiguratsiyadagi instance'lar manzillarini state'dagi manzillar bilan solishtiradi. Ikkalasida ham bor manzil uchun atributlar solishtiriladi. Faqat konfiguratsiyada bor manzil yaratiladi. Faqat state'da bor manzil o'chiriladi. Qiymat nomi emas, manzil obyektning "kimligi". Shuning uchun resurs nomini o'zgartirish yoki ro'yxat indeksini siljitish Terraform uchun "eski obyekt yo'qoldi, yangisi kerak" degani.

```mermaid
flowchart TD
    C["Konfiguratsiya: instance manzillari"] --> M["moved bloklari state manzillarini qayta yozadi"]
    S["State: obyekt manzillari"] --> M
    M --> D{"Manzil ikkala tomonda bormi?"}
    D -->|"ikkalasida"| U["Atributlarni solishtirish: no-op, update yoki replace"]
    D -->|"faqat konfiguratsiyada"| I{"import blokida bormi?"}
    I -->|"ha"| IM["import: mavjud obyektni state'ga olish"]
    I -->|"yo'q"| CR["create"]
    D -->|"faqat state'da"| DE["destroy (yoki removed blokida destroy = false bo'lsa, state'dan chiqarish)"]
```

### count va for_each

`count = N` resursni `[0]`, `[1]`, ... indekslari bilan ko'paytiradi. `for_each` esa map yoki satrlar to'plami (set) oladi va instance'lar kalit bo'yicha nomlanadi: `["ingest"]`, `["worker"]`. Ro'yxatni `for_each` ga berib bo'lmaydi, uni `toset(...)` bilan to'plamga aylantirish kerak. Bir resursda `count` va `for_each` birga ishlatilmaydi.

Farq amalda katta. `count` bilan instance kimligi uning ro'yxatdagi o'rni. Ro'yxat boshidan element olib tashlansa, har keyingi element bitta indeks oldinga suriladi va qiymati o'zgargan instance (qiymat almashtirishni talab qiladigan atribut bo'lsa) almashtiriladi. `for_each` bilan kimlik kalitning o'zi, shuning uchun o'chirilgan kalit faqat o'zi o'chadi, qolganlari tegilmaydi. Qoida: instance'lar bir xil nusxalar bo'lsa (masalan "3 ta bir xil worker") `count`, har biri o'z nomiga ega bo'lsa (subnet'lar, bucket'lar, servislar) `for_each`.

### lifecycle: Terraform'ning odatiy harakatini o'zgartirish

`lifecycle` bloki resurs ichida bo'lib, plan qanday qaror qilishini sozlaydi:

| Argument | Nima qiladi |
|---|---|
| `prevent_destroy = true` | Plan shu resursni o'chirishni talab qilsa xato bilan to'xtaydi (bazalar, bucket'lar uchun himoya) |
| `create_before_destroy = true` | Almashtirishda avval yangisi yaratiladi, keyin eskisi o'chiriladi (downtime'siz almashtirish) |
| `ignore_changes = [tags]` | Ko'rsatilgan atributlarning tashqi o'zgarishi planga diff bo'lib chiqmaydi |
| `replace_triggered_by = [...]` | Ko'rsatilgan resurs yoki atribut o'zgarsa, bu resurs ham almashtiriladi |

Bu to'rttasi bir xil ildizdan: Terraform plan qarorini konfiguratsiya talabi va state farqidan chiqaradi, `lifecycle` esa shu qarorga istisno qo'shadi.

### Refactoring: moved, import, removed

Resurs manzili o'zgarganda obyektni o'chirmasdan state'da ko'chirish uchun `moved` bloki (Terraform 1.1 dan) ishlatiladi: `from` eski, `to` yangi manzil. Plan "has moved to" deb yozadi va hech narsani o'zgartirmaydi. Blokni konfiguratsiyada saqlab qo'yish kerak, shunda boshqa muhitlarning state'lari ham keyingi `apply` da ko'chadi.

Terraform'dan tashqarida yaratilgan obyektni boshqarishga olish uchun `import` bloki (1.5 dan) bor: `to` konfiguratsiyadagi manzil, `id` provayderdagi identifikator. `terraform plan -generate-config-out=generated.tf` resurs bloki hali yo'q bo'lsa HCL'ni o'zi yozib beradi, lekin bu imkoniyat eksperimental deb belgilanadi. `import` bloki 1.7 dan `for_each` bilan ham ishlaydi.

Teskari yo'nalish: resursni obyektni o'chirmasdan Terraform boshqaruvidan chiqarish. Buning uchun `removed` bloki (1.7 dan) `lifecycle { destroy = false }` bilan ishlatiladi. Eski usul `terraform state rm`: u buyruq bo'lgani uchun kod review'dan o'tmaydi va hech qayerda iz qoldirmaydi, `moved`, `import` va `removed` esa konfiguratsiyaning o'zida yoziladi, plan'da ko'rinadi.

## Chuqurroq: qachon bu mexanizmlar yiqiladi

**for_each kalitlari plan paytida ma'lum bo'lishi kerak.** Kalit boshqa resursning apply'dan keyin ma'lum bo'ladigan atributidan (masalan `aws_vpc.main.id`) olinsa, Terraform instance'lar to'plamini aniqlay olmaydi va "Invalid for_each argument" xatosini beradi. Yechim: kalitlarni statik qiymatlardan (nom, rol) tuzish, atribut esa qiymatda turadi (`for_each = { a = aws_vpc.main.id }` ishlaydi, `toset([aws_vpc.main.id])` ishlamaydi).

**lifecycle argumentlari faqat literal qiymat.** `prevent_destroy = var.protect` yozib bo'lmaydi: Terraform bu qiymatlarni o'zgaruvchilarsiz, konfiguratsiyani o'qish bosqichida talab qiladi. "Prod'da himoya, dev'da yo'q" kerak bo'lsa, ikkita resurs bloki yoki modul bilan hal qilinadi.

**prevent_destroy faqat shu konfiguratsiyaga tegishli.** Resurs bloki konfiguratsiyadan olib tashlansa, himoya ham yo'qoladi va resurs odatiy tarzda o'chiriladi. `terraform destroy` esa `prevent_destroy` ga to'qnashib to'xtaydi. Bu eng so'nggi himoya qatlami emas: bulut tomonidagi himoya (masalan RDS `deletion_protection`) alohida sozlanadi.

**ignore_changes ikki tomonlama.** U diff'ni yashiradi, lekin shu atribut uchun konfiguratsiyadagi qiymat endi yangilanmaydi: koddagi tegni o'zgartirsangiz, mavjud instance o'zgarmaydi. `ignore_changes` faqat boshqa tizim (avtoskeyler, operator) ataylab boshqaradigan atributlar uchun.

**create_before_destroy nom to'qnashuvini keltirib chiqaradi.** Eski va yangi obyekt bir lahza birga yashaydi. Resurs noyob nom talab qilsa (masalan security group `name`) yangisi eskisi bilan to'qnashadi. Yechim: `name_prefix` yoki nomga noyob qism qo'shish.

**import state'ni to'ldiradi, konfiguratsiyani emas.** Import qilingandan keyin plan konfiguratsiya bilan haqiqiy obyekt orasidagi farqni ko'rsatadi: konfiguratsiyani shu obyektga moslashtirmaguncha `plan` "update in-place" chiqaradi. Maqsad import'dan keyin `No changes` olish.

## Misol: manzillar, almashtirishlar va state

### count va for_each: birinchi elementni olib tashlash

Laboratoriya modelida (provayderlar soxta AWS'ga o'xshash sxemalar, bulut xotirada; plan matni Terraform 1.17.3 formatiga moslangan) uchta servis uchun instance yaratamiz va ro'yxat boshidan bittasini olib tashlaymiz. Ikkala konfiguratsiyada ham instance almashtirishga `triggers_replace` majbur qiladi.

```ops run
const names = ["ingest", "worker", "dashboard"];
const countCfg = `variable "names" {
  type = list(string)
}

resource "terraform_data" "svc" {
  count            = length(var.names)
  triggers_replace = var.names[count.index]
}
`;
const eachCfg = `variable "names" {
  type = set(string)
}

resource "terraform_data" "svc" {
  for_each         = var.names
  triggers_replace = each.key
}
`;
function removeFirst(cfg: string) {
  const ws = ops.tf.workspace({ files: { "main.tf": cfg }, vars: { names } });
  ws.apply();
  ws.setVar("names", names.slice(1));
  const p = ws.plan();
  const rows = p.changes.filter((c: any) => c.action !== "noop").map((c: any) => ({ address: c.addr, action: c.action }));
  ops.table(rows);
  console.log(p.summary.add + " to add, " + p.summary.destroy + " to destroy");
}
console.log("count:");
removeFirst(countCfg);
console.log("for_each:");
removeFirst(eachCfg);
```

```text
count:
 address               | action
-----------------------+---------
 terraform_data.svc[0] | replace
 terraform_data.svc[1] | replace
 terraform_data.svc[2] | delete
2 to add, 3 to destroy
for_each:
 address                      | action
------------------------------+--------
 terraform_data.svc["ingest"] | delete
0 to add, 1 to destroy
```

`count` varianti ikkita almashtirish va bitta o'chirishni beradi: ro'yxat siljidi, `svc[0]` endi "worker" qiymatini kutadi, `svc[1]` "dashboard"ni, `svc[2]` esa yo'qoldi. `for_each` varianti faqat `["ingest"]` ni o'chiradi. Real Terraform 1.17.3 bilan xuddi shu konfiguratsiya (`terraform_data` resursi, tashqi provayder talab qilmaydi) `count = length(var.names)` uchun shunday plan beradi:

```bash
terraform plan -var='names=["worker","dashboard"]'
```

```text
  # terraform_data.svc[0] must be replaced
-/+ resource "terraform_data" "svc" {
      ~ id               = "7b62d97f-4dce-3ffc-9252-84085fff6ce9" -> (known after apply)
      ~ triggers_replace = "ingest" -> "worker"
    }

  # terraform_data.svc[1] must be replaced
-/+ resource "terraform_data" "svc" {
      ~ id               = "c8e1341f-d7b4-1f43-1bd2-e52ed0a8c452" -> (known after apply)
      ~ triggers_replace = "worker" -> "dashboard"
    }

  # terraform_data.svc[2] will be destroyed
  # (because index [2] is out of range for count)
  ...
Plan: 2 to add, 0 to change, 3 to destroy.
```

`# (because index [2] is out of range for count)` qatori ham modelda, ham real chiqishda bir xil: Terraform o'chirish sababini ko'rsatadi.

### moved: qayta nomlash va indeksdan kalitga o'tish

Bazani qayta nomlaymiz. Avval `moved`siz, keyin `moved` bilan:

```ops run
const cloud = new ops.tf.Cloud({ seed: 7 });
const v1 = `resource "aws_db_instance" "db" {
  identifier        = "trk"
  engine            = "postgres"
  engine_version    = "16.4"
  instance_class    = "db.t3.micro"
  allocated_storage = 20
  password          = "s3cret-pass"
}
`;
const ws = ops.tf.workspace({ files: { "main.tf": v1 }, cloud });
ws.apply();
const renamed = v1.replace('"db" {', '"main" {');
const lines = (p: any) => p.text.split("\n").filter((l: string) => /^  # |^Plan:/.test(l)).join("\n");

ws.write("main.tf", renamed);
console.log("moved bloksiz:");
console.log(lines(ws.plan()));

ws.write("main.tf", renamed + `\nmoved {\n  from = aws_db_instance.db\n  to   = aws_db_instance.main\n}\n`);
console.log("\nmoved bilan:");
console.log(lines(ws.plan()));
ws.apply();
console.log("\nstate:", ws.stateList());
```

```text
moved bloksiz:
  # aws_db_instance.db will be destroyed
  # (because aws_db_instance.db is not in configuration)
  # aws_db_instance.main will be created
Plan: 1 to add, 0 to change, 1 to destroy.

moved bilan:
  # aws_db_instance.db has moved to aws_db_instance.main
Plan: 0 to add, 0 to change, 0 to destroy.

state: [
  "aws_db_instance.main"
]
```

`moved`siz plan bazani o'chirib qayta yaratadi. `moved` bilan faqat state manzili o'zgaradi. Xuddi shu mexanizm `count` dan `for_each` ga o'tishda ishlaydi. Real Terraform'da `for_each = toset(var.names)` ga o'tish `moved` bloklarisiz uchta o'chirish va uchta yaratishni beradi, `svc[0]` dan `svc["ingest"]` ga uchta `moved` bloki bilan esa:

```text
  # terraform_data.svc[0] has moved to terraform_data.svc["ingest"]
    resource "terraform_data" "svc" {
        id               = "7b62d97f-4dce-3ffc-9252-84085fff6ce9"
        # (1 unchanged attribute hidden)
    }
  ...
Plan: 0 to add, 0 to change, 0 to destroy.
```

### lifecycle: ignore_changes, create_before_destroy, prevent_destroy

```ops run
const cloud = new ops.tf.Cloud({ seed: 7 });
const cfg = `resource "aws_security_group" "web" {
  name = "web"
  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_instance" "app" {
  ami           = "ami-0aaa"
  instance_type = "t3.micro"
  tags          = { Name = "app" }
  lifecycle {
    ignore_changes = [tags]
  }
}

resource "aws_db_instance" "db" {
  identifier        = "trk"
  engine            = "postgres"
  engine_version    = "16.4"
  instance_class    = "db.t3.micro"
  allocated_storage = 20
  password          = "s3cret-pass"
  lifecycle {
    prevent_destroy = true
  }
}
`;
const ws = ops.tf.workspace({ files: { "main.tf": cfg }, cloud });
ws.apply();
const lines = (p: any) => p.text.split("\n").filter((l: string) => /^  # |^Plan:|^No changes/.test(l)).join("\n");

console.log("1) autoscaler tag'ni o'zgartirdi (ignore_changes = [tags]):");
cloud.modify("aws_instance.app", { tags: { Name: "app", Owner: "autoscaler" } });
console.log(lines(ws.plan()));

console.log("\n2) security group nomi o'zgardi (create_before_destroy):");
ws.write("main.tf", cfg.replace('name = "web"', 'name = "web-v2"'));
console.log(lines(ws.plan()));
const r = ws.apply();
console.log(r.log.filter((l: string) => /security_group/.test(l)).join("\n"));

console.log("\n3) baza identifikatori o'zgardi (prevent_destroy):");
ws.write("main.tf", ws.files["main.tf"].replace('identifier        = "trk"', 'identifier        = "trk-v2"'));
try { ws.plan(); } catch (e: any) { console.log(e.message.split("\n").slice(0, 5).join("\n")); }
```

```text
1) autoscaler tag'ni o'zgartirdi (ignore_changes = [tags]):
  # aws_instance.app has changed
No changes. Your infrastructure matches the configuration.

2) security group nomi o'zgardi (create_before_destroy):
  # aws_instance.app has changed
  # aws_security_group.web must be replaced
Plan: 1 to add, 0 to change, 1 to destroy.
aws_security_group.web: Creating...
aws_security_group.web: Creation complete after 3s [id=sg-af9bf739cd3878247]
aws_security_group.web (deposed object c9e5cd75): Destroying... [id=sg-00fb86738b42c8354]
aws_security_group.web: Destruction complete after 2s

3) baza identifikatori o'zgardi (prevent_destroy):
Error: Instance cannot be destroyed

  on main.tf line 17:
  17: resource "aws_db_instance" "db" {
```

Birinchi qadamda avtoskeyler tegni o'zgartirdi: plan "has changed" deb drift'ni ko'rsatadi, lekin `ignore_changes` tufayli o'zgarish rejalashtirilmaydi (`No changes`). Ikkinchi qadamda security group nomi o'zgardi: `+/-` belgisi "avval yaratish, keyin o'chirish" ni bildiradi, apply jurnalida esa yangi obyekt yaratilgandan keyingina eski (`deposed object`) o'chiriladi. Uchinchi qadamda baza identifikatori o'zgardi va plan `prevent_destroy` sababli xato bilan to'xtadi, hech narsa o'chmadi. Real Terraform'da `terraform_data.db` resursida `lifecycle { prevent_destroy = true }` bo'lsa, `terraform destroy` shunday xato beradi:

```bash
terraform destroy -auto-approve
```

```text
Error: Instance cannot be destroyed

  on main.tf line 1:
   1: resource "terraform_data" "db" {

Resource terraform_data.db has lifecycle.prevent_destroy set, but the plan
calls for this resource to be destroyed. ...
```

`lifecycle` ichida o'zgaruvchi ishlatib ko'rsak (`prevent_destroy = var.protect`), real Terraform `Error: Variables not allowed` va `Variables may not be used here.` xatolarini beradi.

### import va state buyruqlari

Bucket qo'lda yaratilgan. Avval import'siz urinamiz, keyin `import` bloki bilan:

```ops run
const cloud = new ops.tf.Cloud({ seed: 7 });
const id = cloud.add("aws_s3_bucket", { bucket: "trk-exports" });
const cfg = `resource "aws_s3_bucket" "exports" {
  bucket = "trk-exports"
}
`;
const ws = ops.tf.workspace({ files: { "main.tf": cfg }, cloud });
console.log("1) import'siz apply (bucket bor, state'da yo'q):");
console.log(ws.plan().text.split("\n").filter((l: string) => /^Plan:/.test(l)).join(""));
cloud.failNext("aws_s3_bucket", "BucketAlreadyOwnedByYou: bucket already exists and is owned by you", "create");
console.log(ws.apply().errors[0].split("\n").slice(0, 1).join(""));
console.log("\n2) import block:");
ws.write("import.tf", `import {\n  to = aws_s3_bucket.exports\n  id = "${id}"\n}\n`);
const p = ws.plan();
console.log(p.text.split("\n").filter((l: string) => /^  # |^Plan:/.test(l)).join("\n"));
const a = ws.apply(p);
console.log(a.log.filter((l: string) => /Import/.test(l)).join("\n"));
console.log(a.text.split("\n").filter((l: string) => /^Apply complete/.test(l)).join(""));
console.log(ws.stateList());
console.log("\n3) state mv va state rm:");
console.log(ws.stateMv("aws_s3_bucket.exports", "aws_s3_bucket.export_files").trim());
console.log(ws.stateRm("aws_s3_bucket.export_files").trim());
console.log(ws.stateList().length + " resurs state'da, bulutda: " + cloud.list().length);
```

```text
1) import'siz apply (bucket bor, state'da yo'q):
Plan: 1 to add, 0 to change, 0 to destroy.
Error: BucketAlreadyOwnedByYou: bucket already exists and is owned by you

2) import block:
  # aws_s3_bucket.exports will be imported
Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.
aws_s3_bucket.exports: Importing... [id=trk-exports]
aws_s3_bucket.exports: Import complete [id=trk-exports]
Apply complete! Resources: 1 imported, 0 added, 0 changed, 0 destroyed.
[
  "aws_s3_bucket.exports"
]

3) state mv va state rm:
Move "aws_s3_bucket.exports" to "aws_s3_bucket.export_files"
Successfully moved 1 object(s).
Removed aws_s3_bucket.export_files
Successfully removed 1 resource instance(s).
0 resurs state'da, bulutda: 1
```

Import'siz plan bitta yaratishni rejalashtiradi, lekin bulut "bucket sizga tegishli va mavjud" deb rad etadi (modelda bu xatoni `failNext` bilan chaqirdik: model mavjud obyekt ustiga yozmaydi, balki real bulut xatosini taqlid qiladi). `import` bloki bilan plan `1 to import` deydi va apply obyektni state'ga qo'shadi, hech narsa yaratilmaydi. Real Terraform'da `terraform_data` bilan import bloki va config generatsiyasi quyidagicha ko'rinadi:

```bash
terraform plan -generate-config-out=generated.tf
```

```text
  # terraform_data.legacy will be imported
  # (config will be generated)
    resource "terraform_data" "legacy" {
        id = "7b62d97f-4dce-3ffc-9252-84085fff6ce9"
    }

Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.

Warning: Config generation is experimental
...
```

Generatsiya qilingan fayl `input = null` va `triggers_replace = null` yozadi: uni qo'lda ko'rib chiqish shart. `terraform state mv terraform_data.legacy terraform_data.cache` real chiqishda `Successfully moved 1 object(s).`, `terraform state rm` esa `Successfully removed 1 resource instance(s).` beradi. Konfiguratsiyadan resursni o'chirib, obyektni qoldirish uchun `removed` bloki `destroy = false` bilan real Terraform'da quyidagi planni beradi:

```hcl
removed {
  from = terraform_data.cache
  lifecycle {
    destroy = false
  }
}
```

```bash
terraform plan
```

```text
 # terraform_data.cache will no longer be managed by Terraform, but will not be destroyed
 # (destroy = false is set in the configuration)
...
Plan: 0 to add, 0 to change, 0 to destroy.
```

`removed` bloki laboratoriya modelida qo'llab-quvvatlanmaydi, shuning uchun u faqat real asbob chiqishi bilan ko'rsatildi.

### Mashq: count va for_each churn'i

Ro'yxat o'zgarganda nechta instance yaratilishi va o'chirilishini hisoblaydigan funksiya yozing. `count` rejimida identifikator indeks, `for_each` rejimida qiymatning o'zi. Qiymat o'zgargan instance almashtiriladi (1 create va 1 destroy). Starter ikkala rejimni bir xil hisoblaydi.

```ops run
type Churn = { create: number; destroy: number };

// Ro'yxat o'zgarganda nechta instance yaratiladi va nechta o'chiriladi?
// count: instance identifikatori indeks; for_each: kalit (qiymatning o'zi).
// Qiymat o'zgarsa instance almashtiriladi (replace = 1 create + 1 destroy).
function churn(before: string[], after: string[], mode: "count" | "for_each"): Churn {
  // TODO: count rejimida indeks bo'yicha, for_each rejimida qiymat bo'yicha solishtiring
  const b = new Set(before);
  const a = new Set(after);
  return {
    create: after.filter((x) => !b.has(x)).length,
    destroy: before.filter((x) => !a.has(x)).length,
  };
}

const old = ["ingest", "worker", "dashboard"];
console.log("count, birinchisi o'chdi:", churn(old, old.slice(1), "count"));
console.log("for_each, birinchisi o'chdi:", churn(old, old.slice(1), "for_each"));
```

```ops test
check("count: birinchi element o'chsa ikkitasi almashadi, oxirgisi o'chadi", () => {
  const r = churn(["a", "b", "c"], ["b", "c"], "count");
  return r.create === 2 && r.destroy === 3;
});
check("for_each: birinchi element o'chsa faqat o'sha o'chadi", () => {
  const r = churn(["a", "b", "c"], ["b", "c"], "for_each");
  return r.create === 0 && r.destroy === 1;
});
check("count: oxiriga qo'shish faqat yangisini yaratadi", () => {
  const r = churn(["a", "b"], ["a", "b", "c"], "count");
  return r.create === 1 && r.destroy === 0;
});
check("count: ikki element o'rnini almashtirsa ikkalasi almashtiriladi", () => {
  const r = churn(["a", "b", "c"], ["b", "a", "c"], "count");
  return r.create === 2 && r.destroy === 2;
});
check("for_each: tartib o'zgarishi hech narsa qilmaydi", () => {
  const r = churn(["a", "b", "c"], ["c", "b", "a"], "for_each");
  return r.create === 0 && r.destroy === 0;
});
check("count: laboratoriyadagi terraform plan bilan mos (tasodifiy ro'yxat)", () => {
  const rnd = ops.prng(5);
  const pool = ["ingest", "worker", "dashboard", "cron", "billing", "export", "auth", "geo"];
  const pick = () => pool.filter(() => rnd() < 0.6);
  const before = pick().length ? pick() : ["ingest"];
  const after = before.slice(1).concat(rnd() < 0.5 ? ["geo-" + before.length] : []);
  const cfg = `variable "names" {\n  type = list(string)\n}\n\nresource "terraform_data" "svc" {\n  count            = length(var.names)\n  triggers_replace = var.names[count.index]\n}\n`;
  const ws = ops.tf.workspace({ files: { "main.tf": cfg }, vars: { names: before } });
  ws.apply();
  ws.setVar("names", after);
  const s = ws.plan().summary;
  const r = churn(before, after, "count");
  return s.add === r.create && s.destroy === r.destroy;
});
```

## Qachon qo'llamaslik kerak

- **Hamma narsaga `for_each`.** Bir xil, almashtiriladigan nusxalar uchun (3 ta bir xil worker) `count` sodda va yetarli. Murakkab kalit tuzish keraksiz.
- **`prevent_destroy` ni yagona himoya deb hisoblash.** Konfiguratsiyadan resurs bloki olib tashlansa, himoya ham ketadi. Qo'shimcha qatlam: bulutdagi himoya (deletion protection), state backend'ida versiyalash, alohida review.
- **`ignore_changes = all`.** Resurs konfiguratsiyaga bo'ysunmay qoladi: kod bilan haqiqat orasidagi bog'liqlik uziladi. Faqat aniq atributlarni sanang.
- **`moved` o'rniga `state mv` ni odat qilish.** Buyruq bir marta, bitta state'da ishlaydi, boshqa muhitlar eskicha qoladi va hech kim ko'rib chiqmaydi. `moved` bloki esa har state'da avtomatik ko'chadi. `state mv` favqulodda tuzatish uchun.
- **Import qilib, konfiguratsiyani tekshirmaslik.** Generatsiya qilingan kod har bir atributni qattiq yozadi va ko'pincha keraksiz default'larni olib keladi. Import'dan keyin `plan` ni `No changes` ga olib kelmaguncha ish tugamagan.
- **Teglar uchun `ignore_changes`, agar teglarni siz o'zingiz ham o'zgartirsangiz.** Kodda o'zgartirilgan teg mavjud instance'ga yetib bormaydi.

## Production'da

- **Plan'ni o'qing, faqat summary'ni emas.** `Plan: N to add, M to destroy` da kutilmagan `destroy` yoki `must be replaced` bo'lsa, sabab satrlarini (`# (because ...)`) o'qing: ular nima uchun almashtirish bo'layotganini aytadi. `terraform show -json` bilan CI'da `delete` va `replace` actionlarini sanash mumkin (92-darsda policy tekshiruvi sifatida).
- **Refactoring PR'ida faqat `moved` bloklari bo'lsin, plan natijasi esa "0 to add, 0 to change, 0 to destroy".** Agar plan hech narsani yaratmasa va o'chirmasa, refactoring xavfsiz.
- **Himoya kerak resurslar:** bazalar, bucket'lar, state bucket'ning o'zi: `prevent_destroy`, bulut tomonidagi himoya va alohida backup.
- **`count` ro'yxatini o'zgartirishdan oldin** `terraform plan` ni ishga tushiring va siljish bor-yo'qligini ko'ring. Ro'yxatda tartib muhim bo'lsa, `for_each` ga o'tishni `moved` bloklari bilan qiling.
- **Import ro'yxati:** `import` bloklari bajarilgandan keyin konfiguratsiyadan olib tashlanishi mumkin (ular state'ga bir marta yozadi), lekin ko'p jamoa ularni tarix uchun qoldiradi.

## Xulosa

- Terraform resurs bilan state'ni manzil bo'yicha juftlaydi: manzil o'zgarsa obyekt "yo'qoldi" va "yangisi kerak" deb hisoblanadi.
- `count` bilan kimlik indeks, shuning uchun ro'yxat boshidan element olib tashlash siljitish va ortiqcha almashtirishlar keltiradi. `for_each` bilan kimlik kalit, o'zgarish faqat shu kalitga ta'sir qiladi.
- `lifecycle` plan qarorini o'zgartiradi (`prevent_destroy`, `create_before_destroy`, `ignore_changes`, `replace_triggered_by`), lekin argumentlari faqat literal qiymat bo'lishi mumkin.
- `moved` bloki obyektni o'chirmasdan manzilini o'zgartiradi, `import` bloki mavjud obyektni state'ga oladi, `removed` bloki obyektni o'chirmasdan state'dan chiqaradi. Uchalasi ham konfiguratsiyada yoziladi va plan'da ko'rinadi.
- `terraform state mv` va `state rm` bevosita state'ni o'zgartiradi va izsiz qoladi: favqulodda hollarda ishlating.
- Refactoring'ning to'g'riligi mezoni: plan natijasi `0 to add, 0 to change, 0 to destroy`.
