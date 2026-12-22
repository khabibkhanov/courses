---
n: 68
slug: journaling
title: "Journaling va crash consistency"
summary: "Bitta fayl yaratish bir nechta blokni o'zgartiradi (bitmap, inode, katalog, ma'lumot), o'chish esa shu yozuvlar orasida kelishi mumkin. Darsda crash consistency muammosi, fsck yondashuvi va journal (write-ahead log) g'oyasi, ext4'ning uch rejimi (writeback, ordered, journal) ko'riladi. Laboratoriyada FileSystem modeli har yozuvdan keyin 'o'chirilib' fsck bilan tekshiriladi, real ext4 tasvirning jbd2 baytlari (big-endian) o'qiladi va crash'dan keyingi recovery haqiqiy mount'da kuzatiladi."
duration: 55
sources:
  - id: ostep
    note: "Crash Consistency: FSCK and Journaling bobi: muammo, fsck, write-ahead logging, data va metadata journaling"
  - id: k-ext4-journal
    note: "jbd2 tuzilmasi: journal superblock, descriptor, commit va revoke bloklari, tag formatlari, big-endian"
  - id: pillai-alice
    note: "All File Systems Are Not Created Equal: fayl tizimlari kafolatlari farqli, ilovalar shu kafolatlarga tayanadi (crash-vulnerability tahlili)"
quiz:
  - q: "Ext4 default rejimda (`data=ordered`) elektr o'chib qolsa, qayta yuklashdan keyin nimani kutish mumkin?"
    options:
      - "Oxirgi `write()` gacha bo'lgan barcha fayl mazmuni to'liq saqlanib qoladi"
      - "Qayta yuklashda to'liq `fsck` majburiy, u katta diskda bir necha soat ishlaydi"
      - "Metadata izchil bo'ladi, oxirgi commit'dan keyingi o'zgarishlar yo'qolishi mumkin"
      - "Journal'ga mazmuni yozilgan fayllargina qoladi, boshqa barcha eski fayllar esa o'chib ketadi"
    answer: 2
    explain: "Journaling fayl tizimi tuzilmasining (bitmap, inode, katalog) izchilligini kafolatlaydi. Hali commit qilinmagan o'zgarishlar (default `commit=5` soniya) yo'qoladi va fayl mazmuni uchun kafolat yo'q. Ilova yozuvlari orasidagi izchillik uchun `fsync` va `rename` kerak (keyingi dars). `fsck` faqat journal replay'dan keyin ham muammo qolsa kerak bo'ladi."
  - q: "Recovery vaqtida jurnalda descriptor va ma'lumot bloklari bor, lekin commit bloki yo'q. Recovery bu tranzaksiya bilan nima qiladi?"
    options:
      - "Tashlab yuboradi: commit'siz tranzaksiya tugamagan hisoblanadi va joyiga ko'chirilmaydi"
      - "Baribir qayta o'ynaydi: ma'lumot jurnalda turgani uning yaroqliligiga yetarli"
      - "Fayl tizimini read-only qilib ulaydi va administrator qo'lda `fsck` qilishini kutadi"
      - "Descriptor ko'rsatgan bloklarning birinchisini ko'chirib, qolganlarini tashlaydi"
    answer: 0
    explain: "Commit bloki tranzaksiya to'liq jurnalga tushganini bildiradi. Commit'siz qism qisman yozilgan bo'lishi mumkin va qayta o'ynalsa izchillikni buzadi, shuning uchun tashlanadi (hujjat: commit yo'q yoki checksum mos kelmasa, tranzaksiya replay vaqtida bekor qilinadi). Natijada amal 'umuman bo'lmagan' kabi ko'rinadi: atomiklik."
  - q: "`data=ordered` rejimida bir tranzaksiya uchun yozuvlar tartibi qaysi?"
    options:
      - "Avval metadata journal'ga va commit, keyin fayl ma'lumoti o'z asosiy joyiga"
      - "Avval commit bloki, keyin fayl ma'lumoti va metadata journal ichiga yoziladi"
      - "Ma'lumot va metadata birga journal'ga, commit'dan keyin ikkalasi asosiy joyga"
      - "Avval ma'lumot joyiga, so'ng metadata journal'ga, commit va checkpoint"
    answer: 3
    explain: "Ordered rejimida metadata yangi ma'lumot diskka tushgandan keyingina commit qilinadi: inode hech qachon hali yozilmagan blokka ko'rsatmaydi. Laboratoriya modelidagi yozuvlar ro'yxatida bu aniq ko'rinadi (`joyiga: data` birinchi, `journal: COMMIT` o'rtada). Metadata'ni ma'lumotdan oldin commit qilish writeback'da mumkin va 'nol bloklar' xavfini beradi. Ma'lumotni ham journal'ga yozish esa `data=journal` rejimi."
  - q: "`data=writeback` rejimida o'chishdan keyin fayl tizimi izchil (`fsck` toza), lekin yangi fayl o'qilganda nollar yoki eski axlat chiqadi. Sababi nima?"
    options:
      - "Journal o'chish paytida buzilgan va recovery eski mazmunli bloklarni tiklagan"
      - "Metadata commit bo'lgan, fayl ma'lumoti esa bloklarga hali yozilmagan edi"
      - "Fayl tizimida joy tugagan va kernel yangi fayl uchun blok ajrata olmagan edi"
      - "Replay commit qilingan tranzaksiyaning ma'lumot bloklarini nol bilan to'ldiradi"
    answer: 1
    explain: "Writeback metadata'ni jurnaldan tartibsiz ma'lumotga bog'laydi. Commit'dan keyin o'chish: inode bloka ko'rsatadi, lekin blokka hali yozilmagan. Bu xavfsizlik muammosi ham: blok oldingi egasining ma'lumotini saqlab turgan bo'lishi mumkin. Laboratoriyada shu holat `nollar` ustunida ko'rinadi, `fsck` esa hech narsa topmaydi."
  - q: "Nega jurnali bor fayl tizimida crash'dan keyin tiklash katta diskda ham sekundlar oladi, `fsck` bilan tiklash esa soatlar?"
    options:
      - "Recovery vaqti journal hajmiga bog'liq, `fsck` vaqti esa butun disk hajmiga mutanosib"
      - "Journal alohida tez xotirada turadi, `fsck` esa sekin disk sektorlarini o'qiydi"
      - "`fsck` bitta oqimda ishlaydi, recovery esa barcha diskni parallel ravishda tekshiradi"
      - "Recovery ham butun diskni o'qiydi, lekin checksum tufayli har blokni tez o'tadi"
    answer: 0
    explain: "Journal kichik, cheklangan joy (bu tasvirda 4 MiB): recovery uni boshdan oxirigacha o'qib, commit qilingan bloklarni joyiga yozadi. `fsck` esa izchillikni diskdagi hamma metadata'ni tekshirib topadi, shuning uchun terabaytli diskda soatlar ketadi. Journal 'qaysi joylarga tegilgan' degan savolga tayyor javob."
  - q: "jbd2 journal blokini `new os.Reader(bytes, 0, { little: true })` bilan o'qiganda `magic` `0xC03B3998` o'rniga `0x98393BC0` chiqdi. Nima uchun?"
    options:
      - "Disk buzilgan: jurnal blokidagi baytlar teskari tartibda saqlanib qolgan"
      - "`magic` faqat ext4 superblock'da bor, jurnal blokida bu o'rinda boshqa maydon"
      - "jbd2 maydonlari big-endian yozilgan: Reader'ni `little: true` bermasdan ochish kerak"
      - "`u32` ishorali son o'qiydi, shuning uchun katta qiymat baytlari almashib chiqadi"
    answer: 2
    explain: "Yadro hujjati: jbd2 maydonlari diskda big-endian, ext4 maydonlari esa little-endian. Bitta qurilmada ikkala tartib uchrashi shu yerdan. Diskda baytlar `c0 3b 39 98` tartibida turadi, big-endian o'qilsa `0xC03B3998`, little-endian o'qilsa `0x98393BC0`. Hamma jbd2 o'qishlarida `{ little: true }` ni olib tashlang."
task:
  title: "jbd2 jurnalini skanerlash"
  prompt: |
    `scan(journal)` funksiyasini yozing. `journal` - jurnal bloklari massivi (`Uint8Array[]`, 0-blok - journal superblock). Funksiya recovery kabi ishlaydi: jurnal boshidan boshlab tranzaksiyalarni topadi va ularning commit qilinganini aniqlaydi. **Jbd2 maydonlari big-endian.**

    - Superblock (`journal[0]`): `s_sequence` (`u32`, offset `0x18`) - birinchi kutilgan tranzaksiya raqami, `s_start` (`u32`, offset `0x1C`) - log boshlangan blok raqami.
    - Har blok 12 baytli sarlavha bilan boshlanadi: `h_magic` (`0xC03B3998`), `h_blocktype` (`1` descriptor, `2` commit), `h_sequence` (hammasi `u32`).
    - Descriptor bloki sarlavhadan keyin 16 baytli tag'lar massivi: `t_blocknr` (`u32`), `t_flags` (`u32`), `t_blocknr_high` (`u32`), `t_checksum` (`u32`). Agar `t_flags & 2` (same UUID) bo'lmasa, tag'dan keyin yana 16 bayt UUID turadi (o'tkazib yuboring). `t_flags & 8` oxirgi tag. Fayl tizimidagi blok raqami: `t_blocknr_high * 2^32 + t_blocknr`.
    - Descriptor'dan keyin shuncha ma'lumot bloki (har tag uchun bitta), undan keyingi blok commit bo'lishi kerak.
    - `s_start` dan boshlab, kutilgan raqam `s_sequence` bilan: blok `magic` ga ega bo'lmasa yoki sarlavhadagi `h_sequence` kutilgan raqamga teng bo'lmasa yoki tur descriptor bo'lmasa - skanerlash tugaydi. Tranzaksiya muvaffaqiyatli commit bloki (`magic`, tur `2`, shu raqam) bilan tugasa `committed: true`, aks holda `committed: false` va skanerlash to'xtaydi. Commit'dan keyin kutilgan raqam bittaga oshadi.
    - Natija: `{ seq, blocks, committed }[]`, `blocks` - tag'lardagi blok raqamlari, tartibida. Revoke bloklari (tur 5) va aylanma (wrap-around) bu mashqda yo'q.
  lang: ts
  starter: |
    type Txn = { seq: number; blocks: number[]; committed: boolean };
    const MAGIC = 0xc03b3998;

    function scan(journal: Uint8Array[]): Txn[] {
      const sb = new os.Reader(journal[0], 0x18);
      const firstSeq = sb.u32(), start = sb.u32();
      const out: Txn[] = [];
      // TODO: start dan boshlab descriptor -> data bloklari -> commit ketma-ketligini o'qing
      return out;
    }

    // darsdagi real tasvir: sb (blok 0), descriptor (blok 1), 6 ta data bloki, commit (blok 8), keyin bo'sh blok
    const mk = (h: string) => { const b = new Uint8Array(4096); b.set(os.hex(h)); return b; };
    const journal = [
      mk("c03b39980000000400000000000010000000040000000001000000020000000100000000000000000000001200000000e5528c7ddc0f43ad842abdfa3402f125"),
      mk("c03b39980000000100000002000000190000000000000000442416d90000000000000000000000000000000000000001000000020000000053c96f67000000290000000200000000d721dbb90000000a0000000200000000c6ea307c000000000000000200000000c3d7f862000000090000000a00000000d96e08ce"),
      ...Array.from({ length: 6 }, () => new Uint8Array(4096)),
      mk("c03b3998000000020000000200000000b0c7763d"),
      new Uint8Array(4096),
    ];
    console.log(JSON.stringify(scan(journal)));
  solution: |
    type Txn = { seq: number; blocks: number[]; committed: boolean };
    const MAGIC = 0xc03b3998;

    function scan(journal: Uint8Array[]): Txn[] {
      const sb = new os.Reader(journal[0], 0x18);
      const firstSeq = sb.u32(), start = sb.u32();
      const out: Txn[] = [];
      let pos = start, seq = firstSeq;
      while (pos < journal.length) {
        const h = new os.Reader(journal[pos], 0);
        if (h.u32() !== MAGIC || h.u32() !== 1 || h.u32() !== seq) break;
        const blocks: number[] = [];
        for (;;) {
          const blocknr = h.u32(), flags = h.u32(), high = h.u32();
          h.skip(4);
          if (!(flags & 2)) h.skip(16);
          blocks.push(high * 2 ** 32 + blocknr);
          if (flags & 8) break;
        }
        const next = pos + 1 + blocks.length;
        const c = next < journal.length ? new os.Reader(journal[next], 0) : null;
        const committed = c !== null && c.u32() === MAGIC && c.u32() === 2 && c.u32() === seq;
        out.push({ seq, blocks, committed });
        if (!committed) break;
        pos = next + 1;
        seq++;
      }
      return out;
    }

    // darsdagi real tasvir: sb (blok 0), descriptor (blok 1), 6 ta data bloki, commit (blok 8), keyin bo'sh blok
    const mk = (h: string) => { const b = new Uint8Array(4096); b.set(os.hex(h)); return b; };
    const journal = [
      mk("c03b39980000000400000000000010000000040000000001000000020000000100000000000000000000001200000000e5528c7ddc0f43ad842abdfa3402f125"),
      mk("c03b39980000000100000002000000190000000000000000442416d90000000000000000000000000000000000000001000000020000000053c96f67000000290000000200000000d721dbb90000000a0000000200000000c6ea307c000000000000000200000000c3d7f862000000090000000a00000000d96e08ce"),
      ...Array.from({ length: 6 }, () => new Uint8Array(4096)),
      mk("c03b3998000000020000000200000000b0c7763d"),
      new Uint8Array(4096),
    ];
    console.log(JSON.stringify(scan(journal)));
  solutionNotes: |
    - Reader'ni `{ little: true }`siz oching: jbd2 maydonlari big-endian. `0xC03B3998` ni little-endian o'qisangiz `0x98393BC0` chiqadi va hech bir blok `magic` ga mos kelmaydi.
    - Tag uzunligi o'zgaruvchan: 16 bayt, birinchi tag'da (yoki `same UUID` bayrog'i yo'q har tag'da) yana 16 bayt UUID. Bu yerda sarlavhadan keyingi offsetni qo'lda hisoblash o'rniga Reader'ni ketma-ket siljitish xatoni kamaytiradi.
    - Tag'lar soni data bloklar sonini beradi. Commit bloki descriptor'dan `1 + tag'lar soni` blok narida turadi.
    - `committed: false` bilan to'xtash recovery'ning aynan o'zi: tugallanmagan tranzaksiya (commit yo'q yoki raqami mos emas) qayta o'ynalmaydi va undan keyingisiga o'tilmaydi.
    - Raqam mosligi eski (aylanma ortida qolgan) tranzaksiyalarni to'g'ri tashlab yuboradi: eski blok `magic` ga ega bo'lishi mumkin, lekin raqami kutilganga teng emas.
  checklist:
    - "Reader big-endian (`little` berilmaydi) va `s_sequence`, `s_start` superblock'dan olinadi"
    - "Descriptor tag'lari o'qiladi: 16 bayt, `same UUID` bayrog'i yo'q bo'lsa +16 bayt, `0x8` oxirgi tag"
    - "Blok raqami `high * 2 ** 32 + low` bilan yig'iladi"
    - "Commit bloki descriptor'dan `1 + tag'lar soni` blok narida tekshiriladi (magic, tur 2, raqam)"
    - "Magic yoki raqam mos kelmasa skanerlash tugaydi, commit'siz tranzaksiya `committed: false` bilan qaytadi va keyingisi o'qilmaydi"
---

## Muammo

Backend serverda elektr uzilishi yoki kernel panic ro'y berdi. Qayta yuklanganda ikki xil natija bo'lishi mumkin: server bir necha sekundda ishga tushadi, yoki konsolda `fsck` bir necha soat 8 TB diskni tekshiradi. Birinchi holda yo'qolgan narsa bor, ikkinchisida hammasi to'xtab turibdi. Boshqa savollar: nega ba'zan o'chishdan keyin faylning o'lchami to'g'ri, lekin ichi nollardan iborat? Nega `df` 100 GB band deydi, `du` esa 60 GB topadi? Nega yangi fayl "bor" ko'rinadi, lekin ochilmaydi?

Hammasi bitta sababga borib taqaladi: **bitta mantiqiy amal diskda bir nechta alohida blok yozuviga aylanadi, o'chish esa ularning orasida kelishi mumkin**. Bu darsda muammoning o'zini, uni hal qilishning ikki yo'lini (`fsck` va journal) va ext4 haqiqatan nimani kafolatlashini, hamda nimani kafolatlamasligini ko'ramiz.

## Asosiy g'oya

### Bitta amal, ko'p blok

Yangi fayl yaratib, unga ma'lumot yozish ext4'da (67-darsdagi tuzilmaga ko'ra) kamida quyidagilarni o'zgartiradi:

1. **inode bitmap**: yangi inode band deb belgilanadi;
2. **inode jadvali**: inode'ning o'zi yoziladi (o'lcham, `i_block`);
3. **block bitmap**: ma'lumot uchun blok band deb belgilanadi;
4. **ma'lumot bloki**: fayl mazmuni;
5. **katalog bloki**: yangi nom va inode raqami;
6. **group descriptor va superblock**: bo'sh bloklar va inode'lar soni.

Disk esa bitta sektorni atomik yozadi, bir nechta blokni emas, va yozuv tartibini ham kafolatlamaydi: kesh va qurilma ichidagi navbat so'rovlarni qayta tartiblashi mumkin. O'chish shu oltita yozuvning o'rtasida kelsa, diskda "yarim" holat qoladi:

- bitmap band deydi, lekin inode yozilmagan: **orphan** yoki blok chiqib ketgan (**leak**);
- katalog yozuvi bor, lekin inode hali bo'sh: nom mavjud bo'lmagan faylga ko'rsatadi;
- inode blokka ko'rsatadi, lekin blok bitmap'da bo'sh: keyingi fayl o'sha blokni olib, ikki fayl bitta blokni ulashadi.

Bunga **crash consistency** muammosi deyiladi.

### Birinchi yechim: fsck

Eng sodda yondashuv: yozuvlarni tartibsiz qoldirib, qayta yuklashda hamma narsani tekshirish. `fsck` diskdagi barcha inode'larni, bitmap'larni va kataloglarni o'qib, ularning bir-biriga mos ekanini tekshiradi va nomuvofiqlikni tuzatadi (yo'qolgan inode'larni `lost+found` ga qo'yadi). Ikki kamchiligi bor. Birinchisi, **vaqti**: u butun metadata'ni o'qiydi, shuning uchun terabaytli diskda soatlar ketadi. Ikkinchisi, **to'liq emasligi**: `fsck` strukturani izchil qiladi, lekin faylning mazmuni to'g'riligini bilmaydi (nol bloklar izchil metadata bilan yashashi mumkin).

### Ikkinchi yechim: journal (write-ahead log)

Ma'lumotlar bazalaridan olingan g'oya: o'zgarishni avval **jurnalga** yozing, "tayyor" deb belgilang, keyin asl joyiga ko'chiring. O'chish yuz berganda jurnalga qarab qaror qilinadi, butun diskni skanerlash kerak emas. Jarayon:

```mermaid
sequenceDiagram
    participant A as dastur
    participant R as RAM: ochiq tranzaksiya
    participant J as journal (diskda)
    participant H as asosiy joylar (inode jadvali, bitmap, katalog)
    A->>R: create, write (faqat RAM'da)
    Note over R: commit vaqti keldi (5 s) yoki fsync
    R->>H: ordered: yangi fayl ma'lumoti
    R->>J: descriptor + o'zgargan metadata bloklari
    R->>J: COMMIT yozuvi (flush bilan)
    J->>H: checkpoint: bloklarni asosiy joyiga yozish
    Note over J: checkpoint tugagach jurnal joyi bo'shatiladi
```

O'chish qayerga to'g'ri kelishiga qarab:

- **COMMIT dan oldin**: jurnaldagi tranzaksiya to'liq emas. Qayta yuklashda u tashlanadi, asosiy joylar eski holatda. Amal "umuman bo'lmagan".
- **COMMIT dan keyin**, checkpoint tugamagan: tranzaksiya to'liq jurnalda. Qayta yuklashda bloklar asosiy joyiga qayta yoziladi (replay). Amal "to'liq bo'lgan".

Oraliq holat yo'q: bu **atomiklik**. Recovery vaqti jurnal o'lchamiga bog'liq (bu darsdagi tasvirda 4 MiB), disk hajmiga emas.

## Chuqurroq: rejimlar va jbd2 tuzilishi

### Nimani jurnalga yozish: uch rejim

Hamma narsani jurnalga yozish (ma'lumotni ham) hamma yozuvni ikki marta yozishga aylantirardi. Ext4 uch tanlov beradi (`mount -o data=...`, hujjat: `admin-guide/ext4`):

| Rejim | Jurnalga | Tartib | Kafolat va xavf |
|---|---|---|---|
| `writeback` | faqat metadata | ma'lumot commit'dan oldin ham, keyin ham yozilishi mumkin | struktura izchil, lekin o'chishdan keyin fayl noto'g'ri (nol yoki eski) ma'lumot ko'rsatishi mumkin |
| `ordered` (default) | faqat metadata | yangi ma'lumot avval asosiy joyiga, keyin metadata commit | inode hech qachon hali yozilmagan blokka ko'rsatmaydi. Joyida qayta yozilgan ma'lumotlar torn bo'lishi mumkin |
| `journal` | metadata va ma'lumot | hammasi jurnalga, keyin joyiga | eng xavfsiz va eng sekin; hujjatga ko'ra deprecated, qo'llab-quvvatlash 2028-yil yanvarda olib tashlanishi rejalashtirilgan |

Ordered'ning g'oyasi oddiy: ma'lumotni commit'dan **oldin** yozib, metadata'ni undan keyin commit qilsak, jurnal hech qachon "hali yozilmagan blok" ga havola saqlamaydi. Ma'lumot jurnalga tushmaydi, shuning uchun narx past.

### Tartib va disk keshi

Jurnal ishlashi uchun "ma'lumot yozildi, keyin commit" tartibi diskda ham saqlanishi kerak. Disk o'z keshida yozuvlarni qayta tartiblasa, commit bloki ma'lumotdan oldin platgaga tushishi mumkin. Shu sababli jbd2 commit oldidan va keyin keshni diskka **flush** qilishni so'raydi (barrier). Ext4'da bu default yoqilgan (`barrier=1`; `/proc/fs/ext4/<qurilma>/options` da `barrier`). Barrier'ni o'chirish (`nobarrier`) faqat batareyali keshli kontrollerda xavfsiz.

### Commit vaqti

Tranzaksiya doim ochiq: yangi o'zgarishlar unga qo'shiladi. `commit=nrsec` (default 5 soniya) uning maksimal "yoshi". Demak, o'chishda eng ko'pi 5 soniyalik metadata o'zgarishlari yo'qoladi (fayl tizimi shikastlanmaydi). `fsync` bu kutishni o'tkazib, tranzaksiyani darhol commit qiladi (69-dars). Boshqa tomondan, kechiktirilgan allokatsiya (delalloc) tufayli eski ma'lumotlar ham yo'qolishi mumkin: ularning diskka yozilishi `dirty_expire_centisecs` dan keyin boshlanadi.

### jbd2 jurnalining tuzilishi

Jurnal ext4'da inode 8 bilan tavsiflangan oddiy (yashirin) fayl. Ichida ketma-ket: journal superblock va tranzaksiyalar. Har tranzaksiya **descriptor bloki** (qaysi fayl tizimi bloklari jurnalga yozilgani: tag'lar ro'yxati), shuncha **ma'lumot bloki** va **commit bloki** dan iborat. Har blok 12 baytli sarlavha bilan boshlanadi: `magic 0xC03B3998`, tur (1 descriptor, 2 commit, 4 superblock v2, 5 revoke) va tranzaksiya raqami (sequence). Bitta muhim farq: **jbd2 maydonlari big-endian**, ext4'ning o'zi esa little-endian. Shuning uchun jurnalni o'qiganda `os.Reader` ni `{ little: true }` siz oching.

Commit bloki checksum bilan himoyalangan (bu tasvirda `journal_checksum_v3`, CRC32C): commit yo'q yoki checksum mos kelmasa, tranzaksiya tashlanadi. **Revoke** bloklari recovery'ni tezlashtiradi: keyinroq o'zgarishi aniq bo'lgan bloklarni qayta o'ynashni o'tkazib yuboradi.

### Journal nimani kafolatlamaydi

Pillai va hammualliflarning tadqiqoti (ALICE, maqola sarlavhasi: "All File Systems Are Not Created Equal") fayl tizimlarining crash'dagi kafolatlari bir xil emasligiga qaratilgan: ilovalar fayl tizimidan ma'lum xatti-harakatni (masalan, yozuvlar tartibi yoki atomikligini) kutadi, bu kutish esa har tizimda bajarilmaydi va crash'da ma'lumot yo'qotiladi. Journaling **fayl tizimi tuzilmasini** himoya qiladi, ilova ma'lumotining mazmunini emas: fayl tizimi izchil, lekin ilovaning ikki faylida mos kelmaydigan holat qolishi mumkin. Buning yechimi ilovaning o'zida: `fsync` va `rename` bilan atomik yozish (69-dars).

## Misol: crash'ni tajriba qilish

### Laboratoriya: har yozuvdan keyin o'chirish

`FileSystem` modeli blok yozuvlarini ro'yxat qiladi va `crash({ afterWrites: k })` "o'chish"ni aynan `k`-yozuvdan keyin ro'y berdirishi mumkin (RAM yo'qoladi, journal replay qilinadi, keyin `fsck` bilan tekshiramiz). Sinov: mavjud katalogda yangi fayl yaratish, har rejimda va har mumkin bo'lgan `k` da. Natija to'rt turdan biri:

- `buzilgan`: `fsck` muammo topdi (orphan, leak, noto'g'ri havola);
- `yo'q`: fayl umuman yo'q, tuzilma izchil (amal "bo'lmagan");
- `to'liq`: fayl bor va mazmuni to'g'ri;
- `nollar`: fayl bor, tuzilma izchil, lekin mazmuni nol baytlar.

```os run
type Mode = "none" | "ordered" | "writeback" | "data";
const content = "salom dunyo";
const setup = (mode: Mode) => {
  const fs = new os.fs.FileSystem({ journal: mode });
  fs.mkdir("/d");
  fs.sync();
  fs.writeFile("/d/new.txt", content);
  return fs;
};
function outcome(mode: Mode, k: number) {
  const fs = setup(mode);
  fs.crash({ afterWrites: k });
  if (fs.fsck().length) return "buzilgan";
  try {
    const got = fs.readFile("/d/new.txt");
    return got === content ? "to'liq" : /^\0+$/.test(got) ? "nollar" : "boshqa";
  } catch {
    return "yo'q";
  }
}
const rows = [];
for (const mode of ["none", "writeback", "ordered", "data"] as const) {
  const n = setup(mode).sync().length;
  const c: Record<string, number> = { "yo'q": 0, "to'liq": 0, nollar: 0, buzilgan: 0 };
  for (let k = 0; k <= n; k++) c[outcome(mode, k)]++;
  rows.push({ rejim: mode === "none" ? "journal yo'q" : mode, yozuvlar: n, "yo'q": c["yo'q"], "to'liq": c["to'liq"], nollar: c.nollar, buzilgan: c.buzilgan });
}
os.table(rows);
```

```text
 rejim        | yozuvlar | yo'q | to'liq | nollar | buzilgan
--------------+----------+------+--------+--------+----------
 journal yo'q | 6        | 1    | 1      | 1      | 4
 writeback    | 12       | 6    | 1      | 6      | 0
 ordered      | 12       | 7    | 6      | 0      | 0
 data         | 13       | 7    | 7      | 0      | 0
```

Jadval har rejimda qancha o'chish nuqtasi qaysi natijani berganini sanaydi. **Journal yo'q** qatorida `buzilgan` natijalar bor: yozuvlar orasida o'chish bitmap va inode'ni bir-biriga mos qo'ymaydi. **Writeback** da `buzilgan` yo'q (tuzilma jurnal tufayli izchil), lekin `nollar` ustuni noldan katta: metadata commit bo'ldi, ma'lumot hali yozilmagan. **Ordered** va **data** da faqat `yo'q` yoki `to'liq`: o'chish nuqtasi qayerga tushmasin, fayl yo butunlay yo'q, yo butunlay to'g'ri. Bu yerda ham ordered qimmat emas: ma'lumot jurnalga tushmaydi, faqat tartib o'zgaradi.

### Laboratoriya: ordered tranzaksiya ichida

Ordered rejimida bitta tranzaksiyaning yozuv tartibi va uning ichida ikki xil o'chish: commit'dan bir yozuv oldin va commit yozuvidan keyin:

```os run
const mk = () => {
  const fs = new os.fs.FileSystem({ journal: "ordered" });
  fs.mkdir("/d");
  fs.sync();
  fs.writeFile("/d/new.txt", "salom dunyo");
  return fs;
};
const plan = mk().sync();
plan.forEach((w, i) => console.log(String(i + 1).padStart(2), w));
for (const k of [6, 7]) {
  const fs = mk();
  const r = fs.crash({ afterWrites: k });
  let state: string;
  try { state = JSON.stringify(fs.readFile("/d/new.txt")); } catch (e: any) { state = e.code; }
  console.log(`o'chish ${k}-yozuvdan keyin: replay=${r.replayed} tashlandi=${r.discarded} fayl=${state} fsck=${fs.fsck().length === 0 ? "toza" : "muammo"}`);
}
```

```text
 1 joyiga: data:2
 2 journal: ibitmap
 3 journal: inode:4
 4 journal: data:1
 5 journal: inode:3
 6 journal: bbitmap
 7 journal: COMMIT
 8 joyiga: ibitmap
 9 joyiga: inode:4
10 joyiga: data:1
11 joyiga: inode:3
12 joyiga: bbitmap
o'chish 6-yozuvdan keyin: replay=0 tashlandi=5 fayl=ENOENT fsck=toza
o'chish 7-yozuvdan keyin: replay=5 tashlandi=0 fayl="salom dunyo" fsck=toza
```

Birinchi yozuv `joyiga: data:2`: fayl ma'lumoti avval o'z joyiga yoziladi. Keyin 5 ta `journal:` yozuvi (bitmap'lar, inode'lar, katalog bloki) va `journal: COMMIT`. Undan keyin 5 ta `joyiga:`: checkpoint. 6-yozuvdan keyin o'chish: commit yozuvi hali yo'q, jurnaldagi 5 blok **tashlandi**, katalogda yangi fayl yo'q, tuzilma toza. 7-yozuvdan keyin (commit yozilgan): 5 blok **replay** qilindi, fayl ma'lumoti bilan birga mavjud. Orasida holat yo'q.

### Real tizimda: o'chgan ext4 tasvirini qayta ishga tushirish

Elektr o'chishini shu mashinada aniq takrorlash mumkin: ulangan fayl tizimi tasvirining nusxasini **ulangan holatda** olish. Nusxada `needs_recovery` bayrog'i turadi va jurnalda hali joyiga ko'chirilmagan tranzaksiya qoladi, aynan crash'dan keyingi disk kabi. Tajriba: 64 MiB tasvir, `a.txt` yoziladi va `fsync` bilan commit qilinadi (fayl va katalog), shu paytda nusxa olinadi, keyin `b.txt` yoziladi (`fsync`siz).

```bash
truncate -s 64M /tmp/l68/j.img && mkfs.ext4 -q -F /tmp/l68/j.img
mount -o loop /tmp/l68/j.img /tmp/l68mnt
python3 -c "import os; os.chdir('/tmp/l68mnt'); f = open('a.txt', 'w'); f.write('fsync bilan yozilgan\n'); f.flush(); os.fsync(f.fileno()); d = os.open('.', os.O_RDONLY); os.fsync(d)"
cp --sparse=always /tmp/l68/j.img /tmp/l68/snap.img      # "elektr o'chdi"
echo "fsync yo'q" > /tmp/l68mnt/b.txt
umount /tmp/l68mnt
dumpe2fs -h /tmp/l68/snap.img | grep -E "features|state|Journal (inode|features|sequence|start)"
debugfs -R "logdump -a" /tmp/l68/snap.img
debugfs -R "stat a.txt" /tmp/l68/snap.img
```

```text
Filesystem features:      has_journal ext_attr resize_inode dir_index filetype needs_recovery extent 64bit flex_bg sparse_super large_file huge_file dir_nlink extra_isize metadata_csum
Filesystem state:         clean
Journal inode:            8
Journal features:         journal_64bit journal_checksum_v3
Journal sequence:         0x00000002
Journal start:            1
debugfs 1.47.0 (5-Feb-2023)
Journal starts at block 1, transaction 2
Found expected sequence 2, type 1 (descriptor block) at block 1
Dumping descriptor block, sequence 2, at block 1:
  FS block 25 logged at journal block 2 (flags 0x0)
  FS block 1 logged at journal block 3 (flags 0x2)
  FS block 41 logged at journal block 4 (flags 0x2)
  FS block 10 logged at journal block 5 (flags 0x2)
  FS block 0 logged at journal block 6 (flags 0x2)
  FS block 9 logged at journal block 7 (flags 0xa)
Found expected sequence 2, type 2 (commit block) at block 8
No magic number at block 9: end of journal.
debugfs 1.47.0 (5-Feb-2023)
a.txt: File not found by ext2_lookup 
```

`needs_recovery` bayrog'i yoqilgan, `Filesystem state: clean` esa chalg'itadi: nusxada ham `clean` turibdi, recovery kerakligini `needs_recovery` va jurnalning o'zi bildiradi. `Journal start: 1`: log 1-blokdan boshlanadi. Bitta tranzaksiya (sequence 2): descriptor 1-blokda, 6 ta ma'lumot bloki (2-7), commit 8-blokda, 9-blokda `magic` yo'q: jurnal oxiri. Descriptor ro'yxatidagi fayl tizimi bloklari: 0 (superblock), 1 (group descriptor), 9 (block bitmap), 10 (ildiz katalog bloki, yangi nom), 25 (inode bitmap), 41 (inode jadvalining birinchi bloki, `a.txt` ning inode'i). Aynan oldingi bo'limdagi yangi fayl yaratish ro'yxati. Fayl ma'lumoti bloki ro'yxatda **yo'q**: ordered rejimida ma'lumot jurnalga tushmaydi, u 2065-blokda joyida yozilgan. Tasvirda `a.txt` hali ko'rinmaydi: katalog bloki (10) eski, yangi nom faqat jurnalda. Endi shu nusxani ulaymiz:

```bash
mount -o loop /tmp/l68/snap.img /tmp/l68mnt
ls /tmp/l68mnt; cat /tmp/l68mnt/a.txt
umount /tmp/l68mnt
dmesg | tail -4
dumpe2fs -h /tmp/l68/snap.img | grep -E "features|state|Journal (sequence|start)"
```

```text
a.txt
lost+found
fsync bilan yozilgan
[ 3800.083663] loop0: detected capacity change from 0 to 131072
[ 3800.085882] EXT4-fs (loop0): recovery complete
[ 3800.085965] EXT4-fs (loop0): mounted filesystem e5528c7d-dc0f-43ad-842a-bdfa3402f125 r/w with ordered data mode. Quota mode: none.
[ 3800.098229] EXT4-fs (loop0): unmounting filesystem e5528c7d-dc0f-43ad-842a-bdfa3402f125.
Filesystem features:      has_journal ext_attr resize_inode dir_index filetype extent 64bit flex_bg sparse_super large_file huge_file dir_nlink extra_isize metadata_csum
Filesystem state:         clean
Journal features:         journal_64bit journal_checksum_v3
Journal sequence:         0x00000006
Journal start:            0
```

Yadro `recovery complete` yozdi: tranzaksiya 2 jurnaldan asosiy joylarga ko'chirildi. `a.txt` mavjud va mazmuni to'g'ri. `b.txt` yo'q: u nusxadan keyin yozilgan va hech qachon commit qilinmagan edi, "oxirgi 5 soniya" shunday yo'qoladi. Recovery'dan keyin `needs_recovery` yo'q, `Journal start: 0` (hujjat ogohlantiradi: bu maydon o'zi jurnal toza ekanini isbotlamaydi, shuning uchun `needs_recovery` ga ham qarang), `Journal sequence` 2 dan 6 ga o'sdi (mount va umount ham tranzaksiya yozadi). Tashqaridan hech narsa yaratilmadi: `fsck` kerak bo'lmadi.

### Laboratoriya: jurnal baytlari big-endian

Shu nusxadagi jurnal bloklari: journal inode 8 ning extent'lari `(0-9):15-24` bo'lgani uchun jurnal bloki 0 = fayl tizimi bloki 15, 1 = 16, 8 = 23 (`debugfs -R "stat <8>"`). Har birining boshi (`dd if=snap0.img bs=4096 skip=15 count=1 | xxd -l 128 -p`) `os.Reader` bilan, **big-endian**:

```os run
// jurnal bloki 0 (superblock), 1 (descriptor), 8 (commit): har birining birinchi 128 bayti
const sbBytes = os.hex("c03b39980000000400000000000010000000040000000001000000020000000100000000000000000000001200000000e5528c7ddc0f43ad842abdfa3402f12500000001");
const descBytes = os.hex("c03b39980000000100000002000000190000000000000000442416d90000000000000000000000000000000000000001000000020000000053c96f67000000290000000200000000d721dbb90000000a0000000200000000c6ea307c000000000000000200000000c3d7f862000000090000000a00000000d96e08ce00000000");
const commitBytes = os.hex("c03b3998000000020000000200000000b0c7763d00000000000000000000000000000000000000000000000000000000000000006b21838c3749c4b6");
const hdr = (r: InstanceType<typeof os.Reader>) => ({ magic: "0x" + r.u32().toString(16), type: r.u32(), seq: r.u32() });
const s = new os.Reader(sbBytes, 0);
console.log("superblock:", hdr(s));
const sb = { blockSize: s.u32(), maxLen: s.u32(), first: s.u32(), sequence: s.u32(), start: s.u32(), errno: s.u32(), compat: s.u32(), incompat: "0x" + s.u32().toString(16), ro: s.u32() };
console.log(sb);
console.log("little-endian o'qilsa magic:", "0x" + new os.Reader(sbBytes, 0, { little: true }).u32().toString(16));
const d = new os.Reader(descBytes, 0);
console.log("descriptor:", hdr(d));
const tags = [];
for (let i = 0; ; i++) {
  const blocknr = d.u32(), flags = d.u32(), high = d.u32(), csum = d.u32();
  if (!(flags & 2)) d.skip(16);              // same-UUID bayrog'i yo'q bo'lsa UUID tag'dan keyin turadi
  tags.push({ tag: i, fsBlock: high * 2 ** 32 + blocknr, flags: "0x" + flags.toString(16), last: !!(flags & 8) });
  if (flags & 8) break;
}
os.table(tags);
const c = new os.Reader(commitBytes, 0);
console.log("commit:", hdr(c));
c.skip(0x30 - 12);
const sec = c.u32() * 2 ** 32 + c.u32();
console.log("commit vaqti:", new Date(sec * 1000).toISOString());
```

```text
superblock: {
  "magic": "0xc03b3998",
  "type": 4,
  "seq": 0
}
{
  "blockSize": 4096,
  "maxLen": 1024,
  "first": 1,
  "sequence": 2,
  "start": 1,
  "errno": 0,
  "compat": 0,
  "incompat": "0x12",
  "ro": 0
}
little-endian o'qilsa magic: 0x98393bc0
descriptor: {
  "magic": "0xc03b3998",
  "type": 1,
  "seq": 2
}
 tag | fsBlock | flags | last
-----+---------+-------+-------
 0   | 25      | 0x0   | false
 1   | 1       | 0x2   | false
 2   | 41      | 0x2   | false
 3   | 10      | 0x2   | false
 4   | 0       | 0x2   | false
 5   | 9       | 0xa   | true
commit: {
  "magic": "0xc03b3998",
  "type": 2,
  "seq": 2
}
commit vaqti: 2026-12-15T18:14:36.000Z
```

Journal superblock: `magic 0xc03b3998`, tur `4` (superblock v2), blok o'lchami 4096, jurnal 1024 blok (4 MiB), log 1-blokdan boshlanadi, birinchi kutilgan tranzaksiya raqami 2, `incompat 0x12` = `64BIT` (2) + `CSUM_V3` (0x10), ya'ni `dumpe2fs` ko'rsatgan `journal_64bit journal_checksum_v3` ning bayt shakli. `start 1` va `sequence 2` `Journal start: 1` va `Journal sequence: 0x2` bilan mos. Little-endian o'qilsa magic `0xc03b3998` emas, `0x98393bc0`: bayt tartibi xatosining belgisi. Descriptor tag'lari: 6 ta, bloklar `25, 1, 41, 10, 0, 9`, aynan `logdump` ro'yxati. Faqat birinchi tag'da `0x2` bayrog'i yo'q va undan keyin 16 bayt UUID turadi (jurnal ichki bo'lgani uchun nollar), qolgan 5 tasi `same UUID`, oxirgisi `0x8` (oxirgi tag) bilan `0xa`. Commit bloki 2-turdagi sarlavha, vaqti `h_commit_sec` (offset `0x30`): sana mashinaning o'sha paytdagi soatiga mos.

### Mashq: jbd2 jurnalini skanerlash

Yuqoridagi tahlilni umumiy `scan` funksiyasiga aylantiring: superblock'dan `s_start` va `s_sequence`, har tranzaksiya uchun descriptor, ma'lumot bloklari va commit. Commit'siz tranzaksiya qayta o'ynalmaydi va skanerlash shu yerda tugaydi. Starter hech narsani o'qimaydi:

```os run
type Txn = { seq: number; blocks: number[]; committed: boolean };
const MAGIC = 0xc03b3998;

function scan(journal: Uint8Array[]): Txn[] {
  const sb = new os.Reader(journal[0], 0x18);
  const firstSeq = sb.u32(), start = sb.u32();
  const out: Txn[] = [];
  // TODO: start dan boshlab descriptor -> data bloklari -> commit ketma-ketligini o'qing
  return out;
}

// darsdagi real tasvir: sb (blok 0), descriptor (blok 1), 6 ta data bloki, commit (blok 8), keyin bo'sh blok
const mk = (h: string) => { const b = new Uint8Array(4096); b.set(os.hex(h)); return b; };
const journal = [
  mk("c03b39980000000400000000000010000000040000000001000000020000000100000000000000000000001200000000e5528c7ddc0f43ad842abdfa3402f125"),
  mk("c03b39980000000100000002000000190000000000000000442416d90000000000000000000000000000000000000001000000020000000053c96f67000000290000000200000000d721dbb90000000a0000000200000000c6ea307c000000000000000200000000c3d7f862000000090000000a00000000d96e08ce"),
  ...Array.from({ length: 6 }, () => new Uint8Array(4096)),
  mk("c03b3998000000020000000200000000b0c7763d"),
  new Uint8Array(4096),
];
console.log(JSON.stringify(scan(journal)));
```

```os test
const MG = 0xc03b3998;
const blk = (build: (w: any) => void) => { const w = new os.Writer(); build(w); const b = new Uint8Array(4096); b.set(w.toBytes()); return b; };
const sbk = (start: number, seq: number) => blk((w) => w.u32(MG).u32(4).u32(0).u32(4096).u32(64).u32(1).u32(seq).u32(start));
const desc = (seq: number, fsBlocks: number[], uuidOnFirst = true) =>
  blk((w) => {
    w.u32(MG).u32(1).u32(seq);
    fsBlocks.forEach((b, i) => {
      const same = !(i === 0 && uuidOnFirst), last = i === fsBlocks.length - 1;
      w.u32(b % 2 ** 32).u32((same ? 2 : 0) | (last ? 8 : 0)).u32(Math.floor(b / 2 ** 32)).u32(0);
      if (!same) w.zeros(16);
    });
  });
const commit = (seq: number) => blk((w) => w.u32(MG).u32(2).u32(seq));
const data = () => new Uint8Array(4096).fill(0xaa);
const empty = () => new Uint8Array(4096);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
check("bitta commit qilingan tranzaksiya: raqam va bloklar tartibi", () =>
  same(scan([sbk(1, 2), desc(2, [25, 1, 41]), data(), data(), data(), commit(2), empty()]), [{ seq: 2, blocks: [25, 1, 41], committed: true }]));
check("ketma-ket ikki tranzaksiya: raqam bittaga oshadi", () =>
  same(scan([sbk(1, 7), desc(7, [10]), data(), commit(7), desc(8, [20, 30]), data(), data(), commit(8), empty()]),
    [{ seq: 7, blocks: [10], committed: true }, { seq: 8, blocks: [20, 30], committed: true }]));
check("commit'siz oxirgi tranzaksiya committed: false bilan qaytadi va undan keyingisi o'qilmaydi", () =>
  same(scan([sbk(1, 2), desc(2, [5]), data(), commit(2), desc(3, [6, 7]), data(), data(), empty(), desc(4, [9])]),
    [{ seq: 2, blocks: [5], committed: true }, { seq: 3, blocks: [6, 7], committed: false }]));
check("same-UUID bayrog'i yo'q tag'dan keyin 16 bayt UUID o'tkazib yuboriladi; blok raqami 48 bit", () => {
  const big = 2 ** 33 + 77;
  return same(scan([sbk(1, 1), desc(1, [big, 3, 4], true), data(), data(), data(), commit(1)]), [{ seq: 1, blocks: [big, 3, 4], committed: true }]);
});
check("log s_start dan boshlanadi (oldingi bloklar tashlanadi)", () =>
  same(scan([sbk(3, 5), desc(1, [99]), data(), desc(5, [8]), data(), commit(5)]), [{ seq: 5, blocks: [8], committed: true }]));
check("kutilgan raqamga teng bo'lmagan (eski) blok skanerlashni tugatadi", () =>
  same(scan([sbk(1, 2), desc(2, [4]), data(), commit(2), desc(1, [9]), data(), commit(1)]), [{ seq: 2, blocks: [4], committed: true }]));
```

Testlar `os.Writer` (big-endian) bilan sintetik jurnallar yig'adi: bitta va ikkita tranzaksiya, commit'siz oxirgi tranzaksiya, UUID va 48 bitli blok raqami, `s_start` ning ahamiyati va eski (raqami mos emas) tranzaksiyani ushlab turish. Starter bo'sh ro'yxat qaytaradi, shuning uchun hamma test yiqiladi.

## Qachon qo'llamaslik kerak

Journal ma'lumot **xavfsizligi** emas, tuzilma **izchilligi** uchun. "Ext4 jurnalli, demak yozgan ma'lumotim saqlanadi" degan tasavvur xato: yozuv `write()` dan qaytganda faqat sahifa keshida. Diskka tushishi uchun `fsync` kerak va ilovaning ikki fayl yozuvi orasida izchillik jurnal tomonidan hal qilinmaydi. Ma'lumotlar bazasi o'z WAL'ini yuritadi (Postgres, SQLite) aynan shu sababli, fayl tizimi jurnaliga tayanmaydi.

`data=writeback` ni ishonchli ma'lumot uchun ishlatmang: ma'lumotlar bazasi va umuman har qanday muhim fayl uchun u nollar yoki eski axlat bilan "izchil" fayllarni berishi mumkin. `data=journal` esa hujjatga ko'ra deprecated: delayed allocation va `O_DIRECT` ni o'chiradi va qo'llab-quvvatlash olib tashlanishi rejalashtirilgan, yangi tizimda tanlamang. `nobarrier` batareyali keshli kontrollersiz xavfli: jurnaldagi tartib kafolati yo'qoladi va "izchil" fayl tizimi buzilishi mumkin. `norecovery` (yoki `noload`) bilan o'chgan fayl tizimini jurnal replay'siz ulash buzilgan holatni ko'rsatadi: faqat tahlil uchun, yozish uchun emas.

Hamma disk jurnalga muhtoj emas: vaqtinchalik, qayta qurish mumkin bo'lgan disklarda (CI keshi, qayta yaratiladigan node) `mkfs.ext4 -O ^has_journal` jurnalni o'chiradi (`dumpe2fs` da `has_journal` yo'qligi tekshirildi). Bunda crash'dan keyin `fsck` majburiy va uzoq. Va nihoyat, journal fayl tizimi **ostidagi** qatlam buzilishini (disk nosozligi, noto'g'ri yozuv, RAM xatosi) tuzatmaydi: `e2fsck` va zaxira nusxa baribir kerak.

## Production'da

- **Holatni ko'rish**: `dumpe2fs -h /dev/X | grep -E "features|state|Journal"`. `needs_recovery` ulanmagan fayl tizimida crash belgisi. `mount | grep ext4` va `cat /proc/fs/ext4/<qurilma>/options` joriy `data=`, `commit=`, `barrier`, `errors=` ni ko'rsatadi (shu mashinada: `data=ordered`, `commit=5`, `barrier`, `errors=continue`).
- **Jurnal faolligi**: `cat /proc/fs/jbd2/<qurilma>-8/info` tranzaksiyalar soni va o'lchamini beradi (yangi ulangan tasvirda `0 transactions (0 requested), each up to 341 blocks`). Tranzaksiyalar soni yuqori va `iostat` da `await` katta bo'lsa, `fsync`'lar jurnalga to'planib qolgan bo'lishi mumkin.
- **Crash'dan keyin**: `dmesg | grep -i "EXT4-fs"` da `recovery complete` yoki `orphan` yozuvlari. Ulanmagan fayl tizimida `e2fsck -n /dev/X` hech narsani o'zgartirmasdan tekshiradi. Asosiy superblock buzilganda zaxirasi `e2fsck -b <blok>`.
- **Jurnal bilan ishlaganda ehtiyotkorlik**: ulangan fayl tizimida `debugfs -w` va `e2fsck -f` ishlatmang. `debugfs -R "logdump"` faqat o'qiydi, lekin ulangan tizimda natija o'zgarib turadi: tahlil uchun nusxa (yuqoridagidek) oling.
- **Qaysi rejim**: default `ordered` ko'pchilik uchun to'g'ri. `commit=` ni oshirish tezlikni oshiradi, lekin o'chishda yo'qoladigan oyna kattalashadi. Bulutda disk keshi va "write-through/write-back" sozlamalarini provayderdan aniqlang: barrier ishlashi uchun qurilma flush'ni haqiqatan bajarishi kerak.
- **Ma'lumotlar bazasi**: DB'ning o'z fsync siyosatini (`fsync`, `synchronous_commit`, `innodb_flush_log_at_trx_commit`) fayl tizimi rejimidan alohida tekshiring; fayl tizimi jurnali DB tranzaksiyasini kafolatlamaydi.

## Xulosa

- Bitta fayl amali bir nechta blok yozuvidir (bitmap, inode, katalog, ma'lumot), o'chish ular orasida kelsa disk izchil emas qoladi: bu crash consistency muammosi. `fsck` hammasini skanerlab tuzatadi va disk hajmiga mutanosib vaqt oladi.
- Journal (write-ahead log) o'zgarishni avval jurnalga yozadi, `COMMIT` bilan tugatadi, keyin asosiy joyiga ko'chiradi (checkpoint). O'chishdan keyin commit qilingan tranzaksiya replay qilinadi, commit'siz qismi tashlanadi: atomiklik, recovery vaqti disk hajmiga emas jurnalga bog'liq.
- Ext4 rejimlari: `writeback` (faqat metadata, tartib yo'q: nol yoki eski ma'lumot xavfi), `ordered` (default: ma'lumot avval, keyin metadata commit), `journal` (hammasi jurnalga, sekin, deprecated). Laboratoriyada `buzilgan`, `nollar`, `yo'q` va `to'liq` natijalari rejimga qarab farq qiladi.
- Jurnal tartibi uchun disk keshi flush (barrier) shart; tranzaksiya default 5 soniyada commit bo'ladi, shuning uchun oxirgi soniyalarning o'zgarishlari yo'qolishi mumkin va `fsync` ularni darhol commit qiladi.
- jbd2 bloklari big-endian: sarlavha `magic 0xC03B3998`, tur (descriptor 1, commit 2), tranzaksiya raqami; descriptor tag'lari qaysi fayl tizimi bloklari jurnalda ekanini aytadi. `os.Reader` ni `little` siz oching.
- Journaling fayl tizimi tuzilmasini himoya qiladi, ilova ma'lumotining izchilligini emas: ilova `fsync` va `rename` bilan o'zi atomiklikni ta'minlashi kerak (keyingi dars).
