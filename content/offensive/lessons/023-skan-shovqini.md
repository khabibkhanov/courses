---
n: 23
slug: skan-shovqini
title: "Skan tezligi, shovqin va IDS: qanday ko'rinamiz"
summary: "Har skan himoyachi tomonda iz qoldiradi: firewall yozuvlari, IDS alert'lari, ilova loglari. Nmap timing shablonlari, IDPS aniqlash usullari (signature, anomaly, stateful protocol analysis), threshold va oyna mantiqi, false positive va false negative. Laboratoriyada tezlik alert vaqtini o'zgartiradi, lekin izni yo'qotmaydi; o'z qoidangizni qo'shasiz va RoE tezlik chegarasini tekshirasiz."
duration: 55
sources:
  - id: nmap-timing
    note: "Timing and Performance: T0-T5 shablonlari, T0, T1, T2 dagi probe'lar orasidagi kutish, T3 default ekani"
  - id: nist-800-94
    note: "2-bo'lim: false positive, false negative, tuning, uch aniqlash usuli va IDPS turlari; threshold tushunchasi"
  - id: attack-t1046
    note: "T1046 Network Service Discovery: Discovery taktikasi va M1031, M1030 mitigatsiyalari"
quiz:
  - q: "Laboratoriyada T1 bilan bitta host skan qilindi: `port-scan` qoidasi ishlamadi, `port-scan-slow` 11 daqiqadan keyin ishladi. To'g'ri xulosa qaysi?"
    options:
      - "Sekin skan IDS'ga ko'rinmaydi, chunki asosiy `port-scan` qoidasi ishlamadi"
      - "Aniqlash qoida oynasiga bog'liq: uzun oyna sekin skanni ham ko'radi"
      - "T1 da paketlar deyarli yuborilmaydi, shuning uchun firewall logi bo'sh"
      - "Alert 11 daqiqa kechikkani uchun skan aniqlanmagan deb hisoblanadi"
    answer: 1
    explain: "`port-scan` 60 soniyalik oynada 15 xil port kutadi, T1 da bunday zichlik yo'q. `port-scan-slow` 24 soatlik oyna bilan yig'ib boradi. Har probe firewall logiga tushadi, alert bo'lmasa ham dalil bor."
  - q: "Threshold asosidagi qoida 60 soniyada 15 xil portda alert beradi. Threshold'ni 3 ga tushirishning eng ehtimoliy narxi qaysi?"
    options:
      - "Aniqlash tezlashadi va signal sifati avvalgidek qolaveradi"
      - "Firewall 3 ta portdan keyin qonuniy ulanishlarni to'sa boshlaydi"
      - "False positive ko'payadi: oddiy mijoz va monitoring ham alert beradi"
      - "False negative ko'payadi: sekin skanlar qoidadan o'tib keta boshlaydi"
    answer: 2
    explain: "NIST SP 800-94 ta'kidlaganidek, false positive va false negative'ni birga yo'qotib bo'lmaydi: birini kamaytirish odatda ikkinchisini oshiradi. Past chegara qonuniy faollikni ham ushlaydi. IDS o'zi to'sib qo'ymaydi."
  - q: "Ma'lum zaif so'rov naqshini paketda qidiradigan, lekin yangi turdagi faollikni ko'rmaydigan aniqlash usuli qaysi?"
    options:
      - "Signature-based"
      - "Anomaly-based"
      - "Stateful protocol analysis"
      - "Host-based IDPS"
    answer: 0
    explain: "Signature-based usul kuzatilayotgan hodisani ma'lum tahdid naqshi bilan solishtiradi: ma'lum narsaga yaxshi, noma'lumiga zaif. Anomaly-based normal profildan chetlanishni qidiradi. Host-based bu usul emas, joylashuv turi."
  - q: "RoE'da tezlik 10 paket/s bilan cheklangan. Pentester T5 ni tanladi. Laboratoriya modeli nima qiladi?"
    options:
      - "RoE buzilmasin deb, skan amalini to'liq rad etadi"
      - "Shablon ustun bo'lgani uchun T5 tezligida bajaradi"
      - "T5 tezligida bajarib, hisobotga ogohlantirish yozib qo'yadi"
      - "Tezlikni RoE chegarasiga tushiradi va izohda aytadi"
    answer: 3
    explain: "Modeldagi `effectivePps` shablon va `rate` qiymatidan kichigini oladi, so'ng RoE chegarasidan oshsa chegaraga tushiradi. Real vositada bu cheklovni pentesterning o'zi qo'yishi shart: kelishilgan chegara majburiyat."
  - q: "Mijoz SOC'i: \"skaningizni ko'rmadik, demak himoyamiz ko'r\". Pentester uchun eng to'g'ri keyingi qadam?"
    options:
      - "Aniqlay olmaslikni hisobotda darhol critical zaiflik deb yozish"
      - "Loglarda hodisa, SIEM va qoidani ajratib tekshirish"
      - "Alert chiqishi uchun skanni RoE'dan tezroq qilib takrorlab ko'rish"
      - "SOC xodimlari alertni o'tkazib yuborgan deb xulosa qilish"
    answer: 1
    explain: "Ko'rmaslikning kamida uch sababi bor: log yozilmagan, log yetib bormagan yoki qoida yo'q. Har biri boshqa tuzatish talab qiladi. Ruxsatsiz tezlashtirish RoE'ni buzishi mumkin."
  - q: "Xmas skan (FIN, PSH, URG bayroqlari) laboratoriyada bitta paketdayoq alert berdi. Nega bunday qoida uchun katta threshold shart emas?"
    options:
      - "Bunday bayroqlar birikmasi normal TCP'da uchramaydi"
      - "Skanerlangan port ochiq, shuning uchun bitta paket yetarli"
      - "Xmas paketini doim serverdagi zararli dastur yuboradi"
      - "Firewall bunday paketni tekshirmasdan ichkariga o'tkazadi"
    answer: 0
    explain: "Normal holat mashinasida bunday segment bo'lmaydi, shuning uchun protokol anomaliyasi sifatida bitta hodisa yetarli. Threshold ko'proq qonuniy faollikka o'xshaydigan narsalar (ko'p ulanish) uchun kerak."
task:
  title: "IDS threshold qoidasini yozish"
  prompt: |
    `alerts(events, rule)` funksiyasini yozing. `events` - firewall yozuvlari: `{ t, src, dport }` (`t` soniyada, tartiblanmagan bo'lishi mumkin). `rule` - `{ threshold, windowSec }`. Manba alert beradi, agar `windowSec` uzunligidagi biror oynada (chegaralari ham kiradi) kamida `threshold` ta **xil** portga urinsa. Natija alert bergan manbalar ro'yxati, alifbo tartibida.
  lang: ts
  starter: |
    type Ev = { t: number; src: string; dport: number };
    type Rule = { threshold: number; windowSec: number };

    function alerts(events: Ev[], rule: Rule): string[] {
      // TODO: oyna va "xil port" hisobini qo'shing
      const count: Record<string, number> = {};
      for (const e of events) count[e.src] = (count[e.src] ?? 0) + 1;
      return Object.keys(count).filter((s) => count[s] >= rule.threshold).sort();
    }

    const log: Ev[] = [1, 2, 3, 4, 5].map((i) => ({ t: i * 100, src: "203.0.113.50", dport: 20 + i }));
    console.log(alerts(log, { threshold: 5, windowSec: 60 }));
  solution: |
    type Ev = { t: number; src: string; dport: number };
    type Rule = { threshold: number; windowSec: number };

    function alerts(events: Ev[], rule: Rule): string[] {
      const bySrc: Record<string, Ev[]> = {};
      for (const e of events) (bySrc[e.src] ??= []).push(e);
      return Object.keys(bySrc)
        .filter((src) => {
          const list = bySrc[src].slice().sort((a, b) => a.t - b.t);
          return list.some((end) => {
            const ports = list.filter((e) => e.t <= end.t && e.t >= end.t - rule.windowSec).map((e) => e.dport);
            return new Set(ports).size >= rule.threshold;
          });
        })
        .sort();
    }

    const log: Ev[] = [1, 2, 3, 4, 5].map((i) => ({ t: i * 100, src: "203.0.113.50", dport: 20 + i }));
    console.log(alerts(log, { threshold: 5, windowSec: 60 }));
  solutionNotes: |
    - Har manba alohida hisoblanadi: ikki manbaning portlari qo'shilmaydi.
    - Takroriy urinish bitta portni ikki marta sanamaydi, shuning uchun `Set` ishlatiladi.
    - Oyna sirpanadi: har hodisani oynaning oxiri deb olib, orqaga `windowSec` qaraladi.
    - Bu yechim soddaligi uchun kvadratik; katta logda ikki ko'rsatkichli oyna kerak.
  checklist:
    - "oynadan tashqaridagi urinishlar qo'shilmaydi"
    - "bir xil portga qayta urinish bir marta sanaladi"
    - "manbalar alohida hisoblanadi"
    - "kirish tartiblanmagan bo'lsa ham natija to'g'ri"
---

## Muammo

Pentest ikkinchi kunida mijozning xavfsizlik jamoasidan qo'ng'iroq keladi: "Tungi soat ikkida serverlarimizga kimdir ulanmoqchi bo'ldi, sizmisiz?" Javob berish uchun uch narsa kerak: qaysi manbadan, qachon va qaysi nishonga nima yuborganingiz. Logbook'ingiz bo'lmasa, mijoz haqiqiy hujumni sizning ishingiz deb yopib qo'yishi yoki sizning skaningiz uchun incident ochib, butun jamoani oyoqqa turg'azishi mumkin.

Teskari holat ham bor. Skan tugadi, SOC hech narsa demadi. Bu "bizni ko'rishmadi, himoya yomon" degani emas. Firewall deny yozuvlarini saqlamagan bo'lishi, SIEM ularni qabul qilmagan bo'lishi yoki qoida threshold'i baland bo'lishi mumkin. Pentester skan qanday ko'rinishini tushunmasa, mijozga foydali tavsiya bera olmaydi.

Uchinchi xato amaliyroq: skaner default tezlikda ishga tushiriladi va zaif VPN qurilmasi yoki eski firewall'ning holat jadvali to'ladi. Endi bu sinov emas, xizmat uzilishi. Tezlik RoE'ning bir qismi (3-dars).

## Asosiy g'oya

### Skan hech qachon izsiz emas

Har probe yo'ldagi qurilmalar uchun oddiy paket. Firewall uni ruxsat yoki rad etish qoidasi bo'yicha yozadi. IDS (Intrusion Detection System, aniqlash tizimi) paketlar oqimidan naqsh qidiradi. Ulanish tugallansa (connect skan, banner o'qish), ilova ham o'z logiga yozadi. MITRE ATT&CK bunday faoliyatni `T1046` Network Service Discovery deb tasniflaydi, taktikasi Discovery. Ya'ni himoyachi uchun bu ma'lum, nomlangan xatti-harakat.

Shuning uchun pentester maqsadi ko'rinmaslik emas. Maqsad: kelishilgan tezlikda ishlash, har amalni vaqt bilan yozib borish va mijozga "biz shuni yubordik, siz shuni ko'rishingiz kerak edi" deb ko'rsatish.

### Timing shablonlari

Nmap hujjati olti shablon nomlaydi: `T0` paranoid, `T1` sneaky, `T2` polite, `T3` normal (default), `T4` aggressive, `T5` insane. Hujjatga ko'ra `T0` portlarni bittalab, probe'lar orasida 5 daqiqa atrofida kutib tekshiradi, `T1` da bu kutish 15 soniya atrofida, `T2` da 0.4 soniya atrofida. `T3` dan boshlab parallel yuborish bor va qat'iy kutish yo'q.

Amalda tanlov ikki savolga javob beradi. Nishon qancha yukni ko'taradi va engagement'da qancha vaqt bor? Juda tez skan javoblarni yo'qotadi (paket tushib qoladi, ochiq port `filtered` ko'rinadi). Juda sekin skan oynaga sig'maydi: bir necha daqiqalik ish soatlarga cho'ziladi. Ruxsat berilgan ishda sekinlashtirishning asosiy sababi nishonni asrash, masalan eski uskuna yoki production xizmati.

### IDPS qanday qaror qiladi

NIST SP 800-94 aniqlash va oldini olish tizimlarini (IDPS) uch usul bo'yicha ajratadi:

| Usul | Qanday ishlaydi | Kuchli tomoni | Zaif tomoni |
|---|---|---|---|
| Signature-based | hodisani ma'lum tahdid naqshi bilan solishtiradi | ma'lum hujumga aniq | yangi va o'zgargan variantni o'tkazib yuboradi |
| Anomaly-based | normal profildan sezilarli chetlanishni qidiradi | noma'lum faollikni ham ko'radi | ko'p false positive |
| Stateful protocol analysis | protokolning har holati uchun kutilgan xulqni tekshiradi | ko'p qadamli anomaliyani ko'radi | resurs talab qiladi |

Joylashuv bo'yicha ham turlari bor: network-based, wireless, network behavior analysis (oqimlardagi g'ayrioddiy naqsh) va host-based. Port skanni tarmoq sensori port soniga qarab ko'radi, bitta host ichidagi ulanishni esa host sensori.

**Threshold** (chegara qiymati) normal va g'ayrioddiy o'rtasidagi chiziq: masalan "60 soniyada 15 xil port". Uni past qo'ysangiz qonuniy monitoring ham alert beradi (false positive). Baland qo'ysangiz haqiqiy faollik o'tib ketadi (false negative). SP 800-94 bu ikkisini birga nolga tushirib bo'lmasligini va sozlash (tuning) doimiy ish ekanini ta'kidlaydi.

## Chuqurroq: oyna, chegara va signal

Port skan qoidasi to'rt parametrdan iborat: nima sanaladi (xil port, xil host yoki maxsus bayroqli paket), kim bo'yicha guruhlanadi (manba, yoki manba va nishon jufti), oyna uzunligi va chegara. Har parametr bitta ko'r nuqta beradi.

- Faqat (manba, nishon) bo'yicha guruhlansa, ko'p host'ga bitta portdan so'rov (host sweep) ko'rinmaydi. Buning uchun "xil host soni" qoidasi kerak.
- Qisqa oyna sekin faollikni yig'a olmaydi. Uzun oyna (soatlar) buni ko'radi, lekin ko'proq holat saqlaydi va kechroq xabar beradi.
- TCP bayroqlarining g'ayrioddiy birikmasi (NULL, FIN, Xmas) normal ulanishda uchramaydi, shuning uchun unga threshold 1 qo'yish mumkin.
- Alert bermagan hodisa ham dalil: firewall logidagi deny yozuvlari keyinchalik SIEM'da qayta ishlanadi.

Laboratoriyada to'rtta qoida bor: `port-scan` (60 soniyada 15 port), `port-scan-slow` (24 soatda 25 port), `host-sweep` (60 soniyada 5 host) va `anomalous-tcp-flags`. Chegaralar o'quv modeli uchun o'ylab topilgan, real mahsulot default'lari emas.

Tezlik va signal orasidagi munosabatni hisoblash mumkin. Sekundiga `r` paket yuborilsa va oyna `W` soniya bo'lsa, oynaga `r * W` atrofida probe tushadi. Bu son chegaradan katta bo'lsa, qisqa oynali qoida ishlaydi. Himoyachi uchun xulosa: bitta oyna yetmaydi, turli uzunlikdagi oynalar birga ishlatiladi.

## Misol: laboratoriyada skan izi

> **Ta'lim maqsadida.** Tezlikni o'lchaydigan port skani faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-5-moddasi (Kompyuter sabotaji) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Uch xil tezlik, bitta nishon

```pt run
const rows = [1, 3, 4].map((timing) => {
  const lab = pt.lab();
  const s = lab.net.scan("www.avtopark.test", { timing });
  return { shablon: "T" + timing, paket: s.packets, davomiyligi: s.duration, birinchi_alert: s.alerts[0]?.rule, vaqti: s.alerts[0]?.time };
});
pt.table(rows);
```

```text
 shablon | paket | davomiyligi | birinchi_alert | vaqti
---------+-------+-------------+----------------+------------------
 T1      | 199   | 49 daq 45 s | port-scan-slow | 2026-03-02 09:11
 T3      | 199   | 1.99 s      | port-scan      | 2026-03-02 09:00
 T4      | 199   | 0.398 s     | port-scan      | 2026-03-02 09:00
```

Paket soni uchalasida bir xil: nishonga yuborilgan narsa o'zgarmadi. O'zgargani zichlik. `T3` va `T4` da 60 soniyalik qoida darhol ishladi. `T1` da u jim qoldi, lekin 24 soatlik qoida 11 daqiqadan keyin alert berdi. Sekin skan alert'ni kechiktiradi, yo'qotmaydi. Vaqtlar modelniki, real tarmoqda javob kechikishi va qayta yuborishlar qiymatni o'zgartiradi.

### Himoyachi nimani ko'radi

```pt run
const lab = pt.lab();
lab.net.scan("www.avtopark.test", { ports: [21, 22, 23, 25, 80, 443, 3306, 3389], type: "connect" });
const n: Record<string, number> = {};
for (const e of lab.eng.telemetry) {
  const k = e.source + "/" + e.kind + (e.data?.action ? " " + e.data.action : "");
  n[k] = (n[k] ?? 0) + 1;
}
pt.table(Object.entries(n).map(([hodisa, soni]) => ({ hodisa, soni })));
lab.net.printNoise();
```

```text
 hodisa          | soni
-----------------+------
 fw/conn deny    | 5
 fw/conn reject  | 1
 fw/conn allow   | 2
 web/app-connect | 2
 fw/flow-summary | 1
Loglangan probe: 8 (allow 2, deny 5, reject 1); alert: 0
```

Sakkiz port skan qilindi va alert yo'q: 15 lik chegara ostida. Lekin firewall har probe'ni yozdi, rad etilganlarini ham, va ikki ochiq portga to'liq ulanish web server logida ko'rindi. "Alert yo'q" bilan "ko'rinmadi" bir narsa emas. Hisobotda shunday yoziladi: firewall yozuvlari mavjud, ularni jamlaydigan qoida yo'q.

### O'z qoidangiz va g'ayrioddiy bayroqlar

```pt run
const lab = pt.lab();
lab.net.addIdsRule({ name: "kam-port-24h", distinct: "port", threshold: 6, windowSec: 86400 });
const a = lab.net.scan("api.avtopark.test", { ports: [22, 80, 443, 3306, 5432, 6379, 8080, 8443] });
console.log(a.alerts.map((x) => x.rule).join(", "));
const x = lab.net.scan("www.avtopark.test", { ports: [80], type: "xmas" });
for (const al of x.alerts) console.log(al.rule, "|", al.message);
const limited = pt.lab({ engagement: { scope: { include: ["avtopark.test", "*.avtopark.test", "198.51.100.0/24"] }, rateLimit: 10 } });
const s = limited.net.scan("www.avtopark.test", { timing: 5 });
console.log(s.rate, s.duration, s.notes[0]);
```

```text
kam-port-24h
anomalous-tcp-flags | 203.0.113.50: g'ayrioddiy TCP bayroqlari (FPU), 1 daq 0 s oynada
10 19.9 s tezlik RoE chegarasiga tushirildi: 10 paket/s
```

Yangi qoida sakkiz portli skanni ushladi. Uning narxi ham bor: olti xizmatga ulanadigan qonuniy monitoring serveri ham alert beradi, shuning uchun bunday qoidaga allowlist kerak bo'ladi. Xmas paketi bitta yuborilganda ham `anomalous-tcp-flags` ishladi. Oxirgi qatorlar RoE chegarasini ko'rsatadi: `T5` so'ralgan bo'lsa ham model tezlikni 10 paket/s ga tushirdi. Real vositada bunday avtomatik cheklov kafolati yo'q, chegarani o'zingiz sozlaysiz va logbook'ga yozasiz.

### Mashq: threshold qoidasi

Himoyachi sifatida o'z qoidangizni yozing. Starter faqat urinishlar sonini sanaydi: oynani ham, port takrorlanishini ham e'tiborga olmaydi.

```pt run
type Ev = { t: number; src: string; dport: number };
type Rule = { threshold: number; windowSec: number };

function alerts(events: Ev[], rule: Rule): string[] {
  // TODO: oyna va "xil port" hisobini qo'shing
  const count: Record<string, number> = {};
  for (const e of events) count[e.src] = (count[e.src] ?? 0) + 1;
  return Object.keys(count).filter((s) => count[s] >= rule.threshold).sort();
}

const log: Ev[] = [1, 2, 3, 4, 5].map((i) => ({ t: i * 100, src: "203.0.113.50", dport: 20 + i }));
console.log(alerts(log, { threshold: 5, windowSec: 60 }));
```

```pt test
const mk = (src: string, pairs: number[][]) => pairs.map(([t, dport]) => ({ t, src, dport }));
check("oynaga sig'gan 3 xil port alert beradi", () => alerts(mk("a", [[0, 22], [10, 80], [20, 443]]), { threshold: 3, windowSec: 60 }).join() === "a");
check("yoyilgan urinishlar qisqa oynada alert bermaydi", () => alerts(mk("a", [[0, 22], [100, 80], [200, 443]]), { threshold: 3, windowSec: 60 }).length === 0);
check("bitta portga qayta urinish bir marta sanaladi", () => alerts(mk("a", [[0, 22], [1, 22], [2, 22]]), { threshold: 2, windowSec: 60 }).length === 0);
check("manbalar qo'shilmaydi", () => alerts([...mk("a", [[0, 22], [1, 80]]), ...mk("b", [[2, 443]])], { threshold: 3, windowSec: 60 }).length === 0);
check("tartibsiz kirish va oyna chegarasi", () => alerts(mk("z", [[60, 3], [0, 1], [30, 2]]), { threshold: 3, windowSec: 60 }).join() === "z");
```

## Qachon qo'llamaslik kerak

**Aniqlashni chetlab o'tish bu kursning maqsadi emas.** Hujjatda `T0` va `T1` IDS'dan qochish bilan bog'lab tilga olinadi. Ruxsat berilgan baholashda mijozning aniqlash tizimidan yashirinish odatda qiymat bermaydi va RoE'da bo'lmasa ruxsat etilmaydi. Red team maqsadida ham bu alohida kelishiladi.

**Mo'rt tizimga tez skan.** Eski tarmoq uskunasi, sanoat qurilmasi, telemetriya shlyuzi yoki yuklama ostidagi VPN uchun tezlikni pasaytiring, oynani kelishing va to'xtatish kontaktini oldindan oling. Xizmat sekinlashsa, skan darhol to'xtatiladi.

**Juda sekin skanni keng diapazonda ishlatish.** `T0` bilan minglab port engagement oynasiga sig'maydi. Portlar ro'yxatini toraytirish yaxshiroq.

**Alert yo'qligidan xulosa.** IDS jim bo'lishi qoida, joylashuv yoki log yetkazish muammosi bo'lishi mumkin. Sababni tekshirmasdan "ko'r" demang.

**Alert borligidan xotirjamlik.** Alert SOC'da kim tomonidan, qancha vaqtda ko'rilgani alohida o'lchov.

## Himoyachi nuqtai nazaridan

Aniqlash uchun minimal to'plam: perimetr va ichki segmentlar firewall'ida rad etilgan ulanishlarni ham yozish, bu loglarni markaziy joyga yuborish, qisqa va uzun oynali port va host qoidalari, g'ayrioddiy TCP bayroqlari uchun alohida qoida. Ruxsat etilgan skanerlar (monitoring, vulnerability scanner) manbasi bo'yicha allowlist qilinadi, lekin allowlist'dagi manba buzilsa ham ko'rinishi uchun ularning odatiy xulqi ham kuzatiladi.

ATT&CK `T1046` uchun mitigatsiyalar orasida tarmoq segmentatsiyasi (`M1030`) va tarmoq darajasida tajovuzni to'sish (`M1031`) bor. Segmentatsiya skan topadigan narsani kamaytiradi: ochiq port bo'lmasa, aniqlash kechiksa ham zarar kichik.

Pentest hisobotiga yoziladi: skan boshlangan va tugagan vaqt, manba IP, nishonlar, tezlik, alert bergan va bermagan amallar jadvali. Bu jadval mijozga aniqlash bo'shlig'ini o'lchash imkonini beradi.

## Xulosa

- Har probe iz qoldiradi: firewall yozuvi doim, alert qoidaga bog'liq, ilova logi ulanish tugallansa.
- Timing shabloni paket sonini emas, zichlikni o'zgartiradi; tezlik nishon bardoshi va RoE bo'yicha tanlanadi.
- IDPS signature, anomaly yoki protokol tahliliga tayanadi; threshold false positive va false negative orasidagi kelishuv.
- Sekin faollikni uzun oynali qoida ko'radi, bitta qisqa oyna yetarli emas.
- Pentester vaqt, manba va nishonni yozib boradi, shunda mijoz uni haqiqiy hujumdan ajratadi.
