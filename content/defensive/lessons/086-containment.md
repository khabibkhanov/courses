---
n: 86
slug: containment
title: "Containment: ajratish qarori, narxi va vaqti"
summary: "Hodisaning kengayishini to'xtatish variantlari: host ajratish, o'chirish, akkaunt bloklash, sessiya va kalitni bekor qilish, tarmoqda bloklash. Har birining nimani to'xtatishi, qaysi dalilni yo'qotishi va biznes narxi. Laboratoriyada ransomware ssenariysi uchun variantlar solishtiriladi va eng yumshoq yetarli to'plam tanlanadi."
duration: 50
sources:
  - id: nist-61r3
    note: "RS.MI, RS.MI-01 (containment mezonlari, davomiyligi, avtomatik va qo'lda amal), RS.MI R1 (kuzatish uchun kechiktirish), RS.MA-03 (strategiya muvozanati), RS.AN-07 (dalil)"
  - id: cisa-playbooks
    note: "Containment bosqichi: ko'rib chiqiladigan omillar, asosiy amallar, dalilni saqlash va yangi iz topilsa scoping'ga qaytish"
  - id: ms-ir-containment
    note: "Phishing, password spray, app consent va token o'g'irlash kabi hodisalar uchun aniqlash va cheklash playbook'lari ro'yxati"
quiz:
  - q: "Fayl serverida faol shifrlash ketyapti. Dalilni saqlab, tarqalishni to'xtatadigan eng mos birinchi qadam qaysi?"
    options:
      - "Serverni elektrdan darhol uzish: shifrlash ham, iz yozilishi ham to'xtaydi"
      - "Hostni EDR orqali tarmoqdan ajratish, lekin o'chirmaslik"
      - "Diskni formatlab, zaxiradan tiklashni darhol boshlash"
      - "Faqat C2 manziliga firewall'da blok qo'yib, serverni qoldirish"
    answer: 1
    explain: "Ajratish tarmoq orqali harakatni to'xtatadi va xotirani saqlaydi. O'chirish xotira va ulanishlarni yo'qotadi, format dalilni yo'q qiladi, IP bloklash ichki tarqalishga tegmaydi. Mahalliy process ishlayverishini hisobga oling va kerak bo'lsa keyingi qadam ko'riladi."
  - q: "Akkaunt paroli almashtirildi. Qaysi xavf ochiq qolishi mumkin?"
    options:
      - "Hech qanday: parol almashishi barcha sessiya va tokenlarni zahoti bekor qiladi"
      - "Faqat eski parol bilan hujumchi yangi sessiya ochishi mumkin"
      - "Berilgan sessiya va tokenlar muddati tugaguncha ishlayverishi mumkin"
      - "Faqat MFA o'chib, hujumchi ikkinchi faktorsiz kiradi"
    answer: 2
    explain: "Parol almashtirish yangi parol bilan kirishni boshqaradi. Berilgan sessiya alohida bekor qilinadi (65-dars)."
  - q: "Nega containment oldidan 'bu amal qaysi dalilni yo'qotadi' degan savol beriladi?"
    options:
      - "Yo'qolgan xotira va ulanishlar qaytmaydi: avval yig'iladi yoki boshqa usul tanlanadi"
      - "Dalil yo'qotadigan har qanday amal taqiqlangani uchun uni ro'yxatdan chiqarish kerak"
      - "Amaldan keyin xotiradagi hamma narsani loglardan tiklab bo'lishini oldindan tekshirish uchun"
      - "Dalil yo'qolsa hodisa avtomatik yopiladi va eradication bosqichiga o'tib bo'lmaydi"
    answer: 0
    explain: "Ba'zi amallar qaytmas. Volatile dalil tartibi 95-darsda, lekin qaror hozir qabul qilinadi."
  - q: "Rahbar 'hujumchini yana bir hafta kuzataylik' deydi. r3 nimani eslatadi?"
    options:
      - "Kuzatish har qanday holatda taqiqlangan, shuning uchun taklif muhokamasiz rad etiladi"
      - "Rahbar vakolati yetarli: yozma buyruq bo'lsa, jamoa qo'shimcha maslahatsiz kutadi"
      - "Kuzatish xavfsiz, chunki sezilganini bilmagan hujumchi yangi tizimga o'tmaydi"
      - "Avval huquqshunos bilan muhokama: kutishda hujumchi huquq oshirishi yoki tarqalishi mumkin"
    answer: 3
    explain: "Hujjat bunday strategiyani bajarishdan oldin huquq bo'limi bilan maslahatlashishni aytadi va kechiktirish xavfli ekanini ta'kidlaydi."
  - q: "`contain` modelida `block-ip` amali `c2` va `login` ni yopdi. Real tizimda bunga nima deyiladi?"
    options:
      - "Hodisa ushlandi: C2 yopilgach qolgan yo'llar ishlamaydi"
      - "Tor chora: manzil almashishi mumkin, ichki tarqalish va sessiyalar qoladi"
      - "Bu eradication: hujumchining persistence'i ham olib tashlandi"
      - "Bu tiklanish: hostni endi foydalanuvchiga qaytarish mumkin"
    answer: 1
    explain: "Bloklash foydali, lekin tor. `missing` ro'yxati qolgan yo'llarni ko'rsatadi."
  - q: "Muvaffaqiyatli containment'dan keyin yangi shubhali iz chiqdi. To'g'ri javob?"
    options:
      - "Izni keyingi hodisaga qoldirish: containment tasdiqlangan, bosqich qayta ochilmaydi"
      - "Darhol tiklashni boshlash, chunki toza nusxadan tiklash yangi izni ham yo'q qiladi"
      - "Tahlilga qaytib, qamrovni qayta aniqlab, containment'ni kengaytirish"
      - "Yangi izga bog'lanmagan alohida karta ochib, joriy kartani o'zgarishsiz yopish"
    answer: 2
    explain: "CISA playbook'i ham yangi belgi topilsa qamrovni qayta aniqlash uchun tahlilga qaytishni aytadi."
task:
  title: "Eng yumshoq yetarli containment to'plami"
  prompt: |
    `choose(needs)` funksiyasini yozing. `soc.ir.actions` - amallar ro'yxati; har amalda `id`, `stops` (yopadigan ehtiyojlar), `lost` (yo'qoladigan dalil), `reversible` va `disruption` (0-3) bor.

    Funksiya amal `id` lari ro'yxatini qaytarsin:

    1. faqat dalil yo'qotmaydigan (`lost` bo'sh) va qaytariladigan amallardan;
    2. `needs` ning hammasi yopiladi;
    3. bunday to'plamlar ichida eng katta `disruption` eng kichik bo'lsin, teng bo'lsa amallar soni kam bo'lsin;
    4. `needs` bo'sh bo'lsa bo'sh ro'yxat; yopib bo'lmasa `null`.
  lang: ts
  starter: |
    function choose(needs: string[]): string[] | null {
      // TODO: hamma ehtiyojni yopadigan, dalil yo'qotmaydigan va eng kam to'xtatadigan to'plam
      return needs.length ? ["power-off"] : [];
    }

    console.log(choose(["c2", "lateral", "session"]));
  solution: |
    function choose(needs: string[]): string[] | null {
      const safe = soc.ir.actions.filter((a) => a.lost.length === 0 && a.reversible);
      let best: { ids: string[]; disruption: number } | null = null;
      for (let mask = 0; mask < 1 << safe.length; mask++) {
        const set = safe.filter((_, i) => mask & (1 << i));
        if (!needs.every((n) => set.some((a) => (a.stops as string[]).includes(n)))) continue;
        const disruption = Math.max(0, ...set.map((a) => a.disruption));
        if (!best || disruption < best.disruption || (disruption === best.disruption && set.length < best.ids.length)) {
          best = { ids: set.map((a) => a.id), disruption };
        }
      }
      return best ? best.ids : null;
    }

    console.log(choose(["c2", "lateral", "session"]));
  solutionNotes: |
    - Amallar soni kichik (13 ta), shuning uchun barcha to'plamlarni bit niqobi bilan tekshirish arzon.
    - Avval xavfsizlik filtri (dalil va qaytarilish), keyin qoplash, keyin narx. Tartib teskari bo'lsa `power-off` "yaxshi" ko'rinib qoladi.
    - To'plamning og'irligi yig'indi emas, eng og'ir amalning og'irligi: modeldagi `contain` ham shunday hisoblaydi.
    - Natija taklif, qaror emas: `tipsOff` va amalning haqiqiy bajarilishi alohida tekshiriladi.
  checklist:
    - "dalil yo'qotadigan va qaytmas amal yo'q"
    - "hamma ehtiyoj yopiladi"
    - "avval disruption, keyin amallar soni bo'yicha eng yaxshisi"
    - "yopib bo'lmasa null"
---

## Muammo

Soat 01:15 da fayl serveri `fs01` da fayl nomlari ommaviy o'zgarayotgani ko'rindi. Uch xil taklif chiqadi: kabelni uzish, serverni o'chirish, shubhali akkauntni bloklash. Har biri "biror narsa qilish" degan bosimdan keladi. Serverni o'chirsangiz, xotiradagi process va ulanishlar yo'qoladi. Faqat akkauntni bloklasangiz, allaqachon ishlayotgan process davom etadi. Hech narsa qilmasangiz, shifrlash boshqa papkalarga o'tadi.

Containment - "nimadir qilish" emas. U aniq savolga javob: hodisaning qaysi yo'lini to'xtatmoqchimiz, buning narxi nima va nimani yo'qotamiz.

## Asosiy g'oya

### Containment nima

800-61r3 `RS.MI-01` eslatmasi containment'ni hodisaning kengayishini oldini olish deb tushuntiradi. U qo'shimcha zararni to'xtatadi va tashkilot resurslari bosib ketilmasligiga yordam beradi. Bu tozalash (eradication) emas: hujumchining izi va persistence hali joyida bo'lishi mumkin (87-dars).

`RS.MI` eslatmasi amallarni oldindan mezon bilan tanlashni osonroq deb biladi: hodisa turi (cloud xizmati buzilishi, foydalanuvchi endpoint'ida ransomware) va ustuvorlik omillari (85-dars) asosida. Yana bir o'lchov - chora muddati: bir necha soatda olib tashlanishi kerak bo'lgan favqulodda chora, ikki hafta ichida olib tashlanadigan vaqtinchalik chora va doimiy yechim. Muddati yozilmagan "vaqtinchalik" firewall qoidasi yillar qoladi.

### Variantlar

Har variant boshqa yo'lni yopadi:

| Obyekt | Amal | To'xtatadi | Qolib ketadigani |
|---|---|---|---|
| Host | EDR orqali ajratish | tarqalish, C2, ma'lumot chiqishi, tarmoq orqali shifrlash | mahalliy process, persistence |
| Host | o'chirish | yuqoridagilar | volatile dalil yo'qoladi |
| Akkaunt | o'chirib turish | yangi kirish | mavjud sessiya va token |
| Akkaunt | sessiyalarni bekor qilish | refresh va sessiya token | berilgan access token muddati tugaguncha qolishi mumkin |
| Tarmoq | IP yoki domenni bloklash | shu manzil bilan aloqa | manzil almashsa, ichki harakat |
| Cloud | kalitni `Inactive` qilish | kalit bilan yangi chaqiruv | kalit orqali olingan vaqtinchalik sessiyalar |

CISA playbook'i containment variantlarini baholashda uch narsani ko'rishni aytadi: ish va xizmat ko'rsatishga qo'shimcha ta'sir; chora davomiyligi, resursi va samarasi (to'liq yoki qisman); dalilni yig'ish va saqlashga ta'siri. Ko'rsatilgan asosiy amallar ichida tizim va tarmoq segmentlarini bir-biridan ajratish, forensik image olish, firewall filtrini yangilash va ruxsatsiz kirishlarni bloklab yozib borish bor. Bu AQSH federal idoralari uchun yozilgan 2021-yilgi hujjat (u hali r2 modeliga tayanadi), lekin omillar har qanday tashkilotda foydali.

## Chuqurroq: dalil, kutish va signal

### Dalilni saqlash

Ajratish bilan o'chirish o'rtasidagi farq containment'ning eng ko'p qilinadigan xatosi. Ajratilgan host ishlayveradi: xotira, ochiq ulanishlar va process daraxti tekshirishga tayyor turadi. O'chirilgan hostda ular yo'q. `RS.AN-07` hodisa ma'lumoti va metama'lumoti yig'ilishini va ularning butunligi va kelib chiqishi saqlanishini tavsiya qiladi. Amalda: kerakli volatile dalil containment'dan oldin yoki bilan birga yig'iladi, tartibi 95-darsda. Ikkisi ziddiyatda bo'lsa, masalan shifrlash har daqiqa yangi fayllarni buzsa, zararni to'xtatish ustun bo'lishi mumkin, lekin bu tanlov kim tomonidan va nega qilingani yoziladi.

### Kuzatish uchun kechiktirish

Ba'zan containment'ni kechiktirib hujumchi nima qilayotganini ko'rish taklif qilinadi. r3 `RS.MI` da buni ehtiyotkorlik bilan yozadi: bunday strategiyani bajarishdan oldin jamoa huquq bo'limi bilan muhokama qilsin, chunki ataylab kechiktirish xavfli, hujumchi huquqini oshirishi yoki boshqa tizimlarni egallashi mumkin. `RS.MA-03` ham tez tiklash bilan kuzatish yoki chuqur tergov orasidagi muvozanatni strategiya tanlovi deb biladi.

### Xabar berib qo'yish xavfi

CISA playbook'i ba'zi hujumchilar himoyachining harakatlarini kuzatib, usulini o'zgartirishini ogohlantiradi va shuning uchun imkon qadar to'liq manzara hosil qilishni tavsiya qiladi. Amaliy xulosa: bitta hostni bugun, ikkinchisini ertaga bloklash hujumchiga qolgan joylarga ko'chish uchun vaqt beradi. Ma'lum yo'llarni **bir vaqtda** yoping va javobni buzilgan bo'lishi mumkin bo'lgan kanalda muhokama qilmang (83-dars).

```mermaid
flowchart TD
  A["Faol zarar ketyaptimi?"] -->|"ha"| B["Zararni to'xtatadigan tor amal darhol"]
  A -->|"yo'q"| C["Qamrovni aniqlab, amallarni birga bajarish"]
  B --> D["Qamrovni davom ettirish"]
  C --> D
  D --> E{"yangi iz?"}
  E -->|"ha"| A
  E -->|"yo'q"| F["Dalilni saqlab eradication'ga o'tish"]
```

Oxirgi qadam CISA playbook'idagi mantiq: yangi belgi topilmasa, containment muvaffaqiyatli deb hisoblanadi, dalil saqlanadi, aniqlash vositalari sozlanadi va eradication boshlanadi.

### Playbook va avtomatik amal

r3 containment'ni ayrim hollarda avtomatlashtirishni ko'rib chiqishni aytadi (zararli faylni karantinga olish, endpoint'ni ajratilgan tarmoqqa o'tkazish) va handler qo'lda ham amal tanlay olishini tavsiya qiladi. Microsoft incident response playbook'lari ro'yxati phishing, password spray, ilova roziligi, buzilgan ilovalar va token o'g'irlash uchun aniqlash va cheklash tartiblarini beradi: ularda boshlashdan oldin yoqilishi kerak loglar va rollar alohida ko'rsatilgan. Ya'ni containment playbook'i faqat tugmalar ro'yxati emas, u oldindan kerak bo'ladigan huquqlar ro'yxati ham.

### Akkaunt va cloud buzilishida

Hamma containment host haqida emas. Akkaunt buzilganida tarmoqdan ajratadigan narsa yo'q: hujumchi istalgan joydan kiradi. Bu yerda yo'llar boshqa: yangi kirishni to'xtatish, berilgan sessiya va token'larni bekor qilish, ilovaga berilgan rozilikni olib tashlash, akkaunt yaratgan pochta qoidasi yoki yangi kalitni ko'rish. Parolni almashtirib to'xtab qolish 65-darsdagi xatoning o'zi.

Cloud kalitida ham shunday zanjir bor. Kalitni `Inactive` qilish yangi chaqiruvni to'xtatadi, lekin u orqali olingan vaqtinchalik sessiya va yaratilgan resurslar alohida ko'riladi. Shuning uchun avval audit logidan kalit nima qilganini chiqaring: yaratilgan foydalanuvchi, rol yoki virtual mashina ham yopilishi kerak bo'lgan yo'l.

### Amaldan keyin isbot

"Ajratdim" degan yozuv niyatni bildiradi, natijani emas. Har amal uchun tekshiruv savolini oldindan yozing:

- Host ajratildimi: proxy va firewall logida shu hostdan tashqi ulanish to'xtaganmi?
- Akkaunt o'chirildimi: keyingi urinishlar rad etilyaptimi, muvaffaqiyatli sessiya qolganmi?
- Domen bloklandimi: DNS so'rovlari hali kelyaptimi va qaysi hostlardan?

Oxirgi savolda ikki tomonlama foyda bor: blokdan keyin kelayotgan so'rov containment ishlaganini ham, hali topilmagan zararlangan hostni ham ko'rsatadi. Tekshiruv natijasi kartaga vaqt bilan yoziladi; kutilgan natija chiqmasa, amal bajarilmagan deb hisoblanadi.

### Kim qaror qiladi

Tahlilchi faylni karantinga olishi yoki bitta ish stansiyasini ajratishi mumkin, lekin to'lov serverini to'xtatish biznes qarori. Buni hodisa paytida kelishish qimmat. Reja har amal uchun uch narsani aytsin: kim so'ramasdan bajaradi, kim tasdiqlaydi va tasdiqlovchi javob bermasa nima bo'ladi. `RS.MI` eslatmasi ham uchinchi tomonlarga (masalan xizmat provayderiga) oldindan vakolat berish imkonini tilga oladi: shartnomada bu yozilmagan bo'lsa, tungi soatda provayder hech narsa qilmasligi mumkin.

## Misol: variantlarni solishtirish

> **Ta'lim maqsadida.** Ransomware va ichki tarqalish izi bu yerda sintetik model va log sifatida berilgan. Bunday amallarni ruxsatsiz bajarish Jinoyat kodeksining 278-4-moddasi (Kompyuter axborotini modifikatsiyalashtirish) va 278-6-moddasi (Zarar keltiruvchi dasturlar) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Ransomware holatida yopilishi kerak bo'lgan yo'llar: C2, tarqalish, shifrlash, kirish va mavjud sessiya. `soc.ir.contain` tanlangan amallarni baholaydi. Narx `disruption / 3 * muhimlik * soat * soatlik qiymat` formulasi bilan hisoblanadi; soatlik 100 qiymati shartli birlik:

```soc run
const needs = ["c2", "lateral", "encryption"] as const;
const options = [["monitor-only"], ["block-ip"], ["disable-account"], ["isolate-host"], ["power-off"], ["isolate-host", "disable-account"]];
for (const ids of options) {
  const r = soc.ir.contain(ids, [...needs, "login", "session"], { criticality: "high", hours: 4, costPerHour: 100 });
  console.log(`${ids.join(" + ")}`);
  console.log(`  yopiladi: ${r.covered.join(",") || "-"} | qoladi: ${r.missing.join(",") || "-"}`);
  console.log(`  narx: ${r.cost} | yo'qoladigan dalil: ${r.lost.join(", ") || "-"} | hujumchi sezishi mumkin: ${r.tipsOff ? "ha" : "yo'q"}`);
}
```

```text
monitor-only
  yopiladi: - | qoladi: c2,lateral,encryption,login,session
  narx: 0 | yo'qoladigan dalil: - | hujumchi sezishi mumkin: yo'q
block-ip
  yopiladi: c2,login | qoladi: lateral,encryption,session
  narx: 400 | yo'qoladigan dalil: - | hujumchi sezishi mumkin: ha
disable-account
  yopiladi: lateral,login | qoladi: c2,encryption,session
  narx: 800 | yo'qoladigan dalil: - | hujumchi sezishi mumkin: ha
isolate-host
  yopiladi: c2,lateral,encryption | qoladi: login,session
  narx: 800 | yo'qoladigan dalil: - | hujumchi sezishi mumkin: ha
power-off
  yopiladi: c2,lateral,encryption | qoladi: login,session
  narx: 1200 | yo'qoladigan dalil: xotira, tarmoq ulanishlari, ishlab turgan processlar | hujumchi sezishi mumkin: ha
isolate-host + disable-account
  yopiladi: c2,lateral,encryption,login | qoladi: session
  narx: 800 | yo'qoladigan dalil: - | hujumchi sezishi mumkin: ha
```

`monitor-only` narxi nol, lekin hech nimani to'xtatmaydi: nol narx hodisa arzon degani emas. `isolate-host` va `power-off` bir xil yo'llarni yopadi, farqi dalil va narxda. Oxirgi variant ikkita amalni birlashtiradi va narx oshmaydi, chunki model to'plam og'irligini eng og'ir amal bo'yicha oladi. Real hayotda ikki amalning ta'siri qo'shilishi mumkin, shuning uchun bu raqamni biznes egasi bilan tekshiring. `session` ehtiyoji hali ochiq: sessiyalarni bekor qilish alohida amal. `sezishi mumkin` belgisi ham shu modelning bahosi.

Keyin ajratish kimlarga ta'sir qilishini logdan so'raymiz:

```soc run
const day = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["lateral-ransomware"] });
for (const host of ["fs01", "ws-103", "www"]) {
  const b = soc.ir.blastRadius(day.events, host);
  console.log(`${b.host} (${b.criticality}): ${b.users.length} foydalanuvchi, unga ulangan hostlar ${b.hosts.length}`);
}
```

```text
fs01 (high): 31 foydalanuvchi, unga ulangan hostlar 30
ws-103 (high): 1 foydalanuvchi, unga ulangan hostlar 0
www (medium): 1 foydalanuvchi, unga ulangan hostlar 0
```

`fs01` ni ajratish 30 ta hostdan unga kelayotgan ulanishlarni uzadi va 31 foydalanuvchi ishiga tegadi. `ws-103` esa bitta odam. Shuning uchun fayl serveri uchun qaror darajasi boshqa: ajratishdan oldin kim tasdiqlashi 83-darsdagi rejada yozilgan bo'lishi kerak. Lekin faol shifrlashda kutish ham narx. Blast radius bu yerda faqat logda ko'ringan bog'lanishlar: kam ishlatiladigan mijoz ro'yxatda bo'lmasligi mumkin.

### Natijani o'qish

Ikki natijadan qaror qanday chiqadi? Birinchi jadval "nima yopiladi" degan savolga, ikkinchisi "kimga tegadi" degan savolga javob beradi. Faol shifrlashda tahlilchi shunday taklif qiladi: `fs01` ni darhol ajratish, shubhali akkauntni o'chirib turish va sessiyalarini bekor qilish. Taklifga narx ham qo'shiladi: fayl serveri ishlamaydi, 31 foydalanuvchi ta'sirlanadi, qaytarish sharti esa yangi iz yo'qligi va hostning tekshirilgani. Rahbar shu uch qatorni ko'rib bir daqiqada javob bera oladi. "Serverda virusga o'xshash narsa bor, o'chiraymi?" degan savolda esa qaror uchun hech narsa yo'q.

### Mashq: eng yumshoq yetarli containment to'plami

Berilgan ehtiyojlar uchun dalil yo'qotmaydigan, qaytariladigan va eng kam to'xtatadigan amallar to'plamini toping. Starter hamma narsaga `power-off` taklif qiladi.

```soc run
function choose(needs: string[]): string[] | null {
  // TODO: hamma ehtiyojni yopadigan, dalil yo'qotmaydigan va eng kam to'xtatadigan to'plam
  return needs.length ? ["power-off"] : [];
}

console.log(choose(["c2", "lateral", "session"]));
```

```soc test
const info = (needs: string[]) => soc.ir.contain(choose(needs) ?? [], needs as never);
check("hamma ehtiyoj yopiladi", () => info(["c2", "lateral", "session"]).missing.length === 0);
check("dalil yo'qotadigan yoki qaytmas amal tanlanmaydi", () => { const r = info(["c2", "lateral", "encryption", "persistence"]); return r.missing.length === 0 && r.lost.length === 0 && r.irreversible.length === 0; });
check("faqat c2 uchun eng yumshoq amal yetadi", () => info(["c2"]).disruption === 0);
check("kalit va sessiya uchun og'irligi 2 dan oshmaydi, ikkita amal", () => choose(["key", "session"])?.length === 2 && info(["key", "session"]).disruption === 2);
check("ehtiyoj yo'q bo'lsa amal ham yo'q", () => choose([])?.length === 0);
check("yopib bo'lmaydigan ehtiyojda null", () => choose(["ddos"]) === null);
```

## Containment holatini kuzatish

Containment bir martalik tugma emas, u ochiq holat. Kartada har amal uchun egasi, qo'yilgan vaqti va olib tashlash sharti turadi. Smena almashganda keyingi tahlilchi qaysi host ajratilgan, qaysi akkaunt o'chirilgan va qaysi qoida vaqtinchalik ekanini shu ro'yxatdan ko'radi. Aks holda ajratilgan noutbuk bir haftadan keyin "buzildi" deb IT'ga boradi va kimdir uni tarmoqqa qaytarib qo'yadi.

## Qachon qo'llamaslik kerak

**Tushunmasdan bloklamang.** Yagona alert asosida domain controller'ni ajratish butun ofisni to'xtatadi. Avval triage (84-dars), keyin amal.

**IP bloklashni yakun deb hisoblamang.** Manzil almashadi, ichki tarqalish esa tashqi IP'ga tayanmaydi.

**O'chirishni standart qilmang.** U faqat ajratishning imkoni yo'q va zarar ketayotgan holatda, dalil yo'qolishi tan olinib tanlanadi.

**Jim yo'l qidirib kechikmang.** "Sezilmaslik" containment'ning maqsadi emas; maqsad zararni to'xtatish. Kechiktirish faqat huquqshunos va rahbar bilan kelishilgan, chegarasi yozilgan qaror bo'lsin.

**Qaytish yo'lisiz chora ko'rmang.** Kalitni o'chirishdan oldin `Inactive` qilib nima sinishini ko'ring; firewall qoidasiga egasi va olib tashlash sanasini yozing.

**Model raqamlarini ko'chirmang.** `disruption` bahosi sizning biznesingizdan emas. O'z jadvalingizni tizim egalari bilan tuzing.

**Har hostni alohida o'ylamang.** Bir xil iz bir nechta joyda bo'lsa, bittasini ajratib qolganini ertaga qoldirish qamrovni kengaytiradi.

## Amalda nima qilish kerak

- Har hodisa turi uchun tayyor amallar jadvalini tuzing: nimani to'xtatadi, narxi, kim tasdiqlaydi.
- EDR ajratish, akkaunt o'chirish va sessiya bekor qilishni oldindan sinab ko'ring va huquqlarni tekshiring.
- Har amalni vaqti, bajaruvchisi va sababi bilan kartaga yozing.
- Ajratishdan oldin kerakli volatile dalil ro'yxatini aniqlang.
- Vaqtinchalik choraga muddat va olib tashlash egasini qo'ying.
- Amaldan keyin tekshiring: trafik to'xtadimi, yangi iz chiqyaptimi; o'lchov - ko'rilgandan ushlashgacha vaqt (7-dars).

## Xulosa

- Containment kengayishni to'xtatadi, tozalamaydi: tanlov ehtiyojga qarab qilinadi.
- Ajratish, o'chirish, bloklash va bekor qilish har xil yo'lni yopadi; `missing` ro'yxatiga qarang.
- Har amalning uch narxi bor: biznes to'xtashi, dalil yo'qolishi va hujumchining sezishi.
- Kuzatish uchun kechiktirish alohida va huquqiy kelishilgan qaror.
- Yangi iz chiqsa qamrovga qaytiladi. Keyingi dars hodisa sababini yo'q qilish va xizmatni xavfsiz qaytarishga o'tadi.
