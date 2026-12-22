---
n: 103
slug: journald
title: "journald va loglar"
summary: "systemd-journald loglarni qanday qabul qiladi, saqlaydi va qidiradi: native socket, stdout stream va syslog manbalari, journald qo'shadigan ishonchli maydonlar (_PID, _SYSTEMD_UNIT), priority darajalari. Node.js stack trace stdout orqali nega bir necha yozuvga bo'linishi, volatile va persistent storage, hajm limitlari va rate limiting. Shu mashinada alohida journald ishga tushirilib, haqiqiy chiqishlar olinadi: journalctl -p/-t/-F/-o json/-o export, journal fayl header'i bayt-bayt o'qiladi. Laboratoriyada export formatini parse qilish va journalctl filtr semantikasini yozish."
duration: 60
sources:
  - id: man-systemd-journald
    note: "DESCRIPTION (manbalar: native, stdout, syslog, kmsg), ishonchli maydonlar va saqlash joyi"
  - id: man-journalctl
    note: "Matches (bir maydon YOKI, har xil maydonlar VA), --priority=, -t, -F, --output=, --disk-usage, --vacuum-*, --header"
  - id: man-journald-conf
    note: "Storage=, SystemMaxUse= va RuntimeMaxUse= (default 10%, 4G chegara), RateLimitIntervalSec=/RateLimitBurst= (30 s, 10000), MaxLevelStore=, LineMax=, SyncIntervalSec=, Compress="
quiz:
  - q: "Node.js servisi `console.error(err.stack)` chaqirdi. `journalctl -u api` da bitta stack trace 12 ta alohida yozuv bo'lib ko'rindi. Nega?"
    options:
      - "journald Node.js stack trace'ini taniydi va har frame'ni alohida indekslab saqlaydi"
      - "Node har satrni alohida syscall bilan yozadi, journald yozuvlarni syscall bo'yicha ajratadi"
      - "stdout/stderr oqimini journald har yangi qatorda alohida yozuvga bo'ladi"
      - "`RateLimitBurst` uzun xabarni limitga sig'ishi uchun bir necha bo'lakka ajratadi"
    answer: 2
    explain: "Stream rejimida o'qilgan ma'lumot newline (va NUL) bo'yicha yozuvlarga bo'linadi (journald.conf `LineMax=` tavsifi). Shu mashinadagi tajribada ham uch satrli stack stdout orqali alohida yozuvlar bo'ldi. Bir yozuv kerak bo'lsa, native protokol (`sd_journal_send`) yoki JSON formatda bitta satr yozish kerak. Node.js alohida syscall'lari bilan aloqasi yo'q: bo'lishni journald qiladi."
  - q: "Server reboot qilindi va `journalctl -b -1` 'no persistent journal' yoki bo'sh natija berdi. `/var/log/journal` yo'q edi. Sabab va tuzatish?"
    options:
      - "`auto` rejimida bu katalog yo'q bo'lsa, journal xotirada turib, reboot'da yo'qoladi"
      - "Default `Storage=none`: journald diskka ham, xotiraga ham hech narsa saqlamaydi"
      - "Loglar syslog'ga o'tib ketgan: `ForwardToSyslog=no` qo'yilsa, qoladi"
      - "`MaxRetentionSec` default'i 0: reboot paytida hamma eski yozuv o'chirib tashlanadi"
    answer: 0
    explain: "man journald.conf: `Storage=auto` faqat `/var/log/journal` mavjud bo'lsa persistent, aks holda volatile (`/run/log/journal`, ya'ni xotirada) bo'lib, reboot'da yo'qoladi. Tuzatish: katalogni yaratib journald'ni qayta ishga tushirish yoki `Storage=persistent` qo'yish. `none` default emas. `MaxRetentionSec=0` vaqt bo'yicha o'chirishni o'chiradi. Syslog'ga forward'lash saqlash joyini o'zgartirmaydi."
  - q: "Servis 30 soniyada 15000 ta log yozdi, default sozlamalar. Nima bo'ladi?"
    options:
      - "Hammasi saqlanadi: default'da journald hech qanday tezlik limiti qo'ymaydi"
      - "10000 dan oshgani tashlanadi va 'Suppressed N messages' xabari yoziladi"
      - "Limitdan oshgan servisni journald SIGKILL bilan to'xtatib, xabar yozadi"
      - "Limitdan keyin faqat ERR va undan yuqori priority'dagi yozuvlar saqlanadi"
    answer: 1
    explain: "Default: 30 soniyada 10000 xabar, har servis uchun alohida (journald.conf). Oshganda qolganlari interval oxirigacha tashlanadi va tashlangan soni haqida xabar yoziladi. Haqiqiy limit bo'sh joyga qarab logarifmik ko'paytiriladi. Servis to'xtatilmaydi, priority bo'yicha filtr ham yo'q (u `MaxLevelStore=`)."
  - q: "`journalctl -p err -t api DEVICE_ID=gps-7 DEVICE_ID=gps-9` qaysi yozuvlarni ko'rsatadi?"
    options:
      - "Priority 4 (warning) va undan muhimroq, `api` identifikatorli, DEVICE_ID `gps-7` va `gps-9` bir vaqtda bo'lgan yozuvlar"
      - "Priority aynan 3, identifikator `api`, DEVICE_ID `gps-7` yoki `gps-9`"
      - "Priority 3 (err) yoki muhimroq, identifikator `api`, DEVICE_ID `gps-7` yoki `gps-9`"
      - "Faqat DEVICE_ID `gps-7`, ikkinchi shart e'tiborsiz qoldiriladi"
    answer: 2
    explain: "`-p err` shu daraja va undan muhimroqlarini (emerg-err) ko'rsatadi. Har xil maydonlar (priority, identifikator, DEVICE_ID) VA bilan, bir maydon takrorlansa (`DEVICE_ID` ikki marta) YOKI bilan birlashadi (man journalctl). Bitta yozuvda DEVICE_ID ikki qiymatga teng bo'la olmasligi uchun ikkala DEVICE_ID bir vaqtda bo'lsin degan talqin hech narsa qaytarmasdi."
  - q: "Ilova o'z logiga `_SYSTEMD_UNIT=other.service` maydonini qo'shib yubordi (native protokol), boshqa servis nomidan ko'rinish uchun. Natija?"
    options:
      - "journald qiymatni qabul qiladi va yozuv `other.service` niki bo'lib ko'rinadi"
      - "`_` bilan boshlanuvchi maydonni journald o'zi qo'yadi, ilovaning soxtasi o'tmaydi"
      - "journald butun yozuvni rad etadi va ilovaning yuborish chaqiruvi xato qaytaradi"
      - "journald qiymatni `_SYSTEMD_USER_UNIT` ga ko'chirib, ikkala nomni ham saqlaydi"
    answer: 1
    explain: "Hujjatga ko'ra underscore bilan boshlanadigan maydonlar ishonchli: ularni journald yuboruvchining credentials'idan (PID, UID, cgroup) o'zi qo'shadi, mijoz yuborganlari esa ishonchli sifatida saqlanmaydi. Shu sabab `journalctl -u api` boshqa servis loglarini soxtalashtirib bo'lmaydi. Underscore'siz maydonlar (masalan `PRIORITY`, `DEVICE_ID`) tekshirilmaydi."
  - q: "`journalctl --disk-usage` 4.0G ko'rsatdi va disk to'layapti. Eng to'g'ri chora qaysi?"
    options:
      - "`/var/log/journal` dagi barcha fayllarni, jumladan faolini ham `rm` bilan o'chirish"
      - "journald'ni `kill -9` bilan to'xtatib, disk o'sishini shu yerning o'zida tugatish"
      - "`Storage=volatile` qo'yish: diskdagi eski 4G fayllar shunda o'zi o'chib ketadi"
      - "`journalctl --vacuum-size=500M` yoki `SystemMaxUse=500M` chegarasini qo'yish"
    answer: 3
    explain: "`--vacuum-size` eng eski arxivlangan fayllarni belgilangan hajmgacha o'chiradi. Doimiy chegara uchun `SystemMaxUse=`. Qo'lda `rm` ishlayotgan fayllarni buzishi mumkin, `kill -9` ma'lumot yo'qotadi, `volatile` esa reboot'dan keyin loglarni yo'qotadi, hajm muammosini emas. Eslatma: default `SystemMaxUse` fayl tizimining 10%, lekin 4G dan oshmaydi."
task:
  title: "journalctl filtri"
  prompt: |
    `query(entries, q)` funksiyasini to'ldiring. U journal yozuvlarini (`maydon -> qiymat` obyektlari) `journalctl` semantikasi bo'yicha filtrlaydi.

    Qoidalar:

    1. `identifier` (`-t`): `SYSLOG_IDENTIFIER` aynan teng bo'lishi kerak.
    2. `priority` (`-p`): bitta daraja berilsa, `PRIORITY` shu qiymatga teng yoki undan kichik (muhimroq) bo'lgan yozuvlar. `PRIORITY` maydoni yo'q yozuv mos kelmaydi.
    3. `matches` (`"KEY=VALUE"` ro'yxati): har xil maydonlar VA bilan birlashadi, bir maydon takrorlansa YOKI bilan (qiymatlardan biri mos bo'lsa yetarli).
    4. Hamma shartlar VA bilan. Eng oxirida `last` (`-n`) berilsa, filtrdan o'tganlarning oxirgi N tasi (asl tartibda) qaytadi.

    Starter faqat `identifier` ni tekshiradi.
  lang: ts
  starter: |
    // journal yozuvi: maydon nomi -> qiymat (hammasi matn).
    type Entry = Record<string, string>;
    type Query = {
      priority?: number;     // -p: shu daraja yoki undan muhimroq (raqami kichik yoki teng)
      identifier?: string;   // -t: SYSLOG_IDENTIFIER
      matches?: string[];    // "KEY=VALUE": bir maydon takrorlansa YOKI, har xil maydonlar VA
      last?: number;         // -n: filtrdan keyingi oxirgi N yozuv
    };

    function query(entries: Entry[], q: Query): Entry[] {
      let out = entries.filter((e) => {
        if (q.identifier !== undefined && e.SYSLOG_IDENTIFIER !== q.identifier) return false;
        // TODO: priority (-p) va matches (KEY=VALUE) qoidalari
        return true;
      });
      if (q.last !== undefined) out = out.slice(Math.max(0, out.length - q.last));
      return out;
    }

    const log: Entry[] = [
      { SYSLOG_IDENTIFIER: "api", PRIORITY: "6", MESSAGE: "listening", DEVICE_ID: "gps-1" },
      { SYSLOG_IDENTIFIER: "api", PRIORITY: "3", MESSAGE: "db down", DEVICE_ID: "gps-2" },
      { SYSLOG_IDENTIFIER: "worker", PRIORITY: "4", MESSAGE: "slow job", DEVICE_ID: "gps-2" },
    ];
    console.log(query(log, { priority: 4 }).map((e) => e.MESSAGE));
  solution: |
    // journal yozuvi: maydon nomi -> qiymat (hammasi matn).
    type Entry = Record<string, string>;
    type Query = {
      priority?: number;     // -p: shu daraja yoki undan muhimroq (raqami kichik yoki teng)
      identifier?: string;   // -t: SYSLOG_IDENTIFIER
      matches?: string[];    // "KEY=VALUE": bir maydon takrorlansa YOKI, har xil maydonlar VA
      last?: number;         // -n: filtrdan keyingi oxirgi N yozuv
    };

    function query(entries: Entry[], q: Query): Entry[] {
      const byKey = new Map<string, string[]>();
      for (const m of q.matches ?? []) {
        const eq = m.indexOf("=");
        const k = m.slice(0, eq), v = m.slice(eq + 1);
        byKey.set(k, [...(byKey.get(k) ?? []), v]);
      }
      let out = entries.filter((e) => {
        if (q.identifier !== undefined && e.SYSLOG_IDENTIFIER !== q.identifier) return false;
        if (q.priority !== undefined && !(Number(e.PRIORITY) <= q.priority)) return false;
        for (const [k, values] of byKey) if (!values.includes(e[k])) return false;
        return true;
      });
      if (q.last !== undefined) out = out.slice(Math.max(0, out.length - q.last));
      return out;
    }

    const log: Entry[] = [
      { SYSLOG_IDENTIFIER: "api", PRIORITY: "6", MESSAGE: "listening", DEVICE_ID: "gps-1" },
      { SYSLOG_IDENTIFIER: "api", PRIORITY: "3", MESSAGE: "db down", DEVICE_ID: "gps-2" },
      { SYSLOG_IDENTIFIER: "worker", PRIORITY: "4", MESSAGE: "slow job", DEVICE_ID: "gps-2" },
    ];
    console.log(query(log, { priority: 4 }).map((e) => e.MESSAGE));
  solutionNotes: |
    - Priority raqamlari teskari: 0 (emerg) eng muhim, 7 (debug) eng past. "Shu daraja va muhimroq" shuning uchun `<=`.
    - `matches` ni avval maydon bo'yicha guruhlang: bir maydon ichida `includes` (YOKI), guruhlar orasida hammasi bajarilishi shart (VA). Shu `journalctl` hujjatidagi qoida.
    - `PRIORITY` yo'q yozuvda `Number(undefined)` `NaN`, `NaN <= x` yolg'on, shuning uchun u -p filtriga tushmaydi.
    - `last` filtrdan keyin qo'llanadi: avval mos yozuvlar ajratiladi, so'ng oxirgi N tasi olinadi.
  checklist:
    - "`-p` raqami kichik yoki teng yozuvlarni qoldiradi"
    - "Bir maydonning takroriy `KEY=VALUE` lari YOKI, har xil maydonlar VA"
    - "`PRIORITY` yo'q yozuv priority filtridan o'tmaydi"
    - "`last` filtrdan keyin oxirgi N tani qaytaradi"
---

## Muammo

Node.js servisining loglarini `/var/log/api.log` ga yozib kelgansiz. systemd'ga o'tgach `StandardOutput=journal` default bo'lib, loglar journal'ga tushadi, va yangi savollar paydo bo'ladi.

`console.error(err.stack)` bitta xato edi, lekin `journalctl -u api` o'n ikki alohida satr ko'rsatadi, ular orasiga boshqa so'rovlarning satrlari aralashadi. Reboot'dan keyin `journalctl -b -1` bo'sh: kecha tunda nima bo'lganini ko'rib bo'lmaydi. Boshqa kuni disk to'ldi va `/var/log/journal` gigabaytlarcha ekan. Yana bir kuni servis xatolikka tushib soniyasiga minglab satr yozdi, keyin `journalctl` da "Suppressed 8431 messages" degan satr paydo bo'ldi va muhim satrlar yo'q. Va nihoyat: bu qanday topiladi - "faqat err va undan yuqori, faqat shu qurilmadan, oxirgi soatda"?

Bularning hammasi journald'ning ishlash tartibidan chiqadi: u matn faylga yozmaydi, balki indekslangan binary yozuvlar bazasiga yozadi, har yozuvga o'zi ishonchli metama'lumot qo'shadi va oqim, hajm va tezlikni cheklaydi. Bu darsda shu tartibni ochamiz va shu mashinada alohida journald ishga tushirib real chiqishlarni olamiz.

## Asosiy g'oya

### Manbalar va ishonchli maydonlar

`systemd-journald` bir nechta manbadan yozuv qabul qiladi (man systemd-journald):

```mermaid
flowchart LR
    A["Node.js: stdout / stderr"] -->|"stream socket /run/systemd/journal/stdout"| J["systemd-journald"]
    B["sd_journal_send, native protokol"] -->|"datagram /run/systemd/journal/socket"| J
    C["syslog(3), logger"] -->|"/dev/log"| J
    D["kernel: printk"] -->|"/dev/kmsg"| J
    J --> S["journal fayllar: /run/log/journal yoki /var/log/journal"]
    J -.-> F["forward: syslog, console, wall"]
```

Servis unit'ida `StandardOutput=` default `journal` (systemd.exec): jarayonning stdout va stderr'i `/run/systemd/journal/stdout` stream socket'iga ulanadi, va Node.js'ning `console.log` si shu yerga tushadi. Ilova ixtiyoriy ravishda native protokolni ham ishlatishi mumkin: bir datagramda bir nechta `KEY=VALUE` maydon yuboradi.

journald har yozuvga **ishonchli maydonlar** qo'shadi: `_PID`, `_UID`, `_COMM`, `_EXE`, `_SYSTEMD_UNIT`, `_BOOT_ID`, `_HOSTNAME` va boshqalar. Bularning hammasi underscore bilan boshlanadi va systemd.journal-fields hujjatiga ko'ra ularni mijoz emas, journald o'zi yuboruvchining credential'lari (kernel beradi) bo'yicha qo'yadi: ilova ularni soxtalashtira olmaydi. Underscore'siz maydonlar (`MESSAGE`, `PRIORITY`, `SYSLOG_IDENTIFIER` va ilovaning o'z maydonlari, masalan `DEVICE_ID`) tekshirilmaydi. Shu sabab `journalctl -u api` ishonchli: `_SYSTEMD_UNIT=api.service` ni faqat shu cgroup'dagi jarayon yozuvi oladi.

### Priority va strukturaviy maydonlar

`PRIORITY` syslog darajasi: 0 emerg, 1 alert, 2 crit, 3 err, 4 warning, 5 notice, 6 info, 7 debug. Stream orqali yozilganda daraja odatda info (6) bo'ladi. Ilova satr boshiga `<3>` kabi prefiks qo'ysa, journald uni daraja deb o'qiydi (sd-daemon(3), `SyslogLevelPrefix=`): shu mashinada `<4>slow query` priority 4 bilan saqlandi. Node.js'da bu eng arzon usul: `console.error("<3>db down")` (prefiks bilan, lekin xabar matni ham ko'rinadi). Boshqa maydonlar (`DEVICE_ID=gps-42`) faqat native protokol bilan keladi va keyin `journalctl DEVICE_ID=gps-42` bilan to'g'ridan-to'g'ri filtrlanadi: fayl formati har maydon bo'yicha indekslangan.

### Saqlash: volatile yoki persistent

`Storage=` (journald.conf): `volatile` faqat `/run/log/journal` (xotira, reboot'da yo'qoladi), `persistent` `/var/log/journal` (disk), `auto` (default) `/var/log/journal` katalogi mavjud bo'lsa persistent, bo'lmasa volatile. Ya'ni katalogning mavjudligi rejimni belgilaydi. Reboot'dan keyin loglarni ko'rish kerak bo'lsa, `mkdir -p /var/log/journal` qilinib journald qayta ishga tushiriladi (yoki `Storage=persistent`). Bu mashinada `/var/log/journal` bor, lekin `journalctl` 'No journal files were found' deydi: journald bu mashinada PID 1 emas va ishlamayapti.

Hajm: `SystemMaxUse=` va `RuntimeMaxUse=` default fayl tizimi hajmining 10%, `SystemKeepFree=` 15%, ikkala qiymat ham 4G bilan cheklangan (journald.conf hujjati). `MaxRetentionSec=` default 0, ya'ni vaqt bo'yicha o'chirish yo'q. Eski fayllar hajm bo'yicha o'chiriladi (vacuum).

## Chuqurroq: fayl formati, rate limit va satrlar

### Binary fayl: nega journalctl tez

Journal fayl `LPKSHHRH` signatura bilan boshlanadigan header, undan keyin obyektlar: `DATA` (bitta `KEY=VALUE`), `FIELD` (maydon nomi), `ENTRY` (DATA'larni bog'laydigan yozuv), hash jadvallar va `ENTRY_ARRAY` (tartiblangan offsetlar, binary qidiruv uchun). Muhim g'oyalar (systemd docs/JOURNAL_FILE_FORMAT):

- Har noyob `KEY=VALUE` bitta DATA obyekti bo'lib saqlanadi va uni ko'p yozuv ishlatadi: `_SYSTEMD_UNIT=api.service` bir marta yoziladi. Shu sabab "n_data" yozuvlar sonidan ancha kam bo'lishi mumkin (pastdagi misolda 61 data va 10 yozuv: journald'ning o'z xabarlari va maydonlari birgalikda).
- Hamma maydonlar bo'yicha indeks bor: `journalctl _SYSTEMD_UNIT=api.service` butun faylni skanerlamaydi, shu DATA obyektining yozuvlar ro'yxatiga o'tadi.
- Yozuvlar asosan oxiriga qo'shiladi (append-only), shuning uchun yiqilishga chidamli: yozuvchi buzilishni sezsa faylni aylantiradi va yangisini boshlaydi.
- Kattaligi 512 baytdan oshgan maydon qiymatlari default siqiladi (`Compress=`, zstd).
- Barcha vaqtlar mikrosekundda: `CLOCK_REALTIME` (devor soati) va `CLOCK_MONOTONIC`, ikkinchisi boot ID bilan birga (105-dars).

Hujjatning o'zi ham fayl formatini o'qishni emas, `journalctl -o export` yoki C API'dan foydalanishni tavsiya qiladi: format ichki va versiyalar orasida o'zgaradi. Biz bu yerda header'ni faqat mexanizmni ko'rish uchun o'qiymiz.

### Export va JSON format

`journalctl -o export` va `-o json` yozuvlarni tashqariga chiqaradi. Export formati: har yozuv `KEY=VALUE\n` satrlari, yozuvlar orasida bo'sh satr. Qiymatda yangi qator yoki boshqaruv belgisi bo'lsa, maydon "binary-safe" yoziladi: `KEY\n`, keyin 64 bitli little-endian uzunlik, keyin ma'lumot va `\n`. Ko'p satrli xabar (stack trace) shu tarzda bitta maydon bo'lib o'tadi. Ikkala format ham `__CURSOR`, `__REALTIME_TIMESTAMP` kabi qo'shimcha `__` maydonlarini beradi, ular yozuv manzili, haqiqiy maydon emas.

### Rate limiting

`RateLimitIntervalSec=` va `RateLimitBurst=` (default 30 soniyada 10000) har servis uchun alohida ishlaydi: burst oshsa, qolgan xabarlar interval tugaguncha tashlanadi va tashlangan soni haqida bitta xabar yoziladi; hujjatga ko'ra amaldagi limit bo'sh joyga qarab logarifmik ko'paytiriladi. systemd manba kodida (`journald-server.c`, v255) limit faqat yozuvda unit aniqlangan bo'lsa tekshiriladi va xabar matni `Suppressed %i messages from %s` ko'rinishida. Shu sababli rate limiting'ni bu mashinada (unit yo'q) o'lchab bo'lmadi: 100 ta xabar 20 burst bilan ham to'liq saqlandi. Amaliy xulosa: servis bo'ronli log yozsa, aynan eng kerakli (xato boshlanishi) satrlar emas, keyingilari tashlanadi, va ular topilmasligi mumkin. Xatoni log hajmi bilan emas, hisoblagich (metrika) bilan ham kuzating.

### Satrlarga bo'linish va LineMax

Stream orqali kelgan matn newline va NUL bo'yicha yozuvlarga bo'linadi; `LineMax=` (default 48K, hujjatga qarang) dan uzun satr sun'iy ravishda bo'linadi. Shuning uchun ko'p satrli stack trace stdout orqali yuborilsa, har satr alohida yozuv va ular orasiga boshqa jarayon yozuvlari kirishi mumkin. Yechimlar: bitta satrli JSON log (har yozuv bir satr, `JSON.stringify`), yoki native protokol (bitta datagramda ko'p satrli `MESSAGE`).

## Misol: alohida journald, real chiqishlar va fayl header'i

### Qanday olindi

Bu mashinada PID 1 systemd emas, lekin `systemd-journald` binary'si o'rnatilgan. Uni alohida mount namespace'da (`unshare -m`) ishga tushirdik: `/run` ga yangi `tmpfs` qo'yildi, `/etc/systemd/journald.conf` o'rniga `Storage=volatile`, `ReadKMsg=no` va `Audit=no` bilan sinov konfiguratsiyasi bind qilindi. Namespace tugagach hammasi yo'qoldi, boshqa jarayonlarga ta'sir qilmadi. Shundan keyin `systemd-cat` (stream) va kichik Python skripti (native protokol) bilan yozuvlar yubordik. Servis unit'i bo'lmagani uchun `_SYSTEMD_UNIT` maydoni yo'q, lekin boshqa maydonlar haqiqiy.

Birinchi tajriba: `systemd-cat -t l103-api -p info node stack.js`. `stack.js` bir `console.log`, bir `<4>` prefiksli `console.error` va stack trace'ni yozadi:

```js
console.log("listening on :8080");
console.error("<4>slow query 812ms");
console.error(new Error("db down").stack.split("\n").slice(0, 3).join("\n"));
```

Python skripti esa native datagram yuboradi: bitta xabar `DEVICE_ID` maydoni bilan, ikkinchisi ko'p satrli `MESSAGE` bilan (`PRIORITY=3`):

```bash
journalctl --no-pager -o short -t l103-api
```

```text
l103-api[1366]: listening on :8080
l103-api[1366]: slow query 812ms
l103-api[1366]: Error: db down
l103-api[1366]:     at Object.<anonymous> (/tmp/l103/stack.js:3:15)
l103-api[1366]:     at Module._compile (node:internal/modules/cjs/loader:1781:14)
l103-api[1373]: telemetry batch rejected
l103-api[1373]: Error: connect ECONNREFUSED 127.0.0.1:5432
                                       at TCPConnectWrap.afterConnect (node:net:1555:16)
                                       at db.connect (/srv/api/db.js:21:9)
```

(Satr boshidagi vaqt va host nomi qirqilgan.) Stdout orqali yuborilgan stack trace uch satrga bo'lindi: `Error: db down` va unga ergashgan ikki satr alohida yozuvlar bo'ldi (stream'dan jami 5 ta yozuv, PID 1366). Native protokol bilan yuborilgan ko'p satrli xabar esa bitta yozuv: uni `short` format davom satrlarini chekinish bilan ko'rsatadi (PID 1373). Aynan shu farq Muammo bo'limidagi o'n ikki alohida satr.

Filtrlash. `-p warning` (priority 4 yoki muhimroq) va `-p err`, shuningdek maydon bo'yicha qidiruv:

```bash
journalctl -t l103-api -p warning -o cat
journalctl -t l103-api -p err -o cat
journalctl DEVICE_ID=gps-42 -o cat
journalctl -F PRIORITY
```

```text
slow query 812ms
telemetry batch rejected
Error: connect ECONNREFUSED 127.0.0.1:5432
    at TCPConnectWrap.afterConnect (node:net:1555:16)
    at db.connect (/srv/api/db.js:21:9)
---
Error: connect ECONNREFUSED 127.0.0.1:5432
    at TCPConnectWrap.afterConnect (node:net:1555:16)
    at db.connect (/srv/api/db.js:21:9)
---
telemetry batch rejected
---
3
4
6
```

(Buyruqlar chiqishlari `---` bilan ajratilgan.) `-p warning` uchta yozuvni ko'rsatdi: `<4>` prefiksli satr (priority 4), `telemetry batch rejected` (4) va ko'p satrli xato (3). `-p err` faqat oxirgisini. `DEVICE_ID=gps-42` indekslangan maydon bo'yicha bitta yozuvni topdi. `-F PRIORITY` shu journal'dagi priority qiymatlarini ko'rsatadi (3, 4, 6). Stream orqali kelgan oddiy satrlar priority 6 oldi, chunki `systemd-cat -p info` shuni beradi.

### Verbose va export

`journalctl -o verbose -n 1` oxirgi yozuvning hamma maydonini beradi. Quyida ko'p satrli xatoning ba'zi maydonlari (qirqilgan):

```text
    _UID=0
    _GID=0
    _BOOT_ID=c09dca580a2e4fcb94e953e478168d03
    _HOSTNAME=vm
    SYSLOG_IDENTIFIER=l103-api
    _TRANSPORT=journal
    _PID=1373
    _COMM=python3
    _EXE=/usr/local/bin/python3.13
    _CMDLINE=python3 /tmp/l103/native.py
    MESSAGE=Error: connect ECONNREFUSED 127.0.0.1:5432
                at TCPConnectWrap.afterConnect (node:net:1555:16)
                at db.connect (/srv/api/db.js:21:9)
    PRIORITY=3
    DEVICE_ID=gps-7
```

Bu yerda ishonchli maydonlar (`_PID`, `_COMM`, `_EXE`, `_CMDLINE`, `_TRANSPORT=journal`) jarayon haqidagi ma'lumot: yuboruvchi ularni bermagan, journald qo'shgan. `PRIORITY` va `DEVICE_ID` esa mijoz maydonlari. Endi shu yozuvlar export formatida: ikkala native yozuv (893 bayt) hex ko'rinishida. Quyidagi laboratoriya uni parse qiladi: `KEY=VALUE` satrlari, `MESSAGE\n` + 8 baytlik uzunlik shaklidagi binary-safe maydonni va yozuvlar orasidagi bo'sh satrni.

```os run
const raw = os.hex(`
5f5f435552534f523d733d333830663533653133376531346665323935303234
64666439663465636464613b693d383b623d6330396463613538306132653466
6362393465393533653437383136386430333b6d3d61646235346161643b743d
363632616665636332313966643b783d62393466336439613531353164646363
0a5f5f5245414c54494d455f54494d455354414d503d31373937333537353931
3230363339370a5f5f4d4f4e4f544f4e49435f54494d455354414d503d323931
343333393530310a5f5f5345514e554d3d380a5f5f5345514e554d5f49443d33
383066353365313337653134666532393530323464666439663465636464610a
5f424f4f545f49443d6330396463613538306132653466636239346539353365
3437383136386430330a5359534c4f475f4944454e5449464945523d6c313033
2d6170690a5052494f524954593d340a4d4553534147453d74656c656d657472
792062617463682072656a65637465640a4445564943455f49443d6770732d34
320a0a5f5f435552534f523d733d333830663533653133376531346665323935
30323464666439663465636464613b693d393b623d6330396463613538306132
6534666362393465393533653437383136386430333b6d3d6164623534623733
3b743d363632616665636332316163333b783d33613939636533306532666633
6236660a5f5f5245414c54494d455f54494d455354414d503d31373937333537
3539313230363539350a5f5f4d4f4e4f544f4e49435f54494d455354414d503d
323931343333393639390a5f5f5345514e554d3d390a5f5f5345514e554d5f49
443d333830663533653133376531346665323935303234646664396634656364
64610a5f424f4f545f49443d6330396463613538306132653466636239346539
3533653437383136386430330a5359534c4f475f4944454e5449464945523d6c
3130332d6170690a4d4553534147450a88000000000000004572726f723a2063
6f6e6e6563742045434f4e4e52454655534544203132372e302e302e313a3534
33320a20202020617420544350436f6e6e656374577261702e6166746572436f
6e6e65637420286e6f64653a6e65743a313535353a3136290a20202020617420
64622e636f6e6e65637420282f7372762f6170692f64622e6a733a32313a3929
0a5052494f524954593d330a4445564943455f49443d6770732d370a0a
`);

function parseExport(b: Uint8Array): Record<string, string>[] {
  const entries: Record<string, string>[] = [];
  let cur: Record<string, string> = {};
  let i = 0;
  while (i < b.length) {
    if (b[i] === 10) { entries.push(cur); cur = {}; i++; continue; } // bo'sh satr: yozuv tugadi
    const nl = b.indexOf(10, i);
    const line = os.ascii(b.slice(i, nl));
    const eq = line.indexOf("=");
    if (eq >= 0) { cur[line.slice(0, eq)] = line.slice(eq + 1); i = nl + 1; continue; }
    // binary-safe maydon: nom, \\n, u64 (little-endian) uzunlik, ma'lumot, \\n
    const r = new os.Reader(b, nl + 1, { little: true });
    const size = r.u64n();
    cur[line] = os.ascii(r.take(size));
    i = r.offset + 1;
  }
  return entries;
}

const entries = parseExport(raw);
console.log("hajm:", raw.length, "bayt, yozuvlar:", entries.length);
os.table(entries.map((e) => ({
  seq: e.__SEQNUM, priority: e.PRIORITY, device: e.DEVICE_ID,
  "xabar (1-satr)": e.MESSAGE.split("\n")[0], satrlar: e.MESSAGE.split("\n").length,
})));

// Xuddi shu xabar stdout stream orqali kelsa: newline bo'yicha bo'linadi
const stack = entries[1].MESSAGE;
console.log("native: 1 yozuv; stream:", stack.split("\n").length, "yozuv");
```

```text
hajm: 893 bayt, yozuvlar: 2
 seq | priority | device | xabar (1-satr)                             | satrlar
-----+----------+--------+--------------------------------------------+---------
 8   | 4        | gps-42 | telemetry batch rejected                   | 1
 9   | 3        | gps-7  | Error: connect ECONNREFUSED 127.0.0.1:5432 | 3
native: 1 yozuv; stream: 3 yozuv
```

Parser ikki holatni ajratadi: satrda `=` bo'lsa matn maydon, bo'lmasa maydon nomi, undan keyin uzunlik va bayt ma'lumot. Ikkinchi yozuvda `MESSAGE` 136 bayt (`0x88`) va ichida ikkita yangi qator: shu tufayli u binary-safe yozilgan, `parseExport` esa uni bitta maydon sifatida qaytardi. Ikkala yozuvda `__SEQNUM` 8 va 9: journald har yozuvga fayl ichidagi ketma-ket raqam beradi.

### Fayl header'i bayt-bayt

Sinov journal'ining fayli (`system.journal`, 8 MiB) ning birinchi 272 bayti `LPKSHHRH` signaturasi bilan boshlanadi. Quyida shu header: faqat `file_id`, `machine_id` va boot/seqnum ID'lari nollar bilan almashtirilgan (identifikatorlarni oshkor qilmaslik uchun), qolgan baytlar o'zgartirilmagan. Laboratoriya `Header` strukturasini (systemd docs bo'yicha) maydonma-maydon o'qiydi:

```os run
const hdr = os.hex(`
4c504b5348485248020000001c00000000000000000000000000000000000000
0000000000000000000000000000000000000000000000000000000000000000
0000000000000000000000000000000000000000000000001001000000000000
f0fe7f0000000000001600000000000000b02c00000000002001000000000000
d01400000000000008f22c000000000093000000000000000a00000000000000
0a000000000000000100000000000000a8d02c00000000005d4cb2ecaf620600
6ac9d1ecaf6206001afac4ad000000003d000000000000002300000000000000
0000000000000000270000000000000000000000000000000100000000000000
c0e42c000600000008f22c0000000000
`);
const r = new os.Reader(hdr, 0, { little: true });
const sig = os.ascii(r.take(8));
const compat = r.u32(), incompat = r.u32(), state = r.u8();
r.skip(7); r.skip(64); // reserved va to'rtta 128-bitli ID (nollangan)
const f: Record<string, number> = {};
for (const k of ["header_size", "arena_size", "data_hash_table_offset", "data_hash_table_size", "field_hash_table_offset",
  "field_hash_table_size", "tail_object_offset", "n_objects", "n_entries", "tail_entry_seqnum", "head_entry_seqnum",
  "entry_array_offset", "head_entry_realtime", "tail_entry_realtime", "tail_entry_monotonic", "n_data", "n_fields",
  "n_tags", "n_entry_arrays", "data_hash_chain_depth", "field_hash_chain_depth"]) f[k] = r.u64n();
const iso = (us: number) => new Date(us / 1000).toISOString();

console.log("signatura:", sig, "| state:", ["OFFLINE", "ONLINE", "ARCHIVED"][state]);
console.log("compatible_flags:", compat, "(TAIL_ENTRY_BOOT_ID =", (compat & 2) !== 0, ")");
console.log("incompatible_flags: 0x" + incompat.toString(16),
  ["", "XZ", "LZ4", "", "KEYED-HASH", "", "", "", "ZSTD", "", "", "", "", "", "", "", "COMPACT"]
    .map((n, bit) => (n && (incompat & bit) === bit ? n : "")).filter(Boolean).join(" "));
console.log("fayl hajmi = header_size + arena_size =", f.header_size + f.arena_size, "bayt (", os.human(f.header_size + f.arena_size), ")");
os.table([
  { maydon: "n_entries", qiymat: f.n_entries }, { maydon: "n_data", qiymat: f.n_data }, { maydon: "n_fields", qiymat: f.n_fields },
  { maydon: "n_objects", qiymat: f.n_objects }, { maydon: "n_entry_arrays", qiymat: f.n_entry_arrays },
  { maydon: "seqnum (bosh..oxir)", qiymat: `${f.head_entry_seqnum}..${f.tail_entry_seqnum}` },
  { maydon: "data hash jadval (yacheyka)", qiymat: f.data_hash_table_size / 16 },
  { maydon: "field hash jadval (yacheyka)", qiymat: f.field_hash_table_size / 16 },
  { maydon: "birinchi yozuv", qiymat: iso(f.head_entry_realtime) },
  { maydon: "oxirgi yozuv", qiymat: iso(f.tail_entry_realtime) },
]);
```

```text
signatura: LPKSHHRH | state: OFFLINE
compatible_flags: 2 (TAIL_ENTRY_BOOT_ID = true )
incompatible_flags: 0x1c KEYED-HASH ZSTD COMPACT
fayl hajmi = header_size + arena_size = 8388608 bayt ( 8.0M )
 maydon                       | qiymat
------------------------------+--------------------------
 n_entries                    | 10
 n_data                       | 61
 n_fields                     | 35
 n_objects                    | 147
 n_entry_arrays               | 39
 seqnum (bosh..oxir)          | 1..10
 data hash jadval (yacheyka)  | 183040
 field hash jadval (yacheyka) | 333
 birinchi yozuv               | 2026-12-15T17:59:50.170Z
 oxirgi yozuv                 | 2026-12-15T17:59:52.234Z
```

Header'ni haqiqiy `journalctl --header` bilan solishtirdik (shu fayl ustida): u `State: OFFLINE`, `Compatible flags: TAIL_ENTRY_BOOT_ID`, `Incompatible flags: COMPRESSED-ZSTD KEYED-HASH COMPACT`, `Header size: 272`, `Arena size: 8388336`, `Entry objects: 10`, `Data objects: 61`, `Field objects: 35`, `Entry array objects: 39`, `Head sequential number: 1`, `Tail sequential number: 10` deb yozdi: laboratoriya o'qigan qiymatlar bilan bir xil. Hash jadval o'lchamlari ham mos: `journalctl` "Data hash table size: 183040" va "Field hash table size: 333" desa, baytlardagi 2928640 va 5328 ni 16 ga (har yacheyka hajmi) bo'lganda shu sonlar chiqadi. 10 ta yozuv uchun 61 ta noyob DATA va 35 ta FIELD: journald'ning o'zi ham yozadi (ishga tushganda va to'xtaganda), shuning uchun yozuvlar ko'proq maydonli. `state` baytining OFFLINE ekani journald toza to'xtatilganini bildiradi; yozish paytida u ONLINE bo'ladi va `SyncIntervalSec=` (default 5 daqiqa) dan keyin yoki CRIT va undan yuqori yozuvdan so'ng darhol diskka sinxronlanib OFFLINE ga qaytadi.

### Mashq: journalctl filtri

`query` funksiyasini yozing: starter faqat `identifier` ni tekshiradi, `priority` va `matches` ni e'tiborsiz qoldiradi.

```os run
// journal yozuvi: maydon nomi -> qiymat (hammasi matn).
type Entry = Record<string, string>;
type Query = {
  priority?: number;     // -p: shu daraja yoki undan muhimroq (raqami kichik yoki teng)
  identifier?: string;   // -t: SYSLOG_IDENTIFIER
  matches?: string[];    // "KEY=VALUE": bir maydon takrorlansa YOKI, har xil maydonlar VA
  last?: number;         // -n: filtrdan keyingi oxirgi N yozuv
};

function query(entries: Entry[], q: Query): Entry[] {
  let out = entries.filter((e) => {
    if (q.identifier !== undefined && e.SYSLOG_IDENTIFIER !== q.identifier) return false;
    // TODO: priority (-p) va matches (KEY=VALUE) qoidalari
    return true;
  });
  if (q.last !== undefined) out = out.slice(Math.max(0, out.length - q.last));
  return out;
}

const log: Entry[] = [
  { SYSLOG_IDENTIFIER: "api", PRIORITY: "6", MESSAGE: "listening", DEVICE_ID: "gps-1" },
  { SYSLOG_IDENTIFIER: "api", PRIORITY: "3", MESSAGE: "db down", DEVICE_ID: "gps-2" },
  { SYSLOG_IDENTIFIER: "worker", PRIORITY: "4", MESSAGE: "slow job", DEVICE_ID: "gps-2" },
];
console.log(query(log, { priority: 4 }).map((e) => e.MESSAGE));
```

```os test
const L: Entry[] = [
  { SYSLOG_IDENTIFIER: "api", PRIORITY: "6", MESSAGE: "a", DEVICE_ID: "gps-1" },
  { SYSLOG_IDENTIFIER: "api", PRIORITY: "3", MESSAGE: "b", DEVICE_ID: "gps-2" },
  { SYSLOG_IDENTIFIER: "worker", PRIORITY: "4", MESSAGE: "c", DEVICE_ID: "gps-2" },
  { SYSLOG_IDENTIFIER: "api", PRIORITY: "4", MESSAGE: "d", DEVICE_ID: "gps-7", BATCH: "9" },
  { SYSLOG_IDENTIFIER: "api", MESSAGE: "e" },
];
const msgs = (q: Query) => query(L, q).map((e) => e.MESSAGE).join("");
check("-p 4: priority 4 va undan muhimroq (PRIORITY yo'q yozuv kirmaydi)", () => msgs({ priority: 4 }) === "bcd");
check("-p 3 va -t api: faqat b", () => msgs({ priority: 3, identifier: "api" }) === "b");
check("bir maydon takrori YOKI: DEVICE_ID=gps-1 yoki gps-7", () => msgs({ matches: ["DEVICE_ID=gps-1", "DEVICE_ID=gps-7"] }) === "ad");
check("har xil maydonlar VA: DEVICE_ID=gps-2 va SYSLOG_IDENTIFIER=worker", () =>
  msgs({ matches: ["DEVICE_ID=gps-2", "SYSLOG_IDENTIFIER=worker"] }) === "c");
check("-n 2 filtrdan keyin oxirgi ikkitasini asl tartibda qaytaradi", () => msgs({ identifier: "api", last: 2 }) === "de");
check("qiymatda '=' bo'lsa faqat birinchisi bo'luvchi: MESSAGE=a=b", () =>
  query([{ MESSAGE: "a=b", PRIORITY: "6" }, { MESSAGE: "a", PRIORITY: "6" }], { matches: ["MESSAGE=a=b"] }).length === 1);
```

Starter'da `matches` e'tiborga olinmaydi, shuning uchun YOKI va VA testlari yiqiladi. `priority` uchun `Number(e.PRIORITY) <= q.priority` yetarli (raqamlar teskari: 0 eng muhim).

## Qachon qo'llamaslik kerak

- **journald'ni yuqori hajmli ilova loglari uchun yagona saqlash qilmang.** Rate limit va hajm limiti tufayli xabarlar tashlanadi; ko'p servisli sistemada qidirish markazlashgan tizimga (Loki, Elasticsearch) yuborilishi kerak. journald'ni yig'ish nuqtasi (agent o'qiydi) sifatida ishlating.
- **Ko'p satrli xabarni stdout orqali yubormang.** Bir yozuv kerak bo'lsa, JSON'ni bitta satrga yozing (`JSON.stringify`, stack ichidagi yangi qator `\n` bo'lib qochadi) va tahlilchi tarafida `-o json` ishlating.
- **Sirlar va shaxsiy ma'lumotni logga yozmang.** Journal fayllari o'qiladi (`systemd-journal`, `adm` guruhlari), Seal faqat o'zgartirishni aniqlaydi, yashirmaydi. Log tizimi parollar va tokenlar uchun joy emas.
- **`journalctl` matn chiqishini skriptda parse qilmang.** Format versiyaga bog'liq. Skript uchun `-o json` yoki `-o export`.
- **Persistent journal'ni cheksiz qoldirmang.** Kichik disklarda `SystemMaxUse=` ni aniq qo'ying: default 10% (4G gacha) kichik diskda ham sezilarli. Aksincha, `Storage=volatile` serverda reboot'dan keyin tekshiruvni imkonsiz qiladi.
- **Xatoni faqat log hajmi bo'yicha kuzatmang.** Rate limit ostida xato soni hajmga to'g'ri kelmaydi: tashlangan xabarlar haqidagi `Suppressed` yozuvini ham qidiring.
- **Konteynerda journald odatda yo'q.** Konteyner stdout'i runtime log driver'iga ketadi (Kubernetes'da kubelet va `kubectl logs`); journald hostda qoladi.

## Production'da

- **Tez-tez so'raladigan so'rovlar:** `journalctl -u api -b` (shu boot), `-p err -b` (xatolar), `--since "1 hour ago"`, `-f` (davomli kuzatish), `-u api -o json | jq` (strukturaviy tahlil), `-k` (kernel xabarlari, 110-dars). Maydon bo'yicha: `journalctl _PID=1234`, `journalctl DEVICE_ID=gps-7`.
- **Hajm:** `journalctl --disk-usage` (bu mashinadagi sinov journal uchun "Archived and active journals take up 8.0M in the file system."), `journalctl --vacuum-size=500M` yoki `--vacuum-time=7d`, doimiy limit uchun `SystemMaxUse=` va `MaxRetentionSec=`.
- **Persistent yoqish:** `mkdir -p /var/log/journal` va journald'ni qayta ishga tushirish (yoki `Storage=persistent`). Reboot'lar ro'yxati: `journalctl --list-boots`; oldingi boot: `journalctl -b -1`.
- **Butunlik:** `journalctl --verify` fayllarni tekshiradi; Seal (FSS) uchun `--setup-keys` kerak va faqat persistent fayllarga tegishli.
- **Rate limit belgisi:** log orasida `Suppressed N messages from <unit>`. Yechim: ilovada log hajmini kamaytirish yoki ehtiyotkorlik bilan `RateLimitBurst=` oshirish (unit darajasida `LogRateLimitIntervalSec=`/`LogRateLimitBurst=` ham bor).
- **Ilova uchun amaliy qoida:** JSON satr yoki `<n>` prefiksi, `SYSLOG_IDENTIFIER=` ni unit'da aniq qo'ying, har yozuvda so'rov ID'si bo'lsin.

## Xulosa

- journald stdout/stderr, native datagram, syslog va kernel xabarlarini qabul qiladi, har yozuvga `_PID`, `_SYSTEMD_UNIT` kabi ishonchli maydonlarni o'zi qo'shadi, mijoz ularni soxtalashtira olmaydi.
- Stdout stream newline bo'yicha yozuvlarga bo'linadi: ko'p satrli stack trace bir necha yozuv bo'ladi (shu mashinada o'lchandi). Bitta yozuv uchun native protokol yoki bir satrli JSON.
- `Storage=auto` `/var/log/journal` bo'lsa persistent, bo'lmasa volatile. Hajm default fayl tizimining 10% (4G gacha); `--vacuum-size` va `SystemMaxUse=` bilan boshqariladi.
- Fayl formati indekslangan, append-only va maydon DATA'lari umumiy: `journalctl DEVICE_ID=...` tez. Header bayt-bayt o'qildi va `journalctl --header` bilan mos keldi.
- `journalctl` filtrlari: `-p` shu daraja va muhimroq, bir maydon takrori YOKI, har xil maydonlar VA. Skriptlar uchun `-o json` yoki `-o export`.
- Rate limit har servis uchun (default 30 soniyada 10000) va muhim satrlarni tashlab yuborishi mumkin; bu mashinada unit yo'qligi uchun o'lchanmadi, hujjat va manba kodi bo'yicha.
