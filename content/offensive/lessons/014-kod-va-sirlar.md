---
n: 14
slug: kod-va-sirlar
title: "Kod va sirlar: ochiq repo'larda sizgan kalitlar"
summary: "Ochiq repo'da sizgan kalitni topish, baholash va yopish: nega o'chirilgan qator git tarixida qoladi, regex va Shannon entropiyasi asosidagi aniqlash, false positive'lar, pentester topgan sirni ishlatmasdan qanday xabar qiladi, egasi esa qanday tartibda bekor qiladi, almashtiradi va tekshiradi. Laboratoriyada faqat namuna kalitlar va passiv amallar."
duration: 55
sources:
  - id: gh-secret-scanning
    note: "Secret scanning butun git tarixini barcha branch'larda tekshiradi; alert kelganda credential'ni darhol aylantirish; validity check; push protection push'ni bloklaydi"
  - id: gitleaks
    note: "git va dir buyruqlari, regex qoidalari, entropy chegarasi, allowlist, pre-commit hook; README: loyiha feature complete, endi faqat xavfsizlik tuzatishlari"
  - id: cwe-798
    note: "Hard-coded credential ta'rifi va oldini olish: sirni koddan tashqarida saqlash, avtomatik aylanadigan credential, minimal huquq"
  - id: attack-t1593
    note: "T1593.003 Code Repositories va mitigatsiya: commit'dan oldin skanerlash, sizgan credential'ni tarixdan ham olib tashlash"
  - id: aws-iam-identifiers
    note: "Unique ID prefikslari: AKIA - access key, ASIA - vaqtinchalik (STS) access key ID"
quiz:
  - q: "Dasturchi `scripts/backup.env` dagi access key'ni keyingi commit'da bo'sh qiymatga almashtirdi va \"muammo yopildi\" dedi. To'g'ri baho qaysi?"
    options:
      - "Yopildi: oxirgi versiyada kalit yo'q"
      - "Yopilmadi: kalitni bekor qilish kerak"
      - "Yopildi, agar repo endi yopiq (private) qilib qo'yilsa"
      - "Fayl nomini o'zgartirsa, tarix ham tozalanadi"
    answer: 1
    explain: "Git har commit holatini saqlaydi, shuning uchun eski commit'dagi qiymat o'qiladi. Repo'ni yopiq qilish yoki faylni ko'chirish oldin klonlanganlarga ta'sir qilmaydi. Ishonchli chora kalitni ishlamaydigan qilish."
  - q: "Skaner `package-lock.json` dagi `sha512-...` qatorida entropiyasi 5.8 bo'lgan satr topdi. Eng to'g'ri xulosa?"
    options:
      - "Aniq sir: entropiya 4.5 dan yuqori bo'lgan har qanday satr maxfiy kalit"
      - "Lock fayllarni barcha kelgusi skanlardan butunlay chiqarib, unutish kerak"
      - "Entropiya yuqori, shuning uchun qiymatni xizmatda ishlatib tekshirish kerak"
      - "Paket hash'i bo'lishi mumkin: tekshirib, sababi bilan false positive belgilash"
    answer: 3
    explain: "Entropiya tasodifiylikni o'lchaydi, maxfiylikni emas. Hash, minifikatsiyalangan kod va identifikatorlar ham tasodifiy ko'rinadi. Faylni ko'r-ko'rona chiqarib tashlash esa haqiqiy sirni ham yashirishi mumkin."
  - q: "Pentester engagement paytida mijozning ochiq repo'sida cloud access key topdi. RoE'da kalitlardan foydalanish haqida hech narsa yozilmagan. Nima qiladi?"
    options:
      - "Kalit bilan akkauntga kirib, ta'sirini isbotlab, hisobotga qo'shadi"
      - "Topilmani yozib qo'yib, hisobot topshirilguncha kutib turadi"
      - "Kalitni ishlatmaydi, darhol xabar beradi va dalilni niqoblab saqlaydi"
      - "Sirni yo'qotish uchun repo'ga o'zi tuzatish commit'ini kiritadi"
    answer: 2
    explain: "Kalit bilan kirish tizimdan foydalanish bo'lib, alohida yozma ruxsat talab qiladi (2-dars). Faol sir hisobot sanasini kutmaydi. Mijoz repo'siga yozish ham scope'da yo'q amal."
  - q: "Sizgan AWS access key uchun egasi qaysi tartibda ish tutgani to'g'riroq?"
    options:
      - "Bekor qilib yangilash, log'ni tekshirish, keyin o'chirish"
      - "Avval git tarixini qayta yozish, keyin kalitni almashtirish"
      - "AWS konsol parolini o'zgartirib, kalitni o'z holicha qoldirish"
      - "Log'da ishlatilgani ko'rinmasa, kalitni o'zgarishsiz qoldirish"
    answer: 0
    explain: "Xavf kalit ishlab turganida. Tarixni tozalash klon va fork'lardagi nusxani yo'q qilmaydi. Konsol paroli access key'ga aloqador emas. Ishlatilmagan ko'ringan kalit ham ochiq bo'lgan va bekor qilinishi kerak."
  - q: "Push protection va repo tarixini davriy skanerlash bir-birini nega almashtirmaydi?"
    options:
      - "Push protection faqat ochiq repo'da, tarix skani esa faqat yopiqlarida ishlaydi"
      - "Tarix skani sirni topib o'zi o'chiradi, push protection esa faqat ogohlantirish beradi"
      - "Ikkalasi bir xil pattern va bir xil vaqtda ishlaydi, faqat hisobot shakli boshqacha"
      - "Biri yangi sirni kirishda to'sadi, ikkinchisi avval kirib qolganlarini ham topadi"
    answer: 3
    explain: "Oldini olish va aniqlash boshqa vaqtda ishlaydi. Push protection qo'llab-quvvatlanadigan pattern'larni to'sadi, lekin eski tarixdagi va pattern'ga tushmagan qiymatlar uchun skan kerak. Skan sirni o'chirmaydi."
  - q: "`AKIA` va `ASIA` bilan boshlanadigan ID'lar haqida qaysi fikr to'g'ri?"
    options:
      - "`AKIA` uzoq muddatli, `ASIA` vaqtinchalik (STS) credential ID'si"
      - "Ikkalasi ham maxfiy kalitning o'zi, ID alohida qiymat bo'ladi"
      - "`AKIA` global akkauntni, `ASIA` Osiyo regionidagini bildiradi"
      - "`AKIA` faqat namuna kalitlarda, `ASIA` esa haqiqiylarida uchraydi"
    answer: 0
    explain: "AWS IAM identifiers sahifasi shu prefikslarni access key va STS vaqtinchalik key deb beradi. ID sirning o'zi emas, lekin u qaysi kalit ekanini aytadi va juft qiymat yonida turgan bo'ladi."
task:
  title: "Repo tarixidan sizgan sirlarni ajratish"
  prompt: |
    `leaked(commits)` funksiyasini yozing. `commits` eskidan yangiga tartiblangan; har birida `sha` va `files` (`path`, `content`) bor.
    Har faylni `scan(content)` bilan tekshiring, `likelyFalsePositive` bo'lganlarini tashlang.
    Har noyob qiymat uchun bitta yozuv qaytaring: `{ value, firstSha, inHead }`. `firstSha` qiymat birinchi paydo bo'lgan commit, `inHead` esa qiymat hozirgi holatda (har fayl yo'lining eng oxirgi versiyasida) turibdimi.
    Natija birinchi paydo bo'lish tartibida bo'lsin.
  lang: ts
  starter: |
    type Commit = { sha: string; files: { path: string; content: string }[] };
    const scan = pt.lab().osint.secretScan;

    function leaked(commits: Commit[]): { value: string; firstSha: string; inHead: boolean }[] {
      // TODO: faqat oxirgi commit emas, butun tarix tekshirilishi kerak
      const last = commits[commits.length - 1];
      return last.files.flatMap((f) =>
        scan(f.content)
          .filter((h: { likelyFalsePositive: boolean }) => !h.likelyFalsePositive)
          .map((h: { value: string }) => ({ value: h.value, firstSha: last.sha, inHead: true })),
      );
    }

    const repo = pt.lab().osint.repos()[0];
    console.log(leaked(repo.commits).map((x) => `${x.firstSha} inHead=${x.inHead} ${x.value.slice(0, 4)}...`));
  solution: |
    type Commit = { sha: string; files: { path: string; content: string }[] };
    const scan = pt.lab().osint.secretScan;

    function leaked(commits: Commit[]): { value: string; firstSha: string; inHead: boolean }[] {
      const head = new Map<string, string>();
      const first = new Map<string, string>();
      for (const c of commits)
        for (const f of c.files) {
          head.set(f.path, f.content);
          for (const h of scan(f.content))
            if (!h.likelyFalsePositive && !first.has(h.value)) first.set(h.value, c.sha);
        }
      const current = [...head.values()];
      return [...first].map(([value, firstSha]) => ({
        value,
        firstSha,
        inHead: current.some((content) => content.includes(value)),
      }));
    }

    const repo = pt.lab().osint.repos()[0];
    console.log(leaked(repo.commits).map((x) => `${x.firstSha} inHead=${x.inHead} ${x.value.slice(0, 4)}...`));
  solutionNotes: |
    - Tarix bo'ylab yurish shart: oxirgi commit'da kalit yo'q, lekin u oldingisida turibdi.
    - `head` xaritasi har yo'l uchun eng oxirgi mazmunni saqlaydi, shuning uchun `inHead` barcha fayllarning hozirgi holatiga qaraydi.
    - `Map` qiymatni takrorlamaydi va kiritish tartibini saqlaydi.
    - `inHead: false` "xavfsiz" degani emas: u faqat tozalangan, lekin bekor qilinmagan sirni ko'rsatadi.
  checklist:
    - "Barcha commit va fayllar tekshiriladi"
    - "false positive'lar natijaga kirmaydi"
    - "Bir qiymat bir marta, birinchi commit bilan qaytadi"
    - "inHead fayllarning eng oxirgi versiyasiga qaraydi"
---

## Muammo

Avtopark MChJ buyurtma qilgan tashqi baholashning razvedka bosqichi. 13-darsda ochiq manbalardan xodimlar va email formati topildi, ular orasida dasturchining ochiq repo'dagi commit'lari ham bor edi. Repo nomi `avtopark/fleet-tools`, ichida zaxira skriptlari. Oxirgi versiyada hamma narsa toza ko'rinadi: `AWS_ACCESS_KEY_ID=` dan keyin bo'sh. Tajribasiz tekshiruvchi "topilma yo'q" deb yozadi. Aslida kalit bir commit oldin shu faylda ochiq turgan va uni istalgan klon qilgan odam o'qiy oladi.

Ikkinchi tomondan xato ham bor. Skaner o'nlab "sir" ko'rsatadi: `changeme`, `<parolni-yozing>`, lock fayldagi hash'lar. Ro'yxatni tahlilsiz mijozga yuborish ishonchni yo'qotadi. Uchinchi xato eng og'iri: pentester haqiqiy kalitni topib, "ishlashini tekshiraman" deb u bilan akkauntga kiradi. Kalit topilgani undan foydalanishga ruxsat bermaydi.

Bu dars uch savolga javob beradi: sir qanday topiladi va saralanadi, pentester topganda nima qiladi, egasi qanday yopadi va qaytalanmasligini qanday ta'minlaydi.

## Asosiy g'oya

### Sir qayerda paydo bo'ladi

CWE-798 (Use of Hard-coded Credentials) mahsulot ichiga parol yoki kriptografik kalit yozib qo'yilishini zaiflik deb tasniflaydi. Amalda bu konfiguratsiya fayllari, `.env`, skriptlar, test kodi, CI sozlamalari, ba'zan issue va pull request izohlari. ATT&CK bo'yicha hujumchi buni T1593.003 (Code Repositories) orqali qidiradi, fayldagi credential'ni olish esa T1552.001 (Credentials In Files). Shu sabab pentest hisobotida sir topilmasi razvedka natijasi bilan birga keladi.

### Git nega unutmaydi

Git o'zgarishlarni emas, har commit holatini saqlaydi. Qatorni o'chirgan yangi commit eski commit'ga tegmaydi: `git log -p` yoki commit sahifasi eski mazmunni ko'rsatadi. GitHub secret scanning ham shu sababli butun tarixni barcha branch'larda tekshiradi. MITRE mitigatsiyasi ham sizgan credential'ni faqat oxirgi versiyadan emas, tarixdan ham olib tashlashni aytadi.

Tarixni qayta yozish esa to'liq yechim emas. GitHub hujjatlariga ko'ra boshqalarning klonlari va fork'larda ma'lumot qoladi, commit SHA'sini bilgan odam uni keshlangan ko'rinishlardan ham ochishi mumkin, eski klondan push qilingan hamkasb esa qaytarib qo'yishi mumkin. Shuning uchun birinchi va asosiy chora bitta: kalitni ishlamaydigan qilish. Bekor qilingan sir tarixda qolsa ham zarar keltirmaydi, va GitHub bunda tarixni qayta yozish odatda shart emasligini aytadi.

### Aniqlash: qoida va entropiya

Ikki usul birga ishlatiladi.

**Format qoidasi (regex).** Ko'p provayder kalitlariga taniladigan shakl beradi. AWS access key ID'si `AKIA` (uzoq muddatli) yoki `ASIA` (STS vaqtinchalik) bilan boshlanadi. Private key `-----BEGIN ... PRIVATE KEY-----` sarlavhasi bilan taniladi. Format qoidasi aniq, lekin faqat ma'lum shakllarni topadi.

**Entropiya.** Tasodifiy yaratilgan kalitda belgilar deyarli teng taqsimlanadi. Shannon entropiyasi `H = -sum(p_i * log2 p_i)` bir belgiga to'g'ri keladigan bitlarni beradi; `p_i` satrda i-belgining ulushi. Bir xil belgili satrda 0, turli belgili uzun satrda yuqori. Bu formatini bilmagan sirlarni topadi, lekin tasodifiy ko'ringan har narsani ham tutadi.

gitleaks kabi vositalar qoidaga `entropy` chegarasini va `allowlist` istisnolarini qo'shadi. gitleaks `git` buyrug'i tarixni, `dir` buyrug'i fayllarni tekshiradi va pre-commit hook sifatida ham ulanadi. Uning README'sida loyiha "feature complete" deb e'lon qilingan: yangi imkoniyat qo'shilmaydi, faqat xavfsizlik tuzatishlari chiqadi. Vosita tanlashda bunday holatni hisobga oling.

## Chuqurroq: saralash, aloqa va aylantirish

### False positive turlari

| Turi | Misol | Qanday ajratiladi |
|---|---|---|
| Namuna qiymat | `changeme`, `<parolni-yozing>` | placeholder shakli, `.example` fayl |
| Yaxlitlik hash'i | `integrity: sha512-...` | qator konteksti, fayl turi |
| Ochiq identifikator | commit SHA, UUID | maxfiy emas, nomi va joyi |
| Test fixture | sinov uchun soxta kalit | kod egasi tasdiqlaydi |
| Bekor qilingan sir | eski, o'chirilgan kalit | egasining yozuvi |

Allowlist'ga qo'shayotganda sababni va kim qaror qilganini yozing. Butun katalogni istisno qilish keyingi haqiqiy sirni yashiradi.

### Pentester topgan sirni nima qiladi

1. **Ishlatmaydi.** Kalit bilan kirish ham tizimdan foydalanish. RoE'da bunga aniq ruxsat bo'lmasa, ruxsatsiz kirish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini), 2-dars. Ba'zi skanerlarning "validity check" funksiyasi provayderga so'rov yuborib kalit faolligini tekshiradi: bu ham foydalanish, shuning uchun oldindan kelishiladi.
2. **Darhol xabar beradi.** Faol bo'lishi mumkin bo'lgan sir hisobot sanasini kutmaydi: RoE'dagi favqulodda aloqa ishlatiladi (3-dars).
3. **Minimal dalil oladi.** Repo, commit, fayl yo'li, qator va niqoblangan qiymat. To'liq kalit xat, chat yoki hisobotga yozilmaydi (8-dars).
4. **Uchinchi tomonni ajratadi.** Xodimning shaxsiy repo'si mijoz aktivi emas. Uni faqat mijozga xabar qiling va chuqurroq qazimang: bu yerda shaxsga doir ma'lumot ham bor (2 va 8-darslar).

### Egasi: aylantirish tartibi

Aylantirish (rotation) eski kalitni yangisiga almashtirish. Sizgan kalit uchun tartib:

1. Yangi kalit yoki, yaxshisi, kalitsiz usul (rol, vaqtinchalik credential) tayyorlang.
2. Eski kalitni **Inactive** qiling. Sizish holatida uzilish xavfidan ko'ra ochiq kalit xavfi kattaroq bo'lishi mumkin: qarorni egasi qabul qiladi.
3. Kalit ishlatilganini tekshiring: AWS'da `GetAccessKeyLastUsed` va CloudTrail'da shu `accessKeyId` bo'yicha yozuvlar, noma'lum IP va amallar.
4. Shubhali iz bo'lsa, incident jarayonini boshlang: yangi yaratilgan foydalanuvchi, kalit va resurslarni ko'rib chiqing.
5. Hammasi yangi kalitga o'tgach, eskisini o'chiring. AWS hujjati darhol o'chirmasdan avval deaktivatsiya qilishni tavsiya qiladi, chunki qaytarib yoqish mumkin.
6. Kerak bo'lsa tarixni tozalang: bu gigiena, asosiy chora emas.

## Misol: Avtopark repo'sida

Bu darsdagi laboratoriya amallari passiv: repo uchinchi tomon hostingidan o'qiladi, mijoz serveriga paket ketmaydi. Kalitlar AWS hujjatlaridagi namuna qiymatlar, hech qayerda ishlamaydi.

```pt run
const lab = pt.lab();
for (const c of lab.osint.repos()[0].commits) {
  console.log(c.sha, c.date, "-", c.message);
  for (const f of c.files)
    for (const h of lab.osint.secretScan(f.content))
      console.log("   ", f.path + ":" + h.line, h.rule, h.match, h.entropy, h.likelyFalsePositive ? "FP: " + h.reason : "");
}
```

```text
1f4c9a2 2025-11-03 - boshlang'ich struktura
    .env.example:1 secret-assignment changeme 2.75 FP: namuna (placeholder) qiymat, haqiqiy sir emas
    .env.example:2 secret-assignment <par...ing> 3.625 FP: namuna (placeholder) qiymat, haqiqiy sir emas
    package-lock.json:1 high-entropy-base64 q8vZ...1g== 5.868 FP: paket yaxlitlik hash'i: entropiyasi yuqori, lekin sir emas
7be03d5 2026-01-22 - zaxira skripti: S3 ga yuklash
    scripts/backup.env:1 aws-access-key-id AKIA...MPLE 3.684 
    scripts/backup.env:2 secret-assignment wJal...EKEY 4.663 
c92a6f1 2026-01-23 - kalitni repodan olib tashlash
```

Birinchi commit'da uch topilma bor va uchalasi false positive: ikkita namuna qiymat va paket yaxlitlik hash'i. Hash'ning entropiyasi (5.868) haqiqiy kalitnikidan ham yuqori: faqat entropiyaga tayangan skaner uni eng muhim deb ko'rsatgan bo'lardi. Ikkinchi commit'da ikkita haqiqiy (model uchun) topilma: access key ID va maxfiy qism. Uchinchi commit "kalitni repodan olib tashlash" deb nomlangan va skan unda hech narsa topmaydi. Faqat oxirgi holatni tekshirgan odam aynan shu yerda adashadi.

ID'ning entropiyasi maxfiy qismnikidan pastroq (3.684 va 4.663). ID qisqa va cheklangan alifboda, shuning uchun uni entropiya emas, format qoidasi tutadi:

```pt run
const lab = pt.lab();
for (const s of ["aaaaaaaaaaaaaaaaaaaa", "Parol2026!", "9f2c41d7a0b39f2c41d7", "AKIAIOSFODNN7EXAMPLE"])
  console.log(s.padEnd(22), lab.osint.entropy(s));
const report = "AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE\nAWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY\nmuallif: s.tursunov@avtopark.test";
console.log(pt.report.redact(report));
```

```text
aaaaaaaaaaaaaaaaaaaa   0
Parol2026!             3.122
9f2c41d7a0b39f2c41d7   3.522
AKIAIOSFODNN7EXAMPLE   3.684
AWS_ACCESS_KEY_ID=AKIA************MPLE
AWS_SECRET_ACCESS_KEY=[YASHIRILDI]
muallif: s***@avtopark.test
```

Ikkinchi qism hisobotga tushadigan dalil: `pt.report.redact` kalit ID'sining boshi va oxirini qoldiradi, maxfiy qismni va email'ni yashiradi. Egasi qaysi kalitligini taniydi, hisobotni o'qigan begona esa undan foydalana olmaydi.

### Egasi tomoni: kalit nimaga qodir edi

Sir topilmasining og'irligi kalitning huquqlariga bog'liq. Egasi buni o'z akkauntining konfiguratsiyasidan ko'radi (modelda `lab.cloud`, kalitni ishlatmasdan):

```pt run
const lab = pt.lab();
const who = lab.cloud.identity("ci-deployer");
console.log(who.name, "mfa:", who.mfa);
for (const p of lab.cloud.policiesFor("ci-deployer").identity)
  for (const s of p.Statement) console.log(s.Sid.padEnd(20), [s.Action].flat().join(", "), "->", s.Resource);
lab.osint.repos();
console.log("mijoz telemetriyasi:", lab.eng.telemetry.length);
for (const f of lab.osint.findings()) console.log(f.id, f.severity, f.evidence.length, "dalil");
```

```text
ci-deployer mfa: false
Korish               s3:ListAllMyBuckets, s3:ListBucket, lambda:ListFunctions, iam:ListRoles -> *
DeployFunksiyalari   lambda:CreateFunction, lambda:InvokeFunction, lambda:UpdateFunctionCode -> arn:aws:lambda:eu-central-1:111122223333:function:deploy-*
PassRoleKeng         iam:PassRole -> arn:aws:iam::111122223333:role/lambda-*
mijoz telemetriyasi: 0
OSINT-SECRET high 1 dalil
```

Namuna kalit laboratoriyada `ci-deployer` xizmat foydalanuvchisiga tegishli. U funksiya yaratishi va yangilashi, ko'p rollarni funksiyaga bera olishi (`iam:PassRole`) mumkin, MFA yo'q. Bunday huquq topilmani high darajaga olib chiqadi: oqibat bitta bucket bilan cheklanmasligi mumkin (IAM tahlili 66-68 darslarda). Telemetriya esa 0: repo'ni o'qish mijoz tizimlarida hech qanday iz qoldirmadi. Demak, egasi sizishni o'z loglaridan emas, repo hostingidagi skanerdan yoki kalit ishlatilganda CloudTrail'dan biladi.

### Mashq: tarixdan sirlarni ajratish

`leaked(commits)` butun tarixni tekshirib, har noyob sir uchun qaysi commit'da paydo bo'lgani va hozir ham fayllarda turibdimi, qaytarsin. Starter faqat oxirgi commit'ga qaraydi.

```pt run
type Commit = { sha: string; files: { path: string; content: string }[] };
const scan = pt.lab().osint.secretScan;

function leaked(commits: Commit[]): { value: string; firstSha: string; inHead: boolean }[] {
  // TODO: faqat oxirgi commit emas, butun tarix tekshirilishi kerak
  const last = commits[commits.length - 1];
  return last.files.flatMap((f) =>
    scan(f.content)
      .filter((h: { likelyFalsePositive: boolean }) => !h.likelyFalsePositive)
      .map((h: { value: string }) => ({ value: h.value, firstSha: last.sha, inHead: true })),
  );
}

const repo = pt.lab().osint.repos()[0];
console.log(leaked(repo.commits).map((x) => `${x.firstSha} inHead=${x.inHead} ${x.value.slice(0, 4)}...`));
```

```pt test
const t: Commit[] = [
  { sha: "a1", files: [{ path: "a.env", content: "DB_PASSWORD=Soxta-oquv-parol-01" }, { path: "b.env", content: "API_KEY=changeme" }] },
  { sha: "a2", files: [{ path: "c.env", content: "API_TOKEN=soxta-oquv-token-77" }] },
  { sha: "a3", files: [{ path: "a.env", content: "DB_PASSWORD=" }] },
];
check("tarixdagi o'chirilgan parol topiladi", () => leaked(t).some((x) => x.value === "Soxta-oquv-parol-01" && x.firstSha === "a1" && !x.inHead));
check("o'zgarmagan fayldagi token hozir ham turibdi", () => leaked(t).some((x) => x.value === "soxta-oquv-token-77" && x.firstSha === "a2" && x.inHead));
check("namuna qiymat kirmaydi", () => leaked(t).length === 2);
check("takroriy qiymat bir marta", () => leaked([t[0], { sha: "a4", files: [{ path: "d.env", content: "DB_PASSWORD=Soxta-oquv-parol-01" }] }]).length === 1);
check("laboratoriya repo'si: ikki sir, ikkalasi tozalangan", () => {
  const r = leaked(pt.lab().osint.repos()[0].commits);
  return r.length === 2 && r.every((x) => x.firstSha === "7be03d5" && !x.inHead);
});
```

## Qachon qo'llamaslik kerak

**Qidiruvni scope'dan kengaytirmang.** Mijoz nomi uchragan har repo mijozniki emas. Sobiq xodimning shaxsiy loyihalari, pudratchi repo'lari va fork'lar alohida egaga ega. Egalik noaniq bo'lsa, mijozdan so'rang.

**Ochiq repo'ni to'liq yuklab saqlamang.** Unda boshqa odamlarning shaxsiy ma'lumoti bo'lishi mumkin. Kerakli dalilni oling va RoE'dagi muddatda o'chiring.

**Kalitni "sinab ko'rmang".** Ta'sir isboti kalit huquqlarini egasi bilan birga ko'rib chiqishdan olinadi.

**Skaner natijasi nol bo'lsa, "sir yo'q" demang.** Regex ma'lum formatlarni, entropiya tasodifiy satrlarni topadi. Qisqa yoki so'zlardan tuzilgan parol ikkalasidan ham o'tib ketishi mumkin. Hisobotga qaysi repo, branch, commit oralig'i va qoidalar bilan qidirilganini yozing.

**Tarixni qayta yozishni birinchi qadam qilmang.** U hamkasblarning ishini buzadi va sirni yopmaydi.

## Himoyachi nuqtai nazaridan

Repo'ni o'qish sizning loglaringizda ko'rinmaydi, shuning uchun himoya uch qatlamda quriladi.

**Oldini olish.** Sir kodda saqlanmaydi: secrets manager, muhit o'zgaruvchisini deploy paytida berish, CI'da uzoq muddatli kalit o'rniga vaqtinchalik credential. CWE-798 ham credential'ni koddan tashqarida, himoyalangan joyda saqlashni va huquqni minimal qilishni tavsiya qiladi. Server tomonda push protection sirli push'ni to'sadi; ishlab chiquvchi mashinasida pre-commit hook qo'shimcha qatlam, lekin uni o'tkazib yuborish mumkin, shuning uchun yagona chora bo'lmasin.

```bash
# Repo egasi o'z repo'sini tekshiradi (tarix va ishchi katalog)
gitleaks git --redact .
gitleaks dir --redact .
```

**Aniqlash.** Secret scanning'ni barcha repo'larda yoqing va alert'ga egasini belgilang. CloudTrail'da xizmat foydalanuvchisi kalitining odatdan tashqari IP yoki regiondan ishlatilishini kuzating: CI kaliti faqat CI manzillaridan kelishi kerak.

**Javob.** Aylantirish tartibini oldindan yozib qo'ying: kalit egasi kim, qaysi servislar ishlatadi, qanday almashtiriladi. O'lchov: sir aniqlangandan bekor qilinguncha o'tgan vaqt.

**Hisobotga** yoziladi: joy (repo, commit, yo'l, qator), niqoblangan qiymat, kalit huquqlari (egasi tasdiqlagan bo'lsa), ishlatilgan izi bor-yo'qligi, qaysi tekshiruv qilinmagani va tavsiyalar: bekor qilish, log tahlili, push protection, qisqa muddatli credential.

## Xulosa

- O'chirilgan qator tarixda qoladi; asosiy chora sirni bekor qilish, tarixni tozalash emas.
- Format qoidasi va entropiya birga ishlaydi, har ikkalasining false positive va false negative'lari bor.
- Pentester topgan kalitni ishlatmaydi: darhol xabar beradi va niqoblangan minimal dalil saqlaydi.
- Aylantirish tartibi: yangi credential, eskisini Inactive qilish, ishlatilishini tekshirish, o'chirish.
- Push protection, tarix skani va qisqa muddatli credential'lar qaytalanishni kamaytiradi.
