---
n: 25
slug: dinamik-linking
title: "Dinamik linking: ld.so, shared library va LD_PRELOAD"
summary: "Dinamik binar ishga tushganda dynamic loader (ld.so) NEEDED kutubxonalarni qidiradi, xotiraga xaritalaydi va simvollarni bog'laydi. Dars qidiruv tartibini (RPATH, LD_LIBRARY_PATH, RUNPATH, ld.so.cache, default kataloglar), soname va versiya zanjirini, LD_PRELOAD bilan funksiyani almashtirishni, lazy binding va BIND_NOW farqini, dlopen bilan run-time yuklashni va ldconfig'ni ko'rsatadi. Real mashinada kutubxona yig'ilib, 'cannot open shared object file' xatosi chaqiriladi va LD_DEBUG, ldd, readelf, strace bilan tushuntiriladi. Laboratoriyada simvol qidiruv doirasi va bog'lash modeli quriladi, so'ng kutubxona qidiruv funksiyasi yoziladi."
duration: 60
sources:
  - id: man-ld-so
    note: "ld.so(8): kutubxona qidiruv tartibi, RPATH va RUNPATH, LD_LIBRARY_PATH, LD_PRELOAD, LD_BIND_NOW, secure-execution rejimi (AT_SECURE)"
  - id: man-ldd
    note: "ldd(1): bog'liqliklar ro'yxati va ldd ishonchsiz binar'ni ishga tushirishi mumkinligi haqidagi ogohlantirish"
  - id: man-ldconfig
    note: "ldconfig(8): /etc/ld.so.cache yasash, soname symlink'lari, -n, -C, -f, -p"
  - id: drepper-dso
    note: "Shared library yozish bo'yicha chuqurroq o'qish uchun qo'llanma"
  - id: man-dlopen
    note: "dlopen(3): run-time'da kutubxona yuklash, dlsym, dlerror, RTLD_NOW"
quiz:
  - q: "Binar `RUNPATH` bilan yig'ilgan va shu bilan birga siz `LD_LIBRARY_PATH=/tmp/eski` bergansiz. `/tmp/eski` va RUNPATH katalogida bir nomli kutubxona bor. ld.so qaysini oladi?"
    options:
      - "RUNPATH'dagisini, chunki binar ichiga yozilgan yo'l ustun turadi"
      - "`/tmp/eski` dagisini: u RUNPATH katalogidan oldin qidiriladi"
      - "Ikkalasini ham yuklaydi va simvollarni ulardan aralash oladi"
      - "Xato beradi: bir nomli ikki kutubxona topilsa, tanlay olmaydi"
    answer: 1
    explain: "`man ld.so` tartibi: RPATH (RUNPATH yo'q bo'lsa), keyin `LD_LIBRARY_PATH`, keyin RUNPATH, keyin `ld.so.cache`, keyin `/lib` va `/usr/lib`. Shuning uchun environment RUNPATH'ni bosib o'tadi. Eski RPATH esa `LD_LIBRARY_PATH`'dan oldin turadi."
  - q: "`libl25greet.so.1.0` fayliga `-Wl,-soname,libl25greet.so.1` berilgan. Binar'ning `NEEDED` yozuvida qaysi nom saqlanadi va nega?"
    options:
      - "`libl25greet.so.1.0`: linker o'qigan haqiqiy faylning to'liq nomi"
      - "`libl25greet.so`: kompilyatsiyada `-l` bayrog'i orqali topilgan nom"
      - "`/usr/lib/libl25greet.so.1`: ishga tushishda qidirmaslik uchun to'liq yo'l"
      - "`libl25greet.so.1`: SONAME yoziladi, mos yangilanish binar'ga tegmaydi"
    answer: 3
    explain: "Real tajribada `readelf -d` da `NEEDED: libl25greet.so.1`, kutubxonada `SONAME: libl25greet.so.1`. `.so.1` symlink'i `.so.1.0` ga ishora qiladi. Mos keluvchi yangi versiya chiqsa symlink o'zgaradi, binar qayta yig'ilmaydi. ABI buzilsa soname'dagi raqam oshiriladi."
  - q: "`LD_PRELOAD=./libl25pid.so ./app` dinamik binar'da `getpid()` 4242 qaytardi, lekin `-static` yig'ilgan nusxada haqiqiy PID chiqdi. Sabab?"
    options:
      - "Statik binar'da ld.so yo'q, shuning uchun preload qiladigan hech kim yo'q"
      - "Statik binar secure mode'da ishlaydi va `LD_PRELOAD` ni o'chiradi"
      - "Statik binar `getpid()` natijasini kompilyatsiyada saqlab qo'yadi"
      - "Kernel statik binar'ga `LD_` bilan boshlanadigan o'zgaruvchilarni bermaydi"
    answer: 0
    explain: "`LD_PRELOAD` ni dynamic loader o'qiydi va preload obyektini qidiruv ro'yxatining boshiga qo'yadi. Statik binar'da `PT_INTERP` yo'q, libc kodi faylning o'zida. Real chiqishda statik nusxa haqiqiy PID'ni berdi, dinamik nusxa 4242 ni."
  - q: "Hamkasbingiz noma'lum yuklab olingan binar'da `ldd ./tool` ishga tushirmoqchi. Nima uchun bu xavfli bo'lishi mumkin va xavfsizroq yo'l qaysi?"
    options:
      - "`ldd` tekshirayotganda binar'ni o'zgartiradi; xavfsizi `strace ./tool`"
      - "`ldd` kutubxonalarni global cache'ga qo'shadi; xavfsizi `ldconfig -p`"
      - "`ldd` binar kodini bajarib yuborishi mumkin; xavfsizi `objdump -p`"
      - "Xavfi yo'q: `ldd` ELF header'ni o'qiydi, xolos; `./tool --help` ham shunday"
    answer: 2
    explain: "`man ldd` 'Security' bo'limi: ba'zi sharoitlarda (masalan interpreter `ld-linux.so` emas bo'lsa) ldd bog'liqlik ma'lumotini olish uchun dasturni bajarishi mumkin. Ishonchsiz binar'da `objdump -p ... | grep NEEDED` tavsiya qilinadi. `readelf -d` ham o'sha ma'lumotni beradi."
  - q: "Bir binar `-Wl,-z,lazy`, ikkinchisi default sozlamada yig'ildi (real mashinada default `BIND_NOW`). `LD_DEBUG=bindings` da `greet` bog'lanishi qayerda ko'rinadi?"
    options:
      - "Ikkalasida ham `main` dan oldin: loader hammasini avval bog'laydi"
      - "Ikkalasida ham `main` dan keyin: bog'lanish birinchi chaqiruvda bo'ladi"
      - "`BIND_NOW` da `main` dan oldin, lazy'da birinchi chaqiruv paytida"
      - "Lazy'da `main` dan oldin, `BIND_NOW` da esa `greet` chaqirilgan paytda"
    answer: 2
    explain: "Real tajribada `l25-bindnow` chiqishida 'binding ... greet' qatori 'main boshlandi' dan OLDIN, `l25-lazy` da esa KEYIN chiqdi. `readelf -d` da birinchisida `BIND_NOW` bayrog'i bor. BIND_NOW ishga tushishni sekinlashtirishi mumkin, lekin yo'qolgan simvol xatosi ishga tushishdayoq chiqadi."
  - q: "Yangi `/opt/myapp/lib` ga `libx.so.2.1` nusxalandi, `LD_LIBRARY_PATH` yo'q, RUNPATH ham yo'q. Dastur hamon `libx.so.2: cannot open shared object file` deydi. Eng to'g'ri tuzatish?"
    options:
      - "Dasturni `-static` bilan qayta yig'ish: boshqacha yo'l bilan topilmaydi"
      - "`/etc/ld.so.conf.d/` ga yozib, `ldconfig` ishga tushirish"
      - "`/etc/ld.so.cache` ni matn muharririda ochib, yangi yo'lni qo'shib qo'yish"
      - "`LD_PRELOAD=/opt/myapp/lib` berib, loader'ga katalogni ko'rsatish"
    answer: 1
    explain: "`ldconfig` ko'rsatilgan kataloglardagi kutubxonalarni ko'rib, `libx.so.2` symlink'ini yasaydi va `/etc/ld.so.cache` ni yangilaydi (`man ldconfig`). Cache ikkilik fayl, qo'lda tahrirlanmaydi. `LD_PRELOAD` katalog emas, obyekt fayllari ro'yxati. Sinab ko'rish uchun `-C` bilan alohida cache ishlatish mumkin."
  - q: "`dlopen(\"./yoq.so\", RTLD_NOW)` muvaffaqiyatsiz bo'lsa dastur qanday xabardor bo'ladi, va bu oddiy NEEDED kutubxonasi yo'qligidan nimasi bilan farq qiladi?"
    options:
      - "`NULL` va `dlerror()`; dastur davom etadi, NEEDED yo'qligida esa boshlanmaydi"
      - "`SIGSEGV` keladi; NEEDED yo'qligida esa dastur `SIGBUS` signali bilan to'xtaydi"
      - "`NULL` qaytib, dastur darhol to'xtaydi; NEEDED yo'qligida ham xuddi shunday"
      - "`-1` qaytib, `errno` ENOENT bo'ladi; NEEDED yo'q bo'lsa ham `main` ishlayveradi"
    answer: 0
    explain: "Real tajribada `dlopen xato: ./yoq.so: cannot open shared object file: No such file or directory`, dastur davom etdi (`strace`: `openat ... ENOENT`). NEEDED kutubxonasi topilmasa ld.so `main` dan oldin chiqadi: `error while loading shared libraries`, `exit=127`. Shu sababli plagin tizimlari `dlopen` ishlatadi."
task:
  title: "Kutubxona qidiruv tartibi"
  prompt: |
    `findLib(name, cfg, exists)` funksiyasini to'ldiring. U `ld.so` qidiruv tartibini modellashtiradi va topilgan to'liq yo'lni qaytaradi, topilmasa `null`. `exists(path)` yo'l mavjudligini aytadi.

    Tartib (`man ld.so`):

    0. `name` da `/` bo'lsa qidiruv yo'q: mavjud bo'lsa o'sha yo'l, aks holda `null`.
    1. `cfg.rpath` kataloglari, lekin faqat `cfg.runpath` bo'lmasa.
    2. `cfg.ldLibraryPath` kataloglari, lekin `cfg.secure` bo'lsa e'tiborsiz.
    3. `cfg.runpath` kataloglari.
    4. `cfg.cache[name]`: yo'l yozilgan va mavjud bo'lsa.
    5. `/lib`, keyin `/usr/lib`.

    Har katalogda `${katalog}/${name}` mavjudligi tekshiriladi, birinchi topilgan qaytadi. Testlar tartibni, secure rejimini, RUNPATH bo'lganda RPATH e'tiborsiz qolishini va eskirgan cache yozuvini tekshiradi.
  lang: ts
  starter: |
    // ld.so kutubxonani qanday qidiradi (man ld.so tartibi):
    //  0) nomda "/" bo'lsa - to'g'ridan-to'g'ri shu yo'l
    //  1) DT_RPATH (faqat DT_RUNPATH bo'lmasa)
    //  2) LD_LIBRARY_PATH (secure-execution rejimida e'tiborsiz)
    //  3) DT_RUNPATH
    //  4) /etc/ld.so.cache (nom -> yo'l)
    //  5) default katalog: /lib, keyin /usr/lib
    // Topilmasa null (xato: cannot open shared object file).
    type Cfg = { rpath?: string[]; runpath?: string[]; ldLibraryPath?: string[]; secure?: boolean; cache?: Record<string, string> };

    function findLib(name: string, cfg: Cfg, exists: (path: string) => boolean): string | null {
      // TODO 1: "/" bor nom - o'sha yo'l (mavjud bo'lsa)
      // TODO 2: ro'yxat bo'yicha tartib bilan har katalogda `${dir}/${name}` ni tekshiring
      // TODO 3: cache va default kataloglarni ham tartibida qo'shing
      for (const dir of ["/lib", "/usr/lib"]) if (exists(`${dir}/${name}`)) return `${dir}/${name}`;
      return null;
    }

    const fayllar = new Set(["/opt/app/libgreet.so.1", "/usr/lib/libgreet.so.1"]);
    console.log(findLib("libgreet.so.1", { runpath: ["/opt/app"] }, (p) => fayllar.has(p)));
  solution: |
    // ld.so kutubxonani qanday qidiradi (man ld.so tartibi):
    //  0) nomda "/" bo'lsa - to'g'ridan-to'g'ri shu yo'l
    //  1) DT_RPATH (faqat DT_RUNPATH bo'lmasa)
    //  2) LD_LIBRARY_PATH (secure-execution rejimida e'tiborsiz)
    //  3) DT_RUNPATH
    //  4) /etc/ld.so.cache (nom -> yo'l)
    //  5) default katalog: /lib, keyin /usr/lib
    // Topilmasa null (xato: cannot open shared object file).
    type Cfg = { rpath?: string[]; runpath?: string[]; ldLibraryPath?: string[]; secure?: boolean; cache?: Record<string, string> };

    function findLib(name: string, cfg: Cfg, exists: (path: string) => boolean): string | null {
      if (name.includes("/")) return exists(name) ? name : null;
      const dirs: string[] = [];
      if (cfg.rpath && !cfg.runpath) dirs.push(...cfg.rpath);
      if (!cfg.secure && cfg.ldLibraryPath) dirs.push(...cfg.ldLibraryPath);
      if (cfg.runpath) dirs.push(...cfg.runpath);
      for (const d of dirs) if (exists(`${d}/${name}`)) return `${d}/${name}`;
      const c = cfg.cache?.[name];
      if (c && exists(c)) return c;
      for (const d of ["/lib", "/usr/lib"]) if (exists(`${d}/${name}`)) return `${d}/${name}`;
      return null;
    }

    const fayllar = new Set(["/opt/app/libgreet.so.1", "/usr/lib/libgreet.so.1"]);
    console.log(findLib("libgreet.so.1", { runpath: ["/opt/app"] }, (p) => fayllar.has(p)));
  solutionNotes: |
    - Tartib kod tartibida yoziladi: ro'yxat (`rpath`, `ldLibraryPath`, `runpath`) bir massivga yig'iladi, so'ng cache va default kataloglar. Birinchi mavjud fayl g'olib.
    - RPATH faqat RUNPATH yo'q bo'lsa hisobga olinadi, shuning uchun `cfg.rpath && !cfg.runpath` sharti.
    - Secure-execution rejimida `LD_LIBRARY_PATH` e'tiborsiz (`AT_SECURE`), qolgan manbalar ishlaydi.
    - Cache yozuvi mavjud bo'lmagan faylga ishora qilsa, qidiruv default kataloglarga o'tadi: eskirgan cache fayl yo'qligini yashirmasligi kerak.
    - Starter faqat `/lib` va `/usr/lib` ni ko'radi, shuning uchun RUNPATH namunasi ham `/usr/lib` dagi eski nusxani topadi va testlardan yiqiladi.
    - Bu model soddalashtirilgan: haqiqiy ld.so yana `$ORIGIN` kabi tokenlarni almashtiradi, arxitektura mosligini tekshiradi va `LD_LIBRARY_PATH` dagi bo'sh element joriy katalogni anglatadi.
  checklist:
    - "`/` bor nom qidiruvsiz tekshiriladi"
    - "RPATH faqat RUNPATH bo'lmaganda ishlaydi"
    - "Secure rejimida `LD_LIBRARY_PATH` tashlab ketiladi"
    - "Eskirgan cache yozuvi default kataloglarga o'tkazadi"
---

## Muammo

Dastur dasturchining noutbukida ishlaydi, CI'da ham o'tdi, lekin serverda birinchi ishga tushishdayoq `error while loading shared libraries: libgreet.so.1: cannot open shared object file: No such file or directory` bilan yiqiladi. Kutubxona serverda bor, `find` uni topadi. Kimdir `export LD_LIBRARY_PATH=/opt/app/lib` qo'yib "tuzatadi", dastur ishlaydi, hamma tinchlanadi. Uch hafta o'tib boshqa dastur bir xil nomli, ammo boshqa versiyadagi kutubxonani o'sha katalogdan yuklab, tushunarsiz xato bera boshlaydi, chunki `LD_LIBRARY_PATH` butun shell sessiyasiga ta'sir qilgan edi.

Yana bir holat: libc xavfsizlik yangilanishi chiqdi, tizim `libssl` ni almashtirdi, va 40 ta dastur qayta yig'ilmasdan o'z-o'zidan yangi kodni ishlatdi. Yoki aksincha, kutubxona ABI'si o'zgardi va dastur ishga tushmay qoldi. Bularning hammasi bitta mexanizmning ishi: dinamik linking. Dastur ishga tushganda kernel (24-dars) faylning `PT_INTERP` ko'rsatgan dynamic loader'ni, ya'ni `ld.so` ni ishga tushiradi, va kutubxonalarni qaerdan, qanday tartibda olish, simvollarni qanday bog'lash aynan shu loader'ning qarori.

Bu darsda real mashinada kichik kutubxona yig'amiz, uni ataylab topilmaydigan qilib xatoni ko'ramiz, `LD_DEBUG` bilan loader'ning qidiruvini kuzatamiz, `LD_PRELOAD` bilan `getpid` ni almashtiramiz, lazy va eager bog'lashni solishtiramiz, `dlopen` va `ldconfig` ni sinaymiz. Laboratoriyada simvol qidiruv doirasini va bog'lash vaqtini modellaymiz, so'ng kutubxona qidiruv tartibini hisoblaydigan funksiya yozamiz.

## Asosiy g'oya

### Shared library nima

Shared library (`.so` fayli) bitta fayl ko'rinishidagi kod bo'lib, ko'p dastur uni ishga tushganda o'z address space'iga xaritalaydi (36-dars). Kutubxonaning kod segmenti faqat o'qiladigan va ijro etiladigan, shuning uchun uni bir nechta jarayon bir xil fizik sahifalar orqali ulashishi mumkin: 23-darsda `smaps_rollup` da bitta jarayonning `Rss` 1764 kB, `Pss` esa 218 kB chiqqan edi, farq ulashilgan sahifalardan. Statik linking (24-dars) bilan solishtirganda dinamik linking fayl hajmini kamaytiradi (15968 bayt va 785336 bayt) va kutubxonani dasturlarni qayta yig'masdan yangilash imkonini beradi. Narxi: ishga tushganda qo'shimcha ish va muhitga bog'liqlik.

Dinamik binar o'zi qaysi kutubxonalar kerakligini `NEEDED` yozuvlarida saqlaydi (`readelf -d`). Bu yozuvda yo'l emas, kutubxona nomi (soname) turadi. Yo'lni esa ishga tushganda `ld.so` topadi.

### ld.so nima qiladi

`ld.so` (glibc'da `ld-linux-x86-64.so.2`) dasturning o'zidan oldin ishga tushadigan oddiy dastur. Kernel `execve` paytida uni ham xaritalaydi va boshqaruvni dasturning entry'siga emas, loader'ga beradi (24-dars). Loader quyidagilarni qiladi:

1. Dasturning `NEEDED` ro'yxatini o'qiydi va har kutubxonani, ularning o'z `NEEDED` yozuvlarini ham, rekursiv qidiradi.
2. Topilgan faylni `mmap` bilan xaritalaydi (segmentlar `PT_LOAD` bo'yicha).
3. Simvollarni bog'laydi: dastur "`getpid` kerak" deydi, loader qaysi obyektda `getpid` borligini topib, manzilni yozadi (relocation).
4. Kutubxonalarning initsializatsiya kodini ishga tushirib, boshqaruvni dasturning `_start` iga beradi.

Qidirishda biror kutubxona topilmasa, dastur `main` ga yetmaydi: loader xabar chiqarib to'xtaydi. Quyida real mashinada shuni ko'ramiz.

### Qidiruv tartibi

`man ld.so` kutubxona nomida `/` bo'lmasa, qidirish tartibini quyidagicha beradi:

1. `DT_RPATH` (faqat binar'da `DT_RUNPATH` bo'lmasa),
2. `LD_LIBRARY_PATH` muhit o'zgaruvchisi (secure-execution rejimida e'tiborsiz),
3. `DT_RUNPATH`,
4. `/etc/ld.so.cache` (nom bo'yicha tayyor jadval),
5. default kataloglar: `/lib`, keyin `/usr/lib`.

Nomda `/` bo'lsa (masalan `dlopen("./libx.so")`) qidiruv bo'lmaydi, yo'l to'g'ridan-to'g'ri ishlatiladi. Tartib amaliy oqibat beradi: `LD_LIBRARY_PATH` RUNPATH'dan kuchli, ya'ni muhit o'zgaruvchisi binar ichiga yozilgan yo'lni bosib o'tadi. Eski `RPATH` esa `LD_LIBRARY_PATH` dan ham oldin turadi, shuning uchun uni tashqaridan o'zgartirib bo'lmaydi. Bu mashinadagi `ld` `-rpath` berilganda ham `RUNPATH` yozadi (pastda real ko'ramiz).

### Soname: nom, versiya va zanjir

Kutubxona fayli odatda uchta nom bilan turadi:

- real fayl `libl25greet.so.1.0` (to'liq versiya),
- soname `libl25greet.so.1` (ABI versiyasi; binar'ning `NEEDED` yozuvida shu),
- link nomi `libl25greet.so` (faqat kompilyatsiya vaqtida `-l` uchun).

Soname kutubxona ichiga `-Wl,-soname,...` bilan yoziladi. Qoida: mos keluvchi tuzatish chiqsa, fayl `.so.1.1` ga almashadi va `.so.1` symlink'i unga ishora qiladi, binar'lar qayta yig'ilmaydi. ABI buzilsa soname'dagi raqam oshiriladi (`.so.2`), eski dasturlar `.so.1` ni olaveradi. Shuning uchun bitta tizimda ikki major versiya yonma-yon yashashi mumkin.

### Real: kutubxona yig'ish va "cannot open shared object file"

Kutubxona kodi bir qatorli, dastur esa uni va `getpid` ni chaqiradi:

```c
// l25-greet.c
const char *greet(void) { return "salom, men libl25greet versiya 1"; }

// l25-app.c
#include <stdio.h>
#include <unistd.h>
const char *greet(void);
int main(void) {
    printf("%s\n", greet());
    printf("getpid = %d\n", (int)getpid());
    return 0;
}
```

Yig'amiz, soname symlink'larini yasaymiz va ishga tushiramiz. Kutubxona joriy katalogda, lekin loader uni qidirmaydi:

```bash
gcc -shared -fPIC -Wl,-soname,libl25greet.so.1 -o libl25greet.so.1.0 l25-greet.c
ln -sf libl25greet.so.1.0 libl25greet.so.1
ln -sf libl25greet.so.1 libl25greet.so
gcc -o l25-app l25-app.c -L. -ll25greet
ls -l libl25greet.so* | awk '{print $9, $10, $11}'
readelf -d libl25greet.so.1.0 | grep SONAME
readelf -d l25-app | grep -E "NEEDED|RUNPATH|RPATH"
./l25-app; echo "exit=$?"
LD_LIBRARY_PATH=. ./l25-app
ldd ./l25-app | sed 's/ (0x[0-9a-f]*)//'
```

```text
libl25greet.so -> libl25greet.so.1
libl25greet.so.1 -> libl25greet.so.1.0
libl25greet.so.1.0
 0x000000000000000e (SONAME)             Library soname: [libl25greet.so.1]
 0x0000000000000001 (NEEDED)             Shared library: [libl25greet.so.1]
 0x0000000000000001 (NEEDED)             Shared library: [libc.so.6]
./l25-app: error while loading shared libraries: libl25greet.so.1: cannot open shared object file: No such file or directory
exit=127
salom, men libl25greet versiya 1
getpid = 32659
	linux-vdso.so.1
	libl25greet.so.1 => not found
	libc.so.6 => /lib/x86_64-linux-gnu/libc.so.6
	/lib64/ld-linux-x86-64.so.2
```

(`ldd` chiqishidagi `(0x...)` manzillar olib tashlangan, ular har ishga tushirishda boshqa bo'ladi.) Muhim joylar: binar'ning `NEEDED` yozuvida `libl25greet.so.1`, ya'ni soname, fayl nomi `.so.1.0` emas. Kutubxona katalogda bo'lsa ham `./l25-app` yiqildi va chiqish kodi 127 bo'ldi: dastur `main` ga yetmadi, chunki bu xabarni dasturning o'zi emas, loader chiqaradi. `LD_LIBRARY_PATH=.` bilan ishladi. `ldd` esa nega yiqilganini bevosita ko'rsatadi: `=> not found`.

Loader aynan qayerlarni ko'rganini `LD_DEBUG=libs` aytadi:

```bash
LD_DEBUG=libs ./l25-app 2>&1 | grep -E "find library=libl25|search cache|system search path|error while"
LD_DEBUG=libs LD_LIBRARY_PATH=. ./l25-app 2>&1 | grep -E "find library=libl25|search path|trying file=./libl25" | head -4
```

```text
find library=libl25greet.so.1 [0]; searching
search cache=/etc/ld.so.cache
search path=... (system search path)
./l25-app: error while loading shared libraries: libl25greet.so.1: cannot open shared object file: No such file or directory
find library=libl25greet.so.1 [0]; searching
search path=... (LD_LIBRARY_PATH)
trying file=./libl25greet.so.1
search path=... (LD_LIBRARY_PATH)
```

(Har qatr boshidagi jarayon raqami olib tashlangan, uzun `search path=` ro'yxatlari `...` bilan qisqartirilgan.) Birinchi holatda loader faqat cache va tizim kataloglarini ko'rdi. Ikkinchisida `LD_LIBRARY_PATH` ro'yxati birinchi qidirildi va `./libl25greet.so.1` topildi, bu yuqoridagi tartibning o'zi.

## Chuqurroq: bog'lash, LD_PRELOAD va secure rejim

### Simvol qidiruv doirasi va LD_PRELOAD

Loader barcha yuklangan obyektlarni tartibli ro'yxatga (global scope) joylaydi: avval dasturning o'zi, keyin `LD_PRELOAD` obyektlari, keyin `NEEDED` kutubxonalar. Simvolni bog'lashda ro'yxat boshidan boshlab birinchi ta'rif g'olib bo'ladi. Shu sababli `LD_PRELOAD` (ro'yxatdagi obyektlarni "boshqalardan oldin yuklash", `man ld.so`) funksiyani tanlab almashtirish uchun ishlaydi. Almashtirilgan funksiya asl ta'rifni chaqirishi uchun `dlsym(RTLD_NEXT, "nom")` ishlatiladi: u chaqiruvchidan KEYINGI birinchi ta'rifni qaytaradi. Quyida shu qoida modeli.

Model: har obyekt qaysi simvollarni ta'riflashini ro'yxat qiladi, `resolve` ro'yxatdan birinchi moslikni oladi. Bu loader'ning haqiqiy hash jadvallari emas, faqat tartib qoidasi.

```os run
// Model: global symbol scope. Birinchi topilgan ta'rif g'olib (ld.so shunday qidiradi).
type Lib = { name: string; defines: string[] };
const exe: Lib = { name: "l25-app", defines: ["main"] };
const preload: Lib = { name: "libl25pid.so (LD_PRELOAD)", defines: ["getpid"] };
const greet: Lib = { name: "libl25greet.so.1", defines: ["greet"] };
const libc: Lib = { name: "libc.so.6", defines: ["getpid", "printf", "puts"] };

const resolve = (sym: string, scope: Lib[]) => scope.find((l) => l.defines.includes(sym))?.name ?? "(topilmadi)";
// dlsym(RTLD_NEXT, sym): chaqiruvchi kutubxonadan KEYINGI birinchi ta'rif
const next = (sym: string, scope: Lib[], from: Lib) => scope.slice(scope.indexOf(from) + 1).find((l) => l.defines.includes(sym))?.name ?? "(topilmadi)";

const normal = [exe, greet, libc];
const withPreload = [exe, preload, greet, libc];
os.table(["getpid", "greet", "printf", "yoq_simvol"].map((s) => ({
  simvol: s,
  oddiy: resolve(s, normal),
  LD_PRELOAD_bilan: resolve(s, withPreload),
})));
console.log("RTLD_NEXT getpid (preload ichidan):", next("getpid", withPreload, preload));
```

```text
 simvol     | oddiy            | LD_PRELOAD_bilan
------------+------------------+---------------------------
 getpid     | libc.so.6        | libl25pid.so (LD_PRELOAD)
 greet      | libl25greet.so.1 | libl25greet.so.1
 printf     | libc.so.6        | libc.so.6
 yoq_simvol | (topilmadi)      | (topilmadi)
RTLD_NEXT getpid (preload ichidan): libc.so.6
```

Model jadvali ko'rsatadi: `getpid` ni oddiy holatda `libc.so.6` beradi, preload bilan esa `libl25pid.so`, chunki u ro'yxatda libc'dan oldin. `greet` va `printf` o'zgarmaydi, chunki preload ularni ta'riflamaydi. Mavjud bo'lmagan simvol topilmaydi. `RTLD_NEXT` preload ichidan chaqirilsa `libc.so.6` ga yetib boradi, shuning uchun wrapper asl funksiyaga murojaat qila oladi. Real mashina bu modelni tasdiqlaydi. Preload obyekti bir qatorli:

```c
// l25-pid.c
#include <unistd.h>
#include <sys/types.h>
pid_t getpid(void) { return 4242; }
```

```bash
gcc -shared -fPIC -o libl25pid.so l25-pid.c
LD_LIBRARY_PATH=. ./l25-app | tail -1
LD_LIBRARY_PATH=. LD_PRELOAD=./libl25pid.so ./l25-app | tail -1
gcc -static -o l25-app-static l25-app.c l25-greet.c
LD_PRELOAD=./libl25pid.so ./l25-app-static | tail -1
LD_DEBUG=bindings LD_LIBRARY_PATH=. LD_PRELOAD=./libl25pid.so ./l25-app 2>&1 | grep "symbol .getpid."
nm -D --undefined-only l25-app | grep " U "
```

```text
getpid = 32046
getpid = 4242
getpid = 32057
binding file ./l25-app [0] to ./libl25pid.so [0]: normal symbol `getpid' [GLIBC_2.2.5]
                 U __libc_start_main@GLIBC_2.34
                 U getpid@GLIBC_2.2.5
                 U greet
                 U printf@GLIBC_2.2.5
                 U puts@GLIBC_2.2.5
```

(`LD_DEBUG=bindings` qatrining boshidagi jarayon raqami olib tashlangan.) Dinamik binar'da `getpid` 4242 qaytardi, `-static` nusxada esa haqiqiy PID chiqdi: statik binar'da `ld.so` yo'q, preload qilinadigan narsa ham yo'q. `LD_DEBUG=bindings` bog'lanishni ochiq ko'rsatadi: `getpid` `libl25pid.so` ga bog'landi. `nm -D --undefined-only` dasturning loader'dan so'raydigan simvollari ro'yxatini beradi (`U` = undefined): `greet`, `getpid`, `printf`, `puts`. Aynan shu ro'yxatni loader global scope bo'yicha to'ldiradi.

### Lazy binding va BIND_NOW

Funksiya chaqiruvini bog'lash ikki xil vaqtda bo'lishi mumkin. Eager (`BIND_NOW`) rejimda loader hamma simvolni dastur `main` ga kirguncha bog'laydi. Lazy binding'da bog'lash funksiya birinchi marta chaqirilgunicha kechiktiriladi: shu paytda resolver ishlaydi va manzilni yozadi (`LD_BIND_NOW` o'zgaruvchisi buning teskarisini majbur qiladi, `man ld.so`). Lazy ishga tushishni tezlashtiradi, ishlatilmaydigan funksiyalar uchun qidiruv umuman bo'lmaydi. Lekin yo'qolgan simvol xatosi dastur ishlab turganda, birinchi chaqiruvda chiqadi. Model:

```os run
// Model: eager (BIND_NOW) va lazy binding. Jadvalda 5 ta simvol bor, dastur ishida faqat 2 tasi chaqiriladi.
function ishga(mode: "now" | "lazy", simvollar: string[], chaqiruvlar: string[]) {
  const log: string[] = [];
  const bogh = new Set<string>();
  let qidiruv = 0;
  if (mode === "now") for (const s of simvollar) { log.push(`start: ${s} bog'landi`); bogh.add(s); qidiruv++; }
  log.push("main boshlandi");
  for (const s of chaqiruvlar) {
    if (bogh.has(s)) { log.push(`${s}: GOT orqali to'g'ridan-to'g'ri`); continue; }
    log.push(`${s}: birinchi chaqiruv, resolver qidiradi`);
    bogh.add(s); qidiruv++;
  }
  return { log, qidiruv };
}
const simvollar = ["printf", "puts", "getpid", "greet", "malloc"];
const chaqiruvlar = ["puts", "greet", "puts", "greet"];
for (const mode of ["now", "lazy"] as const) {
  const r = ishga(mode, simvollar, chaqiruvlar);
  console.log(`--- ${mode}: jami qidiruv ${r.qidiruv}`);
  console.log(r.log.join("\n"));
}
```

```text
--- now: jami qidiruv 5
start: printf bog'landi
start: puts bog'landi
start: getpid bog'landi
start: greet bog'landi
start: malloc bog'landi
main boshlandi
puts: GOT orqali to'g'ridan-to'g'ri
greet: GOT orqali to'g'ridan-to'g'ri
puts: GOT orqali to'g'ridan-to'g'ri
greet: GOT orqali to'g'ridan-to'g'ri
--- lazy: jami qidiruv 2
main boshlandi
puts: birinchi chaqiruv, resolver qidiradi
greet: birinchi chaqiruv, resolver qidiradi
puts: GOT orqali to'g'ridan-to'g'ri
greet: GOT orqali to'g'ridan-to'g'ri
```

Model eager rejimda barcha 5 simvolni `main` dan oldin bog'laydi (jami 5 qidiruv), lazy rejimda faqat chaqirilgan ikkitasini birinchi chaqiruvda (jami 2 qidiruv), takror chaqiruvlar esa tayyor manzildan o'tadi. Bu model: haqiqiy Linux'da lazy bog'lash PLT va GOT jadvallari orqali ishlaydi va resolver kodi ham o'z narxiga ega. Real tekshiruv: bir xil dastur, `main` boshida `write` bilan xabar chiqaradi, so'ng `greet()` ni chaqiradi.

```bash
gcc -o l25-bindnow l25-lazy.c -L. -ll25greet
gcc -o l25-lazy l25-lazy.c -L. -ll25greet -Wl,-z,lazy
readelf -d l25-bindnow | grep -c BIND_NOW
readelf -d l25-lazy | grep -c BIND_NOW
LD_DEBUG=bindings LD_LIBRARY_PATH=. ./l25-bindnow 2>&1 | grep -E "main boshlandi|symbol .greet."
LD_DEBUG=bindings LD_LIBRARY_PATH=. ./l25-lazy 2>&1 | grep -E "main boshlandi|symbol .greet."
```

```text
1
0
binding file ./l25-bindnow [0] to ./libl25greet.so.1 [0]: normal symbol `greet'
main boshlandi
main boshlandi
binding file ./l25-lazy [0] to ./libl25greet.so.1 [0]: normal symbol `greet'
```

Bu mashinadagi default build `BIND_NOW` bilan chiqdi (`readelf -d` da bayroq bor), shuning uchun `greet` bog'lanishi "main boshlandi" dan oldin yozildi. `-Wl,-z,lazy` bilan esa bog'lanish `main` dan keyin, birinchi chaqiruvda. Default har distributivda boshqacha bo'lishi mumkin, shuning uchun o'z binar'ingizni `readelf -d` bilan tekshiring.

### Secure-execution rejimi

`LD_PRELOAD` va `LD_LIBRARY_PATH` kuchli vositalar: oddiy foydalanuvchi muhit orqali dastur kodiga o'z funksiyasini kiritishi mumkin. Agar bu setuid dasturda ishlasa, foydalanuvchi o'z kodini yuqori huquq bilan ishga tushirardi. Shuning uchun loader `AT_SECURE` (auxv, 24-dars) noldan farqli bo'lsa (masalan real va effective UID farq qilganda) secure-execution rejimiga o'tadi: `LD_LIBRARY_PATH`, `LD_PRELOAD`, `LD_DEBUG` va boshqalarning ta'siri o'chiriladi va ular muhitdan olib tashlanadi (`man ld.so`). Preload'da yo'lida `/` bor nomlar tashlanadi, standart kataloglardan esa faqat setuid biti qo'yilgan obyektlar olinadi. Bu mashinada setuid dasturda sinamadik, bu `man ld.so` tavsifi.

## Misol: RUNPATH, dlopen va ldconfig

### RUNPATH va $ORIGIN

Kutubxona dasturning yonida tursa, `LD_LIBRARY_PATH` o'rniga yo'lni binar ichiga yozish toza yechim. `$ORIGIN` tokeni "binar turgan katalog" degani. Binar'ni boshqa katalogdan chaqirib sinaymiz:

```bash
gcc -o l25-app-rp l25-app.c -L. -ll25greet -Wl,-rpath,'$ORIGIN'
readelf -d l25-app-rp | grep -E "RUNPATH|RPATH"
cd / && /tmp/l25/l25-app-rp
```

```text
 0x000000000000001d (RUNPATH)            Library runpath: [$ORIGIN]
salom, men libl25greet versiya 1
getpid = 32040
```

`-rpath` berilgan, lekin bu `ld` yozuvni `RUNPATH` ko'rinishida saqladi (`readelf` shuni ko'rsatadi). `LD_LIBRARY_PATH` yo'q, joriy katalog `/`, shunga qaramay kutubxona topildi, chunki yo'l binar joylashgan katalogga nisbatan. Papkani butunligicha ko'chiradigan dasturlar (relocatable install) shunday qiladi.

### dlopen: run-time'da yuklash

Hamma kutubxona NEEDED ro'yxatida turishi shart emas. `dlopen` dastur ishlab turganda kutubxona yuklaydi, `dlsym` esa simvol manzilini qaytaradi. Plagin tizimlari shunday ishlaydi: plagin fayli yo'qligi yoki buzilganligi dasturni yiqitmaydi, `dlopen` `NULL` qaytaradi va `dlerror()` sababni aytadi.

```c
// l25-dl.c
#include <dlfcn.h>
#include <stdio.h>
int main(void) {
    void *h = dlopen("./libl25greet.so.1.0", RTLD_NOW);
    if (!h) { printf("dlopen xato: %s\n", dlerror()); return 1; }
    const char *(*f)(void) = (const char *(*)(void))dlsym(h, "greet");
    printf("dlsym(greet) -> %s\n", f());
    void *g = dlopen("./yoq.so", RTLD_NOW);
    if (!g) printf("dlopen xato: %s\n", dlerror());
    return 0;
}
```

```bash
gcc -o l25-dl l25-dl.c -ldl
./l25-dl
strace -f -e trace=openat ./l25-dl 2>&1 | grep -E "l25greet|yoq.so"
```

```text
dlsym(greet) -> salom, men libl25greet versiya 1
dlopen xato: ./yoq.so: cannot open shared object file: No such file or directory
openat(AT_FDCWD, "./libl25greet.so.1.0", O_RDONLY|O_CLOEXEC) = 3
openat(AT_FDCWD, "./yoq.so", O_RDONLY|O_CLOEXEC) = -1 ENOENT (No such file or directory)
```

`strace` ikkala `dlopen` oddiy `openat` ekanini ko'rsatadi: biri 3-fd bilan muvaffaqiyatli, ikkinchisi `ENOENT`. Ikkinchi holatda dastur davom etdi (`return 0`). `RTLD_NOW` yuklash paytida barcha simvollarni darhol bog'lashni so'raydi, `RTLD_LAZY` esa kechiktiradi (`man dlopen`). Buni NEEDED kutubxona yo'qligi bilan solishtiring: u holda dastur `main` ga yetmay, `exit=127` bilan to'xtadi.

### ldconfig va cache

`/etc/ld.so.cache` nom -> yo'l jadvali bo'lib, qidiruvni tezlashtiradi. Uni `ldconfig` yasaydi: `/etc/ld.so.conf` (bu mashinada `include /etc/ld.so.conf.d/*.conf`), buyruq qatori va ishonchli kataloglar (`/lib`, `/usr/lib`) ichidagi kutubxonalarni ko'rib, soname symlink'larini yasaydi va cache'ni yozadi. Tizim cache'ini o'zgartirmaslik uchun quyida `-n` (faqat berilgan katalog uchun symlink, cache yozilmaydi) va `-C` bilan shaxsiy cache ishlatamiz:

```bash
rm -f lib/libl25greet.so.1
ls lib
ldconfig -n /tmp/l25/lib
ls -l lib | awk 'NR>1{print $9, $10, $11}'
echo "/tmp/l25/lib" > l25.conf
ldconfig -C /tmp/l25/l25.cache -f /tmp/l25/l25.conf
ldconfig -C /tmp/l25/l25.cache -p | grep -E "l25|entries"
ldconfig -p | grep -E "libc.so.6|libm.so.6"
```

```text
libl25greet.so.1.0
libl25greet.so.1 -> libl25greet.so.1.0
libl25greet.so.1.0
725 libs found in cache `/tmp/l25/l25.cache'
	libl25greet.so.1 (libc6,x86-64) => /tmp/l25/lib/libl25greet.so.1
	libm.so.6 (libc6,x86-64) => /lib/x86_64-linux-gnu/libm.so.6
	libc.so.6 (libc6,x86-64) => /lib/x86_64-linux-gnu/libc.so.6
```

Birinchi `ls` da katalogda faqat to'liq fayl bor edi. `ldconfig -n` soname symlink'ini (`.so.1 -> .so.1.0`) o'zi yasadi: kutubxona versiyalari boshqarilishining asosiy qismi shu. Keyin shaxsiy cache'ga `libl25greet.so.1` yozildi (cache'dagi 725 yozuvning ko'pchiligi tizim kataloglaridan, ularni `-p` bilan filtrladik). Shaxsiy cache `/tmp/l25` ichida qoldi, `/etc/ld.so.cache` ga tegmadik. `ldconfig -p` oxirgi ikki qatorda tizim cache'ida `libc.so.6` va `libm.so.6` qayerga ishora qilayotganini ko'rsatadi.

### Laboratoriya: kutubxona qidiruv funksiyasi

Quyida kutubxona qidiruv tartibini yozing. Starter faqat default kataloglarni ko'radi, shuning uchun RUNPATH, `LD_LIBRARY_PATH`, cache va secure rejimi testlaridan yiqiladi.

```os run
// ld.so kutubxonani qanday qidiradi (man ld.so tartibi):
//  0) nomda "/" bo'lsa - to'g'ridan-to'g'ri shu yo'l
//  1) DT_RPATH (faqat DT_RUNPATH bo'lmasa)
//  2) LD_LIBRARY_PATH (secure-execution rejimida e'tiborsiz)
//  3) DT_RUNPATH
//  4) /etc/ld.so.cache (nom -> yo'l)
//  5) default katalog: /lib, keyin /usr/lib
// Topilmasa null (xato: cannot open shared object file).
type Cfg = { rpath?: string[]; runpath?: string[]; ldLibraryPath?: string[]; secure?: boolean; cache?: Record<string, string> };

function findLib(name: string, cfg: Cfg, exists: (path: string) => boolean): string | null {
  // TODO 1: "/" bor nom - o'sha yo'l (mavjud bo'lsa)
  // TODO 2: ro'yxat bo'yicha tartib bilan har katalogda `${dir}/${name}` ni tekshiring
  // TODO 3: cache va default kataloglarni ham tartibida qo'shing
  for (const dir of ["/lib", "/usr/lib"]) if (exists(`${dir}/${name}`)) return `${dir}/${name}`;
  return null;
}

const fayllar = new Set(["/opt/app/libgreet.so.1", "/usr/lib/libgreet.so.1"]);
console.log(findLib("libgreet.so.1", { runpath: ["/opt/app"] }, (p) => fayllar.has(p)));
```

```os test
const bor = (...f: string[]) => { const s = new Set(f); return (p: string) => s.has(p); };
check("nomda '/' bo'lsa qidiruvsiz shu yo'l", () => findLib("/opt/x/libz.so.1", {}, bor("/opt/x/libz.so.1")) === "/opt/x/libz.so.1");
check("default katalogdan topiladi, topilmasa null", () =>
  findLib("libm.so.6", {}, bor("/usr/lib/libm.so.6")) === "/usr/lib/libm.so.6" && findLib("libyoq.so", {}, bor()) === null);
check("LD_LIBRARY_PATH cache va default'dan oldin", () =>
  findLib("liba.so.1", { ldLibraryPath: ["/tmp/x"], cache: { "liba.so.1": "/usr/lib/liba.so.1" } }, bor("/tmp/x/liba.so.1", "/usr/lib/liba.so.1")) === "/tmp/x/liba.so.1");
check("secure-execution rejimida LD_LIBRARY_PATH e'tiborsiz", () =>
  findLib("liba.so.1", { ldLibraryPath: ["/tmp/x"], secure: true, cache: { "liba.so.1": "/usr/lib/liba.so.1" } }, bor("/tmp/x/liba.so.1", "/usr/lib/liba.so.1")) === "/usr/lib/liba.so.1");
check("RPATH LD_LIBRARY_PATH'dan oldin, RUNPATH esa keyin", () => {
  const f = bor("/r/libb.so", "/l/libb.so", "/u/libb.so");
  return findLib("libb.so", { rpath: ["/r"], ldLibraryPath: ["/l"] }, f) === "/r/libb.so"
    && findLib("libb.so", { runpath: ["/u"], ldLibraryPath: ["/l"] }, f) === "/l/libb.so";
});
check("RUNPATH bor bo'lsa RPATH e'tiborsiz (boshqa kirish)", () =>
  findLib("libc2.so", { rpath: ["/r"], runpath: ["/u"] }, bor("/r/libc2.so", "/u/libc2.so")) === "/u/libc2.so");
check("cache'dagi yo'l mavjud bo'lmasa default'ga o'tadi", () =>
  findLib("libd.so", { cache: { "libd.so": "/old/libd.so" } }, bor("/lib/libd.so")) === "/lib/libd.so");
```

## Qachon qo'llamaslik kerak

`LD_PRELOAD` va `LD_LIBRARY_PATH` diagnostika va vaqtincha tuzatish vositasi, doimiy deploy mexanizmi emas. `LD_LIBRARY_PATH` ni `~/.bashrc` yoki systemd unit'ning umumiy muhitiga yozish shu sessiyadagi har dasturga ta'sir qiladi: boshqa dasturlar kutilmagan kutubxonani oladi (yuqoridagi muammo). Ishonchli yo'l: kutubxonani tizim katalogiga qo'yib `ldconfig` ishlatish yoki dastur uchun `RUNPATH` ($ORIGIN) belgilash.

`LD_PRELOAD` bilan funksiyani almashtirish ham sehr emas. Statik binar'larda ishlamaydi (yuqorida ko'rdik), setuid dasturlarda ishlamaydi, va ichki chaqiruvlarni ushlamasligi mumkin: dastur funksiyani to'g'ridan-to'g'ri system call orqali chaqirsa yoki kutubxonaning o'z ichki chaqiruvlari preload obyektiga bormasa, almashtirish ta'sirsiz qoladi. Shu sababli xavfsizlik chegarasi yoki audit mexanizmi sifatida unga tayanmang: `seccomp` (90-dars) yoki kernel darajasidagi izlash (107-109-darslar) ishonchliroq.

`ldd` ni ishonchsiz binar'larda ishlatmang (quyida Production bo'limi). Va "hamma narsani statik yig'ish" ham universal javob emas: ko'rdingiz, statik binar'da `LD_PRELOAD` ishlamaydi, kutubxona yangilanishi uchun qayta yig'ish kerak, hajm kattaroq. Qaror muhitga bog'liq.

## Production'da

- "cannot open shared object file": avval `ldd ./app | grep "not found"` va `readelf -d ./app | grep -E "NEEDED|RUNPATH|RPATH"`, so'ng `LD_DEBUG=libs ./app 2>&1 | head -30` loader nimalarni qidirganini ko'rsatadi.
- Noma'lum binar'da `ldd` ishlatmang: `man ldd` ba'zi hollarda `ldd` dasturni bajarishi mumkinligini ogohlantiradi. Xavfsizroq: `objdump -p ./app | grep NEEDED` yoki `readelf -d`.
- Kutubxona yangilash: yangi `libx.so.2.1` ni katalogga qo'yib `ldconfig` (soname symlink va cache) ishlatish. Ishlayotgan jarayonlar kutubxonani qayta yuklamaydi: yangisini olish uchun ularni qayta ishga tushirish kerak.
- Container image'da: `COPY` bilan kutubxonani qo'yganingizdan keyin `RUN ldconfig` yoki `RUNPATH` ($ORIGIN). Muhit o'zgaruvchisi bilan yo'l berish image'ni boshqa muhitda mo'rt qiladi.
- Ish vaqtida qaysi kutubxonalar yuklangani: `cat /proc/<pid>/maps | grep "\.so"` (23-dars). `LD_PRELOAD` bilan ish olib borayotgan bo'lsangiz, jarayonning `environ` fayliga qarang.
- Ishga tushish sekinligi: ko'p NEEDED va `BIND_NOW` loader ishini oshiradi. `LD_DEBUG=statistics` yoki `strace -c` bilan o'lchang, faraz qilmang.
- `ldconfig -p | grep libx` tizim cache'ida nom qayerga ishora qilishini ko'rsatadi; cache eski bo'lsa (kutubxona qo'yilgan, lekin `ldconfig` ishlatilmagan) shu yerda sezasiz.

## Xulosa

- Dinamik binar'da kutubxonalarni `PT_INTERP` ko'rsatgan `ld.so` yuklaydi: `NEEDED` ro'yxati bo'yicha qidiradi, xaritalaydi, simvollarni bog'laydi, so'ng dastur entry'siga o'tadi.
- Qidiruv tartibi: RPATH (RUNPATH yo'q bo'lsa), `LD_LIBRARY_PATH` (secure rejimida yo'q), RUNPATH, `ld.so.cache`, `/lib` va `/usr/lib`. `NEEDED` da fayl nomi emas, soname (`libx.so.1`) turadi.
- `ldconfig` soname symlink'larini yasaydi va cache'ni yangilaydi; kutubxona topilmasa dastur `main` ga yetmay `exit 127` bilan to'xtaydi, tashxis: `ldd`, `LD_DEBUG=libs`.
- Simvol birinchi topilgan ta'rif bilan bog'lanadi, shuning uchun `LD_PRELOAD` funksiyani almashtiradi (`RTLD_NEXT` asl ta'rifga olib boradi), lekin statik binar'da va secure rejimida ishlamaydi.
- Lazy binding chaqiruvgacha, `BIND_NOW` esa `main` dan oldin bog'laydi; `readelf -d` da `BIND_NOW` bayrog'i qaysi rejim ekanini ko'rsatadi.
- `dlopen` kutubxonani run-time'da yuklaydi va xatoni `NULL` + `dlerror()` bilan qaytaradi, NEEDED yo'qligi esa dasturni ishga tushirmaydi.
