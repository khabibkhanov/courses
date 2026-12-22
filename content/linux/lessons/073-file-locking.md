---
n: 73
slug: file-locking
title: "File locking: flock va fcntl"
summary: "Ikki jarayon bir faylga yozsa nima bo'ladi va qulfni kim, qachon qaytaradi. Linux'da ikki oila bor: butun faylga `flock(2)` (egasi open file description) va byte oralig'iga `fcntl(2)` (POSIX qulf: egasi jarayon, boshqa fd yopilsa ham yo'qoladi; OFD qulf bu kamchilikni tuzatadi). Qulflar advisory: ularga rioya qilmagan jarayonni kernel to'xtatmaydi. Real C dasturi bilan fork, ikkinchi open va close xatti-harakati o'lchanadi, `flock(1)`, `lslocks` va `/proc/locks` ko'rsatiladi. Laboratoriyada qulf jadvali modeli, lost update'ni qulf bilan bartaraf etish va oraliq konfliktini tekshirish mashqi bor."
duration: 60
sources:
  - id: man-flock
    note: "flock(2): LOCK_SH, LOCK_EX, LOCK_NB, LOCK_UN; open file description bilan bog'lanish; NFS tafsilotlari"
  - id: man-fcntl
    note: "fcntl(2): POSIX record locks, OFD locks (3.15 dan), deadlock aniqlash, mandatory locking 5.15 dan yo'q"
  - id: man-flock1
    note: "flock(1): -n, -w, -x, lock fayl bilan buyruq o'rash, chiqish kodlari"
  - id: man-lslocks
    note: "lslocks: ustunlar (COMMAND, PID, TYPE, MODE, M, START, END, PATH)"
quiz:
  - q: "Ota jarayon `flock(fd, LOCK_EX)` qildi, so'ng `fork()` chaqirdi. Bola o'sha meros qolgan `fd` bilan `flock(fd, LOCK_EX | LOCK_NB)` chaqirdi va 0 oldi, lekin yangi `open()` bilan ochgan boshqa fd'da `EWOULDBLOCK` oldi. Nega?"
    options:
      - "Kernel bolani qulf egasining davomi deb biladi: egalik ota PID'idan o'tadi"
      - "Qulf inode'ga ulangan, meros fd esa inode'ga kirishda tekshiruvdan o'tmaydi"
      - "Meros fd ota bilan bir open file description, `open()` esa yangi"
      - "`LOCK_NB` meros fd'da konfliktni tekshirmaydi va 0 qaytarib, qulfni olmaydi"
    answer: 2
    explain: "`flock()` qulfi open file description bilan bog'liq: dup yoki fork bilan nusxalangan fd'lar bir xil qulfni ko'radi va uni o'zgartirishi mumkin. Yangi `open()` yangi description beradi va u boshqa 'egalik' sanaladi, shuning uchun konflikt chiqadi. Qulf jarayonga ham, to'g'ridan-to'g'ri faylga ham emas, description'ga tegishli."
  - q: "Servis `fcntl(F_SETLK)` bilan konfiguratsiya faylini qulfladi. Keyin bir kutubxona o'sha faylni ichki ravishda `open()` qilib, o'qib, `close()` qildi. Shundan keyin boshqa jarayon xuddi shu faylni muvaffaqiyatli qulfladi. Nima bo'ldi va qanday qilib oldini olish mumkin?"
    options:
      - "POSIX qulf jarayonniki: istalgan fd yopilsa tushadi, `F_OFD_SETLK` yordam beradi"
      - "`close()` avtomatik `fsync` qilib, qulfni tozalaydi: `O_SYNC` oldini oladi"
      - "Ikkinchi jarayon root sifatida qulfni chetlab o'tdi: fayl ruxsatini cheklash"
      - "`F_SETLK` qulfi vaqtinchalik va muddati tugadi: `F_SETLKW` bilan oldi olinadi"
    answer: 0
    explain: "POSIX record lock'lar (jarayon, inode) juftligiga bog'langan va jarayon shu fayl uchun istalgan fd'ni yopganda hammasi yo'qoladi. Darsdagi C tajribasida fd2 ochilib yopilgandan keyin bola qulfni oldi. OFD qulf description'ga bog'liq va bunday yo'qolmaydi (uchinchi tajriba). `root` ham advisory qulfni chetlab o'ta olmaydi: u shunchaki rioya qilmasa yozaveradi."
  - q: "Cron har daqiqa `import.sh`ni ishga tushiradi, ayrim importlar 90 soniya davom etadi. Overlap bo'lmasligi kerak. Eng ishonchli yechim qaysi?"
    options:
      - "Boshida `/tmp/import.lock` ni `touch` qilib, skript oxirida uni o'chirish"
      - "Boshida `ps | grep import` bilan eski nusxa ishlayotganini tekshirib chiqish"
      - "Cron oralig'ini 2 daqiqaga oshirish: 90 soniyalik import ulgurib tugaydi"
      - "`flock -n` bilan ishga tushirish: jarayon o'lsa qulf o'zi bo'shaydi"
    answer: 3
    explain: "Lock fayl (touch/o'chirish) crash'dan keyin stale bo'lib qoladi va tekshirish bilan yaratish orasida race bor. `flock -n` qulfni description'da ushlaydi: jarayon qanday tugamasin, kernel qulfni qaytaradi. `-n` qulf band bo'lsa darhol chiqish kodi 1 bilan chiqadi (darsdagi tajribada `rc=1`). `ps | grep` ham race'li."
  - q: "Ikki servis bir log faylga qulfsiz yozadi, uchinchisi shu faylni `flock(LOCK_EX)` bilan qulflab turibdi. Qulfsiz yozayotganlar nima qiladi?"
    options:
      - "`write` `EACCES` qaytaradi: kernel qulflangan faylga yozishni rad etadi"
      - "Yozishda davom etadi: qulf advisory, faqat so'raganlarga ta'sir qiladi"
      - "`write` navbatda kutadi: qulf bo'shaguncha kernel ularni bloklab turadi"
      - "Yozuvlari page cache'da ushlanib, qulf ochilgach faylga birga tushadi"
    answer: 1
    explain: "Linux qulflari advisory: faqat qulf so'rovchilar bir-birini kutadi. Qulf so'ramay `write` qilgan jarayonga hech narsa bo'lmaydi. Mandatory locking Linux 5.15'dan beri butunlay qo'llab-quvvatlanmaydi. Qulf barcha ishtirokchilar kelishuvi."
  - q: "Held qulflar: A jarayon `R[0, 100)` (o'qish, 0 dan 100 gacha), B jarayon `R[50, 150)`. Endi C jarayon `W[100, 200)` so'raydi, D jarayon esa `W[150, EOF)` so'raydi. Qaysi so'rov bloklanadi?"
    options:
      - "Ikkalasi ham ruxsat etiladi: o'qish qulflari yozishga xalaqit bermaydi"
      - "Faqat D: u EOF gacha cho'zilgani uchun A va B oraliqlariga ham tegadi"
      - "Faqat C: u B oralig'i bilan kesishadi, D esa B tugagan joydan boshlanadi"
      - "Ikkalasi ham bloklanadi: 150-bayt B ning `R[50, 150)` qulfiga kiradi"
    answer: 2
    explain: "Oraliq `[start, start+len)` yarim ochiq deb hisoblanadi: B'ning `[50,150)` oxiri 150 ni o'z ichiga olmaydi. C `[100,200)` B bilan kesishadi (100..149) va yozish o'qishga zid, shuning uchun blok. D `[150,EOF)` B bilan kesishmaydi va A bilan ham yo'q, shuning uchun ruxsat. Ikki o'qish qulfi bir-biriga zid emas."
  - q: "Ota `flock(fd, LOCK_EX)` qildi, `fork()` chaqirdi va ota `flock(fd, LOCK_UN)` bajardi. Bola o'sha `fd`ni hamon ochiq ushlab turibdi. Keyingi `flock(LOCK_EX | LOCK_NB)` boshqa jarayondan nima beradi?"
    options:
      - "0: ota qulfni bo'shatib bo'lgan"
      - "`EWOULDBLOCK`: bolada qulf qolgan"
      - "`EBADF`: umumiy fd yaroqsiz bo'lgan"
      - "`EINTR`: bola qulfni uzib qo'ygan"
    answer: 0
    explain: "Qulf open file description'ga tegishli va `LOCK_UN` description'dan qulfni olib tashlaydi. Ota va bola bir xil description'ni ulashgani uchun ota qulfni bo'shatgach, bola uchun ham qulf yo'q. Qulf faqat description'ning barcha fd'lari yopilganda (yoki `LOCK_UN` bilan) tugaydi. Shuning uchun fork'dan keyin kim qulfni ushlashini aniq belgilash kerak."
  - q: "`lslocks` chiqishida `flock  29674  FLOCK  WRITE  0  0  0  /tmp/job.lock` qatori bor. Bu qator haqida to'g'ri xulosa qaysi?"
    options:
      - "29674 faylning inode raqami, qulfni qaysi jarayon olgani esa ko'rsatilmagan"
      - "`M` ustuni 0, demak bu majburiy (mandatory) qulf va yozishni kernel to'sadi"
      - "Bu `fcntl` byte-range qulfi: faylning faqat 0-bayti yozishga band qilingan"
      - "29674 PID butun fayl bo'yicha exclusive `flock` qulfini ushlab turibdi"
    answer: 3
    explain: "`PID` ustuni (29674) qulfni ushlab turuvchi jarayon. `TYPE` ustuni `FLOCK` (`flock(2)` qulfi, POSIX bo'lsa `POSIX`, OFD bo'lsa `OFDLCK`), `MODE` - `WRITE` (exclusive), `M` ustuni 0 = advisory, `START`/`END` 0 va 0 butun fayl uchun (0 = EOF). Inode `/proc/locks`da dev:inode shaklida ko'rinadi."
task:
  title: "Qulf konfliktini tekshirish"
  prompt: |
    `conflicts(held, req)` funksiyasini yozing: fcntl uslubidagi byte-oraliq qulf so'rovi mavjud qulflar bilan to'qnashadimi, shuni aniqlaydi. Birinchi to'qnashgan qulfni qaytaradi, to'qnashuv bo'lmasa `undefined`.

    Qulf: `{ owner, type, start, len }`. `type` - `"R"` (shared, o'qish) yoki `"W"` (exclusive, yozish). Oraliq `[start, start + len)`; `len === 0` - `start`dan fayl oxirigacha (EOF), ya'ni cheksiz.

    Qoidalar:

    - bir xil `owner` qulflari bir-biri bilan to'qnashmaydi;
    - ikki `R` qulf to'qnashmaydi, kamida bittasi `W` bo'lsa va oraliqlar kesishsa to'qnashadi;
    - oraliqlar kesishishi `[a, b)` va `[c, d)` uchun `a < d && c < b`: yonma-yon `[0, 10)` va `[10, 20)` kesishmaydi.
  lang: ts
  starter: |
    type Lock = { owner: string; type: "R" | "W"; start: number; len: number };

    function conflicts(held: Lock[], req: Lock): Lock | undefined {
      // TODO: len = 0 (EOF) va bir xil owner holatlarini hisobga oling
      const end = (l: Lock) => l.start + l.len;
      return held.find((h) => (h.type === "W" || req.type === "W") && req.start < end(h) && h.start < end(req));
    }

    const held: Lock[] = [{ owner: "A", type: "R", start: 0, len: 100 }];
    console.log(conflicts(held, { owner: "B", type: "W", start: 50, len: 10 }));
  solution: |
    type Lock = { owner: string; type: "R" | "W"; start: number; len: number };

    function conflicts(held: Lock[], req: Lock): Lock | undefined {
      const end = (l: Lock) => (l.len === 0 ? Infinity : l.start + l.len);
      return held.find(
        (h) => h.owner !== req.owner && (h.type === "W" || req.type === "W") && req.start < end(h) && h.start < end(req),
      );
    }

    const held: Lock[] = [{ owner: "A", type: "R", start: 0, len: 100 }];
    console.log(conflicts(held, { owner: "B", type: "W", start: 50, len: 10 }));
  solutionNotes: |
    - `len === 0` "faylning oxirigacha" degani: oraliq oxiri cheksiz (`Infinity`). Aks holda 0 uzunlikli oraliq hech narsani kesmaydi va hammasi "ruxsat" bo'lib qoladi.
    - Bir xil egaga tegishli qulflar to'qnashmaydi: bu jarayon o'z qulfini kengaytirishi, qisqartirishi yoki turini o'zgartirishi mumkin (real fcntl'da ular birlashadi yoki bo'linadi).
    - Konflikt faqat kamida bittasi `W` bo'lsa: ikki o'qish qulfi bir oraliqda birga yashaydi.
    - Kesishish sharti `req.start < end(h) && h.start < end(req)` yarim ochiq oraliqlar uchun to'g'ri: `[0,10)` va `[10,20)` chegarada tegsa ham kesishmaydi.
  checklist:
    - "`len === 0` EOF (cheksiz oxir) deb talqin qilinadi"
    - "Bir xil owner'ning qulflari to'qnashmaydi"
    - "Ikki R qulf to'qnashmaydi, W bilan R yoki W to'qnashadi"
    - "Yonma-yon oraliqlar (oxir = boshlanish) kesishmaydi"
    - "Birinchi to'qnashgan qulf qaytariladi, bo'lmasa `undefined`"
---

## Muammo

Cron har daqiqa import skriptini ishga tushiradi, ba'zi importlar 90 soniya davom etadi va ikkita nusxa bir vaqtda bir xil qatorlarni ikki marta qayta ishlaydi. Boshqa joyda ikkita Node.js worker bitta hisoblagich faylini o'qiydi, bittaga oshiradi va yozadi: natijada bir marta o'sish yo'qoladi (lost update, 51-darsdagi race condition'ning fayl varianti). Uchinchi holat: lock-fayl yaratib ishlaydigan skript `kill -9` dan keyin "qulf" faylini qoldiradi va keyingi ishga tushish "boshqa nusxa ishlayapti" deb abadiy to'xtaydi.

Bu muammolarni fayl tizimiga tegishli bo'lmagan "ilova mantiqi" bilan hal qilib bo'lmaydi: jarayonlar orasida kelishuv mexanizmi kerak va uni jarayon o'lgandan keyin ham to'g'ri bo'shatadigan darajada kernel ushlab turishi kerak. Linux'da bu **file locking**: `flock(2)`, `fcntl(2)` (POSIX va OFD qulflar), `flock(1)` buyrug'i. Darsda har birining kimga tegishliligi, nega POSIX qulf "close"da yo'qolishi, va nimani aniq kafolatlamasligi ko'riladi. Open file description 65-darsda tushuntirilgan: fd jadvali, description va inode orasidagi ikki qatlam shu yerda hal qiluvchi.

## Asosiy g'oya

### Qulf kelishuv, himoya emas

Linux'ning ikkala oilasi ham **advisory** (maslahat beruvchi): kernel qulf jadvalini yuritadi va qulf so'ragan jarayonlarni bir-biriga nisbatan to'g'ri kutdiradi yoki rad etadi. Lekin qulf so'ramay `write()` qilgan jarayonni to'xtatmaydi. Kelishuvga hamma ishtirokchi rioya qilishi kerak. Mandatory locking (kernel I/O'ni bloklaydigan) bir vaqtlar mount opsiyasi bilan mavjud edi, lekin `fcntl(2)` ga ko'ra Linux 5.15 dan boshlab butunlay qo'llab-quvvatlanmaydi.

Ikkinchi muhim xususiyat: **qulf kernel'ga tegishli va u jarayon o'limida avtomatik bo'shaydi**. `kill -9` yoki crash'dan keyin ham qulf bo'shaydi, chunki jarayonning ochiq fayllari yopiladi. Lock-fayl (`touch`, `open(..., 'wx')`) bunga ega emas: fayl diskda qoladi (stale lock).

### Ikki oila

**`flock(2)`**: butun fayl uchun qulf. Turlari: `LOCK_SH` (shared, o'qish), `LOCK_EX` (exclusive, yozish), `LOCK_UN` (bo'shatish); `LOCK_NB` bilan band bo'lsa kutmasdan `EWOULDBLOCK` qaytaradi. Qulfning egasi **open file description**. Demak `fork` yoki `dup` bilan nusxalangan fd'lar bitta qulfni ulashadi va ularning istalgan biri uni o'zgartirishi yoki bo'shatishi mumkin. Qulf `LOCK_UN` bilan yoki description'ning barcha fd'lari yopilganda tugaydi.

**`fcntl(2)` POSIX record lock** (`F_SETLK`, `F_SETLKW`, `F_GETLK`): fayl **oraliqlari** uchun (`l_start`, `l_len`, `l_len = 0` EOF gacha). Egasi **jarayon** (PID). Bola `fork`da bu qulflarni meros olmaydi. `F_SETLKW` qulf bo'shaguncha kutadi. Kernel bu holatda deadlock'ni aniqlaydi va `EDEADLK` qaytaradi (`fcntl(2)`).

**`fcntl` OFD lock** (`F_OFD_SETLK`, `F_OFD_SETLKW`, Linux 3.15 dan): POSIX qulf bilan bir xil oraliq semantikasi, lekin egasi **open file description**. Ya'ni `flock`ning meros va "close" xatti-harakati bilan POSIX'ning oraliqlari birlashgan.

```mermaid
graph TD
    P1["jarayon 1: fd 3"] --> D1["open file description A"]
    P2["jarayon 2 (fork bola): fd 3"] --> D1
    P1b["jarayon 1: fd 4 (ikkinchi open)"] --> D2["open file description B"]
    D1 --> I["inode (fayl)"]
    D2 --> I
    I --> L["qulf jadvali: flock/OFD -> description, POSIX -> jarayon"]
```

`flock` va `fcntl` qulflari bir-biri bilan **o'zaro ta'sir qilmaydi** (mahalliy fayl tizimida alohida jadval), POSIX va OFD qulflari esa bir-biriga konflikt beradi: darsdagi uchinchi tajribada OFD qulf ushlab turilganda boshqa jarayonning POSIX so'rovi rad etildi.

## Chuqurroq: egalik, merosxo'rlik va tuzoqlar

### Taqqoslash

| Xususiyat | `flock` | POSIX (`F_SETLK`) | OFD (`F_OFD_SETLK`) |
|---|---|---|---|
| Qamrov | butun fayl | oraliq | oraliq |
| Egasi | open file description | jarayon | open file description |
| `fork` da bolaga | umumiy (bitta description) | o'tmaydi | umumiy (description) |
| Boshqa fd yopilsa | tegmaydi | **hamma qulf yo'qoladi** | tegmaydi |
| Bo'shaydi | description yopilganda yoki `LOCK_UN` | jarayon tugaganda yoki istalgan fd yopilganda | description yopilganda |
| NFS | `fcntl` byte-range sifatida emulyatsiya (2.6.12 dan) | ishlaydi | NFS'da qo'llab-quvvatlash fayl tizimiga bog'liq |

(NFS qatori `flock(2)` manidan; OFD qulflarining NFS qo'llab-quvvatlashi bu darsda tekshirilmagan.)

### POSIX qulf tuzog'i

POSIX standarti qulfni jarayonga bog'laydi va jarayon faylning istalgan fd'sini yopganda qulf o'chadi. Kutubxona ichida (konfiguratsiya o'qish, `getpwnam`, ma'lumotlar bazasi drayveri) o'sha faylni ochib-yopish ilovaning o'z qulfini jimgina yo'q qiladi. Shu sababli ko'p ma'lumotlar bazasi drayverlari faylni jarayonda bir marta ochib, fd'larni o'zlari boshqaradi. Zamonaviy dasturlarda ko'pincha OFD qulflar yoki `flock` afzal ko'riladi (portativlik muhim bo'lsa POSIX'ga tushiladi).

### fork va qulf

`flock` qulfi fork'dan keyin ikki jarayon ulashadigan bitta narsa. Ota `LOCK_UN` qilsa qulf ikkalasi uchun ham yo'qoladi. Teskarisi ham muhim: ota tugasa va bola ochiq fd'ni ushlab tursa, qulf bola yopmaguncha qoladi. `flock file -c "cmd &"` kabi buyruqlar fon jarayoniga fd'ni meros qoldirib, kutilmagan holda qulfni uzoq ushlab turishi shundan.

### Deadlock va kutish

`F_SETLKW` bilan ikki jarayon bir-birining qulfini kutsa, kernel buni aniqlab biriga `EDEADLK` beradi. Ko'p qulfni olishning umumiy qoidasi: doim bir xil tartibda oling. `flock -w <soniya>` buyrug'i cheksiz kutish o'rniga vaqt chegarasini beradi.

### /proc/locks va lslocks

`/proc/locks` har qulf uchun bitta qator beradi: raqam, tur (`FLOCK`, `POSIX`, `OFDLCK`), `ADVISORY` yoki `MANDATORY`, rejim (`READ`/`WRITE`), qulfni ushlagan PID, `major:minor:inode` (major va minor o'n oltilik, inode o'nlik), boshlanish va tugash (`EOF`). `lslocks` shu ma'lumotni o'qib, PID dan buyruq nomini va inode'dan fayl yo'lini topadi.

## Misol: real tajribalar va model

### C dasturi: tuzoqlar o'lchandi

Bitta C dasturi uch xatti-harakatni o'lchaydi: `flock` + fork, POSIX qulf + boshqa fd yopilishi, OFD qulf + boshqa fd yopilishi. Har tekshiruvni bola jarayon bajaradi (qulf egasidan alohida jarayon bo'lishi kerak).

```c
#define _GNU_SOURCE
#include <fcntl.h>
#include <stdio.h>
#include <string.h>
#include <errno.h>
#include <sys/file.h>
#include <sys/wait.h>
#include <unistd.h>

static const char *P = "/tmp/l73/data";

static void child_try_flock(const char *label, int inherited_fd) {
    pid_t p = fork();
    if (p == 0) {
        int fd = inherited_fd >= 0 ? inherited_fd : open(P, O_RDWR);
        int r = flock(fd, LOCK_EX | LOCK_NB);
        printf("  %-34s flock(LOCK_EX|LOCK_NB) = %d %s\n", label, r, r ? strerror(errno) : "");
        _exit(0);
    }
    waitpid(p, NULL, 0);
}

static void child_try_posix(const char *label) {
    pid_t p = fork();
    if (p == 0) {
        int fd = open(P, O_RDWR);
        struct flock fl = { .l_type = F_WRLCK, .l_whence = SEEK_SET, .l_start = 0, .l_len = 0 };
        int r = fcntl(fd, F_SETLK, &fl);
        printf("  %-34s fcntl(F_SETLK, F_WRLCK) = %d %s\n", label, r, r ? strerror(errno) : "");
        _exit(0);
    }
    waitpid(p, NULL, 0);
}

int main(void) {
    setvbuf(stdout, NULL, _IONBF, 0);
    int fd = open(P, O_RDWR | O_CREAT | O_TRUNC, 0644);
    puts("1) flock: ota LOCK_EX ushlab turibdi");
    flock(fd, LOCK_EX);
    child_try_flock("bola, yangi open()", -1);
    child_try_flock("bola, meros qolgan fd", fd);
    int fd2 = open(P, O_RDWR);
    int r2 = flock(fd2, LOCK_EX | LOCK_NB);
    printf("  %-34s flock(LOCK_EX|LOCK_NB) = %d %s\n", "ota, ikkinchi open()", r2, r2 ? strerror(errno) : "");
    close(fd2);
    flock(fd, LOCK_UN);

    puts("2) fcntl (POSIX) qulfi: boshqa fd yopilganda yo'qoladi");
    struct flock fl = { .l_type = F_WRLCK, .l_whence = SEEK_SET, .l_start = 0, .l_len = 0 };
    fcntl(fd, F_SETLK, &fl);
    child_try_posix("fd2 ochilmagan");
    fd2 = open(P, O_RDWR);
    close(fd2);
    child_try_posix("fd2 ochilib yopilgandan keyin");
    fl.l_type = F_UNLCK; fcntl(fd, F_SETLK, &fl);

    puts("3) OFD qulfi (F_OFD_SETLK): fd2 yopilsa ham qoladi");
    struct flock ofd = { .l_type = F_WRLCK, .l_whence = SEEK_SET, .l_start = 0, .l_len = 0, .l_pid = 0 };
    fcntl(fd, F_OFD_SETLK, &ofd);
    fd2 = open(P, O_RDWR);
    close(fd2);
    child_try_posix("fd2 ochilib yopilgandan keyin");
    return 0;
}
```

```text
1) flock: ota LOCK_EX ushlab turibdi
  bola, yangi open()                 flock(LOCK_EX|LOCK_NB) = -1 Resource temporarily unavailable
  bola, meros qolgan fd              flock(LOCK_EX|LOCK_NB) = 0 
  ota, ikkinchi open()               flock(LOCK_EX|LOCK_NB) = -1 Resource temporarily unavailable
2) fcntl (POSIX) qulfi: boshqa fd yopilganda yo'qoladi
  fd2 ochilmagan                     fcntl(F_SETLK, F_WRLCK) = -1 Resource temporarily unavailable
  fd2 ochilib yopilgandan keyin      fcntl(F_SETLK, F_WRLCK) = 0 
3) OFD qulfi (F_OFD_SETLK): fd2 yopilsa ham qoladi
  fd2 ochilib yopilgandan keyin      fcntl(F_SETLK, F_WRLCK) = -1 Resource temporarily unavailable
```

Natijalar: (1) bola o'z yangi `open()`ida va ota o'zining ikkinchi `open()`ida `EWOULDBLOCK` (`Resource temporarily unavailable`) oldi: yangi description - yangi "ega". Meros qolgan fd bilan esa 0: u ota bilan bitta description. (2) POSIX qulf yangi `open()`dan so'ng ham turdi, lekin ota **boshqa** fd'ni (`fd2`) ochib yopgach, qulf yo'qoldi va bola uni oldi. (3) OFD qulf bilan `fd2` yopilgach ham so'rov rad etildi.

### flock(1), lslocks va /proc/locks

Cron wrapper'i bilan bir xil holat: bitta jarayon `flock -x job.lock sleep 4` bilan qulfni ushlab turadi, ikkinchi urinishlar:

```bash
(flock -x /tmp/l73/job.lock sleep 4) &
flock -n /tmp/l73/job.lock echo "oldim"; echo "rc=$?"
flock -w 1 /tmp/l73/job.lock echo ok; echo "rc=$?"
cat /proc/locks
lslocks -o COMMAND,PID,TYPE,SIZE,MODE,M,START,END,PATH
stat -c 'inode=%i' /tmp/l73/job.lock
```

```text
rc=1
rc=1
2: FLOCK  ADVISORY  WRITE 29674 fe:00:852148 0 EOF
COMMAND           PID  TYPE SIZE MODE  M START END PATH
flock           29674 FLOCK      WRITE 0     0   0 /tmp/l73/job.lock
inode=852148
```

(Chiqish qisqartirilgan: `/proc/locks` va `lslocks`dan bu fayl qatorlari qoldirilgan, tizimning boshqa qulflari tushirilgan.) `-n` va `-w 1` (1 soniya kutgach) ikkalasi chiqish kodi 1 bilan tugadi: `flock(1)` qulf olinmaganini shunday bildiradi. `/proc/locks`dagi `fe:00` o'n oltilik `major:minor` (254:0) va `852148` aynan `stat`dagi inode. Ushlab turuvchi jarayon PID 29674 `flock` buyruq o'zi.

### Laboratoriya: qulf jadvali modeli

C tajribasini modelda takrorlaymiz. Model: jarayonlar, fd jadvali, open file description va uchta turdagi qulf. POSIX qulf egasi jarayon (shu fayldagi istalgan fd yopilganda yo'qoladi), flock va OFD qulflarining egasi description. Bu model real `flock` va `fcntl` qoidalarining bir qismini qamraydi: oraliqlar, `F_GETLK` va deadlock aniqlash yo'q.

```os run
type Kind = "flock" | "posix" | "ofd";
type Lock = { kind: Kind; owner: string };
const locks: Lock[] = [];
const fdt: Record<string, Record<number, string>> = {}; // jarayon -> fd -> description
let nd = 0;
const open = (p: string, fd: number) => { fdt[p] ??= {}; fdt[p][fd] = "d" + ++nd; return fdt[p][fd]; };
const fork = (p: string, c: string) => { fdt[c] = { ...fdt[p] }; };
const ownerOf = (kind: Kind, p: string, fd: number) => (kind === "posix" ? p : fdt[p][fd]);
// flock bitta oila, posix+ofd (fcntl) ikkinchisi: ular o'zaro ta'sir qilmaydi
const fam = (k: Kind) => (k === "flock" ? "flock" : "fcntl");
function acquire(kind: Kind, p: string, fd: number) {
  const me = ownerOf(kind, p, fd);
  if (locks.some((l) => fam(l.kind) === fam(kind) && l.owner !== me)) return "EWOULDBLOCK";
  if (!locks.some((l) => l.kind === kind && l.owner === me)) locks.push({ kind, owner: me });
  return 0;
}
function close(p: string, fd: number) {
  const d = fdt[p][fd];
  delete fdt[p][fd];
  const stillOpen = Object.values(fdt).some((t) => Object.values(t).includes(d));
  // POSIX: jarayonning shu fayldagi hamma qulfi ketadi; flock/ofd: description oxirgi fd yopilganda
  for (let i = locks.length - 1; i >= 0; i--) {
    const l = locks[i];
    if ((l.kind === "posix" && l.owner === p) || (l.kind !== "posix" && l.owner === d && !stillOpen)) locks.splice(i, 1);
  }
}
const rows: { tajriba: string; natija: string | number }[] = [];
const say = (t: string, r: string | number) => rows.push({ tajriba: t, natija: r });

open("ota", 3); acquire("flock", "ota", 3);
fork("ota", "bola");
say("flock: bola meros fd bilan", acquire("flock", "bola", 3));
open("bola", 4);
say("flock: bola yangi open() bilan", acquire("flock", "bola", 4));
locks.length = 0;

acquire("posix", "ota", 3);
open("tashqi", 3);
say("POSIX: boshqa jarayon so'raydi", acquire("posix", "tashqi", 3));
open("ota", 5); close("ota", 5);
say("POSIX: ota ikkinchi fd'ni yopgach", acquire("posix", "tashqi", 3));
locks.length = 0;

acquire("ofd", "ota", 3);
open("ota", 6); close("ota", 6);
say("OFD: ota ikkinchi fd'ni yopgach", acquire("posix", "tashqi", 3));
os.table(rows);
```

```text
 tajriba                           | natija
-----------------------------------+-------------
 flock: bola meros fd bilan        | 0
 flock: bola yangi open() bilan    | EWOULDBLOCK
 POSIX: boshqa jarayon so'raydi    | EWOULDBLOCK
 POSIX: ota ikkinchi fd'ni yopgach | 0
 OFD: ota ikkinchi fd'ni yopgach   | EWOULDBLOCK
```

Model C dasturining natijasini takrorlaydi: meros qolgan fd bilan flock muvaffaqiyatli (0), yangi `open()` bilan `EWOULDBLOCK`, POSIX qulf ota ikkinchi fd'ni yopgandan keyin yo'qoladi, OFD qulf qoladi. Model bitta fayl bilan ishlaydi va qulf to'plamlari alohida: qaysi qulfning kimga tegishliligini ko'rsatadi.

### Laboratoriya: lost update va qulf

Ikki jarayon hisoblagichni "o'qi, bittaga oshir, yoz" qiladi. Qulfsiz oqimlarning barcha interleaving'larini `os.threads.explore` sanaydi, qulf bilan (`flock(LOCK_EX)` rolida `lock/unlock`) esa faqat bitta natija chiqadi.

```os run
const rmw = function* (t: any) { const v = yield t.load("n"); yield t.store("n", v + 1); };
const locked = function* (t: any) { yield t.lock("f"); const v = yield t.load("n"); yield t.store("n", v + 1); yield t.unlock("f"); };
const free = os.threads.explore({ shared: { n: 0 }, threads: [rmw, rmw] });
const safe = os.threads.explore({ shared: { n: 0 }, threads: [locked, locked] });
const show = (name: string, r: any) => ({
  variant: name,
  "yo'llar": r.runs,
  "yakuniy n": [...new Set(r.outcomes.map((o: any) => o.final.n))].sort().join(" yoki "),
});
os.table([show("qulfsiz", free), show("qulf bilan", safe)]);
```

```text
 variant    | yo'llar | yakuniy n
------------+---------+-----------
 qulfsiz    | 6       | 1 yoki 2
 qulf bilan | 2       | 2
```

Qulfsiz variantda `n` ham 1, ham 2 chiqishi mumkin: o'zgarish yo'qoladi (6 ta interleaving ichida 4 tasida). Qulf bilan faqat 2: bir vaqtda bitta jarayon kritik bo'limda. Real faylda xuddi shu rolni `flock(LOCK_EX)` bajaradi, lekin u oqimlar emas, jarayonlar orasida va fayl orqali ishlaydi.

### Mashq: qulf konfliktini tekshirish

fcntl uslubidagi so'rov mavjud qulflar bilan to'qnashadimi, shuni aniqlang. `len === 0` oraliq fayl oxirigacha ekanini unutmang.

```os run
type Lock = { owner: string; type: "R" | "W"; start: number; len: number };

function conflicts(held: Lock[], req: Lock): Lock | undefined {
  // TODO: len = 0 (EOF) va bir xil owner holatlarini hisobga oling
  const end = (l: Lock) => l.start + l.len;
  return held.find((h) => (h.type === "W" || req.type === "W") && req.start < end(h) && h.start < end(req));
}

const held: Lock[] = [{ owner: "A", type: "R", start: 0, len: 100 }];
console.log(conflicts(held, { owner: "B", type: "W", start: 50, len: 10 }));
```

```os test
const L = (owner: string, type: "R" | "W", start: number, len: number) => ({ owner, type, start, len });
check("ikki R qulf to'qnashmaydi", () => conflicts([L("A", "R", 0, 100)], L("B", "R", 10, 10)) === undefined);
check("W so'rovi kesishuvchi R bilan to'qnashadi", () => conflicts([L("A", "R", 0, 100)], L("B", "W", 99, 5))?.owner === "A");
check("bir xil owner o'z qulfi bilan to'qnashmaydi", () => conflicts([L("A", "W", 0, 50)], L("A", "W", 10, 10)) === undefined);
check("yonma-yon oraliqlar kesishmaydi", () => conflicts([L("A", "W", 0, 10)], L("B", "W", 10, 10)) === undefined);
check("len = 0 fayl oxirigacha degani", () => conflicts([L("A", "W", 100, 0)], L("B", "R", 5000, 1))?.owner === "A");
check("EOF so'rovi mavjud qulf bilan kesishadi", () => conflicts([L("A", "W", 500, 10)], L("B", "W", 0, 0))?.owner === "A");
```

## Qachon qo'llamaslik kerak

**Qulfni himoya deb hisoblash.** Advisory qulf faqat unga rioya qiladigan ishtirokchilar orasida ishlaydi. Tashqi skript yoki noto'g'ri sozlangan servis qulfsiz yozsa, hech narsa uni to'xtatmaydi. Muhim ma'lumot uchun fayl huquqlari va yagona yozuvchi arxitekturasi kerak.

**Lock-fayl (`open(..., 'wx')`, `touch`) bilan ishonchli qulf qilish.** Ular atomik yaratishni beradi, lekin crash'dan keyin o'chmaydi (stale lock) va PID tekshiruvi bilan murakkablashadi. Imkon bo'lsa `flock(1)` yoki qulf API'si; Node.js'da yadroda `flock` yo'q, shuning uchun `flock` buyrug'i bilan o'rash yoki fayl tizimi emas, ma'lumotlar bazasi (masalan PostgreSQL advisory lock) tanlanadi.

**Tarmoq fayl tizimlarida qulfga tayanish.** NFS'da `flock` byte-range qulfga emulyatsiya qilinadi, OFD va POSIX qulflarining xatti-harakati server va versiyaga bog'liq, tarmoq uzilsa qulf holati noaniq. Bir nechta host orasida kelishuv uchun tarmoq fayl tizimi qulfi o'rniga alohida koordinator (ma'lumotlar bazasi, etcd, Redis) ishonchliroq.

**POSIX qulfni kutubxonalar bilan aralashtirish.** Ilova qulflagan faylni kutubxona ochib-yopsa, qulf jimgina yo'qoladi. Yangi kodda OFD qulf yoki `flock`dan foydalaning.

**Qulfni uzoq ushlab turish.** Kritik bo'lim ichida tarmoq chaqiruvi yoki sekin I/O bo'lsa, boshqa jarayonlar kutadi. Qulfni faqat shu fayl bilan qisqa ishlash uchun ushlang, aniq timeout (`flock -w`) qo'ying.

## Production'da

- Cron'da: `flock -n /var/lock/<ish>.lock <buyruq>` va chiqish kodi 1 ni "band, o'tkazib yuborildi" deb log'ga yozish. Lock fayl `/var/lock` yoki `/run`da (tmpfs, qayta yuklashda tozalanadi).
- `lslocks` va `cat /proc/locks`: kim qaysi fayl qulfini ushlab turibdi. Qulfni kutayotgan jarayonning `MODE` ustuni oxirida `*` belgisi bo'ladi, `lslocks -o +BLOCKER` esa qulfni ushlab turuvchi PID'ni qo'shadi. `lsof <fayl>` ochiq fd'larni ko'rsatadi.
- Bola jarayon bilan ishlagan skriptlarda qulf fd'sini kerakli bo'lmagan bolaga meros qoldirmang (`close-on-exec`): fon jarayoni qulfni kutilmaganda uzoq ushlab turadi.
- Hisoblagich, state yoki tartib kerak bo'lgan fayl yozuvlari uchun qulfdan tashqari atomik almashtirish (temp fayl yozib `rename`, 69-dars) variantini ham ko'ring: u o'quvchilarni qulfsiz qoldiradi.
- Qulf muammosida tekshiring: qulf tarmoq fayl tizimidami (`findmnt -T <yo'l>`), boshqa jarayon qulfsiz yozayaptimi (`strace -f -e trace=flock,fcntl,write`), fork'dan keyin kim fd'ni ushlab turibdi (`ls -l /proc/<pid>/fd`).

## Xulosa

- Linux qulflari advisory: kernel faqat qulf so'raganlar orasida kelishtiradi, rioya qilmaganni to'xtatmaydi. Qulf kernel'ga tegishli va jarayon o'lsa avtomatik bo'shaydi (lock-fayldan afzalligi).
- `flock(2)` butun fayl, egasi open file description: `fork`/`dup` bilan nusxalangan fd'lar bitta qulfni ulashadi, yangi `open()` esa boshqa "ega".
- POSIX `fcntl` qulfi oraliq uchun, egasi jarayon: shu fayldagi istalgan fd yopilsa hamma qulf yo'qoladi. OFD qulf (`F_OFD_SETLK`, Linux 3.15 dan) oraliq va description egaligini birlashtiradi.
- `flock(1)` cron overlap'ning ishonchli yechimi: `flock -n`, chiqish kodi 1 = band. Fon jarayonlariga fd meros qolishi qulfni cho'zishi mumkin.
- Tarmoq fayl tizimlari va ko'p hostli kelishuvda qulfga tayanmang: koordinator tanlang.
- O'lchang: `lslocks`, `/proc/locks`, `strace -e trace=flock,fcntl`, `ls -l /proc/<pid>/fd`.
