---
n: 59
slug: graf-tahlili
title: "Graf tahlili: imtiyozga olib boruvchi yo'llarni topish"
summary: "AD obyektlari, a'zoliklar, ACL huquqlari va sessiyalarni yo'nalishli graf sifatida tahlil qilish: eng qisqa imtiyoz yo'li, umumiy bo'g'inlar (choke point), tuzatish rejasi va retest. BloodHound tushunchasi himoyachi nuqtai nazaridan, laboratoriyada graf, yo'l izohi, remediationPlan va bitta yo'l yopilganda boshqasi qolishi."
duration: 60
sources:
  - id: bloodhound-docs
    note: "Graf tuzilishi: tugunlar va qirralar, qirra yo'nalishi imtiyoz yo'nalishini bildiradi, traversable qirralar"
  - id: ms-acl
    note: "DACL'dagi huquqlar qirralar manbai"
  - id: ms-privileged-access
    note: "Enterprise access model: control, management va data/workload plane'lari, AD tier modelidan evolyutsiya"
quiz:
  - q: "Grafda `Dispatchers -[AdminTo]-> WS-101` va `WS-101 -[HasSession]-> a.karimov` qirralari bor. `m.ergasheva` - Dispatchers a'zosi. Bu yo'l nimani anglatadi?"
    options:
      - "Guruh a'zosi m.ergasheva kompyuter orqali a.karimov parolini allaqachon bilib olgan"
      - "a.karimov shu kompyuterda ishlagani uchun dispetcherlar ustidan administrator hisoblanadi"
      - "Yo'l m.ergasheva va a.karimov bir vaqtda onlayn bo'lib, sessiya ochgandagina mavjud"
      - "Dispetcher a.karimov sessiyasiga xavf soladi: bu imkoniyat, hodisa emas"
    answer: 3
    explain: "Qirralar yo'nalishi imtiyoz yo'nalishi. Lokal administrator kompyuterdagi sessiyalar va sirlarga xavf soladi. Graf imkoniyatni ko'rsatadi; kimdir ishlatgani haqida dalil emas, HasSession esa o'lchov paytidagi holat."
  - q: "Nega eng qisqa yo'lni yopish yetarli emas?"
    options:
      - "Eng qisqa yo'l odatda graf xatosi bo'ladi, haqiqiy xavf esa eng uzun yo'lda"
      - "Muqobil yo'l qolishi mumkin: ahamiyatli boshlanish nuqtalarining hammasi retest qilinadi"
      - "Graf yopilgan qirrani eslab qolmaydi va uni keyingi yig'ishda yana ko'rsataveradi"
      - "Qisqa yo'l himoyachiga tez ko'rinadi, hujumchi esa doim uzun yo'llarni tanlaydi"
    answer: 1
    explain: "Laboratoriyada `m.ergasheva` yo'li yopilgandan keyin `s.tursunov` Developers orqali Domain Admins'ga hamon yetadi. Tuzatish umumiy bo'g'inlar va barcha manbalar bo'yicha tekshiriladi."
  - q: "`MemberOf` (primary group, masalan Domain Users) qirrasini tuzatish rejasiga kiritib bo'ladimi?"
    options:
      - "Ha: primary group qirrasi birinchi navbatda guruhning `member` ro'yxatidan oson olib tashlanadi"
      - "Buni DC'ning o'zida, `member` atributidan akkauntni qo'lda o'chirib qilsa bo'ladi"
      - "Yo'q: primary group a'zoligini oddiy a'zolik kabi o'chirib bo'lmaydi, boshqa bo'g'in kesiladi"
      - "GPO orqali bo'ladi: Restricted Groups akkauntni primary group'dan chiqaradi"
    answer: 2
    explain: "Primary group a'zoligi `member` ro'yxatida saqlanmaydi va shunchaki olib tashlanmaydi. Tuzatish odatda huquq (ACE), lokal admin yozuvi yoki sessiya qoidasiga qaratiladi."
  - q: "`HasSession` qirrasini yo'qotishning to'g'ri usuli qaysi?"
    options:
      - "Tiering: imtiyozli akkauntlarning quyi tier kompyuteriga kirishini taqiqlash"
      - "Sessiyasi bor kompyuterni bir marta o'chirib yoqib, qirrani grafdan yo'qotish"
      - "Imtiyozli foydalanuvchi parolini uzunroq va murakkabroq parolga almashtirish"
      - "Oddiy foydalanuvchilardan kelayotgan LDAP so'rovlarini DC darajasida bloklash"
    answer: 0
    explain: "Sessiya vaqtinchalik holat, uni bir marta tugatish yetarli emas: qayta paydo bo'ladi. Sababni (imtiyozli akkaunt qayerga login qilishi mumkinligini) yo'qotish kerak (62-dars)."
  - q: "Himoyachi BloodHound kabi graf vositasini o'z domenida ishlatsa, eng muhim ehtiyot qaysi?"
    options:
      - "Natijani ochiq umumiy papkaga qo'yish, har bir jamoa o'z yo'llarini o'zi ko'rib tuzatsin"
      - "Yig'ishni SOC'ga bildirmay tunda yuritish, shunda natija kundalik ishga bog'liq bo'lmaydi"
      - "Graf hujum xaritasi: kirishni cheklab, shifrlab saqlash, muddati tugagach o'chirish"
      - "Alohida ehtiyot shart emas: grafdagi ma'lumotni har bir domen foydalanuvchisi ko'ra oladi"
    answer: 2
    explain: "Graf imtiyoz yo'llarini tayyor holda ko'rsatadi, shuning uchun u o'zi sezgir ma'lumot. Yig'ish SOC'ga xabar qilinadi, chunki ko'p LDAP so'rov va sessiya tekshiruvi shubhali ko'rinadi."
task:
  title: "Umumiy bo'g'inlarni topish"
  prompt: |
    `choke(paths)` funksiyasini yozing. `paths` - yo'llar ro'yxati, har yo'l `{from, rel, to}` qirralari ro'yxati. Qaytaring: `MemberOf` bo'lmagan har qirra uchun `"from -rel-> to x N"` satrlari (N - nechta yo'lda uchraydi). Tartib: N kamayishi bo'yicha, teng bo'lsa satr alifbo tartibida. Bir yo'lda bir qirra bir marta sanaladi.
  lang: ts
  starter: |
    type E = { from: string; rel: string; to: string };

    function choke(paths: E[][]): string[] {
      // TODO: hozir qirralarni sanamaydi va MemberOf ni ham qaytaradi
      return paths.flat().map((e) => `${e.from} -${e.rel}-> ${e.to} x 1`);
    }

    console.log(choke([[{ from: "a", rel: "AdminTo", to: "pc" }]]));
  solution: |
    type E = { from: string; rel: string; to: string };

    function choke(paths: E[][]): string[] {
      const count = new Map<string, number>();
      for (const p of paths) {
        const seen = new Set(p.filter((e) => e.rel !== "MemberOf").map((e) => `${e.from} -${e.rel}-> ${e.to}`));
        for (const k of seen) count.set(k, (count.get(k) ?? 0) + 1);
      }
      return [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k, n]) => `${k} x ${n}`);
    }

    console.log(choke([[{ from: "a", rel: "AdminTo", to: "pc" }]]));
  solutionNotes: |
    - `Set` bir yo'l ichidagi takrorni bir marta sanaydi.
    - `MemberOf` chiqariladi: u odatda ish vazifasidan kelib chiqqan bog'lanish, tuzatish esa odatda huquq, lokal admin yoki sessiyaga qaratiladi.
    - Eng ko'p uchragan qirra birinchi nomzod, lekin yakuniy qarorga tuzatish narxi va biznes ta'siri ham kiradi.
  checklist:
    - "eng ko'p yo'lda uchragan qirra birinchi"
    - "MemberOf qirralari chiqmaydi"
    - "bir yo'ldagi takror bir marta sanaladi"
    - "teng sonlarda alifbo tartibi"
---

## Muammo

58-darsda ACE'lar ro'yxatini chiqardik. Endi Avtopark rahbari so'raydi: "Bu ro'yxatdagi qaysi biri haqiqatan muhim? Dispetcher akkaunti buzilsa, nima bo'ladi?" Bitta-bitta qator o'qib javob berib bo'lmaydi. Xavf odatda bir zaiflikda emas, zanjirda: oddiy guruh bir kompyuterda administrator, o'sha kompyuterda texnik xodim ishlagan, u helpdesk a'zosi, helpdesk esa server guruhini boshqaradi.

Ikki tipik xato. Birinchisi: yuzlab topilmani bir xil ustuvorlikda berish, mijoz esa hech birini tuzatmaydi. Ikkinchisi: bitta chiroyli yo'lni yopib "domen himoyalangan" deyish, muqobil yo'l esa ochiq qoladi.

## Asosiy g'oya

AD ni **yo'nalishli graf** deb qarang. Tugunlar - foydalanuvchi, kompyuter, guruh, GPO va domen. Qirralar - "A shu yo'l bilan B ustidan nazorat yoki imtiyoz oladi" degan bog'lanishlar. Yo'nalish muhim: `MemberOf` a'zodan guruhga, `AdminTo` administratordan kompyuterga, `HasSession` kompyuterdan u yerda ishlayotgan foydalanuvchiga. Oxirgisi teskari tuyuladi, lekin mantiqi shunday: kompyuter ustidan nazorat shu sessiyadagi foydalanuvchiga xavf soladi.

```mermaid
flowchart LR
  U["m.ergasheva"] -- MemberOf --> G1["Dispatchers"]
  G1 -- AdminTo --> W["WS-101"]
  W -- HasSession --> K["a.karimov"]
  K -- MemberOf --> H["IT Helpdesk"]
  H -- GenericAll --> S["Server Admins"]
  S -- AdminTo --> F["FS01"]
  F -- HasSession --> A["adm_karimov"]
  A -- MemberOf --> DA["Domain Admins"]
```

Nazoratli tahlilda savol: "berilgan boshlanish nuqtasidan (oddiy akkaunt) qimmatli nishonga (Tier 0) yo'l bormi?" Tier 0 - domen ustidan nazorat beradigan obyektlar: DC'lar, Domain Admins, domen obyektining o'zi va shu kabilar. Microsoft'ning enterprise access model'i bu g'oyani control, management va data/workload plane'lari sifatida kengaytiradi: boshqaruv qatlamlari buzilsa, pastdagi ma'lumot ham buziladi.

**BloodHound** (SpecterOps) AD va Entra ID ma'lumotini grafga yuklab, bunday yo'llarni ko'rsatadigan vosita; uning hujjatida qirra yo'nalishi imtiyoz yo'nalishini bildiradi va ayrim qirralar traversable (yo'l bo'ylab o'tiladigan) deb belgilanadi. Hujumchilar ham, himoyachilar ham foydalanadi. Kursda vositaning yig'ish buyruqlari berilmaydi; muhim narsa g'oyani tushunish va natijani tuzatishga aylantirish.

### Tugun va qirralar manbasi

Har qirra ortida aniq o'lchov turadi va uni hisobotda aytish kerak.

| Qirra | Manba | Nimaga qaraladi |
|---|---|---|
| `MemberOf` | katalog | `member`, primary group, ichma-ich a'zolik |
| `GenericAll`, `WriteDacl`, `AddMember` va boshqalar | katalog | obyektning DACL'i |
| `AllowedToDelegate`, `AllowedToAct` | katalog atributlari | delegatsiya sozlamalari (61-dars) |
| `GpoAppliesTo` | katalog va GPO bog'lanishi | GPO qaysi OU'ga ulangan |
| `AdminTo` | kompyuterning o'zi yoki GPO | lokal `Administrators` tarkibi |
| `HasSession` | kompyuterning o'zi | o'lchov paytidagi sessiyalar |

Katalogdan olinadigan qirralar barqaror va to'liq. Kompyuterlardan olinadiganlari qisman: o'chiq yoki yetib bo'lmaydigan kompyuter grafda "toza" ko'rinadi. Shuning uchun hisobotda yig'ish qamrovini yozing: nechta kompyuterdan ma'lumot olindi va nechtasidan olinmadi. Aks holda "yo'l yo'q" xulosasi aslida "ko'rmadik" degani bo'ladi.

## Chuqurroq: qidiruv, ustuvorlik va cheklovlar

### Eng qisqa yo'l

Graf vaznsiz bo'lsa, eng qisqa yo'l BFS (kenglik bo'yicha qidiruv) bilan topiladi: boshlanish tugunidan qatlamma-qatlam yuriladi va nishon birinchi uchraganda eng kam qirrali yo'l tayyor. Barcha yo'llar soni esa juda tez o'sadi, shuning uchun amalda uzunlik va soni cheklanadi. Qisqa yo'l - eng oson degani emas: bir qirra (masalan sessiya) faqat ma'lum vaqtda mavjud, boshqasi (ACE) doim. Ehtimollik va qiyinlik alohida baholanadi.

### Choke point

Ko'p yo'llar o'tadigan umumiy qirra **choke point** deb ataladi. Uni kesish bitta ish bilan ko'p yo'lni yopadi. Lekin tanlovda uch narsa bor: nechta yo'l yopiladi, tuzatish narxi (bitta ACE'ni o'chirish bilan domen bo'ylab logon cheklovi teng emas) va biznes ta'siri (bu huquq kerakmi). Ba'zi qirralar kesilmaydi: DC'ning domenni boshqarishi yoki Domain Admins'ning domen ustidagi huquqi loyiha bo'yicha.

### Sessiya va vaqt

`HasSession` boshqa qirralardan farq qiladi: yig'ish paytida kim kirgan bo'lsa, shuni ko'radi. Bir marta yig'ilgan grafda yo'q sessiya keyin paydo bo'lishi mumkin. Shuning uchun natijani "o'lchov paytidagi holat" deb belgilang va imtiyozli akkauntlarning qayerga kira olishi (logon huquqlari), qayerga kirgan emas, muhimroq savol ekanini eslang.

### Grafning ko'r joylari

Graf faqat yig'ilgan bog'lanishlarni biladi. Parolni bir nechta joyda takrorlash, fayl ulashmasidagi sir, rejalashtirilgan vazifa yoki CI tizimidagi akkaunt, sertifikat xizmatlaridagi xato andozalar yoki cloud sinxronizatsiyasi alohida yig'ilmasa grafda yo'q. "Yo'l topilmadi" javobi "xavf yo'q" emas.

### Ustuvorlik: faqat uzunlik emas

Yo'llarni saralashda to'rt savol yordam beradi. Boshlanish nuqtasi qanchalik ochiq (ko'p odam ishlatadigan dispetcher akkaunti texnik akkauntdan ochiqroq)? Nishon qanchalik qimmat (domen nazorati bitta server nazoratidan yuqori)? Har qirra doimiymi yoki faqat ma'lum vaqtda mavjudmi? Yo'l bo'ylab harakatni himoyachi sezadimi? Besh qirrali, faqat doimiy ACE'lardan iborat va hech qayerda loglanmaydigan yo'l uch qirrali, lekin sessiyaga bog'liq va EDR ko'radigan yo'ldan xavfliroq bo'lishi mumkin.

Bu baholash hisob emas, mulohaza. Raqamli ball bersangiz, formulasini hisobotda ochiq yozing va uni standart sifatida ko'rsatmang.

### Rahbariyatga qanday aytiladi

Grafni ko'rsatmasdan uch gap yetadi: "Dispetcher bo'limidagi istalgan akkaunt buzilsa, hujumchi butun domen ustidan nazorat olishi mumkin. Sababi ikkita ortiqcha huquq va bitta noto'g'ri joyda ochilgan administrator sessiyasi. Ikki o'zgarish birinchi yo'lni yopadi, to'liq yopish uchun yana delegatsiya sozlamasi tuzatiladi." Texnik qismda esa har qirra uchun dalil, egasi va retest mezoni beriladi (88-95-darslarda hisobot batafsil).

### Xaritani himoyalash

Yig'ilgan graf fayli hujumchi uchun tayyor yo'l xaritasi, shuning uchun unga hisobotning o'zidan qattiqroq munosabatda bo'ling. Engagement boshlanishida kelishing: ma'lumot qayerda saqlanadi, kim o'qiydi, qanday shifrlanadi va qachon yo'q qilinadi. Shaxsiy bulutga yoki umumiy chatga yuklanmaydi. Skrinshotlarda akkaunt nomlari va sessiya joylari ko'rinadi, ular ham shu qoidaga bo'ysunadi (xodimlar ma'lumoti sifatida 2 va 8-darslardagi talablar). Yakunda yo'q qilingani yozma tasdiqlanadi (54-darsdagi parol auditi bilan bir xil tartib).

## Misol: yo'lni topish, tushuntirish va yopish

> **Ta'lim maqsadida.** AD grafini yig'ish va yo'llarni tahlil qilish faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda buni egasining yozma ruxsati va kelishilgan scope doirasida bajaring, yig'ilgan xaritani sir sifatida saqlang. Ruxsatsiz yig'ish 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

`lab.ad.graph()` grafni yig'adi. Oddiy dispetcher akkauntidan Tier 0 gacha bo'lgan yo'llarni topamiz.

```pt run
const lab = pt.lab();
const g = lab.ad.graph();
console.log(`tugun: ${g.nodes.length}, qirra: ${g.edges.length}`);
const paths = g.paths("m.ergasheva", "tier0");
console.log(`m.ergasheva -> Tier 0 yo'llari: ${paths.length}`);
for (const p of paths) console.log(`[${p.length}]`, p.map((e: any) => e.to).join(" > "));
for (const u of ["s.tursunov", "a.karimov", "b.aliyev"]) console.log(u, g.shortestPath(u, "tier0")?.length ?? "yo'l yo'q");
```

```text
tugun: 36, qirra: 63
m.ergasheva -> Tier 0 yo'llari: 3
[7] Dispatchers > WS-101$ > a.karimov > IT Helpdesk > svc_backup > Backup Operators > DC01$
[8] Dispatchers > WS-101$ > a.karimov > IT Helpdesk > Server Admins > FS01$ > adm_karimov > Domain Admins
[8] Dispatchers > WS-101$ > a.karimov > IT Helpdesk > Server Admins > FS01$ > svc_sql > corp.avtopark.test
s.tursunov 5
a.karimov 4
b.aliyev yo'l yo'q
```

Uch yo'lning birinchi bo'g'inlari bir xil: dispetcher `WS-101` da lokal administrator va u yerda texnik xodim sessiyasi bor. Bu ikki qirra choke point nomzodlari. `b.aliyev` dan yo'l yo'q, `s.tursunov` esa boshqa yo'ldan (Developers orqali) yetib boradi.

Yo'lni mijozga tushuntirishda har qirra uchun uch narsa kerak: nima beradi, qanday aniqlanadi, qanday tuzatiladi. `explain` shuni qaytaradi.

```pt run
const lab = pt.lab();
const g = lab.ad.graph();
const p = g.shortestPath("s.tursunov", "tier0");
console.log(g.format(p));
for (const x of g.explain(p)) console.log("-", x.edge, "|", x.detect);
```

```text
s.tursunov -[MemberOf]-> Developers -[GenericWrite]-> svc_web -[AllowedToDelegate]-> FS01$ -[HasSession]-> adm_karimov -[MemberOf]-> Domain Admins
- s.tursunov -[MemberOf]-> Developers | 4728/4732/4756: guruhga a'zo qo'shildi.
- Developers -[GenericWrite]-> svc_web | 5136: servicePrincipalName, member yoki msDS-* atributi o'zgarishi.
- svc_web -[AllowedToDelegate]-> FS01$ | 4769 da TransmittedServices to'ldirilgan; msDS-AllowedToDelegateTo o'zgarishi (5136).
- FS01$ -[HasSession]-> adm_karimov | Imtiyozli akkauntning quyi tier kompyuteridagi 4624 hodisalari.
- adm_karimov -[MemberOf]-> Domain Admins | 4728/4732/4756: guruhga a'zo qo'shildi.
```

Endi tuzatish rejasi. `remediationPlan` berilgan boshlanish nuqtasi uchun yo'llar qolmaguncha qirralarni taklif qiladi; `fix` esa modelda himoyachi o'zgarishini qiladi. Reja faqat o'sha boshlanish nuqtasiga qarashini tekshiramiz.

```pt run
const lab = pt.lab();
const plan = lab.ad.remediationPlan("m.ergasheva", "tier0");
for (const e of plan) console.log(lab.ad.fix(e));
for (const u of ["m.ergasheva", "a.karimov", "s.tursunov"])
  console.log(u.padEnd(12), lab.ad.graph().shortestPath(u, "tier0") ? "yo'l qoldi" : "yo'l yo'q");
```

```text
tuzatildi: IT Helpdesk -[ForceChangePassword]-> svc_backup
tuzatildi: IT Helpdesk -[GenericAll]-> Server Admins
m.ergasheva  yo'l yo'q
a.karimov    yo'l yo'q
s.tursunov   yo'l qoldi
```

Ikki qirra kesildi va `m.ergasheva` hamda `a.karimov` uchun yo'l yo'qoldi. `s.tursunov` esa hamon yetadi: uning yo'li boshqa huquqlardan o'tadi. Retest faqat bitta manbadan o'tkazilganda "tuzatildi" degan noto'g'ri xulosa chiqar edi. To'g'ri reja hamma imtiyozsiz boshlanish nuqtalari (yoki hech bo'lmaganda har guruhning vakili) uchun tekshiriladi.

Grafni yig'ish himoyachi tomonda nima qoldiradi? Modelda yig'ish LDAP so'rovi sifatida yoziladi.

```pt run
const lab = pt.lab();
lab.ad.graph();
for (const e of lab.eng.events({ source: "dc" })) console.log(e.time, e.kind, e.data.filter, "natija:", e.data.resultCount);
```

```text
2026-03-02 09:03 ldap-query (objectClass=*) natija: 36
```

55-darsda aytilganidek, bunday so'rov Security logda odatda alohida hodisa bermaydi. Real yig'ish vositalari yana a'zo kompyuterlarga sessiya va lokal administrator ma'lumoti uchun ulanadi: bu tomondan server va ish stollarida kutilmagan manbadan ko'p `4624` (logon type 3) ko'rinishi mumkin. SOC aynan shu ikki belgini birga qaraydi.

### Mashq: umumiy bo'g'inlar

Bir nechta yo'ldan qaysi qirralar eng ko'p takrorlanishini hisoblang. Bu tuzatish ustuvorligining birinchi taxmini.

```pt run
type E = { from: string; rel: string; to: string };

function choke(paths: E[][]): string[] {
  // TODO: hozir qirralarni sanamaydi va MemberOf ni ham qaytaradi
  return paths.flat().map((e) => `${e.from} -${e.rel}-> ${e.to} x 1`);
}

console.log(choke([[{ from: "a", rel: "AdminTo", to: "pc" }]]));
```

```pt test
const e = (from: string, rel: string, to: string) => ({ from, rel, to });
const p1 = [e("u", "MemberOf", "g"), e("g", "AdminTo", "pc"), e("pc", "HasSession", "adm")];
const p2 = [e("u2", "MemberOf", "g"), e("g", "AdminTo", "pc"), e("pc", "HasSession", "svc")];
check("umumiy qirra birinchi", () => choke([p1, p2])[0] === "g -AdminTo-> pc x 2");
check("MemberOf chiqmaydi", () => !choke([p1, p2]).some((s) => s.includes("MemberOf")));
check("teng sonlar alifbo tartibida", () => choke([p1, p2]).slice(1).join() === "pc -HasSession-> adm x 1,pc -HasSession-> svc x 1");
check("bir yo'lda takror bir marta", () => choke([[e("a", "AdminTo", "b"), e("a", "AdminTo", "b")]]).join() === "a -AdminTo-> b x 1");
check("lab yo'llarida 3 marta uchraydigan qirra bor", () => choke(pt.lab().ad.graph().paths("m.ergasheva", "tier0")).filter((s) => s.endsWith("x 3")).length === 2);
```

### Tuzatishdan oldin va keyin o'lchash

Tuzatish samarasini ko'rsatish uchun bir xil usulda o'lchang: imtiyozsiz foydalanuvchilarning necha foizidan Tier 0 ga yo'l bor, eng qisqa yo'l uzunligi, choke point'lar soni. Laboratoriyada oddiy sanash shunday ko'rinadi: `m.ergasheva`, `a.karimov` va `s.tursunov` dan oldin uchtasida ham yo'l bor edi, rejadan keyin bittasida qoldi. "Uchdan ikkitasi yopildi" degan gap "tuzatildi" degandan ancha rost va mijozga keyingi qadamni ko'rsatadi. Uzunlikning o'zgarishi ham ma'lumot: yo'l yopilmay uzaygan bo'lsa, xavf kamaygan, lekin yo'qolmagan.

O'lchovni o'zgartirishlar bilan birga yozing: qaysi ACE olib tashlandi, kim tasdiqladi, qaytarish uchun eski qiymat nima edi. AD o'zgarishi ko'pincha kutilmagan joyda ta'sir qiladi (masalan helpdesk skripti ishlamay qoladi), shuning uchun har qadamdan keyin biznes egasi tasdig'i olinadi.

### Natijani o'qishdagi xatolar

Uch xato ko'p uchraydi. **Yo'nalishni teskari o'qish**: `HasSession` qirrasi foydalanuvchi kompyuterni boshqaradi degani emas, aksincha kompyuterni boshqargan foydalanuvchiga xavf soladi. **Guruh nomiga ishonish**: "Helpdesk" degan guruh zararsiz eshitiladi, lekin ahamiyati uning chiquvchi qirralarida. **Bir marta yopilgan deb hisoblash**: yangi xodim, yangi dastur yoki shoshilinch huquq bir hafta ichida yo'lni qayta ochishi mumkin. Shuning uchun graf tekshiruvi o'zgarishlarni boshqarish jarayoniga ulanadi: imtiyozli guruhga yoki Tier 0 obyektiga tegadigan har zayavka oldidan va keyin yo'llar solishtiriladi.

## Qachon qo'llamaslik kerak

**Ruxsatsiz yig'ish yo'q.** Graf yig'ish katalogni, kompyuter sessiyalarini va lokal guruhlarni so'raydi; scope'da faqat web bo'lsa, bu chegaradan tashqari.

**Graf hisobot emas.** Yuzlab qirrali rasm mijozga hech narsa aytmaydi. Bir-uchta eng ahamiyatli yo'lni, har qirraning izohini, choke point va tuzatish ro'yxatini bering.

**Production'da xaritani sinab ko'rmang.** Yo'l mavjudligini isbotlash uchun har qadamni bajarish shart emas va xavfli: konfiguratsiya dalili yetarli, qolgani nazoratli purple team mashqida.

**Natijaga abadiy ishonmang.** Graf yig'ilgan paytdagi holat; o'zgarishlardan keyin qayta o'lchang.

## Himoyachi nuqtai nazaridan

Graf himoyachi uchun eng kuchli ustuvorlik vositasi. Tartib: Tier 0 ga eng qisqa yo'llarni toping; choke point'larni tuzatish narxi bo'yicha saralang; o'zgarishlarni bitta-bitta, orqaga qaytish rejasi bilan kiriting; qayta yig'ib solishtiring; so'ng buni davriy jarayonga aylantiring. Yangi yo'l paydo bo'lishini ko'rsatadigan hodisalar: imtiyozli guruhlarga a'zo qo'shish (`4728`, `4732`, `4756`), Tier 0 obyektlarida `5136`, imtiyozli akkauntlarning quyi tier kompyuteridagi `4624`. Hisobotga har yo'l uchun dalil sanasi, tuzatish egasi va retest mezoni yoziladi.

## Xulosa

- AD xavfi ko'pincha zanjirda: a'zolik, lokal admin, sessiya va ACL huquqlari graf hosil qiladi.
- Eng qisqa yo'l BFS bilan topiladi; qisqa degani oson degani emas.
- Choke point'ni kesish ko'p yo'lni yopadi, lekin narx va biznes ta'siri hisobga olinadi.
- Retest barcha ahamiyatli boshlanish nuqtalari uchun o'tkaziladi.
- Graf o'zi sezgir ma'lumot; yig'ish ruxsat va ehtiyot talab qiladi.
- Keyingi dars grafdagi alohida xavf manbai - service account va SPN.
