---
n: 11
slug: sed-awk
title: "sed va awk"
summary: "sed va awk matn oqimini qator-ma-qator qayta ishlaydigan ikkita dasturlash tili: sed har qatorni pattern space'ga olib buyruqlarni qo'llaydi (s///, d, p, manzillar, -n, -i), awk esa qatorni maydonlarga bo'lib `shart { amal }` qoidalarini bajaradi (maydonlar, NR, NF, assotsiativ massivlar, BEGIN/END, printf). Dars ikkalasining ish sikli, regex dialektlari (BRE va ERE), `sed -i` xavfi, awk'da son va satr solishtirish tuzoqlari, mawk va gawk farqi va log tahlilidagi o'rni real nginx logida ko'rsatiladi. Laboratoriyada ikkala dastur sikli TypeScript'da modellanadi va real chiqish bilan solishtiriladi."
duration: 55
sources:
  - id: gnu-sed
    note: "How sed works (pattern space va hold space sikli), s buyrug'i (flag'lar, & va \\N), manzillar, -n va -i opsiyalari, BRE va ERE regex"
  - id: gawk
    note: "pattern { action } qoidasi, yozuvlar va maydonlar, ifodalar va strnum solishtirish, massivlar, printf"
  - id: posix
    note: "awk va sed yordamchi dasturlari: POSIX'da kafolatlangan qism (gawk va mawk umumiy yadrosi), BRE/ERE sintaksisi"
quiz:
  - q: "Yangi dasturchi `sed 's/DEBUG/INFO/' app.conf > app.conf` yozdi va fayl bo'sh bo'lib qoldi. Nima bo'ldi?"
    options:
      - "`s///` naqsh topmagan qatorlarni tashlaydi, faylda DEBUG bo'lmagani uchun u bo'shab qoladi"
      - "Shell sed'dan oldin `> app.conf` ni bajarib, faylni kesib tashlagan (O_TRUNC)"
      - "sed bitta faylni ham o'qib, ham yozib turib, xotiradagi nusxasini diskka yozmasdan tugagan"
      - "`-i` yozilmagani uchun sed natijani tashlab yuborib, asl faylni tozalagan"
    answer: 1
    explain: "Redirect'ni shell sed'dan oldin bajaradi (9-dars): `>` faylni kesadi, sed esa allaqachon bo'sh faylni o'qiydi. Bu darsning real o'lchovida ham fayl hajmi 0 bo'ldi. `sed -i` o'zi vaqtinchalik fayl yaratib, uni yo'l bo'yicha almashtiradi."
  - q: "`sed '/ERROR/p' app.log` har ERROR qatorini ikki marta chiqaradi. Nega?"
    options:
      - "`-n` yo'q: sed har qatorni o'zi ham chop etadi, `p` esa uni yana takrorlaydi"
      - "`p` mos qatorni ikki marta chop etadi: bittasi regex, bittasi buyruq uchun"
      - "Log faylning o'zida har bir ERROR qatori ikki martadan yozib qo'yilgan"
      - "`/ERROR/` manzili qator boshi va oxirida ikki marta mos kelib, `p` takrorlanadi"
    answer: 0
    explain: "sed sikli: qatorni pattern space'ga o'qi, buyruqlarni qo'lla, so'ng (agar `-n` bo'lmasa) pattern space'ni chop et. `p` qo'shimcha chop etadi, avtomatik chop etish esa o'chmaydi. `-n` avtomatik chop etishni o'chiradi."
  - q: "`awk '{c[$1]++} END {for (k in c) print k, c[k]}' access.log` ni ikki mashinada ishga tushirdingiz: sonlar bir xil, lekin satrlar tartibi turlicha. Sabab?"
    options:
      - "Mashinalardan birida log boshqacha: kalitlar boshqa tartibda kelgani sonlarni o'zgartirmaydi"
      - "awk massivni kiritilish tartibida chiqaradi, tarmoq kechikishi esa satrlarni aralashtiradi"
      - "Bir mashinadagi `awk` xato hisoblaydi: to'g'ri realizatsiya kalitlarni doim alifboda beradi"
      - "`for (k in c)` tartibi aniqlanmagan: tartib kerak bo'lsa `sort` ga bering"
    answer: 3
    explain: "Assotsiativ massiv hash jadval, yurish tartibi kafolatlanmagan. Shuning uchun amaliyotda `awk ... | sort -k2,2nr`. Sonlar bir xil bo'lishi, tartib turlicha bo'lishi to'liq normal."
  - q: "CSV-ga o'xshash hisobotning birinchi qatori sarlavha: `ip user status`. `awk '$3 >= 500 {print}'` sarlavhani ham chop etadi. Nega?"
    options:
      - "awk naqsh berilganda ham birinchi qatorni sarlavha deb bilib, doim chop etadi"
      - "`NR==1` qatorida `$3` hali bo'linmagan, shuning uchun shart tekshirilmay o'tadi"
      - "`status` son emas: satr sifatida solishtirilib, `\"status\" >= \"500\"` rost chiqadi"
      - "`status` songa aylanib cheksiz katta qiymat oladi, shuning uchun shart rost"
    answer: 2
    explain: "awk'da maydon son ko'rinishida bo'lsa son kabi (strnum), aks holda satr kabi solishtiriladi. Son bilan satr solishtirilganda ikkala tomon satrga aylantiriladi. Bu darsda mashinada `echo \"a b c d e f g h status\" | awk '$9 >= 500'` aynan shunday qatorni chop etdi. Sarlavhani `NR > 1` sharti yoki `$3 + 0 >= 500` bilan o'tkazib yuboring."
  - q: "Konfigdagi yo'lni almashtirish kerak: `/var/log/app` -> `/data/log/app`. Qaysi sed buyrug'i o'qilishi eng oson va to'g'ri?"
    options:
      - "`sed 's/\\/var\\/log/\\/data\\/log/'`: yo'l uchun yagona mumkin shakl"
      - "`sed 's|/var/log|/data/log|'`: `|` ajratgich, `/` ni qochirish shart emas"
      - "`sed 'y|/var/log|/data/log|'`: `y` butun yo'lni so'z sifatida almashtiradi"
      - "`sed 's//var/log//data/log/'`: `s` ichidagi `/` larni sed o'zi farqlaydi"
    answer: 1
    explain: "`s` dan keyingi birinchi belgi ajratgich bo'ladi. Ikkala shakl bir xil natija beradi (mashinada ikkalasi `/data/log/app` berdi), lekin `|` bilan o'qish osonroq. `y` buyrug'i belgi-belgi almashtiradi, so'zni emas."
  - q: "Skript Ubuntu serverda ishlamadi: `awk: line 2: function gensub never defined`. Mahalliy mashinada (gawk) ishlagan edi. Eng to'g'ri xulosa?"
    options:
      - "Ubuntu'da awk sintaksisi eski: `gensub` ni `function` bilan e'lon qilish kerak"
      - "`gensub` gawk kengaytmasi, Ubuntu'dagi `awk` esa odatda mawk"
      - "Serverdagi awk buzilgan: `apt install --reinstall` qilinsa funksiya qaytadi"
      - "Skript `sh` bilan ishga tushgan: `sh` ichida awk `gensub` ni o'chirib qo'yadi"
    answer: 1
    explain: "`awk` nomi alternatives orqali tanlangan realizatsiyaga ishora qiladi (bu mashinada `/usr/bin/awk -> /etc/alternatives/awk -> /usr/bin/mawk`, mawk 1.3.4). `gensub`, `asort`, `PROCINFO` gawk imkoniyatlari. Portativ skript uchun POSIX qismidan foydalaning yoki shebang'da `gawk` ni aniq yozing."
task:
  title: "Yo'l bo'yicha kechikish hisoboti"
  prompt: |
    `latencyByPath(lines)` funksiyasini yozing: nginx access log qatorlaridan har so'rov yo'li (`$7`) uchun so'rovlar soni va o'rtacha kechikishni (`$NF`) hisoblaydi. Bu quyidagi awk va sort buyruqlari zanjirining TypeScript ekvivalenti:

    ```
    awk 'NF >= 11 {c[$7]++; t[$7]+=$NF} END {for (k in c) printf "%s %d %.3f\n", k, c[k], t[k]/c[k]}' | sort -k2,2nr -k1,1
    ```

    Qoidalar:

    1. Qator bo'shliq bo'yicha maydonlarga bo'linadi (awk kabi: ketma-ket bo'shliqlar bitta ajratgich). Maydonlari 11 tadan kam bo'lgan qator tashlanadi.
    2. Natija qatorlari `"<yo'l> <soni> <o'rtacha>"` ko'rinishida, o'rtacha 3 xonali kasr bilan (`toFixed(3)`).
    3. Tartib: soni kamayish bo'yicha, teng bo'lsa yo'l bayt (alifbo) tartibida o'sish bo'yicha.

    Tekshiruv: testlar darsdagi log uchun real awk chiqishini, nosoz qatorli kirishni va o'rtacha qiymati qiyin hisoblanadigan kirishni solishtiradi.
  lang: ts
  starter: |
    const log = `203.0.113.7 - - [15/Dec/2026:10:00:01 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.012
    198.51.100.23 - - [15/Dec/2026:10:00:02 +0000] "GET /api/v1/devices/118 HTTP/1.1" 200 812 0.034
    203.0.113.7 - - [15/Dec/2026:10:00:03 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.011
    192.0.2.55 - - [15/Dec/2026:10:00:04 +0000] "POST /api/v1/telemetry HTTP/1.1" 500 91 0.870
    203.0.113.7 - - [15/Dec/2026:10:00:05 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.013
    198.51.100.23 - - [15/Dec/2026:10:00:06 +0000] "GET /api/v1/devices/119 HTTP/1.1" 404 45 0.009
    192.0.2.55 - - [15/Dec/2026:10:00:07 +0000] "POST /api/v1/telemetry HTTP/1.1" 500 91 0.910
    203.0.113.9 - - [15/Dec/2026:10:00:08 +0000] "GET /healthz HTTP/1.1" 200 2 0.001
    203.0.113.7 - - [15/Dec/2026:10:00:09 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.012
    198.51.100.23 - - [15/Dec/2026:10:00:10 +0000] "GET /api/v1/devices/118/track HTTP/1.1" 200 20480 0.212
    192.0.2.55 - - [15/Dec/2026:10:00:11 +0000] "POST /api/v1/telemetry HTTP/1.1" 502 150 1.502
    203.0.113.9 - - [15/Dec/2026:10:00:12 +0000] "GET /healthz HTTP/1.1" 200 2 0.001`.split("\n");

    // awk '{c[$7]++; t[$7]+=$NF} END {for (k in c) printf "%s %d %.3f\n", k, c[k], t[k]/c[k]}' | sort -k2,2nr -k1,1
    // Har yo'l uchun "yo'l soni o'rtacha" qatori: soni kamayish tartibida, teng bo'lsa yo'l alifbo (bayt) tartibida.
    // 11 tadan kam maydonli qatorlar (awk'da NF < 11) tashlanadi; o'rtacha 3 xonali kasr bilan.
    function latencyByPath(lines: string[]): string[] {
      // TODO: har qatorni maydonlarga bo'ling ($7 - yo'l, $NF - vaqt), NF < 11 bo'lsa o'tkazib yuboring,
      // yo'l bo'yicha son va yig'indini to'plang, o'rtachani toFixed(3) bilan yozing va tartiblang.
      const count: Record<string, number> = {};
      for (const l of lines) {
        const f = l.trim().split(/\s+/);
        count[f[6]] = (count[f[6]] ?? 0) + 1;
      }
      return Object.entries(count).map(([p, n]) => `${p} ${n}`);
    }

    console.log(latencyByPath(log).join("\n"));
  solution: |
    const log = `203.0.113.7 - - [15/Dec/2026:10:00:01 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.012
    198.51.100.23 - - [15/Dec/2026:10:00:02 +0000] "GET /api/v1/devices/118 HTTP/1.1" 200 812 0.034
    203.0.113.7 - - [15/Dec/2026:10:00:03 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.011
    192.0.2.55 - - [15/Dec/2026:10:00:04 +0000] "POST /api/v1/telemetry HTTP/1.1" 500 91 0.870
    203.0.113.7 - - [15/Dec/2026:10:00:05 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.013
    198.51.100.23 - - [15/Dec/2026:10:00:06 +0000] "GET /api/v1/devices/119 HTTP/1.1" 404 45 0.009
    192.0.2.55 - - [15/Dec/2026:10:00:07 +0000] "POST /api/v1/telemetry HTTP/1.1" 500 91 0.910
    203.0.113.9 - - [15/Dec/2026:10:00:08 +0000] "GET /healthz HTTP/1.1" 200 2 0.001
    203.0.113.7 - - [15/Dec/2026:10:00:09 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.012
    198.51.100.23 - - [15/Dec/2026:10:00:10 +0000] "GET /api/v1/devices/118/track HTTP/1.1" 200 20480 0.212
    192.0.2.55 - - [15/Dec/2026:10:00:11 +0000] "POST /api/v1/telemetry HTTP/1.1" 502 150 1.502
    203.0.113.9 - - [15/Dec/2026:10:00:12 +0000] "GET /healthz HTTP/1.1" 200 2 0.001`.split("\n");

    // awk '{c[$7]++; t[$7]+=$NF} END {for (k in c) printf "%s %d %.3f\n", k, c[k], t[k]/c[k]}' | sort -k2,2nr -k1,1
    // Har yo'l uchun "yo'l soni o'rtacha" qatori: soni kamayish tartibida, teng bo'lsa yo'l alifbo (bayt) tartibida.
    // 11 tadan kam maydonli qatorlar (awk'da NF < 11) tashlanadi; o'rtacha 3 xonali kasr bilan.
    function latencyByPath(lines: string[]): string[] {
      const count: Record<string, number> = {};
      const total: Record<string, number> = {};
      for (const l of lines) {
        const f = l.trim().split(/\s+/);
        if (f.length < 11) continue;                       // NF < 11
        const path = f[6];                                  // $7
        count[path] = (count[path] ?? 0) + 1;
        total[path] = (total[path] ?? 0) + parseFloat(f[f.length - 1]);   // $NF
      }
      return Object.keys(count)
        .sort((a, b) => count[b] - count[a] || (a < b ? -1 : a > b ? 1 : 0))
        .map((p) => `${p} ${count[p]} ${(total[p] / count[p]).toFixed(3)}`);
    }

    console.log(latencyByPath(log).join("\n"));
  solutionNotes: |
    - awk `NF >= 11` sharti nosoz qatorlarni tashlaydi; bizda `f.length < 11` bo'lsa `continue`. Maydonlar `trim().split(/\s+/)` bilan bo'linadi: awk standart ajratgichi har qanday bo'shliq ketma-ketligi va bosh/oxiridagi bo'shliqlarni e'tiborsiz qoldiradi.
    - `$7` indeks 6 (massiv 0 dan boshlanadi), `$NF` esa oxirgi maydon, ya'ni `f[f.length - 1]`. Bu xato qilinadigan joy: awk'da maydonlar 1 dan boshlanadi.
    - Kechikish sonlari satr sifatida keladi: `parseFloat` bilan songa aylantirmasangiz `+=` satrlarni ulab yuboradi.
    - Tartib ikki kalitli: `sort -k2,2nr -k1,1` ga mos ravishda avval son bo'yicha kamayish, teng bo'lsa yo'l bo'yicha. Satrlarni `<` bilan solishtirish bayt tartibini beradi, `localeCompare` esa locale'ga bog'liq natija beradi.
    - O'rtacha `(yig'indi / son).toFixed(3)`: awk `printf "%.3f"` ga mos.
  checklist:
    - "Maydonlar 1 dan emas, JS massivida 0 dan boshlanishi hisobga olinadi"
    - "11 tadan kam maydonli qatorlar tashlanadi"
    - "Kechikish `parseFloat` bilan songa aylantiriladi"
    - "Tartib: soni kamayish, teng bo'lsa yo'l bayt tartibida o'sish"
    - "O'rtacha 3 xonali kasr (`toFixed(3)`) bilan yoziladi"
---

## Muammo

Production'da nginx log'i 2 GB. Savol: qaysi API yo'li sekin, qaysi IP eng ko'p 5xx olmoqda, konfigdagi `worker_processes` ni 40 ta serverda qanday almashtirish kerak? Bu masalalarni Node.js skripti bilan ham yechish mumkin, lekin buning uchun log'ni to'liq o'qiydigan, parser yozadigan, dependency o'rnatadigan dastur kerak. Serverda esa har doim `sed` va `awk` bor. Ular ham qator-ma-qator ishlaydi va xotira sarfi kirish hajmiga bog'liq emas.

Muammo ularni "qo'lda yozilgan sehrli bir qatorli buyruq" deb qabul qilishdan boshlanadi: `sed 's/x/y/' f > f` faylni bo'sh qiladi; `awk '$9 >= 500'` sarlavha qatorini ham chop etadi; Ubuntu'da `gensub` topilmaydi; `sed -i` 40 ta konfigni yaxshi ishlagan holda buzib yuboradi, zaxirasi esa yo'q. Bu darsda ikkala dasturning ish siklini aniq o'rganamiz, shunda har bir bir qatorli buyruqni o'qib va tekshirib bo'ladi.

## Asosiy g'oya

### Ikkalasi ham "qator sikli" dasturlari

`sed` (stream editor) va `awk` ikkalasi ham bitta g'oyaga tayanadi: kirishni qator-ma-qator o'qib, har qatorga skriptni qo'llash. Skriptdagi dasturlash tili kichik, lekin to'liq: shartlar, o'zgaruvchilar, massivlar (awk'da), takrorlash. Farqi nuqtai nazarda:

- **sed** qatorni **o'zgartiradi**. Qator matn sifatida ko'riladi, asosiy amal almashtirish (`s///`), o'chirish (`d`), tanlash (`p`).
- **awk** qatorni **yozuv sifatida tahlil qiladi**. Qator maydonlarga bo'linadi, ular ustida hisoblash, to'plash, hisobot chiqarish mumkin.

Qoida: matnni tuzatish va tanlash uchun sed, ustunli ma'lumotdan hisoblash uchun awk.

### sed: pattern space sikli

sed har qator uchun uch qadam bajaradi (GNU sed qo'llanmasi, "How sed works"):

1. Keyingi qatorni **pattern space** (ishchi bufer) ga o'qiydi (oxiridagi yangi qator olib tashlanadi).
2. Skriptdagi buyruqlarni ketma-ket qo'llaydi: har buyruq o'z **manzili** (qaysi qatorlarga tegishli) bilan boshlanadi.
3. Skript tugagach, `-n` bo'lmasa, pattern space'ni chop etadi va yangi sikl boshlaydi.

Shu sababli `sed '/ERROR/p'` ERROR qatorlarini ikki marta beradi (`p` bir marta, avtomatik chop etish yana bir marta). `-n` avtomatik chop etishni o'chiradi va faqat `p` natijasi qoladi. Asosiy buyruqlar:

| Buyruq | Ma'nosi | Misol |
|---|---|---|
| `s/re/yangi/flag` | almashtirish; flag: `g` (hammasi), `p`, son (N-chi moslik), `I` (registrsiz) | `s/eski/yangi/g` |
| `d` | pattern space'ni o'chirib, yangi sikl | `/^#/d` |
| `p` | pattern space'ni chop etish | `-n '3,5p'` |
| `q` | chiqish (avval chop etadi) | `5q` |
| `a`, `i`, `c` | qatordan keyin qo'shish, oldin qo'shish, almashtirish | `1i\# header` |
| `y/abc/xyz/` | belgi-belgi almashtirish | `y/-/_/` |
| `h`, `H`, `g`, `G`, `x` | hold space (ikkinchi bufer) bilan almashish | `1!G;h;$!d` (qatorlarni teskari) |

Manzillar: `N` (qator raqami), `N,M` (oraliq), `$` (oxirgi qator), `/re/` (regex mos kelgan qatorlar), `first~step`, `!` (inkor). Bir nechta buyruqni `;` yoki `-e` bilan ketma-ket yozish mumkin.

### sed va regex: BRE, ERE

sed default'da **BRE** (basic regular expression) ishlatadi: `+`, `?`, `|`, `(`, `)` oddiy belgilar, ular maxsus bo'lishi uchun GNU kengaytmasi sifatida `\+`, `\?`, `\|`, `\(`, `\)` yozish kerak. `-E` (yoki `-r`) bilan **ERE** (extended): `+`, `?`, `|`, `()` maxsus. Real mashinada `echo 'a+b' | sed 's/a+b/Z/'` `Z` berdi, chunki BRE'da `+` oddiy belgi va `a+b` matnning o'zi topildi; `echo aab | sed 's/a\+b/Z/'` va `sed -E 's/a+b/Z/'` ikkalasi ham `Z` berdi. Nuqta har qanday belgi: `echo log.txt | sed 's/./X/g'` `XXXXXXX` berdi, chunki `.` regex'da hamma belgi; `s/\./X/g` esa faqat nuqtani almashtirdi (`logXtxt`). `s` buyrug'ining o'rniga qo'yish qismida `&` butun mos kelgan matn, `\1`..`\9` guruhlar.

### awk: shart va amal

awk dasturi `shart { amal }` qoidalaridan iborat. Har qator uchun awk shartni tekshiradi va rost bo'lsa amalni bajaradi. Shart yo'q bo'lsa amal har qatorga qo'llanadi, amal yo'q bo'lsa qator chop etiladi. Maxsus shartlar: `BEGIN` (birinchi qatordan oldin bir marta), `END` (oxirgi qatordan keyin). Qator **yozuv** (record) deyiladi va **maydon** (field) larga bo'linadi: default'da bo'shliq (har qanday ketma-ket bo'shliq) bo'yicha, `-F` yoki `FS` bilan o'zgartiriladi. Muhim o'zgaruvchilar:

| O'zgaruvchi | Ma'nosi |
|---|---|
| `$0` | butun qator |
| `$1`, `$2`, ... | maydonlar (**1 dan** boshlanadi) |
| `$NF` | oxirgi maydon |
| `NF` | qatordagi maydonlar soni |
| `NR` | shu paytgacha o'qilgan qatorlar soni |
| `FS`, `OFS` | kirish va chiqish maydon ajratgichi |
| `-v nom=qiymat` | buyruq satridan o'zgaruvchi uzatish |

Massivlar assotsiativ: `c[$1]++` hech qachon e'lon qilinmagan `c` ni yaratadi, mavjud bo'lmagan kalit 0 yoki bo'sh satrdan boshlanadi. Bu "bitta o'tishda guruhlab sanash" ning asosi: `sort | uniq -c` ning saralashsiz muqobili (10-dars).

## Chuqurroq: son va satr, in-place tahrir, mawk va gawk

### awk'da solishtirish: strnum

awk'da hamma qiymat satr, lekin kirishdan kelgan maydon (`$1`, `getline`, `-v` bilan) son ko'rinishida bo'lsa **strnum**, ya'ni son kabi solishtiriladi. Qoida (POSIX va gawk qo'llanmasi): ikkala tomon son yoki strnum bo'lsa son bilan, aks holda satr bilan solishtiriladi. Shu sababli `echo "10 9" | awk '{print ($1 > $2), ("10" > "9")}'` `1 0` beradi: maydonlar son, qo'shtirnoqli literallar satr ("10" < "9" leksikografik). Tuzoq: `awk '$9 >= 500'` da 9-maydon "status" kabi matn bo'lsa (sarlavha qatori), solishtirish satr bilan ketadi va `"status" >= "500"` rost. Mashinada `echo "a b c d e f g h status" | awk '$9 >= 500 {print "bosildi"}'` aynan shuni chop etdi. Davosi: sarlavhani `NR > 1` bilan o'tkazish yoki `$9 + 0` bilan songa majburlash.

### sed -i va nega xavfli

`sed -i` faylni "joyida" o'zgartiradi: aslida yangi vaqtinchalik fayl yaratib, natijani yozadi va asl nomga `rename` qiladi (yo'l o'zgarmaydi, lekin **inode o'zgaradi**, shuning uchun hard link'lar va ochiq descriptor'lar eski faylda qoladi, 8 va 9-darslar). Xavflar:

- Zaxira yo'q: xato regex butun faylni bir zumda buzadi. `-i.bak` eski nusxani `app.conf.bak` ga saqlaydi.
- Ko'p faylga qo'llanganda (`sed -i ... *.conf`) bitta xato hammasini buzadi: avval `-n` va `p`, yoki `diff <(sed ...) fayl` bilan natijani ko'ring.
- Symlink: `-i` odatda symlink'ni o'zini oddiy faylga almashtiradi (`--follow-symlinks` kerak).

Real misol, konfig tahriri `-i.bak` bilan va `diff`:

```bash
sed -i.bak -E 's/^worker_processes .*/worker_processes 4;/; s|^upstream_host .*|upstream_host db.internal:5432;|' app.conf
diff app.conf.bak app.conf
```

```text
2c2
< worker_processes 2;
---
> worker_processes 4;
6c6
< upstream_host 10.0.0.5:5432;
---
> upstream_host db.internal:5432;
```

Ikkita `s` buyrug'i `;` bilan ulangan. Ikkinchisida ajratgich `|`, shuning uchun `/` yo'ldagi belgilar qochirishsiz yoziladi. `diff` faqat 2 va 6-qatorlar o'zgarganini ko'rsatdi: zaxira fayl bo'lgani uchun xato bo'lsa qaytarish mumkin. Bundan tashqari sed izohsiz va bo'sh qatorlarni yig'ishtirishda ham ishlatiladi: `sed '/^#/d;/^$/d' app.conf` izoh va bo'sh qatorlarni tashlab faqat 4 ta ishchi qatorni qoldirdi (`worker_processes`, `listen`, `upstream_host`, `log_level`).

### mawk, gawk va portativlik

`awk` nomi bitta dastur emas. Ubuntu'da `/usr/bin/awk -> /etc/alternatives/awk` va bu mashinada u **mawk 1.3.4** (tez, kichik), gawk o'rnatilmagan. gawk ko'p kengaytma qo'shgan: `gensub`, `asort`, `PROCINFO`, `strftime`, ko'p o'lchamli massivlar ustidagi qo'shimchalar. mawk bularni bilmaydi. Mashinada:

```bash
awk 'BEGIN{print gensub(/a/,"b","g","aaa")}'
awk 'BEGIN { n = split("c b a", arr); asort(arr) }'
awk 'BEGIN{a[1];a[2]; print length(a)}'
```

```text
awk: line 2: function gensub never defined
awk: line 2: function asort never defined
2
```

`gensub` va `asort` mawk'da yo'q (xato xabari "never defined"), `length(massiv)` esa mawk 1.3.4 da ishlaydi. Portativ yozish qoidasi: faqat POSIX funksiyalari (`sub`, `gsub`, `match`, `split`, `substr`, `index`, `length`, `sprintf`, `tolower`, `toupper`) ni ishlating, tartiblash uchun chiqishni `sort` ga bering. Shebang'da realizatsiyani aniq yozish (`#!/usr/bin/gawk -f`) ham mumkin, lekin o'sha serverga gawk o'rnatilgan bo'lishi kerak (16-dars).

## Misol: sed va awk sikli modelda

Birinchi laboratoriya sed siklini modellaydi: pattern space, manzil, `s`, `d`, `p`, `q`, `-n`. Kirish haqiqiy nginx log shakli (12 qator). Quyidagi buyruqlar real sed bilan ham ishga tushirilgan, natijalari bir xil:

```os run
const log = `203.0.113.7 - - [15/Dec/2026:10:00:01 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.012
198.51.100.23 - - [15/Dec/2026:10:00:02 +0000] "GET /api/v1/devices/118 HTTP/1.1" 200 812 0.034
203.0.113.7 - - [15/Dec/2026:10:00:03 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.011
192.0.2.55 - - [15/Dec/2026:10:00:04 +0000] "POST /api/v1/telemetry HTTP/1.1" 500 91 0.870
203.0.113.7 - - [15/Dec/2026:10:00:05 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.013
198.51.100.23 - - [15/Dec/2026:10:00:06 +0000] "GET /api/v1/devices/119 HTTP/1.1" 404 45 0.009
192.0.2.55 - - [15/Dec/2026:10:00:07 +0000] "POST /api/v1/telemetry HTTP/1.1" 500 91 0.910
203.0.113.9 - - [15/Dec/2026:10:00:08 +0000] "GET /healthz HTTP/1.1" 200 2 0.001
203.0.113.7 - - [15/Dec/2026:10:00:09 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.012
198.51.100.23 - - [15/Dec/2026:10:00:10 +0000] "GET /api/v1/devices/118/track HTTP/1.1" 200 20480 0.212
192.0.2.55 - - [15/Dec/2026:10:00:11 +0000] "POST /api/v1/telemetry HTTP/1.1" 502 150 1.502
203.0.113.9 - - [15/Dec/2026:10:00:12 +0000] "GET /healthz HTTP/1.1" 200 2 0.001`.split("\n");

// sed: har qator pattern space'ga olinadi, buyruqlar ketma-ket qo'llanadi, oxirida (-n bo'lmasa) chop etiladi.
type Cmd = { a?: number | RegExp | "$"; b?: number; kind: string; re?: RegExp; rep?: string; g?: boolean; p?: boolean };
function parse(script: string): Cmd[] {
  return script.split(";").map((part) => {
    const m = part.trim().match(/^(?:(\d+)(?:,(\d+))?|\/(.*?)\/|(\$))?(s\/(.*?)\/(.*?)\/([gp]*)|[pdq])$/)!;
    const c: Cmd = { kind: m[5][0] };
    if (m[1]) { c.a = +m[1]; if (m[2]) c.b = +m[2]; } else if (m[3]) c.a = new RegExp(m[3]); else if (m[4]) c.a = "$";
    if (c.kind === "s") { c.re = new RegExp(m[6], m[8].includes("g") ? "g" : ""); c.rep = m[7].replace(/\\(\d)/g, "$$$1").replace(/&/g, "$$&"); c.p = m[8].includes("p"); }
    return c;
  });
}
function sed(script: string, lines: string[], o: { n?: boolean } = {}): string[] {
  const cmds = parse(script), out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    let ps = lines[i], drop = false, quit = false;
    for (const c of cmds) {
      const hit = c.a === undefined || (typeof c.a === "number" ? i + 1 >= c.a && i + 1 <= (c.b ?? c.a) : c.a === "$" ? i === lines.length - 1 : c.a.test(ps));
      if (!hit) continue;
      if (c.kind === "d") { drop = true; break; }
      if (c.kind === "p") out.push(ps);
      if (c.kind === "q") { quit = true; break; }
      if (c.kind === "s") { const r = ps.replace(c.re!, c.rep!); if (r !== ps) { ps = r; if (c.p) out.push(ps); } }
    }
    if (!drop && !o.n) out.push(ps);
    if (quit) break;
  }
  return out;
}
const short = (ls: string[]) => ls.map((l) => l.slice(0, 66));
console.log("sed -n '3,5p':\n" + short(sed("3,5p", log, { n: true })).join("\n"));
console.log("\nsed -n '/ 5[0-9][0-9] /p' (qatorlar soni):", sed("/ 5[0-9][0-9] /p", log, { n: true }).length);
console.log("\nsed 's/^[0-9.]*/<ip>/' | head:\n" + short(sed("s/^[0-9.]*/<ip>/", log).slice(0, 2)).join("\n"));
console.log("\nsed '5q' qatorlar soni:", sed("5q", log).length);
```

```text
sed -n '3,5p':
203.0.113.7 - - [15/Dec/2026:10:00:03 +0000] "POST /api/v1/telemet
192.0.2.55 - - [15/Dec/2026:10:00:04 +0000] "POST /api/v1/telemetr
203.0.113.7 - - [15/Dec/2026:10:00:05 +0000] "POST /api/v1/telemet

sed -n '/ 5[0-9][0-9] /p' (qatorlar soni): 3

sed 's/^[0-9.]*/<ip>/' | head:
<ip> - - [15/Dec/2026:10:00:01 +0000] "POST /api/v1/telemetry HTTP
<ip> - - [15/Dec/2026:10:00:02 +0000] "GET /api/v1/devices/118 HTT

sed '5q' qatorlar soni: 5
```

Birinchi chiqish (3,4,5-qatorlar) real `sed -n '3,5p' access.log` bilan bir xil qatorlarni beradi, 5xx qatorlari soni 3 (real chiqishda ham uch qator). `s/^[0-9.]*/<ip>/` boshidagi IP'ni yashiradi: manzilni anonimlashtirish uchun foydali. `5q` esa 5-qatorni chop etib to'xtaydi va oxirigacha o'qimaydi: katta faylning boshini ko'rish uchun `head` bilan bir xil g'oya, lekin sed qolgan qatorlarni o'qimaydi. Model chegarasi: faqat `s`, `p`, `d`, `q`, raqam, oraliq, `$` va `/re/` manzillari, hold space yo'q, regex JavaScript dialektida (ERE'ga yaqin). Real sed'da BRE default.

Endi awk sikli. Model har qatorni maydonlarga bo'ladi, `$[0]` butun qator, `$[i]` i-maydon, `NR` va `NF` ni beradi. Beshta real awk buyrug'ini bir xil kirishda takrorlaymiz:

```os run
const log = `203.0.113.7 - - [15/Dec/2026:10:00:01 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.012
198.51.100.23 - - [15/Dec/2026:10:00:02 +0000] "GET /api/v1/devices/118 HTTP/1.1" 200 812 0.034
203.0.113.7 - - [15/Dec/2026:10:00:03 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.011
192.0.2.55 - - [15/Dec/2026:10:00:04 +0000] "POST /api/v1/telemetry HTTP/1.1" 500 91 0.870
203.0.113.7 - - [15/Dec/2026:10:00:05 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.013
198.51.100.23 - - [15/Dec/2026:10:00:06 +0000] "GET /api/v1/devices/119 HTTP/1.1" 404 45 0.009
192.0.2.55 - - [15/Dec/2026:10:00:07 +0000] "POST /api/v1/telemetry HTTP/1.1" 500 91 0.910
203.0.113.9 - - [15/Dec/2026:10:00:08 +0000] "GET /healthz HTTP/1.1" 200 2 0.001
203.0.113.7 - - [15/Dec/2026:10:00:09 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.012
198.51.100.23 - - [15/Dec/2026:10:00:10 +0000] "GET /api/v1/devices/118/track HTTP/1.1" 200 20480 0.212
192.0.2.55 - - [15/Dec/2026:10:00:11 +0000] "POST /api/v1/telemetry HTTP/1.1" 502 150 1.502
203.0.113.9 - - [15/Dec/2026:10:00:12 +0000] "GET /healthz HTTP/1.1" 200 2 0.001`.split("\n");

// awk: har qator yozuv (record), bo'shliq bo'yicha maydonlarga bo'linadi; $[0] butun qator, $[i] i-maydon.
type Rec = { NR: number; NF: number; $: string[] };
function awk(lines: string[], prog: { begin?: () => void; rule: (r: Rec) => void; end?: (NR: number) => void }, FS?: string) {
  prog.begin?.();
  lines.forEach((line, i) => {
    const f = FS ? line.split(FS) : line.trim().split(/\s+/);
    prog.rule({ NR: i + 1, NF: f.length, $: [line, ...f] });
  });
  prog.end?.(lines.length);
}
const num = (s: string) => parseFloat(s) || 0;

console.log("# awk '$9 >= 500 {print NR\": \"$1, $9, $NF}'");
awk(log, { rule: (r) => { if (num(r.$[9]) >= 500) console.log(`${r.NR}: ${r.$[1]} ${r.$[9]} ${r.$[r.NF]}`); } });

console.log("\n# awk '{c[$1]++} END {for (k in c) print c[k], k}' | sort -rn");
const c: Record<string, number> = {};
awk(log, { rule: (r) => { c[r.$[1]] = (c[r.$[1]] ?? 0) + 1; }, end: () => {
  Object.entries(c).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? 1 : -1)).forEach(([k, n]) => console.log(n, k));
} });

console.log("\n# awk '{b[$7]+=$10} END {for (k in b) printf \"%-28s %d\\n\", k, b[k]}' | sort");
const b: Record<string, number> = {};
awk(log, { rule: (r) => { b[r.$[7]] = (b[r.$[7]] ?? 0) + num(r.$[10]); }, end: () => {
  for (const k of Object.keys(b).sort()) console.log(k.padEnd(28), b[k]);
} });

console.log("\n# awk -v min=0.2 '$NF > min {n++; s+=$NF} END {printf \"slow=%d avg=%.3f\\n\", n, s/n}'");
let n = 0, s = 0;
awk(log, { rule: (r) => { if (num(r.$[r.NF]) > 0.2) { n++; s += num(r.$[r.NF]); } }, end: () => console.log(`slow=${n} avg=${(s / n).toFixed(3)}`) });

console.log("\n# awk -F'\"' '{print $2}' (birinchi 2 qator)");
awk(log.slice(0, 2), { rule: (r) => console.log(r.$[2]) }, '"');
```

```text
# awk '$9 >= 500 {print NR": "$1, $9, $NF}'
4: 192.0.2.55 500 0.870
7: 192.0.2.55 500 0.910
11: 192.0.2.55 502 1.502

# awk '{c[$1]++} END {for (k in c) print c[k], k}' | sort -rn
4 203.0.113.7
3 198.51.100.23
3 192.0.2.55
2 203.0.113.9

# awk '{b[$7]+=$10} END {for (k in b) printf "%-28s %d\n", k, b[k]}' | sort
/api/v1/devices/118          812
/api/v1/devices/118/track    20480
/api/v1/devices/119          45
/api/v1/telemetry            332
/healthz                     4

# awk -v min=0.2 '$NF > min {n++; s+=$NF} END {printf "slow=%d avg=%.3f\n", n, s/n}'
slow=4 avg=0.873

# awk -F'"' '{print $2}' (birinchi 2 qator)
POST /api/v1/telemetry HTTP/1.1
GET /api/v1/devices/118 HTTP/1.1
```

Hamma beshta natija real mawk chiqishi bilan mos. 5xx qatorlari `NR` raqami bilan (4, 7, 11). `c[$1]++` hisoblagich: 4 ta `203.0.113.7`, so'ng 3 va 3. Uchinchi blok `printf "%-28s %d"` shakli: `%-28s` chapga tekislangan 28 belgilik ustun, `%d` butun son. To'rtinchisi `-v min=0.2` bilan o'zgaruvchi uzatadi: `0.2` dan sekin 4 so'rov va o'rtacha `0.873` (`printf "%.3f"`). Oxirgisi `-F'"'`: ajratgich qo'shtirnoq, shuning uchun `$2` butun so'rov qatori (`POST /api/v1/telemetry HTTP/1.1`). Aynan shu usul bilan bo'shliq ichida bo'lgan maydonlarni ajratish mumkin. Model chegarasi: `END` bloki hamma qatorlardan keyin ishlaydi, `for (k in c)` o'rniga biz kalitlarni tartiblab chiqardik, chunki real awk tartibi aniqlanmagan.

### Mashq: yo'l bo'yicha kechikish hisoboti

Real awk buyrug'ining TypeScript ekvivalentini yozing. Starter faqat yo'l bo'yicha sonni hisoblaydi: o'rtachani chiqarmaydi, nosoz qatorlarni tashlamaydi va tartiblamaydi.

```os run
const log = `203.0.113.7 - - [15/Dec/2026:10:00:01 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.012
198.51.100.23 - - [15/Dec/2026:10:00:02 +0000] "GET /api/v1/devices/118 HTTP/1.1" 200 812 0.034
203.0.113.7 - - [15/Dec/2026:10:00:03 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.011
192.0.2.55 - - [15/Dec/2026:10:00:04 +0000] "POST /api/v1/telemetry HTTP/1.1" 500 91 0.870
203.0.113.7 - - [15/Dec/2026:10:00:05 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.013
198.51.100.23 - - [15/Dec/2026:10:00:06 +0000] "GET /api/v1/devices/119 HTTP/1.1" 404 45 0.009
192.0.2.55 - - [15/Dec/2026:10:00:07 +0000] "POST /api/v1/telemetry HTTP/1.1" 500 91 0.910
203.0.113.9 - - [15/Dec/2026:10:00:08 +0000] "GET /healthz HTTP/1.1" 200 2 0.001
203.0.113.7 - - [15/Dec/2026:10:00:09 +0000] "POST /api/v1/telemetry HTTP/1.1" 204 0 0.012
198.51.100.23 - - [15/Dec/2026:10:00:10 +0000] "GET /api/v1/devices/118/track HTTP/1.1" 200 20480 0.212
192.0.2.55 - - [15/Dec/2026:10:00:11 +0000] "POST /api/v1/telemetry HTTP/1.1" 502 150 1.502
203.0.113.9 - - [15/Dec/2026:10:00:12 +0000] "GET /healthz HTTP/1.1" 200 2 0.001`.split("\n");

// awk '{c[$7]++; t[$7]+=$NF} END {for (k in c) printf "%s %d %.3f\n", k, c[k], t[k]/c[k]}' | sort -k2,2nr -k1,1
// Har yo'l uchun "yo'l soni o'rtacha" qatori: soni kamayish tartibida, teng bo'lsa yo'l alifbo (bayt) tartibida.
// 11 tadan kam maydonli qatorlar (awk'da NF < 11) tashlanadi; o'rtacha 3 xonali kasr bilan.
function latencyByPath(lines: string[]): string[] {
  // TODO: har qatorni maydonlarga bo'ling ($7 - yo'l, $NF - vaqt), NF < 11 bo'lsa o'tkazib yuboring,
  // yo'l bo'yicha son va yig'indini to'plang, o'rtachani toFixed(3) bilan yozing va tartiblang.
  const count: Record<string, number> = {};
  for (const l of lines) {
    const f = l.trim().split(/\s+/);
    count[f[6]] = (count[f[6]] ?? 0) + 1;
  }
  return Object.entries(count).map(([p, n]) => `${p} ${n}`);
}

console.log(latencyByPath(log).join("\n"));
```

```os test
const expectLog = [
  "/api/v1/telemetry 7 0.476",
  "/healthz 2 0.001",
  "/api/v1/devices/118 1 0.034",
  "/api/v1/devices/118/track 1 0.212",
  "/api/v1/devices/119 1 0.009",
];
const mk = (path: string, t: string) => `10.0.0.1 - - [15/Dec/2026:10:00:00 +0000] "GET ${path} HTTP/1.1" 200 5 ${t}`;
check("darsdagi log: real awk va sort chiqishi bilan bir xil", () => JSON.stringify(latencyByPath(log)) === JSON.stringify(expectLog));
check("nosoz (11 tadan kam maydonli) qatorlar tashlanadi", () => JSON.stringify(latencyByPath(["bad line", mk("/a", "0.100"), ""])) === JSON.stringify(["/a 1 0.100"]));
check("o'rtacha 3 xonali kasr: 0.100 va 0.200 -> 0.150", () => latencyByPath([mk("/a", "0.100"), mk("/a", "0.200")])[0] === "/a 2 0.150");
check("tartib: soni kamayish, teng bo'lsa yo'l alifbo tartibida", () => {
  const r = latencyByPath([mk("/c", "0.1"), mk("/b", "0.1"), mk("/a", "0.1"), mk("/c", "0.1"), mk("/b", "0.1")]);
  return JSON.stringify(r.map((x) => x.split(" ")[0])) === JSON.stringify(["/b", "/c", "/a"]);
});
check("bir nechta bo'shliq va oxiridagi bo'shliq maydonni buzmaydi", () => {
  const l = '1.1.1.1  -   -  [x +0]  "GET /z HTTP/1.1"  200  5   0.250   ';
  return JSON.stringify(latencyByPath([l])) === JSON.stringify(["/z 1 0.250"]);
});
check("bo'sh kirish bo'sh natija beradi", () => latencyByPath([]).length === 0);
```

Testlar sizning funksiyangizni real awk natijasi, nosoz qator va ko'p bo'shliq holatlarida tekshiradi. Yechimdagi muhim joy: JavaScript massivi 0 dan, awk maydonlari 1 dan boshlanadi (`$7` bu `f[6]`).

## Qachon qo'llamaslik kerak

- **Tuzilmali formatni sed/awk bilan tahrirlamang.** JSON, YAML, XML, ichma-ich konfiglar uchun regex mo'rt. `jq`, `yq` yoki tegishli kutubxona ishlating. `sed` bir qatorli kalit=qiymat konfiglar uchun yaxshi.
- **Murakkab qadamlar uchun bir qatorli buyruqni cho'zmang.** Agar awk dasturi 10+ qatorli yoki uch o'lchamli massivli bo'lsa, uni fayl (`awk -f`) yoki Node.js/Python skripti qiling: test qilish va o'qish oson.
- **Faylni o'zining ustiga yo'naltirmang.** `sed ... f > f` faylni bo'sh qiladi (9-dars). `-i` yoki `mktemp` va `mv`.
- **`-i` ni zaxirasiz production'da ishlatmang.** `-i.bak` yoki versiyalash (git, konfiguratsiya menejeri) ostida. Ko'p faylga qo'llashdan oldin `-n` va `p` bilan quruq sinab ko'ring.
- **Locale va Unicode'ga tayanmang.** `sed 's/./X/g'` va awk `length`, `substr` realizatsiya va locale'ga qarab baytlar yoki belgilar bilan ishlaydi. Ko'p tilli ma'lumotda `LC_ALL=C.UTF-8` ni aniq belgilang va natijani sinab ko'ring.
- **CSV'ni oddiy `-F,` bilan tahlil qilmang.** Qo'shtirnoqli maydonlardagi vergul ajratgich bo'lib qoladi. CSV uchun maxsus parser kerak.

## Production'da

- **Log tahlili:** `awk '$9 >= 500 {c[$7]++} END {for (p in c) print c[p], p}' access.log | sort -rn | head` bitta o'tishda xatolar bo'yicha top. Katta fayl uchun `LC_ALL=C awk` tezroq (baytlar bilan ishlaydi).
- **Kechikish taqsimoti:** awk bilan jami va o'rtacha oson, lekin percentile uchun saralash kerak: `awk '{print $NF}' | sort -n | awk '{a[NR]=$1} END {print a[int(NR*0.95)]}'`. Aniqlik kerak bo'lsa log'ni tahlil qiluvchi vosita ishlating.
- **Konfig boshqaruvi:** `sed -i.bak` va `diff` bilan o'zgarishni ko'rsating; ko'p serverga tarqatishdan oldin bitta serverda sinang. Idempotentlik uchun `grep -q` bilan shartlang. Ansible kabi vositalarning `lineinfile` si aynan shu ishni xavfsizroq qiladi.
- **Realizatsiyani bilish:** `ls -l /usr/bin/awk` va `awk -W version` (mawk) yoki `awk --version` (gawk). CI va production farq qilsa, gawk'ga xos skript yiqiladi.
- **Chiqishni tekshirish:** skript natijasini `| head` bilan kesishdan oldin `set -o pipefail` ta'sirini eslang (SIGPIPE, 10-dars).

## Xulosa

- sed qatorni pattern space'ga olib, buyruqlarni qo'llaydi va (`-n` bo'lmasa) chop etadi; manzil buyruq qaysi qatorlarga tegishli ekanini belgilaydi. `/ERROR/p` `-n` siz ikki marta chop etadi.
- sed default'da BRE (`\+`, `\|`), `-E` bilan ERE; `s` ning ajratgichi ixtiyoriy belgi (`s|a|b|`). `sed -i` inode'ni almashtiradi, zaxira uchun `-i.bak`, `sed f > f` esa faylni bo'sh qiladi.
- awk `shart { amal }` qoidalari bilan ishlaydi: maydonlar 1 dan (`$1`, `$NF`), `NR`, `NF`, `BEGIN`/`END`, assotsiativ massivlar. Bitta o'tishda guruhlab sanash va yig'ish uchun mos.
- awk solishtirishi strnum qoidasiga bo'ysunadi: son ko'rinishidagi maydon son kabi, boshqasi satr kabi (sarlavha qatori tuzog'i). `for (k in c)` tartibi kafolatlanmagan.
- Ubuntu'da `awk` mawk: `gensub`, `asort` yo'q. Portativ skript POSIX funksiyalari bilan yoziladi yoki gawk aniq chaqiriladi.
