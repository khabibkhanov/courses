---
n: 61
slug: unix-socket
title: "Unix domain socket va file descriptor uzatish"
summary: "Unix domain socket bitta mashina ichidagi jarayonlar orasidagi ikki tomonlama kanal: manzili fayl yo'li yoki Linux'ga xos abstract nom, sockaddr_un 110 bayt, yo'l 108 baytgacha. Pipe'dan farqi: ikki tomonlama, stream/datagram/seqpacket turlari va ancillary data orqali SCM_RIGHTS bilan ochiq fd'ni boshqa jarayonga uzatish (qabul qiluvchida fd raqami boshqa, open file description va offset umumiy, bir marta 253 tagacha fd) hamda SO_PEERCRED bilan tomonning PID/UID/GID'ini kernel'dan olish. cmsghdr baytlari, CMSG_LEN/CMSG_SPACE hizalash qoidasi laboratoriyada yig'iladi va real strace bilan solishtiriladi. Qolib ketgan socket fayli (ECONNREFUSED, EADDRINUSE), fayl ruxsatlari, Node.js handle uzatishi va systemd/Docker socket'lari."
duration: 60
sources:
  - id: man-unix
    note: "unix(7): sockaddr_un, pathname va abstract manzillar, ruxsatlar, SO_PEERCRED, SO_PASSCRED, SCM_RIGHTS, SCM_CREDENTIALS, SCM_MAX_FD"
  - id: man-cmsg
    note: "cmsg(3): cmsghdr tuzilmasi, CMSG_ALIGN, CMSG_LEN, CMSG_SPACE, CMSG_DATA, CMSG_NXTHDR"
  - id: man-socketpair
    note: "socketpair(2): nomsiz ulangan socket juftligi, Linux'da faqat AF_UNIX, SOCK_NONBLOCK va SOCK_CLOEXEC"
quiz:
  - q: "Servis qulab tushdi va uni qayta ishga tushirganda `bind: Address already in use` xatosi chiqdi, lekin portni hech kim tinglamayapti. Servis `/run/app.sock` pathname socket'ida ishlagan. Sabab va to'g'ri chora nima?"
    options:
      - "Kernel socket faylini TIME_WAIT'da 60 soniya ushlab turadi, shuncha kutish kerak"
      - "Ko'rinmas jarayon `/run/app.sock` ni hali tinglayapti, uni topib `kill -9` qilish kerak"
      - "Socket fayli qulashdan keyin qolib ketgan: `bind` dan oldin uni `unlink` qilish kerak"
      - "Fayl tizimi to'lgan va yangi socket yaratib bo'lmayapti: diskdan joy bo'shatish kerak"
    answer: 2
    explain: "Real tajribada qolgan fayl bilan `connect` ECONNREFUSED (111), `bind` EADDRINUSE (98) berdi. Pathname socket - fayl tizimida yozuv, ochiq socket yopilganda u o'zi yo'qolmaydi, `unlink` kerak (Node'da `server.close()` o'chiradi, lekin SIGKILL'dan keyin qolib ketadi). Abstract nomda fayl yo'q va oxirgi fd yopilganda nom o'zi yo'qoladi."
  - q: "`sendmsg` bilan `SCM_RIGHTS` orqali ochiq fayl fd'si boshqa jarayonga yuborildi. Qabul qiluvchi `recvmsg` dan fd 8 oldi, yuboruvchida u fd 5 edi. Qabul qiluvchi o'qiganda nima ko'radi?"
    options:
      - "Yuboruvchi to'xtagan joydan davom etadi: offset ikkala fd uchun umumiy"
      - "Faylni boshidan o'qiydi, chunki yangi fd o'z alohida offset'iga ega bo'ladi"
      - "`EBADF` oladi, chunki fd raqami boshqa jarayonda hech qanday ma'noga ega emas"
      - "Faylning alohida nusxasini o'qiydi, chunki kernel uzatishda faylni nusxalaydi"
    answer: 0
    explain: "SCM_RIGHTS fd raqamini emas, kernel ichidagi open file description'ni (offset, bayroqlar) qabul qiluvchi jadvaliga qo'shadi. Real o'lchovda yuboruvchi 7 bayt o'qib uzatdi, qabul qiluvchi (fd 8) qolgan `12345\\n` ni o'qidi. Yuboruvchi o'z fd'sini yopsa ham, qabul qiluvchidagi ishlashda davom etadi."
  - q: "Nega `sendmsg` bilan fd uzatganda ham kamida bitta bayt oddiy ma'lumot yuborish tavsiya qilinadi (stream socket'da esa shart)?"
    options:
      - "`cmsghdr` sarlavhasi iov'dan 1 bayt joy oladi, aks holda u xabarga sig'maydi"
      - "Stream'da ancillary data oddiy baytlarga bog'lanib yetkaziladi"
      - "Kernel bo'sh xabarni ko'rsa, uni xato deb hisoblab, socket'ni darhol yopadi"
      - "Fd raqami `iov` ichidagi oddiy bayt sifatida ham yuborilishi shart bo'ladi"
    answer: 1
    explain: "unix(7): Linux'da stream socket orqali ancillary data yuborish uchun kamida 1 bayt real ma'lumot kerak. Datagram'da Linux'da shart emas, ammo portativlik uchun baribir 1 bayt qo'shiladi. Tajribada bo'sh iov bilan `sendmsg` xato bermadi, lekin qabul tomonda `recvmsg` hech narsa qaytarmadi."
  - q: "Server SO_PEERCRED bilan mijoz PID/UID/GID'ini oldi va mijoz UID 0 bo'lsa ruxsat beradi. Bu nega alohida parol yoki token'dan ishonchliroq (shu socket uchun)?"
    options:
      - "Kredensialni kernel'ning o'zi beradi, mijoz uni matn kabi soxtalashtira olmaydi"
      - "UID 0 hamma tizim va namespace'da eng yuqori ruxsatni bildiradi, uni tekshirish shart emas"
      - "PID hech qachon qayta ishlatilmaydi, shuning uchun u mijozning doimiy shaxsini bildiradi"
      - "`AF_UNIX` kanali shifrlangan, shu sabab mijoz yuborgan UID yo'lda o'zgartirilmaydi"
    answer: 0
    explain: "unix(7): SO_PEERCRED qaytaradigan kredensiallar connect(), listen() yoki socketpair() chaqirilgan paytdagi haqiqiy qiymatlar va ularni kernel beradi, mijoz matn sifatida yubormaydi. Real tajribada server mijozning PID'ini (22672) to'g'ri ko'rdi. Cheklov: faqat connected stream socket'lar va socketpair uchun ishlaydi, shuningdek mijoz keyin UID'ini o'zgartirsa, qiymat connect paytidagicha qoladi."
  - q: "Ikkita jarayon uchun bitta `socketpair(AF_UNIX, SOCK_STREAM)` va ikkita `pipe()` o'rtasida asosiy farq nima?"
    options:
      - "Farq yo'q: `socketpair` ichkarida ikkita pipe, API'si ham aynan bir xil ishlaydi"
      - "`socketpair` bitta jarayon ichida ishlaydi, `fork` dan keyin bola uni ishlata olmaydi"
      - "`socketpair` ikki tomonlama va fd uzata oladi, pipe esa bir yo'nalishli"
      - "pipe ikki tomonlama va fd ham uzatadi, `socketpair` esa bir yo'nalishli kanal"
    answer: 2
    explain: "pipe(7) bir yo'nalishli, `fd[0]` faqat o'qiydi, `fd[1]` faqat yozadi. socketpair(2) nomsiz ulangan juft yaratadi: ikkala uch ikki tomonlama, `sendmsg/recvmsg` va ancillary data ishlaydi. Shu sabab Node.js `child_process` stdio va IPC kanali socketpair ishlatadi (60-darsdagi `socket:[...]` kuzatuvi)."
  - q: "Abstract socket (`@mysock`, `sun_path[0] == 0`) pathname socket'dan nimasi bilan farq qiladi va qaysi hol uchun xavfli?"
    options:
      - "Fayl yaratmaydi va fayl ruxsatlari bilan himoyalanmaydi, `chmod` qo'yib bo'lmaydi"
      - "Fayl yaratadi, ammo u shifrlangan bo'lib, unga faqat root jarayonlar ulana oladi"
      - "Fayl yaratmaydi va bir vaqtda bitta mijozni qabul qiladi, qolganlari rad etiladi"
      - "Fayl yaratmaydi va datagram rejimida ishlaydi, xabarlar yo'qolishi mumkin bo'ladi"
    answer: 0
    explain: "unix(7): abstract nom Linux'ga xos, `sun_path[0]` NUL, manzil uzunligi addrlen bilan belgilanadi, ruxsatlar ma'nosiz. `/proc/net/unix` da `@l61-abstract` ko'rinadi, fayl yo'q. Shuning uchun ularda `chmod` bilan himoya yo'q: autentifikatsiyani SO_PEERCRED bilan o'zingiz qilasiz."
  - q: "`sendmsg` ga `SCM_RIGHTS` bilan 254 ta fd berildi va u `EINVAL` bilan qaytdi, 253 ta bilan esa ishladi. Nima bu?"
    options:
      - "Jarayonning `ulimit -n` chegarasi 253 ga teng, shuning uchun 254-fd ochilmaydi"
      - "Socket buferi aynan 253 ta fd'ga mo'ljallangan va 254-si sig'may `EINVAL` beradi"
      - "254 fd orasida yopilgan bittasi bor, kernel esa shunday holatda `EINVAL` qaytaradi"
      - "Kernel'ning `SCM_MAX_FD` chegarasi: bitta xabarda ko'pi bilan 253 ta fd uzatiladi"
    answer: 3
    explain: "unix(7): `SCM_MAX_FD` qiymati 253, undan ko'p fd bilan `sendmsg` `EINVAL` beradi. Real o'lchovda 253 o'tdi, 254 `Invalid argument` (22) berdi. Ko'p fd kerak bo'lsa bir necha xabarga bo'lib yuboring."
task:
  title: "cmsghdr'ni tahlil qilish"
  prompt: |
    `recvmsg` qaytargan `msg_control` buferini baytlardan tahlil qiling. Bufer ketma-ket cmsghdr'lardan iborat (x86-64, little-endian):

    - `cmsg_len` (8 bayt), `cmsg_level` (4 bayt), `cmsg_type` (4 bayt), keyin `cmsg_len - 16` bayt ma'lumot;
    - keyingi cmsghdr `CMSG_ALIGN(cmsg_len)` (8 ga yaxlitlangan) dan keyin boshlanadi.

    Yozing:

    1. `parseCmsgs(buf)` - massiv `{ level, type, ints }`. `ints` - ma'lumot qismini 4 baytli little-endian butun sonlar sifatida o'qing (SCM_RIGHTS'da bular fd raqamlari, SCM_CREDENTIALS'da `pid, uid, gid`).
    2. `receivedFds(buf)` - faqat `level == 1` (SOL_SOCKET) va `type == 1` (SCM_RIGHTS) bo'lgan cmsg'lardagi fd'lar ro'yxati.

    Buzilgan bufer (`cmsg_len < 16` yoki bufer chegarasidan oshadi) bilan cheksiz sikl bo'lmasligi kerak: tahlilni to'xtating. Testlar real C dasturidan olingan baytlar bilan ishlaydi: `[5]` uchun 24 bayt, `SCM_RIGHTS[5]` + `SCM_CREDENTIALS(1234, 1000, 1000)` uchun 56 bayt.
  lang: ts
  starter: |
    const ALIGN = (n: number) => (n + 7) & ~7;

    function parseCmsgs(buf: Uint8Array): { level: number; type: number; ints: number[] }[] {
      const out: { level: number; type: number; ints: number[] }[] = [];
      let off = 0;
      // TODO: har cmsghdr uchun cmsg_len (u64), level (u32), type (u32) ni o'qing,
      // ma'lumot qismini 4 baytli sonlarga ajrating, off ni ALIGN(cmsg_len) ga suring.
      return out;
    }

    function receivedFds(buf: Uint8Array): number[] {
      // TODO: faqat SOL_SOCKET (1) va SCM_RIGHTS (1)
      return [];
    }

    const real = os.hex("14000000 00000000 01000000 01000000 05000000 00000000");
    console.log(JSON.stringify(parseCmsgs(real)), receivedFds(real));
  solution: |
    const ALIGN = (n: number) => (n + 7) & ~7;

    function parseCmsgs(buf: Uint8Array): { level: number; type: number; ints: number[] }[] {
      const out: { level: number; type: number; ints: number[] }[] = [];
      let off = 0;
      while (off + 16 <= buf.length) {
        const r = new os.Reader(buf, off, { little: true });
        const len = r.u64n();
        const level = r.u32();
        const type = r.u32();
        if (len < 16 || off + len > buf.length) break;
        const ints: number[] = [];
        for (let i = 16; i + 4 <= len; i += 4) {
          ints.push(new os.Reader(buf, off + i, { little: true }).u32());
        }
        out.push({ level, type, ints });
        off += ALIGN(len);
      }
      return out;
    }

    function receivedFds(buf: Uint8Array): number[] {
      return parseCmsgs(buf)
        .filter((c) => c.level === 1 && c.type === 1)
        .flatMap((c) => c.ints);
    }

    const real = os.hex("14000000 00000000 01000000 01000000 05000000 00000000");
    console.log(JSON.stringify(parseCmsgs(real)), receivedFds(real));
  solutionNotes: |
    - Har cmsghdr o'z uzunligini (`cmsg_len`) o'zida saqlaydi, shuning uchun buferni boshidan oxirigacha yurish mumkin. Keyingisiga o'tish `CMSG_ALIGN(cmsg_len)` bilan: `SCM_CREDENTIALS` 28 bayt, lekin 32 bayt joy egallaydi, `SCM_RIGHTS[5]` 20 bayt va 24 bayt joy. Oxirgi cmsg ham pad bilan tugaydi (`CMSG_SPACE`).
    - `ints` ni `cmsg_len - 16` bayt bo'yicha o'qish kerak, `CMSG_SPACE` bo'yicha emas: pad baytlari ma'lumot emas. Aks holda `[5, 0]` kabi soxta fd paydo bo'ladi.
    - `SCM_RIGHTS` va `SCM_CREDENTIALS` ma'lumotlari ikkalasi ham `int` massivi ko'rinishida, farqi `cmsg_type` da. Shu sabab `receivedFds` albatta `level` va `type` ni tekshiradi: aks holda `pid` fd bo'lib qolardi.
    - Tekshiruv `len < 16 || off + len > buf.length` bo'lmasa, `len = 0` bufer cheksiz siklga olib keladi (off o'smaydi). Real C kodida shu uchun `CMSG_NXTHDR` bufer chegarasini tekshiradi.
    - Haqiqiy dasturda fd'ni qabul qilgach, kutilmagan fd soni kelsa, ortiqchasini darhol yopish kerak: aks holda fd oqadi.
  checklist:
    - "`cmsg_len` 8 baytli little-endian son sifatida o'qiladi"
    - "Keyingi cmsg `ALIGN(cmsg_len)` dan keyin boshlanadi, `cmsg_len` o'zi emas"
    - "Ma'lumot `cmsg_len - 16` bayt bo'yicha o'qiladi (pad kirmaydi)"
    - "`receivedFds` level va type'ni tekshiradi"
    - "Buzilgan `cmsg_len` bilan sikl to'xtaydi"
---

## Muammo

Nginx ilovangizga so'rov uzatadi, lekin socket fayliga ulanishda `Permission denied` xatosi chiqadi. Ilova qulab tushgandan keyin qayta ishga tushmaydi: `Error: listen EADDRINUSE: address already in use /run/app.sock`, lekin portni hech kim tinglamayapti. Docker CLI'si `/var/run/docker.sock` ga ulanolmay `permission denied` beradi, boshqa foydalanuvchi esa muammosiz ishlaydi. Node.js `cluster` rejimida ishchilar bitta tinglovchi portni qanday bo'lishadi, `sshd` yoki brauzer sandbox'i esa ochiq faylni boshqa jarayonga qanday topshiradi?

Bularning hammasi bir mexanizm: **Unix domain socket**. Ma'lumot tarmoq stack'idan o'tmaydi, bitta mashina ichida kernel orqali to'g'ridan-to'g'ri ko'chadi, manzil esa IP:port emas, fayl tizimidagi yo'l. Bu darsda socket manzili nima ekanini, nega qulagan servisdan keyin fayl qolib ketishini va eng muhimi, socket orqali **ochiq fd'ni** boshqa jarayonga uzatishni (SCM_RIGHTS) ko'ramiz. Pipe (60-dars) bir yo'nalishli va fd uzata olmaydi, shuning uchun u yerda tugagan joydan davom etamiz.

## Asosiy g'oya

### Unix domain socket nima

**Unix domain socket** - bitta kompyuter ichidagi jarayonlar uchun socket API'si (`socket`, `bind`, `listen`, `accept`, `connect`, `send`, `recv`), lekin manzil oilasi `AF_UNIX`. TCP'dan farqi: paketlar, IP, port, tarmoq kartasi va firewall bu yerda yo'q, kernel baytlarni bir jarayonning yuborish buferidan ikkinchisining qabul buferiga ko'chiradi. Dasturchi uchun kod deyarli bir xil: faqat manzil `struct sockaddr_un` bo'ladi.

Pipe bilan farqi uchta:

- **ikki tomonlama**: bitta socket fd'idan ham o'qiladi, ham yoziladi (pipe'da ikkita fd va bir yo'nalish);
- **tur tanlanadi**: `SOCK_STREAM` (bayt oqimi, TCP kabi), `SOCK_DGRAM` (xabar chegarasi saqlanadi) va `SOCK_SEQPACKET` (chegarali va ulangan);
- **ancillary data** (yordamchi ma'lumot): oddiy baytlar bilan birga fd'larni yoki jarayon kredensiallarini uzatish.

Xabar chegarasi farqi darrov ko'rinadi. Python'da `socketpair` ga ikki marta `send` qildik (`aaa`, so'ng `bbbb`):

```text
STREAM: b'aaabbbb'
DGRAM: b'aaa' b'bbbb'
SEQPACKET: b'aaa' b'bbbb'
```

Stream birlashtirib berdi (pipe kabi bayt oqimi), datagram va seqpacket esa har `send` ni alohida xabar sifatida saqladi.

### Manzil: fayl yo'li yoki abstract nom

`struct sockaddr_un` ikki qismdan iborat: 2 baytlik `sun_family` (`AF_UNIX` = 1) va 108 baytlik `sun_path`. Butun tuzilma 110 bayt (real `sizeof` shu). Ikki xil nom bor:

- **pathname socket**: `sun_path` oddiy NUL bilan tugaydigan fayl yo'li. `bind` fayl tizimida maxsus tur (`s`) fayl yaratadi. Yo'l 108 baytdan uzun bo'lmasligi kerak (Python `AF_UNIX path too long` xatosini berdi).
- **abstract socket**: `sun_path[0]` NUL bayt, nom keyingi baytlar, uning uzunligini `addrlen` belgilaydi. Fayl tizimida hech narsa yaratilmaydi. Bu Linux'ga xos kengaytma. Ko'rinishi `/proc/net/unix` da `@` bilan boshlanadi.

Pathname socket fayl tizimi qoidalariga bo'ysunadi: `ls -l` da `srwxr-xr-x`, ruxsatlar ishlaydi. unix(7) bo'yicha ulanish uchun socket faylga yozish ruxsati va uni o'z ichiga olgan katalogda qidirish (x) ruxsati kerak. Nginx'dagi `Permission denied` shu: nginx foydalanuvchisi socket'ga yozolmaydi. Docker socket'i ham shu sabab `docker` guruhiga yoziladi.

### socketpair va kernel buferi

`socketpair(AF_UNIX, SOCK_STREAM, 0, sv)` nom bermasdan, allaqachon ulangan ikkita socket fd'sini qaytaradi. Linux'da `socketpair` faqat `AF_UNIX` bilan ishlaydi. Odatda `fork()` dan oldin chaqiriladi va ota-bola ikki tomonlama kanal oladi: `sv[0]` ota, `sv[1]` bola uchun. Node.js `child_process.fork()` ning IPC kanali ham shunday: quyida strace'da ko'ramiz.

## Chuqurroq: cmsghdr, SCM_RIGHTS va kredensiallar

### Ancillary data tuzilmasi

`sendmsg(2)` va `recvmsg(2)` oddiy `send` dan farqli, `struct msghdr` oladi: `msg_iov` oddiy baytlar, `msg_control` esa **ancillary data** buferi. Bu bufer ketma-ket `struct cmsghdr` yozuvlaridan iborat (x86-64'da 16 bayt):

```text
cmsg_len    size_t  (8 bayt)  header + ma'lumot uzunligi, padsiz
cmsg_level  int     (4 bayt)  SOL_SOCKET = 1
cmsg_type   int     (4 bayt)  SCM_RIGHTS = 1, SCM_CREDENTIALS = 2
cmsg_data   [cmsg_len - 16 bayt]  header'dan keyin, 8 ga yaxlitlangan joyda tugaydi
```

Hizalash qoidasi uchta makroda: `CMSG_LEN(n)` = header + n (padsiz, `cmsg_len` ga shu yoziladi), `CMSG_SPACE(n)` = header + n ni 8 ga yaxlitlab (bufer ajratishda shu kerak), `CMSG_ALIGN` yaxlitlashning o'zi. Quyidagi ikkala tuzilmaning baytlari real C dasturidan chiqarilgan: `sockaddr_un` `/tmp/l61/s.sock` uchun `01 00 2f 74 6d 70 ...` (family `01 00`, keyin yo'l, oxirida NUL), cmsghdr `[5]` uchun `14000000 00000000 01000000 01000000 05000000 00000000`.

### SCM_RIGHTS: fd uzatish

`cmsg_type = SCM_RIGHTS` bo'lsa, `cmsg_data` fd raqamlari massivi. Kernel `sendmsg` paytida har fd'ning ostidagi **open file description** (offset, bayroqlar, fayl obyekti) ga havola oladi, `recvmsg` da esa qabul qiluvchi jarayonning fd jadvalida yangi, bo'sh raqam bilan shu obyektga ko'rsatadigan yozuv yaratadi. Natija:

- fd **raqami** o'zgaradi (yuboruvchida 5, qabul qiluvchida 8 bo'ldi), chunki raqam jarayonga xos;
- open file description **umumiy**: offset ham umumiy, yuboruvchi o'qigan joydan qabul qiluvchi davom etadi;
- yuboruvchi o'z fd'sini `close()` qilsa ham, qabul qiluvchidagi ishlayveradi (fd 65-darsdagi `dup`/`fork` bilan bir xil mantiq);
- bir xabarda ko'pi bilan `SCM_MAX_FD` = 253 ta fd (254 `EINVAL` berdi).

Stream socket'da ancillary data oddiy ma'lumotga bog'lanib yetkaziladi, shuning uchun kamida 1 bayt oddiy ma'lumot yuborilishi kerak. Bo'sh `iov` bilan `sendmsg` xato bermadi, lekin qabul tomonda `recvmsg` hech narsa olmadi (real tajriba). Shuning uchun amalda doim 1 bayt (masalan `"F"`) qo'shiladi. unix(7) bo'yicha bu amal boshqa jarayonning fd jadvaliga `dup` qilishga teng. Qabul buferi kichik bo'lsa (yoki umuman yo'q bo'lsa) ancillary data qirqiladi yoki tashlanadi, ortiqcha fd'lar qabul qiluvchida avtomatik yopiladi (`RLIMIT_NOFILE` oshib ketganda ham shunday).

`fork()` ham fd'larni meros qoldiradi, lekin ota-bola munosabati kerak va butun jadval ko'chadi. SCM_RIGHTS esa tanlangan **bitta** fd'ni bir-biriga bog'liq bo'lmagan, hatto keyinroq ishga tushgan jarayonga uzatadi. Shu sabab uni privilege separation (ochiq faylni imtiyozli jarayon ochadi, ishchi jarayonga beradi), systemd socket activation (systemd tinglovchi socket'ni ochib, xizmatga fd 3 sifatida beradi) va zero-downtime restart'larda ishlatiladi.

### Kredensiallar: SO_PEERCRED va SCM_CREDENTIALS

Pathname socket ruxsatlari faqat "kim ulana oladi" ni hal qiladi. Server ulangan tomon **kim** ekanini ham bilishi kerak bo'lsa, kernel beradi:

- `SO_PEERCRED` (`getsockopt`): ulangan stream socket yoki socketpair uchun `struct ucred { pid, uid, gid }`. Qiymatlar `connect()`, `listen()` yoki `socketpair()` chaqirilgan paytdagi kredensiallar.
- `SO_PASSCRED` + `SCM_CREDENTIALS`: har xabarda yuboruvchining kredensiallari ancillary data sifatida keladi. Kernel ularni tekshiradi: oddiy jarayon faqat o'z PID/UID/GID'ini yubora oladi.

Bu soxtalashtirib bo'lmaydigan autentifikatsiya: mijoz "men root" deb yozmaydi, kernel aytadi. Real tajribada server mijoz PID'ini to'g'ri ko'rdi (22672, uid 0, gid 0, laboratoriya konteyneri root bilan ishlaydi).

## Misol: manzil, cmsghdr va fd uzatish modeli

`os.Kernel` modelida socket yo'q, shuning uchun ikkita laboratoriya baytlar bilan ishlaydi (`os.Writer` va `os.hexdump`), uchinchisi esa fd uzatishning offset qoidasini fork bilan ko'rsatadi. Birinchi laboratoriya ikkala manzil turini `sockaddr_un` baytlariga aylantiradi.

```os run
// sockaddr_un: 2 bayt family (little-endian) + sun_path
function sockaddr(path: string) {
  const w = new os.Writer({ little: true });
  w.u16(1);                                   // AF_UNIX = 1
  if (path.startsWith("@")) {                 // abstract: sun_path[0] = 0, NUL yo'q
    w.u8(0).ascii(path.slice(1));
  } else {
    w.ascii(path).u8(0);                      // oddiy yo'l: oxirida NUL
  }
  return w.toBytes();
}
for (const p of ["/tmp/l61/s.sock", "@l61-abstract"]) {
  const a = sockaddr(p);
  console.log(`${p}  addrlen = ${a.length}`);
  console.log(os.hexdump(a));
}
```

```text
/tmp/l61/s.sock  addrlen = 18
0000: 0100 2f74 6d70 2f6c 3631 2f73 2e73 6f63  ../tmp/l61/s.soc
0010: 6b00                                     k.
@l61-abstract  addrlen = 15
0000: 0100 006c 3631 2d61 6273 7472 6163 74    ...l61-abstract
```

Birinchi qatordagi `01 00` - `AF_UNIX`, keyin `/tmp/l61/s.sock` va NUL: `addrlen` = 2 + 15 + 1 = 18 (real C dasturidagi 18 bayt bilan bir xil). Abstract nomda `01 00` dan keyin darrov `00` (nom boshlanishi), nom matni va NUL yo'q: uzunlikni `addrlen` aytadi (2 + 1 + 12 = 15). Aynan shu sabab abstract nomning o'rtasida NUL bo'lishi mumkin, uning `/proc/net/unix` dagi ko'rinishi esa `@` bilan boshlanadi.

Ikkinchi laboratoriya `SCM_RIGHTS` xabarining `msg_control` baytlarini yig'adi va makrolarning qiymatlarini chiqaradi.

```os run
// CMSG makrolari (x86-64: size_t = 8 bayt, hizalash 8)
const ALIGN = (n: number) => (n + 7) & ~7;
const HDR = 16;                                  // sizeof(struct cmsghdr)
const CMSG_LEN = (n: number) => HDR + n;         // header + ma'lumot (padsiz)
const CMSG_SPACE = (n: number) => HDR + ALIGN(n); // padli to'liq joy
console.log("data uzunligi:  0   1   4   8  12");
console.log("CMSG_LEN:   ", [0, 1, 4, 8, 12].map((n) => String(CMSG_LEN(n)).padStart(3)).join(" "));
console.log("CMSG_SPACE: ", [0, 1, 4, 8, 12].map((n) => String(CMSG_SPACE(n)).padStart(3)).join(" "));

function rights(fds: number[]) {
  const w = new os.Writer({ little: true });
  const len = CMSG_LEN(4 * fds.length);
  w.u32(len).u32(0);                              // cmsg_len (size_t = 8 bayt)
  w.u32(1);                                        // cmsg_level = SOL_SOCKET
  w.u32(1);                                        // cmsg_type  = SCM_RIGHTS
  for (const fd of fds) w.u32(fd);                 // CMSG_DATA: int massiv
  w.zeros(CMSG_SPACE(4 * fds.length) - len);       // oxirgi pad
  return w.toBytes();
}
for (const fds of [[5], [5, 6, 7]]) {
  const b = rights(fds);
  console.log(`fd ${JSON.stringify(fds)} -> ${b.length} bayt`);
  console.log(os.hexdump(b));
}
```

```text
data uzunligi:  0   1   4   8  12
CMSG_LEN:     16  17  20  24  28
CMSG_SPACE:   16  24  24  24  32
fd [5] -> 24 bayt
0000: 1400 0000 0000 0000 0100 0000 0100 0000  ................
0010: 0500 0000 0000 0000                      ........
fd [5,6,7] -> 32 bayt
0000: 1c00 0000 0000 0000 0100 0000 0100 0000  ................
0010: 0500 0000 0600 0000 0700 0000 0000 0000  ................
```

Bir fd uchun `cmsg_len` = 0x14 = 20 (16 + 4), lekin bufer 24 bayt: oxirgi 4 bayt pad. Uch fd uchun 0x1c = 28, bufer 32 bayt. Bu baytlar `gcc` bilan yig'ilgan haqiqiy C dasturining chiqishi bilan bir xil (`14000000 00000000 01000000 01000000 05000000 00000000` va `1c000000 ...`), ya'ni laboratoriya modeli to'g'ri. `CMSG_LEN(4) = 20`, `CMSG_SPACE(4) = 24`, `CMSG_SPACE(12) = 32` ham real C va Python qiymatlari bilan mos keldi.

Uchinchi laboratoriya fd uzatishning eng muhim qoidasini ko'rsatadi: open file description va offset umumiy. Modelda SCM_RIGHTS yo'q, lekin `fork` ham aynan shunday umumiy description beradi, farqi faqat qaysi fd'lar o'tishida.

```os run
const fs = new os.fs.FileSystem();
fs.writeFile("/secret.txt", "parol: 12345\n");
const k = new os.Kernel({ fs });
k.spawn(function* parent(sys) {
  const fd = yield sys.open("/secret.txt", "r");
  const head = yield sys.read(fd, 7);
  yield sys.write(1, `ota: fd ${fd}, o'qidi ${JSON.stringify(head)}\n`);
  yield sys.fork(function* child(s) {
    const rest = yield s.read(fd, 50);
    yield s.write(1, `bola: fd ${fd}, o'qidi ${JSON.stringify(rest)}\n`);
    return 0;
  }, "child");
  yield sys.wait();
  return 0;
}, { name: "parent" });
k.run();
```

```text
ota: fd 3, o'qidi "parol: "
bola: fd 3, o'qidi "12345\n"
```

Ota 7 bayt o'qidi (`parol: `), bola esa `12345\n` ni o'qidi: u fayl boshidan emas, ota to'xtagan joydan boshladi. Bu fd uzatishda ham xuddi shunday. Real Linux'da SCM_RIGHTS bilan o'lchovni qaytardik: ota fd 5 dan 7 bayt o'qib uzatdi, qabul qiluvchi (unda fd raqami 8) `12345\n` ni o'qidi. Modelda fork bola fd raqamini ham saqlaydi (3), SCM_RIGHTS'da esa qabul qiluvchining o'z bo'sh raqami berilgan.

### Real Linux'da kuzatuv

Hamma natijalar shu muhitdan (kernel 6.18.44, Python 3.13, Node v22.23.5). Avval fd uzatish: ota fayl ochadi, 7 bayt o'qiydi va `sendmsg` bilan bolaga beradi. Bola oldin `/dev/null` ni 3 marta ochib qo'ygan, shuning uchun uning fd raqamlari ota bilan mos kelmaydi.

```bash
python3 fdpass2.py
```

```text
ota: fd = 5, oldin 7 bayt o'qidi: b'parol: '
bola: kelgan fd = 8, o'qiydi: b'12345\n'
```

Fd raqami o'zgardi (5 -> 8), offset esa umumiy bo'lib qoldi. Xuddi shu uzatishni `strace` bilan ko'rsak, yadro ko'radigan `cmsghdr` aniq ko'rinadi:

```bash
strace -f -e trace=sendmsg,recvmsg ./l61pass
```

```text
sendmsg(3, {msg_name=NULL, msg_namelen=0, msg_iov=[{iov_base="X", iov_len=1}], msg_iovlen=1, msg_control=[{cmsg_len=20, cmsg_level=SOL_SOCKET, cmsg_type=SCM_RIGHTS, cmsg_data=[5]}], msg_controllen=24, msg_flags=0}, 0) = 1
recvmsg(4, {msg_name=NULL, msg_namelen=0, msg_iov=[{iov_base="X", iov_len=1}], msg_iovlen=1, msg_control=[{cmsg_len=20, cmsg_level=SOL_SOCKET, cmsg_type=SCM_RIGHTS, cmsg_data=[5]}], msg_controllen=24, msg_flags=0}, 0) = 1
```

`cmsg_len=20`, `msg_controllen=24`, `iov` da bir bayt `X`: darsdagi qoidalarning hammasi. (Bu dastur bitta jarayonda ikkala socketpair uchini ishlatgani uchun qabul qilingan fd ham 5 bo'ldi.) Node.js ham xuddi shu mexanizmni ishlatadi: `child_process.fork()` socketpair ochadi va `child.send(msg, server)` tinglovchi socket fd'sini SCM_RIGHTS bilan bolaga beradi (`cluster` shunga tayanadi). Ota `srv` ni yuborganda strace:

```bash
strace -f -e trace=sendmsg,recvmsg,socketpair -o st.txt node parent.js
```

```text
8723  socketpair(AF_UNIX, SOCK_STREAM|SOCK_CLOEXEC, 0, [22, 23]) = 0
8723  sendmsg(22, {msg_name=NULL, msg_namelen=0, msg_iov=[{iov_base="{\"cmd\":\"NODE_HANDLE\",\"type\":\"net"..., iov_len=57}], msg_iovlen=1, msg_control=[{cmsg_len=20, cmsg_level=SOL_SOCKET, cmsg_type=SCM_RIGHTS, cmsg_data=[21]}], msg_controllen=24, msg_flags=0}, 0) = 57
8738  recvmsg(3, {msg_name=NULL, msg_namelen=0, msg_iov=[{iov_base="{\"cmd\":\"NODE_HANDLE\",\"type\":\"net"..., iov_len=65536}], msg_iovlen=1, msg_control=[{cmsg_len=20, cmsg_level=SOL_SOCKET, cmsg_type=SCM_RIGHTS, cmsg_data=[22]}], msg_controllen=24, msg_flags=MSG_CMSG_CLOEXEC}, MSG_CMSG_CLOEXEC) = 57
```

Ota (PID 8723) fd 21 ni yubordi, bola (PID 8738) o'zining fd 22 sini oldi, `MSG_CMSG_CLOEXEC` bilan (qabul qilingan fd `exec` da yopilsin). Oddiy ma'lumot - JSON `NODE_HANDLE` xabari: aynan "kamida bir bayt oddiy ma'lumot" qoidasi.

Endi socket fayli. Server socket'ni ochib, bog'lanib yopilgan, lekin `unlink` qilinmagan holat (qulagan servis modeli). `connect` va `bind` xatolari:

```bash
python3 stale.py
```

```text
fayl qoldi: True
connect: Connection refused 111
bind: Address already in use 98
yo'q fayl connect: No such file or directory 2
abstract bind ok; fayl bor: False
00000000c15f7aeb: 00000002 00000000 00010000 0001 01 266029 @l61-abstract
```

Uch xil xato uch xil holat: fayl bor, lekin tinglovchi yo'q (`ECONNREFUSED`, 111), fayl bor va yangi `bind` (`EADDRINUSE`, 98), fayl umuman yo'q (`ENOENT`, 2). Abstract nom fayl yaratmadi, `/proc/net/unix` da `@l61-abstract` sifatida turibdi. Node.js'da `server.close()` socket faylini o'chirdi (`closed; file exists: false`), lekin SIGKILL yoki qulashdan keyin fayl qoladi. Ruxsatlarni ham Node'da ko'ramiz: HTTP serverni socket faylida ishga tushirib, `chmod 660` qildik va `curl --unix-socket` bilan so'radik:

```bash
node http.js & curl -s --unix-socket /tmp/l61/http.sock http://localhost/; ls -l /tmp/l61/http.sock
```

```text
listening /tmp/l61/http.sock 660
salom unix
srw-rw---- 1 root root 0 Dec 15 18:07 /tmp/l61/http.sock
```

Socket fayl turi `s`, ruxsatlari `srw-rw----`. `ss -xlp` jarayon fd'sini ko'rsatadi, `/proc/<pid>/fd` dagi `socket:[267142]` esa `ss` dagi Inode bilan mos:

```bash
ss -xlp | grep hold; ls -l /proc/$HP/fd | grep socket
```

```text
u_str LISTEN 0      5          /tmp/l61/hold.sock 267142            * 0    users:(("python3",pid=24209,fd=3))
lrwx------ 1 root root 64 Dec 15 18:07 0 -> socket:[268133]
lrwx------ 1 root root 64 Dec 15 18:07 3 -> socket:[267142]
```

Va `SO_PEERCRED` tajribasi: server ulangan mijozning PID'ini `getsockopt` bilan oldi, mijoz o'z PID'ini alohida chop etdi:

```text
client pid 22672
peer pid==client pid: 22672 uid 0 gid 0
```

### Mashq: cmsghdr'ni tahlil qilish

`recvmsg` qaytargan `msg_control` buferini baytlardan o'qing: `parseCmsgs` har cmsghdr'ni ajratsin, `receivedFds` esa faqat SCM_RIGHTS fd'larini qaytarsin.

```os run
const ALIGN = (n: number) => (n + 7) & ~7;

function parseCmsgs(buf: Uint8Array): { level: number; type: number; ints: number[] }[] {
  const out: { level: number; type: number; ints: number[] }[] = [];
  let off = 0;
  // TODO: har cmsghdr uchun cmsg_len (u64), level (u32), type (u32) ni o'qing,
  // ma'lumot qismini 4 baytli sonlarga ajrating, off ni ALIGN(cmsg_len) ga suring.
  return out;
}

function receivedFds(buf: Uint8Array): number[] {
  // TODO: faqat SOL_SOCKET (1) va SCM_RIGHTS (1)
  return [];
}

const real = os.hex("14000000 00000000 01000000 01000000 05000000 00000000");
console.log(JSON.stringify(parseCmsgs(real)), receivedFds(real));
```

```os test
const one = os.hex("14000000 00000000 01000000 01000000 05000000 00000000");
const two = os.hex("14000000 00000000 01000000 01000000 05000000 00000000 1c000000 00000000 01000000 02000000 d2040000 e8030000 e8030000 00000000");
const three = os.hex("1c000000 00000000 01000000 01000000 05000000 06000000 07000000 00000000");
check("bitta SCM_RIGHTS: fd 5", () => JSON.stringify(receivedFds(one)) === "[5]");
check("ikki cmsg ajratiladi (ALIGN bo'yicha o'tish)", () => parseCmsgs(two).length === 2);
check("ikkinchisi SCM_CREDENTIALS: pid, uid, gid", () => {
  const c = parseCmsgs(two)[1];
  return c.type === 2 && JSON.stringify(c.ints) === "[1234,1000,1000]";
});
check("credentials fd hisoblanmaydi", () => JSON.stringify(receivedFds(two)) === "[5]");
check("uch fd, pad ma'lumot emas", () => JSON.stringify(receivedFds(three)) === "[5,6,7]");
check("cmsg_len = 0 bufer cheksiz sikl bermaydi", () => parseCmsgs(new Uint8Array(24)).length === 0);
```

## Qachon qo'llamaslik kerak

Unix domain socket faqat bitta mashinada ishlaydi. Boshqa host'dagi jarayon bilan gaplashish uchun TCP kerak. Konteynerlar orasida socket fayl umumiy volume orqali ulashiladi, lekin bu ruxsat va SELinux/AppArmor qoidalari bilan chambarchas bog'liq: `docker.sock` ni konteynerga mount qilish hostni to'liq boshqarishga teng ekanini unutmang.

Oddiy ota-bola oqimi uchun pipe ham yetadi (60-dars): ikki tomonlama kanal, fd uzatish yoki kredensiallar kerak bo'lmasa, soddaroq. Aksincha, shell pipeline'dagi `|` ni socketpair'ga almashtirmang.

Noto'g'ri tasavvurlar: "socket yopilsa fayl ham o'chadi" (yo'q, pathname socket'ni `unlink` qilish kerak); "SCM_RIGHTS fd raqamini yuboradi" (yo'q, open file description'ga havola o'tadi va raqam yangi); "abstract socket xavfsizroq" (aksincha, ruxsat tekshiruvi yo'q, o'zingiz SO_PEERCRED bilan tekshirasiz); "fd uzatish faylni nusxalaydi" (yo'q, offset umumiy). Fd uzatilgan jarayon undan nusxalash uchun emas, ish bajarish uchun foydalanadi: uzatilgan fd'ga ishonmang, ustida `fstat` bilan turini tekshiring.

## Production'da

Nginx, PHP-FPM, PostgreSQL va Docker odatda socket fayllaridan foydalanadi. Ruxsat xatolarida `ls -ld` ni socket fayliga va uning har bir ota katalogiga qo'llang (x ruxsati kerak), `namei -l /run/app.sock` butun yo'lni ko'rsatadi. Kim ulanayotganini `ss -xp` va `lsof -U` ko'rsatadi, `/proc/net/unix` esa abstract nomlarni ham beradi.

Servis tomonida: ishga tushishda eski socket faylni `unlink` qiling (yoki systemd `.socket` unit'i bilan socket activation ishlating: systemd tinglovchini ochib saqlaydi, servis qayta ishga tushganda ulanishlar yo'qolmaydi). Socket faylining egasi va rejimini `chmod`/`chown` bilan aniq qo'ying va faylni `umask` ga tayanmasdan yarating. Kredensialga asoslangan avtorizatsiya kerak bo'lsa SO_PEERCRED ishlating, lekin PID qayta ishlatilishi mumkinligini unutmang: ulangan paytda olingan qiymatni keyingi uzoq ishlarda ishlatmang.

Fd uzatishda: uzatilgan fd'ni darhol `FD_CLOEXEC` qiling (`MSG_CMSG_CLOEXEC` bilan qabul qiling), kutilgan sondan ortiq fd kelsa hammasini yoping (aks holda fd oqishi bo'ladi), va bir xabarga 253 tadan ko'p fd sig'maydi. Docker'da hostning `/var/run/docker.sock` ini ulashgan konteyner root huquqiga ega bo'ladi: bunday mount'dan qoching yoki socket proxy qo'ying.

## Xulosa

- Unix domain socket - bitta mashina ichida kernel orqali ishlaydigan ikki tomonlama kanal. Manzil `sockaddr_un` (110 bayt, yo'l 108 bayt): fayl yo'li yoki abstract nom (`sun_path[0] = 0`, fayl yo'q, Linux'ga xos). Turlari stream, datagram, seqpacket; `socketpair` nomsiz ulangan juft beradi.
- Pathname socket fayl tizimida yashaydi: ruxsatlar ishlaydi, `close()` uni o'chirmaydi. Qulagandan keyin qolgan fayl `ECONNREFUSED` (connect) va `EADDRINUSE` (bind) beradi, `unlink` yoki socket activation kerak.
- SCM_RIGHTS ochiq fd'ni boshqa jarayonga uzatadi: raqam o'zgaradi, open file description va offset umumiy. Bir xabarda 253 tagacha fd, stream'da kamida 1 bayt oddiy ma'lumot. `cmsghdr` 16 bayt, `CMSG_LEN` padsiz, `CMSG_SPACE` 8 ga yaxlitlangan (24, 32).
- SO_PEERCRED va SCM_CREDENTIALS kernel tasdiqlagan PID/UID/GID beradi: soxtalashtirib bo'lmaydi.
- Node.js `child_process.fork()` socketpair va SCM_RIGHTS bilan handle uzatadi (strace'da ko'rindi). Diagnostika: `ss -xlp`, `lsof -U`, `/proc/net/unix`, `/proc/<pid>/fd` dagi `socket:[inode]`.
