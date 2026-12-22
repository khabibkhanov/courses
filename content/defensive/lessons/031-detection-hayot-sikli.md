---
n: 31
slug: detection-hayot-sikli
title: "Detection hayot sikli: talabdan qoidani o'chirishgacha"
summary: "Qoida bir marta yoziladigan so'rov emas, egasi va holati bor mahsulot. Talab, gipoteza, ma'lumot tekshiruvi, yozish, sinov, ko'rib chiqish, ishga tushirish, sozlash va o'chirish bosqichlari; Palantir ADS hujjati, Sigma status va related maydonlari, jim qoidani qanday baholash."
duration: 45
sources:
  - id: palantir-ads
    note: "ADS hujjatining bo'limlari (Goal dan Additional Resources gacha), peer review, true positive validation majburiyligi"
  - id: sigma-spec
    note: "status qiymatlari (experimental, test, stable, deprecated, unsupported), related turlari, modified sanasi va level tavsiflari"
  - id: mitre-11-strategies
    note: "SOC vazifalari ichida SIEM va analytic'larni sozlash va kontentni boshqarish"
  - id: attack-detection-strategies
    note: "Detection strategy va analytic: qoida talabini shakllantirishda boshlang'ich nuqta"
quiz:
  - q: "Qoida ikki oydan beri bitta ham alert bermadi. To'g'ri birinchi qadam qaysi?"
    options:
      - "Qoidani o'chirish: ikki oy ichida bitta ham alert bermagan mantiq keraksiz"
      - "Darajasini `critical` qilish, shunda keyingi mos hodisa e'tibordan qolmaydi"
      - "Manba kelayotganini va sun'iy sinov hodisasida qoida alert chiqara olishini tekshirish"
      - "Threshold'ni yarmiga tushirib, qoidaning alert bera boshlashini kutish"
    answer: 2
    explain: "Jimlik ikki xil narsani bildirishi mumkin: hodisa yo'q yoki qoida ko'r. Ikkalasini faqat manba tekshiruvi va sinov ajratadi. Sinovsiz o'chirish himoyani yo'qotadi, threshold'ni tasodifiy tushirish shovqin beradi."
  - q: "ADS hujjatining \"Blind Spots and Assumptions\" bo'limi nima uchun kerak?"
    options:
      - "Qoida qachon jim qolishi va qaysi taxminga tayanishini oldindan yozish"
      - "Qoidani chetlab o'tgan hujumlarni avtomatik aniqlab, ro'yxatini yuritib borish"
      - "Ko'rib chiquvchilar topgan sintaksis xatolari va ularning tuzatilishini saqlash"
      - "Alertni yopishda tahlilchi tanlaydigan false positive sabablarini sanab borish"
    answer: 0
    explain: "Alert kelmagani faqat taxminlar bajarilgan bo'lsa ma'noga ega: agent ishlayapti, audit qoidasi yoqilgan, yo'l ro'yxatda. Bu yozilmasa, \"alert yo'q\" noto'g'ri tinchlantiradi."
  - q: "Yangi qoida eskisining o'rnini bosdi. Sigma hujjatida buni qanday qayd etasiz?"
    options:
      - "Eski faylni o'chirib, yangisiga uning id'sini berish, shunda alert tarixi uzilmaydi"
      - "Yangi qoidaga `derived` bog'lanishi berib, eskisini `stable` holatda qoldirish"
      - "Ikkala qoidaga bir xil id berib, eskisining `status` qiymatini `test` ga tushirish"
      - "Yangi id berib, `related` da eskisini `obsolete` deb bog'lash va eskisini `deprecated` qilish"
    answer: 3
    explain: "Sigma'da deprecated holati related maydoni orqali almashtiruvchi qoida bilan bog'lanadi. Bir id ikki xil mantiqni bildirsa, eski alertlarni tahlil qilib bo'lmaydi."
  - q: "Qoida lint'dan o'tdi, lekin ijobiy sinov namunasi yo'q. Uni ishlab chiqarishga chiqarish mumkinmi?"
    options:
      - "Ha: lint maydon nomi va sintaksisni tekshirgani uchun mantiq ham tasdiqlangan"
      - "Yo'q: alert bera olishi ko'rsatilmagan qoida ko'r bo'lishi mumkin"
      - "Ha, `level: low` qo'yilsa, chunki past darajali qoida sinovni talab qilmaydi"
      - "Ha, tajribali muallif yozib, ikkinchi muhandis o'qib chiqqan bo'lsa yetarli"
    answer: 1
    explain: "Lint faqat shaklni tekshiradi. Maydon nomi noto'g'ri bo'lsa ham qoida lint'dan o'tadi va abadiy jim turadi."
  - q: "Kimning ishi \"qoida shovqinli\" shikoyatini hal qilish?"
    options:
      - "Birinchi daraja tahlilchisi: u shovqinli alertlarni o'rganib, o'zi jim yopaveradi"
      - "Qoida egasi: shikoyat yozib olinadi, o'lchanadi va o'zgarish boshqa odam ko'rigidan o'tadi"
      - "SIEM sotuvchisi: shovqin platformaning standart sozlamalaridan kelib chiqadi"
      - "Navbatchi: u qoidani darhol o'chirib, keyingi smenaga og'zaki xabar beradi"
    answer: 1
    explain: "Egasiz qoida sozlanmaydi. Tahlilchining yopish izohlari egaga ma'lumot bo'lib borishi va o'zgarish ko'rib chiqishdan o'tishi kerak."
  - q: "Talab \"persistence'ni aniqlang\" deb berildi. Birinchi savolingiz qaysi?"
    options:
      - "Qoidani qaysi SIEM sintaksisida yozamiz va keyin boshqasiga qanday o'giramiz"
      - "Alert qaysi kanalga va qaysi darajada boradi, tunda kimga qo'ng'iroq qilinadi"
      - "Aniq qaysi xatti-harakat, qaysi hostda, qaysi ma'lumot va kim nima qiladi"
      - "Persistence texnikalarining qaysi biriga ochiq manbada tayyor qoida bor"
    answer: 2
    explain: "Keng talabdan qoida chiqmaydi. Goal tor xatti-harakatni, Technical Context manbani, Response esa harakatni belgilaydi."
task:
  title: "Qoidaning keyingi holati"
  prompt: |
    `keyingiQadam(q)` funksiyasini yozing. `q` - qoida haqidagi yozuv: `lint` (metadata kamchiliklari), `testOk` (sinovlar o'tdimi), `testMissing` (yetishmagan sinov turlari), `telemetriya` (manba kelyaptimi), `almashtirilgan` (boshqa qoida o'rnini bosdimi), `alertlar` va `tp` (oxirgi davr). Birinchi mos holatni qaytaring:

    1. `"deprecated"`: qoida almashtirilgan.
    2. `"manbani tiklash"`: manba kelmayapti.
    3. `"sinovga qaytarish"`: lint kamchiligi bor, sinov yiqilgan yoki sinov turi yetishmaydi.
    4. `"sozlash"`: kamida 20 alert va ulardagi `tp` ulushi 0.2 dan past.
    5. `"ishlatish"`: qolgan hamma holat, jumladan bitta ham alert bo'lmagan qoida.
  lang: ts
  starter: |
    type Q = { lint: string[]; testOk: boolean; testMissing: string[]; telemetriya: boolean; almashtirilgan: boolean; alertlar: number; tp: number };

    function keyingiQadam(q: Q): string {
      // TODO: tartibli tekshiruvlar
      return q.alertlar === 0 ? "deprecated" : "ishlatish";
    }

    const qoida = soc.detect.get("Linux: avtomatik");
    const jim = { lint: soc.detect.lint(qoida.yaml), testOk: true, testMissing: [], telemetriya: true, almashtirilgan: false, alertlar: 0, tp: 0 };
    console.log(keyingiQadam(jim));
  solution: |
    type Q = { lint: string[]; testOk: boolean; testMissing: string[]; telemetriya: boolean; almashtirilgan: boolean; alertlar: number; tp: number };

    function keyingiQadam(q: Q): string {
      if (q.almashtirilgan) return "deprecated";
      if (!q.telemetriya) return "manbani tiklash";
      if (q.lint.length || !q.testOk || q.testMissing.length) return "sinovga qaytarish";
      if (q.alertlar >= 20 && q.tp / q.alertlar < 0.2) return "sozlash";
      return "ishlatish";
    }

    const qoida = soc.detect.get("Linux: avtomatik");
    const jim = { lint: soc.detect.lint(qoida.yaml), testOk: true, testMissing: [], telemetriya: true, almashtirilgan: false, alertlar: 0, tp: 0 };
    console.log(keyingiQadam(jim));
  solutionNotes: |
    - Manba tekshiruvi sifatdan oldin: manbasiz qoidani sozlash behuda.
    - Nol alert alohida shart talab qilmaydi: sinovdan o'tgan va manbasi tirik qoida jim bo'lishi mumkin.
    - 20 va 0.2 o'quv chegaralari, standart emas; jamoa o'zinikini yozib qo'yadi.
    - `alertlar >= 20` sharti nolga bo'lishdan ham saqlaydi.
  checklist:
    - "almashtirilgan qoida boshqa hamma narsadan oldin deprecated"
    - "jim, lekin sinovdan o'tgan qoida o'chirilmaydi"
    - "lint, sinov natijasi va yetishmagan tur uchalasi tekshiriladi"
    - "kam sonli alertdan sozlash xulosasi chiqarilmaydi"
---

## Muammo

Avtopark MChJ'ning SIEM'ida 140 ta qoida bor. Ulardan nechtasi ishlayotganini hech kim bilmaydi. Ba'zilarini ikki yil oldin ishdan ketgan xodim yozgan, ba'zilari internetdan ko'chirilgan, uchtasi har kuni yuzlab alert beradi va tahlilchilar ularni ochmasdan yopadi. Bitta qoida oktabrdan beri jim: u `/etc/cron.d/` ga yangi fayl yozilishini kutadi, lekin server qayta o'rnatilganda audit qoidalari qaytarilmagan.

Bu muammoni yaxshiroq so'rov yozish hal qilmaydi. Qoida kod kabi yashaydi: talabdan tug'iladi, sinovdan o'tadi, egasi bor, o'zgaradi va bir kuni o'chiriladi. Shu aylana yo'q jamoada qoidalar faqat ko'payadi.

## Asosiy g'oya

### Sikl bosqichlari

```mermaid
flowchart LR
  A["Talab"] --> B["Gipoteza va ma'lumot tekshiruvi"]
  B --> C["Qoida va ADS hujjati"]
  C --> D["Sinov: ijobiy, salbiy, regressiya"]
  D --> E["Ko'rib chiqish"]
  E --> F["Ishga tushirish"]
  F --> G["Kuzatish va sozlash"]
  G --> D
  G --> H["O'chirish yoki almashtirish"]
```

| Bosqich | Chiqish natijasi | Kim tasdiqlaydi |
|---|---|---|
| Talab | Nimani va nega aniqlaymiz (hodisa, hunt, tahdid ma'lumoti, audit) | SOC rahbari yoki qoida egasi |
| Gipoteza va ma'lumot | Qaysi manbada, qaysi maydonda iz qoladi | Muhandis, manba egasi |
| Yozish | Qoida va ADS | Muallif |
| Sinov | Alert berishi va bermasligi kerak bo'lgan namunalar | Muallif, CI |
| Ko'rib chiqish | Ikkinchi odam fikri | Boshqa muhandis yoki tahlilchi |
| Ishga tushirish | Versiya, daraja, navbat, runbook | Qoida egasi |
| Kuzatish | Alert soni, yopish sababi, manba holati | Egasi |
| O'chirish | Sabab va almashtiruvchi | Egasi, rahbar |

### Talab qayerdan keladi

Eng yaxshi talab aniq hodisadan keladi: "web server o'tgan oy buzildi, hujumchi `cron.d` orqali qaytgan, shu yozuv paydo bo'lishini bilmoqchimiz". Boshqa manbalar: hunting natijasi (81-dars), tahdid ma'lumoti (73-dars), qamrovdagi bo'shliq (5 va 39-darslar) va audit talabi. ATT&CK detection strategy va analytic bunday talabni aniq ma'lumotga aylantirishga yordam beradi, lekin chegarani va istisnoni muhitingizdan olasiz.

Yomon talab: "persistence'ni aniqlang". Undan qoida chiqmaydi, chunki persistence o'nlab xatti-harakat. Tor talab bir qoidaga bir xatti-harakat beradi.

### Gipoteza va ma'lumot tekshiruvi

Talab bilan qoida orasida eng ko'p o'tkazib yuboriladigan qadam bor: ma'lumot haqiqatan borligini tekshirish. Gipoteza shunday yoziladi: "Linux serverda qayta ishga tushish joyiga yangi fayl yozilsa, auditd `PATH` yozuvida `nametype=CREATE` va fayl yo'li ko'rinadi". Undan keyin to'rt savol keladi:

1. Bu yozuv uchun audit qoidasi qaysi hostlarda yoqilgan? auditd faqat so'ralgan narsani yozadi (13-dars).
2. Yozuv SIEM'ga yetib keladimi va o'rtacha qancha kechikadi?
3. `name` maydoni to'liq yo'lmi yoki faqat fayl nomimi? Parser uni qanday ajratadi?
4. Aktivlar ro'yxatidagi serverlardan qaysilari qamrovdan tashqarida?

Birorta javob "yo'q" bo'lsa, ish qoida yozishga emas, manbani tuzatishga o'tadi. Aks holda qoida sinov muhitida ishlaydi, ishlab chiqarishda esa hech qachon ma'lumot ko'rmaydi.

### ADS: qoida pasporti

Palantir incident response jamoasi chop etgan **ADS** (Alerting and Detection Strategy) - oddiy matnli shablon. Sababi ularning o'zi aytgan: hujjatsiz va ko'rib chiqilmagan alertlar charchoqqa olib kelgan. Bo'limlari:

| Bo'lim | Javob beradigan savol |
|---|---|
| Goal | Qaysi xatti-harakatni aniqlaymiz |
| Categorization | ATT&CK'da qayerga tushadi |
| Strategy Abstract | Umumiy mantiq, manba, boyitish, shovqinni kamaytirish |
| Technical Context | Javob beruvchiga qaror uchun kerakli bilim |
| Blind Spots and Assumptions | Qachon jim qoladi, nimaga tayanadi |
| False Positives | Qaysi qonuniy holat alert beradi |
| Validation | Alertni qanday ishonchli chiqarib sinaymiz |
| Priority | Daraja qanday holatda qaysi |
| Response | Alert kelganda nima qilinadi |
| Additional Resources | Qo'shimcha havolalar |

Shablon ikki talabni qo'yadi: ishlab chiqarishga chiqishdan oldin bo'limlar to'ldiriladi va true positive tasdiqlash majburiy. Haqiqiy alertni chiqara olmasangiz, qoidani bo'lish, qayta yozish yoki tashlash tavsiya qilinadi.

### To'ldirilgan qisqa namuna

`cron.d` qoidasi uchun bo'limlar qanday ko'rinadi (o'quv misoli):

| Bo'lim | Yozuv |
|---|---|
| Goal | Linux serverda avtomatik ishga tushish joyiga yangi fayl yozilganini bilish |
| Technical Context | `cron.d`, `systemd` unit papkasi va `authorized_keys` nima uchun muhim; fayl yo'li, yozgan process va foydalanuvchi qayerda ko'rinadi |
| Blind Spots and Assumptions | Audit qoidasi yoqilgan deb hisoblanadi; mavjud faylni o'zgartirish va ro'yxatda yo'q joylar ko'rinmaydi |
| False Positives | Konfiguratsiya boshqaruvi va paket o'rnatish |
| Validation | Sinov serverida ruxsat bilan zararsiz bo'sh vazifa fayli yaratish va alertni tasdiqlash, keyin faylni o'chirish |
| Response | Fayl tarkibi va egasini ko'rish, deploy jurnali bilan solishtirish, mos kelmasa incident nomzodi sifatida ko'tarish |

Blind Spots qatori bu yerda eng foydali. U yangi qoida yoki manba uchun tayyor talab: mavjud faylni o'zgartirish FIM bilan yopiladi (57-dars), boshqa persistence joylari inventar bilan tekshiriladi (54-dars).

### Holat: Sigma status

Sigma spetsifikatsiyasi holat qiymatlarini beradi: `experimental` (shovqinli bo'lishi mumkin), `test` (deyarli barqaror), `stable` (ishlab chiqarishda), `deprecated` (boshqa qoida almashtirgan, `related` orqali bog'lanadi) va `unsupported` (hozirgi holida ishlamaydi). O'zgarishlar `modified` sanasi bilan belgilanadi. Sinov, ko'rib chiqish va egalik esa spetsifikatsiya emas, jamoa jarayoni.

### Ishga tushirish va orqaga qaytarish

Sinovdan o'tgan qoida darhol navbatga ulanmaydi. Amaliy yo'l: avval u faqat hisob yuritadi, ya'ni mos hodisalarni saqlaydi, lekin hech kimni chaqirmaydi. Bir necha kun yoki bir to'liq ish haftasi davomida egasi ko'radi: kuniga nechta natija chiqyapti, ular kimga tegishli, qaysilari kundalik ishdan. Shundan keyin daraja va navbat belgilanadi. Bu bosqichda `status` `test` bo'lib qoladi.

Har ishga tushirishda orqaga qaytish yo'li oldindan yoziladi: oldingi versiya qaysi, uni kim va necha daqiqada qaytaradi. Yangi versiya navbatni to'ldirib yuborsa, tungi smena qoidani butunlay o'chirib qo'ymasligi kerak; u oldingi versiyaga qaytaradi va egasiga yozma xabar qoldiradi. O'chirilgan qoida esa ko'pincha qaytib yoqilmaydi va ko'r nuqta oylab sezilmaydi. Vaqtincha o'chirishga ruxsat berilsa, qaytarish muddati va mas'uli ham yoziladi.

## Chuqurroq: ko'rib chiqish, egalik va o'chirish

### Ko'rib chiqishda nima so'raladi

Ikkinchi muhandis qoidani o'qib shularni so'raydi:

- Manba haqiqatan keladimi va maydon nomlari o'sha manbadagi nomlar bilan bir xilmi?
- Salbiy namunalar kundalik ishdan olinganmi (deploy, backup, konfiguratsiya boshqaruvi)?
- Alert kelganda tahlilchi nimani ko'radi va qaror uchun yetarlimi?
- Istisnolar kim tomonidan, qachongacha qo'shilgan?
- Daraja mantiqlimi? Sigma'da `high` va `critical` darhol ko'rib chiqishni talab qiladi, shuning uchun shovqinli qoidaga bunday daraja berish navbatni buzadi.

### Egalik va o'lchov

Har qoidada bitta mas'ul (odam yoki jamoa) yoziladi. MITRE kitobi SOC vazifalari qatorida analytic platformalarni sozlash va kontentni boshqarishni ham sanaydi: bu navbatdan qolgan vaqtdagi ish emas, rejalashtirilgan ish. Egasiga oyiga kamida shular kerak: alertlar soni, yopish sabablari bo'yicha taqsimot, manba uzilishlari va oxirgi sinov sanasi.

### O'chirish ham natija

Qoidani o'chirishga sabab: xatti-harakat endi imkonsiz (xizmat o'chirilgan), yaxshiroq qoida almashtirgan, yoki narxi (tahlilchi vaqti) foydasidan katta va uni sozlab bo'lmaydi. Jimlik o'zi sabab emas. O'chirishda uch narsa yoziladi: sabab, almashtiruvchi (bo'lsa) va qolayotgan ko'r nuqta. Sigma `related` da `obsolete` turi aynan "bu qoida eskisini almashtiradi" deydi.

## Misol: qoidaning birinchi hayoti

> **Ta'lim maqsadida.** Linux persistence yozuvlari bu yerda faqat sintetik auditd hodisalari. Bunday o'zgarishni ruxsatsiz qilish Jinoyat kodeksining 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

### Qoralama hujjat va metadata

Muhandis birinchi versiyani yozdi. Uni ikki tekshiruvdan o'tkazamiz: ADS to'liqligi va metadata.

```soc run
const ads = soc.detect.ads({
  "Goal": "cron.d papkasida yangi fayl paydo bo'lishini bilish",
  "Strategy Abstract": "auditd PATH yozuvi, nametype CREATE",
  "False Positives": "Ansible joylagan vazifalar",
});
console.log(`ADS to'liqmi: ${ads.complete}`);
console.log(`Yetishmaydi: ${ads.missing.join("; ")}`);

const qoralama = soc.detect.rule(`
title: Cron papkasiga yangi fayl
logsource:
  product: linux
  service: auditd
detection:
  selection:
    type: PATH
    nametype: CREATE
    name|startswith: '/etc/cron.d/'
  condition: selection
`);
console.log(`Metadata kamchiligi: ${soc.detect.lint(qoralama.yaml).join(", ")}`);
const d = soc.day({ seed: 4, scenarios: ["linux-persistence"] });
console.log(`Qoralama mos kelgan hodisa: ${soc.detect.match(qoralama, d.events).length}`);
```

```text
ADS to'liqmi: false
Yetishmaydi: Categorization; Technical Context; Blind Spots and Assumptions; Validation; Priority; Response; Additional Resources
Metadata kamchiligi: id yo'q, status yo'q, description yo'q, author yo'q, date yo'q, level yo'q, falsepositives yo'q, tags yo'q
Qoralama mos kelgan hodisa: 1
```

Qoida bitta hodisani topdi, demak g'oya ishlaydi. Lekin u hali mahsulot emas: egasi, darajasi va kutilgan yolg'on holatlari yozilmagan. Sigma faqat `title`, `logsource` va `detection` ni majburiy qiladi; qolgan talablar bu yerda jamoa standarti.

### Kengroq versiya va jimlik savoli

Ikkinchi versiya (laboratoriya kutubxonasidagi qoida) `cron.d`, `systemd` va `authorized_keys` ni birga kuzatadi. Uni hujum izi bor kunda va ssenariysiz haftada ishlatamiz.

```soc run
const qoida = soc.detect.get("Linux: avtomatik");
const hujum = soc.day({ seed: 4, scenarios: ["linux-persistence"] });
const hafta = soc.day({ seed: 3, days: 7 });
for (const [nom, d] of [["ssenariyli kun", hujum], ["ssenariysiz hafta", hafta]] as const) {
  const alerts = soc.detect.run(qoida, d.events);
  console.log(`${nom}: ${d.events.length} hodisa, ${alerts.length} alert`);
  for (const a of alerts) console.log(`  ${a.time} ${a.events[0].host} ${a.events[0].data.name}`);
}
const h = soc.detect.evaluate(soc.detect.library(), hafta);
console.log(`Haftada jim qolgan qoida: ${h.rules.filter((r) => !r.alerts).length} / ${h.rules.length}`);
```

```text
ssenariyli kun: 3125 hodisa, 3 alert
  2026-03-02T21:00:00Z app01 /etc/cron.d/sys-check
  2026-03-02T21:00:40Z app01 /home/deploy/.ssh/authorized_keys
  2026-03-02T21:01:35Z app01 /etc/systemd/system/net-helper.service
ssenariysiz hafta: 17727 hodisa, 0 alert
Haftada jim qolgan qoida: 25 / 25
```

Haftalik ssenariysiz logda kutubxonaning hamma qoidasi jim. Bu "hammasi buzuq" ham, "hammasi a'lo" ham emas: bu generator shovqinida ular qidiradigan naqsh yo'q. Real muhitda Ansible, o'rnatuvchilar va administratorlar shunday yozuvlarni yaratadi, shuning uchun bu natijadan yolg'on alert bo'lmaydi degan xulosa chiqarib bo'lmaydi. Muhimi boshqa narsa: jimlikning o'zi qoida ishlayotganini isbotlamaydi. Buni faqat ijobiy sinov ko'rsatadi.

### Mashq: qoidaning keyingi holati

```soc run
type Q = { lint: string[]; testOk: boolean; testMissing: string[]; telemetriya: boolean; almashtirilgan: boolean; alertlar: number; tp: number };

function keyingiQadam(q: Q): string {
  // TODO: tartibli tekshiruvlar
  return q.alertlar === 0 ? "deprecated" : "ishlatish";
}

const qoida = soc.detect.get("Linux: avtomatik");
const jim = { lint: soc.detect.lint(qoida.yaml), testOk: true, testMissing: [], telemetriya: true, almashtirilgan: false, alertlar: 0, tp: 0 };
console.log(keyingiQadam(jim));
```

```soc test
const asos = { lint: [] as string[], testOk: true, testMissing: [] as string[], telemetriya: true, almashtirilgan: false, alertlar: 0, tp: 0 };
check("jim, lekin sog'lom qoida ishlatiladi", () => keyingiQadam(asos) === "ishlatish");
check("manba kelmasa avval manba tiklanadi", () => keyingiQadam({ ...asos, telemetriya: false, testOk: false }) === "manbani tiklash");
check("almashtirilgan qoida deprecated", () => keyingiQadam({ ...asos, almashtirilgan: true, telemetriya: false }) === "deprecated");
check("lint kamchiligi sinovga qaytaradi", () => keyingiQadam({ ...asos, lint: soc.detect.lint("title: x\nlogsource:\n  product: linux\ndetection:\n  s:\n    a: 1\n  condition: s") }) === "sinovga qaytarish");
check("salbiy sinov yo'q bo'lsa qaytadi", () => keyingiQadam({ ...asos, testMissing: ["negative"] }) === "sinovga qaytarish");
check("40 alertdan 2 tasi haqiqiy bo'lsa sozlanadi", () => keyingiQadam({ ...asos, alertlar: 40, tp: 2 }) === "sozlash" && keyingiQadam({ ...asos, alertlar: 3, tp: 0 }) === "ishlatish");
```

## Qachon qo'llamaslik kerak

- **Bir martalik qidiruvga to'liq sikl shart emas.** Tergov paytidagi so'rov hunt yozuvida qoladi; u takrorlanadigan alertga aylanishi kerak bo'lsa, shunda sikldan o'tadi.
- **Qog'ozbozlik.** Har past darajali qoidaga o'n bet yozish jamoani to'xtatadi. Bo'limlar to'ldiriladi, lekin bir-ikki jumla bilan ham bo'ladi.
- **Shoshilinch hodisada.** Faol hujum paytida vaqtinchalik qoida tez qo'yiladi, lekin muddat va egasi bilan, keyin ko'rib chiqiladi.
- **Sonni maqsad qilmang.** "Oyiga o'n yangi qoida" rejasi shovqin va egasiz kontent beradi. Sifat ko'rsatkichi: sinovdan o'tgan va egasi bor qoidalar ulushi.

## Amalda nima qilish kerak

- Har qoidaga `id`, `status`, ega, `modified` sanasi va ADS havolasini talab qiling.
- Ikki kishilik qoida: muallif o'z qoidasini tasdiqlamaydi.
- Ishlab chiqarishga chiqishdan oldin ijobiy va salbiy namuna bo'lsin (35-darsda CI).
- Har chorakda ro'yxatni ko'rib chiqing: jim qoidalarni qayta sinang, shovqinlilarini sozlang, egasizlarini egaga bering yoki o'chirish sababini yozing.
- Tahlilchiga alertni yopishda sabab tanlash imkonini bering: bu sabablar qoida egasining asosiy ma'lumoti.

Kichik boshlash uchun mavjud qoidalardan eng ko'p alert beradigan beshtasini oling. Har biriga ega, oxirgi sinov sanasi va ko'r nuqta yozing, keyin kamida bitta ijobiy namuna qo'shing. Bu ish bir necha soatda bajariladi va odatda darhol bitta-ikkita buzuq yoki egasiz qoidani ochib beradi. Qolganlari navbat bilan sikldan o'tadi; hammasini bir haftada hujjatlashtirishga urinmang, aks holda ish yarim yo'lda to'xtaydi.

## Xulosa

- Detection - hayot sikli bor mahsulot: talab, ma'lumot, sinov, ko'rib chiqish, ishga tushirish, sozlash, o'chirish.
- ADS qoidaning maqsadi, taxminlari, ko'r nuqtasi va javob tartibini bitta joyga yozadi.
- Sigma `status` va `related` holat va merosni belgilaydi; egalik va ko'rib chiqish jamoa jarayoni.
- Jim qoida manba va sinov tekshiruvisiz na yaxshi, na yomon deyiladi.
- O'chirishda sabab va qolayotgan ko'r nuqta yoziladi.
