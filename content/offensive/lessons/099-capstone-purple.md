---
n: 99
slug: capstone-purple
title: "Capstone: purple team va aniqlash"
summary: "Avtopark monitoringi engagement davomida nimani ko'rdi: kelishilgan texnikalar ro'yxati bo'yicha xavfsiz emulyatsiya, har biri uchun aniqlandi, loglandi yoki ko'rinmadi natijasi, yetishmayotgan log manbalari va qoidalar, false positive bahosi hamda sinovdagi haqiqiy amallar qoldirgan izni tekshirish."
duration: 55
sources:
  - id: attack
    note: "Taktika va texnika identifikatorlari (laboratoriyada v20.1)"
  - id: sigma-spec
    note: "Qoida formati: logsource, detection, condition"
  - id: ctid-emulation
    note: "Adversary emulation rejalari kutubxonasi: real tahdid xatti-harakatlariga asoslangan sinov rejasi g'oyasi"
quiz:
  - q: "Emulyatsiyada LDAP orqali foydalanuvchilarni sanash \"missed\" chiqdi, izoh: manba yig'ilmaydi (edr). Birinchi tuzatish qaysi?"
    options:
      - "Kerakli log manbasini SIEM'ga ulash, keyin qoida yozib qayta sinash"
      - "Darhol yangi SIEM qoidasi yozish, manba kelmasa ham u texnikani ushlaydi"
      - "Manbasi yo'q texnikani rejadan olib tashlab, natijani qayta hisoblash"
      - "Shu texnikaga tegishli alert darajasini critical qilib, sinovni takrorlash"
    answer: 0
    explain: "Kelmayotgan ma'lumot ustida qoida ishlamaydi. Avval manba, keyin qoida, keyin qayta emulyatsiya. Daraja va rejani o'zgartirish ko'rinmaslikni yo'qotmaydi."
  - q: "Natija \"logged\" nimani bildiradi?"
    options:
      - "Hujum himoya vositasi tomonidan to'xtatilgan va bloklash jurnalga yozilgan"
      - "Alert berilgan, lekin tahlilchi uni zararsiz deb baholab, yopib qo'ygan"
      - "Hodisa yig'ilgan, alert yo'q: uni tahlilchi o'zi topishi kerak"
      - "Kerakli log manbasi ulanmagan, shuning uchun hodisa SIEM'da umuman yo'q"
    answer: 2
    explain: "Yig'ilgan hodisa tergovda yordam beradi, lekin o'z vaqtida ogohlantirmaydi. Manba yo'qligi \"missed\" toifasiga kiradi."
  - q: "\"Yangi domen akkaunti\" qoidasi HR yangi xodim yaratganda ham alert berdi. To'g'ri yondashuv qaysi?"
    options:
      - "Qoidani o'chirib, yangi akkauntlarni oyda bir marta qo'lda ko'rib chiqishga o'tish"
      - "Tasdiqlangan tiket va mas'ul akkaunt kontekstini qo'shib, false positive'ni o'lchash"
      - "SIEM'ga shovqin tushmasligi uchun barcha `4720` hodisalarini yig'ishdan chiqarish"
      - "HR jarayonidagi alert yolg'on bo'lgani uchun emulyatsiya natijasini noto'g'ri deb hisoblash"
    answer: 1
    explain: "Qoida o'z vazifasini bajaryapti, unga kontekst kerak. O'chirish ko'r nuqta yaratadi, loglarni kesish tergov imkonini yo'qotadi."
  - q: "Tenantlar orasidagi faktura o'qish sinovi hech qanday alert bermadi. Bu nimani ko'rsatadi?"
    options:
      - "Sinov noto'g'ri bajarilgan: haqiqiy buzilish bo'lganda firewall albatta alert berardi"
      - "Faktura o'qilishi xavfsiz: server 200 qaytargan va monitoring hech narsa sezmagan"
      - "Muammo tarmoqda: firewall qoidalari qattiqlashtirilsa, bunday so'rovlar darhol ko'rinadi"
      - "Umumiy qoidalar ilova mantig'ini ko'rmaydi, obyekt egasi bo'yicha hodisa kerak"
    answer: 3
    explain: "So'rov 200 status bilan o'tadi va oddiy trafikdan farqlanmaydi. Faqat ilova kim qaysi tenant obyektini so'raganini biladi."
  - q: "Emulyatsiyada yaratilgan `pt-test-01` akkaunti haqida qaysi qoida to'g'ri?"
    options:
      - "Keyingi sinovlarda qayta yaratmaslik uchun akkaunt domenda faol holda qoldiriladi"
      - "SOC sezmasligi uchun akkaunt mavjud real xodim nomiga o'xshatib yaratiladi"
      - "Kelishilgan nom bilan yaratiladi, qayd etiladi va oxirida o'chirilgani isbotlanadi"
      - "Test tugagach, akkaunt yaratilgani haqidagi log yozuvlari SIEM'dan o'chirib tashlanadi"
    answer: 2
    explain: "Test artefakti oldindan kelishilgan, oson ajratiladigan va qaytariladigan bo'ladi (87-dars). Yashirinish va log o'chirish kursning va RoE'ning chegarasidan tashqarida."
  - q: "Qamrov jadvalida 15 texnikadan 9 tasi \"detected\". Hisobotga qaysi gap to'g'ri?"
    options:
      - "Kelishilgan 15 protseduraning 9 tasida alert chiqdi, shu muhit uchun"
      - "Joriy monitoring real hujumlarning 60 foizini aniqlab, to'liq to'xtata oladi"
      - "Tashkilot ATT&CK matritsasidagi texnikalarning 60 foizini qoplagan"
      - "Alert bermagan qolgan 6 texnika ahamiyatsiz, ular hisobotga kirmaydi"
    answer: 0
    explain: "O'lchov faqat sinalgan protseduralar haqida. Texnikaning boshqa protsedurasi boshqa iz qoldirishi mumkin, alert esa to'xtatish emas."
task:
  title: "Aniqlash qamrovini hisoblash"
  prompt: |
    `coverage(items, collected)` funksiyasini yozing. Har element `{ technique, sources, alerted }`: `sources` - hodisa qaysi manbalarda paydo bo'ladi, `alerted` - qoida alert berdimi.

    Natija har element uchun:
    - `sources` dan hech biri `collected` ichida bo'lmasa: `"missed"` (alerted qiymatidan qat'i nazar);
    - aks holda `alerted` true bo'lsa: `"detected"`;
    - aks holda: `"logged"`.

    Funksiya `{ results, percent }` qaytaradi: `results` - kiritilgan tartibda `{ technique, result }`, `percent` - detected ulushi foizda, butun songa yaxlitlangan (bo'sh ro'yxatda 0).
  lang: ts
  starter: |
    type Item = { technique: string; sources: string[]; alerted: boolean };
    type Result = "detected" | "logged" | "missed";

    function coverage(items: Item[], collected: string[]): { results: { technique: string; result: Result }[]; percent: number } {
      // TODO: manba yig'ilishini tekshiring va foizni hisoblang
      const results = items.map((i) => ({ technique: i.technique, result: (i.alerted ? "detected" : "logged") as Result }));
      return { results, percent: 0 };
    }

    console.log(JSON.stringify(coverage([{ technique: "T1087.002", sources: ["edr"], alerted: false }], ["dc"])));
  solution: |
    type Item = { technique: string; sources: string[]; alerted: boolean };
    type Result = "detected" | "logged" | "missed";

    function coverage(items: Item[], collected: string[]): { results: { technique: string; result: Result }[]; percent: number } {
      const results = items.map((i) => {
        const seen = i.sources.some((s) => collected.includes(s));
        const result: Result = !seen ? "missed" : i.alerted ? "detected" : "logged";
        return { technique: i.technique, result };
      });
      const hit = results.filter((r) => r.result === "detected").length;
      return { results, percent: results.length ? Math.round((hit / results.length) * 100) : 0 };
    }

    console.log(JSON.stringify(coverage([{ technique: "T1087.002", sources: ["edr"], alerted: false }], ["dc"])));
  solutionNotes: |
    - Manba yig'ilmasa alert bo'lishi mumkin emas, shuning uchun bu shart birinchi.
    - Bir nechta manbadan bittasi yetadi: hodisa hech bo'lmasa bitta joyda ko'rinadi.
    - Foiz faqat detected bo'yicha: logged hali ogohlantirish emas.
    - Bo'sh ro'yxatda nolga bo'lish yo'q.
  checklist:
    - "Manbasi yig'ilmagan texnika missed"
    - "Yig'ilgan, alertsiz texnika logged"
    - "percent butun son, bo'sh ro'yxatda 0"
    - "Natija tartibi kirish tartibida"
---

## Muammo

Tahlil bosqichi Avtopark'ga nima noto'g'ri ekanini aytdi. Direktorning navbatdagi savoli boshqacha: "Haqiqiy hujumchi shularni qilsa, biz bilamizmi?" Aksariyat hisobotlar bu savolga javob bermaydi yoki "monitoringni kuchaytirish tavsiya qilinadi" degan bir gap bilan cheklanadi. Bunday tavsiyani hech kim bajara olmaydi: qaysi log, qaysi hodisa, qaysi qoida?

Purple team shu bo'shliqni yopadi: hujum tomonini bajarayotgan va himoya tomonini kuzatayotgan odamlar bir stolda ishlaydi. Maqsad yashirinish emas, aksincha, har qadam oldindan aytiladi va darhol "ko'rdingizmi?" deb so'raladi (85 va 86-darslar).

## Asosiy g'oya

### Reja

Emulyatsiya rejasi texnikalar ro'yxati bo'lib, har biri uchun xavfsiz protsedura, kutilayotgan log manbasi va mavjud qoida. Center for Threat-Informed Defense'ning emulation kutubxonasi real tahdid xatti-harakatlariga asoslangan rejalar beradi. Capstone'da ro'yxat kichikroq va mijoz topilmalariga bog'langan: AD yo'li (kirish, akkaunt, guruh), cloud kaliti, server kirishi, ma'lumot chiqarish xavfi.

Har band uchun uch natija:

- **detected** - kerakli manba yig'ildi va mos qoida alert berdi;
- **logged** - hodisa bor, lekin hech kim ogohlantirilmadi;
- **missed** - hodisa SIEM'ga kelmaydi.

Uch natija uch xil tuzatishni talab qiladi: detected qatorda javob jarayoni tekshiriladi, logged qatorga qoida yoziladi, missed qatorga avval log manbasi ulanadi.

### Xavfsizlik chegarasi

Emulyatsiya protsedurasi zarar yetkazmaydi: ma'lumot chiqarish o'rniga sun'iy fayl, C2 o'rniga mazmunsiz DNS nomlari, akkaunt yaratilsa kelishilgan nom va darhol qaytarish. Akkaunt, guruh va access key bandlari ATT&CK'da Persistence taktikasiga ham tegishli, lekin sinovdan keyin qoladigan kirish, log o'chirish va himoyani chetlab o'tish rejaga kirmaydi. Laboratoriyada emulyatsiya faqat telemetriya yozuvlarini yaratadi.

## Chuqurroq: qoida sifati

### Alert bor degani aniqlash bor degani emas

Qoida emulyatsiyada ishlashi uning foydali ekanini isbotlamaydi. Ikki o'lchov kerak: emulyatsiya hodisasini ushladimi (true positive) va oddiy kunlik faoliyatda nechta alert beradi (false positive). Laboratoriyada `background()` mijozning zararsiz faoliyatini qo'shadi: yangi xodim akkaunti, bitta noto'g'ri parol, oddiy Kerberos so'rovi.

### Bog'liqlik manbaga

Qoidaning mazmuni qaysi maydonga tayanishini ko'rsating. `4771` da manba IP va akkaunt nomi bo'lmasa, spraying qoidasi ishlamaydi. Audit siyosati yoqilmagan bo'lsa, hodisa umuman yozilmaydi (63-dars). Sigma formati qoidani mahsulotdan mustaqil yozishga xizmat qiladi: `logsource`, `detection` va `condition`, keyin SIEM tiliga aylantiriladi.

### Protsedura va texnika farqi

Bitta ATT&CK texnikasi ko'p usulda bajarilishi mumkin. "T1110.003 aniqlanadi" degani shu protsedura aniqlandi degani. Sekinroq yoki bir nechta manbadan kelgan urinish boshqa qoida talab qilishi mumkin. Hisobotda protsedurani aniq yozing.

### Sessiyani tashkil qilish

Purple team sessiyasida uch rol bor: texnikani bajaradigan (siz), loglarni kuzatadigan (mijozning SOC tahlilchisi) va qayd qiladigan. Har band bir xil ritmda o'tadi:

1. Protsedura o'qiladi va kutiladigan iz aytiladi.
2. Boshlanish vaqti yoziladi va amal bajariladi.
3. SOC kelishilgan vaqt ichida alert yoki hodisani qidiradi.
4. Natija, manba va izoh yoziladi.
5. Artefakt bo'lsa, darhol qaytariladi.

Kutish vaqti oldindan kelishiladi, chunki loglar SIEM'ga kechikib kelishi mumkin. "Ko'rinmadi" deb yozishdan oldin hodisa manbaning o'zida bor-yo'qligini tekshiring: manbada bor, SIEM'da yo'q bo'lsa, muammo yig'ish zanjirida. Manbada ham yo'q bo'lsa, audit siyosati yoki log darajasi yetarli emas.

### Qaysi texnikalar tanlandi

Ro'yxat ATT&CK matritsasidan tasodifiy olinmaydi. Mezon uchta: shu mijozda tasdiqlangan yo'lda uchraydi, mijozning tahdid modelida bor (5-dars) va xavfsiz bajarish usuli mavjud. Masalan AD yo'li sababli akkaunt yaratish va guruhga qo'shish kiritiladi, ochiq repo'dagi kalit sababli cloud kirishi va yangi access key, `app01` sababli server kirishi va `sudo` ro'yxati. Mijozda umuman yo'q platforma texnikasi rejaga qo'shilmaydi: u qamrov foizini o'zgartiradi, xavfni emas.

Har band uchun javob egasi ham yoziladi. Alert chiqishi yetarli emas: kim ko'radi, qancha vaqtda, qanday qadam tashlaydi. Aniqlashdan keyin javob keladi, va sessiya uni ham qisqa so'rab o'tadi.

## Misol: emulyatsiya va natija

> **Ta'lim maqsadida.** Purple team emulyatsiyasi va test akkaunti bilan holat o'zgarishi faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda buni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) yoki 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Boshlang'ich o'lchov

RoE'da `emulation` alohida ruxsat: u berilmagan engagement emulyatsiyani rad etadi. Mijozda bor qoidalar laboratoriyadagi kutubxona bilan modellashtirilgan.

```pt run
const lab = pt.lab({ engagement: {
  scope: { include: ["avtopark.test", "*.avtopark.test", "198.51.100.0/24", "10.20.0.0/16", "ad:corp.avtopark.test", "cloud:111122223333"] },
  allow: ["emulation"],
} });
const plan = lab.purple.plan();
lab.purple.background();
lab.purple.emulate(plan);
const res = lab.purple.run(plan);
res.print();
const newAcc = res.alerts.filter((a: { rule: string }) => a.rule.includes("4720"));
console.log("4720 qoidasining alertlari:", newAcc.length);
```

```text
 band | texnika   | natija   | izoh
------+-----------+----------+-----------------------------------------------------
 P01  | T1595.001 | detected | Port scan: bir manbadan ko'p port
 P02  | T1110.003 | detected | Password spraying: bir IP, ko'p akkaunt (4771/4625)
 P03  | T1558.004 | detected | AS-REP roasting: pre-auth'siz TGT (4768)
 P04  | T1558.003 | detected | Kerberoasting: RC4 bilan TGS so'rovi (4769)
 P05  | T1087.002 | missed   | manba yig'ilmaydi: edr
 P06  | T1136.002 | detected | Yangi domen akkaunti (4720)
 P07  | T1098     | detected | Imtiyozli guruhga a'zo qo'shildi (4728/4732/4756)
 P08  | T1078.004 | logged   | 1 hodisa bor, mos alert yo'q: qoida yozing
 P09  | T1580     | detected | Cloud: tashqi IP'dan ketma-ket ro'yxatlash
 P10  | T1098.001 | detected | Cloud: tashqi IP'dan yangi access key
 P11  | T1021.004 | detected | SSH: tashqi manzildan muvaffaqiyatli kirish
 P12  | T1548.003 | logged   | 1 hodisa bor, mos alert yo'q: qoida yozing
 P13  | T1552.007 | missed   | manba yig'ilmaydi: k8s-audit
 P14  | T1071.004 | missed   | manba yig'ilmaydi: dns
 P15  | T1048     | logged   | 1 hodisa bor, mos alert yo'q: qoida yozing
detected 9, logged 3, missed 3 (jami 15)
4720 qoidasining alertlari: 2
```

9 ta band aniqlandi, 3 tasi faqat loglandi, 3 tasi ko'rinmadi. Ko'rinmaganlar qoida yetishmasligi emas: `edr`, `dns` va `k8s-audit` SIEM'ga kelmaydi. 4720 qoidasi ikki alert berdi, bittasi emulyatsiya, ikkinchisi oddiy HR faoliyati: bu qoidaga tasdiqlangan jarayon konteksti kerak.

### Qoida qo'shib qayta sinash

Logged va missed qatorlar uchun ikki amal: manbani ulash va qoida yozish. Uchta yangi qoida qo'shib, `dns`, `edr` va `k8s-audit` ni ham yig'amiz (Kubernetes qoidasi kutubxonada bor, unga faqat manba yetmayotgan edi).

```pt run
const lab = pt.lab({ engagement: {
  scope: { include: ["avtopark.test", "*.avtopark.test", "198.51.100.0/24", "10.20.0.0/16", "ad:corp.avtopark.test", "cloud:111122223333"] },
  allow: ["emulation"],
} });
const plan = lab.purple.plan();
lab.purple.background();
lab.purple.emulate(plan);
const D = pt.detect;
const extra = [
  D.rule({ name: "Uzun DNS nomlari", source: "dns", where: { qname: (v: unknown) => String(v).split(".")[0].length > 30 }, groupBy: "src", threshold: 10, window: 5, attack: "T1071.004" }),
  D.rule({ name: "Katta chiquvchi hajm", source: "fw", where: { bytesOut: (v: unknown) => Number(v) > 500_000_000 }, attack: "T1048" }),
  D.rule({ name: "LDAP orqali sanash", source: "edr", where: { filter: "(objectCategory=person)" }, attack: "T1087.002" }),
];
const res = lab.purple.run(plan, {
  rules: [...plan.rules, ...extra],
  collected: ["fw", "ids", "web", "auth", "dc", "cloudtrail", "edr", "dns", "k8s-audit"],
});
console.log(JSON.stringify(res.summary));
for (const i of res.items) if (i.result !== "detected") console.log(i.technique, i.result, i.name);
```

```text
{"detected":13,"logged":2,"missed":0,"pending":0}
T1078.004 logged Cloud Accounts
T1548.003 logged Sudo and Sudo Caching
```

Natija 9 dan 13 ga ko'tarildi. Qolgan ikki band uchun ham ish ro'yxati aniq: bitta kirish (`GetCallerIdentity`) va `sudo` ro'yxatini ko'rish. Ikkalasi oddiy amal, ularga qoida kontekstsiz yozilsa shovqin beradi. Masalan, kirishni notanish manba manzili bilan bog'lash mumkin. Yangi `edr` qoidasi ham real muhitda ko'p false positive beradi: so'rovlarni administrator vositalari ham yuboradi, shuning uchun uni hodisalar hajmi bilan o'lchab sozlang.

### Logged qatorlarini o'qish

`logged` natijasi ikki xil narsani anglatishi mumkin. Birinchisi: hodisa noyob va shubhali, qoida yozish oson. `T1048` dagi katta chiquvchi hajm shunga yaqin, lekin zaxira nusxa vazifasi ham katta hajm yuboradi, demak ruxsat etilgan manzillar istisnosi kerak. Ikkinchisi: hodisa kundalik ishdan farq qilmaydi. `sudo` ro'yxatini ko'rishni administrator ham bajaradi. Bunday holda alohida alert o'rniga boshqa signallar bilan birlashtirish foydaliroq: yangi manzildan kirish va darhol imtiyozlarni ko'rish birgalikda shubhaliroq.

Qoida yozilgach, uni faqat emulyatsiya hodisasida emas, bir necha kunlik real loglarda ham o'tkazib ko'ring. Kuniga nechta alert chiqishi va tahlilchi har biriga qancha vaqt sarflashi qoidaning haqiqiy narxi.

Bu natijadan yana bir dars chiqadi. Kutubxonadagi qoidalar asosan hajmga va ma'lum hodisa turlariga tayanadi: ko'p port, ko'p akkaunt, ketma-ket ro'yxatlash. Bitta aniq so'rov bilan bajariladigan buzilishda hajm yo'q. Bunday holatlarni aniqlash ma'lumot egasini biladigan joyda, ya'ni ilovaning o'zida quriladi va uni yozish dasturchining ishi. Purple team sessiyasiga backend dasturchini taklif qilishning sababi shu.

### Sinovning o'zi ko'rinadimi

Emulyatsiyadan tashqari 97-98-darslarda haqiqiy amallar bajardik. Ularning izini ham qoidalardan o'tkazamiz.

```pt run
const lab = pt.lab();
lab.net.scan(["www.avtopark.test", "dev-panel.avtopark.test"], { ports: "top100" });
lab.web.compareAccess({ url: "https://api.avtopark.test/api/v1/invoices/inv-2001" }, ["alfa-disp", "beta-disp"]);
lab.cloud.enumerate(lab.cloud.identity("pentest-auditor"));
const alerts = pt.detect.run(pt.detect.library(), lab.eng.telemetry);
for (const a of alerts) console.log(a.rule, "|", a.attack.join(","));
console.log("web hodisalari:", lab.eng.events({ source: "web" }).length);
```

```text
Port scan: bir manbadan ko'p port | T1046,T1595.001
IDS: skan alerti | T1046,T1018
Cloud: tashqi IP'dan ketma-ket ro'yxatlash | T1580,T1619,T1087
web hodisalari: 4
```

Skan va cloud enumeratsiyasi ko'rindi. Faktura o'qilishi esa web logida yozilgan, lekin hech qaysi alert yo'q: tashqaridan qaraganda oddiy muvaffaqiyatli so'rov. Bu capstone'ning eng muhim aniqlash topilmasi. Tavsiya: ilova "autentifikatsiyalangan foydalanuvchi boshqa tenant obyektini so'radi" hodisasini yozsin va authorization tekshiruvi shunday so'rovni rad etsin. Shuning uchun aniqlash qamrovi texnika identifikatorlari bilan tugamaydi: ilova mantig'i alohida tekshiriladi.

### Mashq: qamrov hisobi

```pt run
type Item = { technique: string; sources: string[]; alerted: boolean };
type Result = "detected" | "logged" | "missed";

function coverage(items: Item[], collected: string[]): { results: { technique: string; result: Result }[]; percent: number } {
  // TODO: manba yig'ilishini tekshiring va foizni hisoblang
  const results = items.map((i) => ({ technique: i.technique, result: (i.alerted ? "detected" : "logged") as Result }));
  return { results, percent: 0 };
}

console.log(JSON.stringify(coverage([{ technique: "T1087.002", sources: ["edr"], alerted: false }], ["dc"])));
```

```pt test
const I = (technique: string, sources: string[], alerted: boolean) => ({ technique, sources, alerted });
const run = () => coverage([I("a", ["dc"], true), I("b", ["edr"], true), I("c", ["cloudtrail", "edr"], false)], ["dc", "cloudtrail"]);
check("manbasiz texnika missed", () => run().results[1].result === "missed");
check("yig'ilgan va alertli detected", () => run().results[0].result === "detected");
check("alertsiz, bitta manba yetadi: logged", () => run().results[2].result === "logged");
check("foiz yaxlitlanadi", () => run().percent === 33);
check("bo'sh ro'yxat", () => coverage([], ["dc"]).percent === 0);
```

Uchta blokning natijasini hisobot uchun bitta xulosaga keltiring: mavjud qoidalar bilan 9 ta protsedura ko'rindi; manba ulash va uchta qoida bilan 13 ta bo'lishi mumkin; bu taxmin laboratoriya modelida o'lchangan va mijoz muhitida qoida joriy qilingandan keyin qayta tekshirilishi kerak; ilova darajasidagi authorization buzilishi alohida ish.

### Tozalash va yakun

Sessiya oxirgi banddan keyin tugamaydi. Qaytarish ro'yxati bo'yicha har artefakt tekshiriladi: test akkaunti o'chirilganmi, guruh a'zoligi qaytarilganmi, access key o'chirilganmi, sun'iy fayl olib tashlanganmi. Tekshiruvni mijoz tomonidagi odam bajaradi va sanasi bilan yozadi: o'zingizning "o'chirdim" degan gapingiz dalil emas. O'chirilmay qolgan narsa bo'lsa, u hisobotda egasi va muddati bilan turadi.

Keyin qoidalar topshiriladi. Sinov uchun yozilgan shartlar production qoidasi emas: ular real log hajmida sozlanadi, egasi belgilanadi va qayta sinov sanasi qo'yiladi. Mijozda qoidalarni yuritadigan odam bo'lmasa, o'n ta qoidadan ikkita yaxshi yuritiladigani foydaliroq.

## Qachon qo'llamaslik kerak

**Production'da xabarsiz emulyatsiya qilmang.** SOC real hodisa deb javob tartibini ishga tushirishi mumkin. Aniqlashni ko'r sinash kerak bo'lsa, bu alohida kelishiladi va nazorat guruhi xabardor bo'ladi.

**Monitoring yo'q joyda purple team qilmang.** Log yig'ilmasa, natija "hammasi missed" bo'ladi va buni mashqsiz ham aytish mumkin. Avval manbalar va saqlash muddati.

**Foizni maqsadga aylantirmang.** Qamrovni oshirish uchun shovqinli qoida yozish tahlilchini charchatadi va haqiqiy alert yo'qoladi.

**Emulyatsiya xavfsizlik testi o'rnini bosmaydi.** U "ko'ramizmi" savoliga javob beradi, zaiflik yopilganini emas.

## Himoyachi nuqtai nazaridan

Sessiya oxirida mijozga aniqlash qamrovi jadvali qoldiriladi: texnika, protsedura, manba, natija, egasi, muddat. Har qoida kod sifatida saqlanadi: versiya, sinov hodisasi, false positive kuzatuvi. Keyingi retestda xuddi shu protsedura qayta bajariladi va natija solishtiriladi.

Har test artefakti yopilishi shart: `pt-test-01` akkaunti, guruhga qo'shilgan a'zolik, qo'shimcha access key, sun'iy fayl. Har biri uchun "kim, qachon o'chirdi" yozuvi hisobot ilovasiga kiradi (87-dars). Alert tushgan, lekin hech kim javob bermagan qatorlarni alohida belgilang: aniqlash ishlagan, jarayon ishlamagan.

## Xulosa

- Purple team har texnikani oldindan kelishilgan xavfsiz protsedura bilan bajaradi va natijani detected, logged yoki missed deb yozadi.
- missed bo'lsa avval log manbasi, logged bo'lsa qoida; har yangi qoida false positive bilan o'lchanadi.
- Sinovdagi haqiqiy amallar izi ham tekshiriladi: ilova mantig'idagi buzilish umumiy qoidalarga ko'rinmaydi.
- Natija faqat sinalgan protseduralar haqida gapiradi va test artefaktlari qaytariladi.
- Keyingi, oxirgi dars bu natijalarni topilmalar reestri bilan yakuniy hisobotga birlashtiradi.
