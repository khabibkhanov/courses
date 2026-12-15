---
n: 79
slug: block-layer
title: "Block layer: I/O scheduler, blk-mq va NVMe"
summary: "write() dan qurilmagacha yo'l: bio, request, tag, software staging queue va hardware dispatch queue (blk-mq). none, mq-deadline va kyber scheduler'lari, ularning sysfs tunable'lari va ish vaqtida almashtirish haqiqiy qurilma hamda loop qurilmada ko'rsatiladi. 65536 ta 4 KB yozuv iostat'da 271 ta so'rovga aylanishi, 4 KB read'lar 128 KB so'rov bo'lishi va tasodifiy o'qishning ketma-ket o'qishdan sekin emasligi o'lchanadi. Modellarda bosh yurishi (FIFO, C-SCAN, LOOK), deadline orqali starvation'dan qutulish, writes_starved ketma-ketligi va scheduler lock tavani hisoblanadi; mashqda qo'shni so'rovlarni birlashtirish (merge) yoziladi."
duration: 60
sources:
  - id: k-blk-mq
    note: "blk-mq.rst: software staging va hardware dispatch queue'lar, merge, tag asosida tugash, tugash tartibi kafolatlanmasligi"
  - id: k-switching-sched
    note: "switching-sched.rst: scheduler'ni /sys/block/DEV/queue/scheduler orqali ish vaqtida almashtirish va iosched tunable'lari"
  - id: gregg-sysperf
    note: "Gregg, Systems Performance: disk I/O kechikishi va navbat talqini uchun umumiy kontekst (iostat ustunlari batafsil 81-darsda); bu darsdagi raqamlar kernel hujjatlari va mashinadagi o'lchovlardan olingan"
quiz:
  - q: "Hamkasbingiz NVMe diskda `cat /sys/block/nvme0n1/queue/scheduler` natijasi `[none]` ekanini ko'rib: \"scheduler yo'q, demak navbat ham yo'q, so'rovlar to'g'ridan-to'g'ri qurilmaga ketadi\" dedi. Qaysi fikr to'g'ri?"
    options:
      - "To'g'ri: `none` blk-mq'ni butunlay o'chiradi va qurilma so'rovlarni to'g'ridan-to'g'ri oladi"
      - "To'g'ri, lekin faqat o'qishlar uchun; yozuvlar baribir software queue'dan o'tadi"
      - "Noto'g'ri: `none` faqat qayta tartiblashni o'chiradi, software staging queue, tag va hardware queue joyida qoladi"
      - "Noto'g'ri: `none` ham sektor tartibida saralaydi, farq faqat deadline yo'qligida"
    answer: 2
    explain: "blk-mq.rst: none eng sodda scheduler, so'rovni jarayon ishlayotgan CPU'ning software queue'siga qayta tartiblamasdan qo'yadi, keyin hardware queue ishga tushganda ular ketma-ket bo'shatiladi. Navbatlar, tag'lar va drayver bilan o'zaro ta'sir saqlanadi, o'chadigan faqat reordering. Birinchi variant arxitekturani, ikkinchisi esa mavjud bo'lmagan farqni o'ylab topgan, to'rtinchisi none'ning ma'nosiga zid."
  - q: "mq-deadline'da `writes_starved=2`. O'qishlar doim tayyor, bitta yozuv navbatda kutmoqda. Kernel hujjatiga ko'ra nima bo'ladi?"
    options:
      - "O'qishga ikki marta ustunlik beriladi, shundan keyin navbatdagi dispatch yozuvdan olinadi"
      - "Yozuv 2 soniya kutgach avtomatik dispatch qilinadi"
      - "Har ikkinchi so'rov yozuv bo'lishi shart, o'qish bo'lmasa ham"
      - "Yozuvlar umuman kutmaydi: 2 qiymati yozuvga mutlaq ustunlik beradi"
    answer: 0
    explain: "deadline-iosched.rst: dispatch'da doim o'qishga ustunlik beriladi, lekin yozuv ochlikdan o'lmasligi uchun writes_starved shu ustunlik necha marta berilishini cheklaydi, undan keyin yozuvlar ham o'qishlar kabi tanlanadi. Modelda `RRW RRW` ketma-ketligi chiqdi. Vaqt (soniya) bilan o'lchanadigan qiymat `write_expire` (5000 ms), writes_starved esa sanagich."
  - q: "Modelda sektor tartibida xizmat qiluvchi, lekin deadline tekshirmaydigan scheduler'da ortda qolgan so'rov 40 qadam kutdi, mq-deadline'ga o'xshashida 8 qadam. Farq sababi?"
    options:
      - "Deadline'li variant barcha so'rovlarni tezroq bajaradi, shuning uchun navbat tezroq tugaydi"
      - "Deadline'siz variant FIFO tartibda ishlaydi, shuning uchun eng eski so'rov oxirida"
      - "Ortda qolgan so'rov yozuv edi va o'qishlarga yo'l berdi"
      - "Sektor tartibi bosh oldidagi yangi so'rovlarni doim afzal ko'radi; deadline'li variant esa so'rov yoshi muddatga yetganda (batch'lar orasida) FIFO boshidan xizmat boshlaydi"
    answer: 3
    explain: "Elevator throughput uchun yaqin so'rovlarni tanlaydi, shuning uchun oqim davom etsa uzoqdagi so'rov ochlikda qoladi. Deadline FIFO'dagi eng eski so'rov yoshini batch'lar orasida tekshiradi va muddat (modelda 8) o'tgach shuni oldinga chiqaradi. Birinchi variantda throughput bir xil, ikkinchisi sorted tartibga zid, uchinchisi modelda yo'q (hamma so'rov o'qish)."
  - q: "`dd bs=4k` sovuq keshdagi 512 MB faylni o'qiganda `iostat -x` r/s 4101, rareq-sz 127.84 va rrqm/s 0 ko'rsatdi. To'g'ri xulosa?"
    options:
      - "Blok qatlami 131072 ta kichik so'rovni 4101 ta katta so'rovga birlashtirdi, shuning uchun rrqm/s noldan katta bo'lishi kerak edi"
      - "So'rovlar blok qatlamiga allaqachon katta (readahead, 128 KB) kelgan; birlashtirishga hojat qolmagani uchun rrqm/s 0"
      - "Qurilma har 128 KB ni bitta sektor deb hisoblaydi, shuning uchun rareq-sz noto'g'ri"
      - "Kernel 4 KB read'larni e'tiborsiz qoldirib, faqat har 32-sinisini bajargan"
    answer: 1
    explain: "read_ahead_kb=128 bo'lgani uchun fayl tizimi bio'larni 128 KB bo'laklab yuboradi: 512 MB / 4101 = 127.84 KB. rrqm/s esa faqat blok qatlamida qo'shni so'rovlar birlashtirilganda oshadi, bu yerda birlashadigan narsa qolmagan. Birinchi variant merge'ni blok qatlamiga bog'laydi, aslida birlashish oldinroq bo'lgan; uchinchi va to'rtinchi variantlar o'lchovga zid."
  - q: "`lsblk -t` virtio disk uchun ROTA=1 ko'rsatdi, fio esa tasodifiy o'qishda 30829 IOPS, ketma-ketda 27014 IOPS berdi. Qaysi xulosa to'g'ri?"
    options:
      - "Disk haqiqatan aylanuvchi, shuning uchun mq-deadline tasodifiy yukni avtomatik tezlashtiradi"
      - "Fio noto'g'ri sozlangan: aylanuvchi diskda tasodifiy o'qish albatta sekin bo'ladi"
      - "ROTA qurilma yoki gipervizor bergan bayroq, o'lchov emas; tasodifiy o'qish sekin emas, ya'ni seek jazosi yo'q va sektor tartibiga solishdan katta yutuq kutilmaydi"
      - "ROTA=1 bo'lsa kernel scheduler'ni avtomatik none qiladi"
    answer: 2
    explain: "rotational fayli qurilma o'zini qanday e'lon qilganini ko'rsatadi (sysfs ABI: qurilma aylanuvchi yoki yo'qligini bildiruvchi bayroq). Virtual qurilmada u haqiqatga mos kelmasligi mumkin; o'lchov (psync, direct, chuqurlik 1) tasodifiy o'qish ketma-ketdan sekin emasligini ko'rsatdi. Shuning uchun scheduler tanlovi bayroqqa emas, o'lchovga asoslanishi kerak. Qolgan variantlar bayroqni haqiqat deb oladi yoki mavjud bo'lmagan avtomatik moslashuvni da'vo qiladi."
  - q: "bfq-iosched.rst bo'yicha mq-deadline'ning lock ostidagi so'rovga ishlov vaqti 0.7 us, BFQ'niki 1.9 us. Agar hamma CPU shu bitta lock'dan o'tsa, tavan qariyb qancha?"
    options:
      - "mq-deadline uchun qariyb 1.43 million, BFQ uchun qariyb 526 ming so'rov soniyasiga, CPU sonidan qat'i nazar"
      - "CPU soniga proporsional o'sadi: 4 CPU da 4 baravar ko'p"
      - "Ikkala scheduler uchun ham aynan 1 million so'rov soniyasiga"
      - "Tavan yo'q: lock faqat qurilma sekin bo'lganda sezilarli"
    answer: 0
    explain: "Bitta lock so'rovlarni ketma-ket o'tkazadi: tezlik 1/hold. 1/0.7 us = 1428571, 1/1.9 us = 526316 (3-modelda aynan shunday chiqdi, 1 dan 64 CPU gacha o'zgarmay). Har hardware queue'ga o'z lock'i berilganda tavan queue soniga ko'payadi. Shu sababdan juda tez qurilmada ko'pincha none tanlanadi, lekin bu tavsiya o'lchov bilan tasdiqlanishi kerak."
  - q: "Ilova A, keyin B bloklarini yozdi. Qurilma ularni teskari tartibda tugatdi (B, keyin A). Tartib kerak bo'lsa nimaga tayanish kerak?"
    options:
      - "mq-deadline'ga: u yozuvlarni kelish tartibida tugatishga majbur"
      - "none scheduler'ga: u hech narsani qayta tartiblamaydi, demak tugash tartibi saqlanadi"
      - "Qurilma doim FIFO tartibida tugatadi, shuning uchun muammo bo'lmaydi"
      - "Yuqori qatlamga: fayl tizimi (journal, flush/ordering so'rovlari) va `fsync`, chunki blok qatlami ham, qurilma protokollari ham tugash tartibini kafolatlamaydi"
    answer: 3
    explain: "blk-mq.rst ogohlantiradi: na blok qatlami, na qurilma protokollari so'rovlar tugash tartibini kafolatlaydi, buni fayl tizimi kabi yuqori qatlamlar hal qilishi kerak. Scheduler tartibni emas, qaysi so'rov qachon yuborilishini belgilaydi. Tartib kerak bo'lsa 68-69 darslardagi journaling va `fsync` ishlatiladi."
task:
  title: "Qo'shni so'rovlarni birlashtirish (merge)"
  prompt: |
    Software staging queue'da qo'shni sektorlar so'rovlari birlashtirilishi mumkin (blk-mq.rst: 3-6, 6-7 va 7-9 so'rovlari bitta 3-9 so'rovga aylanadi). `merge(reqs, maxLen)` funksiyasini yozing.

    Har so'rov `{ op: "R" | "W", start, len }`, ya'ni yo'nalish, boshlang'ich sektor va sektorlar soni. Qoidalar:

    - O'qish va yozish hech qachon birlashmaydi; ular alohida ko'riladi;
    - Bir yo'nalishdagi so'rovlar `start` bo'yicha tartiblanadi; `a.start + a.len === b.start` bo'lsa qo'shni hisoblanadi va birlashtiriladi;
    - Birlashgan uzunlik `maxLen` dan oshmasligi kerak (aks holda yangi so'rov boshlanadi);
    - Natija `out`: avval hamma `R`, so'ng hamma `W`, har guruh `start` bo'yicha tartiblangan;
    - `merges` = kirishdagi so'rovlar soni minus `out.length`.
  lang: ts
  starter: |
    type Op = "R" | "W";
    type Rq = { op: Op; start: number; len: number };

    function merge(reqs: Rq[], maxLen: number): { out: Rq[]; merges: number } {
      // TODO: har op uchun start bo'yicha tartiblang, qo'shni va maxLen'ga sig'adiganlarni birlashtiring
      return { out: [...reqs], merges: 0 };
    }

    // blk-mq.rst misoli: 3-6, 6-7, 7-9 sektorlar bitta 3-9 so'rovga aylanadi
    const r = merge([{ op: "R", start: 7, len: 2 }, { op: "R", start: 3, len: 3 }, { op: "R", start: 6, len: 1 }], 1024);
    console.log(r);
  solution: |
    type Op = "R" | "W";
    type Rq = { op: Op; start: number; len: number };

    function merge(reqs: Rq[], maxLen: number): { out: Rq[]; merges: number } {
      const out: Rq[] = [];
      for (const op of ["R", "W"] as const) {
        const list = reqs.filter((r) => r.op === op).sort((a, b) => a.start - b.start);
        let cur: Rq | null = null;
        for (const r of list) {
          if (cur && cur.start + cur.len === r.start && cur.len + r.len <= maxLen) {
            cur = { op, start: cur.start, len: cur.len + r.len };
          } else {
            if (cur) out.push(cur);
            cur = { ...r };
          }
        }
        if (cur) out.push(cur);
      }
      return { out, merges: reqs.length - out.length };
    }

    // blk-mq.rst misoli: 3-6, 6-7, 7-9 sektorlar bitta 3-9 so'rovga aylanadi
    const r = merge([{ op: "R", start: 7, len: 2 }, { op: "R", start: 3, len: 3 }, { op: "R", start: 6, len: 1 }], 1024);
    console.log(r);
  solutionNotes: |
    - Birlashtirish faqat tartiblangan ro'yxatda ishlaydi: kirish tartibi tasodifiy bo'lgani uchun avval `start` bo'yicha saralanadi. Shu tufayli back merge ham, front merge ham bitta shartga (`cur.start + cur.len === r.start`) keladi.
    - `cur.len + r.len <= maxLen` sharti `max_sectors_kb` kabi chegarani modellashtiradi: chegara to'lgan so'rov yopiladi va navbatdagisi yangi so'rovni boshlaydi.
    - O'qish va yozish alohida sikllarda ko'riladi, shuning uchun qo'shni `R` va `W` hech qachon aralashmaydi va natijada avval `R`, keyin `W` chiqadi.
    - `merges` kirish va chiqish farqi sifatida hisoblanadi: har birlashma bitta so'rovni kamaytiradi.
  checklist:
    - "Kirish tartibi tasodifiy bo'lsa ham qo'shni so'rovlar birlashadi (avval `start` bo'yicha saralash)"
    - "Birlashgan uzunlik `maxLen` dan oshmaydi, chegaradan keyin yangi so'rov boshlanadi"
    - "`R` va `W` aralashmaydi, natijada avval `R`, keyin `W`"
    - "Bo'sh kirish uchun `out` bo'sh va `merges` 0"
---

## Muammo

Ma'lumotlar bazasi serveringizni eski, aylanuvchi disklardan iborat RAID'dan bulutdagi virtual mashinaga ko'chirdingiz. Eski runbook'da bir qator turardi: `echo deadline > /sys/block/sda/queue/scheduler`. Yangi mashinada `cat /sys/block/vda/queue/scheduler` esa `none [mq-deadline] kyber` deb javob beradi, `lsblk -t` ROTA=1 deydi, `iostat -x` da esa tushunarsiz raqamlar: ilova 256 MB ni 4 KB'lik 65536 ta `write()` bilan yozdi, diskka esa atigi bir necha yuz so'rov bordi. Bir jamoadoshingiz "none degani scheduler yo'q, demak navbat ham yo'q" deydi, boshqasi "eski sozlamani qaytaramiz" deydi.

Bu darsda uchta savolga javob topamiz. Birinchi: `write()` va qurilma o'rtasida aynan nima turadi va 65536 ta yozuv nega yuzlab so'rovga aylanadi? Ikkinchi: scheduler nimani hal qiladi va u tezkor qurilmada nega kerak bo'lmasligi mumkin? Uchinchi: "navbat chuqurligi" sysfs'da qayerda ko'rinadi va u 81-darsdagi `aqu-sz` bilan qanday bog'langan? Blok qurilma va sektorlarni 66-darsda, journaling va `fsync` ni 68-69 darslarda ko'rgan edik. Endi ular ostidagi qatlamni ochamiz.

## Asosiy g'oya

### Yo'l: write() dan qurilmagacha

Yozuv sahifa keshida (page cache) yig'iladi, so'ng writeback fayl tizimi orqali blok qatlamiga `bio` yuboradi. `bio` - qurilmaning ketma-ket sektorlar oralig'ini tasvirlovchi struktura, ichida bir nechta xotira segmenti bo'lishi mumkin. Blok qatlami undan qurilma drayveri bilan gaplashadigan `struct request` yasaydi; request bitta yoki bir nechta bio'dan iborat. Keyin yo'l shunday:

1. blk-mq so'rovga butun tizimda noyob `tag` (butun son) beradi.
2. So'rov software staging queue'ga tushadi: `struct blk_mq_ctx`, CPU yoki NUMA tuguni bo'yicha bittadan, har birining o'z lock'i bor.
3. Agar scheduler ulangan bo'lsa, so'rovlarni tartiblaydi yoki to'xtatib turadi.
4. So'rov hardware dispatch queue'ga (`struct blk_mq_hw_ctx`) o'tadi: bu drayver qurilmaning submission navbatiga yoki DMA halqasiga moslab qo'ygan oxirgi qadam.
5. Qurilma tugatganda drayver `tag`ni blok qatlamiga qaytaradi va kernel so'rovni yopadi.

Kernel hujjati (blk-mq.rst) muhim detalni aytadi: so'rov imkon qadar eng qisqa yo'ldan, ya'ni to'g'ridan-to'g'ri hardware queue'ga ketadi. Software queue'ga faqat ikki holatda tushadi: scheduler ulangan bo'lsa yoki qo'shni so'rovlarni birlashtirish (merge) kerak bo'lsa.

### Nega ikki qavatli navbat

Eski blok qatlamida hamma CPU uchun bitta navbat va bitta lock bor edi. Hujjat buni to'g'ridan-to'g'ri aytadi: bu SMP tizimlarda kesh "kirlanishi" va bitta lock tufayli yaxshi masshtablanmagan. Yana bir tarixiy sabab: aylanuvchi diskda bosh (head) bir joydan boshqasiga o'tishi millisekundlar oladi, shuning uchun so'rovlarni bosh yo'lidagi sektor tartibiga solish (elevator) katta yutuq edi. SSD va NVMe'da mexanik qism yo'q, parallel kirish mumkin, to'siq esa qurilmadan operatsion tizimga ko'chdi. Shu sabab blk-mq har CPU uchun alohida kirish nuqtasi (software queue) va qurilma qo'llab-quvvatlagan miqdorda hardware queue yaratadi. Hardware queue soni qurilma va drayverga bog'liq, lekin yadrolar sonidan oshmaydi.

Dars oxirida (modellarda) shu ikki g'oyani raqamda ko'ramiz: bosh yurishi va lock tavani.

### Scheduler'lar

Hujjatga ko'ra scheduler'lar "pluggable": ish vaqtida sysfs orqali almashtiriladi. Bizning yadroda uchtasi bor: `none`, `mq-deadline` va `kyber`. BFQ kompilyatsiya qilinmagan (`/proc/config.gz` da `# CONFIG_IOSCHED_BFQ is not set`), shuning uchun `bfq` yozish `Invalid argument` beradi.

- `none` so'rovni jarayon ishlayotgan CPU'ning software queue'siga qayta tartiblamasdan qo'yadi. "Navbat yo'q" degani emas: staging queue, tag va hardware queue joyida.
- `mq-deadline` har yo'nalish (o'qish, yozish) uchun sektor tartibidagi ro'yxat va FIFO deadline tutadi. O'qishga ustunlik beradi, yozuvni ochlikdan (starvation) saqlaydi.
- `kyber` faqat ikki maqsadli kechikishni (o'qish va sinxron yozuv) biladi va shularga yetish uchun so'rovlarni cheklaydi.
- `bfq` (Budget Fair Queueing) jarayonlar va cgroup'lar o'rtasida o'tkazuvchanlikni proporsional bo'ladi, interaktiv ilovalar uchun past kechikishni afzal ko'radi. Hujjatga ko'ra uning har so'rovga ishlov vaqti mq-deadline'dan katta, shuning uchun juda tez qurilmada tavan pasayadi.

## Chuqurroq: bio, tag va scheduler qoidalari

### Merge: so'rovlar qayerda birlashadi

blk-mq.rst misol keltiradi: 3-6, 6-7 va 7-9 sektorlar so'rovlari bitta 3-9 so'rovga aylanishi mumkin. SSDda tasodifiy va ketma-ket kirish vaqti bir xil bo'lsa ham, birlashtirish so'rovlar sonini kamaytiradi: drayver, tag va interrupt'lar kamroq ishlaydi. Dars boshidagi "65536 yozuv, bir necha yuz so'rov" ikki bosqichli:

- Birinchi bosqich blok qatlamidan oldin: writeback ketma-ket iflos sahifalarni bitta katta `bio`ga yig'adi. 4 KB'lik `write()` chaqiruvlari sahifa keshida "yo'qoladi", diskka bo'lsa katta bo'laklar boradi.
- Ikkinchi bosqich blok qatlamida: bio'lar so'rovga aylanayotganda (yoki scheduler navbatida) qo'shni so'rovlar birlashadi. `iostat` ustunlari `rrqm/s` va `wrqm/s` shuni sanaydi.

Demak `wrqm/s` kichik bo'lib, `wareq-sz` katta bo'lishi mumkin: birlashtirishning asosiy qismi blok qatlamidan oldin bo'lgan. Birlashtirishni nazorat qiluvchi sysfs fayli `nomerges`: 0 hammasini yoqadi, 1 murakkab tekshiruvlarni o'chirib faqat oldingi so'rov bilan oddiy birlashtirishni qoldiradi, 2 hamma urinishni o'chiradi. Hujjatga ko'ra faqat tasodifiy yuklarda foydali, chunki u yerda birlashish baribir bo'lmaydi.

### Tag va tugash tartibi

Har request 0 dan dispatch navbati o'lchamigacha bo'lgan `tag` oladi. Drayver shu tag'dan qayta foydalanadi, tugagach tag qaytariladi va blok qatlamiga qaysi so'rov bitganini chiziqli qidirmasdan bilish imkonini beradi. Hujjat muhim ogohlantirish qiladi: na blok qatlami, na qurilma protokollari so'rovlarning tugash tartibini kafolatlamaydi, buni yuqori qatlamlar (fayl tizimi) hal qilishi kerak. Shuning uchun journal'li fayl tizimi flush va ordering so'rovlarini aniq yuboradi (68-69 darslar): yozuvlarning tartibi `write()` tartibidan emas, shu sinxronlashtirish nuqtalaridan keladi.

### mq-deadline qoidalari

Hujjat (deadline-iosched.rst) besh tunable'ni va ularning ma'nosini tushuntiradi. Bu mashinadagi haqiqiy qiymatlar misolda ko'rinadi.

- `read_expire` (500 ms) va `write_expire` (5000 ms): so'rov scheduler'ga kirganda joriy vaqt plus shu qiymat deadline bo'ladi. Maqsad: so'rovning xizmat boshlanish vaqtiga kafolat berishga urinish.
- `fifo_batch` (16): so'rovlar bir yo'nalishli batch'larga guruhlanadi va batch ichida sektor o'sish tartibida xizmat qilinadi. Qo'shimcha seek'ni cheklash uchun deadline faqat batch'lar orasida tekshiriladi. 1 bo'lsa first-come first-served bo'ladi, kattaroq qiymat o'tkazuvchanlikni oshiradi, kechikish farqini ham.
- `writes_starved` (2): doim o'qishga ustunlik beriladi, lekin shuncha marta ustunlik berilgach navbatdagi dispatch yozuvdan olinadi.
- `front_merges` (1): navbatdagi so'rovning oldiga to'g'ri keladigan so'rovni birlashtirishga urinish. Fayl joylashuvi tufayli orqaga birlashtirish ancha ko'p uchraydi, shuning uchun ba'zi yuklarda front merge o'chiriladi.

Shu katalogda yana `async_depth` (256) va `prio_aging_expire` (10000) bor, ularga bu darsda to'xtalmaymiz.

Kyber'da faqat ikkita tunable bor: `read_lat_nsec` va `write_lat_nsec`, maqsadli kechikishlar nanosekundda. 

### Navbat chuqurligi va lock tavani

`nr_requests` (256) blok qatlamida nechta request ajratish mumkinligini bildiradi, lekin sysfs hujjati (ABI) aniq aytadi: bu qiymat bitta `blk_mq_tags` nusxasi uchun, qurilma bo'yicha umumiy son hardware queue soniga, scheduler yoqilganligiga va tag'lar bo'lishilganligiga bog'liq. Shuning uchun `nr_requests` 256, qurilma tag'lari (`mq/0/nr_tags`) esa 128 bo'lishi g'alati emas. Navbat qancha uzun bo'lsa, so'rov shuncha ko'p kutadi: Little qonuni (`navbat = tezlik x kutish`) 81-darsda `aqu-sz`, IOPS va `await` o'rtasidagi bog'liqlikni beradi, 78-darsdagi queue depth ham shu hisobga kirgan.

Scheduler narxi ham bor. bfq-iosched.rst har so'rovga lock ostida ketadigan umumiy ishlov vaqtini beradi: mq-deadline uchun 0.7 us, BFQ uchun 1.9 us (muallif o'lchovi, bitta eski noutbuk CPU'sida). Agar hamma CPU bitta shunday lock'dan o'tsa, tavan `1 / hold` bo'ladi: 0.7 us da qariyb 1.43 million, 1.9 us da qariyb 526 ming so'rov soniyasiga. Quyidagi uchinchi modelda shu hisobni ko'rsatamiz. Tezkor NVMe uchun odatiy tavsiya `none` shundan: qurilma tezligi scheduler lock'idan yuqori bo'lishi mumkin. Biz bu yerda NVMe qurilma bilan o'lchamadik, shuning uchun tavsiyani tekshiruvsiz qabul qilmang.

### Qurilma queue'larni qanday ko'rsatadi

Bizning virtio-blk qurilmasida `/sys/block/vda/mq/` ichida faqat `0` bor va `cpu_list` hamma 4 CPU'ni ko'rsatadi: to'rtta software queue bitta hardware queue'ga yig'ilgan. NVMe qurilmada odatda bir nechta hardware queue bo'ladi va ular CPU'larga taqsimlanadi. Bu mashinada NVMe drayveri yo'q (`# CONFIG_BLK_DEV_NVME is not set`). `rotational` bayrog'iga e'tibor bering: `vda` uchun 1, lekin bu virtual qurilma, quyidagi o'lchovda tasodifiy o'qish ketma-ket o'qishdan sekin emas. Bayroq qurilma yoki gipervizor bergan da'vo, o'lchov emas.

## Misol: sysfs, merge, scheduler almashtirish, modellar va mashq

### Haqiqiy qurilma: sysfs va konfiguratsiya

Birinchi buyruq `vda` ning navbat sozlamalarini, hardware queue'ni va mq-deadline tunable'larini bir ro'yxatda chiqaradi. Ikkinchisi blok qurilma chegaralarini ko'rsatadi, uchinchisi yadro konfiguratsiyasidan scheduler va drayver bayroqlarini oladi:

```bash
cd /sys/block/vda && grep -H . queue/scheduler queue/nr_requests queue/rotational queue/read_ahead_kb queue/max_sectors_kb queue/nomerges queue/rq_affinity mq/0/cpu_list mq/0/nr_tags queue/iosched/*
```

```text
queue/scheduler:none [mq-deadline] kyber 
queue/nr_requests:256
queue/rotational:1
queue/read_ahead_kb:128
queue/max_sectors_kb:4096
queue/nomerges:0
queue/rq_affinity:1
mq/0/cpu_list:0, 1, 2, 3
mq/0/nr_tags:128
queue/iosched/async_depth:256
queue/iosched/fifo_batch:16
queue/iosched/front_merges:1
queue/iosched/prio_aging_expire:10000
queue/iosched/read_expire:500
queue/iosched/write_expire:5000
queue/iosched/writes_starved:2
```

```bash
lsblk -t /dev/vda
zcat /proc/config.gz | grep -E '^(# )?CONFIG_(MQ_IOSCHED_DEADLINE|MQ_IOSCHED_KYBER|IOSCHED_BFQ|BLK_DEV_NVME|VIRTIO_BLK|BLK_WBT)[= ]'
```

```text
NAME ALIGNMENT MIN-IO OPT-IO PHY-SEC LOG-SEC ROTA SCHED       RQ-SIZE  RA WSAME
vda          0   4096      0    4096     512    1 mq-deadline     256 128    0B
CONFIG_BLK_WBT=y
CONFIG_MQ_IOSCHED_DEADLINE=y
CONFIG_MQ_IOSCHED_KYBER=y
# CONFIG_IOSCHED_BFQ is not set
CONFIG_VIRTIO_BLK=y
# CONFIG_BLK_DEV_NVME is not set
```

`MIN-IO` 4096 va `PHY-SEC` 4096 mantiqiy sektor (512) dan katta: 512 baytli yozuv fizik 4 KB sektorni qayta yozishga olib keladi, shuning uchun fayl tizimi 4 KB'ga tekislanadi. `RQ-SIZE` 256 `nr_requests` ga teng, `RA` 128 esa readahead (80-dars).

### Haqiqiy merge: 65536 ta yozuv

Quyidagi buyruq 256 MB'ni 4 KB bo'laklar bilan sahifa keshiga yozadi (`conv=fsync` oxirida diskka tushishini kutadi) va shu paytda `iostat` bir soniyalik oraliqlarni o'lchaydi. `awk` faqat 100 000 KB/s dan katta yozuv ko'rsatgan qatorni qoldiradi, shuning uchun fon shovqini chiqmaydi:

```bash
iostat -dxky vda 1 5 > /tmp/l79/ios_w.txt &
sleep 1.2
dd if=/dev/zero of=/tmp/l79/w.bin bs=4k count=65536 conv=fsync 2>&1 | tail -1
wait
awk '$1=="Device" && !h {h=1; printf "%-7s %7s %10s %7s %6s %7s %9s %7s\n",$1,$8,$9,$10,$11,$12,$13,$22} $1=="vda" && $9>100000 {printf "%-7s %7s %10s %7s %6s %7s %9s %7s\n",$1,$8,$9,$10,$11,$12,$13,$22}' /tmp/l79/ios_w.txt
```

```text
Device      w/s      wkB/s  wrqm/s  %wrqm w_await  wareq-sz  aqu-sz
vda      271.00  262228.00   19.00   6.55   31.05    967.63    8.58
```

65536 ta `write()` bu soniyada 271 ta so'rovga aylandi: o'rtacha so'rov 968 KB (`wareq-sz`). Blok qatlamidagi birlashtirish esa atigi 19 ta so'rov soniyasiga (`wrqm/s`, 6.55%): ya'ni asosiy yig'ish writeback'da bo'lgan, yuqorida aytilgandek. `w_await` 31 ms va `aqu-sz` 8.58: katta bo'laklar bir vaqtda qurilmaga yuborilib, har biri kutadi. Eslatma: bu virtual mashinaning umumiy diskida o'lchov, qiymatlar har ishga tushirishda o'zgaradi (boshqa ishga tushirishlarda 131-271 so'rov kuzatildi), lekin tartib doim shunday.

O'qish tomonida `dd bs=4k` sovuq keshda (avval `posix_fadvise(DONTNEED)` bilan kesh tozalangan) 512 MB faylni o'qiydi:

```bash
iostat -dxky vda 1 4 > /tmp/l79/ios_r.txt &
sleep 1.2
dd if=/tmp/l79/big.bin of=/dev/null bs=4k 2>&1 | tail -1
wait
awk '$1=="Device" && !h {h=1; printf "%-7s %8s %10s %7s %7s %9s %7s %7s\n",$1,$2,$3,$4,$6,$7,$22,$23} $1=="vda" && $3>100000 {printf "%-7s %8s %10s %7s %7s %9s %7s %7s\n",$1,$2,$3,$4,$6,$7,$22,$23}' /tmp/l79/ios_r.txt
```

```text
Device       r/s      rkB/s  rrqm/s r_await  rareq-sz  aqu-sz   %util
vda      4101.00  524288.00    0.00    0.08    127.84    0.35   22.40
```

131072 ta 4 KB `read()` qurilmada 4101 ta so'rov bo'ldi, har biri 127.84 KB, `rrqm/s` esa 0: blok qatlamining birlashtirishi ishlamadi, sababi readahead (128 KB, `read_ahead_kb`) so'rovni allaqachon katta qilib yuborgan. Aniq ketma-ketlikda ham blok qatlamida birlashtirish bo'lmasligi mumkin: so'rovlar soni `read()` sonidan emas, yuqori qatlamlarning bo'laklashidan kelib chiqadi. Readahead'ni 80-darsda ochamiz.

Aylanuvchi disk deb belgilangan bu qurilmada tasodifiy va ketma-ket o'qishni solishtiramiz (`fio`, 4 KB, direct=1, psync, chuqurlik 1, 4 soniya):

```bash
for rw in read randread; do fio --name=t_$rw --filename=/tmp/l79/fio.dat --size=256M --rw=$rw --bs=4k --direct=1 --ioengine=psync --iodepth=1 --runtime=4 --time_based --output-format=terse --terse-version=3 2>/dev/null | awk -F';' -v rw=$rw '{printf "%-9s IOPS=%s clat_mean_us=%s\n", rw, $8, $16}'; done
```

```text
read      IOPS=27014 clat_mean_us=36.669604
randread  IOPS=30829 clat_mean_us=31.997550
```

Tasodifiy o'qish sekin emas, hatto biroz tez (shovqin chegarasida). Mexanik disk bo'lsa farq o'nlab marta bo'lardi. Demak bu qurilmada sektor tartibiga solishdan yutuq kutish kerak emas, `ROTA=1` esa ishonchsiz.

### Scheduler'ni almashtirish

Root diskni o'zgartirmaslik uchun 64 MB faylga bog'langan vaqtinchalik loop qurilma yaratamiz, undagi scheduler'larni ketma-ket yoqamiz va tunable'lar paydo bo'lishini kuzatamiz. Oxirida ro'yxatda bo'lmagan `bfq` ni yozib ko'ramiz:

```bash
# fayl sifatida saqlanib, bash exp3.sh bilan ishga tushirilgan
cd /tmp/l79
truncate -s 64M l79.img
L=$(losetup -f --show l79.img)
B=$(basename $L)
echo "device: $B"
show() { echo "$1"; echo "  scheduler: $(cat /sys/block/$B/queue/scheduler)"; echo "  iosched:   $(ls /sys/block/$B/queue/iosched 2>/dev/null | tr '\n' ' ')"; }
show "boshlang'ich"
echo mq-deadline > /sys/block/$B/queue/scheduler; show "mq-deadline"
echo "  read_expire=$(cat /sys/block/$B/queue/iosched/read_expire) write_expire=$(cat /sys/block/$B/queue/iosched/write_expire) fifo_batch=$(cat /sys/block/$B/queue/iosched/fifo_batch)"
echo kyber > /sys/block/$B/queue/scheduler; show "kyber"
echo "  read_lat_nsec=$(cat /sys/block/$B/queue/iosched/read_lat_nsec) write_lat_nsec=$(cat /sys/block/$B/queue/iosched/write_lat_nsec)"
echo none > /sys/block/$B/queue/scheduler; show "none"
echo "bfq (ro'yxatda yo'q) yozilganda:"
echo bfq > /sys/block/$B/queue/scheduler
echo "  chiqish kodi=$?"
losetup -d $L; rm -f l79.img
```

```text
device: loop1
boshlang'ich
  scheduler: [none] mq-deadline kyber 
  iosched:   
mq-deadline
  scheduler: none [mq-deadline] kyber 
  iosched:   async_depth fifo_batch front_merges prio_aging_expire read_expire write_expire writes_starved 
  read_expire=500 write_expire=5000 fifo_batch=16
kyber
  scheduler: none mq-deadline [kyber] 
  iosched:   read_lat_nsec write_lat_nsec 
  read_lat_nsec=2000000 write_lat_nsec=10000000
none
  scheduler: [none] mq-deadline kyber 
  iosched:   
bfq (ro'yxatda yo'q) yozilganda:
exp3.sh: line 16: echo: write error: Invalid argument
  chiqish kodi=1
```

Natija hujjat (switching-sched.rst) bilan mos: qavs ichidagi nom faol scheduler, `iosched` katalogi esa faqat tanlangan scheduler uchun tunable'lar beradi: `mq-deadline` yetti, `kyber` ikki, `none` hech narsa. Kyber'ning o'qish kechikish maqsadi 2 ms, yozuvniki 10 ms (2000000 va 10000000 ns). Yangi loop qurilma `none` bilan boshlanadi, `vda` esa `mq-deadline` bilan: default'ni qurilma turi va drayver belgilaydi, shuning uchun "default scheduler" haqida umumiy gapirib bo'lmaydi. Almashtirish qayta yuklashdan keyin saqlanmaydi.

### Model 1: bosh yurishi

Olti so'rov sektorlarga tarqalgan, bosh 5000 da turibdi. Mexanik diskda narx - bosh bosib o'tadigan masofa, flashda har so'rovga bir xil narx beramiz. Uch tartib: kelish tartibi (FIFO), C-SCAN (yuqoriga, so'ng boshiga sakrash) va LOOK ("lift": yuqoriga, so'ng pastga):

```os run
// Mexanik disk modeli: bosh harakati = sektorlar orasidagi masofa. Flash modelida har so'rov narxi bir xil.
type Req = { id: string; sec: number };
const queue: Req[] = [
  { id: "A", sec: 9800 }, { id: "B", sec: 100 }, { id: "C", sec: 5000 },
  { id: "D", sec: 200 }, { id: "E", sec: 9900 }, { id: "F", sec: 300 },
];
const asc = (a: Req, b: Req) => a.sec - b.sec;
function travel(order: Req[], head: number): number {
  let t = 0;
  for (const r of order) { t += Math.abs(r.sec - head); head = r.sec; }
  return t;
}
const head = 5000;
const fifo = queue;                                                    // kelish tartibi
const up = queue.filter((r) => r.sec >= head).sort(asc);               // boshdan yuqoridagilar o'sish tartibida
const low = queue.filter((r) => r.sec < head).sort(asc);               // pastdagilar
const cscan = [...up, ...low];                                         // oxiriga yetgach boshiga sakraydi
const look = [...up, ...low.reverse()];                                // "lift": yuqoriga, keyin pastga
const FLASH_PER_REQ = 1;                                               // flashda har so'rov bir xil narx (model birligi)
os.table([
  { siyosat: "FIFO (noop)", tartib: fifo.map((r) => r.id).join(""), mexanik_yurish: travel(fifo, head), flash_narx: fifo.length * FLASH_PER_REQ },
  { siyosat: "C-SCAN", tartib: cscan.map((r) => r.id).join(""), mexanik_yurish: travel(cscan, head), flash_narx: cscan.length * FLASH_PER_REQ },
  { siyosat: "LOOK (lift)", tartib: look.map((r) => r.id).join(""), mexanik_yurish: travel(look, head), flash_narx: look.length * FLASH_PER_REQ },
]);
```

```text
 siyosat     | tartib | mexanik_yurish | flash_narx
-------------+--------+----------------+------------
 FIFO (noop) | ABCDEF | 43500          | 6
 C-SCAN      | CAEBDF | 14900          | 6
 LOOK (lift) | CAEFDB | 14700          | 6
```

FIFO 43500 birlik yuradi, C-SCAN 14900, LOOK 14700: sektor tartibi mexanik diskda uch baravar kam harakat qildiradi. Flash ustunida esa uchalasi 6: tartib o'zgarsa ham narx o'zgarmaydi. Elevatorning butun mantiqi shu farqqa qurilgan, shuning uchun u tezkor qurilmada faqat qo'shimcha lock va CPU xarajati bo'ladi.

### Model 2: deadline starvation'dan qutqaradi

Sektor tartibi (yoki "eng yaqin avval") ochlikka olib keladi. Bosh 100 da, bitta so'rov 50-sektorda "ortda qolgan", har qadamda esa bosh oldida yangi so'rov keladi. Uch siyosat: eng yaqin avval, sektor tartibidagi batch'lar (deadline'siz) va mq-deadline'ga o'xshash (deadline 8 qadam, batch 4). Pastda `writes_starved` ning batch ketma-ketligi ham chiqariladi (R - o'qish batch'i, W - yozuv batch'i):

```os run
// mq-deadline'ning soddalashtirilgan modeli: sektor tartibidagi batch'lar + FIFO deadline (faqat batch'lar orasida tekshiriladi).
type R = { sec: number; t: number; far: boolean };
function run(policy: "nearest" | "sorted" | "deadline", expire = 8, batchSize = 4, arrivals = 40) {
  if (policy === "sorted") expire = Infinity;               // sektor tartibi bor, lekin deadline tekshiruvi yo'q
  let pending: R[] = [{ sec: 50, t: 0, far: true }];        // bosh ortida qolgan bitta o'qish
  let pos = 100, batchLeft = 0, now = 0;
  const waits: number[] = []; let farWait = -1;
  while (pending.length > 0 || now < arrivals) {
    if (now < arrivals) pending.push({ sec: 100 + now, t: now, far: false });        // har qadamda boshdan oldinda yangi so'rov keladi
    if (pending.length > 0) {
      let pick: R;
      if (policy === "nearest") {
        pick = pending.reduce((a, b) => (Math.abs(b.sec - pos) < Math.abs(a.sec - pos) ? b : a));
      } else if (batchLeft > 0) {
        const ahead = pending.filter((r) => r.sec >= pos).sort((a, b) => a.sec - b.sec);
        pick = ahead[0] ?? pending.slice().sort((a, b) => a.sec - b.sec)[0];
        batchLeft--;
      } else {
        const oldest = pending.reduce((a, b) => (b.t < a.t ? b : a));
        if (now - oldest.t >= expire) pick = oldest;                              // deadline o'tdi: FIFO boshidan
        else {
          const ahead = pending.filter((r) => r.sec >= pos).sort((a, b) => a.sec - b.sec);
          pick = ahead[0] ?? pending.slice().sort((a, b) => a.sec - b.sec)[0];
        }
        batchLeft = batchSize - 1;
      }
      pending = pending.filter((r) => r !== pick);
      pos = pick.sec;
      if (pick.far) farWait = now - pick.t; else waits.push(now - pick.t);
    }
    now++;
  }
  return { siyosat: policy, uzoq_so_rov_kutdi: farWait, yaqinlarning_maks_kutishi: Math.max(...waits) };
}
os.table([run("nearest"), run("sorted"), run("deadline")]);

// writes_starved: o'qishlar doim tayyor, yozuv ham kutmoqda. Nechta o'qish batch'idan keyin yozuv batch'i beriladi?
function pattern(writesStarved: number, batches = 9): string {
  let starved = 0, s = "";
  for (let i = 0; i < batches; i++) {
    if (starved >= writesStarved) { s += "W"; starved = 0; } else { s += "R"; starved++; }
  }
  return s;
}
os.table([1, 2, 4].map((ws) => ({ writes_starved: ws, batch_tartibi: pattern(ws) })));
```

```text
 siyosat  | uzoq_so_rov_kutdi | yaqinlarning_maks_kutishi
----------+-------------------+---------------------------
 nearest  | 40                | 0
 sorted   | 40                | 0
 deadline | 8                 | 1
 writes_starved | batch_tartibi
----------------+---------------
 1              | RWRWRWRWR
 2              | RRWRRWRRW
 4              | RRRRWRRRR
```

Oldingi ikki siyosatda ortda qolgan so'rov 40 qadam, ya'ni yaqin so'rovlar oqimi tugaguncha kutdi. Deadline bilan 8 qadam: so'rov yoshi deadline'ga yetgach, keyingi batch FIFO boshidan boshlanadi (tekshiruv faqat batch'lar orasida bo'lgani uchun 8 ga aniq to'g'ri keldi, boshqa parametrda biroz katta bo'lardi). Yaqin so'rovlarning kutishi esa bir qadamdan oshmadi: deadline o'tkazuvchanlikni deyarli buzmadi. `writes_starved` jadvali hujjat qoidasini ko'rsatadi: 2 bo'lsa ikki o'qish batch'idan keyin bitta yozuv batch'i. Bu model qoidani soddalashtiradi: kernel'ning haqiqiy kodi qo'shimcha holatlarni ham hisobga oladi (masalan, bir nechta ustuvorlik darajasi), biz esa hujjatdagi ta'rifga tayandik.

### Model 3: lock tavani

Har so'rov lock ostida `hold` mikrosekund oladi. Hamma CPU bitta lock'dan o'tsa, tezlik CPU soniga bog'liq emas. Har hardware queue'ning o'z lock'i bo'lsa, tezlik queue soniga qadar o'sadi. Qiymatlar: 0.7 va 1.9 us (bfq-iosched.rst'dan), hardware queue soni 8 (model parametri, qurilma emas):

```os run
// blk-mq modeli: har lock ostida so'rovga hold mikrosekund ketadi. Bitta umumiy queue lock vs har hardware queue'ning o'z lock'i.
function iops(cpus: number, queues: number, holdUs: number, perCpu = 5000): number {
  const free = new Array(queues).fill(0);              // har queue lock'ining bo'shalish vaqti (us)
  for (let i = 0; i < perCpu; i++) {
    for (let c = 0; c < cpus; c++) {
      const q = c % queues;
      free[q] += holdUs;                                // CPU tayyor, lock band: navbat kutadi, so'ng hold ushlaydi
    }
  }
  const total = cpus * perCpu;
  return Math.round(total / (Math.max(...free) / 1e6));
}
const H = 8;                                            // model: qurilma 8 ta hardware queue beradi
const rows = [1, 2, 4, 8, 16, 64].map((cpus) => ({
  cpu: cpus,
  bitta_lock_deadline_0_7us: iops(cpus, 1, 0.7),
  bitta_lock_bfq_1_9us: iops(cpus, 1, 1.9),
  H8_queue_har_biri_0_7us: iops(cpus, H, 0.7),
}));
os.table(rows);
```

```text
 cpu | bitta_lock_deadline_0_7us | bitta_lock_bfq_1_9us | H8_queue_har_biri_0_7us
-----+---------------------------+----------------------+-------------------------
 1   | 1428571                   | 526316               | 1428571
 2   | 1428571                   | 526316               | 2857143
 4   | 1428571                   | 526316               | 5714286
 8   | 1428571                   | 526316               | 11428571
 16  | 1428571                   | 526316               | 11428571
 64  | 1428571                   | 526316               | 11428571
```

Bitta lock'da mq-deadline'ga o'xshash hold 1 CPU'da ham, 64 CPU'da ham 1428571 so'rov soniyasiga beradi, BFQ'ga o'xshash hold esa 526316. Sakkiz queue'da tezlik 8 CPU'gacha chiziqli o'sadi va keyin to'xtaydi: tavan queue soni bilan belgilanadi, CPU soni bilan emas. Bu asl blk-mq'ning ma'nosi: har CPU o'z software queue'siga yozadi, global lock yo'q. Lekin scheduler o'zi umumiy lock ushlasa, tavan qaytib keladi, shuning uchun tezkor qurilmada `none` tanlovi oqlanadi. Raqamlar model: ular qurilmani o'lchash o'rniga hujjatdagi hold qiymatlarining oqibatini ko'rsatadi.

### Mashq: qo'shni so'rovlarni birlashtirish

Staging queue'dagi merge'ni yozing. `merge(reqs, maxLen)` har yo'nalish (`R` yoki `W`) bo'yicha alohida ishlaydi, so'rovlarni `start` bo'yicha tartiblaydi va `a.start + a.len === b.start` bo'lgan qo'shnilarni birlashtiradi, lekin birlashgan uzunlik `maxLen` dan (`max_sectors_kb` ning o'xshashi) oshmasligi kerak. `R` va `W` hech qachon birlashmaydi. Natija: avval `R`, keyin `W` so'rovlar, har guruh `start` bo'yicha; `merges` - kirishdagi va chiqishdagi so'rovlar sonining farqi. Starter hech narsani birlashtirmaydi:

```os run
type Op = "R" | "W";
type Rq = { op: Op; start: number; len: number };

function merge(reqs: Rq[], maxLen: number): { out: Rq[]; merges: number } {
  // TODO: har op uchun start bo'yicha tartiblang, qo'shni va maxLen'ga sig'adiganlarni birlashtiring
  return { out: [...reqs], merges: 0 };
}

// blk-mq.rst misoli: 3-6, 6-7, 7-9 sektorlar bitta 3-9 so'rovga aylanadi
const r = merge([{ op: "R", start: 7, len: 2 }, { op: "R", start: 3, len: 3 }, { op: "R", start: 6, len: 1 }], 1024);
console.log(r);
```

```os test
check("hujjat misoli: 3-6, 6-7, 7-9 bitta 3-9 bo'ladi", () => {
  const r = merge([{ op: "R", start: 7, len: 2 }, { op: "R", start: 3, len: 3 }, { op: "R", start: 6, len: 1 }], 1024);
  return JSON.stringify(r.out) === JSON.stringify([{ op: "R", start: 3, len: 6 }]) && r.merges === 2;
});
check("orada bo'shliq bor: birlashmaydi", () => {
  const r = merge([{ op: "R", start: 0, len: 4 }, { op: "R", start: 5, len: 3 }], 1024);
  return r.out.length === 2 && r.merges === 0;
});
check("R va W qo'shni bo'lsa ham birlashmaydi, avval R keladi", () => {
  const r = merge([{ op: "W", start: 4, len: 4 }, { op: "R", start: 0, len: 4 }], 1024);
  return JSON.stringify(r.out) === JSON.stringify([{ op: "R", start: 0, len: 4 }, { op: "W", start: 4, len: 4 }]) && r.merges === 0;
});
check("maxLen chegarasi: 0-4, 4-8, 8-12 va maxLen 8", () => {
  const r = merge([{ op: "R", start: 8, len: 4 }, { op: "R", start: 0, len: 4 }, { op: "R", start: 4, len: 4 }], 8);
  return JSON.stringify(r.out) === JSON.stringify([{ op: "R", start: 0, len: 8 }, { op: "R", start: 8, len: 4 }]) && r.merges === 1;
});
check("yozuvlar: boshqa kirish, ikki birlashma", () => {
  const r = merge([{ op: "W", start: 116, len: 8 }, { op: "W", start: 100, len: 8 }, { op: "W", start: 200, len: 8 }, { op: "W", start: 108, len: 8 }], 32);
  return JSON.stringify(r.out) === JSON.stringify([{ op: "W", start: 100, len: 24 }, { op: "W", start: 200, len: 8 }]) && r.merges === 2;
});
check("bo'sh kirish", () => {
  const r = merge([], 8);
  return r.out.length === 0 && r.merges === 0;
});
```

## Qachon qo'llamaslik kerak

Scheduler'ni o'lchovsiz o'zgartirmang. Blog yozuvlaridagi "deadline eng yaxshi" yoki "none hamma joyda" gaplari aylanuvchi disk, SATA SSD va NVMe uchun turlicha, o'lchamasdan bilib bo'lmaydi. Tajriba: bir xil yuk (`fio`, haqiqiy trafik) ostida p99 kechikish va o'tkazuvchanlikni ikkala scheduler'da solishtiring, faqat o'rtacha IOPS'ga qarab qaror qilmang. Almashtirishni production disklarda yuk eng baland paytda emas, kuzatuv bilan qiling.

`nomerges` ni o'chirish yoki `nr_requests` ni kattalashtirish ham "tezlashtiruvchi" tugma emas. Navbatni uzaytirish kutish vaqtini oshiradi (Little qonuni, 81-dars), merge'ni o'chirish esa ketma-ket yukda so'rovlar sonini ko'paytiradi. `rotational` va `read_ahead_kb` kabi qiymatlarni virtual qurilmalarda "haqiqat" deb qabul qilmang: ular ko'pincha drayver yoki gipervizor bergan qiymat, o'lchangan haqiqat emas. Shuningdek, deadline'ni kafolat deb o'ylamang: hujjat uni "kafolatlashga urinish" deb ataydi, qurilma ichidagi kutish (kesh, garbage collection) scheduler'dan tashqarida.

Scheduler yozuv tartibi bo'yicha ham yechim emas: tugash tartibi hech qaysi scheduler'da kafolatlanmaydi, shuning uchun ma'lumot yaxlitligi uchun `fsync` va fayl tizimi tartibi kerak (68-69 darslar), scheduler emas.

## Production'da

Birinchi qadam "hozir nima ishlayapti" savoliga javob: `cat /sys/block/*/queue/scheduler`, `lsblk -t` va `ls /sys/block/<dev>/mq`. Bir xil mashinalar parkida diskning turi (NVMe, virtio-blk, SATA) va scheduler'i bir xil emasligini tekshiring: default qurilma turiga bog'liq. Ikkinchi qadam o'lchov: `iostat -dxk 1` da `rareq-sz` va `wareq-sz` (so'rov o'lchami), `rrqm/s` va `wrqm/s` (blok qatlamidagi merge), `aqu-sz` (o'rtacha navbat) va `await`. Juda kichik `rareq-sz` (4 KB) va yuqori IOPS tasodifiy kirishni bildiradi, 128 KB ga yaqin qiymat readahead yoki ketma-ket yukni.

Sozlamani doimiy qilish kerak bo'lsa, `echo` qayta yuklashdan keyin yo'qoladi. Odatda buning uchun qurilma qo'shilganda ishga tushadigan udev qoidasi yoziladi, masalan `ACTION=="add|change", KERNEL=="sd[a-z]", ATTR{queue/scheduler}="mq-deadline"` ko'rinishida; udev'ni 82-darsda ko'ramiz. Bu qoida shu mashinada sinab ko'rilmadi (udev vositalari o'rnatilmagan), shuning uchun real tizimda avval bitta qurilmada tekshiring. Bulutda qurilma nomlari (`vda`, `nvme0n1`) mashina turiga qarab o'zgaradi, qoidani nomga emas, qurilma turiga yozing. Va nihoyat, o'zgarishni nazorat qilish: `cat /sys/block/<dev>/queue/scheduler` hozirgi holatni, `ls .../queue/iosched` tunable'larni ko'rsatadi, ularni konfiguratsiya boshqaruvi kodida saqlang.

## Xulosa

- blk-mq ikki qavatli: har CPU uchun software staging queue (merge va scheduler shu yerda) va drayverga ulangan hardware dispatch queue; so'rov `tag` bilan yuradi va tugash tartibi kafolatlanmaydi.
- `none` "navbat yo'q" emas, "qayta tartiblash yo'q"; `mq-deadline` sektor tartibi, FIFO deadline va o'qish ustunligini beradi, `kyber` kechikish maqsadini, `bfq` adolatni (bu yadroda kompilyatsiya qilinmagan).
- Elevatorning foydasi mexanik diskdagi bosh yurishidan keladi (modelda 43500 dan 14700 gacha); flashda narx tartibga bog'liq emas, `ROTA=1` esa virtual qurilmada ishonchsiz.
- Merge ikki joyda bo'ladi: writeback va readahead katta bio yasaydi (65536 yozuv 271 so'rov, 128 KB o'qish), blok qatlami qo'shnilarni birlashtiradi (`wrqm/s`, `rrqm/s`).
- Scheduler'ni `echo` bilan ish vaqtida almashtirish mumkin, `iosched` tunable'lari scheduler bilan paydo bo'ladi va yo'qoladi, almashtirish qayta yuklashdan keyin saqlanmaydi.
- Tavsiya o'lchovga tayansin: scheduler lock'i tezkor qurilmada tavan hosil qilishi mumkin, shuning uchun p99 kechikish va IOPS'ni haqiqiy yuk bilan solishtiring.
