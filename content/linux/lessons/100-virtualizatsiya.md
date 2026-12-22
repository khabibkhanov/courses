---
n: 100
slug: virtualizatsiya
title: "Virtualizatsiya: KVM, hypervisor, Firecracker va gVisor"
summary: "Konteyner umumiy yadroni bo'lishadi, shuning uchun uning izolyatsiyasi yadroning o'z xatolariga bog'liq. Dars boshqa chegaralarni ko'rsatadi: apparat virtualizatsiyasi (VM exit, KVM, EPT bilan ikki o'lchamli sahifa yurishi), microVM (Firecracker: minimal qurilma modeli, jailer) va foydalanuvchi maydonidagi yadro (gVisor Sentry). Shu mashinaning o'zi virtual mashina: /dev/kvm yo'q, hypervisor bayrog'i bor, cpuid buyrug'i VM exit tufayli oddiy buyruqdan minglab marta qimmat, buni C dasturi bilan o'lchaymiz. Laboratoriyada sahifa yurishi, exit narxi va KVM_RUN tsikli modellashtiriladi."
duration: 70
sources:
  - id: k-kvm
    note: "KVM API: /dev/kvm, system/VM/vcpu fd'lari, KVM_CREATE_VM, KVM_CREATE_VCPU, KVM_RUN, kvm_run exit sabablari (KVM_EXIT_IO, KVM_EXIT_MMIO); x86 mmu hujjati (EPT/NPT = two-dimensional paging), KVM cpuid imzosi, nested VMX"
  - id: firecracker
    note: "Firecracker design: bitta microVM = bitta jarayon (API, VMM, vCPU thread'lari), minimal qurilma modeli (VirtIO net/block/vsock, serial, i8042), seccomp va jailer (cgroup, namespace, chroot)"
  - id: gvisor
    note: "gVisor: foydalanuvchi maydonidagi 'application kernel', runsc OCI runtime, platformalar (KVM, systrap, ptrace); README: seccomp filtri ham, odatiy VM ham emas"
  - id: intel-sdm
    note: "Intel SDM: VMX operatsiyasi, VM entry/exit, EPT (bu dars konseptual manba sifatida; sahifa raqamlari tekshirilmagan, aniqlik uchun kernel hujjatlariga tayanildi)"
quiz:
  - q: "Konteynerdan chiqib ketish (container escape) uchun hujumchiga odatda nima yetadi va microVM bu holatni qanday o'zgartiradi?"
    options:
      - "Alohida zaiflik yetmaydi: namespace'lar syscall'larni to'sadi, microVM esa shunchaki tezroq"
      - "Docker daemon'ni buzish kerak; microVM daemon'siz ishlaydi, lekin yadro umumiy qoladi"
      - "Umumiy yadrodagi bitta zaiflik yetadi; microVM'da esa ilova o'zining guest yadrosida ishlaydi"
      - "Umumiy yadrodagi bitta zaiflik; microVM'da ham shu yadro, faqat syscall filtri qattiqroq"
    answer: 2
    explain: "Konteyner umumiy yadroda ishlaydi (gVisor README: 'container escape is possible with a single vulnerability'). microVM'da ilova alohida guest yadro ichida, hujum yuzasi esa KVM va VMM'ning qurilma emulyatsiyasiga qisqaradi (Firecracker minimal qurilma modeli shu uchun)."
  - q: "Bu mashinada `ls /dev/kvm` xato beradi, `/proc/cpuinfo` da `hypervisor` bayrog'i bor, `vmx` yo'q. Bundan nima kelib chiqadi?"
    options:
      - "Bu jismoniy server, `vmx` yo'qligi KVM modulini hali hech kim yuklamaganini bildiradi"
      - "Biz o'zimiz VM ichidamiz va tashqi hypervisor bizga nested VMX imkoniyatini umuman bermagan"
      - "`hypervisor` bayrog'i KVM borligini bildiradi, `/dev/kvm` ni `modprobe` yaratib beradi"
      - "Biz konteyner ichidamiz: `hypervisor` bayrog'i ham, `vmx` yo'qligi ham shundan"
    answer: 1
    explain: "`hypervisor` bayrog'i CPU'ni virtual mashina sifatida ko'rayotganimizni bildiradi, KVM mavjudligini emas. Kernel hujjati: VMX'da guest'lar VMX buyruqlarini ishlata olmaydi; nested VMX alohida xususiyat va tashqi hypervisor uni yoqishi kerak. `vmx` bayrog'i yo'q, shuning uchun `/dev/kvm` ham yo'q."
  - q: "KVM'da vCPU yaratish va ishga tushirishning to'g'ri ketma-ketligi qaysi?"
    options:
      - "`KVM_CREATE_VM`, so'ng VM fd'da `KVM_CREATE_VCPU`, keyin esa vcpu fd'da `KVM_RUN`"
      - "`/dev/kvm` ochiladi va shu fd'da `KVM_RUN` chaqiriladi, vCPU o'zi yaratiladi"
      - "`KVM_CREATE_VCPU` `/dev/kvm` fd'ida, so'ng vcpu fd'da `KVM_CREATE_VM` va `KVM_RUN`"
      - "Avval `/dev/kvm` da `KVM_RUN`, so'ng `KVM_CREATE_VM` va `KVM_CREATE_VCPU` chaqiriladi"
    answer: 0
    explain: "KVM API uch qavatli fd'larga tayanadi: /dev/kvm (system ioctl'lar, VM yaratadi), VM fd (xotira tartibi, vCPU yaratadi), vcpu fd (KVM_RUN). KVM_RUN guest'ni ishga tushiradi va VMM ishlay olmaydigan hodisada (masalan KVM_EXIT_IO, KVM_EXIT_MMIO) foydalanuvchi maydoniga qaytadi."
  - q: "`KVM_RUN` `KVM_EXIT_IO` sababi bilan qaytdi. Bu nimani bildiradi va VMM nima qilishi kerak?"
    options:
      - "Guest o'chishni so'radi: VMM vCPU thread'ini to'xtatib, VM'ni yopishi kerak"
      - "Guest xotirasi yetmadi: VMM yangi sahifa ajratib, `KVM_RUN` ni qaytarishi kerak"
      - "Guest port I/O qildi: VMM qurilmani emulyatsiya qilib, `KVM_RUN` ni qayta chaqiradi"
      - "Host signali keldi: VMM shunchaki `KVM_RUN` ni hech narsasiz qayta chaqiradi"
    answer: 2
    explain: "kvm_run da exit_reason va io (yo'nalish, port, o'lcham, data_offset) maydonlari beriladi. VMM (masalan Firecracker'ning vCPU thread'i) shu qurilmani emulyatsiya qiladi va KVM_RUN bilan guest'ni davom ettiradi. Shu tsiklda har exit 'qimmat': bu darsdagi o'lchovda cpuid exit'i oddiy syscall'dan o'nlab marta sekin."
  - q: "4 darajali guest sahifa jadvali va 4 darajali host EPT bilan TLB miss'dagi eng yomon holatda necha xotira o'qishi kerak (virtualizatsiyasiz 4)?"
    options:
      - "8"
      - "16"
      - "20"
      - "24"
    answer: 3
    explain: "Guest'ning har darajasi uchun avval sahifa jadvali sahifasining GPA'sini host'da tarjima qilish (4 o'qish) va PTE o'qish (1) kerak: 4 * 5 = 20, so'ng yakuniy GPA uchun yana 4: jami 24, ya'ni (4+1)(4+1)-1. Katta (2 MiB) sahifalar daraja sonini kamaytirib shu qiymatni tushiradi (darsdagi jadvalda 15 gacha)."
  - q: "`runsc` (gVisor) ni o'zi virtual mashina ichida (nested virtualization yo'q) ishlatmoqchisiz. gVisor hujjatiga ko'ra qaysi platforma mos?"
    options:
      - "KVM platformasi: VM ichida ham doim eng tezi, chunki apparat yordamidan foydalanadi"
      - "Faqat `ptrace`: `systrap` eskirgan va nested virtualization'siz muhitda ishlamaydi"
      - "`systrap` (yoki `ptrace`): ular nested virtualization'siz ham ishlaydi"
      - "Platforma tanlanmaydi: `runsc` VM ichida ekanini aniqlab, KVM'ni o'zi emulyatsiya qiladi"
    answer: 2
    explain: "gVisor hujjati: bare-metal'da KVM platformasi eng yaxshi, VM ichida yoki virtualizatsiya yo'q mashinada `systrap` yaxshiroq; nested VM'da KVM platformasi ishlashi mumkin, lekin systrap ko'pincha tezroq. `systrap` 2023 o'rtasida `ptrace` o'rnini default sifatida egalladi."
  - q: "Firecracker'ni `jailer` bilan ishga tushirish nimaga xizmat qiladi?"
    options:
      - "VMM'ni cgroup va chroot bilan o'rab, imtiyozlarni tashlaydi: ikkinchi himoya qatlami"
      - "Guest'ga host CPU'laridan qo'shimcha yadrolar ajratib, ishga tushishni tezlatadi"
      - "Guest'ning disk tasvirini shifrlab, host'dan o'qib bo'lmaydigan qiladi"
      - "Guest'ning tarmoq trafigini filtrlaydi, VMM jarayonining o'ziga tegmaydi"
    answer: 0
    explain: "Firecracker hujjati: jailer cgroup va chroot kabi imtiyoz talab qiladigan resurslarni sozlaydi, imtiyozlarni tashlaydi va Firecracker'ga exec qiladi; qo'shimcha seccomp filtrlari Firecracker o'zi o'rnatadi. Bu 92-97 darslardagi namespace, cgroup va chroot/pivot_root'ning aynan o'zi, lekin endi VMM jarayonini o'rab turibdi."
task:
  title: "KVM_RUN tsikli: kichik VMM"
  prompt: |
    `runGuest(prog)` funksiyasini yozing: u guest dasturini bajaradigan kichik VMM. Guest buyruqlari:

    - `{ op: "add", value }`: `acc += value`. Guest'ning o'zida bajariladi, exit yo'q.
    - `{ op: "out", port, value }`: port I/O yozuvi, `KVM_EXIT_IO`: `exits.io++`. Agar `port === 0x3f8` (serial) bo'lsa, `String.fromCharCode(value)` ni `console` ga qo'shing; boshqa portlar e'tiborsiz qoldiriladi (lekin exit sanaladi).
    - `{ op: "mmioW", addr, value }`: qurilma registriga yozish, `KVM_EXIT_MMIO`: `exits.mmio++`, `regs[addr] = value`.
    - `{ op: "mmioR", addr }`: registrdan o'qish, `exits.mmio++`, `acc = regs[addr] ?? 0`.
    - `{ op: "halt" }`: `exits.shutdown++` va VM to'xtaydi (keyingi buyruqlar bajarilmaydi).

    Dastur `halt`siz tugasa, shunchaki tugaydi (`shutdown` o'smaydi). Natija: `{ console, acc, exits: { io, mmio, shutdown } }`.
  lang: ts
  starter: |
    type Insn =
      | { op: "add"; value: number }
      | { op: "out"; port: number; value: number }
      | { op: "mmioW"; addr: number; value: number }
      | { op: "mmioR"; addr: number }
      | { op: "halt" };
    type Result = { console: string; acc: number; exits: { io: number; mmio: number; shutdown: number } };

    function runGuest(prog: Insn[]): Result {
      const res: Result = { console: "", acc: 0, exits: { io: 0, mmio: 0, shutdown: 0 } };
      // TODO: har buyruq uchun: exit bo'ladimi? bo'lsa qurilmani emulyatsiya qiling (serial 0x3f8, mmio registrlar), halt'da to'xtang
      return res;
    }

    const prog: Insn[] = [
      { op: "out", port: 0x3f8, value: 72 }, { op: "out", port: 0x3f8, value: 105 },
      { op: "add", value: 5 }, { op: "mmioW", addr: 0x1000, value: 7 }, { op: "mmioR", addr: 0x1000 }, { op: "halt" },
    ];
    console.log(runGuest(prog));
  solution: |
    type Insn =
      | { op: "add"; value: number }
      | { op: "out"; port: number; value: number }
      | { op: "mmioW"; addr: number; value: number }
      | { op: "mmioR"; addr: number }
      | { op: "halt" };
    type Result = { console: string; acc: number; exits: { io: number; mmio: number; shutdown: number } };

    function runGuest(prog: Insn[]): Result {
      const res: Result = { console: "", acc: 0, exits: { io: 0, mmio: 0, shutdown: 0 } };
      const regs = new Map<number, number>();
      for (const i of prog) {
        if (i.op === "add") { res.acc += i.value; continue; }
        if (i.op === "out") {
          res.exits.io++;
          if (i.port === 0x3f8) res.console += String.fromCharCode(i.value);
          continue;
        }
        if (i.op === "mmioW") { res.exits.mmio++; regs.set(i.addr, i.value); continue; }
        if (i.op === "mmioR") { res.exits.mmio++; res.acc = regs.get(i.addr) ?? 0; continue; }
        res.exits.shutdown++;
        break;
      }
      return res;
    }

    const prog: Insn[] = [
      { op: "out", port: 0x3f8, value: 72 }, { op: "out", port: 0x3f8, value: 105 },
      { op: "add", value: 5 }, { op: "mmioW", addr: 0x1000, value: 7 }, { op: "mmioR", addr: 0x1000 }, { op: "halt" },
    ];
    console.log(runGuest(prog));
  solutionNotes: |
    - Tsikl `KVM_RUN` ning soddalashtirilgani: guest o'zi bajara oladigan buyruqlar (`add`) VMM'ni uyg'otmaydi, qurilma bilan bog'liq buyruqlar (`out`, `mmioW`, `mmioR`) exit beradi va VMM ularni emulyatsiya qiladi. Real VMM'da tsikl `while (true) { ioctl(vcpu, KVM_RUN); switch (run->exit_reason) {...} }` ko'rinishida.
    - Serial port 0x3f8 (COM1) real PC'dagi standart port; Firecracker ham serial konsolni emulyatsiya qiladi (design hujjati). Noma'lum portga yozish exit beradi, lekin hech narsa qilmaydi: exit hisobi va emulyatsiya alohida masalalar.
    - MMIO registrlari oddiy `Map` bilan modellashtirilgan: yozilmagan registr 0 qaytaradi. Real qurilmalarda har registrning o'z semantikasi bor (masalan virtio queue notify).
    - `halt` modelda `KVM_EXIT_SHUTDOWN` o'rnini bosadi; `break` keyingi buyruqlarni bajarmaydi: VM to'xtagan.
    - Bu model vaqtni hisoblamaydi: haqiqiy tizimda har exit narxi (darsda o'lchangan cpuid ~ 11000 tsc) ishlashni belgilaydi, shuning uchun virtio kabi paravirtual qurilmalar exit sonini kamaytirish uchun batch ishlaydi.
  checklist:
    - "add exit bermaydi, acc o'zgaradi"
    - "out: exits.io++, faqat 0x3f8 console'ga yozadi"
    - "mmioW/mmioR: exits.mmio++, registrlar saqlanadi, yozilmagani 0"
    - "halt: exits.shutdown++ va to'xtash"
    - "halt'siz dastur ham to'xtaydi"
---

## Muammo

Konteynerlar tez va yengil, lekin ularning hammasi bitta yadroni bo'lishadi. 97-darsda yasalgan konteynerning ichidagi `root` host'dagi yadroning har bir syscall interfeysi bilan gaplashadi; yadrodagi bitta zaiflik namespace va cgroup chegarasini aylanib o'tishi mumkin. Bu odatiy kompaniya ichidagi servislar uchun maqbul xavf, lekin begona kodni ishga tushiradigan platforma (CI, serverless, onlayn kod muharriri) uchun yetarli emas. gVisor README'ning ochiq iborasi: konteyner sandbox emas, va bitta zaiflik bilan escape mumkin.

Boshqa chegara kerak. Variantlar: to'liq virtual mashina (alohida yadro), yengillashtirilgan microVM (Firecracker) yoki foydalanuvchi maydonida yozilgan yadro (gVisor). Ularni tanlash uchun avval virtualizatsiya aslida nima qilishini va qancha turishini bilish kerak. Qiziq tomoni: biz hozir shu mavzuni o'rganayotgan mashinaning o'zi virtual mashina. Shu sababli tushunchalarni ichkaridan o'lchab ko'ramiz.

## Asosiy g'oya

**Hypervisor** (VMM) guest operatsion tizimlarni ishga tushiradi. Linux'da KVM yadro modulini hypervisor'ning "apparat bilan gaplashadigan" qismiga aylantiradi, qolgan ishni (qurilma emulyatsiyasi) foydalanuvchi maydonidagi VMM (QEMU, Firecracker) bajaradi. Konteynerlardan farqi: har guest o'z yadrosini ishga tushiradi.

Izolyatsiya chegarasi to'rt joyda bo'lishi mumkin:

| Yondashuv | Ilova yadrosi | Host yadrosi bilan chegara | Ma'lum narx |
|---|---|---|---|
| Konteyner (92-97) | umumiy host yadro | butun syscall interfeysi | eng yengil, eng zaif chegara |
| gVisor | Sentry (foydalanuvchi maydonida, Go) | Sentry'ning host'ga ruxsat etilgan chaqiruvlari | syscall'larni interseptsiya qilish narxi |
| microVM (Firecracker) | o'z guest yadrosi | KVM va VMM'ning minimal qurilma modeli | VM exit'lar, guest yadro xotirasi |
| An'anaviy VM (QEMU/KVM) | o'z guest yadrosi | KVM va to'liq qurilma modeli | eng og'ir, qurilma yuzasi eng keng |

Bu jadval sifat jihatidan qiyoslaydi, o'lchangan raqamlar bilan emas: ishga tushish vaqti, xotira sarfi va ishlash yuklamaga bog'liq. Darsda esa hisoblab bo'ladigan va o'lchab bo'ladigan narsalarni olamiz.

## Chuqurroq: KVM, exit'lar, xotira va ikki yondashuv

### Apparat virtualizatsiyasi va VM exit

Intel VMX (AMD'da SVM) protsessorga ikki rejim beradi: hypervisor ishlaydigan va guest ishlaydigan. Guest o'z yadrosi bilan deyarli to'g'ridan-to'g'ri apparatda ishlaydi, lekin ayrim hodisalar (virtual qurilmaga murojaat, ba'zi maxsus buyruqlar, kutilmagan xatolar) **VM exit** beradi: protsessor guest'ni to'xtatib, boshqaruvni hypervisor'ga qaytaradi, hypervisor qaror qiladi va guest'ni qayta kiritadi (VM entry). Nested VMX hujjati holat saqlanadigan maydonlar (VMCS) orasida `vm_exit_reason` ni ham ko'rsatadi: shu orqali hypervisor exit sababini biladi. Bu dars protsessor spetsifikatsiyasining (Intel SDM) tafsilotlarini emas, kernel hujjatlarida tasvirlangan darajani va o'lchanadigan oqibatlarni oladi.

Eng sodda ko'rinadigan oqibat: ayrim buyruqlar hypervisor aralashuvisiz bajarilmaydi. Kernel hujjati timekeeping bo'limida CPUID "trap and emulate" mexanizmi bilan virtuallashtirilishi mumkinligini aytadi. Quyida buni o'lchaymiz: bitta `cpuid` buyrug'i oddiy qo'shishdan minglab marta qimmat.

### KVM API: uch qavat fd

KVM API hujjatiga ko'ra, `open("/dev/kvm")` KVM'ga yo'l ochadi (system ioctl'lar), unda `KVM_CREATE_VM` VM fd'ni beradi (xotira tartibi va vCPU yaratish), VM fd'da `KVM_CREATE_VCPU` vcpu fd'ni beradi. Guest xotirasi VMM jarayonining oddiy virtual xotirasi bo'ladi: userspace GPA'dan HVA'ga tarjimani belgilaydi (`KVM_SET_USER_MEMORY_REGION`), shuning uchun host xotirani swap qilishi, ko'chirishi va birlashtirishi mumkin. vcpu fd'da `KVM_RUN` guest'ni ishga tushiradi; u `mmap` qilingan `struct kvm_run` bilan ishlaydi. KVM_RUN qaytganda `exit_reason` sababni beradi: masalan `KVM_EXIT_IO` (port I/O) yoki `KVM_EXIT_MMIO` (qurilma registriga xotira orqali murojaat). VMM qurilmani emulyatsiya qiladi va `KVM_RUN` ni qayta chaqiradi. Shunday qilib, VMM tsiklini oddiy dastur sifatida yozish mumkin: bu laboratoriyadagi mashq.

### Xotira: ikki o'lchamli sahifa yurishi

Guest o'z virtual manzillarini o'z sahifa jadvali bilan GPA'ga o'giradi, GPA'ni host'ning jadvali (Intel'da EPT, AMD'da NPT, kernel hujjatida umumiy nomi "two dimensional paging") HPA'ga o'giradi. TLB miss bo'lganda apparat ikkala jadvalni birgalikda yuradi. Guest jadvalining har darajasidagi sahifaning o'zi GPA'da turadi, shuning uchun uni o'qishdan oldin host'da tarjima qilish kerak: n darajali guest va m darajali host uchun eng yomon holat `(n+1)(m+1)-1` o'qish (4 va 4 uchun 24, virtualizatsiyasiz 4). Laboratoriyada buni sanab ko'ramiz. Shuning uchun katta sahifalar (daraja soni kam) va TLB'ning katta bo'lishi virtualizatsiyada ayniqsa muhim.

### Qurilmalar: emulyatsiya va virtio

To'liq emulyatsiya qilingan "haqiqiy" qurilma (masalan eski tarmoq kartasi) har registrga murojaatda exit beradi: o'nlab exit bitta paket uchun. **virtio** esa guest va VMM orasida paravirtual interfeys: guest ma'lumotni umumiy xotiradagi navbatlarga (queue) yozadi va VMM'ni faqat "navbatda ish bor" deb bir marta uyg'otadi, ya'ni exit'lar partiyalanadi (batch). Firecracker shu sabab VirtIO net, block va vsock'ni taklif qiladi, qo'shimcha serial konsol va klaviatura kontrolleri (i8042, reboot signali uchun) bilan. Bu mashinada ham virtio qurilmalari ko'rinadi (quyida).

### Firecracker

Firecracker design hujjatiga ko'ra bitta Firecracker jarayoni bitta microVM'ni ishga tushiradi va uch xil thread'dan iborat: API thread (boshqaruv, tez yo'lda emas), VMM thread (qurilma modeli, bitta epoll tsikli) va vCPU thread'lari (har guest yadro uchun bittadan, `KVM_RUN` tsiklini bajaradi). Himoya qatlamlari: KVM chegarasi, seccomp filtrlari (jarayon ishlatadigan syscall'larni minimumga cheklaydi), va tavsiya etilgan `jailer`: u cgroup, chroot kabi imtiyoz talab qiladigan narsalarni sozlaydi, imtiyozlarni tashlaydi va Firecracker'ni exec qiladi. Ya'ni bu modulda o'rganilgan mexanizmlar (namespace, cgroup, chroot) VMM jarayonining o'zini o'rab turadi: VM chegarasi va konteyner chegarasi bir-birini to'ldiradi. Hujjat shuningdek hostda, bir mashinada turli mijozlarning ishini xavfsiz bajarishni maqsad qilganini aytadi.

### gVisor

gVisor boshqa yo'l tutadi: README'ga ko'ra u "application kernel", ya'ni Linux'ga o'xshash interfeysni xotira-xavfsiz tilda (Go) foydalanuvchi maydonida amalga oshiradi; u syscall filtri ham, odatiy virtual mashina ham emas. `runsc` OCI runtime sifatida Docker va Kubernetes bilan ishlaydi (98-dars). Ilovaning syscall'lari host yadrosiga emas, Sentry'ga yetadi, Sentry esa host'dan faqat kerakli minimum xizmatni so'raydi. Syscall'larni ushlash usuli platforma deyiladi: KVM (bare-metal'da yaxshi), systrap (`seccomp`ning SECCOMP_RET_TRAP'i bilan SIGSYS orqali; VM ichida yaxshiroq) va ptrace (PTRACE_SYSEMU; kontekst almashtirish narxi yuqori, endi qo'llab-quvvatlanmaydi).

## Misol: virtualizatsiyani ichkaridan o'lchash

Hamma tajribalar shu mashinada (Ubuntu 24.04, kernel 6.18). Avval virtualizatsiya izlari:

```bash
echo "/dev/kvm: $([ -e /dev/kvm ] && echo bor || echo yo\'q)"
echo "hypervisor bayrog'i: $(grep -c ' hypervisor' /proc/cpuinfo) ta CPU'da; vmx/svm: $(grep -c -E ' (vmx|svm)( |$)' /proc/cpuinfo) ta"
lscpu | grep -E 'Hypervisor vendor|Virtualization type' | sed 's/  */ /g'
echo "virtio qurilma turlari (raqam: soni):"; for d in /sys/bus/virtio/devices/*; do printf '%d\n' $(cat $d/device); done | sort -n | uniq -c | awk '{print "  " $2 ": " $1}'
tr ' ' '\n' < /proc/cmdline | grep -E '^(console|reboot|panic)=|firecracker'
```

```text
/dev/kvm: yo'q
hypervisor bayrog'i: 4 ta CPU'da; vmx/svm: 0 ta
Hypervisor vendor: KVM
Virtualization type: full
virtio qurilma turlari (raqam: soni):
  1: 1
  2: 8
  4: 1
  5: 1
  19: 1
console=ttyS0
reboot=k
panic=1
--firecracker-init
```

Natijalar bir-biriga mos: `/dev/kvm` yo'q va `vmx` bayrog'i yo'q, shuning uchun bu mashinada KVM bilan yangi virtual mashina yaratib bo'lmaydi (nested virtualization yoqilmagan). Lekin `hypervisor` bayrog'i har 4 CPU'da bor: biz virtual mashina ichidamiz, va `lscpu` hypervisor sifatida KVM'ni ko'rsatmoqda. Virtio qurilmalar turlari: 1 tarmoq, 2 blok (8 ta), 4 tasodifiy son manbai, 5 balloon (xotirani qaytarib olish), 19 vsock (host bilan aloqa). Boot parametrlarida `console=ttyS0` (serial konsol) va `--firecracker-init` argumenti bor: bu mashina, ehtimol, Firecracker microVM, lekin buni boshqa yo'l bilan tasdiqlay olmadik (kernel versiyasidagi `-fc` ham shunga ishora qiladi).

Endi hypervisor imzosini o'qiymiz va VM exit narxini o'lchaymiz. KVM hujjati `cpuid` 0x40000000 funksiyasi `KVMKVMKVM` imzosini qaytarishini aytadi. Dastur uchta narsani taqqoslaydi: oddiy qo'shish, syscall (yadroga o'tish, lekin VM exit yo'q) va `cpuid` (VM exit). Vaqt TSC tiklarida:

```bash
mkdir -p /tmp/l100 && cd /tmp/l100
cat > cost.c <<'EOF'
#include <stdio.h>
#include <stdint.h>
#include <string.h>
#include <unistd.h>
#include <sys/syscall.h>
#include <cpuid.h>
static inline uint64_t rdtsc(void) { unsigned lo, hi; __asm__ volatile("rdtsc" : "=a"(lo), "=d"(hi)); return ((uint64_t)hi << 32) | lo; }
int main(void) {
  unsigned a, b, c, d;
  __cpuid(0x40000000, a, b, c, d);                       /* KVM_CPUID_SIGNATURE */
  char s[13]; memcpy(s, &b, 4); memcpy(s + 4, &c, 4); memcpy(s + 8, &d, 4); s[12] = 0;
  printf("hypervisor imzosi: %s\n", s);
  const int N = 200000;
  volatile unsigned x = 0;
  uint64_t t0 = rdtsc(); for (int i = 0; i < N; i++) { x += i; } uint64_t t1 = rdtsc();
  uint64_t t2 = rdtsc(); for (int i = 0; i < N; i++) { syscall(SYS_getppid); } uint64_t t3 = rdtsc();
  uint64_t t4 = rdtsc(); for (int i = 0; i < N; i++) { __cpuid(0, a, b, c, d); } uint64_t t5 = rdtsc();
  uint64_t add = (t1 - t0) / N, sys = (t3 - t2) / N, cid = (t5 - t4) / N;
  printf("qo'shish 20 tikdan arzon:   %s\n", add < 20 ? "ha" : "yo'q");
  printf("syscall 50..1000 tik orasi: %s\n", (sys >= 50 && sys <= 1000) ? "ha" : "yo'q");
  printf("cpuid syscall'dan 20 marta qimmat: %s\n", cid >= 20 * sys ? "ha" : "yo'q");
  return 0;
}
EOF
gcc -O1 -o cost cost.c && ./cost
```

```text
hypervisor imzosi: KVMKVMKVM
qo'shish 20 tikdan arzon:   ha
syscall 50..1000 tik orasi: ha
cpuid syscall'dan 20 marta qimmat: ha
```

Imzo `KVMKVMKVM`: biz KVM'ga asoslangan hypervisor ostidamiz. Dastur aniq sonlarni emas, tartiblarni tekshiradi, chunki aniq tik soni yuklamaga qarab o'zgaradi. Bu mashinada bir necha ishga tushirishda qo'shish 4 tik atrofida, syscall 150-200 tik, `cpuid` esa 11000-12000 tik chiqdi. Ya'ni `cpuid` syscall'dan o'nlab marta, qo'shishdan minglab marta qimmat. Sababi: oddiy buyruq protsessorda to'g'ridan-to'g'ri bajariladi, syscall guest yadrosiga tushadi (hypervisor sezmaydi), `cpuid` esa hypervisor'ga VM exit beradi. Muhim ogohlantirish: 11000 tik atrofidagi qiymat bu mashinaning o'ziga xos qiymati. Bu mashina o'zi ham boshqa virtualizatsiya qatlami ostida ishlayotgan bo'lishi mumkin va u exit narxini oshirishi mumkin; yalang'och KVM'da exit odatda ancha arzon. Shuning uchun bu raqamni "VM exit qimmat" degan sifat xulosasi uchun ishlating, aniq narx sifatida emas.

gVisor'ning ptrace platformasidagi muammo ham shu turdagi: har syscall tracer jarayoniga kontekst almashtirish beradi. Buni taqqoslash uchun oddiy `strace` bilan (u ham ptrace'ga asoslangan, hech narsa chop etmaydi) bitta syscall'ni takrorlaymiz. Bu gVisor emas, faqat ptrace-ga asoslangan interseptsiyaning narxiga o'xshash o'lchov:

```bash
cd /tmp/l100
cat > sc.c <<'EOF'
#include <stdio.h>
#include <unistd.h>
#include <sys/syscall.h>
#include <time.h>
int main(void) {
  const int N = 100000;
  struct timespec a, b;
  clock_gettime(CLOCK_MONOTONIC, &a);
  for (int i = 0; i < N; i++) syscall(SYS_getppid);
  clock_gettime(CLOCK_MONOTONIC, &b);
  printf("%.0f\n", ((b.tv_sec - a.tv_sec) * 1e9 + (b.tv_nsec - a.tv_nsec)) / N);
  return 0;
}
EOF
gcc -O1 -o sc sc.c
n=$(./sc); s=$(strace -f -o /dev/null -e trace=none ./sc 2>&1 | tail -1)
echo "oddiy syscall 200 ns dan kam: $([ $n -lt 200 ] && echo ha || echo yo\'q); ptrace ostida kamida 20 marta sekin: $([ $((s/n)) -ge 20 ] && echo ha || echo yo\'q)"
```

```text
oddiy syscall 200 ns dan kam: ha; ptrace ostida kamida 20 marta sekin: ha
```

Oddiy syscall nanosekundlarda bajariladi, ptrace bilan ushlanganda esa kamida 20 marta sekinroq (bir necha ishga tushirishda 90 dan 500 martagacha farq qildi: mashina yuklamasiga bog'liq). gVisor hujjati ptrace platformasi syscall'ga boy ilovalar uchun sekin ekanini aytadi va `systrap` ni afzal ko'radi. Buni gVisor bilan o'zimiz sinay olmadik: `runsc` bu mashinada o'rnatilmagan.

Sinov fayllarini tozalaymiz:

```bash
rm -rf /tmp/l100; ls -d /tmp/l100 2>/dev/null | wc -l
```

```text
0
```

### Laboratoriyada: sahifa yurishi va exit narxi

Birinchi model ikki o'lchamli sahifa yurishini qadam-baqadam takrorlab xotira o'qishlarini sanaydi va natijani formula bilan solishtiradi. Katta sahifalar daraja sonini kamaytiradi.

```os run
// Ikki o'lchamli (2D) sahifa yurishi: har guest daraja uchun guest page-table sahifasining GPA'sini
// host'da tarjima qilish (hostLevels o'qish) va PTE'ning o'zini o'qish (1), oxirida yakuniy GPA -> HPA.
function walkRefs(guestLevels: number, hostLevels: number): number {
  let refs = 0;
  for (let g = 0; g < guestLevels; g++) refs += hostLevels + 1;
  return refs + hostLevels;
}
const formula = (n: number, m: number) => (n + 1) * (m + 1) - 1;
const cases: [string, number, number][] = [
  ["4 daraja, 4 daraja (oddiy sahifalar)", 4, 4],
  ["4 daraja, host 2 MiB sahifa (3 daraja)", 4, 3],
  ["guest 2 MiB sahifa (3), host 4", 3, 4],
  ["ikkalasi 2 MiB sahifa (3, 3)", 3, 3],
  ["5 daraja, 5 daraja", 5, 5],
];
os.table([
  { holat: "virtualizatsiyasiz, 4 daraja", "xotira o'qishlari": 4, formula: "-" },
  ...cases.map(([nom, n, m]) => ({ holat: nom, "xotira o'qishlari": walkRefs(n, m), formula: formula(n, m) })),
]);
```

```text
 holat                                  | xotira o'qishlari | formula
----------------------------------------+-------------------+---------
 virtualizatsiyasiz, 4 daraja           | 4                 | -
 4 daraja, 4 daraja (oddiy sahifalar)   | 24                | 24
 4 daraja, host 2 MiB sahifa (3 daraja) | 19                | 19
 guest 2 MiB sahifa (3), host 4         | 19                | 19
 ikkalasi 2 MiB sahifa (3, 3)           | 15                | 15
 5 daraja, 5 daraja                     | 35                | 35
```

Jadvalda `(n+1)(m+1)-1` formulasi to'g'ri keldi: oddiy 4+4 holatda 24 ta o'qish, virtualizatsiyasiz 4. Guest yoki host katta (2 MiB) sahifa ishlatsa 19, ikkalasi ham ishlatsa 15 ga tushadi. 5 darajali sahifalash 35 ga olib keladi: shuning uchun katta sahifalar va yaxshi TLB virtualizatsiyada muhim. Bu eng yomon holat: aksar murojaatlar TLB'dan o'tadi.

Ikkinchi model exit'lar tezligi ishlashga qanday ta'sir qilishini ko'rsatadi. Parametr: yuqorida o'lchangan 11000 tik. Guest'ning hamma buyrug'i 1 tik deb olinadi va har 1 million buyruqqa ma'lum miqdorda exit to'g'ri keladi. Ikkinchi ustun: virtio kabi paravirtual qurilma exit'larni 32 tadan bir partiyaga yig'sa.

```os run
// Model: guest asosan o'zi ishlaydi, lekin ba'zi buyruqlar VM exit beradi.
const EXIT = 11000; // tsc: bu mashinada o'lchangan cpuid narxi (1000 gacha yaxlitlangan)
const slowdown = (exitsPerMillion: number) => (1e6 + exitsPerMillion * EXIT) / 1e6;
const rows = [0, 1, 10, 100, 1000].map(r => ({
  "exit / 1M buyruq": r,
  "sekinlashish": slowdown(r).toFixed(2) + "x",
  "batch=32 bilan": slowdown(r / 32).toFixed(2) + "x",
}));
os.table(rows);
```

```text
 exit / 1M buyruq | sekinlashish | batch=32 bilan
------------------+--------------+----------------
 0                | 1.00x        | 1.00x
 1                | 1.01x        | 1.00x
 10               | 1.11x        | 1.00x
 100              | 2.10x        | 1.03x
 1000             | 12.00x       | 1.34x
```

Exit'lar kam bo'lganda (millionga 1 ta) ta'sir seziladigan emas, lekin millionga 100 ta exit ishni 2.1 barobar sekinlashtiradi va 1000 ta bo'lsa 12 barobar. Partiyalash (batch=32) esa shu 1000 ta exit uchun sekinlashishni 1.34 ga tushiradi. Shu sababli virtio, vhost va boshqa mexanizmlar exit sonini kamaytirishga qaratilgan: virtualizatsiya narxining asosiy qismi apparatning o'zida emas, balki exit'lar chastotasida.

### Mashq: kichik VMM

Uchinchi model: o'zingiz VMM tsiklini yozing. Guest dasturi `out` (serial port), `mmioW`/`mmioR` (qurilma registrlari), `add` (exit yo'q) va `halt` buyruqlaridan iborat.

```os run
type Insn =
  | { op: "add"; value: number }
  | { op: "out"; port: number; value: number }
  | { op: "mmioW"; addr: number; value: number }
  | { op: "mmioR"; addr: number }
  | { op: "halt" };
type Result = { console: string; acc: number; exits: { io: number; mmio: number; shutdown: number } };

function runGuest(prog: Insn[]): Result {
  const res: Result = { console: "", acc: 0, exits: { io: 0, mmio: 0, shutdown: 0 } };
  // TODO: har buyruq uchun: exit bo'ladimi? bo'lsa qurilmani emulyatsiya qiling (serial 0x3f8, mmio registrlar), halt'da to'xtang
  return res;
}

const prog: Insn[] = [
  { op: "out", port: 0x3f8, value: 72 }, { op: "out", port: 0x3f8, value: 105 },
  { op: "add", value: 5 }, { op: "mmioW", addr: 0x1000, value: 7 }, { op: "mmioR", addr: 0x1000 }, { op: "halt" },
];
console.log(runGuest(prog));
```

```os test
check("serial port (0x3f8) console'ga yozadi: 'Hi'", () => runGuest([{ op: "out", port: 0x3f8, value: 72 }, { op: "out", port: 0x3f8, value: 105 }, { op: "halt" }]).console === "Hi");
check("add exit bermaydi, acc o'sadi", () => { const r = runGuest([{ op: "add", value: 5 }, { op: "add", value: 6 }, { op: "halt" }]); return r.acc === 11 && r.exits.io === 0 && r.exits.mmio === 0; });
check("mmio yozish, keyin o'qish acc'ga yuklaydi; 2 ta mmio exit", () => { const r = runGuest([{ op: "mmioW", addr: 0x1000, value: 7 }, { op: "mmioR", addr: 0x1000 }, { op: "halt" }]); return r.acc === 7 && r.exits.mmio === 2; });
check("yozilmagan registr 0 qaytaradi (acc almashadi)", () => runGuest([{ op: "add", value: 9 }, { op: "mmioR", addr: 0x2000 }]).acc === 0);
check("halt VM'ni to'xtatadi: keyingi buyruq bajarilmaydi, shutdown 1", () => { const r = runGuest([{ op: "halt" }, { op: "out", port: 0x3f8, value: 65 }]); return r.console === "" && r.exits.shutdown === 1 && r.exits.io === 0; });
check("boshqa portga yozish exit beradi, lekin console'ga yozilmaydi", () => { const r = runGuest([{ op: "out", port: 0x80, value: 1 }]); return r.exits.io === 1 && r.console === ""; });
```

## Qachon qo'llamaslik kerak

Virtual mashina chegarasi bepul emas. Har microVM o'z guest yadrosi va xotirasini ishga tushiradi, ishga tushish vaqti va xotira sarfi konteynerdan ko'p, qurilma yo'li (virtio) exit va nusxalashni qo'shadi. Ishlash uchun juda sezgir yoki GPU kabi qurilmaga to'g'ridan-to'g'ri murojaat qiladigan yuklamalar uchun VM chegarasi qiyin bo'lishi mumkin (Firecracker qurilmani VFIO bilan o'tkazishni qo'llaydi, lekin u emulyatsiya emas). Agar hamma kod sizniki va ishonchli bo'lsa, konteyner (user namespace, seccomp va capability'lar bilan, 94 va 98-darslar) yetarli va ancha oddiy.

Ikkinchi holat: nested virtualization. Bu mashinaning o'zida ko'rganimizdek, KVM'ni virtual mashina ichida ishlatish uchun tashqi hypervisor VMX'ni berishi kerak, va berilsa ham exit narxi oshadi. gVisor hujjati ham buni nested VM'da KVM platformasi o'rniga `systrap` ni tavsiya qilib aks ettiradi. Bulutda microVM ishga tushirmoqchi bo'lsangiz, avval `/dev/kvm` borligini tekshiring.

Va gVisor har xil yuklamaga mos emas: Sentry Linux'ning hamma syscall'ini va xususiyatini amalga oshirmaydi, shuning uchun ayrim ilovalar ishlamasligi mumkin; syscall'ga boy yuklamalar ancha sekinlashadi (interseptsiya narxi, yuqoridagi ptrace tajribasi shu turdagi narxni ko'rsatdi). Keng tarqalgan xato: "microVM mutlaq xavfsiz". Yo'q: chegara KVM va VMM'ning qurilma emulyatsiyasiga ko'chadi va bu yuzada xato topilishi mumkin; shuning uchun Firecracker VMM'ning o'zini seccomp va jailer bilan yana o'raydi.

## Production'da

Tanlov savol bo'yicha: kim kodni yozgan va unga qancha ishonasiz? O'z jamoangizning servislari: konteyner. Ko'p ijarachili platformada begona kod: microVM yoki gVisor. Qaror uchun avval muhitni tekshiring: `/dev/kvm` mavjudmi, `vmx`/`svm` bayrog'i bormi (bu darsdagi birinchi bash bloki), nested virtualization yoqilganmi. Bu bo'lmasa, microVM o'rniga gVisor'ning `systrap` platformasi mantiqiy tanlov.

Kuzatish va diagnostika: guest ichida `hypervisor` bayrog'i, `lscpu`dagi hypervisor vendor va `/sys/bus/virtio/devices` qurilma turlari qaysi qatlamda ishlayotganingizni aytadi. Ishlash muammolarida xotira ballooning (virtio balloon) va overcommit, host CPU'ning oversubscription'i va exit'lar chastotasi sabab bo'lishi mumkin (Firecracker hujjati host CPU va xotirani oversubscribe qilish mumkinligini aytadi). Kubernetes'da sandbox'li runtime'lar OCI runtime sifatida ulanadi (`runsc` Docker va Kubernetes bilan integratsiyalashgan, README); boshqa sandbox runtime'larini bu yerda ko'rmadik. Konteynerlar, microVM va gVisor bir-birining o'rnini bosmaydi: ko'pincha ularni qatlamlab ishlatadilar (Firecracker jarayonini jailer bilan cgroup va namespace ichida yurgizish kabi).

## Xulosa

- Konteyner yadroni bo'lishadi, shuning uchun uning chegarasi yadroning syscall interfeysi. VM, microVM va gVisor bu chegarani boshqa joyga ko'chiradi: guest yadro + KVM/VMM (microVM) yoki foydalanuvchi maydonidagi Sentry (gVisor).
- KVM API: `/dev/kvm` (system), `KVM_CREATE_VM` (VM fd), `KVM_CREATE_VCPU` (vcpu fd), `KVM_RUN` tsikli; `KVM_EXIT_IO` va `KVM_EXIT_MMIO` VMM'ga qurilmani emulyatsiya qilish uchun qaytadi. Guest xotirasi VMM jarayonining oddiy xotirasi.
- VM exit qimmat: bu mashinada `cpuid` ~11000 tik, syscall ~150, qo'shish ~4 (bu mashina boshqa virtualizatsiya ostida bo'lishi mumkin, shuning uchun raqam sifat ko'rsatkichi). Shu sababli virtio exit'larni partiyalaydi.
- Ikki o'lchamli sahifa yurishi eng yomon holatda `(n+1)(m+1)-1` o'qish (4+4 uchun 24); katta sahifalar buni kamaytiradi.
- Firecracker: bitta jarayon bitta microVM, minimal qurilma modeli, seccomp va jailer (cgroup, namespace, chroot). gVisor: Go'dagi application kernel, platformalar KVM, systrap, ptrace; nested muhitda systrap afzal. Bu mashinada `/dev/kvm` va `runsc` yo'q, shuning uchun ular real ishga tushirilmadi.
