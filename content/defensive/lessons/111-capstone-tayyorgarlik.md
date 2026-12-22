---
n: 111
slug: capstone-tayyorgarlik
title: "Capstone: log manbalari, qamrov va qoidalarni tayyorlash"
summary: "Yakuniy loyiha boshlanishi: Avtopark MChJ'da hodisani tekshirishdan oldin qaysi log qayerdan kelayotganini, qaysi savolga javob bera olishini va qaysi qoidalar sinalganini aniqlash. Laboratoriyada manba inventari, mashq to'plamida qoidalarni sinash, S3 data event bo'shlig'i va qamrov jadvali."
duration: 55
sources:
  - id: cisa-log-priority
    note: "Log bo'yicha to'rt omil: tasdiqlangan logging siyosati, markazlashgan kirish va korrelyatsiya, saqlash va butunlik, tahdidga mos detection strategiyasi"
  - id: sigma-spec
    note: "Sigma qoidasining logsource va detection qismlari, maydon shartlari"
  - id: attack-detection-strategies
    note: "Detection strategy va analytic tushunchasi: texnikani qaysi telemetriya ko'rsatishi"
  - id: aws-cloudtrail
    note: "CloudTrail hodisa turlari; S3 object darajasidagi amallar data event bo'lib, odatiy holatda yozilmaydi (Logging data events sahifasi)"
quiz:
  - q: "Inventar `dc01` da `windows` hodisalari borligini, `sysmon` hodisalari yo'qligini ko'rsatdi. Qaysi xulosa to'g'ri?"
    options:
      - "Sysmon yozuvi yo'q, demak `dc01` da shubhali process bo'lmagan"
      - "Sysmon beradigan process tafsiloti bu hostda ko'rinmaydi: bu bo'shliq"
      - "`dc01` buzilgan: Sysmon o'chirilgan deb darhol eskalatsiya qilinadi"
      - "Windows Security logi bor, domain controller'da Sysmon shart emas"
    answer: 1
    explain: "Manba yo'qligi hodisa yo'qligini ham, buzilishni ham isbotlamaydi. U faqat qaysi savolga javob bera olmasligingizni aytadi. Security logi ba'zi savollarni yopadi, hammasini emas."
  - q: "Qoidalar paketi mashq to'plamida uch ssenariyning uchalasini ushladi va yolg'on alert bermadi. Nimani aytish mumkin?"
    options:
      - "Real muhitda ham qoidalar shunday nol false positive bilan ishlashda davom etadi"
      - "Har uch hujumning har bir qadami aniqlanishi shu natija bilan isbotlandi"
      - "Faqat shu generator izlarida ishlaydi; real trafikni isbotlamaydi"
      - "Qoidalar sinovdan o'tdi, parser yoki manba o'zgarsa ham qayta sinash shart emas"
    answer: 2
    explain: "Ssenariyni ushlash qadamlarning hammasini ushlash emas: recall 1 dan past, qamrov jadvalida ham bo'sh kataklar bor. Qoidalar shu generatorga moslangan, shuning uchun nol false positive real muhitga ko'chmaydi."
  - q: "Real AWS akkauntida S3 data event'lar yoqilmagan. `GetObject` sonini sanaydigan qoida nima qiladi?"
    options:
      - "Jim turadi: hech qanday xato xabari ham chiqmaydi"
      - "Management event'lardan `GetObject` sonini tiklab sanaydi"
      - "Qoida yuklanayotganda \"manba topilmadi\" xatosini beradi"
      - "Yozish amallarini sanab, alert beradi"
    answer: 0
    explain: "Qoida o'ziga keladigan hodisalar ustida ishlaydi. Manba yo'q bo'lsa natija bo'sh, xato xabari ham yo'q. Shuning uchun har qoida qaysi manbaga bog'liqligini va u yoqilganini alohida tekshirish kerak."
  - q: "Qamrov jadvalida `T1021.004` uchun telemetriya ustuni bo'sh. Bu nimani bildiradi?"
    options:
      - "SSH orqali lateral movement hostda ham, tarmoqda ham iz qoldirmaydi"
      - "Model jadvalida manba biriktirilmagan; o'zingizda tekshirasiz"
      - "ATT&CK bu texnikani eskirgan deb o'chirgan, u maxrajdan chiqadi"
      - "Bu texnikaga qoida yozib bo'lmaydi, faqat tarmoqni to'sish bilan himoyalanadi"
    answer: 1
    explain: "Jadval model ma'lumotidan hisoblanadi. SSH kirishi `sshd` satrida va tarmoq oqimida ko'rinadi, shuni keyingi darslarda ko'rasiz. Bo'sh katak savol beradi, hukm chiqarmaydi."
  - q: "Hodisani tekshirishga kirishishdan oldin soat mintaqasi va manbalar kechikishini nega yozib olish kerak?"
    options:
      - "SIEM litsenziyasi har manba uchun soat mintaqasini talab qiladi"
      - "Bu faqat sudga boradigan ishda kerak, ichkida UTC o'zi bo'ladi"
      - "Aks holda Sigma qoidalari maydonlarni parse qila olmaydi"
      - "Vaqt tartibi xato bo'lsa, sabab haqida noto'g'ri xulosa chiqadi"
    answer: 3
    explain: "Timeline sabab va oqibat haqida xulosa beradi. Soat og'ishi yoki yozilmagan mintaqa bo'lsa, keyin bo'lgan hodisa oldin ko'rinishi mumkin (10 va 102-darslar)."
task:
  title: "Telemetriya bo'shliqlari ro'yxati"
  prompt: |
    `gaps(assets, events)` funksiyasini yozing. Ubuntu hostidan `linux` va `auditd`, Windows hostidan `windows` va `sysmon` manbasi kutiladi (boshqa OS uchun talab yo'q). Shu hostda bitta ham hodisasi yo'q manba `"host:manba"` qatori bo'lib qaytsin. Tartib: aktiv muhimligi (`critical`, `high`, `medium`, `low`), bir darajada host nomi, keyin manba nomi alifbo bo'yicha.

    Starter bo'sh massiv qaytaradi. Testlar qo'lda yasalgan holatlarni va laboratoriya ma'lumotini tekshiradi.
  lang: ts
  starter: |
    type Asset = { name: string; os: string; criticality: string };
    type Seen = { host?: string; source: string };
    const RANK: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };

    function gaps(assets: Asset[], events: Seen[]): string[] {
      // TODO: Ubuntu hostiga "linux" va "auditd", Windows hostiga "windows" va "sysmon" manbasi kerak.
      // Natija: "host:manba" qatorlari; avval critical, keyin high, medium, low;
      // bir darajada host nomi, keyin manba nomi bo'yicha. Boshqa OS uchun talab yo'q.
      return [];
    }

    const cap = soc.capstone();
    console.log(gaps(soc.assets.filter((a) => ["www", "app01", "dc01", "ws-103"].includes(a.name)), cap.dataset.events));
  solution: |
    type Asset = { name: string; os: string; criticality: string };
    type Seen = { host?: string; source: string };
    const RANK: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };

    function gaps(assets: Asset[], events: Seen[]): string[] {
      const have = new Set(events.map((e) => `${e.host}:${e.source}`));
      return [...assets]
        .sort((a, b) => RANK[a.criticality] - RANK[b.criticality] || a.name.localeCompare(b.name))
        .flatMap((a) => {
          const need = a.os.startsWith("Ubuntu") ? ["auditd", "linux"] : a.os.startsWith("Windows") ? ["sysmon", "windows"] : [];
          return need.map((s) => `${a.name}:${s}`).filter((k) => !have.has(k));
        });
    }

    const cap = soc.capstone();
    console.log(gaps(soc.assets.filter((a) => ["www", "app01", "dc01", "ws-103"].includes(a.name)), cap.dataset.events));
  solutionNotes: |
    - `host:manba` juftliklaridan `Set` yasaladi, shunda har aktiv uchun butun hodisa ro'yxati qayta aylanmaydi.
    - Tartib avval aktivda belgilanadi, manbalar esa oldindan alifbo tartibida yozilgan.
    - "Bitta ham hodisa yo'q" eng qo'pol mezon. Real tizimda manbaning jim qolishi va kechikishini ham o'lchang (30-dars).
  checklist:
    - "Faqat shu hostning hodisalari hisoblanadi"
    - "Windows va Ubuntu uchun talab boshqacha"
    - "Tartib avval muhimlik, keyin nom bo'yicha"
    - "Bo'sh hodisa ro'yxatida ham ishlaydi"
---

## Muammo

Bulut monitoringi Avtopark MChJ'ning akkauntida notanish access key yaratilganini aytdi. Bu signal capstone'ning boshlanishi: shu darsdan boshlab besh darsda siz bitta hodisani navbatdan yakuniy hisobotgacha olib borasiz. Birinchi vasvasa - darhol loglarni qidirishga tushish. Ikki soatdan keyin esa ma'lum bo'ladi: web serverda process telemetriyasi juda kam, cloud'da obyekt o'qish yozilishini hech kim tekshirmagan, monitoring serveridan esa umuman hodisa kelmayapti. "Iz topmadim" degan javob "hujumchi u yerda bo'lmagan" deb eshitiladi va hisobot noto'g'ri chiqadi.

Tayyorgarlik savoli sodda: qaysi log qayerdan keladi, qaysi savolga javob bera oladi va qaysi qoidalar sinab ko'rilgan? Bu darsda hodisaning o'ziga tegmaymiz. Faqat asbob va ko'rinish chegarasini o'lchaymiz.

## Asosiy g'oya

### Savoldan manbaga

ASD ACSC, CISA va hamkorlarining log yo'riqnomasi to'rt omilni ajratadi: tashkilot tasdiqlagan logging siyosati, markazlashgan kirish va korrelyatsiya, xavfsiz saqlash va log butunligi, tegishli tahdidlarga mos detection strategiyasi. Tayyorgarlikda bularning har biri savolga aylanadi: siyosat bo'yicha nima yozilishi kerak edi, haqiqatda nima kelyapti, u qayerda saqlanadi va unga kim ishonadi, qaysi tahdid uchun qoida bor.

Manbalar ro'yxatidan boshlamang. Tahdid modelidan (4-dars) keladigan savoldan boshlang. Avtopark uchun eng muhim savollar quyidagicha.

| Savol | Kerakli manba | Qaysi darsda |
|---|---|---|
| Internetga ochiq serverga kim kirdi? | `linux` (`sshd`), flow, firewall | 12, 17 |
| Serverda nima ishga tushdi va qaysi fayl o'zgardi? | `auditd` | 13 |
| Ichkarida qaysi hostdan qaysisiga o'tildi? | flow, `sshd`, Windows logon | 50 |
| Cloud'da kim, qaysi kalit bilan nima qildi? | CloudTrail | 18, 69 |
| Ma'lumot o'qildi yoki chiqib ketdimi? | CloudTrail data event, flow, proxy | 49 |

Har satrda aktiv ham bor. 4-darsdagi aktivlar reyestri bo'lmasa, "server loglari yig'ilyapti" degan gapni tekshirib bo'lmaydi: qaysi server?

### Uch holatni ajrating

Manba uch holatda bo'ladi va uchalasi boshqa ish talab qiladi:

| Holat | Belgisi | Nima qilinadi |
|---|---|---|
| Yo'q | hostdan shu turdagi hodisa hech qachon kelmagan | yoqish yoki bo'shliq deb yozish |
| Jim qolgan | oldin kelgan, hozir yo'q | agent va pipeline'ni tekshirish (19, 30-darslar) |
| Bor, lekin yetarli emas | hodisa keladi, kerakli maydon yoki tur yo'q | audit qoidasi yoki event selector o'zgartiriladi |

Uchinchi holat eng xavflisi, chunki dashboard yashil ko'rinadi.

## Chuqurroq: qoida manbaga bog'liq

Sigma qoidasida `logsource` qoida qaysi turdagi logga mo'ljallanganini aytadi, `detection` esa maydon shartlarini (32-dars). Qoida o'z manbasi yo'q muhitda xato bermaydi, u shunchaki jim turadi. Shuning uchun tayyorlik tekshiruvida har qoida uchun uch savol beriladi: manbasi yoqilganmi, shartidagi maydonlar haqiqatan to'ldirilyaptimi, va qoida ijobiy namunada ishlaganini ko'rganmisiz (35-dars).

Ijobiy namuna uchun hodisani kutib o'tirilmaydi. Nazoratli mashq to'plami ishlatiladi: real tizimda purple team sinovi (106-dars), laboratoriyada esa boshqa sana va `seed` bilan yaratilgan ssenariylar. Tekshirilayotgan hodisaning o'z ma'lumotida qoidani "sinab", keyin o'sha hodisada ishlaganiga xursand bo'lish aylana mantiq.

ATT&CK detection strategiyalari texnikani kuzatish uchun qanday analytic va ma'lumot komponentlari kerakligini tasvirlaydi (5-dars). Bu yordamchi xarita: u sizning hostingizda audit qoidasi yozilganini bilmaydi.

### Boshqa tayyorgarlik bandlari

Capstone'ni boshlashdan oldin yozib qo'yiladiganlar (83-dars):

- barcha vaqtlar UTC'da o'qiladi; Toshkent vaqti UTC+5, ya'ni `22:00Z` ertasi kuni soat 03:00;
- hodisa kartasi, navbatchi va zaxira kishi, muhokama kanali (buzilgan bo'lishi mumkin bo'lgan tizimdan tashqarida);
- log saqlash muddati: dalil o'chib ketmasligi uchun tegishli oraliq ushlab qolinadi (20-dars);
- kim containment amalini tasdiqlaydi va kim uni bajaradi.

### Bo'shliq yozuvi qanday ko'rinadi

Topilgan har telemetriya bo'shlig'i bir qatorlik "yo'q" emas, qaror qabul qilsa bo'ladigan yozuv bo'lsin. Unda to'rt narsa bor: qaysi savol javobsiz qoladi, qaysi aktivda, hozir uni qisman nima qoplaydi va kim, qachongacha yopadi. Masalan:

```text
Savol: dc01'da qaysi process ishga tushgan?
Aktiv: dc01 (critical)
Qisman qoplaydi: Windows Security logi (auditga kiritilgan turlar)
Qoplamaydi: fayl, registry va tarmoq tafsilotlari
Egasi: IT, muddat: keyingi o'zgarish oynasi
```

"Qisman qoplaydi" satri halollik uchun kerak. Manba yo'qligi to'liq ko'rlikni ham, to'liq xavfsizlikni ham bildirmaydi. Saqlash muddatini ham shu yerda yozing: hodisa uch hafta oldin boshlangan bo'lsa va logning issiq qatlami ikki hafta saqlansa, savol javobsiz qoladi, arxivdan tiklash esa vaqt oladi (20-dars).

## Misol: nimani ko'ra olamiz

> **Ta'lim maqsadida.** Bu yerda server, login va cloud yozuvlarining inventari sintetik loglarda ko'rsatiladi; real tizimda bunday yozuvlar shaxsga doir ma'lumotni o'z ichiga olishi mumkin. Ularni faqat tizim egasi bergan vakolat, e'lon qilingan maqsad va zarur hajm doirasida yig'ing (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

`soc.capstone()` uch kunlik ma'lumot beradi. Birinchi savol: muhim serverlardan nima kelyapti?

```soc run
const cap = soc.capstone();
const ev = cap.dataset.events;
const servers = soc.assets.filter((a) => a.criticality === "critical" || ["www", "app01", "mon01"].includes(a.name));
for (const a of servers) {
  const by = soc.groupBy(ev.filter((e) => e.host === a.name), (e) => e.source);
  const list = [...by].map(([s, es]) => `${s}=${es.length}`).sort().join(" ");
  console.log(`${a.name.padEnd(6)} ${a.criticality.padEnd(8)} ${a.os.padEnd(22)} ${list || "HODISA YO'Q"}`);
}
```

```text
www    medium   Ubuntu 24.04           auditd=4 flow=1 linux=330 web=75
dc01   critical Windows Server 2022    windows=360
app01  high     Ubuntu 24.04           auditd=8 flow=1 linux=7
db01   critical Ubuntu 24.04           auditd=5 linux=16
mon01  medium   Ubuntu 24.04           HODISA YO'Q
```

Uchta kuzatuv chiqadi. `dc01` crown jewel bo'lsa ham undan faqat `windows` hodisalari bor, `sysmon` yo'q: process tafsiloti bu hostda cheklangan. `mon01` dan birorta ham hodisa kelmagan, holbuki flow yozuvlariga ko'ra har kecha fayl serveridan katta hajmli ma'lumot shu serverga boradi: uning o'z logini ochib bo'lmaydi. `www` va `app01` da `auditd` bor, lekin hodisa soni juda kam. Bu "audit yoqilgan" degani, "hamma narsa yoziladi" degani emas: qaysi syscall va fayllar kuzatilayotgani audit qoidalariga bog'liq (13-dars). `flow=1` kabi sonlar ham shuni eslatadi: inventar ustunidagi manba nomi qamrov chuqurligini ko'rsatmaydi.

Endi qoidalar paketini alohida mashq to'plamida sinaymiz. Keyin bitta manbani olib tashlab, natija qanday o'zgarishini ko'ramiz:

```soc run
const drill = soc.day({ date: "2026-02-16", seed: 9, scenarios: ["ssh-bruteforce", "linux-persistence", "cloud-key"] });
const rules = soc.detect.library();
const full = soc.detect.evaluate(rules, drill);
for (const s of full.scenarios) console.log(`${s.scenario}: ${s.rules.length} ta qoida ushladi`);
console.log("hodisa recall:", full.events.recall, "| yolg'on alert:", full.alerts.fp);

// Real akkauntda S3 data event'lar yoqilmagan bo'lsa:
const noData = drill.events.filter((e) => e.data.eventName !== "GetObject");
const count = (es: typeof noData) => soc.detect.run(soc.detect.get("S3'dan ommaviy"), es).length;
console.log("S3 qoidasi, data event bor:", count(drill.events), "| yo'q:", count(noData));

const c = soc.attack.coverage(rules, { of: ["T1110.001", "T1021.004", "T1098.004", "T1552.001", "T1078.004", "T1098.001", "T1530"], data: drill });
soc.attack.printCoverage(c);
```

```text
linux-persistence: 1 ta qoida ushladi
ssh-bruteforce: 1 ta qoida ushladi
cloud-key: 3 ta qoida ushladi
hodisa recall: 0.977 | yolg'on alert: 0
S3 qoidasi, data event bor: 1 | yo'q: 0
 texnika   | nom                          | telemetriya    | qoida | sinalgan
-----------+------------------------------+----------------+-------+----------
 T1110.001 | Password Guessing            | linux          | 1     | ha
 T1021.004 | SSH                          | -              | 0     | yo'q
 T1098.004 | SSH Authorized Keys          | auditd         | 1     | ha
 T1552.001 | Credentials In Files         | -              | 0     | yo'q
 T1078.004 | Cloud Accounts               | idp,cloudtrail | 0     | yo'q
 T1098.001 | Additional Cloud Credentials | cloudtrail     | 1     | ha
 T1530     | Data from Cloud Storage      | cloudtrail     | 1     | ha
Maxraj 7. Telemetriya 71%, qoida 57%, sinalgan 57%.
```

Mashq to'plamida har ssenariyni kamida bitta qoida ushladi va yolg'on alert yo'q. Ikkinchi qism muhimroq. S3 obyektlarini o'qish (`GetObject`) CloudTrail'da data event hisoblanadi, AWS hujjatiga ko'ra trail va event data store'lar data event'larni odatiy holatda yozmaydi. Yoqilmagan akkauntda ommaviy o'qish qoidasi hech qachon ishlamaydi va eng og'ir savol, "nima o'qildi", javobsiz qoladi. Laboratoriyada bu hodisalar bor, real akkauntingizda borligini o'zingiz tekshiring. Data event'lar alohida haq evaziga yoziladi, shuning uchun muhim bucket'lar tanlab yoqiladi.

Qamrov jadvali bo'sh joylarni nomlaydi: `T1552.001` (fayldan kalit o'qish), `T1021.004` (SSH orqali o'tish) va `T1078.004` (cloud akkauntdan foydalanish) uchun paketda qoida yo'q. "Qoida 57%" degan son yetti texnikadan iborat qo'lda tanlangan maxrajga tegishli, butun ATT&CK'ka emas (39-dars). Bo'shliqlarni hozir yozib qo'yamiz; ularning bir qismini 115-darsda yangi qoida bilan yopasiz.

### Mashq: bo'shliqlar ro'yxati

Inventarni qo'lda o'qish besh host uchun oson, yuz host uchun emas. `gaps` funksiyasini yozing: u aktivlar va hodisalardan yetishmayotgan `host:manba` juftliklarini muhimlik tartibida chiqaradi.

```soc run
type Asset = { name: string; os: string; criticality: string };
type Seen = { host?: string; source: string };
const RANK: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };

function gaps(assets: Asset[], events: Seen[]): string[] {
  // TODO: Ubuntu hostiga "linux" va "auditd", Windows hostiga "windows" va "sysmon" manbasi kerak.
  // Natija: "host:manba" qatorlari; avval critical, keyin high, medium, low;
  // bir darajada host nomi, keyin manba nomi bo'yicha. Boshqa OS uchun talab yo'q.
  return [];
}

const cap = soc.capstone();
console.log(gaps(soc.assets.filter((a) => ["www", "app01", "dc01", "ws-103"].includes(a.name)), cap.dataset.events));
```

```soc test
const A = (name: string, os: string, criticality: string) => ({ name, os, criticality });
check("Ubuntu hostida ikkala manba yo'q bo'lsa ikki qator", () => gaps([A("x1", "Ubuntu 24.04", "high")], []).join() === "x1:auditd,x1:linux");
check("bor manba bo'shliq emas", () => gaps([A("x1", "Ubuntu 24.04", "high")], [{ host: "x1", source: "linux" }]).join() === "x1:auditd");
check("boshqa hostning hodisasi hisoblanmaydi", () => gaps([A("w1", "Windows Server 2022", "high")], [{ host: "w2", source: "sysmon" }, { host: "w1", source: "windows" }]).join() === "w1:sysmon");
check("tartib: avval critical, keyin nom", () => gaps([A("b", "Ubuntu 24.04", "low"), A("z", "Windows 11", "critical"), A("a", "Windows 11", "critical")], []).join() === "a:sysmon,a:windows,z:sysmon,z:windows,b:auditd,b:linux");
check("laboratoriya ma'lumotida www va app01 qamralgan", () => gaps(soc.assets.filter((a) => a.name === "www" || a.name === "app01"), soc.capstone().dataset.events).length === 0);
```

## Qachon qo'llamaslik kerak

Faol hodisa davom etayotganda tayyorgarlikni bir haftalik loyiha qilmang. Agar hujumchi hozir ishlayotgan bo'lsa, inventar o'n daqiqalik bo'ladi: qaysi manba bor, qaysi biri yo'q, va darhol triage. To'liq jadval keyin to'ldiriladi.

Hamma narsani yoqish ham yechim emas. Har yangi manba narx, shovqin va shaxsga doir ma'lumot hajmini oshiradi (21-dars). "Har ehtimolga qarshi" yig'ilgan, hech kim o'qimaydigan log himoya emas.

Hodisa paytida logging sozlamasini o'zgartirish ehtiyot talab qiladi. Yangi audit qoidasi kelajakni ko'rsatadi, o'tgan voqeani tiklamaydi. Buzilgan hostda agent o'rnatish yoki konfiguratsiyani almashtirish dalilni o'zgartiradi: avval mavjud loglarni nusxalang (95-dars).

Qamrov foizini maqsadga aylantirmang. Bitta zaif qoida katakni "yopadi", lekin real hujumni ushlamasligi mumkin.

## Amalda nima qilish kerak

- Har muhim aktiv uchun kutilgan manbalar jadvalini yozing va uni haftada bir avtomatik solishtiring.
- Har qoidaning yonida manbasi, egasi va oxirgi ijobiy sinov sanasini saqlang.
- Cloud akkauntida management event va tanlangan data event yoqilganini konsoldan tekshiring, taxmin qilmang.
- Bo'shliqlar ro'yxatini hodisa kartasiga biriktiring: keyin "topilmadi" degan har xulosa shu ro'yxat bilan birga o'qiladi.
- Manbalar soatini va vaqt mintaqasini bir joyda yozib qo'ying.
- Eskalatsiya: crown jewel hostdan log kelmayotgan bo'lsa, bu alohida chipta va egasi bor ish.

## Xulosa

- Tayyorgarlik savoldan boshlanadi: kim kirdi, nima bajardi, qayerga o'tdi, nimani o'qidi.
- "Manba yo'q", "jim qolgan" va "yetarli emas" uch xil holat; manba nomi borligi chuqurlikni bildirmaydi.
- Qoida manbasiz jim turadi, shuning uchun uni alohida mashq to'plamida ijobiy namuna bilan sinang.
- S3 data event yoqilmasa, "nima o'qildi" savoli javobsiz qoladi.
- Bo'shliqlar ro'yxati keyingi darslarda har xulosaning chegarasi bo'ladi. Keyingi dars: alertlar navbati, triage va scoping.
