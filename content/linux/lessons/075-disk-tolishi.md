---
n: 75
slug: disk-tolishi
title: "Disk to'lishi: inode tugashi, o'chirilgan lekin ochiq fayl va lsof"
summary: "`No space left on device` har doim ham 'disk to'ldi' degani emas. Dars uchta real sabab va ularni ajratish tartibini ko'rsatadi: inode tugashi (`df -i`), o'chirilgan lekin hamon ochiq fayl (`df` va `du` farqi, `lsof +L1`, `/proc/PID/fd`) va mount ostida qolib ketgan fayllar. Barchasi real ext4 loop tasvirida o'lchanadi: 64 inode'li fayl tizimi 52 ta bo'sh faylda tugaydi, 20 MB log `rm` dan keyin ham joyni ushlab turadi, `: > /proc/PID/fd/N` joyni qaytaradi. Laboratoriyada inode va blok modeli, o'chirilgan ochiq fayl modeli hamda df/du/lsof ko'rsatkichlaridan sabab topuvchi tashxis mashqi bor."
duration: 60
sources:
  - id: man-unlink
    note: "unlink(2): oxirgi nom o'chirilsa ham ochiq fayl oxirgi fd yopilguncha mavjud bo'lib qoladi"
  - id: lsof
    note: "lsof: `+L1` o'chirilgan ochiq fayllarni tanlaydi, NLINK, TYPE, SIZE/OFF ustunlari"
  - id: man-proc
    note: "proc(5): /proc/PID/fd symlink'lari, o'chirilgan faylning '(deleted)' belgisi"
  - id: coreutils
    note: "df va du: df fayl tizimi hisobini, du daraxtni yurib hisoblaydi; -i, -x kalitlari"
quiz:
  - q: "Production serverda `df -h` /var uchun 100% ko'rsatadi, lekin `du -sxh /var` atigi 2 GB (fayl tizimi 40 GB). `lsof -nP +L1 | grep /var` nginx jarayonida `access.log (deleted)` 38 GB deb ko'rsatdi. Eng to'g'ri harakat qaysi?"
    options:
      - "Loglarni yana `rm` qilish: 38 GB fayl hali katalogda, birinchi urinish o'tmagan"
      - "Serverni to'xtatmay `fsck` ishlatish: `df` ning noto'g'ri blok hisobi tuzaladi"
      - "nginx'ga faylni yoptirish (reload), shoshilinchda `: > /proc/PID/fd/N` qilish"
      - "`umount -l /var` qilish: nginx ushlab turgan bloklar shu zahoti bo'shaydi"
    answer: 2
    explain: "unlink(2): nom o'chirilsa ham ochiq fayl oxirgi fd yopilguncha qoladi, joy esa inode bilan ushlanadi. `du` daraxtni yurib faqat nomli fayllarni sanaydi, `df` esa fayl tizimining blok hisobini ko'rsatadi, farq aynan shu 'o'chirilgan lekin ochiq' fayl. Darsdagi tajribada `: > /proc/PID/fd/20` joyni qaytardi. Qayta `rm` ishlamaydi (nom yo'q), fsck bu holat uchun emas, busy fayl tizimini unmount qilib bo'lmaydi."
  - q: "`df -h` 41% band ko'rsatadi, lekin `touch yangi.txt` `No space left on device` beradi. Mavjud fayllarga yozish esa ishlaydi. Birinchi tekshiruv qaysi?"
    options:
      - "`df -i`: inode'lar tugagan bo'lishi mumkin"
      - "`free -h`: yangi fayl uchun RAM yetmayapti"
      - "`ulimit -n`: ochiq fayllar chegarasi tugagan"
      - "`sysctl vm.swappiness`: swap sozlamasi xato"
    answer: 0
    explain: "ext4'da inode soni fayl tizimi yaratilganda belgilanadi va har yangi fayl (hatto bo'sh) bitta inode yeydi. Darsdagi `-N 64` tajribasida 52 bo'sh fayldan keyin `IFree` 0, `IUse%` 100% bo'ldi, bloklar esa 1% band edi va mavjud faylga yozish ishladi. Xotira, `ulimit -n` va swappiness bu xatoga aloqador emas."
  - q: "`/data` ga katta fayllar yozilgan edi, keyin uning ustiga alohida disk mount qilindi. `df /` 13 MB band deydi, `du -sxh /` esa 20 KB, `ls /data` faqat `lost+found`ni ko'rsatadi. Eski fayllarni qanday ko'rish mumkin?"
    options:
      - "Ko'rib bo'lmaydi: ustiga mount qilinganda eski fayllar o'chib ketgan"
      - "`fsck -f` ishlatish: yo'qolgan fayllarni `lost+found` ga qaytarib beradi"
      - "`ls -a /data` qilish: eski fayllar yashirin atribut bilan turibdi"
      - "Ildizni bind mount qilib, `/tmp/view/data` ni o'qish yoki unmount qilish"
    answer: 3
    explain: "Mount nuqtasi ostida avvalgi fayllar fayl tizimida saqlanadi va joy egallaydi, lekin yo'l bo'yicha ko'rinmaydi. Rekursiv bo'lmagan bind mount (`mount --bind / /tmp/view`, 72-dars) tagidagi katalogni ochib beradi: darsdagi tajribada `old-dump.sql` 12582912 bayt bilan ko'rindi. `ls -a` bu yerda yordam bermaydi, fayllar yashirin emas, ustini boshqa mount yopgan."
  - q: "`lsof -nP +L1` chiqishida bir qatorda `NLINK` ustuni 0, `NODE` 13, `NAME` oxirida `(deleted)` va `SIZE/OFF` 20971520. Bu nimani anglatadi?"
    options:
      - "0 ta hardlink bilan yaratilgan maxsus fayl: diskda 20 MB emas, faqat inode bor"
      - "Nomi o'chirilgan, lekin hali ochiq 20 MB fayl: inode 13 hamon joy egallab turibdi"
      - "Buzilgan inode: nlink 0 bo'lgani uchun 20 MB joyni faqat `fsck` qaytaradi"
      - "Fayl to'liq o'chgan: `lsof` 20 MB lik eski yozuvni keshdan ko'rsatyapti, xolos"
    answer: 1
    explain: "`+L1` link soni 1 dan kam ochiq fayllarni tanlaydi. NLINK 0 nomlar qolmaganini ko'rsatadi, `(deleted)` shuni qayd qiladi, `NODE` inode raqami (13), `SIZE/OFF` esa hajm. FD ustunidagi `20w` fd 20 yozish uchun ochiqligini bildiradi. Joy fd yopilguncha bo'shamaydi."
  - q: "Log fayl `/var/log/app.log` ni ilova yozib turibdi. Disk to'lyapti. Qaysi yondashuv to'g'ri va xavfsiz?"
    options:
      - "`rm app.log`: nom o'chishi bilan bloklar bo'shaydi va yangi fayl ochiladi"
      - "`mv app.log app.log.1` yetarli: ilova keyingi yozuvda o'zi yangi fayl ochadi"
      - "Ilovaga faylni qayta ochtirish yoki `copytruncate` bilan aylantirib turish"
      - "`chmod 000 app.log`: ochiq fd'ga yozish to'xtaydi va fayl o'sishdan qoladi"
    answer: 2
    explain: "`rm` yoki `mv` ilovaning ochiq fd'sini o'zgartirmaydi: ilova eski inode'ga yozishda davom etadi (rm bo'lsa joy bo'shamaydi, mv bo'lsa yozuvlar `app.log.1` ga tushadi). To'g'ri yo'l: ilovani faylni qayta ochishga majburlash (ko'p servislar buning uchun signal qabul qiladi) yoki nusxa olib faylni joyida qisqartirish (`copytruncate`). `chmod` ochiq fd'ga ta'sir qilmaydi."
  - q: "Ext4 loop tasvirida `tune2fs -l` quyidagini ko'rsatdi: `Block count: 8192`, `Reserved block count: 409`. Bu ikki raqamdan nimani bilamiz?"
    options:
      - "409 blok buzilgan (bad block) deb belgilangan va ulardan hech kim foydalanmaydi"
      - "409 inode zaxirada: oddiy foydalanuvchi qolgan inode'lardan fayl yarata oladi"
      - "Taxminan 5% blok root uchun zaxira: oddiy foydalanuvchida disk ertaroq to'ladi"
      - "409 blok journal'ga ajratilgan: u yerga faqat kernel yozadi, `df` sanamaydi"
    answer: 2
    explain: "Reserved block count ext4'da superuser uchun zaxira: 409 / 8192 = 4,99%. Shuning uchun oddiy foydalanuvchi uchun 'to'lish' root uchun to'lishdan ertaroq keladi. Bu `df`dagi Size, Used va Avail yig'indisi mos kelmasligiga ham sabab bo'ladi (`Avail` zaxirani hisobga olmaydi). Jurnal alohida, 68-darsda ko'rilgan."
  - q: "Jarayon `/var/lib/app/tmp.dat` faylini ochib, darhol `unlink` qildi (vaqtinchalik fayl uslubi) va 3 GB yozdi. Administrator bu faylning ichini ko'ra oladimi?"
    options:
      - "Ha: jarayon tirik ekan, `/proc/PID/fd/N` orqali o'qish mumkin"
      - "Yo'q: nom o'chgani bilan fayl mazmuni ham diskdan o'chadi"
      - "Ha, lekin `lsof -c` orqali: u ochiq faylning ichini chiqaradi"
      - "Yo'q: faqat jarayon tugagach, `fsck` uni `lost+found` ga qo'yadi"
    answer: 0
    explain: "`/proc/PID/fd/N` ochiq fayl bilan to'g'ridan-to'g'ri bog'langan va `(deleted)` belgisi bilan ham o'qiladi. Darsdagi tajribada o'chirilgan `notes.txt` ning ichi shu yo'l orqali `cp` bilan qayta tiklandi. Bu jarayon faylni yopmaguncha ishlaydi, shundan keyin ma'lumot qaytarilmas yo'qoladi. Vaqtinchalik fayl uchun bu ataylab qo'llanadigan naqsh: jarayon tugaganda joy avtomatik bo'shaydi."
task:
  title: "Disk to'lishi tashxisi"
  prompt: |
    `diagnose(s)` funksiyasini yozing: `df`, `df -i`, `du` va `lsof +L1` natijalari bo'yicha 'disk to'ldi' sababini aniqlaydi. Kirish:

    ```text
    { availKB, usedKB, duKB, inodesFree, deleted: [{ cmd, pid, sizeKB }] }
    ```

    Qaytadigan qiymat (satr):

    - `inodesFree === 0` bo'lsa `"inode"` (bloklar bo'sh bo'lsa ham, bu tekshiruv birinchi);
    - aks holda `availKB > 0` bo'lsa `"ok"` (joy muammosi yo'q);
    - aks holda `gap = usedKB - duKB`. `gap <= 1024` (KB) bo'lsa `"real"`: `du` hisoblagan fayllar joyni tushuntiradi, tozalash kerak;
    - `gap > 1024` va `deleted` bo'sh bo'lmasa `"deleted-open <cmd> <pid>"`: eng katta `sizeKB`ga ega jarayon;
    - `gap > 1024` va `deleted` bo'sh bo'lsa `"shadowed"`: fayllar mount ostida qolgan bo'lishi mumkin.
  lang: ts
  starter: |
    type Deleted = { cmd: string; pid: number; sizeKB: number };
    type Snap = { availKB: number; usedKB: number; duKB: number; inodesFree: number; deleted: Deleted[] };

    function diagnose(s: Snap): string {
      // TODO: avval inode, so'ng df va du farqi (gap), keyin o'chirilgan ochiq fayllar
      return s.availKB === 0 ? "real" : "ok";
    }

    console.log(diagnose({
      availKB: 0, usedKB: 5_000_000, duKB: 100_000, inodesFree: 10,
      deleted: [{ cmd: "nginx", pid: 811, sizeKB: 4_800_000 }],
    }));
  solution: |
    type Deleted = { cmd: string; pid: number; sizeKB: number };
    type Snap = { availKB: number; usedKB: number; duKB: number; inodesFree: number; deleted: Deleted[] };

    function diagnose(s: Snap): string {
      if (s.inodesFree === 0) return "inode";
      if (s.availKB > 0) return "ok";
      const gap = s.usedKB - s.duKB;
      if (gap <= 1024) return "real";
      if (s.deleted.length > 0) {
        const top = s.deleted.reduce((a, b) => (b.sizeKB > a.sizeKB ? b : a));
        return `deleted-open ${top.cmd} ${top.pid}`;
      }
      return "shadowed";
    }

    console.log(diagnose({
      availKB: 0, usedKB: 5_000_000, duKB: 100_000, inodesFree: 10,
      deleted: [{ cmd: "nginx", pid: 811, sizeKB: 4_800_000 }],
    }));
  solutionNotes: |
    - Tartib muhim: inode tekshiruvi birinchi, chunki bloklar bo'sh bo'lsa ham yangi fayl yaratib bo'lmaydi va `df -h` yolg'on xotirjamlik beradi.
    - `df` bilan `du` farqi (`gap`) uchun kichik chegara kerak: jurnal va fayl tizimi metadata'si `du`da ko'rinmaydi, shuning uchun nolga teng bo'lmaydi.
    - Gap katta bo'lsa ikki asosiy gumon: o'chirilgan lekin ochiq fayllar (`lsof +L1` ko'rsatadi) yoki mount ostidagi fayllar (`du` ko'rmaydi).
    - Bir nechta o'chirilgan fayl bo'lsa, eng katta joy egallovchisi birinchi navbatda ko'rsatiladi (`reduce`).
  checklist:
    - "inodesFree 0 bo'lsa darhol `inode` qaytariladi"
    - "availKB > 0 bo'lsa `ok`"
    - "df va du farqi kichik (<= 1024 KB) bo'lsa `real`"
    - "Katta farq va o'chirilgan ochiq fayl bo'lsa eng kattasi `deleted-open <cmd> <pid>` bilan ko'rsatiladi"
    - "Katta farq va o'chirilgan fayl yo'q bo'lsa `shadowed`"
---

## Muammo

Ertalab pager chaladi: ilova `No space left on device` bilan yiqildi. `df -h` fayl tizimini 41% band ko'rsatadi. Yoki aksincha: `df` 100%, `du -sh /var` esa 2 GB, fayl tizimi esa 40 GB. Yoki kimdir ikki hafta oldin katta dump'ni `/data` ga qo'ygan, keyin uning ustiga yangi disk mount qilgan, endi joy yo'q, lekin fayl ko'rinmaydi. Uchala holatda ham `ENOSPC` chiqadi, uchalasida ham "fayllarni o'chirish" fikri birinchi keladi va uchalasida ham u yordam bermasligi mumkin.

Sabab bitta emas: `ENOSPC` ning ostida ikki xil resurs yotadi (bloklar va inode'lar), va joyni ushlab turgan narsa nomli fayl bo'lmasligi ham mumkin. Dars kernel nuqtai nazaridan uchta holatni ketma-ket tekshirishni o'rgatadi: `df -i` bilan inode, `df` va `du` farqi hamda `lsof +L1` bilan o'chirilgan lekin ochiq fayllar, va mount ostida qolgan fayllar. Fayl, inode va open file description o'rtasidagi bog'lanish 65-darsda, ext4 tuzilishi 67-darsda, mount nuqtalari 72-darsda ko'rilgan: shu bilimlar real tajribalarda ishga tushadi.

## Asosiy g'oya

### Joyni nom emas, inode ushlab turadi

Fayl nomi katalogdagi yozuv, fayl esa inode va uning bloklari. `unlink(2)` faqat katalogdagi nomni olib tashlaydi va link sonini kamaytiradi. unlink(2) bo'yicha, agar bu fayl uchun oxirgi nom bo'lsa-yu, biror jarayon uni hali ochiq ushlab tursa, fayl oxirgi fd yopilguncha mavjud bo'lib qoladi. Inode ham, bloklar ham band qoladi, `df` ularni sanaydi, lekin nom yo'q, shuning uchun `du` ularni topmaydi.

### df va du turli narsani sanaydi

`df` fayl tizimining o'z hisobini o'qiydi (bloklar va inode'lar, band va bo'sh). `du` esa katalog daraxtini yurib, uchragan nomli fayllarning hajmini qo'shadi (coreutils). Shuning uchun farq doim ma'lumot: `df` bo'yicha band, lekin `du` ko'rmaydigan joy kimdadir yoki nimadadir yashiringan. Odatdagi ikki gumon: o'chirilgan lekin ochiq fayl va mount ostida qolgan fayl.

### ENOSPC ikki xil resurs uchun

Fayl tizimida ikkita alohida cheklangan resurs bor: ma'lumot bloklari va inode'lar. ext4'da inode soni `mkfs` paytida belgilanadi (67-dars). Har yangi fayl, hatto bo'sh fayl, bitta inode yeydi. Shuning uchun ko'p mayda fayl (sessiya fayllari, kesh, pochta navbati) inode'ni bloklardan oldin tugatadi: `df -h` 1% ko'rsatadi, lekin yangi fayl yaratib bo'lmaydi.

```mermaid
graph TD
    A["ENOSPC: No space left on device"] --> B{"df -i: inode 100%?"}
    B -->|ha| C["inode tugagan: ko'p mayda fayl, katalogni topib tozalash"]
    B -->|yo'q| D{"df: bloklar 100%?"}
    D -->|yo'q| E["boshqa sabab: kvota, btrfs metadata, tmpfs chegarasi"]
    D -->|ha| F{"du df ga mos keladimi?"}
    F -->|ha| G["haqiqiy fayllar: kattasini topib tozalash"]
    F -->|yo'q| H{"lsof +L1: o'chirilgan ochiq fayl?"}
    H -->|ha| I["jarayon faylni yopsin yoki fd'ni qisqartiring"]
    H -->|yo'q| J["mount ostida qolgan fayllar"]
```

## Chuqurroq: har sababning tuzilishi

### 1. Inode tugashi

Hisoblash oddiy: inode soni qat'iy, har fayl, katalog va symlink bittadan oladi. Daraxt chuqur va mayda bo'lsa, `df -i` inode'larni 100% ko'rsatadi, `df -h` esa bo'sh. Qaysi katalog ko'p yozuvga ega ekanini `find` bilan topiladi: yozuvlarni ota katalog bo'yicha sanaymiz. Tozalashda katta katalogni `rm -rf` bilan o'chirish uzoq davom etishi mumkin, `find ... -delete` partiyalab ishlaydi. Va o'chirish mexanizmini o'zgartirish kerak: tugash sababini (kesh, sessiya, pochta navbati) tozalamasa, muammo qaytadi.

Qiziq tafsilot: inode tugagan fayl tizimida mavjud fayllarga yozish ishlayveradi, chunki yozish yangi inode talab qilmaydi (blok yetarli bo'lsa). Bu belgi ham tashxis: "yangi fayl yaratib bo'lmaydi, eskisiga yozish bo'ladi" inode tugashining odatiy ko'rinishi.

### 2. O'chirilgan lekin ochiq fayl

Eng ko'p uchraydigan holat: log faylni `rm` qildik, lekin ilovani qayta ishga tushirmadik. Ilova eski fd bilan yozishda davom etadi va hajm o'sadi, nomi esa yo'q. Kernel'ning o'zi buni ko'rsatadi: `/proc/PID/fd/N` symlink'i o'chirilgan fayl uchun `(deleted)` bilan tugaydi (proc(5)), `lsof +L1` esa link soni 1 dan kam ochiq fayllarni ko'rsatadi (NLINK 0). Tuzatish yo'llari:

- ilovani faylni qayta ochishga majburlash yoki qayta ishga tushirish (fd yopiladi, joy bo'shaydi);
- shoshilinch holatda `: > /proc/PID/fd/N` bilan hajmni nolga tushirish: fayl o'zi ochiq qoladi, lekin bloklar bo'shaydi;
- ma'lumot kerak bo'lsa avval `cp /proc/PID/fd/N` bilan nusxa olish.

Qisqartirish `O_APPEND` bilan ochilgan log uchun xavfsiz (ilova yozishni oxiridan davom ettiradi). Yozish joyini o'zi boshqaradigan dastur uchun u faylni siyrak (sparse) qilib qo'yishi mumkin, shuning uchun bu usul oxirgi chora.

### 3. Mount ostida qolgan fayllar

Katalogga yangi fayl tizimi mount qilinsa, uning ostidagi eski fayllar o'chmaydi: ular fayl tizimida joyda turadi va joyni egallaydi, lekin yo'l bo'yicha ko'rinmaydi. `du` ularni ko'rmaydi, chunki yo'l bo'yicha ularga yetib bo'lmaydi, `df` esa sanaydi. Ularni ko'rish uchun rekursiv bo'lmagan bind mount (72-dars) yoki vaqtincha unmount kerak.

### 4. Zaxira bloklar va boshqa sabablar

ext4'da bloklarning bir qismi superuser uchun zaxiralangan (`tune2fs -l` da `Reserved block count`): oddiy foydalanuvchi `ENOSPC` oladi, root esa yozishda davom eta oladi. Bu `df` ning Size, Used va Avail ustunlari yig'indisi mos kelmasligini ham tushuntiradi. Boshqa sabablar: kvotalar, btrfs'da metadata joyi (70-dars), tmpfs'ning `size=` va `nr_inodes=` chegaralari (71-dars). Shu sababli oldin `df -i` va `df` ni, keyin `du`ni solishtirish va faqat shundan keyin "nima o'chirish" haqida o'ylash kerak.

## Misol: real tajribalar

Tajribalar 32 MB loop tasvirida ext4 bilan o'tkazildi (bu mashina, root). Birinchisi `mkfs.ext4 -N 64`: faqat 64 inode.

### Inode tugashi

```bash
truncate -s 32M a.img && mkfs.ext4 -q -N 64 a.img
mount -o loop a.img /tmp/l75mnt && cd /tmp/l75mnt
df -h . ; df -i .
tune2fs -l /tmp/l75/a.img | grep -E '^(Inode count|Block count|Reserved block count|Free blocks|Block size|Inode size)'
```

```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/loop0       28M   24K   26M   1% /tmp/l75mnt
Filesystem     Inodes IUsed IFree IUse% Mounted on
/dev/loop0         64    11    53   18% /tmp/l75mnt
Inode count:              64
Block count:              8192
Reserved block count:     409
Free blocks:              7151
Block size:               4096
Inode size:	          256
```

Yangi fayl tizimida 11 inode (root, `lost+found` va boshqa xizmat inode'lari) allaqachon band va 53 tasi bo'sh. Endi bo'sh fayllar yaratamiz, xato chiqquncha:

```bash
mkdir spool
for i in $(seq 1 100); do touch spool/s$i || break; done
df -h . ; df -i .
find . -xdev -printf '%h\n' | sort | uniq -c | sort -rn | head -3
```

```text
touch: cannot touch 'spool/s53': No space left on device
Filesystem      Size  Used Avail Use% Mounted on
/dev/loop0       28M   28K   26M   1% /tmp/l75mnt
Filesystem     Inodes IUsed IFree IUse% Mounted on
/dev/loop0         64    64     0  100% /tmp/l75mnt
     52 ./spool
      3 .
```

52 ta fayldan keyin 53-chisi `ENOSPC` berdi, bloklar esa 1% ham to'lmagan (`df -h` 28K band, 26M bo'sh). `find ... %h` yozuvlarni ota katalog bo'yicha sanadi va aybdor `./spool` ekani darhol ko'rindi. Shu holatda `echo x > spool/s1` (mavjud faylga yozish) muvaffaqiyatli bo'ldi, yangi fayl yaratish esa yo'q: inode tugashining belgisi.

Laboratoriyada xuddi shu hodisa modelda:

```os run
const fs = new os.fs.FileSystem({ blocks: 64, inodes: 14 });
fs.mkdir("/spool");
let made = 0;
let err = "";
for (let i = 1; i <= 30; i++) {
  try { fs.writeFile(`/spool/s${i}`, ""); made++; } catch (e: any) { err = `${e.code}`; break; }
}
const d = fs.df();
os.table([{ yaratildi: made, "blok jami": d.blocks, "blok band": d.used, "inode jami": d.inodes, "inode band": d.iused, "inode bo'sh": d.ifree, xato: err }]);
```

```text
 yaratildi | blok jami | blok band | inode jami | inode band | inode bo'sh | xato
-----------+-----------+-----------+------------+------------+-------------+--------
 11        | 64        | 2         | 13         | 13         | 0           | ENOSPC
```

Model ham bloklar deyarli bo'sh holatda inode'lar tugashini ko'rsatadi: bo'sh fayl blok olmaydi, inode oladi. `inode band` ustuni 11 ta fayl, `/spool` katalogi va root katalogni sanaydi: `df -i` ning IUsed ustuni ham root'ni hisobga oladi.

### O'chirilgan lekin ochiq fayl

Node.js jarayoni 20 MB log faylni `"a"` rejimida ochib yozdi, biz esa faylni `rm` qildik va jarayonni yopmadik.

```bash
df -h /tmp/l75mnt | tail -1 ; du -sh /tmp/l75mnt | tail -1
rm /tmp/l75mnt/log/app.log
df -h /tmp/l75mnt | tail -1 ; du -sh /tmp/l75mnt | tail -1
ls /tmp/l75mnt/log | wc -l
```

```text
/dev/loop0       28M   21M  5.7M  78% /tmp/l75mnt
21M	/tmp/l75mnt
/dev/loop0       28M   21M  5.7M  78% /tmp/l75mnt
24K	/tmp/l75mnt
0
```

`rm` dan keyin katalog bo'sh (0 yozuv), `du` 24K, lekin `df` hamon 21M band va 78%: bu aynan df/du farqi. Kim ushlab turibdi:

```bash
lsof -nP +L1 2>/dev/null | grep /tmp/l75mnt/log
ls -l /proc/$PID/fd | grep l75mnt
stat -L -c 'size=%s nlink=%h inode=%i' /proc/$PID/fd/20
```

```text
node      20592     root   20w   REG    7,0 20971520     0     13 /tmp/l75mnt/log/app.log (deleted)
l-wx------ 1 root root 64 Dec 15 18:14 20 -> /tmp/l75mnt/log/app.log (deleted)
size=20971520 nlink=0 inode=13
```

`lsof` PID 20592, fd `20w`, NLINK 0, NODE 13 (inode), hajm 20971520 bayt (20 MiB) va `(deleted)`. `/proc/PID/fd/20` symlink'i ham `(deleted)` bilan, `stat -L` esa nlink=0 ni tasdiqlaydi. (Eslatma: `lsof +L1` ga yo'l qo'shilsa, u shartlarni OR bilan birlashtiradi va tizimdagi boshqa o'chirilgan fayllar hamda `cwd` yozuvlarini ham chiqaradi, shuning uchun yuqorida chiqish `grep` bilan filtrlanadi.) Endi joyni qaytaramiz:

```bash
: > /proc/$PID/fd/20
df -h /tmp/l75mnt | tail -1
```

```text
/dev/loop0       28M   28K   26M   1% /tmp/l75mnt
```

Band joy 21M dan 28K ga tushdi, fayl esa jarayon uchun ochiq qolgan (u yozishda davom etaversa, yangi o'sish ham shu faylga tushadi).

Xuddi shu yo'l ma'lumotni qutqarish uchun ham ishlaydi. Boshqa kichik tajriba: jarayon `notes.txt` ni ochib yozdi, biz uni `rm` qildik:

```bash
rm /tmp/l75r/notes.txt
ls -l /proc/$P/fd | grep notes
cp /proc/$P/fd/20 /tmp/l75r/tiklangan.txt && cat /tmp/l75r/tiklangan.txt
```

```text
lrwx------ 1 root root 64 Dec 15 18:15 20 -> /tmp/l75r/notes.txt (deleted)
muhim ma'lumot
```

Fayl nomi yo'q, lekin `/proc/PID/fd/20` orqali uni to'liq o'qib, nusxa oldik. Bu jarayon faylni yopmaguncha ishlaydi.

Endi modelda: ochiq fayl `unlink` dan keyin ham joyni ushlab turadi, yopilgach bo'shatadi.

```os run
const fs = new os.fs.FileSystem({ blocks: 64, inodes: 16 });
fs.mkdir("/log");
fs.writeFile("/log/app.log", "x".repeat(4096 * 20));
const f = fs.open("/log/app.log");
const row = (holat: string) => {
  const d = fs.df();
  return { holat, "blok band": d.used, "blok bo'sh": d.avail, "o'chirilgan ochiq": fs.deletedOpen().map((x) => `${x.path} fd${x.fd}`).join(", ") || "-" };
};
const rows = [row("fayl yozildi va ochiq")];
fs.unlink("/log/app.log");
rows.push(row("unlink dan keyin"));
f.close();
rows.push(row("fd yopilgandan keyin"));
os.table(rows);
```

```text
 holat                 | blok band | blok bo'sh | o'chirilgan ochiq
-----------------------+-----------+------------+----------------------------
 fayl yozildi va ochiq | 22        | 42         | -
 unlink dan keyin      | 22        | 42         | /log/app.log (deleted) fd3
 fd yopilgandan keyin  | 2         | 62         | -
```

`unlink` blok sonini o'zgartirmaydi: fayl `deletedOpen` ro'yxatida (lsof `+L1` o'xshashi) turadi va faqat `close()` dan keyin 20 blok bo'shaydi.

### Mount ostida qolgan fayl

`/tmp/l75mnt/data` ga 12 MB `old-dump.sql` yozdik, keyin shu katalog ustiga boshqa ext4 tasvirini mount qildik:

```bash
df -h /tmp/l75mnt | tail -1 ; du -sxh /tmp/l75mnt | tail -1 ; ls /tmp/l75mnt/data
mount --bind /tmp/l75mnt /tmp/l75v
ls -l /tmp/l75v/data ; du -sh /tmp/l75v/data
```

```text
/dev/loop0       28M   13M   14M  47% /tmp/l75mnt
20K	/tmp/l75mnt
lost+found
total 12288
-rw-r--r-- 1 root root 12582912 Dec 15 18:14 old-dump.sql
13M	/tmp/l75v/data
```

`df` 13M band deydi, `du` 20K, `ls /tmp/l75mnt/data` esa faqat yangi mount'ning `lost+found` ini ko'rsatadi. Rekursiv bo'lmagan `mount --bind` esa tagidagi katalogni ochib berdi: `old-dump.sql` 12582912 bayt (12 MiB) bilan shu yerda yotibdi.

### Mashq: tashxis

`df`, `df -i`, `du` va `lsof +L1` o'lchovlaridan sababni aniqlang. Starter faqat `availKB === 0` ga qaraydi va hamma narsani "real" deb hisoblaydi.

```os run
type Deleted = { cmd: string; pid: number; sizeKB: number };
type Snap = { availKB: number; usedKB: number; duKB: number; inodesFree: number; deleted: Deleted[] };

function diagnose(s: Snap): string {
  // TODO: avval inode, so'ng df va du farqi (gap), keyin o'chirilgan ochiq fayllar
  return s.availKB === 0 ? "real" : "ok";
}

console.log(diagnose({
  availKB: 0, usedKB: 5_000_000, duKB: 100_000, inodesFree: 10,
  deleted: [{ cmd: "nginx", pid: 811, sizeKB: 4_800_000 }],
}));
```

```os test
const S = (o: any) => ({ availKB: 0, usedKB: 1000000, duKB: 1000000, inodesFree: 100, deleted: [], ...o });
check("inode tugagan bo'lsa bloklar bo'sh bo'lsa ham 'inode'", () => diagnose(S({ inodesFree: 0, availKB: 500000 })) === "inode");
check("joy bor va inode bor bo'lsa 'ok'", () => diagnose(S({ availKB: 200000 })) === "ok");
check("df va du mos kelsa 'real'", () => diagnose(S({ usedKB: 1000000, duKB: 999500 })) === "real");
check("katta farq va o'chirilgan ochiq fayl: eng kattasi", () => diagnose(S({ usedKB: 5000000, duKB: 100000, deleted: [{ cmd: "ruby", pid: 5, sizeKB: 100 }, { cmd: "nginx", pid: 811, sizeKB: 4800000 }] })) === "deleted-open nginx 811");
check("katta farq va o'chirilgan fayl yo'q: 'shadowed'", () => diagnose(S({ usedKB: 5000000, duKB: 100000 })) === "shadowed");
check("inode va bloklar ikkalasi to'lsa ham 'inode' birinchi", () => diagnose(S({ inodesFree: 0, availKB: 0, usedKB: 5000000, duKB: 100000 })) === "inode");
```

## Qachon qo'llamaslik kerak

**Tashxissiz tozalash.** "Disk to'ldi, katta fayllarni o'chiramiz" fikri uch holatdan faqat birida ishlaydi (haqiqiy fayllar). Inode tugashida bu qo'shimcha vaqt yo'qotadi, o'chirilgan ochiq faylda `rm` hech narsa bo'shatmaydi, mount ostidagi faylda esa ko'rinmaydi. Avval `df -i`, `df`, `du` va `lsof +L1`.

**`: > /proc/PID/fd/N` ni odat qilish.** Bu shoshilinch chora. Ma'lumotni yo'qotadi va yozish joyini o'zi boshqaradigan dasturni sparse faylga olib kelishi mumkin. To'g'ri yechim: ilova faylni qayta ochsin (log rotation) yoki xizmat qayta ishga tushirilsin.

**Faqat `df -h` ga qarab ogohlantirish qo'yish.** Inode'lar va bloklar alohida tugaydi. Faqat bloklar bo'yicha monitoring inode tugashini ushlamaydi.

**Reserved bloklarni nolga tushirish "joy ko'paytirish" uchun.** Zaxira fragmentatsiya va root xizmatlar uchun mo'ljallangan: u bilan "ko'proq joy" olish muammoni keyinga suradi va root xizmatlarni to'lgan diskda ishdan chiqarishi mumkin.

## Production'da

**Ikkita monitoring.** Har fayl tizimi uchun band bloklar va band inode'lar foizi alohida ogohlantiriladi, ikkala chegara 100% dan ancha oldin (masalan 80% va 90%). Mayda fayl ko'p yaratadigan servislar (sessiya, kesh, pochta) uchun inode monitoringi majburiy, va fayl tizimini yaratishda `-N` yoki bytes-per-inode nisbatini ish yukiga moslash kerak (67-dars).

**Log aylantirish mexanizmi.** Log faylni `rm` qilish o'rniga logrotate kabi vosita bilan aylantiring: ilovani faylni qayta ochishga majburlaydigan yoki `copytruncate` ishlatadigan sozlama bilan. Aks holda har "tozalash" disk to'lishini yashiradi, ilova esa o'chirilgan faylga yozishda davom etadi.

**Operatsion buyruqlar.** `lsof -nP +L1 | grep <mount>` (o'chirilgan ochiq fayllar), `df -i` (inode), `du -xh --max-depth=1 <mount> | sort -h` (qaysi katalog katta; `-x` boshqa mount'larni kesadi), `find <mount> -xdev -printf '%h\n' | sort | uniq -c | sort -rn | head` (qaysi katalog ko'p yozuvli). Bu to'rt buyruq "disk to'ldi" navbatchiligining birinchi besh daqiqasi.

**Runbook'da tartib.** Avval inode, keyin df/du farqi, keyin o'chirilgan ochiq fayl, keyin mount ostidagi fayl, so'ng boshqa sabablar (kvota, btrfs metadata, tmpfs chegarasi). Tashxis tartibi sabablar ehtimoli va tekshirish narxi bo'yicha tuzilgan.

**Vaqtinchalik fayl uslubi.** Ochib keyin `unlink` qilib ishlatiladigan vaqtinchalik fayllar jarayon tugaganda yo'qoladi va stale fayl qoldirmaydi. Bu ataylab qo'llanadigan to'g'ri naqsh. Faqat ularning hajmini `du` ko'rmasligini, shuning uchun `df` va `lsof +L1` bilan kuzatish kerakligini unutmang.

## Xulosa

`ENOSPC` bloklar yoki inode'lar tugaganini bildiradi va ikkalasi alohida tekshiriladi: `df` va `df -i`. Joyni nom emas inode ushlab turadi: `unlink` nomni olib tashlaydi, lekin ochiq fayl oxirgi fd yopilguncha joyni egallab turadi. `df` bilan `du` orasidagi farq (`du` daraxtni yurib faqat nomli fayllarni sanaydi) o'chirilgan ochiq fayl (`lsof -nP +L1`, `/proc/PID/fd/N` va `(deleted)`) yoki mount ostidagi fayl belgisi. Joy `: > /proc/PID/fd/N` bilan qaytariladi, ma'lumot `cp /proc/PID/fd/N` bilan qutqariladi, mount ostidagi fayllar rekursiv bo'lmagan bind mount bilan ko'riladi. Doimiy yechim: bloklar va inode'lar uchun alohida monitoring, to'g'ri log aylantirish va tashxis tartibi. Navbatdagi 76-dars I/O modullariga o'tadi: blocking, non-blocking, multiplexing va async.
