---
n: 14
slug: environment
title: "Environment, PATH va shell start fayllari"
summary: "Har jarayon execve orqali \"name=value\" qatorlari massivini (environ) meros qilib oladi: export, NAME=value buyruq va env -i uning chegaralarini belgilaydi. Dars PATH bo'yicha buyruq qidirish qoidalarini (ijro huquqi, katalog, bo'sh yozuv, 126 va 127), login, interactive va non-interactive shell'ning start fayllarini (/etc/profile, ~/.bash_profile, ~/.bashrc, BASH_ENV) real bash 5.2, strace va sinov fayllari bilan ko'rsatadi. Laboratoriyada envp nusxalanishi, start fayllar tanlovi modellanadi va which funksiyasi yoziladi."
duration: 55
sources:
  - id: man-environ
    note: "environ(7): environment \"name=value\" qatorlari massivi, fork'da nusxa olinishi, execve bilan uzatilishi, PATH va bo'sh prefiks (eskirgan qoida), NAME=value command sintaksisi"
  - id: man-execve
    note: "execve(2): envp parametri va E2BIG xatosi (argv va envp jami hajmi chegarasi)"
  - id: bash-manual
    note: "Bash Startup Files (login, interactive va non-interactive shell'lar uchun qaysi fayllar), Command Search and Execution (PATH, hash), export va BASH_ENV"
quiz:
  - q: "`X=1` yozdingiz (export'siz), keyin `bash script.sh` ni ishga tushirdingiz va u `echo \"[$X]\"` chop etdi. Natija?"
    options:
      - "`[1]`: bola bash ota shell'ning hamma o'zgaruvchisini meros qilib oladi"
      - "Xato: `X` bola shell'da e'lon qilinmagan, bash skriptni shu yerda to'xtatadi"
      - "`[]`: export qilinmagan o'zgaruvchi bola jarayonga berilmaydi"
      - "`[$X]`: bola shell qo'shtirnoq ichidagi begona o'zgaruvchini kengaytirmaydi"
    answer: 2
    explain: "Real bash: export'dan oldin `bola ko'radi: X=[]`, `export X` dan keyin `X=[1]`. Bola envp'ning nusxasini oladi, shuning uchun u `X=2` qilsa ham ota shell'da `X=1` qoladi."
  - q: "Nega skriptdagi `export PATH=/opt/tools:$PATH` yoki `cd` buyrug'i uni chaqirgan shell'ning PATH va joriy katalogini o'zgartirmaydi?"
    options:
      - "Skript bola jarayonda ishlaydi: o'zgarishlar uning nusxasida qoladi"
      - "Shell xavfsizlik uchun skriptdagi `PATH` va `cd` ni bajarmay, e'tiborsiz qoldiradi"
      - "`export` va `cd` faqat interaktiv shell'da ta'sir qiladi, skriptda esa o'chirilgan"
      - "O'zgarish ota shell'ga yoziladi, lekin faqat keyingi login'dan keyin kuchga kiradi"
    answer: 0
    explain: "fork environ'ning nusxasini beradi (environ(7)), execve uni yangi dasturga uzatadi. Bola ota jarayon xotirasini o'zgartira olmaydi. `source` esa skriptni yangi jarayonsiz joriy shell'da bajaradi."
  - q: "`PATH=/d1:/d2:/usr/bin hello` buyrug'ida `/d1/hello` ijro huquqisiz fayl, `/d2/hello` ijro etiladigan fayl. Nima ishga tushadi?"
    options:
      - "`/d1/hello`: birinchi topilgan nom olinadi, `Permission denied`, kod 126"
      - "`/d1/hello` skript sifatida `sh` bilan, keyin `/d2/hello` ham ishga tushadi"
      - "`command not found`, kod 127: bash birinchi yaroqsiz faylda qidiruvni to'xtatadi"
      - "`/d2/hello`: ijro etib bo'lmaydigan `/d1/hello` qidiruvda o'tkazib yuboriladi"
    answer: 3
    explain: "Real bash: `/d1:/d2:/usr/bin` bilan `d2 hello` chop etildi. `/d1:/usr/bin` bilan (ijro etiladigan nomzod yo'q) esa `Permission denied` va kod 126 bo'ldi. Shu sababli 127 (topilmadi) bilan 126 (topildi, ishga tushmadi) ni ajrating."
  - q: "Ubuntu'dagi grafik terminal oynasi odatda `bash` ni login qilmasdan interaktiv ochadi. U qaysi faylni o'qiydi?"
    options:
      - "`~/.bash_profile`: har qanday interaktiv bash ishga tushishda avval shuni o'qiydi"
      - "`/etc/bash.bashrc` va `~/.bashrc`: interaktiv, login bo'lmagan shell fayllari"
      - "Hech qaysi faylni: login bo'lmagan shell faqat ota jarayonning envp'sini oladi"
      - "`/etc/profile` va `~/.profile`: grafik terminal oynasi ularni har ochilishda o'qiydi"
    answer: 1
    explain: "Real tajriba: `bash -i -c true` faqat `.bashrc` markerini chop etdi, `bash -l -c true` esa faqat `.bash_profile` markerini. Ubuntu'da `/etc/bash.bashrc` ham o'qiladi (strace'da ko'rindi). Shell login ekanini `shopt login_shell` ko'rsatadi."
  - q: "`~/.profile` ga `PATH` qo'shdingiz, lekin SSH orqali kirgan login shell'da yangi PATH yo'q. `~/.bash_profile` ham mavjud. Sabab?"
    options:
      - "Login bash `~/.profile` ni umuman o'qimaydi: u faqat `sh` uchun mo'ljallangan"
      - "`/etc/environment` `~/.profile` dan keyin o'qilib, `PATH` ni qayta yozib yuboradi"
      - "SSH serveri login shell ochishdan oldin profil fayllaridagi `PATH` ni tozalaydi"
      - "bash `.bash_profile`, `.bash_login`, `.profile` fayllaridan faqat birinchi borini o'qiydi"
    answer: 3
    explain: "Real tajriba: `.bash_profile` o'chirilganda `.bash_login`, ikkalasi ham bo'lmaganda `.profile` o'qildi. Ubuntu'ning /etc/skel/.profile sharhida ham aynan shu yozilgan. Yechim: `.bash_profile` ichida `. ~/.profile` va `. ~/.bashrc` ni chaqiring."
  - q: "`PATH=:/usr/bin` (boshida bo'sh yozuv) xavfli deyiladi. Nega?"
    options:
      - "Bo'sh yozuv joriy katalog demak: u yerdagi soxta `ls` tizimnikidan oldin ishlaydi"
      - "Bo'sh yozuv qidiruvni to'xtatadi: tizim buyruqlari umuman topilmay qoladi"
      - "Bo'sh yozuv `/` katalogini bildiradi: ildizdagi fayllar buyruq bo'lib qoladi"
      - "Bo'sh yozuv `$HOME` ni bildiradi: uy katalogidagi fayllar root huquqi bilan ishlaydi"
    answer: 0
    explain: "environ(7) bo'sh prefiksni joriy katalog deb belgilaydi (eskirgan qoida). Real chiqish: `PATH=:/usr/bin hello` `cwd hello` chop etdi. Odatiy xato: `PATH=$PATH:$NEWDIR` da `PATH` bo'sh bo'lsa ham shunday yozuv hosil bo'ladi."
  - q: "`env -i bash -c 'env | sort'` (stdin `/dev/null`) nima chop etadi?"
    options:
      - "Hech narsa: `env -i` bergan bo'sh environment'ga bash ham hech narsa qo'shmaydi"
      - "`PWD`, `SHLVL` va `_`: bu o'zgaruvchilarni bash'ning o'zi ishga tushganda o'rnatadi"
      - "Ota shell'ning to'liq environment'i: `-i` faqat interaktiv rejimni yoqadi, o'chirmaydi"
      - "`env: -i: command not found` xatosi: bo'sh envp bilan `bash` dasturi topilmaydi"
    answer: 1
    explain: "Real chiqish: `PWD=/tmp/l14`, `SHLVL=1`, `_=/usr/bin/env`. strace'da ham bash'ning o'zi `1 var` bilan ishga tushdi, uning bolalari esa `4 vars` bilan: bash `PWD`, `SHLVL`, `_` ni qo'shgan."
task:
  title: "which: buyruqni PATH bo'yicha topish"
  prompt: |
    `which(tree, PATH, name, cred, cwd)` funksiyasini yozing: shell buyruq nomini PATH bo'yicha qanday qidirishini modellaydi. `tree` yo'l bo'yicha fayl tizimi (`type`, `mode`, `uid`, `gid`), `cred` kim ishga tushirayotgani, `cwd` joriy katalog.

    Qoidalar (real bash 5.2 bilan tekshirilgan):

    1. `name` ichida `/` bo'lsa PATH qidirilmaydi: nom yo'l sifatida (nisbiy bo'lsa `cwd` dan) tekshiriladi va ijro etiladigan bo'lsa `name` o'zi qaytariladi, aks holda `null`.
    2. Aks holda `PATH` ni `:` bo'yicha bo'lib, chapdan o'ngga qidiriladi. Nomzod `katalog + "/" + name`.
    3. Nomzod fayl bo'lishi (katalog emas) va `cred` uchun `x` ruxsati (`os.perm.check`) bo'lishi kerak. Mos kelmagan nomzod o'tkazib yuboriladi va qidiruv davom etadi.
    4. Bo'sh PATH yozuvi (boshida, oxirida yoki `::`) joriy katalog: nomzod `"./" + name` ko'rinishida qaytariladi, fayl `cwd` ichida qidiriladi.
    5. Hech narsa topilmasa `null`.

    Tekshiruv: testlar bu qoidalarni real bash natijalari bilan solishtiradi.
  lang: ts
  starter: |
    type Ent = { type: "dir" | "file"; mode: number; uid: number; gid: number };
    type Cred = { uid: number; gid: number; groups?: number[] };

    // which(): shell buyruq nomini PATH bo'yicha qidiradi. Hozirgi versiya faqat "bu nomli yozuv bormi" ni tekshiradi.
    // TODO: katalogni o'tkazib yuborish, x ruxsatini tekshirish (os.perm.check), bo'sh PATH yozuvi = joriy katalog,
    // "/" bor nomni qidirmaslik.
    function which(tree: Record<string, Ent>, PATH: string, name: string, cred: Cred, cwd: string): string | null {
      for (const dir of PATH.split(":")) {
        const cand = dir + "/" + name;
        if (tree[cand]) return cand;
      }
      return null;
    }

    const tree: Record<string, Ent> = {
      "/usr/bin": { type: "dir", mode: 0o755, uid: 0, gid: 0 },
      "/usr/bin/ls": { type: "file", mode: 0o755, uid: 0, gid: 0 },
      "/opt/tools": { type: "dir", mode: 0o755, uid: 0, gid: 0 },
      "/opt/tools/ls": { type: "file", mode: 0o644, uid: 0, gid: 0 },
    };
    const user = { uid: 1000, gid: 1000 };
    console.log(which(tree, "/opt/tools:/usr/bin", "ls", user, "/home/u"));
  solution: |
    type Ent = { type: "dir" | "file"; mode: number; uid: number; gid: number };
    type Cred = { uid: number; gid: number; groups?: number[] };

    // which(): shell buyruq nomini PATH bo'yicha qidiradi va birinchi ijro etiladigan fayl yo'lini qaytaradi.
    function which(tree: Record<string, Ent>, PATH: string, name: string, cred: Cred, cwd: string): string | null {
      const abs = (p: string) => (p.startsWith("/") ? p : (cwd === "/" ? "" : cwd) + "/" + p.replace(/^\.\//, ""));
      const runnable = (p: string) => {
        const e = tree[abs(p)];
        return !!e && e.type === "file" && os.perm.check(cred, e, "x");
      };
      if (name.includes("/")) return runnable(name) ? name : null;            // yo'l ko'rsatilgan: PATH qidirilmaydi
      for (const dir of PATH.split(":")) {
        const cand = dir === "" ? "./" + name : dir + "/" + name;           // bo'sh yozuv = joriy katalog
        if (runnable(cand)) return cand;
      }
      return null;
    }

    const tree: Record<string, Ent> = {
      "/usr/bin": { type: "dir", mode: 0o755, uid: 0, gid: 0 },
      "/usr/bin/ls": { type: "file", mode: 0o755, uid: 0, gid: 0 },
      "/opt/tools": { type: "dir", mode: 0o755, uid: 0, gid: 0 },
      "/opt/tools/ls": { type: "file", mode: 0o644, uid: 0, gid: 0 },
    };
    const user = { uid: 1000, gid: 1000 };
    console.log(which(tree, "/opt/tools:/usr/bin", "ls", user, "/home/u"));
  solutionNotes: |
    - Bash PATH qidiruvida avval nomda `/` bor-yo'qligini tekshiradi: bo'lsa qidiruv yo'q. Shu sababli `bin/tool` PATH katalogida emas, `cwd` ga nisbatan tekshiriladi.
    - Nomzod "fayl va ijro etiladigan" bo'lishi shart: ijro huquqisiz fayl (`d1/hello`, mod 644) va shu nomli katalog (`d3/hello`) o'tkazib yuboriladi, qidiruv keyingi PATH yozuviga o'tadi. Real bash'da ham shunday (`d2 hello`).
    - `os.perm.check(cred, entry, "x")` egasi, guruh va boshqalar bitlarini `cred` bo'yicha tanlaydi: `0o750` root fayli oddiy foydalanuvchiga ko'rinmaydi, rootga esa ko'rinadi.
    - Bo'sh yozuv `"./" + name` ga aylanadi (real `command -v` ham `./hello` chop etdi). Nisbiy yo'lni `cwd` bilan mutlaq qilish uchun `abs` yordamchisi ishlatiladi.
    - Real bash'ning qo'shimcha qoidasi: ijro etiladigan nomzod umuman yo'q bo'lsa birinchi ijro etilmaydigan nomzodni ishlatib ko'radi va `Permission denied` (126) beradi. Bu modelda `null` (topilmadi) qaytariladi.
  checklist:
    - "Nomda / bo'lsa PATH qidirilmaydi, nom cwd'ga nisbatan tekshiriladi"
    - "Katalog va ijro huquqisiz fayllar o'tkazib yuboriladi, qidiruv davom etadi"
    - "x ruxsati os.perm.check bilan cred bo'yicha tekshiriladi"
    - "Bo'sh PATH yozuvi joriy katalogni bildiradi va ./nom shaklida qaytariladi"
    - "Topilmasa null qaytariladi"
---

## Muammo

Dasturchi terminalda `node build.js` ishlatadi va hammasi ishlaydi. Uni cron'ga qo'yadi va jadval jimgina yiqiladi: `node: command not found`. Terminalda `node` `~/.bashrc` orqali yuklangan `nvm` tufayli topiladi, cron esa `~/.bashrc` ni o'qimaydi va terminaldagi PATH'ni olmaydi: POSIX crontab(1p) bo'yicha cron `HOME`, `LOGNAME`, `PATH` va `SHELL` dan iborat o'z default environment'ini beradi. Boshqa holat: CI'da test o'tadi, production'da `DATABASE_URL` yo'q bo'lgani uchun yiqiladi. Uchinchisi: PATH'ga `PATH=$PATH:$TOOLS` qo'shildi, `TOOLS` bo'sh edi va PATH oxirida bo'sh yozuv, ya'ni joriy katalog paydo bo'ldi.

Uchalasi bir sababdan: jarayon qaysi o'zgaruvchilarni ko'rishi uning ota-onasi nima berganiga va shell qaysi fayllarni o'qiganiga bog'liq. Bu dars environment'ning jarayondan jarayonga qanday o'tishini, PATH bo'yicha qidirish aniq qoidalarini va shell'ning qaysi start fayllarni qaysi rejimda o'qishini o'rgatadi, shunda "menda ishlayapti" xatolarini bashorat qilish mumkin.

## Asosiy g'oya

### Environment: jarayonga uzatiladigan "name=value" massivi

Linux qo'llanmasi (environ(7)) environment'ni "name=value" qatorlari massivi deb ta'riflaydi. `execve` uni yangi dasturga uzatadi, `fork` esa bolaga uning **nusxasini** beradi. Dasturda u uchinchi argument `envp` yoki `environ` o'zgaruvchisi. Shell'dagi o'zgaruvchi esa avtomatik environment'ga tushmaydi: uni `export` qilish yoki buyruq oldiga `NAME=value` yozish kerak. `env -i` esa hammasini tashlaydi. Real chiqish (bash 5.2.21, skript `14a.sh`; `child.sh` ning mazmuni: `echo "bola ko'radi: X=[$X]"` va `X=2`):

```bash
cd /tmp/l14
printf 'echo "bola ko'"'"'radi: X=[$X]"\nX=2\n' > child.sh
X=1
bash child.sh
export X
bash child.sh
echo "ota: X=$X"
Y=vaqtincha bash -c 'echo "bola: Y=$Y"'
echo "keyin: Y=[$Y]"
env -i A=1 B='x y' cat /proc/self/environ | tr '\0' '\n'
env -i bash -c 'env | sort' </dev/null
```

```text
bola ko'radi: X=[]
bola ko'radi: X=[1]
ota: X=1
bola: Y=vaqtincha
keyin: Y=[]
A=1
B=x y
PWD=/tmp/l14
SHLVL=1
_=/usr/bin/env
```

Birinchi `bash child.sh` `X` ni ko'rmadi (export yo'q), `export X` dan keyin esa ko'rdi. Bola `X=2` qildi, lekin ota shell'da `X=1` qoldi, chunki bola nusxa bilan ishlaydi. `Y=vaqtincha buyruq` faqat shu buyruq uchun envp'ga qo'shadi. `/proc/self/environ` jarayon envp'ini NUL bilan ajratilgan holda ko'rsatadi (`tr` uni qatorga aylantirdi): `env -i A=1 B='x y'` bilan faqat `A` va `B` qoldi. Oxirgi buyruq `env -i` dan keyingi bash'da ham `PWD`, `SHLVL` va `_` borligini ko'rsatadi: bash ularni o'zi o'rnatadi.

Birinchi laboratoriya shu qoidani modellaydi (`export` bayrog'i, envp qurilishi, nusxa). Muhim ogohlantirish: `/proc/PID/environ` bu mashinada `-r--------` huquqi bilan (egasi o'qiy oladi), ya'ni bir foydalanuvchining jarayonlari bir-birining environment'ini o'qiy oladi. Shu sababli parollarni environment'da saqlash xavfsiz sir saqlash emas.

### PATH: buyruq nomidan faylga

Nomi `/` ni o'z ichiga olmagan buyruq uchun bash avval o'zining hash jadvalini, so'ng `PATH` dagi kataloglarni chapdan o'ngga tekshiradi. environ(7): ijro huquqi bor fayl topilguncha prefiks, `/` va nom birlashtirib tekshiriladi. Real natijalar (skript `14b.sh`; `d1/hello` mod 644, `d2/hello` mod 755, `d3/hello` katalog, joriy katalogda ham ijro etiladigan `hello` bor):

```bash
cd /tmp/l14
PATH=/tmp/l14/d1:/tmp/l14/d2:/usr/bin hello
PATH=/tmp/l14/d3:/tmp/l14/d2:/usr/bin hello
PATH=:/usr/bin hello
PATH=/tmp/l14/d1:/usr/bin hello
echo "kod=$?"
PATH=/usr/bin hello
echo "kod=$?"
PATH=/tmp/l14/d1:/tmp/l14/d2:/usr/bin type -a hello
PATH=:/usr/bin command -v hello
```

```text
d2 hello
d2 hello
cwd hello
14b.sh: line 5: /tmp/l14/d1/hello: Permission denied
kod=126
14b.sh: line 7: hello: command not found
kod=127
hello is /tmp/l14/d2/hello
./hello
```

Birinchi ikki natija: ijro huquqisiz fayl (`d1`) va shu nomli katalog (`d3`) o'tkazib yuborildi, `d2/hello` ishladi. Uchinchisi: bo'sh PATH yozuvi joriy katalogni bildiradi (`cwd hello`). To'rtinchisi: ijro etiladigan nomzod yo'q, shuning uchun bash topilgan birinchi nomzodni sinab ko'rdi va **126** oldi, `PATH=/usr/bin` da esa hech narsa topilmadi va **127**. `type -a` barcha mos nomzodlarni, `command -v` esa nima ishga tushishini ko'rsatadi.

Bu qidiruvning yadrodagi izi `strace` da ko'rinadi. `env` dasturi `execvp` bilan o'zi PATH bo'yicha qidiradi va har nomzod uchun alohida `execve` chaqiradi. Bash esa nomzodni oldin tekshirib, bitta `execve` qiladi (skript `14d.sh`, ko'rsatilgan qatorlar `env` ning o'z qatori olib tashlangan):

```bash
cd /tmp/l14
strace -f -e trace=execve -o st.txt env -i PATH=/tmp/l14/d1:/tmp/l14/d2:/usr/bin bash -c 'hello; /bin/true' </dev/null
grep -F 'execve(' st.txt | grep -v '"env"' | sed 's/^[0-9]* //; s/0x[0-9a-f]* //'
```

```text
d2 hello
 execve("/tmp/l14/d1/bash", ["bash", "-c", "hello; /bin/true"], /* 1 var */) = -1 ENOENT (No such file or directory)
 execve("/tmp/l14/d2/bash", ["bash", "-c", "hello; /bin/true"], /* 1 var */) = -1 ENOENT (No such file or directory)
 execve("/usr/bin/bash", ["bash", "-c", "hello; /bin/true"], /* 1 var */) = 0
 execve("/tmp/l14/d2/hello", ["hello"], /* 4 vars */) = 0
 execve("/bin/true", ["/bin/true"], /* 4 vars */) = 0
```

Uch qator `bash` qidiruvi: ikki `ENOENT` va `/usr/bin/bash` da muvaffaqiyat. `hello` esa `d2` da topilib, bitta `execve`: argv[0] `hello` qoldi, yo'l esa to'liq. Envp son bo'yicha ko'rinadi: bash `1 var` (faqat `PATH`) bilan ishga tushdi, uning bolalari `4 vars` oldi: bash `PWD`, `SHLVL` va `_` ni qo'shgan.

## Chuqurroq: login, interactive va start fayllar

### Qaysi shell qaysi faylni o'qiydi

Bash qo'llanmasi (Bash Startup Files) uch rejimni ajratadi: **login** shell (`bash -l`, yoki argv[0] `-` bilan boshlansa: kirishda `login`/`sshd` shunday ishga tushiradi), **interaktiv** (`-i`, buyruqlarni terminaldan o'qiydi) va **non-interactive** (skript yoki `bash -c`). Sinov uchun uy katalogida har bir fayl o'z nomini chop etadigan markerlar yaratildi (skript `14c.sh`, `HOME=/tmp/l14h`, har buyruq `env -i` va `</dev/null` bilan):

```text
$ bash -c true
$ bash -l -c true
  o'qildi: .bash_profile
$ bash -i -c true
  o'qildi: .bashrc
$ BASH_ENV=... bash -c true
  o'qildi: benv.sh
$ bash -l -c true (.bash_profile yo'q)
  o'qildi: .bash_login
$ bash -l -c true (.bash_login ham yo'q)
  o'qildi: .profile
$ sh -l -c true
  o'qildi: .profile
$ bash -l -i -c true (.bash_profile .bashrc'ni chaqiradi)
  o'qildi: .bash_profile
  o'qildi: .bashrc
```

Xulosalar: oddiy `bash -c` hech narsa o'qimaydi (faqat `BASH_ENV` ko'rsatilgan bo'lsa shuni). Login shell `~/.bash_profile`, `~/.bash_login`, `~/.profile` dan **faqat birinchi mavjudini** o'qiydi. Interaktiv, login bo'lmagan shell `~/.bashrc` ni o'qiydi. Login va interaktiv bo'lsa ham `~/.bashrc` o'z-o'zidan o'qilmaydi: `.bash_profile` uni chaqirishi kerak. Ubuntu'ning `/etc/skel/.profile` shablonida shu haqda sharh bor: fayl `~/.bash_profile` yoki `~/.bash_login` mavjud bo'lsa o'qilmaydi. `sh` (Ubuntu'da dash) login bo'lsa `/etc/profile` va `~/.profile` ni o'qiydi, interaktiv bo'lsa `ENV` o'zgaruvchisidagi faylni.

Tizim fayllari ham bor. Ubuntu'da `strace` ko'rsatdi: login bash `/etc/profile` va `/etc/profile.d/*.sh` ni o'qiydi, interaktiv bash `/etc/bash.bashrc` ni (bu fayl Debian/Ubuntu bash'iga xos), login va interaktiv ikkalasi bo'lsa `/etc/profile` o'zi `/etc/bash.bashrc` ni chaqiradi. environ(7) yana bir manbani aytadi: kirishda `pam_env` `/etc/environment` ni qayta ishlaydi (pam ishlatiladigan tizimlarda bu login vaqtida, shell'dan oldin bajariladi).

Bu darsni tayyorlashda kutilmagan holat uchradi: shu tajribada stdin socket bo'lganda `bash -c true` ham `~/.bashrc` ni o'qidi, `</dev/null` bilan esa o'qimadi. Bash qo'llanmasiga ko'ra, standart kirishi tarmoq ulanishi (masalan `sshd` yoki `rshd`) bo'lsa, u shu holatni aniqlab `~/.bashrc` ni o'qiydi. Shu sababli SSH orqali `ssh host buyruq` non-interactive bo'lsa ham `.bashrc` ishlashi mumkin. Cron esa bunday emas: u buyruqni o'z default environment'i bilan ishga tushiradi (POSIX crontab(1p): `HOME`, `LOGNAME`, `PATH`, `SHELL` ni cron o'zi belgilaydi va ularga terminaldagi qiymatlar ta'sir qilmaydi), shuning uchun `.bashrc` va nvm orqali qo'shilgan PATH unga yetib bormaydi.

### Qayerga nima yozish

Qoida: **environment o'zgaruvchilari** (PATH, EDITOR, LANG) login fayliga (`~/.profile`), **interaktiv qulayliklar** (alias, prompt, completion) `~/.bashrc` ga. `~/.profile` bash'dan boshqa shell'lar ham o'qiydi, shuning uchun POSIX sintaksisida yozing. Ubuntu shablonida `.profile` `.bashrc` ni chaqiradi, shu sababli mavjud login shell'da ikkalasi ham ishlaydi, lekin faqat `~/.bash_profile` yaratsangiz shablon zanjiri uziladi. Skriptlar va cron uchun esa environment'ni o'zingiz aniq beringiz: skript boshida `export PATH=...` yoki cron yozuvida `PATH=` qatori.

Hajm chegarasi: `execve(2)` bo'yicha envp va argv jami hajmi cheklangan va oshsa `E2BIG` xatosi chiqadi (10-darsda o'lchangan `ARG_MAX` = 2097152 bu mashinada). Juda katta environment bu zaxirani yeydi.

## Misol: environment, start fayllar va which modelda

Birinchi laboratoriya environment nusxalanishini ko'rsatadi: `Shell` sinfi o'zgaruvchi va `exported` bayrog'ini saqlaydi, `envp()` esa `execve` ga ketadigan massivni quradi (yuqoridagi real tajriba bilan bir xil natijalar: export'dan oldin `X` yo'q, keyin bor, `Y=...` faqat shu buyruq uchun, `env -i` faqat berilganlar). Bola envp'ni o'zgartirsa, ota o'zgarmaydi. Model chegarasi: `bash` o'zi qo'shadigan `PWD`, `SHLVL`, `_` hisobga olinmagan:

```os run
// Shell o'zgaruvchilari: nom -> qiymat va exported bayrog'i. Bola jarayonga faqat envp o'tadi.
type Var = { value: string; exported: boolean };
class Shell {
  vars = new Map<string, Var>();
  set(k: string, v: string) { this.vars.set(k, { value: v, exported: this.vars.get(k)?.exported ?? false }); }
  export(k: string) { const v = this.vars.get(k); if (v) v.exported = true; }
  // execve ga beriladigan envp: exported o'zgaruvchilar + buyruq oldidagi NAME=value; env -i hammasini tashlaydi
  envp(temp: Record<string, string> = {}, clear = false): Record<string, string> {
    const e: Record<string, string> = {};
    if (!clear) for (const [k, v] of this.vars) if (v.exported) e[k] = v.value;
    return { ...e, ...temp };
  }
}
const sh = new Shell();
sh.set("HOME", "/root"); sh.export("HOME");
sh.set("PATH", "/usr/bin"); sh.export("PATH");
sh.set("X", "1");                                    // X=1  (export qilinmagan)

const rows: { buyruq: string; "bola ko'radigan envp": string }[] = [];
const see = (buyruq: string, e: Record<string, string>) =>
  rows.push({ buyruq, "bola ko'radigan envp": Object.entries(e).map(([k, v]) => `${k}=${v}`).join(" ") });
see("bash -c '...'  (X faqat shell o'zgaruvchisi)", sh.envp());
sh.export("X");
see("export X; bash -c '...'", sh.envp());
see("Y=vaqtincha bash -c '...'", sh.envp({ Y: "vaqtincha" }));
see("env -i A=1 bash -c '...'", sh.envp({ A: "1" }, true));
os.table(rows);

// Bola envp ning NUSXASINI oladi: uni o'zgartirish ota shell'ga ta'sir qilmaydi.
const childEnv = sh.envp();
childEnv.X = "2";
console.log(`bola X=${childEnv.X}, ota X=${sh.vars.get("X")!.value}`);
console.log("keyin Y ota shell'da:", sh.vars.has("Y") ? "bor" : "yo'q");
```

```text
 buyruq                                       | bola ko'radigan envp
----------------------------------------------+------------------------------------------
 bash -c '...'  (X faqat shell o'zgaruvchisi) | HOME=/root PATH=/usr/bin
 export X; bash -c '...'                      | HOME=/root PATH=/usr/bin X=1
 Y=vaqtincha bash -c '...'                    | HOME=/root PATH=/usr/bin X=1 Y=vaqtincha
 env -i A=1 bash -c '...'                     | A=1
bola X=2, ota X=1
keyin Y ota shell'da: yo'q
```

Ikkinchi laboratoriya start fayllar tanlovini sakkiz holatda modellaydi. Foydalanuvchi fayllari bo'yicha natijalar yuqoridagi markerli tajriba bilan mos (jadvalda tizim fayllari `/etc/...` ham ko'rsatilgan: ular bu mashinada `strace` bilan ko'rilgan Ubuntu xususiyati). Qoida: login bash `/etc/profile` va birinchi mavjud profil faylini o'qiydi, interaktiv login bo'lmagan bash `/etc/bash.bashrc` va `~/.bashrc` ni, non-interactive bash faqat `BASH_ENV` ni:

```os run
// Shell qaysi fayllarni o'qiydi? (Ubuntu/Debian: /etc/bash.bashrc ham bor)
interface Start {
  shell: "bash" | "sh"; login: boolean; interactive: boolean;
  have: string[];                       // foydalanuvchi uy katalogidagi mavjud fayllar
  BASH_ENV?: string; ENV?: string; profileSourcesBashrc?: boolean;
}
function startFiles(o: Start): string[] {
  const out: string[] = [], has = (f: string) => o.have.includes(f);
  if (o.shell === "bash") {
    if (o.login) {
      out.push("/etc/profile");
      if (o.interactive) out.push("/etc/bash.bashrc");                         // Debian /etc/profile ni shunday sozlagan
      const first = ["~/.bash_profile", "~/.bash_login", "~/.profile"].find(has);   // faqat BIRINCHISI
      if (first) out.push(first);
      if (first === "~/.bash_profile" && o.interactive && o.profileSourcesBashrc && has("~/.bashrc")) out.push("~/.bashrc");
    } else if (o.interactive) {
      out.push("/etc/bash.bashrc");
      if (has("~/.bashrc")) out.push("~/.bashrc");
    } else if (o.BASH_ENV) out.push(o.BASH_ENV);
  } else {
    if (o.login) { out.push("/etc/profile"); if (has("~/.profile")) out.push("~/.profile"); }
    if (o.interactive && o.ENV) out.push(o.ENV);
  }
  return out;
}
const all = ["~/.bash_profile", "~/.bash_login", "~/.profile", "~/.bashrc"];
const cases: [string, Start][] = [
  ["bash -c", { shell: "bash", login: false, interactive: false, have: all }],
  ["bash -l -c", { shell: "bash", login: true, interactive: false, have: all }],
  ["bash -i -c", { shell: "bash", login: false, interactive: true, have: all }],
  ["BASH_ENV, bash -c", { shell: "bash", login: false, interactive: false, have: all, BASH_ENV: "benv.sh" }],
  ["bash -l (.bash_profile yo'q)", { shell: "bash", login: true, interactive: false, have: all.slice(1) }],
  ["bash -l (faqat .profile)", { shell: "bash", login: true, interactive: false, have: ["~/.profile", "~/.bashrc"] }],
  ["sh -l -c", { shell: "sh", login: true, interactive: false, have: all }],
  ["bash -l -i (profile .bashrc'ni chaqiradi)", { shell: "bash", login: true, interactive: true, have: all, profileSourcesBashrc: true }],
];
os.table(cases.map(([nom, o]) => ({ ishga_tushirish: nom, "o'qiladigan fayllar": startFiles(o).join(" ") || "(hech narsa)" })));
```

```text
 ishga_tushirish                           | o'qiladigan fayllar
-------------------------------------------+---------------------------------------------------------
 bash -c                                   | (hech narsa)
 bash -l -c                                | /etc/profile ~/.bash_profile
 bash -i -c                                | /etc/bash.bashrc ~/.bashrc
 BASH_ENV, bash -c                         | benv.sh
 bash -l (.bash_profile yo'q)              | /etc/profile ~/.bash_login
 bash -l (faqat .profile)                  | /etc/profile ~/.profile
 sh -l -c                                  | /etc/profile ~/.profile
 bash -l -i (profile .bashrc'ni chaqiradi) | /etc/profile /etc/bash.bashrc ~/.bash_profile ~/.bashrc
```

Jadvalning ikkinchi va oxirgi qatorlari asosiy xatoni ko'rsatadi: faqat `-l` bilan `~/.bashrc` o'qilmaydi, `-i` qo'shilganda ham profil uni chaqirmasa o'qilmaydi. Model chegarasi: faqat birinchi mavjud profil fayli, `/etc/profile.d` ichidagi fayllar ko'rsatilmagan va `ssh` holati (stdin socket) modellanmagan.

### Mashq: which

Starter shu nomli yozuv bormi-yo'qligini tekshirib birinchisini qaytaradi. Shuning uchun ijro huquqisiz fayl va katalogni tanlab yuboradi, bo'sh PATH yozuvini bilmaydi, nomda `/` bo'lsa ham PATH bo'yicha qidiradi. Bash qoidalariga moslang:

```os run
type Ent = { type: "dir" | "file"; mode: number; uid: number; gid: number };
type Cred = { uid: number; gid: number; groups?: number[] };

// which(): shell buyruq nomini PATH bo'yicha qidiradi. Hozirgi versiya faqat "bu nomli yozuv bormi" ni tekshiradi.
// TODO: katalogni o'tkazib yuborish, x ruxsatini tekshirish (os.perm.check), bo'sh PATH yozuvi = joriy katalog,
// "/" bor nomni qidirmaslik.
function which(tree: Record<string, Ent>, PATH: string, name: string, cred: Cred, cwd: string): string | null {
  for (const dir of PATH.split(":")) {
    const cand = dir + "/" + name;
    if (tree[cand]) return cand;
  }
  return null;
}

const tree: Record<string, Ent> = {
  "/usr/bin": { type: "dir", mode: 0o755, uid: 0, gid: 0 },
  "/usr/bin/ls": { type: "file", mode: 0o755, uid: 0, gid: 0 },
  "/opt/tools": { type: "dir", mode: 0o755, uid: 0, gid: 0 },
  "/opt/tools/ls": { type: "file", mode: 0o644, uid: 0, gid: 0 },
};
const user = { uid: 1000, gid: 1000 };
console.log(which(tree, "/opt/tools:/usr/bin", "ls", user, "/home/u"));
```

```os test
const D = (mode = 0o755): Ent => ({ type: "dir", mode, uid: 0, gid: 0 });
const Fl = (mode: number): Ent => ({ type: "file", mode, uid: 0, gid: 0 });
const W: Record<string, Ent> = {
  "/usr/bin": D(), "/usr/bin/ls": Fl(0o755), "/usr/bin/cmd": Fl(0o755),
  "/opt/d1": D(), "/opt/d1/hello": Fl(0o644),
  "/opt/d2": D(), "/opt/d2/hello": Fl(0o755),
  "/opt/d3": D(), "/opt/d3/hello": D(),
  "/priv": D(), "/priv/cmd": Fl(0o750),
  "/home/u": D(), "/home/u/hello": Fl(0o755), "/home/u/bin": D(), "/home/u/bin/tool": Fl(0o755),
};
const u = { uid: 1000, gid: 1000 }, root = { uid: 0, gid: 0 };
check("ijro huquqisiz fayl o'tkazib yuboriladi, keyingisi topiladi", () => which(W, "/opt/d1:/opt/d2", "hello", u, "/home/u") === "/opt/d2/hello");
check("shu nomli katalog o'tkazib yuboriladi", () => which(W, "/opt/d3:/opt/d2", "hello", u, "/home/u") === "/opt/d2/hello");
check("birinchi mos nomzod yutadi; topilmasa null", () => which(W, "/opt/d2:/home/u", "hello", u, "/") === "/opt/d2/hello" && which(W, "/usr/bin", "hello", u, "/home/u") === null);
check("bo'sh PATH yozuvi joriy katalog: ./hello (boshida va oxirida)", () => which(W, ":/usr/bin", "hello", u, "/home/u") === "./hello" && which(W, "/usr/bin:", "hello", u, "/home/u") === "./hello" && which(W, ":/usr/bin", "hello", u, "/") === null);
check("nomda / bo'lsa PATH qidirilmaydi, cwd ga nisbatan tekshiriladi", () => which(W, "/usr/bin", "bin/tool", u, "/home/u") === "bin/tool" && which(W, "/usr/bin", "bin/tool", u, "/") === null && which(W, "/opt/d2", "/usr/bin/ls", u, "/") === "/usr/bin/ls");
check("x ruxsati cred bo'yicha: u uchun /usr/bin/cmd, root uchun /priv/cmd", () => which(W, "/priv:/usr/bin", "cmd", u, "/") === "/usr/bin/cmd" && which(W, "/priv:/usr/bin", "cmd", root, "/") === "/priv/cmd");
```

Testlar `d1` (mod 644), `d3` (katalog), bo'sh yozuv va ruxsat holatlarini tekshiradi. Oxirgisida `0o750` fayl oddiy foydalanuvchi uchun ijro etilmaydi (boshqalar uchun bit yo'q), root uchun etiladi.

## Qachon qo'llamaslik kerak

- **Maxfiy ma'lumotlarni environment'da uzoq saqlamang.** Hamma bola jarayon ularni meros qiladi, `/proc/PID/environ` o'sha foydalanuvchining boshqa jarayonlariga ochiq, crash dump va debug chiqishlarda ham chiqib ketadi. Maxfiy fayl (ruxsat 0600), secret manager yoki stdin orqali bering.
- **`PATH` ga joriy katalogni (`.` yoki bo'sh yozuv) qo'shmang.** Boshqa birovning katalogida `ls` nomli fayl sizning huquqingizda ishlashi mumkin. Joriy katalogdagi fayl uchun `./nom` deb yozing.
- **Skriptning ishlashi uchun `~/.bashrc` ga tayanmang.** U faqat interaktiv shell uchun (va ba'zi SSH holatlarida). Skript PATH va kerakli o'zgaruvchilarni o'zi o'rnatsin yoki kutilayotgan environment'ni hujjatlashtirsin.
- **`.bashrc` ga og'ir komandalar (nvm, rbenv yuklash) qo'ymang.** Har yangi terminal sekinlashadi. Kerak bo'lsa lazy-load yoki bir marta bajariladigan login fayliga o'tkazing.
- **Murakkab environment boshqaruvi uchun `export` skriptlari to'planib qolsa** `direnv`, `systemd` `Environment=`/`EnvironmentFile=` yoki konteyner konfiguratsiyasi kabi aniq vositalarni ishlating.

## Production'da

- **Environment'ni tekshirish:** ishlayotgan jarayonda `tr '\0' '\n' < /proc/PID/environ` (egasi yoki root) haqiqatda nima berilganini ko'rsatadi. `env -i` bilan "toza" muhitda sinab ko'ring: CI va cron aynan shunday ishlaydi.
- **cron va systemd:** ikkalasida environment terminaldagidan farq qiladi va `.bashrc` o'qilmaydi. Cron yozuvida buyruqlarga to'liq yo'l (`/usr/bin/node`) yoki skript boshida `export PATH=...`; systemd'da servis fayliga `Environment=` va `EnvironmentFile=`.
- **Katta environment:** argv va envp jami `ARG_MAX` dan oshsa `E2BIG`. Katta ma'lumotni environment'ga emas, fayl yoki stdin orqali bering.
- **Login va interaktiv farqini tekshirish:** `shopt login_shell` (bu mashinada `bash -l` da `on`, oddiyda `off`), `echo $-` ichida `i` bo'lsa interaktiv. Muammoli mashinada start fayllarni `bash -lx -c true` (trace) bilan ko'ring.
- **Hash va PATH o'zgarishi:** bash topilgan yo'llarni eslab qoladi (`hash` jadvali, real chiqishda `hits` va yo'l). Yangi dastur o'rnatgandan keyin eski yo'l ishlatilsa `hash -r`.
- **PATH tartibi xavfsizlik chegarasi:** foydalanuvchi yoza oladigan katalog (`~/bin`, `/tmp`) tizim kataloglaridan oldin turmasin, `sudo` va ildiz skriptlarida PATH ni aniq belgilang.

## Xulosa

- Environment bu "name=value" massivi: `fork` uning nusxasini beradi, `execve` uni yangi dasturga uzatadi. Shell o'zgaruvchisi `export` qilinmaguncha bolaga o'tmaydi, bola o'zgarishi esa otaga qaytmaydi.
- `NAME=value buyruq` faqat shu buyruqqa, `env -i` esa toza envp beradi. Bash o'zi ham `PWD`, `SHLVL` va `_` ni qo'shadi.
- PATH: nomda `/` bo'lsa qidiruv yo'q, aks holda chapdan o'ngga; katalog va ijro huquqisiz fayllar o'tkaziladi; bo'sh yozuv joriy katalog (xavfli); 127 topilmadi, 126 topildi lekin ishga tushmadi.
- Login bash birinchi mavjud `~/.bash_profile`, `~/.bash_login`, `~/.profile` ni; interaktiv login bo'lmagani `~/.bashrc` ni; non-interactive faqat `BASH_ENV` ni o'qiydi. Stdin socket (ssh) bo'lsa `.bashrc` ham o'qilishi mumkin.
- cron, systemd va CI da environment terminaldagidan farq qiladi: skriptlar PATH va o'zgaruvchilarni o'zi aniq belgilasin.
