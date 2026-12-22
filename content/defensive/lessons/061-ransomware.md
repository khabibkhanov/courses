---
n: 61
slug: ransomware
title: "Ransomware: tayyorgarlik, erta signallar va to'xtatish"
summary: "Ransomware hodisasining himoyachi ko'radigan izlari: tiklash nusxalarini o'chirish, ommaviy fayl yozish, noma'lum kengaytma, canary fayllar va eslatma. Bitta signal nega yolg'on ogohlantirish beradi, javob vaqti nechta faylni qutqaradi, izolyatsiya va dalil saqlash tartibi, zaxira nusxa va tiklash. Laboratoriyada zaxira dasturi ham alarm berishini ko'rib, qaror funksiyasini yozasiz."
duration: 55
sources:
  - id: cisa-stopransomware
    note: "#StopRansomware Guide (2023-yil sentabr tahriri): offline shifrlangan zaxira va uni sinash, ta'sirlangan tizimlarni ajratish, quvvatni o'chirish chorasi va dalil yo'qolishi, out-of-band aloqa, image va xotira nusxasi"
  - id: attack-t1486
    note: "Data Encrypted for Impact: ommaviy shifrlash bilan mavjudlikni buzish"
  - id: attack-t1490
    note: "Inhibit System Recovery: tiklash imkoniyatlarini o'chirish yoki buzish, tizim vositalari orqali"
  - id: nist-ir-8374
    note: "Ransomware uchun CSF profili; 8374 nashri bekor qilingan, joriy tahriri IR 8374 Rev. 1 (2026-yil iyun, CSF 2.0): zaxira va tiklash, o'zgarmas saqlash, aloqa ro'yxati"
quiz:
  - q: "`backup.exe` bir daqiqada 80 ta yuqori entropiyali fayl yozdi va detektor alarm berdi. To'g'ri munosabat?"
    options:
      - "Hostni darhol o'chirish: yuqori entropiyali ommaviy yozuv shifrlashni isbotlaydi"
      - "Detektorni o'chirish, chunki zaxira dasturi bor serverda u foydali signal bermaydi"
      - "Yo'l, imzo, jadval va nishonni tekshirib, faqat shu process uchun tor istisno yozish"
      - "Nomi `backup.exe` bo'lgan hamma dasturni ishonchli ro'yxatga kiritib, alarmni yopish"
    answer: 2
    explain: "Zaxira dasturi shifrlovchiga o'xshab ko'rinadi. Tor istisno shu shovqinni yumshatadi, canary va tiklash signallari esa qoladi. Keng istisno ko'r joy, alarmni o'chirish esa nazoratni yo'qotish."
  - q: "Canary faylga tegildi. Nega bu boshqa signallardan kuchliroq?"
    options:
      - "Unga oddiy ish jarayoni tegmasligi kerak, shuning uchun har tegilish kutilmagan"
      - "Canary'ga tegilsa, operatsion tizim processni o'zi to'xtatadi"
      - "Canary fayl shifrlanmaydi, shuning uchun undan boshqa fayllarning kaliti tiklanadi"
      - "Canary boshqa fayllarning zaxira nusxasini saqlaydi va tiklashni tezlashtirib beradi"
    answer: 0
    explain: "Canary signal beradi, himoya qilmaydi. Indeksator yoki zaxira tegishi mumkin bo'lgani uchun ular oldindan sinovda aniqlanadi."
  - q: "Tiklash nusxalarini o'chirish buyrug'i ko'rildi, shifrlash hali yo'q. Nima qilinadi?"
    options:
      - "Shifrlash dalili paydo bo'lguncha kutiladi, aks holda yolg'on ajratish xavfi katta"
      - "Erta signal: kim va qaysi process ekani tekshiriladi, ajratish qarori tayyorlanadi"
      - "Tizim vositasi ishlatilgani uchun administrator ishi deb yopiladi va yozib qo'yilmaydi"
      - "Hisobotga yozilib, keyingi ish kuni zaxira jamoasi bilan haftalik ko'rikda tekshiriladi"
    answer: 1
    explain: "T1490 tiklashni imkonsiz qilish uchun shifrlashdan oldin bajarilishi mumkin. Rejali zaxira ishimi, tekshirib, tez qaror qabul qilinadi."
  - q: "Hostni tarmoqdan ajratib bo'lmaydi va CISA tavsiyasiga ko'ra quvvatni o'chirish qoldi. Narxi nima?"
    options:
      - "Narxi yo'q: disk saqlanib qoladi, tergovga kerakli hamma narsa esa diskda turadi"
      - "Offline zaxira nusxalar ham shu server bilan birga o'chib, tiklab bo'lmay qoladi"
      - "Shifrlangan fayllar quvvat o'chishi bilan tiklab bo'lmas darajada buziladi"
      - "Uchuvchan xotiradagi tergov dalili yo'qoladi, shuning uchun bu faqat oxirgi chora"
    answer: 3
    explain: "Guide bu qadamni xotira dalillarini yo'qotishini eslatib, faqat boshqa yo'l bo'lmaganda tavsiya qiladi."
  - q: "Zaxira nusxa bor, lekin tiklash hech qachon sinalmagan. Asosiy xavf?"
    options:
      - "Zaxira ko'p joy egallab, ishlab chiqarish serverlarining diskini to'ldirib qo'yishi"
      - "Kerak paytda nusxa chala, buzuq yoki undan tiklab bo'lmaydigan bo'lib chiqishi"
      - "Sinalmagan zaxirani antivirus zararli deb hisoblab, avtomatik o'chirib yuborishi"
      - "Sinov qilinmagan zaxira fayllari hujumchiga ma'lumotni olib chiqish uchun yo'l ochishi"
    answer: 1
    explain: "CISA zaxirani muntazam sinashni tavsiya qiladi. Sinalmagan zaxira taxmin."
task:
  title: "Ransomware signaliga qaror"
  prompt: |
    `decide(signal, trusted)` funksiyasini yozing. `signal`: `soc.host.ransomware` natijasining bir elementi (`image`, `signals`, `alarmAt`). `trusted`: tasdiqlangan zaxira dasturlarining to'liq yo'llari (harf registri farqlanmaydi).

    Tartib:
    1. canary signali bor, yoki `recovery` bilan yana kamida bitta signal bor: `"ajratish"`;
    2. `image` `trusted` da bo'lsa va `extension`, `note`, `recovery` signallari yo'q bo'lsa: `"tekshirish"`;
    3. `alarmAt` bor bo'lsa: `"ajratish"`;
    4. faqat `recovery` bo'lsa: `"tekshirish"`;
    5. aks holda: `"kuzatish"`.

    Starter faqat alarm bor-yo'qligiga qaraydi.
  lang: ts
  starter: |
    type S = { image: string; signals: Record<string, number | undefined>; alarmAt: number | null };

    function decide(signal: S, trusted: string[]): string {
      // TODO: canary, tiklash buyrug'i va ishonchli zaxira dasturi
      return signal.alarmAt !== null ? "ajratish" : "kuzatish";
    }

    const trusted = ["C:\\Program Files\\Avtopark\\Backup\\backup.exe"];
    for (const s of soc.host.ransomware(soc.host.sampleFileActivity())) console.log(s.image, decide(s, trusted));
  solution: |
    type S = { image: string; signals: Record<string, number | undefined>; alarmAt: number | null };

    function decide(signal: S, trusted: string[]): string {
      const has = (k: string) => signal.signals[k] !== undefined;
      const count = Object.keys(signal.signals).length;
      if (has("canary") || (has("recovery") && count > 1)) return "ajratish";
      const known = trusted.some((p) => p.toLowerCase() === signal.image.toLowerCase());
      if (known && !has("extension") && !has("note") && !has("recovery")) return "tekshirish";
      if (signal.alarmAt !== null) return "ajratish";
      return has("recovery") ? "tekshirish" : "kuzatish";
    }

    const trusted = ["C:\\Program Files\\Avtopark\\Backup\\backup.exe"];
    for (const s of soc.host.ransomware(soc.host.sampleFileActivity())) console.log(s.image, decide(s, trusted));
  solutionNotes: |
    - Canary ishonch ro'yxatidan ustun: zaxira dasturi unga tegmasligi kerak.
    - Istisno faqat tezlik va entropiyani yumshatadi, noma'lum kengaytma va eslatmani emas.
    - Ishonch to'liq yo'l bo'yicha, fayl nomi bo'yicha emas: bir xil nomli fayl boshqa papkada turishi mumkin.
    - Yo'lning o'zi ham yetarli emas: real tizimda imzo va digest tekshiriladi.
    - `tekshirish` darhol odam ko'rishini anglatadi, kechiktirishni emas.
  checklist:
    - "canary hammasidan ustun"
    - "ishonchli zaxira dasturi faqat tezlik va entropiyada avtomatik ajratilmaydi"
    - "nomi bir xil, yo'li boshqa fayl ishonchli emas"
    - "faqat tiklash buyrug'i ham e'tibordan chetda qolmaydi"
---

## Muammo

Yakshanba tunda Avtopark MChJ fayl serverida hujjatlar birin-ketin ochilmay qoladi. Dushanba ertalab dispetcherlar yo'l varaqalarini topa olmaydi, papkalarda esa to'lov talab qilingan matn fayli turadi. O'sha tunda EDR bir necha alert bergan edi, lekin ular "zaxira dasturi ham shunday yozadi" deb yopilgan.

Ransomware hodisasida vaqt fayllar soni bilan o'lchanadi. Savol "buni qanday tahlil qilamiz" emas, "hozir nimani to'xtatamiz va nimani yo'qotmaymiz". Javob oldindan tayyorlanmagan bo'lsa, tunda o'ylab topiladi.

## Asosiy g'oya

### Nima sodir bo'ladi

MITRE ATT&CK'da T1486 (Data Encrypted for Impact): hujumchi mavjudlikni buzish uchun ma'lumotni shifrlaydi, odatda to'lov talab qilib. Ko'pincha shifrlash oxirgi bosqich: undan oldin kirish, imtiyoz olish, hostlar bo'ylab yurish (lateral movement), ba'zan ma'lumotni olib chiqish bo'ladi. CISA guide hujumchilar oshkor qilish bilan ham tahdid qilishi mumkinligini yozadi, demak fayllarni tiklash hodisani tugatmaydi.

Shifrlashdan oldin yana bir qadam bor: T1490 (Inhibit System Recovery), ya'ni tizimning o'z tiklash imkoniyatlarini o'chirish yoki buzish. ATT&CK buning uchun tizimning o'z vositalari (masalan `vssadmin`, `wbadmin`, `bcdedit`) ishlatilganini qayd etadi. Himoyachi uchun bu erta va kuchli signal: kundalik ishda kamdan-kam bo'ladi.

```mermaid
flowchart LR
  A["Boshlang'ich kirish"] --> B["Imtiyoz va yurish"]
  B --> C["Ma'lumot olib chiqish (ba'zan)"]
  C --> D["Tiklashni o'chirish: erta signal"]
  D --> E["Ommaviy shifrlash: kech signal"]
  E --> F["Eslatma va talab"]
```

Shifrlash boshlanganda aniqlash yaxshi, lekin kech. Ideal holat undan oldingi bosqichlarda ushlash (lateral movement 50-darsda, login hujumlari 62-darsda). Bu dars oxirgi ikki bosqichni ko'radi: u yerda ham tezlik zararni kamaytiradi.

### Tayyorgarlik

CISA va NIST tavsiyalarining o'zagi oddiy:

- muhim ma'lumotning **offline, shifrlangan zaxira nusxalari** va ularni muntazam tiklab sinash (CISA);
- nusxalarni **o'zgarmas (immutable)** ko'rinishda saqlash va asosiy tarmoqdan ajratish (IR 8374 Rev. 1);
- hodisa uchun aloqa ro'yxati: ichki jamoa, huquqiy maslahat, huquq-tartibot, incident response (IR 8374);
- imtiyozni cheklash, ko'p faktorli autentifikatsiya, patching (59-dars, 104-dars);
- kim nimani ajratishga vakolatli ekanini oldindan yozish.

NIST IR 8374 ning birinchi nashri bekor qilingan; joriy tahrir Rev. 1 bo'lib, CSF 2.0 ga moslangan. Eski nusxa bo'yicha yozilgan tekshiruv ro'yxatini yangilang.

## Chuqurroq: signallar, ularning xatosi va to'xtatish

### Signallar

| Signal | Nima ko'rinadi | Yolg'on manba |
|---|---|---|
| Tiklashni o'chirish | Process buyrug'i (Sysmon 1) | Zaxira tizimining rejali ishi |
| Tezlik | Bir process daqiqasiga juda ko'p fayl yozadi | Zaxira, arxivlash, indekslash, o'rnatgich |
| Noma'lum kengaytma | Ko'p yangi fayl g'alati kengaytma bilan | Yangi dastur formati |
| Yuqori entropiya | Yozilgan mazmun tasodifiyga o'xshaydi | Siqilgan arxiv, media |
| Canary | Tegilmasligi kerak bo'lgan faylga amal | Indeksator, zaxira, antivirus skaneri |
| Eslatma | `readme` kabi nomli yangi fayllar ko'p papkada | Qonuniy hujjat |

Hech biri yakka o'zi hukm emas. Laboratoriya detektori ikki xil turli signal yoki canary tegishida alarm beradi. Bu kursning model qoidasi; chegaralar (daqiqada 50 fayl, 20 ta g'alati kengaytma, entropiya 7.5) o'quv qiymatlari, standart emas. Entropiya Sysmon hodisasida yo'q: model uni EDR boyitishi sifatida qo'shadi, real tizimda bunday maydon bo'lmasligi mumkin.

**Canary fayl** (deception, 40-dars) hujumchi yoki dastur ko'rmasdan tegadigan joyga qo'yilgan soxta hujjat. Nomi ro'yxat boshida turadigan qilib tanlanadi, lekin qoida faylning o'ziga bog'lanadi. Canary o'zi hech narsani himoya qilmaydi, faqat erta xabar beradi.

### Ko'r nuqtalar va ularni yopish

| Ko'r nuqta | Nima qo'shiladi |
|---|---|
| Tezlik chegarasidan past yozish | Canary, noma'lum kengaytma va soatlik yig'indi bo'yicha qo'shimcha qoida |
| Fayl ustidan o'z nomi bilan yozish | Entropiya yoki mazmun tekshiruvi, canary mazmunining hash'i (57-dars) |
| Ulashilgan papkaga boshqa mashinadan yozish | Fayl serverida manba akkaunt va host bo'yicha audit, tarmoq telemetriyasi |
| Agentsiz server yoki qurilma | Qamrov hisoboti (52-dars) va saqlash tizimining o'z jurnallari |
| Cloud saqlash | Provayder audit logida ommaviy o'zgarish va o'chirish (69-dars) |

Har ko'r nuqta uchun savol bitta: bu holatda hodisadan **qaysi boshqa manba** xabar beradi? Javob yo'q joy rejaga kiradi.

### Birinchi soatda nima yig'iladi

Ajratish bilan parallel ravishda (boshqa odam) quyidagilar yoziladi: birinchi signal vaqti va manbasi; ta'sirlangan hostlar va ulashilgan papkalar ro'yxati; shubhali process yo'li, digesti va ota zanjiri (53 va 60-darslar); oxirgi muvaffaqiyatli zaxira vaqti va u ajratilganmi; qaysi akkauntlar ishlatilgan; tashqariga katta hajmli uzatish izi. Ro'yxat oldindan shablon bo'lsa, tunda hech narsa unutilmaydi.

Ta'sir doirasini faqat alert bergan hostdan hisoblamang. Xuddi shu digest, kengaytma yoki eslatma nomini hamma hostda qidiring va **tekshirilgan hostlar soni**ni ham yozing: tekshirilmagan host "toza" emas.

### To'xtatish tartibi

CISA guide'idagi javob ro'yxati shunday mantiqqa ega: avval ta'sirlangan tizimlarni aniqlang va darhol **ajrating**; bir nechta segment bo'lsa, switch darajasida tarmoqni uzish mumkin. Tarmoqdan ajratishning iloji bo'lmasagina quvvatni o'chiring, chunki xotiradagi dalil yo'qoladi. Ajratishni muvofiqlashtirib va **out-of-band** (telefon kabi alohida) aloqa bilan qiling: hujumchi pochta va chatni o'qiyotgan bo'lsa, ajratilayotganini sezib tezlashishi mumkin. Boshqa dastlabki chora imkonsiz bo'lsa ham, ta'sirlangan qurilmalar namunasidan image va xotira nusxasi oling.

Tiklashda shoshqaloqlik ikkinchi hodisaga olib keladi: guide toza tizimlarni qayta zararlamaslik va zaxiradan tiklashdan oldin yuklovchi (dropper) va boshqa qoldiqlarni aniqlashni eslatadi. Ildiz sabab yopilmagan zaxira tiklash xuddi shu hujumga qayta eshik ochadi (87-dars).

To'lov haqidagi qaror texnik tahlilchiga tegishli emas: huquqiy, moliyaviy va rahbariyat masalasi (90-dars). Tahlilchi faktlarni beradi: nima shifrlangan, zaxira holati, ma'lumot chiqqani haqida dalil bor yoki yo'q. To'lov tiklanishni ham, oshkor qilinmaslikni ham kafolatlamaydi.

## Misol: signallarni o'lchash

> **Ta'lim maqsadida.** Ommaviy shifrlash va tiklashni o'chirish izi bu yerda faqat sintetik hodisalar sifatida berilgan. Axborotni ruxsatsiz shifrlash yoki o'chirish Jinoyat kodeksining 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish), zararli dasturni ishlatish esa 278-6-moddasi (Zarar keltiruvchi dasturlar) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

`soc.host.sampleFileActivity` fayl serverida uch xil faoliyat beradi: zaxira dasturi, ofis dasturi va shubhali process.

```soc run
const sig = soc.host.ransomware(soc.host.sampleFileActivity());
for (const s of sig) {
  const t0 = soc.time.parse("2026-03-03T20:00:00Z");
  const marks = Object.entries(s.signals).map(([k, t]) => `${k}+${Math.round((t as number) - t0)}s`).join(" ");
  console.log(`${s.image.split("\\").pop()}: fayl ${s.files}, cho'qqi ${s.peak}/min, ${marks}, alarm=${s.alarmAt === null ? "yo'q" : "+" + Math.round(s.alarmAt - t0) + "s"}`);
}
```

```text
upd.exe: fayl 120, cho'qqi 120/min, canary+300s extension+308s entropy+308s rate+320s, alarm=+300s
backup.exe: fayl 80, cho'qqi 80/min, entropy+10s rate+25s, alarm=+25s
```

`backup.exe` alarm beradi va bu ataylab: u zararsiz zaxira dasturi, lekin ko'p, siqilgan (yuqori entropiyali) fayl yozadi. Ikki signal yetdi. `upd.exe` esa birinchi amalida canary'ga tegdi va darhol alarm oldi, tezlik signali 20 soniya kech keldi. Ofis dasturi ro'yxatda yo'q.

Demak detektor bilan yashash uchun istisno kerak, ammo tor istisno. Ikki sozlamaning ta'sirini ko'ramiz:

```soc run
const act = soc.host.sampleFileActivity();
const noCanary = soc.host.ransomware(act, { canaries: [] });
const strict = soc.host.ransomware(act, { threshold: 200 });
for (const [name, list] of [["canary'siz", noCanary], ["threshold 200", strict]] as const)
  console.log(name, "->", list.map((s) => `${s.image.split("\\").pop()}: ${Object.keys(s.signals).join("+")}${s.alarmAt === null ? " (alarm yo'q)" : ""}`).join("; "));
```

```text
canary'siz -> upd.exe: extension+entropy+rate; backup.exe: entropy+rate
threshold 200 -> upd.exe: canary+extension+entropy; backup.exe: entropy (alarm yo'q)
```

Tezlik chegarasini 200 ga ko'tarish `backup.exe` shovqinini yo'qotadi, lekin shu bilan har qanday sekinroq hodisani ham tezlik signalisiz qoldiradi. Canary'siz ham uch signal qoladi, ammo alarm kechroq keladi. Chegarani emas, aniq processni istisno qilish va canary'ni saqlash afzal.

### Javob vaqtining narxi

Endi to'liq hodisa: `lateral-ransomware` ssenariysi.

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["lateral-ransomware"] });
const [s] = soc.host.ransomware(day.events);
console.log(`${s.host} ${s.image}: fayl ${s.files}, cho'qqi ${s.peak}/min`);
for (const [k, t] of Object.entries(s.signals).sort((a, b) => (a[1] as number) - (b[1] as number))) console.log(`  ${soc.time.local(t as number)} ${k}`);
console.log("birinchi alarm:", soc.time.local(s.alarmAt!));
const rows = [10, 60, 300].map((respond) => ({ respond, ...soc.host.impact(day.events, { host: s.host, image: s.image, alarmAt: s.alarmAt!, respond }) }));
soc.table(rows, ["respond", "written", "total", "saved", "share"]);
```

```text
fs01 C:\Windows\Temp\whsvc.exe: fayl 301, cho'qqi 300/min
  2026-03-10 01:15:00 recovery
  2026-03-10 01:15:23 extension
  2026-03-10 01:15:29 rate
  2026-03-10 01:16:25 note
birinchi alarm: 2026-03-10 01:15:23
 respond | written | total | saved | share
---------+---------+-------+-------+-------
 10      | 70      | 301   | 231   | 0.233
 60      | 300     | 301   | 1     | 0.997
 300     | 301     | 301   | 0     | 1
```

Bu `whsvc.exe` 58-darsdagi `Temp` papkasidagi shubhali fayl nomi. Tiklash buyrug'i birinchi signal: alarm bo'lishidan 23 soniya oldin. Javob vaqti jadvali eng muhim xulosani beradi: 10 soniyada to'xtatilsa 231 fayl qoladi, 60 soniyada bitta. Odam o'qib, tasdiqlab, telefon qilguncha o'tadigan vaqtda avtomatik ajratish yoki processni to'xtatish kerak bo'ladi, lekin faqat ishonchli signalda (93-darsdagi avtomatlashtirish shartlari). Modelning cheklovi: bu yerda yozish tezligi o'zgarmas va bitta host; real hodisa bir necha hostda parallel va boshqa tezlikda kechadi.

### Mashq: ransomware signaliga qaror

```soc run
type S = { image: string; signals: Record<string, number | undefined>; alarmAt: number | null };

function decide(signal: S, trusted: string[]): string {
  // TODO: canary, tiklash buyrug'i va ishonchli zaxira dasturi
  return signal.alarmAt !== null ? "ajratish" : "kuzatish";
}

const trusted = ["C:\\Program Files\\Avtopark\\Backup\\backup.exe"];
for (const s of soc.host.ransomware(soc.host.sampleFileActivity())) console.log(s.image, decide(s, trusted));
```

```soc test
const tr = ["C:\\Program Files\\Avtopark\\Backup\\backup.exe"];
const sg = (image: string, keys: string[], alarmAt: number | null = keys.length > 1 || keys.includes("canary") ? 1 : null) => ({ image, signals: Object.fromEntries(keys.map((k) => [k, 1])), alarmAt });
check("laboratoriya: upd ajratiladi, backup tekshiriladi", () => soc.host.ransomware(soc.host.sampleFileActivity()).map((s) => decide(s, tr)).join() === "ajratish,tekshirish");
check("canary tekkan zaxira dasturi ham ajratiladi", () => decide(sg(tr[0], ["canary", "rate"]), tr) === "ajratish");
check("boshqa papkadagi backup.exe ishonchli emas", () => decide(sg("C:\\Windows\\Temp\\backup.exe", ["entropy", "rate"]), tr) === "ajratish");
check("ishonchli dasturda noma'lum kengaytma ajratiladi", () => decide(sg(tr[0], ["extension", "rate"]), tr) === "ajratish");
check("faqat tiklash buyrug'i tekshiriladi", () => decide(sg("C:\\x.exe", ["recovery"]), tr) === "tekshirish" && decide(sg("C:\\x.exe", ["rate"]), tr) === "kuzatish");
check("tiklash buyrug'i va tezlik ajratiladi", () => decide(sg(tr[0], ["recovery", "rate"]), tr) === "ajratish");
```

### Mashqdan keyin: reja sinovi

Signal va reja qog'ozda yaxshi ko'rinadi. Stol usti mashqida (tabletop) shu savollarni o'ynang: tungi soat 2 da canary alarm keldi, kim telefon qiladi? Fayl serverini ajratishga kim ruxsat beradi va u javob bermasa kim? Zaxira admin akkaunti ham shubhali bo'lsa, nusxaga qanday yetasiz? Pochta ishlamasa, qanday gaplashasiz? Javob topilmagan har savol topshiriqqa aylanadi.

### Nimani o'lchash kerak

Tayyorgarlik ham o'lchanadi, aks holda u reja nomli hujjat bo'lib qoladi. To'rt ko'rsatkich yetarli boshlanish: oxirgi muvaffaqiyatli tiklash sinovi qachon bo'lgani va qancha vaqt olgani; muhim serverlarning qancha qismida fayl hodisalari SIEM'ga yetib kelayotgani; canary yoki sinov signalidan odam ko'rguncha o'tgan vaqt; ajratish qarori qabul qilingandan bajarilguncha o'tgan vaqt. Uchinchi va to'rtinchi sonni yuqoridagi javob vaqti jadvali bilan birga o'qing: har daqiqa fayllarga aylanadi. Sinov signali zararsiz bo'lishi kerak, masalan canary faylni kelishilgan vaqtda qo'lda tahrirlash. Haqiqiy shifrlovchi yoki unga o'xshash dasturni ishlab chiqarishda ishga tushirmang.

Alert zanjirini ham tekshiring: canary tegishi qaysi kanalga keladi, tunda uni kim ko'radi, va o'sha kanal fayl serveri yoki domen ishlamay qolganda ham ishlaydimi. Monitoring hodisa nishoni bilan bitta infratuzilmada tursa, eng kerak paytda jim qoladi.

## Qachon qo'llamaslik kerak

**Tezlik signali bilan avtomatik ajratishni darhol yoqmang.** Zaxira, migratsiya yoki arxivlash paytida u butun fayl serverini uzib qo'yishi mumkin. Avval kuzatuv rejimida shovqinni o'lchang.

**Istisnoni nom yoki papka bo'yicha keng yozmang.** Hujumchi fayli ham `backup.exe` deb nomlanishi mumkin.

**Canary'ni yagona himoya deb bilmang.** U tegilmagan papkada jim turadi, va barcha shifrlovchi tartibi bir xil emas.

**Shifrlangan hostni shoshib qayta o'rnatmang.** Dalil va ildiz sabab yo'qoladi; tiklashdan oldin image va loglar saqlanadi.

**Zaxiraga "bor" deb ishonmang.** Tiklash sinovisiz u taxmin (105-dars).

## Amalda nima qilish kerak

- Zaxiraning offline yoki o'zgarmas nusxasini, tiklash sinovi sanasini va tiklash vaqtini yozib boring.
- Tiklash nusxalarini o'chirishga oid amallarga alohida yuqori ustuvorlikli qoida; rejali ishlar aniq oyna va akkaunt bilan istisno qilinadi.
- Fayl serverlarida canary qo'ying, unga tegadigan qonuniy processlarni sinovda aniqlang.
- Ajratish vakolatini yozing: kim, qaysi signalda, qaysi hostlarni; qaytarish yo'li bilan.
- Out-of-band aloqa ro'yxati va qog'oz nusxasi.
- Hodisada yozing: vaqt chizig'i, birinchi signal, ajratilgan hostlar, zaxira holati, ma'lumot chiqishi haqida dalil.

## Xulosa

- Shifrlash kech bosqich; tiklashni o'chirish va undan oldingi signallar ko'proq vaqt beradi.
- Yakka signal yolg'on ogohlantirish beradi: modelda zaxira dasturi ham alarm oldi.
- Canary tez va aniq, lekin yakka himoya emas; istisno aniq process uchun.
- Modelda 10 soniyada javob 231 faylni saqladi, 60 soniyada bitta.
- Ajratish, dalil, out-of-band aloqa va sinalgan zaxira oldindan tayyorlanadi. Keyingi modulda identity, pochta va cloud himoyasiga o'tamiz.
