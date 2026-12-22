---
n: 112
slug: capstone-triage
title: "Capstone: alertlar navbati, triage va scoping"
summary: "Yetti alertdan iborat navbat: har biri uchun qoida aytgan narsa haqiqatan bo'lganmi, muvaffaqiyatli bo'lganmi va ruxsat bormi degan savollar xom log bilan tekshiriladi. Uchta haqiqiy signal ajratiladi va bitta tashqi manzildan boshlab filtrli scoping qilinadi."
duration: 55
sources:
  - id: nist-61r3
    note: "RS.MA-02 (triage va validatsiya), DE.AE-08 (incident e'lon qilish mezoni), RS.AN-08 (hodisa ko'lamini baholash va tasdiqlash), RS.MA-04 (eskalatsiya)"
  - id: cisa-ncisss
    note: "Hodisaga ustuvorlik berishda og'irlikli omillar: funksional va axborot ta'siri, tiklanish imkoni (85-darsda batafsil)"
  - id: ecs
    note: "event.outcome, event.category va source.ip kabi yagona maydonlar tekshiruv savollarini manbalararo bir xil qiladi"
quiz:
  - q: "A1 alerti \"muvaffaqiyatli kirishli parol tanlash\" deydi. Xom logda 53 manzildan 180 xato urinish bor, shu manzillardan birorta `Accepted` yo'q. Qaror?"
    options:
      - "True positive: 180 urinish rostdan bo'lgan, qoida parol tanlashni to'g'ri ko'rgan"
      - "Benign true positive: internetdagi skan odatiy, shuning uchun unga ruxsat bor deb yopiladi"
      - "False positive: qoida aytgan kirish bo'lmagan; skan alohida yoziladi"
      - "False positive: hech narsa yozmasdan yopiladi, chunki skan xavf emas"
    answer: 2
    explain: "Hukm qoida tasvirlagan narsaga beriladi. Muvaffaqiyatli kirish bo'lmagan, demak qoida noto'g'ri ishlagan. Skan haqiqat bo'lsa ham u boshqa savol: qoidani tuzatish va ochiq SSH'ni ko'rib chiqish."
  - q: "Bir xil davriy trafik olti ish stansiyasida bor va domen `telemetry.example.net`. Bu benign ekanini nima tasdiqlaydi?"
    options:
      - "Aktiv egasi yoki dasturlar ro'yxati agent va manzilni tasdiqlashi"
      - "Olti hostda bir xil naqsh borligi: zararli dastur bunday bir tekis tarqalmaydi"
      - "Domendagi `telemetry` so'zi va barqaror DNS javobi"
      - "Hajm kichik: 620 bayt ma'lumot chiqarishga yetmaydi"
    answer: 0
    explain: "Ko'p hostda bir xillik va nom faqat gipoteza beradi: zararli dastur ham ko'p hostda bo'lishi va tinch nom olishi mumkin. Ruxsat savoliga egasi javob beradi."
  - q: "Scoping filtri faqat oldindan ma'lum manzil va belgilarni olgan. `www` dagi `sudo` satri natijaga kirmadi. Bu nimani ko'rsatadi?"
    options:
      - "`sudo` satri hodisaga aloqasi yo'q, filtr uni to'g'ri chetlab o'tgan"
      - "Filtr bilganingizni kodlaydi; qolganini host va vaqt bo'yicha qo'lda ko'rasiz"
      - "Scoping algoritmi xato ishlagan, uning natijasini tashlab, faqat alertlarga tayanish kerak"
      - "Filtrni olib tashlash yetadi: filtrsiz natijaning hammasi hodisaga tegishli bo'ladi"
    answer: 1
    explain: "`sudo` satrida manba manzili yo'q, shuning uchun filtrga tushmaydi. Filtrsiz qidiruv esa begona faoliyatni tortadi. Ikkalasining natijasi qo'lda birlashtiriladi."
  - q: "Navbatda A1 eng eski alert. A5, A6 va A7 keyinroq kelgan. Qaysi tartib asosliroq?"
    options:
      - "Kelish tartibida: A1 eng uzoq kutgan, avval u olinadi"
      - "Eng ko'p yozuvli alertdan: katta son katta ta'sir degani"
      - "Raqam tartibida: SIEM alertlarni xavf bo'yicha raqamlab beradi"
      - "Muhim aktivga tegishli va hozir ham davom etishi mumkin bo'lganidan"
    answer: 3
    explain: "Ustuvorlik xavfga qarab belgilanadi. Cloud'da yangi kalit yaratilgani va muhim serverda persistence davom etayotgan bo'lishi mumkin, eski skan esa kutib turadi."
  - q: "Akkaunt `deploy` uch hostda ishlatiladi. Scoping `host:www` ni \"umumiy obyekt\" deb o'tkazib yuborsa, to'g'ri harakat qaysi?"
    options:
      - "`www` ni tergovdan chiqarish: umumiy obyekt scoping uchun ma'lumot bermaydi"
      - "Uni kengaytirmay, hodisa vaqt oynasida alohida qo'lda tekshirish"
      - "Raund va obyekt chegarasini cheksiz qilib, filtrsiz hamma bog'lanishni qo'shish"
      - "`www` ga ulangan har hostni buzilgan deb e'lon qilib, hammasini ajratish"
    answer: 1
    explain: "Ko'p qo'shnili obyekt avtomatik kengaytirilmaydi, lekin u tekshirilmaydi degani emas (85-dars)."
task:
  title: "Alert hukmi"
  prompt: |
    `verdict(facts)` funksiyasini yozing. `happened` - qoida tasvirlagan narsa rostdan bo'lganmi, `succeeded` - muvaffaqiyatli bo'lganmi, `authorized` - egasi tasdiqlaganmi. Natija: bo'lmagan bo'lsa `"fp"`, bo'lgan va ruxsatli bo'lsa `"btp"`, bo'lgan va ruxsatsiz bo'lsa (muvaffaqiyatsiz urinish ham) `"tp"`.

    Starter har alertni `"tp"` deydi. Testlar to'rt alohida holatni va capstone navbatining yettita hukmini tekshiradi.
  lang: ts
  starter: |
    type Facts = { happened: boolean; succeeded: boolean; authorized: boolean };

    function verdict(f: Facts): "tp" | "btp" | "fp" {
      // TODO: qoida tasvirlagan narsa bo'lmagan bo'lsa "fp".
      // Bo'lgan va ruxsatli bo'lsa "btp". Bo'lgan va ruxsatsiz bo'lsa "tp".
      return "tp";
    }

    // Yuqoridagi dalillardan yig'ilgan faktlar. happened: qoida nomidagi narsa rostdan bo'lganmi.
    const facts: Record<string, Facts> = {
      A1: { happened: false, succeeded: false, authorized: false },
      A2: { happened: true, succeeded: true, authorized: true },
      A3: { happened: true, succeeded: true, authorized: true },
      A4: { happened: true, succeeded: true, authorized: true },
      A5: { happened: true, succeeded: true, authorized: false },
      A6: { happened: true, succeeded: true, authorized: false },
      A7: { happened: true, succeeded: true, authorized: false },
    };
    const verdicts = Object.fromEntries(Object.entries(facts).map(([id, f]) => [id, verdict(f)]));
    console.log(verdicts);
    console.log("to'g'ri:", soc.capstone().checkAlerts(verdicts).score, "/ 7");
  solution: |
    type Facts = { happened: boolean; succeeded: boolean; authorized: boolean };

    function verdict(f: Facts): "tp" | "btp" | "fp" {
      if (!f.happened) return "fp";
      return f.authorized ? "btp" : "tp";
    }

    // Yuqoridagi dalillardan yig'ilgan faktlar. happened: qoida nomidagi narsa rostdan bo'lganmi.
    const facts: Record<string, Facts> = {
      A1: { happened: false, succeeded: false, authorized: false },
      A2: { happened: true, succeeded: true, authorized: true },
      A3: { happened: true, succeeded: true, authorized: true },
      A4: { happened: true, succeeded: true, authorized: true },
      A5: { happened: true, succeeded: true, authorized: false },
      A6: { happened: true, succeeded: true, authorized: false },
      A7: { happened: true, succeeded: true, authorized: false },
    };
    const verdicts = Object.fromEntries(Object.entries(facts).map(([id, f]) => [id, verdict(f)]));
    console.log(verdicts);
    console.log("to'g'ri:", soc.capstone().checkAlerts(verdicts).score, "/ 7");
  solutionNotes: |
    - Birinchi savol `happened`: bo'lmagan narsaning ruxsati yoki muvaffaqiyati haqida gapirish ma'nosiz.
    - `succeeded` hukmni o'zgartirmaydi, u severity va shoshilinchlikka ta'sir qiladi.
    - Haqiqiy ish faktlarni yig'ishda: funksiya faqat ular yozilgandan keyin sodda.
  checklist:
    - "`happened` false bo'lsa ruxsatdan qat'i nazar `fp`"
    - "Ruxsatli harakat `btp`"
    - "Muvaffaqiyatsiz, ruxsatsiz urinish `tp`"
    - "Har hukmning ortida xom log dalili bor"
---

## Muammo

4-mart, chorshanba kuni kechqurun SIEM navbatida yetti alert turibdi. Ular orasida yuzlab xato parol, besh daqiqalik davriy trafik, administratorning PowerShell buyruqlari, 38 GB lik uzatma, serverdagi yangi systemd fayli va cloud akkauntdagi rad etilgan so'rovlar bor. Qoidalarning sarlavhalari bir-biridan qo'rqinchli.

Ikki yo'l xato. Birinchisi yuqoridan boshlab bittama-bitta yopib borish: birinchi alert eng ko'p vaqt oladi va oxirgisiga tunda yetasiz. Ikkinchisi eng qo'rqinchli sarlavhaga sakrash: keyin qolgan oltitasi ichidan shu hodisaning davomi topilmay qoladi. Bu darsda har alertga bir xil savollar beriladi (84-dars), keyin tasdiqlanganlaridan bitta hodisaning chegarasi chiziladi (85-dars).

## Asosiy g'oya

### Uch savol

800-61r3 `RS.MA-02` natijasi hodisa xabarlarini saralash va tasdiqlashni talab qiladi, `DE.AE-08` esa incident belgilangan mezonga mos kelganda e'lon qilinishini aytadi. Capstone uchun mezon uch savolga ajratiladi:

1. Qoida tasvirlagan narsa haqiqatan bo'lganmi?
2. U muvaffaqiyatli bo'lganmi?
3. Uning ruxsati bormi va buni kim tasdiqlaydi?

Javoblar uch xil alert hukmi beradi: bo'lmagan bo'lsa false positive, bo'lgan va ruxsatli bo'lsa benign true positive, bo'lgan va ruxsatsiz bo'lsa true positive. Ikkinchi savol hukmni emas, shoshilinchlikni belgilaydi.

### Tartib: kelish vaqti emas, xavf

Alertlar vaqt bo'yicha raqamlangan, lekin tekshirish tartibi boshqa. Avval hozir ham davom etishi mumkin bo'lgan va muhim obyektga tegishlilari: cloud akkauntdagi yangi kalit (A7), `app01` dagi persistence (A6), keyin muvaffaqiyatli kirish (A5). Skan va ichki uzatma kutadi. NCISS kabi usullar shu fikrni og'irlikli omillarga aylantiradi: funksional ta'sir, axborot ta'siri, tiklanish imkoni (85-dars). Muhimlik tashkilot tanlagan og'irliklardan keladi, qoida yorlig'idan emas.

## Chuqurroq: navbat va scoping

### Alert nima ko'rsatadi

Alert qoida topgan hodisalarning kichik qismini ko'rsatishi mumkin. Masalan skan alerti faqat birinchi yigirma yozuvni olgan. Shuning uchun triage alert ro'yxatidan emas, manba logidan so'raydi: shu manzildan yana nima bo'lgan, muvaffaqiyat bormi, avval va keyin nima kelgan.

Ikkinchi qoida: taqqoslash bazasi. "38 GB" o'z-o'zidan hech narsa demaydi. Har kecha bir xil vaqtda, bir xil hostlar orasida takrorlansa, u boshqa savolga aylanadi: kim buni rejalashtirgan?

Uchinchi qoida: ECS kabi yagona maydonlar (`event.outcome`, `source.ip`, `user.name`) savollarni manbalararo bir xil qiladi (24-dars). Model xom maydonlar bilan ishlaydi, shuning uchun muvaffaqiyatni satr boshidagi `Accepted` yoki `errorCode` yo'qligi bilan o'qiymiz.

### Hukmga kim javob beradi

Har alertda ikki xil savol bor va ularga ikki xil odam javob beradi. "Bu bo'lganmi" degan savolga log javob beradi: tahlilchi xom yozuvni ochadi va ko'radi. "Bu ruxsatlimi" degan savolga log javob bera olmaydi. Monitoring serveriga har kecha katta uzatma borishi logda ko'rinadi, lekin uni kim rejalashtirgani va bugungi hajm kutilganmi, buni tizim egasi aytadi. Shuning uchun 6-darsdagi eskalatsiya tartibi va aktivlar reyestridagi egalar triage'ning asbobidir: egasi yozilmagan aktivda benign hukmi chiqmay qoladi.

Uchinchi holat ham bor: fakt yetmaydi. Manba jim bo'lsa yoki egasi javob bermasa, alertga uch hukmdan birini zo'rlab yopishtirmang. Kartada "ochiq" holati qoladi, kutilayotgan javob va muddati yoziladi, muhim aktiv bo'lsa eskalatsiya qilinadi. Yopilgan noaniq alert keyin hech kim ochmaydigan alertdir.

### Scoping: ikki rejim

Scoping seed obyektdan (manzil, akkaunt, host) boshlanadi va har raundda yangi obyektlar qo'shadi. Filtrsiz rejimda begona faoliyat hodisaga yopishadi: monitoring serveri, xizmat akkauntlari. Scoping filtri yoqilgan rejim toza, lekin u faqat siz shubhali deb bilgan belgilarni kengaytiradi. Ikkalasi ham kerak: filtr asosiy zanjirni beradi, keyin har topilgan host va akkaunt vaqt oynasida qo'lda ko'riladi.

### Vaqt chegarasi va yozuv

Har alertga birinchi qarashda cheklangan vaqt beriladi (84-darsda 15 daqiqalik o'quv qiymati). Muddat tugaganda hukm chiqmasa, alert "false positive" bo'lib qolmaydi: ko'rilgan faktlar va ochiq savol bilan keyingi darajaga o'tadi. Yozuvda uch narsa albatta bo'ladi: qaysi xom so'rov bajarildi, nima topildi va nima topilmadi. A4 uchun namuna:

```text
Alert: A4, katta uzatma fs01 -> mon01
Tekshirildi: flow, 1 GB dan katta barcha uzatmalar, uch kun
Topildi: har kuni 21:00Z da bir xil hajm va port 22
Topilmadi: uzatilgan fayllar ro'yxati (flow mazmunni ko'rsatmaydi)
Kerak: platforma jamoasidan reja tasdig'i
```

Bunday yozuv ertaga boshqa tahlilchi ochganda tekshiruvni takrorlamasdan davom ettirishga imkon beradi.

## Misol: yettita alert

> **Ta'lim maqsadida.** SSH orqali parol tanlash, server ichiga o'tish va cloud kalitidan foydalanish bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin; akkaunt va pochta yozuvlarini faqat vakolat va zarur hajmda ko'ring (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

```soc run
const cap = soc.capstone();
const d = cap.dataset;
for (const a of cap.alerts) {
  const es = a.events.map((id) => d.get(id)!);
  const src = [...new Set(es.map((e) => e.src).filter(Boolean))];
  console.log(`${a.id} ${a.time.slice(5, 16)} ${a.rule}`);
  console.log(`   obyekt: ${a.entity} | hodisa: ${es.length} | manzil: ${src.length > 2 ? src.length + " ta" : src.join(",") || "-"}`);
}
```

```text
A1 03-02T19:26 SSH: ochiq portga muvaffaqiyatli kirishli parol tanlash
   obyekt: www | hodisa: 20 | manzil: 19 ta
A2 03-03T03:39 Davriy (beacon'ga o'xshash) tashqi trafik
   obyekt: ws-105 | hodisa: 20 | manzil: 10.20.10.105
A3 03-03T04:53 Administrator PowerShell ishlatdi
   obyekt: a.karimov | hodisa: 5 | manzil: -
A4 03-03T21:00 Katta hajmli uzatma
   obyekt: fs01 -> mon01 | hodisa: 1 | manzil: 10.20.10.20
A5 03-03T22:00 SSH: ko'p muvaffaqiyatsiz urinishdan keyin kirish
   obyekt: www / deploy | hodisa: 141 | manzil: 203.0.113.20
A6 03-03T22:40 Yangi cron/systemd/SSH kaliti
   obyekt: app01 | hodisa: 3 | manzil: -
A7 03-04T16:00 Cloud: AccessDenied to'lqini va yangi access key
   obyekt: ci-deployer | hodisa: 9 | manzil: 203.0.113.50
```

Sarlavhalar hukm emas. Har biri uchun bitta tekshiruv so'rovi yozamiz va javobni bir joyda ko'ramiz:

```soc run
const d = soc.capstone().dataset;
const msg = (e: any) => String(e.data.message ?? "");

// A1: parol urinishlaridan keyin o'sha manzildan kirish bormi?
const scan = d.of("linux").filter((e) => e.host === "www" && msg(e).startsWith("Failed password") && e.src !== "203.0.113.20");
const srcs = new Set(scan.map((e) => e.src));
const ok = d.of("linux").filter((e) => srcs.has(e.src) && msg(e).startsWith("Accepted"));
console.log(`A1: ${scan.length} xato, ${srcs.size} manzil, kirish: ${ok.length}`);

// A2: bir xil naqsh nechta hostda bor va nom nima?
const beacon = soc.groupBy(d.of("flow").filter((e) => e.data.orig_bytes === 620), (e) => e.host!);
const names = new Set(d.of("dns").filter((e) => (e.data.answers as string[]).includes("203.0.113.89")).map((e) => String(e.data.query)));
console.log(`A2: ${[...beacon.keys()].sort().join(" ")} -> ${[...names]}`);

// A3: buyruq satrlari va ota process.
const ps = d.of("sysmon").filter((e) => e.user === "a.karimov" && String(e.data.Image).endsWith("powershell.exe"));
for (const c of new Set(ps.map((e) => String(e.data.CommandLine)))) console.log("A3:", c);

// A4: bu uzatma har kuni bormi?
for (const e of d.of("flow").filter((x) => Number(x.data.orig_bytes) > 1e10)) console.log("A4:", e.time.slice(0, 19), e.src, "->", e.dst, Number(e.data.orig_bytes) / 1e9, "GB");

// A5: kirishdan oldin va keyin.
const a = d.of("linux").filter((e) => e.src === "203.0.113.20");
console.log("A5:", a.filter((e) => msg(e).startsWith("Failed")).length, "xato, keyin:", a.filter((e) => msg(e).startsWith("Accepted")).map((e) => e.time.slice(11, 19) + " " + msg(e).slice(0, 34)).join("; "));
```

```text
A1: 180 xato, 53 manzil, kirish: 0
A2: ws-105 ws-110 ws-115 ws-120 ws-125 ws-130 -> telemetry.example.net
A3: powershell.exe Get-EventLog -LogName System -Newest 50
A3: powershell.exe -File C:\it\inventory.ps1
A3: powershell.exe Get-Service
A4: 2026-03-03T21:00:05 10.20.10.20 -> 10.20.20.40 38 GB
A4: 2026-03-04T21:00:05 10.20.10.20 -> 10.20.20.40 38 GB
A4: 2026-03-05T21:00:05 10.20.10.20 -> 10.20.20.40 38 GB
A5: 140 xato, keyin: 22:06:32 Accepted password for deploy from 
```

O'qish:

- A1: xato urinishlar haqiqiy, lekin qoida nomidagi muvaffaqiyatli kirish yo'q. False positive. Alohida topilma: SSH internetga ochiq va skan qilinmoqda.
- A2: bir xil hajmli ulanish olti ish stansiyasida bor va DNS nomi telemetriya xizmatiga o'xshaydi. Bu gipoteza. Ruxsatni dasturiy ta'minot egasi tasdiqlaydi; mashqda tasdiqlangan deb olamiz (benign true positive).
- A3: inventarizatsiya skripti va ko'rish buyruqlari, ota process `explorer.exe`, akkaunt administratorniki. A2 kabi egasi tasdig'i bilan benign.
- A4: uzatma uch kun ketma-ket bir xil vaqtda (o'quv to'plami 5-mart oxirigacha yozilgan; real navbatda siz oldingi kunlar tarixini ko'rasiz). Rejali ishga o'xshaydi, egasi tasdiqlashi kerak (benign true positive).
- A5: 140 xato, keyin o'sha manzildan `deploy` kirgan. Bu o'tib ketmaydi.
- A6 va A7: `app01` dagi persistence fayllari va notanish manzildan cloud chaqiruvlari. Ruxsat yo'q, egasi tasdiqlamagan.

Diqqat qiling: A2, A3 va A4 uchun "tasdiqlandi" degan yozuv dalil emas, u egadan olingan javob. Javob kimdan, qachon va qaysi chipta bilan olingani yoziladi (84-dars). Aks holda keyingi smena bu hukmni qayta tekshira olmaydi.

### Scoping

A5 dagi tashqi manzildan boshlaymiz:

```soc run
const d = soc.capstone().dataset;
const BAD = ["203.0.113.20", "203.0.113.50"];
// Filtr: tashqi shubhali manzillar, parol bilan kirish, auditd'ning persist/secrets yozuvlari, www'dan SSH oqimi.
const suspicious = (e: any) =>
  BAD.includes(e.src) || BAD.includes(e.dst) ||
  String(e.data.message ?? "").startsWith("Accepted password") ||
  ["persist", "secrets"].includes(e.data.key) ||
  (e.source === "flow" && e.data.id_resp_p === 22 && e.src === "10.20.1.10");

const wide = soc.ir.scope(d.events, ["ip:203.0.113.20"], { rounds: 3 });
console.log("filtrsiz:", wide.events.length, "hodisa,", wide.entities.length, "obyekt");
const s = soc.ir.scope(d.events, ["ip:203.0.113.20"], { rounds: 4, filter: suspicious });
for (const r of s.rounds) console.log(`raund ${r.round}: ${r.events} hodisa, yangi: ${r.added.join(" ") || "-"}`);
console.log("filtr bilan:", s.events.length, "hodisa | sources:", [...new Set(s.events.map((e) => e.source))].sort().join(","));
```

```text
filtrsiz: 300 hodisa, 8 obyekt
raund 1: 141 hodisa, yangi: host:www user:deploy
raund 2: 6 hodisa, yangi: host:app01
raund 3: 1 hodisa, yangi: ip:203.0.113.50
raund 4: 69 hodisa, yangi: user:ci-deployer
filtr bilan: 217 hodisa | sources: auditd,cloudtrail,flow,linux
```

Filtrsiz qidiruv 300 hodisa va sakkiz obyekt qaytardi: ular ichida hodisaga aloqasi yo'q xizmat faoliyati bor. Filtr bilan zanjir ko'rinadi: `www` va `deploy`, keyin `app01`, keyin ikkinchi tashqi manzil va `ci-deployer`. To'rt manba (`auditd`, `cloudtrail`, `flow`, `linux`) bitta hikoyaga ulandi.

Lekin filtrga e'tibor bering: unga `203.0.113.50` manzili A7 dan qo'shilgan. Scoping alert hukmlaridan oziqlanadi va bilganingizni takrorlaydi. `www` dagi kirishdan keyingi `sudo` satrida manba manzili yo'q, shuning uchun u natijaga kirmagan. `deploy` qayerda ishlatilsa, o'sha hostlarni vaqt oynasida qo'lda ko'rasiz. Bu 113-darsning ishi.

### Mashq: hukm funksiyasi

Yettita hukmni faktlardan chiqaradigan funksiyani yozing. Faktlar yuqoridagi tekshiruvdan olingan.

```soc run
type Facts = { happened: boolean; succeeded: boolean; authorized: boolean };

function verdict(f: Facts): "tp" | "btp" | "fp" {
  // TODO: qoida tasvirlagan narsa bo'lmagan bo'lsa "fp".
  // Bo'lgan va ruxsatli bo'lsa "btp". Bo'lgan va ruxsatsiz bo'lsa "tp".
  return "tp";
}

// Yuqoridagi dalillardan yig'ilgan faktlar. happened: qoida nomidagi narsa rostdan bo'lganmi.
const facts: Record<string, Facts> = {
  A1: { happened: false, succeeded: false, authorized: false },
  A2: { happened: true, succeeded: true, authorized: true },
  A3: { happened: true, succeeded: true, authorized: true },
  A4: { happened: true, succeeded: true, authorized: true },
  A5: { happened: true, succeeded: true, authorized: false },
  A6: { happened: true, succeeded: true, authorized: false },
  A7: { happened: true, succeeded: true, authorized: false },
};
const verdicts = Object.fromEntries(Object.entries(facts).map(([id, f]) => [id, verdict(f)]));
console.log(verdicts);
console.log("to'g'ri:", soc.capstone().checkAlerts(verdicts).score, "/ 7");
```

```soc test
check("qoida tasvirlagan narsa bo'lmagan bo'lsa fp", () => verdict({ happened: false, succeeded: false, authorized: false }) === "fp");
check("ruxsat bo'lsa ham bo'lmagan narsa fp", () => verdict({ happened: false, succeeded: true, authorized: true }) === "fp");
check("ruxsatli harakat btp", () => verdict({ happened: true, succeeded: true, authorized: true }) === "btp");
check("muvaffaqiyatsiz bo'lsa ham ruxsatsiz urinish tp", () => verdict({ happened: true, succeeded: false, authorized: false }) === "tp");
check("capstone navbati 7/7", () => soc.capstone().checkAlerts(verdicts).score === 7);
```

### Eskalatsiya yozuvi

A5, A6 va A7 bitta hodisaga bog'langach, incident e'lon qilinadi va eskalatsiya qilinadi (`RS.MA-04`). Yozuv qisqa:

```text
Incident: CAP-1, e'lon qilingan: 2026-03-04T16:20Z, severity: SEV1 (modelda)
Fakt: deploy 203.0.113.20 dan www'ga kirgan; app01'da uch persistence fayli; cloud'da yangi access key
Taxmin: uchalasi bitta zanjir (manzil, akkaunt va vaqt bog'lanishi)
Noma'lum: www'da kirishdan keyingi boshqa buyruqlar; nima o'qilgani
Keyingi qadam: timeline, containment qarori, egalarga xabar
```

Vaqt laboratoriya uchun misol. Real hodisada e'lon vaqti siz yozgan haqiqiy vaqt bo'ladi. Vakolatli organga xabar majburiyati tashkilot kiberxavfsizlik subyekti bo'lsa yuridik bo'lim bilan darhol hal qilinadi (O'RQ-764 16-moddasi, 2-dars; modda matnida muddat ko'rsatilmagan).

### Navbatning o'zi haqida xulosa

Yetti alertdan uchtasi haqiqiy, demak modeldagi bu navbatda precision 3/7. Bu bitta hodisa ustidagi son, qoidalar paketining umumiy sifati emas: alertlar oz va ular o'quv uchun tanlangan. Lekin har yopilgan alertdan ish chiqadi. A1 uchun qoida mantig'iga kirish shartini qo'shish yoki nomini o'zgartirish, A2-A4 uchun tasdiqlangan faoliyatga tor istisno (36-dars), A5-A7 uchun incident. Real navbatda bunday natijalar qoida bo'yicha yig'ilib, qaysi biri vaqtni behuda olayotgani o'lchanadi (7 va 37-darslar). Base rate kam bo'lsa, hatto yaxshi qoida ham ko'p false positive beradi (34-dars).

## Qachon qo'llamaslik kerak

Triage jadvalini avtomatik hukmga aylantirmang. `verdict` funksiyasi faktlar to'g'ri yig'ilganiga ishonadi. Fakt noto'g'ri yoki taxmin bo'lsa, natija ishonchli ko'rinadi va xato bo'ladi.

"Benign" hukmini egasi tasdiqlamagan holda bermang. "Har kecha bo'ladi, demak normal" degan xulosa hujumchining ham rejali ishga o'xshashi mumkinligini unutadi.

Scoping'ni cheksiz davom ettirmang. Har raund yangi yozuv beraveradi. To'xtash mezoni yozilsin: yangi obyekt chiqmadi yoki chiqqanlari qo'lda tekshirildi, ko'r joylar ro'yxatda.

Containment'ni scoping tugaguncha ham kechiktirmang. Yangi cloud kaliti faol bo'lsa, tekshiruv va to'xtatish parallel yuradi.

## Amalda nima qilish kerak

- Har qoida uchun tekshiriladigan xom so'rov va ruxsatni kim berishini oldindan yozing.
- Navbatni aktiv muhimligi va muvaffaqiyat belgisiga qarab saralang.
- False positive chiqargan qoidaga chipta oching: A1 nomi "muvaffaqiyatli kirishli" deydi, mantig'i esa buni talab qilmagan.
- Benign hukmga tasdiq manbasi va muddatini biriktiring; takrorlansa tor va muddatli istisno (36-dars).
- Scoping natijasiga filtr va ko'r joylarni yozib qo'ying.

## Xulosa

- Hukm qoida tasvirlagan narsaga beriladi: bo'lganmi, muvaffaqiyatlimi, ruxsatlimi.
- Yetti alertdan uchtasi haqiqiy hodisaga tegishli, bittasi noto'g'ri, uchtasi ruxsatli faoliyat.
- Tekshirish tartibi xavfga qarab, raqam tartibida emas.
- Filtrli scoping zanjirni beradi, lekin faqat siz bilgan belgilarni kengaytiradi.
- Keyingi dars: zanjirni vaqt bo'yicha tiklash va ildiz sababni topish.
