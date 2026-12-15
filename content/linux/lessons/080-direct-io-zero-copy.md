---
n: 80
slug: direct-io-zero-copy
title: Direct I/O, readahead va zero-copy (sendfile, splice)
summary: 'Fayl I/O''ning uch yo''li: buffered (page cache), O_DIRECT va mmap. O_DIRECT alignment qoidalari (statx STATX_DIOALIGN, offset va uzunlik bo''yicha EINVAL) haqiqiy sinovlarda ko''rsatiladi, dd iflag=direct va oflag=direct o''lchovlari sahifa keshi (Cached +512 MB yoki +0) va so''rov kechikishini ochadi. Readahead posix_fadvise bilan boshqariladi: NORMAL 518 so''rov, SEQUENTIAL 264, RANDOM 16384. sendfile va splice read+send''dan farqi (512 MB uchun 16384 chaqiruv o''rniga 1, user space orqali o''tadigan bayt 1024 MB o''rniga 0) o''lchanadi; non-blocking socketda qisman yuborish va EAGAIN ko''rsatiladi, Node.js''da fs.copyFile copy_file_range, stream.pipe esa read/write ishlatishi izdan ko''rinadi. Modellarda readahead oynasi va nol-nusxa hisobi, mashqda O_DIRECT uchun alignRange yoziladi.'
duration: 60
sources:
- id: man-open
  note: 'open(2): O_DIRECT, alignment cheklovlari, EINVAL yoki buffered''ga qaytish, STATX_DIOALIGN (6.1), fork va aralash I/O ogohlantirishlari'
- id: man-sendfile
  note: 'sendfile(2): kernel ichida nusxa, qisman yuborish, 0x7ffff000 chegarasi, EAGAIN, EINVAL/ENOSYS bo''lsa read/write''ga qaytish'
- id: man-splice
  note: 'splice(2): bir tomoni pipe bo''lishi shart, user space nusxasisiz ko''chirish, SPLICE_F_MOVE (2.6.21 dan beri no-op)'
- id: man-madvise
  note: 'madvise(2): MADV_SEQUENTIAL, MADV_RANDOM, MADV_WILLNEED, MADV_DONTNEED ma''nosi mmap qilingan fayl uchun'
quiz:
- q: O_DIRECT bilan ochilgan faylda `pread(fd, buf, 100, 0)` `EINVAL` qaytardi. Sinovda 512 baytlik so'rov ishladi. Eng to'g'ri tuzatish?
  options:
  - '`O_SYNC` flagini ham qo''shish, shunda kernel nomuvofiq o''lchamni o''zi to''g''rilaydi'
  - 'offset, uzunlik (va bufer adresi) qurilmaga mos qadamga tekislash: `statx(STATX_DIOALIGN)` bergan qiymatlar (bu yerda 512) bo''yicha kattaroq tekis oraliqni o''qib, kerakli qismini kesib olish'
  - '`EINVAL` ni e''tiborsiz qoldirib qayta urinish, chunki u vaqtinchalik xato'
  - Faylni O_DIRECT'siz qayta ochish mumkin emas, shuning uchun uzunlikni 100 dan 1 baytga kamaytirish
  answer: 1
  explain: 'man open: O_DIRECT offset, uzunlik va bufer adresiga alignment cheklovi qo''yishi mumkin; mos kelmasa so''rov `EINVAL` bilan yiqiladi yoki buffered I/O''ga qaytadi (fayl tizimiga va yadroga bog''liq). Linux 6.1 dan beri cheklov `statx` + `STATX_DIOALIGN` bilan so''raladi. Darsdagi sinovda len=100 va offset=100 `EINVAL` berdi, 512 ga karralilari ishladi. `O_SYNC` alignment''ga aloqasiz, `EINVAL` doimiy xato, bir baytga qisqartirish esa eng noto''g''ri tekislik.'
- q: '`dd oflag=direct bs=4k count=16384` 0.63 s (107 MB/s), `bs=1M count=64` esa 0.054 s (1.2 GB/s) oldi. 4 KB variantda har yozuvga o''rtacha qancha vaqt ketdi va asosiy sabab nima?'
  options:
  - 'Qariyb 38 mikrosekund: har yozuv sinxron bitta so''rov bo''lib, oldingisi tugamaguncha keyingisi boshlanmaydi, shuning uchun vaqt = so''rovlar soni x kechikish'
  - 'Qariyb 0.6 sekund: dd sekin ishlaydi'
  - 'Qariyb 38 millisekund: disk aylanuvchi bo''lgani uchun'
  - 'Hech qancha: kesh yozuvni yutib yuboradi'
  answer: 0
  explain: 0.629 s / 16384 = 38.4 us. O_DIRECT yozuvi page cache'ga yig'ilmaydi (birlashtiruvchi writeback yo'q), har `write` bitta alohida so'rov va chaqiruvchi tugashini kutadi. 1 MB bo'laklarda atigi 64 ta kutish bor. Millisekund javobi qurilma turiga zid (tasodifiy o'qish ketma-ketdan sekin emas edi), oxirgi variant esa O_DIRECT ma'nosiga ziddir.
- q: Ilova 64 MB faylni 4 KB'lik `pread` bilan ketma-ket o'qiydi. `posix_fadvise(RANDOM)` bilan diskka 16384 ta 4 KB so'rov bordi, odatiy rejimda esa 518 ta ~127 KB so'rov. Qaysi dastur uchun `RANDOM` to'g'ri tanlov?
  options:
  - Log faylni boshidan oxirigacha o'qiydigan arxivator uchun
  - Video faylni ketma-ket uzatadigan statik server uchun
  - 'Katta fayl ichidagi tasodifiy 4 KB sahifalarni o''qiydigan va keshni o''zi boshqaradigan ma''lumotlar bazasi uchun: har sahifaga 128 KB readahead isrof va keshni to''ldiradi'
  - 'Hech qaysi dastur uchun: RANDOM diskni sekinlashtiradi'
  answer: 2
  explain: 'man posix_fadvise (Linux): NORMAL readahead oynasini qurilma default''iga qo''yadi, SEQUENTIAL uni ikki baravar qiladi, RANDOM readahead''ni butunlay o''chiradi. Tasodifiy 4 KB o''qishda katta oyna foydasiz: har o''qishga 128 KB diskdan keladi va foydali keshni siqib chiqaradi. Ketma-ket yuklar uchun esa SEQUENTIAL yoki NORMAL kerak (264 so''rov, 249 KB; 518 so''rov, 127 KB).'
- q: 512 MB faylni non-blocking TCP socketga `sendfile(s, fd, &off, qolgan)` bilan yuborishda 63 chaqiruvdan 31 tasi `EAGAIN`, 31 tasi qisman natija (kamroq bayt) qaytardi. Kodda nima bo'lishi shart?
  options:
  - Birinchi qisman natijada yuborishni to'xtatish, chunki fayl tugagan
  - Qisman natijani xato deb hisoblab qayta urinmaslik
  - Har chaqiruvdan keyin `fsync(fd)` chaqirish
  - Qaytgan bayt sonini offset va qolganga qo'shib sikl davom ettirish; `EAGAIN`da `POLLOUT` (yoki epoll) bilan socket yozishga tayyor bo'lishini kutib, qayta urinish
  answer: 3
  explain: 'man sendfile: muvaffaqiyatli chaqiruv so''ralganidan kam bayt yuborishi mumkin, chaqiruvchi qayta urinishi kerak; `EAGAIN` non-blocking socketda yozuv bloklanishini bildiradi. Blocking socketda esa o''lchovda butun 512 MB bitta chaqiruvda ketdi. `fsync` socketga aloqasiz. Birinchi va ikkinchi variantlar ma''lumotni yo''qotadi.'
- q: 512 MB uchun `read+send` (64 KB bo'laklar) sys vaqti qariyb 214 ms, `sendfile` qariyb 152 ms va user space orqali o'tgan bayt 1024 MB va 0 MB bo'ldi. 'Zero-copy' haqida nima to'g'ri?
  options:
  - Ma'lumot hech qayerda nusxalanmaydi, hatto kernel ichida ham
  - sendfile ma'lumotni kernel va user space o'rtasida ko'chirmaydi (nusxa kernel ichida bajariladi); nusxalarning umumiy soni nolga tushmaydi, tejash user/kernel chegarasidan o'tishda va syscall'larda
  - sendfile faqat NIC DMA ishlatganda ishlaydi, aks holda read+send'ga o'tadi
  - sendfile faylni xotiraga ko'chirib, keyin o'chiradi
  answer: 1
  explain: 'man sendfile: nusxa kernel ichida bajariladi, shuning uchun u read+write''dan samaraliroq (ma''lumot user space''ga va undan qaytib o''tmaydi). Bu ''nol nusxa'' emas: sahifa keshidan socket buferiga kernel o''zi o''tkazadi. O''lchovda user vaqti 0, syscall soni 16384 o''rniga 1, sys vaqti ham kamaydi. DMA haqidagi va xotiraga ko''chirish haqidagi variantlar mexanizmni noto''g''ri tasvirlaydi.'
- q: 'Node.js''da `fs.copyFileSync` 512 MB faylni nusxaladi: strace faqat 1 ta `copy_file_range` (va bir nechta boshqa chaqiruvlar) ko''rsatdi. Xuddi shu fayl `createReadStream().pipe(socket)` bilan yuborilganda 16396 ta `write` chiqdi. Xulosa?'
  options:
  - Ikkala holat ham bir xil mexanizm ishlatadi, farq strace hisobida
  - copyFileSync xotira ichida 512 MB bufer ajratadi
  - copyFile fayldan faylga ko'chirishni kernelning o'ziga topshiradi (user space orqali o'tmaydi), stream.pipe esa ma'lumotni JS buferlariga o'qib, socket'ga yozadi; Node'ning stream pipe yo'lida sendfile yo'q
  - stream.pipe `sendfile` ishlatadi, strace uni `write` deb ko'rsatadi
  answer: 2
  explain: 'man copy_file_range: fayllar orasida kernel ichidagi nusxa, user space''ga o''tmasdan. Izda copyFile uchun 1 ta `copy_file_range`, stream uchun esa o''nlab ming `read`/`write` chiqdi va `sendfile` chaqiruvi umuman ko''rinmadi. Shuning uchun katta statik fayllarni yuborishda user space buferlari orqali o''tish CPU''ni ko''proq oladi. Qolgan variantlar izga zid.'
- q: Ma'lumotlar bazasi 16 GB mashinada 10 GB o'z bufer pulini ushlaydi, lekin jadval fayllarini oddiy (buffered) I/O bilan o'qiydi. Asosiy muammo va to'g'ri yondashuv qaysi?
  options:
  - 'Muammo yo''q: sahifa keshi bufer pulni tezlashtiradi, shuning uchun O_DIRECT har doim zarar'
  - O_DIRECT yoqilsa, fayllarni `mmap` bilan ham o'qish xavfsiz bo'ladi
  - O_DIRECT'ni yoqib, bir faylga buffered va direct yozuvlarni aralash ishlatish eng tez variant
  - Ma'lumot ikki marta keshlanadi (bufer pul va sahifa keshi); `O_DIRECT` ikkinchi nusxani olib tashlaydi, lekin keshni, readahead va alignment'ni ilovaning o'zi zimmasiga oladi va man open uni 'sukut bo'yicha o'chiq performance opsiyasi' deb tavsiya qiladi
  answer: 3
  explain: 'Buffered I/O''da bir xil ma''lumot DB''ning bufer pulida ham, sahifa keshida ham turadi. O_DIRECT ikkinchisini chetlab o''tadi, lekin man open ogohlantiradi: bu sukut bo''yicha o''chiq tursin, alignment cheklovlari bor, buffered va direct''ni (va mmap''ni) bir faylda aralashtirmaslik kerak. ''Muammo yo''q'' deyish ikki marta keshlashni ko''rmaydi, mmap bilan aralashtirish va bir faylda buffered hamda direct yozuvni aralash ishlatish esa man''dagi ogohlantirishlarga zid.'
task:
  title: O_DIRECT uchun diapazonni tekislash
  prompt: |
    O_DIRECT bilan faylning `[offset, offset+len)` baytlarini o'qimoqchisiz, lekin qurilma `block` baytga (masalan 512 yoki 4096) tekis so'rov talab qiladi. `alignRange(offset, len, block)` funksiyasi tekis oraliqni va undan kerakli qismni kesib olish uchun ma'lumotni hisoblasin:

    - `start`: `offset` ni pastga `block` ga karralilikka yaxlitlash;
    - `length`: `offset + len` ni yuqoriga `block` ga yaxlitlab, `start` dan masofa;
    - `skip`: tekis oraliq boshidan kerakli qism boshigacha bayt soni (`offset - start`);
    - `rmw`: yozuv uchun read-modify-write kerakmi, ya'ni `offset` yoki `offset + len` `block` ga karrali emasmi (`true`/`false`).

    `len === 0` bo'lsa `length` ham 0, `rmw` false.
  lang: ts
  starter: |
    type Aligned = { start: number; length: number; skip: number; rmw: boolean };

    function alignRange(offset: number, len: number, block: number): Aligned {
      // TODO: start pastga, oxiri yuqoriga yaxlitlanadi; skip va rmw'ni hisoblang
      return { start: offset, length: len, skip: 0, rmw: false };
    }

    console.log(alignRange(1000, 100, 512));
  solution: |
    type Aligned = { start: number; length: number; skip: number; rmw: boolean };

    function alignRange(offset: number, len: number, block: number): Aligned {
      if (len === 0) return { start: Math.floor(offset / block) * block, length: 0, skip: offset - Math.floor(offset / block) * block, rmw: false };
      const start = Math.floor(offset / block) * block;
      const end = Math.ceil((offset + len) / block) * block;
      return { start, length: end - start, skip: offset - start, rmw: offset % block !== 0 || (offset + len) % block !== 0 };
    }

    console.log(alignRange(1000, 100, 512));
  solutionNotes: |
    - Boshlanish pastga (`floor`), oxiri yuqoriga (`ceil`) yaxlitlanadi, shunda tekis oraliq so'ralgan baytlarni to'liq qoplaydi. Foydalanuvchi baytlari `buf[skip .. skip + len]` da yotadi.
    - `rmw` faqat yozuvga tegishli: chekka bloklar to'liq yozilmasa, kernel bu baytlarni o'zi ham yozmaydi, shuning uchun avval tekis blokni o'qib, o'zgartirib, qayta yozish kerak.
    - Misol: `alignRange(1000, 100, 512)`: boshi 512, oxiri `ceil(1100 / 512) * 512 = 1536`, uzunligi 1024, `skip` 488.
    - `len === 0` alohida holat: tekis oraliq kerak emas, `length` 0 bo'lishi shart.
  checklist:
  - '`start` pastga, tekis oraliq oxiri yuqoriga yaxlitlanadi'
  - '`skip = offset - start` va foydalanuvchi baytlari tekis oraliq ichida to''liq yotadi'
  - '`rmw` faqat chekkalardan biri `block` ga karrali bo''lmaganda true'
  - '`len === 0` uchun `length` 0 va `rmw` false'
---

## Muammo

Node.js'da statik fayllar uzatadigan servis yozdingiz: `fs.createReadStream(path).pipe(res)`. 2 GB'lik video yuborilganda CPU yuklanishi g'alati baland, `strace -c` esa o'nlab ming `read` va `write` ko'rsatadi. Boshqa jamoa ma'lumotlar bazasi ustida ishlaydi: u 10 GB'lik bufer pulini o'zi boshqaradi, lekin `free` da sahifa keshi ham to'lib ketgan, tungi backup esa issiq sahifalarni keshdan siqib chiqaradi. Uchinchi jamoa `O_DIRECT` yoqmoqchi bo'ldi va birinchi `pread(fd, buf, 100, 0)` darhol `EINVAL` berdi.

Bu uch holat bitta savolga borib taqaladi: ma'lumot diskdan tarmoqqacha qaysi yo'ldan o'tadi va kim (kernel yoki ilova) qaysi qadamda nusxa oladi, keshlaydi va oldindan o'qiydi? Bu darsda uch narsani o'lchaymiz: `O_DIRECT` qachon va qanday qoidalar bilan ishlaydi, readahead'ni kernel qanday boshqaradi va `sendfile`, `splice` hamda `copy_file_range` user space nusxasini qanday olib tashlaydi. Sahifa keshining o'zi 45-darsda, `fd` va open file description 65-darsda, blok qatlami 79-darsda bo'lgan edi.

## Asosiy g'oya

### Uch yo'l: buffered, direct va mmap

Oddiy `read` va `write` buffered: ma'lumot sahifa keshiga tushadi, ilova nusxasi keshdan olinadi, yozuv esa keshda to'planib keyin writeback bilan diskka ketadi. Bu yo'lda ikki foyda bor: takror o'qish keshdan (diskka bormasdan) bajariladi va yozuvlar birlashtirilib katta so'rovga aylanadi. `O_DIRECT` bu keshni chetlab o'tadi: man open ta'rifi bo'yicha fayl I/O'si "to'g'ridan-to'g'ri foydalanuvchi buferlariga/buferlaridan" bajariladi. `mmap` esa uchinchi yo'l: fayl sahifalari ilova manzil fazosiga ulanadi, nusxa umuman bo'lmaydi, lekin sahifa xatosi (page fault) va keshdagi sahifa hayoti bilan ishlashga to'g'ri keladi.

Muhim ogohlantirish shu man'ning o'zida: umuman olganda `O_DIRECT` samaradorlikni pasaytiradi va faqat ilova o'z keshini boshqaradigan maxsus holatlarda foydali. Hujjat uni "sukut bo'yicha o'chiq performance opsiyasi" sifatida ko'rishni tavsiya qiladi. Darsda buni o'lchov bilan ko'ramiz.

### Readahead: oldindan o'qish

Ketma-ket o'qiyotgan jarayon har 4 KB uchun diskka borsa, kechikish ko'payib ketardi. Kernel ketma-ket naqshni payqasa, keyingi sahifalarni so'ralmasdan oldin keshga o'qib qo'yadi. Oyna o'lchami qurilma bo'yicha `read_ahead_kb` bilan chegaralanadi (bizda 128 KB). Natijada 131072 ta 4 KB `read()` qurilmada 4101 ta 128 KB so'rov bo'ldi: bu natijani 79-darsda ko'rgan edik. Ilova oynaga ta'sir qiladi: `posix_fadvise` NORMAL, SEQUENTIAL yoki RANDOM deb aytib, `readahead(2)` bilan oldindan so'rab, `madvise` bilan mmap qilingan hudud haqida maslahat berib.

### Nol-nusxa: kernel ichida ko'chirish

`read` + `write` ma'lumotni ikki marta user/kernel chegarasidan o'tkazadi: avval kernel buferidan ilova buferiga, keyin yana kernelga. `sendfile(2)` hujjatga ko'ra nusxani kernel ichida bajaradi va shuning uchun `read`+`write` kombinatsiyasidan samaraliroq. `splice(2)` shu g'oyani umumlashtiradi: ikkita fd o'rtasida (kamida bittasi pipe bo'lishi shart) user space orqali o'tmasdan ma'lumot ko'chiradi. `copy_file_range(2)` esa ikki fayl o'rtasida kernel ichidagi nusxa. "Nol-nusxa" nomi yarim to'g'ri: tejaladigan narsa user/kernel chegarasidan o'tish va syscall'lar, kernel ichidagi sahifalarni socket buferiga o'tkazish esa qoladi.

## Chuqurroq: O_DIRECT, readahead va sendfile qoidalari

### O_DIRECT qoidalari

man open (NOTES) `O_DIRECT` ning cheklovlarini ochiq aytadi. Offset, uzunlik va bufer adresiga alignment talabi qo'yilishi mumkin; talab fayl tizimi va yadro versiyasiga bog'liq va umuman bo'lmasligi ham mumkin. Mos kelmagan so'rov yo `EINVAL` bilan yiqiladi, yo buffered I/O'ga qaytadi. Tarix: Linux 2.4 da ko'p fayl tizimlari fayl tizimi bloki (odatda 4096) ga karralilikni talab qilgan, 2.6.0 da talab blok qurilmaning mantiqiy blokigacha (odatda 512) yumshatilgan. Linux 6.1 dan beri `statx(2)` ning `STATX_DIOALIGN` flagi bilan faylning O_DIRECT qo'llab-quvvatlashi va alignment'ini so'rash mumkin; flag hamma fayl tizimida ham ishlamaydi.

Yana beshta ogohlantirish: `O_DIRECT` I/O'ni xususiy mapping bufer bilan `fork` bilan bir vaqtda ishga tushirmaslik (ma'lumot buzilishi mumkin); bir fayl va bir baytlar oralig'ida buffered va direct I/O'ni aralashtirmaslik, `mmap` bilan ham; NFS'da xatti-harakat boshqacha (sahifa keshi faqat mijozda chetlab o'tiladi, server keshlashi mumkin); `O_DIRECT` ham o'zi bilan `O_SYNC` kafolatini bermaydi (ma'lumot va kerakli metadata yetib borishi uchun `O_SYNC` kerak); va fayl tizimi flagni qo'llamasa `open` o'zi `EINVAL` beradi.

### Readahead boshqaruvi

Ikkita sysfs fayli oyna chegarasini belgilaydi: `/sys/block/<disk>/queue/read_ahead_kb` (hujjat: shu qurilmadagi fayl tizimlari uchun maksimal kilobayt) va `/sys/class/bdi/<bdi>/read_ahead_kb` (oyna o'lchami kilobaytda). Bizda ikkalasida ham 128. Ilova darajasida man posix_fadvise Linux uchun aniq aytadi: `POSIX_FADV_NORMAL` oynani qurilma default'iga qo'yadi, `POSIX_FADV_SEQUENTIAL` uni ikki baravar qiladi, `POSIX_FADV_RANDOM` fayl readahead'ni butunlay o'chiradi. O'zgarish butun faylga ta'sir qiladi, lekin shu fayl bilan ochilgan boshqa descriptor'larga emas. `madvise` mmap qilingan hudud uchun xuddi shunday: `MADV_SEQUENTIAL` agressiv oldindan o'qish va tez bo'shatishni, `MADV_RANDOM` readahead foydasizligini, `MADV_WILLNEED` yaqin kelajakda kirishni, `MADV_DONTNEED` esa hududni vaqtincha kerak emasligini bildiradi.

### sendfile va splice semantikasi

`sendfile` bir marta hamma so'ralganni yuborishga majbur emas. Hujjat qaytish qiymati haqida: muvaffaqiyatli chaqiruv so'ralganidan kam bayt yozishi mumkin, chaqiruvchi qayta urinishga tayyor bo'lishi kerak. Bir chaqiruv ko'pi bilan 0x7ffff000 (2147479552) bayt ko'chiradi. `in_fd` `mmap` o'xshash operatsiyani qo'llashi shart (socket bo'la olmaydi); `EINVAL` yoki `ENOSYS` bo'lsa ilova `read`/`write`ga qaytishi tavsiya etiladi. Non-blocking socketda `EAGAIN` bo'lishi mumkin (76-77 darslardagi qoida). Yana bir ogohlantirish: agar socket yoki pipe nol-nusxa qo'llasa, yuborilgan hudud o'qiydigan tomon uni iste'mol qilmaguncha o'zgarmasligi kerak.

`splice` esa fayl-pipe-socket zanjirida ishlaydi: ikki chaqiruv (fayl dan pipe'ga, pipe dan socket'ga) va oraliq pipe. `SPLICE_F_MOVE` flagi 2.6.21 dan beri hech narsa qilmaydi (no-op). `copy_file_range` hujjatda ikki fayl o'rtasidagi kernel ichidagi nusxa deb ta'riflanadi; Linux 5.19 dan fayl tizimlari o'rtasida nusxa faqat ikkalasi bir turda va fayl tizimi buni qo'llasa ishlaydi, aks holda `EXDEV` yoki `EOPNOTSUPP` qaytadi. Reflink yoki NFS'da server tomonidagi nusxa kabi tezlashtirishlar fayl tizimiga bog'liq.

## Misol: o'lchovlar, modellar va mashq

### O_DIRECT alignment: statx va haqiqiy EINVAL

Avval yadrodan so'raymiz: `statx(STATX_DIOALIGN)` fayl uchun nima deydi. Qisqa C dasturi:

```c
#define _GNU_SOURCE
#include <fcntl.h>
#include <stdio.h>
#include <sys/stat.h>
int main(int argc, char **argv) {
    struct statx sx;
    if (statx(AT_FDCWD, argv[1], 0, STATX_DIOALIGN, &sx) != 0) { perror("statx"); return 1; }
    printf("mask has DIOALIGN: %s\n", (sx.stx_mask & STATX_DIOALIGN) ? "yes" : "no");
    printf("dio_mem_align=%u dio_offset_align=%u\n", sx.stx_dio_mem_align, sx.stx_dio_offset_align);
    return 0;
}
```

```bash
gcc -O2 -o dio dio.c && ./dio /tmp/l80/big.bin && ./dio /dev/vda && ./dio /proc/self/status
```

```text
mask has DIOALIGN: yes
dio_mem_align=512 dio_offset_align=512
mask has DIOALIGN: yes
dio_mem_align=512 dio_offset_align=512
mask has DIOALIGN: no
dio_mem_align=0 dio_offset_align=0
```

ext4'dagi fayl va `/dev/vda` ikkalasi ham 512 va 512 beradi, `/proc` faylida esa flag qaytmaydi (`mask has DIOALIGN: no`): qo'llab-quvvatlash fayl tizimiga bog'liq. Endi shu qiymatlarga qarshi Python orqali haqiqiy `preadv` sinaymiz. Har urinishdan oldin kesh tozalangan, `disk_read_delta` esa `/sys/block/vda/stat` ning birinchi maydoni (tugagan read'lar) farqi: haqiqatan diskka borganini ko'rsatadi:

```python
import os, mmap, errno
def rd():
    return int(open('/sys/block/vda/stat').read().split()[0])
fd = os.open("/tmp/l80/big.bin", os.O_RDONLY | os.O_DIRECT)
buf = mmap.mmap(-1, 1 << 20); mv = memoryview(buf)       # adres sahifaga tekis
os.posix_fadvise(fd, 0, 0, os.POSIX_FADV_DONTNEED)
def t(off, mem, ln, k):
    a = rd()
    try:
        r = f"{os.preadv(fd, [mv[mem:mem + ln]], (off + k) * 65536)} bayt"
    except OSError as e:
        r = errno.errorcode[e.errno]
    print(f"offset={off*65536 + k*65536:<9d} mem+{mem:<4d} len={ln:<5d} -> {r:10s} disk_read_delta={rd() - a}")
k = 0
for mem, ln, o in ((0, 4096, 0), (0, 100, 0), (0, 512, 100)):   # o: fayl offseti ga qo'shiladi (bayt)
    a = rd()
    off = (30 + k) * 65536 + o; k += 1
    try:
        r = f"{os.preadv(fd, [mv[mem:mem + ln]], off)} bayt"
    except OSError as e:
        r = errno.errorcode[e.errno]
    print(f"offset={off:<9d} mem+{mem:<4d} len={ln:<5d} -> {r:10s} disk_read_delta={rd() - a}")
print("--- bufer adresi va uzunlik")
for mem in (1, 256, 512):
    for ln in (512, 4096):
        t(40, mem, ln, k); k += 1
```

```text
offset=1966080   mem+0    len=4096  -> 4096 bayt  disk_read_delta=1
offset=2031616   mem+0    len=100   -> EINVAL     disk_read_delta=0
offset=2097252   mem+0    len=512   -> EINVAL     disk_read_delta=0
--- bufer adresi va uzunlik
offset=2818048   mem+1    len=512   -> 512 bayt   disk_read_delta=1
offset=2883584   mem+1    len=4096  -> EINVAL     disk_read_delta=0
offset=2949120   mem+256  len=512   -> 512 bayt   disk_read_delta=1
offset=3014656   mem+256  len=4096  -> EINVAL     disk_read_delta=0
offset=3080192   mem+512  len=512   -> 512 bayt   disk_read_delta=1
offset=3145728   mem+512  len=4096  -> 4096 bayt  disk_read_delta=1
```

Uzunlik 100 va offset 100 aniq `EINVAL` berdi va diskka umuman so'rov bormadi (`disk_read_delta=0`). Bufer adresi esa qiziqroq: statx 512 deydi, lekin adres `+1` yoki `+256` bo'lganda 512 baytlik o'qish ishladi, 4096 baytlik esa `EINVAL` berdi. Mumkin bo'lgan sabab: 4096 baytlik bufer sahifa chegarasini kesib o'tadi va bo'laklar 512 ga karrali bo'lmay qoladi. Bu kernel manbasi bilan tekshirilmagan farazdir, xulosa amaliy. Yadroning bugungi yumshoqligiga tayanmang, `statx` bergan qiymatga (adres ham, offset ham, uzunlik ham 512 ga karrali, ishonchli variantda sahifaga tekis) rioya qiling. `+512` bilan 4096 ishladi: adres 512 ga karrali bo'lganda yo'l ochiq.

### O_DIRECT narxi: tezlik emas, kesh va kutish

Sovuq 512 MB faylni bir xil `dd bs=1M` bilan uch rejimda o'qiymiz (kesh `posix_fadvise(DONTNEED)` bilan tozalanadi); `Cached` - `/proc/meminfo` dagi qiymat o'zgarishi:

```bash
F=/tmp/l80/big.bin
drop() { python3 -c "import os; fd=os.open('$F',os.O_RDONLY); os.posix_fadvise(fd,0,0,os.POSIX_FADV_DONTNEED)"; }
cached() { awk '/^Cached:/{print int($2/1024)}' /proc/meminfo; }
run() { # nom, dd argumentlari
  c0=$(cached); r=$(dd if=$F of=/dev/null bs=1M $2 2>&1 | tail -1 | awk -F', ' '{print $3", "$4}'); c1=$(cached)
  printf '%-22s %-28s Cached: %+d MB\n' "$1" "$r" $((c1-c0))
}
drop; run "direct (iflag=direct)" "iflag=direct"
drop; run "buffered, sovuq kesh" ""
run "buffered, issiq kesh" ""
```

```text
direct (iflag=direct)  0.22265 s, 2.4 GB/s          Cached: +0 MB
buffered, sovuq kesh   0.16634 s, 3.2 GB/s          Cached: +512 MB
buffered, issiq kesh   0.0640359 s, 8.4 GB/s        Cached: +0 MB
```

Direct o'qish keshni to'ldirmadi (+0 MB) va buffered sovuq o'qishdan sekinroq bo'ldi: readahead parallel so'rovlar yuboradi, direct'da esa har 1 MB so'rov ketma-ket kutiladi. Issiq keshdan o'qish ikkalasidan tez. Yozuvda manzara boshqacha ko'rinadi. 64 MB ni `dd` bilan turli bo'lak o'lchamlarida yozamiz (direct'da har `write` bitta sinxron so'rov, oxirgi qatorda esa buffered yozuv va `conv=fsync`):

```bash
W=/tmp/l80/w.bin
for spec in "4k 16384 oflag=direct" "64k 1024 oflag=direct" "1M 64 oflag=direct" "4k 16384 conv=fsync"; do
  set -- $spec
  r=$(dd if=/dev/zero of=$W bs=$1 count=$2 $3 2>&1 | tail -1 | awk -F', ' '{print $3", "$4}')
  printf 'bs=%-4s count=%-6s %-13s %s\n' $1 $2 $3 "$r"
done
rm -f $W
```

```text
bs=4k   count=16384  oflag=direct  0.628961 s, 107 MB/s
bs=64k  count=1024   oflag=direct  0.0826477 s, 812 MB/s
bs=1M   count=64     oflag=direct  0.0544939 s, 1.2 GB/s
bs=4k   count=16384  conv=fsync    0.0659194 s, 1.0 GB/s
```

Direct 4 KB: 0.629 s / 16384 = 38 mikrosekund har yozuvga, ya'ni 107 MB/s; bo'lak 64 KB bo'lganda 812 MB/s, 1 MB da 1.2 GB/s. Buffered 4 KB yozuvlar sahifa keshida yig'ilib katta so'rovlarga aylanadi (79-dars) va `conv=fsync` bilan ham 1.0 GB/s beradi. Demak O_DIRECT'ning narxi: ilova o'zi katta bo'laklarda yozishi, parallel so'rovlar (queue depth, 78-dars) berishi va keshni boshqarishi kerak. Shu sababli ma'lumotlar bazalari buni yoqadi, oddiy servislar yoqmaydi.

### Readahead: uch rejim

64 MB faylni sovuq keshdan 4 KB'lik `pread` bilan ketma-ket o'qiymiz. Har rejimda diskka nechta so'rov borganini `/sys/block/vda/stat` ning "tugagan read" va "o'qilgan sektor" maydonlaridan hisoblaymiz:

```python
import os, time
F = "/tmp/l80/big.bin"
def stat():
    f = open('/sys/block/vda/stat').read().split()
    return int(f[0]), int(f[2])          # tugagan read'lar, o'qilgan sektorlar
SIZE = 64 << 20
print(f"{'rejim':<22}{'vaqt_ms':>9}{'disk_read':>11}{'o_rtacha_KB':>13}")
for name, adv in (("NORMAL", os.POSIX_FADV_NORMAL), ("SEQUENTIAL", os.POSIX_FADV_SEQUENTIAL), ("RANDOM", os.POSIX_FADV_RANDOM)):
    fd = os.open(F, os.O_RDONLY)
    os.posix_fadvise(fd, 0, 0, os.POSIX_FADV_DONTNEED)
    os.posix_fadvise(fd, 0, 0, adv)
    a = stat(); t0 = time.perf_counter()
    off = 0
    while off < SIZE:
        os.pread(fd, 4096, off); off += 4096
    dt = time.perf_counter() - t0; b = stat()
    n = b[0] - a[0]; kb = (b[1] - a[1]) * 512 / 1024
    print(f"{name:<22}{dt*1000:>9.0f}{n:>11d}{kb/n:>13.1f}")
    os.close(fd)
```

```text
rejim                   vaqt_ms  disk_read  o_rtacha_KB
NORMAL                       34        518        126.8
SEQUENTIAL                   32        264        249.2
RANDOM                      619      16384          4.0
```

Ilova hamma rejimda bir xil 16384 ta `pread` qildi. NORMAL'da diskka 518 ta so'rov (o'rtacha 126.8 KB) bordi, SEQUENTIAL'da oyna ikki baravar bo'lgani uchun 264 ta (249.2 KB), RANDOM'da readahead o'chib 16384 ta 4 KB so'rov bordi va vaqt 34 ms dan 619 ms ga chiqdi. Bu aynan man posix_fadvise ta'rifi: default oyna, ikki baravar va o'chiq. (Vaqt qiymatlari takrorlanganda o'zgaradi, so'rovlar soni esa barqaror bo'ldi.)

Bu naqshni modelda takrorlaymiz: oyna 4 sahifadan boshlanib ikki baravar o'sadi va `read_ahead_kb` ga mos chegarada to'xtaydi. Model so'rovlar sonini o'lchovga yaqin beradi (haqiqiy algoritm, mm/readahead.c, tafsilotlarida boshqacha; o'lchov ustunidagi qiymatlar yuqoridagi o'lchovdan olingan):

```os run
// Readahead modeli: ketma-ket o'qishda oyna 4 sahifadan boshlanib ikki baravar o'sadi va max_pages da to'xtaydi.
// 64 MB fayl = 16384 sahifa (4 KB). Ilova hammasini 4 KB'lik read'lar bilan o'qiydi.
const PAGES = 16384, PAGE_KB = 4;
function sequentialRequests(maxPages: number, startPages = 4): number {
  let pos = 0, win = startPages, reqs = 0;
  while (pos < PAGES) {
    const n = Math.min(win, PAGES - pos);       // bitta so'rov: oyna o'lchamida
    reqs++; pos += n;
    win = Math.min(win * 2, maxPages);
  }
  return reqs;
}
const row = (rejim: string, reqs: number, olchov: string) => ({
  rejim,
  ilova_read: PAGES,
  model_so_rov: reqs,
  model_ortacha_KB: +((PAGES * PAGE_KB) / reqs).toFixed(1),
  haqiqiy_o_lchov: olchov,
});
os.table([
  row("NORMAL (oyna 128 KB)", sequentialRequests(32), "518 so'rov, 126.8 KB"),
  row("SEQUENTIAL (256 KB)", sequentialRequests(64), "264 so'rov, 249.2 KB"),
  row("RANDOM (readahead o'chiq)", PAGES, "16384 so'rov, 4.0 KB"),
]);
```

```text
 rejim                     | ilova_read | model_so_rov | model_ortacha_KB | haqiqiy_o_lchov
---------------------------+------------+--------------+------------------+----------------------
 NORMAL (oyna 128 KB)      | 16384      | 515          | 127.3            | 518 so'rov, 126.8 KB
 SEQUENTIAL (256 KB)       | 16384      | 260          | 252.1            | 264 so'rov, 249.2 KB
 RANDOM (readahead o'chiq) | 16384      | 16384        | 4                | 16384 so'rov, 4.0 KB
```

Model NORMAL uchun 515, SEQUENTIAL uchun 260 so'rov beradi: o'lchov 518 va 264 ga yaqin. RANDOM'da model ham, o'lchov ham 16384. Demak katta, oldindan so'raladigan so'rovlar oynasi 4 KB o'qishlar sonini 32 (yoki 64) marta kamaytiradi.

### sendfile, splice va read+send

Endi uzatish: 512 MB fayl sahifa keshida, `127.0.0.1` ga TCP socket, qabul qiluvchi bolasi hammasini o'qib tashlaydi. Uchta usul: `read`+`send` (64 KB bufer), `sendfile` va `splice` (fayl, pipe, socket, 64 KB bo'laklar). Quyida faqat yuborish sikllari (dastur qabul qiluvchi jarayonni `fork` qiladi, vaqtlarni `getrusage` bilan oladi, "user'dan o'tgan" ustuni hisoblangan: `read` va `send` ham har bayt uchun bir marta chegara kesib o'tadi):

```c
if (!strcmp(mode, "copy")) {                      /* read() + send(): ma'lumot user space orqali o'tadi */
    while (sent < total) {
        ssize_t r = read(fd, buf, 65536); calls++;
        if (r <= 0) break;
        for (ssize_t o = 0; o < r;) { ssize_t w = send(s, buf + o, r - o, 0); calls++; o += w; }
        sent += r; user_bytes += 2 * r;
    }
} else if (!strcmp(mode, "sendfile")) {           /* kernel ichida: page cache -> socket */
    off_t off = 0;
    while (sent < total) { ssize_t w = sendfile(s, fd, &off, total - sent); calls++; if (w <= 0) break; sent += w; }
} else {                                          /* splice: fayl -> pipe -> socket, 64 KB bo'laklar */
    loff_t off = 0;
    while (sent < total) {
        ssize_t r = splice(fd, &off, p[1], 0, 65536, 0); calls++;
        if (r <= 0) break;
        for (ssize_t o = 0; o < r;) { ssize_t w = splice(p[0], 0, s, 0, r - o, 0); calls++; o += w; }
        sent += r;
    }
}
```

```bash
cat /tmp/l80/big.bin > /dev/null          # fayl page cache'da bo'lsin
for m in copy sendfile splice; do for i in 1 2 3; do /tmp/l80/zc $m /tmp/l80/big.bin 512; done; done
```

```text
copy         225 ms  user    3 ms  sys  219 ms  chaqiruv  16384  user'dan o'tgan 1024 MB  qabul=ok
copy         236 ms  user    0 ms  sys  167 ms  chaqiruv  16384  user'dan o'tgan 1024 MB  qabul=ok
copy         225 ms  user    0 ms  sys  214 ms  chaqiruv  16384  user'dan o'tgan 1024 MB  qabul=ok
sendfile     166 ms  user    0 ms  sys  152 ms  chaqiruv      1  user'dan o'tgan    0 MB  qabul=ok
sendfile     184 ms  user    0 ms  sys  167 ms  chaqiruv      1  user'dan o'tgan    0 MB  qabul=ok
sendfile     165 ms  user    0 ms  sys  144 ms  chaqiruv      1  user'dan o'tgan    0 MB  qabul=ok
splice       148 ms  user    0 ms  sys  131 ms  chaqiruv  16384  user'dan o'tgan    0 MB  qabul=ok
splice       131 ms  user    4 ms  sys  100 ms  chaqiruv  16384  user'dan o'tgan    0 MB  qabul=ok
splice       149 ms  user    0 ms  sys  128 ms  chaqiruv  16384  user'dan o'tgan    0 MB  qabul=ok
```

Natija: `read`+`send` 16384 ta chaqiruv va 1024 MB (hisoblangan) user/kernel chegarasi orqali o'tish, sys vaqt 167-219 ms. `sendfile` bitta chaqiruv va 0 MB (blocking socket, shuning uchun kernel hammasini bir chaqiruvda yubordi), sys 144-167 ms. `splice` 16384 ta chaqiruv, lekin ma'lumot user space'ga chiqmadi, sys 100-131 ms. CPU vaqti kamaydi, ammo bu loopback va issiq kesh: tarmoq va disk sekin bo'lsa asosiy to'siq boshqa joyda bo'ladi. User vaqti uchalasida ham nolga yaqin, chunki nusxalash sys vaqtida bajariladi.

Non-blocking socketda `sendfile` boshqacha ishlaydi. Xuddi shu dastur socketga `O_NONBLOCK` o'rnatib, `EAGAIN` kelganda `poll(POLLOUT)` kutadi:

```bash
/tmp/l80/zc sendfile-nb /tmp/l80/big.bin 512
```

```text
non-blocking: chaqiruv=63, EAGAIN=31, qisman=31, o'rtacha 16384 KB/chaqiruv
sendfile-nb    150 ms  user    0 ms  sys  129 ms  chaqiruv     63  user'dan o'tgan    0 MB  qabul=ok
```

63 chaqiruvdan 31 tasi `EAGAIN`, 31 tasi qisman natija bilan tugadi (hujjat aynan shuni aytadi). Qabul qiluvchi sekinlashganda ilova siklda qolgan baytni hisoblab, `POLLOUT` yoki `epoll` bilan kutishi kerak. Bu modelda ko'rinadi: kichik socket buferi (256 KB) va qabul qiluvchi tick'ida 128 KB oladi. Ikki usul 4 MB yuboradi:

```os run
// Nol-nusxa modeli: 4 MB yuborish, socket buferi 256 KB, qabul qiluvchi har tick'da 128 KB oladi.
// copy: read(64 KB) + send(); sendfile: fayl -> socket (non-blocking, EAGAIN va qisman yuborish bor).
class Sock {
  used = 0;
  constructor(public cap: number, public drain: number) {}
  write(n: number): number | "EAGAIN" {
    const free = this.cap - this.used;
    if (free === 0) return "EAGAIN";
    const k = Math.min(n, free); this.used += k; return k;
  }
  tick() { this.used = Math.max(0, this.used - this.drain); }
}
const KB = 1024, TOTAL = 4096 * KB, CHUNK = 64 * KB;
function viaCopy() {
  const s = new Sock(256 * KB, 128 * KB);
  let sent = 0, syscalls = 0, eagain = 0, ticks = 0, userKB = 0;
  while (sent < TOTAL) {
    syscalls++; userKB += CHUNK / KB;                     // read(): kernel -> user
    let left = CHUNK;
    while (left > 0) {
      syscalls++; const w = s.write(left);                // send(): user -> kernel
      if (w === "EAGAIN") { eagain++; s.tick(); ticks++; continue; }
      left -= w; userKB += w / KB;
    }
    sent += CHUNK;
  }
  return { usul: "read + send", syscall: syscalls, EAGAIN: eagain, user_orqali_KB: userKB, tick: ticks };
}
function viaSendfile() {
  const s = new Sock(256 * KB, 128 * KB);
  let sent = 0, syscalls = 0, eagain = 0, ticks = 0;
  while (sent < TOTAL) {
    syscalls++; const w = s.write(TOTAL - sent);          // sendfile(count = qolgan hammasi): qisman qaytishi mumkin
    if (w === "EAGAIN") { eagain++; s.tick(); ticks++; continue; }
    sent += w;
  }
  return { usul: "sendfile (non-blocking)", syscall: syscalls, EAGAIN: eagain, user_orqali_KB: 0, tick: ticks };
}
os.table([viaCopy(), viaSendfile()]);
```

```text
 usul                    | syscall | EAGAIN | user_orqali_KB | tick
-------------------------+---------+--------+----------------+------
 read + send             | 158     | 30     | 8192           | 30
 sendfile (non-blocking) | 61      | 30     | 0              | 30
```

`read`+`send` ham, `sendfile` ham 30 marta `EAGAIN` ko'rdi, chunki to'siq tarmoqda (qabul qiluvchi tezligi). Farq: nusxalar (8192 KB user orqali, ikki baravar chunki har bayt kernel-user-kernel) va syscall'lar (158 ga 61). Demak nol-nusxa socket sekin bo'lsa ham to'liq yuklamani yengillashtiradi, lekin kutishni yo'qotmaydi.

### Node.js: copyFile va stream.pipe

Node.js 22 da 512 MB'ni ikki usulda strace qilamiz. Birinchi: `fs.copyFileSync`. Ikkinchi: `createReadStream().pipe(socket)` loopback TCP serverga. (`-c` jami hisob, faqat tanlangan syscall'lar, `-f` bola thread'lar bilan.)

```bash
strace -f -c -e trace=read,write,sendfile,copy_file_range,pread64,sendto,writev,io_uring_enter -o st_copy.txt node nodecp.js copyFile; head -12 st_copy.txt
strace -f -c -e trace=read,write,sendfile,copy_file_range,pread64,sendto,writev -o st_stream.txt node nodecp.js stream; head -12 st_stream.txt
```

```text
% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
 99.65    0.173564      173564         1           copy_file_range
  0.20    0.000349          13        25           read
  0.10    0.000166          83         2           write
  0.05    0.000079          26         3           io_uring_enter
  0.01    0.000016           8         2           pread64
------ ----------- ----------- --------- --------- ----------------
100.00    0.174174        5278        33           total

% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
 72.38    0.775326          23     32780      8155 read
 27.61    0.295765          18     16396           write
  0.01    0.000072          36         2           pread64
  0.00    0.000023          23         1           sendto
------ ----------- ----------- --------- --------- ----------------
100.00    1.071186          21     49179      8155 total
```

`copyFile` bitta `copy_file_range` chaqiruvi bilan (173 ms) bajarildi: ma'lumot user space'ga chiqmadi. `stream.pipe` esa 32780 ta `read` (8155 tasi xato, `EAGAIN`) va 16396 ta `write` berdi, `sendfile` hech ko'rinmadi: fayl JS buferlariga o'qiladi va socket'ga yoziladi. Kichik fayllar uchun bu muammo emas, lekin gigabaytlab statik fayl yuboradigan servis uchun user space nusxasi CPU xarajati bo'ladi. (`read` hisobiga serverning socket o'qishlari ham kirgan, shuning uchun 32780 faqat fayl o'qishi emas.)

### Mashq: O_DIRECT uchun diapazonni tekislash

O_DIRECT bilan `[offset, offset+len)` baytlarini o'qish uchun avval tekis oraliq so'raladi, so'ng kerakli qism undan kesib olinadi. `alignRange(offset, len, block)` funksiyasi `start`, `length`, `skip` va yozuv uchun read-modify-write kerakligini (`rmw`) hisoblasin. Starter qiymatlarni o'zgartirmay qaytaradi, shuning uchun alignment bajarilmaydi:

```os run
type Aligned = { start: number; length: number; skip: number; rmw: boolean };

function alignRange(offset: number, len: number, block: number): Aligned {
  // TODO: start pastga, oxiri yuqoriga yaxlitlanadi; skip va rmw'ni hisoblang
  return { start: offset, length: len, skip: 0, rmw: false };
}

console.log(alignRange(1000, 100, 512));
```

```os test
check("1000 + 100, block 512: tekis oraliq 512..1536", () => {
  const r = alignRange(1000, 100, 512);
  return r.start === 512 && r.length === 1024 && r.skip === 488 && r.rmw === true;
});
check("to'liq tekis so'rov o'zgarmaydi", () => {
  const r = alignRange(4096, 8192, 4096);
  return r.start === 4096 && r.length === 8192 && r.skip === 0 && r.rmw === false;
});
check("faqat oxiri tekis emas", () => {
  const r = alignRange(0, 1, 512);
  return r.start === 0 && r.length === 512 && r.skip === 0 && r.rmw === true;
});
check("chegaradan o'tuvchi so'rov, block 4096", () => {
  const r = alignRange(4090, 20, 4096);
  return r.start === 0 && r.length === 8192 && r.skip === 4090 && r.rmw === true;
});
check("faqat boshi tekis emas, oxiri tekis", () => {
  const r = alignRange(100, 412, 512);
  return r.start === 0 && r.length === 512 && r.skip === 100 && r.rmw === true;
});
check("len 0: bo'sh oraliq, rmw false", () => {
  const r = alignRange(700, 0, 512);
  return r.length === 0 && r.rmw === false;
});
```

## Qachon qo'llamaslik kerak

`O_DIRECT` oddiy servislar uchun emas. Fayl serverda, log yozuvlarida, kichik konfiguratsiya fayllarda sahifa keshi bepul tezlashtirish beradi, direct esa o'lchovda ham sekin chiqdi (4 KB yozuv 107 MB/s, buffered 1.0 GB/s). Direct faqat ilova o'z keshi (bufer pul), o'z readahead'i va o'z yozuv guruhlashi bo'lganda ma'noli; aks holda alignment, kutish va keshsizlik narxini to'laysiz va hech narsa yutmaysiz. Direct va buffered'ni bir faylda yoki `mmap` bilan aralashtirish man open tomonidan ogohlantirilgan.

Readahead'ni qo'lda o'chirish (`RANDOM`) faqat haqiqiy tasodifiy kirishda to'g'ri: aralash yukda u ketma-ket qismni sekinlashtiradi. `read_ahead_kb` ni global kattalashtirish ham zararli bo'lishi mumkin: keshni keraksiz sahifalar bilan to'ldiradi. `sendfile` va `splice` kichik fayllar, shifrlangan (TLS) uzatish yoki ma'lumotni qayta ishlash kerak bo'lgan yo'llarda foyda bermaydi: ilova baribir baytlarni ko'rishi kerak bo'lsa nusxa chetlab o'tilmaydi. TLS uchun yadro TLS (kTLS) kabi alohida mexanizmlar kerak, bu darsda ko'rilmadi. "Nol-nusxa" nomiga ishonmang: uni `strace -c` va `perf` bilan o'lchang.

## Production'da

O_DIRECT sinovida birinchi qadam `statx` bilan alignment'ni so'rash (qurilma yoki fayl tizimi o'zgarganda qayta so'rang) va qiymatlarni konfiguratsiyaga qotirmaslik. `EINVAL` kelsa bufer adresi, offset va uzunlik tekisligini tekshiring. DB'larda ko'pincha bufer puli va direct I/O birga ishlaydi: sahifa keshi xotirani ikkinchi marta egallamaydi, shuning uchun `free` da `buff/cache` pastligi normal. Kesh almashinuvini (backup, katta skan) cheklash uchun `posix_fadvise(DONTNEED)` yoki `O_DIRECT` ishlatiladi: bir marta o'qiladigan katta fayllarning keshni siqib chiqarishini oldini oladi.

Kuzatuv: `iostat -x` da `rareq-sz` (readahead yoki direct bo'laklari), `vmstat` va `/proc/meminfo` da `Cached` va `Dirty`, `strace -c -f` da `sendfile`/`copy_file_range` mavjudligi. Statik fayl yuboradigan servislarda reverse proxy (nginx kabi) `sendfile` yoqish sozlamasiga ega; bu yerda faqat o'lchov: o'z yukingizda `sendfile` yoqilgan va o'chirilganda CPU va throughput'ni solishtiring. Node.js'da `fs.copyFile` (1 ta `copy_file_range` chaqiruvi) va stream'larning farqini bilish, katta fayllarni nusxalash va yuborishda to'g'ri yo'lni tanlashga yordam beradi. Konteynerlarda `O_DIRECT` va `sendfile` ishlashi fayl tizimiga (overlayfs, tmpfs, NFS) bog'liq: tmpfs'da O_DIRECT uchun xatti-harakat ham fayl tizimiga bog'liq, shuning uchun mo'ljallangan muhitda sinab ko'ring.

## Xulosa

- Buffered I/O sahifa keshi orqali o'tadi (takror o'qish va yozuvni yig'ish), `O_DIRECT` uni chetlab o'tadi (`Cached` +0 MB), lekin umuman samaradorlikni pasaytiradi: 4 KB direct yozuv 107 MB/s, buffered 1.0 GB/s.
- `O_DIRECT` alignment talab qiladi: offset, uzunlik va bufer adresi `statx(STATX_DIOALIGN)` qiymatiga (bu mashinada 512) karrali bo'lishi kerak, aks holda `EINVAL`; kerakli qismni tekis oraliqdan kesib olinadi.
- Readahead ketma-ket o'qishni katta so'rovlarga aylantiradi (518 ta 127 KB so'rov), `posix_fadvise` uni ikki baravar qiladi (SEQUENTIAL) yoki o'chiradi (RANDOM, 16384 ta 4 KB so'rov).
- `sendfile`, `splice` va `copy_file_range` nusxani kernel ichida bajaradi: 512 MB uchun user'dan o'tgan bayt 1024 MB dan 0 ga tushadi va syscall soni kamayadi; nusxa to'liq yo'qolmaydi.
- `sendfile` qisman natija va (non-blocking'da) `EAGAIN` qaytarishi mumkin: sikl qolgan baytni hisoblab, `POLLOUT` kutishi shart.
- Node.js'da `fs.copyFile` kernelga topshiriladi (`copy_file_range`), `stream.pipe` esa user space buferlari orqali o'tadi; qaror o'lchovga tayansin.
