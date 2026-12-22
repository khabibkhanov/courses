---
n: 63
slug: inode-link
title: "Fayl, inode va directory entry; hard va symbolic link"
summary: "Unix'da fayl nomi faylning o'zi emas: nom directory entry'da turadi va inode raqamiga ko'rsatadi, metadata va ma'lumot bloklari esa inode'da. Hard link bitta inode'ga ikkinchi nom beradi, symbolic link esa yo'l matnini saqlaydigan alohida fayl. Darsda real ext4 tasvirida ls -li, stat va debugfs bilan inode raqami, link soni va tez symlink ko'rsatiladi, EXDEV va ELOOP xatolari strace bilan ushlanadi, laboratoriyada fayl tizimi modelida unlink, dangling symlink va releases/current deploy usuli sinaladi."
duration: 55
sources:
  - id: man-inode
    note: "struct stat maydonlari (st_ino, st_nlink, st_blocks), fayl turlari va mode bitlari"
  - id: man-link
    note: "link(2): hard link yaratish, EXDEV, EPERM, protected_hardlinks"
  - id: man-symlink7
    note: "symlink(7): symlink mazmuni, dangling link, ruxsatlar, system call'larning symlink'ga munosabati"
  - id: ostep
    note: "Files and Directories bobi: inode, directory, link va unlink"
quiz:
  - q: "`ls -li` ikkita nomni bir xil `13` inode bilan va link soni `2` ko'rsatdi: `data.log` va `data.hard`. `rm data.log` dan keyin nima bo'ladi?"
    options:
      - "`data.hard` bo'sh fayl bo'lib qoladi, chunki ma'lumot asl nomga bog'langan edi"
      - "`data.hard` ma'lumoti bilan qoladi, inode 13 ning link soni esa 1 ga tushadi"
      - "`data.hard` ham o'chadi, chunki bir inode'dagi nomlar birgalikda o'chiriladi"
      - "Inode 13 ning link soni 0 ga tushadi va u `lost+found` katalogiga ko'chiriladi"
    answer: 1
    explain: "`rm` faylni emas, directory entry'ni o'chiradi (`unlink`) va inode'dagi link sonini bittaga kamaytiradi. Inode va bloklar link soni 0 bo'lib, hech kim ochiq tutmagandagina bo'shatiladi. Asl nom bilan hard link orasida farq yo'q, ikkalasi teng huquqli. `lost+found` fsck topgan yetim inode'lar uchun."
  - q: "Node.js servisi yuklangan faylni `/tmp/upload.tmp` ga yozadi va `fs.rename('/tmp/upload.tmp', '/data/upload.bin')` qiladi. Konteynerda `/data` alohida volume. Natija `EXDEV: cross-device link not permitted`. Nega?"
    options:
      - "Volume'da joy yetmaydi: kernel to'lgan qurilmaga ko'chirishni `EXDEV` bilan rad etadi"
      - "`rename` manba va maqsad katalog egasi har xil bo'lganda `EXDEV` qaytaradi"
      - "Node.js `fs.rename` katalog almashtirishni bilmaydi, u bitta katalog ichida ishlaydi"
      - "`rename` inode'ni ko'chirmaydi: manba va maqsad bitta fayl tizimida bo'lishi shart"
    answer: 3
    explain: "`rename(2)` bitta directory entry'ni boshqa joyga o'tkazadi va inode o'zgarmaydi, shuning uchun manba va maqsad bir mount'da bo'lishi shart. Joy yetmasa `ENOSPC` bo'lardi, huquq bo'lmasa `EACCES`. Yechim: vaqtinchalik faylni maqsad katalogning o'zida yarating yoki `copyFile` + `unlink` qiling (atomiklik yo'qoladi)."
  - q: "`ls -l` da `current -> releases/41` ko'rinadi, lekin `cat current/server.js` `No such file or directory` beradi. `releases/41` mavjud. Nima bo'lishi mumkin?"
    options:
      - "Nisbiy target symlink turgan katalogdan hisoblanadi, u yerda `releases/41` yo'q"
      - "Symlink ruxsatlari `0777` dan toraytirilgan, shuning uchun uni kuzatib bo'lmaydi"
      - "`releases/41` qayta yaratilgan: symlink eski inode raqamiga bog'lanib qolgan"
      - "`cat` symlink'ni kuzatmaydi, uni ochish uchun avval `readlink` qilish shart bo'ladi"
    answer: 0
    explain: "Symlink faqat yo'l matnini saqlaydi va nisbiy matn symlink turgan katalogdan boshlab hal qilinadi, ishlayotgan jarayonning cwd'sidan emas. Fayl boshqa katalogga ko'chirilsa, matn boshqa joyga ko'rsatadi (dangling). Linux'da symlink ruxsatlari doim `0777` va ular tekshirilmaydi. `cat` (`open`) symlink'ni kuzatadi."
  - q: "`stat` katalog uchun `Links: 5` ko'rsatdi. Ext4'da bu katalog ichida nechta bevosita pastki katalog bor?"
    options:
      - "5"
      - "4"
      - "3"
      - "Aytib bo'lmaydi: katalogda link soni fayllarga ham bog'liq"
    answer: 2
    explain: "Katalog 2 ta havolaga ega bo'ladi: ota katalogdagi nomi va o'zining `.` yozuvi. Har pastki katalog o'zining `..` yozuvi bilan yana bittadan qo'shadi. Oddiy fayllar katalog link soniga qo'shilmaydi. Shuning uchun 5 = 2 + 3. Bu darsdagi real chiqishda `.` (bitta pastki katalog bilan) `Links: 3` edi."
  - q: "Deploy skripti `ln -s releases/42 current` ni `rm current` dan keyin ishga tushiradi. Ikkinchi variant: yangi symlink'ni `current.tmp` nomi bilan yaratib, `mv -T current.tmp current`. Farqi nima?"
    options:
      - "Farqi yo'q: ikkala variant ham kernel'da bir xil system call ketma-ketligini beradi"
      - "Birinchisi xavfsizroq: eski symlink avval o'chgani uchun chalkash holat bo'lmaydi"
      - "`rm` va `ln` orasida `current` yo'q bo'ladi, `rename` esa atomik almashtiradi"
      - "`mv -T` symlink ko'rsatgan butun katalogni nusxalab ko'chiradi, shuning uchun sekin"
    answer: 2
    explain: "Ikki qadamli usulda `current` yo'q bo'lgan oyna bor. `rename(2)` maqsad nomni atomik almashtiradi: kuzatuvchi eski yoki yangi symlink'ni ko'radi, hech qachon bo'sh joyni emas. Bu darsda `ln -sfn` ham ichida shunday ishlashi strace bilan ko'rsatildi. `mv -T` bir fayl tizimida nusxa ko'chirmaydi."
  - q: "`stat -c '%n %s %b'` ikki symlink uchun: `a 8 0` va `b 100 8`. Ext4'da nega birinchisi 0 blok oladi?"
    options:
      - "`a` ning target'i mavjud emas (dangling), shuning uchun unga blok ajratilmagan"
      - "`%b` symlink uchun blok sanamaydi, `b` dagi 8 esa target faylning bloklari"
      - "Qisqa (60 baytdan kam) target inode ichida saqlanadi, uzuni esa data blokda"
      - "`a` aslida hard link bo'lib, bloklari asl faylning hisobiga yozilgan bo'ladi"
    answer: 2
    explain: "Ext4 qisqa symlink target'ni inode'ning 60 baytlik `i_block` maydoniga joylaydi (fast symlink), blok ajratmaydi. 100 baytli target sig'maydi va 1 ta 4096 baytlik blok (`st_blocks` 512 baytlik birlikda 8) oladi. Dangling bo'lish blok soniga ta'sir qilmaydi, `%b` esa uzun symlink uchun 0 emas (8)."
task:
  title: "Hard link guruhlari va dangling symlink'lar"
  prompt: |
    `inspect(fs, dir)` funksiyasini yozing. U `dir` katalogining bevosita ichidagi yozuvlarni ko'rib chiqadi (pastki kataloglarga kirmaydi) va qaytaradi:

    - `groups`: bir xil inode'ga ega bo'lgan oddiy fayl nomlari guruhlari. Faqat ikki va undan ko'p nomli guruhlar kiradi. Har guruh ichida nomlar alifbo tartibida, guruhlar esa birinchi nomi bo'yicha alifbo tartibida.
    - `dangling`: ko'rsatgan nishoni mavjud bo'lmagan symlink nomlari, alifbo tartibida.

    Symlink va kataloglar `groups` ga kirmaydi. Boshqa katalogdagi hard link nomlari hisobga olinmaydi: guruhda faqat `dir` ichidagi nomlar bo'ladi. `.` va `..` e'tiborga olinmaydi. Natija `fs.lstat`, `fs.stat` va `fs.ls` bilan olinadi. Nishon mavjud emasligini faqat `ENOENT` kodi bildiradi, boshqa xatolarni qayta tashlang.
  lang: ts
  starter: |
    type Report = { groups: string[][]; dangling: string[] };

    function inspect(fs: InstanceType<typeof os.fs.FileSystem>, dir: string): Report {
      const groups: string[][] = [];
      const dangling: string[] = [];
      for (const e of fs.ls(dir)) {
        if (e.name === "." || e.name === "..") continue;
        const path = dir.replace(/\/$/, "") + "/" + e.name;
        // TODO: fs.lstat(path) bilan turini aniqlang.
        // Oddiy fayllarni inode raqami bo'yicha guruhlang, symlink nishonini fs.stat bilan tekshiring.
      }
      return { groups, dangling };
    }

    const fs = new os.fs.FileSystem();
    fs.mkdir("/d");
    fs.writeFile("/d/a.log", "x");
    fs.link("/d/a.log", "/d/b.log");
    fs.writeFile("/d/c.log", "y");
    fs.symlink("a.log", "/d/ok");
    fs.symlink("yoq.log", "/d/sinq");
    console.log(inspect(fs, "/d"));
  solution: |
    type Report = { groups: string[][]; dangling: string[] };

    function inspect(fs: InstanceType<typeof os.fs.FileSystem>, dir: string): Report {
      const byInode = new Map<number, string[]>();
      const dangling: string[] = [];
      for (const e of fs.ls(dir)) {
        if (e.name === "." || e.name === "..") continue;
        const path = dir.replace(/\/$/, "") + "/" + e.name;
        const st = fs.lstat(path);
        if (st.type === "symlink") {
          try {
            fs.stat(path);
          } catch (err) {
            if (err instanceof os.fs.FsError && err.code === "ENOENT") dangling.push(e.name);
            else throw err;
          }
        } else if (st.type === "file") {
          byInode.set(st.ino, [...(byInode.get(st.ino) ?? []), e.name]);
        }
      }
      const groups = [...byInode.values()].filter((g) => g.length > 1).map((g) => g.sort()).sort((a, b) => (a[0] < b[0] ? -1 : 1));
      return { groups, dangling: dangling.sort() };
    }

    const fs = new os.fs.FileSystem();
    fs.mkdir("/d");
    fs.writeFile("/d/a.log", "x");
    fs.link("/d/a.log", "/d/b.log");
    fs.writeFile("/d/c.log", "y");
    fs.symlink("a.log", "/d/ok");
    fs.symlink("yoq.log", "/d/sinq");
    console.log(inspect(fs, "/d"));
  solutionNotes: |
    - `ls` faqat nom va inode raqamini beradi, tur uchun `lstat` kerak: `stat` symlink'ni kuzatib, nishonning turini qaytarar edi.
    - Hard link guruhi uchun asosiy kalit `ino`: bir fayl tizimida bir xil inode raqami bir xil fayl degani. Link soni (`nlink`) bu yerda yetarli emas, chunki u boshqa katalogdagi nomlarni ham sanaydi.
    - Dangling symlink'ni aniqlash uchun nishonni kuzatadigan `stat` chaqiriladi va faqat `ENOENT` dangling hisoblanadi. `EACCES` kabi xatolar boshqa muammo, ularni yutib yubormang.
    - Tartiblash natijani deterministik qiladi: `ls` tartibi yaratilish tartibiga bog'liq bo'lishi mumkin.
  checklist:
    - "Turi `lstat` bilan aniqlanadi, `stat` bilan emas"
    - "Oddiy fayllar `ino` bo'yicha guruhlanadi, bitta nomli guruhlar tushiriladi"
    - "Symlink'lar va kataloglar `groups` ga kirmaydi"
    - "Dangling faqat `ENOENT` bo'yicha aniqlanadi"
    - "Nomlar va guruhlar alifbo tartibida"
---

## Muammo

Bir kuni production serverda `ls -l` chiqishida fayl yonida `2` raqami turadi, siz esa faylni bitta nom bilan yaratgan eding. Yana bir holat: Node.js servisi yuklangan faylni `/tmp` da yozib, `fs.rename` bilan volume'dagi katalogga o'tkazmoqchi bo'ladi va `EXDEV: cross-device link not permitted` xatosi oladi, garchi ikkala yo'l ham bitta serverda va huquqlar joyida. Uchinchi holat: deploy skripti `current -> releases/42` symlink'ini almashtirayotganda bir necha so'rov `ENOENT` oladi. To'rtinchisi: `cat` fayl yo'q deydi, `ls -l` esa o'sha nomni ko'rsatib turibdi.

To'rt holat ham bir savolga qaytadi: fayl nomi aslida nima va faylning o'zi qayerda turadi? Agar "fayl = nom + ichidagi baytlar" deb o'ylasangiz, `rm` nima uchun diskni bo'shatmasligi, ikki nom nega bir fayl bo'lishi va symlink hard link'dan nimasi bilan farq qilishi tushunarsiz qoladi. Bu darsda Unix fayl tizimining eng pastki qatlamini ko'ramiz: inode, directory entry va ikki xil link.

## Asosiy g'oya

### Inode va directory entry

Unix fayl tizimi faylni ikki qismga ajratadi.

- **inode** (index node) - faylning o'zi: turi (oddiy fayl, katalog, symlink, FIFO, qurilma), ruxsat bitlari, egasi (uid, gid), hajmi, vaqt tamg'alari, **link soni** va ma'lumot bloklarining qayerda ekanligi. Inode fayl tizimi ichida raqam bilan aniqlanadi. Inode ichida fayl nomi **yo'q**.
- **directory entry** (dentry bilan adashtirmang, u kernel'dagi kesh obyekti, 64-darsda) - katalog ichidagi `nom -> inode raqami` juftligi. Katalog ham oddiy fayl: uning inode'i bor va ma'lumoti shu juftliklar ro'yxati.

Shuning uchun `/srv/data.log` yo'lini ochganda kernel `/` katalogidan boshlaydi, `srv` nomini qidirib inode raqamini topadi, o'sha inode'ni (katalog) o'qib, ichidan `data.log` nomini qidiradi va oxirgi inode'ga yetadi. Yo'l - inode'larga olib boradigan nomlar zanjiri. Nomning o'zi faylni ta'riflamaydi.

Bu loyiha bir nechta natijaga olib keladi. Faylni qayta nomlash (`rename`) faqat katalog yozuvini o'zgartiradi, ma'lumot va inode joyida qoladi, shuning uchun 100 GB fayl ham bir zumda "ko'chadi". Faylga ruxsat inode'da turadi, nomda emas. Bitta inode'ga bir nechta nom ko'rsatishi mumkin. Va nihoyat, "faylni o'chirish" degan bitta amal yo'q: nomni o'chirish bor, inode'ni bo'shatish bor, ular alohida.

### Hard link

**Hard link** - mavjud inode'ga yana bitta directory entry. `link(2)` system call'i (`ln` buyrug'i) yangi nom qo'shadi va inode'dagi **link soni** (`st_nlink`) bittaga oshadi. Asl nom bilan yangi nom orasida hech qanday farq yo'q: qaysi biri "birinchi" ekanini fayl tizimi saqlamaydi. Ikkalasi orqali ochilgan fayl bitta, bitta ma'lumot, bitta ruxsat, bitta `mtime`.

`unlink(2)` (`rm`) nomni o'chiradi va link sonini kamaytiradi. Inode va uning bloklari quyidagi ikki shart birga bajarilgandagina bo'shatiladi: link soni 0 ga tushgan va hech bir jarayon faylni ochiq tutmayotgan. Ikkinchi shart muhim: ochiq fayl o'chirilsa ham joy band qolaveradi (75-darsda "disk to'lgan, lekin `du` kam" holati). 65-darsda ochiq fayl nima ekanini ko'ramiz.

Hard link'ning ikki cheklovi bor (symlink(7) bo'yicha):

- **Faqat bitta fayl tizimi ichida.** Inode raqami faqat o'z fayl tizimida noyob. `/dev/vda` dagi 13-inode bilan loop qurilmadagi 13-inode bir-biriga aloqasiz. Shuning uchun ikki mount orasida `link` va `rename` `EXDEV` bilan tugaydi.
- **Katalogga hard link yo'q.** Katalogga qo'shimcha nom berilsa, daraxtda halqa paydo bo'lishi mumkin va `find`, `du`, `fsck` kabi daraxt aylanuvchi dasturlar cheksiz aylanardi. Kernel katalog uchun `link`ni rad etadi (`EPERM`). Kataloglarning o'z havolalari (`.` va `..`) fayl tizimining o'zi boshqaradigan istisno.

Qo'shimcha: `fs.protected_hardlinks` sysctl'i yoqilgan bo'lsa, oddiy foydalanuvchi faqat o'ziga tegishli yoki o'qish va yozish huquqi bor faylga hard link yarata oladi. Bu `/tmp` kabi umumiy kataloglardagi TOCTOU hujumlarini yopadi. Bu muhitda `fs.protected_hardlinks = 1`, `fs.protected_symlinks = 0`.

### Symbolic link

**Symbolic link** (symlink) - o'z inode'iga ega maxsus fayl, uning "ma'lumoti" boshqa fayl yo'lining matni. Kernel yo'lni hal qilayotganda symlink'ga duch kelsa, matnni o'qib, yo'lni shu matn bo'yicha davom ettiradi. Natijalar:

- Symlink katalogga ham, boshqa fayl tizimidagi faylga ham ko'rsata oladi: u inode raqamini emas, matnni saqlaydi.
- Nishon mavjud bo'lishi shart emas. Mavjud bo'lmagan nishonga ko'rsatadigan symlink **dangling link** deyiladi. `ls -l` uni ko'rsatadi, `cat` esa `ENOENT` beradi.
- Nisbiy matn (`releases/41`) jarayonning joriy katalogiga emas, symlink turgan katalogga nisbatan hal qilinadi.
- Symlink'ning o'z ruxsatlari Linux'da ishlatilmaydi va doim `0777`. Ruxsat nishonning inode'idan olinadi. Symlink egasi faqat sticky katalogda o'chirish va `fs.protected_symlinks` uchun ahamiyatli.
- Symlink'lar zanjiri va halqa bo'lishi mumkin. Kernel bitta yo'lni hal qilishda ko'pi bilan 40 ta symlink'ni kuzatadi, undan oshsa `ELOOP` ("Too many levels of symbolic links") qaytaradi (`path_resolution(7)`).

Qaysi system call symlink'ni kuzatadi, qaysi biri o'zini ko'radi? `open`, `stat`, `chmod` kuzatadi. `lstat`, `readlink`, `unlink`, `rename`, `lchown` esa symlink'ning o'zi bilan ishlaydi. `ls -l` shuning uchun symlink'ni `lstat` bilan ko'radi va `->` dan keyin `readlink` natijasini yozadi.

## Chuqurroq: stat, link soni va ext4 tafsilotlari

`stat(2)` inode metadata'sini `struct stat` ga to'ldiradi (inode(7)). Dars uchun muhim maydonlar:

| Maydon | Ma'no |
|---|---|
| `st_dev` + `st_ino` | Faylning global identifikatori: ikki yo'l bir fayl bo'lishi uchun ikkalasi teng bo'lishi kerak |
| `st_mode` | Yuqori bitlar turi (`S_IFREG`, `S_IFDIR`, `S_IFLNK` ...), pastki 12 bit ruxsat va setuid/setgid/sticky |
| `st_nlink` | Hard link soni |
| `st_size` | Oddiy fayl uchun bayt hajmi, symlink uchun nishon matnining uzunligi |
| `st_blocks` | Ajratilgan 512 baytlik birliklar soni (blok hajmidan qat'i nazar) |
| `st_blksize` | Samarali I/O uchun tavsiya etilgan blok hajmi |

`st_size` va `st_blocks` bir-biriga bog'liq emas: 14 baytli fayl bitta 4096 baytlik blokni egallaydi (`st_blocks = 8`), sparse fayl esa hajmi katta, bloki kam bo'lishi mumkin.

Katalogning link soni oddiy fayldan farq qiladi. Katalogda ikki doimiy havola bor: ota katalogdagi nomi va o'zining ichidagi `.` yozuvi. Har pastki katalog ichidagi `..` yozuvi orqali yana bitta qo'shadi. Shu sababli `Links: N` katalogda "N - 2 ta pastki katalog" degani. Ext4 hujjatiga ko'ra link soni maydoni (`i_links_count`, 16 bit) 65 000 dan oshmaydi: bitta katalogda 64 998 dan ko'p pastki katalog bo'lmaydi, `dir_nlink` xususiyati yoqilgan bo'lsa maydon 1 ga o'rnatilib, "soni noma'lum" deb belgilanadi. Katalogga hard link yo'qligi tufayli oddiy `find` bu sonni bilib, pastki katalog qolmaganda qidirishni to'xtata oladi (eski optimizatsiya).

Symlink saqlash usuli ext4'da nishon uzunligiga bog'liq. Ext4 hujjati ifork bo'limida aytadi: target 60 baytdan qisqa bo'lsa, u inode ichidagi `i_block` maydonida saqlanadi (**fast symlink**), data blok ajratilmaydi. Uzunroq bo'lsa, oddiy fayl kabi blok (yoki extent) oladi. Pastdagi real tajribada bu ko'rinadi.

Directory entry ichida nom 255 baytgacha (`NAME_MAX`), butun yo'l esa `PATH_MAX` = 4096 gacha bo'lishi mumkin. Katalog yozuvida nomdan tashqari inode raqami va fayl turi (`d_type`) ham bor: shuning uchun `ls` `-F` yoki rang bilan turni ko'rsatganda har fayl uchun `stat` chaqirmaydi.

## Misol: link'lar va yo'l hal qilish

### Real ext4: ls -li, stat va debugfs

Real ext4 tasvirini yaratamiz va ichida bitta fayl, unga hard link va symlink qilamiz:

```bash
truncate -s 16M /tmp/l63.img && mkfs.ext4 -q -F /tmp/l63.img
mkdir -p /tmp/l63mnt && mount -o loop /tmp/l63.img /tmp/l63mnt
cd /tmp/l63mnt && mkdir srv && cd srv
printf 'telemetriya 1\n' > data.log
ln data.log data.hard
ln -s data.log data.sym
ls -li
```

```text
total 8
13 -rw-r--r-- 2 root root 14 Dec 15 17:45 data.hard
13 -rw-r--r-- 2 root root 14 Dec 15 17:45 data.log
14 lrwxrwxrwx 1 root root  8 Dec 15 17:45 data.sym -> data.log
```

`data.log` va `data.hard` uchun inode raqami bir xil (`13`) va link soni `2`. Symlink alohida inode (`14`), link soni 1, hajmi 8: `data.log` matnining uzunligi. Endi asl nomni o'chiramiz:

```bash
rm data.log
ls -li
cat data.hard
cat data.sym
```

```text
total 4
13 -rw-r--r-- 1 root root 14 Dec 15 17:45 data.hard
14 lrwxrwxrwx 1 root root  8 Dec 15 17:45 data.sym -> data.log
telemetriya 1
cat: data.sym: No such file or directory
```

`data.hard` ishlashda davom etadi, link soni 1. `data.sym` esa dangling bo'lib qoldi: u hali ham `data.log` matnini saqlaydi, lekin bunday nom yo'q. `cat` xatosi `data.sym` haqida, `data.log` haqida emas, buni e'tibor bilan o'qing. Katalog yozuvlarini diskdagi holatida `debugfs` bilan ko'ramiz:

```bash
debugfs -R 'ls -l /srv' /tmp/l63.img
```

```text
     12   40755 (2)      0      0    4096 15-Dec-2026 17:45 .
      2   40755 (2)      0      0    4096 15-Dec-2026 17:45 ..
     15  120777 (7)      0      0      12 15-Dec-2026 17:45 dangling
     13  100644 (1)      0      0      14 15-Dec-2026 17:45 data.hard
     14  120777 (7)      0      0       8 15-Dec-2026 17:45 data.sym
     16   40755 (2)      0      0    4096 15-Dec-2026 17:45 sub
     17  120777 (7)      0      0       9 15-Dec-2026 17:45 sym2
```

Bu katalog fayli ichidagi haqiqiy yozuvlar: inode raqami, mode (`100644` oddiy fayl, `120777` symlink, `40755` katalog), `(1)`, `(7)`, `(2)` esa yozuvdagi fayl turi kodi (`d_type`), keyin hajm va nom. `.` yozuvi 12-inode'ga (katalogning o'ziga), `..` yozuvi 2-inode'ga (ildiz) ko'rsatadi. 2 - ext4'da ildiz katalogning doimiy inode raqami. Bu qatorlar `dangling`, `sub` va `sym2` bilan ham to'ldirilgan, ularni keyingi tajribalarda yaratdik. Link sonini katalog uchun tekshiramiz:

```bash
stat -c '%i %h %n' . sub
```

```text
12 3 .
16 2 sub
```

`srv` katalogida bitta pastki katalog (`sub`) bor, link soni 3 = 2 + 1. `sub` bo'sh, link soni 2. Endi fast symlink va uzun symlink:

```bash
python3 -c "import os; os.symlink('x'*100, '/tmp/l63mnt/srv/longsym')"
stat -c '%n: size=%s blocks=%b' data.sym longsym
```

```text
data.sym: size=8 blocks=0
longsym: size=100 blocks=8
```

Sakkiz belgili nishon inode ichida saqlangan (blok 0), yuz belgilisi uchun 4096 baytlik blok ajratilgan (512 baytlik 8 ta birlik). Bu `debugfs -R 'stat <14>'` da `Fast link dest: "data.log"` ko'rinishida ham chiqadi.

Endi cheklovlar. Katalogga hard link va fayl tizimlari orasida link:

```bash
ln sub subhard
ln data.hard /tmp/l63x
```

```text
ln: sub: hard link not allowed for directory
ln: failed to create hard link '/tmp/l63x' => 'data.hard': Invalid cross-device link
```

Symlink halqasi `ELOOP` beradi:

```bash
ln -s loopb loopa; ln -s loopa loopb
cat loopa
```

```text
cat: loopa: Too many levels of symbolic links
```

Nihoyat, `mv` ikki fayl tizimi orasida nima qilishini `strace` bilan ko'ramiz (`/tmp` asosiy diskda, `/tmp/l63mnt` loop qurilmada):

```bash
strace -e trace=renameat2,openat,unlinkat mv /tmp/l63a.txt /tmp/l63mnt/srv/moved.txt
```

```text
renameat2(AT_FDCWD, "/tmp/l63a.txt", AT_FDCWD, "/tmp/l63mnt/srv/moved.txt", RENAME_NOREPLACE) = -1 EXDEV (Invalid cross-device link)
...
openat(AT_FDCWD, "/tmp/l63a.txt", O_RDONLY|O_NOFOLLOW) = 3
openat(AT_FDCWD, "/tmp/l63mnt/srv/moved.txt", O_WRONLY|O_CREAT|O_EXCL, 0600) = 4
unlinkat(AT_FDCWD, "/tmp/l63a.txt", 0) = 0
```

(`...` o'rnida `ENOENT` bilan tugagan ikki tekshiruv chaqiruvi tushirildi.) `mv` avval `rename` ni sinaydi, `EXDEV` oladi va tushunadi: bu ikki fayl tizimi. Shundan keyin `mv` yangi fayl yaratib ma'lumotni ko'chiradi va eskisini `unlink` qiladi. Bu endi atomik emas va katta faylda sekin. Node.js `fs.rename` bunday zaxira yo'lni qilmaydi: `EXDEV` xatosini to'g'ridan-to'g'ri ilovaga qaytaradi, shuning uchun ilova o'zi `copyFile` + `unlink` ga o'tishi kerak.

### Laboratoriya: link soni va unlink

Fayl tizimi modelida shu tajribani takrorlaymiz. `lsl` `ls -li` ning model varianti:

```os run
const fs = new os.fs.FileSystem();
fs.mkdir("/srv");
fs.writeFile("/srv/data.log", "telemetriya 1\n");
fs.link("/srv/data.log", "/srv/data.hard");
fs.symlink("data.log", "/srv/data.sym");
fs.lsl("/srv");
console.log("nlink:", fs.stat("/srv/data.log").nlink);
fs.unlink("/srv/data.log");
console.log("unlink'dan keyin:");
fs.lsl("/srv");
console.log("hard orqali o'qish:", JSON.stringify(fs.readFile("/srv/data.hard")));
try { fs.readFile("/srv/data.sym"); } catch (e) { console.log("sym orqali:", (e as Error).message); }
try { fs.link("/srv", "/srv2"); } catch (e) { console.log("katalogga link:", (e as Error).message); }
console.log(fs.df());
```

```text
 inode | perms      | links | uid | gid | size | name
-------+------------+-------+-----+-----+------+----------------------
 4     | -rw-r--r-- | 2     | 0   | 0   | 14   | data.log
 4     | -rw-r--r-- | 2     | 0   | 0   | 14   | data.hard
 5     | lrwxrwxrwx | 1     | 0   | 0   | 8    | data.sym -> data.log
nlink: 2
unlink'dan keyin:
 inode | perms      | links | uid | gid | size | name
-------+------------+-------+-----+-----+------+----------------------
 4     | -rw-r--r-- | 1     | 0   | 0   | 14   | data.hard
 5     | lrwxrwxrwx | 1     | 0   | 0   | 8    | data.sym -> data.log
hard orqali o'qish: "telemetriya 1\n"
sym orqali: ENOENT: /srv/data.log topilmadi
katalogga link: EPERM: katalogga hard link qilib bo'lmaydi
{
  "blocks": 64,
  "used": 3,
  "avail": 61,
  "inodes": 31,
  "iused": 4,
  "ifree": 27
}
```

Birinchi jadvalda `data.log` va `data.hard` bir inode (`4`) va link soni 2, symlink alohida inode'da. Model inode raqamlarini real ext4'dan boshqacha ajratadi (real ext4'da 1-10 inode'lar zaxiralangan, 11 `lost+found` ga ketadi va oddiy fayllar 12 dan boshlanadi; modelda 3 dan), lekin tuzilma bir xil. `unlink` dan keyin link soni 1 ga tushadi, hard link orqali ma'lumot o'qiladi, symlink esa `ENOENT` beradi. `df` natijasida 3 ta blok band: ildiz katalog, `/srv` katalogi va faylning bitta bloki. Band inode'lar 4 ta: ildiz, `/srv`, fayl va symlink.

### Laboratoriya: yo'lni hal qilish va releases/current

Yo'l qidiruvi qadamlarini `resolve` ning `steps` argumenti ko'rsatadi. Deploy skriptlarida keng tarqalgan `current -> releases/N` sxemasi bilan:

```os run
const fs = new os.fs.FileSystem();
fs.mkdir("/app"); fs.mkdir("/app/releases");
fs.mkdir("/app/releases/41"); fs.mkdir("/app/releases/42");
fs.writeFile("/app/releases/41/server.js", "v41");
fs.writeFile("/app/releases/42/server.js", "v42");
fs.symlink("releases/41", "/app/current");

const steps: string[] = [];
fs.resolve("/app/current/server.js", { steps });
console.log(steps.join("\n"));

// atomik almashtirish: yangi symlink yonida yaratiladi, keyin rename bilan joyiga qo'yiladi
fs.symlink("releases/42", "/app/current.tmp");
fs.rename("/app/current.tmp", "/app/current");
console.log("current ->", fs.readlink("/app/current"), "|", fs.readFile("/app/current/server.js"));

// ota katalogda x ruxsati bo'lmasa, ichidagi fayl nomi ham ko'rinmaydi
fs.mkdir("/secret", 0o700);
fs.writeFile("/secret/key", "k");
try { fs.as({ uid: 1000, gid: 1000 }).readFile("/secret/key"); } catch (e) { console.log((e as Error).message); }
```

```text
app -> inode 3
current -> inode 9
current symlink -> releases/41
app -> inode 3
releases -> inode 4
41 -> inode 5
server.js -> inode 7
current -> releases/42 | v42
EACCES: /secret katalogiga x (search) ruxsati yo'q
```

Qadamlar yo'lning har komponentida qaysi inode topilganini ko'rsatadi: `app` (inode 3), `current` (inode 9) va u symlink ekani aniqlanadi. Model symlink matnini (`releases/41`) ota yo'lga qo'shib, hal qilishni ildizdan qayta boshlaydi, shuning uchun `app` qatori ikkinchi marta chiqadi. Real kernel'da hal qilish kuzatuvchi tomonidan shunday ko'rinmaydi, lekin mantiq bir xil: `current` ni topish, uning matnini o'qish, shu joydan davom etish. Keyin yangi symlink `current.tmp` nomi bilan yaratilib, `rename` bilan `current` o'rniga qo'yildi: `current` hech bir lahzada yo'q bo'lmaydi, o'qiganlar eski yoki yangi nishonni ko'radi, uzilish yo'q. Oxirgi qatorda katalog `0700` va boshqa foydalanuvchi uchun ichidagi `key` nomi ham qidirib bo'lmaydi: katalogda `x` (search) ruxsati yo'l hal qilishning har qadamida tekshiriladi.

Model ham kernel kabi bitta yo'lni hal qilishda symlink kuzatishlarini sanaydi va 40 tadan keyin `ELOOP` qaytaradi: `fs.symlink("/loop-b", "/loop-a")` va `fs.symlink("/loop-a", "/loop-b")` dan keyin `fs.readFile("/loop-a")` `ELOOP` beradi. Real tizimdagi xuddi shu holatni yuqoridagi `cat loopa` ko'rsatdi.

Real `ln -sfn` ham ichida shunday atomik almashtirish ishlatadimi? Bu muhitdagi coreutils bilan tekshirdik:

```bash
strace -e trace=symlinkat,unlinkat,renameat ln -sfn releases/42 current
```

```text
symlinkat("releases/42", AT_FDCWD, "current") = -1 EEXIST (File exists)
symlinkat("releases/42", AT_FDCWD, "CuGDbGrW") = 0
renameat(AT_FDCWD, "CuGDbGrW", AT_FDCWD, "current") = 0
```

Coreutils avval to'g'ridan-to'g'ri nomni sinaydi, `EEXIST` olgach vaqtinchalik nom bilan symlink yaratib, `renameat` bilan almashtiradi. Bu muhit (Ubuntu 24.04) uchun to'g'ri. Eski coreutils yoki boshqa asboblar (BusyBox, qo'lda yozilgan skriptlar) `rm` + `ln` qilishi mumkin, shuning uchun muhim joyda almashtirishni o'zingiz `rename` bilan yozing yoki asbobning haqiqiy xatti-harakatini `strace` bilan tekshiring.

### Mashq: hard link guruhlari va dangling symlink'lar

Katalogni ko'rib chiqib, qaysi nomlar bir faylning nomlari ekanini va qaysi symlink'lar yaroqsiz ekanini topuvchi funksiya yozing. Starter faqat ro'yxatni aylanadi va `lstat` ni chaqirishni siz yozasiz:

```os run
type Report = { groups: string[][]; dangling: string[] };

function inspect(fs: InstanceType<typeof os.fs.FileSystem>, dir: string): Report {
  const groups: string[][] = [];
  const dangling: string[] = [];
  for (const e of fs.ls(dir)) {
    if (e.name === "." || e.name === "..") continue;
    const path = dir.replace(/\/$/, "") + "/" + e.name;
    // TODO: fs.lstat(path) bilan turini aniqlang.
    // Oddiy fayllarni inode raqami bo'yicha guruhlang, symlink nishonini fs.stat bilan tekshiring.
  }
  return { groups, dangling };
}

const fs = new os.fs.FileSystem();
fs.mkdir("/d");
fs.writeFile("/d/a.log", "x");
fs.link("/d/a.log", "/d/b.log");
fs.writeFile("/d/c.log", "y");
fs.symlink("a.log", "/d/ok");
fs.symlink("yoq.log", "/d/sinq");
console.log(inspect(fs, "/d"));
```

```os test
const mk = () => {
  const fs = new os.fs.FileSystem();
  fs.mkdir("/d"); fs.mkdir("/e");
  return fs;
};
check("starter misoli: a.log va b.log bir guruh, sinq dangling", () => {
  const fs = mk();
  fs.writeFile("/d/a.log", "x"); fs.link("/d/a.log", "/d/b.log"); fs.writeFile("/d/c.log", "y");
  fs.symlink("a.log", "/d/ok"); fs.symlink("yoq.log", "/d/sinq");
  const r = inspect(fs, "/d");
  return JSON.stringify(r) === JSON.stringify({ groups: [["a.log", "b.log"]], dangling: ["sinq"] });
});
check("uch nomli guruh va ikkinchi alohida guruh tartiblangan", () => {
  const fs = mk();
  fs.writeFile("/d/z", "1"); fs.link("/d/z", "/d/m"); fs.link("/d/z", "/d/b");
  fs.writeFile("/d/q", "2"); fs.link("/d/q", "/d/a2");
  const r = inspect(fs, "/d");
  return JSON.stringify(r.groups) === JSON.stringify([["a2", "q"], ["b", "m", "z"]]);
});
check("bitta nomli fayl guruhga kirmaydi", () => {
  const fs = mk();
  fs.writeFile("/d/x", "1"); fs.writeFile("/d/y", "2");
  return inspect(fs, "/d").groups.length === 0;
});
check("boshqa katalogdagi hard link nomi hisobga olinmaydi", () => {
  const fs = mk();
  fs.writeFile("/d/x", "1"); fs.link("/d/x", "/e/x2");
  return inspect(fs, "/d").groups.length === 0;
});
check("symlink'lar guruhga kirmaydi, mavjud nishonli symlink dangling emas", () => {
  const fs = mk();
  fs.writeFile("/d/t", "1"); fs.symlink("t", "/d/s1"); fs.symlink("/d/t", "/d/s2");
  const r = inspect(fs, "/d");
  return r.groups.length === 0 && r.dangling.length === 0;
});
check("dangling symlink'lar alifbo tartibida, katalog ichidagi nishon ham tekshiriladi", () => {
  const fs = mk();
  fs.mkdir("/d/sub"); fs.symlink("sub", "/d/ok"); fs.symlink("/e/yoq", "/d/b2"); fs.symlink("nomavjud", "/d/a1");
  const r = inspect(fs, "/d");
  return JSON.stringify(r.dangling) === JSON.stringify(["a1", "b2"]) && r.groups.length === 0;
});
```

Starter hech narsa topmaydi, shuning uchun testlardan yiqiladi. Tuzatish uchun `lstat` bilan turini aniqlang: `symlink` bo'lsa nishonni `stat` bilan tekshiring, `file` bo'lsa `ino` bo'yicha `Map` ga yig'ing. Natijani tartiblashni unutmang.

## Qachon qo'llamaslik kerak

Hard link har doim ham kerakli vosita emas. U faqat bir fayl tizimi ichida ishlaydi, shuning uchun konteyner volume'lari, NFS va turli diskdagi kataloglar orasida ishlatib bo'lmaydi. Hard link bilan "nusxa" yaratsangiz, bu nusxa emas: bitta nomdagi o'zgarish ikkinchisida ham ko'rinadi. Zaxira nusxa (backup) uchun hard link ishonchsiz, chunki asl fayl buzilsa yoki joyida yangilansa, "nusxa" ham buziladi. (`rsync --link-dest` va `git` ob'ekt almashinuvi hard link'dan ongli foydalanadi: ular faylni hech qachon joyida o'zgartirmaydi, faqat yangi fayl yaratadi.)

Symlink'ning ham o'z tuzoqlari bor. Nisbiy symlink katalog ko'chirilganda sinadi, mutlaq symlink esa konteyner yoki `chroot` ichida boshqa joyga ko'rsatadi: `/data/x` hostda va konteynerda turli fayllar. Symlink nishonining mavjudligini yaratishda tekshirmaydi, shuning uchun xato keyinroq, boshqa joyda `ENOENT` bo'lib chiqadi. Ishonchsiz foydalanuvchi yaratgan symlink'ni root jarayoni kuzatsa, bu symlink hujumi: `/tmp` da nomni oldindan symlink qilib qo'yish. Himoya: `O_NOFOLLOW`, `O_EXCL`, `fs.protected_symlinks=1` (bu muhitda 0) va fayllarni xavfsiz katalogda yaratish.

"Fayl nomi = fayl" tasavvuri xatolarga olib keladi: faylni nomi bo'yicha ikki marta tekshirish (`stat`, keyin `open`) race condition'ga ochiq, chunki orada nom boshqa inode'ga ko'rsatishi mumkin. Ishonchli usul: faylni bir marta `open` qilib, keyin `fstat` (inode bo'yicha) ishlatish. 65-darsda ochiq fayl tavsifi shu xavfsizlikning asosi ekanini ko'ramiz.

Va nihoyat, katalogga hard link, ko'p fayl tizimini kesib o'tuvchi hard link va "link soni = nusxalar soni" deb o'ylash noto'g'ri tasavvurlar: link soni nomlar soni, ma'lumot esa bitta.

## Production'da

- **Bir faylning nomlarini toping**: `ls -i fayl` bilan inode raqamini oling, keyin `find /mount -xdev -inum 13`. `-xdev` boshqa fayl tizimlariga o'tmaydi. `stat -c '%h %i %n'` link soni va inode raqamini beradi.
- **Symlink'ni tahlil qiling**: `readlink -f yo'l` to'liq hal qilingan haqiqiy yo'lni beradi, `namei -l yo'l` har komponent va uning ruxsatlarini ko'rsatadi (`Permission denied` qaysi katalogda ekanini topishda foydali). `find . -xtype l` dangling symlink'larni ro'yxatlaydi.
- **Deploy**: `current` symlink'ini almashtirishda yangi symlink'ni yonida yarating va `mv -T yangi current` (yoki `rename`) bilan joyiga qo'ying. Eski release'ni darhol o'chirmang: ishlayotgan jarayon eski kataloglarni ochiq tutgan bo'lishi mumkin.
- **`EXDEV`**: Node.js'da `fs.rename` ikki volume orasida `EXDEV` bersa, vaqtinchalik faylni yakuniy fayl bilan bir katalogda yarating (shunda `rename` bir fayl tizimida qoladi va atomik). Boshqa fayl tizimiga ko'chirish kerak bo'lsa `copyFile`, `fsync`, `rename`, so'ng manbani `unlink` qiling (69-dars).
- **Inode tugashi**: `df -i` har fayl tizimida band inode'lar sonini ko'rsatadi. Disk to'lmagan bo'lsa ham inode tugasa `ENOSPC` chiqadi (75-dars).
- **Link soni 0, lekin joy band**: `lsof +L1` o'chirilgan lekin ochiq fayllarni ko'rsatadi (75-dars).

## Xulosa

- Fayl nomi directory entry'da (`nom -> inode raqami`), faylning o'zi esa inode'da: metadata, link soni va ma'lumot bloklarining joyi. Inode'da nom yo'q.
- Hard link - bitta inode'ga qo'shimcha nom. Faqat bitta fayl tizimi ichida va katalog uchun mumkin emas (`EXDEV`, `EPERM`). `rm` link sonini kamaytiradi, inode link soni 0 va ochiq fayl yo'q bo'lganda bo'shaydi.
- Symlink - nishon yo'lining matnini saqlaydigan alohida inode. U fayl tizimlarini kesib o'tadi, dangling bo'lishi mumkin, nisbiy matni symlink turgan katalogga nisbatan hal qilinadi va 40 ta kuzatishdan keyin `ELOOP` beradi.
- Katalogning link soni = 2 + pastki kataloglar soni. Ext4'da 60 baytdan qisqa symlink nishoni inode ichida saqlanadi (blok sarflanmaydi).
- `rename` bitta fayl tizimi ichida atomik va faqat yozuvni o'zgartiradi: shuning uchun `current` symlink'ini almashtirishning to'g'ri yo'li yangi symlink + `rename`.
- Faylni nomi bo'yicha emas, ochilgan inode bo'yicha tekshiring (`open`, keyin `fstat`): nom bilan inode orasidagi bog'lanish istalgan paytda o'zgarishi mumkin.
