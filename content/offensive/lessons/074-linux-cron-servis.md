---
n: 74
slug: linux-cron-servis
title: "Linux: cron, servislar, yozish ruxsatlari va PATH"
summary: "root huquqida avtomatik ishlaydigan narsalar auditi: cron jadvallari, systemd unit'lari, ular chaqiradigan fayllar, katalog yozish huquqi va sticky bit, PATH tartibi va unit ichidagi sirlar. Laboratoriyada app01 da ishonch zanjirini yig'ish, tuzatish, retest va yozish huquqini hisoblaydigan mashq."
duration: 50
sources:
  - id: man-crontab
    note: "Tizim crontab'i va /etc/cron.d: besh vaqt maydonidan keyin foydalanuvchi nomi"
  - id: systemd-exec
    note: "User= default qiymati root; NoNewPrivileges=; LoadCredential=; muhit o'zgaruvchilari sir uzatishga yaroqsiz va D-Bus orqali ko'rinadi"
  - id: man-path-resolution
    note: "Yo'ldagi har katalogda search (x) ruxsati talabi va egasi, guruh, boshqalar ruxsat sinflari"
  - id: attack-t1053
    note: "Scheduled Task/Job, shu jumladan T1053.003 Cron"
quiz:
  - q: "`/opt/app/run.sh` fayli `root:root 755`, lekin `/opt/app` katalogi `ci` akkauntiga yozishga ochiq va sticky bit yo'q. root cron shu skriptni ishga tushiradi. Xulosa?"
    options:
      - "Xavfsiz: fayl `root:root 755`, `ci` uning mazmunini o'zgartira olmaydi"
      - "Xavfli: katalogga yozgan akkaunt fayl o'rniga boshqasini qo'ya oladi"
      - "Xavf skript ichida wildcard ishlatilgan bo'lsagina paydo bo'ladi"
      - "Xavf `ci` akkaunti sudo guruhida ham bo'lsagina yuzaga keladi"
    answer: 1
    explain: "Faylni almashtirish huquqi katalogning yozish huquqidan keladi, fayl mode'idan emas. Sticky bit bo'lmasa, katalogga yoza oladigan akkaunt begona faylni ham o'chirishi yoki nomini o'zgartirishi mumkin."
  - q: "cron buni tekshirmaydimi: crontab fayli va u chaqiradigan skript ruxsatlari?"
    options:
      - "cron crontab va skript ruxsatlarini tekshiradi, xavfli bo'lsa ishga tushirmaydi"
      - "cron hech qanday ruxsatni tekshirmaydi, hatto crontab fayllarining o'zinikini ham"
      - "cron crontab fayliga talab qo'yadi, skript va PATH'ni tekshirish esa ega zimmasida"
      - "cron skript ruxsatini tekshiradi, crontab faylining o'ziga esa talab qo'ymaydi"
    answer: 2
    explain: "cron(8) crontab fayllari begonaga yoziladigan bo'lmasligini talab qiladi. Jadval ichida ko'rsatilgan dastur kimga tegishli ekani audit ishi: shu yerda ko'p topilma chiqadi."
  - q: "Unit faylida `User=` ko'rsatilmagan tizim servisi qaysi huquqda ishlaydi?"
    options:
      - "root"
      - "nobody"
      - "Unit faylining egasi"
      - "Servis nomidagi akkaunt"
    answer: 0
    explain: "systemd hujjatiga ko'ra tizim servislari uchun `User=` default qiymati `root`. Shu sababli `User=` yo'qligi auditda alohida tekshiriladi."
  - q: "`ingest.service` faylida `Environment=API_TOKEN=...` turibdi, fayl `644`. Eng yaxshi tavsiya?"
    options:
      - "Unit fayl mode'ini `600` qilish kifoya: token boshqa hech qayerda ko'rinmaydi"
      - "Token'ni base64 ko'rinishida yozib, ilovada ishga tushishda dekod qilish"
      - "Token'ni `ExecStart` argumentiga ko'chirib, muhit o'zgaruvchisini olib tashlash"
      - "Sirni almashtirib, `LoadCredential=` yoki secret manager orqali uzatish"
    answer: 3
    explain: "systemd hujjati muhit o'zgaruvchilarini sir uzatishga yaroqsiz deydi: ular D-Bus orqali ruxsatsiz mijozlarga ham ko'rinadi va bola jarayonlarga o'tadi. base64 shifrlash emas, argument esa jarayon ro'yxatida ko'rinadi. Oshkor bo'lgan token almashtiriladi."
  - q: "`/etc/environment` dagi `PATH` boshida hammaga yoziladigan `/opt/tools/bin` turibdi. Xavf sharti nima?"
    options:
      - "Shu PATH bilan har qanday buyruq darhol va avtomatik ravishda root huquqida ishlaydi"
      - "Nisbiy nom bilan buyruq chaqirgan jarayon begona faylni topib, ishga tushirishi mumkin"
      - "Xavf yo'q: `/etc/environment` interaktiv shell uchun, servislarga ta'sir qilmaydi"
      - "To'liq yo'l bilan chaqirilgan buyruqlar ham avval `/opt/tools/bin` dan qidiriladi"
    answer: 1
    explain: "Qidiruv PATH tartibida boradi, shuning uchun oldinda turgan yoziladigan katalog nisbiy nomlarni egallashi mumkin. To'liq yo'l bilan chaqiruv ta'sirlanmaydi. Huquq chaqirgan jarayonnikidan oshmaydi: xavf kim chaqirganiga bog'liq."
  - q: "Tuzatishdan keyin retest nimani tekshirishi kerak?"
    options:
      - "O'zgartirilgan faylning egasi va mode'i tavsiyaga mos kelishini"
      - "Tuzatish ticket'i yopilib, mas'ul xodim bajarilganini tasdiqlaganini"
      - "Fayl, yuqori kataloglar, chaqiruvchi va vazifa ishlashini"
      - "Server qayta yuklanib, cron va servislar xatosiz ishga tushganini"
    answer: 2
    explain: "Zanjirning bitta bo'g'ini yopilib, boshqasi ochiq qolishi mumkin: fayl root'niki, katalog esa yoziladigan. Tuzatish servisni buzmagani ham tekshiriladi."
task:
  title: "Faylni kim almashtira oladi"
  prompt: |
    `canReplace(user, file, dir)` funksiyasini yozing. `user`: `{ name, groups }`. `file` va `dir`: `{ owner, group, mode }`, `mode` son (masalan `0o1777`). Katalog yuqorisidagi yo'l hammaga ochiq deb hisoblang va `root` berilmaydi.

    Funksiya `true` qaytaradi, agar:
    - foydalanuvchining fayl mazmuniga yozish huquqi bor (POSIX sinfi: avval egasi, keyin guruh, keyin boshqalar; faqat bitta sinf qo'llanadi) va katalogda `x` bor, **yoki**
    - katalogda `w` va `x` bor va (sticky bit yo'q, yoki fayl yoxud katalog egasi shu foydalanuvchi)
  lang: ts
  starter: |
    type Node = { owner: string; group: string; mode: number };
    type User = { name: string; groups: string[] };

    function canReplace(user: User, file: Node, dir: Node): boolean {
      // TODO: ruxsat sinfini tanlang, keyin katalog qoidasini qo'shing
      return (file.mode & 0o002) !== 0;
    }

    console.log(canReplace({ name: "ingest", groups: ["ingest"] }, { owner: "root", group: "root", mode: 0o755 }, { owner: "ingest", group: "ingest", mode: 0o755 }));
  solution: |
    type Node = { owner: string; group: string; mode: number };
    type User = { name: string; groups: string[] };

    function canReplace(user: User, file: Node, dir: Node): boolean {
      const bits = (n: Node) => (n.mode >> (n.owner === user.name ? 6 : user.groups.includes(n.group) ? 3 : 0)) & 7;
      const d = bits(dir);
      if ((d & 1) === 0) return false;
      if (bits(file) & 2) return true;
      if ((d & 2) === 0) return false;
      const sticky = (dir.mode & 0o1000) !== 0;
      return !sticky || file.owner === user.name || dir.owner === user.name;
    }

    console.log(canReplace({ name: "ingest", groups: ["ingest"] }, { owner: "root", group: "root", mode: 0o755 }, { owner: "ingest", group: "ingest", mode: 0o755 }));
  solutionNotes: |
    - Sinf bitta: egasi bo'lsangiz guruh va boshqalar bitlari qaralmaydi.
    - Katalogda `x` bo'lmasa, ichidagi faylga umuman yetib bo'lmaydi.
    - Sticky bit katalogga yozish huquqini o'chirmaydi, faqat begona faylni o'chirish va qayta nomlashni cheklaydi.
    - Modelda ACL va mount opsiyalari hisoblanmaydi; real auditda ular ham tekshiriladi.
  checklist:
    - "bitta ruxsat sinfi tanlanadi"
    - "katalogda x majburiy"
    - "katalog w sticky bilan cheklanadi"
    - "fayl mode'i toza bo'lsa ham katalog tekshiriladi"
---

## Muammo

`app01` da har kecha zaxira skripti ishlaydi va telemetriya servisi doim yoniq. Ikkalasini ham bir vaqtlar kimdir shoshilib sozlagan: skriptni dasturchilar tahrirlay olsin deb guruhga yozish huquqi berilgan, servis binari deploy qulay bo'lsin deb servis akkaunti egaligida qoldirilgan. Har qaror o'z vaqtida mantiqli edi. Birga olganda: dasturchi yoki servis akkaunti egallansa, keyingi ishga tushishda begona kod `root` nomidan bajariladi.

`sudo` auditi (73-dars) "kim so'rab yuqori huquq oladi" degan savolga javob beradi. Bu darsda savol boshqacha: **`root` o'zi, hech kim so'ramasdan, nimani ishga tushiradi va uni kim o'zgartira oladi?** cron va timer Linux kursining 104-darsida, systemd unit'lari 101-102-darslarda, ruxsat bitlari 84-darsda.

## Asosiy g'oya

Avtomatik ishlaydigan har narsada to'rtta bo'g'in bor va har biri alohida tekshiriladi:

1. **Jadval yoki unit**: `/etc/crontab`, `/etc/cron.d/`, foydalanuvchi crontab'lari, systemd `.service` va `.timer` fayllari. Uni kim yoza oladi?
2. **Chaqiriladigan fayl**: skript yoki binar. Uni kim o'zgartira oladi?
3. **Yo'ldagi kataloglar**: fayl himoyalangan bo'lsa ham, katalogga yozish huquqi uni almashtirish imkonini beradi.
4. **Qidiruv muhiti**: nisbiy nom bilan chaqiruv bo'lsa, `PATH` dagi har katalog; interpretator bo'lsa, u yuklaydigan modul va konfiguratsiya.

Qoida sodda: **`root` ishlatadigan narsaning butun zanjiri faqat `root` yozadigan bo'lishi kerak.** Bitta bo'g'in buzilsa, qolganlari himoya bermaydi.

## Chuqurroq: jadvallar, unit'lar va yozish huquqi

### cron

Tizim jadvallarida (`/etc/crontab`, `/etc/cron.d/`) besh vaqt maydonidan keyin foydalanuvchi nomi turadi, shaxsiy crontab'da bu maydon yo'q. Audit birinchi navbatda `root` qatorlarini o'qiydi. cron daemon crontab fayllarining o'ziga talab qo'yadi (begonaga yoziladigan bo'lmasin), lekin qator ichida ko'rsatilgan skript kimga tegishli ekanini tekshirish sizning ishingiz. `PATH=` qatori shu faylning vazifalariga amal qiladi.

`run-parts` bilan ishga tushadigan `/etc/cron.daily` kabi kataloglarda katalogning o'zi ham zanjir qismi: u yerga yozish yangi vazifa qo'shish bilan teng.

### systemd

Tizim servisi uchun `User=` ko'rsatilmasa, default `root`. Auditda har unit uchun:

- `ExecStart`, `ExecStartPre` va boshqa `Exec` qatorlaridagi fayllar kimga tegishli;
- unit fayli va drop-in kataloglarini (`*.service.d/`) kim yoza oladi;
- `EnvironmentFile` va `WorkingDirectory` kimniki;
- `Environment=` ichida sir bormi.

Oxirgisi bo'yicha systemd hujjati ochiq aytadi: muhit o'zgaruvchilari sir uzatishga yaroqsiz, ular D-Bus orqali ruxsatsiz mijozlarga ko'rinadi va bola jarayonlarga o'tadi. Muqobil `LoadCredential=`.

Mustahkamlash tomonida `NoNewPrivileges=yes` servis va uning bolalariga `execve` orqali (SUID, SGID, file capability) yangi huquq olishni yopadi. Bu 73-darsdagi topilmalarning ta'sirini ham kamaytiradi.

### Yozish huquqi va sticky bit

Linux yo'lni komponentma-komponent ochadi va har katalogda qidirish (`x`) huquqini talab qiladi. Ruxsat uch sinfdan bittasi bo'yicha hisoblanadi: egasi, guruh yoki boshqalar.

Faylni **o'zgartirish** va **almashtirish** alohida huquqlar:

| Holat | Mazmunni o'zgartirish | Nomni almashtirish |
|---|---|---|
| Faylda `w` | ha | katalogga bog'liq |
| Katalogda `w` va `x`, sticky yo'q | fayl mode'iga bog'liq | ha, begona faylni ham |
| Katalogda `w`, `x` va sticky bit | fayl mode'iga bog'liq | faqat o'z fayli (yoki katalog egasi) |

`/tmp` aynan shuning uchun `1777`: hamma yozadi, lekin birovning faylini o'chira olmaydi.

### PATH

Nisbiy nom `PATH` dagi kataloglar bo'yicha chapdan o'ngga qidiriladi. Yoziladigan katalog ro'yxat boshida tursa, haqiqiy dasturdan oldin topiladi. ATT&CK bu texnikani `T1574.007` (Path Interception by PATH Environment Variable) deb belgilaydi. `sudo` da `secure_path` chaqiruvchining `PATH` qiymatini almashtiradi, cron va skriptlarda esa har faylning o'z `PATH` qatori va to'liq yo'llar tekshiriladi.

### Audit tartibi

Qo'lda audit qilganda quyidagi tartib hech narsani o'tkazib yubormaslikka yordam beradi.

1. Barcha avtomatik ishga tushirish manbalarini sanang: tizim va foydalanuvchi crontab'lari, `cron.hourly` va boshqa davriy kataloglar, timer va servislar, login paytidagi skriptlar. Eski `init.d` skriptlari ham uchrashi mumkin.
2. Har yozuv uchun uni qaysi akkaunt bajarishini yozing. `root` birinchi navbatda, keyin ma'lumotlar bazasi va deploy kabi qimmatli akkauntlar.
3. Buyruqni bo'laklarga ajrating: interpretator, skript, argument sifatida berilgan konfiguratsiya fayli, chiqish katalogi. `sh /opt/x/run.sh` da ham `sh`, ham `run.sh` tekshiriladi.
4. Skript ichini o'qing: u boshqa skriptni chaqiradimi, `.env` faylini `source` qiladimi, `PYTHONPATH` yoki `NODE_PATH` o'rnatadimi. Zanjir ko'pincha ikkinchi bo'g'inda uziladi.
5. Har fayl va katalog uchun egasi, guruhi, mode'i va ACL'ini yozib, root bo'lmagan yozuvchilar ro'yxatini chiqaring.

Node.js servisi uchun alohida e'tibor: `node /opt/ingest/server.js` chaqiruvida `server.js` ning o'zi, `node_modules` daraxti va `package.json` ham zanjirga kiradi. Deploy akkaunti `node_modules` ga yozsa va servis `root` bo'lib ishlasa, bu ham xuddi shu topilma.

### Cron buyrug'idagi wildcard

Shell `*` belgisini dastur ishga tushishidan oldin fayl nomlariga yoyadi. Agar katalogga begona akkaunt fayl yarata olsa, dastur oladigan argumentlar ro'yxatini shu akkaunt qisman belgilaydi. Auditda ikki narsa qayd etiladi: katalogga kim yozadi va dastur nomlarni qanday qabul qiladi. Tuzatish: aniq fayl ro'yxati, skript ichida nomlarni tekshirish va opsiyalar tugaganini `--` bilan belgilash. Laboratoriyadagi `*.log` qatori past jiddiylikda, chunki log katalogiga faqat `ingest` yozadi.

## Misol: app01 da avtomatik vazifalar

> **Ta'lim maqsadida.** cron jadvallari, unit fayllari va yozish ruxsatlarini o'qish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real serverda buni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz o'qish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### root nimani ishga tushiradi

```pt run
const lab = pt.lab();
const lx = lab.audit.linux("app01");
for (const j of lx.cronJobs().filter((j) => j.user === "root")) console.log(j.schedule, "|", j.command);
for (const u of lx.units()) console.log(u.file, "| user:", u.user, "| exec:", u.exec);
```

```text
17 *    * * * | cd / && run-parts --report /etc/cron.hourly
0 2 * * * | /opt/ingest/scripts/backup.sh
30 2 * * * | rotate-ingest /var/log/ingest/*.log
/etc/systemd/system/ingest.service | user: root | exec: /opt/ingest/bin/start.sh
```

Uch narsaga e'tibor bering: to'liq yo'lli skript, nisbiy nomli buyruq (`rotate-ingest`) va `User=` ko'rsatilmagani uchun `root` bo'lib ishlaydigan servis.

### Kim yoza oladi

```pt run
const lab = pt.lab();
const lx = lab.audit.linux("app01");
for (const p of ["/opt/ingest/scripts/backup.sh", "/opt/ingest/bin/rotate-ingest", "/opt/ingest/bin/start.sh"]) {
  console.log(lx.ls(p));
  console.log("  yoza oladi:", lx.writers(p).join(", "));
}
console.log(lx.cat("/etc/cron.d/ingest-backup").split("\n")[0]);
```

```text
-rwxrwxr-x root       developers /opt/ingest/scripts/backup.sh
  yoza oladi: a.karimov, s.tursunov
-rwxr-xr-x ingest     ingest     /opt/ingest/bin/rotate-ingest
  yoza oladi: ingest
-rwxr-xr-x ingest     ingest     /opt/ingest/bin/start.sh
  yoza oladi: ingest
PATH=/opt/ingest/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
```

Birinchi fayl egasi `root`, lekin guruhi `developers` va guruhga yozish ochiq: "egasi root" degani yetarli emas. Keyingi ikkitasi servis akkauntiga tegishli. Oxirgi qator cron faylining `PATH` boshida servis akkaunti yozadigan katalog turganini ko'rsatadi.

Real serverda shu savollarga javob beradigan o'qish buyruqlari:

```bash
sudo cat /etc/crontab /etc/cron.d/*           # tizim jadvallari
systemctl list-timers --all                   # timer'lar
systemctl cat ingest.service                  # unit va drop-in'lar
namei -l /opt/ingest/scripts/backup.sh        # yo'ldagi har katalog ruxsati
sudo find /etc /opt /usr/local -xdev -perm -0002 -not -type l -ls
systemd-analyze security ingest.service       # servis cheklovlari bahosi
```

### Audit va tuzatish

```pt run
const lab = pt.lab();
const lx = lab.audit.linux("app01");
const cats = { categories: ["cron", "systemd", "permissions"] };
const before = lx.run(cats).findings;
for (const f of before.slice(0, 4)) console.log(f.severity, f.title);
console.log("jami:", before.length);
lx.chmod("/opt/ingest/scripts/backup.sh", "755")
  .writeFile("/etc/cron.d/ingest-backup", "0 2 * * * root /opt/ingest/scripts/backup.sh")
  .chown("/opt/ingest/bin", "root")
  .chown("/opt/ingest/bin/start.sh", "root")
  .writeFile("/etc/systemd/system/ingest.service", "[Service]\nUser=ingest\nExecStart=/opt/ingest/bin/start.sh")
  .removeFile("/var/backups/shadow.bak")
  .chmod("/opt/tools/bin", "755");
console.log("retest:", lx.run(cats).findings.length);
```

```text
critical root cron o'zgartirish mumkin bo'lgan faylni ishga tushiradi: /opt/ingest/scripts/backup.sh
critical root cron o'zgartirish mumkin bo'lgan faylni ishga tushiradi: /opt/ingest/bin/rotate-ingest
critical root servisi o'zgartirish mumkin bo'lgan faylni ishga tushiradi: ingest.service
high root cron nisbiy buyruq va yoziladigan PATH: rotate-ingest
jami: 8
retest: 0
```

Tuzatishda ikki qatlam birga: servis `User=ingest` bilan kam huquqqa o'tdi **va** binar `root` egaligiga qaytdi. Token unit faylidan chiqdi, lekin real hayotda u almashtirilishi ham shart. Retest konfiguratsiyani o'lchaydi; servis va zaxira hali ham ishlashini alohida tekshirish kerak: `ingest` akkaunti kerakli fayllarni o'qiy olmasa, "xavfsiz" tuzatish uzilishga aylanadi.

Retest nolga tushganiga yana ikki o'zgarish sabab: hammaga o'qiladigan `shadow.bak` o'chirildi va tizim `PATH` idagi `/opt/tools/bin` katalogidan boshqalarning yozish huquqi olindi. Birinchisida faylni o'chirish yetarli emas: nusxa qancha vaqt ochiq turgani noma'lum, shuning uchun undagi parollar almashtiriladi. Ikkinchisida katalogni kim va nima uchun hammaga ochganini so'rang: ko'pincha u yerga qo'lda vosita qo'yadigan jamoa bor va ularga guruh asosidagi tor huquq yoki deploy orqali o'rnatish yo'li kerak. Zaxira nusxalari, eski konfiguratsiyalar va vaqtincha ochilgan kataloglar auditda eng ko'p uchraydigan qoldiqlar: ularni hech kim o'ziniki deb hisoblamaydi.

### Himoyachi ko'rgan iz

```pt run
const lab = pt.lab();
const lx = lab.audit.linux("app01");
lx.ls("/opt/ingest/bin");
lx.cat("/etc/systemd/system/ingest.service");
for (const e of lab.eng.events({ source: "auth" })) console.log(e.time, e.kind, e.data.detail);
```

```text
2026-03-02 09:01 file-list ls /opt/ingest/bin
2026-03-02 09:02 file-read cat /etc/systemd/system/ingest.service
```

Modelda har o'qish yoziladi. Real Linux'da fayl o'qish odatda logga tushmaydi, shuning uchun aniqlashning asosi o'qishni emas, **yozishni** kuzatishdir.

### Mashq: faylni kim almashtira oladi

```pt run
type Node = { owner: string; group: string; mode: number };
type User = { name: string; groups: string[] };

function canReplace(user: User, file: Node, dir: Node): boolean {
  // TODO: ruxsat sinfini tanlang, keyin katalog qoidasini qo'shing
  return (file.mode & 0o002) !== 0;
}

console.log(canReplace({ name: "ingest", groups: ["ingest"] }, { owner: "root", group: "root", mode: 0o755 }, { owner: "ingest", group: "ingest", mode: 0o755 }));
```

```pt test
const u = { name: "s.tursunov", groups: ["s.tursunov", "developers"] };
const n = (owner: string, group: string, mode: number) => ({ owner, group, mode });
const rootDir = n("root", "root", 0o755);
check("guruhga yozish ochiq skript", () => canReplace(u, n("root", "developers", 0o775), rootDir));
check("himoyalangan fayl va katalog", () => !canReplace(u, n("root", "root", 0o755), rootDir));
check("yoziladigan katalog faylni almashtiradi", () => canReplace(u, n("root", "root", 0o644), n("root", "developers", 0o775)));
check("sticky begona faylni himoya qiladi", () => !canReplace(u, n("root", "root", 0o644), n("root", "root", 0o1777)));
check("egasi sinfi ustun", () => !canReplace(u, n("s.tursunov", "developers", 0o474), rootDir));
check("x bo'lmasa yetib bo'lmaydi", () => !canReplace(u, n("root", "developers", 0o664), n("root", "root", 0o700)));
```

### Hisobotda qanday yoziladi

Bir xil ildiz sababga ega topilmalar birlashtiriladi. Laboratoriyadagi holatda "servis akkaunti `root` bajaradigan fayllarga egalik qiladi" degan bitta sabab ikki cron va unit topilmasini beradi. Hisobot sababni, uchala joyni va bitta tuzatish qoidasini (kod `root` egaligida) yozadi, retest esa uch joyni alohida tekshiradi.

### Tuzatishni qanday rejalashtirish

Egalik va mode'ni o'zgartirish bir qatorlik ishdek ko'rinadi, lekin deploy jarayoni keyingi relizda eski holatni qaytarishi mumkin. Shuning uchun tavsiya manbani tuzatishga qaratiladi: deploy skripti, paket yoki konfiguratsiya boshqaruvi fayllarni `root` egaligida o'rnatsin, servis akkaunti faqat o'zining ma'lumot va log kataloglariga yozsin.

Tekshirish tartibi: avval test serverda qo'llash, servisni ishga tushirish, bir to'liq cron siklini kuzatish (zaxira fayli paydo bo'ldimi), keyin production. Qaytarish yo'li ham yozib qo'yiladi: eski egalik va mode qiymatlari saqlanadi. `ingest` kabi akkauntga `.env` faylini o'qish kerak bo'lsa, faylni `root:ingest 640` qilish mumkin: servis o'qiydi, lekin o'zgartira olmaydi, qolganlar ko'rmaydi.

Shoshilinch holatda vaqtincha kompensatsiya: developers guruhidan yozish huquqini olib tashlash yoki vazifani to'xtatib turish. Ikkinchisi zaxira yo'qligi riskini tug'diradi, buni aktiv egasi qaror qiladi.

## Qachon qo'llamaslik kerak

- **Sinov fayli yozib tekshirmang.** Skriptga qator qo'shish yoki katalogga fayl tashlash production'da keyingi jadvalda haqiqatan bajariladi. Yozish huquqi ruxsat bitlaridan hisoblanadi.
- **Servisni isbot uchun qayta ishga tushirmang.** Telemetriya qabuli uzilsa, zarar topilmadan katta bo'ladi.
- **Faqat mode'ga qarab hukm qilmang.** POSIX ACL, mount opsiyalari va majburiy nazorat (SELinux, AppArmor: Linux kursining 85 va 89-darslari) natijani o'zgartiradi.
- **Har wildcard'ni critical demang.** Cron qatoridagi `*.log` faqat katalogga begona yoza olsa muhim.
- **`chmod -R` bilan ommaviy tuzatmang.** Rekursiv o'zgarish ma'lumot fayllari va servis ishini buzishi mumkin.

## Himoyachi nuqtai nazaridan

**Nimani kuzatish.** `/etc/crontab`, `/etc/cron.d/`, `/var/spool/cron/`, `/etc/systemd/system/` va `root` ishga tushiradigan skript kataloglariga yozish. `auditd` uchun syscall shaklidagi qoida:

```bash
sudo auditctl -a always,exit -F arch=b64 -F dir=/etc/cron.d -F perm=wa -F key=cron
sudo auditctl -a always,exit -F arch=b64 -F dir=/etc/systemd/system -F perm=wa -F key=units
sudo ausearch -k units --start today
```

**Qanday signal.** Deploy oynasidan tashqarida yangi unit yoki cron fayli; servis akkaunti o'z binarini o'zgartirishi; `daemon-reload` dan keyin yangi `root` servisi. Bular persistence uchun ham ishlatiladigan joylar (82-dars).

**Mustahkamlash.** Kod va konfiguratsiya `root` egaligida, servis faqat ma'lumot kataloglariga yozadi; har servisga `User=` va `NoNewPrivileges=yes`; buyruqlar to'liq yo'l bilan; sirlar `LoadCredential=` yoki secret manager'da; deploy jarayoni egalikni o'zi o'rnatadi, qo'lda `chmod` qilinmaydi.

**Kim javob beradi.** Har unit va cron faylining egasi bo'lgan jamoa belgilanadi. Egasi yo'q vazifa o'chirilmaydi ham, tekshirilmaydi ham, aynan shunday vazifalar yillar davomida `root` huquqida qolib ketadi. Inventarda vazifa nomi, egasi, bajaruvchi akkaunt va chaqiriladigan fayl yozilsa, keyingi audit farqni bir necha daqiqada ko'rsatadi.

## Xulosa

- `root` avtomatik ishga tushiradigan zanjir: jadval yoki unit, fayl, yuqoridagi kataloglar va `PATH`.
- Faylni almashtirish huquqi katalogdan keladi; sticky bit faqat begona faylni o'chirishni cheklaydi.
- `User=` yo'q servis `root` bo'lib ishlaydi; `Environment=` sir uchun emas.
- Tuzatish zanjirni to'liq yopadi va retest servis ishlashini ham tekshiradi.
- Aniqlash asosan yozishni kuzatishga tayanadi.
