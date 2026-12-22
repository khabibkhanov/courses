---
n: 66
slug: block-device
title: "Block device, partition va sector"
summary: "Disk kernel'ga block device bo'lib ko'rinadi: sektorlarga bo'lingan, tasodifiy murojaat qilinadigan qurilma, fayl tizimi esa uning ustidagi qatlam. Darsda block va character qurilmalar, major:minor, logical va physical sektor (512e), partition jadvallari (MBR va GPT) bayt darajasida ko'riladi. Hand-made MBR va GPT tasvirlari wipefs, blkid va partx bilan tekshiriladi, loop qurilmaning offset va sizelimit'i partition aynan nima ekanini isbotlaydi, laboratoriyada haqiqiy MBR va GPT baytlari os.Reader bilan o'qiladi va CRC32 tekshiriladi."
duration: 55
sources:
  - id: man-lsblk
    note: "lsblk(8): ustunlar (MAJ:MIN, LOG-SEC, PHY-SEC, ROTA), qurilmalar daraxti"
  - id: man-fdisk
    note: "fdisk(8): MBR va GPT jadvali, sektor birligi va 1 MiB alignment"
  - id: man-blkid
    note: "blkid(8): fayl tizimi va partition jadvali imzolarini aniqlash (-p, low-level probing)"
  - id: k-devices
    note: "admin-guide/devices: major raqamlar (7 loop, 8 sd, 259 Block Extended, 240-254 local/experimental)"
  - id: uefi-spec
    note: "GUID Partition Table (GPT) Disk Layout bobi: protective MBR, GPT header (EFI PART imzosi, CRC32), partition entry massivi va zaxira header"
quiz:
  - q: "Bulutda disk 50 GB dan 100 GB ga kengaytirildi. `lsblk` diskni 100G ko'rsatadi, `df -h /` esa hamon 50G. Qaysi qadamlar kerak?"
    options:
      - "`df` ni qayta ishga tushirish: u eski hajmni keshdan o'qiyapti, disk esa tayyor"
      - "`resize2fs` ning o'zi yetadi: u partition chegarasini ham avtomatik suradi"
      - "Avval partition'ni, so'ng fayl tizimini o'stirish (`resize2fs`, `xfs_growfs`)"
      - "Diskda `mkfs` ni qayta ishga tushirib, ma'lumotlarni keyin zaxiradan tiklash"
    answer: 2
    explain: "Diskning hajmi block device qatlamida, partition chegarasi jadvaldagi yozuvda, fayl tizimining hajmi esa superblock'da saqlanadi. Hajmi o'zgargan disk partition'ni va fayl tizimini avtomatik kengaytirmaydi: ikkalasi alohida bosqich. `resize2fs` partition'ni kattalashtira olmaydi, `mkfs` esa ma'lumotni o'chiradi."
  - q: "Darsdagi tajribada partition'ga o'xshash loop qurilma (offset 1 MiB, 20 MiB uzunlik) oxiridan o'tib yozishga urinish qanday tugadi?"
    options:
      - "`No space left on device`: kernel qurilma chegarasidan nariga yozishga qo'ymaydi"
      - "Yozuv jim o'tib ketdi va qo'shni partition'ning birinchi sektorini buzib qo'ydi"
      - "Kernel loop qurilmani yozuvga yetadigan hajmgacha avtomatik kattalashtirib berdi"
      - "`Permission denied`: partition chegarasidan tashqarisi faqat o'qishga ochiq edi"
    answer: 0
    explain: "Partition (yoki loop'ning `--sizelimit`i) kernel'dagi alohida block device: u o'z sektor 0 sini va uzunligini biladi, undan tashqariga bo'lgan so'rovni rad etadi. Shu sababli `/dev/vda1` ga xato yozuv qo'shni partition'ni buzmaydi. Butun disk qurilmasiga (`/dev/vda`) yozilsa, bu himoya yo'q."
  - q: "Disk `LOG-SEC 512`, `PHY-SEC 4096` (512e). Dastur 512 baytlik yozuvlarni 512 ga karrali, lekin 4096 ga karrali emas offsetlarda yuboradi. Bu nimaga olib keladi?"
    options:
      - "Hech narsaga: logical sektor 512 bo'lgani uchun bunday yozuvlar to'liq optimal"
      - "Kernel bunday yozuvlarni `EINVAL` bilan rad etadi, chunki 4096 ga karrali emas"
      - "Disk tezroq ishlaydi: 512 baytlik yozuv 4096 baytlikdan 8 baravar kichik ish"
      - "Qurilma ichida read-modify-write bo'ladi va yozuv sezilarli sekinlashadi"
    answer: 3
    explain: "512e disk 512 baytlik logical sektorlarni taqlid qiladi, lekin ichida 4096 baytlik physical sektor bilan ishlaydi. Physical chegaraga tekislanmagan yozuv RMW'ga olib keladi. Shu sababli zamonaviy asboblar partition'ni 1 MiB (2048 sektor) chegarasidan boshlaydi. `EINVAL` O_DIRECT va 4Kn qurilma kabi boshqa holatlarda chiqadi."
  - q: "MBR partition yozuvida boshlang'ich LBA va sektorlar soni 32 bitli. 512 baytlik sektorlarda bitta partition eng ko'pi bilan qancha hajmni adreslay oladi?"
    options:
      - "512 GiB"
      - "2 TiB: 2^32 x 512 bayt"
      - "4 TiB"
      - "Cheklov yo'q, hajmni CHS belgilaydi"
    answer: 1
    explain: "2^32 sektor x 512 bayt = 2 TiB. Shu chegara tufayli katta disklar uchun GPT'ga o'tilgan: u 64 bitli LBA ishlatadi. CHS maydonlari zamonaviy tizimlarda ishlatilmaydi (darsdagi yozuvlarda `fe ff ff` to'ldiruvchi). Qolgan variantlar hisobga mos kelmaydi."
  - q: "GPT disk'ning boshidagi (LBA 1) header buzildi, lekin tizim ishlashda davom etadi va `blkid` jadvalni topadi. Nega?"
    options:
      - "Kernel GPT header'ni xotirada saqlab, `blkid` ga diskdan emas, o'sha yerdan beradi"
      - "LBA 0 dagi himoya MBR'i jadvalning to'liq nusxasini saqlaydi va u tiklanadi"
      - "`blkid` partition'larni jadvaldan emas, fayl tizimi superblock'laridan yig'adi"
      - "Disk oxirida header va yozuvlarning zaxirasi bor, CRC32 buzilganini aniqlaydi"
    answer: 3
    explain: "GPT header'ning `alternate LBA` maydoni zaxira header'ni ko'rsatadi (darsdagi tasvirda LBA 131071, oxirgi sektor), yozuvlar massivining zaxirasi esa uning oldida. Har header va massiv CRC32 bilan himoyalangan, shuning uchun buzilgan nusxa ajratiladi. Himoya MBR (`PMBR`) faqat eski asboblar diskni bo'sh deb o'ylamasligi uchun."
  - q: "`/etc/fstab` da `/dev/sdb1 /data ext4 defaults 0 2` yozilgan. Qayta yuklashdan keyin `/data` ga boshqa disk ulandi. Eng ishonchli tuzatish?"
    options:
      - "`UUID=` yoki `PARTUUID=` ishlatish: `/dev/sdX` nomlari topilish tartibiga bog'liq"
      - "`sdb1` ni `sdc1` ga almashtirish: yangi disk doim keyingi harfni egallab turadi"
      - "`defaults` ga `nofail` qo'shish: shunda kernel to'g'ri diskni o'zi topib ulaydi"
      - "Qayta yuklashdan oldin `sync` chaqirish: qurilma nomi superblock'ga yozib qo'yiladi"
    answer: 0
    explain: "`/dev/sdX` va `/dev/vdX` nomlari kernel diskni qaysi tartibda topganiga bog'liq, bulutda esa disk qo'shilganda tartib o'zgaradi. Fayl tizimining UUID'si superblock ichida yoki partition jadvalidagi PARTUUID qurilma qayerga ulanishidan qat'i nazar o'zgarmaydi (`blkid` ko'rsatadi)."
task:
  title: "MBR sektorini tahlil qilish"
  prompt: |
    `parseMbr(sector)` funksiyasini yozing. Argument - diskning birinchi sektori (512 bayt). Funksiya 446-ofsetdan boshlab to'rtta 16 baytlik partition yozuvini o'qiydi (little-endian): boot bayti, 3 bayt CHS, tur, 3 bayt CHS, boshlang'ich LBA (`u32`), sektorlar soni (`u32`). Turi `0` bo'lgan yozuvlar bo'sh va natijaga kirmaydi.

    Natija: `{ ok, partitions, problems }`.

    - `partitions`: har bo'sh bo'lmagan yozuv uchun `{ index (1-4), bootable (boot bayti 0x80), type, startLba, sectors, endLba }`, `endLba = startLba + sectors - 1`.
    - `problems` (shu tartibda): agar 510-511 baytlar `55 aa` emas bo'lsa `"signature"`; keyin `startLba` 2048 ga bo'linmaydigan har partition uchun `"misaligned:N"` (N - yozuv raqami); keyin chegaralari kesishadigan har juft uchun `"overlap:A-B"` (A < B, yozuv raqamlari), juftlar tartibi: A bo'yicha, keyin B bo'yicha.
    - `ok`: `problems` bo'sh bo'lsa `true`.
  lang: ts
  starter: |
    type Part = { index: number; bootable: boolean; type: number; startLba: number; sectors: number; endLba: number };
    type Mbr = { ok: boolean; partitions: Part[]; problems: string[] };

    function parseMbr(sector: Uint8Array): Mbr {
      const partitions: Part[] = [];
      const problems: string[] = [];
      const r = new os.Reader(sector, 446, { little: true });
      for (let i = 1; i <= 4; i++) {
        // TODO: boot (1 bayt), CHS (3), type (1), CHS (3), startLba (u32), sectors (u32); type 0 bo'sh
        r.skip(16);
      }
      // TODO: imzo (510-511 = 55 aa), misaligned (startLba % 2048), overlap
      return { ok: problems.length === 0, partitions, problems };
    }

    const sector = new Uint8Array(512);
    sector.set(os.hex("80feffff83feffff0008000000a00000"), 446);
    sector.set(os.hex("00feffff83feffff00a8000000400100"), 462);
    sector.set([0x55, 0xaa], 510);
    console.log(parseMbr(sector));
  solution: |
    type Part = { index: number; bootable: boolean; type: number; startLba: number; sectors: number; endLba: number };
    type Mbr = { ok: boolean; partitions: Part[]; problems: string[] };

    function parseMbr(sector: Uint8Array): Mbr {
      const partitions: Part[] = [];
      const problems: string[] = [];
      const r = new os.Reader(sector, 446, { little: true });
      for (let i = 1; i <= 4; i++) {
        const boot = r.u8();
        r.skip(3);
        const type = r.u8();
        r.skip(3);
        const startLba = r.u32();
        const sectors = r.u32();
        if (type !== 0) partitions.push({ index: i, bootable: boot === 0x80, type, startLba, sectors, endLba: startLba + sectors - 1 });
      }
      if (sector[510] !== 0x55 || sector[511] !== 0xaa) problems.push("signature");
      for (const p of partitions) if (p.startLba % 2048 !== 0) problems.push(`misaligned:${p.index}`);
      for (let a = 0; a < partitions.length; a++)
        for (let b = a + 1; b < partitions.length; b++) {
          const x = partitions[a], y = partitions[b];
          if (x.startLba <= y.endLba && y.startLba <= x.endLba) problems.push(`overlap:${x.index}-${y.index}`);
        }
      return { ok: problems.length === 0, partitions, problems };
    }

    const sector = new Uint8Array(512);
    sector.set(os.hex("80feffff83feffff0008000000a00000"), 446);
    sector.set(os.hex("00feffff83feffff00a8000000400100"), 462);
    sector.set([0x55, 0xaa], 510);
    console.log(parseMbr(sector));
  solutionNotes: |
    - Yozuv tuzilmasi aniq 16 bayt: 1 + 3 + 1 + 3 + 4 + 4. CHS maydonlari o'tkazib yuboriladi (`skip(3)`), chunki zamonaviy tizimlar faqat LBA ishlatadi. `Reader` ni `{ little: true }` bilan oching: x86 diskidagi barcha raqamlar little-endian.
    - Bo'sh yozuv (`type = 0`) ham 16 bayt joy egallaydi. Reader'ni siljitishni unutmang, aks holda keyingi yozuvlar noto'g'ri o'qiladi. Yozuv raqami `i` bo'sh yozuvlarni ham hisoblaydi, shuning uchun ikkinchi yozuv bo'sh bo'lsa uchinchi `index: 3` bo'ladi.
    - Imzo ikkita bayt: `sector[510] === 0x55` va `sector[511] === 0xaa`. Bu 16 bitli `0xAA55` ning little-endian yozuvi.
    - Kesishish tekshiruvi: ikki oraliq `[a, b]` va `[c, d]` kesishadi, agar `a <= d` va `c <= b`. Oxirgi LBA yozuvga kiradi (`endLba = startLba + sectors - 1`), shuning uchun yonma-yon partition'lar (birinchisi 99 da, ikkinchisi 100 dan boshlanadi) kesishmaydi.
  checklist:
    - "Yozuvlar 446 dan boshlab har biri 16 bayt, CHS o'tkazib yuboriladi"
    - "Bo'sh (type 0) yozuvlar tushiriladi, lekin `index` bo'sh yozuvlarni ham sanaydi"
    - "`endLba = startLba + sectors - 1`"
    - "Imzo, tekislash va kesishish tekshiruvlari tavsiflangan tartibda"
    - "Kesishishda yonma-yon oraliqlar xato hisoblanmaydi"
---

## Muammo

Bulutda ma'lumotlar bazasi disk'i to'lib qoldi va siz uni 50 dan 100 GB ga kengaytirdingiz. `lsblk` yangi hajmni ko'rsatadi, lekin `df -h` hamon eski raqamni. Boshqa holat: qayta yuklashdan keyin `/data` ga mount qilingan disk boshqa disk bo'lib chiqdi, chunki `/etc/fstab` da `/dev/sdb1` yozilgan edi, kernel esa disklarni bu safar boshqa tartibda topdi. Uchinchisi: yangi disk'ka `mkfs.ext4 /dev/vdb` deb yozdingiz, ammo keyin `/dev/vdb1` yo'qligini ko'rdingiz. To'rtinchisi: SSD'li serverda bazaning yozish tezligi kutilganidan ancha past va sababi partition'ning 512 baytga tekislanganida.

Bularning barchasi fayl tizimidan **pastdagi** qatlamga tegishli: kernel diskni qanday ko'radi, partition nima va sektor nima. Bu qatlam ko'rinmaydi, chunki hamma uni "fayl tizimi" deb ataydi. Bu darsda block device, sektor va partition jadvallarini bayt darajasida ko'ramiz.

## Asosiy g'oya

### Block device nima

Kernel qurilmalarni ikki katta turga ajratadi. **Character device** bayt oqimi beradi: `/dev/null`, terminal, `/dev/random`. Unda "joy" tushunchasi yo'q, o'qiganingiz o'tib ketadi. **Block device** esa tasodifiy murojaat qilinadigan, aniq o'lchamli bo'laklarga bo'lingan xotira: istalgan joyni (offset) o'qish yoki yozish mumkin va qurilma uzunligi aniq. Disk, SSD, virtio disk, loop qurilma, LVM mantiqiy hajmi bu turga kiradi. `ls -l` da turi birinchi harfda ko'rinadi: `b` block, `c` character.

```bash
ls -l /dev/vda /dev/loop0 /dev/null /dev/zero
```

```text
brw------- 1 root root   7, 0 Dec 15 18:02 /dev/loop0
crw-rw-rw- 1 root root   1, 3 Dec 15 09:41 /dev/null
brw------- 1 root root 254, 0 Dec 15 09:41 /dev/vda
crw-rw-rw- 1 root root   1, 5 Dec 15 09:41 /dev/zero
```

Vergul bilan ajratilgan ikki son - **major:minor**. Major drayverni, minor shu drayverdagi aniq qurilmani bildiradi. Kernel hujjati (`admin-guide/devices`) raqamlarni sanab o'tadi: `7` - loop qurilmalar, `8` - SCSI disklar (`sda`), `259` - "Block Extended Major" (partition raqamlari katta bo'lganda dinamik beriladigan minor'lar). `240-254` oralig'i local/experimental deb belgilangan va dinamik ajratiladigan drayverlar (bu mashinada virtio disk `vda`, major `254`) shu yerdan oladi. `/dev` dagi fayllar (devtmpfs) shu juftlikni tashiydi: `open("/dev/vda")` kernel'ga "254:0 qurilmasini ber" deydi. `/sys/block/vda/dev` ham shu juftlikni ko'rsatadi (`254:0`), `/proc/partitions` esa barcha block qurilmalar va ularning hajmini (1 KiB bloklarda) beradi.

### Sektor va blok

Block qurilmaning eng kichik manzillanadigan birligi **sektor**. Kernel ichida sektor raqamlari hamisha 512 baytlik birliklarda (`sector_t`), qurilma haqiqatda boshqa o'lchamni ishlatsa ham. Qurilma ikki o'lcham e'lon qiladi:

- **logical block size**: dasturiy interfeys birligi, kernel shunday o'lchamda so'rov yuboradi;
- **physical block size**: qurilma ichida bitta atomik yozuv birligi.

Eski disklarda ikkalasi 512. Zamonaviy diskda physical 4096 va logical 512 bo'lishi mumkin (**512e**, emulation): dasturiy ta'minot eski 512 baytlik interfeysni ko'radi, qurilma esa ichida 4096 baytlik sektorlar bilan ishlaydi. Physical chegaraga tekislanmagan yozuv qurilma ichida **read-modify-write** (RMW) ga aylanadi: 4096 baytni o'qiydi, 512 baytni almashtiradi, qaytarib yozadi. Bu mashinadagi virtio disk shunday e'lon qiladi:

```bash
lsblk -d -o NAME,MAJ:MIN,SIZE,TYPE,LOG-SEC,PHY-SEC,ROTA,RO
```

```text
NAME  MAJ:MIN   SIZE TYPE LOG-SEC PHY-SEC ROTA RO
zram0 253:0       0B disk    4096    4096    0  0
vda   254:0     256G disk     512    4096    1  0
vdb   254:16    9.8M disk     512    4096    1  1
...
```

`vda`: logical 512, physical 4096 (512e). Virtual diskda `ROTA 1` haqiqiy aylanuvchi plastinka degani emas: qiymatni drayver e'lon qiladi. `RO 1` (`vdb` va boshqalar) o'qish uchun ochilgan qurilmalar. Xuddi shu qiymatlar `/sys/block/vda/queue/logical_block_size`, `physical_block_size` va `minimum_io_size` da (mos ravishda `512`, `4096`, `4096`).

Fayl tizimining **bloki** (ext4'da odatda 4096 bayt) boshqa tushuncha: u bir nechta sektorni birlashtiradi va fayl tizimi yozuvlari shu birlikda. Sektor qurilmaniki, blok fayl tiziminiki.

### Partition: disk ichidagi oyna

Bir diskni bir nechta mustaqil qismga bo'lish uchun **partition jadvali** ishlatiladi: diskning boshidagi (va GPT'da oxiridagi) kichik maydon, unda har partition uchun boshlang'ich sektor va uzunlik yozilgan. Muhim nuqta: jadval faqat **ma'lumot**. Kernel diskni topganda jadvalni o'qiydi va har yozuv uchun alohida block device yaratadi (`vda1`, `vda2`), uning 0-sektori diskning `start` sektoriga to'g'ri keladi. Partition qurilmasiga kelgan so'rov diskdagi `start + sektor` ga o'giriladi va uzunlikdan tashqari so'rov rad etiladi. Shu sababli `/dev/vda1` ga xato yozuv qo'shni partition'ga o'tmaydi, lekin butun disk qurilmasi `/dev/vda` ga yozuv hamma narsani, jadvalni ham, buzishi mumkin.

```mermaid
flowchart TD
    A["fayl tizimi (ext4): bloklar"] --> B["partition qurilmasi: /dev/vda1, sektor 0 = diskdagi start"]
    B --> C["butun disk qurilmasi: /dev/vda"]
    C --> D["block layer: so'rovlar navbati"]
    D --> E["virtio_blk / NVMe / SCSI drayveri"]
    E --> F["jismoniy disk"]
```

Hamma disk partition'ga ega bo'lmaydi. Bu mashinada `/` ning o'zi butun `vda` diskida, partition jadvalisiz ext4:

```bash
lsblk /dev/vda
```

```text
NAME MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
vda  254:0    0  256G  0 disk /
```

Konteyner va bulut tasvirlarida bu keng tarqalgan: fayl tizimi to'g'ridan-to'g'ri qurilmada, `growpart` kabi qadam kerak emas, faqat `resize2fs`.

## Chuqurroq: MBR va GPT baytlari

### MBR

Eski jadval diskning birinchi sektorida (512 bayt) turadi:

| Offset | Uzunlik | Ma'no |
|---|---|---|
| 0 | 446 | boot code (bootloader birinchi bosqichi) |
| 446 | 16 | partition yozuvi 1 |
| 462 | 16 | partition yozuvi 2 |
| 478 | 16 | partition yozuvi 3 |
| 494 | 16 | partition yozuvi 4 |
| 510 | 2 | imzo: baytlar `55 aa` (little-endian `0xAA55`) |

Partition yozuvi 16 bayt: boot bayti (`0x80` - faol), 3 bayt CHS boshi, tur kodi (`0x83` - Linux, `0x82` - swap, `0xee` - GPT himoya yozuvi), 3 bayt CHS oxiri, boshlang'ich LBA (`u32`), sektorlar soni (`u32`). Maydonlar 32 bitli bo'lgani uchun partition 2^32 sektordan, ya'ni 512 baytlik sektorlarda 2 TiB dan oshmaydi, va faqat 4 ta asosiy yozuv bor (ko'proq kerak bo'lsa extended partition).

### GPT

Zamonaviy jadval (UEFI standarti) 64 bitli LBA ishlatadi va katta disklarga mos. Tuzilishi:

- LBA 0: himoya MBR (`PMBR`): bitta `0xee` yozuvi bilan butun diskni "band" ko'rsatadi, eski asboblar diskni bo'sh deb o'ylab yozib yubormasligi uchun.
- LBA 1: **GPT header** (92 bayt): imzo `EFI PART`, versiya, header o'lchami, header CRC32, o'zining LBA'si, zaxira header'ning LBA'si, birinchi va oxirgi foydalaniladigan LBA, disk GUID, yozuvlar massivining boshlanish LBA'si, yozuvlar soni va hajmi, massivning CRC32'si.
- LBA 2 dan: yozuvlar massivi (odatda 128 ta yozuv, har biri 128 bayt): partition tur GUID'i, noyob GUID, boshlang'ich va oxirgi LBA, atributlar, UTF-16 nom.
- Diskning oxirida: yozuvlar massivining va header'ning **zaxira nusxasi**.

Har ikki nusxa CRC32 bilan himoyalangan: bitta nusxa buzilsa, ikkinchisidan tiklanadi. GUID'lar "aralash endian" yoziladi: dastlabki uch maydon little-endian, qolgani oddiy tartibda. Shuning uchun `af3dc60f 8384 7247 ...` baytlari `0fc63daf-8483-4772-8e79-3d69d8477de4` (Linux filesystem data) GUID'iga aylanadi.

### Tekislash

Partition birinchi sektori 2048 (1 MiB) ga bo'linishi tavsiya etiladi: bu 4096 baytlik physical sektor, SSD'ning erase bloki va RAID chunk'iga bo'linadigan eng keng tarqalgan chegara. `fdisk` va boshqa zamonaviy asboblar default 1 MiB'dan boshlaydi. Tekislanmagan partition'dagi fayl tizimi har yozuvda RMW'ga olib kelishi mumkin.

## Misol: bayt darajasida va real asboblar bilan

### Tajriba tasvirlari

Bu mashinada `fdisk`, `sfdisk` va `parted` o'rnatilmagan, shuning uchun ikkita 64 MiB tasvirni (`/tmp/l66/mbr.img`, `/tmp/l66/gpt.img`) partition jadvallari bilan Python skripti yozdi: har birida ikkita partition (1 MiB dan boshlab 20 MiB va 40 MiB). Jadval baytlarining to'g'riligini kernel emas, userspace asboblari tekshiradi: `wipefs` imzolarni topadi, `blkid -p` jadval turini, `partx` yozuvlarni o'qiydi.

```bash
wipefs /tmp/l66/gpt.img
wipefs /tmp/l66/mbr.img
```

```text
DEVICE  OFFSET    TYPE UUID LABEL
gpt.img 0x200     gpt       
gpt.img 0x3fffe00 gpt       
gpt.img 0x1fe     PMBR      
DEVICE  OFFSET TYPE UUID LABEL
mbr.img 0x1fe  dos       
```

GPT tasvirida imzo ikki joyda: `0x200` (LBA 1 = 512-bayt, asosiy header) va `0x3fffe00` (oxirgi sektor: 131071 x 512 = 67108352 = `0x3fffe00`, zaxira header), shuningdek `0x1fe` da himoya MBR (`PMBR`). MBR tasvirida bitta imzo, `0x1fe` (= 510, ya'ni `55 aa` joyi).

```bash
partx -o NR,START,END,SECTORS,SIZE,NAME,UUID --show /tmp/l66/gpt.img
```

```text
NR START    END SECTORS SIZE NAME UUID
 1  2048  43007   40960  20M data 11111111-2222-3333-4444-555555555501
 2 43008 124927   81920  40M logs 11111111-2222-3333-4444-555555555502
```

`partx` jadvalni o'qidi va CRC to'g'ri bo'lgani uchun qabul qildi. `START` 2048 (1 MiB), birinchi partition 40960 sektor = 20 MiB, ikkinchisi darhol undan keyin, 43008 dan.

Qanday qilib bu jadvallar "haqiqiy partition qurilmalar"ga aylanadi? Real serverda kernel diskni topganda jadvalni o'zi o'qib `/dev/vda1`, `/dev/vda2` ni yaratadi. Ammo bu mashinaning kernel'ida buni qila olmaymiz: `/proc/config.gz` da `CONFIG_MSDOS_PARTITION` va `CONFIG_EFI_PARTITION` o'chirilgan, shuning uchun `losetup -P` bilan ham `/dev/loop0p1` paydo bo'lmaydi va `lsblk` loop qurilma ostida bola ko'rsatmaydi. Mexanizmning o'zini esa loop qurilmaning `--offset` va `--sizelimit` parametrlari bilan ko'rsatish mumkin: bu partition aynan nima ekanini, ya'ni boshqa qurilma ichidagi (start, uzunlik) oynani, to'liq takrorlaydi:

```bash
L=$(losetup -f --show -o $((2048*512)) --sizelimit $((40960*512)) /tmp/l66/mbr.img)
blockdev --getsz $L
mkfs.ext4 -q $L
dd if=$L bs=512 skip=2 count=1 2>/dev/null | md5sum
dd if=/tmp/l66/mbr.img bs=512 skip=$((2048+2)) count=1 2>/dev/null | md5sum
dd if=/dev/zero of=$L bs=512 seek=40959 count=2
```

```text
40960
02a4a913bf2871f9f2599ba8cbf047cf  -
02a4a913bf2871f9f2599ba8cbf047cf  -
dd: error writing '/dev/loop0': No space left on device
2+0 records in
1+0 records out
512 bytes copied, 0.000147604 s, 3.5 MB/s
```

Birinchi qator: oyna 40960 sektor (`blockdev --getsz` har doim 512 baytlik sektorlarda). Ikki `md5sum` bir xil: oyna ichidagi 2-sektor tasvir faylidagi `2048 + 2` sektorning o'zi, ya'ni "partition"ning 0-sektori diskning `start` sektoriga qo'yilgan. Oxirgi buyruq oynaning oxirgi sektoriga yozishdan keyin ikkinchisini yozishga urindi: kernel yozuvni rad etdi (`No space left on device`, "1+0 records out"): qurilma o'z chegarasini biladi. Fayl tizimi (`mkfs.ext4`) oynaning ichida yaratildi va tasvirning qolgan qismiga tegmadi. Aynan shu mexanizm `/dev/vda1` uchun ham ishlaydi.

### Laboratoriya: MBR baytlarini o'qish

Tasvirning 446-ofsetidan 66 baytini (`xxd -s 446 -l 66 -p /tmp/l66/mbr.img`) `os.Reader` bilan ochamiz. Raqamlar little-endian:

```os run
// /tmp/l66/mbr.img: xxd -s 446 -l 66 -p (to'rtta bo'lim yozuvi + 0x55AA imzo)
const raw = os.hex("80feffff83feffff0008000000a0000000feffff83feffff00a8000000400100000000000000000000000000000000000000000000000000000000000000000055aa");
const SECTOR = 512;
const r = new os.Reader(raw, 0, { little: true });
const rows = [];
for (let i = 1; i <= 4; i++) {
  const boot = r.u8(); r.skip(3);              // CHS boshi (zamonaviy tizimlar ishlatmaydi)
  const type = r.u8(); r.skip(3);              // CHS oxiri
  const start = r.u32(); const sectors = r.u32();
  if (type === 0) continue;                    // bo'sh yozuv
  rows.push({ "#": i, boot: boot === 0x80 ? "ha" : "-", type: "0x" + type.toString(16), startLBA: start, sectors, startByte: start * SECTOR, size: os.human(sectors * SECTOR) });
}
os.table(rows);
console.log("imzo:", "0x" + r.u16().toString(16));
```

```text
 # | boot | type | startLBA | sectors | startByte | size
---+------+------+----------+---------+-----------+-------
 1 | ha   | 0x83 | 2048     | 40960   | 1048576   | 20.0M
 2 | -    | 0x83 | 43008    | 81920   | 22020096  | 40.0M
imzo: 0xaa55
```

Ikkala yozuvda `type` `0x83` (Linux), birinchi yozuv `0x80` bilan faol. `startLBA` `2048` va `43008`, ya'ni `partx` ko'rsatganining o'zi, chunki baytlar o'sha. `startByte` `1048576` aynan 1 MiB. Uchinchi va to'rtinchi yozuvlar nol bilan to'ldirilgan, ular o'tkazib yuborildi. Oxirgi qator: ikki bayt `55 aa` little-endian `u16` sifatida `0xaa55` beradi, disk dokumentatsiyasida shu qiymat yoziladi, lekin diskda baytlar teskari tartibda yotadi.

### Laboratoriya: GPT header va CRC32

Endi `gpt.img` dan LBA 1 dagi header (92 bayt) va LBA 2 dagi birinchi partition yozuvi (128 bayt). Header'ning CRC32'sini o'zimiz hisoblab, stored qiymat bilan solishtiramiz: kernel va `blkid` ham jadvalni qabul qilishdan oldin shuni tekshiradi (hisoblashda CRC maydoni nol deb olinadi):

```os run
// /tmp/l66/gpt.img: LBA 1 dagi GPT header (92 bayt) va LBA 2 dagi birinchi yozuv (128 bayt)
const header = os.hex("4546492050415254000001005c000000ba6b453a000000000100000000000000ffff0100000000002200000000000000deff010000000000d4c3b2a10000004080000000000000660200000000000000800000008000000017dab6f6");
const entry = os.hex("af3dc60f838472478e793d69d8477de4111111112222333344445555555555010008000000000000ffa70000000000000000000000000000640061007400610000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000");
const guid = (b: Uint8Array) => {   // aralash endian: dastlabki 3 maydon little, qolgani oddiy tartibda
  const h = (x: Uint8Array) => [...x].map((v) => v.toString(16).padStart(2, "0")).join("");
  const le = (x: Uint8Array) => h(x.slice().reverse());
  return [le(b.slice(0, 4)), le(b.slice(4, 6)), le(b.slice(6, 8)), h(b.slice(8, 10)), h(b.slice(10, 16))].join("-");
};
const crc32 = (b: Uint8Array) => {
  let c = ~0;
  for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); }
  return ~c >>> 0;
};
const r = new os.Reader(header, 0, { little: true });
const sig = os.ascii(r.take(8));
const rev = r.u32(), size = r.u32(), crc = r.u32(); r.skip(4);
const my = r.u64n(), alt = r.u64n(), first = r.u64n(), last = r.u64n();
const disk = guid(r.take(16));
const entriesLba = r.u64n(), count = r.u32(), entSize = r.u32(), entCrc = r.u32();
console.log({ sig, rev: "0x" + rev.toString(16), headerSize: size, myLBA: my, backupLBA: alt, firstUsable: first, lastUsable: last, disk, entriesLba, count, entSize });
const zeroed = header.slice(); zeroed.fill(0, 16, 20);
console.log("header CRC32:", "0x" + crc.toString(16), "hisoblangan:", "0x" + crc32(zeroed).toString(16), crc === crc32(zeroed) ? "(mos)" : "(MOS EMAS)");
const e = new os.Reader(entry, 0, { little: true });
const type = guid(e.take(16)), uniq = guid(e.take(16));
const f = e.u64n(), l = e.u64n(); e.skip(8);
const name = new TextDecoder("utf-16le").decode(e.take(72)).replace(/\0+$/, "");
console.log({ type, uniq, firstLBA: f, lastLBA: l, sectors: l - f + 1, name });
```

```text
{
  "sig": "EFI PART",
  "rev": "0x10000",
  "headerSize": 92,
  "myLBA": 1,
  "backupLBA": 131071,
  "firstUsable": 34,
  "lastUsable": 131038,
  "disk": "a1b2c3d4-0000-4000-8000-000000000066",
  "entriesLba": 2,
  "count": 128,
  "entSize": 128
}
header CRC32: 0x3a456bba hisoblangan: 0x3a456bba (mos)
{
  "type": "0fc63daf-8483-4772-8e79-3d69d8477de4",
  "uniq": "11111111-2222-3333-4444-555555555501",
  "firstLBA": 2048,
  "lastLBA": 43007,
  "sectors": 40960,
  "name": "data"
}
```

Header o'qildi: imzo `EFI PART`, header 92 bayt, o'zi LBA 1 da, zaxirasi `131071` (oxirgi sektor, `wipefs` ko'rsatgan `0x3fffe00`). Foydalanish mumkin bo'lgan diapazon 34 dan 131038 gacha: boshida MBR, header va 32 sektorlik massiv (1 + 1 + 32 = 34 sektor), oxirida zaxira massiv va header. `count x entSize = 128 x 128 = 16384` bayt = 32 sektor, shu hisobga mos. Hisoblangan CRC32 saqlangan qiymatga teng (`mos`). Partition yozuvi: tur GUID'i `0fc63daf-...` (Linux filesystem data), `firstLBA 2048`, `lastLBA 43007`, 40960 sektor, nom `data` (UTF-16LE: har harfdan keyin `00` bayt, `640061007400610000...` ni qarang). Bu `partx` ko'rsatgan 1-qator bilan bir xil.

### Mashq: MBR sektorini tahlil qilish

Yuqoridagi o'qishni funksiyaga aylantirib, tekshiruvlar qo'shing: imzo, 1 MiB tekislash va partition'lar kesishmasligi. Starter yozuvlarni o'tkazib yuboradi va hech narsa topmaydi:

```os run
type Part = { index: number; bootable: boolean; type: number; startLba: number; sectors: number; endLba: number };
type Mbr = { ok: boolean; partitions: Part[]; problems: string[] };

function parseMbr(sector: Uint8Array): Mbr {
  const partitions: Part[] = [];
  const problems: string[] = [];
  const r = new os.Reader(sector, 446, { little: true });
  for (let i = 1; i <= 4; i++) {
    // TODO: boot (1 bayt), CHS (3), type (1), CHS (3), startLba (u32), sectors (u32); type 0 bo'sh
    r.skip(16);
  }
  // TODO: imzo (510-511 = 55 aa), misaligned (startLba % 2048), overlap
  return { ok: problems.length === 0, partitions, problems };
}

const sector = new Uint8Array(512);
sector.set(os.hex("80feffff83feffff0008000000a00000"), 446);
sector.set(os.hex("00feffff83feffff00a8000000400100"), 462);
sector.set([0x55, 0xaa], 510);
console.log(parseMbr(sector));
```

```os test
const build = (parts: { boot?: number; type: number; start: number; n: number; slot?: number }[], sig = true) => {
  const s = new Uint8Array(512);
  for (const p of parts) {
    const w = new os.Writer({ little: true });
    w.u8(p.boot ?? 0).bytes([0xfe, 0xff, 0xff]).u8(p.type).bytes([0xfe, 0xff, 0xff]).u32(p.start).u32(p.n);
    s.set(w.toBytes(), 446 + 16 * ((p.slot ?? 1) - 1));
  }
  if (sig) s.set([0x55, 0xaa], 510);
  return s;
};
check("ikkita partition o'qiladi: boshlanish, uzunlik, oxirgi LBA, faol bayrog'i", () => {
  const r = parseMbr(build([{ boot: 0x80, type: 0x83, start: 2048, n: 40960 }, { type: 0x82, start: 43008, n: 8192, slot: 2 }]));
  const [a, b] = r.partitions;
  return r.partitions.length === 2 && a.bootable && !b.bootable && a.endLba === 43007 && b.type === 0x82 && b.endLba === 51199 && r.ok;
});
check("bo'sh yozuv tushiriladi, lekin index slotni hisoblaydi", () => {
  const r = parseMbr(build([{ type: 0x83, start: 2048, n: 100, slot: 3 }]));
  return r.partitions.length === 1 && r.partitions[0].index === 3;
});
check("imzo yo'q bo'lsa 'signature' muammosi", () => {
  const r = parseMbr(build([{ type: 0x83, start: 2048, n: 100 }], false));
  return !r.ok && r.problems[0] === "signature";
});
check("1 MiB ga tekislanmagan partition 'misaligned:N'", () => {
  const r = parseMbr(build([{ type: 0x83, start: 63, n: 1000 }, { type: 0x83, start: 4096, n: 100, slot: 2 }]));
  return JSON.stringify(r.problems) === JSON.stringify(["misaligned:1"]);
});
check("kesishgan partition'lar 'overlap:A-B', yonma-yon bo'lganlari esa emas", () => {
  const bad = parseMbr(build([{ type: 0x83, start: 2048, n: 4096 }, { type: 0x83, start: 4096, n: 4096, slot: 2 }]));
  const ok = parseMbr(build([{ type: 0x83, start: 2048, n: 2048 }, { type: 0x83, start: 4096, n: 2048, slot: 2 }]));
  return JSON.stringify(bad.problems) === JSON.stringify(["overlap:1-2"]) && ok.ok;
});
check("muammolar tartibi: signature, misaligned, overlap; katta LBA 32 bitda to'g'ri", () => {
  const r = parseMbr(build([{ type: 0x83, start: 100, n: 1000 }, { type: 0x83, start: 900, n: 500, slot: 2 }, { type: 0x83, start: 4294967000, n: 200, slot: 4 }], false));
  return JSON.stringify(r.problems) === JSON.stringify(["signature", "misaligned:1", "misaligned:2", "misaligned:4", "overlap:1-2"]) && r.partitions[2].endLba === 4294967199;
});
```

Tests `os.Writer` bilan sintetik MBR sektorlarini yig'adi. Starter hamma yozuvni o'tkazib yuboradi, shuning uchun partition'lar ro'yxati bo'sh va testlar yiqiladi. `Reader` siljishini va `type = 0` bo'sh yozuv ham 16 bayt egallashini unutmang.

## Qachon qo'llamaslik kerak

Partition'siz ishlash ko'p hollarda to'g'ri. Konteyner, bulut tasvirlari va ma'lumotlar disk'lari uchun fayl tizimini butun qurilmaga qo'yish (`/dev/vdb`) oddiy va kengaytirishni osonlashtiradi, chunki `growpart` qadami yo'q. Partition jadvali bootloader, bir diskda bir nechta mustaqil hajm yoki uyg'unlik uchun kerak. Faqat "tartib uchun" jadval yaratish yana bir qatlam va yana bir xato manbai.

`/dev/sdX` nomiga tayanish eng keng tarqalgan xato. Nom kernel disklarni topish tartibiga bog'liq, bulutda disk qo'shilganda, qayta yuklashda yoki boshqa drayver tezroq yuklanganda o'zgaradi. `fstab`, skriptlar va `dd` buyruqlarida yozuv uchun `UUID=`, `PARTUUID=` yoki `/dev/disk/by-id/` ishlating. `dd of=/dev/sdX` ni tekshirmasdan ishga tushirish diskni o'chirishning odatiy yo'li: avval `lsblk -o NAME,SIZE,MOUNTPOINTS,SERIAL` bilan qaysi qurilma ekanini tasdiqlang.

Partition'ni qo'lda "kengaytirish" (jadvaldagi oxirgi sektorni almashtirish) ma'lumotni saqlaydi, faqat boshlang'ich sektor o'zgarmasa. Boshlang'ichni ko'chirish ma'lumotni yo'qotadi. `growpart` shuni xavfsiz qiladi. MBR va GPT orasida o'tish (`gdisk` konvertatsiyasi) ham xavfli operatsiya: bootloader o'rnini o'zgartirishi mumkin.

"Disk 512 baytlik sektorli" degan tasavvur ham noto'g'ri: bu muhitda ham logical 512, physical 4096. Fayl tizimi bloki (4096) va partition boshlanishi shu chegaraga tekislanmagan bo'lsa yozish sekinlashadi, lekin bu ko'rinmaydi: xato yo'q, faqat latency. Va nihoyat, `df` va `lsblk` turli qatlam: biri fayl tizimi hajmini, ikkinchisi qurilma hajmini ko'rsatadi. Ularning farqi hajm kengaytirish tugallanmaganini bildiradi.

## Production'da

- **Qurilmalar daraxti**: `lsblk -o NAME,MAJ:MIN,SIZE,TYPE,FSTYPE,MOUNTPOINTS,LOG-SEC,PHY-SEC` disk, partition, LVM va mount'larni bir jadvalda beradi. `lsblk -f` fayl tizimi va UUID ko'rsatadi. `cat /proc/partitions` va `/sys/block/<nom>/` (`size` 512 baytli sektorlarda, `queue/*`) past darajali qiymatlar.
- **Identifikatorlar**: `blkid` UUID, label, fayl tizimi turini beradi, `blkid -p /dev/X` esa kesh o'rniga qurilmaning o'zini tekshiradi (partition jadvali ham shu yerda, `PTTYPE`). Barqaror nomlar `/dev/disk/by-uuid`, `by-id`, `by-partuuid` da.
- **Kengaytirish**: tartib hamisha pastdan yuqoriga: disk hajmi, partition (`growpart /dev/vda 1`), fayl tizimi (`resize2fs /dev/vda1` yoki `xfs_growfs /mnt`), LVM bo'lsa `pvresize`, `lvextend`. Tekshirish: `lsblk` (qurilma), `df -h` (fayl tizimi).
- **Tekislash**: `partx --show disk` yoki `fdisk -l` ning `Start` ustuni 2048 ga karrali bo'lishi kerak. `cat /sys/block/vda/queue/{logical,physical}_block_size` sektor o'lchamlarini beradi.
- **Xavfsizlik**: `dd` va `mkfs` dan oldin `lsblk` bilan qurilmani tasdiqlang, `wipefs <qurilma>` (flagsiz) mavjud imzolarni faqat ko'rsatadi va hech narsani o'chirmaydi. Zaxira jadval: `sfdisk -d /dev/vda > jadval.txt`.
- **Kubernetes**: PersistentVolume'lar node'ga block qurilma sifatida ulanadi (`volumeMode: Block` yoki fayl tizimi bilan). Pod ichida `lsblk` ko'pincha ko'rinmaydi, shuning uchun node'da tekshiring.

## Xulosa

- Block device - tasodifiy murojaat qilinadigan, sektorlarga bo'lingan qurilma. `ls -l` da `b` harfi va `major:minor` juftligi bilan ko'rinadi. Fayl tizimi shu qurilma ustida turadi.
- Kernel sektorlarni 512 baytlik birliklarda sanaydi. Logical va physical sektor farq qilishi mumkin (512e: 512 va 4096). Tekislanmagan yozuv qurilma ichida read-modify-write'ga aylanadi.
- Partition - boshqa block device ichidagi `(start, uzunlik)` oynasi. Kernel so'rovni diskdagi `start + sektor` ga o'giradi va chegaradan tashqarisini rad etadi (`No space left on device`). Partition jadvali faqat shu oynalar ro'yxati.
- MBR: 512 baytli sektorning 446-ofsetidan 4 ta 16 baytli yozuv va `55 aa` imzo; 32 bitli LBA tufayli 2 TiB chegarasi. GPT: 64 bitli LBA, header va yozuvlar massivining disk oxiridagi zaxira nusxasi va CRC32. Bayt tahlili `os.Reader` bilan.
- `/dev/sdX` nomlari beqaror: `fstab` va skriptlarda `UUID=`, `PARTUUID=`, `by-id` ishlating. Kengaytirishda disk, partition va fayl tizimi alohida qadamlar, `lsblk` bilan `df` ning farqi shuni ko'rsatadi.
- Bu muhit kernel'ida MSDOS va EFI partition qo'llab-quvvatlashi yo'q, shuning uchun partition qurilmalari o'rniga loop'ning `--offset` va `--sizelimit` oynasi ishlatildi: mexanizm bir xil.
