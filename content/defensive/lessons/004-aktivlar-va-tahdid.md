---
n: 4
slug: aktivlar-va-tahdid
title: "Aktivlar inventari, crown jewels va himoyachi uchun tahdid modeli"
summary: "Aktiv inventari nima uchun SOC ning birinchi ma'lumot manbai, crown jewels qanday tanlanadi, ekspozitsiya va egasi, himoyachi uchun tahdid modeli va hujum yo'li, ATT&CK guruhlarini ehtiyotkorlik bilan ishlatish; laboratoriyada log va inventarni solishtirib noma'lum va jim aktivlarni topish."
duration: 45
sources:
  - id: cis-controls
    note: "CIS Control 1 va 2 ta'rifi: aktiv va dasturiy ta'minotni faol inventarlash, kuzatish va tuzatish; boshqarilmaydigan aktivlarni topish"
  - id: nist-csf2
    note: "ID.AM-01..08 (inventar va ustuvorlik), ID.RA-01..05 (zaiflik, tahdid, ehtimol va ta'sir)"
  - id: attack
    note: "Texnika nomlari: T1190, T1078, T1566, T1110, T1486, T1567"
  - id: attack-groups
    note: "Guruh ta'rifi, nomlar to'liq mos kelmasligi va ma'lumot ochiq manbalar qismidan ekani haqidagi ogohlantirish"
quiz:
  - q: "Inventarda `fw01` yo'q, lekin SIEM har kuni undan voqea olyapti. Eng to'g'ri birinchi qadam?"
    options:
      - "`fw01` muntazam log yuborayotgani uchun ishonchli: inventar keyingi yillik ko'rikda yangilanadi"
      - "Manba inventarda yo'q, demak begona: undan kelayotgan loglarni bloklab, yozuvlarini o'chirish"
      - "Egasi va vazifasini aniqlab inventarga qo'shish, nimalarga kira olishini tekshirish"
      - "Noma'lum qurilmani buzilgan deb hisoblab, hodisa e'lon qilish va darhol tarmoqdan uzib qo'yish"
    answer: 2
    explain: "Noma'lum manba egasiz aktiv: avval egasi aniqlanadi. Yuborayotgani hujum emas, ammo inventardagi bo'shliq; bloklash yoki o'chirish dalilni yo'qotishi va ishlab turgan qurilmani to'xtatishi mumkin."
  - q: "`ns1` bir kun davomida o'z logini bermadi. Nimani isbotlaydi?"
    options:
      - "Host o'chiq bo'lgan: ishlayotgan DNS server bir kunda albatta log yozadi"
      - "O'sha kuni `ns1` orqali hujum yoki shubhali so'rov bo'lmaganini isbotlaydi"
      - "Log manbasi ataylab o'chirilgan: hujumchi izini yashirayotgani aniq"
      - "Faqat shu to'plamda undan yozuv yo'qligini; sababi alohida tekshiriladi"
    answer: 3
    explain: "Yozuv yo'qligi voqea yo'qligini ham, buzilishni ham isbotlamaydi. Sabablari bir nechta, har biri alohida tekshiriladi."
  - q: "Crown jewels ro'yxatiga nima kiradi?"
    options:
      - "Yo'qolsa yoki buzilsa biznesga eng og'ir zarar beradigan ma'lumot va tizimlar"
      - "Xarid narxi va almashtirish qiymati eng yuqori bo'lgan server va tarmoq uskunalari"
      - "Internetdan ko'rinadigan hamma serverlar, chunki hujum odatda aynan ulardan boshlanadi"
      - "SIEM'ga eng ko'p log va alert yuboradigan, ya'ni eng faol hostlar"
    answer: 0
    explain: "Qiymat biznes ta'siridan kelib chiqadi. Narx, ekspozitsiya yoki log hajmi qiymatni belgilamaydi."
  - q: "Internetga ochiq sinov paneli `low` muhimlikda. Nega uni birinchi o'ringa qo'yish mumkin?"
    options:
      - "Internetga ochiq har qanday aktiv `critical` hisoblanadi va domain controller'dan oldin turadi"
      - "U ichki tarmoqqa yo'l bo'lishi mumkin: qiymat bilan ekspozitsiya ham hisoblanadi"
      - "Sinov panelini yopish arzon, arzon bajariladigan ish esa doim ro'yxatda birinchi turadi"
      - "Undan log kam keladi, jim turgan aktiv esa qiymatidan qat'i nazar ro'yxat boshiga chiqadi"
    answer: 1
    explain: "Tahdid modelida aktivning qiymati, ekspozitsiyasi va undan qimmatroqqa yo'l birga baholanadi. Past qiymatli, ammo ochiq va ichki tarmoqqa ulangan aktiv xavfli yo'lning boshi bo'lishi mumkin."
  - q: "ATT&CK guruh sahifasida ko'rsatilgan texnikalar ro'yxati haqida qaysi gap to'g'ri?"
    options:
      - "U guruhning to'liq arsenali: ro'yxatda yo'q texnikani rejalash shart emas"
      - "Ro'yxat MITRE sensorlari ko'rgan holatlardan avtomatik tuziladi va to'liq"
      - "Ochiq hisobotlardan yig'ilgan qism: to'liq emas va attribution uchun yetmaydi"
      - "Texnikalarning ko'pi mos kelsa, hujumchi shu guruh ekani isbotlanadi"
    answer: 2
    explain: "Sahifa bu to'liq emas, ochiq hisobotlar asosida ekanini aytadi. Texnika mos kelishi attribution bermaydi: bir texnikani ko'p tomonlar ishlatadi."
task:
  title: "Log va inventarni solishtirish"
  prompt: |
    `reconcile(inventory, logHosts)` funksiyasini yozing. U ikki turdagi kodni **shu tartibda** qaytaradi:

    1. `"nomalum:<host>"` - logda bor, inventarda yo'q host (takrorsiz, alifbo tartibida).
    2. `"jim:<nom>"` - inventarda bor, logda yo'q va `criticality` `critical` yoki `high` bo'lgan aktiv (alifbo tartibida).

    `medium` va `low` aktivlarning jimligi bu ro'yxatga kirmaydi (ular alohida ko'riladi).
  lang: ts
  starter: |
    type Asset = { name: string; criticality: string };

    function reconcile(inventory: Asset[], logHosts: string[]): string[] {
      // TODO: hozir faqat inventardagi nomlar qaytadi
      return inventory.map((a) => a.name);
    }

    console.log(reconcile(
      [{ name: "db01", criticality: "critical" }, { name: "vpn", criticality: "high" }, { name: "ns1", criticality: "medium" }],
      ["db01", "fw01", "fw01"],
    ));
  solution: |
    type Asset = { name: string; criticality: string };

    function reconcile(inventory: Asset[], logHosts: string[]): string[] {
      const known = new Set(inventory.map((a) => a.name));
      const seen = new Set(logHosts);
      const unknown = [...seen].filter((h) => !known.has(h)).sort().map((h) => "nomalum:" + h);
      const silent = inventory
        .filter((a) => !seen.has(a.name) && (a.criticality === "critical" || a.criticality === "high"))
        .map((a) => a.name)
        .sort()
        .map((n) => "jim:" + n);
      return [...unknown, ...silent];
    }

    console.log(reconcile(
      [{ name: "db01", criticality: "critical" }, { name: "vpn", criticality: "high" }, { name: "ns1", criticality: "medium" }],
      ["db01", "fw01", "fw01"],
    ));
  solutionNotes: |
    - To'plamlar (`Set`) takroriy hostlarni bir marta sanaydi.
    - Noma'lum manba birinchi: egasiz aktivni himoya qilib bo'lmaydi.
    - Faqat muhim aktivlar jimligini chiqarish shovqinni kamaytiradi, lekin past muhimlikdagi ochiq aktivlarni alohida tekshirish shart.
    - Funksiya nima uchun jim ekanini bilmaydi: bu keyingi tekshiruv.
  checklist:
    - "Noma'lum hostlar takrorsiz chiqadi"
    - "Jim aktivlar faqat critical va high"
    - "Ikkala guruh alifbo tartibida"
---

## Muammo

Tungi alert: `10.20.20.31` manzilidan noodatiy so'rovlar. Tahlilchi birinchi 20 daqiqani "bu qaysi mashina, kimniki, unda nima bor" degan savolga sarflaydi. Javob wiki'da, wiki esa ikki yil eskirgan. Server o'chirib qo'yilsa, ertalab dispetcherlar telemetriyani ko'rmaydi; o'chirmasa, u bazaga yo'l bo'lishi mumkin. Qaror aktiv haqida bilmasdan qabul qilinadi.

Ikkinchi holat: hamma narsa bir xil muhim deb baholanadi. 40 ta aktivning har biridan alert keladi, navbatda test panelining xatosi bilan domain controller alerti yonma-yon turadi. Aktivlar inventari va tahdid modeli shu ikki xatoni tuzatadi: nima bor, qaysi biri qimmat, qayerdan unga yetib boriladi.

## Asosiy g'oya

### Inventar nima uchun SOC ga kerak

CIS Control 1 korxona aktivlarini (foydalanuvchi qurilmalari, tarmoq qurilmalari, IoT, serverlar, jumladan cloud va masofadagilar) faol inventarlash, kuzatish va tuzatishni talab qiladi, shunda himoya qilinadigan narsaning butunligi ma'lum bo'ladi va ruxsatsiz yoki boshqarilmaydigan aktivlar topiladi. CIS Control 2 xuddi shuni dasturiy ta'minot uchun aytadi. CSF 2.0 da bu `ID.AM`: apparat (`ID.AM-01`), dasturlar va xizmatlar (`ID.AM-02`), tarmoq aloqalari va ma'lumot oqimlari (`ID.AM-03`), yetkazib beruvchi xizmatlari (`ID.AM-04`), muhimlik bo'yicha ustuvorlik (`ID.AM-05`), ma'lumot inventari (`ID.AM-07`) va hayot sikli (`ID.AM-08`).

Bitta aktiv yozuvida SOC uchun kamida shular bo'lsin:

| Maydon | Nima uchun |
|---|---|
| Nom, IP, FQDN | logdagi `src` va `host` ni aniq aktivga bog'lash |
| Egasi va zaxira egasi | kimga qo'ng'iroq qilinadi |
| Vazifa | alert matnini biznes tiliga o'tkazish |
| Muhimlik | navbat tartibi va severity |
| Zona va ekspozitsiya | internetdan ko'rinadimi, kimdan yetib boriladi |
| Ma'lumot toifasi | shaxsga doir ma'lumot bormi (2-dars) |
| Log manbalari | shu aktivdan nima ko'rinadi |
| Oxirgi tasdiqlangan sana | yozuv eskirganmi |

Inventar bir manbadan emas: cloud API, DHCP, EDR agentlari, tarmoq skaneri (faqat ruxsat bilan), log manbalari ro'yxati. Har biri boshqa bo'shliqni ko'rsatadi, shuning uchun ularni muntazam solishtirasiz.

### Crown jewels

**Crown jewels** - yo'qolishi, oshkor bo'lishi yoki ishlamay qolishi tashkilot uchun eng og'ir oqibat beradigan kichik aktivlar to'plami. Ularni apparat narxidan emas, savoldan boshlab toping: "nima to'xtasa, pul yoki ishonch yo'qoladi?" Avtopark uchun kursning javobi: mijoz va haydovchi ma'lumotli PostgreSQL (`db01`), domain controller (`dc01`), mijozlar API'si (`api`), telemetriya ingest (`app01`). Keyin ularga bog'liqlik zanjirini yozing: kimdan kirish kerak, qaysi akkauntlar, qaysi zaxira nusxa. `dc01` buzilsa boshqa tizimlar himoyasi ham shubhali bo'lgani uchun u ko'pincha ro'yxatning boshida turadi.

### Himoyachi tahdid modeli

Tahdid modeli hujumchi o'rniga o'ynash emas, qaror uchun savollar ro'yxati:

1. Nimani himoya qilamiz (crown jewels)?
2. Kim va qayerdan unga yetib boradi (kirish nuqtalari, ishonch chegaralari)?
3. Qaysi yo'l ko'proq ehtimolli va zarari katta?
4. Har qadamda nima ko'rinadi va nima to'xtatadi?

Ilova darajasidagi STRIDE usuli AppSec kursida (4 va 5-darslar). SOC modeli esa butun yo'lga qaraydi.

| Yo'l | Boshlanish | Maqsad | ATT&CK | Qaysi manbada ko'rinadi |
|---|---|---|---|---|
| Ochiq xizmat zaifligi | `www`, `api`, `dev-panel` | `app01`, `db01` | `T1190` Exploit Public-Facing Application | web, linux, flow |
| Akkaunt parolini tanlash | `vpn`, SSH | ichki tarmoq | `T1110` Brute Force, `T1078` Valid Accounts | idp, linux, windows |
| Phishing | xodim pochtasi | ish stansiyasi, AD | `T1566` Phishing | mail, proxy, sysmon |
| Shifrlash va to'xtatish | `fs01` | ish jarayoni | `T1486` Data Encrypted for Impact | sysmon, windows |
| Ma'lumot chiqarish | istalgan buzilgan host | mijoz ma'lumoti | `T1567` Exfiltration Over Web Service | proxy, flow, cloudtrail |

Jadvalni o'qishda oxirgi ustun eng muhimi: har yo'l uchun "biz buni qayerda ko'ramiz" savoliga javob bo'lmasa, o'sha qatorga detection emas, avval log manbai kerak. Bir qatorda bir nechta manba bo'lishi yaxshi: biri uzilsa, ikkinchisi qoladi. To'xtatadigan nazoratni ham yozing: MFA, tarmoq segmentatsiyasi, zaxira nusxa. Bu tahdid modelini 3-darsdagi profil bilan bog'laydi.

Bu jadval kursning modeli. Haqiqiy tashkilotda u arxitektura diagrammasi va egalar bilan suhbatdan chiqadi (`ID.RA-03`: ichki va tashqi tahdidlarni yozish; `ID.RA-04`: ehtimol va ta'sir).

## Chuqurroq: ekspozitsiya, ehtimol va ATT&CK guruhlari

**Ekspozitsiya** - aktivga kim yetib boradi: internet, VPN foydalanuvchisi, faqat ichki server. Ko'pincha ekspozitsiya qiymatdan mustaqil. `dev-panel` ning o'z qiymati past, lekin u DMZ'da ochiq qolgan: hujum yo'lining boshida turishi mumkin. Shuning uchun navbat uchun bitta son emas, uchta savol: qiymat, ekspozitsiya, ko'rinish (log bormi).

Zaiflik va ta'sirni ajrating: `ID.RA-01` zaiflikni, `ID.RA-05` esa tahdid, zaiflik, ehtimol va ta'sir birgalikda ustuvorlik berishini aytadi. CVSS balli o'zi xavf emas (AppSec kursining 7-darsi, 104-darsda batafsil).

**ATT&CK guruhlari** - ochiq manbalarda kuzatilgan faoliyat klasterlari. Sahifaning o'zi ikki ogohlantirish beradi: turli tashkilotlar bir xil faoliyatni har xil nomlashi va ro'yxat mos kelmasligi mumkin; ko'rsatilgan texnikalar faqat ochiq hisobotlardan yig'ilgan qism. Amaliy ishlatish: o'z sohangizga oid hisobotlarda takrorlanadigan texnikalarni detection rejasiga qo'shish. Noto'g'ri ishlatish: "bu texnika guruh X'niki, demak hujumchi X". Attribution SOC kundalik ishining natijasi emas.

### Inventar nega eskiradi

Aktivlar ro'yxati bir marta yozilib, keyin yashaydi deb o'ylash xato. Server o'chiriladi, test muhiti qoladi, xodim ishdan ketadi, yangi SaaS xizmati karta bilan sotib olinadi va SOC buni alertdan bilib qoladi. Shuning uchun inventarning ikki o'lchovi bor: qamrov (nechta aktiv yozilgan) va yangilik (yozuv qachon tasdiqlangan).

Eskirishni kamaytiradigan uch odat:

- yaratish va o'chirish jarayoniga inventar qadamini qo'shish: cloud resursi egasi belgisiz yaratilmaydi;
- logda paydo bo'lgan, ammo inventarda yo'q nomni alohida navbatga tushirish;
- har chorakda egalarga o'z ro'yxatini tasdiqlatish.

Farqning ikkala tomoni ham muhim. Logda bor, inventarda yo'q nom boshqarilmaydigan qurilma yoki yozilmagan xizmat bo'lishi mumkin. Inventarda bor, logi yo'q aktiv esa ko'r joy: u o'chgan, log yuborishi uzilgan yoki hech qachon ulanmagan. Ikkinchi holat xavfliroq, chunki hech qanday alert uni eslatmaydi.

Severity uchun ham inventar kerak. `db01` dagi g'alati kirish va test serveridagi xuddi shunday kirish bir xil qoidadan chiqadi, lekin navbatda bir xil turmaydi. 6-darsdagi severity matritsasi aktiv muhimligini aynan shu yozuvdan oladi.

### Modelni qachon yangilash

Tahdid modeli sana bilan yoziladi. Yangi internetga ochiq xizmat, yangi yetkazib beruvchi ulanishi, arxitektura ko'chishi yoki jiddiy hodisa uni qayta ko'rishga sabab bo'ladi. Qayta ko'rishda uch narsani tekshiring: crown jewels ro'yxati o'zgardimi, yangi yo'l paydo bo'ldimi, eski yo'lda ko'rinish yo'qoldimi. Uzun hujjat shart emas: bitta jadval, egasi va keyingi ko'rib chiqish sanasi yetadi. Natijasi ish ro'yxati bo'lishi kerak: qaysi log ulanadi, qaysi qoida yoziladi, qaysi kirish yopiladi. Ro'yxat chiqmasa, model qarorga xizmat qilmayapti.

## Misol: log va inventar mos keladimi

> **Ta'lim maqsadida.** Aktiv va log ro'yxati xodimlar ish stansiyalari va akkauntlarini o'z ichiga oladi: real tizimda uni faqat ish beruvchi yoki tizim egasi bergan vakolat, e'lon qilingan maqsad va zarur hajm doirasida yig'ing (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

Laboratoriyadagi `soc.assets` - tasdiqlangan inventar. Loglar esa dunyoni qanday ko'rayotganimiz. Ikkisini solishtiramiz.

```soc run
const d = soc.day({ date: "2026-03-03", seed: 4 });
const logHosts = new Set(d.events.map((e) => e.host).filter(Boolean));
const names = new Set(soc.assets.map((a) => a.name));
console.log("logda bor, inventarda yo'q:", [...logHosts].filter((h) => !names.has(h)).join(", "));
const silent = soc.assets.filter((a) => !logHosts.has(a.name));
soc.table(silent.map((a) => ({ aktiv: a.name, zona: a.zone, muhimlik: a.criticality, egasi: a.owner })));
```

```text
logda bor, inventarda yo'q: fw01
 aktiv     | zona    | muhimlik | egasi
-----------+---------+----------+-----------
 vpn       | dmz     | high     | platforma
 dev-panel | dmz     | low      | platforma
 ns1       | dmz     | medium   | platforma
 cache01   | servers | medium   | platforma
 mon01     | servers | medium   | platforma
```

`fw01` SIEM'ga firewall logini yuboradi, lekin inventarda yo'q: kimga qo'ng'iroq qilishni hech kim bilmaydi. Aksincha, beshta aktivdan bir kunlik to'plamda o'z logi yo'q, ular orasida `vpn` (`high`) bor: aynan kirish nuqtasi. `dev-panel` `low`, ammo internetga ochiq va jim. Bu model hodisalarini ishlab chiqish usuliga bog'liq; real tizimda jimlikni tekshirish uchun har manbaning kutilgan chastotasi kerak (30-dars).

Ikkinchi blok crown jewels atrofidagi bog'liqlikni ko'rsatadi: kimlar shu hostlarda yozuv qoldirgan.

```soc run
const d = soc.day({ date: "2026-03-03", seed: 4 });
for (const host of ["db01", "app01"]) {
  const r = soc.ir.blastRadius(d.events, host);
  console.log(`${r.host} (${r.criticality}): akkauntlar ${r.users.join(", ")}`);
}
const fs = soc.ir.blastRadius(d.events, "fs01");
console.log(`fs01 (${fs.criticality}): ${fs.users.length} ta akkaunt`);
```

```text
db01 (critical): akkauntlar a.karimov, deploy
app01 (high): akkauntlar deploy
fs01 (high): 31 ta akkaunt
```

`db01` da xizmat akkaunti `deploy` va IT administrator ko'rinadi: ularning buzilishi to'g'ridan-to'g'ri crown jewel'ga yo'l. `fs01` ga deyarli hamma xodim kiradi, shuning uchun uni ajratish qarori (86-darsda) ko'p odamga ta'sir qiladi. Bu loglardagi ko'rinish, ruxsatlar ro'yxati emas: hech qachon kirmagan akkauntning huquqi bo'lishi mumkin.

### Mashq: solishtirish

```soc run
type Asset = { name: string; criticality: string };

function reconcile(inventory: Asset[], logHosts: string[]): string[] {
  // TODO: hozir faqat inventardagi nomlar qaytadi
  return inventory.map((a) => a.name);
}

console.log(reconcile(
  [{ name: "db01", criticality: "critical" }, { name: "vpn", criticality: "high" }, { name: "ns1", criticality: "medium" }],
  ["db01", "fw01", "fw01"],
));
```

```soc test
const inv = [
  { name: "db01", criticality: "critical" },
  { name: "www", criticality: "medium" },
  { name: "vpn", criticality: "high" },
  { name: "api", criticality: "high" },
];
check("noma'lum host bir marta", () => reconcile(inv, ["db01", "fw01", "fw01"]).filter((x) => x === "nomalum:fw01").length === 1);
check("to'liq natija tartibda", () => reconcile(inv, ["db01", "zz", "aa"]).join() === "nomalum:aa,nomalum:zz,jim:api,jim:vpn");
check("medium jimligi chiqmaydi", () => !reconcile(inv, ["db01"]).includes("jim:www"));
check("hammasi mos bo'lsa bo'sh", () => reconcile(inv, ["db01", "www", "vpn", "api"]).length === 0);
check("katta to'plam bilan", () => { const d = soc.day({ date: "2026-03-03", seed: 4 }); return reconcile(soc.assets, d.events.map((e) => e.host).filter(Boolean)).join() === "nomalum:fw01,jim:vpn"; });
```

## Qachon qo'llamaslik kerak

**Inventarni bir martalik loyiha qilmang.** Hujjat bir oyda eskiradi. Egasi, manbasi va yangilanish sanasi bo'lmagan ro'yxatga SOC ishonmaydi.

**Faol skanerni inventar uchun ruxsatsiz ishga tushirmang.** Skan ham ta'sirli amal: u mo'rt qurilmani to'xtatishi va boshqa tizimning alertlarini uyg'otishi mumkin. Skanerlash oynasi, manzillar doirasi va egasining yozma roziligi oldindan kelishiladi, skaner manbasi esa SOC ga ma'lum qilinadi. Passiv manbalardan (log, DHCP, agent) boshlang.

**Hamma narsani "critical" deb belgilamang.** Agar 40 aktivdan 35 tasi `critical` bo'lsa, ustun tartib yo'q. Crown jewels ro'yxati qisqa va har biri uchun sababi yozilgan bo'lsin.

**Tahdid modelini ATT&CK matritsasini to'ldirishga aylantirmang.** 100 ta texnikani "rejaga" yozishdan ko'ra, bitta muhim yo'lni oxirigacha ko'rib chiqish foydaliroq (39-darsda qamrov).

## Amalda nima qilish kerak

- inventar manbalarini ro'yxatlang (cloud, EDR, DHCP, log manbalari) va haftalik solishtiruvni avtomatlashtiring;
- har aktivga egasi va zaxira egasi, muhimlik va ma'lumot toifasi belgilang;
- 3-5 ta crown jewel va ularning kirish yo'llarini bir sahifaga yozing;
- har yo'l qadamiga "qaysi log ko'rsatadi, nima to'xtatadi" ustunini to'ldiring, bo'sh katak ish ro'yxatiga tushsin;
- noma'lum manba topilsa, egasi aniqlanguncha uni alohida kuzatuvga oling;
- yangi aktiv yoki xizmat kiritilganda inventar va modelni o'zgartirishni jarayonga qo'shing.

## Xulosa

- Inventar SOC ning birinchi ma'lumot manbai: logdagi manzilni egaga va qiymatga bog'laydi.
- Crown jewels kichik ro'yxat; qiymat biznes ta'siridan keladi, navbatga qiymat, ekspozitsiya va ko'rinish birga ta'sir qiladi.
- Tahdid modeli yo'llar ro'yxati: boshlanish, maqsad, ATT&CK nomi, ko'rsatadigan manba va to'sib qoladigan chora.
- ATT&CK guruh sahifasi ochiq hisobotlarning qismi; texnika mosligi attribution emas.
- Modelda `fw01` inventarda yo'q, `vpn` va boshqa to'rt aktiv jim chiqdi. Keyingi dars texnikadan aniqlash va qarshi choraga o'tadi.
