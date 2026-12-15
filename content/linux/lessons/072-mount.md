---
n: 72
slug: mount
title: "Mount, bind mount va mount propagation"
summary: "Linux'da fayl tizimlari bitta katalog daraxtiga mount orqali ulanadi, har jarayon guruhi esa o'z mount namespace'iga ega. Bind mount katalogni boshqa joyda ko'rsatadi (inode o'sha), `ro` esa remount bilan qo'yiladi, mount ustidagi katalogning eski mazmuni yashiriladi. Propagation bir namespace'dagi mount boshqasida ko'rinishini boshqaradi: shared, private, slave va unbindable. Real tajribalarda mount(2) chaqiruvlari strace bilan, `/proc/self/mountinfo` maydonlari, unshare bilan shared/private/slave xatti-harakati, `umount: target is busy` va lazy unmount ko'rsatiladi. Laboratoriyada mountinfo parser, propagation modeli va yo'lga mos mount'ni topish mashqi bor."
duration: 60
sources:
  - id: man-mount8
    note: "mount va umount buyruqlari, --bind, --make-shared va boshqa propagation opsiyalari (util-linux)"
  - id: man-mount2
    note: "mount(2): MS_BIND, MS_REC, MS_REMOUNT, MS_RDONLY, MS_PRIVATE va boshqalar; bind mount'ni read-only qilish (2.6.26 dan)"
  - id: k-sharedsubtree
    note: "shared, slave, private, unbindable mount'lar va peer group tushunchasi"
  - id: man-mount-namespaces
    note: "mount namespace, `/proc/self/mountinfo` optional maydonlari (shared:N, master:N, unbindable)"
  - id: man-findmnt
    note: "findmnt: daraxt ko'rinishi, -T bilan yo'lga mos mount, PROPAGATION ustuni"
quiz:
  - q: "`mount --bind /srv/data /mnt/ro` bajarildi, keyin `mount -o remount,bind,ro /mnt/ro`. `/mnt/ro/f` ga yozish `Read-only file system` beradi. `/srv/data/f` ga yozish esa ishlayaveradi. Nega?"
    options:
      - "Remount butun fayl tizimini read-only qiladi, `/srv/data` ga yozish ham xato berishi kerak edi, demak xatolik bor"
      - "`ro` bayrog'i faqat shu mount nuqtasiga (per-mount) qo'yilgan: bir fayl tizimining ikki ko'rinishi, bittasi o'qish uchun"
      - "Bind mount fayllarni nusxalaydi, shuning uchun `/mnt/ro` alohida nusxa"
      - "`/srv/data` root huquqi bilan ochilgan, shuning uchun bayroq ta'sir qilmaydi"
    answer: 1
    explain: "MS_REMOUNT|MS_BIND|MS_RDONLY faqat shu mount nuqtasi bayroqlarini o'zgartiradi, fayl tizimi (superblock) rw qoladi. Shuning uchun asl yo'l orqali yozish ishlaydi. Bind mount nusxa emas, inode ham bir xil (darsdagi `stat` shuni ko'rsatdi). Faqat ikkala bayroq ham qo'yilsa yozish yo'qoladi."
  - q: "`umount /mnt/data` `target is busy` beradi (chiqish kodi 32). `lsof /mnt/data` bitta `bash` jarayonini `cwd` sifatida ko'rsatadi. Eng to'g'ri harakat?"
    options:
      - "`umount -f` ni takrorlash"
      - "Mashinani qayta yuklash"
      - "`umount -l` ishlatish: jarayon ochiq fayllarga yozishda davom etishi muammo emas"
      - "Jarayonni to'xtatish yoki uning katalogini boshqa joyga o'zgartirish, keyin `umount`; `-l` faqat mount'ni daraxtdan ajratadi, jarayon esa eski fayl tizimi bilan ishlashda davom etadi"
    answer: 3
    explain: "Mount'ga ochiq fayl yoki `cwd` bo'lsa unmount rad etiladi. `umount -l` (lazy) mount'ni daraxtdan darhol ajratadi, lekin jarayonlar hali ochiq fayllar bilan ishlaydi va fayl tizimi oxirgi ishlatuvchi chiqquncha haqiqatan unmount bo'lmaydi: bu muammoni yashiradi, hal qilmaydi. Avval kim ushlab turganini aniqlang (`lsof`, `fuser -vm`)."
  - q: "`df /` 13M band deydi, `du -sh /` esa 40K. `/data` hozir alohida fayl tizimi mount nuqtasi, ilgari esa oddiy katalog edi. Katta fayllar qayerda bo'lishi mumkin va qanday ko'rish mumkin?"
    options:
      - "Mount'dan oldin `/data`ga yozilgan fayllar mount ostida yashiringan; ildiz fayl tizimini boshqa joyga bind qilib (`mount --bind / /mnt/root`) ko'rsa bo'ladi"
      - "Fayllar journal'da turibdi, `du` ularni ko'rmaydi"
      - "`du` faqat ochiq fayllarni sanaydi"
      - "Disk xato bergan, `fsck` kerak"
    answer: 0
    explain: "Mount nuqtasidagi katalogning eski mazmuni mount ostida qoladi, joy esa ildiz fayl tizimida band. `du` yo'lni mount orqali yurgani uchun uni ko'rmaydi. Bind mount (rekursiv emas) submount'larsiz ildizni ko'rsatadi: darsdagi tajribada `old-dump.sql` shunday topildi."
  - q: "Host'da `/mnt/usb` konteynerga `-v /mnt:/mnt` bilan bind qilingan. Konteyner ishga tushgandan keyin host'da `/mnt/usb` ga disk mount qilindi, konteyner ichidagi `/mnt/usb` esa bo'sh qoldi. Nima yetishmaydi?"
    options:
      - "Konteynerga `--privileged` kerak"
      - "Fayl tizimi turini `-v` da ko'rsatish kerak"
      - "Mount propagation: bind private bo'lgani uchun host'dagi yangi mount ko'rinmaydi; `rslave` (host'dan konteynerga) yoki `rshared` kerak"
      - "`/mnt` ni qayta mount qilish kerak"
    answer: 2
    explain: "Default bind private (yoki shunga o'xshash): yangi mount hodisasi namespace'lar orasida o'tmaydi. `rslave` hodisa faqat host'dan konteynerga o'tishini, `rshared` ikkala tomonga o'tishini beradi (Docker `bind-propagation`, Kubernetes `mountPropagation`: `HostToContainer` va `Bidirectional`)."
  - q: "`unshare -m bash` ichida `mount -t tmpfs x /tmp/m` bajarildi. Boshqa terminalda (asl namespace) `/tmp/m` bo'sh. `unshare -m --propagation unchanged` va `/tmp` shared bo'lsa natija qanday bo'ladi?"
    options:
      - "Birinchisida ko'rinmaydi (unshare daraxtni private qiladi), ikkinchisida ko'rinadi (peer'lar orasida hodisa o'tadi) va child o'lsa ham mount asl namespace'da qoladi"
      - "Ikkala holatda ham ko'rinmaydi, namespace har doim ajratadi"
      - "Ikkala holatda ham ko'rinadi"
      - "Birinchisida ko'rinadi, ikkinchisida ko'rinmaydi"
    answer: 0
    explain: "util-linux unshare yangi namespace'da propagation'ni rekursiv private qiladi. `unchanged` bilan shared mount peer bo'lib qoladi: child'dagi mount asl namespace'ga o'tadi va child chiqqandan keyin ham u yerda turaveradi (darsdagi tajribada `f` fayli qoldi). Shuning uchun `unshare` ichidagi tajribalarda propagation turini bilish muhim."
  - q: "`/proc/self/mountinfo`da qator `88 60 254:0 /tmp/l72a /tmp/l72a rw,relatime shared:2 master:1 - ext4 /dev/vda rw`. Bu mount haqida qaysi gap to'g'ri?"
    options:
      - "Bu private mount: `shared` so'zi faqat nom"
      - "Bu 2-guruhga shared a'zosi va 1-guruhning slave'i: 1-guruhdan hodisa oladi va 2-guruh peer'lariga uzatadi, lekin 1-guruhga hech narsa qaytarmaydi"
      - "U 1 va 2-guruhning ikkalasiga teng huquqli peer"
      - "`master:1` mount ID 1 bo'lgan fayl tizimiga ildiz ekanini bildiradi"
    answer: 1
    explain: "`shared:N` mount shu peer group a'zosi ekanini, `master:M` esa u M guruhining slave'i ekanini bildiradi. Slave hodisani faqat master tomondan qabul qiladi. Kombinatsiya (`shared:2 master:1`) ikki yo'nalishni birlashtiradi. `88` mount ID, `60` ota mount ID. Darsda shu qator real `unshare --propagation slave` va `--make-shared` dan keyin olindi."
task:
  title: "Yo'lga mos mount'ni topish"
  prompt: |
    `mountFor(path, mounts)` funksiyasini yozing: berilgan yo'l qaysi mount'ga tegishli ekanini aniqlaydi (`findmnt -T <yo'l>` va `df <yo'l>` shu mantiq bilan ishlaydi).

    `mounts` - `{ id, point }` massivi, mount qilingan tartibda (oxirgisi eng yangi). `point` - mount nuqtasi (`/`, `/var`, `/var/lib/docker`...). Qoidalar:

    - Yo'l mount nuqtasiga tegishli bo'lishi uchun nuqta yo'lning prefiksi bo'lishi kerak, ammo **komponent chegarasida**: `/data` nuqtasi `/data2/file` yo'liga tegishli emas;
    - bir nechta mos kelsa, eng uzun (eng chuqur) nuqta g'olib;
    - bir xil nuqtaga ikki mount qo'yilgan bo'lsa (stacked), oxirgisi ko'rinadi;
    - yo'lning oxiridagi `/` va qo'sh `//` komponent hisoblanmaydi.

    Funksiya g'olib mount'ning `id` sini qaytaradi. `/` nuqtasi har doim mavjud.
  lang: ts
  starter: |
    type Mount = { id: number; point: string };

    function mountFor(path: string, mounts: Mount[]): number {
      // TODO: komponent chegarasini hisobga oling (faqat startsWith yetarli emas)
      let best = mounts[0];
      for (const m of mounts) {
        if (path.startsWith(m.point) && m.point.length >= best.point.length) best = m;
      }
      return best.id;
    }

    const mounts: Mount[] = [{ id: 1, point: "/" }, { id: 2, point: "/data" }, { id: 3, point: "/var/lib/docker" }];
    console.log(mountFor("/data/x", mounts), mountFor("/data2/x", mounts), mountFor("/var/lib/docker/overlay2", mounts));
  solution: |
    type Mount = { id: number; point: string };

    const comps = (p: string) => p.split("/").filter(Boolean);

    function mountFor(path: string, mounts: Mount[]): number {
      const pc = comps(path);
      let best: { id: number; len: number } | null = null;
      for (const m of mounts) {
        const mc = comps(m.point);
        if (mc.length > pc.length || mc.some((c, i) => c !== pc[i])) continue;
        if (!best || mc.length >= best.len) best = { id: m.id, len: mc.length };
      }
      return best!.id;
    }

    const mounts: Mount[] = [{ id: 1, point: "/" }, { id: 2, point: "/data" }, { id: 3, point: "/var/lib/docker" }];
    console.log(mountFor("/data/x", mounts), mountFor("/data2/x", mounts), mountFor("/var/lib/docker/overlay2", mounts));
  solutionNotes: |
    - Yo'l va mount nuqtasi komponentlarga bo'linadi (bo'sh komponentlar tashlanadi, shuning uchun `//` va oxirgi `/` e'tiborga olinmaydi). Nuqta komponentlari yo'lning boshlang'ich komponentlari bilan to'liq mos kelsa, mount mos hisoblanadi.
    - `/data` va `/data2` farqi shu bilan hal bo'ladi: satr prefiksi (`startsWith`) emas, komponent prefiksi tekshiriladi. Kernel ham yo'lni komponent bo'yicha yuradi (path walk) va mount nuqtasiga duch kelganda boshqa fayl tizimiga o'tadi.
    - Eng uzun mos nuqta g'olib: ichma-ich mount'larda (`/var`, `/var/lib/docker`) eng chuqur mount yo'lni egallaydi.
    - Tenglik (`>=`) stacked mount'larni hal qiladi: bir nuqtaga ikkinchi mount qo'yilsa u oldingisini yashiradi, shuning uchun ro'yxatdagi oxirgisi tanlanadi.
  checklist:
    - "Komponent chegarasi: `/data` nuqtasi `/data2/f` ga mos kelmaydi"
    - "Eng chuqur (eng uzun) mos nuqta tanlanadi"
    - "Bir nuqtadagi ikki mount'dan oxirgisi g'olib"
    - "Oxirgi `/` va `//` natijaga ta'sir qilmaydi"
    - "Yo'l `/` ning o'zi bo'lsa ildiz mount qaytadi"
---

## Muammo

Konteynerga host katalogi `-v /mnt:/mnt` bilan ulangan. Keyin host'da `/mnt/usb` ga disk mount qilindi, konteyner ichida esa o'sha katalog bo'sh. Boshqa kuni `umount /data` `target is busy` deydi, hech qanday jarayon fayl ochmagandek ko'rinadi. Yana bir holat: `df` ildiz fayl tizimi 13 MB band deydi, `du` esa 40 KB: joy qayerga ketgan? Va nihoyat, Kubernetes pod'idagi sidecar'ga asosiy konteyner yozgan katalogni "faqat o'qish" ulash kerak.

Hammasi bitta mexanizmga bog'langan: fayl tizimlari daraxtga **mount**lar orqali ulanadi, har namespace o'z daraxtiga ega, mount'ning o'zi yo'l bo'ylab yurishda (path walk) shaffof kesishuv nuqtasi, mount hodisalari namespace'lar orasida qanday tarqalishi esa alohida boshqariladi (propagation). Bu darsda mount, bind mount va propagation'ni real tajribalar bilan ko'ramiz. 64-darsda VFS'ning mount ob'ektlari, 71-darsda maxsus fayl tizimlari ko'rilgan.

## Asosiy g'oya

### Mount nima

Linux'da bitta katalog daraxti bor, lekin u bir nechta fayl tizimidan yig'ilgan. **Mount** - fayl tizimi (aniqrog'i, uning biror katalogi) daraxtdagi mavjud katalogga ulanishi. Ulangan katalog **mount point** deyiladi. Mount nuqtasiga kirganingizda yo'l boshqa fayl tizimining ildiziga davom etadi: foydalanuvchi uchun sezilmaydi, kernel esa path walk paytida har komponentda "bu katalog mount nuqtasimi" deb tekshiradi.

Mount nuqtasi oldin nima bo'lganidan qat'i nazar, mount uning mazmunini **yashiradi** (oldingi fayllar o'chmaydi, shunchaki ko'rinmaydi, joyni egallab turaveradi). `umount` yashirilganlarni qaytaradi. Bir nuqtaga ikkinchi mount qo'ysangiz, u birinchisini yashiradi (stacked mounts).

```mermaid
graph TD
    R["/ (ext4, /dev/vda)"] --> P["/proc (procfs)"]
    R --> D["/dev (devtmpfs)"]
    R --> T["/tmp/l72d2 (bind /tmp/l72d1, ext4)"]
    R --> V["/var/lib/docker (overlay yoki ext4)"]
    T -.-> S["asl: /tmp/l72d1 (o'sha fayllar)"]
```

Mount tizim chaqiruvi `mount(source, target, fstype, flags, data)`. `mount` buyrug'i (util-linux) uning ustidagi o'ramdir. Real chaqiruvlarni `strace` ko'rsatadi:

- tmpfs: `mount("l72t", "/tmp/l72d2", "tmpfs", 0, NULL)`;
- bind: `mount("/tmp/l72d1", "/tmp/l72d2", ..., MS_BIND, NULL)`;
- propagation turini o'zgartirish: `mount("none", "/", NULL, MS_REC|MS_PRIVATE, NULL)` (`mount --make-rprivate /`).

### Mount namespace

Har jarayon biror **mount namespace**ga tegishli: u mount daraxtining o'z nusxasi. `unshare -m` yoki `clone(CLONE_NEWNS)` yangi namespace yaratadi va u joriy daraxtning nusxasi bilan boshlanadi. Konteyner shu mexanizmga tayanadi: o'zining ildizi, o'zining `/proc`i. Savol shu: yangi namespace yaratilgandan keyin bir tomonda `mount` qilinsa, ikkinchi tomon ko'radimi? Javob mount'ning propagation turiga bog'liq.

### Bind mount

**Bind mount** yangi fayl tizimi emas, mavjud katalog daraxtining ikkinchi ko'rinishi: `mount --bind /tmp/l72d1 /tmp/l72d2` dan keyin ikki yo'l bir xil fayllarga olib boradi. Inode va qurilma bir xil, nusxa yo'q. `/proc/self/mountinfo`dagi `root` maydoni bind mount ildizi fayl tizimining qaysi yo'lidan boshlanishini ko'rsatadi (`/tmp/l72d1`). Odatiy ishlatilishi: konteynerga host katalogini berish, `chroot` ichiga `/dev` va `/proc` kiritish, bir katalogni ikki joyda ko'rsatish.

Bind mount'ni faqat o'qish uchun qilish ikki qadam: avval `--bind`, keyin `mount -o remount,bind,ro`. Sababi: `MS_RDONLY` ikki joyda turishi mumkin: **fayl tizimi** (superblock) bayrog'i va **mount nuqtasi** (per-mount) bayrog'i. `MS_REMOUNT|MS_BIND|MS_RDONLY` (Linux 2.6.26 dan) faqat shu mount nuqtasiga ta'sir qiladi: fayl tizimining qolgan ko'rinishlari yoziladigan bo'lib qoladi, yozish faqat har ikki bayroq ham `rw` bo'lganda mumkin.

### Propagation: hodisalar qayerga tarqaladi

Mount hodisasi (yangi mount yoki unmount) bir namespace'da yuz berganda boshqa nusxalarga ham tarqalishi mumkin. Buni har mount'ga berilgan **propagation turi** hal qiladi (kernel hujjati `sharedsubtree`):

| Tur | Hodisani yuboradi | Hodisani qabul qiladi |
|---|---|---|
| `shared` | peer'larga | peer'lardan |
| `slave` | yo'q | master'dan |
| `private` | yo'q | yo'q |
| `unbindable` | yo'q | yo'q (va bind qilib bo'lmaydi) |

**Shared** mount'lar bir **peer group**ni tashkil qiladi: guruh a'zolaridan birida bo'lgan mount hodisasi barcha a'zolarga o'tadi. **Slave** hodisalarni master guruhdan oladi, lekin o'zi yaratgan hodisa master'ga qaytmaydi. **Private** hech narsani bermaydi va olmaydi. Hodisa faqat mount nuqtasi ichida (mount ostida) yuz beradigan yangi mount'larga tegishli, mavjud fayllar o'zgarishiga emas: fayl yozuvlari bind mount'larda baribir bir xil inode orqali ko'rinadi.

## Chuqurroq: mountinfo, peer group va chegaralar

### `/proc/self/mountinfo` maydonlari

Har qator bitta mount (`man proc`, `man mount_namespaces`):

| Maydon | Ma'no | Misol |
|---|---|---|
| 1 | mount ID | `59` |
| 2 | ota mount ID | `28` |
| 3 | `major:minor` | `254:0` |
| 4 | root: fayl tizimining ichida ildiz | `/tmp/l72d1` |
| 5 | mount point | `/tmp/l72d2` |
| 6 | per-mount opsiyalar | `rw,relatime` |
| 7... | optional maydonlar (`shared:N`, `master:N`, `propagate_from:N`, `unbindable`), nol yoki ko'p | `shared:1` |
| `-` | optional maydonlar tugadi | `-` |
| keyin | fayl tizimi turi, manba, superblock opsiyalar | `ext4 /dev/vda rw,...` |

Muhim nuqta: optional maydonlar soni o'zgaruvchan va `-` belgisi bilan tugaydi, shuning uchun qatorni "bo'shliq bo'yicha bo'lib, 7-ni olish" xato. Mount nuqtasidagi bo'shliq `\040` kabi escape qilinadi.

### Peer group qoidalari

Shared mount'ni bind qilsangiz, yangi mount ham shared va **o'sha peer group**ga qo'shiladi (replika). `--make-slave` uni master'ga tobe qiladi. Slave'ni yana `--make-shared` qilsangiz, u o'z (yangi) peer group'iga ega bo'ladi va master guruhning slave'i bo'lib qoladi: `shared:2 master:1`. Bu zanjirning shu ko'rinishi darsda real olingan. `--make-private` bog'lanishni uzadi, `--make-unbindable` esa mount'ni bind qilishni ham taqiqlaydi.

`mount --make-rshared` kabi `r` prefiksli variantlar rekursiv: mount va uning barcha submount'lariga qo'llanadi. Hodisalar **unmount**ga ham tegishli: shared peer'lar orasida bitta tomonda `umount` qilinsa, boshqa tomonda ham unmount bo'lishi mumkin (hujjatda "mount and umount events" deyiladi), shuning uchun konteyner ichidagi `umount`ni shared host mount'iga yo'naltirish xavfli.

### unshare va systemd

util-linux'ning `unshare`i 2.27 versiyasidan yangi mount namespace'da propagation'ni avtomatik rekursiv **private** qiladi (`--propagation private`, default), `unchanged` esa bu qadamni o'tkazib yuboradi. Bu mashinada PID 1 systemd emas, shuning uchun `findmnt -o PROPAGATION` ildizni `private` ko'rsatadi. systemd'li distributivlarda ildiz mount odatda shared qilinadi: shu sababli konteyner ishga tushirgichlar propagation'ni aniq ko'rsatadi (Docker'da `bind-propagation=rslave`, Kubernetes'da `mountPropagation: HostToContainer` yoki `Bidirectional`).

### umount va "busy"

Mount nuqtasida ochiq fayl, `cwd`, yoki shu mount ichidagi mmap'li fayl bo'lsa `umount` `EBUSY` bilan rad etiladi va `target is busy` chiqadi. Kim ushlab turganini `lsof <nuqta>` yoki `fuser -vm <nuqta>` ko'rsatadi. `umount -l` (lazy, `MNT_DETACH`) mount'ni daraxtdan darhol ajratadi, lekin ochiq fayli bor jarayonlar ishlayveradi va fayl tizimi oxirgi foydalanuvchi chiqqanda yopiladi. `umount -f` odatda faqat tarmoq fayl tizimlarida foyda beradi.

## Misol: real tajribalar va model

### Bind mount: inode va read-only

`/tmp/l72d1` katalogida `f.txt` bor, `/tmp/l72d2` katalogida esa ilgari yozilgan `hidden.txt`:

```bash
mount --bind /tmp/l72d1 /tmp/l72d2
ls /tmp/l72d2
stat -c '%n inode=%i dev=%d' /tmp/l72d1/f.txt /tmp/l72d2/f.txt
grep l72d /proc/self/mountinfo
mount -o remount,bind,ro /tmp/l72d2
echo x > /tmp/l72d2/f.txt
echo y >> /tmp/l72d1/f.txt
umount /tmp/l72d2; ls /tmp/l72d2
```

```text
f.txt
/tmp/l72d1/f.txt inode=853138 dev=65024
/tmp/l72d2/f.txt inode=853138 dev=65024
59 28 254:0 /tmp/l72d1 /tmp/l72d2 rw,relatime - ext4 /dev/vda rw,discard,nobarrier,no_prefetch_block_bitmaps,resv_strict,resuid=65534,resgid=65534
/bin/bash: line 3: /tmp/l72d2/f.txt: Read-only file system
hidden.txt
```

(Chiqish `echo y >>` va boshqa qatorlar bilan qisqartirilgan: asl yo'l orqali yozish xatosiz o'tdi.) Ikki yo'lda inode va qurilma bir xil (`853138`, `65024`): nusxa emas. `hidden.txt` bind davomida ko'rinmadi, `umount` dan keyin qaytdi. `mountinfo`da 4-maydon (`root`) `/tmp/l72d1`, ya'ni fayl tizimidagi manba yo'li. `ro` bayrog'i `/tmp/l72d2` orqali yozishni to'xtatdi, asl yo'ldan yozish ishlayverdi. `strace` ko'rsatdi: `mount --bind` bitta `mount(..., MS_BIND, NULL)` chaqiruvi, `ro` esa `MS_RDONLY|MS_REMOUNT|MS_BIND|MS_RELATIME` bilan alohida chaqiruv.

### Propagation: shared, private, slave

Tajriba katalogi `/tmp/l72a` o'ziga bind qilinib alohida mount nuqtasiga aylantirildi (shunda uning propagation turini boshqa mount'larga tegmasdan o'zgartirish mumkin), keyin `mount --make-shared` qilindi. Uning mountinfo qatori:

```bash
mount --bind /tmp/l72a /tmp/l72a && mount --make-shared /tmp/l72a
grep " /tmp/l72a " /proc/self/mountinfo
unshare -m --propagation slave bash -c 'grep " /tmp/l72a " /proc/self/mountinfo; mount --make-shared /tmp/l72a; grep " /tmp/l72a " /proc/self/mountinfo'
```

```text
58 28 254:0 /tmp/l72a /tmp/l72a rw,relatime shared:1 - ext4 /dev/vda rw,discard,nobarrier,no_prefetch_block_bitmaps,resv_strict,resuid=65534,resgid=65534
88 60 254:0 /tmp/l72a /tmp/l72a rw,relatime master:1 - ext4 /dev/vda rw,discard,nobarrier,no_prefetch_block_bitmaps,resv_strict,resuid=65534,resgid=65534
88 60 254:0 /tmp/l72a /tmp/l72a rw,relatime shared:2 master:1 - ext4 /dev/vda rw,discard,nobarrier,no_prefetch_block_bitmaps,resv_strict,resuid=65534,resgid=65534
```

Birinchi qator - `shared:1` (peer group 1). Child namespace'da `--propagation slave` natijasida `master:1` paydo bo'ldi. Child'da `--make-shared` qilinganda u o'z `shared:2` guruhiga ega bo'ldi va `master:1` ni saqladi. Endi hodisa tajribasi: namespace'lardan birida `tmpfs` mount qilinib, ikkinchisida ko'rinishi tekshirildi.

```bash
# ota shared, child peer: child'da mount qilinadi, ota ko'radi
unshare -m --propagation unchanged bash -c 'mount -t tmpfs l72x /tmp/l72a/m; echo hi > /tmp/l72a/m/f'
# ota private: xuddi shu buyruq, ota ko'rmaydi
mount --make-private /tmp/l72a
# child slave: ota mount qiladi, child o'qiydi; child mount qilsa ota ko'rmaydi
unshare -m --propagation slave bash -c 'ls /tmp/l72a/m'
```

Natijalar:

| Holat | Child'da mount | Ota ko'radimi |
|---|---|---|
| ota `shared`, `unshare --propagation unchanged` | `tmpfs` + fayl | ha (child chiqqandan keyin ham qoldi) |
| ota `private` | `tmpfs` + fayl | yo'q (0 yozuv) |
| child `slave`, mount child'da | `tmpfs` + fayl | yo'q |
| child `slave`, mount ota'da | (ota `tmpfs` mount qildi) | child ko'rdi: `pf` fayli |

Birinchi qatordagi "child chiqqandan keyin ham qoldi" muhim: mount ota namespace'da o'z nusxasini yaratgan va child tugashi unga tegmaydi. Hodisa propagation orqali kelgan mount'ni oddiy `umount` bilan olib tashlash kerak.

### `target is busy`

```bash
mount -t tmpfs l72m /tmp/l72m
(cd /tmp/l72m && sleep 5) &
umount /tmp/l72m; echo "rc=$?"
lsof /tmp/l72m
umount -l /tmp/l72m; findmnt /tmp/l72m || echo "mount ro'yxatida yo'q"
```

```text
umount: /tmp/l72m: target is busy.
rc=32
COMMAND  PID USER   FD   TYPE DEVICE SIZE/OFF NODE NAME
sleep   3455 root  cwd    DIR   0,43       40    1 /tmp/l72m
mount ro'yxatida yo'q
```

Jarayonning `cwd` si mount ichida bo'lgani uchun `umount` rad etildi (chiqish kodi 32). `lsof` ushlab turgan jarayonni (`sleep`, `cwd`) ko'rsatdi. Lazy unmount mount'ni ro'yxatdan chiqardi, lekin `sleep` hali ichida.

### Laboratoriya: mountinfo qatorini tahlil qilish

Real qatorlardan (`/proc`, `/dev`, bind, shared, shared+slave, unbindable; superblock opsiyalari qisqartirilgan) mount'larni parser bilan o'qiymiz. Muhim: optional maydonlar `-` gacha, ularning soni noma'lum.

```os run
const lines = [
  "22 28 0:21 / /proc rw,relatime - proc proc rw",
  "24 28 0:6 / /dev rw,relatime - devtmpfs devtmpfs rw,size=8224932k,nr_inodes=2056233,mode=755",
  "59 28 254:0 /tmp/l72d1 /tmp/l72d2 rw,relatime - ext4 /dev/vda rw,discard,nobarrier,resv_strict",
  "58 28 254:0 /tmp/l72a /tmp/l72a rw,relatime shared:1 - ext4 /dev/vda rw,discard",
  "88 60 254:0 /tmp/l72a /tmp/l72a rw,relatime shared:2 master:1 - ext4 /dev/vda rw,discard",
  "89 60 254:0 /tmp/l72a /tmp/l72a rw,relatime unbindable - ext4 /dev/vda rw,discard",
];
function parse(line: string) {
  const [left, right] = line.split(" - ");
  const [id, parent, dev, root, point, opts, ...optional] = left.split(" ");
  const [fstype, source] = right.split(" ");
  const kinds = optional.map((o) => (o.startsWith("shared:") ? "shared" : o.startsWith("master:") ? "slave" : o === "unbindable" ? "unbindable" : o));
  const propagation = kinds.length ? kinds.join("+") : "private";
  return { id: +id, parent: +parent, dev, root, point, propagation, optional: optional.join(" ") || "-", fstype, source };
}
os.table(lines.map(parse), ["id", "parent", "root", "point", "propagation", "optional", "fstype"]);
const bind = parse(lines[2]);
console.log("bind mount:", bind.point, "<-", bind.root, "(asl yo'l, fayl tizimi ichida)");
```

```text
 id | parent | root       | point      | propagation  | optional          | fstype
----+--------+------------+------------+--------------+-------------------+----------
 22 | 28     | /          | /proc      | private      | -                 | proc
 24 | 28     | /          | /dev       | private      | -                 | devtmpfs
 59 | 28     | /tmp/l72d1 | /tmp/l72d2 | private      | -                 | ext4
 58 | 28     | /tmp/l72a  | /tmp/l72a  | shared       | shared:1          | ext4
 88 | 60     | /tmp/l72a  | /tmp/l72a  | shared+slave | shared:2 master:1 | ext4
 89 | 60     | /tmp/l72a  | /tmp/l72a  | unbindable   | unbindable        | ext4
bind mount: /tmp/l72d2 <- /tmp/l72d1 (asl yo'l, fayl tizimi ichida)
```

Jadval `shared:1` shared, `shared:2 master:1` esa `shared+slave` ekanini ko'rsatadi, optional maydonlari yo'q mount (`/proc`, `/dev`, bind) esa private. Bind qatorida `root` (`/tmp/l72d1`) va `point` (`/tmp/l72d2`) farq qiladi: mountinfo'ning o'zi bind ekanini shu bilan ko'rsatadi.

### Laboratoriya: propagation modeli

Namespace'lar va mount turlarini modelda ifodalaymiz: shared a'zolar guruhga, slave'lar master guruhga bog'lanadi. Hodisa yuborilganda uni kim olishi shu qoidalar bilan hisoblanadi.

```os run
type Mode = "shared" | "slave" | "private";
type Mnt = { ns: string; mode: Mode; group?: number; master?: number }; // shared'da group, slave'da master (shared+slave'da ikkalasi)

function receivers(src: Mnt, all: Mnt[]): string[] {
  const out = new Set<string>([src.ns]);
  if (src.mode === "private") return [...out];
  const reached = new Set<number>();
  if (src.group !== undefined && src.mode === "shared") reached.add(src.group);
  let grew = true;
  while (grew) {
    grew = false;
    for (const m of all) {
      const peer = m.group !== undefined && reached.has(m.group) && m.mode === "shared";
      const slave = m.master !== undefined && reached.has(m.master);
      if (peer || slave) {
        out.add(m.ns);
        if (m.group !== undefined && !reached.has(m.group)) { reached.add(m.group); grew = true; }
      }
    }
  }
  return [...out].sort();
}
const sc = (name: string, who: string, all: Mnt[]) => ({ holat: name, "kim mount qildi": who, "kimda ko'rinadi": receivers(all.find((m) => m.ns === who)!, all).join(", ") });
const peers: Mnt[] = [{ ns: "host", mode: "shared", group: 1 }, { ns: "child", mode: "shared", group: 1 }];
const priv: Mnt[] = [{ ns: "host", mode: "private" }, { ns: "child", mode: "private" }];
const slave: Mnt[] = [{ ns: "host", mode: "shared", group: 1 }, { ns: "child", mode: "slave", master: 1 }];
const chain: Mnt[] = [{ ns: "host", mode: "shared", group: 1 }, { ns: "pod", mode: "shared", group: 2, master: 1 }, { ns: "sidecar", mode: "shared", group: 2 }];
os.table([
  sc("ikkalasi shared (peer)", "child", peers), sc("ikkalasi private", "child", priv),
  sc("child slave", "host", slave), sc("child slave", "child", slave),
  sc("shared+slave zanjiri", "host", chain), sc("shared+slave zanjiri", "pod", chain), sc("shared+slave zanjiri", "sidecar", chain),
]);
```

```text
 holat                  | kim mount qildi | kimda ko'rinadi
------------------------+-----------------+--------------------
 ikkalasi shared (peer) | child           | child, host
 ikkalasi private       | child           | child
 child slave            | host            | child, host
 child slave            | child           | child
 shared+slave zanjiri   | host            | host, pod, sidecar
 shared+slave zanjiri   | pod             | pod, sidecar
 shared+slave zanjiri   | sidecar         | pod, sidecar
```

Natijalar real tajribalar bilan mos: peer'lar bir-biriga ko'rinadi, private'lar yo'q, slave faqat master'dan oladi. Zanjirda `host` hodisasi hammaga o'tadi, `pod`niki faqat `pod` va `sidecar`ga (peer group 2), `host`ga qaytmaydi. Model faqat ko'rinishni hisoblaydi: haqiqiy kernel mount ID'lar, namespace'ning o'z nusxalari va unmount hodisalarini ham boshqaradi.

### Mashq: yo'lga mos mount

Kernel yo'lni komponent bo'yicha yuradi va mount nuqtasiga duch kelganda fayl tizimini almashtiradi. `mountFor` shu qoidani modellaydi: eng chuqur mos nuqta g'olib, bir nuqtadagi ikki mount'dan oxirgisi.

```os run
type Mount = { id: number; point: string };

function mountFor(path: string, mounts: Mount[]): number {
  // TODO: komponent chegarasini hisobga oling (faqat startsWith yetarli emas)
  let best = mounts[0];
  for (const m of mounts) {
    if (path.startsWith(m.point) && m.point.length >= best.point.length) best = m;
  }
  return best.id;
}

const mounts: Mount[] = [{ id: 1, point: "/" }, { id: 2, point: "/data" }, { id: 3, point: "/var/lib/docker" }];
console.log(mountFor("/data/x", mounts), mountFor("/data2/x", mounts), mountFor("/var/lib/docker/overlay2", mounts));
```

```os test
const ms = [{ id: 1, point: "/" }, { id: 2, point: "/var" }, { id: 3, point: "/var/lib/docker" }, { id: 4, point: "/data" }];
check("ichma-ich mount'larda eng chuqur g'olib", () => mountFor("/var/lib/docker/overlay2/x", ms) === 3);
check("/data nuqtasi /data2/file ga tegishli emas", () => mountFor("/data2/file", ms) === 1);
check("mount nuqtasining o'zi o'z mount'iga tegishli", () => mountFor("/var", ms) === 2 && mountFor("/data", ms) === 4);
check("bir nuqtadagi ikki mount'dan oxirgisi ko'rinadi", () => mountFor("/mnt/f", [{ id: 1, point: "/" }, { id: 5, point: "/mnt" }, { id: 6, point: "/mnt" }]) === 6);
check("oxirgi / va // hisobga olinmaydi", () => mountFor("/var//lib/", ms) === 2 && mountFor("/data/", ms) === 4);
check("hech narsa mos kelmasa ildiz", () => mountFor("/etc/passwd", ms) === 1 && mountFor("/", ms) === 1);
```

## Qachon qo'llamaslik kerak

**Bind mount'ni "nusxa" deb ishlatish.** U nusxa emas: asl katalogda o'zgarish darhol ko'rinadi, o'chirsangiz ikkala joydan ham yo'qoladi. Himoyalangan nusxa kerak bo'lsa snapshot yoki alohida nusxa tanlang (70-dars).

**Faqat `-o ro` ga ishonish.** `ro` bind mount faqat shu yo'l orqali yozishni to'xtatadi. Asl yo'l yoki boshqa mount hamon yozadi. Agar fayl tizimining o'zi yoziladigan bo'lsa, `ro` bayrog'i himoya emas, kelishuv.

**Shared propagation'ni bilmasdan qoldirish.** Konteynerga host `/` yoki katta daraxtni `rshared` qilib ulash konteyner ichidagi `mount` va `umount` host'ga o'tishiga olib keladi. Default private yoki `rslave` xavfsizroq. Faqat host mount'larini konteynerga ko'rsatish kerak bo'lsa `rslave`, ikki tomonlama kerak bo'lsa `rshared` (Kubernetes'da `Bidirectional`).

**Mount nuqtasiga to'g'ridan-to'g'ri ma'lumot yozish.** Mount qilinmagan katalogga ilova fayl yozsa va keyin boshqa fayl tizimi mount qilinsa, yozilgan fayllar yashirinadi, lekin joy hamon band. `df` va `du` farqi shundan (75-dars).

**`umount -l` va `-f` ni birinchi chora qilish.** Lazy unmount sababni yashiradi, jarayonlar eski fayl tizimi bilan ishlayveradi. Avval `lsof`/`fuser` bilan kim ushlab turganini toping.

## Production'da

- `findmnt` (daraxt), `findmnt -T <yo'l>` (yo'l qaysi mount'da), `findmnt -o TARGET,SOURCE,FSTYPE,OPTIONS,PROPAGATION`. `/proc/self/mountinfo` skript uchun aniqroq (ID'lar, `root`, optional maydonlar).
- Konteyner ichidagi mount'lar: `nsenter -t <pid> -m findmnt` yoki `cat /proc/<pid>/mountinfo`. Host va konteyner `peer group` raqamlari (`shared:N`) mos kelsa, ular bog'langan.
- `umount ... busy`: `lsof +f -- <nuqta>` va `fuser -vm <nuqta>`. `cwd` bo'lsa ham ushlab turadi.
- Disk bandligi va `du` mos kelmasa: yashirin fayllarni topish uchun `mount --bind / /mnt/root` (rekursiv emas) qilib `du -sh /mnt/root/*` ko'ring, keyin `umount /mnt/root`.
- Fayl tizimi bandligi va "Read-only file system" xatolarini tekshirganda yo'lning qaysi mount'da ekanini va `ro` bayrog'i per-mount yoki superblock darajasida ekanini farqlang (`findmnt -no OPTIONS -T <yo'l>`).
- Docker/Kubernetes: `-v ...:ro`, `--mount type=bind,...,bind-propagation=rslave`, `mountPropagation: HostToContainer`. Mount propagation nima uchun kerakligini oldin aniqlang.

## Xulosa

- Mount - fayl tizimini daraxtdagi katalogga ulash: nuqtadagi eski mazmun yashirinadi (joyni egallab turadi), stacked mount'larda oxirgisi ko'rinadi. Har namespace o'z mount daraxtiga ega.
- Bind mount - mavjud daraxtning ikkinchi ko'rinishi (inode bir xil). `ro` per-mount bayroq: `remount,bind,ro` faqat shu yo'lni yopadi, asl yo'l yoziladigan qoladi.
- Propagation turi (`shared`, `slave`, `private`, `unbindable`) mount hodisalari namespace'lar orasida tarqalishini boshqaradi. `mountinfo`da `shared:N` va `master:N` maydonlari buni ko'rsatadi, `unshare` default'da private qiladi.
- `umount` busy bo'lsa sababni toping (`lsof`, `fuser`), lazy unmount faqat ko'rinishni olib tashlaydi.
- Konteynerga katalog ulashda `rw/ro` va propagation'ni aniq ko'rsating: ularsiz kutilgan mount ko'rinmaydi yoki ortiqcha ko'rinadi.
- O'lchang: `findmnt -o+PROPAGATION`, `/proc/<pid>/mountinfo`, `strace -e trace=mount`, `lsof <nuqta>`.
