---
n: 84
slug: permission
title: "Permission bitlari, umask, setuid, setgid va sticky"
summary: "Klassik UNIX ruxsat modeli: owner/group/other bitlari, ularning fayl va katalogdagi turli ma'nosi (katalogda r faqat ro'yxat, x esa nomga kirish), yo'l bo'ylab har katalogda x talabi, umask yangi fayllarga qanday ta'sir qilishi. setuid, setgid va sticky bitlari real mashinada ko'rsatiladi: setuid dastur, setgid katalog, /tmp'dagi sticky, setuid skriptlarning e'tiborsiz qolishi va yozishda bitning tushishi. Laboratoriyada ruxsat tekshiruvi, katalog r/x matritsasi, umask va chmod ifodalari hisoblanadi."
duration: 55
sources:
  - id: man-chmod
    note: "chmod(2): rejim bitlari ro'yxati (S_ISUID, S_ISGID, S_ISVTX), setgid bitining tushishi, yozishda setuid/setgid bitlarining o'chishi"
  - id: man-umask
    note: "umask(2): yaratishda mask bitlari o'chiriladi; default ACL bo'lsa umask e'tiborsiz qoladi"
  - id: man-inode
    note: "inode(7): st_mode maydoni, fayl turi va ruxsat bitlarining joylashuvi"
  - id: man-path-resolution
    note: "path_resolution(7): har bir katalog komponentida qidirish (x) ruxsati, ruxsat tekshiruvi tartibi"
quiz:
  - q: "`/srv/app` katalogi `drwx--x--x`, egasi `deploy`. Boshqa foydalanuvchi `cat /srv/app/config.json` qilsa (fayl `-rw-r--r--`), `ls /srv/app` esa nima bo'ladi?"
    options:
      - "Ikkalasi ham ishlaydi: fayl hammaga ochiq, `x` esa ro'yxatni ham beradi"
      - "Ikkalasi ham `Permission denied`: katalogda `r` bo'lmasa, kirib bo'lmaydi"
      - "`cat` ishlaydi (`x` bor), `ls` esa `Permission denied` (`r` huquqi yo'q)"
      - "`ls` ishlaydi, `cat` esa `Permission denied`: `x` faqat ro'yxatni ochadi"
    answer: 2
    explain: "Katalogda `x` ichiga nom bo'yicha kirishga, `r` esa nomlar ro'yxatini o'qishga ruxsat beradi. Bu ikki huquq mustaqil: `0701` da `cat` ishlaydi, `ls` yo'q; `0704` da teskarisi. Fayl o'zining bitlarini yana alohida tekshiradi."
  - q: "Umumiy `/srv/share` katalogida (rejimi `0777`) foydalanuvchi `a` fayl yaratdi, foydalanuvchi `b` uni `rm` bilan o'chira oldi. Muammo nimada va qanday tuzatiladi?"
    options:
      - "O'chirish faylning `w` bitiga bog'liq: `umask 022` qilinsa, muammo yopiladi"
      - "O'chirish katalogdagi `w`+`x` ga bog'liq: sticky bit (`1777`) kerak"
      - "O'chirishni to'sish uchun har faylga `chattr +i` kerak, boshqa yo'l yo'q"
      - "Katalogda setuid yo'q: `chmod u+s` qilinsa, faqat fayl egasi o'chira oladi"
    answer: 1
    explain: "Fayl nomini o'chirish katalog yozuvini o'zgartirish demak, shu sabab ruxsat katalogdagi `w` va `x` bo'yicha tekshiriladi. `/tmp` aynan `1777`: hamma yoza oladi, lekin begonaning faylini o'chirib bo'lmaydi. `chattr +i` ham to'sadi, lekin hammaga umumiy katalogning yechimi emas. Katalogda setuid bitining ma'nosi yo'q."
  - q: "Yangi fayl `open(path, O_CREAT, 0666)` bilan yaratilganda `umask` `027`. Natijaviy rejim qanday, va bu umask nima uchun tanlanadi?"
    options:
      - "`0640`: guruh faqat o'qiydi, begonalarga fayllar default'da yopiq bo'ladi"
      - "`0666`: `umask` faqat yangi kataloglarga ta'sir qiladi, fayllarga emas"
      - "`0693`: `umask` rejimga qo'shiladi va fayl ochiqroq bo'lib yaratiladi"
      - "`0027`: `umask` qiymatining o'zi to'g'ridan-to'g'ri fayl rejimi bo'ladi"
    answer: 0
    explain: "Rejim = so'ralgan rejim va `~umask`: `0666 & ~027 = 0640`. umask bitlarni faqat o'chiradi, hech qachon qo'shmaydi. Kataloglar uchun asos `0777`, shuning uchun u `0750` bo'ladi. `027` ko'p guruhli muhitda begonalarni yopib, guruhga o'qishni qoldiradi."
  - q: "Dastur `/usr/local/bin/backup` `root` egali va `chmod u+s` qilingan, lekin `#!/bin/sh` skripti. Oddiy foydalanuvchi uni ishga tushirganda `id -u` 1000 chiqmoqda. Nega?"
    options:
      - "`/bin/sh` har qanday skriptni ishga tushirishdan oldin PATH'ni tozalaydi, xolos"
      - "`u+s` belgisi yetarli emas: kernel faqat `chmod 4755` shaklidagi bitni ko'radi"
      - "Kernel `#!` skriptlarida setuid bitini xavfsizlik uchun e'tiborsiz qoldiradi"
      - "ext4 default `nosuid` bilan ulanadi va setuid bitini umuman qo'llamaydi"
    answer: 2
    explain: "Skriptda kernel setuid'ni qo'llamaydi, chunki interpretator va skript ochilishi orasida poyga holati (race) yaratib, hujumchi boshqa skriptni almashtirishi mumkin edi. Ishda yechim: ELF dastur, `sudo` bilan aniq buyruq (87-dars) yoki capability (86-dars). `chmod u+s` va `4755` bir narsa."
  - q: "`ls -l` da `-rwSr--r--` ko'rinadi. Bu nimani bildiradi va nima qilish kerak?"
    options:
      - "setuid va owner `x` yoqilgan: odatiy setuid dastur, o'zgartirish shart emas"
      - "setuid bor, lekin `x` yo'q: bit ishlamaydi, olib tashlash yoki `x` qo'shish kerak"
      - "Sticky bit yoqilgan: faylni faqat egasi o'chiradi, bu umumiy kataloglar uchun"
      - "Fayl immutable qilingan: o'zgartirish uchun avval `chattr -i` bajarish kerak"
    answer: 1
    explain: "Katta `S` setuid o'rnatilgan, lekin ijro biti yo'qligini bildiradi (kichik `s` esa ikkalasi bor). Bunday fayl ishga tushmaydi, demak bit samarasiz, ko'pincha `chmod u+s` dan keyin `x` unutilgan yoki fayl yozilganda `x` olingan. Sticky `t`/`T` boshqa pozitsiyada (oxirgi belgi)."
  - q: "Loyiha katalogi `/srv/proj` `l84g` guruhiga tegishli, rejimi `2775`. Guruh a'zosi `a` (asosiy guruhi `a`, `umask 002`) ichida fayl yaratdi. Faylning guruhi va rejimi nima bo'ladi?"
    options:
      - "Guruh `a`, rejim `0664`: setgid faqat dasturni ishga tushirishda ishlaydi"
      - "Guruh `l84g`, rejim `2664`: faylga ham katalogning setgid biti meros o'tadi"
      - "Yaratib bo'lmaydi: setgid katalogda yangi faylni faqat root ochishi mumkin"
      - "Guruh `l84g` (katalogdan meros), rejim `0664`: buni setgid biti ta'minlaydi"
    answer: 3
    explain: "Katalogda setgid yoqilgan bo'lsa, yangi fayl va kataloglarning guruhi jarayonning guruhi emas, katalogning guruhi bo'ladi. Yangi kataloglarga setgid biti ham o'tadi (zanjir davom etadi), oddiy fayllarda esa bit qo'yilmaydi. Rejim yaratuvchi umask'idan: `0666 & ~002 = 0664`. Guruh a'zolari yozishi uchun `umask 002` ham kerak."
task:
  title: "chmod ifodalarini hisoblash"
  prompt: |
    `applyChmod(mode, expr)` funksiyasini yozing. `mode` - hozirgi rejim (masalan `0o644`, setuid/setgid/sticky bitlari bilan ham: `0o4755`), `expr` - `chmod` ning simvolik ifodasi. Natija - yangi rejim (son).

    Qo'llab-quvvatlanadigan sintaksis: vergul bilan ajratilgan bir nechta qism. Har qism: `kimga` (`u`, `g`, `o`, `a` kombinatsiyasi; bo'sh bo'lsa `a`, umask hisobga olinmaydi), amal (`+`, `-`, `=`) va huquqlar (`r`, `w`, `x`, `s`, `t` kombinatsiyasi; `=` dan keyin bo'sh bo'lishi mumkin).

    - `r`, `w`, `x` ko'rsatilgan toifalarning mos bitlarini yoqadi (`+`), o'chiradi (`-`) yoki ularni aynan shunga tenglaydi (`=`, ya'ni ko'rsatilgan toifada qolgan r/w/x bitlari o'chadi).
    - `s` `u` uchun setuid (`04000`), `g` uchun setgid (`02000`) bitiga mos. `a` bo'lsa ikkalasi. `o` uchun `s` hech narsa qilmaydi.
    - `t` sticky bit (`01000`) ni yoqadi/o'chiradi (qaysi toifa ko'rsatilgani muhim emas).
    - `=` amalida ko'rsatilgan toifalar uchun r/w/x tenglanadi; `u=` va `g=` setuid/setgid bitlarini ham tozalaydi, `o=` sticky'ga tegmaydi.

    Faqat 12 pastki bit (`07777`) qaytariladi. Tekshiruv boshqa kirish ma'lumotlari bilan ham bajariladi.
  lang: ts
  starter: |
    function applyChmod(mode: number, expr: string): number {
      // TODO: ifodani qismlarga bo'ling (vergul), har qism uchun kimga/amal/huquqlarni ajrating
      // va mos bitlarni yoqing, o'chiring yoki tenglang.
      let m = mode;
      for (const part of expr.split(",")) {
        const mt = part.match(/^([ugoa]*)\+([rwxst]*)$/);
        if (!mt) continue; // faqat "+" qo'llab-quvvatlanadi
        const who = mt[1] || "a";
        for (const c of mt[2]) {
          if (c === "x") m |= (who.includes("u") || who.includes("a") ? 0o100 : 0) | (who.includes("g") || who.includes("a") ? 0o010 : 0) | (who.includes("o") || who.includes("a") ? 0o001 : 0);
        }
      }
      return m & 0o7777;
    }

    console.log(applyChmod(0o644, "u+x").toString(8));
  solution: |
    function applyChmod(mode: number, expr: string): number {
      let m = mode;
      const RWX: Record<string, number> = { r: 4, w: 2, x: 1 };
      for (const part of expr.split(",")) {
        const mt = part.match(/^([ugoa]*)([-+=])([rwxst]*)$/);
        if (!mt) continue;
        const who = mt[1] === "" || mt[1].includes("a") ? "ugo" : mt[1];
        const op = mt[2];
        let bits = 0;
        let clear = 0;
        for (const c of mt[3]) {
          if (c in RWX) {
            for (const [w, shift] of [["u", 6], ["g", 3], ["o", 0]] as const) if (who.includes(w)) bits |= RWX[c] << shift;
          } else if (c === "s") {
            if (who.includes("u")) bits |= 0o4000;
            if (who.includes("g")) bits |= 0o2000;
          } else if (c === "t") bits |= 0o1000;
        }
        if (op === "=") {
          for (const [w, shift] of [["u", 6], ["g", 3], ["o", 0]] as const) if (who.includes(w)) clear |= 7 << shift;
          if (who.includes("u")) clear |= 0o4000;
          if (who.includes("g")) clear |= 0o2000;
          m = (m & ~clear) | bits;
        } else if (op === "+") m |= bits;
        else m &= ~bits;
      }
      return m & 0o7777;
    }

    console.log(applyChmod(0o644, "u+x").toString(8));
  solutionNotes: |
    - Har qism `kimga`, `amal`, `huquqlar` deb ajratiladi. `kimga` bo'sh bo'lsa `a` (hammasi), `a` esa `ugo` ga teng.
    - `+` bitlarni OR bilan qo'shadi, `-` mask bilan o'chiradi, `=` avval ko'rsatilgan toifalarning hamma r/w/x bitlarini (va `u=`/`g=` uchun setuid/setgid ni) tozalaydi, keyin yangilarini qo'yadi. Shuning uchun `u=rwx,g=rx,o=` bir qadamda to'liq rejim beradi.
    - `s` toifaga bog'liq: `u+s` setuid, `g+s` setgid, `a+s` ikkalasi. `o+s` ma'nosiz. `t` esa toifaga bog'liq emas, har doim sticky.
    - Qismlar chapdan o'ngga ketma-ket qo'llanadi: `go-w,u+x` ni alohida qadamlarda bajarish kerak.
  checklist:
    - "`+`, `-`, `=` uchala amal ishlaydi"
    - "Bo'sh `kimga` va `a` hamma uchta toifani qamraydi"
    - "`u+s` va `g+s` mos setuid/setgid bitini boshqaradi, `t` sticky'ni"
    - "`=` ko'rsatilgan toifaning r/w/x bitlarini avval tozalaydi (`o=` hammasini olib tashlaydi)"
    - "Vergul bilan ajratilgan qismlar ketma-ket qo'llanadi"
---

## Muammo

Jamoa umumiy `/srv/uploads` katalogini ochdi: bir nechta Node.js worker yozadi, Nginx o'qiydi. Birinchi kuni hammasi ishlaydi. Ikkinchi kuni Nginx `403` qaytara boshlaydi, chunki bitta worker faylni `-rw-------` rejimi bilan yaratgan. Uchinchi kuni biri boshqa worker'ning faylini tasodifan o'chirib yuboradi. To'rtinchi kuni xavfsizlik auditi `find / -perm -4000` chiqishida `/opt/tools/export` degan dasturni topadi: u root egali va setuid, ishlab chiqaruvchilar esa uning nima uchun kerakligini eslay olmaydi.

Bu to'rtala holat bir mexanizmdan: fayl rejimi (`st_mode`), uning to'qqizta ruxsat biti va uchta maxsus biti, umask va ular katalogda boshqacha ma'noga ega bo'lishi. Bu darsda shularni to'liq ajratamiz va real mashinada tekshiramiz.

## Asosiy g'oya

### Rejim: 12 bit

Har inode'da `st_mode` maydoni bor (inode(7)). Uning pastki 12 biti ruxsatlarga tegishli, yuqori bitlari fayl turini (oddiy fayl, katalog, symlink) kodlaydi:

| Bit (sakkizlik) | Belgi | Ma'nosi |
|-----------------|-------|---------|
| `4000` | `s` (owner `x` o'rnida) | setuid |
| `2000` | `s` (group `x` o'rnida) | setgid |
| `1000` | `t` (other `x` o'rnida) | sticky |
| `0400`, `0200`, `0100` | `r w x` (owner) | egasi uchun |
| `0040`, `0020`, `0010` | `r w x` (group) | guruh uchun |
| `0004`, `0002`, `0001` | `r w x` (other) | qolganlar uchun |

Tekshiruv tartibi (path_resolution(7) va 83-dars): jarayonning filesystem UID'si fayl egasiga teng bo'lsa faqat owner bitlari qaraladi (guruh bitlari ko'p ruxsat bersa ham foydasi yo'q); aks holda jarayonning GID'i yoki qo'shimcha guruhlaridan biri faylning guruhiga teng bo'lsa group bitlari; aks holda other bitlari. Bu muhim nozik joy: egasiga `0070` (`---rwx---`) qo'yilsa, egasining o'zi ham yoza olmaydi, garchi u guruh a'zosi bo'lsa ham. root (aniqrog'i `CAP_DAC_OVERRIDE`) bitlarni chetlab o'tadi, lekin fayl uchun ijro huquqi baribir kamida bitta `x` bitini talab qiladi.

### Katalogda ma'no boshqa

Oddiy faylda `r`, `w`, `x` - o'qish, yozish, ishga tushirish. Katalogda esa:

- `r`: nomlar ro'yxatini o'qish (`ls`, `opendir`). Alohida nomning inode ma'lumotiga (`stat`) kirish uchun yetmaydi.
- `x`: katalog ichida nom bo'yicha qidirish (`search`). Yo'l bo'ylab yurish uchun har bir komponentda kerak.
- `w`: yozuvlarni qo'shish, o'chirish, nomini o'zgartirish. Amalda faqat `x` bilan birga ishlaydi.

Shundan kelib chiqadi: `/srv/app/config.json` ga yetish uchun `/`, `/srv` va `/srv/app` ning har birida `x` kerak, faylning o'zida esa `r`. Fayl o'chirish yoki nomini o'zgartirish faylning emas, uni saqlovchi katalogning `w`+`x` huquqiga bog'liq. Servis `EACCES` olganda "fayl ochiq-ku" deb to'xtamang: yo'ldagi har bir katalogni tekshiring (`namei -l /srv/app/config.json` shuni qatorma-qator ko'rsatadi).

### umask

Dastur `open(path, O_CREAT, 0666)` desa, yaratilgan faylning rejimi `0666 & ~umask` bo'ladi (umask(2)). umask - jarayonning atributi; `fork()` bilan meros qoladi, shell va systemd (`UMask=`) uni belgilaydi. Standart `022` fayllarni `0644`, kataloglarni `0755` qiladi: begonalar o'qiy oladi, yoza olmaydi. `077` hamma begonalarni yopadi. `002` guruhga yozishga ruxsat beradi, umumiy loyiha kataloglarida kerak bo'ladi. umask rejimga hech qachon bit qo'shmaydi. Ikki istisno: katalogda default ACL bo'lsa umask e'tiborsiz qoladi (85-dars), va ruxsatni keyin `chmod` bilan o'zgartirish umaskdan mustaqil.

Fayllar `0666` dan, kataloglar `0777` dan boshlanadi (dastur aniq boshqa rejim so'ramasa), shuning uchun yangi fayl default'da ijro biti olmaydi: kompilyator va `chmod +x` ni alohida qilish kerak.

## Chuqurroq: setuid, setgid va sticky

### setuid va setgid fayllarda

Oddiy dastur ishga tushganda effective UID'ni ishga tushirgan foydalanuvchidan oladi. Faylda setuid biti yoqilgan bo'lsa, `execve()` effective UID'ni (va saved set-user-ID'ni) fayl egasiga o'tkazadi (83-dars). `passwd`, `sudo`, `su`, `mount` shu tufayli oddiy foydalanuvchi tomonidan chaqirilsa ham root huquqi bilan ishlaydi. setgid biti shu ishni guruh uchun qiladi. Xavfsizlik chegarasi shu bitta bit ekan, ularning soni imkon qadar kam bo'lishi kerak; auditda `find / -xdev -perm -4000 -type f` ishlating.

Kernel bu kuchli mexanizmni bir nechta tekshiruv bilan o'rab olgan:

- **Skriptlar.** Interpretator orqali ishga tushadigan fayllarda (`#!` qatori) setuid biti kernel tomonidan e'tiborsiz qoldiriladi: skript ochilgan va interpretator uni o'qigan orasida fayl almashtirilishi mumkin (race). Real mashinada tekshiramiz (quyida).
- **Yozish.** Setuid/setgid faylga yozilsa yoki egasi o'zgartirilsa, kernel bitlarni o'chiradi (chmod(2): Linux'da bu yozayotgan jarayonda `CAP_FSETID` bo'lmaganda sodir bo'ladi; egasi o'zgarganda ham bitlar tushishini real mashinada ko'rdik).
- **Mount.** `nosuid` mount opsiyasi bitni butunlay o'chiradi. Foydalanuvchi yuklagan fayllar turadigan bo'limlar (`/tmp`, `/var/uploads`, konteyner volume'lari) shu opsiya bilan mount qilinishi kerak.
- **`no_new_privs`.** Jarayon bu bitni yoqsa, `execve()` hech qachon yangi huquq bermaydi, setuid ham (86 va 90-darslar).

### setgid katalogda

Katalogda setgid biti boshqa ma'noga ega: shu katalogda yaratilgan yangi fayl va kataloglar yaratuvchining asosiy guruhini emas, **katalogning guruhini** oladi, yangi kataloglarga setgid biti ham o'tadi (chmod(2) va mkdir(2) man sahifalari). Shu orqali umumiy loyiha katalogi barqaror ishlaydi: `chgrp devs /srv/proj; chmod 2775 /srv/proj` dan keyin hamma yangi narsa `devs` guruhiga tegishli bo'ladi. Faylning guruhi yozish ruxsatini beradimi, buni esa yaratuvchining umask'i hal qiladi: `umask 022` bo'lsa fayl `0644` bo'lib, guruhga yozish yopiq qoladi. Muammo qismidagi "ikkinchi kun" shundan.

### sticky bit katalogda

Fayl o'chirish katalog yozuvini o'zgartirish bo'lgani uchun `w` bor har kim begonaning faylini ham o'chira oladi. Sticky bit (`t`, `1000`) katalogda bu qoidani toraytiradi: fayl nomini faqat faylning egasi, katalogning egasi yoki root o'chira/nomini o'zgartira oladi. `/tmp` shu sababli `1777`. Fayl ichidagi ma'lumotni yozish baribir faylning o'z bitlariga bog'liq.

## Misol: bitlar, umask va katalog huquqlari

Avval rejimlarni `ls -l` ko'rinishiga va umask ta'sirini ko'ramiz. `os.perm` shu uchun:

```os run
const modes = [0o644, 0o755, 0o640, 0o4755, 0o2775, 0o1777, 0o4644, 0o1644];
os.table(modes.map((m) => ({ sakkizlik: os.perm.octal(m), ls: os.perm.string(m), qaytarish: os.perm.octal(os.perm.parse(os.perm.string(m))) })));
const umasks = [0o022, 0o002, 0o027, 0o077];
os.table(umasks.map((u) => ({ umask: os.perm.octal(u), fayl: os.perm.octal(os.perm.umask(0o666, u)), katalog: os.perm.octal(os.perm.umask(0o777, u)) })));
```

```text
 sakkizlik | ls        | qaytarish
-----------+-----------+-----------
 0644      | rw-r--r-- | 0644
 0755      | rwxr-xr-x | 0755
 0640      | rw-r----- | 0640
 4755      | rwsr-xr-x | 4755
 2775      | rwxrwsr-x | 2775
 1777      | rwxrwxrwt | 1777
 4644      | rwSr--r-- | 4644
 1644      | rw-r--r-T | 1644
 umask | fayl | katalog
-------+------+---------
 0022  | 0644 | 0755
 0002  | 0664 | 0775
 0027  | 0640 | 0750
 0077  | 0600 | 0700
```

`4644` va `1644` qatorlarida `S` va `T` bosh harflari: maxsus bit bor, lekin mos `x` biti yo'q. Real mashinada ham xuddi shunday ko'rindi (quyida). Umask jadvalining qatorlari mashinada tekshirildi: `umask 022` `f022 -rw-r--r--`, `d022 drwxr-xr-x`; `077` - `-rw-------` va `drwx------`; `002` - `-rw-rw-r--` va `drwxrwxr-x`.

```bash
(umask 022; touch f022; mkdir d022); (umask 077; touch f077; mkdir d077); (umask 002; touch f002; mkdir d002); ls -ld f0* d0*
```

```text
drwxrwxr-x 2 root root 4096 Dec 15 17:50 d002
drwxr-xr-x 2 root root 4096 Dec 15 17:50 d022
drwx------ 2 root root 4096 Dec 15 17:50 d077
-rw-rw-r-- 1 root root    0 Dec 15 17:50 f002
-rw-r--r-- 1 root root    0 Dec 15 17:50 f022
-rw------- 1 root root    0 Dec 15 17:50 f077
```

Endi katalogdagi `r` va `x` ni ajratamiz. Fayl tizimi modelida katalogning "other" bitlarini o'zgartirib, begona foydalanuvchi uchun `ls` va `cat` natijasini ko'ramiz:

```os run
const fs = new os.fs.FileSystem();
const root = { uid: 0, gid: 0 };
const begona = { uid: 1001, gid: 1001 };
fs.mkdir("/srv");
fs.mkdir("/srv/rx");
fs.writeFile("/srv/rx/data.txt", "secret\n");
fs.chmod("/srv/rx/data.txt", 0o644);
const rows = [];
for (const m of [0o704, 0o701, 0o705, 0o700]) {
  fs.as(root).chmod("/srv/rx", m);
  const sinov = (f: () => unknown) => { try { f(); return "ok"; } catch (e) { return (e as os.fs.FsError).code; } };
  rows.push({ katalog: os.perm.octal(m), "ls (r kerak)": sinov(() => fs.as(begona).ls("/srv/rx")), "cat (x kerak)": sinov(() => fs.as(begona).readFile("/srv/rx/data.txt")) });
}
os.table(rows);
```

```text
 katalog | ls (r kerak) | cat (x kerak)
---------+--------------+---------------
 0704    | ok           | EACCES
 0701    | EACCES       | ok
 0705    | ok           | ok
 0700    | EACCES       | EACCES
```

Real Linux'da shu to'rt rejimni begona foydalanuvchi bilan sinadik (`ls rx; cat rx/data.txt`): `0704` - `ls` nomni ko'rsatdi, `cat` `Permission denied`; `0701` - `ls` `Permission denied`, `cat` `secret` ni chop etdi; `0705` - ikkalasi ishladi; `0700` - ikkalasi ham `Permission denied`. Model bilan bir xil. `0704` da `ls -l` qiziq ko'rinish berdi: nomlar bor, lekin `stat` mumkin emas, shuning uchun metama'lumot o'rnida savol belgilari:

```text
ls: cannot access 'rx/data.txt': Permission denied
total 0
-????????? ? ? ? ?            ? data.txt
```

Sticky bit. Ikkita katalog: `/tmp1` (`1777`) va `/tmp0` (`0777`), ikkalasida `1000` UID'li foydalanuvchi fayl yaratgan, `1001` o'chirishga urinadi:

```os run
const fs = new os.fs.FileSystem();
const root = { uid: 0, gid: 0 };
fs.mkdir("/tmp1"); fs.chmod("/tmp1", 0o1777);
fs.mkdir("/tmp0"); fs.chmod("/tmp0", 0o777);
for (const d of ["/tmp1", "/tmp0"]) fs.as({ uid: 1000, gid: 1000 }).writeFile(d + "/a", "x");
for (const d of ["/tmp1", "/tmp0"]) {
  try { fs.as({ uid: 1001, gid: 1001 }).unlink(d + "/a"); console.log(d, fs.stat(d, { follow: true }).perms, "begona o'chirdi"); }
  catch (e) { console.log(d, fs.as(root).stat(d).perms, "begona o'chira olmadi:", (e as os.fs.FsError).code); }
}
fs.as({ uid: 1000, gid: 1000 }).unlink("/tmp1/a");
console.log("egasi o'zi o'chirdi: ok");
```

```text
/tmp1 drwxrwxrwt begona o'chira olmadi: EPERM
/tmp0 drwxrwxrwx begona o'chirdi
egasi o'zi o'chirdi: ok
```

Real Linux'da buyruq natijasi: sticky katalogda begona `rm: cannot remove ... Operation not permitted` oldi, `0777` katalogda esa fayl indamay o'chdi. Katalog bitlarini real mashinada tekshirdik:

```bash
stat -c '%A %a %U:%G %n' /tmp /usr/bin/passwd /usr/bin/sudo /var/mail
```

```text
drwxrwxrwt 1777 root:root /tmp
-rwsr-xr-x 4755 root:root /usr/bin/passwd
-rwsr-xr-x 4755 root:root /usr/bin/sudo
drwxrwsr-x 2775 root:mail /var/mail
```

`/var/mail` setgid katalog: pochta fayllari `mail` guruhiga tegishli bo'ladi. `/tmp` da oxirgi belgi `t`.

### setuid va setgid real mashinada

Setuid effektini ko'rish uchun kichik C dastur (`getresuid` bilan real, effective, saved UID'ni chop etadi) kompilyatsiya qilindi va oddiy foydalanuvchi bilan ishga tushirildi, avval oddiy, keyin egasi root va `chmod 4755` qilinib:

```bash
su -s /bin/bash l84a -c /tmp/l84/showid         # oddiy rejim 755
chown root showid; chmod 4755 showid
su -s /bin/bash l84a -c /tmp/l84/showid         # setuid
```

```text
real=30033 eff=30033 saved=30033
real=30033 eff=0 saved=0
```

Real UID o'zgarmadi, effective va saved UID 0 bo'ldi: aynan 83-darsdagi model. Xuddi shu rejimni `#!/bin/sh` skriptiga qo'yganimizda esa:

```bash
chmod 4755 s.sh                                  # s.sh: id -u; id -ru
su -s /bin/bash l84a -c /tmp/l84/s.sh
```

```text
30033
30033
```

Effective UID 0 emas: kernel skriptda bitni e'tiborsiz qoldirdi. Yozishda bitning tushishi ham tekshirildi: setuid fayl egasi (oddiy foydalanuvchi) unga bir baytni qo'shdi:

```bash
chmod 4755 w.bin; ls -l w.bin; su -s /bin/bash l84a -c 'echo x >> /tmp/l84/w.bin'; ls -l w.bin
```

```text
-rwsr-xr-x 1 l84a root 0 Dec 15 17:50 w.bin
-rwxr-xr-x 1 l84a root 2 Dec 15 17:50 w.bin
```

`s` yo'qoldi. Shu mashinadagi setuid fayllar ro'yxati qisqa (`find /usr/bin /usr/sbin /bin -xdev -perm -4000 -type f`): `chfn`, `chsh`, `gpasswd`, `mount`, `newgrp`, `passwd`, `su`, `sudo`, `umount`, hammasi root egali va `-rwsr-xr-x`. Audit ro'yxatida ulardan boshqa narsa topilsa, sababini aniqlang.

Setgid katalogni ham real mashinada sinadik: `l84g` guruhli `sg` katalogi `2775`, oddiy `nsg` katalogi `0775`. Foydalanuvchi `l84a` (asosiy guruhi `l84a`, `umask 002`) ikkalasida fayl yaratdi:

```text
sg (2775):   -rw-rw-r-- 1 l84a l84g 0 x.txt      drwxrwsr-x 2 l84a l84g sub
nsg (0775):  -rw-rw-r-- 1 l84a l84a 0 x.txt
```

`sg` ichida guruh `l84g`, yangi `sub` katalogi `s` bitini ham oldi; oddiy katalogda guruh yaratuvchining asosiy guruhi. Faylning bitlari ikkala holatda bir xil, chunki ularni umask belgilaydi.

### Mashq: chmod ifodalarini hisoblash

`applyChmod(mode, expr)` ni yozing: `u+x`, `go-w`, `a=r`, `u=rwx,g=rx,o=`, `g+s`, `+t` kabi ifodalarni qo'llab, yangi sakkizlik rejimni hisoblaydi. Starter faqat bitta `x` holatini qiladi, qolganlarida testlar yiqiladi.

```os run
function applyChmod(mode: number, expr: string): number {
  // TODO: ifodani qismlarga bo'ling (vergul), har qism uchun kimga/amal/huquqlarni ajrating
  // va mos bitlarni yoqing, o'chiring yoki tenglang.
  let m = mode;
  for (const part of expr.split(",")) {
    const mt = part.match(/^([ugoa]*)\+([rwxst]*)$/);
    if (!mt) continue; // faqat "+" qo'llab-quvvatlanadi
    const who = mt[1] || "a";
    for (const c of mt[2]) {
      if (c === "x") m |= (who.includes("u") || who.includes("a") ? 0o100 : 0) | (who.includes("g") || who.includes("a") ? 0o010 : 0) | (who.includes("o") || who.includes("a") ? 0o001 : 0);
    }
  }
  return m & 0o7777;
}

console.log(applyChmod(0o644, "u+x").toString(8));
```

```os test
const o = (m: number, e: string) => applyChmod(m, e).toString(8);
check("u+x faqat egasiga ijro beradi", () => o(0o644, "u+x") === "744");
check("go-w guruh va boshqalardan yozishni oladi", () => o(0o666, "go-w") === "644");
check("a=r hamma bitlarni tenglaydi, maxsus bitlar qolmaydi", () => o(0o4755, "a=r") === "444");
check("u=rwx,g=rx,o= to'liq rejim beradi", () => o(0o777, "u=rwx,g=rx,o=") === "750");
check("g+s setgid, +t sticky; boshqa bitlar o'zgarmaydi", () => o(0o775, "g+s") === "2775" && o(0o777, "+t") === "1777");
check("o+s hech narsa qilmaydi, u-s esa setuid'ni oladi", () => o(0o4755, "o+s") === "4755" && o(0o4755, "u-s") === "755");
check("qismlar ketma-ket qo'llanadi: u+s,g-x", () => o(0o755, "u+s,g-x") === "4745");
```

## Qachon qo'llamaslik kerak

Keng tarqalgan noto'g'ri qarorlar:

- **`chmod 777` bilan "tuzatish".** Ruxsat muammosini bitlarni ochish bilan yopish xavfsizlikni yo'qotadi. Avval kim (UID, guruhlar) qaysi yo'lda to'xtayotganini aniqlang (83-dars), keyin guruh va setgid katalog qo'llang.
- **Setuid dastur yozish.** Yangi setuid-root dastur kiritish - katta xavf: har kirish ma'lumoti (argument, muhit o'zgaruvchisi, joriy katalog) hujum yuzasi. Ko'p holatda `sudo` qoidasi (87-dars) yoki capability (86-dars) yetarli.
- **Skriptga `u+s`.** Ishlamaydi (yuqorida ko'rdik), ishlaydi deb o'ylash esa yolg'on xavfsizlik tuyg'usini beradi.
- **umask'ni global o'zgartirish.** `/etc/profile` da `umask 002` hamma yangi fayllarni guruhga ochadi. Bunday qaror joyi aniq loyiha: servisning `UMask=` sozlamasi yoki setgid katalog.
- **Rejim bitlari yetmaydigan holatda ularni kengaytirish.** Bitta fayl uchun uch xil foydalanuvchiga uch xil huquq kerak bo'lsa, bitlar yetmaydi: ACL (85-dars) shu uchun.
- **Ruxsatlarni xotira kabi tasavvur qilish.** Fayl ochilgandan keyin (`fd`) ruxsat qayta tekshirilmaydi: `chmod 000` ochiq fd'ni yopmaydi.

## Production'da

Ruxsat xatosi (`EACCES`) uchun `namei -l /yo'l/fayl` har komponentning egasi va rejimini ko'rsatadi, `strace -f -e trace=openat,access -p <pid>` esa qaysi chaqiruv rad etilganini topadi (`ENOENT` va `EACCES` boshqa-boshqa muammo: birinchisida yo'l yo'q, ikkinchisida bor, lekin kirish yo'q). Servis uchun `UMask=` va fayllarni `Group=` bilan moslang; umumiy yuklash kataloglariga setgid va sticky qo'ying. Audit: `find / -xdev \( -perm -4000 -o -perm -2000 \) -type f` va `find / -xdev -type d -perm -0002 ! -perm -1000` (hammaga yoziladigan, lekin sticky bo'lmagan kataloglar). Konteynerda `docker run --security-opt no-new-privileges` setuid'ni bekor qiladi. Foydalanuvchi yuklagan fayllar uchun bo'limni `nosuid,nodev,noexec` bilan mount qiling (`findmnt -o TARGET,OPTIONS` bilan tekshiring).

## Xulosa

- Fayl rejimi 12 bitdan iborat: to'qqiz r/w/x biti (owner, group, other) va setuid, setgid, sticky; tekshiruvda egasi, guruh a'zosi, qolganlar tartibi bo'yicha faqat bitta toifa qo'llanadi.
- Katalogda `r` ro'yxatni o'qiydi, `x` nom bo'yicha kirishga ruxsat beradi, fayl o'chirish esa katalogdagi `w`+`x` ga bog'liq; yo'l bo'ylab har katalogda `x` kerak.
- umask yangi fayl rejimidan bitlarni o'chiradi (`0666 & ~umask`), hech qachon qo'shmaydi; jarayon atributi sifatida meros qoladi.
- setuid ELF dasturga fayl egasi huquqini beradi, skriptlarda kernel uni e'tiborsiz qoldiradi, yozish yoki chown bitni o'chiradi, `nosuid` mount esa butunlay bekor qiladi.
- setgid katalog yangi fayllarga katalog guruhini beradi (umumiy loyiha uchun), sticky bit esa umumiy yoziladigan katalogda begona faylni o'chirishni to'sadi (`/tmp`).
- `chmod 777` o'rniga: kim to'xtayotganini aniqlang, so'ng guruh, setgid katalog, sticky yoki ACL qo'llang.
