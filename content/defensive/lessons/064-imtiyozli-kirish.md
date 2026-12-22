---
n: 64
slug: imtiyozli-kirish
title: "Imtiyozli kirish monitoringi: admin akkauntlar, PAM va break-glass"
summary: "Imtiyozli akkaunt qayerda, qayerdan va qachon ishlatilishi kerakligi qoidaga aylantiriladi: boshqaruv tekisliklari, 4672, Protected Users, PAM va break-glass akkaunt. Tier buzilishi va kutilmagan manbadan admin kirishi laboratoriyada topiladi."
duration: 55
sources:
  - id: ms-privileged-access
    note: "Enterprise access model: control, management va data/workload tekisliklari, eski tier modeli bilan bog'liqligi"
  - id: ms-event-4672
    note: "4672: sezgir imtiyozlar berilgan yangi sessiya, imtiyozlar ro'yxati, tizim akkauntlarini istisno qilish tavsiyasi"
  - id: ms-protected-users
    note: "Protected Users guruhi: NTLM, RC4 va delegatsiya cheklovi, TGT 4 soat, servis va kompyuter akkauntlarini qo'shmaslik"
  - id: cis-controls
    note: "CIS Control 5 Account Management: admin va servis akkauntlari uchun credential boshqaruvi"
  - id: ms-entra-emergency
    note: "favqulodda kirish akkauntlari: har ishlatilishda alert va muntazam sinov"
quiz:
  - q: "Domen administratori akkaunti oddiy xodim ish stansiyasiga RDP bilan kirdi (`LogonType` 10). Nima uchun bu xavfli?"
    options:
      - "RDP eskirgan va ishonchsiz protokol, shuning uchun admin uni hech qaysi hostga ishlatmasligi kerak"
      - "Admin hisob ma'lumoti past ishonchli mashinada qoladi: u buzilgan bo'lsa, domen ham xavfda qoladi"
      - "Ish stansiyasi RDP sessiyasini audit qilmaydi, shuning uchun bu kirish hech qayerda qayd etilmaydi"
      - "Xavfi yo'q: akkaunt parol bilan tekshirilgan, demak admin istalgan hostga xavfsiz kira oladi"
    answer: 1
    explain: "Tier (yoki plane) ajratishining maqsadi yuqori imtiyozli hisob ma'lumotlarini past ishonchli tizimlarga olib bormaslik. RDP o'zi taqiqlanmagan; muammo akkauntning darajasi va hostning darajasi orasidagi farq."
  - q: "`4672` hodisasi `LOCAL SYSTEM` uchun har daqiqada keladi. Qoidani qanday yozish to'g'ri?"
    options:
      - "Har `4672` ga past darajali alert ochib, tahlilchi navbatda qo'lda saralashi"
      - "`4672` ni yig'ishni to'xtatib, imtiyozli kirishni faqat `4624` bo'yicha kuzatish"
      - "Faqat ish vaqtidan tashqarida kelgan `4672` yozuvlarini qoidaga kiritish"
      - "Tizim akkauntlarini chiqarib, qolganlarini admin ro'yxati va kutilgan host bilan solishtirish"
    answer: 3
    explain: "Microsoft hujjati ham LOCAL SYSTEM, NETWORK SERVICE, LOCAL SERVICE kabilardan tashqaridagi akkauntlarni kuzatishni tavsiya qiladi. Butunlay o'chirish yoki faqat tunga qarash kunduzgi suiiste'molni ko'rinmas qiladi."
  - q: "Break-glass akkaunt tunda domen kontrolleriga muvaffaqiyatsiz kirishga urindi. Tasdiqlangan oyna yo'q. Qaysi javob?"
    options:
      - "Kirish muvaffaqiyatsiz bo'lgani uchun parol himoyalagan deb, alertni yopish"
      - "Kunlik hisobotga kiritib, ertalabki smenada boshqa rad etilgan kirishlar bilan ko'rish"
      - "Darhol eskalatsiya: favqulodda akkauntga har qanday urinish tekshiriladi"
      - "Akkauntni darhol domendan o'chirib, urinish takrorlanishining oldini olish"
    answer: 2
    explain: "Favqulodda akkaunt kundalik ishda ishlatilmaydi, shuning uchun muvaffaqiyatsiz urinishning o'zi ham kimdir uni bilishini va sinab ko'rayotganini anglatishi mumkin. O'chirish favqulodda yo'lni yo'qotadi."
  - q: "Zaxira xizmati akkauntini Protected Users guruhiga qo'shish taklif qilindi. Nega bu noto'g'ri?"
    options:
      - "Bu guruh servis akkauntlari uchun mo'ljallanmagan: cheklovlari xizmatni to'xtatib qo'yishi mumkin"
      - "Guruh faqat interaktiv kiradigan akkauntlarda ishlaydi va servis logonlariga umuman ta'sir etmaydi"
      - "Guruh a'zosiga TGT berilmaydi, shuning uchun xizmat domenda autentifikatsiyadan o'ta olmaydi"
      - "Guruh a'zosining barcha imtiyozlarini olib tashlaydi, zaxira xizmati fayllarni o'qiy olmaydi"
    answer: 0
    explain: "Hujjat aniq ogohlantiradi: servis akkauntlarning paroli host'da doim mavjud, shuning uchun guruh ularga mahalliy himoya bermaydi, ustiga-ustak delegatsiya va RC4 cheklovlari xizmatni to'xtatishi mumkin."
  - q: "Kunlik ishida bir akkaunt bilan ham pochta o'qiydigan, ham server boshqaradigan admin uchun qoidalar tinimsiz alert beryapti. Eng yaxshi yechim?"
    options:
      - "Shu adminning ikkala vazifasini qamrab oladigan doimiy istisno qo'shib, shovqinni yo'qotish"
      - "Alohida admin akkaunt va boshqaruv ish joyi berib, kundalik akkauntni imtiyozsiz qoldirish"
      - "Qoidani o'chirib, shu admin faoliyatini oyiga bir marta qo'lda ko'rib chiqish"
      - "Alert chegarasini ko'tarib, faqat bir kunda o'ndan ortiq chetlanish bo'lganda xabar berish"
    answer: 1
    explain: "Muammo qoidada emas, jarayonda: bitta akkaunt ikki vazifada. Ajratilmaguncha alert yoki shovqin, yoki (istisnodan keyin) ko'r nuqta bo'ladi."
  - q: "`privileged` natijasida `break-glass` yozuvi tasdiq ticket'i bilan chiqdi. Nega u baribir qayd qilinadi?"
    options:
      - "Ticket raqami bor yozuv ham soxta deb hisoblanadi, shuning uchun uni alohida hodisa qilinadi"
      - "Qoida tasdiq oynasini o'qiy olmaydi, shuning uchun har bir ishlatilish bir xil baholanadi"
      - "Favqulodda akkauntning har bir ishlatilishi ticket bilan ham keyin solishtirib tekshiriladi"
      - "Tasdiq oynasi faqat muvaffaqiyatsiz urinishni qoplaydi, muvaffaqiyatli kirishni emas"
    answer: 2
    explain: "Tasdiq ruxsatni beradi, lekin nazoratni olib tashlamaydi: kim, qachon, nima qilgani favqulodda holat tugagach ko'rib chiqiladi va parol almashtiriladi."
task:
  title: "Imtiyozli kirishni baholash"
  lang: ts
  prompt: |
    `rate(e, rules)` funksiyasini yozing. `e` - `4624` yoki `4625` hodisasi (`t`, `host`, `user`, `src`, `data.EventID`, `data.LogonType`). `rules` - `{ tiers, breakGlass, approvals }`. Natija:

    - break-glass akkaunt: tasdiqlangan oynada bo'lsa `qayd`, bo'lmasa `kritik` (muvaffaqiyatsiz urinish ham);
    - imtiyozli akkaunt (`tiers`da bor), muvaffaqiyatli kirish, host tieri akkaunt tieridan katta va `LogonType` 2 yoki 10: `kritik`;
    - imtiyozli akkaunt, muvaffaqiyatli kirish, manba aktivining tieri akkaunt tieridan katta: `tekshir`;
    - qolganlari `ok`.

    Host tieri uchun `soc.identity.hostTier(host)`, manba IP'dan host nomi uchun `soc.asset(ip)?.name`.
  starter: |
    type E = { t: number; host: string; user: string; src?: string; data: { EventID: number; LogonType: number } };
    type R = { tiers: Record<string, number>; breakGlass: string[]; approvals: { user: string; from: number; to: number }[] };

    function rate(e: E, rules: R): "kritik" | "tekshir" | "qayd" | "ok" {
      // TODO
      return e.data.LogonType === 10 ? "tekshir" : "ok";
    }

    const rules: R = { tiers: { adm_karimov: 0 }, breakGlass: ["bg_admin"], approvals: [] };
    console.log(rate({ t: 0, host: "ws-101", user: "adm_karimov", src: "10.20.10.103", data: { EventID: 4624, LogonType: 10 } }, rules));
  solution: |
    type E = { t: number; host: string; user: string; src?: string; data: { EventID: number; LogonType: number } };
    type R = { tiers: Record<string, number>; breakGlass: string[]; approvals: { user: string; from: number; to: number }[] };

    function rate(e: E, rules: R): "kritik" | "tekshir" | "qayd" | "ok" {
      if (rules.breakGlass.includes(e.user)) {
        const ok = rules.approvals.some((a) => a.user === e.user && e.t >= a.from && e.t <= a.to);
        return ok ? "qayd" : "kritik";
      }
      const tier = rules.tiers[e.user];
      if (tier === undefined || e.data.EventID !== 4624) return "ok";
      if (soc.identity.hostTier(e.host) > tier && [2, 10].includes(e.data.LogonType)) return "kritik";
      const from = e.src ? soc.asset(e.src)?.name : undefined;
      if (from && soc.identity.hostTier(from) > tier) return "tekshir";
      return "ok";
    }

    const rules: R = { tiers: { adm_karimov: 0 }, breakGlass: ["bg_admin"], approvals: [] };
    console.log(rate({ t: 0, host: "ws-101", user: "adm_karimov", src: "10.20.10.103", data: { EventID: 4624, LogonType: 10 } }, rules));
  solutionNotes: |
    - Break-glass birinchi tekshiriladi: unga tier mantiqi emas, tasdiq mantiqi qo'llanadi.
    - `LogonType` 2 va 10 da hisob ma'lumoti hostda qoladi; 3 (tarmoq) alohida ko'riladi, shuning uchun u manba qoidasiga tushadi.
    - Noma'lum IP (`soc.asset` topmasa) bu funksiyada jim o'tadi; real qoidada noma'lum manba alohida signal bo'lishi kerak.
  checklist:
    - "Imtiyozli akkauntlar ro'yxati va darajasi yozilgan"
    - "Admin akkaunt kundalik akkauntdan ajratilgan"
    - "Break-glass har urinishi alert beradi"
    - "Tasdiq ticket'i bilan solishtirish qoidaga kiritilgan"
    - "Noma'lum manbadan admin kirishi alohida ko'riladi"
---

## Muammo

Smena boshida tahlilchi ko'radi: `a.karimov` (IT administrator) soat 01:00 da o'z ish stansiyasidan to'rtta ish stansiyasi va fayl serveriga tarmoq orqali kirgan. Adminlar tunda ham ishlaydi. Bu rejali ishmi yoki akkaunt boshqaning qo'lidami?

Savolga javob berish uchun oldindan yozilgan qoida kerak: bu akkaunt qayerda ishlatilishi mumkin, qayerdan va kim tasdiqlaganda. Qoidasiz har bir admin kirishi yo shubhali, yo hech narsa. Imtiyozli kirish monitoringi aynan shu kutilgan xatti-harakatni yozish va undan chetga chiqishni ko'rish.

## Asosiy g'oya

**Imtiyozli akkaunt** - oddiy foydalanuvchidan ko'proq huquqqa ega har qanday akkaunt: domen admini, server local admini, ma'lumotlar bazasi egasi, cloud administratori, imtiyozli servis akkaunti. CIS Controls ning 5-nazorati (Account Management) admin va servis akkauntlari hisob ma'lumotlarini boshqarishni alohida talab qiladi.

Asosiy tamoyil: yuqori imtiyozli hisob ma'lumoti past ishonchli tizimda paydo bo'lmasin. Microsoft'ning eski modeli buni tier'lar bilan ifodalagan (Tier 0 - domen va identifikatsiya, Tier 1 - serverlar, Tier 2 - ish stansiyalari). Hozirgi **Enterprise access model** buni tekisliklarga aylantiradi: control plane (identifikatsiya va kirish nazorati, sobiq Tier 0 kengaytmasi), management plane (boshqaruv), data/workload plane (ilova va ma'lumot). Laboratoriya soddalashtirilgan uch darajadan foydalanadi: DC - 0, serverlar - 1, ish stansiyalari - 2.

### Kuzatish nimani so'raydi

Har imtiyozli kirish uchun to'rt savol:

| Savol | Qanday tekshiriladi |
|---|---|
| Kim | akkaunt ro'yxatda bormi, qaysi darajada |
| Qayerga | host darajasi akkaunt darajasiga mosmi |
| Qayerdan | manba boshqaruv ish joyimi yoki oddiy kompyuter |
| Nima uchun | tasdiq (change ticket, ruxsat oynasi) bormi |

### Kutilgan naqshni yozishdan boshlang

Ko'p jamoa qoidadan boshlaydi va darhol shovqinga uchraydi. To'g'ri tartib teskari. Avval bir-ikki hafta davomida imtiyozli kirishlarni faqat yig'ing va jadvalga tushiring: qaysi akkaunt, qaysi manbadan, qaysi hostga, qaysi `LogonType` bilan, qaysi soatlarda. Keyin har satrni egasi bilan ko'rib chiqing. Ba'zilari kutilgan va ro'yxatga kiradi, ba'zilari esa eskirgan odat bo'lib chiqadi (masalan administrator har kuni domen kontrolleriga o'z noutbukidan kiradi). Ikkinchi toifa ro'yxatga qo'shilmaydi, balki o'zgartiriladi. Ro'yxatga qo'shib yuborilsa, yomon odat "ruxsat etilgan" bo'lib qoladi va qoida uni hech qachon ko'rsatmaydi.

Naqsh yozilgach, unga egalik kerak: akkaunt egasi o'zgarsa, server ko'chsa yoki yangi boshqaruv ish joyi paydo bo'lsa, ro'yxat ham yangilanadi. Yangilanmagan ro'yxat ikki tomonga zarar qiladi: eski istisno ko'r nuqta ochib turadi, yangi qonuniy manba esa har kuni alert beradi. Har chorakdagi ko'rib chiqishda har istisnoning sababi, egasi va tugash sanasi tekshiriladi.

Sababi va muddati yo'q istisno o'chiriladi.

## Chuqurroq: 4672, Protected Users, PAM va break-glass

### 4672 - imtiyozli sessiya belgisi

`EventID 4672` yangi logon sessiyasiga sezgir imtiyozlardan biri berilganda yoziladi: masalan `SeDebugPrivilege`, `SeBackupPrivilege`, `SeSecurityPrivilege`, `SeImpersonatePrivilege`. U `4624` bilan `Logon ID` orqali bog'lanadi: `4624` qayerdan va qanday, `4672` qanday imtiyoz bilan. `LOCAL SYSTEM`, `NETWORK SERVICE`, `LOCAL SERVICE` uchun bu hodisa doimiy, shuning uchun qoida tizim akkauntlarini chiqaradi va qolganlarini ro'yxat bilan solishtiradi.

### Protected Users

Bu domen guruhi a'zolariga qattiqroq himoya beradi: NTLM bilan autentifikatsiya qilolmaydi, Kerberos pre-authentication'da DES va RC4 ishlatmaydi, delegatsiya qilinmaydi va TGT 4 soatdan uzun yangilanmaydi. Shuning uchun yuqori imtiyozli odam akkauntlari unga kiritiladi. Ogohlantirishlar: servis va kompyuter akkauntlari qo'shilmaydi; hamma admin bir yo'la qo'shilsa, sinovsiz qulflanib qolish mumkin. Guruhga a'zo akkauntning NTLM bilan kirishga urinishi o'zi ko'rsatkich: kimdir eski yo'lni ishlatyapti.

### PAM

**PAM** (Privileged Access Management) - imtiyozli kirishni vaqtinchalik va nazorat ostida berish amaliyoti va vositasi: parollar omborda turadi va almashtirib turiladi, huquq kerak paytida va muddat bilan beriladi (just-in-time), sessiya yozib olinishi mumkin. SOC uchun PAM yangi ma'lumot manbasi: kim qaysi huquqni so'radi, kim tasdiqladi, qancha muddatga. PAM'dan tashqarida amalga oshgan imtiyozli kirish o'zi signal.

### Break-glass

**Break-glass** akkaunt - identifikatsiya tizimi yoki MFA ishlamay qolganda oxirgi favqulodda yo'l. Unga kundalik ish bog'lanmaydi, hisob ma'lumoti alohida va ikki kishi nazoratida saqlanadi, muntazam sinov qilinadi. Eng muhimi: **har bir urinish**, muvaffaqiyatsiz ham, alert beradi. Uni boshqa qoidalardan istisno qilib yuborish keng tarqalgan xato.

### Servis akkauntlar va boshqa imtiyozli identifikatorlar

Odamlardan tashqari imtiyoz servis akkauntlarda to'planadi: zaxira nusxa, monitoring, CI/CD deploy, ma'lumotlar bazasi xizmati. Ular parolni kam almashtiradi va ko'pincha keragidan ko'p huquqqa ega. Ularni kuzatish aslida odamlarnikidan osonroq, chunki xatti-harakati bir xil bo'lishi kerak: ma'lum hostdan, ma'lum vaqt jadvalida, ma'lum xizmatga. Har servis akkaunt uchun quyidagi kartani yozing:

| Maydon | Misol |
|---|---|
| Egasi (odam yoki jamoa) | IT infratuzilma |
| Ruxsat etilgan manba | zaxira serveri |
| Ruxsat etilgan nishon | fayl serveri, ma'lumotlar bazasi |
| Logon turi | servis va tarmoq; interaktiv (`2`, `10`) taqiqlangan |
| Jadval | tungi zaxira oynasi |

Interaktiv logon taqiqlangan servis akkaunt `LogonType` `10` bilan paydo bo'lsa, bu aniq signal: xizmat ekranga kirmaydi. Bunday qoida kam yolg'on beradi, chunki kutilgan naqsh tor.

Cloud'da ham shu mantiq: root yoki administrator rolining ishlatilishi, yangi access key, MFA'siz imtiyozli sessiya. Ular CloudTrail va IdP loglarida ko'rinadi (69-dars). Imtiyozli kirishni faqat domen bilan cheklash cloud administratorini nazoratsiz qoldiradi.

### Alert ichiga nima qo'shiladi

Tahlilchi alertni ochganda qaror uchun kerakli kontekst tayyor turishi kerak: akkaunt egasi va darajasi, host darajasi, manba aktivi, tasdiq ticket'i (bor yoki yo'q), shu sessiyadagi `4672` imtiyozlari, oxirgi 24 soatdagi boshqa kirishlar. Bu boyitish (25-dars) bir necha daqiqalik qidiruvni yo'q qiladi va, muhimi, "tasdiq yo'q" degan javobni darhol ko'rsatadi.

Tasdiqni tekshirishda bitta qoida: tasdiq buzilgan bo'lishi mumkin bo'lgan kanaldan olinmaydi. Akkaunt egasining pochtasiga "bu siz edingizmi" deb yozish, pochta ham buzilgan bo'lsa, javobni hujumchidan olish degani. Telefon, shaxsan yoki alohida messenjer ishlatiladi.

```mermaid
flowchart TD
  A["Imtiyozli akkauntdan kirish"] --> B{"Break-glass?"}
  B -->|ha| C{"Tasdiq oynasi?"}
  C -->|yo'q| D["Kritik alert"]
  C -->|ha| E["Qayd va keyingi ko'rib chiqish"]
  B -->|yo'q| F{"Host darajasi mosmi?"}
  F -->|yo'q| D
  F -->|ha| G{"Manba boshqaruv joyimi?"}
  G -->|yo'q| H["Tekshirish"]
  G -->|ha| I["Kutilgan"]
```

## Misol: tungi admin kirishlari

> **Ta'lim maqsadida.** Buzilgan admin akkaunt bilan yon tomonga harakat bu yerda sintetik Windows logi sifatida berilgan; ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Admin faoliyatini faqat vakolat doirasida kuzating. Batafsil: 2-dars.

`soc.identity.privileged` ro'yxat bo'yicha ikki narsani belgilaydi: akkaunt o'zidan past darajadagi hostga interaktiv kirishi (`tier`) va past darajadagi ish joyidan ulanish (`source`).

```soc run
const day = soc.day({ scenarios: ["lateral-ransomware"] });
const found = soc.identity.privileged(day.events, { accounts: { "a.karimov": 1 } });
const by: Record<string, string[]> = {};
for (const f of found) (by[`${f.kind}: ${f.detail}`] ??= []).push(`${f.host} ${soc.time.local(f.t).slice(11, 16)}`);
for (const [k, v] of Object.entries(by)) console.log(k, "->", v.join(", "));
const quiet = soc.identity.privileged(soc.day().events, { accounts: { "a.karimov": 1 } });
console.log("oddiy kunda topilma:", quiet.length);
```

```text
source: ws-103 (2-qatlam) dan -> ws-101 01:00, ws-102 01:01, ws-110 01:03, ws-115 01:04, fs01 01:06, fs01 10:03, fs01 12:22, fs01 14:10
tier: 1-qatlam akkaunti 2-qatlam hostida -> ws-103 08:45
oddiy kunda topilma: 4
```

Tungi besh kirish (01:00-01:06) haqiqiy hujum izi: bir necha daqiqada to'rt ish stansiyasi va fayl serveri. Ammo qoida kunduzgi oddiy ishni ham belgiladi: admin o'z kompyuteridan `fs01` ga kirgan va ertalab o'z stansiyasiga kirgan. Shuning uchun oddiy kunda ham 4 ta topilma bor. Muammo qoidada emas: bitta akkaunt ham kundalik ish, ham boshqaruv uchun ishlatilyapti. Alohida admin akkaunt va boshqaruv ish joyi ajratilgach, bu 4 ta topilma yo'qoladi va tungi izlar yolg'iz qoladi.

Endi favqulodda akkaunt va tasdiq oynasi.

```soc run
const at = (hm: string) => soc.time.parse(`2026-03-03T${hm}:00Z`);
const log = soc.dataset([
  { d: soc.make.logon(at("04:05"), "dc01", "adm_karimov", 10, true, "10.20.1.30") },
  { d: soc.make.logon(at("06:30"), "ws-101", "adm_karimov", 10, true, "10.20.10.103") },
  { d: soc.make.logon(at("08:15"), "dc01", "bg_admin", 3, false, "10.20.10.110") },
  { d: soc.make.logon(at("11:00"), "dc01", "bg_admin", 10, true, "10.20.1.30") },
  { d: soc.make.logon(at("22:40"), "dc01", "bg_admin", 10, true, "10.20.10.110") },
]);
const rules = { accounts: { adm_karimov: 0, bg_admin: 0 }, breakGlass: ["bg_admin"], approvals: [{ user: "bg_admin", from: at("10:30"), to: at("12:00"), ticket: "CHG-104" }] };
for (const f of soc.identity.privileged(log.events, rules)) console.log(`${soc.time.local(f.t).slice(5, 16)} ${f.kind.padEnd(11)} ${f.user} ${f.host}: ${f.detail}${f.kind === "break-glass" ? ` [tasdiq: ${f.approved ?? "YO'Q"}]` : ""}`);
```

```text
03-03 09:05 source      adm_karimov dc01: vpn (1-qatlam) dan
03-03 11:30 tier        adm_karimov ws-101: 0-qatlam akkaunti 2-qatlam hostida
03-03 11:30 source      adm_karimov ws-101: ws-103 (2-qatlam) dan
03-03 13:15 break-glass bg_admin dc01: favqulodda akkauntga muvaffaqiyatsiz urinish [tasdiq: YO'Q]
03-03 16:00 break-glass bg_admin dc01: favqulodda akkaunt bilan kirildi [tasdiq: CHG-104]
03-03 16:00 source      bg_admin dc01: vpn (1-qatlam) dan
03-04 03:40 break-glass bg_admin dc01: favqulodda akkaunt bilan kirildi [tasdiq: YO'Q]
03-04 03:40 source      bg_admin dc01: ws-110 (2-qatlam) dan
```

Oxirgi ikki qator eng og'iri: favqulodda akkaunt tunda, tasdiqsiz, moliya xodimi stansiyasidan domen kontrolleriga kirgan. 16:00 dagi kirishda ticket bor, lekin u ham qayd qilinadi. VPN'dan admin kirishi modelda `source` sifatida chiqdi: real tashkilotda VPN'dan admin ishlash siyosati bo'lsa, manba sifatida maxsus boshqaruv ish joyi talab qilinadi.

### Mashq: baholash funksiyasi

Har bir kirishni to'rt darajadan biriga ajrating.

```soc run
type E = { t: number; host: string; user: string; src?: string; data: { EventID: number; LogonType: number } };
type R = { tiers: Record<string, number>; breakGlass: string[]; approvals: { user: string; from: number; to: number }[] };

function rate(e: E, rules: R): "kritik" | "tekshir" | "qayd" | "ok" {
  // TODO
  return e.data.LogonType === 10 ? "tekshir" : "ok";
}

const rules: R = { tiers: { adm_karimov: 0 }, breakGlass: ["bg_admin"], approvals: [] };
console.log(rate({ t: 0, host: "ws-101", user: "adm_karimov", src: "10.20.10.103", data: { EventID: 4624, LogonType: 10 } }, rules));
```

```soc test
const R2 = { tiers: { adm_karimov: 0, "a.karimov": 1 }, breakGlass: ["bg_admin"], approvals: [{ user: "bg_admin", from: 100, to: 200 }] };
const ev = (user: string, host: string, src: string, LogonType: number, EventID = 4624, t = 0) => ({ t, host, user, src, data: { EventID, LogonType } });
check("0-darajali akkaunt ish stansiyasida interaktiv", () => rate(ev("adm_karimov", "ws-101", "10.20.10.103", 10), R2) === "kritik");
check("tarmoq kirishi ish stansiyasidan tekshiriladi", () => rate(ev("adm_karimov", "dc01", "10.20.10.103", 3), R2) === "tekshir");
check("server darajasidagi manbadan serverga kirish normal", () => rate(ev("a.karimov", "app01", "10.20.20.40", 10), R2) === "ok");
check("break-glass tasdiqlangan oynada", () => rate(ev("bg_admin", "dc01", "10.20.1.30", 10, 4624, 150), R2) === "qayd");
check("break-glass muvaffaqiyatsiz va tasdiqsiz", () => rate(ev("bg_admin", "dc01", "10.20.10.110", 3, 4625, 500), R2) === "kritik");
check("imtiyozsiz akkaunt jim", () => rate(ev("b.aliyev", "ws-102", "10.20.10.102", 2), R2) === "ok");
```

## Qachon qo'llamaslik kerak

**Har admin kirishiga alert.** Adminlar ishlaydi, va ularni alertga ko'mish SOC'ni ham, ularni ham charchatadi. Kutilgan naqshni yozing, alertni chetga chiqishga bering.

**"Admin" degan belgini istisnoga aylantirish.** "IT xodimlari har joyga kiradi" deb qoida o'chirilsa, buzilgan admin akkaunt eng katta ko'r nuqta bo'ladi.

**Darhol bloklash.** Ishlab chiqarish to'xtagan paytda admin akkauntni bloklash o'zingizga zarar yetkazishi mumkin. Shubha bo'lsa avval egasi bilan boshqa kanalda tasdiqlang va containment narxini hisoblang (86-dars).

**Vositaga tayanish.** PAM bor, degan gap nazorat ishlayapti degani emas: PAM'dan tashqaridagi kirish yo'llari (mahalliy admin, eski servis parol) alohida inventarlanadi.

**Yozuvni cheksiz saqlash.** Sessiya yozib olish xodimning ko'p narsasini ko'rsatadi; maqsad, kirish huquqi va saqlash muddati belgilansin (2-dars).

## Amalda nima qilish kerak

1. Imtiyozli akkauntlar va servis akkauntlar ro'yxati: egasi, darajasi, qayerda ishlatilishi mumkin. Har chorakda qayta ko'rib chiqing.
2. Admin akkauntni kundalik akkauntdan ajrating; boshqaruv ish joyini belgilang.
3. Yig'ing: DC va serverlarda `4624`, `4625`, `4672`, `4728`, `4732`, `4756`, PAM jurnali.
4. Qoidalar: daraja buzilishi, boshqaruv joyidan tashqari manba, break-glass har urinishi, tasdiqsiz tungi kirish, PAM'siz imtiyozli sessiya.
5. Break-glass sinovini jadvalga qo'ying va sinov paytida alert haqiqatan kelganini tekshiring.
6. Alert kelsa: egasi bilan boshqa kanal orqali tasdiqlang (buzilgan pochta orqali emas), tasdiq bo'lmasa sessiyalarni uzing va parolni almashtiring.

O'lchov: imtiyozli akkauntlar soni, alohida admin akkauntiga ega adminlar ulushi, PAM orqali o'tgan imtiyozli kirishlar ulushi, break-glass oxirgi sinov sanasi.

## Xulosa

- Imtiyozli monitoring "kim kirdi" emas, "shu akkaunt shu joyga shu joydan kirishi kutilganmi" savoli.
- Yuqori darajali hisob ma'lumoti past ishonchli mashinaga tushmasin; tier buzilishi asosiy signal.
- `4672` imtiyozli sessiyani ko'rsatadi, `4624` esa qayerdan va qanday; tizim akkauntlari chiqariladi.
- Break-glass'ning har urinishi alert, tasdiqlangan ishlatilishi ham keyin ko'riladi.
- Kundalik va boshqaruv akkauntlari aralash bo'lsa, qoida shovqin beradi: avval jarayonni tuzating. Keyingi dars MFA va sessiya o'g'irlashni ko'radi.
