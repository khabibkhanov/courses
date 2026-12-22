---
n: 5
slug: boot
title: "Boot jarayoni: UEFI, bootloader, kernel, initramfs va PID 1"
summary: "Tugmani bosgandan keyingi zanjir: firmware (UEFI), bootloader yoki EFI stub, kernel, initramfs va PID 1. Kernel buyruq qatori qanday tahlil qilinadi (`init=`, `rdinit=`, `--`, noma'lum parametrlar init'ga qanday o'tadi), x86 boot protokolida bootloader kernel'ga nimalarni yozib beradi, PID 1 nega boshqa jarayonlardan farq qiladi. Real Firecracker VM'da bootloader ham UEFI ham yo'q: shu holat tahlil qilinadi. Laboratoriyada PID 1 modeli va boot header, mashqda `/proc/cmdline` tahlilchisi."
duration: 60
sources:
  - id: man-boot
    note: "boot(7): bootup fazalari (hardware, OS loader, kernel, root user-space process), kernel birinchi jarayonni PID 1 qilib yaratishi"
  - id: man-bootup
    note: "bootup(7): firmware, boot loader, initramfs va system manager zanjiri; firmware kernel'ni to'g'ridan-to'g'ri yuklashi mumkinligi"
  - id: k-initramfs
    note: "ramfs-rootfs-initramfs: gzip qilingan cpio arxivi rootfs'ga ochiladi, `/init` bo'lsa PID 1 sifatida ishga tushadi, `rdinit=`"
  - id: k-x86-boot
    note: "Linux/x86 Boot Protocol: real-mode header (0x1F1 dan), `HdrS` imzosi, `cmd_line_ptr`, `ramdisk_image`, `type_of_loader`"
  - id: uefi-spec
    note: "UEFI Specification: firmware'ning standart interfeysi va EFI System Partition tushunchasi (darslikda faqat umumiy rol, tafsilotlar spetsifikatsiyada)"
  - id: k-kernel-params
    note: "kernel-parameters: `--` gacha parametrlar, noma'lum parametr init'ga o'tishi, `init=`, `rdinit=`, `panic=`"
quiz:
  - q: "Server UEFI bilan yoqildi va GRUB o'rnatilgan. Zanjirning to'g'ri tartibi qaysi?"
    options:
      - "firmware (UEFI) - bootloader - kernel - initramfs'dagi `/init` - haqiqiy root'dagi init"
      - "bootloader (GRUB) - firmware (UEFI) - kernel - initramfs'dagi `/init` - haqiqiy root'dagi init"
      - "firmware (UEFI) - bootloader - initramfs'dagi `/init` - kernel - haqiqiy root'dagi init"
      - "firmware (UEFI) - bootloader - kernel - haqiqiy root'dagi init - initramfs'dagi `/init`"
    answer: 0
    explain: "bootup(7): firmware minimal ishga tushirishni qilib boot loader'ga o'tadi, boot loader kernel va initramfs'ni xotiraga yuklaydi, kernel initramfs'ni ochib `/init` ni PID 1 qilib ishga tushiradi, u haqiqiy root'ni topib mount qilgach system manager'ga (systemd yoki boshqa init) o'tadi. Firmware EFI stub bilan kernel'ni to'g'ridan-to'g'ri ham yuklay oladi (bootup(7) buni aytadi), shunda alohida bootloader bosqichi tushib qoladi."
  - q: "Kernel buyruq qatori: `console=ttyS0 quiet myflag TERM=xterm fsck.mode=force -- --addr 0.0.0.0:2024`. `console` va `quiet` kernel'ga tanish. init'ga nima o'tadi?"
    options:
      - "Argument: `--addr`, `0.0.0.0:2024`. Muhit: `TERM=xterm`. `myflag` va `fsck.mode` kernel'da qoladi"
      - "Argument: `myflag`, `TERM=xterm`, `--addr`, `0.0.0.0:2024`. Muhit: `fsck.mode=force` tushadi"
      - "Argument: `myflag`, `--addr`, `0.0.0.0:2024`. Muhit: `TERM=xterm`. `fsck.mode` o'tmaydi"
      - "Argument: `myflag`, `--`, `--addr`, `0.0.0.0:2024`. Muhit: `TERM=xterm`, `fsck.mode=force`"
    answer: 2
    explain: "kernel-parameters qoidasi: tanilmagan va nuqta saqlamaydigan parametr init'ga beriladi; `=` li bo'lsa muhitga, `=` siz bo'lsa argumentga. `--` dan keyingi hamma narsa argument bo'ladi, `--` ning o'zi emas (bu mashinada `/proc/1/cmdline` shuni ko'rsatadi). Nuqtali `fsck.mode=force` esa modulga mo'ljallangan, `modprobe` uni `/proc/cmdline` dan o'zi topadi."
  - q: "Konteynerda ilova PID 1 sifatida ishlayapti va `docker stop` yuborgan SIGTERM uni to'xtatmadi. Sabab nima?"
    options:
      - "Konteynerda signallar ishlamaydi: namespace tashqarisidan kelgan har qanday signal yo'qoladi"
      - "PID 1 ga faqat o'zi handler o'rnatgan signallar yetadi, ilovada SIGTERM handler yo'q"
      - "`docker stop` SIGTERM'ni konteynerdagi shell'ga yuboradi, PID 1 ga esa faqat SIGKILL boradi"
      - "PID 1 kernel himoyasida: handler o'rnatsa ham, unga SIGTERM va boshqa signallar yetmaydi"
    answer: 1
    explain: "kill(2) NOTES: PID 1 ga faqat u o'zi handler o'rnatgan signallar yuboriladi; pid_namespaces(7) buni root uchun ham o'rinli deydi. Laboratoriyada ham `SIGTERM e'tiborsiz: PID 1 da handler yo'q` yozuvi chiqdi. Shuning uchun `docker stop` muddatidan keyin SIGKILL yuboradi. SIGKILL va SIGSTOP istisno: pid_namespaces(7) bo'yicha ular ota namespace'dan yuborilganda majburan yetkaziladi. Yechim: ilovada SIGTERM handler yoki `tini` kabi init."
  - q: "Mashinani qayta yoqdingiz, kernel xabari: `No working init found. Try passing init= option to kernel.` Birinchi navbatda nima tekshirasiz?"
    options:
      - "Disk to'lmaganini: `df -h` bilan bo'sh joyni ko'rib, eski loglarni o'chirish kifoya"
      - "Tarmoqni: kernel init'dan oldin tarmoq interfeysi sozlanishini kutib turadi"
      - "Kernel versiyasini: xabar kernel juda yangi ekanini va eski init rad etilganini bildiradi"
      - "Root mount bo'ldimi, `/sbin/init` yoki `init=` fayli bor va ishga tushadimi"
    answer: 3
    explain: "admin-guide/init.rst sabablarni sanaydi: root FS mount bo'lmadi, init fayli yo'q, console buzilgan, kutubxona yo'q, binar yuklanmaydi. Kernel avval `rdinit=`, keyin `init=`, so'ng `/sbin/init`, `/etc/init`, `/bin/init`, `/bin/sh` ni sinaydi va hammasi muvaffaqiyatsiz bo'lsa panic qiladi. Tarmoq va disk to'liqligi bu bosqichda sabab emas."
  - q: "initramfs nima va nega kerak?"
    options:
      - "gzip cpio arxivi: kernel uni xotiraga ochadi, `/init` real root'ni topib mount qiladi"
      - "Diskdagi `/boot` bo'limining nomi: bootloader kernel image'ini va sozlamalarini shundan o'qiydi"
      - "Diskdagi vaqtinchalik swap fayli: boot paytida RAM yetmasa, kernel sahifalarni shunga yozadi"
      - "Shifrlangan kalitlar arxivi: root diskni ochadigan parollar saqlanadi, kod bo'lmaydi"
    answer: 0
    explain: "ramfs-rootfs-initramfs hujjati: 2.6 kernel'lari gzip qilingan cpio arxivini rootfs'ga ochadi; `init` fayli bo'lsa u PID 1 sifatida ishga tushadi va tizimni qolgan qismigacha ko'taradi, shu jumladan real root qurilmani topib mount qilishni. Root'ni topish uchun drayver yoki shifrni ochish kerak bo'lganda aynan shu kerak. Bu mashinada ham shunday: `rdinit=/process_api` ko'rsatilgan, lekin hozirgi `/` da bu fayl yo'q."
  - q: "`/sys/firmware/efi` katalogi serverda mavjud emas, `/boot` bo'sh. Nimani xulosa qilasiz?"
    options:
      - "Server buzilgan: UEFI yozuvlari o'chgan va `/boot` dagi kernel yo'qolgan"
      - "EFI'siz yuklangan, `/boot` bo'sh: kernel'ni hypervisor bevosita yuklagan"
      - "UEFI bilan yuklangan, lekin `/boot` fayllari boot tugagach avtomatik o'chiriladi"
      - "Tizim hech qayta yoqilmagan: bu yozuvlar faqat birinchi reboot'da paydo bo'ladi"
    answer: 1
    explain: "EFI bilan yuklangan tizimda `/sys/firmware/efi` bo'ladi (ABI/testing/sysfs-firmware-efi uning yozuvlarini tasvirlaydi). Bu Firecracker VM'da faqat `acpi` va `memmap` bor, `/boot` bo'sh, buyruq qatorida `rdinit=` va kernel versiyasi `6.18.44-fc-v1782`: kernel hypervisor tomonidan to'g'ridan-to'g'ri yuklangan. Bu normal; xulosa serverga emas, boot yo'liga tegishli."
  - q: "Quyidagilardan qaysi biri `init=/bin/sh` va `rdinit=/bin/sh` farqini to'g'ri aytadi?"
    options:
      - "Farqi yo'q: `rdinit=` shunchaki `init=` ning eski nomi, ikkalasi ham haqiqiy root'da ishlaydi"
      - "`init=` initramfs ichidagi dasturni, `rdinit=` esa haqiqiy root'dagi dasturni belgilaydi"
      - "`rdinit=` initramfs ichidagi `/init` ni, `init=` esa haqiqiy root'dagi init dasturini almashtiradi"
      - "`init=` PID 1 dasturini beradi, `rdinit=` esa o'sha dasturga uzatiladigan argumentni"
    answer: 2
    explain: "kernel-parameters: `init=` standart `/sbin/init` o'rniga, `rdinit=` esa ramdisk'dagi standart `/init` o'rniga ishga tushadigan dasturni beradi. initramfs hujjati ham aytadi: oddiy root uchun `init=/bin/sh`, initramfs uchun `rdinit=/bin/sh`. Kernel manbasida ikkalasi ham oldin yig'ilgan argumentlarni tashlaydi (LILO'ning `auto` argumenti tarixi)."
task:
  title: "Kernel buyruq qatori tahlilchisi"
  prompt: |
    `parseCmdline(line)` funksiyasini yozing. U `/proc/cmdline` ko'rinishidagi qatorni oladi va kernel buyruq qatori qoidalariga ko'ra bo'ladi.

    Qoidalar (`kernel-parameters` va kernel manbasidagi `unknown_bootoption` asosida):
    - Qator bo'shliqlar bo'yicha bo'linadi. Birinchi `--` dan keyingi hamma narsa init argumentlariga qo'shiladi (`--` ning o'zi emas; keyingi `--` lar oddiy argument).
    - `init=YO'L` va `rdinit=YO'L` mos ravishda `init` va `rdinit` maydoniga yoziladi (standart: `init` yo'q, `rdinit` = `/init`). Ikkalasi ham shu paytgacha yig'ilgan init argumentlarini tashlab yuboradi (muhitni emas).
    - `KNOWN` ro'yxatidagi parametrlar `kernel` obyektiga yoziladi: `=` bo'lsa matn qiymat, bo'lmasa `true`.
    - `BOOT_IMAGE=...` va `kexec` e'tiborsiz qoldiriladi.
    - Boshqa parametr nomida nuqta bo'lsa (`fsck.mode=force`), u modul parametri: `module` ro'yxatiga to'liq matni bilan tushadi. Faqat nomga qaraladi, qiymatdagi nuqta (`LANG=C.UTF-8`) hisobga olinmaydi.
    - Aks holda `=` bo'lsa init muhitiga (`initEnv`), bo'lmasa init argumentiga (`initArgs`) tushadi. Muhit standart `HOME=/` va `TERM=linux` bilan boshlanadi; shu nomli o'zgaruvchi kelsa, mavjudi almashtiriladi.

    Starter hamma narsani `kernel` ga yozadi va `--`, `init=`, noma'lum parametrlarni hisobga olmaydi.
  lang: ts
  starter: |
    type Parsed = {
      kernel: Record<string, string | true>;
      module: string[];
      initEnv: string[];
      initArgs: string[];
      init?: string;
      rdinit: string;
    };
    const KNOWN = new Set(["console", "quiet", "debug", "root", "ro", "rw", "panic", "nomodule", "loglevel"]);

    function parseCmdline(line: string): Parsed {
      const r: Parsed = { kernel: {}, module: [], initEnv: ["HOME=/", "TERM=linux"], initArgs: [], rdinit: "/init" };
      for (const t of line.trim().split(/\s+/)) {
        // TODO: "--", init=/rdinit=, KNOWN, BOOT_IMAGE/kexec, nuqtali nom (modul), muhit va argumentni ajrating.
        const eq = t.indexOf("=");
        const key = eq < 0 ? t : t.slice(0, eq);
        r.kernel[key] = eq < 0 ? true : t.slice(eq + 1);
      }
      return r;
    }

    const sample = "console=ttyS0 quiet panic=1 ext4.order_tree_blocks=1 rdinit=/process_api -- --firecracker-init --addr 0.0.0.0:2024";
    console.log(JSON.stringify(parseCmdline(sample), null, 2));
  solution: |
    type Parsed = {
      kernel: Record<string, string | true>;
      module: string[];
      initEnv: string[];
      initArgs: string[];
      init?: string;
      rdinit: string;
    };
    const KNOWN = new Set(["console", "quiet", "debug", "root", "ro", "rw", "panic", "nomodule", "loglevel"]);

    function parseCmdline(line: string): Parsed {
      const r: Parsed = { kernel: {}, module: [], initEnv: ["HOME=/", "TERM=linux"], initArgs: [], rdinit: "/init" };
      const tokens = line.trim().split(/\s+/).filter(Boolean);
      const dash = tokens.indexOf("--");
      const head = dash < 0 ? tokens : tokens.slice(0, dash);
      const tail = dash < 0 ? [] : tokens.slice(dash + 1);
      for (const t of head) {
        const eq = t.indexOf("=");
        const key = eq < 0 ? t : t.slice(0, eq);
        if (eq >= 0 && (key === "init" || key === "rdinit")) {
          if (key === "init") r.init = t.slice(eq + 1);
          else r.rdinit = t.slice(eq + 1);
          r.initArgs = [];
          continue;
        }
        if (KNOWN.has(key)) {
          r.kernel[key] = eq < 0 ? true : t.slice(eq + 1);
          continue;
        }
        if (key === "BOOT_IMAGE" || t === "kexec") continue;
        if (key.includes(".")) {
          r.module.push(t);
          continue;
        }
        if (eq >= 0) {
          const i = r.initEnv.findIndex((e) => e.startsWith(key + "="));
          if (i >= 0) r.initEnv[i] = t;
          else r.initEnv.push(t);
        } else {
          r.initArgs.push(t);
        }
      }
      r.initArgs.push(...tail);
      return r;
    }

    const sample = "console=ttyS0 quiet panic=1 ext4.order_tree_blocks=1 rdinit=/process_api -- --firecracker-init --addr 0.0.0.0:2024";
    console.log(JSON.stringify(parseCmdline(sample), null, 2));
  solutionNotes: |
    - Birinchi `--` qatorni ikkiga bo'ladi: `head` kernel tahlil qiladi, `tail` to'g'ridan-to'g'ri init argumentlariga qo'shiladi. Kernel manbasida ham shunday ikki o'tish bor: avval `--` gacha (`unknown_bootoption`), keyin `--` dan keyingisi (`set_init_arg`). Shu sabab argumentlar tartibi: avval noma'lum `kalit`lar, keyin `--` dan keyingilar.
    - `init=` va `rdinit=` kernel'ning o'z parametrlari. Kernel ularni ko'rganda init argumentlarini tozalaydi (LILO'ning `auto` argumentini init'ga o'tkazmaslik uchun qoldirilgan xatti-harakat). Muhit tozalanmaydi.
    - Tanilgan parametr (`KNOWN`) init'ga o'tmaydi. Tanilmagan, nuqtasiz parametr o'tadi: `=` li bo'lsa muhitga, yo'q bo'lsa argumentga. Nuqta nom ichida bo'lsa modul parametri; `LANG=C.UTF-8` esa nuqta qiymatda bo'lgani uchun muhitga tushadi.
    - Muhit standartlari `HOME=/` va `TERM=linux` kernel manbasida (`envp_init`) shunday; `TERM=xterm` ularni almashtiradi, qo'shmaydi.
    - Real kernel yana bir qator tafsilotni biladi (sysctl alias'lari, argument soni cheklovi `CONFIG_INIT_ENV_ARG_LIMIT=32`, qo'shtirnoq): mashq ularni modellamaydi.
  checklist:
    - "Birinchi `--` dan keyingi hamma narsa (keyingi `--` lar ham) `initArgs` oxiriga qo'shiladi"
    - "`init=` va `rdinit=` maydonlarga yoziladi va shu paytgacha yig'ilgan `initArgs` ni tozalaydi"
    - "Nuqtali nom (`fsck.mode=force`) `module` ga tushadi, qiymatdagi nuqta (`LANG=C.UTF-8`) esa hisobga olinmaydi"
    - "Tanilmagan `kalit=qiymat` muhitga (mavjud nomni almashtiradi), tanilmagan `kalit` argumentga tushadi"
    - "`BOOT_IMAGE=` va `kexec` e'tiborsiz qoldiriladi, bo'sh joylar ko'p bo'lsa ham to'g'ri ishlaydi"
---

## Muammo

Bir necha sahna bir-biriga o'xshamaydi, lekin ildizi bitta. Server qayta yoqildi, konsolda `No working init found. Try passing init= option to kernel.` yozuvi va u hech qayerga yurmaydi. Konteyner `docker stop` ga javob bermaydi va muddat tugagach SIGKILL bilan o'ldiriladi, chunki dastur PID 1 bo'lib qolgan va SIGTERM'ni ushlamaydi. Bulutdagi virtual mashina `panic=1` parametri bilan yuklangan: kernel yiqilgach u nega o'zi qayta yoqiladi? Ubuntu'da `/boot` to'la kernel fayllari, shu darsdagi Firecracker VM'da esa u bo'm-bo'sh va kernel baribir ishlayapti.

Bularning hammasi bitta zanjirning halqalari: firmware, bootloader, kernel, initramfs va PID 1. Kimning nimaga javobgar ekanini bilmasangiz, boot muammosini yo'qolgan "kompyuter qotib qoldi" sifatida ko'rasiz. Bilsangiz, har bosqichning o'z belgisi, o'z loglari va o'z qutqarish usuli bor. Bu darsda zanjirni birma-bir ochamiz, kernel buyruq qatori qanday o'qilishini va bootloader kernel'ga aynan nimalarni berishini ko'ramiz, so'ng PID 1 nega alohida jarayon ekanini laboratoriyada ko'rsatamiz.

## Asosiy g'oya

### Besh bosqich

`boot(7)` bootup jarayonini fazalarga ajratadi: hardware, OS loader, kernel, root user-space process, boot skriptlari. Zamonaviy Linux uchun `bootup(7)` buni quyidagicha beradi: firmware minimal ishga tushirishni qiladi va boshqaruvni boot loader'ga o'tkazadi, boot loader kernel'ni diskdan (yoki tarmoqdan) yuklaydi; kernel xotiradagi fayl tizimi (initramfs) orqali root'ni topadi; shundan keyin system manager (masalan systemd) ishlaydi.

```mermaid
flowchart LR
  F["Firmware: UEFI (yoki BIOS)"] --> B["Bootloader: GRUB, systemd-boot"]
  B --> K["Kernel: bzImage + buyruq qatori"]
  K --> I["initramfs: /init (PID 1)"]
  I --> R["Haqiqiy root: /sbin/init (PID 1)"]
  F -. "EFI stub: kernel to'g'ridan-to'g'ri" .-> K
```

**UEFI** firmware elektr kelgach birinchi ishlaydigan dastur: xotira va qurilmalarni minimal darajada ishga tushiradi va bootable dasturni topadi. UEFI'da bu dastur **EFI System Partition** (ESP) dagi `.efi` fayl bo'ladi. Muhim nuqta: firmware oddiy Linux fayl tizimlarini (ext4, xfs) bilmaydi. Kernel hujjati (`admin-guide/efi-stub.rst`) aytganidek, `bzImage` ESP'ga ko'chiriladi va unga `.efi` kengaytmasi beriladi, chunki ext4 EFI firmware'ga ko'rinmaydi. Eski BIOS'da bu rolni diskning birinchi 512 baytli bloki (MBR) o'ynagan; `boot(7)` uning cheklovi shunchalik qattiqligini aytadi (bo'lim jadvali bilan birga 512 bayt), shu sabab yuklash ikki bosqichli bo'lgan.

**Bootloader** (GRUB, systemd-boot) vazifasi `boot(7)` bo'yicha uchta: kernel'ni topish, xotiraga yuklash va ishga tushirish. Qo'shimcha ravishda initramfs'ni yuklaydi va kernel'ga **kernel command line**'ni beradi: bu `console=ttyS0 quiet root=...` ko'rinishidagi matn. Interaktiv menyu (bir nechta kernel orasida tanlash, parametrni qo'lda o'zgartirish) shu bosqichning imkoniyati.

Kernel o'zi ham EFI executable bo'la oladi: **EFI stub** (`CONFIG_EFI_STUB`) deb ataladigan qism bzImage'ni PE/COFF fayli sifatida ko'rsatadi, shunda firmware uni bevosita ishga tushiradi. Hujjat aytganidek, bu holda kernel o'zi bootloader vazifasini bajaradi. Bu mashinadagi holat bundan ham ixchamroq: hypervisor kernel'ni xotiraga to'g'ridan-to'g'ri joylab, uni ishga tushiradi. Quyida buni real buyruqlar bilan ko'ramiz.

### Kernel va birinchi jarayon

Kernel yuklangach `boot(7)` bo'yicha qurilmalarni ishga tushiradi, root fayl tizimini mount qiladi va **faqat shundan keyin** birinchi user-space jarayonni yaratadi; unga PID 1 raqami beriladi. Kernel'ning o'zi yaratadigan asosiy jarayonlar ikkita: PID 1 (user space) va PID 2 `kthreadd` (barcha kernel thread'larning otasi; 1-darsdagi `ps` chiqishida ko'rgansiz). Qolgan hamma jarayon PID 1 avlodi bo'ladi: shu sabab PID 1 tizimning "ildizi".

**initramfs** kerak, chunki root'ni topish uchun ba'zan drayver, shifrni ochish yoki LVM kerak. Bularning hammasini kernel'ning o'ziga joylab bo'lmaydi (yoki joylamaslik afzal). `ramfs-rootfs-initramfs` hujjatiga ko'ra, kernel gzip qilingan **initramfs** (cpio arxivi) ni xotiradagi rootfs'ga ochadi; ichida `init` fayli bo'lsa, uni PID 1 sifatida ishga tushiradi va u tizimni qolgan qismigacha ko'taradi, shu jumladan haqiqiy root qurilmani topib mount qilishni. `init` bo'lmasa, kernel eski yo'lga tushadi: root qurilmani o'zi mount qilib, `/sbin/init` ni ishga tushiradi. `bootup(7)` ham initramfs'ni "kernel xotiradagi tmpfs'ga ochadigan siqilgan cpio arxivi" deb tasvirlaydi.

Qolgan yo'lni `/sbin/init` bajaradi. `boot(7)`ning klassik SysV tasvirida u `/etc/inittab` ni o'qiydi; zamonaviy tizimlarda bu `systemd` (12-modul), kichik tizimlarda `busybox init` yoki `tini`. Konteynerlarda esa PID 1 ko'pincha ilovaning o'zi.

## Chuqurroq: buyruq qatori, boot protokoli va PID 1

### Kernel buyruq qatori qoidalari

Bootloader kernel'ga bitta matn beradi. Kernel uni `kernel-parameters` hujjatidagi qoidalar bo'yicha tahlil qiladi: matn birinchi `--` gacha o'qiladi; tanilgan parametrlar (`console=`, `quiet`, `panic=`, `root=`...) kernel'da qoladi. Tanimagan va nuqtasi yo'q parametr **init'ga** beriladi: `=` li bo'lsa init'ning muhitiga, yo'q bo'lsa argumentiga. `--` dan keyingi hamma narsa argument bo'ladi. Nuqtali parametrlar (`ipv6.disable=1`, `random.trust_cpu=1`) modullarniki: `modprobe` ularni `/proc/cmdline` dan o'zi topadi.

Kernel manbasidagi (`init/main.c`, v6.18) tafsilotlar hujjatda yo'q, ammo foydali: muhit `HOME=/` va `TERM=linux` bilan boshlanadi; `BOOT_IMAGE=` va `kexec` bootloader belgilari sifatida tashlab yuboriladi; argument va muhit soni `CONFIG_INIT_ENV_ARG_LIMIT` bilan cheklangan (bu kernel'da 32). Ikkita muhim parametr `init=` va `rdinit=`: birinchisi standart `/sbin/init` o'rniga, ikkinchisi ramdisk'dagi standart `/init` o'rniga ishga tushadigan dasturni beradi. Ikkalasi ham ulargacha yig'ilgan init argumentlarini tashlaydi.

Kernel init'ni qidirish tartibi `init/main.c` da ko'rinadi: avval `rdinit` (standart `/init`); u ishlamasa, `init=` berilgan bo'lsa shu (muvaffaqiyatsiz bo'lsa panic); keyin `CONFIG_DEFAULT_INIT` bo'lsa, so'ng `/sbin/init`, `/etc/init`, `/bin/init`, `/bin/sh`. Hammasi muvaffaqiyatsiz bo'lsa: `No working init found.` panic'i. `admin-guide/init.rst` buning sabablarini sanaydi: root FS mount bo'lmagan, init fayli yo'q, console buzilgan, kutubxona yetishmaydi, binar arxitekturaga mos emas.

### x86 boot protokoli: bootloader kernel'ga nima beradi

Kernel image (`bzImage`) boshida real-mode header bor, u 0x1F1 offsetdan boshlanadi (`Documentation/arch/x86/boot.rst`). Bootloader uni o'qiydi va tekshiradi: 0x1FE da `boot_flag` = `0xAA55`, 0x202 da `HdrS` imzosi, 0x206 da protokol versiyasi. Bootloader o'zi yozadigan maydonlar ("write (obligatory)" deb belgilangan): `type_of_loader` (0x210, o'z ID'si yoki ID'si yo'q bo'lsa `0xFF`), `cmd_line_ptr` (0x228, buyruq qatorining manzili), `ramdisk_image` va `ramdisk_size` (0x218 va 0x21C, initramfs'ning manzili va hajmi; bo'lmasa nol). `cmdline_size` (0x238) buyruq qatorining maksimal uzunligini aytadi; `cmd_line_ptr` 2.02 protokolidan beri bor. Ya'ni bootloader kernel'ga "fayllar" emas, **manzillar** beradi: initramfs va buyruq qatori xotirada turadi, kernel ularni shu manzillardan oladi. Laboratoriyada shu jarayonni sintetik header bilan modellaymiz.

### PID 1 nega boshqacha

PID 1 uchta o'ziga xos majburiyatga ega. **Birinchisi**: u o'lsa kernel panic qiladi (kernel manbasida `Attempted to kill init!`; PID namespace ichida bo'lsa, `pid_namespaces(7)` bo'yicha namespace'dagi hamma jarayon SIGKILL oladi). **Ikkinchisi**: yetim qolgan jarayonlar PID 1 ga o'tadi (`pid_namespaces(7)`, "Adoption of orphaned children"), shuning uchun PID 1 ularni `wait()` bilan yig'ishi kerak, aks holda zombie to'planadi (20-dars). **Uchinchisi**: `kill(2)` NOTES bo'yicha PID 1 ga faqat u o'zi handler o'rnatgan signallar yetib boradi: default harakatli SIGTERM e'tiborsiz qoladi. Shuning uchun `docker stop` ilova PID 1 bo'lganda ishlamaydi va ko'p konteynerlarda `tini` kabi kichik init ishlatiladi (11-modul).

## Misol: PID 1 va boot header

### Laboratoriya: kernel'siz PID 1

Kernel modelida `init: false` bersak, tayyor init yaratilmaydi: birinchi `spawn` qilingan dastur PID 1 bo'ladi. Quyidagi dastur PID 1 ning uchta xususiyatini ko'rsatadi: o'ziga yuborilgan `SIGTERM` e'tiborsiz qolishi, yetim jarayonning ota-onasi 1 ga o'tishi va PID 1 uni yig'ishi.

```os run
const k = new os.Kernel({ init: false });
k.spawn(function* pid1(sys) {
  yield sys.fork(function* servis(s) {
    yield s.kill(1, 15);
    yield s.write(1, "servis: SIGTERM yuborildi\n");
    return 0;
  });
  const r = yield sys.wait();
  yield sys.write(1, "pid1: servis " + r.pid + " yig'ildi, o'zim tirikman\n");
  // oraliq jarayon nabirani qoldirib o'ladi: nabira yetim bo'ladi
  yield sys.fork(function* oraliq(s) {
    yield s.fork(function* nabira(t) {
      yield t.sleep(5);
      yield t.write(1, "nabira: yetim bo'ldim, ppid=" + (yield t.getppid()) + "\n");
      return 0;
    });
    return 0;
  });
  for (let i = 0; i < 3; i++) yield sys.wait();
  return 0;
}, { name: "pid1" });
const res = k.run();
console.log("natija:", res.reason);
console.log(k.logs.filter((l) => /kill\(|e'tiborsiz|getppid|ECHILD/.test(l)).join("\n"));
```

```text
servis: SIGTERM yuborildi
pid1: servis 2 yig'ildi, o'zim tirikman
nabira: yetim bo'ldim, ppid=1
natija: idle
[pid   1] --- SIGTERM e'tiborsiz: PID 1 da handler yo'q ---
[pid   2] kill(1, 15) = 0
[pid   4] getppid() = 1
[pid   1] wait() = -1 ECHILD
```

Servis `kill(1, 15)` chaqirdi va `kill` `0` qaytardi, ya'ni signal yuborildi. Lekin `pid1` da `SIGTERM` handler'i yo'q, shuning uchun kernel uni `e'tiborsiz: PID 1 da handler yo'q` deb tashladi va `pid1` tirik qoldi. Real Linux'da ham xuddi shunday. Keyin `oraliq` o'ldi va uning bolasi `nabira` yetim qoldi; `getppid()` endi `1` qaytardi, ya'ni yetim PID 1 ga o'tdi. `pid1` `wait()` bilan ularni birma-bir yig'di va oxirgi `wait()` `ECHILD` bilan tugadi: bolalar qolmadi. Aynan shu ishni `systemd` yoki `tini` qiladi. Agar PID 1 `wait()` chaqirmasa, tugagan yetimlar zombie bo'lib qoladi.

### Laboratoriya: bootloader header'ga nima yozadi

x86 boot protokolidagi header'ni baytlar darajasida modellaymiz. Bu haqiqiy `bzImage` emas, balki hujjatdagi offsetlarga mos sintetik xotira; maqsad kim nimani yozishini ko'rsatish. Kernel build maydonlarni oldindan to'ldiradi (`boot_flag`, `HdrS`, versiya, `cmdline_size`). Bootloader esa avval tekshiradi, keyin o'zi yozadigan maydonlarni to'ldiradi. Versiya `0x020a` (2.10) va `cmdline_size` 2047 sintetik qiymatlar.

```os run
const img = new Uint8Array(0x400);
const dv = new DataView(img.buffer);
const OFF = { setup_sects: 0x1f1, boot_flag: 0x1fe, header: 0x202, version: 0x206, type_of_loader: 0x210, ramdisk_image: 0x218, ramdisk_size: 0x21c, cmd_line_ptr: 0x228, cmdline_size: 0x238 };
// 1) kernel build yozgan maydonlar
img[OFF.setup_sects] = 4;
dv.setUint16(OFF.boot_flag, 0xaa55, true);
img.set(Array.from("HdrS", (c) => c.charCodeAt(0)), OFF.header);
dv.setUint16(OFF.version, 0x020a, true);
dv.setUint32(OFF.cmdline_size, 2047, true);

const magic = () => String.fromCharCode(...img.slice(OFF.header, OFF.header + 4));
// 2) bootloader: tekshiradi va o'z maydonlarini yozadi
function load(cmdline: string, initrd?: { addr: number; size: number }) {
  if (dv.getUint16(OFF.boot_flag, true) !== 0xaa55) return "rad: boot_flag 0xAA55 emas";
  if (magic() !== "HdrS") return "rad: HdrS imzosi yo'q";
  if (dv.getUint16(OFF.version, true) < 0x0202) return "rad: protokol 2.02 dan eski, cmd_line_ptr yo'q";
  const max = dv.getUint32(OFF.cmdline_size, true);
  if (cmdline.length > max) return "rad: buyruq qatori " + cmdline.length + " > " + max;
  img[OFF.type_of_loader] = 0xff;
  dv.setUint32(OFF.cmd_line_ptr, 0x20000, true);
  dv.setUint32(OFF.ramdisk_image, initrd?.addr ?? 0, true);
  dv.setUint32(OFF.ramdisk_size, initrd?.size ?? 0, true);
  return "OK";
}
const hex = (n: number) => "0x" + n.toString(16);
console.log(load("console=ttyS0 quiet", { addr: 0x3000000, size: 0x180000 }));
console.log(load("x".repeat(3000)));
os.table([
  { maydon: "boot_flag", offset: hex(OFF.boot_flag), qiymat: hex(dv.getUint16(OFF.boot_flag, true)), yozadi: "kernel build" },
  { maydon: "header", offset: hex(OFF.header), qiymat: magic(), yozadi: "kernel build" },
  { maydon: "version", offset: hex(OFF.version), qiymat: hex(dv.getUint16(OFF.version, true)), yozadi: "kernel build" },
  { maydon: "type_of_loader", offset: hex(OFF.type_of_loader), qiymat: hex(img[OFF.type_of_loader]), yozadi: "bootloader" },
  { maydon: "cmd_line_ptr", offset: hex(OFF.cmd_line_ptr), qiymat: hex(dv.getUint32(OFF.cmd_line_ptr, true)), yozadi: "bootloader" },
  { maydon: "ramdisk_image", offset: hex(OFF.ramdisk_image), qiymat: hex(dv.getUint32(OFF.ramdisk_image, true)), yozadi: "bootloader" },
  { maydon: "ramdisk_size", offset: hex(OFF.ramdisk_size), qiymat: hex(dv.getUint32(OFF.ramdisk_size, true)), yozadi: "bootloader" },
]);
```

```text
OK
rad: buyruq qatori 3000 > 2047
 maydon         | offset | qiymat    | yozadi
----------------+--------+-----------+--------------
 boot_flag      | 0x1fe  | 0xaa55    | kernel build
 header         | 0x202  | HdrS      | kernel build
 version        | 0x206  | 0x20a     | kernel build
 type_of_loader | 0x210  | 0xff      | bootloader
 cmd_line_ptr   | 0x228  | 0x20000   | bootloader
 ramdisk_image  | 0x218  | 0x3000000 | bootloader
 ramdisk_size   | 0x21c  | 0x180000  | bootloader
```

Birinchi `load` muvaffaqiyatli bo'ldi va jadval bootloader to'ldirgan maydonlarni ko'rsatadi: `cmd_line_ptr` buyruq qatori xotirada qayerdaligini, `ramdisk_image` va `ramdisk_size` initramfs manzili va hajmini beradi. Bootloader kernel'ga fayl nomini emas, manzilni uzatadi. Ikkinchi chaqiruv buyruq qatori 3000 belgi bo'lgani uchun `cmdline_size` dan oshib, rad etildi: bootloader'da ham, kernel'da ham buyruq qatorining uzunlik chegarasi bor. `type_of_loader` `0xFF`: hujjat bo'yicha o'z ID'si belgilanmagan bootloader shuni yozadi.

### Real: bu VM qanday yuklangan

Endi real Firecracker VM'dagi boot izlarini ko'ramiz. Avval kernel buyruq qatori (to'liq matn uzun, kerakli qismi):

```bash
tr ' ' '\n' < /proc/cmdline | grep -E '^(console=|quiet$|panic=|nomodule$|rdinit=|--$)'
```

```text
console=ttyS0
quiet
panic=1
nomodule
rdinit=/process_api
--
```

Qatorda `console=ttyS0` (konsol - serial port), `panic=1` (panic'dan 1 soniya keyin qayta yoqish; `kernel-parameters` bo'yicha musbat qiymat soniyalarda), `nomodule` (modullar o'chiq: 2-darsdagi `CONFIG_MODULES` o'rnatilmagan), `rdinit=/process_api` (initramfs'dan ishga tushadigan dastur) va `--`. Nuqtali parametrlar (`random.trust_cpu=1` kabi) ham bor; ular modul va kichik tizimlarniki. `--` dan keyin nima bor ekanini PID 1 ko'rsatadi:

```bash
tr '\0' '\n' < /proc/1/cmdline | head -3
ps -o pid,ppid,comm -p 1,2
```

```text
/process_api
--firecracker-init
--addr
  PID  PPID COMMAND
    1     0 process_api
    2     0 kthreadd
```

PID 1 ning argv'i: avval dastur yo'li (`rdinit` dan), keyin `--` dan keyingi argumentlar; `--` ning o'zi argv'da yo'q. PID 1 va PID 2 ikkalasining ota-onasi `0`: bu kernel'ning o'zi (swapper), u jarayon emas. Hozirgi `ps` ko'rsatishicha PID 1 `process_api`, `systemd` emas; `/sbin/init` fayli bor (`../lib/systemd/systemd` ga symlink), lekin bu VM uni ishlatmaydi. Endi bootloader va UEFI yo'qligini tekshiramiz:

```bash
ls /sys/firmware
ls /sys/firmware/efi 2>&1
ls -A /boot | wc -l
ls /process_api 2>&1
```

```text
acpi
memmap
ls: cannot access '/sys/firmware/efi': No such file or directory
0
ls: cannot access '/process_api': No such file or directory
```

`/sys/firmware/efi` yo'q: kernel EFI orqali yuklanmagan. `/boot` bo'sh: bu yerda kernel fayllari yo'q, VM kernel'ni hypervisor'dan oldi. Eng qiziq natija oxirgisi: buyruq qatori `rdinit=/process_api` deydi, lekin hozirgi `/` da bunday fayl yo'q. Bu mantiqiy: dastur initial rootfs'dan (initramfs) ishga tushgan, keyin tizim `/dev/vda` dagi ext4 root'ga o'tgan. Qanday o'tganini (`switch_root` yoki shunga o'xshash usul) VM ichidan ko'rib bo'lmaydi, shuning uchun bu xulosa, kuzatuv emas. Kernel sozlamalari bu yo'lni qo'llab-quvvatlaydi:

```bash
zcat /proc/config.gz | grep -E '^CONFIG_(BLK_DEV_INITRD|RD_GZIP|RD_ZSTD|INIT_ENV_ARG_LIMIT)='
cat /proc/sys/kernel/panic
```

```text
CONFIG_INIT_ENV_ARG_LIMIT=32
CONFIG_BLK_DEV_INITRD=y
CONFIG_RD_GZIP=y
CONFIG_RD_ZSTD=y
1
```

`CONFIG_BLK_DEV_INITRD=y`: initrd/initramfs qo'llanadi, gzip va zstd siqish yoqilgan. `/proc/sys/kernel/panic` ham `1`: buyruq qatoridagi `panic=1` shu sysctl'ning qiymatini belgilaydi; `admin-guide/sysctl/kernel.rst` bo'yicha musbat son panic'dan keyin shuncha soniya kutib qayta yoqish degani.

### Mashq: kernel buyruq qatori tahlilchisi

`parseCmdline` ni yozing. Starter hamma tokenni `kernel` ga yozadi, lekin `--`, `init=`, `rdinit=`, nuqtali parametrlar va init'ga o'tadigan noma'lum parametrlarni ajratmaydi.

```os run
type Parsed = {
  kernel: Record<string, string | true>;
  module: string[];
  initEnv: string[];
  initArgs: string[];
  init?: string;
  rdinit: string;
};
const KNOWN = new Set(["console", "quiet", "debug", "root", "ro", "rw", "panic", "nomodule", "loglevel"]);

function parseCmdline(line: string): Parsed {
  const r: Parsed = { kernel: {}, module: [], initEnv: ["HOME=/", "TERM=linux"], initArgs: [], rdinit: "/init" };
  for (const t of line.trim().split(/\s+/)) {
    // TODO: "--", init=/rdinit=, KNOWN, BOOT_IMAGE/kexec, nuqtali nom (modul), muhit va argumentni ajrating.
    const eq = t.indexOf("=");
    const key = eq < 0 ? t : t.slice(0, eq);
    r.kernel[key] = eq < 0 ? true : t.slice(eq + 1);
  }
  return r;
}

const sample = "console=ttyS0 quiet panic=1 ext4.order_tree_blocks=1 rdinit=/process_api -- --firecracker-init --addr 0.0.0.0:2024";
console.log(JSON.stringify(parseCmdline(sample), null, 2));
```

```os test
const a = parseCmdline("console=ttyS0 quiet panic=1 ext4.order_tree_blocks=1 rdinit=/process_api -- --firecracker-init --addr 0.0.0.0:2024");
check("kernel parametrlari: console matn, quiet bayroq, panic matn", () => a.kernel.console === "ttyS0" && a.kernel.quiet === true && a.kernel.panic === "1");
check("rdinit ajraladi; '--' dan keyingilar init argumenti ('--' o'zi emas)", () => a.rdinit === "/process_api" && a.initArgs.join(" ") === "--firecracker-init --addr 0.0.0.0:2024");
check("nuqtali nom modul parametri: init'ga o'tmaydi, muhit standart qoladi", () => a.module.join() === "ext4.order_tree_blocks=1" && a.initEnv.join() === "HOME=/,TERM=linux");
const b = parseCmdline("  ro debug myflag TERM=xterm fsck.mode=force LANG=C.UTF-8 BOOT_IMAGE=/vmlinuz kexec -- one -- two ");
check("tanilmagan 'kalit' argument, 'kalit=qiymat' muhit; qiymatdagi nuqta modul emas; TERM almashadi", () => b.initEnv.join() === "HOME=/,TERM=xterm,LANG=C.UTF-8" && b.module.join() === "fsck.mode=force" && b.init === undefined && b.rdinit === "/init");
check("BOOT_IMAGE va kexec tashlanadi; argumentlar tartibi: noma'lumlar, so'ng '--' dan keyingilar (ikkinchi '--' argument)", () => b.initArgs.join(" ") === "myflag one -- two" && b.kernel.ro === true && b.kernel.debug === true);
const c = parseCmdline("splash single init=/bin/sh x=1 y");
check("init= oldingi argumentlarni tashlaydi, muhitni emas; keyingi argument qoladi", () => c.init === "/bin/sh" && c.initArgs.join() === "y" && c.initEnv.includes("x=1"));
```

Tuzatish uchun qatorni birinchi `--` bo'yicha ikkiga bo'ling. Birinchi qismdagi tokenlar uchun tartib muhim: avval `init=` va `rdinit=`, keyin `KNOWN`, `BOOT_IMAGE`/`kexec`, nuqtali nom, so'ng muhit va argument. Ikkinchi qismni `initArgs` oxiriga qo'shing.

## Qachon qo'llamaslik kerak

- **Bootloader o'rnatilgan deb faraz qilish.** Bulutdagi VM, Firecracker, kernel'ni to'g'ridan-to'g'ri yuklaydigan konteyner hosti, QEMU `-kernel`: hammasida GRUB yo'q. `/boot` ni qidirib `grub.cfg` ni tahrir qilish bunday tizimda hech nima o'zgartirmaydi, kernel parametri esa hypervisor yoki orchestrator sozlamasida o'zgaradi.
- **`/proc/cmdline` ni sozlama manbai deb olish.** U faqat kernel olgan matnni ko'rsatadi. `modprobe.d` dagi, `sysctl.d` dagi yoki systemd'ning o'z sozlamalari unda yo'q, shunga ko'ra `/proc/cmdline` da yo'q parametr yoqilmagan degani emas.
- **Konteynerda ilovani PID 1 qilib ishga tushirish va signal xatti-harakatiga ishonish.** Ilova SIGTERM handler'ini o'zi o'rnatmasa, `docker stop` kutadi va SIGKILL bilan o'ldiradi (graceful shutdown bo'lmaydi). Yo handler yozing, yo kichik init (`tini`) ishlating.
- **Boot muammosida avval tarmoq yoki diskni tekshirish.** Kernel panic yoki `No working init found` bosqichi tarmoqdan oldin: sabab root FS mount, init fayli yoki console'da. Avval `init.rst` ro'yxatini ko'ring, so'ng boshqasini.
- **Kernel parametrini `grub.cfg` ga qo'lda yozib saqlash.** Distributivlar bu faylni `update-grub` yoki shunga o'xshash vosita bilan qayta yaratadi: qo'lda o'zgartirish keyingi kernel yangilanishida yo'qoladi. Doimiy parametr distributiv ko'rsatgan joyga yoziladi (masalan `/etc/default/grub`).

## Production'da

- **Hozirgi boot qanday bo'lgan:** `cat /proc/cmdline`, `ls /sys/firmware/efi` (UEFI yoki yo'q), `ps -o pid,comm -p 1` (PID 1 kim). Bulutda `dmesg | head` va `journalctl -b` (systemd bo'lsa) boot loglarini ko'rsatadi; bu mashinada ring buffer allaqachon aylanib ketgan, shuning uchun u yerdan boot xabarlarini ko'rsata olmadik.
- **Qutqarish rejimi:** bootloader menyusida buyruq qatoriga `init=/bin/sh` (initramfs'siz) yoki `rdinit=/bin/sh` (initramfs ichida) qo'shib bir martalik yuklash. Qo'lda yozilgan o'zgarish diskka saqlanmaydi: faqat shu yuklash uchun. Root fayl tizimi shunda ko'pincha faqat o'qish uchun mount bo'ladi: `mount -o remount,rw /` kerak.
- **Konteynerda PID 1:** `ps -o pid,ppid,stat,comm` ichidagi zombie'lar (`Z`) PID 1 yig'maganini bildiradi. `docker run --init` yoki Kubernetes'da `shareProcessNamespace` bilan init jarayoni qo'shiladi (11-modul).
- **Kernel yangilanishidan keyin:** yangi kernel yuklanmasa, bootloader menyusidan oldingisini tanlang. Shu sabab distributivlar bir nechta kernel saqlaydi. Initramfs'ni qayta yaratish (Ubuntu'da `update-initramfs`) root FS drayveri yoki shifrlash o'zgarganda kerak.
- **Panic'dan keyin avtomatik qayta yoqish:** `panic=N` (soniya) yoki `/proc/sys/kernel/panic`. Cloud'da `panic=1` kabi qiymat tez tiklanish beradi; lekin panic sababini yo'qotmaslik uchun `kdump` yoki konsol loglarini saqlang.

## Xulosa

- Zanjir: firmware (UEFI) - bootloader (yoki EFI stub) - kernel - initramfs'dagi `/init` - haqiqiy root'dagi init. Har bosqichning o'z vazifasi: firmware bootable dasturni topadi, bootloader kernel'ni va initramfs'ni yuklaydi, kernel qurilmalarni va root'ni tayyorlaydi, init xizmatlarni ko'taradi.
- Kernel buyruq qatori `--` gacha tahlil qilinadi: tanilganlar kernel'da qoladi, tanilmagan nuqtasizlari init'ga (muhit yoki argument), nuqtalilar modullarga, `--` dan keyingisi init argumentiga o'tadi. `init=` va `rdinit=` ishga tushadigan dasturni almashtiradi.
- Bootloader kernel'ga xotira manzillarini beradi: `cmd_line_ptr`, `ramdisk_image`, `ramdisk_size` x86 header'ida bootloader yozadigan maydonlar; kernel imzo (`HdrS`) va protokol versiyasini tekshiradi.
- PID 1 maxsus: u o'lsa tizim (yoki namespace) ham o'ladi, yetimlarni yig'ishi kerak va unga faqat handler o'rnatilgan signallar yetadi. Konteynerda ilova PID 1 bo'lsa, SIGTERM handler'i yoki `tini` kerak.
- Bu Firecracker VM'da bootloader ham UEFI ham yo'q: `/sys/firmware/efi` va `/boot` bo'sh, PID 1 `rdinit=/process_api` orqali boshlangan `process_api`. Bu xulosalarning hammasi real buyruqlar bilan tasdiqlangan, faqat initramfs'dan `/dev/vda` ga o'tish usuli ichkaridan ko'rinmaydi.
