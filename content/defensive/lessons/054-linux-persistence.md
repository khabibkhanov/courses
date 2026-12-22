---
n: 54
slug: linux-persistence
title: "Linux'da persistence joylarini tekshirish: cron, systemd, SSH kalitlari va shell profillari"
summary: "Qayta ishga tushirishdan keyin ham saqlanib qoladigan joylarni himoyachi inventari sifatida ko'rish: cron, systemd unit va timerlar, authorized_keys, shell profillari va ld.so.preload. Baseline farqi, paketga tegishlilik, audit kuzatuvi va har topilmaning dalil kuchi. Modeldagi app01 serverida o'zgarishlarni ustuvorlikka ajratasiz."
duration: 55
sources:
  - id: attack-ta0003
    note: "Persistence taktikasi ta'rifi va unga kiruvchi texnikalar (T1037, T1546, T1098, T1136)"
  - id: attack-t1053
    note: "Scheduled Task/Job: cron (T1053.003) va systemd timer (T1053.006)"
  - id: attack-t1543-002
    note: "Systemd xizmatini persistence uchun yaratish yoki o'zgartirish"
  - id: attack-t1098-004
    note: "authorized_keys orqali persistence, sshd_config bilan bog'liqligi"
  - id: man-systemd-unit
    note: "Unit qidiruv yo'llari, ustuvorlik, drop-in (.d) va .wants papkalari"
  - id: man-sshd
    note: "authorized_keys formati va kalit opsiyalari (from, command, restrict)"
  - id: man-audit-rules
    note: "Fayl kuzatuvi qoidalari va kalit nomi bilan qidirish"
  - id: man-cron
    note: "Crontab fayllari joyi va egasidan boshqalarga yozish uchun ochiq bo'lmasligi sharti (cronie varianti)"
  - id: man-ld-so
    note: "/etc/ld.so.preload: har dasturdan oldin yuklanadigan kutubxonalar ro'yxati"
  - id: man-dpkg
    note: "--verify faqat MD5 bilan mazmunni solishtirishi va xavfsizlik tekshiruvi emasligi; --search"
  - id: man-systemctl
    note: "cat, list-timers, disable va --now"
  - id: man-bash-history
    note: "Login va interaktiv qobiqda o'qiladigan profil fayllari tartibi"
quiz:
  - q: "Baseline bilan taqqoslash `ssh.service` hash'i o'zgarganini ko'rsatdi, fayl `openssh-server` paketiga tegishli. Birinchi qadam?"
    options:
      - "Faylni darhol zaxiradan tiklash, chunki xizmat unit'ining har qanday o'zgarishi persistence"
      - "`dpkg -V` va yangilanish jurnali bilan o'zgarish rasmiy yangilanishdanligini tekshirish"
      - "Farqni yopish, chunki paketga tegishli faylni faqat paket menejeri o'zgartira oladi"
      - "Hostni darhol o'chirib, diskdan nusxa olgandan keyingina o'zgarish sababini izlash"
    answer: 1
    explain: "Paketga tegishlilik joyning qayerdan kelganini aytadi, o'zgarish qonuniyligini emas. Yangilanish jurnali va paket tekshiruvi farqni tushuntirishi yoki tushuntirmasligi mumkin."
  - q: "`assess` funksiyasi yangi izohsiz SSH kalitiga 0 ball berdi. Xulosa?"
    options:
      - "Kalit tasdiqlangan: 0 ball baholash qoidalari uni toza deb topganini anglatadi"
      - "Baholash funksiyasi buzilgan: har yangi kalit eng yuqori ballni olishi kerak edi"
      - "Qoidalarda kalitga oid belgi yo'q; baseline farqi bo'yicha egasi va sababi tekshiriladi"
      - "Kalit paket bilan kelgan, chunki paketsiz yozuvlarga baholash doim ball beradi"
    answer: 2
    explain: "Ball faqat mavjud belgilarga qaraydi. \"0 ball\" \"toza\" degani emas; yangi kirish huquqi inventarda egasi va sababi bilan bo'lishi kerak."
  - q: "Rejalashtirilgan vazifalar ko'rigida `/etc/cron.d` va foydalanuvchi crontab'lari tekshirildi. Yana qaysi joy vaqt bo'yicha ishga tushirishni beradi?"
    options:
      - "Shell profillari: `/etc/profile.d` skriptlari belgilangan soatda ishlaydi"
      - "`/etc/ld.so.preload`: undagi kutubxona jadval bo'yicha yuklanadi"
      - "`authorized_keys`, chunki `command=` opsiyasi buyruqni jadval asosida bajaradi"
      - "systemd timer'lar: cron'dan alohida jadval, `systemctl list-timers --all` bilan ko'riladi"
    answer: 3
    explain: "Timer unit cron'ga muqobil jadval mexanizmi va T1053.006 sifatida alohida ko'rsatiladi. Faqat crontab'ni tekshirish uni o'tkazib yuboradi."
  - q: "Tergovchi `dpkg -V` bo'yicha hech qanday farq ko'rmadi. Bu nimani isbotlamaydi?"
    options:
      - "Begona fayl yo'qligini: paketsiz yangi fayl bu tekshiruvga umuman kirmaydi"
      - "Tekshirilgan paket fayllarining mazmuni bazadagi MD5 qiymatiga mos kelganini"
      - "Bazada ro'yxatdan o'tgan paket fayllari solishtirilgani, ya'ni buyruq ishlaganini"
      - "Paket bazasida MD5 qiymati bor fayllarda tasodifiy buzilish ko'rinmaganini"
    answer: 0
    explain: "Hech bir paketga tegishli bo'lmagan yangi fayl bu tekshiruvda ko'rinmaydi. dpkg hujjati ham uni xavfsizlik tekshiruvi deb hisoblamaslikni aytadi."
  - q: "Audit qoidasi `/etc/cron.d` yozuvini ko'rsatdi: `auid=1002`, `uid=0`, `exe=/usr/bin/tee`. Eng foydali o'qish?"
    options:
      - "`tee` ning o'zi zararli dastur: tizim papkasiga u orqali faqat hujumchi yozadi"
      - "1002 bilan login qilgan foydalanuvchi root huquqida yozgan; sessiya va sudo tekshiriladi"
      - "Fayl masofadan yuklangan: `auid=1002` tashqi tarmoqdan kelgan ulanish raqamini bildiradi"
      - "Yozuvni tizim demoni qilgan, chunki `uid=0` odam emas, xizmat ishlaganini isbotlaydi"
    answer: 1
    explain: "`auid` asl login identifikatorini saqlaydi, `uid` esa amaldagi huquq. Yozuvning mazmuni va manbasi uchun boshqa dalil kerak."
  - q: "Buzilgan hostni tekshirishda baseline yo'q. Eng to'g'ri yondashuv?"
    options:
      - "Tekshirishni to'xtatish, chunki baseline'siz hech qaysi farqni dalil bilan ko'rsatib bo'lmaydi"
      - "Paketga tegishli bo'lmagan hamma faylni o'chirib, qayta o'rnatish"
      - "Paket, vaqt, log va shu roldagi host bilan solishtirib, ishonchni past deb yozish"
      - "Hozirgi holatni baseline deb saqlab, faqat bundan keyin paydo bo'ladigan farqlarni tekshirish"
    answer: 2
    explain: "Baseline bo'lmasa solishtirish manbalari yig'iladi, lekin natija cheklovi yozib qo'yiladi. Nom yoki vaqt bitta o'zi dalil emas."
task:
  title: "Persistence farqlarini ustuvorlikka ajratish"
  prompt: |
    `prioritize(baseline, current)` funksiyasini yozing. Kirish: persistence yozuvlari (`kind`, `name`, `path`, `target`, `hash`, `pkg`, `mode`). Kalit: `kind`, `name`, `path`.

    Qaytaradi: `{ urgent, review, pkgCheck, removed }` (har biri `name` ro'yxati, alifbo tartibida):

    - `urgent`: qo'shilgan yoki o'zgargan yozuv, uning `target` qiymati `/tmp/`, `/var/tmp/` yoki `/dev/shm/` bilan boshlanadi, yoki `mode` hamma uchun yozishga ochiq (oxirgi raqam 2, 3, 6 yoki 7);
    - `pkgCheck`: qolgan o'zgarganlardan `pkg` bor bo'lganlar;
    - `review`: qolgan qo'shilgan yoki o'zgargan yozuvlar;
    - `removed`: baseline'da bor, hozir yo'q.

    O'zgargan deb `target`, `hash` yoki `mode` farqiga qaraladi.
  lang: ts
  starter: |
    type Item = { kind: string; name: string; path: string; target: string; hash: string; pkg: string | null; mode?: string };

    function prioritize(baseline: Item[], current: Item[]) {
      // TODO: faqat qo'shilganlar emas, o'zgargan va o'chirilganlarni ham ko'ring
      const old = new Set(baseline.map((x) => x.name));
      return { urgent: [] as string[], review: current.filter((x) => !old.has(x.name)).map((x) => x.name).sort(), pkgCheck: [] as string[], removed: [] as string[] };
    }

    const inv = soc.host.inventory("linux");
    console.log(prioritize(inv.baseline, inv.current));
  solution: |
    type Item = { kind: string; name: string; path: string; target: string; hash: string; pkg: string | null; mode?: string };

    function prioritize(baseline: Item[], current: Item[]) {
      const key = (x: Item) => `${x.kind}|${x.name}|${x.path}`;
      const old = new Map(baseline.map((x) => [key(x), x]));
      const now = new Set(current.map(key));
      const out = { urgent: [] as string[], review: [] as string[], pkgCheck: [] as string[], removed: [] as string[] };
      for (const x of current) {
        const b = old.get(key(x));
        if (b && b.target === x.target && b.hash === x.hash && b.mode === x.mode) continue;
        const temp = /^\/(tmp|var\/tmp|dev\/shm)\//.test(x.target);
        const open = /[2367]$/.test(x.mode ?? "");
        if (temp || open) out.urgent.push(x.name);
        else if (b && x.pkg) out.pkgCheck.push(x.name);
        else out.review.push(x.name);
      }
      out.removed = baseline.filter((x) => !now.has(key(x))).map((x) => x.name);
      for (const list of Object.values(out)) list.sort();
      return out;
    }

    const inv = soc.host.inventory("linux");
    console.log(prioritize(inv.baseline, inv.current));
  solutionNotes: |
    - Kalit faqat nom emas: bir xil nomli yozuv boshqa joyda yangi yozuv.
    - Tartib muhim: vaqtinchalik papka yoki ochiq ruxsat paketga tegishlilikdan ustun.
    - `pkgCheck` xulosa emas, keyingi tekshiruv navbati.
    - O'chirilgan yozuv ham hodisa: himoya vazifasi (masalan zaxira) o'chirilgan bo'lishi mumkin.
  checklist:
    - "yozuvlar kind, name va path bo'yicha solishtiriladi"
    - "vaqtinchalik papka yoki hamma yoza oladigan fayl urgent"
    - "o'zgargan paket fayli pkgCheck"
    - "o'chirilganlar alohida chiqadi"
    - "o'zgarmagan yozuv hech bir ro'yxatda yo'q"
---

## Muammo

`app01` dagi hodisa yopildi: shubhali process to'xtatildi, parol almashtirildi. Uch kundan keyin o'sha xatti-harakat qaytadan boshlandi. Sababi oddiy: process to'xtagan, lekin uni qayta ishga tushiradigan yozuv joyida qolgan. Yoki parol o'zgargan, lekin serverga kirishga imkon beradigan SSH kaliti qolgan.

ATT&CK buni **Persistence** taktikasi deb ataydi: qayta yuklash, parol o'zgarishi va boshqa uzilishlardan keyin ham kirishni saqlab qolish. Himoyachi uchun bu "hujumchi nima qildi" savoli emas, "**tizimda avtomatik ishga tushadigan va kirish beradigan hamma narsani bilamizmi**" savoli.

## Asosiy g'oya

### Inventar va farq

Persistence joylari cheksiz emas, lekin ko'p. Usul uchta qadam:

1. **Inventar:** joylarni sanab, har yozuvni yozib oling (nima, qayerda, nimani ishga tushiradi, kim nomidan).
2. **Baseline:** tasdiqlangan holat bilan solishtiring.
3. **Tushuntirish:** har farqqa egasi va sababini toping. Sababi topilmagani tergovga o'tadi.

"Bu fayl zararlimi" degan savol qiyin. "Bu fayl qayerdan paydo bo'ldi" savoliga esa ko'pincha javob bor: paket, deploy, o'zgarish tiketi.

### Tekshiriladigan joylar

| Joy | Nima avtomatik ishlaydi | ATT&CK |
|---|---|---|
| `/etc/crontab`, `/etc/cron.d`, foydalanuvchi crontab'lari | Jadval bo'yicha buyruq | T1053.003 |
| systemd unit va timer | Yuklanishda yoki jadval bo'yicha xizmat | T1543.002, T1053.006 |
| `~/.ssh/authorized_keys` | Kalit egasiga kirish huquqi | T1098.004 |
| Shell profillari | Login yoki yangi qobiqda buyruq | T1546.004 |
| `/etc/ld.so.preload` | Har dasturga oldindan yuklanadigan kutubxona | T1574.006 |

Oxirgi qatorga izoh: ATT&CK v20.1 da T1574.006 Persistence emas, Execution va Stealth taktikalarida turadi. Inventarga u baribir kiradi, chunki yozuv qayta yuklashdan keyin ham saqlanadi.

Bu ro'yxat to'liq emas. Ilova ichidagi rejalashtiruvchi, konteyner qayta ishga tushirish siyosati, cloud user data yoki yangi akkaunt (T1136) ham shu maqsadga xizmat qilishi mumkin.

## Chuqurroq: har joyni qanday o'qish

### Cron

`cron` demoni foydalanuvchi crontab'larini `/var/spool/cron` ostidan (distributivga qarab aniq papka farqlanadi), tizim yozuvlarini esa `/etc/cron.d` va `/etc/crontab` dan oladi. `cron` man sahifasiga ko'ra crontab fayli egasidan boshqalarga yozish uchun ochiq bo'lmasligi kerak (cronie variantida). Demak hamma yoza oladigan fayl ikki tomonlama signal: kimdir ruxsatlarni bilmay buzgan yoki demon uni o'qimasligi ham mumkin. Ikkalasini ham tekshiring.

```bash
ls -la /etc/cron.d /etc/cron.daily
sudo crontab -l -u deploy
```

### systemd

Unit fayllar bir nechta joydan o'qiladi va ustuvorlik bor: `/etc/systemd/system` dagi fayl `/usr/lib/systemd/system` dagi paket faylini bosib ketadi. Foydalanuvchi xizmatlari `~/.config/systemd/user` da turadi. Alohida xavfli ko'rinmaydigan joy **drop-in**: `ssh.service.d/*.conf` paket unit'ini o'zgartirmasdan sozlamasini almashtiradi. Faqat asosiy faylni hash qilgan tekshiruv buni ko'rmaydi.

```bash
systemctl list-unit-files --state=enabled
systemctl list-timers --all
systemctl cat ssh.service
```

`systemctl cat` asosiy fayl va barcha drop-in'larni yo'llari bilan ko'rsatadi. Har unit uchun `ExecStart` (va `ExecStartPre`) yo'liga qarang: u paketga tegishlimi, kim yoza oladi.

### SSH kalitlari

`authorized_keys` har qatorda bitta kalit. Har birining egasi va sababi inventarda bo'lishi kerak; izoh maydoni (`foydalanuvchi@host`) faqat matn, uni hech kim tekshirmaydi. Qator boshida opsiyalar bo'lishi mumkin: `from="..."` manbani cheklaydi, `command="..."` faqat bitta buyruqni bajartiradi, `restrict` qo'shimcha imkoniyatlarni o'chiradi. Cheklov opsiyalarisiz, uzoq muddatli CI kaliti himoya nuqtayi nazaridan zaif.

Diqqat: `sshd_config` dagi `AuthorizedKeysFile` boshqa yo'lni ko'rsatishi, `AuthorizedKeysCommand` esa kalitni dastur orqali olishi mumkin. Faqat standart faylni tekshirsangiz, ikkalasi ko'rinmaydi.

```bash
ssh-keygen -lf /home/deploy/.ssh/authorized_keys
sudo sshd -T | grep -i authorizedkeys
```

### Shell profillari va preload

`bash` login qobig'ida avval `/etc/profile`, keyin `~/.bash_profile`, `~/.bash_login`, `~/.profile` lardan birinchi topilganini o'qiydi; interaktiv login bo'lmagan qobiq `~/.bashrc` ni. `/etc/profile.d` odatda `/etc/profile` orqali chaqiriladi. Demak "profil" bitta fayl emas. `/etc/ld.so.preload` esa dinamik bog'lovchi har dasturga oldindan yuklaydigan kutubxonalar ro'yxati. Ko'p serverda u umuman yo'q, shuning uchun paydo bo'lishi o'zi savol.

```bash
ls -la /etc/profile.d ~/.profile ~/.bashrc
cat /etc/ld.so.preload
```

### Paketga tegishlilik

```bash
dpkg -S /etc/cron.d/e2scrub_all
dpkg -V openssh-server
rpm -qf /usr/lib/systemd/system/sshd.service
```

`dpkg -S` (yoki `rpm -qf`) fayl qaysi paketdan ekanini aytadi, `dpkg -V` (yoki `rpm -V`) paket fayllarini bazadagi ma'lumot bilan solishtiradi. Cheklov muhim: dpkg hozircha faqat MD5 bilan fayl mazmunini solishtiradi va o'z hujjatida buni xavfsizlik tekshiruvi deb hisoblamaslikni aytadi. Root huquqi bor hujumchi bazaning o'zini ham o'zgartira oladi. Ishonchliroq yo'l - tashqarida saqlangan hash va imzolangan paket (57-dars).

### Boshqa joylar va ro'yxatni to'ldirish

Jadvaldagi besh joy boshlanish nuqtasi. ATT&CK'ning Persistence taktikasida yuklash yoki login paytidagi ishga tushirish skriptlari (T1037), hodisaga bog'langan ishga tushirish (T1546), akkaunt ustida manipulyatsiya (T1098) va yangi akkaunt yaratish (T1136) ham bor. Linux serverda shulardan kelib chiqadigan qo'shimcha savollar:

- tizimda kutilmagan foydalanuvchi, `uid` qiymati 0 bo'lgan ikkinchi akkaunt yoki yangi `sudoers` yozuvi paydo bo'lganmi;
- ilovaning o'z jadval mexanizmi (Node.js ichidagi rejalashtiruvchi, ma'lumotlar bazasidagi vazifa) kutilmagan ishni bajarayaptimi;
- konteyner qayta ishga tushirish siyosati yoki orkestrator manifesti o'zgarganmi;
- cloud virtual mashinada yuklanishda ishlaydigan user data yoki shablon almashtirilganmi.

Oxirgi ikkitasi host ichida ko'rinmaydi. Ular uchun manba cloud va Kubernetes audit loglari (62-72 darslar). Host inventari toza chiqib, muammo qaytalayversa, aynan shu qatlamga qarang.

### Parkda solishtirish

Baseline bo'lmagan yoki eskirgan joyda bir xil roldagi hostlarni bir-biriga solishtirish yordam beradi. O'ntadan to'qqiztasida yo'q unit o'ninchisida bor bo'lsa, u savol. Bu 53-darsdagi stack counting'ning fayllarga qo'llanishi. Usul shartlari bor: hostlar haqiqatan bir xil rolda bo'lishi va versiyalar farqi hisobga olinishi kerak. Hamma hostga tarqalgan yozuv bu usulda "oddiy" ko'rinadi, shuning uchun u baseline'ni almashtirmaydi, to'ldiradi.

### Topilmani yozish

Har farq uchun qisqa yozuv qoldiriladi. Modeldagi birinchi topilma uchun (o'quv misoli):

```text
Host: app01. Joy: /etc/cron.d/sys-check (qo'shilgan, baseline'da yo'q)
Nishon: /var/tmp/.cache/check.sh, rejim 0666, paketga tegishli emas
Dalil: audit kalit persist, auid=1002, 2026-03-10 02:00:00 (Toshkent)
Tushuntirish: tiket va deploy yozuvi topilmadi
Qaror: eskalatsiya; fayl va nishonidan nusxa, keyin containment rejasi bo'yicha o'chirish
Noma'lum: skript mazmuni, u ishga tushganmi
```

Tushuntirilgan farq ham yoziladi va baseline yangilanadi, aks holda ertaga yana chiqadi. Baseline yangilash huquqi tekshiruvchidan alohida bo'lsa yaxshi: aks holda har farqni "tasdiqlash" bilan ro'yxat o'z ma'nosini yo'qotadi.

### Vaqt va kim yozdi

Fayl vaqti (`mtime`) o'zgartirilishi mumkin. Kim va qachon yozganini audit beradi. Persistence joylariga oldindan kuzatuv qo'ying (`auditd` qoidalari, Linux kursi):

```text
-w /etc/cron.d/ -p wa -k persist
-w /etc/systemd/system/ -p wa -k persist
-w /home/deploy/.ssh/authorized_keys -p wa -k persist
-w /etc/ld.so.preload -p wa -k persist
```

`-k persist` kalit nomi bo'lib, keyin `ausearch -k persist -i` bilan hamma yozuv yig'iladi. Qoida yoqilgandan oldingi o'zgarish haqida audit hech narsa demaydi.

### Olib tashlash tartibi

Topilgan yozuvni ko'rishi bilan o'chirish tabiiy istak, lekin tartib muhim. Avval dalil: fayl, unit va u ko'rsatgan dasturdan nusxa, hash va vaqt belgilari. Keyin barcha topilgan yozuvlar **bir vaqtda** olib tashlanadi. Bittasini o'chirib, ikkinchisini qoldirsangiz, qolgani birinchisini qayta tiklashi mumkin va hujumchi ko'rilganini biladi.

systemd xizmati uchun faqat faylni o'chirish yetmaydi: ishlayotgan process davom etadi va `enable` bergan bog'lanish qoladi. Shuning uchun avval xizmat to'xtatiladi va o'chiriladi (`disable --now`), keyin fayl va drop-in'lar, so'ng `daemon-reload`. SSH kaliti bo'lsa, ochiq sessiyalar ham tekshiriladi: kalitni olib tashlash mavjud ulanishni uzmaydi.

Oxirida inventar qayta olinadi va farq bo'sh ekani yoziladi. Bir necha kundan keyin yana bir marta tekshiring. Qayta paydo bo'lsa, demak hali topilmagan yo'l bor va containment to'liq bo'lmagan (9-modul).

## Misol: app01 inventari

> **Ta'lim maqsadida.** Persistence yozuvlarining izlari bu yerda faqat sintetik loglar va inventar sifatida berilgan. Ruxsatsiz yozuv qo'yish Jinoyat kodeksining 278-4-moddasiga (Kompyuter axborotini modifikatsiyalashtirish) tushishi mumkin (kurs talqini); uy papkalarini faqat vakolat doirasida tekshiring (O'RQ-547, 10-modda, kurs talqini). Batafsil: 2-dars.

`soc.host.inventory("linux")` `app01` uchun tasdiqlangan va hozirgi holatni beradi.

```soc run
const h = soc.host;
const inv = h.inventory("linux");
const diff = h.inventoryDiff(inv.baseline, inv.current);
console.log(`${inv.host}: qo'shilgan ${diff.added.length}, o'zgargan ${diff.changed.length}, o'chirilgan ${diff.removed.length}`);
const scored = h.assess(inv.current);
for (const x of diff.added) {
  const a = scored.find((s) => s.name === x.name)!;
  console.log(`+ ${x.kind} ${x.name} (user ${x.user}) ball ${a.score}: ${a.reasons.join("; ") || "belgi yo'q"}`);
}
for (const c of diff.changed) console.log(`~ ${c.after.kind} ${c.after.name}: ${c.fields.join(",")} o'zgargan, paket ${c.after.pkg}`);
console.log(`Eski, o'zgarmagan, paketsiz yozuvlar: ${scored.filter((s) => s.score > 0 && inv.baseline.some((b) => b.name === s.name)).map((s) => s.name).join(", ")}`);
```

```text
app01: qo'shilgan 3, o'zgargan 1, o'chirilgan 0
+ cron sys-check (user root) ball 4: hech bir paketga tegishli emas; vaqtinchalik papkadan ishga tushadi; yashirin papka; hamma yoza oladi
+ systemd net-helper.service (user root) ball 2: hech bir paketga tegishli emas; vaqtinchalik papkadan ishga tushadi
+ ssh-key noma'lum@host (user deploy) ball 0: belgi yo'q
~ systemd ssh.service: hash o'zgargan, paket openssh-server
Eski, o'zgarmagan, paketsiz yozuvlar: avtopark-backup, avtopark-api.service
```

Uch yangi yozuv, bittasi o'zgargan. `sys-check` to'rtta sababni yig'di va birinchi tekshiriladi. `net-helper.service` `/dev/shm` dagi faylni ishga tushiradi. `noma'lum@host` kaliti esa **nol ball** oldi: baholash qoidalari paketga tegishlilik, yo'l va ruxsatga qaraydi, kalitga mos belgisi yo'q. Bu baho ustuvorlik beradi, lekin baseline farqining o'rnini bosmaydi. Teskarisi ham ko'rinadi: `avtopark-backup` va `avtopark-api.service` paketsiz, lekin tasdiqlangan ichki yozuvlar. `ssh.service` o'zgarishi paket yangilanishidan bo'lishi mumkin: `apt` jurnali va `dpkg -V` tekshiriladi.

### Audit yozuvlari bilan bog'lash

Inventar "hozir nima bor" deydi. Qachon va kim yozgani uchun loglar:

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["linux-persistence"] });
for (const e of soc.host.persistenceEvents(day.events)) {
  console.log(soc.time.local(e.t), e.host, e.kind.padEnd(8), e.path, e.technique);
}
for (const e of day.of("auditd").filter((x) => x.host === "app01")) {
  const what = e.data.type === "EXECVE" ? (e.data.argv as string[]).join(" ") : e.data.name;
  console.log(`auid=${e.data.auid} uid=${e.data.uid} ${e.data.type} ${what}`);
}
```

```text
2026-03-10 02:00:00 app01 cron     /etc/cron.d/sys-check T1053.003
2026-03-10 02:00:40 app01 ssh-key  /home/deploy/.ssh/authorized_keys T1098.004
2026-03-10 02:01:35 app01 systemd  /etc/systemd/system/net-helper.service T1543.002
auid=1002 uid=0 PATH /etc/cron.d/sys-check
auid=1002 uid=0 PATH /home/deploy/.ssh/authorized_keys
auid=1002 uid=0 PATH /etc/systemd/system/net-helper.service
auid=1002 uid=0 EXECVE systemctl enable --now net-helper.service
```

Uch fayl yozuvi 95 soniya ichida, keyin `systemctl enable --now`. Hammasida `auid=1002`, `uid=0`: bitta login sessiyasi root huquqiga o'tib ishlagan. Endi savollar aniq: 1002 kim, qaysi manbadan kirgan, `sudo` yozuvi bormi, va bu akkauntning boshqa sessiyalari nima qilgan. Cron va kalit fayllarining mazmuni log yozuvida yo'q, uni hostdan nusxa olib ko'rasiz (dalilni saqlash 95-103 darslarda). Model `PATH` yozuvida o'qish qulay bo'lsin deb faqat asosiy maydonlarni beradi; real `auditd` bir hodisani bir nechta yozuv turiga bo'ladi.

### Mashq: farqlarni ustuvorlikka ajratish

```soc run
type Item = { kind: string; name: string; path: string; target: string; hash: string; pkg: string | null; mode?: string };

function prioritize(baseline: Item[], current: Item[]) {
  // TODO: faqat qo'shilganlar emas, o'zgargan va o'chirilganlarni ham ko'ring
  const old = new Set(baseline.map((x) => x.name));
  return { urgent: [] as string[], review: current.filter((x) => !old.has(x.name)).map((x) => x.name).sort(), pkgCheck: [] as string[], removed: [] as string[] };
}

const inv = soc.host.inventory("linux");
console.log(prioritize(inv.baseline, inv.current));
```

```soc test
const lin = soc.host.inventory("linux");
const it = (name: string, o: Record<string, unknown> = {}) => ({ kind: "cron", name, path: `/etc/cron.d/${name}`, target: `/opt/${name}.sh`, hash: "h1", pkg: null as string | null, mode: "0644", ...o });
const r = () => prioritize(lin.baseline, lin.current);
check("app01: urgent va review", () => r().urgent.join() === "net-helper.service,sys-check" && r().review.join() === "noma'lum@host");
check("app01: paket tekshiruvi", () => r().pkgCheck.join() === "ssh.service");
check("o'chirilgan yozuv ko'rinadi", () => prioritize([it("a"), it("zaxira")], [it("a")]).removed.join() === "zaxira");
check("hamma yoza oladigan fayl urgent", () => prioritize([it("a")], [it("a", { mode: "0666" })]).urgent.join() === "a");
check("paketsiz o'zgargan review, o'zgarmagan hech qayerda", () => { const out = prioritize([it("a"), it("b")], [it("a", { hash: "h2" }), it("b")]); return out.review.join() === "a" && out.pkgCheck.length === 0 && out.urgent.length === 0; });
```

## Qachon qo'llamaslik kerak

**Baseline buzilgan paytda olingan bo'lsa.** Hodisadan keyin olingan "toza" holat hujumchining yozuvlarini ham tasdiqlaydi. Baseline toza o'rnatish yoki konfiguratsiya boshqaruvidan olinadi.

**Ro'yxatdan o'tgan narsani xavfsiz deb bilmang.** Tasdiqlangan skript ichi o'zgartirilgan bo'lishi mumkin: nom va yo'l bir xil, mazmun boshqa. Hash kerak.

**Har farqni hodisa deb e'lon qilmang.** Paket yangilanishi, deploy va administrator ishi farq beradi. O'zgarish tizimi bilan bog'lanmasa, shovqin tahlilchini charchatadi.

**Tergov paytida dalilni o'zgartirmang.** Shubhali hostda `crontab -e` yoki faylni o'chirish vaqt belgilari va dalilni buzadi. Avval o'qing va nusxa oling, keyin containment rejasiga ko'ra o'chiring.

**Qisqa yashovchi muhitda bu usulni ko'chirmang.** Har deploy'da qayta yaratiladigan konteyner yoki avtomatik qurilgan virtual mashinada hostni qo'lda inventarlashdan ko'ra image va manifestni solishtirish to'g'riroq: ishlayotgan nusxadagi har farq allaqachon kutilmagan. Aksincha, yillab qo'lda boshqarilgan serverda birinchi inventar yuzlab tushuntirilmagan yozuv beradi. Uni bir haftada emas, muhimlik bo'yicha bosqichlab yoping va shu davrda yangi paydo bo'lganlarga alert qo'ying.

**Buzilgan hostdagi vositalarga to'liq ishonmang.** Buyruqlar chiqishi ham o'zgartirilgan bo'lishi mumkin. Jiddiy holatda diskni alohida tizimda tekshiring yoki hostni qayta qurish rejasiga o'ting.

## Amalda nima qilish kerak

Ishni eng muhim va eng ochiq serverlardan boshlang: internetdan kirish mumkin bo'lganlar va mijoz ma'lumotiga yaqin turganlar. Har biri uchun inventarni bir marta to'liq olish keyingi barcha taqqoslashlarning asosi bo'ladi.

- Har server roli uchun persistence inventarini konfiguratsiya boshqaruvidan chiqaring va tasdiqlang.
- `authorized_keys` qatorlariga egasi, sababi va muddati bog'lang; markaziy boshqaruv va cheklov opsiyalaridan foydalaning.
- Yuqoridagi joylarga audit kuzatuvi qo'ying va yozuvlarni markazga yuboring.
- Farqlarni kunlik hisobotga chiqaring: yangi yozuv, o'zgargan, o'chirilgan.
- Hodisa yopilishida "persistence inventari tekshirildi" qadami bo'lsin; bir hostda topilgan narsa butun rolda qidirilsin.
- Kirish kalitini bekor qilish va parol almashtirishni birga rejalang: bittasi ikkinchisini yopmaydi.

## Xulosa

- Persistence tekshiruvi inventar, baseline va har farqning tushuntirishi.
- Cron, systemd (timer va drop-in bilan), `authorized_keys`, shell profillari va preload asosiy joylar, lekin ro'yxat to'liq emas.
- Paket tekshiruvi foydali signal, lekin xavfsizlik isboti emas.
- Modelda ball izohsiz kalitni ko'rmadi; faqat baseline farqi ko'rsatdi.
- Kim va qachon yozganini oldindan qo'yilgan audit kuzatuvi beradi. Keyingi darsda Windows tomoni.
