---
n: 26
slug: rlimit
title: "Resource limitlar: ulimit, RLIMIT_NOFILE va EMFILE"
summary: "Resource limit - jarayonning ba'zi resurslarni qancha ishlata olishini kernel darajasida cheklaydigan soft va hard qiymatlar juftligi. Dars getrlimit, setrlimit va prlimit'ni, soft va hard qoidalarini (kim nimani o'zgartira oladi), limitlar fork va exec orqali merosxo'rligini, eng muhim resurslarni (RLIMIT_NOFILE va EMFILE, RLIMIT_NPROC va EAGAIN, RLIMIT_STACK va SIGSEGV, RLIMIT_CORE, RLIMIT_AS) hamda limitlar qaerdan kelishini (login'da limits.conf, servisda LimitNOFILE) ko'rsatadi. Real mashinada /proc/PID/limits, prlimit, imtiyozsiz foydalanuvchida EINVAL va EPERM, EMFILE, Node'ning o'z soft limit'ini ko'tarishi va stack limit bilan chuqur rekursiya sinaladi. Laboratoriyada limit jadvali, merosxo'rlik va NPROC modeli quriladi, so'ng setrlimit qoidalari funksiyasi yoziladi."
duration: 60
sources:
  - id: man-getrlimit
    note: "getrlimit(2): soft va hard limit, imtiyozsiz jarayon qoidalari, RLIMIT_NOFILE (EMFILE), RLIMIT_NPROC (EAGAIN), RLIMIT_STACK (SIGSEGV), RLIMIT_CORE, RLIMIT_AS, EPERM va EINVAL, NOTES (fork va execve'da meros)"
  - id: man-prlimit
    note: "prlimit(1): ishlayotgan jarayon limitini ko'rish va o'zgartirish (--pid), --nofile va --nproc"
  - id: limits-conf
    note: "limits.conf: PAM orqali kirgan foydalanuvchilar uchun domain, type, item, value formati. Bu mashinada fayl faqat izohlardan iborat, shu izohlar bo'yicha yozilgan; limits.conf(5) sahifasiga ulanib bo'lmadi"
  - id: man-systemd-exec
    note: "systemd.exec(5): LimitNOFILE va LimitNPROC jadvali, hard limit default 524288, soft limit'ni 1024 dan oshirish haqida eslatma, TasksMax"
quiz:
  - q: "Python jarayoni `RLIMIT_NOFILE` ni 12 qilib, fayl ochishda davom etdi. Oxirgi muvaffaqiyatli `open` qaysi fd raqamini qaytaradi va keyingisi qaysi xato bilan yiqiladi?"
    options:
      - "12, keyingi `open` `ENFILE` xatosi bilan yiqiladi"
      - "13, keyingi `open` `EMFILE` xatosi bilan yiqiladi"
      - "11, keyingi `open` `EMFILE` bilan yiqiladi"
      - "12, keyingi `open` `EAGAIN` xatosi bilan yiqiladi"
    answer: 2
    explain: "`man getrlimit`: RLIMIT_NOFILE 'ochish mumkin bo'lgan eng katta fd raqamidan bitta katta' qiymat. Real tajribada limit 12 da oxirgi fd 11 bo'ldi (9 ta yangi fayl: 3 dan 11 gacha), keyingi `open` `24 Too many open files` (`EMFILE`) berdi. `ENFILE` esa tizim bo'yicha umumiy chegara tugaganda chiqadi."
  - q: "Administrator SSH orqali kirib `ulimit -n 65536` yozdi va `limits.conf` ga ham qator qo'shdi, lekin systemd servisi hamon eski chegarada yiqilmoqda. Nega va to'g'ri joy qayer?"
    options:
      - "systemd servisga unit'dagi `LimitNOFILE=` beriladi, shell va PAM ta'sir qilmaydi"
      - "`ulimit` faqat root shell'ida kuchga kiradi: uni `sudo` bilan takrorlash kerak"
      - "systemd servislarida fd chegarasi yo'q: xato `fs.file-max` sysctl'idan kelyapti"
      - "`limits.conf` faqat reboot'dan keyin o'qiladi: serverni o'chirib yoqish kerak"
    answer: 0
    explain: "Bu mashinadagi `limits.conf` izohi: fayl 'PAM orqali kirgan foydalanuvchilar' uchun va 'tizim servislarining limitiga ta'sir qilmaydi'. Servis limitini unit'dagi `LimitNOFILE=` beradi (`man systemd.exec`). Shell'ning limiti esa faqat shu shell'dan fork qilingan jarayonlarga meros bo'ladi, boshqa daraxtdagi servislarga emas."
  - q: "Imtiyozsiz foydalanuvchi (`nobody`) jarayonida soft=60, hard=100. Quyidagi ketma-ketlik natijalari qaysi javobda to'g'ri: `ulimit -Sn 200`, `ulimit -Hn 300`, `ulimit -Sn 70`?"
    options:
      - "Uchalasi ham muvaffaqiyatli: kernel ortiqcha qiymatlarni jimgina qisqartiradi"
      - "Birinchisi `EPERM`, ikkinchisi `EINVAL`, uchinchisi muvaffaqiyatli bo'ladi"
      - "Birinchisi `EPERM`, ikkinchisi va uchinchisi muvaffaqiyatli bo'ladi"
      - "Birinchisi `EINVAL`, ikkinchisi `EPERM`, uchinchisi esa muvaffaqiyatli bo'ladi"
    answer: 3
    explain: "Real tajribada aynan shunday chiqdi: `-Sn 200` `Invalid argument`, `-Hn 300` `Operation not permitted`, `-Sn 70` ishladi (soft 70, hard 100). `man getrlimit`: imtiyozsiz jarayon soft'ni 0 dan hard'gacha qo'ya oladi va hard'ni faqat kamaytira oladi (qaytarib bo'lmaydi)."
  - q: "Ishlab turgan `sleep` jarayoniga `prlimit --pid $P --nofile=100:200` berdingiz. Shundan keyin shell'dan yangi `bash -c 'ulimit -n'` ishga tushirdingiz. Nima chiqadi?"
    options:
      - "100: `prlimit` bergan soft qiymat butun tizimga, jumladan shell'ga ham o'tadi"
      - "Shell'ning o'z limiti (20000): `prlimit` bitta jarayonga ta'sir qiladi"
      - "200: hard limit shu foydalanuvchining hamma jarayonlari uchun umumiy bo'ladi"
      - "Xato: bir jarayonga `prlimit` berilgach, yangi shell ochish bloklanadi"
    answer: 1
    explain: "Real tajribada `/proc/$P/limits` da `Max open files 100 200` ko'rindi, yangi bola esa `20000` ni chiqardi. Limit jarayon xossasi: `fork` nusxa beradi va `execve` saqlaydi (`man getrlimit`), lekin boshqa jarayonlarning limiti `prlimit` bilan alohida o'zgartiriladi."
  - q: "`ulimit -Sn 1024` (hard 20000) bilan ishga tushirilgan Node `/proc/self/limits` da 20000 soft limit ko'rsatdi, Python esa `(1024, 20000)`. Bu nimani bildiradi?"
    options:
      - "Node `ulimit` ni chetlab o'tadi: V8 ichida fd uchun kernel limiti amal qilmaydi"
      - "Python `/proc/self/limits` o'rniga eski, cache'langan qiymatni ko'rsatmoqda"
      - "systemd Node binarlariga avtomatik hard limit beradi, Python'ga esa bermaydi"
      - "Node ishga tushganda soft limit'ni hard'gacha o'zi ko'targan, Python esa yo'q"
    answer: 3
    explain: "`man getrlimit`: imtiyozsiz jarayon soft'ni hard'gacha ko'tara oladi. `man systemd.exec` ham ilovalar soft limitni hard'ga o'zlari ko'tarishlarini tavsiya qiladi. Shuning uchun `ulimit -Sn` ni ko'rib bu jarayonning real chegarasi deb bo'lmaydi: haqiqatni `/proc/PID/limits` beradi. Node'da bu xatti-harakat shu mashinada kuzatildi."
  - q: "`RLIMIT_NPROC` 6, bitta foydalanuvchi (`uid 1000`) ostida ikki servis ishlaydi: `api` 4 jarayon, `batch` 5 ta fork qilmoqchi. Modelda nima bo'ladi va nima uchun?"
    options:
      - "`batch` 2 ta jarayon oladi, qolganlariga `EAGAIN`: limit UID bo'yicha jami"
      - "Har servis o'zining 6 talik limitiga ega, shuning uchun 5 ta fork ham o'tadi"
      - "Limit oshgani uchun kernel `api` va `batch` jarayonlarining hammasini o'ldiradi"
      - "`batch` 5 ta jarayonni oladi, joy bo'shatish uchun `api` dan 3 tasi o'ldiriladi"
    answer: 0
    explain: "`man getrlimit`: NPROC 'chaqiruvchining real user ID'si uchun mavjud jarayonlar (aniqrog'i thread'lar) soni'. Model: 4 + 2 = 6, qolgan 3 fork `EAGAIN`; `root` (uid 0) uchun esa cheklov qo'llanmaydi. `man systemd.exec` servis bo'yicha hisoblash uchun `TasksMax=` ni tavsiya qiladi."
  - q: "`ulimit -s 256` bilan chuqur rekursiv C dasturi ishga tushdi: oxirgi chop etilgan chuqurlik 200, chiqish kodi 139. Nima sodir bo'ldi?"
    options:
      - "Stack limit'ga yetdi va kernel `SIGSEGV` signalini yubordi (128 + 11)"
      - "Dastur chuqurlikni sanab, o'zi `exit(139)` chaqirib chiqib ketdi"
      - "Server RAM'i tugadi va OOM killer jarayonni `SIGKILL` bilan o'ldirdi"
      - "`RLIMIT_CPU` tugadi va kernel jarayonga `SIGXCPU` signalini yubordi"
    answer: 0
    explain: "`man getrlimit`: RLIMIT_STACK ga yetganda `SIGSEGV` yuboriladi. Chiqish kodi 139 = 128 + 11 (signal 11). Real tajribada 256 KB da oxirgi chuqurlik 200, 1024 KB da 900, 8192 KB da 7800: chuqurlik limit bilan birga o'sdi (aniq son har bir freym hajmiga bog'liq)."
task:
  title: "setrlimit qoidalari"
  prompt: |
    `setNofile(cur, req, privileged, nrOpen)` funksiyasini to'ldiring. U `setrlimit(RLIMIT_NOFILE)` chaqiruvi natijasini modellashtiradi: muvaffaqiyatda yangi limitni, xatoda xato nomini qaytaradi.

    Qoidalar shu tartibda tekshiriladi:

    1. `req.soft > req.hard` bo'lsa: `{ ok: false, errno: "EINVAL" }`.
    2. `req.hard > nrOpen` bo'lsa: `{ ok: false, errno: "EPERM" }` (imtiyozli jarayon uchun ham).
    3. Imtiyozsiz (`privileged` yolg'on) jarayon `req.hard` ni `cur.hard` dan oshirsa: `{ ok: false, errno: "EPERM" }`.
    4. Aks holda `{ ok: true, lim: req }`.

    Testlar soft'ni hard'gacha ko'tarishni, hard'ni kamaytirishni, oshirishni, imtiyozli va imtiyozsiz jarayonni hamda `nrOpen` chegarasini tekshiradi. Starter har doim muvaffaqiyat qaytaradi.
  lang: ts
  starter: |
    // setrlimit(RLIMIT_NOFILE) qoidalari (man getrlimit):
    //  1) soft > hard                                  -> EINVAL
    //  2) hard fs.nr_open'dan katta                    -> EPERM (imtiyozli jarayon uchun ham)
    //  3) imtiyozsiz jarayon hard'ni joriydan oshirsa -> EPERM
    //  4) aks holda yangi limit o'rnatiladi (imtiyozsiz jarayon soft'ni hard'gacha
    //     oshirishi va hard'ni kamaytirishi mumkin)
    type Lim = { soft: number; hard: number };
    type Res = { ok: true; lim: Lim } | { ok: false; errno: "EINVAL" | "EPERM" };

    function setNofile(cur: Lim, req: Lim, privileged: boolean, nrOpen = 1048576): Res {
      // TODO 1: soft > hard bo'lsa EINVAL
      // TODO 2: hard nrOpen'dan katta bo'lsa EPERM
      // TODO 3: imtiyozsiz va hard oshirilsa EPERM
      return { ok: true, lim: req };
    }

    console.log(JSON.stringify(setNofile({ soft: 1024, hard: 4096 }, { soft: 2048, hard: 4096 }, false)));
  solution: |
    // setrlimit(RLIMIT_NOFILE) qoidalari (man getrlimit):
    //  1) soft > hard                                  -> EINVAL
    //  2) hard fs.nr_open'dan katta                    -> EPERM (imtiyozli jarayon uchun ham)
    //  3) imtiyozsiz jarayon hard'ni joriydan oshirsa -> EPERM
    //  4) aks holda yangi limit o'rnatiladi (imtiyozsiz jarayon soft'ni hard'gacha
    //     oshirishi va hard'ni kamaytirishi mumkin)
    type Lim = { soft: number; hard: number };
    type Res = { ok: true; lim: Lim } | { ok: false; errno: "EINVAL" | "EPERM" };

    function setNofile(cur: Lim, req: Lim, privileged: boolean, nrOpen = 1048576): Res {
      if (req.soft > req.hard) return { ok: false, errno: "EINVAL" };
      if (req.hard > nrOpen) return { ok: false, errno: "EPERM" };
      if (req.hard > cur.hard && !privileged) return { ok: false, errno: "EPERM" };
      return { ok: true, lim: req };
    }

    console.log(JSON.stringify(setNofile({ soft: 1024, hard: 4096 }, { soft: 2048, hard: 4096 }, false)));
  solutionNotes: |
    - Tekshiruv tartibi muhim: soft > hard avval tekshiriladi. Real `nobody` jarayonida (joriy hard 100) Python `setrlimit` ga `(500, 300)` bergan so'rov `EINVAL`, faqat hard oshirilgan `(50, 300)` esa `EPERM` berdi. `ulimit -Sn 200` va `ulimit -Hn 300` ham shunday natija bergan.
    - `nrOpen` chegarasi imtiyozli jarayonni ham to'xtatadi: root `ulimit -Hn 2000000` qilganda (`fs.nr_open` = 1048576) shu mashinada `Operation not permitted` oldi.
    - Hard'ni kamaytirish imtiyozsiz jarayon uchun ham ruxsat etiladi (`req.hard <= cur.hard`), lekin qaytarib bo'lmaydi: keyin uni faqat imtiyozli jarayon oshiradi.
    - Starter faqat birinchi misolda (soft'ni hard'gacha ko'tarish) to'g'ri, shuning uchun xato holatlarini tekshiradigan testlar yiqiladi.
    - Bu modelda faqat `RLIMIT_NOFILE` bor, haqiqiy kernel har resurs uchun alohida qoidalarga ega va `CAP_SYS_RESOURCE` ni tekshiradi.
  checklist:
    - "soft > hard uchun EINVAL"
    - "Imtiyozsiz jarayon hard'ni oshira olmaydi (EPERM), kamaytira oladi"
    - "nr_open dan yuqori hard imtiyozli jarayon uchun ham EPERM"
    - "Muvaffaqiyatda aynan so'ralgan limit qaytariladi"
---

## Muammo

Node.js servis sinov muhitida bir kunda minglab so'rovni ko'tardi, productionda esa yuk oshgan ilk soatda log'ga `Error: EMFILE: too many open files` yoki `accept4: Too many open files` yoza boshladi. Dasturchi serverga kirib `ulimit -n 65536` yozdi va qo'lda ishga tushirgan nusxa muammosiz ishladi, lekin systemd orqali ishga tushadigan servis hamon yiqiladi. Boshqa kuni worker'larni ko'paytirgan deploy `fork: retry: Resource temporarily unavailable` bilan to'xtadi. Uchinchi kuni crash bo'lgan dasturdan core fayl qolmadi, chunki core fayl hajmi chegarasi 0 edi.

Bularning hammasi bitta mexanizm: resource limit. Kernel har jarayon uchun ba'zi resurslarni (ochiq fayllar, jarayonlar soni, stack, core fayl hajmi) sanab, chegaradan oshganda chaqiruvni rad etadi yoki signal yuboradi. Chegara ikki qismdan (soft va hard) iborat, fork va exec orqali meros bo'ladi, va qaerdan kelgani muhitga qarab turlicha: login sessiyasi, servis unit'i, konteyner. Bu darsda limitlarni real mashinada ko'ramiz, ularni buzib `EMFILE`, `EINVAL` va `EPERM` xatolarini ushlaymiz, so'ng modelda merosxo'rlikni va foydalanuvchi bo'yicha hisoblanadigan `NPROC` ni qurib, `setrlimit` qoidalari funksiyasini yozamiz.

## Asosiy g'oya

### rlimit: soft va hard

Resource limit (rlimit) jarayonning har resursi uchun ikki sonli juftlik: soft limit va hard limit (`man getrlimit`). Kernel faqat soft limitni qo'llaydi. Hard limit soft limit uchun shift: imtiyozsiz jarayon soft'ni 0 dan hard'gacha istagan qiymatga qo'ya oladi va hard'ni kamaytira oladi (bu qaytarib bo'lmaydigan harakat). Hard'ni oshirish uchun `CAP_SYS_RESOURCE` imkoniyati kerak (83-86-darslardagi capability'lar). Qiymat `RLIM_INFINITY` bo'lsa, cheklov yo'q (shell'da `unlimited`).

Uchta interfeys bor: `getrlimit` va `setrlimit` jarayonning o'ziniki uchun, `prlimit` esa boshqa jarayonning limitini ko'rish va o'zgartirish uchun (shell buyrug'i ham shunday nomlanadi). Shell'ning `ulimit` buyrug'i o'sha shell jarayonining limitini o'zgartiradi, `ulimit -Sn` soft'ni, `-Hn` hard'ni ko'rsatadi. Har jarayon uchun joriy qiymatlar `/proc/PID/limits` da (23-dars).

### Meros: fork va exec

`man getrlimit` NOTES bo'limi: `fork` bolaga ota'ning limitlari nusxasini beradi, `execve` ularni saqlaydi. Shu sabab shell'dagi `ulimit` shu shell'dan ishga tushirilgan hamma buyruqqa o'tadi, lekin boshqa daraxtdagi jarayonlarga (masalan systemd boshqaradigan servisga) ta'sir qilmaydi. Limit jarayon xossasi: bir jarayonning barcha thread'lari uni ulashadi (21-dars). Ishlab turgan jarayonning limitini o'zgartirish ota'dan keyin yaratilgan bolalarga ta'sir qiladi, avval yaratilganlarga emas, chunki har biri o'z nusxasiga ega.

### Eng muhim resurslar

- **`RLIMIT_NOFILE`** ochiq fd'lar chegarasi: `man getrlimit` uni "ochish mumkin bo'lgan eng katta fd raqamidan bitta katta qiymat" deb ta'riflaydi. Oshsa `open`, `pipe`, `dup`, `accept` `EMFILE` qaytaradi (65-dars). Tizim bo'yicha umumiy chegara boshqa (`fs.file-max`, xato `ENFILE`), `fs.nr_open` esa hard limit ko'tarilishi mumkin bo'lgan shift (111-dars).
- **`RLIMIT_NPROC`** jarayonlar soni (aniqrog'i thread'lar) chegarasi, lekin jarayon uchun emas, chaqiruvchining real user ID'si uchun jami: shu foydalanuvchining hamma jarayonlari sonini hisoblaydi. Oshsa `fork` `EAGAIN` qaytaradi. Chegara `CAP_SYS_ADMIN` yoki `CAP_SYS_RESOURCE` imkoniyati borlarga va real UID 0 ga qo'llanmaydi.
- **`RLIMIT_STACK`** stack hajmi: oshsa `SIGSEGV` yuboriladi. Bu limit execve paytida argv va environment uchun ajratiladigan joyni ham belgilaydi.
- **`RLIMIT_CORE`** core fayl hajmi: 0 bo'lsa core fayl umuman yaratilmaydi.
- **`RLIMIT_AS`** address space hajmi (virtual xotira): oshsa `brk`, `mmap`, `mremap` `ENOMEM` qaytaradi. Bu RAM sarfi emas, manzillar oralig'i (36-dars). `RLIMIT_RSS` modern kernel'da hech narsa qilmaydi (`man getrlimit`: faqat 2.4.x kernel'larda).
- **`RLIMIT_CPU`** CPU soniyalari: soft'ga yetganda `SIGXCPU`, hard'ga yetganda `SIGKILL`. **`RLIMIT_FSIZE`**: katta faylga yozganda `SIGXFSZ` (yoki `EFBIG`).

### Real: limitlar jadvali va qiymatlar

Bu mashinada joriy shell'ning limitlari (`/proc/self/limits` dagi to'liq jadvaldan to'rt qator) va `prlimit` buyrug'i:

```bash
ulimit -Sn; ulimit -Hn
grep -E "Limit|Max (open files|processes|stack size|core file size)" /proc/self/limits
prlimit --pid $$ --nofile --nproc
```

```text
20000
20000
Limit                     Soft Limit           Hard Limit           Units
Max stack size            8388608              unlimited            bytes
Max core file size        0                    unlimited            bytes
Max processes             64259                64259                processes
Max open files            20000                20000                files
RESOURCE DESCRIPTION               SOFT  HARD UNITS
NOFILE   max number of open files 20000 20000 files
NPROC    max number of processes  64259 64259 processes
```

Stack soft limit 8388608 bayt = 8192 KB (21-darsda thread stack'i shu qiymatdan 8392704 baytli `mmap` bo'lib chiqqan edi), hard esa cheksiz. Core fayl soft limiti 0: bu muhitda jarayon crash bo'lsa ham core fayl yozilmaydi. `NOFILE` 20000 ikki qiymat ham teng, ya'ni imtiyozsiz jarayon bu limitni ko'tara olmaydi. Hamma jarayonda ham bir xil emas: `grep "open files" /proc/1/limits /proc/$$/limits` bu mashinada PID 1 uchun `65536`, joriy shell uchun `20000` ni ko'rsatdi. Limit har jarayonga alohida beriladi.

## Chuqurroq: soft va hard qoidalari, EMFILE, meros va manbalar

### Real: imtiyozsiz foydalanuvchida soft va hard

Root bo'lgani uchun bu mashinada cheklovlarni sinash oson emas: `CAP_SYS_RESOURCE` borlarga deyarli hamma narsa mumkin. Shuning uchun `setpriv` bilan `nobody` (uid 65534) ostida shell ochamiz va qoidalarni ketma-ket tekshiramiz:

```bash
setpriv --reuid=65534 --regid=65534 --clear-groups bash -c '
ulimit -n 100
echo "soft=$(ulimit -Sn) hard=$(ulimit -Hn)"
ulimit -Sn 60; echo "soft=$(ulimit -Sn) hard=$(ulimit -Hn)"
ulimit -Sn 200
ulimit -Hn 300
echo "soft=$(ulimit -Sn) hard=$(ulimit -Hn)"
ulimit -Hn 50; echo "hard=$(ulimit -Hn)"
ulimit -Sn 70 ; echo "soft=$(ulimit -Sn) hard=$(ulimit -Hn)"
' 2>&1
bash -c 'ulimit -Hn 2000000; echo "exit=$?"; echo "nr_open=$(cat /proc/sys/fs/nr_open)"'
```

```text
soft=100 hard=100
soft=60 hard=100
bash: line 5: ulimit: open files: cannot modify limit: Invalid argument
bash: line 6: ulimit: open files: cannot modify limit: Operation not permitted
soft=60 hard=100
bash: line 8: ulimit: open files: cannot modify limit: Invalid argument
hard=100
soft=70 hard=100
bash: line 1: ulimit: open files: cannot modify limit: Operation not permitted
exit=1
nr_open=1048576
```

`ulimit -n 100` ikkala qiymatni birdan o'rnatadi. Soft'ni 60 ga tushirish va keyin 70 ga ko'tarish (hard'ning 100 doirasida) ishladi. `ulimit -Sn 200` hard'dan katta, shuning uchun `EINVAL` ("Invalid argument"). `ulimit -Hn 300` imtiyozsiz jarayon hard'ni oshirishi, shuning uchun `EPERM` ("Operation not permitted"). `ulimit -Hn 50` soft'dan (60) kichik hard, yana `EINVAL`: avval soft'ni tushirish kerak. Oxirgi qator ham muhim: root hard'ni `fs.nr_open` (1048576) dan oshira olmaydi, `EPERM` oladi (`man getrlimit` ham shuni yozadi). Tekshiruv tartibini Python'dagi `resource.setrlimit` ko'rsatdi: joriy hard 100 bo'lgan `nobody` jarayonida `(500, 300)` so'rovi (soft > hard va hard'ni oshirish birga) `EINVAL` ("current limit exceeds maximum limit") berdi, `(50, 300)` esa faqat hard'ni oshirgani uchun `EPERM` ("not allowed to raise maximum limit"). Demak, kernel avval juftlikning o'zini, keyin ruxsatni tekshiradi.

### Real: EMFILE va limit nimani sanashi

Python jarayoni o'z limitini 12 ga tushirib, fayl ochishda davom etadi. Keyin soft'ni 5 ta fd ochilganidan keyin 4 ga tushiradi:

```python
import os, resource
resource.setrlimit(resource.RLIMIT_NOFILE, (12, 12))
fds = []
try:
    while True:
        fds.append(os.open("/etc/hostname", os.O_RDONLY))
except OSError as e:
    print("oxirgi fd =", fds[-1], "| ochilganlar soni =", len(fds), "| xato:", e.errno, e.strerror)
for f in fds: os.close(f)
print("yopilgach:", os.open("/etc/hostname", os.O_RDONLY))

a = [os.open("/etc/hostname", os.O_RDONLY) for _ in range(5)]
print("ochiq fd'lar:", a)
resource.setrlimit(resource.RLIMIT_NOFILE, (4, 20000))
print("soft 4 ga tushirildi (xatosiz), hard:", resource.getrlimit(resource.RLIMIT_NOFILE)[1])
print("eski fd o'qiydi:", len(os.read(a[4], 100)) > 0)
try:
    os.open("/etc/hostname", os.O_RDONLY)
except OSError as e:
    print("yangi open:", e.errno, e.strerror)
os.close(a[0])
try:
    print("a[0] yopilgach:", os.open("/etc/hostname", os.O_RDONLY))
except OSError as e:
    print("a[0] yopilgach ham:", e.errno, e.strerror)
```

```text
oxirgi fd = 11 | ochilganlar soni = 9 | xato: 24 Too many open files
yopilgach: 3
ochiq fd'lar: [3, 4, 5, 6, 7]
soft 4 ga tushirildi (xatosiz), hard: 20000
eski fd o'qiydi: True
yangi open: 24 Too many open files
a[0] yopilgach: 3
```

Chegara 12 bo'lganda 0 dan 11 gacha fd bo'ladi (0, 1, 2 allaqachon band edi): oxirgi fd 11, ochilganlar 9 ta, keyingisi `errno 24` (`EMFILE`). Limit "nechta fd" emas, "eng katta fd raqami + 1". Ikkinchi qism muhim oqibat beradi: soft'ni jarayon hozir ishlatayotganidan pastga tushirish xatosiz bajariladi (`man getrlimit` ham shuni aytadi), eski fd'lar ishlashda davom etadi, lekin yangi `open` yiqiladi. 3-fd yopilgach `open` yana 3 ni berdi, chunki eng kichik bo'sh raqam chegaradan kichik. Node'dagi bunday oqish xatolarini 65-darsda ko'rasiz.

### Real: meros va prlimit

Limit `fork` va `exec` bilan meros bo'ladi, `prlimit` esa ko'rsatilgan jarayonga ta'sir qiladi:

```bash
bash -c 'ulimit -n 64; bash -c "ulimit -n; exec sh -c \"grep \\\"open files\\\" /proc/self/limits\""'
sleep 30 & P=$!
prlimit --pid $P --nofile=100:200
grep "open files" /proc/$P/limits
bash -c 'echo "yangi bola:"; ulimit -n'
kill $P
```

```text
64
Max open files            64                   64                   files
Max open files            100                  200                  files
yangi bola:
20000
```

Tashqi `bash` limitni 64 qildi, ichki `bash` (fork + exec) 64 ni ko'rdi va `exec sh` bilan almashgan dastur ham `Max open files 64`. Keyin ishlayotgan `sleep` ga `prlimit --pid` bilan 100:200 berildi va `/proc/PID/limits` buni ko'rsatdi. Yangi bola esa 20000 oldi: `prlimit` faqat ko'rsatilgan jarayonni o'zgartirdi, shell'ning o'z limitini emas.

### Jarayon o'z limitini ko'taradi: Node va Python

Soft limit hard'gacha ko'tarilishi mumkin bo'lgani uchun jarayon ishga tushganda buni o'zi qilishi mumkin. Soft 1024, hard 20000 bilan uchta dasturni solishtiramiz:

```bash
bash -c 'ulimit -Hn 20000; ulimit -Sn 1024
echo "bash:  $(ulimit -Sn) / $(ulimit -Hn)"
node -e "const l=require(\"fs\").readFileSync(\"/proc/self/limits\",\"utf8\").split(\"\n\").find(x=>x.includes(\"open files\")); console.log(\"node: \", l)"
python3 -c "import resource; print(\"python:\", resource.getrlimit(resource.RLIMIT_NOFILE))"
'
```

```text
bash:  1024 / 20000
node:  Max open files            20000                20000                files
python: (1024, 20000)
```

Node.js 22 bu mashinada soft limitni 20000 ga ko'targan holda ishga tushdi (hard o'zgarmadi), Python esa 1024 da qoldi. Sabab `man systemd.exec` tavsiyasiga mos: ilovalar soft limitni hard'ga o'zlari ko'tarishi kerak, agar `select(2)` ishlatmasalar. Node'ning ichki kodini bu darsda o'qimadik, shuning uchun "nega" emas, faqat "nima" kuzatildi. Amaliy xulosa: `ulimit -Sn` ko'rsatgan qiymat dastur ishga tushgandan keyingi qiymat bilan bir xil bo'lishi shart emas, haqiqatni `/proc/PID/limits` aytadi.

### Real: stack limit va SIGSEGV

Chuqur rekursiya stack'ni to'ldiradi. Quyidagi C dasturi har chaqiruvda 1 KB lokal massiv ajratadi va har 100-chuqurlikda raqamini chop etadi, `ulimit -s` esa stack hajmini o'zgartiradi:

```bash
for s in 256 1024 8192; do ( ulimit -s $s; ./l26-rec | tail -1; echo "ulimit -s $s -> exit=${PIPESTATUS[0]}" ); done
```

```text
200
ulimit -s 256 -> exit=139
900
ulimit -s 1024 -> exit=139
7800
ulimit -s 8192 -> exit=139
```

Har holda dastur 139 bilan tugadi: 139 = 128 + 11, ya'ni `SIGSEGV` (20-dars, status kodlari). Chegara qanchalik katta bo'lsa, oxirgi chiqqan chuqurlik shunchalik katta: 256 KB da 200, 1024 KB da 900, 8192 KB da 7800. Aniq son har bir freym hajmiga bog'liq. Bu "stack overflow"ning kernel tomoni: dastur xato qilmagan, limit tugagan.

### Real: RLIMIT_AS xotirani emas, manzillarni cheklaydi

`ulimit -v` address space chegarasini qo'yadi. Node'ni ikki qiymat bilan ishga tushiramiz:

```bash
bash -c 'ulimit -v 500000; node -e "console.log(1)" 2>&1 | grep -v "^$" | head -4; echo "exit=${PIPESTATUS[0]}"'
bash -c 'ulimit -v 4000000; node -e "console.log(1)"; echo "exit=$?"'
```

```text
#
# Fatal process out of memory: Failed to reserve virtual memory for CodeRange
#
----- Native stack trace -----
exit=133
1
exit=0
```

Birinchi holatda address space 500000 KB (488 MiB) bilan cheklangan. Node'ning xato matni aniq aytadi: `Failed to reserve virtual memory for CodeRange`, ya'ni V8 ishga tushishda virtual manzil hududini band qila olmadi (`man getrlimit`: limitdan oshgan `brk`, `mmap` va `mremap` chaqiruvlari `ENOMEM` bilan rad etiladi). Jarayon 133 = 128 + 5 bilan, ya'ni `SIGTRAP` bilan to'xtadi. 4000000 KB da hammasi ishladi. Demak, `RLIMIT_AS` "xotira sarfi" chegarasi emas: jarayon haqiqiy RAM'dan oz ishlatsa ham, band qilingan manzillar bo'yicha yiqiladi (36-dars).

### Limitlar qaerdan keladi

Jarayon limitni ota'sidan oladi, ota esa o'z otasidan, va zanjir boshida kimdir uni belgilagan:

- **Login sessiyasi:** PAM `pam_limits` moduli `/etc/security/limits.conf` va `/etc/security/limits.d/` ni o'qib, kirgan foydalanuvchining limitlarini o'rnatadi. Fayl formati `domain type item value` (masalan `@student hard nproc 20`). Bu mashinada fayl faqat izohlardan iborat va izohning o'zi aytadi: bu fayl "PAM orqali kirgan foydalanuvchilar uchun" va "tizim servislarining limitiga ta'sir qilmaydi".
- **systemd servis:** unit'dagi `LimitNOFILE=`, `LimitNPROC=`, `LimitCORE=` va boshqalar (`man systemd.exec`). `LimitNOFILE=` bo'limida manual hard limit default'i 524288 ekanini va soft'ni 1024 dan oshirishda `select(2)` ishlamay qolishini yozadi. `LimitNPROC=` foydalanuvchi bo'yicha hisoblanadi, shuning uchun manual servis bo'yicha chegara uchun `TasksMax=` ni tavsiya qiladi.
- **Konteyner:** limitlarni konteyner runtime'i beradi (95-dars, cgroup'lar RAM va jarayonlar sonini alohida chegaralaydi).

Bu mashinada PID 1 `process_api`, systemd ishlamaydi, shuning uchun `LimitNOFILE=` ni real sinay olmadik, tavsif `man systemd.exec` dan. Bu mashinada ko'rgan narsamiz: PID 1 da `Max open files 65536`, joriy shell'da `20000`: limit har jarayonga alohida, uni kimdir (ishga tushiruvchi) belgilaydi.

```bash
sed -n 3,4p /etc/security/limits.conf
grep -c '^[^#]' /etc/security/limits.conf
grep pam_limits /etc/pam.d/sudo
```

```text
#This file sets the resource limits for the users logged in via PAM.
#It does not affect resource limits of the system services.
0
session    required   pam_limits.so
```

Birinchi ikki qator fayldagi izoh, `0` esa izohsiz (faol) qatorlar soni: bu muhitda `limits.conf` hech narsa o'rnatmayapti. `sudo` PAM sozlamasida `pam_limits.so` ulangan, ya'ni `sudo` orqali ishga tushgan sessiyalar fayl qoidalarini oladi.

## Misol: model va mashq

### Model: jadval, meros va EMFILE

`os.Kernel` da rlimit yo'q, shuning uchun limit jadvalini jarayon raqami bo'yicha o'zimiz yuritamiz. Kernel fd'larni haqiqatan ochadi (`k.fds`), limitni esa jadval tekshiradi. Jarayon `setrlimit` qoidalarini sinaydi, bolasi limitni meros oladi va o'zi soft'ni pasaytiradi, ota esa o'z limitida `EMFILE` ga yetadi.

```os run
// Model: os.Kernel'da RLIMIT yo'q, shuning uchun limit jadvalini jarayon raqami bo'yicha o'zimiz yuritamiz.
type Lim = { soft: number; hard: number };
const nofile = new Map<number, Lim>();
const k = new os.Kernel({ init: false, fs: new os.fs.FileSystem() });

// setrlimit qoidalari (man getrlimit): soft > hard -> EINVAL; imtiyozsiz jarayon hard'ni oshira olmaydi -> EPERM
function setNofile(pid: number, req: Lim, privileged = false): string {
  const cur = nofile.get(pid)!;
  if (req.soft > req.hard) return "EINVAL";
  if (req.hard > cur.hard && !privileged) return "EPERM";
  nofile.set(pid, req);
  return "ok";
}
// open: yangi fd raqami (hozirgi ochiq fd'lar soni) soft chegaradan kichik bo'lishi kerak
function* open(s: any, pid: number, path: string): Generator<any, any, any> {
  if (k.fds(pid).length >= nofile.get(pid)!.soft) return "EMFILE";
  return yield s.open(path, "w");
}

k.spawn(function* (s: any) {
  const pid: number = yield s.getpid();
  nofile.set(pid, { soft: 8, hard: 16 });
  console.log("soft > hard:", setNofile(pid, { soft: 20, hard: 16 }));
  console.log("hard'ni oshirish (imtiyozsiz):", setNofile(pid, { soft: 8, hard: 40 }));
  console.log("hard'ni kamaytirish:", setNofile(pid, { soft: 8, hard: 12 }), JSON.stringify(nofile.get(pid)));
  yield s.fork(function* (c: any) {
    const cp: number = yield c.getpid();
    nofile.set(cp, { ...nofile.get(pid)! });             // fork: bola limitni meros oladi
    console.log("bola meros:", JSON.stringify(nofile.get(cp)));
    setNofile(cp, { soft: 5, hard: 12 });                // bola o'z soft'ini pasaytiradi
    const natija: any[] = [];
    for (let i = 0; i < 4; i++) natija.push(yield* open(c, cp, `/b${i}`));
    console.log("bola open:", natija.join(" "));
    return 0;
  }, "bola");
  yield s.wait();
  const natija: any[] = [];
  for (let i = 0; i < 8; i++) natija.push(yield* open(s, pid, `/o${i}`));
  console.log("ota open:  ", natija.join(" "), "| ota limiti:", JSON.stringify(nofile.get(pid)));
  return 0;
}, { name: "ota" });
k.run();
```

```text
soft > hard: EINVAL
hard'ni oshirish (imtiyozsiz): EPERM
hard'ni kamaytirish: ok {"soft":8,"hard":12}
bola meros: {"soft":8,"hard":12}
bola open: 3 4 EMFILE EMFILE
ota open:   3 4 5 6 7 EMFILE EMFILE EMFILE | ota limiti: {"soft":8,"hard":12}
```

Chiqish real kuzatuvlarni takrorlaydi: soft hard'dan katta bo'lsa `EINVAL`, imtiyozsiz jarayon hard'ni oshirsa `EPERM`, kamaytirish ishlaydi. Bola ota'ning (8, 12) limitini oldi (`fork` meros), keyin o'z soft'ini 5 ga tushirdi: 0, 1, 2 band, shuning uchun faqat ikkita yangi fd (3 va 4) ocha oldi, qolganlari `EMFILE`; ota esa o'z 8 limitida 5 ta fd ocha oldi (3, 4, 5, 6, 7). Bola o'z limitini o'zgartirgani otaga ta'sir qilmadi. Bu model: haqiqiy kernel'da `open` ichida fd jadvali tekshiriladi, bu yerda esa wrapper'da; limit mantig'i bir xil.

### Model: NPROC foydalanuvchi bo'yicha

`RLIMIT_NPROC` jarayonning o'ziga emas, real UID'ga tegishli jami son. Bitta foydalanuvchi ostida ishlaydigan ikki servis shu limitni bo'lishadi, `root` uchun esa u qo'llanmaydi (`man getrlimit`). Bu real mashinada sinalmadi (fork bo'ronini tizimda qo'zg'ash xavfli), shuning uchun faqat model va manual:

```os run
// Model: RLIMIT_NPROC jarayon uchun emas, REAL UID bo'yicha jami hisoblanadi (man getrlimit).
const NPROC = 6;                                   // uid 1000 uchun limit
const procs: { uid: number; xizmat: string }[] = [];
function fork(uid: number, xizmat: string): string {
  const n = procs.filter((p) => p.uid === uid).length;
  if (uid !== 0 && n >= NPROC) return "EAGAIN";    // uid 0 uchun limit qo'llanmaydi
  procs.push({ uid, xizmat });
  return "ok";
}
const natija: Record<string, string[]> = {};
function ishga(uid: number, xizmat: string, soni: number) {
  const key = `${xizmat} (uid ${uid})`;
  natija[key] = [];
  for (let i = 0; i < soni; i++) natija[key].push(fork(uid, xizmat));
}
ishga(1000, "api", 4);      // ikkala xizmat bitta foydalanuvchi ostida
ishga(1000, "batch", 5);
ishga(0, "root-job", 9);
os.table(Object.entries(natija).map(([nom, r]) => ({
  xizmat: nom,
  ok: r.filter((x) => x === "ok").length,
  EAGAIN: r.filter((x) => x === "EAGAIN").length,
})));
console.log("uid 1000 jarayonlari:", procs.filter((p) => p.uid === 1000).length, "/", NPROC);
```

```text
 xizmat           | ok | EAGAIN
------------------+----+--------
 api (uid 1000)   | 4  | 0
 batch (uid 1000) | 2  | 3
 root-job (uid 0) | 9  | 0
uid 1000 jarayonlari: 6 / 6
```

`api` 4 jarayonni to'liq oldi, `batch` esa 5 tadan faqat 2 tasini: uid 1000 uchun 6 ta limit tugagach qolgan 3 ta `fork` `EAGAIN` oldi. Servislar bir-biridan bexabar, lekin umumiy foydalanuvchi bo'lgani uchun bir-birini bo'g'adi. `root-job` (uid 0) cheklanmadi. Shu sababli bitta foydalanuvchi ostida ko'p servis ishlatish yoki `NPROC` ni "servis limiti" deb o'ylash xato: servis bo'yicha chegara cgroup darajasida (`TasksMax=`, 95-dars) qo'yiladi.

### Laboratoriya: setrlimit qoidalari

Yuqoridagi tekshiruv tartibini funksiyaga aylantiring. Starter har doim muvaffaqiyat qaytaradi, shuning uchun `EINVAL` va `EPERM` testlaridan yiqiladi.

```os run
// setrlimit(RLIMIT_NOFILE) qoidalari (man getrlimit):
//  1) soft > hard                                  -> EINVAL
//  2) hard fs.nr_open'dan katta                    -> EPERM (imtiyozli jarayon uchun ham)
//  3) imtiyozsiz jarayon hard'ni joriydan oshirsa -> EPERM
//  4) aks holda yangi limit o'rnatiladi (imtiyozsiz jarayon soft'ni hard'gacha
//     oshirishi va hard'ni kamaytirishi mumkin)
type Lim = { soft: number; hard: number };
type Res = { ok: true; lim: Lim } | { ok: false; errno: "EINVAL" | "EPERM" };

function setNofile(cur: Lim, req: Lim, privileged: boolean, nrOpen = 1048576): Res {
  // TODO 1: soft > hard bo'lsa EINVAL
  // TODO 2: hard nrOpen'dan katta bo'lsa EPERM
  // TODO 3: imtiyozsiz va hard oshirilsa EPERM
  return { ok: true, lim: req };
}

console.log(JSON.stringify(setNofile({ soft: 1024, hard: 4096 }, { soft: 2048, hard: 4096 }, false)));
```

```os test
const cur = { soft: 100, hard: 200 };
check("soft'ni hard'gacha oshirish imtiyozsiz ham mumkin", () => {
  const r = setNofile(cur, { soft: 200, hard: 200 }, false);
  return r.ok === true && r.lim.soft === 200 && r.lim.hard === 200;
});
check("soft > hard: EINVAL (hard oshirilgan bo'lsa ham avval EINVAL)", () => {
  const r = setNofile(cur, { soft: 300, hard: 200 }, false);
  const q = setNofile(cur, { soft: 500, hard: 300 }, false);
  return r.ok === false && r.errno === "EINVAL" && q.ok === false && q.errno === "EINVAL";
});
check("imtiyozsiz jarayon hard'ni oshira olmaydi: EPERM", () => {
  const r = setNofile(cur, { soft: 100, hard: 400 }, false);
  return r.ok === false && r.errno === "EPERM";
});
check("imtiyozli jarayon hard'ni oshira oladi", () => {
  const r = setNofile(cur, { soft: 300, hard: 400 }, true);
  return r.ok === true && r.lim.hard === 400;
});
check("hard'ni kamaytirish (imtiyozsiz) mumkin, soft hard'dan oshmasa", () => {
  const r = setNofile(cur, { soft: 50, hard: 50 }, false);
  return r.ok === true && r.lim.hard === 50;
});
check("nr_open'dan yuqori hard imtiyozli jarayon uchun ham EPERM", () => {
  const a = setNofile(cur, { soft: 100, hard: 6000 }, true, 5000);
  const b = setNofile(cur, { soft: 100, hard: 5000 }, true, 5000);
  return a.ok === false && a.errno === "EPERM" && b.ok === true;
});
```

## Qachon qo'llamaslik kerak

Limitni ko'tarish oqishni davolamaydi. Agar servis soat sayin 100 fd yo'qotib borsa (yopilmagan socket yoki fayl), `LimitNOFILE` ni 1 milliongacha ko'tarish yiqilishni bir necha kunga kechiktiradi, lekin sababni yashiradi va xotira sarfini oshiradi. Avval `ls /proc/PID/fd | wc -l` o'sishini kuzating, qaysi turdagi fd ko'payayotganini aniqlang (65-dars), keyin limit haqida o'ylang. Limit ish yukiga mos "mantiqiy shift" bo'lishi kerak, nosozlikni yashiruvchi parda emas.

Limitlar xotira va CPU'ni boshqarishning asosiy vositasi emas. `RLIMIT_AS` address space'ni cheklaydi, RAM sarfini emas (`man systemd.exec` ham shuni ta'kidlaydi va xotira uchun `MemoryMax=` ni tavsiya qiladi). Zamonaviy kernel'da `RLIMIT_RSS` hech narsa qilmaydi. Haqiqiy xotira va CPU kvotalari uchun cgroup v2 (95-dars) ishlatiladi. Kichik `RLIMIT_AS` hatto ishga tushishni to'sadi: yuqorida ko'rganimizdek, 500000 KB da Node ishga tushmadi.

`ulimit` ni `~/.bashrc` ga yozib servisni tuzatmoqchi bo'lmang: u faqat shu shell'dan tug'ilganlarga o'tadi. Servis uchun unit'dagi `LimitNOFILE=`, login uchun `limits.conf`, konteyner uchun runtime sozlamasi. Va `NPROC` ni servis kvotasi deb tushunmang: u foydalanuvchi bo'yicha hisoblanadi.

## Production'da

- Ishlab turgan jarayonning real limiti: `cat /proc/<pid>/limits` yoki `prlimit --pid <pid>`. `ulimit -n` faqat joriy shell'ni ko'rsatadi, servisniki boshqa bo'lishi mumkin.
- `EMFILE` bo'lsa: `ls /proc/<pid>/fd | wc -l` bilan joriy sonni, `prlimit --pid <pid> --nofile` bilan chegarani solishtiring (65-dars). Vaqtincha qutqarish: `prlimit --pid <pid> --nofile=65536:65536` (root'dan kerak), keyin sababni (fd oqishi) toping.
- systemd servisda `LimitNOFILE=` unit faylida beriladi (`man systemd.exec`). O'zgartirgandan keyin servisning haqiqiy jarayonida `cat /proc/<pid>/limits` bilan natijani tekshiring: bu mashinada systemd yo'q, shuning uchun bu amal sinalmadi.
- Konteynerda limit runtime sozlamasidan keladi; ichkaridan `cat /proc/1/limits` ni ko'ring. Runtime'ning ulimit sozlamasi uning hujjatida (bu darsda tekshirilmagan).
- Core fayl kerak bo'lsa `RLIMIT_CORE` ni 0 dan oshiring (`ulimit -c unlimited`); chiqadigan joy esa boshqa sozlama (`core_pattern`, `man core`), limit emas.
- Servis ichida soft limitni hard'ga ko'tarish ilovaning vazifasi bo'lishi mumkin (Node'da kuzatdik); lekin `select(2)` ishlatadigan eski kod 1023 dan yuqori fd bilan ishlamaydi (`man systemd.exec`).
- `NPROC` xatosi (`fork: retry: Resource temporarily unavailable`) bo'lsa: nafaqat servis, shu UID ostidagi hamma jarayonlarni sanang (`ps -u <uid> -L | wc -l` thread'larni ham sanaydi). Servis bo'yicha chegara uchun `TasksMax=` (95-dars, cgroup).

## Xulosa

- Resource limit soft va hard qiymatdan iborat: kernel soft'ni qo'llaydi, hard unga shift. Imtiyozsiz jarayon soft'ni hard'gacha ko'tara oladi va hard'ni faqat kamaytira oladi; hard'ni oshirish uchun `CAP_SYS_RESOURCE` kerak, `soft > hard` esa `EINVAL`.
- Limit jarayon xossasi: `fork` nusxa beradi, `execve` saqlaydi, `prlimit --pid` esa faqat ko'rsatilgan jarayonni o'zgartiradi. Haqiqiy qiymat `/proc/PID/limits` da, `ulimit` faqat shell'ni ko'rsatadi.
- `RLIMIT_NOFILE` "eng katta fd raqami + 1" ma'nosida; oshsa `EMFILE`. Soft'ni ishlatilayotganidan pastga tushirish xatosiz, lekin yangi `open` yiqiladi.
- `RLIMIT_NPROC` real UID bo'yicha jami hisoblanadi va `EAGAIN` beradi; `RLIMIT_STACK` oshsa `SIGSEGV`, `RLIMIT_CORE` 0 bo'lsa core fayl yo'q, `RLIMIT_AS` esa RAM emas, manzillar oralig'i.
- Limitlar login'da `limits.conf` (PAM), servisda unit'dagi `LimitNOFILE=` va boshqalar, konteynerda runtime orqali keladi; shell'dagi `ulimit` servisni tuzatmaydi.
- Limitni ko'tarish oqishni davolamaydi: avval nima ko'payayotganini ko'ring (`/proc/PID/fd`), keyin shiftni belgilang.
