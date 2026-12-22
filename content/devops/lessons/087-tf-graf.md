---
n: 87
slug: tf-graf
title: "Resurs grafi va plan: create, update, replace va destroy"
summary: "Terraform plan qanday hisoblanadi: konfiguratsiya, state va refresh, provider'ning PlanResourceChange javobi va requires_replace yo'llari, harakat turlari (create, update in-place, destroy, replace, read, no-op) va ularning belgilari (+, ~, -, -/+, +/-, <=), replace va update farqi, create_before_destroy va deposed obyekt, -replace va taint, (known after apply) noma'lum qiymatlar va ularning boshqa resurslarga tarqalishi, count va for_each uchun noma'lum qiymat cheklovi. Resurs grafi: implicit va explicit bog'liqlik, depends_on, graf yurish algoritmi (har vertex uchun goroutine, bog'liqliklarni kutish, semaphore) va -parallelism 10, kritik yo'l, destroy tartibi, -target. Real Terraform 1.17.3 da graph, replace plan, create_before_destroy apply tartibi, JSON plan va parallelism 10, 3, 1 uchun 4, 6, 14 soniya o'lchovlari; laboratoriyada Gantt, replace kaskadi va deposed obyekt. Mashqda graf bo'yicha apply vaqti yoziladi."
duration: 70
sources:
  - id: tf-graph
    note: "Resource graph: vertex'lar, bog'liqlik qirralari, graf yurish, parallel bajarish; manba kodi (dag/walk.go, graph_walk_context.go)"
  - id: tf-plan
    note: "plan rejimlari va flag'lari: -refresh=false, -refresh-only, -replace, -target, -destroy, -out, -parallelism"
  - id: tf-meta
    note: "lifecycle: create_before_destroy, depends_on meta-argumenti"
quiz:
  - q: "PR'da faqat bazaning `identifier` nomi o'zgargan. Plan: `# aws_db_instance.main must be replaced`, `identifier = \"app\" -> \"app-db\" # forces replacement`, `Plan: 1 to add, 0 to change, 1 to destroy`. Hech qanday lifecycle sozlamasi yo'q. `apply` nima qiladi?"
    options:
      - "Bazaning identifikatorini joyida o'zgartiradi, ma'lumotlar saqlanib qoladi"
      - "Yangi bo'sh baza yaratadi, eskisini esa state'dan chiqarib, bulutda qoldiradi"
      - "Eski bazani o'chirib, yangisini yaratadi: snapshot'siz ma'lumotlar yo'qoladi"
      - "Xato beradi: stateful resursni lifecycle sozlamasisiz almashtirib bo'lmaydi"
    answer: 2
    explain: "`forces replacement` provider sxemasida atribut o'zgartirib bo'lmaydigan (ForceNew) ekanini bildiradi. Standart tartib: destroy, keyin create (`-/+`). Stateful resursda bu ma'lumot yo'qotadi, shuning uchun plan'ni review'da o'qish shart. Himoya: `prevent_destroy` (89-dars), snapshot va deletion protection."
  - q: "Ikki plan'da bir xil resurs uchun `-/+ destroy and then create replacement` va `+/- create replacement and then destroy` belgilari chiqdi. Farq nimada?"
    options:
      - "Ikkinchisi `create_before_destroy`: avval yaratib, keyin o'chiradi"
      - "Birinchisida parallel ishlash bor, ikkinchisida esa qadamlar ketma-ket boradi"
      - "Ikkinchisi data source'lar uchun, birinchisi oddiy resurslar uchun chiqadi"
      - "Birinchisi resursni joyida yangilaydi, ikkinchisi esa uni qayta yaratadi"
    answer: 0
    explain: "`-/+` standart tartib (avval o'chirish): resurs qisqa vaqt yo'q bo'ladi. `+/-` `create_before_destroy` bilan: eski obyekt yangi tayyor bo'lgunicha turadi va state'da deposed obyekt sifatida qoladi. Narxi: bir vaqtda ikkala obyekt mavjud, unikal nomlar to'qnashadi."
  - q: "`resource \"aws_subnet\" \"s\" { count = length(aws_vpc.main.id) ... }` konfiguratsiyasida yangi VPC bilan plan \"Invalid count argument ... depends on resource attributes that cannot be determined until apply\" xatosini berdi. Sabab?"
    options:
      - "`length` satr uzunligini hisoblay olmaydi, shuning uchun `count` qiymatsiz qoladi"
      - "VPC yaratilmaguncha `id` bo'sh satr bo'ladi, `count` esa 0 chiqib xato beradi"
      - "Terraform bog'liq ikki resursni bitta plan ichida rejalashtira olmaydi"
      - "`count` plan paytida ma'lum bo'lishi shart, `id` esa apply'dan keyingina chiqadi"
    answer: 3
    explain: "Plan har instance'ning manzilini (`aws_subnet.s[0]`) oldindan chiqarishi kerak. Noma'lum qiymat instance sonini aniqlab bermaydi. Yechim: count'ni oldindan ma'lum qiymatga (o'zgaruvchi, ro'yxat uzunligi) bog'lang. Mavjud bo'lmagan resursga bog'liq bo'lsa, ikki bosqichli apply (`-target`) faqat vaqtinchalik chora."
  - q: "Konfiguratsiyada `db` (30 s) va unga bog'liq 20 ta bir xil resurs (har biri 30 s) bor, `-parallelism` default. Grafdan hisoblang: apply necha soniya ketadi?"
    options:
      - "30 s: hammasi birga parallel ishlaydi"
      - "90 s: db, keyin 10 tadan ikki to'lqin"
      - "630 s: hammasi ketma-ket bajariladi"
      - "60 s: db va ikkita to'lqin parallel"
    answer: 1
    explain: "`db` birinchi, chunki hammasi unga bog'liq. Keyin 20 ta resurs bir vaqtda 10 tadan (default parallelism) ishlaydi: 20 / 10 = 2 to'lqin x 30 s. Jami 30 + 60 = 90 s. `-parallelism=20` bilan 60 s bo'lardi, lekin provider API'si throttling bersa, ko'tarish teskari ta'sir qiladi."
  - q: "`aws_instance.api` almashtirilganda (replace) unga havola qilgan `aws_route53_record.api` (`records = [aws_instance.api.private_ip]`) plan'da `~ ... -> (known after apply)` bilan joyida yangilanadi. Nega record almashtirilmaydi, lekin yangilanadi?"
    options:
      - "Yangi IP instance yaratilgandan keyin ma'lum bo'ladi, `records` esa joyida o'zgaradi"
      - "Terraform xato qilyapti: record matni o'zgarmagani uchun unga tegmasligi kerak edi"
      - "Record instance bilan birga o'chib qayta yaratiladi, `~` belgisi shuni bildiradi"
      - "Bu `-target` rejimidagi holat: to'liq apply'da record umuman o'zgarmay qoladi"
    answer: 0
    explain: "Noma'lum qiymat bog'liq resurslarga tarqaladi: ifoda baholanmaydi, atribut `(known after apply)` bo'ladi. Almashtirish yoki yangilash provider sxemasiga bog'liq (`records` ForceNew emas). Real Terraform 1.17.3 da `terraform_data.alias` shu xatti-harakatni ko'rsatdi."
  - q: "Production'dagi instance qo'lda buzilgan, lekin konfiguratsiya o'zgarmagan. Uni qayta yaratish uchun qaysi yo'l tavsiya etiladi va nega?"
    options:
      - "`terraform taint`, keyin `apply`: belgi state'ga darhol yoziladi va tez ishlaydi"
      - "State'dan instance yozuvini qo'lda o'chirish: keyingi `apply` uni yangidan yaratadi"
      - "Instance'ni konsolda o'chirib, keyin `apply` qilish: Terraform yo'qlikni sezadi"
      - "`apply -replace=...`: almashtirish plan'da ko'rinadi va tasdiqdan keyingina bo'ladi"
    answer: 3
    explain: "`-replace` (Terraform 0.15.2 dan) taint'ning o'rnini bosadi: almashtirish plan'ning bir qismi, real Terraform'da `# ... will be replaced, as requested` deb ko'rinadi. `taint` state'ni darhol o'zgartiradi, plan bilan tasdiqlanmaydi. Qo'lda state tahriri yoki konsol o'zgarishi drift va xatolik manbai."
  - q: "`aws_instance.worker` va `aws_iam_role_policy_attachment.worker` orasida havola yo'q. Instance ishga tushganda ilova S3'ga murojaat qiladi va ba'zan 403 oladi, apply esa muvaffaqiyatli. Eng ehtimoliy sabab va yechim?"
    options:
      - "AWS provider'da xato bor va policy kech biriktiriladi: provider versiyasini yangilash"
      - "AWS S3 so'rovlarga sekin javob beradi: instance'dan oldin `sleep` qo'shib kutish"
      - "Graf'da qirra yo'q va ikkalasi parallel yaratiladi: `depends_on` bilan bog'lash lozim"
      - "Role va instance nomlari har xil bo'lgani uchun AWS ularni bog'lamaydi: nomni tenglash"
    answer: 2
    explain: "Terraform bog'liqlikni faqat havoladan biladi. Dasturiy bog'liqlik (ilova ishga tushganda policy kerak) grafda ko'rinmasa, bajarish tartibi kafolatlanmaydi. `depends_on = [aws_iam_role_policy_attachment.worker]` qirra qo'shadi. Narxi: ifodalar noma'lum bo'lib qolishi mumkin va plan sekinlashadi, shuning uchun faqat zarur joyda."
task:
  title: "Graf bo'yicha apply vaqtini hisoblash"
  prompt: |
    Terraform graf'ni shunday yuradi: resurs barcha bog'liqliklari (`deps`) tugagach boshlanadi, bir vaqtda esa ko'pi bilan `-parallelism` ta amal bajariladi. `applyTime(tasks, parallelism)` funksiyasini yozing: vazifalar (`name`, `dur` soniya, `deps`) va parallelism berilganda umumiy apply vaqtini qaytaradi.

    Hodisaga asoslangan simulyatsiya yozing: joriy vaqtda tayyor vazifalardan (hamma deps tugagan) bo'sh o'rinlar qadar boshlang (bir vaqtda tayyor bo'lganlardan nomi alifbo bo'yicha oldingisi birinchi), keyin vaqtni eng yaqin tugash momentiga o'tkazing. Tayyor vazifa ham, ishlayotgan vazifa ham yo'q, lekin kutayotganlar qolgan bo'lsa (tsikl yoki mavjud bo'lmagan bog'liqlik), xato tashlang. Starter faqat davomiyliklar yig'indisini beradi (parallelism=1 holat). Testlar real Terraform o'lchovlari (db + 6 ta resurs: 4, 6 va 14 s) va `ops.tf` modeli bilan solishtiradi.
  solutionNotes: |
    - Terraform har vertex uchun alohida goroutine ochadi, u bog'liqliklar tugashini kutadi; bajarishdan oldin semaphore'dan o'rin oladi (hajmi `-parallelism`, default 10). Simulyatsiya shu ikki shartni takrorlaydi: "deps tugadi" va "bo'sh o'rin bor".
    - Vaqt hodisalar bo'yicha sakraydi: keyingi qiziq moment eng yaqin tugaydigan vazifa. Bunda `t` ni 1 soniyalik qadam bilan emas, `Math.min(...end)` ga o'tkazish yetarli.
    - Natija: `db` (2 s) + `ceil(6 / parallelism)` to'lqin x 2 s. Parallelism=10 da 4, 3 da 6, 1 da 14 s. Real `terraform apply -parallelism=N` shu raqamlarni berdi.
    - Parallelism'ni oshirish faqat graf kengligi imkon bergan joyda yordam beradi: zanjirda (a -> b -> c) vaqt kritik yo'l (eng uzun zanjir) bilan chegaralanadi.
    - Real Terraform'da bir vaqtda tayyor vazifalardan qaysi biri birinchi o'rin olishi aniqlanmagan (goroutine'lar poygasi); shuning uchun tengdosh vazifalarda tartibni alifbo bilan qat'iylashtirdik.
  checklist:
    - "Vazifa faqat barcha deps tugagandan keyin boshlanadi"
    - "Bir vaqtda parallelism'dan ko'p vazifa ishlamaydi"
    - "Vaqt eng yaqin tugash momentiga sakraydi"
    - "Tsikl yoki noma'lum dep uchun xato tashlanadi"
  lang: ts
  starter: |
    type Task = { name: string; dur: number; deps: string[] };

    // Graf bo'yicha apply vaqti: vazifa barcha deps tugagach boshlanadi, bir vaqtda ko'pi bilan `parallelism` ta vazifa ishlaydi.
    // Bir vaqtda tayyor bo'lgan vazifalardan nomi alifbo bo'yicha oldingisi boshlanadi.
    function applyTime(tasks: Task[], parallelism: number): number {
      // TODO: faqat ketma-ket (parallelism = 1) holatni to'g'ri hisoblaydi
      return tasks.reduce((sum, t) => sum + t.dur, 0);
    }

    const stack: Task[] = [
      { name: "db", dur: 2, deps: [] },
      ...[0, 1, 2, 3, 4, 5].map((i) => ({ name: `svc${i}`, dur: 2, deps: ["db"] })),
    ];
    for (const p of [10, 3, 1]) console.log(`parallelism=${p}: ${applyTime(stack, p)} s`);
  solution: |
    type Task = { name: string; dur: number; deps: string[] };

    // Graf bo'yicha apply vaqti: vazifa barcha deps tugagach boshlanadi, bir vaqtda ko'pi bilan `parallelism` ta vazifa ishlaydi.
    // Bir vaqtda tayyor bo'lgan vazifalardan nomi alifbo bo'yicha oldingisi boshlanadi.
    function applyTime(tasks: Task[], parallelism: number): number {
      const done = new Set<string>();
      const pending = [...tasks];
      const running: { name: string; end: number }[] = [];
      let t = 0;
      while (pending.length || running.length) {
        const ready = pending.filter((x) => x.deps.every((d) => done.has(d))).sort((a, b) => (a.name < b.name ? -1 : 1));
        for (const x of ready) {
          if (running.length >= parallelism) break;
          running.push({ name: x.name, end: t + x.dur });
          pending.splice(pending.indexOf(x), 1);
        }
        if (!running.length) throw new Error("cycle yoki mavjud bo'lmagan bog'liqlik: " + pending.map((x) => x.name).join(", "));
        t = Math.min(...running.map((r) => r.end));
        for (const r of [...running]) {
          if (r.end === t) {
            done.add(r.name);
            running.splice(running.indexOf(r), 1);
          }
        }
      }
      return t;
    }

    const stack: Task[] = [
      { name: "db", dur: 2, deps: [] },
      ...[0, 1, 2, 3, 4, 5].map((i) => ({ name: `svc${i}`, dur: 2, deps: ["db"] })),
    ];
    for (const p of [10, 3, 1]) console.log(`parallelism=${p}: ${applyTime(stack, p)} s`);
---

## Muammo

Pull request kichik: bazaning `identifier` nomi `app` dan `app-db` ga o'zgardi, xolos. Reviewer `.tf` diff'ini ko'rdi: bitta qator, ruxsat berdi. CI `apply` ni ishga tushirdi va qirq daqiqadan keyin `ingest-api` ning ma'lumotlar bazasi bo'sh turardi. Plan aslida bunday degan edi: `aws_db_instance.main must be replaced`, `Plan: 1 to add, 0 to change, 1 to destroy`. Hech kim plan'ni o'qimagan. Boshqa safar `apply` 40 daqiqa ketdi, chunki jamoa `-parallelism=1` ni "xavfsizroq" deb qo'ygan edi. Uchinchi safar plan "Invalid count argument" xatosini berdi va hech kim nega ekanini tushunmadi.

Bu uch holat bir joydan chiqadi: plan va apply qanday ishlashi. Terraform resurslarni qaysi tartibda bajaradi? Resursni joyida yangilash kerakmi yoki o'chirib qayta yaratish kerakmi, buni kim hal qiladi? `(known after apply)` nima va nega ba'zan xatoga olib keladi? Bu dars shularning hammasini ochadi va 85-86 darslarda yig'ilgan tushunchalarni (provider, state, refresh) bitta mexanizmga bog'laydi.

## Asosiy g'oya

### Plan qanday hisoblanadi

`terraform plan` oldingi darslardagi tushunchalarni quyidagi tartibda ishlatadi:

1. Konfiguratsiya yuklanadi, o'zgaruvchilar va ifodalar tekshiriladi. State'ga qulf olinadi (86-dars).
2. State o'qiladi. U oxirgi marta Terraform ko'rgan holat (prior state).
3. Resurs grafi quriladi: konfiguratsiyadagi va state'dagi resurslar, ularning orasidagi bog'liqliklar.
4. Graf yuriladi. Har resurs instance'i uchun avval refresh: provider'dan real atributlar o'qiladi (`ReadResource`), prior state yangilanadi. Shu yerda drift topiladi.
5. Keyin rejalashtirish: Core provider'ga prior state va konfiguratsiyani beradi (`PlanResourceChange`), provider rejalashtirilgan yangi holatni va qaysi atributlar o'zgargani uchun resursni almashtirish kerakligini (`requires_replace` yo'llari) qaytaradi.
6. Core harakatni tanlaydi va natijani plan sifatida chop etadi (yoki `-out` bilan faylga yozadi).

Muhim nuqta: update yoki replace qarorini Terraform emas, provider beradi. Provider sxemasi har atribut uchun "mavjud obyektda o'zgartirsa bo'ladimi" ni biladi, chunki bu bulut API'sining imkoniyati. Laboratoriyadagi `forcesNew` ustuni (85-dars) shuni ifodalaydi.

### Harakat turlari

| Belgi | Harakat | JSON `actions` | Qachon |
|---|---|---|---|
| `+` | create | `["create"]` | Resurs state'da yo'q |
| `~` | update in-place | `["update"]` | Argumentlar o'zgardi va provider joyida yangilay oladi |
| `-` | destroy | `["delete"]` | Resurs konfiguratsiyadan olib tashlandi yoki `destroy` |
| `-/+` | replace: avval o'chirish, keyin yaratish | `["delete","create"]` | Almashtirish kerak (standart tartib) |
| `+/-` | replace: avval yaratish, keyin o'chirish | `["create","delete"]` | Almashtirish kerak va `create_before_destroy` |
| `<=` | read | `["read"]` | Data source o'qiladi |
| (belgisiz) | no-op | `["no-op"]` | O'zgarish yo'q |

Plan oxiridagi `Plan: X to add, Y to change, Z to destroy` qatori yig'indini beradi. Replace bir add va bir destroy sanaladi: "1 to add, 1 to destroy" ko'rsangiz, o'zgarish aslida bitta almashtirish bo'lishi mumkin. Tezkor review qoidasi: har plan'da avval `destroy` va `must be replaced` ni qidiring.

### Noma'lum qiymatlar

Resurs yaratilmaguncha uning computed atributlari (`id`, `arn`, `private_ip`) ma'lum emas. Plan ularni `(known after apply)` deb belgilaydi. Bu qiymat bu qiymatga tayanadigan ifodalarga tarqaladi: ifodani baholab bo'lmaydi, shuning uchun uning natijasi ham noma'lum. Natijada bog'liq resurslar plan'da `~ input = "d477..." -> (known after apply)` ko'rinishida chiqadi. Bu xato emas: asosiy resurs almashtirilsa, yangi `id` shu paytda hali yo'q, bog'liq resurs esa yangi id bilan yangilanishi kerak. Real chiqishda bunday kaskad pastda ko'rinadi.

Noma'lum qiymat ikki joyda ruxsat etilmaydi: `count` va `for_each` ifodasida. Plan har instance'ning manzilini (`aws_subnet.s[0]`, `...["raw"]`) oldindan chiqarishi kerak, noma'lum qiymat esa instance sonini yoki kalitlarni aniqlab bermaydi. Bunda "Invalid count argument" xatosi chiqadi. Yechim: count'ni oldindan ma'lum qiymatga (o'zgaruvchi, ro'yxat uzunligi) bog'lash.

### Resurs grafi

Terraform konfiguratsiyani yo'naltirilgan atsiklik graf (DAG) ga aylantiradi. Vertex'lar: resurs instance'lari, provider'lar, o'zgaruvchilar, `locals`, output'lar. Qirralar bog'liqlikni bildiradi, ikki xil:

- **Implicit**: bir resurs ifodasida boshqasiga havola bor (`vpc_id = aws_vpc.main.id`). Eng ko'p uchraydi va afzal.
- **Explicit**: `depends_on = [aws_iam_role_policy_attachment.worker]`. Havola yo'q, lekin dasturiy bog'liqlik bor: masalan instance ishga tushganda policy allaqachon biriktirilgan bo'lishi kerak. Terraform buni ifodalardan bilib olmaydi.

Graf `terraform graph` bilan DOT formatida chiqadi. Yaratishda bog'liqlik avval, bog'liq keyin bajariladi. O'chirishda tartib teskari: avval bog'liq resurslar, oxirida ular tayanadigan resurs (subnet VPC'dan oldin o'chiriladi). Bu graf aylanani (tsikl) ko'tarmaydi: `a` `b` ga, `b` `a` ga bog'liq bo'lsa Terraform "Cycle" xatosi beradi.

```mermaid
flowchart RL
    ingest["terraform_data.ingest"] --> migrate["terraform_data.migrate"]
    worker["terraform_data.worker"] --> migrate
    migrate --> db["terraform_data.db"]
```

Diagrammadagi strelka "bog'liq" yo'nalishida: `ingest` va `worker` `migrate` ga, `migrate` esa `db` ga bog'liq. Yaratish tartibi `db`, `migrate`, keyin `ingest` va `worker` bir vaqtda.

## Chuqurroq: replace, graf yurish va flag'lar

### Almashtirish tartibi va create_before_destroy

Standart almashtirishda avval eski obyekt o'chiriladi, keyin yangisi yaratiladi (`-/+`). Bu oddiy, lekin ikki muammo bor. Birinchisi, o'chirish va yaratish orasida resurs yo'q: bu vaqt ichida xizmat ishlamaydi (load balancer'ning orqasidagi instance yoki DNS yozuvi bo'lsa, so'rovlar xato beradi). Ikkinchisi, yaratish muvaffaqiyatsiz tugasa, eskisi allaqachon o'chgan.

`lifecycle { create_before_destroy = true }` tartibni teskari qiladi (`+/-`): yangi obyekt yaratiladi, unga bog'liq resurslar yangilanadi, eski obyekt oxirida o'chiriladi. Eski obyekt shu vaqt davomida state'da deposed (surib qo'yilgan) obyekt sifatida turadi: `apply` jurnalida `(deposed object 8bfe215f)` ko'rinadi. Real chiqishda bu pastda ko'rinadi.

Narxi ham bor. Bir vaqtda ikkala obyekt mavjud bo'ladi, shuning uchun nomi unikal bo'lishi kerak bo'lgan resurslarda (S3 bucket, xavfsizlik guruhi nomi) ikkinchi obyekt yaratish nom to'qnashuviga uriladi: `name_prefix` yoki tasodifiy suffiks kerak. Yana: `create_before_destroy` bog'liqliklarga ham o'tadi. Real Terraform'da dependency'da bu sozlama bo'lmasa ham u `+/-` bilan almashtirildi (pastdagi `a` va `b` misoli). Sababi graf tartibida: yangilanadigan bog'liq resurs eski dependency o'chirilishidan oldin tugashi kerak, aks holda tsikl paydo bo'ladi.

### -replace, taint va boshqa flag'lar

| Flag | Vazifa |
|---|---|
| `-replace=ADDR` | Konfiguratsiya o'zgarmagan bo'lsa ham resursni plan'da almashtirishga majburlaydi (`will be replaced, as requested`). Eski `terraform taint` o'rnini bosadi |
| `-refresh=false` | Refresh'ni o'tkazib yuboradi: tez, lekin drift ko'rinmaydi (86-dars) |
| `-refresh-only` | Faqat state'ni haqiqatga moslaydi, resurslarni o'zgartirmaydi |
| `-target=ADDR` | Faqat shu resurs va uning bog'liqliklari uchun plan. Hujjat uni muntazam ishlatishga mo'ljallanmagan deb ataydi, plan "Resource targeting is in effect" ogohlantirishini beradi |
| `-destroy` | Hamma narsani o'chirish rejasi (`terraform destroy` ning o'zi) |
| `-out=FILE` | Rejani saqlaydi; `terraform show -json FILE` JSON ko'rinishini beradi |
| `-parallelism=N` | Bir vaqtda bajariladigan amallar soni (default 10) |
| `-detailed-exitcode` | Exit kod: 0 o'zgarish yo'q, 1 xato, 2 o'zgarish bor |

`taint` state'dagi resursga "buzilgan" belgisini darhol qo'yadi va keyingi plan uni almashtiradi. `-replace` esa buni plan'ning ichiga qo'yadi: qaror plan'da ko'rinadi, review qilinadi va state faqat apply'da o'zgaradi.

### Graf qanday yuriladi

Terraform graf'ni ketma-ket emas, parallel yuradi. Manba kodiga ko'ra (`internal/dag/walk.go`) har vertex uchun alohida goroutine ochiladi: u o'zi tayanadigan vertex'lar tugashini kutadi va hammasi tugagach bajarilishga o'tadi. Bajarish oldidan esa `internal/terraform/graph_walk_context.go` dagi `Execute` metodi semaphore'dan o'rin oladi (`parallelSem`). Semaphore hajmi `-parallelism`: default 10 (`DefaultParallelism` konstantasi, hujjat izohi "total parallel operations as it walks the dependency graph"), 0 bo'lsa ham 10 ga tenglanadi, manfiy qiymat xato.

Demak, vertex shu ikki shart bajarilganda boshlanadi: (1) hamma bog'liqliklari tugagan, (2) bo'sh o'rin bor. Bundan ikki natija kelib chiqadi:

- **Kritik yo'l.** Apply vaqti kamida eng uzun bog'liqlik zanjiri yig'indisiga teng. Bunga parallelism'ni oshirish ta'sir qilmaydi. VPC (3 s) dan subnet (2 s) dan instance (40 s) ga zanjir 45 s dan kam bo'lmaydi.
- **Kenglik.** Zanjirga kirmagan mustaqil resurslar parallel ishlaydi. 6 ta mustaqil resurs va `-parallelism=3` ikki to'lqin (6 / 3) beradi. Parallelism'ni 3 dan 6 ga ko'tarish vaqtni yarmiga tushiradi, 10 ga ko'tarish esa qo'shimcha foyda bermaydi.

Formulaga solsak: kenglik W (bir vaqtda tayyor mustaqil resurslar soni), parallelism P va har amal davomiyligi d bo'lsa, bir to'lqin vaqti `ceil(W / P) * d`. Tayyor vertex'lardan qaysi biri birinchi o'rin olishi aniqlanmagan (goroutine'lar poygasi), shuning uchun jurnalda resurslar tartibi har safar har xil chiqishi mumkin: bu normal.

Parallelism'ni kamaytirish foydali bo'ladigan holat bor: provider'ning API'si so'rovlar chastotasini cheklaydi (rate limit) va `429` xatolari chiqadi. Oshirish kamdan-kam yordam beradi: avval graf kengligini ko'ring.

### JSON plan va reason

`terraform show -json tfplan` har resurs uchun `resource_changes[].change.actions` ni, `after_unknown` (qaysi atributlar noma'lum) va almashtirish sababi `action_reason` ni (`replace_because_cannot_update`, `replace_by_request`, `replace_because_tainted`) beradi. CI'da "destroy bo'lsa bloklash" qoidalari shu JSON ustiga quriladi (92-dars, policy as code).

## Misol: plan va graf real asbobda va modelda

Real Terraform 1.17.3, `terraform_data` resursi bilan (bulut va provider yuklash kerak emas). Birinchi: graf. Konfiguratsiyada `db`, undan `migrate`, undan ikkita (`ingest` va `worker`) bog'liq:

```bash
terraform graph
```

```text
digraph G {
  rankdir = "RL";
  node [shape = rect, fontname = "sans-serif"];
  "terraform_data.db" [label="terraform_data.db"];
  "terraform_data.ingest" [label="terraform_data.ingest"];
  "terraform_data.migrate" [label="terraform_data.migrate"];
  "terraform_data.worker" [label="terraform_data.worker"];
  "terraform_data.ingest" -> "terraform_data.migrate";
  "terraform_data.migrate" -> "terraform_data.db";
  "terraform_data.worker" -> "terraform_data.migrate";
}
```

Qirra bog'liq vertex'dan o'zi tayanadigan vertex'ga yo'nalgan (`ingest -> migrate`). Endi replace. `api` resursida `triggers_replace = var.image`, `alias` esa `api.id` ga havola qiladi:

```hcl
resource "terraform_data" "api" {
  input            = { image = var.image, replicas = 2 }
  triggers_replace = var.image
}

resource "terraform_data" "alias" {
  input = terraform_data.api.id
}
```

```bash
terraform plan -var image=ingest:v2 | sed -n '/^Terraform will perform/,/^Plan:/p'
```

```text
Terraform will perform the following actions:

  # terraform_data.alias will be updated in-place
  ~ resource "terraform_data" "alias" {
        id     = "9912a434-e931-e52b-c34f-2064742b21d5"
      ~ input  = "d477f5b1-b923-593a-7ca3-b0b417f2e037" -> (known after apply)
      ~ output = "d477f5b1-b923-593a-7ca3-b0b417f2e037" -> (known after apply)
    }

  # terraform_data.api must be replaced
-/+ resource "terraform_data" "api" {
      ~ id               = "d477f5b1-b923-593a-7ca3-b0b417f2e037" -> (known after apply)
      ~ input            = {
          ~ image    = "ingest:v1" -> "ingest:v2"
            # (1 unchanged attribute hidden)
        }
      ~ output           = {
          - image    = "ingest:v1"
          - replicas = 2
        } -> (known after apply)
      ~ triggers_replace = "ingest:v1" -> "ingest:v2"
    }

Plan: 1 to add, 1 to change, 1 to destroy.
```

`triggers_replace` o'zgargani uchun `api` almashtiriladi (`-/+`): yangi `id` (`known after apply`). `alias` esa almashtirilmaydi, faqat joyida yangilanadi: uning `input` i `api.id` ga bog'liq, bu qiymat hali noma'lum, shuning uchun `(known after apply)` bo'ldi. "1 to add, 1 to change, 1 to destroy": almashtirish (add + destroy) va alias'ning yangilanishi. Apply'dagi tartib:

```bash
terraform apply -var image=ingest:v2 | grep -E "^terraform_data|^Apply"
```

```text
terraform_data.api: Refreshing state... [id=d477f5b1-b923-593a-7ca3-b0b417f2e037]
terraform_data.alias: Refreshing state... [id=9912a434-e931-e52b-c34f-2064742b21d5]
terraform_data.api: Destroying... [id=d477f5b1-b923-593a-7ca3-b0b417f2e037]
terraform_data.api: Destruction complete after 0s
terraform_data.api: Creating...
terraform_data.api: Creation complete after 0s [id=490f9659-e319-e0df-c3ce-fb20f198fb03]
terraform_data.alias: Modifying... [id=9912a434-e931-e52b-c34f-2064742b21d5]
terraform_data.alias: Modifications complete after 0s [id=9912a434-e931-e52b-c34f-2064742b21d5]
Apply complete! Resources: 1 added, 1 changed, 1 destroyed.
```

Jurnal: avval `api` o'chirildi, keyin yaratildi, keyin yangi `id` bilan `alias` yangilandi. `api` ga `create_before_destroy = true` qo'shamiz:

```hcl
  lifecycle {
    create_before_destroy = true
  }
```

```bash
terraform plan -var image=ingest:v3 | grep -E "^(-/\+|\+/-)|^  # |^Plan"
terraform apply -var image=ingest:v3 | grep -E "^terraform_data.*(Creat|Modif|Destr)|^Apply"
```

```text
+/- create replacement and then destroy
  # terraform_data.alias will be updated in-place
  # terraform_data.api must be replaced
+/- resource "terraform_data" "api" {
Plan: 1 to add, 1 to change, 1 to destroy.
terraform_data.api: Creating...
terraform_data.api: Creation complete after 0s [id=08b6d162-57a9-4047-1673-25f71b272cb3]
terraform_data.alias: Modifying... [id=9912a434-e931-e52b-c34f-2064742b21d5]
terraform_data.alias: Modifications complete after 0s [id=9912a434-e931-e52b-c34f-2064742b21d5]
terraform_data.api (deposed object 8bfe215f): Destroying... [id=490f9659-e319-e0df-c3ce-fb20f198fb03]
terraform_data.api: Destruction complete after 0s
Apply complete! Resources: 1 added, 1 changed, 1 destroyed.
```

Belgi `+/-` ga o'zgardi. Tartib teskari: yangi `api` yaratildi, `alias` unga o'tkazildi, eski obyekt (`deposed object 8bfe215f`) oxirida o'chirildi. Eski obyekt butun vaqt davomida mavjud edi. Yana uchta tekshiruv: JSON plan, `-replace` va noma'lum qiymat bilan `count`:

```bash
terraform plan -out=t.plan -var image=ingest:v9 > /dev/null
terraform show -json t.plan | jq -c '.resource_changes[] | {address, actions: .change.actions, reason: .action_reason, unknown: .change.after_unknown}'
terraform plan -var image=ingest:v3 -replace=terraform_data.alias | grep -E "^(-/\+|\+/-)|^  # |^Plan"
```

```text
{"address":"terraform_data.alias","actions":["update"],"reason":null,"unknown":{"input":true,"output":true}}
{"address":"terraform_data.api","actions":["create","delete"],"reason":"replace_because_cannot_update","unknown":{"id":true,"input":{},"output":true}}
-/+ destroy and then create replacement
  # terraform_data.alias will be replaced, as requested
-/+ resource "terraform_data" "alias" {
Plan: 1 to add, 0 to change, 1 to destroy.
```

JSON'da `api` uchun `actions` `["create","delete"]` (almashtirish, `+/-`), sababi `replace_because_cannot_update`, `alias` uchun `after_unknown` da `input` va `output` `true`. `-replace=terraform_data.alias` konfiguratsiya o'zgarmagan bo'lsa ham `alias` ni almashtirishga majburladi: matnda "as requested". `create_before_destroy` dependency'ga o'tishini alohida konfiguratsiya ko'rsatadi: `b` (`create_before_destroy` bor) `a` ga (yo'q) bog'liq, `a` ning `triggers_replace` i o'zgardi:

```hcl
resource "terraform_data" "a" {
  triggers_replace = var.v
}

resource "terraform_data" "b" {
  input = terraform_data.a.id

  lifecycle {
    create_before_destroy = true
  }
}
```

```bash
terraform plan -var v=3 | grep -E "^(-/\+|\+/-)|^  # |^Plan"
```

```text
+/- create replacement and then destroy
  # terraform_data.a must be replaced
+/- resource "terraform_data" "a" {
  # terraform_data.b will be updated in-place
Plan: 1 to add, 1 to change, 1 to destroy.
```

`a` da lifecycle yo'q, lekin u `+/-` bilan almashtirilmoqda: `create_before_destroy` unga `b` dan o'tdi. Endi noma'lum qiymat bilan `count`:

```hcl
resource "terraform_data" "zones" {
  input = ["a", "b", "c"]
}

resource "terraform_data" "node" {
  count = length(terraform_data.zones.id)
  input = count.index
}
```

```bash
terraform plan 2>&1 | sed -n '/^Error/,$p'
```

```text
Error: Invalid count argument

  on main.tf line 6, in resource "terraform_data" "node":
   6:   count = length(terraform_data.zones.id)

The "count" value depends on resource attributes that cannot be determined
until apply, so Terraform cannot predict how many instances will be created.
To work around this, use the -target argument to first apply only the
resources that the count depends on.
```

`zones.id` yaratilgandan keyingina ma'lum. Plan hisoblab bo'lmaydi, shuning uchun xato. Terraform o'zi tavsiya qilayotgan yechim (avval `-target` bilan `zones` ni yaratish) vaqtinchalik chora: to'g'ri yechim `count` ni oldindan ma'lum qiymatga bog'lash. Endi parallelism. Bitta `db` (2 soniya, `local-exec` provisioner bilan `sleep 2`) va unga bog'liq 6 ta resurs (har biri 2 soniya). Uchta parallelism bilan o'lchaymiz:

```bash
for p in 10 3 1; do
  rm -f terraform.tfstate*; TIMEFORMAT="parallelism=$p: %1R s"
  time terraform apply -auto-approve -parallelism=$p > /dev/null
done
```

```text
parallelism=10: 4.0 s
parallelism=3: 6.0 s
parallelism=1: 14.0 s
```

Natija formulaga mos: `db` 2 s, keyin 6 ta resurs. `-parallelism=10` da hamma 6 ta bir to'lqinda: 2 + 2 = 4 s. `3` da ikki to'lqin: 2 + 2 x 2 = 6 s. `1` da hammasi ketma-ket: 7 x 2 = 14 s. Endi laboratoriya modeli: u o'quv modeli, provider'lar AWS'ga o'xshash soxta sxemalar va vaqtlar model soniyalari. Birinchi blok graf, qirralar va Gantt'ni ko'rsatadi:

```ops run
const files = { "main.tf": `resource "aws_vpc" "main" {
  cidr_block = "10.0.0.0/16"
}

resource "aws_subnet" "a" {
  vpc_id     = aws_vpc.main.id
  cidr_block = "10.0.1.0/24"
}

resource "aws_subnet" "b" {
  vpc_id     = aws_vpc.main.id
  cidr_block = "10.0.2.0/24"
}

resource "aws_security_group" "db" {
  name   = "db"
  vpc_id = aws_vpc.main.id
}

resource "aws_instance" "ingest" {
  ami                    = "ami-1"
  instance_type          = "t3.micro"
  subnet_id              = aws_subnet.a.id
  vpc_security_group_ids = [aws_security_group.db.id]
}

resource "aws_instance" "worker" {
  ami           = "ami-1"
  instance_type = "t3.micro"
  subnet_id     = aws_subnet.b.id
}
` };
const ws = ops.tf.workspace({ files });
console.log(ws.edges().map(([a, b]) => `${a} -> ${b}`).join("\n"));
console.log(ws.apply().timeline());
for (const par of [2, 1]) {
  console.log("parallelism", par, "->", ops.tf.workspace({ files }).apply(undefined, { parallelism: par }).duration, "s");
}
```

```text
aws_instance.ingest -> aws_security_group.db
aws_instance.ingest -> aws_subnet.a
aws_instance.worker -> aws_subnet.b
aws_security_group.db -> aws_vpc.main
aws_subnet.a -> aws_vpc.main
aws_subnet.b -> aws_vpc.main
aws_vpc.main create          |███                                               | 0s-3s
aws_security_group.db create |   ████                                           | 3s-6s
aws_subnet.a create          |   ███                                            | 3s-5s
aws_subnet.b create          |   ███                                            | 3s-5s
aws_instance.worker create   |      ███████████████████████████████████         | 5s-36s
aws_instance.ingest create   |       ███████████████████████████████████████████| 6s-44s
                              jami: 44s, parallelism=10
parallelism 2 -> 44 s
parallelism 1 -> 79 s
```

Gantt'da `aws_vpc.main` birinchi, uning orqasida `security_group.db` va ikkala subnet parallel boshlandi. `worker` faqat `subnet.b` ni, `ingest` esa `subnet.a` va `security_group.db` ni kutdi. Eng uzun zanjir `vpc` -> `security_group.db` -> `ingest`: 3 + 3 + 38 = 44 s va u kritik yo'l. Shuning uchun `-parallelism=2` da ham 44 s: bir vaqtda ikkitadan ko'p amal kerak emas edi. `-parallelism=1` da esa hamma davomiyliklar yig'indisi chiqdi: 79 s. Endi update va replace farqi: bir xil instance'da avval `instance_type`, keyin `ami` o'zgartiriladi.

```ops run
const hcl = (ami: string, type: string) => `resource "aws_vpc" "main" {
  cidr_block = "10.0.0.0/16"
}

resource "aws_subnet" "a" {
  vpc_id     = aws_vpc.main.id
  cidr_block = "10.0.1.0/24"
}

resource "aws_instance" "ingest" {
  ami           = "${ami}"
  instance_type = "${type}"
  subnet_id     = aws_subnet.a.id
}
`;
const ws = ops.tf.workspace({ files: { "main.tf": hcl("ami-1", "t3.micro") } });
ws.apply();
const show = (label: string) => {
  const p = ws.plan();
  const acts = (p.json() as any).resource_changes.filter((c: any) => c.change.actions[0] !== "no-op").map((c: any) => `${c.address} ${c.change.actions.join("+")}`);
  console.log(label, "->", p.text.split("\n").find((l) => l.startsWith("Plan:")), acts.join(", "));
  console.log(p.text.split("\n").filter((l) => /forces replacement|instance_type\s+=/.test(l)).map((l) => "   " + l.trim()).join("\n"));
};
ws.write("main.tf", hcl("ami-1", "t3.small"));
show("instance_type");
ws.write("main.tf", hcl("ami-2", "t3.micro"));
show("ami");
```

```text
instance_type -> Plan: 0 to add, 1 to change, 0 to destroy. aws_instance.ingest update
   ~ instance_type               = "t3.micro" -> "t3.small"
ami -> Plan: 1 to add, 0 to change, 1 to destroy. aws_instance.ingest delete+create
   ~ ami                         = "ami-1" -> "ami-2" # forces replacement
```

`instance_type` o'zgarganda `update` (`~`): provider sxemasi uni joyida o'zgartirishga ruxsat beradi (modelda; real AWS'da instance to'xtatilib qayta ishga tushiriladi). `ami` o'zgarganda `delete+create`: `# forces replacement` izohi nima sababdan ekanini ko'rsatdi. Keyingi blok kaskad: VPC'ning `cidr_block` i o'zgartiriladi (u `ForceNew`), unga bog'liq hamma resurs ham almashtiriladi:

```ops run
const hcl = (cidr: string) => `resource "aws_vpc" "main" {
  cidr_block = "${cidr}"
}

resource "aws_subnet" "a" {
  vpc_id     = aws_vpc.main.id
  cidr_block = cidrsubnet(aws_vpc.main.cidr_block, 8, 1)
}

resource "aws_instance" "ingest" {
  ami           = "ami-1"
  instance_type = "t3.micro"
  subnet_id     = aws_subnet.a.id
}
`;
const ws = ops.tf.workspace({ files: { "main.tf": hcl("10.0.0.0/16") } });
ws.apply();
ws.write("main.tf", hcl("10.1.0.0/16"));
const p = ws.plan();
console.log(JSON.stringify(p.summary));
console.log(p.text.split("\n").filter((l) => /forces replacement/.test(l)).map((l) => l.trim()).join("\n"));
console.log(ws.apply(p, { duration: () => 2 }).timeline());
```

```text
{"add":3,"change":0,"destroy":3,"import":0}
~ subnet_id                   = "subnet-fb64afebede10d4e8" -> (known after apply) # forces replacement
~ cidr_block              = "10.0.1.0/24" -> "10.1.1.0/24" # forces replacement
~ vpc_id                  = "vpc-a08ff49b6f7726327" -> (known after apply) # forces replacement
~ cidr_block                = "10.0.0.0/16" -> "10.1.0.0/16" # forces replacement
aws_instance.ingest delete |████████                                          | 0s-2s
aws_subnet.a delete        |        █████████                                 | 2s-4s
aws_vpc.main delete        |                 ████████                         | 4s-6s
aws_vpc.main create        |                         ████████                 | 6s-8s
aws_subnet.a create        |                                 █████████        | 8s-10s
aws_instance.ingest create |                                          ████████| 10s-12s
                            jami: 12s, parallelism=10
```

VPC'ning `cidr_block` i o'zgardi, subnet'ning `vpc_id` i yangi VPC'ning `(known after apply)` id'siga aylandi va u ham `ForceNew`, shuning uchun subnet almashtiriladi; subnet'ning id'si instance'ning `subnet_id` ida `ForceNew`, shuning uchun instance ham almashtiriladi. Subnet'ning `cidr_block` i `cidrsubnet(aws_vpc.main.cidr_block, 8, 1)` bilan VPC'dan olinadi: qattiq yozilgan `10.0.1.0/24` yangi `10.1.0.0/16` VPC'ga sig'masdi va AWS subnet yaratishda `InvalidSubnet.Range` xatosini qaytarardi. Natija: "3 to add, 3 to destroy". Gantt tartibni ko'rsatadi: o'chirish teskari (instance, subnet, VPC), yaratish to'g'ri (VPC, subnet, instance). Kodda bitta qator o'zgardi, plan'da esa uchta almashtirish: shuning uchun plan'ning `must be replaced` qatorlarini sanash kerak. Oxirgi blok `create_before_destroy` ni modelda ko'rsatadi:

```ops run
const hcl = (ami: string) => `resource "aws_instance" "ingest" {
  ami           = "${ami}"
  instance_type = "t3.micro"

  lifecycle {
    create_before_destroy = true
  }
}
`;
const ws = ops.tf.workspace({ files: { "main.tf": hcl("ami-1") } });
ws.apply();
ws.write("main.tf", hcl("ami-2"));
const p = ws.plan();
console.log(p.text.split("\n").filter((l) => /^\+\/-|must be replaced|^Plan:/.test(l)).join("\n"));
console.log(JSON.stringify((p.json() as any).resource_changes.map((c: any) => c.change.actions)));
const r = ws.apply(p, { duration: () => 2 });
console.log(r.log.filter((l) => /Creating\.\.\.|Destroying\.\.\./.test(l)).join("\n"));
console.log(r.timeline());
```

```text
+/- create replacement and then destroy
  # aws_instance.ingest must be replaced
+/- resource "aws_instance" "ingest" {
Plan: 1 to add, 0 to change, 1 to destroy.
[["create","delete"]]
aws_instance.ingest: Creating...
aws_instance.ingest (deposed object 3becfc79): Destroying... [id=i-a08ff49b6f7726327]
aws_instance.ingest create                           |█████████████████████████                         | 0s-2s
aws_instance.ingest (deposed object 3becfc79) delete |                         █████████████████████████| 2s-4s
                                                      jami: 4s, parallelism=10
```

Plan'da `+/-` belgisi va `["create","delete"]` bor. Jurnalda avval yangi instance yaratildi, keyin `deposed object` sifatida eskisi o'chirildi. Gantt'da yangi instance 0-2 s da yaratildi, eskisi esa faqat shundan keyin (2-4 s) o'chdi: yangi tayyor bo'lgunicha eskisi ishlashda qoldi. Standart tartibda bu ikki qator teskari bo'lardi va ular orasida instance bo'lmasdi.

### Mashq: graf bo'yicha apply vaqti

Graf yurish qoidasini o'zingiz yozing: vazifa barcha bog'liqliklari tugagach boshlanadi va bir vaqtda ko'pi bilan `parallelism` ta vazifa ishlaydi. Natija real o'lchovlarga (4, 6, 14 s) va `ops.tf` modeliga mos kelishi kerak.

```ops run
type Task = { name: string; dur: number; deps: string[] };

// Graf bo'yicha apply vaqti: vazifa barcha deps tugagach boshlanadi, bir vaqtda ko'pi bilan `parallelism` ta vazifa ishlaydi.
// Bir vaqtda tayyor bo'lgan vazifalardan nomi alifbo bo'yicha oldingisi boshlanadi.
function applyTime(tasks: Task[], parallelism: number): number {
  // TODO: faqat ketma-ket (parallelism = 1) holatni to'g'ri hisoblaydi
  return tasks.reduce((sum, t) => sum + t.dur, 0);
}

const stack: Task[] = [
  { name: "db", dur: 2, deps: [] },
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ name: `svc${i}`, dur: 2, deps: ["db"] })),
];
for (const p of [10, 3, 1]) console.log(`parallelism=${p}: ${applyTime(stack, p)} s`);
```

```ops test
const chain = [{ name: "a", dur: 2, deps: [] as string[] }, { name: "b", dur: 2, deps: ["a"] }, { name: "c", dur: 2, deps: ["b"] }];
check("zanjir (a -> b -> c) parallelism qanday bo'lsa ham 6 s", () => [1, 3, 10].every((p) => applyTime(chain, p) === 6));
check("6 ta mustaqil vazifa, parallelism=3: ikki to'lqin, 4 s", () => {
  const t = [0, 1, 2, 3, 4, 5].map((i) => ({ name: "r" + i, dur: 2, deps: [] as string[] }));
  return applyTime(t, 3) === 4 && applyTime(t, 6) === 2 && applyTime(t, 1) === 12;
});
check("real o'lchov: db + 6 svc (har biri 2 s): 4 / 6 / 14 s", () => {
  const t = [{ name: "db", dur: 2, deps: [] as string[] }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ name: "svc" + i, dur: 2, deps: ["db"] }))];
  return applyTime(t, 10) === 4 && applyTime(t, 3) === 6 && applyTime(t, 1) === 14;
});
check("romb (a -> b, c -> d), parallelism katta: eng uzun yo'l 8 s, parallelism=1: 11 s", () => {
  const t = [
    { name: "a", dur: 2, deps: [] as string[] },
    { name: "b", dur: 5, deps: ["a"] },
    { name: "c", dur: 3, deps: ["a"] },
    { name: "d", dur: 1, deps: ["b", "c"] },
  ];
  return applyTime(t, 10) === 8 && applyTime(t, 1) === 11;
});
check("ops.tf modeli bilan mos: vpc + 4 subnet, har amal 3 s, parallelism=2", () => {
  const ws = ops.tf.workspace({ files: { "main.tf": 'resource "aws_vpc" "main" {\n  cidr_block = "10.0.0.0/16"\n}\nresource "aws_subnet" "s" {\n  count      = 4\n  vpc_id     = aws_vpc.main.id\n  cidr_block = cidrsubnet("10.0.0.0/16", 8, count.index)\n}\n' } });
  const model = ws.apply(undefined, { parallelism: 2, duration: () => 3 }).duration;
  const tasks = [{ name: "vpc", dur: 3, deps: [] as string[] }, ...[0, 1, 2, 3].map((i) => ({ name: "s" + i, dur: 3, deps: ["vpc"] }))];
  return model === applyTime(tasks, 2);
});
check("tsikl (a <-> b) xato tashlaydi", () => {
  try { applyTime([{ name: "a", dur: 1, deps: ["b"] }, { name: "b", dur: 1, deps: ["a"] }], 5); return false; } catch { return true; }
});
```

## Qachon qo'llamaslik kerak

- **`-parallelism`ni ko'tarish.** Graf tor bo'lsa (zanjir) hech narsa o'zgarmaydi. Keng bo'lsa ham provider API'si rate limit bersa, 429 xatolari qayta urinishlar va umumiy sekinlashishga olib keladi. Avval Gantt yoki jurnaldan kritik yo'lni toping.
- **`-parallelism=1`ni "xavfsiz" deb qo'yish.** Tartib bog'liqlikdan kelib chiqadi, parallelism'dan emas. Bog'liqlik to'g'ri ko'rsatilgan bo'lsa parallel ham xavfsiz. `parallelism=1` faqat yashirin bog'liqlikni vaqtincha yashiradi va apply'ni sekinlashtiradi (14 s ga qarshi 4 s).
- **`depends_on`ni hamma joyga qo'yish.** Har `depends_on` plan'ni noma'lum qiymatlarga yaqinlashtiradi (data source apply'ga qoladi) va grafni sekinlashtiradi. Havola mavjud bo'lsa u o'zi yetarli (implicit). `depends_on` faqat ifodada ko'rinmaydigan dasturiy bog'liqlik uchun.
- **`create_before_destroy`ni hamma joyga qo'yish.** Nomi unikal bo'lishi kerak resurslarda (S3 bucket nomi, IAM role nomi) yangi obyekt yaratilmaydi. Resurs bir vaqtda ikki nusxada yashay olmasa (ma'lumotlar bazasi bitta ma'lumotga ega bo'lishi kerak), bu sozlama xavfli.
- **`-target`ni muntazam ishlatish.** Plan butun konfiguratsiyaning bir qismini ko'radi, state va konfiguratsiya orasida kutilmagan farq to'planadi. Faqat favqulodda tiklash yoki "noma'lum count" tuzatishi uchun.
- **Plan'ni apply bilan adashtirish.** Plan faqat nimani qilmoqchi ekanini aytadi. Plan va apply orasida bulut o'zgarsa, haqiqiy natija farq qilishi mumkin. `-out` bilan saqlangan plan state farqini tekshiradi, lekin bulut ichidagi o'zgarishni emas.

## Production'da

- **Plan review qoidasi.** Har PR'da plan'ni sharh sifatida chiqaring va reviewer uch narsani qidirsin: `destroy`, `must be replaced`, `forces replacement`. Stateful resurs (baza, volume, bucket) uchun ularni avtomatik bloklang (`terraform show -json` + policy, 92-dars).
- **Almashtirish xavfini oldindan kamaytiring.** Bazalarda `deletion_protection` va `lifecycle { prevent_destroy = true }` (89-dars), snapshot bilan. `ignore_changes` ni faqat ongli ravishda (89-dars).
- **Apply vaqtini o'lchang.** CI jurnalidan har resurs `Creation complete after Ns` ni oling: eng uzun ikkitasi kritik yo'l. Baza yoki klaster 10-30 daqiqa olsa, qolgan resurslarni undan ajrating (alohida state) va bog'liqlikni kamaytiring.
- **Rate limit.** Provider 429 yoki `Throttling` xatolari bersa, `-parallelism` ni 5 yoki 3 ga tushiring va farqni o'lchang. Yechim API cheklovi bilan bog'liq: parallelism bir chora xolos.
- **Yashirin bog'liqliklar.** "Ba'zan 403 beradi, qayta `apply` qilsam o'tadi" belgisi: tartib bog'liq, lekin graf'da qirra yo'q. `depends_on` bilan tuzating.
- **Noma'lum qiymat xatolari.** "Invalid count/for_each argument" ni ko'rsangiz, qiymat qaysi resursga tayanayotganini topib, uni oldindan ma'lum manbaga (o'zgaruvchi, `locals`) ko'chiring.

## Xulosa

- Plan har resurs uchun refresh qiladi, so'ng provider'dan rejalashtirilgan holat va `requires_replace` oladi. Update yoki replace qarorini provider sxemasi (ForceNew atributlar) belgilaydi.
- Harakat belgilari: `+` create, `~` update, `-` destroy, `-/+` avval o'chirib yaratish, `+/-` (`create_before_destroy`) avval yaratib o'chirish. Plan'da avval `destroy` va `must be replaced` ni qidiring: stateful resursda ular ma'lumot yo'qotadi.
- `(known after apply)` bog'liq resurslarga tarqaladi: asosiy resurs almashtirilsa, bog'liq resurs yangi qiymat bilan yangilanadi. `count` va `for_each` esa noma'lum qiymatni qabul qilmaydi.
- Graf bog'liqlikni havola (implicit) yoki `depends_on` (explicit) dan oladi. Terraform grafni parallel yuradi: vertex hamma bog'liqliklari tugagach va semaphore'da bo'sh o'rin bo'lsa ishlaydi (`-parallelism`, default 10). Apply vaqti kritik yo'ldan kam bo'lmaydi.
- Replace kaskadi: ForceNew atributi bog'liq resurslarni ham almashtirishi mumkin (VPC -> subnet -> instance); o'chirish tartibi teskari.
- `-replace` (taint o'rnida) almashtirishni plan'da ko'rsatadi, `-target` va `-refresh=false` esa faqat ongli ravishda ishlatiladigan vositalar.
