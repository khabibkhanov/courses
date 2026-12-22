---
n: 12
slug: bash-expansion
title: "Bash: o'zgaruvchilar, quoting va expansion tartibi"
summary: "Bash buyruq qatorini bajarishdan oldin uni bir necha bosqichda qayta yozadi: brace expansion, tilde, parametr va buyruq kengaytmasi, word splitting, pathname expansion (globbing) va quote removal. Dars shu tartibni, qo'shtirnoq va bitta tirnoqning har bosqichga ta'sirini, IFS qoidalarini, \"$@\" va $* farqini hamda bo'sh o'zgaruvchi `rm -rf $DIR/*` ni butun diskka qaratib yuboradigan xavfni ko'rsatadi. Laboratoriyada kengaytma tartibi TypeScript'da modellanadi, real bash chiqishi (`set -x`, printf) bilan solishtiriladi va IFS bo'yicha bo'lish funksiyasi yoziladi."
duration: 55
sources:
  - id: bash-manual
    note: "Shell Expansions bo'limi: kengaytma tartibi, brace, tilde, parametr, buyruq va arifmetik kengaytma, word splitting, pathname expansion, quote removal; Quoting bo'limi: escape, bitta va qo'sh tirnoq"
  - id: posix
    note: "Shell Command Language: token tanish, quoting, parametr kengaytmasi, field splitting va IFS qoidalari (bash'dagi brace kengaytmasi POSIX'da yo'q)"
quiz:
  - q: "Skriptda `DIR=\"\"` bo'sh qoldi (konfig o'qilmadi), keyin `rm -rf $DIR/*` bajarildi. Nima bo'ladi?"
    options:
      - "Hech narsa: bo'sh o'zgaruvchi qatnashgan so'z tashlanadi va `rm` argumentsiz qoladi"
      - "bash bo'sh `DIR` ni aniqlanmagan deb topib, buyruqni xato bilan to'xtatadi"
      - "`$DIR/*` `/*` ga aylanadi va `rm` ildizdagi hamma narsani o'chirmoqchi bo'ladi"
      - "Glob bo'sh yo'lni joriy katalog deb oladi: faqat shu katalogdagi fayllar o'chadi"
    answer: 2
    explain: "Bo'sh o'zgaruvchi `$DIR/*` da hech narsaga kengayadi, qolgan `/*` esa ildiz katalogdagi hamma narsaga mos keladi. Bu darsning real tajribasida `set -- $DIR/*` 26 ta so'z berdi, birinchisi `/bin`. `${DIR:?xabar}` o'zgaruvchi bo'sh bo'lsa skriptni to'xtatadi."
  - q: "`u=\"\"` bo'lganda `[ $u = y ]` nega `[: =: unary operator expected` xatosini beradi?"
    options:
      - "`=` operatori `[` ichida ishlamaydi: satrlar uchun `==` yozilishi shart"
      - "Bo'sh `$u` yo'qoladi va `[` ga faqat `=` hamda `y` yetib boradi"
      - "`y` qo'shtirnoqsiz, `[` uni aniqlanmagan o'zgaruvchi deb qidiradi"
      - "Bo'sh `$u` ni `[` son 0 deb oladi, `=` esa sonlarni solishtira olmaydi"
    answer: 1
    explain: "Word splitting bo'sh qiymatdan nol ta so'z hosil qiladi, shuning uchun `[` uchta emas ikkita argument oladi. `[ \"$u\" = y ]` to'g'ri ishlaydi (chiqish kodi 1, xatosiz). `[[ $u = y ]]` kalit so'zi word splitting qilmaydi."
  - q: "`n=3; echo {1..$n}` nima chop etadi va nega?"
    options:
      - "`1 2 3`: bash avval `$n` ni 3 ga almashtiradi, keyin oraliqni ochadi"
      - "`1..3`: `$n` almashtiriladi, jingalak qavslar esa olib tashlanadi"
      - "Xato: brace expansion ichida o'zgaruvchi yozish sintaksisda taqiqlangan"
      - "`{1..3}`: brace expansion `$n` almashtirilishidan oldin bajariladi"
    answer: 3
    explain: "Kengaytma tartibi: brace, tilde, parametr, buyruq va arifmetik, word splitting, pathname, quote removal. Brace expansion `$n` dan oldin ishlaydi. Bu mashinada `echo {1..$n}` aynan `{1..3}` berdi, `eval echo {1..$n}` esa `1 2 3`."
  - q: "`f \"a b\" c` funksiyasi ichida qaysi shakl argumentlarni aynan ikki so'z (`a b` va `c`) sifatida uzatadi?"
    options:
      - "`\"$@\"`, qo'shtirnoq ichidagi @"
      - "`$*`, ya'ni qo'shtirnoqsiz yulduzcha shakli"
      - "`$@`, qo'shtirnoqsiz @"
      - "`\"$*\"`, qo'shtirnoqli *"
    answer: 0
    explain: "`\"$@\"` har argumentni alohida so'z qiladi (`<a b><c>`). `\"$*\"` hammasini bitta so'zga yopishtiradi (`<a b c>`), qo'shtirnoqsiz `$*` va `$@` esa qayta bo'linib uchta so'z beradi (`<a><b><c>`)."
  - q: "`IFS=:` bo'lganda `w=\"a::b:\"; printf '<%s>' $w` nechta maydon beradi?"
    options:
      - "Bitta: `<a::b:>`, chunki IFS qo'shtirnoqsiz `$w` ga ta'sir qilmaydi"
      - "To'rtta: `<a><><b><>`, chunki oxirgi `:` ham bo'sh maydon ochadi"
      - "Ikkita: `<a><b>`, chunki ketma-ket kelgan `:` lar birlashib ketadi"
      - "Uchta: `<a><><b>`, chunki oxirgi `:` qo'shimcha bo'sh maydon bermaydi"
    answer: 3
    explain: "IFS bo'shliq belgilari (probel, tab, yangi qator) ketma-ket kelsa birlashadi, boshqa belgilar esa birlashmaydi: `a::b:` da ikki `:` orasida bo'sh maydon bor. Oxiridagi bitta ajratgich qo'shimcha bo'sh maydon bermaydi. Real bash ham `<a><><b>` berdi."
  - q: "`echo '$HOME' \"$HOME\" \\$HOME` ni qaysi tavsif to'g'ri ifodalaydi?"
    options:
      - "Uchalasi ham `/root` beradi: tirnoq va `\\` faqat bo'shliqlarga ta'sir qiladi, `$` ga emas"
      - "`'...'` hech narsani kengaytirmaydi, `\"...\"` `$` ni kengaytiradi, `\\` belgini qochiradi"
      - "`'...'` `$` ni kengaytiradi, `\"...\"` va `\\` esa matnni o'zgarishsiz holicha qoldiradi"
      - "`\"$HOME\"` kengayadi, `'$HOME'` va `\\$HOME` esa yopilmagan o'zgaruvchi sifatida xato beradi"
    answer: 1
    explain: "Quoting kengaytmalarni bosqichma-bosqich o'chiradi: bitta tirnoq hammasini, qo'sh tirnoq esa `$`, backtick va `\\` dan tashqari hammasini. Shu sababli `\"$v\"` bitta so'z qoladi, `$v` esa bo'linadi."
task:
  title: "IFS bo'yicha word splitting"
  prompt: |
    `splitFields(value, ifs)` funksiyasini yozing: bash kengaytma natijasini (qo'shtirnoqsiz `$w`) IFS bo'yicha maydonlarga bo'ladi. Standart IFS bo'shliq, tab va yangi qatordan iborat.

    Qoidalar (real bash 5.2 bilan tekshirilgan):

    1. IFS belgilari ikki xil: bo'shliq belgilari (probel, tab, yangi qator) va boshqalari (masalan `:`).
    2. Maydonlar orasidagi bo'shliq belgilari ketma-ket kelsa bitta ajratgich hisoblanadi, bosh va oxiridagi bo'shliqlar tashlanadi.
    3. Bo'shliq bo'lmagan IFS belgisi har biri alohida chegara: `a::b` ikki `:` orasida bo'sh maydon beradi. Boshdagi ajratgich bo'sh birinchi maydon beradi, oxirgi ajratgich esa qo'shimcha bo'sh maydon bermaydi.
    4. Bo'shliq belgisi bilan o'ralgan bitta bo'shliqsiz ajratgich (`a : b`) bitta chegara hisoblanadi.
    5. IFS bo'sh satr bo'lsa bo'lish bo'lmaydi: qiymat o'zi bitta maydon (bo'sh qiymat esa nol maydon).

    Tekshiruv: testlar real bash chiqishlarini solishtiradi.
  lang: ts
  starter: |
    // Bash word splitting: kengaytma natijasi (masalan $w qiymati) IFS bo'yicha maydonlarga bo'linadi.
    // Hozirgi versiya IFS'ni e'tiborsiz qoldiradi va har qanday bo'shliq bo'yicha bo'ladi.
    function splitFields(value: string, ifs: string = " \t\n"): string[] {
      return value.split(/\s+/);
    }

    console.log(JSON.stringify(splitFields(" a  b ")));
    console.log(JSON.stringify(splitFields("a::b:", ":")));
    console.log(JSON.stringify(splitFields("a b", "")));
  solution: |
    // Bash word splitting: kengaytma natijasi (masalan $w qiymati) IFS bo'yicha maydonlarga bo'linadi.
    function splitFields(value: string, ifs: string = " \t\n"): string[] {
      if (ifs === "") return value === "" ? [] : [value];     // IFS bo'sh: bo'linmaydi
      const isWs = (c: string) => (c === " " || c === "\t" || c === "\n") && ifs.includes(c);
      const isSep = (c: string) => ifs.includes(c) && !isWs(c);
      const out: string[] = [];
      let i = 0;
      while (i < value.length && isWs(value[i])) i++;          // bosh bo'shliqlar tashlanadi
      while (i < value.length) {
        let f = "";
        while (i < value.length && !ifs.includes(value[i])) f += value[i++];
        out.push(f);                                           // maydon (bo'sh bo'lishi mumkin)
        if (i >= value.length) break;
        while (i < value.length && isWs(value[i])) i++;        // maydondan keyingi bo'shliqlar
        if (i < value.length && isSep(value[i])) {             // bitta bo'shliqsiz ajratgich
          i++;
          while (i < value.length && isWs(value[i])) i++;
        }
      }
      return out;
    }

    console.log(JSON.stringify(splitFields(" a  b ")));
    console.log(JSON.stringify(splitFields("a::b:", ":")));
    console.log(JSON.stringify(splitFields("a b", "")));
  solutionNotes: |
    - Algoritm bash qoidasiga mos: avval bosh bo'shliqlar tashlanadi, so'ng har sikl bitta maydonni o'qiydi (ajratgichgacha), keyin ajratgich qismini iste'mol qiladi: bo'shliqlar, ixtiyoriy bitta bo'shliqsiz belgi, yana bo'shliqlar.
    - Oxirgi maydondan keyingi ajratgich keyingi bo'sh maydonni yaratmaydi, chunki sikl `i >= value.length` bo'lganda to'xtaydi. Shu sababli `a::b:` uch maydon beradi, `,,` esa ikki bo'sh maydon.
    - Faqat bo'shliqdan iborat qiymat (`"  "`) bosh bo'shliqlarni tashlagach tugaydi va nol maydon beradi. Bo'sh qiymat ham nol maydon: shu sababli qo'shtirnoqsiz bo'sh `$w` argument sifatida yo'qoladi.
    - IFS ichida bo'shliq belgisi bo'lmasa (`:`), probel oddiy belgi: `a b` bo'linmaydi. Shuning uchun `isWs` IFS tarkibini ham tekshiradi.
    - `value.split(/\s+/)` xato: u IFS ni e'tiborsiz qoldiradi va bosh/oxirgi bo'sh satrlarni qaytaradi.
  checklist:
    - "Bo'shliq IFS belgilari birlashadi, bosh va oxirida tashlanadi"
    - "Bo'shliq bo'lmagan IFS belgisi har biri chegara (`a::b` o'rtada bo'sh maydon)"
    - "Oxirgi ajratgich qo'shimcha bo'sh maydon bermaydi, boshdagisi beradi"
    - "Bo'shliq bilan o'ralgan bitta bo'shliqsiz ajratgich bitta chegara"
    - "Bo'sh IFS bo'lishni o'chiradi, bo'sh qiymat nol maydon beradi"
---

## Muammo

Tipik uchta hodisa. Tozalash skriptida `rm -rf $BUILD_DIR/*` yozilgan: konfig yuklanmasa `BUILD_DIR` bo'sh qoladi va buyruq ildiz katalog ostidagi hamma narsani o'chirishga urinadi. Boshqa skriptda `cp $src $dst` fayl nomida probel bo'lsa uch argument oladi. Uchinchisida `[ $x = y ]` o'zgaruvchi bo'sh bo'lganda `unary operator expected` xatosi bilan yiqiladi. Uchalasi bitta sababdan: bash buyruq qatorini ko'rgan holatda emas, bir necha bosqichda **qayta yozilgan** holatda bajaradi va o'quvchi bu bosqichlarni bilmasa, kod "ko'rinishidan to'g'ri" bo'lib qolaveradi.

Bu dars shu bosqichlarni o'rgatadi: nima qaysi tartibda kengayadi, qo'shtirnoq va bitta tirnoq qaysi bosqichni o'chiradi, bo'sh o'zgaruvchi nima uchun so'zni butunlay yo'qotadi. Natijada `$var` yozgan har safar "bu so'z bo'linadimi, glob'ga aylanadimi" deb savol berishni o'rganasiz.

## Asosiy g'oya

### Bash qatorni bajarmaydi, qayta yozadi

Bash buyruqni ishga tushirishdan oldin satrni so'zlarga ajratadi va har so'zni kengaytirib, tayyor `argv` ro'yxatini quradi. `execve` shu ro'yxatni dasturga beradi: dastur `$v` yoki `*.log` ni hech qachon ko'rmaydi, faqat natijani ko'radi. Buni `set -x` bilan ko'rish mumkin. Bu mashinadagi real chiqish (`/tmp/l12` ichida `a.log`, `b.log`, `my file.txt` bor):

```bash
v="x y"
set -x
echo $v *.log ~
set +x
```

```text
+ echo x y a.log b.log /root
x y a.log b.log /root
+ set +x
```

`set -x` har buyruqni kengaytmadan **keyin** chop etadi: `$v` ikki so'zga, `*.log` ikki faylga, `~` esa `/root` ga aylandi. `echo` buni bilmaydi. Bu oddiy qoida sifatida eslab qolishga arziydi: kengaytma shell'ning ishi, buyruqniki emas. Shu sababli `ls *.log` da hech qaysi `ls` regex ko'rmaydi (istisno: `find -name '*.log'` glob'ni o'zi tushunadi, shuning uchun uni qo'shtirnoqqa olish kerak, aks holda shell uni oldin kengaytirib yuboradi).

### Kengaytma tartibi

Bash qo'llanmasi (Shell Expansions) kengaytmalarni qat'iy tartibda bajarishni belgilaydi:

| Tartib | Bosqich | Misol | Natija |
|---|---|---|---|
| 1 | brace expansion | `{a,b}.log`, `{1..3}` | `a.log b.log`, `1 2 3` |
| 2 | tilde expansion | `~/x` | `/root/x` |
| 3 | parametr kengaytmasi | `$v`, `${f##*/}`, `${u:-def}` | qiymat |
| 3 | buyruq kengaytmasi | `$(date)` | buyruq chiqishi |
| 3 | arifmetik kengaytma | `$((7*6))` | `42` |
| 4 | word splitting | qo'shtirnoqsiz natija | IFS bo'yicha so'zlar |
| 5 | pathname expansion (globbing) | `*.log` | mos fayl nomlari |
| 6 | quote removal | `"a b"` | `a b` |

Uchinchi qator hamma uchun bitta bosqich: parametr, buyruq va arifmetik kengaytmalar chapdan o'ngga ketma-ket bajariladi. Tartibning natijasi: brace parametrdan oldin ishlaydi, shu sababli `n=3; echo {1..$n}` real bash'da `{1..3}` chop etdi (`eval echo {1..$n}` esa `1 2 3`). Word splitting faqat **qo'shtirnoqsiz** kengaytma natijasiga qo'llanadi, globbing esa word splitting'dan keyin ishlaydi. Shuning uchun fayl nomidagi `*` ni ham qo'shtirnoqsiz o'zgaruvchi orqali glob qilib yuborish mumkin.

### Quoting: kengaytmalarni o'chirish

Quoting bosqichlarni tanlab o'chiradi:

- **Bitta tirnoq** `'...'` hamma narsani o'chiradi: ichida `$`, `*`, `\` oddiy belgilar. `echo '$HOME'` matnning o'zini chop etadi.
- **Qo'sh tirnoq** `"..."` parametr, buyruq va arifmetik kengaytmani qoldiradi (`$`, backtick, `\` maxsus), lekin word splitting va globbing'ni o'chiradi. Shu sababli `"$v"` har doim bitta so'z.
- **Teskari chiziq** `\` faqat keyingi belgini qochiradi: `\$HOME`, `\*`.

Real bash'da uchta shakl: `v="x y"` uchun `printf '<%s>' $v` `<x><y>`, `"$v"` `<x y>`, `$v"z"` esa `<x><yz>` berdi. Oxirgisida kengaytma natijasi bo'lingan (`x`, `y`), yaqin joylashgan literal `"z"` oxirgi maydonga yopishgan. Quote removal eng oxirgi bosqich: tirnoqlarning o'zi `argv` ga tushmaydi.

## Chuqurroq: word splitting, IFS va "$@"

### IFS qoidalari

Qo'shtirnoqsiz kengaytma natijasi **IFS** (internal field separator) belgilari bo'yicha maydonlarga bo'linadi. Standart qiymat: probel, tab, yangi qator. Qoidalar ikki xil belgi uchun farq qiladi:

- IFS dagi **bo'shliq belgilari** (probel, tab, yangi qator) ketma-ket kelsa bitta ajratgich, bosh va oxirda esa tashlanadi.
- IFS dagi **boshqa belgilar** (masalan `:`) har biri alohida chegara. `a::b:` va `IFS=:` bilan uch maydon: `<a><><b>`, ya'ni ikki ketma-ket `:` orasida bo'sh maydon bor, oxirgi `:` esa qo'shimcha bo'sh maydon bermaydi. `:a` boshida bo'sh maydon beradi.
- Aralash holat `IFS=" :"`: `a : b` ikki maydon (bo'shliq bilan o'ralgan bitta `:` bitta chegara), `a: :b` esa uch maydon `<a><><b>`.
- `IFS=` (bo'sh) bo'lishni butunlay o'chiradi: `a b` bitta maydon qoladi.

Bu mashinada bajarilgan real bash natijalari: `IFS=:` va `w="a::b:"` uchun `<a><><b>`, `IFS=` va `w="a b"` uchun `<a b>`. Laboratoriya modeli ham xuddi shu qiymatlarni beradi (quyida).

Bo'sh qiymat alohida holat: qo'shtirnoqsiz bo'sh `$w` **nol so'z** beradi, `"$w"` esa **bitta bo'sh so'z**. Shu farq `[ $u = y ]` ni buzadi: `u` bo'sh bo'lganda `[` ga faqat `=` va `y` yetib boradi va `[: =: unary operator expected` xatosi (real chiqish, chiqish kodi 2) chiqadi. `[ "$u" = y ]` esa xatosiz, chiqish kodi 1. Shu sababli qoida: **o'zgaruvchini hamma joyda qo'shtirnoqqa oling**, faqat so'zga bo'linishi kerak bo'lgan kamdan-kam holatlarni istisno qiling. `[[ $u = y ]]` kalit so'zi word splitting va glob'ni qilmaydi, lekin bu bash'ga xos: POSIX `sh` da `[[` yo'q.

### Funksiya argumentlari: "$@" va $*

`"$@"` har argumentni alohida so'z sifatida, ichki bo'shliqlarini saqlagan holda uzatadi, `"$*"` esa hammasini birinchi IFS belgisi bilan bitta so'zga yopishtiradi. `f "a b" c` chaqiruvi uchun real chiqish:

```bash
f() { printf '<%s>' "$@"; echo; printf '<%s>' "$*"; echo; printf '<%s>' $*; echo; }
f "a b" c
```

```text
<a b><c>
<a b c>
<a><b><c>
```

Qo'shtirnoqsiz `$*` (va `$@`) qayta bo'linadi va `a b` uchun ikki so'z beradi. Shu sababli argumentlarni boshqa buyruqqa o'tkazishda har doim `"$@"`. Massivlar uchun ham xuddi shunday: `"${arr[@]}"` har elementni alohida so'z qiladi, bo'shliqli elementlar buzilmaydi.

### Parametr kengaytmasi va bo'sh qiymat himoyasi

`$v` ning o'zi qoidaning eng oddiy shakli. Foydali variantlar: `${f##*/}` boshdan `*/` gacha eng uzun qismni olib tashlaydi (fayl nomi), `${f%.log}` oxirdan kengaytmani olib tashlaydi, `${f%/*}` katalog, `${f/log/LOG}` almashtiradi, `${#f}` uzunlik, `${f:0:4}` qism satr. Bu mashinada `f=/var/log/app.log` uchun natijalar: `app.log`, `/var/log/app`, `/var/log`, `/var/LOG/app.log`, `16` va `/var`. Standart qiymat uchun `${u:-def}` (bo'sh bo'lsa `def`), majburiylik uchun `${DIR:?xabar}`: o'zgaruvchi bo'sh yoki aniqlanmagan bo'lsa skript xabar bilan to'xtaydi. Arifmetika `$((7*6))` `42` beradi.

Bu darsdagi asosiy xavfning real ko'rinishi (fayl `demo1.sh`):

```bash
DIR=""
set -- $DIR/*
echo "$# ta so'z, birinchisi: $1"
(set -- "${DIR:?DIR bosh}"/*; echo "bajarildi")
echo "rc=$?"
u=""
[ $u = y ] && echo ha
echo "rc=$?"
[ "$u" = y ] && echo ha
echo "rc=$?"
```

```text
26 ta so'z, birinchisi: /bin
demo1.sh: line 4: DIR: DIR bosh
rc=1
demo1.sh: line 7: [: =: unary operator expected
rc=2
rc=1
```

`$DIR/*` bo'sh `DIR` bilan `/*` bo'ldi va bu mashinada ildiz katalogning 26 ta yozuviga kengaydi. Bu faqat `set --` bilan ko'rsatilgan: hech narsa o'chirilmadi, lekin `rm` aynan shu ro'yxatni olardi. `${DIR:?}` bilan esa kengaytma xato beradi va qavs ichidagi buyruq bajarilmaydi (`bajarildi` chiqmadi).

Glob'ning yana ikki qoidasi: moslik topilmasa so'z o'zgarishsiz qoladi (`echo *.nomatch` `*.nomatch` chop etadi, `shopt -s nullglob` bilan esa nol so'z), nuqta bilan boshlanuvchi fayllar `*` ga mos kelmaydi (`.h*` ni alohida yozish kerak).

## Misol: kengaytma tartibi modelda

Birinchi laboratoriya yetti bosqichni TypeScript'da modellaydi: tokenizatsiya, brace, tilde, parametr (so'z chegarasi belgilanadi), word splitting (IFS qoidalari bilan), glob (`os.fs.FileSystem` dagi katalog bo'yicha) va quote removal. Parametr kengaytmasi natijasi `«` va `»` belgilari ichiga olinadi: faqat shu qism IFS bo'yicha bo'linadi, qo'shtirnoqsiz literal esa bo'linmaydi. Birinchi blok bitta qatorning har bosqichdagi holatini, ikkinchisi esa 24 ta real bash holatini chop etadi. Chiqishlar yuqoridagi real natijalar bilan bir xil:

```os run
type Env = Record<string, string>;
const O = "", C = "";                       // kengaytma natijasining chegarasi: word splitting faqat shu ichida
const isWs = (c: string) => c === " " || c === "\t" || c === "\n";

// 1. Tokenizatsiya: qo'shtirnoqdan tashqaridagi bo'shliq bo'yicha so'zlarga (qo'shtirnoqlar saqlanadi)
function tokenize(line: string): string[] {
  const out: string[] = []; let cur = "", q = "";
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) { cur += ch; if (ch === q) q = ""; continue; }
    if (ch === "'" || ch === '"') { q = ch; cur += ch; continue; }
    if (ch === "\\") { cur += ch + (line[++i] ?? ""); continue; }
    if (isWs(ch)) { if (cur) out.push(cur); cur = ""; continue; }
    cur += ch;
  }
  if (cur) out.push(cur);
  return out;
}
// 2. Brace expansion: {a,b} va {1..3}, ichma-ich ham; qo'shtirnoq ichida ishlamaydi
function braces(w: string): string[] {
  let q = "", depth = 0, start = -1;
  for (let i = 0; i < w.length; i++) {
    const ch = w[i];
    if (q) { if (ch === q) q = ""; continue; }
    if (ch === "'" || ch === '"') { q = ch; continue; }
    if (ch === "\\") { i++; continue; }
    if (ch === "{") { if (depth++ === 0) start = i; }
    else if (ch === "}" && depth > 0 && --depth === 0) {
      const body = w.slice(start + 1, i);
      const parts: string[] = []; let d = 0, from = 0;
      for (let k = 0; k < body.length; k++) {
        if (body[k] === "{") d++; else if (body[k] === "}") d--;
        else if (body[k] === "," && d === 0) { parts.push(body.slice(from, k)); from = k + 1; }
      }
      parts.push(body.slice(from));
      const r = body.match(/^(-?\d+)\.\.(-?\d+)$/);
      let alts: string[] | undefined = parts.length > 1 ? parts : undefined;
      if (!alts && r) { alts = []; const a = +r[1], b = +r[2]; for (let x = a; a <= b ? x <= b : x >= b; x += a <= b ? 1 : -1) alts.push(String(x)); }
      if (alts) return alts.flatMap((alt) => braces(w.slice(0, start) + alt + w.slice(i + 1)));
    }
  }
  return [w];
}
// 3. Tilde: so'z boshidagi ~ -> $HOME
const tilde = (w: string, env: Env) => (w === "~" || w.startsWith("~/") ? env.HOME + w.slice(1) : w);
// 4. Parametr kengaytmasi: $x, ${x}, ${x:-def}, ${x:?xabar}, $(buyruq). Natija O...C ichiga olinadi
function params(w: string, env: Env, cmds: Env): string {
  let out = "", q = "";
  for (let i = 0; i < w.length; i++) {
    const ch = w[i];
    if (q === "'") { out += ch; if (ch === "'") q = ""; continue; }
    if (ch === "'" && !q) { q = "'"; out += ch; continue; }
    if (ch === '"') { q = q ? "" : '"'; out += ch; continue; }
    if (ch === "\\") { out += ch + (w[++i] ?? ""); continue; }
    if (ch !== "$") { out += ch; continue; }
    let m: RegExpMatchArray | null;
    const rest = w.slice(i);
    if ((m = rest.match(/^\$\(([^)]*)\)/))) { out += O + (cmds[m[1]] ?? "") + C; i += m[0].length - 1; }
    else if ((m = rest.match(/^\$\{(\w+)(?::([-?])([^}]*))?\}/))) {
      const [all, name, op, word] = m, v = env[name] ?? "";
      if (op === "?" && v === "") throw new Error(`${name}: ${word || "parameter null or not set"}`);
      out += O + (op === "-" && v === "" ? word : v) + C; i += all.length - 1;
    } else if ((m = rest.match(/^\$([A-Za-z_]\w*)/))) { out += O + (env[m[1]] ?? "") + C; i += m[0].length - 1; }
    else out += ch;
  }
  return out;
}
// 5. Word splitting: IFS qoidalari (bo'shliq IFS belgilari yig'iladi, boshqalari har biri chegara)
function ifsSplit(s: string, ifs: string): { pieces: string[]; lead: boolean; trail: boolean } {
  const ws = (c: string) => isWs(c) && ifs.includes(c), nw = (c: string) => ifs.includes(c) && !isWs(c);
  const pieces: string[] = []; let i = 0, trail = false;
  while (i < s.length && ws(s[i])) i++;
  while (i < s.length) {
    let f = "";
    while (i < s.length && !ifs.includes(s[i])) f += s[i++];
    pieces.push(f); trail = false;
    if (i >= s.length) break;
    while (i < s.length && ws(s[i])) i++;
    if (i < s.length && nw(s[i])) { i++; while (i < s.length && ws(s[i])) i++; }
    trail = true;
  }
  return { pieces, lead: s.length > 0 && ifs.includes(s[0]), trail };
}
function wordSplit(w: string, ifs: string): string[] {
  const fields: string[] = []; let cur = "", has = false, q = "";
  const flush = () => { if (has) fields.push(cur); cur = ""; has = false; };
  for (let i = 0; i < w.length; i++) {
    const ch = w[i];
    if (ch === O && !q) {
      const end = w.indexOf(C, i), body = w.slice(i + 1, end); i = end;
      if (ifs === "") { if (body) { cur += body; has = true; } continue; }
      const r = ifsSplit(body, ifs);
      if (r.lead) flush();
      r.pieces.forEach((p, k) => { if (k > 0) flush(); cur += p; has = true; });
      if (r.trail) flush();
      continue;
    }
    if (ch === O || ch === C) { if (ch === O) { const end = w.indexOf(C, i); cur += w.slice(i + 1, end); i = end; } continue; }
    if (q) { cur += ch; if (ch === q) q = ""; continue; }
    if (ch === "'" || ch === '"') { q = ch; has = true; }
    if (ch === "\\") { cur += ch + (w[++i] ?? ""); has = true; continue; }
    cur += ch; has = true;
  }
  flush();
  return fields;
}
// 6. Pathname expansion (glob): faqat oxirgi komponentda; mos fayl bo'lmasa so'z o'zgarmaydi
function glob(w: string, fs: any, cwd: string, nullglob = false): string[] {
  let q = "", pat = "", isGlob = false;
  for (let i = 0; i < w.length; i++) {
    const ch = w[i];
    if (q) { if (ch === q) q = ""; else pat += ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); continue; }
    if (ch === "'" || ch === '"') { q = ch; continue; }
    if (ch === "\\") { pat += (w[++i] ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); continue; }
    if (ch === "*") { pat += "[^/]*"; isGlob = true; } else if (ch === "?") { pat += "[^/]"; isGlob = true; }
    else pat += ch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  if (!isGlob) return [w];
  const slash = w.lastIndexOf("/"), dir = slash >= 0 ? w.slice(0, slash + 1) : "", base = w.slice(slash + 1);
  const re = new RegExp("^" + pat.slice(dir.length === 0 ? 0 : pat.lastIndexOf("/") + 1) + "$");
  const names = fs.ls(dir ? dir.replace(/'|"/g, "") : cwd).map((e: any) => e.name).filter((n: string) => n !== "." && n !== "..")
    .filter((n: string) => (base.startsWith(".") ? true : !n.startsWith(".")) && re.test(n)).sort();
  return names.length ? names.map((n: string) => dir + n) : nullglob ? [] : [w];
}
// 7. Quote removal
function unquote(w: string): string {
  let out = "", q = "";
  for (let i = 0; i < w.length; i++) {
    const ch = w[i];
    if (q === "'") { if (ch === "'") q = ""; else out += ch; continue; }
    if (ch === "'" && !q) { q = "'"; continue; }
    if (ch === '"') { q = q ? "" : '"'; continue; }
    if (ch === "\\") { out += w[++i] ?? ""; continue; }
    out += ch;
  }
  return out;
}
const show = (ws: string[]) => `${ws.length} so'z: ` + ws.map((w) => `<${w.replace(/[]/g, "")}>`).join("");

function expand(line: string, env: Env, fs: any, o: { cmds?: Env; cwd?: string; nullglob?: boolean } = {}) {
  const ifs = env.IFS ?? " \t\n";
  const st: [string, string[]][] = [];
  let ws = tokenize(line);                         st.push(["tokenizatsiya", ws]);
  ws = ws.flatMap(braces);                         st.push(["brace expansion", ws]);
  ws = ws.map((w) => tilde(w, env));               st.push(["tilde expansion", ws]);
  ws = ws.map((w) => params(w, env, o.cmds ?? {})); st.push(["parametr/buyruq kengaytmasi", ws]);
  ws = ws.flatMap((w) => wordSplit(w, ifs));       st.push(["word splitting", ws]);
  ws = ws.flatMap((w) => glob(w, fs, o.cwd ?? "/", o.nullglob)); st.push(["pathname expansion", ws]);
  ws = ws.map(unquote);                            st.push(["quote removal", ws]);
  return { words: ws, stages: st };
}
const fs = new os.fs.FileSystem({ blocks: 128, inodes: 64 });
fs.mkdir("/w");
for (const f of ["a.log", "b.log", "my file.txt", ".hidden"]) fs.writeFile("/w/" + f, "");
fs.mkdir("/w/sub");

const vis = (w: string) => w.replace(/\uE000/g, "«").replace(/\uE001/g, "»");
const env: Env = { HOME: "/root", v: "x y", EMPTY: "" };
const r = expand('p $v "$v" *.log {x,y}z ~', env, fs, { cwd: "/w" });
console.log('p $v "$v" *.log {x,y}z ~');
for (const [name, ws] of r.stages) console.log(" ", name.padEnd(28), ws.map((w) => `<${vis(w)}>`).join(""));

console.log();
const cases: [string, Env?][] = [
  ["p $v"], ['p "$v"'], ['p $v"z"'], ["p *.log"], ['p "*.log"'], ["p *.nomatch"], ["p .h*"], ["p *"],
  ["p {a,b}.log"], ["p {1..3}"], ["p a{b,c{d,e}}f"], ["p ~"], ['p "~"'],
  ["p $w", { ...env, IFS: ":", w: "a::b:" }], ["p $w", { ...env, IFS: ":", w: ":a" }],
  ["p $w", { ...env, IFS: " :", w: "a : b" }], ["p $w", { ...env, IFS: " :", w: "a: :b" }],
  ["p $w", { ...env, IFS: "", w: "a b" }], ["p $w", { ...env, w: "" }], ['p "$w"', { ...env, w: "" }],
  ["p $w", { ...env, IFS: ",", w: "a,b,,c" }], ["p $w", { ...env, IFS: ",", w: ",," }],
  ["p $w", { ...env, w: "  " }], ["p $w", { ...env, w: " a  b " }],
];
for (const [line, e] of cases) {
  const tag = e && e.IFS !== undefined ? `IFS=${JSON.stringify(e.IFS)} w=${JSON.stringify(e.w)}` : "";
  console.log(line.padEnd(13), "->", show(expand(line, e ?? env, fs, { cwd: "/w" }).words.slice(1)), tag ? "  [" + tag + "]" : "");
}
```

```text
p $v "$v" *.log {x,y}z ~
  tokenizatsiya                <p><$v><"$v"><*.log><{x,y}z><~>
  brace expansion              <p><$v><"$v"><*.log><xz><yz><~>
  tilde expansion              <p><$v><"$v"><*.log><xz><yz></root>
  parametr/buyruq kengaytmasi  <p><«x y»><"«x y»"><*.log><xz><yz></root>
  word splitting               <p><x><y><"x y"><*.log><xz><yz></root>
  pathname expansion           <p><x><y><"x y"><a.log><b.log><xz><yz></root>
  quote removal                <p><x><y><x y><a.log><b.log><xz><yz></root>

p $v          -> 2 so'z: <x><y> 
p "$v"        -> 1 so'z: <x y> 
p $v"z"       -> 2 so'z: <x><yz> 
p *.log       -> 2 so'z: <a.log><b.log> 
p "*.log"     -> 1 so'z: <*.log> 
p *.nomatch   -> 1 so'z: <*.nomatch> 
p .h*         -> 1 so'z: <.hidden> 
p *           -> 4 so'z: <a.log><b.log><my file.txt><sub> 
p {a,b}.log   -> 2 so'z: <a.log><b.log> 
p {1..3}      -> 3 so'z: <1><2><3> 
p a{b,c{d,e}}f -> 3 so'z: <abf><acdf><acef> 
p ~           -> 1 so'z: </root> 
p "~"         -> 1 so'z: <~> 
p $w          -> 3 so'z: <a><><b>   [IFS=":" w="a::b:"]
p $w          -> 2 so'z: <><a>   [IFS=":" w=":a"]
p $w          -> 2 so'z: <a><b>   [IFS=" :" w="a : b"]
p $w          -> 3 so'z: <a><><b>   [IFS=" :" w="a: :b"]
p $w          -> 1 so'z: <a b>   [IFS="" w="a b"]
p $w          -> 0 so'z:  
p "$w"        -> 1 so'z: <> 
p $w          -> 4 so'z: <a><b><><c>   [IFS="," w="a,b,,c"]
p $w          -> 2 so'z: <><>   [IFS="," w=",,"]
p $w          -> 0 so'z:  
p $w          -> 2 so'z: <a><b> 
```

Birinchi blokda bosqichlar ketma-ketligi ko'rinadi: brace `{x,y}z` ni `xz yz` ga ochadi, tilde `~` ni `/root` ga, parametr bosqichi esa `$v` va `"$v"` ni `«x y»` bilan belgilaydi. Word splitting faqat qo'shtirnoqsiz `«x y»` ni ikkiga bo'ladi, qo'shtirnoqlisini emas. Glob `*.log` ni `a.log b.log` ga aylantiradi, quote removal esa qo'shtirnoqlarni olib tashlaydi. Ikkinchi blokda `"*.log"` va `"~"` literal qoladi, `*.nomatch` esa mos fayl bo'lmagani uchun o'zgarmaydi, `.h*` nuqtali faylni topadi, `*` nuqtalini topmaydi. Tekshirish uchun `bash -c 'printf "<%s>" a{b,c{d,e}}f'` real bash'da `<abf><acdf><acef>` berdi, bu qatorlar bilan mos.

Model chegarasi: faqat oxirgi yo'l komponentida glob, `[abc]` sinflari yo'q, `${x:-w}` va `${x:?w}` dan boshqa parametr shakllari yo'q, `$(...)` esa jadvaldan olinadi (model buyruq bajarmaydi), `"$@"` maxsus holati yo'q.

Ikkinchi laboratoriya xavfni va `"$@"` farqini modellaydi. `rmTargets` ildiz katalog bilan `$DIR/*` kengaytmasi qanday natija berishini ko'rsatadi: `DIR` bo'sh bo'lganda `/` ning o'zi ro'yxatlanadi, `guard=true` (ya'ni `${DIR:?}`) bilan esa kengaytma xato beradi. Pastki blok argument rejimlarini taqqoslaydi:

```os run
const fs = new os.fs.FileSystem({ blocks: 128, inodes: 64 });
for (const d of ["/bin", "/etc", "/home", "/srv", "/srv/app", "/srv/app/cache", "/srv/app/tmp"]) fs.mkdir(d);
fs.writeFile("/srv/app/keep.conf", "x");

// rm -rf $DIR/* qaysi yo'llarni oladi? (bu yerda hech narsa o'chirilmaydi, faqat kengaytma hisoblanadi)
function rmTargets(dir: string, guard: boolean): string[] {
  if (guard && dir === "") throw new Error("DIR: parameter null or not set");
  const base = dir + "/";                                // $DIR/*
  return fs.ls(base).map((e: any) => e.name).filter((n: string) => !n.startsWith(".")).sort().map((n: string) => base + n);
}
console.log('DIR="/srv/app/cache" ->', rmTargets("/srv/app/cache", false));
console.log('DIR="/srv/app"       ->', rmTargets("/srv/app", false));
console.log('DIR=""               ->', rmTargets("", false));
try { rmTargets("", true); } catch (e: any) { console.log('DIR="" va ${DIR:?}   -> xato:', e.message); }

// "$@" va $* : argumentlar "a b" va "c"
const args = ["a b", "c"];
const split = (s: string) => s.split(/\s+/).filter(Boolean);
const modes: Record<string, string[]> = {
  '"$@"': args,
  '"$*"': [args.join(" ")],
  "$@": args.flatMap(split),
  "$*": args.flatMap(split),
};
for (const [m, ws] of Object.entries(modes)) console.log(m.padEnd(5), ws.length, "so'z:", ws.map((w) => `<${w}>`).join(""));
```

```text
DIR="/srv/app/cache" -> []
DIR="/srv/app"       -> [
  "/srv/app/cache",
  "/srv/app/keep.conf",
  "/srv/app/tmp"
]
DIR=""               -> [
  "/bin",
  "/etc",
  "/home",
  "/srv"
]
DIR="" va ${DIR:?}   -> xato: DIR: parameter null or not set
"$@"  2 so'z: <a b><c>
"$*"  1 so'z: <a b c>
$@    3 so'z: <a><b><c>
$*    3 so'z: <a><b><c>
```

Birinchi uch qatordagi farq `DIR` ning qiymati bilan belgilanadi: bo'sh `DIR` da yo'l `/` + `*` bo'ladi, ya'ni hamma ildiz yozuvlari. Himoyalangan variant esa kengaytma bosqichida xato beradi, `rm` umuman ishga tushmaydi. Ikkinchi qismdagi `"$@"`, `"$*"` va `$*` natijalari real bash chiqishi bilan bir xil. Qo'shtirnoqsiz `$@` ham xuddi shunday bo'linadi: bu mashinada `set -- "my file.txt" b; for f in $@` sikli `my`, `file.txt`, `b` bilan uch marta aylandi.

### Mashq: IFS bo'yicha word splitting

Starter IFS ni e'tiborsiz qoldiradi va `split(/\s+/)` ishlatadi. Bosh va oxirgi bo'sh satrlarni qaytaradi, `:` bo'yicha bo'lmaydi va bo'sh qiymatda `[""]` beradi. Funksiyani bash qoidalariga moslang:

```os run
// Bash word splitting: kengaytma natijasi (masalan $w qiymati) IFS bo'yicha maydonlarga bo'linadi.
// Hozirgi versiya IFS'ni e'tiborsiz qoldiradi va har qanday bo'shliq bo'yicha bo'ladi.
function splitFields(value: string, ifs: string = " \t\n"): string[] {
  return value.split(/\s+/);
}

console.log(JSON.stringify(splitFields(" a  b ")));
console.log(JSON.stringify(splitFields("a::b:", ":")));
console.log(JSON.stringify(splitFields("a b", "")));
```

```os test
const j = (a: string[]) => JSON.stringify(a);
check("standart IFS: bosh/oxiridagi va ketma-ket bo'shliqlar tashlanadi", () => j(splitFields(" a  b ")) === j(["a", "b"]));
check("IFS=':' bo'shliqsiz ajratgich: a::b: -> a, bo'sh, b", () => j(splitFields("a::b:", ":")) === j(["a", "", "b"]));
check("boshdagi ajratgich bo'sh birinchi maydon beradi (:a), ,, ikki bo'sh maydon", () => j(splitFields(":a", ":")) === j(["", "a"]) && j(splitFields(",,", ",")) === j(["", ""]));
check("IFS=' :' aralash: 'a : b' ikki maydon, 'a: :b' uch maydon", () => j(splitFields("a : b", " :")) === j(["a", "b"]) && j(splitFields("a: :b", " :")) === j(["a", "", "b"]));
check("bo'sh IFS bo'lmaydi, bo'sh qiymat va faqat bo'shliq nol maydon", () => j(splitFields("a b", "")) === j(["a b"]) && j(splitFields("")) === j([]) && j(splitFields("  ")) === j([]));
check("':' IFS da probel oddiy belgi, vergul ro'yxati bo'sh maydonni saqlaydi", () => j(splitFields("a b:c", ":")) === j(["a b", "c"]) && j(splitFields("a,b,,c", ",")) === j(["a", "b", "", "c"]));
```

Testlar yuqoridagi real bash natijalarining aynan o'zi. Asosiy qiyinchilik: bo'shliq va bo'shliq bo'lmagan IFS belgilarini ajratish. Ikkinchisi har biri alohida chegara va bo'sh maydon yaratadi, birinchisi esa birlashadi.

## Qachon qo'llamaslik kerak

- **POSIX `sh` skriptida bash'ga xos kengaytmalardan foydalanmang.** Brace (`{1..3}`), `[[ ]]`, massivlar, `${f//a/b}` Debian'ning `dash` ida (`/bin/sh`) ishlamaydi. Shebang `#!/bin/sh` bo'lsa, faqat POSIX qismini yozing yoki `#!/usr/bin/env bash` deb aniq ko'rsating.
- **Murakkab qiymatlar uchun bash satr kengaytmasiga tayanmang.** JSON, CSV yoki ichma-ich tuzilmalarni `${...}` va `IFS` bilan ajratish mo'rt. `jq` yoki to'liq dasturlash tili ishlating.
- **Buyruqni o'zgaruvchiga solib so'ng chaqirmang.** `cmd="ls -l"; $cmd` ishlaydi, lekin `"$cmd"` `ls -l: command not found` beradi (real chiqish, kod 127), qo'shtirnoqsiz holat esa glob va probelli yo'llarda buziladi. Buyruq va argumentlar uchun massiv ishlating: `cmd=(ls -l); "${cmd[@]}"`.
- **`eval` bilan kengaytma tartibini aylanib o'tmang.** `eval echo {1..$n}` ishlaydi, lekin kirish tashqaridan kelsa har qanday buyruq ijro etiladi. Buning o'rniga `seq` yoki `for ((i=1; i<=n; i++))`.
- **`for f in $(ls)` yozmang.** Buyruq kengaytmasi natijasi word splitting va glob'dan o'tadi, `my file.txt` ikkiga bo'linadi. To'g'ri yo'li `for f in *` yoki `find ... -print0 | xargs -0`.

## Production'da

- **Hamma o'zgaruvchi qo'shtirnoqda.** `"$var"`, `"$@"`, `"${arr[@]}"`. `shellcheck` bu xatolarni (SC2086 va boshqalar) CI'da ushlaydi: uni skript qo'shilgan har PR'da ishga tushiring.
- **Xavfli o'chirishlarda himoya.** `rm -rf -- "${BUILD_DIR:?}"/*` yozing: `:?` bo'sh qiymatda to'xtatadi, qo'shtirnoq probelli yo'lni saqlaydi, `--` `-` bilan boshlanuvchi nomni opsiya deb o'qimaslikni ta'minlaydi. `set -u` (13-dars) aniqlanmagan o'zgaruvchini xato qiladi, lekin bo'sh qiymatni emas: `:?` baribir kerak.
- **Skriptni `set -x` bilan tahlil qilish.** Qaysi so'z qanday bo'linganini ko'rish uchun `bash -x skript.sh` yoki fragment atrofida `set -x`/`set +x`. Chiqish `PS4` o'zgaruvchisi bilan sozlanadi (satr raqami uchun `PS4='+ ${BASH_SOURCE}:${LINENO}: '`).
- **Glob bilan fayl ro'yxati.** Katalog bo'sh bo'lsa `for f in *.log` literal `*.log` bilan bir marta ishlaydi. Skriptda `shopt -s nullglob` yoki sikl ichida `[ -e "$f" ] || continue`.
- **Maxfiy ma'lumotlarni tilda saqlamang.** `set -x` o'zgaruvchilar qiymatini ham chop etadi: parol yoki token bor joyda uni o'chirib qo'ying, aks holda CI loglariga tushadi.

## Xulosa

- Bash buyruqni qayta yozadi: brace, tilde, parametr/buyruq/arifmetik, word splitting, pathname expansion, quote removal tartibida. Dastur faqat natijani ko'radi (`set -x` buni ko'rsatadi).
- Bitta tirnoq hamma kengaytmani o'chiradi, qo'sh tirnoq `$` va buyruq kengaytmasini qoldirib word splitting va globbing'ni o'chiradi. `"$v"` doim bitta so'z, qo'shtirnoqsiz `$v` esa IFS bo'yicha bo'linadi va glob'ga ham aylanishi mumkin.
- IFS qoidasi: bo'shliq belgilari birlashadi va chekkada tashlanadi, boshqa belgilar har biri chegara. Qo'shtirnoqsiz bo'sh qiymat nol so'z beradi: shu sababli `[ $u = y ]` yiqiladi va `rm -rf $DIR/*` `/*` ga aylanishi mumkin.
- Argumentlar uchun `"$@"`, massivlar uchun `"${arr[@]}"`. `"$*"` hammasini bitta so'z qiladi.
- Himoya: o'zgaruvchi hamma joyda qo'shtirnoqda, xavfli o'chirishda `${DIR:?}`, tekshirish uchun `shellcheck` va `set -x`.
