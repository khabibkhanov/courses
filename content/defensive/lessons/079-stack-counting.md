---
n: 79
slug: stack-counting
title: "Hunting amaliyoti: stack counting va noyob qiymatlar"
summary: "Qiymatlarni sanab eng kam uchraganidan boshlash: stack counting va least frequency. Buyruq satrini normallashtirish, hosts bo'yicha tarqalish, ota-bola juftligi va nom bilan yo'lni ajratish (masquerading, T1036.005). Laboratoriyada jarayon hodisalari ustida ov va noyob = yomon emasligi."
duration: 45
sources:
  - id: peak-framework
    note: "Baseline ovi: ma'lumot lug'ati, taqsimotlarni ko'rish, outlier'larni stack counting bilan tekshirish; g'ayrioddiy har doim zararli emasligi (Splunk PEAK maqolalari)"
  - id: mitre-ttp-hunting
    note: "Kam uchraydigan xulqning aniqlashdagi qiymati, tizim egalari bilan zararsiz faoliyat baseline'i va yig'ish bo'shliqlari"
  - id: attack-t1036
    note: "Masquerading va T1036.005: qonuniy nom yoki joyga o'xshatish (taktika: Stealth)"
  - id: sqrrl-hunting
    note: "Stack counting yangi zararli naqshlarni topish usuli sifatida"
quiz:
  - q: "Stack counting'da nega ro'yxat eng kam uchragan qiymatdan o'qiladi?"
    options:
      - "Kam uchragan har qanday qiymat zararli, shuning uchun ro'yxat boshi tayyor incidentlar ro'yxati"
      - "Ko'p uchragan qiymatlar hech qachon zararli bo'lmaydi, shuning uchun ularni o'qish shart emas"
      - "SIEM kam uchragan qiymatlarnigina indekslaydi, ko'p uchraganlari so'rovni sekinlashtiradi"
      - "Takrorlanadiganlar odatda ish odati; kam va g'alatilari tekshirishga eng arzon nomzod"
    answer: 3
    explain: "Kamlik zararni isbotlamaydi va ko'plik tozalikni kafolatlamaydi. Bu tekshirish tartibi: odam vaqti cheklangan, shuning uchun eng kam tushuntirilgan qiymatlardan boshlanadi."
  - q: "`svchost.exe` 91 marta uchradi. Nega nom bo'yicha stack masqueradingni ko'rmasligi mumkin?"
    options:
      - "Sysmon jarayon hodisasida faqat fayl nomini yozadi va soxta nusxaning joyini bilib bo'lmaydi"
      - "Soxta nusxa qonuniy nom bilan bir guruhga tushadi; yo'l bo'yicha sanash uni ajratadi"
      - "svchost.exe 30 hostda uchragani uchun uning har qanday nusxasi baseline'ga kirgan hisoblanadi"
      - "Stack counting faqat tarmoq loglaridagi manzillarga mo'ljallangan, jarayon nomlariga emas"
    answer: 1
    explain: "Masquerading aynan nomga ishonchni ishlatadi. Guruhlash kaliti nima bo'lsa, ko'r nuqta ham shunga bog'liq."
  - q: "Buyruq satrida har ishga tushishda yangi GUID bor. Normallashtirmasdan stack qilsangiz nima bo'ladi?"
    options:
      - "Har biri noyob ko'rinib, ro'yxat boshini zararsiz shovqin egallab oladi"
      - "Hech narsa o'zgarmaydi: stack counting bunday qismlarni o'zi e'tiborsiz qoldiradi"
      - "Bir xil dastur qiymatlari bitta qatorga yig'ilib, noyobi yashirinadi"
      - "count o'zgaradi, lekin ro'yxat boshi o'sha-o'sha qoladi"
    answer: 0
    explain: "O'zgaruvchan qismlar bir xil dasturni yuzlab qiymatga bo'ladi. Ortiqcha normallashtirish esa farqlarni yo'qotadi, shuning uchun qoida tanlanganini hujjatlang."
  - q: "Qiymat 1 ta emas, 5 ta hostda bir xil va bir necha daqiqa ichida paydo bo'lgan yangi servis. Faqat `count` ga qarab ro'yxatni kesish nimani yo'qotadi?"
    options:
      - "Hech narsani: besh hostda uchragan servis ish tizimi, demak u allaqachon baseline qismi"
      - "Faqat birinchi ko'rilgan vaqtni, chunki tarqalish darajasi count ustunidan to'liq ko'rinadi"
      - "Tarqalayotgan narsani: noyob emas, lekin yangi va qisqa vaqtda bir nechta hostga tushgan"
      - "Faqat servisni o'rnatgan akkaunt nomini, servis fayli va vaqti esa ro'yxatda qoladi"
    answer: 2
    explain: "Kam uchrash bitta mezon. Yangilik va tarqalish tezligi alohida o'qiladi, aks holda lateral movement izi o'rtacha sondan yashirinib qoladi."
  - q: "Stack'da noyob `diskcheck.exe` bitta administrator hostida topildi. Birinchi to'g'ri qadam?"
    options:
      - "Hostni darhol tarmoqdan uzish, chunki administrator hostidagi noyob fayl kritik xavf demakdir"
      - "Ota process, yo'l, imzo, akkaunt va egasini tekshirib, keyin baseline yoki eskalatsiya"
      - "Faylni o'chirib, keyingi ovda shu nom yana chiqsa incident ochib tergovni boshlash"
      - "Bitta hostda bir marta ishlagani uchun uni tasodif deb hisoblab, e'tiborsiz qoldirish"
    answer: 1
    explain: "Noyob qiymat - savol, javob emas. Kontekst yig'ilmaguncha hukm ham, e'tiborsizlik ham erta."
  - q: "Baseline ovida ma'lum zararsiz noyob qiymatlarni yozib qo'yishdan maqsad?"
    options:
      - "Shu qiymatlar bo'yicha barcha detection alertlarini muddatsiz o'chirib, navbatni yengillatish"
      - "Ro'yxatni uzaytirib, rahbariyatga ov hajmi va tekshirilgan qiymatlar sonini ko'rsatish"
      - "Qayta tergamaslik, lekin har yozuvga egasi va sababini qo'shib, muddatida qayta ko'rish"
      - "Ularni bir marta tasdiqlab, keyingi ovlarda stack natijasidan butunlay va abadiy chiqarish"
    answer: 2
    explain: "Ma'lum zararsizlar ro'yxati baseline'ning qismi. Egasiz va sababsiz istisno keyin ko'r nuqtaga aylanadi."
task:
  title: "Yo'l bo'yicha stack va nom bilan yo'lning mos kelmasligi"
  prompt: |
    `stackByPath(events)` funksiyasini yozing. Har hodisada `host` va `data.Image` (to'liq Windows yo'li) bor.

    Har yo'lni kichik harfga o'tkazing va `\users\<nom>\` qismidagi nomni `<user>` bilan almashtiring. Har guruh uchun `{ path, count, hosts, masq }` qaytaring: `count` - hodisalar soni, `hosts` - turli hostlar soni, `masq` - fayl nomi `svchost.exe` yoki `lsass.exe` bo'lsa, lekin yo'l `c:\windows\system32\<nom>` bo'lmasa `true`.

    Saralash: avval `masq` bo'lganlar, keyin `hosts` bo'yicha o'sish, keyin `count` bo'yicha o'sish, oxirida `path` alifbo tartibida.
  lang: ts
  starter: |
    type Ev = { host?: string; data: Record<string, unknown> };
    type Row = { path: string; count: number; hosts: number; masq: boolean };

    function stackByPath(events: Ev[]): Row[] {
      // TODO: yo'lni normallashtiring, hostlarni sanang, nom va joyni solishtiring
      const m = new Map<string, number>();
      for (const e of events) {
        const name = String(e.data.Image).split("\\").pop()!;
        m.set(name, (m.get(name) ?? 0) + 1);
      }
      return [...m].map(([path, count]) => ({ path, count, hosts: 0, masq: false })).sort((a, b) => a.count - b.count);
    }

    const d = soc.day({ date: "2026-03-02", days: 3, seed: 7, scenarios: ["phishing-endpoint"] });
    console.log(stackByPath(d.of("sysmon").filter((e) => e.data.EventID === 1)).slice(0, 3));
  solution: |
    type Ev = { host?: string; data: Record<string, unknown> };
    type Row = { path: string; count: number; hosts: number; masq: boolean };
    const SYSTEM = ["svchost.exe", "lsass.exe"];

    function stackByPath(events: Ev[]): Row[] {
      const m = new Map<string, { count: number; hosts: Set<string> }>();
      for (const e of events) {
        const path = String(e.data.Image).toLowerCase().replace(/(\\users\\)[^\\]+/, "$1<user>");
        const g = m.get(path) ?? { count: 0, hosts: new Set<string>() };
        g.count++;
        g.hosts.add(e.host ?? "");
        m.set(path, g);
      }
      return [...m]
        .map(([path, g]) => {
          const name = path.split("\\").pop()!;
          const masq = SYSTEM.includes(name) && path !== `c:\\windows\\system32\\${name}`;
          return { path, count: g.count, hosts: g.hosts.size, masq };
        })
        .sort((a, b) => Number(b.masq) - Number(a.masq) || a.hosts - b.hosts || a.count - b.count || a.path.localeCompare(b.path));
    }

    const d = soc.day({ date: "2026-03-02", days: 3, seed: 7, scenarios: ["phishing-endpoint"] });
    console.log(stackByPath(d.of("sysmon").filter((e) => e.data.EventID === 1)).slice(0, 3));
  solutionNotes: |
    - Kalit sifatida to'liq yo'l olinadi: nom bo'yicha guruhlash soxta nusxani qonuniylar ichiga yashiradi.
    - Faqat foydalanuvchi katalogi umumlashtiriladi; `System32` kabi nomdagi raqamlar saqlanadi.
    - `hosts` to'plam orqali sanaladi: bitta hostda ming marta ishlash tarqalish emas.
    - `masq` - nomzod belgisi. Ro'yxat qisqa va o'quv uchun; imzo va hash tekshiruvini almashtirmaydi.
  checklist:
    - "yo'l kichik harfda va foydalanuvchi nomi umumlashtirilgan"
    - "hosts turli hostlar soni"
    - "masq faqat tizim nomi boshqa joyda bo'lsa"
    - "saralash: masq, hosts, count, path"
---

## Muammo

Avtopark MChJ'ning 30 ish stansiyasi uch kunda jarayon yaratilishi haqida yuzlab yozuv yozadi. Tahlilchi Z. Hamidovaga ov topshirildi: "endpointda nimadir g'alati bormi?" U 784 satrni yuqoridan pastga o'qiy boshlaydi va yarim soatda `chrome.exe`, `excel.exe`, `dispatch.exe` takrorlanishini ko'rib charchaydi. G'alati narsa ro'yxatning o'rtasida, o'sha takrorlar orasida yotibdi.

Muammo vaqt emas, tartib. Ma'lumotni hodisa bo'yicha emas, **qiymat bo'yicha** ko'rish kerak: qaysi dastur, qaysi buyruq, qaysi ota-bola juftligi necha marta va nechta hostda uchragan. Shunda 784 satr o'nlab qatorga aylanadi va eng kam uchragani eng tepada turadi.

## Asosiy g'oya

### Stack counting

**Stack counting** - bitta maydon (yoki maydonlar birikmasi) qiymatlarini sanash va tartiblash. Ovda ko'pincha o'sish tartibida o'qiladi: **least frequency of occurrence**, ya'ni eng kam uchraganlar oldin. Sqrrl hunting hujjati stack counting'ni yangi zararli naqshlarni topish usullari qatorida sanaydi, PEAK'ning baseline ovi ham outlier'larni tekshirishda uni keltiradi.

Mantiq: tashkilotda ko'p hostda bir xil takrorlanadigan narsa odatda ish tizimi. Hujumchi qoldirgan iz esa odatda kam sonli hostda va kam marta paydo bo'ladi. MITRE'ning TTP asosidagi usuli ham kam uchraydigan xulqni aniqlash uchun foydaliroq deb hisoblaydi. Lekin bu ikki tomonga ham qonun emas: noyob qiymat ko'pincha zararsiz, zararli qiymat esa ko'p bo'lishi mumkin.

### Baseline ovining tartibi

PEAK'ning baseline ovi bo'yicha maqolasi bosqichlari:

1. Ma'lumot manbasini tanlash, maydonlarni va mavjud detection'larni o'rganish.
2. Doira: o'xshash tizimlarni guruhlab, har guruhni alohida baseline qilish (30-90 kun atrofida ma'lumot bilan).
3. Ma'lumot lug'ati: maydon, turi, qiymatlar ma'nosi.
4. Taqsimotlarni ko'rish: top qiymatlar, noyob soni (cardinality), o'rtacha.
5. Outlier'larni stack counting, z-score (29-dars) yoki ML bilan topib, zararli yoki zararsizligini aniqlash.
6. Yig'ish va parsing bo'shliqlarini yozish.
7. Natijani saqlash: baseline, ma'lum zararsiz outlier'lar, kerak bo'lsa detection.

Ikkinchi qadam muhim. Dispetcher va backend dasturchi hostlarini bitta yig'mada sanasangiz, dasturchining odatiy vositalari "noyob" bo'lib chiqadi.

```mermaid
flowchart LR
  A["Hodisalar"] --> B["Kalit tanlash: nom, yo'l, juftlik"]
  B --> C["Normallashtirish"]
  C --> D["count va hosts bo'yicha sanash"]
  D --> E["Eng kam uchraganini tekshirish"]
  E -->|"zararsiz"| F["Baseline: egasi va sababi"]
  E -->|"shubhali"| G["Triage"]
```

## Chuqurroq: kalit, normallashtirish va o'lchovlar

### Kalitni tanlash natijani belgilaydi

| Kalit | Ko'radi | Yo'qotadi |
|---|---|---|
| Fayl nomi | Ma'lum bo'lmagan dasturlar | Boshqa joydagi soxta nusxa |
| To'liq yo'l | Joyi g'alati dastur | Har foydalanuvchida boshqa yo'lli qonuniy dastur noyob ko'rinadi |
| Buyruq satri | G'alati argumentlar | O'zgaruvchan qiymatlar shovqini |
| Ota va bola juftligi | G'alati ishga tushirilish | Bir xil juftlikdagi yomon argumentlar |
| Qiymat va `hosts` | Tarqalish darajasi | Bitta hostdagi ko'p takror ma'nosi |

Bitta kalit yetmaydi. Amalda ikki-uchtasi ketma-ket ishlatiladi.

### Normallashtirish

Buyruq satrida GUID, foydalanuvchi nomi, IP va raqam har safar boshqa. Ularni belgiga almashtirmasangiz, bitta dastur yuzlab noyob qiymatga bo'linadi. `soc.intel.hunt.normalizeCmd` kichik harfga o'tkazadi va GUID, IP, uzun hex, foydalanuvchi katalogi va sonlarni belgi bilan almashtiradi.

Narxi bor: u har sonni almashtiradi, shuning uchun `System32` ham `system<n>` bo'ladi, `Office16` ham `office<n>`. Farqi sonda bo'lgan ikki qiymat birlashib ketadi. Real loyihada normallashtirish qoidalarini maydon bo'yicha yozing va natijada asl namunani saqlang.

### Kam uchrash - bitta o'lchov xolos

- **Count**: necha marta.
- **Hosts** (prevalence): nechta hostda. 1000 marta bitta hostda va 1000 marta 30 hostda - boshqa narsa.
- **First seen**: qachon birinchi paydo bo'lgan. Kecha paydo bo'lgan narsa uch yil ishlayotganidan boshqacha o'qiladi.
- **Tarqalish tezligi**: bir necha daqiqada bir nechta hostga tushgan bo'lsa, soni o'rtacha bo'lsa ham e'tibor kerak.

### Maxraj va taqqoslash davri

"3 marta uchradi" degan son maxrajsiz hech narsa demaydi. Jadval yoniga doirani yozing: nechta host, qaysi rollar, qaysi kunlar va nechta hodisa. 30 hostdan 3 tasida uchragan vosita 3 hostlik doirada hamma joyda bor narsaga aylanadi.

Taqqoslash davri ham tanlov. Stack faqat joriy kunlar ichida qilinsa, o'tgan yildan beri har chorakda bir marta ishlaydigan hisobot skripti "noyob" ko'rinadi. Stack oldingi davr bilan solishtirilsa, "yangi" va "kam" ajraladi: yangi qiymat tarixda umuman yo'q, kam qiymat tarixda bor, lekin siyrak. Birinchisi ovda odatda oldinroq ko'riladi. Davr ichida hodisa bo'lib o'tgan bo'lsa, u baseline'ga "normal" bo'lib kirib ketmasligi uchun tasdiqlangan hodisa yozuvlari baseline'dan chiqariladi.

## Chuqurroq: noyob qiymatga hukm berish

Stack ro'yxat beradi, hukmni kontekst beradi. Har nomzod uchun bir xil savollarni bir xil tartibda bering, shunda ikki tahlilchi bir natijaga keladi:

| Savol | Qayerdan | Zararsizga moyil | Shubhaga moyil |
|---|---|---|---|
| Fayl qayerda va kim yoza oladi | `Image` yo'li | Faqat administrator yozadigan katalog | Foydalanuvchi yozadigan Temp yoki profil |
| Kim ishga tushirdi | `ParentImage`, ota zanjiri | Ma'lum xizmat yoki deploy vositasi | Office hujjati, noma'lum fayl |
| Kimniki | `User`, host roli | Rolga mos | Rolga zid |
| Imzo va hash | EDR yoki inventar | Ma'lum nashriyot, inventarda bor | Imzosiz yoki inventarda yo'q |
| Qachondan beri | birinchi ko'rilgan vaqt | Oylar davomida | Yaqinda, qisqa vaqtda bir nechta hostda |
| Nima qildi | shu paytdagi tarmoq, DNS, fayl yozuvlari | Kutilgan ulanishlar | Yangi tashqi manzil, ommaviy o'qish |

Bitta ustun hukm bermaydi: ichki yangilovchi ham foydalanuvchi katalogida ishlaydi. Zararsiz deb topilsa, baseline yozuvi: qiymat, egasi, sababi, ko'rilgan sana va qayta ko'rish muddati. Shubhali bo'lsa, yozuv triage'ga o'tadi va ov davom etadi. Hal qilib bo'lmasa, "noma'lum" deb qoldiring va yetishmagan ma'lumotni ko'rsating: bu log talabi.

### Xato va ko'r nuqtalar

- **False positive**: yangilanishdan keyingi yangi yo'l, bir marta ishlatilgan diagnostika vositasi, dasturchi hostidagi build mahsulotlari.
- **False negative**: tizimning o'z vositasi bilan qilingan ish (nom va yo'l qonuniy, farq faqat argumentda), baseline davridan oldin o'rnashgan narsa.
- **Ko'r nuqta**: process yaratilishi yozilmaydigan host. Laboratoriyada Sysmon hamma ish stansiyasida bor deb olingan; amalda agent yo'q yoki to'xtagan hostlar ro'yxatini alohida chiqaring (30-dars).

## Misol: uch kunlik jarayon hodisalari

> **Ta'lim maqsadida.** Lateral movement va niqoblanish bu yerda sintetik endpoint yozuvi sifatida berilgan; ruxsatsiz bajarilsa, Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) yoki 278-6-moddasi (Zarar keltiruvchi dasturlar) doirasiga tushishi mumkin (kurs talqini). Endpoint ma'lumotini faqat vakolat doirasida yig'ing. Batafsil: 2-dars.

Laboratoriya kunlari ssenariy hodisalarini bersa ham, umumiy shovqin juda bir xil. Shuning uchun dastlabki uch blokda ikki qo'shimcha holat qo'shiladi: oltita ish stansiyasida foydalanuvchi katalogidan ishlaydigan ichki yangilovchi (zararsiz, har safar yangi sessiya GUID) va `ws-112` dagi Temp katalogidan ishga tushgan `svchost.exe` (faqat iz sifatida).

### Nom bo'yicha

```soc run
const d = soc.day({ date: "2026-03-02", days: 3, seed: 7, scenarios: ["phishing-endpoint", "lateral-ransomware"] });
const proc = (host: string, Image: string, CommandLine: string, i: number) => ({ id: `x${i}`, t: d.start + 40000 + i * 60, time: soc.time.iso(d.start + 40000 + i * 60), source: "sysmon" as const, host, data: { EventID: 1, Image, CommandLine, ParentImage: "C:\\Windows\\explorer.exe" } });
const extra = ["ws-101", "ws-102", "ws-108", "ws-109", "ws-114", "ws-120"].map((h, i) => {
  const u = soc.users.find((x) => x.workstation === h)!.user;
  const exe = `C:\\Users\\${u}\\AppData\\Local\\Avtopark\\Yangilash\\updater.exe`;
  return proc(h, exe, `${exe} --session {${String(i + 1).repeat(8)}-1111-4222-8333-444444444444}`, i);
});
extra.push(proc("ws-112", "C:\\Users\\r.ismoilov\\AppData\\Local\\Temp\\svchost.exe", "svchost.exe", 7));
const procs = [...d.of("sysmon").filter((e) => e.data.EventID === 1), ...extra];
const name = (path: unknown) => String(path).split("\\").pop()!.toLowerCase();
console.log(`jarayon hodisasi: ${procs.length}`);
soc.table(soc.intel.hunt.stack(procs, (e) => name(e.data.Image)).slice(0, 5).map((x) => ({ nom: x.value, soni: x.count, hostlar: x.hosts })));
```

```text
jarayon hodisasi: 784
 nom            | soni | hostlar
----------------+------+---------
 vssadmin.exe   | 1    | 1
 updater.exe    | 6    | 6
 powershell.exe | 55   | 6
 notepad.exe    | 91   | 28
 svchost.exe    | 91   | 30
```

`vssadmin.exe` bir marta uchradi va tepada turibdi - bu ransomware oldidan soya nusxalariga tegishli jarayon. Ikkinchi qatorda ichki yangilovchi: 6 marta, 6 hostda, ya'ni har birida bittadan. `svchost.exe` esa ro'yxatda pastda, qonuniylar bilan bir guruhda: Temp'dan ishlagan nusxa ko'rinmaydi.

### Buyruq satri: xom va normallashgan

```soc run
const d = soc.day({ date: "2026-03-02", days: 3, seed: 7, scenarios: ["phishing-endpoint", "lateral-ransomware"] });
const proc = (host: string, Image: string, CommandLine: string, i: number) => ({ id: `x${i}`, t: d.start + 40000 + i * 60, time: soc.time.iso(d.start + 40000 + i * 60), source: "sysmon" as const, host, data: { EventID: 1, Image, CommandLine, ParentImage: "C:\\Windows\\explorer.exe" } });
const extra = ["ws-101", "ws-102", "ws-108", "ws-109", "ws-114", "ws-120"].map((h, i) => {
  const u = soc.users.find((x) => x.workstation === h)!.user;
  const exe = `C:\\Users\\${u}\\AppData\\Local\\Avtopark\\Yangilash\\updater.exe`;
  return proc(h, exe, `${exe} --session {${String(i + 1).repeat(8)}-1111-4222-8333-444444444444}`, i);
});
extra.push(proc("ws-112", "C:\\Users\\r.ismoilov\\AppData\\Local\\Temp\\svchost.exe", "svchost.exe", 7));
const procs = [...d.of("sysmon").filter((e) => e.data.EventID === 1), ...extra];
const name = (path: unknown) => String(path).split("\\").pop()!.toLowerCase();
const H = soc.intel.hunt;
const raw = H.stack(procs, "CommandLine");
const norm = H.stack(procs, (e) => H.normalizeCmd(String(e.data.CommandLine)));
console.log(`qiymatlar: xom ${raw.length}, normallashgan ${norm.length}`);
console.log(`bir marta uchragan: xom ${raw.filter((x) => x.count === 1).length}, normallashgan ${norm.filter((x) => x.count === 1).length}`);
for (const x of norm.slice(0, 6)) console.log(`${x.count} marta, ${x.hosts} host | ${x.value.slice(0, 78)}`);
```

```text
qiymatlar: xom 20, normallashgan 15
bir marta uchragan: xom 10, normallashgan 4
1 marta, 1 host | "winword.exe" /n "c:\users\<user>\downloads\varaqa.docm"
1 marta, 1 host | powershell.exe -noprofile -windowstyle hidden -encodedcommand [namuna: olib ta
1 marta, 1 host | svchost.exe
1 marta, 1 host | vssadmin.exe delete shadows /all /quiet
6 marta, 6 host | c:\users\<user>\appdata\local\avtopark\yangilash\updater.exe --session <guid>
16 marta, 6 host | powershell.exe get-eventlog -logname system -newest <n>
```

Xom qiymatlarda yangilovchining oltita GUID'i oltita "noyob" qatorga bo'linadi. Normallashtirilgach, ular bitta qatorga yig'iladi va ro'yxat boshida haqiqatan tushuntirilishi kerak bo'lgan narsalar qoladi: makrosli hujjat ochilishi, `-encodedcommand` bilan yashirin PowerShell (laboratoriyada matni ataylab olib tashlangan) va soya nusxalarini o'chirish.

### Yo'l va ota-bola juftligi

```soc run
const d = soc.day({ date: "2026-03-02", days: 3, seed: 7, scenarios: ["phishing-endpoint", "lateral-ransomware"] });
const proc = (host: string, Image: string, CommandLine: string, i: number) => ({ id: `x${i}`, t: d.start + 40000 + i * 60, time: soc.time.iso(d.start + 40000 + i * 60), source: "sysmon" as const, host, data: { EventID: 1, Image, CommandLine, ParentImage: "C:\\Windows\\explorer.exe" } });
const extra = ["ws-101", "ws-102", "ws-108", "ws-109", "ws-114", "ws-120"].map((h, i) => {
  const u = soc.users.find((x) => x.workstation === h)!.user;
  const exe = `C:\\Users\\${u}\\AppData\\Local\\Avtopark\\Yangilash\\updater.exe`;
  return proc(h, exe, `${exe} --session {${String(i + 1).repeat(8)}-1111-4222-8333-444444444444}`, i);
});
extra.push(proc("ws-112", "C:\\Users\\r.ismoilov\\AppData\\Local\\Temp\\svchost.exe", "svchost.exe", 7));
const procs = [...d.of("sysmon").filter((e) => e.data.EventID === 1), ...extra];
const name = (path: unknown) => String(path).split("\\").pop()!.toLowerCase();
const byPath = soc.intel.hunt.stack(procs, (e) => String(e.data.Image).replace(/(\\Users\\)[^\\]+/, "$1<user>"));
soc.table(byPath.slice(0, 3).map((x) => ({ yol: x.value, soni: x.count, hostlar: x.hosts })));
const pairs = soc.intel.hunt.stack(procs, (e) => `${name(e.data.ParentImage)} > ${name(e.data.Image)}`);
soc.table(pairs.slice(0, 4).map((x) => ({ ota_bola: x.value, soni: x.count, hostlar: x.hosts })));
```

```text
 yol                                                          | soni | hostlar
--------------------------------------------------------------+------+---------
 C:\Users\<user>\AppData\Local\Temp\svchost.exe               | 1    | 1
 C:\Windows\System32\vssadmin.exe                             | 1    | 1
 C:\Users\<user>\AppData\Local\Avtopark\Yangilash\updater.exe | 6    | 6
 ota_bola                     | soni | hostlar
------------------------------+------+---------
 explorer.exe > svchost.exe   | 1    | 1
 whsvc.exe > vssadmin.exe     | 1    | 1
 winword.exe > powershell.exe | 1    | 1
 explorer.exe > updater.exe   | 6    | 6
```

To'liq yo'l bo'yicha (faqat foydalanuvchi katalogi umumlashtirilgan) Temp'dagi `svchost.exe` darhol ajraladi, yangilovchi esa bitta qiymatga yig'iladi. Katalog umumlashtirilmaganda u har foydalanuvchida alohida qator bo'lib, ro'yxat boshini egallar edi. Juftlik jadvali uchta savolni beradi: nega `explorer.exe` dan `svchost.exe` (odatda xizmat boshqaruvchisi `services.exe` ishga tushiradi), nega `winword.exe` dan `powershell.exe` va `whsvc.exe` nima. Masquerading bu yerda ATT&CK'ning T1036.005 (Match Legitimate Resource Name or Location) ko'rinishi: qonuniy nom, begona joy. T1036 taktikasi hozirgi versiyada Stealth.

### Kam bo'lmagan, lekin shubhali

```soc run
const d = soc.day({ date: "2026-03-02", days: 3, seed: 7, scenarios: ["lateral-ransomware"] });
const svc = d.of("windows").filter((e) => e.data.EventID === 4697);
for (const x of soc.intel.hunt.stack(svc, "ServiceFileName")) {
  const span = svc[svc.length - 1].t - svc[0].t;
  console.log(`${x.value}: ${x.count} marta, ${x.hosts} hostda, ${Math.round(span / 60)} daqiqa ichida, birinchi ${x.first.slice(0, 16)}`);
}
```

```text
C:\Windows\Temp\whsvc.exe: 5 marta, 5 hostda, 6 daqiqa ichida, birinchi 2026-03-03T20:00
```

`whsvc.exe` servisi beshta hostda: noyob emas. Faqat `count == 1` ni qidirgan ov uni o'tkazib yuboradi. Ikki belgi uni ko'taradi: Temp katalogidagi servis fayli va olti daqiqada beshta hostga o'rnatilishi. `4697` - Security logidagi "servis o'rnatildi" hodisasi (14-dars); u audit siyosati yoqilgandagina yoziladi.

Real tizimda bu yerga hash va imzo ma'lumoti qo'shiladi: bir xil yo'l, boshqa hash - alohida qiymat. Laboratoriyada hash yo'q.

### Mashq: yo'l bo'yicha stack

```soc run
type Ev = { host?: string; data: Record<string, unknown> };
type Row = { path: string; count: number; hosts: number; masq: boolean };

function stackByPath(events: Ev[]): Row[] {
  // TODO: yo'lni normallashtiring, hostlarni sanang, nom va joyni solishtiring
  const m = new Map<string, number>();
  for (const e of events) {
    const name = String(e.data.Image).split("\\").pop()!;
    m.set(name, (m.get(name) ?? 0) + 1);
  }
  return [...m].map(([path, count]) => ({ path, count, hosts: 0, masq: false })).sort((a, b) => a.count - b.count);
}

const d = soc.day({ date: "2026-03-02", days: 3, seed: 7, scenarios: ["phishing-endpoint"] });
console.log(stackByPath(d.of("sysmon").filter((e) => e.data.EventID === 1)).slice(0, 3));
```

```soc test
const ev = (host: string, Image: string) => ({ host, data: { Image } });
const sys = "C:\\Windows\\System32\\svchost.exe";
const sample = [ev("a", sys), ev("b", sys), ev("c", "C:\\Users\\b.aliyev\\AppData\\Local\\Temp\\svchost.exe"), ev("a", "C:\\Users\\a.karimov\\app\\x.exe"), ev("b", "C:\\Users\\g.saidova\\app\\x.exe")];
check("foydalanuvchi nomi umumlashtiriladi", () => stackByPath(sample).some((r) => r.path === "c:\\users\\<user>\\app\\x.exe" && r.count === 2 && r.hosts === 2));
check("noto'g'ri joydagi svchost masq va birinchi", () => stackByPath(sample)[0].masq && stackByPath(sample)[0].path.endsWith("temp\\svchost.exe"));
check("to'g'ri joydagi svchost masq emas", () => stackByPath(sample).find((r) => r.path === sys.toLowerCase())!.masq === false);
check("hosts bo'yicha saralanadi", () => { const r = stackByPath([ev("a", "C:\\p\\ko'p.exe"), ev("b", "C:\\p\\ko'p.exe"), ev("a", "C:\\p\\bitta.exe")]); return r[0].path.endsWith("bitta.exe") && r[1].hosts === 2; });
check("lsass boshqa papkada masq", () => stackByPath([ev("z", "C:\\ProgramData\\lsass.exe")])[0].masq);
check("laboratoriya ssenariysida winword bitta guruh", () => { const r = stackByPath(d.of("sysmon").filter((e) => e.data.EventID === 1)); return r.filter((x) => x.path.endsWith("winword.exe")).length === 1 && r.every((x) => x.hosts > 0); });
```

## Qachon qo'llamaslik kerak

**Juda noyob maydonlarda.** `ProcessGuid`, sessiya id yoki vaqt tamg'asi bo'yicha sanash hamma qiymatni 1 ta qiladi. Kalit kategoriyaga o'xshash bo'lishi kerak.

**Kichik yoki aralash namunada.** Uch hostlik yig'mada hamma narsa noyob. Turli rollar aralashsa, "noyob" rolni ko'rsatadi, tahdidni emas.

**Hamma joyga bir xil tushgan narsada.** Agar zararli narsa barcha hostga tarqalib bo'lgan bo'lsa (yoki baseline davri allaqachon buzilgan bo'lsa), u "normal" ko'rinadi. Shuning uchun stack yonida ma'lum yaxshi holat, imzo va TI bilan solishtirish kerak.

**Avtomatik alert sifatida.** "Birinchi marta ko'rildi" degan qoida yangi versiyalar chiqqan har kuni shovqin beradi. PEAK ham har g'ayrioddiy narsaga alert qo'ymaslikni tavsiya qiladi: g'ayrioddiy zararli degani emas.

**Shaxsga doir ma'lumot.** Buyruq satri va URL ichida ism, pochta yoki token bo'lishi mumkin. Jadvalni keng guruhga yubormang va saqlash muddatini belgilang.

## Amalda nima qilish kerak

- Stack'ni rol bo'yicha guruhlab qiling: dispetcher, buxgalter, dasturchi, server.
- Har ovda kamida ikki kalit ishlating: nomi va yo'li, yo'li va ota-bola juftligi.
- Normallashtirish qoidasini yozib qo'ying va asl namunani saqlang.
- `count` bilan birga `hosts` va birinchi ko'rilgan vaqtni chiqaring.
- Har noyob qiymatga hukm bering: zararsiz (egasi va sababi bilan), shubhali (triage) yoki noma'lum.
- Ma'lum zararsizlar ro'yxatini muddat bilan saqlang va har keyingi ovda qayta ko'ring.
- Ma'lumot bo'lmagan hostlarni ro'yxatga kiriting (78-darsdagi qamrov).

## Xulosa

- Stack counting hodisalarni qiymatlar jadvaliga aylantiradi; eng kam uchraganidan boshlash odam vaqtini tejaydi.
- Kalit tanlovi ko'r nuqtani belgilaydi: nom bo'yicha sanash niqoblangan nusxani yashiradi, yo'l va juftlik ko'rsatadi.
- Normallashtirish shovqinni yig'adi, ortiqchasi farqni yo'qotadi.
- Noyob yomon degani emas, ko'p yaxshi degani ham emas: hosts, birinchi ko'rilgan vaqt va tarqalish birga o'qiladi.
- Keyingi dars: uch gipoteza boshidan oxirigacha (login, yangi juftlik, yashirin kanal).
