---
n: 40
slug: deception
title: "Deception: honeytoken, canary akkaunt va tuzoq xizmatlar"
summary: "Hech kim tegmasligi kerak bo'lgan narsani qo'yib, tegilganini kuzatish. Honeytoken, canary akkaunt va honeypot farqi, tuzoqni joylashtirish va boshqarish, zararsiz sabablarni (inventar skaneri) yashirmasdan darajalash, etik va huquqiy chegaralar. Laboratoriyada tuzoq qoidalari fon trafik va sintetik hodisalarda sinaladi."
duration: 50
sources:
  - id: nist-gloss-honeypot
    note: "Honeypot ta'rifi: buzg'unchilarni jalb qiladigan qilib yaratilgan tizim yoki resurs (CNSSI 4009-2022, RFC 4949 asosida)"
  - id: canarytokens
    note: "Canarytoken g'oyasi (hech kim tegmaydigan joyga qo'yilgan token, tegilsa signal), AWS kalit tokenida xabar 2 dan 30 daqiqagacha kechikishi, DNS token"
  - id: mitre-engage
    note: "Kiber aldov (deception) bo'yicha MITRE tashabbusi"
quiz:
  - q: "Nima uchun yaxshi joylashtirilgan tuzoqning alertlari odatda kam yolg'on bo'ladi?"
    options:
      - "Chunki tuzoq alerti boshqa qoidalar bilan korrelyatsiyadan o'tadi"
      - "Unga hech bir qonuniy ish tegmasligi kerak, har murojaat g'alati"
      - "Chunki hujumchi uni haqiqiy aktivdan hech qachon ajrata olmaydi"
      - "Chunki tuzoq hodisalari zararsiz skanerlarga umuman ko'rinmaydi"
    answer: 1
    explain: "Signal qiymati kutilayotgan foydalanish yo'qligidan keladi. Lekin skanerlar va inventar vositalari tegishi mumkin."
  - q: "Canary akkaunt uchun qaysi sozlama to'g'ri?"
    options:
      - "Haqiqiy huquqlar berib, hujumchiga ishonchli ko'rinadigan qilish"
      - "Ishdan ketgan xodimning eski akkauntini huquqlari bilan birga qoldirish"
      - "Parolni wiki'da ochiq yozib, faqat o'qish huquqini berish"
      - "Haqiqiy huquqsiz, har urinishi alert beradigan akkaunt"
    answer: 3
    explain: "Tuzoq yangi xavf yaratmasligi kerak: undan foydalanilsa ham hech narsaga erisha olmaslik lozim."
  - q: "Inventar skaneri har kecha tuzoq akkaunt nomini o'qiydi. Eng to'g'ri yechim?"
    options:
      - "Ma'lum skanerning aynan shu o'qishini past darajada qayd etish"
      - "Kechasi tuzoq qoidasini o'chirib, skaner tugagach qayta yoqib qo'yish"
      - "Skaner akkauntini hamma tuzoq qoidalaridan butunlay chiqarib tashlash"
      - "Skaner hostini katalogdan bloklab, inventar ishini to'liq to'xtatish"
    answer: 0
    explain: "Manba ishonchli bo'lsa ham u buzilishi mumkin; yozuv qolsin. Boshqa har qanday manba yuqori darajada."
  - q: "7 kunlik fon trafikda tuzoq qoidasi 0 marta ishladi. Bu nimani isbotlaydi?"
    options:
      - "Shu 7 kunda hujum bo'lmaganini, chunki tuzoqqa hech kim tegmadi"
      - "Fonda yolg'on moslik ko'rinmadi; tuzoq ishlashi esa isbotlanmagan"
      - "Tuzoq ishlayotganini, chunki qoida yuklandi va xato bermadi"
      - "Qoida xato yozilganini, chunki to'g'ri qoida ba'zan mos keladi"
    answer: 1
    explain: "Jim qoida ham ishlayotgan, ham buzilgan bo'lishi mumkin. Vaqti-vaqti bilan ruxsat etilgan sinov tegishini o'tkazing."
  - q: "AWS kalitli canarytoken uchun nimani rejalashtirish kerak?"
    options:
      - "Alert kalit ishlatilgan zahoti keladi"
      - "Kalit nusxalangan paytdayoq xabar keladi"
      - "Xabar 2-30 daqiqa kechikib kelishi mumkin"
      - "Xabarlar kuniga bir marta jamlab yuboriladi"
    answer: 2
    explain: "Canarytokens hujjati shu kechikishni yozadi; javob rejasi buni hisobga olsin."
task:
  title: "Tuzoq alerti: jim qoldirmaslik"
  prompt: |
    `tuzoqAlert(events, canaries, scanners)` funksiyasini tuzating. Hodisaning `user` yoki `query` maydoni canary qiymatiga **to'liq** teng bo'lsa (katta-kichik harf farqsiz) alert chiqsin. `src` ma'lum skanerlar ro'yxatida bo'lsa daraja `info`, aks holda `high`. Skanerdan kelgan hodisa yo'qolmasin.
  lang: ts
  starter: |
    type E = { user?: string; src: string; query?: string };
    type Alert = { value: string; src: string; level: "high" | "info" };
    function tuzoqAlert(events: E[], canaries: string[], scanners: string[]): Alert[] {
      const out: Alert[] = [];
      for (const e of events) {
        for (const c of canaries) {
          if (scanners.includes(e.src)) continue; // TODO: skaner to'liq yashirilmasin; moslashtirishni ham tekshiring
          if (JSON.stringify(e).includes(c)) out.push({ value: c, src: e.src, level: "high" });
        }
      }
      return out;
    }

    const events: E[] = [
      { user: "svc_oldbackup", src: "10.20.10.110" },
      { user: "svc_oldbackup", src: "10.20.20.50" },
      { user: "svc_oldbackup2", src: "10.20.20.40" },
    ];
    console.log(tuzoqAlert(events, ["svc_oldbackup"], ["10.20.20.50"]).map((a) => `${a.src}:${a.level}`).join(" "));
  solution: |
    type E = { user?: string; src: string; query?: string };
    type Alert = { value: string; src: string; level: "high" | "info" };
    function tuzoqAlert(events: E[], canaries: string[], scanners: string[]): Alert[] {
      const out: Alert[] = [];
      for (const e of events) {
        for (const c of canaries) {
          const teng = [e.user, e.query].some((x) => x?.toLowerCase() === c.toLowerCase());
          if (teng) out.push({ value: c, src: e.src, level: scanners.includes(e.src) ? "info" : "high" });
        }
      }
      return out;
    }

    const events: E[] = [
      { user: "svc_oldbackup", src: "10.20.10.110" },
      { user: "svc_oldbackup", src: "10.20.20.50" },
      { user: "svc_oldbackup2", src: "10.20.20.40" },
    ];
    console.log(tuzoqAlert(events, ["svc_oldbackup"], ["10.20.20.50"]).map((a) => `${a.src}:${a.level}`).join(" "));
  solutionNotes: |
    - Butun JSON matnida qism-satr qidirish `svc_oldbackup2` kabi boshqa nomni ham ushlaydi.
    - Skaner ro'yxati darajani tushiradi, hodisani o'chirmaydi: skaner hosti buzilsa, iz qoladi.
    - To'liq tenglik subdomenlarni ushlamaydi; domen tuzog'i uchun alohida qoida kerak bo'lishi mumkin.
  checklist:
    - "user va query to'liq solishtiriladi"
    - "harf registri farq qilmaydi"
    - "skaner hodisasi info bo'lib qoladi"
    - "bir nechta canary qo'llab-quvvatlanadi"
---

## Muammo

Avtopark SOC'i oldingi darslarda qoidalar yozdi, sozladi, qamrovni o'lchadi. Ammo bitta bo'shliq qoladi: hujumchi qonuniy vositalar va haqiqiy akkauntlar bilan sekin harakat qilsa, uning har bir qadami oddiy ishga o'xshaydi. Fayl serveridagi katalogni ko'rish, xizmat akkauntiga kirish, wiki'ni o'qish - barchasi xodim ham qiladigan ishlar. Anomaliya qoidasi shovqin beradi, imzo qoidasi esa mos kelmaydi.

Boshqa tomondan yondashish mumkin: hujumchi qiziqadigan, lekin hech bir xodim ishlatmaydigan narsani qo'yish. Unga tegilishi kamdan-kam zararsiz sababga ega bo'ladi. Bu **deception** (aldov) usuli: himoyachi tajovuzkorning yo'liga soxta, lekin ishonarli nishonlar qo'yadi va tegilganini kuzatadi.

## Asosiy g'oya

NIST lug'ati **honeypot** ni buzg'unchilarni jalb qiladigan qilib yaratilgan tizim yoki tizim resursi deb ta'riflaydi. Amalda shu g'oyaning bir nechta ko'rinishi bor:

| Tur | Nima | Qayerda | Signal |
|---|---|---|---|
| Honeytoken | soxta ma'lumot: kalit, URL, hujjat, DNS nomi | konfiguratsiya, wiki, repo, fayl serveri | ishlatilishi yoki ochilishi |
| Canary akkaunt | ishlatilmaydigan, huquqsiz akkaunt | katalog yoki IdP | har qanday kirish urinishi |
| Tuzoq xizmat (honeypot) | xizmatga o'xshaydigan, hech kimga kerak bo'lmagan host | ichki segment | har qanday ulanish |

Canarytokens hujjati g'oyani sodda tushuntiradi: tokenni hech kim bo'lmasligi kerak bo'lgan joyga qo'yasiz, unga tegilsa signal olasiz. MITRE ham kiber aldov bo'yicha Engage tashabbusini yuritadi.

Tuzoqning qiymati hisobda ko'rinadi. 34-darsdagi base rate muammosi shundan kelgan edi: oddiy faoliyat juda ko'p, shuning uchun yaxshi qoidaning ham precision'i past. Hech kim tegmasligi kerak bo'lgan obyektda "oddiy faoliyat" deyarli yo'q, demak alertning ma'nosi ancha baland. Lekin bu recall haqida hech narsa demaydi: hujumchi tuzoqqa umuman tegmasligi mumkin. Tuzoq boshqa qoidalar o'rnini bosmaydi, ularni to'ldiradi.

### Qayerga qo'yiladi

Tuzoq joyi "hujumchi bu yerga nega keladi" savolidan chiqadi. Kirgan tajovuzkor odatda uch narsani izlaydi: boshqa akkauntlar, sirlar (parol, kalit, token) va qimmatli ma'lumot. Avtopark uchun bunga mos reja shunday bo'lishi mumkin:

| Qidiruv | Tuzoq | Joyi | Kutilgan signal manbasi |
|---|---|---|---|
| Akkauntlar | eski xizmat akkaunti | katalog | domain controller kirish loglari (14-dars) |
| Sirlar | soxta API kaliti | ichki wiki yoki repo | ilova yoki bulut audit logi |
| Ma'lumot | soxta nomli hujjat | fayl serveri | fayl o'qish auditi yoki hujjat ichidagi token |
| Xaritalash | hech kimga kerak bo'lmagan ichki DNS nomi | eski yo'riqnoma | DNS loglari (17-dars) |

Oxirgi ustun eng ko'p unutiladi. Tuzoq hodisasi yoziladigan va SIEM'ga keladigan manba bo'lmasa, tuzoq jim o'ladi: fayl auditi o'chiq serverdagi soxta hujjat hech narsa aytmaydi. Tuzoq qo'yishdan oldin "unga tegilsa, qaysi log, qaysi maydonda ko'rinadi" degan gapni yozing va darhol bir marta sinab ko'ring.

Miqdorda ham me'yor bor. Yuzlab tuzoq boshqaruv yukiga aylanadi, unutilgan tuzoqlar esa yolg'on xotirjamlik beradi. Kam, har biri egali va sinalgan tuzoq ko'pidan foydali.

## Chuqurroq: joylashtirish va boshqarish

### Ishonarlilik va xavfsizlik

Tuzoq ikki talabni birga bajarishi kerak. Birinchisi: atrofdan ajralib turmasin. Katalogdagi yagona "parol_admin.txt" fayli o'zi shubha uyg'otadi. Nom, joy va yosh muhitdagi haqiqiy narsalarga o'xshasin. Ikkinchisi muhimroq: tuzoq **yangi xavf yaratmasin**. Canary akkauntda hech qanday huquq bo'lmasin, soxta kalit hech narsani ochmasin, tuzoq xizmat ishlab chiqarish tarmog'iga yo'l bermasin va o'zi alohida kuzatilsin. Haqiqiy ma'lumot, ayniqsa shaxsiy ma'lumot, tuzoqqa hech qachon qo'yilmaydi.

### Reyestr

Tuzoqlar tez unutiladi. Har biri uchun yozing:

- nima va qayerga qo'yilgan;
- egasi va nega aynan shu joy;
- alert kelganda birinchi qadam;
- oxirgi marta sinalgan sana;
- kim bilishi kerak.

Oxirgi qator nozik. Juda ko'p odam bilsa, tuzoq sir bo'lmay qoladi. Hech kim bilmasa, tizim tozalanayotganda o'chiriladi yoki navbatchi alertni tushunmaydi. Odatda kichik doira biladi, runbook'da esa "bu alertni ko'rsangiz, darhol eskalatsiya qiling" deb yoziladi.

### Sinov va kechikish

Jim tuzoq ikki holatni anglatadi: hech kim tegmagan yoki zanjir buzilgan. Jadval bo'yicha ruxsat etilgan sinov tegishini o'tkazib, alert navbatgacha yetganini tekshiring (30-darsdagi heartbeat g'oyasi). Xabar kechikishini ham biling: Canarytokens hujjatiga ko'ra AWS kalit tokeni xabari Amazon loglash tizimidan o'tadi va 2 dan 30 daqiqagacha kechikishi mumkin. DNS token esa noyob domen nomi so'ralganda ishlaydi, shuning uchun DNS yo'li ochiq bo'lishi kerak.

### Alert kelganda

Tuzoq alerti uchun runbook qisqa va oldindan yozilgan bo'lsin. Odatdagi tartib:

1. Tegish qayerdan kelganini aniqlang: manba IP, host, akkaunt, jarayon.
2. Ma'lum skaner yoki ruxsat etilgan sinovmi, tekshiring. Shunday bo'lsa ham, yozuv qoldiring.
3. Shu manbaning tegishdan oldingi va keyingi faoliyatini oling: tuzoqqa yetib kelish uchun u avval nimadir qilgan.
4. Akkaunt va hostni izolyatsiya qilish yoki qilmaslik qarorini hodisa jarayoni bo'yicha qabul qiling.

Uchinchi qadam asosiy qiymatni beradi. Tuzoqqa tegish odatda birinchi qadam emas, shuning uchun u boshqa qoidalar ko'rmagan izni ochishi mumkin. Topilgan bo'shliqni keyin oddiy qoidaga aylantiring: shunda keyingi safar tuzoqqacha yetib kelmasdan ko'rasiz.

### Zararsiz tegishlar

Zaxira dasturi, antivirus skaneri, inventar vositasi yoki yangi xodim qiziqib tuzoqqa tegishi mumkin. Ularni butunlay istisno qilmang: ma'lum manbadan kelgan o'qishni pastroq darajaga tushiring va saqlang. Skaner hostining o'zi buzilsa, yozuvlar sizga kerak bo'ladi.

## Misol: tuzoq qoidalari

> **Ta'lim maqsadida.** Tuzoq akkauntga urinish bu yerda faqat sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Xodimlar faoliyatini kuzatadigan har qanday tizim kabi, tuzoq alertlari ham ichki siyosatda ko'zda tutilgan bo'lishi va faqat xavfsizlik maqsadida ishlatilishi kerak (2-dars).

### Uch tuzoq, bir haftalik fon

```soc run
const tuzoqlar = [
  soc.detect.honeytoken({ kind: "account", value: "svc_oldbackup", placedIn: "katalogdagi eski xizmat akkaunti", level: "critical" }),
  soc.detect.honeytoken({ kind: "apiKey", value: "decoy-key-7f3a2c91", placedIn: "ichki wiki sahifasidagi namuna konfiguratsiya" }),
  soc.detect.honeytoken({ kind: "domain", value: "vpn-eski.avtopark.example", placedIn: "eski ulanish yo'riqnomasi" }),
];
const oddiy = soc.day({ days: 7, scenarios: [] });
console.log(`7 kunlik fon trafik: ${oddiy.events.length} hodisa`);
for (const r of tuzoqlar) console.log(`${r.title.padEnd(48)} | ${r.level.padEnd(8)} | mos ${soc.detect.match(r, oddiy.events).length}`);
for (const [nom, o] of [
  ["haqiqiy akkaunt", { kind: "account", value: "a.karimov", placedIn: "katalog" }],
  ["juda qisqa qiymat", { kind: "apiKey", value: "key", placedIn: "wiki" }],
  ["joyi yozilmagan", { kind: "domain", value: "eski.avtopark.example", placedIn: "" }],
] as const) {
  try {
    soc.detect.honeytoken(o);
    console.log(`${nom}: qabul qilindi`);
  } catch (e) {
    console.log(`${nom}: rad etildi - ${(e as Error).message}`);
  }
}
```
```text
7 kunlik fon trafik: 17766 hodisa
Canary ishlatildi: svc_oldbackup                 | critical | mos 0
Canary ishlatildi: decoy-key-7f3a2c91            | high     | mos 0
Canary ishlatildi: vpn-eski.avtopark.example     | high     | mos 0
haqiqiy akkaunt: rad etildi - soc.detect.honeytoken: a.karimov haqiqiy akkaunt, canary bo'la olmaydi
juda qisqa qiymat: rad etildi - soc.detect.honeytoken: value kamida 4 belgi bo'lsin (aks holda tasodifiy moslik)
joyi yozilmagan: rad etildi - soc.detect.honeytoken: placedIn majburiy: tuzoq qayerga qo'yilganini yozmasangiz, alertni tahlil qilib bo'lmaydi
```

Fonda nol moslik kutilgan natija, lekin u sintetik muhit haqida: real muhitda skanerlar va odamlar tegadi. Uchta rad etish ham foydali qoida: tuzoq haqiqiy akkaunt bo'lmaydi (aks holda oddiy kirishlar alert beradi), qiymat tasodifan uchraydigan darajada qisqa bo'lmaydi va joyi yozib qo'yiladi.

### Tegish va tegmaslik

```soc run
const akkaunt = soc.detect.honeytoken({ kind: "account", value: "svc_oldbackup", placedIn: "eski xizmat akkaunti" });
const domen = soc.detect.honeytoken({ kind: "domain", value: "vpn-eski.avtopark.example", placedIn: "eski yo'riqnoma" });
const T = soc.time.parse("2026-03-09T10:00:00Z");
const holatlar = [
  { rule: akkaunt, name: "tuzoq akkauntga kirish urinishi", event: soc.make.logon(T, "dc01", "svc_oldbackup", 3, false, "10.20.10.110") },
  { rule: akkaunt, name: "nomi o'xshash boshqa akkaunt", event: soc.make.logon(T, "dc01", "svc_oldbackup2", 3, true, "10.20.20.40") },
  { rule: akkaunt, name: "inventar skaneri nomni o'qidi", event: soc.make.win(T, "dc01", 4662, { ObjectName: "CN=svc_oldbackup,OU=Service", SubjectUserName: "svc_inventory" }, "svc_inventory") },
  { rule: domen, name: "tuzoq domen so'raldi", event: soc.make.dns(T, "10.20.10.110", "vpn-eski.avtopark.example") },
];
for (const h of holatlar) {
  const n = soc.detect.test(h.rule, [{ name: h.name, kind: "positive", events: [h.event] }]).results[0].alerts;
  console.log(`${h.name.padEnd(34)} -> ${n ? "ALERT" : "jim"}`);
}
console.log(`ma'lum zararsiz holat: ${akkaunt.falsepositives.join(", ")}`);
```
```text
tuzoq akkauntga kirish urinishi    -> ALERT
nomi o'xshash boshqa akkaunt       -> jim
inventar skaneri nomni o'qidi      -> ALERT
tuzoq domen so'raldi               -> ALERT
ma'lum zararsiz holat: inventarizatsiya yoki skanerlash vositasi
```

Muvaffaqiyatsiz kirish ham alert berdi: tuzoq uchun urinishning o'zi signal. `svc_oldbackup2` esa jim, chunki qoida so'z chegarasini tekshiradi. Uchinchi qator eslatma: qoida obyektga har qanday tegishni ushlaydi, shu jumladan skanerning o'qishini. Buni keyingi mashqda darajalash bilan yechamiz. Laboratoriyadagi qoida ATT&CK texnikasiga bog'lanmagan: tegish turli bosqichda bo'lishi mumkin, texnikani tergov aniqlaydi.

### Mashq: jim qoldirmaslik

```soc run
type E = { user?: string; src: string; query?: string };
type Alert = { value: string; src: string; level: "high" | "info" };
function tuzoqAlert(events: E[], canaries: string[], scanners: string[]): Alert[] {
  const out: Alert[] = [];
  for (const e of events) {
    for (const c of canaries) {
      if (scanners.includes(e.src)) continue; // TODO: skaner to'liq yashirilmasin; moslashtirishni ham tekshiring
      if (JSON.stringify(e).includes(c)) out.push({ value: c, src: e.src, level: "high" });
    }
  }
  return out;
}

const events: E[] = [
  { user: "svc_oldbackup", src: "10.20.10.110" },
  { user: "svc_oldbackup", src: "10.20.20.50" },
  { user: "svc_oldbackup2", src: "10.20.20.40" },
];
console.log(tuzoqAlert(events, ["svc_oldbackup"], ["10.20.20.50"]).map((a) => `${a.src}:${a.level}`).join(" "));
```
```soc test
const E = (src: string, user?: string, query?: string) => ({ src, user, query });
const s = ["10.20.20.50"];
check("asosiy namuna", () => tuzoqAlert(events, ["svc_oldbackup"], s).map((a) => `${a.src}:${a.level}`).join(" ") === "10.20.10.110:high 10.20.20.50:info");
check("o'xshash nom alert emas", () => tuzoqAlert([E("10.0.0.1", "svc_oldbackup2")], ["svc_oldbackup"], s).length === 0);
check("katta harf farq qilmaydi", () => tuzoqAlert([E("10.0.0.1", "SVC_OldBackup")], ["svc_oldbackup"], s).length === 1);
check("domen query maydonida", () => tuzoqAlert([E("10.0.0.2", undefined, "vpn-eski.avtopark.example")], ["vpn-eski.avtopark.example"], s)[0]?.level === "high");
check("ikki canary alohida", () => tuzoqAlert([E("a", "x_decoy"), E("b", "y_decoy")], ["x_decoy", "y_decoy"], []).map((a) => a.value).join() === "x_decoy,y_decoy");
check("skaner yo'qolmaydi", () => tuzoqAlert([E("10.20.20.50", "svc_oldbackup")], ["svc_oldbackup"], s).length === 1);
```

### Muvaffaqiyatni qanday o'lchaymiz

Tuzoqlar uchun "nechta alert keldi" foydali o'lchov emas: yaxshi holatda u nol. O'rniga quyidagilarni kuzating: reyestrdagi har tuzoq qachon oxirgi marta sinalgan va sinov alert berganmi; sinovdan navbatgacha qancha vaqt o'tgan; alert kelganda navbatchi runbook'ni topa olganmi; yil davomida qancha zararsiz tegish bo'lgan va ular nimadan. Zararsiz tegishlar ko'p bo'lsa, tuzoq juda ko'rinarli joyda yoki ommaviy vositalar yo'lida turibdi.

Qamrov xaritasida (39-dars) tuzoqlarni alohida belgilang. U texnikani "ko'radi" deb yozish noto'g'ri, chunki u faqat tajovuzkor aynan shu obyektga tegsa ishlaydi.

### Jamoa bilan kelishuv

Tuzoq tashkilot ichida ham aldov, shuning uchun uni yozma kelishuv bilan yuriting. Kim qo'yishga ruxsat beradi, natijalar qayerda saqlanadi, tegib qo'ygan xodim bilan qanday gaplashiladi - bular oldindan hal bo'lsin. Qiziqib ochgan xodim hujumchi emas; unga ayblov bilan yondashilsa, keyingi safar xodimlar shubhali narsani xabar qilishdan qo'rqadi. Tuzoq maqsadi odamlarni ushlash emas, tizimga ruxsatsiz faoliyatni erta ko'rish.

Shaxsiy ma'lumot bo'yicha ham ehtiyot bo'ling. Tuzoq alerti xodimning qaysi faylni ochgani haqida yozuv hosil qiladi. Bu yozuvlarga kim kirishi va qancha saqlanishi log saqlash siyosatida ko'rsatilishi kerak (20-dars), foydalanish esa xavfsizlik tekshiruvi bilan chegaralansin.

## Qachon qo'llamaslik kerak

**Asoslar yo'q joyda boshlamang.** Log yig'ilmasa va navbatchi alertni ko'rmasa, tuzoq hech narsa bermaydi. Avval 19-23-darslardagi poydevor.

**Alertga javob rejasi bo'lmasa qo'ymang.** Yuqori jiddiylikdagi signal tunda kelib, ertalabgacha kutsa, afzallik yo'qoladi.

**Ruxsatsiz joyga qo'ymang.** Boshqa tashkilot tizimlari, shaxsiy qurilmalar yoki ommaviy joylardagi soxta nishonlar huquqiy va etik savol tug'diradi. Ichki, o'z tizimlaringiz va yozma ruxsat.

**Hujumchiga "qarshi zarba" vositasi qilmang.** Tuzoq faqat kuzatadi va xabar beradi. Unga tekkan tizimga qarshi harakat mudofaa emas.

**Internetga ochiq honeypot'ni ehtiyotsiz yuritmang.** Bu alohida, murakkab loyiha: u o'zi tayanch nuqtaga aylanmasligi uchun jiddiy izolyatsiya va kuzatuv talab qiladi. Boshlang'ich jamoaga ichki tokenlar xavfsizroq va arzonroq.

## Amalda nima qilish kerak

- Eng muhim aktivlar atrofida (4-dars) bitta canary akkaunt va ikki-uch honeytokendan boshlang.
- Har biri uchun reyestr yozuvi va alert kelganda birinchi qadamni yozing.
- Jiddiylikni yuqori qiling, lekin ma'lum skanerlarni darajalab, o'chirmang.
- Har chorakda ruxsat etilgan sinov o'tkazib, alert navbatga yetganini tekshiring.
- Xodim ishdan ketganda yoki tizim ko'chganda reyestrni ko'rib chiqing.
- Tuzoqqa real huquq yoki real ma'lumot tushmaganini vaqti-vaqti bilan tekshiring.

## Xulosa

- Tuzoq qiymati kutilgan foydalanish yo'qligidan keladi, shuning uchun alert kuchli signal.
- U recall bermaydi: tegilmagan tuzoq xavfsizlik isboti emas.
- Tuzoqda real huquq va real ma'lumot bo'lmaydi.
- Skaner tegishi darajalanadi, yashirilmaydi.
- Keyingi dars fayl tarkibini tekshiradigan YARA qoidalariga o'tadi.
