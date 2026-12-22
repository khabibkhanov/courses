---
n: 13
slug: linux-auditd
title: "Linux audit: auditd qoidalari, syscall va execve yozuvlari"
summary: "Linux audit tizimi qanday ishlaydi: kernel qoidalari, bitta hodisaning bir necha yozuvi, auid va sessiya, hex kodlangan argumentlar. Laboratoriyada persistence va web server ostidagi buyruqlar izi o'qiladi va keng tarqalgan auid filtri web shell'ni nega ko'rmasligi ko'rsatiladi."
duration: 55
sources:
  - id: man-auditd
    note: "auditd kernel yozuvlarini diskka yozadi, ausearch va aureport, augenrules va rules.d"
  - id: man-auditctl
    note: "Qoida sintaksisi, -w eskirgan, -a always,exit, -e 2, -b, -f, -s holati va lost hisoblagichi"
  - id: man-audit-rules
    note: "Qoida ro'yxatlari, birinchi mos kelgan qoida, never qoidalari tepada, auid o'rnatilmagan qiymati 4294967295, arch b32 va b64, aureport bilan yorliqlar bo'yicha hisobot, syscall'larni birlashtirish"
  - id: man-ausearch
    note: "--key, --loginuid, --session, --start, --interpret, msg=audit(vaqt:seriya) shakli"
quiz:
  - q: "`auid=1002 uid=0` yozuvi nimani bildiradi?"
    options:
      - "1002 bilan kirgan akkaunt hozir root huquqida ishlayapti"
      - "root kirib, `su` bilan 1002 ga o'tilgan"
      - "`uid=0` esa 1002 ning amali rad etilganini bildiradi"
      - "Loginsiz xizmat root nomidan ishlagan"
    answer: 0
    explain: "`auid` (loginuid) kirish paytida o'rnatiladi va `sudo` yoki `su` bilan o'zgarmaydi. `uid` hozirgi huquqni ko'rsatadi. Shu juftlik 'root nima qildi' emas, 'kim root sifatida qildi' savoliga javob beradi."
  - q: "Qoidada `-F auid>=1000 -F auid!=unset` bor. Web server jarayonidan ishga tushgan buyruq bu qoidaga tushadimi?"
    options:
      - "Ha: web serverning `uid=33` qiymati 1000 dan kichik, demak xizmat buyrug'i sifatida o'tadi"
      - "Ha: `execve` har qaysi jarayonda mos keladi"
      - "Yo'q: loginsiz ishga tushgan xizmatning `auid` qiymati o'rnatilmagan"
      - "Faqat buyruq root huquqida ishlasa, chunki audit root amallarini doim yozadi"
    answer: 2
    explain: "Daemonlar loginsiz ishga tushadi va auid'i 4294967295 (unset). Interaktiv faoliyat filtri aynan ularni chiqarib tashlaydi, shuning uchun xizmat foydalanuvchilari uchun alohida qoida kerak."
  - q: "Bitta buyruq uchun audit logida `SYSCALL`, `EXECVE` va `PROCTITLE` satrlari bor. Ularni nima bog'laydi?"
    options:
      - "Bir xil `node=` host nomi"
      - "`msg=audit(vaqt:seriya)` dagi bir xil vaqt va seriya raqami"
      - "Takrorlanadigan `pid` qiymati"
      - "Satrlarning faylda doim ketma-ket, yonma-yon kelishi"
    answer: 1
    explain: "Bitta hodisa bir nechta yozuvga bo'linadi va ular vaqt hamda seriya raqami bo'yicha yig'iladi. Satrlar orasiga boshqa hodisa yozuvlari tushishi mumkin, shuning uchun ketma-ketlikka tayanib bo'lmaydi."
  - q: "`a2=6563686F202273616C6F6D22` kabi qiymat nimani bildiradi?"
    options:
      - "Argument shifrlangan, kalit `auditd` da"
      - "Argument ataylab yashirilgan, hex ko'rinish obfuskatsiya belgisi hisoblanadi"
      - "Bo'sh joy yoki qo'shtirnoqli argument hex yozilgan, `ausearch -i` ochadi"
      - "Argument ikkilik fayl mazmuni, shuning uchun uni matnga aylantirib bo'lmaydi"
    answer: 2
    explain: "Kernel bo'sh joy, qo'shtirnoq yoki ko'rinmas bayt bor qiymatni hex qiladi. Bu log yozuvi buzilmasligi uchun, shubha belgisi emas."
  - q: "`auditctl -s` da `lost 1500` chiqdi. Eng to'g'ri xulosa?"
    options:
      - "Ishga tushgandan beri 1500 hodisa hech bir qoidaga mos kelmagan, bu odatiy"
      - "Kernel 1500 ta yozuvni tashlagan: shu davrdagi iz to'liq emas"
      - "1500 ta yozuv hali navbatda kutyapti, `auditd` ularni keyinroq diskka yozadi"
      - "`auditd` 1500 ta eski yozuvni rotatsiyada o'chirgan, ular arxivdan tiklanadi"
    answer: 1
    explain: "`lost` - kernel tashlagan yozuvlar soni (odatda navbat to'lgani uchun), navbatda kutayotganlar esa `backlog` da ko'rinadi. Qoidalarni toraytiring, backlog limitini oshiring va bu davr uchun 'iz yo'q' degan xulosani chiqarmang."
  - q: "Qoida ro'yxatida umumiy `always` qoidasidan keyin shovqinli jarayon uchun `never` qoidasi turibdi. Nima bo'ladi?"
    options:
      - "`never` o'rnidan qat'i nazar doim ustun"
      - "Ikkala qoida ham ishlaydi: hodisa yoziladi, keyin `never` uni logdan o'chiradi"
      - "Kernel qoidalar faylini rad etadi"
      - "Birinchi mos qoida hal qiladi: hodisa yozilaveradi, `never` kech qolgan"
    answer: 3
    explain: "Qoidalar tartib bilan tekshiriladi va birinchi mosi hal qiladi. Istisnolarni umumiy qoidadan oldin yozing."
task:
  title: "Audit matnidan persistence va xizmat buyruqlarini ajratish"
  prompt: |
    `triage(text)` funksiyasini yozing. U xom audit matnini oladi (`soc.logs.parseAudit` yordamida; har hodisada `types`, `fields` (masalan `auid`, `uid`), `argv` va `paths` (`name`, `nametype`) bor) va topilmalar ro'yxatini hodisalar tartibida qaytaradi:

    - `PATH` yozuvi `nametype=CREATE` va fayl `/etc/cron.d/` yoki `/etc/systemd/system/` ichida, yoki `/.ssh/authorized_keys` bilan tugasa: `"persist:<yo'l>"`.
    - `EXECVE` hodisasida `auid` `4294967295` (o'rnatilmagan) va `uid` `0` emas: `"service-exec:<argv bo'sh joy bilan>"`.

    Qolgan hodisalar ro'yxatga kirmaydi.
  lang: ts
  starter: |
    function triage(text: string): string[] {
      const out: string[] = [];
      for (const ev of soc.logs.parseAudit(text)) {
        // TODO: persistence joylari va xizmat foydalanuvchisi buyruqlarini ajrating
        if (ev.fields.uid !== "0") out.push("service-exec:" + ev.argv.join(" "));
      }
      return out;
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, noise: 0, scenarios: ["linux-persistence", "web-shell"] });
    const audit = day.of("auditd").map((e) => soc.logs.render(e)).join("\n");
    console.log(triage(audit));
  solution: |
    function triage(text: string): string[] {
      const out: string[] = [];
      const watched = (p: string) => p.startsWith("/etc/cron.d/") || p.startsWith("/etc/systemd/system/") || p.endsWith("/.ssh/authorized_keys");
      for (const ev of soc.logs.parseAudit(text)) {
        for (const p of ev.paths) if (p.nametype === "CREATE" && watched(p.name)) out.push("persist:" + p.name);
        if (ev.types.includes("EXECVE") && ev.fields.auid === "4294967295" && ev.fields.uid !== "0") out.push("service-exec:" + ev.argv.join(" "));
      }
      return out;
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, noise: 0, scenarios: ["linux-persistence", "web-shell"] });
    const audit = day.of("auditd").map((e) => soc.logs.render(e)).join("\n");
    console.log(triage(audit));
  solutionNotes: |
    - `parseAudit` yozuvlarni `vaqt:seriya` bo'yicha yig'adi va hex qiymatlarni ochadi, o'zingiz satr bo'ylab ishlamang.
    - Persistence uchun `CREATE` talab qilinadi: oddiy o'qish emas, yangi nom paydo bo'lishi.
    - `auid` unset bo'lishi o'zi hujum emas (daemonlar doim shunday), shuning uchun natija "ko'rib chiqiladigan topilma".
    - Ro'yxat qisqa: real tizimda `/etc/crontab`, foydalanuvchi crontab'lari, systemd user unit'lari va boshqa joylar ham inventarga kiradi (54-darsda).
  checklist:
    - "bir hodisaning yozuvlari birlashtirilgan"
    - "hex argumentlar o'qiladigan holda chiqadi"
    - "root daemon buyrug'i service-exec emas"
    - "persistence uchun CREATE talab qilinadi"
---

## Muammo

Serverdagi `dev-panel` da web server ostida kutilmagan buyruqlar ishlagan bo'lishi mumkin. Access logda shubhali `POST` so'rovlari bor, ammo ular server ichida nima qilganini ko'rsatmaydi. `auth.log` ham jim: hech kim SSH bilan kirmagan, `sudo` ham ishlatilmagan. SSH va ilova loglari bu darajadagi ishni ko'rmaydi.

Linux **audit** tizimi kernel ichida turadi va tizim chaqiruvlari (syscall) darajasida yozadi: qaysi dastur ishga tushdi, qaysi fayl yaratildi, buni kim boshlagan sessiyada qilgan. Narxi: sozlamasi murakkab, hajmi katta, va noto'g'ri filtr aynan kerakli hodisani tashlab yuboradi.

## Asosiy g'oya

### Kim nima qiladi

```mermaid
flowchart LR
  R["audit qoidalari (auditctl, augenrules)"] --> K["kernel audit filtri"]
  P["jarayon: syscall"] --> K
  K --> D["auditd"]
  D --> L["/var/log/audit/audit.log"]
  L --> S["ausearch, aureport, SIEM"]
```

Qoidalar kernelga yuklanadi. Hodisa mos kelsa, kernel uni navbatga qo'yadi, `auditd` esa diskka yozadi. `augenrules` `/etc/audit/rules.d/` dagi fayllardan yagona qoidalar faylini yig'adi.

### Qoida sintaksisi

Zamonaviy shakl `-a always,exit` bilan syscall qoidasi. Eski `-w` watch shakli eskirgan deb e'lon qilingan.

```text
## bostirish qoidalari tepada
-a never,exit -F arch=b64 -F exe=/usr/local/bin/health-check

## odam boshlagan sessiyalardagi buyruqlar
-a always,exit -F arch=b64 -S execve -F auid>=1000 -F auid!=unset -k exec
## web server foydalanuvchisi ishga tushirgan buyruqlar
-a always,exit -F arch=b64 -S execve -F uid=33 -k web-exec
## persistence joylariga yozish
-a always,exit -F arch=b64 -F dir=/etc/cron.d -F perm=wa -k persist
-a always,exit -F arch=b64 -F dir=/etc/systemd/system -F perm=wa -k persist
## konfiguratsiyani qulflash, oxirgi satr
-e 2
```

Bu namuna, tayyor to'plam emas: yo'llar va foydalanuvchi raqami sizning muhitingizga mos bo'lsin. `-k` kaliti keyin qidirish uchun yorliq. Bir qoidada `arch` ko'rsating: 32 va 64 bitli syscall raqamlari farq qiladi, shuning uchun 64 bitli tizimda `b32` uchun alohida qoida ham kerak bo'ladi. `-e 2` konfiguratsiyani qulflaydi: o'zgartirish urinishi rad etiladi va qoidalarni faqat hostni qayta ishga tushirib o'zgartirish mumkin.

Qoidalar tartib bilan tekshiriladi va **birinchi mos kelgani** ishlaydi. Shuning uchun istisnolar (`never`) umumiy qoidalardan oldin turadi.

### Bitta hodisa, bir necha yozuv

```text
type=SYSCALL   msg=audit(1773090110.000:4): arch=c000003e syscall=59 success=yes auid=1002 uid=0 exe="/usr/bin/systemctl" key="exec"
type=EXECVE    msg=audit(1773090110.000:4): argc=4 a0="systemctl" a1="enable" a2="--now" a3="net-helper.service"
type=PROCTITLE msg=audit(1773090110.000:4): proctitle=73797374...
```

`msg=audit(vaqt:seriya)` ikkala son ham bir xil bo'lsa, bu bitta hodisa. `SYSCALL` kim va qaysi dastur, `EXECVE` argumentlar, `PATH` tegilgan fayl, PROCTITLE esa buyruq satrining xom nusxasi. `syscall=59` `x86_64` da `execve`, `257` esa `openat`.

## Chuqurroq: auid, sessiya, kodlash va yo'qotish

### auid va ses

`uid` hozir qaysi huquqda ishlayotganini bildiradi va `sudo` bilan o'zgaradi. `auid` (loginuid) tizimga kirgan paytda o'rnatiladi va o'zgarmaydi. Shu juftlik "root nima qildi" savolini "kim root sifatida qildi" savoliga aylantiradi. Loginsiz ishga tushgan jarayonlarda `auid` o'rnatilmagan bo'lib, `4294967295` (-1) ko'rinadi.

Har login sessiyasiga `ses` raqami beriladi. `ausearch --session N` shu sessiyaning hamma hodisasini yig'adi, `--loginuid` esa akkaunt bo'yicha. `auid` to'g'ri bo'lishi uchun kirish nuqtalari (`sshd` va boshqalar) PAM'da `pam_loginuid` bilan sozlangan bo'lishi kerak.

### Hex kodlash

Argumentda bo'sh joy, `"` yoki ko'rinmas bayt bo'lsa, kernel qiymatni hex ko'rinishida yozadi: aks holda bitta argument ichidagi bo'sh joy satr tuzilishini buzardi. `proctitle` ichida argumentlar nol bayt bilan ajratilgani uchun u deyarli doim hex bo'ladi. O'qish uchun `ausearch -i`. Eslatma: `-i` UID'larni ismga qidiruv bajarilayotgan mashinadagi ro'yxat bo'yicha aylantiradi (yozuvlar "enriched" bo'lmasa), boshqa mashinada noto'g'ri nom chiqishi mumkin.

```bash
sudo ausearch --key persist --start today --interpret
sudo ausearch --loginuid 1002 --start recent
sudo auditctl -s
```

### Yo'qotish

Kernel navbati to'lsa, hodisa tashlanadi. `-b` navbat chegarasini belgilaydi (kernel standarti 64, tarqatma qoidalari odatda kattaroq qo'yadi), `-f` xato holatidagi xatti-harakatni (0 jim, 1 printk, 2 panic). `auditctl -s` dagi `lost` tashlangan yozuvlar soni, `backlog` navbatda kutayotganlar. `lost` noldan katta bo'lsa, shu davrdagi "iz yo'q" xulosasi asossiz.

### auth.log va audit: qaysi savolga kim javob beradi

| Savol | `auth.log` (12-dars) | audit |
|---|---|---|
| Kim, qayerdan kirdi | Ha: akkaunt, manzil, usul | Kirish yozuvlari bor, lekin asosiy manba emas |
| `sudo` bilan nima qilindi | Faqat `sudo` ga berilgan buyruq satri | Har `execve`, shell ichidan chaqirilganlari ham |
| Qaysi fayl o'zgardi | Yo'q | Kuzatilgan yo'llar uchun ha |
| Login qilmagan xizmat nima ishga tushirdi | Yo'q | Qoida yozilgan bo'lsa ha |
| Hajm va sozlash narxi | Kichik | Katta |

Ikki manba bir-birini almashtirmaydi. Odatda tergov `auth.log` dan boshlanadi (kim, qachon kirdi), keyin audit bilan davom etadi (kirgandan keyin nima qildi). Bog'lovchi kalitlar: host, akkaunt, vaqt oralig'i va audit tomonda `ses`. Akkaunt nomi bilan `auid` raqamini solishtirish uchun o'sha hostdagi foydalanuvchilar ro'yxati kerak, shuning uchun asset va identity ma'lumotini oldindan yig'ib qo'ying (25-darsda boyitish).

### Qoidani savoldan boshlash

Qoidani "nimani yozsak bo'ladi" emas, "qaysi savolga javob kerak" dan yozing.

| Savol | Qoida turi | `-k` yorlig'i |
|---|---|---|
| Kim root sifatida buyruq berdi | `execve`, `auid>=1000`, `auid!=unset` | `exec` |
| Xizmat foydalanuvchisi dastur ishga tushirdimi | `execve`, `uid=<xizmat>` | `web-exec` |
| Persistence joyi o'zgardimi | `dir=...`, `perm=wa` | `persist` |
| Akkaunt fayli o'zgardimi | `/etc/passwd`, `/etc/shadow`, `/etc/sudoers` ga `perm=wa` | `identity` |
| Ruxsat rad etilgan urinishlar | fayl ochish syscall'lari, `-F exit=-EACCES` | `access` |

Oxirgi qatorga e'tibor bering: audit muvaffaqiyatsiz chaqiruvni ham yozishi mumkin. `success=no` hodisalar ko'pincha oddiy xato, lekin bir jarayonning ketma-ket ko'p rad etilishi razvedka belgisi bo'lishi mumkin. Ularni alohida yorliq bilan yozing va alohida tahlil qiling.

Yorliq keyin qidiruvning eng qulay kaliti bo'ladi:

```bash
sudo auditctl -l
sudo ausearch --key identity --start this-week --interpret
sudo aureport --start this-week --key --summary
```

`auditctl -l` kernelda **amalda yuklangan** qoidalarni ko'rsatadi: fayldagi matn bilan yuklangan holat farq qilsa, qoida ishlamayotganini shu yerda ko'rasiz. `aureport --key --summary` qaysi yorliqlar ko'p ishlayotganini beradi; shovqinli qoidani shu ro'yxatdan topasiz.

### Ishlash va hajm

Har syscall qoidasi kernelda har chaqiruvda tekshiriladi, shuning uchun qancha ko'p qoida, shuncha qimmat. Bir xil filtrli syscall'larni bitta qoidaga yig'ing, keng `-S` siz qoidadan saqlaning va shovqinli, ishonchli jarayonlarni tepadagi `never` qoidasi bilan chiqarib tashlang. Istisno o'zi ko'r nuqta: chiqarib tashlangan binar'ni kim o'zgartirishi mumkinligini tekshiring va o'sha faylga yozishni alohida kuzating.

Yig'uvchi tomonda ham qiyinchilik bor: bitta hodisa bir necha satr. Agent ularni `vaqt:seriya` bo'yicha birlashtirib yuborsa, SIEM'da bitta yozuvda ham kim, ham nima bo'ladi. Satrma-satr yuborilsa, "`auid=1002` va `/etc/cron.d`" kabi so'rov hech qachon ishlamaydi, chunki ikki shart ikki xil satrda (28-darsdagi korrelyatsiya muammosining eng kichik ko'rinishi).

## Misol: persistence va web server ostidagi buyruqlar

> **Ta'lim maqsadida.** Persistence yozuvlari va web server ostidagi buyruqlar bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) va 278-6-moddasi (Zarar keltiruvchi dasturlar) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Xom matndan jadvalga

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, noise: 0, scenarios: ["linux-persistence", "web-shell"] });
const text = day.of("auditd").map((e) => soc.logs.render(e)).join("\n");
console.log(text.split("\n").slice(0, 3).join("\n"));
const rows = soc.logs.parseAudit(text).map((e) => ({
  host: e.node!, auid: e.fields.auid, uid: e.fields.uid,
  nima: e.paths.length ? e.paths[0].name : e.argv.join(" "),
}));
soc.table(rows);
```

```text
node=app01 type=SYSCALL msg=audit(1773090000.000:1): arch=c000003e syscall=257 success=yes exit=0 auid=1002 uid=0 comm="tee" exe="/usr/bin/tee" key="persist"
node=app01 type=PATH msg=audit(1773090000.000:1): item=0 name="/etc/cron.d/sys-check" nametype=CREATE
node=app01 type=PROCTITLE msg=audit(1773090000.000:1): proctitle="/usr/bin/tee"
 host      | auid       | uid | nima
-----------+------------+-----+-------------------------------------------
 app01     | 1002       | 0   | /etc/cron.d/sys-check
 app01     | 1002       | 0   | /home/deploy/.ssh/authorized_keys
 app01     | 1002       | 0   | /etc/systemd/system/net-helper.service
 app01     | 1002       | 0   | systemctl enable --now net-helper.service
 dev-panel | 4294967295 | 33  | id
 dev-panel | 4294967295 | 33  | uname
 dev-panel | 4294967295 | 33  | cat /etc/passwd
 dev-panel | 4294967295 | 33  | ps
```

Birinchi uch satr bitta hodisa: fayl yaratildi (`PATH`), uni `tee` yozdi, `auid=1002`, `uid=0`. Jadvalda ikki guruh ko'rinadi. `app01` da `auid=1002` (tizimga kirgan odam) root huquqida `cron`, SSH kaliti va systemd unit yaratgan va keyin xizmatni yoqqan. `dev-panel` da esa `auid=4294967295`, `uid=33` (web server foydalanuvchisi) `id`, `uname`, `cat /etc/passwd`, `ps` ni ishga tushirgan: PHP jarayonidan buyruq chiqishi odatiy emas. Modelda `ses` va `ppid` yozilmaydi; real auditd ularni beradi.

### Filtr nimani ko'rmaydi

Ko'p qo'llanmalardagi "faqat odamlarni yozamiz" filtri: `auid>=1000` va `auid!=unset`. Shu filtrni yuqoridagi hodisalarga qo'llaymiz.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, noise: 0, scenarios: ["linux-persistence", "web-shell"] });
const events = day.of("auditd");
const human = events.filter((e) => Number(e.data.auid) >= 1000 && Number(e.data.auid) !== 4294967295);
const both = events.filter((e) => human.includes(e) || Number(e.data.uid) === 33);
for (const [label, list] of [["faqat odam filtri", human], ["+ uid=33 qoidasi", both]] as const) {
  const s = day.score(list, events);
  console.log(`${label}: ${list.length} hodisa, recall ${s.recall}, o'tib ketdi ${s.fn}`);
}
console.log(events.filter((e) => !human.includes(e)).map((e) => (e.data.argv as string[]).join(" ")));
```

```text
faqat odam filtri: 4 hodisa, recall 0.5, o'tib ketdi 4
+ uid=33 qoidasi: 8 hodisa, recall 1, o'tib ketdi 0
[
  "id",
  "uname",
  "cat /etc/passwd",
  "ps"
]
```

Odam filtri web server ostidagi to'rt buyruqning birortasini ham ushlamaydi. Ko'r nuqtani yopadigan qoida xizmat foydalanuvchilari uchun alohida `execve` yozish: web server, ilova va navbat ishchisi odatda o'z binar'idan tashqari dasturni kam ishga tushiradi, shuning uchun hajm kichik bo'ladi. Har xizmatning `uid` raqamini o'z serveringizdan oling: 33 faqat shu modeldagi qiymat.

### Soxta signal qayerdan keladi

Jadvaldagi har bir qatorning zararsiz egizagi bor. Paket yangilanishi `/etc/systemd/system` ga unit yozadi. Konfiguratsiya boshqaruvi vositasi `cron` fayllarini va SSH kalitlarini muntazam yaratadi. Deploy skripti xizmat foydalanuvchisi ostida tashqi dastur chaqirishi mumkin. Shuning uchun topilmani uch savol bilan tekshiring: kim boshlagan (`auid`), qaysi dastur yozgan (`exe`), va o'sha vaqtda tasdiqlangan o'zgarish bormi. Uchalasiga javob hujjatda topilsa, bu kutilgan ish; topilmasa, eskalatsiya qilinadi. Istisnoni "shu binar doim xavfsiz" deb emas, "shu akkaunt, shu yo'l, shu vaqt oynasi" deb tor yozing.

### Mashq: topilmalarni ajratish

```soc run
function triage(text: string): string[] {
  const out: string[] = [];
  for (const ev of soc.logs.parseAudit(text)) {
    // TODO: persistence joylari va xizmat foydalanuvchisi buyruqlarini ajrating
    if (ev.fields.uid !== "0") out.push("service-exec:" + ev.argv.join(" "));
  }
  return out;
}

const day = soc.day({ date: "2026-03-10", seed: 7, noise: 0, scenarios: ["linux-persistence", "web-shell"] });
const audit = day.of("auditd").map((e) => soc.logs.render(e)).join("\n");
console.log(triage(audit));
```

```soc test
const rec = (id: number, auid: number, uid: number, body: string) =>
  `node=h type=SYSCALL msg=audit(5.000:${id}): arch=c000003e syscall=59 success=yes exit=0 auid=${auid} uid=${uid} exe="/bin/x" key="k"\n` + body.replace(/ID/g, String(id));
const exec = (args: string) => `node=h type=EXECVE msg=audit(5.000:ID): ${args}`;
const path = (name: string, type: string) => `node=h type=PATH msg=audit(5.000:ID): item=0 name="${name}" nametype=${type}`;
check("ssenariyda uchta persist va to'rtta xizmat buyrug'i", () => { const r = triage(audit); return r.filter((x) => x.startsWith("persist:")).length === 3 && r.filter((x) => x.startsWith("service-exec:")).length === 4; });
check("hex argument ochiladi", () => triage(rec(1, 4294967295, 33, exec(`argc=2 a0="sh" a1=612062`))).join() === "service-exec:sh a b");
check("root daemon xizmat buyrug'i emas", () => triage(rec(2, 4294967295, 0, exec(`argc=1 a0="cron"`))).length === 0);
check("odam sessiyasi xizmat buyrug'i emas", () => triage(rec(3, 1002, 33, exec(`argc=1 a0="id"`))).length === 0);
check("o'qish persistence emas", () => triage(rec(4, 1002, 0, path("/etc/cron.d/x", "NORMAL"))).length === 0);
check("yaratilgan authorized_keys persistence", () => triage(rec(5, 1002, 0, path("/root/.ssh/authorized_keys", "CREATE"))).join() === "persist:/root/.ssh/authorized_keys");
```

### Muammodagi holatga qaytish

`dev-panel` misolida tahlilchining xulosasi: "web server foydalanuvchisi (`uid=33`, `auid` unset) ostida to'rtta buyruq ishlagan; ularni web so'rovlari vaqti bilan solishtirish kerak. `auditd` ota jarayonni bersa, u tekshiriladi. Buyruqlardan biri akkauntlar ro'yxatini o'qigan. Fayl mazmuni yoki tashqariga chiqqani haqida bu loglarda dalil yo'q". E'tibor bering: xulosa ko'rilgan narsani aytadi va qaysi dalil yetishmasligini yozadi. Keyingi qadam host ajratish qarori (86-dars) va web server playbook'i (91-dars).

## Qachon qo'llamaslik kerak

Audit kuchli, lekin har joyga va har darajada kerak emas. Qaysi hostda qanchalik batafsil yozishni asset qiymati va javob berilishi kerak bo'lgan savollar belgilaydi: tashqariga ochiq server va ma'lumot bazasi hosti uchun to'liqroq, bir martalik sinov mashinasi uchun minimal to'plam. Quyidagi xatolardan saqlaning.

**Hamma syscall'ni yozish.** Hajm va ishlash narxi juda katta. `-S` ko'rsatilmagan qoida barcha syscall'ga tushadi; aniq syscall va filtr tanlang.

**Konteynerlar va yuqori yuklamali xizmatda sinovsiz yoqish.** Har `execve` qimmat bo'lishi mumkin; o'lchang.

**Audit'ni yagona dalil deb bilish.** Qoida yo'q bo'lsa, hodisa yo'q. Root huquqiga ega tomon qoidalarni o'zgartirishi mumkin; `-e 2` qulflaydi, lekin yozuvlarni markazga yubormasangiz, mahalliy fayl yagona nusxa bo'lib qoladi.

**Buyruq argumentlarini tekshirmasdan markazga yuborish.** Ularda parol va token bo'lishi mumkin (9-darsdagi maskalash). Kirish huquqini cheklang.

**Shaxsiy faoliyatni kerakmas darajada kuzatish.** Har buyruqni yozish xodim ishini kuzatishdir: maqsad, asos va kim ko'rishi yozma bo'lsin.

## Amalda nima qilish kerak

- Qoidalarni `rules.d/` da versiyalang, har o'zgarishni ko'rib chiqing, `augenrules` bilan yuklang.
- Kamida: odam sessiyalarining `execve` va xizmat foydalanuvchilarining `execve` si, persistence joylariga yozish, akkaunt fayllariga yozish.
- `auditctl -s` dagi `lost` ni monitoringga qo'shing.
- Tergovda `ausearch --session` bilan butun sessiyani yig'ing, bitta satr bilan cheklanmang.
- Har yangi qoidani zararsiz sinov buyrug'i bilan tekshiring: hodisa paydo bo'ldimi va kutilgan kalit bilanmi.
- Qoidalar faylining o'ziga va `auditd` sozlamasiga yozishni ham kuzating, xizmat to'xtab qolsa esa jim manba ogohlantirishi chiqsin (30-dars).

## Xulosa

- Audit kernel darajasida yozadi: bitta hodisa `vaqt:seriya` bilan bog'langan bir necha yozuv.
- `auid` kirgan odamni, `uid` hozirgi huquqni ko'rsatadi; `ses` sessiyani bog'laydi.
- Hex qiymat shubha emas, kodlash qoidasi; `ausearch -i` ochadi.
- Odam filtri xizmat jarayonlarini ko'rmaydi: ular uchun alohida qoida kerak.
- Keyingi dars Windows Event Log: boshqa operatsion tizim, boshqa identifikatorlar.
