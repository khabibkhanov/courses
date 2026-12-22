---
n: 28
slug: rr-mlfq
title: "Round robin, time slice va MLFQ"
summary: "Qisqa response time uchun scheduler job'larni vaqt bo'laklariga (time slice) bo'lib navbatma-navbat ishlatadi: Round Robin. Bo'lak uzunligi response, turnaround va context switch narxi o'rtasidagi almashinuvni belgilaydi. Burst'ni bilmaydigan scheduler uchun MLFQ: qoidalar, demotion, priority boost va uni aldash. Laboratoriyada slice uzunligi va MLFQ'ning web va batch job'lar bilan xatti-harakati ko'riladi. Real Linux'da SCHED_RR ning 100 ms bo'lagi ikki jarayon o'rtasida o'lchanadi va oddiy SCHED_OTHER ning 4 ms atrofidagi bo'laklari bilan solishtiriladi."
duration: 55
sources:
  - id: ostep
    note: "7-bob (Round Robin, response time va time slice almashinuvi), 8-bob (MLFQ: besh qoida, priority boost, gaming)"
  - id: man-sched
    note: "sched(7) SCHED_RR bo'limi: SCHED_FIFO qoidalari + har thread uchun maksimal time quantum, sched_rr_get_interval(2) bilan o'qiladi"
quiz:
  - q: "Bitta yadroda 4 ta CPU-bound job bor, time slice 20 ms, context switch narxi hisobga olinmaydi. Navbat oxiridagi job birinchi marta qachon ishga tushadi (hammasi t=0 da kelgan)?"
    options:
      - "60 ms da: oldindagi uchta job'ning slice'i tugagach"
      - "80 ms da: to'rttala slice yig'indisi"
      - "20 ms da: scheduler yangi job'larga ustunlik beradi"
      - "Birinchi job tugagandan keyin"
    answer: 0
    explain: "RR'da navbatdagi job oldindagilarning to'liq slice'ini kutadi: (n - 1) * q = 3 * 20 = 60 ms. Bu response time'ning yuqori chegarasi, shuning uchun interaktiv tizimda slice qisqa bo'ladi. Birinchi job tugashini kutish FIFO xatti-harakati, RR'da bunday emas."
  - q: "Context switch 1 ms, time slice 1 ms bo'lsa CPU vaqtining necha foizi foydali ishga ketadi, va slice 100 ms bo'lsa-chi?"
    options:
      - "100% va 100%: switch kernel ichida bo'lgani uchun narxi hisobga kirmaydi"
      - "90% va 99% atrofida: switch har slice'ning kichik qismini oladi, xolos"
      - "50% va 100%: uzun slice'da switch umuman sodir bo'lmaydi deb hisoblanadi"
      - "50% va 99% atrofida: foydali ulush slice / (slice + switch) bilan topiladi"
    answer: 3
    explain: "Har slice'dan keyin switch kerak: 1 / (1 + 1) = 50% va 100 / (100 + 1) = 99%. Shu sabab juda qisqa slice CPU'ni switch'ga sarflaydi, juda uzun slice esa response'ni buzadi. Darsdagi laboratoriyada quantum=1 da CPU'ning atigi 50.3% i ishga ketdi. Boshqa variantlar switch narxini e'tiborsiz qoldiradi yoki formulani noto'g'ri qo'llaydi (1 ms slice va 1 ms switch bilan 90% chiqmaydi)."
  - q: "MLFQ'da CPU-bound job yangi kelganda qaysi navbatga tushadi va nega?"
    options:
      - "Eng pastki navbatga: CPU-bound job uzun ishlashi oldindan ma'lum bo'ladi"
      - "Eng yuqori navbatga: qisqa deb olinadi, keyin pastga tushadi"
      - "O'rta navbatga: turi noma'lum, keyin yuqoriga yoki pastga suriladi"
      - "`nice` qiymatiga mos navbatga: scheduler job turini shundan biladi"
    answer: 1
    explain: "MLFQ burst'ni bilmaydi, shuning uchun har yangi job'ni qisqa deb hisoblaydi (eng yuqori navbat). Haqiqatan qisqa bo'lsa tez tugaydi, aks holda allotment'ni sarflab pastga tushadi. Shunday qilib scheduler job turini kuzatuvdan o'rganadi, SJF kabi oldindan bilishni talab qilmasdan."
  - q: "MLFQ'da priority boost bo'lmasa, interaktiv va uzun job'lar aralash tizimda qanday muammo chiqadi?"
    options:
      - "Interaktiv job'lar eng pastga tushib, uzun job'lardan keyin ishlaydi"
      - "Context switch keskin ko'payadi, chunki hamma job bitta navbatda aylanadi"
      - "Pastga tushgan uzun job qisqa job'lar oqimi ostida och qolishi mumkin"
      - "Muammo chiqmaydi: allotment tugagach job yuqoriga o'zi qaytadi"
    answer: 2
    explain: "Boost har S millisekundda hamma job'ni yuqori navbatga qaytaradi. U ikki muammoni hal qiladi: starvation va job turi o'zgarishi (hisoblash tugab, interaktiv fazaga o'tgan job past navbatda qolib ketmasin). Darsdagi laboratoriyada boost'siz 'long' job 125 ms ichida bor-yo'g'i 10 ms CPU oldi, boost bilan 30 ms."
  - q: "Dastur har safar quantum tugashiga sal qolganda (masalan 99% da) bitta kichik `read()` chaqirib CPU'ni qaytarib beradi. Qoida 4 faqat 'bitta uzluksiz slice'ni hisoblasa, nima bo'ladi?"
    options:
      - "Hech narsa: scheduler quantum'ga yaqin kelgan `read()` ni payqaydi"
      - "Dastur doim yuqori navbatda qolib, CPU'ning deyarli hammasini oladi"
      - "Dastur pastga tushadi, chunki `read()` kutishi slice'ga qo'shib hisoblanadi"
      - "Kernel dasturni to'xtatadi, chunki takroriy `read()` suiiste'mol sanaladi"
    answer: 1
    explain: "Allotment'ni job qancha marta CPU'ni bergan bo'lishidan qat'i nazar jami sarfi bo'yicha hisoblash kerak (OSTEP qoida 4). Aks holda gaming mumkin. Darsdagi laboratoriya modeli ham shunday: job I/O'dan qaytganda sarflangan vaqti nolga tushmaydi."
  - q: "`sched_rr_get_interval()` oddiy (SCHED_OTHER) jarayon uchun 0.0, SCHED_RR jarayon uchun 0.1 s qaytardi. Bundan nima kelib chiqadi?"
    options:
      - "Oddiy jarayonga slice berilmaydi, u boshqalarga siqib chiqarilmaydi"
      - "Oddiy jarayonlarning slice'i SCHED_RR'nikidan, ya'ni 0.1 s dan katta"
      - "SCHED_OTHER slice'i tick'dan qisqa, butun jiffy'ga kesilib 0 bo'lgan"
      - "Kernel bug'i: ikkala siyosatda ham interfeys 0.1 s qaytarishi shart edi"
    answer: 2
    explain: "sched(7) bo'yicha sched_rr_get_interval(2) SCHED_RR bo'lagini qaytaradi. Kernel manbasida SCHED_OTHER uchun `se->slice` jiffy'ga o'tkaziladi (butun songa kesiladi): bu mashinada slice 2.1 ms, tick esa 4 ms (`CONFIG_HZ=250`), shuning uchun natija 0.0. Real o'lchovda (darsda) SCHED_OTHER jarayonlar bir-birini 4 ms atrofida almashtirdi, ya'ni ularning bo'lagi bor. 0.0 'siqib chiqarilmaydi' degani emas."
task:
  title: "Round Robin'ni o'zingiz yozing"
  prompt: |
    `rrFinish(bursts, quantum)` funksiyasini yozing. `bursts` - hamma t=0 da kelgan job'larning CPU burst'lari (ms), `quantum` - time slice. Bitta CPU, context switch narxi 0. Funksiya har job'ning tugash vaqtini (kirish tartibida) massiv sifatida qaytaradi.

    Qoidalar:

    1. Navbat kirish tartibida boshlanadi. Navbat boshidagi job `min(quantum, qolgan vaqt)` ishlaydi.
    2. Agar job tugamagan bo'lsa, u navbat oxiriga qo'yiladi. Tugagan bo'lsa, tugash vaqti yoziladi.
    3. Natija `os.sched.run(..., "rr", { quantum })` natijasi bilan bir xil bo'lishi kerak. Testlar uni etalon sifatida ishlatadi, siz esa uni chaqirmaysiz.

    Starter har job'ni quantum'ga qaramay oxirigacha ishlatadi (FIFO'dek), shuning uchun quantum burst'dan kichik bo'lganda noto'g'ri.
  lang: ts
  starter: |
    // Hamma job t=0 da keladi, context switch narxi 0. Qaytadi: har job'ning tugash vaqti (kirish tartibida).
    function rrFinish(bursts: number[], quantum: number): number[] {
      const left = [...bursts];
      const finish = bursts.map(() => 0);
      const queue = bursts.map((_, i) => i);
      let now = 0;
      while (queue.length) {
        const i = queue.shift()!;
        // TODO: job bitta quantum'dan ortiq ishlamasligi kerak
        const run = left[i];
        now += run;
        left[i] -= run;
        if (left[i] > 0) queue.push(i);   // quantum tugadi: navbat oxiriga
        else finish[i] = now;
      }
      return finish;
    }

    console.log(rrFinish([30, 30, 30], 10));
    console.log(rrFinish([5, 50], 20));
  solution: |
    // Hamma job t=0 da keladi, context switch narxi 0. Qaytadi: har job'ning tugash vaqti (kirish tartibida).
    function rrFinish(bursts: number[], quantum: number): number[] {
      const left = [...bursts];
      const finish = bursts.map(() => 0);
      const queue = bursts.map((_, i) => i);
      let now = 0;
      while (queue.length) {
        const i = queue.shift()!;
        const run = Math.min(quantum, left[i]);
        now += run;
        left[i] -= run;
        if (left[i] > 0) queue.push(i);   // quantum tugadi: navbat oxiriga
        else finish[i] = now;
      }
      return finish;
    }

    console.log(rrFinish([30, 30, 30], 10));
    console.log(rrFinish([5, 50], 20));
  solutionNotes: |
    - Navbat massivi job indekslarini saqlaydi: `shift()` bilan boshidan olinadi, `push()` bilan oxiriga qaytariladi. Aynan shu "navbat oxiriga qaytarish" Round Robin'ning mohiyati.
    - Bir qadam `Math.min(quantum, left[i])`: oxirgi bo'lak quantum'dan qisqa bo'lishi mumkin, job o'sha zahoti tugaydi va CPU keyingisiga o'tadi.
    - Quantum hamma burst'dan katta bo'lsa natija FIFO bilan bir xil bo'ladi: bu RR'ning chegaraviy holati va testlardan birida tekshiriladi.
    - Tugash vaqti qatordagi `now` qiymatidan olinadi, ya'ni oldingi bo'laklar yig'indisidan: shuning uchun qisqa job uzun job'lar bilan aralashganda ham tez tugaydi, uzunlari esa oxirigacha cho'ziladi.
  checklist:
    - "Navbat oxiriga qaytarish faqat job tugamagan bo'lsa qilinadi"
    - "Bitta qadam `Math.min(quantum, left[i])` bilan cheklangan"
    - "Tugash vaqti job tugagan paytdagi umumiy `now`"
    - "Natija kirish tartibida (indeks bo'yicha) qaytariladi"
---

## Muammo

Serverda `node` jarayoni katta JSON faylni parse qilmoqda: bir necha soniya to'xtamay CPU'da. Shu paytda `ssh` seansida `top` ni ochasiz, har tugma bosilishiga javob soniyalab kechikadi. Boshqa safar CI runner bitta yadroda ikkita build'ni ishga tushiradi, ikkalasi ham sekinlashadi, lekin biri ikkinchisidan oldin tugamaydi: ular "bir vaqtda" ishlayotgandek.

Birinchi holatda scheduler uzun jarayonni tez-tez to'xtatib, interaktiv jarayonga navbat berishi kerak (aks holda 27-darsdagi convoy). Ikkinchi holatda esa u har jarayonga qisqa bo'lak berib, ularni almashtirib turadi. Qo'shimcha savol: bo'lak qanchalik uzun bo'lsin? 1 ms'mi, 10 ms'mi, 100 ms'mi? Uchinchisi chuqurroq: scheduler qaysi jarayon interaktiv, qaysi biri hisoblash ekanini qayerdan biladi? Bu dars shu uchta savolga javob beradi: Round Robin, time slice va MLFQ.

## Asosiy g'oya

### Round Robin

FIFO va SJF jarayonni boshlagach tugatadi (non-preemptive) yoki faqat yangi job kelganda to'xtatadi (STCF). **Round Robin** (RR) boshqacha: har job'ga **time slice** (quantum) beriladi. U shuncha ishlab bo'lgach, tugamagan bo'lsa ham, navbat oxiriga o'tadi va CPU keyingi job'ga beriladi. Slice tugashini timer interrupt ta'minlaydi (33-dars): har tick'da kernel ishlayotgan jarayonning vaqti tugaganini tekshiradi.

RR'ning asosiy foydasi: o'rtacha **response time** past va bashorat qilinadigan. Navbatda n ta job bo'lsa, oxirgisi ham kutadigan vaqt (n - 1) * q dan oshmaydi. Burst'ni bilish shart emas, qisqa job tez tugaydi, uzun job esa to'xtamay ketmaydi. Narxi: **turnaround** yomonlashadi. Teng uzunlikdagi job'larda RR hammasini deyarli oxirgi daqiqada tugatadi (laboratoriyada ko'rasiz), FIFO esa birinchisini tez tugatadi. RR response uchun yaxshi, turnaround uchun yomon: 27-darsdagi ziddiyatning aniq ko'rinishi.

### Time slice qancha bo'lishi kerak

Slice uzunligi uchta narsani belgilaydi:

- **Response time:** slice qanchalik qisqa bo'lsa, navbatdagi job shunchalik tez CPU oladi.
- **Switch narxi:** har slice'dan keyin context switch bo'ladi: registrlar saqlanadi, address space almashadi, CPU cache va TLB qisman sovib qoladi. Switch narxi s va slice q bo'lsa, foydali ulush q / (q + s). q = s bo'lsa CPU'ning yarmi yo'qoladi.
- **Cache va throughput:** uzun slice'da job o'z ma'lumotlarini cache'da issiq ushlaydi, qisqa slice'da har safar qayta yuklaydi.

Shuning uchun slice response'ga yetarlicha qisqa, switch narxini amortizatsiya qilishga yetarlicha uzun bo'lishi kerak. Switch narxi mikrosekundlar tartibida, slice esa millisekundlar: odatda switch'ning o'zi emas, cache sovishi asosiy narx.

### MLFQ: job'ni kuzatib o'rganish

RR hamma job'ga bir xil munosabat bildiradi. MLFQ (multi-level feedback queue) esa ikkita maqsadni birlashtiradi: qisqa va interaktiv job'larga tez response (SJF kabi) va uzun job'larga adolatli taqsimot (RR kabi), burst'ni oldindan bilmasdan. OSTEP'dagi qoidalar:

1. Priority'si yuqori job oldin ishlaydi.
2. Priority'lari teng job'lar RR bilan almashadi.
3. Yangi job eng yuqori navbatdan boshlanadi.
4. Job navbat uchun ajratilgan vaqt limiti (allotment) ni tugatsa, bir daraja pastga tushadi. Hisob jami sarf bo'yicha: job necha marta CPU'ni bergani muhim emas.
5. Har S millisekundda hamma job eng yuqori navbatga qaytariladi (**priority boost**).

G'oya shunday: job qisqa yoki tez-tez I/O'ga ketsa, allotment tugamaydi va u yuqorida qoladi: interaktiv deb baholanadi. Uzun CPU-bound job allotment'ni tez sarflab pastga tushadi va u yerda katta slice bilan ishlaydi. Scheduler job turini ish paytidagi xulq-atvoridan o'rganadi.

## Chuqurroq: RR matematikasi, gaming va Linux'da qayerda

### Slice uzunligi aslida qanday ijro etiladi

Slice tugashi timer tick'ida tekshiriladi (ishlayotgan task'ning hisobi tick'da yangilanadi), shuning uchun real bo'lak tick uzunligiga yaxlitlanadi. Bu mashinada `CONFIG_HZ=250`, ya'ni tick 4 ms (`/proc/config.gz`). Quyidagi o'lchovda oddiy jarayonlarning ketma-ket ishlash vaqti 4 ms atrofida chiqdi, kernel esa `se.slice` ni 2.1 ms ko'rsatadi (31-dars): ya'ni slice tugagani keyingi tick'da payqaladi.

### MLFQ nozikliklari

**Gaming.** Agar allotment faqat bitta uzluksiz slice bo'yicha hisoblansa, dastur slice tugashiga sal qolganda `read()` kabi arzon I/O qilib CPU'ni qaytarib berib, hamisha yuqori navbatda qolishi va CPU'ning ko'p qismini olishi mumkin. Shuning uchun 4-qoida jami sarfni hisoblaydi.

**Job turi o'zgarishi.** Hisoblashdan so'ng interaktiv fazaga o'tgan job pastda qolib ketadi. 5-qoida (boost) shuni va starvation'ni davolaydi: S oraliqda hamma yuqoriga qaytadi va xulqi qaytadan baholanadi.

**Parametrlar.** Navbatlar soni, har navbat slice'i, allotment, boost davri S: bularni tanlashning universal formulasi yo'q, ular ish yukida sinab ko'rilib topiladi. Odatda yuqori navbatlarda slice qisqa (10 ms atrofida), pastda uzun bo'ladi.

### Linux'da RR va MLFQ

Haqiqiy Linux'ning asosiy scheduler'i (SCHED_OTHER) na RR, na MLFQ. Lekin ikkala g'oya uning atrofida bor:

- **SCHED_RR** real-time klassda: `sched(7)` bo'yicha u SCHED_FIFO'ning aynan o'zi, faqat har thread uchun maksimal quantum qo'shilgan. Slice tugasa thread o'z priority ro'yxatining oxiriga o'tadi. Default quantum `/proc/sys/kernel/sched_rr_timeslice_ms` da (bu mashinada 100) va `sched_rr_get_interval(2)` bilan o'qiladi.
- **O(1) scheduler** (2.6 seriyasining boshidan 2.6.22 gacha; man sahifaga ko'ra 2.6.23 da CFS uni almashtirgan) MLFQ'ga o'xshash priority navbatlari va interaktivlik evristikalariga asoslangan edi. Hozirgi scheduler'lar (30-31-darslar) qisqa burst'li job'ga ustunlikni "kam CPU olgan job'ga navbat" qoidasi bilan beradi. OSTEP MLFQ'ning BSD hosilalari, Solaris va Windows NT avlodlarida ishlatilganini aytadi.

## Misol: slice, MLFQ va real SCHED_RR

### Slice uzunligining narxi

Uchta 30 ms'lik job, hammasi t=0 da. Birinchi blok `quantum: 10` da Gantt'ni, keyin turli quantum'larda metrikalarni beradi. Context switch narxi modelda 1 ms:

```os run
const jobs = [30, 30, 30].map((b, i) => ({ name: "J" + (i + 1), arrival: 0, burst: b }));
os.sched.run(jobs, "rr", { quantum: 10 }).gantt({ scale: 5 });
const rows: any[] = [];
for (const q of [1, 5, 10, 30]) {
  const r = os.sched.run(jobs, "rr", { quantum: q, switchCost: 1 });
  rows.push({ quantum: q, response: r.avg("response"), turnaround: r.avg("turnaround"), tugash: r.end, "CPU ishi": r.utilization()[0] });
}
os.table(rows);
```

```text
J1 |##....##....##
J2 |..##....##....##
J3 |....##....##....##
   +------------------
    0               90  ms (1 belgi = 5 ms)
 quantum | response | turnaround | tugash | CPU ishi
---------+----------+------------+--------+----------
 1       | 2        | 177        | 179    | 0.503
 5       | 6        | 101        | 107    | 0.841
 10      | 11       | 87         | 98     | 0.918
 30      | 31       | 61         | 92     | 0.978
```

Gantt'da job'lar 10 ms'lik bo'laklarda navbatlashadi. Jadval ziddiyatni ko'rsatadi. `quantum` 30 bo'lganda (FIFO bilan bir xil) o'rtacha turnaround 61 ms eng yaxshi, lekin response 31 ms. `quantum` 1 da response 2 ms'ga tushdi, lekin turnaround 177 ms va CPU'ning faqat 50.3% i foydali ishga ketdi: qolgani switch'larga. Oraliq qiymatlar (5-10 ms) uchun response 6-11 ms, turnaround 87-101 ms. Qaysi biri yaxshi: bu ish yukiga bog'liq. (Real Linux'da switch narxi 1 ms emas, mikrosekundlar tartibida: 33-dars, model faqat nisbatni ko'rsatadi.)

### MLFQ: web va batch

`batch` 120 ms CPU, `web` t=30 da keladi va qisqa CPU burst'lar bilan I/O'ga ketib-qaytadi. MLFQ uch daraja, allotment 20, 30 va 60 ms. Modelda har darajadagi slice shu darajaning qolgan allotment'iga teng, ya'ni OSTEP'dagi alohida quantum va allotment farqi yo'q:

```os run
const jobs = [
  { name: "batch", arrival: 0, burst: 120 },
  { name: "web", arrival: 30, bursts: [5, 20, 5, 20, 5] },
];
const mlfq = { levels: 3, allotment: [20, 30, 60] };
const m = os.sched.run(jobs, "mlfq", { mlfq });
m.gantt({ scale: 5 });
m.table(["name", "arrival", "start", "finish", "response", "involuntary"]);
const r = os.sched.run(jobs, "rr", { quantum: 20 });
console.log("RR(20)   web response:", r.tasks[1].response, " web finish:", r.tasks[1].finish);
console.log("MLFQ     web response:", m.tasks[1].response, " web finish:", m.tasks[1].finish);
```

```text
batch |######.####.####.##########
web   |      #~~~~#~~~~#
      +---------------------------
       0                       135  ms (1 belgi = 5 ms)
 name  | arrival | start | finish | response | involuntary
-------+---------+-------+--------+----------+-------------
 batch | 0       | 0     | 135    | 0        | 3
 web   | 30      | 30    | 85     | 0        | 0
RR(20)   web response: 10  web finish: 95
MLFQ     web response: 0  web finish: 85
```

`batch` birinchi 20 ms'dan keyin allotment'ni tugatib pastga tushdi. `web` t=30 da kelganida eng yuqori navbatda va darhol batch'ni siqib chiqardi (response 0). Uning har burst'i 5 ms, I/O (`~`) da CPU batch'ga qaytadi. Jami `web` 85 ms da tugaydi, RR(20) da esa uning birinchi ishga tushishi 10 ms kechikdi va 95 ms da tugadi. MLFQ web'ni "interaktiv" deb o'zi aniqladi: hech kim unga buni aytmadi.

### Boost bo'lmasa

Uzun job va 10 ms'lik qisqa job'lar oqimi har 10 ms da keladi (yuqori navbat doimo band). Boost'siz uzun job pastga tushib qoladi:

```os run
const jobs = [
  { name: "long", arrival: 0, burst: 300 },
  ...Array.from({ length: 12 }, (_, i) => ({ name: "s" + String(i).padStart(2, "0"), arrival: 5 + i * 10, burst: 10 })),
];
for (const boost of [Infinity, 50]) {
  const r = os.sched.run(jobs, "mlfq", { mlfq: { levels: 3, allotment: [10, 20, 40], boost }, until: 125 });
  const L = r.tasks.find((t) => t.name === "long")!;
  console.log("boost =", boost, "| t=125 gacha long CPU oldi:", L.cpu, "ms, involuntary:", L.involuntary);
  if (boost === Infinity) r.gantt({ scale: 5, to: 125 });
}
```

```text
boost = Infinity | t=125 gacha long CPU oldi: 10 ms, involuntary: 1
long |##.......................
s00  | .##
s01  |   .##
s02  |     .##
s03  |       .##
s04  |         .##
s05  |           .##
s06  |             .##
s07  |               .##
s08  |                 .##
s09  |                   .##
s10  |                     .##
s11  |                       .#
     +-------------------------
      0                     125  ms (1 belgi = 5 ms)
boost = 50 | t=125 gacha long CPU oldi: 30 ms, involuntary: 3
```

Boost'siz `long` birinchi 10 ms'dan keyin 125 ms gacha CPU olmadi: starvation. Boost 50 ms bilan u har davrda yuqoriga qaytib, 30 ms CPU oldi. Narxi: qisqa job'lar boost paytida uzun job bilan CPU bo'lishadi va biroz kechikadi. S qanchalik kichik bo'lsa, uzun job'ga adolat shuncha ko'p, interaktivlikka zarar ham shuncha ko'p.

### Real Linux: SCHED_RR 100 ms

Ikkita jarayonni bitta yadroga qo'yib (`taskset -c 3`), ularni `SCHED_RR` priority 10 da bir vaqtda ishga tushirdik. Har jarayon o'zining `time.monotonic()` soatida 5 ms dan katta "teshik" (CPU olib qo'yilgan payt) ni yozadi:

```bash
cat /proc/sys/kernel/sched_rr_timeslice_ms
chrt -r 10 python3 -c "import os; print(os.sched_rr_get_interval(0))"
python3 -c "import os; print(os.sched_rr_get_interval(0))"
```

```text
100
0.1
0.0
```

```bash
cat > gaps.py <<'PY'
import sys, time
name, secs, start = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
time.sleep(max(0, start - time.time()))
t0 = last = time.monotonic(); gaps = []
while last - t0 < secs:
    now = time.monotonic()
    if now - last > 0.005: gaps.append((round((last - t0) * 1000), round((now - last) * 1000)))
    last = now
print(name, "uzilishlar (t ms, davomiyligi ms):", gaps, flush=True)
PY
S=$(python3 -c 'import time;print(time.time()+0.5)')
for n in P Q; do ( taskset -c 3 chrt -r 10 python3 gaps.py $n 0.7 $S & ); done; sleep 2
```

```text
P uzilishlar (t ms, davomiyligi ms): [(92, 100), (292, 100), (492, 100)]
Q uzilishlar (t ms, davomiyligi ms): [(90, 92), (282, 100), (482, 100), (682, 100)]
```

P 92 ms ishlab CPU'dan ayrildi, 100 ms kutdi (aynan shu vaqtda Q ishlagan), keyin yana ishladi: RR slice 100 ms. Aynan shu ikki jarayonni `chrt` siz (oddiy SCHED_OTHER) ishga tushirdik. `gaps.py` ning bir varianti teshik chegarasini 0.5 ms ga tushirib, ularning soni, o'rtacha davomiyligi va teshiklar orasidagi ketma-ket ishlash vaqtini hisoblaydi (`statistics.mean`):

```text
P: uzilishlar=126 o'rtacha uzilish=4.01 ms, o'rtacha ketma-ket ishlash=3.92 ms
Q: uzilishlar=125 o'rtacha uzilish=4.02 ms, o'rtacha ketma-ket ishlash=3.98 ms
```

Oddiy jarayonlar bir-birini 4 ms atrofida almashtirdi: 25 marta kichik bo'lak, response 25 marta yaxshi. RT sinfda RR 100 ms, chunki real-time job'lar uchun uzluksiz ishlash muhim, oddiy sinf esa adolat va response uchun. Oddiy jarayon o'z majburiy almashtirishlari soni `/proc/<pid>/sched` dagi `nr_involuntary_switches` da ko'rinadi (27-dars).

### Mashq: Round Robin

Starter har job'ni quantum'ga qaramay oxirigacha ishlatadi:

```os run
// Hamma job t=0 da keladi, context switch narxi 0. Qaytadi: har job'ning tugash vaqti (kirish tartibida).
function rrFinish(bursts: number[], quantum: number): number[] {
  const left = [...bursts];
  const finish = bursts.map(() => 0);
  const queue = bursts.map((_, i) => i);
  let now = 0;
  while (queue.length) {
    const i = queue.shift()!;
    // TODO: job bitta quantum'dan ortiq ishlamasligi kerak
    const run = left[i];
    now += run;
    left[i] -= run;
    if (left[i] > 0) queue.push(i);   // quantum tugadi: navbat oxiriga
    else finish[i] = now;
  }
  return finish;
}

console.log(rrFinish([30, 30, 30], 10));
console.log(rrFinish([5, 50], 20));
```

```os test
const ref = (bursts: number[], q: number) =>
  os.sched.run(bursts.map((b, i) => ({ name: "j" + i, arrival: 0, burst: b })), "rr", { quantum: q }).tasks.map((t) => t.finish);
const same = (a: number[], b: (number | undefined)[]) => a.length === b.length && a.every((x, i) => x === b[i]);
check("30,30,30 va quantum 10", () => same(rrFinish([30, 30, 30], 10), ref([30, 30, 30], 10)));
check("turli burst'lar va quantum 8", () => same(rrFinish([5, 50, 12, 7], 8), ref([5, 50, 12, 7], 8)));
check("quantum 1 da navbat aylanadi", () => same(rrFinish([3, 2, 4], 1), ref([3, 2, 4], 1)));
check("quantum katta bo'lsa FIFO bilan bir xil", () => same(rrFinish([10, 20, 5], 100), [10, 30, 35]));
check("bitta job", () => same(rrFinish([17], 5), [17]));
```

## Qachon qo'llamaslik kerak

- **Teng uzunlikdagi job'larda RR turnaround'ni buzadi.** Hammasi oxirida tugaydi (30/30/30 da 90 ms ga yaqin), FIFO'da esa 30, 60, 90. Batch ish yuki uchun (qaysi biri tezroq tugashi muhim emas, yig'indi vaqt muhim) RR ortiqcha switch qo'shadi.
- **Juda qisqa quantum.** 1 ms quantum va 1 ms switch bilan CPU'ning yarmi yo'qoladi. Real tizimda switch arzon, lekin cache sovishi uni qimmatlashtiradi.
- **SCHED_RR'ni oddiy servislar uchun ishlatmang.** 100 ms bo'lak oddiy jarayonlar uchun juda uzun, real-time class esa oddiylardan oldin turadi. Bloklanmaydigan RR job oddiy jarayonlarni `sched_rt_runtime_us` chegarasigacha (950000 us davrda) ocharchilikka uchratadi (29-dars).
- **MLFQ parametrlari sinab ko'rilgan bo'lishi kerak.** Noto'g'ri boost davri yoki allotment interaktiv job'ni pastga tushiradi yoki uzun job'ni och qoldiradi. MLFQ'ning yutug'i (job turini o'rganish) uning o'zi tuzgan evristikaga bog'liq va aldanishi mumkin.
- **Modelni Linux deb o'ylamang.** `os.sched` dagi MLFQ OSTEP modeli. Linux SCHED_OTHER'da MLFQ yo'q, real RR esa faqat real-time sinfda.

## Production'da

- **Siyosat va priority:** `chrt -p <pid>` jarayonning siyosati (SCHED_OTHER, SCHED_RR, ...) va priority'sini beradi. Servis kutilmaganda SCHED_RR/FIFO'da bo'lsa, bu muammoning birinchi belgisi.
- **RR bo'lagi:** `cat /proc/sys/kernel/sched_rr_timeslice_ms`. O'zgartirish faqat real-time ish yuki bor bo'lsa mantiqli.
- **Majburiy almashtirishlar:** `pidstat -w -p <pid> 1` da `nvcswch/s`. Qiymat baland, `cswch/s` past bo'lsa jarayon CPU'ni bo'lishayotgan raqobatchilar tufayli tez-tez siqib chiqarilmoqda.
- **Interaktivlik muammosi:** interaktiv jarayon kechikib, boshqa jarayon CPU-bound ishlayotgan bo'lsa, `nice`/cgroup bilan ularni ajratish (29, 35-darslar). Linux'da MLFQ'ni qo'lda sozlab bo'lmaydi: u yo'q.
- **RT throttling:** `dmesg` da "RT throttling" xabari yoki bloklanmaydigan RR/FIFO jarayon bor-yo'qligini `ps -eo pid,cls,rtprio,comm | awk '$2=="RR"||$2=="FF"'` bilan tekshiring.

## Xulosa

- Round Robin job'larga navbatma-navbat qisqa time slice beradi: response time past (eng ko'pi (n - 1) * q), lekin o'rtacha turnaround yomonlashadi.
- Slice uzunligi almashinuv: qisqa slice response'ni yaxshilaydi va switch'ga ketadigan ulushni oshiradi (foydali ulush q / (q + s)), uzun slice esa FIFO'ga yaqinlashadi.
- MLFQ burst'ni oldindan bilmay, job'ning xulq-atvoridan o'rganadi: yangi job yuqorida boshlaydi, allotment tugatgan pastga tushadi, boost starvation va faza o'zgarishini davolaydi, jami sarfni hisoblash gaming'ni to'xtatadi.
- Linux'da RR faqat real-time sinfda (`SCHED_RR`, default 100 ms), oddiy jarayonlar uchun esa 4 ms atrofidagi adolatli bo'laklar (30-31-darslar). MLFQ g'oyasi tarixiy O(1) scheduler va boshqa OS'larda bor.
- Tekshiring: `chrt -p`, `sched_rr_timeslice_ms`, `pidstat -w`.
