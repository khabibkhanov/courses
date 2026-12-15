---
n: 82
slug: qurilmalar
title: 'Qurilmalar va drayverlar: /dev, udev va kernel modullar'
summary: 'Qurilma fayli nom bilan emas, (tur, major, minor) bilan aniqlanishi haqiqiy /proc/devices, ls -l va mknod bilan ko''rsatiladi: /tmp ichidagi mknod c 1 3 fayli /dev/null kabi ishlaydi, drayveri yo''q major 99 ochilganda ENXIO beradi. Kernel qurilmani sysfs''ga qo''shishi, devtmpfs /dev tugunini udev''siz yaratishi (/dev/loop82 mode 0600) va netlink uevent oqimi (add, change, remove, SEQNUM, sintetik SYNTH_UUID) o''z loop qurilmasida tinglab ko''riladi. Udev qoidalari sintaksisi systemd 255 paketidagi haqiqiy qatorlar bilan o''qiladi (==, =, +=, GOTO/LABEL, TEST). Modul bog''liqliklari tartibi, imzo siyosati (permissive va sig_enforce, taint E 8192, ENOKEY) kernel hujjatlari bo''yicha modellanadi; bu mashina CONFIG_MODULES siz yig''ilgan, drayverlar ichiga qurilgan. Modellarda (tur, major) qidiruvi, udev qoida mosligi va modprobe tartibi, mashqda modul yuklash tartibi yoziladi.'
duration: 55
sources:
- id: k-driver-model
  note: 'driver-api/driver-model hujjatlari: qurilma, drayver va bus obyektlari, sysfs''dagi driver symlink''i va bog''lanish g''oyasi'
- id: udev-man
  note: udev(7) sahifasi bu mashinada yo'q, shuning uchun qoida sintaksisi systemd 255.4 paketidagi haqiqiy .rules fayllaridan (99-systemd, 70-uaccess, 71-seat) o'qildi; qoida fayllar tartibi va qatlamlari tekshirilmagan
- id: k-devices
  note: 'admin-guide/devices.txt: major raqamlar ro''yxati, 234-254 dinamik ajratish, block 240-254 va 259 (Block Extended Major)'
- id: k-module-signing
  note: 'admin-guide/module-signing.rst: imzo tekshiruvi kernelda, permissive va sig_enforce rejimlari, taint E; qo''shimcha: init_module(2) ENOKEY, tainted-kernels.rst, kernel_lockdown(7)'
quiz:
- q: Darsda `mknod l82null c 1 3` bilan `/tmp` ichida fayl yaratildi. U `/dev/null` bilan qanday bog'liq?
  options:
  - Fayl nomi `null` emas, shuning uchun u oddiy fayl kabi ishlaydi va yozilgan bayt saqlanadi
  - '`mknod` faqat `/dev` ichida ishlaydi, boshqa katalogda xato beradi'
  - 'Qurilmani (tur, major, minor) aniqlaydi, nom yoki katalog emas: yangi fayl ham `mem` drayveriga boradi, yozilgan bayt tashlanadi va hajm 0 qoladi'
  - Yangi fayl `/dev/null` ga qattiq havola (hard link) bo'ladi va uning inode'ini ulashadi
  answer: 2
  explain: Qurilma fayli inode'da faqat tur, major va minor saqlaydi; `open()` paytida kernel (tur, major) bo'yicha drayverni topadi. Mashinada `echo salom > l82null` muvaffaqiyatli bo'ldi, hajm 0 qoldi, ikkala tugun jadvalda bir xil `c1:3` identifikatori ostida. `mknod` istalgan katalogda ishlaydi (CAP_MKNOD bo'lsa) va yangi inode yaratadi, hard link emas.
- q: Bu mashinada udevd ishlamaydi (`pgrep` bo'sh, `/run/udev` yo'q), lekin `LOOP_CTL_ADD 82` dan keyin `/dev/loop82` paydo bo'ldi (mode 0600, major 7, minor 82). Uni kim yaratdi?
  options:
  - 'Kernelning `devtmpfs` fayl tizimi: qurilma ro''yxatdan o''tganda tugun o''zi yaratiladi; udev bo''lsa nom, ruxsat va symlink''larni keyin sayqallaydi'
  - '`systemd-udevd` fon rejimida'
  - Shell `mknod` chaqirdi
  - '`losetup` buyrug''i'
  answer: 0
  explain: '`/dev` bu `devtmpfs on /dev type devtmpfs` va `CONFIG_DEVTMPFS_MOUNT=y`: kernelning o''z fayl tizimi tugunni qurilma qo''shilganda yaratadi va o''chirilganda olib tashlaydi (`LOOP_CTL_REMOVE` dan keyin `/dev/loop82` yo''qoldi). Hodisalar tinglovchisi `add` va `remove` ni ko''rdi, lekin udev jarayoni yo''q. Udev esa qo''shimcha siyosatni qo''shadi: nomlar, ruxsatlar, tag''lar.'
- q: '`mknod l82bad c 99 7` muvaffaqiyatli bo''ldi, lekin `cat l82bad` ''No such device or address'' berdi. Sabab nima?'
  options:
  - Root huquqi yetmadi, `mknod` ruxsat bermadi
  - Fayl bo'sh bo'lgani uchun `cat` xato beradi
  - Fayl tizimi faqat o'qish rejimida ulangan
  - Tugun yaratish faqat inode yozadi; `open()` paytida kernel (character, 99) uchun drayver topmaydi va `ENXIO` qaytaradi, chunki `/proc/devices` da 99 yo'q
  answer: 3
  explain: 'open(2): `ENXIO` ... ''The file is a device special file and no corresponding device exists''. Tugun yaratilishi bilan drayver mavjudligi bog''liq emas: `ls -l` da `l82bad` ko''rinib turibdi (muvaffaqiyatli `mknod`). Yaratish huquqi bor edi, aks holda `mknod` o''zi xato berardi; fayl tizimi yozuvga ochiq edi, chunki boshqa tugunlar yaratildi.'
- q: '`echo change > /sys/block/loop82/uevent` bajarilganda netlink tinglovchisi nimani ko''radi?'
  options:
  - Qurilma qayta ulanadi va `remove`, `add` hodisalari ketma-ket keladi
  - 'Kernel yangi `SEQNUM` bilan `change` hodisasini yuboradi va unda `SYNTH_UUID` bor: tinglovchi qoidalarni qayta qo''llashi mumkin, qurilma holati o''zgarmaydi'
  - '`change` matni faylda saqlanadi va keyingi o''qishda ko''rinadi, hodisa chiqmaydi'
  - 'Hech narsa: `uevent` fayli faqat o''qiladi, yozish xato beradi'
  answer: 1
  explain: Darsdagi tinglovchi shu qadamda `change@/devices/virtual/block/loop82` ni `SEQNUM=1046 SYNTH_UUID=0` bilan oldi. Sysfs `uevent` fayli o'qilganda joriy xususiyatlarni beradi, yozilganda sintetik hodisa chiqaradi. Qurilma qayta ulanmaydi va faylga matn saqlanmaydi.
- q: 'Qoida: `SUBSYSTEM=="block", KERNEL=="loop[0-9]*", ENV{DEVTYPE}=="disk", TEST!="loop/backing_file", ENV{SYSTEMD_READY}="0"`. U nima qiladi?'
  options:
  - Har bir block qurilmada `SYSTEMD_READY` ni `loop/backing_file` qiymatiga tenglaydi
  - '`loop/backing_file` faylini o''chiradi va keyin `SYSTEMD_READY=0` yozadi'
  - 'Block subsystem, nomi `loop` va raqamdan iborat, `DEVTYPE=disk` hodisada sysfs''da `loop/backing_file` yo''q bo''lsa `SYSTEMD_READY=0` belgilaydi: fayli ulanmagan loop qurilma ''tayyor emas'''
  - Faqat `remove` hodisasida ishlaydi va qurilmani sistemadan o'chiradi
  answer: 2
  explain: '`==` va `!=` shartlar (hammasi bajarilishi kerak), oxirgi `=` esa qiymat beradi. `TEST!=` sysfs''da fayl yo''qligini tekshiradi. Modelda `add loop82 (fayl ulanmagan)` shu qoidani ishlatib `SYSTEMD_READY=0` berdi, `backing_file` paydo bo''lganda esa qoida mos kelmadi. Qoida fayl o''chirmaydi va `remove` uchun yozilmagan (u uchun alohida `GOTO` bor).'
- q: Kernel permissive rejimda (`sig_enforce` yo'q), keyin `module.sig_enforce=1` bilan ishga tushdi. Imzosi yo'q modul va imzosi mos kelmagan modul uchun natija qanday?
  options:
  - 'Permissive: imzosiz modul yuklanadi va taint `E` qo''yiladi; `sig_enforce=1`: rad etiladi. Imzosi mos kelmagan yoki o''qib bo''lmaydigan modul har ikki rejimda rad etiladi'
  - Ikkala rejimda ham imzosiz modul yuklanadi, faqat `sig_enforce=1` da ogohlantirish chiqadi
  - Permissive rejimda imzosi mos kelmagan modul ham yuklanadi, chunki faqat imzo yo'qligi tekshiriladi
  - '`sig_enforce=1` da imzosiz modul yuklanadi, permissive''da esa rad etiladi'
  answer: 0
  explain: 'module-signing.rst: permissive rejimda kalitsiz yoki imzosiz modul ruxsat etiladi, lekin kernel va modul taint (`E`) oladi; majburiy rejimda faqat kaliti ma''lum va to''g''ri imzolangan modul yuklanadi. ''Kaliti bor, lekin imzo mos kelmaydi'' va ''imzo o''qib bo''lmaydi'' holatlari hujjatga ko''ra har doim rad etiladi. tainted-kernels.rst: `E` bu 13-bit, qiymati 8192.'
- q: Bu mashinada `lsmod`, `modprobe` va `/proc/modules` yo'q, lekin `/sys/module/virtio_blk/parameters` mavjud. Nima uchun?
  options:
  - 'Sysfs xato ko''rsatmoqda: modul yuklanmagan'
  - '`virtio_blk` yuklangan modul, faqat `lsmod` o''rnatilmagan'
  - '`/proc/modules` yashirin, root uchun ham ko''rinmaydi'
  - 'Kernel `CONFIG_MODULES` siz yig''ilgan: `virtio_blk` ichiga qurilgan (built-in), shuning uchun sysfs''da parametrlari ko''rinadi, lekin yuklanadigan modul, `/proc/modules` va `modules.dep` yo''q'
  answer: 3
  explain: '`zcat /proc/config.gz` da `# CONFIG_MODULES is not set`, `/lib/modules` yo''q, `/sys/module` da 85 ta yozuv (built-in drayverlar parametrlari bilan). Yuklanadigan modul bo''lmaganda `init_module` ham, `/proc/modules` ham ma''nosiz. Sysfs obyekti drayver mavjudligini ko''rsatadi, modul sifatida yuklanganini emas.'
task:
  title: Modul yuklash tartibi
  prompt: |
    `modprobe` modullarni bog'liqliklari bilan to'g'ri tartibda yuklaydi. `loadOrder(deps, target, loaded)` funksiyasini yozing.

    - `deps`: modul nomidan uning bog'liqliklari ro'yxatiga lug'at (jadvalda yo'q modul bog'liqliksiz hisoblanadi).
    - `target`: yuklanishi kerak bo'lgan modul; `loaded`: allaqachon yuklanganlar ro'yxati.
    - Natija: yuklash tartibi massivi. Bog'liqliklar o'zidan oldin turadi (bog'liqliklar ro'yxati tartibida), har modul bir marta, `loaded` dagilar o'tkazib yuboriladi.
    - Bog'liqlik sikli bo'lsa (`a` -> `b` -> `a`) `null` qaytaring.
    - `target` allaqachon yuklangan bo'lsa bo'sh massiv qaytaring.
  lang: ts
  starter: |
    function loadOrder(deps: Record<string, string[]>, target: string, loaded: string[]): string[] | null {
      // TODO: bog'liqliklar birinchi, takrorlarsiz; yuklanganlarni o'tkazib yuboring; sikl bo'lsa null
      return loaded.includes(target) ? [] : [target];
    }

    const chain = { a: ["b"], b: ["c"], c: [] };
    console.log(loadOrder(chain, "a", []));
  solution: |
    function loadOrder(deps: Record<string, string[]>, target: string, loaded: string[]): string[] | null {
      const done = new Set(loaded);
      const visiting = new Set<string>();
      const out: string[] = [];
      let cycle = false;
      function visit(m: string): void {
        if (done.has(m) || cycle) return;
        if (visiting.has(m)) { cycle = true; return; }   // sikl: modul o'z bog'liqligi orqali o'ziga qaytdi
        visiting.add(m);
        for (const d of deps[m] ?? []) visit(d);          // avval bog'liqliklar
        visiting.delete(m);
        done.add(m);
        out.push(m);
      }
      visit(target);
      return cycle ? null : out;
    }

    const chain = { a: ["b"], b: ["c"], c: [] };
    console.log(loadOrder(chain, "a", []));
  solutionNotes: |-
    - Chuqurlik bo'yicha qidiruv (DFS): modulni natijaga qo'shishdan oldin uning hamma bog'liqliklariga kiriladi; bu bog'liqlik avval turishini kafolatlaydi. `done` to'plami olmos shaklidagi umumiy bog'liqlikni (`d`) faqat bir marta yuklaydi va `loaded` ni ham o'z ichiga oladi.
    - Sikl aniqlash uchun alohida `visiting` to'plami kerak: hozir yo'lda turgan modulga qaytib kelish siklni bildiradi. `done` bilan bu ikki holatni aralashtirib bo'lmaydi.
    - Haqiqiy `modprobe` ham `depmod` yaratgan `modules.dep` bo'yicha bog'liqliklarni oldin yuklaydi; bu mashinada ular yo'q, shuning uchun darsda o'quv jadvali ishlatilgan.
    - Bu faqat tartib: imzo siyosati (permissive va `sig_enforce`) ham har modul uchun alohida qo'llanadi va xatoda keyingi modullar yuklanmay qolishi mumkin.
  checklist:
  - Bog'liqliklar modulning o'zidan oldin natijaga qo'shiladi
  - Umumiy bog'liqlik (olmos) faqat bir marta chiqadi, `loaded` dagilar o'tkazib yuboriladi
  - Sikl bo'lsa `null`, jadvalda yo'q modul bog'liqliksiz hisoblanadi
  - Nishon allaqachon yuklangan bo'lsa bo'sh massiv qaytadi
---

## Muammo

Serverga yangi disk ulandi. Kecha u `/dev/sdb` edi, qayta yuklagandan keyin `/dev/sdc` bo'lib qoldi va `/etc/fstab` da nom bilan yozilgan satr noto'g'ri diskni ulab yubordi. Boshqa joyda konteyner ichida `/dev/null` yo'q va dastur ishga tushmayapti. Uchinchi joyda yangi drayverni `modprobe` bilan yuklashga urinish "Required key not available" xatosi bilan tugadi. Uchala holat bir narsadan kelib chiqadi: `/dev` dagi fayl nima, uni kim yaratadi, nomini kim qo'yadi va drayver kernelga qanday kiradi.

Bu darsda uchta savolga javob topamiz. Birinchi: qurilma fayli qurilmaga qanday bog'lanadi, nom yoki yo'l shu bog'lanishda qatnashadimi? Ikkinchi: qurilma paydo bo'lganda kernel nima qiladi (`devtmpfs`, `uevent`), `udev` esa nimani qo'shadi va uning qoidalari qanday o'qiladi? Uchinchi: kernel modul qanday topiladi, bog'liqliklari qanday hal bo'ladi va imzo tekshiruvi nimani to'xtatadi? 8-darsda "hamma narsa fayl" g'oyasini, 66-darsda block device va sector'ni, 71-darsda sysfs'ni ko'rgan edik. Endi shu bo'laklarni bitta zanjirga ulaymiz.

Bu mashinaning ikki xususiyati darsni o'ziga xos qiladi. PID 1 systemd emas, udev ishlamaydi (`/run/udev` yo'q), kernel esa yuklanadigan modul qo'llovisiz yig'ilgan (`CONFIG_MODULES` o'chirilgan). Shuning uchun kernelning o'z ishini udev'siz ko'ra olamiz, udev va modul qismlarini esa hujjatlar, systemd paketidagi haqiqiy qoida fayllari va kichik modellar orqali o'rganamiz. Qaysi gap qayerdan olingani har bo'limda aytiladi.

## Asosiy g'oya

### Qurilma fayli raqam bilan ishlaydi, nom bilan emas

`/dev/null` oddiy fayl emas: uning inode'ida ma'lumot yo'q, faqat uchta narsa bor: tur (character yoki block), major va minor raqam. `ls -l` da hajm o'rniga `1, 3` ko'rinadi: bu major va minor. Kernel `open()` paytida (tur, major) bo'yicha ro'yxatdan drayverni topadi, minor esa shu drayverga "qaysi nusxa" deb uzatiladi. Fayl nomi, katalogi va hatto fayl tizimi bu qarorda qatnashmaydi. `mknod l82null c 1 3` buyrug'i `/tmp` ichida ham `/dev/null` bilan bir xil ishlaydigan fayl yaratadi. Pastdagi mashinada buni o'zimiz tekshiramiz.

### Kernel yaratadi, udev sayqallaydi

Drayver qurilmani ro'yxatdan o'tkazganda kernel ikkita ish qiladi. Birinchisi: qurilma `/sys` da paydo bo'ladi (sysfs'da `DEVPATH`, `uevent` fayli). Ikkinchisi: kernel `devtmpfs` fayl tizimida, ya'ni `/dev` ichida, tugunni o'zi yaratadi. Bu udev'siz ham ishlaydi, mashinada buni ko'ramiz: `/dev/loop82` kerakli major va minor bilan o'zi paydo bo'ladi va qurilma o'chirilganda yo'qoladi.

Shu bilan bir vaqtda kernel netlink orqali `uevent` yuboradi: `ACTION=add`, `SUBSYSTEM`, `MAJOR`, `MINOR`, `DEVNAME` kabi `KEY=VALUE` juftlari. Foydalanuvchi maydonidagi `udev` shu hodisani tinglaydi, o'z qoidalarini qo'llaydi va natijada ruxsatni o'zgartiradi, qo'shimcha nom (symlink) yaratadi, tag va muhit o'zgaruvchilarini belgilaydi, kerak bo'lsa drayverni yuklatadi. Ish taqsimoti shunday: kernel mavjudlik va raqamlarni, udev esa siyosatni (nom, ruxsat, nima ishga tushadi) hal qiladi.

### Modul: keyin qo'shiladigan drayver

Kernel hamma drayverni ichiga qurib qo'yishi mumkin (built-in) yoki ularni alohida `.ko` modul qilib, kerak bo'lganda yuklashi mumkin. Modul yuklash `init_module()` yoki `finit_module()` tizim chaqiruvi bilan bajariladi. Foydalanuvchi maydonidagi `modprobe` esa bog'liqliklarni hal qilib, modullarni to'g'ri tartibda yuklaydi. Yuklashdan oldin kernel modul imzosini tekshirishi mumkin (module signing). Bu mashinada ikkinchi yo'l yopiq: kernel modulsiz yig'ilgan, hamma drayver ichiga qurilgan.

## Chuqurroq: raqamlar, uevent, qoidalar va imzo

### Major, minor va /proc/devices

`/proc/devices` kernelda ro'yxatdan o'tgan major'larni ikki bo'limga bo'lib ko'rsatadi: Character devices va Block devices. Bu mashinada `1 mem` (`/dev/null`, `/dev/zero`, `/dev/urandom` shu major'da), `10 misc` (`/dev/loop-control` 10:237) va block tomonda `7 loop`, `254 virtblk` bor. `/dev/vda` ning 254:0 raqami shu `virtblk` ga olib boradi. Bir major bir nechta nomga ega bo'lishi mumkin: `5` raqamida `/dev/tty`, `/dev/console` va `/dev/ptmx` birga turibdi.

Major'lar qanday tanlanadi? Kernel hujjati (devices.txt) ko'p major'larni qat'iy ajratgan: masalan `1 char` "Memory devices", `7 block` "Loopback devices". Lekin 234-254 oralig'i dinamik ajratish uchun zaxiralangan: dinamik so'ragan character drayver 254 dan pastga qarab raqam oladi. Shuning uchun bu mashinada 254 raqami ikki joyda uchraydi: character tomonda `ndctl`, block tomonda `virtblk`. Tur ham identifikatorning bir qismi, shu sababli to'qnashuv yo'q. Hujjat block tomonda 240-254 ni mahalliy yoki tajribaviy foydalanishga ajratilgan deydi, 259 esa "Block Extended Major": bo'limlar soni ko'p bo'lgan qurilmalar uchun dinamik ishlatiladi. Natijada `/dev/sdb` kabi nom yoki hatto major raqamning o'zi ham versiyalar va yuklash tartibiga bog'liq bo'lishi mumkin. Barqaror ravishda faqat identifikatorning mazmuni (UUID, seriya raqami) qoladi, uni udev symlink qilib beradi.

Ro'yxatda drayver yo'q major uchun tugun yaratish mumkin, lekin ochib bo'lmaydi. `open(2)` hujjati buni `ENXIO` deb aytadi: "The file is a device special file and no corresponding device exists". Mashinada `mknod l82bad c 99 7` muvaffaqiyatli, `cat l82bad` esa "No such device or address". Tugun yaratish uchun `CAP_MKNOD` kerak (mknod(2)); ochish uchun esa ruxsat bitlari, qo'shimcha cheklovlar (masalan, bu mashinada root uchun ham `/dev/vda` ni ochish `Operation not permitted` berdi, sababi tekshirilmadi) va drayverning o'zi hal qiladi.

### uevent: kernel nima deydi

Hodisa bitta netlink xabari: boshida `add@/devices/virtual/block/loop82` kabi sarlavha, keyin NUL bilan ajratilgan `KEY=VALUE` qatorlari. Tinglash uchun `NETLINK_KOBJECT_UEVENT` protokoli bilan netlink soketi ochilib, 1-guruhga ulanadi (netlink(7) sahifasida bu protokol "Kernel messages to user space" deb tilga olingan, tafsilot yo'q). Asosiy maydonlar: `ACTION` (`add`, `remove`, `change`), `DEVPATH` (sysfs yo'li), `SUBSYSTEM`, `MAJOR` va `MINOR`, `DEVNAME`, `DEVTYPE`, `SEQNUM`. `SEQNUM` butun kernel bo'yicha yagona hisoblagich: hodisalarning tartibini beradi va bizning filtrdan o'tmagan boshqa qurilma hodisalari raqamlar orasida bo'sh joy qoldiradi. Bus qurilmalarida `MODALIAS` ham bo'ladi (`virtio:d00000002v00001AF4`): modul tanlash aynan shu satr bo'yicha ketadi.

Eski usulda kernel har hodisada yordamchi dastur (uevent helper) ishga tushirardi. Bu mashinada `CONFIG_UEVENT_HELPER` o'chirilgan, faqat netlink yo'li qoladi. Yana bir muhim narsa: har qurilmaning sysfs katalogida `uevent` fayli bor. Uni o'qisak joriy xususiyatlar ko'rinadi (`MAJOR=254`, `DEVNAME=vda`), unga `change` yozsak kernel yangi sintetik hodisa yuboradi (`SYNTH_UUID` bilan). Mavjud qurilmalarga qoidalarni qayta qo'llash uchun shunday sintetik hodisa kerak bo'ladi (`udevadm trigger` shu usulda ishlashi mumkin, bu mashinada tekshirilmadi).

### devtmpfs nima qiladi va nima qilmaydi

`devtmpfs on /dev type devtmpfs` kernelning o'z fayl tizimi, `CONFIG_DEVTMPFS_MOUNT=y` bo'lsa yuklashda o'zi ulanadi. Tugun nomini drayver beradi (`DEVNAME`), egasi root. Bu mashinada `/dev/loop82` mode 0600 (`brw-------`), `/dev/vda` ham shunday, `/dev/null` va `/dev/zero` esa 0666. Udev ishlamayotgani uchun bu farq kernelning o'zidan keladi. Kengaytirilgan nomlar (`/dev/disk/by-uuid/...`) va guruh ruxsatlari devtmpfs'da yo'q: ularni udev qoidalari qo'shadi. Shuning uchun udev'siz tizim (bu mashina, ko'p minimal konteynerlar) ishlaydi, lekin faqat kernel bergan nomlar bilan.

### udev qoidalari: o'qish tartibi

Qoida bitta qator: vergul bilan ajratilgan shartlar va amallar. `==` va `!=` moslikni tekshiradi, `=` qiymat beradi, `+=` ro'yxatga qo'shadi. Moslik qiymatida `*`, `?`, `[...]` va `|` (variantlar) ishlaydi. Haqiqiy systemd 255 paketidagi `99-systemd.rules` fayldan olingan qator:

`SUBSYSTEM=="block", KERNEL=="loop[0-9]*", ENV{DEVTYPE}=="disk", TEST!="loop/backing_file", ENV{SYSTEMD_READY}="0"`

U shunday o'qiladi: hodisa block subsystem'dan, nomi `loop` va raqam, `DEVTYPE=disk` va qurilmaning sysfs katalogida `loop/backing_file` fayli bo'lmasa (ya'ni loop'ga fayl ulanmagan), `SYSTEMD_READY=0` qo'y. Boshqa qatorlar tag (`TAG+="systemd"`), nom (`SYMLINK+="gpt-auto-root"`) beradi, `ACTION=="remove", GOTO="systemd_end"` esa o'chirish hodisasida qolgan qoidalarni o'tkazib `LABEL="systemd_end"` ga sakraydi. Paketdagi fayl nomlari raqam bilan boshlanadi (`70-uaccess`, `71-seat`, `73-seat-late`, `99-systemd`): udev fayllarni nom tartibida o'qiydi deyiladi, lekin udev(7) sahifasi bu mashinada yo'q, shuning uchun tartib qoidasi va qo'shimcha fayl qatlamlari (`/etc` ustun turishi) bu yerda tekshirilmadi.

### Modul: bog'liqlik, imzo va taint

`depmod` modul fayllarini skanerlab `modules.dep` (bog'liqlik) va alias jadvallarini tuzadi, `modprobe` shuning bo'yicha avval bog'liqliklarni, keyin modulning o'zini yuklaydi. Bu fayl formati va dasturlar bu mashinada yo'q (`depmod`, `modprobe`, `lsmod` o'rnatilmagan, `/lib/modules` ham yo'q), shuning uchun darsdagi bog'liqlik modeli o'quv misoli, haqiqiy `modules.dep` chiqishi emas.

Imzo qoidasi kernel hujjatidan (module-signing.rst). Tekshiruv butunlay kernelda bajariladi, foydalanuvchi maydonida ishonchli qism kerak emas. Agar `CONFIG_MODULE_SIG_FORCE` yoki `module.sig_enforce=1` bo'lsa, faqat kaliti ma'lum va to'g'ri imzolangan modul yuklanadi. Bo'lmasa (permissive) kalitsiz yoki imzosiz modul yuklanadi, lekin kernel taint belgisi oladi va modul `E` bilan belgilanadi. Kaliti kernelda bor, lekin imzosi mos kelmaydigan yoki imzosi o'qib bo'lmaydigan modul ruxsat etilmaydi. `init_module(2)` sahifasi `ENOKEY` xatosini imzo yaroqsiz yoki kalit yo'q holat uchun beradi va shartini `CONFIG_MODULE_SIG_FORCE` bilan bog'laydi, bo'lmasa taint qo'yiladi deydi. tainted-kernels.rst bo'yicha imzosiz modul yuklangani 13-bit (qiymat 8192, belgi `E`). Bu mashinada `/proc/sys/kernel/tainted` 0. kernel_lockdown(7) lockdown rejimida faqat to'g'ri imzolangan modul yuklanishini qo'shimcha cheklov deb sanaydi.

## Misol: raqamdan drayvergacha, uevent'dan qoidagacha, bog'liqlikdan imzogacha

Avval tizim holatini ko'ramiz: `/dev` fayllari, devtmpfs, kernel sozlamalari va udev yo'qligi.

```bash
ls -l /dev/null /dev/zero /dev/tty /dev/loop-control /dev/vda
mount | grep devtmpfs
zcat /proc/config.gz | grep -E 'CONFIG_DEVTMPFS|CONFIG_UEVENT_HELPER'
pgrep -a udev; echo "udevd jarayoni: exit=$?"
ls /run/udev
```

```text
crw------- 1 root root  10, 237 Dec 15 09:41 /dev/loop-control
crw-rw-rw- 1 root root   1,   3 Dec 15 09:41 /dev/null
crw-rw-rw- 1 root root   5,   0 Dec 15 09:41 /dev/tty
brw------- 1 root root 254,   0 Dec 15 09:41 /dev/vda
crw-rw-rw- 1 root root   1,   5 Dec 15 09:41 /dev/zero
devtmpfs on /dev type devtmpfs (rw,relatime,size=8224932k,nr_inodes=2056233,mode=755)
# CONFIG_UEVENT_HELPER is not set
CONFIG_DEVTMPFS=y
CONFIG_DEVTMPFS_MOUNT=y
# CONFIG_DEVTMPFS_SAFE is not set
udevd jarayoni: exit=1
ls: cannot access '/run/udev': No such file or directory
```

`/dev/vda` ning 254:0 raqami `/proc/devices` dagi `254 virtblk` ga mos. Birinchi laboratoriya haqiqiy `/proc/devices` matnini o'qiydi va tugunlarni drayverga bog'laydi. `mknod` bilan yaratilgan nusxalar qatorda ham turibdi (ularni quyida yaratamiz), shuning uchun avval kodni, keyin tajribani ko'ramiz.

```os run
// Haqiqiy /proc/devices (shu mashinadan) va haqiqiy `ls -l` / `mknod` natijalari: (tur, major) -> drayver.
const procDevices = `Character devices:
  1 mem
  4 /dev/vc/0
  4 tty
  4 ttyS
  5 /dev/tty
  5 /dev/console
  5 /dev/ptmx
  7 vcs
 10 misc
 13 input
128 ptm
136 pts
203 cpu/cpuid
245 hidraw
246 macvtap
247 mei
248 bsg
249 watchdog
250 ptp
251 pps
252 dax
253 dimmctl
254 ndctl

Block devices:
  7 loop
253 zram
254 virtblk
259 blkext`;

const table: Record<string, Map<number, string[]>> = { c: new Map(), b: new Map() };
let cur = "c";
for (const line of procDevices.split("\n")) {
  if (line.startsWith("Character")) cur = "c";
  else if (line.startsWith("Block")) cur = "b";
  else if (line.trim()) {
    const [maj, name] = line.trim().split(/\s+/);
    const m = table[cur];
    m.set(+maj, [...(m.get(+maj) ?? []), name]);
  }
}

// [yo'l, tur, major, minor]: birinchi 5 tasi /dev'dan, qolganlari /tmp/l82/n ichida mknod bilan yaratilgan
const nodes: [string, string, number, number][] = [
  ["/dev/null", "c", 1, 3], ["/dev/zero", "c", 1, 5], ["/dev/tty", "c", 5, 0],
  ["/dev/loop-control", "c", 10, 237], ["/dev/vda", "b", 254, 0],
  ["/tmp/l82/n/l82null", "c", 1, 3], ["/tmp/l82/n/l82vda", "b", 254, 0],
  ["/tmp/l82/n/l82bad", "c", 99, 7],
];
os.table(nodes.map(([path, t, maj, min]) => {
  const drv = table[t].get(maj);
  return { yo_l: path, tur_major_minor: `${t} ${maj}:${min}`, drayver: drv ? drv.join(", ") : "-", open: drv ? "drayver topildi" : "ENXIO (No such device)" };
}));

// Identifikator - (tur, major, minor); nom emas
const byId = new Map<string, string[]>();
for (const [path, t, maj, min] of nodes) byId.set(`${t}${maj}:${min}`, [...(byId.get(`${t}${maj}:${min}`) ?? []), path]);
for (const [id, paths] of byId) if (paths.length > 1) console.log(id, "=>", paths.join("  ==  "));
```

```text
 yo_l               | tur_major_minor | drayver                           | open
--------------------+-----------------+-----------------------------------+------------------------
 /dev/null          | c 1:3           | mem                               | drayver topildi
 /dev/zero          | c 1:5           | mem                               | drayver topildi
 /dev/tty           | c 5:0           | /dev/tty, /dev/console, /dev/ptmx | drayver topildi
 /dev/loop-control  | c 10:237        | misc                              | drayver topildi
 /dev/vda           | b 254:0         | virtblk                           | drayver topildi
 /tmp/l82/n/l82null | c 1:3           | mem                               | drayver topildi
 /tmp/l82/n/l82vda  | b 254:0         | virtblk                           | drayver topildi
 /tmp/l82/n/l82bad  | c 99:7          | -                                 | ENXIO (No such device)
c1:3 => /dev/null  ==  /tmp/l82/n/l82null
b254:0 => /dev/vda  ==  /tmp/l82/n/l82vda
```

Jadvalda `/dev/null` va `l82null` bir xil `c1:3` identifikator ostida, `l82bad` esa 99-major drayverisiz, shuning uchun `ENXIO`. Endi buni haqiqiy `mknod` bilan tekshiramiz (skript o'z katalogida ishlaydi va keyin o'chiriladi).

```bash
cd /tmp/l82/n
mknod l82null c 1 3                  # /dev/null bilan bir xil (c, 1, 3)
mknod l82vda  b 254 0                # /dev/vda bilan bir xil (b, 254, 0)
mknod l82bad  c 99 7                 # drayver ro'yxatdan o'tmagan major
ls -l l82null l82vda l82bad
echo salom > l82null; echo "l82null'ga yozish: exit=$?, hajm=$(stat -c %s l82null)"
cat l82bad; echo "l82bad: exit=$?"
dd if=l82vda bs=512 count=1 of=/dev/null; echo "dd l82vda: exit=$?"
dd if=/dev/vda bs=512 count=1 of=/dev/null; echo "dd /dev/vda: exit=$?"
```

```text
crw-r--r-- 1 root root  99, 7 Dec 15 18:41 l82bad
crw-r--r-- 1 root root   1, 3 Dec 15 18:41 l82null
brw-r--r-- 1 root root 254, 0 Dec 15 18:41 l82vda
l82null'ga yozish: exit=0, hajm=0
cat: l82bad: No such device or address
l82bad: exit=1
dd: failed to open 'l82vda': Operation not permitted
dd l82vda: exit=1
dd: failed to open '/dev/vda': Operation not permitted
dd /dev/vda: exit=1
```

`l82null` ga yozish muvaffaqiyatli va fayl hajmi 0 qoldi: yozilgan baytlar `mem` drayveri tomonidan tashlab yuborildi, ya'ni `/tmp` ichidagi tugun `/dev/null` kabi ishlaydi. `l82bad` esa `ENXIO` berdi. Block tugun `l82vda` ni va hatto asl `/dev/vda` ni `dd` bilan o'qish ikkalasida ham bir xil `Operation not permitted` bilan tugadi: yaratilgan tugun asl nusxa bilan bir xil identifikatorga ega, shuning uchun bir xil natija beradi. Bu cheklov sababi tekshirilmagan (konteyner yoki sandbox siyosati bo'lishi mumkin), shuning uchun block tugunni o'qish orqali drayverni ko'rsatib bo'lmadi.

Qurilmaning sysfs tomonini ko'ramiz: `uevent`, `dev` va drayver bog'lanishi.

```bash
cat /sys/block/vda/uevent
cat /sys/block/vda/dev
cat /sys/block/vda/device/uevent
ls -l /sys/block/vda/device/driver
```

```text
MAJOR=254
MINOR=0
DEVNAME=vda
DEVTYPE=disk
DISKSEQ=9
254:0
DRIVER=virtio_blk
MODALIAS=virtio:d00000002v00001AF4
lrwxrwxrwx 1 root root 0 Dec 15 18:23 /sys/block/vda/device/driver -> ../../../../bus/virtio/drivers/virtio_blk
```

`/sys/block/vda/uevent` aynan hodisadagi maydonlarni beradi, `device/driver` symlink'i `virtio_blk` drayveriga olib boradi va `MODALIAS` shu drayver tanlanishining kalitidir. Endi haqiqiy hodisalar oqimini tinglaymiz: netlink soketini ochib, o'z loop qurilmamizni (`loop82`) qo'shamiz, fayl ulaymiz, sintetik hodisa yuboramiz, uzamiz va o'chiramiz.

```python
import socket, os, fcntl, time, subprocess
LOOP_CTL_ADD, LOOP_CTL_REMOVE = 0x4C80, 0x4C81
s = socket.socket(socket.AF_NETLINK, socket.SOCK_DGRAM, 15)   # NETLINK_KOBJECT_UEVENT
s.bind((0, 1))                                                # group 1: yadro uevent'lari
s.settimeout(0.5)

def drain(sec=1.0):
    end = time.time() + sec
    while time.time() < end:
        try: m = s.recv(8192)
        except socket.timeout: continue
        f = [p.decode() for p in m.split(b"\0") if p]
        if "loop82" not in f[0]: continue          # boshqa agentlarning hodisalarini o'tkazib yuboramiz
        extra = [x for x in f[1:] if x.split("=")[0] in ("DISK_MEDIA_CHANGE", "SYNTH_UUID")]
        print(f"  {f[0]:38} " + " ".join([x for x in f[1:] if x.startswith("SEQNUM")] + extra))

def step(title, fn):
    print(title); fn(); drain()

fd = os.open("/dev/loop-control", os.O_RDWR)
print("/dev/loop82 bormi:", os.path.exists("/dev/loop82"))
step("LOOP_CTL_ADD 82", lambda: fcntl.ioctl(fd, LOOP_CTL_ADD, 82))
st = os.stat("/dev/loop82")
print(f"/dev/loop82 paydo bo'ldi: mode={oct(st.st_mode)} major={os.major(st.st_rdev)} minor={os.minor(st.st_rdev)}")
step("losetup /dev/loop82 a.img", lambda: subprocess.run(["losetup", "/dev/loop82", "/tmp/l82/a.img"], check=True))
step("echo change > /sys/block/loop82/uevent", lambda: open("/sys/block/loop82/uevent", "w").write("change"))
step("losetup -d /dev/loop82", lambda: subprocess.run(["losetup", "-d", "/dev/loop82"], check=True))
step("LOOP_CTL_REMOVE 82", lambda: fcntl.ioctl(fd, LOOP_CTL_REMOVE, 82))
print("/dev/loop82 bormi:", os.path.exists("/dev/loop82"))
```

```text
/dev/loop82 bormi: False
LOOP_CTL_ADD 82
  add@/devices/virtual/block/loop82      SEQNUM=1044
/dev/loop82 paydo bo'ldi: mode=0o60600 major=7 minor=82
losetup /dev/loop82 a.img
  change@/devices/virtual/block/loop82   SEQNUM=1045
echo change > /sys/block/loop82/uevent
  change@/devices/virtual/block/loop82   SEQNUM=1046 SYNTH_UUID=0
losetup -d /dev/loop82
  change@/devices/virtual/block/loop82   SEQNUM=1047
  change@/devices/virtual/block/loop82   SEQNUM=1048 DISK_MEDIA_CHANGE=1
LOOP_CTL_REMOVE 82
  remove@/devices/virtual/block/loop82   SEQNUM=1050
/dev/loop82 bormi: False
```

Muhim kuzatuvlar. `LOOP_CTL_ADD` `add` hodisasini beradi va `/dev/loop82` darhol paydo bo'ladi: mode 0600, major 7, minor 82, udev ishtirokisiz, ya'ni uni devtmpfs yaratgan. Faylni ulash va uzish `change` hodisalarini beradi (uzishda `DISK_MEDIA_CHANGE=1` bilan ikkinchisi ham keladi). `uevent` fayliga `change` yozish yangi hodisa beradi va u `SYNTH_UUID=0` bilan belgilangan. `LOOP_CTL_REMOVE` `remove` yuboradi va tugun yo'qoladi. `SEQNUM` 1048 dan 1050 ga sakradi: 1049 raqamli hodisa bizning `loop82` filtrimizdan o'tmadi. Endi shu hodisalarga qoidalarni qo'llaydigan model.

```os run
// uevent + udev qoidalari modeli. Qoida qatorlari systemd 255 paketining 99-systemd.rules faylidan olingan (to'rttasi), oxirgisi o'quv qoidasi.
type Ev = Record<string, string>;
function parseUevent(raw: string): Ev {
  const [head, ...rest] = raw.split("\0").filter(Boolean);
  const ev: Ev = { _head: head };
  for (const kv of rest) { const i = kv.indexOf("="); ev[kv.slice(0, i)] = kv.slice(i + 1); }
  return ev;
}
// udev glob: * ? [..] va | (variantlar); butun satrga mos kelishi kerak
const glob = (pat: string, v: string) =>
  new RegExp("^(?:" + pat.split("|").map((p) => p.replace(/[.+^${}()\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".")).join("|") + ")$").test(v);

const rules = [
  `ACTION=="remove", GOTO="systemd_end"`,
  `SUBSYSTEM=="block", TAG+="systemd"`,
  `SUBSYSTEM=="block", KERNEL=="loop[0-9]*", ENV{DEVTYPE}=="disk", TEST!="loop/backing_file", ENV{SYSTEMD_READY}="0"`,
  `SUBSYSTEM=="block", ENV{DM_UUID}=="CRYPT-*", ENV{DM_NAME}=="root", SYMLINK+="gpt-auto-root"`,
  `SUBSYSTEM=="block", KERNEL=="loop82", SYMLINK+="l82disk"`,
  `LABEL="systemd_end"`,
];

function run(raw: string, sysfs: string[]) {
  const ev = parseUevent(raw);
  const kern = ev.DEVNAME;
  const val = (k: string) => k === "KERNEL" ? kern : k.startsWith("ENV{") ? (ev[k.slice(4, -1)] ?? "") : ev[k] ?? "";
  const out = { tags: [] as string[], env: {} as Record<string, string>, symlinks: [] as string[], steps: 0 };
  let goto: string | null = null;
  for (const rule of rules) {
    const toks = rule.split(/,\s*/);
    if (goto) { if (toks[0] === `LABEL="${goto}"`) goto = null; continue; }
    if (toks[0].startsWith("LABEL=")) continue;
    let ok = true;
    const acts: string[] = [];
    for (const t of toks) {
      const m = /^([A-Za-z_{}]+)\s*(==|!=|\+=|=)\s*"(.*)"$/.exec(t)!;
      const [, key, op, v] = m;
      if (op === "==" || op === "!=") {
        const hit = key === "TEST" ? sysfs.includes(v) : glob(v, val(key));
        if (hit !== (op === "==")) { ok = false; break; }
      } else acts.push(t);
    }
    if (!ok) continue;
    out.steps++;
    for (const a of acts) {
      const [, key, op, v] = /^([A-Za-z_{}]+)\s*(\+=|=)\s*"(.*)"$/.exec(a)!;
      if (key === "GOTO") goto = v;
      else if (key === "TAG") out.tags.push(v);
      else if (key === "SYMLINK") out.symlinks.push(v);
      else if (key.startsWith("ENV{")) out.env[key.slice(4, -1)] = v;
    }
  }
  return out;
}

// Haqiqiy netlink uevent'lari (ue3.out): loop82 qo'shildi, keyin o'chirildi. sysfs'da loop/backing_file yo'q.
const add = "add@/devices/virtual/block/loop82\0ACTION=add\0DEVPATH=/devices/virtual/block/loop82\0SUBSYSTEM=block\0MAJOR=7\0MINOR=82\0DEVNAME=loop82\0DEVTYPE=disk\0DISKSEQ=93\0SEQNUM=1039\0";
const rem = "remove@/devices/virtual/block/loop82\0ACTION=remove\0DEVPATH=/devices/virtual/block/loop82\0SUBSYSTEM=block\0MAJOR=7\0MINOR=82\0DEVNAME=loop82\0DEVTYPE=disk\0DISKSEQ=93\0SEQNUM=1042\0";
const other = add.replace(/loop82/g, "loop3").replace("MINOR=82", "MINOR=3");
console.log(parseUevent(add));
os.table([
  { hodisa: "add loop82 (fayl ulanmagan)", sysfs: "-", ...fmt(run(add, [])) },
  { hodisa: "add loop82 (backing_file bor)", sysfs: "loop/backing_file", ...fmt(run(add, ["loop/backing_file"])) },
  { hodisa: "add loop3 (fayl ulanmagan)", sysfs: "-", ...fmt(run(other, [])) },
  { hodisa: "remove loop82", sysfs: "-", ...fmt(run(rem, [])) },
]);
function fmt(r: ReturnType<typeof run>) {
  return { mos_qoida: r.steps, TAG: r.tags.join(",") || "-", ENV: JSON.stringify(r.env), SYMLINK: r.symlinks.join(",") || "-" };
}
```

```text
{
  "_head": "add@/devices/virtual/block/loop82",
  "ACTION": "add",
  "DEVPATH": "/devices/virtual/block/loop82",
  "SUBSYSTEM": "block",
  "MAJOR": "7",
  "MINOR": "82",
  "DEVNAME": "loop82",
  "DEVTYPE": "disk",
  "DISKSEQ": "93",
  "SEQNUM": "1039"
}
 hodisa                        | sysfs             | mos_qoida | TAG     | ENV                   | SYMLINK
-------------------------------+-------------------+-----------+---------+-----------------------+---------
 add loop82 (fayl ulanmagan)   | -                 | 3         | systemd | {"SYSTEMD_READY":"0"} | l82disk
 add loop82 (backing_file bor) | loop/backing_file | 2         | systemd | {}                    | l82disk
 add loop3 (fayl ulanmagan)    | -                 | 2         | systemd | {"SYSTEMD_READY":"0"} | -
 remove loop82                 | -                 | 1         | -       | {}                    | -
```

Jadvalda qoida natijasi hodisaga qarab o'zgaradi: fayl ulanmagan `loop82` da uchinchi qoida ishlab `SYSTEMD_READY=0` beradi, `backing_file` paydo bo'lganda ishlamaydi, `loop3` ga `l82disk` symlink'i tegmaydi (u faqat `loop82` ga yozilgan o'quv qoidasi) va `remove` da `GOTO` hamma narsani o'tkazib yuboradi. Model udev'ning to'liq til imkoniyatlarini (`IMPORT`, `ATTR`, `RUN`) qamrab olmaydi, faqat darsda ishlatilgan to'rt-besh kalitni.

Modul tomoni: bu kernelda yuklanadigan modul umuman yo'qligini tekshiramiz.

```bash
zcat /proc/config.gz | grep -E '^(# )?CONFIG_MODULES( |=)|CONFIG_MODULE_SIG'
ls /proc/modules /lib/modules
ls /sys/module | wc -l
ls /sys/module/virtio_blk/parameters
for c in lsmod modinfo modprobe depmod insmod udevadm; do command -v $c >/dev/null && echo "$c bor" || echo "$c yo'q"; done
cat /proc/sys/kernel/tainted
```

```text
# CONFIG_MODULES is not set
ls: cannot access '/proc/modules': No such file or directory
ls: cannot access '/lib/modules': No such file or directory
85
fills_reads
num_request_queues
poll_queues
queue_depth
lsmod yo'q
modinfo yo'q
modprobe yo'q
depmod yo'q
insmod yo'q
udevadm yo'q
0
```

`CONFIG_MODULES` o'chirilgan, shuning uchun `/proc/modules` va `/lib/modules` yo'q va `lsmod`, `modprobe`, `depmod` o'rnatilmagan. Shunga qaramay `/sys/module` da 85 ta yozuv bor va `virtio_blk` parametrlari ko'rinadi: bular ichiga qurilgan (built-in) drayverlar, ular o'z parametrlarini sysfs'da ochadi. Qolgan qismi modellar: modprobe tartibi va imzo siyosati.

```os run
// modprobe modeli: bog'liqlik tartibi (modules.dep'ga o'xshash) va imzo siyosati. Modul nomlari va bog'liqliklar o'quv misoli,
// bu mashinadagi modules.dep emas (unda yuklanadigan modul umuman yo'q).
const deps: Record<string, string[]> = {
  mydrv: ["busx", "crclib"],
  busx: ["blkcore"],
  crclib: [],
  blkcore: [],
};
type Sig = "ok" | "unsigned" | "nokey" | "mismatch" | "unparsable";
const sig: Record<string, Sig> = { blkcore: "ok", busx: "ok", crclib: "unsigned", mydrv: "ok" };

function order(target: string, loaded: Set<string>, seen = new Set<string>()): string[] {
  const out: string[] = [];
  (function visit(m: string) {
    if (loaded.has(m) || seen.has(m)) return;
    seen.add(m);
    for (const d of deps[m] ?? []) visit(d);
    out.push(m);
  })(target);
  return out;
}

// kernel hujjati (module-signing.rst): permissive rejimda imzosiz/kalitsiz modul yuklanadi, lekin 'E' taint;
// sig_enforce yoki MODULE_SIG_FORCE bo'lsa faqat to'g'ri imzolangan va kaliti ma'lum modul; imzosi mos kelmagan yoki o'qib bo'lmaydigan har doim rad.
function decide(s: Sig, enforce: boolean): "yuklandi" | "yuklandi + taint E" | "RAD" {
  if (s === "ok") return "yuklandi";
  if (s === "mismatch" || s === "unparsable") return "RAD";
  return enforce ? "RAD" : "yuklandi + taint E";
}

function modprobe(target: string, enforce: boolean, loaded = new Set<string>()) {
  const rows: object[] = [];
  let tainted = false;
  for (const m of order(target, loaded)) {
    const r = decide(sig[m], enforce);
    rows.push({ modul: m, imzo: sig[m], natija: r });
    if (r === "RAD") break;                       // modprobe xatoda to'xtaydi: keyingilar yuklanmaydi (model farazi)
    if (r.includes("taint")) tainted = true;
    loaded.add(m);
  }
  return { rows, tainted };
}

console.log("yuklash tartibi:", order("mydrv", new Set()).join(" -> "));
console.log("busx allaqachon yuklangan:", order("mydrv", new Set(["busx"])).join(" -> "));
for (const enforce of [false, true]) {
  const r = modprobe("mydrv", enforce);
  console.log(`\nsig_enforce=${enforce ? 1 : 0}  taint E: ${r.tainted}`);
  os.table(r.rows);
}
sig.crclib = "mismatch";
console.log("\ncrclib imzosi mos kelmaydi, permissive rejim:");
os.table(modprobe("mydrv", false).rows);
```

```text
yuklash tartibi: blkcore -> busx -> crclib -> mydrv
busx allaqachon yuklangan: crclib -> mydrv

sig_enforce=0  taint E: true
 modul   | imzo     | natija
---------+----------+--------------------
 blkcore | ok       | yuklandi
 busx    | ok       | yuklandi
 crclib  | unsigned | yuklandi + taint E
 mydrv   | ok       | yuklandi

sig_enforce=1  taint E: false
 modul   | imzo     | natija
---------+----------+----------
 blkcore | ok       | yuklandi
 busx    | ok       | yuklandi
 crclib  | unsigned | RAD

crclib imzosi mos kelmaydi, permissive rejim:
 modul   | imzo     | natija
---------+----------+----------
 blkcore | ok       | yuklandi
 busx    | ok       | yuklandi
 crclib  | mismatch | RAD
```

Modelda `mydrv` yuklanganda tartib `blkcore`, `busx`, `crclib`, `mydrv`: har modul o'z bog'liqliklaridan keyin. `busx` allaqachon yuklangan bo'lsa u o'tkazib yuboriladi. Imzosiz `crclib` permissive rejimda yuklanadi va taint beradi, `sig_enforce=1` da rad etiladi va `mydrv` yuklanmay qoladi (bu yerda "modprobe birinchi xatoda to'xtaydi" faraz sifatida olingan). Imzosi mos kelmagan modul esa permissive rejimda ham rad etiladi.

### Mashq: modul yuklash tartibi

`loadOrder(deps, target, loaded)` funksiyasini yozing. `deps` modul nomidan uning bog'liqliklari ro'yxatiga lug'at, `target` yuklanadigan modul, `loaded` allaqachon yuklanganlar. Natija: yuklash tartibi (bog'liqliklar birinchi, takrorlarsiz, `loaded` dagilar o'tkazib yuboriladi). Bog'liqlik sikli bo'lsa `null` qaytaring, `deps` da yo'q modul bog'liqliksiz hisoblansin. Starter bog'liqliklarni hisobga olmaydi:

```os run
function loadOrder(deps: Record<string, string[]>, target: string, loaded: string[]): string[] | null {
  // TODO: bog'liqliklar birinchi, takrorlarsiz; yuklanganlarni o'tkazib yuboring; sikl bo'lsa null
  return loaded.includes(target) ? [] : [target];
}

const chain = { a: ["b"], b: ["c"], c: [] };
console.log(loadOrder(chain, "a", []));
```

```os test
check("zanjir: eng chuqur bog'liqlik birinchi", () => {
  const o = loadOrder({ a: ["b"], b: ["c"], c: [] }, "a", []);
  return !!o && o.join() === "c,b,a";
});
check("olmos: umumiy bog'liqlik bir marta", () => {
  const o = loadOrder({ a: ["b", "c"], b: ["d"], c: ["d"], d: [] }, "a", []);
  return !!o && o.join() === "d,b,c,a";
});
check("yuklangan modul o'tkazib yuboriladi", () => {
  const o = loadOrder({ a: ["b"], b: ["c"], c: [] }, "a", ["c"]);
  return !!o && o.join() === "b,a";
});
check("nishon allaqachon yuklangan: bo'sh ro'yxat", () => {
  const o = loadOrder({ a: ["b"], b: [] }, "a", ["a"]);
  return !!o && o.length === 0;
});
check("sikl: null", () => loadOrder({ a: ["b"], b: ["a"] }, "a", []) === null);
check("jadvalda yo'q modul bog'liqliksiz hisoblanadi", () => {
  const o = loadOrder({ a: ["x"] }, "a", []);
  return !!o && o.join() === "x,a";
});
```

## Qachon qo'llamaslik kerak

`mknod` bilan qo'lda tugun yaratish ish uchun qulay, lekin doimiy yechim emas: tugun faqat raqamni yozadi, drayver keyingi yuklashda boshqa major olsa, qo'lda yaratilgan fayl noto'g'ri qurilmaga yoki hech qayerga olib boradi. Konteynerda `/dev` ga tugun qo'shish o'rniga runtime'ning qurilma uzatish sozlamalaridan foydalanish to'g'ri, chunki ochish huquqini boshqa qatlam ham cheklashi mumkin (bu mashinada root uchun ham block tugun ochilmadi).

`/dev/sdb` kabi nomga tayanmang: nom ulanish tartibiga bog'liq. Disk uchun `UUID=` yoki udev symlink'lari kabi barqaror identifikatorni ishlating. Udev qoidalarini ham har muammoga yozmang: tayyor `fstab` UUID'si yoki mount parametri yetsa, qoida ortiqcha murakkablik. `RUN` kabi uzoq bajariladigan amallarni qoidaga solish hodisa oqimini sekinlashtiradi (bu fikr udev(7) bilan bu mashinada tekshirilmagan).

Modul imzosini "yuklanmayapti" degani uchun o'chirib qo'yish yomon yechim: u permissive rejimda ham kernelni taint qiladi va xavfsizlik himoyasini olib tashlaydi. To'g'ri yo'l: modulni mavjud kalit bilan imzolash yoki kalitni kernelga ishonchli yo'l bilan qo'shish (module-signing.rst).

## Production'da

Birinchi qoida: ulash va monitoring identifikatori sifatida barqaror nom ishlating. Odatda `/dev/disk/by-id`, `by-uuid` kabi symlink'lar udev qoidalari bilan hosil bo'ladi (bu mashinada udev yo'q, shuning uchun ko'rib tasdiqlay olmadik, lekin qoida sintaksisi yuqorida ko'rilgan). `fstab` da `UUID=...` yozish nom o'zgarishidan himoyalaydi.

Ikkinchi: hodisalarni ko'rish uchun odatda `udevadm monitor` va `udevadm test` ishlatiladi. Bu mashinada `udevadm` yo'q, shuning uchun biz netlink soketini o'zimiz ochdik: bu xuddi shu oqim, faqat qo'lda yozilgan. Qoida ishlamasa, avval hodisaning haqiqiy maydonlarini ko'ring (`DEVPATH`, `SUBSYSTEM`, `ENV{...}`) va qoida shartlarini ularga qarab o'qing, chunki odatiy xato maydon qiymati kutilganidan boshqa bo'lishidir.

Uchinchi: modul va xavfsizlik. Production kernelda imzo majburiyligi (`CONFIG_MODULE_SIG_FORCE` yoki `module.sig_enforce=1`) yoqilgan bo'lsa, o'z modulingizni (drayver, monitoring) imzolash jarayoni build pipeline'ning bir qismi bo'lishi kerak. Lockdown rejimi imzolanmagan modulni yuklashni taqiqlaydi (kernel_lockdown(7)). Yuklangan imzosiz modul `/proc/sys/kernel/tainted` da `E` (8192) bilan ko'rinadi, shuning uchun bu qiymat nosozlik hisobotlarida birinchi navbatda tekshiriladigan joy.

To'rtinchi: kernelning o'zi modulsiz yig'ilgan (bu mashinadagidek, minimal virtual mashina va konteyner xostlari uchun odatiy) bo'lsa, `lsmod` va `modprobe` ish bermaydi: drayver mavjudligini `/sys/module` va `/sys/bus/*/drivers` orqali tekshiring.

## Xulosa

- Qurilma fayli nomi bilan emas, (tur, major, minor) bilan aniqlanadi: `/tmp` ichidagi `mknod ... c 1 3` fayli `/dev/null` kabi ishlaydi, ro'yxatda drayveri yo'q major (`99`) esa `ENXIO` beradi.
- Kernel qurilmani sysfs'ga qo'shadi, `devtmpfs` esa `/dev` tugunini o'zi yaratadi (udev'siz ham, `/dev/loop82` 0600 bilan paydo bo'ldi); udev nom, ruxsat va symlink kabi siyosatni qo'shadi.
- `uevent` netlink orqali keladigan `KEY=VALUE` juftlari oqimi (`ACTION`, `SUBSYSTEM`, `MAJOR`, `MINOR`, `DEVNAME`, global `SEQNUM`); sysfs'dagi `uevent` fayliga `change` yozish sintetik hodisa beradi.
- Udev qoidasi `==`/`!=` shartlari va `=`/`+=` amallaridan iborat; `GOTO`/`LABEL` qoidalarni o'tkazib yuboradi. Qoida o'qish hodisaning haqiqiy maydonlariga qarab tekshiriladi.
- Modul bog'liqliklari ular birinchi yuklanadigan tartibda hal bo'ladi; imzo permissive rejimda imzosiz modulni taint (`E`, 8192) bilan o'tkazadi, `sig_enforce` esa rad etadi, imzosi mos kelmagan modul har holda rad etiladi. Bu mashina modulsiz yig'ilgan: drayverlar ichiga qurilgan va `/sys/module` da ko'rinadi.
