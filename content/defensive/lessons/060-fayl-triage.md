---
n: 60
slug: fayl-triage
title: "Shubhali fayl triage'i: hash, turi, strings, entropiya va ELF/PE sarlavhasi"
summary: "Shubhali faylni ishga tushirmasdan ko'rish tartibi: nusxani saqlash va hash olish, haqiqiy turini baytlardan aniqlash, satrlar, entropiya, PE va ELF sarlavhasidagi maydonlar, YARA va sandbox'ning o'rni. Tashqi xizmatga yuborish xavfi va xulosaning chegarasi. Laboratoriyada zararsiz sintetik namunalarni tahlil qilib, ustuvorlik funksiyasini yozasiz."
duration: 55
sources:
  - id: ms-pe-format
    note: "PE Format: e_lfanew (0x3c), PE imzosi, TimeDateStamp, section atributlari, DllCharacteristics, Certificate Table"
  - id: elf-spec
    note: "ELF: identifikatsiya baytlari, fayl turi va section jadvali"
  - id: nist-800-83
    note: "Shubhali faylni tahlil qilish: ishga tushirmasdan ko'rish va faol tahlilni ishlab chiqarishdan alohida tizimda bajarish"
  - id: yara-docs
    note: "YARA qoidasi satrlar va mantiqiy shart (condition) dan iborat"
  - id: man-elf
    note: "ELF sarlavhasi maydonlari, ochiladigan man sahifa"
quiz:
  - q: "Fayl nomi `rasm.jpg`, boshidagi baytlar `50 4b 03 04`. Qaysi xulosa to'g'ri?"
    options:
      - "Buzilmagan JPEG: fayl turini kengaytma belgilaydi, boshidagi baytlar ikkilamchi"
      - "ZIP'ga o'xshaydi: kengaytma mos emas, sababi tekshiriladi; zararlilik hali isbotlanmagan"
      - "Zararli dastur: kengaytma bilan tarkibning mos kelmasligi niqoblashni isbotlaydi"
      - "Noto'g'ri nomlangan PNG rasm, chunki `50 4b` baytlari rasm formatlarining belgisi"
    answer: 1
    explain: "Turni baytlar belgilaydi. Kengaytma mos kelmasligi niqoblash yoki oddiy xato (noto'g'ri nom bilan saqlash) bo'lishi mumkin."
  - q: "PE faylda `.pack0` nomli section RWX va entropiyasi 7.95. Bu nimani bildiradi?"
    options:
      - "Fayl shifrlovchi dastur: bunday entropiyali section faqat ransomware'da uchraydi"
      - "Fayl buzilgan: bunday entropiyali section'ni operatsion tizim yuklay olmaydi"
      - "Siqilgan yoki shifrlangan bo'lishi mumkin, RWX odatiy emas: chuqurroq tahlilga sabab"
      - "Section imzo ma'lumotini saqlaydi, chunki kriptografik imzo baytlari ham tasodifiy"
    answer: 2
    explain: "Yuqori entropiya siqilgan arxiv va o'rnatgichlarda ham bor. Bu ustuvorlik belgisi, hukm emas."
  - q: "Hash'ni ommaviy tekshiruv xizmatida qidirdingiz, natija topilmadi. Xulosa?"
    options:
      - "Xizmatda bu hash ma'lum emas: fayl yangi yoki noyob bo'lishi mumkin, xavfsiz degani emas"
      - "Fayl xavfsiz, chunki zararli fayllarning hash'lari ommaviy bazaga albatta tushgan bo'ladi"
      - "Hash noto'g'ri hisoblangan, chunki xizmat har qanday mavjud faylning digestini biladi"
      - "Fayl yangi zararli dastur, chunki qonuniy fayllarning hammasi bazada oldindan turadi"
    answer: 0
    explain: "Topilmaslik ma'lumot yo'qligini bildiradi. Bir bayt o'zgarsa hash o'zgaradi."
  - q: "Nega shubhali hujjatning o'zini (hash'ni emas) tashqi sandbox'ga yuklash xavfli bo'lishi mumkin?"
    options:
      - "Katta faylni sandbox qisman tahlil qiladi va natija chala chiqadi"
      - "Sandbox hujjatni bajara olmaydi, shuning uchun uning natijasi har doim yolg'on toza"
      - "Yuklashda faylning hash'i o'zgaradi va keyingi qidiruvlar topa olmaydi"
      - "Ichida maxfiy ma'lumot bo'lishi va xizmat uni boshqalarga ko'rsatishi mumkin"
    answer: 3
    explain: "Yuklashdan oldin xizmat shartlari va fayl mazmunini o'ylang; maxfiy holatda ichki sandbox yoki faqat hash."
  - q: "PE sarlavhasidagi `TimeDateStamp` 2026-03-02. Tahlilchi nima deyishi kerak?"
    options:
      - "Fayl aniq shu kuni yaratilgan, chunki bu qiymatni yig'ilgandan keyin o'zgartirib bo'lmaydi"
      - "Qiymatni faylni yig'gan tomon nazorat qiladi: yordamchi ko'rsatkich, dalil emas"
      - "Fayl shu kuni hostga tushgan, chunki operatsion tizim saqlashda bu maydonni yangilaydi"
      - "Bu raqamli imzo qo'yilgan sana, shuning uchun imzo beruvchi markaz uni tasdiqlagan"
    answer: 1
    explain: "Hostga tushish vaqti fayl tizimi va jarayon hodisalaridan olinadi, sarlavha qiymatidan emas."
  - q: "Triage natijasi \"belgi kam\" chiqdi, ammo fayl `WINWORD.EXE` dan yozilgan. Nima qilinadi?"
    options:
      - "Statik belgi kam bo'lgani uchun fayl toza deb yopiladi va digesti ishonchli ro'yxatga kiradi"
      - "Ota process ofis dasturi bo'lgani uchun fayl darhol o'chiriladi, alohida yozuv shart emas"
      - "Kontekst bilan baholanadi: ota process, fayl manbasi va boshqa hostlar tekshiriladi"
      - "Fayl tahlilchi kompyuterida ochib ko'riladi va xatti-harakati ko'z bilan tekshiriladi"
    answer: 2
    explain: "Statik tahlil nimani ko'rmaganini aytmaydi. Shubhali faylni ish kompyuterida ochmang."
task:
  title: "Triage ustuvorligi"
  prompt: |
    `verdict(report, knownGood)` funksiyasini yozing. `report`: `soc.host.triage` natijasi (`sha256`, `notes`, `urls`, `ips`). `knownGood`: ishonchli digestlar ro'yxati.

    - `sha256` `knownGood` da bo'lsa: `"malum"`;
    - aks holda ball hisoblang. Har biri 2 ball: `ikki kengaytma`, yoziladigan va bajariladigan section, `kengaytma` bilan boshlanadigan izoh. Har biri 1 ball: yuqori entropiyali bloklar izohi, `imzo jadvali yo'q`, URL yoki IP borligi (ikkalasi birga ham 1 ball);
    - 4 va yuqori: `"eskalatsiya"`, 2-3: `"tekshirish"`, 0-1: `"belgi-kam"`.

    Starter faqat izohlar sonini sanaydi.
  lang: ts
  starter: |
    type R = { sha256: string; notes: string[]; urls: string[]; ips: string[] };

    function verdict(report: R, knownGood: string[]): string {
      // TODO: ma'lum digest, izoh og'irliklari va tarmoq manzillari
      return report.notes.length >= 2 ? "eskalatsiya" : "belgi-kam";
    }

    for (const s of soc.host.sampleBinaries()) console.log(s.name, verdict(soc.host.triage(s.name, s.bytes), []));
  solution: |
    type R = { sha256: string; notes: string[]; urls: string[]; ips: string[] };

    function verdict(report: R, knownGood: string[]): string {
      if (knownGood.includes(report.sha256)) return "malum";
      let score = 0;
      for (const n of report.notes) {
        if (n === "ikki kengaytma" || n === "yoziladigan va bajariladigan section" || n.startsWith("kengaytma ")) score += 2;
        else if (n.includes("entropiyali") || n === "imzo jadvali yo'q") score += 1;
      }
      if (report.urls.length || report.ips.length) score += 1;
      return score >= 4 ? "eskalatsiya" : score >= 2 ? "tekshirish" : "belgi-kam";
    }

    for (const s of soc.host.sampleBinaries()) console.log(s.name, verdict(soc.host.triage(s.name, s.bytes), []));
  solutionNotes: |
    - Ma'lum ishonchli digest belgilardan ustun: aniq bir xil fayl ekanligi isbotlangan.
    - `belgi-kam` ataylab "toza" deb nomlanmagan: statik tahlil yo'qlikni isbotlamaydi.
    - Manzil satri yakka o'zi past og'irlikda, chunki qonuniy dasturlarda ham URL bor.
    - Ballar o'quv qiymatlari; real tartibda og'irliklar o'z muhitidagi false positive bilan sozlanadi.
  checklist:
    - "ma'lum digest birinchi tekshiriladi"
    - "kuchli va zaif belgilar ajratilgan"
    - "URL va IP birga bitta ball"
    - "uch daraja chegarasi to'g'ri"
---

## Muammo

Avtopark MChJ'da xodim "hisobot" deb yuborilgan faylni ochmoqchi bo'ldi, EDR uni karantinga oldi. Fayl nomi `hisobot.pdf.exe`, Windows Explorer'da kengaytmalar yashirin bo'lsa `hisobot.pdf` bo'lib ko'rinadi. Rahbar tez javob kutadi: bu nima, kimga tegdi, boshqa hostlarda bormi.

Ko'p tahlilchi shu yerda ikki xato qiladi. Birinchisi: faylni ko'rish uchun o'z kompyuterida ochib yuboradi. Ikkinchisi: faylni darhol ommaviy tekshiruv xizmatiga yuklaydi, ichida esa mijozlar ro'yxati bo'ladi. Birinchisi hodisani ko'paytiradi, ikkinchisi sizdirishga aylanadi.

## Asosiy g'oya

### Statik va faol tahlil

**Statik tahlil** faylni ishga tushirmasdan ko'rish: bayt, hash, tuzilma, matnlar. **Faol (dinamik) tahlil** faylni nazorat ostida ishga tushirib kuzatish. NIST SP 800-83 ikkinchisi uchun ishlab chiqarish hostlari emas, alohida sinov tizimlarini tavsiya qiladi, chunki ishga tushirilgan fayl zarar yetkazishi mumkin.

SOC'ning birinchi darajasida odatda statik triage yetadi: maqsad to'liq tushunish emas, **ustuvorlik va keyingi qadam**. Chuqur tahlil boshqa odam va boshqa muhit ishi.

```mermaid
flowchart LR
  A["Nusxa va hash"] --> B["Haqiqiy tur"]
  B --> C["Satrlar va entropiya"]
  C --> D["Sarlavha: PE yoki ELF"]
  D --> E["YARA va obro' tekshiruvi"]
  E --> F["Ustuvorlik va yozuv"]
  F -->|"kerak bo'lsa"| G["Izolyatsiyalangan sandbox"]
```

### Avval dalil

Faylga tegishdan oldin uni ajratilgan, faqat o'qiladigan joyga nusxalang va `sha256` hisoblang. Keyingi hamma amal nusxa ustida bajariladi. Kim, qachon, qayerdan olgani yoziladi (chain of custody, 95-dars). Fayl nomini va tizim vaqtlarini ham saqlang: kengaytma va yo'l o'zi dalil.

```bash
sha256sum namuna.bin
file namuna.bin
ls -l --time-style=full-iso namuna.bin
```

Bu buyruqlar faylni ishga tushirmaydi. Lekin ko'rib chiqish dasturlari (rasm ko'rsatuvchi, ofis dasturi, arxivator) faylni "ochganda" kod bajarishi mumkin bo'lgani uchun ularni ishlatmang.

## Chuqurroq: baytlar nimani aytadi

### Namunani qayerdan olasiz

Odatda faylni foydalanuvchidan emas, vositadan olasiz: EDR karantini, pochta shlyuzi yoki host'dan yig'ilgan triage to'plami. Uni yuborishda ham ehtiyot kerak: shubhali faylni oddiy xat yoki chat orqali jo'natmang, parol bilan himoyalangan arxivga soling va faqat tahlil omboriga qo'ying, shunda qabul qiluvchi tasodifan ochib yubormaydi va boshqa himoya vositasi uni yo'qotmaydi. Fayl o'chirilgan bo'lsa, qolgan izlar (hash, yo'l, process hodisasi) ham natija beradi: triage faylsiz boshlanishi mumkin.

`triage` uch digest beradi: `md5`, `sha1` va `sha256`. MD5 va SHA-1 eski bazalarda qidirish uchun uchraydi, lekin kriptografik jihatdan zaif; yozuvda identifikator sifatida `sha256` ni ishlating.

### Fayl turi kengaytmada emas

Ko'p formatlar boshida o'ziga xos baytlar (magic number) bilan boshlanadi:

| Tur | Boshlanishi |
|---|---|
| ELF | `7f 45 4c 46` (`\x7fELF`) |
| PE (Windows) | `4d 5a` (`MZ`) |
| PDF | `25 50 44 46` (`%PDF`) |
| ZIP (shu jumladan `docx`, `xlsx`) | `50 4b 03 04` |
| PNG | `89 50 4e 47 0d 0a 1a 0a` |

Magic faqat boshini ko'radi: fayl oxiriga yoki ichiga boshqa narsa qo'shilgan bo'lishi mumkin. Laboratoriya kengaytma bilan haqiqiy tur mos kelmasligini alohida qayd etadi.

### Satrlar

Binar ichidagi o'qiladigan matn URL, IP, fayl yo'li, registry kaliti, xato xabarini berishi mumkin. Windows dasturlarida matn UTF-16LE bo'lishi mumkin (har harf orasida nol bayt), faqat ASCII qidiruv uni o'tkazib yuboradi. Topilgan manzil **maslahat**: u ulanishni isbotlamaydi. Ulanish bo'lgan-bo'lmaganini tarmoq loglari ko'rsatadi. Aksincha, kerakli satr yashirilgan yoki ish vaqtida yig'iladigan bo'lsa, statik ro'yxatda hech narsa bo'lmaydi.

### Entropiya

Entropiya baytlarning xilma-xilligi, 0 dan 8 bit/bayt gacha. Siqilgan yoki shifrlangan ma'lumot 8 ga yaqin chiqadi, matn va kod past. Butun fayl o'rtachasi kichik yuqori qismni yashiradi, shuning uchun **bloklar bo'yicha** o'lchanadi. Yuqori entropiya o'rnatgich, arxiv, rasm va siqilgan resurslarda ham oddiy hol.

### PE sarlavhasi

Microsoft "PE Format" hujjatiga ko'ra fayl MS-DOS stub bilan boshlanadi, `0x3c` offsetida PE imzosining joylashuvi yoziladi. Triage uchun qiziq maydonlar:

- **Machine** va **TimeDateStamp**: arxitektura va yig'ilgan vaqt (1970-01-01 dan boshlab soniyalar). Vaqtni fayl yaratuvchisi nazorat qiladi, shuning uchun dalil emas.
- **Section'lar**: nom, o'lcham va atributlar (`IMAGE_SCN_MEM_READ`, `WRITE`, `EXECUTE`). Bir vaqtda yoziladigan va bajariladigan section odatdagi kompilyator natijasidan farq qiladi.
- **DllCharacteristics**: `DYNAMIC_BASE` (ASLR) va `NX_COMPAT` himoya bayroqlari.
- **Certificate Table**: imzo ma'lumoti joylashuvi. Jadval **borligi** imzo **to'g'ri** degani emas; tekshiruv alohida amal.

### ELF sarlavhasi

Linux binarida `\x7fELF` dan keyin sinf (32 yoki 64 bit) va bayt tartibi, keyin fayl turi (`REL`, `EXEC`, `DYN`, `CORE`) va arxitektura keladi. Section jadvalida `.text`, `.rodata` kabi qismlar va ularning yozish, bajarish bayroqlari bor.

```bash
readelf -h namuna.bin
readelf -S namuna.bin
strings -a -n 6 namuna.bin | head -40
strings -a -e l namuna.bin | head -20
```

Oxirgi buyruq 16 bitli little-endian satrlarni qidiradi. `strings` natijasini `head` siz chiqarganda terminalga ishonchsiz belgilar tushishi mumkin, shuning uchun faylga yo'naltirib o'qish xavfsizroq.

### YARA va obro'

**YARA** qoidasi satrlar (matn, bayt, regex) va mantiqiy shartdan iborat; u bir oila yoki belgi to'plamini ko'p faylda qidiradi (41-dars). Hash orqali obro' tekshiruvi arzon: faylni yubormasdan digest qidiriladi. Ikkalasining ham cheklovi: ma'lum narsani topadi, yangisini yo'q.

### Sandbox va maxfiylik

Sandbox'ga yuklashdan oldin uchta savol: fayl ichida shaxsga doir yoki tijorat ma'lumoti bormi; xizmat yuklangan faylni boshqa foydalanuvchilarga ko'rsatadimi va qancha saqlaydi; yuklash hujumchiga "topildingiz" signalini berishi mumkinmi. Maqsadli hujumda noyob fayl ommaviy bazaga tushsa, egasi buni sezishi mumkin. Shubha bo'lsa ichki izolyatsiyalangan sandbox yoki faqat hash. Sandbox "hech narsa kuzatilmadi" degani ham xulosa emas: dastur shu muhitda, shu vaqt oralig'ida faol bo'lmagan bo'lishi mumkin.

### Bajariladigan bo'lmagan fayllar

Ko'p hodisada birinchi fayl `.exe` emas, hujjat yoki arxiv. `docx`, `xlsx` va `docm` aslida ZIP konteyner: ichida XML fayllar, `docm` da esa makro loyihasi bo'lishi mumkin. Triage savollari shu: konteyner ichida nima bor (ro'yxatni ko'rish, ochib ishga tushirmasdan), tashqi manzilga havola bormi, fayl nomi va manbasi nimaga o'xshaydi. PDF ichida ham havola va biriktirma bo'lishi mumkin. Skript fayllari matn, ularni o'qisa bo'ladi, lekin o'qishda ham bajarish mumkin bo'lgan dastur bilan ochmang. Parol bilan himoyalangan arxiv statik tekshiruvni to'sadi: bu o'zi qayd qilinadigan belgi va parol qayerdan kelgani (xat matni) tergov qilinadi.

Fayl turi va hodisa zanjiri birga o'qiladi. `WINWORD.EXE` yuklab olingan hujjatdan yozgan bajariladigan fayl (53 va 56-darslar) izohi kam bo'lsa ham ustuvor, deploy tizimi yozgan imzosiz ichki binar esa bir necha belgi bo'lsa ham kutilgan bo'lishi mumkin.

### Qachon to'xtash kerak

Statik triage uchun vaqt chegarasi qo'ying. Uch savolga javob topilsa, keyingi bosqichga o'ting: fayl ma'lummi, hostda ishlaganmi (process hodisasi bormi) va boshqa hostlarda bormi. "Bu fayl ichida aniq nima qiladi" degan savol javobi uzoq bo'lib, containment qarorini kechiktirmasligi kerak.

## Misol: zararsiz namunalarni ko'rish

> **Ta'lim maqsadida.** Niqoblangan fayl belgilari bu yerda faqat zararsiz sintetik baytlar sifatida berilgan; haqiqiy zararli dastur yo'q. Zararli dasturni yaratish yoki tarqatish Jinoyat kodeksining 278-6-moddasi (Zarar keltiruvchi dasturlar) doirasiga tushishi mumkin, fayllar ichidagi shaxsga doir ma'lumotni faqat vakolat doirasida ko'ring (O'RQ-547, 10-modda, kurs talqini). Batafsil: 2-dars.

`soc.host.sampleBinaries` to'rtta namunani beradi. Ularda bajariladigan kod yo'q: PE va ELF faqat sarlavha va sectionlardan iborat.

```soc run
const reports = soc.host.sampleBinaries().map((x) => soc.host.triage(x.name, x.bytes));
for (const r of reports) {
  console.log(`${r.name}: ${r.type}, ${r.size} bayt, entropiya ${r.entropy}`);
  console.log(`  sha256 ${r.sha256.slice(0, 32)}...`);
  for (const n of r.notes) console.log("  - " + n);
}
```

```text
hisobot.pdf.exe: pe, 5632 bayt, entropiya 6.788
  sha256 2e3652373df70016ece3406fa5cfb515...
  - ikki kengaytma
  - 4 ta blok yuqori entropiyali (siqilgan yoki shifrlangan bo'lishi mumkin)
  - imzo jadvali yo'q
  - yoziladigan va bajariladigan section
backup-agent: elf, 936 bayt, entropiya 1.338
  sha256 8eabafd39a92506621f1793505637ed0...
shartnoma.pdf: pdf, 50 bayt, entropiya 4.551
  sha256 323756e9d44f3924ba0b01789151213d...
rasm.jpg: zip, 1028 bayt, entropiya 7.792
  sha256 ceaed997cbbc7b3997a97631adc55cbe...
  - kengaytma .jpg, lekin tarkib zip
  - 1 ta blok yuqori entropiyali (siqilgan yoki shifrlangan bo'lishi mumkin)
```

Birinchi namunada to'rt belgi birga keladi. Ikkinchisi va uchinchisi izohsiz: bu "toza" degani emas, faqat shu tekshiruvlar hech narsa topmadi. `rasm.jpg` ning ichi arxiv: yuqori entropiya siqilgan arxivda kutilgan, shuning uchun asosiy belgi kengaytma mos emasligi.

### Sarlavhaga chuqurroq qarash

```soc run
const [pe] = soc.host.sampleBinaries();
const h = soc.host.readPe(pe.bytes);
console.log(`${h.format} ${h.machine}, vaqt tamg'asi ${h.timestamp}, ASLR=${h.aslr}, NX=${h.nx}, imzo jadvali=${h.signed}`);
soc.table(h.sections, ["name", "size", "flags", "entropy"]);
const r = soc.host.triage(pe.name, pe.bytes);
console.log("URL:", r.urls.join(" "), "| IP:", r.ips.join(" "));
for (const s of soc.host.strings(pe.bytes, 20).filter((x) => x.enc === "utf16le")) console.log(`utf16le @${s.offset}: ${s.s}`);
```

```text
PE32+ x86-64, vaqt tamg'asi 2026-03-02T22:10:00Z, ASLR=true, NX=true, imzo jadvali=false
 name   | size | flags | entropy
--------+------+-------+---------
 .text  | 512  | RX    | 0
 .rdata | 512  | R     | 1.541
 .pack0 | 4096 | RWX   | 7.952
URL: https://avtopark-hujjat.test/varaqa | IP: 203.0.113.45
utf16le @1074: Software\Microsoft\Windows\CurrentVersion\Run
```

Uch section uch xil gapiradi: `.text` bo'sh (model), `.pack0` esa yoziladigan, bajariladigan va deyarli tasodifiy. Satrlar orasida tashqi URL va IP, hamda `Run` kaliti yo'li (55-darsdagi persistence joyi). Ular gipoteza beradi: ehtimol avtomatik ishga tushirishga urinadi va tashqariga ulanadi. Tekshirish joyi: registry hodisalari, proxy va DNS loglari. Xulosaga "fayl shu manzilga ulangan" deb yozilmaydi, "faylda shu manzil satri bor" deb yoziladi.

`signed=false` modelda faqat Certificate Table yo'qligini bildiradi; imzolangan faylda ham kriptografik tekshiruv alohida kerak.

### Mashq: triage ustuvorligi

```soc run
type R = { sha256: string; notes: string[]; urls: string[]; ips: string[] };

function verdict(report: R, knownGood: string[]): string {
  // TODO: ma'lum digest, izoh og'irliklari va tarmoq manzillari
  return report.notes.length >= 2 ? "eskalatsiya" : "belgi-kam";
}

for (const s of soc.host.sampleBinaries()) console.log(s.name, verdict(soc.host.triage(s.name, s.bytes), []));
```

```soc test
const rep = (name: string) => { const s = soc.host.sampleBinaries().find((x) => x.name === name)!; return soc.host.triage(s.name, s.bytes); };
check("niqoblangan PE eskalatsiya", () => verdict(rep("hisobot.pdf.exe"), []) === "eskalatsiya");
check("kengaytma mos emas: tekshirish", () => verdict(rep("rasm.jpg"), []) === "tekshirish");
check("oddiy hujjat va agent belgi-kam", () => verdict(rep("shartnoma.pdf"), []) === "belgi-kam" && verdict(rep("backup-agent"), []) === "belgi-kam");
check("ma'lum digest ustun", () => verdict(rep("hisobot.pdf.exe"), [rep("hisobot.pdf.exe").sha256]) === "malum");
check("faqat imzosiz va URL: tekshirish", () => verdict({ sha256: "x", notes: ["imzo jadvali yo'q"], urls: ["https://api.avtopark.test"], ips: ["10.20.0.1"] }, []) === "tekshirish");
check("faqat URL bor: belgi-kam", () => verdict({ sha256: "x", notes: [], urls: ["https://api.avtopark.test"], ips: [] }, []) === "belgi-kam");
```

### Xulosa qanday yoziladi

```text
Fayl: hisobot.pdf.exe, host ws-117 (o'quv misoli)
sha256: to'liq qiymat tiketda
Tur: PE32+ (x86-64); kengaytma ikki qavatli
Belgilar: RWX section, yuqori entropiya, imzo jadvali yo'q
Faylda bor: tashqi URL va IP satri, Run kaliti yo'li
Tekshirilmagan: ishga tushganmi, ulanganmi, boshqa hostlarda bormi
Keyingi qadam: process va registry hodisalari, proxy logi, hash qidiruvi
Ishonch: fayl shubhali (o'rtacha); zarar tasdiqlanmagan
```

"Tekshirilmagan" satri eng muhimi: keyingi smena aynan shu yerdan davom etadi va sizning xulosangizni keragidan kuchliroq o'qimaydi (103-dars).

### Topilgan belgilar bilan nima qilinadi

Triage natijasi bitta hostda qolmasligi kerak. Uch xil belgi uch xil yashash muddatiga ega: digest aniq, lekin fayl bir bayt o'zgarsa ishlamaydi; URL, domen va IP tez almashadi va boshqa foydalanuvchilar ham ishlatadigan manzil bo'lishi mumkin; xulq (ofis dasturi yozgan bajariladigan fayl, yozuvchi papkadan ishga tushish) eng uzoq yashaydi va qoidaga aylantirishga arziydi. Qidiruvni shu tartibda qiling: avval digest bo'yicha parkda, keyin manzillar bo'yicha proxy va DNS loglarida orqaga qarab, oxirida xulq bo'yicha hunting so'rovi (73-81 darslar). Natija topilmasa ham, qaysi manba va qaysi vaqt oralig'i tekshirilganini yozing.

## Qachon qo'llamaslik kerak

**Statik triage tasdiqlash emas.** "Belgi yo'q" degan natija faylni ruxsat ro'yxatiga qo'shishga asos bo'lmaydi.

**Faylni ish kompyuterida ochmang,** hatto "faqat ko'rish" uchun ham.

**Maxfiy faylni tashqi xizmatga yuklamang** shartnoma va ruxsatsiz; hash qidiruvi birinchi variant.

**Satr va sarlavha qiymatlariga fakt sifatida tayanmang:** ular fayl muallifi nazoratida.

**Hodisa sur'atida teskari muhandislikka kirishib ketmang.** Containment va ta'sir doirasi ko'pincha fayl ichidagi tafsilotdan muhimroq; chuqur tahlilni alohida odamga bering.

## Amalda nima qilish kerak

- Triage uchun ajratilgan, tarmoqsiz yoki cheklangan mashina va nusxa olish tartibi tayyorlang.
- Har fayl uchun yozing: nom, yo'l, host, vaqt, `sha256`, haqiqiy tur, belgilar, obro' natijasi va qaysi xizmatga yuborilgani.
- Hash va noyob satrlarni boshqa hostlarda qidiring (EDR yoki SIEM).
- Tashqi yuklash siyosatini oldindan yozing: kim ruxsat beradi va qaysi fayllar mumkin emas.
- Fayldan olingan manzillarni IOC sifatida tekshiring, lekin bloklashdan oldin qonuniy ishlatilishini ko'ring (73-74 darslar).
- Eskalatsiya mezoni: ofis yoki pochta manbasidan kelgan bajariladigan fayl, bir necha kuchli belgi yoki bir nechta hostda uchrashi.

## Xulosa

- Avval nusxa va hash, keyin tahlil; fayl ishga tushirilmaydi.
- Turni baytlar belgilaydi, kengaytma emas.
- Satr, entropiya va sarlavha gipoteza beradi; tasdiq log va kontekstdan keladi.
- Modelda niqoblangan PE to'rt belgi oldi, boshqa uchtasi boshqacha; "izohsiz" toza degani emas.
- Sandbox va tashqi xizmatning maxfiylik narxi bor. Keyingi darsda eng og'ir holat, ransomware'ni ko'ramiz.
