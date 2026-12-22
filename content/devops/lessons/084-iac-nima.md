---
n: 84
slug: iac-nima
title: "IaC nima: deklarativ va imperativ, idempotency"
summary: "Infratuzilmani qo'lda (konsol, wiki'dagi qadamlar ro'yxati) yig'ishning narxi: snowflake server, tavsiflanmagan o'zgarishlar, takrorlab bo'lmaydigan jarayon. Infrastructure as Code g'oyasi, imperativ va deklarativ yondashuv, idempotency (f(f(x)) = f(x)) va uni skriptda qo'lda ta'minlash, desired state, haqiqiy holat va drift, mutable va immutable infratuzilma. Real bash skriptlar uch xil yozilib uch marta ishga tushiriladi, real Terraform 1.17 bilan terraform_data apply ketma-ket takrorlanadi; laboratoriyada skript ikki instance yaratadi, apply esa bittasini saqlaydi. Mashqda deklarativ vositaning yadrosi (desired va actual solishtirib create, update, delete topish) yoziladi."
duration: 50
sources:
  - id: iac-book
    note: "1-2-boblar: infratuzilmani kod sifatida boshqarish tamoyillari (qayta yaratish osonligi, snowflake'dan qochish, bir xil jarayonni takrorlash)"
  - id: tf-intro
    note: "Terraform deklarativ HCL konfiguratsiyasi va Write, Plan, Apply ish oqimi"
  - id: immutable-server
    note: "Immutable server: o'rnatilgan serverni o'zgartirmay, yangi image'dan yangisini yaratish"
quiz:
  - q: "Wiki'dagi o'rnatish skripti `mkdir data` va `echo \"queue=telemetry\" >> data/app.conf` dan iborat. Uni ketma-ket uch marta ishga tushirdingiz: ikkinchi va uchinchi marta `mkdir` xato berdi, lekin `app.conf` da uchta bir xil qator paydo bo'ldi. Muammoning ildizi nimada?"
    options:
      - "Bash `echo` buyrug'i qayta ishga tushirishda faylga qatorni ikki martadan yozib qo'yadi"
      - "Skript sekin ishlaydi, shuning uchun ketma-ket ishga tushirishlar bir-biriga to'qnashadi"
      - "Skript joriy holatni tekshirmasdan qadamlarni takrorlayveradi, ya'ni u idempotent emas"
      - "`mkdir` o'rniga `touch` yozilmagani uchun skript katalog xatosidan keyin qayta yozadi"
    answer: 2
    explain: "Idempotent amalda f(f(x)) = f(x): takror ishga tushirish natijani o'zgartirmaydi. Bu skript har ishga tushganda `>>` bilan qator qo'shadi, katalog bor-yo'qligini tekshirmaydi. Tuzatish: `mkdir -p` va qator bor-yo'qligini tekshirib yozish (yoki holatni tavsiflovchi vosita). Tezlik va `echo` ning o'zi sabab emas."
  - q: "Konfiguratsiyada `aws_instance.ingest` bitta, state'da ham shu instance bor, haqiqiy bulutda ham mavjud. `terraform apply` ketma-ket ikki marta ishga tushsa nima bo'ladi?"
    options:
      - "Ikkala safar ham \"No changes\": kerakli va haqiqiy holat o'rtasida farq topilmaydi"
      - "Ikkinchi apply yana bitta instance yaratadi, chunki apply bloklarni bajaradi"
      - "Ikkinchi apply instance'ni o'chirib, konfiguratsiyadan qaytadan yaratadi"
      - "Ikkinchi apply xato beradi, chunki bunday resurs bulutda allaqachon mavjud"
    answer: 0
    explain: "Deklarativ vosita buyruqni emas, kerakli holatni bajaradi: config, state va haqiqiy holat solishtiriladi, farq bo'lmasa hech narsa qilinmaydi. Imperativ skript `create instance` ni har safar yangi instance bilan tugatadi (laboratoriyada ko'rdik)."
  - q: "Kimdir konsolda production instance'dan `Role = ingest` tag'ini o'chirdi. Konfiguratsiyada bu tag bor. `terraform plan` nima ko'rsatadi va `apply` nima qiladi?"
    options:
      - "\"No changes\": Terraform tag'larni metama'lumot deb bilib, solishtirmaydi"
      - "Plan xato beradi: state bilan bulut farq qilgani uchun state buzilgan sanaladi"
      - "Plan farqni ko'rsatib, apply konfiguratsiyani konsoldagi holatga moslaydi"
      - "Plan drift'ni ko'rsatadi, apply tag'ni konfiguratsiyadan qaytaradi"
    answer: 3
    explain: "Terraform kerakli holat manbai sifatida konfiguratsiyani oladi. Refresh haqiqiy holatni o'qiydi, farq `~ update in-place` bo'lib chiqadi va apply uni tuzatadi. Konsoldagi o'zgarish saqlanishi kerak bo'lsa, uni konfiguratsiyaga yozish kerak."
  - q: "`aws_instance` da faqat `ami` o'zgartirildi va plan `-/+ must be replaced` dedi, `instance_type` o'zgarganda esa `~ update in-place` edi. Nega?"
    options:
      - "Terraform har o'zgarish hajmini baholab, kattalarida ehtiyot uchun qayta yaratadi"
      - "Provider sxemasida ayrim atributlarni mavjud obyektda o'zgartirishning iloji bo'lmaydi"
      - "`ami` satr, `instance_type` esa ro'yxatdan tanlanadi, satr o'zgarsa qayta yaratiladi"
      - "Bu modeldagi cheklov: real bulutda har qanday atribut o'zgarishi joyida bajariladi"
    answer: 1
    explain: "Qaysi atributni joyida o'zgartirish mumkinligini provider belgilaydi (bulut API'si imkoniyati). Image almashtirib bo'lmaydigan atribut bo'lsa, yangi obyekt yaratilib eskisi o'chiriladi: mutable serverga SSH qilib yangilash o'rniga immutable yondashuv. Real AWS provider'da ham `ami` o'zgarishi instance'ni almashtiradi."
  - q: "Kechasi CI'da `terraform plan -detailed-exitcode` ishga tushadi va exit kod 2 bilan tugadi. Bu nimani anglatadi?"
    options:
      - "Plan muvaffaqiyatli va farq bor: drift yoki qo'llanmagan o'zgarish"
      - "Plan xato bilan tugadi: konfiguratsiya yoki provider'da muammo bor"
      - "Hamma narsa joyida: 2 kodi o'zgarishsiz muvaffaqiyatni bildiradi"
      - "State qulfi band bo'lgani uchun plan hisoblanmasdan to'xtab qoldi"
    answer: 0
    explain: "`-detailed-exitcode`: 0 - o'zgarish yo'q, 1 - xato, 2 - o'zgarishlar bor (real Terraform 1.17.3 da shu tartibda tekshirildi). Kechalik drift detection shu kodga tayanadi: 2 bo'lsa jamoaga xabar ketadi."
  - q: "Qaysi vazifa uchun Terraform kabi deklarativ vosita yomon tanlov?"
    options:
      - "Yangi region uchun VPC, subnet va security group'larni noldan yaratish"
      - "Staging va production'da bir xil tarmoq topologiyasini doimiy saqlash"
      - "Instance tipini code review orqali o'zgartirib, tarixini Git'da saqlash"
      - "Jadvaldagi 40 million qatorni bir marta yangi formatga o'tkazish"
    answer: 3
    explain: "Migratsiya holat emas, tartiblangan qadamlar ketma-ketligi (imperativ, bir martalik, qaytarib bo'lmaydi). Deklarativ vosita uzoq yashaydigan resurslarning kerakli holatini tavsiflashga mos. Migratsiyalar 41-darsda ko'rilgan."
task:
  title: "reconcile: kerakli va haqiqiy holatni solishtirish"
  prompt: |
    Deklarativ vositaning yadrosini yozing: `reconcile(desired, actual)` ikkala holatni (resurs nomi -> atributlar) solishtirib uchta ro'yxat qaytaradi: `create` (desired'da bor, actual'da yo'q), `update` (ikkalasida bor, lekin atributlari farq qiladi), `delete` (actual'da bor, desired'da yo'q). Har ro'yxat alifbo tartibida bo'lsin.

    Starter faqat `create` ni topadi. `update` va `delete` ni qo'shing. Atribut kalitlarining tartibi farq hisoblanmasligi kerak (`{a:1,b:2}` va `{b:2,a:1}` teng): `ops.canonical` dan foydalaning. Testlar idempotency'ni ham tekshiradi: natijani qo'llagandan keyin `reconcile` bo'sh natija berishi kerak.
  solutionNotes: |
    - Deklarativ vositada "nima qilish" kerakli va haqiqiy holat farqidan hisoblanadi. Foydalanuvchi qadam yozmaydi, shuning uchun takror ishga tushirish xavfsiz.
    - `JSON.stringify` kalit tartibiga bog'liq, shuning uchun `ops.canonical` (kalitlari tartiblangan JSON) bilan solishtiriladi. Real Terraform ham qiymatlarni tartibga emas, mazmunga qarab solishtiradi.
    - Idempotency xossasi: natijani qo'llab, qayta chaqirsangiz bo'sh natija chiqadi. Imperativ `create` buyrug'ida bunday kafolat yo'q.
    - Haqiqiy vositada bu yerga uchinchi manba (state) qo'shiladi: u nomlarni haqiqiy ID'larga bog'laydi va "biz yaratgan, endi config'da yo'q" resurslarni aniqlaydi (86-dars).
  checklist:
    - "Faqat actual'da bor resurslar delete ro'yxatiga tushadi"
    - "Atributlari farq qiladigan resurslar update ro'yxatiga tushadi, kalit tartibi hisobga olinmaydi"
    - "Uch ro'yxat ham alifbo tartibida"
    - "Natijani qo'llagandan keyin reconcile bo'sh natija beradi"
  lang: ts
  starter: |
    type Res = Record<string, Record<string, unknown>>;

    // Kerakli (desired) va haqiqiy (actual) holatni solishtiradi va nima qilish kerakligini qaytaradi.
    function reconcile(desired: Res, actual: Res): { create: string[]; update: string[]; delete: string[] } {
      const create: string[] = [];
      const update: string[] = [];
      const del: string[] = [];
      for (const name of Object.keys(desired)) {
        if (!(name in actual)) create.push(name);
        // TODO: atributlari farq qilsa update
      }
      // TODO: desired'da yo'q (ortiqcha) resurslar delete
      return { create: create.sort(), update: update.sort(), delete: del.sort() };
    }

    const desired: Res = {
      "queue.telemetry": { retentionDays: 7 },
      "db.main": { engine: "postgres", storageGb: 20 },
    };
    const actual: Res = {
      "db.main": { storageGb: 20, engine: "postgres" },
      "cache.old": { engine: "redis" },
    };
    console.log(JSON.stringify(reconcile(desired, actual)));
  solution: |
    type Res = Record<string, Record<string, unknown>>;

    // Kerakli (desired) va haqiqiy (actual) holatni solishtiradi va nima qilish kerakligini qaytaradi.
    function reconcile(desired: Res, actual: Res): { create: string[]; update: string[]; delete: string[] } {
      const create: string[] = [];
      const update: string[] = [];
      const del: string[] = [];
      for (const name of Object.keys(desired)) {
        if (!(name in actual)) create.push(name);
        else if (ops.canonical(desired[name]) !== ops.canonical(actual[name])) update.push(name);
      }
      for (const name of Object.keys(actual)) {
        if (!(name in desired)) del.push(name);
      }
      return { create: create.sort(), update: update.sort(), delete: del.sort() };
    }

    const desired: Res = {
      "queue.telemetry": { retentionDays: 7 },
      "db.main": { engine: "postgres", storageGb: 20 },
    };
    const actual: Res = {
      "db.main": { storageGb: 20, engine: "postgres" },
      "cache.old": { engine: "redis" },
    };
    console.log(JSON.stringify(reconcile(desired, actual)));
---

## Muammo

Telemetriya tizimi staging'da ishlaydi, production'da esa `ingest-api` ba'zan navbatga yoza olmaydi. Ikki muhitni solishtirib ko'rasiz: production'dagi PostgreSQL instance'da `max_connections` kattaroq. Bir yil oldin kimdir tungi incident paytida uni konsolda qo'lda oshirgan va hech qayerga yozmagan. Staging'ni yaratgan odam kompaniyadan ketgan, production'ni yaratgan odam esa "wiki'dagi 40 qadamni bajardim" deydi. Wiki'dagi ro'yxat esa ikki yil oldingi: undagi qadamlar bugungi konsolga mos kelmaydi.

Endi bu jamoaga yangi region kerak. Hech kim hamma narsani eslay olmaydi, shuning uchun ish uch kun ketadi va natija production'ga o'xshamaydi. Wiki ro'yxatini ikkinchi marta bajarsangiz yana yomonroq: "already exists" xatosi, yoki xatosiz tugab, ikkita bir xil instance qoldiradi.

Bu uch alohida muammo: (1) infratuzilma holati hech qayerda tavsiflanmagan, (2) o'zgarishlar kuzatilmaydi va ko'rib chiqilmaydi (kim, qachon, nega o'zgartirgan), (3) jarayonni takrorlab bo'lmaydi. Infrastructure as Code (IaC) shu uchalasiga javob beradi. Bu dars g'oyaning o'zini, ikki yondashuvni (imperativ va deklarativ) va ularni ajratib turadigan xossani, idempotency'ni, laboratoriyada va real asboblar bilan ko'rsatadi. Terraform'ning o'zi keyingi darsdan boshlanadi.

## Asosiy g'oya

### Infratuzilma kod sifatida

IaC infratuzilmani (tarmoq, serverlar, ma'lumotlar bazasi, navbat, DNS, ruxsatlar) konsolda bosib emas, matn fayllarida tavsiflashdir. Fayllar `git`'da turadi, pull request orqali ko'rib chiqiladi, CI'da tekshiriladi va vosita ularni bajaradi. Kief Morris'ning "Infrastructure as Code" kitobi shu yondashuvning tamoyillarini sanaydi: tizimni qayta yaratish oson bo'lishi, bir xil jarayonni takrorlay olish, har bir serverni "noyob" qilib qo'yadigan qo'lda o'zgarishlardan qochish. Oxirgisini snowflake server deyiladi: o'zgarishlar tarixi faqat uning o'zida, uni aynan qayta yaratib bo'lmaydi.

Amalda IaC uchta narsani beradi:

- **Takrorlanuvchanlik.** Yangi region yoki yangi staging bir xil kodni boshqa parametrlar bilan ishga tushirish bilan yaratiladi (88-darsda modullar va o'zgaruvchilar).
- **Tarix va review.** "Production bazasining hajmi 20 dan 100 GB'ga o'tdi" o'zgarishi commit va PR sifatida ko'rinadi: kim, qachon, nega. `git blame` va `git revert` infratuzilmaga ham ishlaydi.
- **Hujjat vazifasi.** Kod hozirgi haqiqatni tavsiflaydi, wiki esa eskiradi.

Terraform hujjatlari ish oqimini uch bosqich deb ataydi: Write (konfiguratsiyani yozish), Plan (nima o'zgarishini oldindan ko'rish), Apply (qo'llash). Plan bosqichi bu darsdagi asosiy farqni ko'rsatadi: vosita kerakli holatni haqiqiy holat bilan solishtirib, natijani sizga ko'rsatadi.

### Imperativ va deklarativ

Bir xil maqsadni ikki usulda tavsiflash mumkin.

| | Imperativ | Deklarativ |
|---|---|---|
| Nimani yozasiz | Qadamlar: "katalog yarat, qator qo'sh" | Natija: "katalogda shu qator bo'lsin" |
| Joriy holatni kim hisobga oladi | Siz (skriptga `if` yozasiz) | Vosita (solishtiradi va farqni bajaradi) |
| Takror ishga tushirish | Xavfli, agar siz himoya yozmagan bo'lsangiz | Xavfsiz: farq bo'lmasa hech narsa qilinmaydi |
| O'zgarishni ifodalash | Yangi skript: "eski qiymatdan yangisiga" | Konfiguratsiyadagi qiymatni o'zgartirasiz |
| Misollar | bash skript, `aws ec2 run-instances`, `kubectl create` | Terraform, CloudFormation, `kubectl apply` manifestlari |

`kubectl create` va `kubectl apply` farqini eslang (46-dars): birinchisi "obyekt yarat" buyrug'i, ikkinchisi "obyekt shunday bo'lsin" deklaratsiyasi. Terraform ham ikkinchisiga tegishli. Muhim nuqta: deklarativ vosita ham oxir-oqibat imperativ API chaqiruvlarini (`CreateInstance`, `ModifyInstanceAttribute`, `TerminateInstances`) bajaradi. Farq shundaki, bu chaqiruvlar ketma-ketligini odam emas, vosita kerakli va haqiqiy holat farqidan hisoblaydi.

### Idempotency

Idempotent amal matematik ta'rifda `f(f(x)) = f(x)`: bir marta qo'llash ham, ko'p marta qo'llash ham bir xil natija beradi. Infratuzilmada bu "skriptni qayta ishga tushirsam nima bo'ladi" savoliga javob. Idempotent bo'lmagan skript xavfsiz qayta ishga tushmaydi, demak yarim bajarilgan o'rnatishdan keyin tiklab bo'lmaydi: yo boshidan hamma narsani qo'lda tozalaysiz, yo qaysi qadam bajarilganini qo'lda aniqlaysiz.

Imperativ skriptni idempotent qilish mumkin, lekin har qadamga o'zingiz himoya yozasiz: `mkdir -p`, `grep -q ... || echo ...`, "instance shu nomda bormi" tekshiruvi. Deklarativ vositada idempotency dizayn darajasida bor: "kerakli holat" tushunchasining o'zi shuni talab qiladi, chunki natijani tavsiflasangiz, natija allaqachon bo'lsa qiladigan ish yo'q.

### Kerakli holat, haqiqiy holat va drift

Deklarativ IaC vositasi ikki holatni ajratadi:

- **Kerakli holat (desired state)**: konfiguratsiya fayllaridagi tavsif.
- **Haqiqiy holat (actual state)**: bulutda hozir mavjud narsa.

Ularning orasidagi farq vosita bajaradigan ishni belgilaydi. Farqning ikki manbai bor: konfiguratsiyani o'zgartirdingiz (rejalashtirilgan o'zgarish) yoki haqiqiy tizim siz bilmagan holda o'zgardi (konsolda qo'lda tahrir, avtomatik skript, boshqa jamoa). Ikkinchisi drift deyiladi. Drift'ni vosita ushlay oladi, lekin faqat siz so'raganda (`plan`), uzluksiz emas.

Shu yerda Kubernetes bilan farq bor (43-dars): Kubernetes controller'lari kerakli holatni uzluksiz kuzatib, drift'ni o'zlari tuzatadi (reconciliation loop). Terraform esa siz `plan` yoki `apply` ishga tushirganingizda bir marta solishtiradi va tugaydi. Terraform'da drift'ni ushlash uchun kechalik CI vazifasi kerak bo'ladi (pastda).

```mermaid
flowchart LR
    C["Konfiguratsiya (.tf fayllar, git)"] -->|kerakli holat| D{"Vosita: solishtirish"}
    S["State (qaysi resurs qaysi ID)"] --> D
    A["Haqiqiy bulut (API)"] -->|refresh| D
    D -->|farq| P["Plan: create, update, delete"]
    P -->|apply| A
```

Diagrammada uchinchi manba ham bor: state. Nega bulutning o'ziga qarab bo'lmaydi? Chunki bulut sizning konfiguratsiyangizdagi `aws_instance.ingest` qaysi instance ekanini bilmaydi. State shu bog'lanishni saqlaydi. U 86-darsning mavzusi.

### Mutable va immutable infratuzilma

Serverni yangilashning ikki yo'li bor. Mutable yondashuvda mavjud serverga kirib paketni yangilaysiz, konfiguratsiyani tahrir qilasiz. Har yangilanish serverni boshqalaridan ozgina farq qiladigan qiladi. Immutable yondashuvda (Kief Morris'ning "ImmutableServer" maqolasi) server o'rnatilgandan keyin o'zgartirilmaydi: o'zgarish kerak bo'lsa, yangi image'dan yangi server yaratiladi, trafik unga o'tadi va eski o'chiriladi. Konteynerlarni bilasiz (9-dars): image o'zgarmaydi, o'zgarish uchun yangi image va yangi konteyner chiqadi. Bu yerda ham xuddi shu g'oya.

Terraform resurs darajasida shuni bajaradi: provider sxemasi qaysi atributni mavjud obyektda o'zgartirish mumkinligini belgilaydi. O'zgartirib bo'lmaydigan atribut (masalan instance'ning `ami`) o'zgarsa, plan "must be replaced" ko'rsatadi va eskisini o'chirib yangisini yaratadi. Bu mexanizm 87-darsda to'liq ko'riladi.

## Chuqurroq: deklarativ vositaning ichi

### Solishtirish algoritmi

Har deklarativ IaC vositasining yadrosi bir algoritm. Mashqda uni o'zingiz yozasiz:

1. Kerakli holatdagi har resurs uchun: haqiqiy holatda yo'q bo'lsa `create`; bor bo'lsa atributlarni solishtiring, farq bo'lsa `update`.
2. Haqiqiy holatdagi har resurs uchun: kerakli holatda yo'q bo'lsa `delete`.
3. Natijani bajaring. Bajargandan keyin 1-2 qadamlarni qayta ishga tushirsangiz, bo'sh natija chiqishi kerak. Bu idempotency'ning testi.

Real vositada ikki murakkablik qo'shiladi. Birinchisi, resurslar bir-biriga bog'liq: subnet'ni VPC'dan oldin yaratib bo'lmaydi, shuning uchun bajarish tartibi graf bilan aniqlanadi (87-dars). Ikkinchisi, ba'zi atributlar yaratilgandan keyingina ma'lum bo'ladi (ID, IP, ARN): ular plan'da `(known after apply)` deb ko'rinadi.

### Deklarativ ham "mantiq" yozishga imkon beradi

Deklarativ til qadamlar yozishga imkon bermaydi, lekin ifodalar bor: shartlar (`var.env == "prod" ? 4 : 1`), tsikllar (`count`, `for_each`), funksiyalar (`cidrsubnet`). Bular hamon natijani tavsiflaydi: "prod'da 4 ta replika bo'lsin". Qaysi tartibda yaratish kerakligini vosita o'zi hal qiladi.

### Imperativ chiqish eshigi

Ba'zi ishlarni deklarativ ifodalab bo'lmaydi: yaratilgandan keyin skript ishga tushirish, bir martalik tayyorlash. Terraform buning uchun provisioner'larni (`local-exec`) beradi, lekin hujjatlari ularni oxirgi chora deb ataydi. Sabab idempotency: provisioner resurs yaratilganda ishlaydi, uning natijasi plan'da ko'rinmaydi va Terraform uni qayta bajarilganda holat bilan solishtira olmaydi. Bunday ishni image ichiga (Packer, cloud-init, 90-dars) yoki alohida konfiguratsiya boshqaruv vositasiga (Ansible, 90-dars) ko'chirish toza.

### IaC qatlamlari

IaC bitta vosita emas, bir necha qatlam:

| Qatlam | Vazifa | Misol |
|---|---|---|
| Provisioning | Bulut resurslarini yaratish: tarmoq, VM, baza | Terraform, OpenTofu, CloudFormation |
| Image yig'ish | Server yoki konteyner image'ini tayyorlash | Dockerfile (17-dars), Packer |
| Configuration management | Mavjud serverni sozlash | Ansible, cloud-init (90-dars) |
| Workload manifest | Klaster ichidagi dastur | Kubernetes manifestlari, Helm, Kustomize (77-78-darslar) |

Bu moduldagi asosiy mavzu birinchi qatlam. Qatlamlarni aralashtirmang: bulut baza instance'ini Terraform yaratsin, uning ichidagi `ingest-api` Deployment'ini Helm yoki GitOps (80-dars) boshqarsin.

## Misol: skript uch xil va apply uch marta

Avval real asboblar. Uchta bash skript bir xil maqsadni bajaradi: `data/app.conf` faylida `queue=telemetry` qatori bo'lsin.

```bash
cat v1.sh v2.sh v3.sh
```

```text
mkdir data
echo "queue=telemetry" >> data/app.conf
mkdir -p data
echo "queue=telemetry" >> data/app.conf
mkdir -p data
grep -qx "queue=telemetry" data/app.conf 2>/dev/null || echo "queue=telemetry" >> data/app.conf
```

Har birini ketma-ket uch marta ishga tushiramiz va qator sonini sanaymiz:

```bash
for v in v1 v2 v3; do
  rm -rf data; echo "== $v"
  for i in 1 2 3; do bash $v.sh; done
  echo "app.conf: $(wc -l < data/app.conf) qator"
done
```

```text
== v1
mkdir: cannot create directory 'data': File exists
mkdir: cannot create directory 'data': File exists
app.conf: 3 qator
== v2
app.conf: 3 qator
== v3
app.conf: 1 qator
```

`v1` ikkinchi va uchinchi marta xato chiqaradi, lekin baribir qator qo'shadi (skriptda `set -e` yo'q, `mkdir` xatosidan keyin ham `echo` ishlaydi). `v2` xatosiz tugaydi, lekin qatorlar to'planadi: bu eng xavfli ko'rinish, chunki hech narsa qizil emas. Faqat `v3` idempotent, chunki u natijani (qator bor) tekshiradi. Endi xuddi shu maqsad Terraform'da. Konfiguratsiya (`terraform_data` Terraform ichiga o'rnatilgan resurs, provider yuklab olish kerak emas):

```hcl
resource "terraform_data" "queue" {
  input = {
    name      = "telemetry"
    retention = 7
  }
}
```

```bash
for i in 1 2 3; do terraform apply -auto-approve -no-color | grep -E "^(No changes|Apply complete)"; done
```

```text
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
No changes. Your infrastructure matches the configuration.
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
No changes. Your infrastructure matches the configuration.
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
```

Birinchi apply resursni yaratdi (1 added). Keyingi ikkitasi "No changes": Terraform kerakli holatni haqiqiy holat bilan solishtirdi va farq topmadi. Skriptda biz himoyani qo'lda yozdik, bu yerda u vositaning o'zida. Qiymatni `retention = 14` ga o'zgartirsak, Terraform faqat shu atributni yangilaydi (`~ update in-place`, `Resources: 0 added, 1 changed, 0 destroyed`), keyingi apply esa yana "No changes".

Drift'ni ushlash uchun CI'da `terraform plan -detailed-exitcode` ishlatiladi. Real Terraform 1.17.3 da: o'zgarish yo'q bo'lsa exit kod 0, konfiguratsiya o'zgargan bo'lsa 2, konfiguratsiya sintaksis xatosi bo'lsa 1. Bu tartib ketma-ket uchta holatni sinab olingan.

Endi laboratoriya. U haqiqiy Terraform emas, o'quv modeli: provider'lar AWS'ga o'xshash soxta sxemalar (`aws_instance`, `aws_s3_bucket`), bulut esa xotirada. Plan matni va chiqish formatlari real Terraform 1.17 bilan solishtirilgan. Birinchi blok imperativ "instance yarat" funksiyasini ikki marta chaqiradi va deklarativ konfiguratsiyani ikki marta apply qiladi:

```ops run
const imp = new ops.tf.Cloud({ seed: 4 });
// Imperativ: "instance yarat" buyrug'i (aws ec2 run-instances kabi)
const createIngestNode = () => imp.add("aws_instance", { ami: "ami-1", instance_type: "t3.micro" });
createIngestNode();
createIngestNode();
console.log("imperativ, skript 2 marta:", imp.list().length, "ta instance");

const decl = new ops.tf.Cloud({ seed: 4 });
const ws = ops.tf.workspace({ cloud: decl, files: { "main.tf": `resource "aws_instance" "ingest" {
  ami           = "ami-1"
  instance_type = "t3.micro"
}
` } });
ws.apply();
const second = ws.apply();
console.log("deklarativ, apply 2 marta:", decl.list().length, "ta instance");
console.log(second.text.trim().split("\n").pop());
```

```text
imperativ, skript 2 marta: 2 ta instance
deklarativ, apply 2 marta: 1 ta instance
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
```

Imperativ skript ikki marta ishga tushganda ikkita instance qoldirdi: ikkinchisi hech kim bilmaydigan, lekin pul to'lanadigan nusxa. Deklarativ konfiguratsiya ikkinchi apply'da hech narsa qilmadi. Keyingi blok drift va "o'zgartirib bo'lmaydigan" atributni ko'rsatadi: avval konsolda tag o'chiriladi (`modify` shuni modellaydi), keyin `ami` o'zgartiriladi.

```ops run
const cloud = new ops.tf.Cloud({ seed: 4 });
const hcl = (ami: string, type: string) => `resource "aws_instance" "ingest" {
  ami           = "${ami}"
  instance_type = "${type}"
  tags          = { Role = "ingest" }
}
`;
const ws = ops.tf.workspace({ cloud, files: { "main.tf": hcl("ami-1", "t3.micro") } });
ws.apply();
const pick = (t: string) => t.split("\n").filter((l) => /^\s*# aws.*(changed|will be|must be)|forces replacement|^Plan:/.test(l)).join("\n");

cloud.modify("aws_instance.ingest", { tags: {} });
console.log("1) konsolda tag o'chirildi:");
console.log(pick(ws.plan().text));
ws.apply();
console.log("2) apply'dan keyin:", ws.plan().text.split("\n")[2]);

ws.write("main.tf", hcl("ami-1", "t3.small"));
console.log("3) instance_type o'zgardi:");
console.log(pick(ws.plan().text));

ws.write("main.tf", hcl("ami-2", "t3.micro"));
console.log("4) ami o'zgardi:");
console.log(pick(ws.plan().text));
```

```text
1) konsolda tag o'chirildi:
  # aws_instance.ingest has changed
  # aws_instance.ingest will be updated in-place
Plan: 0 to add, 1 to change, 0 to destroy.
2) apply'dan keyin: No changes. Your infrastructure matches the configuration.
3) instance_type o'zgardi:
  # aws_instance.ingest will be updated in-place
Plan: 0 to add, 1 to change, 0 to destroy.
4) ami o'zgardi:
  # aws_instance.ingest must be replaced
      ~ ami                         = "ami-1" -> "ami-2" # forces replacement
Plan: 1 to add, 0 to change, 1 to destroy.
```

Birinchi natija: Terraform tashqi o'zgarishni (drift) ko'rsatdi va rejada uni qaytarishni taklif qildi. Ikkinchi: apply'dan keyin plan toza. Uchinchi: `instance_type` joyida yangilanadi (`~`, modelda). To'rtinchi: `ami` o'zgarishi `forces replacement` bo'lib, instance almashtiriladi (`-/+`): eskisi o'chirilib yangisi yaratiladi. Almashtirish tartibini va nega ba'zan `+/-` ekanini 87-darsda ko'ramiz.

### Mashq: reconcile

Deklarativ vositaning yadrosini yozing: kerakli va haqiqiy holatni solishtirib, `create`, `update` va `delete` ro'yxatlarini toping. Starter faqat `create` ni topadi.

```ops run
type Res = Record<string, Record<string, unknown>>;

// Kerakli (desired) va haqiqiy (actual) holatni solishtiradi va nima qilish kerakligini qaytaradi.
function reconcile(desired: Res, actual: Res): { create: string[]; update: string[]; delete: string[] } {
  const create: string[] = [];
  const update: string[] = [];
  const del: string[] = [];
  for (const name of Object.keys(desired)) {
    if (!(name in actual)) create.push(name);
    // TODO: atributlari farq qilsa update
  }
  // TODO: desired'da yo'q (ortiqcha) resurslar delete
  return { create: create.sort(), update: update.sort(), delete: del.sort() };
}

const desired: Res = {
  "queue.telemetry": { retentionDays: 7 },
  "db.main": { engine: "postgres", storageGb: 20 },
};
const actual: Res = {
  "db.main": { storageGb: 20, engine: "postgres" },
  "cache.old": { engine: "redis" },
};
console.log(JSON.stringify(reconcile(desired, actual)));
```

```ops test
const want = { "api.ingest": { image: "ingest:v2", replicas: 3 }, "api.worker": { image: "worker:v2", replicas: 2 } };
check("bo'sh holatda hamma resurs create bo'ladi", () => JSON.stringify(reconcile(want, {})) === JSON.stringify({ create: ["api.ingest", "api.worker"], update: [], delete: [] }));
check("holat mos bo'lsa hech narsa qilinmaydi (idempotent)", () => {
  const r = reconcile(want, JSON.parse(JSON.stringify(want)));
  return r.create.length + r.update.length + r.delete.length === 0;
});
check("atribut qiymati o'zgarsa update", () => {
  const actual = { "api.ingest": { image: "ingest:v1", replicas: 3 }, "api.worker": { image: "worker:v2", replicas: 2 } };
  return JSON.stringify(reconcile(want, actual)) === JSON.stringify({ create: [], update: ["api.ingest"], delete: [] });
});
check("desired'da yo'q resurs delete bo'ladi", () => {
  const actual = { ...want, "api.legacy": { image: "legacy:v9", replicas: 1 } };
  return JSON.stringify(reconcile(want, actual).delete) === JSON.stringify(["api.legacy"]);
});
check("atribut kalitlari tartibi farq hisoblanmaydi", () => {
  const actual = { "api.ingest": { replicas: 3, image: "ingest:v2" }, "api.worker": { replicas: 2, image: "worker:v2" } };
  return reconcile(want, actual).update.length === 0;
});
check("bitta chaqiruvda create, update va delete birga, tartiblangan", () => {
  const actual = { "api.worker": { image: "worker:v1", replicas: 2 }, "a.old": {}, "z.old": {} };
  return JSON.stringify(reconcile(want, actual)) === JSON.stringify({ create: ["api.ingest"], update: ["api.worker"], delete: ["a.old", "z.old"] });
});
check("reconcile natijasini qo'llagandan keyin ikkinchi chaqiruv bo'sh", () => {
  let actual: Record<string, Record<string, unknown>> = { "api.worker": { image: "worker:v1", replicas: 2 }, "api.old": {} };
  const r = reconcile(want, actual);
  for (const n of [...r.create, ...r.update]) actual[n] = JSON.parse(JSON.stringify((want as any)[n]));
  for (const n of r.delete) delete actual[n];
  const again = reconcile(want, actual);
  return again.create.length + again.update.length + again.delete.length === 0;
});
```

## Qachon qo'llamaslik kerak

- **Bir martalik tadqiqot.** Yangi xizmatni sinab ko'rayotgan bo'lsangiz, konsolda bosish tezroq. Faqat sinov tugagach, saqlab qolinadigan narsani kodga ko'chiring va qolganini o'chiring.
- **Bir martalik ma'lumot o'zgarishlari.** Jadvalni yangi formatga o'tkazish holat emas, qadamlar ketma-ketligi. Migratsiya vositasi (41-dars) yoki skript to'g'ri tanlov.
- **Dastur deploy'i.** Kubernetes Deployment'ning image tegini har release'da Terraform orqali o'zgartirish ishlaydi, lekin sekin va state bilan ortiqcha bog'laydi. Bulutning o'zi (VPC, klaster, baza) Terraform'da, ichidagi dastur Helm yoki GitOps'da bo'lgani yaxshi.
- **Stateful resurslarni beparvo almashtirish.** Deklarativlik xavfsizlikni kafolatlamaydi. Plan'da baza `must be replaced` bo'lsa, ma'lumotlar yo'qoladi. Kodni to'g'ri yozish yetarli emas: plan'ni o'qish kerak (87-dars).
- **Hamma narsani kodga solish.** Kamdan-kam o'zgaradigan va tiklash oson narsalar uchun (bir martalik DNS yozuvi) IaC xarajati foydadan ko'p bo'lishi mumkin. Mezon: bu narsani yo'qotsangiz, kod bilan qayta yaratish qutqaradimi.
- **Noto'g'ri tasavvur: "kod bor, demak konsol o'zgarishlari yo'q".** Konsolga yozish ruxsati bor ekan, drift paydo bo'ladi. IaC jarayon, texnologiya emas.

## Production'da

IaC joriy qilingan jamoada tekshiriladigan narsalar:

- **Konsoldagi o'zgarishlar.** Production'da odamlarga bulut konsoliga faqat o'qish ruxsati bering, yozishni CI'dagi rolga qoldiring. Drift manbaini yopmasdan uni ushlab bo'lmaydi.
- **Kechalik drift tekshiruvi.** CI'da `terraform plan -detailed-exitcode` jadval bo'yicha ishlaydi, exit kod 2 bo'lsa jamoaga xabar boradi. Uning natijasini metrika qiling: har haftada nechta drift topildi.
- **Qayta yaratish mashqi.** Muntazam ravishda staging'ni noldan kod bo'yicha yarating va uning ishlashini tekshiring. Qancha vaqt ketdi, qaysi qadam qo'lda bajarilishi kerak bo'ldi: bular IaC'ning haqiqiy sifati.
- **Qamrov.** Bulutdagi resurslarning nechta foizi kodda bor? Kodga tushmagan resurs (89-darsdagi `import` shuning uchun) eng xavfli: hech kim uni kuzatmaydi.
- **Review.** Infratuzilma PR'larida plan chiqishi sharhda ko'rinsin (92-dars). Kod review qiluvchi `.tf` diff'ini emas, plan'ni o'qishi kerak.
- **Chiqishni tekshirish.** Har `apply` dan keyin `plan` qayta ishga tushsa "No changes" chiqishi kerak. Chiqmasa, konfiguratsiya noaniq yoki provider qiymatni normallashtiryapti.

## Xulosa

- IaC infratuzilma holatini matn fayllarida tavsiflaydi, shuning uchun u git'da tarixga, review'ga va takrorlanuvchanlikka ega bo'ladi.
- Imperativ yondashuv qadamlarni, deklarativ yondashuv natijani tavsiflaydi. Deklarativ vosita kerakli va haqiqiy holatni solishtirib, qadamlarni o'zi hisoblaydi.
- Idempotency: takror ishga tushirish natijani o'zgartirmaydi. Skriptda uni qo'lda yozasiz (`mkdir -p`, tekshirib yozish), deklarativ vositada u dizaynning o'zida bor.
- Drift: haqiqiy holat konfiguratsiyadan chetga chiqishi. Terraform uni faqat `plan` yoki `apply` paytida ko'radi, shuning uchun kechalik tekshiruv kerak (`-detailed-exitcode`).
- Immutable yondashuv: o'zgartirib bo'lmaydigan atribut o'zgarsa, obyekt almashtiriladi (`-/+`), joyida tahrir qilinmaydi. Stateful resursda bu ma'lumot yo'qotishi mumkin.
- IaC qatlamlarga bo'linadi (provisioning, image, configuration management, workload manifest): har qatlamga o'z vositasi.
