---
n: 82
slug: persistence
title: "Persistence turlari: ATT&CK bo'yicha xarita va aniqlash"
summary: "ATT&CK TA0003: akkaunt, rejalashtirilgan vazifa, servis, avtostart va ilova darajasidagi saqlanib qolish turlari; har biri uchun qayerda ko'rinishi, `4698`, `4697`, `4720` va Sysmon hodisalari, inventar bazasi bilan solishtirish. Pentest'da bunday mexanizm nega qoldirilmaydi va laboratoriyada emulyatsiya izlari."
duration: 50
sources:
  - id: attack-ta0003
    note: "Persistence ta'rifi (qayta yuklash, hisob ma'lumoti o'zgarishi va boshqa uzilishlardan keyin kirishni saqlash) va texnikalar ro'yxati"
  - id: sysmon
    note: "Sysmon hodisa turlari (1, 11, 12, 13, 19-21) va vosita hodisalarni tahlil qilmasligi"
  - id: attack-t1053
    note: "Scheduled Task/Job: sub-texnikalar, taktikalar (execution, persistence, privilege escalation) va mitigation'lar"
  - id: ms-audit-policy
    note: "Advanced audit policy kategoriyalari: hodisa yozilishi uchun tegishli subkategoriya yoqilgan bo'lishi kerak"
  - id: ms-event-4697
    note: "4697 hodisasi: maydonlari va qachon yoziladi"
  - id: ms-event-4698
    note: "4698 hodisasi: maydonlari va qachon yoziladi"
  - id: ms-event-4720
    note: "4720 hodisasi: maydonlari va qachon yoziladi"
quiz:
  - q: "ATT&CK ta'rifiga ko'ra persistence nima?"
    options:
      - "Tizimga kirib olgandan keyin undagi huquqni administrator yoki SYSTEM darajasiga oshirish usullari"
      - "Qayta yuklash va parol o'zgarishidan keyin ham kirishni saqlab qolish usullari"
      - "Yig'ilgan ma'lumotni nishon tarmog'idan hujumchi boshqaradigan tashqi manzilga chiqarish usullari"
      - "Faoliyat aniqlanmasligi uchun loglarni o'chirish va himoya vositalarini ishdan chiqarish usullari"
    answer: 1
    explain: "TA0003 aynan uzilishlardan keyin ham tizimda qolishga qaratilgan. Ba'zi texnikalar privilege escalation bilan ham kesishadi, lekin maqsad farqli."
  - q: "Windows'da yangi rejalashtirilgan vazifa yaratilganda qaysi hodisa kutiladi va nima kerak?"
    options:
      - "`4720` hodisasi, u standart holatda yoziladi va sozlama talab qilmaydi"
      - "`4624` type 10 hodisasi, chunki vazifa yaratish masofadan kirish hisoblanadi"
      - "`4698`, va tegishli audit subkategoriyasi yoqilgan bo'lishi kerak"
      - "Sysmon o'rnatilmagan bo'lsa, Windows bu haqda hech qanday hodisa yozmaydi"
    answer: 2
    explain: "4698 Audit Other Object Access Events subkategoriyasiga kiradi. Audit yoqilmagan bo'lsa hodisa yozilmaydi: qamrovni hodisa ro'yxati bilan emas, sinov bilan tekshiring."
  - q: "Sysmon o'rnatildi. Persistence endi aniqlanadimi?"
    options:
      - "Ha: Sysmon'ning o'zi persistence urinishlarini aniqlab, ularni darhol avtomatik bloklaydi"
      - "Ha: Sysmon hodisalarni ichki qoidalari bilan tahlil qilib, o'zi alert yuboradi"
      - "Yo'q: Sysmon faqat tarmoq ulanishlarini yozadi, persistence unga umuman ko'rinmaydi"
      - "Yo'q: Sysmon hodisani yozadi, uni tahlil qiladigan qoida va jarayon alohida kerak"
    answer: 3
    explain: "Microsoft hujjati Sysmon hodisalarni tahlil qilmasligini va o'zini yashirmasligini aytadi. U manba, detektor emas."
  - q: "Pentest'da mijoz \"saqlanib qolish mumkinligini isbotlang\" deydi. Eng to'g'ri yondashuv?"
    options:
      - "Huquqni ko'rsatib, kelishilgan test akkauntini sinab, aniqlanishini tekshirib qaytarish"
      - "Yashirin mexanizm o'rnatib, SOC uni sezishini kutgan holda uni bir hafta davomida kuzatish"
      - "Ishlaydigan mexanizmni qoldirib, mijoz o'zi topishi uchun uni hisobotda aytmasdan turish"
      - "Persistence sinovi har qanday holatda taqiqlangani uchun so'rovni muqobilsiz rad etish"
    answer: 0
    explain: "Huquq mavjudligi va aniqlash ishlashi isbotlanadi. O'zgarish yozma ruxsat bilan, ro'yxatda qayd etilib va qaytariladigan shaklda bo'ladi. Yashirin qoldirish mumkin emas."
  - q: "Host inventari bazasida yo'q yangi `systemd` unit topildi. Keyingi qadam?"
    options:
      - "Unit'ni darhol o'chirib tashlash va inventar bazasini yangilab qo'yish"
      - "Uni `critical` deb belgilab, keyingi rejali auditgacha qoldirib turish"
      - "Egasi va o'zgarish so'rovi bilan solishtirish, asossiz bo'lsa hodisa ochish"
      - "Hostni o'chirib, diskni formatlab, tizimni noldan qayta o'rnatib chiqish"
    answer: 2
    explain: "Yangi element o'zi zararli emas. O'zgarish boshqaruvi bilan solishtiriladi. Shoshib o'chirish dalilni yo'qotadi va ishlab turgan xizmatni to'xtatishi mumkin."
  - q: "Parolni almashtirish nega har doim kirishni uzmaydi?"
    options:
      - "Parol almashtirish Windows'da keyingi qayta yuklashgacha hech qayerda kuchga kirmaydi"
      - "Domain controller eski parolni muddatsiz saqlaydi va u bilan kirishga doim ruxsat beradi"
      - "`4624` yozilmagan sessiyalarni parol siyosati ham, administrator ham umuman yopa olmaydi"
      - "Qo'shilgan SSH kaliti, access key yoki boshqa akkaunt alohida kirish yo'li bo'lib qoladi"
    answer: 3
    explain: "Persistence turlari paroldan mustaqil bo'lishi mumkin. Hodisaga javobda kalitlar, access key'lar, yangi akkauntlar va vazifalar ham tekshiriladi."
task:
  title: "Inventar farqini topish"
  prompt: |
    `drift(baseline, current)` funksiyasini yozing. Har element: `kind` (`"cron"`, `"unit"`, `"account"`, `"key"`), `id` va `value`. Natija `{ added, changed }`: `added` - bazada yo'q `kind:id` lar, `changed` - `kind:id` bor, lekin `value` farqli. Ikkala ro'yxat ham `current` tartibida.
  lang: ts
  starter: |
    type Item = { kind: "cron" | "unit" | "account" | "key"; id: string; value: string };

    function drift(baseline: Item[], current: Item[]): { added: string[]; changed: string[] } {
      // TODO: kind va id bo'yicha solishtiring
      return { added: current.filter((c) => !baseline.some((b) => b.id === c.id)).map((c) => c.id), changed: [] };
    }

    console.log(drift([{ kind: "cron", id: "backup", value: "0 2 * * *" }], [{ kind: "cron", id: "backup", value: "* * * * *" }]));
  solution: |
    type Item = { kind: "cron" | "unit" | "account" | "key"; id: string; value: string };

    function drift(baseline: Item[], current: Item[]): { added: string[]; changed: string[] } {
      const key = (i: Item) => `${i.kind}:${i.id}`;
      const old = new Map(baseline.map((i) => [key(i), i.value]));
      return {
        added: current.filter((c) => !old.has(key(c))).map(key),
        changed: current.filter((c) => old.has(key(c)) && old.get(key(c)) !== c.value).map(key),
      };
    }

    console.log(drift([{ kind: "cron", id: "backup", value: "0 2 * * *" }], [{ kind: "cron", id: "backup", value: "* * * * *" }]));
  solutionNotes: |
    - Kalit `kind` va `id` birga: bir xil nomli akkaunt va unit turli obyektlar.
    - O'zgargan qiymat yangi elementdan kam emas: mavjud vazifaning buyrug'i almashgan bo'lishi mumkin.
    - Real inventarda qiymatga fayl hash'i, egasi va mode'i ham kiradi.
    - Farq tekshiriladigan signal, hukm emas.
  checklist:
    - "yangi element added'da"
    - "qiymati o'zgargan element changed'da"
    - "kind farqi hisobga olinadi"
    - "o'zgarmagan element hech qayerda yo'q"
---

## Muammo

Faraziy holat: Avtopark'da administrator paroli almashtirildi, lekin ikki hafta o'tib begona kirish yana paydo bo'ldi. Sabab: parol kirishning yagona yo'li emas edi. Akkauntga qo'shimcha kalit, serverda yangi vazifa yoki cloud'da ikkinchi access key qolishi mumkin. Javob jamoasi faqat bitta yo'lni yopsa, muammo qaytadi.

Pentest tomonida teskari xavf: tester "kirish ishlashini isbotlash" uchun mexanizm qoldiradi va engagement tugagach o'chirishni unutadi. Endi mijoz tizimida siz yaratgan ochiq eshik bor, uni hujumchi ham topishi mumkin. Bu darsda saqlanib qolish turlari xaritasi, ularning qayerda ko'rinishi va topish usuli beriladi. Mexanizm yaratish yo'riqnomasi kursda yo'q.

## Asosiy g'oya

### Ta'rif

ATT&CK `TA0003` Persistence - raqib o'z pozitsiyasini saqlab qolishga urinishi: tizim qayta yuklanganda, hisob ma'lumoti o'zgarganda va boshqa uzilishlarda ham kirishni yo'qotmaslik. Sahifada bu taktika uchun 22 ta texnika sanaladi. Himoyachi uchun savol bitta: **qayta ishga tushadigan yoki qayta kiradigan narsani kim yaratishi mumkin va biz uni ko'ramizmi?**

### Turlar xaritasi

| Guruh | ATT&CK misoli | Qayerda ko'rinadi |
|---|---|---|
| Akkaunt va huquq | `T1136` Create Account, `T1098` Account Manipulation (`.001` qo'shimcha cloud hisob ma'lumoti, `.004` SSH `authorized_keys`), `T1078` Valid Accounts | DC, cloud audit, fayl o'zgarishi |
| Rejalashtirilgan ish | `T1053` Scheduled Task/Job (`.003` Cron, `.005` Scheduled Task, `.006` Systemd Timers) | vazifa ro'yxati, unit va cron fayllari |
| Servis va avtostart | `T1543` Create or Modify System Process, `T1547` Boot or Logon Autostart Execution | servis ro'yxati, registry, unit |
| Hodisaga bog'langan ishga tushish | `T1546` Event Triggered Execution | WMI obunasi, shell profili |
| Ilova ichida | `T1505` Server Software Component (`.003` Web Shell), `T1556` Modify Authentication Process | web katalog, autentifikatsiya moduli sozlamasi |

`T1053` faqat persistence emas: ATT&CK uni execution va privilege escalation taktikalariga ham kiritadi. Bitta obyektni uch nuqtai nazardan ko'rish mumkin, shuning uchun 74-darsdagi `root` cron auditi bu yerda ham ishlaydi.

## Chuqurroq: hodisalar, manbalar va inventar

### Windows hodisalari

| Hodisa | Mazmun | Shart |
|---|---|---|
| `4720` | foydalanuvchi akkaunti yaratildi | User Account Management auditi |
| `4728`, `4732`, `4756` | guruhga a'zo qo'shildi | guruh boshqaruvi auditi |
| `4698` | rejalashtirilgan vazifa yaratildi (`TaskName`, `TaskContent`) | Audit Other Object Access Events |
| `4697` | tizimda servis o'rnatildi | Audit Security System Extension |

Hodisa o'z-o'zidan yozilmaydi: audit siyosatida tegishli subkategoriya yoqilgan bo'lishi kerak. "Bizda SIEM bor" degan mijozda audit sozlamasi yoqilmaganini topish tez-tez uchraydigan natija.

### Sysmon

Sysmon - Microsoft Sysinternals xizmati va drayveri, u batafsil hodisalarni Windows event log'iga yozadi. Persistence uchun foydali turlar:

| Sysmon ID | Mazmun |
|---|---|
| 1 | jarayon yaratildi |
| 11 | fayl yaratildi |
| 12 va 13 | registry obyekti yaratildi yoki o'chirildi, qiymat o'rnatildi |
| 19, 20, 21 | WMI filtr, iste'molchi va ularning bog'lanishi |

Microsoft Sysmon hodisalarni tahlil qilmasligini va o'zini yashirmasligini aytadi: u ma'lumot manbai. Qaysi hodisalar yozilishi konfiguratsiyaga bog'liq. Konfiguratsiyani versiyalang, kimga o'zgartirish mumkinligini cheklang va Sysmon'ning o'zi to'xtaganda alert bering.

### Linux va cloud

Linux'da kuzatiladigan joylar: `/etc/crontab` va `/etc/cron.d`, foydalanuvchi crontab'lari, `systemd` unit va timer fayllari, `authorized_keys`, shell profillari, `sudoers`. Fayl yaxlitligini kuzatish (auditd yoki agent) va paket menejeri bilan solishtirish ikki asosiy usul. Cloud'da: yangi IAM foydalanuvchi, access key, rol va uning trust policy'si, rejalashtirilgan funksiya. CloudTrail'da bular boshqaruv hodisalari (71-dars).

### Inventar bazasi

Aniqlashning eng ishonchli usullaridan biri - **ma'lum holat bilan solishtirish**. Baza: vazifalar, servislar, avtostart elementlar, mahalliy va domen akkauntlari, kalitlar. Yig'ish muntazam, natija o'zgarish so'rovlari bilan solishtiriladi. Uch xil farq:

- yangi element: kim qo'shgan, qaysi so'rov asosida;
- o'zgargan element: buyruq, egasi yoki jadval almashgan;
- yo'qolgan element: monitoring yoki zaxira o'chirilgan bo'lishi mumkin.

Bazani hodisa paytida emas, oldin yig'ing: aks holda hujumchi qo'shgan narsa "normal" bo'lib qoladi.

### Har guruh uchun himoyachi savollari

| Guruh | Savol | Odatiy bo'shliq |
|---|---|---|
| Akkaunt | har akkauntning egasi va muddati bormi | tark etgan xodim va vaqtinchalik test akkauntlari |
| Kalit | kim qaysi serverga kalit qo'ygan | `authorized_keys` hech kim tomonidan ko'rilmaydi |
| Vazifa | har vazifaning egasi va manbasi bormi | qo'lda qo'shilgan, hujjatsiz cron |
| Servis | o'rnatish deploy jurnali bilan mos keladimi | administrator qo'lda o'rnatgan agentlar |
| Ilova | web katalogdagi fayllar release bilan bir xilmi | yuklash katalogida kod bajarilishi ochiq |

Odatiy bo'shliq ustuni pentestda ham foydali: tester bu savollarga mijozda javob bor-yo'qligini so'raydi va javob yo'qligini alohida topilma sifatida yozadi. Masalan "serverlarda SSH kalitlari inventari yuritilmaydi" degan jumla, hujum bo'lmagan taqdirda ham, tuzatiladigan kamchilik.

### Shovqinni kamaytirish

Persistence bilan bog'liq hodisalarning ko'pi qonuniy: dastur yangilanishi vazifa yaratadi, agent servis o'rnatadi, xodim qabul qilinsa akkaunt ochiladi. Alert foydali bo'lishi uchun u kontekst bilan solishtiriladi:

- o'zgarish kimdan: deploy akkauntimi yoki interaktiv sessiyami;
- qachon: rejalangan oynadami;
- nima ishga tushadi: fayl qaysi katalogda, unga kim yoza oladi;
- qayerda: bitta hostdami yoki bir vaqtda ko'p hostdami.

Ruxsat ro'yxatiga qo'shilgan har istisno egasi va qayta ko'rib chiqish sanasi bilan yoziladi. Aks holda istisnolar ro'yxati o'zi ko'r nuqtaga aylanadi.

### Pentest'da nega qoldirilmaydi

PTES'ning mijozni himoya qilish qoidalariga ko'ra kirishni saqlaydigan va ishlashga ta'sir qiladigan yoki o'chirilganda uzilish beradigan vosita mijozning oldindan yozma roziligisiz o'rnatilmaydi. Amalda ko'p engagement'da alternativa yetarli:

1. mexanizm yaratish huquqi borligini konfiguratsiyadan ko'rsatish;
2. kelishilgan, zararsiz obyektni (test akkaunti) yaratib, himoyachi buni ko'rganini tekshirish;
3. obyektni darhol o'chirish va qaytarishni ro'yxatda qayd etish (87-darsda tozalash).

Yaratilgan har obyekt nomida engagement belgisi bo'lsin (laboratoriyada `pt-test-01`), egasi va o'chirish muddati yozilsin.

### Javob tartibi

Persistence topilganda shoshib o'chirmang. Avval qamrov: shu mexanizm yana qaysi hostda bor, kim yaratgan akkaunt qayerga kirgan. Keyin dalilni saqlash, so'ng barcha yo'llarni bir vaqtda yopish, aks holda hujumchi qolgan yo'ldan qaytadi. Bu qism hodisaga javob jarayoniga tegishli (83-darsda NIST SP 800-61 Rev. 3 eslatiladi).

### Vaqt chizig'i

Persistence tergovida asosiy savol "qachondan beri". Fayl va vazifa vaqtlari o'zgartirilishi mumkin, shuning uchun markazga yuborilgan loglardagi vaqt mahalliy fayl belgisidan ishonchliroq. Log saqlash muddati mexanizm yoshidan qisqa bo'lsa, qachon paydo bo'lgani aniqlanmaydi va qamrov taxminga qoladi.

Shu sababli mijozga ikki narsani tavsiya qiling: akkaunt, guruh, vazifa va servis hodisalarini boshqa loglardan uzoqroq saqlash, inventarning eski nusxalarini ham saqlash. Ikki sanadagi inventar farqi log yo'qolgan taqdirda ham o'zgarish oralig'ini beradi. Bu oraliq hodisaga javob jamoasiga qaysi loglarni qayta ko'rishni va qaysi sirlarni almashtirishni aytadi.

## Misol: emulyatsiya va inventar

> **Ta'lim maqsadida.** Test akkaunti yaratish emulyatsiyasi va host inventarini o'qish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) va 278-4 (Kompyuter axborotini modifikatsiyalashtirish) moddalari doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Emulyatsiya uchta o'zgarishning himoyachi izini yozadi: domen akkaunti, imtiyozli guruhga qo'shish va cloud access key. Hech narsa real yaratilmaydi:

```pt run
const lab = pt.lab({ engagement: { scope: { include: ["*.avtopark.test", "avtopark.test", "10.20.0.0/16", "cloud:111122223333", "ad:corp.avtopark.test"] }, allow: ["emulation"] } });
const plan = lab.purple.plan(["T1136.002", "T1098", "T1098.001"]);
lab.purple.emulate(plan);
for (const e of lab.eng.telemetry) console.log(e.time.slice(11), e.source, e.data.eventId ?? e.data.eventName, e.data.targetUserName ?? e.data.userIdentity.userName);
lab.purple.run(plan).print();
```

```text
09:05 dc 4720 pt-test-01
09:20 dc 4728 Domain Admins
09:35 cloudtrail CreateAccessKey ci-deployer
 band | texnika   | natija   | izoh
------+-----------+----------+---------------------------------------------------
 P01  | T1136.002 | detected | Yangi domen akkaunti (4720)
 P02  | T1098     | detected | Imtiyozli guruhga a'zo qo'shildi (4728/4732/4756)
 P03  | T1098.001 | detected | Cloud: tashqi IP'dan yangi access key
detected 3, logged 0, missed 0 (jami 3)
```

Uch texnika ham qoidaga tushdi. Lekin `4720` qoidasi oddiy xodim qo'shilganda ham alert beradi: foydaliligi uchun uni kadrlar yoki o'zgarish so'rovi bilan solishtirish kerak.

Endi host inventari. Audit moduli `app01` dagi vazifalar va unit'larni o'qiydi; bu bazaning boshlang'ich nusxasi bo'lishi mumkin:

```pt run
const lab = pt.lab({ engagement: { scope: { include: ["*.avtopark.test", "10.20.0.0/16"] }, allow: ["host"] } });
const lx = lab.audit.linux("app01");
for (const j of lx.cronJobs()) console.log("cron", j.user, j.schedule.replace(/\s+/g, " "), j.command);
for (const u of lx.units()) console.log("unit", u.user, u.file, u.exec);
```

```text
cron root 17 * * * * cd / && run-parts --report /etc/cron.hourly
cron root 0 2 * * * /opt/ingest/scripts/backup.sh
cron root 30 2 * * * rotate-ingest /var/log/ingest/*.log
unit root /etc/systemd/system/ingest.service /opt/ingest/bin/start.sh
```

`ingest-backup` cron va `ingest.service` `root` huquqida ishlaydi (74-dars). Bazada ular bor bo'lsa, ertaga paydo bo'ladigan yangi qator darhol ko'rinadi. Modeldagi inventar faqat vazifa va unit'larni qamraydi: kalitlar, profillar va paket fayllari ham kerak.

### Mashq: inventar farqi

```pt run
type Item = { kind: "cron" | "unit" | "account" | "key"; id: string; value: string };

function drift(baseline: Item[], current: Item[]): { added: string[]; changed: string[] } {
  // TODO: kind va id bo'yicha solishtiring
  return { added: current.filter((c) => !baseline.some((b) => b.id === c.id)).map((c) => c.id), changed: [] };
}

console.log(drift([{ kind: "cron", id: "backup", value: "0 2 * * *" }], [{ kind: "cron", id: "backup", value: "* * * * *" }]));
```

```pt test
const I = (kind: Item["kind"], id: string, value = "v1"): Item => ({ kind, id, value });
const b = [I("cron", "backup"), I("unit", "ingest"), I("account", "ingest")];
check("o'zgarmasa bo'sh", () => { const d = drift(b, b); return d.added.length === 0 && d.changed.length === 0; });
check("yangi element", () => drift(b, [...b, I("key", "deploy-2")]).added.join() === "key:deploy-2");
check("o'zgargan qiymat", () => drift(b, [I("unit", "ingest", "v2")]).changed.join() === "unit:ingest");
check("kind farqi yangi element", () => drift(b, [I("unit", "backup")]).added.join() === "unit:backup");
check("aralash holat", () => { const d = drift(b, [I("cron", "backup", "x"), I("account", "pt-test-01")]); return d.changed.join() === "cron:backup" && d.added.join() === "account:pt-test-01"; });
```

Mashqdagi funksiya inventar solishtirishning yadrosi. Ishlab chiqarishda unga uchta narsa qo'shiladi: yo'qolgan elementlar ro'yxati, har o'zgarishni o'zgarish so'rovi raqami bilan bog'lash va natijani egasiga yuborish. Egasi "bu kutilgan" deb tasdiqlasa, baza yangilanadi; javob bermasa, signal belgilangan muddatdan keyin yuqoriga ko'tariladi. Bazani avtomatik yangilash mumkin emas: aks holda begona element keyingi kuni o'zi "ma'lum holat" bo'lib qoladi.

## Qachon qo'llamaslik kerak

**Yozma rozilik bo'lmasa.** Sinov uchun ham akkaunt yaratish holatni o'zgartiradi. RoE'da "o'zgartirish yo'q" yozilgan bo'lsa, faqat konfiguratsiya tahlili qoladi.

**Qaytarishni kafolatlay olmasangiz.** Masalan, replikatsiya yoki zaxiraga tushgan o'zgarish to'liq yo'qolmasligi mumkin. Bunday holat oldindan aytiladi.

**Noto'g'ri xulosalar.** "Hodisa yo'q, demak persistence yo'q" - audit o'chiq bo'lishi mumkin. "Antivirus toza" - haqiqiy akkaunt yoki kalit zararli dastur emas. "Qayta o'rnatdik, tugadi" - cloud kaliti va domen akkaunti hostdan tashqarida qoladi.

**Hamma narsaga alert.** Har yangi fayl uchun signal SOC'ni charchatadi. Kuzatuv avtomatik ishga tushadigan joylar va imtiyozli obyektlarga qaratiladi.

**Tuzatishni bir martalik deb bilish.** Topilgan mexanizm o'chirilishi sababni yopmaydi: uni yaratishga imkon bergan huquq qolsa, u qayta paydo bo'ladi. Hisobotda ikkalasini ham yozing.

## Himoyachi nuqtai nazaridan

- audit siyosatida akkaunt, guruh, vazifa va servis o'rnatish subkategoriyalarini yoqing va sinov hodisasi bilan tekshiring;
- avtomatik ishga tushadigan joylar va kalitlar inventarini kodda saqlang, farqni kunlik ko'ring;
- servis va vazifalar faqat deploy jarayoni orqali o'zgarsin, qo'lda o'zgarish alert bersin;
- cloud'da access key yaratish huquqini toraytiring, uzoq muddatli kalit o'rniga rol ishlating;
- hodisada parol bilan birga sessiyalar, kalitlar, yangi akkauntlar va vazifalarni ham tekshiradigan ro'yxat yozib qo'ying.

Hisobotda har texnika uchun yozing: nima sinaldi, qaysi obyekt yaratildi va o'chirildi, qaysi qoida ishladi, qaysi manba yo'q.

## Xulosa

- Persistence uzilishlardan keyin ham kirishni saqlaydi; parolni almashtirish yetarli bo'lmasligi mumkin.
- Turlar: akkaunt va kalit, rejalashtirilgan ish, servis va avtostart, hodisaga bog'langan ishga tushish, ilova ichi.
- Hodisalar audit yoqilganda yoziladi; Sysmon manba, detektor emas.
- Ma'lum holat bilan solishtirish noma'lum mexanizmni ham ko'rsatadi.
- Pentest mexanizm qoldirmaydi; keyingi dars ma'lumotni chiqarib yuborish xavfi va DLP haqida.
