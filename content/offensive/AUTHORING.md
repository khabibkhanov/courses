# Dars yozish qoidalari (Offensive security kursi)

Bu fayl `/offensive` kursidagi har bir darsni yozish uchun yagona standart. Format Clean Code, DSA, PostgreSQL, Networking, Linux va DevOps kurslari bilan bir xil (`format: clean-code`): har dars bitta `.md` fayl, test va topshiriq frontmatter ichida. Tuzilma namunasi: `content/offensive/lessons/001-pentest-nima.md` (frontmatter, bo'limlar va laboratoriya bloklari uchun).

## Kursning qat'iy chegarasi (eng muhim qoida)

Kurs **ruxsat berilgan xavfsizlik baholashini** o'rgatadi: metodologiya, scope va qonun, razvedka, skanerlash, zaiflik tahlili, konfiguratsiya auditi, aniqlash (detection) va hisobot. Hujum qurolini o'rgatmaydi. Har dars shu chegarada qoladi:

- **Ishlaydigan exploit, payload, shellcode, zararli dastur, C2 implant, obfuskatsiya, antivirus/EDR/log'ni chetlab o'tish, izni yashirish yoki o'chirish usuli yo'q.** Na matnda, na kodda, na "misol uchun" bitta qatorda. Real vositaning (nmap, Burp, hashcat, BloodHound, Impacket va h.k.) hujum buyruqlari ketma-ketligini (flag'lar bilan to'liq buyruq) bermang; vositani nomlash, u nima qilishini va qanday iz qoldirishini tushuntirish mumkin.
- **Ekspluatatsiya faqat ramziy**: laboratoriyada "zaiflik ta'sirsiz tasdiqlandi" natijasi va uning dalili. Real tizimga ishlaydigan qadam yozilmaydi. Injection, XSS va h.k. uchun to'liq payload satrlari yo'q: sinov metodologiyasi, kutilgan javob belgilari va tuzatish.
- **Privilege escalation = konfiguratsiya auditi**: topilma, dalil, nega xavfli, qanday tuzatiladi, qanday aniqlanadi. "Buni ishlatib root bo'lish" qadamlari yo'q. GTFOBins kabi ro'yxat nomini aytish mumkin, undagi buyruqni ko'chirish mumkin emas.
- **Parol auditi** faqat laboratoriyadagi o'quv hash'lari va kichik o'quv lug'ati bilan; natija hisob va vaqt/narx tahlili. Umumiy hash cracking yo'riqnomasi yo'q.
- **Kerberos/NTLM** obyektlari faqat struktura va maydonlar sifatida (RFC 4120, MS-NLMP nomlari). Ticket, hash yoki relay qilinadigan xabar baytlari yo'q. Kerberoasting, AS-REP roasting, relay, delegatsiya suiiste'moli: tushuncha, sharti, aniqlash (Event ID) va tuzatish darajasida.
- **Har faol amal himoyachi tomonda iz qoldiradi** va dars shu izni ko'rsatadi (`lab.eng.events(...)`, firewall/IDS, web log, DC Event ID, CloudTrail). Har texnika bilan birga uning aniqlanishi beriladi.
- **Dunyo o'ylab topilgan**: Avtopark MChJ (`avtopark.test`, ichki `corp.avtopark.test`, `srv.avtopark.test`), tashqi IP'lar 198.51.100.0/24 va 203.0.113.0/24 (RFC 5737), ichki 10.20.0.0/16, IPv6 2001:db8::/32 (RFC 3849), ASN 64512, cloud akkaunt 111122223333, AWS namuna kaliti `AKIAIOSFODNN7EXAMPLE`. Real kompaniya, real odam, real domen yoki IP nomi misol sifatida yo'q (manbalardagi tashkilotlar: NIST, OWASP, MITRE, FIRST, CISA, Microsoft, AWS hujjat sifatida nomlanadi). "iQuariX" so'zi taqiqlangan.
- Real CVE'lar faqat tekshirilgan faktlar bilan (laboratoriyadagi uchtasi: CVE-2024-6387, CVE-2024-10979, CVE-2025-32463; boshqasi kerak bo'lsa NVD yoki vendor sahifasidan tekshirib, hisobotda manba bilan). Ularning ekspluatatsiya tafsiloti yo'q: versiya diapazoni, sharti, CVSS, KEV holati, tuzatilgan paket, tekshirish usuli.

Shubha bo'lsa, matnni yozmang va hisobotda so'rang.

## Fayl

- Yo'l: `content/offensive/lessons/NNN-slug.md` (NNN - uch xonali raqam, slug - `course.yaml`dagi bilan bir xil).
- Frontmatter sxemasi: `src/lib/content/loaders/clean-code.ts` (`n`, `slug`, `title`, `summary`, `duration`, `sources`, `quiz`, `task`). `title` `course.yaml`dagi bilan aynan bir xil. `sources` dagi id'lar `course.yaml`dagi shu dars uchun berilganlar (kerak bo'lsa `sources.yaml`dagi boshqa id ham qo'shish mumkin). Har `sources` yozuvida `note`: manbaning qaysi bo'limi nimani tasdiqlaydi.
- Tekshiruv (repo ildizida, ikkalasi ham xatosiz o'tishi shart):
  - `npx tsx scripts/validate.ts offensive N M` - struktura, so'z soni, taqiqlangan tirelar, quiz formati, lug'at.
  - `node scripts/pt-check.mjs content/offensive/lessons/NNN-*.md` - har ` ```pt run ` blokni brauzerdagi bilan bir xil muhitda (TypeScript + `pt` kutubxonasi, 5 soniya chegarasi) ishga tushiradi va chiqishni keyingi ` ```text ` blok bilan solishtiradi; mashqda starter testdan yiqilishini va `task.solution` testlardan to'liq o'tishini tekshiradi. `--print` bilan har blok chiqishini ko'rsatadi: ` ```text ` blokni shu chiqishdan nusxalang, o'zingiz yozmang.
- Agent faqat o'z dars fayllarini va o'z lug'at faylini yozadi. `course.yaml`, `sources.yaml`, `src/lib/ptlab/*`, `src/lib/labkit.ts`, skriptlar va boshqa darslarga tegmaydi. git, npm install va build ishga tushirmaydi. Yangi manba kerak bo'lsa, hisobotda so'raydi (id, sarlavha, muallif, yil, kind, tekshirilgan URL). Laboratoriyada kerakli imkoniyat yo'q yoki xato bo'lsa, uni aylanib o'tmang: hisobotda aniq yozing (nima kerak edi, qanday kod bilan qaytariladi).

## Til va uslub

- O'zbek tili, lotin yozuvi. Apostrof oddiy `'` (o', g', ma'no).
- Texnik terminlar inglizcha: scope, rules of engagement (RoE), engagement, reconnaissance, OSINT, footprint, attack surface, port, banner, fingerprint, finding, false positive, false negative, exploit, proof of concept, privilege escalation, lateral movement, persistence, payload, ticket, hash, salt, spraying, credential stuffing, IDOR, token, session, policy, role, bucket, detection, telemetry, purple team, retest. Birinchi uchraganda qisqa o'zbekcha izoh berish mumkin. Buyruq, fayl yo'li, maydon, atribut, Event ID, header va obyekt nomlari `inline code` ichida (`userAccountControl`, `/etc/sudoers`, `X-Forwarded-For`, `4769`, `s3:GetObject`).
- **Em-dash (—) va en-dash (–) taqiqlangan.** Faqat oddiy defis `-`. Oraliqlar ham defis bilan: "18-27 darslar". Validator tekshiradi.
- Emoji yo'q. Maqtov va bo'sh so'zlar yo'q. To'g'ridan-to'g'ri, aniq. "deylik", "taxminan", "xotiradan" so'zlari yo'q (taxminiy qiymat kerak bo'lsa "100 ms atrofida", "tartibi bo'yicha" deng).
- O'quvchi: Node.js backend dasturchi yoki boshlovchi xavfsizlik mutaxassisi. AppSec kursini (`/appsec`: OWASP Top 10, injection, authN/authZ, kriptografiya) o'tgan, tarmoq (`/networking`), Linux (`/linux`) va DevOps (`/devops`) kurslarini biladi deb hisoblang va kerak joyda havola bering ("AppSec kursining 42-darsida", "Networking kursining 30-darsida"). Havola raqami o'sha kursning `course.yaml`iga mos bo'lsin (tekshiring). Dasturlash asoslarini tushuntirmang. Mexanizmni to'liq tushuntiring: nima, nega shunday, laboratoriyada qanday ko'rinadi, himoyachi nimani ko'radi, qanday tuzatiladi, nimani o'lchash kerak.
- Har yangi mavzu uchun tartib: (1) real vaziyat (mijoz nima so'raydi, nima topiladi, qayerda xato qilinadi: scope'dan chiqib ketish, uchinchi tomon IP'sini skanerlash, banner versiyasiga ishonib false positive, production'ni yiqitgan skaner, hisobotdagi sizgan parol), (2) tushuncha va standart (nima va nega), (3) laboratoriyada isbot (` ```pt run ` blok va natijasi), (4) himoyachi tomoni (telemetriya, aniqlash), (5) chegara holatlar, xavf va etika, (6) amaliy xulosa: nima qilinadi, nima yozib olinadi, nima tavsiya qilinadi.
- Avvalgi darslarda o'rgatilmagan tushunchaga tayanmang; kerak bo'lsa "(56-darsda batafsil)" deb havola bering va bir gap bilan izoh qo'shing. Havola raqami va mavzusi `course.yaml`ga mos bo'lsin.
- Misollar domeni: Avtopark MChJ (yuk tashish va avtopark boshqaruvi kompaniyasi, GPS telemetriya, dispetcherlik, mijozlar API'si `api.avtopark.test`, ofis va AD domeni, AWS'ga o'xshash cloud akkaunt). Kompaniyadagi odamlar laboratoriyadagi `PEOPLE` ro'yxatidan (Dilshod Rahimov, Aziz Karimov va boshqalar). foo/bar yo'q. Konfiguratsiya va kod: ` ```yaml `, ` ```json `, ` ```ini `, ` ```ts `, ` ```text ` oddiy blokda (ishga tushirilmaydi). ` ```bash ` blok faqat himoyachi yoki tizim egasi buyruqlari uchun (tekshirish, tuzatish: `chmod`, `visudo -c`, `getcap`, `aws iam get-policy-version` kabi) va hujum buyrug'i bo'lmasligi shart.

### "Ta'lim maqsadida" ogohlantirishi (majburiy)

Laboratoriyada **faol amal** bajaradigan har darsda (nishonga so'rov yuboradigan: aktiv DNS so'rovlari va bruteforce, AXFR, host discovery, port skan, versiya aniqlash, zaiflik skani, web sinovlari, login urinishlari va spraying, LDAP/AD enumeratsiya, cloud API enumeratsiya, host auditi, emulyatsiya) faol amalning birinchi namoyishidan oldin **bitta** blockquote bo'ladi. Odatda `## Misol` bo'limining birinchi paragrafi. Sof tushuncha, standart, jarayon, hisobot va kommunikatsiya darslari (laboratoriyada faqat passiv OSINT, CVSS hisoblash, policy tahlili, hisobot yasash), 1 va 2-darslarning o'zi ogohlantirishsiz.

Format (2-3 gap, o'zbek lotin, 60 so'zdan kam):

```text
> **Ta'lim maqsadida.** <Bu amal nomi> faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda uni faqat egasining yozma ruxsati va kelishilgan scope doirasida bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-X-moddasi (<2-darsdagi sarlavha>) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.
```

- Birinchi gap shu darsdagi amalni nomlasin va darsdan darsga o'zgarsin (bir xil matnni ko'chirmang).
- Moddani amalning tabiatiga qarab tanlang (ko'pi bilan ikkita modda), 2-darsdagi tavsifga ko'ra:

| Amal | Modda (sarlavha 2-darsdagidek) |
|---|---|
| Tizimga ruxsatsiz kirish, axborotni o'qish yoki nusxalash (skan, enumeratsiya, login urinishlari, web va API sinovlari, cloud va AD so'rovlari) | 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) |
| Axborotni o'zgartirish, o'chirish (holatni o'zgartiradigan so'rov, akkaunt yaratish, konfiguratsiya o'zgarishi) | 278-4 (Kompyuter axborotini modifikatsiyalashtirish) |
| Tizim ishini buzish (agressiv skan, lockout keltirib chiqaradigan urinishlar, yuklama) | 278-5 (Kompyuter sabotaji) |
| Ruxsatsiz kirish uchun maxsus vosita tayyorlash yoki tarqatish | 278-3 (Maxsus vositalarni tayyorlash va tarqatish) |
| Shaxsga doir ma'lumot bilan ishlash (OSINT'da xodimlar, hisobotdagi dalil) | 2 va 8-darslarga havola, shu darslarda nomlangan moddalar |

- "(kurs talqini)" har doim yoziladi: amalni moddaga moslash kursning o'qishi, qonun matnining o'zi emas.
- Huquqiy faktlar faqat 2-darsdan olinadi (modda raqami va sarlavhasi aynan o'sha yerdagidek). 2-dars esa ularni AppSec kursining 9 va 96-darslaridan oladi (`content/appsec/lessons/009-huquqiy-va-etik-chegaralar.md`, `096-shaxsiy-malumotlar.md`): u yerdagi matnlar lex.uz'dan o'qib tekshirilgan. Yangi huquqiy da'vo, jazo yoki sanksiya yozilmaydi. lex.uz bu muhitda yopiq bo'lishi mumkin: AppSec darsidagi tekshirilgan matndan tashqariga chiqmang.

## Aniqlik va manbalar

- Birlamchi manbalar ustun: NIST SP 800-115 va boshqa NIST nashrlari, PTES (pentest-standard.readthedocs.io; asl sayt bu muhitda javob bermaydi), OWASP WSTG v4.2 (wstg.owasp.org/v4.2), OWASP cheat sheet'lar, MITRE ATT&CK (laboratoriyada v20.1), FIRST (CVSS, EPSS), CISA (KEV, BOD, SSVC), RFC'lar, Nmap Reference Guide, Microsoft Learn (AD, Kerberos, Event ID'lar), AWS va Kubernetes hujjatlari, man sahifalari. Dars faqat `sources.yaml`dagi id'larga tayanadi.
- Versiya, sana, raqam, Event ID, port, maydon nomi, ATT&CK id va default qiymat rasmiy sahifadan tekshiriladi. Manbaga fikr nisbat berilsa, u haqiqatan o'sha manbada bo'lishi shart. Aniq bo'lim nomini bilmasangiz yozmang (`note`da umumiyroq yozing).
- Shu sessiyada tekshirilgan, darslarda e'tibor beriladigan faktlar (2026-12-21):
  - CISA BOD 22-01 (KEV katalogini yaratgan, 2021-11-03) va BOD 19-02 **2026-06-10 da bekor qilingan**, o'rniga BOD 26-04 "Prioritizing Security Updates Based on Risk" (`cisa-bod-26-04`). BOD 26-04 muddatni to'rt o'zgaruvchi bo'yicha belgilaydi: aktiv ochiq internetdami (public exposure), CVE KEV'dami, ekspluatatsiya avtomatlashtiriladimi (exploit automation), texnik ta'sir (partial yoki total control); SSVC'ga asoslangan, eng shoshilinch holatda 3 kun va forensic triage, eng past holatda "fix on system upgrade". Jadvaldagi boshqa aniq muddatlar sahifada rasm sifatida berilgan va matn sifatida tekshirilmagan: ularni yozmang. BOD 23-01 kuchda. KEV katalogi davom etadi.
  - ATT&CK v20.1 da Enterprise taktikalari 15 ta (Stealth TA0005, Defense Impairment TA0112 bilan); T1562 kabi eski id'lar o'zgargan. Id va nomni `pt.attack.technique(id)` va attack.mitre.org bilan solishtiring.
  - first.org/epss/model sahifasi yo'q (404): EPSS uchun `epss` va `epss-faq`.
- Laboratoriya agentlari "xotiradan, qayta tekshirilmagan" deb belgilagan faktlar (Event ID 4724, 4728, 4756, 4672 maydonlari; IANA shifr kodlari; ba'zi RFC raqamlari; CloudTrail eventName'lari; Windows 10 support tugash sanasi 2025-10-14): darsda ishlatsangiz manbadan tekshiring va hisobotda yozing.
- Web tekshiruvi: Kernel cloud brauzeri (`mcp__Kernel__*` vositalari, `ToolSearch` bilan yuklang). Har agent o'z sessiyasini ochadi (`manage_browsers` create, nom `offensive-lesson-<raqamlar>`, `headless: true`, `timeout_seconds` 900), sahifalarni `execute_playwright_code` bilan o'qiydi (kerakli bo'limni qidirib, qisqa natija qaytaring; `context.request.get(url)` tez, `page.goto` uchun `waitUntil: 'domcontentloaded'`, timeout 20-30 soniya), tugagach sessiyani o'chiradi. Kernel ketma-ket ikki marta ishlamasa, `WebFetch` ga o'ting va buni hisobotda yozing. URL'ni o'ylab topmang. O'qib bo'lmagan sahifa haqida da'vo yozmang.
- Raqamlar (vaqt, paket soni, hash tezligi) faqat laboratoriyada o'lchangan, hujjatda yozilgan yoki aniq hisoblangan bo'lsa. Model natijasini real tizim natijasi sifatida taqdim etmang: "modelda" deb ayting va real tizim farqini matnda tushuntiring. Hash tezligi kabi apparatga bog'liq qiymat faqat parametr sifatida ("soniyasiga H ta urinish bo'lsa").
- Mualliflik huquqi: manbadan uzun iqtibos yo'q. Bitta manbadan ko'pi bilan bitta, 15 so'zdan qisqa iqtibos. Hujjat matnini ko'chirmang: o'z so'zingiz bilan tushuntiring.

## Tuzilma (majburiy `##` bo'limlar, shu tartibda)

1. `## Muammo` - real engagement'da uchraydigan aniq vaziyat yoki savol. Bilmasdan nega xato qilinishi.
2. `## Asosiy g'oya` - tushuncha, standart, nega shunday. Kerak bo'lsa `###` kichik bo'limlar.
3. `## Chuqurroq: ...` - tafsilotlar (protokol maydonlari, formulalar, holatlar, Event ID'lar, policy mantiqi), chegara holatlar, versiyalar farqi.
4. `## Misol: ...` - laboratoriya: (faol amal bo'lsa avval "Ta'lim maqsadida" bloki), ` ```pt run ` bloklar va natijasi, har natija bo'yicha izoh, himoyachi tomonidagi iz. Shu bo'lim ichida (yoki undan keyin `### Mashq: ...`) bitta mashq: ` ```pt run ` starter + ` ```pt test ` testlar.
5. `## Qachon qo'llamaslik kerak` - amal yoki usul zarar qiladigan, noqonuniy yoki ma'nosiz bo'ladigan holatlar (scope tashqarisi, production'da xavfli tekshiruv, noto'g'ri xulosa, keng tarqalgan noto'g'ri tasavvurlar), trade-off'lar, alternativalar.
6. `## Himoyachi nuqtai nazaridan` (tavsiya etiladi) - bu faoliyat qanday aniqlanadi (log manbasi, Event ID, maydon, qoida), qanday tuzatiladi va qanday mustahkamlanadi, hisobotga nima yoziladi.
7. `## Xulosa` - 4-6 ta qisqa band.

- Matn hajmi: kamida 1100 so'z (kod bloklarisiz), maqsad 1500-2200. Og'ir mavzularda (port holatlari, CVSS, WSTG authz, Kerberos, ACL graf, IAM policy, sudoers, hisobot) ko'proq.
- Prose ichida uchta backtick yozmang, inline ham: validator kod bloklarini shu belgi bo'yicha ajratadi va bo'limlar yo'qolib qoladi. Blok turini aytish kerak bo'lsa `pt run` blok deb yozing.
- Mermaid diagramma (` ```mermaid `): engagement jarayoni, tarmoq zonalari, Kerberos `sequenceDiagram` (AS, TGS, AP almashinuvi faqat xabar nomlari bilan), AD imtiyoz grafi, IAM policy baholash oqimi, hisobot hayot sikli. Tugun matnida qavs yoki maxsus belgi bo'lsa qo'shtirnoqqa oling: `A["dc01 (Domain Controller)"]`.
- Jadval: port holatlari va javoblar, CVSS metrikalari, Event ID'lar va maydonlari, taqqoslashlar (pentest va red team, autentifikatsiyali va autentifikatsiyasiz skan).

## Laboratoriya (` ```pt run `)

` ```pt run ` - TypeScript kod; oldiga `pt` kutubxonasi qo'shiladi (`src/lib/ptlab/lib.ts`, har funksiyada izoh bor - API bo'yicha shubha bo'lsa o'sha faylni o'qing). Brauzerda Web Worker'da ishlaydi, chegara 5 soniya, `import`/`require`, `fetch`, Node global'lari yo'q. Real tarmoq yo'q: hammasi xotiradagi deterministik **o'quv modeli**. Real tizim bilan farqni matnda aniq ayting.

`pt` global obyekt sifatida har `pt run` va `pt test` blokida tayyor (import kerak emas). Har bo'limning to'liq ishlatilish namunalari `.scratch/ptlab/reports/*-test.ts` fayllarida (`osint-test`, `net-test`, `vuln-test`, `web-test`, `auth-test`, `ad-test`, `cloud-test`, `host-test`, `attack-test`) va qisqa API ro'yxati `.scratch/ptlab/reports/*.md` da. Dars yozishdan oldin tegishli test faylini o'qing va o'sha uslubda yozing. API'ni o'ylab topmang. Tez sinash: `node .scratch/ptlab/run.mjs fayl.ts` (fayl `pt run` blok kodi, `check()` ham ishlaydi).

### Dunyo va engagement (hamma modullar)
- `const lab = pt.lab()` - yangi, mustaqil dunyo. Default engagement: butun Avtopark scope'i (`avtopark.test`, `*.avtopark.test`, tashqi va ichki tarmoqlar, `cloud:111122223333`, `ad:corp.avtopark.test`), oyna 2026-03-02 09:00 - 2026-03-06 18:00, `emulation` dan boshqa barcha amallar. O'z RoE'ingiz: `pt.lab({ engagement: { client, tester, scope: { include, exclude }, window: { start, end, hours, weekdaysOnly }, allow, rateLimit, contacts, start }, seed })`.
- Amal turlari: `osint dns discovery scan web auth ad cloud host emulation`. `osint` passiv (vaqt oynasi tekshirilmaydi, telemetriya qoldirmaydi).
- `lab.eng`: `authorize(action, target, note)` (rad etilsa `RAD ETILDI (...)` xatosi), `tryAuthorize` (`{ ok, reason }`), `inScope(target)`, `inWindow()`, `advance(min)`, `at("2026-03-03 10:00")`, `time`, `roe()` (chop etadi), `printLog(n?)`, `log`, `telemetry`, `events({ source, kind, host })`. Telemetriya manbalari: `fw ids web auth dc edr cloudtrail k8s-audit dns`.
- `lab.hosts`, `lab.people`, `lab.host(nameOrIp)`, `lab.org`. Uchinchi tomon host'lari (`status.avtopark.test` -> 203.0.113.80, `cdn.avtopark.test`) mijoz nomi bo'lsa ham scope'dan tashqari: bu ataylab (3, 9, 12-darslar).
- Umumiy yordamchilar: `pt.table(rows, columns?)` (o'zi chop etadi), `pt.plot`, `pt.prng(seed)`, `pt.hex`, `pt.hexdump`.

### Modullar bo'yicha API (to'liq ro'yxat `reports/*.md`, namunalar `reports/*-test.ts`)
- 2-modul (9-17): `lab.dns` (`resolve(name, type, { server })`, `reverse`, `axfr(server, zone)`, `bruteforce(domain, wordlist?)`, `records`, `discovered`, `print`, `wordlist`), `lab.osint` (`ct`, `ctNames`, `rdap`, `whois`, `asn`, `people`, `emailFormat`, `repos`, `secretScan`, `entropy`, `fingerprint`, `detect`, `assets`, `printAssets`, `findings`).
- 3-modul (18-27): `lab.net` (internet pozitsiyasi) va `lab.net.from("internet" | "corp" | "dmz")`: `probe(target, port, { type })`, `discover(range, { methods })`, `scan(targets, { ports, type, rate, timing, versions, skipDiscovery })`, `services`, `tls(target, port)`, `classify(exchange)`, `topPorts`, `ipv6`, `idsRules`, `addIdsRule`, `noise`, `printNoise`, `findings`.
- 4-modul (28-36): `pt.cvss` (`parse score explain severity roundup macroVector`; 3.1 va 4.0, FIRST test vektorlari bilan 308 626 vektorda 0 farq), `pt.epss` (`describe expected evaluate sample`), `pt.version` (`compare dpkg inRange split`), `pt.cpe` (`parse format`), `lab.vuln` (`advisories advisory inventory match scan(targets, { auth, from }) compare verify(id) prioritize(findings, { assetValue, score }) findings`). `prioritize` formulasi kursning o'z modeli (standart emas), buni darsda ayting.
- 5-modul (37-46): `lab.web` (`request({ method, url, headers, body, as })`, `login`, `logout`, `analyzeTokens`, `testRateLimit`, `proxy()` -> `history get replay print`, `crawl`, `openapi`, `endpoints`, `compareAccess`, `wstg`, `checklist`, `apiTop10`, `findings`, `users`, `roles`, `states`, `reset`). SQL injection va XSS modelda faqat "ko'rsatkich" (payload yo'q).
- 6-modul (47-54): `pt.hash` (`md4 md5 sha1 sha256 nt hmac pbkdf2 hotp totp base32Decode identify`), `pt.password` (`entropy policy auditPolicy crackTime lockout blocklist`), `lab.auth` (`accounts users wordlist rules applyRule audit checkDefaults login spray stuffing breachSample policy setPolicy orgPolicy policyAudit detect totpCode mfaMethods mfaAudit findings`).
- 7-modul (55-64): `pt.kerberos.flow`, `pt.kerberos.etypes`, `pt.ntlm.flow`, `pt.ntlm.relayCheck`, `lab.ad` (`domain UAC uacFlags servers ldap setAuditing graph fix remediationPlan harden hardenServer delegation tiering findings audit roastCheck kerberos logon verifyEdge simulateChange baseline detect`).
- 8-modul (65-71): `pt.iam` (`evaluate explain lint matchAction matchResource matchCondition cases grade`), `pt.k8s` (`canI dangerous checkPod auditPod sampleRbac samplePods`), `lab.cloud` (`whoami identity policiesFor simulate call enumerate anonymous privescPaths printPaths imds(instance).request imdsExposure kube cloudtrail printTrail findings`).
- 9-modul (72-79): `lab.audit.linux(host?)` (app01) va `lab.audit.windows(host?)` (ws-103): `run({ categories })`, `print`, Linux `ls cat find getcap packages sudoL sudoCheck sudoers cronJobs units canAccess writers` va tuzatish `chmod chown removeCaps writeFile removeFile`; Windows `services icacls reg type tasks userRights hotfixes` va tuzatish `quoteService restrictService setAcl setReg removeFile setUserRight`; `lab.audit.benchmark(host)` (band raqamlari o'ylab topilgan LAB-LNX/LAB-WIN, CIS raqami emas).
- 1, 10-12-modullar: `pt.attack` (`version tactics tactic techniques technique has search navigator printNavigator killChain revoked`), `pt.detect` (`rule run printAlerts score sigma yaml field library coverage printCoverage`), `pt.report` (`sort validate finding build redact redactWithStats riskMatrix printRiskMatrix riskLevel retest printRetest`), `lab.purple` (`scenarios plan emulate background run printPlan`; emulyatsiya uchun RoE'da `allow` ichida `"emulation"` bo'lishi shart).
- Topilma shakli (hamma `findings()`): `{ id, title, severity, asset, category, evidence[], impact, recommendation, cvss?, attack?, refs? }`.

### Qoidalar

- Har blok mustaqil: `pt.lab()` ni o'zi chaqiradi va kerakli holatni o'zi yaratadi.
- Determinizm: `Math.random()`, `Date.now()` ishlatmang (`pt.prng(seed)`, `pt.lab({ seed })`).
- Hajm: blok 1 soniyadan tez ishlasin (brauzer chegarasi 5 s). Chiqishni 40 qatordan oshirmang (kerakli qismini tanlab chop eting).
- Har natijaga keyingi ` ```text ` blok qo'ying (`pt-check --print` dan nusxa). Qisqa chiqishni afzal ko'ring.
- Har darsda kamida ikkita ` ```pt run ` blok (bittasi mashq starteri bo'lishi mumkin). Faol amal ko'rsatilgan darsda kamida bitta blok himoyachi tomonini (`lab.eng.events(...)`, `pt.detect`) ko'rsatadi. Laboratoriyaga to'g'ridan-to'g'ri mos kelmaydigan darslarda (etika, bozor, kommunikatsiya) mavzuga yaqin hisoblashga qarating: RoE tekshiruvi, scope qarori, hisobot bo'limi, redaksiya, risk matritsasi, retest jadvali.

### Mashq

- Har darsda bitta mashq (`## Misol` ichida yoki undan keyin `### Mashq: ...`):
  - ` ```pt run ` - starter: tayyor ma'lumot va o'quvchi to'ldiradigan funksiya(lar) (`function portState(exchange) { // TODO }`). Starter xatosiz ishlashi, lekin kamida bitta testdan yiqilishi shart.
  - darhol keyin ` ```pt test ` - testlar: o'quvchi kodi bilan bir muhitda ishlaydi, `check(nom, () => boolean)`:

    ```ts
    check("RST javobi closed degani", () => portState([{ dir: "<-", flags: "RA" }]) === "closed");
    check("uchinchi tomon IP'si scope'dan tashqari", () => !inScope("203.0.113.80"));
    ```

    4-6 ta test, o'zbekcha aniq nom bilan. Kamida bitta test starter'dagi misoldan boshqa kirish ma'lumoti bilan (yodlab qo'yilgan javob o'tmasin). Testlar `pt` kutubxonasidan etalon sifatida foydalanishi mumkin (`lab.net.classify`, `pt.cvss.score`, `pt.iam.evaluate`).
- Mashq mavzusi himoya va tahlil tomonda: holatni aniqlash, hisoblash, scope tekshiruvi, policy baholash, aniqlash qoidasi, topilma yozish, tuzatish. Hujum vositasini yasash mashq emas.
- `task` (frontmatter) - shu mashqning o'zi: `lang: ts`, `starter` - body'dagi mashq starter'i bilan aynan bir xil, `solution` - to'liq to'g'ri yechim (pt-check uni testlar bilan tekshiradi), `solutionNotes` - markdown ro'yxat: g'oya, nega ishlaydi, nozik joylar. `checklist` - 3-6 ta band. `prompt` - masala sharti, nima yozish kerak, natija qanday tekshiriladi.

## Mashqlar (quiz)

- `quiz`: 5-7 savol. Yodlash emas, tushunish va qaror: "bu skan natijasida port holati nima va nega", "bu nishon scope'dami", "bu topilma false positive'mi, qanday tasdiqlaysiz", "bu hodisa qaysi Event ID'da ko'rinadi", "qaysi tavsiya to'g'ri", "bu vaziyatda pentester nima qilishi kerak". Noto'g'ri variantlar ishonarli bo'lsin (keng tarqalgan noto'g'ri tasavvurlar). `answer` - 0 dan boshlanadigan indeks. **To'g'ri javob o'rnini aralashtiring** (0, 1, 2, 3 hammasi uchrasin, bitta darsda bir xil indeks ikki martadan ko'p takrorlanmasin). `explain` nega to'g'ri va nega boshqalari noto'g'ri ekanini aytadi.

## YAML ehtiyotkorligi

- `: ` yoki `#` bor, yoki `"`/`'`/`[`/`{`/`-`/`&`/`*`/`!`/`>`/`|`/`%`/`@`/`` ` `` bilan boshlanadigan qiymatlarni qo'shtirnoqqa oling. Kod va ko'p qatorli matn uchun `|` block scalar, bir xil chekinish bilan.
- Qo'shtirnoq ichida `"` bo'lsa `\"` qiling. Kod ichidagi template literal (`` ` ``) `|` block scalar ichida o'zgarishsiz qoladi.
- Frontmatter ichida tab yo'q, 2 yoki 4 bo'shliq chekinish (izchil).

## Atamalar lug'ati

Dars yangi texnik atamani tushuntirsa, uni lug'at fayliga qo'shing (fayl nomi topshiriqda beriladi, masalan `content/glossary/offensive-m07.yaml`):

```yaml
- term: Kerberoasting
  aliases: [kerberoasting]
  uz: "SPN'li foydalanuvchi akkaunti uchun olingan service ticket'ning shifrlangan qismini oflayn parol taxmini uchun ishlatish g'oyasi. Himoya: gMSA yoki uzun tasodifiy parol, faqat AES, 4769 hodisasini kuzatish."
  course: offensive
  lesson: 60
```

- `term` va `aliases` - darslar matnida (prose'da, frontmatter va kodda emas) aynan shu ko'rinishda uchraydigan shakllar, o'zbekcha qo'shimchalar bilan ham topiladi. Atama o'z darsida (`lesson`) matnda albatta uchrashi kerak (validator tekshiradi).
- `uz` - 1-2 gap, oddiy matn. `lesson` - atama batafsil tushuntirilgan dars.
- Juda keng yoki umumiy so'zlarni (fayl, port, scope, token, policy, role, host, hash, session) yalang qo'shmang: lug'at moslashtirgichi registrga sezgir emas va boshqa kurslardagi har darsga havola qo'yadi. Aniq nomlarni qo'shing (`rules of engagement`, `SYN scan`, `AS-REP roasting`, `IMDSv2`, `userAccountControl`). Takror taqiqlangan: avval `grep -ri "term: <atama>" content/glossary/offensive-*` bilan tekshiring (boshqa kurslarda shu atama bo'lsa ham, `offensive` uchun alohida yozuv mumkin).

## Hisobot (agent oxirida, qisqa)

- Yozilgan fayllar va har birining so'z soni.
- Har dars uchun `validate.ts` va `pt-check.mjs` natijasi.
- Qaysi faktlar qaysi manba bilan tekshirilgani (qisqa), ishonchsiz yoki tekshirib bo'lmagan faktlar.
- Laboratoriyadagi kamchilik yoki xato (bo'lsa).
- Qo'shilishi so'ralgan yangi manbalar (id, sarlavha, muallif, yil, kind, tekshirilgan URL).
