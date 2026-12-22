---
n: 89
slug: selinux-apparmor
title: "MAC: SELinux va AppArmor"
summary: "Discretionary access control (DAC) nima uchun yetmasligi va mandatory access control (MAC) uni qanday to'ldirishi: LSM framework, hook'lar va ikki tekshiruv ketma-ketligi. SELinux: label'lar (user:role:type:level), type enforcement, default deny, enforcing va permissive rejimlar. AppArmor: yo'l asosidagi profile'lar, complain va enforce. Landlock: oddiy foydalanuvchi o'zini cheklashi. Real mashinada faol LSM ro'yxati (lockdown,capability,landlock,bpf) o'qiladi, SELinux kernelda mavjud, lekin faol emasligi ko'rsatiladi va Landlock bilan root'ning fayllarga kirishi kernel darajasida cheklanadi; laboratoriyada SELinux kontekstlari, type enforcement va AppArmor profile'ining yo'l qoidalari modellanadi."
duration: 55
sources:
  - id: k-lsm
    note: "Linux Security Modules: umumiy hook framework, /sys/kernel/security/lsm faol modullar ro'yxati, capability'lar ham modul sifatida"
  - id: k-selinux
    note: "SELinux: kernel quyi tizimi, userspace va reference policy havolalari, siyosatni yuklash va fayl tizimini label'lash"
  - id: k-apparmor
    note: "AppArmor: task asosidagi profile'lar, profile'siz jarayonlar unconfined (oddiy DAC), CONFIG_LSM va yoqish/o'chirish"
  - id: k-landlock
    note: "Landlock: unprivileged access control, ruleset, ABI versiyasi, no_new_privs talabi, qatlamlarning kesishishi"
quiz:
  - q: "Root sifatida ishlayotgan veb-server buzildi, hujumchi `/home/ali/notes.txt` faylini o'qimoqchi. Fayl rejimi 644. SELinux enforcing va `httpd_t` ga `user_home_t:file read` ruxsati berilmagan. Natija?"
    options:
      - "O'qiydi: 644 ruxsat bergani uchun MAC faqat log yozib, to'smaydi"
      - "O'qiydi: root jarayon uchun SELinux tekshiruvi o'tkazib yuboriladi"
      - "O'qiydi: `allow` qoidasi yo'q bo'lsa, SELinux DAC qaroriga qoldiradi"
      - "O'qiy olmaydi: MAC ham ruxsat berishi kerak, qoida yo'qda default deny"
    answer: 3
    explain: "Kernel avval DAC'ni, so'ng LSM hook'lari orqali MAC'ni tekshiradi, va ikkalasi ham ruxsat berishi shart. SELinux'da ruxsat faqat aniq `allow` qoidasi bilan beriladi, qolgani rad etiladi, root bundan mustasno emas. Laboratoriyadagi jadvalda `httpd_t` ning `user_home_t` ni o'qishi DAC `ok`, MAC `rad` bilan RAD bo'ldi."
  - q: "SELinux va AppArmor'ning asosiy farqi qaysi?"
    options:
      - "SELinux obyekt label'iga, AppArmor esa fayl yo'liga asoslanadi"
      - "SELinux tarmoqni, AppArmor esa faqat fayllarni nazorat qiladi"
      - "SELinux kernel ichida, AppArmor esa user space daemon'ida ishlaydi"
      - "SELinux fayl yo'liga, AppArmor esa inode label'iga asoslanadi"
    answer: 0
    explain: "SELinux label'lari inode'ning extended attribute'ida (`security.selinux`) saqlanadi: fayl qayerga ko'chirilsa ham label ergashadi. AppArmor profile'lari esa yo'l naqshlari (`/etc/passwd r,`) bilan yoziladi. Ikkalasi ham LSM, ikkalasi ham kernelga kiradi, lekin odatda bittasi 'major' modul sifatida faol bo'ladi (RHEL/Fedora'da SELinux, Ubuntu'da AppArmor)."
  - q: "Bu darsdagi real mashinada `cat /sys/kernel/security/lsm` `lockdown,capability,landlock,bpf` chiqardi, kernel konfiguratsiyasida esa `CONFIG_SECURITY_SELINUX=y`. Bu nimani bildiradi?"
    options:
      - "SELinux enforcing ishlayapti, `lsm` ro'yxati esa faqat minor modullarni ko'rsatadi"
      - "SELinux kompilyatsiya qilingan, lekin faol modullar qatorida yo'q, demak yoqilmagan"
      - "SELinux permissive holatda: u ro'yxatga faqat enforcing bo'lganda qo'shiladi"
      - "Kernel MAC'ni qo'llamaydi: ro'yxatdagi modullar faqat audit log yuritadi, xolos"
    answer: 1
    explain: "Modul kompilyatsiya qilingan bo'lishi uning faol ekanini bildirmaydi: faol ro'yxatni CONFIG_LSM va `lsm=` / `security=` kernel parametrlari belgilaydi. Bu mashinada CONFIG_LSM ro'yxatida selinux yo'q, `ls -dZ /etc` `?` ko'rsatdi, `id -Z` esa `works only on an SELinux-enabled kernel` deb rad etdi. Faqat Landlock, lockdown, bpf va capability faol."
  - q: "Oddiy (non-root) jarayon Landlock bilan o'zini cheklamoqchi, lekin `landlock_restrict_self` `EPERM` qaytaryapti. Eng ehtimolli sabab?"
    options:
      - "Landlock faqat root uchun: oddiy jarayonda `CAP_SYS_ADMIN` bo'lishi shart"
      - "Ruleset'ga qoida qo'shilmagan: bo'sh ruleset bilan cheklash `EPERM` beradi"
      - "`PR_SET_NO_NEW_PRIVS` o'rnatilmagan: oddiy jarayonga bu shart"
      - "Kernelda SELinux yoqilmagan: Landlock uning siyosati ustida ishlaydi"
    answer: 2
    explain: "Landlock hujjatiga ko'ra, unprivileged jarayon uchun no_new_privs o'rnatilishi shart (aks holda setuid dastur orqali cheklovni aylanib o'tish mumkin bo'lardi). Real tekshiruvda non-root jarayon `prctl(PR_SET_NO_NEW_PRIVS)` siz `EPERM` oldi, u bilan esa muvaffaqiyatli cheklandi."
  - q: "SELinux `permissive` rejimida nima bo'ladi?"
    options:
      - "Buzilishlar log'ga yoziladi, lekin amal rad etilmaydi"
      - "Barcha jarayonlar unconfined bo'ladi va log yozilmaydi"
      - "Faqat root jarayonlarining buzilishlari rad etiladi"
      - "SELinux o'chadi va fayllardagi label'lar olib tashlanadi"
    answer: 0
    explain: "Permissive rejim qoidalar buzilishini (AVC `denied` yozuvlarini) qayd etadi, ammo amalni to'xtatmaydi; enforcing rejimda esa rad etiladi. AppArmor'da o'xshash rejim complain: bu mashinadagi haqiqiy profile (`libreoffice-oosplash`) ham `flags=(complain)` bilan yozilgan."
  - q: "Landlock'da bir jarayon ikki marta cheklandi: birinchi ruleset `/tmp/a` ni yozishga, ikkinchisi `/tmp/b` ni yozishga ruxsat beradi. `/tmp/a/x` ga yozish natijasi?"
    options:
      - "Ruxsat: birinchi ruleset bergan huquq keyingi qatlamda ham saqlanib qoladi"
      - "Rad: har bir qatlam ruxsat berishi kerak, ikkinchisi esa `/tmp/a` ni bermaydi"
      - "Ruxsat: ikki ruleset birlashib (union), ikkala katalogga ham yozish ochiladi"
      - "Xato: jarayonga ikkinchi ruleset qo'yib bo'lmaydi, `EPERM` qaytib keladi"
    answer: 1
    explain: "Landlock qatlamlari to'planadi va faqat torayadi: yangi ruleset mavjudlarini kengaytira olmaydi. Hujjat qoidasi: bir qatlam kirishni o'z qoidalaridan kamida bittasi mos kelsa beradi, jarayon esa barcha qatlamlar bergan taqdirdagina kira oladi."
task:
  title: "Type enforcement qoidalarini tekshirish"
  prompt: |
    `teAllowed(policy, src, tgt, cls, perm)` funksiyasini yozing: SELinux siyosat matnida `allow` qoidalari berilgan; funksiya `src` domendagi jarayon `tgt` turidagi `cls` sinfli obyektda `perm` amalini bajara olishini aytadi.

    Qoida: `allow SRC TGT:CLASS PERMS;`. `SRC`, `TGT`, `CLASS`, `PERMS` har biri bitta nom yoki `{ a b c }` ro'yxati bo'lishi mumkin. Qoida bir necha qatorga yozilishi mumkin, qoidalar `;` bilan tugaydi. `#` dan satr oxirigacha izoh. `allow` bo'lmagan operatorlar (`dontaudit`, `type` va boshqalar) hech narsaga ruxsat bermaydi. Hech bir qoida mos kelmasa, javob `false` (default deny). Nomlar to'liq so'z sifatida solishtiriladi.
  lang: ts
  starter: |
    function teAllowed(policy: string, src: string, tgt: string, cls: string, perm: string): boolean {
      // TODO: { a b } ro'yxatlari, izohlar (#) va ko'p qatorli qoidalarni qo'llab-quvvatlang
      for (const line of policy.split("\n")) {
        const m = line.match(/^allow (\S+) (\S+):(\S+) (\S+);$/);
        if (m && m[1] === src && m[2] === tgt && m[3] === cls && m[4] === perm) return true;
      }
      return false;
    }
    
    const policy = `
    # veb-server o'z kontentini o'qiy oladi
    allow httpd_t httpd_sys_content_t:file { read getattr open };
    allow { httpd_t nginx_t } httpd_log_t:file append;
    `;
    console.log(teAllowed(policy, "httpd_t", "httpd_sys_content_t", "file", "read"));
    console.log(teAllowed(policy, "nginx_t", "httpd_log_t", "file", "append"));
  solution: |
    function teAllowed(policy: string, src: string, tgt: string, cls: string, perm: string): boolean {
      const noComments = policy.split("\n").map((l) => l.replace(/#.*$/, "")).join(" ");
      const item = "(\\{[^}]*\\}|[^\\s:;{}]+)";
      const re = new RegExp(`^allow\\s+${item}\\s+${item}\\s*:\\s*${item}\\s+${item}$`);
      const names = (s: string) => s.replace(/[{}]/g, " ").split(/\s+/).filter(Boolean);
      for (const stmt of noComments.split(";")) {
        const m = stmt.trim().replace(/\s+/g, " ").match(re);
        if (!m) continue;
        if (names(m[1]).includes(src) && names(m[2]).includes(tgt) && names(m[3]).includes(cls) && names(m[4]).includes(perm)) {
          return true;
        }
      }
      return false;
    }
    
    const policy = `
    # veb-server o'z kontentini o'qiy oladi
    allow httpd_t httpd_sys_content_t:file { read getattr open };
    allow { httpd_t nginx_t } httpd_log_t:file append;
    `;
    console.log(teAllowed(policy, "httpd_t", "httpd_sys_content_t", "file", "read"));
    console.log(teAllowed(policy, "nginx_t", "httpd_log_t", "file", "append"));
  solutionNotes: |
    - Avval izohlar (`#...`) olib tashlanadi, satrlar bitta matnga birlashtiriladi va `;` bo'yicha bo'linadi: shu tufayli ko'p qatorli qoida ham bitta operator bo'ladi.
    - Har operator bitta regex bilan `allow` va to'rt bo'lak (`SRC`, `TGT`, `CLASS`, `PERMS`) ga ajratiladi; bo'lak yo `{ ... }`, yo bitta nom. `allow` bilan boshlanmaydigan operatorlar (`dontaudit`, `type`) o'tkazib yuboriladi.
    - Bo'lak ro'yxatga aylantirilib (`{`, `}` olib tashlanadi), `includes` bilan to'liq so'z sifatida solishtiriladi: `rea` yoki `read` ning qismi mos kelmaydi.
    - Qoida topilmasa `false`: SELinux'ning default deny prinsipi. Real SELinux'da yana attribute'lar, makrolar va `neverallow` bor; bu mashq faqat `allow` yadrosini modellaydi.
  checklist:
    - "Izohlar olib tashlanadi, ko'p qatorli qoidalar bitta operator sifatida o'qiladi"
    - "Faqat `allow` operatorlari hisobga olinadi (`dontaudit`, `type` e'tiborsiz)"
    - "`SRC`, `TGT`, `CLASS` va `PERMS` uchun `{ a b }` ro'yxati va bitta nom qo'llab-quvvatlanadi"
    - "Nomlar to'liq so'z sifatida solishtiriladi"
    - "Mos qoida topilmasa `false`"
---

## Muammo

Veb-server `root` sifatida ishlamaydi: u `www-data` foydalanuvchisi bilan ishlaydi va faqat o'z kontentini o'qiy oladi. Lekin serverdagi biror kutubxona zaifligi orqali hujumchi shu jarayon ichida kod ishga tushirdi. Jarayon `www-data` bo'lgani uchun u `/etc/passwd` va hammaga ochiq (644) bo'lgan har bir faylni o'qiy oladi: foydalanuvchilarning eslatmalari, konfiguratsiyalar, boshqa servislarning loglari. Rejim bitlari faqat "kim" (egasi, guruh, boshqalar) ni ko'radi, "bu jarayon aslida nima qilishi kerak" ni emas. Agar jarayon `root` bo'lsa, vaziyat yomonroq: DAC root uchun deyarli hamma narsaga ruxsat beradi.

Mandatory access control (MAC) shu bo'shliqni yopadi: ruxsatni foydalanuvchi o'z ixtiyori bilan emas, tizim siyosati (policy) belgilaydi. Veb-server faqat `httpd_sys_content_t` turidagi fayllarni o'qiy oladi, tamom, hatto u root bo'lsa ham. Bu darsda MAC kernelga qanday ulanishini (LSM), SELinux va AppArmor'ning ikki xil yondashuvini va oddiy foydalanuvchi o'zi uchun MAC quradigan Landlock'ni ko'ramiz. Eng muhimi, bu mashinada SELinux ham, AppArmor ham faol emasligini ko'ramiz, va bu ham o'rgatadi.

## Asosiy g'oya

### DAC va MAC: ikki tekshiruv, ikkalasi ham ruxsat berishi shart

Oldingi darslarda ko'rgan rejim bitlari, ACL va capability'lar DAC (discretionary access control): fayl egasi ruxsatni o'zi belgilaydi (`chmod`), jarayon esa egasi sifatida shu ruxsatlarni oladi. MAC (mandatory access control)da qoidalarni egasi emas, markaziy siyosat belgilaydi, va oddiy foydalanuvchi uni o'zgartira olmaydi.

Kernel MAC'ni DAC o'rniga emas, uning ustiga qo'shadi. `open()` kabi tizim chaqiruvida avval odatiy DAC tekshiruvlari ishlaydi, so'ng LSM hook'i chaqiriladi. Ikkalasi ham ruxsat bersagina amal bajariladi. Shuning uchun MAC hech qachon ruxsatni kengaytirmaydi, faqat toraytiradi: DAC rad etgan narsani MAC ruxsat qila olmaydi.

### LSM: kernelga tekshiruv nuqtalari

Linux Security Modules (LSM) framework'i kernelning muhim joylariga (fayl ochish, socket yaratish, exec va boshqalar) hook'lar qo'yadi, va modullar shu hook'larga o'z qarorlarini ulaydi. Kernel strukturalarida (`task_struct`, `cred`, `inode`, `file`, `super_block`) modullar uchun xavfsizlik "blob" maydonlari bor: label'lar shu yerda saqlanadi. Faol modullar ro'yxati `/sys/kernel/security/lsm` da, va u kernelga nima kompilyatsiya qilingani bilan emas, `CONFIG_LSM` va kernel parametrlari (`lsm=`, `security=`) bilan belgilanadi. 86-darsdagi capability mantig'i ham aslida LSM modulidir.

### SELinux: label, type va default deny

SELinux'da har jarayon va har obyektda (fayl, port, socket) xavfsizlik konteksti bor, shakli `user:role:type:level`. Qaror amalda `type` (jarayon uchun domen) larga asoslanadi: type enforcement qoidasi `allow httpd_t httpd_sys_content_t:file { read getattr open };` "domen `httpd_t` dagi jarayon `httpd_sys_content_t` turidagi fayllarda `read`, `getattr`, `open` qila oladi" degani. Qoida yo'q bo'lsa, amal rad etiladi (default deny), root bundan mustasno emas. Fayl label'i inode'ning extended attribute'ida saqlanadi: fayl ko'chirilsa yoki nomi o'zgarsa ham label o'sha, shuning uchun SELinux yo'lga emas, obyektga bog'langan.

Enforcing rejimda qoidabuzarlik rad etiladi va auditga (AVC `denied`) yoziladi. Permissive rejimda esa faqat yoziladi, rad etilmaydi: siyosat tuzish va nosozlik topish uchun. Odatda siyosatni noldan yozmaydilar: distributiv tayyor siyosat beradi (RHEL va Fedora'da `targeted`).

### AppArmor: yo'l asosidagi profile

AppArmor task asosida ishlaydi: har dastur uchun profile yoziladi, u dasturning qaysi yo'llarga, qanday huquq (`r`, `w`, `x` va boshqalar) bilan kira olishini sanaydi. Profile'siz jarayonlar unconfined, ya'ni oddiy DAC bilan ishlaydi. Profile'lar yo'l naqshlari bilan yoziladi, shuning uchun ularni o'qish va yozish SELinux'dan osonroq; evaziga qarorlar yo'lga bog'langan, fayl boshqa nom bilan yoki boshqa mount orqali ochilsa, qoida boshqacha ishlashi mumkin. Profile'ning ikki rejimi bor: enforce (rad etadi) va complain (faqat log yozadi).

### Landlock: o'zini cheklash

SELinux va AppArmor'ni administrator yuklaydi va butun tizimga siyosat qo'yadi. Landlock esa teskari: oddiy jarayon o'zini va keyingi bolalarini cheklaydi, root kerak emas. Jarayon ruleset yaratadi (qaysi huquqlar boshqariladi), unga "bu yo'l ostida shu huquqlar ruxsat" qoidalarini qo'shadi va `landlock_restrict_self` bilan o'zini cheklaydi. Cheklov qaytarib bo'lmaydi va bolalarga o'tadi. Qatlamlar to'planadi: kirish barcha qatlamlar ruxsat bersagina mumkin.

## Chuqurroq: faol modullar va real tekshiruv

Avval bu mashinada nima borligini ko'raylik. Kernel konfiguratsiyasidan (`/proc/config.gz`) MAC bilan bog'liq qatorlar:

```bash
zcat /proc/config.gz | grep -E '^(# )?CONFIG_(SECURITY_SELINUX|SECURITY_APPARMOR|SECURITY_LANDLOCK|LSM|DEFAULT_SECURITY_SELINUX)[= ]'
```

```text
CONFIG_SECURITY_SELINUX=y
# CONFIG_SECURITY_APPARMOR is not set
CONFIG_SECURITY_LANDLOCK=y
CONFIG_DEFAULT_SECURITY_SELINUX=y
CONFIG_LSM="landlock,lockdown,loadpin,safesetid,integrity,smack,tomoyo,apparmor,bpf"
```

SELinux kernelga kompilyatsiya qilingan, AppArmor esa yo'q. Lekin `CONFIG_LSM` ro'yxatida selinux yo'q. Haqiqatda nima faol ekanini `securityfs` beradi. Bu mashinada u mount qilinmagan edi, shuning uchun vaqtincha mount qilib, o'qib, ajratdim:

```bash
mount -t securityfs securityfs /tmp/l89/sec && cat /tmp/l89/sec/lsm; umount /tmp/l89/sec
```

```text
lockdown,capability,landlock,bpf
```

Faol: `lockdown`, `capability`, `landlock`, `bpf`. SELinux va AppArmor yo'q. SELinux userspace asboblari buni tasdiqlaydi:

```bash
ls -dZ /etc; id -Z; cat /proc/self/attr/current
```

```text
? /etc
id: --context (-Z) works only on an SELinux-enabled kernel
cat: /proc/self/attr/current: Invalid argument
```

`ls -Z` label o'rniga `?` ko'rsatadi, `id -Z` rad etadi. SELinux yoqilgan serverda bu buyruqlar mazmunli javob beradi (masalan `system_u:object_r:etc_t:s0`). Bu kuzatuvdan chiqadigan dars: MAC "kernelda bor" bilan "yoqilgan" farqli narsalar. Kompilyatsiya, `CONFIG_LSM`, kernel parametri, so'ng siyosat yuklanishi kerak. Siyosat yuklanmagan SELinux hech narsani cheklamaydi; AppArmor'da esa profile yo'q jarayon unconfined.

## Misol: SELinux qarori, AppArmor profile'i va Landlock

Birinchi laboratoriya SELinux kontekstini ochadi va DAC bilan MAC qarorini birlashtiradi. Siyosat ikkita qoida; jarayon domeni `httpd_t`.

```os run
type Ctx = { user: string; role: string; type: string; level: string };
const parseCtx = (s: string): Ctx => {
  const [user, role, type, ...lv] = s.split(":");
  return { user, role, type, level: lv.join(":") };
};
const policy = `
allow httpd_t httpd_sys_content_t:file { read getattr open };
allow httpd_t httpd_log_t:file { append getattr open };
`;
const rules = policy.split("\n").map((l) => l.match(/^allow (\S+) (\S+):(\S+) \{ ([^}]+) \};$/)).filter(Boolean)
  .map((m) => ({ src: m![1], tgt: m![2], cls: m![3], perms: m![4].split(/\s+/) }));
const te = (src: string, tgt: string, cls: string, perm: string) =>
  rules.some((r) => r.src === src && r.tgt === tgt && r.cls === cls && r.perms.includes(perm));

const proc = parseCtx("system_u:system_r:httpd_t:s0");
console.log("jarayon:", JSON.stringify(proc));
const cases = [
  { what: "read  /var/www/index.html", ctx: "system_u:object_r:httpd_sys_content_t:s0", perm: "read", dac: true },
  { what: "read  /home/ali/notes.txt", ctx: "unconfined_u:object_r:user_home_t:s0", perm: "read", dac: true },
  { what: "write /var/www/index.html", ctx: "system_u:object_r:httpd_sys_content_t:s0", perm: "write", dac: true },
  { what: "append /var/log/httpd/log", ctx: "system_u:object_r:httpd_log_t:s0", perm: "append", dac: true },
];
os.table(cases.map((c) => {
  const mac = te(proc.type, parseCtx(c.ctx).type, "file", c.perm);
  return { amal: c.what, DAC: c.dac ? "ok" : "rad", MAC: mac ? "ok" : "rad", natija: c.dac && mac ? "RUXSAT" : "RAD" };
}));
```

```text
jarayon: {"user":"system_u","role":"system_r","type":"httpd_t","level":"s0"}
 amal                      | DAC | MAC | natija
---------------------------+-----+-----+--------
 read  /var/www/index.html | ok  | ok  | RUXSAT
 read  /home/ali/notes.txt | ok  | rad | RAD
 write /var/www/index.html | ok  | rad | RAD
 append /var/log/httpd/log | ok  | ok  | RUXSAT
```

Ikkinchi qator muhim: DAC "ok" (fayl 644), lekin `httpd_t` ga `user_home_t` ni o'qish ruxsati berilmagan, shuning uchun natija RAD. Veb-server buzilgan taqdirda ham hujumchi foydalanuvchi fayllarini o'qiy olmaydi. Uchinchi qatorda DAC root uchun yozishni ruxsat qilgan bo'lardi, MAC esa `write` qoidasi yo'qligi uchun rad etadi.

Endi AppArmor. Bu mashinadagi haqiqiy profile (`/etc/apparmor.d/usr.lib.libreoffice.program.oosplash`, libreoffice paketidan) `profile libreoffice-oosplash /usr/lib/libreoffice/program/oosplash flags=(complain) {` deb boshlanadi, ya'ni complain rejimida. Uning yo'l qoidalaridan bir qismini olib, yo'l naqshlarini (`*`, `**`, `{a,b}`) regex'ga aylantiruvchi tekshiruvchi yozdik. `*` yo'l ajratgichini kesib o'tmaydi, `**` kesib o'tadi; bu qoidalarni men AppArmor naqshlarining umumiy semantikasidan oldim (lokal man sahifa mavjud emas edi, shuning uchun tekshirib ko'ra olmadim). Tekshiruvchi soddalashtirilgan: rad etuvchi `deny` qoidalari, `owner` va profile o'tishlari yo'q.

```os run
const profile = `
/etc/libreoffice/**                   r,
/etc/passwd                           r,
/usr/lib/libreoffice/program/**       r,
/usr/lib/libreoffice/program/soffice.bin rmpx,
/usr/lib{,32,64}/ure/bin/javaldx      rmpux,
`;
function globToRe(g: string): RegExp {
  let re = "";
  for (let i = 0; i < g.length; i++) {
    const c = g[i];
    if (c === "*" && g[i + 1] === "*") { re += ".*"; i++; }
    else if (c === "*") re += "[^/]*";
    else if (c === "?") re += "[^/]";
    else if (c === "{") re += "(?:";
    else if (c === "}") re += ")";
    else if (c === ",") re += "|";
    else if (".+^$()|\\".includes(c)) re += "\\" + c;
    else re += c;
  }
  return new RegExp("^" + re + "$");
}
const rules = profile.split("\n").map((l) => l.trim().match(/^(\S+)\s+([rwmpPuUxiCcl]+),$/)).filter(Boolean)
  .map((m) => ({ glob: m![1], re: globToRe(m![1]), perms: m![2] }));
const letter: Record<string, string> = { read: "r", write: "w", exec: "x" };
function check(path: string, op: string) {
  const hit = rules.filter((r) => r.re.test(path) && r.perms.includes(letter[op]));
  return hit.length ? "RUXSAT (" + hit[0].glob + ")" : "RAD (qoida yo'q)";
}
for (const [p, op] of [
  ["/etc/passwd", "read"], ["/etc/passwd", "write"], ["/etc/shadow", "read"],
  ["/usr/lib/libreoffice/program/a/b.so", "read"], ["/usr/lib64/ure/bin/javaldx", "exec"],
  ["/usr/lib/libreoffice/program/soffice.bin", "exec"], ["/usr/lib/libreoffice/program/x", "exec"],
]) console.log(op.padEnd(5), p.padEnd(42), check(p, op));
```

```text
read  /etc/passwd                                RUXSAT (/etc/passwd)
write /etc/passwd                                RAD (qoida yo'q)
read  /etc/shadow                                RAD (qoida yo'q)
read  /usr/lib/libreoffice/program/a/b.so        RUXSAT (/usr/lib/libreoffice/program/**)
exec  /usr/lib64/ure/bin/javaldx                 RUXSAT (/usr/lib{,32,64}/ure/bin/javaldx)
exec  /usr/lib/libreoffice/program/soffice.bin   RUXSAT (/usr/lib/libreoffice/program/soffice.bin)
exec  /usr/lib/libreoffice/program/x             RAD (qoida yo'q)
```

`/etc/shadow` ga qoida yo'q, shuning uchun rad. `rmpx` dagi `x` bilan `soffice.bin` ni ishga tushirish mumkin, `/usr/lib{,32,64}/ure/bin/javaldx` naqshi `lib64` ni ham qamraydi, lekin `program/x` fayli faqat `r` qoidasiga tushadi, shuning uchun uni exec qilib bo'lmaydi. Haqiqiy AppArmor'da profile complain rejimida bo'lgani uchun bu rad etishlar faqat log'ga tushar edi.

Landlock'ni esa bu mashinada real sinash mumkin: u faol. Python `ctypes` bilan uchta tizim chaqiruvini (`landlock_create_ruleset`, `landlock_add_rule`, `landlock_restrict_self`) to'g'ridan-to'g'ri chaqiruvchi skript yozdim. Skript ruleset yaratadi, `/tmp/l89/ro` ga faqat o'qish, `/tmp/l89/rw` ga o'qish va yozish, `/usr`, `/lib`, `/lib64`, `/bin` ga o'qish va ijroni beradi, `no_new_privs` ni o'rnatadi va o'zini cheklaydi:

```python
import ctypes, os, struct, sys, errno
libc = ctypes.CDLL(None, use_errno=True)
def sc(n, *a):
    r = libc.syscall(n, *a)
    if r < 0:
        e = ctypes.get_errno(); raise OSError(e, os.strerror(e))
    return r
CREATE, ADD, RESTRICT = 444, 445, 446
EXEC, WRITE, READ, READDIR, MKREG = 1 << 0, 1 << 1, 1 << 2, 1 << 3, 1 << 8
HANDLED = EXEC | WRITE | READ | READDIR | (1 << 4) | (1 << 5) | MKREG | (1 << 7)
print("ABI versiya:", sc(CREATE, None, 0, 1))
rs = sc(CREATE, struct.pack("<Q", HANDLED), 8, 0)
def allow(path, acc):
    fd = os.open(path, os.O_PATH)
    sc(ADD, rs, 1, struct.pack("<Qi", acc, fd), 0)   # LANDLOCK_RULE_PATH_BENEATH
    os.close(fd)
allow("/tmp/l89/ro", READ | READDIR | EXEC)
allow("/tmp/l89/rw", READ | READDIR | WRITE | MKREG)
for d in ("/usr", "/lib", "/lib64", "/bin"):
    allow(d, READ | READDIR | EXEC)
def test(label, fn):
    try: fn(); print(f"{label:26} OK")
    except OSError as e: print(f"{label:26} {errno.errorcode[e.errno]}")
test("oldin: a.txt o'qish", lambda: open("/tmp/l89/a.txt").read())
if "--no-nnp" not in sys.argv:
    libc.prctl(38, 1, 0, 0, 0)               # PR_SET_NO_NEW_PRIVS
try:
    sc(RESTRICT, rs, 0)
except OSError as e:
    print("landlock_restrict_self:", errno.errorcode[e.errno], e.strerror); sys.exit(1)
print("uid", os.getuid(), "- Landlock yoqildi")
test("ro/f o'qish", lambda: open("/tmp/l89/ro/f").read())
test("a.txt o'qish", lambda: open("/tmp/l89/a.txt").read())
test("ro/new yozish", lambda: open("/tmp/l89/ro/new", "w"))
test("rw/new yozish", lambda: open("/tmp/l89/rw/new", "w").write("hi"))
test("/etc/l89test yozish", lambda: open("/etc/l89test", "w"))
```

Root sifatida ishga tushiramiz, so'ng oddiy foydalanuvchi sifatida `no_new_privs` siz:

```bash
python3 ll.py
setpriv --reuid=l89a --regid=l89a --clear-groups python3 ll.py --no-nnp
```

```text
ABI versiya: 7
oldin: a.txt o'qish        OK
uid 0 - Landlock yoqildi
ro/f o'qish                OK
a.txt o'qish               EACCES
ro/new yozish              EACCES
rw/new yozish              OK
/etc/l89test yozish        EACCES
ABI versiya: 7
oldin: a.txt o'qish        OK
landlock_restrict_self: EPERM Operation not permitted
```

Eng muhim qator: `uid 0` bo'lgan jarayon cheklangandan keyin o'sha `a.txt` ni o'qiy olmaydi, oldin esa o'qigan edi. DAC root'ga ruxsat beradi, MAC (Landlock) esa yo'q. `/tmp/l89/ro` ostida fayl yaratish ham rad etildi, `rw` ostida esa mumkin. Oddiy foydalanuvchi bilan `no_new_privs` o'rnatilgan holat ham xuddi shu natijani berdi (men uni alohida ishga tushirdim), `no_new_privs` siz esa `landlock_restrict_self` `EPERM` bilan tugadi: hujjatdagi talab (unprivileged jarayon uchun `no_new_privs` shart) shu yerda ko'rinadi. Mashina kerneli Landlock ABI versiyasi 7 ni qaytardi; kernel hujjatlari daraxtida keyingi ABI'lar ham tasvirlangan, shuning uchun real dasturlar ABI'ni runtime'da aniqlab, faqat mavjud imkoniyatlarni ishlatishi kerak.

### Mashq: type enforcement qoidalari

`teAllowed` funksiyasi siyosat matnini o'qiydi va savolga javob beradi. Starter faqat eng oddiy shaklni (bitta nom, bir qator) tushunadi, ro'yxatlar va izohlar uchun esa `false` qaytaradi.

```os run
function teAllowed(policy: string, src: string, tgt: string, cls: string, perm: string): boolean {
  // TODO: { a b } ro'yxatlari, izohlar (#) va ko'p qatorli qoidalarni qo'llab-quvvatlang
  for (const line of policy.split("\n")) {
    const m = line.match(/^allow (\S+) (\S+):(\S+) (\S+);$/);
    if (m && m[1] === src && m[2] === tgt && m[3] === cls && m[4] === perm) return true;
  }
  return false;
}

const policy = `
# veb-server o'z kontentini o'qiy oladi
allow httpd_t httpd_sys_content_t:file { read getattr open };
allow { httpd_t nginx_t } httpd_log_t:file append;
`;
console.log(teAllowed(policy, "httpd_t", "httpd_sys_content_t", "file", "read"));
console.log(teAllowed(policy, "nginx_t", "httpd_log_t", "file", "append"));
```

```os test
const P = `
# izoh: allow httpd_t shadow_t:file read;
allow httpd_t httpd_sys_content_t:file { read getattr open };
allow { httpd_t nginx_t } httpd_log_t:file append;
allow httpd_t
   { tmp_t var_t }:{ file dir } { read write };
dontaudit httpd_t shadow_t:file read;
type extra_t;
`;
check("oddiy ro'yxatdagi ruxsat ishlaydi", () => teAllowed(P, "httpd_t", "httpd_sys_content_t", "file", "getattr") === true);
check("default deny: qoida yo'q yoki ro'yxatda yo'q perm", () => teAllowed(P, "httpd_t", "httpd_sys_content_t", "file", "write") === false && teAllowed(P, "httpd_t", "shadow_t", "file", "read") === false);
check("source va target ro'yxatlari ({ a b })", () => teAllowed(P, "nginx_t", "httpd_log_t", "file", "append") === true && teAllowed(P, "ftpd_t", "httpd_log_t", "file", "append") === false);
check("ko'p qatorli qoida va class ro'yxati", () => teAllowed(P, "httpd_t", "var_t", "dir", "write") === true && teAllowed(P, "httpd_t", "tmp_t", "file", "read") === true);
check("izoh ichidagi qoida va dontaudit ruxsat bermaydi", () => teAllowed(P, "httpd_t", "shadow_t", "file", "read") === false);
check("class va perm to'liq so'z sifatida solishtiriladi", () => teAllowed(P, "httpd_t", "httpd_sys_content_t", "dir", "read") === false && teAllowed(P, "httpd_t", "httpd_sys_content_t", "file", "rea") === false);
```

## Qachon qo'llamaslik kerak

- **Siyosatni tushunmasdan SELinux'ni o'chirish.** `setenforce 0` yoki `SELINUX=disabled` "ishlamayapti" muammosini yopadi, lekin himoyani ham olib tashlaydi. Avval `permissive` rejimda log'ni o'qib (AVC `denied`), kerakli qoidani qo'shing yoki fayl label'ini to'g'rilang (`restorecon`).
- **Ko'r-ko'rona `audit2allow` bilan hamma narsaga ruxsat berish.** Asbob log'dagi har rad etilgan amalni `allow` ga aylantiradi, shu jumladan hujumchining amalini. Natijani o'qing.
- **MAC'ni yagona himoya deb hisoblash.** U jarayonlar orasidagi huquqlarni cheklaydi, lekin yangilanmagan zaif dasturni, zaif parolni yoki noto'g'ri tarmoq sozlamasini tuzatmaydi. Eng kam huquq (capability'lar), tizim chaqiruvlari filtri (90-dars) va yangilanishlar bilan birga qo'llanadi.
- **AppArmor yo'l qoidalariga mount va hardlink'larni e'tiborsiz ishonish.** Yo'l asosidagi qaror obyekt boshqa yo'l bilan ochilganda boshqacha ishlashi mumkin; profile'ni sinab ko'ring.
- **Hamma uchun bir xil, juda keng profile.** `/** rw,` kabi qoida profile'ni ma'nosiz qiladi.
- **Landlock'ni tizim siyosati deb o'ylash.** U jarayonning o'zi o'zini cheklashi uchun; administrator tomonidan majburiy siyosat o'rniga emas.

## Production'da

Qaysi MAC faol ekanini bilish uchun avval `cat /sys/kernel/security/lsm`, so'ng SELinux uchun `getenforce` va `sestatus`, AppArmor uchun `aa-status`. SELinux'da label'larni `ls -Z`, `ps -eZ`, `id -Z` bilan ko'ring; rad etilgan amallar auditda (`ausearch -m avc -ts recent`) ko'rinadi; fayl label'ini `restorecon -Rv` tiklaydi, doimiy o'zgarish uchun `semanage fcontext`. Nostandart port yoki papka ishlatilsa, label ham siyosatda berilishi kerak (`semanage port`, `semanage fcontext`). SELinux boolean'lari (`getsebool -a`) ko'p umumiy holatlarni siyosatni o'zgartirmasdan yoqadi. AppArmor'da profile'lar `/etc/apparmor.d/` da, yangi dasturni avval complain rejimida ishga tushirib log'dan profile quriladi (`aa-genprof`, `aa-logprof`), so'ng enforce'ga o'tkaziladi. Konteynerlarda runtime (Docker, containerd) default profile'ni (AppArmor yoki SELinux label'lar) o'zi qo'llaydi; Kubernetes'da `securityContext.seLinuxOptions` va `appArmorProfile` bilan boshqariladi. Landlock'ni ilovaning o'zi (yoki sandbox kutubxonasi) o'z jarayoniga qo'llaydi. Bu mashinada ushbu sinov uchun yaratilgan foydalanuvchi va fayllar tugagach o'chirildi, securityfs esa avvalgidek mount qilinmagan holatga qaytarildi.

## Xulosa

- MAC DAC'ni almashtirmaydi, uning ustiga qo'shiladi: kernel avval DAC, so'ng LSM hook'ini tekshiradi, ruxsat ikkalasi bergandagina beriladi, shuning uchun MAC faqat toraytiradi, root ham undan mustasno emas.
- SELinux obyektlarga label (`user:role:type:level`) yopishtiradi va `allow` qoidalari bilan type'lar orasidagi amallarni ruxsat qiladi; qoida yo'q bo'lsa default deny. AppArmor yo'l naqshli profile'lar bilan ishlaydi; ikkalasida ham log-only rejimi bor (permissive va complain).
- LSM modullarining faol ro'yxati `/sys/kernel/security/lsm` da; kompilyatsiya qilingan modul faol emas: bu mashinada SELinux kernelda bor, lekin faol emas (`ls -Z` da `?`), AppArmor umuman yo'q, faol modullar `lockdown`, `landlock`, `bpf`, `capability`.
- Landlock root talab qilmaydi: oddiy jarayon o'zini va bolalarini cheklaydi (no_new_privs shart), qatlamlar kesishadi; real tekshiruvda root jarayon cheklangandan keyin fayl o'qiy olmadi.
- Siyosatni tushunmay MAC'ni o'chirish yoki `audit2allow` natijasini ko'r-ko'rona qabul qilish himoyani yo'qotadi: avval permissive yoki complain rejimida log'ni o'qing.
- Production'da `getenforce`, `aa-status`, `ls -Z`, audit log va `restorecon`/`semanage` bilan ishlang; konteynerlarda runtime default profile'ni qo'llaydi.
