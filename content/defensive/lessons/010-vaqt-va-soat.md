---
n: 10
slug: vaqt-va-soat
title: "Vaqt: NTP, UTC, vaqt mintaqasi va soat og'ishi"
summary: "Timeline nega noto'g'ri soatdan buziladi: NTP offset va delay formulasi, RFC 3339 ko'rinishi, mintaqasiz loglar va satr sifatida saralash tuzog'i. Laboratoriyada 17 daqiqa orqada qolgan ish stansiyasi hodisalar tartibini ag'daradi, keyin tarmoq yozuvlari orqali og'ish o'lchanadi va tuzatiladi."
duration: 45
sources:
  - id: rfc-9557
    note: "Z belgisining yangilangan ma'nosi: UTC ma'lum, mahalliy siljish noma'lum"
  - id: rfc-5905
    note: "NTPv4: stratum tushunchasi, to'rt vaqt belgisidan offset va delay hisobi, soat sinxronlanmaganligini bildiruvchi leap indicator"
  - id: rfc-3339
    note: "Internet vaqt formati, Z va -00:00 ma'nosi, satr sifatida saralash shartlari (5.1)"
  - id: chrony
    note: "chronyc tracking va sources chiqishi, makestep direktivasi: sekin tuzatish va sakrash"
  - id: nist-800-92
    note: "Log vaqtidagi nomuvofiqlik va manbalar soatini NTP bilan moslashtirish tavsiyasi"
  - id: rfc-3164
    note: "Eski syslog vaqti mahalliy, yil va mintaqasiz"
  - id: cs-logging
    note: "Hodisa vaqti va yozilgan vaqt farq qilishi mumkinligi"
  - id: man-journal-fields
    note: "journald yozuvlari maydonlari, shu jumladan vaqt maydonlarining ma'nosi"
  - id: nginx-log
    note: "$time_local va $time_iso8601 o'zgaruvchilari mahalliy vaqtni yozadi"
  - id: man-ausearch
    note: "Audit yozuvlari msg=audit(epoch.ms:seriya) bilan boshlanadi"
  - id: ms-event-4624
    note: "Hodisa XML misolida TimeCreated SystemTime UTC (Z) ko'rinishida"
quiz:
  - q: "Mijoz NTP so'rovida `offset = +12 s`, `delay = 8 ms` oldi. Bu nimani anglatadi?"
    options:
      - "Mijoz soati serverdan 12 soniya oldinda, uni orqaga surish kerak"
      - "Server soati mijoznikidan 12 soniya oldinda, ya'ni mijoz orqada qolgan"
      - "So'rov va javobning borib-kelish vaqti jami 12 soniya"
      - "Haqiqiy og'ish 8 ms, 12 soniya esa asimmetrik yo'l xatosi"
    answer: 1
    explain: "RFC 5905 da offset server soatining mijoznikiga nisbatan farqi. Musbat qiymat server oldinda, mijoz orqada degani. Delay esa tarmoqdagi borib-kelish vaqti, og'ish emas."
  - q: "Ikki log satri: `2026-03-10T09:00:00+05:00` va `2026-03-10T06:00:00Z`. Qaysi biri oldin yuz bergan?"
    options:
      - "Ikkinchisi, chunki 06 soni 09 dan kichik"
      - "Bir vaqtda"
      - "Birinchisi: u UTC bo'yicha 04:00, ikkinchisi 06:00"
      - "Mintaqa turlicha bo'lgani uchun solishtirib bo'lmaydi"
    answer: 2
    explain: "+05:00 ni ayirsak birinchisi 04:00Z. Satr sifatida saralash bu yerda noto'g'ri natija beradi, chunki RFC 3339 bunday saralashni faqat bir xil mintaqa va bir xil kasr uzunligida kafolatlaydi."
  - q: "Bitta host soati 17 daqiqa orqada ekani hodisadan keyin aniqlandi. To'g'ri ish qaysi?"
    options:
      - "Xom logni o'zgartirmay, og'ishni hujjatlab, tahlil nusxasida tuzatish"
      - "Xom logdagi vaqtni 17 daqiqaga surib saqlash, eskisini o'chirish"
      - "Shu hostning hamma logini ishonchsiz deb timeline'dan chiqarish"
      - "Hostni qayta yuklash: NTP soatni ham, eski yozuvlarni ham tuzatadi"
    answer: 0
    explain: "Xom dalil o'zgarmaydi (95-dars). Og'ish, qanday o'lchangani va qaysi oraliqqa tegishliligi yoziladi, tuzatish tahlil bosqichida qo'llanadi. Qayta yoqish dalilni yo'qotishi mumkin."
  - q: "Soat og'ishini tarmoq yozuvlari juftligidan o'lchashda nega bitta juftlik emas, mediana olinadi?"
    options:
      - "Mediana tarmoq asimmetriyasi xatosini butunlay yo'q qiladi"
      - "RFC 5905 og'ish o'lchovida aynan medianani talab qiladi"
      - "O'rtacha bilan natija bir xil, mediana faqat hisoblashga oson"
      - "Adashgan yoki kechikkan juftliklar medianani kam buzadi"
    answer: 3
    explain: "Juftlash evristik: boshqa ulanish adashib bog'lanishi yoki yozuv kechikishi mumkin. Mediana bitta katta xatoni natijaga singdirmaydi (29-darsda baseline uchun ham shu fikr)."
  - q: "`Mar 10 09:00:02 app01 sshd[11]: ...` satridan nimani bilib bo'lmaydi?"
    options:
      - "Oy va kunni"
      - "Soat, daqiqa va soniyani"
      - "Yil va vaqt mintaqasini"
      - "Host nomini"
    answer: 2
    explain: "RFC 3164 vaqti `Mmm dd hh:mm:ss` shaklida: yil ham, mintaqa ham yo'q. Yig'ish bosqichi ularni taxmin qiladi yoki qo'shadi, taxmin esa xato bo'lishi mumkin."
  - q: "SIEM'da hodisalar `ingest` vaqti bo'yicha saralangan. Qachon bu noto'g'ri xulosa beradi?"
    options:
      - "Manba soati sinxron bo'lib, yozuvlar SIEM'ga kechikmay kelayotganda"
      - "Manba uzilib, buferdagi eski hodisalarni birdan yuborganda"
      - "Manba mahalliy ofset bilan yozib, SIEM uni to'g'ri o'girganda"
      - "Hodisalar bitta hostdan uzluksiz va tartib bilan kelganda"
    answer: 1
    explain: "Ingest vaqti hodisa qachon yetib kelganini aytadi. Uzilishdan keyin eski hodisalar bir daqiqada keladi. Ikkala vaqtni alohida saqlang (19-dars)."
task:
  title: "Tarmoq yozuvlaridan soat og'ishini o'lchash"
  prompt: |
    `drift(logons, flows)` funksiyasini yozing. `logons` - hostning o'z soati bilan yozilgan 4624 hodisalari (`host`, `t`, `src`). `flows` - tarmoq sensori soati bilan yozilgan ulanishlar (`t`, `src`, `dst`).

    Har logon uchun shu `src` dan shu hostning IP'siga (`soc.asset(host).ip`) ketgan, vaqt jihatidan eng yaqin flow'ni toping va `logon.t - flow.t` farqini oling. Har host uchun farqlar **medianasini** (butun soniyaga yaxlitlab) qaytaring: `Record<string, number>`. Musbat qiymat host soati oldinda ekanini bildiradi. Juftlik topilmasa host natijaga kirmaydi. Flow'lar orasidan faqat 3600 soniyadan yaqinroq bo'lganlari olinadi.
  lang: ts
  starter: |
    type Rec = { t: number; host?: string; src?: string; dst?: string };

    function drift(logons: Rec[], flows: Rec[]): Record<string, number> {
      const out: Record<string, number> = {};
      // TODO: har host uchun eng yaqin flow bilan farqlar medianasi
      for (const l of logons) out[l.host!] = 0;
      return out;
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, noise: 0, scenarios: ["lateral-ransomware"] });
    const logons = soc.logs.skew(day.of("windows").filter((e) => e.data.EventID === 4624), { fs01: 95 });
    console.log(drift(logons, day.of("flow")));
  solution: |
    type Rec = { t: number; host?: string; src?: string; dst?: string };

    function drift(logons: Rec[], flows: Rec[]): Record<string, number> {
      const diffs = new Map<string, number[]>();
      for (const l of logons) {
        const ip = soc.asset(l.host!)?.ip;
        let best: number | undefined;
        for (const f of flows) {
          if (f.src !== l.src || f.dst !== ip) continue;
          const d = l.t - f.t;
          if (Math.abs(d) < 3600 && (best === undefined || Math.abs(d) < Math.abs(best))) best = d;
        }
        if (best === undefined) continue;
        if (!diffs.has(l.host!)) diffs.set(l.host!, []);
        diffs.get(l.host!)!.push(best);
      }
      const out: Record<string, number> = {};
      for (const [host, list] of diffs) {
        const s = [...list].sort((a, b) => a - b);
        const mid = Math.floor(s.length / 2);
        out[host] = Math.round(s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2);
      }
      return out;
    }

    const day = soc.day({ date: "2026-03-10", seed: 7, noise: 0, scenarios: ["lateral-ransomware"] });
    const logons = soc.logs.skew(day.of("windows").filter((e) => e.data.EventID === 4624), { fs01: 95 });
    console.log(drift(logons, day.of("flow")));
  solutionNotes: |
    - Juftlash uchun uchta shart: bir xil manba, to'g'ri manzil va vaqt yaqinligi. Faqat vaqt yaqinligi boshqa ulanishni tortib oladi.
    - Mediana bitta adashgan juftlikni bostiradi.
    - Usulning chegarasi: og'ish juftlar orasidagi haqiqiy kechikishdan katta bo'lsa ishonchli, ulanishlar juda zich bo'lsa eng yaqin juft noto'g'ri bo'lishi mumkin. NTP o'lchovi bor bo'lsa, u ustun.
  checklist:
    - "faqat shu manbadan shu hostga ketgan flow'lar juftlanadi"
    - "farqlar medianasi olinadi"
    - "musbat qiymat host oldinda degani"
    - "juftlik bo'lmasa host natijaga kirmaydi"
---

## Muammo

Tahlilchi phishing holatini tekshiryapti va ish stansiyasi `ws-117` loglarini pochta loglari bilan yonma-yon qo'yadi. Rasm g'alati: shubhali jarayon xat kelishidan oldin ishga tushgan. U "xat bu yerda aloqasiz, zararli fayl ilgariroq kelgan ekan" deb yozishga tayyor. Aslida esa ish stansiyasi soati orqada qolgan va hodisalar tartibi teskari ko'rinyapti.

Vaqt log yozuvining eng ko'p ishlatiladigan va eng kam tekshiriladigan maydoni. Timeline, korrelyatsiya, "muvaffaqiyatli kirish urinishlardan keyin keldi" degan xulosa, hammasi soatlar mosligiga tayanadi. NIST SP 800-92 ham buni ochiq muammo deb qayd etadi: manba soati noto'g'ri bo'lsa, yozuvdagi vaqt ham noto'g'ri bo'ladi va bir nechta hostni birga tahlil qilish qiyinlashadi.

## Asosiy g'oya

### Soat nega og'adi va NTP nima qiladi

Kompyuter soati kvars generatorining chastotasiga tayanadi, generator esa ideal emas: har soniya biroz tez yoki sekin yuradi. Tuzatilmasa farq yig'ilib boradi. Virtual mashina to'xtatib qo'yilsa yoki BIOS soati mahalliy vaqtda saqlansa, birdan katta sakrash ham bo'ladi.

**NTP** (RFC 5905) soatni tarmoqdagi etalonga moslaydi. Manbalar **stratum** bo'yicha darajalanadi: stratum 1 server etalon soatga (masalan GPS) bevosita ulangan, undan vaqt olgan server stratum 2 va hokazo. Raqam oshgan sari aniqlik odatda pasayadi.

Har so'rovda to'rt vaqt yoziladi: `t1` mijoz yubordi, `t2` server oldi, `t3` server javob yubordi, `t4` mijoz oldi. Bundan:

```text
offset = ((t2 - t1) + (t3 - t4)) / 2     server soati minus mijoz soati
delay  = (t4 - t1) - (t3 - t2)           tarmoqda borib-kelish vaqti
```

Formula yo'lning ikki tomoni teng deb faraz qiladi. So'rov 200 ms, javob 20 ms yursa, offset xatosi farqning yarmiga, ya'ni 90 ms ga teng bo'ladi. Umumiy qoida: offset xatosi `delay / 2` dan oshmaydi. Shuning uchun yaqin va barqaror kechikishli manba uzoqdagidan yaxshiroq.

### Vaqt formati: RFC 3339 va UTC

Loglarda vaqtni bitta ko'rinishda saqlash kerak: RFC 3339, iloji bo'lsa UTC.

```text
2026-03-10T04:00:02.500Z          UTC
2026-03-10T09:00:02+05:00         Toshkent, aynan shu lahza
2026-03-10T04:00:02-00:00         UTC ma'lum, mahalliy ofset noma'lum
```

`+00:00` UTC'ni afzal nuqta deb belgilaydi, `-00:00` esa UTC vaqti ma'lum, lekin yozuvchining mahalliy ofseti noma'lum degani. `Z` RFC 3339 da `+00:00` bilan bir ma'noda edi, uni yangilagan RFC 9557 esa `Z` ga `-00:00` ma'nosini berdi. Uchalasi ham bir xil lahzani ko'rsatadi, farq faqat mahalliy ofset haqidagi ma'lumotda. Mintaqa umuman yozilmagan `2026-03-10 09:00:02` satri eng yomon holat: uni kim, qaysi mintaqada yozganini taxmin qilasiz.

RFC 3339 satrlarini matn sifatida saralash faqat shartlar bajarilganda to'g'ri natija beradi: hammasi bir xil mintaqa belgisi bilan va kasr soniyalar soni bir xil bo'lsa. Aralash formatda avval vaqtga aylantiring, keyin saralang.

Eski syslog (RFC 3164) formati `Mar 10 09:00:02` ko'rinishida: mahalliy vaqt, yil ham, mintaqa ham yo'q. Yig'uvchi yilni va ofsetni o'zi qo'shadi, noto'g'ri sozlansa butun manba 5 soatga siljib qoladi (11-dars).

## Chuqurroq: o'lchash, kuzatish va ikki xil vaqt

### chrony bilan holatni ko'rish

Linux'da `chrony` keng ishlatiladigan NTP mijozi. Holatni ikki buyruq ko'rsatadi:

```bash
chronyc tracking
chronyc sources -v
```

`tracking` chiqishida `Stratum`, `System time` (NTP soati bilan tizim soati orasidagi joriy farq) va `Last offset` qatorlariga qarang. `sources` qaysi manbalardan vaqt olinayotganini ko'rsatadi. `chrony` odatda soatni asta-sekin tezlashtirib yoki sekinlashtirib tuzatadi, chunki sakrash ayrim dasturlarni buzadi. Katta farqni darhol sakratish uchun `makestep` direktivasi bor, masalan `makestep 0.1 3`: farq 0.1 soniyadan katta bo'lsa, faqat dastlabki uch yangilanishda sakratiladi.

SOC uchun xulosa: soat og'ishi monitoring qilinadigan ko'rsatkich. Og'ish chegaradan oshgan host va NTP'dan vaqt olmayotgan host jim qolgan log manbasi bilan bir toifada (30-dars). NTP paketlaridagi leap indicator qiymati `3` server soati sinxronlanmaganini bildiradi.

### Hodisa vaqti va qabul vaqti

Har yozuvda kamida ikki vaqt bo'lishi foydali:

| Vaqt | Kim qo'yadi | Nimani aytadi | Muammo |
|---|---|---|---|
| Hodisa vaqti | manba hosti | voqea qachon bo'lgan | manba soati noto'g'ri bo'lishi mumkin |
| Qabul (ingest) vaqti | yig'uvchi yoki SIEM | yozuv qachon yetib kelgan | bufer va uzilishdan keyin kechikadi |

OWASP ham hodisa vaqti va yozilgan vaqt farq qilishi mumkinligini eslatadi, masalan qurilma vaqti-vaqti bilan ulansa. Ikki vaqt farqi foydali signal: manba doim 5 soat farq bersa mintaqa noto'g'ri, birdan minglab hodisa bir daqiqada kelsa bufer bo'shayapti (19-dars).

### Har manba vaqtni o'zicha yozadi

Korrelyatsiyadan oldin har manbaning vaqt ko'rinishini bilish kerak. Parser shu farqni yo'qotmasdan bitta formatga keltiradi.

| Manba | Ko'rinish | Diqqat qilinadigan joy |
|---|---|---|
| RFC 3164 syslog | `Mar 10 09:00:02` | yil va mintaqa yo'q |
| nginx `$time_local` | `10/Mar/2026:09:00:02 +0500` | mahalliy vaqt, ofset bilan |
| auditd | `msg=audit(1773115202.000:2401)` | Unix epoch soniyasi va millisekund |
| journald `__REALTIME_TIMESTAMP` | mikrosoniyadagi son | journal yozuvni **qabul qilgan** vaqt, UTC epoch |
| Windows Event XML `SystemTime` | `2026-03-10T04:00:02.000000Z` | UTC; Event Viewer esa mahalliy vaqtda ko'rsatadi |

journald uchun nozik joy: `__REALTIME_TIMESTAMP` xabar jurnalga kelgan lahza. Manbaning o'z vaqti ma'lum va farqli bo'lsa, u `_SOURCE_REALTIME_TIMESTAMP` maydonida turadi.

Tahlilda eng ko'p uchraydigan xato ofsetni ikki marta qo'llash yoki umuman qo'llamaslik. Belgisi aniq: ikki manba orasida rosa 5 soatlik (yoki boshqa butun soatli) farq. Bunday farq soat og'ishi emas, parser sozlamasi. Og'ish esa odatda soniya va daqiqalarda, butun songa teng bo'lmagan qiymatlarda ko'rinadi.

### NTP ham ishonch so'raydi

NTP himoyaning bir qismi: hamma host bitta noto'g'ri manbadan vaqt olsa, loglar o'zaro mos, lekin tashqi dunyoga (mijoz xabari, bank yozuvi, cloud loglari) nisbatan siljigan bo'ladi. Shuning uchun tashkilot bir nechta mustaqil manbadan vaqt oladigan ichki serverlarga tayanadi, stansiyalar va serverlar faqat shulardan sinxronlanadi. Kim NTP sozlamasini o'zgartirishi mumkinligi ham nazorat qilinadi: soatni surish loglarni chalkashtiradigan o'zgarish, shuning uchun u o'zi ham log qilinadigan hodisa bo'lsin. Domen muhitida Windows stansiyalari vaqtni domen ierarxiyasidan oladi, lekin aniq sozlamani o'z muhitingizda tekshiring.

### Hodisadan keyin tuzatish

Tergov paytida og'ish topilsa, xom log o'zgartirilmaydi. Yozib qo'yiladi: qaysi host, qancha og'ish, qanday o'lchangan (NTP holati yoki yozuvlar juftligi), qaysi oraliqqa tegishli. Tahlil nusxasida tuzatish qo'llanadi va hisobotda ko'rsatiladi (102-dars). Og'ish vaqt bo'yicha o'zgargan bo'lsa, bitta raqam yetmaydi.

### Tartib har doim ham aniqlanmaydi

Ikki host soatining noaniqligi 2 soniya bo'lsa, ular yozgan va orasi 0.5 soniya bo'lgan ikki hodisaning tartibini loglardan bilib bo'lmaydi. Bunday juftlikni "bir vaqtda" deb oling va sabab-oqibatni boshqa dalildan qidiring: so'rov identifikatori, jarayonning ota-bola bog'lanishi, bitta hostning o'z ketma-ketlik raqami. Bitta host ichidagi tartib (masalan `EventRecordID` yoki audit seriya raqami) soat o'zgarsa ham saqlanadi, shuning uchun vaqt sakrashini aniqlashga ham yordam beradi: raqam oshib, vaqt orqaga ketgan bo'lsa, soat o'zgartirilgan.

## Misol: soat noto'g'ri bo'lsa

> **Ta'lim maqsadida.** Phishing va domen ichida tarqalish izlari bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### NTP hisobi

Server soati mijoznikidan 10 soniya oldinda. Birinchi o'lchovda yo'l simmetrik, ikkinchisida so'rov sekin, javob tez.

```soc run
const sym = soc.logs.ntp(100, 110.05, 110.06, 100.11);
const asym = soc.logs.ntp(100, 110.2, 110.21, 100.23);
console.log("simmetrik:", JSON.stringify(sym));
console.log("asimmetrik (200 ms ketdi, 20 ms qaytdi):", JSON.stringify(asym));
console.log("xato:", Math.round((asym.offset - 10) * 1000) + " ms, delay/2 =", Math.round(asym.delay * 500) + " ms");
```

```text
simmetrik: {"offset":10,"delay":0.1}
asimmetrik (200 ms ketdi, 20 ms qaytdi): {"offset":10.09,"delay":0.22}
xato: 90 ms, delay/2 = 110 ms
```

Ikkala holatda ham delay to'g'ri o'lchanadi, offset esa asimmetriyada yanglishadi. Xato `delay / 2` chegarasidan chiqmaydi.

### Tartib ag'dariladi

Phishing ssenariysida xat, DNS va proxy yozuvlari server soatlari bilan, jarayon yozuvlari esa `ws-117` soati bilan yoziladi. Shu ish stansiyasi 17 daqiqa (1020 s) orqada qolgan deb olamiz.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, noise: 0, scenarios: ["phishing-endpoint"] });
const mail = day.of("mail").filter((e) => e.user === "s.toirova");
const net = day.of("dns", "proxy");
const host = soc.logs.skew(day.of("sysmon"), { "ws-117": -1020 });
const show = (label: string, events: typeof net) => {
  console.log(label);
  for (const e of [...events].sort((a, b) => a.t - b.t))
    console.log(" ", soc.time.iso(e.t), e.source.padEnd(6), e.data.EventID ?? e.data.query ?? e.data.method ?? e.data.subject);
};
show("Loglardagi tartib:", [...mail, ...net, ...host]);
show("Og'ish olib tashlangan:", [...mail, ...net, ...soc.logs.unskew(host, { "ws-117": -1020 })]);
```

```text
Loglardagi tartib:
  2026-03-10T04:59:00Z sysmon 1
  2026-03-10T04:59:05Z sysmon 1
  2026-03-10T04:59:20Z sysmon 13
  2026-03-10T05:00:00Z mail   Yangilangan ish haqi varaqasi
  2026-03-10T05:15:00Z dns    avtopark-hujjat.test
  2026-03-10T05:15:00.200Z proxy  CONNECT
Og'ish olib tashlangan:
  2026-03-10T05:00:00Z mail   Yangilangan ish haqi varaqasi
  2026-03-10T05:15:00Z dns    avtopark-hujjat.test
  2026-03-10T05:15:00.200Z proxy  CONNECT
  2026-03-10T05:16:00Z sysmon 1
  2026-03-10T05:16:05Z sysmon 1
  2026-03-10T05:16:20Z sysmon 13
```

Birinchi ro'yxatda `sysmon` hodisalari xatdan oldin turadi va sabab-oqibat buziladi. Og'ish olib tashlangach, haqiqiy zanjir ko'rinadi: xat, DNS so'rovi, proxy ulanishi, keyin jarayonlar. Real tahlilda og'ish qiymati taxmin qilinmaydi, o'lchanadi.

### Satr sifatida saralash tuzog'i

```soc run
const rows = [
  "2026-03-10T09:00:00+05:00 app01 kirish",
  "2026-03-10T06:00:00Z db01 so'rov",
  "2026-03-10T05:30:00.500Z fw01 ulanish",
];
console.log("matn bo'yicha:", [...rows].sort().map((r) => r.split(" ")[1]).join(" -> "));
const byTime = [...rows].sort((a, b) => soc.time.parse(a.split(" ")[0]) - soc.time.parse(b.split(" ")[0]));
console.log("vaqt bo'yicha:", byTime.map((r) => r.split(" ")[1]).join(" -> "));
```

```text
matn bo'yicha: fw01 -> db01 -> app01
vaqt bo'yicha: app01 -> fw01 -> db01
```

Matn bo'yicha `app01` oxirida turibdi, aslida u eng birinchi (04:00Z). Bunday xato jimgina o'tadi, chunki natija ishonarli ko'rinadi.

### Mashq: og'ishni tarmoqdan o'lchash

NTP holati saqlanmagan bo'lsa, ikki manba yozgan bitta voqeadan foydalanish mumkin: fayl serveriga tarmoq orqali kirish serverda `4624` sifatida, sensorda esa ulanish sifatida yoziladi. Ssenariyda `fs01` soati ataylab 95 soniya oldinga surilgan.

```soc run
type Rec = { t: number; host?: string; src?: string; dst?: string };

function drift(logons: Rec[], flows: Rec[]): Record<string, number> {
  const out: Record<string, number> = {};
  // TODO: har host uchun eng yaqin flow bilan farqlar medianasi
  for (const l of logons) out[l.host!] = 0;
  return out;
}

const day = soc.day({ date: "2026-03-10", seed: 7, noise: 0, scenarios: ["lateral-ransomware"] });
const logons = soc.logs.skew(day.of("windows").filter((e) => e.data.EventID === 4624), { fs01: 95 });
console.log(drift(logons, day.of("flow")));
```

```soc test
const ip = (h: string) => soc.asset(h)!.ip;
const flow = (t: number, src: string, h: string) => ({ t, src, dst: ip(h) });
const logon = (t: number, src: string, h: string) => ({ t, src, host: h });
check("ssenariyda fs01 95 soniya oldinda", () => drift(logons, day.of("flow")).fs01 === 95);
check("og'ishi yo'q hostlar 0", () => drift(logons, day.of("flow"))["ws-101"] === 0);
check("orqada qolgan host manfiy", () => drift([logon(940, "10.20.10.103", "fs01")], [flow(1000, "10.20.10.103", "fs01")]).fs01 === -60);
check("boshqa manba yoki manzil juftlanmaydi", () => drift([logon(1030, "10.20.10.103", "fs01")], [flow(1030, "10.20.10.104", "fs01"), flow(1030, "10.20.10.103", "db01"), flow(1000, "10.20.10.103", "fs01")]).fs01 === 30);
check("mediana bitta xatoga chidaydi", () => drift([logon(110, "a", "fs01"), logon(2110, "a", "fs01"), logon(4900, "a", "fs01")], [flow(100, "a", "fs01"), flow(2100, "a", "fs01"), flow(4000, "a", "fs01")]).fs01 === 10);
check("juftlik yo'q bo'lsa host yo'q", () => !("fs01" in drift([logon(5, "a", "fs01")], [])));
```

### Tahlilchi xulosani qanday yozadi

Boshidagi holatda to'g'ri yozuv shunday ko'rinadi: "`ws-117` dagi jarayon vaqtlari xat vaqtidan oldin turibdi; bu sabab bo'la olmaydi, hostning soat holati tekshirilmagan. NTP holati so'raldi; natija kelguncha host va pochta hodisalari tartibi haqida xulosa qilinmaydi". Ziddiyatning o'zi topilma: xat aloqasiz deb tashlab yuborilmaydi, soat og'ishi ham isbotsiz qabul qilinmaydi.

## Qachon qo'llamaslik kerak

**Loglarni mahalliy vaqtga aylantirib saqlash.** Saqlash UTC'da, ko'rsatish foydalanuvchi mintaqasida bo'lsin. Aks holda ikki mintaqadagi serverlar aralashadi.

**Ingest vaqtini hodisa vaqti o'rniga ishlatish.** Uzilishdan keyin tartib butunlay buziladi. Faqat manba vaqti umuman yo'q yoki aniq noto'g'ri bo'lsa, shunday qiling va buni belgilang.

**Juftlik usulini hamma joyda ishlatish.** U bir xil voqea ikki joyda yozilganda ishlaydi. Zich trafikda eng yaqin ulanish boshqa sessiya bo'lishi mumkin. NTP o'lchovi bor joyda u birlamchi.

**Og'ishni tergovda "tuzatib yuborish".** Xom dalil o'zgarmaydi, tuzatish alohida qatlamda va hujjatlangan bo'ladi.

**NTP'ga ko'r ishonch.** NTP manbasi noto'g'ri bo'lsa, hamma host birga adashadi. Tarmoq ichidagi vaqt serverlari bir nechta mustaqil manbaga ulansin va ularning o'zi ham kuzatilsin.

## Amalda nima qilish kerak

- Hamma serverlar, stansiyalar va tarmoq qurilmalari bitta vaqt manbalari to'plamidan sinxronlansin, mintaqa `UTC` bo'lsin.
- Og'ish va sinxronlanmagan holat uchun monitoring qo'shing: qiymatni o'zingizning korrelyatsiya oynangizdan ancha kichik chegarada ushlang.
- Ilova loglarida RFC 3339 va mintaqa belgisi majburiy (9-darsdagi log shartnomasi).
- SIEM'da hodisa va qabul vaqtini alohida maydonlarda saqlang va farqi katta manbalarni ro'yxatga oling.
- Har muhim manba uchun vaqt formatini, mintaqasini va qaysi maydon hodisa vaqti ekanini inventarga yozing; parser testiga ofsetli va ofsetsiz namuna qo'shing.
- Tergov hisobotiga har safar "vaqt manbalari" bandini qo'shing: qaysi host qanday tekshirildi.

## Xulosa

- Vaqt dalil emas, o'lchov: manba soati tekshirilmaguncha timeline taxmin bo'lib qoladi.
- NTP offset server minus mijoz, delay borib-kelish vaqti; asimmetrik yo'l offset xatosini `delay / 2` gacha oshiradi.
- RFC 3339 UTC bilan saqlang; matn bo'yicha saralash faqat bir xil formatda to'g'ri.
- Hodisa va qabul vaqti alohida saqlanadi; xom log o'zgartirilmaydi, og'ish hujjatlanadi.
- Keyingi dars eng eski va eng keng tarqalgan log protokoli, syslog, qanday yozishi va yetkazishini ko'radi.
