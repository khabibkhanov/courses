---
n: 19
slug: tcp-skan
title: "TCP skan turlari: connect, SYN va ularning izi"
summary: "Connect va SYN (half-open) skan bir xil savolga javob beradi, lekin nishonda har xil iz qoldiradi: connect ilova logiga ham tushadi, SYN esa tarmoq sensorida ko'rinadi. FIN, NULL va Xmas probe'lari RFC 9293 xatti-harakatiga tayanadi va Windows'da aldaydi. Laboratoriyada firewall, ilova logi va IDS alert'lari solishtiriladi."
duration: 55
sources:
  - id: nmap-techniques
    note: "SYN, connect, NULL, FIN, Xmas va ACK skan tavsiflari: javoblar, huquqlar, RFC'ga rioya qilmaydigan steklar"
  - id: rfc-9293
    note: "3.5.2 (Reset Generation), 3.10.7.1 (CLOSED) va 3.10.7.2 (LISTEN) holatidagi segment ishlovi"
  - id: attack-t1046
    note: "T1046 Network Service Discovery: tavsif, M1042, M1031, M1030 choralari va aniqlash strategiyasi"
quiz:
  - q: "Connect skan bilan SYN skanning asosiy texnik farqi nima?"
    options:
      - "Connect skan UDP datagrammalarini, SYN skan esa TCP segmentlarini yuboradi"
      - "Connect to'liq ulanadi, SYN skan esa `SYN, ACK` olgach `RST` yuboradi"
      - "SYN skan paket yubormay, faqat tarmoqdagi mavjud `SYN` larni kuzatadi"
      - "Connect faqat yopiq portlarni, SYN skan esa faqat ochiqlarini aniqlaydi"
    answer: 1
    explain: "Connect skan oddiy dasturlar ishlatadigan `connect` chaqiruvi bilan ishlaydi va handshake tugaydi. SYN skan xom paket yuboradi (odatda administrator huquqi kerak) va yarim ochiq holatda to'xtatadi."
  - q: "Ilova jamoasi \"SYN skan bizning web logimizda ko'rinmadi, demak iz qolmagan\" deydi. To'g'ri javob qaysi?"
    options:
      - "Ha, handshake tugamagani uchun SYN skan hech qaysi logda ko'rinmaydi"
      - "Web log buzilgan: to'g'ri sozlanganda u har bir `SYN` paketini yozadi"
      - "Ilova ko'rmaydi, lekin firewall, IDS va oqim loglari paketni yozadi"
      - "SYN skan izi faqat UDP trafigini yozadigan loglarda paydo bo'ladi"
    answer: 2
    explain: "Ilova faqat qabul qilingan (tugallangan) ulanishni ko'radi. Tarmoq qatlami sensorlari esa har `SYN` ni ko'radi. Iz boshqa joyda, yo'q emas."
  - q: "FIN probe Linux serverda javobsiz, Windows serverda `RST` qaytardi. Ikkala portda ham listener bor. Xulosa?"
    options:
      - "Windows'da `RST` qaytgani uchun u yerda listener aslida ishlamayapti"
      - "Linux porti yopiq: yopiq port FIN paketiga umuman javob qaytarmaydi"
      - "Ikkalasi filtrlangan: FIN probe'ni oradagi firewall har doim to'sib qo'yadi"
      - "Natija stekka bog'liq: Windows port holatidan qat'i nazar `RST` yuboradi"
    answer: 3
    explain: "Nmap hujjati Windows va ba'zi boshqa tizimlar bu probe'larga har doim `RST` yuborishini aytadi. Shuning uchun natija SYN probe bilan tekshirilmasa, false negative bo'ladi."
  - q: "IDS `anomalous-tcp-flags` alert'i berdi: manbadan bayroqsiz (NULL) TCP segmentlari kelgan. Nega bu bitta paketdayoq shubhali?"
    options:
      - "Normal TCP ulanishida bayroqsiz segment bo'lmaydi"
      - "NULL segment serverni darhol ishdan chiqara oladi"
      - "Bayroqsiz segment aslida yashirilgan UDP paketidir"
      - "Bunday segmentni faqat Windows hostlari yubora oladi"
    answer: 0
    explain: "Qoida hajmga emas, shaklga qaraydi. Past tezlikda yuborilgan bitta g'ayrioddiy paket ham ajralib turadi, shu sabab \"yashirin\" deb atalgan turlar zamonaviy sensor uchun aslida oson belgi."
  - q: "Mijoz productiondagi buxgalteriya xizmatini sinashga ruxsat berdi, lekin \"loglarni bulg'atmang va xizmatni bezovta qilmang\" dedi. Qaysi yondashuv to'g'ri?"
    options:
      - "Xmas skan ishlatish, chunki g'ayrioddiy bayroqli paketlar logga tushmaydi"
      - "Kelishilgan tor port ro'yxati, past tezlik, manba va vaqtni oldindan aytish"
      - "Odatdagidek skan qilib, loglarga tushgan izlarni hisobotda eslatmaslik"
      - "Hamma 65535 portni maksimal tezlikda skanerlab, bezovtalikni qisqa qilish"
    answer: 1
    explain: "Ruxsatli baholashda maqsad yashirinish emas. Yumshoq ta'sir tor qamrov va past tezlik bilan beriladi, iz esa oldindan ma'lum qilinadi."
  - q: "Qaysi probe portda xizmat bor-yo'qligini umuman aytmaydi?"
    options:
      - "SYN"
      - "Connect"
      - "ACK"
      - "FIN"
    answer: 2
    explain: "ACK probe ochiq va yopiq portdan bir xil `RST` oladi; u faqat filtr qoidasini xaritalaydi. FIN esa hech bo'lmaganda RFC'ga rioya qiladigan stekda `closed` ni ajratadi."
task:
  title: "Loglardan TCP skan turini aniqlash"
  prompt: |
    Himoyachi sifatida `verdict(events)` funksiyasini yozing. Kirish: bitta manbadan yig'ilgan hodisalar. Firewall hodisasi `kind: "conn"` va `data.flags` (`"S"`, `"A"`, `"F"`, `""`, `"FPU"`), `data.dport` maydonlariga ega; ilova logidagi ulanish `kind: "app-connect"`.

    Qoidalar **shu tartibda**:

    1. `conn` hodisalarida `flags` `"F"`, `""` yoki `"FPU"` bo'lsa: `"g'ayrioddiy bayroqlar"`.
    2. Kamida 3 ta turli `dport` bo'lsa va `app-connect` hodisasi bor bo'lsa: `"connect skan"`.
    3. Kamida 3 ta turli `dport` bo'lsa: `"syn skan"`.
    4. Aks holda: `"oddiy trafik"`.

    Starter faqat hodisalar sonini sanaydi.
  lang: ts
  starter: |
    type Ev = { kind: string; data: { flags?: string; dport?: number } };

    function verdict(events: Ev[]): string {
      // TODO: bayroqlar, turli portlar va ilova logini hisobga oling
      return events.length > 3 ? "syn skan" : "oddiy trafik";
    }

    const lab = pt.lab();
    lab.net.from("corp").scan("app01", { ports: [22, 80, 3000, 5432], type: "connect" });
    console.log(verdict(lab.eng.telemetry));
  solution: |
    type Ev = { kind: string; data: { flags?: string; dport?: number } };

    function verdict(events: Ev[]): string {
      const conns = events.filter((e) => e.kind === "conn");
      if (conns.some((e) => ["F", "", "FPU"].includes(e.data.flags ?? "-"))) return "g'ayrioddiy bayroqlar";
      const ports = new Set(conns.map((e) => e.data.dport));
      if (ports.size < 3) return "oddiy trafik";
      return events.some((e) => e.kind === "app-connect") ? "connect skan" : "syn skan";
    }

    const lab = pt.lab();
    lab.net.from("corp").scan("app01", { ports: [22, 80, 3000, 5432], type: "connect" });
    console.log(verdict(lab.eng.telemetry));
  solutionNotes: |
    - Bayroq qoidasi birinchi: u port soniga bog'liq emas.
    - Portlar `Set` bilan sanaladi, qayta yuborilgan paket sonni oshirmaydi.
    - Bo'sh satr `""` NULL probe'ni bildiradi; `?? "-"` maydon umuman yo'q holatni undan ajratadi.
    - Chegara 3 o'quv qiymati. Real tarmoqda u odatdagi trafikni o'lchab tanlanadi.
  checklist:
    - "g'ayrioddiy bayroq bitta paketda ham aniqlanadi"
    - "bir portga takroriy urinish skan hisoblanmaydi"
    - "ilova logi bor bo'lsa connect skan"
    - "kam portli trafik oddiy trafik"
---

## Muammo

Avtopark IT administratori Aziz Karimov ertalab ikki xabar oladi. Ilova jamoasi: "`app01` logida bir xil manzildan ulanib, hech narsa yubormay uzilgan sessiyalar bor". Tarmoq jamoasi: "Firewall logida shu vaqtda `SYN` lar bor, lekin ilovada ularning bir qismi yo'q". Bu bitta hodisami yoki ikkita? Kim nimani ko'rgani nima bilan bog'liq?

Pentester tomonida ham shu savol turadi. Skan turini tanlash texnik tafsilot emas: u qanday huquq kerakligini, natija qanchalik ishonchli bo'lishini, nishonda qanday yozuv qolishini va mijozga nima deyishingizni belgilaydi. "Yashirin skan" degan iborani ko'rib, iz qolmaydi deb o'ylagan mutaxassis mijozga noto'g'ri va'da beradi. Holatlar mantiqi 18-darsda ko'rilgan; bu darsda TCP probe turlari va ularning izi.

## Asosiy g'oya

### Ikki asosiy tur

**Connect skan.** Skaner operatsion tizimdan oddiy ulanish so'raydi (Berkeley sockets `connect`, Networking kursining 56-darsi). Ochiq portda handshake to'liq tugaydi, keyin skaner ulanishni yopadi. Maxsus huquq kerak emas. Kamchiligi: nishon dasturi ulanishni qabul qiladi va ko'pincha logga yozadi; bitta natija uchun ko'proq paket ketadi.

**SYN skan (half-open).** Skaner `SYN` paketini o'zi yasaydi. `SYN, ACK` kelsa port ochiq, skaner `ACK` o'rniga `RST` yuboradi va ulanish hech qachon tugamaydi. `RST` kelsa `closed`, qayta urinishlardan keyin ham sukut yoki ICMP type 3 (code 0, 1, 2, 3, 9, 10 yoki 13) bo'lsa `filtered`. Xom paket yuborish odatda administrator yoki `root` huquqini talab qiladi.

```mermaid
sequenceDiagram
    participant S as Skaner
    participant N as "Nishon porti"
    Note over S,N: Connect skan
    S->>N: SYN
    N->>S: SYN, ACK
    S->>N: ACK
    Note over N: ilova ulanishni ko'radi
    S->>N: RST (yopish)
    Note over S,N: SYN skan
    S->>N: SYN
    N->>S: SYN, ACK
    S->>N: RST
    Note over N: ulanish tugamadi
```

Nmap Reference Guide SYN skanni nisbatan kam sezilarli deb ataydi, chunki ulanish tugamaydi. Bu ilova logiga nisbatan to'g'ri, tarmoq sensoriga nisbatan emas. Xuddi shu hujjat yaxshi IDS ikkala turni ham ushlashini aytadi.

### FIN, NULL va Xmas

Bu uch probe handshake'dan tashqaridagi segment yuboradi: faqat `FIN`, hech qanday bayroqsiz (NULL) yoki `FIN`, `PSH`, `URG` birga (Xmas). Mantiq RFC matnidan kelib chiqadi:

- ulanish yo'q holatda (yopiq port) `RST` bo'lmagan har segmentga `RST` yuboriladi (RFC 9293, 3.10.7.1);
- tinglayotgan portda `SYN`, `ACK` yoki `RST` bo'lmagan segment tashlab yuboriladi (3.10.7.2).

Demak RFC'ga rioya qiladigan stekda yopiq port `RST` qaytaradi, ochiq port jim turadi. Jimlik filtrdan ham bo'lishi mumkin, shuning uchun natija `open|filtered`. Nmap hujjati Windows, ko'p Cisco qurilmalari va boshqa ayrim tizimlar holatdan qat'i nazar `RST` yuborishini ta'kidlaydi: ularda hamma port `closed` ko'rinadi. Bu to'liq false negative.

## Chuqurroq: taqqoslash va ishonchlilik

| Tur | Probe | Ochiq port javobi | Huquq | Iz |
|---|---|---|---|---|
| Connect | to'liq handshake | `SYN, ACK` | oddiy | ilova logi va tarmoq |
| SYN | `SYN` | `SYN, ACK` | xom paket | tarmoq sensori |
| FIN, NULL, Xmas | noodatiy bayroqlar | sukut (RFC stekda) | xom paket | tarmoq sensori, shakli bo'yicha ajraladi |
| ACK | yolg'iz `ACK` | `RST` (yopiq ham) | xom paket | tarmoq sensori |

**Nega connect skan hali ham kerak.** Xom paket huquqi bo'lmaganda (mijoz bergan oddiy akkauntli jump host, konteyner) boshqa yo'l yo'q. Proxy yoki tunnel orqali ishlaganda ham faqat to'liq ulanish o'tadi.

**Half-open va nishon resursi.** Ochiq portga `SYN` kelganda server yarim ochiq ulanish yozuvini saqlaydi (Networking kursining 40 va 57-darslari), `RST` uni darhol tozalaydi. Oddiy tezlikda bu sezilmaydi, lekin juda katta tezlikda yoki zaif qurilmada ulanishlar jadvali va firewall'ning conntrack'i yuklanadi. Tezlik 23-darsning mavzusi.

**Oraliq qurilma natijani o'zgartiradi.** Holatli firewall handshake'siz `FIN` yoki NULL paketni tashlashi mumkin, unda hamma port `open|filtered` ko'rinadi va natijadan foyda yo'q. Load balancer yoki SYN proxy orqasida `SYN, ACK` ni ilova emas, oraliq qurilma beradi.

**Qaysi birini tanlash.** Ruxsatli baholashda odatiy tanlov SYN, huquq bo'lmasa connect. FIN oilasi port inventarizatsiyasiga yaramaydi; ularni bilish asosan himoyachiga (bunday paketni ko'rganda nima ekanini tushunish) va firewall qoidalarini tekshirishda kerak.

### Natijalar bir-biriga zid chiqsa

Amalda ikki tur boshqacha natija berishi mumkin va bu foydali dalil. SYN `open`, connect esa xato bersa, ko'pincha skaner tomonidagi cheklov (ochiq fayllar soni, lokal firewall) yoki manbani vaqtincha bloklaydigan himoya sabab. SYN `filtered`, ACK `unfiltered` bo'lsa, holatsiz qoida (18-dars). FIN `closed`, SYN `open` bo'lsa, stek RFC xatti-harakatiga rioya qilmaydi. Har holatda xulosa SYN yoki connect natijasiga tayanadi, qolganlari izoh bo'lib yoziladi.

Skan davomida portlar birdan hammasi `filtered` bo'lib qolsa, to'xtang. Bu himoya tizimi manbangizni bloklaganini yoki xizmat yo'li uzilganini bildirishi mumkin. Ikkalasida ham davom etish natijani buzadi; kelishilgan aloqa kanali orqali mijozdan aniqlang (3-dars). Blokni chetlab o'tish uchun manzil yoki usulni almashtirish ruxsatli baholashning bir qismi emas: bloklash ishlagani mijoz uchun ijobiy natija sifatida hisobotga yoziladi.

## Misol: bir xil port, har xil iz

> **Ta'lim maqsadida.** TCP port skani faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tarmoqda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Ofis segmentidan (`10.20.10.200`) ikki serverni avval SYN, keyin connect bilan skanerlaymiz. Har safar yangi dunyo.

```pt run
for (const type of ["syn", "connect"] as const) {
  const lab = pt.lab();
  const res = lab.net.from("corp").scan(["app01", "cache01"], { ports: [22, 3000, 6379], type });
  const open = res.rows.filter((r: any) => r.state === "open").map((r: any) => `${r.host.split(".")[0]}:${r.port}`);
  const count = (kind: string) => lab.eng.events({ kind }).length;
  console.log(`${type.padEnd(8)} ochiq: ${open.join(" ")}`);
  console.log(`         paket ${res.packets}, firewall conn ${count("conn")}, ilova logi ${count("app-connect")}`);
  for (const e of lab.eng.events({ kind: "app-connect" }))
    console.log(`         ${e.source} ${e.host.split(".")[0]}:${e.data.dport} <- ${e.src}: ${e.data.note}`);
}
```

```text
syn      ochiq: app01:22 app01:3000 cache01:6379
         paket 9, firewall conn 6, ilova logi 0
connect  ochiq: app01:22 app01:3000 cache01:6379
         paket 12, firewall conn 6, ilova logi 3
         auth app01:22 <- 10.20.10.200: TCP ulanish darhol yopildi
         web app01:3000 <- 10.20.10.200: TCP ulanish darhol yopildi
         auth cache01:6379 <- 10.20.10.200: TCP ulanish darhol yopildi
```

Natija bir xil: uch ochiq port. Firewall ikkala holatda ham oltita urinishni ko'rdi. Farq ilova tomonida: connect skan uchta ochiq portda `sshd`, web va Redis logiga yozuv qoldirdi, SYN skan hech birini. Connect ko'proq paket sarfladi. Aziz olgan ikki xabar bitta hodisa bo'lishi mumkin: firewall hamma urinishni, ilova esa faqat tugallangan ulanishlarni ko'radi. Ularni manba manzili va vaqt bo'yicha birlashtirish kerak.

### FIN probe va stek farqi

```pt run
const lab = pt.lab();
const corp = lab.net.from("corp");
for (const [host, port] of [["cache01", 6379], ["dc01", 445]] as const) {
  const row = ["syn", "fin", "null", "xmas"].map((type) =>
    `${type}=${corp.probe(host, port, { type: type as any }).state}`);
  console.log(`${host}:${port}`.padEnd(13), row.join("  "));
}
pt.table(lab.net.noise().alerts.map((a: any) => ({ qoida: a.rule, nishon: a.dst, xabar: a.message })));
```

```text
cache01:6379  syn=open  fin=open|filtered  null=open|filtered  xmas=open|filtered
dc01:445      syn=open  fin=closed  null=closed  xmas=closed
 qoida               | nishon      | xabar
---------------------+-------------+----------------------------------------------------------------
 anomalous-tcp-flags | 10.20.20.31 | 10.20.10.200: g'ayrioddiy TCP bayroqlari (F), 1 daq 0 s oynada
 anomalous-tcp-flags | 10.20.10.10 | 10.20.10.200: g'ayrioddiy TCP bayroqlari (F), 1 daq 0 s oynada
```

Ikkala port ham SYN bo'yicha ochiq. Linux'dagi Redis FIN oilasiga jim turdi (`open|filtered`), Windows domain controller esa uchalasiga `RST` berdi va `closed` ko'rindi. Faqat shu natijaga ishongan hisobot SMB portini "yopiq" deb yozgan bo'lardi. IDS esa g'ayrioddiy bayroqlarni port sonini kutmasdan ushladi: ikki nishon uchun ikki alert. Chegaralar va qoidalar laboratoriyaniki, real sensor sozlamasi boshqacha, ammo shakl bo'yicha aniqlash tamoyili bir xil.

### Mashq: loglardan skan turini aniqlash

Endi himoyachi o'rnida turing: hodisalar ro'yxatidan nima bo'lganini ayting. Starter faqat hodisalar sonini sanaydi, shuning uchun uch turni ajratmaydi.

```pt run
type Ev = { kind: string; data: { flags?: string; dport?: number } };

function verdict(events: Ev[]): string {
  // TODO: bayroqlar, turli portlar va ilova logini hisobga oling
  return events.length > 3 ? "syn skan" : "oddiy trafik";
}

const lab = pt.lab();
lab.net.from("corp").scan("app01", { ports: [22, 80, 3000, 5432], type: "connect" });
console.log(verdict(lab.eng.telemetry));
```

```pt test
const run = (type: any, ports: number[]) => {
  const l = pt.lab();
  l.net.from("corp").scan("app01", { ports, type });
  return l.eng.telemetry;
};
check("connect skan", () => verdict(run("connect", [22, 80, 3000, 5432])) === "connect skan");
check("syn skan", () => verdict(run("syn", [22, 80, 3000, 5432])) === "syn skan");
check("bitta FIN ham g'ayrioddiy", () => verdict(run("fin", [22])) === "g'ayrioddiy bayroqlar");
check("NULL (bo'sh bayroq) aniqlanadi", () => verdict(run("null", [22, 80])) === "g'ayrioddiy bayroqlar");
check("bitta portga takror urinish skan emas", () => verdict([1, 2, 3, 4, 5].map(() => ({ kind: "conn", data: { flags: "S", dport: 443 } }))) === "oddiy trafik");
```

### Laboratoriya va real tarmoq farqi

Model har skan turiga toza javob beradi. Real tarmoqda paketlar yo'qoladi, firewall javob tezligini cheklaydi, skaner timeout va qayta yuborishni o'zi moslaydi. Shu sabab ikki yugurishda bir necha port har xil chiqishi odatiy. Muhim natija ikki marta, iloji bo'lsa ikki xil usul bilan tekshiriladi va farq yozib qo'yiladi. Ilova logidagi yozuv ham har xil: ayrim xizmatlar ma'lumotsiz yopilgan ulanishni umuman qayd etmaydi. "Logda ko'rinmadi" xulosasini faqat o'sha xizmatning log darajasini tekshirgandan keyin chiqaring.

## Qachon qo'llamaslik kerak

**"Iz qoldirmaslik" maqsadida skan turi tanlanmaydi.** Ruxsatli baholashda himoyani chetlab o'tish emas, haqiqiy holatni o'lchash va uni mijozga ko'rsatish kerak. Aniqlash qobiliyatini sinash alohida kelishilgan ish (red yoki purple team), u ham yozma qoidalar bilan.

**FIN, NULL, Xmas natijasini inventar sifatida ishlatmang.** Windows va filtrlar tufayli ular ochiq portlarni yashiradi.

**Connect skanni juda keng ro'yxatda nozik xizmatlarga o'ylamasdan yuritmang.** Har ulanish ilovada ish ochadi: ulanish limiti kichik eski xizmat yoki uskuna bunga yomon javob berishi mumkin.

**SYN skan "xavfsiz" degani emas.** Katta tezlikda u ham tarmoq qurilmasini yuklaydi. Production'da port ro'yxati, tezlik va oyna RoE'da yoziladi.

**Ochiq portdagi xizmat nomiga ishonmang.** `3000/tcp` jadvalda boshqa nom bilan turishi mumkin; haqiqiy xizmatni 22-darsdagi versiya aniqlash ko'rsatadi.

## Himoyachi nuqtai nazaridan

MITRE ATT&CK bu faoliyatni **T1046 Network Service Discovery** (Discovery taktikasi) deb belgilaydi. Keltirilgan choralar: keraksiz port va xizmatlarni yopish (M1042), tarmoq hujumlarini oldini oluvchi tizimlar (M1031) va segmentatsiya (M1030).

Aniqlash uch manbaga tayanadi:

- **Firewall va oqim loglari:** bitta manbadan qisqa vaqtda ko'p turli port yoki ko'p host. SYN skan asosan shu yerda ko'rinadi.
- **IDS:** g'ayrioddiy bayroq birikmalari, tugallanmagan handshake'lar ulushi.
- **Ilova loglari:** ma'lumot almashmasdan yopilgan ulanishlar. `sshd`, web va pochta xizmatlari buni har xil matn bilan yozadi.

Ichki tarmoqdan kelgan skan alohida e'tiborga loyiq: oddiy ofis kompyuteri odatda server portlarini sanab chiqmaydi. Ruxsatli testda SOC manba manzilini va oynani oldindan biladi va alert'ni engagement yozuvi bilan solishtirib yopadi. Manbasi tushunarsiz bo'lsa, hodisa sifatida tekshiriladi.

Hisobotga skan turi, manba, vaqt, port ro'yxati va tezlik yoziladi. Himoyachi qaysi skanni ko'rgan, qaysisini ko'rmaganini shu ro'yxat bilan solishtiradi: ko'rinmagan qismi aniqlash bo'shlig'i topilmasi bo'ladi.

**Alert'ni tekshirish tartibi.** Azizning vaziyatida tekshiruv quyidagicha boradi. Manba manzili kimniki ekanini aniqlaydi. Engagement jadvalida shu manba va vaqt bormi, qaraydi. Firewall va ilova loglarini bitta vaqt chizig'iga qo'yadi: qaysi portlarga urinish bo'lgan, qaysilarida ulanish tugagan. Tugagan ulanishlardan keyin autentifikatsiya urinishi yoki ma'lumot almashinuvi bo'lganini tekshiradi: sof skan bilan undan keyingi qadam boshqa darajadagi hodisa. Manba ichki ish stansiyasi bo'lib, ruxsatli test ro'yxatida bo'lmasa, o'sha qurilmaning o'zi tekshiriladi.

## Xulosa

- Connect skan handshake'ni tugatadi va ilova logida ko'rinadi; SYN skan `RST` bilan uzadi va asosan tarmoq sensorida ko'rinadi.
- FIN, NULL, Xmas RFC 9293 xatti-harakatiga tayanadi; Windows va filtrlar tufayli ishonchsiz.
- ACK probe xizmatni emas, filtr qoidasini o'lchaydi.
- Izsiz skan yo'q: farq faqat qaysi log yozishida.
- Himoyachi T1046 ni firewall, IDS va ilova loglarini birlashtirib ko'radi.
