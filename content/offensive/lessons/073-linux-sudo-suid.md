---
n: 73
slug: linux-sudo-suid
title: "Linux: sudoers, SUID/SGID va capability'lar auditi"
summary: "Linux'da huquqni kengaytiradigan uch mexanizm auditi: sudoers qoidalari (oxirgi mos yozuv, wildcard, env_keep, sudoedit), SUID/SGID bazaviy ro'yxati va fayl capability'lari. Har topilmaga dalil, xavf sharti, tuzatish va log manbasi; laboratoriyada app01 auditi, qoida linter'i va tuzatishdan keyingi retest."
duration: 55
sources:
  - id: sudoers
    note: "Sudoers fayli: oxirgi mos yozuv qo'llanishi, #includedir/@includedir va o'tkazib yuboriladigan fayl nomlari, wildcard ogohlantirishi, env_reset, use_pty, log_output, NOEXEC va Preventing shell escapes bo'limlari"
  - id: man-capabilities
    note: "Capability'lar ta'riflari (CAP_SETUID, CAP_DAC_READ_SEARCH, CAP_SYS_ADMIN) va fayl capability'lari security.capability extended attribute'ida saqlanishi"
  - id: man-execve
    note: "SUID/SGID va capability'lar e'tiborga olinmaydigan holatlar (no_new_privs, nosuid, ptrace); skriptlarda set-user-ID e'tiborga olinmasligi"
  - id: attack-t1548
    note: "Abuse Elevation Control Mechanism: T1548.001 Setuid and Setgid, T1548.003 Sudo and Sudo Caching"
quiz:
  - q: "sudoers'da `deploy` uchun bitta qator `ALL` buyruqlarga ruxsat beradi, undan keyingi mos qatorda bitta buyruq `!` bilan taqiqlangan. O'sha taqiqlangan buyruq uchun qaysi qoida kuchga kiradi?"
    options:
      - "Birinchi mos qator: u `ALL` bilan umumiyroq ruxsat bergani uchun buyruq o'tadi"
      - "Oxirgi mos qator: buyruq rad etiladi, `ALL` dagi boshqa yo'llar ochiq qoladi"
      - "Eng aniq qator yutadi: tartib ahamiyatsiz va taqiq boshqa yo'llarni ham yopadi"
      - "Ikki zid qator bir-birini bekor qiladi va sudo butun yozuvni e'tiborsiz qoldiradi"
    answer: 1
    explain: "sudoers'da bir necha yozuv mos kelsa, oxirgisi qo'llanadi (eng aniqrog'i emas). `ALL` dan bitta buyruqni ayirish esa zaif himoya: boshqa dasturlar orqali shu ishni qilish imkoni qoladi. Ruxsat ro'yxati taqiq ro'yxatidan ishonchli."
  - q: "`/etc/sudoers.d/old-rules.bak` faylida `s.tursunov` uchun `NOPASSWD: ALL` yozilgan. Audit xulosasi qanday?"
    options:
      - "Critical: `s.tursunov` da hozir parolsiz va cheklanmagan sudo huquqi bor"
      - "Topilma emas: `.bak` fayl zaxira nusxa, uni hisobotda eslatish kerak emas"
      - "Kuchda emas (nomda nuqta bor), lekin past darajada yozib, o'chirish tavsiya qilinadi"
      - "High: katalogdagi barcha fayllar o'qiladi, shuning uchun qoida hozir kuchda"
    answer: 2
    explain: "`#includedir` katalogida nomi `~` bilan tugaydigan yoki `.` bor fayllar o'tkazib yuboriladi. Qoida ishlamaydi, ammo nomi o'zgarsa kuchga kiradi va auditni chalg'itadi. Uni critical deb yozish false positive."
  - q: "`monitor ALL=(root) NOPASSWD: /usr/bin/tail /var/log/ingest/*` qoidasi nega mo'ljaldan keng?"
    options:
      - "Argumentlar bitta satr: `*` bo'sh joyni ham qamrab, boshqa fayllar ham o'tadi"
      - "`tail` faqat root ishlatadigan buyruq, uni `monitor` ga berishning o'zi xato"
      - "`*` sudoers'da hech narsaga mos kelmaydi va qoida cheklovsiz bo'lib qoladi"
      - "NOPASSWD bilan sudo argumentlarni solishtirmaydi, `*` e'tiborsiz qoladi"
    answer: 0
    explain: "Sudoers hujjati buyruq argumentlaridagi wildcard so'z chegaralaridan o'tishini alohida ogohlantiradi. Yechim: aniq fayl nomlari yoki (1.9.10 dan) regular expression, yoki umuman sudo'siz guruh orqali o'qish huquqi."
  - q: "Auditda SUID ro'yxatida `/usr/bin/passwd`, `/usr/bin/mount` va `/usr/bin/find` chiqdi. Qaysi biri topilma?"
    options:
      - "Uchalasi ham: SUID biti bo'lgan har qanday fayl alohida topilma sifatida yoziladi"
      - "Hech biri: uchalasi ham distributiv paketidan kelgani uchun ishonchli hisoblanadi"
      - "`passwd`: u parol fayliga yozadi, shuning uchun eng xavfli dastur aynan shu"
      - "`find`: umumiy maqsadli dasturda SUID kutilmagan, `passwd` va `mount` bazaviy"
    answer: 3
    explain: "SUID ro'yxati distributivning toza o'rnatmasi bilan solishtiriladi. Parol almashtirish uchun `passwd` ga SUID zarur. Umumiy maqsadli dasturga SUID esa har lokal foydalanuvchiga egasi huquqini beradi."
  - q: "`getcap` natijasida `/usr/bin/python3.12 cap_setuid=ep` chiqdi, fayl mode'i oddiy `755`. Nega bu jiddiy?"
    options:
      - "Jiddiy emas: SUID biti bo'lmagan `755` fayl chaqirgan foydalanuvchi huquqida qoladi"
      - "Uni ishga tushirgan har kim UID o'zgartira oladi, mode'da bu ko'rinmaydi"
      - "Xavf yo'q: capability interpretatorga berilsa, python skriptlariga o'tmay qoladi"
      - "Capability faqat root ishga tushirganda amal qiladi, boshqa foydalanuvchiga ta'sirsiz"
    answer: 1
    explain: "Fayl capability'lari extended attribute'da saqlanadi, `ls -l` ularni ko'rsatmaydi. Shuning uchun SUID tekshiruvi yetarli emas, `getcap -r` ham kerak. Interpretatorga berilgan `cap_setuid` amalda to'liq huquqqa teng."
  - q: "Konfiguratsiya faylini `deploy` tahrirlashi kerak. Qaysi yechim yaxshiroq?"
    options:
      - "`sudo` orqali muharrirni NOPASSWD bilan ochishga faqat shu faylga ruxsat berish"
      - "`sudo` orqali muharrirni ochish, lekin har safar `deploy` parolini so'rash"
      - "`sudoedit`: muharrir faylning nusxasini foydalanuvchining o'z huquqida tahrirlaydi"
      - "Muharrir binariga SUID bitini qo'yib, uni faqat `deploy` guruhiga ochish"
    answer: 2
    explain: "sudo orqali ishga tushgan muharrir root huquqida boshqa dasturlarni ishga tushira oladi. `sudoedit` faylning nusxasini foydalanuvchi huquqida tahrirlatadi va o'zgarsa, joyiga qaytaradi. Parol so'rash muharrirning imkoniyatlarini cheklamaydi."
task:
  title: "sudoers qoidasini tekshirish"
  prompt: |
    `lint(rule)` funksiyasini yozing. Qoida: `{ user, runas, nopasswd, commands: string[] }`. Topilgan muammolar kodlarini quyidagi tartibda massiv qilib qaytaring:

    - `"all"`: buyruqlardan biri aynan `ALL`
    - `"nopasswd"`: `nopasswd` true va `runas` `root` yoki `ALL`
    - `"wildcard"`: biror buyruqning argumentida (birinchi so'zdan keyin) `*`, `?` yoki `[` bor
    - `"nisbiy"`: `ALL` bo'lmagan buyruq `/` bilan boshlanmaydi
    - `"muharrir"`: dastur nomi (yo'lning oxirgi qismi) `vi`, `vim`, `nano` yoki `emacs`
  lang: ts
  starter: |
    type Rule = { user: string; runas: string; nopasswd: boolean; commands: string[] };

    function lint(rule: Rule): string[] {
      const out: string[] = [];
      // TODO: qolgan tekshiruvlarni qo'shing
      if (rule.commands.includes("ALL")) out.push("all");
      return out;
    }

    console.log(lint({ user: "deploy", runas: "root", nopasswd: true, commands: ["/usr/bin/vim /etc/ingest/*.conf"] }).join(","));
  solution: |
    type Rule = { user: string; runas: string; nopasswd: boolean; commands: string[] };

    function lint(rule: Rule): string[] {
      const out: string[] = [];
      const real = rule.commands.filter((c) => c !== "ALL").map((c) => c.split(/\s+/));
      if (rule.commands.includes("ALL")) out.push("all");
      if (rule.nopasswd && (rule.runas === "root" || rule.runas === "ALL")) out.push("nopasswd");
      if (real.some(([, ...args]) => args.some((a) => /[*?[]/.test(a)))) out.push("wildcard");
      if (real.some(([p]) => !p.startsWith("/"))) out.push("nisbiy");
      if (real.some(([p]) => ["vi", "vim", "nano", "emacs"].includes(p.split("/").pop() ?? ""))) out.push("muharrir");
      return out;
    }

    console.log(lint({ user: "deploy", runas: "root", nopasswd: true, commands: ["/usr/bin/vim /etc/ingest/*.conf"] }).join(","));
  solutionNotes: |
    - Buyruq avval so'zlarga bo'linadi: birinchisi dastur yo'li, qolgani argumentlar. Wildcard faqat argumentlarda qidiriladi.
    - `ALL` alohida holat: uni nisbiy yo'l deb belgilamaslik kerak.
    - Muharrir ro'yxati to'liq emas: paginator, interpretator va shell'lar ham shu sinfga kiradi.
    - Linter yakuniy hukm emas: `env_keep`, alias va fayl tartibi ham tekshiriladi.
  checklist:
    - "beshta kod belgilangan tartibda"
    - "nopasswd faqat root yoki ALL uchun"
    - "wildcard faqat argumentlarda"
    - "ALL nisbiy deb belgilanmaydi"
---

## Muammo

`app01` - telemetriya qabul qiladigan server. Dasturchilar aytadi: "Root hech kimda yo'q, faqat deploy uchun bitta-ikkita `sudo` qoidasi bor." Auditda shu "bitta-ikkita" qoida tekshiriladi va ko'pincha mo'ljaldan ancha keng chiqadi: qoida bitta ishni nazarda tutgan, dastur esa o'nta ish qila oladi. Yonida yana ikki mexanizm bor, ularni ko'pchilik unutadi: kimdir "tezroq ishlasin" deb qo'ygan SUID bit va `ls -l` da umuman ko'rinmaydigan capability.

Bu darsda uch mexanizmni himoyachi ko'zi bilan tekshiramiz. Ruxsat bitlari, `setuid` va `setgid` asoslari Linux kursining 84-darsida, capability'lar 86-darsida, `sudo` va PAM 87-darsida; bu yerda ularni takrorlamaymiz, audit savollariga o'tamiz.

## Asosiy g'oya

Uch mexanizm ham bitta ishni qiladi: oddiy foydalanuvchiga uning o'z huquqidan ko'proq huquq beradi. Farqi huquq qayerda yozilganida:

| Mexanizm | Qayerda yozilgan | Kimga beriladi | ATT&CK |
|---|---|---|---|
| `sudo` qoidasi | `/etc/sudoers`, `/etc/sudoers.d/` | nomi ko'rsatilgan foydalanuvchi yoki guruhga | `T1548.003` |
| SUID, SGID | fayl mode'i (`04000`, `02000`) | faylni ishga tushira olgan har kimga | `T1548.001` |
| File capability | `security.capability` extended attribute | faylni ishga tushira olgan har kimga | `T1548.001` |

Audit savoli har birida bir xil: **bu huquq kerakmi, va berilgan dastur faqat o'sha kerakli ishni qila oladimi?** Ikkinchi qism muhimroq. Qoida dasturga huquq beradi, dasturning nimalar qila olishi esa qoidada yozilmaydi.

## Chuqurroq: sudoers, SUID va capability qoidalari

### sudoers qanday o'qiladi

- **Oxirgi mos yozuv qo'llanadi.** Foydalanuvchiga bir necha yozuv mos kelsa, tartib bo'yicha qo'llanadi va oxirgisi hal qiladi, eng aniqrog'i emas. Shu sababli faylning oxiriga qo'shilgan keng qoida oldingi cheklovni bekor qiladi.
- **Katalogdagi fayllar.** `#includedir` yoki `@includedir` dagi fayllar leksik tartibda o'qiladi; nomi `~` bilan tugaydigan yoki `.` bor fayllar o'tkazib yuboriladi. `.bak` qoida kuchda emas, `10-deploy` kuchda.
- **Argumentlar bitta satr.** Wildcard so'z chegarasidan o'tadi: `*` bo'sh joyni ham qamraydi. Hujjat ehtiyot bo'lishni so'raydi va 1.9.10 dan boshlab regular expression'ni ko'pincha xavfsizroq deb ko'rsatadi.
- **Argumentsiz yozuv** istalgan argumentga ruxsat beradi; argument taqiqlash uchun `""` yoziladi.
- **Muhit.** `env_reset` yoqilgan bo'lsa buyruq minimal muhitda ishlaydi. `env_keep` ro'yxatiga kutubxona qidiruv yo'lini boshqaradigan o'zgaruvchi (masalan `PYTHONPATH`) qo'shilsa, foydalanuvchi yuqori huquqli jarayonning xatti-harakatiga ta'sir qiladi.
- **Dastur ichidan dastur.** Sudoers hujjatining "Preventing shell escapes" bo'limi shell, muharrir, paginator va shunga o'xshash dasturlar boshqa buyruq ishga tushira olishini aytadi. `NOEXEC` tag'i yordam beradi, lekin hamma dasturda emas. Bunday dasturlarning ochiq ro'yxatlari mavjud (masalan GTFOBins); auditda ro'yxatning o'zi emas, "bu dastur kerakmi" degan savol muhim.

`(runas)` qismi kim nomidan ishlashini belgilaydi: `(root)` bilan `(ingest)` orasida katta farq bor. `NOPASSWD` parol so'ralmasligini bildiradi: akkauntning ochiq sessiyasi yoki SSH kaliti qo'lga tushsa, qo'shimcha to'siq qolmaydi.

### SUID va SGID

SUID biti bor dastur egasining effektiv UID'i bilan ishlaydi. `execve` hujjati uch holatda bu bit (va fayl capability'lari) e'tiborga olinmasligini aytadi: jarayonda `no_new_privs` yoqilgan, fayl tizimi `nosuid` bilan ulangan yoki jarayon `ptrace` ostida. Linux skriptlardagi SUID bitini umuman hisobga olmaydi.

Bundan ikki audit xulosasi chiqadi. Birinchisi: foydalanuvchilar yozadigan bo'limlarni (`/tmp`, `/home`) `nosuid` bilan ulash foydali qatlam. Ikkinchisi: SUID ro'yxatini toza o'rnatma bilan solishtirish kerak, chunki paketdan kelgan bir nechta SUID fayl odatiy.

### Capability'lar

Capability'lar `root` huquqlarini qismlarga bo'ladi. Faylga berilgan capability uni ishga tushirgan jarayonga o'tadi. Xavfi bir xil emas:

| Capability | Nima beradi | Audit bahosi |
|---|---|---|
| `CAP_NET_BIND_SERVICE` | 1024 dan kichik port | odatda qabul qilinadi |
| `CAP_NET_RAW` | raw socket | `ping` uchun odatiy |
| `CAP_DAC_READ_SEARCH` | fayl o'qish va katalog qidirish tekshiruvlarini chetlab o'tish | yuqori |
| `CAP_SETUID` | jarayon UID'larini erkin o'zgartirish | interpretatorda juda yuqori |
| `CAP_SYS_ADMIN` | juda keng ma'muriy amallar | juda yuqori |

Capability mode bitlarida ko'rinmaydi: `ls -l` oddiy `755` ko'rsatadi. Audit `getcap` bilan alohida qilinadi.

### Audit natijasini qanday o'qish kerak

Uch mexanizm ro'yxati yig'ilgach, har yozuv uchun to'rt savol beriladi.

**Kim ishlata oladi?** `sudo` qoidasi aniq foydalanuvchi yoki guruhga tegishli, SUID va capability esa faylni ishga tushira olgan har kimga. Shuning uchun SUID topilmasi odatda `sudo` topilmasidan kengroq. Faylga faqat bitta guruh kira olsa (masalan `750` va maxsus guruh), doira torayadi va jiddiylik ham shunga qarab yoziladi.

**Qaysi huquq ochiladi?** `(root)` qoidasi bilan `(ingest)` qoidasi teng emas. Capability'da ham shunday: `CAP_NET_BIND_SERVICE` port tinglash bilan cheklangan, `CAP_SETUID` esa identifikatorni almashtirishga ruxsat beradi.

**Nima uchun qo'yilgan?** Har istisnoning egasi va sababi bo'lishi kerak. "Kim qo'ygani noma'lum" javobi o'zi topilma: konfiguratsiya review'dan o'tmagan. Sabab topilsa, ko'pincha torroq yo'l ham topiladi: log o'qish uchun guruh a'zoligi, servisni qayta ishga tushirish uchun aniq argumentli bitta qoida, port uchun systemd socket yoki faqat bitta capability.

**Tuzatish nimani buzadi?** `deploy` jarayoni `vim` qoidasiga tayanib qolgan bo'lishi mumkin. Tavsiya muqobilni ham aytadi, aks holda qoida bir haftadan keyin qaytadi.

Alohida ehtiyot: parol so'rash (`PASSWD`) keng qoidani tor qilmaydi. U faqat akkaunt ochiq qolgan sessiyadan foydalanishni qiyinlashtiradi. Akkaunt paroli ma'lum bo'lsa, qoidaning hamma imkoniyati ochiq. Shuning uchun `%sudo ALL=(ALL:ALL) ALL` kabi to'liq qoida shaxsiy administrator akkauntlari uchun qabul qilinadi (model buni topilma qilmaydi), lekin guruh a'zoligi ro'yxati auditda ko'riladi.

## Misol: app01 da uch mexanizm

> **Ta'lim maqsadida.** sudoers siyosati, SUID fayllar va capability'larni o'qib tekshirish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda buni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz o'qish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Kimga nima ruxsat

```pt run
const lab = pt.lab();
const lx = lab.audit.linux("app01");
console.log(lx.sudoL("deploy"));
console.log("o'qilmagan fayllar:", lx.sudoers().skipped.join(", "));
console.log(lx.sudoL("s.tursunov"));
```

```text
Matching Defaults entries for deploy on app01:
    env_reset, mail_badpass, secure_path="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin", use_pty, env_keep += "PYTHONPATH"

User deploy may run the following commands on app01:
    (root) NOPASSWD: /usr/bin/systemctl restart ingest.service
    (root) NOPASSWD: /usr/bin/vim /etc/ingest/*.conf
o'qilmagan fayllar: /etc/sudoers.d/old-rules.bak
User s.tursunov is not allowed to run sudo on app01.
```

`deploy` uchun birinchi qoida tor: aniq dastur, aniq argument. Ikkinchisida uchta muammo birga: muharrir `root` huquqida, argumentda wildcard, parol so'ralmaydi. Ustiga `env_keep` kutubxona yo'lini saqlab qoladi. `s.tursunov` ga `.bak` faylidagi qoida berilmagan: sudo uni o'qimaydi.

Endi wildcard haqiqatan qanchalik kengligini siyosat baholash bilan ko'ramiz. Hech narsa bajarilmaydi, faqat qoida hisoblanadi:

```pt run
const lab = pt.lab();
const lx = lab.audit.linux("app01");
const show = (cmd: string) => {
  const r = lx.sudoCheck("monitor", cmd);
  console.log(r.allowed ? "ruxsat" : "rad   ", cmd);
};
show("/usr/bin/tail /var/log/ingest/api.log");
show("/usr/bin/tail /var/log/ingest/api.log /etc/hostname");
show("/usr/bin/cat /var/log/ingest/api.log");
```

```text
ruxsat /usr/bin/tail /var/log/ingest/api.log
ruxsat /usr/bin/tail /var/log/ingest/api.log /etc/hostname
rad    /usr/bin/cat /var/log/ingest/api.log
```

Ikkinchi qator dalil: qoida log katalogi bilan cheklangandek ko'rinadi, lekin katalogdan tashqaridagi argument ham o'tadi. Aslida `monitor` allaqachon `adm` guruhida va log katalogi shu guruhga o'qish uchun ochiq, ya'ni bu qoida umuman kerak emas. Eng yaxshi tuzatish qoidani o'chirish.

### SUID va capability

```pt run
const lab = pt.lab();
const lx = lab.audit.linux("app01");
const baza = ["passwd", "su", "sudo", "mount", "umount", "newgrp", "gpasswd", "chsh", "chfn"];
const suid = lx.find({ perm: "-4000", type: "f" });
console.log("SUID jami:", suid.length);
console.log("bazadan tashqari:", suid.filter((p) => !baza.includes(p.split("/").pop()!)).join(", "));
console.log(lx.getcap().join("\n"));
console.log(lx.ls("/usr/bin/python3.12"));
```

```text
SUID jami: 11
bazadan tashqari: /usr/bin/find, /usr/local/bin/fleet-report
/usr/bin/ping cap_net_raw=ep
/usr/bin/python3.12 cap_setuid=ep
-rwxr-xr-x root       root       /usr/bin/python3.12
```

`find` - umumiy maqsadli dastur, unga SUID kutilmagan. `fleet-report` - `/usr/local` ostidagi ichki dastur: paket nazoratida yo'q, uning egasi va manba kodi so'raladi. `ping` dagi `cap_net_raw` odatiy. `python3.12` esa oxirgi qatorda oddiy fayldek ko'rinadi, holbuki capability'si bor: faqat `ls` bilan qilingan audit uni o'tkazib yuboradi.

Real serverda shu tekshiruvlarning ega buyruqlari:

```bash
sudo visudo -c                               # sintaksis va include fayllari
sudo -l -U deploy                            # foydalanuvchiga amaldagi qoidalar
sudo find / -xdev -type f -perm /6000 -ls    # SUID va SGID ro'yxati
sudo getcap -r / 2>/dev/null                 # fayl capability'lari
dpkg -S /usr/local/bin/fleet-report          # fayl qaysi paketga tegishli
```

### Natijalarni birlashtirib o'qish

Uch blok natijasi birga qaralganda rasm aniqroq. `deploy` akkaunti CI yoki deploy jarayoni ishlatadigan akkaunt, uning kaliti odatda bir nechta joyda saqlanadi: build server, dasturchi noutbuki, pipeline sirlari. Demak vim qoidasining amaliy xavfi serverdagi emas, shu kalitlarning himoyasiga bog'liq. SUID va `cap_setuid` topilmalarida esa hech qanday maxsus akkaunt kerak emas: istalgan lokal jarayon, shu jumladan buzilgan servis jarayoni ularga yetadi. Shuning uchun model ularni `critical`, sudo qoidasini `high` deb belgilaydi.

Model baholari boshlang'ich nuqta. Real hostda `find` ga SUID kim va qachon qo'yganini paket bazasi, fayl vaqt belgilari va o'zgarishlar tarixi bo'yicha aniqlang. Tushuntirib bo'lmaydigan SUID yoki capability topilsa, bu faqat konfiguratsiya xatosi emas, oldingi buzilish izi ham bo'lishi mumkin: mijozning intsident jamoasiga kelishilgan kanal orqali darhol xabar bering va o'zingiz o'chirib tashlamang.

### Tuzatish va retest

```pt run
const lab = pt.lab();
const lx = lab.audit.linux("app01");
const cats = { categories: ["sudo", "suid", "capabilities"] };
console.log("oldin:", lx.run(cats).findings.length);
lx.writeFile("/etc/sudoers.d/deploy", "deploy ALL=(root) /usr/bin/systemctl restart ingest.service")
  .removeFile("/etc/sudoers.d/monitor")
  .removeFile("/etc/sudoers.d/old-rules.bak")
  .chmod("/usr/bin/find", "755")
  .chmod("/usr/local/bin/fleet-report", "755")
  .removeCaps("/usr/bin/python3.12");
console.log("keyin:", lx.run(cats).findings.length);
console.log(lx.sudoCheck("deploy", "/usr/bin/vim /etc/ingest/app.conf").allowed);
for (const e of lab.eng.events({ source: "auth", kind: "config-audit" }).slice(-3)) console.log(e.time, e.data.check);
```

```text
oldin: 8
keyin: 0
false
2026-03-02 09:08 SUDO
2026-03-02 09:10 SUID
2026-03-02 09:12 CAP
```

Konfiguratsiya fayllarini tahrirlash kerak bo'lsa, `deploy` ga `sudoedit` qoidasi beriladi: muharrir foydalanuvchi huquqida vaqtinchalik nusxa bilan ishlaydi. Oxirgi uch qator retest'ning izi. Retest "tuzatdik" degan xabarni emas, qayta o'lchangan holatni qayd qiladi.

### Mashq: qoida linter'i

```pt run
type Rule = { user: string; runas: string; nopasswd: boolean; commands: string[] };

function lint(rule: Rule): string[] {
  const out: string[] = [];
  // TODO: qolgan tekshiruvlarni qo'shing
  if (rule.commands.includes("ALL")) out.push("all");
  return out;
}

console.log(lint({ user: "deploy", runas: "root", nopasswd: true, commands: ["/usr/bin/vim /etc/ingest/*.conf"] }).join(","));
```

```pt test
const r = (commands: string[], nopasswd = false, runas = "root") => lint({ user: "u", runas, nopasswd, commands }).join(",");
check("tor qoida toza", () => r(["/usr/bin/systemctl restart ingest.service"]) === "");
check("cheklanmagan sudo", () => r(["ALL"], true, "ALL") === "all,nopasswd");
check("uch muammo birga", () => r(["/usr/bin/vim /etc/ingest/*.conf"], true) === "nopasswd,wildcard,muharrir");
check("nisbiy yo'l", () => r(["rotate-ingest /var/log/a.log"]) === "nisbiy");
check("servis akkaunti uchun nopasswd belgilanmaydi", () => r(["/usr/bin/id"], true, "ingest") === "");
```

## Qachon qo'llamaslik kerak

- **Topilmani sinab ko'rish bilan "isbotlamang".** Muharrir yoki boshqa dasturdan huquqni kengaytirish urinishi production'da kerak emas: qoida matni va dasturning hujjatlashtirilgan imkoniyati yetarli dalil.
- **SUID bitlarini ommaviy olib tashlamang.** `passwd`, `su`, `mount` kabi fayllardan bit olinsa, foydalanuvchilar ishlay olmay qoladi. Har o'zgarish bazaviy ro'yxat va test muhiti orqali o'tadi.
- **`visudo`'siz tahrirlamang.** Sintaksis xatosi `sudo` ni butunlay ishlamaydigan qilib qo'yishi mumkin. Tavsiyaga `visudo -c` tekshiruvini va qaytarish yo'lini qo'shing.
- **Taqiq ro'yxatiga tayanmang.** `ALL` dan bir nechta buyruqni `!` bilan ayirish himoya emas.
- **Konteyner xulosasini hostga ko'chirmang.** Konteyner ichidagi SUID va capability boshqa chegaralar ostida ishlaydi (69-dars).

## Himoyachi nuqtai nazaridan

**Loglar.** `sudo` har chaqiruv va rad etishni syslog orqali yozadi: kim, qaysi terminaldan, kim nomidan, qaysi buyruq. Kuzatiladigan holatlar: servis akkauntining `sudo` chaqirishi, "not allowed" seriyasi, ish vaqtidan tashqari `root` buyruqlari. Qo'shimcha dalil kerak bo'lsa, `log_output` terminal chiqishini ham yozadi; u sirlarni ushlab qolishi mumkin, shuning uchun log'ga kirish cheklanadi.

**Fayl o'zgarishi.** `sudoers` va include katalogiga yozishni `auditd` qoidasi bilan kuzating. `auditctl` hujjati `-w` shaklini eskirgan deb belgilagan, syscall shakli tavsiya qilinadi:

```bash
sudo auditctl -a always,exit -F arch=b64 -F path=/etc/sudoers -F perm=wa -F key=sudoers
sudo auditctl -a always,exit -F arch=b64 -F dir=/etc/sudoers.d -F perm=wa -F key=sudoers
sudo auditctl -a always,exit -F arch=b64 -S setxattr -S fsetxattr -F key=xattr
sudo ausearch -k sudoers --start today
```

Uchinchi qoida extended attribute o'zgarishini, shu jumladan capability berilishini qayd etadi (shovqinli, filtr bilan ishlating).

**Mustahkamlash.** Qoidalar to'liq yo'l va aniq argument bilan; `ALL` faqat shaxsiy administrator akkauntlarida va parol bilan; tahrirlash uchun `sudoedit`; SUID va capability ro'yxati bazaviy nusxa bilan muntazam solishtiriladi; qoidalar konfiguratsiya boshqaruvidan (repo va review) o'tadi.

**Hisobotga.** Har topilmada qoida yoki fayl (yo'li va qator raqami bilan), kimga amal qilishi, qaysi huquqni berishi, nega mo'ljaldan kengligi, taklif qilinayotgan tor muqobil va sinov chegarasi yoziladi. "Buyruq bajarilmadi, xulosa siyosatni baholashga asoslangan" degan bir gap mijozning "rostdan sinadingizmi" savoliga oldindan javob beradi. Retest mezoni ham aniq bo'ladi: `sudo -l -U` chiqishi, SUID ro'yxatining bazaviy nusxa bilan farqi va `getcap` natijasi.

## Xulosa

- Uch mexanizm (`sudo`, SUID/SGID, capability) huquqni kengaytiradi; capability `ls -l` da ko'rinmaydi.
- sudoers'da oxirgi mos yozuv yutadi, argument wildcard'i so'z chegarasidan o'tadi, nuqtali fayl o'qilmaydi.
- Asosiy savol: berilgan dastur faqat mo'ljallangan ishni qila oladimi.
- SUID va capability ro'yxati toza o'rnatma bilan solishtiriladi, hammasi topilma emas.
- Tuzatish retest bilan yopiladi, o'zgarishlar `auditd` va `sudo` loglarida kuzatiladi.
