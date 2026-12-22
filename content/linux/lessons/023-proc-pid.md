---
n: 23
slug: proc-pid
title: "/proc/<pid>: jarayonni ichidan ko'rish"
summary: "/proc - kernel o'qilganda matn yasab beradigan virtual fayl tizimi; har jarayon uchun papka. Dars cmdline, environ, exe, cwd, fd, fdinfo, status, stat, maps va smaps_rollup nimani aytishini, ps va top aslida shu fayllarni o'qishini va ruxsat qoidalarini (ptrace tekshiruvi, hidepid) ko'rsatadi. Real mashinada o'chirilgan lekin ochiq log fayl topilib hajmi nolga tushiriladi, o'chirilgan ijro fayli /proc/PID/exe orqali tiklanadi, boshqa foydalanuvchi uchun environ yopiqligi tekshiriladi. Laboratoriyada real status, stat va maps namunalari parser'lar bilan o'qiladi va mashqda maps jami hajmi hisoblanadi."
duration: 55
sources:
  - id: man-proc
    note: "proc(5) va proc_pid_* sahifalari: cmdline, environ, exe, fd, fdinfo, comm, limits fayllari; hidepid mount opsiyasi"
  - id: man-proc-pid-status
    note: "status maydonlari: State, Threads, VmSize, VmRSS (RssAnon + RssFile + RssShmem), FDSize"
  - id: man-proc-pid-maps
    note: "maps ustunlari (manzil oralig'i, perms, offset, dev, inode, path) va [heap], [stack], [vdso] kabi maxsus nomlar"
  - id: k-proc
    note: "Kernel hujjati: procfs jarayon ma'lumotlarini va o'qiladigan interfeyslarini qanday ochishi"
quiz:
  - q: "`ls -l /proc/<pid>/status` faylning hajmini 0 bayt deb ko'rsatadi, lekin `cat` o'nlab qator chiqaradi. Nima uchun?"
    options:
      - "Fayl siqilgan holda saqlanadi, `ls` hajmini hisoblay olmaydi"
      - "`cat` diskdagi boshqa, to'liq nusxadan o'qiydi"
      - "Diskda saqlanmaydi: kernel matnni o'qish paytida yasab beradi"
      - "Fayl bo'sh, qatorlarni `cat` xotiradan o'zi qo'shadi"
    answer: 2
    explain: "procfs virtual fayl tizimi: ma'lumot kernel xotirasidagi strukturalardan (`task_struct` va boshqalar) o'qish paytida formatlanadi. Real tajribada `stat -c %s /proc/PID/status` 0 bayt berdi, `cat` esa to'liq matn chiqardi."
  - q: "`df` diskning 100% band ekanini ko'rsatadi, `du` esa kichik hajm beradi. Katta log fayl o'chirilgan, lekin jarayon uni ochiq ushlab turibdi. Joyni qanday bo'shatish mumkin?"
    options:
      - "`: > /proc/<pid>/fd/N` bilan ochiq (deleted) faylni nollash"
      - "Faylning avvalgi nomiga `rm -f` berib, inode'ni majburan o'chirtirish"
      - "`sync` buyrug'i bilan page cache'ni yozib, bo'sh bloklarni qaytarish"
      - "`mount -o remount` bilan `du` va `df` hisobini qaytadan moslashtirish"
    answer: 0
    explain: "Fayl nomi o'chirilgan bo'lsa ham, ochiq fd tufayli inode va bloklar band qoladi (65-dars). `/proc/PID/fd/N` shu ochiq faylga yo'l beradi: tajribada `: > /proc/PID/fd/3` hajmni 10485760 baytdan 0 ga tushirdi. Jarayonni qayta ishga tushirish ham yechadi, lekin servisni to'xtatadi."
  - q: "Node.js jarayoni ishga tushgandan keyin `process.env.X = 'yangi'` qiladi. `cat /proc/<pid>/environ` buni ko'rsatadimi?"
    options:
      - "Ha, kernel har o'qishda jarayonning joriy muhitini yig'ib ko'rsatadi"
      - "Ha, lekin faqat root o'qisa: unga kernel yangilangan qiymatlarni beradi"
      - "Ha, chunki Node `process.env` ni to'g'ridan-to'g'ri shu faylga yozadi"
      - "Yo'q: u `execve` paytidagi dastlabki muhitni ko'rsatadi"
    answer: 3
    explain: "man proc_pid_environ: fayl jarayon `execve` bilan ishga tushganda o'rnatilgan dastlabki muhitni saqlaydi; `putenv` yoki `environ` o'zgartirilsa, bu fayl o'zgarishni ko'rsatmaydi. Joriy qiymatni olish uchun jarayonning o'zidan so'rash kerak."
  - q: "Oddiy foydalanuvchi boshqa foydalanuvchining jarayoni uchun `cat /proc/<pid>/environ` qildi va `Permission denied` oldi, lekin `grep Name /proc/<pid>/status` ishladi. Nima uchun?"
    options:
      - "Bu kernel xatosi: `status` ham `environ` kabi egasidan boshqaga yopiq bo'lishi kerak"
      - "`environ` jarayon ishlab turganda qulflanadi, `status` esa qulflanmaydigan nusxa"
      - "`environ` ptrace ruxsat tekshiruvidan o'tadi, `status` esa odatda hammaga ochiq"
      - "`status` `hidepid` ta'siridan mustasno, `environ` ni esa aynan `hidepid` yopadi"
    answer: 2
    explain: "man proc_pid_environ va proc_pid_exe: ruxsat `PTRACE_MODE_READ_FSCREDS` tekshiruvi bilan belgilanadi. Real tajribada uid 65534 ostida `status` o'qildi (`Name: python3`), `environ` va `fd` rad etildi. `hidepid` mount opsiyasi esa butun `/proc/<pid>` ko'rinishini cheklashi mumkin."
  - q: "`/proc/<pid>/status` dagi `VmRSS` va `/proc/<pid>/stat` dagi `rss` maydonini solishtirganda nimaga e'tibor berish kerak?"
    options:
      - "Ikkalasi bir xil birlikda, chunki bitta kernel hisoblagichidan olinadi"
      - "`status` kB'da, `stat` esa sahifalar sonida (odatda 4 kB) beradi"
      - "`stat` baytlarda, `status` esa sahifalar sonida (odatda 4 kB) beradi"
      - "`status` MB'da, `stat` esa kB'da beradi, chunki `stat` aniqroq o'qiladi"
    answer: 1
    explain: "man proc: `rss` maydoni sahifalar soni. `status` odamga qulay matn va qiymatlari `kB`da. `os.proc.status` `kB` ni songa aylantiradi, `os.proc.stat` esa maydonni xomligicha beradi. Birlikni aralashtirish xotira hisobida 4 baravar xato beradi."
  - q: "`/proc/<pid>/maps` dagi `r-xp` perms va `/usr/bin/sleep` yo'lli qator nimani bildiradi?"
    options:
      - "Fayldan xaritalangan private, o'qiladigan va ijro etiladigan kod hududi"
      - "Fayldan xaritalangan, yozsa ham bo'ladigan va shared heap hududi"
      - "Jarayonning stack hududi: `p` belgisi uning protected ekanini bildiradi"
      - "Faylga bog'lanmagan anonim xotira: yo'l faqat egasini ko'rsatadi"
    answer: 0
    explain: "`r-x` o'qish va ijro, `p` private mapping (42-dars). Yo'lli `r-xp` qator ELF'ning kod segmenti (24-dars). Heap `[heap]`, stack `[stack]`, anonim hududlar esa yo'lsiz va odatda `rw-p`."
  - q: "Production'da `ps` va `top` jarayon ma'lumotini qayerdan oladi?"
    options:
      - "Maxsus kernel modulidan: u jarayonlar jadvalini tayyor holda beradi"
      - "`/proc/<pid>/` ichidagi `stat`, `status`, `cmdline` fayllaridan"
      - "Har bir jarayonga signal yuborib, holatini o'zidan so'rab yig'adi"
      - "systemd'ning jarayonlar ro'yxatidan D-Bus orqali so'rab oladi"
    answer: 1
    explain: "procps `ps` va `top` shu fayllarni o'qiydi: `stat` dagi state, ppid, vsize, rss; `cmdline` dagi argumentlar. Shu sabab `/proc` ni o'qish `ps`ning o'zini takrorlash demak, va jarayon ro'yxati o'qish paytida o'zgarib ketishi mumkin (race)."
task:
  title: "maps jami hajmlari"
  prompt: |
    `mapsSummary(text)` funksiyasini to'ldiring. U `/proc/<pid>/maps` matnini oladi va hajmlarni (kB) yig'adi:

    - `file` - yo'li `/` bilan boshlanadigan hududlar (fayl bilan bog'langan);
    - `anon` - yo'li bo'sh, `[heap]` yoki `[stack]` bo'lgan hududlar;
    - `special` - qolgan `[...]` hududlar (`[vdso]`, `[vvar]`, `[vsyscall]`);
    - `exec` - `perms` ichida `x` bor hududlar (yo'lidan qat'i nazar);
    - `writable` - `perms` ichida `w` bor hududlar.

    `os.proc.maps(text)` har qatorni `kB`, `perms` va `path` maydonlari bilan beradi. Bo'sh matn uchun hamma qiymat nol.
  lang: ts
  starter: |
    // /proc/<pid>/maps matnidan jami hajmlarni (kB) hisoblang:
    //   file    - yo'li "/" bilan boshlanadigan (fayl bilan bog'langan) hududlar
    //   anon    - yo'li bo'sh yoki [heap] / [stack] bo'lgan (anonim) hududlar
    //   special - boshqa [..] hududlar ([vdso], [vvar], [vsyscall] ...)
    //   exec    - perms'da "x" bor hududlar (path'dan qat'i nazar)
    //   writable - perms'da "w" bor hududlar
    function mapsSummary(text: string) {
      const out = { file: 0, anon: 0, special: 0, exec: 0, writable: 0 };
      // TODO 1: os.proc.maps(text) bilan qatorlarga ajrating (har qator: kB, perms, path)
      // TODO 2: har hududni path bo'yicha file / anon / special'ga qo'shing
      // TODO 3: perms'ga qarab exec va writable'ni ham yig'ing
      return out;
    }

    const s = mapsSummary(os.proc.samples.maps);
    console.log(s);
  solution: |
    // /proc/<pid>/maps matnidan jami hajmlarni (kB) hisoblang:
    //   file    - yo'li "/" bilan boshlanadigan (fayl bilan bog'langan) hududlar
    //   anon    - yo'li bo'sh yoki [heap] / [stack] bo'lgan (anonim) hududlar
    //   special - boshqa [..] hududlar ([vdso], [vvar], [vsyscall] ...)
    //   exec    - perms'da "x" bor hududlar (path'dan qat'i nazar)
    //   writable - perms'da "w" bor hududlar
    function mapsSummary(text: string) {
      const out = { file: 0, anon: 0, special: 0, exec: 0, writable: 0 };
      if (!text.trim()) return out;
      for (const m of os.proc.maps(text)) {
        if (m.path.startsWith("/")) out.file += m.kB;
        else if (m.path === "" || m.path === "[heap]" || m.path === "[stack]") out.anon += m.kB;
        else out.special += m.kB;
        if (m.perms.includes("x")) out.exec += m.kB;
        if (m.perms.includes("w")) out.writable += m.kB;
      }
      return out;
    }

    const s = mapsSummary(os.proc.samples.maps);
    console.log(s);
  solutionNotes: |
    - `os.proc.maps` har qatorni obyektga aylantiradi va `kB` ni o'zi hisoblaydi (oxiri minus boshi). Qo'lda hex ayirish shart emas.
    - Toifalash `path` bo'yicha: `/` bilan boshlansa fayl bilan bog'langan, `[heap]` va `[stack]` anonim (disk fayli yo'q), qolgan `[...]` kernel maxsus hududlari.
    - `exec` va `writable` alohida o'qlar: bitta hudud ham `file`, ham `exec` bo'lishi mumkin, shuning uchun yig'indilar bir-biriga teng emas.
    - Starter hamma qiymatni nol qoldiradi: faqat bo'sh matn testi o'tadi.
    - Real jarayonda bu hajmlar virtual (VmSize bilan bog'liq), RSS emas: hudud xaritalangan bo'lsa ham sahifalar hali yuklanmagan bo'lishi mumkin (36-37-darslar).
  checklist:
    - "`os.proc.maps` bilan qatorlar ajratiladi"
    - "Yo'l bo'yicha `file`, `anon`, `special` toifalari to'g'ri"
    - "`exec` va `writable` perms bo'yicha yig'iladi"
    - "Bo'sh matn uchun nollar qaytadi"
---

## Muammo

Ertalab monitoring signal beradi: diskning `/var` bo'limi 100% band. `du -sh /var/*` esa jami bir necha gigabayt ko'rsatadi, `df` bilan hisob mos kelmaydi. Kimdir katta log faylni `rm` bilan o'chirgan, lekin joy qaytmadi. Ikkinchi holat: Node.js servisi yarim soatda 3 GB xotira oldi va siz "u qaysi hududlarda xotira ushlayapti, qaysi fayllarni ochgan, qaysi muhit bilan ishga tushgan?" deb so'rayapsiz, jarayonga debugger ulamasdan, qayta ishga tushirmasdan.

Ikkala savolning javobi bitta joyda: `/proc/<pid>/`. U yerda har jarayon uchun papka bor va kernel o'sha jarayon haqida bilgan hamma narsani oddiy fayllar sifatida beradi. `ps`, `top`, `lsof` va `pidstat` shu fayllarni o'qib ishlaydi. Bu darsda papkaning asosiy fayllarini real jarayonda ko'ramiz, o'chirilgan lekin ochiq log faylni topib joyini bo'shatamiz, o'chirilgan ijro faylini tiklaymiz va `os.proc` parser'lari bilan haqiqiy `status`, `stat` va `maps` matnlarini kod bilan o'qiymiz.

## Asosiy g'oya

### /proc - o'qilganda yasaladigan fayllar

`/proc` - procfs, kernel'ning virtual fayl tizimi (71-dars). U diskda saqlanmaydi: har bir "fayl" kernel xotirasidagi strukturalardan (17-darsdagi `task_struct` va unga bog'liq obyektlar) o'qish paytida matnga formatlanadi. Shu sabab `stat` fayl hajmini 0 deb ko'rsatadi, `cat` esa to'liq matn chiqaradi (pastda real tajribada ko'ramiz). Faylni o'qish "hozirgi lahza surati": ikki alohida fayl ketma-ket o'qilsa, ular bir vaqtdagi holatni ko'rsatishi shart emas.

Har jarayonning papkasi PID bilan nomlanadi: `/proc/4360/`. `/proc/self` esa o'qiyotgan jarayonning o'zining papkasiga ishora qiluvchi simvolik havola (`/proc/thread-self` thread uchun). 21-darsda `/proc/<PID>/task/<TID>/` thread papkalarini ko'rdik; ularning ichida ko'p fayl asosiy papka bilan bir xil nomli.

### Asosiy fayllar

Papka mazmunini mavzu bo'yicha guruhlash qulay:

- **Kim va nima**: `cmdline` (ishga tushirilgan buyruq, argumentlar NUL bayt bilan ajratilgan), `comm` (qisqa nom, 15 belgigacha: 16 bayt NUL bilan, 17-dars), `exe` (ijro faylining yo'li, simvolik havola), `cwd` (joriy katalog), `environ` (dastlabki muhit o'zgaruvchilari, NUL bilan ajratilgan).
- **Resurslar**: `fd/` (har ochiq fd uchun simvolik havola), `fdinfo/` (fd ning offset, flags kabi holati), `limits` (resurs limitlari, 26-dars), `io` (o'qilgan va yozilgan baytlar).
- **Xotira**: `status` (odamga qulay maydonlar: `VmSize`, `VmRSS`), `maps` (virtual hududlar ro'yxati, 36-dars), `smaps` va `smaps_rollup` (har hudud uchun batafsil hisob, `Pss` ham), `statm`.
- **Holat va rejalashtirish**: `stat` (mashina o'qishi uchun bitta qator, ellikdan ortiq maydon), `wchan` (19-dars), `schedstat`.
- **Boshqa**: `task/` (thread'lar), `ns/` (namespace'lar, 92-dars), `cgroup` (95-dars), `mountinfo` va boshqalar.

Birlik farqiga e'tibor bering. `status` matnli va qiymatlari ko'pincha `kB`da. `stat` esa bo'sh joy bilan ajratilgan sonlar qatori: `rss` sahifalarda, `vsize` baytda, `utime` va `stime` soat tick'larida. `man proc` shu farqni hujjatlaydi. Parser yozganda `stat` da bitta tuzoq bor: ikkinchi maydon `comm` qavs ichida, unda bo'sh joy yoki qavs bo'lishi mumkin, shuning uchun bo'lish *oxirgi* `)` bo'yicha qilinadi (`os.proc.stat` aynan shunday ishlaydi).

### Ruxsatlar: kim nimani ko'ra oladi

`/proc/<pid>/status`, `stat` va `cmdline` odatda hamma o'qiy oladi. Nozik fayllar (`environ`, `fd/`, `exe`, `cwd`, `maps`) esa ptrace ruxsat tekshiruvi (`PTRACE_MODE_READ_FSCREDS`, `man proc_pid_environ`) orqali himoyalangan: bu jarayonga "qarash"ning o'ziga ruxsat kerak. Oddiy foydalanuvchi boshqa foydalanuvchining `environ` ini o'qiy olmaydi, root esa (capability'lar bilan) o'qiydi (83-86-darslar). Bundan tashqari `proc` ni mount qilishda `hidepid=n` opsiyasi bor (`man proc`): u foydalanuvchilarga boshqalarning `/proc/<pid>` papkasini ko'rishni yopishi mumkin. Bu mashinada `/proc` oddiy `rw,relatime` bilan mount qilingan, ya'ni hidepid yo'q.

## Chuqurroq: status, maps va stat'ni to'g'ri o'qish

### VmSize, VmRSS va Pss

`status` ichida ikki asosiy xotira qatori: `VmSize` - virtual xotira hajmi (xaritalangan hududlar, ishlatilishidan qat'i nazar) va `VmRSS` - hozir jismoniy xotirada turgan qism. `man proc_pid_status` aniqlaydi: `VmRSS` `RssAnon`, `RssFile` va `RssShmem` yig'indisi va bu qiymat "aniq emas". Ya'ni jarayon 3 GB `VmSize` ko'rsatsa ham, RSS 100 MB bo'lishi mumkin (36-37-darslar). Yana bir tuzoq: bir necha jarayon bir sahifani (masalan, libc kodi) ulashadi va RSS har birida to'liq sanaydi, shuning uchun jarayonlar RSS'ini qo'shish umumiy xotirani oshirib yuboradi. `smaps_rollup` dagi `Pss` ulashilgan sahifani ulashuvchilar soniga bo'lib sanaydi (49-dars), pastdagi real tajribada farqni ko'ramiz.

### maps ustunlari

`maps` ning har qatori bitta virtual hudud (VMA): `manzil-oralig'i perms offset dev inode yo'l`. `perms` to'rt belgi: `r`, `w`, `x` va `p` (private, ya'ni copy-on-write, 42-dars) yoki `s` (shared). Yo'l fayl bo'lsa, hudud shu fayldan xaritalangan (ELF kod, kutubxona, 24-25-darslar). Yo'l bo'sh bo'lsa, bu anonim xotira (heap, stack va `mmap(MAP_ANONYMOUS)`). `[heap]`, `[stack]`, `[vdso]`, `[vvar]`, `[vsyscall]` kernel qo'yadigan maxsus nomlar. Bir necha qator bir faylga tegishli bo'lishi odatiy: har segment (kod, faqat o'qish, yoziladigan ma'lumot) alohida VMA.

### cmdline, environ va comm: ularga ishonish chegarasi

`cmdline` jarayon "o'zi ko'rsatmoqchi bo'lgan" buyruq qatori: `man proc_pid_cmdline` bunday deb ataydi, chunki jarayon `argv` xotirasini o'zgartirishi mumkin va o'zgarish shu yerda ko'rinadi. `environ` esa faqat `execve` paytidagi dastlabki muhitni saqlaydi: dastur keyin `putenv` qilsa ham, bu fayl o'zgarmaydi. Ya'ni "joriy muhit" uchun bu fayl ishonchli emas, ammo "qanday muhit bilan ishga tushirilgan" degan savol uchun ajoyib. Zombie jarayonning `cmdline` fayli bo'sh bo'ladi (19-20-darslar).

### exe, fd va (deleted)

`exe` va `fd/*` simvolik havolalari ochiq fayl obyektining o'ziga ishora qiladi, shuning uchun yo'l nomi o'chirilsa ham ular ishlaydi. Yo'l o'chirilgan bo'lsa, havola oxiriga ` (deleted)` qo'shiladi (`man proc_pid_exe`). `fd/` dagi havolalar pipe va socket uchun `pipe:[inode]` yoki `socket:[inode]` shaklida bo'ladi, fayl uchun to'liq yo'l ko'rinishida. Fayl nomi `unlink` bilan o'chganda inode va bloklar hamma ochiq fd'lar yopilguncha band qoladi (65-dars). Bu "df va du mos kelmaydi" muammosining ildizi.

## Misol: /proc ni real jarayonda va modelda o'qish

### Real: cwd, exe, cmdline, fd va o'chirilgan fayl

Kichik Python dasturi (`/tmp/l23/l23-app.py`) 10 MiB fayl yozadi, uni `unlink` qiladi (fd ochiq qoladi), bitta tinglovchi socket ochadi va 60 soniya uxlaydi. U `L23_MODE=demo` muhit o'zgaruvchisi bilan ishga tushiriladi.

```python
import os, socket, time
log = open("/tmp/l23/l23.log", "wb")
log.write(b"x" * (10 * 1024 * 1024))
log.flush()
os.unlink("/tmp/l23/l23.log")          # fayl o'chirildi, lekin fd ochiq
srv = socket.socket()
srv.bind(("127.0.0.1", 0))
srv.listen()
time.sleep(60)
```

Keyingi skript PID ni topib, papkaning fayllarini o'qiydi, o'chirilgan faylning hajmini `fd` orqali nolga tushiradi (`: >` - truncate), keyin boshqa foydalanuvchi (uid 65534) sifatida o'qishga urinadi.

```bash
cat /tmp/l23/l23-demo.sh
bash /tmp/l23/l23-demo.sh
```

```text
cd /tmp/l23
L23_MODE=demo python3 l23-app.py </dev/null >/dev/null 2>&1 &
sleep 1
P=$(pgrep -n -f "l23-app.py")
echo "== cwd, exe"
for f in cwd exe; do echo "$f -> $(readlink /proc/$P/$f)"; done
echo "== cmdline, environ"
tr '\0' ' ' < /proc/$P/cmdline; echo
tr '\0' '\n' < /proc/$P/environ | grep L23
echo "== fd"
for f in /proc/$P/fd/*; do echo "${f##*/} -> $(readlink $f)"; done
echo "== fdinfo 3"
cat /proc/$P/fdinfo/3
echo "== o'chirilgan fayl hajmi (fd 3):"
stat -L -c '%s bayt' /proc/$P/fd/3
: > /proc/$P/fd/3
stat -L -c 'truncate dan keyin: %s bayt' /proc/$P/fd/3
echo "== status fayl hajmi:"
stat -c '%s bayt' /proc/$P/status
echo "== boshqa foydalanuvchi:"
setpriv --reuid=65534 --regid=65534 --clear-groups sh -c "grep -m1 '^Name' /proc/$P/status; cat /proc/$P/environ; ls /proc/$P/fd" 2>&1 | sed "s/$P/PID/"
kill $P
== cwd, exe
cwd -> /tmp/l23
exe -> /usr/local/bin/python3.13
== cmdline, environ
python3 l23-app.py 
L23_MODE=demo
== fd
0 -> /dev/null
1 -> /dev/null
2 -> /dev/null
3 -> /tmp/l23/l23.log (deleted)
4 -> socket:[381045]
== fdinfo 3
pos:	10485760
flags:	02100001
mnt_id:	28
ino:	853433
== o'chirilgan fayl hajmi (fd 3):
10485760 bayt
truncate dan keyin: 0 bayt
== status fayl hajmi:
0 bayt
== boshqa foydalanuvchi:
Name:	python3
cat: /proc/PID/environ: Permission denied
ls: cannot open directory '/proc/PID/fd': Permission denied
```

Qatorma-qator. `cwd` va `exe` havolalari: ijro fayli `python3.13` (komanda `python3` esa uning nomi). `cmdline` NUL bilan ajratilgan, biz uni `tr` bilan bo'sh joyga aylantirdik; `environ` dan `L23_MODE=demo` ni topdik. `fd/` da `0, 1, 2` `/dev/null` ga yo'naltirilgan, `3` esa `/tmp/l23/l23.log (deleted)`: fayl nomi yo'q, lekin ochiq. `4` socket va uning inode raqami. `fdinfo/3` dagi `pos: 10485760` ya'ni offset 10 MiB, `flags` sakkizlik ochilish bayroqlari (oxirgi raqam 1 yozish rejimi). `ino` fayl inode'i: `lsof` kabi vositalar shu yerdan o'qiydi.

Eng amaliy qismi: `stat -L` o'chirilgan fayl 10485760 bayt ushlab turganini ko'rsatdi, `: > /proc/PID/fd/3` esa uni jarayonni to'xtatmasdan nolga tushirdi: "df 100%, du kichik" holatida disk shunday bo'shatiladi. `/proc/PID/status` hajmi 0 bayt, lekin `cat` ni o'qigan edik: fayl o'qilganda yasaladi. Oxirgi qismda uid 65534 jarayonning `status` ini o'qidi (`Name: python3`), lekin `environ` va `fd/` uchun `Permission denied` oldi: ptrace tekshiruvi. Bu mashinada bu holatda `hidepid` kerak emas: ruxsat nozik fayllarning o'zida.

### Real: o'chirilgan ijro fayli, maps va Pss

Ikkinchi tajriba: `sleep` ni `/tmp` ga nusxalab ishga tushiramiz, so'ng nusxani o'chiramiz. Jarayon ishlashda davom etadi, ijro faylini esa `/proc/PID/exe` orqali tiklash mumkin.

```bash
cat /tmp/l23/l23-exe.sh
bash /tmp/l23/l23-exe.sh
```

```text
cd /tmp/l23
cp /usr/bin/sleep /tmp/l23/l23-sleep
/tmp/l23/l23-sleep 60 &
P=$!
sleep 0.5
rm /tmp/l23/l23-sleep
echo "exe -> $(readlink /proc/$P/exe)"
cp /proc/$P/exe /tmp/l23/l23-recovered
cmp /usr/bin/sleep /tmp/l23/l23-recovered && echo "tiklangan nusxa asl fayl bilan bir xil"
echo "== maps (boshi)"
head -6 /proc/$P/maps | awk '{print $1, $2, $6, $7}'
echo "== Rss va Pss"
grep -E "^(Rss|Pss|Shared_Clean|Private_Dirty):" /proc/$P/smaps_rollup
echo "== comm va cmdline"
cat /proc/$P/comm; tr '\0' ' ' < /proc/$P/cmdline; echo
kill $P
exe -> /tmp/l23/l23-sleep (deleted)
tiklangan nusxa asl fayl bilan bir xil
== maps (boshi)
55ecd8219000-55ecd821b000 r--p /tmp/l23/l23-sleep (deleted)
55ecd821b000-55ecd821f000 r-xp /tmp/l23/l23-sleep (deleted)
55ecd821f000-55ecd8220000 r--p /tmp/l23/l23-sleep (deleted)
55ecd8220000-55ecd8221000 r--p /tmp/l23/l23-sleep (deleted)
55ecd8221000-55ecd8222000 rw-p /tmp/l23/l23-sleep (deleted)
55ed17233000-55ed17254000 rw-p [heap] 
== Rss va Pss
Rss:                1764 kB
Pss:                 218 kB
Shared_Clean:       1624 kB
Private_Dirty:       140 kB
== comm va cmdline
l23-sleep
/tmp/l23/l23-sleep 60
```

`exe` havolasi `(deleted)` bilan tugadi, lekin `cp /proc/$P/exe` o'chirilgan faylning aynan nusxasini berdi (`cmp` jim). `maps` da ijro faylining beshta hududi (`r--p`, `r-xp`, ... `rw-p`: 24-darsdagi segmentlar) ham `(deleted)` bilan, undan keyin `[heap]`. `smaps_rollup` da `Rss` 1764 kB, `Pss` esa atigi 218 kB: `Shared_Clean` 1624 kB, ya'ni jarayonning RSS'ining katta qismi libc kabi boshqa jarayonlar bilan ulashiladigan fayl sahifalari va Pss ularni ulashuvchilarga bo'lib hisoblaydi. `Private_Dirty` 140 kB esa faqat shu jarayonga tegishli o'zgargan sahifalar. Oxirida `comm` (`l23-sleep`) va `cmdline` (yo'lli to'liq buyruq) farqi.

### Model: status, stat va maps'ni kod bilan o'qish

`os.proc` namespace'i `/proc` fayllarining matnini obyektga aylantiradi, `os.proc.samples` esa shu muhitda `sleep` jarayonidan olingan real matnlarni beradi. Kod `status` va `stat` dagi bir xil qiymatlarni birlik farqi bilan o'qiydi, `maps` ni yo'l bo'yicha guruhlaydi.

```os run
// Haqiqiy `sleep` jarayonidan olingan /proc/<pid>/status, stat va maps namunalarini o'qiymiz.
const st = os.proc.status(os.proc.samples.status);
const sx = os.proc.stat(os.proc.samples.stat);
console.log("status:", st.Name, "|", st.State, "| PPid", st.PPid, "| Threads", st.Threads, "| VmSize", st.VmSize, "kB | VmRSS", st.VmRSS, "kB");
console.log("stat:  ", sx.comm, "|", sx.state, "| ppid", sx.ppid, "| num_threads", sx.num_threads, "| vsize", sx.vsize, "bayt | rss", sx.rss, "sahifa");
console.log("vsize / 1024 =", Number(sx.vsize) / 1024, "kB (status'dagi VmSize bilan bir xil son)");
const maps = os.proc.maps(os.proc.samples.maps);
console.log("maps:", maps.length, "ta hudud (VMA)");
const groups = new Map<string, number>();
for (const m of maps) {
  const key = m.path || "(anonim)";
  groups.set(key, (groups.get(key) ?? 0) + m.kB);
}
os.table([...groups].map(([path, kB]) => ({ path, kB })).sort((a, b) => b.kB - a.kB));
```

```text
status: sleep | S (sleeping) | PPid 4359 | Threads 1 | VmSize 2724 kB | VmRSS 1744 kB
stat:   sleep | S | ppid 4359 | num_threads 1 | vsize 2789376 bayt | rss 377 sahifa
vsize / 1024 = 2724 kB (status'dagi VmSize bilan bir xil son)
maps: 24 ta hudud (VMA)
 path                                           | kB
------------------------------------------------+------
 /usr/lib/x86_64-linux-gnu/libc.so.6            | 2072
 /usr/lib/x86_64-linux-gnu/ld-linux-x86-64.so.2 | 232
 [stack]                                        | 148
 [heap]                                         | 132
 (anonim)                                       | 72
 /usr/bin/sleep                                 | 36
 [vvar]                                         | 16
 [vvar_vclock]                                  | 8
 [vdso]                                         | 8
 [vsyscall]                                     | 4
```

`status` va `stat` bir jarayonni (`sleep`, PID 4360, ota 4359) aytadi. `VmSize` 2724 kB, `stat` dagi `vsize` baytda: 2789376 / 1024 = 2724, bir xil qiymat boshqa birlikda. `rss` esa sahifalarda (377); `VmRSS` 1744 kB, bu namunada `status` va `stat` bir vaqtda olinmagan, shuning uchun ularni to'g'ridan-to'g'ri solishtirmang. `maps` 24 ta hududdan iborat, eng katta ulush libc'niki (2072 kB virtual), `sleep` dasturining o'zi esa 36 kB. Bu virtual hajmlar: ularning hammasi RAM'da emas. **Bu namuna**: bitta qisqa `sleep` jarayoni, real servislarda hududlar soni yuzlab bo'ladi.

### Model: fd jadvali

Kernel modelida `/proc/<pid>/fd` o'rnini `k.fds(pid)` egallaydi: u jarayonning ochiq fd'larini va ular nimaga ishora qilishini qaytaradi. Jarayon fayl ochadi, pipe yaratadi, `dup2` bilan nusxa oladi, keyin faylni o'chiradi:

```os run
// Model: /proc/<pid>/fd o'rniga k.fds(pid). Jarayon fayl ochadi, pipe yaratadi, dup2 qiladi, keyin faylni o'chiradi.
const k = new os.Kernel({ init: false, fs: new os.fs.FileSystem() });
k.spawn(function* (s: any) {
  const log = yield s.open("/app.log", "w");
  yield s.write(log, "salom\n");
  const [r, w] = yield s.pipe();
  yield s.dup2(w, 7);
  console.log("ochilgandan keyin:");
  os.table(k.fds(1));
  yield s.close(w);
  yield s.unlink("/app.log");              // nom o'chdi, fd ochiq qoldi
  console.log("close(w) va unlink'dan keyin:");
  os.table(k.fds(1));
  return 0;
}, { name: "app" });
k.run();
```

```text
ochilgandan keyin:
 fd | target     | mode | offset
----+------------+------+--------
 0  | /dev/pts/0 | rw   |
 1  | /dev/pts/0 | rw   |
 2  | /dev/pts/0 | rw   |
 3  | /app.log   | w    | 6
 4  | pipe:[1]   | r    |
 5  | pipe:[1]   | w    |
 7  | pipe:[1]   | w    |
close(w) va unlink'dan keyin:
 fd | target     | mode | offset
----+------------+------+--------
 0  | /dev/pts/0 | rw   |
 1  | /dev/pts/0 | rw   |
 2  | /dev/pts/0 | rw   |
 3  | /app.log   | w    | 6
 4  | pipe:[1]   | r    |
 7  | pipe:[1]   | w    |
```

fd 0-2 terminalga (model `/dev/pts/0` deydi), `3` - fayl (offset 6: oltita belgi yozildi), `4` va `5` - pipe'ning ikki uchi, `7` - `dup2(w, 7)` bilan `5` ning nusxasi (ikkalasi `pipe:[1]`, ya'ni bitta obyekt). `close(w)` fd 5 ni olib tashladi, `7` esa tirik: pipe yozuv uchi hali ochiq. **Model va real farq**: real Linux'da `unlink` dan keyin `fd/3` havolasi `/app.log (deleted)` bo'lib ko'rinadi (yuqoridagi tajriba), model esa fayl nomini o'zgartirmaydi, shuning uchun ikkinchi jadvalda `/app.log` o'sha holda qoladi.

### Mashq: maps jami hajmlari

`os.proc.maps` bilan `maps` matnini o'qib, jami hajmlarni toifalar bo'yicha yig'ing: fayl bilan bog'langan, anonim va maxsus hududlar, yana alohida ijro etiladigan va yoziladigan hududlar. Starter hamma qiymatni nol qoldiradi:

```os run
// /proc/<pid>/maps matnidan jami hajmlarni (kB) hisoblang:
//   file    - yo'li "/" bilan boshlanadigan (fayl bilan bog'langan) hududlar
//   anon    - yo'li bo'sh yoki [heap] / [stack] bo'lgan (anonim) hududlar
//   special - boshqa [..] hududlar ([vdso], [vvar], [vsyscall] ...)
//   exec    - perms'da "x" bor hududlar (path'dan qat'i nazar)
//   writable - perms'da "w" bor hududlar
function mapsSummary(text: string) {
  const out = { file: 0, anon: 0, special: 0, exec: 0, writable: 0 };
  // TODO 1: os.proc.maps(text) bilan qatorlarga ajrating (har qator: kB, perms, path)
  // TODO 2: har hududni path bo'yicha file / anon / special'ga qo'shing
  // TODO 3: perms'ga qarab exec va writable'ni ham yig'ing
  return out;
}

const s = mapsSummary(os.proc.samples.maps);
console.log(s);
```

```os test
const same = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b);
check("bo'sh matn - hamma nol", () => same(mapsSummary(""), { file: 0, anon: 0, special: 0, exec: 0, writable: 0 }));
check("bitta fayl hududi: file va exec", () => same(
  mapsSummary("00400000-00401000 r-xp 00000000 fe:00 12 /usr/bin/app\n"),
  { file: 4, anon: 0, special: 0, exec: 4, writable: 0 }));
check("heap, stack va yo'lsiz mmap anonim hisoblanadi, rw-p yoziladigan", () => same(
  mapsSummary("01000000-01021000 rw-p 00000000 00:00 0   [heap]\n7f0000000000-7f0000010000 rw-p 00000000 00:00 0\n7ffc00000000-7ffc00021000 rw-p 00000000 00:00 0   [stack]\n"),
  { file: 0, anon: 132 + 64 + 132, special: 0, exec: 0, writable: 132 + 64 + 132 }));
check("vdso, vvar va vsyscall special; vdso va vsyscall exec ham", () => same(
  mapsSummary("7f0000000000-7f0000004000 r--p 00000000 00:00 0   [vvar]\n7f0000004000-7f0000006000 r-xp 00000000 00:00 0   [vdso]\nffffffffff600000-ffffffffff601000 --xp 00000000 00:00 0   [vsyscall]\n"),
  { file: 0, anon: 0, special: 16 + 8 + 4, exec: 8 + 4, writable: 0 }));
check("haqiqiy sleep namunasi (boshqa kirish)", () => same(
  mapsSummary(os.proc.samples.maps), { file: 2340, anon: 352, special: 36, exec: 1772, writable: 372 }));
check("jami hajm hamma toifalar yig'indisiga teng", () => {
  const r = mapsSummary(os.proc.samples.maps);
  return r.file + r.anon + r.special === 2340 + 352 + 36;
});
```

## Qachon qo'llamaslik kerak

`/proc` jarayon ma'lumotining eng to'g'ri manbai, lekin har masalaga mos emas. Birinchidan, uning formati kernel versiyasi bilan o'zgaradi: `status` ga yangi maydonlar qo'shiladi, `stat` ning maydonlar soni oshadi. Skriptda "N-ustun" raqamiga tayanmang, maydon nomi bo'yicha o'qing yoki tayyor vositadan (`ps -o`, `pidstat`) foydalaning.

Ikkinchidan, `/proc` o'qish arzon emas va poyga bor. `smaps` har hudud uchun sahifalarni sanab chiqadi, shuning uchun katta jarayonda uni o'qish sezilarli vaqt oladi (o'zingizda `time cat /proc/<pid>/smaps > /dev/null` bilan o'lchab ko'ring). Jarayon ro'yxatini o'qish davomida jarayonlar tug'iladi va o'ladi: `ls /proc/*/fd | ...` kabi zanjir yarim yo'lda `No such file or directory` berishi normal. Sekundiga yuzlab marta sinab turuvchi monitoring uchun cgroup va eBPF'dan (95, 109-darslar) foydalaning.

Uchinchidan, `/proc/<pid>/environ` va `cmdline` ga ishonchli manba sifatida qarash xavfli: `environ` dastlabki holat, `cmdline` jarayon o'zgartirgan bo'lishi mumkin. Va nihoyat, konteyner ichida `/proc` konteyner PID namespace'ini ko'rsatadi (92-93-darslar): host jarayonlarini ko'rish uchun host'dan o'qing, konteynerning `/proc` i orqali emas.

## Production'da

- Disk to'lgan, lekin `du` kichik: o'chirilgan ochiq fayllarni toping: `ls -l /proc/*/fd 2>/dev/null | grep deleted` (yoki `lsof +L1`). Joyni bo'shatish uchun jarayonni qayta ishga tushiring yoki hajmni `: > /proc/<pid>/fd/<N>` bilan nolga tushiring. Servis log'ni ochiq ushlaydigan bo'lsa, logrotate'da `copytruncate` yoki servisga signal bilan faylni qayta ochirish (SIGHUP, 22-dars) ishlating.
- Qaysi jarayon qancha fd ushlaydi: `ls /proc/<pid>/fd | wc -l` va limit bilan solishtiring: `grep "open files" /proc/<pid>/limits` (26-dars). fd soni o'sib borsa, bu fd sizishi (leak).
- Xotira: avval `grep -E "VmSize|VmRSS|RssAnon|RssFile" /proc/<pid>/status`, so'ng `smaps_rollup` dagi `Pss` (49-dars). Jarayonlar RSS'ini qo'shib "umumiy xotira" hisoblamang.
- Ijro fayli almashtirildimi: `readlink /proc/<pid>/exe` oxirida `(deleted)` bo'lsa, jarayon eski binar'ni ishlatyapti (deploy'dan keyin qayta ishga tushirilmagan). Eski binar'ni `cp /proc/<pid>/exe` bilan saqlab, tahlil qilsa bo'ladi.
- Servis qanday sozlama bilan ishga tushgan: `tr '\0' '\n' < /proc/<pid>/environ` va `tr '\0' ' ' < /proc/<pid>/cmdline`. Maxfiy ma'lumot (parollar) `environ` da bo'lishi mumkin: bu fayl root'ga yoki egasiga ochiq ekanini bilib, jarayonlar va foydalanuvchilar ruxsatini shunga ko'ra cheklang (`hidepid` va 83-darslar).
- Konteynerda host'dan konteyner jarayonini ko'rish: host PID'ni toping (`docker inspect` yoki `ps`) va `/proc/<host_pid>/...` ni host'dan o'qing; ichkaridagi PID boshqa raqam, `NSpid` qatori ikkalasini ko'rsatadi (17-dars).

## Xulosa

- `/proc` - kernel o'qilganda matn yasaydigan virtual fayl tizimi: fayl hajmi 0, ma'lumot diskda emas, o'qish "hozirgi lahza surati".
- `/proc/<pid>/` ichida: `cmdline`, `comm`, `exe`, `cwd`, `environ` (kim va nima); `fd`, `fdinfo`, `limits`, `io` (resurslar); `status`, `maps`, `smaps_rollup` (xotira); `stat`, `wchan` (holat).
- `status` odamga qulay va `kB`da, `stat` mashinaga qulay (`rss` sahifada, `vsize` baytda); `stat` ni oxirgi `)` bo'yicha bo'lish kerak; `VmRSS = RssAnon + RssFile + RssShmem` va u ulashilgan sahifani to'liq sanaydi, `Pss` esa bo'lib hisoblaydi.
- `exe` va `fd/*` o'chirilgan faylga ham ishora qiladi (`(deleted)`): o'chirilgan ochiq logni `: > /proc/PID/fd/N` bilan bo'shatish va o'chirilgan binar'ni `cp /proc/PID/exe` bilan tiklash mumkin.
- `environ` faqat `execve` paytidagi muhit; nozik fayllar ptrace ruxsat tekshiruviga bog'liq va `hidepid` mount opsiyasi ko'rinishni cheklashi mumkin.
- `ps`, `top`, `lsof` shu fayllarni o'qiydi; o'qish poygali (jarayon yo'qolishi mumkin) va `maps`/`smaps` ni tez-tez o'qish qimmat.
