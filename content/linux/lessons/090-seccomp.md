---
n: 90
slug: seccomp
title: "seccomp va syscall filtrlash"
summary: "seccomp nima va nima uchun kerak: jarayon o'zi uchun tizim chaqiruvlarini cheklaydi. Strict va filter rejimlari, filtr klassik BPF dasturi sifatida seccomp_data (nr, arch, instruction_pointer, args) ustida ishlashi, qaytariladigan harakatlar (KILL_PROCESS, TRAP, ERRNO, USER_NOTIF, LOG, ALLOW) va ularning ustuvorligi, bir nechta filtr qatlamlari, arch tekshiruvi, allow-list va deny-list, no_new_privs talabi. Real mashinada Python ctypes bilan haqiqiy filtr o'rnatiladi: uname EPERM beradi, exec orqali meros qoladi, getppid jarayonni SIGSYS bilan o'ldiradi, socket faqat AF_UNIX uchun ochiladi; laboratoriyada xuddi shu filtrlar os.bpf va os.seccomp bilan qayta quriladi."
duration: 55
sources:
  - id: man-seccomp
    note: "seccomp(2): SET_MODE_STRICT va SET_MODE_FILTER, sock_fprog, seccomp_data, qaytariladigan harakatlar va ustuvorlik, arch va x32 ogohlantirishlari, no_new_privs yoki CAP_SYS_ADMIN talabi"
  - id: k-seccomp
    note: "Seccomp BPF: filtr nima uchun sandbox emasligi, BPF pointer'larni o'qimagani sababli TOCTOU yo'qligi, arch ni har doim tekshirish, filtr dasturi misollari"
  - id: k-filter
    note: "Klassik BPF (cBPF): akkumulyator, ko'rsatmalar to'plami (ld, jeq, ret), ko'rsatma formati sock_filter"
  - id: k-no-new-privs
    note: "no_new_privs: execve yangi huquq bermaydi; seccomp filtrini oddiy foydalanuvchi o'rnatishi uchun zarur"
quiz:
  - q: "Oddiy (non-root) jarayon `prctl(PR_SET_SECCOMP, SECCOMP_MODE_FILTER, ...)` chaqirdi va `EACCES` oldi. Filtr dasturi to'g'ri. Nima yetishmayapti?"
    options:
      - "Filtr juda uzun: 4096 ko'rsatmadan oshsa, kernel uni `EACCES` bilan rad etadi"
      - "`no_new_privs` yo'q (va `CAP_SYS_ADMIN` ham yo'q): avval uni o'rnatish kerak"
      - "Kernelda SELinux yoqilmagan: seccomp filtri uning ruxsati orqali o'rnatiladi"
      - "Filtr `fork()` dan keyin qo'yilgan: uni faqat ota jarayonda o'rnatish mumkin"
    answer: 1
    explain: "seccomp(2) bo'yicha filtr o'rnatish uchun jarayonda `CAP_SYS_ADMIN` bo'lishi yoki `no_new_privs` o'rnatilgan bo'lishi kerak, aks holda `EACCES`. Sabab: zararli filtr setuid dasturga `setuid()` muvaffaqiyatli bo'lgandek ko'rsatib, uni aldashi mumkin edi. Real tekshiruvda non-root jarayon `no_new_privs` siz `PermissionError: [Errno 13]` oldi, root esa o'sha chaqiruvni `no_new_privs` siz ham bajardi."
  - q: "Jarayonda ikki filtr bor: eski filtr `uname` uchun `ERRNO(EPERM)` qaytaradi, yangi filtr hamma narsaga `ALLOW` qaytaradi. `uname` natijasi?"
    options:
      - "ALLOW: oxirgi o'rnatilgan filtr avvalgilarining qarorini bekor qiladi"
      - "ALLOW: filtrlardan bittasi ruxsat bersa, chaqiruv bajarib yuboriladi"
      - "`EPERM`: hamma filtr bajariladi, `ERRNO` esa `ALLOW` dan ustun turadi"
      - "O'rnatish xatosi: ziddiyatli ikkinchi filtrni kernel qabul qilmaydi"
    answer: 2
    explain: "seccomp(2): barcha filtrlar eng yangisidan boshlab bajariladi, natija esa ustuvorligi eng yuqori harakat (KILL_PROCESS > KILL_THREAD > TRAP > ERRNO > USER_NOTIF > TRACE > LOG > ALLOW). Shuning uchun filtr qo'shish ruxsatni kengaytira olmaydi, faqat toraytiradi. Real mashinada bu holatda `os.uname()` `Operation not permitted` berdi, `/proc/self/status` da esa `Seccomp_filters: 2`."
  - q: "Nega seccomp filtri dastlab `seccomp_data.arch` maydonini tekshirishi kerak?"
    options:
      - "Syscall raqami arxitekturaga bog'liq: i386 chaqiruvida `nr` boshqa ma'noda"
      - "Arch maydoni audit log'ga yozilishi uchun o'qilmasa, kernel filtrni rad etadi"
      - "ARM'da `nr` maydoni bo'sh keladi va raqamni `arch` ichidan olish kerak bo'ladi"
      - "Arch bo'yicha `args` pointer'lari 32 yoki 64 bitli ekani aniqlanmasa o'qilmaydi"
    answer: 0
    explain: "Raqam `uname`=63 faqat x86-64 da; i386 da 63 boshqa chaqiruv. Arch tekshirilmasa, deny-list aylanib o'tiladi. Shuningdek x32 ABI ham `AUDIT_ARCH_X86_64` qaytaradi va `__X32_SYSCALL_BIT` bilan ajratiladi. Laboratoriyadagi filtr i386 chaqiruvni `KILL_PROCESS` ga yo'naltirdi (3 qadamda)."
  - q: "Nega seccomp'da odatda allow-list (ruxsat etilganlar ro'yxati) deny-list'dan ishonchli deb hisoblanadi?"
    options:
      - "Allow-list filtr kamroq ko'rsatma bilan tez ishlaydi va shu sababli xavfsizroq"
      - "Deny-list `CAP_SYS_ADMIN` siz o'rnatilmaydi, allow-list esa hammaga ochiq"
      - "Deny-list'da hamma xavfli chaqiruvni sanab bo'lmaydi, aylanib o'tsa bo'ladi"
      - "Allow-list `no_new_privs` talab qilmaydi, deny-list esa uni majburiy qiladi"
    answer: 2
    explain: "seccomp(2) allow-list'ni kuchli tavsiya qiladi: deny-list yangi xavfli chaqiruv paydo bo'lganda yangilanishi kerak, va qiymatning boshqa ko'rinishi orqali aylanib o'tilishi mumkin. Allow-list'da noma'lum narsa o'z-o'zidan rad etiladi. Laboratoriyada `allowList(['read','write','exit'])` `openat` ni `ERRNO(EPERM)` ga yo'naltirdi."
  - q: "`python3 sc.py kill; echo $?` `159` chiqardi va shell `Bad system call` yozdi. Bu nimani bildiradi?"
    options:
      - "Dastur ishini tugatib, 159 chiqish kodini muvaffaqiyat sifatida qaytardi"
      - "Python xatoni ushlab, o'zi `exit(159)` chaqirdi va xabarni ham o'zi chiqardi"
      - "Filtr `ERRNO(159)` qaytardi va Python shu errno bilan odatdagidek tugadi"
      - "Filtr `KILL_PROCESS` qildi: SIGSYS (31), shell 128 + 31 ni ko'rsatdi"
    answer: 3
    explain: "KILL_PROCESS jarayonni 'go'yo SIGSYS signali bilan o'ldirilgandek' tugatadi, signal handler bo'lsa ham e'tiborsiz. Shell signal bilan o'lgan bola uchun 128 + signal raqamini beradi: 128 + 31 = 159, va xabar `Bad system call` (SIGSYS nomi). Sabab: filtr `getppid` uchun KILL_PROCESS qaytardi, chaqiruv bajarilmadi."
  - q: "seccomp filtri `open()` ga berilgan fayl nomini (`/etc/shadow`) tekshirib, uni rad eta oladimi?"
    options:
      - "Yo'q: BPF pointer'ni o'qiy olmaydi, yo'l uchun Landlock yoki MAC kerak"
      - "Ha: filtr `args[0]` ko'rsatgan satrni baytma-bayt o'qib, solishtira oladi"
      - "Ha: `CAP_SYS_ADMIN` bilan o'rnatilgan filtr user xotirasidan satrni o'qiydi"
      - "Yo'q: seccomp argument qiymatlarini ham ko'rmaydi, faqat syscall raqamini"
    answer: 0
    explain: "Kernel hujjatiga ko'ra BPF dasturlari pointer'larni dereference qila olmaydi, shu sabab TOCTOU hujumlari yo'q, lekin filtr satrlarni (yo'llarni) ko'ra olmaydi. Argument qiymatlari (masalan `socket` domeni) esa tekshirilishi mumkin: real filtr `socket(AF_INET)` ni rad etib, `AF_UNIX` ni o'tkazdi. Yo'l bo'yicha cheklash uchun 89-darsdagi Landlock/AppArmor/SELinux."
  - q: "`/proc/<pid>/status` da `Seccomp: 2` va `Seccomp_filters: 1` ko'rinadi. Bu nimani bildiradi?"
    options:
      - "Jarayon strict rejimda (2) va unda bitta ichki filtr ishlayapti"
      - "Jarayon filtrni ikki marta buzgan va bir marta to'silgan"
      - "Jarayonga ikkita filtr qo'yilgan va ulardan bittasi hozir faol"
      - "Jarayon filter rejimida (mode 2), bitta filtr biriktirilgan"
    answer: 3
    explain: "`Seccomp` maydoni rejimni ko'rsatadi: 0 - o'chiq, 1 - strict, 2 - filter. `Seccomp_filters` biriktirilgan filtrlar soni. Real tekshiruvda filtr o'rnatishdan oldin `0 0`, keyin `2 1`, ikkinchi filtrdan keyin `2 2` bo'ldi. Filtr fork va exec orqali meros bo'lgani uchun bola jarayonlarda ham ko'rinadi."
task:
  title: "Filtr qatlamlarini birlashtirish"
  prompt: |
    `combine(filters, call)` funksiyasini yozing: jarayonga bir nechta seccomp filtr biriktirilgan (`filters` o'rnatilish tartibida: eng eskisi birinchi). Funksiya `call` chaqiruvi uchun kernel qanday qaror chiqarishini `os.seccomp.action` matni bilan qaytarsin.

    Qoidalar (seccomp(2)):
    - Har bir filtr bajariladi (`os.seccomp.run` bilan), eng yangisidan boshlab.
    - Natija - ustuvorligi eng yuqori harakat: KILL_PROCESS, KILL_THREAD, TRAP, ERRNO, USER_NOTIF, TRACE, LOG, ALLOW (kamayish tartibida).
    - Ustuvorligi bir xil harakatlar orasida birinchi ko'rilgani, ya'ni eng yangi filtrniki (uning data'si ham) olinadi.
    - Noma'lum harakat qiymati KILL_PROCESS kabi qaraladi.
    - Filtr bo'lmasa javob `ALLOW`.
  lang: ts
  starter: |
    type Prog = ReturnType<typeof os.seccomp.allowList>;
    type Call = { name: string; arch?: string; args?: number[] };
    
    function combine(filters: Prog[], call: Call): string {
      // TODO: hozir faqat eng yangi filtr bajariladi. Hamma filtr bajariladi,
      // eng yuqori ustuvorlikdagi harakat (va uning data'si) tanlanadi.
      const newest = filters[filters.length - 1];
      return os.seccomp.run(newest, call).action;
    }
    
    const { bpf: B, seccomp } = os;
    const denyUname: Prog = [
      B.stmt(B.LD | B.W | B.ABS, 0),
      B.jump(B.JMP | B.JEQ | B.K, os.syscalls.uname, 0, 1),
      B.stmt(B.RET | B.K, seccomp.RET.ERRNO | os.errno.EPERM),
      B.stmt(B.RET | B.K, seccomp.RET.ALLOW),
    ];
    const allowAll: Prog = [B.stmt(B.RET | B.K, seccomp.RET.ALLOW)];
    console.log(combine([denyUname, allowAll], { name: "uname" }));
    console.log(combine([denyUname, allowAll], { name: "getpid" }));
  solution: |
    type Prog = ReturnType<typeof os.seccomp.allowList>;
    type Call = { name: string; arch?: string; args?: number[] };
    
    // ustuvorlik: eng yuqoridan pastga
    const ORDER = [0x80000000, 0x00000000, 0x00030000, 0x00050000, 0x7fc00000, 0x7ff00000, 0x7ffc0000, 0x7fff0000];
    
    function combine(filters: Prog[], call: Call): string {
      let best = os.seccomp.RET.ALLOW;
      let bestRank = ORDER.length;
      for (let i = filters.length - 1; i >= 0; i--) {
        const ret = os.seccomp.run(filters[i], call).ret;
        let rank = ORDER.indexOf((ret & 0xffff0000) >>> 0);
        const known = rank >= 0;
        if (!known) rank = 0;
        if (rank < bestRank) {
          bestRank = rank;
          best = known ? ret : os.seccomp.RET.KILL_PROCESS;
        }
      }
      return os.seccomp.action(best >>> 0);
    }
    
    const { bpf: B, seccomp } = os;
    const denyUname: Prog = [
      B.stmt(B.LD | B.W | B.ABS, 0),
      B.jump(B.JMP | B.JEQ | B.K, os.syscalls.uname, 0, 1),
      B.stmt(B.RET | B.K, seccomp.RET.ERRNO | os.errno.EPERM),
      B.stmt(B.RET | B.K, seccomp.RET.ALLOW),
    ];
    const allowAll: Prog = [B.stmt(B.RET | B.K, seccomp.RET.ALLOW)];
    console.log(combine([denyUname, allowAll], { name: "uname" }));
    console.log(combine([denyUname, allowAll], { name: "getpid" }));
  solutionNotes: |
    - Filtrlar eng yangisidan boshlab ko'riladi va har natijaning harakati (`ret & 0xffff0000`) ustuvorlik ro'yxatidagi o'rni bilan solishtiriladi; faqat qat'iy yuqori ustuvorlik avvalgisini almashtiradi, shuning uchun tenglikda eng yangi filtr (birinchi ko'rilgan) yutadi.
    - `ERRNO` ning data'si (`ret & 0xffff`) saqlanadi: `ERRNO(EPERM)` va `ERRNO(ENOENT)` ning farqi shu yerda.
    - Noma'lum harakat qiymati ro'yxatda yo'q, shuning uchun u eng yuqori ustuvorlikka (KILL_PROCESS) qo'yiladi: kernel ham shunday qiladi.
    - Natija `ret >>> 0` bilan ishorasiz songa aylantiriladi: `0x80000000` JavaScript'da manfiy bo'lib qolmasligi uchun.
  checklist:
    - "Barcha filtrlar eng yangisidan boshlab bajariladi"
    - "Harakatlar ustuvorlik tartibida taqqoslanadi (KILL_PROCESS eng yuqori, ALLOW eng past)"
    - "Teng ustuvorlikda eng yangi filtrning data'si olinadi"
    - "Noma'lum harakat KILL_PROCESS kabi qaraladi"
    - "Filtr yo'q bo'lsa `ALLOW` qaytariladi"
---

## Muammo

Servisingiz foydalanuvchi yuborgan rasmlarni qayta ishlaydi. Ichida eskirgan kutubxona bor, u maxsus tayyorlangan faylni ochganda hujumchi shu jarayon ichida kod ishga tushira oladi. Jarayon non-root, capability'siz, fayl tizimi ham cheklangan (Landlock bilan). Lekin hujumchi hali ham kernelning har qanday tizim chaqiruvini chaqira oladi: `ptrace`, `mount`, `bpf`, `keyctl`, `unshare` va yuzlab boshqalarini. Ularning aksariyatini rasm kutubxonasi umrida bir marta ham ishlatmaydi, lekin ular kernel yuzasining katta qismi, va har yili ularda zaiflik topiladi.

seccomp aynan shu yuzani toraytiradi: jarayon o'zi uchun "men faqat mana bu tizim chaqiruvlarini chaqiraman" deb e'lon qiladi, kernel esa qolganlarini bajarmasdan rad etadi yoki jarayonni o'ldiradi. Bu darsda filtr qanday yoziladi, nima qaytaradi, bir nechta filtr qanday birlashadi va nega har bir filtr arxitekturani tekshirishi shartligini real mashinada sinab ko'ramiz.

## Asosiy g'oya

### Tizim chaqiruvi kernelga kirish eshigi

Foydalanuvchi dasturi kernelga faqat tizim chaqiruvlari (syscall) orqali murojaat qiladi: fayl ochish, tarmoq, jarayon yaratish, xotira. Har chaqiruvning raqami bor (x86-64 da `read`=0, `write`=1, `uname`=63). Oldingi darslarda ko'rgan DAC, capability, MAC chaqiruvning ruxsat etilganligini tekshiradi, lekin chaqiruvning o'zi mavjudligini cheklamaydi. seccomp esa chaqiruvning o'ziga qarshi turadi: u chaqiruv kernel kodiga yetib bormasdan oldin ishlaydi.

### Ikki rejim

- **Strict:** faqat `read`, `write`, `_exit` va `sigreturn` ruxsat etiladi, qolgani jarayonni o'ldiradi. Juda cheklangan, hisoblash vazifalari uchun.
- **Filter:** jarayon klassik BPF (cBPF) dasturini biriktiradi. Dastur har tizim chaqiruvida `seccomp_data` strukturasi ustida ishlaydi va qaror (harakat) qaytaradi. Bu amaliyotda ishlatiladigan rejim.

`seccomp_data` 64 bayt: `nr` (chaqiruv raqami, 4 bayt), `arch` (4 bayt), `instruction_pointer` (8 bayt) va oltita argument qiymati (har biri 8 bayt). Filtr akkumulyatorga shu maydonlarni yuklaydi (`ld [0]`, `ld [4]`, `ld [16]`), solishtiradi (`jeq`) va `ret` bilan harakatni qaytaradi.

### Qaytariladigan harakatlar va ustuvorlik

Filtr 32 bitli qiymat qaytaradi: yuqori 16 bit harakat, pastki 16 bit esa data (masalan errno). Asosiy harakatlar, ustuvorligi kamayish tartibida:

- `KILL_PROCESS`: butun jarayon SIGSYS bilan tugaydi;
- `KILL_THREAD`: faqat chaqirgan thread tugaydi;
- `TRAP`: jarayonga SIGSYS signali yuboriladi (handler bilan ushlash mumkin);
- `ERRNO`: chaqiruv bajarilmaydi, chaqiruvchi data'dagi errno'ni oladi;
- `USER_NOTIF`: qaror userspace supervisor'ga uzatiladi;
- `TRACE`: tracer'ga xabar beriladi;
- `LOG`: bajariladi va logga yoziladi;
- `ALLOW`: bajariladi.

Jarayonga bir nechta filtr biriktirilishi mumkin. Barchasi bajariladi (eng yangisidan boshlab) va natija ustuvorligi eng yuqori harakat bo'ladi. Shuning uchun yangi filtr ruxsatni kengaytira olmaydi, faqat toraytiradi. Filtr `fork` va `execve` orqali bola jarayonlarga o'tadi va uni olib tashlab bo'lmaydi.

### no_new_privs: nega oddiy foydalanuvchi o'rnata oladi

Filtr o'rnatish uchun jarayonda `CAP_SYS_ADMIN` bo'lishi yoki `no_new_privs` biti o'rnatilgan bo'lishi kerak (86-dars). Sabab: bit bo'lmasa hujumchi "setuid chaqiruvi har doim 0 qaytarsin" degan filtr o'rnatib, so'ng setuid dasturni ishga tushirishi va uni aldashi mumkin edi. Bit exec'da setuid va fayl capability'larini o'chirgani uchun bu hujum yopiladi.

### seccomp nima emas

Kernel hujjati aytadi: tizim chaqiruvlarini filtrlash sandbox emas, sandbox qurish uchun vosita. BPF dasturi pointer'larni o'qiy olmaydi, shuning uchun u fayl nomini yoki satrni ko'rmaydi, faqat chaqiruv raqami va argumentlarning o'z qiymatini. Bu TOCTOU hujumlarini yo'q qiladi, lekin "faqat `/tmp` ni oching" kabi qoida yozib bo'lmaydi: yo'l bo'yicha cheklash Landlock va MAC'ning ishi (89-dars).

## Chuqurroq: filtr dasturi va real o'rnatish

### Faol holat va harakatlar

Avval bu mashinada nima bor. Oddiy jarayon `Seccomp: 0` (cheklanmagan), kernel esa quyidagi harakatlarni biladi:

```bash
grep -E 'Seccomp|NoNewPrivs' /proc/self/status
cat /proc/sys/kernel/seccomp/actions_avail
```

```text
NoNewPrivs:	0
Seccomp:	0
Seccomp_filters:	0
kill_process kill_thread trap errno user_notif trace log allow
```

Ustun `Seccomp_filters` biriktirilgan filtrlar sonini beradi. `actions_avail` kernel qo'llab-quvvatlaydigan harakatlar; ular yuqoridagi ro'yxatning o'zi. Kernel noma'lum harakatni `KILL_PROCESS` deb hisoblagani uchun yangi harakatni ishlatishdan oldin shu fayl (yoki `SECCOMP_GET_ACTION_AVAIL`) bilan tekshirish kerak.

### Haqiqiy filtr: Python ctypes bilan

Filtrni qo'lda yig'dim va `prctl(PR_SET_SECCOMP, SECCOMP_MODE_FILTER, &fprog)` bilan o'rnatdim. Skript besh rejimda ishlaydi: `errno`, `kill`, `sock`, `stack` va `tie`. Filtr tuzilishi hamma yerda bir xil: avval `arch` tekshiruvi, keyin chaqiruv raqami.

```python
import ctypes, os, socket, struct, subprocess, sys
libc = ctypes.CDLL(None, use_errno=True)
X86_64, KILL_PROCESS, ERRNO, ALLOW = 0xC000003E, 0x80000000, 0x00050000, 0x7FFF0000
LD_ABS, JEQ, RET = 0x20, 0x15, 0x06
def ins(code, k, jt=0, jf=0): return struct.pack("<HBBI", code, jt, jf, k)
def install(prog):
    buf = ctypes.create_string_buffer(b"".join(prog))
    fprog = ctypes.create_string_buffer(struct.pack("<H6xQ", len(prog), ctypes.addressof(buf)))
    if "--no-nnp" not in sys.argv:
        libc.prctl(38, 1, 0, 0, 0)                               # PR_SET_NO_NEW_PRIVS
    if libc.prctl(22, 2, ctypes.c_void_p(ctypes.addressof(fprog)), 0, 0) != 0:     # PR_SET_SECCOMP, MODE_FILTER
        e = ctypes.get_errno(); raise OSError(e, os.strerror(e))
    install.keep = (buf, fprog)
def deny(nr, action):
    return [ins(LD_ABS, 4), ins(JEQ, X86_64, 1, 0), ins(RET, KILL_PROCESS),
            ins(LD_ABS, 0), ins(JEQ, nr, 0, 1), ins(RET, action), ins(RET, ALLOW)]
def sock_unix_only():
    return [ins(LD_ABS, 4), ins(JEQ, X86_64, 1, 0), ins(RET, KILL_PROCESS),
            ins(LD_ABS, 0), ins(JEQ, 41, 0, 3), ins(LD_ABS, 16), ins(JEQ, 1, 1, 0),
            ins(RET, ERRNO | 1), ins(RET, ALLOW)]
def status():
    return " ".join(l.split(":")[1].strip() for l in open("/proc/self/status") if l.startswith(("Seccomp:", "Seccomp_filters:")))
def attempt(label, fn):
    try: print(f"{label}: {fn()}")
    except OSError as e: print(f"{label}: OSError {e.errno} {e.strerror}")
mode = sys.argv[1]
print("oldin  Seccomp/filters:", status())
if mode == "errno":
    install(deny(63, ERRNO | 1))                                  # uname -> EPERM
    print("keyin  Seccomp/filters:", status())
    attempt("os.uname()", lambda: os.uname().sysname)
    attempt("os.getpid()", lambda: os.getpid() > 0)
    r = subprocess.run(["uname", "-s"], capture_output=True, text=True)
    print("exec qilingan uname:", r.returncode, (r.stderr or r.stdout).strip())
elif mode == "kill":
    install(deny(110, KILL_PROCESS))                              # getppid -> o'ldirish
    os.getppid(); print("bu qator chiqmaydi")
elif mode == "sock":
    install(sock_unix_only())
    attempt("AF_UNIX socket", lambda: socket.socket(socket.AF_UNIX).family.name)
    attempt("AF_INET socket", lambda: socket.socket(socket.AF_INET).family.name)
elif mode == "stack":
    install(deny(63, ERRNO | 1))                                  # eski filtr: uname -> EPERM
    install([ins(RET, ALLOW)])                                    # yangi filtr: hammasiga ruxsat
    print("keyin  Seccomp/filters:", status())
    attempt("os.uname()", lambda: os.uname().sysname)
elif mode == "tie":
    install(deny(63, ERRNO | 1))                                  # eski: EPERM (1)
    install(deny(63, ERRNO | 2))                                  # yangi: ENOENT (2)
    print("keyin  Seccomp/filters:", status())
    attempt("os.uname()", lambda: os.uname().sysname)
```

Birinchi tajriba: `uname` uchun `ERRNO(EPERM)`.

```bash
python3 sc.py errno
```

```text
oldin  Seccomp/filters: 0 0
keyin  Seccomp/filters: 2 1
os.uname(): OSError 1 Operation not permitted
os.getpid(): True
exec qilingan uname: 1 uname: cannot get system name: Operation not permitted
```

Filtrdan keyin `Seccomp: 2` va `Seccomp_filters: 1`. `uname` rad etildi, `getpid` esa ishlayapti. Oxirgi qator filtr `execve` orqali o'tganini ko'rsatadi: Python ichidan chaqirilgan alohida `uname` dasturi ham o'sha filtr bilan ishladi va `cannot get system name` xatosini berdi.

Ikkinchi tajriba: `getppid` uchun `KILL_PROCESS`.

```bash
python3 sc.py kill; echo "chiqish kodi: $?"
```

```text
oldin  Seccomp/filters: 0 0
/bin/bash: line 3:  7107 Bad system call         python3 sc.py kill
chiqish kodi: 159
```

`print("bu qator chiqmaydi")` hech qachon bajarilmadi: chaqiruv kernelga yetmadi, jarayon SIGSYS bilan tugadi. Shell 128 + 31 = 159 ni ko'rsatdi va signal nomi (`Bad system call`) bilan xabar berdi.

Uchinchi tajriba: argument bo'yicha filtr. `socket` faqat birinchi argument (`domain`) `AF_UNIX` bo'lsa o'tadi:

```bash
python3 sc.py sock
```

```text
oldin  Seccomp/filters: 0 0
AF_UNIX socket: AF_UNIX
AF_INET socket: OSError 1 Operation not permitted
```

Servis tarmoqqa chiqmasligi kerak, lekin lokal soket (UNIX domain) kerak bo'lsa, aynan shunday filtr yoziladi.

To'rtinchi va beshinchi tajribalar ustuvorlikni tekshiradi: eski filtr `uname` ni `EPERM` bilan rad etadi, yangisi esa hammaga `ALLOW` beradi; boshqa holatda yangisi ham `uname` ni rad etadi, lekin `ENOENT` bilan.

```bash
python3 sc.py stack; python3 sc.py tie
```

```text
oldin  Seccomp/filters: 0 0
keyin  Seccomp/filters: 2 2
os.uname(): OSError 1 Operation not permitted
oldin  Seccomp/filters: 0 0
keyin  Seccomp/filters: 2 2
os.uname(): OSError 2 No such file or directory
```

Birinchida ERRNO ALLOW'dan ustun keldi, ikkinchida esa teng ustuvorlikdagi ikki ERRNO'dan eng yangisining errno'si (`ENOENT`) tanlandi. Bu seccomp(2) dagi "eng yangi filtr birinchi ko'riladi, ustuvorligi eng yuqori birinchi ko'rilgan harakat olinadi" qoidasi.

Nihoyat, `no_new_privs` talabi. Oddiy foydalanuvchi bilan va `--no-nnp` bayrog'i bilan (skript `PR_SET_NO_NEW_PRIVS` ni chaqirmaydi):

```bash
setpriv --reuid=l90a --regid=l90a --clear-groups python3 sc.py errno --no-nnp 2>&1 | tail -1
```

```text
PermissionError: [Errno 13] Permission denied
```

`EACCES`. `--no-nnp` bilan root esa filtrni muvaffaqiyatli o'rnatdi (u `CAP_SYS_ADMIN` ga ega, bu mashinada tekshirdim). `no_new_privs` bilan oddiy foydalanuvchi ham o'rnata oldi.

## Misol: laboratoriyada xuddi shu filtrlar

Laboratoriyada `os.bpf` va `os.seccomp` bilan aynan o'sha filtrlarni quramiz. Birinchisi `sc.py` dagi `deny(63, ERRNO | 1)` ning nusxasi. `disasm` filtrni `tcpdump -d` uslubida ko'rsatadi, `seccomp.run` esa bitta chaqiruv uchun natijani beradi:

```os run
const { bpf, seccomp } = os;
const B = bpf, R = seccomp.RET;
// sc.py dagi deny(63, ERRNO|1) bilan bir xil: arch tekshiruvi, keyin faqat uname rad etiladi
const prog = [
  B.stmt(B.LD | B.W | B.ABS, 4),
  B.jump(B.JMP | B.JEQ | B.K, seccomp.ARCH.x86_64, 1, 0),
  B.stmt(B.RET | B.K, R.KILL_PROCESS),
  B.stmt(B.LD | B.W | B.ABS, 0),
  B.jump(B.JMP | B.JEQ | B.K, os.syscalls.uname, 0, 1),
  B.stmt(B.RET | B.K, R.ERRNO | os.errno.EPERM),
  B.stmt(B.RET | B.K, R.ALLOW),
];
B.disasm(prog);
console.log("");
const calls = [
  { name: "uname" }, { name: "getpid" }, { name: "execve" },
  { name: "uname", arch: "i386" },
];
os.table(calls.map((c) => {
  const r = seccomp.run(prog, c);
  return { syscall: c.name, arch: c.arch ?? "x86_64", qaytgan: "0x" + r.ret.toString(16).padStart(8, "0"), harakat: r.action, qadamlar: r.steps };
}));
```

```text
(000) ld       [4]
(001) jeq      #0xc000003e      jt 3	jf 2
(002) ret      #0x80000000
(003) ld       [0]
(004) jeq      #0x3f            jt 5	jf 6
(005) ret      #0x50001
(006) ret      #0x7fff0000

 syscall | arch   | qaytgan    | harakat      | qadamlar
---------+--------+------------+--------------+----------
 uname   | x86_64 | 0x00050001 | ERRNO(EPERM) | 5
 getpid  | x86_64 | 0x7fff0000 | ALLOW        | 5
 execve  | x86_64 | 0x7fff0000 | ALLOW        | 5
 uname   | i386   | 0x80000000 | KILL_PROCESS | 3
```

Yetti ko'rsatma filtrning butun mantig'i: `ld [4]` arch'ni yuklaydi, `jeq` x86-64 bilan solishtiradi (mos kelmasa `ret KILL_PROCESS`), `ld [0]` chaqiruv raqamini yuklaydi, `jeq 0x3f` (63, `uname`) bo'lsa `ERRNO | 1` (`0x50001`), aks holda `ALLOW`. i386 arch'li chaqiruv uchinchi qadamda o'ldirilishi arch tekshiruvi nima uchun kerakligini ko'rsatadi: raqami bir xil (63), lekin boshqa arxitektura bo'lgani uchun filtr unga ishonmaydi.

Ikkinchi laboratoriya argument bo'yicha filtr: `seccomp.data` 64 baytlik strukturani quradi (hexdump'da `nr=0x29` (41, socket), arch `0xc000003e`, `args[0]=2` (AF_INET) ko'rinadi), filtr `ld [16]` bilan birinchi argumentni yuklaydi. Oxirida tayyor `allowList` yordamchisi:

```os run
const { bpf, seccomp } = os;
const B = bpf, R = seccomp.RET;
const AF_UNIX = 1, AF_INET = 2;
// sc.py dagi sock_unix_only(): socket(domain, ...) faqat domain == AF_UNIX bo'lsa ruxsat
const prog = [
  B.stmt(B.LD | B.W | B.ABS, 4),
  B.jump(B.JMP | B.JEQ | B.K, seccomp.ARCH.x86_64, 1, 0),
  B.stmt(B.RET | B.K, R.KILL_PROCESS),
  B.stmt(B.LD | B.W | B.ABS, 0),
  B.jump(B.JMP | B.JEQ | B.K, os.syscalls.socket, 0, 3),
  B.stmt(B.LD | B.W | B.ABS, 16), // args[0] ning past 32 biti
  B.jump(B.JMP | B.JEQ | B.K, AF_UNIX, 1, 0),
  B.stmt(B.RET | B.K, R.ERRNO | os.errno.EPERM),
  B.stmt(B.RET | B.K, R.ALLOW),
];
const d = seccomp.data({ name: "socket", args: [AF_INET, 1, 0] });
console.log("seccomp_data:", d.length, "bayt");
console.log(os.hexdump(d));
for (const [what, c] of [
  ["socket(AF_UNIX)", { name: "socket", args: [AF_UNIX, 1, 0] }],
  ["socket(AF_INET)", { name: "socket", args: [AF_INET, 1, 0] }],
  ["socket(AF_INET6)", { name: "socket", args: [10, 1, 0] }],
  ["write", { name: "write", args: [1, 0, 5] }],
] as const) console.log(what.padEnd(18), seccomp.run(prog, c).action);
const allow = seccomp.allowList(["read", "write", "exit"], R.ERRNO | os.errno.EPERM);
console.log("allow-list:", ["read", "openat", "exit"].map((n) => n + "=" + (os.syscalls[n] === undefined ? "?" : seccomp.run(allow, { name: n }).action)).join(", "));
```

```text
seccomp_data: 64 bayt
0000: 2900 0000 3e00 00c0 0000 0000 0000 0000  )...>...........
0010: 0200 0000 0000 0000 0100 0000 0000 0000  ................
0020: 0000 0000 0000 0000 0000 0000 0000 0000  ................
0030: 0000 0000 0000 0000 0000 0000 0000 0000  ................
socket(AF_UNIX)    ALLOW
socket(AF_INET)    ERRNO(EPERM)
socket(AF_INET6)   ERRNO(EPERM)
write              ALLOW
allow-list: read=ALLOW, openat=ERRNO(EPERM), exit=ALLOW
```

`socket(AF_INET)` va `AF_INET6` rad etildi, `AF_UNIX` o'tdi: real mashinadagi natija bilan bir xil. `write` filtrga umuman tushmaydi (raqami 41 emas) va ruxsat oladi. Allow-list `openat` ni rad etdi, chunki ro'yxatda faqat `read`, `write`, `exit` bor. Haqiqiy dasturda `exit_group`, `futex`, `mmap`, `brk` va o'nlab boshqa chaqiruvlar kerak bo'ladi, allow-list'ni qo'lda yozish uchun `strace -f -c` bilan dastur ishlatadigan chaqiruvlar ro'yxatini olish odatiy usul.

### Mashq: filtr qatlamlarini birlashtirish

`combine` funksiyasi bir nechta filtrni kernel qoidasi bo'yicha birlashtiradi. Starter faqat eng yangi filtrni hisobga oladi, shuning uchun eski `ERRNO` ni `ALLOW` bekor qiladi.

```os run
type Prog = ReturnType<typeof os.seccomp.allowList>;
type Call = { name: string; arch?: string; args?: number[] };

function combine(filters: Prog[], call: Call): string {
  // TODO: hozir faqat eng yangi filtr bajariladi. Hamma filtr bajariladi,
  // eng yuqori ustuvorlikdagi harakat (va uning data'si) tanlanadi.
  const newest = filters[filters.length - 1];
  return os.seccomp.run(newest, call).action;
}

const { bpf: B, seccomp } = os;
const denyUname: Prog = [
  B.stmt(B.LD | B.W | B.ABS, 0),
  B.jump(B.JMP | B.JEQ | B.K, os.syscalls.uname, 0, 1),
  B.stmt(B.RET | B.K, seccomp.RET.ERRNO | os.errno.EPERM),
  B.stmt(B.RET | B.K, seccomp.RET.ALLOW),
];
const allowAll: Prog = [B.stmt(B.RET | B.K, seccomp.RET.ALLOW)];
console.log(combine([denyUname, allowAll], { name: "uname" }));
console.log(combine([denyUname, allowAll], { name: "getpid" }));
```

```os test
const R = os.seccomp.RET, BB = os.bpf;
const ret = (v: number): ReturnType<typeof os.seccomp.allowList> => [BB.stmt(BB.RET | BB.K, v)];
const denyOne = (name: string, action: number): ReturnType<typeof os.seccomp.allowList> => [
  BB.stmt(BB.LD | BB.W | BB.ABS, 0),
  BB.jump(BB.JMP | BB.JEQ | BB.K, os.syscalls[name], 0, 1),
  BB.stmt(BB.RET | BB.K, action),
  BB.stmt(BB.RET | BB.K, R.ALLOW),
];
const call = { name: "uname" };
check("bitta filtr: ERRNO(EPERM)", () => combine([denyOne("uname", R.ERRNO | os.errno.EPERM)], call) === "ERRNO(EPERM)");
check("yangi 'ALLOW' eski ERRNO'ni bekor qilmaydi", () => combine([denyOne("uname", R.ERRNO | os.errno.EPERM), ret(R.ALLOW)], call) === "ERRNO(EPERM)" && combine([ret(R.ALLOW), denyOne("uname", R.ERRNO | os.errno.EPERM)], call) === "ERRNO(EPERM)");
check("bir xil harakatda eng yangi filtrning data'si", () => combine([denyOne("uname", R.ERRNO | os.errno.EPERM), denyOne("uname", R.ERRNO | os.errno.ENOENT)], call) === "ERRNO(ENOENT)");
check("KILL_PROCESS hammadan ustun, TRAP ERRNO'dan, LOG ALLOW'dan", () =>
  combine([ret(R.KILL_PROCESS), ret(R.ERRNO | 1), ret(R.ALLOW)], call) === "KILL_PROCESS" &&
  combine([ret(R.ERRNO | 1), ret(R.TRAP)], call) === "TRAP" &&
  combine([ret(R.ALLOW), ret(R.LOG)], call) === "LOG");
check("filtr yo'q yoki mos kelmasa ALLOW", () => combine([], call) === "ALLOW" && combine([denyOne("uname", R.ERRNO | 1)], { name: "getpid" }) === "ALLOW");
check("noma'lum harakat KILL_PROCESS kabi qaraladi", () => combine([ret(0x00020000), ret(R.ALLOW)], call) === "KILL_PROCESS");
```

## Qachon qo'llamaslik kerak

- **Deny-list'ni yagona himoya qilish.** "Faqat `ptrace` va `mount` ni taqiqlayman" yangi chaqiruvlar paydo bo'lganda yoki raqam boshqa arxitektura orqali berilganda aylanib o'tiladi. Imkon bo'lsa allow-list yozing.
- **Arch tekshiruvini tashlab ketish.** Raqamlar arxitekturaga bog'liq; x86-64 da i386 va x32 konvensiyalari ham mumkin. Filtr avval `arch` ni tekshirmasa, deny-list o'tadi.
- **seccomp'ni fayl yo'li cheklovi deb o'ylash.** Filtr pointer'larni o'qiy olmaydi, satr (yo'l) bo'yicha qaror chiqarmaydi. Yo'l uchun Landlock yoki MAC.
- **Qo'lda yozilgan BPF'ni sinamasdan ishlab chiqarishga qo'yish.** Bitta noto'g'ri `jeq` ofseti butun servisni SIGSYS bilan o'ldiradi. Filtrni avval `LOG` yoki `ERRNO` bilan sinab ko'ring, so'ng `KILL_PROCESS` ga o'ting.
- **Filtrni keyinroq olib tashlashni kutish.** Filtr qaytarib bo'lmaydi va bolalarga meros bo'ladi; xatoni tuzatish uchun jarayonni qayta ishga tushirish kerak.
- **Allow-list'ni ilova va kutubxona yangilanganda qayta tekshirmaslik.** Yangi glibc yoki runtime boshqa chaqiruvlarni ishlatishi mumkin (masalan `openat2` yoki `clone3`), va servis `ERRNO` yoki SIGSYS bilan yiqiladi.

## Production'da

Ko'pincha seccomp'ni qo'lda emas, runtime orqali qo'llaysiz: Docker va containerd odatiy profile qo'llaydi (u xavfli chaqiruvlarni rad etadigan allow-list'ga asoslangan), `--security-opt seccomp=profile.json` bilan almashtiriladi; Kubernetes'da pod `securityContext.seccompProfile` (`RuntimeDefault` yoki `Localhost`); systemd'da `SystemCallFilter=` va `SystemCallArchitectures=native` (bu mashinada `systemd-analyze syscall-filter @sandbox` kabi guruhlarni ko'rsatadi: `@sandbox` ga `landlock_*` va `seccomp` kiradi). Dasturga ketadigan allow-list'ni `strace -f -c ./app` bilan yig'ib, `LOG` harakati bilan sinash va `dmesg`/audit'dagi `seccomp` yozuvlari bilan to'ldirish odatiy usul (`/proc/sys/kernel/seccomp/actions_logged` qaysi harakatlar logga yozilishini boshqaradi). Brauzer, OpenSSH kabi dasturlar o'z filtrini o'zi o'rnatadi. Nosozlik chiqsa: servis `Bad system call` (SIGSYS) bilan tugasa yoki `EPERM` olsa, avval seccomp'ni gumon qiling va `/proc/<pid>/status` da `Seccomp: 2` bor-yo'qligini ko'ring. Bu mashinada sinov uchun yaratilgan foydalanuvchi va fayllar tugagach o'chirildi.

## Xulosa

- seccomp jarayonning o'zi uchun tizim chaqiruvlarini cheklaydi: filter rejimida cBPF dasturi `seccomp_data` (nr, arch, args) ustida ishlab harakat qaytaradi: KILL_PROCESS, TRAP, ERRNO, USER_NOTIF, LOG, ALLOW.
- Bir nechta filtr birlashadi: hammasi bajariladi, eng yuqori ustuvorlikdagi harakat yutadi (ERRNO ALLOW'dan ustun), shuning uchun filtr qo'shish ruxsatni faqat toraytiradi; filtr fork va exec orqali o'tadi.
- Filtr dastlab `arch` ni tekshirishi shart; yo'q bo'lsa deny-list boshqa arxitektura konvensiyasi bilan aylanib o'tiladi. Imkon bo'lsa allow-list yozing.
- Oddiy foydalanuvchi filtrni faqat `no_new_privs` bilan o'rnata oladi (`CAP_SYS_ADMIN` bo'lmasa), aks holda `EACCES`; real tekshiruvda root `no_new_privs` siz ham o'rnata oldi.
- BPF pointer'larni o'qiy olmaydi, shuning uchun filtr argumentlarning qiymatini (masalan `socket` domeni) tekshiradi, lekin fayl yo'lini emas; yo'l uchun Landlock va MAC.
- Diagnostika: `/proc/<pid>/status` da `Seccomp` va `Seccomp_filters`, SIGSYS (`Bad system call`, chiqish kodi 159) va `EPERM`; production'da runtime default profile'ini (Docker, Kubernetes `RuntimeDefault`, systemd `SystemCallFilter=`) ishlating.
