---
n: 62
slug: shared-memory
title: "Shared memory va POSIX semaphore"
summary: "Shared memory jarayonlar orasidagi eng tez IPC: ikki jarayon bitta fizik sahifalarni o'z manzil maydoniga mmap qiladi, nusxalash yo'q. POSIX tartibi shm_open, ftruncate, mmap(MAP_SHARED), shm_unlink; Linux'da obyekt /dev/shm (tmpfs) dagi fayl, kernel persistence tufayli kill -9 dan keyin ham qoladi. Sinxronizatsiya o'zingizning ishingiz: himoyasiz ikki jarayon 2 million o'rniga 1,05-1,17 million olgan, POSIX semaphore (sem_open, /dev/shm/sem.*) bilan aniq 2 million. Hisob: RssShmem, meminfo Shmem, Pss. memfd_create nomsiz anonim variant, System V (ipcs, lsipc) eski interfeys, Docker'da /dev/shm default 64 MiB. Laboratoriyada interleaving'lar to'liq sanaladi, mailbox va deadlock ko'rsatiladi."
duration: 60
sources:
  - id: man-shm-overview
    note: "shm_overview(7): POSIX shared memory tartibi, kernel persistence, /dev/shm tmpfs, semaphore bilan sinxronizatsiya"
  - id: man-shm-open
    note: "shm_open(3): nom qoidasi, O_CREAT/O_EXCL, ftruncate bilan o'lcham, shm_unlink"
  - id: man-sem-overview
    note: "sem_overview(7): named va unnamed semaphore, sem_post/sem_wait, sem_unlink, persistence"
  - id: man-memfd
    note: "memfd_create(2): anonim fayl, /proc/self/fd dagi memfd: nomi, MFD_CLOEXEC, MFD_ALLOW_SEALING"
quiz:
  - q: "Docker konteynerida ishlayotgan dastur (masalan, brauzer yoki parallel so'rovli ma'lumotlar bazasi) shared memory'ga yozganda `No space left on device` bilan yiqiladi, hostda esa 16 GB bo'sh joy bor. Sabab?"
    options:
      - "Konteynerning disk quotasi tugagan"
      - "Konteynerdagi `/dev/shm` alohida tmpfs va uning default hajmi 64 MiB (moby'da `DefaultShmSize`), host'ning RAM'i bilan bog'liq emas. `--shm-size` bilan oshiriladi"
      - "`/dev/shm` faqat root yozadi"
      - "Docker shared memory'ni butunlay taqiqlaydi"
    answer: 1
    explain: "POSIX shared memory Linux'da `/dev/shm` (tmpfs) dagi fayl, hajmi shu mount'ning `size` parametriga bog'liq. Bu muhitda `tmpfs 16G`, lekin Docker daemon konteyner uchun default 64 MiB beradi (moby'da `DefaultShmSize = 64 * 1024 * 1024`). Yechim: `docker run --shm-size=...` yoki `/dev/shm` ga hajmli tmpfs mount."
  - q: "Ikkita jarayon umumiy xotiradagi bitta hisoblagichni 1 000 000 martadan oshirdi, natija 2 000 000 emas, 1 171 193 chiqdi. Nega?"
    options:
      - "Kernel bir nechta yozuvni birlashtirdi"
      - "`mmap` xotirani nusxalaydi, shuning uchun jarayonlar har biri o'z hisoblagichini oshirdi"
      - "Hisoblagich `int` va 1 million'dan keyin to'lib ketdi"
      - "`*cnt = *cnt + 1` uchta qadam (o'qish, qo'shish, yozish): ikki jarayon bir xil qiymatni o'qib, bir xil yangi qiymatni yozadi va bitta oshirish yo'qoladi. Sinxronizatsiya (semaphore, mutex yoki atomik amal) kerak"
    answer: 3
    explain: "Umumiy xotira tezlik beradi, lekin sinxronizatsiya bermaydi. Real o'lchovda himoyasiz variant uch urinishda 1 099 888, 1 048 739 va 1 171 193 berdi (har safar boshqacha), `sem_wait`/`sem_post` bilan esa aniq 2 000 000. Laboratoriyada `threads.explore` shu yo'qotishni hamma interleaving'lar ichidan topdi (oltitadan to'rttasi 1 beradi)."
  - q: "Jarayon `kill -9` bilan o'ldirildi. `ls /dev/shm` da uning shared memory fayli hali turibdi va `Shmem` hisoblagichi pasaymadi. Kernel nega o'zi tozalamadi?"
    options:
      - "POSIX shared memory obyekti kernel persistence'ga ega: nomi `shm_unlink` bilan o'chirilmaguncha yoki tizim o'chmaguncha yashaydi, jarayon o'lishi bilan bog'liq emas"
      - "Chunki `kill -9` kernel'ni to'xtatib qo'yadi"
      - "Fayl tmpfs'da emas, diskda, shuning uchun qoladi"
      - "Chunki jarayon zombie bo'lib qoldi"
    answer: 0
    explain: "shm_overview(7): obyekt tizim o'chgunga yoki barcha jarayonlar unmap qilib va `shm_unlink` chaqirgunga qadar mavjud. Tajribada 8 MiB obyekt `kill -9` dan keyin ham `/dev/shm/l62big` da qoldi va `Shmem` 24852 kB da turdi. Chora: ishga tushganda eski nomni `shm_unlink` qilish, tozalovchi skript yoki `memfd_create` (nomsiz, havolalar tugasa o'zi yo'qoladi)."
  - q: "`memfd_create(\"buf\", 0)` va `shm_open(\"/buf\", ...)` o'rtasida amaliy farq nima?"
    options:
      - "Farq yo'q, ikkalasi ham `/dev/shm` da fayl yaratadi"
      - "`memfd_create` faqat root uchun"
      - "`memfd_create` nomsiz anonim fayl beradi: `/dev/shm` da yozuv yo'q (`/proc/self/fd` da `/memfd:buf (deleted)` ko'rinadi), nom to'qnashuvi yo'q va hamma havolalar yopilganda o'zi yo'qoladi. Boshqa jarayonga fd uzatib (SCM_RIGHTS, 61-dars) beriladi"
      - "`memfd_create` xotirani diskka yozadi"
    answer: 2
    explain: "memfd_create(2): anonim fayl, barcha havolalar tugasa avtomatik o'chadi, nomi faqat debug uchun va `/proc/self/fd/N` da `/memfd:nom (deleted)` ko'rinishida. Real tajriba: `fayl nomi /dev/shm da bormi: False`. Boshqa jarayonga uzatish uchun nom emas, fd kerak: 61-darsdagi SCM_RIGHTS."
  - q: "Ikki jarayon bitta 8 MiB shared memory'ni mmap qilib hammasini tegdi. `ps` har birida RSS ~8 MiB ko'rsatadi. Tizim jami nechta xotira ishlatyapti?"
    options:
      - "16 MiB, har jarayon uchun alohida"
      - "Bir marta, ya'ni 8 MiB: fizik sahifalar umumiy. `/proc/meminfo` da `Shmem` 8 MiB ga oshdi (16668 -> 24852 kB), `Pss` esa sahifani sharing qilganlar orasida bo'ladi"
      - "0, chunki shared memory xotira hisobiga kirmaydi"
      - "4 MiB, kernel siqadi"
    answer: 1
    explain: "RSS har jarayon uchun o'z xaritasini sanaydi, shuning uchun RSS yig'indisi tizim xotirasidan katta chiqishi mumkin. Real o'lchov: `RssShmem` = 8192 kB, `meminfo` dagi `Shmem` 8184 kB ga oshdi. Laboratoriyada ikki jarayon 16 sahifadan mmap qildi: har birining RSS 64 kB, lekin `Pss` 32 kB va `Cached` bir marta (64 kB)."
  - q: "`sem_open(\"/jobs\", O_CREAT, 0600, 1)` bilan yaratilgan named semaphore va `sem_init(&s, 1, 1)` bilan inisializatsiya qilingan unnamed semaphore'ning farqi?"
    options:
      - "Named semaphore nom orqali topiladi (Linux'da `/dev/shm/sem.jobs`), unnamed esa o'zi turgan xotira bo'lagida yashaydi va jarayonlar orasida ishlashi uchun shu xotira shared bo'lishi (va `pshared` != 0) kerak"
      - "Named semaphore faqat bitta jarayon uchun"
      - "Unnamed semaphore doim thread'lar orasida ishlaydi, jarayonlar orasida emas"
      - "Ular bir xil, faqat nomi boshqacha"
    answer: 0
    explain: "sem_overview(7): named semaphore `/nom` ko'rinishida, `sem_open` bilan ochiladi, `sem_unlink` bilan o'chadi va tizim o'chgunga qadar yashaydi. Unnamed semaphore xotirada turadi: jarayonlararo bo'lsa, `shm_open` yoki SysV segmenti kabi umumiy xotirada joylashishi shart. Real o'lchov: `sem.l62sem` fayli 32 bayt."
  - q: "Mailbox laboratoriyasida `empty` semaphore'ni 1 o'rniga 0 bilan boshlasak nima bo'ladi (producer `semWait(\"empty\")` dan boshlaydi)?"
    options:
      - "Producer birinchi xabarni yozadi, consumer o'qiydi: hech narsa o'zgarmaydi"
      - "Consumer 0 ni o'qiydi"
      - "Dastur xato bilan tugaydi: semaphore manfiy bo'lolmaydi"
      - "Ikkala oqim ham abadiy kutadi (deadlock): producer `empty` ni kutadi, consumer `full` ni kutadi va hech kim `post` qilmaydi"
    answer: 3
    explain: "Semaphore boshlang'ich qiymati protokolning bir qismi. `empty = 1` (bo'sh slot bor) bilan hamma interleaving'larda `got = 30`, `empty = 0` bilan esa yagona natija deadlock. Real C dasturida bunday xato jarayonni abadiy uxlatadi."
task:
  title: "Semaphore bilan hisoblagich: hamma interleaving"
  prompt: |
    `increments(n, guard, initial)` funksiyasini yozing. U `n` ta oqim yaratadi: har oqim umumiy `count` ni bir marta oshiradi (`load`, so'ng `store(v + 1)`). Agar `guard` rost bo'lsa, oshirish `s` semaphore bilan o'raladi (`semWait("s")` ... `semPost("s")`), semaphore boshlang'ich qiymati `initial`.

    Natija: `{ finals, deadlocks }`:

    - `finals` - deadlock bo'lmagan hamma bajarilishlarda `count` ning yakuniy qiymatlari, takrorlarsiz, o'sish tartibida;
    - `deadlocks` - deadlock bilan tugagan bajarilishlar soni.

    `os.threads.explore` hamma interleaving'larni sanaydi, shuning uchun natija tasodifga bog'liq emas. Misollar: himoyasiz ikki oqimda `[1, 2]` (yo'qotilgan yangilanish bor), himoyalangan holatda `[2]`, boshlang'ich qiymat 0 bo'lsa hamma bajarilish deadlock.
  lang: ts
  starter: |
    function increments(n: number, guard: boolean, initial = 1) {
      const r = os.threads.explore({
        shared: { count: 0 },
        sems: { s: initial },
        threads: Array.from({ length: n }, () => function* (t: any) {
          // TODO: guard bo'lsa semWait("s") va semPost("s") bilan o'rang
          const v = yield t.load("count");
          yield t.store("count", v + 1);
        }),
      });
      // TODO: deadlock bo'lmagan bajarilishlarning final.count qiymatlari (noyob, tartiblangan)
      return { finals: [] as number[], deadlocks: 0 };
    }

    console.log(JSON.stringify(increments(2, false)), JSON.stringify(increments(2, true)));
  solution: |
    function increments(n: number, guard: boolean, initial = 1) {
      const r = os.threads.explore({
        shared: { count: 0 },
        sems: { s: initial },
        threads: Array.from({ length: n }, () => function* (t: any) {
          if (guard) yield t.semWait("s");
          const v = yield t.load("count");
          yield t.store("count", v + 1);
          if (guard) yield t.semPost("s");
        }),
      });
      const finals = [...new Set(r.outcomes.filter((o: any) => !o.deadlock).map((o: any) => o.final.count as number))].sort((a, b) => a - b);
      return { finals, deadlocks: r.deadlocks.length };
    }

    console.log(JSON.stringify(increments(2, false)), JSON.stringify(increments(2, true)));
  solutionNotes: |
    - `load` va `store` alohida atomik qadam, orada boshqa oqim kirishi mumkin. Shuning uchun himoyasiz ikki oqimda ikkalasi ham 0 ni o'qib 1 yozishi mumkin: natija `[1, 2]`. Uch oqimda `[1, 2, 3]` va 90 ta interleaving.
    - Semaphore boshlang'ich qiymati 1 bo'lsa mutex vazifasini bajaradi: faqat bitta oqim `semWait` dan o'tadi, qolganlari `semPost` gacha kutadi. Kritik bo'lak ketma-ket bajariladi va yagona natija `n`. Interleaving soni keskin kamayadi (3 oqimda 6 ta: oqimlar tartibi).
    - Boshlang'ich qiymat 0 bo'lsa hech kim `semWait` dan o'tmaydi: hamma bajarilish deadlock, `finals` bo'sh. Real dasturda bu jarayonning abadiy uxlashi: `deadlocks` ni filtrlamasangiz `final.count = 0` ni haqiqiy natija deb adashasiz.
    - `r.outcomes` ichidagi `deadlock` bayrog'ini tekshirmaslik eng ko'p uchraydigan xato. `Set` va `sort((a, b) => a - b)` takror va tartibni hal qiladi (oddiy `sort()` sonlarni matn sifatida solishtiradi).
    - Modelda semaphore faqat hisoblagich; real POSIX semaphore ham shunday, lekin real tizimda `sem_wait` signal bilan uzilishi mumkin (EINTR, 58-dars).
  checklist:
    - "`guard` bo'lsa kritik bo'lak `semWait` va `semPost` orasida"
    - "Semaphore boshlang'ich qiymati `initial` ga teng"
    - "Deadlock bilan tugagan bajarilishlar `finals` ga kirmaydi"
    - "`finals` noyob va son bo'yicha tartiblangan"
---

## Muammo

Ikkita ishchi jarayon bir xil katta buferni (masalan, 500 MB rasmni) qayta ishlaydi. Har biri uni pipe orqali olsa, ma'lumot ikki marta nusxalanadi, kernel orqali o'tadi va xotira ikki baravar sarflanadi. Shared memory shuni hal qiladi: ikkala jarayon bitta fizik sahifalarni o'z manzil maydoniga ulaydi, nusxalash yo'q. Lekin darrov yangi muammolar paydo bo'ladi: ikki jarayon bitta hisoblagichni oshirsa, yangilanishlar yo'qoladi; jarayon `kill -9` bilan o'lsa, `/dev/shm` da fayllar yig'ilib boradi; Docker konteynerida shared memory yozishi `No space left on device` bilan yiqiladi, hostda esa 16 GB bo'sh joy bor.

Bu darsda POSIX shared memory (`shm_open`, `mmap`), uni himoyalovchi POSIX semaphore, kernel xotirani qanday sanashi (`Shmem`, `RssShmem`, `Pss`), anonim `memfd_create` va eski System V interfeysini ko'ramiz. Hammasi real o'lchovlar bilan: yo'qotilgan yangilanishlar soni, `/dev/shm` dagi fayllar, `kill -9` dan keyin qolgan obyekt.

## Asosiy g'oya

### Nega shared memory eng tez IPC

Pipe va socket'da (60-61-darslar) ma'lumot yuboruvchining buferidan kernel buferiga, u yerdan qabul qiluvchining buferiga nusxalanadi, har safar system call bilan. **Shared memory** (umumiy xotira) bu zanjirni uzadi: kernel ikki jarayonning virtual manzillarini bitta fizik sahifalarga bog'laydi (`mmap` 41-darsda, page fault 40-darsda), keyin oddiy xotira o'qish va yozish tezligida ishlanadi. System call faqat ulanishda kerak, ma'lumot almashishda yo'q.

Narxi: kernel hech narsa kafolatlamaydi. Pipe'da `write` va `read` navbatni, bloklanishni va EOF'ni o'zi hal qilar edi. Umumiy xotirada bu hammasi sizning ishingiz: kim qachon yozishi, ma'lumot tayyorligi va parallel yozuvlardan himoya.

### POSIX shared memory: to'rt qadam

**POSIX shared memory** ketma-ketligi shm_overview(7) da sanalgan:

1. **`shm_open(name, O_CREAT | O_RDWR, mode)`** - nomi `/` bilan boshlanadigan obyektni yaratadi yoki ochadi va fd qaytaradi (fayl `open` kabi). Nom bitta `/` dan boshlanadi, ichida boshqa `/` bo'lmaydi, uzunligi `NAME_MAX` (255) gacha.
2. **`ftruncate(fd, size)`** - yangi obyekt uzunligi 0, shuning uchun o'lchamni o'zingiz qo'yasiz.
3. **`mmap(NULL, size, PROT_READ | PROT_WRITE, MAP_SHARED, fd, 0)`** - obyektni manzil maydoniga ulaydi. `MAP_SHARED` muhim: yozuvlar obyektda ko'rinadi va boshqa jarayon ham ko'radi (`MAP_PRIVATE` bo'lsa copy-on-write bo'lardi).
4. **`shm_unlink(name)`** - nomni o'chiradi. Obyekt hamma jarayonlar `munmap` qilguncha yashaydi.

Boshqa jarayon shu nomni `shm_open` qilib, o'sha sahifalarni oladi. Fd yopilsa ham, mapping ishlayveradi: fd faqat ulash uchun kerak.

### Sinxronizatsiya: semaphore

Umumiy xotira yagona ma'lumot egasi emas: ikki jarayon bitta `*cnt = *cnt + 1` ni bajarsa, bu uchta qadam (o'qish, qo'shish, yozish) va ular aralashishi mumkin (race condition, 51-dars; semaphore 54-darsda). Himoya vositasi **POSIX semaphore**: `sem_wait` hisoblagichni kamaytiradi (nol bo'lsa kutadi), `sem_post` oshiradi va kutuvchini uyg'otadi. Boshlang'ich qiymati 1 bo'lsa mutex vazifasini bajaradi, 0 bo'lsa "hodisa tayyor" signali.

sem_overview(7) ikki shaklni farqlaydi:

- **named semaphore**: `/nom` ko'rinishidagi nom, `sem_open` bilan ochiladi (har jarayon o'zi), `sem_unlink` bilan o'chadi. Linux'da `/dev/shm` da `sem.nom` fayli bo'ladi.
- **unnamed semaphore**: o'zi xotirada turadi, `sem_init(&s, pshared, value)` bilan boshlanadi. Jarayonlararo ishlashi uchun `pshared != 0` va semaphore umumiy xotiraga (masalan, shm obyektiga) joylashtirilishi kerak, aks holda faqat bitta jarayon thread'lari uchun.

## Chuqurroq: hisob, persistence va boshqa variantlar

### /dev/shm va kernel persistence

Linux'da POSIX shared memory obyektlari `/dev/shm` dagi **tmpfs** (xotiradagi virtual fayl tizimi, 71-dars) da yaratiladi: `shm_open("/l62shm")` aslida `/dev/shm/l62shm` faylini ochadi. Shu sabab uni `ls`, `rm`, `stat` bilan ko'rish mumkin, ACL ishlaydi, hajmi esa mount'ning `size` parametri bilan cheklanadi (bu muhitda 16 GB, `df -h /dev/shm`).

shm_overview(7) bo'yicha obyektlar **kernel persistence**ga ega: ular tizim o'chgunga yoki barcha jarayonlar unmap qilib `shm_unlink` chaqirgunga qadar yashaydi. Bu jarayon o'lishi bilan nom ham o'lmasligini bildiradi: `kill -9` dan keyin fayl va band qilingan xotira (`Shmem`) qoladi. Named semaphore uchun ham xuddi shu qoida.

### Xotira hisobi: Shmem, RssShmem, Pss

Shared sahifalar bir marta ajratiladi, lekin har jarayon o'z xaritasi bo'yicha sanaydi:

- `/proc/<pid>/status` da `RssShmem` - shu jarayon xaritasidagi shmem sahifalari;
- `/proc/meminfo` da `Shmem` - tizim bo'yicha tmpfs va shared anonim sahifalar (bir marta);
- `Pss` (Proportional Set Size) - umumiy sahifa uni ulashayotgan jarayonlar orasida bo'linadi, shuning uchun yig'indi haqiqiy sarfga mos.

Shu sabab `ps` dagi RSS'lar yig'indisi RAM'dan katta chiqishi mumkin: sharing bir sahifani bir necha marta sanaydi.

### memfd_create

`memfd_create("nom", flags)` fayl tizimida nomsiz anonim fayl yaratib, fd qaytaradi. Xotira va xatti-harakat shared obyektga o'xshaydi (`ftruncate`, `mmap`), lekin `/dev/shm` da yozuv yo'q, nom to'qnashuvi bo'lmaydi va hamma havolalar yopilsa o'zi tozalanadi. memfd_create(2) bo'yicha `nom` faqat debug uchun, `/proc/self/fd/N` da `/memfd:nom (deleted)` ko'rinishida. Obyektni boshqa jarayonga uzatish nom bilan emas, fd uzatish bilan: SCM_RIGHTS (61-dars). `MFD_CLOEXEC` va `MFD_ALLOW_SEALING` bayroqlari bor (sealing bilan fayl hajmi yoki mazmuni qulflanadi).

### System V IPC

POSIX'dan oldingi **System V IPC** (`shmget`, `shmat`, semaphore massivlari `semget`) eski dasturlarda hamon uchraydi. Ular kalit (`key`) va son ID bilan ishlaydi, fayl tizimida ko'rinmaydi, kuzatuv `ipcs` va `lsipc` bilan, o'chirish `ipcrm` bilan. Chegaralar `kernel.shmmax`, `shmall`, `shmmni` (bu muhitda `shmmni = 4096`, qolganlari sig'imni amalda cheklamaydi). Yangi kod uchun POSIX tavsiya qilinadi: nom fayl tizimida ko'rinadi, fd bilan ishlaydi.

## Misol: yo'qotilgan yangilanish va mailbox

Birinchi laboratoriya `os.threads.explore` bilan ikki oqim bitta hisoblagichni bir martadan oshirgandagi hamma interleaving'larni sanaydi: avval himoyasiz, keyin semaphore bilan.

```os run
const spec = (guard: boolean) => ({
  shared: { count: 0 },
  sems: { s: 1 },
  threads: [0, 1].map(() => function* (t: any) {
    if (guard) yield t.semWait("s");
    const v = yield t.load("count");
    yield t.store("count", v + 1);
    if (guard) yield t.semPost("s");
  }),
});
for (const guard of [false, true]) {
  const r = os.threads.explore(spec(guard));
  const finals = new Map<string, number>();
  for (const o of r.outcomes) finals.set(JSON.stringify(o.final), (finals.get(JSON.stringify(o.final)) ?? 0) + o.count);
  console.log(guard ? "semaphore bilan:" : "himoyasiz:", [...finals].map(([k, c]) => `${k} x${c}`).join("  "), "| interleaving:", r.runs);
}
```

```text
himoyasiz: {"count":2} x2  {"count":1} x4 | interleaving: 6
semaphore bilan: {"count":2} x2 | interleaving: 2
```

Himoyasiz oltita interleaving'dan to'rtasi `count = 1` beradi: ikkala oqim ham 0 ni o'qib, 1 ni yozgan, bitta oshirish yo'qolgan. Semaphore bilan faqat ikkita tartib qoladi (birinchi oqim ikkinchidan oldin yoki keyin) va natija doim 2. Real jarayonlarda xuddi shu hodisa uchun C dasturida (`l62race`) ikki jarayon 1 000 000 martadan oshirdi:

```bash
./l62race; ./l62race g; ls /dev/shm | grep l62
```

```text
himoyasiz: kutilgan 2000000, olingan 1171193
sem bilan: kutilgan 2000000, olingan 2000000
-rw------- 1 root root 4096 Dec 15 18:15 l62shm
-rw------- 1 root root   32 Dec 15 18:15 sem.l62sem
```

Himoyasiz variant bir million yangilanishni yo'qotdi. Uch urinishdagi natijalar: 1 099 888, 1 048 739 va 1 171 193 (har safar boshqacha, 1,05-1,17 million oralig'ida), hech biri 2 000 000 emas. Semaphore bilan aniq 2 000 000, lekin sekinroq (har oshirishda `sem_wait`/`sem_post`). Ikkinchi `ls` qatori semaphore ham fayl ekanini ko'rsatadi: `l62shm` 4096 bayt (`ftruncate`) va `sem.l62sem` 32 bayt.

Ikkinchi laboratoriya semaphore'ni signal sifatida ishlatadi: bir uyali mailbox. Producer `empty` ni kutib slotga yozadi va `full` ni `post` qiladi, consumer teskarisini bajaradi.

```os run
// bir uyali mailbox: shared memory'da slot, ikkita semaphore
function mailbox(emptyInit: number) {
  const r = os.threads.explore({
    shared: { slot: 0, got: 0 },
    sems: { empty: emptyInit, full: 0 },
    threads: [
      function* producer(t: any) {
        for (const v of [10, 20]) {
          yield t.semWait("empty");
          yield t.store("slot", v);
          yield t.semPost("full");
        }
      },
      function* consumer(t: any) {
        for (let i = 0; i < 2; i++) {
          yield t.semWait("full");
          const v = yield t.load("slot");
          yield t.add("got", v);
          yield t.semPost("empty");
        }
      },
    ],
  });
  const finals = [...new Set(r.outcomes.filter((o: any) => !o.deadlock).map((o: any) => o.final.got))];
  console.log(`empty=${emptyInit}: got = ${JSON.stringify(finals)}, deadlock: ${r.deadlocks.length}, runs: ${r.runs}`);
}
mailbox(1);
mailbox(0);
```

```text
empty=1: got = [30], deadlock: 0, runs: 1
empty=0: got = [], deadlock: 1, runs: 1
```

`empty = 1` ("bo'sh slot bor") bilan consumer ikkala xabarni ham oladi (10 + 20 = 30) va deadlock yo'q: semaphore'lar ikki oqimni qat'iy navbatma-navbat ishlashga majburlaydi, shuning uchun interleaving bitta. `empty = 0` bilan producer `empty` ni, consumer `full` ni kutadi va hech kim `post` qilmaydi: deadlock. Boshlang'ich qiymat protokolning bir qismi.

Uchinchi laboratoriya `os.mm` modelida ikki jarayon bitta shared fayl xaritasini ulaydi: xotira bir marta ishlatiladi, lekin har jarayonning RSS'i to'liq.

```os run
const sys = new os.mm.System({ ram: 1000, swap: 0 });
sys.file("shm", 16);
const a = sys.spawn("a"), b = sys.spawn("b");
const ra = a.mmap(16, { file: "shm", shared: true, write: true });
const rb = b.mmap(16, { file: "shm", shared: true, write: true });
a.touch(ra, 0, 16, { write: true });
b.touch(rb, 0, 16, { write: true });
console.log(JSON.stringify(a.status()));
console.log(JSON.stringify(b.status()));
console.log(JSON.stringify(sys.meminfo()));
```

```text
{"pid":100,"name":"a","alive":true,"VmSize":64,"VmRSS":64,"RssAnon":0,"RssFile":64,"VmSwap":0,"Pss":32,"minflt":0,"majflt":16,"rssPages":16,"swapPages":0}
{"pid":101,"name":"b","alive":true,"VmSize":64,"VmRSS":64,"RssAnon":0,"RssFile":64,"VmSwap":0,"Pss":32,"minflt":16,"majflt":0,"rssPages":16,"swapPages":0}
{"MemTotal":4000,"MemFree":3936,"MemAvailable":4000,"Cached":64,"Dirty":64,"AnonPages":0,"SwapTotal":0,"SwapFree":0,"CommitLimit":2000,"Committed_AS":0}
```

Ikkala jarayonda `VmRSS` 64 kB, lekin `Pss` 32 kB dan va tizim bo'yicha `Cached` faqat 64 kB: 16 sahifa bir marta, ikki jarayon orasida bo'lingan. Birinchi jarayon sahifalarni "yuklagani" uchun `majflt`, ikkinchisi tayyor keshdan olgani uchun `minflt`. (Model umumiy xaritani `RssFile` deb hisoblaydi, real Linux'da tmpfs sahifalar `RssShmem` bo'ladi, quyida.)

### Real Linux'da o'lchovlar

Hamma natijalar shu muhitdan (kernel 6.18.44, Python 3.13). Python `multiprocessing.shared_memory` `shm_open` ishlatadi: 8 MiB obyekt yaratib, har sahifaga yozamiz va holatni ko'ramiz, so'ng `kill -9`.

```bash
grep '^Shmem:' /proc/meminfo; python3 big.py > big.out & BP=$!; sleep 1; cat big.out
ls -l /dev/shm/l62big; grep l62big /proc/$BP/maps
grep -E 'RssShmem|RssAnon|RssFile' /proc/$BP/status; ls -l /proc/$BP/fd | grep shm
grep '^Shmem:' /proc/meminfo; kill -9 $BP; wait $BP
ls -l /dev/shm/l62big; grep '^Shmem:' /proc/meminfo
```

```text
Shmem:             16668 kB
pid 25394
-rw------- 1 root root 8388608 Dec 15 18:15 /dev/shm/l62big
7f6dcfb12000-7f6dd0312000 rw-s 00000000 00:1c 31                         /dev/shm/l62big
RssAnon:	    6720 kB
RssFile:	    9876 kB
RssShmem:	    8192 kB
lrwx------ 1 root root 64 Dec 15 18:15 3 -> /dev/shm/l62big
lrwx------ 1 root root 64 Dec 15 18:15 4 -> /dev/shm/l62big
Shmem:             24852 kB
-rw------- 1 root root 8388608 Dec 15 18:15 /dev/shm/l62big
Shmem:             24852 kB
```

`maps` da ruxsatlar `rw-s`: oxirgi `s` - shared (private bo'lsa `p`). `RssShmem` 8192 kB, `meminfo` dagi `Shmem` 16668 dan 24852 kB ga (+8184) oshdi, ya'ni xotira bir marta ajratildi. Eng muhimi oxirgi ikki qator: `kill -9` dan keyin fayl ham, `Shmem` ham joyida. Fayl tmpfs'da, jarayon bilan birga o'lmaydi (Python'ning resource tracker'ini maxsus o'chirib qo'ydik, aks holda u tozalagan bo'lardi).

Endi `memfd_create` va System V:

```bash
python3 memfd.py; ipcmk -M 4096; ipcs -m; lsipc -m
```

```text
pid 25797 fd 3
/memfd:l62buf (deleted)
fayl nomi /dev/shm da bormi: False
id=20

------ Shared Memory Segments --------
key        shmid      owner      perms      bytes      nattch     status      
0x997abb43 20         root       644        4096       0                       

KEY        ID     PERMS OWNER SIZE NATTCH STATUS CTIME  CPID LPID COMMAND
0x997abb43 20 rw-r--r--  root   4K      0        18:15 25946    0 
```

`memfd_create` obyekti `/proc/self/fd/3` da `/memfd:l62buf (deleted)`, `/dev/shm` da fayl yo'q. System V segmenti esa fayl tizimida ko'rinmaydi, lekin `ipcs -m` va `lsipc -m` ro'yxatida (key, id, `nattch` = ulangan jarayonlar soni). Sinov tugagach `ipcrm -m 20` bilan o'chirdik.

### Mashq: semaphore bilan hisoblagich

`increments(n, guard, initial)` hamma interleaving'larni sanasin va deadlock'ni alohida ko'rsatsin.

```os run
function increments(n: number, guard: boolean, initial = 1) {
  const r = os.threads.explore({
    shared: { count: 0 },
    sems: { s: initial },
    threads: Array.from({ length: n }, () => function* (t: any) {
      // TODO: guard bo'lsa semWait("s") va semPost("s") bilan o'rang
      const v = yield t.load("count");
      yield t.store("count", v + 1);
    }),
  });
  // TODO: deadlock bo'lmagan bajarilishlarning final.count qiymatlari (noyob, tartiblangan)
  return { finals: [] as number[], deadlocks: 0 };
}

console.log(JSON.stringify(increments(2, false)), JSON.stringify(increments(2, true)));
```

```os test
check("himoyasiz ikki oqim: yangilanish yo'qoladi", () => JSON.stringify(increments(2, false).finals) === "[1,2]");
check("himoyasiz uch oqim: 1, 2 va 3", () => JSON.stringify(increments(3, false).finals) === "[1,2,3]");
check("semaphore bilan ikki oqim: faqat 2", () => JSON.stringify(increments(2, true).finals) === "[2]");
check("semaphore bilan uch oqim: faqat 3, deadlock yo'q", () => {
  const r = increments(3, true);
  return JSON.stringify(r.finals) === "[3]" && r.deadlocks === 0;
});
check("boshlang'ich qiymat 0: deadlock va natija yo'q", () => {
  const r = increments(2, true, 0);
  return r.finals.length === 0 && r.deadlocks > 0;
});
```

## Qachon qo'llamaslik kerak

Shared memory faqat bir mashinada ishlaydi va xatolarga eng ko'p ochiq IPC. Ma'lumot kam bo'lsa (so'rovlar, komandalar, kichik xabarlar), pipe yoki Unix socket (60-61-darslar) soddaroq: kernel navbat, bloklanish va chegarani o'zi hal qiladi. Umumiy xotira katta buferlar, tez-tez o'qiladigan umumiy holat (keshlar, ring buffer, ma'lumotlar bazasi bufer pool'i) uchun asoslangan.

Boshqa tomondan, shared memory ichida oddiy pointer'larni saqlamang: har jarayon obyektni boshqa manzilga mmap qilishi mumkin (`7f6d...` jarayondan jarayonga farq qiladi), shuning uchun ofsetlar ishlating. Umumiy xotiraga mutex yoki semaphore'siz yozmang. Bitta jarayon o'lsa, boshqalarga o'sha obyekt va semaphore holati qolishi mumkinligini hisobga oling: semaphore'ni ushlab o'lgan jarayon hammani qulflab qo'yadi (robust mutex'lar yoki taymaut bilan `sem_timedwait` kerak).

Noto'g'ri tasavvurlar: "shared memory o'zi thread-safe" (yo'q, yuqoridagi 1,05-1,17 million); "jarayon tugasa obyekt ham tozalanadi" (yo'q, kernel persistence); "`ps` dagi RSS yig'indisi haqiqiy sarf" (yo'q, shared sahifa har jarayonda sanaladi); "`/dev/shm` bepul cheksiz xotira" (u tmpfs, RAM va swap'dan oladi, mount `size` bilan cheklanadi).

## Production'da

Tozalash birinchi o'rinda: `ls -l /dev/shm`, `df -h /dev/shm`, `grep Shmem /proc/meminfo`. Egasiz fayllar yig'ilsa, ularni ishlatayotgan jarayonlarni `lsof /dev/shm/nom` bilan toping va keyin `rm` qiling (nomni o'chirish mavjud mapping'larni buzmaydi, xotira oxirgi `munmap` da qaytadi). Ilova ishga tushganda o'zining eski nomlarini `shm_unlink` / `sem_unlink` qilsin yoki unique nom (PID yoki UUID) ishlatsin. System V uchun `ipcs -m`, `nattch = 0` bo'lganlarni `ipcrm` bilan o'chiring.

Docker'da `/dev/shm` default hajmi 64 MiB (moby manbasida `DefaultShmSize = 64 * 1024 * 1024`), host RAM'iga bog'liq emas. Brauzer (Chromium/Playwright), parallel ishlaydigan ma'lumotlar bazasi va ML dataloader'lari ko'pincha shu chegaraga urilib `No space left on device` yoki crash beradi. Yechim: `docker run --shm-size=1g` (compose'da `shm_size`) yoki `/dev/shm` ga alohida tmpfs mount. Kubernetes'da hajmni `emptyDir` (`medium: Memory`) bilan `/dev/shm` ga mount qilish keng tarqalgan, lekin xotira limiti (cgroup) ichiga kirishini unutmang: tmpfs sahifalari ham konteyner xotirasi hisobida.

Kuzatuv: jarayon qancha shared xotira ushlayotganini `RssShmem` (`/proc/<pid>/status`) va `Pss` (`/proc/<pid>/smaps_rollup`) ko'rsatadi. Tizim bo'yicha o'sishni `Shmem` bildiradi.

## Xulosa

- Shared memory eng tez IPC: ikki jarayon bitta fizik sahifalarni `mmap(MAP_SHARED)` qiladi, nusxalash yo'q, lekin sinxronizatsiya sizning ishingiz. POSIX tartibi: `shm_open`, `ftruncate`, `mmap`, `shm_unlink`. Linux'da obyekt `/dev/shm` (tmpfs) dagi fayl.
- Himoyasiz ikki jarayon 2 000 000 o'rniga 1,05-1,17 million oldi, `sem_wait`/`sem_post` bilan aniq 2 000 000. Laboratoriyada `explore` yo'qotishni hamma interleaving'lardan topdi, semaphore boshlang'ich qiymati protokolning bir qismi (0 bo'lsa deadlock).
- POSIX semaphore ikki xil: named (`sem_open`, `/dev/shm/sem.nom`) va unnamed (`sem_init`, umumiy xotirada, `pshared != 0`).
- Kernel persistence: obyektlar `shm_unlink` yoki reboot'gacha qoladi, `kill -9` dan keyin ham (real: `/dev/shm/l62big` va `Shmem` joyida). `memfd_create` nomsiz va havolalar tugasa o'zi tozalanadi, fd bilan uzatiladi.
- Hisob: `Shmem` tizimda bir marta, `RssShmem` har jarayonda, `Pss` bo'lingan. Docker'da `/dev/shm` default 64 MiB (`--shm-size`). Kuzatuv: `ls /dev/shm`, `ipcs -m`, `lsipc`, `/proc/<pid>/maps`.
