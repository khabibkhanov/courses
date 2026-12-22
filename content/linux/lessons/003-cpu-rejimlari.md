---
n: 3
slug: cpu-rejimlari
title: "CPU rejimlari: user mode, kernel mode, interrupt va exception"
summary: "Protsessor ikki rejimda ishlaydi va kernel'ga faqat uch yo'l bilan kiriladi: system call, exception va interrupt. Nega `while (true) {}` mashinani muzlatmaydi (timer interrupt), `Segmentation fault` va exit code 139 qayerdan keladi (exception va signal), page fault har doim xato emasligi. Haqiqiy C dasturlari `hlt`, nolga bo'lish, NULL ko'rsatkich va `int3` ni bajarib, `strace` da exception'dan signalga yo'lni ko'rsatadi; `/proc/interrupts` va `vmstat` chiqishlari o'qiladi. Laboratoriyada timer tick'siz va tick bilan scheduling, page fault error code'i modellanadi; mashqda `/proc/interrupts` snapshot'laridan interrupt tezligi hisoblanadi."
duration: 60
sources:
  - id: intel-sdm
    note: "3-jild, 6-bob (interrupt va exception'lar: IDT, vektorlar, entry'da stack almashishi); 4-bob (privilege level, ring 0-3)"
  - id: k-entry
    note: "Entry/exit handling: syscall, interrupt va exception'ga kirish-chiqishda bajariladigan holat yangilanishlari (time accounting, RCU)"
  - id: k-irq
    note: "IRQ nima: qurilma interrupt'i va uning kernel ichida yetkazilishi"
  - id: ostep
    note: "6-bob: limited direct execution, user/kernel mode, timer interrupt orqali CPU'ni qaytarib olish"
quiz:
  - q: "Node.js jarayoni `while (true) {}` siklga kirdi. Boshqa jarayonlar va ssh ishlashda davom etmoqda. Kernel CPU'ni qanday qaytarib oladi?"
    options:
      - "Node.js'ning o'zi vaqti-vaqti bilan CPU'ni kernel'ga qaytaradi, chunki V8 cooperative ishlaydi"
      - "Kernel jarayon system call chaqirishini kutadi: sikldagi JavaScript vaqti-vaqti bilan chaqiradi"
      - "Har jarayonga alohida fizik yadro ajratiladi, shuning uchun sikl boshqalarga xalaqit bermaydi"
      - "Timer interrupt'i CPU'ni kernel'ga o'tkazadi va scheduler boshqa jarayonni tanlay oladi"
    answer: 3
    explain: "Sikl ichida system call yo'q, shuning uchun jarayon o'zi kernel'ga o'tmaydi. Lekin apparat timer'i har tick'da (bu kernel'da `CONFIG_HZ=250`, ya'ni 4 ms) interrupt beradi, protsessor kernel handler'iga o'tadi va scheduler preempt qilishi mumkin. Hamkorlikka tayanadigan tizim (cooperative) bitta jarayon bilan butunlay muzlab qolar edi."
  - q: "Kubernetes'da pod `Exit Code: 139` bilan qayta ishga tushdi. Bu kod haqida to'g'ri xulosa qaysi?"
    options:
      - "Xotira limiti oshgani uchun OOM killer jarayonni SIGKILL bilan o'ldirgan: 128 + 11 = 139"
      - "Jarayon SIGSEGV (11) signalidan o'lgan: 128 + 11 = 139, odatda yaroqsiz xotira"
      - "Ilova o'zi `process.exit(139)` chaqirgan: 128 dan katta kodlar signalga aloqador bo'lmaydi"
      - "Docker daemon konteynerni `docker stop` bilan to'xtatgan: SIGTERM (11) uchun 128 + 11 = 139"
    answer: 1
    explain: "Shell va konteyner runtime'lari signalli o'limni 128 + signal raqami bilan ko'rsatadi: SIGSEGV 11, demak 139; SIGKILL 9, demak 137. OOM killer SIGKILL yuboradi, shuning uchun u odatda 139 emas, 137 bo'lib ko'rinadi. Aniq sabab (yaroqsiz manzil, stack overflow, native addon xatosi) core dump yoki `strace` bilan aniqlanadi."
  - q: "Quyidagilardan qaysi biri jarayon bajarayotgan instruksiyadan kelib chiqmaydi, ya'ni asinxron?"
    options:
      - "Nolga bo'lish instruksiyasidan kelib chiqadigan divide error"
      - "`write` uchun bajariladigan `syscall` instruksiyasining o'zi"
      - "Tarmoq kartasiga paket kelganda beriladigan interrupt"
      - "Mavjud bo'lmagan manzilga murojaatdagi page fault"
    answer: 2
    explain: "System call va exception jarayonning o'zi bajarayotgan instruksiya natijasi (sinxron): instruksiyani almashtirsangiz, hodisa ham yo'qoladi. Interrupt tashqi hodisa (qurilma, timer, boshqa yadro): u istalgan instruksiya orasida kelishi mumkin va hozir ishlayotgan jarayonga aloqasi bo'lmasligi mumkin."
  - q: "Dastur `0x7f...` manziliga murojaat qildi, sahifa hali fizik xotiraga bog'lanmagan. Natijada page fault bo'ldi va dastur ishlashda davom etdi. Bu qanday mumkin?"
    options:
      - "Page fault doim ham xato emas: manzil yaroqli bo'lsa, kernel sahifani bog'lab davom ettiradi"
      - "Page fault dasturga ta'sir qilmaydi: kernel uni e'tiborsiz qoldirib, instruksiyani o'tkazib yuboradi"
      - "Kernel page fault'da SIGSEGV yuboradi, dastur esa uni o'zi ushlab, sahifani o'zi bog'lab oladi"
      - "Page fault'ni protsessor o'zi hal qiladi: sahifani bog'laydi va kernel'ga umuman o'tish bo'lmaydi"
    answer: 0
    explain: "Exception - protsessorning kernel'dan yordam so'rashi. Kernel manzilni jarayonning xotira sohalari bilan solishtiradi: soha yaroqli bo'lsa sahifani yaratib bog'laydi va ko'rsatma qayta bajariladi (dastur sezmaydi), yaroqsiz bo'lsa SIGSEGV yuboradi. Kernel mode'da ham page fault bo'ladi (masalan, user buferiga nusxalashda). 40-darsda batafsil."
  - q: "Ikki snapshot orasida (2 soniya) CPU1 uchun `/proc/interrupts` dagi `LOC` ustuni 506 ga oshdi. `CONFIG_HZ=250`. Bu nimani bildiradi?"
    options:
      - "CPU1 da 506 ta disk operatsiyasi tugagan: `LOC` lokal disk interrupt'larini sanaydi"
      - "Tarmoq kartasi CPU1 ga sekundiga 253 ta paket yetkazgan: `LOC` local network interrupt'i"
      - "Jarayon CPU1 da sekundiga 253 ta system call chaqirgan: har biri `LOC` ga bitta qo'shiladi"
      - "Local timer interrupt CPU1 da 250/s atrofida kelgan: bu band yadro uchun kutilgan tezlik"
    answer: 3
    explain: "`LOC` - local timer interrupts, har yadroning o'z timer'i. 506 / 2 s = 253/s, `HZ=250` ga mos. Disk va tarmoq interrupt'lari alohida qatorlarda (masalan `virtio...`). System call'lar `/proc/interrupts` da ko'rinmaydi: ular interrupt emas."
  - q: "`vmstat 1` da `in` 3664 va `cs` 5657. Bu ustunlar haqida to'g'ri gap qaysi?"
    options:
      - "`in` - sekundiga kirish operatsiyalari soni, `cs` - kesh'dan o'qishlar soni, ikkalasi I/O ko'rsatkichi"
      - "`in` - interrupt'lar (timer ham), `cs` - context switch'lar; oddiy mode switch `cs` ga kirmaydi"
      - "`in` va `cs` bir hodisani ikki tomondan sanaydi: har bir interrupt albatta bitta context switch"
      - "`cs` - system call'lar soni: har bir kernel mode'ga o'tish bitta context switch deb hisoblanadi"
    answer: 1
    explain: "`in` - interrupts per second, `cs` - context switches per second (`man vmstat`). Mode switch (user -> kernel -> yana o'sha jarayon) context switch'dan arzonroq va u hisoblanmaydi; context switch esa kernel boshqa jarayonga o'tganda sanaladi (33-dars)."
task:
  title: "/proc/interrupts bo'yicha interrupt tezligi"
  prompt: |
    `interruptRates(before, after, seconds)` funksiyasini yozing. Argumentlar - `/proc/interrupts` ning ikki matn snapshot'i (bir xil yadrolar soni) va ular orasidagi soniyalar. Funksiya har qator uchun interrupt tezligini hisoblaydi va massiv qaytaradi, har element: `{ label, desc, perCpu, total }`.

    - Birinchi qator sarlavha: `CPU0 CPU1 ...` (yadrolar soni shundan olinadi).
    - Har keyingi qator: `label:` (`LOC`, `36`, ...), keyin shuncha yadro uchun sonlar (yadrolar sonidan kam bo'lishi mumkin: masalan `ERR` qatorida bitta son), keyin matn tavsifi (`desc`, bo'sh joylar bitta bo'shliqqa keltirilgan).
    - `perCpu[i]` = `Math.round((after[i] - before[i]) / seconds)`; `total` = barcha yadrolar farqi yig'indisi / `seconds`, yaxlitlangan.
    - Natija `total` kamayish tartibida saralangan; teng bo'lsa `label` bo'yicha alifbo tartibida.

    Testlar sizning kodingizni darsdagi real snapshot'lar va boshqa (2 yadroli) ma'lumot bilan tekshiradi. Starter qatorlarni ajratadi, lekin farq o'rniga oxirgi snapshot sonlarini qaytaradi va saralamaydi.
  lang: ts
  starter: |
    type Rate = { label: string; desc: string; perCpu: number[]; total: number };

    function interruptRates(before: string, after: string, seconds: number): Rate[] {
      const parse = (text: string) => {
        const lines = text.split("\n").filter((l) => l.trim());
        const cpus = lines[0].trim().split(/\s+/).length;
        return lines.slice(1).map((l) => {
          const m = l.trim().match(/^([^:]+):\s+(.*)$/)!;
          const tok = m[2].split(/\s+/);
          const counts: number[] = [];
          while (counts.length < cpus && tok.length && /^\d+$/.test(tok[0])) counts.push(Number(tok.shift()));
          return { label: m[1], desc: tok.join(" "), counts };
        });
      };
      const a = parse(before), b = parse(after);
      // TODO: farqni (b - a) sekundlarga bo'ling, yaxlitlang, total hisoblang va total bo'yicha saralang.
      return b.map((row) => ({ label: row.label, desc: row.desc, perCpu: row.counts, total: row.counts.reduce((s, x) => s + x, 0) }));
    }

    const t0 = [
      "           CPU0       CPU1",
      "LOC:       1000       2000   Local timer interrupts",
      " 36:          0        600   PCI-MSIX 1-edge      virtio1-req.0",
    ].join("\n");
    const t1 = [
      "           CPU0       CPU1",
      "LOC:       1500       2500   Local timer interrupts",
      " 36:          0        660   PCI-MSIX 1-edge      virtio1-req.0",
    ].join("\n");
    console.log(interruptRates(t0, t1, 2));
  solution: |
    type Rate = { label: string; desc: string; perCpu: number[]; total: number };

    function interruptRates(before: string, after: string, seconds: number): Rate[] {
      const parse = (text: string) => {
        const lines = text.split("\n").filter((l) => l.trim());
        const cpus = lines[0].trim().split(/\s+/).length;
        return lines.slice(1).map((l) => {
          const m = l.trim().match(/^([^:]+):\s+(.*)$/)!;
          const tok = m[2].split(/\s+/);
          const counts: number[] = [];
          while (counts.length < cpus && tok.length && /^\d+$/.test(tok[0])) counts.push(Number(tok.shift()));
          return { label: m[1], desc: tok.join(" "), counts };
        });
      };
      const a = parse(before), b = parse(after);
      const prev = new Map(a.map((r) => [r.label, r.counts]));
      const rates = b.map((row) => {
        const old = prev.get(row.label) ?? row.counts.map(() => 0);
        const delta = row.counts.map((x, i) => x - (old[i] ?? 0));
        return {
          label: row.label,
          desc: row.desc,
          perCpu: delta.map((d) => Math.round(d / seconds)),
          total: Math.round(delta.reduce((s, x) => s + x, 0) / seconds),
        };
      });
      return rates.sort((x, y) => y.total - x.total || x.label.localeCompare(y.label));
    }

    const t0 = [
      "           CPU0       CPU1",
      "LOC:       1000       2000   Local timer interrupts",
      " 36:          0        600   PCI-MSIX 1-edge      virtio1-req.0",
    ].join("\n");
    const t1 = [
      "           CPU0       CPU1",
      "LOC:       1500       2500   Local timer interrupts",
      " 36:          0        660   PCI-MSIX 1-edge      virtio1-req.0",
    ].join("\n");
    console.log(interruptRates(t0, t1, 2));
  solutionNotes: |
    - Qator formati: `label:`, keyin yadrolar soni qadar son, keyin matn. `ERR:` kabi qatorda faqat bitta son bor, shuning uchun sonlarni "yadrolar soniga yetguncha yoki son tugaguncha" o'qiymiz, qolgani tavsif.
    - Hisoblagichlar yig'ilib boradi (kumulyativ): tezlik faqat ikki snapshot farqidan chiqadi. Bitta snapshot ma'nosiz.
    - Qatorlarni `label` bo'yicha bog'laymiz, indeks bo'yicha emas: ikki snapshot orasida yangi qator (masalan, qurilma ulangan) paydo bo'lishi mumkin; yo'q qatorni nol deb olamiz.
    - Yaxlitlash: `perCpu` har yadro farqining o'zi bo'yicha, `total` esa yig'indidan keyin yaxlitlanadi, shuning uchun `total` doim ham `perCpu` yig'indisiga teng bo'lmaydi.
    - Saralash: `total` kamayish bo'yicha, teng bo'lsa `label`. `Array.sort` barqaror, lekin aniq tartib uchun ikkinchi kalit kerak.
  checklist:
    - "Birinchi qatordan yadrolar sonini oling va har qatorda shuncha sondan ortig'ini o'qimang"
    - "Tezlik = (keyingi - oldingi) / soniyalar; hisoblagichlar kumulyativ"
    - "Qatorlarni `label` bo'yicha moslang"
    - "`total` kamayish tartibida, teng bo'lsa `label` bo'yicha saralang"
---

## Muammo

Production'da ikki hodisa birinchi qarashda bir-biriga o'xshamaydi, lekin ildizi bitta. Birinchisi: Node.js servis xato bilan `while (true) {}` ga kirib qoldi va bitta yadroni 100% band qildi, lekin ssh ishlayveradi, `top` javob beradi, boshqa servislar sekinlashmaydi. Kim va qanday qilib CPU'ni u jarayondan tortib oladi? Ikkinchisi: pod `Exit Code: 139` bilan o'ldi, logda esa hech narsa yo'q. Jarayon "o'zi" to'xtamadi: kimdir uni o'ldirdi.

Ikkala savolning javobi protsessorning rejimlari va kernel'ga kirish yo'llarida. Dastur o'zi xohlagan payt kernel'ga o'ta olmaydi va kernel ham dastur xohlagan payt CPU'ni qaytarib bermaslikka haqli emas: bu kelishuv apparat darajasida o'rnatilgan. `top` dagi `us`, `sy`, `hi`, `si` ustunlari, `Segmentation fault` xabari, `vmstat` dagi `in` ustuni, `/proc/interrupts` - hammasi shu mexanizmning turli tomonlari.

## Asosiy g'oya

### Ikki rejim: ring 0 va ring 3

1-darsda kernel va user space chegarasi borligini ko'rdik. Bu chegarani protsessorning o'zi majburlaydi. x86-64 da to'rtta privilege darajasi (ring 0-3) bor, lekin Linux faqat ikkitasini ishlatadi: **ring 0 - kernel mode** va **ring 3 - user mode**. Joriy daraja (CPL) code segment registrining (CS) pastki ikki bitida saqlanadi. Kernel hujjati ham buni shunday ishlatadi: kirish kodi stack'dagi saqlangan CS ning pastki bitlariga qarab, hodisa user mode'dan kelganini yoki kernel'ning o'zidan kelganini aniqlaydi.

User mode'da taqiqlangan instruksiyalar bor: protsessorni to'xtatish (`hlt`), interrupt'larni o'chirish (`cli`), qurilma portlariga kirish (`in`, `out`), page table'ga ko'rsatuvchi `cr3` registrini o'zgartirish, tizim jadvallarini (IDT, GDT) yuklash. User kodi ulardan birini bajarmoqchi bo'lsa protsessor bajarmaydi, balki exception beradi va boshqaruvni kernel'ga uzatadi. Shu qoida bo'lmasa, har dastur interrupt'larni o'chirib, butun mashinani egallab olishi mumkin edi.

### Kernel'ga kirishning uch yo'li

Dastur kernel mode'ga o'z xohishi bilan sakray olmaydi. Protsessor faqat oldindan kernel qayd etgan kirish nuqtalariga o'tadi. Ularga uch turdagi hodisa olib keladi:

| Hodisa | Sinxronmi | Manba | Misol |
|--------|-----------|-------|-------|
| System call | ha | dastur ataylab so'raydi | `write`, `read`, `openat` (`syscall` instruksiyasi) |
| Exception | ha | instruksiya o'zi muammo tug'diradi | page fault, nolga bo'lish, taqiqlangan instruksiya, `int3` |
| Interrupt | yo'q | tashqi hodisa | timer tick, tarmoq kartasi, disk, boshqa yadroning so'rovi |

**Sinxron** hodisa aynan joriy instruksiya tufayli: o'sha instruksiyani almashtirsangiz, hodisa yo'qoladi. **Asinxron** interrupt esa istalgan instruksiya orasida kelishi mumkin va hozir ishlayotgan jarayonga aloqasi bo'lmasligi mumkin. Exception'ning o'zi har doim xato degani emas: page fault'ning katta qismi normal ish (40-darsda ko'ramiz).

```mermaid
sequenceDiagram
  participant U as "jarayon (user mode)"
  participant C as "CPU"
  participant K as "kernel (kernel mode)"
  U->>U: sikl bajarilmoqda
  Note over C: timer tick (har 4 ms, HZ=250)
  C->>K: interrupt: kernel stack'ga o'tish, holatni saqlash
  K->>K: timer handler, scheduler tick
  alt vaqti tugagan yoki boshqa jarayon tayyor
    K->>K: boshqa jarayonni tanlash (context switch)
  end
  K->>U: iret: user mode'ga qaytish
```

### Timer interrupt: CPU'ni qaytarib olish

Endi birinchi savolga javob. Apparat timer'i har yadroda davriy interrupt beradi. Siz `while (true) {}` yozsangiz, jarayon system call chaqirmaydi, lekin interrupt uning ruxsatini so'ramaydi: protsessor sikl o'rtasida kernel handler'iga o'tadi, kernel vaqtni hisoblaydi va scheduler boshqa jarayon tayyor ekanini ko'rsa, siklni to'xtatib, boshqasiga o'tadi. OSTEP kitobi bu g'oyani "non-cooperative" yondashuv deydi: kernel dasturlarga ishonib qolmaydi, CPU'ni timer yordamida qaytarib oladi.

## Chuqurroq: IDT, kirish tafsiloti va exception'dan signalgacha

### Interrupt descriptor table

Protsessor har hodisaga **vektor** (0 dan 255 gacha raqam) tayinlaydi va kernel qurgan **IDT** jadvalidan shu vektor uchun handler manzilini oladi. Linux kernel manbasida (`arch/x86/include/asm/trapnr.h`, `irq_vectors.h`) taqsimot shunday:

| Vektor | Nomi | Izoh |
|--------|------|------|
| 0 | `#DE` Divide error | nolga bo'lish |
| 1 | `#DB` Debug | debugger |
| 2 | NMI | to'sib bo'lmaydigan interrupt |
| 3 | `#BP` Breakpoint | `int3` instruksiyasi |
| 6 | `#UD` Invalid opcode | yaroqsiz instruksiya |
| 8 | `#DF` Double fault | exception handler'ida exception |
| 13 | `#GP` General protection | privilege qoidasi buzilishi |
| 14 | `#PF` Page fault | sahifa topilmadi yoki ruxsat yo'q |
| 0x20 dan | tashqi interrupt'lar | qurilmalar, `FIRST_EXTERNAL_VECTOR` |
| 0x80 | `int 0x80` | eski 32-bit syscall interfeysi (compat) |
| 0xec | local timer | `/proc/interrupts` dagi `LOC` |
| 0xfc, 0xfd | function call, reschedule | yadrolararo so'rovlar (`CAL`, `RES`) |

0-31 vektorlar protsessor arxitekturasi uchun ajratilgan exception'lar. 64 bitli kod `int 0x80` o'rniga alohida `syscall` instruksiyasini ishlatadi (4-dars), shuning uchun `0x80` faqat 32 bitli moslik rejimi uchun qoladi.

### Kirishda protsessor va kernel nima qiladi

Hodisa kelganda protsessor IDT'dan handler'ni topadi, kernel mode'ga o'tadi va asosiy registrlarni (stack ko'rsatkichi, flag'lar, code segment, instruksiya ko'rsatkichi) kernel stack'iga saqlaydi: user stack'iga ishonib bo'lmaydi, u buzuq yoki ataylab xato bo'lishi mumkin. Ba'zi exception'lar (page fault, `#GP`) qo'shimcha **error code** ham stack'ga qo'yadi, boshqalari qo'ymaydi. Kernel hujjati bu kirishlarni (`entry_64.S`) murakkab, nozik joylar ko'p deb ta'riflaydi. Handler tugagach `iret` instruksiyasi saqlangan holatni qaytarib, user mode'ga o'tkazadi.

Kernel hujjati yana bir muhim narsani aytadi: rejim o'zgarganda holat yangilanadi: time accounting, RCU, tracing. Aynan shu joyda jarayonning vaqti "user" yoki "system" hisobiga yoziladi, `top` va `time` dagi `us`/`sy` shu hisoblarga asoslanadi.

### Exception'lar signalga aylanadi

Exception kernel'da hal etilishi (masalan, page fault'da sahifa bog'lanadi) yoki jarayonning xatosi deb topilib, **signal**ga aylanishi mumkin (57-darsdan). Qoidalar:

| Exception | Signal | Qachon |
|-----------|--------|--------|
| `#DE` nolga bo'lish | `SIGFPE` | doim |
| `#UD` yaroqsiz instruksiya | `SIGILL` | doim |
| `#GP` privilege buzilishi | `SIGSEGV` | doim |
| `#BP` `int3` | `SIGTRAP` | debugger bo'lmasa jarayon o'ladi |
| `#PF` page fault | `SIGSEGV` yoki `SIGBUS` | manzil yaroqsiz bo'lsa; yaroqli bo'lsa kernel o'zi hal qiladi |

Signal qo'lda tutilmasa jarayonni o'ldiradi, shell esa `128 + signal raqami` ni exit kod qiladi: `SIGSEGV` (11) uchun 139, `SIGFPE` (8) uchun 136, `SIGTRAP` (5) uchun 133.

### Page fault error code

Page fault'da protsessor error code beradi va kernel undan sababni biladi. Kernel manbasidagi `trap_pf.h` bitlarni shunday belgilaydi: bit 0 - 0 bo'lsa sahifa topilmadi, 1 bo'lsa himoya buzilgan; bit 1 - 1 bo'lsa yozish; bit 2 - 1 bo'lsa user mode'dagi murojaat; bit 4 - 1 bo'lsa instruksiyani olishda. Laboratoriyada shu kodni hisoblaymiz.

### Narxi

Rejim almashishi bepul emas. Protsessor holatni saqlaydi, stack almashadi, keshlar va spekulyativ ijro holati ta'sirlanadi. Ba'zi protsessorlarda Meltdown hujumidan himoya (PTI) entry'da page table'ni almashtirishni ham talab qiladi: kernel hujjatiga ko'ra user kodi uchun alohida, minimal page table to'plami bor va syscall, interrupt yoki exception kirishida to'liq kernel nusxasiga o'tiladi. Bu bevosita system call narxini oshiradi. Bu mashinadagi protsessor Meltdown'ga moyil emas (`/sys/devices/system/cpu/vulnerabilities/meltdown` da `Not affected`), shuning uchun bu narx bu yerda to'lanmaydi, boshqa serverda esa to'lanishi mumkin.

## Misol: CPU rejimlari amalda

### Timer interrupt bo'lmasa

Laboratoriyada timer'siz tizimni FIFO (jarayon o'zi CPU'dan voz kechmaguncha ishlaydi) sifatida, timer'li tizimni round robin kvanti 4 ms (bu kernel'ning `HZ=250` tick'i) sifatida modellaymiz. `hog` 100 ms CPU talab qiladi, `api` 10-millisekundda kelib 5 ms ishlashi kerak.

```os run
const tasks = [
  { name: "hog", arrival: 0, burst: 100 },
  { name: "api", arrival: 10, burst: 5 },
];
for (const [label, policy, opts] of [["timer'siz (FIFO)", "fifo", {}], ["4 ms tick (RR)", "rr", { quantum: 4 }]] as const) {
  console.log(label);
  const res = os.sched.run(tasks, policy, opts);
  res.table(["name", "start", "finish", "response", "wait"]);
}
```

```text
timer'siz (FIFO)
 name | start | finish | response | wait
------+-------+--------+----------+------
 hog  | 0     | 100    | 0        | 0
 api  | 100   | 105    | 90       | 90
4 ms tick (RR)
 name | start | finish | response | wait
------+-------+--------+----------+------
 hog  | 0     | 105    | 0        | 5
 api  | 12    | 21     | 2        | 6
```

FIFO'da `api` 10-ms da keldi, lekin `hog` tugaguncha (100 ms) CPU ololmadi: `response` 90 ms. Aynan shu "muzlash". 4 ms tick'li round robin'da `api` 12-ms da CPU oldi (10-ms da kelgan, `hog` ning joriy kvanti 12-ms da tugadi), `response` 2 ms, 21-ms da tugadi. Model soddalashtirilgan: real Linux'da (EEVDF, 31-dars) preempt qarori tick'da scheduler'ning o'z hisobiga qarab qabul qilinadi va kvant doim 4 ms emas, lekin mexanizm shu: timer interrupt'siz preempt'ning imkoni yo'q.

### Real exception'lar va signallar

Quyidagi C dasturi to'rtta usul bilan exception chiqaradi: user mode'da `hlt`, nolga bo'lish, NULL ko'rsatkich va `int3`.

```c
#include <stdlib.h>
int main(int argc, char **argv) {
  switch (argv[1][0]) {
    case 'h': __asm__ volatile("hlt"); break;
    case 'd': { volatile int z = 0; return 10 / z; }
    case 'n': { volatile int *p = 0; return *p; }
    case 'b': __asm__ volatile("int3"); break;
  }
  return 0;
}
```

Har birini `strace` ostida ishga tushirib, kernel yuborgan signalni ko'ramiz (`gcc -o t t.c` bilan yig'ilgan):

```bash
for m in h d n b; do strace ./t $m 2>&1 | grep -E "^---|\+\+\+"; done
```

```text
--- SIGSEGV {si_signo=SIGSEGV, si_code=SI_KERNEL, si_addr=NULL} ---
+++ killed by SIGSEGV +++
--- SIGFPE {si_signo=SIGFPE, si_code=FPE_INTDIV, si_addr=0x562a6e3a317c} ---
+++ killed by SIGFPE +++
--- SIGSEGV {si_signo=SIGSEGV, si_code=SEGV_MAPERR, si_addr=NULL} ---
+++ killed by SIGSEGV +++
--- SIGTRAP {si_signo=SIGTRAP, si_code=SI_KERNEL, si_addr=NULL} ---
+++ killed by SIGTRAP +++
```

`hlt` user mode'da taqiqlangan, protsessor `#GP` beradi va kernel uni `SIGSEGV` (`SI_KERNEL`: signal kernel'ning o'zidan) ga aylantiradi. Nolga bo'lish `#DE`: `SIGFPE`, `si_code=FPE_INTDIV`. NULL ko'rsatkich `#PF`: manzil 0 hech bir yaroqli sohada emas, shuning uchun `SIGSEGV` va `SEGV_MAPERR` (manzil xaritalanmagan), `si_addr=NULL` aynan xato manzil. `int3` `#BP` va `SIGTRAP`. Shellda bularning exit kodlari 139, 136, 139, 133 bo'ldi (`echo $?`), ya'ni `128 + signal`. Konteyner runtime'lari ham shunday ko'rsatadi: pod'dagi `139` - `SIGSEGV`.

### Laboratoriya: page fault error code

Bir xil `translate` natijasidan (`ok: false`, `fault: "not-present" | "protection"`) x86 error code'ini bit-bit yig'amiz: bit 0 himoya buzilishi, bit 1 yozish, bit 2 user mode.

```os run
const pt = new os.vm.PageTable();
pt.map(0x1000, 10, { write: false, user: true });   // faqat o'qish
pt.map(0x2000, 11, { write: true, user: false });   // kernel sahifasi
const errorCode = (fault: string, write: boolean, user: boolean) =>
  (fault === "protection" ? 1 : 0) | (write ? 2 : 0) | (user ? 4 : 0);
const cases: [string, number, boolean, boolean][] = [
  ["user NULL ni o'qiydi", 0x0, false, true],
  ["user read-only sahifaga yozadi", 0x1000, true, true],
  ["user kernel sahifasini o'qiydi", 0x2000, false, true],
  ["user o'z sahifasini o'qiydi", 0x1000, false, true],
  ["kernel xaritalanmagan manzilni o'qiydi", 0x9000, false, false],
];
os.table(cases.map(([name, va, write, user]) => {
  const r = pt.translate(va, { write, user });
  const code = r.ok ? null : errorCode(r.fault, write, user);
  return { holat: name, natija: r.ok ? "OK" : r.fault, kod: code === null ? "-" : code, bitlar: code === null ? "-" : code.toString(2).padStart(3, "0") };
}));
```

```text
 holat                                  | natija      | kod | bitlar
----------------------------------------+-------------+-----+--------
 user NULL ni o'qiydi                   | not-present | 4   | 100
 user read-only sahifaga yozadi         | protection  | 7   | 111
 user kernel sahifasini o'qiydi         | protection  | 5   | 101
 user o'z sahifasini o'qiydi            | OK          | -   | -
 kernel xaritalanmagan manzilni o'qiydi | not-present | 0   | 000
```

Birinchi qator: `0x0` sahifasi yo'q, kod `0b100` = 4 (user, o'qish, "topilmadi"): `NULL` da `Segmentation fault`ning apparat tilidagi ko'rinishi. Ikkinchi: sahifa bor, lekin yozish taqiqlangan, kod `0b111` = 7 (himoya buzilishi, yozish, user). Uchinchi: sahifa bor, ammo user ruxsati yo'q: kod `0b101` = 5. To'rtinchi: oddiy murojaat exception bermaydi. Oxirgisi: kernel mode'da ham page fault bo'ladi (bit 2 nol). Kernel manzilni jarayonning xotira sohalari bilan solishtirib, yo'q bo'lsa signal yuboradi; bo'lsa sahifani yaratadi (40-dars).

### Real `/proc/interrupts` va `vmstat`

`/proc/interrupts` har interrupt manbasi uchun yadro bo'yicha kumulyativ hisoblagich beradi. Tezlikni faqat ikki snapshot farqi beradi. Ikkita snapshot o'rtasida 2 soniya o'tdi (oralig'ida 1-yadroda `taskset -c 1 timeout 2 sh -c 'while :; do :; done'` band sikli ishladi). Birinchi snapshot:

```bash
grep -E "^( +CPU0| *(36|52|53):|LOC|RES|CAL|TLB)" /proc/interrupts
```

```text
           CPU0       CPU1       CPU2       CPU3       
 36:          0          0          0     221954 PCI-MSIX 1-edge      virtio1-req.0
 52:          0          0     125594          0 PCI-MSIX 1-edge      virtio9-input.0
 53:          0          0          0     119099 PCI-MSIX 2-edge      virtio9-output.0
LOC:     197264     194748     207475     201682   Local timer interrupts
RES:     100740      94444      36432      40250   Rescheduling interrupts
CAL:    1358046    1399997     782374     719046   Function call interrupts
TLB:      37781      38934      40749      40660   TLB shootdowns
```

Ikkinchi snapshot:

```bash
grep -E "^( +CPU0| *(36|52|53):|LOC|RES|CAL|TLB)" /proc/interrupts
```

```text
           CPU0       CPU1       CPU2       CPU3       
 36:          0          0          0     221993 PCI-MSIX 1-edge      virtio1-req.0
 52:          0          0     125784          0 PCI-MSIX 1-edge      virtio9-input.0
 53:          0          0          0     119275 PCI-MSIX 2-edge      virtio9-output.0
LOC:     197782     195254     207999     202194   Local timer interrupts
RES:     100870      94447      36592      40372   Rescheduling interrupts
CAL:    1358960    1400006     783202     720074   Function call interrupts
TLB:      37985      38940      40931      40977   TLB shootdowns
```

`LOC` ustuni 2 soniyada 518, 506, 524 va 512 ga oshdi: har yadroda 250/s atrofida, `CONFIG_HZ=250` ga mos. Bu mashinada boshqa jarayonlar ham ishlayotgani uchun hamma yadro band edi; bo'sh yadroda `NO_HZ_IDLE` (bu kernel'da yoqilgan) tick'ni o'chiradi va `LOC` kamroq o'sadi (kernel hujjati `timers/no_hz.rst`). `CAL` (function call interrupt) timer'dan ham tez o'sdi: bu boshqa yadrodan kelgan so'rovlar (IPI), masalan `TLB` shootdown (39-dars) uchun. `RES` - boshqa yadroni uyg'otib, scheduler'ni ishga tushiruvchi so'rov. `virtio...` qatorlari qurilma interrupt'lari: virtual disk va tarmoq.

`vmstat` esa `in` va `cs` ustunlarini beradi:

```bash
vmstat 1 3
```

```text
procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
 2  0      0 13030084 291232 1549756    0    0  1721  5708 2198   11  9  2 89  0  0  0
 0  0      0 12996100 291236 1549824    0    0     0   352 3664 5657 35  5 59  0  0  0
 3  0      0 13016420 291240 1549856    0    0     0   380 1998 2411 14  3 83  0  0  0
```

Birinchi qator - yuklanishdan beri o'rtacha; keyingilari soniyalik. `in` - sekundiga interrupt'lar (timer ham kiradi), `cs` - context switch'lar, `us`/`sy` - user va kernel vaqti. Bu qiymatlar mashina yukiga bog'liq va har ishga tushirishda boshqacha chiqadi.

### Mashq: interrupt tezligi

Ikki snapshot farqidan tezlik hisoblaydigan `interruptRates` ni yozing. Starter qatorlarni ajratadi, lekin farq o'rniga oxirgi snapshot sonlarini qaytaradi.

```os run
type Rate = { label: string; desc: string; perCpu: number[]; total: number };

function interruptRates(before: string, after: string, seconds: number): Rate[] {
  const parse = (text: string) => {
    const lines = text.split("\n").filter((l) => l.trim());
    const cpus = lines[0].trim().split(/\s+/).length;
    return lines.slice(1).map((l) => {
      const m = l.trim().match(/^([^:]+):\s+(.*)$/)!;
      const tok = m[2].split(/\s+/);
      const counts: number[] = [];
      while (counts.length < cpus && tok.length && /^\d+$/.test(tok[0])) counts.push(Number(tok.shift()));
      return { label: m[1], desc: tok.join(" "), counts };
    });
  };
  const a = parse(before), b = parse(after);
  // TODO: farqni (b - a) sekundlarga bo'ling, yaxlitlang, total hisoblang va total bo'yicha saralang.
  return b.map((row) => ({ label: row.label, desc: row.desc, perCpu: row.counts, total: row.counts.reduce((s, x) => s + x, 0) }));
}

const t0 = [
  "           CPU0       CPU1",
  "LOC:       1000       2000   Local timer interrupts",
  " 36:          0        600   PCI-MSIX 1-edge      virtio1-req.0",
].join("\n");
const t1 = [
  "           CPU0       CPU1",
  "LOC:       1500       2500   Local timer interrupts",
  " 36:          0        660   PCI-MSIX 1-edge      virtio1-req.0",
].join("\n");
console.log(interruptRates(t0, t1, 2));
```

```os test
const real0 = [
  "           CPU0       CPU1       CPU2       CPU3       ",
  " 36:          0          0          0     221954 PCI-MSIX 1-edge      virtio1-req.0",
  "LOC:     197264     194748     207475     201682   Local timer interrupts",
  "RES:     100740      94444      36432      40250   Rescheduling interrupts",
  "CAL:    1358046    1399997     782374     719046   Function call interrupts",
].join("\n");
const real1 = [
  "           CPU0       CPU1       CPU2       CPU3       ",
  " 36:          0          0          0     221993 PCI-MSIX 1-edge      virtio1-req.0",
  "LOC:     197782     195254     207999     202194   Local timer interrupts",
  "RES:     100870      94447      36592      40372   Rescheduling interrupts",
  "CAL:    1358960    1400006     783202     720074   Function call interrupts",
].join("\n");
const two0 = ["      CPU0       CPU1", "  9:       100        200   IO-APIC   9-fasteoi   acpi", "ERR:         7", "NMI:         0          0   Non-maskable interrupts"].join("\n");
const two1 = ["      CPU0       CPU1", "  9:       500        200   IO-APIC   9-fasteoi   acpi", "ERR:        15", "NMI:         0          0   Non-maskable interrupts"].join("\n");
const rr = interruptRates(real0, real1, 2);
const byLabel = (rs: Rate[], l: string) => rs.find((r) => r.label === l)!;
check("LOC har yadroda 259, 253, 262, 256 (soniyasiga)", () => byLabel(rr, "LOC").perCpu.join(",") === "259,253,262,256");
check("LOC total 1030 (farqlar yig'indisi / 2)", () => byLabel(rr, "LOC").total === 1030);
check("natija total kamayish tartibida: CAL, LOC, RES, 36", () => rr.map((r) => r.label).join(",") === "CAL,LOC,RES,36");
check("tavsif bo'shliqlari bitta bo'shliqqa keltiriladi", () => byLabel(rr, "36").desc === "PCI-MSIX 1-edge virtio1-req.0");
check("2 yadroli ma'lumot: 9-IRQ perCpu [100, 0], total 100 (4 soniya)", () => {
  const r = interruptRates(two0, two1, 4);
  const x = byLabel(r, "9");
  return x.perCpu.join(",") === "100,0" && x.total === 100 && x.desc === "IO-APIC 9-fasteoi acpi";
});
check("bitta sonli qator (ERR) buzilmaydi va nol tezlikli qatorlar oxirida", () => {
  const r = interruptRates(two0, two1, 4);
  return byLabel(r, "ERR").perCpu.length === 1 && byLabel(r, "ERR").total === 2 && r[r.length - 1].label === "NMI";
});
```

Tuzatish uchun qatorlarni `label` bo'yicha bog'lang, farqni soniyalarga bo'ling va `total` bo'yicha saralang. `ERR:` kabi qatorda yadro sonlari bitta bo'lishi mumkinligini unutmang.

## Qachon qo'llamaslik kerak

- **"Exception = xato".** Yo'q. Page fault demand paging, copy-on-write va fayl mapping'ining normal qismi; hisoblagichlari (`minflt`) har jarayonda bor. Faqat kernel yaroqsiz manzil deb topgan holat `SIGSEGV` bo'ladi.
- **"Mode switch = context switch".** System call user mode'dan kernel mode'ga o'tadi va o'sha jarayonga qaytadi. Context switch esa kernel CPU'ni boshqa jarayonga berganda sodir bo'ladi (33-dars). `vmstat` dagi `cs` faqat ikkinchisini sanaydi.
- **"Kernel mode = root".** Bular boshqa o'qlar: rejim protsessor darajasi, `root` - jarayonning foydalanuvchi identifikatori (10-modul, 83-91-darslar). Root jarayon ham user mode'da ishlaydi va `hlt` bajara olmaydi.
- **Polling o'rniga interrupt har doim yaxshi.** Juda yuqori tezlikli qurilmada (tarmoq) har paket uchun interrupt kernel'ni to'liq band qiladi. Shuning uchun drayverlar interrupt coalescing va polling'ga o'tadi; `si` (softirq) yuqori bo'lib CPU'ni yeb qo'yishi shunday ko'rinadi.
- **Tick'ni o'chirish.** `NO_HZ_FULL` faqat real-time va HPC ishlari uchun (kernel hujjati shunday maslahat beradi); oddiy backend uchun default (`NO_HZ_IDLE`) yetarli.

## Production'da

- **User va kernel vaqti:** `top`/`mpstat -P ALL 1` dagi `%usr`, `%sys`, `%irq`, `%soft`. Yuqori `%sys` ko'p system call yoki kernel ishi, yuqori `%irq`/`%soft` interrupt yuki (tarmoq) belgisi.
- **Interrupt tezligi:** `vmstat 1` dagi `in`; manbasini `watch -d -n1 cat /proc/interrupts` bilan toping (qaysi qator va qaysi yadro o'sayapti). Bitta yadroda tarmoq interrupt'lari to'planib qolgan bo'lishi mumkin (IRQ affinity, 32-dars).
- **Segfault tashxisi:** exit code 139, `dmesg` dagi `segfault at ... ip ... sp ...` qatori (ruxsat bo'lsa), `strace -f` dagi `--- SIGSEGV {si_code=...} ---`, core dump va `gdb`. `SEGV_MAPERR` - manzil xaritalanmagan, `SEGV_ACCERR` - ruxsat yo'q.
- **Exit kodlar:** `128 + n` signal bilan o'lim: 137 (SIGKILL, OOM killer yoki `kill -9`), 139 (SIGSEGV), 143 (SIGTERM). Pod holatini shundan ajrating.
- **Context switch bilan farqlash:** `pidstat -w 1` (voluntary va involuntary), `vmstat` dagi `cs`: mode switch'lar ularda ko'rinmaydi.

## Xulosa

- Protsessor ikki rejimda ishlaydi: kernel mode (ring 0) va user mode (ring 3). Taqiqlangan instruksiyalar (`hlt`, `cli`, `in`/`out`, `cr3`) user mode'da exception beradi.
- Kernel'ga kirishning uch yo'li: system call (dastur so'raydi), exception (instruksiya muammosi, sinxron) va interrupt (tashqi hodisa, asinxron). Hammasi IDT vektori orqali oldindan belgilangan kirish nuqtalariga o'tadi.
- Timer interrupt (bu kernel'da `HZ=250`, ya'ni 4 ms) CPU'ni jarayondan majburan qaytarib oladi: shuning uchun `while (true) {}` mashinani muzlatmaydi.
- Exception signalga aylanishi mumkin: `#GP` va yaroqsiz `#PF` - `SIGSEGV` (139), `#DE` - `SIGFPE` (136), `#BP` - `SIGTRAP` (133). Lekin ko'p page fault'lar normal va kernel tomonidan jimgina hal qilinadi.
- Real asboblar: `strace` signalni `si_code` bilan ko'rsatadi, `/proc/interrupts` va `vmstat` (`in`, `cs`) interrupt va context switch tezligini beradi.
