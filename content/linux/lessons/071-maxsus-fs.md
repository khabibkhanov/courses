---
n: 71
slug: maxsus-fs
title: "Maxsus fayl tizimlari: tmpfs, procfs, sysfs va overlayfs"
summary: "Hamma fayl tizimi ham diskda yashamaydi. tmpfs xotirada (page cache'da) turadi va memory cgroup limitiga kiradi, procfs va sysfs kernel holatini fayl ko'rinishida o'qish paytida hosil qiladi, overlayfs bir nechta katalogni bittaga birlashtiradi va konteyner image qatlamlarining asosi. Real tajribalarda tmpfs'ning size va nr_inodes limitlari, `/proc/meminfo`dagi Shmem o'sishi, cgroup ichidagi tmpfs yozuvi OOM kill bergani, `/proc` fayllarining 0 bayt o'lchami, overlay'dagi copy-up va whiteout ko'rsatiladi. Laboratoriyada overlay qatlamlari modeli va katalog birlashtirish mashqi bor."
duration: 60
sources:
  - id: k-tmpfs
    note: "mount opsiyalari (size, nr_blocks, nr_inodes), default qiymatlar (size=50%), swap bilan munosabat"
  - id: k-proc
    note: "procfs mount opsiyalari: hidepid, subset (hujjat shu muhitdagi Documentation/filesystems/proc.rst nusxasidan o'qilgan)"
  - id: k-sysfs
    note: "show va store usullari, PAGE_SIZE bufer, bitta qiymat qoidasi"
  - id: k-overlayfs
    note: "lowerdir, upperdir, workdir, copy_up, whiteout va opaque katalog, metacopy"
quiz:
  - q: "Serverda `free -h` 'buff/cache' ustunida 12 GB ko'rsatadi. `echo 3 > /proc/sys/vm/drop_caches` bajarilgandan keyin ham ustun 11 GB'dan pasaymaydi, `/proc/meminfo`da `Shmem` 11 GB atrofida. Nima haqida gap?"
    options:
      - "Page cache buzilgan, kernel'ni qayta yuklash kerak"
      - "Fayllar tezroq o'qilishi uchun kernel cache'ni ataylab ushlab turadi"
      - "Bu RAM'ni tmpfs (yoki shared memory) egallagan: u fayl tizimi nomi bilan ko'rinadigan, lekin diskdagi nusxasi yo'q sahifalar, ularni cache sifatida tashlab bo'lmaydi"
      - "`drop_caches` faqat root bo'lmagan foydalanuvchining cache'ini tozalaydi"
    answer: 2
    explain: "tmpfs sahifalari page cache hisobiga kiradi (`Cached` ichida `Shmem` ham bor), lekin ularning diskda nusxasi yo'q, shuning uchun kernel ularni bo'shata olmaydi (swap bo'lmasa). `drop_caches` faqat qayta o'qish mumkin bo'lgan sahifalarni tashlaydi. `df` bilan tmpfs mount'larini ko'ring va ulardagi fayllarni o'chiring."
  - q: "Pod ichidagi jarayon cgroup limiti 64 MiB bo'lgan konteynerda `/tmp` (tmpfs) ga 100 MiB yozayotganda `Killed` bilan o'ldi. Jarayon o'lgandan keyin ham cgroup'ning `memory.stat` da `shmem` 62 MiB atrofida turibdi. Xotirani qaytarish uchun nima qilish kerak?"
    options:
      - "tmpfs'dagi fayllarni o'chirish yoki tmpfs'ni unmount qilish: sahifalar jarayonga emas, fayl tizimiga tegishli"
      - "Hech narsa: kernel o'lgan jarayonning sahifalarini o'zi qaytaradi"
      - "cgroup limitini oshirish"
      - "`swapoff -a` ishlatish"
    answer: 0
    explain: "tmpfs sahifalari faylga tegishli va uni yaratgan cgroup'ga hisoblanadi (shmem). Jarayon o'lsa ham fayl turaveradi, demak sahifalar ham. Darsdagi tajribada `dd` OOM kill bo'ldi, lekin `blob` fayli 62 MiB bilan qoldi. Limitni oshirish muammoni yashiradi, `swapoff` esa aksincha kerak bo'lmaydi."
  - q: "`ls -l /proc/meminfo` hajmini 0 bayt ko'rsatadi, lekin `cat /proc/meminfo | wc -c` 1503 chiqaradi. Nega?"
    options:
      - "`ls` xato hisoblaydi, haqiqiy hajm 1503"
      - "Fayl sparse (siyrak) va hamma qismi nollardan iborat"
      - "Fayl keshda turadi va `ls` keshni ko'rmaydi"
      - "Fayl diskda yo'q: matn har `read` da kernel funksiyasi tomonidan hosil qilinadi, inode'da esa hajm saqlanmaydi"
    answer: 3
    explain: "procfs fayllarida ma'lumot saqlanmaydi: `read` chaqirilganda kernel o'sha paytdagi holatdan matn quradi (seq_file mexanizmi). Inode'dagi `st_size` 0 qoladi. Shuning uchun `/proc/...` fayllarni faqat oxirigacha `read` qilish kerak, hajmiga tayanib bo'lmaydi (masalan `wc -c`siz `stat`ga ishonish xato)."
  - q: "`/sys/block/vda/queue/scheduler` faylini `cat` qilganda `none [mq-deadline] kyber` chiqadi. Sysfs qoidasiga ko'ra atribut bitta qiymat berishi kerak. Bu fayl haqida qaysi gap to'g'ri?"
    options:
      - "Bu fayl diskda saqlangan konfiguratsiya, qayta yuklashda saqlanadi"
      - "Atribut har `read` da kernel'ning `show()` funksiyasi bilan PAGE_SIZE buferga yoziladi; bu fayl ham ruxsat etilgan qiymatlar ro'yxati va tanlanganini bitta satrda beradi, qiymatni almashtirish uchun nom yoziladi"
      - "Faylga bir nechta qiymat yozib bo'lmaydi, shuning uchun u o'qishga mo'ljallangan"
      - "`cat` har safar kernel'dan uchta alohida atribut o'qiydi"
    answer: 1
    explain: "Sysfs atributi - kernel obyektining `show()` va `store()` funksiyalari. Bufer PAGE_SIZE (x86'da 4096) bo'lgani uchun `stat` o'lchami 4096 ko'rinadi. Qoida 'bitta qiymat yoki bir xil qiymatlar massivi' bo'lib, ro'yxat ko'rinishidagi atributlar ham uchraydi: tanlangan qiymat qavs ichida ko'rsatiladi. Fayl `rw` va yozilganda `store()` ishlaydi, diskda hech narsa saqlanmaydi."
  - q: "Konteyner image'da 2 GB'lik ma'lumotlar bazasi fayli bor (lowerdir). Konteyner ichida jarayon fayl boshiga 1 bayt yozadi. overlay2'da nima bo'ladi va nega bu muammo?"
    options:
      - "Butun 2 GB fayl upperdir'ga nusxalanadi (copy-up), shundan keyin yozuv upperdir'dagi nusxaga tushadi: birinchi yozuv sekin va yozuv qatlami 2 GB'ga o'sadi"
      - "Faqat 1 bayt upperdir'ga yoziladi, qolgani lowerdir'da qoladi"
      - "lowerdir'dagi fayl joyida o'zgaradi va hamma konteynerlarga ko'rinadi"
      - "Yozuv `EROFS` bilan rad etiladi, chunki lowerdir faqat o'qish uchun"
    answer: 0
    explain: "overlayfs fayl bo'yicha ishlaydi: yozish uchun ochilgan lower fayl avval to'liq upperdir'ga nusxalanadi (copy_up). Darsdagi tajribada 8 MiB faylga 1 bayt yozish upper'da 8 MiB fayl hosil qildi. lowerdir hech qachon o'zgarmaydi. Katta, tez-tez yoziladigan fayllar (ma'lumotlar bazasi) volume'da bo'lishi kerak. `metacopy` faqat metadata o'zgarishida to'liq nusxani kechiktiradi."
  - q: "Dockerfile'da bir qatlamda 500 MB fayl qo'shildi, keyingi qatlamda `rm` qilindi. Image hajmi nega kichrayamaydi?"
    options:
      - "Docker o'chirilgan faylni kesh sifatida saqlaydi"
      - "O'chirish buyrug'i faqat fayl nomini o'zgartiradi"
      - "Qatlamlar o'zgarmas: `rm` yuqori qatlamda whiteout (belgi) yaratadi, pastki qatlamdagi 500 MB esa joyida qoladi va image bilan birga yuboriladi"
      - "overlayfs fayllarni arxivlaydi"
    answer: 2
    explain: "Pastki qatlam hech qachon o'zgarmaydi. Birlashtirilgan ko'rinishda fayl yo'qoladi, chunki yuqori qatlamda unga mos `0/0` belgili character device (whiteout) turadi. Disk joyi qaytmaydi. Qo'shish va o'chirishni bitta `RUN` qatlamida bajarish yoki multi-stage build ishlatish kerak."
  - q: "Konteyner ichida `rm -r /data && mkdir /data` bajarildi (`/data` image'da to'la bor edi). Yangi `/data` bo'sh ko'rinadi, image'dagi fayllar qaytib chiqmaydi. overlayfs buni qanday ta'minlaydi?"
    options:
      - "`mkdir` pastki qatlamdagi `/data`ni o'chiradi"
      - "Har bir eski fayl uchun alohida whiteout yaratiladi, yangi katalog esa ularni ko'rmaydi"
      - "Katalog nomi o'zgargan, shuning uchun eski nom ko'rinmaydi"
      - "Yangi katalog upperdir'da opaque deb belgilanadi (`trusted.overlay.opaque=y`) va pastki qatlamdagi shu nomli katalog birlashtirishga qo'shilmaydi"
    answer: 3
    explain: "O'chirilgan va qayta yaratilgan katalog uchun overlayfs upperdir'da katalogga `trusted.overlay.opaque=y` xattr qo'yadi. Opaque katalog bo'lsa lower'dagi shu nomli katalog e'tiborsiz qoldiriladi. Darsdagi tajribada `getfattr` shuni ko'rsatdi. Ichidagi har fayl uchun whiteout kerak emas."
task:
  title: "Overlay katalogini birlashtirish"
  prompt: |
    `overlayList(upper, lower, opaque)` funksiyasini yozing: overlayfs bir katalogni upperdir va lowerdir yozuvlaridan qanday birlashtirib ko'rsatishini modellaydi.

    Kirish: `upper` va `lower` - `{ name, kind }` yozuvlari massivi, `kind` - `"file"`, `"dir"` yoki (faqat upper'da) `"whiteout"`. `opaque` - upper'dagi bu katalog opaque deb belgilanganmi.

    Qoidalar:

    - `opaque` bo'lsa lower butunlay e'tiborsiz qoldiriladi: faqat upper'ning whiteout bo'lmagan yozuvlari ko'rinadi;
    - aks holda upper'ning whiteout bo'lmagan yozuvlari va lower'ning shu nomli whiteout yo'q yozuvlari birlashtiriladi;
    - upper va lower'da bir xil nom bo'lsa, u bir marta chiqadi (upper g'olib);
    - whiteout o'zi hech qachon ro'yxatda ko'rinmaydi, lower'da mos yozuv bo'lmasa ham.

    Natija - nomlar alifbo tartibida saralangan massiv.
  lang: ts
  starter: |
    type Entry = { name: string; kind: "file" | "dir" | "whiteout" };

    function overlayList(upper: Entry[], lower: Entry[], opaque: boolean): string[] {
      // TODO: opaque, whiteout va nom to'qnashuvini hisobga oling
      const names = new Set<string>();
      for (const e of lower) names.add(e.name);
      for (const e of upper) names.add(e.name);
      return [...names].sort();
    }

    const upper: Entry[] = [{ name: "config.txt", kind: "file" }, { name: "del.txt", kind: "whiteout" }, { name: "new.txt", kind: "file" }];
    const lower: Entry[] = [{ name: "config.txt", kind: "file" }, { name: "del.txt", kind: "file" }, { name: "keep.txt", kind: "file" }];
    console.log(overlayList(upper, lower, false));
  solution: |
    type Entry = { name: string; kind: "file" | "dir" | "whiteout" };

    function overlayList(upper: Entry[], lower: Entry[], opaque: boolean): string[] {
      const hidden = new Set(upper.filter((e) => e.kind === "whiteout").map((e) => e.name));
      const names = new Set<string>();
      for (const e of upper) if (e.kind !== "whiteout") names.add(e.name);
      if (!opaque) for (const e of lower) if (!hidden.has(e.name)) names.add(e.name);
      return [...names].sort();
    }

    const upper: Entry[] = [{ name: "config.txt", kind: "file" }, { name: "del.txt", kind: "whiteout" }, { name: "new.txt", kind: "file" }];
    const lower: Entry[] = [{ name: "config.txt", kind: "file" }, { name: "del.txt", kind: "file" }, { name: "keep.txt", kind: "file" }];
    console.log(overlayList(upper, lower, false));
  solutionNotes: |
    - Whiteout upper'dagi yozuv bo'lib, lower'dagi shu nomli yozuvni yashiradi va o'zi ro'yxatga kirmaydi. Shuning uchun avval whiteout nomlari to'planadi, keyin upper'ning oddiy yozuvlari qo'shiladi.
    - Opaque katalogda lower butunlay o'tkazib yuboriladi. Bunday katalogda whiteout kerak emas: u qo'shilishidan oldin lower yozuvlari ko'rinmaydi.
    - Nom to'qnashuvi `Set` bilan hal bo'ladi: bir xil nom bir marta chiqadi, upper versiyasi g'olib (bu yerda faqat nom ko'rinadi, kontent upper'dan olinadi).
    - Real overlayfs'da whiteout `0/0` character device yoki `trusted.overlay.whiteout` xattr'li nol hajmli fayl, opaque esa katalogdagi `trusted.overlay.opaque=y` xattr. Model faqat nomlar ko'rinishini ushlaydi.
  checklist:
    - "Whiteout nomlari lower yozuvlarini yashiradi"
    - "Whiteout o'zi natijada ko'rinmaydi"
    - "Opaque bo'lsa lower yozuvlari qo'shilmaydi"
    - "Bir xil nom ikki marta chiqmaydi"
    - "Natija alifbo tartibida saralangan"
---

## Muammo

Servis Kubernetes'da `OOMKilled` bo'lyapti, lekin `top` ilovaning o'zi limitdan ancha past xotira ishlatganini ko'rsatadi. Sabab: ilova `/tmp` ga katta vaqtinchalik fayllar yozyapti, `/tmp` esa tmpfs va uning sahifalari konteynerning xotira limitiga kiradi. Boshqa holat: image'dan bitta katta fayl o'chirilgan, lekin image kichraymagan. Uchinchi holat: konteyner ichida ma'lumotlar bazasi faylining bitta baytini o'zgartirgan jarayon birinchi yozuvda bir necha soniya "qotib" qoladi. Yana: `ls -l /proc/meminfo` 0 bayt deydi, `cat` esa 1500 baytdan ortiq matn beradi.

Bu holatlarning hammasi bitta savolga olib keladi: fayl tizimi nima uchun diskda bo'lishi shart emas? VFS (64-dars) `open`, `read`, `write` interfeysini beradi, ma'lumot qayerdan kelishini esa fayl tizimining o'zi hal qiladi. Bu darsda shu erkinlikdan foydalanuvchi to'rtta fayl tizimi ko'riladi: xotirada yashaydigan **tmpfs**, kernel holatini fayl qilib ko'rsatadigan **procfs** va **sysfs**, hamda bir necha katalogni birlashtiradigan **overlayfs** (konteyner image qatlamlarining asosi).

## Asosiy g'oya

### tmpfs: page cache'ning o'zi fayl tizimi

Oddiy fayl tizimida fayl sahifasi page cache'da turadi va diskka yoziladi (writeback). tmpfs'da disk yo'q: page cache sahifalarining o'zi fayl ma'lumoti. Sahifa tmpfs'da `Shmem` deb hisoblanadi (`/proc/meminfo`), `Cached` ichiga ham kiradi. Diskdagi nusxasi bo'lmagani uchun kernel bunday sahifani "tashlab" bo'shata olmaydi. Swap yoqilgan bo'lsa, sahifalar swap'ga chiqishi mumkin, aks holda ular RAM'da turadi. Quvvat o'chsa yoki unmount qilinsa hammasi yo'qoladi.

Limitlar mount opsiyalari bilan beriladi: `size` (default tizim RAM'ining 50%, kernel hujjatiga ko'ra), `nr_blocks`, `nr_inodes`. Oxirgisi inode sonini cheklaydi; default'i RAM sahifalari sonining yarmi. Hujjat `size=0` yoki `nr_inodes=0` (cheksiz) holatini tavsiya qilmaydi: cheklanmagan tmpfs butun xotirani egallab olishi mumkin. Bu darsning muhim nuqtasi: **tmpfs xotira cgroup'ga hisoblanadi**. Cgroup v2 `memory.stat`dagi `shmem` maydoni "tmpfs, shm segmentlari, shared anonymous mmap" sahifalarini sanaydi. Demak limitli konteynerda tmpfs'ga yozish ilovaning RAM'idan bir xil ayriladi.

### procfs va sysfs: fayl yo'q, funksiya bor

procfs'da `/proc/meminfo` kabi fayl uchun diskda ham, RAM'da ham saqlangan matn yo'q. `read` chaqirilganda kernel funksiyasi o'sha paytdagi holatdan matn quradi (seq_file mexanizmi, katta natijalar bo'laklab beriladi). Shuning uchun `st_size` har doim 0: inode hajmni bilmaydi. `/proc/<pid>/` kataloglari esa jarayonlar paydo bo'lishi va yo'qolishi bilan dinamik hosil bo'ladi. Mount opsiyalari: `hidepid` boshqa foydalanuvchilarning `/proc/<pid>` kataloglarini yashiradi (`hidepid=1` kirishni taqiqlaydi, `2` yo'q qilib ko'rsatadi), `subset=pid` esa tizim fayllarini yashirib, faqat jarayon kataloglarini qoldiradi. `/proc/sys` esa sysctl parametrlari: yozish orqali kernel sozlanadi.

sysfs boshqacha tuzilgan: har kernel obyekti (qurilma, drayver, shina, modul) katalog, uning atributi esa fayl. Atributga `read` kelganda obyektning `show()` funksiyasi PAGE_SIZE hajmli buferni to'ldiradi, `write` kelganda `store()` chaqiriladi. Qoida: atribut bitta qiymat yoki bir xil qiymatlar massivini beradi. Shuning uchun sysfs fayllari kichik va skript bilan o'qish uchun qulay: `cat /sys/block/vda/queue/rotational` bitta raqam beradi. Bufer to'liq bo'lgani uchun `stat` o'lchami 4096 ko'rinadi, sysfs faylini ham o'lchamiga qarab emas, oxirigacha o'qib ishlatish kerak.

### overlayfs: qatlamlar

overlayfs bir nechta katalogni bitta ko'rinishga birlashtiradi: bir yoki ko'p **lowerdir** (faqat o'qiladi), bitta **upperdir** (yoziladi) va **workdir** (upper bilan bir fayl tizimida, atomik amallar uchun ishchi katalog). Birlashgan ko'rinishda fayl yoki katalog yuqoridan pastga qidiriladi: upperdir'da topilsa o'sha, aks holda lowerdir'dagisi. Konteyner image'ning qatlamlari lowerdir'lar, konteynerning yozuv qatlami upperdir.

```mermaid
graph TD
    M["merged (konteyner ko'radigan ko'rinish)"]
    U["upperdir: yozuv qatlami"]
    L1["lowerdir: image qatlami 2"]
    L2["lowerdir: image qatlami 1"]
    M --> U
    U -->|"topilmasa"| L1
    L1 -->|"topilmasa"| L2
```

Yozish qoidasi uch bo'lakdan iborat.

**copy-up.** Lower'dagi faylni yozish uchun ochsangiz (yoki metadata'sini o'zgartirsangiz), overlayfs avval uni to'liq upperdir'ga nusxalaydi, so'ng yozuv shu nusxaga tushadi. Keyingi operatsiyalar to'g'ridan-to'g'ri upper faylga boradi. Hardlink yaratish ham copy-up talab qiladi, symlink esa yo'q.

**Whiteout.** Lower'dagi faylni o'chirib bo'lmaydi (u o'qish uchun). Shuning uchun upperdir'da shu nomli maxsus yozuv yaratiladi: `0/0` raqamli character device (yoki `trusted.overlay.whiteout` xattr'li nol hajmli fayl). Birlashtirishda shu nomli lower yozuvi ko'rinmaydi.

**Opaque katalog.** Katalog o'chirilib, shu nom bilan qayta yaratilsa, lower'dagi eski mazmun ko'rinmasligi kerak. Buning uchun yangi katalog upperdir'da `trusted.overlay.opaque=y` xattr bilan belgilanadi: birlashtirishda uning lower tomoni e'tiborsiz qoldiriladi.

## Chuqurroq: ichki tafsilotlar va chegaralar

### tmpfs va xotira

tmpfs hajmi dinamik: fayllar bo'lsa o'sadi, o'chirilsa kichrayadi. `size` faqat yuqori chegara. Bu limit to'lsa yozuv `ENOSPC` bilan tugaydi, lekin undan oldin cgroup limiti ishlashi mumkin: bu holda yozayotgan jarayon OOM kill bo'ladi. Fayl o'chirilmaguncha sahifalar cgroup hisobida qoladi. `nr_inodes` ham alohida limit: u tugasa ham `ENOSPC` keladi (disk to'lishi mavzusida bu "inode tugashi" bilan bir xil alomat, 75-dars). Kubernetes'dagi `emptyDir` `medium: Memory` bilan tmpfs yaratadi va uning hajmi konteyner xotira limitiga kiradi: tmpfs'ga yozilgan 300 MiB ilovaning xotirasidan ayriladi.

### procfs va sysfs: nimaga tayanib bo'ladi

Bu fayllarning formati kernel versiyasi bilan o'zgarishi mumkin, lekin ko'plab qismlar ABI deb hisoblanadi (`/proc/meminfo`, `/proc/<pid>/status`, `/sys/class/net/<if>/...`). Bitta `read`da hosil bo'lgan matn izchil (bitta lahzadagi), lekin ikki alohida fayl (masalan `/proc/<pid>/stat` va `/proc/<pid>/status`) bir-biriga mos holat bermasligi mumkin. Katta fayllarni bir necha `read` bilan o'qiyotganda ham matn bo'laklarga ajraladi. sysfs'da atribut yozishda butun bufer bir `write`da berilishi kerak, kernel esa qiymat yaroqsiz bo'lsa xato qaytaradi (`EINVAL`). `/sys` ni skript yozayotganda `echo` bilan yozish odatiy, lekin natijani qayta o'qib tekshirish kerak.

### overlayfs'ning narxlari

- **Birinchi yozuv narxi.** Copy-up fayl hajmiga proporsional: 8 MiB fayl uchun 8 MiB nusxa, 2 GB uchun 2 GB. Bu birinchi yozuvda kechikish va yozuv qatlamida joy sarfi beradi. `metacopy=on` opsiyasi faqat metadata o'zgarganda (`chown`, `chmod`) ma'lumot nusxasini kechiktiradi, kontent yozilganda baribir to'liq nusxalanadi.
- **Qatlamlar o'zgarmas.** Lower'dagi fayl o'chirilganda joy qaytmaydi: image'dagi baytlar o'zida qoladi, yuqorida faqat whiteout turadi.
- **Katalog nomini o'zgartirish.** Lower'dagi (yoki birlashgan) katalogni `rename` qilish default'da `EXDEV` bilan rad etiladi (`redirect_dir` yoqilmagan bo'lsa). `mv` bunday xatoni kutadi va katalogni nusxalab, eskisini o'chirishga o'tadi, boshqa dasturlar esa xatoni qayta ishlamasligi mumkin.
- **Workdir upperdir bilan bir fayl tizimida bo'lishi shart** (hujjatdagi talab). Opaque va whiteout xattr'larga tayanadi, shuning uchun upper fayl tizimi xattr'ni qo'llab-quvvatlashi kerak.
- **Hardlink va inode raqamlari** copy-up bilan o'zgarishi mumkin, shuning uchun inode raqamiga tayanadigan dasturlar (backup, ba'zi build tizimlari) overlay'da kutilmagan natija berishi mumkin.

## Misol: real tajribalar va model

### tmpfs: limitlar va Shmem

64 MiB va 1000 inode limitli tmpfs yaratdik, `/proc/meminfo`ni oldin va keyin ko'rdik:

```bash
mount -t tmpfs -o size=64m,nr_inodes=1000 l71tmpfs /tmp/l71t
df -h /tmp/l71t | tail -1; df -i /tmp/l71t | tail -1
grep -E "^(Cached|Shmem):" /proc/meminfo
head -c 40M /dev/zero > /tmp/l71t/blob
grep -E "^(Cached|Shmem):" /proc/meminfo
df -h /tmp/l71t | tail -1
dd if=/dev/zero of=/tmp/l71t/blob2 bs=1M count=40
```

```text
l71tmpfs         64M     0   64M   0% /tmp/l71t
l71tmpfs         1000     1   999    1% /tmp/l71t
Cached:           925844 kB
Shmem:             16684 kB
Cached:           966780 kB
Shmem:             57620 kB
l71tmpfs         64M   40M   24M  63% /tmp/l71t
25+0 records in
24+0 records out
25165824 bytes (25 MB, 24 MiB) copied, 0.00809184 s, 3.1 GB/s
```

(Chiqish qisqartirilgan: faqat kerakli qatorlar.) 40 MiB yozilgach `Shmem` 40936 kB o'sdi va `Cached` aynan shuncha: tmpfs `Cached`ning ichida. Ikkinchi `dd` 24 MiB'dan keyin to'xtadi, chunki `size=64m` to'ldi. Bo'sh fayllar bilan inode limitini ham tekshirdik: 997-faylda `No space left on device` chiqdi, `df -i` esa `1000 1000 0 100%` ko'rsatdi. Joy bo'sh bo'lmasa ham, inode tugasa ham xato bir xil `ENOSPC`.

### cgroup ichidagi tmpfs

Xotira cgroup'i (`memory.limit_in_bytes` 64 MiB) yaratib, `dd` ni uning ichida 256 MiB'li tmpfs'ga 100 MiB yozdirdik:

```bash
echo 64M > /sys/fs/cgroup/memory/l71/memory.limit_in_bytes
bash -c 'echo $$ > /sys/fs/cgroup/memory/l71/cgroup.procs; dd if=/dev/zero of=/tmp/l71t/blob bs=1M count=100'
df -h /tmp/l71t | tail -1
grep -E "^(cache|rss|shmem) " /sys/fs/cgroup/memory/l71/memory.stat
dmesg | tail -1
```

```text
/bin/bash: line 3: 25284 Killed                  bash -c 'echo $$ > ...'
l71tmpfs        256M   63M  194M  25% /tmp/l71t
cache 65441792
rss 0
shmem 65441792
[ 2744.980534] Memory cgroup out of memory: Killed process 25285 (dd) total-vm:3796kB, anon-rss:1024kB, file-rss:1688kB, shmem-rss:0kB, UID:0 pgtables:52kB oom_score_adj:0
```

`dd` ning o'z xotirasi atigi 1 MiB (`anon-rss:1024kB`), lekin cgroup'ning 64 MiB limiti tmpfs sahifalari bilan to'ldi va kernel `dd` ni o'ldirdi. Jarayon yo'q, fayl esa 63 MiB bilan qolgan va cgroup'da `shmem 65441792` bayt (rss 0) hisoblanyapti. Sahifalar faylga tegishli. Tozalash: faylni o'chirish. Bu cgroup v1 (bu mashinada hybrid rejim); v2'da maydon nomlari `memory.stat`da xuddi shunday (`shmem`).

### procfs va sysfs: hajmi 0, matni bor

```bash
stat -c '%n size=%s blocks=%b' /proc/meminfo /sys/block/vda/queue/rotational
cat /proc/meminfo | wc -c
strace -e trace=openat,fstat,read cat /proc/loadavg
cat /sys/block/vda/queue/scheduler
```

```text
/proc/meminfo size=0 blocks=0
/sys/block/vda/queue/rotational size=4096 blocks=0
1503
openat(AT_FDCWD, "/proc/loadavg", O_RDONLY) = 3
fstat(3, {st_mode=S_IFREG|0444, st_size=0, ...}) = 0
read(3, "1.50 0.69 0.28 3/289 25902\n", 131072) = 27
read(3, "", 131072) = 0
none [mq-deadline] kyber
```

(`stat` va `strace` qatorlari to'liq chiqishdan qisqartirilgan.) `st_size=0` bo'lsa ham `read` 27 bayt qaytardi, keyingi `read` esa 0 (EOF). sysfs atributi 4096 deb ko'rinadi, ichida esa bir qator. `scheduler` faylida tanlangan qiymat `[mq-deadline]` qavs ichida, qolganlari tanlash mumkin bo'lganlar.

### overlayfs: copy-up va whiteout

Bir lower katalog (kichik fayllar va 8 MiB `big.bin`), bo'sh upper va work bilan overlay mount qildik:

```bash
mount -t overlay l71ov -o lowerdir=lower,upperdir=upper,workdir=work merged
echo "edited" >> merged/config.txt
rm merged/del.txt
echo new > merged/new.txt
printf 'Z' | dd of=merged/big.bin bs=1 seek=100 conv=notrunc
ls -la upper
```

```text
-rw-r--r-- 1 root root 8388608 Dec 15 17:47 big.bin
-rw-r--r-- 1 root root      20 Dec 15 17:47 config.txt
c--------- 2 root root    0, 0 Dec 15 17:47 del.txt
-rw-r--r-- 1 root root       4 Dec 15 17:47 new.txt
```

(`total` va `.`, `..` qatorlari tushirilgan.) Natijalar: `big.bin` ga yozilgan **bitta bayt** upperdir'da 8 MiB (8388608) faylni hosil qildi: bu copy-up. `config.txt` ning 13 baytlik original matniga qo'shilgan "edited" bilan 20 bayt bo'ldi, `del.txt` esa `c 0, 0` character device (whiteout) bo'ldi, `lower/del.txt` esa joyida qoldi. `new.txt` faqat upperda. Katalog bilan ham tekshirdik:

```bash
rm -r merged/dir && mkdir merged/dir && echo b > merged/dir/b
getfattr -d -m 'trusted.overlay' upper/dir
```

```text
# file: tmp/l71o/upper/dir
trusted.overlay.opaque="y"
```

Qayta yaratilgan `dir` birlashtirilgan ko'rinishda faqat `b` ni ko'rsatdi, lower'dagi `a` ko'rinmadi: katalog opaque deb belgilangan.

### Laboratoriya: overlay qatlamlari

Modelda qatlam - `yo'l -> matn` jadvali, whiteout - `null`. Yozish, o'chirish va ko'rinishni model qiladi, copy-up bilan nusxalangan baytlarni sanaydi.

```os run
type Layer = Map<string, string | null>; // null - whiteout
const lower: Layer = new Map<string, string | null>([
  ["/config.txt", "lower-config\n"], ["/del.txt", "lower-del\n"], ["/keep.txt", "lower-keep\n"], ["/big.bin", "B".repeat(8192)],
]);
const upper: Layer = new Map();
let copied = 0;

function copyUp(p: string) {
  if (!upper.has(p) && lower.has(p)) { upper.set(p, lower.get(p)!); copied += lower.get(p)!.length; }
}
const patch = (p: string, at: number, ch: string) => { copyUp(p); const s = upper.get(p) ?? lower.get(p) ?? ""; upper.set(p, s.slice(0, at) + ch + s.slice(at + 1)); };
const append = (p: string, s: string) => { copyUp(p); upper.set(p, (upper.get(p) ?? "") + s); };
const remove = (p: string) => { if (lower.has(p)) upper.set(p, null); else upper.delete(p); };
const merged = () => [...new Set([...lower.keys(), ...upper.keys()])].filter((p) => upper.get(p) !== null).sort();

append("/config.txt", "edited\n");
remove("/del.txt");
append("/new.txt", "new\n");
patch("/big.bin", 100, "Z");

console.log("birlashgan ko'rinish:", merged().join(" "));
os.table([...upper].map(([p, v]) => ({ yo_l: p, upperda: v === null ? "whiteout" : `fayl, ${v.length} bayt` })));
console.log("copy-up bilan nusxalangan:", copied, "bayt; lower o'zgarmadi:", lower.get("/del.txt") === "lower-del\n" && lower.get("/big.bin")![100] === "B");
```

```text
birlashgan ko'rinish: /big.bin /config.txt /keep.txt /new.txt
 yo_l        | upperda
-------------+-----------------
 /config.txt | fayl, 20 bayt
 /del.txt    | whiteout
 /new.txt    | fayl, 4 bayt
 /big.bin    | fayl, 8192 bayt
copy-up bilan nusxalangan: 8205 bayt; lower o'zgarmadi: true
```

Model real tajribaga mos: 1 baytlik `patch` 8192 baytlik fayl hosil qildi (real tajribada 8 MiB), `del.txt` whiteout bo'ldi va lower'dagi nusxa saqlandi. Model whiteout'ni `null` deb ifodalaydi, real tizimda u `0/0` character device. Model ko'p qatlamli lower, xattr, opaque va inode raqamlarini hisobga olmaydi.

### Mashq: overlay katalogini birlashtirish

Whiteout lower yozuvini yashiradi, opaque katalog esa butun lower'ni. `overlayList`ni to'ldiring.

```os run
type Entry = { name: string; kind: "file" | "dir" | "whiteout" };

function overlayList(upper: Entry[], lower: Entry[], opaque: boolean): string[] {
  // TODO: opaque, whiteout va nom to'qnashuvini hisobga oling
  const names = new Set<string>();
  for (const e of lower) names.add(e.name);
  for (const e of upper) names.add(e.name);
  return [...names].sort();
}

const upper: Entry[] = [{ name: "config.txt", kind: "file" }, { name: "del.txt", kind: "whiteout" }, { name: "new.txt", kind: "file" }];
const lower: Entry[] = [{ name: "config.txt", kind: "file" }, { name: "del.txt", kind: "file" }, { name: "keep.txt", kind: "file" }];
console.log(overlayList(upper, lower, false));
```

```os test
const f = (n: string) => ({ name: n, kind: "file" as const });
const w = (n: string) => ({ name: n, kind: "whiteout" as const });
const same = (a: string[], b: string[]) => JSON.stringify(a) === JSON.stringify(b);
check("upper va lower birlashadi, takror bir marta", () => same(overlayList([f("a"), f("b")], [f("b"), f("c")], false), ["a", "b", "c"]));
check("whiteout lower yozuvini yashiradi va o'zi ko'rinmaydi", () => same(overlayList([w("x")], [f("x"), f("y")], false), ["y"]));
check("lower'da yo'q nomli whiteout ko'rinmaydi", () => same(overlayList([w("zzz"), f("a")], [f("b")], false), ["a", "b"]));
check("opaque katalogda lower e'tiborsiz", () => same(overlayList([f("b")], [f("a"), f("c")], true), ["b"]));
check("natija alifbo tartibida", () => same(overlayList([f("m"), f("a")], [f("z"), f("c")], false), ["a", "c", "m", "z"]));
check("opaque va whiteout birga ishlaydi", () => same(overlayList([w("a"), f("q")], [f("a"), f("b")], true), ["q"]));
```

## Qachon qo'llamaslik kerak

**tmpfs'ga katta yoki cheksiz ma'lumot.** tmpfs RAM, shuning uchun `/tmp`ga yuzlab MiB fayl yozadigan jarayonlar (build artefaktlari, yuklab olingan fayllar, katta log buferlari) xotira limitiga uriladi. Hajmni `size=` bilan cheklang va konteynerda xotira limitini tmpfs bilan birga hisoblang. Hisob va unmount'siz o'chirilmagan fayllar xotirani tutib turadi.

**Muhim ma'lumotni tmpfs'da saqlash.** tmpfs qayta yuklash, unmount yoki konteyner qayta ishga tushishida yo'qoladi. Sessiyalar, navbatlar yoki "keyin o'qiladigan" ish fayllari uchun u mos emas. `/dev/shm` ham shu qoida bo'yicha ishlaydi.

**Katta, tez-tez yoziladigan fayllarni overlayfs'da saqlash.** Ma'lumotlar bazasi fayllari, kesh va yuklanadigan katta fayllar konteynerning yozuv qatlamida copy-up sabab sekin boshlanadi va qatlamni shishiradi. Ularni volume yoki bind mount'ga qo'ying (72-dars).

**"O'chirsam, image kichrayadi" tasavvuri.** Qatlam o'zgarmas: oldingi qatlamda qo'shilgan fayl keyingi qatlamda o'chirilsa ham image'da qoladi. Katta vaqtinchalik fayllarni bitta qatlamda yarating va o'chiring yoki multi-stage build ishlating.

**`/proc` va `/sys` faylini hajmiga qarab o'qish.** `stat` 0 yoki 4096 beradi, haqiqiy matn boshqacha. Faylni oxirigacha `read` qiling. Bundan tashqari, bu fayllarning format barqarorligi hujjatda aytilgandan kengroq emas: `/proc`dagi matnni regex bilan olishda format o'zgarishiga tayyor bo'ling.

## Production'da

- `findmnt -t tmpfs,overlay -o TARGET,FSTYPE,SIZE,USED,OPTIONS` va `df -h -t tmpfs`: qaysi tmpfs mount'lari bor, hajmi va bandligi. Konteyner xotirasi: `memory.stat` dagi `shmem` va `file` maydonlari, `memory.events` dagi `oom_kill`.
- `free -h` dagi `buff/cache` ni yaxshilab o'qing: ichida `Shmem` (tmpfs) bor. Qaytarib bo'ladigan cache: `Cached - Shmem`.
- Kubernetes: `emptyDir.medium: Memory` va `sizeLimit`ni xotira limiti bilan birga rejalashtiring.
- Overlay'ning yozuv qatlami: `docker diff` (yoki upperdir'ni to'g'ridan-to'g'ri ko'rish) qaysi fayllar copy-up bo'lganini ko'rsatadi. Katta fayllar ro'yxatida chiqsa, ularni volume'ga ko'chiring.
- `/proc` va `/sys` skriptlarda: `read` oxirigacha, har safar yangi o'qish. `hidepid=2` va `subset=pid` konteyner xavfsizligini oshirishi mumkin, lekin monitoring agentlari uchun `gid=` bilan istisno kerak bo'lishi mumkin.
- `dmesg` da `Memory cgroup out of memory` qatori: o'ldirilgan jarayonning `anon-rss` va `shmem-rss` qiymatlarini ko'ring. Jarayon kichik bo'lsa, tmpfs'ni qidiring.

## Xulosa

- tmpfs - xotirada yashaydigan fayl tizimi: sahifalar `Shmem` va `Cached`da ko'rinadi, diskda nusxasi yo'q, cgroup xotira limitiga kiradi va process o'lsa ham fayl bilan qoladi.
- procfs va sysfs'da fayl ma'lumoti saqlanmaydi: har `read` kernel funksiyasini chaqiradi. `st_size` 0 (proc) yoki 4096 (sysfs) ma'no bermaydi, oxirigacha o'qing.
- overlayfs lowerdir'larni o'zgartirmaydi: yozuv copy-up (butun fayl nusxasi), o'chirish whiteout, qayta yaratilgan katalog opaque xattr bilan ifodalanadi.
- Konteynerda katta fayllarni overlay yozuv qatlamida o'zgartirmang, o'chirish image'ni kichraytirmaydi: qatlamlar o'zgarmas.
- Muammo belgilari: `OOMKilled` va kichik `anon-rss`, `buff/cache` pasaymasligi (`Shmem`), birinchi yozuvda kechikish (copy-up), `ENOSPC` joy bo'sh bo'lsa ham (`nr_inodes`).
- O'lchang: `df -h -t tmpfs`, `/proc/meminfo` (`Shmem`), cgroup `memory.stat`, `findmnt -t overlay`, `getfattr -d -m trusted.overlay`.
