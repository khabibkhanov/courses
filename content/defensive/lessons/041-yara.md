---
n: 41
slug: yara
title: "YARA: fayl tarkibi bo'yicha qoida yozish"
summary: "Fayl tarkibidagi matn, bayt va shartlar bo'yicha qoida: meta, strings, condition; ascii, wide, nocase, fullword; filesize va uint funksiyalari; yolg'on mosliklarni kamaytirish va sinov. Laboratoriya YARA'ning kichik qismini modellaydi va faqat zararsiz sintetik namunalar ustida ishlaydi."
duration: 55
sources:
  - id: yara-docs
    note: "Qoida tuzilishi, identifikatorlar, hex joker va sakrashlar, nocase/wide/ascii/fullword, regex cheklovi, #a, @a[i], filesize, uint funksiyalari, N of to'plamlar, ishlatilmagan stringlar"
  - id: yara-x
    note: "YARA-X: YARA'ning yangi avlodi; YARA maintenance mode'da, yangi imkoniyatlar YARA-X'da"
quiz:
  - q: "YARA qoidasida qaysi bo'lim majburiy?"
    options:
      - "meta"
      - "strings"
      - "condition"
      - "tags (teglar)"
    answer: 2
    explain: "Shartsiz qoida yo'q. strings va meta ixtiyoriy: masalan qoida faqat filesize yoki uint bilan yozilishi mumkin."
  - q: "`$a = \"vssadmin\"` (modifikatorsiz) Windows binaridagi 2 baytli (wide) matnni topadimi?"
    options:
      - "Yo'q, default faqat ascii; wide qo'shish kerak"
      - "Ha, YARA har matnni ikkala kodlashda qidiradi"
      - "Ha, lekin faqat `nocase` qo'shilganda topadi"
      - "Yo'q, wide matn faqat hex naqsh bilan topiladi"
    answer: 0
    explain: "wide har belgidan keyin nol bayt kutadi. Ikkalasi ham kerak bo'lsa ascii wide birga yoziladi."
  - q: "`fullword` bilan `\"domain\"` qaysi matnda mos keladi?"
    options:
      - "www.mydomain.com"
      - "mydomains"
      - "xdomainx"
      - "www.my-domain.com"
    answer: 3
    explain: "Mos kelgan joyning atrofida harf yoki raqam bo'lmasligi kerak; defis ajratuvchi hisoblanadi."
  - q: "`uint16(0) == 0x5A4D` shartining ma'nosi?"
    options:
      - "Fayl hajmi 0x5A4D baytga teng ekani"
      - "Boshidagi ikki bayt little-endian 0x5A4D (MZ)"
      - "Faylning istalgan joyida ketma-ket 0x5A va 0x4D uchrashi"
      - "Fayl to'liq PE tekshiruvidan o'tgani va bajariluvchi ekani"
    answer: 1
    explain: "uint funksiyalari little-endian o'qiydi. MZ bilan boshlanish fayl haqiqiy PE ekanini hali isbotlamaydi."
  - q: "Qoida zararsiz admin skriptida ham ishlaydi. Eng yaxshi birinchi qadam?"
    options:
      - "Qoidani o'chirib, shu belgi uchun yangisini keyinroq qaytadan yozish"
      - "Shu skript fayli nomini istisnoga qo'shib, qoidani o'zgartirmaslik"
      - "Belgilarni birlashtirib, fayl turi shartini qo'shib qayta sinash"
      - "Skript yozuvi mos kelmasligi uchun `nocase` modifikatorini olib tashlash"
    answer: 2
    explain: "Bitta umumiy satr zaif belgi. Bir necha belgi va struktura sharti aniqlikni oshiradi."
  - q: "Qoida mos kelgani nimani isbotlaydi?"
    options:
      - "Faylda shart talab qilgan naqshlar bor"
      - "Fayl shu hostda ishga tushirilgan"
      - "Fayl zararli oilaga tegishli ekani aniq"
      - "Fayl turgan host allaqachon buzilgan"
    answer: 0
    explain: "YARA tarkibni tekshiradi. Zararlilik va bajarilganlik boshqa dalillar bilan aniqlanadi."
task:
  title: "Qoidani toraytirish"
  prompt: |
    `qoida()` qaytaradigan YARA matnini tuzating. `yangilovchi.exe` mos kelsin, `admin-skript.ps1` va toza fayllar mos kelmasin. Qoida `MZ` bilan boshlanishni (`uint16(0) == 0x5A4D`), "vssadmin" va "delete shadows" belgilarini (ascii yoki wide, registr farqsiz) talab qilsin va 2 MB dan kichik faylga cheklansin.
  lang: ts
  starter: |
    function qoida(): string {
      // TODO: hozir admin skriptini ham ushlaydi
      return `rule soya_ochirish {
      strings:
        $v = "vssadmin" ascii wide nocase
      condition:
        $v
    }`;
    }

    for (const f of soc.yara.samples()) console.log(f.name, soc.yara.scan(qoida(), f.bytes).length);
  solution: |
    function qoida(): string {
      return `rule soya_ochirish {
      strings:
        $v = "vssadmin" ascii wide nocase
        $d = "delete shadows" ascii wide nocase
      condition:
        uint16(0) == 0x5A4D and $v and $d and filesize < 2MB
    }`;
    }

    for (const f of soc.yara.samples()) console.log(f.name, soc.yara.scan(qoida(), f.bytes).length);
  solutionNotes: |
    - Ikkala string shartda ishlatilishi shart, aks holda kompilyatsiya xatosi.
    - `uint16(0)` MZ bilan boshlanishni tekshiradi, to'liq PE tekshiruvi emas.
    - Qoida matnli hujjatdagi bir xil satrni ushlamaydi; skript fayllari uchun alohida, past darajali qoida yoziladi.
  checklist:
    - "yangilovchi.exe mos"
    - "admin-skript.ps1 mos emas"
    - "toza matnlar mos emas"
    - "wide va registr farqi qamralgan"
---

## Muammo

Avtoparkda bir xodimning kompyuterida `yangilovchi.exe` fayli topildi. Antivirus jim. Endi savol: xuddi shunday tarkibli fayl boshqa 200 ta kompyuterda, pochta qutilarida va fayl serverida bormi? Fayl nomi bilan qidirish yordam bermaydi: nomni o'zgartirish oson. Hash bilan qidirish ham: bitta bayt o'zgarsa, hash boshqa.

Kerakli narsa - faylning **ichiga** qaraydigan qoida: qaysi matn yoki baytlar birga uchrasa, fayl tekshirishga arziydi. YARA aynan shu vazifa uchun ishlatiladi.

Bu darsda qoidani aniqlash tomonidan yozamiz. Zararli fayl yaratish yoki ishga tushirish yo'q: hamma namunalar matn belgilaridan yasalgan zararsiz soxta fayllar.

## Asosiy g'oya

YARA qoidasi uch qismdan iborat:

```text
rule nom : teg {
  meta:        tavsif, muallif, sana, havola (shartda ishlatilmaydi)
  strings:     qidiriladigan naqshlar
  condition:   qachon mos kelgan deb hisoblanadi
}
```

**condition** majburiy, `strings` va `meta` ixtiyoriy. Identifikator raqam bilan boshlanmaydi va eng ko'pi 128 belgi. Izohlar C uslubida yoziladi.

Naqshlar uch xil:

- **matn**: `"vbaProject.bin"`;
- **hex**: `{ 4D 5A ?? 00 }` ko'rinishida, `??` istalgan bayt, `[4-6]` sakrash va `( A | B )` muqobillar bilan;
- **regex**: `/http:\/\/[0-9.]+/` kabi.

Matnli naqshlar default holda registrga sezgir va **ascii**. Modifikatorlar:

| Modifikator | Ma'no |
|---|---|
| `nocase` | registr farqsiz |
| `wide` | har belgidan keyin nol bayt kutiladi (2 baytli matn) |
| `ascii` | `wide` bilan birga: ikkala ko'rinish |
| `fullword` | mos joy atrofida harf yoki raqam bo'lmasin |

`wide` haqiqiy to'liq UTF-16 emas: inglizcha bo'lmagan belgilar uchun ishlamaydi.

### Qoida qayerda ishlaydi

YARA'ning o'zi faqat baytlarni tekshiradi; foyda qayerga ulanganiga bog'liq. SOC'da odatdagi qo'llanishlar:

- **Retro qidiruv.** Hodisada topilgan fayl belgilaridan qoida yozib, fayl serveri, pochta ilovalari nusxasi yoki yig'ilgan namunalar ustida ishlatasiz. Savol: boshqa qayerda bor?
- **Triage.** Shubhali faylni ma'lum oilalar qoidalaridan o'tkazib, tez birlamchi belgi olasiz.
- **Kirish nazorati.** Pochta yoki fayl yuklash yo'lida tekshirish. Bu eng ehtiyotkorlik talab qiladigan joy, chunki yolg'on moslik ishni to'xtatadi.
- **Forensika.** Tergov vaqtida disk nusxasi yoki xotira ustida (keyingi modullar).

Har holatda moslik natijasi yonida kontekst kerak: fayl qayerda, kim yaratgan, qachon paydo bo'lgan, ishga tushganmi. Buni YARA bermaydi; u log va endpoint ma'lumotlaridan olinadi (15-dars). Shuning uchun "YARA mos keldi" o'zi incident xulosasi emas, tergov boshlanishi.

## Chuqurroq: shartlar va chegaralar

### Shart tili

`condition` mantiqiy ifoda. Eng ko'p ishlatiladigan elementlar:

- `$a and ($b or $c)`: stringlarning mavjudligi;
- `#a >= 3`: necha marta uchragani;
- `@a[1]`: birinchi topilgan joyi (indeks 1 dan boshlanadi, yo'q bo'lsa NaN);
- `2 of ($s*)`, `any of them`, `all of them`: to'plamdan nechtasi;
- `filesize < 2MB`: fayl o'lchami (KB 1024, MB 1024 x 1024 bayt);
- `uint16(0) == 0x5A4D`: berilgan joydan son o'qish, little-endian; `uint16be` va boshqalar teskari tartib uchun.

`filesize` va `uint` funksiyalari tez filtr sifatida foydali. `filesize` process xotirasini skanerlashda ma'noga ega emas. Ishlatilmagan string xato beradi: nomi `$_` bilan boshlanganlar bundan mustasno (YARA 4.5.0 dan). Bu qoidani toza tutishga yordam beradi.

Regex ixtiyoriy kuchli, lekin qimmat va cheklovli: hujjatga ko'ra regex qidiruvi default holda mos kelgan joydan 4096 baytdan oshmaydi va bu jim kesiladi. Uzun parametrga umid qilgan qoida sezilmasdan ishlamay qolishi mumkin.

### Yaxshi belgi qanday tanlanadi

Qoida ko'pincha ikki xatoga yo'liqadi. **Juda umumiy belgi** (masalan `"http://"`) har ikkinchi faylda bor. **Juda tor belgi** (bitta namunaning aniq vaqti yoki tasodifiy satri) keyingi versiyani topmaydi. Yaxshi qoida odatda bir necha mustaqil belgini va struktura shartini birlashtiradi. Har birini o'zingizga tushuntira olishingiz kerak: "bu satr nega aynan shu faylda bo'ladi va oddiy faylda bo'lmaydi?"

Qoidani ikki to'plamda sinang: zararli (yoki shunga o'xshash test) namunalar va katta **toza korpus** - tashkilotingizdagi oddiy hujjatlar, dasturlar, skriptlar. Ikkinchisi yolg'on moslik sonini beradi. 35-darsdagi regressiya namunasi shu yerda ham ishlaydi.

### Belgini namunadan ajratish

Topilgan fayldan qoida tuzishda tartibli yo'l tuting. Avval faylda ko'rinadigan matnlarni ro'yxat qiling: ichki nomlar, xato xabarlari, manzillar, konfiguratsiya kalitlari. Keyin har birini uch savoldan o'tkazing:

1. Bu satr tashqaridan osongina o'zgartiriladimi? Manzil va fayl nomi oson almashadi, ichki struktura nomlari qiyinroq.
2. U oddiy dasturlarda ham uchraydimi? Kutubxona xabarlari, umumiy API nomlari va standart yo'llar zaif belgi.
3. Men uni tushuntira olamanmi? Tushunarsiz satrga asoslangan qoida keyin tekshirib bo'lmaydigan bo'ladi.

Qolgan belgilardan "kamida ikkitasi" shaklida shart yozing, masalan `2 of ($s*)`. Shunda bitta satr o'zgarsa ham qoida ishlashda davom etadi, lekin bitta tasodifiy satr yolg'on moslik bermaydi. Manzil kabi tez eskiradigan belgilarni qoidada emas, threat intelligence ro'yxatida boshqarish ko'pincha qulayroq.

Hex naqsh matn bo'lmagan qism uchun. Masalan `{ 4D 5A ?? ?? }` ikki aniq baytdan keyin ikki istalgan baytni bildiradi. Joker ko'paygan sari qoida umumiylashadi, shuning uchun joker atrofida yetarlicha aniq bayt qoldiring.

### YARA va YARA-X

VirusTotal YARA'ning yangi avlodi **YARA-X** ni yuritadi. Loyiha hujjatiga ko'ra asl YARA maintenance mode'ga o'tgan: unga faqat muhim xato va xavfsizlik tuzatishlari kiritiladi, yangi imkoniyatlar YARA-X'da paydo bo'ladi. Ikki vosita orasida qoida darajasida farqlar bor; ko'chirishdan oldin o'z qoidalaringizni ikkalasida ham sinang.

### Laboratoriya nimani qilmaydi

`soc.yara` YARA'ning kichik qismi: matn, hex va regex stringlar, `nocase`, `wide`, `ascii`, `fullword`, `filesize`, `uint8/16/32`, `#`, `@`, `at`, `of` to'plamlari. Modullar (masalan `pe`), `import`, `for` sikllari, `xor`, `base64`, `wide` bilan regex, private va global qoidalar va `in` yo'q. Haqiqiy YARA'da ular bor. Bu yerdagi natijani haqiqiy vosita natijasi deb hisoblamang.

## Misol: qoida yozish va sinash

> **Ta'lim maqsadida.** Zararli hujjat va fayl belgilari bu yerda faqat himoyachi ko'radigan zararsiz sintetik namunalar sifatida berilgan. Zararli dastur yaratish, ishlatish yoki tarqatish Jinoyat kodeksining 278-6-moddasi (Zarar keltiruvchi dasturlar) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Laboratoriyada to'rt namuna bor: oylik hisobot matni, makroli hujjatga o'xshatilgan fayl, `MZ` bilan boshlanadigan soxta "yangilovchi" va administratorning inventar skripti. Ularning birortasida ham bajariladigan kod yo'q.

### Birinchi qoida

```soc run
const qoida = `rule hujjatdagi_makro : namuna {
  meta:
    muallif = "Avtopark SOC"
  strings:
    $vba = "vbaProject.bin"
    $auto = "AutoOpen" nocase
    $ps = "EncodedCommand" nocase
  condition:
    $vba and ($auto or $ps)
}`;
for (const f of soc.yara.samples()) {
  const m = soc.yara.scan(qoida, f.bytes);
  const izoh = m.length ? m[0].strings.map((s) => `${s.id}@${s.offset}`).join(" ") : "";
  console.log(`${f.name.padEnd(18)} ${String(f.bytes.length).padStart(3)} bayt | ${m.length ? "MOS " : "yo'q"} ${izoh}`);
}
```
```text
hisobot.txt         74 bayt | yo'q 
varaqa.docm        129 bayt | MOS  $vba@25 $auto@40 $ps@61
yangilovchi.exe    164 bayt | yo'q 
admin-skript.ps1    95 bayt | yo'q 
```

Natija faqat "mos/mos emas" emas: qaysi string qaysi offsetda topilgani ham qaytadi. Tahlilchiga aynan shu kerak: faylni ochib, o'sha joyni ko'rish mumkin. Qoida ikki turdagi belgini talab qiladi: makro konteyneri (`vbaProject.bin`) va shubhali xatti-harakat belgisi. Faqat `vbaProject.bin` qoidasi har qanday qonuniy makroli hujjatni ushlagan bo'lardi.

### Modifikatorlar nimani o'zgartiradi

```soc run
const fayllar = soc.yara.samples();
const sinov: [string, string][] = [
  ["ascii (default)", `"vssadmin"`],
  ["wide", `"vssadmin" wide`],
  ["ascii wide", `"vssadmin" ascii wide`],
  ["VSSADMIN nocase yo'q", `"VSSADMIN" ascii wide`],
  ["VSSADMIN nocase", `"VSSADMIN" ascii wide nocase`],
];
for (const [nom, s] of sinov) {
  const q = `rule r { strings: $a = ${s} condition: $a }`;
  console.log(`${nom.padEnd(22)} -> ${fayllar.filter((f) => soc.yara.scan(q, f.bytes).length).map((f) => f.name).join(", ") || "-"}`);
}
const baytlar = (t: string) => Uint8Array.from(t, (c) => c.charCodeAt(0));
const full = `rule f { strings: $a = "domain" fullword condition: $a }`;
for (const t of ["www.mydomain.com", "www.my-domain.com"]) console.log(`fullword ${t.padEnd(18)} -> ${soc.yara.scan(full, baytlar(t)).length ? "mos" : "yo'q"}`);
```
```text
ascii (default)        -> admin-skript.ps1
wide                   -> yangilovchi.exe
ascii wide             -> yangilovchi.exe, admin-skript.ps1
VSSADMIN nocase yo'q   -> -
VSSADMIN nocase        -> yangilovchi.exe, admin-skript.ps1
fullword www.mydomain.com   -> yo'q
fullword www.my-domain.com  -> mos
```

Bir xil so'z, to'rt xil natija. `yangilovchi.exe` satrni 2 baytli ko'rinishda saqlaydi, shuning uchun oddiy ascii qoida uni ko'rmaydi. Aksincha, admin skripti oddiy matn. Windows fayllarida ikkala ko'rinish uchraydi, shuning uchun `ascii wide` ko'p ishlatiladi. `nocase` yo'qligi ham jim bo'shliq: qoida xato bermaydi, shunchaki topmaydi.

### Fayl turi sharti va ishlatilmagan string

```soc run
const q = `rule bajariluvchi_va_soya {
  strings:
    $v = "vssadmin" ascii wide nocase
    $u = "http://" ascii wide
  condition:
    uint16(0) == 0x5A4D and filesize < 2MB and $v and #u >= 1
}
rule matndagi_soya {
  strings:
    $v = "vssadmin" ascii wide nocase
  condition:
    $v and not uint16(0) == 0x5A4D
}`;
for (const f of soc.yara.samples()) {
  console.log(`${f.name.padEnd(18)} ${soc.yara.scan(q, f.bytes).map((m) => m.rule).join(", ") || "-"}`);
}
try {
  soc.yara.compile(`rule x { strings: $a = "abc" $b = "def" condition: $a }`);
} catch (e) {
  console.log((e as Error).message);
}
```
```text
hisobot.txt        -
varaqa.docm        -
yangilovchi.exe    bajariluvchi_va_soya
admin-skript.ps1   matndagi_soya
soc.yara: x: $b condition'da ishlatilmagan
```

`uint16(0) == 0x5A4D` bir xil so'zli ikki faylni ajratdi. Ikki qoidaga bo'lish ham foydali: bajariluvchi fayldagi belgi yuqori jiddiylikda, matndagisi (skript, hujjat, runbook) pastroq. Oxirgi qator: ishlatilmagan string kompilyatsiyada rad etiladi.

`MZ` boshlanishi haqiqiy PE degani emas. Hujjatdagi to'liqroq misol `uint32(uint32(0x3C)) == 0x00004550` ni ham tekshiradi, ya'ni PE imzosini. Bizning soxta namunada u yo'q.

### Mashq: qoidani toraytirish

```soc run
function qoida(): string {
  // TODO: hozir admin skriptini ham ushlaydi
  return `rule soya_ochirish {
  strings:
    $v = "vssadmin" ascii wide nocase
  condition:
    $v
}`;
}

for (const f of soc.yara.samples()) console.log(f.name, soc.yara.scan(qoida(), f.bytes).length);
```
```soc test
const b = (t: string) => Uint8Array.from(t, (c) => c.charCodeAt(0));
const w = (t: string) => Uint8Array.from([...t].flatMap((c) => [c.charCodeAt(0), 0]));
const birlash = (...p: Uint8Array[]) => Uint8Array.from(p.flatMap((x) => [...x]));
const n = (data: Uint8Array) => soc.yara.scan(qoida(), data).length;
const f = (nom: string) => soc.yara.samples().find((s) => s.name === nom)!.bytes;
check("yangilovchi mos", () => n(f("yangilovchi.exe")) === 1);
check("admin skripti mos emas", () => n(f("admin-skript.ps1")) === 0);
check("toza hisobot va hujjat mos emas", () => n(f("hisobot.txt")) === 0 && n(f("varaqa.docm")) === 0);
check("katta harfli wide ham topiladi", () => n(birlash(b("MZ"), w("VSSADMIN.EXE Delete Shadows"))) === 1);
check("MZ'siz qo'llanma matni mos emas", () => n(b("qo'llanma: vssadmin delete shadows xavfli")) === 0);
check("faqat list buyrug'i mos emas", () => n(birlash(b("MZ"), b("vssadmin list shadows"))) === 0);
```

### Sinov jadvali

Qoidani topshirishdan oldin qisqa jadval to'ldiring. Avtoparkdagi soya nusxa qoidasi uchun u shunday ko'rinadi:

| Sinov | Kutilgan | Nima tekshiriladi |
|---|---|---|
| Hodisadagi namunaga o'xshash soxta fayl | mos | qoida umuman ishlaydi |
| Xuddi shu fayl, boshqa registr va 2 baytli matn | mos | modifikatorlar yetarli |
| Administrator skripti | mos emas | qonuniy ish ushlanmaydi |
| Xavfni tasvirlagan hujjat yoki runbook | mos emas | matn va dastur farqlanadi |
| Toza korpus | 0 yoki izohlangan | yolg'on moslik darajasi |

Jadvaldagi har qator qoida o'zgarganda qayta yurgiziladi. Sinov namunalari sifatida haqiqiy zararli fayl emas, kerakli belgilarni takrorlaydigan zararsiz baytlar yozing: ularni repozitoriyda xavfsiz saqlash mumkin va boshqa jamoa a'zosi ishonch bilan ishga tushira oladi.

## Qachon qo'llamaslik kerak

**Xatti-harakatni fayl qoidasi bilan almashtirmang.** Diskda fayl qoldirmaydigan yoki qonuniy vositalardan foydalanadigan faoliyatni YARA ko'rmaydi; bu jarayon va log qoidalari ishi (15-dars).

**Siqilgan, shifrlangan yoki o'ralgan tarkibga umid qilmang.** Qoida faqat o'ziga berilgan baytlarni ko'radi. Arxiv ichini yoki xotirani ko'rish uchun vosita va jarayon qo'llab-quvvatlashi kerak.

**Yakka hash o'rniga YARA yozib, barcha muammoni hal qildim deb o'ylamang.** Naqsh ham eskiradi: yangi variant boshqa satr ishlatishi mumkin.

**Sinamagan qoidani to'g'ridan-to'g'ri bloklashga qo'ymang.** Yolg'on moslik qonuniy dasturni karantinga olib, ishni to'xtatishi mumkin. Avval kuzatish rejimi.

**Shubhali namunani o'z kompyuteringizda "sinab ko'rmang".** Topilgan haqiqiy faylni ishga tushirmang; u bilan ishlash alohida, izolyatsiyalangan jarayon va ruxsat talab qiladi.

## Amalda nima qilish kerak

- Har qoidaga `meta` da muallif, sana, maqsad, manba hodisa va jiddiylik yozing.
- Kamida ikki mustaqil belgi va imkon bo'lsa fayl turi yoki o'lcham sharti.
- Zararli test va toza korpus ustida sinab, natijani saqlang.
- Qoidalarni repozitoriyda versiyalang, review'dan o'tkazing (35-dars).
- Keng skanerlashdan oldin tezligini kichik to'plamda o'lchang.
- Moslik topilsa, faylni o'zgartirmang: hash'ini yozib, saqlang va hodisa jarayoniga bering.

## Xulosa

- YARA fayl tarkibini tekshiradi; moslik naqsh borligini bildiradi, zararlilik isboti emas.
- `ascii`, `wide`, `nocase` tanlovi qoida nimani ko'rishini hal qiladi.
- Fayl turi va bir necha belgini birlashtirish yolg'on mosliklarni kamaytiradi.
- Toza korpusda sinov majburiy.
- Laboratoriya YARA'ning kichik qismi: real vositada tekshirmasdan qoidani ishga qo'ymang.
