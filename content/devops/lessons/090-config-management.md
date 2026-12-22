---
n: 90
slug: config-management
title: "Configuration management: Ansible, cloud-init va immutable infrastructure"
summary: "Instance yaratilgandan keyin uning ichini kim boshqaradi? Dars uch javobni solishtiradi: configuration management (Ansible: inventory, playbook, modul, handler, `ok` va `changed`, idempotency chegaralari, `--check --diff`), cloud-init (birinchi boot, user-data, `PER_INSTANCE` modullar, `cloud-init schema`) va immutable infrastructure (snowflake server, image'dan almashtirish, Terraform'da `ami` va `create_before_destroy`). Real Ansible 2.22.1 va cloud-init 26.2 chiqishlari, laboratoriyada esa konvergensiya modeli va AMI almashtirish."
duration: 60
sources:
  - id: ansible
    note: "Inventory, playbook, task, handler, modullar (template, lineinfile, shell va creates), --check va --diff rejimlari"
  - id: cloud-init
    note: "User-data, #cloud-config formati, modul chastotalari (per-instance), cloud-init schema buyrug'i"
  - id: immutable-server
    note: "Immutable server g'oyasi: serverni sozlash o'rniga almashtirish, configuration drift'ga qarshi"
  - id: iac-book
    note: "Server provisioning va configuration usullari, snowflake serverlar, immutable infrastructure bilan farqi"
quiz:
  - q: "Playbook'da `template` task butun env faylni yozadi, undan keyingi `lineinfile` task esa shu faylga `LOG_LEVEL=info` qo'shadi. Ikkinchi ishga tushirishda `PLAY RECAP` da `changed=2`. Sabab nima?"
    options:
      - "Ansible `template` ishlatilgan playbook'da har doim kamida ikkita `changed` beradi"
      - "`lineinfile` idempotent emas: qator bor bo'lsa ham uni har safar qayta qo'shadi"
      - "`template` qo'shilgan qatorni o'chiradi, `lineinfile` esa uni yana qaytaradi"
      - "Handler har ishga tushishda bajarilib, `PLAY RECAP`ga yana ikkita `changed` qo'shadi"
    answer: 2
    explain: "Shablon fayl mazmunini to'liq belgilaydi, shuning uchun `LOG_LEVEL` qatori yo'qoladi va `lineinfile` yana qo'shadi. Ikkala modul ham o'zi idempotent, lekin birgalikda hech qachon konvergent bo'lmaydi. Yechim: qatorni shablonning o'ziga qo'shish. Handler `changed` sonini oshirmaydi."
  - q: "`ansible.builtin.shell: echo \"migrated\" >> /var/log/migrations.log` task'i har ishga tushganda `changed` beradi. Qaysi o'zgartirish uni to'g'ri tuzatadi?"
    options:
      - "`gather_facts: true` qo'yish: Ansible faylni oldindan o'qib, `ok` deydi"
      - "Task'ga `ignore_errors: true` berish: shunda `changed` hisobga olinmaydi"
      - "`shell`ni `command`ga almashtirish: `command` o'zi idempotent ishlaydi"
      - "`creates:` yoki `changed_when` qo'shish, yoxud tayyor modul ishlatish"
    answer: 3
    explain: "Ansible `shell` va `command` buyruq nima qilishini bilmaydi, shuning uchun har safar `changed` deydi. `creates` marker fayl bor bo'lsa taskni o'tkazib yuboradi (real chiqishda ikkinchi ishga tushirishda `ok`). `command` ham xuddi shunday idempotent emas. `ignore_errors` va `gather_facts` bunga aloqasiz."
  - q: "`srv-9` da kimdir qo'lda `DEBUG=1` qo'ygan, playbook esa faqat `PORT` va `LOG_LEVEL` ni tasvirlaydi. Playbook ishga tushirilgandan keyin `DEBUG=1` ga nima bo'ladi?"
    options:
      - "Qoladi: playbook'da tasvirlanmagan sozlamaga Ansible umuman tegmaydi"
      - "O'chadi: playbook faylni o'zi tasvirlagan holatga to'liq keltiradi"
      - "Ansible noma'lum kalitni ko'rib, xato bilan ishni to'xtatadi"
      - "Qoladi, lekin har ishga tushishda drift sifatida `changed` sanaladi"
    answer: 0
    explain: "Modul faqat o'zi tasvirlagan kalitni tekshiradi. `DEBUG` ro'yxatda yo'q, shuning uchun u qoladi va `ok`/`changed` sonida ko'rinmaydi. Bunday qoldiqlarni yo'qotish uchun alohida `state: absent` task yoki image'dan almashtirish kerak."
  - q: "Terraform'da `aws_instance` ning `user_data` ini o'zgartirib mavjud instance'ni cloud-init orqali qayta sozlashni kutdingiz, lekin hech narsa bo'lmadi. Eng ehtimoliy sabab?"
    options:
      - "Terraform `user_data` o'zgarishini e'tiborsiz qoldiradi va provayderga yubormaydi"
      - "cloud-init modullari asosan bir marta ishlaydi, instance-id esa o'zgarmagan"
      - "cloud-init Ubuntu'da ishlaydi, boshqa distributivlarda user-data o'qilmaydi"
      - "user-data hajmi chegaradan oshgani uchun provayder yangi matnni jimgina tashlagan"
    answer: 1
    explain: "Modullarning chastotasi `PER_INSTANCE`: ular birinchi boot'da ishlaydi, instance-id o'zgarmaguncha qaytib ishga tushmaydi. cloud-init o'zgarishlarni yetkazish emas, instance'ni birinchi marta sozlash vositasi. Boshqa variantlar sababni to'g'ri ko'rsatmaydi: Terraform user-data'ni provayderga yuboradi, cloud-init ko'p distributivda ishlaydi, hajm chegarasi esa bu holatga aloqasiz."
  - q: "Immutable yondashuvda yangi AMI chiqdi va Terraform'da `ami` o'zgartirildi. `lifecycle { create_before_destroy = true }` bo'lsa plan va apply qanday bo'ladi?"
    options:
      - "Eski instance yangi AMI bilan joyida yangilanadi va qayta yaratilmaydi"
      - "Avval eski instance'lar o'chiriladi, keyin yangilari yaratiladi (downtime bilan)"
      - "`must be replaced`: avval yangisi yaratiladi, keyin eskisi o'chiriladi"
      - "`ami` o'zgarishi plan'da ko'rinmaydi, yangi instance'lar esa keyinroq oladi"
    answer: 2
    explain: "`ami` o'zgarishi joyida yangilanmaydi (`# forces replacement`). `create_before_destroy` tartibni o'zgartiradi: `+/-` belgisi va jurnalda `deposed object` eski nusxani anglatadi. Aks holda (default) avval o'chiriladi, keyin yaratiladi."
  - q: "Quyidagilardan qaysi servis immutable almashtirishga eng yomon mos?"
    options:
      - "Stateless `ingest-api` instance'lari load balancer orqasida"
      - "Avtoskeyling guruhidagi `worker` instance'lari"
      - "Ma'lumot lokal diskda turgan PostgreSQL instance'i"
      - "Statik fayl beruvchi nginx"
    answer: 2
    explain: "Immutable almashtirish ma'lumotni yo'qotmaslik uchun holatni serverdan ajratishni talab qiladi. Lokal diskdagi baza almashtirilsa, ma'lumot ketadi yoki ko'chirish kerak. Stateless servislar, worker'lar va statik nginx image'dan erkin almashtiriladi. Bazalar uchun boshqariladigan servis yoki alohida volume ishlatiladi."
  - q: "Ansible `--check --diff` bilan ishga tushirilganda nima qiladi?"
    options:
      - "Playbook'ni haqiqatan bajarib bo'lgach, qilingan o'zgarishlarni ko'rsatadi"
      - "Hech narsani o'zgartirmaydi: bo'ladigan o'zgarish va diff'ni ko'rsatadi"
      - "YAML sintaksisini tekshiradi va hostlarga ulanmasdan task'larni sanab beradi"
      - "Handler'larni o'chirib qo'yib, qolgan task'larni bajaradi va diff chiqaradi"
    answer: 1
    explain: "Check rejimi o'zgartirishsiz 'nima o'zgarardi' ni hisoblaydi, `--diff` esa fayllar uchun farqni ko'rsatadi (real chiqishda `-PORT=9999` qatori). Sintaksis uchun `--syntax-check` alohida. Haqiqiy bajarish `--check`siz bo'ladi."
task:
  title: "ensureLine: idempotent lineinfile"
  prompt: |
    `ensureLine(lines, regexp, line)` funksiyasini yozing: Ansible `lineinfile` ning soddalashtirilgan sof nusxasi. Natija `{ lines, changed }`.

    - `regexp` mos kelgan qatorlar bo'lsa, **oxirgisi** `line` bilan almashtiriladi. U allaqachon `line` ga teng bo'lsa, `changed: false`.
    - Mos qator yo'q bo'lsa, `line` oxiriga qo'shiladi, lekin `lines` ichida allaqachon bor bo'lsa qo'shilmaydi (`changed: false`).
    - Kirish massivini o'zgartirmang.

    Ikkinchi chaqiruv (birinchi natijaga) har doim `changed: false` berishi kerak. Starter har safar oxiriga qo'shadi.
  lang: ts
  starter: |
    type Result = { lines: string[]; changed: boolean };

    // Ansible lineinfile'ning soddalashtirilgan nusxasi (sof funksiya).
    // - regexp mos kelgan qatorlardan OXIRGISI line bilan almashtiriladi (u allaqachon line bo'lsa, o'zgarish yo'q).
    // - mos qator yo'q bo'lsa: line fayl oxiriga qo'shiladi, lekin u allaqachon bor bo'lsa qo'shilmaydi.
    // - kirish massivi o'zgartirilmaydi; changed - natija kirishdan farq qilsa true.
    function ensureLine(lines: string[], regexp: RegExp, line: string): Result {
      // TODO: idempotent qiling: ikkinchi chaqiruv changed: false qaytarsin
      return { lines: [...lines, line], changed: true };
    }

    const env = ["NODE_ENV=production", "PORT=3000", "LOG_LEVEL=info"];
    const r1 = ensureLine(env, /^PORT=/, "PORT=8080");
    const r2 = ensureLine(r1.lines, /^PORT=/, "PORT=8080");
    console.log(r1.lines.join(" | "), r1.changed);
    console.log(r2.lines.join(" | "), r2.changed);
  solution: |
    type Result = { lines: string[]; changed: boolean };

    // Ansible lineinfile'ning soddalashtirilgan nusxasi (sof funksiya).
    // - regexp mos kelgan qatorlardan OXIRGISI line bilan almashtiriladi (u allaqachon line bo'lsa, o'zgarish yo'q).
    // - mos qator yo'q bo'lsa: line fayl oxiriga qo'shiladi, lekin u allaqachon bor bo'lsa qo'shilmaydi.
    // - kirish massivi o'zgartirilmaydi; changed - natija kirishdan farq qilsa true.
    function ensureLine(lines: string[], regexp: RegExp, line: string): Result {
      let last = -1;
      lines.forEach((l, i) => {
        if (regexp.test(l)) last = i;
      });
      if (last >= 0) {
        if (lines[last] === line) return { lines: [...lines], changed: false };
        const out = [...lines];
        out[last] = line;
        return { lines: out, changed: true };
      }
      if (lines.includes(line)) return { lines: [...lines], changed: false };
      return { lines: [...lines, line], changed: true };
    }

    const env = ["NODE_ENV=production", "PORT=3000", "LOG_LEVEL=info"];
    const r1 = ensureLine(env, /^PORT=/, "PORT=8080");
    const r2 = ensureLine(r1.lines, /^PORT=/, "PORT=8080");
    console.log(r1.lines.join(" | "), r1.changed);
    console.log(r2.lines.join(" | "), r2.changed);
  solutionNotes: |
    - Oxirgi mos qatorni topish uchun massivni oxirigacha aylanib chiqing va oxirgi indeksni eslab qoling. Real Ansible'da `PORT=1`, `LOG=a`, `PORT=2` va `^PORT=` bilan oxirgi qator almashadi.
    - Idempotency shartlari: mos qator allaqachon `line` ga teng bo'lsa va mos qator yo'q, lekin `line` qatorlar ichida bor bo'lsa, o'zgarish yo'q. Aks holda ikkinchi chaqiruvda takror qo'shiladi.
    - Kirishni o'zgartirmaslik uchun `[...lines]` nusxa ustida ishlang: testlar kirish massivi buzilmaganini tekshiradi.
    - `RegExp.test` da `g` bayrog'i bo'lsa `lastIndex` holati saqlanib qoladi. Bu mashqda bayroq yo'q deb hisoblanadi, real kodda esa bunga ehtiyot bo'ling.
  checklist:
    - "Oxirgi mos qator almashtiriladi, boshqalari saqlanadi"
    - "Mos qator yo'q bo'lsa line oxiriga qo'shiladi, mavjud bo'lsa qo'shilmaydi"
    - "Ikkinchi chaqiruv changed: false beradi"
    - "Kirish massivi o'zgarmaydi"
---

## Muammo

`ingest-api` o'nta virtual mashinada ishlaydi. Har birini bir paytlar kimdir SSH bilan kirib, wiki'dagi 40 qadam bo'yicha qo'lda sozlagan. Yarim yildan keyin `srv-3` da Node.js 20, `srv-7` da `PORT=3000`, `srv-9` da kimdir debug uchun qo'ygan `DEBUG=1` bor. Yangi server kerak bo'lganda wiki eskirgan, natijada u boshqalarga o'xshamaydi. Bunday har bir ozgina boshqacha server snowflake server deyiladi: uni qayta aynan tiklab bo'lmaydi.

Avtomatlashtirishga urinish ham muammo tug'diradi. Bash skript `echo "LOG_LEVEL=info" >> /etc/ingest-api/env` ni ishga tushirgan odam skriptni ikkinchi marta yurgizsa, fayl ikki marta shu qatorni oladi. `useradd deploy` ikkinchi marta xato beradi. Skript "qanday qilish" ni yozadi, server esa "qanday bo'lishi kerak" ni emas. 84-darsda deklarativ yondashuv va idempotency ko'rilgan; Terraform uni infratuzilma obyektlari (VPC, instance) uchun beradi. Lekin instance yaratilgandan keyin uning ichidagi paketlar, fayllar va servislar kim tomonidan boshqariladi? Bu dars shu savolga uchta javobni solishtiradi: configuration management (Ansible), birinchi boot paytidagi sozlash (cloud-init) va umuman serverni o'zgartirmaslik (immutable infrastructure).

## Asosiy g'oya

### Configuration management: ishlayotgan serverni kerakli holatga keltirish

Ansible agentsiz ishlaydi: boshqaruv mashinasi inventory'dagi hostlarga SSH bilan ulanadi, har task uchun kichik Python modulini yuboradi va natijani qaytaradi. Asosiy tushunchalar:

- **inventory** (Ansible inventory) - hostlar ro'yxati va guruhlari (`[ingest]`).
- **playbook** - YAML fayl: qaysi hostlarda (`hosts`) qaysi tasklar ketma-ket bajariladi.
- **task** - bitta modul chaqiruvi: `ansible.builtin.file`, `template`, `lineinfile`, `package`, `service`.
- **handler** (Ansible handler) - faqat biror task `changed` bo'lganda va `notify` qilinganda, play oxirida bir marta ishlaydigan task (odatda servisni restart qilish).

Moduldagi `state: directory` yoki `line: LOG_LEVEL=info` buyruq emas, kerakli holat tavsifi. Modul avval hostning haqiqiy holatini tekshiradi va faqat farq bo'lsa o'zgartiradi. Natija `ok` (hech narsa qilinmadi) yoki `changed` (o'zgartirildi). Play oxiridagi PLAY RECAP shu sonlarni beradi. Yaxshi playbook'ni ikkinchi marta ishga tushirsangiz `changed=0` chiqishi kerak: bu idempotency'ning amaliy tekshiruvi.

### cloud-init: instance birinchi marta yoqilganda

Bulutda instance image'dan (AMI) ishga tushadi va birinchi boot'da cloud-init ishlaydi. U instance metadata servisidan (AWS'da `169.254.169.254` manzili) sozlamalarni va Terraform yoki API orqali berilgan user-data'ni o'qiydi. Eng keng tarqalgan user-data formati `#cloud-config` YAML: `packages`, `users`, `write_files`, `runcmd`. Bu Ansible o'rnini bosmaydi: cloud-init instance'ni bir marta, yoqilish paytida "bootstrap" qiladi (hostname, SSH kalitlari, dastlabki paketlar, konfiguratsiya fayllari), keyingi o'zgarishlarga aralashmaydi.

```mermaid
sequenceDiagram
    participant T as Terraform
    participant C as Bulut API
    participant I as Instance
    participant M as Metadata xizmati
    T->>C: RunInstances(ami, user_data)
    C->>I: image'dan boot
    I->>M: user-data va instance-id so'rovi
    M-->>I: #cloud-config
    Note over I: cloud-init: local, network, config, final bosqichlari
    I->>I: packages, write_files, runcmd (instance uchun bir marta)
```

### Immutable infrastructure: serverni sozlamaymiz, almashtiramiz

Immutable yondashuvda ishlayotgan serverga SSH bilan kirib o'zgartirilmaydi. O'zgarish kerak bo'lsa, yangi image yig'iladi (Packer yoki konteyner image), undan yangi server ko'tariladi, trafik unga o'tkaziladi va eskisi o'chiriladi. Kief Morris "ImmutableServer" maqolasida buni mutable serverlardagi tasodifiy farqlar (configuration drift) ga qarshi usul sifatida tasvirlaydi. Terraform bu modelga tabiiy mos: `ami` o'zgarsa resurs almashtiriladi, `create_before_destroy` bilan avval yangisi ko'tariladi.

| Yondashuv | Qachon ishlaydi | Kuchli tomoni | Kuchsiz tomoni |
|---|---|---|---|
| Ansible (mutable) | Ishlayotgan hostga o'zgarish kiritish, uzoq yashovchi VM'lar | Mavjud serverni image yig'masdan o'zgartirish, tez | Tasvirlanmagan narsa qoladi, drift yig'iladi |
| cloud-init | Birinchi boot sozlamalari | Qo'shimcha asbobsiz, user-data'da | Faqat birinchi boot, keyin o'zgarmaydi |
| Immutable | Avtoskeyling, tez almashtirish | Har server aynan bir xil, rollback = eski image | Image yig'ish vaqti, holatli (stateful) servislarga qiyin |

## Chuqurroq: idempotency'ning chegaralari

**Modul idempotent, `command` va `shell` emas.** `ansible.builtin.shell` ichidagi `echo ... >> file` har safar `changed` beradi, chunki Ansible bu buyruq nima qilishini bilmaydi. Himoya: `creates:` yoki `removes:` (fayl bor bo'lsa task o'tkazib yuboriladi), yoki `changed_when`. Imkon bo'lsa tayyor modulga o'ting.

**Ikki task bitta narsani boshqarsa, bir-biri bilan urishadi.** Eng keng tarqalgan xato: `template` butun faylni yozadi, undan keyin `lineinfile` yana bitta qator qo'shadi. Har ishga tushishda template qo'shilgan qatorni o'chiradi, lineinfile qaytaradi: ikkalasi ham har safar `changed`. Bunday playbook hech qachon `changed=0` ga kelmaydi va handler'lar har safar servisni restart qiladi. Fayl uchun bitta egasi bo'lishi kerak.

**Tasvirlanmagan holat tegilmaydi.** Ansible yoki boshqa configuration management faqat o'zi tasvirlagan kalitlarni tekshiradi. `srv-9` dagi `DEBUG=1` playbook'da yo'q bo'lsa, u qoladi. Haqiqiy tozalash uchun alohida `state: absent` task kerak. Bu CM'ning asosiy cheklovi: drift'ning faqat tasvirlangan qismini tuzatadi.

**Drift faqat siz ishga tushirganda tuzatiladi.** Ansible push modelida ishlaydi (boshqaruvchi ishga tushiradi). Kimdir faylni qo'lda o'zgartirsa, keyingi ishga tushirishgacha farq saqlanadi (GitOps controller'lar esa drift'ni doimiy tekshiradi: 80-dars). Tekshiruv uchun `--check --diff`: o'zgartirmasdan nima o'zgarishini va farqni ko'rsatadi. Agent modeli (Puppet, Chef) yoki `ansible-pull` vaqti-vaqti bilan o'zi tekshiradi.

**cloud-init modullarining ko'pi instance uchun bir marta ishlaydi.** `runcmd`, `write_files`, `packages` va `users` modullari `PER_INSTANCE` chastotasiga ega: user-data'ni o'zgartirib mavjud instance'ni qayta ishga tushirsangiz, odatda hech narsa bo'lmaydi, chunki instance-id o'zgarmagan. Shuning uchun cloud-init o'zgarishlarni yetkazish vositasi emas, birinchi boot vositasi.

**user-data va Terraform.** `aws_instance` ning user-data'sini o'zgartirish real AWS provider'da default holatda instance'ni almashtirmaydi (provider hujjatiga qarang: `user_data_replace_on_change`). Shuning uchun immutable usulda o'zgarish `ami` orqali kiritiladi, user-data esa kichik bootstrap bo'lib qoladi.

## Misol: idempotency, drift va almashtirish

### Skript va idempotent modul

Laboratoriyada Ansible emas, uning g'oyasi modellashtirilgan (buni o'zimiz yozgan kichik kod bilan ko'ramiz). `appendLine` skriptdagi `echo >>` ga, `lineInFile` va `pkg` esa idempotent modullarga mos. Har play'dan keyin Ansible kabi `ok` va `changed` sonini chop etamiz.

```ops run
type Host = { name: string; files: Record<string, string[]>; packages: string[] };
type Task = { name: string; apply: (h: Host) => boolean }; // true = o'zgartirdi

// Idempotent bo'lmagan "skript": har ishga tushganda qator qo'shadi.
const appendLine = (path: string, line: string): Task => ({
  name: `echo '${line}' >> ${path}`,
  apply: (h) => { (h.files[path] ??= []).push(line); return true; },
});
// Idempotent modul: kerakli holat bor bo'lsa, hech narsa qilmaydi.
const lineInFile = (path: string, line: string): Task => ({
  name: `lineinfile ${path}: ${line}`,
  apply: (h) => {
    const f = (h.files[path] ??= []);
    if (f.includes(line)) return false;
    f.push(line);
    return true;
  },
});
const pkg = (name: string): Task => ({
  name: `package ${name}`,
  apply: (h) => { if (h.packages.includes(name)) return false; h.packages.push(name); return true; },
});

function play(h: Host, tasks: Task[]): number {
  const changed = tasks.filter((t) => t.apply(h)).length;
  console.log(`${h.name.padEnd(8)} ok=${tasks.length - changed} changed=${changed}`);
  return changed;
}

const script = [appendLine("/etc/ingest-api/env", "LOG_LEVEL=info")];
const managed = [pkg("nginx"), lineInFile("/etc/ingest-api/env", "LOG_LEVEL=info")];

console.log("--- skript (echo >>):");
const a: Host = { name: "srv-a", files: {}, packages: [] };
play(a, script); play(a, script);
console.log(a.files["/etc/ingest-api/env"]);

console.log("--- idempotent modul:");
const b: Host = { name: "srv-b", files: {}, packages: [] };
play(b, managed); play(b, managed);
b.files["/etc/ingest-api/env"] = []; // kimdir qo'lda faylni tozaladi (drift)
play(b, managed);
```

```text
--- skript (echo >>):
srv-a    ok=0 changed=1
srv-a    ok=0 changed=1
[
  "LOG_LEVEL=info",
  "LOG_LEVEL=info"
]
--- idempotent modul:
srv-b    ok=0 changed=2
srv-b    ok=2 changed=0
srv-b    ok=1 changed=1
```

Skript ikkinchi ishga tushishda ham `changed=1` beradi va fayl ikki marta bir xil qatorni oladi. Idempotent variant birinchi marta `changed=2` (paket va qator), ikkinchi marta `changed=0`. Kimdir faylni tozalagach (drift), uchinchi ishga tushirish aynan o'sha bitta o'zgarishni qaytaradi. Ansible'da ham xuddi shunday. Real Ansible 2.22.1 (`ansible-core`, pip bilan o'rnatilgan, `localhost` ga `ansible_connection=local` bilan, hammasi `/tmp` ichidagi sinov katalogida) quyidagi playbook'ni ikki marta ishga tushiramiz:

```yaml
- name: ingest-api host
  hosts: ingest
  gather_facts: false
  vars:
    root: /tmp/l90/lab/srv
    api_port: 8080
    db_host: pg.internal
    log_level: info
  tasks:
    - name: katalog mavjud
      ansible.builtin.file:
        path: "{{ root }}/etc/ingest-api"
        state: directory
        mode: "0750"

    - name: env fayl shablondan yoziladi
      ansible.builtin.template:
        src: env.j2
        dest: "{{ root }}/etc/ingest-api/env"
        mode: "0640"
      notify: restart ingest-api

  handlers:
    - name: restart ingest-api
      ansible.builtin.debug:
        msg: "ingest-api qayta ishga tushirildi"
```

```bash
ansible-playbook site.yml
ansible-playbook site.yml
```

```text
TASK [katalog mavjud] **********************************************************
changed: [localhost]

TASK [env fayl shablondan yoziladi] ********************************************
changed: [localhost]

RUNNING HANDLER [restart ingest-api] *******************************************
ok: [localhost] => {
    "msg": "ingest-api qayta ishga tushirildi"
}

PLAY RECAP *********************************************************************
localhost                  : ok=3    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0

TASK [katalog mavjud] **********************************************************
ok: [localhost]

TASK [env fayl shablondan yoziladi] ********************************************
ok: [localhost]

PLAY RECAP *********************************************************************
localhost                  : ok=2    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

Ikkinchi ishga tushirishda `changed=0` va handler umuman chaqirilmadi. Endi kimdir faylga qo'lda `PORT=9999` qo'shsa, `--check --diff` ni ishga tushiramiz (fayl o'zgarmaydi, faqat ko'rsatiladi):

```bash
echo "PORT=9999" >> srv/etc/ingest-api/env
ansible-playbook site.yml --check --diff
```

```text
TASK [env fayl shablondan yoziladi] ********************************************
--- before: /tmp/l90/lab/srv/etc/ingest-api/env
+++ after: /root/.ansible/tmp/ansible-local-.../env.j2
@@ -2,4 +2,3 @@
 PORT=8080
 DB_HOST=pg.internal
 LOG_LEVEL=info
-PORT=9999

changed: [localhost]
...
PLAY RECAP *********************************************************************
localhost                  : ok=3    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

Oddiy ishga tushirish shu farqni tuzatadi va yana `changed=1`, keyingisi `changed=0`.

Ikki task bitta faylni boshqargandagi xato real chiqishda shunday ko'rindi. Shablon `LOG_LEVEL` qatorini o'z ichiga olmaydi, undan keyin `lineinfile` task qator qo'shadi:

```yaml
    - name: env fayl shablondan yoziladi
      ansible.builtin.template:
        src: env.j2
        dest: "{{ root }}/etc/env"

    - name: log darajasi qatori bor
      ansible.builtin.lineinfile:
        path: "{{ root }}/etc/env"
        line: LOG_LEVEL=info
```

```bash
ansible-playbook bad.yml
ansible-playbook bad.yml
```

```text
PLAY RECAP *********************************************************************
localhost                  : ok=3    changed=3    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0

TASK [katalog mavjud] **********************************************************
ok: [localhost]
TASK [env fayl shablondan yoziladi] ********************************************
changed: [localhost]
TASK [log darajasi qatori bor] *************************************************
changed: [localhost]
PLAY RECAP *********************************************************************
localhost                  : ok=3    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

Birinchi ishga tushirishda `changed=3` kutilgan natija. Ikkinchisida ham `changed=2` bo'lgani xato belgisi: `template` fayl mazmunini qayta yozadi (`LOG_LEVEL` yo'qoladi), `lineinfile` uni qaytaradi. Yechim shablonga `LOG_LEVEL={{ log_level }}` qatorini qo'shib `lineinfile` ni olib tashlash edi (yuqoridagi `site.yml` shunday yozilgan).

`shell` va `creates` farqi real chiqishda:

```bash
ansible-playbook cmd.yml
ansible-playbook cmd.yml
```

```text
TASK [migratsiya (shell, himoyasiz)] *******************************************
changed: [localhost]
TASK [migratsiya (creates bilan)] **********************************************
changed: [localhost]
...
TASK [migratsiya (shell, himoyasiz)] *******************************************
changed: [localhost]
TASK [migratsiya (creates bilan)] **********************************************
ok: [localhost]
```

### cloud-init: user-data sxemasini tekshirish

Real cloud-init 26.2 (Ubuntu 24.04 paketi, `schema` kichik buyrug'i bulutsiz ishlaydi). To'g'ri `#cloud-config` faylida `package_update: true`, `packages`, `users`, `write_files` va `runcmd` bor edi. Birinchi buyruq to'g'ri faylni, ikkinchisi `package_update` ning bitta harfi tushib qolgan nusxasini tekshirdi:

```bash
cloud-init schema -c user-data.yaml
cloud-init schema -c user-data.yaml --annotate
```

```text
Valid schema user-data.yaml
#cloud-config
package_updat: true		# E1
packages:
  - nginx
  - curl
...
```

`--annotate` xato qatorini `E1` belgisi bilan ajratadi, xabarning o'zi `Additional properties are not allowed ('package_updat' was unexpected)`. Bunday tekshiruv user-data'ni CI'da instance ko'tarmasdan turib ushlaydi. cloud-init modullarining chastotasi manba kodida ko'rinadi: `cc_runcmd.py`, `cc_write_files.py`, `cc_users_groups.py` va `cc_package_update_upgrade_install.py` fayllarining har birida `"frequency": PER_INSTANCE` yozilgan.

### Fleet: konvergensiya va tasvirlanmagan qoldiq

```ops run
type Host = { name: string; pkgs: Record<string, string>; env: Record<string, string> };
const desired = { pkgs: { node: "22.11", nginx: "1.26" }, env: { PORT: "8080", LOG_LEVEL: "info" } };

// Convergence: faqat tasvirlangan kalitlarni tekshiradi va tuzatadi. Tasvirlanmagan narsaga tegmaydi.
function converge(h: Host): number {
  let changed = 0;
  for (const [k, v] of Object.entries(desired.pkgs)) if (h.pkgs[k] !== v) { h.pkgs[k] = v; changed++; }
  for (const [k, v] of Object.entries(desired.env)) if (h.env[k] !== v) { h.env[k] = v; changed++; }
  return changed;
}
const fp = (h: Host) => ops.short(ops.digest({ pkgs: h.pkgs, env: h.env }));

// Uch server vaqt o'tishi bilan har xil holatga kelgan ("snowflake").
const fleet: Host[] = [
  { name: "srv-a", pkgs: { node: "20.9", nginx: "1.26" }, env: { PORT: "8080", LOG_LEVEL: "info" } },
  { name: "srv-b", pkgs: { node: "22.11", nginx: "1.24" }, env: { PORT: "3000" } },
  { name: "srv-c", pkgs: { node: "22.11", nginx: "1.26" }, env: { PORT: "8080", LOG_LEVEL: "debug", DEBUG: "1" } },
];
const before = fleet.map(fp);
const changed = fleet.map(converge);
ops.table(fleet.map((h, i) => ({ host: h.name, "oldin": before[i], "o'zgarish": changed[i], "keyin": fp(h), "ortiqcha kalit": Object.keys(h.env).filter((k) => !(k in desired.env)).join(",") || "-" })));

// Immutable yondashuv: server tuzatilmaydi, image'dan noldan quriladi.
const fresh = (name: string): Host => ({ name, pkgs: { ...desired.pkgs }, env: { ...desired.env } });
console.log("image'dan yangi serverlar:", ["srv-d", "srv-e", "srv-f"].map((n) => fp(fresh(n))).join(" "));
```

```text
 host  | oldin        | o'zgarish | keyin        | ortiqcha kalit
-------+--------------+-----------+--------------+----------------
 srv-a | f79e7713f700 | 1         | bcbec18651f8 | -
 srv-b | 5a80f08ac84a | 3         | bcbec18651f8 | -
 srv-c | 3ed6bc19de76 | 1         | de95129e4055 | DEBUG
image'dan yangi serverlar: bcbec18651f8 bcbec18651f8 bcbec18651f8
```

Uchala server ham snowflake edi. `srv-a` bitta, `srv-b` uchta o'zgarish bilan bir xil barmoq izi (`bcbec...`) ga keldi. `srv-c` esa tuzatildi, lekin tasvirlanmagan `DEBUG` kaliti qolgani uchun uning barmoq izi boshqacha. Image'dan yangi qurilgan serverlar esa uchalasi aynan bir xil: immutable yondashuvning mohiyati shu, tasvirlanmagan narsa hech qayerdan paydo bo'lmaydi.

### Immutable almashtirish Terraform'da

Uchta `aws_instance` yangi AMI'ga o'tkaziladi. `create_before_destroy` tufayli avval uchta yangi instance yaratiladi, keyin eskilari o'chiriladi (provayderlar laboratoriyada soxta AWS'ga o'xshash sxemalar, vaqt model soati).

```ops run
const cloud = new ops.tf.Cloud({ seed: 3 });
const cfg = `variable "ami" {
  type = string
}

resource "aws_instance" "api" {
  count         = 3
  ami           = var.ami
  instance_type = "t3.small"
  tags          = { Name = "ingest-api-\${count.index}", Image = var.ami }
  lifecycle {
    create_before_destroy = true
  }
}
`;
const ws = ops.tf.workspace({ files: { "main.tf": cfg }, vars: { ami: "ami-0a1b" }, cloud });
ws.apply();
ws.setVar("ami", "ami-0c2d");
const p = ws.plan();
console.log(p.text.split("\n").filter((l: string) => /^  # |^Plan:|forces/.test(l)).join("\n"));
const r = ws.apply(p);
console.log(r.timeline());
```

```text
  # aws_instance.api[0] must be replaced
      ~ ami                         = "ami-0a1b" -> "ami-0c2d" # forces replacement
  # aws_instance.api[1] must be replaced
      ~ ami                         = "ami-0a1b" -> "ami-0c2d" # forces replacement
  # aws_instance.api[2] must be replaced
      ~ ami                         = "ami-0a1b" -> "ami-0c2d" # forces replacement
Plan: 3 to add, 0 to change, 3 to destroy.
aws_instance.api[0] create                           |█████████████████████                             | 0s-30s
aws_instance.api[1] create                           |█████████████████████████                         | 0s-35s
aws_instance.api[2] create                           |█████████████████████                             | 0s-30s
aws_instance.api[0] (deposed object bc6bde81) delete |                     ████████████████████████████ | 30s-69s
aws_instance.api[2] (deposed object 9a10112e) delete |                     ████████████████████████████ | 30s-69s
aws_instance.api[1] (deposed object 169dc092) delete |                         █████████████████████████| 35s-70s
                                                      jami: 70s, parallelism=10
```

`ami` atributi `# forces replacement` bilan belgilangan: Terraform instance'ni joyida o'zgartira olmaydi, almashtiradi. Timeline'da hamma yangi instance'lar 0 soniyada boshlanadi va eskilari ularning tayyor bo'lishidan keyingina (`deposed object`) o'chadi. Shu davrda trafik yangi instance'larga ko'chirilishi mumkin (load balancer orqali: 91-darsda). Real tizimda bu vaqt image'ning ishga tushishiga bog'liq, modeldagi 30-35 soniya faqat o'quv qiymati.

### Mashq: ensureLine

Ansible `lineinfile` modulining qoidasini sof funksiya sifatida yozing: `regexp` mos kelgan qatorlardan oxirgisi almashtiriladi (real Ansible'da `PORT=1`, `LOG=a`, `PORT=2` va `regexp: '^PORT='` bilan oxirgi qator almashganini tekshirdik), mos qator bo'lmasa `line` oxiriga qo'shiladi. Starter har safar qo'shadi.

```ops run
type Result = { lines: string[]; changed: boolean };

// Ansible lineinfile'ning soddalashtirilgan nusxasi (sof funksiya).
// - regexp mos kelgan qatorlardan OXIRGISI line bilan almashtiriladi (u allaqachon line bo'lsa, o'zgarish yo'q).
// - mos qator yo'q bo'lsa: line fayl oxiriga qo'shiladi, lekin u allaqachon bor bo'lsa qo'shilmaydi.
// - kirish massivi o'zgartirilmaydi; changed - natija kirishdan farq qilsa true.
function ensureLine(lines: string[], regexp: RegExp, line: string): Result {
  // TODO: idempotent qiling: ikkinchi chaqiruv changed: false qaytarsin
  return { lines: [...lines, line], changed: true };
}

const env = ["NODE_ENV=production", "PORT=3000", "LOG_LEVEL=info"];
const r1 = ensureLine(env, /^PORT=/, "PORT=8080");
const r2 = ensureLine(r1.lines, /^PORT=/, "PORT=8080");
console.log(r1.lines.join(" | "), r1.changed);
console.log(r2.lines.join(" | "), r2.changed);
```

```ops test
check("mos qator yo'q: line oxiriga qo'shiladi", () => {
  const r = ensureLine(["A=1"], /^PORT=/, "PORT=8080");
  return r.changed && r.lines.join(",") === "A=1,PORT=8080";
});
check("mos qator bor: almashtiriladi, qator soni o'zgarmaydi", () => {
  const r = ensureLine(["A=1", "PORT=3000"], /^PORT=/, "PORT=8080");
  return r.changed && r.lines.join(",") === "A=1,PORT=8080";
});
check("ikkinchi chaqiruv changed: false (idempotency)", () => {
  const first = ensureLine(["PORT=1"], /^PORT=/, "PORT=8080");
  const second = ensureLine(first.lines, /^PORT=/, "PORT=8080");
  return first.changed && !second.changed && second.lines.join(",") === "PORT=8080";
});
check("bir nechta mos qator: faqat oxirgisi almashtiriladi", () => {
  const r = ensureLine(["PORT=1", "LOG=a", "PORT=2"], /^PORT=/, "PORT=8080");
  return r.lines.join(",") === "PORT=1,LOG=a,PORT=8080";
});
check("regexp mos kelmasa ham, line allaqachon bor bo'lsa qo'shilmaydi", () => {
  const r = ensureLine(["LOG=a", "PORT=8080"], /^NEVER=/, "PORT=8080");
  return !r.changed && r.lines.length === 2;
});
check("kirish massivi o'zgartirilmaydi", () => {
  const input = ["PORT=1"];
  ensureLine(input, /^PORT=/, "PORT=8080");
  return input.join(",") === "PORT=1";
});
```

## Qachon qo'llamaslik kerak

- **Ansible bilan har bir kichik o'zgarish uchun uzun playbook.** Agar sozlamalar o'nlab fayl va servisdan iborat bo'lsa va serverlar ko'p almashsa, image yig'ib almashtirish oddiyroq: playbook "yangi server tayyorlash" ni image yig'ish vaqtida bajaradi, ishlayotgan serverga tegmaydi.
- **cloud-init'ga hamma narsani yuklash.** User-data uzun skriptga aylansa, uni test qilish va sinab ko'rish qiyin. Birinchi boot'da faqat instance'ga xos narsalar (hostname, kalit, muhit fayli) bo'lsin, qolgani image ichida.
- **Immutable yondashuv holatli (stateful) serverlarga.** PostgreSQL'ni har deploy'da almashtirib bo'lmaydi: ma'lumot diskda yashaydi. Bunday serverlar uchun mutable yoki boshqariladigan servis (RDS) tanlanadi, ma'lumot esa alohida volume'da turadi.
- **`shell` va `command` ni odatiy vosita qilish.** Ularning idempotency'sini o'zingiz ta'minlaysiz (`creates`, `changed_when`). Tayyor modul bo'lsa, shuni afzal ko'ring.
- **Ansible va Terraform chegarasini aralashtirish.** Terraform infratuzilma obyektlarini yaratadi (VPC, instance, DNS), Ansible yoki image esa ularning ichini sozlaydi. Terraform ichida provisioner orqali playbook yurgizish mumkin, lekin HashiCorp hujjatida provisioner'lar oxirgi chora deb ataladi va ularning natijasi state'da kuzatilmaydi.

## Production'da

- **Idempotency'ni CI'da tekshiring.** Playbook'ni toza hostga ikki marta ishga tushiring: ikkinchi `PLAY RECAP` da `changed=0` bo'lishi kerak. Aks holda task'lardan biri idempotent emas yoki ikkitasi urishmoqda.
- **`--check --diff` ni deploy'dan oldin ishga tushiring**, ayniqsa drift'ni topish uchun: qo'lda o'zgartirilgan fayl diff'da ko'rinadi.
- **User-data sxemasini tekshiring:** `cloud-init schema -c user-data.yaml` CI'da ishlaydi va instance ko'tarmasdan xatoni topadi.
- **Qo'lda SSH bilan o'zgartirishni qoida bilan cheklang.** Immutable muhitda SSH faqat tekshiruv uchun. O'zgarish kerak bo'lsa, kod va yangi image.
- **Image'ni versiyalang va eski versiyani saqlang.** Rollback shunda eski image'ga qaytish bo'ladi, bu 82-darsdagi avtomatik rollback g'oyasiga o'xshash.
- **Server uchun "hayot muddati" belgilang.** Hamma instance'larni haftada yoki oyda bir almashtirish drift'ni tabiiy ravishda yo'qotadi va almashtirish jarayonini doim sinovdan o'tkazib turadi.

## Xulosa

- Configuration management (Ansible) ishlayotgan serverni tavsiflangan holatga keltiradi: modul avval holatni tekshiradi va faqat farq bo'lsa `changed` beradi. Yaxshi playbook ikkinchi ishga tushishda `changed=0` beradi.
- `shell` va `command` o'zi idempotent emas, `creates` yoki `changed_when` kerak. Bitta fayl uchun bitta egasi: `template` va `lineinfile` bir faylni boshqarsa, har safar `changed` chiqadi.
- Configuration management faqat tasvirlangan holatni tuzatadi: tasvirlanmagan qoldiq (`DEBUG=1`) qoladi va drift keyingi ishga tushirishgacha saqlanadi.
- cloud-init instance'ni birinchi boot'da user-data bilan sozlaydi, modullari asosan instance uchun bir marta ishlaydi. Sxemasini `cloud-init schema` bilan CI'da tekshirish mumkin.
- Immutable infrastructure serverni o'zgartirmaydi, yangi image'dan almashtiradi. Terraform'da `ami` o'zgarishi almashtirishni majburlaydi, `create_before_destroy` esa uzilishsiz o'tishni beradi.
- Qaysi vositani tanlash holatga bog'liq: uzoq yashovchi va holatli serverlar uchun configuration management, stateless va tez almashadiganlar uchun immutable, birinchi boot uchun cloud-init.
