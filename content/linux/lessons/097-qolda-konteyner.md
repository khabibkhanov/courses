---
n: 97
slug: qolda-konteyner
title: "Konteynerni qo'lda yasash: namespace, cgroup va overlayfs"
summary: "Konteyner kernel'da alohida ob'ekt emas: u namespace'lar (ko'rinish), cgroup (resurs), pivot_root (ildiz fayl tizimi) va overlayfs (qatlamli fayl tizimi) yig'indisi. Dars bu to'rt qismni bitta shell skriptda qo'lda yig'adi: overlay'ni lowerdir/upperdir/workdir bilan mount qiladi, whiteout va copy-up'ni ko'rsatadi, unshare bilan namespace'larga o'tadi, pivot_root qiladi va cgroup'da pids.max chegarasini real o'lchaydi. Laboratoriyada overlay qidiruv modeli va ishga tushirish ketma-ketligi tekshiruvi yoziladi."
duration: 65
sources:
  - id: man-unshare1
    note: "unshare(1): --mount, --pid, --fork, --uts, --ipc, --net; mount namespace'da propagation avtomatik private bo'lishi; --fork va --pid"
  - id: k-overlayfs
    note: "Overlay Filesystem: lowerdir/upperdir/workdir, bir nechta lower (o'ngdagisi eng pastki), copy_up, whiteout (0/0 char device), opaque katalog, workdir upperdir bilan bir fs'da"
  - id: k-cgroup-v2
    note: "cgroup'ga jarayon qo'shish (cgroup.procs) va controller semantikasi; bu mashinada v1 pids va memory ierarxiyasi ishlatildi"
  - id: man-pivot-root
    note: "pivot_root(2): new_root mount point bo'lishi, put_old new_root ichida, chdir(\"/\") talabi, propagation cheklovi"
quiz:
  - q: "Image 1 GB, bir host'da shu image'dan 50 ta konteyner ishlayapti. Diskda nima band bo'ladi?"
    options:
      - "50 GB: har konteyner ishga tushganda image'ning to'liq nusxasini upper'ga oladi"
      - "Aniq 1 GB: konteynerlar yozgan hamma o'zgarish RAM'da qoladi, diskka tushmaydi"
      - "1 GB umumiy lower va har konteyner upper'ida o'z o'zgarishlari"
      - "1 GB lower va har konteynerda u o'qigan fayllarning upper'dagi nusxalari"
    answer: 2
    explain: "overlayfs lowerdir qatlamlarini o'zgartirmaydi: ular bir necha konteyner orasida umumiy. Har konteyner yozgan yoki o'chirgan narsa uning upperdir'ida qoladi (yangi fayl, copy-up qilingan fayl, whiteout). Disk sarfi = bir marta image + har konteynerning o'zgarishlari."
  - q: "Konteyner ichida image'dan kelgan `/bin/rm` fayli `rm /bin/rm` bilan o'chirildi. upperdir'da nima paydo bo'ladi va lowerdir'da-chi?"
    options:
      - "upper'da whiteout (0/0 device) paydo bo'ladi, lower'dagi fayl o'zgarmaydi"
      - "upper'da bo'sh oddiy fayl paydo bo'ladi, lower'dagi asl fayl esa o'chiriladi"
      - "Hech narsa o'zgarmaydi: lower read-only, shuning uchun `rm` `EROFS` qaytaradi"
      - "lower'dagi fayl o'chiriladi, upper'ga esa tiklash uchun uning nusxasi qo'yiladi"
    answer: 0
    explain: "Darsdagi tajribada `stat` upper'dagi `bin/rm` ni `character special file` deb ko'rsatdi, lower'dagi fayl esa joyida. Whiteout yuqori qatlamda bir xil nomli quyi qatlam yozuvini yashiradi. Shuning uchun image'dan fayl o'chirish image hajmini kamaytirmaydi."
  - q: "`pivot_root . old` buyrug'i `EINVAL` bilan yiqiladi, `.` esa overlay mount qilingan katalog emas, oddiy papka. Eng ehtimoliy sabab va chora?"
    options:
      - "`pivot_root` faqat overlay ustida ishlaydi, shuning uchun `chroot` ga o'tish kerak"
      - "`put_old` katalogi `old` deb nomlanmasligi kerak, boshqa nom tanlash lozim"
      - "`pivot_root` root'ga ham taqiqlangan, avval `--map-root-user` bilan kirish kerak"
      - "`new_root` mount point emas: uni o'ziga `mount --bind` qilish kerak"
    answer: 3
    explain: "pivot_root(2) talablaridan biri: new_root mount point bo'lishi kerak va hujjat uni bind mount bilan o'zini o'ziga mount qilib tuzatishni aytadi. Overlay mount o'zi mount point beradi, shuning uchun darsdagi skriptda alohida bind kerak bo'lmadi."
  - q: "`unshare --pid /bin/sh` yangi shell ochdi, lekin `echo $$` PID 1 ko'rsatmadi. `--fork` qo'shilganda esa shell 1 raqamini oldi. Nega?"
    options:
      - "`--fork` kernel'dan yangi shell uchun PID raqamini majburan 1 qilib berishni so'raydi"
      - "Yangi PID namespace faqat bolalarga tegishli, `--fork` esa aynan o'sha bolani yaratadi"
      - "`--fork` PID namespace'ni yaratadi, `--pid` esa uni faqat keyinga belgilab qo'yadi"
      - "PID 1 ni `--mount-proc` beradi, `--fork` esa yangi `/proc` ni ko'rishga yordam qiladi"
    answer: 1
    explain: "unshare(1) hujjati `--pid` bilan `--fork` ni birga ishlatishni tushuntiradi: namespace yaratgan jarayonning o'zi emas, uning bolalari yangi PID namespace'ga tushadi, birinchi bola esa PID 1. `--mount-proc` esa faqat yangi /proc ni mount qiladi."
  - q: "Skriptda `echo $$ > cgroup.procs` qatori `unshare` dan oldin bajariladi. Bu tartib nimaga xizmat qiladi?"
    options:
      - "Kernel jarayonni cgroup'ga faqat namespace yaratilishidan oldin qo'shishga ruxsat beradi"
      - "Avlodlar cgroup'ni meros qiladi, limit ichkaridagi hamma fork'ga tushadi"
      - "`unshare` yangi PID namespace ochganda cgroup'ni o'chiradi, shuning uchun oldin yoziladi"
      - "Tartibning ta'siri yo'q: `unshare` bolalari baribir root cgroup'dan boshlab hisoblanadi"
    answer: 1
    explain: "Bola jarayon ota-ona cgroup'ini meros qiladi, namespace almashtirish cgroup a'zoligini o'zgartirmaydi. Darsdagi real tajribada `pids.max=8` bo'lganda 12 ta `sleep` fork'i `Cannot fork` bilan to'xtadi va `pids.events` da `max` hisoblagichi o'sdi."
  - q: "Ikki overlay mount bitta `upperdir` va `workdir` ni birga ishlatsa nima bo'ladi?"
    options:
      - "Ikkalasi ham tezlashadi: page cache va inode'lar umumiy ishlatiladi"
      - "Kernel ikkinchi mount'ni har doim `EBUSY` bilan rad etib, himoya qiladi"
      - "Xatti-harakat undefined: kernel hujjati bunday ulashishni taqiqlaydi"
      - "Ikkinchi mount avtomatik read-only bo'lib, birinchisiga xalal bermaydi"
    answer: 2
    explain: "overlayfs hujjati: upper layer va/yoki workdir boshqa overlay mount'da ishlatilayotgan bo'lsa, xatti-harakat aniqlanmagan. Kernel ikkinchi mount'ni har doim rad etmaydi (bu mashinada 6.18 mount'ni qabul qilib, `dmesg` ga ogohlantirish yozdi). Shuning uchun har konteynerga o'z upper va work katalogi beriladi, lower qatlamlar esa umumiy bo'la oladi."
  - q: "Qo'lda yasalgan konteynerda ichkaridagi `root` uchun host'ga nisbatan qanday xavf bor?"
    options:
      - "Xavf yo'q: `pivot_root` va mount namespace host'ga boradigan yo'lni butunlay yopadi"
      - "Ichki root host'dagi UID 0: bu yerda user namespace ham, seccomp filtri ham yo'q"
      - "Ichki root host'da UID 65534 bo'lib ko'rinadi, lekin fayllarni o'qiy oladi"
      - "Xavf faqat tarmoqda: fayl va qurilmalarni namespace'lar to'liq himoyalaydi"
    answer: 1
    explain: "Darsdagi konteyner mount, PID, UTS, IPC va net namespace'lardan foydalandi, lekin user namespace, capability tushirish, seccomp va /proc maskalash yo'q. Shuning uchun u o'quv modeli: production'da runc yoki podman kabi runtime'lar bu qatlamlarni qo'shadi (98-dars). user namespace uchun 94-darsga qarang."
task:
  title: "Overlay qidiruvi: lookup va readdir"
  prompt: |
    Overlay qatlamlarini `Layer = Record<string, string | null>` ko'rinishida beramiz: kalit yo'l, qiymat mazmun, `null` esa whiteout (shu yo'l va uning ostidagi hamma narsa quyi qatlamlardan yashiriladi). `layers[0]` eng yuqori (upper), oxirgisi eng pastki.

    Ikki funksiyani yozing:
    - `lookup(layers, path)`: yuqoridan pastga qatlamlarni ko'radi. Qatlamda `path` o'zi bo'lsa, shu yozuv hal qiladi (`null` bo'lsa `undefined`). `path` ning ota-katalogi (masalan `/etc`) shu qatlamda `null` bo'lsa, `undefined`. Hech qatlamda yo'q bo'lsa `undefined`.
    - `readdir(layers, dir)`: `dir` ning bevosita bolalari nomlari (faqat nom, yo'lsiz), tartiblangan va takrorlanmaydigan. Nom ko'rinadigan bo'lishi uchun shu nom bilan boshlanuvchi kamida bitta yo'l (o'zi yoki ichidagi) `lookup` bo'yicha `undefined` bo'lmasligi kerak.

    Yo'llar `/` bilan boshlanadi; `readdir(layers, "/")` ildizni ko'rsatadi.
  lang: ts
  starter: |
    type Layer = Record<string, string | null>;

    function lookup(layers: Layer[], path: string): string | undefined {
      // TODO: yuqoridan pastga yur; o'zi yoki ota-katalog whiteout bo'lsa undefined
      return undefined;
    }

    function readdir(layers: Layer[], dir: string): string[] {
      // TODO: bolalar nomlari, ko'rinadiganlari, tartiblangan, takrorsiz
      return [];
    }

    const layers: Layer[] = [
      { "/bin/rm": null, "/app/main": "ELF-app" },
      { "/etc/motd": "debian", "/bin/sh": "ELF-sh", "/bin/rm": "ELF-rm" },
    ];
    console.log(lookup(layers, "/bin/rm"), readdir(layers, "/bin"));
  solution: |
    type Layer = Record<string, string | null>;

    function lookup(layers: Layer[], path: string): string | undefined {
      const parts = path.split("/").filter(Boolean);
      const ancestors: string[] = [];
      for (let i = 1; i < parts.length; i++) ancestors.push("/" + parts.slice(0, i).join("/"));
      for (const layer of layers) {
        if (path in layer) return layer[path] === null ? undefined : layer[path]!;
        if (ancestors.some(a => layer[a] === null)) return undefined;
      }
      return undefined;
    }

    function readdir(layers: Layer[], dir: string): string[] {
      const prefix = dir === "/" ? "/" : dir + "/";
      const names = new Set<string>();
      for (const layer of layers) {
        for (const p of Object.keys(layer)) {
          if (!p.startsWith(prefix) || p === dir) continue;
          const name = p.slice(prefix.length).split("/")[0];
          if (!name) continue;
          const child = prefix + name;
          const seen = layers.some(l => Object.keys(l).some(q => (q === child || q.startsWith(child + "/")) && lookup(layers, q) !== undefined));
          if (seen) names.add(name);
        }
      }
      return [...names].sort();
    }

    const layers: Layer[] = [
      { "/bin/rm": null, "/app/main": "ELF-app" },
      { "/etc/motd": "debian", "/bin/sh": "ELF-sh", "/bin/rm": "ELF-rm" },
    ];
    console.log(lookup(layers, "/bin/rm"), readdir(layers, "/bin"));
  solutionNotes: |
    - `lookup` qatlamlarni yuqoridan pastga ko'radi va birinchi topilgan yozuv qarorni beradi: `null` (whiteout) quyi qatlamdagi bir xil nomni yashiradi. Ota-katalog whiteout bo'lsa hamma bolalari ham yashirin, chunki overlayfs'da katalog whiteout'i uning ostini yopadi.
    - `readdir` nomlarni hamma qatlamdan yig'adi va `Set` takrorlarni olib tashlaydi; "ko'rinadimi" savoliga `lookup` javob beradi, shuning uchun whiteout qilingan nom ro'yxatga kirmaydi.
    - Haqiqiy overlayfs katalogda faqat nomlar ro'yxatini birlashtiradi, mazmunni emas (kernel hujjati: only the lists of names from directories are merged); bu model shu qoidaning soddalashtirilgan ko'rinishi.
    - Model opaque katalog (`trusted.overlay.opaque`) va qayta yaratilgan katalogni hisobga olmaydi: ular real overlay'da quyi qatlam bolalarini butunlay yopadi.
  checklist:
    - "Qatlamlar yuqoridan pastga ko'riladi"
    - "null (whiteout) yozuv quyi qatlamdagi nomni yashiradi"
    - "Ota-katalog whiteout bo'lsa bolalar ham yashirin"
    - "readdir tartiblangan va takrorlanmaydi"
    - "Whiteout qilingan nom readdir'da ko'rinmaydi"
---

## Muammo

Docker `docker run` desa bir soniyadan kam vaqtda "yangi mashina" tayyor bo'ladi. Image 1 GB, lekin xuddi shu image'dan 50 ta konteyner ishga tushirsangiz disk 50 GB ga to'lmaydi. Konteyner ichida `rm -rf /usr` qilsangiz, image buzilmaydi: yangisini ishga tushirsangiz hammasi joyida. Konteynerda `ps` faqat o'z jarayonlaringizni ko'rsatadi, hostname boshqa, fayl tizimi esa butunlay boshqa distributiv kabi. Va shunga qaramay `ps aux` host'da konteyner jarayonini oddiy jarayon sifatida ko'rsatadi.

Bu "sehr"ning nomi bor, lekin kernel'da `container` degan ob'ekt yo'q. Docker, Podman va Kubernetes ostida yotgan narsa oldingi darslardagi bir nechta mexanizmning kombinatsiyasi. Ularni qo'lda yig'masdan turib, "nega konteynerdagi o'zgarishlar yo'qoladi", "nega fayl o'chirish image'ni kichraytirmaydi" yoki "nega konteyner ichidagi root xavfli" savollariga javob berish qiyin. Bu darsda skriptdagi bir necha qator bilan konteynerning ishlaydigan prototipini yasaymiz va har qismning vazifasini real tizimda ko'ramiz.

## Asosiy g'oya

Konteyner to'rt qismdan iborat, va har biri alohida kernel imkoniyati:

| Qism | Nima beradi | Kernel mexanizmi | Dars |
|---|---|---|---|
| Ko'rinish | O'z PID'lari, hostname, mount'lar, tarmoq | namespace'lar | 92-94 |
| Resurs | Xotira, CPU, jarayon soni chegarasi | cgroup | 95-96 |
| Ildiz | O'z `/` katalogi | `pivot_root` va mount namespace | 93 |
| Qatlamlar | Umumiy image va yozuvchi yupqa qatlam | overlayfs | shu dars |

Konteyner ishga tushirish shu qismlarni ma'lum tartibda yig'ish: avval cgroup'ga kirish, so'ng namespace'larni yaratish, keyin overlay mount qilish, `pivot_root` bilan ildizni almashtirish, `/proc` mount qilish, eski ildizni uzish va nihoyat ilovani `exec` qilish. Runtime'lar (runc, crun) aynan shu ishni qiladi, faqat ko'proq xavfsizlik qatlami bilan.

**overlayfs** esa qatlamli fayl tizimi: bir nechta katalogni bitta ko'rinishga birlashtiradi. Pastki qatlamlar (**lowerdir**) faqat o'qish uchun, yuqoridagi qatlam (**upperdir**) yoziladigan. Image qatlamlari lowerdir'ga aylanadi, konteynerning o'z o'zgarishlari upperdir'ga tushadi. Shuning uchun 50 konteyner bitta image'ni bo'lishadi, har biri esa faqat o'z farqini saqlaydi.

## Chuqurroq: overlayfs qoidalari va unshare tafsilotlari

### Mount parametrlari

Kernel hujjati overlay'ni shunday mount qilishni ko'rsatadi: `mount -t overlay overlay -olowerdir=/lower,upperdir=/upper,workdir=/work /merged`. Uchta katalog va natija:

- `lowerdir`: bir yoki bir nechta quyi qatlam. Bir nechtasi ikki nuqta bilan ajratiladi; hujjatga ko'ra o'ngdan chapga stack qilinadi: eng o'ngdagisi eng pastki, eng chapdagisi eng yuqori lower. `upperdir` va `workdir` berilmasa overlay read-only bo'ladi (hujjatdagi misol bir nechta lower bilan). Bizning mashinada bitta `lowerdir` va upper'siz mount urinishi `wrong fs type` xatosi bilan rad etildi, shuning uchun biz doim upper va work beramiz.
- `upperdir`: yoziladigan qatlam. Yangi fayllar, o'zgartirilgan fayllar va whiteout'lar shu yerga tushadi.
- `workdir`: kernel'ning ichki ish katalogi. Hujjat talabi: u upperdir bilan bir fayl tizimida bo'lishi kerak. Mount ishlayotganda unga qo'l tekkizmang.
- `merged`: birlashgan ko'rinish, ya'ni konteynerning ildizi bo'ladigan mount point.

Muhim cheklov: upper va work yo'llarini bir vaqtda ikkita overlay'da ishlatish mumkin emas, xatti-harakat aniqlanmagan. Shuning uchun har konteyner o'z upper va work katalogini oladi, lower'lar esa umumiy.

### Qidiruv, copy-up va whiteout

Merged katalogda nom so'ralganda kernel qatlamlarni yuqoridan pastga ko'radi. Ikkala qatlamda ham katalog topilsa, ular birlashtiriladi (faqat nomlar ro'yxati); katalog bo'lmagan ob'ekt (fayl, symlink) esa eng yuqori topilgan qatlamdan beriladi.

Quyi qatlamdagi faylga yozish kerak bo'lganda (yozish uchun ochish, `chmod`, `chown`) kernel avval uni upper'ga ko'chiradi: bu **copy-up**. Hujjat tartibni shunday beradi: avval ichida turgan katalog upper'da yaratiladi (kerak bo'lsa ota-bobolari ham), keyin shu metadata bilan ob'ekt, so'ng fayl ma'lumotlari ko'chiriladi, oxirida extended attribute'lar. Copy-up fayl darajasida ishlaydi: 1 GB faylning bitta baytini o'zgartirsangiz ham, hujjatdagi maxsus metadata-only rejimi yoqilmagan bo'lsa, butun fayl ko'chiriladi. Shuning uchun katta o'zgaruvchan fayllarni (ma'lumotlar bazasi) overlay'da emas, volume'da saqlash kerak.

O'chirish uchun kernel quyi qatlamga tegmaydi. U upper'da **whiteout** yaratadi: hujjatga ko'ra 0/0 qurilma raqamli character device (yoki maxsus xattr'li nol hajmli fayl). Yuqori qatlamda whiteout topilgan merged katalogda quyi qatlamdagi bir xil nom e'tiborga olinmaydi. Katalog uchun alohida holat bor: `trusted.overlay.opaque=y` xattr'li katalog quyi qatlam mazmunini butunlay yopadi. Fayl o'chirish image'ni kichraytirmaydi: aksincha upper'ga bitta belgi qo'shadi.

Yana bir nozik joy: katalogni rename qilish `redirect_dir` xususiyati o'chiq bo'lsa `EXDEV` ("Invalid cross-device link") qaytarishi mumkin (hujjat: xususiyat o'chiq bo'lsa, quyi yoki merged katalogni rename qilish shu xato bilan tugaydi). Ilovalar `rename` xatosini oddiy fallback (copy va delete) bilan hal qilmasa, buni sezadi. Overlay `st_dev` va `st_ino` qiymatlarini ham to'liq POSIX uslubida bermaydi, bu ba'zi dasturlarga ta'sir qiladi.

### unshare'ning o'ziga xos jihatlari

`unshare` bilan namespace yaratganda ikki narsani yodda tuting. Birinchidan, unshare(1) util-linux 2.27 dan boshlab yangi mount namespace'da propagation'ni avtomatik `private` qiladi (kernel'ning default'i ham `private`). Bu konteynerning mount'lari host'ga tarqalmasligi uchun kerak; `--propagation unchanged` bilan buni o'chirsa bo'ladi. Ikkinchidan, `--pid` yolg'iz yetmaydi: unshare o'zi yangi PID namespace'ga o'tmaydi, uning bolalari o'tadi, shuning uchun `--fork` bilan birga ishlatiladi va birinchi bola PID 1 bo'ladi. 93-darsda ko'rganimizdek, PID 1 maxsus semantikaga ega (signal va zombie).

Cgroup va namespace bir-biriga bog'liq emas: namespace almashtirish jarayonning cgroup a'zoligini o'zgartirmaydi, bola esa ota-ona cgroup'ini meros qiladi. Shuning uchun cgroup'ga kirishni namespace yaratishdan oldin bajaramiz, shunda ichkaridagi hamma jarayon chegara ostida bo'ladi.

## Misol: konteynerni bosqichma-bosqich yasash

Quyidagi tajribalar shu mashinada (Ubuntu 24.04, kernel 6.18, root) bajarildi. cgroup'lar bu yerda v1 ierarxiyasida (95-darsda ko'rganimizdek), shuning uchun `memory` va `pids` fayllari `/sys/fs/cgroup/<controller>/` ostida. Hamma yo'l va nom `l97` bilan boshlanadi.

### 1-qadam: lower qatlam

Lower qatlam uchun minimal rootfs kerak: bir necha buyruq va ularning kutubxonalari. `ldd` dinamik bog'liqliklarni beradi.

```bash
R=/tmp/l97; mkdir -p $R/lower/etc $R/lower/bin $R/upper $R/work $R/merged
for b in sh ls cat sleep rm mount umount; do cp /bin/$b $R/lower/bin/; ldd /bin/$b | grep -o '/[^ ]*'; done | sort -u |
  while read l; do mkdir -p $R/lower$(dirname $l); cp $l $R/lower$l; done
echo "bu lower qatlamidagi motd" > $R/lower/etc/motd
du -sh $R/lower | cut -f1; ls $R/lower $R/lower/bin | tr '\n' ' '
```

```text
4.1M
/tmp/l97/lower: bin etc lib lib64  /tmp/l97/lower/bin: cat ls mount rm sh sleep umount
```

### 2-qadam: overlay mantiqi

Hali namespace'siz, oddiy host'da overlay mount qilamiz, konteyner kabi yozamiz va o'chiramiz. Keyin merged, lower va upper'ni solishtiramiz.

```bash
R=/tmp/l97
mount -t overlay overlay -o lowerdir=$R/lower,upperdir=$R/upper,workdir=$R/work $R/merged
echo "konteyner yozdi" > $R/merged/etc/motd
echo "yangi" > $R/merged/yangi.txt
rm $R/merged/bin/rm
echo "merged:  $(cat $R/merged/etc/motd) | $(ls $R/merged/bin | tr '\n' ' ')"
echo "lower:   $(cat $R/lower/etc/motd) | $(ls $R/lower/bin | tr '\n' ' ')"
stat -c 'upper:   %n -> %F' $R/upper/etc/motd $R/upper/yangi.txt $R/upper/bin/rm
umount $R/merged
```

```text
merged:  konteyner yozdi | cat ls mount sh sleep umount
lower:   bu lower qatlamidagi motd | cat ls mount rm sh sleep umount
upper:   /tmp/l97/upper/etc/motd -> regular file
upper:   /tmp/l97/upper/yangi.txt -> regular file
upper:   /tmp/l97/upper/bin/rm -> character special file
```

Hammasi hujjatdagiday. `/etc/motd` ga yozish copy-up'ni ishga tushirdi: yangi mazmun upper'da, lower'dagi asl nusxa o'zgarmadi. `yangi.txt` faqat upper'da. `rm` esa lower'dan o'chirilmadi: merged ro'yxatida yo'q, lower ro'yxatida bor, upper'da esa u `character special file`, ya'ni whiteout. Mount ma'lumotini kernel shunday ko'rsatadi (mount turgan paytda olingan):

```bash
grep ' overlay ' /proc/self/mountinfo | grep l97
```

```text
60 28 0:43 / /tmp/l97/merged rw,relatime - overlay overlay rw,lowerdir=/tmp/l97/lower,upperdir=/tmp/l97/upper,workdir=/tmp/l97/work,uuid=on
```

`lowerdir`, `upperdir`, `workdir` aynan mount opsiyalari: Docker'ning overlay2 drayveri ham shu opsiyalardan foydalanadi, shuning uchun u yerda `lowerdir=` ro'yxati image qatlamlari soniga qarab uzun bo'ladi (bu mashinada Docker yo'q, shuning uchun buni o'zimiz tekshirmadik).

### 3-qadam: to'liq konteyner

Endi hammasini birlashtiramiz: cgroup yaratamiz (xotira 32 MiB, jarayonlar soni 8), skript o'zini cgroup'ga qo'shadi va `unshare` bilan mount, PID, UTS, IPC va tarmoq namespace'lariga o'tadi. Ichkarida `init` skript overlay'ni mount qiladi, `/dev/null` ni bind qiladi (rootfs'da qurilma fayllari yo'q), `pivot_root` qiladi va yangi ildizda `sh` ni ishga tushiradi.

```bash
R=/tmp/l97
rm -rf $R/upper $R/work; mkdir -p $R/upper $R/work
for c in memory pids; do mkdir /sys/fs/cgroup/$c/l97; done
echo 33554432 > /sys/fs/cgroup/memory/l97/memory.limit_in_bytes
echo 8 > /sys/fs/cgroup/pids/l97/pids.max
cat > /tmp/l97-init.sh <<'INIT'
#!/bin/sh
R=/tmp/l97
hostname l97
mount -t overlay overlay -o lowerdir=$R/lower,upperdir=$R/upper,workdir=$R/work $R/merged
mkdir -p $R/merged/proc $R/merged/old $R/merged/dev; touch $R/merged/dev/null
mount --bind /dev/null $R/merged/dev/null
cd $R/merged && pivot_root . old && cd /
exec /bin/sh -c '
mount -t proc proc /proc
echo "hostname: $(cat /proc/sys/kernel/hostname)"
n=0; for p in /proc/[0-9]*; do n=$((n+1)); done
echo "PID 1: $(cat /proc/1/comm), jarayonlar soni: $n"
while read l; do case $l in *memory*|*pids*) echo "cgroup: $l";; esac; done < /proc/self/cgroup
echo "motd: $(cat /etc/motd)"; echo "konteyner yozdi" > /etc/motd
(for i in 1 2 3 4 5 6 7 8 9 10 11 12; do sleep 2 & done)
umount -l /old'
INIT
chmod +x /tmp/l97-init.sh
sh -c 'echo $$ > /sys/fs/cgroup/memory/l97/cgroup.procs; echo $$ > /sys/fs/cgroup/pids/l97/cgroup.procs
       exec unshare --mount --pid --fork --uts --ipc --net /tmp/l97-init.sh' 2>&1
echo "host hostname: $(hostname)"
echo "pids.max=$(cat /sys/fs/cgroup/pids/l97/pids.max) $(cat /sys/fs/cgroup/pids/l97/pids.events)"
echo "host motd (upper): $(cat $R/upper/etc/motd); lower: $(cat $R/lower/etc/motd)"
```

```text
hostname: l97
PID 1: sh, jarayonlar soni: 1
cgroup: 8:pids:/l97
cgroup: 4:memory:/l97
motd: bu lower qatlamidagi motd
/bin/sh: 1633970541: Cannot fork
host hostname: vm
pids.max=8 max 1
host motd (upper): konteyner yozdi; lower: bu lower qatlamidagi motd
```

Har satr bir qismni isbotlaydi. `hostname: l97` va host'dagi `vm`: UTS namespace ajratdi. `PID 1: sh` va jarayonlar soni 1: PID namespace va yangi `/proc`. `cgroup: ... /l97`: konteyner jarayoni cgroup'da. `motd` ni ichkaridan o'qish lower'dagi matnni berdi, yozish esa upper'dagi nusxaga tushdi: host'dan qaralganda upper'da `konteyner yozdi`, lower esa o'zgarmagan. Oxirgi qismda `sleep`'larni fork qilganda `pids.max=8` ga urildik: `Cannot fork` xabari (satrdagi raqam shell'ning ichki xabari, ahamiyatsiz) va `pids.events` da `max 1`. Xotira limiti ham o'rnatilgan, lekin uni bu skriptda sinamadik: xotira OOM tajribasi 96-darsda.

Bu konteynerning to'liq retsepti. Qolgan hamma narsa (Docker, runc, containerd) shu qadamlarning ustiga qurilgan: image'ni yuklash, qatlamlarni ochish, tarmoq (veth), xavfsizlik profillari.

### Laboratoriyada: overlay modeli

Kernel'ning overlay qoidalarini kichik modelda takrorlaymiz: ikki lower qatlam, upper bo'sh. Har amal uchun natijani va upper'dagi o'zgarishni ko'ramiz. `-` natija "topilmadi" (ENOENT) yoki qiymat qaytmaganini bildiradi.

```os run
type Entry = string | null; // null = whiteout
class Overlay {
  upper: Record<string, Entry> = {};
  copyUps = 0;
  constructor(public lowers: Record<string, string>[]) {} // yuqoridan pastga
  private fromLower(p: string): string | undefined {
    for (const l of this.lowers) if (p in l) return l[p];
    return undefined;
  }
  read(p: string): string | undefined {
    if (p in this.upper) return this.upper[p] === null ? undefined : this.upper[p]!;
    return this.fromLower(p);
  }
  write(p: string, data: string): void {
    if (!(p in this.upper) && this.fromLower(p) !== undefined) this.copyUps++;
    this.upper[p] = data;
  }
  remove(p: string): void {
    if (this.fromLower(p) !== undefined) this.upper[p] = null;
    else delete this.upper[p];
  }
}
const base = { "/etc/motd": "debian", "/bin/sh": "ELF-sh", "/bin/rm": "ELF-rm" };
const app = { "/app/main": "ELF-app", "/etc/motd": "app qatlami" };
const fs = new Overlay([app, base]);
const rows: Record<string, unknown>[] = [];
function step(amal: string, f: () => unknown) {
  const natija = f();
  rows.push({ amal, natija: natija ?? "-", upper: JSON.stringify(fs.upper), "copy-up": fs.copyUps });
}
step("read /etc/motd", () => fs.read("/etc/motd"));
step("read /bin/sh", () => fs.read("/bin/sh"));
step("write /etc/motd", () => fs.write("/etc/motd", "konteyner"));
step("write /bin/sh", () => fs.write("/bin/sh", "ELF-sh2"));
step("remove /bin/rm", () => fs.remove("/bin/rm"));
step("read /bin/rm", () => fs.read("/bin/rm"));
step("write /tmp/x", () => fs.write("/tmp/x", "yangi"));
step("remove /tmp/x", () => fs.remove("/tmp/x"));
os.table(rows);
```

```text
 amal            | natija      | upper                                                                         | copy-up
-----------------+-------------+-------------------------------------------------------------------------------+---------
 read /etc/motd  | app qatlami | {}                                                                            | 0
 read /bin/sh    | ELF-sh      | {}                                                                            | 0
 write /etc/motd | -           | {"/etc/motd":"konteyner"}                                                     | 1
 write /bin/sh   | -           | {"/etc/motd":"konteyner","/bin/sh":"ELF-sh2"}                                 | 2
 remove /bin/rm  | -           | {"/etc/motd":"konteyner","/bin/sh":"ELF-sh2","/bin/rm":null}                  | 2
 read /bin/rm    | -           | {"/etc/motd":"konteyner","/bin/sh":"ELF-sh2","/bin/rm":null}                  | 2
 write /tmp/x    | -           | {"/etc/motd":"konteyner","/bin/sh":"ELF-sh2","/bin/rm":null,"/tmp/x":"yangi"} | 2
 remove /tmp/x   | -           | {"/etc/motd":"konteyner","/bin/sh":"ELF-sh2","/bin/rm":null}                  | 2
```

Model hujjatdagi qoidalarni ko'rsatadi: `/etc/motd` ni o'qish yuqori lower'dan (`app qatlami`), yozish esa uni upper'ga ko'chirdi (copy-up soni 1), `/bin/sh` yozilganda soni 2 bo'ldi. `/bin/rm` o'chirilganda upper'da `null` (whiteout) paydo bo'ldi va o'qish "topilmadi" qaytardi, holbuki lower'da fayl bor. Faqat upper'da yaratilgan `/tmp/x` o'chirilganda esa whiteout kerak emas: yozuv shunchaki yo'qoladi, chunki quyi qatlamda yashirish uchun hech narsa yo'q.

Ikkinchi model konteyner ishga tushirish tartibini tekshiradi. Har qadamning old sharti bor, va bu shartlar yuqoridagi skript va pivot_root(2) talablaridan kelib chiqadi: `pivot_root` uchun yangi ildiz mount point bo'lishi kerak (overlay mount undan keyin), mount namespace'siz mount host'ni o'zgartiradi, `exec` esa ildiz almashgandan va eski ildiz uzilgandan keyin bajariladi.

```os run
// Konteyner ishga tushirish ketma-ketligi: har qadamning old sharti bor.
const needs: Record<string, string[]> = {
  "cgroup'ga qo'shilish": [],
  "unshare --mount --pid --uts --net": ["cgroup'ga qo'shilish"],
  "overlay mount": ["unshare --mount --pid --uts --net"],
  "pivot_root": ["overlay mount"],
  "proc mount": ["pivot_root"],
  "umount /old": ["pivot_root"],
  "exec ilova": ["proc mount", "umount /old"],
};
function tekshir(nom: string, ketma: string[]) {
  const bajarildi = new Set<string>();
  for (const q of ketma) {
    const yetmaydi = (needs[q] ?? []).filter(x => !bajarildi.has(x));
    if (yetmaydi.length) return { ketma: nom, natija: "rad", sabab: `${q}: avval kerak -> ${yetmaydi.join(", ")}` };
    bajarildi.add(q);
  }
  return { ketma: nom, natija: "ok", sabab: `${ketma.length} qadam` };
}
const togri = ["cgroup'ga qo'shilish", "unshare --mount --pid --uts --net", "overlay mount", "pivot_root", "proc mount", "umount /old", "exec ilova"];
const rows = [
  tekshir("to'g'ri tartib", togri),
  tekshir("unshare'siz mount", ["cgroup'ga qo'shilish", "overlay mount", ...togri.slice(3)]),
  tekshir("pivot_root overlay'siz", ["cgroup'ga qo'shilish", "unshare --mount --pid --uts --net", "pivot_root"]),
  tekshir("ilova darhol", ["exec ilova"]),
];
os.table(rows);
```

```text
 ketma                  | natija | sabab
------------------------+--------+-----------------------------------------------------------------
 to'g'ri tartib         | ok     | 7 qadam
 unshare'siz mount      | rad    | overlay mount: avval kerak -> unshare --mount --pid --uts --net
 pivot_root overlay'siz | rad    | pivot_root: avval kerak -> overlay mount
 ilova darhol           | rad    | exec ilova: avval kerak -> proc mount, umount /old
```

### Mashq: overlay qidiruvi

Yuqoridagi model faqat bitta qatlamga yozadi. Haqiqiy qidiruvni yozing: `lookup` qatlamlarni yuqoridan pastga ko'rib whiteout'larni hisobga oladi, `readdir` esa katalogdagi ko'rinadigan nomlarni qaytaradi.

```os run
type Layer = Record<string, string | null>;

function lookup(layers: Layer[], path: string): string | undefined {
  // TODO: yuqoridan pastga yur; o'zi yoki ota-katalog whiteout bo'lsa undefined
  return undefined;
}

function readdir(layers: Layer[], dir: string): string[] {
  // TODO: bolalar nomlari, ko'rinadiganlari, tartiblangan, takrorsiz
  return [];
}

const layers: Layer[] = [
  { "/bin/rm": null, "/app/main": "ELF-app" },
  { "/etc/motd": "debian", "/bin/sh": "ELF-sh", "/bin/rm": "ELF-rm" },
];
console.log(lookup(layers, "/bin/rm"), readdir(layers, "/bin"));
```

```os test
check("yuqori qatlam quyi qatlamni yopadi", () => lookup([{ "/etc/motd": "U" }, { "/etc/motd": "L" }], "/etc/motd") === "U");
check("yuqorida yo'q bo'lsa quyi qatlamdan olinadi", () => lookup(layers, "/etc/motd") === "debian");
check("fayl whiteout'i quyi qatlamdagi faylni yashiradi", () => lookup(layers, "/bin/rm") === undefined);
check("katalog whiteout'i bolalarni ham yashiradi", () => lookup([{ "/etc": null }, { "/etc/motd": "L" }], "/etc/motd") === undefined);
check("readdir ikki qatlamni birlashtiradi, tartiblaydi", () => JSON.stringify(readdir([{ "/bin/sh2": "x" }, { "/bin/sh": "a", "/bin/ls": "b" }], "/bin")) === '["ls","sh","sh2"]');
check("readdir whiteout nomini ko'rsatmaydi, ildiz katalog nomlari takrorsiz", () => JSON.stringify(readdir(layers, "/bin")) === '["sh"]' && JSON.stringify(readdir(layers, "/")) === '["app","bin","etc"]');
```

## Qachon qo'llamaslik kerak

Bu darsda yasalgan konteynerni production'da ishlatmang. U ajratadi, lekin himoya qilmaydi. Ichkaridagi `root` host'dagi `root` bilan bir xil UID 0: user namespace ishlatmadik (94-dars), shuning uchun konteynerdan chiqib ketgan hujum host'da to'liq root bo'ladi. Capability to'plami tushirilmagan, seccomp filtri yo'q, `/proc` va `/sys` ning xavfli qismlari maskalanmagan, qurilma fayllari qo'lda berildi. Tarmoq namespace bo'sh: unda faqat `lo` bor va u `DOWN` holatda (bu mashinada `unshare --net` ichida ko'rildi), veth juftligi va NAT sozlash alohida ish. Shuning uchun real ish uchun runc, crun, Podman yoki containerd kabi runtime'lardan foydalaning: ular bu qatlamlarni to'g'ri tartibda qo'shadi (keyingi dars).

overlayfs'ning o'zi ham hamma joyga mos kelmaydi. Katta fayllarni tez-tez qisman o'zgartiradigan yuklama (ma'lumotlar bazasi, virtual mashina diski) copy-up tufayli sekin va ko'p joy oladi: bunday ma'lumotni volume yoki bind mount'ga qo'ying, ya'ni overlay'dan tashqariga. overlayfs to'liq POSIX emas: `st_dev` va `st_ino` o'zgarishi mumkin, katalog rename qilish default'da `EXDEV` berishi mumkin, hard link copy-up talab qiladi. Va upper hamda workdir bitta overlay'ga tegishli bo'lishi kerak, ularni bir-biri bilan bo'lishib bo'lmaydi.

Keng tarqalgan xato: "image'dagi katta faylni o'chirdim, image kichrayadi". Yo'q: quyi qatlam o'zgarmaydi, upper'ga whiteout yoziladi. Hajm kamayishi uchun faylni image qurish bosqichida, bir qatlam ichida yaratib o'chirish kerak, qatlamlar bo'yicha emas (keyingi darsda qatlam tuzilmasi).

## Production'da

Konteyner nima ko'rayotganini host'dan aniqlash uchun oddiy vositalar yetadi: `findmnt -t overlay` yoki `/proc/<pid>/mountinfo` overlay mount'ni va uning `lowerdir`/`upperdir`/`workdir` yo'llarini beradi, ya'ni konteynerning yozgan narsasini ko'rish uchun upperdir'ni to'g'ridan-to'g'ri o'qish mumkin. `lsns` va `/proc/<pid>/ns/*` jarayon qaysi namespace'larda ekanini ko'rsatadi (92-dars), `/proc/<pid>/cgroup` esa qaysi cgroup'da (95-dars). Konteyner "qotib" qolsa, avval host'dan uning PID'sini toping va `nsenter` bilan namespace'larga kiring (93-dars).

Disk bilan bog'liq muammolarda upperdir hajmi asosiy ko'rsatkich: konteyner o'z yozuv qatlamini to'ldirib, host diskini egallashi mumkin. Shu sababli yozuv ko'p yo'nalishlar (log, vaqtinchalik fayl, kesh) uchun volume yoki `tmpfs` ishlatiladi, konteyner fayl tizimi esa mumkin qadar read-only (`--read-only` kabi opsiyalar) qilinadi. Konteynerlarni resurs bo'yicha cgroup chegaralari ushlab turadi (`memory.max`, `pids.max`, 96-dars); `pids.max` fork-bomba'dan himoya qiladi, buni yuqorida `Cannot fork` bilan ko'rdik.

Eslab qoling: bu darsdagi `/tmp/l97...` va `l97` cgroup'lari tajriba tugagach o'chiriladi: avval cgroup'da jarayon qolmaganini tekshiring, keyin `rmdir`.

## Xulosa

- Konteyner kernel ob'ekti emas: namespace'lar (ko'rinish), cgroup (resurs), `pivot_root` (ildiz) va overlayfs (qatlamlar) yig'indisi. Yig'ish tartibi muhim: cgroup, namespace'lar, overlay, pivot_root, `/proc`, `umount /old`, `exec`.
- overlayfs: `lowerdir` (faqat o'qish, bir nechta, o'ngdagisi eng pastki), `upperdir` (yoziladigan), `workdir` (upper bilan bir fs'da), `merged` (natija). Har konteynerga alohida upper va work.
- Yozish copy-up (butun fayl upper'ga ko'chadi), o'chirish whiteout (0/0 character device): quyi qatlam hech qachon o'zgarmaydi, fayl o'chirish image hajmini kamaytirmaydi.
- `unshare --pid` `--fork` bilan ishlatiladi (birinchi bola PID 1); cgroup'ga kirish namespace'dan oldin, chunki avlodlar cgroup'ni meros qiladi (`pids.max` real tajribada `Cannot fork` berdi).
- Qo'lda yasalgan konteyner xavfsiz emas (user namespace, capability, seccomp, maskalash yo'q): production uchun runc va boshqa runtime'lar (98-dars).
