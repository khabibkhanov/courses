---
n: 2
slug: linux-tuzilishi
title: "Linux tuzilishi: kernel, distributiv, GNU va versiyalar"
summary: "\"Linux\" so'zi ostida nima yashiringan: kernel, GNU userland (glibc, coreutils, bash), paket menejeri va distributiv. Bir mashinada kernel va userland alohida versiyalanishi (bu muhitda Ubuntu 24.04 userland'i ustida 6.18 kernel ishlaydi) real `uname`, `dpkg -S`, `/proc/config.gz` chiqishlari bilan ko'rsatiladi. Kernel versiya raqami (`6.18.44-fc-v1782`) qismlari, 2-3 oylik rolling release, merge window, rc va stable/longterm siklini kernel hujjati bo'yicha hisoblab ko'ramiz. Mashqda kernel release satrini parse qilib, versiyalarni to'g'ri taqqoslaysiz."
duration: 55
sources:
  - id: k-howto
    note: "Kirish: kernel GNU C va GNU toolchain'da yozilgan, standart C kutubxonasiga tayanmaydi (freestanding muhit)"
  - id: k-process
    note: "The big picture: rolling release, merge window, -rc, stable 9.x.y va long term kernel'lar, versiya raqamlash izohi"
  - id: love-lkd
    note: "1-bob: Unix'dan Linux'gacha, kernel'ning vazifasi va monolit tuzilishi"
quiz:
  - q: "Serverda `uname -r` chiqishi `6.18.44-fc-v1782`. Bu satrning qismlari haqida to'g'ri gap qaysi?"
    options:
      - "`6` - distributiv versiyasi, `.18` - chiqqan oyi, `.44` - kuni, qolgani esa build raqami"
      - "`6.18` - kernel release, `.44` - stable yangilanishi, `-fc-v1782` - local version"
      - "`6.18.44` - glibc versiyasi, `-fc-v1782` esa kernel va protsessor arxitekturasini bildiradi"
      - "`6.18` - kernel release, `.44` - system call'lar soni, `-fc-v1782` - distributiv versiyasi"
    answer: 1
    explain: "Kernel Makefile'ida `VERSION`, `PATCHLEVEL`, `SUBLEVEL` va `EXTRAVERSION` maydonlari bor; stable jamoa `x.y.z` ketma-ketligida yangilanish chiqaradi. `-fc-v1782` bu muhitdagi `CONFIG_LOCALVERSION`. Distributiv versiyasi `/etc/os-release` da (Ubuntu 24.04.5), libc versiyasi alohida (`ldd --version`)."
  - q: "Ilova Alpine asosidagi Docker image'da ishlaydi, host esa Ubuntu 24.04. Konteyner ichida `uname -r` va `ldd`/libc haqida nima to'g'ri?"
    options:
      - "`uname -r` image'dagi Alpine kernel'ining versiyasini beradi, libc esa host'dan olinadi"
      - "Ikkalasi ham image'dan: Alpine image o'z kernel'ini ham, musl libc'sini ham olib keladi"
      - "Ikkalasi ham host'dan: konteyner host'ning kernel'i bilan birga uning libc'sini ham ulashadi"
      - "`uname -r` host kernel'ini ko'rsatadi, musl libc va asboblar image'dan keladi"
    answer: 3
    explain: "Konteyner kernel'ni host bilan ulashadi: `uname` system call'i host kernel'ining release satrini qaytaradi. Image esa faqat userland'ni (libc, coreutils/busybox, kutubxonalar) beradi. Shu sabab konteyner ichidagi dastur uchun kernel'ning imkoniyatlari host'ga, libc'ning xatti-harakati image'ga bog'liq."
  - q: "Skript kernel versiyalarini matn sifatida saralaydi: `printf '6.9.0\\n6.18.44\\n5.15.0\\n' | sort` va oxirgi qatorni 'eng yangi' deb oladi. Muammo nima?"
    options:
      - "Matn tartibida `6.9.0` `6.18.44` dan keyin turadi, raqamli `sort -V` kerak bo'ladi"
      - "Muammo yo'q: `sort` nuqtali satrlarni versiya deb tanib, qismlarini son sifatida solishtiradi"
      - "`sort` o'sish tartibida chiqaradi, shuning uchun eng yangi versiyani birinchi qatordan olish kerak"
      - "Versiyalarni raqam bilan taqqoslab bo'lmaydi: avval distributiv nomi bo'yicha guruhlash kerak"
    answer: 0
    explain: "Lug'at tartibida belgi-belgi solishtiriladi: '6.9' dagi '9' '6.18' dagi '1' dan katta. Versiya qismlari (major, minor, patch) alohida son sifatida solishtirilishi kerak: 6.18 > 6.9. Shu xato package pinning va deploy skriptlarida uchrab turadi."
  - q: "Production serverda `apt upgrade` yangi `linux-image` paketini o'rnatdi, lekin `uname -r` hamon eski versiyani ko'rsatmoqda. Nega?"
    options:
      - "`uname` versiyani keshda saqlaydi: kesh eskirgach, odatda ertasi kuni yangi versiya chiqadi"
      - "`apt` yangi image'ni yuklab olgan, lekin uni diskka o'rnatish uchun alohida `apt install` kerak"
      - "Kernel bootda xotiraga yuklangan: yangi image qayta yoqilgach faol bo'ladi"
      - "Yangi kernel darhol faol bo'lgan, lekin `uname` uni faqat yangi ochilgan shell'da ko'rsatadi"
    answer: 2
    explain: "Ishlayotgan kernel - bootloader yuklagan kod; paket menejeri faqat diskdagi fayllarni almashtiradi. `uname -r` ishlayotgan kernel'ning release satrini `/proc/sys/kernel/osrelease` orqali beradi. Userland kutubxonalarida (libc) esa yangilanish yangi ishga tushadigan jarayonlarga ta'sir qiladi, reboot shart emas."
  - q: "Linus yangi release'ning `-rc1` versiyasini e'lon qildi (merge window yopildi). Bu bosqichda mainline'ga qanday o'zgarishlar qabul qilinadi?"
    options:
      - "Yangi katta imkoniyatlar: rc1 yangi sikl boshlanishi, shuning uchun ular hozir kiritiladi"
      - "Faqat hujjat o'zgarishlari: kod rc1 da muzlatiladi, matnlar esa release'gacha yangilanadi"
      - "Hech qanday o'zgarish: rc1 kodi muzlatilgan va release'gacha faqat sinovdan o'tkaziladi"
      - "Asosan xato va regressiya tuzatishlari; yangi imkoniyatlar keyingi merge window'ni kutadi"
    answer: 3
    explain: "Kernel hujjatiga ko'ra rc1 stabilizatsiya boshlanganini bildiradi: keyingi 6-10 hafta davomida deyarli faqat muammolarni tuzatuvchi patch'lar qabul qilinadi, har hafta yangi rc chiqadi. Yangi katta imkoniyatlar merge window'da (ikki hafta atrofida) kiritiladi."
  - q: "Eski Node.js binary yillar oldingi kernel'da qurilgan va yangi kernel'da muammosiz ishlaydi. Ammo uchinchi tomon drayveri (kernel moduli) yangi kernel'da qayta kompilyatsiya talab qiladi. Nega bunday farq?"
    options:
      - "Drayverlar user space'dan sekinroq, shuning uchun har kernel'da qayta optimallanadi"
      - "Syscall interfeysi barqaror, kernel ichidagi API esa barqaror emas"
      - "Node.js kernel interfeysidan foydalanmaydi: hammasini V8 o'zi bajaradi"
      - "Drayverlar C'da, Node.js JavaScript'da: shuning uchun binary'si eskirmaydi"
    answer: 1
    explain: "Kernel hujjatlari ikki interfeysni ajratadi: user space uchun syscall interfeysi o'zgarmasligi kafolatlanadi (eski binary'lar ishlashda davom etadi), kernel ichidagi API va binary interfeys esa barqaror emas, shuning uchun kernel'dan tashqarida yuradigan drayver har versiyada moslanishi kerak. Node.js ham `read`, `write` kabi system call'lar orqali kernel bilan gaplashadi."
  - q: "Ikkita mashinada kernel versiyasi bir xil: `6.18.44`. Biri `io_uring` ni qo'llaydi, ikkinchisida u o'chirilgan. Eng to'g'ri izoh qaysi?"
    options:
      - "Bu mumkin emas: bir xil versiyadagi kernel'lar bir xil manbadan, demak imkoniyatlari ham bir xil"
      - "Ikkinchi mashinada libc eskiroq: `io_uring` kernel'da emas, libc ichida amalga oshirilgan"
      - "Imkoniyatni versiya emas, qurilishdagi `CONFIG_*` tanlovi va ish vaqtidagi sysctl'lar belgilaydi"
      - "Ikkinchi mashinada dastur root emas: `io_uring` faqat root jarayonlari uchun kompilyatsiya qilinadi"
    answer: 2
    explain: "Kernel qurilganda yuzlab `CONFIG_*` parametrlari tanlanadi (bu muhitda hatto yuklanuvchi modullar ham o'chirilgan: `CONFIG_MODULES` o'rnatilmagan). Distributiv va bulut kernel'lari bir xil versiyada turli imkoniyatlar bilan chiqadi. Shu sabab versiya raqami imkoniyatlarning to'liq kafolati emas; konfiguratsiyani va sysctl'larni tekshiring."
task:
  title: "Kernel release satrini parse qilish va taqqoslash"
  prompt: |
    Ikkita funksiya yozing.

    `parseRelease(s)` - `uname -r` satrini ajratadi va quyidagilarni qaytaradi: `major`, `minor`, `patch` (sonlar; `patch` yo'q bo'lsa `0`), `rc` (satrda `-rcN` bo'lsa `N`, aks holda `null`), `abi` (qo'shimcha qismning boshidagi `-NNN` bo'lsa shu son, aks holda `0`; masalan Ubuntu `6.8.0-155-generic` da `155`). Namunalar: `6.18.44-fc-v1782` -> major 6, minor 18, patch 44, rc null, abi 0; `6.8.0-155-generic` -> abi 155; `6.1-rc7` -> major 6, minor 1, patch 0, rc 7.

    `compareRelease(a, b)` - ikki satrni solishtiradi: `-1` (a eski), `0` (teng) yoki `1` (a yangi). Tartib: `major`, `minor`, `patch` son sifatida; keyin release (`rc === null`) uning o'z `-rcN` versiyalaridan yangi, ikki rc bo'lsa kattaroq `N` yangi; oxirida `abi`.

    Testlar `6.9.0` va `6.18.0`, `5.15.0-91-generic` va `5.15.0-100-generic`, `6.1-rc7` va `6.1` kabi juftliklarni tekshiradi. Starter satrlarni matn sifatida taqqoslaydi, shuning uchun `6.9` ni `6.18` dan yangi deb hisoblaydi.
  lang: ts
  starter: |
    type Release = { major: number; minor: number; patch: number; rc: number | null; abi: number };

    function parseRelease(s: string): Release {
      // TODO: major.minor[.patch] ni, -rcN ni va -NNN (abi) ni ajrating.
      const [major, minor] = s.split(".").map(Number);
      return { major, minor, patch: 0, rc: null, abi: 0 };
    }

    function compareRelease(a: string, b: string): -1 | 0 | 1 {
      // TODO: son sifatida taqqoslang (hozir matn sifatida).
      return a < b ? -1 : a > b ? 1 : 0;
    }

    const list = ["6.9.0", "6.18.44-fc-v1782", "5.15.0-91-generic", "5.15.0-100-generic", "6.1-rc7", "6.1"];
    console.log(parseRelease("6.8.0-155-generic"));
    console.log([...list].sort(compareRelease).join("\n"));
  solution: |
    type Release = { major: number; minor: number; patch: number; rc: number | null; abi: number };

    function parseRelease(s: string): Release {
      const m = s.match(/^(\d+)\.(\d+)(?:\.(\d+))?(.*)$/);
      if (!m) throw new Error("kernel release emas: " + s);
      const extra = m[4];
      const rc = extra.match(/-rc(\d+)/);
      const abi = extra.match(/^-(\d+)/);
      return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3] ?? 0), rc: rc ? Number(rc[1]) : null, abi: abi ? Number(abi[1]) : 0 };
    }

    function compareRelease(a: string, b: string): -1 | 0 | 1 {
      const x = parseRelease(a), y = parseRelease(b);
      const cmp = (p: number, q: number) => (p < q ? -1 : p > q ? 1 : 0);
      for (const key of ["major", "minor", "patch"] as const) {
        const c = cmp(x[key], y[key]);
        if (c) return c;
      }
      if (x.rc !== y.rc) {
        if (x.rc === null) return 1;
        if (y.rc === null) return -1;
        return cmp(x.rc, y.rc);
      }
      return cmp(x.abi, y.abi);
    }

    const list = ["6.9.0", "6.18.44-fc-v1782", "5.15.0-91-generic", "5.15.0-100-generic", "6.1-rc7", "6.1"];
    console.log(parseRelease("6.8.0-155-generic"));
    console.log([...list].sort(compareRelease).join("\n"));
  solutionNotes: |
    - Versiya qismlari alohida son: `6.18 > 6.9`. Matn bo'yicha taqqoslashda `"9" > "1"` bo'lgani uchun teskari natija chiqadi.
    - `patch` ixtiyoriy (`6.1` yoki `6.1-rc7`), shuning uchun regex'da `(?:\.(\d+))?` va default `0`.
    - Release `-rcN` dan yangi: `rc === null` ni "cheksiz katta" deb ko'rish kerak. `6.1-rc7 < 6.1`, `6.1-rc2 < 6.1-rc7`.
    - Ubuntu ABI raqami (`-155-`) ham son: `91 < 100`. Qo'shimcha qismdagi `-fc-v1782` kabi satrlar taqqoslashga kirmaydi, ular tartibni belgilamaydi.
    - `Array.prototype.sort` komparator sifatida `compareRelease` ni qabul qiladi, shuning uchun alohida saralash kodi kerak emas.
  checklist:
    - "`major`, `minor`, `patch` son sifatida taqqoslanadi (`6.18 > 6.9`)"
    - "`patch` yo'q bo'lsa `0` deb olinadi"
    - "`-rcN` release'dan eski, ikki rc'da kattaroq `N` yangi"
    - "Ubuntu `-NNN-` ABI raqami son sifatida solishtiriladi"
---

## Muammo

Jamoada birinchi marta shunday xato uchraydi: CI'da yig'ilgan Node.js binary (yoki native addon) production serverda `version 'GLIBC_2.38' not found` xatosi bilan ishga tushmaydi. Kimdir "serverda kernel eski ekan" deydi va kernel'ni yangilashni taklif qiladi. Bu to'g'ri tashxis emas: xato libc'dan, kernel'dan emas. Boshqa vaziyat: `apt upgrade` yangi kernel o'rnatdi, lekin `uname -r` eski raqamni ko'rsatadi. Yoki ikkita serverda kernel versiyasi bir xil, ammo birida `io_uring` yoki cgroup imkoniyati ishlaydi, ikkinchisida ishlamaydi.

Bu holatlar bir savolga tayanadi: "Linux" deganda aynan nima nazarda tutilyapti va uning qismlari qanday versiyalanadi? Ko'pchilik "Ubuntu 24.04" yoki "kernel 6.18" deb bitta raqam bilan javob beradi. Aslida bir mashinada kamida to'rt mustaqil narsa bor: kernel, standart C kutubxonasi, asboblar to'plami va paket menejeri. Ularni kim yetkazishini bilmasdan xatoni to'g'ri qatlamdan qidirib bo'lmaydi.

## Asosiy g'oya

### Linux faqat kernel

Linux kernel 1991 yilda Linus Torvalds boshlagan loyiha; u operatsion tizimning faqat markaziy qismi: jarayonlar, xotira, fayl tizimlari, tarmoq va drayverlar. Kernel o'zi shell ham, `ls` ham, kompilyator ham, kutubxona ham bermaydi. Kernel hujjati (HOWTO) ham buni aytadi: kernel GNU C bilan GNU toolchain yordamida yozilgan, lekin standart C kutubxonasiga tayanmaydi: u o'zi uchun freestanding muhit. Ya'ni kernel `glibc` ishlatmaydi va `printf`, `malloc` kabi funksiyalarni user space'dagidek ishlatolmaydi.

Foydalanuvchi ko'radigan hamma narsa kernel ustidagi userland: GNU loyihasi (1983 yildan boshlangan) yaratgan `glibc` (standart C kutubxona), `coreutils` (`ls`, `cp`, `cat`), `bash`, `gcc`, `binutils`. Shu sabab ba'zan "GNU/Linux" deyiladi: tizim ikki loyihaning birikmasi. Hamma distributivda GNU asboblari bo'lmaydi: Alpine Linux `glibc` o'rniga `musl` va GNU asboblari o'rniga `busybox` ishlatadi. Kernel esa hammasida bir xil Linux.

**Distributiv** - kernel, userland, paket menejeri, boshlang'ich sozlamalar va yangilanish siyosatini bitta mahsulotga yig'ib, versiyalaydigan va qo'llab-quvvatlaydigan loyiha: Ubuntu va Debian (`dpkg`/`apt`, `.deb`), Fedora va RHEL oilasi (`rpm`/`dnf`), Alpine (`apk`). 16-darsda paket menejerini batafsil ko'ramiz.

```mermaid
flowchart TB
  subgraph D["distributiv (masalan, Ubuntu 24.04)"]
    direction TB
    APP["ilovalar: Node.js, nginx, PostgreSQL"]
    LIB["kutubxonalar: glibc (libc6), OpenSSL, ..."]
    TOOLS["asboblar: bash, coreutils, apt, systemd"]
  end
  K["Linux kernel (vmlinux): jarayon, xotira, fayl tizimi, tarmoq, drayverlar"]
  HW["hardware"]
  APP --> LIB
  TOOLS --> LIB
  LIB -->|"system call"| K
  K --> HW
```

### Kim nimani yetkazadi

| Qism | Misol | Qayerdan keladi | Yangilanish |
|------|-------|-----------------|-------------|
| Kernel | `6.18.44-fc-v1782` | kernel.org kodi, distributiv yoki bulut provayderi quradi | Qayta ishga tushirish (yoki livepatch) |
| Standart C kutubxona | `glibc 2.39` (paket `libc6`) | distributiv | Paket yangilanishi; yangi jarayonlar yangisini oladi |
| Asboblar | `coreutils 9.4`, `bash 5.2.21` | distributiv | Paket yangilanishi |
| Paket menejeri | `dpkg`, `apt` | distributiv | O'zi ham paket |
| Konteyner image'i | Alpine yoki Debian userland | image muallifi | Image'ni qayta yig'ish |

Muhim oqibat: **konteyner kernel'ni host bilan ulashadi**, userland'ni esa image'dan oladi. Alpine image'li konteyner Ubuntu host'da `uname -r` da Ubuntu host kernel'ini ko'radi, lekin `musl` bilan ishlaydi. Shuning uchun "GLIBC topilmadi" libc muammosi, "yangi syscall ishlamayapti" esa kernel muammosi: ikkalasi mustaqil.

## Chuqurroq: versiya raqamlari, release sikli va barqarorlik

### `uname -r` ichida nima

Kernel Makefile'ining boshida to'rtta maydon turadi: `VERSION`, `PATCHLEVEL`, `SUBLEVEL`, `EXTRAVERSION`. Ular `6.18.44` va qo'shimcha qismni beradi, qurish konfiguratsiyasidagi `CONFIG_LOCALVERSION` esa oxiriga o'z qismini yopishtiradi. Bu muhitda `6.18.44-fc-v1782` quyidagicha ochiladi:

| Qism | Qiymat | Ma'no |
|------|--------|-------|
| `6.18` | VERSION.PATCHLEVEL | mainline release |
| `.44` | SUBLEVEL | shu release'ning 44-stable yangilanishi |
| `-fc-v1782` | `CONFIG_LOCALVERSION` | quruvchi qo'shgan qism (bu muhitda Firecracker VM kernel'i) |

Ubuntu'da shakl boshqacha: `6.8.0-155-generic` - `6.8` mainline, `.0` - SUBLEVEL, `155` - Ubuntu paketining ABI raqami, `generic` - kernel turi.

Kernel hujjati yana bir narsani eslatadi: kernel semantik versiyalashdan foydalanmaydi. Birinchi raqam "x" yetarlicha katta bo'lganda oshiriladi (4.20 dan keyin 5.0 chiqdi), o'zi esa mazmunga ega emas. Shuning uchun `6.x` ni "breaking change" deb o'qimang.

### Rolling release

Kernel vaqt bo'yicha, rolling modelda chiqadi: yangi release har ikki-uch oyda. Sikl kernel hujjatiga ko'ra shunday:

1. **Merge window** (ikki hafta atrofida): tayyor va ma'qullangan kod mainline'ga qo'shiladi, kunda 1000 ga yaqin o'zgarish.
2. Linus `-rc1` ni e'lon qiladi: yangi imkoniyatlar to'xtaydi.
3. Keyingi 6-10 hafta ichida deyarli faqat xatolarni tuzatish; har hafta yangi `-rcN`, odatda `-rc6` dan `-rc9` gacha.
4. Release chiqadi va sikl qaytadan boshlanadi.

Release'dan keyin uni **stable jamoa** (hujjatda Greg Kroah-Hartman va Sasha Levin) `9.x.y` ko'rinishida yangilab boradi: faqat jiddiy xatolarni tuzatuvchi va mainline'ga allaqachon kirgan patch'lar. Oddiy release uchun stable yangilanishlar odatda keyingi siklning biroz ortigacha chiqib turadi. Ba'zi release'lar **long term** (LTS) deb belgilanadi va uzoqroq qo'llab-quvvatlanadi, ro'yxati `kernel.org/category/releases.html` da. Hujjat ta'kidlaydi: tanlov faqat maintainer'ning ehtiyoji va vaqtiga bog'liq.

```mermaid
flowchart LR
  A["merge window (ikki hafta atrofida)"] --> B["-rc1"]
  B --> C["-rc2, -rc3, ... (haftalik)"]
  C --> D["release 6.x"]
  D --> E["stable: 6.x.1, 6.x.2, ..."]
  D --> A
```

### Barqarorlik: nima buzilmaydi

Kernel hujjatlari ikki interfeysni qat'iy ajratadi. **Kernel'dan user space'ga** interfeys (system call'lar va ularning semantikasi) barqaror: `Documentation/ABI/` bo'limi `stable/` darajasini belgilaydi, syscall'lar uchun o'zgarmaslik kutiladi. Maqolada 0.9 dan oldingi kernel uchun qurilgan dastur 2.6 kernel'da ishlayotgani eslatiladi. **Kernel ichidagi** API va binary interfeys esa ataylab barqaror emas: Greg Kroah-Hartman'ning "stable API nonsense" maqolasi bunga sabab sifatida kernelning doimiy takomili va drayverlarni kernel daraxtiga qo'shish zarurligini keltiradi. Shuning uchun Node.js binary'ingiz yangi kernel'da ishlayveradi, kernel'dan tashqaridan qurilgan drayver esa (masalan, ba'zi GPU yoki fayl tizimi modullari) har versiyada qayta qurilishi kerak.

### Konfiguratsiya: versiya imkoniyatni belgilamaydi

Bir versiyadagi kernel yuzlab `CONFIG_*` tanlovlari bilan quriladi: fayl tizimlari, cgroup, namespace, modullarni yuklash, preemption modeli. Distributiv kernel'lari ko'p narsani yoqadi va ko'pini modul qiladi; bulut yoki Firecracker kabi minimal kernel'lar kerakmasini kesib tashlaydi. Shuning uchun "kernel 6.18 da `X` bor" degan gap yetarli emas: konfiguratsiyani tekshirish kerak (`/proc/config.gz` yoki `/boot/config-$(uname -r)`). Distributiv versiyani yana bir tomondan chalkashtiradi: enterprise distributivlar eski versiyaga yangi imkoniyatlarni backport qiladi, shu sabab raqam imkoniyat ro'yxatini to'liq aks ettirmaydi.

## Misol: o'z mashinamizdagi qatlamlar

Avval bu muhitda kernel va userland alohida ekanini real asboblar bilan tekshiramiz.

```bash
uname -r
cat /proc/version
head -3 /etc/os-release
```

```text
6.18.44-fc-v1782
Linux version 6.18.44-fc-v1782 (builder@sandboxing) (gcc (GCC) 16.2.0, GNU ld (GNU Binutils) 2.46) #1 SMP PREEMPT_DYNAMIC @0
PRETTY_NAME="Ubuntu 24.04.5 LTS"
NAME="Ubuntu"
VERSION_ID="24.04"
```

Userland - Ubuntu 24.04.5, kernel esa 6.18.44 (Ubuntu 24.04 odatda 6.8 bilan keladi; bu kernel alohida qurilgan). `/proc/version` kernel qaysi kompilyator va binutils bilan qurilganini ham aytadi. `uname -r` qayerdan olinadi? `uname` dasturi `uname` system call'ini chaqiradi:

```bash
strace -e trace=uname uname -r 2>&1 | head -2
```

```text
uname({sysname="Linux", nodename="vm", ...}) = 0
6.18.44-fc-v1782
```

Kernel o'z release satrini `struct utsname` ichida qaytaradi; xuddi shu satr `/proc/sys/kernel/osrelease` faylida ham turadi. Userland qismlari va ularning egalari:

```bash
ldd --version | head -1
bash --version | head -1
ls --version | head -1
dpkg -S /usr/bin/ls /usr/bin/bash /usr/lib/x86_64-linux-gnu/libc.so.6
```

```text
ldd (Ubuntu GLIBC 2.39-0ubuntu8.12) 2.39
GNU bash, version 5.2.21(1)-release (x86_64-pc-linux-gnu)
ls (GNU coreutils) 9.4
coreutils: /usr/bin/ls
bash: /usr/bin/bash
libc6:amd64: /usr/lib/x86_64-linux-gnu/libc.so.6
```

`dpkg -S` har faylning qaysi paketga tegishliligini ko'rsatadi: `ls` - `coreutils`, `libc.so.6` - `libc6`. Kernel esa bu ro'yxatda yo'q: bu mashinada kernel'ni `dpkg` boshqarmaydi. Kernel'ning qurilish konfiguratsiyasini `/proc/config.gz` beradi:

```bash
zcat /proc/config.gz | grep -E '^(# )?CONFIG_(MODULES|LOCALVERSION|HZ|PREEMPT_DYNAMIC)[= ]'
```

```text
CONFIG_LOCALVERSION="-fc-v1782"
CONFIG_PREEMPT_DYNAMIC=y
CONFIG_HZ=250
# CONFIG_MODULES is not set
```

`-fc-v1782` aynan `CONFIG_LOCALVERSION`. Bu kernel'da yuklanuvchi modullar umuman yo'q (`CONFIG_MODULES` o'rnatilmagan): hamma narsa kernel ichiga qurilgan, shuning uchun oddiy serverdagi `lsmod` kabi buyruq bu yerda ma'nosiz. Bu "versiya = imkoniyat" degan tasavvurning amaldagi qarshi misoli.

### Laboratoriya: `/etc/os-release` va paket oilasi

`/etc/os-release` - distributivni mashina o'qiy oladigan shaklda tasvirlaydigan fayl (`KEY=value`). Skriptlar `ID` va `ID_LIKE` bo'yicha qaysi paket menejeri ishlatilishini aniqlaydi. Quyidagi blok shu matnni parse qiladi.

```os run
const osRelease = `PRETTY_NAME="Ubuntu 24.04.5 LTS"
NAME="Ubuntu"
VERSION_ID="24.04"
VERSION="24.04.5 LTS (Noble Numbat)"
ID=ubuntu
ID_LIKE=debian`;

function parseOsRelease(text: string) {
  const out: Record<string, string> = {};
  for (const line of text.split("\n")) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m) out[m[1]] = m[2].replace(/^"(.*)"$/, "$1");
  }
  return out;
}

const r = parseOsRelease(osRelease);
const families = (r.ID_LIKE ?? r.ID).split(" ");
const manager = families.includes("debian") ? "dpkg/apt" : families.includes("rhel") || families.includes("fedora") ? "rpm/dnf" : "noma'lum";
os.table([{ id: r.ID, versiya: r.VERSION_ID, ota_oila: r.ID_LIKE, paket_menejeri: manager }]);
```

```text
 id     | versiya | ota_oila | paket_menejeri
--------+---------+----------+----------------
 ubuntu | 24.04   | debian   | dpkg/apt
```

`ID=ubuntu` o'zi yetmaydi: `ID_LIKE=debian` Ubuntu'ning Debian oilasidan ekanini bildiradi, shuning uchun `dpkg` va `.deb` ishlatiladi. Muhim nuqta: bu qaror kernel'ga bog'liq emas. Konteynerda shu fayl image'ning userland'ini tasvirlaydi, host'ning emas.

### Laboratoriya: kernel release sikli

Kernel hujjati 5.4 siklining sanalarini keltiradi (2019 yil). Shu jadval bo'yicha merge window, stabilizatsiya va butun sikl uzunligini hisoblaymiz. Sana farqini `Date.UTC` bilan olamiz (`Date.now()` yo'q, natija deterministik).

```os run
const day = (m: number, d: number) => Date.UTC(2019, m - 1, d) / 86400000;
const cycle: [string, number][] = [
  ["5.3 release", day(9, 15)], ["5.4-rc1", day(9, 30)], ["5.4-rc2", day(10, 6)], ["5.4-rc3", day(10, 13)],
  ["5.4-rc4", day(10, 20)], ["5.4-rc5", day(10, 27)], ["5.4-rc6", day(11, 3)], ["5.4-rc7", day(11, 10)],
  ["5.4-rc8", day(11, 17)], ["5.4 release", day(11, 24)],
];
os.table(cycle.map(([nom, t], i) => ({ voqea: nom, oldingisidan_kun: i ? t - cycle[i - 1][1] : 0, siklning_kuni: t - cycle[0][1] })));
const rc1 = cycle[1][1], last = cycle[cycle.length - 1][1];
console.log("merge window:", rc1 - cycle[0][1], "kun; rc1 dan release gacha:", last - rc1, "kun;", Math.round((last - rc1) / 7), "hafta");

// 5.2 stable yangilanishlari: 7-iyul release, 5.2.21 - 11-oktabr (oxirgisi)
const stableDays = Date.UTC(2019, 9, 11) / 86400000 - Date.UTC(2019, 6, 7) / 86400000;
console.log("5.2: release'dan oxirgi stable yangilanishgacha", stableDays, "kun, 21 ta yangilanish");
```

```text
 voqea       | oldingisidan_kun | siklning_kuni
-------------+------------------+---------------
 5.3 release | 0                | 0
 5.4-rc1     | 15               | 15
 5.4-rc2     | 6                | 21
 5.4-rc3     | 7                | 28
 5.4-rc4     | 7                | 35
 5.4-rc5     | 7                | 42
 5.4-rc6     | 7                | 49
 5.4-rc7     | 7                | 56
 5.4-rc8     | 7                | 63
 5.4 release | 7                | 70
merge window: 15 kun; rc1 dan release gacha: 55 kun; 8 hafta
5.2: release'dan oxirgi stable yangilanishgacha 96 kun, 21 ta yangilanish
```

Merge window 15 kun davom etdi, rc1 dan release'gacha 55 kun (8 hafta), butun sikl 70 kun, ya'ni 10 hafta. `-rc` lar orasida odatda 7 kun (rc1 va rc2 orasida 6): bu "haftalik rc" qoidasi. Stable tomoni: 5.2 release'idan keyin 96 kun ichida 21 ta stable yangilanish chiqdi va 5.2.21 oxirgisi bo'ldi. Bu jadval faqat 5.4 va 5.2 uchun: boshqa siklning uzunligi sal farq qiladi (hujjat "ikki-uch oy" deydi). Hozirgi release'lar uchun kernel.org'ning release sahifasiga qarang.

### Mashq: kernel release satrini parse qilish

Versiyalarni to'g'ri taqqoslash skriptlarda tez-tez kerak bo'ladi: qaysi kernel yangiroq, qaysi serverlar `5.15` dan eski. Starter satrni matn sifatida solishtiradi va `6.9` ni `6.18` dan yangi deb hisoblaydi.

```os run
type Release = { major: number; minor: number; patch: number; rc: number | null; abi: number };

function parseRelease(s: string): Release {
  // TODO: major.minor[.patch] ni, -rcN ni va -NNN (abi) ni ajrating.
  const [major, minor] = s.split(".").map(Number);
  return { major, minor, patch: 0, rc: null, abi: 0 };
}

function compareRelease(a: string, b: string): -1 | 0 | 1 {
  // TODO: son sifatida taqqoslang (hozir matn sifatida).
  return a < b ? -1 : a > b ? 1 : 0;
}

const list = ["6.9.0", "6.18.44-fc-v1782", "5.15.0-91-generic", "5.15.0-100-generic", "6.1-rc7", "6.1"];
console.log(parseRelease("6.8.0-155-generic"));
console.log([...list].sort(compareRelease).join("\n"));
```

```os test
check("6.18.44-fc-v1782 to'g'ri ajraladi", () => {
  const r = parseRelease("6.18.44-fc-v1782");
  return r.major === 6 && r.minor === 18 && r.patch === 44 && r.rc === null && r.abi === 0;
});
check("Ubuntu 6.8.0-155-generic: abi 155", () => parseRelease("6.8.0-155-generic").abi === 155 && parseRelease("6.8.0-155-generic").patch === 0);
check("6.9.0 < 6.18.0 (son sifatida)", () => compareRelease("6.9.0", "6.18.0") === -1 && compareRelease("6.18.0", "6.9.0") === 1);
check("ABI: 5.15.0-91 < 5.15.0-100", () => compareRelease("5.15.0-91-generic", "5.15.0-100-generic") === -1);
check("6.1-rc7 < 6.1 va 6.1-rc2 < 6.1-rc7", () => compareRelease("6.1-rc7", "6.1") === -1 && compareRelease("6.1-rc2", "6.1-rc7") === -1 && parseRelease("6.1-rc7").rc === 7);
check("teng versiyalar 0 beradi va to'liq saralash to'g'ri", () => {
  const sorted = ["6.9.0", "6.18.44", "5.15.0", "6.1", "6.1-rc7"].sort(compareRelease);
  return compareRelease("6.1.0", "6.1") === 0 && sorted.join(" ") === "5.15.0 6.1-rc7 6.1 6.9.0 6.18.44";
});
```

Tuzatish uchun regex bilan `major.minor[.patch]` ni oling, qolgan qismidan `-rcN` va boshidagi `-NNN` ni ajrating. Taqqoslashda tartibni eslang: `major`, `minor`, `patch`, so'ng release `-rcN` dan yangi, oxirida `abi`.

## Qachon qo'llamaslik kerak

- **"Kernel'ni yangilasam hamma muammo hal bo'ladi".** Yo'q. Yangi kernel yangi xatolar, o'zgargan default'lar va drayver regressiyalarini ham olib keladi. Muammo kutubxonada (libc, OpenSSL) bo'lsa kernel yangilanishi hech narsani o'zgartirmaydi. Avval xatoning qaysi qatlamda ekanini aniqlang.
- **"Versiya raqami imkoniyatni kafolatlaydi".** Backport va `CONFIG_*` farqi tufayli raqam yetarli emas: imkoniyatni to'g'ridan-to'g'ri tekshiring (`/proc/config.gz`, `/sys`, kerakli syscall'ni sinash).
- **"Linux = Ubuntu".** Ubuntu - distributiv, Linux - kernel. Kernel'ni almashtirib (masalan, Ubuntu userland ustiga boshqa quruvchining kernel'ini qo'yib) bo'ladi, bu muhit shuning misoli.
- **Eng yangi mainline kernel production'da.** Yangi imkoniyat kerak bo'lmasa, distributivning qo'llab-quvvatlanadigan yoki long term kernel'i xavfsizlik va barqarorlik jihatidan ma'qulroq: unga stable yangilanishlar muntazam keladi. Mainline'ni faqat aniq imkoniyat uchun va test bilan oling.
- **Konteynerni "yengil virtual mashina" deb o'ylash.** Konteyner o'z kernel'iga ega emas: kernel yangilanishi yoki kernel xatosi host'dagi hamma konteynerga tegadi (11-modulda batafsil).

## Production'da

- **Hozir nima ishlayapti:** `uname -r` (kernel), `cat /etc/os-release` (distributiv), `ldd --version | head -1` (libc), `uname -m` (arxitektura). Hisobot yoki xatolik tiketiga to'rttasini ham yozing.
- **Kernel imkoniyati bormi:** `zcat /proc/config.gz` yoki `/boot/config-$(uname -r)` da kerakli `CONFIG_*` ni qidiring; ish vaqti sozlamalari uchun `sysctl -a` va `/sys`.
- **Paket egasi:** `dpkg -S <fayl>` (Debian/Ubuntu), `rpm -qf <fayl>` (RPM oilasi): faylni qaysi paket yetkazganini bilmasangiz, yangilanish ta'siri noaniq.
- **Yangilangan kernel faolmi:** o'rnatilgan image bilan ishlayotgan `uname -r` ni solishtiring; farq bo'lsa reboot kutilmoqda. Ko'p serverlar uchun buni avtomatlashtirilgan tekshiruvga qo'shing.
- **Versiyalarni taqqoslash:** skriptda `sort -V` yoki qismlarga ajratib son sifatida solishtiring, hech qachon oddiy `sort` bilan emas.

## Xulosa

- Linux - faqat kernel. Userland (glibc, coreutils, bash), paket menejeri va sozlamalar distributivdan keladi; kernel standart C kutubxonasiga tayanmaydi.
- Bir mashinada kernel va userland mustaqil versiyalanadi: bu muhitda Ubuntu 24.04.5 userland'i ustida 6.18.44 kernel. Konteynerda userland image'dan, kernel host'dan keladi.
- `uname -r` = mainline release (`6.18`) + stable yangilanish (`.44`) + quruvchining qo'shimcha qismi. Kernel semantik versiyalashdan foydalanmaydi; qismlarni son sifatida taqqoslang.
- Kernel rolling release: ~2 hafta merge window, haftalik `-rc`lar (5.4 sikli 70 kun), so'ng stable `x.y.z` yangilanishlari va tanlangan long term release'lar.
- User space interfeysi (syscall) barqaror, kernel ichki interfeysi emas. Imkoniyatni versiya raqamiga emas, qurilish konfiguratsiyasi va sozlamalarga qarab tekshiring.
