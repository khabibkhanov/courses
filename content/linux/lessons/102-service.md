---
n: 102
slug: service
title: "Service yozish: restart, limitlar va sandboxing"
summary: "Node.js servisi uchun production darajasidagi service unit: Type= tanlovi, Restart= siyosati va jarayon qanday sabab bilan tugashiga bog'liqligi, StartLimit crash loop'ni qanday to'xtatishi (systemd manba kodidagi algoritm bilan), SIGTERM va TimeoutStopSec, LimitNOFILE va cgroup resurs direktivalari. Sandboxing: NoNewPrivileges, ProtectSystem, PrivateTmp va boshqalar kernel darajasida nima qilishi shu mashinada qo'lda takrorlanadi, systemd-analyze security bilan unit'ning exposure bahosi o'lchanadi. Laboratoriyada Restart jadvali, crash loop va direktivadan cgroup qiymatiga o'tkazish."
duration: 60
sources:
  - id: man-systemd-service
    note: "Type=, ExecStart=, Restart= (jadval: chiqish sabablari), RestartSec=, TimeoutStopSec=, Default Dependencies"
  - id: man-systemd-exec
    note: "User=/DynamicUser=, LimitNOFILE=, NoNewPrivileges=, ProtectSystem=, PrivateTmp=, ReadWritePaths=, StateDirectory="
  - id: man-systemd-resource-control
    note: "MemoryMax=, MemoryHigh=, CPUQuota=, CPUQuotaPeriodSec=, TasksMax=, CPUWeight= va ular boshqaradigan cgroup fayllari"
  - id: man-systemd-analyze
    note: "security (--offline), verify"
quiz:
  - q: "Node.js servisi `Restart=on-failure` bilan yozilgan. Kimdir `kill -TERM <pid>` yubordi va jarayon tugadi. systemd nima qiladi?"
    options:
      - "Qayta ishga tushiradi: jarayon signal olib tugagani uchun bu failure sanaladi"
      - "Tushirmaydi: SIGTERM toza chiqish sanaladi, `on-failure` esa bunday holda ishlamaydi"
      - "Tushirmaydi: `kill` systemd'ni chetlab o'tgani uchun u tugaganini sezmaydi"
      - "`StartLimitBurst` tugaguncha qayta tushiradi, chunki stop systemd'dan kelmagan"
    answer: 1
    explain: "Toza chiqishga 0 exit kodi, SIGHUP, SIGINT, SIGTERM, SIGPIPE signallari (`oneshot` dan tashqari) va `SuccessExitStatus=` kiradi. `on-failure` faqat noto'g'ri chiqish kodi, boshqa signal, timeout va watchdog'da ishlaydi. Shuning uchun OOM killer'ning SIGKILL'i qayta ishga tushiriladi, SIGTERM esa yo'q. Hamma narsada qayta ishga tushirish kerak bo'lsa `Restart=always`."
  - q: "Servisda `Restart=always`, `RestartSec` yozilmagan. Kod startda portni band deb `EADDRINUSE` bilan 50 ms da yiqiladi. 1 soniyadan keyin `systemctl status` nima ko'rsatadi?"
    options:
      - "`active (running)`: systemd cheksiz urinadi"
      - "`activating (auto-restart)` va 1 soniyada o'nlab qayta urinish"
      - "`failed`: start limit tugadi, systemd boshqa urinmaydi"
      - "`inactive`: `Restart=always` start paytidagi xatoda ishlamaydi"
    answer: 2
    explain: "Default `RestartSec=100ms`, `StartLimitIntervalSec=10s`, `StartLimitBurst=5`: oltinchi start oynada 5 martadan oshadi va systemd uni rad etadi. Servis `failed` holatida qoladi va `systemctl reset-failed` yoki interval o'tgach qo'lda start kerak. Cheksiz urinish haqidagi javoblar (`active (running)` yoki soniyasiga o'nlab `activating (auto-restart)`) rate limiting'ni hisobga olmaydi. `always` start xatosiga ham ishlaydi, shuning uchun `inactive` degan javob ham noto'g'ri."
  - q: "Servis `LimitNOFILE=65536` bilan, lekin `MemoryMax=512M` ham bor. Tegishli sozlamalar qaysi mexanizmga aylanadi?"
    options:
      - "Ikkalasi ham cgroup fayli bo'lib, butun unit uchun jami hisoblanadi"
      - "`LimitNOFILE` cgroup'ning `pids.max` iga, `MemoryMax` esa setrlimit'ga"
      - "Ikkalasi ham `setrlimit()` bilan har bir jarayonga alohida qo'yiladi"
      - "`LimitNOFILE` `setrlimit()` ga, `MemoryMax` cgroup `memory.max` ga"
    answer: 3
    explain: "`LimitXXX=` jarayon resurs limitlari (`setrlimit`, 26-dars), har jarayon uchun alohida. `MemoryMax=`, `CPUQuota=`, `TasksMax=` cgroup fayllari (`memory.max`, `cpu.max`, `pids.max`), butun unit uchun jami. `pids.max` `TasksMax=` ga tegishli, `LimitNOFILE` ga emas."
  - q: "Servisda `ProtectSystem=strict` bor, lekin ilova `/var/lib/telemetry` ga yoza olmay `EROFS` oladi. Qaysi tuzatish to'g'ri?"
    options:
      - "`ProtectSystem=no` qilib, fayl tizimini servis uchun yana to'liq yozishga ochish"
      - "`ReadWritePaths=` yoki `StateDirectory=telemetry` qo'shib, shu yo'lni ochish"
      - "Servisni `User=root` bilan ishga tushirib, faqat o'qish cheklovini chetlab o'tish"
      - "`PrivateTmp=no` qilib, `/var` ostidagi vaqtinchalik kataloglarni yozishga ochish"
    answer: 1
    explain: "`strict` butun fayl tizimini faqat o'qish uchun qiladi (`/dev`, `/proc`, `/sys` dan tashqari), yozish kerak bo'lgan yo'llar ro'yxatga qo'shiladi. `StateDirectory=` katalogni yaratadi, egasini beradi va yozish ruxsatini ham o'zi ochadi. Sandbox'ni butunlay o'chirish yoki root berish muammoni hal qilmaydi, balki himoyani yo'qotadi. `PrivateTmp` `/tmp` ga tegishli, `/var/lib` ga emas."
  - q: "Deploy paytida `systemctl restart api` har safar 90 soniya osilib turadi, keyin servis SIGKILL bilan o'ladi. Node.js'da SIGTERM handler bor va u `server.close()` ni chaqiradi. Nima bo'layotgan bo'lishi mumkin va nima qilish kerak?"
    options:
      - "systemd SIGTERM yubormaydi: `server.close()` qo'shilgani bilan darhol SIGKILL"
      - "systemd Node'ning SIGTERM'ini yo'qotadi: `KillSignal=SIGINT` qo'yish yetarli"
      - "`server.close()` keep-alive'larni kutib qolgan: idle'larni yopib, muddat qo'yish"
      - "systemd juda uzoq kutyapti: `TimeoutStopSec=0` qo'yib, kutishni o'chirish kerak"
    answer: 2
    explain: "Default `TimeoutStopSec` 90 soniya, shundan keyin SIGKILL keladi. Servis shuncha vaqt tirik bo'lsa, handler tugamayapti: Node.js'da `server.close()` hali ochiq (keep-alive) ulanishlar bor ekan callback qaytarmaydi. To'g'ri yo'l 59-darsdagidek: yangi ulanishni to'xtatish, idle ulanishlarni yopish, ishlayotgan so'rovlarga chegarali vaqt berish. systemd SIGTERM'ni yuboradi va Node.js uni ushlaydi, `KillSignal` bilan aloqasi yo'q. `TimeoutStopSec=0` systemd manba kodida `infinity` ga aylanadi: kutish chegarasi o'chadi, systemd cheksiz kutadi va SIGKILL yubormaydi, ya'ni osilib qolish yomonlashadi."
  - q: "`systemd-analyze security` bare unit uchun 9.4 UNSAFE, `DynamicUser`, `ProtectSystem=strict` va boshqalar qo'shilgandan keyin 1.3 OK ko'rsatdi. Bu raqam nimani anglatadi?"
    options:
      - "Servis hujumdan himoyalangani va kodda zaiflik topilmagani kafolatlanadi"
      - "Servisga qo'yilgan himoyalar CPU'ga 1.3 foiz qo'shimcha yuk berayotgani o'lchandi"
      - "systemd ishlab turgan servisga sinov hujumi qilib, 9 tadan 1 tasi o'tganini aytdi"
      - "Unit sozlamalari bo'yicha hujum yuzasi bahosi, kod zaifligini ko'rmaydi"
    answer: 3
    explain: "`security` unit konfiguratsiyasini statik tahlil qiladi: har yoqilmagan himoya uchun og'irlik qo'shadi. U ilova kodidagi zaiflikni ko'rmaydi va 1.3 'xavfsiz' degani emas, faqat servisga kernel tomonidan juda kam imkoniyat berilgani. CPU yoki real hujum testi bilan aloqasi yo'q."
  - q: "Servis `User=nobody` bilan yozilgan, `systemd-analyze` 'Special user nobody configured, this is not safe!' dedi. Nega va nima qilish kerak?"
    options:
      - "`nobody` ko'p servisga umumiy: `DynamicUser=yes` yoki alohida foydalanuvchi kerak"
      - "`nobody` aslida root huquqiga ega: uni `User=root` kabi xavfli deb sanash kerak bo'ladi"
      - "`nobody` tizimda mavjud emas: servisdan oldin uni `useradd` bilan yaratish kerak"
      - "`nobody` faqat grafik sessiyalar uchun: o'rniga `Group=nogroup` yozish kerak"
    answer: 0
    explain: "UID 65534 ko'p servis ishlatadigan umumiy identifikator; bitta servis buzilsa, boshqa `nobody` servislarning fayllari va jarayonlari ochiladi. `DynamicUser=yes` har unit uchun vaqtinchalik UID ajratadi, doimiy ma'lumot uchun `StateDirectory=` bilan. Root huquqi `nobody` da yo'q, u mavjud va grafik sessiyaga aloqasi yo'q."
task:
  title: "Direktivadan cgroup qiymatiga"
  prompt: |
    `cgroupFiles(unit)` funksiyasini to'ldiring. U servis unit matnini oladi (`Kalit=qiymat` qatorlari) va cgroup v2 fayl nomlaridan qiymatlarga xarita qaytaradi. Faqat berilgan direktivalar uchun yozuv bo'ladi.

    1. `MemoryMax=` -> `memory.max`, `MemoryHigh=` -> `memory.high`. Qiymat bayt (`K`, `M`, `G`, `T` qo'shimchalari, asos 1024) yoki `infinity` (`max` bo'ladi).
    2. `CPUQuota=<foiz>%` -> `cpu.max`, format `"<kvota> <period>"`, ikkalasi mikrosekundda. Period `CPUQuotaPeriodSec=` dan (`ms` yoki `s` birligi), yo'q bo'lsa 100 ms. Kvota = foiz / 100 * period.
    3. `TasksMax=` -> `pids.max` (`infinity` bo'lsa `max`), `CPUWeight=` -> `cpu.weight`.
    4. Boshqa direktivalar (masalan `LimitNOFILE=`) cgroup fayliga aylanmaydi va natijaga kirmaydi.

    Starter faqat `MemoryMax` ni bayt sifatida o'qiydi.
  lang: ts
  starter: |
    // [Service] bo'limidagi resurs direktivalarini cgroup v2 fayl qiymatlariga aylantiring.
    // Hujjat (systemd.resource-control): MemoryMax -> memory.max, MemoryHigh -> memory.high,
    // CPUQuota -> cpu.max ("<quota> <period>", mikrosekund, period default 100ms), TasksMax -> pids.max,
    // CPUWeight -> cpu.weight. "infinity" cgroup'da "max" bo'ladi.
    function bytes(v: string): string {
      // TODO: K, M, G, T qo'shimchalari (asos 1024) va "infinity" ni qo'llab-quvvatlang.
      return String(Number(v));
    }

    function cgroupFiles(unit: string): Record<string, string> {
      const kv: Record<string, string> = {};
      for (const line of unit.split("\n")) {
        const m = line.match(/^([A-Za-z]+)=(.*)$/);
        if (m) kv[m[1]] = m[2].trim();
      }
      const out: Record<string, string> = {};
      if (kv.MemoryMax) out["memory.max"] = bytes(kv.MemoryMax);
      // TODO: MemoryHigh, CPUQuota (+ CPUQuotaPeriodSec), TasksMax, CPUWeight
      return out;
    }

    const unit = "[Service]\nMemoryMax=512M\nCPUQuota=150%\nTasksMax=200\nLimitNOFILE=65536";
    console.log(cgroupFiles(unit));
  solution: |
    // [Service] bo'limidagi resurs direktivalarini cgroup v2 fayl qiymatlariga aylantiring.
    // Hujjat (systemd.resource-control): MemoryMax -> memory.max, MemoryHigh -> memory.high,
    // CPUQuota -> cpu.max ("<quota> <period>", mikrosekund, period default 100ms), TasksMax -> pids.max,
    // CPUWeight -> cpu.weight. "infinity" cgroup'da "max" bo'ladi.
    function bytes(v: string): string {
      if (v === "infinity") return "max";
      const m = v.match(/^(\d+)([KMGT]?)$/);
      if (!m) return v;
      const mult: Record<string, number> = { "": 1, K: 1024, M: 1024 ** 2, G: 1024 ** 3, T: 1024 ** 4 };
      return String(Number(m[1]) * mult[m[2]]);
    }

    function periodUs(v: string | undefined): number {
      if (!v) return 100000;
      const m = v.match(/^(\d+(?:\.\d+)?)(ms|s)?$/);
      if (!m) return 100000;
      return Math.round(Number(m[1]) * (m[2] === "ms" ? 1000 : 1000000));
    }

    function cgroupFiles(unit: string): Record<string, string> {
      const kv: Record<string, string> = {};
      for (const line of unit.split("\n")) {
        const m = line.match(/^([A-Za-z]+)=(.*)$/);
        if (m) kv[m[1]] = m[2].trim();
      }
      const out: Record<string, string> = {};
      if (kv.MemoryMax) out["memory.max"] = bytes(kv.MemoryMax);
      if (kv.MemoryHigh) out["memory.high"] = bytes(kv.MemoryHigh);
      if (kv.CPUQuota) {
        const period = periodUs(kv.CPUQuotaPeriodSec);
        const pct = Number(kv.CPUQuota.replace("%", ""));
        out["cpu.max"] = `${Math.round((pct / 100) * period)} ${period}`;
      }
      if (kv.TasksMax) out["pids.max"] = kv.TasksMax === "infinity" ? "max" : kv.TasksMax;
      if (kv.CPUWeight) out["cpu.weight"] = kv.CPUWeight;
      return out;
    }

    const unit = "[Service]\nMemoryMax=512M\nCPUQuota=150%\nTasksMax=200\nLimitNOFILE=65536";
    console.log(cgroupFiles(unit));
  solutionNotes: |
    - `LimitNOFILE=` kabi `Limit...=` direktivalari `setrlimit()` bilan jarayonga qo'yiladi, cgroup faylida iz qoldirmaydi: shu sabab ular natijada yo'q.
    - `cpu.max` ikki maydon: kvota va period. 150% va 100 ms period uchun `150000 100000`: bir period ichida 1.5 yadro vaqti. Period o'zgarsa (`10ms`) kvota ham mikrosekundda proporsional o'zgaradi.
    - `infinity` cgroup'da `max` deb yoziladi, shuning uchun qiymat o'zgartirilmasdan o'tkazilmaydi.
    - Foizli xotira qiymatlari (RAM'ga nisbatan) bu mashqda yo'q: ular tizim xotirasini bilishni talab qiladi.
  checklist:
    - "Xotira qiymatlari `K/M/G/T` bo'yicha 1024 asosida bayt bo'ladi"
    - "`infinity` `memory.max`, `memory.high` va `pids.max` da `max` ga aylanadi"
    - "`cpu.max` kvota va period mikrosekundda, period default 100 ms"
    - "Direktiva yo'q bo'lsa natijada kalit ham yo'q; `Limit...=` e'tiborga olinmaydi"
---

## Muammo

Node.js API servisi `systemd` ostida ishlaydi va unit fayl bor: `ExecStart=/usr/bin/node server.js`, boshqa hech narsa yo'q. Bir necha oy yaxshi ishladi, keyin quyidagilar bo'ldi.

Birinchi voqea: yangi versiya startda `EADDRINUSE` bilan yiqiladigan bo'lib chiqdi. `Restart=always` bor edi, systemd uni soniyada o'n marta qayta ishga tushirdi, bir necha soniyadan keyin esa jim qoldi va `systemctl status` da `failed`. Hech kim qayta ishga tushirmadi, servis tunda o'chiq turdi. Ikkinchi voqea: yuk oshganda servis `EMFILE: too many open files` bilan yiqildi, chunki default limit past edi (26-dars). Uchinchisi: deploy paytida `systemctl restart` ba'zan 90 soniya osilib turdi va GPS trekerlardan kelayotgan yarim yozilgan so'rovlar uzildi. To'rtinchisi: servis root sifatida ishlayotgan edi va npm zanjiridagi bitta zararli paket `/etc` va boshqa servis ma'lumotlarini o'qiy oldi.

Bularning hammasi unit faylda hal qilinadi: qayta ishga tushirish siyosati, rate limit, resurs limitlari, to'xtatish tartibi va sandbox. Bu darsda har birini mexanizm darajasida ko'ramiz va ularni ushbu mashinada o'lchaymiz. Unit fayllarning o'zi va dependency'lar 101-darsda edi.

## Asosiy g'oya

### Servis unit'ining tuzilishi

Servis faylining [Service] bo'limi systemd jarayonni qanday boshlashi, kuzatishi va to'xtatishini tavsiflaydi. Production Node.js servisi uchun to'liq namuna (bu mashinada `systemd-analyze verify` bilan tekshirilgan, faqat `nobody` haqida ogohlantirish berdi):

```ini
[Unit]
Description=Telemetry API
After=network-online.target
Wants=network-online.target
StartLimitIntervalSec=60
StartLimitBurst=4

[Service]
Type=exec
User=nobody
ExecStart=/opt/node22/bin/node /srv/api/server.js
Restart=on-failure
RestartSec=2
TimeoutStopSec=20
LimitNOFILE=65536
MemoryMax=512M
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
ReadWritePaths=/var/lib/l102-api
StateDirectory=l102-api

[Install]
WantedBy=multi-user.target
```

**Type=** servis "boshlangan" qachon hisoblanishini belgilaydi, va bu 101-darsdagi `After=` bilan to'g'ridan-to'g'ri bog'liq. `simple` (default) jarayon `fork()` qilingach darhol boshlangan hisoblanadi, hatto binar hali ishga tushmagan bo'lsa ham: systemd.service hujjatiga ko'ra bu holda `systemctl start` mavjud bo'lmagan binar uchun ham muvaffaqiyat qaytaradi. Hujjat `exec` ni afzal ko'radi: u `execve()` muvaffaqiyatli bo'lgandan keyin boshlangan deb hisoblaydi, ya'ni noto'g'ri yo'l yoki ruxsat xatosi darhol ko'rinadi. `notify` jarayon `sd_notify` orqali tayyor ekanini aytguncha kutadi, `oneshot` bitta ish bajarib tugaydigan vazifalar uchun, `forking` eski daemon'lar uchun. Node.js servisi uchun `exec` yaxshi default.

### Restart: sabab bo'yicha siyosat

`Restart=` jarayon qanday tugaganiga qarab qaror qiladi. systemd.service hujjatidagi jadval beshta sabab va yettita siyosatni bog'laydi. Siyosatlar: `no` (default), `on-success`, `on-failure`, `on-abnormal`, `on-abort`, `on-watchdog`, `always`. Hujjat uzoq ishlaydigan servislar uchun `on-failure` ni tavsiya qiladi. Muhim nozik joylar: SIGTERM, SIGHUP, SIGINT va SIGPIPE (`oneshot` dan tashqari) "toza chiqish" hisoblanadi, ya'ni `on-failure` ularda qayta ishga tushirmaydi; OOM killer'ning SIGKILL'i esa "toza bo'lmagan signal", `on-failure` uni qayta ishga tushiradi. `systemctl stop` bilan to'xtatilgan servis hech qaysi siyosatda qayta ishga tushmaydi.

Qayta ishga tushirishdan oldin `RestartSec=` kutiladi (default 100 ms). Bu juda qisqa: tez yiqiladigan servis soniyasiga o'nlab marta urinadi. Shuning uchun hamma unit uchun `RestartSec=` ni 1-5 soniya qilish yaxshi odat.

### Start limit: crash loop'ni to'xtatish

Qayta ishga tushirish `StartLimitIntervalSec=` va `StartLimitBurst=` bilan cheklanadi (default 10 soniyada 5 ta, systemd-system.conf hujjati). Burst'dan ko'p start qilingan unit keyingi urinishlarda rad etiladi va `failed` holatida qoladi, `Restart=` mantig'i endi urinmaydi; faqat interval o'tgach qo'lda yoki timer/socket orqali qayta start qilish mumkin, `systemctl reset-failed` hisoblagichni nolga tushiradi. Bu mexanizm cheksiz crash loop'dan CPU va log'ni himoya qiladi, lekin servis tunda o'chiq qolishi mumkin ekanini ham unutmang: `RestartSec` va limitni birga o'ylash kerak.

```mermaid
stateDiagram-v2
    [*] --> activating
    activating --> active: "start muvaffaqiyatli"
    active --> failed: "jarayon yiqildi"
    failed --> activating: "Restart= mos va RestartSec o'tdi"
    failed --> failed: "start limit: urinish rad etildi"
    active --> inactive: "systemctl stop"
```

### To'xtatish: SIGTERM, kutish, SIGKILL

`systemctl stop` va `restart` aniq tartibda ishlaydi: avval `ExecStop=` (bor bo'lsa), keyin `KillSignal=` (default SIGTERM) butun cgroup'ga (`KillMode=control-group` default), `TimeoutStopSec=` kutadi (default 90 soniya, `DefaultTimeoutStopSec`) va hali tirik qolganlarga SIGKILL yuboradi (systemd.kill hujjati). Node.js ilovasi SIGTERM'ni ushlab, yangi ulanishni to'xtatishi, ishlayotgan so'rovlarni tugatishi va chiqishi kerak (59-dars); `TimeoutStopSec` esa handler'ning chegarasidan katta bo'lishi kerak. 90 soniya kutadigan deploy bu handler hech qachon tugamayotganining belgisi, SIGKILL uni uzadi.

## Chuqurroq: limitlar, cgroup va sandbox mexanizmlari

### Ikki xil limit

Unit fayldagi limitlar ikki turli mexanizmga o'tadi va ularni adashtirmaslik kerak.

`LimitNOFILE=`, `LimitNPROC=`, `LimitMEMLOCK=` va boshqa `Limit...=` direktivalari jarayon resurs limitlari: systemd ularni `setrlimit()` bilan har jarayonga qo'yadi (26-dars). Default `LimitNOFILE` systemd-system.conf hujjatiga ko'ra `1024:524288` (soft va hard): Node.js uchun soft limit 1024 yuqori trafikli servisda tez tugaydi, `LimitNOFILE=65536` esa soft va hard ikkalasini bir xil qo'yadi. Bu mashinada soft limit 20000 (boshqa sozlangan), shuning uchun kerakli qiymatni har serverda tekshiring.

`MemoryMax=`, `MemoryHigh=`, `CPUQuota=`, `TasksMax=`, `CPUWeight=` esa cgroup resurs direktivalari (systemd.resource-control): ular unit'ning cgroup'ida butun guruh uchun jami limit bo'lib yoziladi va mos fayllarni boshqaradi: `memory.max`, `memory.high`, `cpu.max`, `pids.max`, `cpu.weight` (95-96-darslar). Hujjat `MemoryHigh=` ni asosiy boshqaruv, `MemoryMax=` ni "oxirgi himoya chizig'i" deb ataydi: high'dan oshganda jarayonlar sekinlashtiriladi, max'dan oshganda unit ichida OOM killer ishga tushadi (48 va 96-darslar). `TasksMax=` default'i `DefaultTasksMax` bo'yicha `kernel.pid_max` va boshqa chegaralarning kichigining 15%: pid_max 32768 bo'lgan tizimda 4915 (hujjatdagi misol; bu mashinada `kernel.pid_max` aynan 32768). Ko'p child process yoki thread ochadigan servis (masalan `worker_threads`) shu chegaraga yetishi mumkin.

### Sandbox: systemd aslida nima qiladi

Sandbox direktivalari sehr emas: ular oddiy kernel mexanizmlarini avtomatlashtiradi. Jarayon `execve()` dan oldin systemd uni tayyorlaydi:

- `NoNewPrivileges=yes` - `prctl(PR_SET_NO_NEW_PRIVS)`: `execve()` setuid bitlari va file capability'lar orqali yangi huquq bera olmaydi (84, 86-darslar).
- `ProtectSystem=strict` va `ProtectHome=yes` - jarayon uchun alohida mount namespace (92-93-darslar) va undagi fayl tizimlarini faqat o'qiladigan qilib qayta bog'lash (bind mount, `ro`).
- `PrivateTmp=yes` - alohida `/tmp` va `/var/tmp`, boshqa servislarning vaqtinchalik fayllari ko'rinmaydi.
- `User=`/`DynamicUser=yes` - root emas; dynamic user har ishga tushirishda vaqtincha UID oladi va `/etc/passwd` ga yozilmaydi.
- `CapabilityBoundingSet=` - capability to'plamini cheklash (86-dars). `SystemCallFilter=` - seccomp bilan syscall filtri (90-dars). `RestrictAddressFamilies=`, `RestrictNamespaces=` va boshqalar ham shu yo'nalishda.

Hujjat `ProtectSystem=` ni uzoq ishlaydigan hamma servislar uchun tavsiya qiladi. Bu direktivalar faqat servis jarayonlariga ta'sir qiladi: hujjat `NoNewPrivileges=` haqida `at`, `crontab` yoki IPC orqali ishga tushirilgan jarayonlarga ta'sir qilmasligini alohida aytadi.

## Misol: Restart jadvali, crash loop va resurs direktivalari

### Restart jadvali

systemd.service hujjatidagi jadvalni kodga ko'chiramiz va Node.js'da uchraydigan to'rtta holat uchun tekshiramiz. Toza chiqish ta'rifi: 0 kodi yoki SIGHUP/SIGINT/SIGTERM/SIGPIPE.

```os run
type Cause = "clean" | "exit-code" | "signal" | "timeout" | "watchdog";
const all: Cause[] = ["clean", "exit-code", "signal", "timeout", "watchdog"];
const policies: Record<string, Cause[]> = {
  no: [],
  always: all,
  "on-success": ["clean"],
  "on-failure": ["exit-code", "signal", "timeout", "watchdog"],
  "on-abnormal": ["signal", "timeout", "watchdog"],
  "on-abort": ["signal"],
  "on-watchdog": ["watchdog"],
};
os.table(all.map((c) => {
  const row: Record<string, string> = { sabab: c };
  for (const [p, causes] of Object.entries(policies)) row[p] = causes.includes(c) ? "X" : "-";
  return row;
}));

// Node.js jarayoni qanday tugasa, qaysi sabab hisoblanadi
const clean = new Set(["SIGHUP", "SIGINT", "SIGTERM", "SIGPIPE"]);
const cause = (e: { code?: number; sig?: string }): Cause =>
  e.sig ? (clean.has(e.sig) ? "clean" : "signal") : e.code === 0 ? "clean" : "exit-code";
const events = [
  { nom: "process.exit(0)", e: { code: 0 } },
  { nom: "uncaughtException (kod 1)", e: { code: 1 } },
  { nom: "kill -TERM", e: { sig: "SIGTERM" } },
  { nom: "OOM killer (SIGKILL)", e: { sig: "SIGKILL" } },
  { nom: "segfault (SIGSEGV)", e: { sig: "SIGSEGV" } },
];
os.table(events.map((x) => {
  const c = cause(x.e);
  return { holat: x.nom, sabab: c, "on-failure": policies["on-failure"].includes(c) ? "qayta" : "yo'q", always: policies.always.includes(c) ? "qayta" : "yo'q" };
}));
```

```text
 sabab     | no | always | on-success | on-failure | on-abnormal | on-abort | on-watchdog
-----------+----+--------+------------+------------+-------------+----------+-------------
 clean     | -  | X      | X          | -          | -           | -        | -
 exit-code | -  | X      | -          | X          | -           | -        | -
 signal    | -  | X      | -          | X          | X           | X        | -
 timeout   | -  | X      | -          | X          | X           | -        | -
 watchdog  | -  | X      | -          | X          | X           | -        | X
 holat                     | sabab     | on-failure | always
---------------------------+-----------+------------+--------
 process.exit(0)           | clean     | yo'q       | qayta
 uncaughtException (kod 1) | exit-code | qayta      | qayta
 kill -TERM                | clean     | yo'q       | qayta
 OOM killer (SIGKILL)      | signal    | qayta      | qayta
 segfault (SIGSEGV)        | signal    | qayta      | qayta
```

Birinchi jadval hujjatdagi jadval: faqat `always` hamma sababda ishlaydi, `on-failure` toza chiqishda ishlamaydi. Ikkinchi jadval amaliy xulosa: `process.exit(0)` bilan ataylab tugagan servis `on-failure` da qayta ishga tushmaydi (shuning uchun cron-uslubidagi servislar uchun qulay), `uncaughtException`, OOM va segfault qayta ishga tushadi, `kill -TERM` esa yo'q: SIGTERM toza chiqish hisoblanadi, ya'ni tashqaridan oddiy to'xtatish yiqilish deb sanalmaydi. `always` esa hammasini qayta ishga tushiradi, faqat `systemctl stop` bundan mustasno.

### Crash loop va start limit

Endi start limit'ni o'zi. systemd manba kodida (`src/basic/ratelimit.c`, v255, bu mashinadagi versiya) algoritm sodda: birinchi start oyna boshlaydi; keyingi start oynaning `interval` muddatidan oshib ketgan bo'lsa yangi oyna ochiladi va hisoblagich 1 bo'ladi, aks holda hisoblagich oshadi va `burst` dan oshsa start rad etiladi. Oyna siljimaydi, qat'iy: birinchi start vaqtidan boshlanadi. Quyida jarayon har safar 50 ms da yiqiladi (`EADDRINUSE`) va uchta sozlama taqqoslanadi:

```os run
// ratelimit_below (systemd v255): qat'iy oyna
function simulate(o: { restartSec: number; interval: number; burst: number; runMs: number; maxStarts: number }) {
  const starts: number[] = [];
  let begin = -1, num = 0, t = 0;
  while (starts.length < o.maxStarts) {
    // start oldidan rate limit tekshiruvi
    if (begin < 0 || t - begin > o.interval) { begin = t; num = 1; }
    else { num++; if (num > o.burst) return { starts, holat: "start-limit-hit (failed)" }; }
    starts.push(t);
    t += o.runMs + o.restartSec; // jarayon runMs da yiqiladi, RestartSec kutiladi
  }
  return { starts, holat: "urinish davom etadi" };
}
const configs = [
  { nom: "default (100ms, 10s, 5)", restartSec: 100, interval: 10000, burst: 5 },
  { nom: "RestartSec=2s", restartSec: 2000, interval: 10000, burst: 5 },
  { nom: "RestartSec=2s, 60s/4", restartSec: 2000, interval: 60000, burst: 4 },
];
os.table(configs.map((c) => {
  const r = simulate({ ...c, runMs: 50, maxStarts: 9 });
  return { sozlama: c.nom, startlar: r.starts.length, "start vaqtlari (ms)": r.starts.join(" "), holat: r.holat };
}));
```

```text
 sozlama                 | startlar | start vaqtlari (ms)                           | holat
-------------------------+----------+-----------------------------------------------+--------------------------
 default (100ms, 10s, 5) | 5        | 0 150 300 450 600                             | start-limit-hit (failed)
 RestartSec=2s           | 9        | 0 2050 4100 6150 8200 10250 12300 14350 16400 | urinish davom etadi
 RestartSec=2s, 60s/4    | 4        | 0 2050 4100 6150                              | start-limit-hit (failed)
```

Default sozlamada besh start 600 ms ichida bo'lib, oltinchisi oynada rad etiladi: servis bir soniyadan kamroq vaqtda `failed` ga o'tdi va qo'lda tegmaguncha shu holatda qoladi: Muammo bo'limidagi birinchi voqea. `RestartSec=2s` bilan oltinchi start 10250 ms da bo'ladi, ya'ni 10 soniyalik oyna tugagandan keyin: yangi oyna ochiladi va urinish davom etadi. Bu cheksiz loop, lekin 2 soniyada bir marta, tizimga yuk emas, va monitoring sababni tuzatguncha ogohlantirib turishi mumkin. Uchinchi satrda 60 soniyalik oyna va burst 4: beshinchi start rad etiladi. Servis hech qachon o'chmasligi kerak bo'lsa, `StartLimitIntervalSec=0` limitni butunlay o'chiradi, lekin bunda crash loop'ni monitoring ushlashi shart.

### Resurs direktivalari cgroup qiymatlariga

Bu mashqda direktivalarni cgroup fayllariga o'giramiz. Qoidalar systemd.resource-control hujjatidan: `MemoryMax` -> `memory.max`, `CPUQuota` -> `cpu.max`, `TasksMax` -> `pids.max`.

```os run
// [Service] bo'limidagi resurs direktivalarini cgroup v2 fayl qiymatlariga aylantiring.
// Hujjat (systemd.resource-control): MemoryMax -> memory.max, MemoryHigh -> memory.high,
// CPUQuota -> cpu.max ("<quota> <period>", mikrosekund, period default 100ms), TasksMax -> pids.max,
// CPUWeight -> cpu.weight. "infinity" cgroup'da "max" bo'ladi.
function bytes(v: string): string {
  // TODO: K, M, G, T qo'shimchalari (asos 1024) va "infinity" ni qo'llab-quvvatlang.
  return String(Number(v));
}

function cgroupFiles(unit: string): Record<string, string> {
  const kv: Record<string, string> = {};
  for (const line of unit.split("\n")) {
    const m = line.match(/^([A-Za-z]+)=(.*)$/);
    if (m) kv[m[1]] = m[2].trim();
  }
  const out: Record<string, string> = {};
  if (kv.MemoryMax) out["memory.max"] = bytes(kv.MemoryMax);
  // TODO: MemoryHigh, CPUQuota (+ CPUQuotaPeriodSec), TasksMax, CPUWeight
  return out;
}

const unit = "[Service]\nMemoryMax=512M\nCPUQuota=150%\nTasksMax=200\nLimitNOFILE=65536";
console.log(cgroupFiles(unit));
```

```os test
check("MemoryMax=512M: 536870912 bayt", () => cgroupFiles("[Service]\nMemoryMax=512M")["memory.max"] === "536870912");
check("MemoryHigh=2G va infinity -> max", () => {
  const r = cgroupFiles("[Service]\nMemoryHigh=2G\nMemoryMax=infinity");
  return r["memory.high"] === "2147483648" && r["memory.max"] === "max";
});
check("CPUQuota=150%: cpu.max '150000 100000'", () => cgroupFiles("[Service]\nCPUQuota=150%")["cpu.max"] === "150000 100000");
check("CPUQuotaPeriodSec=10ms bilan CPUQuota=20%: '2000 10000'", () =>
  cgroupFiles("[Service]\nCPUQuota=20%\nCPUQuotaPeriodSec=10ms")["cpu.max"] === "2000 10000");
check("TasksMax=200 va CPUWeight=500 yoziladi, infinity -> max", () => {
  const r = cgroupFiles("[Service]\nTasksMax=200\nCPUWeight=500");
  return r["pids.max"] === "200" && r["cpu.weight"] === "500" && cgroupFiles("[Service]\nTasksMax=infinity")["pids.max"] === "max";
});
check("LimitNOFILE cgroup fayliga aylanmaydi", () => Object.keys(cgroupFiles("[Service]\nLimitNOFILE=65536\nMemoryMax=1G")).join() === "memory.max");
```

Hujjatdagi misol bilan tekshiring: 150% kvota bir period ichida 1.5 yadro vaqti degani, shuning uchun `cpu.max` da kvota periodning 1.5 barobari. Aynan shu qiymat 35-darsdagi throttling'ni belgilaydi.

### Kernel mexanizmlarini qo'lda takrorlash

systemd sandbox'i uchun ishlatadigan mexanizmlarni shu mashinada o'zimiz takrorlaymiz. Bu systemd chiqishi emas, uning ostidagi kernel xatti-harakati; systemd bularni `execve()` dan oldin bajaradi.

**LimitNOFILE.** Soft limit 32 qilingan jarayonda Node.js'ning fayl ochishi (`prlimit` `setrlimit` ni chaqiradi). `fd.js` fayllarni to'xtamay ochadi:

```js
const fs = require("fs");
const held = [];
try { for (let i = 0; i < 100; i++) held.push(fs.openSync("/etc/hostname", "r")); }
catch (e) { console.log("ochilgan fd:", held.length, "xato:", e.code); }
```

```bash
prlimit --nofile=32:32 node fd.js
```

```text
ochilgan fd: 12 xato: EMFILE
```

12 chunki Node.js ishga tushishning o'zida 20 ta fd ochadi, 32 ga yetganda `open` `EMFILE` qaytaradi. Limit qo'yilmagan holatda (bu mashinada 20000) xuddi shu skript 100 ta faylni xatosiz ochadi.

**NoNewPrivileges.** Root egasidagi setuid dastur (`euid.c`, `chown root` va `chmod 4755` qilingan) oddiy foydalanuvchi (UID 65534) ostida:

```c
#include <stdio.h>
#include <unistd.h>
int main(void) { printf("uid=%d euid=%d\n", getuid(), geteuid()); return 0; }
```

```bash
setpriv --reuid=65534 --regid=65534 --clear-groups ./euid
setpriv --reuid=65534 --regid=65534 --clear-groups --no-new-privs ./euid
```

```text
uid=65534 euid=0
uid=65534 euid=65534
```

Setuid bit tufayli dastur birinchi holatda `euid=0` oldi. `no_new_privs` bilan `execve()` bu huquqni bermaydi: servis ichida o'rnatilgan setuid dastur (`sudo`, `su`) endi ishlamaydi. `NoNewPrivileges=yes` shu bayroqni qo'yadi.

**ProtectSystem.** Alohida mount namespace ichida `/usr` ni o'zi ustiga bind qilib, faqat o'qish uchun qayta mount qilamiz (systemd ham shu usulni ishlatadi):

```bash
unshare -m sh -c 'mount --make-rprivate /; mount --bind /usr /usr && mount -o remount,ro,bind /usr && touch /usr/l102-test'
touch /usr/l102-test
```

```text
touch: cannot touch '/usr/l102-test': Read-only file system
```

Ikkinchi `touch` (namespace tashqarisida) xatosiz o'tdi: o'zgarish faqat servisning mount namespace'iga tegishli, tizimning qolgan qismi yozish mumkin. Xato matni ilovada `EROFS`. `PrivateTmp` xuddi shunday: namespace ichida `/tmp` ga yangi `tmpfs` mount qilinsa, tashqi `/tmp` dagi fayllar ko'rinmaydi (bu mashinada `ls /tmp/l102` namespace ichida `No such file or directory` berdi, tashqarida fayl bor).

### systemd-analyze security: exposure bahosi

`systemd-analyze security --offline=true <fayl>` unit faylni statik tahlil qiladi va har himoya uchun og'irlikka ega ro'yxat va umumiy baho beradi. Bu mashinada uchta variantni baholadik: faqat `ExecStart=` bor unit, yuqoridagi namuna unit va to'liq sandbox bilan:

```bash
for u in l102-bare l102-api l102-hard; do systemd-analyze security --offline=true ./$u.service | tail -1; done
```

```text
→ Overall exposure level for l102-bare.service: 9.4 UNSAFE :-{
→ Overall exposure level for l102-api.service: 8.6 EXPOSED :-(
→ Overall exposure level for l102-hard.service: 1.3 OK :-)
```

Namuna unit (`User=nobody`, `NoNewPrivileges`, `ProtectSystem=strict`, `ProtectHome`, `PrivateTmp`) bahoni 9.4 dan 8.6 ga tushirdi: hali ko'p yo'l qolgan. `l102-hard` esa `DynamicUser=yes`, bo'sh `CapabilityBoundingSet=`, `RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX`, `SystemCallFilter=@system-service`, `ProtectKernel*`, `ProtectProc=invisible`, `RestrictNamespaces=yes` va boshqalar bilan 1.3. Ro'yxatning ✗ qatorlari qaysi himoya yo'qligini va uning og'irligini ko'rsatadi, masalan `CapabilityBoundingSet=~CAP_SYS_ADMIN` kabi qatorlar. Bu baho faqat unit konfiguratsiyasini o'lchaydi, ilova kodidagi zaiflikni emas.

Real Node.js servisiga hamma direktivani ko'r-ko'rona qo'yish ham xato bo'ladi: `SystemCallFilter=` noto'g'ri bo'lsa jarayon SIGSYS bilan o'ladi, `MemoryDenyWriteExecute=yes` JIT ishlatadigan dasturlarni (V8 shular qatorida) buzishi mumkin, `PrivateDevices=` va `RestrictAddressFamilies=` ilovaning socket'lariga mos bo'lishi kerak. Tartib: avval yengil direktivalar (`NoNewPrivileges`, `ProtectSystem`, `PrivateTmp`, `DynamicUser`), keyin har yangisini sinab ko'rish.

## Qachon qo'llamaslik kerak

- **`Restart=always` ni hamma narsada qo'ymang.** U `process.exit(0)` bilan ataylab chiqqan servisni ham qaytaradi va xatoli konfiguratsiyada cheksiz loop beradi. Uzoq ishlaydigan servis uchun `on-failure`, bir martalik vazifalar uchun `no`.
- **`StartLimitIntervalSec=0` ni xato yashirish uchun ishlatmang.** Limit o'chirilsa va `RestartSec` kichik bo'lsa, crash loop CPU va log hajmini to'ldiradi. Uni faqat monitoring ogohlantirsa o'chiring.
- **`TimeoutStopSec` ni juda katta qilmang.** Deploy shuncha kutadi. SIGTERM handler'ini to'g'rilang, kutish vaqtini uning haqiqiy chegarasidan sal katta qiling (masalan 20 soniya).
- **`User=nobody` va root ishlatmang.** `nobody` ko'p servis bilan umumiy. `DynamicUser=yes` va `StateDirectory=` yoki servis uchun alohida foydalanuvchi.
- **Sandbox'ni "to'liq" deb o'ylamang.** U kernel mexanizmlarining ustki qatlami: yadro zaifligi (kernel exploit) uni aylanib o'tishi mumkin. Konteyner izolyatsiyasiga ham aynan shu. Sandbox hujum yuzasini kamaytiradi, ammo xavfsiz kod yozish o'rnini bosmaydi.
- **`MemoryMax=` ni yagona himoya qilmang.** U OOM killer'ni unit ichida ishga tushiradi: servis darhol o'ladi. Avval `MemoryHigh=` bilan sekinlashtirish va ilovada xotira o'sishini topish (50-dars) to'g'riroq.
- **`ExecStart=` qatorida shell sintaksisiga tayanmang.** Qator shell orqali talqin qilinmaydi: `|`, `>`, `$VAR` kutilganday ishlamaydi. Shell kerak bo'lsa `/bin/sh -c` bilan aniq yozing va uning ichida `exec node ...` ishlating, aks holda `sh` oraliq jarayon bo'lib qoladi.

## Production'da

- **Faylni oldindan tekshiring.** `systemd-analyze verify unit.service` (xato va noma'lum kalitlar), `systemd-analyze security --offline=true unit.service` (exposure ro'yxati va bahosi). Ikkalasi systemd ishlamayotgan CI agentida ham ishlaydi, chunki shu mashinada shunday ishladi.
- **Nima o'rnatilganini ko'ring.** Ishlayotgan serverda `systemctl show api -p Restart,RestartUSec,NRestarts,Result,ExecMainStatus` va `systemctl cat api` (drop-in'lar bilan). `NRestarts` qayta ishga tushishlar sonini beradi: crash loop'ning birinchi belgisi. Bu buyruqlar chiqishi bu mashinada olinmadi, hujjat bo'yicha.
- **Limitlar real ishlayotganini jarayondan o'qing.** `cat /proc/<pid>/limits` (`Max open files` qatori) va `cat /sys/fs/cgroup/system.slice/api.service/memory.max`. `LimitNOFILE` ni faqat unit faylda emas, jarayonning o'zida tekshiring.
- **Exit sababini o'qing.** `journalctl -u api -b` (103-dars) da asosiy jarayon exit kodi bilan tugaganmi yoki signal bilan (masalan 9/KILL) yozilgan. Signal 9 OOM yoki tashqi SIGKILL belgisi: uni `dmesg` bilan tasdiqlang (110-dars).
- **Alert.** `failed` holat va `NRestarts` o'sishiga ogohlantirish qo'ying; start limit hit bo'lgan servis jimgina o'chiq turadi.
- **O'zgartirish tartibi.** Sandbox direktivalarini staging'da yoqing, xatolar `EACCES`, `EROFS`, SIGSYS ko'rinishida chiqadi; `strace -f` bilan (107-dars) qaysi syscall yoki yo'l bloklanganini toping.

## Xulosa

- `Type=exec` va `Restart=on-failure` Node.js servisi uchun yaxshi boshlang'ich. `RestartSec` ni 1-5 soniya qiling, default 100 ms crash loop'ni tezlashtiradi.
- `Restart=` qaror chiqish sababiga bog'liq: SIGTERM toza chiqish, SIGKILL (OOM) yo'q. `systemctl stop` hech qachon qayta ishga tushirmaydi.
- Start limit (default 10 soniyada 5) qat'iy oyna bilan ishlaydi; oshsa servis `failed` da qoladi va qo'lda `reset-failed` yoki start kerak. Bu loop'dan himoya, lekin tunda o'chiq qolish xavfi.
- `Limit...=` jarayon uchun `setrlimit`, `MemoryMax`/`CPUQuota`/`TasksMax` butun unit uchun cgroup fayllari. To'xtatish: SIGTERM, `TimeoutStopSec`, SIGKILL.
- Sandbox direktivalari mount namespace, `no_new_privs`, capabilities va seccomp'ni avtomatlashtiradi; shu mashinada ularning kernel ta'siri ko'rsatildi. `systemd-analyze security --offline` unit'ni statik baholaydi: namuna 9.4 dan 1.3 gacha tushdi, lekin bu baho ilova xavfsizligi emas.
