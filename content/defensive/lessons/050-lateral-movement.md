---
n: 50
slug: lateral-movement
title: "Lateral movement'ni tarmoq va loglardan ko'rish"
summary: "Bir hostdan boshqasiga o'tish izlari: yangi ichki juftliklar, admin portlari, logon turlari, explicit credentials va vaqt tartibli graf. Laboratoriyada bitta ish stansiyasidan tarqalishni baseline bilan topamiz, yomon baseline qanday yolg'on alert berishini ko'ramiz va logonlarni flow bilan bog'laymiz."
duration: 60
sources:
  - id: attack-ta0008
    note: "TA0008 Lateral Movement: masofadagi tizimlarga kirish va ularni boshqarish texnikalari"
  - id: attack-t1021
    note: "T1021 Remote Services va sub-technique'lari: RDP, SMB admin shares, SSH, WinRM"
  - id: ms-event-4624
    note: "4624: kirilgan kompyuterda yoziladi, logon turlari 3, 9, 10, AuthenticationPackageName va IpAddress"
  - id: ms-event-4648
    note: "4648: jarayon boshqa akkaunt ma'lumotlarini ochiq ko'rsatib kirishga urinadi"
quiz:
  - q: "`ws-103` to'rt stansiyaga 445-portda birinchi marta ulandi, hammasi 5 daqiqada. Baseline'da bu juftliklar yo'q. To'g'ri talqin?"
    options:
      - "Aniq ransomware: bunday tezlikda tarqalish faqat zararli dasturga xos"
      - "Zararsiz: administrator stansiyasi uchun bu odatiy holat"
      - "Kuchli shubha: rol, o'zgarish oynasi, akkaunt, nishon tekshiriladi"
      - "Shunchaki skan: 445-portdagi flow kirish urinishi bo'lmaganini isbotlaydi"
    answer: 2
    explain: "Administrator stansiyasi qonuniy ravishda ham ko'p hostga ulanadi, lekin yangilik va tezlik tekshiruvni talab qiladi. Rol o'zi oqlamaydi: aynan admin akkauntlari nishon bo'ladi."
  - q: "`4624` hodisasi qaysi kompyuterda yoziladi?"
    options:
      - "Har doim domain controller'da: hisobni faqat u tekshiradi"
      - "Manba kompyuterda, chunki parol o'sha yerda kiritiladi"
      - "Manba va nishonda bir xil: manba logining o'zi yetarli"
      - "Kirilgan, ya'ni sessiya ochilgan kompyuterning o'z logida"
    answer: 3
    explain: "Microsoft hujjati: hodisa sessiya ochilgan mashinada yaratiladi. Shuning uchun lateral movement'ni ko'rish uchun server va stansiyalarning Security logi ham yig'ilishi kerak."
  - q: "`LogonType` 3 va 10 orasidagi farq qaysi?"
    options:
      - "3 tarmoq orqali kirish, 10 Remote Desktop kabi interaktiv sessiya"
      - "3 konsoldagi interaktiv kirish, 10 xizmat akkauntining ishga tushishi"
      - "3 NTLM orqali kirish, 10 esa faqat Kerberos chiptasi bilan kirish"
      - "3 boshqa akkaunt bilan tarmoqqa chiqish, 10 ulashilgan papkaga kirish"
    answer: 0
    explain: "Tur kirish usulini ko'rsatadi. Shu sababli bir xil akkaunt uchun 3 odatiy, 10 esa kutilmagan bo'lishi mumkin."
  - q: "Baseline sifatida yakshanba kuni logi olindi va seshanba kuni 25 ta yangi ichki juftlik chiqdi. Sababi nima?"
    options:
      - "Seshanba kuni tarqalish bo'lgan: yangi juftliklar buni isbotlaydi"
      - "Baseline vakil emas: dam olish kunida faqat bir qism ish ketadi"
      - "Port ro'yxati tor: port qo'shilsa, yangi juftliklar kamayadi"
      - "Flow ikki marta yozilgan: har takror yangi juftlik sanaladi"
    answer: 1
    explain: "Yangilik faqat solishtiriladigan davrga nisbatan. Davr ish haftasini, rollarni va davriy ishlarni qamramasa, qoida shovqin beradi."
  - q: "Graf bo'yicha `A -> B` 10:00 da, `B -> C` 09:00 da. `A` dan `C` ga yo'l bormi (vaqtni hisobga olib)?"
    options:
      - "Ha: ikki qirra B da ulanadi, demak A dan C ga to'liq yo'l bor"
      - "Ha: B -> C oldinroq bo'lgani A ning tayyorgarligini ko'rsatadi"
      - "Yo'q: B dan C ga o'tish A dan B ga kirishdan oldin bo'lib bo'lgan"
      - "Graf hal qilmaydi: yo'lni vaqtdan qat'i nazar DNS logi tasdiqlaydi"
    answer: 2
    explain: "Vaqtsiz graf sabab-oqibat tartibini buzadi. Lekin soatlar og'ishi bo'lsa, tartibni ehtiyotkorlik bilan o'qish kerak (10-dars)."
  - q: "`4648` hodisasini ko'rgan tahlilchi nimani bilishi kerak?"
    options:
      - "U parol o'g'irlanganining ishonchli belgisi: yakka alert yetarli"
      - "U faqat nishonda, xato kirishda 4625 o'rniga yoziladi"
      - "U faqat DC'da Kerberos chiptasi berilganini bildiradi"
      - "U rejadagi vazifa va RUNAS kabi qonuniy ishlarda ham uchraydi"
    answer: 3
    explain: "Microsoft uni muntazam hodisa sifatida tasvirlaydi. Qiymat kontekstda: qaysi jarayon, qaysi akkaunt, qaysi server."
task:
  title: "Yangi nishonlarga tez tarqalishni topish"
  prompt: |
    `tarqalish(logons, known, o)` funksiyasini yozing. `logons` qatorlari `{ t, src, dst, type }` (`type` - LogonType), `known` esa oldingi davrda ko'rilgan `"src dst"` satrlari. `o` = `{ min, window }`.

    Faqat tarmoq (`3`) va masofaviy interaktiv (`10`) kirishlar va `known` da yo'q juftliklar hisoblanadi. Biror manbadan `window` soniyalik oraliqda kamida `min` ta **turli** yangi nishonga kirish bo'lsa, shu manba natijaga kiradi. Natija alifbo tartibida.

    Starter har qanday yangi juftlikni sanaydi.
  lang: ts
  starter: |
    type Logon = { t: number; src: string; dst: string; type: number };

    function tarqalish(logons: Logon[], known: string[], o: { min: number; window: number }): string[] {
      // TODO: logon turi, vaqt oynasi va turli nishonlar sonini hisobga oling
      const old = new Set(known);
      return [...new Set(logons.filter((l) => !old.has(`${l.src} ${l.dst}`)).map((l) => l.src))].sort();
    }

    console.log(tarqalish([{ t: 0, src: "ws-103", dst: "ws-101", type: 3 }], [], { min: 3, window: 600 }));
  solution: |
    type Logon = { t: number; src: string; dst: string; type: number };

    function tarqalish(logons: Logon[], known: string[], o: { min: number; window: number }): string[] {
      const old = new Set(known);
      const fresh = logons
        .filter((l) => (l.type === 3 || l.type === 10) && !old.has(`${l.src} ${l.dst}`))
        .sort((a, b) => a.t - b.t);
      const hit = new Set<string>();
      for (const first of fresh) {
        const dsts = new Set(fresh.filter((l) => l.src === first.src && l.t >= first.t && l.t - first.t <= o.window).map((l) => l.dst));
        if (dsts.size >= o.min) hit.add(first.src);
      }
      return [...hit].sort();
    }

    console.log(tarqalish([{ t: 0, src: "ws-103", dst: "ws-101", type: 3 }], [], { min: 3, window: 600 }));
  solutionNotes: |
    - Har hodisadan boshlanadigan oyna sirpanuvchi oyna o'rnini bosadi.
    - `Set` bitta nishonga takror kirishni bitta sanaydi.
    - `known` juftlik bo'yicha: eski nishonga yangi akkaunt bilan kirish ko'rinmaydi, buni alohida akkaunt qoidasi qoplaydi.
    - Natija nomzod: administratorning rejadagi ishi ham shunday ko'rinadi.
  checklist:
    - "interaktiv konsol kirishi sanalmaydi"
    - "tanish juftlik sanalmaydi"
    - "takror nishon bir marta sanaladi"
    - "oynadan tashqaridagi kirish qo'shilmaydi"
---

## Muammo

Tunda 01:00 (Toshkent) atrofida bir nechta stansiyada bir xil yangi servis paydo bo'ldi. Antivirus jim. Savol: "Qayerdan boshlandi va yana qaysi hostlar zararlangan?" Javob uchun bitta hostdagi hodisa yetmaydi: hujumchi qo'lga kiritgan akkaunt bilan **qonuniy boshqaruv protokollari** orqali o'tadi, har bir alohida kirish oddiy ko'rinadi. Farq faqat ulanishlar **shaklida**: kim, kimga, birinchi marta, qancha tez.

## Asosiy g'oya

**Lateral movement** - hujumchining tarmoq ichida bir tizimdan boshqasiga o'tishi. ATT&CK buni `TA0008` taktikasi sifatida beradi; eng ko'p uchraydigan yo'l `T1021` Remote Services, ya'ni to'g'ri akkaunt bilan masofaviy xizmatga kirish:

| Sub-technique | Odatiy port | Himoyachi qaraydigan log |
|---|---|---|
| `T1021.001` RDP | 3389 | 4624 turi 10, flow |
| `T1021.002` SMB/Windows admin shares | 445 | 4624 turi 3, 4697 servis, flow |
| `T1021.004` SSH | 22 | sshd logi, auditd |
| `T1021.006` WinRM | 5985, 5986 | 4624 turi 3, PowerShell logi |

Portlar odatiy sozlamalar; o'zgartirilgan bo'lishi mumkin. Akkaunt ma'lumotlaridan boshqa usul bilan foydalanish ham bor (masalan `T1550.002` Pass the Hash), fayl ko'chirish esa `T1570` Lateral Tool Transfer. Aniqlashda texnikaning ichki ishlashi emas, uning **iz qoldirishi** muhim.

Uch mustaqil ko'rinish:

1. **tarmoq** - flow yoki `conn.log`: qaysi manzildan qaysi admin portiga;
2. **identifikatsiya** - logon hodisalari: qaysi akkaunt, qaysi tur, qaysi protokol;
3. **nishon** - nima bo'ldi: servis, vazifa, jarayon, fayl.

Bittasi yetarli emas. Uchalasi bir vaqtda uchrashsa, talqin kuchli bo'ladi.

## Chuqurroq: hodisalar

### 4624 va logon turi

`4624` muvaffaqiyatli kirishni bildiradi va **sessiya ochilgan mashinada** yoziladi. Ya'ni `ws-101` ga kirilsa, hodisa `ws-101` Security logida. Domain controller bu hodisani ko'rmasligi mumkin: stansiyalar logini yig'masangiz, lateral movement'ning katta qismi ko'rinmaydi.

| LogonType | Ma'nosi |
|---|---|
| 2 | interaktiv (konsol) |
| 3 | tarmoq (ulashilgan resurs va shu kabi) |
| 9 | `NewCredentials`: lokal identifikatsiya o'sha, tarmoqqa boshqa ma'lumot bilan chiqadi |
| 10 | `RemoteInteractive`: Terminal Services yoki Remote Desktop |

Foydali maydonlar: `TargetUserName`, `IpAddress`, `WorkstationName`, `AuthenticationPackageName` (`Kerberos` yoki `NTLM`), `LogonProcessName`. Domen muhitida odatda Kerberos kutiladigan joyda NTLM paydo bo'lishi tekshirishga arziydi, lekin IP bilan ulanish yoki eski dastur ham NTLM beradi: belgi, hukm emas.

### 4648

`4648` jarayon boshqa akkauntning login va parolini **ochiq ko'rsatib** kirishga urinayotganini yozadi. Bu rejadagi vazifalar va `RUNAS` da odatiy, tizim faoliyatida ham uchraydi. Qiymati maydonlarda: kim (`Subject`), qaysi akkaunt bilan, qaysi server (`TargetServerName`) va qaysi jarayon. Manba hostda paydo bo'lgani uchun u 4624 ni to'ldiradi: 4624 "kim kirdi" ni nishonda, 4648 "kim boshqa nomdan urindi" ni manbada beradi.

### Yangi juftlik

Ichki tarmoqda ulanishlar juda barqaror: stansiya fayl serveri, DC va bir necha xizmatga chiqadi. Stansiyadan stansiyaga SMB ko'p tashkilotda deyarli yo'q. Shuning uchun baseline'da bo'lmagan `(manba, nishon, admin port)` juftligi kam shovqinli belgi. Buning sharti baseline **vakil** bo'lishi: ish kunlari, tungi zaxira, oylik ishlar.

### Graf va vaqt

Har kirishni yo'naltirilgan qirra deb oling. Bitta manbadan ko'p nishonga chiqish (fanout) tarqalishni, ketma-ket qirralar esa bosqichma-bosqich o'tishni ko'rsatadi. Muhim qoida: `B -> C` `A -> B` dan **keyin** bo'lsagina yo'l deb sanaladi. Soatlar og'sa (10-dars), tartibga ehtiyot bo'ling.

```mermaid
flowchart LR
  W["ws-103"] -->|"01:00"| A["ws-101"]
  W -->|"01:01"| B["ws-102"]
  W -->|"01:03"| C["ws-110"]
  W -->|"01:04"| D["ws-115"]
```

### Protokol bo'yicha farqlar

Har protokol o'z izini qoldiradi va bitta qoida hammasini qamramaydi.

- **SMB** (445). Ulashilgan papkaga kirish kundalik ish, shuning uchun port o'zi hech narsa demaydi. Diqqat: stansiyadan stansiyaga ulanish, ma'muriy ulashuvlarga kirish va ulanishdan keyin nishonda servis yoki vazifa paydo bo'lishi (55-dars).
- **RDP** (3389). `4624` turi 10 kirishni beradi. Savol: shu akkaunt RDP ishlatadimi va manba shu vazifa uchun ishlatiladigan hostmi. Internetdan to'g'ridan-to'g'ri RDP alohida va jiddiyroq topilma.
- **SSH** (22). Linux'da `sshd` `Accepted publickey` yoki `Accepted password` deb yozadi, manba IP va kalit barmoq izi bilan (12-dars). Kalit barmoq izi qaysi kalit ishlatilganini aytadi: kutilmagan kalit yoki kutilmagan manba belgi. `sudo` va auditd yozuvlari kirishdan keyin nima qilinganini ko'rsatadi.
- **WinRM** (5985, 5986). PowerShell orqali masofaviy boshqaruv. Flow'da port, nishonda esa 4624 turi 3 va PowerShell loglari (56-dars).

### Sakrash nuqtasi va boshqaruv yo'li

Yaxshi qurilgan tarmoqda ma'muriy kirish bir-ikki boshqaruv hosti (jump server) orqali bo'ladi. Shunda qoida juda soddalashadi: admin portiga **boshqaruv hostidan boshqa** manbadan kirish tekshiriladi. Baseline'ga tayanish shart emas, siyosatning o'zi mezon. Shu sababli segmentatsiya (42-dars) faqat to'siq emas, balki aniqlashni ham arzonlashtiradi. Boshqaruv hostining o'zi esa alohida kuzatiladi: unga kim, qayerdan, qachon kiradi.

## Misol: bitta stansiyadan tarqalish

> **Ta'lim maqsadida.** Bu yerda domen ichida bir hostdan boshqasiga o'tish faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday kirishni ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini); akkauntlar harakati shaxsga doir ma'lumot, uni faqat vakolat doirasida ko'ring (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

```soc run
const N = soc.net;
const day = soc.day({ scenarios: ["lateral-ransomware"] });
const kecha = soc.day({ date: "2026-03-02", seed: 2 });
const yak = soc.day({ date: "2026-03-01", seed: 3 });
const nom = (ip: string) => soc.assets.find((a) => a.ip === ip)?.name ?? ip;
const np = N.newPairs(day.events, kecha.events);
for (const p of np) console.log(soc.time.iso(p.t).slice(11, 19), nom(p.src), "->", nom(p.dst), p.port);
console.log("fanout:", N.fanout(np).map((x) => `${nom(x.src)}=${x.targets}`).join(" "));
console.log("baseline yo'q:", N.newPairs(day.events, []).length, "juftlik");
console.log("yakshanba baseline, oddiy dushanba:", N.newPairs(kecha.events, yak.events).length, "juftlik");
```

```text
20:00:00 ws-103 -> ws-101 445
20:01:35 ws-103 -> ws-102 445
20:03:10 ws-103 -> ws-110 445
20:04:45 ws-103 -> ws-115 445
fanout: ws-103=4
baseline yo'q: 35 juftlik
yakshanba baseline, oddiy dushanba: 25 juftlik
```

Vaqtlar UTC (Toshkentda 01:00-01:04). Vakil baseline bilan faqat to'rt juftlik qoladi va hammasi `ws-103` dan. Ssenariyda `ws-103` yana fayl serveriga ham ulangan, lekin u juftlik ro'yxatda yo'q: administrator stansiyasi fayl serveriga avval ham ulangan. Bu yangilikka tayangan qoidaning ko'r nuqtasi va shu sababli nishondagi hodisalar ham tekshiriladi. Oxirgi ikki qator baseline sifatining narxi: baseline bo'lmasa 35, dam olish kuniniki bilan esa hujumsiz kunda 25 ta "yangi" juftlik chiqadi.

Endi nishon hostlardagi logonlarni va servis o'rnatilishini bog'laymiz:

```soc run
const day = soc.day({ scenarios: ["lateral-ransomware"] });
const w = day.of("windows");
const net = w.filter((e) => e.data.EventID === 4624 && e.data.LogonType === 3);
const ntlm = net.filter((e) => e.data.AuthenticationPackageName === "NTLM");
console.log(`tarmoq logon: ${net.length}, NTLM: ${ntlm.length}`);
for (const e of ntlm) {
  const servis = w.find((x) => x.data.EventID === 4697 && x.host === e.host && x.t >= e.t && x.t - e.t < 60);
  console.log(e.host, e.user, `servis: ${servis?.data.ServiceName ?? "-"}`, servis ? `+${Math.round(servis.t - e.t)}s` : "");
}
const c = soc.net.chain([{ t: 10, src: "A", dst: "B" }, { t: 20, src: "B", dst: "C" }, { t: 5, src: "B", dst: "D" }], "A");
console.log("vaqtli yo'llar:", c.map((x) => x.path).join("; "));
```

```text
tarmoq logon: 96, NTLM: 5
ws-101 a.karimov servis: WinHelpSvc +6s
ws-102 a.karimov servis: WinHelpSvc +6s
ws-110 a.karimov servis: WinHelpSvc +6s
ws-115 a.karimov servis: WinHelpSvc +6s
fs01 a.karimov servis: WinHelpSvc +6s
vaqtli yo'llar: A -> B; A -> B -> C
```

96 ta tarmoq logonidan NTLM bilan kelgani 5 ta, barchasi bitta akkaunt, va har birida olti soniya keyin bir xil nomli servis o'rnatilgan. Fayl serveri endi ro'yxatda: logon va nishondagi hodisa flow yangilik qoidasi o'tkazib yuborganini tutdi. Oxirgi qator vaqt tartibini ko'rsatadi: `B -> D` qirrasi `A -> B` dan oldin bo'lgani uchun `D` yo'lga kirmadi.

Bu ssenariy oddiy: bitta manba, hamma nishon to'g'ridan-to'g'ri. Haqiqiy hodisada zanjir bir necha bosqichli bo'lishi va akkauntlar almashishi mumkin.

### Akkaunt ko'rinishi

Flow akkauntni bilmaydi. Endi yangilikni `(akkaunt, host)` juftligi bo'yicha, faqat tarmoq logonlaridan hisoblaymiz:

```soc run
const tarmoq = (d: ReturnType<typeof soc.day>) => d.of("windows").filter((e) => e.data.EventID === 4624 && e.data.LogonType === 3);
const bugun = tarmoq(soc.day({ scenarios: ["lateral-ransomware"] }));
const kecha = tarmoq(soc.day({ date: "2026-03-02", seed: 2 }));
const odat = new Set(kecha.map((e) => `${e.user} ${e.host}`));
const yangi = bugun.filter((e) => !odat.has(`${e.user} ${e.host}`));
console.log(`bugun ${bugun.length} logon, yangi juftlikda ${yangi.length}`);
for (const [user, evs] of soc.groupBy(yangi, "user")) console.log(user, "->", [...new Set(evs.map((e) => e.host))].join(", "));
console.log("fs01 ga kirish odatiymi:", odat.has("a.karimov fs01"));
```

```text
bugun 96 logon, yangi juftlikda 4
a.karimov -> ws-101, ws-102, ws-110, ws-115
fs01 ga kirish odatiymi: true
```

96 kirishdan to'rttasi yangi juftlikda va hammasi bitta akkauntdan: natija flow'dagi yangi juftliklar bilan mos, endi akkaunt nomi ham bor. `fs01` bu yerda ham yo'q, chunki `a.karimov` unga odatda kiradi. Ikki yangilik qoidasi bir xil ko'r nuqtaga ega, uni yuqoridagi NTLM va servis belgisi yopdi.

### Mashq: tez tarqalishni toping

```soc run
type Logon = { t: number; src: string; dst: string; type: number };

function tarqalish(logons: Logon[], known: string[], o: { min: number; window: number }): string[] {
  // TODO: logon turi, vaqt oynasi va turli nishonlar sonini hisobga oling
  const old = new Set(known);
  return [...new Set(logons.filter((l) => !old.has(`${l.src} ${l.dst}`)).map((l) => l.src))].sort();
}

console.log(tarqalish([{ t: 0, src: "ws-103", dst: "ws-101", type: 3 }], [], { min: 3, window: 600 }));
```

```soc test
const l = (t: number, src: string, dst: string, type = 3) => ({ t, src, dst, type });
const o = { min: 3, window: 600 };
const tez = [l(0, "a", "x"), l(60, "a", "y"), l(120, "a", "z", 10)];
check("uch yangi nishon topiladi", () => tarqalish(tez, [], o).join() === "a");
check("tanish juftlik sanalmaydi", () => tarqalish(tez, ["a x"], o).length === 0);
check("konsol kirishi sanalmaydi", () => tarqalish([l(0, "a", "x", 2), l(1, "a", "y", 2), l(2, "a", "z", 2)], [], o).length === 0);
check("takror nishon bir marta", () => tarqalish([l(0, "a", "x"), l(1, "a", "x"), l(2, "a", "x"), l(3, "a", "y")], [], o).length === 0);
check("oynadan tashqari qo'shilmaydi", () => tarqalish([l(0, "a", "x"), l(700, "a", "y"), l(1400, "a", "z")], [], o).length === 0);
check("ssenariyda ws-103 topiladi", () => {
  const rows = soc.day({ scenarios: ["lateral-ransomware"] }).of("windows")
    .filter((e) => e.data.EventID === 4624 && e.data.AuthenticationPackageName === "NTLM")
    .map((e) => l(e.t, e.src!, e.host!, Number(e.data.LogonType)));
  return tarqalish(rows, [], o).join() === soc.asset("ws-103")!.ip;
});
```

### Akkaunt tomondan qarash

Host juftliklari bilan birga **akkaunt juftliklari** ham kuzatiladi: qaysi akkaunt odatda qaysi hostga kiradi. Yuqoridagi ssenariyda bitta akkaunt bir necha daqiqada besh hostga kirdi. Xizmat akkaunti odatda oz va doimiy nishonga ega, shuning uchun uning yangi hostga interaktiv yoki tarmoq orqali kirishi oddiy foydalanuvchinikidan ko'ra aniqroq belgi. Bunday qoida uchun akkaunt turlari inventari kerak: odam, xizmat, administrator. Inventarsiz tahlilchi har safar akkaunt kimligini qo'lda aniqlaydi va triage cho'ziladi.

## Triage va javob

Nomzod chiqqanda tartib:

1. Manba hostning roli va egasi: admin stansiyasi, skaner, boshqaruv serveri, oddiy stansiya.
2. Akkaunt: u odatda shu nishonlarga kiradimi, qayerdan kiradi, kirishdan oldin boshqa belgi bormi.
3. O'zgarish oynasi: rejadagi ish tiketi bormi.
4. Nishonda nima bo'ldi: servis, vazifa, yangi jarayon, ommaviy fayl o'zgarishi.
5. Manbaning o'zi qanday zararlangan: undan oldingi pochta, veb va jarayon izlari.

Javob tasdiqlangan bo'lsa, containment faqat bitta hostni emas, **akkauntni va manbani** birga qamraydi: parolni almashtirish va sessiyalarni bekor qilmasdan host ajratilsa, hujumchi boshqa joydan davom etadi. Scoping uchun grafni oldinga (yana kimga o'tgan) va orqaga (manbaga qayerdan kelingan) kengaytiring. Containment qarori 86-darsda batafsil.

Profilaktika ham shu ma'lumotdan chiqadi: stansiyadan stansiyaga SMB va RDP kerak bo'lmasa, host firewall'da yopiladi (42-dars). Shunda qoida nafaqat aniqlaydi, yo'lning o'zini yo'q qiladi.

### Tergov yozuvi

Lateral movement tergovida xulosa jadval ko'rinishida yoziladi: vaqt, manba, nishon, akkaunt, kirish turi, nishonda nima bo'ldi, dalil manbasi. Har qatorda "tasdiqlangan" yoki "taxmin" belgisi bo'lsin. Masalan, flow ulanishni ko'rsatib, logon hodisasi yo'q bo'lsa, qator "ulanish bor, kirish natijasi noma'lum" bo'ladi: hodisa yig'ilmagan bo'lishi mumkin. Bunday bo'shliqlar ro'yxati hisobotning alohida bo'limi va keyin log qamrovini yaxshilash uchun ish topshirig'i bo'ladi.

## Qachon qo'llamaslik kerak

**Yangilikni yomonlik bilan teng qilmang.** Yangi server, yangi xodim, ko'chirish kuni ko'p yangi juftlik beradi. O'zgarish jurnali bilan solishtiring.

**Administrator hostini butunlay istisno qilmang.** Aynan u hujumchi uchun eng qimmatli. Istisno tor bo'lsin: boshqaruv serveri, port, akkaunt va vaqt.

**Faqat tarmoqqa tayanmang.** Flow akkauntni bilmaydi, bitta SMB ulanishi ichida nima qilinganini ko'rsatmaydi. Faqat logonga tayanmang: yig'ilmagan hostda hodisa yo'q.

**NTLM yoki 4648 ga yakka alert yozmang.** Ikkalasi ham oddiy ishda uchraydi.

**Graf yo'lini sabab-oqibat deb bilmang.** Vaqt bo'yicha mos yo'l ikki mustaqil ish ham bo'lishi mumkin: akkaunt, jarayon va nishon hodisasi bog'lasin.

## Nimani o'lchash

- Stansiya va serverlarning qancha qismidan Security yoki auth logi kelyapti.
- Qoida kuniga nechta yangi juftlik beradi va nechtasi rejadagi ish.
- Baseline yoshi va ish kunlarining to'liqligi.
- Mashqda: ruxsat etilgan sinov kirishi uchala ko'rinishda (flow, logon, nishon hodisasi) paydo bo'ladimi.

## Xulosa

- Lateral movement qonuniy protokollar orqali ketadi; farqni ulanish shakli beradi.
- `4624` nishon mashinada, `4648` manbada yoziladi; logon turi kirish usulini aytadi.
- Vakil baseline bilan yangi admin juftliklari kam shovqinli, yomon baseline bilan esa o'nlab yolg'on natija beradi.
- Yangilik qoidasi tanish juftlikdan o'tishni ko'rmaydi: nishondagi hodisalar bilan to'ldiriladi.
- Javob hostni ham, akkauntni ham qamraydi va grafni ikki yo'nalishda kengaytiradi.
