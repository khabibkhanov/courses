---
n: 93
slug: soar
title: "SOAR va avtomatlashtirish: idempotentlik, tasdiq va blast radius"
summary: "Playbook qadamlaridan qaysi biri mashinaga, qaysi biri odamga: SOAR nima qiladi, idempotentlik, qayta urinish va qisman nosozlik, tasdiq darvozasi va blast radius chegarasi, CACAO va OpenC2 standartlari. Laboratoriyada akkaunt playbook'i ikki marta ijro etiladi, keng nishon rad etiladi va qaror darvozasi yoziladi."
duration: 45
sources:
  - id: nist-gloss-soar
    note: "NIST lug'ati: SOAR atamasi va unga bog'liq hujjatlar, jumladan SP 800-61r3 (log tahlili va korrelyatsiyada SOAR vositalari)"
  - id: cacao-20
    note: "CACAO Security Playbooks 2.0 (OASIS Committee Specification): workflow qadam turlari va muvaffaqiyatsizlik yo'li"
  - id: openc2
    note: "OpenC2 1.0: buyruqning Action va Target majburiy qismlari, ixtiyoriy argumentlar, Actuator va command identifikatori"
quiz:
  - q: "Playbook `revoke` qadamida tarmoq uzilib qoldi va ishga tushirgich uni qayta chaqirdi. Qaysi xususiyat xavfsizlikni ta'minlaydi?"
    options:
      - "Amalning tezligi: javob kelguncha qayta chaqirishga vaqt qolmaydi"
      - "Idempotentlik: takror chaqiruv natijani o'zgartirmaydi"
      - "Qadamlarni parallel qilish: biri uzilsa, boshqasi o'rnini bosadi"
      - "Har urinishni logga yozish: keyin takrorlarni qo'lda bekor qilsa bo'ladi"
    answer: 1
    explain: "Javob yo'qolsa, amal bajarilgan yoki bajarilmagani noma'lum. Qayta chaqiruv xavfsiz bo'lishi uchun amal idempotent yoki idempotent kalit bilan himoyalangan bo'lishi kerak."
  - q: "Qoida 200 ta akkauntni bir vaqtda o'chirmoqchi. Eng to'g'ri javob?"
    options:
      - "Qoida ishonchli bo'lsa, tarqalishni to'xtatish uchun hammasini darhol bajarish"
      - "5 tasini o'chirib, qolgan alertni yopish"
      - "Chegaradan oshgani uchun to'xtab, odam tasdig'ini so'rash"
      - "Akkauntlarni bittadan, orasida bir daqiqa pauza bilan tasdiqsiz o'chirish"
    answer: 2
    explain: "Keng ta'sirli amal ko'pincha noto'g'ri qoida yoki noto'g'ri ma'lumot belgisi. Chegara odamni aralashtiradi."
  - q: "Qaysi amalni to'liq avtomatlashtirish eng xavfsiz?"
    options:
      - "Alert'ni aktiv egasi va oldingi alertlar bilan boyitish"
      - "Buzilgan deb gumon qilingan serverni toza image'dan avtomatik qayta o'rnatish"
      - "Past ishonchli alertda ham rahbar akkauntini darhol vaqtincha o'chirib turish"
      - "Eski zaxira nusxalarini tasdiqsiz o'chirish"
    answer: 0
    explain: "Enrichment faqat o'qiydi va qaytarib bo'ladigan. Qolganlari ta'sirli yoki qaytmas."
  - q: "Playbook avtomatik ravishda IP'ni bloklaydi. Bloklangan IP ofisning NAT manzili bo'lib chiqdi. Nima yetishmagan?"
    options:
      - "IP'ni tezroq bloklaydigan integratsiya"
      - "Hech narsa: ofisdan ham hujum keladi, blok to'g'ri"
      - "Bitta IP o'rniga butun /24 ni bloklash"
      - "Istisno va aktiv tekshiruvi, muddatli qaytariladigan blok"
    answer: 3
    explain: "Avtomatika amaldan oldin kontekstni tekshirishi, amal muddatli va qaytariladigan bo'lishi kerak."
  - q: "Playbook qadami muvaffaqiyatsiz tugadi. Keyingi qadamlar haqida to'g'ri yondashuv?"
    options:
      - "Qolgan hamma qadamni bajarib, xatoni hisobot oxirida ko'rsatish"
      - "Bog'liq qadamlarni bloklab, bajarilganini yozib, odamga xabar berish"
      - "Playbook'ni jimgina boshidan qayta boshlash"
      - "Muvaffaqiyatgacha cheksiz qayta urinish"
    answer: 1
    explain: "Yarim bajarilgan holat ko'rinib turishi kerak: nima bajarildi, nima yo'q, kim hal qiladi."
task:
  title: "Qaror darvozasi"
  prompt: |
    `gate(r)` funksiyasini yozing. Qoidalar:

    1. `reversible` `false` bo'lsa: `"manual"` (amal odam qo'lida).
    2. Aks holda, quyidagilardan biri rost bo'lsa `"approval"`: `disruption` 2 yoki undan katta; `criticality` `high` yoki `critical`; `targets` 5 dan katta; `confidence` `"low"`.
    3. Qolgan holatda `"auto"`.

    Bu jamoa siyosati namunasi, standart emas.
  lang: ts
  starter: |
    type Req = { reversible: boolean; disruption: number; criticality: string; targets: number; confidence: "low" | "high" };

    function gate(r: Req): "auto" | "approval" | "manual" {
      // TODO: hozir hamma narsa avtomatik
      return "auto";
    }

    console.log(gate({ reversible: true, disruption: 0, criticality: "low", targets: 1, confidence: "high" }));
    console.log(gate({ reversible: false, disruption: 3, criticality: "high", targets: 1, confidence: "high" }));
  solution: |
    type Req = { reversible: boolean; disruption: number; criticality: string; targets: number; confidence: "low" | "high" };

    function gate(r: Req): "auto" | "approval" | "manual" {
      if (!r.reversible) return "manual";
      const risky = r.disruption >= 2 || r.criticality === "high" || r.criticality === "critical" || r.targets > 5 || r.confidence === "low";
      return risky ? "approval" : "auto";
    }

    console.log(gate({ reversible: true, disruption: 0, criticality: "low", targets: 1, confidence: "high" }));
    console.log(gate({ reversible: false, disruption: 3, criticality: "high", targets: 1, confidence: "high" }));
  solutionNotes: |
    - Qaytmas amal har doim birinchi tekshiriladi: ishonch yuqori bo'lsa ham u odamda qoladi.
    - Chegaralar parametr: o'z tashkilotingiz uchun hujjatlashtiring.
    - Darvoza kirishlari (criticality, confidence) ishonchli manbadan kelmasa, qaror ham ishonchsiz.
  checklist:
    - "Qaytmas amal manual"
    - "Har bir xavf omili approval beradi"
    - "Chegara aniq: 5 ta nishon hali avtomatik"
    - "Faqat barcha shartlar yumshoq bo'lsa auto"
---

## Muammo

Jamoa bir oyda yuzlab bir xil alertni ko'radi: bir xil tekshiruvlar, bir xil ko'chirib-yopishtirish. Muhandis "avtomatlashtiramiz" deydi va yangi qoida shubhali kirishda akkauntni o'zi o'chiradigan qilib yoziladi. Bir haftadan keyin VPN provayderi manzillarini o'zgartiradi, qoida esa o'nlab xodimni, jumladan dispetcherlarni, ish vaqtida chiqarib tashlaydi. Qaytarish qo'lda bir soat oladi.

Avtomatlashtirish playbook'ni tezlashtiradi, lekin xatoni ham shu tezlikda ko'paytiradi. Shuning uchun har amalga uch savol beriladi: ikki marta bajarilsa nima bo'ladi, kim ruxsat beradi, bir xato qanchalik keng tarqaladi.

## Asosiy g'oya

**SOAR** (security orchestration, automation, and response) - vositalarni bir oqimga bog'lab, playbook qadamlarini bajaradigan tizimlar toifasi: alertni boyitish, tizimlar API'siga buyruq yuborish, chipta ochish, tasdiq so'rash. NIST lug'ati atamani SP 800-61r3 kabi hujjatlarga bog'laydi; o'sha nashrda SOAR log hodisalarini kuzatish, bir nechta manbani bog'lash va ta'sirni baholash vositalari qatorida tilga olinadi (SIEM bilan birga). SIEM ko'radi va bog'laydi, SOAR harakat qiladi.

Avtomatlashtirishga mos tartib:

| Toifa | Misol | Rejim |
|---|---|---|
| O'qish | geo, aktiv egasi, oldingi alertlar, hash qidiruvi | avtomatik |
| Yozuv, lekin zarari kichik | chipta ochish, izoh, egasiga xabar | avtomatik |
| Qaytariladigan, lekin sezilarli | host ajratish, akkauntni vaqtincha o'chirish | tasdiq bilan |
| Qaytmas | o'chirish, qayta o'rnatish, ma'lumotni yo'q qilish | odam bajaradi |

Birinchi ikki toifa vaqtni eng ko'p qaytaradi va xavfi kichik. Uchinchisi ham avtomatlashtiriladi, lekin tugma odamda.

## Chuqurroq: idempotentlik, tasdiq, chegara

### Idempotentlik

Tarmoq javobi yo'qolsa, qadam bajarilganmi yo'qmi noma'lum qoladi va tizim qayta urinadi. **Idempotentlik** - amalni bir necha marta bajarish bir marta bajarish bilan bir xil natija berishi. "Akkauntni o'chirilgan holatga qo'y" idempotent. "Guruhga a'zolar qo'sh" yoki "chipta och" o'z-o'zidan emas: ikki chipta yoki ikki qoida paydo bo'ladi. Yechim - idempotent kalit: modelda `playbook:incident:qadam:target`. Kalit bajarilganlar ro'yxatida bo'lsa, qayta chaqirilmaydi. Real tizimda bu kalit doimiy omborda saqlanadi va bajarishdan oldin atomar band qilinadi, aks holda ikkita parallel ishga tushish ikkalasi ham o'tib ketadi.

Kalit yetarli emas, holatni ham tekshirish kerak: "bajarildi" deb yozilgan amal keyin qo'lda qaytarilgan bo'lishi mumkin. Qadam oldin joriy holatni o'qiydi, keyin kerak bo'lsa o'zgartiradi.

### Qisman nosozlik

Har qadamning muvaffaqiyatsizlik yo'li bo'lishi kerak: cheklangan qayta urinish, keyin to'xtash va odamga xabar. Unga bog'liq qadamlar ishlamaydi. Yarim bajarilgan holat ko'rinib turishi shart, chunki "playbook ishga tushdi" degani "hammasi bajarildi" degani emas.

### Tasdiq darvozasi

Tasdiq so'rovi tushunarli bo'lsin: nima qilinadi, qaysi nishonlarga, qanday dalil bilan, qaytarish yo'li qanday. "Tasdiqlaysizmi?" degan bo'sh tugma rezina muhrga aylanadi. Tasdiqlovchi kim, javob kelmasa nima bo'ladi (eskalatsiya, muddat) ham yoziladi.

### Blast radius

**Blast radius** - bitta xato yoki buzilgan playbook tegishi mumkin bo'lgan doira: nishonlar soni, aktiv muhimligi, soatiga amal soni. Himoya: nishon soni chegarasi, soatlik limit, himoyalangan ro'yxat (break-glass akkaunt, domen kontroller, monitoring serveri), muddatli bloklash va "kill switch" (avtomatikani bir tugma bilan to'xtatish). Avtomatika akkauntining o'zi ham nishon: unga eng kam huquq, alohida kalit va audit logi kerak (64-dars).

### Sinov va kuzatuv

Playbook dasturiy kod: versiyalanadi, ko'rib chiqiladi, sinov muhitida `dry-run` rejimida tekshiriladi va ishlab turganda o'lchanadi (nechta ishga tushdi, nechtasi tasdiqsiz, nechtasi qaytarildi). Manba formati o'zgarsa (maydon nomi), playbook jimgina noto'g'ri ishlashi mumkin (30-dars).

### Standartlar

**CACAO** (Collaborative Automated Course of Action Operations) 2.0 - OASIS Committee Specification: playbook'ni mashina o'qiydigan shaklda yozish. Workflow qadam turlari orasida parallel, shartli va takroriy qadamlar hamda boshqa playbook'ni chaqirish bor, qadam muvaffaqiyatsizligi uchun alohida yo'l (`on_failure`) ko'rsatiladi. **OpenC2** esa bitta himoya buyrug'ini vosita ishlab chiqaruvchidan mustaqil ifodalaydi: majburiy `Action` va `Target`, ixtiyoriy argumentlar va `Actuator` (buyruqni bajaruvchi), zarur bo'lsa buyruq identifikatori. CACAO oqimni, OpenC2 bitta amalni tasvirlaydi. Mahsulotingiz ularni qo'llashini tekshiring: qo'llamasa ham, tuzilma savollari (qaysi amal, qaysi nishon, muddat, javob) foydali.

### Avtomatlashtirishga nimadan boshlash

Avval o'lchang: qaysi alert turi ko'p takrorlanadi, triage'da qaysi qadamlar har safar bir xil, qaysi biri odam fikrini talab qiladi (84-dars savollari). Keyin eng ko'p vaqt oladigan va eng kam xavfli qadamni tanlang. Odatda bu enrichment: aktiv egasi, foydalanuvchi roli, manba IP geolokatsiyasi, shu obyektdagi oxirgi alertlar kartaga o'zi qo'shiladi. Tahlilchi qaror qiladi, mashina ma'lumot yig'adi.

Foydani faqat tejalgan daqiqalar bilan o'lchamang. Bitta avtomatlashtirilgan qadam uchun uni yozish, sinash va saqlash narxi ham bor: API o'zgaradi, huquqlar muddati tugaydi, maydon nomi almashadi. Oddiy hisob: oylik tejalgan vaqt = takrorlar soni * qo'lda ketgan daqiqa, undan saqlashga ketadigan vaqtni ayiring. Natija salbiy bo'lsa, runbook yetadi. Raqamlarni o'z kartalaringizdan oling.

### Kirish ma'lumotiga ishonch

Playbook ko'pincha tashqi ma'lumotga tayanadi: xat mavzusi, fayl nomi, foydalanuvchi nomi, URL. Bularni hujumchi yozishi mumkin. Shuning uchun qiymatni buyruq satriga yoki so'rovga qo'shib yubormang, ruxsat etilgan format bo'yicha tekshiring, va "nishon" sifatida faqat o'z reyestringizda bor obyektni qabul qiling. Aks holda avtomatika begona buyruqni sizning huquqingiz bilan bajaradigan vositaga aylanadi. Shu sabab LLM yordamchisi bilan triage qilinganda ham (109-dars) amal chiqarish qoidasi alohida va odam nazoratida qoladi.

Xuddi shunday, avtomatik boyitish natijasi eskirgan bo'lishi mumkin: aktiv egasi almashgan, DHCP manzili boshqa qurilmaga o'tgan. Tasdiq oynasida ma'lumotning qachon olinganini ko'rsating.

### Avtomatika to'xtaganda

SOAR o'zi ham tizim: u to'xtashi, navbati to'lib qolishi yoki integratsiya kaliti muddati tugashi mumkin. Shunda playbook qo'lda bajariladigan shaklda ham mavjud bo'lishi kerak, aks holda jamoa amalni unutib qo'ygan bo'ladi. Ishga tushmagan yoki jimgina muvaffaqiyatsiz bo'lgan playbook uchun alohida alert yozing (heartbeat, 30-dars). Yiliga bir necha marta avtomatikani o'chirib, qo'lda mashq o'tkazing va vaqtini solishtiring. Avtomatik bajarilgan har amal hodisa kartasida ko'rinsin: kim yoki nima, qachon, qaysi nishonga, qanday natija va qanday qaytariladi. "Tizim qildi" degan yozuv javobgarlikni yo'qotadi: har playbook'ning nomma-nom egasi bo'ladi.

## Misol: ikki marta ijro va keng nishon

```soc run
const pb = soc.ir.playbooks.account;
const opts = { incident: "INC-93", targets: ["b.aliyev"], approvals: ["disable", "enable"] };
const a = soc.ir.run(pb, { ...opts, fail: ["password"] });
console.log("1-yurish:", a.log.map((l) => `${l.step}=${l.status}`).join(" "));
const b = soc.ir.run(pb, { ...opts, done: a.done });
console.log("2-yurish:", b.log.map((l) => `${l.step}=${l.status}`).join(" "));
console.log("to'liqmi:", b.complete, "| kalit namunasi:", b.done[0]);
```

```text
1-yurish: evidence=done disable=done revoke=done password=failed mfa=blocked oauth=done mailrules=done enable=blocked
2-yurish: evidence=already disable=already revoke=already password=done mfa=done oauth=already mailrules=already enable=done
to'liqmi: true | kalit namunasi: account:INC-93:evidence:b.aliyev
```

Birinchi yurishda `password` muvaffaqiyatsiz, unga bog'liq `mfa` va `enable` bloklandi. Ikkinchi yurishda bajarilgan qadamlar `already`, faqat qolganlari bajarildi. Qayta urinish shu sabab xavfsiz.

Endi keng nishon. Modelda `maxTargets` standart qiymati 5.

```soc run
const pb = soc.ir.playbooks.account;
const targets = soc.users.filter((u) => !u.service).slice(0, 8).map((u) => u.user);
const r = soc.ir.run(pb, { incident: "INC-93b", targets });
const count = {};
for (const l of r.log) count[l.status] = (count[l.status] ?? 0) + 1;
console.log(targets.length, "nishon:", JSON.stringify(count));
soc.table(soc.ir.actions.filter((x) => x.on === "account" || x.on === "cloud").map((x) => ({ amal: x.id, buzish: x.disruption, qaytadi: x.reversible })));
```

```text
8 nishon: {"refused":8,"blocked":56}
 amal                 | buzish | qaytadi
----------------------+--------+---------
 disable-account      | 2      | true
 reset-password       | 1      | true
 revoke-sessions      | 1      | true
 deactivate-key       | 2      | true
 delete-key           | 2      | false
 revoke-role-sessions | 2      | true
```

`evidence` kabi o'qish qadami ham rad etildi: model keng nishonda tasdiqsiz hech narsani o'tkazmaydi. Real tizimda o'qish qadamlarini chegaradan chiqarish oqilona, lekin ko'p hajmli eksport ham o'z xavfiga ega. Jadvaldagi baholar o'quv modelniki, o'z muhitingiz uchun alohida tuziladi.

### Mashq: qaror darvozasi

```soc run
type Req = { reversible: boolean; disruption: number; criticality: string; targets: number; confidence: "low" | "high" };

function gate(r: Req): "auto" | "approval" | "manual" {
  // TODO: hozir hamma narsa avtomatik
  return "auto";
}

console.log(gate({ reversible: true, disruption: 0, criticality: "low", targets: 1, confidence: "high" }));
console.log(gate({ reversible: false, disruption: 3, criticality: "high", targets: 1, confidence: "high" }));
```

```soc test
const base = { reversible: true, disruption: 1, criticality: "medium", targets: 1, confidence: "high" };
check("yumshoq amal avtomatik", () => gate(base) === "auto");
check("qaytmas amal qo'lda", () => gate({ ...base, reversible: false, disruption: 0 }) === "manual");
check("kuchli buzish tasdiq", () => gate({ ...base, disruption: 2 }) === "approval");
check("muhim aktiv tasdiq", () => gate({ ...base, criticality: "critical" }) === "approval" && gate({ ...base, criticality: "high" }) === "approval");
check("nishonlar chegarasi", () => gate({ ...base, targets: 5 }) === "auto" && gate({ ...base, targets: 6 }) === "approval");
check("past ishonch tasdiq", () => gate({ ...base, confidence: "low" }) === "approval");
```

### Playbook'ni ko'rib chiqishda savollar

Yangi avtomatik qadamni qabul qilishdan oldin kod ko'rigiga o'xshash ko'rik o'tkaziladi. Savollar ro'yxati qisqa va har biriga yozma javob beriladi:

1. Qadam ikki marta ishlasa natija o'zgaradimi?
2. Yarim yo'lda to'xtasa, tizim qaysi holatda qoladi va buni kim ko'radi?
3. Noto'g'ri nishon berilsa, eng yomon oqibat nima?
4. Qaytarish amali bormi va u sinalganmi?
5. Qadam qaysi huquq bilan ishlaydi, shu huquq boshqa nimaga yetadi?
6. API javob bermasa yoki limitga urilsa, qancha kutadi va qachon odamni chaqiradi?

Sinov uchun yaxshi usul - `dry-run`: playbook haqiqiy alertlarda ishlaydi, lekin amalni bajarmay, "nima qilgan bo'lardim" deb yozadi. Bir necha hafta natija tahlilchi qarori bilan solishtiriladi. Farqlar qoida yoki darvozaning kamchiligini ko'rsatadi. Mos kelish yetarli bo'lgandan keyin avval eng kichik nishon guruhida yoqiladi, keyin kengaytiriladi. Bosqichma-bosqich joylashtirish oddiy dasturiy ta'minotdagidek: xato kichik guruhda ko'rinadi.

Avtomatik yopish alohida ehtiyot talab qiladi. Alertni mashina yopsa, noto'g'ri yopilgan hodisani hech kim ko'rmaydi. Shuning uchun avtomatik yopilganlarning tasodifiy namunasini odam muntazam tekshiradi va topilgan xatolar qoidaga qaytariladi. Yopish sababi har holatda yozuvda qoladi, shunda keyin qaysi qoida nechta alertni yopganini sanash mumkin.

### Misol: dispetcher akkaunti

Muammodagi holatni darvoza bilan qayta ko'ring. Qoida shubhali kirishni ko'rdi, ishonch past (VPN manzili o'zgargan bo'lishi mumkin), nishonlar ko'p va ular orasida ish vaqtidagi dispetcherlar bor. Bunday kirish bilan akkaunt o'chirish tasdiqsiz o'tmasligi kerak. Avtomatika o'rniga quyidagini qiladi: kirishlarni boyitadi, egasidan boshqa kanal orqali tasdiq so'raydi, bir nechta nishon bir vaqtda chiqsa bitta umumiy alert ochadi va sababni (provayder manzili o'zgarishi) tekshirishni taklif qiladi. Ko'p o'xshash alert birga kelishi hujum belgisi ham, muhit o'zgarishi belgisi ham bo'lishi mumkin, va buni farqlash odam ishi.

## Qachon qo'llamaslik kerak

**Qoidasi sinovdan o'tmagan alertga amal ulamang.** False positive darajasi noma'lum yoki yuqori qoidaga avtomatik containment qo'shish - xatoni avtomatlashtirish (34-dars base rate).

**Kam uchraydigan, har safar boshqacha hodisa.** Avtomatlashtirish narxi qaytmaydi; yozma runbook yetadi.

**Jarayon tushunarsiz bo'lsa.** Avval qo'lda bir necha marta to'g'ri bajaring, keyin kodga ko'chiring.

**Dalil yo'qoladigan amal.** Qayta o'rnatish yoki o'chirishni avtomatlashtirmang.

**Odam charchog'ini tasdiq bilan yashirmang.** Tasdiqlovchi hammasini o'qimasdan bossa, darvoza yo'q. Tasdiq so'rovlari soni ham o'lchanadi.

## Amalda nima qilish kerak

- playbook qadamlarini toifalang: o'qish, yozuv, qaytariladigan, qaytmas;
- har amalga idempotent kalit, muddat, qaytarish amali va muvaffaqiyat tekshiruvi yozing;
- himoyalangan ro'yxat, nishon va soatlik limit, kill switch qo'ying;
- avtomatika akkauntiga eng kam huquq va alohida audit;
- oyiga bir marta: nechta amal qaytarildi va nega, shu asosda qoida yoki darvozani tuzating.

## Xulosa

- O'qish va boyitishni avtomatlashtiring, sezilarli amalga tasdiq, qaytmas amal odamda.
- Idempotent kalit va holatni o'qish qayta urinishni xavfsiz qiladi.
- Muvaffaqiyatsiz qadam bog'liqlarini bloklaydi va ko'rinadigan bo'ladi.
- Blast radius: nishon, chastota va himoyalangan ro'yxat chegaralari, kill switch.
- Keyingi dars hodisa tugagandan keyingi tahlil va choralar.
