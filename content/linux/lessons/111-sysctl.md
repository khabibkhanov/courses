---
n: 111
slug: sysctl
title: "sysctl: server uchun muhim parametrlar"
summary: "sysctl - kernel parametrlariga `/proc/sys` fayllari orqali kirish: o'qish, yozish, `/etc/sysctl.d` orqali doimiy qilish va qaysi qiymat qaysi doirada (butun tizim, network namespace, foydalanuvchi, jarayon) amal qilishi. Darsda Node.js serveri uchun muhim parametrlar guruhlari: `net.core.somaxconn` va accept queue (real `ss` va `nstat` bilan), `ip_local_port_range` va TIME_WAIT, `fs.file-max` / `fs.nr_open` / `RLIMIT_NOFILE` uch qavati (real EMFILE), `fs.inotify.*`, `vm.*` (swappiness, overcommit, dirty, max_map_count) va `kernel.pid_max`. Real tajribalar: `sysctl -w` qiymatni tekshirishi, `/etc/sysctl.d` dagi fayl bilan ishlayotgan qiymat farqi, per-namespace tekshiruv. Laboratoriyada accept queue modeli va sysctl.d prioritet qoidalari mashq qilinadi."
duration: 60
sources:
  - id: man-sysctl
    note: "sysctl(8) bayroqlari (-w, -p, -a, -n, -e, --system), /proc/sys bilan bog'liqligi; sysctl.conf(5) qator formati"
  - id: k-sysctl-vm
    note: "vm.swappiness, overcommit_memory, dirty_ratio va dirty_background_ratio (mavjud xotiraning foizi), max_map_count (default 65530), oom_dump_tasks, panic_on_oom"
  - id: k-sysctl-kernel
    note: "kernel.pid_max (PID wrap qiymati), threads-max, panic, panic_on_oops, printk, dmesg_restrict"
  - id: k-sysctl-fs
    note: "fs.file-max va file-nr (uch son), nr_open (default 1048576, RLIMIT_NOFILE bilan bog'liq), epoll max_user_watches"
  - id: k-ip-sysctl
    note: "net.core.somaxconn, tcp_max_syn_backlog, tcp_syncookies, tcp_abort_on_overflow, tcp_tw_reuse, ip_local_port_range"
  - id: man-sysctl-d
    note: "/etc/sysctl.d, /run/sysctl.d, /usr/lib/sysctl.d ustuvorligi va fayllarni nom bo'yicha tartiblab qo'llash"
quiz:
  - q: "Node.js serveri `listen({ port, backlog: 10000 })` bilan ishga tushdi, lekin `ss -ltn` Send-Q ustunida 4096 ko'rsatdi (`net.core.somaxconn = 4096`). Nega?"
    options:
      - "`ss` Send-Q ustunida qiymatni eng yaqin 2 ning darajasi 4096 ga yaxlitlaydi"
      - "Node.js o'z ichida backlog'ni 4096 dan oshirmaydigan qat'iy chegara qo'yadi"
      - "Kernel katta backlog'da `listen()` xato qaytaradi va Node default 4096 bilan uradi"
      - "Kernel backlog'ni jimgina `somaxconn` qiymatigacha kesadi: `min(10000, 4096)`"
    answer: 3
    explain: "`listen(fd, backlog)` ning backlog argumenti `net.core.somaxconn` dan oshsa, kernel uni jimgina shu qiymatga kesadi. Shu mashinada real tajriba: backlog berilmasa Node 511 oladi (Send-Q 511), 64 bersangiz 64, 10000 bersangiz 4096. Xato yoki to'xtash yo'q, ilova qaysi qiymat amal qilayotganini faqat `ss -ltn` dan biladi."
  - q: "`/etc/sysctl.d/10-map-count.conf` da `vm.max_map_count=1048576` yozilgan, lekin `sysctl vm.max_map_count` 65530 ko'rsatadi. Eng to'g'ri tushuntirish?"
    options:
      - "Fayl hali yuklanmagan: `sysctl --system` yoki boot'dagi yuklash bajarilishi kerak"
      - "Kernel 1048576 ni juda katta deb rad etgan va jimgina default'ni qoldirgan"
      - "`sysctl` buyrug'i kompilyatsiyadagi default'ni o'qiydi, joriy qiymatni emas"
      - "`10-` prefiksli fayllar o'qilmaydi, nom `99-` bilan boshlanishi shart edi"
    answer: 0
    explain: "`/etc/sysctl.d` fayllari o'z-o'zidan kernel'ga yozilmaydi: ularni boot'da `systemd-sysctl.service` yoki qo'lda `sysctl --system` o'qiydi. Bu VM'da PID 1 systemd emas va qiymatlar default holatda (`kernel.pid_max` ham `/usr/lib/sysctl.d/50-pid-max.conf` dagi 4194304 emas, 32768). `sysctl` esa `/proc/sys` dagi joriy qiymatni o'qiydi, defaultni emas. `10-` prefiksi faqat tartibni belgilaydi."
  - q: "`/usr/lib/sysctl.d/50-app.conf` va `/etc/sysctl.d/50-app.conf` bor, hamda `/usr/lib/sysctl.d/60-tune.conf` bir xil kalitni boshqacha qiymat bilan o'rnatadi. Qaysi qiymat amalda bo'ladi?"
    options:
      - "`/usr/lib` dagi `50-app.conf`: paket fayli kernel default'iga yaqin va ustun"
      - "`/etc` dagi `50-app.conf`: `/etc` katalogi hamma boshqa fayldan ustun turadi"
      - "`60-tune.conf` niki: fayllar nom bo'yicha tartiblanadi, oxirgisi yutadi"
      - "Hech biri: kalit konflikti bo'lsa, systemd uni yozmay, default qoladi"
    answer: 2
    explain: "sysctl.d(5): bir xil nomli fayllardan faqat eng yuqori ustuvorlikdagi katalogniki (`/etc` > `/run` > `/usr/local/lib` > `/usr/lib`) o'qiladi, so'ng hamma fayl katalogdan qat'i nazar nomi bo'yicha leksikografik tartiblanadi va oxirgi qiymat yutadi. Shuning uchun `60-tune.conf` `50-app.conf` dan keyin keladi va yutadi. `/etc` ustuvorligi faqat bir xil nomli fayllar orasida ishlaydi, `/usr/lib` esa eng past ustuvorlikka ega."
  - q: "`ulimit -n 32` bilan Node.js 12 ta fayl ochgach `EMFILE` berdi, vaholanki `/proc/sys/fs/file-nr` `590 0 1644179` edi. Muammo qayerda?"
    options:
      - "Tizim bo'yicha ochiq fayllar tugagan: `fs.file-max` ni oshirish kerak"
      - "`fs.nr_open` juda katta: uni kamaytirsa, limit to'g'ri taqsimlanadi"
      - "Jarayonning `RLIMIT_NOFILE` chegarasi tugagan, `fs.file-max` esa hali uzoq"
      - "Diskda inode tugagan: `file-nr` dagi `0` bo'sh joy qolmaganini bildiradi"
    answer: 2
    explain: "Uch qavat: `RLIMIT_NOFILE` (jarayonga), `fs.nr_open` (RLIMIT_NOFILE ko'tarilishi mumkin bo'lgan eng yuqori qiymat) va `fs.file-max` (butun tizim, `file-nr` ning uchinchi soni). Bu yerda birinchi qavat tugadi: Node'ning o'zi allaqachon 20 ta deskriptor ushlab turadi, 32 dan 12 tasi qoldi. `file-max` yoki `nr_open` ni o'zgartirish bu `EMFILE` ni tuzatmaydi."
  - q: "`unshare -n` bilan yangi network namespace'da `sysctl -w net.core.somaxconn=1000` bajarildi, namespace ichida 1000 chiqdi, host'da esa 4096 qoldi. Bundan qanday xulosa kelib chiqadi?"
    options:
      - "`sysctl -w` vaqtinchalik: host qiymati darhol namespace'ga ham qaytadi"
      - "`somaxconn` har network namespace'da alohida, host'ga esa ta'sir qilmaydi"
      - "Namespace ichida yozish kuchga kirmaydi, 1000 esa keshdagi ko'rinish"
      - "`somaxconn` global, lekin host uni keyingi reboot'dan so'ng ko'radi"
    answer: 1
    explain: "Ko'p `net.*` parametrlar network namespace bo'yicha: yangi namespace default (4096) bilan boshlanadi, ichidagi o'zgarish tashqariga ta'sir qilmaydi. Shuning uchun Docker `--sysctl net.core.somaxconn=...` va Kubernetes pod sysctl'lari konteynerga alohida qiymat beradi. Hamma sysctl bunday emas: `vm.*` va `kernel.*` ning ko'pi butun tizim uchun umumiy."
  - q: "`ss -ltn` da listening socket uchun `Recv-Q 5, Send-Q 4` chiqdi (backlog 4, `nstat` da `TcpExtListenOverflows` o'sib bormoqda). Bu nimani anglatadi va nima qilish kerak?"
    options:
      - "Accept navbati to'lgan: ilova `accept()` ga ulgurmayapti, uni tezlashtirish kerak"
      - "5 ta ulanish `ESTABLISHED`, 4 tasi yopilgan: ulanishlar oqimi normal ishlayapti"
      - "Tarmoq kartasining RX buferi to'lib, paket tashlayapti: MTU'ni oshirish kerak"
      - "Socket'da 5 bayt o'qilmagan, 4 bayt yuborilmagan: socket buferlarini kattalashtirish"
    answer: 0
    explain: "Listening socket uchun Recv-Q - accept navbatidagi hozirgi ulanishlar, Send-Q - backlog chegarasi. Recv-Q chegaraga yetgan (backlog 4 da navbat 5 gacha to'ldi) va `ListenOverflows` o'sadi: yangi SYN'lar tushib ketadi, mijoz qayta uradi. Bu holatda sekinlik ilovada: event loop bloklangan. `somaxconn`/backlog'ni oshirish portlashlarni yutadi, lekin barqaror past `accept` tezligini tuzatmaydi."
  - q: "`net.ipv4.ip_local_port_range = 32768 60999` va TIME_WAIT 60 soniya (`ss` da `timewait,59sec`). Bitta (manba IP, manzil IP, manzil port) uchun, ulanishni o'zi yopadigan mijoz doimiy qancha yangi ulanish/s ocha oladi (reuse'siz)?"
    options:
      - "Taxminan 28232 ulanish/s: port oralig'ining hajmi tezlik chegarasi"
      - "Taxminan 470 ulanish/s: 28232 ta port, har biri 60 s band bo'ladi"
      - "Taxminan 1016 ulanish/s: 60999 ta port, har biri 60 s band bo'ladi"
      - "Taxminan 1 ulanish/s: bitta manzilga TIME_WAIT bittadan o'tkazadi"
    answer: 1
    explain: "Port oralig'ida 60999 - 32768 + 1 = 28232 ta port bor. Ulanishni birinchi yopgan tomon TIME_WAIT'da portni 60 soniya band qiladi. Doimiy tezlik chegarasi 28232 / 60 = 470.5 ulanish/s; undan oshsa `connect()` `EADDRNOTAVAIL` beradi. Yechim: keep-alive va ulanish pool'i (asosiy), kerak bo'lsa port oralig'ini kengaytirish. 28232 ulanish/s degan javob TIME_WAIT vaqtini unutadi."
task:
  title: "sysctl.d qoidalarini hisoblash"
  prompt: |
    `resolveSysctl(files)` funksiyasini yozing: sysctl.d(5) qoidalariga ko'ra yakuniy kalit-qiymat jadvalini qaytaradi.

    `files` - `{ dir, name, text }` massivi (`text` - fayl matni). Katalog ustuvorligi (yuqoridan pastga): `/etc/sysctl.d`, `/run/sysctl.d`, `/usr/local/lib/sysctl.d`, `/usr/lib/sysctl.d` (starterdagi `DIRS`).

    Qoidalar:

    1. Faqat nomi `.conf` bilan tugaydigan fayllar hisobga olinadi.
    2. Bir xil nomli fayl bir nechta katalogda bo'lsa, faqat eng yuqori ustuvor katalogdagisi o'qiladi (qolganlari butunlay tashlanadi).
    3. Qolgan fayllar katalogdan qat'i nazar nomi bo'yicha leksikografik tartibda qo'llanadi: keyingi fayl oldingisini bosib o'tadi. Fayl ichida ham keyingi qator oldingisini bosib o'tadi.
    4. Bo'sh qatorlar va birinchi belgisi `#` yoki `;` bo'lgan qatorlar o'tkazib yuboriladi. `=` bo'lmagan qator ham o'tkazib yuboriladi.
    5. Qator `kalit = qiymat`: kalit va qiymat atrofidagi bo'shliqlar olib tashlanadi, qiymat ichidagi bo'shliqlar saqlanadi.
    6. Kalit boshidagi `-` olib tashlanadi. Kalitdagi `/` belgisi `.` ga almashtiriladi (`net/core/somaxconn` = `net.core.somaxconn`).

    Natija: `{ [kalit]: qiymat }`.
  lang: ts
  starter: |
    type ConfFile = { dir: string; name: string; text: string };

    const DIRS = ["/etc/sysctl.d", "/run/sysctl.d", "/usr/local/lib/sysctl.d", "/usr/lib/sysctl.d"];

    function resolveSysctl(files: ConfFile[]): Record<string, string> {
      const out: Record<string, string> = {};
      // TODO: 1) faqat .conf; 2) bir xil nomdan eng yuqori ustuvor katalog; 3) nom bo'yicha tartiblash
      const sorted = [...files].sort((a, b) => (a.dir + a.name).localeCompare(b.dir + b.name));
      for (const f of sorted) {
        for (const raw of f.text.split("\n")) {
          const line = raw.trim();
          if (!line || line.startsWith("#")) continue;
          const i = line.indexOf("=");
          if (i < 0) continue;
          // TODO: ";" izohlari; kalit boshidagi "-" ni olib tashlang; "/" ni "." ga almashtiring
          out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
        }
      }
      return out;
    }

    console.log(resolveSysctl([
      { dir: "/usr/lib/sysctl.d", name: "50-pid-max.conf", text: "kernel.pid_max = 4194304" },
      { dir: "/etc/sysctl.d", name: "10-map-count.conf", text: "# Increase\nvm.max_map_count=1048576" },
      { dir: "/etc/sysctl.d", name: "99-sysctl.conf", text: "vm.swappiness = 10" },
      { dir: "/usr/lib/sysctl.d", name: "99-sysctl.conf", text: "vm.swappiness = 60\nnet.core.somaxconn = 1024" },
    ]));
  solution: |
    type ConfFile = { dir: string; name: string; text: string };

    const DIRS = ["/etc/sysctl.d", "/run/sysctl.d", "/usr/local/lib/sysctl.d", "/usr/lib/sysctl.d"];

    function resolveSysctl(files: ConfFile[]): Record<string, string> {
      const out: Record<string, string> = {};
      // har nom uchun eng yuqori ustuvor katalogdagi fayl
      const best = new Map<string, ConfFile>();
      for (const f of files) {
        if (!f.name.endsWith(".conf")) continue;
        const cur = best.get(f.name);
        if (!cur || DIRS.indexOf(f.dir) < DIRS.indexOf(cur.dir)) best.set(f.name, f);
      }
      const sorted = [...best.values()].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
      for (const f of sorted) {
        for (const raw of f.text.split("\n")) {
          const line = raw.trim();
          if (!line || line.startsWith("#") || line.startsWith(";")) continue;
          const i = line.indexOf("=");
          if (i < 0) continue;
          const key = line.slice(0, i).trim().replace(/^-/, "").replace(/\//g, ".");
          out[key] = line.slice(i + 1).trim();
        }
      }
      return out;
    }

    console.log(resolveSysctl([
      { dir: "/usr/lib/sysctl.d", name: "50-pid-max.conf", text: "kernel.pid_max = 4194304" },
      { dir: "/etc/sysctl.d", name: "10-map-count.conf", text: "# Increase\nvm.max_map_count=1048576" },
      { dir: "/etc/sysctl.d", name: "99-sysctl.conf", text: "vm.swappiness = 10" },
      { dir: "/usr/lib/sysctl.d", name: "99-sysctl.conf", text: "vm.swappiness = 60\nnet.core.somaxconn = 1024" },
    ]));
  solutionNotes: |
    Avval har nom uchun `DIRS` dagi indeksi eng kichik (eng yuqori ustuvor) katalogdagi fayl tanlanadi: shu bilan `/usr/lib` dagi `99-sysctl.conf` va uning `net.core.somaxconn` qatori butunlay yo'qoladi. Keyin fayllar faqat `name` bo'yicha tartiblanadi (katalog yo'lini qo'shish tartibni buzadi: starterda `/etc/...` va `/usr/lib/...` bir-biridan alohida guruhlanib qolgan edi). Qator tahlilida `;` izohi ham tashlanadi, kalitdan boshdagi `-` olib tashlanadi va `/` nuqtaga almashtiriladi, shuning uchun `net/core/somaxconn` va `net.core.somaxconn` bitta kalit bo'ladi. Qiymatdagi ichki bo'shliqlar (`32768   60999`) `trim` bilan tegilmaydi.
  checklist:
    - "Faqat `.conf` fayllar olinadi"
    - "Bir xil nomdan faqat eng yuqori ustuvor katalogdagisi o'qiladi"
    - "Fayllar katalogdan qat'i nazar nomi bo'yicha tartiblanadi, keyingisi yutadi"
    - "`#` va `;` izohlari, bo'sh va `=` siz qatorlar tashlanadi"
    - "Kalit boshidagi `-` olinadi va `/` nuqtaga almashtiriladi"
---

## Muammo

Servisingiz yuk ostida g'alati ishlaydi: CPU bo'sh, ilova logida xato yo'q, lekin mijozlar vaqti-vaqti bilan `ETIMEDOUT` oladi. Boshqa kuni Node.js sizning upstream'ga qilgan so'rovlaringiz `EADDRNOTAVAIL` bilan tugaydi. Yana boshqasida dev server `ENOSPC: System limit for number of file watchers reached` deb yiqiladi. Hamma holatda javob kernel parametrlarida: bu uch xato uch xil `sysctl` bilan bog'liq va ularni adashtirish mumkin.

Ikkinchi tomoni xavfliroq: internetda "server tuning" ro'yxatlari bor, ularda 30-40 qator `sysctl` yozilgan. Ularni ko'r-ko'rona `/etc/sysctl.conf` ga ko'chirish juda keng tarqalgan odat. Kernel parametrlari esa har biri aniq muammoga javob beradi, aniq doirada ishlaydi va noto'g'ri joyda xavf ham tug'diradi. Bu darsning maqsadi: sysctl mexanizmi qanday ishlaydi (bu shunchaki fayllar), qiymat qayerda "yashaydi" va doirasi qanday, Node.js serveri uchun qaysi parametrlar aslida muhim va ularni qanday o'lchab keyin o'zgartirish kerak.

## Asosiy g'oya

### sysctl - bu /proc/sys

`sysctl` maxsus buyruq emas, `/proc/sys` daraxtidagi fayllarni o'qiydigan va yozadigan oddiy yordamchi. `cat /proc/sys/vm/swappiness` va `sysctl vm.swappiness` bitta narsa: nuqtalar `/` ga almashadi xolos (`vm.swappiness` = `vm/swappiness`). Daraxtning yuqori darajasida sakkizta katalog bor: `abi`, `debug`, `dev`, `fs`, `kernel`, `net`, `user` va `vm`. Shu mashinada `sysctl -a` 822 ta kalit chiqaradi, lekin ularning ko'pi server uchun ahamiyatsiz.

Yozish ham oddiy fayl yozish, lekin kernel qiymatni tekshiradi: chegaradan tashqari yoki noto'g'ri qiymat rad etiladi, eski qiymat saqlanadi. Real tajriba (oxirida qiymat 60 ga qaytarildi):

```bash
sysctl vm.swappiness
sysctl -w vm.swappiness=10
cat /proc/sys/vm/swappiness
sysctl -w vm.swappiness=500
sysctl -n vm.swappiness
sysctl -w vm.nonexistent=1
echo 60 > /proc/sys/vm/swappiness
sysctl -n vm.swappiness
```

```text
vm.swappiness = 60
vm.swappiness = 10
10
sysctl: setting key "vm.swappiness": Invalid argument
10
sysctl: cannot stat /proc/sys/vm/nonexistent: No such file or directory
60
```

`sysctl -w vm.swappiness=500` `Invalid argument` berdi (hujjatga ko'ra swappiness 0 dan 200 gacha) va qiymat 10 da qoldi. Mavjud bo'lmagan kalit `cannot stat` beradi. Ikkala holatda ham `sysctl` noldan farqli kod bilan tugaydi, shuning uchun skriptda `set -e` bilan xatoni ushlash mumkin. Muhim: buyruq muvaffaqiyatli tugagani qiymat sizga kerakli ekanini bildirmaydi, har doim `sysctl KALIT` bilan natijani qayta o'qing.

### Doimiylik va ustuvorlik

`sysctl -w` va `echo > /proc/sys/...` qiymatni faqat ishlayotgan kernel'da o'zgartiradi: reboot'da yo'qoladi. Doimiy qilish uchun `.conf` fayl yoziladi va uni kimdir yuklashi kerak: boot'da `systemd-sysctl.service`, qo'lda esa `sysctl -p FAYL` yoki `sysctl --system` (barcha katalogdagi fayllarni o'qiydi). Fayl formati `kalit = qiymat`, bo'sh qatorlar va `#` yoki `;` bilan boshlangan qatorlar izoh.

Fayllar to'rt katalogdan o'qiladi, ustuvorlik tartibida: `/etc/sysctl.d`, `/run/sysctl.d`, `/usr/local/lib/sysctl.d`, `/usr/lib/sysctl.d`. sysctl.d(5) qoidasi ikki bosqichli:

1. Bir xil nomli fayl bir nechta katalogda bo'lsa, faqat eng yuqori ustuvor katalogdagisi qoladi: `/etc/sysctl.d/50-x.conf` `/usr/lib/sysctl.d/50-x.conf` ni to'liq almashtiradi.
2. Qolgan hamma fayl katalogdan qat'i nazar nomi bo'yicha tartiblanadi va shu tartibda qo'llanadi. Bir xil kalit bir necha faylda bo'lsa, nomi tartibda keyin kelgani yutadi.

Shuning uchun fayl nomlariga ikki xonali raqam prefiksi beriladi (`10-`, `50-`, `99-`): tartib ochiq ko'rinadi. O'zingizning sozlamangiz uchun vendor fayllaridan keyin keladigan nom (`90-nodeapp.conf` yoki `99-...`) tanlang.

### Fayl yozilgani amal qilayotganini bildirmaydi

Eng ko'p uchraydigan tuzoq. Shu mashinada ikkita fayl bor:

```bash
grep -v '^#' /etc/sysctl.d/10-map-count.conf
sysctl vm.max_map_count
grep '^kernel' /usr/lib/sysctl.d/50-pid-max.conf
sysctl kernel.pid_max
```

```text
vm.max_map_count=1048576
vm.max_map_count = 65530
kernel.pid_max = 4194304
kernel.pid_max = 32768
```

Fayllarda `vm.max_map_count=1048576` va `kernel.pid_max = 4194304`, ishlayotgan kernel'da esa 65530 va 32768. Sabab: bu VM'ning PID 1 jarayoni systemd emas, shuning uchun `systemd-sysctl` boot'da fayllarni o'qimagan va kernel default qiymatlarda ishlayapti. Xulosa shunday: konfiguratsiya fayliga qarab qiymat haqida xulosa qilmang, `sysctl KALIT` ni o'qing. Qo'llanishni deploy'dan keyingi tekshiruv (smoke test) bosqichiga kiriting.

### Doira: butun tizim, namespace, foydalanuvchi

Hamma qiymat butun mashinaga tegishli emas. Ko'p `net.*` parametrlari network namespace bo'yicha ishlaydi. Yangi namespace yaratib tekshiramiz (host qiymati o'zgarmaydi):

```bash
unshare -n sh -c 'cat /proc/sys/net/core/somaxconn; sysctl -w net.core.somaxconn=1000; cat /proc/sys/net/core/somaxconn'
cat /proc/sys/net/core/somaxconn
```

```text
4096
net.core.somaxconn = 1000
1000
4096
```

Yangi namespace 4096 bilan boshlandi, ichida 1000 qilindi va host'da 4096 qoldi. Konteynerlar shu sababli o'z qiymatiga ega bo'la oladi (`docker run --sysctl ...`). `vm.*` va `kernel.*` ning ko'pi esa umumiy: ularni o'zgartirsangiz butun mashina, shu jumladan qo'shni konteynerlar o'zgaradi. `fs.inotify.max_user_watches` kabilar esa foydalanuvchi bo'yicha (inotify(7): "per real user ID"), `RLIMIT_NOFILE` esa jarayon bo'yicha.

## Chuqurroq: Node.js serveri uchun parametrlar

### Tarmoq: accept queue

Server `listen()` qilganda kernel ikki navbat yuritadi. SYN keldi: yarim ochiq ulanish SYN navbatida turadi (`tcp_max_syn_backlog`, hujjatga ko'ra har listener uchun alohida). Uch tomonlama qo'l siqish tugadi: ulanish accept navbatiga o'tadi va ilovaning `accept()` ini kutadi. Accept navbatining uzunligini `listen(fd, backlog)` ning `backlog` argumenti belgilaydi, lekin kernel uni `net.core.somaxconn` bilan cheklaydi (hujjatda default 4096, kernel 5.4 gacha 128 edi). Node.js backlog bermasangiz 511 ishlatadi. Shu mashinada uchala holat:

```bash
node srv.js 18111 &          # backlog berilmagan
node srv.js 18112 10000 &    # 10000
node srv.js 18113 64 &       # 64
ss -ltn 'sport = :18111 or sport = :18112 or sport = :18113'
```

```text
State  Recv-Q Send-Q Local Address:Port  Peer Address:PortProcess
LISTEN 0      64           0.0.0.0:18113      0.0.0.0:*
LISTEN 0      4096         0.0.0.0:18112      0.0.0.0:*
LISTEN 0      511          0.0.0.0:18111      0.0.0.0:*
```

Send-Q ustuni listening socket uchun amaldagi backlog: 511, `min(10000, 4096) = 4096` va 64. Navbat to'lganda nima bo'lishini ko'rish uchun backlog 4 bo'lgan server event loop'ni 6 soniya bloklaydi (`Atomics.wait`), shu orada mijoz 20 ta ulanishga urinadi:

```bash
node stuck.js &        # listen({ port: 18114, backlog: 4 }), keyin event loop bloklanadi
nstat -n               # hisoblagichlarni nollaydi
node cli.js            # 20 ta net.connect, 2 soniyadan keyin natijani chop etadi
ss -ltn 'sport = :18114'
nstat TcpExtListenOverflows TcpExtListenDrops
```

```text
20 ta urinishdan connect bo'lgan: 5
State  Recv-Q Send-Q Local Address:Port  Peer Address:PortProcess
LISTEN 5      4            0.0.0.0:18114      0.0.0.0:*
#kernel
TcpExtListenOverflows           30                 0.0
TcpExtListenDrops               30                 0.0
```

Faqat 5 ta ulanish tugallandi: navbat backlog + 1 gacha to'ldi (`Recv-Q 5`, `Send-Q 4`). Qolgan 15 tasi navbatga sig'madi, kernel ularning SYN'ini tashlab yubordi va `TcpExtListenOverflows` o'sdi. 30 soni ikki marta sanalgan: boshida 15 ta urinish, 1 soniyadan keyin mijoz SYN'ni qayta yuborganda yana 15 ta (urinishni 0.5 soniyadan keyin to'xtatsak hisoblagich 15 bo'ladi). Mijozda bu `connect()` ning sekin tugashi yoki `ETIMEDOUT` ga o'xshaydi, server logida esa hech narsa yo'q. `net.ipv4.tcp_abort_on_overflow` default 0: ya'ni kernel mijozni darhol rad etmaydi, qayta urinishga imkon beradi va portlash tugasa ulanish tiklanadi.

Diagnostika qoidasi: `ss -ltn` da listening socket'ning Recv-Q'si doimiy noldan katta bo'lsa yoki `ListenOverflows` o'ssa, ilova `accept()` ga ulgurmayapti. Odatda sabab event loop'ning bloklanishi (sinxron `pbkdf2Sync`, katta `JSON.parse`), `somaxconn` emas. Backlog'ni oshirish qisqa portlashlarni yutadi, lekin doimiy past tezlikni tuzatmaydi. Chegara yetarlimi: `net.core.somaxconn` ni va ilovaning `backlog` ni birga ko'rib, `ss` da Send-Q'ni tekshiring.

### Ephemeral port va TIME_WAIT

Chiquvchi ulanish (Node.js'dan Postgres, Redis, boshqa servisga) mijoz tomonda manba portini `net.ipv4.ip_local_port_range` dan oladi, bu mashinada `32768 60999`, ya'ni 28232 ta port. Ulanishni birinchi yopgan tomon TIME_WAIT holatida portni band qiladi, bu mashinada 60 soniya:

```bash
node tw.js
ss -tno state time-wait '( sport = :18115 or dport = :18115 )'
```

```text
Recv-Q Send-Q Local Address:Port  Peer Address:Port Process
0      0          127.0.0.1:18115    127.0.0.1:56722 timer:(timewait,59sec,0)
```

`timewait,59sec` taymeri 60 soniyadan hisoblanadi. Bitta (manba IP, manzil IP, manzil port) uchrashmasi uchun doimiy yangi ulanish tezligi chegarasi 28232 / 60 = 470.5 ulanish/s: shundan oshsa `connect()` portlar yo'qligidan `EADDRNOTAVAIL` beradi. `tcp_tw_reuse` (default 2: faqat loopback uchun) bilan o'ynash yechim emas: hujjatning o'zi "mutaxassis maslahatisiz o'zgartirmang" deydi. To'g'ri yechim ulanishlarni qayta ishlatish: HTTP keep-alive va pool'lar (Node.js'da `http.Agent({ keepAlive: true })`, `pg.Pool`).

### Fayl deskriptorlari: uch qavat

"Too many open files" uch xil joydan chiqishi mumkin:

- RLIMIT_NOFILE (`ulimit -n`): jarayon bo'yicha. Shu mashinada 20000, jarayon uchun `/proc/PID/limits` da.
- `fs.nr_open`: `RLIMIT_NOFILE` ni ko'tarish mumkin bo'lgan eng yuqori qiymat (hujjatda default 1048576, bu yerda ham 1048576).
- `fs.file-max`: butun tizim bo'yicha ochiq fayl dastaklari soni. `file-nr` uchta son beradi: ajratilgan, ajratilgan-ishlatilmagan (Linux 2.6 dan beri doim 0) va maksimum. Bu yerda `590  0  1644179`. Chegaraga yetsa kernel logida `VFS: file-max limit <son> reached` yoziladi (110-darsdagi `dmesg` bilan qidiring).

Tajriba: `ulimit -n 32` bilan Node.js'dan fayl ochamiz:

```bash
(ulimit -n 32; node -e 'const fs=require("fs"); const fds=[]; try { for (let i=0;i<100;i++) fds.push(fs.openSync("/etc/hostname","r")); } catch (e) { console.log("ochilgan:", fds.length, "xato:", e.code, e.syscall); }')
cat /proc/sys/fs/file-nr
```

```text
ochilgan: 12 xato: EMFILE open
590	0	1644179
```

Faqat 12 ta fayl ochildi (Node'ning o'zi allaqachon 20 ta deskriptor ushlab turadi), `EMFILE` berildi, lekin `file-nr` da 590 / 1644179: tizim chegarasi uzoq. `EMFILE` da `fs.file-max` ni oshirish befoyda, to'g'ri joy `RLIMIT_NOFILE` (systemd'da `LimitNOFILE=`, konteynerda `--ulimit nofile=`). Tizim chegarasi tugagan holat ENFILE xatosi bilan keladi.

Dev vositalari uchun yana bir chegara: `fs.inotify.max_user_watches` (bu mashinada 128387) va `max_user_instances` (128): inotify(7) ga ko'ra ikkalasi real foydalanuvchi ID'si bo'yicha. `webpack --watch`, `nodemon`, IDE'lar ko'p fayl kuzatganda `inotify_add_watch` `ENOSPC` bilan qaytadi (xato matni "System limit for number of file watchers reached"). Bu fayl tizimida joy tugaganini bildirmaydi.

### Xotira va yozish

`vm.swappiness` va `vm.overcommit_memory` 47- va 48-darslarda ko'rilgan: bu mashinada 60 va 0 (hujjatdagi defaultlar). Bu darsda faqat sysctl nuqtai nazaridan esda tuting: ularni "tuning ro'yxati"dan ko'chirib qo'ymang, chunki `overcommit_memory = 2` yoki `swappiness = 0` ilova xatti-harakatini keskin o'zgartiradi (`malloc` rad etilishi, xotira bosimida swap'ga munosabat).

`vm.dirty_background_ratio` (bu yerda 10) va `vm.dirty_ratio` (20): hujjatga ko'ra mavjud xotiraning foizi. Birinchisida fon flusher oqimlari yozishni boshlaydi, ikkinchisida esa yozayotgan jarayonning o'zi dirty ma'lumotni diskka yozishga majbur bo'ladi, ya'ni `write()` kutishi mumkin. Katta log yoki fayl yozadigan Node.js uchun "tasodifiy" yozish pauzalari shu bilan bog'liq bo'lishi mumkin.

`vm.max_map_count` (default 65530) jarayonning xotira xaritalari soni. Hujjat: ko'p ilova mingdan kam xarita ishlatadi. Shu mashinada Node.js jarayoni `/proc/PID/maps` da 95 qator ko'rsatdi (2000 ta 64 KB'lik `Buffer` ajratgandan keyin ham 108), ya'ni chegaradan juda uzoq. Muammo `mmap` bilan ko'p fayl ochadigan ma'lumotlar bazasi va qidiruv tizimlarida chiqadi.

### Jarayonlar: pid_max va threads-max

`kernel.pid_max` PID wrap qiymati: shu mashinada 32768, `kernel.threads-max` esa 128518 (hujjatga ko'ra boot'da shunday sozlanadiki, thread tuzilmalari RAM'ning 1/8 qismidan oshmasin). Ko'p thread yoki fork qiladigan yoki zich konteynerli node'da `pid_max` ga yetib, `fork` `EAGAIN` beradi. Ammo avvalo qaysi jarayon ko'p thread yaratayotganini topish kerak, so'ng chegarani oshirish.

## Misol: modellar va tekshiruvlar

### Laboratoriya: accept queue va portlar hisobi

Quyidagi lab yuqoridagi real o'lchovlarni qoida sifatida yozadi: navbat sig'imi `min(backlog, somaxconn) + 1` (kuzatuv: backlog 4 da `Recv-Q` 5 gacha), qolgan urinishlar overflow. Natijalar yuqoridagi `ss` va `nstat` chiqishlariga mos kelishi kerak (511, 4096, 64 va 5 + 15). Keyin portlar hisobi.

```os run
function listenQueue(backlog: number, somaxconn: number, attempts: number) {
  const sendQ = Math.min(backlog, somaxconn); // ss: Send-Q
  const capacity = sendQ + 1;                 // kuzatuv: backlog 4 -> navbat 5
  const queued = Math.min(attempts, capacity);
  return { sendQ, queued, overflow: attempts - queued };
}
console.log("Node default (511), somaxconn 4096 :", listenQueue(511, 4096, 20).sendQ, "(real ss: 511)");
console.log("backlog 10000, somaxconn 4096      :", listenQueue(10000, 4096, 20).sendQ, "(real ss: 4096)");
console.log("backlog 64, somaxconn 4096         :", listenQueue(64, 4096, 20).sendQ, "(real ss: 64)");
const stuck = listenQueue(4, 4096, 20);
console.log("backlog 4, 20 urinish:", `navbatda ${stuck.queued}, overflow ${stuck.overflow}`, "(real: 5 ulangan, ListenOverflows 15)");

function maxRate(lo: number, hi: number, timeWaitSec: number) {
  const ports = hi - lo + 1;
  return { ports, perSec: Math.round((ports / timeWaitSec) * 10) / 10 };
}
console.log("ip_local_port_range 32768-60999:", maxRate(32768, 60999, 60));
console.log("(faraz) 10000-65535 kengaytirilsa:", maxRate(10000, 65535, 60));
```

```text
Node default (511), somaxconn 4096 : 511 (real ss: 511)
backlog 10000, somaxconn 4096      : 4096 (real ss: 4096)
backlog 64, somaxconn 4096         : 64 (real ss: 64)
backlog 4, 20 urinish: navbatda 5, overflow 15 (real: 5 ulangan, ListenOverflows 15)
ip_local_port_range 32768-60999: {
  "ports": 28232,
  "perSec": 470.5
}
(faraz) 10000-65535 kengaytirilsa: {
  "ports": 55536,
  "perSec": 925.6
}
```

Model real kernel'ning to'liq tavsifi emas, ammo kuzatilgan to'rt holatni aniq takrorlaydi. Portlar hisobi esa yuqori chegara: boshqa ulanishlar ham portlarni band qiladi, shuning uchun real tezlik past bo'ladi. Muhimi mantiq: port oralig'ining kengligi TIME_WAIT davomiyligiga bo'linadi va bu reuse'siz tezlik chegarasini beradi; undan yuqori tezlik uchun ulanishlarni qayta ishlatish kerak.

### Mashq: sysctl.d qoidalarini hisoblash

Yuqorida ko'rgan qoidalar kod sifatida: bir xil nomli fayllar, nom bo'yicha tartib, izohlar va `-` hamda `/` bilan yozilgan kalitlar. `resolveSysctl(files)` yakuniy jadvalni qaytarishi kerak. Starter fayllarni `dir + name` bo'yicha tartiblaydi (noto'g'ri), bir xil nomli fayllarni birlashtirmaydi va `;` izohini bilmaydi.

```os run
type ConfFile = { dir: string; name: string; text: string };

const DIRS = ["/etc/sysctl.d", "/run/sysctl.d", "/usr/local/lib/sysctl.d", "/usr/lib/sysctl.d"];

function resolveSysctl(files: ConfFile[]): Record<string, string> {
  const out: Record<string, string> = {};
  // TODO: 1) faqat .conf; 2) bir xil nomdan eng yuqori ustuvor katalog; 3) nom bo'yicha tartiblash
  const sorted = [...files].sort((a, b) => (a.dir + a.name).localeCompare(b.dir + b.name));
  for (const f of sorted) {
    for (const raw of f.text.split("\n")) {
      const line = raw.trim();
      if (!line || line.startsWith("#")) continue;
      const i = line.indexOf("=");
      if (i < 0) continue;
      // TODO: ";" izohlari; kalit boshidagi "-" ni olib tashlang; "/" ni "." ga almashtiring
      out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  return out;
}

console.log(resolveSysctl([
  { dir: "/usr/lib/sysctl.d", name: "50-pid-max.conf", text: "kernel.pid_max = 4194304" },
  { dir: "/etc/sysctl.d", name: "10-map-count.conf", text: "# Increase\nvm.max_map_count=1048576" },
  { dir: "/etc/sysctl.d", name: "99-sysctl.conf", text: "vm.swappiness = 10" },
  { dir: "/usr/lib/sysctl.d", name: "99-sysctl.conf", text: "vm.swappiness = 60\nnet.core.somaxconn = 1024" },
]));
```

```os test
check("bir xil nom: /etc dagi 99-sysctl.conf /usr/lib dagisini butunlay almashtiradi (somaxconn yo'qoladi)", () => {
  const r = resolveSysctl([
    { dir: "/usr/lib/sysctl.d", name: "50-pid-max.conf", text: "kernel.pid_max = 4194304" },
    { dir: "/etc/sysctl.d", name: "10-map-count.conf", text: "vm.max_map_count=1048576" },
    { dir: "/etc/sysctl.d", name: "99-sysctl.conf", text: "vm.swappiness = 10" },
    { dir: "/usr/lib/sysctl.d", name: "99-sysctl.conf", text: "vm.swappiness = 60\nnet.core.somaxconn = 1024" },
  ]);
  return r["vm.swappiness"] === "10" && r["net.core.somaxconn"] === undefined && r["kernel.pid_max"] === "4194304" && r["vm.max_map_count"] === "1048576";
});
check("tartib nom bo'yicha, katalog bo'yicha emas: /usr/lib dagi 99-vendor /etc dagi 10-local dan keyin yutadi", () => {
  const r = resolveSysctl([
    { dir: "/etc/sysctl.d", name: "10-local.conf", text: "net.core.somaxconn = 2048" },
    { dir: "/usr/lib/sysctl.d", name: "99-vendor.conf", text: "net.core.somaxconn = 128" },
  ]);
  return r["net.core.somaxconn"] === "128";
});
check("/run va /usr/local/lib: bir xil nomda /run ustun, /usr/local/lib /usr/lib dan ustun", () => {
  const r = resolveSysctl([
    { dir: "/usr/lib/sysctl.d", name: "50-a.conf", text: "x.a = lib" },
    { dir: "/usr/local/lib/sysctl.d", name: "50-a.conf", text: "x.a = local" },
    { dir: "/run/sysctl.d", name: "50-b.conf", text: "x.b = run" },
    { dir: "/usr/local/lib/sysctl.d", name: "50-b.conf", text: "x.b = local" },
  ]);
  return r["x.a"] === "local" && r["x.b"] === "run";
});
check("fayl ichida keyingi qator yutadi; ; va # izohlari, bo'sh va = siz qatorlar tashlanadi", () => {
  const r = resolveSysctl([
    { dir: "/etc/sysctl.d", name: "50-a.conf", text: "; izoh\n# izoh\n\nbuzuq qator\na.b = 1\na.b = 2" },
  ]);
  return r["a.b"] === "2" && Object.keys(r).length === 1;
});
check("qiymat ichidagi bo'shliq saqlanadi, chetlari kesiladi", () => {
  const r = resolveSysctl([{ dir: "/etc/sysctl.d", name: "50-p.conf", text: "  net.ipv4.ip_local_port_range =  32768   60999  " }]);
  return r["net.ipv4.ip_local_port_range"] === "32768   60999";
});
check("kalit: boshidagi - olinadi va / nuqtaga almashadi; .conf bo'lmagan fayl hisobga olinmaydi", () => {
  const r = resolveSysctl([
    { dir: "/etc/sysctl.d", name: "50-k.conf", text: "-vm.swappiness = 5\nnet/core/somaxconn = 512" },
    { dir: "/etc/sysctl.d", name: "README.sysctl", text: "vm.swappiness = 99" },
  ]);
  return r["vm.swappiness"] === "5" && r["net.core.somaxconn"] === "512" && r["-vm.swappiness"] === undefined;
});
```

Starter ikki katalogdagi bir xil nomli fayllarni qo'shib yuboradi, `/etc` dagi hamma narsani `/usr/lib` dagidan oldin qo'llaydi (nom emas, yo'l bo'yicha), `;` izohini qiymat deb o'qiydi va `-` hamda `/` kalitlarini tuzatmaydi. Tuzatish: avval nom bo'yicha eng yuqori ustuvor katalogni tanlang (`DIRS` dagi indeks), keyin faqat `name` bo'yicha tartiblang, qator tahlilida `;` va kalit normalizatsiyasini qo'shing.

## Qachon qo'llamaslik kerak

- **Ilovani tuzatish o'rniga sysctl ni o'zgartirmang.** Accept queue to'lgan bo'lsa va sabab event loop'ning bloklanishi bo'lsa, `somaxconn` ni 65535 qilish muammoni yashiradi: kechikish ortadi, navbat kattalashadi, mijozlar baribir uzoq kutadi. Avval ilovani profilingdan o'tkazing (106-109-darslar).
- **O'lchovsiz o'zgartirmang.** Har sysctl o'zgarishidan oldin aniq ko'rsatkich bo'lishi kerak: `ListenOverflows`, `EMFILE`, `dmesg` dagi xabar, `ss` dagi Recv-Q. Ko'rsatkich yo'q bo'lsa, "ehtimol foydali" qiymat foyda bermaydi, ammo xavf tug'diradi.
- **Konteynerda host parametrlarini o'zgartirishga urinmang.** Namespace'siz parametrlar (`vm.*`, ko'p `kernel.*`) butun host'ga tegadi, shuning uchun konteynerlarda ular odatda yopiq. Ularni host darajasida (node konfiguratsiyasi, DaemonSet, cloud-init) o'zgartiring.
- **`tcp_tw_reuse` va shunga o'xshash "himoya" parametrlarini ko'r-ko'rona o'zgartirmang.** Hujjatning o'zi `tcp_tw_reuse` haqida mutaxassis maslahatisiz tegmaslikni aytadi; ildiz sabab (ulanish qayta ishlatilmayapti) ilovada.
- **`vm.overcommit_memory`, `panic_on_oom`, `kernel.panic` kabilarni "tuning" sifatida qo'ymang.** Ular xatolar paytida tizim xatti-harakatini o'zgartiradi (xotira rad etilishi, avtomatik reboot): ularni faqat ongli xavf strategiyasi sifatida qo'llang (110-dars).
- **Shaxsiy ishlab chiqish mashinasining sozlamalarini production'ga ko'chirmang.** `fs.inotify.max_user_watches` ni IDE uchun oshirish productionda kerak emas.

## Production'da

- **Sozlamalarni versiyalang.** `/etc/sysctl.d/90-nodeapp.conf` kabi bitta fayl, har qatorda izoh: nega, qaysi o'lchov asosida, qachon ko'rib chiqish kerak. Fayl konfiguratsiya boshqaruvi (Ansible, cloud-init, image) orqali tarqatiladi, qo'lda tahrirlanmaydi.
- **Qo'llanishni tekshiring.** `sysctl --system` dan keyin yoki deploy smoke-test'ida `sysctl KALIT` bilan amaldagi qiymatni o'qing, chunki fayl yozilgani amal qilishini kafolatlamaydi (yuqoridagi `max_map_count` va `pid_max` holati).
- **Namespace chegarasini bilib oling.** Docker `docker run --sysctl net.core.somaxconn=1024` bilan namespaced parametrlarni konteyner uchun beradi. Kubernetes'da pod `securityContext.sysctls` da namespaced parametrlarni beradi, ba'zilari "unsafe" hisoblanib kubelet'da alohida ruxsat talab qiladi. Namespace'siz parametrlarni node'ning o'zida sozlang.
- **Ulanishlarni oldindan tejang.** Chiquvchi so'rovlar uchun keep-alive va pool: portlar va TIME_WAIT muammosi shunda umuman paydo bo'lmaydi. Kiruvchi tomonda event loop lag metrikasi (`monitorEventLoopDelay`) va `ListenOverflows` o'sishini alert qiling.
- **Chegaralarni birga ko'ring.** `RLIMIT_NOFILE`, `fs.nr_open`, `fs.file-max` va ilovaning bir vaqtdagi ulanishlari soni uzviy: ulanish pool o'lchamini va deskriptor chegarasini birga rejalashtiring. systemd'da `LimitNOFILE=` bilan bering.
- **Hodisalarni log bilan bog'lang.** `VFS: file-max limit reached`, `nf_conntrack: table full`, `TCP: request_sock_TCP: Possible SYN flooding` kabi xabarlar kernel logida chiqadi: `dmesg`/`journalctl -k` bilan qidiring (110-dars), keyin tegishli sysctl ga qarang.
- **O'zgartirishni rollback qilish mumkin bo'lsin.** `sysctl -w` ni oldin eski qiymatni yozib olib bajaring (`OLD=$(sysctl -n KALIT)`): kerak bo'lsa darhol qaytarasiz. Bu darsdagi barcha tajribalar shunday qilingan (`vm.swappiness` 60 ga qaytarilgan).

## Xulosa

- `sysctl` - `/proc/sys` dagi fayllar: `vm.swappiness` = `/proc/sys/vm/swappiness`. Yozishni kernel tekshiradi (`Invalid argument`), mavjud bo'lmagan kalit `cannot stat` beradi.
- `sysctl -w` qiymatni reboot'gacha o'zgartiradi. Doimiylik uchun `/etc/sysctl.d/*.conf` kerak, uni `systemd-sysctl` yoki `sysctl --system` / `-p` yuklashi shart: fayl yozilgani qo'llanishni kafolatlamaydi (bu mashinada `max_map_count` va `pid_max` fayldan farq qiladi).
- sysctl.d(5): bir xil nomli fayldan eng yuqori ustuvor katalog (`/etc` > `/run` > `/usr/local/lib` > `/usr/lib`) qoladi, so'ng hamma fayl nomi bo'yicha tartiblanadi va keyingisi yutadi.
- Doira turlicha: `net.*` ning ko'pi network namespace bo'yicha (host o'zgarmaydi), `fs.inotify.*` foydalanuvchi bo'yicha, `RLIMIT_NOFILE` jarayon bo'yicha, `vm.*` va `kernel.*` ko'pincha butun tizim.
- Accept queue: backlog `net.core.somaxconn` bilan cheklanadi (Node default 511; 10000 so'ralsa 4096), navbat to'lsa `ListenOverflows` o'sadi. Sabab odatda bloklangan event loop, chegara emas.
- Port oralig'i 28232 ta, TIME_WAIT 60 s: reuse'siz tezlik chegarasi 470.5 ulanish/s. Yechim keep-alive va pool.
- `EMFILE` ko'pincha `RLIMIT_NOFILE`, `ENFILE` esa `fs.file-max` bilan bog'liq, `ENOSPC` inotify'da `fs.inotify.max_user_watches` bilan.
- Qoida: aniq ko'rsatkichsiz parametrni o'zgartirmang, o'zgartirishdan oldin eski qiymatni yozing, natijani qayta o'lchang va sozlamani versiyalangan faylda izoh bilan saqlang.
