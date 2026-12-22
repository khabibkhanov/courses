---
n: 105
slug: vaqt
title: "Vaqt: REALTIME va MONOTONIC soatlar, NTP va chrony"
summary: "Linux'da bir nechta soat bor: CLOCK_REALTIME (devor soati, sakrashi mumkin), CLOCK_MONOTONIC va BOOTTIME, MONOTONIC_RAW, TAI. Node.js'da Date.now va process.hrtime qaysi soatga tayanishi, nega timeout'ni Date.now bilan o'lchab bo'lmaydi. Shu mashinada clock_gettime, clocksource, vDSO (strace bilan), time namespace va adjtimex'ning haqiqiy chiqishlari. NTP offset va delay formulalari (RFC 5905), step va slew farqi, chrony makestep va maxslewrate (hujjat bo'yicha; chrony bu mashinada o'rnatilmagan). Laboratoriyada timeout xatosi, adjtimex strukturasini bayt-bayt o'qish va NTP hisobi."
duration: 60
sources:
  - id: man-clock-gettime
    note: "CLOCK_REALTIME, MONOTONIC (chastota tuzatishlariga bo'ysunadi, sakrashlarga yo'q), MONOTONIC_RAW, BOOTTIME (suspend'ni hisoblaydi), TAI, COARSE"
  - id: man-time
    note: "time(2) va time(7): Epoch, calendar time, jiffies va HZ; vdso(7), adjtimex(2), time_namespaces(7) ham o'qildi"
  - id: k-timekeeping
    note: "Documentation/timers/timekeeping.rst: clocksource, clock events; NTP faqat clocksource ustidagi offsetni yangilaydi"
  - id: chrony
    note: "chrony.conf: makestep, maxslewrate (default 83333.333 ppm), rtcsync; chronyc tracking maydonlari (hujjat, master shoxi)"
  - id: rfc5905
    note: "NTPv4: T1..T4 vaqt belgilari, offset va delay formulalari. RFC matniga bu muhitdan kirib bo'lmadi (rfc-editor bloklangan), formulalar standart ko'rinishda keltirilgan"
quiz:
  - q: "Servis so'rov timeout'ini `Date.now() - start >= 30000` bilan tekshiradi. So'rov ketayotganda NTP soatni 20 soniya orqaga surdi. Nima bo'ladi?"
    options:
      - "Timeout 20 soniya erta ishlaydi: `Date.now() - start` sakrab kattalashadi"
      - "Hech narsa o'zgarmaydi: `Date.now()` monotonic soatdan o'qiydi, NTP unga tegmaydi"
      - "Timeout 20 soniyaga kechikadi: o'lchangan o'tgan vaqt ham 20 soniyaga kamayib qoladi"
      - "NTP katta farqni sakrab emas, sekin tuzatadi deb, timeout aynan 30 soniyada ishlaydi"
    answer: 2
    explain: "`Date.now()` CLOCK_REALTIME ga tayanadi (man clock_gettime: u qo'lda o'zgartirish va NTP tuzatishlari tufayli sakrashi mumkin). Orqaga sakrashda `now - start` kichrayadi, timeout kechikadi (laboratoriyada 30 soniya orqaga surishda 45 soniyalik timeout 75-soniyada ishladi). `process.hrtime` CLOCK_MONOTONIC dan o'qiydi: bu mashinada time namespace tajribasi uni shu soatga bog'ladi."
  - q: "`CLOCK_BOOTTIME` va `CLOCK_MONOTONIC` farqi nima?"
    options:
      - "BOOTTIME suspend vaqtini ham sanaydi, MONOTONIC sanamaydi"
      - "BOOTTIME NTP tuzatishiga bo'ysunmaydi, MONOTONIC esa bo'ysunadi"
      - "BOOTTIME qo'lda o'zgartiriladi, MONOTONIC'ni esa o'zgartirib bo'lmaydi"
      - "BOOTTIME Epoch'dan sanaydi, MONOTONIC esa oxirgi boot'dan sanaydi"
    answer: 0
    explain: "man clock_gettime: BOOTTIME MONOTONIC bilan bir xil, faqat tizim suspend bo'lgan vaqtni ham o'z ichiga oladi. NTP tuzatishlarini hisobga olmaydigan soat CLOCK_MONOTONIC_RAW. Ikkalasi ham settable emas va ikkalasi ham boot'dan sanaydi. Epoch'dan sanaydigani REALTIME."
  - q: "`strace -e trace=clock_gettime` bilan 1000 marta `time.clock_gettime(CLOCK_MONOTONIC)` (libc) va 1000 marta bevosita `syscall(SYS_clock_gettime)` chaqirildi. strace nechta syscall ko'rsatdi?"
    options:
      - "2000: ikkala usul ham baribir kernelga kiradi"
      - "0: strace `clock_gettime` oilasini umuman ko'rmaydi"
      - "1000: faqat bevosita syscall'lar, libc vDSO'dan o'qiydi"
      - "1000: libc chaqiruvlari, bevositasi esa vDSO'ga tushadi"
    answer: 2
    explain: "Shu mashinada strace -c 1000 ta clock_gettime ko'rsatdi: bevosita syscall'lar. libc `clock_gettime` x86-64 da vDSO (`__vdso_clock_gettime`, man vdso(7)) orqali kernel xotirasidagi ma'lumotni o'zi o'qiydi, shuning uchun u strace'da ko'rinmaydi. Natija: vaqt so'rash arzon, lekin strace bilan hisoblab bo'lmaydi."
  - q: "t1=1000 (klient yubordi), t2=1040 (server oldi), t3=1045 (server javob berdi), t4=1025 (klient oldi). NTP offset va delay qancha?"
    options:
      - "offset 40, delay 25"
      - "offset 30, delay 20"
      - "offset 20, delay 30"
      - "offset 15, delay 5"
    answer: 1
    explain: "offset = ((t2 - t1) + (t3 - t4)) / 2 = (40 + 20) / 2 = 30. delay = (t4 - t1) - (t3 - t2) = 25 - 5 = 20. `offset 40, delay 25` javobi faqat bir tomonlama farqlarni olgan, `offset 15, delay 5` esa serverning o'z ishlov vaqtini delay deb olgan."
  - q: "chrony `maxslewrate` default qiymatida (83333.333 ppm, 1/12) soat 5 soniya orqada. Slew bilan tuzatish kamida qancha davom etadi?"
    options:
      - "Bir soniyacha: soat tez tuzatiladi"
      - "60 soniya: tuzatish tezligi sekundiga 1/12 soniya"
      - "5 daqiqa 20 soniya"
      - "Kutish kerak emas: slew soatni darhol to'g'rilaydi"
    answer: 1
    explain: "Slew soatni sakratmaydi, tezligini o'zgartiradi. Maksimal tezlik 1/12 bo'lsa, 5 s ni tuzatish 5 / (1/12) = 60 s oladi. Haqiqiy tuzatish odatda sekinroq (corrtimeratio bilan boshqariladi), shuning uchun bu pastki chegara. Katta offset uchun chrony `makestep` bilan sakratadi."
  - q: "Nega `chrony` default holda soatni sakratmasdan sekin slew qiladi, va `makestep 0.1 3` nimani bildiradi?"
    options:
      - "Sakrash timer va log'ni buzadi; `makestep` dastlabki 3 yangilashda >0.1 s ni sakratadi"
      - "Slew soatni aniqroq qiladi; `makestep 0.1 3` har 3 soniyada soatni 0.1 soniyaga suradi"
      - "Slew faqat MONOTONIC soatni tuzatadi; `makestep` esa REALTIME'ni har 0.1 s da 3 marta"
      - "Slew root huquqisiz ishlaydi; `makestep 0.1 3` offset 3 s dan oshsa, 0.1 s qadam qiladi"
    answer: 0
    explain: "chrony.conf hujjati: odatda chronyd soatni tezlashtirib yoki sekinlashtirib asta tuzatadi (slew), shunda REALTIME sakramaydi. `makestep threshold limit`: offset threshold'dan katta bo'lsa, lekin faqat chronyd ishga tushganidan beri birinchi limit ta yangilashda soat sakratiladi. `makestep 0.1 3`: dastlabki 3 yangilashda 0.1 soniyadan katta offset sakratib tuzatiladi. Ko'p dasturlar vaqt faqat oldinga yurishiga tayanadi, shuning uchun sakrash boot'da bo'lgani yaxshi."
  - q: "Ikki serverning JWT tokeni 'iat kelajakda' xatosi bilan rad etilmoqda. Eng ehtimoliy sabab va birinchi tekshiruv?"
    options:
      - "Redis'dagi token keshi eskirgan: kesh tozalanib, TTL'ni qisqartirish kerak"
      - "Token imzosi buzilgan: imzo kalitini almashtirib, tokenlarni qayta berish kerak"
      - "Node.js versiyasi eski: JWT kutubxonasi `iat` ni xato o'qiydi, yangilash kerak"
      - "Server soatlari farq qiladi: har birida `chronyc tracking` ni tekshirish"
    answer: 3
    explain: "Token yaratgan server soati tekshiruvchinikidan oldinda bo'lsa, `iat` tekshiruvchi uchun kelajakda ko'rinadi. Sabab: sinxronizatsiya yo'q yoki offset katta. Tekshiruv: har serverda `chronyc tracking` (System time, Leap status, Reference ID) va kernel holati. Bu mashinada adjtimex TIME_ERROR (5) va STA_UNSYNC qaytardi: u sinxronlanmagan. Chora: soatni sinxronlash, shuningdek tekshiruvda kichik tolerantlik (clock skew) berish."
task:
  title: "NTP offset va delay"
  prompt: |
    NTP namunasi to'rt vaqt belgisi bilan beriladi: `t1` (klient yubordi), `t2` (server oldi), `t3` (server javob yubordi), `t4` (klient oldi). `t1` va `t4` klient soati bo'yicha, `t2` va `t3` server soati bo'yicha.

    To'ldiring:

    1. `offset(s)`: `((t2 - t1) + (t3 - t4)) / 2`, klient soati server soatidan qancha orqada (musbat: server oldinda).
    2. `delay(s)`: `(t4 - t1) - (t3 - t2)`, serverda sarflangan vaqtsiz tarmoq vaqti.
    3. `errorBound(s)`: yo'l simmetrik bo'lmasligi mumkinligi uchun offset xatosining yuqori chegarasi, `delay / 2`.
    4. `bestOffset(samples)`: eng kichik delay'li namunani tanlab, uning offset'ini qaytaring.

    Starter faqat bir tomonni hisoblaydi va delay'ga serverdagi vaqtni qo'shib yuboradi.
  lang: ts
  starter: |
    // NTP namunasi: to'rt vaqt belgisi (soniya). t1, t4 klient soati bo'yicha, t2, t3 server soati bo'yicha.
    type Sample = { t1: number; t2: number; t3: number; t4: number };

    // Klient soati server soatidan qancha ORQADA (musbat: server oldinda).
    function offset(s: Sample): number {
      return s.t2 - s.t1; // TODO: qaytish yo'lini ham hisobga oling
    }
    // Tarmoqda o'tgan umumiy vaqt (serverda sarflangan vaqtsiz).
    function delay(s: Sample): number {
      return s.t4 - s.t1; // TODO: serverda sarflangan t3 - t2 ni ayiring
    }
    // Offset xatosining yuqori chegarasi.
    function errorBound(s: Sample): number {
      return 0; // TODO
    }
    // Eng kichik delay'li namunaning offset'i.
    function bestOffset(samples: Sample[]): number {
      return offset(samples[0]); // TODO: eng kichik delay'ni tanlang
    }

    const s: Sample = { t1: 1000, t2: 1040, t3: 1045, t4: 1025 };
    console.log("offset:", offset(s), "delay:", delay(s));
  solution: |
    // NTP namunasi: to'rt vaqt belgisi (soniya). t1, t4 klient soati bo'yicha, t2, t3 server soati bo'yicha.
    type Sample = { t1: number; t2: number; t3: number; t4: number };

    // Klient soati server soatidan qancha ORQADA (musbat: server oldinda).
    function offset(s: Sample): number {
      return ((s.t2 - s.t1) + (s.t3 - s.t4)) / 2;
    }
    // Tarmoqda o'tgan umumiy vaqt (serverda sarflangan vaqtsiz).
    function delay(s: Sample): number {
      return (s.t4 - s.t1) - (s.t3 - s.t2);
    }
    // Offset xatosining yuqori chegarasi: yo'l simmetrik bo'lmasligi mumkin, eng yomon holat delay / 2.
    function errorBound(s: Sample): number {
      return delay(s) / 2;
    }
    // Eng kichik delay'li namunaning offset'i.
    function bestOffset(samples: Sample[]): number {
      const best = samples.reduce((a, b) => (delay(b) < delay(a) ? b : a));
      return offset(best);
    }

    const s: Sample = { t1: 1000, t2: 1040, t3: 1045, t4: 1025 };
    console.log("offset:", offset(s), "delay:", delay(s));
  solutionNotes: |
    - Offset ikki yo'nalishdagi farqning o'rtachasi: `(t2 - t1)` chiqish yo'li, `(t3 - t4)` qaytish yo'li. Yo'l simmetrik bo'lsa, tarmoq kechikishi bir-birini yo'q qiladi.
    - Delay'dan serverning ichki vaqti (`t3 - t2`) ayirilishi shart, aks holda sekin server noto'g'ri katta "tarmoq kechikishi" beradi.
    - Yo'l simmetrik bo'lmasa offset xatosi asimmetriyaning yarmiga teng bo'ladi; faqat `delay / 2` yuqori chegara beradi. Shuning uchun kichik delay'li namunalar ishonchliroq: NTP klienti filtrida shu g'oya ishlatiladi.
    - `reduce` bilan eng kichik delay'ni tanlash: tenglikda birinchisi qoladi.
  checklist:
    - "offset ikkala yo'nalishni o'rtalaydi"
    - "delay serverdagi t3 - t2 ni ayiradi"
    - "errorBound delay / 2"
    - "bestOffset eng kichik delay'li namunani tanlaydi"
---

## Muammo

Node.js servisingizda so'rovlarga timeout qo'yilgan: `const start = Date.now()`, keyin `if (Date.now() - start > 30000) abort()`. Bir kuni sinxronizatsiya servisi soatni 20 soniya orqaga surdi, va kechasi so'rovlar 50 soniya davomida osilib turdi. Boshqa kuni ikki serverning loglari bir-biriga qarama-qarshi tartibda chiqdi: B serveri A dan keyin javob bergan, lekin vaqt belgisi oldin. JWT tekshiruvi esa tasodifiy "token kelajakda yaratilgan" deb rad qila boshladi. Eng yomoni: hammasi doim emas, faqat soat sakragan yoki farq qilgan paytlarda.

Bu muammolarning ildizi bir: "hozir soat nechchi" va "qancha vaqt o'tdi" ikki xil savol, va Linux ularga ikki xil soat bilan javob beradi. Bu darsda soatlarni, ularning orqasidagi kernel mexanizmini (clocksource, vDSO), soatni haqiqiy vaqtga yaqinlashtirgan NTP matematikasini va chrony ning step va slew qarorlarini ko'ramiz. Bu mashinada hammasi o'lchanadi, faqat chrony o'rnatilmagan: u hujjat bo'yicha beriladi va shunday belgilanadi.

## Asosiy g'oya

### Bir nechta soat

`clock_gettime(2)` soatni `clockid` bilan tanlaydi. Asosiylari (man clock_gettime):

| Soat | Ma'nosi | Sakraydimi |
|---|---|---|
| `CLOCK_REALTIME` | devor soati, 1970-01-01 UTC dan sekundlar (kabisa sekundlarsiz) | ha: qo'lda o'zgartirish, NTP step; frequency tuzatishlari ham ta'sir qiladi |
| `CLOCK_MONOTONIC` | "noma'lum o'tmishdagi nuqtadan" vaqt; Linux'da boot'dan beri | sakramaydi, lekin NTP chastota tuzatishlariga bo'ysunadi; suspend vaqtini sanamaydi |
| `CLOCK_MONOTONIC_RAW` | xom apparat vaqti | sakramaydi va chastota tuzatishlariga ham bo'ysunmaydi |
| `CLOCK_BOOTTIME` | MONOTONIC + suspend vaqti | sakramaydi |
| `CLOCK_TAI` | UTC dan kabisa sekundlarni hisoblab, uzluksiz | sakramaydi |
| `CLOCK_PROCESS_CPUTIME_ID` | shu jarayonning CPU vaqti | faqat CPU ishlaganda yuradi |

`*_COARSE` variantlari tezroq, lekin kam aniq. Shu mashinada Python orqali barcha soatlarni o'qidik (qiymatlar o'qish paytiga bog'liq, faqat tuzilishi muhim):

```python
import time
ids = {"REALTIME": time.CLOCK_REALTIME, "MONOTONIC": time.CLOCK_MONOTONIC, "MONOTONIC_RAW": time.CLOCK_MONOTONIC_RAW,
       "BOOTTIME": time.CLOCK_BOOTTIME, "TAI": 11, "REALTIME_COARSE": 5, "PROCESS_CPUTIME_ID": time.CLOCK_PROCESS_CPUTIME_ID}
for name, c in ids.items():
    print(f"CLOCK_{name:18} {time.clock_gettime(c):>16.3f}  res={time.clock_getres(c)*1e9:>10.0f} ns")
print("/proc/uptime:", open("/proc/uptime").read().split()[0])
```

```text
CLOCK_REALTIME             1797358451.111  res=         1 ns
CLOCK_MONOTONIC                  3774.244  res=         1 ns
CLOCK_MONOTONIC_RAW              3774.203  res=         1 ns
CLOCK_BOOTTIME                   3774.244  res=         1 ns
CLOCK_TAI                  1797358451.111  res=         1 ns
CLOCK_REALTIME_COARSE      1797358451.108  res=   4000000 ns
CLOCK_PROCESS_CPUTIME_ID            0.009  res=         1 ns
/proc/uptime: 3774.24
```

Bu yerda ko'rinadigan narsalar. MONOTONIC va BOOTTIME deyarli teng (bu mashina hali suspend bo'lmagan) va `/proc/uptime` ga mos: ya'ni "uptime" aslida BOOTTIME. MONOTONIC_RAW undan 41 ms orqada: man ga ko'ra MONOTONIC chastota tuzatishlariga bo'ysunadi, RAW esa yo'q, farq shundan; bu mashinada tuzatishni kim qilganini tekshirmadik. COARSE soatning aniqligi 4 ms. TAI shu yerda REALTIME ga teng: kernelning TAI ofseti o'rnatilmagan (pastda adjtimex'da `tai` 0); u `ADJ_TAI` bilan o'rnatiladi (man adjtimex).

Qoida: "hozir soat nechchi" (log vaqt belgisi, JWT, kalendar) uchun REALTIME, "qancha vaqt o'tdi" (timeout, latency, retry, rate limit) uchun MONOTONIC. Node.js'da `Date.now()` REALTIME, `process.hrtime.bigint()` va `performance.now()` monotonic. Buni time namespace bilan isbotladik: `unshare --time --monotonic=50000 --boottime=100000` yangi namespace'da MONOTONIC va BOOTTIME ni siljitadi, REALTIME'ni emas (man time_namespaces(7)):

```bash
unshare --time --monotonic=50000 --boottime=100000 -- node nodeclocks.js
```

```text
--- oddiy
Date.now() / 1000     : 1797358364
process.hrtime (sek)  : 3687
os.uptime() (sek)     : 3687
--- time namespace: monotonic +50000, boottime +100000
Date.now() / 1000     : 1797358364
process.hrtime (sek)  : 53687
os.uptime() (sek)     : 103687
```

`Date.now()` o'zgarmadi, `process.hrtime` 50000 ga, `os.uptime()` esa 100000 ga siljidi: ya'ni Node'ning hrtime MONOTONIC dan, `os.uptime` BOOTTIME dan (`/proc/uptime`) o'qiydi. Konteynerlarda time namespace shu uchun ishlatiladi (92-93 darslar).

### Timeout xatosi: Date.now bilan o'lchash

Endi muammo ssenariysini hisoblaymiz. 45 soniyalik timeout uchta holatda: soat 20-soniyada 30 soniya orqaga surilgan, 10-soniyada 60 soniya oldinga sakragan, va soat NTP slew bilan eng yuqori tezlikda (1/12) tezlashtirilgan. Har soat bo'yicha timeout qaysi haqiqiy soniyada ishlaydi:

```os run
const TIMEOUT = 45;
type Clock = (t: number) => number; // t: haqiqiy o'tgan soniya -> soat ko'rsatishi
const fireAt = (c: Clock) => {
  for (let t = 1; t <= 200; t++) if (c(t) - c(0) >= TIMEOUT) return t;
  return -1;
};
const slew = 1 + 1 / 12; // chastota tuzatishi bilan 1/12 tezroq
const scenarios: { name: string; wall: Clock; mono: Clock; raw: Clock }[] = [
  { name: "20-soniyada soat 30 s orqaga surildi", wall: (t) => (t >= 20 ? t - 30 : t), mono: (t) => t, raw: (t) => t },
  { name: "10-soniyada soat 60 s oldinga sakradi", wall: (t) => (t >= 10 ? t + 60 : t), mono: (t) => t, raw: (t) => t },
  { name: "slew: chastota 1/12 tezroq", wall: (t) => t * slew, mono: (t) => t * slew, raw: (t) => t },
];
os.table(scenarios.map((s) => ({
  holat: s.name,
  "Date.now (REALTIME)": fireAt(s.wall),
  "MONOTONIC": fireAt(s.mono),
  "MONOTONIC_RAW": fireAt(s.raw),
})));
console.log("to'g'ri javob:", TIMEOUT, "(haqiqiy soniya)");
```

```text
 holat                                 | Date.now (REALTIME) | MONOTONIC | MONOTONIC_RAW
---------------------------------------+---------------------+-----------+---------------
 20-soniyada soat 30 s orqaga surildi  | 75                  | 45        | 45
 10-soniyada soat 60 s oldinga sakradi | 10                  | 45        | 45
 slew: chastota 1/12 tezroq            | 42                  | 42        | 45
to'g'ri javob: 45 (haqiqiy soniya)
```

Orqaga surishda REALTIME timeout'i 30 soniya kechikdi (75-soniyada), oldinga sakrashda esa deyarli darhol ishladi (10-soniyada). MONOTONIC ikkala sakrashga javob bermaydi. Lekin oxirgi satr muhim nozik narsani ko'rsatadi: MONOTONIC sakramaydi, ammo man bo'yicha chastota tuzatishlariga bo'ysunadi, shuning uchun slew paytida u ham sal siljiydi (42-soniyada, 3 soniya erta). Faqat MONOTONIC_RAW unga ham chidamli. Amalda slew juda sekin (ppm darajasida), shuning uchun timeout uchun MONOTONIC yetarli; farqni ko'rsatish uchun biz kuchaytirdik.

## Chuqurroq: kernel, NTP va chrony

### Clocksource va vDSO

Soat kernelda clocksource ustida quriladi: "tizim uchun vaqt chizig'ini beradigan monoton hisoblagich" (Documentation/timers/timekeeping.rst). NTP va RTC bilan sinxronlash clocksource'ning o'zini emas, uning ustidagi offsetni yangilaydi. Shu mashinada:

```bash
cat /sys/devices/system/clocksource/clocksource0/current_clocksource
cat /sys/devices/system/clocksource/clocksource0/available_clocksource
```

```text
tsc
tsc kvm-clock 
```

Joriy clocksource `tsc` (protsessor hisoblagichi), mavjudlari `tsc` va `kvm-clock` (virtual mashina uchun paravirtual soat). Clocksource'ni almashtirish (`current_clocksource` ga yozish) global o'zgarish, shuning uchun tegmadik.

Vaqtni tez-tez so'rash kerak: log, timeout, metrikalar. Shuning uchun `clock_gettime` x86-64 da vDSO orqali kernelga kirmasdan, kernel ulashgan xotira sahifasidan o'qiydi (`__vdso_clock_gettime`, man vdso(7)). Buni strace bilan ko'rdik: 1000 marta libc `clock_gettime` va 1000 marta bevosita `syscall(SYS_clock_gettime)`:

```bash
strace -f -c -e trace=clock_gettime python3 vdso.py
```

```text
% time     seconds  usecs/call     calls    errors syscall
------ ----------- ----------- --------- --------- ----------------
100.00    0.005021           5      1000           clock_gettime
------ ----------- ----------- --------- --------- ----------------
100.00    0.005021           5      1000           total
```

2000 chaqiruvdan strace faqat 1000 tasini (bevosita syscall) ko'rdi: libc varianti kernelga kirmaydi. Node.js uchun ham tekshirdik: `process.hrtime.bigint()` va `Date.now()` ni 100000 martadan chaqirgan jarayonda `strace -f -c -e trace=clock_gettime` bitta ham clock_gettime syscall'ini ko'rsatmadi (jadval umuman chiqmadi). Demak vaqt so'rash arzon, lekin strace (107-dars) bilan hisoblab bo'lmaydi: vaqt so'rovlari syscall oqimida ko'rinmaydi.

### Kernel holati: adjtimex

NTP daemon soatni `adjtimex(2)` bilan boshqaradi. Uni `modes = 0` bilan chaqirish faqat o'qiydi va hech narsa o'zgartirmaydi. Python `ctypes` bilan `struct timex` ni (208 bayt) o'qib, qaytgan baytlarni ushladik. Qaytish qiymati `5` bo'ldi. Laboratoriya shu baytlarni `Reader` bilan maydonma-maydon parse qiladi:

```os run
const b = os.hex(`
0000000000000000000000000000000000000000000000000024f40000000000
0024f40000000000400000000000000002000000000000000100000000000000
0000f401000000003483216b0000000000780800000000001027000000000000
0000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000
00000000000000000000000000000000
`);
const RET = 5; // adjtimex qaytargan qiymat (TIME_ERROR)
const STATE = ["TIME_OK", "TIME_INS", "TIME_DEL", "TIME_OOP", "TIME_WAIT", "TIME_ERROR"];
const r = new os.Reader(b, 0, { little: true });
const i64 = () => Number(BigInt.asIntN(64, r.u64()));
const modes = r.u32(); r.skip(4);
const offset = i64(), freq = i64(), maxerror = i64(), esterror = i64();
const status = r.u32(); r.skip(4);
const constant = i64(), precision = i64(), tolerance = i64();
const sec = i64(), usec = i64(), tick = i64();
r.skip(8 * 2); r.skip(4 + 4); r.skip(8 * 5); // ppsfreq, jitter, shift (+pad), stabil, jitcnt, calcnt, errcnt, stbcnt
const tai = r.u32();
const STA: [number, string][] = [[0x1, "STA_PLL"], [0x40, "STA_UNSYNC"], [0x1000, "STA_CLOCKERR"], [0x2000, "STA_NANO"]];
console.log("hajm:", b.length, "bayt, qaytish:", RET, "=", STATE[RET]);
os.table([
  { maydon: "modes", qiymat: modes }, { maydon: "offset (us)", qiymat: offset }, { maydon: "freq", qiymat: freq },
  { maydon: "maxerror (us)", qiymat: maxerror }, { maydon: "esterror (us)", qiymat: esterror },
  { maydon: "status", qiymat: "0x" + status.toString(16) + " = " + STA.filter(([m]) => status & m).map(([, n]) => n).join("|") },
  { maydon: "constant", qiymat: constant }, { maydon: "precision (us)", qiymat: precision },
  { maydon: "tick (us)", qiymat: tick }, { maydon: "tai (s)", qiymat: tai },
  { maydon: "time", qiymat: new Date(sec * 1000).toISOString() + " (+" + usec + " us)" },
]);
console.log("maxerror =", maxerror / 1e6, "soniya");
```

```text
hajm: 208 bayt, qaytish: 5 = TIME_ERROR
 maydon         | qiymat
----------------+---------------------------------------
 modes          | 0
 offset (us)    | 0
 freq           | 0
 maxerror (us)  | 16000000
 esterror (us)  | 16000000
 status         | 0x40 = STA_UNSYNC
 constant       | 2
 precision (us) | 1
 tick (us)      | 10000
 tai (s)        | 0
 time           | 2026-12-15T18:13:08.000Z (+555008 us)
maxerror = 16 soniya
```

Qaytish qiymati `TIME_ERROR` (5): man adjtimex(2) ga ko'ra "tizim soati ishonchli serverga sinxronlanmagan", va bu `STA_UNSYNC` yoki `STA_CLOCKERR` o'rnatilganda qaytadi. `status` da `STA_UNSYNC` (0x40) turibdi: bu mashinada NTP daemon yo'q, soat sinxronlanmagan. `maxerror` 16000000 mikrosekund (16 soniya) va `esterror` ham shu: man bu qiymatning kelib chiqishini aytmaydi, shuning uchun biz faqat o'lchangan sonni keltiramiz. `tick` 10000 mikrosekund, `offset` va `freq` nol. Sinxronlangan mashinada qiymatlar boshqacha bo'lardi, lekin bu mashinada NTP yo'qligi uchun buni ko'rsatib bo'lmaydi.

### NTP: offset va delay

NTP serveridan vaqtni so'rash to'rt belgi beradi (RFC 5905): `t1` klient so'rovni yubordi (klient soati), `t2` server oldi (server soati), `t3` server javob yubordi (server soati), `t4` klient javobni oldi (klient soati). Klient soati server soatidan qancha farq qilishi va tarmoq qancha vaqt olgani:

```text
offset = ((t2 - t1) + (t3 - t4)) / 2
delay  = (t4 - t1) - (t3 - t2)
```

Birinchi yo'nalishda (t2 - t1) = tarmoq + offset, ikkinchisida (t3 - t4) = offset - tarmoq. Ikkalasini qo'shsak tarmoq kechikishi yo'qoladi, agar yo'l simmetrik bo'lsa. Asimmetrik bo'lsa (masalan chiqish yo'li sekinroq), offset aynan asimmetriyaning yarmicha xato qiladi. Faqat bitta narsa aniq: xato `delay / 2` dan oshmaydi. Shuning uchun NTP namunalarni filtrlab, eng kichik delay'lisini ishlatadi: kichik delay xatoni kichik chegaralaydi. Pastdagi mashq shu hisob.

### Step va slew, chrony

Soatni tuzatishning ikki yo'li bor. **Step** soatni bir zumda sakratadi: tez, lekin vaqt orqaga ketishi mumkin va yuqoridagi timeout xatosini beradi. **Slew** soatning tezligini sal o'zgartiradi, shuning uchun soat hech qachon orqaga ketmaydi, lekin sekin. chrony (hujjat bo'yicha, bu mashinada o'rnatilmagan) odatda slew qiladi, va faqat soat juda uzoqlashganda sakratadi. `makestep threshold limit` direktivasi: offset `threshold` dan katta bo'lsa, lekin chronyd ishga tushganidan beri `limit` dan ko'p bo'lmagan yangilashlarda soat sakratiladi. Hujjat misoli `makestep 0.1 3`: faqat dastlabki uch yangilashda 0.1 soniyadan katta farqni sakratadi. Hujjatda aytilishicha, ko'p tizimlarda soatni faqat boot'da, vaqt oldinga yurishiga tayanadigan dasturlar ishga tushishidan oldin sakratgan ma'qul. `maxslewrate` slew tezligini cheklaydi: default 83333.333 ppm (o'n ikkidan bir), Linux'da kernel chegarasi 100000 ppm. Boshqa kerakli direktivalar: `pool` (server guruhi), `driftfile` (chastota og'ishini saqlash), `rtcsync` (Linux'da tizim vaqti RTC'ga kernel tomonidan har 11 daqiqada ko'chiriladi).

Holatni `chronyc tracking` ko'rsatadi. Quyida chrony hujjatidagi namunaviy chiqish, bu mashinada olinmagan:

```text
Reference ID    : CB00710F (ntp1.example.net)
Stratum         : 3
Ref time (UTC)  : Fri Jan 27 09:49:17 2017
System time     : 0.000006523 seconds slow of NTP time
Last offset     : -0.000006747 seconds
RMS offset      : 0.000035822 seconds
Frequency       : 3.225 ppm slow
Skew            : 0.129 ppm
Root delay      : 0.013639022 seconds
Leap status     : Normal
```

Bu maydonlarning ma'nosi: `System time` tizim soati va NTP soati orasidagi joriy farq, `Frequency` soatning o'zi qancha tez yoki sekin ketishi (ppm), `Stratum` etalon soatgacha bo'lgan sakrashlar soni, `Leap status` kabisa sekund holati. Ppm kattaligini his qilish uchun hisoblaymiz: tezlik og'ishi 50 ppm bo'lsa, soat sutkada 4.32 soniya adashadi. Va slew'ning pastki chegarasi:

```os run
const MAX_SLEW = 83333.333e-6; // chrony maxslewrate default: 1/12
const human = (sec: number) => sec >= 3600 ? (sec / 3600).toFixed(1) + " soat" : sec >= 60 ? (sec / 60).toFixed(1) + " daq" : sec.toFixed(1) + " s";
const row = (offset: number) => ({
  "offset (s)": offset,
  "slew, eng tez": human(offset / MAX_SLEW),
  "makestep 0.1 3 (dastlabki 3 yangilashda)": offset > 0.1 ? "sakratadi" : "slew",
});
os.table([0.05, 0.5, 5, 600].map(row));
const drift = (ppm: number) => Math.round(ppm * 86400 / 1e6 * 100) / 100;
console.log("chastota og'ishi 3.225 ppm:", drift(3.225), "s/sutka; 50 ppm:", drift(50), "s/sutka");
```

```text
 offset (s) | slew, eng tez | makestep 0.1 3 (dastlabki 3 yangilashda)
------------+---------------+------------------------------------------
 0.05       | 0.6 s         | slew
 0.5        | 6.0 s         | sakratadi
 5          | 1.0 daq       | sakratadi
 600        | 2.0 soat      | sakratadi
chastota og'ishi 3.225 ppm: 0.28 s/sutka; 50 ppm: 4.32 s/sutka
```

50 ms offset slew bilan ham kamida 0.6 soniyada, 5 soniya kamida bir daqiqada, 10 daqiqalik xato esa kamida ikki soatda tuzaladi. Shuning uchun boot'dan keyin katta xato chrony bo'lmasa (yoki sozlanmagan bo'lsa) soatni soatlab noto'g'ri qoldiradi. Eslatma: bular maksimal tezlikdagi pastki chegaralar, haqiqiy tuzatish sekinroq.

## Misol: soat sakraganda timeout va tekshiruv

Node.js'da timeout'ni monotonic soat bilan o'lchash tuzatishi bir qatorli:

```js
const start = process.hrtime.bigint();
const elapsedMs = () => Number(process.hrtime.bigint() - start) / 1e6;   // monotonic
// yomon: Date.now() - startWall, REALTIME sakrasa buziladi
```

Node.js ichki timer'lari (`setTimeout`, `AbortSignal.timeout`) qaysi soatga tayanishini bu mashinada o'lchamadik, shuning uchun o'z o'lchovingizni har doim monotonic soatda qiling. Log vaqt belgisi va JWT `iat/exp` uchun esa REALTIME kerak va u sinxronlangan bo'lishi shart. Tekshiruv ro'yxati: har serverda `chronyc tracking` (Reference ID, System time, Leap status), `chronyc sources -v` (qaysi manbalar bor), `timedatectl` (System clock synchronized). Bu uchtasini shu mashinada ishga tushira olmadik: chrony va `timedatectl` mavjud emas, systemd PID 1 emas. Kernelning o'zi `adjtimex` orqali holatni bildiradi: yuqorida `TIME_ERROR`/`STA_UNSYNC` ko'rdik.

Endi mashq: `offset`, `delay`, `errorBound` va `bestOffset`. Starter faqat `t2 - t1` ni offset deb oladi, va delay'ga serverdagi vaqtni ham qo'shadi.

```os run
// NTP namunasi: to'rt vaqt belgisi (soniya). t1, t4 klient soati bo'yicha, t2, t3 server soati bo'yicha.
type Sample = { t1: number; t2: number; t3: number; t4: number };

// Klient soati server soatidan qancha ORQADA (musbat: server oldinda).
function offset(s: Sample): number {
  return s.t2 - s.t1; // TODO: qaytish yo'lini ham hisobga oling
}
// Tarmoqda o'tgan umumiy vaqt (serverda sarflangan vaqtsiz).
function delay(s: Sample): number {
  return s.t4 - s.t1; // TODO: serverda sarflangan t3 - t2 ni ayiring
}
// Offset xatosining yuqori chegarasi.
function errorBound(s: Sample): number {
  return 0; // TODO
}
// Eng kichik delay'li namunaning offset'i.
function bestOffset(samples: Sample[]): number {
  return offset(samples[0]); // TODO: eng kichik delay'ni tanlang
}

const s: Sample = { t1: 1000, t2: 1040, t3: 1045, t4: 1025 };
console.log("offset:", offset(s), "delay:", delay(s));
```

```os test
check("simmetrik yo'l: offset 30, delay 20", () => {
  const s = { t1: 1000, t2: 1040, t3: 1045, t4: 1025 };
  return offset(s) === 30 && delay(s) === 20;
});
check("server orqada: offset -8, delay 20", () => {
  const s = { t1: 1000, t2: 1002, t3: 1006, t4: 1024 };
  return offset(s) === -8 && delay(s) === 20;
});
check("asimmetrik yo'l: offset 10 (haqiqiy 0), delay 40", () => {
  const s = { t1: 0, t2: 30, t3: 30, t4: 40 };
  return offset(s) === 10 && delay(s) === 40;
});
check("errorBound = delay / 2 va haqiqiy xatodan kichik emas", () => {
  const s = { t1: 0, t2: 30, t3: 30, t4: 40 };
  return errorBound(s) === 20 && errorBound(s) >= Math.abs(offset(s) - 0);
});
check("bestOffset eng kichik delay'li namunani tanlaydi", () =>
  bestOffset([{ t1: 0, t2: 30, t3: 30, t4: 40 }, { t1: 100, t2: 106, t3: 106, t4: 112 }, { t1: 200, t2: 213, t3: 214, t4: 226 }]) === 0);
```

Starter'da offset faqat chiqish yo'lini hisoblagani uchun simmetrik namunada 40 chiqadi (30 emas), delay esa serverdagi 5 soniyani ham o'z ichiga oladi. `errorBound` hali nol qaytaradi, `bestOffset` esa birinchi namunani oladi.

## Qachon qo'llamaslik kerak

- **REALTIME bilan davomiylik o'lchamang.** Timeout, latency, retry backoff va rate limit uchun `Date.now()` ishlatmang: soat sakrasa natija noto'g'ri. `process.hrtime.bigint()` yoki `performance.now()`.
- **MONOTONIC qiymatini saqlamang va boshqa mashinaga yubormang.** U "noma'lum o'tmishdan" sanaydi: reboot'dan keyin va boshqa host'da hech narsani anglatmaydi (time namespace'da esa ofset bilan ham siljiydi). Saqlanadigan vaqt belgilari uchun REALTIME (UTC).
- **Soatni qo'lda `date -s` bilan to'g'rilamang.** Bu step: ishlayotgan dasturlar timeout'lari va log tartibi buziladi. Sinxronizatsiya daemon'iga ishoning.
- **Taqsimlangan tizimda REALTIME ni tartib manbai deb olmang.** Ikki server soatlari farq qilishi mumkin; hodisalar tartibi uchun versiya raqami, Lamport soati yoki ketma-ketlik beruvchi baza kerak (system design darslari).
- **Virtual mashinada sinxronizatsiyasiz qoldirmang.** Bu mashinada clocksource `kvm-clock` ham bor, lekin kernel baribir `STA_UNSYNC` dedi: sinxronizatsiya daemoni va `makestep` ni sozlang.
- **chrony default'iga ishonib katta offsetni kutmang.** Hujjat bo'yicha faqat `makestep` ruxsat bergan hollarda soat sakraydi; aks holda katta xato soatlab slew qilinadi.

## Production'da

- **Sinxronizatsiyani kuzating:** har serverda `chronyc tracking` dagi `System time`, `Leap status` va `Reference ID`; `chronyc sources -v` bilan manbalar ro'yxati. Hamma serverda bir xil `pool`/`server` manbalari bo'lsin.
- **`makestep` ni boot uchun sozlang** (hujjat misoli `makestep 0.1 3`): ishga tushgandagi katta xato tez tuzalsin, lekin ishlab turgan servislarda soat sakramasin.
- **RTC:** `rtcsync` bilan kernel tizim vaqtini RTC'ga davriy ko'chiradi (Linux'da har 11 daqiqada, hujjat). 104-darsda ko'rilganidek, `OnCalendar` timer'lari `time-sync.target` dan keyin tartiblanadi.
- **Kabisa sekund:** REALTIME kabisa sekundlarni hisobga olmaydi, TAI hisoblaydi. Kabisa sekund atrofida REALTIME sakrashi mumkin: monotonic soatdan foydalanish buni yo'qotadi.
- **Servislar:** timeout'lar monotonic soat bilan, log va JWT REALTIME bilan; JWT tekshiruvida kichik clock skew tolerantligi (odatda soniyalar) bering.
- **Konteynerlar:** time namespace faqat MONOTONIC va BOOTTIME'ni virtualizatsiya qiladi (man time_namespaces va shu mashinadagi tajriba); REALTIME virtualizatsiya qilinmaydi.
- **Monitoring:** `adjtimex` holatini (`STA_UNSYNC`, `maxerror`) va `chronyc tracking` dagi `System time` ni kuzating va offset katta bo'lsa ogohlantirish bering.

## Xulosa

- Linux'da ikki oila soat bor: REALTIME (devor soati, NTP yoki admin tomonidan sakraydi, log va JWT uchun) va MONOTONIC/BOOTTIME (orqaga ketmaydi, timeout va latency uchun). BOOTTIME suspend'ni ham sanaydi, MONOTONIC_RAW chastota tuzatishlariga ham bo'ysunmaydi.
- Node.js'da `Date.now()` REALTIME, `process.hrtime` MONOTONIC, `os.uptime()` BOOTTIME (time namespace tajribasida isbotlandi). Timeout'ni `Date.now()` bilan o'lchash soat sakrashida 30 soniyaga kechikadi yoki darhol ishlaydi.
- `clock_gettime` x86-64 da vDSO orqali kernelga kirmaydi (strace 2000 chaqiruvdan faqat 1000 tasini ko'rdi), shuning uchun u arzon, lekin strace bilan hisoblanmaydi.
- Kernel holatini `adjtimex` ko'rsatadi: bu mashinada `TIME_ERROR` va `STA_UNSYNC`, `maxerror` 16 soniya: sinxronlanmagan. Strukturani baytlardan parse qildik.
- NTP offset va delay formulalari to'rt vaqt belgisidan; yo'l asimmetriyasi offsetga xato qo'shadi, xato chegarasi `delay / 2`, shuning uchun eng kichik delay'li namuna olinadi.
- Step soatni sakratadi, slew tezligini o'zgartiradi. chrony default'da slew qiladi (maksimal 1/12), katta xatoni `makestep` bilan boot'da sakratadi. chrony va `timedatectl` bu mashinada yo'q, ular hujjat bo'yicha keltirildi.
