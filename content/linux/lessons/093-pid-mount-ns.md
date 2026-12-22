---
n: 93
slug: pid-mount-ns
title: "PID va mount namespace, pivot_root"
summary: "PID namespace jarayonga ikki raqam beradi (konteynerda PID 1, hostda 48211) va namespace init'iga maxsus qoidalar qo'yadi: handler'siz signal e'tiborsiz qoladi, init o'lsa hamma SIGKILL oladi, orphan'lar init'ga o'tadi. Mount namespace mount nuqtalari ro'yxatini ajratadi; mount propagation (private va shared) real o'lchanadi. pivot_root bilan root almashtirilishi, chroot'dan farqi va /old ni umount -l qilish real rootfs'da ko'rsatiladi. Laboratoriyada PID 1 signal qoidalari, propagation va pivot_root'ning mount jadvalini qayta yozishi modellanadi."
duration: 55
sources:
  - id: man-pid-namespaces
    note: "Namespace init'i (PID 1) qoidalari, signal cheklovi, SIGKILL/SIGSTOP istisnosi, orphan'larni qabul qilish, ichma-ich chuqurlik chegarasi 32"
  - id: man-mount-namespaces
    note: "Mount namespace, propagation turlari (shared, private, slave, unbindable), mount va umount ta'siri"
  - id: man-pivot-root
    note: "pivot_root cheklovlari: new_root mount nuqtasi, put_old new_root ichida, shared propagation bo'lmasligi, EINVAL va EBUSY"
  - id: man-nsenter
    note: "nsenter bilan konteyner PID va mount namespace'lariga kirish (setns)"
quiz:
  - q: "Konteynerda Node.js jarayoni `CMD [\"node\", \"server.js\"]` bilan PID 1 bo'lib ishlayapti va kodda `SIGTERM` uchun handler yo'q. `docker stop` 10 soniya kutib, keyin konteynerni o'ldiradi. Nega?"
    options:
      - "Node.js `SIGTERM` signalini qabul qilmaydi, u faqat `SIGINT` ga javob beradi"
      - "Namespace init'iga handler'siz signal yetkazilmaydi, shuning uchun `SIGTERM` yutiladi"
      - "`docker stop` avval `SIGKILL` yuboradi, `SIGTERM` esa 10 soniyalik taymerdan keyin"
      - "Konteyner ichiga tashqaridan yuborilgan signal'lar namespace chegarasidan o'tmaydi"
    answer: 1
    explain: "Namespace init'i uchun kernel handler'siz signal'larni e'tiborsiz qoldiradi (default harakat, masalan terminate, bajarilmaydi). Faqat `SIGKILL` va `SIGSTOP` ancestor namespace'dan majburan yetkaziladi. Yechim: `process.on('SIGTERM', ...)` yozish yoki `docker run --init` (tini) ishlatish. Oddiy jarayon sifatida Node.js `SIGTERM` da default harakat bilan to'xtaydi, PID 1 sifatida esa yo'q."
  - q: "`ps -eo pid,ppid,stat,comm` konteynerda PID 1 `node` va uning bir nechta `Z` holatidagi `sh` bolalarini ko'rsatdi. Muammo qayerda va nima qilish kerak?"
    options:
      - "Zombie'larni `kill -9` bilan o'ldirish kerak, shunda jadvaldagi yozuv yo'qoladi"
      - "Zombie'larni hostdagi `systemd` yig'ishi kerak, demak host sozlamasi noto'g'ri"
      - "Zombie'lar RSS band qilmaydi va PID olmaydi, shuning uchun hech narsa kerak emas"
      - "Orphan'lar PID 1 ga o'tadi, `node` esa `wait()` qilmaydi: tini kabi init kerak"
    answer: 3
    explain: "Ota o'lgan bola namespace'ning init'iga reparent bo'ladi, init uning exit status'ini `wait` bilan olmaguncha jarayon zombie bo'lib turadi. Zombie'ni `kill -9` bilan o'ldirib bo'lmaydi: u allaqachon tugagan, faqat exit status'i o'qilishini kutadi. Zombie xotira kam oladi, lekin PID jadvalidagi yozuvni band qiladi: ko'payib ketsa `fork` `EAGAIN` beradi. Tini kabi kichik init faqat shuni (va signal uzatishni) qiladi."
  - q: "Konteyner ichida `ps aux` hostdagi hamma jarayonni ko'rsatdi, lekin `echo $$` 1 qaytardi. Nega bunday bo'lishi mumkin?"
    options:
      - "Yangi PID namespace'da `/proc` qayta mount qilinmagan, host procfs'i ko'rinyapti"
      - "Jarayon hali ham host PID namespace'ida, `$$` esa shell'ning o'z ichki hisoblagichi"
      - "`ps` ro'yxatni `/proc` dan emas, kernel'ning global jadvalidan syscall bilan oladi"
      - "Docker image'dagi `ps` o'rniga hostning `ps` dasturini ulab qo'yadi, u host'ni ko'radi"
    answer: 0
    explain: "`/proc` mount qilinganda procfs mount qiluvchi jarayonning PID namespace'ini eslab qoladi. Mount namespace'ni ajratmay yoki `--mount-proc` ni qo'ymay `unshare --pid` ishlatsangiz, `getpid` yangi raqamni beradi, lekin `ps` eski `/proc` ni o'qiydi. Shu sabab konteyner runtime'i PID va mount namespace'larini birga yaratadi va `/proc` ni yangidan mount qiladi."
  - q: "Mount namespace yaratganingizdan keyin ichida `mount -t tmpfs none /data` qildingiz, lekin hostda ham `/data` ostida tmpfs paydo bo'ldi. Qaysi holat bu natijani beradi?"
    options:
      - "`unshare --mount` default'i bilan yaratilgan va hamma mount private bo'lgan"
      - "Ota mount `shared` bo'lib, namespace `--propagation unchanged` bilan yaratilgan holat"
      - "Tmpfs xotirada turgani uchun hamma mount namespace'larda doim birdek ko'rinadi"
      - "Root'siz user namespace ishlatilgan, u mount'larni to'g'ridan-to'g'ri hostga yozadi"
    answer: 1
    explain: "Shared mount peer group tashkil qiladi: unda yangi mount hamma peer'larga (boshqa namespace'dagi nusxalariga ham) tarqaladi. `unshare` default'da hamma narsani rekursiv private qiladi, shuning uchun bu bo'lmaydi. Docker bind mount'larida `rshared` propagation'ni aynan shu maqsadda (host mount'larini konteynerga tarqatish) tanlash mumkin va u xavfli."
  - q: "Runtime yangi rootfs ga o'tmoqchi: `pivot_root /tmp/rootfs /tmp/rootfs/old` `EINVAL` berdi. `/tmp/rootfs` oddiy katalog, mount nuqtasi emas. Eng kichik tuzatish?"
    options:
      - "`pivot_root` o'rniga `chroot /tmp/rootfs` ishlatish: natija va izolyatsiya bir xil"
      - "`put_old` sifatida `/tmp/rootfs/old` o'rniga to'g'ridan-to'g'ri `/` ni berish"
      - "`/tmp/rootfs` ni o'ziga `mount --bind` qilib, avval mount nuqtasiga aylantirib olish"
      - "`pivot_root` ni yangi mount namespace'dan tashqarida, host tomonida chaqirish"
    answer: 2
    explain: "`new_root` mount nuqtasi bo'lishi shart. Oddiy katalogni o'zining ustiga bind mount qilib mount nuqtasiga aylantirish standart usul. `put_old` `new_root` ichida bo'lishi kerak, `/` bo'la olmaydi. Chroot boshqa mexanizm: u faqat jarayonning root yo'lini o'zgartiradi, eski root mount'i esa kernel'da qoladi va izolyatsiya bermaydi."
  - q: "`pivot_root` dan keyin runtime `umount -l /old` bajaradi. Nega oddiy `umount /old` yetmaydi va `-l` nimani o'zgartiradi?"
    options:
      - "`-l` eski root'dagi fayllarni ham o'chiradi, oddiy `umount` esa ularni qoldiradi"
      - "Oddiy `umount` doim muvaffaqiyatli bo'ladi, `-l` uni faqat tezlashtiradi xolos"
      - "Band mount'larda `EBUSY` chiqadi, `-l` esa ularni daraxtdan darhol uzadi"
      - "`-l` band fayllarni ochgan jarayonlarni o'ldirib, keyin mount'ni bo'shatadi"
    answer: 2
    explain: "Eski root ostida `/proc`, `/sys`, `/dev` kabi ichma-ich mount'lar bo'ladi va ular band bo'lishi mumkin (cwd, ochiq fd), shuning uchun oddiy `umount` `EBUSY` bilan rad etishi mumkin. Lazy umount (`-l`) ularni namespace'ning nomlar daraxtidan darhol olib tashlaydi, haqiqiy bo'shatishni esa oxirgi foydalanuvchi ketgach bajaradi. Shu bilan konteyner hostning fayl tizimini ko'rmay qoladi."
task:
  title: "pivot_root ning mount jadvalini qayta yozishi"
  prompt: |
    `pivotRoot(mounts, newRoot, putOld)` funksiyasini yozing. `mounts` - mount namespace'dagi mount nuqtalari ro'yxati (`{ target, src }`). `pivot_root(2)` shu ro'yxatni quyidagicha o'zgartiradi:

    1. `newRoot` ro'yxatda mount nuqtasi sifatida bo'lishi shart, aks holda `EINVAL` xatosi (`throw new Error("EINVAL")`).
    2. `putOld` `newRoot` ning o'zi yoki uning ichidagi yo'l bo'lishi shart, aks holda `EINVAL`. Prefiksni qator sifatida emas, yo'l chegarasi bo'yicha solishtiring: `/tmp/root2` `/tmp/root` ichida emas.
    3. `newRoot` ostidagi mount'lar yangi root'ga nisbiy yo'lni oladi (`newRoot` ning o'zi `/` bo'ladi).
    4. Qolgan mount'lar (eski root va boshqalar) `putOld` ning `newRoot`ga nisbiy yo'li ostiga ko'chadi: eski `/` shu yo'lning o'ziga, `/proc` esa `<yo'l>/proc` ga aylanadi.

    Natija yangi massiv, kirish o'zgarmaydi; tartib saqlanadi.
  lang: ts
  starter: |
    type Mnt = { target: string; src: string };

    function pivotRoot(mounts: Mnt[], newRoot: string, putOld: string): Mnt[] {
      // TODO: newRoot mount nuqtasi ekanini va putOld newRoot ichida ekanini tekshiring (aks holda EINVAL),
      // keyin har mount'ning target'ini yangi root ko'rinishiga o'tkazing.
      return mounts;
    }

    const before: Mnt[] = [
      { target: "/", src: "/dev/vda" },
      { target: "/proc", src: "proc" },
      { target: "/tmp/l93root", src: "/dev/vda" },
      { target: "/tmp/l93root/proc", src: "proc" },
    ];
    console.log(pivotRoot(before, "/tmp/l93root", "/tmp/l93root/old").map((m) => `${m.target} <- ${m.src}`).join("\n"));
  solution: |
    type Mnt = { target: string; src: string };

    function pivotRoot(mounts: Mnt[], newRoot: string, putOld: string): Mnt[] {
      const under = (p: string, root: string) => p === root || p.startsWith(root + "/");
      if (!mounts.some((m) => m.target === newRoot)) throw new Error("EINVAL");
      if (!under(putOld, newRoot)) throw new Error("EINVAL");
      const rel = putOld.slice(newRoot.length) || "/";
      return mounts.map((m) => {
        if (under(m.target, newRoot)) return { ...m, target: m.target.slice(newRoot.length) || "/" };
        return { ...m, target: m.target === "/" ? rel : rel + m.target };
      });
    }

    const before: Mnt[] = [
      { target: "/", src: "/dev/vda" },
      { target: "/proc", src: "proc" },
      { target: "/tmp/l93root", src: "/dev/vda" },
      { target: "/tmp/l93root/proc", src: "proc" },
    ];
    console.log(pivotRoot(before, "/tmp/l93root", "/tmp/l93root/old").map((m) => `${m.target} <- ${m.src}`).join("\n"));
  solutionNotes: |
    - `pivot_root` mount nuqtalari daraxtini qayta ildizlaydi: yangi root ostidagi mount'lar yo'lning boshidagi prefiksini yo'qotadi, eski root esa `put_old` ostiga "osiladi". Fayllar ko'chirilmaydi, faqat mount'larning yo'l nomlari o'zgaradi.
    - Prefiks tekshiruvi yo'l chegarasi bo'yicha: `startsWith(root + "/")` yoki teng. Oddiy `startsWith(root)` `/tmp/l93root2` ni ham ichkarida deb hisoblaydi.
    - `newRoot` eski daraxtda mount nuqtasi bo'lishi shart; oddiy katalog bo'lsa runtime oldin uni o'ziga bind mount qiladi.
    - Eski `/` ning yangi yo'li `put_old` dan `new_root` ni ayirgan qism (`/old`). Runtime keyin shu yo'lni `umount -l` bilan olib tashlaydi va konteyner hostni ko'rmaydi.
  checklist:
    - "newRoot mount nuqtasi emas bo'lsa EINVAL"
    - "putOld newRoot ichida bo'lmasa EINVAL (yo'l chegarasi bilan)"
    - "newRoot ostidagi mount'lar nisbiy yo'lga o'tadi, newRoot o'zi `/`"
    - "Eski `/` va uning mount'lari putOld nisbiy yo'li ostiga ko'chadi"
    - "Kirish massivi o'zgarmaydi"
---

## Muammo

Kubernetes'da Node.js servisingiz `SIGTERM` olgandan keyin 30 soniya hech narsa qilmaydi va pod `SIGKILL` bilan o'ldiriladi: ochiq ulanishlar uziladi, navbatdagi xabarlar yo'qoladi. Boshqa bir servisda `ps` konteyner ichida o'nlab `<defunct>` jarayonlarni ko'rsatadi, vaqt o'tgan sari `fork` xato bera boshlaydi. Uchinchi holat: dasturchi konteyner ichida `ps aux` ishga tushiradi va hostdagi hamma jarayonni ko'radi, ammo `echo $$` baribir `1` deydi.

Bu uchala hodisaning ildizi bitta: konteyner ichidagi birinchi jarayon oddiy jarayon emas, PID namespace'ning init'i. Konteynerning `/` katalogi esa image'dan olingan fayllar to'plami bo'lib, host fayl tizimidan mount namespace va `pivot_root` yordamida ajratilgan. Bu darsda ikki namespace'ni (92-darsda umumiy ko'rinishini ko'rdingiz) batafsil, real tizimda isbotlab ko'ramiz.

## Asosiy g'oya

### PID namespace: ikki raqam, bitta jarayon

PID namespace jarayon ID'larining alohida raqamlar fazosini beradi. Yangi namespace'dagi birinchi jarayon PID 1 oladi va shu namespace'ning init'i bo'ladi. Namespace'lar daraxt hosil qiladi (nesting chuqurligi 32 dan oshmaydi): jarayon o'z namespace'ida va har bir ajdod namespace'ida alohida PID'ga ega, pastga qarab ko'rinadi, yuqoriga qarab ko'rinmaydi. Hostda `grep NSpid /proc/<pid>/status` shu zanjirni ko'rsatadi: chapdan o'ngga eng tashqi namespace'dan eng ichkigacha.

```mermaid
flowchart TB
    subgraph root["root PID namespace"]
        A["runtime: PID 2"]
        B["node: PID 3"]
        C["worker: PID 4"]
    end
    subgraph child["konteyner PID namespace"]
        B2["node: PID 1 (init)"]
        C2["worker: PID 2"]
    end
    B -.-> B2
    C -.-> C2
    A --> B
    B --> C
```

Muhim qoidalar (`pid_namespaces(7)`):

- Jarayonning PID namespace'i yaratilgandan keyin o'zgarmaydi. `unshare(CLONE_NEWPID)` va `setns` faqat keyin yaratiladigan **bolalar** uchun namespace almashtiradi; shu sabab `unshare --pid` doim `--fork` bilan ishlatiladi.
- Namespace init'i o'lsa, kernel namespace ichidagi hamma jarayonga `SIGKILL` yuboradi.
- Ota o'lgan bola namespace init'iga o'tadi (reparent). Init uni `wait` qilmasa, u zombie bo'lib qoladi.
- Init'ga **handler o'rnatilmagan** signal yetkazilmaydi: namespace ichidagi jarayonlardan ham, ota namespace'dan ham. Faqat `SIGKILL` va `SIGSTOP` ota namespace'dan majburan yetadi. Bu init'ni tasodifan o'ldirishdan himoya qiladi, lekin Node.js'ni `node server.js` shaklida PID 1 qilsangiz, `SIGTERM` uchun `process.on` yozmaguncha jarayon uni e'tiborsiz qoldiradi.

### Mount namespace: alohida mount ro'yxati

Mount namespace mount nuqtalari daraxtini ajratadi. Yangi namespace ota namespace'ning nusxasidan boshlanadi, undan keyingi `mount` va `umount` faqat o'z namespace'iga ta'sir qiladi. Istisno **mount propagation**: har mount'ning tarqalish turi bor.

| Tur | Ma'nosi |
|---|---|
| `shared` | peer group a'zosi: mount va umount hamma peer'lar bilan almashinadi |
| `private` | hech narsa tarqalmaydi va qabul qilinmaydi |
| `slave` | peer'lardan hodisa qabul qiladi, o'zi tarqatmaydi |
| `unbindable` | private, shuningdek bind mount manbasi bo'la olmaydi |

`unshare --mount` util-linux 2.27 dan beri yangi namespace'ni rekursiv private qiladi (`--propagation unchanged` bilan o'chiriladi): shunda namespace haqiqatan ajraladi. Systemd'li hostlarda `/` odatda `shared`, bu mashinada esa `private`; `findmnt -o TARGET,PROPAGATION /` shuni ko'rsatadi.

### chroot va pivot_root

`chroot` faqat jarayonning root yo'lini o'zgartiradi, eski root mount'i namespace'da qoladi; `chroot(2)` man sahifasi uni xavfsizlik maqsadida ishlatish mo'ljallanmaganini aytadi. `pivot_root(new_root, put_old)` esa namespace'ning root **mount'ini** almashtiradi: eski root `put_old` ostiga ko'chadi va undan keyin `umount -l` bilan butunlay olib tashlanadi. Runtime ketma-ketligi: yangi mount namespace, `new_root` ni o'ziga bind mount, `pivot_root`, `chdir("/")`, `/old` ni lazy umount.

## Chuqurroq: cheklovlar va xatolar

`pivot_root` bir necha shart qo'yadi (`pivot_root(2)`): `new_root` va `put_old` katalog bo'lishi, joriy root mount'ida bo'lmasligi; `put_old` `new_root` ichida (yoki teng) bo'lishi; `new_root` mount nuqtasi bo'lishi (oddiy katalog bo'lsa `EINVAL`, uni o'ziga bind mount qilib tuzatiladi); `new_root` ota mount'i va joriy root ota mount'i `shared` bo'lmasligi. Oxirgi shart `pivot_root` boshqa namespace'larga mount hodisasini tarqatib yubormasligi uchun. `EBUSY` `new_root` joriy root mount'ida bo'lganda chiqadi.

Initramfs (rootfs) ustida `pivot_root` ishlamaydi (`EINVAL`): kernel o'zining boshlang'ich root'ini hech qachon unmount qila olmaydi. Shu sabab initramfs'dan haqiqiy root'ga o'tishda `switch_root` (MS_MOVE va chroot) ishlatiladi, konteynerlarda esa root odatda oddiy fayl tizimida bo'lgani uchun `pivot_root` ishlaydi.

`/proc` alohida e'tibor talab qiladi. Procfs mount qilinganda uni mount qilgan jarayonning PID namespace'iga bog'lanadi. Yangi PID namespace yaratib, mount namespace'ni ajratmasangiz yoki `/proc` ni qayta mount qilmasangiz, `ps` hostning procfs'ini o'qiydi va hamma jarayonni ko'rsatadi. `unshare --mount-proc` shuni bajaradi.

Konteyner ichidan `/proc/<pid>/ns/pid` orqali ota namespace'ga qaytib bo'lmaydi (bir tomonlama), lekin hostdan `nsenter -t <PID> -p -m` yoki `setns` bilan ichkariga kirish mumkin. `docker exec` shu: yangi jarayon konteynerning PID va mount namespace'lariga qo'shiladi.

## Misol: real PID 1, zombie va pivot_root

Avval PID namespace'da jarayonning ikki raqamini ko'ramiz. `unshare --pid --fork --mount-proc sleep 300` ni fonda ishga tushirib, hostda `NSpid` ni o'qiymiz va `ps` ni `--mount-proc` bilan va usiz solishtiramiz:

```bash
unshare --pid --fork --mount-proc sleep 300 &
grep NSpid /proc/$(pgrep -f '^sleep 300$')/status
unshare --pid --fork bash -c 'echo "\$\$ = $$"; ps -e -o pid,comm | head -3'
unshare --pid --fork --mount-proc ps -e -o pid,comm
```

```text
NSpid:	6495	1
$$ = 1
    PID COMMAND
      1 process_api
      2 kthreadd
    PID COMMAND
      1 ps
```

`NSpid: 6495 1`: bitta jarayon hostda 6495, namespace ichida 1. Ikkinchi buyruqda shell o'zini PID 1 deb biladi, lekin `ps` hostning `/proc` ini o'qigani uchun `process_api` va `kthreadd` ni ko'rsatadi. Uchinchisida `--mount-proc` yangi procfs mount qiladi va faqat `ps` ning o'zi ko'rinadi.

Endi namespace init'iga signal. `sleep 300` PID 1 bo'lgan namespace'ga hostdan `SIGTERM`, keyin `SIGKILL` yuboramiz:

```bash
kill -TERM $P; ps -o pid,stat,comm -p $P
kill -KILL $P; ps -o pid,stat,comm -p $P
```

```text
  PID STAT COMMAND
 6495 S    sleep
  PID STAT COMMAND
```

`SIGTERM` dan keyin `sleep` tirik (`S`): u PID 1 va handler o'rnatmagan, kernel signal'ni yutdi. `SIGKILL` dan keyin ro'yxat bo'sh. Xuddi shu holat `docker stop` 10 soniya kutib `SIGKILL` yuborishining sababi. Endi zombie: PID 1 `sleep` (orphan'larni `wait` qilmaydi) uchta qisqa bola yaratadi, ular tugagach nima bo'ladi, keyin xuddi shu ssenariy `tini` ostida:

```bash
# /tmp/l93-orphan.sh: uchta qisqa bola, so'ng exec sleep 20 (PID 1 shu jarayon)
unshare --pid --fork --mount-proc /tmp/l93-orphan.sh &
ps -o pid,ppid,stat,comm --ppid $PID1
unshare --pid --fork --mount-proc tini -- /tmp/l93-orphan.sh &
ps -o pid,ppid,stat,comm --ppid $TINI
```

```text
  PID  PPID STAT COMMAND
 6800  6799 Z    sh
 6801  6799 Z    sh
 6802  6799 Z    sh
  PID  PPID STAT COMMAND
 6955  6953 S    sleep
```

Birinchi ro'yxatda uchta `sh` zombie (`Z`), ota `6799` - `sleep` (PID 1) ularni yig'maydi. Ikkinchisida `tini` bolalarning exit status'ini oladi, faqat `sleep` qoladi. Tini PID 1 vazifasini (reaping va signal'ni bolaga uzatish) bajaradi; `docker run --init` va Kubernetes'dagi `shareProcessNamespace` bilan birga shunday ishlatiladi.

Mount namespace'da propagation ni `/tmp/l93a` ni shared qilib, ikki xil namespace yaratib sinaymiz. Ichkarida tmpfs mount qilamiz va host ko'radimi tekshiramiz:

```bash
mount --bind /tmp/l93a /tmp/l93a; mount --make-shared /tmp/l93a
unshare --mount bash -c 'mount -t tmpfs none /tmp/l93a'
findmnt -rn -o FSTYPE /tmp/l93a
unshare --mount --propagation unchanged bash -c 'mount -t tmpfs none /tmp/l93a'
findmnt -rn -o FSTYPE /tmp/l93a
```

```text
ext4
ext4
tmpfs
```

Default (private) holatda host faqat `ext4` ni ko'radi. `--propagation unchanged` bilan namespace shared peer group'da qoldi va tmpfs hostga tarqaldi (ro'yxatda ikkinchi qator). Tajriba tugagach stacked mount'lar `umount` bilan tozalandi.

Va nihoyat `pivot_root`: `/tmp/l93root` ichida sh, ls, cat, mount, umount va kutubxonalar bor (`ldd` bilan ko'chirilgan). Skript yangi mount namespace'da bind mount, `pivot_root . old`, `chdir /`, `/proc` mount va `umount -l /old` ni bajaradi:

```bash
unshare --mount --pid --fork /tmp/l93-pivot.sh
findmnt -n /tmp/l93root || echo "host: bind mount ko'rinmaydi"
```

```text
[root]
bin
etc
lib
lib64
old
proc
[/old]
bin
bin.usr-is-merged
boot
container_info.json
[umount -l /old dan keyin, /old ichida: 0 ta yozuv]
[mountinfo]
/ /dev/vda
/proc proc

host: bind mount ko'rinmaydi
```

`[root]` bo'limida yangi root ko'rinadi: faqat biz nusxalagan kataloglar. `/old` da esa avval hostning `/` i turgan edi (`boot`, `bin.usr-is-merged` ...). `umount -l /old` dan keyin `/old` bo'sh, mountinfo'da esa faqat `/` (bind qilingan `/dev/vda`) va `/proc` qoldi. Hostda bind mount hech narsa tashimaydi: namespace yopilganda yo'qoldi.

Endi PID 1 qoidalarini modelda ko'ramiz. `os.Kernel` `clone(..., { newpid: true })` bilan yangi namespace yaratadi; unda birinchi jarayon init'. Uch ssenariy: handler'siz `SIGTERM`, handler bilan `SIGTERM`, handler'siz `SIGKILL`:

```os run
function scenario(handler: boolean, sig: string) {
  const k = new os.Kernel();
  let apiPid = 0;
  k.spawn(function* runtime(sys) {
    apiPid = yield sys.clone(function* node(s) {
      if (handler) yield s.signal("SIGTERM", function* (s2) { yield s2.exit(0); });
      yield s.fork(function* (s2) { yield s2.pause(); return 0; }, "worker");
      yield s.pause();
      return 0;
    }, { newpid: true, name: "node" });
    yield sys.wait();
    return 0;
  }, { name: "runtime" });
  k.run();
  const alive = () => [...k.procs.values()].filter((p) => p.state !== "X" && p.name !== "init").map((p) => p.name).join(", ");
  const before = alive();
  k.kill(apiPid, sig);
  k.run();
  return { handler: handler ? "bor" : "yo'q", signal: sig, oldin: before, keyin: alive() || "(hech kim)" };
}
os.table([scenario(false, "SIGTERM"), scenario(true, "SIGTERM"), scenario(false, "SIGKILL")]);
```

```text
 handler | signal  | oldin                 | keyin
---------+---------+-----------------------+-----------------------
 yo'q    | SIGTERM | runtime, node, worker | runtime, node, worker
 bor     | SIGTERM | runtime, node, worker | (hech kim)
 yo'q    | SIGKILL | runtime, node, worker | (hech kim)
```

Birinchi qatorda handler yo'q: `SIGTERM` yutiladi va hamma tirik. Ikkinchida `node` handler'i `exit(0)` qiladi, init o'lgani uchun `worker` ham yo'q bo'ladi (`runtime` esa `wait` bilan tugadi). Uchinchisida `SIGKILL` handler'siz ham ishlaydi va butun namespace tozalanadi. Real Linux'da shu uchta natija yuqoridagi `sleep` tajribasiga mos.

Mount propagation modeli: har mount'da peer group raqami bor; unda yangi mount shu group'dagi hamma namespace'ga tarqaladi. Namespace `private` bo'lsa group'lar tashlab yuboriladi (`unshare` default'i):

```os run
type M = { target: string; fstype: string; group?: number };
type Ns = { nom: string; mounts: M[] };
const host: Ns = { nom: "host", mounts: [{ target: "/", fstype: "ext4" }, { target: "/tmp/l93a", fstype: "ext4", group: 1 }] };
const all: Ns[] = [host];
function unshareMnt(src: Ns, nom: string, mode: "private" | "unchanged"): Ns {
  const ns = { nom, mounts: src.mounts.map((m) => ({ ...m, group: mode === "private" ? undefined : m.group })) };
  all.push(ns);
  return ns;
}
function mountOn(ns: Ns, target: string, fstype: string) {
  const parent = [...ns.mounts].reverse().find((m) => m.target === target)!;
  ns.mounts.push({ target, fstype, group: parent.group });
  if (parent.group === undefined) return;
  for (const o of all) if (o !== ns && o.mounts.some((m) => m.group === parent.group)) o.mounts.push({ target, fstype, group: parent.group });
}
const stack = (ns: Ns) => ns.mounts.filter((m) => m.target === "/tmp/l93a").map((m) => m.fstype).join(" > ");
const priv = unshareMnt(host, "private", "private");
const peer = unshareMnt(host, "peer", "unchanged");
mountOn(priv, "/tmp/l93a", "tmpfs");
console.log("private ichida tmpfs mount qilindi");
os.table(all.map((n) => ({ namespace: n.nom, "/tmp/l93a": stack(n) })));
mountOn(peer, "/tmp/l93a", "tmpfs");
console.log("peer ichida tmpfs mount qilindi");
os.table(all.map((n) => ({ namespace: n.nom, "/tmp/l93a": stack(n) })));
```

```text
private ichida tmpfs mount qilindi
 namespace | /tmp/l93a
-----------+--------------
 host      | ext4
 private   | ext4 > tmpfs
 peer      | ext4
peer ichida tmpfs mount qilindi
 namespace | /tmp/l93a
-----------+--------------
 host      | ext4 > tmpfs
 private   | ext4 > tmpfs
 peer      | ext4 > tmpfs
```

`private` ichidagi mount hech kimga ko'rinmaydi: birinchi jadvalda faqat uning o'z qatorida `tmpfs` bor. `peer` namespace'i group 1 ni saqlab qolgan, shuning uchun ikkinchi jadvalda uning mount'i hostga ham tarqaldi. `private` qatoridagi `tmpfs` esa birinchi qadamdan qolgan o'zining mount'i, `peer` mount'ini u qabul qilmagan. Bu real tajribadagi natijani takrorlaydi: tarqalish faqat shared peer group ichida bo'ladi.

### Mashq: pivot_root mount jadvalini qayta yozadi

`pivot_root` fayllarni ko'chirmaydi, mount nuqtalarining yo'llarini qayta yozadi. Funksiyani yozing: yangi root ostidagi mount'lar nisbiy yo'lga o'tadi, eski root esa `put_old` ostiga osiladi.

```os run
type Mnt = { target: string; src: string };

function pivotRoot(mounts: Mnt[], newRoot: string, putOld: string): Mnt[] {
  // TODO: newRoot mount nuqtasi ekanini va putOld newRoot ichida ekanini tekshiring (aks holda EINVAL),
  // keyin har mount'ning target'ini yangi root ko'rinishiga o'tkazing.
  return mounts;
}

const before: Mnt[] = [
  { target: "/", src: "/dev/vda" },
  { target: "/proc", src: "proc" },
  { target: "/tmp/l93root", src: "/dev/vda" },
  { target: "/tmp/l93root/proc", src: "proc" },
];
console.log(pivotRoot(before, "/tmp/l93root", "/tmp/l93root/old").map((m) => `${m.target} <- ${m.src}`).join("\n"));
```

```os test
const t = (m: Mnt[]) => m.map((x) => x.target).join(",");
const thr = (f: () => unknown) => { try { f(); return false; } catch (e) { return String(e).includes("EINVAL"); } };
check("yangi root ostidagi mount'lar nisbiy yo'lga o'tadi", () => t(pivotRoot(before, "/tmp/l93root", "/tmp/l93root/old")).startsWith("/old,/old/proc,/,/proc"));
check("eski root put_old ostiga ko'chadi", () => pivotRoot(before, "/tmp/l93root", "/tmp/l93root/old")[0].target === "/old");
check("kirish massivi o'zgarmaydi", () => { const c = JSON.stringify(before); pivotRoot(before, "/tmp/l93root", "/tmp/l93root/old"); return JSON.stringify(before) === c; });
check("put_old teran yo'l bo'lsa nisbiy yo'l shu", () => {
  const m = [{ target: "/", src: "d" }, { target: "/r", src: "d" }, { target: "/r/sys", src: "sysfs" }];
  return t(pivotRoot(m, "/r", "/r/mnt/old")) === "/mnt/old,/,/sys";
});
check("prefiks yo'l chegarasi bo'yicha: /r2 /r ichida emas", () => thr(() => pivotRoot([{ target: "/", src: "d" }, { target: "/r", src: "d" }], "/r", "/r2/old")));
check("newRoot mount nuqtasi emas bo'lsa EINVAL", () => thr(() => pivotRoot(before, "/tmp/yoq", "/tmp/yoq/old")));
```

## Qachon qo'llamaslik kerak

PID namespace'ni ulashish ba'zan to'g'ri qaror. Debug uchun `docker run --pid=container:<id>` yoki Kubernetes'da `shareProcessNamespace: true` (yoki ephemeral debug konteyner) sidecar'ga ilovaning jarayonlarini ko'rish imkonini beradi: `strace` va `ps` ni ilova image'iga o'rnatmasdan ishlatasiz. Monitoring agentlari ham host PID'larini ko'rishi kerak. Lekin ulashish yon ta'sir beradi: pod ichida PID 1 endi pause konteyneri bo'ladi, jarayonlar bir-birini ko'radi va signal yubora oladi.

`pivot_root` va mount namespace'dan o'z servisingiz uchun foydalanish ham sababsiz bo'lmasligi kerak: ko'p holatda `systemd`'ning `PrivateTmp=`, `ProtectSystem=` va `ReadOnlyPaths=` (102-dars) shu mexanizmni tayyor beradi. `chroot` esa root bo'lmagan, kuchsiz izolyatsiyaga ega vaziyatlar uchun (paket build muhiti, tayyorlov skriptlari) yaraydi, ishonchsiz kod uchun yaramaydi.

`shared` mount'larni konteynerga uzatish (`-v /mnt:/mnt:rshared`) hostning mount hodisalarini ichkariga va teskari tarqatadi, shuning uchun ishonchsiz konteynerlarda ishlatmang. PID 1 muammosi uchun yechim har doim ham tini emas: agar jarayon o'zi signal'larni to'g'ri qayta ishlasa va bolalarini `wait` qilsa (masalan, bola yaratmaydigan sodda servis), alohida init kerak emas.

## Production'da

Konteynerda PID 1 holatini tekshirish: `ps -o pid,ppid,stat,comm -e` (zombie `Z` ustuni), `cat /proc/1/status | grep -E 'State|SigCgt|SigIgn'` (`SIGTERM` (15) handler'i bor jarayonda `SigCgt` maskasida `0x4000` biti yoqilgan). Hostda: `ps -eo pid,stat,comm | grep ' Z'` va `grep NSpid /proc/<pid>/status` (host PID bilan konteyner PID'ni moslash uchun). Pod `Terminating` holatida 30 soniya osilib qolsa (`terminationGracePeriodSeconds`), birinchi shubha: handler'siz PID 1.

Node.js uchun: `process.on("SIGTERM", ...)` yozing yoki `tini`/`--init` bilan ishga tushiring; `sh -c` yoki o'rovchi skript orqali ishga tushirilsa, signal bolaga yetmasligi mumkin, shuning uchun `CMD ["node", "server.js"]` (exec shakli) ishlating. Mount tomonda: `findmnt -o TARGET,PROPAGATION` va `/proc/self/mountinfo` dagi `shared:N` maydonlari propagation'ni ko'rsatadi; konteynerdan `nsenter -t <PID> -m findmnt` bilan uning mount ko'rinishini hostdan tekshirasiz.

## Xulosa

- PID namespace jarayonga har daraja uchun alohida PID beradi (`NSpid`); namespace'dagi birinchi jarayon init (PID 1) bo'ladi.
- Namespace init'iga handler'siz signal yetkazilmaydi (faqat `SIGKILL` va `SIGSTOP` ota namespace'dan), init o'lsa hamma `SIGKILL` oladi, orphan'lar unga o'tadi: shu sabab handler yoki tini kerak.
- `/proc` ni yangi PID namespace uchun qayta mount qilish shart, aks holda `ps` hostni ko'rsatadi.
- Mount namespace alohida mount ro'yxati beradi; shared peer group mount'larni tarqatadi, `unshare` default'da private qiladi.
- `pivot_root` root mount'ni almashtiradi (`new_root` mount nuqtasi, `put_old` uning ichida), keyin `umount -l /old`; chroot'dan farqli eski root namespace'dan chiqib ketadi.
