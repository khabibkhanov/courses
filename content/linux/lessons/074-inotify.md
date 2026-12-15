---
n: 74
slug: inotify
title: "inotify va fanotify"
summary: "Fayl o'zgarganini bilish uchun uni har soniya `stat` qilish isrof. inotify kernel'dan voqealarni oqim sifatida oladi: watch descriptor, `struct inotify_event`, rename cookie va navbat chegarasi. Real baytlar hex'da ko'rsatilib laboratoriyada dekodlanadi. Dars rekursiv kuzatuv yo'qligi, bir xil voqealarning birlashishi (coalescing), `IN_Q_OVERFLOW`, `max_user_watches`, atomik almashtirish (rename) fayl watch'ini o'ldirishi va fanotify'ning mount darajasidagi kuzatuvi hamda PID ma'lumotini real tajribalar bilan ochadi. Mashqda MOVED_FROM/MOVED_TO juftini cookie bilan bog'lovchi voqea talqinchisi yoziladi."
duration: 60
sources:
  - id: man-inotify
    note: "inotify(7): voqealar, `struct inotify_event`, coalescing, IN_Q_OVERFLOW, /proc/sys/fs/inotify chegaralari, rekursiya yo'qligi, kuzatib bo'lmaydigan holatlar"
  - id: man-fanotify
    note: "fanotify(7): mount va fayl tizimi darajasidagi kuzatuv, event metadata (fd, pid, mask), permission voqealar, FAN_REPORT_FID"
  - id: k-inotify
    note: "Kernel hujjati: inotify interfeysi va fs/notify kichik tizimi"
quiz:
  - q: "Dev server bir necha ming faylli loyihani kuzatayotganda `inotify_add_watch` `ENOSPC` bilan yiqiladi, lekin diskda joy ko'p. Sabab va to'g'ri chora qaysi?"
    options:
      - "Disk to'lgan; `df` ni tekshirish va log'larni tozalash kerak"
      - "Foydalanuvchining watch chegarasi (`/proc/sys/fs/inotify/max_user_watches`) tugagan; chegarani oshirish yoki kuzatiladigan daraxtni kamaytirish kerak"
      - "Kernel inotify'ni o'chirib qo'ygan, qayta yoqish uchun reboot kerak"
      - "Fayl tizimi inotify'ni qo'llamaydi; polling'ga o'tish yagona yo'l"
    answer: 1
    explain: "inotify(7) `ENOSPC`ni 'foydalanuvchining watch chegarasiga yetildi' ma'nosida ishlatadi. Chegara har foydalanuvchi (real user ID) uchun umumiy, jarayon uchun alohida emas; darsdagi mashinada `max_user_watches` 128387. Watch'lar har katalog va har fayl uchun alohida sanaladi (Node.js'ning recursive watch'i har katalogga alohida watch qo'ydi)."
  - q: "Ilova `config.json` faylining o'ziga watch qo'ydi. Deploy skripti yangi konfiguratsiyani `config.json.tmp` ga yozib, `mv config.json.tmp config.json` bilan almashtiradi. Ilova birinchi almashtirishda voqea oldi, keyingilarida esa hech narsa ko'rmadi. Nega va qanday tuzatiladi?"
    options:
      - "Kernel ikkinchi rename'ni e'tiborsiz qoldiradi, `IN_ONESHOT` qo'shish kerak"
      - "inotify'da bir watch faqat bitta voqeani yetkazadi"
      - "Watch eski inode'ga bog'langan edi: rename uni almashtirib `DELETE_SELF` berdi va watch yo'qoldi. Katalogga watch qo'yib, `MOVED_TO` va `CLOSE_WRITE` voqealarini kuzatish kerak"
      - "Watch faqat root bo'lsa takroriy voqealarni ko'radi"
    answer: 2
    explain: "inotify watch yo'lga emas, inode'ga bog'lanadi. `mv` bilan almashtirish yangi inode'ni shu nomga qo'yadi, eski inode o'chadi (`ATTRIB`, `DELETE_SELF`) va watch ishlamay qoladi. Darsdagi tajribada fayl watch'i birinchi almashtirishdan keyin jim qoldi, katalog watch'i esa `CLOSE_WRITE,CLOSE conf.json.tmp` va `MOVED_TO conf.json`ni ko'rsatdi."
  - q: "Kuzatuvchi `/data` katalogiga watch qo'ydi. Kimdir `/data/a/b/c/new.txt` faylini yaratdi. Kuzatuvchi bu haqda voqea oladimi?"
    options:
      - "Ha: `IN_CREATE` har chuqurlikdagi voqeani qaytaradi"
      - "Ha, lekin faqat `IN_ISDIR` bayrog'i bilan"
      - "Yo'q: watch bevosita bolalar uchun ishlaydi va rekursiv emas; `a`, `b`, `c` kataloglariga alohida watch qo'yish kerak"
      - "Faqat fayl tizimi ext4 bo'lsa oladi"
    answer: 2
    explain: "inotify(7)ga ko'ra katalog watch'i rekursiv emas: faqat to'g'ridan-to'g'ri ichidagi yozuvlar uchun voqea keladi. Kutubxonalar daraxtni yurib har katalogga watch qo'yadi va yangi katalog `IN_CREATE` bilan ko'ringanda unga ham qo'yadi (Node.js'ning recursive watch'i strace'da shunday qildi: `/tmp/l74/r`, `a`, `a/b`, va faylning o'ziga alohida `inotify_add_watch`). Bu poyga ham yaratadi: yangi katalog ichidagi tezkor yozuvlar watch qo'yilgunga qadar o'tib ketishi mumkin."
  - q: "Ilova `a.txt` ga ketma-ket yuz marta kichik `write()` qildi va kuzatuvchi hali o'qimagan. Navbatda nechta `IN_MODIFY` bo'ladi va bundan ilova uchun qanday xulosa kelib chiqadi?"
    options:
      - "Yuz ta: har `write` alohida voqea; shuning uchun voqeani sanab yozuvlar sonini bilish mumkin"
      - "Odatda bitta: o'qilmagan ketma-ket bir xil voqealar (wd, mask, cookie, name teng) birlashadi, shuning uchun voqealar sonidan yozuvlar sonini aniqlab bo'lmaydi"
      - "Nol: `IN_MODIFY` faqat `close` paytida keladi"
      - "Faqat ikkita: birinchi va oxirgi"
    answer: 1
    explain: "inotify(7): navbat oxiridagi voqea bilan bir xil bo'lgan yangi voqea (wd, mask, cookie va name teng) navbatga qo'shilmaydi, ya'ni birlashadi. Darsdagi Python tajribasida `1`, `2`, `3` baytlarini uch marta flush qilib yozish bitta `IN_MODIFY` berdi. Natijada voqea sonidan hajm yoki yozuvlar sonini hisoblash mumkin emas va voqea oqimi 'nimadir o'zgardi' signali sifatida ishlatiladi."
  - q: "Kuzatuvchi sekin ishlov berdi, shu orada ilova navbat sig'imidan ko'p o'zgarish qildi. Kuzatuvchi `IN_Q_OVERFLOW` voqeasini oldi. To'g'ri javob qaysi?"
    options:
      - "Voqeani e'tiborsiz qoldirish: yo'qolgan voqealar baribir qaytib keladi"
      - "Watch'ni o'chirib, qayta qo'shish yetarli"
      - "Dasturni qayta ishga tushirish shart"
      - "Kuzatilgan daraxtni to'liq qayta skanerlash (rescan) va ichki holatni fayl tizimiga qarab qayta qurish: o'tib ketgan voqealar yo'qolgan va ularni tiklab bo'lmaydi"
    answer: 3
    explain: "Navbat `/proc/sys/fs/inotify/max_queued_events` bilan chegaralangan (darsdagi mashinada 16384). To'lib qolganda yangi voqealar tashlab yuboriladi va navbatga `IN_Q_OVERFLOW` (wd = -1) qo'yiladi. Voqealar yo'qolgan, shuning uchun yagona to'g'ri chora holatni fayl tizimidan qayta o'qish. Boshqa variantlar (e'tiborsiz qoldirish, watch'ni qayta qo'yish) yo'qolgan o'zgarishlarni tiklamaydi."
  - q: "Xavfsizlik agenti har ochilgan faylni qaysi jarayon ochganini bilishi va kerak bo'lsa ochishni taqiqlashi kerak. Qaysi interfeys mos?"
    options:
      - "inotify: `IN_OPEN` voqeasi PID'ni ham beradi"
      - "fanotify: voqea metadata'sida fd va pid bor, mount yoki fayl tizimi darajasida kuzatadi va permission voqealar (ruxsat/rad) qo'llab-quvvatlanadi"
      - "`stat` bilan har soniya so'rov"
      - "`/proc/locks` ni o'qish"
    answer: 1
    explain: "inotify voqealari PID bermaydi va ruxsat so'ramaydi. fanotify metadata'sida ochilgan faylning fd'si va voqeani chaqirgan jarayonning pid'i bor (darsdagi C dasturi `/proc/self/fd/<fd>` orqali yo'lni topdi), `FAN_MARK_MOUNT` butun mount'ni qamraydi, permission voqealar (`FAN_OPEN_PERM` kabi) javob bilan ruxsat yoki rad etishni beradi. Bunday imkoniyatlar fanotify_init(2) bo'yicha imtiyozli rejim talab qiladi (man-sahifada CAP_SYS_ADMIN eslatilgan)."
  - q: "Kuzatuvchi `MOVED_FROM old.log (cookie 77)` va ketidan `MOVED_TO new.log (cookie 77)` oldi. Boshqa safar esa faqat `MOVED_FROM x.tmp (cookie 91)` keldi, juftlik yo'q. Ikkinchi holat nimani anglatadi?"
    options:
      - "Fayl o'chirildi: `MOVED_FROM` doim `DELETE` bilan teng"
      - "Fayl kuzatilayotgan katalogdan tashqariga ko'chirildi (yoki juft voqea hali kelmagan): juft yo'qligi `moved out`ni bildiradi"
      - "Navbat buzilgan, `IN_Q_OVERFLOW` kutish kerak"
      - "Fayl ichi o'zgardi, nomi emas"
    answer: 3
    explain: "Rename ikkita voqea beradi va ularni umumiy cookie bog'laydi. Juft topilmasa, fayl kuzatilayotgan katalogdan chiqib ketgan (yoki aksincha kirgan, `MOVED_TO` yolg'iz). Shuning uchun `MOVED_FROM` ni `DELETE` deb talqin qilish xato: fayl boshqa joyda yashayapti. Juftlik tekshiruvi poygali bo'lishi mumkin: bog'liq voqea hali navbatga tushmagan bo'lishi mumkin, shuning uchun kichik kutish bilan juftlanadi."
task:
  title: "Voqealarni talqin qilish"
  prompt: |
    `interpret(evs)` funksiyasini yozing: inotify voqealari ro'yxatini inson o'qiy oladigan harakatlar ro'yxatiga aylantiradi. Voqea: `{ kind, cookie?, name? }`.

    Qoidalar:

    - `CREATE` -> `"create <name>"`, `DELETE` -> `"delete <name>"`;
    - `MOVED_FROM` va `MOVED_TO` juftini **cookie** bog'laydi: juft topilsa, `MOVED_FROM` o'rnida `"rename <eski> -> <yangi>"` chiqadi, `MOVED_TO` esa alohida natija bermaydi. Juft voqealar ketma-ket bo'lmasligi mumkin (orada boshqa cookie'lar);
    - juftsiz `MOVED_FROM` -> `"moved out <name>"`, juftsiz `MOVED_TO` -> `"moved in <name>"`;
    - `Q_OVERFLOW` -> `"rescan"`;
    - `MODIFY`, `CLOSE_WRITE` va boshqa voqealar natija bermaydi.

    Natija voqealar tartibida bo'lsin.
  lang: ts
  starter: |
    type Ev = { kind: string; cookie?: number; name?: string };

    function interpret(evs: Ev[]): string[] {
      // TODO: MOVED_FROM/MOVED_TO ni cookie bilan juftlang; Q_OVERFLOW va e'tiborsiz voqealarni hisobga oling
      const out: string[] = [];
      for (const e of evs) {
        if (e.kind === "CREATE" || e.kind === "MOVED_TO") out.push(`create ${e.name}`);
        else if (e.kind === "DELETE" || e.kind === "MOVED_FROM") out.push(`delete ${e.name}`);
        else out.push("");
      }
      return out;
    }

    console.log(interpret([
      { kind: "MOVED_FROM", cookie: 7, name: "a.txt" },
      { kind: "MOVED_TO", cookie: 7, name: "b.txt" },
    ]));
  solution: |
    type Ev = { kind: string; cookie?: number; name?: string };

    function interpret(evs: Ev[]): string[] {
      const to = new Map<number, string>();
      const from = new Set<number>();
      for (const e of evs) {
        if (e.kind === "MOVED_TO" && e.cookie !== undefined) to.set(e.cookie, e.name ?? "");
        if (e.kind === "MOVED_FROM" && e.cookie !== undefined) from.add(e.cookie);
      }
      const out: string[] = [];
      for (const e of evs) {
        switch (e.kind) {
          case "CREATE":
            out.push(`create ${e.name}`);
            break;
          case "DELETE":
            out.push(`delete ${e.name}`);
            break;
          case "MOVED_FROM": {
            const dest = e.cookie === undefined ? undefined : to.get(e.cookie);
            out.push(dest !== undefined ? `rename ${e.name} -> ${dest}` : `moved out ${e.name}`);
            break;
          }
          case "MOVED_TO":
            if (e.cookie === undefined || !from.has(e.cookie)) out.push(`moved in ${e.name}`);
            break;
          case "Q_OVERFLOW":
            out.push("rescan");
            break;
        }
      }
      return out;
    }

    console.log(interpret([
      { kind: "MOVED_FROM", cookie: 7, name: "a.txt" },
      { kind: "MOVED_TO", cookie: 7, name: "b.txt" },
    ]));
  solutionNotes: |
    - Rename ikkita voqea beradi va ularni faqat cookie bog'laydi. Ketma-ketlik yoki qo'shnilik kafolatlanmagan, shuning uchun avval barcha `MOVED_TO` cookie'lari yig'iladi, keyin `MOVED_FROM` shu xaritadan juftini topadi.
    - Juftsiz `MOVED_FROM` fayl kuzatilayotgan katalogdan chiqib ketganini bildiradi, o'chirilganini emas. Juftsiz `MOVED_TO` esa tashqaridan kelgan faylni.
    - `Q_OVERFLOW` bu fayl voqeasi emas: u 'voqealar yo'qoldi' degani va tegishli javob rescan.
    - `MODIFY` va `CLOSE_WRITE` ga hech narsa chiqmaydi (starter esa bo'sh satr chiqarib qo'yadi).
  checklist:
    - "CREATE va DELETE oddiy harakatlarga aylanadi"
    - "MOVED_FROM/MOVED_TO cookie bo'yicha juftlanadi, juft voqealar ketma-ket bo'lishi shart emas"
    - "Juftsiz MOVED_FROM `moved out`, juftsiz MOVED_TO `moved in` bo'ladi"
    - "Q_OVERFLOW `rescan` beradi"
    - "MODIFY, CLOSE_WRITE kabi voqealar natijaga hech narsa qo'shmaydi"
---

## Muammo

Dev server `src/` ichidagi faylni o'zgartirganingizda sahifani qayta yuklaydi. Log agent yangi qator tushgan zahoti uni jo'natadi. Zaxira dasturi faqat o'zgargan fayllarni ko'chiradi. Bularning hammasi uchun dastur "fayl o'zgardimi?" degan savolga javob olishi kerak. Eng oddiy yo'l: har soniyada `stat` qilib `mtime`ni solishtirish. Bu o'n minglab fayl uchun CPU va disk metadata'sini isrof qiladi, soniya ichidagi ikki o'zgarishni bittaga qo'shib yuboradi va "o'zgarish" va "kuzatuv" orasida kechikish qoldiradi.

Linux'da bu uchun kernel'ning o'zi voqea beradi: jarayon "mana bu katalogda nima bo'lsa menga xabar ber" deydi va voqealarni oddiy fayl deskriptoridan o'qiydi. Bu **inotify** (2.6.13 dan). Uning kengroq, mount va fayl tizimi darajasida ishlaydigan va jarayon PID'ni ham beradigan hamkori **fanotify**. Dars ikkalasi ichida nima bo'lishini, `read()` qaytargan baytlar qanday ko'rinishda ekanini va hech bir kutubxona ortiga yashira olmaydigan cheklovlarni ko'rsatadi: rekursiv kuzatuv yo'qligi, voqealar birlashishi, navbat to'lishi, watch chegarasi va "atomik almashtirish watch'ni o'ldiradi" tuzog'i. Fayl tizimi darajasidagi ish 64-darsdagi VFS bilan bog'liq: voqea inode'da, nom emas, yuz beradi, shuning uchun inotify ham inode bilan ishlaydi.

## Asosiy g'oya

### Uch chaqiruv va bitta fd

inotify oddiy: `inotify_init1()` fd qaytaradi, `inotify_add_watch(fd, yo'l, mask)` shu fd'ga "watch" qo'shadi va watch'ni aniqlovchi son (**watch descriptor**, wd) qaytaradi, `inotify_rm_watch()` olib tashlaydi. Voqealar shu fd'dan `read()` bilan o'qiladi, uni `poll`, `select` va `epoll` bilan ham kutish mumkin (77-darsda epoll ichi ko'riladi). Ya'ni inotify fd'si boshqa fd'lar kabi event loop'ga ulanadi: Node.js, libuv va Go shunday ishlaydi.

Watch **inode**ga bog'lanadi, yo'lga emas. Katalogga qo'yilgan watch shu katalogning bevosita bolalari uchun voqea beradi, fayl nomi esa voqea ichida keladi. Faylning o'ziga qo'yilgan watch esa nomsiz voqealar beradi.

### Voqea formati

`read()` bir yoki bir nechta `struct inotify_event`ni to'ldirilgan holda qaytaradi:

```text
int      wd;       /* watch descriptor */
uint32_t mask;     /* voqea turi */
uint32_t cookie;   /* MOVED_FROM / MOVED_TO juftini bog'laydi */
uint32_t len;      /* name maydoni uzunligi (NUL va to'ldirish bilan) */
char     name[];   /* faqat katalog watch'ida, NUL bilan tugaydi */
```

Boshlang'ich to'rt maydon 16 bayt, undan keyin `len` bayt `name`. Shuning uchun voqea o'lchami o'zgaruvchan va ularni `16 + len` qadam bilan o'qish kerak. Masklarning asosiylari: `IN_MODIFY` 0x2, `IN_CLOSE_WRITE` 0x8, `IN_MOVED_FROM` 0x40, `IN_MOVED_TO` 0x80, `IN_CREATE` 0x100, `IN_DELETE` 0x200. Bularning hammasini laboratoriyada real baytlardan dekodlaymiz.

### Rename ikki voqea va bitta cookie

`rename(2)` katalog ichida `IN_MOVED_FROM` (eski nom) va `IN_MOVED_TO` (yangi nom) beradi va ikkalasida bir xil **cookie** bo'ladi. Bu rename cookie yagona bog'lovchi: ular ketma-ket kelishi kafolatlanmagan, orada boshqa voqealar bo'lishi mumkin. Agar fayl kuzatilayotgan katalogdan chiqib ketsa, faqat `MOVED_FROM` keladi (juftsiz), kirsa faqat `MOVED_TO`.

```mermaid
graph TD
    A["jarayon: write, rename, unlink"] --> B["VFS: inode va dentry operatsiyasi"]
    B --> C["fsnotify: watch'li inode'larni qidiradi"]
    C --> D["voqea inotify instance navbatiga qo'shiladi (bir xil oxirgi voqea bilan birlashadi)"]
    D --> E["read(fd): struct inotify_event ro'yxati"]
    D --> F["navbat to'lsa: IN_Q_OVERFLOW"]
```

## Chuqurroq: chegaralar va tuzoqlar

### Rekursiya yo'q

Katalog watch'i rekursiv emas (inotify(7)). Dastur daraxtni o'zi yurib har katalogga watch qo'yadi, yangi katalog `IN_CREATE` (`IN_ISDIR` bayrog'i bilan) ko'ringanda unga ham watch qo'yadi. Bu o'z-o'zidan poygali: katalog yaratilishi va watch qo'yilishi orasida ichida yaratilgan fayllar ko'rinmay qolishi mumkin, shuning uchun yangi katalogga watch qo'ygach uning ichini yana bir marta skanerlash kerak. Node.js'ning `fs.watch(..., { recursive: true })` ham Linux'da shunday ishlaydi: darsdagi strace'da u har katalogga va yangi faylga alohida `inotify_add_watch` chaqirdi.

### Bir xil voqealar birlashadi

Bu xususiyat event coalescing deb ataladi. inotify(7) bo'yicha, navbatdagi eng oxirgi voqea bilan bir xil bo'lgan yangi voqea (wd, mask, cookie va name teng) navbatga qo'shilmaydi va bu o'qilmagan voqealar uchun amal qiladi. Darsdagi tajribada uch marta flush qilib yozilgan fayl bitta `MODIFY` berdi. Demak: voqea sonini yozuv soniga tenglab bo'lmaydi va voqea faqat "o'zgardi" signali. Ish uchun hajm kerak bo'lsa, `stat`/`read` bilan o'zi tekshiriladi.

### Navbat va IN_Q_OVERFLOW

Har inotify instance'ning navbati `/proc/sys/fs/inotify/max_queued_events` bilan chegaralangan. Kuzatuvchi sekin bo'lsa, navbat to'ladi: yangi voqealar tashlab yuboriladi va navbatga `IN_Q_OVERFLOW` (wd = -1) yoziladi. Bu "voqealar yo'qoldi" degani va uni tiklab bo'lmaydi: to'g'ri javob kuzatiladigan daraxtni qayta skanerlash.

### Watch chegarasi

Ikkita sysctl chegarasi bor, ikkalasi ham foydalanuvchi bo'yicha (inotify(7)): `max_user_watches` va `max_user_instances`. `inotify_add_watch()` chegara tugaganda `ENOSPC` qaytaradi: bu "diskda joy yo'q" emas, "watch joyi tugadi". Standart qiymatlar bu mashinada boshqacha bo'lishi mumkin; darsdagi mashinada ular 128387, 128 va navbat uchun 16384.

### Atomik almashtirish va fayl watch'i

Ko'p dasturlar faylni xavfsiz yangilash uchun vaqtinchalik faylga yozib `rename` bilan almashtiradi (69-dars). Faylning o'ziga qo'yilgan watch eski inode'ga bog'langan: rename bilan eski inode yo'qoladi va watch ishlamay qoladi. Tajribada aynan shu ko'rsatiladi. Yechim: faylga emas, uni o'z ichiga olgan **katalogga** watch qo'yish va `MOVED_TO` (yangi nom paydo bo'ldi) hamda `CLOSE_WRITE` (yozish tugadi) voqealarini tinglash.

### Nimani ko'rmaydi

inotify(7) bo'yicha kuzatib bo'lmaydigan holatlar: `/proc`, `/sys`, `/dev/pts` kabi psevdo fayl tizimlari; tarmoq fayl tizimlarida boshqa mijoz qilgan o'zgarishlar; `mmap` orqali xotira xaritasida o'zgargan ma'lumotlar. Kuzatilayotgan katalog ustiga yangi fayl tizimi mount qilinsa, bu uchun voqea kelmaydi. Shuning uchun "yagona haqiqat manbai" sifatida inotify'ga tayanib bo'lmaydi.

### fanotify

fanotify boshqacha ishlaydi (fanotify(7)): voqea metadata'si ochilgan faylning **fd**sini va voqeani chaqirgan jarayonning **pid**ini beradi, kuzatuv butun mount (`FAN_MARK_MOUNT`) yoki fayl tizimi darajasida qo'yiladi, va "permission" voqealar jarayon fayl ochishidan oldin ruxsat so'rashga imkon beradi (antivirus, DLP). Yaratish, o'chirish, ko'chirish voqealari Linux 5.1 dan qo'shilgan (`FAN_REPORT_FID` bilan). Evaziga fanotify imtiyozli rejimda ishlaydi (fanotify_init(2)da CAP_SYS_ADMIN eslatilgan) va kernel'dan keluvchi voqea oqimi juda katta bo'lishi mumkin.

## Misol: voqealar va ularni talqin qilish

### Real voqealar: inotifywait

`inotifywait` (inotify-tools) bu mexanizmni buyruq qatoriga olib chiqadi. Bitta katalogni kuzatib, fayl yaratamiz, ikki marta yozamiz, nomini o'zgartiramiz va o'chiramiz:

```bash
inotifywait -m -e create,modify,close_write,moved_from,moved_to,delete /tmp/l74 &
echo a > a.txt; echo b >> a.txt; mv a.txt b.txt; rm b.txt
```

```text
Setting up watches.
Watches established.
/tmp/l74/ CREATE a.txt
/tmp/l74/ MODIFY a.txt
/tmp/l74/ CLOSE_WRITE,CLOSE a.txt
/tmp/l74/ MODIFY a.txt
/tmp/l74/ CLOSE_WRITE,CLOSE a.txt
/tmp/l74/ MOVED_FROM a.txt
/tmp/l74/ MOVED_TO b.txt
/tmp/l74/ DELETE b.txt
```

Har `echo >` yozish ketma-ketligi `MODIFY` + `CLOSE_WRITE` beradi, nomi o'zgarishi esa ikki voqea: `MOVED_FROM` va `MOVED_TO`.

### Xom baytlar: Python va ctypes

Kutubxonasiz, to'g'ridan-to'g'ri syscall'lar bilan: inotify instance ochamiz, katalogga watch qo'yamiz, faylga uch marta flush qilib yozamiz, nomini o'zgartiramiz va `read()` baytlarini hex'da chiqaramiz.

```bash
python3 raw.py
```

```text
160 bayt
01000000000100000000000010000000612e747874000000000000000000000001000000020000000000000010000000612e747874000000000000000000000001000000080000000000000010000000612e747874000000000000000000000001000000400000005b42000010000000612e747874000000000000000000000001000000800000005b42000010000000622e7478740000000000000000000000
```

Uch marta yozilgan fayldan bitta `MODIFY` keldi (birlashish). Besh voqea, har biri 32 bayt (16 sarlavha + 16 `name`): jami 160 bayt. Endi laboratoriyada shu baytlarni dekodlaymiz:

```os run
const evs = [
  "01000000" + "00010000" + "00000000" + "10000000" + "612e7478740000000000000000000000",
  "01000000" + "02000000" + "00000000" + "10000000" + "612e7478740000000000000000000000",
  "01000000" + "08000000" + "00000000" + "10000000" + "612e7478740000000000000000000000",
  "01000000" + "40000000" + "5b420000" + "10000000" + "612e7478740000000000000000000000",
  "01000000" + "80000000" + "5b420000" + "10000000" + "622e7478740000000000000000000000",
];
const raw = os.hex(evs.join(""));
const NAMES: Record<number, string> = { 0x2: "MODIFY", 0x8: "CLOSE_WRITE", 0x40: "MOVED_FROM", 0x80: "MOVED_TO", 0x100: "CREATE" };
const r = new os.Reader(raw, 0, { little: true });
const rows: any[] = [];
while (!r.eof) {
  const wd = r.u32(), mask = r.u32(), cookie = r.u32(), len = r.u32();
  const start = r.offset;
  const name = r.cstr();
  r.seek(start + len);
  rows.push({ wd, mask: "0x" + mask.toString(16), voqea: NAMES[mask], cookie, len, name });
}
os.table(rows);
```

```text
 wd | mask  | voqea       | cookie | len | name
----+-------+-------------+--------+-----+-------
 1  | 0x100 | CREATE      | 0      | 16  | a.txt
 1  | 0x2   | MODIFY      | 0      | 16  | a.txt
 1  | 0x8   | CLOSE_WRITE | 0      | 16  | a.txt
 1  | 0x40  | MOVED_FROM  | 16987  | 16  | a.txt
 1  | 0x80  | MOVED_TO    | 16987  | 16  | b.txt
```

Ustunlar `struct inotify_event` maydonlariga mos: `wd` hammasida 1 (bitta watch), `cookie` faqat rename juftida 0 emas (`0x425b`, ya'ni 16987) va ikkala voqeada bir xil, `len` 16: `a.txt` NUL va to'ldirish bilan 16 baytgacha cho'zilgan.

### Navbat modeli: birlashish va overflow

Endi navbat chegarasi qanday ishlashini kichik modelda ko'ramiz. Model soddalashtirilgan: oxirgi voqea bilan bir xil yangisi birlashadi, navbat to'lganda `Q_OVERFLOW` belgisi qo'yiladi va keyingi voqealar tashlanadi. Sig'im kichik (4), shuning uchun natija ko'rinadi.

```os run
type Ev = { wd: number; mask: string; cookie: number; name: string };
function makeQueue(max: number) {
  const q: Ev[] = [];
  const stat = { birlashgan: 0, tashlangan: 0 };
  const push = (e: Ev) => {
    const last = q[q.length - 1];
    if (last && last.mask === "Q_OVERFLOW") { stat.tashlangan++; return; }
    if (last && last.wd === e.wd && last.mask === e.mask && last.cookie === e.cookie && last.name === e.name) { stat.birlashgan++; return; }
    if (q.length >= max) { q.push({ wd: -1, mask: "Q_OVERFLOW", cookie: 0, name: "" }); stat.tashlangan++; return; }
    q.push(e);
  };
  return { q, stat, push };
}
const queue = makeQueue(4);
for (let i = 0; i < 100; i++) queue.push({ wd: 1, mask: "MODIFY", cookie: 0, name: "a.txt" });
for (const n of ["f1", "f2", "f3", "f4", "f5"]) queue.push({ wd: 1, mask: "CREATE", cookie: 0, name: n });
os.table(queue.q.map((e, i) => ({ "#": i, wd: e.wd, voqea: e.mask, name: e.name })));
console.log(`birlashgan: ${queue.stat.birlashgan}, tashlangan: ${queue.stat.tashlangan}`);
```

```text
 # | wd | voqea      | name
---+----+------------+-------
 0 | 1  | MODIFY     | a.txt
 1 | 1  | CREATE     | f1
 2 | 1  | CREATE     | f2
 3 | 1  | CREATE     | f3
 4 | -1 | Q_OVERFLOW |
birlashgan: 99, tashlangan: 2
```

Yuzta `MODIFY` bitta yozuvga qisqardi (99 ta birlashdi), beshta `CREATE` dan uchtasi sig'di, to'rtinchisi o'rniga `Q_OVERFLOW` (wd -1) qo'yildi va beshinchisi tashlandi. Ikki o'qish: birinchidan, "yuz marta yozildi" ma'lumoti navbatda yo'q; ikkinchidan, `f4` va `f5` yaratilgani haqida hech qanday izoh qolmadi: faqat rescan topadi.

### Atomik almashtirish: fayl watch'i va katalog watch'i

Bir xil skript (`conf.json.tmp` ga yozib `mv` bilan almashtirish) ikki xil kuzatuvchi bilan. Avval faylning o'ziga watch (ikki marta almashtirish):

```bash
inotifywait -m /tmp/l74/conf.json &
echo '{"v":2}' > conf.json.tmp; mv conf.json.tmp conf.json
echo '{"v":3}' > conf.json.tmp; mv conf.json.tmp conf.json
```

```text
Setting up watches.
Watches established.
/tmp/l74/conf.json ATTRIB 
/tmp/l74/conf.json DELETE_SELF 
```

Birinchi almashtirish `ATTRIB` va `DELETE_SELF` berdi (eski inode ketdi), ikkinchisi umuman ko'rinmadi: watch o'lgan. Endi katalogga watch va faqat kerakli voqealar:

```bash
inotifywait -m -e close_write,moved_to,delete /tmp/l74 &
echo '{"v":4}' > conf.json.tmp; mv conf.json.tmp conf.json
```

```text
Setting up watches.
Watches established.
/tmp/l74/ CLOSE_WRITE,CLOSE conf.json.tmp
/tmp/l74/ MOVED_TO conf.json
```

Katalog watch'i har almashtirishni ko'radi: `MOVED_TO conf.json` aynan "yangi konfiguratsiya joyida" degani va bu o'qishga xavfsiz payt.

### Watch'larni sanash

Qaysi jarayon qancha watch ushlab turganini kernel `/proc/<pid>/fdinfo/<fd>` orqali ko'rsatadi. Fd inotify instance bo'lsa, har watch uchun bir `inotify` qator bor:

```bash
inotifywait -m /tmp/l74/w &
ls -l /proc/$!/fd | grep inotify
cat /proc/$!/fdinfo/3
```

```text
lr-x------ 1 root root 64 Dec 15 18:10 3 -> anon_inode:inotify
pos:	0
flags:	00
mnt_id:	17
ino:	1039
inotify wd:1 ino:d4028 sdev:fe00000 mask:fff ignored_mask:0 fhandle-bytes:8 fhandle-type:1 f_handle:28400d002ac0a5d8
```

`wd:1` watch descriptor, `ino:d4028` kuzatilayotgan inode (o'n oltilik) va `mask:fff` `inotifywait` so'ragan voqealar maskasi. Chegara oshganda "kim bajaryapti" degan savolga javob: barcha `/proc/*/fd`dan `anon_inode:inotify` fd'larini topib ularning `inotify` qatorlarini sanash kerak.

### Node.js fs.watch: recursive

Node.js 22 (bu mashinada v22.23.5) Linux'da recursive watch'ni o'zi tuzadi, strace buni ko'rsatadi:

```bash
strace -f -e trace=inotify_init1,inotify_add_watch node w.js
```

```text
 inotify_init1(IN_NONBLOCK|IN_CLOEXEC) = 20
 inotify_add_watch(20, "/tmp/l74/r", IN_MODIFY|IN_ATTRIB|IN_MOVED_FROM|IN_MOVED_TO|IN_CREATE|IN_DELETE|IN_DELETE_SELF|IN_MOVE_SELF) = 1
 inotify_add_watch(20, "/tmp/l74/r/a", IN_MODIFY|IN_ATTRIB|IN_MOVED_FROM|IN_MOVED_TO|IN_CREATE|IN_DELETE|IN_DELETE_SELF|IN_MOVE_SELF) = 2
 inotify_add_watch(20, "/tmp/l74/r/a/b", IN_MODIFY|IN_ATTRIB|IN_MOVED_FROM|IN_MOVED_TO|IN_CREATE|IN_DELETE|IN_DELETE_SELF|IN_MOVE_SELF) = 3
 inotify_add_watch(20, "/tmp/l74/r/a/b/x.txt", IN_MODIFY|IN_ATTRIB|IN_MOVED_FROM|IN_MOVED_TO|IN_CREATE|IN_DELETE|IN_DELETE_SELF|IN_MOVE_SELF) = 4
```

Bitta instance (fd 20), har katalog va faylga alohida watch. Ro'yxat strace chiqishidan ENOENT va chiqish qatorlari olib tashlangan holda keltirilgan: katalog daraxtidagi har yozuv bir watch yeydi, shuning uchun `node_modules` kabi katta daraxtlar `max_user_watches`ni tez to'ldiradi.

### fanotify: mount va PID

C dasturi `fanotify_init(FAN_CLASS_NOTIF | FAN_NONBLOCK, ...)` bilan instance ochadi va `FAN_MARK_MOUNT` bilan `/tmp/l74/w` joylashgan mount'ni `FAN_OPEN | FAN_CLOSE_WRITE` voqealari uchun belgilaydi. Har voqea uchun `m->fd` ni `/proc/self/fd/<fd>` orqali yo'lga aylantirib, `pid` bilan chop etadi. Boshqa terminalda `echo hi > w/x.txt; cat w/x.txt` bajarildi va butun chiqishdan faqat `/tmp/l74/w` qatorlari olindi (`grep`):

```text
mask=0x20 pid=4426 /tmp/l74/w/x.txt
mask=0x8 pid=4426 /tmp/l74/w/x.txt
mask=0x20 pid=4501 /tmp/l74/w/x.txt
```

`0x20` (`FAN_OPEN`) va `0x8` (`FAN_CLOSE_WRITE`) bilan birga jarayon ham ko'rinadi: 4426 fayl yaratib yozdi, 4501 (`cat`) faqat ochdi. Butun mount belgilanganligi sababli o'sha qisqa vaqtda boshqa jarayonlarning ochishlari ham keldi: jami 3230 qator, ulardan 3 tasi bizning katalogga tegishli edi (qolgani dinamik kutubxonalar va loyiha fayllari, shuning uchun ularni chiqarmadik). Bu fanotify'ning kuchi va narxi: mount-darajasi kuzatuv juda keng, filtrni dastur o'zi qo'yadi.

### Mashq: voqealarni talqin qilish

`interpret` funksiyasini yozing: `MOVED_FROM`/`MOVED_TO` juftlarini cookie bilan bog'lang, juftsizlarini `moved out`/`moved in` deb belgilang va `Q_OVERFLOW` da `rescan` qaytaring. Starter rename'ni `delete` + `create` deb xato talqin qiladi.

```os run
type Ev = { kind: string; cookie?: number; name?: string };

function interpret(evs: Ev[]): string[] {
  // TODO: MOVED_FROM/MOVED_TO ni cookie bilan juftlang; Q_OVERFLOW va e'tiborsiz voqealarni hisobga oling
  const out: string[] = [];
  for (const e of evs) {
    if (e.kind === "CREATE" || e.kind === "MOVED_TO") out.push(`create ${e.name}`);
    else if (e.kind === "DELETE" || e.kind === "MOVED_FROM") out.push(`delete ${e.name}`);
    else out.push("");
  }
  return out;
}

console.log(interpret([
  { kind: "MOVED_FROM", cookie: 7, name: "a.txt" },
  { kind: "MOVED_TO", cookie: 7, name: "b.txt" },
]));
```

```os test
const E = (kind: string, cookie?: number, name?: string) => ({ kind, cookie, name });
check("CREATE va DELETE oddiy harakat", () => JSON.stringify(interpret([E("CREATE", 0, "a"), E("DELETE", 0, "b")])) === JSON.stringify(["create a", "delete b"]));
check("MOVED_FROM/MOVED_TO cookie bilan rename bo'ladi", () => JSON.stringify(interpret([E("MOVED_FROM", 7, "a.txt"), E("MOVED_TO", 7, "b.txt")])) === JSON.stringify(["rename a.txt -> b.txt"]));
check("juftlar ketma-ket bo'lmasa ham cookie bog'laydi", () => JSON.stringify(interpret([E("MOVED_FROM", 7, "a"), E("MOVED_FROM", 8, "x"), E("MOVED_TO", 8, "y"), E("MOVED_TO", 7, "b")])) === JSON.stringify(["rename a -> b", "rename x -> y"]));
check("juftsiz MOVED_FROM moved out, MOVED_TO moved in", () => JSON.stringify(interpret([E("MOVED_FROM", 5, "q"), E("MOVED_TO", 6, "z")])) === JSON.stringify(["moved out q", "moved in z"]));
check("Q_OVERFLOW rescan beradi", () => JSON.stringify(interpret([E("CREATE", 0, "a"), E("Q_OVERFLOW"), E("DELETE", 0, "b")])) === JSON.stringify(["create a", "rescan", "delete b"]));
check("MODIFY va CLOSE_WRITE natija bermaydi", () => interpret([E("MODIFY", 0, "a"), E("CLOSE_WRITE", 0, "a")]).length === 0);
```

## Qachon qo'llamaslik kerak

**Yagona haqiqat manbai sifatida.** Voqealar yo'qolishi mumkin (overflow), birlashadi, tarmoq fayl tizimlarida boshqa mijozlarning o'zgarishlari ko'rinmaydi, psevdo fayl tizimlarida ishlamaydi. Muhim ma'lumotni sinxronlash yoki zaxiralash bo'lsa, inotify faqat "tezkor ogohlantirish" va davriy to'liq tekshiruv (reconcile) bilan to'ldiriladi.

**Kam faylli, kam o'zgaradigan holat.** Bitta konfiguratsiya fayli uchun har 30 soniyada `stat` yoki `SIGHUP` bilan qayta yuklash oddiyroq va ishonchliroq. Watch infratuzilmasi qo'shadigan murakkablik (poyga, atomik almashtirish, overflow) foydadan katta bo'lishi mumkin.

**Fayl yozish tugaganini bilish uchun `MODIFY`ga tayanish.** `MODIFY` yozuv ketayotganda ham keladi, to'liq tugash esa `CLOSE_WRITE` bilan bilinadi. Hatto u ham boshqa yozuvchi ochiq bo'lsa ertaroq kelishi mumkin. Yozuvchi bilan kelishuv (vaqtinchalik nom + `rename`, kuzatuvchi `MOVED_TO`ni kutadi) ishonchliroq.

**Ruxsat va PID kerak bo'lganda inotify.** inotify PID bermaydi va ruxsat so'ramaydi: bunga fanotify (yoki audit va eBPF) kerak. Lekin fanotify imtiyoz talab qiladi va trafik hajmi katta.

## Production'da

**Chegaralarni kuzating va oshiring.** `max_user_watches` bo'yicha `ENOSPC` dev muhitda ham, serverda ham tez-tez uchraydi. Chegarani sysctl bilan oshirish mumkin (xotira sarfi kernel'da hisoblanadi, shuning uchun juda katta qiymatga ehtiyotkorlik bilan o'ting), lekin avval kuzatish kerak bo'lmagan kataloglarni (`node_modules`, `.git`, build natijalari) chiqarib tashlang. Qaysi jarayon qancha watch ushlashini yuqoridagi `/proc/<pid>/fdinfo` usuli bilan sanang.

**Overflow uchun reja.** Har kuzatuvchi `IN_Q_OVERFLOW` ni qayta skanerlash signali deb qabul qilishi kerak. Voqea ishlov beruvchisini tez qiling: o'qishni alohida oqimda qilib, voqealarni ichki navbatga tez olib qo'ying va og'ir ishni (fayl o'qish, tarmoq) undan ajrating.

**Debounce.** Bir faylga ko'plab voqea (MODIFY, ATTRIB, CLOSE_WRITE) tez ketma-ket keladi. Odatda ular nom bo'yicha 50-200 ms oynada birlashtiriladi va keyin ishlov beriladi. Birlashish kernel'da ham bor, lekin faqat o'qilmagan bir xil voqealar uchun.

**Katalog darajasida kuzating.** Konfiguratsiya va sertifikat yangilanishi uchun faylga emas, katalogga watch qo'ying va `MOVED_TO`/`CLOSE_WRITE` ni tinglang. Bu atomik almashtirishni (69-dars) to'g'ri ko'radi. Watch katalogda turgani uchun u almashtirishdan keyin ham yashaydi.

**fanotify'ni cheklab ishlating.** Mount-darajasi kuzatuv butun tizim ishini ko'radi, shuning uchun `FAN_MARK_MOUNT` o'rniga imkon qadar torroq belgi va kerakli maskalar bilan ishlang. Permission voqealarda javob bermasangiz, ochayotgan jarayon bloklanadi: agent o'lsa tizim qotib qolishi mumkin, shuning uchun bunday agentlar ehtiyotkor yoziladi.

## Xulosa

inotify kernel'dan voqea oqimini beradi: `inotify_init1`, `inotify_add_watch`, `read()` va `struct inotify_event`. Watch inode'ga bog'lanadi, rekursiv emas, bir xil o'qilmagan voqealar birlashadi va navbat to'lganda `IN_Q_OVERFLOW` (yo'qolgan voqealar uchun rescan) keladi. Rename `MOVED_FROM` va `MOVED_TO` juftiga cookie bilan bog'lanadi, atomik almashtirish esa fayl watch'ini o'ldiradi, shuning uchun katalogga watch qo'yiladi. Watch soni foydalanuvchi bo'yicha chegaralangan (`ENOSPC`). fanotify mount darajasida PID bilan kuzatadi va ruxsat so'rashga imkon beradi, lekin imtiyozli va katta hajmli. Keyingi 75-dars hamma narsa ishlayotganda ham diskdan joy yo'qolishi sabablarini ko'radi: inode tugashi va o'chirilgan lekin ochiq fayl.
