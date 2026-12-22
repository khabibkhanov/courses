---
n: 11
slug: syslog
title: "Syslog: RFC 3164, RFC 5424 va xavfsiz yetkazish"
summary: "Syslog xabarining tuzilishi: PRI hisobi, eski BSD va yangi RFC 5424 formatlari, structured data. Yetkazishda nima yo'qoladi: UDP, TCP framing va TLS. Laboratoriyada 5 foizli yo'qotish aynan muvaffaqiyatli kirish satrini olib ketadi, yangi qator belgisi esa oqimni buzadi."
duration: 45
sources:
  - id: rfc-3164
    note: "BSD syslog: Informational hujjat, PRI, TIMESTAMP (mahalliy vaqt, yilsiz), 1024 bayt chegarasi, UDP 514, tasdiq yo'qligi"
  - id: rfc-5424
    note: "Yangi protokol: PRI = facility*8 + severity, severity jadvali, structured data (timeQuality), transport talablari (480 va 2048 oktet), 8.5 ishonchli yetkazish yo'qligi, 8.6 TLS, 7.3.1 sequenceId"
  - id: rfc-5425
    note: "Syslog TLS ustida: 6514-port, MSG-LEN bilan framing, sertifikat autentifikatsiyasi, himoya hop-by-hop ekanligi"
  - id: rfc-6587
    note: "TCP ustida syslog (Historic): octet counting va non-transparent framing"
quiz:
  - q: "`<34>` PRI qiymati nimani bildiradi?"
    options:
      - "Facility 3 (daemon), severity 10"
      - "Facility 4 (auth), severity 2 (crit)"
      - "Facility 2 (mail), severity 4 (warning)"
      - "Facility 34, severity ko'rsatilmagan"
    answer: 1
    explain: "PRI = facility * 8 + severity. 34 = 4 * 8 + 2. Severity 0..7 oralig'ida, shuning uchun qoldiq 2, bo'linma 4."
  - q: "UDP orqali syslog yuborayotgan server loglarining yo'qolganini kim biladi?"
    options:
      - "Jo'natuvchi: UDP tasdig'i kelmasa, bir necha soniyadan keyin qayta yuboradi"
      - "Qabul qiluvchi: datagrammalardagi tartib raqami bo'yicha UDP o'zi bildiradi"
      - "Protokolning o'zida hech kim: bo'shliqni boshqa usulda o'lchash kerak"
      - "Tarmoq switch'i: tashlagan har bir paket haqida jo'natuvchiga syslog xatosi qaytaradi"
    answer: 2
    explain: "RFC 5424 yetkazishni kafolatlovchi mexanizm yo'qligini ochiq aytadi. Yo'qotishni ketma-ketlik raqamlari, manba va qabul qiluvchi sanoqlarini solishtirish yoki heartbeat bilan aniqlang."
  - q: "Ilova xabar ichida `\\n` bo'lgan matn yubordi, yig'uvchi TCP'da non-transparent framing ishlatadi. Nima bo'ladi?"
    options:
      - "Xabar ikkiga bo'linadi, ikkinchi qism alohida yozuvga o'xshaydi"
      - "Hech narsa: TCP har bir yuborish chegarasini saqlab beradi"
      - "Yig'uvchi ulanishni uzadi va xabarni qayta so'raydi"
      - "LF avtomatik kodlanadi, chunki syslog matnida u taqiqlangan"
    answer: 0
    explain: "TCP baytlar oqimi, xabar chegarasi yo'q. LF ajratuvchi bo'lsa, ichidagi LF ham ajratadi. Octet counting uzunlikni oldindan aytgani uchun bu muammodan xoli."
  - q: "TLS bilan syslog (RFC 5425) nimani himoya qilmaydi?"
    options:
      - "Ikki qo'shni nuqta orasidagi trafik mazmunining maxfiyligini"
      - "Ikki qo'shni nuqta orasida baytlar o'zgartirilishidan himoyani"
      - "Sertifikat orqali qabul qiluvchi kimligini tekshirishni"
      - "HOSTNAME maydoni rostligini va relay ichidagi himoyani"
    answer: 3
    explain: "TLS har bo'g'in (hop-by-hop) orasini himoya qiladi. RFC 5425 transportdagi autentifikatsiya qilingan kimlik HOSTNAME maydoniga bog'liq bo'lishi shart emasligini aytadi. Relay buzilgan bo'lsa, xabarni o'zgartirishi mumkin."
  - q: "Qurilma `Mar 10 09:00:02` yozadigan eski formatda, yig'uvchi UTC deb o'qiydi, qurilma esa Toshkent vaqtida. SIEM'da nima ko'rinadi?"
    options:
      - "Hodisalar 5 soat keyinga (kelajakka) siljiydi"
      - "Hodisalar 5 soat o'tmishga siljib ko'rinadi"
      - "Hech narsa: syslog mintaqani o'zi qo'shadi"
      - "Yig'uvchi vaqtni rad etib, qabul vaqtini yozadi"
    answer: 0
    explain: "09:00 mahalliy vaqt aslida 04:00 UTC. Uni 09:00 UTC deb o'qish hodisani 5 soat keyinga qo'yadi. RFC 3164 da mintaqa yo'qligi sabab bu sozlama qo'lda to'g'ri berilishi kerak."
  - q: "Nima uchun SIEM'da yozuvlarni faqat severity bo'yicha filtrlash xato?"
    options:
      - "Severity faqat kernel xabarlarida to'ldiriladi, ilovalarda bo'sh"
      - "Uni jo'natuvchi qo'yadi: muhim hodisa ham `info` bo'lishi mumkin"
      - "Raqam kattalashgan sari muhimlik oshadi, filtr teskari ishlaydi"
      - "RFC 5424 severity'ni bekor qilgan, yangi formatda u yo'q"
    answer: 1
    explain: "Severity jo'natuvchi qo'yadigan yorliq. Muvaffaqiyatli SSH kirishi ko'pincha info, tergovda esa hal qiluvchi dalil. Shuningdek raqam kichiklashgan sari muhimlik oshadi."
task:
  title: "Octet counting oqimini ajratish"
  prompt: |
    `split(stream)` funksiyasini yozing: syslog TCP/TLS oqimini RFC 6587 (va RFC 5425) dagi **octet counting** bo'yicha ajratadi. Har bo'lak `UZUNLIK` (noldan boshlanmaydigan o'nlik son), bitta bo'sh joy va shu **bayt** uzunlikdagi xabar. Uzunlik belgilar soni emas, UTF-8 baytlari soni.

    Qaytish qiymati `{ messages: string[], rest: string }`: to'liq xabarlar va hali tugamagan qoldiq (TCP bo'laklab keltiradi). Uzunlik o'rnida boshqa narsa bo'lsa, `Error` tashlang.
  lang: ts
  starter: |
    function split(stream: string): { messages: string[]; rest: string } {
      // TODO: uzunlikni o'qing, baytlar bo'yicha kesing, qoldiqni qaytaring
      return { messages: stream.split("\n"), rest: "" };
    }

    const stream = soc.logs.frame(["<34>1 salom", "<13>1 o'zbek é"]);
    console.log(stream);
    console.log(split(stream));
  solution: |
    function split(stream: string): { messages: string[]; rest: string } {
      const bytes = new TextEncoder().encode(stream);
      const text = new TextDecoder();
      const messages: string[] = [];
      let i = 0;
      while (i < bytes.length) {
        let j = i;
        while (j < bytes.length && bytes[j] >= 48 && bytes[j] <= 57) j++;
        if (j === i || bytes[i] === 48) throw new Error("uzunlik kutilgan");
        if (j === bytes.length) break;
        if (bytes[j] !== 32) throw new Error("uzunlikdan keyin bo'sh joy kerak");
        const n = Number(text.decode(bytes.subarray(i, j)));
        if (j + 1 + n > bytes.length) break;
        messages.push(text.decode(bytes.subarray(j + 1, j + 1 + n)));
        i = j + 1 + n;
      }
      return { messages, rest: text.decode(bytes.subarray(i)) };
    }

    const stream = soc.logs.frame(["<34>1 salom", "<13>1 o'zbek é"]);
    console.log(stream);
    console.log(split(stream));
  solutionNotes: |
    - Uzunlik baytlarda berilgan, shuning uchun satrni avval UTF-8 baytlariga aylantiring: `é` ikki bayt.
    - TCP xabarni istalgan joyidan bo'lib yuborishi mumkin, shu sabab tugamagan qism xato emas, `rest`.
    - Uzunlik o'rnida harf kelsa oqim sinxronlikni yo'qotgan: taxmin qilib davom etish yozuvlarni aralashtiradi, ulanishni yopib qayta ochish to'g'ri.
    - Real yig'uvchida e'lon qilingan uzunlikka yuqori chegara ham qo'ying, aks holda bitta yolg'on raqam xotirani to'ldiradi.
  checklist:
    - "uzunlik baytlarda hisoblanadi"
    - "xabar ichidagi yangi qator saqlanadi"
    - "tugamagan bo'lak rest'da"
    - "buzuq sarlavhada xato"
---

## Muammo

Avtopark MChJ'ning `www` serveridan SIEM'ga loglar UDP syslog orqali ketadi. Kechasi SSH'ga parol tanlash bo'ldi. SIEM'da yuzdan ortiq xato urinish bor, muvaffaqiyatli kirish esa yo'q. Tahlilchi "kirishga urinish bo'ldi, lekin muvaffaqiyatsiz" deb yopadi. Keyin serverning o'z faylida `Accepted password` satri topiladi: u SIEM'ga yetib bormagan.

Syslog o'nlab yillar ishlatilayotgan protokol: routerlar, firewall'lar, printerlar, Linux serverlar. Uning soddaligi afzallik ham, tuzoq ham. Qabul qiluvchi nima kelmaganini bilmaydi, format esa ikki xil.

## Asosiy g'oya

### Rollar va PRI

Xabarni yaratgan tomon (**originator**), uni uzatib yuboruvchi (**relay**) va yakuniy yig'uvchi (**collector**) bor. Xabar bir necha bo'g'indan o'tishi mumkin.

Har xabar `<PRI>` bilan boshlanadi:

```text
PRI = facility * 8 + severity
```

**Facility** qaysi quyi tizimdan ekanini (0 kernel, 1 user, 4 va 10 xavfsizlik va avtorizatsiya, 16-23 `local0`-`local7`), **severity** muhimligini bildiradi. Severity kichiklashgan sari muhimlik oshadi:

| Kod | Nom | Ma'nosi |
|---|---|---|
| 0 | emergency | tizim yaroqsiz |
| 1 | alert | darhol chora kerak |
| 2 | critical | kritik holat |
| 3 | error | xato holati |
| 4 | warning | ogohlantirish |
| 5 | notice | normal, lekin e'tiborli |
| 6 | informational | ma'lumot |
| 7 | debug | debug darajasi |

Misollar: `kernel` va `emergency` uchun PRI 0, `local4` va `notice` uchun 165.

Facility yo'naltirish uchun qulay: ilova o'z yozuvlarini `local0` ga, proxy `local4` ga yuborsa, yig'uvchi ularni alohida oqimlarga ajratadi. Lekin bu kelishuv faqat tashkilot ichida ma'noga ega: protokol `local` raqamlariga ma'no bermaydi va boshqa jamoa xuddi shu raqamni boshqa narsa uchun ishlatishi mumkin. Kelishilgan jadvalni yozib qo'ying va yo'naltirishni faqat facility'ga emas, manba kimligiga ham bog'lang.

Severity'ni jo'natuvchi o'zi qo'yadi. U xavfsizlik ahamiyatini o'lchamaydi: muvaffaqiyatli SSH kirishi odatda `info`.

### Ikki format

**RFC 3164** (BSD syslog) 2001-yilda yozilgan Informational hujjat: u standart belgilamaydi, mavjud amaliyotni tasvirlaydi. Ko'rinishi:

```text
<34>Oct 11 22:14:15 mymachine su: 'su root' failed for lonvick on /dev/pts/8
```

Vaqt mahalliy va `Mmm dd hh:mm:ss` shaklida, yil va mintaqa yo'q. Paket uzunligi 1024 baytdan oshmaydi, relay kengaytirsa qisqartiradi: uzun satr (masalan uzun buyruq) kesilib qolishi mumkin.

**RFC 5424** uni almashtirgan va aniq tuzilma beradi:

```text
<165>1 2003-10-11T22:14:15.003Z mymachine.example.com evntslog - ID47 [exampleSDID@32473 iut="3" eventSource="Application" eventID="1011"] An application event log entry...
```

Qismlar: PRI, versiya `1`, RFC 3339 vaqti, `HOSTNAME`, `APP-NAME`, `PROCID`, `MSGID`, `STRUCTURED-DATA` va erkin `MSG`. Qiymat yo'q bo'lsa `-` yoziladi. Structured data kalit-qiymat juftliklari, qiymat ichidagi `"`, `\` va `]` oldiga `\` qo'yiladi. Standart `timeQuality` elementida `tzKnown` va `isSynced` parametrlari bor: jo'natuvchi o'z mintaqasini va soat sinxronlanganini shu bilan bildiradi (10-dars).

Qabul qiluvchi kamida 480 oktetli xabarni qabul qila olishi shart, 2048 ni qabul qilishi tavsiya etiladi. Kattaroq xabarni kesib tashlashi mumkin, shuning uchun uzun yozuvlar yo'qolish xavfini tekshiring.

## Chuqurroq: yetkazish

### UDP, TCP va TLS

```mermaid
flowchart LR
  A["Server: originator"] -->|"UDP yoki TCP"| B["Relay"]
  B -->|"TLS, 6514"| C["Collector"]
  C --> D["SIEM"]
```

| Transport | Yo'qotishni bilish | Maxfiylik va autentifikatsiya | Xabar chegarasi |
|---|---|---|---|
| UDP 514 | yo'q | yo'q | bitta datagramma - bitta xabar |
| TCP (RFC 6587) | ulanish uzilganda ham aniq emas | yo'q | framing kerak |
| TLS (RFC 5425), 6514 | TCP kabi | TLS, sertifikat bilan | MSG-LEN |

RFC 5424 bu hujjatda yetkazishni kafolatlovchi mexanizm yo'qligini va transport ishonchsiz bo'lishi mumkinligini ochiq aytadi: xabarlar tarmoq tiqinida tashlanishi yoki yomon niyat bilan ushlab qolinishi mumkin. TLS transport amalga oshirilishi majburiy va umumiy foydalanish uchun tavsiya etilgan.

TCP ishonchli ko'rinadi, lekin yig'uvchi o'chganda jo'natuvchining buferidagi ma'lumot nima bo'lishini protokol emas, dastur sozlamasi hal qiladi. RFC 5425 ham transport jo'natuvchisi har doim ham qaysi xabar yetib borganini bila olmasligini eslatadi. Bufer va qayta yuborish 19-dars mavzusi.

### Framing

TCP baytlar oqimi, unda xabar chegarasi yo'q. RFC 6587 (Historic maqomida) ikki usulni tasvirlaydi:

- **octet counting:** `UZUNLIK` + bo'sh joy + xabar; uzunlik baytlarda;
- **non-transparent framing:** xabar oxirida ajratuvchi belgi, odatda LF (ba'zan NUL).

Ikkinchi usulda xabar ichidagi LF uni ikkiga bo'ladi. RFC 5425 TLS uchun octet counting (`MSG-LEN`) ni belgilaydi.

### Yo'qotishni o'lchash: ketma-ketlik raqami

Protokol yetkazishni kafolatlamagani uchun bo'shliqni o'zingiz topasiz. RFC 5424 `meta` structured data elementida `sequenceId` parametrini belgilaydi: jo'natuvchi syslog ishga tushganda 1 dan boshlaydi, har xabarda oshiradi va 2147483647 ga yetgach yana 1 dan davom etadi. Qabul qiluvchi bitta manbadan `101, 102, 105` ni ko'rsa, ikki xabar yo'qolgan yoki hali yetib kelmagan.

```text
<86>1 2026-03-10T04:00:02Z www sshd 812 - [meta sequenceId="102"] Failed password ...
```

Raqamni talqin qilishda ehtiyot bo'ling. Raqam 1 ga qaytishi xizmat qayta ishga tushganini yoki hisoblagich chegaraga yetganini bildiradi. UDP'da xabarlar tartibsiz kelishi mumkin, shuning uchun bo'shliqni biroz kutib tekshiring. Manba `sequenceId` qo'shmasa, boshqa usullar qoladi: manba faylidagi satrlar sonini SIEM sanog'i bilan solishtirish yoki davriy heartbeat xabari.

### TLS nimani bermaydi

TLS qo'shni ikki nuqta orasini himoya qiladi (hop-by-hop). Relay xabarni ochadi, o'qiydi va qayta yuboradi. Undan tashqari autentifikatsiya qilingan sertifikat kimligi xabardagi `HOSTNAME` maydoni bilan mos kelishi shart emas: ichki server "men `db01` man" deb yozishi mumkin. Shu sabab yig'uvchida manbani ulanishdan (sertifikat, IP) alohida yozib oling va `HOSTNAME` bilan solishtiring. Sertifikat sifatida umumiy CA yoki, soddaroq variantda, fingerprint tekshiruvi ishlatiladi; RFC 5425 fingerprint qo'llab-quvvatlanishini talab qiladi.

### Yig'uvchi nimani qo'shib saqlashi kerak

Xabarning o'zi jo'natuvchi aytganlaridan iborat. Tergovda foydali narsalarning bir qismini faqat yig'uvchi biladi, shuning uchun ularni alohida maydon sifatida yozib oling:

| Qo'shiladigan maydon | Nega |
|---|---|
| Qabul vaqti | manba soati yolg'on bo'lsa ham tartib va kechikish o'lchanadi (10-dars) |
| Ulanish manbasi (IP, sertifikat) | `HOSTNAME` bilan solishtirish uchun |
| Transport va port | UDP bo'g'ini orqali kelgan yozuvga ishonch pastroq |
| Xom satr | parser xatosi aniqlansa, qayta parse qilish mumkin |
| Parser natijasi (muvaffaqiyatli yoki yo'q) | buzilgan format jim yo'qolmasin (23-dars) |

Xom satrni tashlab, faqat parse qilingan maydonlarni saqlash xavfli: parser bitta maydonni noto'g'ri kessa, asl ma'lumot qaytmaydi. Saqlash narxi esa ikki nusxa bo'ladi, bu savdo 21-darsda.

Relay zanjiri uzaygan sari har bo'g'in vaqt va `HOSTNAME` ni o'zgartirishi mumkin. RFC 3164 da relay vaqt yoki host nomi yo'q xabarga ularni o'zi qo'shadi, demak bunday yozuvdagi vaqt manba vaqti emas. Zanjirni hujjatlang: qaysi manba qaysi relay orqali keladi va har bo'g'inda qanday transport ishlatiladi. Loglar kelmay qolganda bu jadval birinchi ochiladigan hujjat bo'ladi.

## Misol: yo'qotish va framing

> **Ta'lim maqsadida.** SSH parol tanlash izlari bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### PRI va ikki formatni o'qish

```soc run
console.log(soc.logs.pri("auth", "crit"), soc.logs.pri("local4", "notice"));
const p = soc.logs.unpri(86);
console.log(`86 -> ${p.facilityName}.${p.severityName}`);
const old = soc.logs.parse3164("<34>Mar 10 09:00:02 www sshd[812]: Failed password", { year: 2026, offset: 5 * 3600 });
const nu = soc.logs.parse5424('<86>1 2026-03-10T04:00:02Z www sshd 812 - [origin@32473 ip="198.51.100.10"] Accepted password');
console.log(soc.time.iso(old.t), old.host, old.app, old.pid, "|", old.msg);
console.log(soc.time.iso(nu.t), nu.host, nu.app, nu.pid, "|", nu.msg, "|", nu.sd["origin@32473"].ip);
```

```text
34 165
86 -> authpriv.info
2026-03-10T04:00:02Z www sshd 812 | Failed password
2026-03-10T04:00:02Z www sshd 812 | Accepted password | 198.51.100.10
```

Eski formatga yil va ofsetni biz berdik. `offset` bermasangiz, mahalliy 09:00 UTC deb o'qiladi va hodisa 5 soatga siljiydi.

### 5 foiz yo'qotish

`soc.logs.udp` modeli: qabul qiluvchi soniyasiga `capacity` xabarni ishlaydi, `loss` tarmoqdagi tasodifiy yo'qolish ehtimoli. Modelda hech qaysi xabar qayta yuborilmaydi.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, noise: 0, scenarios: ["ssh-bruteforce"] });
const events = day.of("linux");
const has = (list: typeof events, word: string) => list.some((e) => String(e.data.message).includes(word));
console.log("jami:", events.length);
for (const seed of [1, 2, 3]) {
  const r = soc.logs.udp(events, { capacity: 100, loss: 0.05, seed });
  console.log(`seed ${seed}: yo'qoldi ${r.lost.length}, Accepted keldimi: ${has(r.received, "Accepted")}, sudo: ${has(r.received, "COMMAND=")}`);
}
const slow = soc.logs.udp(events, { capacity: 0.2, queue: 5 });
console.log(`sekin qabul qiluvchi: ${slow.received.length} keldi, ${slow.lost.length} yo'qoldi (${slow.lossRate})`);
```

```text
jami: 142
seed 1: yo'qoldi 6, Accepted keldimi: true, sudo: true
seed 2: yo'qoldi 8, Accepted keldimi: true, sudo: true
seed 3: yo'qoldi 8, Accepted keldimi: false, sudo: true
sekin qabul qiluvchi: 95 keldi, 47 yo'qoldi (0.331)
```

Uchinchi urinishda atigi 8 ta xabar yo'qoldi, lekin ular orasida parol tanlash muvaffaqiyatli bo'lganini ko'rsatuvchi yagona `Accepted` satri bor edi. `sudo` satri yetib kelgan, ammo u qaysi manbadan kirilganini aytmaydi. Yo'qotish foizi kichik bo'lishi yo'qolgan narsaning ahamiyatsiz ekanini bildirmaydi. Sekin qabul qiluvchida esa navbat to'ladi va yo'qotish tasodifiy emas, yuklamaga bog'liq: hujum paytida log ko'payadi va eng kerakli vaqtda ko'proq yo'qoladi. Real tizimda yo'qotish taqsimoti boshqacha, model faqat mexanizmni ko'rsatadi.

### Framing xatosi

```soc run
const msg = "<13>1 login user=ali\n<13>1 login user=admin outcome=success";
console.log("LF framing:", JSON.stringify(soc.logs.deframe(soc.logs.frame([msg], "newline"), "newline")));
console.log("octet counting:", soc.logs.deframe(soc.logs.frame([msg])).length, "ta xabar");
```

```text
LF framing: ["<13>1 login user=ali","<13>1 login user=admin outcome=success"]
octet counting: 1 ta xabar
```

Foydalanuvchi nomiga yangi qator kiritilsa, LF framing'da qabul qiluvchi ikkinchi satrni alohida yozuv deb oladi. Bu log injection'ning transportdagi ko'rinishi (16-dars). Himoya: octet counting va qiymatlarni yozishdan oldin kodlash.

### Mashq: oqimni ajratish

Yig'uvchi yozayotganingizni tasavvur qiling. Starter LF bo'yicha bo'ladi, bu RFC 5425 oqimi uchun yaramaydi.

```soc run
function split(stream: string): { messages: string[]; rest: string } {
  // TODO: uzunlikni o'qing, baytlar bo'yicha kesing, qoldiqni qaytaring
  return { messages: stream.split("\n"), rest: "" };
}

const stream = soc.logs.frame(["<34>1 salom", "<13>1 o'zbek é"]);
console.log(stream);
console.log(split(stream));
```

```soc test
const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
check("ikki xabar ajraladi", () => eq(split(soc.logs.frame(["a b", "c"])), { messages: ["a b", "c"], rest: "" }));
check("uzunlik baytlarda", () => eq(split(soc.logs.frame(["é é", "x"])).messages, ["é é", "x"]));
check("ichki yangi qator saqlanadi", () => eq(split(soc.logs.frame(["bir\nikki"])).messages, ["bir\nikki"]));
check("tugamagan bo'lak rest'ga", () => eq(split("3 abc10 qisqa"), { messages: ["abc"], rest: "10 qisqa" }));
check("uzunligi hali to'liq kelmagan", () => eq(split("3 abc1"), { messages: ["abc"], rest: "1" }));
check("buzuq oqim xato beradi", () => { try { split("abc def"); return false; } catch { return true; } });
```

### Muammodagi holatni qayta ko'rish

Tahlilchi "muvaffaqiyatsiz urinish" deb yopmasligi uchun xulosasi shunday bo'lishi kerak edi: "SIEM'da `Accepted` satri yo'q; `www` dan yetkazish UDP orqali, yo'qotish o'lchanmagan; serverdagi manba faylida tekshirilsin". Bu uch satr 5 daqiqalik ishni talab qiladi va noto'g'ri yopilgan hodisadan arzon. Keyin muhandislik vazifasi ochiladi: transportni TLS'ga o'tkazish, relay'da disk buferini yoqish, `sequenceId` yoki heartbeat bilan bo'shliqni alert qilish.

## Qachon qo'llamaslik kerak

**UDP syslog'ni muhim manbalar uchun ishlatish.** Uskuna faqat UDP'ni bilsa, uni yaqin turgan relay'ga yuboring va relay'dan keyin TLS bilan uzating. UDP bo'g'ini qisqa va nazoratli tarmoqda qolsin.

**Severity bo'yicha filtrlash.** `info` ni tashlash autentifikatsiya muvaffaqiyatini ham tashlaydi.

**TLS bor, demak log ishonchli deyish.** TLS yo'ldagi o'zgartirishni to'sadi, buzilgan manbaning yolg'on xabarini emas. Butunlik va saqlash 20-darsda.

**Mijozdan kelgan har `HOSTNAME` ga ishonish.** Ulanish ma'lumoti bilan solishtiring.

**Eski formatni yangilamaslik sababini "ishlayapti" bilan izohlash.** 3164 manbalarida yil va mintaqani yig'uvchi aniq qo'yishini tekshiring, yangi yil chegarasi va yozgi vaqtga o'tuvchi hududlar ayniqsa xavfli.

## Amalda nima qilish kerak

- Syslog manbalarining ro'yxatini tuzing: format, transport, framing, vaqt mintaqasi.
- TLS'ni imkon boricha yoqing, sertifikatni ikki tomonlama tekshiring.
- Yo'qotishni o'lchang: manba sanog'i bilan SIEM sanog'ini davriy solishtiring, ketma-ketlik raqami yoki heartbeat xabari qo'shing (30-dars).
- Uzun xabarlarni sinang: 2048 bayt atrofida va undan uzun yozuv kesilmayaptimi.
- Tahlilda "SIEM'da yo'q" degan xulosani "manbada yo'q" bilan almashtirmang: manba faylini tekshiring.

## Xulosa

- PRI = facility * 8 + severity; severity jo'natuvchining yorlig'i, xavfsizlik o'lchovi emas.
- RFC 3164 amaliyot tavsifi (yil va mintaqa yo'q, 1024 bayt), RFC 5424 tuzilgan format va structured data.
- UDP yo'qotishni sezdirmaydi; TCP ham kafolat emas; TLS hop-by-hop himoya.
- Octet counting yangi qator bilan buzilmaydi, LF framing buziladi.
- Keyingi dars Linux'ning o'z loglarida, journald va sshd'da, qaysi maydonga ishonish mumkinligini ko'radi.
