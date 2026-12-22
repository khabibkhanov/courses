---
n: 56
slug: buyruq-satri
title: "Buyruq satri tahlili: living off the land va noodatiy argumentlar"
summary: "Tizimning o'z vositalari suiiste'mol qilinganda nom bo'yicha aniqlash ishlamaydi: kontekst, argument belgilari, noyoblik va PowerShell script block log kerak bo'ladi. Kodlangan argumentni faqat matn sifatida ochish, uzunlik va entropiyaning chegarasi, buyruq satrlarida maxfiy ma'lumot xavfi. Laboratoriyada belgilarni hisoblab, ustuvorlik funksiyasini yozasiz."
duration: 50
sources:
  - id: attack-t1218
    note: "System Binary Proxy Execution: imzolangan yoki ishonchli binarlar orqali bajarish, sub-technique'lar ro'yxati"
  - id: attack-t1059-001
    note: "PowerShell: hujumchilar buyruq va skript bajarishda foydalanadi"
  - id: ms-ps-logging
    note: "Script block logging va Protected Event Logging, EventID 4104 va Operational kanali, maxfiy ma'lumot xavfi"
  - id: attack-t1027
    note: "Obfuscation: kodlash va siqish, T1027.010 Command Obfuscation"
  - id: ms-cmdline-audit
    note: "4688 ga buyruq satrini qo'shadigan siyosat standart holatda yoqilmagani va maxfiy ma'lumot haqidagi ogohlantirish"
quiz:
  - q: "Alert: `powershell.exe -EncodedCommand ...` bajarildi. Bu nimani isbotlaydi?"
    options:
      - "Hujum bo'lganini: qonuniy administrator skriptlarida kodlangan argument ishlatilmaydi"
      - "Matn argumentda ochiq emas: uni matn sifatida ochib, ota va keyingi faoliyat ko'riladi"
      - "PowerShell binari buzilganini, chunki asl nusxasi faqat ochiq matnli buyruqni qabul qiladi"
      - "Foydalanuvchi qoidani ataylab chetlab o'tayotganini, ya'ni ichki tahdid borligini"
    answer: 1
    explain: "Kodlash qonuniy vazifa uchun ham ishlatiladi (murakkab qo'shtirnoqlar). Belgi ko'rish kerakligini aytadi, hukm bermaydi."
  - q: "Rarity jadvalida yashirin oynali PowerShell buyrug'i bitta hostda bir marta, `Get-Service` esa uch hostda to'rt marta uchradi. Qaysi xulosa noto'g'ri?"
    options:
      - "Noyoblik birinchi buyruqni tekshirish navbatida yuqoriga chiqaradi"
      - "`Get-Service` ham ota va akkauntga qarab shubhali bo'lishi mumkin"
      - "Bir marta uchragani birinchi buyruq zararli ekanini ko'rsatadi"
      - "Noyoblik soni satrlar qanday normallashtirilganiga bog'liq"
    answer: 2
    explain: "Yangi ichki skript ham bir marta uchraydi. Noyoblik ustuvorlik belgisi, dalil emas."
  - q: "Entropiya yuqori chiqqan buyruq satri haqida qaysi fikr to'g'ri?"
    options:
      - "Yuqori entropiya satrda kodlangan zararli matn borligini deyarli aniq ko'rsatadi"
      - "Past entropiyali satrni xavfsiz deb hisoblab, ko'rib chiqish navbatidan chiqarish mumkin"
      - "Entropiya uzunlikning boshqacha ko'rinishi, shuning uchun uzunlikni o'lchash yetarli"
      - "GUID va uzun yo'l ham uni oshiradi: bu qo'shimcha signal, yakka qoida emas"
    answer: 3
    explain: "Satr entropiyasi belgilar xilma-xilligini o'lchaydi. Qonuniy o'rnatgichlar ham shunday ko'rinadi, qisqa buyruqlar esa past chiqadi."
  - q: "Script block logging yoqilgan, 4104 da katta skript ikki bo'lakda kelgan, faqat bittasi indekslangan. Xulosa?"
    options:
      - "Matn to'liq emas: ikkinchi bo'lak qidiriladi va bu cheklov yoziladi"
      - "Indekslangan bo'lak butun skript deb olinadi, chunki har 4104 mustaqil blokni yozadi"
      - "4104 yozuvlari ishonchsiz, shuning uchun xulosa faqat buyruq satriga tayanib yoziladi"
      - "Ikkinchi bo'lak yo'qligi skript oxirigacha bajarilmay to'xtab qolganini bildiradi"
    answer: 0
    explain: "Bo'lakli yozuv `MessageNumber` va jami soni bo'yicha yig'iladi. Yetishmagan bo'lakni to'ldirish o'rniga bo'shliq qayd qilinadi."
  - q: "Kompaniya buyruq satrlarini markazga yig'moqchi. Qaysi xavf alohida hal qilinishi kerak?"
    options:
      - "Satrlar juda qisqa bo'lib, tergov uchun deyarli hech qanday ma'lumot bermasligi"
      - "Argumentdagi parol, token va shaxsga doir ma'lumot: kirish va saqlash cheklanadi"
      - "Satrlar turli tildagi matn bo'lgani uchun ularni markazda indekslab bo'lmasligi"
      - "Yig'ish yoqilgach Windows ishlab turgan processlarni qayta ishga tushirishi mumkinligi"
    answer: 1
    explain: "Microsoft script block logging bilan birga Protected Event Logging'ni tavsiya qiladi, chunki skriptdagi maxfiy ma'lumot logga tushishi mumkin."
  - q: "`T1218` (System Binary Proxy Execution) nima uchun nom bo'yicha bloklash bilan hal bo'lmaydi?"
    options:
      - "Bu binarlar har yangilanishda nomini o'zgartiradi, ro'yxat eskiradi"
      - "Ular tizim yadrosi ichida ishlaydi va alohida process sifatida bloklab bo'lmaydi"
      - "Ular imzolangan va qonuniy ishlatiladi: farq argument, ota process va kontekstda"
      - "Antivirus imzolangan fayllarni umuman tekshirmaydi, shuning uchun bloklash ham ishlamaydi"
    answer: 2
    explain: "Bir xil binar kundalik boshqaruvda ham, suiiste'molda ham ishlatiladi. Bloklash ba'zi muhitlarda mumkin, lekin avval foydalanish inventari kerak."
task:
  title: "Buyruqqa ustuvorlik berish"
  prompt: |
    `priority(e)` funksiyasini yozing. `e`: `cmd` (buyruq satri), `parent` (ota process nomi), `hosts` (shu buyruq uchragan hostlar soni).

    Ball:
    - ota ofis dasturi (`winword.exe`, `excel.exe`, `outlook.exe`, `powerpnt.exe`) va buyruq `powershell` bilan boshlansa: 2;
    - `-EncodedCommand` (yoki qisqa shakli `-e`, `-ec`, `-en`, `-enc`): 1;
    - yashirin oyna (`-WindowStyle Hidden` yoki `-w hidden`): 1;
    - `hosts` 1 ga teng: 1.

    Natija: ball 3 va undan yuqori bo'lsa `"tekshirish"`, 1-2 bo'lsa `"kuzatish"`, 0 bo'lsa `"oddiy"`. Harflar katta-kichikligi farqlanmaydi. `-ExecutionPolicy` kodlangan buyruq emas.
  lang: ts
  starter: |
    type E = { cmd: string; parent: string; hosts: number };

    function priority(e: E): string {
      // TODO: uzunlik emas, ota, argument belgilari va noyoblik
      return e.cmd.length > 100 ? "tekshirish" : "oddiy";
    }

    console.log(priority({ cmd: "powershell.exe -NoProfile -WindowStyle Hidden -EncodedCommand RwBlAHQALQBEAGEAdABlAA==", parent: "WINWORD.EXE", hosts: 1 }));
  solution: |
    type E = { cmd: string; parent: string; hosts: number };

    function priority(e: E): string {
      let score = 0;
      if (/^(winword|excel|outlook|powerpnt)\.exe$/i.test(e.parent) && /^\s*"?powershell/i.test(e.cmd)) score += 2;
      if (/\s-(e|ec|en|enc|encodedcommand)\s/i.test(e.cmd)) score += 1;
      if (/\s-w(indowstyle)?\s+hidden/i.test(e.cmd)) score += 1;
      if (e.hosts === 1) score += 1;
      return score >= 3 ? "tekshirish" : score >= 1 ? "kuzatish" : "oddiy";
    }

    console.log(priority({ cmd: "powershell.exe -NoProfile -WindowStyle Hidden -EncodedCommand RwBlAHQALQBEAGEAdABlAA==", parent: "WINWORD.EXE", hosts: 1 }));
  solutionNotes: |
    - `\s-(...)\s` bayroqni to'liq so'z sifatida ushlaydi, shuning uchun `-ExecutionPolicy` mos kelmaydi.
    - Ota belgisi eng og'ir: argumentlar ko'p hollarda qonuniy, hujjat dasturidan PowerShell esa kam.
    - Ballar o'quv qiymatlari; real qoidada og'irliklar o'z muhitidagi false positive bilan sozlanadi.
    - Noyoblik yakka o'zi faqat "kuzatish" beradi.
  checklist:
    - "uzunlik bilan hukm qilinmaydi"
    - "ota va child birikmasi hisobga olinadi"
    - "-ExecutionPolicy noto'g'ri ushlanmaydi"
    - "uch daraja to'g'ri chegaralar bilan"
---

## Muammo

Antivirus jim, fayl zararli deb topilmadi, qoidalar "noma'lum dastur" ni qidiryapti. Hodisada esa faqat tizimning o'z vositalari ishlagan: PowerShell, ba'zi Windows yordamchi binarlari. Ularning hammasi Microsoft imzosida, hammasi administratorlarda kundalik ishlatiladi. Qaysi satr oddiy ish, qaysisi hodisa?

Tahlilchi ikki xato qilishi mumkin. Birinchisi: "PowerShell ishlagan, bu hujum" deb, o'zining inventar skriptini hodisaga aylantirish. Ikkinchisi: "imzolangan dastur, muammo yo'q" deb, hujjatdan ochilgan yashirin buyruqni o'tkazib yuborish. Ikkalasini ham satrni **kontekstda** o'qish kamaytiradi.

## Asosiy g'oya

### Living off the land

**Living off the land** (LOTL): begona fayl olib kirish o'rniga tizimda allaqachon bor vositalardan foydalanish. ATT&CK'da buning bir turi T1218, System Binary Proxy Execution: imzolangan yoki boshqacha ishonchli binar orqali kontent yoki buyruqni bajarish (masalan `mshta`, `regsvr32`, `rundll32` sub-technique'lari). Sabab tushunarli: imzoga tayanadigan himoya bunday binarni ishonchli deb biladi.

Interpretatorlar alohida: T1059.001 PowerShell. PowerShell kuchli boshqaruv vositasi, shuning uchun administrator ham, hujumchi ham undan foydalanadi. Ochiq LOLBAS loyihasi suiiste'mol qilinishi mumkin bo'lgan tizim vositalarini kataloglaydi; himoyachi uni "qaysi binarlarni kuzatishim kerak" ro'yxati sifatida o'qiydi.

### To'rt savol

Satrni o'zi bilan baholamang, to'rt narsani birga ko'ring:

1. **Kim ishga tushirdi?** Ota process (53-dars). `explorer.exe` dan va `WINWORD.EXE` dan boshlangan bir xil satr turlicha o'qiladi.
2. **Argumentlar nima qiladi?** Kodlangan matn, yashirin oyna, profilsiz ishga tushirish, manzil (URL) bor argument, tiklash nusxalariga tegadigan amal.
3. **Qanchalik noyob?** Shu satr parkda qachondan beri va nechta hostda bor.
4. **Keyin nima bo'ldi?** Tarmoq ulanishi, yangi fayl, registry yozuvi.

```mermaid
flowchart LR
  A["Buyruq satri"] --> B["Ota process"]
  A --> C["Argument belgilari"]
  A --> D["Noyoblik"]
  B --> E{"Ustuvorlik"}
  C --> E
  D --> E
  E --> F["Keyingi faoliyat bilan tasdiqlash"]
```

## Chuqurroq: belgilar, noyoblik va script block log

### Argument belgilari

| Belgi | Nega qiziq | Qonuniy holat |
|---|---|---|
| Kodlangan buyruq | Matn ko'rinmaydi (T1027.010) | Murakkab qo'shtirnoqli boshqaruv skriptlari |
| Yashirin oyna | Foydalanuvchi hech narsa ko'rmaydi | Rejalashtirilgan avtomatika |
| Profilsiz ishga tushirish | Foydalanuvchi sozlamalari o'tkazib yuboriladi | Juda keng tarqalgan |
| Satrda masofadagi manzil | Tizim vositasi tashqaridan kontent oladi | Yangilash va o'rnatish skriptlari |
| Tiklash nusxalariga ta'sir | Ransomware tayyorgarligi (T1490) | Zaxira tizimining rasmiy ishlari |

`-EncodedCommand` argumenti base64, uning ichida UTF-16LE matn. Microsoft hujjati uni murakkab qo'shtirnoq va qavslar talab qiladigan buyruqlar uchun mo'ljallaydi. Tahlilchi uni **faqat matn sifatida** ochadi: hech qachon bajarmaydi va ishonchsiz matnni terminalga qo'ymaydi. PowerShell parametr nomlari katta-kichik harfni farqlamaydi va qisqartirib yozilishi mumkin, shuning uchun to'liq so'zni qidiradigan qoida shakllarni o'tkazib yuboradi.

### Uzunlik va entropiya

Satr uzunligi va entropiyasi (belgilar xilma-xilligi, bit/belgi) qo'shimcha signal. Kodlangan yoki chalkashtirilgan matn odatda ularni oshiradi. Lekin GUID, uzun fayl yo'li va o'rnatgich argumentlari ham oshiradi. Shuning uchun ular yakka qoida emas, navbatni tartiblash omili.

### Noyoblik va normallashtirish

Satrlarni to'g'ridan-to'g'ri sanasangiz, foydalanuvchi nomi, IP va sonlar har birini "noyob" qiladi. Avval normallashtirish kerak: foydalanuvchi papkasi, IP, GUID, uzun hex va sonlar o'rniga belgi qo'yiladi. Juda qo'pol normallashtirish esa farqlarni yo'qotadi: ikki turli manzilli yuklab olish bitta ko'rinishga keladi. Natijada eng xom satrni ham saqlang.

### Script block logging

PowerShell satrda ko'rinmaydigan matnni ham bajaradi: skript fayli, kodlangan argument ichidagi matn, dinamik tuzilgan kod. **Script block logging** yoqilganda PowerShell bajarayotgan har skript blokining mazmunini yozadi: EventID 4104, Windows PowerShell 5.1 uchun `Microsoft-Windows-PowerShell/Operational` kanali (PowerShell 7 da `PowerShellCore/Operational`). Bu buyruq satridan ancha foydali dalil.

Narxi bor. Skriptdagi parol yoki token ham logga tushishi mumkin, shuning uchun Microsoft diagnostikadan boshqa maqsadda Protected Event Logging (yozuvni shifrlash) bilan birga yoqishni tavsiya qiladi. Katta blok bir nechta hodisaga bo'linadi va ularni bo'lak raqami bo'yicha yig'ish kerak. Laboratoriya modeli bu yozuvni `ScriptBlockId`, `MessageNumber` va `MessageTotal` maydonlari bilan beradi; real hodisa matnida ularning ko'rinishini o'z muhitingizda tekshiring.

4688 orqali satr olsangiz, "Include command line in process creation events" siyosati yoqilganini tekshiring (53-dars); standart holatda o'chiq. Sysmon 1 satrni o'zi yozadi.

### Linux tomonida

Xuddi shu yondashuv Linux'da ham ishlaydi. `curl`, `bash`, `python`, `tar` kabi vositalar deploy skriptlarida har kuni ishlatiladi, shuning uchun belgi yana kontekstda: web server yoki baza process'idan chiqqan qobiq, `/tmp` yoki `/dev/shm` dan ishga tushgan dastur, kutilmagan akkaunt. Manba sifatida `auditd` `execve` yozuvlari argumentlarni alohida elementlar ko'rinishida beradi. Shell tarixi fayli esa dalil sifatida zaif: u foydalanuvchi tomonidan o'zgartiriladi, skript va xizmat buyruqlarini yozmaydi, vaqtni har doim ham saqlamaydi.

```bash
sudo ausearch -k exec -i --start today
journalctl -u avtopark-api --since "1 hour ago"
```

Kalit nomi (`exec`) sizning audit qoidangizda qanday berilganiga bog'liq.

### Chalkashtirishga chidamli tekshiruv

ATT&CK T1027 kodlash, siqish va buyruqni chalkashtirishni (T1027.010) himoyani qiyinlashtirish usuli deb tasvirlaydi. Himoyachi uchun xulosa: bitta aniq satrga bog'langan qoida mo'rt. Uchta chora birga ishlaydi. Birinchisi, taqqoslashdan oldin satrni bir xil ko'rinishga keltirish (registr, ortiqcha bo'shliq, o'zgaruvchan qismlar). Ikkinchisi, matndan tashqari xulqqa ham qoida yozish: ofis dasturidan interpretator, interpretatordan darhol tarmoq ulanishi. Uchinchisi, bajarilgan matnni interpretatorning o'zidan olish (script block log). Chalkashtirilgan, g'ayritabiiy uzun va belgilarga to'la satrning o'zi ham signal: administrator odatda bunday yozmaydi, lekin buni o'z parkingizdagi ma'lumot bilan tasdiqlang.

### False positive va istisno

Buyruq qoidalari shovqinli bo'ladi, shuning uchun istisno muqarrar. Yaxshi istisno tor: aniq ota, aniq skript yo'li (yozish huquqi cheklangan), aniq akkaunt va hostlar guruhi, egasi va ko'rib chiqish sanasi bilan. Yomon istisno "`-NoProfile` bor satrlarni o'tkazib yubor" yoki "`C:\it\` ichidagi hamma narsa": birinchisi butun belgini o'chiradi, ikkinchisi papkaga yoza oladigan har kimga yo'lak ochadi. Istisno qo'shilgandan keyin qoidani avval topilgan haqiqiy holatlarda qayta sinang.

Alert yopilayotganda yoziladigan qisqa namuna (o'quv misoli):

```text
Satr: powershell.exe -NoProfile -WindowStyle Hidden -EncodedCommand (matn olib tashlangan)
Ota: WINWORD.EXE, host ws-117, akkaunt s.toirova
Noyoblik: parkda 1 marta, 1 host
Ochilgan matn: mavjud emas; 4104 yozuvi qidirildi, topilmadi
Qaror: eskalatsiya, host va pochta tekshiruvi
```

### Bir xil vosita, uch xil o'qish

Vosita bir xil bo'lganda xulosani kontekst o'zgartiradi:

| Kontekst | Ko'rilgan narsa | O'qish |
|---|---|---|
| `it.admin` sessiyasi, tiketda yozilgan ish, bir nechta server | PowerShell inventar skripti | Kutilgan ish, tiket bilan bog'lab yopiladi |
| Rejalashtiruvchi ostida, yangi skript, birinchi marta | PowerShell skript fayli | Egasi aniqlanguncha ochiq: vazifa va fayl tekshiriladi (55-dars) |
| Hujjat ochilgandan soniyalar keyin, foydalanuvchi stansiyasi | Kodlangan, yashirin PowerShell | Ustuvor eskalatsiya: zanjir, tarmoq va yozuvlar tekshiriladi |

Birinchi holatda ham "admin ekan" degan gapning o'zi yetmaydi: akkaunt o'g'irlangan bo'lishi mumkin. Manba host, vaqt va tiket mosligi tekshiriladi.

### Satr logining chegarasi

Satr process yaratilgan paytdagi argumentlarni ko'rsatadi, keyingi harakatni emas. Interpretator ochilgach unga kiritilgan buyruqlar satrda ko'rinmaydi. Skriptga fayl yoki standart kirish orqali berilgan matn ham shunday. Argumentdagi nisbiy yo'l qaysi papkaga tegishli ekani ish papkasisiz aniq emas. Shuning uchun "satrda hech narsa yo'q" degani faqat shuni anglatadi: bu manbada ko'rinmadi. Keyingi manbani nomlang: script block log, fayl hodisalari, tarmoq ulanishlari, auditd yozuvlari.

## Misol: satrlarni o'qish

> **Ta'lim maqsadida.** Phishingdan keyingi PowerShell izi bu yerda faqat zararsiz sintetik satrlar sifatida berilgan. Ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasiga tushishi mumkin (kurs talqini); buyruq satrlarida shaxsga doir ma'lumot bo'ladi, ularni vakolat va zarur hajmda yig'ing (O'RQ-547, 10-modda, kurs talqini). Batafsil: 2-dars.

`soc.host.cmdline` bir satr uchun uzunlik, entropiya va mos belgilarni beradi. Belgilar ro'yxati kursning o'quv to'plami, to'liq emas.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["phishing-endpoint"] });
const fromLog = day.of("sysmon").find((e) => day.malicious(e) && e.data.EventID === 1 && String(e.data.Image).endsWith("powershell.exe"))!;
const lines = [
  "powershell.exe Get-Service",
  "powershell.exe -File C:\\it\\inventory.ps1",
  String(fromLog.data.CommandLine),
];
for (const cmd of lines) {
  const r = soc.host.cmdline(cmd);
  console.log(`ball ${r.score}, uzunlik ${r.length}, entropiya ${r.entropy}: ${r.hits.map((h) => h.id).join(", ") || "-"}`);
  console.log("  " + cmd);
}
console.log("Ota:", String(fromLog.data.ParentImage).split("\\").pop());
```

```text
ball 0, uzunlik 26, entropiya 3.791: -
  powershell.exe Get-Service
ball 0, uzunlik 40, entropiya 4.246: -
  powershell.exe -File C:\it\inventory.ps1
ball 3, uzunlik 87, entropiya 4.588: encoded-command, hidden-window, no-profile
  powershell.exe -NoProfile -WindowStyle Hidden -EncodedCommand [namuna: olib tashlangan]
Ota: WINWORD.EXE
```

Admin skriptlari nol ball, phishingdan keyingi satr uchta belgi oladi: kodlangan buyruq, yashirin oyna va profilsiz. Kodlangan qism laboratoriyada ataylab olib tashlangan. Eng muhim ma'lumot oxirgi qatorda: otasi `WINWORD.EXE`.

### Noyoblik

Endi bir kunlik barcha satrlarni normallashtirib sanaymiz.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["phishing-endpoint"] });
const rows = soc.host.rarity(day.events);
console.log(`noyob ko'rinishlar: ${rows.length}`);
const show = (list: typeof rows) => list.forEach((r) => console.log(`${String(r.count).padStart(3)} marta ${String(r.hosts).padStart(2)} host  ${r.sample.slice(0, 70)}`));
console.log("Eng noyob:");
show(rows.slice(0, 4));
console.log("Eng ko'p tarqalgan:");
show(rows.slice(-3));
```

```text
noyob ko'rinishlar: 13
Eng noyob:
  1 marta  1 host  "WINWORD.EXE" /n "C:\Users\s.toirova\Downloads\varaqa.docm"
  1 marta  1 host  powershell.exe -NoProfile -WindowStyle Hidden -EncodedCommand [namuna:
  4 marta  2 host  systemctl restart avtopark-api
  3 marta  3 host  powershell.exe Get-EventLog -LogName System -Newest 50
Eng ko'p tarqalgan:
 35 marta 23 host  "OUTLOOK.EXE"
 47 marta 25 host  "C:\Program Files\Avtopark\Dispatch\dispatch.exe" --profile default
 30 marta 30 host  svchost.exe -k netsvcs -p
```

Yuqoridagi qatorlarda hujumga tegishli ikkita satr ham, qonuniy narsa ham bor: `systemctl restart avtopark-api` ikki hostda to'rt marta, u deploy ishi. Eng keng tarqalganlar (`svchost.exe`, `OUTLOOK.EXE`, dispetcherlik dasturi) tahlil navbatida oxirida turadi. Bir kunlik ma'lumot juda qisqa baseline: real tizimda haftalar yoki oylar kerak, aks holda oylik skript birinchi ishga tushganida noyob chiqadi.

### Kodlangan argument va skript bloki

Faqat matnni ochish va 4104 bo'laklarini yig'ish. `sampleProcesses` dagi namuna zararsiz: u `Get-Date` ni kodlagan.

```soc run
const events = soc.host.sampleProcesses();
const ps = soc.host.procs(events).find((p) => p.image.endsWith("powershell.exe"))!;
console.log("ochilgan matn:", soc.host.decodeEncoded(ps.cmd));
for (const b of soc.host.scriptBlocks(events)) console.log(`blok ${b.id}: ${b.got}/${b.total} bo'lak, to'liq=${b.complete}, matn: ${b.text}`);
const half = soc.host.scriptBlocks(events.filter((e) => e.data.MessageNumber !== 2));
console.log(`ikkinchi bo'lak yo'q: to'liq=${half[0].complete}, matn: ${half[0].text}`);
```

```text
ochilgan matn: Get-Date
blok sb-1: 2/2 bo'lak, to'liq=true, matn: # o'quv namunasi: Get-Date
ikkinchi bo'lak yo'q: to'liq=false, matn: # o'quv namunasi:
```

To'liq yig'ilganda matn ko'rinadi. Bir bo'lak yetishmasa, `complete=false` chiqadi: bu natijani "skript shu" deb yozib bo'lmaydigan holat.

### Mashq: buyruqqa ustuvorlik berish

```soc run
type E = { cmd: string; parent: string; hosts: number };

function priority(e: E): string {
  // TODO: uzunlik emas, ota, argument belgilari va noyoblik
  return e.cmd.length > 100 ? "tekshirish" : "oddiy";
}

console.log(priority({ cmd: "powershell.exe -NoProfile -WindowStyle Hidden -EncodedCommand RwBlAHQALQBEAGEAdABlAA==", parent: "WINWORD.EXE", hosts: 1 }));
```

```soc test
const enc = "powershell.exe -NoProfile -WindowStyle Hidden -EncodedCommand RwBlAHQALQBEAGEAdABlAA==";
const ev = (cmd: string, parent = "explorer.exe", hosts = 6) => ({ cmd, parent, hosts });
check("hujjatdan kodlangan yashirin PowerShell tekshiriladi", () => priority(ev(enc, "WINWORD.EXE", 1)) === "tekshirish");
check("uzun, lekin oddiy satr", () => priority(ev("\"C:\\Program Files\\Avtopark\\Dispatch\\dispatch.exe\" --profile default --config C:\\ProgramData\\Avtopark\\Dispatch\\sozlama-fayli-juda-uzun-nom.json")) === "oddiy");
check("ExecutionPolicy kodlangan buyruq emas", () => priority(ev("powershell.exe -ExecutionPolicy Bypass -File C:\\it\\inventory.ps1")) === "oddiy");
check("noyobning o'zi kuzatish", () => priority(ev("powershell.exe Get-Service", "explorer.exe", 1)) === "kuzatish");
check("qisqa shakllar va katta harf", () => priority(ev("POWERSHELL.EXE -w Hidden -enc RwBlAHQALQBEAGEAdABlAA==", "excel.exe", 6)) === "tekshirish");
check("ofisdan PowerShell, belgisiz va ko'p hostda: kuzatish", () => priority(ev("powershell.exe Get-Date", "outlook.exe", 4)) === "kuzatish");
```

## Qachon qo'llamaslik kerak

**Belgi ro'yxatini to'liq himoya deb bilmang.** Argument yozilishining variantlari ko'p, vosita nomi o'zgarishi mumkin, satr umuman ko'rsatmaydigan yo'llar bor. Ota bog'lanishi, script block log, tarmoq va fayl hodisalari bu bo'shliqni yopadi.

**PowerShell'ni hamma joyda to'liq bloklash chorasi sifatida qarab qo'ymang.** Ko'p boshqaruv ishlari unga tayanadi. Kim va nima uchun ishlatishini inventarlang, keyin cheklang (58-dars).

**Kodlangan matnni avtomatik "ochib tashlab" tashqi xizmatga yubormang.** Ichida ichki manzil yoki hisob ma'lumoti bo'lishi mumkin. Ochishni ichki, izolyatsiyalangan vositada qiling.

**Entropiyaga qat'iy chegara qo'ymang.** Bitta son barcha satr uchun mos emas; o'z ma'lumotingizda false positive o'lchang.

**Loglarni hamma ko'radigan qilmang.** Buyruq satri va skript matnida maxfiy narsa bo'lishi mumkin. Kirishni cheklang, sirlarni argumentdan emas, boshqa kanaldan uzating.

## Amalda nima qilish kerak

Avval ko'rish, keyin qoida. Satrlar kelmayotgan hostda eng yaxshi aniqlash qoidasi ham jim turadi, shuning uchun yig'ilishni hostlar kesimida o'lchang (52-darsdagi qamrov hisobi kabi), so'ng quyidagilarni bajaring.

- Process yaratilishi (Sysmon 1 yoki 4688 satr bilan) va script block logging yig'ilishini sinov satri bilan tasdiqlang.
- Protected Event Logging va loglarga kirish huquqini birga rejalang.
- Ofis va pochta dasturlaridan interpretator ishga tushishiga alohida qoida yozing.
- Tizim vositalarining qonuniy ishlatilishini inventarlang: qaysi host, qaysi akkaunt, qaysi argument.
- Normallashtirilgan noyoblik hisobotini haftalik ko'rib chiqing, baseline'ni kamida bir necha hafta yig'ing.
- Alert izohiga satrning o'zini (maxfiy qismi yashirilgan holda), ochilgan matnni va ota zanjirini yozing.

## Xulosa

- Tizim vositasi suiiste'molida nom va imzo yetmaydi; ota, argument, noyoblik va keyingi faoliyat kerak.
- Kodlangan argument faqat matn sifatida ochiladi, hech qachon bajarilmaydi.
- Uzunlik va entropiya navbat tartibiga yordam beradi, hukm bermaydi.
- Script block logging (4104) argumentda ko'rinmaydigan matnni beradi; maxfiy ma'lumot xavfi bilan birga yuritiladi.
- Modelda phishingdan keyingi satr uch belgi va `WINWORD.EXE` ota bilan ajraldi. Keyingi darsda fayl butunligini hash va imzo bilan tekshiramiz.
