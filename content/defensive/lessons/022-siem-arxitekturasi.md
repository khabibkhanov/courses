---
n: 22
slug: siem-arxitekturasi
title: "SIEM arxitekturasi: yig'ishdan alertgacha bo'lgan yo'l"
summary: "SIEM ichida log qaysi bosqichlardan o'tadi: yig'ish, parsing, normalizatsiya, boyitish, indekslash, qoida va alert. Issiq, iliq va sovuq saqlash, schema on write va schema on read, data lake, XDR va SOAR farqi. Laboratoriyada bir kunlik loglar butun yo'ldan o'tkaziladi, manbalar hajmi va yetkazish kechikishi o'lchanadi."
duration: 45
sources:
  - id: nist-800-92
    note: "Log boshqaruvi infratuzilmasining uch qatlami (3.1), umumiy funksiyalar: parsing, filtrlash, agregatsiya, normalizatsiya, korrelyatsiya (3.2); SIEM va uning agentli hamda agentsiz yig'ishi (3.4)"
  - id: mitre-11-strategies
    note: "Strategiya 7 va 8: schema on write va schema on read, issiq va sovuq saqlash qatlamlari, SOAR vazifasi"
  - id: elastic-siem
    note: "Elastic Security misolida SIEM mahsuloti: integratsiyalar orqali yig'ish va aniqlash qoidalari; EDR/XDR platforma alohida tilga olinadi"
  - id: ocsf
    note: "Ochiq hodisa sxemasi: normalizatsiya bosqichi uchun standart namunasi"
quiz:
  - q: "SIEM'da qoida bor, lekin kerakli log manbasi ikki soatdan beri kechikib kelyapti. Qoida har daqiqada oxirgi 5 daqiqani hodisa vaqti bo'yicha tekshiradi. Natija qanday?"
    options:
      - "Qoida ularni keyingi ishga tushishda ko'radi"
      - "Ular oynadan eski bo'lib keladi va alert chiqmasligi mumkin"
      - "SIEM kechikkan yozuvlarni o'chiradi"
      - "Kechikkan har bir hodisa uchun qoida alertni ikki marta chiqaradi"
    answer: 1
    explain: "Qoida hodisa vaqti bo'yicha oxirgi 5 daqiqani ko'rsa, ikki soat oldingi vaqtli yozuv hech qaysi ishga tushishga tushmaydi. Shuning uchun kechikish o'lchanadi, qoida oynasi unga moslanadi yoki kelish vaqti bo'yicha qayta tekshiruv qilinadi (27 va 30-darslar)."
  - q: "Normalizatsiya bosqichi nima beradi?"
    options:
      - "Takroriy maydonlarni olib tashlab, log hajmini va litsenziya narxini keskin kamaytiradi"
      - "Turli manbalardagi yozuvlarni bog'lab, hujum zanjirini o'zi aniqlab beradi"
      - "Bir ma'noli maydonlarga bir nom beradi: bitta so'rov hammasiga ishlaydi"
      - "Asl logni yagona sxemadagi yozuv bilan almashtirib, xom nusxani keraksiz qiladi"
    answer: 2
    explain: "Normalizatsiya nom va qiymatlarni bir xillashtiradi. U aniqlamaydi, hajmni kamaytirishga xizmat qilmaydi va asl yozuv o'rnini bosmaydi: parser xatosi bo'lsa, tergov asl satrga qaytadi."
  - q: "SOAR asosan nima uchun?"
    options:
      - "Alert ustidagi takrorlanadigan qadamlarni avtomatlashtirish"
      - "Loglarni uzoq muddat arzon saqlash"
      - "Endpointda process va fayl harakatlarini kuzatib, zararlisini bloklash"
      - "Tarmoq paketlarini yozib olib, sessiyani keyin qayta tiklash imkonini berish"
    answer: 0
    explain: "SOAR (Security Orchestration, Automation and Response) ish oqimini boshqaradi. Saqlash data lake yoki sovuq qatlam ishi, process kuzatish EDR ishi."
  - q: "Spraying qoidasi 60 ta muvaffaqiyatsiz hodisani topdi va precision 1. Nega bu yetarli emas?"
    options:
      - "Precision 1 doim o'lchov xatosi: real qoidada u 0.9 dan oshmaydi"
      - "Qoida kam hodisa topdi: akkaunt chegarasini birga tushirish kerak"
      - "Muvaffaqiyatsiz kirishlar signal emas: qoidani qayta yozish kerak"
      - "O'tib ketgan ikki hodisa aynan muvaffaqiyatli kirish bo'lgan"
    answer: 3
    explain: "recall 0.968: qolgan ikki hodisa shu manbadan qabul qilingan kirishlar. Hodisaning og'irligini aynan shu kirishlar belgilaydi: qoida urinishni ko'rdi, natijani emas. Alertga boyitish yoki korrelyatsiya kerak (28-dars)."
  - q: "Kompaniya 400 kunlik audit izini saqlashi kerak, lekin tahlilchilar deyarli doim oxirgi 30 kunni qidiradi. Qaysi arxitektura mantiqli?"
    options:
      - "400 kunning hammasini tez diskda saqlash"
      - "Yaqin muddat tez, qolgani sovuq qatlamda, tiklash sinalgan"
      - "30 kundan eski loglarni o'chirish"
      - "400 kun faqat alertlarni saqlab, loglarni tashlash"
    answer: 1
    explain: "Qatlamli saqlash narx va tezlik o'rtasidagi kelishuv. Sovuq qatlamdan o'qish sekin, shuning uchun qayta tiklash sinovdan o'tmasa, saqlangan ma'lumot kerak paytda ishlatilmay qolishi mumkin."
  - q: "Vendor \"XDR\" deb atagan mahsulot taklif qildi. Eng foydali savol qaysi?"
    options:
      - "Mahsulot analitiklar hisobotida XDR toifasiga rasman kiritilganmi?"
      - "Konsolida nechta tayyor dashboard, grafik va ATT&CK xaritasi bor?"
      - "Nimani yig'adi va saqlaydi, loglarimizni oladimi, nima qila oladi?"
      - "Bir yilda nechta alert chiqaradi, ya'ni boshqalardan qanchalik sezgir?"
    answer: 2
    explain: "XDR atamasi mahsulotlar orasida turlicha ishlatiladi (52-dars). Qaror uchun qamrov, saqlash, ochiqlik va javob imkoniyati kerak, nom va grafik emas."
task:
  title: "Saqlash qatlamlari: hajm va yoshga qarab joy"
  prompt: |
    Sizga saqlash qatlamlari ro'yxati beriladi: `{ name, days, ratio }`. `days` qatlamda necha kun turishi, `ratio` esa 1 GB xom log shu qatlamda necha GB joy olishi. Qatlamlar tartib bilan keladi: yozuv avval birinchisida, keyin keyingisida turadi.

    Ikki funksiya yozing:

    1. `tierFor(age, tiers)`: yoshi `age` kun bo'lgan yozuv qaysi qatlamda turishini qaytaradi. `age` 0 bo'lsa birinchi qatlam. Birinchi qatlam `0 <= age < days`, keyingisi undan davom etadi. Hamma qatlamdan o'tgan bo'lsa `"ochirilgan"`.
    2. `plan(gbPerDay, tiers)`: kunlik hajm doimiy deb, barqaror holatda har qatlam uchun kerakli GB: `{ nom: GB, ..., total: GB }`. Har qiymat bir xonagacha yaxlitlanadi.
  lang: ts
  starter: |
    type Tier = { name: string; days: number; ratio: number };

    function tierFor(age: number, tiers: Tier[]): string {
      // TODO: chegaralarni yig'indi bo'yicha hisoblang
      return tiers[0].name;
    }

    function plan(gbPerDay: number, tiers: Tier[]): Record<string, number> {
      // TODO: har qatlam uchun hajm va umumiy
      return { total: 0 };
    }

    const tiers = [{ name: "issiq", days: 30, ratio: 1.5 }, { name: "iliq", days: 60, ratio: 0.8 }, { name: "sovuq", days: 275, ratio: 0.15 }];
    console.log(tierFor(45, tiers), plan(20, tiers));
  solution: |
    type Tier = { name: string; days: number; ratio: number };

    function tierFor(age: number, tiers: Tier[]): string {
      let end = 0;
      for (const t of tiers) {
        end += t.days;
        if (age < end) return t.name;
      }
      return "ochirilgan";
    }

    function plan(gbPerDay: number, tiers: Tier[]): Record<string, number> {
      const out: Record<string, number> = {};
      let total = 0;
      for (const t of tiers) {
        const gb = gbPerDay * t.days * t.ratio;
        out[t.name] = Math.round(gb * 10) / 10;
        total += gb;
      }
      out.total = Math.round(total * 10) / 10;
      return out;
    }

    const tiers = [{ name: "issiq", days: 30, ratio: 1.5 }, { name: "iliq", days: 60, ratio: 0.8 }, { name: "sovuq", days: 275, ratio: 0.15 }];
    console.log(tierFor(45, tiers), plan(20, tiers));
  solutionNotes: |
    - Chegaralar yig'indi bo'yicha: iliq qatlam 30-kundan 90-kungacha, sovuq 90-kundan 365-kungacha.
    - Barqaror holatda har qatlamda `kunlik hajm x kun` miqdoridagi xom log turadi, `ratio` indeks va siqishni hisobga oladi.
    - Yaxlitlash faqat natijada: oraliq qiymatlarni yaxlitlash `total` ni buzadi.
    - `ratio` qiymatlari o'quv parametri. Real qiymat mahsulot, maydonlar soni va siqishga bog'liq: o'z ma'lumotingizda o'lchang.
  checklist:
    - "chegaradagi kun keyingi qatlamga o'tadi"
    - "oxirgi qatlamdan o'tgan yozuv ochirilgan deb qaytadi"
    - "total qatlamlar yig'indisiga teng"
    - "funksiyalar qatlamlar soniga bog'liq emas"
---

## Muammo

Avtopark MChJ rahbari so'raydi: "SIEM oldik, loglar kiryapti. Nega o'tgan haftadagi buzib kirishni hech kim ko'rmadi?" Tahlilchi tekshiradi va uch xil sabab topadi. VPN logi SIEM'ga kelgan, lekin parser uning foydalanuvchi maydonini ajratmagan. Domain controller loglari to'rt soat kechikib kelgan, qoida esa faqat oxirgi 10 daqiqani ko'rgan. Qidiruv esa faqat 14 kunlik ma'lumotni qamragan, eskisi arxivga ketgan.

Uch holatda ham vosita "ishlayapti". Muammo ma'lumot yo'lining biror bosqichida. SIEM bitta qora quti emas, ketma-ket bosqichlar zanjiri. Har bosqich o'z xatosini keltiradi va uni alohida o'lchash kerak. Bu darsda zanjirni bosqichma-bosqich ko'ramiz, keyingi sakkiz darsda esa har bosqichni chuqur o'rganamiz.

## Asosiy g'oya

### SIEM nima qiladi

SIEM (security information and event management) turli manbalardan loglarni yig'adi, bir ko'rinishga keltiradi, saqlaydi, qidiradi va qoidalar bo'yicha signal chiqaradi. NIST SP 800-92 log boshqaruvi infratuzilmasini uch qatlamga ajratadi:

1. **Generatsiya.** Log yozadigan hostlar va ilovalar.
2. **Tahlil va saqlash.** Loglarni qabul qiladigan bir yoki bir nechta log server.
3. **Kuzatuv.** Loglar va avtomatik tahlil natijasini ko'rish uchun konsol.

Hujjat bu qatlamlarda bajariladigan funksiyalarni ham sanaydi. **Parsing**: matndan qiymatlarni ajratib olish. **Filtrlash**: foydasiz yozuvlarni tahlil yoki saqlashdan chiqarish. **Agregatsiya**: o'xshash yozuvlarni sanoqli bitta yozuvga birlashtirish. **Normalizatsiya**: maydonlarni bir xil tur va turkumga o'tkazish (masalan, hamma vaqtni bitta formatga). **Korrelyatsiya**: ikki va undan ortiq yozuv orasida bog'lanish topish. SP 800-92 eski hujjat, lekin funksiyalar ro'yxati hozir ham aynan shu yo'lni tasvirlaydi. Hujjat yig'ishning ikki usulini ham aytadi: **agentless** (server o'zi oladi yoki host o'zi yuboradi, alohida dasturiy ta'minotsiz) va **agentli** (hostga o'rnatilgan dastur filtrlash va normalizatsiyani joyida bajaradi). Agentlar va ularning buferi 19-darsda batafsil ko'rilgan.

### Yo'lning to'liq ko'rinishi

```mermaid
flowchart LR
  A["Manba: host, ilova, cloud"] -->|"agent yoki API"| B["Qabul va bufer"]
  B --> C["Parsing"]
  C -->|"xato"| X["Parse bo'lmagan yozuvlar"]
  C --> D["Normalizatsiya"]
  D --> E["Boyitish: aktiv, identity, geo"]
  E --> F["Indeks va saqlash"]
  F --> G["Qoida va korrelyatsiya"]
  G --> H["Alert navbati"]
  H -->|"SOAR playbook"| I["Ticket va javob"]
```

Har bosqichda savol boshqa:

| Bosqich | Nima buziladi | Nima o'lchanadi |
|---|---|---|
| Yig'ish | manba jim qoladi | manba bo'yicha oxirgi hodisa vaqti |
| Bufer | yozuv yo'qoladi, kechikadi | navbat uzunligi, tashlab yuborilganlar |
| Parsing | maydon bo'sh qoladi | parse foizi |
| Normalizatsiya | noto'g'ri nom yoki qiymat | kutilgan qiymatlarga moslik |
| Boyitish | eskirgan ma'lumot biriktiriladi | manba yangilangan vaqti |
| Saqlash | qidirilgan davr yo'q | qatlam bo'yicha qamrov |
| Qoida | hodisa oynadan tashqarida qoladi | kechikish taqsimoti, sinov natijasi |

Zanjirning muhim xususiyati: xato jimgina o'tadi. Parser maydonni ajrata olmasa, so'rov bo'sh natija beradi va bo'sh natija "hujum yo'q" bilan bir xil ko'rinadi. Shu sababli har bosqichda o'z o'lchovi bo'lishi kerak (30-dars).

## Chuqurroq: saqlash, sxema va qo'shni vositalar

### Schema on write va schema on read

MITRE'ning "11 Strategies" kitobi SIEM'larda ikki yondashuvni ajratadi. Birinchisida ma'lumot yozilayotgan paytda sxemaga solinadi (**schema on write**, klassik ETL), odatda ustunli yoki relyatsion ombor bilan. Ikkinchisida yozishda kam o'zgartiriladi, maydonlar so'rov paytida ajratiladi (**schema on read**), ko'pincha hujjat omborlari bilan.

| | Schema on write | Schema on read |
|---|---|---|
| Qabul narxi | yuqoriroq: parser yozishdan oldin ishlaydi | pastroq |
| Qidiruv | tez, maydonlar tayyor | har so'rovda ajratish mumkin, sekinroq |
| Parser xatosi | yozuvga singib qoladi, qayta ishlash kerak | qoidani tuzatib eski ma'lumotda qayta so'rash mumkin |
| Talab | sxemani oldindan bilish | so'rov yozuvchi formatni bilishi |

Amalda aralash yo'l keng tarqalgan: tez-tez ishlatiladigan maydonlar yozishda ajratiladi, asl satr esa yonida saqlanadi.

### Indeks va saqlash qatlamlari

Qidiruv tez bo'lishi uchun SIEM indeks quradi: qiymatdan yozuvga ishora. Indeks ham joy oladi, shuning uchun hamma ma'lumotni eng tez diskda saqlash qimmat. Kitob kamida ikki qatlamni tavsiya qiladi: yaqin ma'lumot uchun tez va qimmat **issiq** qatlam, eskisi uchun arzon va sekin qatlam. Juda katta tizimlarda indekslanmagan, kerak bo'lganda qayta yuklanadigan uchinchi **sovuq** qatlam ham bo'lishi mumkin.

Qatlamlarni tanlashda uch savol bor: tahlilchi odatda qancha orqaga qaraydi, qonun va shartnoma necha kun talab qiladi (20 va 21-darslar, shaxsga doir ma'lumot uchun 2-dars), eski davrni qayta yuklash qancha vaqt oladi. Uchinchisi sinalmagan bo'lsa, arxiv faqat qog'ozda mavjud.

### Data lake, XDR va SOAR

**Data lake**: ko'p turdagi xom ma'lumot arzon omborda saqlanadigan yondashuv. SIEM bilan farqi asosan ustunlikda: SIEM aniqlash, alert va triage uchun qurilgan, data lake esa katta hajm va erkin tahlil uchun. Ko'p tashkilot ikkalasini birga ishlatadi: aniqlash uchun kerakli qism SIEM'da, qolgani arzon joyda.

**XDR**: bir nechta manba (endpoint, pochta, identity, tarmoq) signalini bitta tergovda bog'lashni maqsad qilgan mahsulotlar nomi. Chegarasi mahsulotlar orasida qat'iy emas, 52-darsda batafsil.

**SOAR** (security orchestration, automation and response): alert ustidagi takrorlanadigan ishlarni ish oqimiga aylantirish, masalan boyitish, ticket ochish, tasdiq so'rab javob amalini bajarish. MITRE kitobi SOAR alohida bozor segmenti sanalsa-da, SIEM va case management ham shunga yaqin natijalarga erishishini ta'kidlaydi. Ya'ni SOAR funksiya, albatta alohida mahsulot emas. Avtomatlashtirilgan javob 93-darsda ko'riladi.

Elastic Security kabi SIEM mahsulotlari bu funksiyalarning bir qismini birga beradi: integratsiyalar orqali yig'ish va tayyor aniqlash qoidalari. Qaysi vositani tanlasangiz ham, yuqoridagi jadvaldagi o'lchovlar sizniki bo'lib qoladi.

### Hajmni oldindan hisoblash

Arxitektura rejasi oddiy arifmetikadan boshlanadi. Kunlik hajm `hodisalar soni x o'rtacha yozuv hajmi`, saqlash esa shu son, kunlar va koeffitsientning ko'paytmasi. Masalan parametr sifatida: kuniga 20 GB xom log, issiq qatlamda 30 kun va indeks bilan koeffitsient 1.5 bo'lsa, faqat shu qatlam 900 GB joy talab qiladi. Koeffitsient siqish, indeks va nusxalar soniga bog'liq, uni boshqa tashkilot raqamidan emas, o'z ma'lumotingizning bir haftalik sinovidan oling.

Hisobga o'sishni ham qo'shing. Yangi mikroservis, batafsil audit yoqilishi yoki debug darajasi tasodifan qolishi hajmni bir kunda bir necha barobar oshirishi mumkin. Litsenziya yoki disk limiti to'lganda tizim nima qilishini oldindan biling: yangi yozuvni rad etadimi, eskisini o'chiradimi, navbatda ushlab turadimi. Har uch javob boshqa xavf: rad etish ko'r davr ochadi, eskini o'chirish tergov chuqurligini kamaytiradi, navbat esa kechikishni oshiradi.

### Qidiruv narxi

Saqlashdan tashqari qidiruv ham resurs oladi. Keng vaqt oralig'i, boshida yulduzchali matn qidiruvi va ko'p noyob qiymatli guruhlash eng qimmat amallar. Qoidalar muntazam ishlagani uchun yomon yozilgan bitta qoida tahlilchilarning interaktiv qidiruvini ham sekinlashtiradi. Shuning uchun qoida egasi uning ishlash vaqtini ham kuzatishi kerak (26-darsda so'rov tartibi haqida).

### Alert qanday ma'lumot olib yurishi kerak

Zanjir oxiridagi alert tahlilchi uchun yakuniy mahsulot. Unda kamida qoida nomi va versiyasi, mos kelgan hodisalarning identifikatorlari, vaqt oralig'i, asosiy obyektlar (manba, akkaunt, host) va boyitilgan kontekst bo'lsin. Faqat "brute force aniqlandi" degan matn tahlilchini so'rovni qayta yozishga majbur qiladi. Hodisa identifikatorlari saqlansa, alert asl yozuvga qaytadi va qaror dalil bilan yoziladi.

## Misol: bir kunlik loglar butun yo'ldan o'tadi

> **Ta'lim maqsadida.** Bu yerda password spraying izi va xodimlar loginlari faqat sintetik log sifatida berilgan. Ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin; real identity loglarini faqat vakolat doirasida o'qing (kurs talqini). Batafsil: 2-dars.

Laboratoriyada "SIEM" xotiradagi massivlar ustidagi funksiyalar: indeks, disk va tarmoq yo'q. Lekin bosqichlar tartibi haqiqiy tizimdagidek. Quyidagi blok bir kunlik loglarni ECS ko'rinishiga normallashtiradi (`soc.siem.ecs`, 24-darsda batafsil), muvaffaqiyatsiz autentifikatsiyalarni ajratadi va bitta manbadan kamida besh xil akkauntga urinilgan holatni alert qiladi.

```soc run
const d = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray"] });
const norm = d.events.map(soc.siem.ecs);
const failed = soc.q(norm, "event.category=authentication event.outcome=failure");
console.log(`xom: ${d.events.length}, normallashgan: ${norm.length}, muvaffaqiyatsiz auth: ${failed.length}`);
soc.siem.print(soc.q(failed, "stats count by event.dataset"));
const alerts = soc.q(failed, "stats count, dc(user.name) as users by source.ip | where users >= 5 | sort -users");
soc.siem.print(alerts);
const ips = alerts.map((a) => a["source.ip"]);
const hit = failed.filter((e) => ips.includes(e["source.ip"])).map((e) => d.get(e["event.id"] as string)!);
console.log(d.score(hit));
```

```text
xom: 3203, normallashgan: 3203, muvaffaqiyatsiz auth: 128
 event.dataset | count
---------------+-------
 idp           | 64
 linux         | 60
 windows       | 4
 source.ip    | count | users
--------------+-------+-------
 203.0.113.11 | 26    | 22
 203.0.113.13 | 22    | 19
 203.0.113.12 | 12    | 9
{
  "tp": 60,
  "fp": 0,
  "fn": 2,
  "tn": 3141,
  "precision": 1,
  "recall": 0.968
}
```

Voronka ko'rinadi: 3203 yozuvdan 128 tasi muvaffaqiyatsiz autentifikatsiya, undan uchta alert. Muhim tafsilot: shu 128 tasi uch xil manbadan keldi (`idp`, `linux`, `windows`), lekin so'rov bitta. Bu normalizatsiyaning foydasi.

`precision 1`: alertga tushgan hamma narsa hujumga tegishli. `recall 0.968`: ikki hodisa o'tib ketdi. Ular qaysi?

```soc run
const d = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray"] });
const src = ["203.0.113.11", "203.0.113.12", "203.0.113.13"];
const missed = d.events.filter((e) => d.malicious(e) && !(e.data.result === "failure" && src.includes(e.src!)));
for (const e of missed) console.log(soc.time.local(e.t), e.source, e.user, e.src, e.data.app, e.data.result, e.data.mfa);
```

```text
2026-03-10 06:57:18 idp m.ergasheva 203.0.113.11 vpn success not-required
2026-03-10 06:58:48 idp m.ergasheva 203.0.113.11 pochta success not-required
```

O'tib ketgani muvaffaqiyatli kirishlar: avval `vpn`, 90 soniyadan keyin `pochta`, MFA talab qilinmagan. Qoida urinishni ko'rdi, natijani ko'rmadi. Demak alert yonida "shu manbadan keyin muvaffaqiyat bo'ldimi" degan boyitish yoki korrelyatsiya kerak (28-dars). Bu natija faqat shu modelga tegishli: real SOC'da javob kaliti yo'q.

### Hajm va kechikish

Endi arxitekturaning ikki o'lchovi. Birinchisi: qaysi manba qancha joy oladi. Hisob uchun har hodisaning JSON uzunligini bayt sifatida olamiz.

```soc run
const d = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray"] });
const rows = [...soc.groupBy(d.events, "source")].map(([source, g]) => ({
  source,
  events: g.length,
  kb: Math.round(g.reduce((a, e) => a + JSON.stringify(e).length, 0) / 1024),
}));
soc.table(rows.sort((a, b) => b.kb - a.kb).slice(0, 7));
```

```text
 source  | events | kb
---------+--------+-----
 flow    | 1109   | 289
 proxy   | 360    | 125
 web     | 445    | 115
 sysmon  | 258    | 107
 dns     | 369    | 85
 windows | 245    | 77
 idp     | 114    | 32
```

`flow` eng katta manba, `idp` esa hodisa soni ham, hajmi ham kichik, lekin yuqoridagi alert aynan unga tayandi. Hajm qiymatni bildirmaydi: bu 21-darsdagi prioritetlash mantiqining davomi. Real nisbatlar muhitga bog'liq, o'zingiznikini o'lchang.

Ikkinchisi: yozuv SIEM'ga qancha kechikib yetadi. Modelda o'rtacha bir necha soniyalik kechikish beriladi va `windows` manbasi 03:00 dan 05:00 UTC gacha uzilib qoladi.

```soc run
const d = soc.day({ date: "2026-03-10", seed: 7, scenarios: ["password-spray"] });
const late = soc.siem.delay(d.events, {
  seed: 3,
  mean: 4,
  outage: [{ source: "windows", from: soc.time.parse("2026-03-10T03:00:00Z"), to: soc.time.parse("2026-03-10T05:00:00Z") }],
});
soc.siem.print(["windows", "idp", "dns"].map((source) => {
  const lag = late.filter((e) => e.source === source).map((e) => (e.data.ingested as number) - e.t);
  return { source, p50: Math.round(soc.siem.percentile(lag, 50)!), p95: Math.round(soc.siem.percentile(lag, 95)!), max: Math.round(Math.max(...lag)) };
}));
```

```text
 source  | p50 | p95  | max
---------+-----+------+------
 windows | 5   | 4280 | 5756
 idp     | 3   | 12   | 20
 dns     | 3   | 12   | 28
```

`windows` manbasining p50 qiymati 5 soniya, p95 esa soatdan ko'p. Median "hammasi joyida" deydi, dumi esa boshqa narsani ko'rsatadi. Qoida oynasi va kechikish kelishmasa, shu manbadagi hodisa alertsiz qoladi.

### Mashq: saqlash qatlamlari

Saqlash rejasini hisoblang: yoshga qarab yozuv qaysi qatlamda va barqaror holatda har qatlamda qancha joy kerak.

```soc run
type Tier = { name: string; days: number; ratio: number };

function tierFor(age: number, tiers: Tier[]): string {
  // TODO: chegaralarni yig'indi bo'yicha hisoblang
  return tiers[0].name;
}

function plan(gbPerDay: number, tiers: Tier[]): Record<string, number> {
  // TODO: har qatlam uchun hajm va umumiy
  return { total: 0 };
}

const tiers = [{ name: "issiq", days: 30, ratio: 1.5 }, { name: "iliq", days: 60, ratio: 0.8 }, { name: "sovuq", days: 275, ratio: 0.15 }];
console.log(tierFor(45, tiers), plan(20, tiers));
```

```soc test
const std = [{ name: "issiq", days: 30, ratio: 1.5 }, { name: "iliq", days: 60, ratio: 0.8 }, { name: "sovuq", days: 275, ratio: 0.15 }];
check("yangi yozuv issiq qatlamda", () => tierFor(0, std) === "issiq");
check("chegaralar yig'indi bo'yicha", () => tierFor(29, std) === "issiq" && tierFor(30, std) === "iliq" && tierFor(89, std) === "iliq" && tierFor(90, std) === "sovuq");
check("muddati o'tgan yozuv o'chirilgan", () => tierFor(364, std) === "sovuq" && tierFor(365, std) === "ochirilgan");
check("20 GB kunlik hajm rejasi", () => { const p = plan(20, std); return p.issiq === 900 && p.iliq === 960 && p.sovuq === 825 && p.total === 2685; });
check("boshqa qatlamlar ro'yxati", () => { const t = [{ name: "a", days: 7, ratio: 2 }, { name: "b", days: 7, ratio: 0.5 }]; const p = plan(3, t); return tierFor(7, t) === "b" && tierFor(14, t) === "ochirilgan" && p.a === 42 && p.b === 10.5 && p.total === 52.5; });
```

## Qachon qo'llamaslik kerak

**Kichik tashkilotga to'liq SIEM erta bo'lishi mumkin.** Uchta server va bitta cloud akkauntda markaziy log ombori, bir nechta aniq so'rov va haftalik ko'rib chiqish ko'proq foyda beradi. SIEM'ni ishlatadigan odam bo'lmasa, alert navbati faqat o'sadi.

**Hamma narsani yuborish arxitektura emas.** Har qo'shilgan manba narx, parser ishi va shaxsga doir ma'lumot keltiradi. Qaysi aniqlash yoki tergov savoliga javob berishini ayta olmaydigan manbani keyinga qoldiring (21-dars).

**Real vaqt hamma narsaga kerak emas.** Har kuni bir marta ishlaydigan hisobot qoidasi yoki sovuq qatlamdan so'rov ko'p savol uchun yetadi. Past kechikish qimmat, uni faqat tez javob talab qiladigan holatlarga bering.

**SIEM yagona haqiqat manbasi emas.** Parser o'zgartirgan yoki filtrlagan yozuvda tafsilot yo'qolishi mumkin. Jiddiy tergovda asl log va uning butunligi muhim (20-dars).

**Mahsulot nomi qamrovni bildirmaydi.** "Bizda XDR bor" deyish pochta yoki cloud loglari ham kirayotganini anglatmaydi.

## Amalda nima qilish kerak

- Har log manbasi uchun yo'lni yozing: qayerda hosil bo'ladi, qanday yetadi, qaysi parser, qaysi maydonlar, qaysi qoidalar tayanadi.
- Har bosqichga bitta o'lchov bering: oxirgi hodisa vaqti, parse foizi, kechikish p95, qidiriladigan kun soni.
- Saqlashni ikki raqam bilan belgilang: tez qidiriladigan kunlar va umumiy muddat. Sovuq qatlamdan qayta yuklashni yiliga kamida bir marta sinang.
- Yangi qoida yozishdan oldin unga kerakli maydonlar haqiqatan to'lyaptimi, bitta so'rov bilan tekshiring.
- Alert chiqqanda "shu manbadan keyin nima bo'ldi" degan kontekstni avtomatik qo'shadigan qadamni rejalashtiring.

## Xulosa

- SIEM bitta quti emas: yig'ish, parsing, normalizatsiya, boyitish, saqlash va qoida bosqichlari zanjiri. Har bosqich jimgina buzilishi mumkin.
- Schema on write tez qidiradi, lekin parser xatosi yozuvga singib qoladi; schema on read moslashuvchan, lekin so'rov qimmatroq.
- Saqlash qatlamlari narx va tezlik kelishuvi; qayta yuklash sinovsiz arxiv ishonchli emas.
- Data lake hajm uchun, XDR manbalarni bog'lash uchun, SOAR ish oqimini avtomatlashtirish uchun. Nomdan ko'ra qamrov va amal muhim.
- Modelda uch alert spraying urinishlarini topdi, ikki muvaffaqiyatli kirish esa qo'shimcha kontekstni talab qildi. Keyingi dars zanjirning birinchi nozik bo'g'ini, parsing haqida.
