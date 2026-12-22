---
n: 52
slug: atomic-memory-ordering
title: "Atomic operatsiyalar, cache coherence, memory ordering va false sharing"
summary: "Atomik amal protsessorda qanday bo'linmas bo'ladi (lock xadd, cmpxchg), cache coherence (MESI) nega bitta cache line'ni yadrolar orasida ko'chiradi va qo'shni hisoblagichlar nega bir-birini sekinlashtiradi (false sharing, real o'lchov: 1800-2300 ms ga qarshi 240 ms). x86-TSO modelida store buffer sabab loads stores'dan o'zib ketadi: store buffering litmus testi laboratoriyada SC va TSO'da, real x86'da C bilan 2 000 000 urinishda sanaladi. C11 memory order'lar, acquire/release va kernel barrier'lari."
duration: 60
sources:
  - id: k-memory-barriers
    note: "Memory barrier turlari (smp_mb, smp_rmb, smp_wmb), acquire/release, READ_ONCE/WRITE_ONCE va 'protsessorlar nimani kafolatlaydi' bo'limlari"
  - id: x86-tso
    note: "x86-TSO modeli: har protsessorda FIFO store buffer, o'z yozuvini buferdan o'qish, locked instruksiyalar va mfence buferni bo'shatadi; SB va MP litmus testlari"
  - id: perfbook
    note: "Memory barriers va cache coherence bo'limlari: protsessor keshlari, store buffer va invalidation queue'lar"
  - id: drepper-memory
    note: "3.3 (MESI protokoli, cache line egalik holatlari) va 3.3.4 (ko'p protsessorli kesh, false sharing)"
quiz:
  - q: "Ikki oqim har biri o'z hisoblagichini 50 000 000 marta atomik oshiradi. Hisoblagichlar massivda qo'shni (4 bayt farq bilan). Bitta cache line ichida bo'lgani uchun dastur 7-9 barobar sekin ishladi. Bu qanday hodisa va nima qilish kerak?"
    options:
      - "Data race: ikki oqim bitta line'ga yozmoqda, hisoblagichlarni umumiy mutex bilan o'rash"
      - "Scheduler ikkala oqimni bitta yadroga bog'lagan: `taskset` bilan ikkiga ajratish kerak"
      - "False sharing: hisoblagichlarni 64 baytlik padding bilan alohida line'larga ajratish"
      - "Atomik amalning o'zi shunchalik sekin: tezlik uchun oddiy `++` amaliga qaytish kerak"
    answer: 2
    explain: "Hisoblagichlar ham mustaqil, data race ham yo'q, lekin MESI protokoli yozuvchi yadroga line'ning yagona egaligini (Modified) beradi va boshqasidagi nusxani Invalid qiladi. Natijada line yadrolar orasida ping-pong qiladi. Padding bilan o'lchovda 1800-2300 ms dan 240 ms ga tushdi. Mutex yanada sekinlashtiradi, oddiy `++` esa race qo'shadi."
  - q: "x86 protsessorida store buffering (SB) testi: T0 `x=1; r1=y`, T1 `y=1; r2=x`. Real C dasturida `memory_order_relaxed` bilan 2 000 000 urinishda `r1=0, r2=0` bir necha ming marta chiqdi. seq_cst bilan 0 marta. Nega?"
    options:
      - "Relaxed rejimda kompilyator `x` va `y` ga yozuvlarni keraksiz deb topib, tashlab yuboradi"
      - "Store buffer'dagi yozuv hali umumiy keshga chiqmasidan, keyingi load eski qiymatni o'qiydi"
      - "x86 bitta yadroning ikkita load amalini o'zaro qayta tartiblaydi, seq_cst buni taqiqlaydi"
      - "seq_cst ikkala oqimni bitta CPU'da navbat bilan bajaradi, shunda poyga umuman bo'lmaydi"
    answer: 1
    explain: "x86-TSO'da store o'z buferida kutadi, keyingi load esa boshqa manzildan o'qiy oladi: 'load store'dan o'zib ketadi'. Bu x86'da ruxsat etilgan yagona qayta tartiblash turi. seq_cst store `xchg` yoki mfence bilan buferni bo'shatadi. Kompilyator yozuvni tashlamaydi, load-load qayta tartiblash x86'da yo'q, yadro bog'lash yo'q."
  - q: "Message passing: T0 `data=42; flag=1`, T1 `if (flag==1) read(data)`. x86'da bu hech qachon `flag=1` va eski `data` ko'rinishini bermaydi, lekin ARM'da berishi mumkin. Portativ C kodida nima qilish kerak?"
    options:
      - "Hech narsa qilish shart emas: x86'da sinov o'tgan bo'lsa, C kodi boshqa CPU'da ham to'g'ri"
      - "`flag`ni `volatile` qilish: kompilyator ham, ARM protsessori ham tartibni saqlab qoladi"
      - "`data` yozuvi va o'qishini `relaxed` atomic qilish, `flag`ni esa oddiy o'zgaruvchi qoldirish"
      - "`flag`ga release store va acquire load: `data` `flag`dan oldin ko'rinishi kafolatlanadi"
    answer: 3
    explain: "x86 store-store va load-load tartibini saqlaydi, shuning uchun xato x86'da ko'rinmaydi, lekin C11 modeli bunga kafolat bermaydi: kompilyator yoki ARM almashtirishi mumkin. Release/acquire juftligi aynan kerakli kafolatni beradi va x86'da qo'shimcha buyruqsiz (oddiy `mov`) kompilyatsiya bo'ladi. Seq_cst ham ishlaydi, lekin keraksiz qimmat. `volatile` C'da tartib bermaydi."
  - q: "`atomic_fetch_add(&n, 1)` x86-64'da qaysi buyruqqa aylandi va nima uchun u bo'linmas?"
    options:
      - "`lock xadd`: `lock` prefiksi cache line'ni butun amal davomida eksklyuziv ushlab turadi"
      - "Oddiy `add` va keyin `mfence`: fence o'qish, qo'shish va yozishni bitta amalga aylantiradi"
      - "`syscall` orqali: kernel amal davomida uzilishlarni o'chirib, bo'linmaslikni ta'minlaydi"
      - "`mov` va `inc`: x86'da tekislangan xotiraga har qanday buyruqlar ketma-ketligi atomik"
    answer: 0
    explain: "Kompilyator chiqishida `lock xadd` ko'rindi. `lock` prefiksi amal davomida line'ni Modified holatda ushlab turadi, boshqa yadro bu paytda unga tega olmaydi. Atomic uchun system call kerak emas. Oddiy `add` + `mfence` read-modify-write'ni bo'linmas qilmaydi."
  - q: "Laboratoriyada `SB+mfence` TSO modelida `r1=0, r2=0` natijasini bermadi. Real kod uchun bundan qanday xulosa to'g'ri?"
    options:
      - "mfence hamma xotira murojaatini tezlashtiradi: uni har bir store'dan keyin qo'yish kerak"
      - "mfence TSO modelidagina ta'sir qiladi, real x86 protsessorda u hech narsani o'zgartirmaydi"
      - "Fence store-load tartibi muhim joyga kerak (masalan Dekker), qolgan joyda u ortiqcha"
      - "Fence faqat ARM'ga kerak: x86'da `SB` testi fence'siz ham doim to'g'ri natija beradi"
    answer: 2
    explain: "Real x86 dasturida ham seq_cst variantida 0 marta chiqdi. Fence narxli: u store buffer'ni bo'shatishga majbur qiladi. x86'da qolgan tartiblar bepul saqlanadi, shuning uchun fence faqat store-load tartibini talab qiladigan algoritmlarda kerak. Uni har joyga qo'yish ortiqcha ehtiyotkorlik. Fence real x86'da ishlaydi, SB testi ham aynan x86'da fence'siz (0, 0) berishi mumkin."
  - q: "Node.js `SharedArrayBuffer` ustida ikki worker `Atomics.store(v, 0, 1)` va `Atomics.load(v, 1)` ni ishlatadi (Dekker kabi). JavaScript xotira modeli bu amallar uchun nima kafolatlaydi?"
    options:
      - "Kafolat yo'q: x86'ning store buffer'i sabab `r1=0, r2=0` natijasi chiqishi mumkin"
      - "Atomics amallari sequentially consistent: yagona umumiy tartib bor, `r1=0, r2=0` chiqmaydi"
      - "Faqat `Atomics.add` kabi read-modify-write atomik, `store` va `load` esa oddiy murojaat"
      - "Kafolat uchun har `Atomics.store` dan keyin `Atomics.wait` chaqirib, tartib o'rnatish kerak"
    answer: 1
    explain: "ECMAScript'da Atomics amallari seq_cst: ular uchun yagona umumiy tartib bor, shuning uchun SB natijasi (`r1=0, r2=0`) chiqmaydi. `Atomics.store` va `load` oddiy xotira murojaati emas, shuning uchun x86 store buffer'i haqidagi mulohaza ularga taalluqli emas. `Atomics.wait` kutish uchun, tartib uchun emas."
task:
  title: "Fence qaysi natijani yopadi"
  prompt: |
    Ikkita funksiya yozing.

    `fenceAfterStores(test)` - litmus testning nusxasini qaytaradi, unda **har `st` amalidan keyin** `["fence"]` qo'yilgan (asl test o'zgarmaydi).

    `report(test, regs)` - `{ sc, tso, tsoFenced }` obyektini qaytaradi: `regs` natija shu test uchun SC modelida, TSO modelida va fence'lar qo'yilgan versiyasining TSO modelida mumkinmi (`true` yoki `false`). `os.litmus.run(test, model).allowed(regs)` dan foydalaning.

    Testlar `os.litmus.tests.SB` va `MP` hamda sizning o'zingiz yig'gan boshqa o'zgaruvchi nomli testda tekshiriladi.
  lang: ts
  starter: |
    type Op = any[];
    type Test = { name?: string; init?: Record<string, number>; threads: Op[][] };

    function fenceAfterStores(test: Test): Test {
      // TODO: har ["st", ...] dan keyin ["fence"] qo'shing, asl testga tegmang
      return test;
    }

    function report(test: Test, regs: Record<string, number>) {
      // TODO: sc, tso va tsoFenced ni hisoblang
      return { sc: false, tso: false, tsoFenced: false };
    }

    console.log(report(os.litmus.tests.SB as Test, { r1: 0, r2: 0 }));
  solution: |
    type Op = any[];
    type Test = { name?: string; init?: Record<string, number>; threads: Op[][] };

    function fenceAfterStores(test: Test): Test {
      return {
        ...test,
        threads: test.threads.map((th) => th.flatMap((op) => (op[0] === "st" ? [op, ["fence"]] : [op]))),
      };
    }

    function report(test: Test, regs: Record<string, number>) {
      const allowed = (t: Test, m: "sc" | "tso") => os.litmus.run(t as any, m).allowed(regs);
      return { sc: allowed(test, "sc"), tso: allowed(test, "tso"), tsoFenced: allowed(fenceAfterStores(test), "tso") };
    }

    console.log(report(os.litmus.tests.SB as Test, { r1: 0, r2: 0 }));
  solutionNotes: |
    - `flatMap` har `st` o'rniga ikki elementli ro'yxat (`st`, `fence`) beradi, boshqa amallar o'zgarmaydi. Yangi obyekt qaytariladi, asl test o'zgarmaydi.
    - SB'da `r1=0, r2=0` SC'da mumkin emas (hech bo'lmaganda bitta load yangi qiymatni ko'radi), TSO'da store buffer tufayli mumkin, `st` dan keyingi fence buferni bo'shatgani uchun yana mumkin emas.
    - MP'da `r1=1, r2=0` TSO'da ham mumkin emas, chunki x86 store'lar tartibini saqlaydi: fence kerak emas, `tso` va `tsoFenced` ikkalasi ham `false`.
    - Fence'ni load'dan oldin emas, store'dan keyin qo'yish muhim: store buferga tushgandan keyin fence uni umumiy xotiraga chiqarib yuboradi.
  checklist:
    - "Fence faqat `st` amalidan keyin qo'shiladi"
    - "Asl test obyekti o'zgarmaydi (nusxa qaytariladi)"
    - "`report` uch model uchun mustaqil natija beradi"
    - "MP testi hamma modelda `false` beradi"
---

## Muammo

Ikki oqimli servisni yozasiz: bitta oqim ma'lumotni tayyorlab, `ready = 1` bayrog'ini qo'yadi, ikkinchisi bayroqni kutib, ma'lumotni o'qiydi. Mashinangizda (x86) hech qachon xato bermaydi. Production'da ARM serverga (masalan Graviton) ko'chirdingiz, va oyda bir marta ikkinchi oqim eski ma'lumotni o'qiydi. Boshqa holat: ikkita worker mustaqil hisoblagichlarni oshiradi, hech qanday umumiy o'zgaruvchi yo'q, mutex yo'q, lekin ikki yadroda tezlik bitta yadrodagidan past. Uchinchisi: hisoblagichni `atomic` qildingiz, race ketdi, lekin tezlik baribir kutilgandan 10 barobar past.

Uchala holat protsessorning ichida nima bo'layotganini bilmasdan tushunarsiz: yadrolarning o'z keshlari bor, yozuvlar avval store buffer'da kutadi, va xotiraning bir joyi bir vaqtda hamma yadroga bir xil ko'rinmaydi. Bu darsda atomik amal protsessorda qanday bo'linmas bo'lishini, cache coherence nima ekanini, x86 va ARM tartiblash kafolatlari qanday farq qilishini va nega bitta cache line ikki yadroni sekinlashtirishini real o'lchovlar bilan ko'ramiz. 51-darsda ko'rgan race'ning chuqurroq qatlami shu.

## Asosiy g'oya

### Atomik amal

51-darsda `counter++` load, add, store uch qadam ekanini ko'rdik. **Atomik** amal bu uch qadamni boshqa yadro orasiga kira olmaydigan qilib bajaradi. x86'da buning uchun `lock` prefiksi bor: u protsessorga amal davomida cache line'ni eksklyuziv ushlashni buyuradi. C11 `atomic_fetch_add` uchun kompilyator shunday buyruq chiqaradi:

```bash
gcc -O2 -c ord.c -o ord.o
objdump -d ord.o --no-show-raw-insn | sed -n "/<st_relaxed>/,\$p" | sed "s/^ *[0-9a-f]*:\t//" | grep -vE "nop|data16|xchg +%ax|^$"
```

```text
0000000000000000 <st_relaxed>:
endbr64
movl   $0x1,0x0(%rip)        # e <st_relaxed+0xe>
ret
0000000000000010 <st_release>:
endbr64
movl   $0x1,0x0(%rip)        # 1e <st_release+0xe>
ret
0000000000000020 <st_seqcst>:
endbr64
mov    $0x1,%eax
xchg   %eax,0x0(%rip)        # 2f <st_seqcst+0xf>
ret
0000000000000030 <ld_acquire>:
endbr64
mov    0x0(%rip),%eax        # 3a <ld_acquire+0xa>
ret
0000000000000040 <fetch_add>:
endbr64
mov    $0x1,%eax
lock xadd %rax,0x0(%rip)        # 52 <fetch_add+0x12>
ret
0000000000000060 <cas>:
endbr64
mov    %edi,%eax
mov    $0x7,%edx
lock cmpxchg %edx,0x0(%rip)        # 73 <cas+0x13>
sete   %al
movzbl %al,%eax
ret
```

Bu yerda uch narsa ko'rinadi. `fetch_add` bitta `lock xadd` ga aylangan. `cas` (compare-and-swap) `lock cmpxchg` ga aylangan va `sete` natijani (bajarildimi) qaytaradi. `st_seqcst` esa `xchg` ga aylangan, `st_release` va `st_relaxed` oddiy `mov`. `xchg` xotira bilan ishlaganda har doim `lock` semantikasiga ega. Nega seq_cst store'ga `xchg` kerak, shuni quyida x86-TSO bo'limida tushuntiramiz.

CAS (`compare-and-swap`) hamma lock-free algoritmlarning asosi: "agar qiymat `eski` bo'lsa, `yangi` qilib yoz va muvaffaqiyatni qaytar". Tsikl shunday ko'rinadi: qiymatni o'qi, yangisini hisobla, CAS qil, muvaffaqiyatsiz bo'lsa (boshqa oqim o'zgartirgan) qaytadan. CAS'ning kamchiligi bor: ko'p oqim bitta joyda raqobatlashsa, ko'p urinish bekor ketadi.

### Cache coherence va MESI

Har yadroning o'z keshi (L1, L2) bor va xotira kesh orqali **cache line** (x86'da 64 bayt, bu mashinada `coherency_line_size` = 64) bloklarida ko'chadi. Ikki yadro bitta line'ning nusxasini ushlasa, ularning mosligini **cache coherence protokoli** ta'minlaydi. Eng sodda variant MESI: har yadroda line to'rt holatdan birida bo'ladi.

| Holat | Ma'no |
|---|---|
| Modified | Line faqat shu yadroda va o'zgartirilgan (xotiradagi nusxa eskirgan) |
| Exclusive | Faqat shu yadroda, o'zgarmagan |
| Shared | Bir necha yadroda, hammasi bir xil |
| Invalid | Line shu yadroda yaroqsiz |

Yozish uchun yadro line'ni Modified yoki Exclusive holatida ushlashi kerak. Boshqa yadroda nusxa bo'lsa, yozuvchi avval uni Invalid qiladi (invalidation xabari) va kerak bo'lsa yangi qiymatni o'sha yadrodan oladi. Demak, **yozuv boshqa yadroga zarar qiladi**: uning nusxasi yo'qoladi va keyingi o'qishi sekin (line'ni qayta tortish kerak).

### Store buffer va x86-TSO

Yozuvlar uchun yadro boshqa yadrolarning javobini kutib o'tirmaydi: store **store buffer** (FIFO navbat) ga tushadi, yadro esa keyingi buyruqlarga o'tadi. Buferdagi yozuvlar keyin tartib bilan umumiy keshga chiqadi. O'z yozuvini yadro buferdan o'qiydi, boshqa yadro esa uni hali ko'rmaydi. x86-TSO modeli (Sewell va boshqalar) shuni rasmiy tasvirlaydi: har yadroda FIFO store buffer, va bu bufer **store'dan keyingi load'ning o'zib ketishiga** olib keladi. Boshqa qayta tartiblashlar (load-load, store-store, load'dan keyingi store) x86'da yo'q. Locked buyruqlar (`lock`, `xchg`) va `mfence` buferni bo'shatib, ushbu o'zib ketishni to'xtatadi.

Natijada klassik **store buffering (SB)** testi: T0 `x=1` keyin `r1=y`, T1 `y=1` keyin `r2=x`. Ketma-ket izchil (sequentially consistent, SC) dunyoda hech bo'lmaganda bitta oqim ikkinchisining yozuvini ko'radi, shuning uchun `r1=0, r2=0` mumkin emas. TSO'da ikkala yozuv ham buferda qolib, ikkala load eski `0` ni o'qiy oladi.

## Chuqurroq: tartib kafolatlari va narxi

### C11 memory order'lar

Kompilyator va protsessor birgalikda tartibni o'zgartiradi. C11 (va C++11) ularga yo'riqnoma beradi: har atomik amalga `memory_order` beriladi.

| Memory order | Kafolat | x86'da narxi |
|---|---|---|
| `relaxed` | Faqat atomiklik, tartib yo'q | oddiy `mov` yoki `lock` amal |
| `release` (store) | Shu store'dan oldingi yozuvlar undan oldin ko'rinadi | oddiy `mov` |
| `acquire` (load) | Shu load'dan keyingi o'qishlar undan keyin bajariladi | oddiy `mov` |
| `seq_cst` | Hamma seq_cst amallar uchun yagona umumiy tartib | store'da `xchg` |

Message passing uchun to'g'ri pattern release/acquire:

```c
// T0
data = 42;
atomic_store_explicit(&flag, 1, memory_order_release);

// T1
if (atomic_load_explicit(&flag, memory_order_acquire) == 1)
    use(data);   // 42 ko'rinishi kafolatlangan
```

Release store'dan oldingi hamma yozuv, acquire load shu qiymatni ko'rsa, ko'rinadi. Bu **happens-before** munosabati. x86'da ikkalasi oddiy `mov`, chunki x86 store-store va load-load tartibini baribir saqlaydi. ARM'da esa oddiy `str`/`ldr` bu tartibni bermaydi, kompilyator maxsus `stlr`/`ldar` yoki to'siq qo'yadi. Shuning uchun x86'da "ishlagan" kod, `relaxed` yoki oddiy o'zgaruvchida yozilgan bo'lsa, ARM'da buzilishi mumkin. Laboratoriya ARM'ni modellamaydi (faqat SC va TSO), shuning uchun bu farqni faqat matn bilan tushuntiramiz.

### Kernel'da

Linux kernel o'z makrolariga ega (`Documentation/memory-barriers.txt`): `READ_ONCE()` va `WRITE_ONCE()` kompilyatorni murojaatni bitta qilib, buzmasdan bajarishga majbur qiladi, `smp_mb()` to'liq to'siq, `smp_rmb()` va `smp_wmb()` faqat o'qish yoki yozish to'sig'i, `smp_store_release()` va `smp_load_acquire()` C11 release/acquire'ga mos. Hujjat barcha protsessorlar uchun umumiy kafolat yo'qligini va kod eng zaif arxitekturaga moslashtirilishi kerakligini ta'kidlaydi.

### False sharing

Cache line 64 bayt bo'lgani uchun ikki mustaqil o'zgaruvchi qo'shni bo'lsa, ular bitta line'ni bo'lishadi. Birinchi yadro o'zining o'zgaruvchisiga yozsa, ikkinchi yadroning butun line'i Invalid bo'ladi, hatto ikkinchi yadro boshqa o'zgaruvchiga tegsa ham. Bu **false sharing**: mantiqan umumiy narsa yo'q, jismonan bor. Davosi: oqimlar yozadigan ma'lumotni 64 baytga (yoki 128 ga: ba'zi protsessorlar line'larni juft olib keladi) tekislash va to'ldirish (padding).

## Misol: model va real o'lchovlar

### Laboratoriya: SB va MP, SC va TSO

`os.litmus` ikkita modelni sanaydi: SC va x86-TSO (har yadroda FIFO store buffer). Uch test: `SB`, `SB+mfence`, `MP`.

```os run
const rows: any[] = [];
for (const name of ["SB", "SB+mfence", "MP"] as const) {
  const t = os.litmus.tests[name];
  const bad = name === "MP" ? { r1: 1, r2: 0 } : { r1: 0, r2: 0 };
  rows.push({
    test: name,
    "tekshiriladigan natija": JSON.stringify(bad),
    SC: os.litmus.run(t, "sc").allowed(bad) ? "mumkin" : "yo'q",
    TSO: os.litmus.run(t, "tso").allowed(bad) ? "mumkin" : "yo'q",
  });
}
os.table(rows);
os.litmus.run(os.litmus.tests.SB, "tso").print();
```

```text
 test      | tekshiriladigan natija | SC   | TSO
-----------+------------------------+------+--------
 SB        | {"r1":0,"r2":0}        | yo'q | mumkin
 SB+mfence | {"r1":0,"r2":0}        | yo'q | yo'q
 MP        | {"r1":1,"r2":0}        | yo'q | yo'q
 r1 | r2
----+----
 0  | 1
 1  | 1
 0  | 0
 1  | 0
```

`SB` natijasi SC'da mumkin emas, TSO'da mumkin. `SB+mfence` TSO'da ham yopiq, ya'ni fence store'ni umumiy ko'rinishga chiqargandan keyingina load boshlanadi. `MP`'da `r1=1, r2=0` (bayroq yangi, ma'lumot eski) TSO'da ham mumkin emas, chunki bufer FIFO: `data` yozuvi `flag` yozuvidan oldin chiqadi. Pastki jadval TSO'dagi SB uchun hamma mumkin bo'lgan `(r1, r2)` juftlari: to'rttasi ham, shu jumladan `(0, 0)`.

### Haqiqiy x86: SB 2 000 000 marta

Modelni real protsessorda tekshiramiz. Ikki oqim har urinishda sinxron boshlanadi (barrier), `x=1; r1=y` va `y=1; r2=x` bajaradi, dastur `r1=0, r2=0` holatini sanaydi. Relaxed, seq_cst store va relaxed + `atomic_thread_fence` uchta variant:

```bash
gcc -O2 -pthread sb.c -o sb_relaxed
gcc -O2 -pthread -DORDER=memory_order_seq_cst sb.c -o sb_seqcst
gcc -O2 -pthread -DFENCE sb.c -o sb_fence
for b in sb_relaxed sb_seqcst sb_fence; do echo $b; ./$b; ./$b; done
```

```text
sb_relaxed
2000000 ta urinishdan r1=0 va r2=0: 8303 marta
2000000 ta urinishdan r1=0 va r2=0: 5496 marta
sb_seqcst
2000000 ta urinishdan r1=0 va r2=0: 0 marta
2000000 ta urinishdan r1=0 va r2=0: 0 marta
sb_fence
2000000 ta urinishdan r1=0 va r2=0: 0 marta
2000000 ta urinishdan r1=0 va r2=0: 0 marta
```

Model real protsessorni tasdiqladi: relaxed rejimda bir necha ming marta "mumkin emas" tuyulgan natija chiqdi. Ya'ni "x=1 qo'ydim, keyin y ni o'qidim va 0 chiqdi, ikkinchi oqim ham shunday" real hodisa. seq_cst store `xchg` ga aylanib buferni bo'shatdi va natija yo'qoldi. Aniq raqamlar har ishga tushirishda va mashinada o'zgaradi, yo'qolishi barqaror.

### Laboratoriya: CAS tsikli

Lock-free hisoblagich: o'qi, CAS bilan yangila, muvaffaqiyatsiz bo'lsa takrorla. Model hamma tartibni sanaydi, tsikl faqat boshqa oqim qiymatni o'zgartirganda takrorlanadi, shuning uchun cheklangan.

```os run
function* inc(t: any) {
  while (true) {
    const v = yield t.load("x");
    const ok = yield t.cas("x", v, v + 1);
    if (ok) return v;
  }
}
for (const n of [2, 3]) {
  const r = os.threads.explore({ shared: { x: 0 }, threads: Array.from({ length: n }, () => inc) });
  const finals = [...new Set(r.outcomes.map((o) => o.final.x))];
  console.log(n + " oqim: yo'llar " + r.runs + ", yakuniy x = " + finals.join(","), " qaytgan qiymatlar to'plami:", [...new Set(r.outcomes.map((o) => [...(o.returns as number[])].sort().join("")))].join(" | "));
}
```

```text
2 oqim: yo'llar 6, yakuniy x = 2  qaytgan qiymatlar to'plami: 01
3 oqim: yo'llar 498, yakuniy x = 3  qaytgan qiymatlar to'plami: 012
```

Har yo'lda yakuniy `x` oqimlar soniga teng: bitta yangilanish ham yo'qolmadi. Qaytgan qiymatlar to'plami har oqim CAS muvaffaqiyatli bo'lgan paytdagi `x` qiymatini bildiradi: ular har doim `0, 1, ...` ketma-ketligini tashkil qiladi, ya'ni har oqim noyob ketma-ket raqam oldi. Bu `fetch_add`ning mohiyati.

### Laboratoriya: MESI va false sharing (o'z modelimiz)

`os` kutubxonasida kesh modeli yo'q, shuning uchun MESI'ning minimal ko'rinishini TypeScript'da o'zimiz yozamiz: har yadro va har line uchun holat, yozuvda boshqa nusxalar Invalid qilinadi, va biz line'ning yadrolar orasidagi ko'chishlarini sanaymiz. Ikki yadro navbatma-navbat 1000 ta yozuv qiladi: ikkalasi bitta line'ga yoki har biri o'z line'iga.

```os run
type St = "M" | "E" | "S" | "I";
function simulate(lineOf: (core: number) => number, writes: number) {
  const state = new Map<string, St>();
  const get = (c: number, l: number) => state.get(c + ":" + l) ?? "I";
  let transfers = 0, invalidations = 0;
  for (let i = 0; i < writes; i++) {
    const c = i % 2, l = lineOf(c);
    const st = get(c, l);
    if (st === "M" || st === "E") { state.set(c + ":" + l, "M"); continue; }
    for (const o of [0, 1]) {
      if (o === c) continue;
      const os2 = get(o, l);
      if (os2 !== "I") { invalidations++; state.set(o + ":" + l, "I"); if (os2 === "M") transfers++; }
    }
    transfers++;                       // line shu yadroga keltiriladi
    state.set(c + ":" + l, "M");
  }
  return { transfers, invalidations };
}
const shared = simulate(() => 0, 1000);
const padded = simulate((c) => c, 1000);
os.table([
  { joylashuv: "bitta cache line", "line ko'chishi": shared.transfers, invalidation: shared.invalidations },
  { joylashuv: "alohida line'lar", "line ko'chishi": padded.transfers, invalidation: padded.invalidations },
]);
```

```text
 joylashuv        | line ko'chishi | invalidation
------------------+----------------+--------------
 bitta cache line | 1999           | 999
 alohida line'lar | 2              | 0
```

Jadvaldagi "line ko'chishi" line'ni yadroga keltirish va Modified nusxani qaytarishning har birini sanaydi. Bitta line'da deyarli har yozuv line'ni qayta ko'chiradi va qo'shni nusxani yo'q qiladi (1000 yozuvga 999 invalidation). Alohida line'larda har yadro line'ni bir marta oladi va keyin Modified holatida ushlab turadi: boshqa yadroga zarar yo'q. Bu model faqat g'oyani ko'rsatadi: real protsessorda directory yoki snoop filter, MOESI/MESIF variantlari va ko'p daraja bor. Qanchalik sekinlashishini quyidagi real o'lchov ko'rsatadi.

### Haqiqiy o'lchov: false sharing

Ikki oqim har biri 50 000 000 marta o'z hisoblagichiga `atomic_fetch_add` qiladi (alohida yadrolarga `pthread_setaffinity_np` bilan bog'langan). Birinchi variantda hisoblagichlar qo'shni (bitta cache line), ikkinchisida 64 bayt oraliqda:

```bash
gcc -O2 -pthread fs.c -o fs_shared && gcc -O2 -pthread -DPAD fs.c -o fs_padded
for i in 1 2 3; do ./fs_shared; ./fs_padded; done
```

```text
bitta cache line: 1799 ms
alohida cache line: 246 ms
bitta cache line: 2291 ms
alohida cache line: 239 ms
bitta cache line: 2227 ms
alohida cache line: 239 ms
```

Bitta cache line'da dastur 7-9 barobar sekin. Kod bir xil, hisoblagichlar mustaqil, data race ham yo'q. Farq faqat 60 baytlik oraliq. Yana bir o'lchov: ikkala oqim **bitta** hisoblagichga yozsa (haqiqiy sharing) natija 1722-2459 ms, ya'ni false sharing haqiqiy sharing bilan teng xarajatga ega. `perf stat -e cache-misses` bilan buni tasdiqlash kerak edi, lekin bu Firecracker VM protsessorning hodisa hisoblagichlarini bermaydi (`instructions` uchun `<not supported>`), shuning uchun faqat vaqt o'lchandi. Bare-metal mashinada `perf c2c` bir cache line'ga qaysi manzillar va qaysi yadrolar tegishini ko'rsatadi.

### Mashq: fence qaysi natijani yopadi

`fenceAfterStores` va `report` funksiyalarini to'ldiring.

```os run
type Op = any[];
type Test = { name?: string; init?: Record<string, number>; threads: Op[][] };

function fenceAfterStores(test: Test): Test {
  // TODO: har ["st", ...] dan keyin ["fence"] qo'shing, asl testga tegmang
  return test;
}

function report(test: Test, regs: Record<string, number>) {
  // TODO: sc, tso va tsoFenced ni hisoblang
  return { sc: false, tso: false, tsoFenced: false };
}

console.log(report(os.litmus.tests.SB as Test, { r1: 0, r2: 0 }));
```

```os test
const sb = os.litmus.tests.SB as Test;
const mp = os.litmus.tests.MP as Test;
const mine: Test = { init: { a: 0, b: 0 }, threads: [[["st", "a", 1], ["ld", "b", "r1"]], [["st", "b", 1], ["ld", "a", "r2"]]] };
check("SB: SC'da yo'q, TSO'da bor, fence bilan yo'q", () => JSON.stringify(report(sb, { r1: 0, r2: 0 })) === JSON.stringify({ sc: false, tso: true, tsoFenced: false }));
check("MP: hamma modelda yo'q", () => JSON.stringify(report(mp, { r1: 1, r2: 0 })) === JSON.stringify({ sc: false, tso: false, tsoFenced: false }));
check("boshqa nomli SB testi ham shunday", () => JSON.stringify(report(mine, { r1: 0, r2: 0 })) === JSON.stringify({ sc: false, tso: true, tsoFenced: false }));
check("fence har st dan keyin turadi", () => fenceAfterStores(sb).threads.every((th) => th.length === 3 && th[1][0] === "fence"));
check("asl test o'zgarmaydi", () => sb.threads[0].length === 2);
```

## Qachon qo'llamaslik kerak

Atomic va memory order boshqarish hamma joyga kerak emas. Mutex (53-dars) ko'p hollarda yetarli: u ichida kerakli to'siqlarni qo'yadi, va mutex bilan himoyalangan kodda `memory_order` haqida o'ylash shart emas. Lock-free kodni to'g'ri yozish juda qiyin: ABA muammosi, xotirani qachon bo'shatish, tartib. Uni faqat o'lchov kerak deganda va tayyor kutubxonadan (masalan `liburcu`, `crossbeam`) ishlating.

Keng tarqalgan xatolar:

- **`seq_cst` ni hamma joyda qo'yish.** Ishlaydi, lekin store'da `xchg` va to'siq narxi bor. Tartibni bilgan holda release/acquire yetadigan joyda uni qo'llang.
- **`relaxed` bilan bayroq.** `relaxed` tartib bermaydi: `flag` bilan `data`ni bog'lamaydi. x86'da ishlab, ARM'da buziladi.
- **Atomic ni masshtablanuvchi deb o'ylash.** Bir nechta yadro bitta atomik o'zgaruvchiga yozsa, line yadrolar orasida ko'chib turadi (yuqoridagi o'lchovda 1722-2459 ms). Hisoblagichni oqimga bo'lib, oxirida yig'ish tezroq.
- **Padding'ni hamma joyga qo'yish.** 64 bayt padding xotirani oshiradi. Faqat bir nechta oqim tez-tez yozadigan "issiq" ma'lumotga kerak.
- **`volatile` ni sinxronizatsiya deb bilish.** C va C++'da `volatile` tartib va atomiklik bermaydi.

## Production'da

- False sharing belgisi: yadro soni oshgani sari tezlik tushadi yoki o'smaydi, `perf stat` da CPU vaqti ko'p, lekin ish kam. Bare-metal serverda `perf c2c record` va `perf c2c report` qaysi cache line'ga qaysi yadrolar tegayotganini ko'rsatadi. VM'da PMU bo'lmasligi mumkin (bu muhitda yo'q): bu holda faqat vaqtni o'lchab, padding'li va paddingsiz variantni solishtiring.
- Hisoblagichlar, `stats` strukturalari va `per-worker` holat uchun har oqimga alohida, 64 baytga tekislangan maydon ajrating (C'da `alignas(64)`, Rust'da `#[repr(align(64))]`). Cache line hajmini `getconf LEVEL1_DCACHE_LINESIZE` yoki `/sys/devices/system/cpu/cpu0/cache/index0/coherency_line_size` dan oling.
- Node.js `SharedArrayBuffer` bilan ishlasangiz, `Atomics.*` amallari ECMAScript modelida ketma-ket izchil (seq_cst): ulardan foydalansangiz, `r1=0, r2=0` natijasi chiqmaydi. Oddiy `v[0] = 1` esa atomik emas va tartib bermaydi.
- Kodni x86'da sinab "to'g'ri" deb xulosa qilmang. Kutubxona yoki dastur ARM'ga ko'chsa, `relaxed` va to'siqsiz bayroqlar buziladi. ThreadSanitizer (`-fsanitize=thread`) release/acquire yetishmasligini ham topadi.

## Xulosa

- Atomik amal protsessor darajasida bo'linmas: x86'da `lock xadd`, `lock cmpxchg`, `xchg`. System call kerak emas. CAS lock-free algoritmlarning asosi.
- Cache coherence (MESI) yozuvchiga line'ning yagona egaligini beradi va boshqa nusxalarni yo'q qiladi. Shuning uchun yozuv yadrolar orasida line ko'chishiga olib keladi.
- False sharing: mustaqil o'zgaruvchilar bitta 64 baytlik line'da bo'lsa, dastur 7-9 barobar sekinlashdi (1800-2300 ms ga qarshi 240 ms). Davosi: tekislash va padding.
- x86-TSO'da store buffer sabab store'dan keyingi load o'zib ketadi: SB testida `r1=0, r2=0` real x86'da 2 000 000 urinishda bir necha ming marta chiqdi. `xchg`, `lock` va `mfence` buferni bo'shatadi.
- Portativ kodda release/acquire (message passing) va seq_cst (Dekker turidagi) kafolatlarini ishlating. x86'da ishlagan kod zaif arxitekturada ishlashi shart emas.
- Mutex ko'p hollarda yetarli (53-dars); atomic va tartib bilan ishlashni faqat o'lchov asoslagan joyda qo'llang.
