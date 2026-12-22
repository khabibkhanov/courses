---
n: 70
slug: cow-fs
title: "Copy-on-write fayl tizimlari: btrfs va ZFS"
summary: "Fayl tizimi ma'lumotni joyida emas, yangi joyga yozsa nima o'zgaradi: snapshot va reflink nusxa millisekundda bajariladi va joy egallamaydi, har blok checksum bilan tekshiriladi, lekin fragmentatsiya, joy hisobi va ma'lumotlar bazasi yuklamasi murakkablashadi. Real btrfs'da filefrag bilan extent'lar ulashilishi va bo'linishi, reflink va oddiy nusxa vaqti, snapshot, qasddan buzilgan blokda checksum xatosi va scrub, nodatacow'ning narxi ko'rsatiladi. Laboratoriyada copy-on-write daraxti, path copying, checksum tekshiruvi va snapshot hisobi modellanadi."
duration: 60
sources:
  - id: k-btrfs
    note: "umumiy imkoniyatlar ro'yxati: extent, snapshot, subvolume, checksum, reflink, scrub, send/receive"
  - id: btrfs-docs
    note: "subvolume, snapshot va reflink tushunchalari (asosiy ma'lumot sifatida)"
  - id: zfs-docs
    note: "ZFS'ning pool, snapshot va checksum modeli haqida umumiy fon (hujjat shu muhitdan ochilmadi, ZFS bu yerda o'lchanmagan)"
  - id: ostep
    note: "log-structured file system va copy-on-write g'oyasi (LFS bobi), crash consistency"
quiz:
  - q: "btrfs'da `cp --reflink=always` bilan 8 MiB fayl nusxalandi, keyin nusxaning o'rtasiga 64 KiB yozildi. `filefrag -v` nusxada 3 ta extent ko'rsatadi: 0-999 va 1016-2047 bloklari `shared`, 1000-1015 bloklari `shared` belgisiz va boshqa fizik joyda. Originalda hamon bitta extent. Nima bo'ldi?"
    options:
      - "Yozuv originalga ham tushdi: ulashilgan bloklar ikkalasida birga o'zgaradi"
      - "Fayl tizimi nusxani to'liq qayta yozdi, shuning uchun extent'lar bo'linib ketdi"
      - "Yangi 16 blok boshqa joyga yozildi, qolgani ulashilganicha qoldi"
      - "`shared`siz qism hali diskka tushmagan: u faqat page cache'da turgan yozuv"
    answer: 2
    explain: "Reflink nusxa faqat extent ko'rsatkichlarini ulashadi. Ulashilgan blokka yozish joyida bajarilmaydi: yangi blok ajratiladi va faqat yozayotgan fayl metadata'si unga ko'rsatadi. Shuning uchun nusxa uch bo'lakka bo'linadi, original o'zgarmaydi. Butun nusxa qayta yozilgan degan fikr noto'g'ri: faqat o'zgargan 16 blok yangi joyga yozildi, qolgani joyida."
  - q: "Production ma'lumotlar katalogi btrfs subvolume'da. Har kecha snapshot olinadi, eskilari o'chirilmaydi. Katalogdagi fayllar hajmi bir necha oydan beri o'zgarmagan, lekin disk to'lib bormoqda. Eng ehtimolli sabab?"
    options:
      - "Snapshot'lar keyin qayta yozilgan bloklarning eski nusxalarini ham ushlab turadi"
      - "Har kechalik snapshot butun katalogni diskka yangitdan to'liq nusxalab qo'yadi"
      - "btrfs snapshot'larni RAM'da yig'adi va xotira to'lgach ularni diskka tashlaydi"
      - "Checksum'lar har bir snapshot'da ikki baravar ko'payib, diskni egallab boradi"
    answer: 0
    explain: "Snapshot yaratilganda joy sarflamaydi, lekin undan keyin joriy subvolume'da o'zgargan har blokning eski varianti snapshot ko'rsatkichi tufayli saqlanib qoladi. Fayl hajmi o'zgarmasa ham, qayta yozish ko'p bo'lsa band joy o'sadi. `btrfs filesystem du` va `usage` ustunlari (Exclusive) buni ko'rsatadi."
  - q: "btrfs'dagi faylni o'qiyotganda `md5sum: Input/output error` chiqdi, `dmesg`da `csum failed ... expected csum` yozuvi bor. ext4'da xuddi shu blok buzilganda nima bo'lardi?"
    options:
      - "Xuddi shu xato chiqardi: ext4 ham har bir ma'lumot blokini checksum bilan tekshiradi"
      - "ext4 buzilgan blokni journal'dagi nusxadan tiklab, to'g'ri baytlarni berardi"
      - "ext4 metadata checksum'i orqali buzilishni sezib, faylni o'qishni `EIO` bilan rad etardi"
      - "ext4 ma'lumot bloklarini tekshirmaydi: buzilgan baytlar ilovaga jimgina qaytardi"
    answer: 3
    explain: "btrfs har ma'lumot blokining checksum'ini metadata'da saqlaydi va o'qishda solishtiradi, mos kelmasa buzilgan baytni bermay `EIO` qaytaradi. ext4 metadata'ni (journal'da checksum bilan) tekshirishi mumkin, lekin fayl ma'lumoti bloklarida checksum yo'q. Bu holatda ham single profilda tuzatish uchun ikkinchi nusxa yo'q: xato aniqlandi, lekin ma'lumot tiklanmadi."
  - q: "PostgreSQL ma'lumotlar katalogi btrfs'da, 8 KiB sahifalar tasodifiy joylarda qayta yoziladi. Bir necha haftadan keyin jadval fayllari yuzlab extent'ga bo'linadi va ketma-ket o'qish sekinlashadi. Katalogga `chattr +C` qo'yildi (fayllar bo'sh paytida). Nima o'zgaradi va nima yo'qoladi?"
    options:
      - "Faqat snapshot olish o'chadi, yozish esa avvalgidek copy-on-write bo'lib qoladi"
      - "Yangi fayllar joyida qayta yoziladi, lekin ma'lumot checksum'i yo'qoladi"
      - "Extent bo'linishi to'xtaydi va checksum saqlanadi, faqat siqish imkoni yo'qoladi"
      - "Eski fayllar fonda defragment qilinadi, evaziga metadata checksum'i o'chiriladi"
    answer: 1
    explain: "`+C` (nodatacow) fayl bloklarini joyida qayta yozishga qaytaradi, shu sababli fragmentatsiya o'smaydi. Narxi: ma'lumot checksum'i yo'q (buzilgan blok jimgina o'qiladi, darsdagi tajriba shuni ko'rsatdi)."
  - q: "CI skripti `fs.copyFileSync(src, dst, fs.constants.COPYFILE_FICLONE_FORCE)` ishlatadi. btrfs runner'da 5 ms, ext4 runner'da `ENOTSUP`. Skript ikkala muhitda ishlashi kerak. Nima qilish kerak?"
    options:
      - "`ENOTSUP` xatosini yutib yuborish: nusxa bo'lmasa ham skript davom etaveradi"
      - "ext4 runner diskini `mount -o reflink` bilan qayta ulab, `FORCE` ni qoldirish"
      - "`COPYFILE_FICLONE` ishlatish: reflink bo'lmasa oddiy nusxaga o'tadi"
      - "`COPYFILE_EXCL` qo'shish: u `FORCE` xatosini oddiy nusxaga almashtiradi"
    answer: 2
    explain: "`COPYFILE_FICLONE_FORCE` reflink bo'lmasa xato beradi, `COPYFILE_FICLONE` esa jimgina oddiy nusxaga qaytadi. ext4'da ulashiladigan extent tuzilmasi yo'q, uni mount opsiyasi bilan yoqib bo'lmaydi. Darsdagi tajribada shu ikki holat tekshirildi: FORCE ext4'da `ENOTSUP` berdi."
  - q: "Darsdagi copy-on-write daraxt modelida 8 ta ma'lumot bloki va har tugunda 2 ta bola bor (balandligi 3 daraja tugun + ma'lumot). Bitta ma'lumot blokini o'zgartirish nechta yangi blok yozilishiga olib keladi va nega?"
    options:
      - "4 ta: yangi ma'lumot bloki va root'gacha 3 ta tugun (path copying)"
      - "1 ta: faqat o'zgargan blok, tugunlar esa eski manzilni saqlab qoladi"
      - "8 ta: bitta blok o'zgarsa, barcha ma'lumot bloklari qayta yoziladi"
      - "2 ta: ma'lumot bloki va root, oraliq tugunlar joyida yangilanadi"
    answer: 0
    explain: "Eski blokni joyida o'zgartirib bo'lmaydi, shuning uchun yangi ma'lumot bloki yoziladi. Uning manzili va checksum'i ota tugunda turadi, demak ota ham yangi nusxada yoziladi, va shunday root'gacha (path copying). Daraxt balandligi logarifmik, shuning uchun 8 blokda 4 ta, million blokda ham yigirma atrofida yangi blok."
task:
  title: "Snapshot va yozuvdan keyin band bloklar"
  prompt: |
    `usedBlocks(ops)` funksiyasini yozing. Copy-on-write fayl tizimining soddalashtirilgan modeli: har fayl blok raqamlari massivi, har blokning havolalar soni (refcount) bor, band blok - havolasi kamida bitta bo'lgan blok.

    Buyruqlar (har biri `"cmd arg arg"` ko'rinishidagi qator):

    - `create f n` - `f` fayli `n` ta yangi blok bilan yaratiladi (tayyor);
    - `rm f` - fayl o'chiriladi, uning har bloki havolasi kamayadi (tayyor);
    - `snap f s` - `s` nomli snapshot: `f` ning blok ro'yxati nusxalanadi va har blokning havolasi oshadi, yangi blok ajratilmaydi;
    - `write f i` - `f` faylining `i`-bloki o'zgaradi: yangi blok ajratiladi, eski blokning havolasi kamayadi (nolga tushsa bo'shaydi), fayl ro'yxatida `i`-o'rin yangi blokka almashadi.

    Funksiya hamma buyruqdan keyin band bloklar sonini qaytaradi. `snap` va `write` ni to'ldiring.
  lang: ts
  starter: |
    function usedBlocks(ops: string[]): number {
      let next = 1;
      const files = new Map<string, number[]>();
      const refs = new Map<number, number>();
      const incr = (b: number) => refs.set(b, (refs.get(b) ?? 0) + 1);
      const decr = (b: number) => {
        const n = (refs.get(b) ?? 0) - 1;
        if (n <= 0) refs.delete(b);
        else refs.set(b, n);
      };
      for (const op of ops) {
        const [cmd, a, b] = op.split(" ");
        if (cmd === "create") {
          const ids = Array.from({ length: Number(b) }, () => next++);
          ids.forEach(incr);
          files.set(a, ids);
        } else if (cmd === "rm") {
          files.get(a)!.forEach(decr);
          files.delete(a);
        } else if (cmd === "snap") {
          // TODO: a faylining blok ro'yxatini b nomi bilan nusxalang, har blok havolasini oshiring
        } else if (cmd === "write") {
          // TODO: a faylining b-bloki uchun yangi blok ajrating, eskisining havolasini kamaytiring
        }
      }
      return refs.size;
    }

    console.log(usedBlocks(["create f 4", "snap f s", "write f 0"]));
  solution: |
    function usedBlocks(ops: string[]): number {
      let next = 1;
      const files = new Map<string, number[]>();
      const refs = new Map<number, number>();
      const incr = (b: number) => refs.set(b, (refs.get(b) ?? 0) + 1);
      const decr = (b: number) => {
        const n = (refs.get(b) ?? 0) - 1;
        if (n <= 0) refs.delete(b);
        else refs.set(b, n);
      };
      for (const op of ops) {
        const [cmd, a, b] = op.split(" ");
        if (cmd === "create") {
          const ids = Array.from({ length: Number(b) }, () => next++);
          ids.forEach(incr);
          files.set(a, ids);
        } else if (cmd === "rm") {
          files.get(a)!.forEach(decr);
          files.delete(a);
        } else if (cmd === "snap") {
          const ids = [...files.get(a)!];
          ids.forEach(incr);
          files.set(b, ids);
        } else if (cmd === "write") {
          const ids = files.get(a)!;
          const i = Number(b);
          decr(ids[i]);
          ids[i] = next++;
          incr(ids[i]);
        }
      }
      return refs.size;
    }

    console.log(usedBlocks(["create f 4", "snap f s", "write f 0"]));
  solutionNotes: |
    - Snapshot faqat blok ro'yxatini nusxalaydi va havolalarni oshiradi: yangi blok ajratilmaydi, shuning uchun uning narxi fayl hajmiga bog'liq emas (modelda ro'yxat nusxasi, real tizimda bitta root ko'rsatkichi).
    - Yozuv eski blokni joyida o'zgartirmaydi: yangi blok ajratadi va eskisining havolasini kamaytiradi. Havola nolga tushsa blok bo'shaydi, ya'ni snapshot yo'q faylda qayta yozish joy o'stirmaydi, snapshot bor faylda esa eski blok snapshot tufayli qoladi.
    - Havolalar soni `Map`da saqlanadi va band blok soni `refs.size`. Nolga tushgan blok `Map`dan o'chirilishi shart, aks holda band deb hisoblanadi.
    - Tartib muhim: avval eski blok `decr`, keyin yangisi `incr`. Boshqa tartib ham ishlaydi, lekin ikkala blok bir vaqtda mavjud bo'lishi (COW'ning vaqtinchalik narxi) modelda ko'rinadi.
  checklist:
    - "`snap` blok ro'yxatini nusxalaydi va har blok havolasini oshiradi"
    - "`snap` yangi blok ajratmaydi"
    - "`write` har safar yangi blok raqamini oladi"
    - "Eski blok havolasi kamayadi va nolga tushsa band hisobdan chiqadi"
    - "Snapshot'ni `rm` qilish uning bloklari havolasini kamaytiradi"
---

## Muammo

CI runner'da har job uchun 3 GB `node_modules` va test ma'lumotlar bazasi katalogi nusxalanadi. ext4'da bu har safar 3 GB yozish: yarim soniyadan ko'p, disk bandligi esa job soniga ko'paytirilgan hajm. Boshqa joyda PostgreSQL zaxira nusxasi kerak va "bazani to'xtatmasdan, bir zumda" olish so'ralgan. Uchinchi holat: servisning `/var/lib/app` katalogidagi fayl jimgina buzilgan, ilova esa chalkash natija bilan ishlayapti, hech bir xato log'ga tushmagan.

Uchala holatda ham fayl tizimi "blokni joyida qayta yozadi" degan taxmin ishlamaydi. Agar fayl tizimi o'zgargan ma'lumotni eskisining ustiga emas, yangi joyga yozsa, eski versiya bepul saqlanib qoladi (snapshot), nusxa ko'rsatkichlarni nusxalashga aylanadi (reflink), har blokning checksum'ini ota-ona yozuvida saqlash esa jimgina buzilishni aniqlash imkonini beradi. Bu **copy-on-write** (COW) fayl tizimlari: btrfs va ZFS. Darsda mexanizm, uning narxi (fragmentatsiya, joy hisobi, ma'lumotlar bazasi yuklamasi) va qachon undan qochish kerakligi ko'riladi. 67-68-darslarda ext4 va journal ko'rilgan: bu yerda crash consistency'ga butunlay boshqa yo'l bilan erishiladi.

## Asosiy g'oya

### Joyida yozish va yangi joyga yozish

ext4 faylning 10-blokini o'zgartirsangiz, o'sha fizik blokning ustiga yozadi. Yozuv o'rtasida quvvat o'chsa, blok yarim eski, yarim yangi qolishi mumkin; shuning uchun journal kerak (68-dars): u metadata o'zgarishini avval alohida joyga yozadi.

COW fayl tizimi boshqacha ishlaydi: eski bloklarga **hech qachon** tegmaydi. O'zgargan blok yangi bo'sh joyga yoziladi, keyin uni ko'rsatadigan ota-ona yozuvi ham yangi joyga yoziladi, va shunday daraxtning ildizigacha. Oxirgi qadamda ildiz ko'rsatkichi (btrfs'da superblock, ZFS'da uberblock) bitta kichik yozuv bilan almashtiriladi. Shu bitta yozuv "eski daraxt" bilan "yangi daraxt" orasidagi chegara: quvvat undan oldin o'chsa eski daraxt butun, keyin o'chsa yangisi butun. Diskda yarim holat bo'lmaydi, shuning uchun journal replay ham kerak emas.

Bu g'oya fayl tizimlari tarixida log-structured fayl tizimlariga (OSTEP kitobidagi LFS bobi) qaytadi. Farqi shuki, btrfs va ZFS butun diskni bitta log qilmaydi, balki faqat o'zgargan yo'lni yangilaydi.

```mermaid
graph TD
    R1["root v1"] --> A["tugun A"]
    R1 --> B["tugun B"]
    A --> D1["ma'lumot 0-3"]
    A --> D2["ma'lumot 4-7"]
    B --> D3["ma'lumot 8-11"]
    R2["root v2"] --> A2["tugun A'"]
    R2 --> B
    A2 --> D1
    A2 --> D2N["ma'lumot 4-7'"]
```

Diagrammada 4-7 bloklari o'zgargan. Yangi `ma'lumot 4-7'`, `A'` va `root v2` yoziladi. `B`, `D1` va `D3` ikkala daraxtga umumiy: ular nusxalanmaydi. `root v1` hali o'z joyida va eski holatni to'liq tasvirlaydi.

### Snapshot, reflink va subvolume

Yuqoridagi tasvirdan uch xususiyat bepul chiqadi.

**Snapshot.** Eski ildizni o'chirmay saqlab qo'ysangiz, bu o'sha paytdagi butun daraxtning surati. Yaratish narxi bitta ildiz yozuvi, fayl hajmiga bog'liq emas. Joy faqat keyin o'zgargan bloklar uchun sarflanadi.

**Reflink.** Fayl nusxasi ham shu mexanizm: yangi fayl yozuvi eski faylning extent'lariga (ketma-ket bloklar oralig'iga) ko'rsatadi. Ikki fayl bir fizik bloklarni ulashadi va ularning birortasiga yozilsa, COW qoidasi bo'yicha yozayotgan fayl uchun yangi joy ajratiladi. Linux'da buning umumiy interfeysi `FICLONE` ioctl (man `ioctl_ficlone(2)`), `cp --reflink` shu orqali ishlaydi.

**Subvolume.** btrfs'da subvolume - mustaqil fayl daraxti (o'z inode raqamlari, o'z root'i), lekin umumiy fayl tizimi ichida. Snapshot - boshqa subvolume'ning bir lahzadagi nusxasi bo'lgan yangi subvolume, u ham yoziladigan bo'lishi mumkin. Nomlar fayl tizimi ichidagi oddiy kataloglar kabi ko'rinadi, `btrfs subvolume list` esa ularni alohida chiqaradi.

### Checksum: har blok o'z ota-onasida tasdiqlanadi

COW daraxtda ota tugun bolaning manzilini saqlaydi. Shu yozuvga bolaning checksum'ini ham qo'shsangiz, butun daraxt Merkle daraxtiga aylanadi: ildizning to'g'riligi hamma narsaning to'g'riligini kafolatlaydi. O'qishda kernel blokni o'qiydi, checksum hisoblaydi va ota yozuvidagi bilan solishtiradi. btrfs'da bu mashinada `crc32c` (superblock'dagi `csum_type`), 4 baytlik checksum. Mos kelmasa buzilgan baytlar ilovaga berilmaydi, `EIO` qaytadi va `dmesg`ga yozuv tushadi. ZFS ham xuddi shu g'oyadan foydalanadi: checksum blokning o'zida emas, uni ko'rsatadigan **block pointer**da turadi. Sabab shu: blokning o'zidagi checksum "blok o'z o'rnida emas, boshqa (eski) blok" holatini ushlay olmaydi, ota yozuvidagisi ushlaydi.

Redundantlik bo'lsa (btrfs'da DUP yoki RAID1 profil, ZFS'da mirror) tizim yaxshi nusxani topib, buzilganini o'zi tuzatadi. Redundantlik bo'lmasa xato aniqlanadi, lekin ma'lumot tiklanmaydi. Barcha ma'lumotni tekshirish uchun **scrub** ishlatiladi: u hamma bloklarni o'qib checksum'larni solishtiradi.

## Chuqurroq: COW'ning narxi

### Yozuv kuchayishi va fragmentatsiya

Bitta blokni o'zgartirish yo'l bo'yicha bir nechta yangi blokka aylanadi (path copying). Daraxt balandligi logarifmik, shu sababli narx kichik, lekin nolga teng emas. Ikkinchi narx: ketma-ket yozilgan fayl tasodifiy qayta yozilsa, yangi bloklar bo'sh joy qayerda bo'lsa o'sha yerga tushadi va fayl bo'lak-bo'lak bo'lib qoladi. Pastdagi `filefrag` tajribasi buni ko'rsatadi: ext4 4 KiB'ni joyida yozadi, btrfs yozuvni boshqa joyga yuboradi va extent'lar uchtaga bo'linadi. Bu SSD'da ham ketma-ket o'qishni sekinlashtiradi, aylanuvchi diskda esa seek qo'shadi.

### Extent va "pinned" bloklar

btrfs'da extent bitta butun birlik sifatida hisoblanadi. 8 MiB extent'ning o'rtasidan 64 KiB qayta yozilsa, nusxa uchun yangi 64 KiB extent yoziladi, lekin asl 8 MiB extent to'liqligicha diskda qoladi: original fayl hamon uni to'liq ko'rsatadi. Boshqa fayl ko'rsatmay qo'ygan 64 KiB qism alohida bo'shamaydi, chunki extent bo'laklab bo'shatilmaydi. Shu sabab `btrfs filesystem du` "Exclusive" ustunida nusxa uchun 64 KiB turadi, lekin asl extent bo'lagi ham diskda qolgan. Katta fayl ichida tasodifiy qayta yozish va snapshot birga bo'lsa, band joy kutilganidan ko'proq o'sishi shundan.

### Joy hisobi

COW'da "bu fayl necha bayt joy egallaydi" degan savol ma'nosiz: bloklar ulashiladi. btrfs `du` ning o'ziga `Total`, `Exclusive` (faqat shu fayl ushlab turgan) va `Set shared` ustunlarini beradi. Bundan tashqari btrfs diskni chunk'larga bo'ladi va ularni turi bo'yicha ajratadi (`Data`, `Metadata`, `System`), shuning uchun oddiy `df` va `btrfs filesystem usage` raqamlari farq qilishi mumkin. Metadata chunk'i to'lib qolsa, ma'lumot uchun joy ko'rinsa ham yozuv `ENOSPC` bilan tugashi mumkin. COW tufayli o'chirish ham metadata'ni yangi joyga yozadi, shuning uchun juda to'lgan COW fayl tizimida bu amal ham joy talab qilishi mumkin: to'lishga oldindan yo'l qo'ymaslik kerak (75-darsda disk to'lishi umumiy ko'riladi).

### nodatacow

Katta fayllarni joyida yozish kerak bo'lsa (virtual disk, ma'lumotlar bazasi) `chattr +C` fayl yoki katalogga qo'yiladi. Bayroq faqat bo'sh faylga ta'sir qiladi (yangi katalogga qo'yilsa uning ichida yaratiladigan fayllar meros oladi). Bunday fayl joyida yoziladi, shuning uchun fragmentatsiya o'smaydi, lekin ma'lumot checksum'i ham yo'qoladi: tajribada buzilgan blok xatosiz o'qildi.

### ZFS bilan farqlari

ZFS bir xil g'oyani boshqacha qadoqlaydi. Fayl tizimlar to'plami **pool**ga birlashtirilgan va pool qurilmalardan (vdev) iborat; RAID ham, checksum ham, snapshot ham, siqish ham shu bitta qatlamda. Ildiz vazifasini uberblock bajaradi, o'zgarishlar tranzaksiya guruhlari bo'lib diskka tushadi. ZFS o'zining kesh qatlamiga (ARC) ega: bu Linux page cache'idan alohida xotira, uning hajmi ZFS o'zi boshqaradi. Blok o'lchami `recordsize` bilan sozlanadi va ma'lumotlar bazasi uchun odatda sahifa o'lchamiga yaqin qilib qo'yiladi. Litsenziya (CDDL) sababli ZFS Linux kernelining asosiy daraxtiga kirmagan: modul alohida quriladi (OpenZFS). btrfs esa kernel bilan birga keladi, shuning uchun muhitda `/proc/filesystems` da `btrfs` bor, `zfs` yo'q. Bu yerda ZFS o'lchanmagan: yuqoridagi ZFS haqidagi hamma gap OpenZFS hujjatlariga asoslangan umumiy tavsif.

| Xususiyat | btrfs | ZFS |
|---|---|---|
| Kernel'da | asosiy daraxtda | alohida modul (OpenZFS) |
| Checksum joyi | metadata, ota yozuvida | block pointer, ota yozuvida |
| Katta-kichik birlik | subvolume, snapshot | dataset, snapshot, clone |
| Kesh | Linux page cache | page cache + ARC |
| Zaxira uzatish | `btrfs send/receive` | `zfs send/receive` |

## Misol: real btrfs va model

### Reflink va snapshot: real vaqt

256 MiB faylni loop qurilmadagi btrfs'da nusxaladik (bir martalik o'lchov, sync bilan):

```bash
head -c 256M /dev/urandom > src.bin && sync
echo reflink:;     time cp --reflink=always src.bin r.bin
echo oddiy nusxa:; time (cp --reflink=never src.bin c.bin && sync)
```

```text
reflink:
real	0m0.005s
oddiy nusxa:
real	0m0.508s
```

Reflink 5 ms: faqat extent ko'rsatkichlari yozildi. Oddiy nusxa 256 MiB'ni haqiqatan o'qib-yozdi. 256 MiB'li subvolume'ning snapshot'i `btrfs subvolume snapshot` bilan 2 ms oldi. Hajm o'sganda reflink va snapshot vaqti deyarli o'zgarmaydi, oddiy nusxa esa hajmga proporsional.

Node.js'da shu imkoniyat `fs.copyFile` ning `COPYFILE_FICLONE` bayrog'ida: reflink bo'lsa ulaydi, bo'lmasa oddiy nusxa qiladi. `COPYFILE_FICLONE_FORCE` esa reflink bo'lmasa xato beradi: biz btrfs'da ishladi, ext4 (`/tmp`) da `ENOTSUP` berdi.

### Extent'lar ulashilishi va bo'linishi

btrfs'da 8 MiB tasodifiy faylni nusxalab, `filefrag -v` bilan ikkalasini ko'rdik:

```bash
cp --reflink=always big.bin copy.bin && sync
filefrag -v big.bin copy.bin
```

```text
File size of big.bin is 8388608 (2048 blocks of 4096 bytes)
 ext:     logical_offset:        physical_offset: length:   expected: flags:
   0:        0..    2047:       3328..      5375:   2048:             last,shared,eof
big.bin: 1 extent found
File size of copy.bin is 8388608 (2048 blocks of 4096 bytes)
 ext:     logical_offset:        physical_offset: length:   expected: flags:
   0:        0..    2047:       3328..      5375:   2048:             last,shared,eof
copy.bin: 1 extent found
```

Ikkala fayl aynan bir fizik bloklarda (`3328..5375`), `shared` bayrog'i bilan. Endi nusxaning 1000-bloklaridan 16 blok (64 KiB) qayta yozildi:

```bash
dd if=/dev/zero of=copy.bin bs=4096 seek=1000 count=16 conv=notrunc
sync; filefrag -v copy.bin; btrfs filesystem du -s big.bin copy.bin
```

```text
File size of copy.bin is 8388608 (2048 blocks of 4096 bytes)
 ext:     logical_offset:        physical_offset: length:   expected: flags:
   0:        0..     999:       3328..      4327:   1000:             shared
   1:     1000..    1015:      15616..     15631:     16:       4328:
   2:     1016..    2047:       4344..      5375:   1032:      15632: last,shared,eof
copy.bin: 3 extents found
     Total   Exclusive  Set shared  Filename
   8.00MiB       0.00B     8.00MiB  big.bin
   8.00MiB    64.00KiB     7.94MiB  copy.bin
```

Nusxa uch bo'lakka bo'lindi: ikki chet ulashilgan, o'rtadagi 64 KiB yangi joyda (`15616`). Original o'zgarmadi: `filefrag` unda hamon bitta extent (`3328..5375`) ko'rsatdi. `Exclusive` ustuni nusxa uchun 64 KiB. Taqqoslash uchun oddiy (reflink'siz) faylda bitta blokni qayta yozdik: ext4'da extent o'sha joyda qoldi, btrfs'da esa uchta bo'lakka bo'lindi.

Ikkala fayl tizimida 1 MiB fayl yaratilib, 10-blok qayta yozilgandan keyingi `filefrag -v` qatorlari (birinchisi ext4, ikkinchisi btrfs):

```text
   0:        0..     255:       2065..      2320:    256:             last,eof
plain.bin: 1 extent found

   0:        0..       9:      24832..     24841:     10:            
   1:       10..      10:      15648..     15648:      1:      24842:
   2:       11..     255:      24843..     25087:    245:      15649: last,eof
plain.bin: 3 extents found
```

`chattr +C` qo'yilgan btrfs faylida bir xil yozuv extent'ni o'zgartirmadi: 10-blokni qayta yozishdan keyin ham `0..255 -> 25088..25343`, 1 extent. Fayl joyida yozildi.

### Snapshot mantiqi

Subvolume'da fayl yaratib, snapshot oldik, keyin asl subvolume'da faylni o'zgartirib, `data`ni o'chirdik:

```bash
btrfs subvolume snapshot app snap1
echo "v2" > app/config; rm app/data; sync
cat snap1/config app/config; ls app snap1
btrfs filesystem du -s app snap1
```

```text
v1
v2
app:
config

snap1:
config
data
     Total   Exclusive  Set shared  Filename
     0.00B       0.00B       0.00B  app
   4.00MiB     4.00MiB       0.00B  snap1
```

`app`da `data` yo'q, lekin 4 MiB bloklar `snap1` ko'rsatkichi tufayli saqlanib qoldi va endi faqat snapshot'ga tegishli (`Exclusive`). Snapshot o'chirilsa joy qaytadi.

### Checksum va scrub

64 KiB belgili faylni yozdik, fayl tizimini `umount` qilib, loop fayl ichidagi 2-blok (4096-bayt siljish) ustidan 16 bayt `X` yozdik, qayta mount qildik:

```bash
md5sum marker.txt
dmesg | grep csum | tail -1
btrfs scrub start -B .
```

```text
md5sum: marker.txt: Input/output error
[ 2144.760769] BTRFS warning (device loop1): csum failed root 5 ino 259 off 4096 csum 0x5a23c043 expected csum 0x87192ded mirror 1
ERROR: there are uncorrectable errors
...
Error summary:    csum=1
  Corrected:      0
  Uncorrectable:  1
```

Fayl tizimi o'qishni rad etdi va buzilgan blok aniq `ino 259`, `off 4096` deb topildi. Metadata `DUP` bo'lgani uchun metadata o'zi tuzatilardi, ma'lumot esa `single` profilda edi, shu sababli `Uncorrectable`. Xuddi shu tajribani `+C` fayl bilan takrorladik: `md5sum` xatosiz o'tdi va ichida `XXXXXXXXXXXXXXXX` bor baytlar ilovaga qaytdi.

### Laboratoriya: COW daraxti

Modelda 8 ma'lumot blokidan 2 bolali daraxt quramiz. Har tugun bolalarning checksum'ini saqlaydi. Bir blokni yangilaymiz va yangi root olamiz. Eski root hamon eski ma'lumotni o'qiydi.

```os run
const store = new Map<number, any>();
let next = 1;
const alloc = (b: any) => (store.set(next, b), next++);
const hash = (s: string) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0; return x; };
const sum = (id: number) => hash(JSON.stringify(store.get(id)));

function build(vals: string[]): number {
  let level = vals.map((v) => alloc({ data: v }));
  while (level.length > 1) {
    const up: number[] = [];
    for (let i = 0; i < level.length; i += 2) {
      const kids = level.slice(i, i + 2);
      up.push(alloc({ kids, sums: kids.map(sum) }));
    }
    level = up;
  }
  return level[0];
}
function read(id: number, idx: number, lo = 0, hi = 8): string {
  const b = store.get(id);
  if (b.data !== undefined) return b.data;
  const mid = (lo + hi) / 2;
  return idx < mid ? read(b.kids[0], idx, lo, mid) : read(b.kids[1], idx, mid, hi);
}
// yo'l bo'yicha yangi nusxalar: faqat o'zgargan blok va uning ota-onalari
function write(id: number, idx: number, text: string, fresh: number[], lo = 0, hi = 8): number {
  const b = store.get(id);
  if (b.data !== undefined) { const n = alloc({ data: text }); fresh.push(n); return n; }
  const mid = (lo + hi) / 2, k = idx < mid ? 0 : 1;
  const kid = write(b.kids[k], idx, text, fresh, k ? mid : lo, k ? hi : mid);
  const kids = [...b.kids]; kids[k] = kid;
  const n = alloc({ kids, sums: kids.map(sum) }); fresh.push(n);
  return n;
}
function reachable(root: number, acc = new Set<number>()) {
  acc.add(root);
  const b = store.get(root);
  if (b.kids) b.kids.forEach((k: number) => reachable(k, acc));
  return acc;
}
// root'dan checksum'larni tekshiradi: buzilgan blok id'sini qaytaradi
function verify(id: number): number | null {
  const b = store.get(id);
  if (!b.kids) return null;
  for (let i = 0; i < b.kids.length; i++) {
    if (sum(b.kids[i]) !== b.sums[i]) return b.kids[i];
    const bad = verify(b.kids[i]);
    if (bad !== null) return bad;
  }
  return null;
}

const v1 = build(["a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7"]);
const fresh: number[] = [];
const v2 = write(v1, 5, "YANGI5", fresh);
const r1 = reachable(v1), r2 = reachable(v2);
console.log("blok soni v1:", r1.size, " v2:", r2.size, " umumiy:", [...r1].filter((x) => r2.has(x)).length);
console.log("5-blok, v1:", read(v1, 5), " v2:", read(v2, 5));
console.log("yangi yozilgan bloklar:", fresh.length, "(ma'lumot + 3 ota tugun)");
console.log("jami band:", new Set([...r1, ...r2]).size, "blok, ikki daraxt ham to'liq");
console.log("verify(v2):", verify(v2));
const leaf = [...r2].find((id) => store.get(id).data === "a2")!;
store.get(leaf).data = "bit-rot";
console.log("a2 buzildi, verify(v2) buzilgan blok:", verify(v2) === leaf ? "a2 topildi" : verify(v2));
```

```text
blok soni v1: 15  v2: 15  umumiy: 11
5-blok, v1: a5  v2: YANGI5
yangi yozilgan bloklar: 4 (ma'lumot + 3 ota tugun)
jami band: 19 blok, ikki daraxt ham to'liq
verify(v2): null
a2 buzildi, verify(v2) buzilgan blok: a2 topildi
```

Natija bo'yicha: v2 daraxti 15 blokdan iborat, shundan 11 tasi v1 bilan umumiy. Bitta 5-blokni yangilash 4 ta yangi blok yozdi (ma'lumot va yo'ldagi 3 tugun), qolgan 11 tasi nusxalanmadi. Ikkala versiya ham o'qiladi: v1 hali `a5` ni beradi. `a2` buzilganda checksum zanjiri aynan shu blokni topadi, chunki ota yozuvidagi checksum o'zgarmagan edi. Ikkilik daraxtda million blokda yo'l 20 daraja atrofida bo'ladi. Real btrfs tuguni 16 KiB (`nodesize`) va unga bir necha yuz ko'rsatkich sig'adi, shuning uchun daraxt past (tartibi bo'yicha 3-4 daraja) va bir yozuvda nusxalanadigan tugunlar kam. Modelning farqi: real tizim bitta tranzaksiyada ko'p yozuvni birlashtiradi va eski bloklarni garbage collector emas, havolalar soni bo'yicha bo'shatadi.

### Snapshot narxi: nusxa va COW

Endi 1000 blokli fayl, undan snapshot va snapshot'dan keyin tasodifiy blok yozuvlari. COW'da band joy `1000 + o'zgargan bloklar`, "snapshot butun nusxa" modelida esa `2000`.

```os run
const N = 1000;
const rand = os.prng(70);
const rows = [];
for (const writes of [0, 10, 100, 500, 1000, 3000]) {
  const touched = new Set<number>();
  for (let i = 0; i < writes; i++) touched.add(Math.floor(rand() * N));
  rows.push({ yozuvlar: writes, "o'zgargan blok": touched.size, "COW band": N + touched.size, "to'liq nusxa band": 2 * N });
}
os.table(rows);
```

```text
 yozuvlar | o'zgargan blok | COW band | to'liq nusxa band
----------+----------------+----------+-------------------
 0        | 0              | 1000     | 2000
 10       | 10             | 1010     | 2000
 100      | 96             | 1096     | 2000
 500      | 391            | 1391     | 2000
 1000     | 627            | 1627     | 2000
 3000     | 938            | 1938     | 2000
```

3000 ta tasodifiy yozuvdan keyin ham fayl 1000 blok bo'lgani uchun COW band joyi 2000 dan oshmaydi: har blok ko'pi bilan bir marta ikkilanadi. Ammo eslang: real tizimda bu faqat "snapshot hanuz bor" bo'lganda. Snapshot o'chirilsa va avval o'zgargan bloklarning eskilari bo'shasa, band joy yana 1000 ga qaytadi. Shu sababli ko'p snapshot saqlanadigan tizimda o'zgarish tezligi muhim: har snapshot o'zgargan blok sonicha qo'shimcha joyni ushlab turadi.

### Mashq: snapshot va yozuvdan keyin band bloklar

Model fayl tizimida `snap` va `write` buyruqlarini to'ldiring: snapshot yangi blok ajratmaydi, yozuv esa har safar yangi blok ajratadi va eskisining havolasini kamaytiradi.

```os run
function usedBlocks(ops: string[]): number {
  let next = 1;
  const files = new Map<string, number[]>();
  const refs = new Map<number, number>();
  const incr = (b: number) => refs.set(b, (refs.get(b) ?? 0) + 1);
  const decr = (b: number) => {
    const n = (refs.get(b) ?? 0) - 1;
    if (n <= 0) refs.delete(b);
    else refs.set(b, n);
  };
  for (const op of ops) {
    const [cmd, a, b] = op.split(" ");
    if (cmd === "create") {
      const ids = Array.from({ length: Number(b) }, () => next++);
      ids.forEach(incr);
      files.set(a, ids);
    } else if (cmd === "rm") {
      files.get(a)!.forEach(decr);
      files.delete(a);
    } else if (cmd === "snap") {
      // TODO: a faylining blok ro'yxatini b nomi bilan nusxalang, har blok havolasini oshiring
    } else if (cmd === "write") {
      // TODO: a faylining b-bloki uchun yangi blok ajrating, eskisining havolasini kamaytiring
    }
  }
  return refs.size;
}

console.log(usedBlocks(["create f 4", "snap f s", "write f 0"]));
```

```os test
check("snapshot yangi blok ajratmaydi", () => usedBlocks(["create f 4", "snap f s"]) === 4);
check("snapshot'dan keyin yozuv bitta qo'shimcha blok ushlaydi", () => usedBlocks(["create f 4", "snap f s", "write f 0"]) === 5);
check("snapshot o'chirilsa eski blok bo'shaydi", () => usedBlocks(["create f 4", "snap f s", "write f 0", "rm s"]) === 4);
check("snapshot yo'q faylda qayta yozish joy o'stirmaydi", () => usedBlocks(["create f 4", "write f 1", "write f 1", "write f 3"]) === 4);
check("uchta fayl umumiy bloklarni ulashadi", () => usedBlocks(["create a 10", "snap a b", "snap b c", "write a 0", "write b 0", "write c 0", "rm a"]) === 11);
```

## Qachon qo'llamaslik kerak

**Tasodifiy qayta yozuvli katta fayllar.** PostgreSQL ma'lumotlar fayllari, virtual mashina disklari, katta SQLite fayllari 8-16 KiB sahifalarni joy-joyida qayta yozadi. COW'da har yozuv yangi extent ochadi va fayl bo'linib boradi. Yechim: `chattr +C` (checksum va snapshot qulayligini yo'qotib), ZFS'da `recordsize`ni sahifaga moslash, yoki bunday yuklama uchun ext4 yoki XFS tanlash. PostgreSQL'ning o'z WAL'i va fsync tartibi ikkala qatlamda ham yozuv kuchaytirishni qo'shadi.

**Snapshot zaxira emas.** Snapshot shu fayl tizimi ichida yashaydi: disk yoki fayl tizimi buzilsa, u ham yo'qoladi. Zaxira uchun snapshot'ni `btrfs send` yoki `zfs send` bilan boshqa mashinaga uzatish kerak. Snapshot ko'p bo'lsa joy hisobi ham tushunarsiz bo'lib qoladi.

**Deyarli to'la fayl tizimi.** COW har yozuvda yangi joy talab qiladi, shuning uchun bo'sh joy oz qolganda yozuvlar va hatto o'chirishlar qiyinlashadi. fayl tizimi deyarli to'lganda btrfs ham, ZFS ham sezilarli sekinlashadi yoki xato beradi: band joyni oldindan kuzating.

**"COW checksum'i hammasini himoya qiladi" tasavvuri.** Checksum faqat buzilishni topadi. Tuzatish uchun ikkinchi nusxa kerak (DUP, RAID1, mirror). Ilova xatosi bilan yozilgan noto'g'ri ma'lumot ham to'g'ri checksum'ga ega bo'ladi. Xotira (RAM) xatosi esa checksum hisoblanishidan oldin bo'lsa aniqlanmaydi.

**`nodatacow`ni "tezlik opsiyasi" deb qo'yish.** Tajribada ko'rilgandek, u checksum'ni o'chiradi. Buzilgan blok xatosiz o'qiladi, ya'ni COW'ning asosiy afzalliklaridan biri yo'qoladi.

## Production'da

- `btrfs filesystem usage <mount>` va `btrfs filesystem du -s <yo'l>`: chunk bo'yicha taqsimot (Data, Metadata, System), `Exclusive` va `Set shared`. `df` buni ko'rsatmaydi.
- `filefrag -v <fayl>`: extent soni va `shared` bayrog'i. Bir necha yuz extent - fragmentatsiya belgisi, `btrfs filesystem defragment` bilan davolanadi (lekin u reflink ulashishni buzadi).
- `btrfs subvolume list <mount>`: yig'ilib qolgan snapshot'lar. Eskilarini o'chirish uchun `btrfs subvolume delete`.
- `btrfs scrub start -B <mount>` davriy ishga tushiriladi, natijada `Error summary` qatori kuzatiladi. `dmesg`dagi `csum failed` - jiddiy belgi.
- Fayl tizimi turi: `findmnt -no FSTYPE -T <yo'l>` yoki `stat -f -c %T <yo'l>`. Node.js'da nusxa uchun `COPYFILE_FICLONE`, majburiy talab bo'lsa `COPYFILE_FICLONE_FORCE` va xatoni qayta ishlash.
- Docker/Kubernetes'da katalog COW fayl tizimida bo'lsa (masalan `/var/lib/docker`), katta ma'lumotlar bazasi hajmlari uchun alohida `+C` yoki boshqa fayl tizimidagi volume tanlang.

## Xulosa

- COW fayl tizimi o'zgargan blokni yangi joyga yozadi va daraxtning ildizini bitta yozuv bilan almashtiradi: diskda yarim holat bo'lmaydi, journal kerak emas.
- Snapshot va reflink - eski daraxtga yoki extent'larga qo'shimcha ko'rsatkich: yaratish narxi hajmga bog'liq emas (256 MiB uchun 5 ms va 2 ms), joy faqat keyingi o'zgarishlar uchun sarflanadi.
- Checksum ota yozuvida turadi va o'qishda tekshiriladi: buzilgan blok `EIO` beradi, tuzatish esa redundantlik (DUP, RAID1, mirror) bo'lgandagina mumkin. `nodatacow` checksum'ni ham o'chiradi.
- Narxi: fragmentatsiya (4 KiB yozuv 1 extent'ni 3 ga bo'ldi), "pinned" extent va murakkab joy hisobi (`Exclusive`, `Set shared`), to'la diskda muammolar.
- Tasodifiy qayta yoziladigan ma'lumotlar bazasi fayllari uchun COW yaxshi tanlov emas: `+C`, `recordsize` yoki boshqa fayl tizimini ko'ring.
- O'lchang: `btrfs filesystem usage/du`, `filefrag -v`, `btrfs scrub`, `dmesg | grep csum`.
