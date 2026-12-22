---
n: 83
slug: user-group
title: "User, group, UID/GID, /etc/passwd va shadow"
summary: "Kernel foydalanuvchini nomi bilan emas, raqam bilan tanishini va jarayon bir emas, bir nechta UID/GID (real, effective, saved set, filesystem) ko'tarib yurishini ko'rsatadi. /etc/passwd, /etc/group va /etc/shadow maydonlari, NSS orqali nomlarni topish, parol xeshi formati (yescrypt), supplementary group'lar va jarayon ruxsatlari /proc/<pid>/status da real mashinada ko'riladi. Laboratoriyada fayllar parse qilinadi, shadow'ga kirish tekshiriladi va setuid dasturning UID almashinuvi modellanadi."
duration: 55
sources:
  - id: passwd-man
    note: "passwd(5): yetti maydon (login, parol, UID, GID, GECOS, home, shell) va 'x' belgisining ma'nosi"
  - id: shadow-man
    note: "shadow(5): to'qqiz maydon, '!' va '*' belgilari, kunlar bilan sanalgan muddatlar"
  - id: man-credentials
    note: "credentials(7): real, effective, saved set va filesystem ID'lar, supplementary group'lar, fork va execve'dagi merosxo'rlik"
  - id: k-credentials
    note: "Credentials in Linux: subject va object kontekstlari, FSUID/FSGID va supplementary group ro'yxati ruxsat tekshiruvida"
quiz:
  - q: "`ps` chiqishida servis `deploy` nomi bilan ko'rinadi, lekin konteyner ichidagi `/etc/passwd` da bunday yozuv yo'q. Kernel buni qanday hal qiladi?"
    options:
      - "Kernel jarayonni 'noma'lum' deb belgilab, unga fayl ochishni taqiqlab qo'yadi"
      - "Jarayonda faqat UID bor: nomni `ps` topadi, topilmasa raqam chiqadi"
      - "Kernel nomni host'ning `/etc/passwd` idan olib, konteynerga o'zi uzatadi"
      - "Nom `fork()` paytida jarayonga yozilgan va fayl o'chirilsa ham saqlanib qoladi"
    answer: 1
    explain: "Ruxsat tekshiruvi butunlay raqamlarga asoslangan: jarayon credential'larida UID/GID, inode'da ham UID/GID turadi. Nom faqat foydalanuvchi uchun qulaylik bo'lib, user space'da (NSS: `getpwuid`) hal qilinadi. Yozuv topilmasa `ls -l` va `ps` raqamni chop etadi, bu ishlashga ta'sir qilmaydi."
  - q: "`/etc/passwd` ning ikkinchi maydonida `x`, `/etc/shadow` da esa `l83app:!:20802:0:99999:7:::` turibdi. Bu foydalanuvchi haqida nima deyish to'g'ri?"
    options:
      - "Parol `x` harfidan iborat, `!` esa hisob butunlay o'chirilganini bildiradi"
      - "Parol o'rnatilmagan, shuning uchun hisobga parolsiz kirish mumkin bo'ladi"
      - "Xesh shadow'da turadi, `!` esa parol bilan kirib bo'lmasligini bildiradi"
      - "Xesh shadow'da turadi, `!` esa parolning amal qilish muddati tugaganini bildiradi"
    answer: 2
    explain: "`x` 'xesh alohida faylda' degani, `!` yoki `*` shadow'dagi parol maydonida har qanday xeshga mos kelmaydigan qiymat: parol bilan autentifikatsiya o'tmaydi (kalit yoki boshqa usul bilan kirish mumkin). Parolsiz kirish uchun maydon bo'sh bo'lishi kerak, muddat tugashi esa boshqa maydonlarda (kunlar bilan) beriladi."
  - q: "Jarayon `Uid: 30033 0 0 0` ko'rsatdi (`/proc/<pid>/status`). Ustunlar real, effective, saved set, filesystem tartibida. Bu jarayon fayl ochishda kim sifatida tekshiriladi va nega?"
    options:
      - "30033 sifatida: fayl ruxsati hamisha real UID bo'yicha tekshiriladi"
      - "0 sifatida: tekshiruv effective bilan 0 bo'lgan filesystem UID'da"
      - "Ikkalasi sifatida: kernel avval 30033 ni, keyin 0 ni talab qiladi"
      - "0 sifatida: tekshiruv faylni ochishda saved set UID'ga tayanadi"
    answer: 1
    explain: "Fayl tizimi tekshiruvi FSUID, FSGID va supplementary group'larga tayanadi. Effective UID o'zgarganda kernel filesystem UID'ni avtomatik shunga tenglaydi, shuning uchun setuid-root dasturda fayllar root huquqi bilan ochiladi. Real UID esa 'kim ishga tushirdi' ma'lumoti va signal yuborish ruxsatlarida ishtirok etadi."
  - q: "Foydalanuvchi `l83ops` guruhiga `usermod -aG` bilan qo'shildi, lekin ochiq SSH sessiyasida `id` yangi guruhni ko'rsatmaydi va fayl ochilmaydi. Nima uchun va nima qilish kerak?"
    options:
      - "Guruhlar login paytida credential'ga nusxalanadi: tizimga qaytadan kirish kerak"
      - "Kernel guruh ro'yxatini vaqti-vaqti bilan yangilaydi: biroz kutish kerak"
      - "`/etc/group` ga yozilmagan: `-aG` faqat shadow'ni o'zgartiradi, `-G` kerak"
      - "Yangi guruhlar kernelga faqat boot'da yuklanadi: serverni reboot qilish kerak"
    answer: 0
    explain: "Guruh ro'yxati login paytida o'rnatilib, `fork()` orqali bolalarga meros qoladi. Fayl o'zgargani ochiq sessiyaga ta'sir qilmaydi. Shuning uchun systemd servis yoki uzoq yashovchi jarayon uchun guruh qo'shilgach servisni qayta ishga tushirish kerak. Reboot shart emas."
  - q: "Node.js servis `nobody` (UID 65534) sifatida ishlaydi, `/var/lib/app` esa UID 1000 ga tegishli, rejimi `0750`. Servis o'qiy oladimi?"
    options:
      - "Ha: `nobody` tizim hisobi bo'lib, ruxsatidan qat'i nazar o'qiy oladi"
      - "Ha: katalog rejimida `x` biti bor, u har qanday UID'ga kirish beradi"
      - "Yo'q: u ega ham, guruh a'zosi ham emas, 'other' bitlari esa `0`"
      - "Ha: `65534` 1000 dan katta, shuning uchun unga group bitlari tegadi"
    answer: 2
    explain: "Tekshiruv tartibi: egasi bo'lsa owner bitlari, bo'lmasa guruh a'zosi bo'lsa group bitlari, aks holda other. `nobody` hech qanday maxsus huquqqa ega emas, u shunchaki ishlatilmaydigan UID. `0750` da other uchun hech narsa yo'q."
  - q: "`useradd` bilan yangi hisob yaratganda `/etc/subuid` ga `l83app:100000:65536` yozuvi tushdi. Bu nimaga kerak?"
    options:
      - "Parol xeshini saqlash uchun: shadow o'rniga 65536 baytli alohida joy"
      - "Disk kvotasi uchun: 100000 ta inode va 65536 ta blok chegarasi beriladi"
      - "Jarayonlar limiti uchun: PID 100000 dan boshlab 65536 tagacha jarayon"
      - "User namespace uchun qo'shimcha UID diapazoni: rootless konteynerlarga kerak"
    answer: 3
    explain: "`/etc/subuid` va `/etc/subgid` foydalanuvchiga 100000 dan boshlanuvchi 65536 ta UID/GID ajratadi. Rootless Docker/Podman user namespace ichida shu diapazonni 0..65535 ga xaritalaydi. Parol xeshi shadow'da, kvota va limitlar boshqa mexanizmlarda."
task:
  title: "id chiqishini tiklash"
  prompt: |
    `idOf(passwd, group, user)` funksiyasini yozing. `passwd` va `group` - `/etc/passwd` va `/etc/group` fayllarining matni, `user` - login nomi. Funksiya `id` buyrug'i ko'rsatadigan ma'lumotni qaytaradi: `{ uid, gid, groups }`.

    `groups` - raqamli GID'lar ro'yxati, o'sish tartibida, takrorsiz: birinchi o'rinda foydalanuvchining asosiy guruhi (`/etc/passwd` dagi 4-maydon), keyin foydalanuvchi a'zo bo'lgan boshqa guruhlar (`/etc/group` da 4-maydon, vergul bilan ajratilgan a'zolar ro'yxatida nomi bor guruhlar). Asosiy guruh `/etc/group` da a'zo sifatida yozilgan bo'lmasligi mumkin. Asosiy guruh ro'yxatda bir marta, boshida turadi, qolganlari esa o'sish tartibida.

    Foydalanuvchi topilmasa `null` qaytaring. Bo'sh qatorlar va `#` bilan boshlangan qatorlarni o'tkazib yuboring. Tekshiruv yashirin ma'lumotlar bilan ham bajariladi.
  lang: ts
  starter: |
    const passwd = `root:x:0:0:root:/root:/bin/bash
    www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
    deploy:x:1001:1001::/home/deploy:/bin/bash`;
    const group = `root:x:0:
    docker:x:996:deploy
    deploy:x:1001:
    www-data:x:33:deploy`;

    type Id = { uid: number; gid: number; groups: number[] };

    function idOf(passwd: string, group: string, user: string): Id | null {
      // TODO: passwd'dan uid va gid ni oling, group'dan foydalanuvchi a'zo bo'lgan guruhlarni yig'ing
      const line = passwd.split("\n").find((l) => l.split(":")[0] === user);
      if (!line) return null;
      const f = line.split(":");
      return { uid: Number(f[2]), gid: Number(f[3]), groups: [Number(f[3])] };
    }

    console.log(idOf(passwd, group, "deploy"));
  solution: |
    const passwd = `root:x:0:0:root:/root:/bin/bash
    www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
    deploy:x:1001:1001::/home/deploy:/bin/bash`;
    const group = `root:x:0:
    docker:x:996:deploy
    deploy:x:1001:
    www-data:x:33:deploy`;

    type Id = { uid: number; gid: number; groups: number[] };

    function idOf(passwd: string, group: string, user: string): Id | null {
      const rows = (t: string) => t.split("\n").filter((l) => l.trim() !== "" && !l.startsWith("#")).map((l) => l.split(":"));
      const p = rows(passwd).find((f) => f[0] === user);
      if (!p) return null;
      const uid = Number(p[2]), gid = Number(p[3]);
      const extra = new Set<number>();
      for (const g of rows(group)) {
        const members = (g[3] ?? "").split(",").filter(Boolean);
        if (members.includes(user) && Number(g[2]) !== gid) extra.add(Number(g[2]));
      }
      return { uid, gid, groups: [gid, ...[...extra].sort((a, b) => a - b)] };
    }

    console.log(idOf(passwd, group, "deploy"));
  solutionNotes: |
    - `/etc/passwd` da faqat asosiy guruh (4-maydon) bor, qo'shimcha guruhlar esa `/etc/group` ning 4-maydonida a'zolar ro'yxati sifatida turadi. `id` ikkala fayldan yig'adi.
    - Asosiy guruh `/etc/group` da a'zo sifatida yozilmagan bo'lishi mumkin, shuning uchun uni alohida, ro'yxat boshiga qo'shamiz va qolganlar ichida takrorlamaymiz.
    - Bo'sh a'zolar maydonini `split(",")` bo'sh qator beradi, `filter(Boolean)` uni olib tashlaydi. `includes` aniq nom bo'yicha solishtiradi, shuning uchun `deploy` va `deployer` aralashmaydi.
    - Qo'shimcha guruhlar raqam bo'yicha saralanadi (matn bo'yicha emas): `996` va `1001` tartibi.
  checklist:
    - "UID va asosiy GID passwd'ning 3- va 4-maydonidan olinadi"
    - "Qo'shimcha guruhlar group faylining 4-maydondagi a'zolar ro'yxatidan yig'iladi"
    - "Asosiy guruh ro'yxat boshida bir marta turadi"
    - "Qolgan GID'lar raqam bo'yicha o'sish tartibida"
    - "Topilmagan foydalanuvchi uchun `null`, izoh va bo'sh qatorlar e'tiborsiz"
---

## Muammo

Node.js API servisini yangi serverga ko'chirdingiz. Eski mashinada u `deploy` foydalanuvchisi nomidan ishlagan va `/var/lib/app` ga yoza olgan. Yangi mashinada ham `deploy` bor, lekin servis `EACCES: permission denied, open '/var/lib/app/state.json'` xatosini beradi. `ls -l` da fayl egasi `deploy` deb ko'rinadi. Konteynerda esa teskari holat: `ls -l` fayl egasini `1001` deb, `ps` jarayon egasini ham `1001` deb ko'rsatadi, chunki konteynerning `/etc/passwd` faylida bunday yozuv yo'q.

Buning sababi bitta: kernel nomlarni bilmaydi. Egalik, ruxsat va signal yuborish huquqi hammasi raqamlar bilan hal qilinadi, nomlar esa `/etc/passwd` kabi fayllardan keladi va ikki mashinada bir xil nomga turli raqamlar mos kelishi mumkin. Bu darsda foydalanuvchi va guruh tushunchasi kernelda qanday ifodalanishini, jarayon bir nechta UID ko'tarib yurishini va `/etc/passwd`, `/etc/group`, `/etc/shadow` fayllari nimani saqlashini ko'ramiz.

## Asosiy g'oya

### Kernel raqam bilan ishlaydi

Har jarayonning credential'lari (kernelda `struct cred`) ichida raqamli **UID** (user ID) va **GID** (group ID) turadi. Har inode'da ham egasining UID va GID'si saqlanadi (63-dars). Ruxsat tekshiruvi shu raqamlarni solishtirishdan iborat. Kernel hujjati (Credentials in Linux) bu g'oyani shunday ifodalaydi: har obyektda egalik ma'lumoti bor, har subyekt (jarayon) esa harakat qilganda o'z "subyektiv kontekstini" ko'rsatadi, va tekshiruv ikkalasini taqqoslaydi.

UID 0 maxsus: bu `root`. Kernel `root` nomini bilmaydi, u shunchaki 0 raqamiga (aniqrog'i, 0 raqami bilan bog'liq capability'larga) maxsus munosabatda bo'ladi (capability'lar 86-darsda). Boshqa raqamlarning ma'nosi konvensiya: Debian va Ubuntu'da odatda 1-999 tizim hisoblari (`daemon`, `www-data`), 1000 dan boshlab oddiy foydalanuvchilar. Bu chegaralar `/etc/login.defs` dagi `UID_MIN` va `UID_MAX` bilan beriladi; bu mashinada `UID_MIN 1000`, `UID_MAX 60000`. `65534` odatda `nobody` uchun saqlanadi va kernel'ning `overflowuid` qiymati ham shu (`/proc/sys/kernel/overflowuid`): UID'ni xaritalab bo'lmaganda (user namespace'da) shu raqam ko'rsatiladi.

### Jarayonda bir nechta UID bor

Jarayonning "UID'i" aslida to'rtta raqam (credentials(7)):

| ID | Vazifasi |
|----|----------|
| real UID | jarayonni kim ishga tushirgan; signal yuborish ruxsatlarida ishtirok etadi |
| effective UID | jarayon hozir kimning huquqi bilan harakat qilmoqda; ko'pchilik tekshiruvlar shunga qaraydi |
| saved set-user-ID | exec paytidagi effective UID nusxasi; dastur huquqni vaqtincha tashlab, keyin qaytarib olishi uchun |
| filesystem UID | fayl tizimi tekshiruvlari uchun; effective UID o'zgarganda avtomatik unga tenglanadi |

GID'lar uchun xuddi shunday to'plam bor, ustiga **supplementary group** (qo'shimcha guruh) ro'yxati. Man sahifaga ko'ra Linux 2.6.4 dan beri jarayon 65536 tagacha qo'shimcha guruhga a'zo bo'la oladi. Fayl ruxsati tekshirilganda FSUID, FSGID va shu ro'yxat ishlatiladi.

Nega shuncha murakkab? Sabab setuid dasturlar (84-dars). `passwd` dasturi oddiy foydalanuvchi tomonidan ishga tushiriladi (real UID = foydalanuvchi), lekin `/etc/shadow` ga yozish uchun root bo'lishi kerak. Fayl rejimidagi setuid biti exec paytida effective UID'ni fayl egasiga (0) o'tkazadi, real UID esa o'zgarmaydi. Saqlangan UID effective qiymatning nusxasini ushlab turadi, shuning uchun dastur kerak bo'lmaganda `seteuid(real)` bilan huquqni tashlab, keyin `seteuid(saved)` bilan qaytarishi mumkin. Bu "least privilege" ning eng qadimgi mexanizmi.

### Meros qolish qoidalari

Bola `fork()` da ota-onaning hamma ID'laridan nusxa oladi. `execve()` real UID, real GID va qo'shimcha guruhlarni saqlaydi, effective va saved ID'lar esa fayl setuid/setgid bitlari yoki capability'lariga qarab o'zgarishi mumkin. Shundan ikki amaliy oqibat kelib chiqadi:

1. Servis qaysi foydalanuvchi sifatida ishlashi uni ishga tushirgan jarayonning credential'lariga bog'liq: systemd `User=` bo'lsa, o'zi `setresuid` qiladi; Docker `USER` ko'rsatmasi bo'lsa, runtime shuni qiladi.
2. Guruh a'zoligi login paytida bir marta o'rnatiladi. `usermod -aG` fayllarni o'zgartiradi, lekin ishlab turgan jarayonlarning credential'ini emas. Shuning uchun guruhga qo'shilgandan keyin sessiyani qayta ochish yoki servisni qayta ishga tushirish kerak.

## Chuqurroq: foydalanuvchi fayllari, NSS va parol xeshi

### `/etc/passwd`

Har qator yetti maydondan iborat, `:` bilan ajratilgan (passwd(5)): login, parol maydoni, UID, asosiy GID, GECOS (izoh), home katalog, login shell. Parol maydonida odatda `x` turadi: bu "xesh `/etc/shadow` da" degani. Fayl hammaga o'qiladigan (`0644`), chunki har bir `ls -l` UID'ni nomga aylantirish uchun uni o'qiydi. Parol xeshi esa hammaga o'qilishi mumkin emas: eski tizimlarda xesh shu faylning o'zida turardi va oddiy foydalanuvchi uni olib, oflayn taxmin qilishi mumkin edi. Shuning uchun xeshlar alohida `0640 root:shadow` faylga ko'chirilgan.

Shell maydoni ham xavfsizlik vositasi: servis hisoblarga `/usr/sbin/nologin` beriladi, shunda ular interaktiv sessiya ocha olmaydi (jarayon esa baribir shu UID bilan ishga tushirilishi mumkin).

### `/etc/group` va `/etc/shadow`

`/etc/group` da to'rt maydon: guruh nomi, parol (deyarli ishlatilmaydi), GID, a'zolar ro'yxati (vergul bilan). Foydalanuvchining asosiy guruhi passwd'da, qo'shimchalari shu yerda. Mashqda aynan shu ikki faylni birlashtirib `id` natijasini tiklaysiz.

`/etc/shadow` to'qqiz maydonli (shadow(5)): login, xesh, oxirgi parol o'zgartirilgan kun (1970-01-01 dan kunlar bilan), minimal va maksimal muddat, ogohlantirish kunlari, parol tugagach hisob o'chirilishigacha kunlar, hisob muddati va zaxira maydon. Xesh maydoni `$id$parametrlar$tuz$xesh` ko'rinishida. Real Ubuntu 24.04 da yangi parol uchun `$y$` prefiksi chiqdi: bu yescrypt, xotira talab qiladigan va GPU bilan taxmin qilishni qimmatlashtiradigan xesh funksiyasi. `/etc/login.defs` da `ENCRYPT_METHOD SHA512` turibdi, lekin Ubuntu'da parolni PAM (87-dars) modullari belgilaydi va u yescrypt tanlaydi; ya'ni `login.defs` qiymatiga ishonib bo'lmaydi, xeshning prefiksini o'qing. Maydon `!` yoki `*` bo'lsa, hech qanday parol bu qiymatga mos kelmaydi: hisob parol bilan kira olmaydi (`passwd -S` `L` deb ko'rsatadi).

### NSS: nomni qanday topadi

`getpwnam`, `getpwuid` va `getgrgid` kabi libc funksiyalari faylni o'zlari parse qilmaydi: ular **NSS** (Name Service Switch) orqali `/etc/nsswitch.conf` ga qaraydi. Bu mashinada `passwd: files`, ya'ni faqat fayllar; korporativ tarmoqda `files sss` yoki `files ldap` bo'lishi mumkin, shunda foydalanuvchilar markaziy katalogdan keladi. Muhim nuqta: `ls -l` va `ps` nomni NSS'dan oladi, kernel esa hech qachon. Konteyner o'z `/etc/passwd` fayliga ega bo'lgani uchun xuddi shu UID 1001 bir mashinada `deploy`, konteynerda esa shunchaki `1001` bo'lishi mumkin. Bind-mount qilingan katalogda egalik raqam bilan mos kelishi kerak, nom bilan emas.

`getent passwd nobody` NSS orqali so'raydi; fayllarni `cat` qilishdan farqi shu, `getent` hamma manbalarni ko'radi.

## Misol: fayllarni o'qish, shadow'ga ruxsat va setuid

Birinchi blok - bu mashinadagi haqiqiy yozuvlarni parse qilish. Maydon raqamlari yuqoridagi jadvalga mos:

```os run
const passwd = `root:x:0:0:root:/root:/bin/bash
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
nobody:x:65534:65534:nobody:/nonexistent:/usr/sbin/nologin
l83app:x:30033:30033::/home/l83app:/bin/bash`;
const rows = passwd.split("\n").map((l) => {
  const [login, pw, uid, gid, gecos, home, shell] = l.split(":");
  return { login, pw, uid: Number(uid), gid: Number(gid), home, shell, interaktiv: !shell.endsWith("nologin") };
});
os.table(rows);
const shadow = "l83app:$y$j9T$CweQKwegLK...:20802:0:99999:7:::";
const f = shadow.split(":");
const kun = Number(f[2]);
const sana = new Date(kun * 86400000).toISOString().slice(0, 10);
console.log("xesh turi:", f[1].split("$")[1], "| oxirgi o'zgartirish:", sana, "| max muddat (kun):", f[4]);
```

```text
 login    | pw | uid   | gid   | home         | shell             | interaktiv
----------+----+-------+-------+--------------+-------------------+------------
 root     | x  | 0     | 0     | /root        | /bin/bash         | true
 www-data | x  | 33    | 33    | /var/www     | /usr/sbin/nologin | false
 nobody   | x  | 65534 | 65534 | /nonexistent | /usr/sbin/nologin | false
 l83app   | x  | 30033 | 30033 | /home/l83app | /bin/bash         | true
xesh turi: y | oxirgi o'zgartirish: 2026-12-15 | max muddat (kun): 99999
```

Jadvalda `www-data` va `nobody` interaktiv emas: shell'i `nologin`. Shadow qatoridagi 20802 raqami 1970-01-01 dan o'tgan kunlar soni va 2026-12-15 sanasiga aylanadi; `99999` maksimal muddat amalda "hech qachon tugamaydi" degani. `y` - yescrypt.

Endi ruxsatni tekshirish. Fayl tizimi modelida `/etc/shadow` ni `0640 root:shadow` qilib, turli foydalanuvchilar nomidan ochamiz (modelda root'ning fayl huquqlarini chetlab o'tishi `os.perm` kabi hisoblanadi):

```os run
const fs = new os.fs.FileSystem();
fs.mkdir("/etc");
fs.writeFile("/etc/passwd", "root:x:0:0\n");
fs.writeFile("/etc/shadow", "root:$y$...:20777\n");
fs.chmod("/etc/passwd", 0o644);
fs.chmod("/etc/shadow", 0o640);
fs.chown("/etc/shadow", 0, 42); // gid 42 = shadow
const app = { uid: 30033, gid: 30033 };
const monitor = { uid: 30040, gid: 30040, groups: [42] }; // shadow guruhi a'zosi
const sinov = (nom: string, cred: { uid: number; gid: number; groups?: number[] }, yol: string) => {
  try { fs.as(cred).readFile(yol); return `${nom}: ${yol} o'qildi`; }
  catch (e) { return `${nom}: ${yol} - ${(e as os.fs.FsError).code}`; }
};
console.log(sinov("app (30033)", app, "/etc/passwd"));
console.log(sinov("app (30033)", app, "/etc/shadow"));
console.log(sinov("monitor (guruh 42)", monitor, "/etc/shadow"));
console.log(sinov("root", { uid: 0, gid: 0 }, "/etc/shadow"));
console.log("rejim:", fs.stat("/etc/shadow").perms, "egasi:", fs.stat("/etc/shadow").uid + ":" + fs.stat("/etc/shadow").gid);
```

```text
app (30033): /etc/passwd o'qildi
app (30033): /etc/shadow - EACCES
monitor (guruh 42): /etc/shadow o'qildi
root: /etc/shadow o'qildi
rejim: -rw-r----- egasi: 0:42
```

`app` hech qanday maxsus huquqqa ega emas va u `other` bitlariga tushadi (`0`), shuning uchun `EACCES`. `monitor` UID jihatidan begona, lekin qo'shimcha guruhi `42` fayl guruhiga mos keladi, shuning uchun group bitlari (`r--`) ishlaydi. Root esa modelda (va real Linux'da `CAP_DAC_OVERRIDE` orqali) bitlarni chetlab o'tadi. Real mashinada shuni tekshirdik:

```bash
useradd -m l83app && su -s /bin/bash l83app -c 'id; cat /etc/shadow'
```

```text
uid=30033(l83app) gid=30033(l83app) groups=30033(l83app)
cat: /etc/shadow: Permission denied
```

Guruhga a'zolik yangi jarayonda darhol ko'rinadi, `/proc/<pid>/status` da esa to'rtta UID va guruhlar yonma-yon:

```bash
usermod -aG l83ops l83app
su -s /bin/bash l83app -c 'id; grep -E "^(Uid|Gid|Groups)" /proc/self/status'
```

```text
uid=30033(l83app) gid=30033(l83app) groups=30033(l83app),30034(l83ops)
Uid:	30033	30033	30033	30033
Gid:	30033	30033	30033	30033
Groups:	30033 30034 
```

Ustunlar tartibi: real, effective, saved, filesystem. Hamma ustun bir xil, chunki oddiy login shell'da hech narsa almashmagan. `Groups:` maydonida raqamlar turadi, nomlar yo'q: yana bir marta, kernel nomni bilmaydi.

Endi setuid-ga o'xshash holat. `python3` bilan real UID 30033, effective va saved UID 0 qilib qo'ydik (bu setuid-root dasturning exec'dan keyingi holati):

```bash
python3 -c "import os; os.setresgid(30033,30033,0); os.setresuid(30033,0,0); print(open('/proc/self/status').read().split('Uid:')[1].split('\n')[0])"
```

```text
	30033	0	0	0
```

Filesystem UID effective UID bilan birga 0 ga o'tdi (to'rtinchi ustun), shuning uchun bu jarayon `/etc/shadow` ni ochadi, real UID esa hali ham 30033. Modelda xuddi shu o'tishlarni va huquqni tashlab-qaytarib olishni ko'ramiz:

```os run
type Cred = { ruid: number; euid: number; suid: number; fsuid: number };
const show = (nom: string, c: Cred) => console.log(nom.padEnd(34), `real=${c.ruid} eff=${c.euid} saved=${c.suid} fs=${c.fsuid}`);
// setuid-root fayl 30033 tomonidan ishga tushirildi: exec effective va saved UID ni fayl egasiga o'rnatadi
let c: Cred = { ruid: 30033, euid: 30033, suid: 30033, fsuid: 30033 };
show("login shell", c);
c = { ruid: 30033, euid: 0, suid: 0, fsuid: 0 };
show("exec(setuid-root dastur)", c);
// seteuid(real): effective faqat real yoki saved qiymatga o'tishi mumkin; fsuid effective'ga ergashadi
const seteuid = (c: Cred, v: number): Cred => {
  if (![c.ruid, c.euid, c.suid].includes(v)) throw new Error("EPERM");
  return { ...c, euid: v, fsuid: v };
};
c = seteuid(c, c.ruid);
show("seteuid(real): huquq tashlandi", c);
c = seteuid(c, c.suid);
show("seteuid(saved): qaytarib olindi", c);
// butunlay tashlash: setresuid(real, real, real) - saved ham o'chadi, qaytib bo'lmaydi
c = { ruid: 30033, euid: 30033, suid: 30033, fsuid: 30033 };
show("setresuid(r, r, r): to'liq tashlandi", c);
try { seteuid(c, 0); } catch (e) { console.log("seteuid(0):", (e as Error).message); }
```

```text
login shell                        real=30033 eff=30033 saved=30033 fs=30033
exec(setuid-root dastur)           real=30033 eff=0 saved=0 fs=0
seteuid(real): huquq tashlandi     real=30033 eff=30033 saved=0 fs=30033
seteuid(saved): qaytarib olindi    real=30033 eff=0 saved=0 fs=0
setresuid(r, r, r): to'liq tashlandi real=30033 eff=30033 saved=30033 fs=30033
seteuid(0): EPERM
```

Dastur ichki ishlar uchun `euid` ni 30033 ga tushirib ishlaydi, faqat kerakli paytda 0 ga qaytadi. Agar dastur uzoq ishlasa va endi root huquqi kerak bo'lmasa, saved UID'ni ham o'chirish kerak: shundan keyin hech qanday ekspluatatsiya uni qaytarib ololmaydi. Haqiqiy tizimda bu `setresuid(r, r, r)`, modelda esa uchinchi qadam.

### Mashq: id chiqishini tiklash

`idOf` funksiyasini to'ldiring. Starter faqat asosiy guruhni qaytaradi, shuning uchun qo'shimcha guruhlari bor foydalanuvchi uchun testlar yiqiladi.

```os run
const passwd = `root:x:0:0:root:/root:/bin/bash
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
deploy:x:1001:1001::/home/deploy:/bin/bash`;
const group = `root:x:0:
docker:x:996:deploy
deploy:x:1001:
www-data:x:33:deploy`;

type Id = { uid: number; gid: number; groups: number[] };

function idOf(passwd: string, group: string, user: string): Id | null {
  // TODO: passwd'dan uid va gid ni oling, group'dan foydalanuvchi a'zo bo'lgan guruhlarni yig'ing
  const line = passwd.split("\n").find((l) => l.split(":")[0] === user);
  if (!line) return null;
  const f = line.split(":");
  return { uid: Number(f[2]), gid: Number(f[3]), groups: [Number(f[3])] };
}

console.log(idOf(passwd, group, "deploy"));
```

```os test
const P = `# izoh
root:x:0:0:root:/root:/bin/bash
ali:x:2000:100::/home/ali:/bin/bash
vali:x:2001:2001::/home/vali:/bin/sh

alisher:x:2002:2002::/home/alisher:/bin/sh`;
const G = `root:x:0:
users:x:100:vali,ali
dev:x:2500:alisher,ali
ops:x:2400:ali,alisher
vali:x:2001:vali
audit:x:50:`;
check("asosiy guruh `/etc/group` da a'zo yozilmagan bo'lsa ham ro'yxat boshida", () => idOf(P, G, "ali")!.groups[0] === 100);
check("qo'shimcha guruhlar o'sish tartibida va asosiy guruh takrorlanmaydi", () => JSON.stringify(idOf(P, G, "ali")!.groups) === JSON.stringify([100, 2400, 2500]));
check("uid va gid maydonlari raqam", () => { const r = idOf(P, G, "vali")!; return r.uid === 2001 && r.gid === 2001 && typeof r.uid === "number"; });
check("asosiy guruh a'zolar ro'yxatida ham bo'lsa bir marta chiqadi", () => JSON.stringify(idOf(P, G, "vali")!.groups) === JSON.stringify([2001, 100]));
check("nom prefiksi aralashmaydi: ali va alisher alohida", () => JSON.stringify(idOf(P, G, "alisher")!.groups) === JSON.stringify([2002, 2400, 2500]));
check("topilmagan foydalanuvchi uchun null", () => idOf(P, G, "yoq") === null);
```

## Qachon qo'llamaslik kerak

Nom bo'yicha tekshiruv yozmang. Dastur `if (user === "deploy")` kabi mantiq qursa, konteynerda va boshqa mashinada u buziladi, chunki ishonchli faqat raqam. Konfiguratsiya va deploy skriptlarida `chown` ni nom bilan bajarish mumkin, lekin volume'lar va bind-mount'larda raqamlarni solishtirish kerak.

Keng tarqalgan noto'g'ri qarorlar:

- **Hamma servis uchun bitta `nobody`.** Ikki servis bir UID'ni ulashsa, ular bir-birining fayllari va jarayonlariga (signal, `/proc/<pid>` ma'lumotlari) kira oladi. Har servisga alohida UID bering (systemd'da `DynamicUser=yes` buni avtomatik qiladi).
- **Servisni root sifatida ishga tushirib, "kerak bo'lsa tashlaymiz" deyish.** Bu faqat setuid modelidagi kabi ehtiyotkorlik bilan (saved UID'ni o'chirib) ishlaydi. Port 80/443 uchun root shart emas: `CAP_NET_BIND_SERVICE` yetadi (86-dars).
- **`/etc/passwd` ni qo'lda tahrirlash.** Yozuv, home katalog, shadow va guruhlar mos kelmay qolishi mumkin. `useradd`, `usermod` va `vipw` kabi vositalar fayllarni qulflab yozadi.
- **Parol bilan himoyaga ishonish.** Serverlar uchun SSH kalit va `PasswordAuthentication no` (88-dars); shadow xeshi faqat zaxira.
- **UID'ni qayta ishlatish.** O'chirilgan foydalanuvchining UID'ini yangisiga berish, eski fayllarni yangi foydalanuvchiga beradi. Zaxira nusxalari va tarmoq fayl tizimlarida bu ayniqsa xavfli.

## Production'da

Servis qaysi huquq bilan ishlayotganini `ps -o pid,user,group -p <pid>` yoki `/proc/<pid>/status` dagi `Uid:`, `Gid:` va `Groups:` qatorlari bilan tekshiring. `Uid:` ning to'rt ustuni bir xil bo'lmasa, jarayon setuid yoki `setresuid` orqali o'zgargan. Konteynerda xuddi shu fayl host'dagi raqam bilan ko'rinadi: `stat -c '%u %g' fayl` ni konteyner ichida va tashqarisida solishtiring.

`EACCES` chiqsa, ketma-ketlik: jarayonning haqiqiy UID/GID va guruhlari (`/proc/<pid>/status`), fayl egasi va rejimi (`stat`), yo'lning har bir katalogida `x` bitlari (84-dars). Guruh a'zoligi o'zgargan bo'lsa servisni qayta ishga tushiring. `getent passwd <nom>` va `getent group <nom>` NSS'dagi haqiqiy holatni ko'rsatadi, `id <nom>` esa yangi login'da nima bo'lishini. Foydalanuvchilar ro'yxatini tekshirish uchun `awk -F: '$3 >= 1000' /etc/passwd` va interaktiv shell'li hisoblarni qidirish (`grep -v nologin /etc/passwd`) audit uchun foydali.

## Xulosa

- Kernel foydalanuvchini faqat raqam (UID, GID) sifatida biladi; nomlar user space'da NSS orqali `/etc/passwd` va `/etc/group` kabi manbalardan topiladi.
- Jarayonda real, effective, saved set va filesystem UID bor; fayl ruxsati filesystem UID, GID va supplementary group'lar bo'yicha tekshiriladi, ularning qiymatlari `/proc/<pid>/status` da ko'rinadi.
- Saved set-user-ID setuid dasturga huquqni vaqtincha tashlab, keyin qaytarib olish imkonini beradi; kerak bo'lmaganda uni ham o'chirish kerak.
- `/etc/passwd` hammaga ochiq, parol xeshi esa `0640 root:shadow` faylda; yangi Ubuntu'da xesh yescrypt (`$y$`), `!` yoki `*` parol bilan kirishni yopadi.
- Guruh a'zoligi jarayon yaratilganda credential'ga nusxalanadi: `usermod -aG` dan keyin qayta login yoki servisni qayta ishga tushirish kerak.
- Servislarga alohida UID bering va ruxsat muammolarini nom bilan emas, raqam bilan tekshiring.
