---
n: 104
slug: timer-cron
title: "Timer va cron"
summary: "Davriy ishlarni qanday ishonchli ishga tushirish: systemd timer (OnCalendar va monotonic OnBootSec/OnUnitActiveSec), Persistent, RandomizedDelaySec, AccuracySec va cron (POSIX crontab) bilan farqlari. Kun-oy va hafta-kuni qoidasi cron'da YOKI, systemd'da VA. Bu mashinada systemd-analyze calendar, timespan va verify bilan haqiqiy chiqishlar olinadi (systemctl ishlamaydi, shuning uchun u buyruqlar chiqishsiz keltiriladi). Laboratoriyada cron ifodasi parse qilinadi, ustma-ust ishga tushish va Persistent modeli hisoblanadi."
duration: 55
sources:
  - id: man-systemd-timer
    note: "OnCalendar=, On*Sec= (monotonic), Persistent=, AccuracySec= (default 1min), RandomizedDelaySec= (default 0), FixedRandomDelay=, Unit=, ishlab turgan unit qayta ishga tushirilmasligi"
  - id: man-systemd-run
    note: "--on-calendar=, --on-active=, --on-boot=, --timer-property=: vaqtinchalik (transient) timer yaratish"
  - id: man-systemd-service
    note: "Type=oneshot: jarayon tugagach servis 'dead' bo'ladi, timer uni qayta ishga tushira oladi"
quiz:
  - q: "Kechasi 02:30 da ishlaydigan `OnCalendar=*-*-* 02:30:00` timer'li server 01:00 da o'chib, 09:00 da yoqildi. Hisobot ishlamadi. Nima yetishmaydi?"
    options:
      - "`AccuracySec=1us`"
      - "`Persistent=true`: u to'xtab turgan paytda o'tkazib yuborilgan ishga tushishni timer faollashganda darhol bajaradi"
      - "`RandomizedDelaySec=0`"
      - "`OnBootSec=1min`, chunki `OnCalendar` reboot'dan keyin ishlamaydi"
    answer: 1
    explain: "man systemd.timer: `Persistent=true` bo'lsa, servis oxirgi ishga tushgan vaqt diskda saqlanadi va timer faollashganda, u to'xtab turgan paytda kamida bir marta ishga tushishi kerak bo'lgan bo'lsa, servis darhol ishga tushiriladi. Default false. Bu faqat `OnCalendar=` timer'lariga ta'sir qiladi. `AccuracySec` va `RandomizedDelaySec` vaqtni sal siljitadi, o'tkazib yuborilganni qaytarmaydi."
  - q: "Cron satri `0 0 13 * 5` qachon ishlaydi?"
    options:
      - "Faqat 13-sana juma kuniga to'g'ri kelganda"
      - "Faqat har oyning 13-sanasida, hafta-kuni hisobga olinmaydi"
      - "Faqat juma kunlari"
      - "Har oyning 13-sanasida VA har juma kuni (ikki shartdan biri bajarilsa yetarli)"
    answer: 3
    explain: "POSIX crontab: kun-oy va hafta-kuni ikkalasi ham `*` emas bo'lsa, ulardan HAR QAYSI biriga mos kun tanlanadi (YOKI). systemd'da esa `Fri *-*-13` kun-oy va hafta-kuni shartlarini VA bilan birlashtiradi: faqat juma kuniga to'g'ri kelgan 13-sana. Shu mashinada `systemd-analyze calendar` 2026-12-01 dan keyingi birinchi mosligi 2027-08-13 deb chiqdi."
  - q: "Timer har 5 daqiqada elapse bo'ladi, lekin xizmat 12 daqiqa ishlaydi. Oldingi ishga tushish hali tugamagan bo'lsa nima bo'ladi (man systemd.timer)?"
    options:
      - "Ishlab turgan unit qayta ishga tushirilmaydi, u shunchaki ishlashda davom etadi: ustma-ust nusxa yaratilmaydi"
      - "systemd eski jarayonni SIGKILL bilan to'xtatib, yangisini ishga tushiradi"
      - "Har elapse uchun servisning yangi nusxasi parallel ishga tushadi"
      - "Timer o'chiriladi va unit `failed` holatiga o'tadi"
    answer: 0
    explain: "man systemd.timer: unit timer elapse bo'lganda allaqachon faol bo'lsa, u qayta ishga tushirilmaydi va shunchaki ishlashda qoladi; yangi nusxa ochish tushunchasi yo'q. Cron esa har safar yangi jarayon ochadi va uzoq ish ustma-ust tushadi (Node.js `setInterval` ham xuddi shunday: shu mashinadagi tajribada 10 ta ishga tushish orasida bir vaqtda 3 ta ish ishlagan)."
  - q: "'Boot'dan 5 daqiqa keyin birinchi marta, so'ng har 1 soatda' ishlaydigan monotonic timer qaysi?"
    options:
      - "`OnCalendar=hourly` va `OnBootSec=5min`, `Persistent=true`"
      - "`OnActiveSec=5min` va `OnUnitInactiveSec=1h` boot vaqti bilan bog'liq"
      - "`OnBootSec=5min` va `OnUnitActiveSec=1h`"
      - "`OnStartupSec=1h` yolg'iz o'zi"
    answer: 2
    explain: "man systemd.timer: `OnBootSec=` mashina yoqilgandan, `OnUnitActiveSec=` timer ishga tushiradigan unit oxirgi marta faollashgandan boshlab hisoblaydi; ikkalasini birlashtirib muntazam interval olinadi. `OnActiveSec=` timer'ning o'zi faollashgan paytdan hisoblanadi, boot'dan emas. `OnCalendar` esa devor soatiga bog'liq, monotonic emas."
  - q: "`systemd-analyze verify report.timer` xatosiz tugadi (chiqish kodi 0), lekin `Unit=` da ko'rsatilgan servis fayli umuman yo'q. Bu nimani anglatadi?"
    options:
      - "Servis avtomatik yaratiladi"
      - "Hammasi to'g'ri: verify yo'q unit'ni albatta xato deb belgilaydi"
      - "Timer ishga tushganda xato bo'ladi, shuning uchun `Unit=` ni ko'rsatmaslik kerak"
      - "verify bu holatni tutmaydi (shu mashinada o'lchandi): timer'ning nishon unit'i borligini alohida tekshirish kerak, masalan `systemctl list-timers` ustunlari va birinchi ishga tushishdan keyingi holat"
    answer: 3
    explain: "Shu mashinada `Unit=l104-missing.service` ko'rsatilgan timer'da `systemd-analyze verify` jim tugadi va chiqish kodi 0 bo'ldi, imlo xatosi yoki noto'g'ri `OnCalendar` bo'lgan timer'da esa 'Refusing' bilan kod 1. Ya'ni verify sintaksisni tekshiradi, nishon servisning mavjudligini emas. Servis fayli unit-path'da ekanini alohida tekshiring."
  - q: "`AccuracySec` default qiymati 1min. Bu amalda nimani bildiradi?"
    options:
      - "Timer aynan belgilangan soniyada ishlaydi, 1min faqat log uchun"
      - "Timer belgilangan vaqtdan keyin 1 daqiqagacha oynada, host uchun tasodifiy lekin barqaror joyda elapse bo'lishi mumkin; aniqroq kerak bo'lsa `AccuracySec=1us`"
      - "Timer har daqiqada tekshiriladi va xizmat har daqiqada ishga tushadi"
      - "Timer 1 daqiqadan oldin ishga tushishi mumkin"
    answer: 1
    explain: "man systemd.timer: timer belgilangan vaqtdan boshlanib AccuracySec= dan keyin tugaydigan oynada elapse bo'ladi, oyna ichidagi o'rin host uchun tasodifiy, lekin barqaror va barcha lokal timer'lar o'rtasida sinxronlangan: CPU'ni ortiqcha uyg'otmaslik uchun. Eng yuqori aniqlik uchun 1us. Oldin ishga tushmaydi, oynada kechikadi."
  - q: "Uchta replikada ishlayotgan Node.js servisida `node-cron` bilan har tun 02:30 hisobot yig'iladi. Eng to'g'ri muammo tahlili qaysi?"
    options:
      - "Har replika o'z jarayonida timer ishlatadi: uch marta bajariladi, jarayon 02:30 da qayta ishga tushayotgan bo'lsa o'tkazib yuboriladi va hech kim yo'qotilganini bilmaydi. Davriy ishni jarayondan tashqariga (timer yoki orkestrator CronJob) chiqarish va bitta ijrochi/lock kafolatlash kerak"
      - "Cron ifodasi noto'g'ri, hamma replika bir xil vaqtda emas ishga tushadi"
      - "Faqat `setInterval` ishlatish kifoya"
      - "journald uch marta yozilgan logni bitta qilib birlashtiradi"
    answer: 0
    explain: "Jarayon ichidagi rejalashtiruvchi jarayon bilan birga yashaydi: replikalar soni kabi ko'p nusxa, restart paytida o'tkazib yuborilgan ish (Persistent kabi mexanizm yo'q) va ko'rinmaslik. Timer unit alohida rejalashtiruvchi, `Type=oneshot` servis esa bitta nusxa; bir nechta host bo'lsa, hostlar orasida ham bitta ijrochi (lock yoki orkestrator) kerak."
task:
  title: "cron ifodasi tekshirgichi"
  prompt: |
    `cronMatches(expr, d)` funksiyasini to'ldiring. U 5 maydonli cron ifodasi (`minut soat kun-oy oy hafta-kuni`, hafta-kuni 0 = yakshanba) berilgan `Date` (UTC) ga mos kelish-kelmasligini aytadi.

    Qoidalar:

    1. Maydon `*`, son, ro'yxat (`1,3,5`), diapazon (`9-17`) yoki qadam (`*/15`, `10-40/10`) bo'lishi mumkin.
    2. Minut, soat va oy maydonlari hammasi mos kelishi shart (VA).
    3. Kun-oy va hafta-kuni: ikkalasi ham `*` emas bo'lsa, ulardan biri mos kelsa yetarli (POSIX crontab, YOKI). Bittasi `*` bo'lsa, cheklanganining o'zi hal qiladi.

    Starter faqat `*` va bitta sonni tushunadi, kun-oy va hafta-kunini esa VA bilan tekshiradi.
  lang: ts
  starter: |
    // 5 maydonli cron ifodasi: minut soat kun-oy oy hafta-kuni (0 = yakshanba).
    // Vaqt UTC bo'yicha olinadi.
    function field(f: string, v: number): boolean {
      return f === "*" || Number(f) === v;
    }

    function cronMatches(expr: string, d: Date): boolean {
      const [mi, h, dom, mon, dow] = expr.trim().split(/\s+/);
      // TODO: ro'yxat (1,3), diapazon (9-17), qadam (*/15) va kun-oy/hafta-kuni YOKI qoidasi
      return field(mi, d.getUTCMinutes()) && field(h, d.getUTCHours()) && field(dom, d.getUTCDate())
        && field(mon, d.getUTCMonth() + 1) && field(dow, d.getUTCDay());
    }

    const at = (s: string) => new Date(s + "Z");
    console.log(cronMatches("30 2 * * *", at("2026-12-15T02:30:00")));
    console.log(cronMatches("0 0 1 * *", at("2026-12-02T00:00:00")));
  solution: |
    // 5 maydonli cron ifodasi: minut soat kun-oy oy hafta-kuni (0 = yakshanba).
    // Vaqt UTC bo'yicha olinadi.
    type Spec = { star: boolean; test: (v: number) => boolean };

    function parseField(f: string): Spec {
      if (f === "*") return { star: true, test: () => true };
      const parts = f.split(",").map((p) => {
        const [range, stepStr] = p.split("/");
        const step = stepStr === undefined ? 1 : Number(stepStr);
        let lo: number, hi: number;
        if (range === "*") { lo = 0; hi = 59; }
        else if (range.includes("-")) { [lo, hi] = range.split("-").map(Number); }
        else { lo = Number(range); hi = stepStr === undefined ? lo : 59; }
        return (v: number) => v >= lo && v <= hi && (v - lo) % step === 0;
      });
      return { star: false, test: (v) => parts.some((t) => t(v)) };
    }

    function cronMatches(expr: string, d: Date): boolean {
      const [mi, h, dom, mon, dow] = expr.trim().split(/\s+/).map(parseField);
      if (!mi.test(d.getUTCMinutes()) || !h.test(d.getUTCHours()) || !mon.test(d.getUTCMonth() + 1)) return false;
      const domOk = dom.test(d.getUTCDate());
      const dowOk = dow.test(d.getUTCDay());
      // POSIX: ikkalasi ham '*' emas bo'lsa YOKI, aks holda cheklangani hal qiladi
      if (!dom.star && !dow.star) return domOk || dowOk;
      return domOk && dowOk;
    }

    const at = (s: string) => new Date(s + "Z");
    console.log(cronMatches("30 2 * * *", at("2026-12-15T02:30:00")));
    console.log(cronMatches("0 0 1 * *", at("2026-12-02T00:00:00")));
  solutionNotes: |
    - Maydonni avval `{ star, test }` ga aylantiring: `star` aynan `*` ekanini saqlaydi, chunki POSIX qoidasi shunga qarab tanlaydi.
    - Ro'yxat vergul bo'yicha bo'linadi, har element diapazon yoki qadam bo'lishi mumkin: `(v - lo) % step === 0`.
    - Kun-oy va hafta-kuni ikkalasi ham cheklangan bo'lsa `||`, aks holda `&&`. systemd `OnCalendar` da esa doim VA.
    - Soddalashtirish: `*/n` hamisha 0 dan boshlanadi. Kun-oy va oy maydonlarida cron odatda 1 dan sanaydi, bu yerda minut/soat qadamlari tekshiriladi.
  checklist:
    - "Ro'yxat, diapazon va qadam maydonlari ishlaydi"
    - "Minut, soat va oy VA bilan tekshiriladi"
    - "Kun-oy va hafta-kuni ikkalasi cheklangan bo'lsa YOKI"
    - "Bittasi `*` bo'lsa faqat cheklanganining o'zi hal qiladi"
---

## Muammo

Hisobot servisini Node.js ichida `node-cron` bilan yozgansiz: har tun 02:30 da jarayon ichidagi rejalashtiruvchi ishni ishga tushiradi. Bir hafta ishladi, so'ng kamchiliklar chiqa boshladi. Servis uchta replikaga ko'chirilgach, hisobot uch marta yig'ila boshladi va mijozlarga uch nusxa xat ketdi. Bir kuni jarayon aynan 02:29 da deploy sababli qayta ishga tushdi va o'sha kecha hisobot umuman chiqmadi: hech kim sezmadi. Boshqa safar hisobot odatdagidan uzoq davom etdi, keyingi ishga tushish eskisi tugamasdan boshlandi va ikkalasi bir jadvalni yangilab bir-birini sekinlashtirdi.

Odatiy yechim: ishni jarayondan chiqarib tizim rejalashtiruvchisiga berish. Klassik yo'l cron, zamonaviy Linux'da esa systemd timer. Lekin ularning qoidalari bir xil emas. "Har oyning 13-sanasi juma kuniga to'g'ri kelsa" ni cron boshqacha, systemd boshqacha tushunadi. "Server o'chiq edi" holatida bittasi o'tkazib yuborilgan ishni qaytaradi, boshqasi yo'q. Bu darsda timer'ning qanday ishlashini, uning cron'dan aniq farqlarini va bu farqlarni shu mashinada o'lchab ko'ramiz.

## Asosiy g'oya

### Timer: ikki unit, bittasi vaqtni biladi

systemd'da vaqt bo'yicha ishga tushirish alohida unit turi: `.timer`. U ishning o'zini bajarmaydi, faqat vaqti kelganda boshqa unit'ni (odatda bir xil nomli `.service`) ishga tushiradi. `Unit=` bilan boshqa nom ko'rsatish mumkin, aks holda timer'ning nomidan kengaytma almashtirilib nishon tanlanadi (man systemd.timer). Shuning uchun bitta ishda ikkita fayl bo'ladi: `report.service` (nima ishlaydi, 102-darsdagi hamma narsa shu yerda: sandboxing, limitlar, restart) va `report.timer` (qachon).

```mermaid
flowchart LR
    T["report.timer: OnCalendar / On*Sec"] -->|"vaqti keldi"| S["report.service Type=oneshot"]
    S --> E["jarayon tugadi, servis 'dead'"]
    E -.->|"keyingi elapse"| T
```

Nishon servis odatda `Type=oneshot`: jarayon tugagach servis `dead` bo'ladi va timer uni keyingi safar yana ishga tushira oladi (man systemd.service). `RemainAfterExit=yes` bilan qoldirilgan servis faol turaveradi va takroriy timer uni qayta ishga tushirolmaydi (man systemd.timer).

### Ikki turdagi vaqt: devor soati va monotonic

Timer'lar ikki oilaga bo'linadi. `OnCalendar=` devor soatiga (REALTIME) bog'liq: "har kuni 02:30". `OnBootSec=`, `OnStartupSec=`, `OnActiveSec=`, `OnUnitActiveSec=` va `OnUnitInactiveSec=` esa monotonic: boshlang'ich nuqtadan o'tgan vaqt (man systemd.timer):

| Direktiva | Hisoblash boshi |
|---|---|
| `OnBootSec=` | mashina yoqilgan payt |
| `OnStartupSec=` | service manager birinchi ishga tushgan payt |
| `OnActiveSec=` | timer unit'ning o'zi faollashgan payt |
| `OnUnitActiveSec=` | nishon unit oxirgi marta faollashgan payt |
| `OnUnitInactiveSec=` | nishon unit oxirgi marta to'xtagan payt |

Bir timer'da bir nechta direktiva bo'lishi mumkin, har qaysi elapse bo'lganda timer ishga tushadi. `OnBootSec=5min` bilan `OnUnitActiveSec=1h` birgalikda "boot'dan 5 daqiqa keyin, so'ng har soatda" beradi. Soat o'zgarishi (NTP step, qo'lda o'rnatish) monotonic timer'ga ta'sir qilmaydi, `OnCalendar` ga esa ta'sir qiladi: sabablari 105-darsda.

### OnCalendar sintaksisi: tekshirib ko'ring

`OnCalendar` ifodalari `DOW YYYY-MM-DD HH:MM:SS` shaklidagi kalendar hodisalari (man systemd.time). Ularni hech narsani ishga tushirmasdan `systemd-analyze calendar` bilan tekshirish mumkin. Bu buyruq shu mashinada ishlaydi, chunki u faqat ifodani parse qilib hisoblaydi. Natija tayinli bo'lishi uchun `--base-time=` bilan hisoblash boshini berdik (chiqishdan "From now" qatorlari olib tashlandi, chunki ular haqiqiy hozirgi vaqtga bog'liq):

```bash
systemd-analyze calendar --base-time="2026-12-15 18:00:00" --iterations=3 \
  "daily" "weekly" "*:0/15" "Mon *-*-1..7" "*-*-31" "*-02-30"
```

```text
  Original form: daily
Normalized form: *-*-* 00:00:00
    Next elapse: Wed 2026-12-16 00:00:00 UTC
   Iteration #2: Thu 2026-12-17 00:00:00 UTC
   Iteration #3: Fri 2026-12-18 00:00:00 UTC

  Original form: weekly
Normalized form: Mon *-*-* 00:00:00
    Next elapse: Mon 2026-12-21 00:00:00 UTC
   Iteration #2: Mon 2026-12-28 00:00:00 UTC
   Iteration #3: Mon 2027-01-04 00:00:00 UTC

  Original form: *:0/15
Normalized form: *-*-* *:00/15:00
    Next elapse: Tue 2026-12-15 18:15:00 UTC
   Iteration #2: Tue 2026-12-15 18:30:00 UTC
   Iteration #3: Tue 2026-12-15 18:45:00 UTC

  Original form: Mon *-*-1..7
Normalized form: Mon *-*-01..07 00:00:00
    Next elapse: Mon 2027-01-04 00:00:00 UTC
   Iteration #2: Mon 2027-02-01 00:00:00 UTC
   Iteration #3: Mon 2027-03-01 00:00:00 UTC

  Original form: *-*-31
Normalized form: *-*-31 00:00:00
    Next elapse: Thu 2026-12-31 00:00:00 UTC
   Iteration #2: Sun 2027-01-31 00:00:00 UTC
   Iteration #3: Wed 2027-03-31 00:00:00 UTC

  Original form: *-02-30
Normalized form: *-02-30 00:00:00
    Next elapse: never
```

Bu chiqishdan bir nechta foydali narsa ko'rinadi. `daily` aslida `*-*-* 00:00:00`, `weekly` esa dushanba (`Mon`) 00:00. `Mon *-*-1..7` har oyning birinchi dushanbasi: oyning 1-7 kunlari ichidagi dushanba bitta bo'ladi. `*-*-31` qisqa oylarni o'tkazib yuboradi (2027-01-31 dan keyin mart), `*-02-30` hech qachon bo'lmaydi va `never` chiqadi. Oxirgisi sukut bilan "ishlamaydigan" timer yaratishning oson yo'li, shuning uchun yangi ifodani har doim `systemd-analyze calendar` bilan tekshiring.

Vaqt oralig'i ham tekshiriladi: `systemd-analyze timespan "1h 30min 15s"` shu mashinada `5415000000` mikrosekund chiqardi, ya'ni 1 soat 30 daqiqa 15 soniya. `OnBootSec=`, `RandomizedDelaySec=` va `AccuracySec=` qiymatlari aynan shu sintaksisda yoziladi.

## Chuqurroq: cron'dan farqlar va ishonchlilik

### Kun-oy va hafta-kuni: YOKI va VA

Cron satri beshta maydondan iborat: minut, soat, kun-oy, oy, hafta-kuni. POSIX crontab hujjati (shu mashinada faqat `crontab(1posix)` bor) kun qoidasini aniq yozadi: kun-oy va hafta-kuni ikkalasi ham `*` bo'lmasa, ulardan istalgan biriga mos kun tanlanadi. Demak `0 0 13 * 5` "13-sana va juma" emas, "13-sana yoki juma". systemd'da esa `Fri *-*-13` kun-oy va hafta-kunini VA bilan birlashtiradi. Ikkala qoidani yonma-yon hisoblaymiz va `systemd-analyze calendar` ning haqiqiy chiqishi bilan solishtiramiz (2026-12-01 dan keyingi birinchi mosliklar):

```os run
const WD = ["Yak", "Dush", "Sesh", "Chor", "Pay", "Jum", "Shan"];
const fmt = (d: Date) => `${d.toISOString().slice(0, 10)} ${WD[d.getUTCDay()]}`;
const days = (from: string, n: number) =>
  Array.from({ length: n }, (_, i) => new Date(Date.parse(from + "T00:00:00Z") + i * 864e5));

// cron: kun-oy=13 va hafta-kuni=5 (juma) ikkalasi cheklangan: YOKI
const cronHit = (d: Date) => d.getUTCDate() === 13 || d.getUTCDay() === 5;
// systemd "Fri *-*-13": VA
const calHit = (d: Date) => d.getUTCDate() === 13 && d.getUTCDay() === 5;

const dec = days("2026-12-01", 31);
console.log("cron  0 0 13 * 5   dekabr 2026:", dec.filter(cronHit).map((d) => fmt(d).slice(5)).join(", "));
console.log("systemd Fri *-*-13 dekabr 2026:", dec.filter(calHit).length, "kun");

const first = days("2026-12-01", 365 * 5).filter(calHit).slice(0, 3);
os.table(first.map((d, i) => ({ "#": i + 1, "systemd birinchi mosliklar": fmt(d) })));
```

```text
cron  0 0 13 * 5   dekabr 2026: 12-04 Jum, 12-11 Jum, 12-13 Yak, 12-18 Jum, 12-25 Jum
systemd Fri *-*-13 dekabr 2026: 0 kun
 # | systemd birinchi mosliklar
---+----------------------------
 1 | 2027-08-13 Jum
 2 | 2028-10-13 Jum
 3 | 2029-04-13 Jum
```

Dekabr 2026 da cron rejasi besh kunni oladi (to'rt juma va 13-sana yakshanba), systemd esa birorta ham emas. Birinchi haqiqiy juma-13: 2027-08-13, so'ng 2028-10-13 va 2029-04-13. Bu `systemd-analyze calendar --base-time="2026-12-01 00:00:00" --iterations=3 "Fri *-*-13"` ning shu mashinadagi chiqishiga to'liq mos: uning birinchi uch elapse'i `Fri 2027-08-13`, `Fri 2028-10-13`, `Fri 2029-04-13`. Amaliy xulosa: cron'dan timer'ga ko'chirganda kun-oy va hafta-kuni birga berilgan satrlarni aynan ko'chirmang, ma'nosi o'zgaradi.

Boshqa cron xususiyatlari (POSIX hujjatidan): buyruq `sh` orqali bajariladi, buyruq maydonidagi `%` yangi qator deb o'qiladi (shuning uchun crontab'dagi `date +%F` ni `\%F` deb yozish kerak), va `crontab` fayl `cron.allow`/`cron.deny` orqali cheklanadi. Qadamli maydonlar (`*/15`) POSIX'da yo'q, ularni keng tarqalgan cron'lar qo'shgan kengaytma sifatida beradi; shu mashinada hech bir cron implementatsiyasi o'rnatilmagani uchun bu kengaytmaning tafsilotlarini o'lchamadim.

### Ustma-ust ishga tushish

Node.js'da `setInterval(job, 100)` va 250 ms ishlaydigan `job` bilan bir soniyalik tajriba (uch marta takrorlandi, har safar bir xil):

```bash
node overlap.js   # setInterval 100 ms, ish 250 ms
node guard.js     # xuddi shu, lekin ishlayotgan bo'lsa tashlab ketadi
```

```text
started: 10 maxConcurrent: 3
started: 4 skipped: 6
```

Himoyasiz variantda bir vaqtda uchta ish ishladi. Himoyali variantda (`running` bayrog'i) 4 ta ishga tushish va 6 ta o'tkazib yuborish bo'ldi. Cron aynan birinchi variantga o'xshaydi: har vaqtida yangi jarayon ochadi. systemd timer'da esa man'ga ko'ra ishlab turgan unit qayta ishga tushirilmaydi va ikkinchi variantdagidek o'tkazib yuboriladi. Uchta strategiyani (cron, `OnCalendar`, va `OnBootSec=0` + `OnUnitInactiveSec=5min`) 12 daqiqalik ish va 5 daqiqalik interval uchun modellashtiramiz. Bu hujjat qoidalari bo'yicha model, haqiqiy systemd'da o'lchanmagan (PID 1 emas):

```os run
type Run = { start: number; end: number };
const DUR = 12, STEP = 5, HORIZON = 30; // daqiqa

// cron: har STEP da yangi jarayon, oldingisi tugaganmi-yo'qmi qaramaydi
const cron = (): Run[] => {
  const r: Run[] = [];
  for (let t = 0; t <= HORIZON; t += STEP) r.push({ start: t, end: t + DUR });
  return r;
};
// OnCalendar: har STEP da elapse; unit ishlab tursa qayta ishga tushmaydi (man systemd.timer)
const calendar = (): Run[] => {
  const r: Run[] = []; let busyUntil = 0;
  for (let t = 0; t <= HORIZON; t += STEP) {
    if (t < busyUntil) continue;
    r.push({ start: t, end: t + DUR }); busyUntil = t + DUR;
  }
  return r;
};
// OnBootSec=0 + OnUnitInactiveSec=STEP: keyingisi oldingisi TUGAGANIDAN STEP keyin
const afterInactive = (): Run[] => {
  const r: Run[] = [];
  for (let t = 0; t <= HORIZON; t += DUR + STEP) r.push({ start: t, end: t + DUR });
  return r;
};
const maxParallel = (r: Run[]) => Math.max(...r.map((a) => r.filter((b) => b.start <= a.start && a.start < b.end).length));

os.table([["cron", cron()], ["OnCalendar (har 5 daq)", calendar()], ["OnUnitInactiveSec=5min", afterInactive()]]
  .map(([name, r]) => ({
    strategiya: name as string,
    "boshlanishlar (daq)": (r as Run[]).map((x) => x.start).join(", "),
    "eng ko'p parallel": maxParallel(r as Run[]),
  })));
```

```text
 strategiya             | boshlanishlar (daq)      | eng ko'p parallel
------------------------+--------------------------+-------------------
 cron                   | 0, 5, 10, 15, 20, 25, 30 | 3
 OnCalendar (har 5 daq) | 0, 15, 30                | 1
 OnUnitInactiveSec=5min | 0, 17                    | 1
```

Cron uch nusxani bir vaqtda ishlatadi. `OnCalendar` bilan 0, 15, 30-daqiqalarda ishga tushadi: 5 va 10 da elapse bo'ladi, lekin ish hali ishlayapti, 20 va 25 ham shunday. Bu sukut bilan o'tkazib yuborilgan elapse: logda "xato" bo'lmaydi. `OnUnitInactiveSec=5min` esa har ish orasida kafolatli 5 daqiqalik tanaffus beradi, shuning uchun "bir-biriga halaqit bermasin" talabida eng aniq. Qaysi biri kerakligi ish ma'nosiga bog'liq: soat 02:30 da hisobot kerak bo'lsa `OnCalendar`, "oxirgisidan 5 daqiqa keyin" bo'lsa `OnUnitInactiveSec`.

### Persistent, RandomizedDelaySec va AccuracySec

**Persistent=true.** Servisning oxirgi ishga tushgan vaqti diskda saqlanadi. Timer faollashganda (masalan boot'da), u to'xtab turgan paytda kamida bir marta elapse bo'lishi kerak edi, servis darhol ishga tushiriladi (man systemd.timer). Default `false`, faqat `OnCalendar=` timer'lariga ta'sir qiladi. Bir necha elapse o'tkazib yuborilgan bo'lsa ham bitta ishga tushish bo'ladi: yig'ilib qolgan ishlar ketma-ket emas, bir marta bajariladi.

**RandomizedDelaySec=** (default 0): har iteratsiya oldidan 0 dan berilgan qiymatgacha bir tekis taqsimlangan tasodifiy kechikish qo'shiladi, maqsad ko'p mashina bir vaqtda ishga tushib yukni keskin oshirmasligi (man systemd.timer). `FixedRandomDelay=true` bilan siljish har ishga tushishda bir xil bo'ladi (mashina identifikatori, user va timer nomiga bog'liq).

**AccuracySec=** (default 1min): timer belgilangan vaqtdan boshlanib shu muddat ichidagi oynada elapse bo'ladi; oynadagi o'rin host uchun tasodifiy lekin barqaror va barcha lokal timer'lar o'rtasida sinxronlangan, maqsad CPU uyg'onishlarini birlashtirish. Aniq vaqt kerak bo'lsa `AccuracySec=1us`.

Yuqoridagilarni kichik modelda ko'ramiz: mashina 1-kun 01:00 dan 3-kun 09:00 gacha o'chiq, timer har kun 02:30 da; 8 ta bir xil mashina `RandomizedDelaySec=15min` bilan (tasodifiy sonlar tayinli generator bilan, modelda bir tekis taqsimot, man bo'yicha):

```os run
const hhmm = (min: number) => {
  const d = Math.floor(min / 1440) + 1, m = min % 1440;
  return `${d}-kun ${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
const DAY = 1440, ELAPSE = 150;             // har kun 02:30
const downFrom = 60, downTo = 2 * DAY + 540; // 1-kun 01:00 dan 3-kun 09:00 gacha o'chiq
const horizon = 4 * DAY;

const missed: number[] = [];
const normal: number[] = [];
for (let d = 0; d * DAY + ELAPSE < horizon; d++) {
  const t = d * DAY + ELAPSE;
  (t >= downFrom && t < downTo ? missed : normal).push(t);
}
// Persistent=true: o'tkazib yuborilganlar bor bo'lsa, timer faollashganda BITTA ishga tushish
const persistent = [...(missed.length ? [downTo] : []), ...normal].sort((a, b) => a - b);
const plain = normal;

os.table([
  { Persistent: "false", "ishga tushishlar": plain.map(hhmm).join(" | ") },
  { Persistent: "true", "ishga tushishlar": persistent.map(hhmm).join(" | ") },
]);
console.log("o'tkazib yuborilgan elapse'lar:", missed.length, "ta; Persistent=true bilan:", persistent.length - normal.length, "ta qaytarish");

// RandomizedDelaySec=15min: 8 mashina, tayinli LCG
let seed = 104;
const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const delays = Array.from({ length: 8 }, () => Math.floor(rnd() * 15 * 60)); // soniya
delays.sort((a, b) => a - b);
console.log("RandomizedDelaySec=15min, kechikishlar (soniya):", delays.join(", "));
console.log("tarqalish oynasi:", Math.round((delays[7] - delays[0]) / 60 * 10) / 10, "daqiqa (0 emas: yuk tarqaldi)");
```

```text
 Persistent | ishga tushishlar
------------+---------------------------
 false      | 4-kun 02:30
 true       | 3-kun 09:00 | 4-kun 02:30
o'tkazib yuborilgan elapse'lar: 3 ta; Persistent=true bilan: 1 ta qaytarish
RandomizedDelaySec=15min, kechikishlar (soniya): 130, 159, 213, 300, 354, 397, 716, 898
tarqalish oynasi: 12.8 daqiqa (0 emas: yuk tarqaldi)
```

`Persistent=false` bilan o'chiq turgan davrdagi uch elapse yo'qoladi va keyingi ish faqat 4-kun 02:30 da. `Persistent=true` bilan esa mashina yoqilgan zahoti (3-kun 09:00) bitta qaytarish bor, u uch o'tkazib yuborilgan kunni bir martalik bajaradi. Tasodifiy kechikishlar 0 dan 900 soniyagacha oraliqda: sakkiz mashina bir soniyada emas, bu seed bilan 12.8 daqiqa ichida tarqaladi. Eslatma: `Persistent=true` va `RandomizedDelaySec` birga ishlatilganda qaytarish ham tasodifiy kechikishga bo'ysunadi (man).

### Vaqt zonasi va yozgi vaqtga o'tish

`OnCalendar` ifodasiga vaqt zonasi qo'shish mumkin. Yozgi vaqtga o'tish kunlarida 02:30 mavjud bo'lmasligi yoki ikki marta bo'lishi mumkin. systemd'ning kalendar kodi buni shu mashinada quyidagicha hal qildi (`systemd-analyze calendar` bilan o'lchandi, `*-*-* 02:30:00 Europe/Berlin`):

```bash
systemd-analyze calendar --base-time="2027-03-27 12:00:00" --iterations=3 "*-*-* 02:30:00 Europe/Berlin"
systemd-analyze calendar --base-time="2026-10-24 12:00:00" --iterations=3 "*-*-* 02:30:00 Europe/Berlin"
```

```text
Normalized form: *-*-* 02:30:00 Europe/Berlin
    Next elapse: Mon 2027-03-29 00:30:00 UTC
   Iteration #2: Tue 2027-03-30 00:30:00 UTC
   Iteration #3: Wed 2027-03-31 00:30:00 UTC
Normalized form: *-*-* 02:30:00 Europe/Berlin
    Next elapse: Sun 2026-10-25 00:30:00 UTC
   Iteration #2: Mon 2026-10-26 01:30:00 UTC
   Iteration #3: Tue 2026-10-27 01:30:00 UTC
```

Bahor kuni (2027-03-28, soat 02:00 dan 03:00 ga sakraydi) 02:30 yo'q: elapse shu kunni o'tkazib, 29-martga o'tdi. Kuz kuni (2026-10-25) 02:30 ikki marta bo'ladi, lekin elapse bir marta, birinchisida (00:30 UTC). Ya'ni sutkada bir marta degan kafolat saqlanadi, lekin bahorda o'sha kun ish umuman chiqmaydi. Shu sababli kritik ishlarni 02:30 ga qo'ymang va UTC dagi soatni tanlang.

## Misol: Node.js hisobotini timer'ga ko'chirish

Hisobot `/srv/report/run.js` da. Ish ikki unit bo'ladi: `report.service` (bitta nusxa, lock bilan, 30 daqiqalik chegara) va `report.timer`. Fayllarni shu mashinada `l104-report.*` nomi bilan yozdik va `systemd-analyze verify` dan o'tkazdik (Node bu mashinada `/opt/node22/bin/node` da):

```ini
# report.service
[Unit]
Description=Nightly report

[Service]
Type=oneshot
ExecStart=/usr/bin/flock -n /run/report.lock /opt/node22/bin/node /srv/report/run.js
DynamicUser=yes
TimeoutStartSec=30min
```

```ini
# report.timer
[Unit]
Description=Report, every night

[Timer]
OnCalendar=*-*-* 02:30:00
RandomizedDelaySec=15min
Persistent=true

[Install]
WantedBy=timers.target
```

`flock -n` bilan ikkinchi nusxa kutmasdan chiqib ketadi. Shu mashinada: birinchi jarayon lockni ushlab turganda ikkinchi `flock -n` hech narsa bajarmadi va chiqish kodi `1` bo'ldi, lock bo'shagach `0`. Demak qo'lda ishga tushirilgan yoki boshqa host/nusxa bilan to'qnashgan ikkinchi ishga tushish `failed` bo'ladi: bu ko'rinadi va jimgina ikki nusxa ishlashidan yaxshi.

Tekshiruv. Juft fayllar uchun verify jim tugadi va chiqish kodi 0 bo'ldi. Ifodasi noto'g'ri va imlo xatosi bor timer esa rad etildi:

```bash
systemd-analyze verify ./report.timer ./report.service; echo rc=$?
cat bad.timer
systemd-analyze verify ./bad.timer; echo rc=$?
```

```text
rc=0
[Timer]
OnCalendar=Mon..Fri *-*-* 25:00
AccuracySec=1min
Persitent=true
bad.timer:2: Failed to parse calendar specification, ignoring: Mon..Fri *-*-* 25:00
bad.timer:4: Unknown key name 'Persitent' in section 'Timer', ignoring.
bad.timer: Timer unit lacks value setting. Refusing.
Unit bad.timer has a bad unit file setting.
rc=1
```

Ikkinchi qo'shimcha o'lchov: `Unit=` yo'q servisni ko'rsatgan timer (`Unit=l104-missing.service`) uchun `verify` ham jim tugadi va kod 0 qaytdi. Ya'ni verify nishon servisning mavjudligini tekshirmaydi, buni alohida kuzatish kerak. Birinchi elapse'ni esa `systemd-analyze calendar` bilan ko'rish mumkin:

```bash
systemd-analyze calendar --base-time="2026-12-15 18:00:00" --iterations=3 "*-*-* 02:30:00"
```

```text
Normalized form: *-*-* 02:30:00
    Next elapse: Wed 2026-12-16 02:30:00 UTC
   Iteration #2: Thu 2026-12-17 02:30:00 UTC
   Iteration #3: Fri 2026-12-18 02:30:00 UTC
```

Haqiqiy tizimda quyidagi buyruqlar ishlatiladi. Bu mashinada systemd PID 1 emas, shuning uchun ularning chiqishini ko'rsatmayman, faqat hujjatdagi ma'nosi:

```bash
systemctl enable --now report.timer     # timer'ni faollashtirish va boot'da yoqish
systemctl list-timers report.timer      # NEXT LEFT LAST PASSED UNIT ACTIVATES ustunlari (man systemctl)
journalctl -u report.service -b         # oxirgi ishga tushishlarning logi (103-dars)
systemd-run --on-calendar="*-*-* 02:30" /usr/bin/node /srv/report/run.js   # vaqtinchalik timer, faylsiz
```

`systemd-run --on-calendar=` shu bilan bir qatorda vaqtinchalik `.timer` va `.service` yaratadi (man systemd-run), shuning uchun u sinov uchun qulay, lekin doimiy ishga yaramaydi.

Endi mashq: `cronMatches` ni yozing. Starter minut, soat va oyni faqat son yoki `*` bilan tekshiradi va kun-oy bilan hafta-kunini VA qiladi.

```os run
// 5 maydonli cron ifodasi: minut soat kun-oy oy hafta-kuni (0 = yakshanba).
// Vaqt UTC bo'yicha olinadi.
function field(f: string, v: number): boolean {
  return f === "*" || Number(f) === v;
}

function cronMatches(expr: string, d: Date): boolean {
  const [mi, h, dom, mon, dow] = expr.trim().split(/\s+/);
  // TODO: ro'yxat (1,3), diapazon (9-17), qadam (*/15) va kun-oy/hafta-kuni YOKI qoidasi
  return field(mi, d.getUTCMinutes()) && field(h, d.getUTCHours()) && field(dom, d.getUTCDate())
    && field(mon, d.getUTCMonth() + 1) && field(dow, d.getUTCDay());
}

const at = (s: string) => new Date(s + "Z");
console.log(cronMatches("30 2 * * *", at("2026-12-15T02:30:00")));
console.log(cronMatches("0 0 1 * *", at("2026-12-02T00:00:00")));
```

```os test
check("qadam: */15 minut 0, 30 uchun true, 31 uchun false", () =>
  cronMatches("*/15 * * * *", at("2026-12-15T10:30:00")) && cronMatches("*/15 * * * *", at("2026-12-15T10:00:00"))
  && !cronMatches("*/15 * * * *", at("2026-12-15T10:31:00")));
check("diapazon: 9-17 soatlar, 8 va 18 emas", () =>
  cronMatches("0 9-17 * * *", at("2026-12-15T09:00:00")) && cronMatches("0 9-17 * * *", at("2026-12-15T17:00:00"))
  && !cronMatches("0 9-17 * * *", at("2026-12-15T08:00:00")) && !cronMatches("0 9-17 * * *", at("2026-12-15T18:00:00")));
check("ro'yxat: 1,3,5 (dushanba, chorshanba, juma)", () =>
  cronMatches("30 2 * * 1,3,5", at("2026-12-14T02:30:00")) && !cronMatches("30 2 * * 1,3,5", at("2026-12-15T02:30:00")));
check("YOKI qoidasi: 0 0 13 * 5: juma (18-dek) ham, 13-sana yakshanba ham mos", () =>
  cronMatches("0 0 13 * 5", at("2026-12-18T00:00:00")) && cronMatches("0 0 13 * 5", at("2026-12-13T00:00:00")));
check("YOKI qoidasi: dushanba 14-dek mos emas", () => !cronMatches("0 0 13 * 5", at("2026-12-14T00:00:00")));
check("faqat kun-oy cheklangan bo'lsa hafta-kuni e'tiborsiz: 0 0 1 * *", () =>
  cronMatches("0 0 1 * *", at("2026-12-01T00:00:00")) && !cronMatches("0 0 1 * *", at("2026-12-02T00:00:00")));
```

Starter'da `*/15`, diapazon va ro'yxat `Number(...)` dan `NaN` beradi, shuning uchun ular yiqiladi; `13` va `5` esa VA bilan tekshirilgani uchun YOKI testi ham yiqiladi. Yechimda maydon avval `star` belgisi bilan qayta ishlanadi.

## Qachon qo'llamaslik kerak

- **Soniyalar yoki daqiqadan tez-tez ishlar uchun timer.** `AccuracySec` default 1 daqiqa, har ishga tushish yangi jarayon va servis sikli. Sekundlik ish ilova ichidagi yagona ishchi jarayon yoki navbat bilan hal qilinadi.
- **Bir nechta host bo'lsa, faqat timer.** Har host o'z timer'iga ega: uch serverda uch marta ishlaydi. Bitta ijrochi kerak bo'lsa, orkestrator CronJob'i, navbat yoki lock (baza qatori, Redis, `flock` faqat bitta host ichida) ishlating.
- **Aniq-bir-marta kafolati kerak ishlar.** Timer "kamida bir marta" beradi (Persistent bilan) yoki o'tkazib yuboradi. Ish idempotent bo'lishi kerak: takroriy ishga tushish zarar keltirmasin.
- **Konteynerda timer.** Konteyner ichida odatda systemd yo'q (97-98 darslar). Kubernetes'da `CronJob`, oddiy Docker'da hostdagi timer yoki tashqi rejalashtiruvchi.
- **02:00-03:00 oralig'idagi kritik ishlar.** Yozgi vaqtga o'tishda soat yo'q yoki ikki marta bo'ladi (yuqorida o'lchandi); UTC va boshqa vaqtni tanlang.
- **Cron'dan aynan ko'chirish.** Kun-oy va hafta-kuni birga berilgan satr, `%` belgisi va muhit o'zgaruvchilari (cron'da juda cheklangan) boshqa ma'noga ega bo'ladi. Ko'chirgach `systemd-analyze calendar` bilan har bir ifodani tekshiring.

## Production'da

- **Ko'rinishni tekshirish:** `systemctl list-timers` NEXT, LEFT, LAST, PASSED, UNIT, ACTIVATES ustunlarini beradi (man systemctl). `LAST` bo'sh yoki juda eski bo'lsa, timer ishlamayapti.
- **Xatoga javob:** servis `failed` bo'lsa, `OnFailure=` bilan boshqa unit (xabar yuboruvchi) ishga tushiriladi (man systemd.unit). Timer'ning o'zi muvaffaqiyatsizlikni xabar qilmaydi, uni servisning holati beradi.
- **Chegaralar:** `TimeoutStartSec=` bilan ishning maksimal davomiyligi, `flock -n` bilan bitta nusxa, 102-darsdagi `DynamicUser=`, sandboxing va limitlar servis tomonida.
- **Persistent holati:** `Persistent=true` vaqt belgisini diskda saqlaydi. Timer'ni olib tashlashdan oldin `systemctl clean --what=state report.timer` (man systemd.timer) bilan o'chiring, aks holda eski belgi qoladi.
- **Soat noto'g'ri bo'lsa:** `OnCalendar` timer'lari avtomatik `time-sync.target` dan keyin tartiblanadi, RTC batareyasiz mashinalarda `systemd-time-wait-sync.service` ni yoqish tavsiya qilinadi (man systemd.timer). Soat sinxronizatsiyasi 105-darsda.
- **Sinov:** yangi ifodani `systemd-analyze calendar` bilan, vaqt oralig'ini `systemd-analyze timespan` bilan, fayllarni `systemd-analyze verify` bilan tekshiring. Ishni qo'lda sinash uchun `systemctl start report.service`: timer'ni kutish shart emas.
- **Log:** har ishga tushish `journalctl -u report.service` da ko'rinadi. Elapse ishlab turgan unit sababli o'tkazib yuborilganida alohida log yozuvi borligi hujjatda aytilmagan va bu mashinada tekshirib bo'lmadi, shuning uchun kutilgan vaqtlar bilan `LAST` ni solishtiring.

## Xulosa

- Timer alohida unit: u faqat vaqtni biladi va bir xil nomli (yoki `Unit=` bilan ko'rsatilgan) servisni ishga tushiradi. Ish `Type=oneshot` servisda, shuning uchun 102-darsdagi hamma himoya ishlaydi.
- `OnCalendar` devor soati bo'yicha, `OnBootSec`, `OnActiveSec`, `OnUnitActiveSec` va `OnUnitInactiveSec` monotonic. `systemd-analyze calendar` ifodani ishga tushirmasdan tekshiradi va `never` kabi jim xatolarni ko'rsatadi.
- cron'da kun-oy va hafta-kuni ikkalasi cheklangan bo'lsa YOKI, systemd `OnCalendar` da VA. Bu shu mashinada hisoblandi va `systemd-analyze` bilan mos keldi.
- Timer elapse bo'lganda unit hali ishlayotgan bo'lsa, u qayta ishga tushirilmaydi; cron esa ustma-ust nusxa ochadi. Uzoq ishlar uchun `flock` va `OnUnitInactiveSec` ishlating.
- `Persistent=true` o'chiq turgan davrdagi o'tkazib yuborilgan ishni boot'da bir marta qaytaradi, `RandomizedDelaySec` yukni tarqatadi, `AccuracySec` (default 1min) vaqtni oynada siljitadi.
- `systemd-analyze verify` sintaksisni tekshiradi, lekin nishon servis yo'qligini tutmaydi (shu mashinada o'lchandi). systemd bu mashinada PID 1 emas, shuning uchun `systemctl` buyruqlari chiqishsiz keltirildi.
