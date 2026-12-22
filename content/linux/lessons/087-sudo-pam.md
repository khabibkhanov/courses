---
n: 87
slug: sudo-pam
title: "sudo va PAM"
summary: "sudo setuid-root dastur sifatida qanday ishlaydi, sudoers qoidalarining tuzilishi (kim, qaysi host, kim nomidan, qaysi buyruq), 'oxirgi mos qoida g'olib' tartibi, NOPASSWD, buyruq argumentlari va wildcard tuzoqlari, env_reset va secure_path. PAM: modul turlari, /etc/pam.d steklari, required, requisite, sufficient, optional va [success=N] boshqaruv bayroqlari. Hammasi real mashinada sinaladi: sudoers drop-in, sudo -l, jurnal, libpam orqali o'zimiz yozgan steklarning bajarilishi. Laboratoriyada PAM steki hisoblanadi va sudoers qoidalarini tekshiruvchi funksiya yoziladi."
duration: 55
sources:
  - id: sudoers
    note: "sudoers(5): qoida tuzilishi (user host=(runas) tag: cmnd), oxirgi mos qoida, NOPASSWD, buyruq argumentlari, wildcard va slash, Defaults (env_reset, secure_path)"
  - id: linux-pam
    note: "pam.conf(5) va Linux-PAM qo'llanmasi: modul turlari (auth, account, session, password), control bayroqlari va [value=action] sintaksisi, stek bajarilishi"
quiz:
  - q: "`ali ALL=(root) NOPASSWD: /usr/bin/cat /var/log/app/*` qoidasi bor. Ali `sudo cat /var/log/app/../../../etc/shadow` ni bajara oladimi va nega?"
    options:
      - "Yo'q: sudo `..` larni ochib, yo'l qoida doirasidan chiqqanini aniqlaydi"
      - "Yo'q: argumentdagi `*` slash'ga mos kelmaydi, faqat fayl nomini qamraydi"
      - "Ha: argumentdagi `*` slash va `..` ni ham qamraydi, yo'l shablonga mos"
      - "Ha, lekin parol bilan: `NOPASSWD` wildcard mos kelgan yo'lga qo'llanmaydi"
    answer: 2
    explain: "sudoers argumentlarni shablon bilan matn sifatida solishtiradi, yo'lni normallashtirmaydi; argumentlarda `*` slash'ga ham mos, shuning uchun `/var/log/app/../../../etc/shadow` shablonga tushadi. Real tekshiruvda aynan shu ishladi va `cat` `/etc/shadow` ni chiqardi. Yechim: wildcard o'rniga aniq buyruq, yoki `sudoedit`, yoki alohida o'qish huquqi (guruh, ACL) bering."
  - q: "`/etc/sudoers.d/` da ikki fayl: birinchisida `ali ALL=(root) NOPASSWD: /usr/bin/id`, ikkinchisida (alifbo tartibida keyin) `ali ALL=(root) /usr/bin/id`. `sudo id` ali uchun nima qiladi?"
    options:
      - "Parolsiz ishlaydi: NOPASSWD kuchliroq"
      - "Parol so'raydi: oxirgi mos kelgan qoida g'olib bo'ladi, u esa NOPASSWD'siz"
      - "Xato beradi: bir buyruq uchun ikkita qoida mumkin emas"
      - "Ikkala qoida qo'shiladi va sudo bir marta parol so'raydi, keyin parolsiz ishlaydi"
    answer: 1
    explain: "sudoers qoidalarni tartib bilan o'qiydi va buyruqqa mos kelgan oxirgisi hal qiladi (real sinovda ikki tartib ham sinaldi: tartib o'zgarsa natija o'zgardi). Shu sababli umumiy guruh qoidalarini (`%sudo ALL=(ALL) ALL`) fayl boshida, istisnolarni oxirida yozish kerak, aksincha emas. Fayl nomlari alifbo tartibida o'qiladi."
  - q: "`/etc/pam.d/` dagi stek: `auth [success=1 default=ignore] pam_unix.so`, keyin `auth requisite pam_deny.so`, keyin `auth required pam_permit.so`. Parol noto'g'ri kiritilsa nima bo'ladi?"
    options:
      - "`pam_unix` xatosi `ignore` bo'ladi, `pam_deny` esa stekni darhol rad etib tugatadi"
      - "`pam_unix` xatosi `ignore` bo'lgani uchun `pam_permit` stek oxirida kiritib yuboradi"
      - "`success=1` noto'g'ri parolda ham `pam_deny` ni o'tkazib, `permit` ga tushadi"
      - "Stek `pam_unix` ning o'zida to'xtab rad etadi, qolgan ikkisi umuman ishlamaydi"
    answer: 0
    explain: "Muvaffaqiyat bo'lsa `success=1` bitta modulni (deny) sakrab o'tadi va `pam_permit` ga tushadi. Muvaffaqiyatsizlikda `default=ignore` hech narsa qilmaydi va navbatdagi `pam_deny` ishlaydi: u doim xato qaytaradi va `requisite` stekni shu zahoti rad etish bilan tugatadi. `pam_permit` bajarilmaydi. Bu aynan Ubuntu `common-auth` ning tuzilishi."
  - q: "Stekda birinchi modul `required` va muvaffaqiyatsiz, ikkinchisi `sufficient` va muvaffaqiyatli. Natija?"
    options:
      - "Muvaffaqiyat: `sufficient` o'tsa, undan oldingi xatolar bekor qilinadi"
      - "Muvaffaqiyat: oxirgi ishlagan modulning javobi stek natijasi bo'ladi"
      - "Config xatosi: `required` dan keyin `sufficient` qo'yish taqiqlangan"
      - "Rad etish: `required` xatosini `sufficient` bekor qila olmaydi"
    answer: 3
    explain: "`required` muvaffaqiyatsiz bo'lsa stek oxirigacha davom etadi, lekin natija rad bo'ladi. `sufficient` esa faqat oldin hech bir required muvaffaqiyatsiz bo'lmaganda stekni muvaffaqiyat bilan tugatadi. Shuning uchun parol tekshiruvi `sufficient` ga qo'yilsa, undan oldingi `required` cheklovlar (masalan hisob bloklangan) chetlab o'tilmaydi."
  - q: "Oddiy foydalanuvchi `sudo -n whoami` qilganda `sudo: a password is required` chiqdi, `sudo -l` esa unga hech narsa ko'rsatmaydi. Eng ehtimolli sabab?"
    options:
      - "PAM modullari yuklanmagan, shuning uchun `sudo` parolni tekshira olmayapti"
      - "`sudo` faylining setuid biti olib tashlangan va u parolni qayta so'rayapti"
      - "Mos sudoers qoidasi yo'q; `-n` da buni ham parol so'rovi yashiradi"
      - "`secure_path` noto'g'ri, shuning uchun `whoami` topilmay, parol so'ralyapti"
    answer: 2
    explain: "`-n` (non-interactive) parol so'ramaydi, shuning uchun parol kerak bo'lgan har qanday holat shu xabar bilan tugaydi, shu jumladan qoida umuman yo'q holat ham (sudo ruxsatsizlikni parol so'ragandan keyin aytadi). `sudo -l` qoidalarni ko'rsatadi, shuni tekshiring. Setuid biti olib tashlansa xabar boshqacha: sudo root huquqini ololmaydi."
  - q: "Foydalanuvchi `APP_MODE=dev sudo -u deploy env` qildi, chiqishda `APP_MODE` yo'q, `HOME` esa `/home/deploy`, `SUDO_USER` mavjud. Bu qaysi sozlama tufayli?"
    options:
      - "`Defaults env_reset`: muhit tozalanadi, asosiy o'zgaruvchilar qayta o'rnatiladi"
      - "`Defaults secure_path`: `PATH` dan tashqari barcha o'zgaruvchi o'chiriladi"
      - "PAM `pam_env`: u chaqiruvchidan kelgan har bir o'zgaruvchini o'chiradi"
      - "`Defaults use_pty`: yangi terminal ochilgani uchun muhit meros o'tmaydi"
    answer: 0
    explain: "`env_reset` (default) sudo'ni chaqiruvchi muhitidan faqat ruxsat etilganlarini (va `env_keep` dagilarni) saqlaydi, qolganlarini tashlaydi. Bu `LD_PRELOAD`, `PATH` kabi o'zgaruvchilar orqali huquqni oshirishga yo'l qo'ymaydi. `secure_path` alohida `PATH` ni belgilaydi."
task:
  title: "sudoers qoidalarini tekshiruvchi"
  prompt: |
    `sudoCheck(rules, user, groups, runas, cmd)` funksiyasini yozing. `rules` - sudoers qoida qatorlari massivi (fayllar tartibida birlashtirilgan), `user` - foydalanuvchi nomi, `groups` - uning guruhlari nomlari, `runas` - kim nomidan bajarilishi so'ralgan (masalan `root`), `cmd` - to'liq buyruq qatori (`/usr/bin/id -u`: yo'l va argumentlar, bo'shliq bilan). Natija: `"deny"`, `"password"` yoki `"nopasswd"`.

    Qoida ko'rinishi: `<kim> <host>=(<runas>) <buyruqlar>`. `kim`: foydalanuvchi nomi, `%guruh` yoki `ALL`. `host` doim `ALL` deb hisoblanadi. `runas`: vergul bilan ajratilgan foydalanuvchilar yoki `ALL`; `:guruh` qismi e'tiborsiz. Buyruqlar vergul bilan ajratilgan; yozuv oldida `NOPASSWD:` yoki `PASSWD:` teg bo'lishi mumkin va u shu qoidadagi keyingi yozuvlarga ham amal qiladi (default `PASSWD`). Yozuv `!` bilan boshlansa, u taqiqlaydi.

    Mos kelish: hammasi qoidalar va yozuvlar tartibida ko'riladi va **oxirgi mos kelgan yozuv** hal qiladi (mos kelmasa `deny`; `!` yozuvi mos kelsa `deny`). `ALL` yozuvi har qanday buyruqqa mos. Aks holda yozuv `yo'l [argumentlar]` ko'rinishida: yo'l shablonida `*` va `?` slash'ga mos kelmaydi; yozuvda argumentlar bo'lmasa har qanday argumentlarga mos (hatto bo'sh); `""` faqat argumentsiz chaqiruvga; argumentlar shablonida `*` va `?` har qanday belgiga (slash'ga ham) mos va shablon argumentlar matniga to'liq mos kelishi kerak.
  lang: ts
  starter: |
    type Verdict = "deny" | "password" | "nopasswd";

    function sudoCheck(rules: string[], user: string, groups: string[], runas: string, cmd: string): Verdict {
      // TODO: har qoidani tahlil qiling (kim, runas, teglar, yozuvlar), oxirgi mos yozuv hal qilsin;
      // "!" taqiqlaydi, argumentlar va wildcard qoidalariga rioya qiling
      let verdict: Verdict = "deny";
      for (const rule of rules) {
        const m = rule.match(/^(\S+)\s+(\S+)=\(([^)]*)\)\s*(.*)$/);
        if (!m) continue;
        if (m[1] !== user) continue;
        for (const e of m[4].split(",").map((s) => s.trim())) {
          if (e === cmd) verdict = "password";
        }
      }
      return verdict;
    }

    console.log(sudoCheck(["ali ALL=(root) /usr/bin/id"], "ali", [], "root", "/usr/bin/id"));
  solution: |
    type Verdict = "deny" | "password" | "nopasswd";

    function sudoCheck(rules: string[], user: string, groups: string[], runas: string, cmd: string): Verdict {
      const re = (pat: string, any: string) =>
        new RegExp("^" + pat.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, any + "*").replace(/\?/g, any) + "$");
      const split = (s: string): [string, string | undefined] => {
        const i = s.indexOf(" ");
        return i < 0 ? [s, undefined] : [s.slice(0, i), s.slice(i + 1)];
      };
      const [cPath, cArgs] = split(cmd);
      const matches = (entry: string) => {
        if (entry === "ALL") return true;
        const [pPath, pArgs] = split(entry);
        if (!re(pPath, "[^/]").test(cPath)) return false;
        if (pArgs === undefined) return true;
        if (pArgs === '""') return cArgs === undefined || cArgs === "";
        return re(pArgs, ".").test(cArgs ?? "");
      };
      let verdict: Verdict = "deny";
      for (const rule of rules) {
        const m = rule.match(/^(\S+)\s+(\S+)=\(([^)]*)\)\s*(.*)$/);
        if (!m) continue;
        const who = m[1];
        if (!(who === "ALL" || who === user || (who.startsWith("%") && groups.includes(who.slice(1))))) continue;
        const runList = m[3].split(":")[0].split(",").map((s) => s.trim());
        if (!(runList.includes("ALL") || runList.includes(runas))) continue;
        let tag: "password" | "nopasswd" = "password";
        for (let e of m[4].split(",").map((s) => s.trim())) {
          const t = e.match(/^(NOPASSWD|PASSWD):\s*(.*)$/);
          if (t) { tag = t[1] === "NOPASSWD" ? "nopasswd" : "password"; e = t[2]; }
          const neg = e.startsWith("!");
          if (neg) e = e.slice(1).trim();
          if (matches(e)) verdict = neg ? "deny" : tag;
        }
      }
      return verdict;
    }

    console.log(sudoCheck(["ali ALL=(root) /usr/bin/id"], "ali", [], "root", "/usr/bin/id"));
  solutionNotes: |
    - Tartib hal qiluvchi: hamma qoida va yozuvlar ketma-ket ko'riladi va har mos kelish natijani almashtiradi. Shuning uchun `NOPASSWD: ALL, !/usr/bin/su` da `su` taqiqlanadi, lekin `!/usr/bin/su, NOPASSWD: ALL` da yana ruxsat beriladi.
    - Teg (`NOPASSWD:` yoki `PASSWD:`) yozuv oldida turadi va keyingi yozuvlarga o'tadi: shuning uchun `tag` o'zgaruvchisi qoida ichida ketma-ket yangilanadi va har qoida boshida `PASSWD` ga qaytadi.
    - Yo'l shablonida `*` ni `[^/]*` ga, argumentlarda esa `.*` ga aylantiramiz: sudoers'dagi farq aynan shu (argumentlarda slash'ga ham mos).
    - Regex'da maxsus belgilarni (`.`, `+`, `(`...) avval qochiramiz, so'ng `*` va `?` ni shablon sifatida qo'yamiz.
  checklist:
    - "Qoida satri `kim host=(runas) yozuvlar` ko'rinishida tahlil qilinadi"
    - "`kim`: nom, `%guruh` yoki `ALL`; runas ro'yxatida `ALL` yoki so'ralgan foydalanuvchi bo'lishi kerak"
    - "Teglar keyingi yozuvlarga o'tadi, default `PASSWD`"
    - "Oxirgi mos yozuv hal qiladi, `!` taqiqlaydi"
    - "Argument qoidalari: yo'q = hammasi, `\"\"` = bo'sh, shablonda `*` slash'ga ham mos; yo'lda mos emas"
---

## Muammo

Jamoada ikki xil kerak. Dasturchi `ali` production serverda faqat servisni qayta ishga tushirib, jurnalni o'qiy olishi kerak, root parolini bilmasligi va butun tizimga kira olmasligi kerak. Boshqa tomondan, "tezroq bo'lsin" deb kimdir `/etc/sudoers` ga `ali ALL=(ALL) NOPASSWD: ALL` yozadi va endi Ali istalgan buyruqni root bilan bajaradi. Yana kimdir `ali ALL=(root) NOPASSWD: /usr/bin/cat /var/log/app/*` qo'shadi va endi Ali `cat /var/log/app/../../../etc/shadow` ni ham o'qiy oladi.

Ikkinchi tomondan, SSH orqali kirishda, `su` da va `sudo` da parol tekshiruvi har joyda bir xil ishlaydi va uni bitta joydan sozlash mumkin: bu **PAM**. Bu darsda `sudo` qoidalari qanday o'qilishini, ular qayerda xato qilinishini va PAM steklari qanday bajarilishini real mashinada sinaymiz.

## Asosiy g'oya

### sudo oddiy dastur

`sudo` sehrli mexanizm emas: u setuid-root dastur (`-rwsr-xr-x root root /usr/bin/sudo`, 84-dars). Oddiy foydalanuvchi uni ishga tushiradi, `execve()` effective UID'ni 0 qiladi, `sudo` esa quyidagilarni bajaradi: (1) `/etc/sudoers` va `@includedir` bilan ulangan `/etc/sudoers.d/*` ni o'qib, so'ralgan buyruq shu foydalanuvchi uchun ruxsat etilganini tekshiradi; (2) kerak bo'lsa PAM orqali parol so'raydi; (3) muhitni tozalab, UID/GID'ni (`-u` bilan so'ralgan) o'zgartiradi (83-dars: `setresuid`); (4) buyruqni `execve()` qiladi va jurnalga yozadi. Shuning uchun xavfsizlik sudoers fayli to'g'riligiga va `sudo` binarining yangilanishiga tayanadi.

### sudoers qoidasi

Qoida shunday: `kim  host=(kim_nomidan[:guruh])  [TEG:]  buyruqlar`. Misol (real mashinadagi Ubuntu default'i): `%sudo ALL=(ALL:ALL) ALL`: `sudo` guruhi a'zolari istalgan hostda istalgan foydalanuvchi va guruh nomidan istalgan buyruqni bajara oladi (parol bilan). Asosiy qismlar:

- `kim`: foydalanuvchi, `%guruh` yoki `ALL`.
- `(runas)`: qaysi foydalanuvchi sifatida; `(root)`, `(www-data)`, `(ALL)`. Bo'lmasa faqat root.
- teglar: `NOPASSWD:` parolsiz, `PASSWD:` parol bilan (default); teg o'zidan keyingi yozuvlarga o'tadi.
- buyruq: to'liq yo'l (`/usr/bin/systemctl`), argumentlar bilan yoki yo'q, `ALL`, `!` bilan taqiqlash, `Cmnd_Alias` nomi.

`/etc/sudoers` ni faqat `visudo` bilan tahrirlang: u saqlashdan oldin sintaksisni tekshiradi (`visudo -cf fayl` tekshiradi, xato bo'lsa qatorni ko'rsatadi). Sudoers'dagi sintaksis xatosi sudo'ni butunlay ishdan chiqaradi, shu sababli `sudo` bilan tahrir qilib, sessiyani yopmay turib tekshirib ko'ring. Alohida qoidalar `/etc/sudoers.d/` ga fayl qilib (mode `0440`) qo'yiladi: bu paketlar va avtomatlashtirish uchun qulay.

### Oxirgi mos kelgan qoida g'olib

Eng ko'p xato qilinadigan joy: sudoers qoidalarni tartib bilan o'qiydi va buyruqqa mos kelgan **oxirgisi** hal qiladi (sudoers(5)). Birinchi mos kelgani emas va "eng cheklovchisi" emas. Shu sababli `%sudo ALL=(ALL) ALL` ni fayl boshida, aniq istisnolarni undan keyin yozish kerak; teskari tartibda umumiy qoida istisnoni bekor qiladi. Xuddi shu qoida qoida ichidagi yozuvlarga ham tegishli: `NOPASSWD: ALL, !/usr/bin/su` da `su` taqiqlanadi, lekin `!/usr/bin/su, NOPASSWD: ALL` da yana ruxsat. Real mashinada ikkita qoida bilan sinaldi: `NOPASSWD: /usr/bin/id` dan keyin `/usr/bin/id` (parolli) bo'lsa `sudo -n id` `a password is required` berdi, tartib teskari bo'lsa buyruq parolsiz ishladi.

### Buyruq argumentlari va wildcard

Sinalgan qoidalar (sudo 1.9.15p5):

| Qoida yozuvi | `id` | `id -u` | `id -a` |
|--------------|------|---------|---------|
| `/usr/bin/id` (argumentsiz) | ha | ha | ha |
| `/usr/bin/id -u` | yo'q | ha | yo'q |
| `/usr/bin/id ""` | ha | yo'q | yo'q |
| `/usr/bin/id *` | ha | ha | ha |

Argumentsiz yozuv har qanday argumentlarga ruxsat beradi. Kuchli xavf: argumentlarda `*` slash'ga ham mos keladi va yo'l normallashtirilmaydi, shuning uchun `cat /tmp/l87/*` ga `cat /tmp/l87/../../etc/shadow` ham mos (real sinovda `/etc/shadow` chiqdi). Yo'l qismida esa `*` slash'ga mos kelmaydi: `/usr/*` qoidasi `/usr/bin/id` ni qamramadi.

## Chuqurroq: muhit, jurnal, timestamp va PAM

### Muhit va jurnal

`Defaults env_reset` (default) chaqiruvchining muhitini tozalab, `HOME`, `USER`, `LOGNAME`, `MAIL` ni maqsadli foydalanuvchi uchun qayta o'rnatadi va `SUDO_USER`, `SUDO_UID`, `SUDO_COMMAND` qo'shadi; `LD_PRELOAD` kabilar tashlanadi. `secure_path` `PATH` ni qat'iy belgilaydi, foydalanuvchining `PATH` iga ishonmaydi. `use_pty` buyruqni yangi pseudo-terminalda ishga tushiradi. Real mashinada `APP_MODE=dev sudo -u l87b env` chiqishida `APP_MODE` yo'q edi, `HOME=/home/l87b`, `SUDO_USER=l87a`, `SUDO_COMMAND=/usr/bin/env` bor edi.

Har chaqiruv jurnalga yoziladi (syslog `authpriv` yoki `Defaults logfile=`): kim, qaysi katalogdan, kim nomidan va qanday buyruq, rad etilganlar ham. Parol xatosi jurnalda alohida yozuv bo'ladi (`1 incorrect password attempt`). Bu auditda eng birinchi qaraladigan joy.

Parol bir marta kiritilgach, sudo "timestamp" yozadi (`/run/sudo/ts/<uid>`, real mashinada `-rw------- root l87a` fayl paydo bo'ldi) va bu sudo build'iga ko'ra 15 daqiqa amal qiladi; timestamp terminal bo'yicha (`tty_tickets`). `sudo -k` uni o'chiradi.

### PAM nima

**PAM** (Pluggable Authentication Modules) - dasturlarning autentifikatsiyasini ularning o'zidan ajratadigan kutubxona. `sudo`, `su`, `sshd`, `login` kodiga parolni tekshirish yozilmagan: ular `pam_start("sudo", ...)` deb PAM'ga murojaat qiladi, PAM esa `/etc/pam.d/sudo` (xizmat nomi bilan fayl) dagi modullar zanjirini bajaradi. Shu sababli parol siyosatini, ikki faktorli kirishni yoki LDAP'ni bir joyda o'zgartirsangiz, hamma xizmatlarga ta'sir qiladi (sshd faqat `UsePAM yes` bo'lsa, 88-dars).

Modullar to'rt turga bo'linadi:

| Tur | Vazifasi | Misol modul |
|-----|----------|-------------|
| `auth` | foydalanuvchi o'zi aytgan kishimi (parol) | `pam_unix` |
| `account` | hisob yaroqlimi (muddati, vaqti) | `pam_unix`, `pam_nologin` |
| `session` | sessiya boshlanishi/tugashi | `pam_limits`, `pam_systemd`, `pam_env` |
| `password` | parolni o'zgartirish | `pam_unix`, `pam_pwquality` |

Real `/etc/pam.d/sudo` (Ubuntu 24.04) o'zi bir necha qator: `session required pam_limits.so`, `pam_env.so` va `@include common-auth`, `common-account`, `common-session-noninteractive`. Ya'ni parol tekshiruvi umumiy `common-auth` da turadi. `pam_unix` parolni 83-darsdagi `/etc/shadow` dagi xesh bilan solishtiradi.

### Stek bajarilishi va control bayroqlari

Har xizmat uchun har turda modullar ketma-ketligi (stek) bor. Har qator: `tur  control  modul  argumentlar`. `control` modul natijasini stek qarorida qanday ishlatishni aytadi (pam.conf(5)):

- `required`: muvaffaqiyatsiz bo'lsa stek oxirigacha davom etadi, lekin yakuniy natija rad. Muvaffaqiyat bo'lsa davom.
- `requisite`: muvaffaqiyatsiz bo'lsa stek darhol rad bilan tugaydi.
- `sufficient`: muvaffaqiyat bo'lsa va oldin required xato bo'lmasa, stek darhol muvaffaqiyat bilan tugaydi; muvaffaqiyatsizlik e'tiborsiz.
- `optional`: natijasi faqat u stekdagi yagona modul bo'lsagina hisobga olinadi.
- `[muvaffaqiyat=amal ...]`: har natija kodi uchun aniq amal: `ok`, `done` (ok va darhol tugat), `bad`, `die` (bad va darhol tugat), `ignore`, `reset` yoki son `N` (keyingi `N` modulni sakrab o'tish).

Quyidagi qator Ubuntu'ning `common-auth` ida real turibdi: `auth [success=1 default=ignore] pam_unix.so nullok`, keyin `auth requisite pam_deny.so`, keyin `auth required pam_permit.so`. Mantiq: `pam_unix` muvaffaqiyatli bo'lsa `pam_deny` sakrab o'tiladi va `pam_permit` stekni muvaffaqiyat bilan tugatadi. Muvaffaqiyatsiz bo'lsa natija e'tiborsiz qoldiriladi, `pam_deny` doim xato qaytaradi va requisite stekni rad bilan to'xtatadi. Debian'ning o'z izohi aytganidek, oxirgi `pam_permit` stekda muvaffaqiyat kodi o'rnatuvchi hech kim bo'lmasa ham natijani musbat qilish uchun turadi. Stekdagi hamma modul `ignore` qaytarsa, oxirida natija rad (`Permission denied`): real sinovda yagona `optional` modul muvaffaqiyatsiz bo'lganda `6 Permission denied` chiqdi.

## Misol: PAM steki va sudoers wildcard

### Real PAM steki

Xizmat nomi bilan `/etc/pam.d/` ga sinov fayllari yozib, ularni `libpam` ga Python `ctypes` orqali (`pam_start`, `pam_authenticate`) berdik: haqiqiy PAM bajaruvchisi. Modullar: `pam_succeed_if user = l87a` (nom `l87a` bo'lsa muvaffaqiyat), `pam_echo M1` (xabar chiqaradi, natijaga ta'sir qilmaydi, shuning uchun qaysi modul bajarilganini ko'rsatadi), `pam_permit`, `pam_deny`. Steklar:

```text
l87-req: required echo M1 / required succeed_if / required echo M2 / required permit
l87-rq : required echo M1 / requisite succeed_if / required echo M2 / required permit
l87-suf: required echo M1 / sufficient succeed_if / required echo M2 / required deny
l87-jmp: [success=2 default=ignore] succeed_if / required echo M3 / requisite deny / required echo M4 / required permit
```

```bash
for u in l87a l87b; do python3 pamrun.py $u l87-req l87-rq l87-suf l87-jmp; done
```

```text
l87-req  l87a  ishlagan: M1 M2  natija: 0 Success
l87-rq   l87a  ishlagan: M1 M2  natija: 0 Success
l87-suf  l87a  ishlagan: M1     natija: 0 Success
l87-jmp  l87a  ishlagan: M4     natija: 0 Success
l87-req  l87b  ishlagan: M1 M2  natija: 7 Authentication failure
l87-rq   l87b  ishlagan: M1     natija: 7 Authentication failure
l87-suf  l87b  ishlagan: M1 M2  natija: 7 Authentication failure
l87-jmp  l87b  ishlagan: M3     natija: 7 Authentication failure
```

`l87b` uchun `succeed_if` muvaffaqiyatsiz. `required` stekda M2 baribir ishladi (`l87-req`, natija rad), `requisite` da esa M1 dan keyin to'xtadi. `sufficient` `l87a` uchun M1 dan keyin tugadi: stekdagi oxirgi `pam_deny` hech qachon bajarilmadi. `l87-jmp` da `success=2` ikkita modulni sakradi: `l87a` M3 va `pam_deny` ni tashlab M4 ga o'tdi, `l87b` esa M3 ni ishlatib, `pam_deny` da to'xtadi. Endi shu mantiqni TypeScript'da hisoblab, natijalar mos kelishini ko'ramiz:

```os run
type Res = "success" | "fail" | "ignore";
type Mod = { name: string; run: (user: string) => Res; echo?: string };
const mods: Record<string, (arg: string) => Mod> = {
  succeed_if: (a) => ({ name: "succeed_if", run: (u) => (u === a ? "success" : "fail") }),
  echo: (a) => ({ name: "echo", run: () => "ignore", echo: a }),
  permit: () => ({ name: "permit", run: () => "success" }),
  deny: () => ({ name: "deny", run: () => "fail" }),
};
const SIMPLE: Record<string, Record<string, string>> = {
  required: { success: "ok", ignore: "ignore", default: "bad" }, requisite: { success: "ok", ignore: "ignore", default: "die" },
  sufficient: { success: "done", ignore: "ignore", default: "ignore" }, optional: { success: "ok", ignore: "ignore", default: "ignore" },
};
function stack(lines: string[], user: string) {
  const ran: string[] = [];
  let status: "undef" | "ok" | "bad" = "undef";
  let i = 0;
  while (i < lines.length) {
    const m = lines[i].match(/^(\[[^\]]*\]|\S+)\s+(\S+)\s*(.*)$/)!;
    const map: Record<string, string> = m[1].startsWith("[")
      ? Object.fromEntries(m[1].slice(1, -1).trim().split(/\s+/).map((kv) => kv.split("=")))
      : SIMPLE[m[1]];
    const mod = mods[m[2]](m[3]);
    if (mod.echo) ran.push(mod.echo);
    const act = map[mod.run(user)] ?? map.default ?? "bad";
    i++;
    if (act === "ignore") continue;
    if (/^\d+$/.test(act)) { if (status === "undef") status = "ok"; i += Number(act); continue; }
    if (act === "ok" || act === "done") { if (status === "undef") status = "ok"; if (act === "done") break; }
    else if (act === "bad" || act === "die") { status = "bad"; if (act === "die") break; }
    else if (act === "reset") status = "undef";
  }
  return { ran: ran.join(" ") || "-", result: status === "ok" ? "0 Success" : "7 Authentication failure" };
}
const stacks: Record<string, string[]> = {
  "l87-req": ["required echo M1", "required succeed_if l87a", "required echo M2", "required permit"],
  "l87-rq": ["required echo M1", "requisite succeed_if l87a", "required echo M2", "required permit"],
  "l87-suf": ["required echo M1", "sufficient succeed_if l87a", "required echo M2", "required deny"],
  "l87-jmp": ["[success=2 default=ignore] succeed_if l87a", "required echo M3", "requisite deny", "required echo M4", "required permit"],
};
const rows = [];
for (const u of ["l87a", "l87b"]) for (const [nom, lines] of Object.entries(stacks)) rows.push({ stek: nom, user: u, ...stack(lines, u) });
os.table(rows);
```

```text
 stek    | user | ran   | result
---------+------+-------+--------------------------
 l87-req | l87a | M1 M2 | 0 Success
 l87-rq  | l87a | M1 M2 | 0 Success
 l87-suf | l87a | M1    | 0 Success
 l87-jmp | l87a | M4    | 0 Success
 l87-req | l87b | M1 M2 | 7 Authentication failure
 l87-rq  | l87b | M1    | 7 Authentication failure
 l87-suf | l87b | M1 M2 | 7 Authentication failure
 l87-jmp | l87b | M3    | 7 Authentication failure
```

Jadval real chiqishdagi sakkizta qatorga aynan mos: ishlagan modullar (`ran`) va natija. Modelda faqat `auth` va to'rt turdagi modul bor; real PAM'da `pam_unix` parolni o'qish uchun conversation funksiyasi orqali foydalanuvchidan so'raydi, natija kodlari ko'p (`PAM_AUTHINFO_UNAVAIL`, `PAM_USER_UNKNOWN`...) va bo'sh stekdan "hech narsa hal qilmadi" holati rad bilan tugaydi, bu yerda esa shu holat `status === "undef"` orqali rad deb olingan.

### Real sudo: qoidalar va tuzoqlar

Sinov uchun `/etc/sudoers.d/l87` fayli yozildi (mode `0440`, avval `visudo -cf` bilan tekshirildi):

```text
Defaults:l87a logfile="/tmp/l87/sudo.log"
l87a ALL=(l87b) NOPASSWD: /usr/bin/id, /usr/bin/whoami, /usr/bin/env
l87a ALL=(root) NOPASSWD: /usr/bin/cat /tmp/l87/*
```

```bash
sudo -n -u l87b id -u; sudo -n id; sudo -n -u l87b ls          # l87a nomidan
sudo -n cat /tmp/l87/f.txt
sudo -n cat /tmp/l87/../../etc/shadow | cut -c1-5
sudo -n cat /etc/shadow | cut -c1-5
```

```text
30034
sudo: a password is required
sudo: a password is required
secret
root:
daemo
bin:*
sys:*
...
sudo: a password is required
```

Birinchi buyruq (`-u l87b id -u`) qoidaga mos va parolsiz ishladi (30034 - `l87b` UID'i). `sudo -n id` (root nomidan) va `ls` ga mos qoida yo'q: `-n` rejimida bu `a password is required` bilan tugaydi. `cat /tmp/l87/f.txt` ishladi, `cat /etc/shadow` mos emas, lekin `cat /tmp/l87/../../etc/shadow` wildcard'ga mos keldi va hammaning `/etc/shadow` ichidagi xeshlarni chiqardi (har qatorning boshi chop etildi). Bu yuqoridagi test savolining aynan o'zi. Jurnaldagi yozuvlar:

```text
Dec 15 18:02:20 : l87a : PWD=/tmp/l87 ; USER=root ; COMMAND=/usr/bin/cat /tmp/l87/f.txt
Dec 15 18:02:20 : l87a : PWD=/tmp/l87 ; USER=root ; COMMAND=/usr/bin/cat /tmp/l87/../../etc/shadow
Dec 15 18:02:20 : l87a : a password is required ; PWD=/tmp/l87 ; USER=root ; COMMAND=/usr/bin/cat /etc/shadow
```

(Jurnal qatorlari kengligi uchun ikki qatordan birlashtirildi.) Ikkinchi qatordagi buyruq jurnalda yo'l bilan to'liq ko'rinadi: audit paytida shunday `..` ni topish mumkin. Muhit tozalanishi:

```bash
APP_MODE=dev sudo -n -u l87b env | grep -E '^(HOME|LOGNAME|USER|SUDO_USER|SUDO_UID|SUDO_COMMAND|APP_MODE|PATH)='
```

```text
PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin:/snap/bin
LOGNAME=l87b
USER=l87b
HOME=/home/l87b
SUDO_COMMAND=/usr/bin/env
SUDO_USER=l87a
SUDO_UID=30033
```

`APP_MODE` yo'q: `env_reset` uni tashladi. `PATH` `secure_path` dan keladi. Parol bilan chaqirish uchun `sudo -S` stdin'dan o'qiydi (`pam_unix` conversation orqali so'raydi):

```text
[sudo] password for l87a: Sorry, try again.
[sudo] password for l87a:
sudo: no password was provided
sudo: 1 incorrect password attempt
```

Noto'g'ri parol rad etildi, jurnalda `1 incorrect password attempt` yozuvi paydo bo'ldi. Hammasini yakunda tozaladik (sudoers fayli, PAM sinov fayllari, foydalanuvchilar). Endi wildcard qoidalarini laboratoriyada ko'ramiz: shablonni regex'ga aylantirib, yo'l va argumentlarda `*` qanday farq qilishini real natijalar bilan solishtiramiz:

```os run
const glob = (p: string, star: string) => new RegExp("^" + p.replace(/[.+^${}()|[\]\\]/g, "\\$&").replace(/\*/g, star + "*") + "$");
const yol = (pat: string, v: string) => glob(pat, "[^/]").test(v);
const arg = (pat: string, v: string) => glob(pat, ".").test(v);
os.table([
  { qoida: "/usr/* (yo'l)", buyruq: "/usr/bin/id", natija: yol("/usr/*", "/usr/bin/id") },
  { qoida: "/usr/bin/i* (yo'l)", buyruq: "/usr/bin/id", natija: yol("/usr/bin/i*", "/usr/bin/id") },
  { qoida: "/tmp/l87/* (arg)", buyruq: "/tmp/l87/f.txt", natija: arg("/tmp/l87/*", "/tmp/l87/f.txt") },
  { qoida: "/tmp/l87/* (arg)", buyruq: "/tmp/l87/a/b", natija: arg("/tmp/l87/*", "/tmp/l87/a/b") },
  { qoida: "/tmp/l87/* (arg)", buyruq: "/tmp/l87/../../etc/shadow", natija: arg("/tmp/l87/*", "/tmp/l87/../../etc/shadow") },
  { qoida: "/tmp/l87/* (arg)", buyruq: "/etc/shadow", natija: arg("/tmp/l87/*", "/etc/shadow") },
]);
```

```text
 qoida              | buyruq                    | natija
--------------------+---------------------------+--------
 /usr/* (yo'l)      | /usr/bin/id               | false
 /usr/bin/i* (yo'l) | /usr/bin/id               | true
 /tmp/l87/* (arg)   | /tmp/l87/f.txt            | true
 /tmp/l87/* (arg)   | /tmp/l87/a/b              | true
 /tmp/l87/* (arg)   | /tmp/l87/../../etc/shadow | true
 /tmp/l87/* (arg)   | /etc/shadow               | false
```

Real sudo bilan birga: `/usr/*` qoidasi `/usr/bin/id` ni qamramadi, `/usr/bin/i*` esa `id` va `install` ni qamradi (ikkalasi ham sinaldi). Argumentlarda `/tmp/l87/a/b` va `../../etc/shadow` mos keldi, `/etc/shadow` mos kelmadi. Normallashtirish yo'q: matn bo'yicha mos kelish.

### Mashq: sudoers qoidalarini tekshiruvchi

`sudoCheck` ni yozing. Starter faqat foydalanuvchi nomi va buyruqqa to'liq tenglikni tekshiradi: teglar, guruhlar, `!`, argument va wildcard qoidalarini qo'shing.

```os run
type Verdict = "deny" | "password" | "nopasswd";

function sudoCheck(rules: string[], user: string, groups: string[], runas: string, cmd: string): Verdict {
  // TODO: har qoidani tahlil qiling (kim, runas, teglar, yozuvlar), oxirgi mos yozuv hal qilsin;
  // "!" taqiqlaydi, argumentlar va wildcard qoidalariga rioya qiling
  let verdict: Verdict = "deny";
  for (const rule of rules) {
    const m = rule.match(/^(\S+)\s+(\S+)=\(([^)]*)\)\s*(.*)$/);
    if (!m) continue;
    if (m[1] !== user) continue;
    for (const e of m[4].split(",").map((s) => s.trim())) {
      if (e === cmd) verdict = "password";
    }
  }
  return verdict;
}

console.log(sudoCheck(["ali ALL=(root) /usr/bin/id"], "ali", [], "root", "/usr/bin/id"));
```

```os test
const S = (rules: string[], cmd: string, runas = "root", user = "ali", groups: string[] = []) => sudoCheck(rules, user, groups, runas, cmd);
check("guruh qoidasi: %sudo a'zosi parol bilan ruxsat oladi, boshqa guruh yo'q", () => S(["%sudo ALL=(ALL:ALL) ALL"], "/usr/bin/id", "root", "ali", ["sudo"]) === "password" && S(["%sudo ALL=(ALL:ALL) ALL"], "/usr/bin/id", "root", "ali", ["dev"]) === "deny");
check("NOPASSWD teg keyingi yozuvlarga o'tadi, PASSWD uni qaytaradi", () => { const r = ["ali ALL=(root) NOPASSWD: /usr/bin/id, /usr/bin/env, PASSWD: /usr/bin/whoami"]; return S(r, "/usr/bin/env") === "nopasswd" && S(r, "/usr/bin/whoami") === "password"; });
check("oxirgi mos qoida hal qiladi (tartib muhim)", () => S(["ali ALL=(root) NOPASSWD: /usr/bin/id", "ali ALL=(root) /usr/bin/id"], "/usr/bin/id") === "password" && S(["ali ALL=(root) /usr/bin/id", "ali ALL=(root) NOPASSWD: /usr/bin/id"], "/usr/bin/id") === "nopasswd");
check("! yozuvi oxirgi bo'lsa taqiqlaydi, oldin bo'lsa ALL qaytaradi", () => S(["ali ALL=(root) NOPASSWD: ALL, !/usr/bin/su"], "/usr/bin/su") === "deny" && S(["ali ALL=(root) NOPASSWD: !/usr/bin/su, ALL"], "/usr/bin/su") === "nopasswd");
check("argumentlar: yo'q = hammasi, \"\" = bo'sh, aniq = aniq mos", () => { const id = (a: string) => ["ali ALL=(root) NOPASSWD: /usr/bin/id" + a]; return S(id(""), "/usr/bin/id -a") === "nopasswd" && S(id(' ""'), "/usr/bin/id") === "nopasswd" && S(id(' ""'), "/usr/bin/id -u") === "deny" && S(id(" -u"), "/usr/bin/id -u") === "nopasswd" && S(id(" -u"), "/usr/bin/id -g") === "deny"; });
check("wildcard: argumentlarda slash'ga mos (../ ham), yo'lda mos emas", () => S(["ali ALL=(root) NOPASSWD: /usr/bin/cat /srv/*"], "/usr/bin/cat /srv/../etc/shadow") === "nopasswd" && S(["ali ALL=(root) NOPASSWD: /usr/*"], "/usr/bin/id") === "deny" && S(["ali ALL=(root) NOPASSWD: /usr/bin/i*"], "/usr/bin/install -h") === "nopasswd");
check("runas: (root) boshqa foydalanuvchi uchun ruxsat bermaydi, (ALL) beradi", () => S(["ali ALL=(root) /usr/bin/id"], "/usr/bin/id", "deploy") === "deny" && S(["ali ALL=(ALL) /usr/bin/id"], "/usr/bin/id", "deploy") === "password");
```

## Qachon qo'llamaslik kerak

Keng tarqalgan noto'g'ri qarorlar:

- **`NOPASSWD: ALL`.** Foydalanuvchi akkaunti (SSH kaliti, parol, brauzer sessiyasi) buzilsa hujumchi darhol root bo'ladi. Avtomatlashtirish uchun aniq buyruqlar ro'yxati yoki alohida servis akkaunti yaxshiroq. (Sandbox'lar va CI'da bu qabul qilinadi, lekin production serverda emas.)
- **Wildcard bilan "papka ichidagi hammasi".** `cat /var/log/app/*` yuqorida ko'rsatilganidek chetlab o'tiladi. Kerakli ma'lumotni fayl ruxsati, guruh yoki ACL bilan bering (84, 85-darslar) yoki `sudoedit` ishlating.
- **Oddiy foydalanuvchi o'zgartira oladigan skript/dasturni sudo'da ruxsat etish.** Agar `/usr/local/bin/deploy.sh` ga yozish huquqi Alida bo'lsa, `sudo deploy.sh` unga root beradi. Sudo'da ruxsat etilgan fayl root egali va boshqalarga yopiq bo'lishi kerak.
- **Keyin shell ochadigan dasturlarga ruxsat.** `sudo vim`, `less`, `find`, `awk`, `tar` ning aksariyati ichidan shell ochishga (`:!sh`, `-exec`, `--checkpoint-action`) imkon beradi: "faqat `vim`" aslida "hamma narsa". Alternativ: `sudoedit` va `NOEXEC:` tegi (har doim ishonchli emas).
- **PAM stekini qo'lda tahrir qilib, sessiyani yopib qo'yish.** `/etc/pam.d/common-auth` dagi xato hamma kirishni to'xtatadi. O'zgartirishdan oldin boshqa root sessiyasini ochiq qoldiring va `pam-auth-update` kabi vositalardan foydalaning.
- **`sufficient` ni required cheklovlardan oldin qo'yish.** Muvaffaqiyatli `sufficient` darhol stekni yakunlaydi, undan keyingi `required` cheklovlar (hisob bloklanishi, vaqt) hech qachon ishlamasligi mumkin (pam_time, pam_faillock tartibiga e'tibor bering).
- **sudo'ni xavfsizlik chegarasi deb hisoblash.** Sudo'ga ruxsati bor foydalanuvchi, agar qoidalar noto'g'ri bo'lsa, aslida rootga teng. Haqiqiy izolyatsiya kerak bo'lsa, alohida UID, capability'lar (86-dars) va seccomp (90-dars) kabi mexanizmlar kerak.

## Production'da

`sudo -l -U <foydalanuvchi>` (root bilan) hamma qoidalarni ochiq ko'rsatadi, `sudo -ll` esa qoida manbasi (`/etc/sudoers.d/fayl`) va `Options: !authenticate` ni ko'rsatadi: audit uchun eng foydali. Har o'zgartirishdan keyin `visudo -c` ni ishga tushiring, drop-in fayllarni `root:root 0440` qiling va fayl nomida nuqta yoki `~` ishlatmang (sudo bunday fayllarni o'qimaydi). Jurnal: `journalctl -t sudo` yoki `/var/log/auth.log` (distributivga qarab): rad etilgan chaqiruvlar va `incorrect password attempt` qatorlari hujum yoki noto'g'ri sozlama belgisi. SSH kirishlari uchun `last`, `lastb` va PAM'dagi `pam_faillock` (blok soni) foydali. PAM muammosida jurnal `/var/log/auth.log`/`journalctl -u ssh` da `pam_unix(...)`, `pam_faillock(...)` qatorlarini qidiring; `ldd /usr/bin/su | grep pam` kabi buyruq xizmat PAM bilan bog'langanini ko'rsatadi (sudo'da PAM kutubxonasi `sudoers.so` plagini orqali ulanadi). Parolsiz avtomatlashtirish uchun sudo'ga emas, kerakli capability yoki systemd'ning `User=`, `AmbientCapabilities=` sozlamalariga tayaning.

## Xulosa

- `sudo` setuid-root dastur: sudoers qoidalarini tekshiradi, kerak bo'lsa PAM orqali parol so'raydi, muhitni tozalaydi va buyruqni boshqa UID bilan ishga tushiradi.
- Sudoers qoidasi `kim host=(runas) [TEG:] buyruq`; buyruqqa mos kelgan oxirgi qoida (va qoida ichida oxirgi yozuv) hal qiladi, shuning uchun umumiy qoidalar boshda, istisnolar oxirda turadi.
- Argumentsiz yozuv har qanday argumentga ruxsat beradi; argumentlarda `*` slash va `..` ni ham qamraydi (yo'l normallashtirilmaydi), shuning uchun wildcard'li qoidalar ko'pincha chetlab o'tiladi.
- `env_reset`, `secure_path` va jurnal (syslog yoki `logfile`) sudo'ning asosiy himoyalari; `visudo -c` bilan har o'zgarishni tekshiring.
- PAM xizmat nomi bilan `/etc/pam.d/` fayllaridagi modullar zanjirini bajaradi; `required` xatoda davom etib rad qiladi, `requisite` darhol to'xtatadi, `sufficient` muvaffaqiyatda darhol qabul qiladi, `[success=N]` modullarni sakraydi.
- Ubuntu `common-auth` `pam_unix`, `pam_deny`, `pam_permit` va `success=1` sakrashi bilan qurilgan; hamma modul `ignore` qaytarsa stek rad bilan tugaydi.
