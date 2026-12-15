---
n: 81
slug: io-metrikalari
title: 'I/O metrikalari: iostat, await, util va PSI'
summary: 'iostat ustunlari /proc/diskstats''ning ikki surati farqidan hisoblanishi haqiqiy suratlar va Python hisobi bilan isbotlanadi: r/s, rareq-sz, r_await, aqu-sz va %util formulalari iostat bilan mos tushadi, aqu-sz = r/s x r_await + w/s x w_await (Little qonuni) tekshiriladi. Chuqurlik 1 dan 256 gacha o''lchovda %util 89.7% dan 98.1% gacha deyarli o''zgarmay IOPS 10 baravar o''sishi va saturatsiya belgisi (IOPS tekis, await 0.12 dan 0.57 ms gacha) ko''rsatiladi. PSI (/proc/pressure/io): some va full, total hisoblagichi, poll trigger (oyna 2 soniyaning karrali, NUL bilan yozish), libaio yukida %util 99.7% bo''lsa ham PSI 0.0%, psync yukida 58.2%. vmstat''dagi b va wa farqi, birinchi iostat hisoboti yuklanishdan beri o''rtacha ekani. Modellarda iostat hisobi, yopiq halqa va PSI some/full, mashqda ikki surat farqidan iostat qatori yoziladi.'
duration: 60
sources:
- id: k-psi
  note: 'psi.rst: /proc/pressure/io formati (some, full, avg10/60/300, total), triggerlar va poll, oyna cheklovlari, cgroup bo''yicha pressure'
- id: gregg-sysperf
  note: 'Gregg, Systems Performance: disk I/O metrikalari, kechikish va saturatsiya talqini uchun umumiy asos; darsdagi raqamlar kernel hujjatlari va mashinadagi o''lchovlardan olingan'
- id: man-vmstat
  note: 'vmstat(8): b, bi, bo va wa ustunlarining ta''rifi'
- id: k-proc
  note: 'proc hujjatlari: /proc/diskstats va /sys/block/<dev>/stat maydonlari (iostats.rst), hisoblagichlar semantikasi va reset'
quiz:
- q: 'iostat: `r/s` 2000, `r_await` 5 ms, `w/s` 500, `w_await` 20 ms. Little qonuniga ko''ra `aqu-sz` qancha bo''lishi kerak?'
  options:
  - '5'
  - '10'
  - '20'
  - '2500'
  answer: 2
  explain: 'aqu-sz = r/s x r_await + w/s x w_await, kutish soniyada: 2000 x 0.005 + 500 x 0.020 = 10 + 10 = 20 so''rov. Darsdagi o''lchovda ham r/s x r_await + w/s x w_await aqu-sz ga teng chiqdi (9.89 ga 9.89). 5 va 10 faqat bitta tomonni hisoblaydi (o''qish yoki yozish), 2500 esa tezliklar yig''indisi, kutishni ko''paytirmagan.'
- q: Tasodifiy 4 KB o'qishda QD=1 da `%util` 89.7% va 30221 IOPS, QD=64 da `%util` 98.1% va 314334 IOPS chiqdi. To'g'ri xulosa?
  options:
  - '%util kamida bitta so''rov bor vaqt ulushi, parallel qurilmada u to''yinishni ko''rsatmaydi: bir xil ''band'' qurilma o''n baravar ko''p ish bajardi; to''yinishni aqu-sz va await o''sishidan IOPS tekis bo''lganda qidirish kerak'
  - QD=1 da qurilma deyarli to'yingan edi, shuning uchun chuqurlik oshirilganda IOPS ancha o'smasligi kerak edi
  - '%util 100% ga yetmagani uchun QD=64 o''lchovi noto''g''ri'
  - '%util ni qurilmaning maksimal IOPS''iga bo''lib sig''imni topish mumkin'
  answer: 0
  explain: '%util = d(io_ticks) / dt: io_ticks maydon 9 (jarayondagi so''rovlar) noldan katta bo''lganda o''sadi, shuning uchun bitta so''rov ham, yuzta ham bir xil 100% ga yaqin beradi. Aylanuvchi bitta diskda bu to''yinish belgisi bo''lardi, SSD va NVMe''da emas. Qolgan variantlar %util ni sig''im ko''rsatkichi deb noto''g''ri talqin qiladi.'
- q: QD=64 dan QD=256 ga o'tganda `r/s` 314334 dan 288853 ga tushdi, `r_await` 0.12 dan 0.57 ms ga, `aqu-sz` 39 dan 165 ga o'sdi. Bu nimani bildiradi?
  options:
  - Qurilma tezlashdi, chunki aqu-sz o'sdi
  - Disk ishdan chiqayapti, uni darhol almashtirish kerak
  - 'Fio xato ishlayapti: chuqurlik oshganda IOPS har doim oshishi shart'
  - 'Saturatsiya: qurilma parallel imkoniyati tugagan, qo''shimcha so''rovlar faqat navbatda kutadi va kechikishni oshiradi, tezlik esa o''smaydi'
  answer: 3
  explain: 'Little qonuni: aqu-sz = IOPS x await. IOPS tekis (yoki biroz kamaygan) bo''lsa va navbat 4 baravar o''ssa, await ham o''sadi: yangi so''rovlar xizmat ko''rmay navbatda turadi. Bu ''tizza'' nuqtasidan keyingi holat; modelda ham IOPS cheklovda to''xtab, kutish N / IOPS bilan o''sadi. Diskning nosozligi haqida bu raqamlar hech narsa demaydi.'
- q: libaio (chuqurlik 64) yukida `%util` 99.7%, PSI io `some` 0.0%; psync (4 jarayon) yukida `%util` 96.9%, PSI io `some` 58.2%. Qanday xulosa to'g'ri?
  options:
  - PSI noto'g'ri ishlayapti, chunki qurilma ikkala holatda ham band
  - PSI vazifalarning I/O sababli to'xtagan vaqtini hisoblaydi, iostat esa qurilma bandligini; ikkalasi turli savolga javob beradi, libaio'da qurilma band bo'lsa ham PSI nol chiqishi mumkin, shuning uchun ikkalasini birga o'qish kerak
  - PSI faqat psync bilan ishlaydi, boshqa engine'larda o'lchamaydi
  - '%util past bo''lganda PSI ham past bo''ladi, bu doim shunday'
  answer: 1
  explain: 'psi.rst: `some` kamida bir vazifa to''xtagan vaqt ulushi. psync jarayoni har o''qishda bloklanadi (PSI yuqori), libaio jarayoni esa so''rovlarni topshirib natijani kutadi va o''lchovda PSI nolga yaqin qoldi. Aniq mexanizm (io_getevents kutishi iowait deb sanalmasligi) kernel manbasi bilan tekshirilmagan, lekin o''lchov aniq. Shuning uchun PSI nol bo''lsa ham iostat''ni, iostat band bo''lsa ham PSI''ni tekshirish kerak.'
- q: Monitoring skripti `/proc/diskstats` ni har 10 soniyada o'qib, ikki suratni ayiradi. Qurilma qayta ulangandan keyin `reads completed` maydoni avvalgisidan kichik chiqdi. Nima qilish kerak?
  options:
  - Manfiy farqni 0 deb hisoblab, hisobotni davom ettirish
  - Manfiy farqni mutlaq qiymat sifatida hisoblash
  - Bu oraliqni o'tkazib yuborish (hisoblagich reset bo'lgan), keyingi surat bilan davom etish
  - Skriptni to'xtatib, kernelni qayta yuklash
  answer: 2
  explain: 'iostats.rst: maydon 9 dan boshqa hamma hisoblagich monoton o''sadi, lekin yuklanishda, qurilma qayta ulanganda yoki to''lib ketganda nolga qaytadi, shuning uchun suratlarni solishtiruvchi kod reset''ni aniqlashi kerak. Nolga yoki mutlaq qiymatga aylantirish yolg''on tezlik beradi (masalan, mutlaq farq keskin yolg''on o''sish), kernelni qayta yuklash esa kerak emas.'
- q: 'Ikki yukda `vmstat` ko''rsatdi: libaio (1.3 GB/s o''qish) uchun `b` 0, `wa` 0, `id` 76; psync (4 jarayon, 0.36 GB/s) uchun `b` 3, `wa` 51, `id` 2. Eng to''g''ri talqin?'
  options:
  - '`wa` ham, `b` ham diskning to''yinganini emas, I/O kutib bloklangan jarayonlar borligini ko''rsatadi: tez asinxron yukda ular nol bo''lib qolishi mumkin'
  - '`wa` 0 bo''lgani uchun libaio yuki diskni umuman ishlatmagan'
  - '`wa` 51 bo''lgani uchun disk 51% band'
  - '`b` ustuni fio''ning o''z jarayonlari sonini beradi, I/O bilan aloqasi yo''q'
  answer: 0
  explain: 'man vmstat: `b` I/O tugashini kutib bloklangan jarayonlar soni, `wa` IO kutishga sarflangan vaqt ulushi (protsessor metrikasi). Libaio''da 1.35 GB/s (`bi` 1353912) o''qilsa ham hech kim bloklanmagan, shuning uchun `b` va `wa` nol. psync''da jarayonlar har o''qishda bloklanadi, `wa` 51. Demak `wa` disk yuklanishi o''lchovi emas.'
- q: '`r_await` blok qatlamidagi qaysi vaqtni o''lchaydi va bundan nima kelib chiqadi?'
  options:
  - Faqat qurilmaning ichki xizmat vaqtini; shuning uchun u navbat uzunligiga bog'liq emas
  - Faqat fayl tizimining `read()` chaqiruvi davomiyligini
  - Yadroning `io_uring_enter` chaqiruvi vaqtini
  - 'So''rov blk-mq''da ajratilgandan (`blk_mq_alloc_request`) tugagunigacha (`__blk_mq_end_request`) o''tgan vaqtni: navbatda va scheduler''da kutish ham kiradi, shuning uchun navbat uzaysa qurilma o''zgarmasa ham `await` o''sadi'
  answer: 3
  explain: 'iostats.rst maydon 4 ta''rifi: vaqt blk_mq_alloc_request() dan __blk_mq_end_request() gacha o''lchanadi. Shuning uchun await = navbatda kutish + qurilma xizmati; darsdagi chuqurlik jadvalida QD o''sgan sari await 0.03 dan 0.57 ms gacha o''sdi, qurilma esa o''zgarmadi. Birinchi variant xizmat vaqtini navbatsiz deb talqin qiladi, qolganlari boshqa qatlamlar.'
task:
  title: Ikki surat farqidan iostat qatori
  prompt: |
    `/proc/diskstats` dagi 17 maydonli ikki surat (`prev` va `cur`, major/minor va nom olib tashlangan) hamda oraliq `dtSec` bo'yicha iostat ustunlarini hisoblovchi `iostat(prev, cur, dtSec)` funksiyasini yozing.

    Maydonlar (indeks 0 dan): 0 tugagan o'qishlar, 3 o'qishga ketgan ms, 4 tugagan yozishlar, 7 yozishga ketgan ms, 9 `io_ticks` (ms), 10 `time_in_queue` (ms). Natija `{ r_s, w_s, r_await, w_await, aqu_sz, util }`:

    - `r_s`, `w_s`: farq / `dtSec`;
    - `r_await` = o'qish ms farqi / o'qishlar farqi (o'qish bo'lmasa 0); `w_await` shunday yozish uchun;
    - `aqu_sz` = `time_in_queue` farqi / (`dtSec` x 1000);
    - `util` = `io_ticks` farqi / (`dtSec` x 1000) x 100, 100 dan oshmaydi;
    - hamma qiymat `r2` bilan 2 xona aniqlikgacha yaxlitlanadi (`r2` berilgan);
    - maydon 8 (jarayondagi so'rovlar) dan boshqa biror hisoblagich `cur` da `prev` dan kichik bo'lsa (reset), `null` qaytaring.
  lang: ts
  starter: |
    type Row = { r_s: number; w_s: number; r_await: number; w_await: number; aqu_sz: number; util: number };
    const r2 = (x: number) => Math.round(x * 100) / 100;

    function iostat(prev: number[], cur: number[], dtSec: number): Row | null {
      // maydonlar: 0 o'qish, 3 o'qish ms, 4 yozish, 7 yozish ms, 9 io_ticks ms, 10 time_in_queue ms
      // TODO: r/s, w/s, r_await, w_await, aqu-sz va %util'ni hisoblang; reset bo'lsa null
      return { r_s: r2((cur[0] - prev[0]) / dtSec), w_s: 0, r_await: 0, w_await: 0, aqu_sz: 0, util: 0 };
    }

    const z = new Array(17).fill(0);
    const c = [...z]; c[0] = 1000; c[3] = 20000; c[4] = 500; c[7] = 5000; c[9] = 900; c[10] = 12000;
    console.log(iostat(z, c, 2));
  solution: |
    type Row = { r_s: number; w_s: number; r_await: number; w_await: number; aqu_sz: number; util: number };
    const r2 = (x: number) => Math.round(x * 100) / 100;

    function iostat(prev: number[], cur: number[], dtSec: number): Row | null {
      if (cur.some((v, i) => i !== 8 && v < prev[i])) return null;      // hisoblagich reset bo'lgan
      const d = cur.map((v, i) => v - prev[i]);
      return {
        r_s: r2(d[0] / dtSec),
        w_s: r2(d[4] / dtSec),
        r_await: d[0] > 0 ? r2(d[3] / d[0]) : 0,
        w_await: d[4] > 0 ? r2(d[7] / d[4]) : 0,
        aqu_sz: r2(d[10] / (dtSec * 1000)),
        util: Math.min(100, r2((d[9] / (dtSec * 1000)) * 100)),
      };
    }

    const z = new Array(17).fill(0);
    const c = [...z]; c[0] = 1000; c[3] = 20000; c[4] = 500; c[7] = 5000; c[9] = 900; c[10] = 12000;
    console.log(iostat(z, c, 2));
  solutionNotes: |
    - Hamma ustun ikki surat farqidan chiqadi: `iostat` hech narsani 'o'lchamaydi'. `await` farqi so'rovlar farqiga bo'linadi (o'rtacha so'rov yashash vaqti), `aqu-sz` va `util` esa vaqt oralig'iga (millisekundga o'tkazilgan).
    - `aqu_sz` = `time_in_queue` farqi / oraliq: bu Little qonunining natijasi; `r_s x r_await + w_s x w_await` ga mos (modelda 9.89 ga 9.89).
    - `util` ni 100 dan cheklash kerak: `io_ticks` jiffy bilan sanaladi va oraliq bilan to'liq mos kelmasligi mumkin (5.0 dan keyingi semantika).
    - Maydon 8 (jarayondagi so'rovlar) hisoblagichlar orasida yagona qiymat bo'lib, nolga qaytishi normal, shuning uchun reset tekshiruvidan chiqarilgan.
  checklist:
  - '`r_s`, `w_s` farq / `dtSec`; `await` o''qish yoki yozish bo''lmaganda 0'
  - '`aqu_sz` = `time_in_queue` farqi / (`dtSec` x 1000), `util` 100 dan oshmaydi'
  - Hamma qiymat 2 xona aniqlikgacha yaxlitlanadi
  - Maydon 8 dan boshqa hisoblagich kamaysa `null`
---

## Muammo

Monitoringda ikki xil signal bor. Birinchi servisda `iostat -x` disk uchun `%util` 98% ko'rsatadi, jamoa "disk to'ldi, kattasini olamiz" deydi. Ikkinchi servisda p99 kechikish ikki baravar o'sdi, lekin `%util` 40% va `vmstat`da `wa` nol: "disk muammo emas" deyiladi. Ikkala xulosa ham noto'g'ri bo'lishi mumkin va buni ko'rsatish uchun raqamlarning qayerdan kelishini bilish kerak.

Bu darsda uchta savolga javob topamiz. Birinchi: `iostat -x` ning har ustuni (`r/s`, `await`, `aqu-sz`, `%util`) kernelning qaysi hisoblagichidan va qanday formula bilan chiqadi? Ikkinchi: tezlik, kechikish va navbat o'rtasidagi bog'liqlik (Little qonuni) saturatsiyani qanday ko'rsatadi va nega `%util` buning o'rniga o'tolmaydi? Uchinchi: PSI (`/proc/pressure/io`) iostat'dan nimasi bilan farq qiladi va `iowait` bilan nega aralashtirib bo'lmaydi? 34-darsda CPU metrikalari (`us`, `sy`, `wa`) va PSI'ning umumiy g'oyasini ko'rgan edik, 78-darsda queue depth IOPS'ni qanday oshirishini o'lchagan edik, 79-darsda so'rovlar blok qatlamida qanday birlashishini ko'rdik. Endi shu raqamlarni o'qishni o'rganamiz.

## Asosiy g'oya

### Hamma raqam hisoblagichlardan keladi

Kernel har blok qurilma uchun kumulyativ hisoblagichlarni `/proc/diskstats` va `/sys/block/<dev>/stat` da beradi. Kernel hujjati (iostats.rst) ikkala fayl bir xil 17 ta statistikani o'z ichiga olishini aytadi; `/proc/diskstats`da oldida major, minor va qurilma nomi turadi. Sarlavha, o'rtacha va foiz yo'q: faqat to'planib boruvchi sonlar, ya'ni o'qishlar soni, birlashtirilgan so'rovlar, o'qilgan sektorlar (512 baytlik), o'qishga sarflangan millisekundlar, yozish uchun xuddi shu to'rt maydon, jarayondagi so'rovlar soni, qurilma band bo'lgan millisekundlar (`io_ticks`) va tortilgan millisekundlar (`time_in_queue`). Undan keyin discard va flush maydonlari.

`iostat`, `sar` va shu kabi vositalar bu hisoblagichlardan ikki surat oladi va farqni vaqt oralig'iga bo'ladi. Demak `iostat` hech narsani "o'lchamaydi", u ikki surat farqidan hisoblaydi va har ustunni o'zimiz ham hisoblab tekshira olamiz.

### Uch kattalik: tezlik, kechikish, navbat

`r/s` va `w/s` (soniyasiga tugagan so'rovlar) tezlikni beradi. `r_await` va `w_await` har so'rov o'rtacha qancha millisekund "yashaganini" beradi. `aqu-sz` o'rtacha navbat uzunligini beradi. Uchalasini Little qonuni bog'laydi: tizimdagi o'rtacha so'rovlar soni kirish tezligi va har so'rovning tizimda o'tkazgan o'rtacha vaqtiga ko'paytmasiga teng. iostat tilida: `aqu-sz = r/s x r_await + w/s x w_await` (kutish soniyada). 78-darsda chuqurlik IOPS'ni qanday oshirishini ko'rgan edik, bu yerda esa shu ko'rsatkichlar o'rtasidagi aniq bog'liqlikni ko'ramiz.

Navbat uzayganda ikki holat bo'lishi mumkin: qurilma hali parallel imkoniyatga ega bo'lib, tezlik oshadi (kechikish deyarli o'zgarmaydi), yoki qurilma to'yinib, tezlik o'smaydi va navbat faqat kechikishni oshiradi. Ikkinchisi saturatsiya belgisi: IOPS tekis, `await` o'sadi, `aqu-sz` o'sadi.

### %util nima emas

`%util` hisoblagich `io_ticks` ning vaqt oralig'iga nisbati: qurilmada kamida bitta so'rov borligi vaqtining ulushi. Hujjatga ko'ra `io_ticks` ("doing I/Os" millisekundlari) jarayondagi so'rovlar soni (maydon 9) nolga teng bo'lmagan paytda o'sadi. Yuz so'rov parallel bajarilsa ham, bitta so'rov bajarilsa ham `%util` 100% ga yaqin bo'ladi. Aylanuvchi bitta diskda (bir vaqtda bitta so'rovga xizmat qiladi) bu to'yinish belgisi edi, SSD, NVMe va RAID kabi parallel qurilmalarda esa "band" degan ma'noni beradi, "to'yingan" degan emas. Darsda buni o'lchaymiz.

### PSI: vazifalar nimadan aziyat chekadi

PSI (Pressure Stall Information) metrika emas, qurilma haqida emas, vazifalar haqida. `/proc/pressure/io` ikki qatordan iborat: `some` kamida bir vazifa I/O kutib to'xtagan vaqt ulushi, `full` faol vazifalarning hammasi bir vaqtda to'xtagan ulush. Hujjat farqni tushuntiradi: `full` holatda protsessor tsikllari behuda ketadi, shuning uchun u jiddiyroq. Qiymatlar so'nggi 10, 60 va 300 soniya tendensiyasi (`avg10`, `avg60`, `avg300`, foizda) va umumiy to'xtash vaqti `total` (mikrosekundda). `total` ni ikki marta o'qib, farqni vaqtga bo'lsangiz, o'zingiz xohlagan oraliqda aniq ulushni olasiz.

## Chuqurroq: formulalar, to'yinish va PSI qoidalari

### diskstats maydonlari va iostat formulalari

Quyidagi ro'yxat maydon tartibini va ular hosil qiladigan iostat ustunlarini bog'laydi (indeks 0 dan; hujjatda 1 dan sanaladi):

- 0: tugagan o'qishlar. `r/s = d(o'qishlar) / dt`.
- 2: o'qilgan sektorlar (har biri 512 bayt). `rkB/s = d(sektor) / 2 / dt`, o'rtacha so'rov hajmi `rareq-sz = d(sektor) / 2 / d(o'qishlar)` KB.
- 3: o'qishga ketgan millisekundlar. `r_await = d(ms) / d(o'qishlar)`. Hujjat bu vaqt `blk_mq_alloc_request()` dan `__blk_mq_end_request()` gacha o'lchanishini aytadi, ya'ni blok qatlamida va scheduler navbatida kutish ham kiradi, faqat qurilmaning xizmat vaqti emas. 4.19 dan beri vaqt nanosekund aniqligida o'lchanib, millisekundga kesiladi.
- 4, 6, 7: yozish uchun xuddi shu uch maydon (`w/s`, `wkB/s`, `w_await`).
- 8: hozir jarayondagi so'rovlar. Hisoblagichlar ichida yagona qiymat: u nolga qaytadi.
- 9: `io_ticks`. `%util = d(io_ticks) / (dt x 1000) x 100`. 5.0 dan beri bu maydon jiffy'larni sanaydi va so'rov 2 jiffy'dan uzoq ishlasa, parallel so'rovlar bo'lganda ba'zi vaqt hisobga olinmasligi mumkin.
- 10: `time_in_queue`: har so'rov kutgan millisekundlar yig'indisi (so'rov soni x vaqt). `aqu-sz = d(time_in_queue) / (dt x 1000)`.

Hisoblagichlarda ikki tuzoq bor. Birinchisi: hujjat aytadiki, maydon 9 dan boshqa hammasi monoton o'sadi, lekin qurilma qayta ulanganda, qayta ishga tushganda yoki hisoblagich to'lib ketganda nolga qaytadi, shuning uchun ikki suratni solishtiruvchi kod qayta o'rnatilishni aniqlashi kerak (hozirgi qiymat avvalgisidan kichik). Ikkinchisi: hisoblagichlarda lock yo'q, shuning uchun juda kichik noaniqliklar bo'lishi mumkin (hujjat ham shuni aytadi).

`iostat` ning birinchi hisoboti yuklanishdan beri o'rtachani beradi, keyingilari oraliq bo'yicha hisoblanadi. `-y` birinchi hisobotni tashlab yuboradi, `-d` faqat qurilmalarni, `-x` kengaytirilgan ustunlarni, `-k` kilobaytlarni ko'rsatadi. Mashinamizda birinchi blok `vda` uchun yuklanishdan beri `r/s` 4281.85 ni ko'rsatdi, keyingisi 0.00 (misolda ko'rasiz).

### Little qonuni va to'yinish

`aqu-sz` navbat uzunligini beradi va uni IOPS bilan `await` ko'paytmasi bilan tekshirish mumkin: tekshiruv bajarilmasa, hisoblagich yoki oraliqda xato bor. Qurilmaning "tizza" nuqtasi esa chuqurlikni oshirganda IOPS o'smay qolgan joy: undan keyin `await` navbat bilan teng o'sadi, `%util` esa allaqachon 100% atrofida bo'lgani uchun o'zgarmaydi.

### PSI qoidalari va triggerlar

PSI hujjati (psi.rst) triggerlarni tasvirlaydi: `/proc/pressure/io` ni ochib, `<some|full> <to'xtash mikrosekund> <oyna mikrosekund>` yozasiz va fd'da `poll()` bilan kutasiz. Masalan "full 50000 1000000" 1 soniyalik oynada 50 ms umumiy `full` to'xtash bo'lsa uyg'otadi. Har trigger uchun alohida `open()` kerak, mavjud trigger'li fd'ga yana yozish `EBUSY` beradi. Oyna 500 ms dan 10 s gacha; imtiyozsiz foydalanuvchilar uchun oyna 2 soniyaning karrali bo'lishi shart. Bildirishnomalar oyna bo'yicha bittadan cheklangan. Triggerni yozishda satr nol bayt bilan tugatilishi kerak: sinovda NUL'siz yozuv `EINVAL` berdi. Bu mashinada jarayon `CAP_SYS_RESOURCE` ga ega emas (capability maskasida shu bit o'chiq), shuning uchun 1 soniyalik oyna ham `EINVAL` bilan rad etildi va 2 soniya ishladi (misolda).

cgroup v2 ning har katalogida `cpu.pressure`, `io.pressure` va `memory.pressure` fayllari bo'ladi: servis bo'yicha PSI. Bu mashinada cgroup2 `/sys/fs/cgroup/unified` ga ulangan va unda `io.pressure` bor.

### iowait va PSI

`vmstat` ustunlari: `b` I/O tugashini kutib bloklangan jarayonlar soni, `bi` va `bo` blok qurilmadan olingan va unga yuborilgan KiB/s, `wa` esa man vmstat'ga ko'ra IO kutishga ketgan vaqt. `wa` disk metrikasi emas, protsessor metrikasi: CPU bo'sh bo'lganda va kimdir I/O kutayotganda o'sadi. Shuning uchun u bir xil diskda turli ilovalar uchun turlicha ko'rinadi (misolda). PSI esa vazifalar to'xtagan vaqtni to'g'ridan-to'g'ri hisoblaydi.

## Misol: hisoblash, to'yinish va PSI

### Surat farqidan iostat'ni qayta hisoblash

`vda` ning diskstats qatori va `/sys/block/vda/stat` fayli (bir vaqtda olingan, 17 ta maydon ikkalasida ham bir xil):

```bash
grep ' vda ' /proc/diskstats; cat /sys/block/vda/stat
```

```text
 254       0 vda 20572067 89052 185977665 2654690 1783754 290423 51655248 354842 0 161348 3028906 113234 20 29064576 19373 1 0
20572067    89052 185977665  2654690  1783754   290423 51655248   354842        0   161348  3028906   113234       20 29064576    19373        1        0
```

Endi fio (aralash 70% o'qish va 30% yozish, libaio, chuqurlik 16, 4 KB) yuk bersin. Python skripti 3 soniya oraliqda ikki surat oladi, shu paytda `iostat` ham o'sha oraliqni o'lchaydi. Skript ikkala suratni chop etadi va formulalarni qo'llaydi:

```python
import subprocess, time
def snap():
    for line in open("/proc/diskstats"):
        f = line.split()
        if f[2] == "vda":
            return time.monotonic(), line.rstrip("\n"), [int(x) for x in f[3:]]
fio = subprocess.Popen(["fio", "--name=calc", "--filename=/tmp/l81/f.dat", "--size=512M", "--rw=randrw", "--rwmixread=70", "--bs=4k", "--direct=1",
                        "--ioengine=libaio", "--iodepth=16", "--runtime=5", "--time_based", "--output=/dev/null"])
time.sleep(1)
ios = subprocess.Popen(["iostat", "-dxky", "vda", "3", "1"], stdout=subprocess.PIPE, text=True)
ta, la, a = snap()
time.sleep(3)
tb, lb, b = snap()
ios_out = ios.communicate()[0].split("\n")
fio.wait()
print("A:", la); print("B:", lb)
dt = tb - ta; d = [y - x for x, y in zip(a, b)]
rd, rm, rs, rt, wr, wm, ws, wt, infl, io_t, wq = d[:11]
print(f"dt={dt:.3f} s")
print(f"r/s={rd/dt:.2f} w/s={wr/dt:.2f} rkB/s={rs/2/dt:.2f} wkB/s={ws/2/dt:.2f} rareq-sz={rs/2/rd:.2f} r_await={rt/rd:.2f} w_await={wt/wr:.2f} aqu-sz={wq/(dt*1000):.2f} %util={io_t/(dt*10):.1f}")
print("iostat:")
print([l for l in ios_out if l.startswith("Device")][0])
print([l for l in ios_out if l.startswith("vda")][0])
```

```text
A:  254       0 vda 20007679 89052 181462561 2625597 1541053 290292 49709280 342224 7 157132 2987183 113160 20 29062840 19361 1 0
B:  254       0 vda 20402141 89052 184618257 2646369 1710581 290297 51065664 351135 16 160096 3016866 113160 20 29062840 19361 1 0
dt=3.000 s
r/s=131473.41 w/s=56503.35 rkB/s=525893.64 wkB/s=226040.06 rareq-sz=4.00 r_await=0.05 w_await=0.05 aqu-sz=9.89 %util=98.8
iostat:
Device            r/s     rkB/s   rrqm/s  %rrqm r_await rareq-sz     w/s     wkB/s   wrqm/s  %wrqm w_await wareq-sz     d/s     dkB/s   drqm/s  %drqm d_await dareq-sz     f/s f_await  aqu-sz  %util
vda           131480.67 525922.67     0.00   0.00    0.05     4.00 56510.00 226066.67     1.67   0.00    0.05     4.00    0.00      0.00     0.00   0.00    0.00     0.00    0.00    0.00    9.89  98.80
```

O'z hisobimiz va iostat bir-biriga mos: `r/s` 131473 va 131481 (oraliqlar bir necha millisekundga farq qiladi), `aqu-sz` 9.89 ikkalasida ham, `%util` 98.8. Bu hisob iostat'ning formulalari ekanini tasdiqlaydi. Quyidagi modelda aynan shu ikki suratni TypeScript'da qayta ishlaymiz (oraliq aniq 3.0 s deb olinadi, shuning uchun `r/s` biroz farq qiladi) va Little qonunini tekshiramiz:

```os run
// /proc/diskstats'ning ikki haqiqiy surati (vda, fio randrw 70/30, libaio, iodepth 16); oraliq 3.000 s.
// Format: major minor nom + 17 maydon (kernel hujjati: admin-guide/iostats.rst).
const A = "254       0 vda 20007679 89052 181462561 2625597 1541053 290292 49709280 342224 7 157132 2987183 113160 20 29062840 19361 1 0";
const B = "254       0 vda 20402141 89052 184618257 2646369 1710581 290297 51065664 351135 16 160096 3016866 113160 20 29062840 19361 1 0";
const parse = (line: string) => line.trim().split(/\s+/).slice(3).map(Number);   // 17 ta maydon
const a = parse(A), b = parse(B), dt = 3.0;
const d = b.map((x, i) => x - a[i]);
// maydonlar: 0 o'qish, 1 o'qish merge, 2 sektor, 3 o'qish ms, 4 yozish, 5 merge, 6 sektor, 7 yozish ms, 8 jarayonda, 9 io_ticks ms, 10 time_in_queue ms
const r = { rps: d[0] / dt, wps: d[4] / dt, rawait: d[3] / d[0], wawait: d[7] / d[4], rareq: (d[2] * 512) / 1024 / d[0] };
const aqu = d[10] / (dt * 1000);
const util = (d[9] / (dt * 1000)) * 100;
os.table([{
  "r/s": +r.rps.toFixed(2), "w/s": +r.wps.toFixed(2), r_await: +r.rawait.toFixed(3), w_await: +r.wawait.toFixed(3),
  "rareq-sz": +r.rareq.toFixed(2), "aqu-sz": +aqu.toFixed(2), "%util": +util.toFixed(1),
}]);
// Little qonuni: o'rtacha navbat = tezlik x kutish
const little = (r.rps * r.rawait + r.wps * r.wawait) / 1000;
console.log(`Little: r/s*r_await + w/s*w_await = ${little.toFixed(2)}  (aqu-sz = ${aqu.toFixed(2)})`);
```

```text
 r/s       | w/s      | r_await | w_await | rareq-sz | aqu-sz | %util
-----------+----------+---------+---------+----------+--------+-------
 131487.33 | 56509.33 | 0.053   | 0.053   | 4        | 9.89   | 98.8
Little: r/s*r_await + w/s*w_await = 9.89  (aqu-sz = 9.89)
```

`r/s x r_await + w/s x w_await` aynan `aqu-sz` ga teng (9.89): navbat o'rtacha 10 ga yaqin so'rov, har biri 0.053 ms yashaydi. Chuqurlik 16 bo'lsa ham navbat 9.89 bo'lishi mumkin: fio so'rovlarni bir vaqtda, lekin to'liq 16 ta emas, o'rtacha ancha kam saqlaydi. Bundan tashqari `%util` 98.8, ya'ni qurilma doim band, lekin bu hali "to'yingan" degani emas.

### To'yinish va %util: chuqurlik tekshiruvi

Chuqurlikni 1 dan 256 gacha oshirib, `iostat` bilan har holatni 3 soniya o'lchaymiz (4 KB tasodifiy o'qish, direct). Oxirgi ustun - tekshiruv: `r/s x r_await / 1000`, ya'ni Little qonunidan kutilgan navbat (await ikki xona aniqlikda, shuning uchun yaqin, aynan emas):

```bash
F=/tmp/l81/f.dat
printf '%-5s %9s %8s %8s %7s %6s\n' QD r/s r_await aqu-sz %util "r/s*r_await"
for qd in 1 4 16 64 256; do
  if [ $qd = 1 ]; then eng=psync; else eng=libaio; fi
  fio --name=qd$qd --filename=$F --size=512M --rw=randread --bs=4k --direct=1 --ioengine=$eng --iodepth=$qd --runtime=6 --time_based --output=/dev/null &
  sleep 1.5
  iostat -dxky vda 3 1 | awk -v qd=$qd '$1=="vda" {printf "%-5s %9.0f %8.2f %8.2f %7.1f %6.2f\n", qd, $2, $6, $22, $23, $2*$6/1000}'
  wait
done
```

```text
QD          r/s  r_await   aqu-sz   %util r/s*r_await
1         30221     0.03     0.90    89.7   0.91
4         80443     0.03     2.54    82.7   2.41
16       203418     0.05     9.95    92.5  10.17
64       314334     0.12    39.15    98.1  37.72
256      288853     0.57   164.52    94.9 164.65
```

Bu jadvalda uchta narsa ko'rinadi. Birinchi: QD=1 da qurilma 30221 IOPS berdi va `%util` 89.7% edi, QD=64 da 314334 IOPS (10 baravar ko'p) va `%util` 98.1%: bir xil "band" qurilma o'n baravar ko'p ishlay oldi, ya'ni 89.7% to'yinish emas edi. Ikkinchi: `aqu-sz` va oxirgi ustun mos (QD=64 da 39.15 va 37.72, QD=256 da 164.52 va 164.65). Uchinchi: QD=64 dan 256 ga o'tganda IOPS 314334 dan 288853 ga tushdi (o'smadi), `r_await` esa 0.12 dan 0.57 ms ga ko'tarildi, `aqu-sz` 39 dan 165 ga: navbat uzaydi, tezlik oshmaydi. Bu saturatsiya. QD=16 va 64 oralig'ida IOPS 203 mingdan 314 mingga o'sdi, kechikish 0.05 dan 0.12 gacha: tizza nuqtasi shu oraliqda. (Qiymatlar virtual diskda, yana boshqa jarayonlar bilan umumiy xost: har ishga tushirishda o'zgaradi.)

Shu qonuniyatni yopiq halqali modelda ko'ramiz: N ta so'rov doim navbatda, xizmat vaqti 33 mikrosekund, qurilma cheklovi 300 ming so'rov/s. Parametrlar yuqoridagi QD=1 va QD=64 o'lchovlaridan olingan, haqiqiy qurilma emas. Jadvalda modelning oxirida o'lchangan qiymatlar ham turibdi:

```os run
// Yopiq halqali model: N ta so'rov doim navbatda. Bitta so'rov xizmati S mikrosekund, qurilma cheklovi Xmax (so'rov/s).
// Parametrlar QD=1 o'lchovidan (30221 IOPS => ~33 us) va QD=64 plato'sidan (~300 ming) olingan, haqiqiy qurilma emas.
const S_US = 33, XMAX = 300_000;
const real: Record<number, [number, number]> = { 1: [30221, 0.03], 4: [80443, 0.03], 16: [203418, 0.05], 64: [314334, 0.12], 256: [288853, 0.57] };
const rows = [1, 4, 16, 64, 256].map((n) => {
  const iops = Math.min((n / S_US) * 1e6, XMAX);       // N/S gacha o'sadi, Xmax da to'xtaydi
  const awaitMs = (n / iops) * 1000;                    // Little qonunidan: kutish = N / tezlik
  return {
    QD: n,
    model_IOPS: Math.round(iops), model_await_ms: +awaitMs.toFixed(3), model_aqu_sz: n, model_util: "100%",
    real_IOPS: real[n][0], real_await_ms: real[n][1],
  };
});
os.table(rows);
```

```text
 QD  | model_IOPS | model_await_ms | model_aqu_sz | model_util | real_IOPS | real_await_ms
-----+------------+----------------+--------------+------------+-----------+---------------
 1   | 30303      | 0.033          | 1            | 100%       | 30221     | 0.03
 4   | 121212     | 0.033          | 4            | 100%       | 80443     | 0.03
 16  | 300000     | 0.053          | 16           | 100%       | 203418    | 0.05
 64  | 300000     | 0.213          | 64           | 100%       | 314334    | 0.12
 256 | 300000     | 0.853          | 256          | 100%       | 288853    | 0.57
```

Model sifat jihatdan to'g'ri: IOPS `N / S` gacha o'sib, cheklovda to'xtaydi, kutish `N / IOPS` bilan o'sadi, `%util` esa har qatorda 100%: u hech qachon ogohlantirmaydi. (Modelning kamchiligi: u QD=4 va 16 da IOPS'ni haddan oshiradi, real qurilma tizzaga tekis yetib bormaydi; shuning uchun raqamlarni emas, shaklni solishtiring.)

### PSI: vazifa to'xtash va qurilma bandligi

Ikkita bir xil kuchli yuk: bitta fio jarayoni libaio bilan 64 ta so'rovni parallel beradi va ikkinchisida 4 ta fio jarayoni psync (har biri bitta bloklovchi so'rov) ishlaydi. Skript har ishda PSI `total` ni ishdan oldin va keyin o'qib, oraliq ulushini hisoblaydi, `iostat` esa shu paytda qurilmaning holatini o'lchaydi:

```python
import subprocess, time
def tot():
    d = {}
    for line in open("/proc/pressure/io"):
        k, *kv = line.split(); d[k] = float(dict(x.split("=") for x in kv)["total"])
    return d
def run(name, extra):
    a = tot(); t0 = time.time()
    fio = subprocess.Popen(["fio", f"--name={name}", "--filename=/tmp/l81/f.dat", "--size=512M", "--rw=randread", "--bs=4k", "--direct=1",
                            "--runtime=5", "--time_based", "--group_reporting", "--output=/dev/null"] + extra)
    time.sleep(1.0)
    io = subprocess.run(["iostat", "-dxky", "vda", "3", "1"], capture_output=True, text=True).stdout.split("\n")
    row = [l.split() for l in io if l.startswith("vda")][0]
    fio.wait(); b = tot(); dt = time.time() - t0
    some = (b["some"] - a["some"]) / (dt * 1e6) * 100; full = (b["full"] - a["full"]) / (dt * 1e6) * 100
    print(f"{name:<22} r/s={float(row[1]):>7.0f} aqu-sz={float(row[21]):>6.2f} %util={float(row[22]):>5.1f}   PSI io some={some:>5.1f}% full={full:>5.1f}%")
run("libaio_qd64", ["--ioengine=libaio", "--iodepth=64"])
run("psync_4jobs", ["--ioengine=psync", "--numjobs=4"])
```

```text
libaio_qd64            r/s= 275139 aqu-sz= 33.39 %util= 99.7   PSI io some=  0.0% full=  0.0%
psync_4jobs            r/s=  84603 aqu-sz=  3.28 %util= 96.9   PSI io some= 58.2% full= 53.2%
```

Birinchi yuk 275 ming IOPS va `%util` 99.7%, lekin PSI `some` 0.0%: bu mashinada PSI hech qanday to'xtashni qayd qilmadi. Ikkinchi yuk 85 ming IOPS, `aqu-sz` 3.28, `%util` 96.9% va PSI `some` 58.2%, `full` 53.2%. Sabab: PSI vazifaning I/O uchun to'xtab qolgan vaqtini sanaydi. psync jarayoni har o'qishda bloklanadi, libaio jarayoni esa so'rovlarni topshirib, natijani kutadi va PSI uni to'xtagan vazifa deb hisoblamadi. Aniq mexanizmi (kernel manbasi bilan tekshirilmagan) ehtimol shuki, `io_getevents` kutishi I/O kutish (iowait) deb belgilanmaydi. Xulosa o'lchovdan: qurilma 99.7% band bo'lsa ham, PSI 0 chiqishi mumkin. PSI ilova va tizim to'xtayaptimi, `iostat` esa qurilma qanday ishlayapti degan savolga javob beradi, ikkalasi kerak.

`vmstat` ham xuddi shu farqni ko'rsatadi (har yuk 5 soniya, 1 soniyadan keyin 3 ta namuna, birinchi ikki qatorni tashlab):

```bash
for mode in "libaio --iodepth=64" "psync --numjobs=4"; do
  set -- $mode
  echo "== fio $mode"
  fio --name=vm --filename=/tmp/l81/f.dat --size=512M --rw=randread --bs=4k --direct=1 --ioengine=$1 $2 --runtime=5 --time_based --group_reporting --output=/dev/null &
  sleep 1
  vmstat 1 3 | awk 'NR==2 || NR>=4'
  wait
done
```

```text
== fio libaio --iodepth=64
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
 0  0      0 11577088 304016 3028376    0    0 1353912     0 10911 11038  4 20 76  0  0  0
 4  0      0 11547284 304016 3028464    0    0 1268400   592 11734 12718 32 20 48  0  0  0
== fio psync --numjobs=4
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
 2  3      0 11633544 304016 3029184    0    0 357836    84 90701 167971 17 31  2 51  0  0
 4  0      0 11620188 304016 3029200    0    0 322600   320 85129 150330 22 30  3 45  0  0
```

libaio ish `bi` 1.3 GB/s ni (KiB/s hisobida 1353912) o'qiyapti, lekin `b` 0, `wa` 0 va CPU `id` 76: iowait nol, chunki hech kim I/O uchun bloklanmadi. psync ishda `bi` 357836 KiB/s (4 baravar kam), lekin `b` 3, `wa` 51 va `id` 2. Demak `wa` yuqori yoki past bo'lishi disk to'yinganini emas, bloklanuvchi jarayonlar borligini bildiradi. (Qatorlar orasida ham farq bor: 1.35 GB/s va 1.27 GB/s; namunalar bir soniyalik.)

PSI trigger bilan bildirishnoma olish uchun `/proc/pressure/io` ni ochib, trigger yozamiz va `poll` bilan kutamiz. Xuddi shu psync yuk ostida:

```python
import os, select, subprocess, time
def psi():
    out = {}
    for line in open("/proc/pressure/io"):
        kind, *kv = line.split()
        out[kind] = {k: float(v) for k, v in (x.split("=") for x in kv)}
    return out
fd = os.open("/proc/pressure/io", os.O_RDWR | os.O_NONBLOCK)
os.write(fd, b"some 100000 2000000\0")           # 2 s oynada 100 ms 'some' stall bo'lsa uyg'ot
p = select.poll(); p.register(fd, select.POLLPRI)
a = psi(); t0 = time.time()
fio = subprocess.Popen(["fio", "--name=psi", "--group_reporting", "--filename=/tmp/l81/f.dat", "--size=512M", "--rw=randread", "--bs=4k", "--direct=1",
                        "--ioengine=psync", "--numjobs=4", "--runtime=5", "--time_based", "--output=/dev/null"])
events = []
while time.time() - t0 < 7.5:
    r = p.poll(250)
    if r:
        events.append((round(time.time() - t0, 1), r[0][1]))
fio.wait(); b = psi(); dt = time.time() - t0
print(f"trigger 'some 100000 2000000' hodisalari (sekund): {events}")
for k in ("some", "full"):
    d = b[k]["total"] - a[k]["total"]
    print(f"{k:4s} total oldin={a[k]['total']:.0f} keyin={b[k]['total']:.0f}  delta={d/1000:.0f} ms  -> {d / (dt * 1e6) * 100:.1f}% ({dt:.1f} s ichida)  avg10 keyin={b[k]['avg10']}")
```

```bash
python3 psi.py; cat /proc/pressure/io; cat /sys/fs/cgroup/unified/io.pressure
```

```text
trigger 'some 100000 2000000' hodisalari (sekund): [(0.7, 2), (2.8, 2), (4.8, 2), (6.8, 2)]
some total oldin=30589527 keyin=32498832  delta=1909 ms  -> 25.3% (7.5 s ichida)  avg10 keyin=12.74
full total oldin=26481588 keyin=27962903  delta=1481 ms  -> 19.7% (7.5 s ichida)  avg10 keyin=10.01
some avg10=12.74 avg60=5.30 avg300=2.83 total=32498832
full avg10=10.01 avg60=4.36 avg300=2.29 total=27962903
some avg10=12.74 avg60=5.30 avg300=2.83 total=32498832
full avg10=10.01 avg60=4.36 avg300=2.29 total=27962903
```

Trigger har 2 soniyada bir marta (oyna bo'yicha cheklov) POLLPRI (qiymat 2) hodisasini berdi, yuk davom etgan paytda. Ikkinchi qator ko'rsatadi: `some` jami o'sish 1909 ms (7.5 soniyalik oraliqda 25.3%), `full` 1481 ms. `cat /proc/pressure/io` hozirgi `avg10`, `avg60` va `avg300` ni (avg10 yuk tugagandan keyin ham hali yuqori) ko'rsatadi. cgroup2 ildizidagi `io.pressure` aynan shu sonlarni beradi: servis bo'yicha PSI shu fayllar orqali olinadi. PSI bu mashinadagi barcha jarayonlarning to'xtashini qo'shadi: umumiy xostda boshqa yuk bo'lsa, `total` bizning yukdan ko'proq o'sishi mumkin.

`iostat` ning birinchi hisoboti, `-y`siz (faqat tanlangan ustunlar):

```bash
iostat -dxk vda 1 2 | awk '$1=="Device" && !h {h=1; printf "%-7s %9s %7s %8s %8s %7s\n",$1,$2,$6,$8,$22,$23} $1=="vda" {printf "%-7s %9s %7s %8s %8s %7s\n",$1,$2,$6,$8,$22,$23}'
```

```text
Device        r/s r_await      w/s   aqu-sz   %util
vda       4281.85    0.13   363.84     0.62    3.39
vda          0.00    0.00     5.00     0.00    0.00
```

Birinchi qator yuklanishdan beri o'rtacha (4281.85 o'qish/s, `%util` 3.39), ikkinchisi so'nggi soniya (0.00). Bu farqni bilmaslik tez-tez noto'g'ri xulosaga olib keladi, shuning uchun skriptlarda `-y` ishlating.

### PSI modeli

PSI'ning `some` va `full` ma'nosini modelda tekshiramiz. To'rt vazifa, har tick'da R (ishlayapti), S (I/O'da to'xtagan) yoki I (boshqa sababga ko'ra uxlayapti, faol hisoblanmaydi). `some` kamida bitta S bo'lgan tick'lar ulushi, `full` faol (R yoki S) vazifalarning hammasi S bo'lgan tick'lar ulushi:

```os run
// PSI modeli: 4 ta vazifa, har tick'da holat: R (ishlayapti), S (I/O'da to'xtagan), I (boshqa sababga ko'ra uxlayapti, hisobga olinmaydi).
// some: kamida bitta vazifa to'xtagan tick'lar ulushi; full: faol (R yoki S) vazifalarning hammasi to'xtagan tick'lar ulushi.
function psi(tasks: string[]) {
  const n = tasks[0].length;
  let some = 0, full = 0;
  for (let t = 0; t < n; t++) {
    const col = tasks.map((s) => s[t]);
    const stalled = col.filter((c) => c === "S").length;
    const active = col.filter((c) => c === "R" || c === "S").length;
    if (stalled > 0) some++;
    if (active > 0 && stalled === active) full++;
  }
  return { some: +((some / n) * 100).toFixed(0), full: +((full / n) * 100).toFixed(0) };
}
const scenarios: Record<string, string[]> = {
  "bitta vazifa doim to'xtaydi, qolganlari ishlaydi": ["SSSSSSSSSS", "RRRRRRRRRR", "RRRRRRRRRR", "RRRRRRRRRR"],
  "vazifalar navbat bilan to'xtaydi, doim bittasi ishlaydi": ["SSRRRRRRRR", "RRRSSRRRRR", "RRRRRRSSRR", "RRRRRRRRRS"],
  "hammasi birga 5 tick to'xtaydi, keyin ishlaydi": ["SSSSSRRRRR", "SSSSSRRRRR", "SSSSSRRRRR", "SSSSSRRRRR"],
  "vazifalar I/O kutadi, lekin hisobga olinmaydi (I)": ["IIIIIIIIII", "IIIIIIIIII", "IIIIIIIIII", "IIIIIIIIII"],
};
os.table(Object.entries(scenarios).map(([nom, t]) => ({ holat: nom, ...psi(t) })));
```

```text
 holat                                                   | some | full
---------------------------------------------------------+------+------
 bitta vazifa doim to'xtaydi, qolganlari ishlaydi        | 100  | 0
 vazifalar navbat bilan to'xtaydi, doim bittasi ishlaydi | 70   | 0
 hammasi birga 5 tick to'xtaydi, keyin ishlaydi          | 50   | 50
 vazifalar I/O kutadi, lekin hisobga olinmaydi (I)       | 0    | 0
```

Bitta vazifa doim to'xtasa `some` 100% va `full` 0%: tizim hali ishlayapti, faqat bitta vazifa aziyat chekyapti. Vazifalar navbat bilan to'xtaganda `some` 70%, `full` 0%. Hamma birga 5 tick to'xtasa `some` va `full` ikkalasi 50%: CPU behuda ketayotgan vaqt. Oxirgi qatorda hamma kutadi, lekin hisobga olinmaydigan holatda: PSI 0.

### Mashq: ikki surat farqidan iostat qatori

`iostat(prev, cur, dtSec)` funksiyasini yozing. `prev` va `cur` diskstats'ning 17 maydonli massivlari (`name` va major/minor olib tashlangan). Natija: `r_s`, `w_s`, `r_await`, `w_await` (ms), `aqu_sz`, `util` (%), hammasi 2 xona aniqlikgacha yaxlitlangan (`r2` yordamchi berilgan). Qoidalar: so'rov bo'lmaganda `await` 0; `util` 100 dan oshmaydi; biror hisoblagich kamaygan bo'lsa (reset, hujjat maslahat beradi) `null` qaytariladi. Starter faqat `r_s` ni hisoblaydi:

```os run
type Row = { r_s: number; w_s: number; r_await: number; w_await: number; aqu_sz: number; util: number };
const r2 = (x: number) => Math.round(x * 100) / 100;

function iostat(prev: number[], cur: number[], dtSec: number): Row | null {
  // maydonlar: 0 o'qish, 3 o'qish ms, 4 yozish, 7 yozish ms, 9 io_ticks ms, 10 time_in_queue ms
  // TODO: r/s, w/s, r_await, w_await, aqu-sz va %util'ni hisoblang; reset bo'lsa null
  return { r_s: r2((cur[0] - prev[0]) / dtSec), w_s: 0, r_await: 0, w_await: 0, aqu_sz: 0, util: 0 };
}

const z = new Array(17).fill(0);
const c = [...z]; c[0] = 1000; c[3] = 20000; c[4] = 500; c[7] = 5000; c[9] = 900; c[10] = 12000;
console.log(iostat(z, c, 2));
```

```os test
check("2 soniya: 500 r/s, 250 w/s, await 20 va 10 ms, aqu-sz 6, util 45", () => {
  const z = new Array(17).fill(0); const c = [...z];
  c[0] = 1000; c[3] = 20000; c[4] = 500; c[7] = 5000; c[9] = 900; c[10] = 12000;
  const r = iostat(z, c, 2);
  return !!r && r.r_s === 500 && r.w_s === 250 && r.r_await === 20 && r.w_await === 10 && r.aqu_sz === 6 && r.util === 45;
});
check("so'rov yo'q: hammasi 0, await ham 0", () => {
  const z = new Array(17).fill(5);
  const r = iostat(z, [...z], 1);
  return !!r && r.r_s === 0 && r.w_s === 0 && r.r_await === 0 && r.w_await === 0 && r.aqu_sz === 0 && r.util === 0;
});
check("util 100 dan oshmaydi", () => {
  const z = new Array(17).fill(0); const c = [...z];
  c[0] = 10; c[3] = 10; c[9] = 2100;
  const r = iostat(z, c, 2);
  return !!r && r.util === 100;
});
check("faqat yozuv: r_await 0, w_await 4 ms", () => {
  const p = new Array(17).fill(100); const c = [...p];
  c[4] += 50; c[7] += 200; c[9] += 250; c[10] += 400;
  const r = iostat(p, c, 0.5);
  return !!r && r.r_s === 0 && r.r_await === 0 && r.w_s === 100 && r.w_await === 4 && r.aqu_sz === 0.8 && r.util === 50;
});
check("reset: hisoblagich kamaysa null", () => {
  const p = new Array(17).fill(100); const c = [...p];
  c[0] = 7;
  return iostat(p, c, 1) === null;
});
check("kasr natija 2 xonaga yaxlitlanadi", () => {
  const z = new Array(17).fill(0); const c = [...z];
  c[0] = 3; c[3] = 10; c[10] = 7000;
  const r = iostat(z, c, 3);
  return !!r && r.r_s === 1 && r.r_await === 3.33 && r.aqu_sz === 2.33;
});
```

## Qachon qo'llamaslik kerak

`%util` ni sig'im ko'rsatkichi sifatida ishlatmang. Parallel qurilmalarda (SSD, NVMe, RAID, bulut disklari) u "kamida bitta so'rov bor vaqt" ulushi, to'yinish belgisi emas: QD=1 da 89.7%, QD=64 da 98.1% va IOPS 10 baravar farq qildi. To'yinishni `aqu-sz` va `await` ning IOPS tekis bo'lganda o'sishi bilan aniqlang. Shuningdek, `iostat` ning `await` ustuni o'rtacha: p99 va p99.9 kechikishlar hech qachon undan ko'rinmaydi (fio `clat` foizlari yoki eBPF asboblari, 109-dars, kerak). Katta so'rovlar tabiiy ravishda uzoqroq bajariladi, shuning uchun `await` ni `rareq-sz` bilan birga o'qing.

`iowait` (`wa`) va `b` ustunini disk muammosi ogohlantirishi sifatida ishlatmang: libaio yukida u nol, psync yukida 51% bo'ldi, qurilma esa har ikkisida band edi. PSI vazifalar aziyatini ko'rsatadi, lekin qaysi diskdan ekanini aytmaydi va asinxron I/O'da nolga yaqin bo'lishi mumkin. Bitta ko'rsatkich bilan qaror qilmang: USE method (106-dars) har resurs uchun utilization, saturation va errors'ni birga ko'rishni talab qiladi.

Hisoblagichlar bilan o'z kodingizni yozsangiz: reset'ni aniqlang, oraliqni bir soniyadan qisqa qilmang va bir qurilma bo'yicha o'qish ham yozishni alohida o'qing (aralash `await` qiymati noaniq).

## Production'da

Birinchi qadam: `iostat -dxzky 1` (yoki `-d -x -k -z -y`: nol faol qurilmalarni yashiradi, birinchi hisobotni tashlaydi) va `vmstat 1`. Ustunlar tartibi: `rareq-sz` va `wareq-sz` so'rov o'lchamini (79-dars merge, 80-dars readahead), `r_await` va `w_await` kechikishni, `aqu-sz` navbatni, `%util` bandlikni beradi. Ikkinchi qadam: `/proc/pressure/io` va servis cgroup'idagi `io.pressure` ni vaqt qatori sifatida yig'ish (Prometheus node exporter kabi agentlar `total` hisoblagichini oladi). Triggerlar `poll`/`epoll` bilan yuk tashlash yoki past ustuvorlikdagi batch ishni to'xtatish uchun mos (hujjat shuni tavsiya qiladi). Bu mashinada imtiyozsiz jarayon uchun oyna 2 soniyaning karrali bo'lishi kerakligini unutmang.

Chegaralarni o'zingizning bazaviy chizig'ingizga qarab belgilang: bu darsda universal "xavfli `await`" yoki "xavfli PSI" qiymati yo'q, chunki u qurilma turiga (bulut diski, NVMe, aylanuvchi RAID) bog'liq. Tartib: avval PSI yoki ilova kechikishi ogohlantiradi, so'ng `iostat` da IOPS tekis bo'lib `aqu-sz` va `await` o'sganini va `rareq-sz` o'zgarishini tekshirasiz, so'ng sababni (yuk, merge, readahead, scheduler) 79-80 darslardagi asboblar bilan izlaysiz. Fon backup yoki katta skan tugagandan keyin ham PSI'ning `avg60` va `avg300` qiymatlari yuqori turadi: vaqt oralig'ini o'qing.

## Xulosa

- `iostat` hisoblagich emas, hisob: u `/proc/diskstats` ning ikki surati farqini vaqtga bo'ladi (`r/s`, `rareq-sz`, `r_await`, `aqu-sz`, `%util` formulalari qayta hisoblashda iostat bilan mos tushdi).
- `await` so'rovning blok qatlamiga kirganidan tugaganigacha vaqti (navbatni ham o'z ichiga oladi); `aqu-sz = r/s x r_await + w/s x w_await` Little qonuni bo'yicha (9.89 ga 9.89).
- `%util` "kamida bitta so'rov bor" vaqt ulushi: parallel qurilmada 89.7% da 30 ming IOPS, 98.1% da 314 ming IOPS; to'yinish belgisi: IOPS tekis, `await` va `aqu-sz` o'sadi (QD=64 dan 256 ga: 0.12 dan 0.57 ms).
- PSI `/proc/pressure/io`: `some` va `full` vazifalar to'xtagan vaqt ulushi (`total` mikrosekundda); libaio yukida qurilma 99.7% band bo'lsa ham `some` 0.0%, psync yukida 58.2%.
- `wa` va `b` bloklanuvchi jarayonlarni ko'rsatadi, disk to'yinishini emas; hisoblagichlar reset bo'lishi mumkin, birinchi `iostat` hisoboti yuklanishdan beri o'rtacha, shuning uchun `-y` ishlating.
- Qaror bir ko'rsatkichdan emas: PSI (vazifalar), iostat (qurilma), so'rov o'lchami va fio yoki eBPF kechikish foizlari birga o'qiladi.
