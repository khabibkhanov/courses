---
n: 13
slug: bash-skript
title: "Bash skript: exit code, shartlar, sikl, funksiya va set -euo pipefail"
summary: "Skriptning to'g'riligi uning chiqish kodlariga tayanadi: 0 muvaffaqiyat, 126 va 127 ishga tushmadi, 128 + n signal bilan o'ldi. Dars if/&&/||, for/while, funksiya va local'ni, set -e ning istisnolarini (if sharti, && va || ro'yxati, !, quvur), set -u, pipefail va trap EXIT/ERR ni real bash 5.2 chiqishlari bilan ko'rsatadi. Laboratoriyada wait status'dan $? hosil qilinadi, quvur holati modellanadi va set -e qoidalari TypeScript'da yoziladi."
duration: 60
sources:
  - id: bash-manual
    note: "Exit Status, Conditional va Looping Constructs, Shell Functions, The Set Builtin (-e, -u, -o pipefail istisnolari), trap buyrug'i"
  - id: posix
    note: "Shell Command Language: chiqish holati, quvur holati, set -e ta'siri; pipefail dash'da yo'q (quyida real chiqish)"
quiz:
  - q: "`set -e` yoqilgan skriptda `f() { false; echo f-ichida; }` e'lon qilingan. `if f; then echo ha; fi` bajarilganda nima chop etiladi?"
    options:
      - "Hech narsa: funksiya ichidagi `false` errexit bo'yicha skriptni to'xtatadi"
      - "`f-ichida`, keyin `ha`: `if` sharti sifatida chaqirilganda errexit ishlamaydi"
      - "Faqat `ha`: `false` funksiyadan darhol chiqaradi, `if` esa uni muvaffaqiyat deb oladi"
      - "`f-ichida`, lekin `ha` chiqmaydi: funksiya holati `false` dan qolgan 1 bo'ladi"
    answer: 1
    explain: "Bash qo'llanmasi: if sharti sifatida bajarilayotgan buyruq ichidagi hamma narsada -e e'tiborga olinmaydi. Real bash 5.2 da aynan `f-ichida` va `keyin` chop etildi, `f` ni `if`siz chaqirsangiz esa `false` skriptni to'xtatadi."
  - q: "`./deploy.sh` ni CI ishga tushirdi va `$?` 137 bo'ldi. Eng aniq xulosa?"
    options:
      - "137 - disk to'lganini bildiradigan maxsus kod: runner log yozolmay to'xtagan"
      - "Skriptda sintaksis xatosi bor: bash uni 128 + 9-qator sifatida ko'rsatadi"
      - "Skript ichidagi buyruq topilmadi: 127 ustiga CI yana 10 qo'shib beradi"
      - "128 + 9: odatda SIGKILL (masalan OOM), lekin `exit 137` ham shunday"
    answer: 3
    explain: "Shell signal bilan o'lgan bolaning holatini 128 + signal raqami deb yozadi. Darsdagi birinchi laboratoriyada `exit(143)` va SIGTERM ikkalasi `$?` = 143 berdi, real `sh -c 'exit 143'` ham 143 chop etdi."
  - q: "`set -e` ostida `i=0; ((i++))` skriptni to'xtatdi. Nega?"
    options:
      - "`i++` eski 0 ni qaytaradi: `((...))` kodi 1 bo'ladi va errexit to'xtatadi"
      - "`i=0` dan keyin `((...))` ichida `i` ko'rinmaydi: `set -e` uni aniqlanmagan deb to'xtaydi"
      - "`((...))` ichida `++` qo'llanmaydi: bash uni sintaksis xatosi deb bilib, 1 qaytaradi"
      - "`((...))` `for` sarlavhasidan tashqarida ishlamaydi va xato kod beradi"
    answer: 0
    explain: "Arifmetik buyruq `(( ))` ifoda noldan farqli bo'lsa 0, nol bo'lsa 1 holat beradi; `i++` esa eski qiymatni (0) qaytaradi. Real bash 5.2 da `set -e; i=0; ((i++)); echo keyin` `keyin` chop etmadi va kod 1 bilan to'xtadi. Yechim: `i=$((i+1))` yoki `((++i))`."
  - q: "`n=0; printf 'a\\nb\\n' | while read -r l; do n=$((n+1)); done; echo $n` nega `0` chop etadi?"
    options:
      - "`read` quvurdan o'qiy olmaydi: stdin terminalga bog'liq, sikl bir marta ham ishlamaydi"
      - "`$((n+1))` sikl ichida hisoblanmaydi: bash uni matn deb oladi va `n` 0 qoladi"
      - "Sikl quvurning subshell'ida ishlaydi, ota shell'dagi `n` o'zgarmaydi"
      - "`echo $n` siklni kutmasdan ishlaydi: quvur fonda qoladi va `n` hali 0 bo'ladi"
    answer: 2
    explain: "Quvurdagi har buyruq o'z jarayonida (10-dars: fork). Real natija: quvur bilan `quvur: 0`, `done < <(...)` bilan `redirect: 2`. Qiymatni ota shell'ga qaytarish kerak bo'lsa, siklni ota jarayonda bajaring."
  - q: "`yes | head -1` ni `set -o pipefail` bilan bajarsangiz `$?` nima bo'ladi va nega?"
    options:
      - "0: pipeline holati oxirgi buyruqniki, `head` esa muvaffaqiyatli tugagan"
      - "1: `head` kirishni oxirigacha o'qimagani uchun xato qaytaradi, pipefail uni oladi"
      - "Qaytmaydi: `yes` cheksiz yozadi, pipefail esa uning tugashini kutib osilib qoladi"
      - "141: `yes` yopilgan quvurga yozganda SIGPIPE (13) oladi, pipefail esa shu kodni qaytaradi"
    answer: 3
    explain: "Real bash: pipefailsiz `PIPESTATUS` = `141 0`, `$?` = 0; `pipefail` bilan `$?` = 141. Shu sababli `set -o pipefail` ostida `| head`, `| grep -q` kabi erta chiqadigan o'quvchilar yolg'on xato beradi."
  - q: "`trap 'echo tozalash' EXIT; set -e; false; echo hech` skripti nima chop etadi va qanday kod bilan tugaydi?"
    options:
      - "`tozalash`, kod 1: errexit to'xtatadi, EXIT trap baribir ishlaydi"
      - "`hech`, kod 0: trap o'rnatilgani uchun errexit `false` ni o'tkazib yuboradi"
      - "Hech narsa, kod 1: EXIT trap faqat `exit` buyrug'ida ishlaydi"
      - "`tozalash`, keyin `hech`, kod 0: trap xatoni tutib, davom ettiradi"
    answer: 0
    explain: "EXIT trap shell chiqishida (oddiy tugash, `exit`, errexit) ishlaydi. Real bash: chiqish `tozalash`, kod 1. Shu sababli vaqtinchalik fayllarni `trap cleanup EXIT` bilan tozalash ishonchli."
  - q: "`f() { local x=$(false); echo keyin; }` ni `set -e` ostida chaqirsangiz nima bo'ladi?"
    options:
      - "Skript to'xtaydi: `$(false)` kodi 1, errexit uni darhol ushlaydi"
      - "`keyin` chiqadi: `local` buyrug'ining o'z holati `$(false)` kodini yutib yuboradi"
      - "`local` xato beradi: `x` ga bo'sh chiqishni e'lon paytida berib bo'lmaydi"
      - "Skript to'xtaydi: funksiya ichida `local` xatosi `set -e` ni ikki marta yoqadi"
    answer: 1
    explain: "Real bash 5.2 da `x=$(false)` skriptni to'xtatdi (kod 1), `local x=$(false)` esa `keyin` chop etdi. Buyruq holati `local` buyrug'ining holati bo'ladi, ichki buyruqniki emas."
task:
  title: "set -e: qachon skript to'xtaydi"
  prompt: |
    `runScript(script, opt)` funksiyasini tugallang. U buyruq daraxtini bajaradi (har `cmd` nomi va chiqish kodiga ega) va `set -e` hamda `set -o pipefail` ni bash qoidalariga muvofiq modellaydi. Natija: `{ status, ran, exited }`: oxirgi holat, bajarilgan buyruqlar tartibi va skript errexit bilan to'xtaganmi.

    Qoidalar (real bash 5.2 bilan tekshirilgan):

    1. `opt.e` yoqilgan bo'lsa va oddiy buyruq noldan farqli holat bersa, skript to'xtaydi.
    2. Quyidagi kontekstlarda to'xtamaydi: `if` sharti (`cond`), `&&` yoki `||` ro'yxatining oxirgisidan boshqa buyruqlari (`l`), `!` bilan teskari qilingan buyruq. Ro'yxatning o'ng tomoni (`r`) esa o'zi turgan kontekstni meros qiladi: yuqori darajadagi `true && false` skriptni to'xtatadi.
    3. `if` ning `then`/`els` tanasi `if` turgan kontekstni meros qiladi (oddiy bo'lsa tanadagi xato to'xtatadi).
    4. Quvur (`pipe`) holati: oxirgi buyruq, `opt.pipefail` bilan eng o'ngdagi noldan farqli holat. Quvur a'zolari alohida to'xtatmaydi, to'xtash quvurning umumiy holati bo'yicha hal qilinadi.
    5. To'xtaganda `status` to'xtatgan buyruqning holati bo'ladi va keyingi buyruqlar bajarilmaydi.

    Tekshiruv: testlar bu qoidalarni real bash natijalari bilan solishtiradi.
  lang: ts
  starter: |
    type Node =
      | { k: "cmd"; name: string; st: number }
      | { k: "pipe"; parts: Node[] }            // a | b | c
      | { k: "and"; l: Node; r: Node }          // l && r
      | { k: "or"; l: Node; r: Node }           // l || r
      | { k: "not"; c: Node }                   // ! c
      | { k: "if"; cond: Node; then: Node[]; els?: Node[] };
    interface Opt { e?: boolean; pipefail?: boolean }
    interface Res { status: number; ran: string[]; exited: boolean }
    const cmd = (name: string, st: number): Node => ({ k: "cmd", name, st });

    // set -e modeli. Hozir: yuqori darajadagi har bir ifoda noldan farqli holat bersa skript to'xtaydi.
    // TODO: bash qoidalari: if sharti, && va || ro'yxatining oxirgisidan boshqasi, ! va quvurning oxirgisidan
    // boshqa buyruqlari xatoda skriptni to'xtatmaydi (ignore konteksti); quvur holati esa quvurning o'zi bo'yicha hisoblanadi.
    function runScript(script: Node[], opt: Opt): Res {
      const ran: string[] = [];
      const ev = (n: Node): number => {
        switch (n.k) {
          case "cmd": ran.push(n.name); return n.st;
          case "pipe": {
            const sts = n.parts.map(ev);
            return opt.pipefail ? ([...sts].reverse().find((s) => s !== 0) ?? 0) : sts[sts.length - 1];
          }
          case "and": { const l = ev(n.l); return l === 0 ? ev(n.r) : l; }
          case "or": { const l = ev(n.l); return l !== 0 ? ev(n.r) : l; }
          case "not": return ev(n.c) === 0 ? 1 : 0;
          case "if": {
            let st = 0;
            for (const x of ev(n.cond) === 0 ? n.then : n.els ?? []) st = ev(x);
            return st;
          }
        }
      };
      let status = 0;
      for (const n of script) {
        status = ev(n);
        if (opt.e && status !== 0) return { status, ran, exited: true };
      }
      return { status, ran, exited: false };
    }

    const F = cmd("false", 1), T = cmd("true", 0), after = cmd("keyin", 0);
    const show = (r: Res) => `status=${r.status} ran=[${r.ran.join(" ")}] exited=${r.exited}`;
    console.log("set -e; false; keyin       ->", show(runScript([F, after], { e: true })));
    console.log("set -e; false && true; keyin ->", show(runScript([{ k: "and", l: F, r: T }, after], { e: true })));
  solution: |
    type Node =
      | { k: "cmd"; name: string; st: number }
      | { k: "pipe"; parts: Node[] }            // a | b | c
      | { k: "and"; l: Node; r: Node }          // l && r
      | { k: "or"; l: Node; r: Node }           // l || r
      | { k: "not"; c: Node }                   // ! c
      | { k: "if"; cond: Node; then: Node[]; els?: Node[] };
    interface Opt { e?: boolean; pipefail?: boolean }
    interface Res { status: number; ran: string[]; exited: boolean }
    const cmd = (name: string, st: number): Node => ({ k: "cmd", name, st });

    // set -e modeli. ign=true: errexit bostirilgan kontekst (if sharti, &&/|| ning chap qismi, !, quvur a'zosi).
    function runScript(script: Node[], opt: Opt): Res {
      const ran: string[] = [];
      let exited = false;
      const fail = (st: number, ign: boolean) => { if (st !== 0 && opt.e && !ign) exited = true; };
      const ev = (n: Node, ign: boolean): number => {
        if (exited) return 1;
        switch (n.k) {
          case "cmd": ran.push(n.name); fail(n.st, ign); return n.st;
          case "pipe": {
            const sts = n.parts.map((p) => ev(p, true));          // a'zolar alohida to'xtatmaydi
            const st = opt.pipefail ? ([...sts].reverse().find((s) => s !== 0) ?? 0) : sts[sts.length - 1];
            fail(st, ign);                                        // quvurning o'zi bo'yicha
            return st;
          }
          case "and": { const l = ev(n.l, true); return l === 0 ? ev(n.r, ign) : l; }
          case "or": { const l = ev(n.l, true); return l !== 0 ? ev(n.r, ign) : l; }
          case "not": return ev(n.c, true) === 0 ? 1 : 0;
          case "if": {
            let st = 0;
            for (const x of ev(n.cond, true) === 0 ? n.then : n.els ?? []) { st = ev(x, ign); if (exited) break; }
            return st;
          }
        }
      };
      let status = 0;
      for (const n of script) { status = ev(n, false); if (exited) break; }
      return { status, ran, exited };
    }

    const F = cmd("false", 1), T = cmd("true", 0), after = cmd("keyin", 0);
    const show = (r: Res) => `status=${r.status} ran=[${r.ran.join(" ")}] exited=${r.exited}`;
    console.log("set -e; false; keyin       ->", show(runScript([F, after], { e: true })));
    console.log("set -e; false && true; keyin ->", show(runScript([{ k: "and", l: F, r: T }, after], { e: true })));
  solutionNotes: |
    - Asosiy g'oya `ign` bayrog'i: errexit bostirilgan kontekst (`if` sharti, `&&`/`||` ning chap qismi, `!`, quvur a'zosi) `ign = true` bilan baholanadi, o'ng qism va `if` tanasi esa chaqiruvchi kontekstini oladi.
    - Quvurda a'zolar `ign = true` bilan baholanadi, so'ng quvurning umumiy holati (oxirgisi yoki pipefail bilan eng o'ngdagi noldan farqli) bo'yicha `fail` chaqiriladi. Shu sababli `false | true` pipefailsiz to'xtatmaydi, `pipefail` bilan to'xtatadi.
    - `&&` da chap qism noldan farqli bo'lsa o'ng baholanmaydi va natija chap holat bo'ladi, lekin chap ignor kontekstda bo'lgani uchun skript to'xtamaydi: `false && true; keyin` davom etadi.
    - `exited` o'rnatilgach `ev` darhol qaytadi va tanalar `break` bilan to'xtaydi, shuning uchun keyingi buyruqlar `ran` ga tushmaydi.
    - Starter xatosi: yuqori darajadagi ifodaning yakuniy holatiga qarab to'xtatadi, bu `false && true` va `! true` da yolg'on to'xtatish beradi hamda `if` tanasidagi xatoni payqamaydi.
  checklist:
    - "if sharti, &&/|| ning chap qismi va ! da errexit bostiriladi"
    - "&&/|| ning o'ng qismi va if tanasi chaqiruvchi kontekstini meros qiladi"
    - "Quvur a'zolari to'xtatmaydi, to'xtash quvurning umumiy holati bo'yicha (pipefail bilan eng o'ngdagi nolga teng bo'lmagani)"
    - "To'xtaganda keyingi buyruqlar bajarilmaydi, status to'xtatgan buyruq holati"
    - "e o'chirilgan bo'lsa hech qachon to'xtamaydi"
---

## Muammo

Tipik hodisa: zaxira skripti `pg_dump db | gzip > backup.gz` bajaradi. Ma'lumotlar bazasiga ulanish xato bergan, `pg_dump` 1 bilan tugagan, lekin `gzip` bo'sh kirishni muvaffaqiyatli siqqan va quvur 0 qaytargan. Skript "zaxira olindi" deb yozadi, ertasiga esa 0 baytli fayl topiladi. Boshqa skriptda `set -e` bor, lekin `cleanup` funksiyasi `if` ichida chaqirilgani uchun uning ichidagi xatolar e'tiborsiz qoladi. Uchinchisida `local out=$(buyruq)` buyruqning xatosini yutib yuboradi.

Bash'da skript yozish oson, to'g'ri yozish esa qiyin: xatolar jimgina o'tib ketadi, chunki shell'ning yagona "qaytarish qiymati" bu chiqish kodi, uni esa tekshirmasangiz hech kim o'qimaydi. Bu dars chiqish kodlarining ma'nosini, shart, sikl va funksiyalarning kod bilan bog'liqligini, `set -euo pipefail` ning aniq qoidalari va istisnolarini o'rgatadi.

## Asosiy g'oya

### Chiqish kodi: skriptning qaytarish qiymati

Har jarayon tugaganda yadroga 0 dan 255 gacha son qaytaradi, ota jarayon uni `wait` bilan oladi. Shell buni `$?` o'zgaruvchisida saqlaydi. Kelishuv: **0 muvaffaqiyat**, noldan farqli har qanday son xato. Shell qo'shimcha kodlar belgilaydi. Real chiqish (bash 5.2.21, skript fayli `13a.sh`, `2>/dev/null` bilan):

```bash
nonexistent_cmd 2>/dev/null;       echo "topilmadi: $?"
printf '#!/bin/sh\necho hi\n' > /tmp/l13/noexec.sh
/tmp/l13/noexec.sh 2>/dev/null;    echo "ijro huquqi yo'q: $?"
sh -c 'exit 3';                    echo "exit 3: $?"
sh -c 'exit 143';                  echo "exit 143: $?"
sh -c 'kill -TERM $$';             echo "SIGTERM: $?"
sh -c 'kill -KILL $$';             echo "SIGKILL: $?"
sh -c 'kill -INT $$';              echo "SIGINT: $?"
! true;                            echo "! true: $?"
```

```text
topilmadi: 127
ijro huquqi yo'q: 126
exit 3: 3
exit 143: 143
SIGTERM: 143
SIGKILL: 137
SIGINT: 130
! true: 1
```

127: buyruq topilmadi, 126: topildi, lekin ijro etib bo'lmaydi (yuqorida fayl `x` huquqisiz). **128 + n**: jarayon n-signal bilan o'ldirilgan (SIGTERM 15 → 143, SIGKILL 9 → 137, SIGINT 2 → 130). E'tibor bering, `exit 143` va SIGTERM `$?` da bir xil ko'rinadi: farqni faqat `wait` holati ko'rsatadi (birinchi laboratoriya). `!` buyruq holatini teskari qiladi.

`$?` har buyruqdan keyin qayta yoziladi, shuning uchun uni darrov o'qing yoki saqlang. Real bash'da `false; echo "birinchi: $?"` `birinchi: 1` berdi, lekin `false; echo ora; echo "ikkinchi: $?"` `ikkinchi: 0` berdi, chunki ikkinchi `$?` o'rtadagi `echo` niki. Saqlash uchun: `false; rc=$?; echo ora; echo "$rc"` (`saqlangan: 1`). Qavs ichidagi buyruqlar subshell'da bajariladi va `(exit 5); echo $?` `5` chop etdi: `exit` faqat subshell'ni tugatadi, skriptni emas.

### Shartlar: if buyruq ishga tushiradi

`if` ifoda emas, **buyruq** bajaradi va uning holatini tekshiradi: 0 bo'lsa `then`. `[ ... ]` ham oddiy buyruq (`test`), `[[ ... ]]` esa bash kalit so'zi (word splitting qilmaydi, 12-dars). Tuzoqlar: `[ ]` da `>` yo'naltirish belgisi bo'lgani uchun uni `\>` deb yozish kerak va u **satr** tartibida solishtiradi: real bash'da `[ 10 -gt 9 ]` 0, `[ 10 \> 9 ]` esa 1 berdi. Sonlar uchun `-gt`, `-lt`, `-eq` yoki `(( ))`. `A && B || C` if-else emas: `true && false || echo C` real bash'da `C bajarildi` chop etdi, chunki `B` xato bersa `C` ham ishlaydi. Shartli tarmoq uchun `if ... then ... else ... fi`.

### Sikllar va funksiyalar

`for f in a.log "b c.log"; do ... done` ro'yxat bo'yicha, `while buyruq; do ... done` buyruq 0 bergancha, `while read -r line` esa kirishni qator-ma-qator o'qiydi. Funksiya `return n` bilan holat qaytaradi (u 0 dan 255 gacha, natijaviy matn uchun `echo` va `$(...)`), ichki o'zgaruvchilar `local` bilan e'lon qilinadi, aks holda global bo'ladi. Real chiqish (fayl `13d.sh`):

```bash
calc() { local x=1; x=2; echo "ichkarida x=$x"; return 7; }
x=0
calc
echo "kod=$? tashqarida x=$x"
for f in a.log "b c.log"; do echo "[$f]"; done
i=0
while [ $i -lt 3 ]; do echo "i=$i"; i=$((i+1)); done
n=5
[ "$n" -gt 3 ] && echo katta || echo kichik
```

```text
ichkarida x=2
kod=7 tashqarida x=0
[a.log]
[b c.log]
i=0
i=1
i=2
katta
```

`local` tufayli funksiya tashqi `x=0` ni buzmadi. `"b c.log"` qo'shtirnoqda bo'lgani uchun probelli nom bitta element bo'ldi. Muhim istisno: quvurdagi har buyruq alohida jarayonda bajariladi, shuning uchun `printf 'a\nb\n' | while read -r l; do n=$((n+1)); done; echo $n` real bash'da `0` chop etdi (o'zgaruvchi subshell'da qoldi), `done < <(printf 'a\nb\n')` bilan esa `2`.

## Chuqurroq: set -e, -u, pipefail va trap

### set -e (errexit) va uning istisnolari

`set -e` oddiy buyruq noldan farqli holat bersa skriptni to'xtatadi. Lekin bash qo'llanmasi bir necha istisno belgilaydi: `while`/`until` sharti, `if` sharti, `&&` va `||` ro'yxatining oxirgisidan boshqa buyruqlari, quvurning oxirgisidan boshqa a'zolari va `!` bilan teskari qilingan buyruq. Bundan tashqari, ignor kontekstda chaqirilgan funksiya ichida ham errexit o'chadi. Real natijalar (har buyruq `set -e` bilan, fayl `13b.sh`):

```text
kod=1 | false; echo keyin |  
kod=0 | if false; then :; fi; echo keyin | keyin 
kod=0 | false || true; echo keyin | keyin 
kod=0 | false && true; echo keyin | keyin 
kod=1 | true && false; echo keyin |  
kod=0 | ! true; echo keyin | keyin 
kod=0 | f() { false; echo f-ichida; }; if f; then :; fi; echo keyin | f-ichida keyin 
kod=1 | f() { false; echo f-ichida; }; f; echo keyin |  
kod=1 | x=$(false); echo keyin |  
kod=0 | f() { local x=$(false); echo keyin; }; f | keyin 
kod=1 | i=0; ((i++)); echo keyin |  
kod=0 | false | true; echo keyin | keyin 
kod=1 | set -o pipefail; false | true; echo keyin | 
```

Bu jadvalni o'qish kerak: `false && true` to'xtatmaydi, `true && false` to'xtatadi (o'ng qism hisobga olinadi). Funksiya `if` ichida chaqirilganda `f-ichida` chop etildi, ya'ni `false` e'tiborsiz qoldi. `x=$(false)` to'xtatdi, `local x=$(false)` esa to'xtatmadi, chunki buyruq holati `local` ning holati. `((i++))` ifoda 0 ni qaytarib holat 1 berdi. Shu sababli `set -e` ishonchli xavfsizlik to'ri emas, ko'p xatoni jimgina o'tkazadi. Muhim buyruqlarda aniq tekshiruv yozing: `cmd || { echo "xato" >&2; exit 1; }`.

### set -u va pipefail

`set -u` aniqlanmagan o'zgaruvchiga murojaatni xato qiladi: `set -u; echo "a=$a"` real bash'da `bash: line 1: a: unbound variable` chop etdi va kod 127 bilan tugadi (bu mashinada), `${a:-bosh}` esa xatosiz `a=bosh` berdi. Bu `rm -rf "$DIR"/*` kabi xatolarni to'xtatadi, lekin **bo'sh** qiymatni emas, shu sababli `${DIR:?}` hamon kerak (12-dars).

`pipefail`siz quvur holati oxirgi buyruqniki: `false | true` 0 beradi, `PIPESTATUS` esa har a'zoni saqlaydi. `set -o pipefail` bilan quvur holati eng o'ngdagi noldan farqli a'zoniki. Yon ta'sir (10-dars bilan bog'liq): erta chiqadigan o'quvchilar yolg'on xato beradi. Real chiqish: `yes | head -1` uchun `PIPESTATUS` `141 0`, `pipefail` bilan `$?` = 141 (SIGPIPE 13 + 128). Bu bayroq dash'da yo'q: Ubuntu 24.04'da `/bin/sh` dash (0.5.12) va `sh -c 'set -o pipefail'` real chiqishda `sh: 1: set: Illegal option -o pipefail` berdi.

### trap

`trap 'buyruq' EXIT` shell chiqayotganda har qanday sababda (oddiy tugash, `exit`, errexit) bajariladi. Real natija: `trap "echo tozalash" EXIT; echo ish; exit 3` `ish`, `tozalash` chop etdi va kod 3 qaytardi; `set -e; false` bilan ham `tozalash` ishladi (kod 1). `trap 'buyruq' ERR` errexit bosqichida ishlaydi va qator raqamini beradi: `trap "echo ERR-trap qator \$LINENO" ERR` `ERR-trap qator 1` chop etdi. Vaqtinchalik katalog uchun odatiy andoza: `tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT`. Signal qabul qilingandagi tozalash (SIGTERM) haqida 57-dars.

## Misol: holat, kod va errexit modelda

Birinchi laboratoriya shell'ning `$?` hosil qilishini ko'rsatadi: yadro `wait` ga yoki chiqish kodini, yoki signal raqamini beradi, shell esa signalni 128 + n ga aylantiradi. To'rt bola: `exit(3)`, `exit(143)`, SIGTERM va SIGKILL bilan o'ldirilgan. Natija real shell bilan mos (jadvaldagi `$?` ustuni yuqoridagi `3`, `143`, `143`, `137`):

```os run
// Shell'ning $? ni hisoblashi: wait() natijasi -> chiqish kodi yoki 128 + signal
const k = new os.Kernel();
const rows: { bola: string; wait: string; "$?": number }[] = [];
k.spawn(function* sh(sys) {
  const kids = new Map<number, string>();
  kids.set(yield sys.fork(function* () { return 3; }, "exit3"), "exit(3)");
  kids.set(yield sys.fork(function* () { return 143; }, "exit143"), "exit(143)");
  const t = yield sys.fork(function* (c) { yield c.pause(); return 0; }, "term");
  const x = yield sys.fork(function* (c) { yield c.pause(); return 0; }, "kill");
  kids.set(t, "SIGTERM bilan o'ldirildi"); kids.set(x, "SIGKILL bilan o'ldirildi");
  yield sys.yield();
  yield sys.kill(t, 15);
  yield sys.kill(x, 9);
  for (let i = 0; i < 4; i++) {
    const st = yield sys.wait();
    const sig = st.signal !== undefined;
    rows.push({
      bola: kids.get(st.pid)!,
      wait: sig ? `signal=${st.signal} (${os.signalName(st.signal)})` : `code=${st.code}`,
      "$?": sig ? 128 + st.signal : st.code,
    });
  }
  return 0;
}, { name: "sh" });
k.run();
rows.sort((a, b) => a.bola.localeCompare(b.bola));
os.table(rows);
```

```text
 bola                     | wait                | $?
--------------------------+---------------------+-----
 exit(143)                | code=143            | 143
 exit(3)                  | code=3              | 3
 SIGKILL bilan o'ldirildi | signal=9 (SIGKILL)  | 137
 SIGTERM bilan o'ldirildi | signal=15 (SIGTERM) | 143
```

Jadvalda `exit(143)` va SIGTERM ikkalasi `$?` = 143 beradi, lekin `wait` ustunida farq ko'rinadi: `code=143` va `signal=15 (SIGTERM)`. Shu sababli skriptda `$?` = 143 ko'rsangiz, jarayon signal bilan o'lganini kafolatlay olmaysiz. Model chegarasi: o'ldirish `sys.kill` bilan qilingan va `core` bayrog'i ko'rsatilmaydi.

Ikkinchi laboratoriya `&&`, `||`, `!`, `if` va quvur holatini baholaydi (hali errexit yo'q). Buyruq daraxti ostida `status` funksiyasi ishlaydi va qaysi buyruqlar bajarilganini ham yozadi. Natija real bash bilan mos: `false && true` o'ng qismni bajarmaydi, `false | true` pipefailsiz 0, pipefail bilan 1:

```os run
// Buyruq daraxti: har oddiy buyruq nomi va chiqish kodiga ega. Bu yerda faqat holat (status) hisoblanadi.
type Node =
  | { k: "cmd"; name: string; st: number }
  | { k: "pipe"; parts: Node[] }            // a | b | c
  | { k: "and"; l: Node; r: Node }          // l && r
  | { k: "or"; l: Node; r: Node }           // l || r
  | { k: "not"; c: Node }                   // ! c
  | { k: "if"; cond: Node; then: Node[]; els?: Node[] };
const cmd = (name: string, st: number): Node => ({ k: "cmd", name, st });

function status(n: Node, pipefail: boolean, ran: string[]): number {
  switch (n.k) {
    case "cmd": ran.push(n.name); return n.st;
    case "pipe": {
      const sts = n.parts.map((p) => status(p, pipefail, ran));
      if (!pipefail) return sts[sts.length - 1];                      // oxirgi buyruq holati
      return [...sts].reverse().find((s) => s !== 0) ?? 0;            // eng o'ngdagi nolga teng bo'lmagan
    }
    case "and": { const l = status(n.l, pipefail, ran); return l === 0 ? status(n.r, pipefail, ran) : l; }
    case "or": { const l = status(n.l, pipefail, ran); return l !== 0 ? status(n.r, pipefail, ran) : l; }
    case "not": return status(n.c, pipefail, ran) === 0 ? 1 : 0;
    case "if": {
      const c = status(n.cond, pipefail, ran);
      let st = 0;
      for (const x of c === 0 ? n.then : n.els ?? []) st = status(x, pipefail, ran);
      return st;
    }
  }
}

const T = cmd("true", 0), F = cmd("false", 1);
const exprs: [string, Node][] = [
  ["false && true", { k: "and", l: F, r: T }],
  ["true && false", { k: "and", l: T, r: F }],
  ["false || true", { k: "or", l: F, r: T }],
  ["! true", { k: "not", c: T }],
  ["false | true", { k: "pipe", parts: [F, T] }],
  ["true | false | true", { k: "pipe", parts: [T, F, T] }],
  ["if false; then A; else B; fi", { k: "if", cond: F, then: [cmd("A", 0)], els: [cmd("B", 0)] }],
];
const rows = exprs.map(([text, n]) => {
  const r1: string[] = [], r2: string[] = [];
  const a = status(n, false, r1), b = status(n, true, r2);
  return { ifoda: text, bajarildi: r1.join(" "), "$?": a, "pipefail bilan": b };
});
os.table(rows);
```

```text
 ifoda                        | bajarildi       | $? | pipefail bilan
------------------------------+-----------------+----+----------------
 false && true                | false           | 1  | 1
 true && false                | true false      | 1  | 1
 false || true                | false true      | 0  | 0
 ! true                       | true            | 1  | 1
 false | true                 | false true      | 0  | 1
 true | false | true          | true false true | 0  | 1
 if false; then A; else B; fi | false B         | 0  | 0
```

Jadvalda ko'rinadi: `true | false | true` ning uch buyrug'i ham bajariladi (quvur a'zolari parallel ishlaydi), lekin holat qoidasi turlicha: oxirgisi yoki eng o'ngdagi noldan farqli. `if false; then A; else B; fi` da `A` bajarilmaydi, `B` bajariladi va holat 0.

### Mashq: set -e qoidalarini yozing

Starter yuqori darajadagi ifoda noldan farqli holat berganda to'xtatadi. Bu `false && true` ni va `! true` ni noto'g'ri to'xtatadi, `if` tanasidagi xatoni esa payqamaydi. Errexit kontekstini (ignor yoki oddiy) kuzatib boring:

```os run
type Node =
  | { k: "cmd"; name: string; st: number }
  | { k: "pipe"; parts: Node[] }            // a | b | c
  | { k: "and"; l: Node; r: Node }          // l && r
  | { k: "or"; l: Node; r: Node }           // l || r
  | { k: "not"; c: Node }                   // ! c
  | { k: "if"; cond: Node; then: Node[]; els?: Node[] };
interface Opt { e?: boolean; pipefail?: boolean }
interface Res { status: number; ran: string[]; exited: boolean }
const cmd = (name: string, st: number): Node => ({ k: "cmd", name, st });

// set -e modeli. Hozir: yuqori darajadagi har bir ifoda noldan farqli holat bersa skript to'xtaydi.
// TODO: bash qoidalari: if sharti, && va || ro'yxatining oxirgisidan boshqasi, ! va quvurning oxirgisidan
// boshqa buyruqlari xatoda skriptni to'xtatmaydi (ignore konteksti); quvur holati esa quvurning o'zi bo'yicha hisoblanadi.
function runScript(script: Node[], opt: Opt): Res {
  const ran: string[] = [];
  const ev = (n: Node): number => {
    switch (n.k) {
      case "cmd": ran.push(n.name); return n.st;
      case "pipe": {
        const sts = n.parts.map(ev);
        return opt.pipefail ? ([...sts].reverse().find((s) => s !== 0) ?? 0) : sts[sts.length - 1];
      }
      case "and": { const l = ev(n.l); return l === 0 ? ev(n.r) : l; }
      case "or": { const l = ev(n.l); return l !== 0 ? ev(n.r) : l; }
      case "not": return ev(n.c) === 0 ? 1 : 0;
      case "if": {
        let st = 0;
        for (const x of ev(n.cond) === 0 ? n.then : n.els ?? []) st = ev(x);
        return st;
      }
    }
  };
  let status = 0;
  for (const n of script) {
    status = ev(n);
    if (opt.e && status !== 0) return { status, ran, exited: true };
  }
  return { status, ran, exited: false };
}

const F = cmd("false", 1), T = cmd("true", 0), after = cmd("keyin", 0);
const show = (r: Res) => `status=${r.status} ran=[${r.ran.join(" ")}] exited=${r.exited}`;
console.log("set -e; false; keyin       ->", show(runScript([F, after], { e: true })));
console.log("set -e; false && true; keyin ->", show(runScript([{ k: "and", l: F, r: T }, after], { e: true })));
```

```os test
const run = (s: Node[], o: Opt) => runScript(s, o);
const j = (a: string[]) => JSON.stringify(a);
check("oddiy xato to'xtatadi, e yo'q bo'lsa davom etadi", () => {
  const a = run([F, after], { e: true }), b = run([F, after], {});
  return j(a.ran) === j(["false"]) && a.exited && a.status === 1 && j(b.ran) === j(["false", "keyin"]) && !b.exited && b.status === 0;
});
check("if sharti va || ning chap qismi to'xtatmaydi", () => {
  const r1 = run([{ k: "if", cond: F, then: [cmd("A", 0)], els: [cmd("B", 0)] }, after], { e: true });
  const r2 = run([{ k: "or", l: F, r: T }, after], { e: true });
  return j(r1.ran) === j(["false", "B", "keyin"]) && !r1.exited && j(r2.ran) === j(["false", "true", "keyin"]) && !r2.exited;
});
check("false && true to'xtatmaydi, true && false to'xtatadi", () => {
  const a = run([{ k: "and", l: F, r: T }, after], { e: true }), b = run([{ k: "and", l: T, r: F }, after], { e: true });
  return j(a.ran) === j(["false", "keyin"]) && !a.exited && j(b.ran) === j(["true", "false"]) && b.exited && b.status === 1;
});
check("! bilan teskari qilingan buyruq to'xtatmaydi", () => {
  const r = run([{ k: "not", c: T }, after], { e: true });
  return j(r.ran) === j(["true", "keyin"]) && !r.exited;
});
check("quvur: pipefailsiz oxirgisi, pipefail bilan eng o'ngdagi xato", () => {
  const p: Node = { k: "pipe", parts: [F, T] };
  const a = run([p, after], { e: true }), b = run([p, after], { e: true, pipefail: true });
  return !a.exited && j(a.ran) === j(["false", "true", "keyin"]) && b.exited && b.status === 1 && j(b.ran) === j(["false", "true"]);
});
check("if tanasi chaqiruvchi kontekstini meros qiladi", () => {
  const body: Node = { k: "if", cond: T, then: [F, cmd("A", 0)] };
  const a = run([body, after], { e: true });
  const ign = run([{ k: "or", l: body, r: T }, after], { e: true });
  return j(a.ran) === j(["true", "false"]) && a.exited && j(ign.ran) === j(["true", "false", "A", "keyin"]) && !ign.exited;
});
```

Testlar yuqoridagi real bash jadvaliga mos: `if` sharti, `||`, `&&`, `!` va quvur holatlari. Oxirgi test `if` tanasi ignor kontekstda (`||` ning chap qismida) bo'lsa ichidagi xato ham e'tiborsiz qolishini tekshiradi: bu bash qo'llanmasidagi "kontekst meros qilinadi" qoidasi.

## Qachon qo'llamaslik kerak

- **`set -e` ni xatolarni qayta ishlash deb o'ylamang.** Istisnolar ro'yxati uzun va funksiya `if` ichida chaqirilsa sezilmaydi. Kritik qadamlarda `|| { ...; exit 1; }` yoki alohida `if` bilan tekshiring.
- **Skript 100 qatordan oshsa yoki tuzilmali ma'lumot bilan ishlasa Python/Go ishlating.** JSON, massivlar ichida massivlar, xato turlari, testlar bash'da og'riqli. Bash "yelimlovchi" til: buyruqlarni ketma-ket ishga tushirish va quvur uchun yaxshi.
- **`#!/bin/sh` bilan bash xususiyatlarini ishlatmang.** `pipefail`, `[[ ]]`, massivlar, `local` ning ba'zi shakllari dash'da yo'q yoki boshqacha. Shebang'ni `#!/usr/bin/env bash` deb yozing yoki faqat POSIX qismida qoling.
- **Kasr sonlar va aniq arifmetika uchun bash'ga tayanmang.** `$(( ))` faqat butun sonlar bilan ishlaydi. Kasr uchun `awk` (11-dars) yoki to'liq til.
- **Parollar va tokenlarni `set -x` bilan loglamang.** Trace o'zgaruvchi qiymatlarini chop etadi.

## Production'da

- **Boshlanishi:** `#!/usr/bin/env bash` va `set -euo pipefail`. Bu ehtiyot choralari to'plami, lekin kafolat emas: istisnolar ustida ishlashni o'rganing, kritik joyda aniq tekshiruv yozing.
- **Tozalash `trap`da:** `tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT`. Skript qayerda to'xtasa ham vaqtinchalik fayl qolmaydi (SIGKILL bundan mustasno: uni trap tutolmaydi).
- **Xabarlar stderr'ga:** `echo "xato" >&2`. stdout ma'lumot uchun, shunda skript natijasi quvurda ishlatilganda aralashmaydi.
- **Chiqish kodi shartnoma:** cron, systemd va CI noldan farqli kodni "ishlamadi" deb hisoblaydi. Shuning uchun skript oxirgi buyrug'idan tashqari ma'noli kod bilan chiqsin (`exit 2` konfig xatosi uchun, `exit 1` umumiy xato uchun).
- **`shellcheck` CI'da:** `local x=$(...)` kabi yutilgan holatlar (SC2155) va qo'shtirnoqsiz o'zgaruvchilar (SC2086) avtomatik topiladi.
- **Idempotentlik:** skript ikki marta ishlaganda ham zarar bermasin: `mkdir -p`, `ln -sfn`, `grep -q ... || echo ... >> fayl`.

## Xulosa

- Chiqish kodi: 0 muvaffaqiyat, 126/127 ishga tushmadi/topilmadi, 128 + n signal. `exit 143` va SIGTERM `$?` da farq qilmaydi, farq faqat `wait` holatida.
- `if` buyruq bajaradi; `[ ]` buyruq, `[[ ]]` kalit so'z; `A && B || C` if-else emas; quvurdagi sikl subshell'da ishlaydi va o'zgaruvchilarni ota shell'ga qaytarmaydi.
- `set -e` istisnolari: if sharti, `&&`/`||` ning chap qismi, `!`, quvur a'zolari, ignor kontekstdagi funksiya; `local x=$(cmd)` va `((i++))` tuzoqlari.
- `set -u` aniqlanmagan o'zgaruvchini xato qiladi (bo'sh qiymatni emas); `pipefail` quvur holatini eng o'ngdagi xato qiladi (SIGPIPE 141 yolg'on xato berishi mumkin) va dash'da ishlamaydi.
- `trap ... EXIT` ishonchli tozalash beradi. Aniq tekshiruv, shellcheck va stderr'ga xabarlar skriptni production'ga tayyorlaydi.
