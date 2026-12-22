---
n: 23
slug: parsing
title: "Parsing: regex, kalit-qiymat, JSON va buzilgan qatorlar"
summary: "Matnli logdan maydon ajratish: regex va grok, kalit-qiymat va JSON parserlar, parse bo'lmagan va jimgina noto'g'ri parse bo'lgan qatorlar. Parse foizi signal sifatida, parser testlari to'plami va backtracking regexning xavfi (ReDoS). Laboratoriyada Avtopark SSH loglari va aralash formatli qatorlar parse qilinadi."
duration: 45
sources:
  - id: elastic-grok
    note: "Grok processor: nomlangan naqshlar, naqshlar ro'yxatidan birinchi mosi olinishi, on_failure, grok watchdog va uning 1 soniyalik default chegarasi"
  - id: cs-regex-dos
    note: "OWASP: backtracking sababli eksponensial vaqt, xavfli naqsh belgilari va (a+)+ misoli"
  - id: nist-800-92
    note: "3.2 bo'lim: log parsing ta'rifi va uning boshqa funksiyalar asosi ekanligi"
quiz:
  - q: "Parser yangilanganidan keyin `auth` manbasida parse foizi 100 dan 82 ga tushdi, alertlar soni ham kamaydi. Eng to'g'ri xulosa?"
    options:
      - "Hujum kamaygan, holat yaxshilangan"
      - "Bir qism yozuv maydonsiz qolib, qoidalar ularni ko'rmayapti"
      - "Manba o'chib qolgan: parse foizi 82 bo'lsa, yozuvlarning 82 foizi yetib kelmayapti"
      - "Indeks to'lgan: yangi yozuvlar qabul qilinmayapti va eski alertlar o'chirilyapti"
    answer: 1
    explain: "Parse foizi qamrov o'lchovi. Foiz tushishi bilan alert kamayishi \"tinchlik\" emas, ko'r nuqta belgisi. Avval parse bo'lmagan qatorlarni ko'rib, format o'zgargan yoki yangi xabar turi paydo bo'lganini aniqlash kerak."
  - q: "`user=(?<user>[^ ]+)` naqshi bilan ilova foydalanuvchi nomini ajratadi. Nom ichida bo'sh joy bo'lsa nima bo'ladi?"
    options:
      - "Parser xato qaytarib, qatorni parse bo'lmaganlar ro'yxatiga albatta tushiradi"
      - "Regex dvigateli bo'sh joyni o'zi ekranlab, nomni butunligicha ajratib beradi"
      - "Hech narsa: login tizimlari nomda bo'sh joyni qabul qilmaydi, bu holat bo'lmaydi"
      - "Nom noto'g'ri ajraladi, parse esa muvaffaqiyatli sanalishi mumkin"
    answer: 3
    explain: "Eng xavfli holat jimgina noto'g'ri parse: yozuv bor, maydon bor, qiymat noto'g'ri. Foydalanuvchi nomi mijozdan keladi, shuning uchun unga hech qanday shakl va'dasi yo'q."
  - q: "Regex `$` bilan tugamaydi. Bu nima uchun muammo bo'lishi mumkin?"
    options:
      - "Backtracking eksponensial o'sib ketadi"
      - "Ortiqcha dum jim qabul qilinib, format o'zgarishi sezilmaydi"
      - "Dvigatel naqshni ishga tushirmaydi"
      - "Oxiri ochiq naqsh hech qaysi qatorga mos kelmaydi"
    answer: 1
    explain: "Oxiri ankerlanmagan naqsh qo'shimcha matnni jimgina qabul qiladi. To'liq ankerlash format o'zgarishini parse xatosi sifatida ko'rsatadi."
  - q: "Nega `^(a+)+$` kabi naqsh log pipeline'ida xavfli?"
    options:
      - "Bu naqsh yaroqsiz, hech qachon mos kelmaydi"
      - "Ikki ochko'z takror maydon nomlarini aralashtirib, qiymatlarni siljitib yuboradi"
      - "Mos kelmaydigan uzun kirishda backtracking yo'llari keskin ko'payadi"
      - "U faqat matnda ishlaydi, JSON qatoriga duch kelsa parser jarayoni qulaydi"
    answer: 2
    explain: "Takrorlanadigan guruh ichida yana takrorlash bir satrni bo'lishning ko'p usulini beradi. Mos kelmaslikda dvigatel hammasini sinaydi."
  - q: "`action=deny src= dport=abc` qatori kv parserdan o'tdi. Qaysi tekshiruv uni ushlaydi?"
    options:
      - "Har bir maydon qiymatining turi va ma'nosini validatsiya qilish"
      - "Qator uzunligini eng kichik va eng katta chegara bilan solishtirish"
      - "Har kalit bir martadan kelgani va tartibi o'zgarmaganini tekshirish"
      - "Parse foizini kuzatish: bo'sh qiymatli qator xato deb sanaladi"
    answer: 0
    explain: "Kalitlar borligi qiymatlar to'g'riligini bildirmaydi. Parse foizi bu qatorni muvaffaqiyatli deb sanaydi."
  - q: "Parser testlari to'plamida nima bo'lishi shart?"
    options:
      - "Faqat to'g'ri qatorlar, chunki parserning vazifasi aynan shularni ajratib berish"
      - "Bugungi log faylining to'liq nusxasi"
      - "To'g'ri qatorlar va rad etilishi kerak bo'lganlari"
      - "Juda katta hajmli fayl, chunki parser xatolari faqat yuk ostida chiqadi"
    answer: 2
    explain: "Negativ testlarsiz \"hamma narsani qabul qiladigan\" parser ham testdan o'tadi. Real muammolar qirqilgan va noto'g'ri qatorlarda chiqadi."
task:
  title: "SSH qatorini qat'iy parse qilish"
  prompt: |
    `parseSshd(line)` funksiyasini yozing. Qator shakli:

    `<vaqt> <host> sshd[<pid>]: <Accepted|Failed> <usul> for [invalid user ]<nom> from <ip> port <port> ssh2`

    Oxirida ixtiyoriy kalit izi bo'lishi mumkin: `: ED25519 SHA256:...` (tur nomi, bo'sh joy, `SHA256:` va bo'sh joysiz qiymat).

    Qaytaring: `{ ts, host, result, user, ip, port }` (`port` son) yoki `null`. `null` bo'lishi kerak: format mos kelmasa (jumladan ortiqcha yoki qirqilgan qism), `ip` haqiqiy IP bo'lmasa (`pt.ip.isIp`), port 1-65535 dan tashqarida bo'lsa. Foydalanuvchi nomida bo'sh joy bo'lishi mumkin: nom oxirgi ` from ` gacha davom etadi.
  lang: ts
  starter: |
    type Ssh = { ts: string; host: string; result: string; user: string; ip: string; port: number };

    function parseSshd(line: string): Ssh | null {
      // TODO: to'liq ankerlangan regex va qiymatlar validatsiyasi
      const m = /(Accepted|Failed) \S+ for (\S+) from (\S+) port (\d+)/.exec(line);
      return m ? { ts: "", host: "", result: m[1], user: m[2], ip: m[3], port: Number(m[4]) } : null;
    }

    console.log(parseSshd("2026-03-10T00:00:00Z www sshd[411]: Failed password for deploy from 203.0.113.20 port 40022 ssh2"));
  solution: |
    type Ssh = { ts: string; host: string; result: string; user: string; ip: string; port: number };

    const SSHD = /^(\S+) (\S+) sshd\[\d+\]: (Accepted|Failed) \S+ for (?:invalid user )?(.+) from (\S+) port (\d+) ssh2(?:: [A-Z0-9-]+ SHA256:\S+)?$/;

    function parseSshd(line: string): Ssh | null {
      const m = SSHD.exec(line);
      if (!m) return null;
      const [, ts, host, result, user, ip, port] = m;
      const p = Number(port);
      if (!pt.ip.isIp(ip) || p < 1 || p > 65535) return null;
      return { ts, host, result, user, ip, port: p };
    }

    console.log(parseSshd("2026-03-10T00:00:00Z www sshd[411]: Failed password for deploy from 203.0.113.20 port 40022 ssh2"));
  solutionNotes: |
    - `^` va `$` qatorni to'liq qamraydi: ortiqcha yoki qirqilgan qism rad etiladi va parse foizida ko'rinadi.
    - Nom uchun ochko'z `.+` oxirgi ` from ` gacha oladi. `\S+` bo'sh joyli nomda butun qatorni yo'qotadi, ankerlanmagan qidiruv esa manzilni nom ichidan olishi mumkin.
    - Regex shaklni tekshiradi, ma'noni emas: IP va port alohida validatsiya qilinadi.
    - `null` qaytgan qator tashlab yuborilmaydi: uni xato ro'yxatiga yozing va sanang.
  checklist:
    - "naqsh boshidan oxirigacha ankerlangan"
    - "bo'sh joyli foydalanuvchi nomi buzilmaydi"
    - "noto'g'ri IP va port rad etiladi"
    - "kalit izi bilan qator ham parse bo'ladi"
---

## Muammo

Seshanba kuni Avtopark MChJ'ning `www` serverida OpenSSH yangilandi. Ertasi kuni SOC tahlilchisi "SSH'ga hujum yo'qoldi" deb xursand bo'ladi: brute force qoidasi bironta alert chiqarmayapti. Aslida xabar matnida kichik o'zgarish bo'lgan, parser foydalanuvchi va manzilni ajrata olmayapti, qoida esa bo'sh maydonlarni ko'rib hech narsa topmayapti.

Parser muvaffaqiyatsizligi ovoz chiqarmaydi. Yozuv SIEM'da bor, qidiruvda matn bo'yicha topiladi, lekin `source.ip` maydoni bo'sh. Maydonga tayangan har qoida, dashboard va korrelyatsiya ko'r bo'ladi. Shu sababli parsing alohida muhandislik ishi: kod yoziladi, test qilinadi va o'lchanadi.

## Asosiy g'oya

NIST SP 800-92 parsingni sodda ta'riflaydi: logdan ma'lumotni ajratib olib, keyingi jarayonga kirish sifatida berish. Undan keyingi hamma narsa (normalizatsiya, korrelyatsiya, hisobot) shu qiymatlarga tayanadi.

### Uch xil kirish

| Format | Misol ko'rinishi | Parser | Asosiy xavf |
|---|---|---|---|
| Erkin matn | `Failed password for deploy from 203.0.113.20 port 40022 ssh2` | regex yoki grok | format o'zgarsa jim buziladi |
| Kalit-qiymat | `action=deny src=203.0.113.20 dport=22` | kv parser | qo'shtirnoq, bo'sh qiymat, takror kalit |
| JSON | `{"event":"login","outcome":"failure"}` | JSON parser | qirqilgan qator, maydon turi o'zgarishi |

Imkon bo'lsa tuzilgan formatni **manbada** yoqing: ilova JSON yozsa, regexga ehtiyoj qolmaydi (16-dars). Qayta ishlash mumkin bo'lmagan manbalarda (eski qurilmalar, `sshd`, firewall syslog'i) matn parsing qoladi.

### Grok: nomlangan naqshlar

Grok regexning tayyor, nom bilan chaqiriladigan bo'laklaridan iborat. Elastic ingest pipeline'idagi grok processor naqshni `%{NAQSH:maydon}` ko'rinishida yozadi va ixtiyoriy ravishda turni ham beradi:

```text
Failed password for %{NOTSPACE:user.name} from %{IP:source.ip} port %{NUMBER:source.port:int} ssh2
```

Processor naqshlar ro'yxatidan birinchi mos kelganini oladi. Mos kelmaslik yoki boshqa xato `on_failure` bilan ushlanadi: u yerda hujjatni belgilab, alohida indeksga yo'naltirish mumkin. Xatoni jimgina e'tiborsiz qoldiradigan `ignore_failure` yoqilsa, sababni keyin topib bo'lmaydi.

Yuqoridagi naqshda bitta nuqsonli taxmin bor: `NOTSPACE` foydalanuvchi nomida bo'sh joy yo'q deydi. Nom esa mijozdan keladi.

## Chuqurroq: ishonchli parser va ReDoS

### Qiymat mijozdan kelsa

Logdagi ko'p qiymatni tashqi tomon tanlaydi: foydalanuvchi nomi, URL yo'li, User-Agent. Parser shu qiymat ichida kutilgan ajratuvchi so'z yoki bo'sh joy bo'lishi mumkinligini hisobga olishi kerak, aks holda maydonlar siljiydi va logdagi manzil noto'g'ri odamga yopishadi. Himoya qoidalari:

- naqshni boshidan oxirigacha ankerlang (`^` va `$`);
- doimiy qismni (masalan `port` va raqam) qator oxiriga bog'lang, o'zgaruvchan qismni shu ankerlar orasiga oling;
- ajratilgan qiymatning turini tekshiring: IP haqiqiy, port oraliqda, vaqt o'qiladi;
- manbada tuzilgan format bo'lsa, matndan taxmin qilmang.

### Parse bo'lmagan qator ham signal

Parse xatolarini tashlab yubormang. Ular uch narsani bildirishi mumkin: format o'zgargan (yangilanish), yozuv transportda qirqilgan (19-dars, UDP va bufer), yoki manbaga begona narsa yozilyapti. Har manba uchun **parse foizi** (muvaffaqiyatli qatorlar ulushi) kuzatiladi va keskin o'zgarish alert beradi. Asl qator hamisha saqlanadi, aks holda parser tuzatilgach qayta ishlab bo'lmaydi.

Foiz yetarli emas: "muvaffaqiyatli" parse ham noto'g'ri qiymat berishi mumkin. Shuning uchun muhim maydonlarning to'ldirilganlik ulushi va qiymat taqsimoti ham o'lchanadi (masalan `user.name` bo'sh yozuvlar ulushi).

### Ko'p qatorli, qirqilgan va kodlash muammolari

Har log bitta qator emas. Ilovaning stack trace'i o'nlab qatorga bo'linadi va yig'uvchi ularni bitta yozuvga birlashtirmasa, har qator alohida, ko'pi esa parse bo'lmaydigan yozuvga aylanadi. Teskari xato ham bor: noto'g'ri birlashtirish qoidasi ikki voqeani bitta yozuvga yopishtiradi. Birlashtirishni manbaga yaqin, yig'uvchi darajasida hal qiling.

Qirqilish ham ko'p uchraydi. Transport xabar uzunligini cheklaydi (11-darsdagi syslog), yig'uvchi buferi to'lganda yozuv yarmida uzilishi mumkin. Qirqilgan JSON darrov xato beradi, qirqilgan matn esa regexga mos kelib, oxirgi maydoni kalta qiymat bilan o'tib ketishi mumkin: `port 40022` o'rniga `port 40`. Qator oxiridagi doimiy qismni ankerlash shu holatni ham ushlaydi.

Kodlash va boshqaruv belgilari alohida e'tibor talab qiladi. Mijozdan kelgan qiymatda yangi qator belgisi bo'lsa va ilova uni ekranlamasdan yozsa, bitta yozuv ikkitaga bo'linadi va ikkinchisi begona yozuvdek ko'rinadi (16-dars). Himoya ilova tomonida: tuzilgan format yoki maxsus belgilarni ekranlash.

### Kalit-qiymat va JSON tuzoqlari

Kalit-qiymat formatida yagona standart yo'q: qo'shtirnoq, ekranlash, bo'sh qiymat va takror kalit har mahsulotda boshqacha. Takror kalit kelsa, parseringiz birinchisini oladimi yoki oxirgisinimi, bilib qo'ying va testga yozing. JSON'da ham JavaScript `JSON.parse` takror kalitning oxirgisini oladi, boshqa kutubxonalar boshqacha tutishi mumkin. Yana bir holat maydon turining o'zgarishi: kecha son bo'lgan `status` bugun matn kelsa, indeks uni rad etishi mumkin. Bunday rad etilgan hujjatlar ham parse xatosi kabi sanalishi kerak.

Uzunlik chegarasini ham parser oldiga qo'ying. Kutilmagan uzun qiymat (yuzlab kilobaytli User-Agent yoki yo'l) indeksni shishiradi va regex ishini og'irlashtiradi. Kesib tashlasangiz, kesilganini belgilaydigan maydon qo'shing va asl uzunlikni saqlang: tergovda aynan uzunlik g'ayrioddiylik belgisi bo'lishi mumkin.

### Parse muammosi topilganda tartib

1. Foiz qachondan o'zgarganini aniqlang va shu vaqtdagi o'zgarishlarni ko'ring (yangilanish, konfiguratsiya, yangi qurilma).
2. Xato qatorlardan namunalar oling va xabar turiga qarab guruhlang.
3. Qaysi qoidalar shu maydonlarga tayanishini ro'yxat qiling: bu davrda ular ko'r bo'lgan.
4. Parserni tuzating, namunalarni testga qo'shing.
5. Saqlangan asl yozuvlarni qayta ishlang va ko'r davr bo'yicha qoidalarni qayta yuriting.

Beshinchi qadam ko'pincha unutiladi. Parser tuzalgani o'tgan kunlardagi hodisalar tekshirilganini bildirmaydi.

### Parser testlari

Parser kod, demak unda testlar bo'lishi kerak. To'plamga har xabar turidan haqiqiy namuna, rad etilishi kerak qatorlar (qirqilgan, begona, chegaraviy qiymatli) va har ishlab chiqarishda topilgan xato kiradi. Namunalar real logdan olinsa, shaxsga doir qiymatlarni almashtiring.

### ReDoS: parserni o'ldiradigan naqsh

Ko'p regex dvigateli **backtracking** ishlatadi: mos kelmasa orqaga qaytib boshqa bo'linishni sinaydi. OWASP xavfli naqsh belgilarini aytadi: takrorlanadigan guruh, uning ichida yana takror yoki ustma-ust tushadigan variantlar. Klassik misol `^(a+)+$`: `aaaaX` kirishida 16 yo'l bor, har qo'shimcha `a` bu sonni ikki barobar oshiradi. Bunday naqsh logdagi uzun qiymatga duch kelsa, parser bir qatorda uzoq ishlaydi va navbat o'sadi: oqibati kuzatuvning to'xtashi.

Himoya: ichma-ich takrorlardan qoching, `.*` o'rniga aniqroq belgilar sinfini ishlating, kirish uzunligini cheklang va ijro vaqtiga chegara qo'ying. Elastic grok'da **watchdog** shu vazifani bajaradi: hujjatda `ingest.grok.watchdog.max_execution_time` default qiymati 1 soniya, chegaradan oshgan ifoda uziladi va processor xato beradi. Chegaraning o'zi xatoni yashirmasin: bunday xatolar ham sanalsin.

### Nimani o'lchash kerak

Parser sog'lig'i uchun to'rt ko'rsatkich foydali. Birinchisi parse foizi, manba va parser bo'yicha alohida: umumiy foiz kichik manbaning butunlay buzilganini yashiradi. Kuniga bir million qatorli proxy logi yonida besh yuz qatorli VPN logi to'liq o'qilmay qolsa, umumiy foiz deyarli o'zgarmaydi. Ikkinchisi muhim maydonlarning to'ldirilganlik ulushi (`source.ip`, `user.name`, vaqt). Uchinchisi hodisa vaqtining o'qilishi: vaqt ajratilmasa, tizim ko'pincha qabul vaqtini qo'yadi va voqealar tartibi buziladi. To'rtinchisi yangi, ilgari ko'rilmagan xabar shakllari soni: ular manba o'zgarganining erta belgisi.

Har ko'rsatkichga chegara va egasi kerak. Chegara oshganda kim qaraydi, qancha muddatda tuzatadi, shu davrda qaysi qoidalar ishonchsiz deb belgilanadi: bular yozib qo'yilmasa, dashboard'dagi qizil raqamga hamma ko'nikib qoladi.

## Misol: SSH va aralash formatli qatorlar

> **Ta'lim maqsadida.** Bu yerda SSH brute force izi va akkaunt nomlari faqat sintetik parsing namunasi sifatida berilgan. Ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin; real login loglarini faqat vakolat doirasida o'qing (kurs talqini). Batafsil: 2-dars.

Laboratoriyadagi `soc.siem` parserlari haqiqiy SIEM parserlarining kichik modeli: `regexParser`, `kvParser`, `jsonParser` va ularni tartib bilan sinaydigan `parseLines`. Avval `linux` manbasining hodisalarini syslog ko'rinishidagi qatorga aylantirib, faqat `sshd` uchun yozilgan regexni sinaymiz.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["ssh-bruteforce"] });
const lines = day.of("linux").map((e) => `${e.time} ${e.host} ${e.data.program}[${e.data.pid}]: ${e.data.message}`);
const sshd = soc.siem.regexParser("sshd", /^(?<ts>\S+) (?<host>\S+) sshd\[\d+\]: (?<result>Accepted|Failed) (?<method>\S+) for (invalid user )?(?<user>\S+) from (?<ip>\S+) port (?<port>\d+) ssh2/);
const first = soc.siem.parseLines(lines, [sshd]);
console.log(`jami ${first.total}, parse ${first.parsed}, xato ${first.failed}, foiz ${first.rate}`);
for (const e of first.errors.slice(0, 2)) console.log(e.line.slice(e.line.indexOf(" ") + 1, 90));
const sudo = soc.siem.regexParser("sudo", /^(?<ts>\S+) (?<host>\S+) sudo\[\d+\]:\s+(?<user>\S+) : PWD=(?<pwd>\S+) ; USER=(?<as>\S+) ; COMMAND=(?<cmd>.*)$/);
const second = soc.siem.parseLines(lines, [sshd, sudo]);
console.log(`ikki parser bilan: ${second.parsed} / ${second.total}`);
```

```text
jami 212, parse 207, xato 5, foiz 0.976
www sudo[4210]:   deploy : PWD=/home/deploy ; USER=root ; COMMAND
db01 sudo[51427]:   deploy : PWD=/srv/app ; USER=root ; COMMAND=/
ikki parser bilan: 212 / 212
```

Bitta parser bilan 212 qatordan 5 tasi o'qilmadi, foiz 0.976. Qaraganda bular `sudo` qatorlari ekan. Eng muhim voqealardan biri (parol tanlangach ishlatilgan `sudo`) aynan shu 2.4 foizning ichida. "97.6 foiz yaxshi natija" degan baho adashtiradi: qaysi qatorlar qolganini ko'rmaguncha foizning og'irligi noma'lum.

Endi turli formatlar aralashgan oqim: uchtasi to'g'ri, biri qirqilgan JSON, biri boshqa vaqt formatidagi matn va bittasi shubhali kv qatori.

```soc run
const lines = [
  '{"ts":"2026-03-10T03:00:01Z","event":"login","user":"n.yusupova","outcome":"failure"}',
  'time=2026-03-10T03:00:02Z dev=fw01 action=deny src=203.0.113.20 dport=22 msg="default deny"',
  '2026-03-10T03:00:03Z www sshd[411]: Failed password for deploy from 203.0.113.20 port 40022 ssh2',
  '{"ts":"2026-03-10T03:00:04Z","event":"log',
  'time=2026-03-10T03:00:05Z dev=fw01 action=deny src= dport=abc',
  '03/10/2026 08:00:06 api ogohlantirish: disk 91%',
];
const sshd = soc.siem.regexParser("sshd", /^(?<ts>\S+) (?<host>\S+) sshd\[\d+\]: (?<result>Accepted|Failed) \S+ for (invalid user )?(?<user>\S+) from (?<ip>\S+) port (?<port>\d+) ssh2$/);
const res = soc.siem.parseLines(lines, [soc.siem.jsonParser("json", ["ts", "event"]), soc.siem.kvParser("kv", ["time", "action", "src"]), sshd]);
soc.siem.print(res.records, ["line", "parser", "user", "action", "src", "ip", "dport"]);
console.log("parse bo'lmadi:", res.errors.map((e) => e.n).join(", "), "| foiz:", res.rate);
```

```text
 line | parser | user       | action | src          | ip           | dport
------+--------+------------+--------+--------------+--------------+-------
 1    | json   | n.yusupova |        |              |              |
 2    | kv     |            | deny   | 203.0.113.20 |              | 22
 3    | sshd   | deploy     |        |              | 203.0.113.20 |
 5    | kv     |            | deny   |              |              | abc
parse bo'lmadi: 4, 6 | foiz: 0.667
```

4 va 6-qatorlar rad etildi va ro'yxatga tushdi, bu to'g'ri xulq. 5-qator esa "muvaffaqiyatli": kalitlar bor, faqat `src` bo'sh va `dport` harflar. Parse foizi uni ko'rmaydi. Shuningdek 2 va 3-qatorda bir xil manzil ikki xil nomda (`src` va `ip`): bu 24-darsdagi normalizatsiya muammosi.

### Backtracking narxi

Endi ReDoS o'sishini xavfsiz modelda ko'ramiz. `soc.siem.backtrack` qadamlarni sanaydi va limitda to'xtaydi. Qadam soni shu modelnikidir, muayyan dvigatel vaqti emas.

```soc run
const rows = [6, 10, 14, 18].map((n) => ({
  uzunlik: n,
  ichma_ich: soc.siem.backtrack("^(a+)+$", "a".repeat(n) + "!", 2_000_000).steps,
  oddiy: soc.siem.backtrack("^a+$", "a".repeat(n) + "!").steps,
}));
soc.table(rows);
console.log(soc.siem.backtrack("^(a+)+$", "a".repeat(30) + "!"));
```

```text
 uzunlik | ichma_ich | oddiy
---------+-----------+-------
 6       | 335       | 30
 10      | 5143      | 46
 14      | 81951     | 62
 18      | 1310759   | 78
{
  "matched": false,
  "steps": 100000,
  "aborted": true
}
```

Kirish 4 belgiga uzayganda ichma-ich naqsh qadamlari 15-16 barobar o'sadi, oddiy naqshda esa bir necha o'n qadam qoladi. 30 belgida model limitga urilib to'xtadi. Ikkala naqsh ham bir xil qatorlar to'plamini tekshiradi, farq faqat yozilishda.

### Mashq: qat'iy SSH parser

`parseSshd` funksiyasini yozing. Starter ankerlanmagan, turlarni tekshirmaydi va bo'sh joyli nomda yo'qoladi.

```soc run
type Ssh = { ts: string; host: string; result: string; user: string; ip: string; port: number };

function parseSshd(line: string): Ssh | null {
  // TODO: to'liq ankerlangan regex va qiymatlar validatsiyasi
  const m = /(Accepted|Failed) \S+ for (\S+) from (\S+) port (\d+)/.exec(line);
  return m ? { ts: "", host: "", result: m[1], user: m[2], ip: m[3], port: Number(m[4]) } : null;
}

console.log(parseSshd("2026-03-10T00:00:00Z www sshd[411]: Failed password for deploy from 203.0.113.20 port 40022 ssh2"));
```

```soc test
const head = "2026-03-10T00:00:00Z www sshd[411]: ";
const ok = head + "Failed password for deploy from 203.0.113.20 port 40022 ssh2";
const day = soc.day({ date: "2026-03-11", seed: 21, scenarios: ["ssh-bruteforce"] });
const real = day.of("linux").filter((e) => e.data.program === "sshd").map((e) => `${e.time} ${e.host} sshd[${e.data.pid}]: ${e.data.message}`);
check("maydonlar to'liq va port son", () => { const r = parseSshd(ok); return !!r && r.ts === "2026-03-10T00:00:00Z" && r.host === "www" && r.user === "deploy" && r.ip === "203.0.113.20" && r.port === 40022; });
check("boshqa kundagi hamma sshd qatori o'qiladi", () => real.length > 100 && real.every((l) => parseSshd(l) !== null));
check("qirqilgan va ortiqcha qismli qator rad etiladi", () => parseSshd(ok.slice(0, -6)) === null && parseSshd(ok + " qoldiq") === null);
check("bo'sh joyli nom saqlanadi", () => parseSshd(head + "Failed password for invalid user ali valiyev from 192.0.2.7 port 5000 ssh2")?.user === "ali valiyev");
check("noto'g'ri IP rad etiladi", () => parseSshd(ok.replace("203.0.113.20", "999.1.1.1")) === null);
check("oraliqdan tashqi port rad etiladi", () => parseSshd(ok.replace("40022", "70000")) === null && parseSshd(ok.replace("40022", "0")) === null);
```

## Qachon qo'llamaslik kerak

**Tuzilgan manba bor joyda regex yozmang.** Windows Event Log XML, CloudTrail JSON yoki ilova JSON'i tayyor maydonlarga ega. Matnni qayta tahlil qilish mo'rtlik qo'shadi.

**Har maydonni ajratish shart emas.** Qoida va tergov ishlatmaydigan maydonlarni yozishda ajratish narx va xato manbai. Asl qatorni saqlab, kerak bo'lganda so'rov paytida ajratish (22-dars, schema on read) ma'qul bo'lishi mumkin.

**Parserni "bardoshli" qilib hamma narsani qabul qilmang.** `.*` bilan har qatorga mos naqsh 100 foiz beradi va ma'nosiz. Rad etish parserning vazifasi.

**Parsing xavfsizlik filtri emas.** Parse bo'lmagan qatorni o'chirib tashlash hujumchi yoki buzilgan manbaning izini ham o'chiradi.

**Vaqt cheklovi ReDoS'ning davosi emas.** U navbatni himoya qiladi, lekin o'sha yozuv maydonsiz qoladi. Naqshni tuzating.

## Amalda nima qilish kerak

- Har manba uchun parser testlari to'plamini repozitoriyda saqlang va parser o'zgarganda CI'da ishga tushiring (35-dars).
- Parse xatolarini alohida navbatga yozing, manba bo'yicha parse foizi va muhim maydonlar to'ldirilganligini kuzating.
- Manba yangilanishidan oldin yangi versiyaning namunaviy loglarini parserdan o'tkazing.
- Mavjud regexlarda ichma-ich takrorlarni qidiring va ijro vaqtiga chegara bor-yo'qligini tekshiring.
- Asl yozuvni saqlang, shunda parser tuzatilgach o'tgan davrni qayta ishlash mumkin.

## Xulosa

- Parsing matndan maydon ajratadi, qolgan hamma bosqich unga tayanadi; uning xatosi jimgina ko'r nuqta ochadi.
- Parse foizi muhim signal, lekin yetarli emas: noto'g'ri qiymat bilan "muvaffaqiyatli" parse ham bo'ladi.
- Naqshni ankerlang, mijozdan kelgan qiymatga shakl va'da qilmang, turlarni tekshiring.
- Parser uchun ijobiy va salbiy testlar yozing.
- Ichma-ich takrorli regex eksponensial vaqt olishi mumkin; naqshni soddalashtiring va ijro chegarasini qo'ying.
- Keyingi dars: ajratilgan maydonlarga bitta umumiy nom berish.
