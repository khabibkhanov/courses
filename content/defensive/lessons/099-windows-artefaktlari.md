---
n: 99
slug: windows-artefaktlari
title: "Windows artefaktlari: registry, Prefetch, Amcache va $MFT"
summary: "Windows'da 'dastur ishga tushganmi' degan savolga registry, Prefetch, Amcache, $MFT va SRUM qanday javob beradi va nimani isbotlamaydi. Laboratoriyada FILETIME qiymatlarini o'qiysiz, phishing izidagi dalillarni yig'asiz va artefaktlardan xulosa chiqaradigan, lekin ortiqcha da'vo qilmaydigan funksiya yozasiz."
duration: 50
sources:
  - id: ms-prefetch
    note: "Prefetch mavzusidagi Microsoft hujjati (xperf prefetch hisoboti); fayl tuzilishi libyal hujjatidan olingan"
  - id: libyal-prefetch
    note: "Fayl nomi shakli (NOM-HASH.pf), run count, 26-versiyadan sakkiztagacha oxirgi ishga tushirish vaqti, FILETIME UTC, Windows 10 da siqilgan"
  - id: ms-mft
    note: "Har fayl uchun MFT yozuvi, o'chirilgan fayl yozuvi bo'sh deb belgilanadi va qayta ishlatilishi mumkin"
  - id: ms-registry-hives
    note: "Hive tushunchasi, foydalanuvchi profili hive'i, .log tranzaksiya fayllari"
  - id: attack-t1547-001
    note: "Run kalitidagi dastur foydalanuvchi kirganda ishga tushishi va persistence sifatida ko'rinishi"
  - id: ms-srum
    note: "SRUDB.dat joylashuvi, Network Data Usage jadvalida ilova, foydalanuvchi, yuborilgan va qabul qilingan baytlar"
quiz:
  - q: "`YANGILOVCHI.EXE-1A2B3C4D.pf` Prefetch papkasida bor, run count 2. Qaysi xulosa asosli?"
    options:
      - "Dasturni kim va qaysi argument bilan ishga tushirgani"
      - "Shu nomli dastur ishga tushirilgan, kim va nima uchun esa noma'lum"
      - "Fayl faqat yuklab olingan: run count yuklab olishlar sonini bildiradi, ishga tushirishni emas"
      - "Dastur zararli ekani isbotlandi: Prefetch faqat shubhali dasturlar uchun yaratiladi"
    answer: 1
    explain: "Prefetch nom, hash, ishga tushirishlar soni va vaqtlarni saqlaydi. Foydalanuvchi va buyruq satri u yerda yo'q, zararlilik esa fayl tahliliga bog'liq."
  - q: "Serverda `.pf` fayli topilmadi. Dastur ishlamaganmi?"
    options:
      - "Ha: Prefetch har bir ishga tushirishni yozadi"
      - "Ha: serverda `.pf` yo'qligi yetarli dalil"
      - "Yo'q: Prefetch o'chiq yoki fayl o'chirilgan bo'lishi mumkin"
      - "Yo'q: dastur ishlab, `.pf` faylini o'zi o'chirgan"
    answer: 2
    explain: "Artefakt yo'qligi ko'p sababga ega. Javob uchun process yaratilishi logi (4688, Sysmon 1) va EDR ham qaraladi, lekin ular ham o'chiq bo'lishi mumkin."
  - q: "Amcache'da `yangilovchi.exe` yozuvi bor. Eng ehtiyotkor xulosa?"
    options:
      - "Fayl tizimda qayd etilgan, ishga tushgani isbotlanmagan"
      - "Foydalanuvchi faylni kamida bir marta ishga tushirgan, chunki Amcache faqat bajarilganni yozadi"
      - "Fayl hozir ham diskda o'zgarmay turibdi"
      - "Fayl imzosi tekshirilib tasdiqlangan"
    answer: 0
    explain: "Amcache inventar turidagi yozuv: mavjudlik haqida. Bajarilganlik uchun Prefetch yoki process hodisasi kerak."
  - q: "Run kalitining LastWrite vaqti 05:16:20. Bu nimani aytadi?"
    options:
      - "Qiymatdagi dastur 05:16:20 da ishga tushib, ishlashda davom etgan"
      - "Aynan shu qiymat o'sha paytda qo'shilgan va keyin tegilmagan"
      - "Kompyuter shunda yoqilgan va `Run` dagi dasturlar o'qilgan"
      - "Shu kalitdagi biror narsa oxirgi marta o'sha paytda o'zgargan"
    answer: 3
    explain: "Vaqt kalit darajasida saqlanadi. Sysmon 13 kabi hodisa qaysi qiymat va qaysi process yozganini beradi."
  - q: "SRUM `chrome.exe` uchun 2 GB yuborilganini ko'rsatdi. Ma'lumot qayerga ketgan?"
    options:
      - "Brauzer jarayoni bo'lgani uchun Google serverlariga, ya'ni bu oddiy sinxronlash"
      - "SRUM manzilni saqlamaydi: proxy, DNS va flow loglaridan aniqlanadi"
      - "Hujumchiga: katta hajm yetarli isbot"
      - "Hech qayerga: bu faqat lokal kesh"
    answer: 1
    explain: "Network Data Usage jadvali ilova, foydalanuvchi, interfeys va bayt sonini beradi, manzil esa yo'q."
  - q: "O'chirilgan faylning MFT yozuvini topmadingiz. Qaysi izoh to'g'ri?"
    options:
      - "Fayl bo'lmagan: MFT yozuvlari abadiy"
      - "MFT yozuvi faqat papkalar uchun ochiladi"
      - "Yozuv boshqa faylga qayta ishlatilgan bo'lishi mumkin"
      - "Disk shikastlangan: sog'lom NTFS o'chirilgan fayl yozuvini hech qachon yo'qotmaydi"
    answer: 2
    explain: "Microsoft: o'chirilganda MFT yozuvi bo'sh deb belgilanadi va qayta ishlatilishi mumkin."
task:
  title: "Artefaktlardan ehtiyotkor xulosa"
  prompt: |
    `conclude(items)` funksiyasini yozing. `items` - `{ kind }` ro'yxati, `kind`: `prefetch`, `process-event` (4688 yoki Sysmon 1), `amcache`, `mft`, `run-key`, `srum`. Eng kuchli dalilga qarab bitta natija qaytaring, tartib bilan:

    1. `"bajarilgan"`: `prefetch` yoki `process-event` bor;
    2. `"faollik-izi"`: `srum` bor (ilova tarmoq yoki resurs sarflagan);
    3. `"mavjud-bolgan"`: `amcache` yoki `mft` bor;
    4. `"sozlangan"`: faqat `run-key`;
    5. `"noma'lum"`: hech narsa yo'q.

    Hech qachon "bajarilmagan" qaytarmang.
  lang: ts
  starter: |
    type Ev = { kind: "prefetch" | "process-event" | "amcache" | "mft" | "run-key" | "srum" };

    function conclude(items: Ev[]): string {
      // TODO: eng kuchli dalilga qarab natija bering
      return items.length ? "bajarilgan" : "noma'lum";
    }

    console.log(conclude([{ kind: "amcache" }, { kind: "run-key" }]));
    console.log(conclude([{ kind: "mft" }, { kind: "prefetch" }]));
  solution: |
    type Ev = { kind: "prefetch" | "process-event" | "amcache" | "mft" | "run-key" | "srum" };

    function conclude(items: Ev[]): string {
      const has = (...kinds: string[]) => items.some((i) => kinds.includes(i.kind));
      if (has("prefetch", "process-event")) return "bajarilgan";
      if (has("srum")) return "faollik-izi";
      if (has("amcache", "mft")) return "mavjud-bolgan";
      if (has("run-key")) return "sozlangan";
      return "noma'lum";
    }

    console.log(conclude([{ kind: "amcache" }, { kind: "run-key" }]));
    console.log(conclude([{ kind: "mft" }, { kind: "prefetch" }]));
  solutionNotes: |
    - Tartib dalil kuchidan: bajarilish belgisi mavjudlik va sozlashdan ustun.
    - SRUM ilova faolligini ko'rsatadi, lekin ishga tushirish soni va buyruq satri yo'q, shuning uchun alohida daraja.
    - Run kaliti faqat niyatni (sozlashni) ko'rsatadi.
    - Yo'qlik "noma'lum": hech bir artefakt bajarilmaganini isbotlamaydi.
  checklist:
    - "Prefetch yoki process hodisasi bajarilgan deb chiqadi"
    - "Amcache va MFT yolg'iz bajarilgan demaydi"
    - "Run kaliti yolg'iz sozlangan"
    - "bo'sh ro'yxatda noma'lum"
---

## Muammo

`ws-117` da shubhali `yangilovchi.exe` topildi. Rahbar bitta savol beradi: "U ishga tushganmi?" Tahlilchi Amcache'da yozuv ko'radi va "ha" deydi. Boshqasi `.pf` faylini topa olmaydi va "yo'q" deydi. Ikkalasi ham artefakt nima va nimani ko'rsatishini aralashtirgan. Noto'g'ri "ha" keraksiz choralarga, noto'g'ri "yo'q" esa hujumni o'tkazib yuborishga olib keladi.

Bu dars savolni bo'lib beradi: fayl **bor bo'lganmi**, **sozlanganmi**, **ishga tushganmi**, **nima qilganmi**. Har artefakt bittasiga javob beradi.

## Asosiy g'oya

### Besh artefakt

| Artefakt | Qayerda | Nimani ko'rsatadi | Nimani ko'rsatmaydi |
|---|---|---|---|
| Registry `Run` kaliti | `...\CurrentVersion\Run` (`HKLM` yoki foydalanuvchi hive'i) | Kirishda ishga tushirish sozlangan | Ishlaganini |
| Prefetch | `C:\Windows\Prefetch\NOM-HASH.pf` | Ishga tushgan, soni, oxirgi vaqtlar | Kim va qaysi argument bilan |
| Amcache | `C:\Windows\AppCompat\Programs\Amcache.hve` | Dastur inventarga tushgan | Ishga tushganini (yakka o'zi) |
| `$MFT` | NTFS volume | Fayl yozuvi va vaqtlari | Yozuv qayta ishlatilgan bo'lsa, eski fayl |
| SRUM | `C:\Windows\System32\sru\SRUDB.dat` | Ilova bo'yicha yuborilgan va qabul qilingan baytlar | Manzil va mazmun |

Bu jadval tekshirishni boshlash uchun. Versiya va sozlamalar har artefakt xatti-harakatini o'zgartiradi, shuning uchun o'z muhitingizdagi Windows versiyasida sinab ko'ring.

## Chuqurroq: har biri haqida

### Registry va Run kaliti

**Hive** - kalitlar, kichik kalitlar va qiymatlar to'plami, diskda alohida fayllar bilan. Har foydalanuvchi profili uchun alohida hive (`HKEY_USERS` ostida) bor. Yonida `.log` tranzaksiya fayllari turadi: ular yo'qotilsa yoki hisobga olinmasa, so'nggi o'zgarishlar ko'rinmasligi mumkin, shuning uchun hive'ni yig'ganda ularni ham oling.

`Run` kaliti ostidagi qiymatlar foydalanuvchi kirganda dasturni ishga tushiradi (ATT&CK `T1547.001`). Himoyachi uchun bu persistence inventari joyi (55-dars). Kalitning **LastWrite** vaqti kalit darajasida: qaysi qiymat o'zgarganini o'zi aytmaydi. Qiymatni kim yozganini Sysmon 13 kabi hodisa ko'rsatadi.

### Prefetch

Prefetch Windows dastur ishga tushishini tezlashtirish uchun yaratadigan fayllar. libyal hujjati bo'yicha nom bajariladigan fayl nomi (29 belgigacha qisqartirilgan) va yo'ldan hisoblanadigan hash'dan iborat: `NOM-HASH.pf`. Ichida run count va oxirgi ishga tushirish vaqti bor; 26-format versiyasidan sakkiztagacha vaqt, birinchisi eng yangi. Vaqtlar FILETIME, UTC. Windows 10 dan fayl siqilgan holda saqlanadi, demak o'qish uchun mos vosita kerak.

Cheklovlar: Prefetch serverlarda yoki ayrim sozlamalarda yoqilmagan bo'lishi mumkin, fayl o'chirilgan bo'lishi mumkin. Bir nom uchun turli hash'li ikki `.pf` esa odatda turli yo'ldan ishga tushganini bildiradi va e'tiborga loyiq.

### Amcache va SRUM

Amcache ilovalar mosligi uchun yuritiladigan registry formatidagi fayl; unda dasturlar haqidagi inventar yozuvlari bo'ladi. Bu dars manbalarida uning rasmiy tavsifi yo'q va maydonlari versiyaga qarab farq qilishi mumkin, shuning uchun undan faqat "fayl tizimda qayd etilgan" darajasida xulosa chiqaring va o'z versiyangizda sinab ko'ring.

SRUM (System Resource Usage Monitor) ma'lumotni ESE bazasida saqlaydi. Network Data Usage jadvalida ilova va foydalanuvchi identifikatori hamda `BytesSent` va `BytesRecvd` bor. Bu exfiltration savolida hajm beradi (49-dars), ammo manzil emas. U uchun proxy, DNS va flow kerak.

### $MFT

NTFS'da har fayl uchun kamida bitta MFT yozuvi bor, fayl o'chirilsa yozuv bo'sh deb belgilanadi va qayta ishlatilishi mumkin (Microsoft). `$SI` va `$FN` vaqtlari 97-darsda ko'rildi. MFT fayl mavjudligi va vaqtini beradi, bajarilganlikni emas.

### Eng kuchli manba: hodisalar

Agar audit yoqilgan bo'lsa, `4688` yoki Sysmon `1` to'g'ridan-to'g'ri process yaratilishini, ota processni va (sozlanganda) buyruq satrini beradi (14 va 15-darslar). Artefaktlar asosan shu loglar yo'q yoki yetishmayotganda to'ldiruvchi dalil.

### Dalillarni bir vaqt chizig'iga qo'yish

Artefaktlar vaqtlari turlicha ma'noga ega va ularni bir ustunga yozish chalkashtiradi. Hisobotda har vaqt nomi bilan yoziladi:

| Vaqt | Manba | Ma'nosi |
|---|---|---|
| `$SI` yaratilgan | MFT | Ko'rsatiladigan yaratilish, o'zgartirilgan bo'lishi mumkin |
| `$FN` yaratilgan | MFT | Ikkinchi, mustaqilroq yaratilish vaqti |
| LastWrite | registry kaliti | Kalitdagi oxirgi o'zgarish |
| Last run time | Prefetch | Ishga tushirish vaqtlari |
| Hodisa vaqti | 4688 yoki Sysmon 1 | Process yaratilgan lahza |
| SRUM yozuv vaqti | SRUM | Sarf o'lchangan oraliq belgisi |

Masalan, `$FN` 05:16:18, registry LastWrite 05:16:20 bo'lsa, fayl avval paydo bo'lib, keyin avtomatik ishga tushirishga qo'shilgani mantiqiy ko'rinadi. Bu xulosa, fakt emas: ikki vaqt yonma-yon turishi sabab-oqibatni isbotlamaydi, uni Sysmon 13 dagi yozgan process beradi.

### Qarorga aylantirish

Artefakt savolga javob bergach, navbatdagi qadam o'zgaradi. "Bajarilgan" bo'lsa, faylning tarmoq va persistence faoliyatini qidirish, boshqa hostlarda shu hash'ni tekshirish va severity'ni qayta baholash (85-dars). "Sozlangan, bajarilmagan ko'rinadi" bo'lsa, ham persistence yozuvini olib tashlash va nima uchun yozilganini aniqlash kerak: keyingi kirishda u ishga tushadi. "Faqat mavjud" bo'lsa, fayl qanday kelganini (pochta, brauzer, ulanish) va boshqa qurilmalarda borligini qidiring.

"Noma'lum" ham qaror talab qiladi. Manbalar yo'qligi sababli javob berib bo'lmasa, severity'ni pasaytirmang: xavfsiz taxmin qiling, masalan akkaunt parolini almashtirish va hostni kuzatuvda saqlash. Bunday qarorning narxi va asosi yozilsin, keyin yetishmagan manbani yoqish vazifasi ochilsin (94-dars).

### Artefaktni yig'ish va vositani tekshirish

Windows ishlab turganda registry hive'lari va `$MFT` band yoki himoyalangan bo'ladi, shuning uchun oddiy nusxalash ishlamaydi yoki yarim natija beradi. Forensik vosita yoki disk image ustida ishlash kerak (96-dars). Vositani tanlaganda uch narsani tekshiring: qaysi Windows versiyalarini qo'llaydi, natijada vaqtlarni UTC'da beradimi va xom qiymatni ham ko'rsatadimi. Xom qiymat (masalan FILETIME soni) bo'lsa, shubhali sana chiqqanda qayta hisoblab ko'rish mumkin.

Vosita natijasi ham talqin. Ikki vosita bir artefaktdan turli ro'yxat yoki turli vaqt ko'rsatsa, farqni yozing va asl baytlarga qayting. Muhim xulosani bitta vositaning bitta ustuniga qurmang. Sinov hostida ma'lum dasturni ma'lum vaqtda ishga tushirib, vosita nima ko'rsatishini oldindan bilib olish arzon va ishonchli tekshiruv.

### Keng qamrov: boshqa hostlarda qidirish

Bitta stansiyada topilgan artefakt savolni kengaytiradi: yana kimda bor? Buning uchun har hostdan image olish shart emas. EDR yoki inventar vositasi orqali aniq belgilarni so'rang: fayl hash'i, `Run` qiymati nomi, `.pf` fayl nomining boshlanishi. Har belgining kuchi har xil. Hash eng aniq, lekin fayl bir bayt o'zgarsa topilmaydi. Nom oson o'zgaradi va qonuniy dasturga to'g'ri kelishi mumkin. Registry qiymati esa persistence'ning o'zini ko'rsatadi.

Qidiruv natijasini o'qishda qamrovni unutmang. "Boshqa hostda topilmadi" jumlasi faqat so'rov yetib borgan va artefakti bor hostlarga tegishli. Shuning uchun natija uch son bilan yoziladi: nechta host tekshirildi, nechtasida topildi, nechtasidan javob yoki ma'lumot olinmadi. Uchinchi son nol bo'lmasa, scoping hali tugamagan (85-dars). Server rolidagi hostlarda Prefetch bo'lmasligi mumkinligini hisobga olib, ularda process yaratish loglari va EDR tarixiga ko'proq tayaning.

## Misol: dalillarni yig'ish

> **Ta'lim maqsadida.** Phishing'dan keyingi persistence izi bu yerda sintetik Windows loglarida ko'rsatiladi. Tizimga ruxsatsiz yozuv kiritish Jinoyat kodeksining 278-4-moddasiga tushishi mumkin (kurs talqini); artefaktlarda shaxsga doir ma'lumot bor, ularni vakolat doirasida yig'ing (O'RQ-547, 10-modda, kurs talqini). Batafsil: 2-dars.

`soc.forensics.artifacts` yuqoridagi jadvalning kod ko'rinishi: undan chegaralarni chiqaramiz. Avval phishing ssenariysida shu fayl haqida qaysi hodisalar borligini ko'ramiz.

```soc run
const day = soc.day({ date: "2026-03-03", seed: 7, scenarios: ["phishing-endpoint"] });
const hits = day.of("sysmon").filter((e) => /yangilovchi/i.test(JSON.stringify(e.data)));
console.log(`Sysmon'da 'yangilovchi' eslangan hodisa: ${hits.length}`);
for (const e of hits) console.log(`${e.time.slice(11, 19)} EventID ${soc.field(e, "EventID")} ${String(soc.field(e, "Image")).split("\\").pop()}`);
console.log(`process yaratilishi (ID 1): ${hits.filter((e) => soc.field(e, "EventID") === 1 && /yangilovchi/i.test(String(soc.field(e, "Image")))).length}`);
for (const a of soc.forensics.artifacts.slice(0, 3)) console.log(`${a.name} isbotlamaydi: ${a.not}`);
```

```text
Sysmon'da 'yangilovchi' eslangan hodisa: 1
05:16:20 EventID 13 powershell.exe
process yaratilishi (ID 1): 0
Prefetch isbotlamaydi: kim ishga tushirgani va buyruq satri; o'chirilgan yoki yo'q bo'lishi (server, sozlama) ishlamaganini bildirmaydi
Amcache isbotlamaydi: dastur ishga tushganini o'z-o'zidan isbotlamaydi
Run kaliti isbotlamaydi: qiymat ishlaganini; LastWrite qaysi qiymat o'zgarganini aytmaydi
```

Sysmon'da fayl nomi bitta hodisada uchraydi: `powershell.exe` uni `Run` kalitiga yozgan (ID 13). Shu faylning o'zi uchun process yaratilishi (ID 1) yo'q. Demak bu loglar bo'yicha to'g'ri gap "ishga tushirish sozlangan", "ishga tushgan" emas. Qoida o'tkazib yuborganmi, hodisa yozilmaganmi yoki fayl haqiqatan ishlamaganmi - buni Prefetch, EDR yoki boshqa manba aniqlaydi. Model loglari to'liq emasligi mumkin, real hostda ham shunday.

Endi modeldagi bir necha Prefetch vaqtini FILETIME'dan o'qiymiz. Vaqtlar sinov uchun qo'lda yasalgan.

```soc run
const F = soc.forensics;
const runs = ["2026-03-03T05:16:25.1000000Z", "2026-03-03T05:40:02.5000000Z"].map((t) => F.toFiletime(t));
console.log("YANGILOVCHI.EXE-1A2B3C4D.pf, run count: 2");
for (const ft of runs) console.log(`  ${ft} -> ${F.filetime(ft)}`);
console.log(`Toshkent: ${soc.time.local(soc.time.parse(F.filetime(runs[1]).slice(0, 19) + "Z"))}`);
console.log(`0 FILETIME -> ${F.filetime("0")}`);
```

```text
YANGILOVCHI.EXE-1A2B3C4D.pf, run count: 2
  134169885851000000 -> 2026-03-03T05:16:25.1000000Z
  134169900025000000 -> 2026-03-03T05:40:02.5000000Z
Toshkent: 2026-03-03 10:40:02
0 FILETIME -> 1601-01-01T00:00:00.0000000Z
```

FILETIME 1601-yildan 100 ns birliklarda sanaydi, shuning uchun nol qiymat 1601-yilni beradi: artefaktda bunday "vaqt" odatda to'ldirilmagan maydon. Vaqtni hisobotda UTC'da yozing, mahalliy ko'rinishni faqat o'quvchi uchun qo'shing.

### Mashq: artefaktlardan ehtiyotkor xulosa

Funksiya dalil kuchiga qarab gapirsin, yo'qlikdan "bo'lmagan" degan xulosa chiqarmasin.

```soc run
type Ev = { kind: "prefetch" | "process-event" | "amcache" | "mft" | "run-key" | "srum" };

function conclude(items: Ev[]): string {
  // TODO: eng kuchli dalilga qarab natija bering
  return items.length ? "bajarilgan" : "noma'lum";
}

console.log(conclude([{ kind: "amcache" }, { kind: "run-key" }]));
console.log(conclude([{ kind: "mft" }, { kind: "prefetch" }]));
```

```soc test
const c = (...kinds: any[]) => conclude(kinds.map((kind) => ({ kind })));
check("Amcache va Run kaliti bajarilganlik emas", () => c("amcache", "run-key") === "mavjud-bolgan");
check("Prefetch bajarilgan", () => c("mft", "prefetch") === "bajarilgan");
check("process hodisasi bajarilgan", () => c("process-event") === "bajarilgan");
check("faqat Run kaliti sozlangan", () => c("run-key") === "sozlangan");
check("SRUM faollik izi", () => c("srum", "amcache") === "faollik-izi");
check("hech narsa yo'q", () => c() === "noma'lum");
```

## Qachon qo'llamaslik kerak

**Artefaktni log o'rniga qo'ymang.** Process auditi yoqilgan joyda asosiy manba hodisalar; artefakt ularni tasdiqlaydi yoki bo'shliqni to'ldiradi.

**Bitta artefaktdan niyat chiqarmang.** Prefetch dastur ishlaganini ko'rsatishi mumkin, uni kim va nima uchun ishga tushirganini emas.

**Ishlab turgan tizimda ko'p artefaktni o'qish izni o'zgartiradi.** Nusxa olib, ustida ishlang (96-dars).

**Boshqa foydalanuvchi hive'ini keraksiz ochmang.** Unda shaxsiy ma'lumot bor.

**Versiyani tekshirmasdan format talqin qilmang.** Windows yangilanishi artefakt tuzilishini o'zgartirishi mumkin; vosita versiyasini hisobotga yozing.

## Amalda nima qilish kerak

- Process yaratish auditini va buyruq satrini yoqing, bu artefaktlarga qaramlikni kamaytiradi;
- triage to'plamiga hive'lar (va `.log` fayllari), Prefetch, Amcache, `$MFT` va SRUM bazasini qo'shing;
- hisobotda har da'vo yonida uni beradigan artefaktni yozing: "mavjud bo'lgan (Amcache)", "ishga tushgan (Prefetch)";
- artefakt yo'qligini "noma'lum" deb yozing;
- o'z OS versiyangizda bitta sinov dasturini ishga tushirib, qaysi artefakt paydo bo'lishini hujjatlang.

## Xulosa

- Mavjudlik, sozlash va bajarilish uch xil da'vo, har biri alohida dalil talab qiladi.
- Prefetch bajarilganlik uchun kuchli, lekin yo'qligi hech narsani isbotlamaydi.
- Amcache va `$MFT` faylning bo'lganini, SRUM hajmni, Run kaliti sozlamani ko'rsatadi.
- Vaqt FILETIME va UTC'da; nol qiymat ko'pincha bo'sh maydon.
- Keyingi dars xotira nusxasidagi processlarni tahlil qiladi.
