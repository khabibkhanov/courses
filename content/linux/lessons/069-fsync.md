---
n: 69
slug: fsync
title: "fsync, rename va atomik yozish"
summary: "write() qaytganda ma'lumot hali disk emas, sahifa keshida. Darsda fsync va fdatasync nimani diskka tushirishi, nega katalog uchun alohida fsync kerakligi, rename(2) nega atomik almashtirish bo'lishi va 'vaqtinchalik fayl + fsync + rename + katalog fsync' naqshi ko'riladi. Real Node.js tajribalari (strace, parallel o'quvchi, fsync narxi) FileSystem modelidagi crash-sinov bilan to'ldiriladi, mashqda xavfsiz atomicReplace yoziladi."
duration: 55
sources:
  - id: man-fsync
    note: "fsync(2) va fdatasync(2): metadata, katalog yozuvi, EIO semantikasi"
  - id: man-rename
    note: "rename(2): mavjud nomni atomik almashtirish, EXDEV, RENAME_NOREPLACE va RENAME_EXCHANGE"
  - id: pillai-alice
    note: "Crash-vulnerability tadqiqoti: ilovalar fayl tizimidan kutgan tartib va atomiklik kafolatlari"
quiz:
  - q: "Node.js'da `fs.writeFileSync('/data/state.json', json)` muvaffaqiyatli qaytdi, bir soniyadan keyin server elektrdan uzildi. Fayl mazmuni saqlanganmi?"
    options:
      - "Ha: `writeFileSync` sinxron, u qaytganda ma'lumot diskka yozib bo'lingan bo'ladi"
      - "Kafolat yo'q: ma'lumot page cache'da turibdi, diskka tushirish uchun `fsync` kerak"
      - "Ha: ext4 jurnali `write()` qilingan fayl mazmunini o'chishdan to'liq himoya qiladi"
      - "Kichik fayl saqlangan bo'ladi, chunki bitta blokli yozuv darhol diskka ketadi"
    answer: 1
    explain: "Darsdagi `strace` ko'rsatdi: `writeFileSync` faqat `openat`, `write`, `close` chaqiradi, `fsync` yo'q. Jurnal (68-dars) fayl tizimi tuzilmasini himoya qiladi, ilovaning ma'lumoti sahifa keshida turib, writeback yoki commit'ni kutadi. fsync(2): u ma'lumotni va metadata'ni diskka tushiradi va qurilma tasdiqlaguncha bloklanadi."
  - q: "Quyidagilardan qaysi biri `/etc/app.conf` ni crash'ga chidamli almashtirishning to'g'ri tartibi?"
    options:
      - "`open(conf, O_TRUNC)`, `write(conf)`, `fsync(conf)`, `close`, `fsync(katalog)`"
      - "`write(tmp)`, `close`, `rename(tmp, conf)`, `fsync(conf)`, `fsync(katalog)`"
      - "`write(tmp)`, `rename(tmp, conf)`, `close`, `fsync(katalog)`"
      - "`write(tmp)`, `fsync(tmp)`, `close`, `rename(tmp, conf)`, `fsync(katalog)`"
    answer: 3
    explain: "Tmp fayl avval to'liq diskka tushishi (`fsync`) va faqat undan keyin nomi almashtirilishi kerak, aks holda commit rename'ni ma'lumotdan oldin yozishi va o'chishdan keyin `conf` bo'sh qolishi mumkin. Oxirgi `fsync(katalog)` rename'ning o'zini chidamli qiladi. `O_TRUNC` bilan boshlanadigan tartib faylni joyida qirqadi: o'rtada o'chsa fayl bo'sh qoladi."
  - q: "Nega vaqtinchalik faylni `/tmp` da emas, nishon fayl bilan bir katalogda yaratish tavsiya etiladi?"
    options:
      - "`rename` boshqa fayl tizimiga o'tolmaydi: `EXDEV`, nusxalash esa atomik emas"
      - "`/tmp` da `fsync` ishlamaydi: u yerga yozilgan ma'lumot diskka tushmaydi"
      - "Qisqaroq yo'lda kernel inode'ni tezroq topadi va `rename` tezlashadi"
      - "`rename` manba va nishon bir katalogda bo'lmasa, `EINVAL` xatosi beradi"
    answer: 0
    explain: "rename(2): eski va yangi yo'l bir xil mount qilingan fayl tizimida bo'lishi shart, aks holda `EXDEV`. Tmp fayl boshqa fayl tizimida bo'lsa uni nusxalash kerak, nusxalash esa jarayonda to'xtashi va yarim fayl qoldirishi mumkin: atomiklik yo'qoladi. Bir katalog ham katalog yozuvlari bitta fsync bilan chidamli bo'lishini ta'minlaydi."
  - q: "Naqshda tmp fayl `fsync` qilindi va `rename` bajarildi, lekin katalog uchun `fsync` yo'q. `rename` qaytgandan keyin darhol elektr o'chdi. Eng aniq natija qaysi?"
    options:
      - "Mazmuni aralash bo'ladi: sahifalarning bir qismi yangi, qolgani eski"
      - "`conf` yo'qoladi: eski nom o'chgan, yangisi esa hali yozilmagan bo'ladi"
      - "Yo to'liq eski, yo to'liq yangi: yangisi saqlanishi kafolatlanmagan"
      - "Aniq yangi versiya qoladi: `rename` qaytgani uni diskda saqlaydi"
    answer: 2
    explain: "Atomiklik va chidamlilik boshqa narsalar. Tmp fsync qilingani uchun yangi fayl to'liq, rename esa har doim butun yoki umuman yo'q. Shuning uchun natija eski yoki yangi, aralash emas. Lekin `fsync(katalog)` bo'lmasa, rename kerakli commit'ga hali tushmagan bo'lishi va qayta yuklashdan keyin eski versiya ko'rinishi mumkin. Laboratoriyada C naqshi shuni ko'rsatdi."
  - q: "`fdatasync` o'rniga `fsync` qachon sezilarli farq beradi va nega darsdagi o'lchovda `fdatasync` ustunligi katta va barqaror chiqmadi?"
    options:
      - "Deyarli har doim: `fdatasync` page cache'ni diskka yubormay, tez qaytadi"
      - "O'lcham o'zgarmasa tejaydi; append'da o'lcham metadata'si baribir yoziladi"
      - "O'qishga og'ir yukda: `fdatasync` o'qish, `fsync` esa yozish uchun yaratilgan"
      - "Append'da eng ko'p: `fdatasync` yangi o'lchamni ham yozmay, flush'ni tejaydi"
    answer: 1
    explain: "fsync(2): fdatasync metadata'ni (masalan `mtime`), u keyingi o'qish uchun zarur bo'lmasa, yozmaydi. `st_size` o'zgarishi (ftruncate, append) esa metadata flush'ini talab qiladi. Shuning uchun tejash joyida qayta yozishda ko'proq bo'lishi mumkin. Real o'lchovlarda farq shovqin ichida qoldi: append'da `fdatasync` 10-25% tezroq, joyida yozishda esa ikkinchi ishga tushirishda deyarli teng chiqdi."
  - q: "Ext4 `auto_da_alloc` ni default yoqadi. Bu ilova `fsync` ni tashlab qo'yishi mumkin degani emasmi?"
    options:
      - "Yo'q: bu faqat ext4'da ayrim naqshlarni yumshatadigan evristika, kafolat emas"
      - "Ha: opsiya yoqilgan ext4'da `rename` ham, `write` ham qaytishi bilan diskda bo'ladi"
      - "Qisman: fayl uchun `fsync` kerakmas, faqat katalogni `fsync` qilish qoladi"
      - "Ha: `auto_da_alloc` muvaffaqiyatsiz `fsync` ni o'zi qayta takrorlab beradi"
    answer: 0
    explain: "Yadro hujjati opsiyani 'many broken applications don't use fsync()' bilan tushuntiradi: bu ext3 darajasidagi kafolatni tiklaydigan evristika, ilovaga berilgan vada emas. U `replace-via-rename` va `replace-via-truncate` naqshlarini topib, ma'lumot bloklarini commit'dan oldin yozishga majbur qiladi, faqat ext4'da. Portativ va aniq kafolat uchun `fsync` + `rename` + katalog `fsync` kerak va `fsync` natijasini tekshirish zarur."
task:
  title: "atomicReplace: xavfsiz fayl almashtirish"
  prompt: |
    `atomicReplace(fs, path, data)` funksiyasini yozing: `path` dagi faylni `data` bilan almashtiradi, shunday qilib har qanday o'chish nuqtasida fayl yoki to'liq eski, yoki to'liq yangi mazmunga ega bo'ladi va funksiya qaytgach yangi mazmun chidamli (darhol o'chsa ham saqlanadi).

    `fs` - `os.fs.FileSystem` (jurnal rejimi: `writeback`, ya'ni ma'lumot va metadata orasida tartib kafolati yo'q). Foydalaning: `fs.writeFile(yo'l, data)`, `fs.fsync()`, `fs.rename(eski, yangi)`.

    - Vaqtinchalik fayl nishon bilan bir katalogda: `path + ".tmp"`.
    - Ma'lumot tmp'ga yoziladi, `fsync` qilinadi, keyin `rename(tmp, path)`, keyin yana `fsync` (model katalog `fsync`ini ham shu chaqiruv bilan ifodalaydi).
    - Funksiya qaytgach katalogda `.tmp` fayl qolmasligi kerak.
    - Mavjud bo'lmagan `path` uchun ham ishlaydi.
    - Starter `path` ni faqat joyida yozadi (`fsync` va `rename` yo'q): qaytgach darhol o'chsa yozuv yo'qoladi.
  lang: ts
  starter: |
    function atomicReplace(fs: any, path: string, data: string) {
      // TODO: tmp fayl + fsync + rename + fsync
      fs.writeFile(path, data);
    }

    const fs = new os.fs.FileSystem({ journal: "writeback" });
    fs.mkdir("/etc");
    fs.writeFile("/etc/app.conf", "v1");
    fs.sync();
    atomicReplace(fs, "/etc/app.conf", "v2");
    fs.crash({ afterWrites: 0 });
    console.log("darhol o'chgandan keyin:", JSON.stringify(fs.readFile("/etc/app.conf")));
  solution: |
    function atomicReplace(fs: any, path: string, data: string) {
      const tmp = path + ".tmp";
      fs.writeFile(tmp, data);
      fs.fsync();
      fs.rename(tmp, path);
      fs.fsync();
    }

    const fs = new os.fs.FileSystem({ journal: "writeback" });
    fs.mkdir("/etc");
    fs.writeFile("/etc/app.conf", "v1");
    fs.sync();
    atomicReplace(fs, "/etc/app.conf", "v2");
    fs.crash({ afterWrites: 0 });
    console.log("darhol o'chgandan keyin:", JSON.stringify(fs.readFile("/etc/app.conf")));
  solutionNotes: |
    - Tartib muhim: `fsync(tmp)` rename'dan **oldin**. Aks holda writeback rejimida rename (metadata) jurnalga tushadi, ma'lumot bloki esa yozilmagan qoladi va yangi `conf` nollardan iborat bo'ladi (laboratoriyadagi B naqshi).
    - Oxirgi `fsync` rename'ni chidamli qiladi. Funksiya qaytganda "yangi mazmun" va'dasi shu chaqiruvsiz bajarilmaydi: o'chish rename commit'idan oldin kelsa eski versiya qaytadi.
    - Tmp nom nishon bilan bir katalogda: `rename` bitta fayl tizimi ichida atomik, boshqa mount'ga `EXDEV` beradi. Real kodda tmp nomi jarayon va chaqiruv bo'yicha noyob bo'lishi kerak (`pid` yoki tasodifiy qo'shimcha), aks holda ikki yozuvchi bir-birining faylini buzadi.
    - Modelda `fsync(yo'l)` yo'lga qaramaydi: hamma kutilayotgan yozuvlarni commit qiladi (real ext4 jurnali ham bitta tranzaksiyani commit qiladi). Real tizimda tmp fayl va katalog uchun alohida deskriptor kerak.
  checklist:
    - "Ma'lumot `path + \".tmp\"` ga yoziladi, nishon bilan bir katalogda"
    - "`fsync` tmp yozilgandan keyin, `rename` dan oldin chaqiriladi"
    - "`rename(tmp, path)` nishonni atomik almashtiradi"
    - "Oxirgi `fsync` rename'ni chidamli qiladi (funksiya qaytgach darhol o'chsa ham yangi mazmun saqlanadi)"
    - "Mavjud bo'lmagan `path` uchun ham ishlaydi va `.tmp` qolmaydi"
---

## Muammo

Node.js servisingiz sozlamalarni `state.json` faylida saqlaydi. Har o'zgarishda `fs.writeFileSync('state.json', JSON.stringify(state))` chaqiradi. Kunlardan bir kuni deploy paytida jarayon `SIGKILL` oladi, boshqa safar mashina qayta ishga tushadi, va servis `JSON.parse` xatosi bilan ko'tarilmaydi: fayl bo'sh yoki yarim yozilgan. Boshqa joyda ikkinchi jarayon shu faylni o'qiydi va ba'zan bo'sh matn oladi. Uchinchi holat: loglar to'liq yozilgan edi, kernel panic'dan keyin esa oxirgi 30 soniya yo'q. To'rtinchisi teskarisi: ishonch uchun har `write()` dan keyin `fsync` qo'ydingiz va xizmat 40 marta sekinlashdi.

Bu to'rtta holat ikkita mustaqil savolga bo'linadi. Birinchisi: boshqa jarayon **oraliq holatni** ko'ra oladimi (ko'rinish atomikligi)? Ikkinchisi: crash'dan keyin diskda **nima qoladi** (chidamlilik va tartib)? Darsning maqsadi shu ikkalasini ajratish va ikkalasi uchun ham to'g'ri naqshni yozish.

## Asosiy g'oya

### write() qaytdi, demak yozildi?

Yo'q. `write(2)` ma'lumotni **sahifa keshiga** (page cache) qo'yadi va qaytadi. Diskka yozish keyinroq, kernel xohlaganda (writeback) yoki jurnal commit'ida bo'ladi. Jarayon `SIGKILL` bilan o'lsa, kesh kernel'da qoladi va ma'lumot yo'qolmaydi (faqat jarayon o'z xotirasida buferlagan, hali `write` qilinmagan qismi yo'qoladi). Lekin **kernel yoki elektr** o'lsa, kesh yo'qoladi. Ikki holatni farqlang:

- jarayon crash'i: `write()` qilingan hamma narsa saqlanadi;
- mashina crash'i: faqat diskka tushgani saqlanadi.

Diskka tushirishni `fsync(fd)` talab qiladi. `fsync(2)` ga ko'ra u fayl bilan bog'liq hamma o'zgargan ma'lumotni va metadata'ni (o'lcham, bloklar ro'yxati) diskka yozadi, kerak bo'lsa disk keshini ham flush qiladi va qurilma tugatganini aytguncha **bloklanadi**. `fdatasync(fd)` esa bir xil, faqat keyingi o'qish uchun kerak bo'lmagan metadata'ni (masalan, `mtime`, `atime`) yozmaydi. O'lcham o'zgarishi (append, `ftruncate`) kerakli metadata hisoblanadi va yozilaveradi.

### Katalog yozuvi alohida

Yangi fayl yaratgan yoki `rename` qilgan bo'lsangiz, nom katalogning **ichida** turadi (63-dars: nom katalog yozuvida, inode'da emas). `fsync(2)` aniq aytadi: fayl uchun `fsync` katalogdagi yozuv ham diskka tushganini kafolatlamaydi, buning uchun katalog deskriptoriga alohida `fsync` kerak. Real kodda katalog `open(dir, O_RDONLY)` bilan ochilib, shu deskriptorga `fsync` chaqiriladi (quyidagi `strace` da ko'rinadi).

### rename: atomik almashtirish

`rename(old, new)` (man `rename(2)`): `new` mavjud bo'lsa, u **atomik** almashtiriladi: boshqa jarayon `new` ni so'rasa, hech qachon "yo'q" holatni ko'rmaydi. Natijada o'quvchi yo eski faylni, yo yangisini ochadi, hech qachon yarim yozilgan faylni. Sababi 63-darsdagi ikkala tomon: nom bitta inode'dan boshqasiga **bitta amalda** o'tadi, eski inode esa uni ochib turganlar uchun yashayveradi. Shartlar: eski va yangi yo'l bir fayl tizimida (aks holda `EXDEV`) va nom o'zgarishi bitta katalog operatsiyasi. `renameat2` bayroqlari ham bor: `RENAME_NOREPLACE` (nishon bor bo'lsa xato) va `RENAME_EXCHANGE` (ikki nomni atomik almashtirish).

### Naqsh

Hamma narsa to'rt qadamga jamlanadi:

1. nishon bilan **bir katalogda** vaqtinchalik fayl yaratib, to'liq yozing;
2. tmp'ni `fsync` qiling (ma'lumot diskda);
3. `rename(tmp, nishon)`: atomik almashtirish;
4. katalogni `fsync` qiling (rename chidamli).

```mermaid
flowchart LR
    A["write(tmp)"] --> B["fsync(tmp)"] --> C["rename(tmp, nishon)"] --> D["fsync(katalog)"]
    B -. "o'chish" .-> E["eski versiya (butun)"]
    C -. "o'chish" .-> F["eski yoki yangi (butun)"]
    D --> G["yangi versiya chidamli"]
```

## Chuqurroq: nega aynan shu tartib

### fsync ni tashlab ketish

Tmp'ni `fsync` qilmasdan `rename` qilsak, jurnal (68-dars) rename'ni ma'lumotdan oldin commit qilishi mumkin: katalog yangi inode'ga ko'rsatadi, uning ma'lumot bloklari esa hali diskda yo'q. `writeback` rejimida bu bo'sh yoki nolli fayl. Ext4 default `ordered` rejimida ma'lumot commit'dan oldin yoziladi, lekin **kechiktirilgan allokatsiya** (delalloc) ma'lumot bloklari hali ajratilmagan bo'lishi mumkin va "zero-length" muammosi paydo bo'ladi. Yadro hujjati shu sababli `auto_da_alloc` opsiyasini tushuntiradi: ko'p "buzuq ilovalar" mavjud faylni `fsync`siz almashtiradi (`open("foo.new")/write/close/rename` yoki `open("foo", O_TRUNC)/write/close`). Opsiya yoqilganda (default) ext4 shu ikki naqshni aniqlaydi va yangi ma'lumot bloklari rename commit'idan oldin yozilishiga majbur qiladi. Bu foydali evristika, lekin ilovaga berilgan va'da emas: faqat ext4'da, faqat shu naqshlarda, faqat default rejimda. Pillai va hammualliflarining ALICE tadqiqoti aynan shu muammoga bag'ishlangan: ilova bilmasdan tayanadigan fayl tizimi xususiyatlari (yozuvlar tartibi, atomiklik) turli tizimlarda farq qiladi. Portativ kod uchun `fsync` shart.

### fsync narxi

`fsync` jurnal commit'ini majburan boshlaydi va qurilma keshini flush qiladi: bu yozuvning eng qimmat qismi. Shu sababli ma'lumotlar bazalari yozuvlarni guruhlaydi (bir `fsync` bilan ko'p tranzaksiya), logging kutubxonalari esa `fsync` ni davriy qiladi. Har yozuvga `fsync` qilish ma'lumotni himoya qiladi, lekin o'tkazuvchanlikni keskin tushiradi. Qaysi yozuv chidamli bo'lishi kerakligi biznes qarori.

### fsync xatolari

`fsync` `EIO` (sinxronlashda xato) yoki `ENOSPC` (joy tugadi) qaytarishi mumkin. Man sahifa ta'kidlaydi: `EIO` boshqa deskriptor orqali yozilgan ma'lumotga ham tegishli bo'lishi mumkin va Linux 4.13 dan boshlab write-back xatolari ma'lumotni yozgan har bir deskriptorga xabar qilinadi. Amaliy xulosa: `fsync` xatosini e'tiborsiz qoldirmang, xato qaytsa ma'lumot diskda deb hisoblamang. Xatodan keyin "yana urinib ko'rish" ma'lumotning saqlanganini isbotlamaydi. Node.js'da `fs.fsyncSync` xatoda istisno tashlaydi: uni `try/catch` ichida yutib yubormang.

## Misol: real tajribalar va crash modeli

### Tajriba 1: ko'rinish atomikligi

Birinchi savol: boshqa jarayon oraliq holatni ko'radimi? Yozuvchi jarayon (child) bir xil o'lchamli faylni 20000 marta qayta yozadi (mazmuni `A` yoki `B` harfdan iborat 4096 bayt), asosiy jarayon esa shu vaqt davomida faylni o'qib, natijani tasniflaydi. `naive` yozuvchi `writeFileSync(file, data)` ni to'g'ridan-to'g'ri qiladi, `atomic` esa tmp faylga yozib `renameSync` qiladi.

```ts
// /tmp/l69/race.js
const fs = require("fs");
const { fork } = require("child_process");
const F = "/tmp/l69/race.dat", SIZE = 4096;
if (process.argv[2] === "writer") {
  const mode = process.argv[3];
  for (let i = 0; i < 20000; i++) {
    const data = Buffer.alloc(SIZE, i % 2 ? 66 : 65);
    if (mode === "naive") fs.writeFileSync(F, data);
    else { fs.writeFileSync(F + ".tmp", data); fs.renameSync(F + ".tmp", F); }
  }
  process.exit(0);
}
const mode = process.argv[2];
fs.writeFileSync(F, Buffer.alloc(SIZE, 65));
const w = fork(__filename, ["writer", mode]);
let done = false; w.on("exit", () => (done = true));
const c = { tamam: 0, bosh_yoki_qisqa: 0, aralash: 0, yoq: 0 };
(function loop() {
  for (let i = 0; i < 2000; i++) {
    let b;
    try { b = fs.readFileSync(F); } catch { c.yoq++; continue; }
    if (b.length !== SIZE) c.bosh_yoki_qisqa++;
    else if (b.every((x) => x === b[0])) c.tamam++;
    else c.aralash++;
  }
  if (!done) setImmediate(loop); else console.log(mode.padEnd(8), JSON.stringify(c));
})();
```

```bash
node /tmp/l69/race.js naive
node /tmp/l69/race.js atomic
```

```text
naive    {"tamam":12919,"bosh_yoki_qisqa":967081,"aralash":0,"yoq":0}
atomic   {"tamam":76000,"bosh_yoki_qisqa":0,"aralash":0,"yoq":0}
```

`naive` varianti 980000 o'qishning 967081 tasida bo'sh yoki qisqa fayl ko'rsatdi: `open(O_TRUNC)` faylni nolga qirqadi va `write` shundan keyin keladi, o'quvchi esa ular orasida o'qiydi. `atomic` varianti 76000 ta o'qishda bitta ham noto'g'ri holat bermadi: `rename` nom bitta inode'dan ikkinchisiga o'tadi va fayl hech qachon "yo'q" yoki "yarim" emas. (Sonlar har ishga tushirishda boshqacha, lekin naqsh bir xil: `naive` da deyarli hamma o'qish buzilgan, `atomic` da hech biri.) Bu yerda `fsync` umuman yo'q, ya'ni **ko'rinish atomikligi** faqat `rename` ga bog'liq. Chidamlilik esa keyingi qadam.

### Tajriba 2: strace bilan ikki naqsh

`writeFileSync` va to'liq naqsh yuborgan chaqiruvlar:

```ts
// /tmp/l69/atomic.js
const fs = require("fs");
const path = require("path");
function atomicWrite(file, data) {
  const tmp = file + ".tmp";
  const fd = fs.openSync(tmp, "w");
  fs.writeSync(fd, data);
  fs.fsyncSync(fd);
  fs.closeSync(fd);
  fs.renameSync(tmp, file);
  const dfd = fs.openSync(path.dirname(file), "r");
  fs.fsyncSync(dfd);
  fs.closeSync(dfd);
}
atomicWrite("/tmp/l69/app.conf", "port=8080\n");
```

```bash
strace -f -e trace=openat,write,fsync,fdatasync,rename,close -o /tmp/l69/st2.txt node /tmp/l69/naive.js
grep -A2 'app.conf' /tmp/l69/st2.txt | head -3
strace -f -e trace=openat,write,fsync,fdatasync,rename,close -o /tmp/l69/st.txt node /tmp/l69/atomic.js
grep -A7 'app.conf.tmp' /tmp/l69/st.txt | head -8 | sed 's/^[0-9]* *//'
```

```text
9098  openat(AT_FDCWD, "/tmp/l69/app.conf", O_WRONLY|O_CREAT|O_TRUNC|O_CLOEXEC, 0666) = 20
9098  write(20, "port=9090\n", 10)      = 10
9098  close(20)                         = 0
openat(AT_FDCWD, "/tmp/l69/app.conf.tmp", O_WRONLY|O_CREAT|O_TRUNC|O_CLOEXEC, 0666) = 20
write(20, "port=8080\n", 10)      = 10
fsync(20)                         = 0
close(20)                         = 0
rename("/tmp/l69/app.conf.tmp", "/tmp/l69/app.conf") = 0
openat(AT_FDCWD, "/tmp/l69", O_RDONLY|O_CLOEXEC) = 20
fsync(20)                         = 0
close(20)                         = 0
```

Birinchi uchta qator: `writeFileSync` faqat `openat(... O_TRUNC)`, `write`, `close`. `O_TRUNC` faylni ochilishi bilan qirqadi (shu bois `naive` tajribada bo'sh o'qishlar), `fsync` esa yo'q. Keyingi sakkiz qator to'liq naqsh: tmp `openat` + `write` + `fsync(20)` + `close`, keyin `rename`, keyin **katalogning o'zi** (`/tmp/l69`) `O_RDONLY` bilan ochilib, `fsync(20)` qilinadi va yopiladi. `fsync` ikki marta: bittasi tmp faylga, ikkinchisi katalogga.

### Laboratoriya: har crash nuqtasida natija

Endi chidamlilikni modelda sinaymiz. `FileSystem({ journal: "writeback" })` eng kuchsiz kafolat: ma'lumot va metadata orasida tartib yo'q (`fsync` bo'lmasa portativ kod shunga tayanishi kerak). Eski mazmun `v1`, yangi `v2`. To'rt naqsh uchun har amal chegarasida (ya'ni har qadamdan keyin) va shu qadamning har blok yozuvida o'chish sinaladi va fayl holati tasniflanadi: `eski`, `yangi`, `bo'sh` (nol yoki bo'sh mazmun) yoki `buzilgan` (`fsck`). Oxirgi ustun: oxirgi chaqiruv qaytdi, lekin diskka hech narsa yetmagan (k=0).

```os run
type Op = (fs: any) => void;
const CONF = "/etc/app.conf";
const base = () => {
  const fs = new os.fs.FileSystem({ journal: "writeback" });
  fs.mkdir("/etc");
  fs.writeFile(CONF, "v1");
  fs.sync();
  return fs;
};
const state = (fs: any) => {
  if (fs.fsck().length) return "buzilgan";
  try {
    const got = fs.readFile(CONF);
    return got === "v1" ? "eski" : got === "v2" ? "yangi" : "bo'sh";
  } catch {
    return "yo'q";
  }
};
const patterns: [string, Op[]][] = [
  ["A: O_TRUNC + yozish", [(fs) => fs.writeFile(CONF, ""), (fs) => fs.appendFile(CONF, "v2")]],
  ["B: tmp + rename", [(fs) => fs.writeFile("/etc/.tmp", "v2"), (fs) => fs.rename("/etc/.tmp", CONF)]],
  ["C: tmp + fsync + rename", [(fs) => fs.writeFile("/etc/.tmp", "v2"), (fs) => fs.fsync(), (fs) => fs.rename("/etc/.tmp", CONF)]],
  ["D: C + oxirgi fsync", [(fs) => fs.writeFile("/etc/.tmp", "v2"), (fs) => fs.fsync(), (fs) => fs.rename("/etc/.tmp", CONF), (fs) => fs.fsync()]],
];
const upTo = (ops: Op[], s: number) => { const fs = base(); ops.slice(0, s).forEach((o) => o(fs)); return fs; };
const rows = patterns.map(([name, ops]) => {
  const c: Record<string, number> = { eski: 0, yangi: 0, "bo'sh": 0, buzilgan: 0, "yo'q": 0 };
  for (let s = 0; s <= ops.length; s++) {
    const n = upTo(ops, s).sync().length;
    for (let k = 0; k <= n; k++) { const fs = upTo(ops, s); fs.crash({ afterWrites: k }); c[state(fs)]++; }
  }
  const last = upTo(ops, ops.length); last.crash({ afterWrites: 0 });
  return { naqsh: name, eski: c.eski, yangi: c.yangi, "bo'sh": c["bo'sh"], buzilgan: c.buzilgan, "qaytgach darhol o'chsa": state(last) };
});
os.table(rows);
```

```text
 naqsh                   | eski | yangi | bo'sh | buzilgan | qaytgach darhol o'chsa
-------------------------+------+-------+-------+----------+------------------------
 A: O_TRUNC + yozish     | 11   | 1     | 4     | 0        | eski
 B: tmp + rename         | 22   | 2     | 7     | 0        | eski
 C: tmp + fsync + rename | 22   | 6     | 0     | 0        | eski
 D: C + oxirgi fsync     | 22   | 8     | 0     | 0        | yangi
```

Jadval naqshlarning farqini aniq ko'rsatadi. **A** (joyida qirqib yozish) 4 ta o'chish nuqtasida `bo'sh` fayl beradi: qirqish commit qilindi, yozuv yetib kelmadi. **B** (tmp + rename, `fsync`siz) yana ham yomonroq: 7 ta nuqtada `bo'sh`, chunki rename metadata'si commit qilindi, ma'lumot bloki yo'q. **C** da `bo'sh` ustuni nol: har nuqtada fayl yo to'liq eski, yo to'liq yangi. Lekin "qaytgach darhol o'chsa" ustunida C `eski` beradi: rename qaytdi, ammo kutilayotgan jurnal yozuvi diskka yetmagan va yangi versiya yo'qoldi. **D** da oxirgi `fsync` bu bo'shliqni yopadi: funksiya qaytgandan keyin o'chish ham `yangi` beradi. A ham, B ham qaytgach darhol o'chsa `eski` qaytadi: ilovaga "yozildi" deyilgan bo'lsa ham yozuv yo'qoladi. Modelda `fsync` hamma kutilayotgan yozuvlarni commit qiladi, shuning uchun fayl va katalog `fsync`i farqi bu yerda faqat oxirgi chaqiruvda ko'rinadi (real ext4'da ham bitta jurnal tranzaksiyasi commit qilinadi, lekin man sahifa ikkala deskriptor uchun alohida `fsync` talab qiladi).

### Laboratoriya: rename inode almashtiradi

Nega o'quvchi hech qachon yarim faylni ko'rmaydi? Joyida yozilganda fayl **bitta inode** bo'lib qoladi va o'quvchi shuni o'zgartirilayotganini ko'radi. `rename` esa nomni **boshqa inode**ga ko'chiradi, ochiq deskriptor esa eski inode'da qoladi:

```os run
const fs = new os.fs.FileSystem();
fs.mkdir("/etc");
fs.writeFile("/etc/app.conf", "port=8080");
const reader = fs.open("/etc/app.conf");
console.log("boshida:", "inode", fs.stat("/etc/app.conf").ino, JSON.stringify(reader.read()));
fs.writeFile("/etc/app.conf", "port=9090");
console.log("joyida yozildi:", "inode", fs.stat("/etc/app.conf").ino, "reader:", JSON.stringify(reader.read()));
fs.writeFile("/etc/app.conf.tmp", "port=7070");
fs.rename("/etc/app.conf.tmp", "/etc/app.conf");
console.log("rename'dan keyin:", "inode", fs.stat("/etc/app.conf").ino, "yangi ochilgan:", JSON.stringify(fs.readFile("/etc/app.conf")), "eski reader:", JSON.stringify(reader.read()));
fs.lsl("/etc");
console.log(JSON.stringify(fs.deletedOpen()));
```

```text
boshida: inode 4 "port=8080"
joyida yozildi: inode 4 reader: "port=9090"
rename'dan keyin: inode 5 yangi ochilgan: "port=7070" eski reader: "port=9090"
 inode | perms      | links | uid | gid | size | name
-------+------------+-------+-----+-----+------+----------
 5     | -rw-r--r-- | 1     | 0   | 0   | 9    | app.conf
[{"fd":3,"path":"/etc/app.conf (deleted)","ino":4,"size":9,"blocks":1}]
```

`reader` boshida `inode 4` ni ochgan. `writeFile` shu inode'ni joyida o'zgartiradi (`inode 4`, `reader` yangi `port=9090` ni ko'radi: o'quvchi o'zgarishlarni oraliq holatda ham ko'rishi mumkin). `rename` esa `app.conf` nomini yangi inode 5 ga ko'chiradi: katalogda `app.conf` endi `inode 5`, yangi ochilgan o'quvchi `port=7070` ni oladi, eski `reader` esa 4-inode'da qolib, `port=9090` ni ko'rishda davom etadi. `deletedOpen` (lsof `+L1` ning modeli) eski inode'ni "o'chirilgan, lekin ochiq" deb ko'rsatadi: reader yopilguncha u va uning bloklari saqlanadi (75-darsda shu mavzuga qaytamiz).

### fsync narxi: real o'lchov

Har `write` dan keyin `fsync` qilishning narxi `bench.js` bilan o'lchandi (300 ta 4 KiB yozuv, bu mashinaning virtio diskida; bir xil dastur ketma-ket ikki marta ishga tushirildi):

```bash
node /tmp/l69/bench.js; echo; node /tmp/l69/bench.js
```

```text
append, sync yo'q               0.7 ms       2 us/yozuv
append + fsync                 29.0 ms      97 us/yozuv
append + fdatasync             26.2 ms      87 us/yozuv
overwrite, sync yo'q            0.2 ms       1 us/yozuv
overwrite + fsync              13.1 ms      44 us/yozuv
overwrite + fdatasync          11.3 ms      38 us/yozuv

append, sync yo'q               0.7 ms       2 us/yozuv
append + fsync                 37.9 ms     126 us/yozuv
append + fdatasync             28.5 ms      95 us/yozuv
overwrite, sync yo'q            0.2 ms       1 us/yozuv
overwrite + fsync              13.0 ms      43 us/yozuv
overwrite + fdatasync          12.9 ms      43 us/yozuv
```

`fsync`siz 1-2 mikrosekund (hammasi sahifa keshida), `fsync` bilan 40-130 mikrosekund: 40-100 barobar sekinroq, va bu virtual diskda. Haqiqiy diskda yoki tarmoq diskida bu millisekundlar bo'lishi mumkin: o'z muhitingizda o'lchang. `fdatasync` va `fsync` farqi shovqin ichida: birinchi ishga tushirishda `fdatasync` tezroq, ikkinchisida append holatida `fsync` dan ancha tez, joyida yozishda deyarli teng. `fdatasync` qiymati metadata'dan qaysi qismi kerak emasligiga bog'liq (o'lcham o'zgarishi kerak). Bu o'lchovdan "fdatasync doim tezroq" degan xulosa chiqmaydi.

### Mashq: atomicReplace

Yuqoridagi to'rt qadamni funksiyaga aylantiring. Starter `path` ni faqat joyida yozadi va `fsync`siz qaytadi, shuning uchun darhol o'chganda yozuv yo'qoladi va `v1` qaytadi:

```os run
function atomicReplace(fs: any, path: string, data: string) {
  // TODO: tmp fayl + fsync + rename + fsync
  fs.writeFile(path, data);
}

const fs = new os.fs.FileSystem({ journal: "writeback" });
fs.mkdir("/etc");
fs.writeFile("/etc/app.conf", "v1");
fs.sync();
atomicReplace(fs, "/etc/app.conf", "v2");
fs.crash({ afterWrites: 0 });
console.log("darhol o'chgandan keyin:", JSON.stringify(fs.readFile("/etc/app.conf")));
```

```os test
const CONF = "/etc/app.conf";
const fresh = () => {
  const fs = new os.fs.FileSystem({ journal: "writeback" });
  fs.mkdir("/etc");
  fs.writeFile(CONF, "v1");
  fs.sync();
  return fs;
};
class Stop extends Error {}
const NAMES = ["writeFile", "appendFile", "rename", "fsync", "sync", "unlink", "link", "symlink", "mkdir"];
const guarded = (fs: any, stopAt: number, log: string[]) => {
  let n = 0;
  return new Proxy(fs, {
    get(t: any, p: any) {
      const v = t[p];
      if (typeof v !== "function") return v;
      if (!NAMES.includes(p)) return v.bind(t);
      return (...a: any[]) => {
        if (n++ === stopAt) throw new Stop();
        log.push(p);
        return v.apply(t, a);
      };
    },
  });
};
const run = (stopAt: number, path = CONF, withBase = true) => {
  const fs = withBase ? fresh() : (() => { const f = new os.fs.FileSystem({ journal: "writeback" }); f.mkdir("/etc"); f.sync(); return f; })();
  const log: string[] = [];
  let finished = true;
  try { atomicReplace(guarded(fs, stopAt, log), path, "v2"); } catch (e) { if (!(e instanceof Stop)) throw e; finished = false; }
  return { fs, finished, log };
};
const state = (fs: any, path = CONF) => {
  if (fs.fsck().length) return "buzilgan";
  try { const g = fs.readFile(path); return g === "v1" || g === "v2" ? g : "bo'sh"; } catch { return "yo'q"; }
};
check("oddiy chaqiruv: yangi mazmun yoziladi va katalogda .tmp qolmaydi", () => {
  const { fs } = run(99);
  return fs.readFile(CONF) === "v2" && fs.ls("/etc").map((e: any) => e.name).filter((n: string) => n !== "." && n !== "..").join() === "app.conf";
});
check("har chaqiruv chegarasida va har blok yozuvidan keyin o'chish: faqat 'v1' yoki 'v2', fsck toza", () => {
  for (let stop = 0; stop < 12; stop++) {
    const probe = run(stop);
    const n = probe.fs.sync().length;
    for (let k = 0; k <= n; k++) {
      const t = run(stop);
      t.fs.crash({ afterWrites: k });
      const s = state(t.fs);
      if (s !== "v1" && s !== "v2") return false;
    }
    if (probe.finished) break;
  }
  return true;
});
check("funksiya qaytgandan keyin darhol o'chsa ham yangi mazmun saqlanadi", () => {
  const t = run(99);
  t.fs.crash({ afterWrites: 0 });
  return state(t.fs) === "v2";
});
check("tartib: avval ma'lumot fsync, keyin rename, keyin yana fsync", () => {
  const { log } = run(99);
  const r = log.indexOf("rename");
  return r > 0 && log.slice(0, r).includes("fsync") && log.slice(r + 1).includes("fsync");
});
check("mavjud bo'lmagan fayl uchun: o'chishda yo yo'q, yo to'liq yangi (bo'sh emas)", () => {
  for (let stop = 0; stop < 12; stop++) {
    const probe = run(stop, "/etc/new.conf", false);
    const n = probe.fs.sync().length;
    for (let k = 0; k <= n; k++) {
      const t = run(stop, "/etc/new.conf", false);
      t.fs.crash({ afterWrites: k });
      const s = state(t.fs, "/etc/new.conf");
      if (s !== "yo'q" && s !== "v2") return false;
    }
    if (probe.finished) break;
  }
  return true;
});
```

Testlar funksiyani `Proxy` bilan o'raydi: har `fs` chaqiruvi sanaladi va n-chaqiruvda to'xtatiladi. Shunday qilib har amal chegarasida va har blok yozuvidan keyin o'chish sinaladi. Starter qaytgach darhol o'chishda va yangi fayl holatida yiqiladi: `fsync` va `rename` yo'q. Funksiya bilan birga uning chaqiruvlar **tartibi** ham tekshiriladi.

## Qachon qo'llamaslik kerak

Hamma yozuvga `fsync` qo'ymang. Log, metrika va keshni har qatorda `fsync` qilish o'tkazuvchanlikni 40 baravar tushirishi mumkin (yuqoridagi o'lchov) va ko'p hollarda ma'lumotning oxirgi soniyasini yo'qotish maqbul. Log uchun davriy `fsync` (har N yozuv yoki har soniya) yoki xabar yo'qolishini ilova darajasida (replay, idempotentlik) hal qilish ko'pincha to'g'ri.

Atomik almashtirish naqshi **butun faylni** almashtirish uchun: kichik konfiguratsiya, indeks, snapshot. Ulkan faylni (o'nlab GB ma'lumotlar bazasi) har o'zgarishda qayta yozish ma'noga ega emas: u uchun WAL yoki append-only log + davriy snapshot ishlatiladi (Postgres, SQLite, RocksDB aynan shunday). Fayl ruxsatlari, egasi va hard link'larni saqlash kerak bo'lsa, `rename` yangi inode yaratgani uchun ularni qayta o'rnatishingiz shart: tmp faylga `chmod`/`chown` ni almashtirishdan oldin qo'llang. Hard link orqali bog'langan boshqa nomlar eski inode'da, ya'ni eski versiyada qoladi.

Tarmoq fayl tizimlarida (NFS) va ba'zi konteyner qatlamlarida (overlayfs) `rename`/`fsync` semantikasi o'zgarishi mumkin: o'z muhitingizda sinang. `rename` boshqa mount'ga o'tolmaydi (`EXDEV`): Docker volume yoki `tmpfs` bilan ishlaganda tmp faylni **nishon bilan bir fayl tizimida** yarating. Va nihoyat, `fsync` fayl tizimi ostidagi disk yolg'on gapirishidan himoya qilmaydi (qurilma keshini flush qilmaydigan arzon disk yoki noto'g'ri virtualizatsiya): kafolat butun stekka bog'liq.

## Production'da

- **Atomik yozish kutubxonalari**: Node.js uchun `write-file-atomic` yoki `fs.writeFile` + o'z `rename` naqshi; Go'da `renameio`; Python'da `tempfile.NamedTemporaryFile(dir=...)` + `os.fsync` + `os.replace`. Umumiy qoida: tmp nomi noyob (`pid` + tasodifiy), nishon bilan bir katalogda, `fsync` + `rename` + katalog `fsync`.
- **Tekshirish**: `strace -f -e trace=openat,write,fsync,fdatasync,rename,renameat2,close -p <pid>` bilan ilovangiz yozish yo'lida `fsync` va `rename` chaqirayotganini ko'ring. `strace -T -e trace=fsync` har `fsync` davomiyligini beradi (sekin `fsync` = sekin disk yoki jurnal).
- **Narx**: `fsync` chastotasi va latency ni o'lchang (`bpftrace` yoki `strace -c`). Juda ko'p parallel yozuvchi `fsync` qilsa, jurnal commit'lari to'planadi; tranzaksiyalarni guruhlang. DB'lar `fsync` siyosatini sozlaydi: Postgres (`synchronous_commit`, `fsync`), MySQL InnoDB (`innodb_flush_log_at_trx_commit`), SQLite (`PRAGMA synchronous`). Ularni fayl tizimi rejimi bilan birga baholang.
- **Mount parametrlari**: ext4'da `commit=` (default 5 s), `barrier` (default yoqilgan), `auto_da_alloc` (default). `nobarrier` va `data=writeback` ni faqat natijasini tushungan holda ishlating. `/proc/fs/ext4/<qurilma>/options` joriy qiymatlarni beradi.
- **fsync natijasini tekshiring**: `fs.fsyncSync` / `await handle.sync()` natijasini hech qachon yutib yubormang: `EIO` yoki `ENOSPC` ma'lumot saqlanmaganini bildiradi. Xatoda jarayon yoki yozuvni to'xtating, ma'lumotni qayta yozishni ishonchli qatlamdan boshlang.
- **Katalog `fsync`i**: Node.js'da katalogni `fs.openSync(dir, "r")` bilan ochib `fsyncSync` qilish mumkin (yuqoridagi `strace` shuni ko'rsatdi).
- **Konteyner**: `emptyDir` va volume'lar turli fayl tizimida bo'lishi mumkin. Konfiguratsiyani atomik almashtirishda tmp'ni nishon bilan bir volume'da yarating.

## Xulosa

- `write()` ma'lumotni sahifa keshiga qo'yadi. Jarayon crash'ida u saqlanadi, mashina crash'ida yo'q. `fsync(fd)` fayl ma'lumoti va metadata'sini diskka tushiradi va bloklanadi; `fdatasync` keyingi o'qishga kerak bo'lmagan metadata'ni o'tkazib yuboradi (o'lcham o'zgarsa baribir yozadi).
- Katalog yozuvi alohida: yangi fayl yoki `rename` chidamli bo'lishi uchun katalog deskriptoriga ham `fsync` kerak (`fsync(2)` buni aniq aytadi).
- `rename(2)` mavjud nishonni atomik almashtiradi: o'quvchi hech qachon "yo'q" yoki yarim faylni ko'rmaydi, chunki nom boshqa inode'ga bitta amalda ko'chadi. Tajribada joyida yozuvchi o'quvchiga 980000 o'qishning 967081 tasida bo'sh yoki qisqa fayl ko'rsatdi, `rename` bilan nol. Shart: bir fayl tizimi (`EXDEV`).
- Chidamli almashtirish naqshi: nishon bilan bir katalogda tmp fayl yozish, `fsync(tmp)`, `rename(tmp, nishon)`, `fsync(katalog)`. Laboratoriyada `fsync`siz B naqshida 7 ta, joyida yozuvchi A da 4 ta o'chish nuqtasida bo'sh fayl chiqdi; C naqshi hech qachon bo'sh fayl bermaydi, D esa qaytgandan keyin ham yangi versiyani saqlaydi.
- `fsync` qimmat: shu mashinada 2 mikrosekundga qarshi 40-130 mikrosekund. Chidamlilikni faqat kerakli yozuvlarga qo'ying, xatosini (`EIO`, `ENOSPC`) hech qachon yutib yubormang. Ext4 `auto_da_alloc` buzuq ilovalar uchun yumshatuvchi evristika, va'da emas.
