---
n: 110
slug: postmortem
title: "Postmortem: blameless tahlil va contributing factor'lar"
summary: "Incident tugagach nima qilinadi: blameless postmortem. SRE kitobi bo'yicha postmortem nima uchun yoziladi, qaysi hodisalar uni majburiy qiladi (foydalanuvchiga ko'rinadigan uzilish, ma'lumot yo'qolishi, on-call aralashuvi, uzoq tiklanish, qo'lda aniqlangan nosozlik), blameless tamoyil va uning tuzoqlari, SRE kitobi va Workbook namunasidagi tuzilma (xulosa, ta'sir, sabablar, trigger, hal qilish, aniqlash, action item'lar, nima yaxshi ketdi, nima yomon, qayerda omad kelgan, vaqt chizig'i). Yagona 'root cause' o'rniga contributing factor'lar to'plami, action item'larning turlari (prevent, detect, mitigate, process), egasi, muddati va tracker'i. Laboratoriyada incident ta'siri Prometheus hisoblagichlaridan olinadi, har factor action item bilan yopilganmi tekshiriladi, 12 postmortem teglar bo'yicha tahlil qilinib takrorlanuvchi sabablar topiladi, action item'lar gigiena bo'yicha tekshiriladi."
duration: 60
sources:
  - id: sre-postmortem
    note: "15-bob: postmortem falsafasi, blameless tamoyil, qachon yoziladi (user-visible downtime, ma'lumot yo'qolishi, on-call aralashuvi, uzoq tiklanish, qo'lda aniqlash), ko'rib chiqish va ulashish"
  - id: sre-workbook
    note: "Postmortem Culture bobi (yomon va yaxshi postmortem namunalari, action item'larni yopishni rag'batlantirish, shablon va trend tahlili) hamda Example Postmortem (bo'limlar: Summary, Impact, Root Causes, Trigger, Resolution, Detection, Action Items, Lessons Learned, Timeline)"
quiz:
  - q: "Postmortem'da quyidagi ta'riflardan qaysi biri blameless tamoyilga mos? (incident: worker yangi versiyada REDIS_HOST o'qiydi, production'da esa REDIS_URL berilgan)"
    options:
      - "Sababi: Dilnoza deploy oldidan qaysi konfiguratsiya chiqayotganini tekshirmagan"
      - "Sababi: review paytida reviewer konfiguratsiya nomlari mos kelmasligini ko'rmagan"
      - "Nom mos kelmasligini start, staging va CI'da hech narsa tekshirmaydi"
      - "Sababi: yangi muhandislarga trening yetmagan, shuning uchun deploy qilgan odam adashgan"
    answer: 2
    explain: "Blameless tamoyil odamni emas, tizimdagi bo'shliqni sabab sifatida yozadi: qaysi tekshiruv yo'q edi va nima odamning xatosini incident'ga aylantirdi. Dilnozani tilga olgan javob odamni aybdor qiladi, reviewer haqidagi javob ham bitta odamga qaytadi, trening haqidagi javob esa isbotsiz farazga tayanadi va yana odamga ishora qiladi. SRE kitobi postmortem'ni individual yoki jamoani ayblamasdan sabablarni topishga qaratadi."
  - q: "Postmortem 5 ta contributing factor topdi (F1-F5) va 4 ta action item yozdi. Jadvalga qarasangiz F5 (incident e'lon qilish page'dan 12 daqiqa keyin bo'lgan, IC yo'q edi) hech bir item bilan yopilmagan. To'g'ri qaror qaysi?"
    options:
      - "F5 ga item yozish yoki sababi bilan ongli ravishda qabul qilinganini qayd etish"
      - "F5 ni e'tiborsiz qoldirish, chunki asosiy sabab F1 topilib, unga item yozilgan"
      - "F5 ni jadvaldan o'chirish, chunki u odamlar xatosi va blameless hujjatga kirmaydi"
      - "Mavjud 4 ta item'ni F5 ga qayta bog'lash, shunda jadvalda bo'sh qator qolmaydi"
    answer: 0
    explain: "Contributing factor'lar to'plamida har biri yo action item bilan yopiladi, yo ongli ravishda 'qabul qilindi' deb sababi bilan yoziladi. Jim qolib ketgan factor keyingi incident'da yana chiqadi. 'Asosiy sabab F1' degan fikr yagona root cause illyuziyasi: TTM'ga F5 ham ta'sir qilgan. F5 jarayon bo'shlig'i, odam aybi emas, uni o'chirish blameless tamoyilni noto'g'ri tushunish."
  - q: "Postmortem'dagi action item: 'Keyingi safar deploy paytida ehtiyotkor bo'lamiz'. Bu nimasi bilan yomon va uni qanday tuzatish kerak?"
    options:
      - "Yomon emas: u jamoaning niyatini qayd etadi va blameless tamoyilga mos keladi"
      - "Faqat muddati yo'q: matnni saqlab, aniq sana qo'shilsa, yaxshi item bo'ladi"
      - "Faqat kuzatuvda yo'q: matnni o'zgarishsiz tracker'ga ko'chirish kifoya"
      - "Tekshirib bo'lmaydi: uni egasi va muddati bor aniq o'zgarish qilish kerak"
    answer: 3
    explain: "Yaxshi action item tekshiriladigan: kimdir, muddatgacha, aniq o'zgarish qiladi va uni tugaganmi yo'qmi deb ayta olamiz. 'Ehtiyotkor bo'lish' odamning diqqatiga tayanadi, shuning uchun kechasi 03:00 da ham ishonchli emas. Muddat yoki tracker yolg'iz yetmaydi: matn o'zi tekshirib bo'lmaydigan bo'lsa, item yopilganda ham hech narsa o'zgarmaydi."
  - q: "SRE kitobiga ko'ra qaysi hodisalar postmortem'ni odatda majburiy qiladi?"
    options:
      - "Har bir alert yoki page, hatto foydalanuvchi ta'sirlanmagan va aralashuv bo'lmagan bo'lsa ham"
      - "Ko'rinadigan uzilish, ma'lumot yo'qolishi, on-call aralashuvi, uzoq tiklanish yoki qo'lda aniqlash"
      - "Faqat shartnomadagi SLA buzilib, mijozga to'lov qaytarish majburiyati paydo bo'lgan holatlar"
      - "Faqat mijozlar rasman shikoyat qilgan holatlar, chunki ta'sir shikoyat bilan o'lchanadi"
    answer: 1
    explain: "Kitob shu mezonlarni sanaydi: foydalanuvchiga ko'rinadigan downtime, har qanday ma'lumot yo'qolishi, on-call muhandis aralashuvi, tiklanish uzoq davom etgani va monitoring ishlamagani (qo'lda aniqlash). Har page uchun postmortem yozish jamoani charchatadi va sifatini tushiradi. Faqat SLA buzilganda yozish ko'p o'rgatadigan 'deyarli' holatlarni o'tkazib yuboradi."
  - q: "12 ta postmortem tahlilida har chorak median tiklanish vaqti 30-51 daqiqa atrofida turibdi, lekin teglar 'config-drift' 6 ta incident'da uchraydi. Qaysi xulosa to'g'ri?"
    options:
      - "Hammasi yaxshi: median o'zgarmagani tizim barqarorligini ko'rsatadi"
      - "Median tushguncha kutish kerak, chunki teglar qo'lda qo'yilgani uchun ishonchsiz"
      - "config-drift takrorlanuvchi tizimli sabab: umumiy yechim kerak"
      - "Postmortem'lar foyda bermayapti: ularni to'xtatib, faqat MTTR'ni kuzatish kerak"
    answer: 2
    explain: "Tiklanish vaqti incident qanchalik tez tuzatilganini o'lchaydi, bir xil sabab qaytayotganini emas. Teglar bo'yicha sanash takrorlanuvchi factor'larni ochadi: 12 dan 9 incident oldin uchragan sababni takrorlagan. Bu holda har incident'ni alohida yopish emas, takrorlanuvchi sababga umumiy yechim kerak. Postmortem'larni to'xtatish aksincha ma'lumot manbasini yo'qotadi."
  - q: "Postmortem shablonidagi 'qayerda omadimiz keldi' (where we got lucky) bo'limi nimaga kerak?"
    options:
      - "Zarar faqat tasodif tufayli kichik qolgan joylarni topib, ularni ham tuzatish"
      - "Incident paytida yaxshi ishlagan odamlarni nomma-nom maqtab, rag'batlantirish"
      - "Xatosi kichik oqibat bergan odamni aniqlab, unga qo'shimcha trening berish"
      - "Tashqi hisobotda incident'ni yengil ko'rsatib, mijozlar xavotirini kamaytirish"
    answer: 0
    explain: "SRE kitobi namunasi 'nima yaxshi ketdi', 'nima yomon ketdi' va 'qayerda omad keldi' bo'limlarini ajratadi. Omad: masalan, xato dam olish kuni kechasi bo'lgani uchun foydalanuvchilar kam edi. Keyingi safar omad bo'lmasligi mumkin, shuning uchun bu holatlar ham tuzatiladi. Maqtash va aybdorni topish bu bo'limning maqsadi emas."
task:
  title: "Action item gigienasi va takrorlanuvchi factor'lar"
  prompt: |
    Uchta funksiya yozing:

    - `problems(item, today)` - action item muammolari kodlari ro'yxati (shu tartibda): `no-owner` (egasi yo'q), `multi-owner` (egalari bittadan ko'p), `no-due` (muddat yo'q), `no-tracker` (tracker raqami yo'q), `vague` (matnda "ehtiyotkor", "diqqatli" yoki "e'tiborli" so'zlaridan biri bor, harf registri farq qilmaydi), `overdue` (yopilmagan, muddati bor va `today`dan oldin; sanalar `"YYYY-MM-DD"` matni, matn sifatida solishtiriladi). Toza item uchun bo'sh ro'yxat.
    - `closureRate(items)` - yopilgan item'lar ulushi, 0 dan 1 gacha; bo'sh ro'yxatda 0.
    - `repeatedFactors(pms)` - kamida ikkita ALOHIDA postmortem'da uchragan teglar: `[{ tag, n }]`, `n` kamayish tartibida, teng bo'lsa `tag` alifbo tartibida. Bir postmortem'dagi takroriy teg bir marta sanaladi.

    Starter faqat egasi yo'qligini tekshiradi, yopilish ulushi o'rniga sonni beradi, teglarni esa postmortem'lar bo'yicha emas, umumiy takrorlanishi bo'yicha sanaydi va barchasini qaytaradi.
  lang: ts
  starter: |
    type Item = { id: string; text: string; owners: string[]; due: string | null; tracker: string | null; done: boolean };
    type PM = { id: string; tags: string[] };

    // Action item muammolari (kodlar): "no-owner", "multi-owner", "no-due", "no-tracker", "vague", "overdue".
    // vague: matnda "ehtiyotkor", "diqqatli" yoki "e'tiborli" so'zlari bor.
    // overdue: yopilmagan (done=false), due sanasi bor va today'dan oldin (sanalar "YYYY-MM-DD", matn sifatida solishtiriladi).
    function problems(item: Item, today: string): string[] {
      // TODO
      const out: string[] = [];
      if (item.owners.length === 0) out.push("no-owner");
      return out;
    }

    // Yopilgan item'lar ulushi: yopilgan / jami, 0..1 (bo'sh ro'yxatda 0).
    function closureRate(items: Item[]): number {
      // TODO
      return items.length;
    }

    // Kamida ikkita ALOHIDA postmortem'da uchragan teglar: [{ tag, n }], n kamayish, teng bo'lsa tag alifbo tartibida.
    function repeatedFactors(pms: PM[]): { tag: string; n: number }[] {
      // TODO
      const all = pms.flatMap((p) => p.tags);
      return [...new Set(all)].map((tag) => ({ tag, n: all.filter((t) => t === tag).length }));
    }

    const items: Item[] = [
      { id: "A1", text: "start'da konfiguratsiyani tekshirish", owners: ["dilnoza"], due: "2026-12-20", tracker: "OPS-412", done: true },
      { id: "A2", text: "deploy paytida ehtiyotkor bo'lish", owners: [], due: null, tracker: null, done: false },
    ];
    console.log(items.map((a) => [a.id, problems(a, "2026-12-30")]));
    console.log("yopilish:", closureRate(items));
    console.log(repeatedFactors([{ id: "PM-1", tags: ["config-drift", "config-drift"] }, { id: "PM-2", tags: ["capacity"] }]));
  solution: |
    type Item = { id: string; text: string; owners: string[]; due: string | null; tracker: string | null; done: boolean };
    type PM = { id: string; tags: string[] };

    // Action item muammolari (kodlar): "no-owner", "multi-owner", "no-due", "no-tracker", "vague", "overdue".
    // vague: matnda "ehtiyotkor", "diqqatli" yoki "e'tiborli" so'zlari bor.
    // overdue: yopilmagan (done=false), due sanasi bor va today'dan oldin (sanalar "YYYY-MM-DD", matn sifatida solishtiriladi).
    function problems(item: Item, today: string): string[] {
      const out: string[] = [];
      if (item.owners.length === 0) out.push("no-owner");
      if (item.owners.length > 1) out.push("multi-owner");
      if (!item.due) out.push("no-due");
      if (!item.tracker) out.push("no-tracker");
      if (/ehtiyotkor|diqqatli|e'tiborli/i.test(item.text)) out.push("vague");
      if (!item.done && item.due && item.due < today) out.push("overdue");
      return out;
    }

    // Yopilgan item'lar ulushi: yopilgan / jami, 0..1 (bo'sh ro'yxatda 0).
    function closureRate(items: Item[]): number {
      return items.length === 0 ? 0 : items.filter((a) => a.done).length / items.length;
    }

    // Kamida ikkita ALOHIDA postmortem'da uchragan teglar: [{ tag, n }], n kamayish, teng bo'lsa tag alifbo tartibida.
    function repeatedFactors(pms: PM[]): { tag: string; n: number }[] {
      const n = new Map<string, number>();
      for (const p of pms) for (const t of new Set(p.tags)) n.set(t, (n.get(t) ?? 0) + 1);
      return [...n].filter(([, c]) => c >= 2).map(([tag, c]) => ({ tag, n: c })).sort((a, b) => b.n - a.n || a.tag.localeCompare(b.tag));
    }

    const items: Item[] = [
      { id: "A1", text: "start'da konfiguratsiyani tekshirish", owners: ["dilnoza"], due: "2026-12-20", tracker: "OPS-412", done: true },
      { id: "A2", text: "deploy paytida ehtiyotkor bo'lish", owners: [], due: null, tracker: null, done: false },
    ];
    console.log(items.map((a) => [a.id, problems(a, "2026-12-30")]));
    console.log("yopilish:", closureRate(items));
    console.log(repeatedFactors([{ id: "PM-1", tags: ["config-drift", "config-drift"] }, { id: "PM-2", tags: ["capacity"] }]));
  solutionNotes: |
    - Muammo kodlari alohida, bir-biriga bog'liq emas tekshiruvlar: bitta item bir vaqtda `no-due`, `no-tracker` va `vague` bo'lishi mumkin. `overdue` esa `done` va `due` ga bog'liq: yopilgan item muddatidan o'tgan bo'lsa ham muammo emas.
    - Sanalar `YYYY-MM-DD` ko'rinishida bo'lgani uchun oddiy matn solishtirish to'g'ri tartib beradi, `Date` ob'ektiga aylantirish shart emas (vaqt zonasi xatolari ham chiqmaydi).
    - `repeatedFactors` da bir postmortem'dagi bir xil teg bir marta sanalishi kerak: `new Set(p.tags)`. Aks holda bitta incident'dagi ikki teg 'takrorlanish' bo'lib ko'rinadi.
    - Saralashda ikkilamchi kalit (`a.tag.localeCompare(b.tag)`) natijani barqaror va takrorlanuvchi qiladi.
  checklist:
    - "Har muammo kodi alohida shart bilan tekshiriladi, toza item uchun bo'sh ro'yxat"
    - "overdue faqat yopilmagan va muddati o'tgan item uchun"
    - "closureRate bo'sh ro'yxatda 0 qaytaradi"
    - "Teglar postmortem'lar bo'yicha (Set) sanaladi, n >= 2 filtri va ikki kalitli saralash"
---

## Muammo

109-darsdagi dushanba tuni incident'i tugadi: 03:40 da xatolar normaga tushdi, IC kanalni yopdi. Ertasi kuni jamoa yig'ilishda bir narsada kelishdi: "worker 2.4 noto'g'ri konfiguratsiya bilan chiqdi, buni Dilnoza deploy qilgan edi, keyingi safar ehtiyotkor bo'lamiz". Bitta qator hujjatga yozildi, hamma tarqaldi.

Uch hafta o'tib shunga o'xshash incident bo'ldi: boshqa servis, boshqa muhandis, lekin sabab o'sha: konfiguratsiya nomi muhitlar orasida farq qildi. "Ehtiyotkor bo'lamiz" yordam bermadi, chunki u hech narsani o'zgartirmagan edi: start'da hech narsa tekshirilmaydi, staging production'dan farq qiladi, readiness probe Redis'ni ko'rmaydi. Dilnoza esa endi deploy'dan qo'rqadi va keyingi safar muammoni topsa, hammaga aytishdan oldin ikki marta o'ylaydi.

Bu ikkita alohida muammo. Birinchisi: **sabab yagona odam yoki yagona xato** deb yozildi, tizimdagi bo'shliqlar esa ko'rinmay qoldi. Ikkinchisi: **xulosa tekshiriladigan ishga aylanmadi**: egasi, muddati va yopilganini ko'rsatuvchi belgi yo'q. Postmortem shu ikkalasini tuzatadi: incident'dan o'rganadigan, tekshiriladigan hujjat.

## Asosiy g'oya

### Postmortem nima va qachon yoziladi

**Postmortem** incident tugagach yoziladigan yozma tahlil: nima bo'ldi, ta'siri qanday edi, nega bo'ldi va nima o'zgartiriladi. SRE kitobi uning maqsadini uch narsada ko'radi: incident hujjatlashtirilgan bo'lsin, barcha contributing sabablar tushunilgan bo'lsin va takrorlanish ehtimolini yoki ta'sirini kamaytiradigan samarali choralar kelishilgan bo'lsin.

Kitob postmortem'ni odatda majburiy qiladigan hodisalarni sanaydi: foydalanuvchiga ko'rinadigan downtime yoki sifat pasayishi, har qanday ma'lumot yo'qolishi, on-call muhandis aralashuvi (rollback, trafikni boshqa joyga yo'naltirish), tiklanish belgilangan chegaradan uzoq davom etgani va monitoring ishlamagani (muammo qo'lda aniqlangani). Jamoa bu mezonlarga o'zi bir narsa qo'sha oladi, masalan error budget'ning ma'lum ulushidan ko'pi sarflangan bo'lsa (107-dars). Har page uchun postmortem yozilmaydi: sifat soniga qaraganda muhimroq.

### Blameless: odam emas, tizim

SRE kitobining asosiy tamoyili: postmortem **blameless**, ya'ni sabablarni yakka odamni yoki jamoani ayblamasdan topadi. Mantiq oddiy. Odamlar yaxshi niyat bilan, o'zlariga ma'lum narsaga tayanib ishlaydi. Agar xato qilgan odam jazolansa, keyingi safar u xatoni yashiradi yoki aytmaydi, jamoa esa ma'lumot yo'qotadi. Agar tizim bitta odamning bitta noto'g'ri harakati bilan buzila olsa, bu tizimning kamchiligi: keyingi odam ham xuddi shunday qiladi.

Blameless "hech kim javobgar emas" degani emas. Javobgarlik boshqa joyga ko'chadi: sabab uchun emas, tuzatish uchun. Egasi aniq action item'lar bor, ularni bajarish nazorat qilinadi. Ikkinchi tuzoq: "inson xatosi" ni sabab sifatida yozish. Bu tugatuvchi javob emas, savol boshlanishi: nima uchun tizim shu xatoni ushlay olmadi? Uchinchi tuzoq: odam ismini yashirib, lavozimi yoki jamoasini yozish ("deploy qilgan SRE") hamma uchun baribir bitta odamni bildiradi.

Workbook'dagi Postmortem Culture bobi buni yomon va yaxshi postmortem namunalari bilan ko'rsatadi: yomonida odamlar va ularning "e'tiborsizligi" sababga aylangan, yaxshisida esa tizim va jarayon bo'shliqlari yozilgan va bu bo'shliqlarga egasi bor choralar berilgan. Bobning yana bir fikri: jamoa action item'larni yopishni rag'batlantirishi kerak, aks holda postmortem yozish foydasiz marosimga aylanadi.

### Tuzilma

Kitob va Workbook namunasi bo'limlarga bo'linadi. Quyida namunadagi bo'limlar (nomlari ingliz tilida, chunki jamoalar shu nomlarni ishlatadi) va ularga shu dars incident'idan misol:

| Bo'lim | Nimani yozadi | Misol |
|---|---|---|
| Summary | 2-3 gap: nima, qancha, qanday tuzatildi | worker 2.4 Redis'ga ulana olmadi, ingest-api 45 daqiqa xato berdi, rollback bilan tuzatildi |
| Impact | foydalanuvchi va SLO ta'siri, raqamlar bilan | 84 ming xato so'rov, 30 kunlik budjetning 32.4% i |
| Root Causes | contributing factor'lar to'plami | quyida |
| Trigger | incident'ni aynan nima boshladi | 02:05 deploy: worker 2.4 |
| Resolution va Detection | qanday tuzatildi, qanday aniqlandi | rollback; ErrorBudgetBurn page'i 12 daqiqa kech |
| Action Items | tur, egasi, tracker | quyida |
| Lessons Learned | nima yaxshi ketdi, nima yomon, qayerda omad keldi | |
| Timeline | vaqt chizig'i | 109-dars jadvali |

Namuna action item'larni turlarga ajratadi: mitigate, prevent, process va other; har item'ga egasi va tracker raqami (bug) yoziladi. Lessons Learned uch savolga bo'linadi: nima yaxshi ketdi, nima yomon ketdi va qayerda omadimiz keldi. Uchinchisi eng kam o'ylanadigan: zarar kichik bo'lib qoldi, lekin tizim shunday loyihalangani uchun emas, tasodif tufayli. Masalan, xato yakshanba kechasi bo'ldi, hamma foydalanuvchilar uxlayotgan edi. Keyingi safar bunday omad bo'lmasligi mumkin.

### Contributing factor'lar, "root cause" emas

"Root cause" atamasining muammosi: u yagona asosiy sabab bor degan taassurot beradi. Haqiqiy incident'lar odatda bir nechta shart bir vaqtda to'g'ri kelganda sodir bo'ladi. Namunadagi incident beshta shartdan iborat edi: konfiguratsiya nomi mos kelmadi (trigger), staging'da bu ko'rinmadi (yashirin kamchilik, latent), health check Redis'ni tekshirmadi (aniqlash), rollback runbook'i eskirgan (mitigation) va IC kech e'lon qilindi (jarayon). Ularning bittasi yo'q bo'lsa incident yo bo'lmasdi, yo qisqa bo'lardi. **Contributing factor'lar** shu to'plamni yozadi.

Odatiy "5 Whys" usuli shu yerda ham yordam beradi, ham xavfli: chiziqli zanjir bitta tarmoqdan boradi va birinchi qulay javobda ("kimdir xato qildi") to'xtab qoladi. Zanjirning har qadamida "yana nima bu shartni mumkin qildi" deb so'rab, tarmoqlarni yig'ish to'g'riroq. Factor'larni turlarga ajratish ham yordam beradi: trigger, latent (yashirin) kamchilik, aniqlash, mitigation va jarayon. Har turda alohida savol bor: nima boshladi, nima uni yashirdi, nega kech bildik, nega uzoq tuzatdik, jamoa qanday ishladi.

### Action item'lar

Postmortem qiymati uning action item'larida. Shu kurs uchun to'rt tur ishlatamiz (SRE namunasidagi mitigate/prevent/process turlariga aniqlashni alohida qo'shdik): **prevent** (shart takrorlanmasin), **detect** (takrorlansa tezroq bilaylik), **mitigate** (takrorlansa ta'sirni kamaytiraylik) va **process** (jamoa ishlashini tuzataylik). Yaxshi action item'ning besh belgisi:

- bitta aniq o'zgarish: "start'da REDIS_URL yo'q bo'lsa jarayon ishga tushmasin", "ehtiyotkor bo'lish" emas;
- bitta egasi (jamoa emas): ikki kishi bir item'ni "birga" qilsa, ko'pincha hech kim qilmaydi;
- muddat;
- tracker'dagi raqam (ticket), postmortem hujjatidan tashqarida kuzatiladi;
- tekshiriladigan natija: tugaganini ko'rsa bo'ladi.

Va har contributing factor kamida bitta item bilan yopilishi yoki ongli ravishda "qabul qilindi" deb sababi bilan yozilishi kerak. Shuningdek, hamma factor uchun to'liq tuzatish shart emas: xarajat foydadan ko'p bo'lsa, risk qabul qilinadi, lekin yozib.

### Ko'rib chiqish va ulashish

SRE kitobi ko'rib chiqilmagan postmortem hech yozilmagan bilan teng deb hisoblaydi: qoralama jamoa va rahbariyat tomonidan ko'rilib, keyin ulashilishi kerak. Amalda: voqeadan keyin bir-ikki hafta ichida (xotira hali yangi, lekin hissiyot sovigan), qoralamani kengroq auditoriyaga ko'rsatib, o'qigan odamlardan "bu tushunarlimi, action item'lar yetarlimi" deb so'rash. Ulashish boshqa jamoalarga ham foyda: ularda xuddi shunday latent kamchilik bo'lishi mumkin.

## Chuqurroq: ta'sir, takrorlanish va mexanizmlar

**Ta'sirni raqam bilan yozish.** "Biroz xato bo'ldi" o'rniga Prometheus hisoblagichlaridan olingan raqam: nechta so'rov xato berdi, nechta jami, bu 30 kunlik error budget'ning necha foizi. 107-dars formulasi shu yerda ishlaydi: xato so'rovlar sonini budjet sig'imiga bo'lamiz. Raqam severity'ni asoslaydi va qaror (release'larni sekinlatish, 107-dars policy'si) shu raqamga tayanadi.

**Takrorlanish.** Bitta postmortem'ni o'qish foydali, lekin eng katta qiymat ularni **birga** tahlil qilishda: teglar bo'yicha sanalsa, qaysi sabab qaytayotgani ochiladi. Tiklanish vaqtining medianini kuzatish buni ko'rsatmaydi: incident'lar tez tuzatilsa ham, bir xil sabab qaytaverishi mumkin. Workbook ham shablonlar va trend tahlilini tilga oladi: jamoa postmortem'larni yig'adi va ulardan umumiy kuchsiz joylarni qidiradi.

**Ish rag'bati.** Action item'lar yopilmasa, postmortem maqsadiga yetmaydi. Jamoa uchun foydali ko'rsatkichlar: muddati o'tgan item'lar soni, yopilish ulushi, postmortem va action item orasidagi o'rtacha yopilish vaqti. Ko'rsatkichni maqsadga aylantirish (masalan "100% yopilsin") ham xavfli: jamoa muhim bo'lmagan, oson item'larni yozadi, 1-darsdagi "metrika maqsadga aylansa buziladi" ogohlantirishi shu yerda ham ishlaydi.

## Misol: ta'sirdan takrorlanishgacha

Haqiqiy asbob bu darsda shart emas. Hamma ma'lumot laboratoriya modelida, lekin raqamlar real postmortem'dagidek ishlatiladi. Birinchi blok: Impact bo'limi. 109-dars incident'ini (02:07 dan 02:52 gacha 30% xato, keyin 03:40 gacha 1% qoldiq) Prometheus hisoblagichlariga aylantiramiz va `increase()` bilan ta'sirni hisoblaymiz.

```ops run
// Incident: 02:07-02:52 gacha worker Redis'ga ulana olmadi, ingest-api 5xx; rollback 02:52. Vaqt soniyada, 02:00 = 0.
const START = 7 * 60, MIT = 52 * 60, END = 3 * 3600;
const errFrac = (t: number) => (t >= START && t < MIT ? 0.3 : t >= MIT && t < 100 * 60 ? 0.01 : 0.0002);
const db = new ops.prom.TSDB();
db.add("http_requests_total", { job: "ingest-api", code: "200" }, ops.prom.gen.counter({ start: 0, end: END, step: 15, seed: 1, rate: (t) => 100 * (1 - errFrac(t)) }));
db.add("http_requests_total", { job: "ingest-api", code: "500" }, ops.prom.gen.counter({ start: 0, end: END, step: 15, seed: 2, rate: (t) => 100 * errFrac(t) }));
const q = (expr: string, t: number) => (ops.prom.query(db, expr, t) as any).result[0].value[1] as number;
const failed = q('sum(increase(http_requests_total{code="500"}[3h]))', END);
const total = q("sum(increase(http_requests_total[3h]))", END);
const budgetRequests = 0.001 * 100 * 30 * 86400; // 99.9% SLO, 30 kun, 100 rps
ops.table([
  { ko_rsatkich: "xato so'rovlar (3 soat)", qiymat: Math.round(failed) },
  { ko_rsatkich: "jami so'rovlar", qiymat: Math.round(total) },
  { ko_rsatkich: "xato ulushi", qiymat: `${(100 * failed / total).toFixed(2)}%` },
  { ko_rsatkich: "30 kunlik budjetdan", qiymat: `${(100 * failed / budgetRequests).toFixed(1)}%` },
]);
```

```text
 ko_rsatkich             | qiymat
-------------------------+---------
 xato so'rovlar (3 soat) | 84065
 jami so'rovlar          | 1076757
 xato ulushi             | 7.81%
 30 kunlik budjetdan     | 32.4%
```

Impact bo'limi uchun tayyor raqamlar: 84 065 xato so'rov, 7.81% xato ulushi (uch soatlik oynada, bu ayni daqiqalardagi 30% emas, butun oyna bo'yicha o'rtacha), va 30 kunlik budjetdan 32.4%. Oxirgi raqam 109-darsda `ops.slo.simulate` bergan qiymat bilan mos: ikkala yo'l ham bir xil kattalikni hisoblaydi. Bitta incident bir oylik budjetning uchdan birini yedi, shuning uchun u severity va postmortem majburiyatini asoslaydi.

Ikkinchi blok: Root Causes va Action Items orasidagi bog'lanish. Har contributing factor'ni turi bilan yozamiz, action item'larni ular bilan bog'laymiz va qaysi factor yopilmay qolganini ko'ramiz.

```ops run
// Contributing factor'lar (sabablar to'plami) va action item'lar: har factor kamida bitta item bilan yopilganmi?
type Kind = "trigger" | "latent" | "detection" | "mitigation" | "process";
const factors: { id: string; kind: Kind; text: string }[] = [
  { id: "F1", kind: "trigger", text: "worker 2.4 Redis manzilini REDIS_HOST dan o'qiydi, production'da REDIS_URL berilgan" },
  { id: "F2", kind: "latent", text: "staging Redis manzilini default qiymatdan oladi: xato staging'da ko'rinmadi" },
  { id: "F3", kind: "detection", text: "worker /healthz Redis'ni tekshirmaydi, faqat jarayon tirikligini" },
  { id: "F4", kind: "mitigation", text: "rollback runbook'i eskirgan, deploy 21 daqiqa qo'lda tasdiq kutdi" },
  { id: "F5", kind: "process", text: "incident page'dan 12 daqiqa keyin e'lon qilindi, IC yo'q edi" },
];
const items = [
  { id: "A1", fix: ["F1"], type: "prevent", text: "konfiguratsiyani start'da tekshirish: REDIS_URL yo'q bo'lsa jarayon ishga tushmaydi" },
  { id: "A2", fix: ["F2"], type: "prevent", text: "staging'ni production bilan bir xil konfiguratsiya sxemasida ishga tushirish" },
  { id: "A3", fix: ["F3"], type: "detect", text: "worker readiness probe'iga Redis ping qo'shish" },
  { id: "A4", fix: ["F1", "F3"], type: "detect", text: "worker xato metrikasi va alert'i (redis_connect_errors_total)" },
  { id: "A5", fix: ["F4"], type: "mitigate", text: "rollback uchun bitta buyruq va avtomatik tasdiq (kanary xato bo'lsa)" },
];
const rows = factors.map((f) => {
  const cover = items.filter((a) => a.fix.includes(f.id));
  return { factor: f.id, tur: f.kind, "action item": cover.map((a) => a.id).join(",") || "-", "item turlari": cover.map((a) => a.type).join(",") || "-" };
});
ops.table(rows);
const uncovered = factors.filter((f) => !items.some((a) => a.fix.includes(f.id)));
console.log("yopilmagan factor'lar:", uncovered.map((f) => `${f.id} (${f.kind}): ${f.text}`));
```

```text
 factor | tur        | action item | item turlari
--------+------------+-------------+----------------
 F1     | trigger    | A1,A4       | prevent,detect
 F2     | latent     | A2          | prevent
 F3     | detection  | A3,A4       | detect,detect
 F4     | mitigation | A5          | mitigate
 F5     | process    | -           | -
yopilmagan factor'lar: [
  "F5 (process): incident page'dan 12 daqiqa keyin e'lon qilindi, IC yo'q edi"
]
```

Beshta factor'dan to'rttasi action item bilan yopilgan, F1 va F3 ikkitadan item bilan (F1: prevent va detect, F3: ikkalasi detect). Yopilmagan faqat F5: jarayon bo'shlig'i, incident e'lon qilish va IC tayinlash. Bunday bo'shliq texnik tuzatish bilan yopilmaydi: ko'pincha e'lon mezonlari va navbatchi uchun "IC chaqirish" skripti (109-dars) kerak. Postmortem uchun foydali qoida shu jadvalning o'zi: factor yopilmagan bo'lsa, yo item yoziladi yo "qabul qilindi" deb sababi bilan yoziladi.

Uchinchi blok: ko'p postmortem'ni birga tahlil qilish. 12 postmortem, har birida factor teglari va tiklanish davomiyligi (daqiqada). Qaysi sabab takrorlanadi va median tiklanish vaqti buni ko'rsatadimi?

```ops run
// 12 postmortem: factor teglari va tiklanish davomiyligi. Qaysi sabab takrorlanadi?
const pm = [
  { id: "PM-01", month: 1, mins: 38, tags: ["config-drift", "no-canary"] },
  { id: "PM-02", month: 1, mins: 12, tags: ["slow-detection"] },
  { id: "PM-03", month: 2, mins: 95, tags: ["config-drift", "stale-runbook"] },
  { id: "PM-04", month: 3, mins: 22, tags: ["capacity"] },
  { id: "PM-05", month: 4, mins: 51, tags: ["config-drift", "slow-detection"] },
  { id: "PM-06", month: 5, mins: 17, tags: ["no-canary"] },
  { id: "PM-07", month: 6, mins: 140, tags: ["stale-runbook", "slow-detection"] },
  { id: "PM-08", month: 7, mins: 33, tags: ["config-drift"] },
  { id: "PM-09", month: 8, mins: 20, tags: ["capacity"] },
  { id: "PM-10", month: 9, mins: 64, tags: ["config-drift", "stale-runbook"] },
  { id: "PM-11", month: 10, mins: 15, tags: ["slow-detection"] },
  { id: "PM-12", month: 11, mins: 47, tags: ["config-drift"] },
];
const count = new Map<string, number>();
for (const p of pm) for (const t of new Set(p.tags)) count.set(t, (count.get(t) ?? 0) + 1);
ops.table([...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([tag, n]) => ({ factor_tegi: tag, "incident soni": n })));
const seen = new Set<string>();
let repeats = 0;
for (const p of pm) { if (p.tags.some((t) => seen.has(t))) repeats++; p.tags.forEach((t) => seen.add(t)); }
console.log(`takroriy incident (oldin ko'ringan factor): ${repeats}/${pm.length}`);
const med = (xs: number[]) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
for (const [name, from, to] of [["1-chorak", 1, 3], ["2-chorak", 4, 6], ["3-chorak", 7, 9], ["4-chorak", 10, 12]] as [string, number, number][]) {
  const xs = pm.filter((p) => p.month >= from && p.month <= to).map((p) => p.mins);
  console.log(name, "incident:", xs.length, "median TTR:", med(xs), "daq");
}
```

```text
 factor_tegi    | incident soni
----------------+---------------
 config-drift   | 6
 slow-detection | 4
 stale-runbook  | 3
 capacity       | 2
 no-canary      | 2
takroriy incident (oldin ko'ringan factor): 9/12
1-chorak incident: 4 median TTR: 30 daq
2-chorak incident: 3 median TTR: 51 daq
3-chorak incident: 3 median TTR: 33 daq
4-chorak incident: 2 median TTR: 31 daq
```

`config-drift` 12 ta postmortem'ning 6 tasida uchraydi, `slow-detection` 4 tasida. 12 incident'dan 9 tasida kamida bitta factor oldin ham ko'ringan edi. Median tiklanish vaqti esa har chorakda 30-51 daqiqa atrofida aylanadi va bu hikoyani ko'rsatmaydi: jamoa har incident'ni "o'rtacha tezlikda" tuzatdi, lekin bir sabab qaytaveradi. Demak, `config-drift` uchun bitta incident'ga emas, tizimga qaratilgan (masalan, konfiguratsiya sxemasini tekshirish va muhitlarni bir xillashtirish) action item kerak. Oldingi item'lar nega ishlamagani ham savol: ular yopilmaganmi, noto'g'ri yozilganmi yoki bir xil sababni boshqa nom bilan tuzatganmi.

To'rtinchi blok: action item'lar gigienasi. Mashqda shu hisobni o'zingiz yozasiz, hozir esa tayyor funksiya namunadagi oltita item'ni tekshiradi.

```ops run
type Item = { id: string; text: string; owners: string[]; due: string | null; tracker: string | null; done: boolean };
const today = "2026-12-30";
const items: Item[] = [
  { id: "A1", text: "worker start'ida REDIS_URL borligini tekshirish", owners: ["dilnoza"], due: "2026-12-20", tracker: "OPS-412", done: true },
  { id: "A2", text: "deploy paytida ehtiyotkor bo'lish", owners: [], due: null, tracker: null, done: false },
  { id: "A3", text: "readiness probe'ga Redis ping qo'shish", owners: ["javlon"], due: "2026-12-18", tracker: "OPS-413", done: false },
  { id: "A4", text: "rollback uchun bitta buyruq va avtomatik tasdiq", owners: ["dilnoza", "sardor"], due: "2027-01-15", tracker: "OPS-414", done: false },
  { id: "A5", text: "staging konfiguratsiyasini production sxemasiga moslash", owners: ["sardor"], due: "2027-01-31", tracker: null, done: false },
  { id: "A6", text: "runbook'ni yangilash", owners: ["javlon"], due: "2026-12-10", tracker: "OPS-409", done: true },
];
function problems(a: Item): string[] {
  const out: string[] = [];
  if (a.owners.length === 0) out.push("no-owner");
  if (a.owners.length > 1) out.push("multi-owner");
  if (!a.due) out.push("no-due");
  if (!a.tracker) out.push("no-tracker");
  if (/ehtiyotkor|diqqatli|e'tiborli/i.test(a.text)) out.push("vague");
  if (!a.done && a.due && a.due < today) out.push("overdue");
  return out;
}
ops.table(items.map((a) => ({ item: a.id, holat: a.done ? "yopilgan" : "ochiq", muammolar: problems(a).join(", ") || "toza" })));
const done = items.filter((a) => a.done).length;
const clean = items.filter((a) => problems(a).length === 0).length;
console.log(`yopilish: ${done}/${items.length} (${Math.round((100 * done) / items.length)}%), toza item: ${clean}/${items.length}`);
```

```text
 item | holat    | muammolar
------+----------+-------------------------------------
 A1   | yopilgan | toza
 A2   | ochiq    | no-owner, no-due, no-tracker, vague
 A3   | ochiq    | overdue
 A4   | ochiq    | multi-owner
 A5   | ochiq    | no-tracker
 A6   | yopilgan | toza
yopilish: 2/6 (33%), toza item: 2/6
```

Oltita item'dan faqat ikkitasi yopilgan va ikkitasi to'liq toza. `A2` bu darsning boshidagi "ehtiyotkor bo'lamiz": egasi, muddati, tracker'i yo'q va matn tekshirib bo'lmaydi. `A3` aniq va egasi bor, lekin muddati o'tib ketgan: yaxshi yozilgan item ham kuzatilmasa unutiladi. `A4` ikki egasi bor, shuning uchun har ikkisi ikkinchisi qiladi deb o'ylashi mumkin. `A5` tracker'siz: hujjatdan tashqarida hech kim ko'rmaydi. Shu tekshiruvlarni postmortem review paytida avtomatik qilish mumkin: tracker hook'i yoki oddiy skript.

### Mashq: action item gigienasi va takrorlanuvchi factor'lar

Yuqoridagi tekshiruvni to'liq yozing: `problems(item, today)`, `closureRate(items)` va `repeatedFactors(pms)`. Starter faqat egasi yo'qligini tekshiradi, yopilish ulushi o'rniga item sonini beradi, teglarni esa postmortem'lar bo'yicha emas, umumiy takrorlanishi bo'yicha sanaydi.

```ops run
type Item = { id: string; text: string; owners: string[]; due: string | null; tracker: string | null; done: boolean };
type PM = { id: string; tags: string[] };

// Action item muammolari (kodlar): "no-owner", "multi-owner", "no-due", "no-tracker", "vague", "overdue".
// vague: matnda "ehtiyotkor", "diqqatli" yoki "e'tiborli" so'zlari bor.
// overdue: yopilmagan (done=false), due sanasi bor va today'dan oldin (sanalar "YYYY-MM-DD", matn sifatida solishtiriladi).
function problems(item: Item, today: string): string[] {
  // TODO
  const out: string[] = [];
  if (item.owners.length === 0) out.push("no-owner");
  return out;
}

// Yopilgan item'lar ulushi: yopilgan / jami, 0..1 (bo'sh ro'yxatda 0).
function closureRate(items: Item[]): number {
  // TODO
  return items.length;
}

// Kamida ikkita ALOHIDA postmortem'da uchragan teglar: [{ tag, n }], n kamayish, teng bo'lsa tag alifbo tartibida.
function repeatedFactors(pms: PM[]): { tag: string; n: number }[] {
  // TODO
  const all = pms.flatMap((p) => p.tags);
  return [...new Set(all)].map((tag) => ({ tag, n: all.filter((t) => t === tag).length }));
}

const items: Item[] = [
  { id: "A1", text: "start'da konfiguratsiyani tekshirish", owners: ["dilnoza"], due: "2026-12-20", tracker: "OPS-412", done: true },
  { id: "A2", text: "deploy paytida ehtiyotkor bo'lish", owners: [], due: null, tracker: null, done: false },
];
console.log(items.map((a) => [a.id, problems(a, "2026-12-30")]));
console.log("yopilish:", closureRate(items));
console.log(repeatedFactors([{ id: "PM-1", tags: ["config-drift", "config-drift"] }, { id: "PM-2", tags: ["capacity"] }]));
```

```ops test
const it = (o: Partial<Item>): Item => ({ id: "X", text: "chek", owners: ["ali"], due: "2027-01-10", tracker: "OPS-1", done: false, ...o });
check("toza item'da muammo yo'q", () => problems(it({}), "2026-12-30").length === 0);
check("egasi, muddat, tracker: no-owner, multi-owner, no-due, no-tracker", () => {
  const a = problems(it({ owners: [] }), "2026-12-30"), b = problems(it({ owners: ["ali", "vali"] }), "2026-12-30");
  const c = problems(it({ due: null, tracker: null }), "2026-12-30");
  return a.includes("no-owner") && !a.includes("multi-owner") && b.includes("multi-owner") && !b.includes("no-owner") &&
    c.includes("no-due") && c.includes("no-tracker") && !c.includes("overdue");
});
check("vague: 'diqqatli' va 'e'tiborli' so'zlari ham", () =>
  problems(it({ text: "Keyingi safar diqqatli bo'lamiz" }), "2026-12-30").includes("vague") &&
  problems(it({ text: "e'tiborli bo'lish" }), "2026-12-30").includes("vague") &&
  !problems(it({ text: "readiness probe qo'shish" }), "2026-12-30").includes("vague"));
check("overdue faqat yopilmagan item'da", () =>
  problems(it({ due: "2026-12-01" }), "2026-12-30").includes("overdue") &&
  !problems(it({ due: "2026-12-01", done: true }), "2026-12-30").includes("overdue") &&
  !problems(it({ due: "2026-12-30" }), "2026-12-30").includes("overdue"));
check("closureRate: 3 tadan 1 yopilgan, bo'sh ro'yxat 0", () =>
  Math.abs(closureRate([it({ done: true }), it({}), it({})]) - 1 / 3) < 1e-9 && closureRate([]) === 0);
check("repeatedFactors: faqat ikki xil postmortem'da uchragan, tartiblangan", () => {
  const r = repeatedFactors([
    { id: "a", tags: ["z-tag", "x", "x"] }, { id: "b", tags: ["z-tag", "q"] }, { id: "c", tags: ["q", "z-tag"] }, { id: "d", tags: ["x"] },
  ]);
  return JSON.stringify(r) === JSON.stringify([{ tag: "z-tag", n: 3 }, { tag: "q", n: 2 }, { tag: "x", n: 2 }].sort((a, b) => b.n - a.n || a.tag.localeCompare(b.tag)));
});
```

## Qachon qo'llamaslik kerak

- **Har page uchun postmortem yozmang.** Mezonlar (foydalanuvchi ta'siri, ma'lumot yo'qolishi, on-call aralashuvi, uzoq tiklanish, qo'lda aniqlash) shu uchun. Kichik nosozlikka qisqa yozuv yoki ticket yetadi, aks holda jamoa postmortem'dan charchaydi va sifat tushadi.
- **Blameless'ni "hech kim javobgar emas" deb tushunmang.** Qasddan buzish, xavfsizlik qoidasini ongli ravishda aylanib o'tish yoki xatoni yashirish alohida masala va postmortem emas, boshqa jarayonda ko'riladi. Postmortem tizim kamchiligini topadi.
- **Bitta "root cause" ga majburlamang.** Beshta factor bo'lsa beshtasini yozing. Sabab sifatida "inson xatosi" yoki "e'tiborsizlik" yozish tahlilni to'xtatadi: shuni sabab qilib yozib qo'ydingizmi, demak savol hali boshlanmadi.
- **Action item'lar ro'yxatini cheksiz uzaytirmang.** Har factor uchun 10 ta item yozilsa, hech biri bajarilmaydi. Eng katta ta'sirli 3-5 item, qolganini "qabul qilindi" deb yozing.
- **Item'larni "ehtiyotkor bo'lamiz", "trening o'tkazamiz" bilan to'ldirmang.** Treninglar ba'zan kerak, lekin ular odamning diqqatiga tayanadi va yagona chora bo'lib qolsa tizim bo'shlig'i yopilmaydi. Texnik va jarayon choralarini birinchi navbatga qo'ying.
- **Postmortem'ni jazo yoki baholash uchun ishlatmang.** Unga qarab "kim ko'p incident qildi" reytingi tuzilsa, odamlar hodisani aytmay qo'yadi va keyingi postmortem'lar bo'sh qoladi.

## Production'da

- Postmortem shabloni bitta joyda bo'lsin (Summary, Impact, Root Causes/Contributing Factors, Trigger, Resolution, Detection, Action Items, Lessons Learned, Timeline). Incident kanali yopilganda bot yoki skript bo'sh hujjatni va kanal jurnalidan vaqt chizig'ini avtomatik yaratsin (109-dars).
- Postmortem yozilishi uchun aniq mezonlar va muddatlar: odatda voqeadan bir-ikki hafta ichida qoralama, keyin review. Muddatni o'zingizning jamoa kelishuvingizga qo'ying, bu yerdagi raqam tavsiya, SRE kitobi qat'iy sonni belgilamaydi.
- Review'da kamida bitta incident'ga aloqasi bo'lmagan odam qatnashsin: u "bu tushunarlimi" deb so'raydi va ko'rinmagan farazlarni topadi.
- Action item'larni tracker'da yuriting (egasi, muddat, tur, postmortem'ga havola) va haftalik ro'yxatni ko'ring: muddati o'tganlar, egasi yo'qlar. Yopish uchun alohida vaqt ajrating; Workbook ham action item'larni yopishni rag'batlantirishni tavsiya qiladi.
- Teglar tizimini kiriting (config-drift, no-canary, stale-runbook, slow-detection, capacity): chorakda bir marta teglar bo'yicha sanab, takrorlanuvchi sabablarga umumiy loyiha oching.
- Har postmortem'ga Impact raqamlarini metrikalardan qo'ying: xato so'rovlar, budjet foizi (107-dars), TTD/TTA/TTM/TTR (109-dars). Aniq bo'lmagan qiymatlarni shunday belgilang.
- Postmortem'larni ichki wiki'da hammaga ochiq saqlang va yangi muhandislarga o'qishga bering: bu real tizimlarning eng yaxshi hujjati. Maxfiy ma'lumotlarni (mijoz ma'lumotlari, kalitlar) hujjatga qo'ymang.
- Mas'uliyatni ko'rsating: rahbariyat ochiq aytsin, postmortem'da xato qilgan odam jazolanmaydi va uning o'zi tahlilga qatnashishi qadrlanadi.

## Xulosa

- Postmortem incident'dan keyingi yozma tahlil: nima bo'ldi, ta'siri, sabablari va action item'lar. SRE kitobi uni foydalanuvchiga ko'rinadigan uzilish, ma'lumot yo'qolishi, on-call aralashuvi, uzoq tiklanish va qo'lda aniqlash holatlarida odatda majburiy qiladi.
- Blameless: odamni emas, tizim bo'shlig'ini yozing. "Inson xatosi" tahlil oxiri emas, savol boshlanishi.
- Yagona root cause o'rniga contributing factor'lar to'plami: trigger, latent kamchilik, aniqlash, mitigation, jarayon. Har factor action item bilan yopiladi yoki ongli ravishda "qabul qilindi" deb yoziladi.
- Yaxshi action item: bitta aniq o'zgarish, bitta egasi, muddat, tracker raqami va tekshiriladigan natija. "Ehtiyotkor bo'lamiz" item emas.
- Bitta postmortem foydali, ko'plarini teglar bilan birga tahlil qilish esa takrorlanuvchi sabablarni ochadi, median tiklanish vaqti buni ko'rsatmaydi. Action item'larning yopilishini kuzating va rag'batlantiring.
