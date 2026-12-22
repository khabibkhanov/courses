---
n: 85
slug: severity-va-scoping
title: "Severity va scoping: ta'sir, ustuvorlik va hodisa chegarasi"
summary: "Hodisa qanchalik og'ir va qayergacha yetgan: severity ta'sir va aktiv muhimligidan, NCISS uslubidagi og'irlikli ball, iterativ scoping va umumiy infratuzilma obyektlari tuzog'i. Phishing ssenariysida bitta domendan boshlab hostlar, akkauntlar va qo'shimcha qabul qiluvchilar topiladi."
duration: 50
sources:
  - id: cisa-ncisss
    note: "Og'irlikli o'rtacha formulasi, sakkiz toifa, tashkilotga xos og'irliklar, ustuvorlik darajalari va bir nechta bog'liq hodisa cheklovi"
  - id: nist-61r3
    note: "RS.MA-03 va RS.MA N2 (ustuvorlik omillari), RS.MA-04, DE.AE-04 (ta'sir va qamrovni baholash), RS.AN-08 (hodisa ko'lamini baholash va tasdiqlash)"
  - id: pagerduty-severity
    note: "SEV-1..SEV-5 tavsiflari, major incident chegarasi va ikkilanganda yuqorisini tanlash"
quiz:
  - q: "NCISS usulida ball qanday hisoblanadi?"
    options:
      - "Sakkiz toifaning eng og'ir bahosi to'g'ridan-to'g'ri daraja bo'ladi"
      - "Og'irlikli yig'indi nazariy min va max orasida 0-100 shkalasiga keltiriladi"
      - "Alertlar soni ta'sirlangan aktivlar soniga bo'linib, foizda beriladi"
      - "Zaifliklarning CVSS bali aktivlar soni og'irligiga ko'paytiriladi"
    answer: 1
    explain: "Har javob bali toifa og'irligiga ko'paytiriladi, yig'indidan minimum ayiriladi va diapazonga bo'linadi. Og'irliklarni tashkilot o'zi belgilaydi."
  - q: "PagerDuty hujjatiga ko'ra SEV-2 yoki SEV-1 ekaniga ishonchingiz komil emas. Nima qilasiz?"
    options:
      - "Pastini tanlab, odamlarni bekorga uyg'otmaslik uchun dalil kutasiz"
      - "Darajani bo'sh qoldirib, mezonni kelishish uchun majlis chaqirasiz"
      - "SIEM yorlig'ini ko'chirasiz: muallif baholagan"
      - "Yuqori darajani tanlab, keyingi tahlilda qayta ko'rasiz"
    answer: 3
    explain: "Hujjat hodisa paytida darajani bahslashmaslikni, yuqorisini olib keyin postmortem'da ko'rib chiqishni maslahat beradi."
  - q: "Scoping paytida DNS serveri `dc01` hamma ish stansiyalari bilan bog'liq ko'rinadi. To'g'ri yondashuv qaysi?"
    options:
      - "Undan avtomatik kengaytirmaslik, alohida va qo'lda tekshirish"
      - "Hamma ulangan hostni buzilgan deb e'lon qilish"
      - "`dc01` ni tergovdan butunlay chiqarish va qaytmaslik"
      - "Uni darhol o'chirish"
    answer: 0
    explain: "Umumiy infratuzilma obyekti orqali kengaytirish butun tarmoqni 'bog'liq' qiladi. Lekin u buzilgan bo'lishi ham mumkin, shuning uchun qo'lda tekshiriladi."
  - q: "Phishing xati yana uch kishiga borgani topildi. Bu nimani isbotlaydi?"
    options:
      - "Uch akkaunt ham buzilgan: bir xil domendan bir xil xat yetib borgan"
      - "Faqat xat yetkazilganini: ochish va bosishga alohida dalil kerak"
      - "Hech narsani: asosiy host topilgan, qolganlar tekshirilmaydi"
      - "Filtr o'tkazgani uchun uchchalasida ham process ishga tushgan"
    answer: 1
    explain: "Qabul qilish buzilish emas. Ular tekshirish ro'yxatiga kiradi: DNS, proxy va login yozuvlari bosgan-bosmaganini ko'rsatadi."
  - q: "Scoping natijasida yangi obyekt chiqmay qoldi. Bu qamrov to'liq ekanini isbotlaydimi?"
    options:
      - "Ha: yangi obyekt chiqmadi, demak hamma narsa topilgan"
      - "Ha, agar oxirgi raundda yangi hodisa qo'shilmagan bo'lsa"
      - "Yo'q: logsiz manbalar, saqlash muddati va seed tanlovi ko'r joy qoldiradi"
      - "Yo'q: umumiy obyekt bor tarmoqda hamma host buzilgan sanaladi"
    answer: 2
    explain: "Iterativ qidiruv faqat bor telemetriyada va tanlangan bog'lanishlar bo'yicha yuradi. Cheklovlar hisobotda yoziladi."
  - q: "`RS.MA-04` dagi eskalatsiya va elevation farqi qaysi?"
    options:
      - "Eskalatsiya resurs yoki muddatni oshiradi, elevation yuqori boshqaruvni jalb etadi"
      - "Ikkalasi bitta amalning ikki nomi: hodisani keyingi darajadagi tahlilchiga uzatish"
      - "Eskalatsiya faqat texnik jamoaga, elevation esa faqat huquqshunos va regulyatorga xabar"
      - "Elevation hodisa severity'sini ko'tarish, eskalatsiya esa u uchun yangi karta ochish"
    answer: 0
    explain: "Hujjat ikkalasini ajratadi: biri javobga kuch qo'shadi, ikkinchisi qaror darajasini ko'taradi."
task:
  title: "Iterativ scoping: umumiy obyektdan o'tmaslik"
  prompt: |
    `expand(events, seeds, maxNeighbors)` funksiyasini yozing. Har yozuvda `keys` - obyektlar ro'yxati (`host:...`, `user:...`, `domain:...`).

    1. Obyektning **qo'shnilari** - u bilan hech bo'lmasa bitta yozuvda birga uchragan boshqa obyektlar (barcha yozuvlar bo'yicha).
    2. Seed'lardan boshlab, topilgan obyekt qatnashgan yozuvlardagi yangi obyektlar qo'shiladi va yangi obyekt chiqmaguncha davom etadi.
    3. Qo'shnilari soni `maxNeighbors` dan **ko'p** obyekt qo'shilmaydi va u orqali yurilmaydi, `skipped` ga yoziladi.

    Natija: `{ found, skipped }`, ikkalasi alifbo tartibida. `found` seed'larni ham o'z ichiga oladi.
  lang: ts
  starter: |
    type Rec = { id: string; keys: string[] };

    function expand(events: Rec[], seeds: string[], maxNeighbors: number): { found: string[]; skipped: string[] } {
      // TODO: yangi obyekt chiqmaguncha kengaytiring, umumiy obyektlardan o'tmang
      const found = new Set(seeds);
      for (const e of events) if (e.keys.some((k) => found.has(k))) e.keys.forEach((k) => found.add(k));
      return { found: [...found].sort(), skipped: [] };
    }

    const logs: Rec[] = [
      { id: "1", keys: ["host:ws-117", "domain:bad.test"] },
      { id: "2", keys: ["host:ws-117", "user:s.toirova"] },
      { id: "3", keys: ["user:s.toirova", "host:mail"] },
      { id: "4", keys: ["host:ws-117", "host:dc01"] },
      { id: "5", keys: ["host:dc01", "user:a.karimov"] },
      { id: "6", keys: ["host:dc01", "user:b.aliyev"] },
      { id: "7", keys: ["host:dc01", "user:n.yusupova"] },
    ];
    console.log(expand(logs, ["domain:bad.test"], 3));
  solution: |
    type Rec = { id: string; keys: string[] };

    function expand(events: Rec[], seeds: string[], maxNeighbors: number): { found: string[]; skipped: string[] } {
      const neighbors = new Map<string, Set<string>>();
      for (const e of events) for (const a of e.keys) {
        const set = neighbors.get(a) ?? new Set<string>();
        neighbors.set(a, set);
        for (const b of e.keys) if (a !== b) set.add(b);
      }
      const found = new Set(seeds);
      const skipped = new Set<string>();
      let frontier = [...seeds];
      while (frontier.length) {
        const next: string[] = [];
        for (const e of events) {
          if (!e.keys.some((k) => frontier.includes(k))) continue;
          for (const k of e.keys) {
            if (found.has(k)) continue;
            if ((neighbors.get(k)?.size ?? 0) > maxNeighbors) skipped.add(k);
            else { found.add(k); next.push(k); }
          }
        }
        frontier = next;
      }
      return { found: [...found].sort(), skipped: [...skipped].sort() };
    }

    const logs: Rec[] = [
      { id: "1", keys: ["host:ws-117", "domain:bad.test"] },
      { id: "2", keys: ["host:ws-117", "user:s.toirova"] },
      { id: "3", keys: ["user:s.toirova", "host:mail"] },
      { id: "4", keys: ["host:ws-117", "host:dc01"] },
      { id: "5", keys: ["host:dc01", "user:a.karimov"] },
      { id: "6", keys: ["host:dc01", "user:b.aliyev"] },
      { id: "7", keys: ["host:dc01", "user:n.yusupova"] },
    ];
    console.log(expand(logs, ["domain:bad.test"], 3));
  solutionNotes: |
    - Qo'shnilar avval bir marta hisoblanadi, keyin kengaytirish raundma-raund yuradi.
    - `frontier` faqat oxirgi raundda qo'shilgan obyektlar: tugash sharti shu ro'yxat bo'shashi.
    - Bitta o'tishda yozuvlar tartibiga tayanadigan yechim teskari tartibdagi zanjirni to'liq yurmaydi.
    - `skipped` natijaning bir qismi: tahlilchi aynan shu obyektlarni qo'lda ko'radi.
  checklist:
    - "yangi obyekt chiqmaguncha takrorlanadi"
    - "umumiy obyekt found ga kirmaydi va undan yurilmaydi"
    - "umumiy obyekt skipped da ko'rinadi"
    - "natija tartiblangan"
---

## Muammo

Bitta xodim "ish haqi varaqasi" xatidagi havolani bosdi. Alert bitta host haqida: `ws-117`. Rahbar ikki savol beradi: bu qanchalik yomon va faqat shu kompyutermi? Birinchi javob noto'g'ri bo'lsa, jamoa yo arzimas holatga hammani uyg'otadi, yo crown jewel xavf ostida turganida tong otishini kutadi. Ikkinchi javob noto'g'ri bo'lsa, `ws-117` tozalanadi, hujumchi esa ikkinchi hostda qoladi va bir haftadan keyin qaytadi.

Severity va scoping bir-biridan ajralmaydi: og'irlik qamrovga bog'liq, qamrov esa qancha kuch ajratishni belgilaydigan og'irlikka bog'liq.

## Asosiy g'oya

### Severity nimadan chiqadi

800-61r3 ustuvorlik omillariga misol qilib aktiv muhimligi, hodisaning funksional ta'siri, ma'lumotga ta'siri, kuzatilgan faoliyat bosqichi, tahdid egasi tavsifi va tiklanish imkonini sanaydi. `RS.MA-03` javob qanchalik tez bo'lishini qamrov, ehtimoliy ta'sir, vaqtga sezgirlik va mavjud resurs bo'yicha belgilashni tavsiya qiladi. SIEM qoidasining "high" yorlig'i bu ro'yxatda yo'q: u qoida muallifining taxmini, hodisaning ta'siri emas.

Laboratoriyadagi `soc.ir.severity` uchta kirishli o'quv matritsasi: ta'sir (1-4), aktiv muhimligi (`low` dan `critical` gacha) va hodisa hozir davom etyaptimi. Natija SEV1 (eng og'ir) dan SEV4 gacha.

PagerDuty o'z hujjatida SEV-1 dan SEV-5 gacha tavsif beradi: SEV-1 ommaviy xabar va rahbariyat bilan aloqani talab qiladigan kritik holat, SEV-3 dan yuqorisi "major incident" hisoblanadi va to'liq javob jarayonini ishga tushiradi. Ikki daraja orasida ikkilanilsa, yuqorisi olinadi va bahs keyinga qoldiriladi. Bu bir kompaniyaning mahsulot nosozliklari uchun tili. O'z tashkilotingizda har darajaga o'lchanadigan mezon va u ishga tushiradigan harakat yoziladi: kim uyg'otiladi, qancha vaqtda, kim xabar oladi.

### Ta'sirni uch tomondan so'rash

Ta'sirni bitta son bilan baholashdan oldin uchta alohida savol bering. Funksional ta'sir: qaysi xizmat hozir ishlamayapti yoki ishonib bo'lmaydi (dispetcherlik, `api`, pochta)? Ma'lumotga ta'sir: maxfiylik, yaxlitlik yoki shaxsga doir ma'lumotga tegilganmi, tegilgan bo'lishi mumkinmi? Tiklanish: toza nusxa bormi va qancha vaqt kerak? Uchta javob har xil tomonga tortishi mumkin: ma'lumot o'g'irlanishida xizmat to'liq ishlayveradi, severity esa baribir yuqori. Ma'lumot savoliga "bilmaymiz" javobi berilsa, uni past deb emas, tekshiriladigan ochiq savol deb yozing, chunki xabar berish majburiyati ham shunga bog'liq (2 va 88-darslar).

### NCISS: og'irlikli ball

CISA NCISS sakkiz toifada savol beradi: Functional Impact, Observed Activity, Location of Observed Activity, Actor Characterization, Information Impact, Recoverability, Cross-Sector Dependency va Potential Impact. Har javob bali toifa og'irligiga ko'paytiriladi va natija 0-100 oralig'iga keltiriladi:

```text
ball = (sum(w_i * v_i) - min) / (max - min) * 100
```

Bu yerda `min` va `max` mumkin bo'lgan eng kichik va eng katta og'irlikli yig'indi. Og'irlik va shkalalarni har tashkilot o'z xavf bahosidan oladi. Natijaga Emergency, Severe, High, Medium, Low yoki Baseline ustuvorligi beriladi (Baseline ikki turga bo'linadi). NCISS milliy darajadagi ta'sirni baholash uchun tuzilgan va bir nechta bog'liq hodisaning birgalikdagi xavfini hisoblamaydi: buni ekspert qo'lda ko'taradi.

Formuladan olinadigan foyda aniq son emas, **qaysi omillar baholanganini** yozib qoldirish. Ikki tahlilchi bir xil omilga har xil baho bersa, farq ko'rinadi.

## Chuqurroq: scoping

### Iterativ kengaytirish

`DE.AE-04` ta'sir va qamrovni baholab, keyin **qayta ko'rib aniqlashtirishni** tavsiya qiladi. `RS.AN-08` esa hodisa ko'lamini baholash va tasdiqlashni alohida natija qiladi va ogohlantiradi: bu qadam o'tkazib yuborilsa yoki yuzaki bajarilsa, ko'lam kichik baholanadi va hodisa boshqa nishonlarda davom etadi. Tavsiya: buzilish ko'rsatkichlari va persistence dalilini ma'lum nishonlarda ham, boshqa ehtimoliy nishonlarda ham qidiring.

Usul oddiy sikl:

1. Boshlang'ich izlardan (seed) boshlang: domen, IP, hash, akkaunt, host.
2. Shu obyekt qatnashgan hodisalarni oling.
3. Ulardagi yangi obyektlarni ro'yxatga qo'shing.
4. Yangi obyekt chiqmaguncha takrorlang, keyin qo'lda tekshiring.

```mermaid
flowchart LR
  A["seed: domen"] --> B["host va akkaunt"]
  B --> C["yangi manzil va server"]
  C --> D["boshqa qabul qiluvchilar"]
  D --> E{"yangi obyekt bormi?"}
  E -->|"ha"| B
  E -->|"yo'q"| F["qo'lda tekshirish va cheklovlarni yozish"]
```

### Umumiy obyekt tuzog'i

Domain controller, DNS serveri, NAT manzili va fayl serveri deyarli hamma bilan bog'lanadi. Algoritm ular orqali yursa, ikki qadamdan keyin butun tarmoq "hodisaga aloqador" bo'lib qoladi. Shuning uchun qo'shnilari ko'p obyektdan avtomatik kengaytirilmaydi, u alohida ro'yxatga tushadi va qo'lda ko'riladi. Ikkinchi himoya: faqat **shubhali** hodisalar orqali kengaytirish. Hamma hodisani olsangiz, xodimning oddiy ish trafigi ham zanjirga kiradi.

Ikkalasining ham narxi bor. Umumiy obyekt rostdan buzilgan bo'lsa, chegara uni yashiradi. Filtr tor bo'lsa, hali shubhali deb tanilmagan hodisa qoladi. Demak filtr va chegara tahlil faraziga aylanadi va hisobotda yoziladi.

### Seed va vaqt oynasi

Scoping sifati boshlang'ich izga bog'liq. Juda keng seed (umumiy cloud manzili, mashhur domen) begona faoliyatni tortadi, juda tor seed (bitta fayl hash'i) esa boshqa nusxani ko'rmaydi. Shuning uchun har xil turdagi bir nechta seed ishlating va har biridan chiqqan natijani solishtiring. Vaqt oynasi ham faraz: birinchi alertdan boshlab qarasangiz, undan oldingi kirish yo'li qolib ketadi. Oynani orqaga, log saqlanadigan chegaragacha kengaytiring va qayerda tugaganini yozing (20-21 darslardagi retention masalasi).

### Ro'yxat emas, holat

Topilgan obyektlarni bitta "zararlangan" ro'yxatiga qo'shmang. Har biriga holat bering:

| Holat | Ma'nosi | Misol |
|---|---|---|
| Tasdiqlangan | buzilishga bevosita dalil bor | `ws-117` da shubhali process va tashqi ulanish |
| Gumon | bog'lanish bor, dalil yetarli emas | xat olgan, bosgani noma'lum |
| Tekshirilgan, iz topilmadi | qaysi manba va oraliqda qaralgani yozilgan | DNS logida domen so'ralmagan |
| Tekshirib bo'lmaydi | telemetriya yo'q | agentsiz host |

Uchinchi va to'rtinchi qatorni aralashtirmang. Containment va eradication ro'yxati birinchi ikki holatdan tuziladi, to'rtinchisi esa alohida xavf sifatida rahbariyatga aytiladi.

Scoping bir martalik ish emas. Har yangi artefakt (yangi manzil, yangi akkaunt, yangi fayl nomi) yangi seed bo'ladi. Siklni yangi narsa chiqmaguncha va ochiq gumonlar tekshirilguncha davom ettiring, lekin har raund natijasini vaqti bilan yozing: keyin "bu hostni qachon bilgan edik" degan savol albatta beriladi.

## Misol: bitta domendan boshlab

> **Ta'lim maqsadida.** Phishing xati ortidan endpoint buzilishi izi bu yerda sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin; pochta va brauzer yozuvlarini faqat vakolat va zarur hajmda ko'ring (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

Seed - phishing domeni. Kengaytirish faqat shubhali hodisalar orqali. Laboratoriyada shubhalilik javob kaliti `truth` dan olinadi. Real hodisada bunday kalit yo'q: o'rniga tahlilchi IOC, noodatiy process va yangi manzillar bo'yicha filtr yozadi, natija esa undan yomonroq bo'ladi.

```soc run
const d = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["phishing-endpoint"] });
// Laboratoriya javob kaliti (truth): real hodisada bu filtrni tahlilchining dalili almashtiradi.
const suspicious = (e: any) => d.malicious(e);
const s = soc.ir.scope(d.events, ["domain:avtopark-hujjat.test"], { rounds: 3, filter: suspicious });
for (const r of s.rounds) console.log(`raund ${r.round}: ${r.events} hodisa, yangi: ${r.added.join(", ") || "-"}`);
console.log("jami hodisa:", s.events.length, "/ ssenariyda:", d.events.filter(suspicious).length);
console.log("umumiy deb to'xtatilgan:", s.skipped.map((x) => `${x.entity}(${x.neighbors})`).join(", ") || "-");
const all = soc.ir.scope(d.events, ["domain:avtopark-hujjat.test"], { rounds: 3 });
console.log("filtrsiz:", all.events.length, "hodisa,", all.entities.length, "obyekt,", all.skipped.length, "ta umumiy obyekt");
```

```text
raund 1: 2 hodisa, yangi: host:ws-117, host:dc01, user:s.toirova, ip:203.0.113.45
raund 2: 94 hodisa, yangi: host:mail, ip:203.0.113.41
raund 3: 3 hodisa, yangi: user:u.sobirov, user:l.jalolova, user:f.olimova
jami hodisa: 99 / ssenariyda: 99
umumiy deb to'xtatilgan: -
filtrsiz: 92 hodisa, 2 obyekt, 3 ta umumiy obyekt
```

Birinchi raundda domendan `ws-117`, akkaunt, tashqi manzil va `dc01` chiqdi. `dc01` bu yerda faqat DNS so'rovini qabul qilgani uchun ro'yxatga tushgan: mexanik bog'lanish buzilgan degani emas. Ikkinchi raundda pochta serveri va xat yuboruvchi manzil qo'shildi, uchinchisida yana uch qabul qiluvchi. Ular xatni **olgan**, bosgani hali isbotlanmagan: keyingi tekshiruv ularning DNS va proxy yozuvlari.

Oxirgi satr filtrsiz variantni ko'rsatadi. Domen va tashqi IP topildi, lekin `ws-117`, `dc01` va xodim akkaunti umumiy deb to'xtatildi: oddiy ish trafigi hisobga olinganda hatto zararlangan ish stansiyasining qo'shnilari ham chegaradan (modelda 15) oshib ketadi. Natijada 92 hodisa topiladi, ammo pochta serveri, yuboruvchi va boshqa qabul qiluvchilar ko'rinmay qoladi. Hodisa soni katta bo'lishi qamrov to'liqligini bildirmaydi. `skipped` ro'yxatida `ws-117` turgani tahlilchiga aniq vazifa: uni qo'lda, shubhali hodisalarini ajratib ko'ring.

### Og'irlikni baholash

Endi omillarni yozib ball olamiz va matritsa bilan solishtiramiz. Quyidagi to'rt omil va ularning og'irligi shu misol uchun tanlangan:

```soc run
const factors = [
  { name: "funksional ta'sir", weight: 3, value: 1, max: 4 },
  { name: "ma'lumot ta'siri", weight: 3, value: 2, max: 4 },
  { name: "tiklanish mehnati", weight: 2, value: 1, max: 4 },
  { name: "tarqalish", weight: 2, value: 2, max: 4 },
];
const sc = soc.ir.score(factors);
console.log("ball:", sc.score, "daraja (model):", sc.level);
const rows = [
  [1, "low", false], [2, "high", false], [2, "high", true], [3, "critical", false], [4, "critical", true],
] as const;
for (const [impact, crit, active] of rows) console.log(`ta'sir ${impact}, aktiv ${crit}, faol ${active ? "ha" : "yo'q"} -> ${soc.ir.severity(impact, crit, active)}`);
```

```text
ball: 37.5 daraja (model): medium
ta'sir 1, aktiv low, faol yo'q -> SEV4
ta'sir 2, aktiv high, faol yo'q -> SEV3
ta'sir 2, aktiv high, faol ha -> SEV2
ta'sir 3, aktiv critical, faol yo'q -> SEV2
ta'sir 4, aktiv critical, faol ha -> SEV1
```

Ball 37.5, model darajasi `medium`. Daraja chegaralari modelniki, CISA'niki emas. Matritsada esa aktiv muhimligi va faollik natijani keskin o'zgartiradi: ta'sir 2 va aktiv `high` bo'lgan ikki qatorda faqat faollik farqi SEV3 ni SEV2 ga ko'tardi. Eslatma: ikki usulning natijasi (ball va SEV) bir-biriga avtomatik o'tmaydi. Qaysi biri navbat tartibini va kimni uyg'otishni belgilashini tashkilot bitta qilib tanlaydi, aks holda ikki tahlilchi ikki xil tilda gapiradi. Scoping'da `db01` yoki `dc01` ga aloqador dalil chiqsa, daraja qayta hisoblanadi. Severity bir marta qo'yiladigan yorliq emas.

### Mashq: iterativ scoping

Kengaytirishni o'zingiz yozing: zanjir oxirigacha yursin, ko'p qo'shnili obyektdan esa o'tmasin. Starter cheklovsiz yuradi va `dc01` orqali begona akkauntlarni ham "buzilgan" qilib qo'yadi.

```soc run
type Rec = { id: string; keys: string[] };

function expand(events: Rec[], seeds: string[], maxNeighbors: number): { found: string[]; skipped: string[] } {
  // TODO: yangi obyekt chiqmaguncha kengaytiring, umumiy obyektlardan o'tmang
  const found = new Set(seeds);
  for (const e of events) if (e.keys.some((k) => found.has(k))) e.keys.forEach((k) => found.add(k));
  return { found: [...found].sort(), skipped: [] };
}

const logs: Rec[] = [
  { id: "1", keys: ["host:ws-117", "domain:bad.test"] },
  { id: "2", keys: ["host:ws-117", "user:s.toirova"] },
  { id: "3", keys: ["user:s.toirova", "host:mail"] },
  { id: "4", keys: ["host:ws-117", "host:dc01"] },
  { id: "5", keys: ["host:dc01", "user:a.karimov"] },
  { id: "6", keys: ["host:dc01", "user:b.aliyev"] },
  { id: "7", keys: ["host:dc01", "user:n.yusupova"] },
];
console.log(expand(logs, ["domain:bad.test"], 3));
```

```soc test
const r = () => expand(logs, ["domain:bad.test"], 3);
check("ikkinchi va uchinchi qadamdagi obyektlar topiladi", () => ["host:ws-117", "user:s.toirova", "host:mail"].every((k) => r().found.includes(k)));
check("umumiy server o'tib ketiladi va ro'yxatda ko'rsatiladi", () => r().skipped.join() === "host:dc01" && !r().found.includes("host:dc01"));
check("umumiy server orqali begona akkauntlar qo'shilmaydi", () => !r().found.includes("user:b.aliyev") && !r().found.includes("user:a.karimov"));
check("chegara katta bo'lsa server ham kiradi", () => expand(logs, ["domain:bad.test"], 10).found.includes("user:b.aliyev"));
check("teskari tartibdagi zanjir ham to'liq yuradi", () => expand([{ id: "a", keys: ["h:3", "h:4"] }, { id: "b", keys: ["h:2", "h:3"] }, { id: "c", keys: ["h:1", "h:2"] }], ["h:1"], 5).found.join() === "h:1,h:2,h:3,h:4");
```

### Ko'lam bayonoti

Scoping natijasi ro'yxat emas, tasdiqlanadigan bayonot bo'lishi kerak. Rahbar va keyingi smena uchun to'rt qatorli shakl yetadi:

| Qator | Nima yoziladi |
|---|---|
| Tasdiqlangan | dalil bilan bog'langan host, akkaunt va manzillar, har biri uchun dalil turi |
| Gumon | bog'lanish bor, lekin zarar izi hali yo'q obyektlar |
| Tekshirilmagan | logi yo'q, saqlash muddati o'tgan yoki `skipped` ro'yxatida qolgan joylar |
| Vaqt oralig'i | birinchi va oxirgi ma'lum iz hamda qaysi davr qidirilgani |

Uchinchi qator eng ko'p tushib qoladi va eng qimmati. "Boshqa hostlarda topilmadi" jumlasi log yig'ilmagan hostlar uchun hech narsani anglatmaydi. Shuning uchun har salbiy natijaga qaysi manba va qaysi davr qidirilgani qo'shiladi. Yangi dalil chiqsa bayonot yangilanadi, eski versiyasi esa kartada qoladi: qaysi qaror o'sha paytdagi qanday bilimga tayanganini keyin tushunish mumkin bo'ladi.

## Qachon qo'llamaslik kerak

**Ballni aniq o'lchov deb ko'rsatmang.** 37.5 kirishlar baholaridan chiqqan; bitta omilni bir pog'ona o'zgartirsangiz natija siljiydi. Rahbarga son bilan birga qaysi ta'sir ko'rilganini ayting.

**Severity'ni tanqidga qarshi qalqon qilmang.** Hamma narsani SEV1 qilish navbatni va odamlarni yeydi, hammasini past qo'yish esa javobni kechiktiradi. Darajani postmortem'da tekshiring.

**Scoping tugashini kutib containment'ni cheksiz kechiktirmang.** Faol shifrlash yoki ma'lumot chiqishi bo'lsa, avval cheklanadi, qamrov parallel davom etadi (86-dars).

**Bog'lanishni sababiyat deb o'qimang.** Bir IP'ni ko'rgan ikki host shu IP orqali bir-biriga ta'sir qilgan degani emas.

**Telemetriyasiz hostni toza demang.** Agent o'rnatilmagan yoki log saqlash muddati o'tgan bo'lsa, natija "topilmadi", "buzilmagan" emas (52-dars).

**Xodimlarni keraksiz tekshirmang.** Xat olgan har kimning butun faoliyatini ochish o'rniga, hodisaga oid domen va vaqt oralig'i bilan qidiring.

## Amalda nima qilish kerak

- Har severity darajasiga mezon va harakat yozing: javob vaqti, kim xabar oladi.
- Aktivlar ro'yxatidagi muhimlik va egani alert bilan birga ko'rsating.
- Scoping yozuvida seed'lar, filtr, o'tkazib yuborilgan umumiy obyektlar va tekshirilmagan manbalar bo'lsin.
- Umumiy obyektlar (DC, DNS, NAT, fayl serveri) ro'yxatini oldindan tuzing va ularni tekshirish tartibini yozing.
- Yangi dalil chiqqanda severity'ni qayta baholang va o'zgarish sababini kartaga yozing.
- Resurs yetmasa eskalatsiya, qaror darajasi yetmasa elevation qiling.

## Xulosa

- Severity ta'sir, aktiv muhimligi va faollikdan chiqadi, qoida yorlig'idan emas.
- NCISS og'irlikli ball omillarni ko'rinadigan qiladi; og'irliklar va chegaralar tashkilot tanlovi.
- Scoping iterativ sikl: seed, hodisalar, yangi obyektlar, qo'lda tekshirish.
- Umumiy obyektlar va filtrsiz qidiruv qamrovni yo portlatadi, yo to'xtatib qo'yadi.
- "Topilmadi" bor telemetriya doirasidagi natija. Keyingi dars aniqlangan chegaraga qarab containment qarorini tanlaydi.
