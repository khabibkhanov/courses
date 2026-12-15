---
n: 110
slug: kernel-loglari
title: "Kernel loglari: dmesg, OOM va panic xabarlarini o'qish"
summary: "Node.js jarayoni ilova logida hech qanday xatosiz `Killed` bilan tugaydi: SIGKILL'ni ushlab bo'lmaydi, shuning uchun yagona guvoh kernel'ning o'zi. Darsda printk ring buffer va `dmesg` bayroqlari (`-x`, `-l`, `-T`, `-w`), log darajalari va `kernel.printk`, oops va panic ierarxiyasi, tainted bitlari, SysRq va OOM hisobotining to'liq anatomiyasi (qaysi cgroup, qaysi jarayon, nega aynan u) bor. Real cgroup OOM shu mashinada chaqirilib, uning dmesg chiqishi satrma-satr o'qiladi; laboratoriyada Tasks jadvali va `Killed process` satri parse qilinib sahifa va kB tengligi tekshiriladi, OOM killer modelida qurbon tanlash ko'rsatiladi va `decodeTaint` mashq qilinadi."
duration: 60
sources:
  - id: man-dmesg
    note: "dmesg bayroqlari (-x, -l, -T, -w, -k, -H), -T vaqti suspend/resume'dan keyin noaniq bo'lishi"
  - id: k-bug-hunting
    note: "Oops va BUG xabarining tuzilishi, stack trace, Oops matni qayerda saqlanishi (klogd, journald, dmesg)"
  - id: k-tainted
    note: "Tainted bitlari jadvali (0-19), `Not tainted` / `Tainted:` yozuvi, /proc/sys/kernel/tainted"
  - id: k-oom-kill
    note: "OOM killer xabari formati: invoked oom-killer, Tasks state, oom-kill:constraint=..., Killed process; vm.oom_dump_tasks va panic_on_oom"
  - id: k-sysrq
    note: "SysRq bitmaskasi, /proc/sysrq-trigger har doim ruxsat etilishi, f, w, m, l, t, s, u, b, c buyruqlari"
quiz:
  - q: "Node.js servisi `exit code 137` bilan to'xtadi, ilova logida esa xato yo'q. Nega ilova hech narsa yozmadi va sababni qayerdan qidirish kerak?"
    options:
      - "Node.js loglarni faqat `stderr` ga yozadi, shuning uchun `stdout` ni qidirish kerak"
      - "137 - Node.js'ning ichki xato kodi, `node --trace-exit` bilan qayta ishga tushirish kerak"
      - "137 = 128 + 9: jarayonni SIGKILL o'ldirgan. SIGKILL'ni ushlab bo'lmaydi va `exit` handler ham ishlamaydi, shuning uchun guvoh faqat kernel: `dmesg` dagi `Killed process` satri"
      - "Jarayon xotira to'lgani uchun o'zi to'xtagan, `process.memoryUsage()` log'ini qidirish kerak"
    answer: 2
    explain: "Chiqish kodi 128 + signal raqami: 137 = 128 + 9 (SIGKILL). SIGKILL va SIGSTOP ushlanmaydi, handler chaqirilmaydi, shuning uchun ilova o'zining o'limini yoza olmaydi. OOM killer yuborgan bo'lsa, kernel ring buffer'da `Killed process PID (nom)` va undan oldingi hisobot qoladi. Birinchi va to'rtinchi variantlar mexanizmni noto'g'ri tushunadi, ikkinchisi to'qima."
  - q: "OOM hisobotidagi `oom-kill:constraint=CONSTRAINT_MEMCG,...,oom_memcg=/l110,task_memcg=/l110,...` satri nimani bildiradi?"
    options:
      - "OOM butun mashinada emas, `/l110` memory cgroup'ning chegarasi oshgani uchun chaqirilgan va qurbon shu cgroup ichidan tanlangan"
      - "Mashinada xotira tugagan, `/l110` esa qurbon bo'lgan jarayonning papkasi"
      - "Kernel NUMA tugunlarida xotira topolmagan (`CONSTRAINT_MEMCG` - NUMA turi)"
      - "`l110` - disk bo'limi, u to'lib qolgan"
    answer: 0
    explain: "`CONSTRAINT_MEMCG` memory cgroup chegarasi oshganini bildiradi, `oom_memcg` esa qaysi cgroup chegarasi oshganini. Global holatda `CONSTRAINT_NONE` bo'ladi. Qurbon faqat shu cgroup ichidagi jarayonlar orasidan tanlanadi, tashqi jarayonlar (nginx, postgres) tegilmaydi. NUMA uchun `CONSTRAINT_MEMORY_POLICY` va `CONSTRAINT_CPUSET` bor, disk xotira OOM'iga aloqasiz."
  - q: "Tasks state jadvalida jarayonning `rss` ustuni 18313, sahifa 4 kB. `Killed process` satridagi `anon-rss + file-rss` bilan taqqoslash uchun nechta kB bilan solishtiriladi?"
    options:
      - "18313 kB, chunki jadval kB'da"
      - "18313 / 4 = 4578 kB"
      - "18313 MB, chunki rss megabaytda"
      - "18313 x 4 = 73252 kB, chunki jadvalning xotira qiymatlari sahifalarda (`memory values in pages`), `Killed process` esa kB'da"
    answer: 3
    explain: "Jadval sarlavhasi `Tasks state (memory values in pages)` deb aytadi: rss, rss_anon, rss_file, total_vm sahifalarda. 18313 x 4 = 73252 kB, bu `anon-rss:65140kB` + `file-rss:8112kB` yig'indisiga teng (65140 + 8112 = 73252). `pgtables_bytes` esa baytlarda. Boshqa variantlar birlikni xato qo'yadi."
  - q: "`dmesg -T` ko'rsatgan vaqt (`Tue Dec 15 18:12:39 2026`) nega har doim ishonchli emas?"
    options:
      - "`-T` vaqti soat kesishmasi (timezone) tufayli har doim 1 soat siljiydi"
      - "Kernel vaqt tamg'asi boot'dan beri monotonik soniyalar; `dmesg` uni joriy vaqtga aylantiradi, lekin manba suspend/resume'dan keyin yangilanmaydi, shuning uchun aylantirish noaniq bo'lishi mumkin"
      - "`-T` faqat root uchun ishlaydi va boshqalarga taxminiy vaqt beradi"
      - "Ring buffer vaqtni faqat kunlarda saqlaydi"
    answer: 1
    explain: "Ring buffer'da `[ 3682.459069 ]` kabi boot'dan beri sekundlar turadi. man dmesg: `-T` da vaqt manbai suspend/resume'dan keyin yangilanmaydi, tuzatish faqat oxirgi resume'dan keyingi xabarlar uchun ishlaydi. Server'larda suspend kam, lekin VM'ni pauza qilish yoki hibernate bu xatoni beradi. Shuning uchun muhim hodisaning aniq vaqti uchun monotonik raqamni ilova logi bilan solishtiring."
  - q: "`kernel.printk = 4 4 1 7` (birinchi son `console_loglevel`). `warn` (daraja 4) xabari konsolga chiqadimi va `dmesg` ko'radimi?"
    options:
      - "Konsolga chiqmaydi (faqat 3 va undan kichik, ya'ni `err` va undan jiddiyroq darajalar chiqadi), ammo ring buffer'ga yoziladi va `dmesg` da ko'rinadi"
      - "Konsolga ham, `dmesg` ga ham chiqmaydi"
      - "Konsolga chiqadi, lekin `dmesg` ko'rmaydi"
      - "Faqat `dmesg` ko'radi, agar `dmesg_restrict` 0 bo'lsa"
    answer: 0
    explain: "`console_loglevel` faqat konsolga chiqarishni filtrlaydi: undan yuqori ustuvorlikdagi (kichik raqamli) xabarlar chiqadi. Ring buffer hamma darajani saqlaydi, shuning uchun `dmesg` `warn` va `info` ni ham ko'rsatadi (`-l` bilan siz o'zingiz filtrlaysiz). `dmesg_restrict` bu yerda boshqa masala: oddiy foydalanuvchi o'qiy oladimi (`CAP_SYSLOG`)."
  - q: "`/proc/sys/kernel/tainted` qiymati 4609. Kernel nima uchun tainted?"
    options:
      - "Faqat bitta sabab: 4609-chi bit"
      - "Faqat proprietary modul (`P`) yuklangan"
      - "`G`, `W` va `O`: GPL modul, ogohlantirish va sinov moduli"
      - "4609 = 1 + 512 + 4096: bit 0 (`P`, proprietary modul), bit 9 (`W`, kernel `WARNING` chiqargan) va bit 12 (`O`, out-of-tree modul)"
    answer: 3
    explain: "Qiymat bitmaska: 4609 = 4096 + 512 + 1. Bitlar 12, 9 va 0 yoqilgan, jadvaldan: `O`, `W`, `P`. Kernel'ning xatolik matnida bu `Tainted: P        W  O` ko'rinishida chiqadi. 0 esa tainted emasligini bildiradi (`Not tainted`). `G` bit 0 o'chiq bo'lsa chiqadigan belgi, sabab emas."
  - q: "Server qotib qoldi: ko'p jarayon `D` (uninterruptible) holatda, SSH ishlayapti. SysRq orqali shu jarayonlar ro'yxatini kernel logiga qanday chiqarish mumkin va nega bu `echo c` yoki `echo b` dan xavfsiz?"
    options:
      - "`echo b > /proc/sysrq-trigger`: bu bloklangan jarayonlarni ko'rsatadi"
      - "`echo w > /proc/sysrq-trigger`: bloklangan (uninterruptible) jarayonlarni va ularning stack'ini `dmesg` ga yozadi, mashinaga zarar yetkazmaydi; `c` crash qiladi, `b` esa sync qilmasdan reboot qiladi"
      - "`echo f > /proc/sysrq-trigger`: bu `D` holatdagi jarayonlarni o'ldiradi"
      - "SysRq faqat klaviaturadan ishlaydi, `/proc/sysrq-trigger` mavjud emas"
    answer: 1
    explain: "`w` uninterruptible holatdagi tasklarni dump qiladi, `m` xotira, `l` hamma CPU backtrace, `t` hamma tasklar. `c` crash (kdump uchun), `b` darhol reboot, `f` OOM killer'ni chaqiradi. `/proc/sysrq-trigger` ga yozish admin uchun doim ruxsat etilgan, `/proc/sys/kernel/sysrq` esa faqat klaviatura orqali chaqiruvni cheklaydi. Eslatma: bu mashina kernel'ida `CONFIG_MAGIC_SYSRQ` yoqilmagan, shuning uchun u yerda bu fayl yo'q."
task:
  title: "Tainted bitlarini dekodlash"
  prompt: |
    `decodeTaint(n)` funksiyasini yozing. `n` - `/proc/sys/kernel/tainted` qiymati (bitmaska). Funksiya `{ letters, flags }` qaytaradi.

    Bit tartibi (0 dan 19 gacha) belgilari: `P F S R M B U D A W C I O E L K X T N J` (starterdagi `LETTERS`).

    1. `letters` - doim aniq 20 belgili satr: har bit uchun bitta belgi. Bit yoqilgan bo'lsa shu bitning harfi, o'chiq bo'lsa bo'sh joy (`" "`). Istisno: bit 0 o'chiq bo'lsa `G` yoziladi.
    2. `flags` - yoqilgan bitlarning harflari, bit tartibida (masalan `["P", "W", "O"]`).
    3. 19-bitdan yuqori bitlar e'tiborga olinmaydi.
    4. `n = 0` uchun `letters` = `G` va 19 ta bo'sh joy, `flags` bo'sh.

    Masalan 4609 (bit 0, 9, 12) uchun `flags` = `["P", "W", "O"]`. Tekshiruv 0, 128, 524288 va aralash qiymatlarni ham sinaydi.
  lang: ts
  starter: |
    type Taint = { letters: string; flags: string[] };

    const LETTERS = "PFSRMBUDAWCIOELKXTNJ";

    function decodeTaint(n: number): Taint {
      let letters = "";
      const flags: string[] = [];
      // TODO: 20 bitning hammasi; o'chiq bit uchun " " (bit 0 uchun "G")
      for (let bit = 0; bit < 10; bit++) {
        if ((n >> bit) & 1) {
          letters += LETTERS[bit];
          flags.push(LETTERS[bit]);
        }
      }
      return { letters, flags };
    }

    console.log(decodeTaint(4609));
  solution: |
    type Taint = { letters: string; flags: string[] };

    const LETTERS = "PFSRMBUDAWCIOELKXTNJ";

    function decodeTaint(n: number): Taint {
      let letters = "";
      const flags: string[] = [];
      for (let bit = 0; bit < LETTERS.length; bit++) {
        if ((n >> bit) & 1) {
          letters += LETTERS[bit];
          flags.push(LETTERS[bit]);
        } else {
          letters += bit === 0 ? "G" : " ";
        }
      }
      return { letters, flags };
    }

    console.log(decodeTaint(4609));
  solutionNotes: |
    Tsikl 20 bitning hammasi bo'yicha ketadi (`LETTERS.length`), shuning uchun `letters` doim 20 belgi bo'ladi va 19-bitdan yuqori bitlar tabiiy ravishda tashlab yuboriladi. Yoqilgan bit uchun harf ham `letters` ga, ham `flags` ga qo'shiladi. O'chiq bit uchun `letters` ga bo'sh joy yoziladi, faqat 0-bit (proprietary modul) o'chiq bo'lsa `G`: shu belgi kernel xatolik matnidagi `Tainted: P        W  O` yozuvining boshlanishini beradi. `flags` ga `G` kirmaydi, chunki u sabab emas.
  checklist:
    - "20 bitning hammasi ko'rib chiqiladi (starter faqat 10 tasini)"
    - "O'chiq bit uchun `letters` ga bo'sh joy, bit 0 uchun `G` qo'shiladi"
    - "`flags` faqat yoqilgan bitlarning harflarini bit tartibida saqlaydi"
    - "19-bitdan yuqori bitlar natijaga ta'sir qilmaydi"
---

## Muammo

Tunda Node.js servisingiz yo'qoldi. Process manager uni qayta ko'tardi, monitoring esa bir daqiqalik uzilishni ko'rsatdi. Ilova logini ochasiz: oxirgi qator oddiy so'rov, undan keyin hech narsa. Na `uncaughtException`, na stack trace, na "shutting down". Chiqish kodi `137`.

Bu jim o'lim tasodif emas, qonuniyat. `137 = 128 + 9`: jarayonni SIGKILL (9-signal) o'ldirgan. 9-signalni ushlab bo'lmaydi: `process.on('SIGKILL')` ishlamaydi, `process.on('exit')` chaqirilmaydi, chunki jarayon bir lahza ham kod bajarmasdan yo'q qilinadi. Ilova o'zining o'limini yoza olmaydi. O'ldirgan esa kernel'ning OOM killer'i, `kill -9` yuborgan odam yoki orkestrator bo'lishi mumkin. Farqlash uchun bitta joy bor: kernel loglari.

Kernel o'z hodisalarini (xotira tugashi, disk xatolari, driver muammolari, oops, panic) ilova logiga emas, o'zining ring buffer'iga yozadi. Bu darsda shuni o'qishni o'rganasiz: `dmesg` qanday ishlaydi, log darajalari nima, OOM hisoboti qanday tuzilgan (kim, nega, qaysi chegara), `Tainted` nimani bildiradi, qotib qolgan serverdan SysRq bilan qanday ma'lumot olinadi. Hammasi shu mashinada chaqirilgan haqiqiy OOM hodisasi ustida.

## Asosiy g'oya

### printk, ring buffer va dmesg

Kernel ichidagi kod `printk()` bilan xabar yozadi. Xabar ring buffer'ga tushadi: aylana, qat'iy o'lchamli xotira. Bufer to'lganda eng eski xabarlar ustidan yoziladi. Bu mashina kernel'ida `CONFIG_LOG_BUF_SHIFT=17`, ya'ni asosiy bufer 2^17 = 128 KiB. Yuzlab jarayonli serverda OOM jadvali o'zi bir necha o'nlab KB bo'lishi mumkin, shuning uchun hodisadan keyin tezda o'qish kerak: bir necha soatdan keyin eski xabarlar allaqachon ustidan yozilgan bo'ladi. Bufer RAM'da, shuning uchun qayta yuklashda yo'qoladi: doimiy saqlash uchun `journald` yoki `syslog` ularni diskka ko'chiradi (production bo'limiga qarang).

`dmesg` shu buferni o'qiydi. Eng kerakli bayroqlar:

| Bayroq | Vazifasi |
| --- | --- |
| `-x` | Facility va darajani matn ko'rinishida yozadi (`kern  :err   :`) |
| `-l err,warn` | Faqat shu darajalarni ko'rsatadi |
| `-T` | Boot'dan beri sekundlarni sana-vaqtga aylantiradi (noaniq bo'lishi mumkin) |
| `-w` | Yangi xabarlarni kutadi (`tail -f` kabi) |
| `-k` | Faqat kernel xabarlari |
| `-H` | Odam o'qishi uchun: rang, sahifalash, nisbiy vaqt |

Vaqt tamg'asi (`[ 3682.459069]`) boot'dan beri o'tgan sekundlar. `-T` uni sana-vaqtga aylantiradi, lekin man dmesg ogohlantiradi: vaqt manbai suspend/resume'dan keyin yangilanmaydi, shuning uchun tuzatish faqat oxirgi resume'dan keyingi xabarlar uchun to'g'ri. Mashinani pauza qilgan VM'larda yoki hibernate qilingan noutbuklarda `-T` vaqti siljishi mumkin. Muhim hodisaning vaqtini ilova logi bilan solishtirishdan oldin bu siljishni hisobga oling.

### Log darajalari

Har xabarning 0 dan 7 gacha darajasi bor, kichik raqam jiddiyroq:

| Daraja | Nomi | Ma'nosi |
| --- | --- | --- |
| 0 | emerg | tizim ishlamaydi |
| 1 | alert | darhol choralar kerak |
| 2 | crit | kritik holat |
| 3 | err | xatolik |
| 4 | warn | ogohlantirish |
| 5 | notice | muhim, lekin oddiy |
| 6 | info | ma'lumot |
| 7 | debug | tuzatish |

`/proc/sys/kernel/printk` to'rtta sonni saqlaydi: `console_loglevel`, `default_message_loglevel`, `minimum_console_loglevel` va `default_console_loglevel`. Bu mashinada `4 4 1 7`. Birinchi son bo'yicha undan yuqori ustuvorlikdagi (kichik raqamli) xabarlar konsolga chiqadi: ya'ni `err` va undan jiddiyroqlari. `warn` konsolda ko'rinmaydi, lekin ring buffer'ga yoziladi va `dmesg` uni ko'rsatadi. Konsol filtri va ring buffer ikki alohida narsa.

Yana bir cheklov: `kernel.dmesg_restrict`. Bu mashinada `1`, ya'ni oddiy foydalanuvchi `dmesg` ni ishlata olmaydi, buning uchun `CAP_SYSLOG` kerak. Sabab: kernel loglarida manzillar va qurilma tafsilotlari bor, ular hujumchiga yordam beradi.

### Warning, oops va panic

Kernel xatolari ierarxiyasi bor. `WARNING` kernel kutmagan, ammo davom eta oladigan holat: stack trace chiqadi, tizim ishlayveradi. `BUG:` va `Oops:` jiddiyroq: kernel kodi noto'g'ri harakat qildi (masalan null ko'rsatkich), faqat shu jarayon o'ldiriladi va tizim ba'zan davom etadi, lekin ichki holati ishonchsiz bo'lib qolishi mumkin. `kernel panic` esa davom eta olmaydigan xato: kernel to'xtaydi. Panic'dan keyin nima bo'lishi sysctl'larda: `kernel.panic` (0 bo'lsa kernel abadiy to'xtab turadi, musbat bo'lsa shuncha soniyadan keyin reboot) va `kernel.panic_on_oops` (1 bo'lsa oops ham panic'ga aylanadi). Bu mashinada `kernel.panic = 1` (panic'dan 1 soniyada reboot) va `panic_on_oops = 0`.

Oops matnining tuzilishi `Documentation/admin-guide/bug-hunting.rst` da: sarlavha (`BUG: unable to handle kernel NULL pointer dereference`), `Oops: 0002 [#1] SMP`, `CPU:` satri (u yerda `Tainted:`), registrlar, `Call Trace:`. Stack trace funksiya nomi va ofsetni beradi (`module_put+0x57/0x70`): shundan manba qatorini topish mumkin.

### OOM hisoboti anatomiyasi

OOM killer xotira tugaganda chaqiriladi va bir nechta qatorli hisobot yozadi. `mm/oom_kill.c` dan uning qismlari:

1. **Sarlavha.** `NOM invoked oom-killer: gfp_mask=..., order=..., oom_score_adj=...`. Bu xotira so'ragan va rad etilgan jarayon: u qurbon bo'lishi shart emas.
2. **Kontekst.** `CPU:` satri (bu yerda `Not tainted` yoki `Tainted:`), `Call Trace:` (qayerda xotira so'ralgan) va registrlar.
3. **Xotira holati.** Global holatda `Mem-Info` va zona statistikasi; cgroup holatida `memory: usage ..., limit ..., failcnt ...` va cgroup statistikasi.
4. **Tasks state.** Jadval: har jarayon uchun pid, uid, `total_vm`, `rss`, `rss_anon`, `rss_file`, `rss_shmem`, `pgtables_bytes`, `swapents`, `oom_score_adj`, nom. Jadvalni `vm.oom_dump_tasks` boshqaradi (default 1).
5. **Qaror.** `oom-kill:constraint=...,oom_memcg=...,task=NOM,pid=...` : cheklov turi va tanlangan qurbon.
6. **Natija.** `Out of memory: Killed process ...` yoki `Memory cgroup out of memory: Killed process ...` qatori, o'ldirilgan jarayonning `total-vm`, `anon-rss`, `file-rss`, `shmem-rss` va `pgtables` qiymatlari bilan.

Cheklov turlari `CONSTRAINT_NONE` (global xotira), `CONSTRAINT_CPUSET`, `CONSTRAINT_MEMORY_POLICY` (NUMA) va `CONSTRAINT_MEMCG` (cgroup chegarasi). Shu bitta so'z "kimning chegarasi oshdi" savoliga javob beradi.

## Chuqurroq: qurbon tanlash, tainted va SysRq

### Nega aynan shu jarayon

Kernel qurbonni "badness" bali bo'yicha tanlaydi: jarayonning RSS'i, swap'dagi sahifalari va sahifa jadvallari hajmiga `oom_score_adj` tuzatmasi qo'shiladi (`-1000` dan `+1000` gacha, to'liq sahifalar sonining ulushi sifatida). Eng katta bal o'ldiriladi. Natija ikki muhim xulosa beradi:

- Qurbon odatda xotira so'ragan jarayon emas, eng "semiz" jarayon. 200 MB so'ragan kichik servis o'rniga 8 GB RSS bilan turgan Postgres o'ldirilishi mumkin. Shuning uchun hisobotning birinchi qatoridagi nom (kim so'radi) va oxirgi qatordagi nom (kim o'ldi) bir-biridan farq qilishi normal.
- `oom_score_adj` bilan siz qarorga ta'sir qilasiz. `-1000` jarayonni OOM'dan butunlay himoya qiladi (kernel uni nomzod qilmaydi), `+1000` esa birinchi qurbon qiladi. Muhim ma'lumotlar bazasiga manfiy, kutish mumkin bo'lgan batch ishga musbat qiymat berish keng tarqalgan amaliyot.

Ikkita sysctl'ga e'tibor bering. `vm.oom_kill_allocating_task = 1` bo'lsa kernel jadvalni skanerlamasdan aynan xotira so'ragan jarayonni o'ldiradi (qaror tezroq, lekin ko'pincha noto'g'ri qurbon). `vm.panic_on_oom` esa qurbon tanlashni butunlay o'chiradi: 1 qiymati OOM global bo'lganda (`CONSTRAINT_NONE`), 2 esa har doim kernel panic qiladi. Klasterda "yomon node'ni tezda o'ldirib qayta ko'tarish" strategiyasi uchun ishlatiladi. Bu mashinada ikkalasi ham 0.

OOM killer qurbonni tanlagach, `oom_reaper` kernel oqimi uning xotirasini tezroq bo'shatishga yordam beradi, shuning uchun qurbon "o'lim jarayonida" osilib qolmaydi.

### Cgroup OOM va global OOM

Konteynerlar (Docker, Kubernetes) memory cgroup chegarasi ostida ishlaydi. Chegara oshganda kernel avval cgroup ichida reclaim qiladi, bo'lmasa shu cgroup ichidan qurbon tanlaydi. Mashinaning o'zida esa 16 GB xotira bo'sh turishi mumkin: bu `CONSTRAINT_MEMCG` hodisasi. Global OOM faqat butun tizim xotirasi tugaganda bo'ladi. Production'da eng ko'p uchraydigani ham aynan cgroup OOM (Kubernetes'ning `OOMKilled` sababi), shuning uchun hisobotda `oom_memcg=` va `limit` qatorlarini birinchi o'qing: chegara qancha edi va kim to'ldirdi.

### Tainted

Kernel "o'zini ishonchsiz deb belgilashi" mumkin. `/proc/sys/kernel/tainted` bitmaska: 0 bo'lsa toza, aks holda har bit sababni bildiradi. Eng muhimlari: bit 0 `P` (proprietary modul yuklangan, masalan NVIDIA driver), bit 7 `D` (kernel yaqinda oops yoki BUG bilan "o'ldi"), bit 9 `W` (kernel `WARNING` chiqardi), bit 12 `O` (out-of-tree modul), bit 14 `L` (soft lockup bo'lgan). Tainted bayrog'i qaytmaydi: sababni bartaraf etsangiz ham (modulni olib tashlasangiz ham) kernel reboot'gacha tainted qoladi. Oops va OOM hisobotining `CPU:` satrida `Not tainted` yoki `Tainted: P        W  O` ko'rinadi. Kernel dasturchilari tainted kernel'dan kelgan xato hisobotlarini ko'pincha e'tiborsiz qoldiradi, chunki sabab boshqa joyda bo'lishi mumkin.

### SysRq

Qotib qolgan, lekin hali javob beradigan serverda SysRq kernel'ga to'g'ridan-to'g'ri buyruq beradi: `echo LETTER > /proc/sysrq-trigger`. Foydali harflar: `w` (uninterruptible `D` holatdagi tasklar va ularning stack'i), `l` (hamma CPU backtrace), `m` (xotira ma'lumoti), `t` (hamma tasklar), `f` (OOM killer'ni chaqirish), `s` (sync), `u` (read-only remount), `b` (sync'siz darhol reboot), `c` (crash, kdump uchun). `/proc/sys/kernel/sysrq` bitmaska esa faqat klaviatura orqali chaqiruvni cheklaydi: `/proc/sysrq-trigger` ga yozish admin uchun doim ruxsat etilgan. Bu mashina kernel'i `CONFIG_MAGIC_SYSRQ` siz yig'ilgan: `/proc/sysrq-trigger` ham, `/proc/sys/kernel/sysrq` ham yo'q. Demak SysRq'ni production serverlarning kernel konfiguratsiyasida tekshirish kerak, u hamma joyda yoqilgan emas.

## Misol: haqiqiy OOM'ni o'qish

### Cgroup OOM chaqirish

Xavfsiz tajriba: 64 MiB chegarali cgroup (`l110`) yaratib, ichida 1 MiB'lik bo'laklar ajratadigan Python skripti ishga tushirdik. Mashinaning qolgan qismiga ta'sir yo'q: faqat shu cgroup ichidagi jarayon o'ldiriladi. Jarayon `exit=137` bilan tugadi, cgroup'ning `memory.oom_control` faylida `oom_kill 1` ko'rindi (`memory.failcnt` 54 edi: chegara shuncha marta oshishga urindi). Keyin cgroup o'chirildi.

Hisobotning asosiy qatorlari:

```bash
dmesg | grep -E 'invoked oom-killer|memory: usage|Tasks state|pid  \]|oom-kill:|Killed process|\[ *13773\]' | tail -7
```

```text
[ 3682.458862] python3 invoked oom-killer: gfp_mask=0xcc0(GFP_KERNEL), order=0, oom_score_adj=0
[ 3682.458998] memory: usage 65536kB, limit 65536kB, failcnt 37
[ 3682.459057] Tasks state (memory values in pages):
[ 3682.459057] [  pid  ]   uid  tgid total_vm      rss rss_anon rss_file rss_shmem pgtables_bytes swapents oom_score_adj name
[ 3682.459058] [  13773]     0 13773    24519    18313    16285     2028         0   221184        0             0 python3
[ 3682.459061] oom-kill:constraint=CONSTRAINT_MEMCG,nodemask=(null),cpuset=/,mems_allowed=0,oom_memcg=/l110,task_memcg=/l110,task=python3,pid=13773,uid=0
[ 3682.459069] Memory cgroup out of memory: Killed process 13773 (python3) total-vm:98076kB, anon-rss:65140kB, file-rss:8112kB, shmem-rss:0kB, UID:0 pgtables:216kB oom_score_adj:0
```

Yetti qator butun hodisaning mohiyati. `python3 invoked oom-killer` bilan boshlanadi. `memory: usage 65536kB, limit 65536kB`: cgroup aynan chegarasiga yetgan (64 MiB = 65536 kB), `failcnt 37` esa chegaraga necha marta urilgani. Jadvalda faqat bitta jarayon bor, chunki cgroup ichida boshqa jarayon yo'q. `oom-kill:constraint=CONSTRAINT_MEMCG` va `oom_memcg=/l110` aynan qaysi chegara oshganini aytadi. Oxirgi qator: `Memory cgroup out of memory`, chunki global emas, cgroup OOM'i.

### dmesg bayroqlari

`-x` bilan har qatorga facility va daraja qo'shiladi. Faqat bizning hodisaga tegishli qatorlarni ajratamiz:

```bash
dmesg -x | grep -E 'l110|13773'
```

```text
kern  :warn  : [ 3682.458872] CPU: 1 UID: 0 PID: 13773 Comm: python3 Not tainted 6.18.44-fc-v1782 #1 PREEMPT(none)
kern  :info  : [ 3682.459002] Memory cgroup stats for /l110:
kern  :info  : [ 3682.459058] [  13773]     0 13773    24519    18313    16285     2028         0   221184        0             0 python3
kern  :info  : [ 3682.459061] oom-kill:constraint=CONSTRAINT_MEMCG,nodemask=(null),cpuset=/,mems_allowed=0,oom_memcg=/l110,task_memcg=/l110,task=python3,pid=13773,uid=0
kern  :err   : [ 3682.459069] Memory cgroup out of memory: Killed process 13773 (python3) total-vm:98076kB, anon-rss:65140kB, file-rss:8112kB, shmem-rss:0kB, UID:0 pgtables:216kB oom_score_adj:0
```

Daraja ustuni bu hisobotning ichki ierarxiyasini ko'rsatadi: `CPU:` va sarlavha `warn`, jadval va `oom-kill:` `info`, yakuniy `Killed process` esa `err`. Shuning uchun faqat jiddiy xatolarni ko'rsatuvchi `dmesg -l err` hisobotning faqat oxirgi satrini beradi:

```bash
dmesg -l err | grep 13773
```

```text
[ 3682.459069] Memory cgroup out of memory: Killed process 13773 (python3) total-vm:98076kB, anon-rss:65140kB, file-rss:8112kB, shmem-rss:0kB, UID:0 pgtables:216kB oom_score_adj:0
```

Bu "qurbon kim" ni topish uchun eng tez usul: butun ring buffer ichida faqat jiddiy xatolar. Hodisaning to'liq tarixi kerak bo'lsa `-l warn,err` yoki `-x` ni ishlating. `-T` bilan boot'dan beri sekundlar sana-vaqtga aylanadi:

```bash
dmesg -T | grep 13773
```

```text
[Tue Dec 15 18:12:39 2026] CPU: 1 UID: 0 PID: 13773 Comm: python3 Not tainted 6.18.44-fc-v1782 #1 PREEMPT(none)
[Tue Dec 15 18:12:39 2026] [  13773]     0 13773    24519    18313    16285     2028         0   221184        0             0 python3
[Tue Dec 15 18:12:39 2026] oom-kill:constraint=CONSTRAINT_MEMCG,nodemask=(null),cpuset=/,mems_allowed=0,oom_memcg=/l110,task_memcg=/l110,task=python3,pid=13773,uid=0
[Tue Dec 15 18:12:39 2026] Memory cgroup out of memory: Killed process 13773 (python3) total-vm:98076kB, anon-rss:65140kB, file-rss:8112kB, shmem-rss:0kB, UID:0 pgtables:216kB oom_score_adj:0
```

Mashina `2026-12-15 17:11:16` da yuklangan edi (`uptime -s`), 3682 sekund qo'shilsa `18:12:38`, ya'ni `-T` ning `18:12:39` qiymatiga mos keladi (kasr soniyalar yaxlitlanadi). Resume'siz ishlayotgan mashinada bu to'g'ri, suspend qilingan mashinada esa man dmesg ogohlantirgan siljish bo'lishi mumkin.

### Laboratoriya: Tasks jadvali va Killed satri

Hisobotdagi raqamlar ikki xil birlikda: Tasks jadvali sahifalarda, `Killed process` satri kB'da. Quyidagi lab ularni parse qiladi va bir-biriga mosligini tekshiradi (sahifa 4 kB). Bu hisobot to'g'riligini tekshirishning amaliy usuli va avtomatik tahlil skripti uchun asos.

```os run
const tasksRow = "[  13773]     0 13773    24519    18313    16285     2028         0   221184        0             0 python3";
const killed = "Memory cgroup out of memory: Killed process 13773 (python3) total-vm:98076kB, anon-rss:65140kB, file-rss:8112kB, shmem-rss:0kB, UID:0 pgtables:216kB oom_score_adj:0";
const decision = "oom-kill:constraint=CONSTRAINT_MEMCG,nodemask=(null),cpuset=/,mems_allowed=0,oom_memcg=/l110,task_memcg=/l110,task=python3,pid=13773,uid=0";
const PAGE_KB = 4;

const m = tasksRow.match(/^\[\s*(\d+)\]\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(-?\d+)\s+(\S+)$/)!;
const n = m.slice(1, 12).map(Number);
const t = { pid: n[0], totalVm: n[3], rss: n[4], rssAnon: n[5], rssFile: n[6], rssShmem: n[7], pgtablesBytes: n[8] };

const kv = (s: string) => Object.fromEntries([...s.matchAll(/([a-z-]+):(\d+)kB/g)].map((x) => [x[1], Number(x[2])]));
const k = kv(killed);

const rows: [string, number, number][] = [
  ["total-vm", t.totalVm * PAGE_KB, k["total-vm"]],
  ["anon-rss", t.rssAnon * PAGE_KB, k["anon-rss"]],
  ["file-rss", t.rssFile * PAGE_KB, k["file-rss"]],
  ["shmem-rss", t.rssShmem * PAGE_KB, k["shmem-rss"]],
  ["pgtables", t.pgtablesBytes / 1024, k["pgtables"]],
];
for (const [name, fromTable, fromKilled] of rows) {
  console.log(name.padEnd(10), String(fromTable).padStart(6), "kB", String(fromKilled).padStart(6), "kB", fromTable === fromKilled ? "mos" : "FARQ");
}
console.log("rss = anon + file:", t.rss, "=", t.rssAnon + t.rssFile, "sahifa =", t.rss * PAGE_KB, "kB");
const c = decision.match(/constraint=(\w+).*oom_memcg=(\S+?),.*task=(\S+),pid=(\d+)/)!;
console.log("cheklov:", c[1], "| cgroup:", c[2], "| qurbon:", c[3], "pid", c[4], "| jadvaldagi pid bilan mos:", Number(c[4]) === t.pid);
```

```text
total-vm    98076 kB  98076 kB mos
anon-rss    65140 kB  65140 kB mos
file-rss     8112 kB   8112 kB mos
shmem-rss       0 kB      0 kB mos
pgtables      216 kB    216 kB mos
rss = anon + file: 18313 = 18313 sahifa = 73252 kB
cheklov: CONSTRAINT_MEMCG | cgroup: /l110 | qurbon: python3 pid 13773 | jadvaldagi pid bilan mos: true
```

`total-vm`, `anon-rss`, `file-rss` va `pgtables` aniq mos keladi: jadval va yakuniy satr bitta ma'lumotning ikki ko'rinishi. Shu bilan bir qatorda eslab qoling: `rss` ustuni `rss_anon + rss_file + rss_shmem` yig'indisi. Shu mantiq bilan 200 qatorli jadvaldan RSS bo'yicha eng yirik jarayonni ham topish mumkin.

### Laboratoriya: qurbon tanlash

Kutubxonadagi OOM killer modeli (`os.mm.System`) qurbonni shu "badness" qoidasi bo'yicha tanlaydi. Sozlama: 1000 sahifa RAM, `postgres` (400 sahifa, `oom_score_adj = -900`), `node-api` (300), `batch` (200) va to'rtinchi `leaky` jarayon 500 sahifa so'raydi. Ikki ssenariy: `batch` ning `oom_score_adj` 0 bo'lganda va 500 bo'lganda.

```os run
function run(batchAdj: number) {
  const sys = new os.mm.System({ ram: 1000, swap: 0 });
  const db = sys.spawn("postgres", { oomScoreAdj: -900 });
  const web = sys.spawn("node-api");
  const job = sys.spawn("batch", { oomScoreAdj: batchAdj });
  db.touch(db.mmap(400), 0, 400, { write: true });
  web.touch(web.mmap(300), 0, 300, { write: true });
  job.touch(job.mmap(200), 0, 200, { write: true });
  const leak = sys.spawn("leaky");
  leak.touch(leak.mmap(500), 0, 500, { write: true });
  return { logs: sys.logs, alive: sys.procs.filter((p) => p.alive).map((p) => p.name) };
}
for (const adj of [0, 500]) {
  const r = run(adj);
  console.log(`ssenariy: batch oom_score_adj = ${adj}`);
  console.log(r.logs.join("\n"));
  console.log("tirik:", r.alive.join(", "));
}
```

```text
ssenariy: batch oom_score_adj = 0
Out of memory: Killed process 101 (node-api) anon-rss:1200kB, file-rss:0kB, oom_score_adj:0
Out of memory: Killed process 103 (leaky) anon-rss:1600kB, file-rss:0kB, oom_score_adj:0
tirik: postgres, batch
ssenariy: batch oom_score_adj = 500
Out of memory: Killed process 102 (batch) anon-rss:800kB, file-rss:0kB, oom_score_adj:500
Out of memory: Killed process 101 (node-api) anon-rss:1200kB, file-rss:0kB, oom_score_adj:0
tirik: postgres, leaky
```

Birinchi ssenariyda xotira so'ragan `leaky` emas, `node-api` o'ldiriladi: u o'sha paytda eng katta RSS'ga ega edi, `leaky` esa hali kichik. Bu "kim so'radi" va "kim o'ldi" ning farqi. `leaky` o'sishda davom etgani uchun ikkinchi marta OOM chaqiriladi va endi u o'zi o'ldiriladi. Ikkinchi ssenariyda `batch` `oom_score_adj = 500` bilan birinchi qurbon bo'ladi (bali 200 + 500 = 700: model `oom_score_adj` ni jami sahifalar sonining mingdan bir ulushi sifatida qo'shadi, 1000 sahifada bu 500 sahifa) va `node-api` ikkinchi qurbon bo'ladi, `postgres` esa `-900` tufayli doim tirik qoladi. Model real kernel'ning oddiylashtirilgan ko'rinishi: bal formulasi, qurbon tanlash tartibi va log formati haqiqiyga o'xshash, ammo `Mem-Info`, NUMA va reclaim yo'q.

### Mashq: tainted bitlarini dekodlash

Kernel'ning `CPU:` satridagi `Tainted: P        W  O` yozuvi va `/proc/sys/kernel/tainted` raqami bir narsaning ikki ko'rinishi. `decodeTaint(n)` funksiyasini yozing: raqamni 20 belgili satr va yoqilgan harflar ro'yxatiga aylantiradi. Starter faqat birinchi 10 bitni ko'radi va o'chiq bitlar uchun bo'sh joy (hamda bit 0 uchun `G`) qo'shmaydi.

```os run
type Taint = { letters: string; flags: string[] };

const LETTERS = "PFSRMBUDAWCIOELKXTNJ";

function decodeTaint(n: number): Taint {
  let letters = "";
  const flags: string[] = [];
  // TODO: 20 bitning hammasi; o'chiq bit uchun " " (bit 0 uchun "G")
  for (let bit = 0; bit < 10; bit++) {
    if ((n >> bit) & 1) {
      letters += LETTERS[bit];
      flags.push(LETTERS[bit]);
    }
  }
  return { letters, flags };
}

console.log(decodeTaint(4609));
```

```os test
const spaces = (k: number) => " ".repeat(k);
check("n = 0: letters = G + 19 bo'sh joy, flags bo'sh", () => {
  const r = decodeTaint(0);
  return r.letters === "G" + spaces(19) && r.flags.length === 0;
});
check("4609 (bit 0, 9, 12): flags = P, W, O va letters 20 belgi", () => {
  const r = decodeTaint(4609);
  return r.flags.join("") === "PWO" && r.letters === "P" + spaces(8) + "W" + spaces(2) + "O" + spaces(7);
});
check("128 (bit 7): faqat D, bit 0 o'chiq bo'lgani uchun letters[0] = G", () => {
  const r = decodeTaint(128);
  return r.flags.join("") === "D" && r.letters[0] === "G" && r.letters[7] === "D" && r.letters.length === 20;
});
check("524288 (bit 19) = J va 16384 + 32768 = L, K (bit tartibida)", () => decodeTaint(524288).flags.join("") === "J" && decodeTaint(16384 + 32768).flags.join("") === "LK");
check("hamma 20 bit yoqiq: 20 harf PFSRMBUDAWCIOELKXTNJ", () => {
  const r = decodeTaint((1 << 20) - 1);
  return r.letters === "PFSRMBUDAWCIOELKXTNJ" && r.flags.length === 20;
});
check("19-bitdan yuqori bitlar tashlab yuboriladi", () => {
  const r = decodeTaint(1 << 20);
  return r.flags.length === 0 && r.letters === "G" + spaces(19);
});
```

Starter faqat 10 bit bilan cheklangan, shuning uchun 12, 14 va 19-bitlar yo'qoladi, `letters` esa bo'sh joylarsiz qisqa chiqadi. Tuzatish: tsiklni `LETTERS.length` gacha yuriting, o'chiq bitga `" "` (0-bitga `"G"`) qo'shing.

## Qachon qo'llamaslik kerak

- **Doimiy monitoring uchun `dmesg` ni so'rab turmang.** Ring buffer aylanadi, `-T` vaqti noaniq, xabarlar strukturasiz matn. Uzluksiz kuzatuv uchun `journalctl -k -f` yoki log agent (Vector, Fluent Bit) ishlating, OOM sonini esa metrikadan oling: cgroup'ning `memory.events` dagi `oom_kill` hisoblagichi (cgroup v2), `memory.oom_control` (v1) yoki butun tizim uchun `/proc/vmstat` dagi `oom_kill` hisoblagichi.
- **`dmesg` ni xavfsizlik chegarasini buzish uchun ochmang.** Oddiy foydalanuvchiga `dmesg_restrict=0` berish kernel manzillari va qurilma tafsilotlarini oshkor qiladi. Ilova jamoasiga log kerak bo'lsa, `journalctl` orqali filtrlangan oqimni bering.
- **`panic_on_oom` ni bir serverli tizimda qo'ymang.** U kernel'ni to'xtatadi: faqat avtomatik qayta ko'tarish (`kernel.panic` bilan reboot) va tezkor failover bor klasterda ma'noli.
- **`oom_score_adj = -1000` ni ommaviy qilmang.** Hamma jarayon himoyalansa, kernel o'ldiradigan hech narsa topmaydi va tizim panic'ga boradi. Himoya faqat haqiqatan muhim bitta-ikkita jarayonga.
- **Tainted bayrog'iga haddan tashqari ishonmang.** `W` (warning) ko'pincha zararsiz, `P` va `O` esa sizning drayveringiz tufayli. Ular xatoning sababi emas, "buni inobatga ol" belgisi.
- **SysRq'ni production'ga ochiq qoldirmang.** `/proc/sys/kernel/sysrq = 1` klaviatura orqali kirgan hamma narsaga reboot va crash huquqini beradi. Jismoniy kirish bor mashinalarda bitmaska (masalan `176`) bilan cheklang.

## Production'da

- **Loglarni saqlang.** Ring buffer reboot'da yo'qoladi. systemd'li serverda `journald` ni `Storage=persistent` qiling va `journalctl -k -b -1` bilan oldingi yuklanishning kernel xabarlarini o'qing: OOM'dan keyin reboot bo'lgan bo'lsa ham hisobot saqlanadi. Markaziy log tizimiga kernel oqimini ham yuboring.
- **OOM'ni signal sifatida kuzating.** Alert uchun `Killed process` ni logdan qidirmang: cgroup hisoblagichlari va `/proc/vmstat` dagi `oom_kill` ishonchliroq. Kubernetes'da pod'ning `lastState.terminated.reason: OOMKilled` va exit code 137 o'sha hodisaning belgisi. Docker'da `docker inspect` dagi `State.OOMKilled`.
- **Chegara va heap'ni moslang.** Node.js'da V8 heap chegarasi (`--max-old-space-size`) konteyner chegarasidan past bo'lishi kerak: Buffer'lar, native xotira va thread stack'lari heap'dan tashqarida (`external`, `arrayBuffers`), ular ham cgroup limitiga kiradi. Heap chegarasi 512 MB bo'lib, konteyner 512 MB bo'lsa, birinchi yirik Buffer OOM beradi (112-dars shu holatni tahlil qiladi).
- **Jadvalni o'qing, birinchi qatorni emas.** `invoked oom-killer` qatori faqat xotira so'ragan jarayonni beradi. Haqiqiy javob `Tasks state` jadvalida (kim eng katta RSS bilan turibdi) va yakuniy `Killed process` qatorida. Jadvalda kutilmagan yirik jarayon (log agent, `tmpfs` bilan to'lgan `shmem`) topilsa, muammo sizning servisingizda emas.
- **Kernel xabarlarini avval qidiring, keyin farazlang.** Disk xatosi (`I/O error`, `EXT4-fs error`), tarmoq (`nf_conntrack: table full, dropping packet`), soft lockup (`BUG: soft lockup`) va OOM: bularning hammasi ilova uchun "tasodifiy sekinlik" yoki "jim o'lim" ko'rinishida chiqadi, sababi esa faqat `dmesg` da.
- **Kernel panic'dan keyin ma'lumot yig'ing.** Kritik serverlarda `kdump` va `kernel.panic` ni sozlang, `crash` yordamchisi bilan panic'ning to'liq dump'ini tahlil qiling. SysRq `c` shu mexanizmni qasddan ishga tushiradi.
- **Qotib qolgan mashinada tartib.** SSH javob bersa: `echo w > /proc/sysrq-trigger` (D holatdagi tasklar), `echo l` (CPU backtrace), `echo m` (xotira), keyin `dmesg | tail -200`. Reboot qilishdan oldin shu ma'lumot yig'ilsa, sababni keyin topish mumkin; reboot'dan keyin u yo'qoladi.

## Xulosa

- Ilova SIGKILL (exit 137) dan keyin hech narsa yoza olmaydi: o'ldirgan kim ekanini faqat kernel loglari (`dmesg`, `journalctl -k`) aytadi.
- `dmesg` printk ring buffer'ini o'qiydi: bufer aylana (bu yerda 128 KiB), reboot'da yo'qoladi, vaqti boot'dan beri sekund (`-T` suspend'dan keyin noaniq), `-x` va `-l` daraja bilan filtrlash imkonini beradi.
- Log darajalari 0 (emerg) dan 7 (debug) gacha. `kernel.printk` faqat konsolni filtrlaydi, ring buffer hamma narsani saqlaydi; `dmesg_restrict=1` bo'lsa o'qish uchun `CAP_SYSLOG` kerak.
- OOM hisoboti: kim so'radi (`invoked oom-killer`), qaysi chegara (`constraint=` va `oom_memcg=`), jadval (sahifalarda), kim o'ldi (`Killed process`, kB'da). Qurbon so'ragan jarayon emas, eng yuqori bal (RSS + swap + sahifa jadvallari + `oom_score_adj`) egasi.
- `Tainted` bitmaska: 4609 = `P` + `W` + `O`; tainted holat reboot'gacha qaytmaydi va xato hisobotlarining ishonchliligiga ta'sir qiladi.
- SysRq (`/proc/sysrq-trigger`) qotib qolgan tizimdan ma'lumot oladi (`w`, `l`, `m`, `t`), lekin `CONFIG_MAGIC_SYSRQ` ga bog'liq: bu mashinada u yo'q.
- Kernel loglarini diskka saqlang, OOM'ni metrikadan kuzating, `oom_score_adj` bilan muhim jarayonlarni himoyalang va Node.js heap chegarasini konteyner chegarasidan pastroq qo'ying.
