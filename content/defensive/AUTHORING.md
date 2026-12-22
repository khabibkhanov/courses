# Dars yozish qoidalari (Defensive security / SOC kursi)

Bu fayl `/defensive` kursidagi har bir darsni yozish uchun yagona standart. Format Clean Code, DSA, PostgreSQL, Networking, Linux, DevOps va Offensive kurslari bilan bir xil (`format: clean-code`): har dars bitta `.md` fayl, test va topshiriq frontmatter ichida. Tuzilma namunasi: `content/defensive/lessons/001-soc-nima.md` (frontmatter, bo'limlar va laboratoriya bloklari uchun).

## Kursning qat'iy chegarasi (eng muhim qoida)

Kurs **himoyani** o'rgatadi: telemetriya, log tahlili, aniqlash qoidalari, monitoring, hunting, incident response, raqamli forensika va SOC dasturini boshqarish. Hujum faqat himoyachi ko'radigan iz sifatida paydo bo'ladi. Har dars shu chegarada qoladi:

- **Ishlaydigan exploit, payload, shellcode, zararli dastur, C2, obfuskatsiya, phishing xati shabloni, web shell kodi yo'q.** Na matnda, na kodda, na "misol uchun" bitta qatorda. Hujum texnikasi: tushuncha, qanday iz qoldiradi, qanday aniqlanadi, qanday to'xtatiladi. Real hujum vositasining buyruq satri (flag'lar bilan) yozilmaydi.
- **Aniqlashni chetlab o'tish yo'riqnomasi yo'q.** Qoidaning ko'r nuqtasini himoyachi tuzatishi uchun ayting ("bu qoida X holatni ko'rmaydi, shuning uchun Y manba yoki Z qoida qo'shiladi"), hujumchi uchun chegara ostida qolish maslahati sifatida emas.
- **Namuna fayllar zararsiz**: laboratoriyadagi sintetik baytlar. Haqiqiy zararli namuna, uning hash'i yoki yuklab olish joyi berilmaydi.
- **Buyruq satri tahlilida** kodlangan matn faqat zararsiz o'quv matnini ochadi. Persistence joylari himoyachi inventari sifatida: qayerda, qanday tekshiriladi, baseline'dan farqi; "qanday o'rnatiladi" qadamlari yo'q.
- **Dunyo o'ylab topilgan**: Avtopark MChJ (`avtopark.test`, ichki `corp.avtopark.test`, `srv.avtopark.test`), tashqi IP'lar 198.51.100.0/24, 203.0.113.0/24 va 192.0.2.0/24 (RFC 5737), ichki 10.20.0.0/16, IPv6 2001:db8::/32 (RFC 3849), ASN 64512, cloud akkaunt 111122223333, AWS namuna kaliti `AKIAIOSFODNN7EXAMPLE`. Real kompaniya, odam, domen, IP yoki tahdid guruhiga hodisa yopishtirilmaydi. "iQuariX" so'zi taqiqlangan.
- Real CVE va real hodisalar faqat rasmiy manbadan tekshirilgan fakt bilan va ekspluatatsiya tafsilotisiz.

Shubha bo'lsa, matnni yozmang va hisobotda so'rang.

## Fayl

- Yo'l: `content/defensive/lessons/NNN-slug.md` (NNN - uch xonali raqam, slug - `course.yaml`dagi bilan bir xil).
- Frontmatter sxemasi: `src/lib/content/loaders/clean-code.ts` (`n`, `slug`, `title`, `summary`, `duration`, `sources`, `quiz`, `task`). `title` `course.yaml`dagi bilan aynan bir xil. `sources` dagi id'lar `course.yaml`dagi shu dars uchun berilganlar (kerak bo'lsa `sources.yaml`dagi boshqa id ham qo'shish mumkin). Har `sources` yozuvida `note`: manbaning qaysi bo'limi nimani tasdiqlaydi.
- Tekshiruv (repo ildizida, ikkalasi ham xatosiz o'tishi shart):
  - `npx tsx scripts/validate.ts defensive N M` - struktura, so'z soni, taqiqlangan tirelar, quiz formati, lug'at.
  - `node scripts/soc-check.mjs content/defensive/lessons/NNN-*.md` - har ` ```soc run ` blokni brauzerdagi bilan bir xil muhitda (TypeScript + `pt` va `soc` kutubxonalari, 5 soniya chegarasi) ishga tushiradi va chiqishni keyingi ` ```text ` blok bilan solishtiradi; mashqda starter testdan yiqilishini va `task.solution` testlardan to'liq o'tishini tekshiradi. `--print` bilan har blok chiqishini ko'rsatadi: ` ```text ` blokni shu chiqishdan nusxalang, o'zingiz yozmang.
- Agent faqat o'z dars fayllarini va o'z lug'at faylini yozadi. `course.yaml`, `sources.yaml`, `src/lib/soclab/*`, `src/lib/ptlab/*`, `src/lib/labkit.ts`, skriptlar va boshqa darslarga tegmaydi. git, npm install va build ishga tushirmaydi. Yangi manba kerak bo'lsa, hisobotda so'raydi (id, sarlavha, muallif, yil, kind, tekshirilgan URL). Laboratoriyada kerakli imkoniyat yo'q yoki xato bo'lsa, uni aylanib o'tmang: hisobotda aniq yozing (nima kerak edi, qanday kod bilan qaytariladi).

## Til va uslub

- O'zbek tili, lotin yozuvi. Apostrof oddiy `'` (o', g', ma'no).
- Texnik terminlar inglizcha: alert, incident, event, telemetry, triage, scoping, containment, eradication, recovery, playbook, runbook, detection, rule, baseline, threshold, false positive, true positive, enrichment, correlation, pipeline, retention, hunting, IOC, beaconing, exfiltration, lateral movement, persistence, timeline, artefakt, chain of custody. Birinchi uchraganda qisqa o'zbekcha izoh berish mumkin. Buyruq, fayl yo'li, maydon, Event ID, qiymat va obyekt nomlari `inline code` ichida (`EventID 4625`, `/var/log/auth.log`, `userIdentity.type`, `conn_state`).
- **Em-dash (—) va en-dash (–) taqiqlangan.** Faqat oddiy defis `-`. Oraliqlar ham defis bilan: "18-27 darslar". Validator tekshiradi.
- Emoji yo'q. Maqtov va bo'sh so'zlar yo'q. To'g'ridan-to'g'ri, aniq. "deylik", "taxminan", "xotiradan" so'zlari yo'q (taxminiy qiymat kerak bo'lsa "100 ms atrofida", "tartibi bo'yicha" deng).
- O'quvchi: Node.js backend dasturchi yoki boshlovchi xavfsizlik mutaxassisi. AppSec (`/appsec`), Networking (`/networking`), Linux (`/linux`), DevOps (`/devops`) va Offensive (`/offensive`) kurslarini biladi deb hisoblang va kerak joyda havola bering ("Offensive kursining 85-darsida"). Havola raqami o'sha kursning `course.yaml`iga mos bo'lsin (tekshiring). Dasturlash asoslarini tushuntirmang. Mexanizmni to'liq tushuntiring: nima, nega shunday, logda qanday ko'rinadi, nimani ko'rsatmaydi, qanday qaror qabul qilinadi, nimani o'lchash kerak.
- Har yangi mavzu uchun tartib: (1) real SOC vaziyati (tungi alert, jim qolgan log manbasi, 400 ta false positive, noto'g'ri host ajratib qo'yish, dalilni o'chirib yuborish), (2) tushuncha va standart (nima va nega), (3) laboratoriyada isbot (` ```soc run ` blok va natijasi), (4) false positive, false negative va ko'r nuqta, (5) qaror: tahlilchi nima qiladi, nima yozib qoladi, qachon eskalatsiya qiladi, (6) amaliy xulosa.
- Avvalgi darslarda o'rgatilmagan tushunchaga tayanmang; kerak bo'lsa "(56-darsda batafsil)" deb havola bering va bir gap bilan izoh qo'shing. Havola raqami va mavzusi `course.yaml`ga mos bo'lsin.
- Misollar domeni: Avtopark MChJ (yuk tashish va avtopark boshqaruvi kompaniyasi, GPS telemetriya, dispetcherlik, mijozlar API'si `api.avtopark.test`, ofis va AD domeni, AWS'ga o'xshash cloud akkaunt, Kubernetes klaster). Odamlar va hostlar laboratoriyadagi `soc.users` va `soc.assets` ro'yxatidan. foo/bar yo'q. Konfiguratsiya, qoida va kod: ` ```yaml `, ` ```json `, ` ```ini `, ` ```ts `, ` ```text ` oddiy blokda (ishga tushirilmaydi). ` ```bash ` blok faqat himoyachi buyruqlari uchun (`journalctl`, `ausearch`, `systemctl`, `aws iam update-access-key` kabi).

### "Ta'lim maqsadida" bloki (majburiy joylari)

Laboratoriyada **hujum ssenariysining izi** ko'rsatiladigan har darsda (brute force, spraying, sessiya o'g'irlash, phishing, BEC, web shell, lateral movement, ransomware, exfiltration, DNS tunnel, kerberoasting, persistence, cloud kalit, Kubernetes sirlari) shu izning birinchi namoyishidan oldin **bitta** blockquote bo'ladi; odatda `## Misol` ning birinchi paragrafi. **Monitoring yoki dalil yig'ish shaxsga doir ma'lumotga tegadigan** darslarda ham (xodim logini, pochta, endpoint, tarmoq trafigi, xotira va disk nusxasi, deception) shunday blok bo'ladi va u kuzatish vakolati haqida aytadi. Ikkalasi ham bo'lsa, bitta blokka birlashtiring. Sof standart, jarayon, format, hisob darslari va 1, 2-darslar bloksiz.

Format (2-3 gap, 60 so'zdan kam):

```text
> **Ta'lim maqsadida.** <Shu darsdagi hujum nomi> bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-X-moddasi (<2-darsdagi sarlavha>) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

> **Ta'lim maqsadida.** <Shu darsdagi kuzatuv yoki dalil turi> shaxsga doir ma'lumotni o'z ichiga olishi mumkin: real tizimda uni faqat ish beruvchi yoki tizim egasi bergan vakolat, e'lon qilingan maqsad va zarur hajm doirasida yig'ing (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.
```

- Birinchi gap shu darsdagi amalni nomlasin va darsdan darsga o'zgarsin.
- Moddani amal tabiatiga qarab tanlang (ko'pi bilan ikkita):

| Amal | Modda (sarlavha 2-darsdagidek) |
|---|---|
| Ruxsatsiz kirish, axborotni o'qish yoki nusxalash (login hujumi, sessiya o'g'irlash, lateral movement, exfiltration, cloud kalit, sirlarni o'qish) | 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) |
| Axborotni o'zgartirish, shifrlash, o'chirish (ransomware, log o'chirish, persistence yozuvi, pochta qoidasi) | 278-4 (Kompyuter axborotini modifikatsiyalashtirish) |
| Tizim ishini buzish (DDoS, servisni to'xtatish) | 278-5 (Kompyuter sabotaji) |
| Zararli dastur yaratish, ishlatish, tarqatish (ransomware, web shell) | 278-6 (Zarar keltiruvchi dasturlar) |
| Shaxsga doir ma'lumotni qonunga xilof yig'ish yoki tarqatish | Ma'muriy kodeks 46-2, takroran Jinoyat kodeksi 141-2 |

- "(kurs talqini)" har doim yoziladi: amalni moddaga moslash kursning o'qishi, qonun matnining o'zi emas.
- Huquqiy faktlar faqat 2-darsdan olinadi. 2-dars esa ularni AppSec kursining 9 va 96-darslari va Offensive kursining 2-darsidan oladi (u yerdagi matnlar lex.uz'dan o'qib tekshirilgan). Yangi huquqiy da'vo, muddat, jazo yoki sanksiya yozilmaydi.

## Aniqlik va manbalar

- Birlamchi manbalar ustun: NIST nashrlari (SP 800-61r3, 800-86, 800-92, CSF 2.0 va boshqalar), MITRE (ATT&CK v20.1, D3FEND, 11 Strategies), CISA, RFC'lar, OASIS (STIX, TAXII), FIRST (TLP), Sigma spetsifikatsiyasi, Zeek, Suricata, YARA, Microsoft Learn (Event ID'lar, Sysmon), AWS va Kubernetes hujjatlari, man sahifalari. Dars faqat `sources.yaml`dagi id'larga tayanadi.
- Versiya, sana, raqam, Event ID, maydon nomi, ATT&CK id va default qiymat rasmiy sahifadan tekshiriladi. Manbaga fikr nisbat berilsa, u haqiqatan o'sha manbada bo'lishi shart. Aniq bo'lim nomini bilmasangiz yozmang (`note`da umumiyroq yozing).
- Tekshirilgan, darslarda e'tibor beriladigan faktlar (2026-12-22 holatiga):
  - ATT&CK v20 2026-10-13 da chiqqan, v20.1 joriy. Enterprise taktikalari 15 ta: Defense Evasion o'rnida Stealth (TA0005) va Defense Impairment (TA0112). T1562 va uning sub-technique'lari T1685/T1686 ga o'tgan. Data source'lar v18 da eskirgan, o'rniga detection strategies va analytics. Id va nomni `soc.attack` bilan solishtiring.
  - NIST SP 800-61r3 CSF 2.0 Community Profile: r2 dagi to'rt bosqichli sikl o'rniga CSF funksiyalari.
  - TLS 1.3: RFC 9846 (RFC 8446 o'rniga). DMARC: RFC 9989-9991 (RFC 7489 o'rniga). CISA BOD 22-01 2026-06-10 da bekor qilingan, o'rniga BOD 26-04 (jadvaldagi aniq muddatlardan faqat "eng shoshilinch holatda 3 kun va forensic triage" tekshirilgan).
  - Sigma spetsifikatsiyasining oxirgi relizi v2.1.0. TLP 2.0 belgilari: RED, AMBER, AMBER+STRICT, GREEN, CLEAR.
  - Sysmon endi Windows 11 va Windows Server 2025 da ixtiyoriy komponent sifatida o'rnatiladi; alohida o'rnatilgan Sysmon bilan birga ishlamaydi; ko'rsatiladigan xabar matni lokalizatsiya qilinadi, XML esa yo'q (parser XML'ga tayansin).
  - NIST 2026-12-09 da SI RMF 2.0 loyihasini e'lon qilgan (2023-yilgi AI RMF yangilanishi, izohlar 2027-02-08 gacha): loyiha, yakuniy hujjat emas.
- Laboratoriya hisobotlarida (`.scratch/soclab/reports/*.md`) "tekshirilmagan" deb belgilangan faktlar: darsda ishlatsangiz manbadan tekshiring va hisobotda yozing.
- Web tekshiruvi: Kernel cloud brauzeri (`mcp__Kernel__*`, `ToolSearch` bilan yuklang). Sessiya nomi topshiriqda beriladi. Sahifani `execute_playwright_code` bilan o'qing (`context.request.get(url)` tez; chaqiruv 50 soniyadan oshmasin; `executor` ga o'z nomingizni bering) va faqat kerakli bo'limni qaytaring. GitHub'dagi hujjat: `curl -sL https://raw.githubusercontent.com/...`. URL'ni o'ylab topmang. O'qib bo'lmagan sahifa haqida da'vo yozmang.
- Raqamlar (vaqt, hodisa soni, alert soni) faqat laboratoriyada o'lchangan, hujjatda yozilgan yoki aniq hisoblangan bo'lsa. Model natijasini real tizim natijasi sifatida taqdim etmang: "modelda" deb ayting va real tizim farqini matnda tushuntiring. Tashkilotga bog'liq qiymat (kunlik hodisa, tahlilchi vaqti, narx) faqat parametr sifatida ("kuniga N ta alert bo'lsa").
- Mualliflik huquqi: manbadan uzun iqtibos yo'q. Bitta manbadan ko'pi bilan bitta, 15 so'zdan qisqa iqtibos. Hujjat matnini ko'chirmang: o'z so'zingiz bilan tushuntiring.

## Tuzilma (majburiy `##` bo'limlar, shu tartibda)

1. `## Muammo` - SOC'da uchraydigan aniq vaziyat yoki savol. Bilmasdan nega xato qilinishi.
2. `## Asosiy g'oya` - tushuncha, standart, nega shunday. Kerak bo'lsa `###` kichik bo'limlar.
3. `## Chuqurroq: ...` - tafsilotlar (maydonlar, formulalar, holatlar, Event ID'lar, qoida mantiqi), chegara holatlar, versiyalar farqi.
4. `## Misol: ...` - laboratoriya: (kerak bo'lsa avval "Ta'lim maqsadida" bloki), ` ```soc run ` bloklar va natijasi, har natija bo'yicha izoh. Shu bo'lim ichida (yoki undan keyin `### Mashq: ...`) bitta mashq: ` ```soc run ` starter + ` ```soc test ` testlar.
5. `## Qachon qo'llamaslik kerak` - usul zarar qiladigan yoki ma'nosiz bo'ladigan holatlar (shovqin, noto'g'ri xulosa, dalilni buzish, ortiqcha kuzatuv, keng tarqalgan noto'g'ri tasavvurlar), trade-off'lar, alternativalar.
6. `## Amalda nima qilish kerak` (tavsiya etiladi) - tahlilchi yoki muhandis uchun aniq ro'yxat: yoqiladigan log, yoziladigan qoida, tekshiriladigan savol, eskalatsiya mezoni, o'lchov.
7. `## Xulosa` - 4-6 ta qisqa band.

- Matn hajmi: kamida 1100 so'z (kod bloklarisiz), maqsad 1500-2200. Og'ir mavzularda ko'proq.
- Prose ichida uchta backtick yozmang, inline ham: validator kod bloklarini shu belgi bo'yicha ajratadi va bo'limlar yo'qolib qoladi. Blok turini aytish kerak bo'lsa `soc run` blok deb yozing.
- Mermaid diagramma (` ```mermaid `): log pipeline, alert holatlari, login yoki token oqimi (`sequenceDiagram`), hujum yo'lining izi, IR bosqichlari, playbook qarorlari. Tugun matnida qavs yoki maxsus belgi bo'lsa qo'shtirnoqqa oling: `A["dc01 (Domain Controller)"]`.
- Jadval: Event ID va maydonlar, manba va ko'rinish, FP va FN sabablari, containment variantlari, taqqoslashlar.

## Laboratoriya (` ```soc run `)

` ```soc run ` - TypeScript kod; oldiga `pt` va `soc` kutubxonalari qo'shiladi (`src/lib/soclab/lib.ts`, har funksiyada izoh bor). Brauzerda Web Worker'da ishlaydi, chegara 5 soniya, `import`/`require`, `fetch`, Node global'lari yo'q. Hammasi xotiradagi deterministik **o'quv modeli**. Real tizim bilan farqni matnda aniq ayting.

`soc` (va `pt`) global obyekt sifatida har `soc run` va `soc test` blokida tayyor. To'liq ishlatilish namunalari `.scratch/soclab/reports/*-test.ts`, qisqa API ro'yxati `.scratch/soclab/reports/*.md` da. Dars yozishdan oldin o'z modulingizning test faylini o'qing. API'ni o'ylab topmang. Tez sinash: `node .scratch/soclab/run.mjs fayl.ts`.

### Dunyo va hodisalar (hamma modullar)

- `soc.day({ date, days, seed, noise, scenarios, sources })` - bir yoki bir necha kunlik loglar: oddiy ish shovqini va tanlangan hujum ssenariylari. Natija `Dataset`: `events`, `truth` (hodisa -> ssenariy va ATT&CK texnikasi), `of(source)`, `between(a, b)`, `get(id)`, `malicious()`, `score(alerts)`, `summary()`, `printSummary()`.
- Ssenariylar (`soc.scenarios()`): `ssh-bruteforce password-spray mfa-fatigue bec phishing-endpoint lateral-ransomware kerberoasting web-shell linux-persistence dns-tunnel exfiltration cloud-key k8s-secrets`.
- Hodisa: `{ id, t, time, source, host?, user?, src?, dst?, data }`. `t` - UTC soniya. Manbalar: `windows sysmon linux auditd web dns flow proxy fw cloudtrail k8s idp mail`. Maydon: `soc.field(ev, "EventID")`, guruhlash: `soc.groupBy`. O'z hodisangiz: `soc.make`, `soc.dataset(drafts)`.
- `soc.assets`, `soc.users`, `soc.asset(host)`, `soc.user(login)`, `soc.geo(ip)`, `soc.rng(seed)`, `soc.time` (`parse iso local duration`).
- `truth` faqat baholash uchun: real SOC'da bunday javob kaliti yo'q, darsda buni ayting.

### Modullar bo'yicha qismlar

| Qism | Namespace | Darslar | Nima beradi |
|---|---|---|---|
| logs | `soc.logs` | 9-21 | syslog, journald, auditd, Windows XML, Zeek ko'rinishlari; soat og'ishi; pipeline, hash zanjiri, narx |
| siem | `soc.q`, `soc.siem` | 22-30 va hamma joyda qidiruv | pipe qidiruv tili, parsing, ECS, enrichment, oynalar, korrelyatsiya, baseline |
| detect | `soc.detect`, `soc.attack`, `soc.yara` | 5, 31-41 | Sigma qoidalari va korrelyatsiya, baholash, tuning, qamrov, YARA kichik qismi |
| net | `soc.net` | 42-51, 101 | pcap, stream yig'ish, flow, IDS qoidalari, DNS, TLS, beaconing, firewall, WAF |
| host | `soc.host` | 52-61 | process daraxti, persistence inventari, buyruq satri, FIM, allowlisting, hardening, fayl triage, ransomware |
| identity | `soc.identity`, `soc.mail`, `soc.cloud` | 62-72 | login tahlili, AD, SPF/DKIM/DMARC, phishing, CloudTrail, Kubernetes, OAuth |
| intel | `soc.intel`, `soc.program` | 8, 73-81, 104-110 | IOC, STIX, TLP, ACH, hunting, zaiflik muddati, backup, smena hisobi, LLM triage modeli |
| ir | `soc.ir`, `soc.forensics`, `soc.capstone` | 7, 82-100, 102-103, 111-115 | triage, scoping, containment, playbook, metrika, navbat, custody, artefaktlar, timeline, capstone |

### Qoidalar

- Har blok mustaqil: kerakli ma'lumotni o'zi yaratadi.
- Determinizm: `Math.random()`, `Date.now()` ishlatmang (`soc.rng(seed)`, `soc.day({ seed })`).
- Hajm: blok 1 soniyadan tez ishlasin (brauzer chegarasi 5 s). Chiqishni 40 qatordan oshirmang.
- Har natijaga keyingi ` ```text ` blok qo'ying (`soc-check --print` dan nusxa).
- Har darsda kamida ikkita ` ```soc run ` blok (bittasi mashq starteri bo'lishi mumkin). Aniqlash darslarida natija haqiqat bilan solishtiriladi (`score`): nechta topildi, nechta yolg'on, nima o'tib ketdi. Laboratoriyaga to'g'ridan-to'g'ri mos kelmaydigan darslarda (karyera, compliance, kommunikatsiya) mavzuga yaqin hisoblashga qarating.

### Mashq

- Har darsda bitta mashq (`## Misol` ichida yoki undan keyin `### Mashq: ...`):
  - ` ```soc run ` - starter: tayyor ma'lumot va o'quvchi to'ldiradigan funksiya(lar) (`function classify(events) { // TODO }`). Starter xatosiz ishlashi, lekin kamida bitta testdan yiqilishi shart.
  - darhol keyin ` ```soc test ` - testlar: o'quvchi kodi bilan bir muhitda ishlaydi, `check(nom, () => boolean)`:

    ```ts
    check("besh xil akkauntga bitta manbadan urinish spraying", () => classify(sprayed) === "spraying");
    check("bitta akkauntga ko'p urinish spraying emas", () => classify(single) !== "spraying");
    ```

    4-6 ta test, o'zbekcha aniq nom bilan. Kamida bitta test starter'dagi misoldan boshqa kirish ma'lumoti bilan (yodlab qo'yilgan javob o'tmasin). Testlar `soc` kutubxonasidan etalon sifatida foydalanishi mumkin (tegishli modul funksiyasi, `dataset.score`).
- Mashq mavzusi himoya va tahlil: parse qilish, hisoblash, aniqlash mantig'i, triage qarori, tartib, dalilni tekshirish, tuzatish. Hujum vositasini yasash mashq emas.
- `task` (frontmatter) - shu mashqning o'zi: `lang: ts`, `starter` - body'dagi mashq starter'i bilan aynan bir xil, `solution` - to'liq to'g'ri yechim (soc-check uni testlar bilan tekshiradi), `solutionNotes` - markdown ro'yxat: g'oya, nega ishlaydi, nozik joylar. `checklist` - 3-6 ta band. `prompt` - masala sharti, nima yozish kerak, natija qanday tekshiriladi.

## Mashqlar (quiz)

- `quiz`: 5-7 savol. Yodlash emas, tushunish va qaror: "bu log nimani isbotlaydi va nimani isbotlamaydi", "bu alert TP, FP yoki benign TP'mi", "qoida nega bu holatni o'tkazib yubordi", "birinchi qadam qaysi va nega", "bu istisno qanday ko'r nuqta ochadi". Noto'g'ri variantlar ishonarli bo'lsin (keng tarqalgan noto'g'ri tasavvurlar). `answer` - 0 dan boshlanadigan indeks. **To'g'ri javob o'rnini aralashtiring** (0, 1, 2, 3 hammasi uchrasin, bitta darsda bir xil indeks ikki martadan ko'p takrorlanmasin). `explain` nega to'g'ri va nega boshqalari noto'g'ri ekanini aytadi.

## YAML ehtiyotkorligi

- `: ` yoki `#` bor, yoki `"`/`'`/`[`/`{`/`-`/`&`/`*`/`!`/`>`/`|`/`%`/`@`/`` ` `` bilan boshlanadigan qiymatlarni qo'shtirnoqqa oling. Kod va ko'p qatorli matn uchun `|` block scalar, bir xil chekinish bilan.
- Qo'shtirnoq ichida `"` bo'lsa `\"` qiling. Kod ichidagi template literal (`` ` ``) `|` block scalar ichida o'zgarishsiz qoladi.
- Frontmatter ichida tab yo'q, 2 yoki 4 bo'shliq chekinish (izchil).

## Atamalar lug'ati

Dars yangi texnik atamani tushuntirsa, uni lug'at fayliga qo'shing (fayl nomi topshiriqda beriladi, masalan `content/glossary/defensive-m07.yaml`):

```yaml
- term: base rate fallacy
  aliases: [base rate xatosi]
  uz: "Hodisaning umumiy uchrash chastotasini hisobga olmay, test aniqligidan noto'g'ri xulosa chiqarish. Hujum kam uchrasa, aniq qoida ham asosan false positive beradi."
  course: defensive
  lesson: 34
```

- `term` va `aliases` - darslar matnida (prose'da, frontmatter va kodda emas) aynan shu ko'rinishda uchraydigan shakllar, o'zbekcha qo'shimchalar bilan ham topiladi. Atama o'z darsida (`lesson`) matnda albatta uchrashi kerak (validator tekshiradi).
- `uz` - 1-2 gap, oddiy matn. `lesson` - atama batafsil tushuntirilgan dars.
- Juda keng yoki umumiy so'zlarni (fayl, log, event, alert, host, hash, token, session, rule, source, baseline) yalang qo'shmang: lug'at moslashtirgichi registrga sezgir emas va boshqa kurslardagi har darsga havola qo'yadi. Aniq nomlarni qo'shing (`password spraying`, `chain of custody`, `Pyramid of Pain`, `impossible travel`, `ProcessGuid`). Takror taqiqlangan: avval `grep -ri "term: <atama>" content/glossary/defensive-*` bilan tekshiring (boshqa kurslarda shu atama bo'lsa ham, `defensive` uchun alohida yozuv mumkin).

## Hisobot (agent oxirida, qisqa)

- Yozilgan fayllar va har birining so'z soni.
- Har dars uchun `validate.ts` va `soc-check.mjs` natijasi.
- Qaysi faktlar qaysi manba bilan tekshirilgani (qisqa), ishonchsiz yoki tekshirib bo'lmagan faktlar.
- Laboratoriyadagi kamchilik yoki xato (bo'lsa).
- Qo'shilishi so'ralgan yangi manbalar (id, sarlavha, muallif, yil, kind, tekshirilgan URL).
