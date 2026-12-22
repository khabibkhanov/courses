---
n: 100
slug: xotira-tahlili
title: "Xotira tahlili: process, ulanish va yashirin modul belgilari"
summary: "Xotira nusxasi diskda yo'q narsani saqlaydi: ishlayotgan process, ochiq ulanish, faqat RAM'dagi kod. Uni qanday olish va nimani buzishi, pslist va psscan farqi, modul ro'yxatlari, malfind belgilari va smear. Laboratoriyada kichik xotira modelida yashirin process'ni topamiz va belgilarni navbatga aylantiramiz."
duration: 50
sources:
  - id: volatility3
    note: "Windows qo'llanmasi (xotira olish vositasi tarkibida yo'q, sintaksis, pslist va pstree), plagin sahifalari: pslist, psscan, netscan, malware.malfind, malware.ldrmodules, malware.psxview"
  - id: nist-800-86
    note: "5.2.1 bo'lim: volatile ma'lumot faqat o'chirilmagan tizimdan olinadi, har harakat uni o'zgartiradi, RAM nusxalashda iz kichik bo'lsin; 5.2.1.3 ustuvorlik"
  - id: attack-t1055
    note: "Process Injection ta'rifi: kod boshqa tirik process manzil fazosida bajariladi (Privilege Escalation va Stealth)"
quiz:
  - q: "`psscan` da bor, `pslist` da yo'q process topildi va tugash vaqti yo'q. Bu nimani isbotlaydi?"
    options:
      - "Process ataylab yashirilgan, demak yadroda rootkit ishlayapti"
      - "Faqat ikki usul natijasi farq qilishini, sababini esa boshqa dalil ko'rsatadi"
      - "Dump yaroqsiz: ikkala ro'yxat bir xil bo'lishi shart"
      - "Process zararsiz: OS ro'yxatida yo'q narsa protsessorda ishlamaydi"
    answer: 1
    explain: "pslist operatsion tizim yuritadigan ro'yxatni o'qiydi, psscan xotirani tuzilmalar uchun skanerlaydi. Farq sabablari bir nechta. Ulanish, xotira sohasi va disk yoki EDR dalili bilan tekshiriladi."
  - q: "Ishlayotgan Windows serverda shubhali ulanish ko'rindi. Xotirani olishdan oldin server o'chirildi. Nima yo'qoldi?"
    options:
      - "Hech narsa: hammasi diskda ham bor"
      - "Faqat brauzer keshi"
      - "Process ro'yxati, ochiq ulanishlar va RAM'dagi kod"
      - "Faqat event log'lar: ular xotirada turadi va o'chirishda tozalanib ketadi"
    answer: 2
    explain: "NIST SP 800-86 ta'kidlaydi: volatile ma'lumot faqat o'chirilmagan va qayta yuklanmagan tizimdan yig'iladi."
  - q: "`malfind` `chrome.exe` ichida bajarish va yozish ruxsati bo'lgan, faylsiz xotira sohasini ko'rsatdi. To'g'ri qaror qaysi?"
    options:
      - "Nomzod deb yozib, JIT ehtimoli va boshqa dalillarni tekshirish"
      - "Darhol incident ochib, brauzer ishlayotgan barcha stansiyalarni tarmoqdan uzish"
      - "Natijani o'chirish: brauzerda bu doim JIT"
      - "Sohani zararli deb yozish: faylsiz bajariladigan xotirani qonuniy dastur yaratmaydi"
    answer: 0
    explain: "JIT kompilyatorlar ham bajariladigan xotira yaratadi. Plagin ta'rifi \"potentsial inject qilingan kod\" deydi: bu hukm emas, saralash."
  - q: "Xotira nusxasi 8 daqiqada olindi va tizim shu paytda ishlab turdi. Qaysi xulosa to'g'ri?"
    options:
      - "Nusxa boshlanish lahzasining aniq surati: vosita avval tizimni muzlatib qo'yadi"
      - "Uzoqroq nusxalash ishonchliroq: har sahifa bir necha marta qayta tekshirib olinadi"
      - "Smear faqat disk image'da bo'ladi"
      - "Nusxada turli lahzalar aralashib, ziddiyat bo'lishi mumkin"
    answer: 3
    explain: "Jonli tizimda sahifalar o'zgarib turadi. Smear'ni hisobga olib, bitta zid natijadan xulosa chiqarilmaydi."
  - q: "Xotira nusxasini tahlilga berishdan oldin nima qilinadi?"
    options:
      - "Uni arxivlab, parolsiz holda tahlilchiga pochta orqali yuborish"
      - "Ichidagi matnlarni umumiy papkaga chiqarib, jamoada ko'rish"
      - "Hash olib, custody yozuvini ochib, kirishni cheklash"
      - "Vaqtni tejab, asl faylda tahlil boshlab, hash'ni keyin olish"
    answer: 2
    explain: "Xotirada parol, token va shaxsiy xabarlar bo'ladi. Hash yaxlitlikni, custody kim tegganini ko'rsatadi (95-dars)."
  - q: "`ldrmodules` da bitta modul uch ro'yxatning hech birida yo'q, lekin xotirada fayl sifatida ko'rinadi. Nima qilasiz?"
    options:
      - "Zararli deb e'lon qilaman: qonuniy modul doim uch ro'yxatda"
      - "Belgini yozib qo'yib, faylni va process'ni tekshiraman"
      - "Hech narsa qilmayman: ro'yxatlarning dalil qiymati yo'q"
      - "Kompyuterni darhol formatlab, modul qayta paydo bo'lishini kuzataman"
    answer: 1
    explain: "Ro'yxatdan yo'qolish yashirishga urinish bo'lishi mumkin, lekin yuklash usuli yoki smear ham sabab bo'ladi. Dalil yig'ib tekshiriladi."
task:
  title: "Xotira belgilaridan tekshiruv navbati"
  prompt: |
    `navbat(mem)` funksiyasini yozing. `mem` `soc.forensics.memory()` ko'rinishida. `psscan` dagi har bir **tugamagan** (`exited` yo'q) process uchun ball hisoblang:

    1. `pslist` da yo'q: 2 ball.
    2. Tashqi manzilga (`10.` bilan boshlanmaydigan) `ESTABLISHED` ulanishi bor: 1 ball.
    3. Faylsiz (`file` null) `PAGE_EXECUTE_READWRITE` sohasi bor: 1 ball.

    Ball 0 bo'lsa process chiqmaydi. `daraja`: 3 va undan yuqori `"yuqori"`, 2 `"o'rta"`, 1 `"past"`. Natija `{ pid, name, daraja }` ro'yxati, ball bo'yicha kamayib, teng bo'lsa `pid` bo'yicha o'sib.
  lang: ts
  starter: |
    type Mem = ReturnType<typeof soc.forensics.memory>;

    function navbat(mem: Mem): { pid: number; name: string; daraja: string }[] {
      // TODO: tugagan process chiqmasin, belgilarni ball qilib daraja bering
      return mem.psscan.map((p) => ({ pid: p.pid, name: p.name, daraja: "past" }));
    }

    console.log(navbat(soc.forensics.memory()).length);
  solution: |
    type Mem = ReturnType<typeof soc.forensics.memory>;

    function navbat(mem: Mem): { pid: number; name: string; daraja: string }[] {
      const listed = new Set(mem.pslist.map((p) => p.pid));
      const out: { pid: number; name: string; daraja: string; ball: number }[] = [];
      for (const p of mem.psscan) {
        if (p.exited) continue;
        let ball = 0;
        if (!listed.has(p.pid)) ball += 2;
        if (mem.connections.some((c) => c.pid === p.pid && c.state === "ESTABLISHED" && !c.remote.startsWith("10."))) ball += 1;
        if (mem.regions.some((r) => r.pid === p.pid && r.protect === "PAGE_EXECUTE_READWRITE" && !r.file)) ball += 1;
        if (ball === 0) continue;
        out.push({ pid: p.pid, name: p.name, ball, daraja: ball >= 3 ? "yuqori" : ball === 2 ? "o'rta" : "past" });
      }
      return out.sort((a, b) => b.ball - a.ball || a.pid - b.pid).map(({ pid, name, daraja }) => ({ pid, name, daraja }));
    }

    console.log(navbat(soc.forensics.memory()).length);
  solutionNotes: |
    - Tugagan process navbatga tushmaydi: u qoldiq yozuv, lekin hisobotda alohida ko'rsatiladi.
    - Ball tartibni belgilaydi, hukm chiqarmaydi: `chrome.exe` ikki belgi oldi, lekin sababi JIT bo'lishi mumkin.
    - Ichki manzilga ulanish ball bermaydi, chunki bu modelda ichki trafik oddiy; real tizimda ichki lateral ulanishlar alohida tekshiriladi (50-dars).
    - Ballar va chegaralar kursning o'quv modeli, standart emas.
  checklist:
    - "tugagan process chiqarilmaydi"
    - "belgisiz process natijada yo'q"
    - "ichki manzilga ulanish ball bermaydi"
    - "tartib ball, keyin pid bo'yicha"
---

## Muammo

Seshanba, soat 11:00. EDR `ws-122` dan `powershell.exe` boshqa process'ga yozayotganini ko'rsatdi. Diskda shubhali fayl yo'q, antivirus jim. Administrator "qayta yuklab qo'yaylik, o'tib ketadi" deydi. Shu paytda stansiyani qayta yuklash dalilning eng qimmatli qismini yo'q qiladi: ishlab turgan process'lar, ochiq ulanishlar va faqat xotirada mavjud bo'lgan kod qayta yoqilgandan keyin tiklanmaydi.

Ikkinchi xato teskari tomonda. Tahlilchi xotira nusxasini oldi, vositani ishga tushirdi va birinchi g'alati qatorni ko'rib "rootkit" deb yozdi. Aslida o'sha qator brauzerning oddiy xulqi yoki nusxa olish paytidagi nomuvofiqlik edi. Xotira tahlili boy, lekin shovqinli manba: har belgi savol, javob emas.

## Asosiy g'oya

### Nega xotira

95-darsda volatility tartibi bor edi: avval tez yo'qoladigan narsa olinadi. NIST SP 800-86 (5.2.1) bir necha amaliy qoidani beradi: volatile ma'lumotni faqat o'chirilmagan va qayta yuklanmagan tizimdan yig'ish mumkin, odam yoki tizimning har harakati uni o'zgartiradi, RAM nusxasini olayotgan vosita esa iloji boricha kichik iz qoldirsin, chunki nusxalashning o'zi ham xotirani o'zgartiradi. Shu sababli "olamizmi yoki yo'q" qarorining mezonlari oldindan yozib qo'yiladi.

Xotirada boshqa joyda ko'rinmaydigan narsalar bor:

| Narsa | Nega muhim |
|---|---|
| Process tuzilmalari, ota-bola bog'i, buyruq satri | qaysi dastur nimani ishga tushirgani |
| Tarmoq obyektlari (ulanish, port) | qaysi process qayerga gaplashayotgani |
| Yuklangan modullar va xotira sohalari | diskda izi yo'q kod |
| Parol, token, ochiq hujjat bo'laklari | xavfli ma'lumot, kirishni cheklash shart |

Ayniqsa process injection (ATT&CK T1055): kod boshqa tirik process'ning manzil fazosida bajariladi, shuning uchun disk va process ro'yxatida odatiy dastur ko'rinadi. ATT&CK uni Privilege Escalation va Stealth taktikalariga qo'yadi.

### Olish va tahlil ikki alohida ish

Volatility 3 xotirani **olmaydi**: hujjatdagi Windows qo'llanmasi nusxani boshqa vosita (masalan WinPmem yoki FTK Imager) bilan olishni aytadi. Volatility tayyor faylni o'qiydi. Jonli javob rejasida shuning uchun vosita, uni ishga tushirish huquqi, saqlash joyi (kamida RAM hajmidek bo'sh joy) va hash qadami oldindan sinalgan bo'lishi kerak. Virtual mashinada hypervisor darajasidagi snapshot mehmon tizimga kam tegadi, lekin u ham o'z farqlariga ega va sizning platformangizda qanday ishlashini hujjatdan tekshiring.

Olish paytida kamida quyidagilar yozib boriladi, chunki keyin hech kim ularni eslab qolmaydi:

| Yozuv | Nega kerak |
|---|---|
| Host, operatsion tizim va yadro versiyasi | to'g'ri symbol table tanlash |
| Boshlanish va tugash vaqti (UTC) | smear oynasi va timeline |
| Vosita, versiya, ishga tushirgan akkaunt | tahlilchi qoldirgan izni hujum izidan ajratish |
| Fayl hajmi va SHA-256 | nusxa o'zgarmaganini ko'rsatish |

Uchinchi qator ko'p unutiladi: olish vositasining o'zi process va drayver sifatida dumpda va loglarda ko'rinadi. Uni oldindan yozib qo'ymasangiz, boshqa tahlilchi uni shubhali dastur deb topib vaqt yo'qotadi.

Tahlil himoyachi buyruqlari ko'rinishida (nusxa ustida, original emas):

```bash
sha256sum mem.raw
python3 vol.py -f mem.raw windows.pslist
python3 vol.py -f mem.raw windows.psscan
python3 vol.py -f mem.raw windows.netscan
python3 vol.py -f mem.raw windows.malware.malfind
```

Natija ko'rinishi vosita versiyasiga bog'liq: Volatility 3 da ba'zi plaginlar `windows.malware.` bo'limiga ko'chirilgan, eski nomlar "deprecated" deb belgilangan. Windows tahlili uchun vosita kerakli belgilar faylini (symbol table) odatda Microsoft serveridan yuklab oladi, shuning uchun tarmoqsiz tahlil stansiyasida ularni oldindan tayyorlang.

## Chuqurroq: ro'yxatlarni solishtirish

### Process: ikki qarash

Xotira tahlilining asosiy usuli bitta savolni ikki yo'l bilan so'rash. `windows.pslist` operatsion tizim yuritadigan process ro'yxatidan o'qiydi. `windows.psscan` esa xotirani process tuzilmalariga o'xshash bo'laklar uchun skanerlaydi, ro'yxatga tayanmaydi. `windows.malware.psxview` bir necha usulning natijasini yonma-yon ko'rsatadi.

| Holat | Mumkin sabab |
|---|---|
| Ikkalasida bor | oddiy process |
| Faqat `psscan`, tugash vaqti bor | tugagan process'ning qoldiq yozuvi |
| Faqat `psscan`, tugash vaqti yo'q | yashirishga urinish, smear yoki buzilgan yozuv |
| `pslist` da bor, ota process yo'q | ota tugagan bo'lishi mumkin; buyruq satri va vaqtni tekshiring |

### Modullar

Windows process o'ziga yuklangan modullarni uch xil ro'yxatda yuritadi (yuklash, ishga tushirish va xotira tartibi). `windows.malware.ldrmodules` har xotira sohasidagi faylni shu uch ro'yxat bilan solishtiradi va `InLoad`, `InInit`, `InMem` ustunlarida ko'rsatadi. Fayl xotirada bor, lekin ro'yxatlarda yo'q bo'lsa, bu tekshirishga sabab. Hukm emas: yuklash usuli va smear ham shunday ko'rinishi mumkin.

### Ulanishlar va buyruq satri

`windows.netscan` xotirani tarmoq obyektlari uchun skanerlaydi va ulanishni PID bilan bog'laydi. Skaner bo'lgani uchun u allaqachon yopilgan ulanish qoldiqlarini ham ko'rsatishi mumkin. Shuning uchun holat (`ESTABLISHED`, `CLOSED`) va vaqtni o'qing, manzilni esa proxy yoki flow logida qidiring (17-dars). Logda ham shu manzil va vaqt bo'lsa, ikki mustaqil manba bir-birini tasdiqlaydi.

`windows.cmdline` process'ning buyruq satrini, `windows.dlllist` esa yuklangan modullar ro'yxatini ko'rsatadi. Bu ma'lumot process xotirasidan o'qiladi, ya'ni process'ning o'zi nazorat qiladigan joydan: bo'sh yoki g'alati buyruq satri ham belgi, lekin unga yakka o'zi tayanmang. Sysmon yoki audit logidagi process yaratilishi yozuvi (15 va 13-darslar) alohida, tashqarida saqlangan manba sifatida qimmatroq.

### `malfind` va RWX

`windows.malware.malfind` hujjatdagi ta'rifga ko'ra potentsial inject qilingan kod bo'lishi mumkin bo'lgan process xotira sohalarini ro'yxatlaydi. Amalda e'tibor tortadigani bajarish ruxsati bor, lekin diskdagi faylga bog'lanmagan yoki o'zgartirilgan sohalar. Brauzer va .NET kabi muhitlar JIT tufayli shunday sohalarni qonuniy yaratadi. Shuning uchun sohaning boshidagi baytlar, egasi bo'lgan process va boshqa dalillar birga ko'riladi.

### Smear

Jonli tizimdan nusxa olish vaqt oladi va shu payt ichida sahifalar o'zgarib turadi. Natijada tuzilmalarning turli qismi turli lahzaga tegishli bo'ladi: ro'yxatda ko'rsatkich bor, ko'rsatilgan narsa esa allaqachon o'zgargan. Bu **smear**. U yolg'on "yashirin" va yolg'on "yo'qolgan" natijalar beradi. Yakuniy xulosada dump qancha vaqtda va qaysi vosita bilan olinganini yozing.

```mermaid
flowchart LR
  A["Ishlayotgan host"] -->|"olish vositasi"| B["mem.raw + SHA-256"]
  B --> C["pslist va psscan"]
  B --> D["netscan"]
  B --> E["malfind va ldrmodules"]
  C --> F["belgilar navbati"]
  D --> F
  E --> F
  F --> G["disk, EDR, tarmoq bilan tasdiqlash"]
```

### Natijani tasdiqlash

Xotiradagi har belgi uchun boshqa manbadan javob izlanadi. Tasdiq va rad etish mezonini tahlildan **oldin** yozish foydali, aks holda har natija "ha" bo'lib ko'rinadi (8-dars):

| Xotira belgisi | Tasdiqlaydigan dalil | Shubhani kamaytiradigan dalil |
|---|---|---|
| Ro'yxatda yo'q process | EDR'da yaratilish yozuvi, diskda noma'lum fayl | tugash vaqti, takroriy dumpda yo'qligi |
| Tashqi ulanish | DNS, proxy va flow logida shu manzil | ma'lum yangilanish xizmati va jurnaldagi egasi |
| Faylsiz RWX soha | boshqa process'dan yozish yozuvi, sohadagi bajariladigan tuzilma | JIT ishlatadigan dastur, sohada ma'lum imzoli modul kodi |
| Ro'yxatlardan tashqari modul | fayl hash'i va imzosi noma'lum | ishlab chiqaruvchi imzosi, boshqa hostlarda ham bir xil |

Bir nechta stansiyada bir xil natija chiqsa, u umumiy dasturga xos bo'lishi mumkin. Taqqoslash uchun toza, shu rolli host'ning dumpi juda foydali.

### Linux xotirasi

Volatility 3 Linux uchun ham `linux.pslist`, `linux.pstree`, `linux.bash` va `linux.malware.malfind` kabi plaginlarga ega. Farq shundaki, Linux yadrosi uchun symbol table distributiv va yadro versiyasiga mos tayyorlanishi kerak. Serverlar parkingizdagi yadro versiyalari ro'yxati va tayyor symbol'lar hodisadan oldin kerak bo'ladi, hodisa paytida tayyorlash soatlab vaqt oladi.

## Misol: kichik xotira modeli

> **Ta'lim maqsadida.** Process injection izi bu yerda sintetik model sifatida berilgan; xotira parol va xatni saqlaydi, uni faqat vakolat doirasida oling (O'RQ-547, 10 va 19-moddalar, kurs talqini). Zararli dastur ishlatish Jinoyat kodeksining 278-6-moddasi (Zarar keltiruvchi dasturlar) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

`soc.forensics.memory()` real dump emas: to'rtta ro'yxatdan iborat o'quv modeli (`pslist`, `psscan`, `connections`, `regions`), stansiya `ws-122` (10.20.10.122). Real vosita natijalarida yuzlab process va minglab sohalar bo'ladi.

### Ikki ro'yxat farqi

```soc run
const mem = soc.forensics.memory();
const listed = new Set(mem.pslist.map((p) => p.pid));
const byPid = new Map(mem.psscan.map((p) => [p.pid, p]));
console.log(`nusxa: ${mem.taken}, pslist ${mem.pslist.length}, psscan ${mem.psscan.length}`);
soc.table(mem.psscan.map((p) => ({
  pid: p.pid, ota: byPid.get(p.ppid)?.name ?? `yo'q (${p.ppid})`, nom: p.name,
  yaratilgan: p.created.slice(11, 19), royxat: listed.has(p.pid) ? "bor" : "YO'Q",
  tugagan: p.exited?.slice(11, 19) ?? "-",
})), ["pid", "ota", "nom", "yaratilgan", "royxat", "tugagan"]);
```

```text
nusxa: 2026-03-03T06:00:00Z, pslist 7, psscan 9
 pid  | ota            | nom             | yaratilgan | royxat | tugagan
------+----------------+-----------------+------------+--------+----------
 4    | yo'q (0)       | System          | 02:00:00   | bor    | -
 612  | System         | services.exe    | 02:00:09   | bor    | -
 900  | services.exe   | svchost.exe     | 02:00:11   | bor    | -
 3100 | yo'q (2900)    | explorer.exe    | 04:01:00   | bor    | -
 4212 | explorer.exe   | WINWORD.EXE     | 05:16:00   | bor    | -
 4388 | WINWORD.EXE    | powershell.exe  | 05:16:05   | bor    | -
 5120 | explorer.exe   | chrome.exe      | 05:40:00   | bor    | -
 4510 | powershell.exe | yangilovchi.exe | 05:16:21   | YO'Q   | -
 4020 | explorer.exe   | notepad.exe     | 05:02:00   | YO'Q   | 05:05:00
```

Ikki qator ro'yxatda yo'q. `notepad.exe` ning tugash vaqti bor: bu oddiy qoldiq. `yangilovchi.exe` esa tugamagan, ota process'i `powershell.exe`, uni esa `WINWORD.EXE` ishga tushirgan. Zanjirning o'zi (ofis dasturi, keyin skript muhiti, keyin noma'lum dastur) ro'yxat farqidan ham kuchliroq belgi (53-dars). `explorer.exe` ning otasi ro'yxatda yo'qligi shubha emas: uni ishga tushirgan process ko'pincha tugab bo'lgan bo'ladi.

### Ulanish va sohalarni bog'lash

```soc run
const a = soc.forensics.analyzeMemory(soc.forensics.memory());
console.log("Ulanishlar:");
soc.table(a.connections.map((c) => ({ pid: c.pid, process: c.process ?? "topilmadi", remote: c.remote, holat: c.state })));
console.log("Ro'yxatsiz process'ga tegishli:", a.orphanConnections.map((c) => `${c.pid} -> ${c.remote}`).join(", "));
console.log("Faylsiz RWX sohalar:");
soc.table(a.rwx.map((r) => ({ pid: r.pid, process: r.process, start: r.start })));
```

```text
Ulanishlar:
 pid  | process         | remote           | holat
------+-----------------+------------------+-------------
 4510 | yangilovchi.exe | 203.0.113.45:443 | ESTABLISHED
 5120 | chrome.exe      | 203.0.113.70:443 | ESTABLISHED
 6004 | topilmadi       | 10.20.10.10:445  | CLOSED
Ro'yxatsiz process'ga tegishli: 6004 -> 10.20.10.10:445
Faylsiz RWX sohalar:
 pid  | process        | start
------+----------------+----------
 4388 | powershell.exe | 0x1f0000
 5120 | chrome.exe     | 0x2a0000
```

Endi manzara birlashadi. `yangilovchi.exe` 203.0.113.45:443 ga ochiq ulanishga ega. `powershell.exe` va `chrome.exe` ichida faylsiz bajariladigan soha bor, lekin ma'nosi har xil: birinchisi shubhali zanjirning bir bo'g'ini, ikkinchisi esa JIT bilan izohlanishi mumkin. 6004 raqamli process ikkala ro'yxatda ham yo'q, faqat `dc01` ga (10.20.10.10) yopilgan SMB ulanishi qolgan: tugagan process izi bo'lishi mumkin, domain controller logi bilan tekshiriladi.

Tahlilchi xulosaga shunday yozadi: "`ws-122` xotirasida (olingan 06:00:00 UTC) pslist'da yo'q `yangilovchi.exe` (PID 4510) 203.0.113.45:443 ga ulangan. Buning sababi yashirish yoki smear bo'lishi mumkin; disk fayli, EDR va proxy logi bilan tekshirilmoqda". "Rootkit topildi" deb yozilmaydi.

### Mashq: belgilardan navbat

Bitta process'da bir nechta belgi yig'ilsa, u oldinda tekshiriladi. Starter hammasini "past" deb beradi.

```soc run
type Mem = ReturnType<typeof soc.forensics.memory>;

function navbat(mem: Mem): { pid: number; name: string; daraja: string }[] {
  // TODO: tugagan process chiqmasin, belgilarni ball qilib daraja bering
  return mem.psscan.map((p) => ({ pid: p.pid, name: p.name, daraja: "past" }));
}

console.log(navbat(soc.forensics.memory()).length);
```

```soc test
const base = soc.forensics.memory();
const one = (pid: number, mem: Mem) => navbat(mem).find((x) => x.pid === pid);
check("ro'yxatda yo'q va tashqariga ulangan process yuqorida", () => navbat(base)[0].pid === 4510 && one(4510, base)!.daraja === "yuqori");
check("tugagan process navbatga tushmaydi", () => one(4020, base) === undefined);
check("belgisiz process navbatda yo'q", () => one(612, base) === undefined && one(3100, base) === undefined);
check("chrome ikki belgi bilan o'rta", () => one(5120, base)!.daraja === "o'rta");
check("faqat bitta belgi past", () => one(4388, base)!.daraja === "past");
check("ichki manzilga ulanish ball bermaydi", () => one(900, { ...base, connections: [...base.connections, { pid: 900, local: "10.20.10.122:50000", remote: "10.20.10.10:445", state: "ESTABLISHED" }] }) === undefined);
```

## Qachon qo'llamaslik kerak

**Har alertda dump olish.** Nusxa katta, sekin va ichida xodimlar parollari bo'lishi mumkin. Mezon yozing: disk va telemetriya javob bermaydigan, faol ulanish yoki faylsiz kod shubhasi bor holatlar.

**Allaqachon qayta yuklangan host'dan dump kutish.** Kerakli holat yo'qolgan. Disk, log va pagefile'ga o'ting va "xotira olinmadi" deb cheklovga yozing.

**Ishlab chiqarish serverida sinalmagan vositani ishga tushirish.** Drayver darajasidagi vosita tizimni to'xtatib qo'yishi mumkin. Sinov, ruxsat va tiklash rejasi kerak.

**Bitta plagin natijasiga hukm.** `malfind` va ro'yxat farqi saralash vositasi. Tasdiq disk, EDR, tarmoq va log orqali keladi.

**Dumpni ehtiyotsiz tashish.** U sirlar to'plami: shifrlang, kirishni cheklang, saqlash muddati tugagach yo'q qiling va custody'ga yozing.

## Amalda nima qilish kerak

- Jonli javob rejasiga xotira olish qadamini, vositani va mezonni yozing; yiliga kamida bir marta sinab ko'ring.
- Volatile ma'lumotni avval oling, keyin containment (86-dars); host'ni tarmoqdan ajratish xotirani saqlaydi, lekin ochiq ulanishlar uzilishi mumkin; o'chirish esa hammasini yo'q qiladi.
- Dump uchun SHA-256, vaqt, vosita, versiya va olish davomiyligini yozing.
- `pslist` va `psscan` farqini, ulanishlarni va modul ro'yxatlarini birga ko'ring.
- Har belgi yoniga muqobil izoh (JIT, smear, tugagan process) va uni rad etadigan dalilni yozing.

## Xulosa

- Xotira faqat o'chirilmagan tizimdan olinadi; qayta yuklash uni yo'q qiladi, olishning o'zi esa bir oz o'zgartiradi.
- Volatility 3 nusxani olmaydi, faqat tahlil qiladi; olish vositasi oldindan sinaladi.
- Ro'yxatlar farqi (pslist, psscan, ldrmodules) tekshirishga sabab, hukm emas: smear va qoldiq yozuvlar bor.
- RWX soha JIT'da ham uchraydi; kuchli dalil bir nechta belgi va ota-bola zanjiri birga kelganda paydo bo'ladi.
- Dump parol va shaxsiy ma'lumotga to'la: hash, custody va cheklangan kirish majburiy.
