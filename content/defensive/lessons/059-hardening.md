---
n: 59
slug: hardening
title: "Hardening: CIS Benchmarks, sysctl, systemd sandboxing va baseline drift"
summary: "Serverni mustahkamlash: keraksiz narsani o'chirish, CIS Benchmarks profillari, kernel parametrlari (sysctl), systemd unit sandboxing va sozlamaning vaqt o'tishi bilan siljishi (drift). Istisnolarga muddat qo'yish va ikki tomonlama xulosa: nima yozilgan va nima amalda ishlayapti. Laboratoriyada sysctl va unit faylini tekshirib, muddati o'tgan istisnoni topasiz."
duration: 50
sources:
  - id: cis-benchmarks
    note: "CIS Benchmarks: hamjamiyat konsensusi asosidagi xavfsiz sozlash tavsiyalari; FAQ sahifasidagi Level 1, Level 2 va STIG profillari"
  - id: nist-800-123
    note: "Server xavfsizligi: keraksiz xizmat, dastur va protokollarni o'chirish, foydalanuvchi autentifikatsiyasi, resurs cheklovi va sinov"
  - id: man-systemd-exec
    note: "NoNewPrivileges, ProtectSystem, ProtectHome, PrivateTmp, CapabilityBoundingSet, SystemCallFilter, RestrictAddressFamilies, MemoryDenyWriteExecute direktivalari"
  - id: man-systemd-analyze
    note: "systemd-analyze security: 0.0-10.0 exposure bahosi, faqat systemd'ning o'z mexanizmlarini ko'rishi"
  - id: linux-sysctl-docs
    note: "kernel va fs bo'limlari: randomize_va_space, kptr_restrict, dmesg_restrict, suid_dumpable, protected_symlinks ma'nolari"
quiz:
  - q: "`systemd-analyze security` xizmatga yuqori exposure bahosi berdi. Bu nimani isbotlaydi?"
    options:
      - "Xizmatda zaiflik borligini va u orqali allaqachon hujum qilinganini"
      - "systemd sandboxing kam qo'llangan; ilovaning o'z himoyasi bu bahoda ko'rinmaydi"
      - "Host kernel'i eskirganini va unga xavfsizlik yamoqlari o'rnatilmaganini"
      - "Xizmat `root` ostida ishlayotganini va hostni to'liq boshqara olishini"
    answer: 1
    explain: "Man sahifasi yuqori baho na himoya yo'qligini, na haqiqiy zaiflikni bildirmasligini yozadi. U qaysi sozlamalarni qo'shish foydali bo'lishini ko'rsatadi."
  - q: "Kubernetes tugunida `net.ipv4.ip_forward=1`. To'g'ri yondashuv?"
    options:
      - "Benchmark talabi uchun 0 qilish, buzilsa keyin qaytarish"
      - "Kubernetes tugunlari uchun bu kalit tekshiruvini baseline'dan butunlay olib tashlash"
      - "Sabab va egasini yozib, muddatli istisno qilish va muddatida qayta ko'rish"
      - "Bir marta tasdiqlab muddatsiz istisno qilish, chunki klaster talabi o'zgarmaydi"
    answer: 2
    explain: "Benchmark umumiy tavsiya, muhit talabi bo'lsa istisno qonuniy. Muddatsiz va egasiz istisno esa ko'r joyga aylanadi."
  - q: "`ProtectSystem=strict` qo'shilgandan keyin API xizmati log fayliga yoza olmay ishdan chiqdi. Nima qilish kerak?"
    options:
      - "Hardening'ni olib tashlash: `ProtectSystem` bilan log yozib bo'lmaydi"
      - "Xizmatni `root` ostida ishga tushirib, fayl tizimi cheklovini chetlash"
      - "`SystemCallFilter` ro'yxatiga yozish syscall'larini qo'shib, xizmatni qayta ishga tushirish"
      - "Faqat zarur log papkasini `ReadWritePaths` bilan ochib, o'zgarishni qayta sinash"
    answer: 3
    explain: "`strict` butun fayl tizimini faqat o'qishga o'giradi. Kerakli joyni tor ochish kerak, himoyani o'chirish emas."
  - q: "Konfiguratsiya fayli to'g'ri, lekin ishlayotgan kernel boshqa qiymatda. Qaysi fikr to'g'ri?"
    options:
      - "Fayl va joriy qiymat alohida o'qiladi: biri niyat, ikkinchisi holat"
      - "Fayl to'g'ri bo'lsa, kernel qiymati keyingi tekshiruvgacha o'zi unga qaytib qoladi"
      - "Joriy qiymat fayldan farq qilolmaydi, demak o'lchov vositasi noto'g'ri o'qiyapti"
      - "Bunday farq faqat kernel buzilganda chiqadi, shuning uchun host qayta o'rnatiladi"
    answer: 0
    explain: "Qiymat qo'lda o'zgartirilgan, keyingi faylda ustidan yozilgan yoki hali qo'llanmagan bo'lishi mumkin. Drift shunday tekshiriladi."
  - q: "CIS Level 2 tavsiyasini barcha serverlarga birdaniga qo'llashning asosiy xavfi?"
    options:
      - "Level 2 profili faqat Windows uchun yozilgan, Linux serverda uni qo'llab bo'lmaydi"
      - "Ehtiyotsiz qo'llansa ishga zarar yetishi mumkin: avval sinov va muhitga moslash"
      - "Level 2 Level 1 o'rnini bosadi va uning asosiy himoya bandlarini bekor qiladi"
      - "Level 2 qo'llangach patching to'xtatiladi, chunki yamoqlar qat'iy sozlamani buzadi"
    answer: 1
    explain: "Level 2 xavfsizlik juda muhim muhitlar uchun. Har sozlama sinovsiz qo'llansa ishlashni buzishi mumkin."
  - q: "Drift hisobotida `telnetd` paketi paydo bo'lgan. Birinchi savol qaysi?"
    options:
      - "Uni sanash hardening foizini qanchaga tushiradi va hisobotda qanday ko'rinadi"
      - "Paketni hozirning o'zida qanday o'chirish va hisobotda farqni qanday yopish mumkin"
      - "Kim, qachon va qaysi tiket bilan o'rnatgan, xizmat ishlayaptimi va kimga ochiq"
      - "Paket boshqa hostlarda ham bormi, bo'lsa uni normal holat deb baseline'ga qo'shsa bo'ladimi"
    answer: 2
    explain: "Drift dalil emas, savol. Avval kelib chiqishi va ta'siri aniqlanadi, keyin o'chirish yoki istisno qarori qabul qilinadi."
task:
  title: "Hardening hisoboti"
  prompt: |
    `report(current, exceptions, now)` funksiyasini yozing. `current`: sysctl kaliti va qiymati. `exceptions`: `key`, `until` (sana), `reason`. `now`: sana matni.

    Qaytaradi `{ fix, measure, soon }`, har biri alifbo tartibidagi kalitlar ro'yxati:
    - `fix`: qiymati kutilganidan boshqa (`drift`) yoki istisno muddati o'tgan (`expired`);
    - `measure`: qiymati o'qilmagan (`missing`);
    - `soon`: amaldagi istisnolar orasidan `now` dan 30 kun ichida tugaydiganlari.

    `soc.host.sysctl` natijasidan foydalaning. Starter hamma `ok` bo'lmaganini `fix` ga qo'shadi.
  lang: ts
  starter: |
    type X = { key: string; until: string; reason: string };

    function report(current: Record<string, number>, exceptions: X[], now: string) {
      // TODO: holatlarni ajrating va muddati yaqin istisnolarni toping
      const rows = soc.host.sysctl(current, { exceptions, now });
      return { fix: rows.filter((r) => r.status !== "ok").map((r) => r.key).sort(), measure: [] as string[], soon: [] as string[] };
    }

    console.log(report({ "kernel.kptr_restrict": 0, "net.ipv4.ip_forward": 1 }, [{ key: "net.ipv4.ip_forward", until: "2026-03-20", reason: "k8s" }], "2026-03-03"));
  solution: |
    type X = { key: string; until: string; reason: string };

    function report(current: Record<string, number>, exceptions: X[], now: string) {
      const rows = soc.host.sysctl(current, { exceptions, now });
      const keys = (statuses: string[]) => rows.filter((r) => statuses.includes(r.status)).map((r) => r.key).sort();
      const limit = soc.time.parse(now) + 30 * 86400;
      const soon = exceptions
        .filter((x) => rows.some((r) => r.key === x.key && r.status === "exception") && soc.time.parse(x.until) <= limit)
        .map((x) => x.key)
        .sort();
      return { fix: keys(["drift", "expired"]), measure: keys(["missing"]), soon };
    }

    console.log(report({ "kernel.kptr_restrict": 0, "net.ipv4.ip_forward": 1 }, [{ key: "net.ipv4.ip_forward", until: "2026-03-20", reason: "k8s" }], "2026-03-03"));
  solutionNotes: |
    - `missing` va `drift` boshqa ish: biri o'lchov bo'shlig'i, ikkinchisi noto'g'ri qiymat.
    - `soon` faqat amalda ishlayotgan istisnolarni oladi; qiymati to'g'ri kalit uchun istisno bo'lsa, u keraksiz va ro'yxatga kirmaydi.
    - 30 kun o'quv chegarasi, jamoa o'z ko'rik davrini tanlaydi.
    - Muddati o'tgan istisno `fix` ga tushadi: hech kim qayta tasdiqlamagan.
  checklist:
    - "drift va expired bitta ro'yxatda"
    - "o'qilmagan kalitlar alohida"
    - "muddati yaqin istisnolar ajratilgan"
    - "uchala ro'yxat tartiblangan"
---

## Muammo

Avtopark MChJ'ning yangi API serveri ikki oy oldin to'g'ri sozlangan edi. Keyin nosozlik izlash paytida kimdir ikki parametrni o'zgartirdi, boshqasi "vaqtincha" paket o'rnatdi, uchinchisi parol bilan kirishni yoqib qo'ydi. Har o'zgarishning kichik sababi bor edi. Yig'indisi esa boshqa server.

Alert bu jarayonni ko'rmaydi: hech qanday hujum yo'q. Lekin hujum bo'lsa, aynan shu ochiq qolgan joylardan kechadi. Ikkinchi muammo: xizmat akkaunti bor, ammo process butun fayl tizimiga yoza oladi va istalgan tizim chaqiruvini qila oladi. Bitta zaiflik butun hostni beradi.

## Asosiy g'oya

### Hardening

**Hardening**: tizimni faqat ish uchun zarur imkoniyat qolguncha qisqartirish va qolganini cheklash. NIST SP 800-123 serverni xavfsiz sozlashda keraksiz xizmat, dastur va tarmoq protokollarini o'chirish yoki olib tashlash, foydalanuvchi autentifikatsiyasi va resurs nazoratini sozlash hamda himoyani sinashni qadamlar sifatida sanaydi. Tushuncha oddiy: o'chirilgan xizmatga hujum qilib bo'lmaydi.

58-darsdagi allowlisting "nima ishga tushishi mumkin" degan savolni qo'ygan edi. Hardening "ishlayotgan narsa nima qila olishi mumkin" deb so'raydi.

### CIS Benchmarks

**CIS Benchmarks** hamjamiyat konsensusi asosida tuzilgan, aniq mahsulot (OS, baza, cloud, brauzer) uchun xavfsiz sozlash tavsiyalari to'plami. CIS FAQ'iga ko'ra ko'p benchmarkda bir nechta profil bor:

| Profil | Maqsad |
|---|---|
| Level 1 | Asosiy tavsiya: tez joriy etsa bo'ladigan, unumdorlikka katta ta'sir qilmaydigan |
| Level 2 | Chuqur himoya, xavfsizlik juda muhim muhitlar uchun; ehtiyotsiz qo'llansa salbiy ta'siri mumkin |
| STIG | STIG talablariga mos tavsiyalar |

Benchmark qonun emas va sizning tizimingizni bilmaydi. U boshlang'ich ro'yxat: har band uchun "qo'llaymiz", "moslaymiz" yoki "istisno" qarori qabul qilinadi.

### Baseline va drift

**Baseline** kelishilgan sozlama holati. **Drift** (siljish) haqiqiy holatning undan uzoqlashishi. Drift hujum belgisi ham bo'lishi mumkin (hujumchi himoyani bo'shatadi), odatda esa oddiy ish natijasi. Ikkala holatda ham egasi va sababi aniqlanadi. 57-darsdagi FIM fayl mazmunini ko'radi; drift nazorati esa **ma'noni** solishtiradi: parametr qiymati, xizmat holati, paket ro'yxati.

```mermaid
flowchart LR
  A["Baseline: benchmark va qarorlar"] --> B["Qo'llash: IaC yoki skript"]
  B --> C["Joriy holatni o'lchash"]
  C --> D{"Farq bormi"}
  D -->|"istisno, muddati amalda"| E["Qayd"]
  D -->|"yo'q yoki muddati o'tgan"| F["Tuzatish yoki yangi qaror"]
```

### Avval nima ishlayotganini biling

Hardening parametrdan emas, inventardan boshlanadi. Har server uchun to'rt ro'yxat kerak: tinglayotgan portlar, yoqilgan xizmatlar, login qila oladigan akkauntlar va o'rnatilgan paketlar. Har qatorga "nega kerak" javobi yoziladi. Javobi yo'q qator olib tashlashga nomzod.

```bash
ss -tulpn
systemctl list-unit-files --state=enabled
getent passwd | awk -F: '$7 !~ /(nologin|false)$/ {print $1, $7}'
```

O'chirishda ham tartib bor: avval xizmatni to'xtatib (`systemctl disable --now`) bir muddat kuzatish, hech kim shikoyat qilmasa paketni olib tashlash. Shunday qilsangiz, kutilmagan bog'liqlik qaytarib bo'lmaydigan holatda emas, qayta yoqsa bo'ladigan holatda chiqadi. NIST SP 800-123 serverni imkon qadar bitta vazifaga bag'ishlashni ham tavsiya qiladi: bir mashinada web server, baza va fayl ulashish tursa, birining teshigi hammasiga yo'l.

## Chuqurroq: sysctl, systemd va istisnolar

Quyidagi uch mexanizm bir-birini almashtirmaydi. Kernel parametri butun hostga ta'sir qiladi, unit direktivasi bitta xizmatga, istisno tartibi esa ikkalasi ustidan boshqaruv qatlami. Tahlilchi uchun amaliy savol har safar bir xil: shu process buzilsa, u nimaga yeta oladi. Javobni unit fayli, akkaunt ruxsatlari va tarmoq qoidalari birga beradi. Konteynerlarda o'sha savol boshqa vositalar bilan hal qilinadi (Kubernetes `securityContext`, 71-dars), kernel parametrlari esa tugun darajasida qoladi.

### Kernel parametrlari

Linux'ning ko'p himoya sozlamasi `sysctl` orqali o'qiladi va o'rnatiladi. Ma'nolari kernel hujjatida (`Documentation/admin-guide/sysctl`, `networking/ip-sysctl`) yozilgan:

| Kalit | Ma'nosi |
|---|---|
| `kernel.randomize_va_space` | `2`: manzil makonini to'liq tasodifiylashtirish |
| `kernel.kptr_restrict` | `1` yoki `2`: kernel ko'rsatkichlarini yashirish |
| `kernel.dmesg_restrict` | `1`: `dmesg` faqat `CAP_SYSLOG` egasiga |
| `fs.suid_dumpable` | `0`: imtiyozli process core dump qilmaydi |
| `fs.protected_symlinks`, `fs.protected_hardlinks` | `1`: ma'lum poyga hujumlaridan himoya |
| `net.ipv4.conf.all.rp_filter` | `1`: manba manzilini qat'iy tekshirish (assimetrik yo'nalishda `2`) |
| `net.ipv4.ip_forward` | `0`: host router sifatida paket uzatmaydi |

Qiymat barcha hostga bir xil emas: konteyner tuguni yoki VPN shlyuzi paket uzatishi kerak. Muhim qoida: fayldagi niyat va ishlayotgan holat alohida o'qiladi.

```bash
sysctl -n kernel.kptr_restrict net.ipv4.ip_forward
grep -r "ip_forward" /etc/sysctl.conf /etc/sysctl.d/
```

### systemd sandboxing

Unit fayli xizmat uchun cheklovlar qo'yishi mumkin (`systemd.exec` man sahifasi):

```ini
[Service]
User=apiuser
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
CapabilityBoundingSet=
SystemCallFilter=@system-service
RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX
ReadWritePaths=/var/lib/avtopark-api
```

- `NoNewPrivileges=yes`: process va uning bolalari `execve` orqali (masalan setuid bit bilan) yangi imtiyoz ololmaydi.
- `ProtectSystem=strict`: `/dev`, `/proc`, `/sys` dan tashqari butun fayl tizimi faqat o'qiladi; yozish kerak joy `ReadWritePaths` bilan ochiladi.
- `ProtectHome`: `/home`, `/root`, `/run/user` yopiladi; `PrivateTmp`: xizmatning o'z `/tmp` i.
- `CapabilityBoundingSet=` bo'sh: xizmatga hech qanday capability qolmaydi.
- `SystemCallFilter=@system-service`: oddiy xizmatlarga kerakli syscall'lar ro'yxati, man sahifasida allowlist uchun tavsiya etilgan boshlanish nuqtasi.
- `RestrictAddressFamilies`: ruxsat etilgan socket oilalari.
- `MemoryDenyWriteExecute`: bir vaqtda yoziladigan va bajariladigan xotirani taqiqlaydi; JIT ishlatadigan runtime (masalan Node.js) bunga mos kelmasligi mumkin, avval sinang.

Har qo'shilgan direktiva xizmatni buzishi mumkin. Tartib: bittadan qo'shish, staging'da ishlash va xatolarni logdan o'qish, keyin ishlab chiqarishga.

`systemd-analyze security` unit sozlamalarini tekshirib, 0.0-10.0 oralig'ida **exposure** bahosi beradi: baho past bo'lsa sandboxing kuchli. Man sahifasi ogohlantiradi: u faqat systemd'ning o'z mexanizmlarini ko'radi, baho na himoya yo'qligini, na haqiqiy zaiflikni isbotlaydi.

```bash
systemd-analyze security avtopark-api.service
```

### Akkaunt va ruxsatlar

Sandboxing'dan oldin eng oddiy cheklov: har xizmatning o'z akkaunti, shu akkaunt faqat o'z fayllarini o'qiydi va faqat o'z ma'lumot papkasiga yozadi. Ilova binari va sozlamasi xizmat akkaunti **yoza olmaydigan** bo'lsin: aks holda ilovadagi bitta zaiflik kodni almashtirishga yetadi va 57-darsdagi FIM buni faqat keyin ko'rsatadi. Deploy qiluvchi akkaunt bilan ishga tushiruvchi akkaunt ham ajratiladi. SSH tomonida ikkita sozlama eng ko'p drift beradi: `PasswordAuthentication` va `PermitRootLogin` (Linux kursi). Ularni drift nazoratining birinchi qatoriga qo'ying.

Foydalanuvchi tarafida ham xuddi shu tamoyil: kundalik akkaunt administrator emas, imtiyoz kerak bo'lganda `sudo` orqali aniq buyruqqa beriladi va logga tushadi. Imtiyozli akkauntlarni kuzatish 64-darsda.

### Istisno

Istisno to'g'ri yozilganda nazorat, yozilmaganda teshik. Har istisnoga kalit, sabab, egasi va tugash sanasi kerak. Muddati o'tgan istisno o'z-o'zidan yopilmaydi, u **yana farqqa aylanadi** va kimdir qayta tasdiqlashi kerak.

### Tarqatish tartibi

Sozlamani butun parkka birdaniga qo'ymang. Amalda ishlaydigan ketma-ketlik:

1. Bitta sinov hostida qo'llang va ilovaning asosiy yo'llarini (login, hisobot, zaxira nusxa, monitoring agenti) tekshiring.
2. Bir xil roldagi kichik guruhga tarqating, xato loglarini bir-ikki kun kuzating.
3. Qolganiga tarqating va shu holatni yangi baseline deb yozing.
4. Qaytarish buyrug'ini yoki avvalgi konfiguratsiya versiyasini tayyor tuting.

Monitoring va zaxira agentlari alohida e'tibor talab qiladi: qat'iy `kernel.yama.ptrace_scope` yoki yopilgan fayl tizimi ularning ishini jim to'xtatib qo'yishi mumkin. Jim qolgan agent esa yangi ko'r nuqta (52-dars).

### O'lchov

"Server mustahkamlangan" degan gap o'lchanmasa, xotira bo'lib qoladi. Foydali ko'rsatkichlar: baseline bilan tekshirilgan serverlar ulushi (maxraj aktivlar ro'yxati), ochiq drift soni va eng eskisining yoshi, muddati o'tgan istisnolar soni, o'qib bo'lmagan hostlar soni. Foiz bitta o'zi yolg'on xotirjamlik beradi: 95 foiz moslik ichida aynan internetga ochiq serverdagi parolli SSH bo'lishi mumkin. Shuning uchun muhim bandlar alohida ko'rsatiladi.

### Aniqlash bilan bog'lanishi

Hardening o'zgarishlari ham telemetriya. `sshd_config`, sudoers yoki unit faylining o'zgarishi (57-dars), himoya xizmatining to'xtatilishi (53-dars process hodisalari) va sysctl qiymatining qo'lda o'zgarishi tergov signali. Ayniqsa himoyani kuchsizlantiruvchi o'zgarish rejali tiketsiz bo'lsa, alert darajasini ko'taring.

## Misol: sysctl va unit faylini tekshirish

> **Ta'lim maqsadida.** Ruxsatsiz sozlama bo'shatilishi izi bu yerda faqat sintetik qiymatlar sifatida ko'rsatiladi. Axborot tizimi sozlamasini ruxsatsiz o'zgartirish Jinoyat kodeksining 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

`soc.host.sysctl` qiymatlarni kursning o'quv baseline'i bilan solishtiradi (CIS matni emas, kernel hujjatidagi ma'nolarga tayanadi). Ikkita istisno beramiz, bittasi eskirgan.

```soc run
const current = { "kernel.randomize_va_space": 2, "kernel.kptr_restrict": 0, "net.ipv4.ip_forward": 1, "fs.suid_dumpable": 2, "kernel.dmesg_restrict": 1 };
const exceptions = [
  { key: "net.ipv4.ip_forward", until: "2026-06-01", reason: "k8s tuguni" },
  { key: "fs.suid_dumpable", until: "2026-01-01", reason: "nosozlik izlash" },
];
const rows = soc.host.sysctl(current, { exceptions, now: "2026-03-03" });
soc.table(rows.filter((r) => r.status !== "missing").map((r) => ({ ...r, value: r.value ?? "-" })), ["key", "value", "expected", "status"]);
console.log("o'lchanmagan kalitlar:", rows.filter((r) => r.status === "missing").length);
```

```text
 key                       | value | expected | status
---------------------------+-------+----------+-----------
 kernel.randomize_va_space | 2     | 2        | ok
 kernel.kptr_restrict      | 0     | 1|2      | drift
 kernel.dmesg_restrict     | 1     | 1        | ok
 fs.suid_dumpable          | 2     | 0        | expired
 net.ipv4.ip_forward       | 1     | 0        | exception
o'lchanmagan kalitlar: 8
```

Uchta farqli natija. `kptr_restrict` oddiy drift. `suid_dumpable` uchun nosozlik izlash istisnosi 1-yanvarda tugagan, lekin qiymat hali o'zgargan: eng ko'p uchraydigan holat. `ip_forward` amaldagi istisnoda. Eng e'tibor talab qiladigan son oxirida: sakkiz kalit umuman o'lchanmagan. "Qizil yo'q" degani "tekshirilgan" degani emas.

### Unit faylining cheklovlari

```soc run
const weak = `[Unit]
Description=Avtopark API
[Service]
ExecStart=/srv/app/bin/api
`;
const hard = `${weak}User=apiuser
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
CapabilityBoundingSet=
RestrictAddressFamilies=AF_INET AF_UNIX
SystemCallFilter=@system-service
`;
for (const [name, text] of [["oddiy unit", weak], ["kuchaytirilgan", hard]]) {
  const r = soc.host.unit(text);
  console.log(`${name}: ${r.passed}/${r.total}, ball ${r.score}`);
  console.log("  yetishmaydi:", r.rows.filter((x) => !x.ok).map((x) => x.directive).join(", "));
}
```

```text
oddiy unit: 0/16, ball 0
  yetishmaydi: User/DynamicUser, NoNewPrivileges, ProtectSystem, ProtectHome, PrivateTmp, PrivateDevices, ProtectKernelTunables, ProtectKernelModules, ProtectControlGroups, RestrictSUIDSGID, RestrictNamespaces, CapabilityBoundingSet, SystemCallFilter, RestrictAddressFamilies, MemoryDenyWriteExecute, LockPersonality
kuchaytirilgan: 9/16, ball 56
  yetishmaydi: ProtectKernelTunables, ProtectKernelModules, ProtectControlGroups, RestrictSUIDSGID, RestrictNamespaces, MemoryDenyWriteExecute, LockPersonality
```

Ball bu kursning o'z shkalasi (nechta direktiva yoqilgani), `systemd-analyze` bahosi emas va ikkisini solishtirib bo'lmaydi. Har direktivaning og'irligi ham teng emas. Model drop-in fayllarni va bir nechta qatorni birlashtirmaydi. Real hostda amaldagi birlashgan sozlamani `systemctl cat` bilan o'qing.

### Drift: kechagi va bugungi holat

```soc run
const base = { "PermitRootLogin": "no", "PasswordAuthentication": "no", "unit.score": 75, "packages": ["nginx", "openssh"] };
const today = { "PermitRootLogin": "no", "PasswordAuthentication": "yes", "unit.score": 75, "packages": ["nginx", "openssh", "telnetd"] };
for (const d of soc.host.drift(base, today)) console.log(d.key, JSON.stringify(d.before), "->", JSON.stringify(d.after));
```

```text
PasswordAuthentication "no" -> "yes"
packages ["nginx","openssh"] -> ["nginx","openssh","telnetd"]
```

Ikki farq ikkalasi ham kirish yo'lini kengaytiradi. Tahlilchi: kim o'zgartirgan, qaysi tiket, qaytarish mumkinmi.

### Mashq: hardening hisoboti

```soc run
type X = { key: string; until: string; reason: string };

function report(current: Record<string, number>, exceptions: X[], now: string) {
  // TODO: holatlarni ajrating va muddati yaqin istisnolarni toping
  const rows = soc.host.sysctl(current, { exceptions, now });
  return { fix: rows.filter((r) => r.status !== "ok").map((r) => r.key).sort(), measure: [] as string[], soon: [] as string[] };
}

console.log(report({ "kernel.kptr_restrict": 0, "net.ipv4.ip_forward": 1 }, [{ key: "net.ipv4.ip_forward", until: "2026-03-20", reason: "k8s" }], "2026-03-03"));
```

```soc test
const ex = (key: string, until: string) => ({ key, until, reason: "test" });
const all = Object.fromEntries(soc.host.sysctl({}).map((r) => [r.key, Number(r.expected.split("|")[0])]));
check("to'g'ri holatda bo'sh hisobot", () => { const r = report(all, [], "2026-03-03"); return r.fix.length + r.measure.length + r.soon.length === 0; });
check("drift va muddati o'tgan fix ga", () => report({ ...all, "kernel.kptr_restrict": 0, "fs.suid_dumpable": 2 }, [ex("fs.suid_dumpable", "2026-01-01")], "2026-03-03").fix.join() === "fs.suid_dumpable,kernel.kptr_restrict");
check("o'qilmagan kalit measure", () => { const c = { ...all }; delete c["kernel.dmesg_restrict"]; const r = report(c, [], "2026-03-03"); return r.measure.join() === "kernel.dmesg_restrict" && r.fix.length === 0; });
check("20 kundan keyin tugaydigan istisno soon", () => report({ ...all, "net.ipv4.ip_forward": 1 }, [ex("net.ipv4.ip_forward", "2026-03-23")], "2026-03-03").soon.join() === "net.ipv4.ip_forward");
check("uzoq muddatli istisno soon emas", () => report({ ...all, "net.ipv4.ip_forward": 1 }, [ex("net.ipv4.ip_forward", "2026-12-01")], "2026-03-03").soon.length === 0);
```

### Hisobot satri

Topilgan farq tiketga shunday yoziladi (o'quv misoli):

```text
Host: db01, rol: ma'lumotlar bazasi
Farq: fs.suid_dumpable = 2 (kutilgan 0)
Istisno: nosozlik izlash, 2026-01-01 da tugagan, egasi javob bermagan
Ta'sir: imtiyozli processlar core dump qilishi mumkin, unda maxfiy ma'lumot bo'lishi mumkin
Qaror: 0 ga qaytarish rejalandi, sinov oynasi belgilandi
```

Yozuvda qaror bilan birga sabab ham qoladi. Keyingi tekshiruvda hech kim "bu nega shunday edi" deb qayta tergov boshlamaydi.

## Qachon qo'llamaslik kerak

**Benchmarkni ko'r-ko'rona qo'llamang.** Sinovsiz qo'yilgan qat'iy sozlama xizmatni to'xtatadi, jamoa hammasini qaytaradi va ishonch yo'qoladi.

**Ball uchun sozlamang.** Maqsad exposure raqami emas, aniq tahdid: ochiq xizmat, zararlangan web processning imkoniyati.

**Hardening patching o'rnini bosmaydi.** Zaif kod cheklangan sharoitda ham zaif; cheklov ta'sirini kamaytiradi.

**Qo'lda tuzatishni odat qilmang.** Konfiguratsiyani kod bilan boshqarish (IaC) bo'lmasa, drift yana qaytadi.

**Ishlayotgan hodisa paytida shoshilib o'zgartirmang.** Sozlamani tuzatish dalilni o'zgartirishi mumkin: avval holatni saqlang.

## Amalda nima qilish kerak

- Har server roli uchun baseline yozing: benchmark bandi, qaror, sabab.
- Holatni muntazam o'lchang va "o'qilmadi" ni alohida ko'rsating.
- Internetga ochiq xizmatlardan boshlab sandboxing'ni bittadan qo'shing va staging'da tekshiring.
- Istisnolarga egasi va muddati; muddati yaqinlari uchun tiket ochilsin.
- Kirish va himoyaga tegadigan drift uchun alert: `PasswordAuthentication`, `PermitRootLogin`, sudoers, xavfsizlik agenti xizmati.
- Baseline o'zgarishini ko'rib chiqishsiz qabul qilmang.

## Xulosa

- Hardening keraksiz imkoniyatni olib tashlaydi va qolganini cheklaydi.
- CIS Benchmark boshlang'ich ro'yxat, muhitga moslanadi.
- Niyat (fayl) va holat (ishlayotgan qiymat) alohida tekshiriladi; o'lchanmagan narsa "toza" emas.
- Modelda besh o'lchangan kalitdan bittasi drift, bittasi muddati o'tgan istisno, sakkiz kalit esa o'qilmagan.
- systemd sandboxing bahosi yordamchi ko'rsatkich. Keyingi darsda shubhali faylni ishga tushirmasdan ko'ramiz.
